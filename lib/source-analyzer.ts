/**
 * Static Source Code Analyzer for Accessibility
 * Scans HTML/JSX/TSX source code for accessibility issues without running them
 * 
 * Enhanced to match axe-core output with WCAG and EN 301 549 clause mappings
 */

import { WCAG_CRITERIA } from './wcag-data';
import { EN_301_549_CLAUSES } from './en-301-549-data';

export interface SourceViolationNode {
    filePath: string;
    line: number;
    column: number;
    html: string;
    target: string[];
    failureSummary: string;
}

export interface SourceViolation {
    id: string;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    description: string;
    help: string;
    helpUrl: string;
    // WCAG Mapping
    wcagCriteria: string[];      // e.g., ["1.1.1", "4.1.2"]
    wcagLevel: string;           // e.g., "A", "AA"
    wcagPrinciple: string;       // e.g., "Perceivable"
    // EN 301 549 Mapping  
    enClause: string | null;     // e.g., "9.1.1.1"
    enClauseTitle: string | null;
    // Nodes with location info
    nodes: SourceViolationNode[];
    // Tags for filtering
    tags: string[];
}

export interface SourceScanResult {
    filePath: string;
    violations: SourceViolation[];
}

// Rule-to-WCAG mapping helper
function getWcagForRule(ruleId: string, tags?: string[]): { criteria: string[]; level: string; principle: string } {
    const matchingCriteria = WCAG_CRITERIA.filter(c =>
        c.relatedRules?.includes(ruleId)
    );

    if (matchingCriteria.length > 0) {
        const primary = matchingCriteria[0];
        return {
            criteria: matchingCriteria.map(c => c.id),
            level: primary.level,
            principle: primary.principle
        };
    }

    // Fallback: parse level from tags if available
    let level = 'A';
    let criteria: string[] = [];

    if (tags) {
        // Check for explicit level tags
        if (tags.some(t => t === 'wcag2aaa' || t.includes('wcag2aaa'))) {
            level = 'AAA';
        } else if (tags.some(t => t === 'wcag2aa' || t.includes('wcag2aa'))) {
            level = 'AA';
        } else if (tags.some(t => t === 'wcag2a' || t === 'wcag21a')) {
            level = 'A';
        }

        // Extract WCAG criteria IDs from tags (e.g., wcag111 -> 1.1.1, wcag244 -> 2.4.4)
        tags.forEach(tag => {
            const match = tag.match(/wcag(\d)(\d)(\d+)/);
            if (match) {
                criteria.push(`${match[1]}.${match[2]}.${match[3]}`);
            }
        });
    }

    return { criteria, level, principle: 'Perceivable' };
}

// Rule-to-EN 301 549 mapping helper
function getEnClauseForRule(ruleId: string): { id: string | null; title: string | null } {
    const clause = EN_301_549_CLAUSES.find(c => c.wcagMapping?.includes(ruleId));
    return clause ? { id: clause.id, title: clause.title } : { id: null, title: null };
}

// Comprehensive accessibility rules with WCAG/EN mappings
export const ACCESSIBILITY_RULES: {
    id: string;
    pattern: RegExp;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    description: string;
    help: string;
    helpUrl: string;
    tags: string[];
    negativePattern?: RegExp;
}[] = [
        // === CRITICAL: Images without alt ===
        {
            id: 'image-alt',
            pattern: /<img\s+(?![^>]*alt=)[^>]*>/gi,
            impact: 'critical',
            description: 'Images must have alternate text',
            help: 'Add an alt attribute to the img element',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/image-alt',
            tags: ['wcag2a', 'wcag111', 'section508', 'cat.text-alternatives']
        },
        // === Empty alt on non-decorative images ===
        {
            id: 'image-alt-empty',
            pattern: /<img\s+[^>]*alt=["']["'][^>]*>/gi,
            impact: 'serious',
            description: 'Images with empty alt text should be decorative',
            help: 'If image is decorative, add role="presentation". Otherwise, add descriptive alt text',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/image-alt',
            tags: ['wcag2a', 'wcag111'],
            negativePattern: /role=["']presentation["']/i
        },
        // === Links without accessible name ===
        {
            id: 'link-name',
            pattern: /<a\s+[^>]*href=[^>]*>\s*<\/a>/gi,
            impact: 'serious',
            description: 'Links must have discernible text',
            help: 'Add text content or aria-label to the link',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/link-name',
            tags: ['wcag2a', 'wcag244', 'wcag412', 'section508']
        },
        // === Buttons without accessible name ===
        {
            id: 'button-name',
            pattern: /<button[^>]*>\s*<\/button>/gi,
            impact: 'critical',
            description: 'Buttons must have discernible text',
            help: 'Add text content or aria-label to the button',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/button-name',
            tags: ['wcag2a', 'wcag412', 'section508', 'cat.name-role-value']
        },
        // === Form inputs without labels ===
        {
            id: 'label',
            pattern: /<input\s+(?![^>]*aria-label)[^>]*type=["'](?:text|email|password|tel|number|search|url)[^>]*>/gi,
            impact: 'critical',
            description: 'Form elements must have labels',
            help: 'Add a label element or aria-label attribute',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/label',
            tags: ['wcag2a', 'wcag131', 'wcag332', 'section508', 'cat.forms'],
            negativePattern: /(?:aria-labelledby|id=)/i
        },
        // === Missing lang attribute on html ===
        {
            id: 'html-has-lang',
            pattern: /<html(?!\s+[^>]*lang=)[^>]*>/gi,
            impact: 'serious',
            description: 'HTML element must have a lang attribute',
            help: 'Add a lang attribute to the html element',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/html-has-lang',
            tags: ['wcag2a', 'wcag311', 'cat.language']
        },
        // === Empty headings ===
        {
            id: 'empty-heading',
            pattern: /<h[1-6][^>]*>\s*<\/h[1-6]>/gi,
            impact: 'moderate',
            description: 'Headings must not be empty',
            help: 'Add text content to the heading',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/empty-heading',
            tags: ['wcag2a', 'wcag131', 'cat.semantics']
        },
        // === Duplicate IDs (tracked separately) ===
        {
            id: 'duplicate-id-pattern',
            pattern: /id=["']([^"']+)["']/gi,
            impact: 'moderate',
            description: 'IDs should be unique',
            help: 'Ensure each id attribute value is unique',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/duplicate-id',
            tags: ['wcag2a', 'wcag411', 'cat.parsing']
        },
        // === Missing document title ===
        {
            id: 'document-title',
            pattern: /<head[^>]*>[\s\S]*?<\/head>/gi,
            impact: 'serious',
            description: 'Documents must have a title element',
            help: 'Add a title element inside the head element',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/document-title',
            tags: ['wcag2a', 'wcag242', 'cat.text-alternatives'],
            negativePattern: /<title[^>]*>/i
        },
        // === Autofocus (disorienting) ===
        {
            id: 'no-autofocus',
            pattern: /autofocus(?:=["'][^"']*["'])?/gi,
            impact: 'minor',
            description: 'Autofocus can be disorienting for screen reader users',
            help: 'Consider removing autofocus attribute',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/focus-order-semantics',
            tags: ['wcag2a', 'wcag243']
        },
        // === Positive tabindex (disrupts navigation) ===
        {
            id: 'tabindex',
            pattern: /tabindex=["'][1-9]\d*["']/gi,
            impact: 'serious',
            description: 'Positive tabindex values disrupt navigation order',
            help: 'Use tabindex="0" or "-1" instead of positive values',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/tabindex',
            tags: ['wcag2a', 'wcag243', 'cat.keyboard']
        },
        // === onClick without keyboard handlers ===
        {
            id: 'click-events-have-key-events',
            // Match non-native elements with onClick
            pattern: /<(?!button|a|input|select|textarea|summary)[a-zA-Z0-9-]+\s[^>]*\sonClick[^>]*>/gi,
            negativePattern: /onKey/i,
            impact: 'serious',
            description: 'Click handlers should have keyboard equivalents',
            help: 'Add onKeyDown or onKeyPress handler alongside onClick',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/click-events-have-key-events',
            tags: ['wcag2a', 'wcag211', 'cat.keyboard']
        },
        // === Interactive elements validation ===
        {
            id: 'interactive-supports-focus',
            // Match non-native elements with onClick
            pattern: /<(?!button|a|input|select|textarea|summary)[a-zA-Z0-9-]+\s[^>]*\sonClick[^>]*>/gi,
            negativePattern: /tabIndex/i,
            impact: 'serious',
            description: 'Interactive elements must be focusable',
            help: 'Add tabindex="0" to make the element focusable',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
            tags: ['wcag2a', 'wcag211', 'wcag412', 'cat.keyboard']
        },
        {
            id: 'role-supports-focus',
            pattern: /<[^>]*role=["']button["'][^>]*>/gi,
            negativePattern: /tabIndex/i,
            impact: 'serious',
            description: 'Elements with role="button" must be focusable',
            help: 'Add tabindex="0" to the button role element',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
            tags: ['wcag2a', 'wcag211', 'cat.keyboard']
        },
        // === iframe without title ===
        {
            id: 'frame-title',
            pattern: /<iframe\s+(?![^>]*title=)[^>]*>/gi,
            impact: 'serious',
            description: 'Frames must have a title attribute',
            help: 'Add a title attribute describing the iframe content',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/frame-title',
            tags: ['wcag2a', 'wcag241', 'section508', 'cat.text-alternatives']
        },
        // === Table without headers ===
        {
            id: 'table-header',
            pattern: /<table[^>]*>[\s\S]*?<\/table>/gi,
            impact: 'serious',
            description: 'Data tables should have header cells',
            help: 'Add th elements for table headers',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/table-header',
            tags: ['wcag2a', 'wcag131', 'section508', 'cat.tables'],
            negativePattern: /<th[^>]*>/i
        },
        // === ARIA: Invalid role ===
        {
            id: 'aria-valid-role',
            pattern: /role=["']([^"']+)["']/gi,
            impact: 'serious',
            description: 'ARIA roles must be valid',
            help: 'Use a valid ARIA role value',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/aria-valid-attr-value',
            tags: ['wcag2a', 'wcag412', 'cat.aria']
        },
        // === meta viewport user-scalable=no ===
        {
            id: 'meta-viewport',
            pattern: /<meta\s+[^>]*name=["']viewport["'][^>]*user-scalable\s*=\s*["']?no["']?[^>]*>/gi,
            impact: 'critical',
            description: 'Zooming and scaling must not be disabled',
            help: 'Remove user-scalable=no from viewport meta tag',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/meta-viewport',
            tags: ['wcag2aa', 'wcag144', 'cat.sensory-and-visual-cues']
        },
        // === marquee element ===
        {
            id: 'marquee',
            pattern: /<marquee[^>]*>/gi,
            impact: 'serious',
            description: 'Marquee elements are deprecated and inaccessible',
            help: 'Replace marquee with CSS animations that can be paused',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/marquee',
            tags: ['wcag2a', 'wcag222', 'cat.parsing']
        },
        // === blink element ===
        {
            id: 'blink',
            pattern: /<blink[^>]*>/gi,
            impact: 'serious',
            description: 'Blink elements are deprecated and inaccessible',
            help: 'Remove blink elements entirely',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/blink',
            tags: ['wcag2a', 'wcag222', 'cat.parsing']
        },
        // === Skip link / Bypass blocks check ===
        {
            id: 'bypass',
            pattern: /<body[^>]*>[\s\S]*?<main/gi,
            impact: 'serious',
            description: 'Pages should have a skip link to bypass repeated content',
            help: 'Add a skip link as the first focusable element',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/bypass',
            tags: ['wcag2a', 'wcag241', 'section508'],
            negativePattern: /skip|skiplink|skip-link|aria-hidden=["']true["'][^>]*id=["']skip/i
        },
        // === aria-hidden on focusable elements ===
        {
            id: 'aria-hidden-focus',
            pattern: /aria-hidden=["']true["'][^>]*(?:tabindex=["'][^-][^>]*|<a\s|<button\s|<input\s)/gi,
            impact: 'serious',
            description: 'aria-hidden elements must not contain focusable elements',
            help: 'Remove focusable elements from aria-hidden containers',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/aria-hidden-focus',
            tags: ['wcag2a', 'wcag412', 'wcag131', 'cat.aria']
        },
        // === SVG without accessible name ===
        {
            id: 'svg-img-alt',
            pattern: /<svg\s+(?![^>]*(?:aria-label|aria-labelledby|role=["']img["'][^>]*aria-label))[^>]*>/gi,
            impact: 'serious',
            description: 'SVG elements with role="img" must have accessible text',
            help: 'Add aria-label or title element to SVG',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/svg-img-alt',
            tags: ['wcag2a', 'wcag111', 'section508', 'cat.text-alternatives']
        }
    ];

// Valid ARIA roles for validation
const VALID_ARIA_ROLES = [
    'alert', 'alertdialog', 'application', 'article', 'banner', 'button', 'cell',
    'checkbox', 'columnheader', 'combobox', 'complementary', 'contentinfo', 'definition',
    'dialog', 'directory', 'document', 'feed', 'figure', 'form', 'grid', 'gridcell',
    'group', 'heading', 'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main',
    'marquee', 'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio',
    'navigation', 'none', 'note', 'option', 'presentation', 'progressbar', 'radio',
    'radiogroup', 'region', 'row', 'rowgroup', 'rowheader', 'scrollbar', 'search',
    'searchbox', 'separator', 'slider', 'spinbutton', 'status', 'switch', 'tab',
    'table', 'tablist', 'tabpanel', 'term', 'textbox', 'timer', 'toolbar', 'tooltip',
    'tree', 'treegrid', 'treeitem'
];

/**
 * Get line number from index in content
 */
export function getLineInfo(content: string, index: number): { line: number; column: number } {
    const lines = content.substring(0, index).split('\n');
    return {
        line: lines.length,
        column: lines[lines.length - 1].length + 1
    };
}

/**
 * Extract snippet around match
 */
export function getSnippet(content: string, index: number, length: number): string {
    const start = Math.max(0, index - 30);
    const end = Math.min(content.length, index + length + 30);
    let snippet = content.substring(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    return snippet.replace(/\s+/g, ' ').trim();
}

/**
 * Scan a single file for accessibility issues
 */
export function scanSourceFile(filePath: string, content: string): SourceScanResult {
    const violations: SourceViolation[] = [];
    const seenIds = new Map<string, { line: number; column: number; snippet: string }[]>();

    for (const rule of ACCESSIBILITY_RULES) {
        // Special handling for duplicate-id check
        if (rule.id === 'duplicate-id-pattern') {
            let match;
            const idPattern = /id=["']([^"']+)["']/gi;
            while ((match = idPattern.exec(content)) !== null) {
                const idValue = match[1];
                const { line, column } = getLineInfo(content, match.index);
                const snippet = getSnippet(content, match.index, match[0].length);

                if (!seenIds.has(idValue)) {
                    seenIds.set(idValue, []);
                }
                seenIds.get(idValue)!.push({ line, column, snippet });
            }
            continue;
        }

        // Special handling for ARIA role validation
        if (rule.id === 'aria-valid-role') {
            let match;
            const rolePattern = /role=["']([^"']+)["']/gi;
            while ((match = rolePattern.exec(content)) !== null) {
                const roleValue = match[1].toLowerCase();
                if (!VALID_ARIA_ROLES.includes(roleValue)) {
                    const { line, column } = getLineInfo(content, match.index);
                    const snippet = getSnippet(content, match.index, match[0].length);
                    const wcag = getWcagForRule(rule.id, rule.tags);
                    const enClause = getEnClauseForRule(rule.id);

                    violations.push({
                        id: 'aria-valid-attr-value',
                        impact: rule.impact,
                        description: `Invalid ARIA role: "${roleValue}"`,
                        help: rule.help,
                        helpUrl: rule.helpUrl,
                        wcagCriteria: wcag.criteria,
                        wcagLevel: wcag.level,
                        wcagPrinciple: wcag.principle,
                        enClause: enClause.id,
                        enClauseTitle: enClause.title,
                        tags: rule.tags,
                        nodes: [{
                            filePath,
                            line,
                            column,
                            html: snippet,
                            target: [`${filePath}:${line}:${column}`],
                            failureSummary: `Invalid role "${roleValue}" at line ${line}, column ${column}`
                        }]
                    });
                }
            }
            continue;
        }

        let match;
        const pattern = new RegExp(rule.pattern.source, rule.pattern.flags);

        while ((match = pattern.exec(content)) !== null) {
            // Check if negative pattern exists and matches (making it valid)
            if (rule.negativePattern && rule.negativePattern.test(match[0])) {
                continue;
            }

            const { line, column } = getLineInfo(content, match.index);
            const snippet = getSnippet(content, match.index, match[0].length);

            // Get WCAG and EN mappings
            const wcag = getWcagForRule(rule.id, rule.tags);
            const enClause = getEnClauseForRule(rule.id);

            // Find existing violation or create new one
            let existingViolation = violations.find(v => v.id === rule.id);
            if (!existingViolation) {
                existingViolation = {
                    id: rule.id,
                    impact: rule.impact,
                    description: rule.description,
                    help: rule.help,
                    helpUrl: rule.helpUrl,
                    wcagCriteria: wcag.criteria,
                    wcagLevel: wcag.level,
                    wcagPrinciple: wcag.principle,
                    enClause: enClause.id,
                    enClauseTitle: enClause.title,
                    tags: rule.tags,
                    nodes: []
                };
                violations.push(existingViolation);
            }

            existingViolation.nodes.push({
                filePath,
                line,
                column,
                html: snippet,
                target: [`${filePath}:${line}:${column}`],
                failureSummary: `Found at line ${line}, column ${column}`
            });
        }
    }

    // Process duplicate IDs
    for (const [idValue, locations] of seenIds.entries()) {
        if (locations.length > 1) {
            const duplicateIdTags = ['wcag2a', 'wcag411', 'cat.parsing'];
            const wcag = getWcagForRule('duplicate-id', duplicateIdTags);
            const enClause = getEnClauseForRule('duplicate-id');

            const violation: SourceViolation = {
                id: 'duplicate-id',
                impact: 'moderate',
                description: `ID "${idValue}" is used ${locations.length} times`,
                help: 'Ensure each id attribute value is unique on the page',
                helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/duplicate-id',
                wcagCriteria: wcag.criteria,
                wcagLevel: wcag.level,
                wcagPrinciple: wcag.principle,
                enClause: enClause.id,
                enClauseTitle: enClause.title,
                tags: ['wcag2a', 'wcag411', 'cat.parsing'],
                nodes: locations.map(loc => ({
                    filePath,
                    line: loc.line,
                    column: loc.column,
                    html: loc.snippet,
                    target: [`${filePath}:${loc.line}:${loc.column}`],
                    failureSummary: `Duplicate id="${idValue}" at line ${loc.line}`
                }))
            };
            violations.push(violation);
        }
    }

    return { filePath, violations };
}

/**
 * Scan multiple files and aggregate results
 */
export function scanSourceFiles(files: Map<string, string>): SourceScanResult[] {
    const results: SourceScanResult[] = [];

    for (const [filePath, content] of files.entries()) {
        const result = scanSourceFile(filePath, content);
        if (result.violations.length > 0) {
            results.push(result);
        }
    }

    return results;
}

/**
 * Calculate accessibility score from violations
 */
export function calculateScore(results: SourceScanResult[]): number {
    if (results.length === 0) return 100;

    let totalDemerits = 0;

    for (const result of results) {
        for (const violation of result.violations) {
            const weight = violation.impact === 'critical' ? 5
                : violation.impact === 'serious' ? 3
                    : violation.impact === 'moderate' ? 2
                        : 1;
            totalDemerits += weight * violation.nodes.length;
        }
    }

    // Cap demerits at 100
    return Math.max(0, 100 - Math.min(totalDemerits, 100));
}

/**
 * Get total violation count
 */
export function getTotalViolations(results: SourceScanResult[]): number {
    return results.reduce((acc, r) =>
        acc + r.violations.reduce((a, v) => a + v.nodes.length, 0), 0
    );
}

/**
 * Get violations grouped by WCAG criteria
 */
export function getViolationsByWcag(results: SourceScanResult[]): Map<string, SourceViolation[]> {
    const byWcag = new Map<string, SourceViolation[]>();

    for (const result of results) {
        for (const violation of result.violations) {
            for (const criterion of violation.wcagCriteria) {
                if (!byWcag.has(criterion)) {
                    byWcag.set(criterion, []);
                }
                byWcag.get(criterion)!.push(violation);
            }
        }
    }

    return byWcag;
}

/**
 * Get violations grouped by EN 301 549 clause
 */
export function getViolationsByEnClause(results: SourceScanResult[]): Map<string, SourceViolation[]> {
    const byEn = new Map<string, SourceViolation[]>();

    for (const result of results) {
        for (const violation of result.violations) {
            if (violation.enClause) {
                if (!byEn.has(violation.enClause)) {
                    byEn.set(violation.enClause, []);
                }
                byEn.get(violation.enClause)!.push(violation);
            }
        }
    }

    return byEn;
}
