/**
 * Reflow, Zoom & Responsive Behavior
 * 
 * 1. Content usable at 200% zoom
 * 2. Content reflows correctly at 320px
 * 3. No horizontal scrolling
 * 4. Fixed headers/footers don't obscure
 * 5. Modals usable when zoomed
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function runReflowTests(page: Page): Promise<TestResult[]> {
    return [
        await testReflow320(page),
        await testZoom200(page)
    ];
}

async function testReflow320(page: Page): Promise<TestResult> {
    // Current viewport is 1280x720. Resize to 320xHeight
    await page.setViewportSize({ width: 320, height: 640 });

    // Check for horizontal scrollbar
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);

    // Reset viewport
    await page.setViewportSize({ width: 1280, height: 720 });

    if (scrollWidth > clientWidth) {
        return {
            id: 'reflow320',
            name: 'Content reflows correctly at 320px width',
            category: 'reflow',
            status: 'fail',
            automationAccuracy: 90,
            details: 'Horizontal scrolling detected at 320px width, indicating content did not reflow.',
            humanVerificationNeeded: true
        };
    }

    return {
        id: 'reflow320',
        name: 'Content reflows correctly at 320px width',
        category: 'reflow',
        status: 'pass',
        automationAccuracy: 90,
        details: 'No horizontal scrolling detected at 320px.',
        humanVerificationNeeded: false
    };
}

async function testZoom200(page: Page): Promise<TestResult> {
    // Set viewport to half width/height to simulate 200% zoom on desktop
    await page.setViewportSize({ width: 640, height: 360 });

    // Check for overlapping elements? Hard to do.
    // Return partial

    // Reset viewport
    await page.setViewportSize({ width: 1280, height: 720 });

    return {
        id: 'zoom200',
        name: 'Content usable at 200% zoom',
        category: 'reflow',
        status: 'partial',
        automationAccuracy: 70,
        details: 'Simulated 200%, check for overlapping text or truncated content manually.',
        humanVerificationNeeded: true
    };
}
