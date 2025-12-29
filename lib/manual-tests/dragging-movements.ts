/**
 * WCAG 2.2 - Dragging Movements (AA)
 * SC 2.5.7
 * 
 * Objective: Ensure functionality that uses a dragging movement for operation can be achieved
 * by a single pointer without dragging (e.g. clicking buttons), unless dragging is essential.
 * 
 * Approach:
 * 1. Heuristic detection of "drag" candidates:
 *    - Elements with 'draggable' attribute.
 *    - Classes/Ids containing 'drag', 'slider', 'carousel', 'sortable'.
 *    - Role 'slider'.
 *    - Elements with mousedown/touchstart listeners (hard to detect reliably via standard API without CDP, but we can look for onmousedown attributes or framework artifacts if possible, or infer from structure).
 * 2. If candidates found:
 *    - Check if they also have keyboard handling (keydown/keyup) or nearby buttons (arrows over, next/prev).
 *    - If no keyboard alternative apparent, flag as potential fail.
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function testDraggingMovements(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        // Detect candidates
        const candidates = await page.$$(`
            [draggable="true"],
            [role="slider"],
            div[class*="slider"],
            div[class*="drag"],
            div[class*="sortable"],
            div[class*="carousel"]
        `);

        if (candidates.length === 0) {
            return {
                id: 'draggingMovements',
                name: 'Dragging movements have pointer alternative (WCAG 2.2)',
                category: 'wcag22',
                status: 'pass',
                automationAccuracy: 70,
                details: 'No obvious dragging widgets detected.',
                humanVerificationNeeded: false
            };
        }

        let suspiciousWidgets = 0;

        for (const el of candidates) {
            // Check for keyboard support or alternative buttons
            const evaluation = await page.evaluate((el: any) => {
                const element = el as HTMLElement;
                const tagName = element.tagName.toLowerCase();
                const role = element.getAttribute('role');

                // Native sliders are fine usually
                if (tagName === 'input' && element.getAttribute('type') === 'range') {
                    return { isSafe: true, reason: 'native input' };
                }

                // Check for keyboard listeners (imperfect check, checks on attributes only)
                // Note: getEventListeners is only available in CDP, not standard page.evaluate
                // So we rely on "on" attributes or presence of tabindex implying keyboard focusable

                const isFocusable = element.hasAttribute('tabindex') ||
                    ['button', 'input', 'a'].includes(tagName);

                if (isFocusable) {
                    // If focusable, it *likely* handles keyboard, but not guaranteed.
                    // We accept it as "partial" pass for now to avoid false positives.
                    return { isSafe: true, reason: 'focusable' };
                }

                // Look for siblings that might be buttons (Next/Prev for carousels)
                const parent = element.parentElement;
                if (parent) {
                    const buttons = parent.querySelectorAll('button, [role="button"]');
                    if (buttons.length >= 2) {
                        return { isSafe: true, reason: 'alternative buttons detected' };
                    }
                }

                return {
                    isSafe: false,
                    identifier: tagName + (element.id ? '#' + element.id : '') + (element.className ? '.' + element.className : '')
                };
            }, el);

            if (!evaluation.isSafe) {
                suspiciousWidgets++;
                evidence.push(`Potential drag widget without obvious alternatives: ${evaluation.identifier}`);
            }
        }

        if (suspiciousWidgets > 0) {
            return {
                id: 'draggingMovements',
                name: 'Dragging movements have pointer alternative (WCAG 2.2)',
                category: 'wcag22',
                status: 'partial', // Heuristic only
                automationAccuracy: 60,
                details: `Found ${suspiciousWidgets} potential custom drag widgets that might lack single-pointer alternatives.`,
                evidence: evidence,
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'draggingMovements',
            name: 'Dragging movements have pointer alternative',
            category: 'wcag22',
            status: 'pass',
            automationAccuracy: 70,
            details: `Checked ${candidates.length} potential widgets. All appear to be native or have alternatives.`,
            humanVerificationNeeded: true
        };

    } catch (error) {
        return {
            id: 'draggingMovements',
            name: 'Dragging movements have pointer alternative',
            category: 'wcag22',
            status: 'unable',
            automationAccuracy: 70,
            details: `Error testing dragging movements: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}
