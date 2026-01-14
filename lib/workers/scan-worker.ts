import { chromium } from 'playwright';
import { prisma } from '../prisma';
import { getAxeTagsForStandards } from '../standards-map';
import { customAxeRules } from '../axe-custom-rules';
import * as fs from 'fs';
import * as path from 'path';
import { scanUrl } from '../ssr-scanner';
import { COST_PER_PAGE_SCAN } from '../cost-constants';

/**
 * Run a web compliance scan using Playwright and Axe-Core
 * @param scanId - The ID of the ScanResult record to process
 */
export async function runWebComplianceScan(scanId: string): Promise<void> {
    try {
        console.log(`[SCAN_WORKER] Starting scan for ID: ${scanId}`);

        // Fetch the scan record
        const scan = await prisma.scanResult.findUnique({
            where: { id: scanId },
        });

        if (!scan || !scan.targetUrl) {
            throw new Error(`Scan ${scanId} not found or missing targetUrl`);
        }

        console.log(`[SCAN_WORKER] Scanning URL: ${scan.targetUrl}`);

        // Launch browser
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        try {
            // Navigate to the target URL
            await page.goto(scan.targetUrl, {
                timeout: 30000,
                waitUntil: 'domcontentloaded',
            });

            console.log(`[SCAN_WORKER] Page loaded, running Axe analysis...`);

            // Inject axe-core manually
            const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
            const axeSource = fs.readFileSync(axeCorePath, 'utf8');
            await page.evaluate(axeSource);

            // Determine tags based on scan settings (or default)
            const standards = scan.standards && scan.standards.length > 0
                ? scan.standards
                : ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'section508'];

            const axeTags = getAxeTagsForStandards(standards);
            console.log(`[SCAN_WORKER] Using Axe tags: ${axeTags.join(', ')}`);

            // Run axe analysis
            const axeResults: any = await page.evaluate((args) => {
                const { tags, customRules } = args;
                return new Promise((resolve) => {
                    // Hydrate custom rules (convert string to function)
                    if (customRules && customRules.checks) {
                        customRules.checks.forEach((check: any) => {
                            if (check.evaluateAsString) {
                                check.evaluate = new Function(check.evaluateAsString);
                                delete check.evaluateAsString;
                            }
                        });
                    }

                    // @ts-ignore
                    window.axe.configure(customRules);
                    // @ts-ignore
                    window.axe.run({
                        runOnly: { type: 'tag', values: tags },
                        rules: {
                            // Explicitly enable rules that might be disabled by default or critical
                            'duplicate-id': { enabled: true }
                        }
                    }, (err: any, results: any) => {
                        if (err) throw err;
                        resolve(results);
                    });
                });
            }, { tags: axeTags, customRules: customAxeRules });

            // Calculate Weighted Score
            let totalDeduction = 0;
            const failedComponents: string[] = [];

            axeResults.violations.forEach((violation: any) => {
                const impact = violation.impact; // minor, moderate, serious, critical
                let points = 0;

                switch (impact) {
                    case 'critical': points = 5; break;
                    case 'serious': points = 3; break;
                    case 'moderate': points = 1; break;
                    case 'minor': points = 0; break;
                    default: points = 1;
                }

                // Cap deduction per violation type to avoid one recurring error tanking the score?
                // For now, simple sum of all violations (nodes) or just violation types?
                // Usually score is based on total issues found.
                // Let's count per violation type occurrence (violation.nodes.length)
                const occurrences = violation.nodes.length;
                // Cap deduction per violation type to avoid one recurring error tanking the score
                const deduction = Math.min(20, points * occurrences);
                totalDeduction += deduction;

                const impactLabel = impact ? `(${impact.charAt(0).toUpperCase()}${impact.slice(1)})` : '';
                failedComponents.push(`${violation.id} ${impactLabel}`.trim());
            });

            const score = Math.max(0, 100 - totalDeduction);
            const totalViolations = axeResults.violations.length;

            console.log(`[SCAN_WORKER] Analysis complete. Score: ${score}, Violations: ${totalViolations}`);

            // --- HEURISTIC ANALYSIS (Advanced Behavioral Checks) ---
            try {
                const { runHeuristics } = await import('../heuristics');
                const heuristicViolations = await runHeuristics(page);

                if (heuristicViolations.length > 0) {
                    console.log(`[SCAN_WORKER] Merging ${heuristicViolations.length} heuristic violations.`);
                    axeResults.violations.push(...heuristicViolations);

                    // Recalculate failedComponents with heuristics
                    heuristicViolations.forEach(v => {
                        failedComponents.push(`${v.id} (Heuristic)`);
                    });
                }
            } catch (hErr) {
                console.error('[SCAN_WORKER] Heuristics failed:', hErr);
            }

            // Process EN 301 549 Compliance if applicable
            let finalResults = axeResults as any;
            if (standards.some(s => s.toLowerCase().includes('en-301-549') || s.toLowerCase().includes('en301549') || s === 'eu-compliance')) {
                try {
                    const { EnComplianceEngine } = await import('../en-301-549/engine');
                    console.log('[SCAN_WORKER] Running Deep EN 301 549 Compliance Engine...');

                    // Pass the Playwright Page object for Layer 2 Structural Analysis
                    const enCompliance = await EnComplianceEngine.evaluate(axeResults, page);

                    finalResults = {
                        ...axeResults,
                        en301549: enCompliance
                    };
                } catch (err) {
                    console.error('[SCAN_WORKER] Failed to run EN engine:', err);
                }
            }

            // Re-fetch scan to check for cancellation
            const currentScanStatus = await prisma.scanResult.findUnique({
                where: { id: scanId },
                select: { status: true }
            });

            if (currentScanStatus?.status === 'Cancelled') {
                console.log(`[SCAN_WORKER] Scan ${scanId} was cancelled by user. Aborting save.`);
                return;
            }

            // Update database
            await prisma.scanResult.update({
                where: { id: scanId },
                data: {
                    status: 'Completed',
                    score: score,
                    failedComponents: failedComponents,
                    reportJson: finalResults, // Store full Axe results + EN Data
                },
            });

            // Log Token Usage (Cost Calculation)
            await prisma.tokenLog.create({
                data: {
                    userId: scan.userId,
                    scanId: scan.id,
                    tokens: 0, // Web Scans don't use LLM tokens directly yet
                    cost: COST_PER_PAGE_SCAN,
                    model: 'web-crawler'
                }
            });

            console.log(`[SCAN_WORKER] Scan ${scanId} completed successfully`);
        } finally {
            await browser.close();
        }
    } catch (error) {
        console.error(`[SCAN_WORKER] Playwright Error processing scan ${scanId}:`, error);

        // FALLBACK: Try SSR Scanner (Serverless Compatible)
        try {
            console.log(`[SCAN_WORKER] Attempting Fallback SSR Scan for ${scanId}...`);
            const scan = await prisma.scanResult.findUnique({ where: { id: scanId } });

            if (scan && scan.targetUrl) {
                const ssrResult = await scanUrl(scan.targetUrl);

                if (ssrResult) {
                    // Map violations to format compatible with UI
                    const failedComponents = ssrResult.violations.map(v => `${v.id} (${v.impact})`);
                    const score = Math.max(0, 100 - (ssrResult.violations.length * 5)); // Rough scoring

                    const reportJson = {
                        violations: ssrResult.violations,
                        summary: {
                            critical: ssrResult.violations.filter(v => v.impact === 'critical').length,
                            serious: ssrResult.violations.filter(v => v.impact === 'serious').length,
                            moderate: ssrResult.violations.filter(v => v.impact === 'moderate').length,
                            minor: ssrResult.violations.filter(v => v.impact === 'minor').length
                        }
                    };

                    await prisma.scanResult.update({
                        where: { id: scanId },
                        data: {
                            status: 'Completed',
                            score,
                            failedComponents,
                            reportJson: reportJson as any,
                        },
                    });

                    console.log(`[SCAN_WORKER] Fallback SSR Scan matched! Saved results.`);
                    return;
                }
            }
        } catch (fallbackError) {
            console.error(`[SCAN_WORKER] Fallback also failed:`, fallbackError);
        }

        // Update scan status to Failed if fallback also fails or yields no results
        try {
            await prisma.scanResult.update({
                where: { id: scanId },
                data: {
                    status: 'Failed',
                    failedComponents: [`Error: ${error instanceof Error ? error.message : String(error)}`]
                },
            });
        } catch (updateError) {
            console.error(`[SCAN_WORKER] Failed to update scan status:`, updateError);
        }
    }
}
