/**
 * Forms, Errors & Error Prevention
 * 
 * 1. Instructions provided before inputs
 * 2. Required fields indicated
 * 3. Errors announced by screen readers
 * 4. Error messages explain fix
 * 5. Error messages associated with fields
 * 6. Review data before submission
 * 7. Confirmation for irreversible actions
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function runFormTests(page: Page): Promise<TestResult[]> {
    // Check if forms exist first - Intelligent conditional
    const forms = await page.$$('form');
    const inputs = await page.$$('input:not([type="hidden"]), select, textarea');

    if (inputs.length === 0) {
        return [
            {
                id: 'formInstructions',
                name: 'Instructions are provided before form inputs',
                category: 'forms',
                status: 'pass',
                automationAccuracy: 100,
                details: 'No forms detected - N/A',
                humanVerificationNeeded: false
            },
            {
                id: 'requiredFields',
                name: 'Required fields are clearly indicated',
                category: 'forms',
                status: 'pass',
                automationAccuracy: 100,
                details: 'No forms detected - N/A',
                humanVerificationNeeded: false
            },
            {
                id: 'errorAssociation',
                name: 'Error messages are associated with fields',
                category: 'forms',
                status: 'pass',
                automationAccuracy: 100,
                details: 'No forms detected - N/A',
                humanVerificationNeeded: false
            },
            {
                id: 'reviewData',
                name: 'Users can review data before final submission',
                category: 'forms',
                status: 'pass',
                automationAccuracy: 100,
                details: 'No forms detected - N/A',
                humanVerificationNeeded: false
            },
            {
                id: 'identifyInputPurpose',
                name: 'Identify Input Purpose',
                category: 'forms',
                status: 'pass',
                automationAccuracy: 100,
                details: 'No forms detected - N/A',
                humanVerificationNeeded: false
            }
        ];
    }

    return [
        await testInstructions(page),
        await testRequiredFields(page),
        await testErrorAssociation(page),
        await testReviewBeforeSubmit(page),
        await testIdentifyInputPurpose(page)
    ];
}

async function testInstructions(page: Page): Promise<TestResult> {
    // Check for description text or legends near forms
    const formsWithLegends = await page.$$('fieldset legend');

    // Check for aria-describedby on inputs
    const inputsWithDescriptions = await page.$$('input[aria-describedby], select[aria-describedby], textarea[aria-describedby]');

    // If we have strong signals of instructions, we can pass
    if (formsWithLegends.length > 0 || inputsWithDescriptions.length > 0) {
        return {
            id: 'formInstructions',
            name: 'Instructions are provided before form inputs',
            category: 'forms',
            status: 'pass',
            automationAccuracy: 80,
            details: 'Detected fieldset legends or described-by usage.',
            humanVerificationNeeded: false
        };
    }

    // Otherwise, mark as partial / verify manual
    return {
        id: 'formInstructions',
        name: 'Instructions are provided before form inputs',
        category: 'forms',
        status: 'partial',
        automationAccuracy: 50,
        details: 'Forms detected, but no programmatic instructions found. Please verify visually.',
        humanVerificationNeeded: true
    };
}

async function testRequiredFields(page: Page): Promise<TestResult> {
    const requiredInputs = await page.$$('[required], [aria-required="true"]');

    if (requiredInputs.length === 0) {
        return {
            id: 'requiredFields',
            name: 'Required fields are clearly indicated',
            category: 'forms',
            status: 'pass',
            automationAccuracy: 80,
            details: 'No required fields detected programmatically.',
            humanVerificationNeeded: false
        };
    }

    // Check if they have labels with "*" or "required" text
    let flagged = 0;
    for (const input of requiredInputs) {
        const id = await input.getAttribute('id');
        if (id) {
            const label = await page.$eval(`label[for="${id}"]`, l => l.textContent || '').catch(() => '');
            // Check for asterisk, "required", or "optional" (if all others are required)
            // This is a loose heuristic
            if (label && !label.includes('*') && !label.toLowerCase().includes('required')) {
                // Check if there's a global "all fields required" message? Hard to know.
                // We'll be strict: if explicit required attr is present, visual indicator should be too.
                flagged++;
            }
        }
    }

    if (flagged > 0) {
        return {
            id: 'requiredFields',
            name: 'Required fields are clearly indicated',
            category: 'forms',
            status: 'partial', // Keep partial if potential issues found
            automationAccuracy: 80,
            details: `${flagged} required fields may lack visual indicators (*).`,
            humanVerificationNeeded: true
        };
    }

    return {
        id: 'requiredFields',
        name: 'Required fields are clearly indicated',
        category: 'forms',
        status: 'pass',
        automationAccuracy: 80,
        details: 'Required fields have visual indicators.',
        humanVerificationNeeded: false
    };
}

async function testErrorAssociation(page: Page): Promise<TestResult> {
    // Check for error identification mechanisms
    const errorMechanisms = await page.evaluate(() => {
        const describedBy = document.querySelectorAll('[aria-describedby]').length > 0;
        const errorMessage = document.querySelectorAll('[aria-errormessage]').length > 0;
        const invalid = document.querySelectorAll('[aria-invalid="true"]').length > 0;
        const alertRoles = document.querySelectorAll('[role="alert"]').length > 0;

        return describedBy || errorMessage || (invalid && alertRoles);
    });

    if (errorMechanisms) {
        return {
            id: 'errorAssociation',
            name: 'Error messages are associated with fields',
            category: 'forms',
            status: 'pass',
            automationAccuracy: 70,
            details: 'Detected mechanisms for error association (aria-describedby/errormessage).',
            humanVerificationNeeded: false
        };
    }

    return {
        id: 'errorAssociation',
        name: 'Error messages are associated with fields',
        category: 'forms',
        status: 'partial',
        automationAccuracy: 50,
        details: 'Could not detect explicit error association. Verify error states manually.',
        humanVerificationNeeded: true
    };
}

async function testReviewBeforeSubmit(page: Page): Promise<TestResult> {
    return {
        id: 'reviewData',
        name: 'Users can review data before final submission',
        category: 'forms',
        status: 'partial',
        automationAccuracy: 20,
        details: 'Critical: Verify that users can review or reverse financial/legal data submissions.',
        humanVerificationNeeded: true
    };
}

async function testIdentifyInputPurpose(page: Page): Promise<TestResult> {
    // Check global autocomplete on form
    const formAutocompleteOff = await page.$$eval('form[autocomplete="off"]', forms => forms.length > 0);

    // Check specific inputs that usually require purpose
    const inputs = await page.$$('input:not([type="hidden"]):not([type="submit"]):not([type="button"])');

    if (inputs.length === 0) {
        return {
            id: 'identifyInputPurpose',
            name: 'Identify Input Purpose',
            category: 'forms',
            status: 'pass',
            automationAccuracy: 100,
            details: 'No inputs detected - N/A',
            humanVerificationNeeded: false
        };
    }

    const issues: string[] = [];
    const sensitiveKeywords = ['email', 'mail', 'phone', 'tel', 'mobile', 'address', 'city', 'zip', 'postal', 'country', 'name', 'user', 'login'];

    for (const input of inputs.slice(0, 20)) {
        const autocomplete = await input.getAttribute('autocomplete');
        const type = await input.getAttribute('type');

        // Skip hidden/submit/checkbox/radio
        if (type === 'hidden' || type === 'submit' || type === 'checkbox' || type === 'radio') continue;

        // If autocomplete is missing or 'off' (sometimes valid, but check label)
        if (!autocomplete || autocomplete === 'off') {
            // Get label or accessible name
            const label = await input.getAttribute('aria-label') || await input.getAttribute('name') || '';
            const associatedLabel = await page.evaluate((el) => {
                const id = el.id;
                if (id) {
                    const labelEl = document.querySelector(`label[for="${id}"]`);
                    return labelEl?.textContent || '';
                }
                // Check closest label
                const parentLabel = el.closest('label');
                return parentLabel?.textContent || '';
            }, input);

            const fullLabel = (label + ' ' + associatedLabel).toLowerCase();

            // Check if label implies personal data
            const matchesKeyword = sensitiveKeywords.some(kw => fullLabel.includes(kw));

            if (matchesKeyword) {
                // Double check type isn't search
                if (type !== 'search') {
                    issues.push(`Input "${fullLabel.slice(0, 20)}..." appears to collect personal data but lacks specific 'autocomplete' value.`);
                }
            }
        }
    }

    if (issues.length > 0) {
        return {
            id: 'identifyInputPurpose',
            name: 'Identify Input Purpose',
            category: 'forms',
            status: issues.length > 3 ? 'fail' : 'partial',
            automationAccuracy: 85,
            details: `${issues.length} inputs found that may require 'autocomplete' attributes for compliance.`,
            evidence: issues.slice(0, 5),
            humanVerificationNeeded: true
        };
    }

    return {
        id: 'identifyInputPurpose',
        name: 'Identify Input Purpose',
        category: 'forms',
        status: 'pass',
        automationAccuracy: 90,
        details: 'Relevant inputs appear to have correct autocomplete attributes or do not collect personal data.',
        humanVerificationNeeded: false
    };
}
