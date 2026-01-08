
import type { Page } from 'playwright';
import { TestResult } from '../types';

export async function runMetaRefreshChecks(page: Page): Promise<TestResult[]> {
    const results: TestResult[] = [];

    // 9.2.2.1 Timing Adjustable
    results.push(await checkMetaRefresh(page));

    return results;
}

async function checkMetaRefresh(page: Page): Promise<TestResult> {
    // Check for <meta http-equiv="refresh">
    const metaRefreshIssues = await page.evaluate(() => {
        const metaTags = Array.from(document.querySelectorAll('meta[http-equiv="refresh"]'));
        const issues: string[] = [];

        metaTags.forEach(meta => {
            const content = meta.getAttribute('content');
            if (!content) return;

            // Content format: "seconds; url=..." or just "seconds"
            // If it refreshes instantly (0), it's usually a redirect and arguably okay (though 301 is better).
            // If it refreshes after > 20 hours, it's exempt.
            // Reference: WCAG 2.2.1 exceptions.

            const parts = content.split(';');
            const delay = parseFloat(parts[0]);

            if (!isNaN(delay)) {
                if (delay > 0 && delay < 72000) { // 20 hours = 72000 seconds
                    issues.push(`Meta refresh detected with ${delay} second delay. content="${content}"`);
                }
            }
        });
        return issues;
    });

    if (metaRefreshIssues.length > 0) {
        return {
            id: 'en-9.2.2.1-timing-adjustable',
            name: 'Timing Adjustable (Meta Refresh)',
            category: 'en301549',
            status: 'fail',
            automationAccuracy: 95,
            details: `Found ${metaRefreshIssues.length} meta refresh tag(s) with a time limit.`,
            evidence: metaRefreshIssues,
            humanVerificationNeeded: true, // User might be able to adjust it, but via meta tag? unlikely.
            enClause: '9.2.2.1'
        };
    }

    return {
        id: 'en-9.2.2.1-timing-adjustable',
        name: 'Timing Adjustable (Meta Refresh)',
        category: 'en301549',
        status: 'pass',
        automationAccuracy: 100,
        details: 'No problematic meta refresh tags found.',
        humanVerificationNeeded: false,
        enClause: '9.2.2.1'
    };
}
