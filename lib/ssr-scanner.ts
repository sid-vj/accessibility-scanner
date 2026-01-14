
import { scanSourceHelpers } from './ast-analyzer';
import { SourceScanResult } from './source-analyzer';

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
        const violations = scanSourceHelpers(html, url);

        return {
            filePath: url,
            violations
        };

    } catch (error: any) {
        console.error(`[SSR] Network error scanning ${url}: ${error.message}`);
        return null;
    }
}
