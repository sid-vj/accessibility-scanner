/**
 * Content & Focus Order Tests
 * 
 * Automated tests for content and focus accessibility:
 * 1. Focus indicators are clearly visible
 * 2. Visible labels match accessible names
 * 3. Error messages are clear and helpful
 * 4. Instructions appear before forms
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getContrastRatio, getAccessibleName, getFocusableElements, parseColor, getLuminance } from './utils';

/**
 * Test 1: Focus indicators are clearly visible
 * 
 * HOW WE SOLVE THIS:
 * - Focus each element and get focus indicator color
 * - Calculate contrast ratio against background
 * - WCAG requires 3:1 contrast for focus indicators
 * 
 * ACCURACY: ~85% - Can calculate contrast but not subjective visibility
 */
export async function testFocusIndicatorContrast(page: Page): Promise<TestResult> {
    try {
        const focusableElements = await getFocusableElements(page);

        if (focusableElements.length === 0) {
            return {
                id: 'focusIndicatorVisible',
                name: 'Focus indicators are clearly visible',
                category: 'contentFocus',
                status: 'unable',
                automationAccuracy: 85,
                details: 'No focusable elements found',
                humanVerificationNeeded: true,
            };
        }

        const lowContrastElements: string[] = [];
        let checkedCount = 0;

        for (const element of focusableElements.slice(0, 20)) {
            const isVisible = await element.isVisible();
            if (!isVisible) continue;

            checkedCount++;

            // Focus the element
            await element.focus();

            // Get focus styles and background
            const focusInfo = await page.evaluate((el) => {
                const elem = el as HTMLElement;
                const style = window.getComputedStyle(elem);
                const parentStyle = elem.parentElement ? window.getComputedStyle(elem.parentElement) : null;

                return {
                    outline: style.outline,
                    outlineColor: style.outlineColor,
                    boxShadow: style.boxShadow,
                    backgroundColor: parentStyle?.backgroundColor || 'rgb(255, 255, 255)',
                    selector: elem.tagName.toLowerCase() + (elem.id ? `#${elem.id}` : ''),
                };
            }, element);

            // Try to extract focus indicator color from outline or box-shadow
            let focusColor = focusInfo.outlineColor;

            if (!focusColor || focusColor === 'invert' || focusColor === 'currentcolor') {
                // Try to get color from box-shadow
                const shadowMatch = focusInfo.boxShadow?.match(/rgb\([^)]+\)/);
                if (shadowMatch) {
                    focusColor = shadowMatch[0];
                }
            }

            if (focusColor && focusInfo.backgroundColor) {
                const contrast = getContrastRatio(focusColor, focusInfo.backgroundColor);

                if (contrast !== null && contrast < 3) {
                    lowContrastElements.push(`${focusInfo.selector}: contrast ratio ${contrast.toFixed(1)}:1 (needs 3:1)`);
                }
            }
        }

        const issueRatio = lowContrastElements.length / Math.max(1, checkedCount);

        if (issueRatio === 0 || lowContrastElements.length === 0) {
            return {
                id: 'focusIndicatorVisible',
                name: 'Focus indicators are clearly visible',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 85,
                details: `Checked ${checkedCount} elements, all have adequate focus contrast`,
                humanVerificationNeeded: true,
            };
        } else if (issueRatio < 0.3) {
            return {
                id: 'focusIndicatorVisible',
                name: 'Focus indicators are clearly visible',
                category: 'contentFocus',
                status: 'partial',
                automationAccuracy: 85,
                details: `${lowContrastElements.length} elements may have low focus contrast`,
                evidence: lowContrastElements.slice(0, 5),
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'focusIndicatorVisible',
                name: 'Focus indicators are clearly visible',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 85,
                details: 'Many elements have low focus indicator contrast',
                evidence: lowContrastElements.slice(0, 10),
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'focusIndicatorVisible',
            name: 'Focus indicators are clearly visible',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 85,
            details: `Error testing focus contrast: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 2: Visible labels match accessible names
 * 
 * HOW WE SOLVE THIS:
 * - Get visible text content of interactive elements
 * - Get computed accessible name (aria-label, etc.)
 * - Compare - they should match or accessible name should contain visible text
 * - This is WCAG 2.5.3 Label in Name
 * 
 * ACCURACY: ~90% - Can extract and compare text programmatically
 */
export async function testLabelsMatch(page: Page): Promise<TestResult> {
    try {
        const interactiveElements = await page.$$('button, a[href], [role="button"], [role="link"], input[type="submit"]');

        if (interactiveElements.length === 0) {
            return {
                id: 'labelsMatch',
                name: 'Visible labels match accessible names',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 90,
                details: 'No interactive elements with visible text found',
                humanVerificationNeeded: false,
            };
        }

        const mismatches: string[] = [];
        let checkedCount = 0;

        for (const element of interactiveElements.slice(0, 30)) {
            const isVisible = await element.isVisible();
            if (!isVisible) continue;

            const labelInfo = await page.evaluate((el) => {
                const elem = el as HTMLElement;

                // Get visible text
                const visibleText = elem.textContent?.trim().replace(/\s+/g, ' ') || '';

                // Get accessible name
                const ariaLabel = elem.getAttribute('aria-label');
                const ariaLabelledBy = elem.getAttribute('aria-labelledby');
                let accessibleName = '';

                if (ariaLabel) {
                    accessibleName = ariaLabel;
                } else if (ariaLabelledBy) {
                    const labelEl = document.getElementById(ariaLabelledBy);
                    accessibleName = labelEl?.textContent?.trim() || '';
                } else {
                    accessibleName = visibleText;
                }

                return {
                    visibleText: visibleText.slice(0, 50),
                    accessibleName: accessibleName.slice(0, 50),
                    hasAriaLabel: !!ariaLabel || !!ariaLabelledBy,
                    selector: elem.tagName.toLowerCase() + (elem.id ? `#${elem.id}` : ''),
                };
            }, element);

            checkedCount++;

            // Check for mismatch (only if there's an explicit aria-label)
            if (labelInfo.hasAriaLabel && labelInfo.visibleText && labelInfo.accessibleName) {
                const normalizedVisible = labelInfo.visibleText.toLowerCase().replace(/\s+/g, ' ');
                const normalizedAccessible = labelInfo.accessibleName.toLowerCase().replace(/\s+/g, ' ');

                // Accessible name should contain the visible text
                if (!normalizedAccessible.includes(normalizedVisible) &&
                    !normalizedVisible.includes(normalizedAccessible)) {
                    mismatches.push(`${labelInfo.selector}: visible="${labelInfo.visibleText}" vs accessible="${labelInfo.accessibleName}"`);
                }
            }
        }

        if (mismatches.length === 0) {
            return {
                id: 'labelsMatch',
                name: 'Visible labels match accessible names',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 90,
                details: `Checked ${checkedCount} elements, all labels match accessible names`,
                humanVerificationNeeded: false,
            };
        } else if (mismatches.length <= 2) {
            return {
                id: 'labelsMatch',
                name: 'Visible labels match accessible names',
                category: 'contentFocus',
                status: 'partial',
                automationAccuracy: 90,
                details: `${mismatches.length} potential label mismatch(es)`,
                evidence: mismatches,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'labelsMatch',
                name: 'Visible labels match accessible names',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 90,
                details: 'Multiple visible labels don\'t match accessible names',
                evidence: mismatches.slice(0, 5),
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'labelsMatch',
            name: 'Visible labels match accessible names',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 90,
            details: `Error testing label match: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 3: Error messages are clear and helpful
 * 
 * HOW WE SOLVE THIS:
 * - Find error message elements
 * - Check if they contain actionable language (not just "Error" or "Invalid")
 * - Look for pattern: identify problem + how to fix
 * 
 * ACCURACY: ~70% - Can detect patterns but not cognitive clarity
 */
export async function testErrorMessageClarity(page: Page): Promise<TestResult> {
    try {
        // Find error messages
        const errorMessages = await page.$$eval(
            '[role="alert"], .error, .error-message, [class*="error"], .invalid-feedback, [aria-invalid="true"] ~ *, .field-error, .form-error',
            (elements) => {
                return elements
                    .map(el => el.textContent?.trim())
                    .filter(text => text && text.length > 0)
                    .slice(0, 20);
            }
        );

        if (errorMessages.length === 0) {
            // Check if there are forms (if no forms, this might not be applicable)
            const hasForms = await page.$$eval('form, input, textarea, select', els => els.length > 0);

            return {
                id: 'errorMessagesClear',
                name: 'Error messages are clear and helpful',
                category: 'contentFocus',
                status: hasForms ? 'partial' : 'pass',
                automationAccuracy: 70,
                details: hasForms
                    ? 'No error messages currently displayed - trigger validation to test'
                    : 'No forms found (not applicable)',
                humanVerificationNeeded: hasForms,
            };
        }

        // Analyze error message quality
        const poorMessages: string[] = [];
        const goodPatterns = [
            /please/i, /must be/i, /should be/i, /enter/i, /provide/i,
            /at least/i, /cannot be/i, /required/i, /format/i, /example/i,
        ];
        const badPatterns = [
            /^error$/i, /^invalid$/i, /^required$/i, /^wrong$/i,
        ];

        for (const message of errorMessages) {
            if (!message) continue;

            const isGood = goodPatterns.some(p => p.test(message));
            const isBad = badPatterns.some(p => p.test(message.trim()));

            if (isBad || (!isGood && message.length < 20)) {
                poorMessages.push(`"${message.slice(0, 50)}..."`);
            }
        }

        const quality = 1 - (poorMessages.length / Math.max(1, errorMessages.length));

        if (quality >= 0.8) {
            return {
                id: 'errorMessagesClear',
                name: 'Error messages are clear and helpful',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 70,
                details: `Found ${errorMessages.length} error message(s), most appear helpful`,
                humanVerificationNeeded: true,
            };
        } else if (quality >= 0.5) {
            return {
                id: 'errorMessagesClear',
                name: 'Error messages are clear and helpful',
                category: 'contentFocus',
                status: 'partial',
                automationAccuracy: 70,
                details: 'Some error messages could be more helpful',
                evidence: poorMessages.slice(0, 3),
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'errorMessagesClear',
                name: 'Error messages are clear and helpful',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 70,
                details: 'Error messages lack helpful guidance',
                evidence: poorMessages.slice(0, 5),
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'errorMessagesClear',
            name: 'Error messages are clear and helpful',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 70,
            details: `Error testing error messages: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 4: Instructions appear before forms
 * 
 * HOW WE SOLVE THIS:
 * - Find forms and their inputs
 * - Check if descriptive text/legend appears before inputs in DOM order
 * - Look for fieldset/legend usage
 * - Check for instruction patterns before required fields
 * 
 * ACCURACY: ~80% - Can check DOM order but not visual positioning
 */
export async function testInstructionsBeforeForms(page: Page): Promise<TestResult> {
    try {
        const forms = await page.$$('form');

        if (forms.length === 0) {
            // Check for standalone inputs
            const inputs = await page.$$('input, textarea, select');
            if (inputs.length === 0) {
                return {
                    id: 'instructionsClear',
                    name: 'Instructions appear before forms',
                    category: 'contentFocus',
                    status: 'pass',
                    automationAccuracy: 80,
                    details: 'No forms found (not applicable)',
                    humanVerificationNeeded: false,
                };
            }
        }

        const formAnalysis = await page.evaluate(() => {
            const results = {
                formsWithFieldset: 0,
                formsWithLegend: 0,
                formsWithInstructions: 0,
                formsWithRequiredIndicator: 0,
                totalForms: 0,
            };

            // Analyze forms
            document.querySelectorAll('form').forEach(form => {
                results.totalForms++;

                if (form.querySelector('fieldset')) results.formsWithFieldset++;
                if (form.querySelector('legend')) results.formsWithLegend++;

                // Check for instructions before first input
                const firstInput = form.querySelector('input, textarea, select');
                if (firstInput) {
                    let sibling = firstInput.previousElementSibling;
                    while (sibling) {
                        if (sibling.tagName === 'P' || sibling.tagName === 'SPAN' ||
                            sibling.tagName === 'DIV' || sibling.tagName === 'LABEL') {
                            const text = sibling.textContent?.trim() || '';
                            if (text.length > 20) {
                                results.formsWithInstructions++;
                                break;
                            }
                        }
                        sibling = sibling.previousElementSibling;
                    }
                }

                // Check for required field indicators
                if (form.querySelector('[required], .required, [aria-required="true"]')) {
                    const hasRequiredLegend = form.textContent?.includes('required') ||
                        form.textContent?.includes('*') ||
                        form.querySelector('.required-indicator, .required-legend');
                    if (hasRequiredLegend) {
                        results.formsWithRequiredIndicator++;
                    }
                }
            });

            return results;
        });

        if (formAnalysis.totalForms === 0) {
            return {
                id: 'instructionsClear',
                name: 'Instructions appear before forms',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 80,
                details: 'No forms found',
                humanVerificationNeeded: false,
            };
        }

        const evidence: string[] = [];
        let score = 0;

        if (formAnalysis.formsWithLegend > 0) {
            score += 30;
        } else {
            evidence.push('No fieldset/legend grouping found');
        }

        if (formAnalysis.formsWithInstructions > 0) {
            score += 40;
        } else {
            evidence.push('No apparent instructions before form fields');
        }

        if (formAnalysis.formsWithRequiredIndicator > 0) {
            score += 30;
        } else {
            evidence.push('Required field indicators may be missing');
        }

        if (score >= 70) {
            return {
                id: 'instructionsClear',
                name: 'Instructions appear before forms',
                category: 'contentFocus',
                status: 'pass',
                automationAccuracy: 80,
                details: `Forms have good instruction patterns (fieldsets: ${formAnalysis.formsWithFieldset}, legends: ${formAnalysis.formsWithLegend})`,
                humanVerificationNeeded: true,
            };
        } else if (score >= 30) {
            return {
                id: 'instructionsClear',
                name: 'Instructions appear before forms',
                category: 'contentFocus',
                status: 'partial',
                automationAccuracy: 80,
                details: 'Some form instruction patterns missing',
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'instructionsClear',
                name: 'Instructions appear before forms',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 80,
                details: 'Forms lack proper instructions and grouping',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'instructionsClear',
            name: 'Instructions appear before forms',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 80,
            details: `Error testing form instructions: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Run all content & focus tests
 */
export async function runContentFocusTests(page: Page): Promise<TestResult[]> {
    return [
        await testFocusIndicatorContrast(page),
        await testLabelsMatch(page),
        await testErrorMessageClarity(page),
        await testInstructionsBeforeForms(page),
    ];
}
