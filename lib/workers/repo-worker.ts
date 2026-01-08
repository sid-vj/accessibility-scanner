import { chromium, Browser } from 'playwright';
import { prisma } from '../prisma';
import { ProjectBuilder } from './project-builder';
import { RepoCrawler } from './repo-crawler';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as child_process from 'child_process';
import * as http from 'http';
import * as net from 'net';
import * as mime from 'mime-types';
// Note: We'll assume db-models-shim or similar exists, else standard prisma usage
import { COST_PER_PAGE_SCAN } from '../cost-constants';
import { promisify } from 'util';

const exec = promisify(child_process.exec);

export async function runRepoComplianceScan(scanId: string): Promise<void> {
    let tempDir = '';
    let server: http.Server | null = null;
    let browser: Browser | null = null;

    try {
        console.log(`[REPO_WORKER] Starting Modular Scan for ID: ${scanId}`);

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

        // 2. Setup Workspace
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-scan-'));

        // 3. Clone
        console.log(`[REPO_WORKER] Cloning ${scan.repoName}...`);
        const cloneUrl = `https://x-access-token:${githubToken}@github.com/${scan.repoName}.git`;
        await exec(`git clone --depth 1 ${cloneUrl} .`, { cwd: tempDir });

        // 4. Build (Using ProjectBuilder)
        const builder = new ProjectBuilder(tempDir);
        const buildDir = await builder.build();
        console.log(`[REPO_WORKER] Serving from: ${buildDir}`);

        // 5. Serve
        const port = await getFreePort();
        server = startServer(buildDir, port);
        const baseUrl = `http://localhost:${port}`;
        console.log(`[REPO_WORKER] Server started at ${baseUrl}`);

        // 6. Crawl (Using RepoCrawler)
        browser = await chromium.launch({ headless: true });
        const crawler = new RepoCrawler(browser);
        const results = await crawler.scan(baseUrl, scan.standards || ['wcag2a', 'wcag2aa']);

        // 7. Process & Save Results
        const totalViolations = results.reduce((acc, p) => acc + p.violations.length, 0);

        // Calculate Score (Average of Pages)
        let totalScore = 0;
        if (results.length > 0) {
            results.forEach(p => {
                // Simple scoring: 100 - (5 per critical, 3 per serious, 1 per moderate)
                let demerits = 0;
                p.violations.forEach(v => {
                    const weight = v.impact === 'critical' ? 5 : v.impact === 'serious' ? 3 : 1;
                    demerits += weight;
                });
                totalScore += Math.max(0, 100 - demerits);
            });
            totalScore = Math.round(totalScore / results.length);
        } else {
            totalScore = 100;
        }

        const failedComponents = results.flatMap(r =>
            r.violations.map(v => `${v.id} (${v.impact}) on ${r.url}`)
        ).slice(0, 50);

        console.log(`[REPO_WORKER] Scan Complete. Score: ${totalScore}, Violations: ${totalViolations}`);

        await prisma.scanResult.update({
            where: { id: scanId },
            data: {
                status: 'Completed',
                score: totalScore,
                failedComponents,
                reportJson: {
                    pages: results,
                    totalPages: results.length,
                    totalViolations,
                    standards: scan.standards
                } as any
            }
        });

        // Billing
        await prisma.tokenLog.create({
            data: {
                userId: scan.userId,
                scanId: scan.id,
                tokens: 0,
                cost: COST_PER_PAGE_SCAN * results.length,
                model: 'repo-crawler'
            }
        });

    } catch (error: any) {
        console.error(`[REPO_WORKER] Fatal Error:`, error);
        await prisma.scanResult.update({
            where: { id: scanId },
            data: { status: 'Failed', failedComponents: [`Error: ${error.message}`] }
        });
    } finally {
        if (browser) await browser.close();
        if (server) server.close();
        if (tempDir) {
            try { fs.rmSync(tempDir, { recursive: true, force: true }); }
            catch (e) { }
        }
    }
}

// Helpers
function startServer(root: string, port: number): http.Server {
    const server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
        let filePath = path.join(root, reqUrl.pathname);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }

        if (!fs.existsSync(filePath) && !reqUrl.pathname.includes('.')) {
            filePath = path.join(root, 'index.html'); // SPA Fallback
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            res.writeHead(200, { 'Content-Type': mime.lookup(filePath) || 'application/octet-stream' });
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
