
export function getStandardLabel(tag: string): string | null {
    // WCAG 2.2 specific tags
    if (tag.includes('wcag22')) {
        return 'WCAG 2.2';
    }
    // WCAG 2.1 specific tags
    if (tag.includes('wcag21')) {
        return 'WCAG 2.1';
    }
    // WCAG 2.0 tags (base level)
    if (tag.includes('wcag2a') || tag.includes('wcag2aa')) {
        return 'WCAG 2.0';
    }
    if (tag === 'section508') {
        return 'Section 508';
    }
    if (tag === 'best-practice') {
        return 'Best Practice';
    }
    if (tag === 'us-compliance') {
        return 'US Compliance';
    }
    if (tag.includes('en-301-549') || tag.includes('en301549') || tag === 'eu-compliance') {
        return 'EU Compliance (EN 301 549)';
    }
    return null;
}


export function getUniqueStandards(tags: string[]): string[] {
    if (!tags) return [];
    const standards = new Set<string>();
    tags.forEach(tag => {
        const label = getStandardLabel(tag);
        if (label) standards.add(label);
    });
    return Array.from(standards);
}

/**
 * Maps high-level standards (e.g. 'WCAG 2.1', 'WCAG 2.2', 'Section 508') to specific Axe-core tags.
 * Ensures 'best-practice' is included for structural checks.
 */
export function getAxeTagsForStandards(standards: string[]): string[] {
    const tags = new Set<string>();

    // Default baseline if nothing provided - include all WCAG versions
    if (!standards || standards.length === 0) {
        return ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
    }

    standards.forEach(std => {
        const s = std.toLowerCase();

        // Handle WCAG versions
        if (s.includes('wcag22') || s.includes('wcag 2.2') || s === 'wcag2.2') {
            tags.add('wcag2a');
            tags.add('wcag2aa');
            tags.add('wcag21a');
            tags.add('wcag21aa');
            tags.add('wcag22aa');
        } else if (s.includes('wcag21') || s.includes('wcag 2.1') || s === 'wcag2.1' || s.includes('wcag')) {
            tags.add('wcag2a');
            tags.add('wcag2aa');
            tags.add('wcag21a');
            tags.add('wcag21aa');
        }

        if (s.includes('508') || s === 'section508') {
            tags.add('section508');
        }

        // US Compliance Bundle
        if (s === 'us-compliance') {
            tags.add('wcag2a');
            tags.add('wcag2aa');
            tags.add('wcag21a');
            tags.add('wcag21aa');
            tags.add('wcag22aa');
            tags.add('section508');
        }

        // EU Compliance Bundle (EN 301 549)
        if (s.includes('en-301-549') || s.includes('en301549') || s === 'eu-compliance') {
            tags.add('wcag2a');
            tags.add('wcag2aa');
            tags.add('wcag21a');
            tags.add('wcag21aa');
            // Note: EN specific checks are handled in post-processing
        }

        if (s === 'best-practice' || s === 'best-practices') {
            tags.add('best-practice');
        }
    });

    // Always include best-practice for structural rules (landmarks, headings)
    tags.add('best-practice');

    return Array.from(tags);
}

