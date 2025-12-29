import { chromium, Page, Browser } from 'playwright';
import { prisma } from '../prisma';
import { getAxeTagsForStandards } from '../standards-map';
import { customAxeRules } from '../axe-custom-rules';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as child_process from 'child_process';
import * as http from 'http';
import * as net from 'net';
import * as mime from 'mime-types';
import { promisify } from 'util';
import { COST_PER_PAGE_SCAN } from '../cost-constants';

const exec = promisify(child_process.exec);

/**
 * Run a comprehensive compliance scan on a GitHub repository
 * Pipeline: Clone -> Build -> Serve -> Crawl -> Scan
 */
export async function runRepoComplianceScan(scanId: string): Promise<void> {
    let tempDir = '';
    let server: http.Server | null = null;
    let browser: Browser | null = null;

    try {
        console.log(`[REPO_WORKER] Starting scan for ID: ${scanId}`);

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
        const githubConnection = scan.user.githubConnection;
        if (!githubConnection) throw new Error(`User ${scan.userId} not connected to GitHub`);

        // 2. Setup Workspace
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-scan-'));
        console.log(`[REPO_WORKER] Workspace created: ${tempDir}`);

        // 3. Clone Repository
        console.log(`[REPO_WORKER] Cloning ${scan.repoName}...`);
        const cloneUrl = `https://x-access-token:${githubConnection.accessToken}@github.com/${scan.repoName}.git`;
        await exec(`git clone --depth 1 ${cloneUrl} .`, { cwd: tempDir });

        // 4. Detect Project Root
        const projectRoot = findProjectRoot(tempDir) || tempDir;
        console.log(`[REPO_WORKER] Project root: ${projectRoot}`);

        // 5. Install & Build
        if (fs.existsSync(path.join(projectRoot, 'package.json'))) {
            console.log(`[REPO_WORKER] Installing dependencies and building...`);
            await installAndBuild(projectRoot);
        } else {
            console.log(`[REPO_WORKER] No package.json found, skipping build.`);
        }

        // 6. Identify Build Output
        const buildDir = findBuildDir(projectRoot);
        console.log(`[REPO_WORKER] Serving from: ${buildDir}`);

        // 6. Start Local Server
        const port = await getFreePort();
        server = startServer(buildDir, port);
        const baseUrl = `http://localhost:${port}`;
        console.log(`[REPO_WORKER] Server started at ${baseUrl}`);

        // 7. Crawl & Scan
        console.log(`[REPO_WORKER] Starting crawler...`);
        browser = await chromium.launch({ headless: true });

        const standards = scan.standards || ['wcag2a', 'wcag2aa', 'section508'];
        const results = await crawlAndScan(baseUrl, browser, standards);

        // 8. Process Results
        // 8. Process Results
        const totalViolations = results.reduce((acc, page) => acc + page.violations.length, 0);

        // Calculate Weighted Score across all pages
        let totalDeduction = 0;
        results.forEach(page => {
            page.violations.forEach((violation: any) => {
                const impact = violation.impact;
                let points = 0;
                switch (impact) {
                    case 'critical': points = 5; break;
                    case 'serious': points = 3; break;
                    case 'moderate': points = 1; break;
                    case 'minor': points = 0; break;
                    default: points = 1;
                }
                // Count occurrences per violation
                const occurrences = violation.nodes ? violation.nodes.length : 1;
                totalDeduction += (points * occurrences);
            });
        });

        // Normalize score? If many pages, score could easily be 0.
        // Maybe average score per page? Or just cap at 0.
        // For repo scan, let's average the page scores or keep it strict.
        // Let's stick to the previous logic but with weights: strict deduction.
        // But for 50 pages, 100 - totalDeduction will likely be 0.
        // Let's calculate average score per page.

        const totalPageScores = results.reduce((acc, page) => {
            let pageDeduction = 0;
            page.violations.forEach((v: any) => {
                const impact = v.impact;
                let points = 0;
                switch (impact) {
                    case 'critical': points = 5; break;
                    case 'serious': points = 3; break;
                    case 'moderate': points = 1; break;
                    case 'minor': points = 0; break;
                    default: points = 1;
                }
                const occurrences = v.nodes ? v.nodes.length : 1;
                pageDeduction += (points * occurrences);
            });
            return acc + Math.max(0, 100 - pageDeduction);
        }, 0);

        const score = results.length > 0 ? Math.round(totalPageScores / results.length) : 100;

        const failedComponents = results.flatMap(r =>
            r.violations.map((v: any) => `${v.id} (${v.impact}) on ${r.url}`)
        ).slice(0, 50); // Limit to 50 for DB column

        console.log(`[REPO_WORKER] Scan complete. Pages: ${results.length}, Violations: ${totalViolations}, Score: ${score}`);

        // 9. Save to DB
        await prisma.scanResult.update({
            where: { id: scanId },
            data: {
                status: 'Completed',
                score,
                failedComponents,
                reportJson: {
                    pages: results,
                    totalPages: results.length,
                    totalViolations,
                    standards
                } as any
            }
        });

        // Log Token Usage (Cost Calculation)
        await prisma.tokenLog.create({
            data: {
                userId: scan.userId,
                scanId: scan.id,
                tokens: 0,
                cost: COST_PER_PAGE_SCAN * results.length, // Cost based on number of pages scanned
                model: 'repo-crawler'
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
    } finally {
        // Cleanup
        if (browser) await browser.close();
        if (server) server.close();
        if (tempDir) {
            try {
                fs.rmSync(tempDir, { recursive: true, force: true });
                console.log(`[REPO_WORKER] Cleaned up workspace.`);
            } catch (e) {
                console.error(`[REPO_WORKER] Failed to cleanup temp dir:`, e);
            }
        }
    }
}

async function installAndBuild(cwd: string) {
    // Detect Package Manager
    let installCmd = 'npm install';
    let buildCmd = 'npm run build';

    if (fs.existsSync(path.join(cwd, 'yarn.lock'))) {
        installCmd = 'yarn install';
        buildCmd = 'yarn build';
    } else if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) {
        installCmd = 'pnpm install';
        buildCmd = 'pnpm build';
    }

    // Install
    try {
        console.log(`[REPO_WORKER] Running ${installCmd}...`);
        await exec(installCmd, {
            cwd,
            maxBuffer: 1024 * 1024 * 10,
            env: { ...process.env, NODE_ENV: 'production', CI: 'true' }
        });
    } catch (e: any) {
        throw new Error(`Install failed: ${e.message}`);
    }

    // Build
    try {
        console.log(`[REPO_WORKER] Running ${buildCmd}...`);
        // Check if build script exists in package.json
        const pkg = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'));
        if (!pkg.scripts || !pkg.scripts.build) {
            console.log('[REPO_WORKER] No "build" script found in package.json, skipping build step.');
            return;
        }
        await exec(buildCmd, {
            cwd,
            maxBuffer: 1024 * 1024 * 10,
            env: { ...process.env, NODE_ENV: 'production', CI: 'true' }
        });
    } catch (e: any) {
        console.error(`[REPO_WORKER] Build failed but continuing: ${e.message}`);
        // We continue because sometimes build fails on linting/types but produces output
    }
}

function findProjectRoot(cwd: string): string | null {
    if (fs.existsSync(path.join(cwd, 'package.json'))) return cwd;

    // Check subdirectories
    try {
        const entries = fs.readdirSync(cwd, { withFileTypes: true });
        for (const entry of entries) {
            if (entry.isDirectory()) {
                const subPath = path.join(cwd, entry.name);
                if (fs.existsSync(path.join(subPath, 'package.json'))) {
                    return subPath;
                }
            }
        }
    } catch (e) {
        console.warn(`[REPO_WORKER] Error searching for project root:`, e);
    }
    return null;
}

function findBuildDir(cwd: string): string {
    const candidates = ['dist', 'build', 'out', '.next', 'public'];
    for (const dir of candidates) {
        const fullPath = path.join(cwd, dir);
        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
            return fullPath;
        }
    }
    // Fallback to root if index.html exists (static site without build step?)
    if (fs.existsSync(path.join(cwd, 'index.html'))) {
        return cwd;
    }
    throw new Error('Could not locate build output directory (dist, build, out, .next, public)');
}

function startServer(root: string, port: number): http.Server {
    const server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
        let filePath = path.join(root, reqUrl.pathname);

        // Directory handling / SPA fallback
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }

        if (!fs.existsSync(filePath)) {
            // SPA Fallback: Serve index.html for non-asset requests
            if (!reqUrl.pathname.includes('.')) {
                filePath = path.join(root, 'index.html');
            }
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const contentType = mime.lookup(filePath) || 'application/octet-stream';
            res.writeHead(200, { 'Content-Type': contentType });
            fs.createReadStream(filePath).pipe(res);
        } else {
            res.writeHead(404);
            res.end('Not Found');
        }
    });

    server.listen(port);
    return server;
}

async function getFreePort(): Promise<number> {
    return new Promise((resolve) => {
        const srv = net.createServer();
        srv.listen(0, () => {
            const port = (srv.address() as net.AddressInfo).port;
            srv.close(() => resolve(port));
        });
    });
}

async function crawlAndScan(baseUrl: string, browser: Browser, standards: string[]) {
    const visited = new Set<string>();
    const queue = [baseUrl];
    const results: any[] = [];
    const maxPages = 50; // Safety limit

    // Prepare Axe Tags
    const axeTags = getAxeTagsForStandards(standards);

    const context = await browser.newContext();
    const page = await context.newPage();

    // Inject Axe Source
    const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
    const axeSource = fs.readFileSync(axeCorePath, 'utf8');

    while (queue.length > 0 && visited.size < maxPages) {
        const url = queue.shift()!;
        if (visited.has(url)) continue;
        visited.add(url);

        console.log(`[REPO_WORKER] Scanning: ${url}`);

        try {
            await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

            // Wait for dynamic content
            await page.waitForTimeout(1000);

            // Inject Axe
            await page.evaluate(axeSource);

            // Run Scan
            const violations = await page.evaluate((args) => {
                const { tags, customRules } = args;
                return new Promise<any>((resolve) => {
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
                        resultTypes: ['violations'],
                        rules: {
                            'duplicate-id': { enabled: true }
                        }
                    }, (err: any, results: any) => {
                        if (err) throw err;
                        resolve(results.violations);
                    });
                });
            }, { tags: axeTags, customRules: customAxeRules });

            results.push({
                url,
                violations: violations.map((v: any) => ({
                    id: v.id,
                    impact: v.impact,
                    description: v.description,
                    help: v.help,
                    helpUrl: v.helpUrl,
                    nodes: v.nodes.map((n: any) => ({
                        html: n.html,
                        target: n.target,
                        failureSummary: n.failureSummary
                    }))
                }))
            });

            // Extract Links
            const links = await page.evaluate(() => {
                return Array.from(document.querySelectorAll('a'))
                    .map(a => a.href)
                    .filter(href => href && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('#'));
            });

            for (const link of links) {
                const linkUrl = new URL(link);
                // Only internal links
                if (linkUrl.origin === new URL(baseUrl).origin && !visited.has(link)) {
                    queue.push(link);
                }
            }

        } catch (e: any) {
            console.error(`[REPO_WORKER] Failed to scan ${url}: ${e.message}`);
        }
    }

    await context.close();
    return results;
}
