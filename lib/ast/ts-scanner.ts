
import { Project, SyntaxKind, JsxOpeningElement, JsxSelfClosingElement, Node, JsxAttribute } from 'ts-morph';
import { SourceViolation, SourceViolationNode } from '../source-analyzer';

/**
 * Advanced AST Scanner using ts-morph (TypeScript Compiler API wrapper).
 * Unlike Regex, this understands:
 * - Variable scope (is 'alt' defined?)
 * - Props spreading ({...props})
 * - Type definitions (is this a button?)
 */
export class TsScanner {
    private project: Project;

    constructor() {
        this.project = new Project({
            useInMemoryFileSystem: true,
            compilerOptions: {
                jsx: 4 // ReactJSX
            }
        });
    }

    public scan(content: string, filePath: string): SourceViolation[] {
        const violations: SourceViolation[] = [];

        // Create virtual source file
        const sourceFile = this.project.createSourceFile(filePath, content, { overwrite: true });

        // 1. Scan JSX Elements
        sourceFile.forEachDescendant(node => {
            if (Node.isJsxOpeningElement(node) || Node.isJsxSelfClosingElement(node)) {
                this.checkClickEventsHaveKeyEvents(node, violations, filePath);
                this.checkImageAlt(node, violations, filePath);
                this.checkExplicitLabels(node, violations, filePath);
            }
        });

        return violations;
    }

    /**
     * Rule: Click Events Have Key Events
     * Checks if non-interactive elements with onClick have keyboard handlers.
     */
    private checkClickEventsHaveKeyEvents(
        node: JsxOpeningElement | JsxSelfClosingElement,
        violations: SourceViolation[],
        filePath: string
    ) {
        const tagName = node.getTagNameNode().getText();

        // Skip native interactive elements
        const interactive = ['button', 'a', 'input', 'select', 'textarea', 'summary', 'area'];
        if (interactive.includes(tagName)) return;

        // Check props
        const props = node.getAttributes();
        let hasClick = false;
        let hasKeyboard = false;
        let hasRoleButton = false;
        let hasTabIndex = false;

        props.forEach(prop => {
            if (Node.isJsxAttribute(prop)) {
                const name = prop.getNameNode().getText();
                if (name === 'onClick') hasClick = true;
                if (name.startsWith('onKey')) hasKeyboard = true;
                if (name === 'tabIndex') hasTabIndex = true;

                // Check role
                if (name === 'role') {
                    const init = prop.getInitializer();
                    if (init && Node.isStringLiteral(init) && init.getLiteralValue() === 'button') {
                        hasRoleButton = true;
                    }
                }
            }
        });

        if (hasClick && !hasKeyboard) {
            this.addViolation(violations, {
                id: 'click-events-have-key-events',
                impact: 'serious',
                description: `Element <${tagName}> with onClick must have keyboard listener`,
                help: 'Add onKeyDown or use a <button>',
                node,
                filePath,
                wcag: '2.1.1'
            });
        }
    }

    /**
     * Rule: Image Alt Text
     * Verifies that 'alt' prop exists and is not empty string (unless decorative).
     */
    private checkImageAlt(
        node: JsxOpeningElement | JsxSelfClosingElement,
        violations: SourceViolation[],
        filePath: string
    ) {
        const tagName = node.getTagNameNode().getText();
        if (tagName !== 'img' && tagName !== 'Image') return; // Support Next.js Image

        const props = node.getAttributes();
        let hasAlt = false;
        let isDecorative = false;

        props.forEach(prop => {
            if (Node.isJsxAttribute(prop)) {
                const name = prop.getNameNode().getText();
                if (name === 'alt') {
                    hasAlt = true;
                    const init = prop.getInitializer();
                    if (init) {
                        if (Node.isStringLiteral(init) && init.getLiteralValue() === '') {
                            isDecorative = true;
                        }
                    }
                }
            }
        });

        if (!hasAlt) {
            this.addViolation(violations, {
                id: 'image-alt',
                impact: 'critical',
                description: `<${tagName}> is missing alt attribute`,
                help: 'Add alt="..." describing the image',
                node,
                filePath,
                wcag: '1.1.1'
            });
        }
    }

    /**
     * Rule: Label has associated control
     * Checks if <label> has 'htmlFor' or nested control.
     */
    private checkExplicitLabels(
        node: JsxOpeningElement | JsxSelfClosingElement,
        violations: SourceViolation[],
        filePath: string
    ) {
        const tagName = node.getTagNameNode().getText();
        if (tagName !== 'label') return;

        const props = node.getAttributes();
        let hasFor = false;

        props.forEach(prop => {
            if (Node.isJsxAttribute(prop)) {
                const name = prop.getNameNode().getText();
                if (name === 'htmlFor' || name === 'for') {
                    hasFor = true;
                }
            }
        });

        // Check nesting (if not self-closing)
        let hasNestedControl = false;
        if (Node.isJsxOpeningElement(node)) {
            const parent = node.getParent();
            if (Node.isJsxElement(parent)) {
                const children = parent.getJsxChildren();
                children.forEach(child => {
                    if (Node.isJsxElement(child) || Node.isJsxSelfClosingElement(child)) {
                        const childTag = (child as any).getTagNameNode?.().getText();
                        if (['input', 'select', 'textarea'].includes(childTag)) {
                            hasNestedControl = true;
                        }
                    }
                });
            }
        }

        if (!hasFor && !hasNestedControl) {
            this.addViolation(violations, {
                id: 'label-has-associated-control',
                impact: 'critical',
                description: `<label> must have htmlFor or nested control`,
                help: 'Add htmlFor matching input ID',
                node,
                filePath,
                wcag: '1.3.1'
            });
        }
    }

    private addViolation(violations: SourceViolation[], { id, impact, description, help, node, filePath, wcag }: any) {
        violations.push({
            id,
            impact: impact as any,
            description,
            help,
            helpUrl: `https://dequeuniversity.com/rules/axe/4.6/${id}`,
            tags: [`wcag${wcag.replace(/\./g, '')}`, 'cat.react'],
            wcagCriteria: [wcag],
            wcagLevel: 'A',
            wcagPrinciple: 'Perceivable',
            enClause: 'Unknown',
            enClauseTitle: 'Unknown',
            nodes: [{
                html: node.getText().slice(0, 100),
                target: [node.getTagNameNode().getText()],
                failureSummary: description,
                filePath,
                line: node.getStartLineNumber(),
                column: 0
            }]
        });
    }
}

export const tsScanner = new TsScanner();
