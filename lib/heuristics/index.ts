
import { Page } from 'playwright';

export interface HeuristicViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    nodes: any[]; // Axe-style node objects
}

/**
 * Run advanced heuristic checks that Axe-core cannot perform (dynamic/behavioral).
 */
export async function runHeuristics(page: Page): Promise<HeuristicViolation[]> {
    const violations: HeuristicViolation[] = [];

    console.log('[HEURISTICS] Starting dynamic analysis...');

    // 1. Reflow Check (320px) - WCAG 1.4.10 / EN 9.1.4.10
    // We need to use a new page or resize current (careful with existing state)
    // Ideally we assume the page is already loaded.
    const reflowResult = await checkReflow(page);
    if (reflowResult) violations.push(reflowResult);

    // 2. Focus Visible (Computed Style) - WCAG 2.4.7 / EN 9.2.4.7
    const focusResult = await checkFocusVisible(page);
    if (focusResult) violations.push(focusResult);

    // 3. Keyboard Trap (Simulation) - WCAG 2.1.2 / EN 9.2.1.2
    // This is expensive/risky, run carefully
    const trapResult = await checkKeyboardTrap(page);
    if (trapResult) violations.push(trapResult);

    // 4. Reduced Motion - WCAG 2.2.2 / EN 9.2.2.2
    // Skipped for now to keep speed up, can add later.

    console.log(`[HEURISTICS] Completed. Found ${violations.length} behavioral issues.`);
    return violations;
}

async function checkReflow(page: Page): Promise<HeuristicViolation | null> {
    try {
        const originalViewport = page.viewportSize();
        await page.setViewportSize({ width: 320, height: 600 });
        // Wait for potential resize listeners
        await page.waitForTimeout(500);

        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const viewportWidth = 320;

        // Restore
        if (originalViewport) await page.setViewportSize(originalViewport);

        if (scrollWidth > viewportWidth) {
            return {
                id: 'reflow-320px',
                impact: 'serious',
                description: 'Content requires horizontal scrolling at 320px width.',
                help: 'Ensure strict responsive design behavior for WCAG 1.4.10 Reflow.',
                nodes: [{ html: '<html>' }] // Generic node
            };
        }
    } catch (err) {
        console.error('[HEURISTICS] Reflow check failed', err);
    }
    return null;
}

async function checkFocusVisible(page: Page): Promise<HeuristicViolation | null> {
    // Collect all interactive elements
    const failingSelectors = await page.evaluate(() => {
        const interactive = document.querySelectorAll('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const fails: string[] = [];

        interactive.forEach((el) => {
            const style = window.getComputedStyle(el);
            // Heuristic: If outline is none/0 AND no box-shadow AND no border change on focus
            // This is hard to check "on focus" purely by static computed style, 
            // but we can check if outline-style is explicitly 'none' which is a strong smell
            // UNLESS logic handles :focus.

            // Better approach: Focus it and check.
            (el as HTMLElement).focus();
            const focusedStyle = window.getComputedStyle(el);

            const hasOutline = focusedStyle.outlineStyle !== 'none' && parseFloat(focusedStyle.outlineWidth) > 0;
            const hasShadow = focusedStyle.boxShadow !== 'none';
            const hasBorder = parseFloat(focusedStyle.borderWidth) > 0; // Weak check

            if (!hasOutline && !hasShadow && !hasBorder) {
                // Double check: typical user agent styles usually provide an outline.
                // If the developer explicitly removed it:
                if (focusedStyle.outlineStyle === 'none' && style.outlineStyle === 'none') {
                    // Get unique selector/identifier roughly
                    let id = el.id ? '#' + el.id : el.tagName.toLowerCase();
                    if (el.className) id += '.' + el.className.split(' ')[0];
                    fails.push(id);
                }
            }
        });
        return fails.slice(0, 10); // Cap at 10 to avoid massive logs
    });

    if (failingSelectors.length > 0) {
        return {
            id: 'focus-visible-enhanced',
            impact: 'serious',
            description: 'Interactive elements lack visible focus indicators.',
            help: 'Ensure :focus states utilize outline or box-shadow (WCAG 2.4.7).',
            nodes: failingSelectors.map(sel => ({ target: [sel], html: `<${sel}>` }))
        };
    }
    return null;
}

async function checkKeyboardTrap(page: Page): Promise<HeuristicViolation | null> {
    // Simple tab cycle simulation
    try {
        await page.keyboard.press('Home'); // Reset

        const focusHistory: string[] = [];
        const MAX_TABS = 30;

        for (let i = 0; i < MAX_TABS; i++) {
            await page.keyboard.press('Tab');
            const data = await page.evaluate(() => {
                const active = document.activeElement;
                if (!active || active === document.body) return null;
                return {
                    tag: active.tagName,
                    id: active.id || '',
                    cls: active.className || ''
                };
            });

            if (data) {
                focusHistory.push(`${data.tag}${data.id ? '#' + data.id : ''}`);
            }
        }

        // Loop detection: specific simple sequence?
        // E.g. A -> B -> A -> B ...
        if (focusHistory.length > 10) {
            const uniqueElements = new Set(focusHistory);
            // If we pressed Tab 30 times but only visited 2 or 3 unique elements, likely a trap.
            if (uniqueElements.size < 4 && focusHistory.length > 15) {
                return {
                    id: 'keyboard-trap-detection',
                    impact: 'critical',
                    description: 'Keyboard focus appears trapped in a small cycle of elements.',
                    help: 'Ensure users can tab out of all containers (WCAG 2.1.2).',
                    nodes: [{ html: 'See Focus History' }]
                };
            }
        }
    } catch (e) {
        console.error('[HEURISTICS] Trap check failed', e);
    }
    return null;
}
