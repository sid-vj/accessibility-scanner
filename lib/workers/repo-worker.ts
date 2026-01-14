/**
 * Repository Compliance Scanner - Serverless Compatible
 * Uses GitHub API to fetch source files and static analysis to find issues
 * No git, npm, or Playwright required - works in Vercel serverless
 */

import { prisma } from '../prisma';
import { fetchRepoSourceFiles } from '../github-api';
import {
    scanSourceFiles,
    calculateScore,
    getTotalViolations,
    SourceScanResult
} from '../source-analyzer';
import { COST_PER_PAGE_SCAN } from '../cost-constants';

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

        // 2. Fetch source files via GitHub API
        console.log(`[REPO_WORKER] Fetching source files for ${scan.repoName}...`);
        const sourceFiles = await fetchRepoSourceFiles(scan.repoName, githubToken);
        console.log(`[REPO_WORKER] Fetched ${sourceFiles.size} files`);

        // 3. Run static source analysis
        console.log(`[REPO_WORKER] Analyzing source files...`);
        const results: SourceScanResult[] = scanSourceFiles(sourceFiles);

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
                reportJson: formattedReport as any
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
