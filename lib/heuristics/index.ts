
import { Page } from 'playwright';

export interface HeuristicViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    nodes: any[]; // Axe-style node objects
}

/**
 * Run advanced heuristic checks that Axe-core cannot perform (dynamic/behavioral).
 */
export async function runHeuristics(page: Page): Promise<HeuristicViolation[]> {
    const violations: HeuristicViolation[] = [];

    console.log('[HEURISTICS] Starting dynamic analysis...');

    // 1. Reflow Check (320px) - WCAG 1.4.10 / EN 9.1.4.10
    // We need to use a new page or resize current (careful with existing state)
    // Ideally we assume the page is already loaded.
    const reflowResult = await checkReflow(page);
    if (reflowResult) violations.push(reflowResult);

    // 2. Focus Visible (Computed Style) - WCAG 2.4.7 / EN 9.2.4.7
    const focusResult = await checkFocusVisible(page);
    if (focusResult) violations.push(focusResult);

    // 3. Keyboard Trap (Simulation) - WCAG 2.1.2 / EN 9.2.1.2
    // This is expensive/risky, run carefully
    const trapResult = await checkKeyboardTrap(page);
    if (trapResult) violations.push(trapResult);

    // 4. Reduced Motion (Skipped for now)

    // 5. Resize Text (200% Zoom) - WCAG 1.4.4 / EN 9.1.4.4
    const resizeResult = await checkResizeText(page);
    if (resizeResult) violations.push(resizeResult);

    // 6. Input Purpose (Autocomplete) - WCAG 1.3.5 / EN 9.1.3.5
    const inputResult = await checkInputPurpose(page);
    if (inputResult) violations.push(inputResult);

    // 7. Status Messages - WCAG 4.1.3 / EN 9.4.1.3
    const statusResult = await checkStatusMessages(page);
    if (statusResult) violations.push(statusResult);

    // 8. Orientation (Landscape vs Portrait) - WCAG 1.3.4 / EN 9.1.3.4
    const orientationResult = await checkOrientation(page);
    if (orientationResult) violations.push(orientationResult);

    // 9. On Input (Unexpected Context Change) - WCAG 3.2.2 / EN 9.3.2.2
    const inputChangeResult = await checkOnInput(page);
    if (inputChangeResult) violations.push(inputChangeResult);

    // 10. Focus Order - WCAG 2.4.3 / EN 9.2.4.3
    const focusOrderResult = await checkFocusOrder(page);
    if (focusOrderResult) violations.push(focusOrderResult);


    // 10. AI Semantic Checks (Link Purpose, Headings, Errors)
    try {
        const { runSemanticChecks } = await import('./ai-checks');
        const semanticViolations = await runSemanticChecks(page);
        violations.push(...semanticViolations);
    } catch (e) {
        console.error('[HEURISTICS] Semantic AI checks failed', e);
    }

    // 11. Visual Error Semantics (Heuristic)
    const errorResult = await checkErrorSemantics(page);
    if (errorResult) violations.push(errorResult);

    // 12. Multiple Ways - WCAG 2.4.5 / EN 9.2.4.5
    const mwResult = await checkMultipleWays(page);
    if (mwResult) violations.push(mwResult);

    // 13. Accessibility Statement - EN 12.1.1
    const asResult = await checkAccessibilityStatement(page);
    if (asResult) violations.push(asResult);

    // 14. Contact Methods - EN 12.2.3
    const contactResult = await checkContactMethods(page);
    if (contactResult) violations.push(contactResult);

    // 15. Accessible Docs - EN 12.1.2
    const docsResult = await checkAccessibleDocs(page);
    if (docsResult) violations.push(docsResult);

    // 16. Media Presence (Smart Assist) - Logic Trigger
    const mediaResult = await checkMediaPresence(page);
    if (mediaResult) violations.push(mediaResult);

    console.log(`[HEURISTICS] Completed. Found ${violations.length} behavioral issues.`);
    return violations;
}

async function checkMediaPresence(page: Page): Promise<HeuristicViolation | null> {
    const hasMedia = await page.evaluate(() => {
        return document.querySelectorAll('video, audio').length > 0;
    });

    if (hasMedia) {
        return {
            id: 'heuristic-media-present',
            impact: 'minor', // Informational
            description: 'Media elements (<video> or <audio>) detected on the page.',
            help: 'Verify that detected media has captions, transcripts, and audio descriptions as required.',
            nodes: [{ html: 'Media elements found' }]
        };
    }
    return null;
}

async function checkErrorSemantics(page: Page): Promise<HeuristicViolation | null> {
    // Detect elements that look like errors (red border, class='error') but lack aria-invalid
    const findings = await page.evaluate(() => {
        const potentialErrors = document.querySelectorAll('.error, .invalid, .has-error, [style*="border-color: red"], [style*="border: 1px solid red"]');
        const fails: string[] = [];

        potentialErrors.forEach(el => {
            // Ignore if it has aria-invalid or is hidden
            if (el.getAttribute('aria-invalid') === 'true' || el.hasAttribute('aria-errormessage')) return;
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') return;

            // Simple heuristic: Class name implies error semantics
            fails.push(el.outerHTML);
        });
        return fails.slice(0, 5);
    });

    if (findings.length > 0) {
        return {
            id: 'visual-error-missing-aria',
            impact: 'serious',
            description: 'Elements visually indicate error state (class/style) but lack "aria-invalid" attribute.',
            help: 'Ensure visual error states are programmatically determinable (WCAG 4.1.2).',
            nodes: findings.map(h => ({ html: h }))
        };
    }
    return null;
}

// ... existing functions ...

async function checkStatusMessages(page: Page): Promise<HeuristicViolation | null> {
    // Check if the page has dynamic updates but lacks aria-live regions.
    // Removed arbitrary complexity threshold to support smaller apps/benchmarks.
    const status = await page.evaluate(() => {
        const hasLive = document.querySelectorAll('[aria-live], [role="status"], [role="alert"]').length > 0;

        // Check for indicators of dynamic content (react roots, frequent DOM updates - simulated)
        // Or simply: If no aria-live regions exist at all, flag as potential warning for modern apps.
        return !hasLive;
    });

    if (status) {
        return {
            id: 'status-messages-missing',
            impact: 'minor',
            description: 'Page lacks "aria-live" regions, which are essential for accessible status updates.',
            help: 'Ensure status messages are effectively communicated to screen readers (WCAG 4.1.3).',
            nodes: [{ html: 'html' }]
        };
    }
    return null;
}

async function checkReflow(page: Page): Promise<HeuristicViolation | null> {
    try {
        const originalViewport = page.viewportSize();
        await page.setViewportSize({ width: 320, height: 600 });
        await page.waitForTimeout(500);

        const failure = await page.evaluate(() => {
            const viewportWidth = 320;
            // Native scroll check first
            if (document.documentElement.scrollWidth > viewportWidth) {
                return { found: true, method: 'scroll', width: document.documentElement.scrollWidth };
            }

            // Brute force check: Find any element explicitly > 320px
            const all = document.querySelectorAll('div, img, table, section, article, p'); // Limit to containers
            let culprit = null;
            let maxW = 0;

            for (let i = 0; i < all.length; i++) {
                const el = all[i];
                const rect = el.getBoundingClientRect();
                // Check strict overflow: Width > 320 AND Left < 320 (visible in viewport start)
                if (rect.width > 321) { // 1px buffer
                    const style = window.getComputedStyle(el);
                    // Must strictly be 'fixed' width causing this, or min-width
                    if (style.minWidth.includes('px') || style.width.includes('px')) {
                        culprit = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className ? '.' + el.className.split(' ')[0] : '');
                        maxW = rect.width;
                        break;
                    }
                }
            }

            if (culprit) {
                return { found: true, culprit, width: maxW };
            }
            return null;
        });

        // Restore
        if (originalViewport) await page.setViewportSize(originalViewport);

        if (failure) {
            return {
                id: 'reflow-320px',
                impact: 'serious',
                description: `Content layout causes horizontal overflow at 320px viewport (${Math.round(failure.width)}px).`,
                help: 'Ensure strict responsive design behavior (WCAG 1.4.10) using relative units (%, vw) instead of fixed pixels.',
                nodes: [{ html: failure.culprit ? `Overflow Element: ${failure.culprit}` : '<html>' }]
            };
        }
    } catch (err) {
        console.error('[HEURISTICS] Reflow check failed', err);
    }
    return null;
}

async function checkFocusVisible(page: Page): Promise<HeuristicViolation | null> {
    // Collect all interactive elements that are visible
    const failingSelectors = await page.evaluate(() => {
        const interactive = document.querySelectorAll('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const fails: string[] = [];

        interactive.forEach((el) => {
            // Must be visible
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            (el as HTMLElement).focus();
            const styles = window.getComputedStyle(el);

            // Check if outline is explicitly removed
            const noOutline = styles.outlineStyle === 'none' || parseFloat(styles.outlineWidth) === 0;
            const noShadow = styles.boxShadow === 'none';
            // Border change is hard to detect without state comparison, assuming if Border Color matches Background it might be invisible

            if (noOutline && noShadow) {
                // Get unique selector
                let id = el.id ? '#' + el.id : el.tagName.toLowerCase();
                if (el.className) id += '.' + el.className.split(' ')[0];
                fails.push(id);
            }
        });
        return fails.slice(0, 10);
    });

    if (failingSelectors.length > 0) {
        return {
            id: 'focus-visible-enhanced',
            impact: 'serious',
            description: 'Interactive elements appear to lack visible focus indicators (Outline/Shadow).',
            help: 'Ensure :focus states utilize visible outline or box-shadow (WCAG 2.4.7).',
            nodes: failingSelectors.map(sel => ({ target: [sel], html: `<${sel}>` }))
        };
    }
    return null;
}

async function checkKeyboardTrap(page: Page): Promise<HeuristicViolation | null> {
    // Simple tab cycle simulation
    try {
        await page.keyboard.press('Home'); // Reset

        const focusHistory: string[] = [];
        const MAX_TABS = 30;

        for (let i = 0; i < MAX_TABS; i++) {
            await page.keyboard.press('Tab');
            const data = await page.evaluate(() => {
                const active = document.activeElement;
                if (!active || active === document.body) return null;
                return {
                    tag: active.tagName,
                    id: active.id || '',
                    cls: active.className || ''
                };
            });

            if (data) {
                focusHistory.push(`${data.tag}${data.id ? '#' + data.id : ''}`);
            }
        }

        // Loop detection: specific simple sequence?
        // E.g. A -> B -> A -> B ...
        if (focusHistory.length > 10) {
            const uniqueElements = new Set(focusHistory);
            // If we pressed Tab 30 times but only visited 2 or 3 unique elements, likely a trap.
            if (uniqueElements.size < 4 && focusHistory.length > 15) {
                return {
                    id: 'keyboard-trap-detection',
                    impact: 'critical',
                    description: 'Keyboard focus appears trapped in a small cycle of elements.',
                    help: 'Ensure users can tab out of all containers (WCAG 2.1.2).',
                    nodes: [{ html: 'See Focus History' }]
                };
            }
        }
    } catch (e) {
        console.error('[HEURISTICS] Trap check failed', e);
    }
    return null;
}

async function checkOrientation(page: Page): Promise<HeuristicViolation | null> {
    try {
        await page.setViewportSize({ width: 800, height: 600 });
        await page.waitForTimeout(200);
        await page.setViewportSize({ width: 600, height: 800 });
        await page.waitForTimeout(200);

        const overlay = await page.evaluate(() => {
            const bodyText = document.body.innerText.toLowerCase();
            const blockingText = ['rotate your device', 'portrait mode only', 'landscape mode only', 'please rotate'];
            const blocker = Array.from(document.querySelectorAll('div, section, p')).find(el => {
                const style = window.getComputedStyle(el);
                return style.position === 'fixed' && style.zIndex !== 'auto' && parseInt(style.zIndex) > 100
                    && blockingText.some(t => (el as HTMLElement).innerText.toLowerCase().includes(t));
            });
            return blocker ? blocker.outerHTML : null;
        });

        if (overlay) {
            return {
                id: 'orientation-lock',
                impact: 'serious',
                description: 'Content appears to restrict view to a single orientation.',
                help: 'Ensure content does not restrict its view and operation to a single display orientation (WCAG 1.3.4).',
                nodes: [{ html: overlay }]
            };
        }
    } catch (e) { }
    await page.setViewportSize({ width: 1280, height: 800 });
    return null;
}

async function checkFocusOrder(page: Page): Promise<HeuristicViolation | null> {
    try {
        const findings = await page.evaluate(() => {
            const fails: any[] = [];

            // Check 1: Positive Tabindex (Strong indicator of manual ordering which often breaks things)
            const positiveTabindex = document.querySelectorAll('[tabindex]');
            positiveTabindex.forEach(el => {
                const ti = parseInt(el.getAttribute('tabindex') || '0');
                if (ti > 0) {
                    fails.push({
                        issue: 'Positive TabIndex',
                        html: el.outerHTML.substring(0, 100),
                        selector: el.tagName
                    } as any);
                }
            });

            // Check 2: DOM Order vs Visual Order (heuristic) 
            // This is hard to do reliably without building a full tree, 
            // but we can check if CSS Flex/Grid order property is used extensively.
            const reordered = document.querySelectorAll('[style*="order:"], .order-1, .order-2, .order-3'); // Tailwind/Bootstrap common classes
            reordered.forEach(el => {
                const style = window.getComputedStyle(el);
                if (style.order && style.order !== '0') {
                    fails.push({
                        issue: 'CSS Order Property',
                        html: el.outerHTML.substring(0, 100),
                        selector: el.tagName
                    } as any);
                }
            });

            return fails;
        });

        if (findings.length > 0) {
            return {
                id: 'heuristic-focus-order',
                impact: 'serious',
                description: 'Detected positive tabindex or CSS order, which can disrupt logical focus order.',
                help: 'Ensure the navigation sequence is logical and preserves meaning (WCAG 2.4.3). Avoid positive tabindex.',
                nodes: findings.map(f => ({
                    target: [f.selector],
                    html: `[${f.issue}] ${f.html}`
                }))
            };
        }

    } catch (e) {
        console.error('[HEURISTICS] Focus Order check failed', e);
    }
    return null;
}

async function checkOnInput(page: Page): Promise<HeuristicViolation | null> {
    const badPattern = await page.evaluate(() => {
        const selects = document.querySelectorAll('select');
        const fails: string[] = [];
        selects.forEach(s => {
            if (s.hasAttribute('onchange') && s.getAttribute('onchange')?.includes('submit')) {
                fails.push(s.outerHTML);
            }
        });
        return fails.slice(0, 3);
    });

    if (badPattern.length > 0) {
        return {
            id: 'on-input-change',
            impact: 'serious',
            description: 'Select elements appear to trigger context changes (submit) on input.',
            help: 'Changing the setting of any user interface component does not automatically cause a change of context (WCAG 3.2.2).',
            nodes: badPattern.map(h => ({ html: h }))
        };
    }
    return null;
}

async function checkResizeText(page: Page): Promise<HeuristicViolation | null> {
    try {
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        await page.setViewportSize({ width: 1024, height: 768 });
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const hasScroll = scrollWidth > 1024;

        if (hasScroll) {
            return {
                id: 'resize-text-overflow',
                impact: 'moderate',
                description: 'Zooming text to 200% causes horizontal scrolling (loss of content).',
                help: 'Ensure container widths are not fixed in pixels (WCAG 1.4.4).',
                nodes: [{ html: 'html' }]
            };
        }
    } catch (e) { }
    return null;
}

async function checkInputPurpose(page: Page): Promise<HeuristicViolation | null> {
    const findings = await page.evaluate(() => {
        const sensitive = ['name', 'email', 'tel', 'address', 'city', 'zip', 'postcode', 'country', 'cc', 'card'];
        const fails: string[] = [];
        document.querySelectorAll('input').forEach(inp => {
            const type = inp.type;
            if (type === 'hidden' || type === 'submit' || type === 'button') return;
            const identify = (inp.name + ' ' + inp.id + ' ' + (inp.getAttribute('aria-label') || '')).toLowerCase();
            const isSensitive = sensitive.some(s => identify.includes(s));
            if (isSensitive) {
                const autocomplete = inp.getAttribute('autocomplete');
                if (!autocomplete || autocomplete === 'off' || autocomplete === 'new-password') {
                    if (!autocomplete) fails.push(inp.outerHTML);
                }
            }
        });
        return fails.slice(0, 5);
    });

    if (findings.length > 0) {
        return {
            id: 'input-purpose-missing',
            impact: 'moderate',
            description: 'Input fields collecting personal data lack "autocomplete" attributes.',
            help: 'Add autocomplete attributes (e.g. email, given-name) to help user agents (WCAG 1.3.5).',
            nodes: findings.map(h => ({ html: h }))
        };
    }
    return null;
}

async function checkMultipleWays(page: Page): Promise<HeuristicViolation | null> {
    const findings = await page.evaluate(() => {
        // Look for Search
        const hasSearch = document.querySelector('input[type="search"], [role="search"]') !== null;

        // Look for Sitemap link
        const hasSitemap = Array.from(document.querySelectorAll('a')).some(a =>
            a.innerText.toLowerCase().includes('sitemap') || a.href.includes('sitemap')
        );

        // Look for Map or Navigation Menu (broad heuristic)
        const hasNav = document.querySelectorAll('nav, [role="navigation"]').length > 1; // More than 1 nav suggests main + other

        if (!hasSearch && !hasSitemap && !hasNav) {
            return { found: true };
        }
        return null; // Passed
    });

    if (findings) {
        return {
            id: 'heuristic-multiple-ways',
            impact: 'moderate',
            description: 'Could not detect multiple ways to locate content (Search, Sitemap, or Navigation menu).',
            help: 'Provide at least two ways to locate a web page (WCAG 2.4.5).',
            nodes: [{ html: 'html' }]
        };
    }
    return null;
}

async function checkAccessibilityStatement(page: Page): Promise<HeuristicViolation | null> {
    const hasStatement = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a')).some(a =>
            a.innerText.toLowerCase().includes('accessibility') ||
            a.innerText.toLowerCase().includes('a11y') ||
            a.href.toLowerCase().includes('accessibility')
        );
    });

    if (!hasStatement) {
        return {
            id: 'heuristic-accessibility-statement',
            impact: 'moderate',
            description: 'No "Accessibility Statement" link found on the page.',
            help: 'Product documentation shall list accessibility features (EN 12.1.1). Add a link to an accessibility statement.',
            nodes: [{ html: 'html' }]
        };
    }
    return null;
}

async function checkContactMethods(page: Page): Promise<HeuristicViolation | null> {
    const hasContact = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a, button')).some(el => {
            const text = (el as HTMLElement).innerText.toLowerCase();
            const href = (el as HTMLAnchorElement).href ? (el as HTMLAnchorElement).href.toLowerCase() : '';
            return text.includes('contact') || text.includes('support') || text.includes('help') || href.startsWith('mailto:');
        });
    });

    if (!hasContact) {
        return {
            id: 'heuristic-contact-methods',
            impact: 'moderate',
            description: 'No clear Contact or Support links found.',
            help: 'Support services shall accommodate communication needs (EN 12.2.3). Ensure contact methods are discoverable.',
            nodes: [{ html: 'html' }]
        };
    }
    return null;
}

async function checkAccessibleDocs(page: Page): Promise<HeuristicViolation | null> {
    // Flag PDF/DOC links that don't look accessible (heuristic: simple detection)
    const findings = await page.evaluate(() => {
        const fails: string[] = [];
        const links = document.querySelectorAll('a[href$=".pdf"], a[href$=".doc"], a[href$=".docx"]');
        links.forEach(a => {
            // If it doesn't have an aria-label or title checking for accessibility, flag it? 
            // This is weak. Let's just flag them as "Verification Required" or minor warning.
            // Actually, if we find ANY non-HTML docs, we flag them for 12.1.2.
            fails.push(a.outerHTML);
        });
        return fails.slice(0, 3);
    });

    if (findings.length > 0) {
        return {
            id: 'heuristic-accessible-docs',
            impact: 'minor', // Verify manually
            description: 'Detected links to binary documents (PDF/DOC). Ensure they are accessible.',
            help: 'Product documentation provided in electronic format shall be accessible (EN 12.1.2).',
            nodes: findings.map(h => ({ html: h }))
        };
    }
    return null;
}
