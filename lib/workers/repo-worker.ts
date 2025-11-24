import { chromium } from 'playwright';
import { prisma } from '../prisma';
import * as fs from 'fs';
import * as path from 'path';
import { Octokit } from 'octokit';

/**
 * Run a compliance scan on a GitHub repository file
 * @param scanId - The ID of the ScanResult record to process
 */
export async function runRepoComplianceScan(scanId: string): Promise<void> {
    try {
        console.log(`[REPO_WORKER] Starting scan for ID: ${scanId}`);

        // Fetch the scan record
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

        if (!scan) {
            throw new Error(`Scan ${scanId} not found`);
        }

        if (!scan.repoName) {
            throw new Error(`Scan ${scanId} missing repoName`);
        }

        // @ts-ignore
        const githubConnection = scan.user.githubConnection;
        if (!githubConnection) {
            throw new Error(`User ${scan.userId} not connected to GitHub`);
        }

        console.log(`[REPO_WORKER] Searching for HTML files in: ${scan.repoName}`);

        // Fetch file content from GitHub
        const octokit = new Octokit({ auth: githubConnection.accessToken });
        let htmlContent = '';
        let foundPath = '';

        // Common locations for HTML files
        const commonPaths = [
            'index.html',
            'public/index.html',
            'dist/index.html',
            'build/index.html',
            'src/index.html',
            'docs/index.html',
        ];

        const [owner, repo] = scan.repoName.split('/');

        // Try common paths first
        for (const path of commonPaths) {
            try {
                console.log(`[REPO_WORKER] Trying path: ${path}`);
                const { data } = await octokit.rest.repos.getContent({
                    owner,
                    repo,
                    path,
                });

                if ('content' in data && data.encoding === 'base64') {
                    htmlContent = Buffer.from(data.content, 'base64').toString('utf-8');
                    foundPath = path;
                    console.log(`[REPO_WORKER] Found HTML file at: ${path}`);
                    break;
                }
            } catch (error) {
                // Continue to next path
                continue;
            }
        }

        // If still not found, search the repository root for any .html files
        if (!htmlContent) {
            try {
                console.log(`[REPO_WORKER] Searching repository root for .html files`);
                const { data: rootContents } = await octokit.rest.repos.getContent({
                    owner,
                    repo,
                    path: '',
                });

                if (Array.isArray(rootContents)) {
                    const htmlFile = rootContents.find(
                        (file: any) => file.type === 'file' && file.name.endsWith('.html')
                    );

                    if (htmlFile) {
                        const { data: fileData } = await octokit.rest.repos.getContent({
                            owner,
                            repo,
                            path: htmlFile.path,
                        });

                        if ('content' in fileData && fileData.encoding === 'base64') {
                            htmlContent = Buffer.from(fileData.content, 'base64').toString('utf-8');
                            foundPath = htmlFile.path;
                            console.log(`[REPO_WORKER] Found HTML file at: ${htmlFile.path}`);
                        }
                    }
                }
            } catch (error) {
                console.error(`[REPO_WORKER] Failed to search repository:`, error);
            }
        }

        if (!htmlContent) {
            throw new Error('Could not find any HTML files in the repository. Please ensure your repository contains at least one .html file in the root, public/, dist/, build/, src/, or docs/ directory.');
        }

        console.log(`[REPO_WORKER] File fetched, launching browser...`);

        // Launch browser
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        try {
            // Set content directly
            await page.setContent(htmlContent, {
                waitUntil: 'domcontentloaded',
            });

            console.log(`[REPO_WORKER] Content loaded, running Axe analysis...`);

            // Inject axe-core manually
            const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
            const axeSource = fs.readFileSync(axeCorePath, 'utf8');
            await page.evaluate(axeSource);

            // Run axe analysis
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const axeResults: any = await page.evaluate(() => {
                return new Promise((resolve) => {
                    // @ts-expect-error - axe is injected globally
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
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const failedComponents = axeResults.violations.map((violation: any) => {
                const impact = violation.impact
                    ? `(${violation.impact.charAt(0).toUpperCase()}${violation.impact.slice(1)})`
                    : '';
                return `${violation.id} ${impact}`.trim();
            });

            console.log(`[REPO_WORKER] Analysis complete. Score: ${score}, Violations: ${totalViolations}`);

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

            console.log(`[REPO_WORKER] Scan ${scanId} completed successfully`);
        } finally {
            await browser.close();
        }
    } catch (error: any) {
        console.error(`[REPO_WORKER] Error processing scan ${scanId}:`, error);

        // Update scan status to Failed
        try {
            await prisma.scanResult.update({
                where: { id: scanId },
                data: {
                    status: 'Failed',
                    // Store error message in failedComponents for visibility if needed, or just leave it empty
                    failedComponents: [`Error: ${error.message}`],
                },
            });
        } catch (updateError) {
            console.error(`[REPO_WORKER] Failed to update scan status:`, updateError);
        }
    }
}
