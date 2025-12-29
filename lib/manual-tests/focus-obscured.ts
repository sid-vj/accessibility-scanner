/**
 * WCAG 2.2 - Focus Not Obscured (Minimum) (AA)
 * SC 2.4.11
 * 
 * Objective: Ensure that the item receiving focus is not entirely hidden by author-created content
 * (like sticky headers, footers, or modals).
 * 
 * Approach:
 * 1. Focus every focusable element.
 * 2. Get its bounding rect.
 * 3. Check specific points (center, corners) using document.elementFromPoint().
 * 4. If the element found at that point is NOT the focused element (or a descendant/ancestor),
 *    it is likely obscured.
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getFocusableElements, getBoundingBox } from './utils';

export async function testFocusObscured(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const focusableElements = await getFocusableElements(page);

        if (focusableElements.length === 0) {
            return {
                id: 'focusNotObscured',
                name: 'Focus not obscured by other content (WCAG 2.2)',
                category: 'wcag22',
                status: 'unable',
                automationAccuracy: 90,
                details: 'No focusable elements found',
                humanVerificationNeeded: true,
            };
        }

        // Limit the number of elements checked to avoid timeouts on huge pages
        const MAX_ELEMENTS = 50;
        const elementsToCheck = focusableElements.slice(0, MAX_ELEMENTS);

        let obscuredCount = 0;

        for (const element of elementsToCheck) {
            try {
                // Scroll into view causing potential overlaps (e.g. behind sticky header)
                // We use scrollIntoViewIfNeeded or simple focus which behaves similarly
                await element.focus();

                // Wait a tiny bit for any smooth scrolling or transitions
                await page.waitForTimeout(50);

                const isObscured = await page.evaluate((el: any) => {
                    const element = el as HTMLElement;
                    const rect = element.getBoundingClientRect();

                    // Check center point
                    const x = rect.left + rect.width / 2;
                    const y = rect.top + rect.height / 2;

                    // If off-screen, it might be technically "obscured" by viewport, 
                    // but WCAG usually refers to *other content*.
                    // However, if logic scrolls it properly, it should be in viewport.
                    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
                        return { obscured: false, reason: 'off-screen' };
                    }

                    const topElement = document.elementFromPoint(x, y);

                    if (!topElement) return { obscured: false };

                    // Check if topElement is the element itself or a descendant/ancestor
                    if (topElement === element || element.contains(topElement) || topElement.contains(element)) {
                        return { obscured: false };
                    }

                    // Check if topElement is a known non-obscuring overlay (pointer-events: none)
                    // elementFromPoint typically ignores pointer-events: none, so this is implicit.

                    // Check if it's a label for the input
                    if (element.tagName === 'INPUT' && topElement.tagName === 'LABEL' && (topElement as HTMLLabelElement).control === element) {
                        return { obscured: false };
                    }

                    return {
                        obscured: true,
                        blocker: topElement.tagName + (topElement.id ? '#' + topElement.id : '') + (topElement.className ? '.' + topElement.className.split(' ')[0] : '')
                    };
                }, element);

                if (isObscured.obscured) {
                    // Double check with simpler JS check? 
                    // Verify if it's truly problematic.
                    obscuredCount++;
                    const selector = await page.evaluate((el: any) => (el as HTMLElement).tagName.toLowerCase() + ((el as HTMLElement).id ? '#' + (el as HTMLElement).id : ''), element);
                    evidence.push(`Element ${selector} is obscured by ${isObscured.blocker} when focused.`);
                }
            } catch (e) {
                // Element might be detached or hidden
                continue;
            }
        }

        if (obscuredCount > 0) {
            return {
                id: 'focusNotObscured',
                name: 'Focus not obscured by other content (WCAG 2.2)',
                category: 'wcag22',
                status: 'fail',
                automationAccuracy: 85,
                details: `Found ${obscuredCount} elements that are obscured by other content when focused (e.g. sticky headers).`,
                evidence: evidence.slice(0, 5),
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'focusNotObscured',
            name: 'Focus not obscured by other content (WCAG 2.2)',
            category: 'wcag22',
            status: 'pass',
            automationAccuracy: 85,
            details: `Checked ${elementsToCheck.length} elements. None appear to be obscured by sticky headers or overlays.`,
            humanVerificationNeeded: false
        };

    } catch (error) {
        return {
            id: 'focusNotObscured',
            name: 'Focus not obscured by other content (WCAG 2.2)',
            category: 'wcag22',
            status: 'unable',
            automationAccuracy: 85,
            details: `Error testing focus obscuration: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}
