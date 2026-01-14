
import { scanSourceHelpers } from './ast-analyzer';
import { SourceScanResult } from './source-analyzer';
import * as cheerio from 'cheerio';

/**
 * SSR Scanner
 * Fetches raw HTML from a URL and runs the AST Analyzer on it.
 * This bridges the gap between File Scanning (isolated) and Live Crawling (slow, heavy).
 * 
 * Benefits:
 * - Sees computed DOM tree (parent background colors).
 * - Fast (no browser overhead).
 * - Runs in Serverless (standard fetch).
 */
export async function scanUrl(url: string): Promise<SourceScanResult | null> {
    try {
        console.log(`[SSR] Fetching ${url}...`);

        const response = await fetch(url, {
            headers: {
                // Pretend to be a browser to avoid some bot blocks
                'User-Agent': 'AccessibilityAI-Scanner/1.0',
                'Accept': 'text/html'
            }
        });

        if (!response.ok) {
            console.error(`[SSR] Failed to fetch ${url}: ${response.status} ${response.statusText}`);
            return null;
        }

        const html = await response.text();


        // Run the AST Analyzer on the full HTML
        // We use the URL as the "filePath" for reporting
        let violations = scanSourceHelpers(html, url);

        // Check for "Low Content" (Client-Side Rendering or Blocking)
        const $ = cheerio.load(html); // Re-load to check body stats (scanSourceHelpers loads it internally but we need stats here)
        const bodyText = $('body').text().trim();
        // Check for meaningful tags (p, h1-h6, button, a, img, input, form)
        const meaningfulTags = $('p, h1, h2, h3, h4, h5, h6, button, a, img, input, form, label').length;

        // If very little content and NO violations found, it likely failed to render
        if (violations.length === 0 && (bodyText.length < 50 || meaningfulTags < 3)) {
            violations.push({
                id: 'ssr-limit-csr',
                impact: 'critical',
                description: 'Unable to scan content (Client-Side Rendering Detected)',
                help: 'The scanner detected an empty page, likely due to Client-Side Rendering (React/Vue/Framer). This lightweight scanner requires Server-Side Rendering (SSR) or static HTML. Please upgrade to a plan with "Deep Browser Scanning" or use a compatible site.',
                helpUrl: 'https://accessify-ai.com/docs/troubleshooting/csr-limit',
                tags: ['system.limitation'],
                wcagCriteria: [],
                wcagLevel: '',
                wcagPrinciple: '',
                enClause: '',
                enClauseTitle: '',
                nodes: [{
                    html: '<!-- Empty Body Detected -->',
                    target: ['body'],
                    failureSummary: `Found only ${meaningfulTags} tags and ${bodyText.length} chars of text.`,
                    filePath: url,
                    line: 1,
                    column: 1
                }]
            });
        }

        return {
            filePath: url,
            violations
        };

    } catch (error: any) {
        console.error(`[SSR] Network error scanning ${url}: ${error.message}`);
        return null;
    }
}
