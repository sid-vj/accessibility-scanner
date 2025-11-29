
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
