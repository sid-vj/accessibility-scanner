import { chromium, BrowserContext, Page } from 'playwright';
import { prisma } from '../prisma';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs';
import * as path from 'path';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

/**
 * Authenticate into the Enterprise SaaS application
 */
async function authenticate(context: BrowserContext, startUrl: string): Promise<Page> {
    const page = await context.newPage();

    // Hardcoded credentials from env
    const username = process.env.SAAS_USERNAME;
    const password = process.env.SAAS_PASSWORD;

    if (!username || !password) {
        throw new Error("Missing SAAS_USERNAME or SAAS_PASSWORD environment variables");
    }

    console.log(`[CRAWLER] Navigating to login page: ${startUrl}`);
    await page.goto(startUrl);

    // Heuristic: Try to find common login fields
    // This might need adjustment based on the specific target app
    try {
        console.log(`[CRAWLER] Attempting login...`);

        // Wait for any of common selectors
        const emailSelector = 'input[type="email"], input[name="email"], input[name="username"], input[id*="user"]';
        await page.waitForSelector(emailSelector, { timeout: 5000 });
        await page.fill(emailSelector, username);

        const passwordSelector = 'input[type="password"], input[name="password"]';
        await page.fill(passwordSelector, password);

        const submitSelector = 'button[type="submit"], input[type="submit"], button:has-text("Login"), button:has-text("Sign in")';
        await page.click(submitSelector);

        // Wait for navigation to a dashboard or similar (url change)
        await page.waitForLoadState('networkidle');

        // Check if we are still on login page (simple check)
        const currentUrl = page.url();
        if (currentUrl.includes('login') || currentUrl.includes('signin')) {
            console.warn(`[CRAWLER] Warning: URL still contains 'login' after submit. Checking for error messages.`);
            // Potential error handling here
        } else {
            console.log(`[CRAWLER] Authentication successful. Current URL: ${currentUrl}`);
        }

    } catch (error) {
        console.error(`[CRAWLER] Authentication failed:`, error);
        throw error;
    }

    return page;
}

/**
 * Run the Enterprise Live Crawl Scan
 */
export async function runEnterpriseScan(scanId: string, startUrl: string): Promise<void> {
    console.log(`[CRAWLER] Starting Enterprise Scan for ID: ${scanId}`);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();

    try {
        // Phase A: Authentication
        const page = await authenticate(context, startUrl);

        // Phase B: Smart Link Discovery (The Crawler)
        const crawledUrls = new Set<string>();
        const pendingUrls = new Set<string>();
        pendingUrls.add(page.url()); // Start from where auth landed us

        const domain = new URL(startUrl).origin;
        const results: { url: string; score: number; violations: any[] }[] = [];
        const maxPages = 5; // Reduced for faster feedback (was 20)

        // Fetch scan settings
        const scan = await prisma.scanResult.findUnique({ where: { id: scanId } });
        const standards = scan?.standards && scan.standards.length > 0 ? scan.standards : ['wcag2a', 'wcag2aa'];
        console.log(`[CRAWLER] Using standards: ${standards.join(', ')}`);

        // Inject Axe-Core
        const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
        const axeSource = fs.readFileSync(axeCorePath, 'utf8');

        while (pendingUrls.size > 0 && crawledUrls.size < maxPages) {
            const currentUrl = pendingUrls.values().next().value as string;
            pendingUrls.delete(currentUrl);

            if (crawledUrls.has(currentUrl)) continue;

            console.log(`[CRAWLER] Crawling: ${currentUrl}`);

            try {
                const response = await page.goto(currentUrl, { waitUntil: 'domcontentloaded' });
                if (!response || response.status() >= 400) {
                    console.warn(`[CRAWLER] Skipping ${currentUrl}: Status ${response?.status()}`);
                    continue;
                }

                // Stabilization
                await page.waitForTimeout(1000);

                // Phase C: Per-Page Analysis
                await page.evaluate(axeSource);

                // Run Axe
                const axeResults = await page.evaluate(async (standards) => {
                    // @ts-ignore
                    return await window.axe.run({ runOnly: { type: 'tag', values: standards } });
                }, standards);

                const violations = axeResults.violations;
                const score = Math.max(0, 100 - (violations.length * 5));

                results.push({
                    url: currentUrl,
                    score,
                    violations
                });

                crawledUrls.add(currentUrl);

                // Link Discovery
                const links = await page.evaluate(() => {
                    return Array.from(document.querySelectorAll('a'))
                        .map(a => a.href)
                        .filter(href => href && !href.startsWith('mailto:') && !href.startsWith('tel:'));
                });

                for (const link of links) {
                    try {
                        const urlObj = new URL(link);
                        // Only internal links
                        if (urlObj.origin === domain && !crawledUrls.has(link)) {
                            // Strip hash/query if needed, for now keep them
                            pendingUrls.add(link);
                        }
                    } catch (e) {
                        // Invalid URL
                    }
                }

            } catch (err) {
                console.error(`[CRAWLER] Error processing ${currentUrl}:`, err);
            }
        }

        // Aggregation
        const totalScore = results.reduce((acc, r) => acc + r.score, 0);
        const avgScore = results.length > 0 ? Math.round(totalScore / results.length) : 0;

        // Collect all violations for triage
        const allViolations: any[] = [];
        results.forEach(r => allViolations.push(...r.violations));

        // Phase 3: Gemini Triage
        const triageReport = await triageViolations(allViolations);

        // Save to DB
        await prisma.scanResult.update({
            where: { id: scanId },
            data: {
                status: 'COMPLETED',
                score: avgScore,
                reportJson: {
                    crawledPages: results.length,
                    pages: results,
                    triage: triageReport,
                    totalViolations: allViolations.length
                }
            }
        });

        console.log(`[CRAWLER] Scan complete. Scanned ${results.length} pages. Avg Score: ${avgScore}`);

    } catch (error) {
        console.error(`[CRAWLER] Fatal error:`, error);
        await prisma.scanResult.update({
            where: { id: scanId },
            data: { status: 'FAILED' }
        });
    } finally {
        await context.close();
        await browser.close();
    }
}

/**
 * Triage violations using Gemini
 */
async function triageViolations(violations: any[]): Promise<any> {
    if (!process.env.GEMINI_API_KEY) return null;

    try {
        // Deduplicate by description/id to avoid huge prompts
        const uniqueViolations = Array.from(new Set(violations.map(v => v.description || v.help)));
        const topViolations = uniqueViolations.slice(0, 20); // Limit to top 20 types

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-002" });

        const prompt = `
        You are an accessibility expert. Analyze these common accessibility violation descriptions found in an enterprise application scan:
        ${JSON.stringify(topViolations)}

        Cluster them by their probable root component or theme (e.g., "Navigation", "Forms", "Color Contrast", "Global Layout").
        Provide a structured JSON output where keys are the themes and values are lists of the violations + a brief remediation tip.
        
        Example Output:
        {
            "Navigation": [
                { "violation": "Links must have discernible text", "fix": "Add aria-label or visible text to icon links" }
            ]
        }
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        // Extract JSON
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return { raw: text };

    } catch (error) {
        console.error(`[CRAWLER] Triage failed:`, error);
        return null;
    }
}
