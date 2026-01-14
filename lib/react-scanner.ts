
import { SourceViolation, SourceViolationNode } from './source-analyzer';

interface ScanContext {
    content: string;
    filePath: string;
}

/**
 * Custom JSX Scanner to handle React-specific accessibility rules
 * bypasses Regex/Cheerio limitations with attributes and nesting.
 */
export function scanReactJSX(content: string, filePath: string): SourceViolation[] {
    const violations: SourceViolation[] = [];

    // 1. Find all tag starts
    // We strictly look for non-native interactive tags, or all tags?
    // Optimization: Only scan interesting tags.
    // Interesting: div, span, role="button" elements.
    // Actually, we must scan ALL tags to be safe, but we can filter by name.

    // Regex to find start of a tag: <TagName
    const tagStartRegex = /<([a-zA-Z][a-zA-Z0-9-]*)/g;
    let match;

    while ((match = tagStartRegex.exec(content)) !== null) {
        const startIndex = match.index;
        const tagName = match[1];

        // Skip native interactive elements for the "click-events" check (optimization)
        const nativeInteractive = ['button', 'a', 'input', 'select', 'textarea', 'summary'];
        if (nativeInteractive.includes(tagName)) continue;

        // 2. Extract full tag (Balance braces/quotes)
        const fullTag = extractFullTag(content, startIndex);
        if (!fullTag) continue; // Malformed or end of file

        // 3. Analyze Props
        analyzeTag(fullTag, tagName, startIndex, filePath, violations);
    }

    return violations;
}

function extractFullTag(content: string, startIndex: number): string | null {
    let index = startIndex;
    let braceCount = 0;
    let inSingleQuote = false;
    let inDoubleQuote = false;

    // We start at '<'. 
    // We continue until we hit '>' BUT only if we are not in quotes and braces are balanced.

    while (index < content.length) {
        const char = content[index];

        if (inSingleQuote) {
            if (char === "'") inSingleQuote = false;
        } else if (inDoubleQuote) {
            if (char === '"') inDoubleQuote = false;
        } else {
            // Not in quotes
            if (char === "'") inSingleQuote = true;
            else if (char === '"') inDoubleQuote = true;
            else if (char === '{') braceCount++;
            else if (char === '}') braceCount--;
            else if (char === '>' && braceCount === 0) {
                // Found the end!
                return content.substring(startIndex, index + 1);
            }
        }
        index++;
    }

    return null; // EOF reached without closing
}

function analyzeTag(tagContent: string, tagName: string, startIndex: number, filePath: string, violations: SourceViolation[]) {
    // 1. Check: Click Events Have Key Events
    // Logic: Has onClick AND (No onKey* OR No Role=Button?)
    // Actually standard: onClick needs onKeyDown/Up/Press.

    // Simple string checks are robust because we isolated the tag content!
    // But we must key regex to ensure we match `onClick=` or `onClick{` not just `nonClick`

    const hasClick = /\s+onClick[={]/.test(tagContent); // Matches space-onClick is safer

    if (hasClick) {
        // Check for Keyboard
        const hasKey = /onKey(Down|Up|Press)/.test(tagContent);

        if (!hasKey) {
            violations.push({
                id: 'click-events-have-key-events',
                impact: 'serious',
                description: 'Elements with onClick must have keyboard handlers',
                help: 'Add onKeyDown/onKeyUp or use a native <button>',
                helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/click-events-have-key-events',
                wcagCriteria: ['2.1.1'],
                wcagLevel: 'A',
                wcagPrinciple: 'Operable',
                enClause: '9.2.1.1',
                enClauseTitle: 'Keyboard',
                tags: ['wcag2a', 'wcag211', 'cat.keyboard'],
                nodes: [{
                    filePath,
                    line: getLineNumber(tagContent, 0), // Placeholder (needs global line)
                    column: 0,
                    target: [`${tagName}`],
                    html: tagContent.length > 100 ? tagContent.substring(0, 100) + '...' : tagContent,
                    failureSummary: `Element <${tagName}> has onClick but no keyboard handler`
                }]
            });
        }

        // 2. Check: Interactive Supports Focus
        // Logic: Has onClick, needs tabIndex (or be native... we already filtered native)
        // Also check if it has role="button" (which suggests it SHOULD act like a button)

        // Does it have tabindex?
        const hasTabIndex = /tabIndex[={]/.test(tagContent) || /tabindex[={]/.test(tagContent);

        if (!hasTabIndex) {
            violations.push({
                id: 'interactive-supports-focus',
                impact: 'serious',
                description: 'Interactive elements must be focusable',
                help: 'Add tabIndex="0" to the interactive element',
                helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
                wcagCriteria: ['2.1.1'],
                wcagLevel: 'A',
                wcagPrinciple: 'Operable',
                enClause: '9.2.1.1',
                enClauseTitle: 'Keyboard',
                tags: ['wcag2a', 'wcag211', 'wcag412', 'cat.keyboard'],
                nodes: [{
                    filePath,
                    line: 0,
                    column: 0,
                    target: [`${tagName}`],
                    html: tagContent.substring(0, 50) + '...',
                    failureSummary: `Interactive <${tagName}> is missing tabIndex`
                }]
            });
        }
    }

    // 3. Check: Role=Button Supports Focus
    // We filtered native tags, so this assumes non-native
    const hasRoleButton = /role=["']button["']/.test(tagContent);
    if (hasRoleButton) {
        const hasTabIndex = /tabIndex[={]/.test(tagContent) || /tabindex[={]/.test(tagContent);
        if (!hasTabIndex) {
            violations.push({
                id: 'role-supports-focus',
                impact: 'serious',
                description: 'Elements with role="button" must be focusable',
                help: 'Add tabIndex="0"',
                helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
                wcagCriteria: ['4.1.2'],
                wcagLevel: 'A',
                wcagPrinciple: 'Robust',
                enClause: '9.4.1.2',
                enClauseTitle: 'Name, Role, Value',
                tags: ['wcag2a', 'wcag412', 'cat.keyboard'],
                nodes: [{
                    filePath,
                    line: 0,
                    column: 0,
                    target: [`${tagName}`],
                    html: tagContent.substring(0, 50) + '...',
                    failureSummary: `Element with role="button" is missing tabIndex`
                }]
            });
        }
    }
}

function getLineNumber(content: string, index: number): number {
    return content.substring(0, index).split('\n').length;
}

