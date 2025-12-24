/**
 * Manual Test Suite - Utility Functions
 * 
 * Helper functions for accessibility testing including contrast calculation,
 * color parsing, and element analysis.
 */

import type { Page, ElementHandle } from 'playwright';

/**
 * Parse a color string (hex, rgb, rgba) to RGB values
 */
export function parseColor(color: string): { r: number; g: number; b: number; a: number } | null {
    if (!color || color === 'transparent') return null;

    // Handle hex
    const hexMatch = color.match(/^#([a-f0-9]{6})$/i);
    if (hexMatch) {
        return {
            r: parseInt(hexMatch[1].slice(0, 2), 16),
            g: parseInt(hexMatch[1].slice(2, 4), 16),
            b: parseInt(hexMatch[1].slice(4, 6), 16),
            a: 1,
        };
    }

    // Handle rgb/rgba
    const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (rgbMatch) {
        return {
            r: parseInt(rgbMatch[1]),
            g: parseInt(rgbMatch[2]),
            b: parseInt(rgbMatch[3]),
            a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1,
        };
    }

    return null;
}

/**
 * Calculate relative luminance for WCAG contrast
 */
export function getLuminance(r: number, g: number, b: number): number {
    const [rs, gs, bs] = [r, g, b].map(c => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 * Returns a ratio like 4.5 (for 4.5:1)
 */
export function getContrastRatio(color1: string, color2: string): number | null {
    const c1 = parseColor(color1);
    const c2 = parseColor(color2);

    if (!c1 || !c2) return null;

    const l1 = getLuminance(c1.r, c1.g, c1.b);
    const l2 = getLuminance(c2.r, c2.g, c2.b);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Get all focusable elements on a page
 */
export async function getFocusableElements(page: Page): Promise<ElementHandle[]> {
    return page.$$(`
        a[href],
        button:not([disabled]),
        input:not([disabled]):not([type="hidden"]),
        select:not([disabled]),
        textarea:not([disabled]),
        [tabindex]:not([tabindex="-1"]),
        [contenteditable="true"]
    `);
}

/**
 * Get the bounding box of an element
 */
export async function getBoundingBox(element: ElementHandle): Promise<{ x: number; y: number; width: number; height: number } | null> {
    return element.boundingBox();
}

/**
 * Check if an element is visible
 */
export async function isElementVisible(element: ElementHandle): Promise<boolean> {
    return element.isVisible();
}

/**
 * Get computed style property
 */
export async function getComputedStyle(page: Page, selector: string, property: string): Promise<string> {
    return page.evaluate(
        ([sel, prop]) => {
            const el = document.querySelector(sel);
            if (!el) return '';
            return window.getComputedStyle(el).getPropertyValue(prop);
        },
        [selector, property]
    );
}

/**
 * Check if an element has visible focus styles
 */
export async function hasFocusStyles(page: Page, element: ElementHandle): Promise<{
    hasFocus: boolean;
    details: {
        outline: string;
        boxShadow: string;
        border: string;
        backgroundColor: string;
    };
}> {
    // Focus the element
    await element.focus();

    // Get focus styles
    const styles = await page.evaluate((el) => {
        const computed = window.getComputedStyle(el as Element);
        return {
            outline: computed.outline,
            boxShadow: computed.boxShadow,
            border: computed.border,
            backgroundColor: computed.backgroundColor,
        };
    }, element);

    // Check if any focus indicator is present
    const hasVisibleOutline = styles.outline !== 'none' &&
        !styles.outline.includes('0px') &&
        styles.outline !== '';

    const hasBoxShadow = styles.boxShadow !== 'none' && styles.boxShadow !== '';

    const hasFocus = hasVisibleOutline || hasBoxShadow;

    return {
        hasFocus,
        details: styles,
    };
}

/**
 * Get accessible name of an element
 */
export async function getAccessibleName(page: Page, element: ElementHandle): Promise<string> {
    return page.evaluate((el) => {
        const elem = el as HTMLElement;

        // Check aria-label first
        if (elem.getAttribute('aria-label')) {
            return elem.getAttribute('aria-label') || '';
        }

        // Check aria-labelledby
        const labelledBy = elem.getAttribute('aria-labelledby');
        if (labelledBy) {
            const labelEl = document.getElementById(labelledBy);
            if (labelEl) return labelEl.textContent?.trim() || '';
        }

        // Check for associated label (for form elements)
        if (elem.id) {
            const label = document.querySelector(`label[for="${elem.id}"]`);
            if (label) return label.textContent?.trim() || '';
        }

        // Check for parent label
        const parentLabel = elem.closest('label');
        if (parentLabel) {
            return parentLabel.textContent?.trim() || '';
        }

        // Fall back to text content or value
        if ('value' in elem && elem.value) {
            return String(elem.value);
        }

        return elem.textContent?.trim() || '';
    }, element);
}

/**
 * Check if a string is "speakable" (not just symbols or very short)
 */
export function isSpeakableName(name: string): boolean {
    if (!name || name.length < 2) return false;

    // Remove common icon characters
    const cleaned = name.replace(/[🔍📧✓✗×→←↑↓•●○▼▲]/g, '').trim();

    // Should have at least some letters
    return /[a-zA-Z]{2,}/.test(cleaned);
}
