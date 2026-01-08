import { Browser, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { customAxeRules } from '../axe-custom-rules';

export interface PageResult {
    url: string;
    violations: any[];
}

export class RepoCrawler {
    private browser: Browser;
    private visited = new Set<string>();
    private results: PageResult[] = [];
    private maxPages = 50;
    private maxConcurrency = 3; // Limit parallel tabs

    constructor(browser: Browser) {
        this.browser = browser;
    }

    async scan(baseUrl: string, standards: string[]): Promise<PageResult[]> {
        const queue = [baseUrl];
        const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
        const axeSource = fs.readFileSync(axeCorePath, 'utf8');

        // Use a shared context for cookies/cache but close pages
        const context = await this.browser.newContext();

        // Process queue with concurrency limit
        while (queue.length > 0 && this.visited.size < this.maxPages) {
            const batch = queue.splice(0, this.maxConcurrency);
            const promises = batch.map(url => this.processPage(context, url, axeSource, standards, queue));

            await Promise.all(promises);
        }

        await context.close();
        return this.results;
    }

    private async processPage(context: any, url: string, axeSource: string, standards: string[], queue: string[]) {
        if (this.visited.has(url)) return;
        this.visited.add(url);

        const page = await context.newPage();

        try {
            // Optimization: Block media
            await page.route('**/*.{png,jpg,jpeg,gif,svg,mp4,woff,woff2}', (route: any) => route.abort());

            console.log(`[CRAWLER] Scanning: ${url}`);
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 }); // Fast timeout

            // Wait for hydration if needed (short)
            await page.waitForTimeout(1000);

            // Inject Axe
            await page.evaluate(axeSource);

            const activeTags = this.mapStandardsToTags(standards);

            // Run Scan
            const violations = await page.evaluate((args: any) => {
                const { tags, rules } = args;
                return new Promise((resolve) => {
                    // @ts-ignore
                    window.axe.run({
                        runOnly: { type: 'tag', values: tags },
                        rules: { 'duplicate-id': { enabled: true } }
                    }, (err: any, res: any) => resolve(res.violations));
                });
            }, { tags: activeTags });

            this.results.push({ url, violations });

            // Harvest Links
            const links = await page.evaluate(() => {
                return Array.from(document.querySelectorAll('a'))
                    .map(a => a.href)
                    .filter(h => h && !h.startsWith('#') && !h.startsWith('mailto:'));
            });

            for (const link of links) {
                try {
                    const u = new URL(link);
                    const base = new URL(url);
                    if (u.origin === base.origin && !this.visited.has(link)) {
                        queue.push(link);
                    }
                } catch (e) { }
            }

        } catch (e: any) {
            console.error(`[CRAWLER] Error on ${url}: ${e.message}`);
        } finally {
            await page.close();
        }
    }

    private mapStandardsToTags(standards: string[]): string[] {
        // Simple mapping based on existing logic
        let tags: string[] = [];
        if (standards.includes('wcag2a')) tags.push('wcag2a');
        if (standards.includes('wcag2aa')) tags.push('wcag2aa');
        if (standards.includes('wcag21a')) tags.push('wcag21a');
        if (standards.includes('wcag21aa')) tags.push('wcag21aa');
        if (standards.includes('section508')) tags.push('section508');
        if (tags.length === 0) tags = ['wcag2a', 'wcag2aa'];
        return tags;
    }
}
