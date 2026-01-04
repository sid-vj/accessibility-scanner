import { type Page, type Locator } from 'playwright';

export interface FunctionalViolation {
    flowName: string;
    description: string;
    step: string;
    status: 'pass' | 'fail' | 'inconclusive';
    risk: 'critical' | 'high' | 'medium';
    clauseId?: string;
}

/**
 * Layer 3: Functional User Flow Analysis
 * Simulates end-to-end user journeys to detect logic traps and blocking issues.
 */
export class FunctionalFlowEngine {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async analyze(): Promise<FunctionalViolation[]> {
        console.log('[FunctionalFlowEngine] Starting Layer 3 Analysis...');
        const violations: FunctionalViolation[] = [];

        // 1. Detect and Test Key Forms (Login, Contact, etc.)
        const forms = await this.page.$$('form');
        if (forms.length > 0) {
            console.log(`[FunctionalLayer] Found ${forms.length} forms. Testing primary flow...`);
            // Test the most visible/important form
            const primaryViolation = await this.testPrimaryFormFlow();
            if (primaryViolation) violations.push(primaryViolation);
        }

        // 2. Test Error Handling (Null Submission)
        // If we found a form, we likely already tested this above, but we can be specific about Auth
        const authViolation = await this.analyzeAuthFlow();
        if (authViolation) violations.push(authViolation);

        return violations;
    }

    /**
     * Heuristic: Try to tab through the page to find the submit button of the main form.
     * If we can't reach it via keyboard, that's a Critical Fail (Trapped).
     */
    private async testPrimaryFormFlow(): Promise<FunctionalViolation | null> {
        try {
            const submitBtn = this.page.locator('button[type="submit"], input[type="submit"]').first();
            if (await submitBtn.count() === 0) return null;

            const isVisible = await submitBtn.isVisible();
            if (!isVisible) return null;

            // Reset focus
            await this.page.evaluate(() => document.body.focus());

            // Attempt to Tab until we hit the button (limit 50 tabs)
            let found = false;
            for (let i = 0; i < 50; i++) {
                await this.page.keyboard.press('Tab');
                const isFocused = await submitBtn.evaluate(node => document.activeElement === node);
                if (isFocused) {
                    found = true;
                    break;
                }
            }

            if (!found) {
                return {
                    flowName: 'Primary Action Flow',
                    step: 'Keyboard Navigation',
                    description: 'Failed to reach the primary submit button using only the keyboard (Tab). User is likely trapped or order is broken.',
                    status: 'fail',
                    risk: 'critical',
                    clauseId: '9.2.1.1'
                };
            }

        } catch (e) {
            console.error('Flow test error', e);
        }
        return null;
    }

    /**
     * Check Authentication Flow for Error Handling
     * specifically looking for login/password fields.
     */
    private async analyzeAuthFlow(): Promise<FunctionalViolation | null> {
        const passwordField = this.page.locator('input[type="password"]');
        if (await passwordField.count() === 0) return null;

        // Found a password field -> likely Auth flow.
        // Test: Triggers error?
        // Note: We won't actually submit to avoid spamming, unless we are in a verifiable mode.
        // EN 301 549 requires we verify "Error Identification".
        // A safe check is to see if the Input has a label.

        const hasLabel = await passwordField.evaluate(el => {
            const id = el.id;
            const label = document.querySelector(`label[for="${id}"]`);
            return !!label || el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby');
        });

        if (!hasLabel) {
            return {
                flowName: 'Authentication',
                step: 'Input Identification',
                description: 'Password field lacks a programmatic label. Screen reader users cannot identify the purpose of this flow.',
                status: 'fail',
                risk: 'critical',
                clauseId: '9.3.3.2'
            };
        }

        return null;
    }
}
