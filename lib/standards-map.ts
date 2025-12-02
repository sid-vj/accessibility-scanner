
export function getStandardLabel(tag: string): string | null {
    if (tag.includes('wcag2a') || tag.includes('wcag21a') || tag.includes('wcag2aa') || tag.includes('wcag21aa')) {
        return 'WCAG 2.1';
    }
    if (tag === 'section508') {
        return 'Section 508';
    }
    if (tag === 'best-practice') {
        return 'Best Practice';
    }
    // Add mappings for ACA/AODA if specific tags are used, 
    // otherwise they often map to WCAG in Axe, so we might not distinguish them solely by tag 
    // unless we track the *requested* standards. 
    // But for now, mapping the Axe tags is the goal.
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
 * Maps high-level standards (e.g. 'WCAG 2.1', 'Section 508') to specific Axe-core tags.
 * Ensures 'best-practice' is included for structural checks.
 */
export function getAxeTagsForStandards(standards: string[]): string[] {
    const tags = new Set<string>();

    // Default baseline if nothing provided
    if (!standards || standards.length === 0) {
        return ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];
    }

    standards.forEach(std => {
        const s = std.toLowerCase();

        if (s.includes('wcag')) {
            tags.add('wcag2a');
            tags.add('wcag2aa');
            tags.add('wcag21a');
            tags.add('wcag21aa');
        }

        if (s.includes('508') || s === 'section508') {
            tags.add('section508');
        }

        if (s === 'best-practice' || s === 'best-practices') {
            tags.add('best-practice');
        }

        // ACA and AODA generally map to WCAG 2.0/2.1 AA
        if (s === 'aca' || s === 'aoda') {
            tags.add('wcag2a');
            tags.add('wcag2aa');
        }
    });

    // Always include best-practice for structural rules (landmarks, headings)
    // unless explicitly excluded (which we don't support yet)
    tags.add('best-practice');

    return Array.from(tags);
}
