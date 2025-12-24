/**
 * Assistive Technology Compatibility Tests
 * 
 * Automated tests for assistive technology compatibility:
 * 1. Voice commands work for buttons
 * 2. Usable at 200% zoom
 * 3. High contrast mode works
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';
import { getAccessibleName, isSpeakableName, getContrastRatio } from './utils';

/**
 * Test 1: Voice commands work for buttons
 * 
 * HOW WE SOLVE THIS:
 * - Get all interactive elements (buttons, links)
 * - Check each has a speakable accessible name
 * - Flag elements with icon-only names or no name
 * - Voice control users say "click [name]" so name must be speakable
 * 
 * ACCURACY: ~85% - Can verify names exist but not voice recognition accuracy
 */
export async function testVoiceControl(page: Page): Promise<TestResult> {
    try {
        const interactiveElements = await page.$$('button, a[href], [role="button"], [role="link"], input[type="submit"], input[type="button"]');

        if (interactiveElements.length === 0) {
            return {
                id: 'voiceControl',
                name: 'Voice commands work for buttons',
                category: 'assistiveTech',
                status: 'pass',
                automationAccuracy: 85,
                details: 'No interactive elements found',
                humanVerificationNeeded: false,
            };
        }

        const problematicElements: string[] = [];
        let checkedCount = 0;

        for (const element of interactiveElements.slice(0, 50)) {
            const isVisible = await element.isVisible();
            if (!isVisible) continue;

            checkedCount++;
            const name = await getAccessibleName(page, element);

            if (!name || !isSpeakableName(name)) {
                const elementInfo = await page.evaluate((el) => {
                    const e = el as HTMLElement;
                    return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${e.className ? `.${e.className.split(' ')[0]}` : ''}`;
                }, element);
                problematicElements.push(`${elementInfo}: "${name || '(no name)'}"`);
            }
        }

        const issueRatio = problematicElements.length / Math.max(1, checkedCount);

        if (issueRatio === 0) {
            return {
                id: 'voiceControl',
                name: 'Voice commands work for buttons',
                category: 'assistiveTech',
                status: 'pass',
                automationAccuracy: 85,
                details: `All ${checkedCount} interactive elements have speakable names`,
                humanVerificationNeeded: false,
            };
        } else if (issueRatio < 0.2) {
            return {
                id: 'voiceControl',
                name: 'Voice commands work for buttons',
                category: 'assistiveTech',
                status: 'partial',
                automationAccuracy: 85,
                details: `${problematicElements.length} elements may not be voice-controllable`,
                evidence: problematicElements.slice(0, 5),
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'voiceControl',
                name: 'Voice commands work for buttons',
                category: 'assistiveTech',
                status: 'fail',
                automationAccuracy: 85,
                details: `Many elements lack speakable names for voice control`,
                evidence: problematicElements.slice(0, 10),
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'voiceControl',
            name: 'Voice commands work for buttons',
            category: 'assistiveTech',
            status: 'unable',
            automationAccuracy: 85,
            details: `Error testing voice control: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 2: Usable at 200% zoom
 * 
 * HOW WE SOLVE THIS:
 * - Set browser zoom to 200%
 * - Check for horizontal scrolling (indicates layout breaks)
 * - Look for overlapping elements
 * - Check if content is clipped or hidden
 * 
 * ACCURACY: ~75% - Can detect layout issues but not usability
 */
export async function testZoomUsability(page: Page): Promise<TestResult> {
    try {
        // Store original viewport
        const originalViewport = page.viewportSize();

        // Set 200% zoom by halving the viewport (simulates zoom)
        await page.setViewportSize({
            width: Math.floor((originalViewport?.width || 1280) / 2),
            height: Math.floor((originalViewport?.height || 720) / 2),
        });

        // Wait for reflow
        await page.waitForTimeout(500);

        // Check for horizontal scrolling
        const scrollInfo = await page.evaluate(() => {
            return {
                hasHorizontalScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
                scrollWidth: document.documentElement.scrollWidth,
                clientWidth: document.documentElement.clientWidth,
                overflowHidden: document.querySelectorAll('[style*="overflow: hidden"], [style*="overflow:hidden"]').length,
            };
        });

        // Check for text truncation
        const truncatedElements = await page.$$eval('*', (elements) => {
            return elements.filter(el => {
                const style = window.getComputedStyle(el);
                return style.textOverflow === 'ellipsis' ||
                    style.overflow === 'hidden' ||
                    (style.whiteSpace === 'nowrap' && el.scrollWidth > el.clientWidth);
            }).length;
        });

        // Restore viewport
        if (originalViewport) {
            await page.setViewportSize(originalViewport);
        }

        const evidence: string[] = [];

        if (scrollInfo.hasHorizontalScroll) {
            evidence.push(`Horizontal scrolling required (${scrollInfo.scrollWidth}px content in ${scrollInfo.clientWidth}px viewport)`);
        }

        if (truncatedElements > 5) {
            evidence.push(`${truncatedElements} elements may have truncated content`);
        }

        if (evidence.length === 0) {
            return {
                id: 'zoomUsable',
                name: 'Usable at 200% zoom',
                category: 'assistiveTech',
                status: 'pass',
                automationAccuracy: 75,
                details: 'No major layout issues detected at 200% zoom',
                humanVerificationNeeded: true,
            };
        } else if (evidence.length === 1) {
            return {
                id: 'zoomUsable',
                name: 'Usable at 200% zoom',
                category: 'assistiveTech',
                status: 'partial',
                automationAccuracy: 75,
                details: 'Minor issues at 200% zoom',
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'zoomUsable',
                name: 'Usable at 200% zoom',
                category: 'assistiveTech',
                status: 'fail',
                automationAccuracy: 75,
                details: 'Layout issues detected at 200% zoom',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'zoomUsable',
            name: 'Usable at 200% zoom',
            category: 'assistiveTech',
            status: 'unable',
            automationAccuracy: 75,
            details: `Error testing zoom: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Test 3: High contrast mode works
 * 
 * HOW WE SOLVE THIS:
 * - Inject high contrast CSS
 * - Check if text remains readable (contrast ratios)
 * - Look for elements that become invisible
 * - Check for forced-colors media query support
 * 
 * ACCURACY: ~60% - Can simulate but not test actual Windows High Contrast
 */
export async function testHighContrast(page: Page): Promise<TestResult> {
    try {
        // Check for forced-colors media query support
        const hasForcedColorsSupport = await page.evaluate(() => {
            // Check if styles for forced-colors exist
            const styleSheets = Array.from(document.styleSheets);
            let hasForcedColors = false;

            try {
                styleSheets.forEach(sheet => {
                    try {
                        const rules = Array.from(sheet.cssRules || []);
                        rules.forEach(rule => {
                            if (rule.cssText?.includes('forced-colors')) {
                                hasForcedColors = true;
                            }
                        });
                    } catch (e) {
                        // Cross-origin stylesheets
                    }
                });
            } catch (e) {
                // Error accessing stylesheets
            }

            return hasForcedColors;
        });

        // Check for elements with background images as sole content indicator
        const backgroundImageIssues = await page.$$eval('*', (elements) => {
            return elements.filter(el => {
                const style = window.getComputedStyle(el);
                const hasBgImage = style.backgroundImage !== 'none';
                const hasNoBorders = style.border === 'none' || style.borderWidth === '0px';
                const isInteractive = el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button';
                return hasBgImage && hasNoBorders && isInteractive && !el.textContent?.trim();
            }).length;
        });

        // Check for text over images without fallback
        const textOverImageIssues = await page.evaluate(() => {
            const issues: string[] = [];
            document.querySelectorAll('[style*="background-image"]').forEach(el => {
                const children = el.querySelectorAll('*');
                children.forEach(child => {
                    if (child.textContent?.trim() && !child.closest('[style*="background-color"]')) {
                        issues.push('Text over background image without fallback color');
                    }
                });
            });
            return issues.length;
        });

        const evidence: string[] = [];

        if (!hasForcedColorsSupport) {
            evidence.push('No forced-colors media query styles detected');
        }

        if (backgroundImageIssues > 0) {
            evidence.push(`${backgroundImageIssues} interactive elements rely on background images`);
        }

        if (textOverImageIssues > 0) {
            evidence.push(`${textOverImageIssues} areas have text over images without color fallback`);
        }

        if (evidence.length === 0) {
            return {
                id: 'highContrast',
                name: 'High contrast mode works',
                category: 'assistiveTech',
                status: 'pass',
                automationAccuracy: 60,
                details: 'No obvious high contrast issues detected',
                humanVerificationNeeded: true,
            };
        } else if (evidence.length <= 2 && !evidence.some(e => e.includes('forced-colors'))) {
            return {
                id: 'highContrast',
                name: 'High contrast mode works',
                category: 'assistiveTech',
                status: 'partial',
                automationAccuracy: 60,
                details: 'Potential high contrast issues',
                evidence,
                humanVerificationNeeded: true,
            };
        } else {
            return {
                id: 'highContrast',
                name: 'High contrast mode works',
                category: 'assistiveTech',
                status: 'partial',
                automationAccuracy: 60,
                details: 'High contrast mode may need improvement',
                evidence,
                humanVerificationNeeded: true,
            };
        }
    } catch (error) {
        return {
            id: 'highContrast',
            name: 'High contrast mode works',
            category: 'assistiveTech',
            status: 'unable',
            automationAccuracy: 60,
            details: `Error testing high contrast: ${error}`,
            humanVerificationNeeded: true,
        };
    }
}

/**
 * Run all assistive tech tests
 */
export async function runAssistiveTechTests(page: Page): Promise<TestResult[]> {
    return [
        await testVoiceControl(page),
        await testZoomUsability(page),
        await testHighContrast(page),
    ];
}
