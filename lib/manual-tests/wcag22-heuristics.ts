/**
 * WCAG 2.2 - General Heuristic Tests
 * 
 * Covers:
 * - 3.3.8 Accessible Authentication
 * - 3.2.6 Consistent Help
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

/**
 * 3.3.8 Accessible Authentication (Minimum) (AA)
 * Check if login fields have autocomplete to support password managers
 */
export async function testAccessibleAuth(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const authFields = await page.$$('input[type="password"], input[name*="email"], input[name*="user"], input[name*="login"]');

        if (authFields.length === 0) {
            return {
                id: 'accessibleAuth',
                name: 'Accessible Authentication (Autocomplete)',
                category: 'wcag22',
                status: 'pass', // N/A effectively
                automationAccuracy: 90,
                details: 'No authentication fields detected.',
                humanVerificationNeeded: false
            };
        }

        let missingAutocomplete = 0;

        for (const field of authFields) {
            const evaluation = await page.evaluate((el: any) => {
                const element = el as HTMLInputElement;
                const type = element.type;
                const autocomplete = element.getAttribute('autocomplete');
                const id = element.id || element.name || 'unnamed-input';

                if (type === 'password' && (!autocomplete || autocomplete === 'off' || autocomplete === 'new-password')) {
                    // new-password is fine for registration, but 'current-password' is better for login
                    // 'off' is bad for managers
                    if (autocomplete === 'off') return { safe: false, msg: `Password field #${id} has autocomplete="off"` };
                    // If missing, browser heuristic might work, but explicit is required
                    if (!autocomplete) return { safe: false, msg: `Password field #${id} missing autocomplete attribute` };
                }

                if ((type === 'email' || element.name.includes('email')) && !autocomplete) {
                    return { safe: false, msg: `Email field #${id} missing autocomplete attribute` };
                }

                return { safe: true };
            }, field);

            if (!evaluation.safe && evaluation.msg) {
                missingAutocomplete++;
                evidence.push(evaluation.msg);
            }
        }

        if (missingAutocomplete > 0) {
            return {
                id: 'accessibleAuth',
                name: 'Accessible Authentication (Autocomplete)',
                category: 'wcag22',
                status: 'fail',
                automationAccuracy: 95,
                details: `Found ${missingAutocomplete} authentication fields with missing or incorrect autocomplete attributes.`,
                evidence: evidence,
                humanVerificationNeeded: false
            };
        }

        return {
            id: 'accessibleAuth',
            name: 'Accessible Authentication (Autocomplete)',
            category: 'wcag22',
            status: 'pass',
            automationAccuracy: 95,
            details: 'Authentication fields have valid autocomplete attributes.',
            humanVerificationNeeded: false
        };

    } catch (error) {
        return {
            id: 'accessibleAuth',
            name: 'Accessible Authentication (Autocomplete)',
            category: 'wcag22',
            status: 'unable',
            automationAccuracy: 95,
            details: `Error testing Auth: ${error}`,
            humanVerificationNeeded: true
        };
    }
}

/**
 * 3.2.6 Consistent Help (A)
 * 
 * Check for presence of common help mechanisms in expected locations.
 * Limitation: Cannot compare across multiple pages in this single-page test runner 
 * without persistence. We just detect *presence* here as a signal.
 */
export async function testConsistentHelp(page: Page): Promise<TestResult> {
    try {
        // Look for help patterns
        const helpLinks = await page.$$(`
            a[href*="help"], a[href*="support"], a[href*="contact"],
            button:has-text("Help"), button:has-text("Support"),
            [aria-label*="help"], [aria-label*="support"]
        `);

        if (helpLinks.length > 0) {
            return {
                id: 'consistentHelp',
                name: 'Consistent Help (WCAG 2.2)',
                category: 'wcag22',
                status: 'pass',
                automationAccuracy: 60,
                details: `Found ${helpLinks.length} help/support mechanisms. Verify they are in the same relative order if repeated on other pages.`,
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'consistentHelp',
            name: 'Consistent Help (WCAG 2.2)',
            category: 'wcag22',
            status: 'unable', // Not failed, just not present or not detected
            automationAccuracy: 60,
            details: 'No standard help mechanisms detected. If this page offers help, ensure it is consistently located.',
            humanVerificationNeeded: true
        };

    } catch (error) {
        return {
            id: 'consistentHelp',
            name: 'Consistent Help (WCAG 2.2)',
            category: 'wcag22',
            status: 'unable',
            automationAccuracy: 60,
            details: `Error testing help: ${error}`,
            humanVerificationNeeded: true
        };
    }
}
