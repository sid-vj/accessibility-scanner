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
            }
        ];
    }

    return [
        await testInstructions(page),
        await testRequiredFields(page),
        await testErrorAssociation(page),
        await testReviewBeforeSubmit(page)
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
