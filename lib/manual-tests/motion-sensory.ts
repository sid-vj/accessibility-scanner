/**
 * Motion, Animation & Sensory Safety
 * 
 * 1. Animations respect prefers-reduced-motion
 * 2. Auto-playing animations can be stopped
 * 3. Carousels have controls
 * 4. No flashing/seizure effects
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function runMotionTests(page: Page): Promise<TestResult[]> {
    return [
        await testReduceMotion(page),
        await testAutoPlay(page)
    ];
}

async function testReduceMotion(page: Page): Promise<TestResult> {
    // Check if site has CSS transitions/animations
    // and if they are disabled inside @media (prefers-reduced-motion: reduce)

    // This requires CSS parsing which is complex.
    // Simple check: Emulate reduced motion and see if animations stop?
    return {
        id: 'reduceMotion',
        name: 'Animations respect prefers-reduced-motion',
        category: 'motion',
        status: 'partial',
        automationAccuracy: 50,
        details: 'Verify that non-essential animations are disabled when "Reduce Motion" is enabled OS-wide.',
        humanVerificationNeeded: true
    };
}

async function testAutoPlay(page: Page): Promise<TestResult> {
    const videos = await page.$$('video[autoplay]');
    const carousels = await page.$$('[role="region"][aria-roledescription="carousel"]'); // naive check

    if (videos.length > 0) {
        return {
            id: 'autoPlay',
            name: 'Auto-playing animations can be paused or stopped',
            category: 'motion',
            status: 'partial',
            automationAccuracy: 80,
            details: `Found ${videos.length} auto-playing videos. Verify they have pause controls.`,
            humanVerificationNeeded: true
        };
    }

    return {
        id: 'autoPlay',
        name: 'Auto-playing animations can be paused or stopped',
        category: 'motion',
        status: 'pass',
        automationAccuracy: 80,
        details: 'No auto-playing <video> elements found.',
        humanVerificationNeeded: true
    };
}
