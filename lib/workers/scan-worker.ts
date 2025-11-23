import { chromium } from 'playwright';
import { prisma } from '../prisma';
import * as fs from 'fs';
import * as path from 'path';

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

            // Run axe analysis
            const axeResults: any = await page.evaluate(() => {
                return new Promise((resolve) => {
                    // @ts-ignore
                    window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } }, (err: any, results: any) => {
                        if (err) throw err;
                        resolve(results);
                    });
                });
            });

            // Calculate score
            const totalViolations = axeResults.violations.length;
            const score = Math.max(0, Math.min(100, 100 - totalViolations * 5));

            // Map violations to failed components array
            const failedComponents = axeResults.violations.map((violation) => {
                const impact = violation.impact
                    ? `(${violation.impact.charAt(0).toUpperCase()}${violation.impact.slice(1)})`
                    : '';
                return `${violation.id} ${impact}`.trim();
            });

            console.log(`[SCAN_WORKER] Analysis complete. Score: ${score}, Violations: ${totalViolations}`);

            // Update database
            await prisma.scanResult.update({
                where: { id: scanId },
                data: {
                    status: 'Completed',
                    score: score,
                    failedComponents: failedComponents,
                    reportJson: axeResults as any, // Store full Axe results
                },
            });

            console.log(`[SCAN_WORKER] Scan ${scanId} completed successfully`);
        } finally {
            await browser.close();
        }
    } catch (error) {
        console.error(`[SCAN_WORKER] Error processing scan ${scanId}:`, error);

        // Update scan status to Failed
        try {
            await prisma.scanResult.update({
                where: { id: scanId },
                data: {
                    status: 'Failed',
                },
            });
        } catch (updateError) {
            console.error(`[SCAN_WORKER] Failed to update scan status:`, updateError);
        }
    }
}
