/**
 * Repository Compliance Scanner - Serverless Compatible
 * Uses GitHub API to fetch source files and static analysis to find issues
 * No git, npm, or Playwright required - works in Vercel serverless
 */

import { prisma } from '../prisma';
import { fetchRepoSourceFiles, getLatestCommitHash, getChangedFiles, fetchMultipleFiles } from '../github-api';
import {
    scanSourceFiles,
    calculateScore,
    getTotalViolations,
    SourceScanResult
} from '../source-analyzer';
import { scanSourceHelpers } from '../ast-analyzer';
import { scanReactJSX } from '../react-scanner';
import { scanUrl } from '../ssr-scanner';
import { harvestContent } from '../semantic-harvester';
import { auditSemantics } from '../semantic-auditor';
import { COST_PER_PAGE_SCAN } from '../cost-constants';
import { deriveEnViolations } from '../en-compliance';

export async function runRepoComplianceScan(scanId: string): Promise<void> {
    try {
        console.log(`[REPO_WORKER] Starting Source Analysis Scan for ID: ${scanId}`);

        // 1. Fetch Scan Record
        const scan = await prisma.scanResult.findUnique({
            where: { id: scanId },
            include: {
                user: {
                    include: {
                        // @ts-ignore
                        githubConnection: true,
                    },
                },
            },
        });

        if (!scan || !scan.repoName) throw new Error(`Scan ${scanId} not found or missing repoName`);

        // @ts-ignore
        const githubToken = scan.user.githubConnection?.accessToken;
        if (!githubToken) throw new Error(`User ${scan.userId} not connected to GitHub`);

        // 2. Determine Scan Strategy (Full vs Incremental)
        console.log(`[REPO_WORKER] Checking scan strategy for ${scan.repoName}...`);

        let sourceFiles = new Map<string, string>();
        let latestHash = '';
        let isIncremental = false;

        try {
            // Get current HEAD hash
            latestHash = await getLatestCommitHash(scan.repoName, githubToken);

            // Find previous completed scan for this project to compare against
            // scan.projectId might be null if it's a quick scan, but usually it's set.
            if (scan.projectId) {
                const lastScan = await prisma.scanResult.findFirst({
                    where: {
                        projectId: scan.projectId,
                        status: 'Completed',
                        id: { not: scanId }, // Exclude current
                        commitHash: { not: null }
                    },
                    orderBy: { createdAt: 'desc' }
                });

                if (lastScan && lastScan.commitHash) {
                    console.log(`[REPO_WORKER] Found previous scan ${lastScan.id} with hash ${lastScan.commitHash}`);
                    if (lastScan.commitHash === latestHash) {
                        console.log('[REPO_WORKER] No changes since last scan. Skipping re-scan.');
                        // In reality we might just return success immediately or re-display old results.
                        // For now, let's proceed but maybe with empty files or re-verify?
                        // If we want to force re-scan, we ignore this. 
                        // Let's assume user WANTS a scan, maybe config changed.
                        // But if files are same, diff is empty.
                        // Let's TRY to get changed files, if empty, maybe we just scan nothing and return huge success?
                    }

                    try {
                        const changedPaths = await getChangedFiles(scan.repoName, githubToken, lastScan.commitHash, latestHash);
                        console.log(`[REPO_WORKER] Incremental Scan: ${changedPaths.length} files changed.`);

                        if (changedPaths.length > 0) {
                            sourceFiles = await fetchMultipleFiles(scan.repoName, changedPaths, githubToken);
                            isIncremental = true;
                        } else {
                            console.log('[REPO_WORKER] No file changes detected via Diff. Scanning everything (Safety Fallback).');
                            // Fallback to full scan logic below
                        }
                    } catch (diffError) {
                        console.warn(`[REPO_WORKER] Incremental diff failed (${(diffError as Error).message}). Falling back to full scan.`);
                    }
                }
            }
        } catch (hashError) {
            console.warn(`[REPO_WORKER] Failed to resolve commit hash. Defaulting to full scan.`);
        }

        // Fallback: Full Scan if no incremental source files found (and logic didn't explicitly say "0 changes")
        if (sourceFiles.size === 0) {
            console.log(`[REPO_WORKER] Performing FULL SCAN of ${scan.repoName}...`);
            sourceFiles = await fetchRepoSourceFiles(scan.repoName, githubToken);
        }

        console.log(`[REPO_WORKER] Scanning ${sourceFiles.size} files.`);

        // 3. Run static source analysis
        console.log(`[REPO_WORKER] Analyzing source files...`);
        // 3. Run static source analysis (Regex)
        console.log(`[REPO_WORKER] Analyzing source files (Regex)...`);
        const regexResults: SourceScanResult[] = scanSourceFiles(sourceFiles);


        // Phase 3: True AST Analysis (using ts-morph)
        console.log(`[REPO_WORKER] Analyzing source files (True AST)...`);
        const astViolations: SourceScanResult[] = [];
        const semanticViolations: SourceScanResult[] = [];

        // Lazy load TsScanner to avoid startup cost if not needed
        const { tsScanner } = await import('../ast/ts-scanner');

        for (const [filePath, content] of sourceFiles.entries()) {
            // Scan TSX/TS files with deep AST
            if (filePath.match(/\.(tsx|ts|jsx)$/)) {
                try {
                    const violations = tsScanner.scan(content, filePath);
                    if (violations.length > 0) {
                        astViolations.push({ filePath, violations });
                    }
                } catch (err: any) {
                    console.error(`[AST] Failed to scan ${filePath}: ${err.message}`);
                }
            }

            // Legacy Regex/Cheerio fallback for HTML files if needed
            if (filePath.endsWith('.html')) {
                const violations = scanSourceHelpers(content, filePath);
                if (violations.length > 0) {
                    astViolations.push({ filePath, violations });
                }
            }
        }

        // Removed separate reactViolations array as tsScanner handles it
        // Removed separate regexResults line as we want AST to handle structure now
        // But we might want to keep regex for simple text files? 
        // Let's keep regex for non-TSX files if useful, but for now simplify.

        // If we want to keep RegEx for other file types:
        // const regexResults = scanSourceFiles(sourceFiles); 
        // For now, let's assume AST covers the React needs.

        const results = [...regexResults, ...astViolations, ...semanticViolations];


        // Phase 5b: Derive EN 301 549 Clause 5 (Functional Performance) failures
        // Requires existing results to determine if blind/low-vision criteria failed
        const derivedEnViolations = deriveEnViolations(results.flatMap(r => r.violations));

        if (derivedEnViolations.length > 0) {
            results.push({
                filePath: "Derived Impact Analysis",
                violations: derivedEnViolations
            });
        }

        // 4. Calculate metrics
        const totalViolations = getTotalViolations(results);
        const score = calculateScore(results);

        // 5. Aggregate violations by ID across all files
        const violationMap = new Map<string, any>();

        for (const result of results) {
            for (const violation of result.violations) {
                if (!violationMap.has(violation.id)) {
                    violationMap.set(violation.id, {
                        id: violation.id,
                        impact: violation.impact,
                        description: violation.description,
                        help: violation.help,
                        helpUrl: violation.helpUrl,
                        wcagCriteria: violation.wcagCriteria,
                        wcagLevel: violation.wcagLevel,
                        wcagPrinciple: violation.wcagPrinciple,
                        enClause: violation.enClause,
                        enClauseTitle: violation.enClauseTitle,
                        tags: violation.tags,
                        nodes: []
                    });
                }

                // Add all nodes from this violation to the aggregated one
                const aggregated = violationMap.get(violation.id)!;
                for (const node of violation.nodes) {
                    aggregated.nodes.push({
                        html: node.html,
                        target: node.target,
                        failureSummary: node.failureSummary,
                        filePath: node.filePath,
                        line: node.line,
                        column: node.column
                    });
                }
            }
        }

        // Convert map to array of unique violations
        const aggregatedViolations = Array.from(violationMap.values());

        // Sort by impact severity
        const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
        aggregatedViolations.sort((a, b) =>
            (impactOrder[a.impact as keyof typeof impactOrder] || 4) -
            (impactOrder[b.impact as keyof typeof impactOrder] || 4)
        );

        // Create simplified page format with aggregated violations
        const formattedReport = {
            violations: aggregatedViolations,
            totalPages: sourceFiles.size,
            totalViolations,
            uniqueViolations: aggregatedViolations.length,
            standards: scan.standards,
            scanType: 'source-analysis',
            filesScanned: sourceFiles.size,
            summary: {
                critical: aggregatedViolations.filter(v => v.impact === 'critical').length,
                serious: aggregatedViolations.filter(v => v.impact === 'serious').length,
                moderate: aggregatedViolations.filter(v => v.impact === 'moderate').length,
                minor: aggregatedViolations.filter(v => v.impact === 'minor').length
            }
        };

        // Create summary of failed components with WCAG info
        const failedComponents = aggregatedViolations.map(v => {
            const wcag = v.wcagCriteria.length > 0 ? ` [WCAG ${v.wcagCriteria.join(', ')}]` : '';
            const en = v.enClause ? ` [EN ${v.enClause}]` : '';
            return `${v.id} (${v.impact})${wcag}${en} - ${v.nodes.length} instances`;
        }).slice(0, 50);

        console.log(`[REPO_WORKER] Scan Complete. Score: ${score}, Unique Issues: ${aggregatedViolations.length}, Total Instances: ${totalViolations}, Files Scanned: ${sourceFiles.size}`);

        // 6. Update database
        await prisma.scanResult.update({
            where: { id: scanId },
            data: {
                status: 'Completed',
                score,
                failedComponents,
                reportJson: formattedReport as any,
                commitHash: latestHash
            }
        });

        // 7. Log cost
        await prisma.tokenLog.create({
            data: {
                userId: scan.userId,
                scanId: scan.id,
                tokens: 0,
                cost: COST_PER_PAGE_SCAN * Math.ceil(sourceFiles.size / 10),
                model: 'source-analyzer'
            }
        });

    } catch (error: any) {
        console.error(`[REPO_WORKER] Fatal Error:`, error);
        await prisma.scanResult.update({
            where: { id: scanId },
            data: {
                status: 'Failed',
                failedComponents: [`Error: ${error.message}`]
            }
        });
    }
}
