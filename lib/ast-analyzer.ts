
import * as cheerio from 'cheerio';
import { SourceViolation, SourceViolationNode } from './source-analyzer';
import { getLineInfo, getSnippet } from './source-analyzer';
import { TAILWIND_COLORS } from './tailwind-data';

export type { SourceViolation, SourceViolationNode };

// Extend SourceViolationNode to allow internal property
interface ExtendedViolationNode extends SourceViolationNode {
    _element?: any;
}

interface AstRule {
    id: string;
    description: string;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    help: string;
    helpUrl: string;
    tags: string[];
    validate: ($: cheerio.CheerioAPI, filePath: string) => SourceViolation[];
}

// === HELPER: Find location of element in source ===
function findElementLocation(content: string, $: cheerio.CheerioAPI, element: any): { line: number, column: number, snippet: string } {
    // Strategy: Get the outerHTML of the element and find it in the content
    // This is approximate but works well for unique elements
    const outerHtml = $.html(element);

    // We take the first 50 chars to search to avoid issues with large inner content
    const searchStr = outerHtml.slice(0, 50);
    const index = content.indexOf(searchStr);

    if (index === -1) {
        // Fallback: Default to line 1 if not found
        return { line: 1, column: 1, snippet: searchStr };
    }

    const { line, column } = getLineInfo(content, index);
    return { line, column, snippet: searchStr };
}

// === RULES ===

export const AST_RULES: AstRule[] = [
    // 1. List Structure: <ul> and <ol> must only directly contain <li>, <script> or <template> elements
    {
        id: 'list',
        description: '<ul> and <ol> must only directly contain <li>, <script> or <template> elements',
        impact: 'serious',
        help: 'Remove non-<li> elements from the list or wrap them in an <li>',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/list',
        tags: ['wcag2a', 'wcag131', 'cat.structure'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];

            $('ul, ol').each((_, list) => {
                const invalidChildren: any[] = [];

                $(list).children().each((__, child) => {
                    const tagName = (child as any).tagName;
                    if (tagName && !['li', 'script', 'template'].includes(tagName.toLowerCase())) {
                        invalidChildren.push(child);
                    }
                });

                if (invalidChildren.length > 0) {
                    const locations = invalidChildren.map(child => {
                        return { html: $.html(child), element: child };
                    });

                    violations.push({
                        id: 'list',
                        impact: 'serious',
                        description: 'List contains invalid children',
                        help: 'Direct children of ul/ol must be li, script or template',
                        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/list',
                        tags: ['wcag2a', 'wcag131'],
                        wcagCriteria: ['1.3.1'],
                        wcagLevel: 'A',
                        wcagPrinciple: 'Perceivable',
                        enClause: '9.1.3.1',
                        enClauseTitle: 'Info and Relationships',
                        nodes: locations.map(loc => {
                            const node: ExtendedViolationNode = {
                                html: loc.html,
                                target: ['ul > ' + (loc.element as any).tagName],
                                failureSummary: `Element <${(loc.element as any).tagName}> is not allowed inside <ul>/ <ol>`,
                                filePath,
                                line: 0,
                                column: 0,
                                _element: loc.element
                            };
                            return node;
                        })
                    });
                }
            });

            return violations;
        }
    },
    // 2. Heading Order: Headings should not skip strict levels
    {
        id: 'heading-order',
        description: 'Heading levels should only increase by one',
        impact: 'moderate',
        help: 'Ensure heading levels do not skip numbers (e.g., h1 to h3)',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/heading-order',
        tags: ['wcag2a', 'wcag131', 'cat.semantics'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];
            const headings = $('h1, h2, h3, h4, h5, h6');

            let previousLevel = 0;

            headings.each((_, el) => {
                const tagName = (el as any).tagName;
                const currentLevel = parseInt(tagName.substring(1));

                if (previousLevel > 0 && currentLevel > previousLevel + 1) {
                    const node: ExtendedViolationNode = {
                        html: $.html(el),
                        target: [tagName],
                        failureSummary: `Skipped heading level from h${previousLevel} to h${currentLevel}`,
                        filePath,
                        line: 0,
                        column: 0,
                        _element: el
                    };

                    violations.push({
                        id: 'heading-order',
                        impact: 'moderate',
                        description: `Heading level skipped: h${previousLevel} to h${currentLevel}`,
                        help: 'Ensure heading levels increase by at most one',
                        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/heading-order',
                        tags: ['wcag2a', 'wcag131'],
                        wcagCriteria: ['1.3.1'],
                        wcagLevel: 'A',
                        wcagPrinciple: 'Perceivable',
                        enClause: '9.1.3.1',
                        enClauseTitle: 'Info and Relationships',
                        nodes: [node]
                    });
                }

                previousLevel = currentLevel;
            });

            return violations;
        }
    },
    // 3. Color Contrast: Check contrast between text and background using Tailwind classes
    {
        id: 'color-contrast',
        description: 'Text must have sufficient contrast with background (WCAG AA 4.5:1)',
        impact: 'serious',
        help: 'Increase the contrast between text color and background color',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/color-contrast',
        tags: ['wcag2aa', 'wcag143', 'cat.color'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];

            // Helper to get hex from class list
            const getColorFromClasses = (classes: string, type: 'text' | 'bg'): string | null => {
                if (!classes) return null;
                const classList = classes.split(/\s+/);
                // Look for the last matching class (because CSS prioritizes later classes usually)
                const relevantClasses = classList.filter(c => {
                    if (type === 'text') return c.startsWith('text-') && !c.startsWith('text-opacity-');
                    return c.startsWith('bg-') && !c.startsWith('bg-opacity-');
                }).reverse(); // Reverse to find the last defined

                for (const cls of relevantClasses) {
                    // Remove prefix
                    let colorName = cls.replace(type === 'text' ? 'text-' : 'bg-', '');
                    // console.log(`[DEBUG] Resolving ${cls} -> ${colorName} -> ${TAILWIND_COLORS[colorName]}`);
                    if (TAILWIND_COLORS[colorName]) return TAILWIND_COLORS[colorName];
                }

                return null;
            };

            // Recursive helper to find background color from ancestors
            const resolveBackgroundColor = (el: any): string => {
                // Check current element for background
                const classes = $(el).attr('className') || $(el).attr('class') || '';
                const bg = getColorFromClasses(classes, 'bg');

                if (bg && bg !== 'transparent') return bg;

                // Move up
                const parent = $(el).parent();
                if (!parent || parent.length === 0) {
                    return '#ffffff'; // Assume page background is white
                }

                return resolveBackgroundColor(parent);
            };

            // Calculate luminance
            const getLuminance = (hex: string): number => {
                const rgb = parseInt(hex.slice(1), 16);
                let r = (rgb >> 16) & 0xff;
                let g = (rgb >> 8) & 0xff;
                let b = (rgb >> 0) & 0xff;

                [r, g, b] = [r, g, b].map(c => {
                    c /= 255;
                    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
                });

                return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };

            // Calculate ratio
            const getContrastRatio = (fg: string, bg: string): number => {
                const l1 = getLuminance(fg);
                const l2 = getLuminance(bg);
                const lighter = Math.max(l1, l2);
                const darker = Math.min(l1, l2);
                return (lighter + 0.05) / (darker + 0.05);
            };

            // Traverse all elements with text content
            $('p, span, h1, h2, h3, h4, h5, h6, a, li, button, label').each((_, el) => {
                const hasText = $(el).contents().filter((__, c) => c.type === 'text').text().trim().length > 0;
                if (!hasText) return;

                const classes = $(el).attr('className') || $(el).attr('class') || '';
                let textColor = getColorFromClasses(classes, 'text');

                // If no text color, assume inherited black (standard for body)
                if (!textColor) textColor = '#000000';

                // Resolve background
                const bgColor = resolveBackgroundColor(el);

                // If we found both, check contrast
                if (textColor && bgColor) {
                    const ratio = getContrastRatio(textColor, bgColor);

                    if (ratio < 4.5) {
                        const node: ExtendedViolationNode = {
                            html: $.html(el),
                            target: [(el as any).tagName],
                            failureSummary: `Low contrast: ${ratio.toFixed(2)}:1 (Text: ${textColor}, Bg: ${bgColor})`,
                            filePath,
                            line: 0,
                            column: 0,
                            _element: el
                        };

                        violations.push({
                            id: 'color-contrast',
                            impact: 'serious',
                            description: 'Ensure text has sufficient contrast',
                            help: `Contrast ratio is ${ratio.toFixed(2)}:1. Required: 4.5:1`,
                            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/color-contrast',
                            tags: ['wcag2aa', 'wcag143'],
                            wcagCriteria: ['1.4.3'],
                            wcagLevel: 'AA',
                            wcagPrinciple: 'Perceivable',
                            enClause: '9.1.4.3',
                            enClauseTitle: 'Contrast (Minimum)',
                            nodes: [node]
                        });
                    }
                }
            });

            return violations;
        }
    },
    // 4. Click Events Have Key Events: Non-interactive elements with onClick must have key handlers
    {
        id: 'click-events-have-key-events',
        description: 'Elements with onClick must have keyboard handlers (onKeyDown, onKeyUp, etc.)',
        impact: 'serious',
        help: 'Add onKeyDown or onKeyUp to support keyboard users, or use a button',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/click-events-have-key-events',
        tags: ['wcag2a', 'wcag211', 'cat.keyboard'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];
            const interactiveElements = ['button', 'a', 'input', 'select', 'textarea', 'summary'];

            $('*').each((_, el) => {
                const tagName = (el as any).tagName;
                if (!tagName) return;

                // Native interactive elements are exempt
                if (interactiveElements.includes(tagName)) return;

                const props = (el as any).attribs || {};
                const hasClick = props['onClick'] !== undefined || props['onclick'] !== undefined;

                if (hasClick) {
                    const hasKey = props['onKeyDown'] || props['onKeyUp'] || props['onKeyPress'] ||
                        props['onkeydown'] || props['onkeyup'] || props['onkeypress'];

                    if (!hasKey) {
                        const node: ExtendedViolationNode = {
                            html: $.html(el),
                            target: [tagName],
                            failureSummary: `Element <${tagName}> has onClick but no keyboard handler`,
                            filePath,
                            line: 0,
                            column: 0,
                            _element: el
                        };

                        violations.push({
                            id: 'click-events-have-key-events',
                            impact: 'serious',
                            description: 'Ensure interactive elements support keyboard events',
                            help: 'Add onKeyDown/onKeyUp or use a native <button>',
                            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/click-events-have-key-events',
                            tags: ['wcag2a', 'wcag211'],
                            wcagCriteria: ['2.1.1'],
                            wcagLevel: 'A',
                            wcagPrinciple: 'Operable',
                            enClause: '9.2.1.1',
                            enClauseTitle: 'Keyboard',
                            nodes: [node]
                        });
                    }
                }
            });
            return violations;
        }
    },
    // 5. Interactive Supports Focus: Elements with click handlers must be focusable
    {
        id: 'interactive-supports-focus',
        description: 'Interactive elements must be focusable (tabIndex)',
        impact: 'serious',
        help: 'Add tabIndex="0" to the interactive element',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
        tags: ['wcag2a', 'wcag211', 'cat.keyboard'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];

            // Native elements that are typically focusable
            const focusableElements = ['button', 'a', 'input', 'select', 'textarea', 'summary', 'area'];

            $('*').each((_, el) => {
                const tagName = (el as any).tagName;
                if (!tagName) return;

                // Native focusable elements are exempt (unless disabled, but we keep it simple)
                if (focusableElements.includes(tagName)) {
                    // Check if 'a' has href
                    if (tagName === 'a' && !((el as any).attribs['href'])) {
                        // A link without href is not focusable by default, so it might fall through
                        // But if it has onClick, it needs tabIndex
                    } else {
                        return;
                    }
                }

                const props = (el as any).attribs || {};
                const hasClick = props['onClick'] !== undefined || props['onclick'] !== undefined;

                if (hasClick) {
                    const tabIndex = props['tabIndex'] || props['tabindex'];
                    // Logic: If it has click, it MUST have tabIndex unless it's a button etc.

                    if (tabIndex === undefined) {
                        const node: ExtendedViolationNode = {
                            html: $.html(el),
                            target: [tagName],
                            failureSummary: `Interactive <${tagName}> is missing tabIndex`,
                            filePath,
                            line: 0,
                            column: 0,
                            _element: el
                        };

                        violations.push({
                            id: 'interactive-supports-focus',
                            impact: 'serious',
                            description: 'Ensure interactive elements are focusable',
                            help: 'Add tabIndex="0" to make the element accessible to keyboard users',
                            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/interactive-supports-focus',
                            tags: ['wcag2a', 'wcag211'],
                            wcagCriteria: ['2.1.1'],
                            wcagLevel: 'A',
                            wcagPrinciple: 'Operable',
                            enClause: '9.2.1.1',
                            enClauseTitle: 'Keyboard',
                            nodes: [node]
                        });
                    }
                }
            });
            return violations;
        }
    },
    // 6. Label Has Associated Control
    {
        id: 'label-has-associated-control',
        description: 'Form labels must be associated with a control',
        impact: 'critical',
        help: 'Use htmlFor attribute or nest the input inside the label',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/label',
        tags: ['wcag2a', 'wcag131', 'cat.forms'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];

            $('label').each((_, el) => {
                const props = (el as any).attribs || {};
                const htmlFor = props['htmlFor'] || props['for'];

                // Method 1: Explicit association
                if (htmlFor) return; // Valid

                // Method 2: Implicit nesting
                // Check if label contains an input, select, or textarea
                const hasInput = $(el).find('input, select, textarea').length > 0;

                if (!hasInput) {
                    const node: ExtendedViolationNode = {
                        html: $.html(el),
                        target: ['label'],
                        failureSummary: `Label missing 'htmlFor' and has no nested control`,
                        filePath,
                        line: 0,
                        column: 0,
                        _element: el
                    };

                    violations.push({
                        id: 'label-has-associated-control',
                        impact: 'critical',
                        description: 'Labels must match inputs',
                        help: 'Add htmlFor="{id}" matching an input ID, or wrap the input',
                        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/label',
                        tags: ['wcag2a', 'wcag131', 'cat.forms'],
                        wcagCriteria: ['1.3.1', '3.3.2'],
                        wcagLevel: 'A',
                        wcagPrinciple: 'Perceivable',
                        enClause: '9.1.3.1',
                        enClauseTitle: 'Info and Relationships',
                        nodes: [node]
                    });
                }
            });
            return violations;
        }
    },
    // 7. Image Alt Text: Images must have alt attribute
    {
        id: 'image-alt',
        description: 'Images must have alternate text',
        impact: 'critical',
        help: 'Add an alt="" attribute to the image',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/image-alt',
        tags: ['wcag2a', 'wcag111', 'cat.text-alternatives'],
        validate: ($, filePath) => {
            const violations: SourceViolation[] = [];

            $('img').each((_, el) => {
                const props = (el as any).attribs || {};
                const alt = props['alt'];

                if (alt === undefined || alt === null) {
                    const node: ExtendedViolationNode = {
                        html: $.html(el),
                        target: ['img'],
                        failureSummary: `Image is missing alt attribute`,
                        filePath,
                        line: 0,
                        column: 0,
                        _element: el
                    };

                    violations.push({
                        id: 'image-alt',
                        impact: 'critical',
                        description: 'Images must have alternate text',
                        help: 'Add alt attribute',
                        helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/image-alt',
                        tags: ['wcag2a', 'wcag111'],
                        wcagCriteria: ['1.1.1'],
                        wcagLevel: 'A',
                        wcagPrinciple: 'Perceivable',
                        enClause: '9.1.1.1',
                        enClauseTitle: 'Non-text Content',
                        nodes: [node]
                    });
                }
            });
            return violations;
        }
    }
];

// === MAIN EXPORT ===
export function scanSourceHelpers(content: string, filePath: string): SourceViolation[] {
    // 1. Load Cheerio (standard HTML mode)
    const $ = cheerio.load(content);

    let allViolations: SourceViolation[] = [];

    // 2. Run AST Rules
    for (const rule of AST_RULES) {
        const violations = rule.validate($, filePath);

        // 3. Post-process to find line numbers
        for (const violation of violations) {
            for (const node of violation.nodes as ExtendedViolationNode[]) {
                if (node._element) {
                    const loc = findElementLocation(content, $, node._element);
                    node.line = loc.line;
                    node.column = loc.column;
                    // Remove internal ref
                    delete node._element;
                }
            }
        }

        allViolations = [...allViolations, ...violations];
    }

    return allViolations;
}
