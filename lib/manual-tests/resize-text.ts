/**
 * WCAG 2.1 - Resize Text (AA)
 * SC 1.4.4
 * 
 * Objective: Verify that text can be resized without assistive technology up to 200 percent
 * without loss of content or functionality.
 * 
 * Approach:
 * 1. Measure initial layout.
 * 2. Force text zoom (using text-size-adjust or font-size scaling).
 * 3. Check for:
 *    - Horizontal scrolling (reflow failure in some contexts, or content clipped)
 *    - Elements overlapping (bounding box collisions)
 *    - Content clipped/truncated
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function testTextResizing(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        // Method: scale font-size on standard elements to simulate text-only zoom
        // This is closer to "Resize Text" than page zoom.

        await page.evaluate(() => {
            // Save original styles if possible? Hard to revert perfectly on complex sites, 
            // but we can just set current to 200%
            document.documentElement.style.setProperty('font-size', '200%', 'important');
            document.body.style.setProperty('font-size', '200%', 'important');
        });

        // Wait for reflow
        await page.waitForTimeout(500);

        // 1. Check Horizontal Scroll (often indicates fixed containers breaking)
        const scrollInfo = await page.evaluate(() => {
            return {
                scrollWidth: document.documentElement.scrollWidth,
                clientWidth: document.documentElement.clientWidth,
                hasScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth
            };
        });

        if (scrollInfo.hasScroll) {
            evidence.push(`Page requires horizontal scrolling at 200% text size (Content: ${scrollInfo.scrollWidth}px > Viewport: ${scrollInfo.clientWidth}px).`);

            // This is a high confidence failure (WCAG 1.4.10 / 1.4.4 violation)
            return {
                id: 'resizeText',
                name: 'Resize text to 200% (WCAG 2.1)',
                category: 'assistiveTech',
                status: 'fail',
                automationAccuracy: 95,
                details: `Layout breaks at 200% zoom: Horizontal scrolling detected (${scrollInfo.scrollWidth}px).`,
                evidence: evidence,
                humanVerificationNeeded: false
            };
        }

        // 2. Check for Overlaps (collisions)
        // Heuristic: Check text nodes against their containers or siblings?
        // Expensive to check everything. We check a sample of text-heavy elements.

        const collisions = await page.evaluate(() => {
            const issues: string[] = [];
            const paragraphs = Array.from(document.querySelectorAll('p, h1, h2, h3, li'));

            // Check top 20
            paragraphs.slice(0, 20).forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.height === 0) return;

                // Check overlap with next sibling
                const next = el.nextElementSibling;
                if (next) {
                    const nextRect = next.getBoundingClientRect();
                    // Simple vertical overlap check
                    if (rect.bottom > nextRect.top + 5 && rect.top < nextRect.top &&
                        rect.left < nextRect.right && rect.right > nextRect.left) {

                        // Ignore if they are absolutely positioned overlapping intentionally?
                        const style = window.getComputedStyle(el);
                        if (style.position !== 'absolute') {
                            issues.push(`Element <${el.tagName}> appears to overlap with next sibling <${next.tagName}>`);
                        }
                    }
                }
            });
            return issues;
        });

        evidence.push(...collisions);

        // Cleanup (Reset - attempt)
        await page.evaluate(() => {
            document.documentElement.style.removeProperty('font-size');
            document.body.style.removeProperty('font-size');
        });

        if (evidence.length > 0) {
            return {
                id: 'resizeText',
                name: 'Resize text to 200% (WCAG 2.1)',
                category: 'assistiveTech', // Fits here best
                status: 'fail', // Or partial
                automationAccuracy: 75,
                details: `Detected ${evidence.length} layout issues when text is resized to 200%.`,
                evidence: evidence.slice(0, 5),
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'resizeText',
            name: 'Resize text to 200% (WCAG 2.1)',
            category: 'assistiveTech',
            status: 'pass',
            automationAccuracy: 75,
            details: 'No layout breakage detected at 200% text size.',
            humanVerificationNeeded: true // Always verify visual stuff
        };

    } catch (error) {
        return {
            id: 'resizeText',
            name: 'Resize text to 200% (WCAG 2.1)',
            category: 'assistiveTech',
            status: 'unable',
            automationAccuracy: 75,
            details: `Error testing text resize: ${error}`,
            humanVerificationNeeded: true
        };
    }
}
