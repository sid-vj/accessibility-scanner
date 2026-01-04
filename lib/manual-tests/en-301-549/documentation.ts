import { type Page } from 'playwright';
import { type TestResult } from '../types';

export async function checkEnDocumentation(page: Page): Promise<TestResult[]> {
    const results: TestResult[] = [];

    // Clause 12.1.1: Accessibility and Compatibility Features (Accessibility Statement)
    // Heuristic: Look for links with text "Accessibility", "Accessibility Statement", "A11y"
    let status: 'pass' | 'fail' | 'partial' = 'fail';
    let details = 'No Accessibility Statement link found on the page.';
    let evidence: string[] = [];

    try {
        const a11yLinks = await page.getByRole('link').filter({ hasText: /accessibility|a11y|barrier-free/i }).all();

        if (a11yLinks.length > 0) {
            status = 'pass';
            // Extract hrefs for evidence
            for (const link of a11yLinks) {
                const href = await link.getAttribute('href');
                const text = await link.textContent();
                evidence.push(`Found link "${text?.trim()}" -> ${href}`);
            }
            details = 'Accessibility statement or related help link found.';
        } else {
            // Check footer specifically? Usually covered by global link check
            // logic check: search page text for "Accessibility Statement"
            const bodyText = await page.textContent('body');
            if (bodyText && /accessibility statement/i.test(bodyText)) {
                status = 'partial';
                details = 'Text "Accessibility Statement" found, but no clear link identified via heuristics.';
            }
        }
    } catch (e) {
        status = 'partial';
        details = 'Error checking for accessibility statement: ' + (e as Error).message;
    }

    results.push({
        id: 'en-12.1.1-a11y-statement',
        name: 'Accessibility Statement Presence (Clause 12.1.1)',
        category: 'en301549',
        status: status,
        automationAccuracy: 80,
        details: details,
        evidence: evidence,
        humanVerificationNeeded: true, // Always verify it's a valid statement
        enClause: '12.1.1'
    });

    return results;
}
