
export const customAxeRules = {
    rules: [
        {
            id: 'click-handler-missing-role',
            selector: '[onclick], [ng-click], [v-on\\:click], [\\@click]',
            enabled: true,
            tags: ['wcag2a', 'wcag21a', 'best-practice', 'custom'],
            all: ['click-handler-missing-role-check'],
            metadata: {
                description: 'Elements with click handlers must have an interactive role',
                help: 'Non-interactive elements with click handlers must have a valid ARIA role (button, link, etc.)',
                helpUrl: 'https://dequeuniversity.com/rules/axe/4.8/click-events-have-key-events?application=axeAPI' // Fallback to similar rule
            }
        }
    ],
    checks: [
        {
            id: 'click-handler-missing-role-check',
            // We pass the function body as a string to avoid Playwright serialization issues
            evaluateAsString: `
                const node = arguments[0];
                const interactiveTags = ['a', 'button', 'input', 'select', 'textarea', 'summary', 'area'];
                const interactiveRoles = ['button', 'link', 'checkbox', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'radio', 'searchbox', 'switch', 'tab', 'textbox', 'treeitem'];
                
                const tagName = node.tagName.toLowerCase();
                const role = node.getAttribute('role');

                // Pass if it's natively interactive
                if (interactiveTags.includes(tagName)) {
                    // Special case for <a> without href
                    if (tagName === 'a' && !node.hasAttribute('href')) {
                         if (!role || !interactiveRoles.includes(role)) return false;
                    }
                    return true;
                }

                // Pass if it has an interactive role
                if (role && interactiveRoles.includes(role)) {
                    return true;
                }

                // Fail otherwise
                return false;
            `,
            metadata: {
                impact: 'serious',
                messages: {
                    pass: 'Element has an interactive role or tag',
                    fail: 'Element has a click handler but no interactive role (like button or link)'
                }
            }
        }
    ]
};
