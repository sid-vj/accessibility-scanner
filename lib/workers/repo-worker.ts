import { chromium } from 'playwright';
import { load } from 'cheerio';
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

        // Search for HTML files ONLY in production artifact directories
        // Do NOT fall back to root index.html (which is typically a source template)
        const commonPaths = [
            'dist/index.html',
            'build/index.html',
            'public/index.html',
        ];

        const [owner, repo] = scan.repoName.split('/');

        // Try production paths only
        for (const path of commonPaths) {
            try {
                console.log(`[REPO_WORKER] Trying production path: ${path}`);
                const { data } = await octokit.rest.repos.getContent({
                    owner,
                    repo,
                    path,
                });

                if ('content' in data && data.encoding === 'base64') {
                    htmlContent = Buffer.from(data.content, 'base64').toString('utf-8');
                    foundPath = path;
                    console.log(`[REPO_WORKER] ✓ Found production HTML at: ${path}`);
                    break;
                }
            } catch (error: any) {
                console.log(`[REPO_WORKER] ✗ Not found at ${path}: ${error.status || error.message}`);
                continue;
            }
        }

        if (!htmlContent) {
            const errorMsg = `Could not locate a production index.html file in dist/, build/, or public/ directories. 
This repository may not have build artifacts committed. 
Please ensure your repository contains a built version of the application in one of these directories, or deploy the site and use URL scanning instead.`;
            console.error(`[REPO_WORKER] FATAL: ${errorMsg}`);
            throw new Error(errorMsg);
        }

        console.log(`[REPO_WORKER] File fetched, launching browser...`);

        // Launch browser
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        try {
            // Parse HTML to find CSS and JS links
            const $ = load(htmlContent);
            const cssContents: string[] = [];
            const jsContents: string[] = [];
            const basePath = path.dirname(foundPath);
            const baseUrl = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${basePath === '.' ? '' : basePath + '/'}`;

            // Inject <base> tag for relative path resolution of assets we don't manually fetch (e.g. images)
            $('head').prepend(`<base href="${baseUrl}">`);

            // Sanitize absolute paths (starting with /) to be relative so they respect the <base> tag
            // This fixes 400/404 errors when the repo uses absolute paths (e.g. /assets/logo.svg)
            $('[href], [src]').each((_, el) => {
                const $el = $(el);
                const href = $el.attr('href');
                const src = $el.attr('src');

                if (href && href.startsWith('/') && !href.startsWith('//')) {
                    $el.attr('href', href.substring(1));
                }
                if (src && src.startsWith('/') && !src.startsWith('//')) {
                    $el.attr('src', src.substring(1));
                }
            });

            htmlContent = $.html();
            console.log(`[REPO_WORKER] Injected <base> tag and sanitized asset paths. Base: ${baseUrl}`);

            const cssLinks: string[] = [];
            $('link[rel="stylesheet"]').each((_: any, el: any) => {
                const href = $(el).attr('href');
                if (href && !href.startsWith('http') && !href.startsWith('data:') && !href.startsWith('#')) {
                    cssLinks.push(href);
                }
            });

            const jsLinks: string[] = [];
            $('script[src]').each((_: any, el: any) => {
                const src = $(el).attr('src');
                if (src && !src.startsWith('http') && !src.startsWith('data:') && !src.startsWith('#')) {
                    // Filter out source files that cannot be executed by the browser
                    if (src.endsWith('.tsx') || src.endsWith('.ts') || src.endsWith('.jsx') || src.endsWith('.vue') || src.includes('/src/') || src.startsWith('src/')) {
                        console.log(`[REPO_WORKER] Skipping source file: ${src}`);
                    } else {
                        jsLinks.push(src);
                    }
                    // Remove the script tag to prevent double loading or 404s
                    $(el).remove();
                }
            });
            // Update htmlContent after removing scripts
            htmlContent = $.html();

            console.log(`[REPO_WORKER] Found ${cssLinks.length} local CSS links and ${jsLinks.length} local JS links.`);

            // Determine base directory from foundPath
            // e.g., 'dist/index.html' -> baseDirectory = 'dist/'
            // e.g., 'index.html' -> baseDirectory = ''
            const baseDirectory = basePath && basePath !== '.' ? basePath + '/' : '';
            console.log(`[REPO_WORKER] Base directory for assets: '${baseDirectory || '(root)'}'`);

            /**
             * Centralized path cleaner function
             * Ensures every asset path used in GitHub API calls is correctly structured
             */
            const getRepoAssetPath = (rawAssetPath: string): string => {
                // Strip leading slash if present
                let cleanedPath = rawAssetPath.startsWith('/') ? rawAssetPath.substring(1) : rawAssetPath;

                // Concatenate base directory with cleaned path
                const fullPath = baseDirectory + cleanedPath;

                return fullPath;
            };

            // Helper to fetch content using the centralized path cleaner
            const fetchAsset = async (assetPath: string, type: 'CSS' | 'JS') => {
                try {
                    const repoPath = getRepoAssetPath(assetPath);

                    console.log(`[REPO_WORKER] Fetching ${type}: ${repoPath} (from HTML path: ${assetPath})`);
                    const { data } = await octokit.rest.repos.getContent({
                        owner,
                        repo,
                        path: repoPath,
                    });

                    if ('content' in data && data.encoding === 'base64') {
                        return Buffer.from(data.content, 'base64').toString('utf-8');
                    }
                } catch (error: any) {
                    console.warn(`[REPO_WORKER] Failed to fetch ${type} ${assetPath}: ${error.status || error.message}`);
                }
                return null;
            };

            // Fetch CSS
            for (const link of cssLinks) {
                const content = await fetchAsset(link, 'CSS');
                if (content) cssContents.push(content);
            }

            // Fetch JS
            for (const src of jsLinks) {
                const content = await fetchAsset(src, 'JS');
                if (content) jsContents.push(content);
            }

            // Set content and wait for network to be completely idle
            // This ensures all external resources and async operations complete
            await page.setContent(htmlContent, {
                waitUntil: 'networkidle', // Wait until network is completely idle
                timeout: 30000, // 30s timeout for complex pages
            });

            // Diagnostic: Listen for browser console logs
            page.on('console', msg => console.log(`[BROWSER_CONSOLE] ${msg.type()}: ${msg.text()}`));
            page.on('pageerror', err => console.log(`[BROWSER_ERROR] ${err.message}`));

            // Inject fetched CSS
            if (cssContents.length > 0) {
                console.log(`[REPO_WORKER] Injecting ${cssContents.length} CSS files...`);
                const combinedCss = cssContents.join('\n');
                await page.addStyleTag({ content: combinedCss });
            }

            // Inject fetched JS
            if (jsContents.length > 0) {
                console.log(`[REPO_WORKER] Injecting ${jsContents.length} JS files...`);
                const combinedJs = jsContents.join(';\n');
                await page.addScriptTag({ content: combinedJs });
            }

            // AGGRESSIVE STABILIZATION: Wait 10 seconds for all JavaScript to execute
            // This ensures complex SPAs, custom components, ARIA attributes, and event handlers are fully rendered
            console.log(`[REPO_WORKER] Waiting for DOM to settle (10s - aggressive mode)...`);
            await page.waitForTimeout(10000);

            // INTERACTIVITY TEST: Try to trigger interactive elements to reveal hidden content
            console.log(`[REPO_WORKER] Attempting to trigger interactive elements...`);
            try {
                // Try to click buttons, dropdowns, modals, etc. to reveal hidden ARIA content
                await page.evaluate(() => {
                    // Click all buttons
                    const buttons = document.querySelectorAll('button, [role="button"]');
                    buttons.forEach((btn, idx) => {
                        if (idx < 5) { // Limit to first 5 to avoid infinite loops
                            (btn as HTMLElement).click();
                        }
                    });

                    // Click dropdown triggers
                    const dropdowns = document.querySelectorAll('[aria-haspopup], .dropdown, select');
                    dropdowns.forEach((dd, idx) => {
                        if (idx < 3) {
                            (dd as HTMLElement).click();
                        }
                    });
                });

                // Wait for interactions to complete and content to render
                console.log(`[REPO_WORKER] Waiting 2s for interactive elements to render...`);
                await page.waitForTimeout(2000);

                // KEYBOARD TRAP DETECTION: Simulate Tab keypress to trigger keyboard event listeners
                console.log(`[REPO_WORKER] Simulating Tab keypress to detect keyboard traps...`);
                await page.keyboard.press('Tab');
                await page.waitForTimeout(500); // Brief wait for any keyboard trap handlers

                // FULL PAGE VISIBILITY: Scroll to bottom to ensure all elements are in viewport
                console.log(`[REPO_WORKER] Scrolling page to reveal all content...`);
                await page.evaluate(() => {
                    // Scroll to bottom
                    window.scrollTo(0, document.body.scrollHeight);
                });
                await page.waitForTimeout(1000); // Wait for any lazy-loaded content

                // Scroll back to top for comprehensive scan
                await page.evaluate(() => {
                    window.scrollTo(0, 0);
                });
                await page.waitForTimeout(500);

            } catch (error) {
                console.log(`[REPO_WORKER] Interactive element triggering completed with warnings (expected)`);
            }

            // Diagnostic: Log full DOM content after all interactions
            const fullContent = await page.content();
            console.log('[REPO_WORKER] Rendered DOM Preview (First 500 chars):', fullContent.substring(0, 500));

            console.log(`[REPO_WORKER] Running Axe analysis...`);

            // Inject axe-core manually
            const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
            const axeSource = fs.readFileSync(axeCorePath, 'utf8');
            await page.evaluate(axeSource);

            // Run COMPREHENSIVE axe analysis with MAXIMUM rule set
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const axeResults: any = await page.evaluate(() => {
                return new Promise((resolve) => {
                    // @ts-expect-error - axe is injected globally
                    window.axe.run(document, {
                        // Run ALL WCAG rules including AAA level for maximum detection
                        // This covers keyboard navigation, focus management, ARIA attributes,
                        // color contrast, interactive elements, and best practices
                        runOnly: {
                            type: 'tag',
                            values: ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag21aaa', 'best-practice']
                        },
                        resultTypes: ['violations']
                    }, (err: any, results: any) => {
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
