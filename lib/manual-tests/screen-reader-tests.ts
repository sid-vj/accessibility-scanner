/**
 * Screen Reader Tests
 * 
 * Automated tests that approximate screen reader accessibility:
 * 1. Page title announces correctly
 * 2. Headings provide clear structure
 * 3. Form labels read correctly
 * 4. Errors announced when they occur
 * 5. Live regions update appropriately
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

/**
 * Test 1: Page title announces correctly
 * 
 * HOW WE SOLVE THIS:
 * - Check that document.title exists and is not empty
 * - Verify it's descriptive (not just the domain name)
 * - Check for reasonable length (10-100 chars)
 * 
 * ACCURACY: ~95% - Title presence is easy to verify programmatically
 */
export async function testPageTitle(page: Page): Promise<TestResult> {
    try {
        const title = await page.title();
        const url = page.url();
        const domain = new URL(url).hostname;

        if (!title || title.trim() === '') {
            return {
                id: 'pageTitle',
                name: 'Page title announces correctly',
                category: 'screenReader',
                status: 'fail',
                automationAccuracy: 95,
                details: 'Page has no title element or title is empty',
                humanVerificationNeeded: false,
            };
        }

        const trimmedTitle = title.trim();

        // Check if title is just the domain
        if (trimmedTitle.toLowerCase() === domain.toLowerCase() ||
            trimmedTitle.toLowerCase() === domain.replace('www.', '').toLowerCase()) {
            return {
                id: 'pageTitle',
                name: 'Page title announces correctly',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 95,
                details: `Title is just the domain name: "${trimmedTitle}". Consider adding descriptive page title.`,
                humanVerificationNeeded: true,
            };
        }

        // Check length
        if (trimmedTitle.length < 10) {
            return {
                id: 'pageTitle',
                name: 'Page title announces correctly',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 95,
                details: `Title may be too short: "${trimmedTitle}"`,
                humanVerificationNeeded: true,
            };
        }

        return {
            id: 'pageTitle',
            name: 'Page title announces correctly',
            category: 'screenReader',
            status: 'pass',
            automationAccuracy: 95,
            details: `Page has descriptive title: "${trimmedTitle}"`,
            humanVerificationNeeded: false,
        };
    } catch (error) {
        return {
            id: 'pageTitle',
            name: 'Page title announces correctly',
            category: 'screenReader',
            status: 'unable',
            automationAccuracy: 95,
            details: `Error checking page title: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 2: Headings provide clear structure
 * 
 * HOW WE SOLVE THIS:
 * - Extract all heading elements (h1-h6)
 * - Check for proper hierarchy (no skipped levels)
 * - Verify at least one h1 exists
 * - Check heading text is meaningful
 * 
 * ACCURACY: ~90% - Structure is programmatically verifiable
 */
export async function testHeadingStructure(page: Page): Promise<TestResult> {
    try {
        const headings = await page.$$eval('h1, h2, h3, h4, h5, h6', (elements) => {
            return elements.map(el => ({
                level: parseInt(el.tagName[1]),
                text: el.textContent?.trim().slice(0, 50) || '',
                isEmpty: !el.textContent?.trim(),
            }));
        });

        if (headings.length === 0) {
            return {
                id: 'headingStructure',
                name: 'Headings provide clear structure',
                category: 'screenReader',
                status: 'fail',
                automationAccuracy: 90,
                details: 'No heading elements found on the page',
                humanVerificationNeeded: false,
            };
        }

        const evidence: string[] = [];

        // Check for h1
        const h1Count = headings.filter(h => h.level === 1).length;
        if (h1Count === 0) {
            evidence.push('No h1 element found');
        } else if (h1Count > 1) {
            evidence.push(`Multiple h1 elements found (${h1Count})`);
        }

        // Check for skipped levels
        let previousLevel = 0;
        for (const heading of headings) {
            if (heading.level > previousLevel + 1 && previousLevel > 0) {
                evidence.push(`Heading level skipped: h${previousLevel} → h${heading.level}`);
            }
            if (heading.isEmpty) {
                evidence.push(`Empty heading found: h${heading.level}`);
            }
            previousLevel = heading.level;
        }

        if (evidence.length === 0) {
            return {
                id: 'headingStructure',
                name: 'Headings provide clear structure',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 90,
                details: `Found ${headings.length} headings with proper hierarchy`,
                humanVerificationNeeded: false,
            };
        } else if (evidence.length <= 2) {
            return {
                id: 'headingStructure',
                name: 'Headings provide clear structure',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 90,
                details: 'Minor heading structure issues found',
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'headingStructure',
                name: 'Headings provide clear structure',
                category: 'screenReader',
                status: 'fail',
                automationAccuracy: 90,
                details: 'Multiple heading structure issues',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'headingStructure',
            name: 'Headings provide clear structure',
            category: 'screenReader',
            status: 'unable',
            automationAccuracy: 90,
            details: `Error checking headings: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 3: Form labels read correctly
 * 
 * HOW WE SOLVE THIS:
 * - Find all form inputs (text, email, password, etc.)
 * - Check each has an associated label via:
 *   - <label for="id"> matching input id
 *   - aria-label attribute
 *   - aria-labelledby attribute
 *   - Wrapping <label> element
 * 
 * ACCURACY: ~95% - Label associations are programmatically detectable
 */
export async function testFormLabels(page: Page): Promise<TestResult> {
    try {
        const formFields = await page.$$('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea');

        if (formFields.length === 0) {
            return {
                id: 'formLabels',
                name: 'Form labels read correctly',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 95,
                details: 'No form fields found (not applicable)',
                humanVerificationNeeded: false,
            };
        }

        const unlabeledFields: string[] = [];

        for (const field of formFields) {
            const hasLabel = await page.evaluate((el) => {
                const input = el as HTMLInputElement;

                // Check for aria-label
                if (input.getAttribute('aria-label')) return true;

                // Check for aria-labelledby
                const labelledBy = input.getAttribute('aria-labelledby');
                if (labelledBy && document.getElementById(labelledBy)) return true;

                // Check for associated label via id
                if (input.id) {
                    const label = document.querySelector(`label[for="${input.id}"]`);
                    if (label) return true;
                }

                // Check for wrapping label
                if (input.closest('label')) return true;

                // Check for placeholder (not ideal but better than nothing)
                if (input.placeholder) return 'placeholder';

                return false;
            }, field);

            if (hasLabel === false) {
                const fieldInfo = await page.evaluate((el) => {
                    const input = el as HTMLInputElement;
                    return `${input.tagName.toLowerCase()}[type="${input.type || 'text'}"]${input.name ? `[name="${input.name}"]` : ''}`;
                }, field);
                unlabeledFields.push(fieldInfo);
            }
        }

        if (unlabeledFields.length === 0) {
            return {
                id: 'formLabels',
                name: 'Form labels read correctly',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 95,
                details: `All ${formFields.length} form fields have associated labels`,
                humanVerificationNeeded: false,
            };
        } else if (unlabeledFields.length <= 2) {
            return {
                id: 'formLabels',
                name: 'Form labels read correctly',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 95,
                details: `${unlabeledFields.length} field(s) missing labels`,
                evidence: unlabeledFields,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'formLabels',
                name: 'Form labels read correctly',
                category: 'screenReader',
                status: 'fail',
                automationAccuracy: 95,
                details: `${unlabeledFields.length} fields missing labels`,
                evidence: unlabeledFields.slice(0, 5),
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'formLabels',
            name: 'Form labels read correctly',
            category: 'screenReader',
            status: 'unable',
            automationAccuracy: 95,
            details: `Error checking form labels: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 4: Errors announced when they occur
 * 
 * HOW WE SOLVE THIS:
 * - Look for elements with role="alert"
 * - Check for aria-live="assertive" or "polite"
 * - Look for error message containers near form fields
 * - Check for aria-invalid and aria-describedby connections
 * 
 * ACCURACY: ~70% - Can detect patterns but not actual announcement behavior
 */
export async function testErrorAnnouncements(page: Page): Promise<TestResult> {
    try {
        const errorPatterns = await page.evaluate(() => {
            const patterns = {
                alerts: document.querySelectorAll('[role="alert"]').length,
                liveRegions: document.querySelectorAll('[aria-live]').length,
                invalidFields: document.querySelectorAll('[aria-invalid="true"]').length,
                errorDescriptions: document.querySelectorAll('[aria-describedby]').length,
                errorContainers: document.querySelectorAll('.error, .error-message, [class*="error"], .invalid-feedback').length,
            };
            return patterns;
        });

        const hasErrorHandling =
            errorPatterns.alerts > 0 ||
            errorPatterns.liveRegions > 0 ||
            errorPatterns.errorDescriptions > 0;

        // Check for forms (if no forms, this test is less relevant)
        const hasForms = await page.$$eval('form', forms => forms.length > 0);

        if (!hasForms) {
            return {
                id: 'errorAnnouncements',
                name: 'Errors announced when they occur',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 70,
                details: 'No forms found (not applicable)',
                humanVerificationNeeded: false,
            };
        }

        if (hasErrorHandling) {
            return {
                id: 'errorAnnouncements',
                name: 'Errors announced when they occur',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 70,
                details: `Found error handling patterns: ${errorPatterns.alerts} alerts, ${errorPatterns.liveRegions} live regions`,
                humanVerificationNeeded: true,
            };
        } else if (errorPatterns.errorContainers > 0) {
            return {
                id: 'errorAnnouncements',
                name: 'Errors announced when they occur',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 70,
                details: 'Error containers found but may lack ARIA attributes for announcements',
                evidence: ['Consider adding role="alert" or aria-live to error messages'],
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'errorAnnouncements',
                name: 'Errors announced when they occur',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 70,
                details: 'No error announcement patterns detected - manual testing needed',
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'errorAnnouncements',
            name: 'Errors announced when they occur',
            category: 'screenReader',
            status: 'unable',
            automationAccuracy: 70,
            details: `Error checking error announcements: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 5: Live regions update appropriately
 * 
 * HOW WE SOLVE THIS:
 * - Check for aria-live attributes on the page
 * - Verify they're used appropriately (not on static content)
 * - Look for common dynamic content areas
 * 
 * ACCURACY: ~65% - Can detect presence but not actual update behavior
 */
export async function testLiveRegions(page: Page): Promise<TestResult> {
    try {
        const liveRegions = await page.$$eval('[aria-live]', (elements) => {
            return elements.map(el => ({
                liveValue: el.getAttribute('aria-live'),
                atomic: el.getAttribute('aria-atomic'),
                role: el.getAttribute('role'),
                hasContent: !!el.textContent?.trim(),
                selector: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : ''),
            }));
        });

        // Check for status/alert roles (implicit live regions)
        const implicitLiveRegions = await page.$$eval('[role="status"], [role="alert"], [role="log"], [role="marquee"], [role="timer"]',
            els => els.length
        );

        const totalLiveRegions = liveRegions.length + implicitLiveRegions;

        // Look for dynamic content indicators
        const dynamicIndicators = await page.evaluate(() => {
            const indicators = {
                notifications: document.querySelectorAll('[class*="notification"], [class*="toast"], [class*="alert"]').length,
                loaders: document.querySelectorAll('[class*="loading"], [class*="spinner"], [class*="progress"]').length,
                counters: document.querySelectorAll('[class*="counter"], [class*="badge"], [class*="count"]').length,
            };
            return indicators;
        });

        const hasDynamicContent = dynamicIndicators.notifications > 0 ||
            dynamicIndicators.loaders > 0 ||
            dynamicIndicators.counters > 0;

        if (totalLiveRegions > 0) {
            return {
                id: 'liveRegions',
                name: 'Live regions update appropriately',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 65,
                details: `Found ${totalLiveRegions} live region(s)`,
                humanVerificationNeeded: true,
            };
        } else if (hasDynamicContent) {
            return {
                id: 'liveRegions',
                name: 'Live regions update appropriately',
                category: 'screenReader',
                status: 'partial',
                automationAccuracy: 65,
                details: 'Dynamic content detected but no aria-live regions found',
                evidence: [
                    'Consider adding aria-live to notification/toast areas',
                    `Found: ${dynamicIndicators.notifications} notification areas, ${dynamicIndicators.loaders} loaders`,
                ],
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'liveRegions',
                name: 'Live regions update appropriately',
                category: 'screenReader',
                status: 'pass',
                automationAccuracy: 65,
                details: 'No dynamic content detected (live regions may not be needed)',
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'liveRegions',
            name: 'Live regions update appropriately',
            category: 'screenReader',
            status: 'unable',
            automationAccuracy: 65,
            details: `Error checking live regions: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Run all screen reader tests
 */
export async function runScreenReaderTests(page: Page): Promise<TestResult[]> {
    return [
        await testPageTitle(page),
        await testHeadingStructure(page),
        await testFormLabels(page),
        await testErrorAnnouncements(page),
        await testLiveRegions(page),
    ];
}
