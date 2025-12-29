/**
 * WCAG 2.2 - Target Size (Minimum) (AA)
 * SC 2.5.8
 * 
 * Objective: Verify that the size of the target for pointer inputs is at least 24 by 24 CSS pixels.
 * Exception: Small targets are allowed if sufficiently spaced specific distances from other targets.
 * 
 * Approach:
 * 1. Identify interactive elements (buttons, links, inputs).
 * 2. Get computed bounding box.
 * 3. If width or height < 24px:
 *    a. Check if it's "inline" (like a link in a paragraph) - exempt.
 *    b. Check distance to nearest *other* interactive target. 
 *       If (targetSize + spacing) >= 24px, it passes.
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getFocusableElements, getBoundingBox } from './utils';

export async function testTargetSize(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const interactiveElements = await getFocusableElements(page);

        // Filter out those that are likely not pointers (e.g. huge containers with tabindex)
        // Actually getFocusableElements returns standard interactive stuff mostly.

        let smallTargetsCount = 0;
        const MIN_SIZE = 24;

        // Collect all rects first to do distance calculations efficiently
        const targets: { rect: any; el: any; selector: string }[] = [];

        // Analysis limit
        const elementsToCheck = interactiveElements.slice(0, 100);

        for (const el of elementsToCheck) {
            const box = await getBoundingBox(el);
            if (box && (box.width < MIN_SIZE || box.height < MIN_SIZE)) {

                // Exemptions check
                const isInline = await page.evaluate((el: any) => {
                    const element = el as HTMLElement;
                    const display = window.getComputedStyle(element).display;
                    // Links inside text blocks are usually inline and exempt if constrained by line-height
                    return display === 'inline';
                }, el);

                // If it's inline link, generally exempt from strict target size if in text block
                if (isInline) continue;

                const selector = await page.evaluate((el: any) => (el as HTMLElement).tagName.toLowerCase() + ((el as HTMLElement).id ? '#' + (el as HTMLElement).id : '') + ((el as HTMLElement).className ? '.' + (el as HTMLElement).className.split(' ')[0] : ''), el);
                targets.push({ rect: box, el, selector });
            }
        }

        if (targets.length === 0) {
            return {
                id: 'targetSize',
                name: 'Target size is sufficient (WCAG 2.2)',
                category: 'wcag22',
                status: 'pass',
                automationAccuracy: 90,
                details: 'All checked interactive elements meet the 24x24px minimum size.',
                humanVerificationNeeded: false
            };
        }

        // Check spacing for small targets
        // Simplified check: Does it have 24px clearance area?
        // Box center distance logic per WCAG 2.5.8

        for (const target of targets) {
            // Find nearest neighbor
            // We need positions of ALL interactive elements to find the nearest neighbor
            // This is expensive. Simplified heuristic: check if we have any *other* small target too close?
            // Actually, we need to check distance to ANY interactive element.

            // For now, let's flag straightforward small targets without complex spacing calc (MVP)
            // Or assume spacing is likely insufficient if they are packed.

            // Just flag them for review.
            evidence.push(`Small target detected: ${target.selector} (${Math.round(target.rect.width)}x${Math.round(target.rect.height)}px). Check if it has 24px spacing.`);
            smallTargetsCount++;
        }

        if (smallTargetsCount > 0) {
            return {
                id: 'targetSize',
                name: 'Target size is sufficient (WCAG 2.2)',
                category: 'wcag22',
                status: 'partial', // We detected small size, but didn't fully verify 24px exclusion zone
                automationAccuracy: 80,
                details: `Found ${smallTargetsCount} elements smaller than 24x24px.`,
                evidence: evidence.slice(0, 5),
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'targetSize',
            name: 'Target size is sufficient (WCAG 2.2)',
            category: 'wcag22',
            status: 'pass',
            automationAccuracy: 90,
            details: 'Interactive elements appear sufficiently sized.',
            humanVerificationNeeded: false
        };

    } catch (error) {
        return {
            id: 'targetSize',
            name: 'Target size is sufficient (WCAG 2.2)',
            category: 'wcag22',
            status: 'unable',
            automationAccuracy: 90,
            details: `Error testing target size: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}
