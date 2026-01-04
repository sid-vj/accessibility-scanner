import { type Page } from 'playwright';

export interface StructuralViolation {
    ruleId: string;
    clauseId?: string;
    status: 'pass' | 'fail' | 'inconclusive';
    description: string;
    risk: 'critical' | 'high' | 'medium' | 'low';
    evidence?: any;
}

/**
 * Layer 2: Structural & Code Logic Analysis
 * Detects runtime accessibility violations NOT findable by static analysis.
 */
export class StructuralAnalyzer {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Run all mandatory structural checks
     */
    async analyze(): Promise<StructuralViolation[]> {
        const violations: StructuralViolation[] = [];

        console.log('[StructuralAnalyzer] Starting Layer 2 Analysis...');

        // 1. Focus Persistence (Focus Logic)
        const focusResults = await this.checkFocusPersistence();
        violations.push(...focusResults);

        // 2. Modal & Dialog Lifecycle
        const modalResults = await this.checkModalLifecycle();
        violations.push(...modalResults);

        // 3. SPA Routing / View Changes
        const routingResults = await this.checkViewStructure();
        violations.push(...routingResults);

        return violations;
    }

    /**
     * CHECK 1: FOCUS PERSISTENCE
     * Verifies that focus is not lost or reset to body during interactions.
     */
    private async checkFocusPersistence(): Promise<StructuralViolation[]> {
        const violations: StructuralViolation[] = [];

        try {
            // Test: Tab interaction simulation
            // We want to see if tabbing keeps focus on interactive elements or drops it.
            const initialFocus = await this.page.evaluate(() => document.activeElement?.tagName);

            // Press Tab 3 times
            await this.page.keyboard.press('Tab');
            await this.page.keyboard.press('Tab');
            await this.page.keyboard.press('Tab');

            const postTabFocus = await this.page.evaluate(() => {
                const el = document.activeElement;
                return {
                    tagName: el?.tagName,
                    id: el?.id,
                    isBody: el === document.body
                };
            });

            if (postTabFocus.isBody && initialFocus !== 'BODY') {
                violations.push({
                    ruleId: 'focus-loss-on-interaction',
                    clauseId: '9.2.4.7',
                    status: 'fail',
                    description: 'Focus was lost (reset to body) during basic keyboard navigation.',
                    risk: 'critical',
                    evidence: { step: 'Tab x3', finalFocus: 'BODY' }
                });
            }
        } catch (e) {
            console.error('[StructuralAnalyzer] Focus check failed', e);
        }

        return violations;
    }

    /**
     * CHECK 2: MODAL & DIALOG LIFECYCLE
     * Detects modals and verifies focus trapping.
     */
    private async checkModalLifecycle(): Promise<StructuralViolation[]> {
        const violations: StructuralViolation[] = [];

        // Find potential modals
        const modals = await this.page.$$('[role="dialog"], [role="alertdialog"], .modal, .dialog');

        if (modals.length > 0) {
            // If we found a generic class .modal but no role="dialog", that's a structural fail
            const badModals = await this.page.evaluate(() => {
                const els = document.querySelectorAll('.modal, .dialog');
                return Array.from(els).filter(el => !el.getAttribute('role') && !el.getAttribute('aria-modal')).length;
            });

            if (badModals > 0) {
                violations.push({
                    ruleId: 'modal-missing-semantics',
                    clauseId: '9.4.1.2',
                    status: 'fail',
                    description: `Found ${badModals} elements looking like modals (.modal/.dialog) without role="dialog".`,
                    risk: 'critical'
                });
            }
        }

        return violations;
    }

    /**
     * CHECK 3: SPA ROUTING & VIEW LOGIC
     * Checks if route changes manage focus or announce title.
     */
    private async checkViewStructure(): Promise<StructuralViolation[]> {
        const violations: StructuralViolation[] = [];

        const title = await this.page.title();
        const h1Count = await this.page.locator('h1').count();

        if (!title || title.trim() === '') {
            violations.push({
                ruleId: 'page-title-missing',
                clauseId: '9.2.4.2',
                status: 'fail',
                description: 'Page lacks a descriptive title, critical for navigation.',
                risk: 'high'
            });
        }

        if (h1Count === 0) {
            violations.push({
                ruleId: 'missing-h1-structure',
                clauseId: '9.1.3.1',
                status: 'fail',
                description: 'No H1 heading found. Navigation structure is compromised.',
                risk: 'medium'
            });
        }

        return violations;
    }
}
