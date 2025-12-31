/**
 * Pointer, Touch & Mobile Interaction
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getBoundingBox } from './utils'; // Assuming this utility exists

export async function runPointerTests(page: Page): Promise<TestResult[]> {
    return [
        await testTouchTargets(page)
    ];
}

async function testTouchTargets(page: Page): Promise<TestResult> {
    const interactives = await page.$$('button, a, input, select');
    let smallTargets = 0;

    // Check if < 24x24 px (WCAG 2.2 AA minimum)
    // Actually 44x44 (AAA) or 24x24 (AA)

    for (const el of interactives) {
        const box = await el.boundingBox();
        if (box && (box.width < 24 || box.height < 24)) {
            smallTargets++;
        }
    }

    if (smallTargets > 0) {
        return {
            id: 'touchTargets',
            name: 'Touch targets are adequately sized',
            category: 'pointer',
            status: 'partial',
            automationAccuracy: 85,
            details: `Found ${smallTargets} targets smaller than 24x24px.`,
            humanVerificationNeeded: true
        };
    }

    return {
        id: 'touchTargets',
        name: 'Touch targets are adequately sized',
        category: 'pointer',
        status: 'pass',
        automationAccuracy: 85,
        details: 'All interactive targets meet 24x24px minimum size.',
        humanVerificationNeeded: true
    };
}
