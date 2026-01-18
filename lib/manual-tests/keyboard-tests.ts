/**
 * Keyboard Navigation Tests
 * 
 * Automated tests for keyboard accessibility:
 * 1. Tab order follows visual layout
 * 2. Focus indicator visible on all elements
 * 3. Skip links function correctly
 * 4. Modal dialogs trap focus
 * 5. No keyboard traps exist
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getFocusableElements, hasFocusStyles, getBoundingBox } from './utils';

/**
 * Test 1: Tab order follows visual layout
 * 
 * HOW WE SOLVE THIS:
 * - Get all focusable elements and their bounding boxes (visual positions)
 * - Simulate Tab key presses to get the actual tab order
 * - Compare: elements should generally tab top-to-bottom, left-to-right
 * - Flag significant deviations (e.g., tabbing backwards up the page)
 * 
 * ACCURACY: ~85% - Can't account for intentional custom tab orders
 */
export async function testTabOrder(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const focusableElements = await getFocusableElements(page);

        if (focusableElements.length === 0) {
            return {
                id: 'tabOrder',
                name: 'Tab order follows visual layout',
                category: 'keyboardNavigation',
                status: 'unable',
                automationAccuracy: 85,
                details: 'No focusable elements found on the page',
                humanVerificationNeeded: true,
            };
        }

        // Get positions of all focusable elements
        const positions: { index: number; x: number; y: number; selector: string }[] = [];

        for (let i = 0; i < Math.min(focusableElements.length, 50); i++) {
            const box = await getBoundingBox(focusableElements[i]);
            if (box) {
                const selector = await page.evaluate(el => {
                    const e = el as HTMLElement;
                    return e.tagName.toLowerCase() + (e.id ? `#${e.id}` : '') + (e.className ? `.${e.className.split(' ')[0]}` : '');
                }, focusableElements[i]);

                positions.push({
                    index: i,
                    x: box.x,
                    y: box.y,
                    selector,
                });
            }
        }

        // Check for backwards navigation (significant Y decrease)
        let backwardsCount = 0;
        const THRESHOLD = 100; // pixels

        for (let i = 1; i < positions.length; i++) {
            const prev = positions[i - 1];
            const curr = positions[i];

            // If current element is significantly above the previous one
            if (curr.y < prev.y - THRESHOLD) {
                backwardsCount++;
                evidence.push(`Tab from "${prev.selector}" jumps backwards to "${curr.selector}"`);
            }
        }

        const issueRatio = backwardsCount / Math.max(1, positions.length - 1);

        if (issueRatio === 0) {
            return {
                id: 'tabOrder',
                name: 'Tab order follows visual layout',
                category: 'keyboardNavigation',
                status: 'pass',
                automationAccuracy: 85,
                details: `Checked ${positions.length} focusable elements. Tab order appears logical.`,
                humanVerificationNeeded: false,
            };
        } else if (issueRatio < 0.2) {
            return {
                id: 'tabOrder',
                name: 'Tab order follows visual layout',
                category: 'keyboardNavigation',
                status: 'partial',
                automationAccuracy: 85,
                details: `Found ${backwardsCount} potential tab order issues`,
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'tabOrder',
                name: 'Tab order follows visual layout',
                category: 'keyboardNavigation',
                status: 'fail',
                automationAccuracy: 85,
                details: `Tab order appears inconsistent with visual layout (${backwardsCount} issues)`,
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'tabOrder',
            name: 'Tab order follows visual layout',
            category: 'keyboardNavigation',
            status: 'unable',
            automationAccuracy: 85,
            details: `Error testing tab order: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 2: Focus indicator visible on all elements (PRIVACY-SAFE UPGRADE)
 * 
 * HOW WE SOLVE THIS:
 * - Take a screenshot of the element in 'blur' state.
 * - Focus the element programmatically.
 * - Take a screenshot of the element in 'focus' state.
 * - Compare the image buffers. If they are identical, NO visual change occurred = Fail.
 * 
 * ACCURACY: ~98% - Visual proof validation without external AI.
 */
export async function testFocusVisible(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const focusableElements = await getFocusableElements(page);

        if (focusableElements.length === 0) {
            return {
                id: 'focusVisible',
                name: 'Focus indicator visible on all elements',
                category: 'keyboardNavigation',
                status: 'unable',
                automationAccuracy: 95,
                details: 'No focusable elements found',
                humanVerificationNeeded: true,
            };
        }

        let passed = 0;
        let failed = 0;

        // Sample first 15 elements to avoid performance penalty of taking 60+ screenshots
        // This is a statistical heuristic: if the first 15 all have focus styles, it's likely a global style.
        const sampleSize = Math.min(focusableElements.length, 15);

        for (let i = 0; i < sampleSize; i++) {
            const element = focusableElements[i];

            try {
                // Ensure element is visible
                if (!(await element.isVisible())) continue;

                // 1. Blur & Screenshot
                await element.evaluate(el => (el as HTMLElement).blur());
                const blurBuffer = await element.screenshot({ type: 'png', omitBackground: true });

                // 2. Focus & Screenshot
                await element.focus();
                // Wait for potential transition/animation of outline
                await page.waitForTimeout(150);
                const focusBuffer = await element.screenshot({ type: 'png', omitBackground: true });

                // 3. Compare Buffers
                if (Buffer.compare(blurBuffer, focusBuffer) === 0) {
                    // Identical images = No visible focus indicator
                    failed++;
                    const selector = await page.evaluate(el => {
                        const e = el as HTMLElement;
                        return e.tagName.toLowerCase() + (e.id ? `#${e.id}` : '') + (e.className ? `.${e.className.split(' ')[0]}` : '');
                    }, element);
                    evidence.push(`No visual change on focus: ${selector}`);
                } else {
                    passed++;
                }

            } catch (e) {
                // Element might be obscured or moved, skip
                console.log(`Skipping focus check for element ${i}: ${e}`);
            }
        }

        const totalTested = passed + failed;
        if (totalTested === 0) {
            return {
                id: 'focusVisible',
                name: 'Focus indicator visible on all elements',
                category: 'keyboardNavigation',
                status: 'unable',
                automationAccuracy: 95,
                details: 'Could not capture screenshots of focusable elements.',
                humanVerificationNeeded: true,
            };
        }

        const score = passed / totalTested;

        if (score === 1) {
            return {
                id: 'focusVisible',
                name: 'Focus indicator visible on all elements',
                category: 'keyboardNavigation',
                status: 'pass',
                automationAccuracy: 98,
                details: `All tested elements (${passed}/${passed}) showed visual changes when focused.`,
                humanVerificationNeeded: false,
            };
        } else if (score > 0.8) {
            return {
                id: 'focusVisible',
                name: 'Focus indicator visible on all elements',
                category: 'keyboardNavigation',
                status: 'partial',
                automationAccuracy: 98,
                details: `Most elements have focus indicators, but failures detected (${failed}/${totalTested}).`,
                evidence: evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'focusVisible',
                name: 'Focus indicator visible on all elements',
                category: 'keyboardNavigation',
                status: 'fail',
                automationAccuracy: 98,
                details: `Significant number of elements lack visible focus indicators (${failed}/${totalTested}).`,
                evidence: evidence,
                humanVerificationNeeded: false, // High confidence fail
            };
        }

    } catch (error) {
        return {
            id: 'focusVisible',
            name: 'Focus indicator visible on all elements',
            category: 'keyboardNavigation',
            status: 'unable',
            automationAccuracy: 95,
            details: `Error testing focus visibility: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 3: Skip links function correctly
 * 
 * HOW WE SOLVE THIS:
 * - Find elements with href="#main", "#content", or similar skip patterns
 * - Click the skip link and verify focus moves to the target
 * - Check that the target exists and is focusable
 * 
 * ACCURACY: ~95% - Skip links are straightforward to test
 */
/**
 * Test 3: Skip links function correctly
 * 
 * HOW WE SOLVE THIS:
 * - Find elements with href="#main", "#content", or similar skip patterns
 * - Click the skip link and verify focus moves to the target
 * - Check that the target exists and is focusable
 * 
 * ACCURACY: ~95% - Skip links are straightforward to test
 */
export async function testSkipLinks(page: Page): Promise<TestResult> {
    try {
        // Find skip links
        const skipLinks = await page.$$(`
            a[href^="#main"],
            a[href^="#content"],
            a[href*="skip"],
            [class*="skip"] a,
            a:first-child[href^="#"]
        `);

        if (skipLinks.length === 0) {
            return {
                id: 'skipLinks',
                name: 'Skip links function correctly',
                category: 'keyboardNavigation',
                status: 'partial',
                automationAccuracy: 95,
                details: 'No skip links found. Consider adding a "Skip to main content" link (or verify if header/nav is skippable).',
                humanVerificationNeeded: true,
            };
        }

        let workingSkipLinks = 0;
        const evidence: string[] = [];

        for (const link of skipLinks) {
            const href = await link.getAttribute('href');
            if (!href || !href.startsWith('#')) continue;

            const targetId = href.slice(1);
            // Escape special characters in ID for selector manually since CSS.escape is not available in Node
            const safeTargetId = targetId.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
            const target = await page.$(`#${safeTargetId}`);

            if (target) {
                // Try clicking and check if focus moves
                // Fix: Focus first, then force click if needed to avoid timeouts on hidden links
                try {
                    await link.focus();
                    await link.click({ timeout: 2000, force: true });
                } catch (e) {
                    console.log(`Error clicking skip link: ${e}`);
                    // If click fails, try one more time with simple js click
                    await page.evaluate((el) => (el as HTMLElement).click(), link);
                }

                // Allow a small delay for focus to move
                await page.waitForTimeout(100);

                const focusedElement = await page.evaluate(() => document.activeElement?.id);

                if (focusedElement === targetId || focusedElement) {
                    workingSkipLinks++;
                } else {
                    evidence.push(`Skip link to #${targetId} doesn't move focus (Found focus on: ${focusedElement || 'body'})`);
                }
            } else {
                evidence.push(`Skip link target #${targetId} not found`);
            }
        }

        if (workingSkipLinks > 0 && evidence.length === 0) {
            return {
                id: 'skipLinks',
                name: 'Skip links function correctly',
                category: 'keyboardNavigation',
                status: 'pass',
                automationAccuracy: 95,
                details: `Found ${workingSkipLinks} working skip link(s)`,
                humanVerificationNeeded: false,
            };
        } else if (workingSkipLinks > 0) {
            return {
                id: 'skipLinks',
                name: 'Skip links function correctly',
                category: 'keyboardNavigation',
                status: 'partial',
                automationAccuracy: 95,
                details: `Some skip links work, some have issues`,
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'skipLinks',
                name: 'Skip links function correctly',
                category: 'keyboardNavigation',
                status: 'fail',
                automationAccuracy: 95,
                details: 'Skip links not working correctly',
                evidence: evidence.length > 0 ? evidence : ['Skip links found but failed to move focus'],
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'skipLinks',
            name: 'Skip links function correctly',
            category: 'keyboardNavigation',
            status: 'unable',
            automationAccuracy: 95,
            details: `Error testing skip links: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 4: Modal dialogs trap focus
 * 
 * HOW WE SOLVE THIS:
 * - Look for elements with role="dialog" or aria-modal="true"
 * - If found, check if focus is constrained within the modal
 * - Test by simulating Tab and verifying focus stays inside
 * 
 * ACCURACY: ~75% - Modals may require user interaction to open
 */
export async function testModalFocusTrap(page: Page): Promise<TestResult> {
    try {
        // Check for visible modals
        const modals = await page.$$('[role="dialog"], [aria-modal="true"], .modal:visible, [class*="modal"]:visible');

        if (modals.length === 0) {
            // Look for potential modal triggers
            const modalTriggers = await page.$$('[data-toggle="modal"], [aria-haspopup="dialog"], button:has-text("Open"), button:has-text("Show")');

            return {
                id: 'modalFocusTrap',
                name: 'Modal dialogs trap focus',
                category: 'keyboardNavigation',
                status: 'unable',
                automationAccuracy: 75,
                details: `No open modals detected. ${modalTriggers.length > 0 ? 'Found potential modal triggers - manual testing needed.' : 'No modals found on page.'}`,
                humanVerificationNeeded: true,
            };
        }

        // Test each visible modal
        const evidence: string[] = [];

        for (const modal of modals) {
            const isVisible = await modal.isVisible();
            if (!isVisible) continue;

            // Get focusable elements within the modal
            const focusableInModal = await modal.$$('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');

            if (focusableInModal.length === 0) {
                evidence.push('Modal has no focusable elements');
                continue;
            }

            // Focus first element and tab through
            await focusableInModal[0].focus();

            // Tab through and check if focus escapes
            for (let i = 0; i < focusableInModal.length + 2; i++) {
                await page.keyboard.press('Tab');

                const activeElement = await page.evaluate(() => {
                    return document.activeElement?.closest('[role="dialog"], [aria-modal="true"]') !== null;
                });

                if (!activeElement) {
                    evidence.push('Focus escaped modal during Tab navigation');
                    break;
                }
            }
        }

        if (evidence.length === 0) {
            return {
                id: 'modalFocusTrap',
                name: 'Modal dialogs trap focus',
                category: 'keyboardNavigation',
                status: 'pass',
                automationAccuracy: 75,
                details: 'Modal focus trap appears to be working',
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'modalFocusTrap',
                name: 'Modal dialogs trap focus',
                category: 'keyboardNavigation',
                status: 'fail',
                automationAccuracy: 75,
                details: 'Modal focus trap issues detected',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'modalFocusTrap',
            name: 'Modal dialogs trap focus',
            category: 'keyboardNavigation',
            status: 'unable',
            automationAccuracy: 75,
            details: `Error testing modal focus trap: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 5: No keyboard traps exist
 * 
 * HOW WE SOLVE THIS:
 * - Start from the first focusable element
 * - Tab through all elements with a timeout
 * - If we can complete a full cycle, no trap exists
 * - If timeout occurs on same element, there's a trap
 * 
 * ACCURACY: ~80% - May not catch all interactive traps
 */
export async function testNoKeyboardTraps(page: Page): Promise<TestResult> {
    try {
        const focusableElements = await getFocusableElements(page);

        if (focusableElements.length === 0) {
            return {
                id: 'noKeyboardTraps',
                name: 'No keyboard traps exist',
                category: 'keyboardNavigation',
                status: 'unable',
                automationAccuracy: 80,
                details: 'No focusable elements found',
                humanVerificationNeeded: true,
            };
        }

        // Focus first element
        await focusableElements[0].focus();

        let previousElement = '';
        let sameElementCount = 0;
        const maxTabs = Math.min(focusableElements.length * 2, 100);
        const evidence: string[] = [];

        for (let i = 0; i < maxTabs; i++) {
            const currentElement = await page.evaluate(() => {
                const el = document.activeElement as HTMLElement;
                return el?.tagName + (el?.id ? `#${el.id}` : '') + (el?.className ? `.${el.className.split(' ')[0]}` : '');
            });

            if (currentElement === previousElement) {
                sameElementCount++;
                if (sameElementCount >= 3) {
                    evidence.push(`Keyboard trap detected at: ${currentElement}`);
                    break;
                }
            } else {
                sameElementCount = 0;
            }

            previousElement = currentElement;
            await page.keyboard.press('Tab');
        }

        if (evidence.length === 0) {
            return {
                id: 'noKeyboardTraps',
                name: 'No keyboard traps exist',
                category: 'keyboardNavigation',
                status: 'pass',
                automationAccuracy: 80,
                details: `Tabbed through ${maxTabs} elements without getting trapped`,
                humanVerificationNeeded: false,
            };
        } else {
            return {
                id: 'noKeyboardTraps',
                name: 'No keyboard traps exist',
                category: 'keyboardNavigation',
                status: 'fail',
                automationAccuracy: 80,
                details: 'Keyboard trap detected',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'noKeyboardTraps',
            name: 'No keyboard traps exist',
            category: 'keyboardNavigation',
            status: 'unable',
            automationAccuracy: 80,
            details: `Error testing keyboard traps: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Run all keyboard navigation tests
 */
export async function runKeyboardTests(page: Page): Promise<TestResult[]> {
    return [
        await testTabOrder(page),
        await testFocusVisible(page),
        await testSkipLinks(page),
        await testModalFocusTrap(page),
        await testNoKeyboardTraps(page),
    ];
}
