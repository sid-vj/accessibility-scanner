
import { Page } from 'playwright';
import { getGeminiModel, generateWithRetry } from '@/lib/ai-client';

export interface SemanticViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    nodes: any[];
}

// Reuse concise model for faster checks
const MODEL_NAME = 'gemini-1.5-flash';

/**
 * Batches items for AI analysis to reduce API calls.
 */
export async function runSemanticChecks(page: Page): Promise<SemanticViolation[]> {
    const violations: SemanticViolation[] = [];
    console.log('[SEMANTIC_AI] Starting AI Semantic Analysis...');

    // 1. Link Purpose Analysis (9.2.4.4)
    const linkViolations = await analyzeLinkPurpose(page);
    if (linkViolations) violations.push(linkViolations);

    // 2. Headings Analysis (9.2.4.6) 
    const headingViolations = await analyzeHeadings(page);
    if (headingViolations) violations.push(headingViolations);

    // 3. Error Suggestion Analysis (9.3.3.3)
    const errorViolations = await analyzeErrorSuggestions(page);
    if (errorViolations) violations.push(errorViolations);

    // 4. Language of Parts (9.3.1.2)
    const langViolations = await analyzeLanguageOfParts(page);
    if (langViolations) violations.push(langViolations);

    // 5. Sensory Characteristics (9.1.3.3)
    const sensoryViolations = await analyzeSensoryCharacteristics(page);
    if (sensoryViolations) violations.push(sensoryViolations);

    console.log(`[SEMANTIC_AI] Completed. Found ${violations.length} types of semantic issues.`);
    return violations;
}

async function analyzeLinkPurpose(page: Page): Promise<SemanticViolation | null> {
    try {
        // Collect "suspicious" generic links
        const rawLinks = await page.evaluate(() => {
            const output: any[] = [];
            document.querySelectorAll('a').forEach((a, i) => {
                const text = (a.innerText || '').trim();
                const genericTerms = ['click here', 'read more', 'more', 'details', 'info', 'here', 'link'];

                if (text.length < 20 && genericTerms.some(t => text.toLowerCase().includes(t))) {
                    // Get context (parent block text)
                    const parent = a.parentElement?.innerText || '';
                    // Limit parent text to avoid massive tokens (Strict limit for cost)
                    const context = parent.substring(0, 150).replace(/\s+/g, ' ');

                    // Unique selector
                    const selector = `a:nth-of-type(${i + 1})`; // Approximate

                    output.push({ selector, text, context, href: a.href });
                }
            });
            return output.slice(0, 50); // Cap to 50 links
        });

        if (rawLinks.length === 0) return null;

        const model = getGeminiModel(MODEL_NAME);
        const prompt = `Analyze these links for Accessibility (WCAG 2.4.4 Link Purpose).
        For each link, does the provided "Context" make the "Link Text" clear?
        If generic text like "Read More" is used without nearby context explaining WHAT to read, mark as FALSE.
        
        Links:
        ${JSON.stringify(rawLinks, null, 2)}
        
        Return JSON Object: { "failures": [ "selector_1", "selector_2" ] } only for failing links.`;

        const result = await generateWithRetry(model, prompt, {
            type: "OBJECT" as any,
            properties: { failures: { type: "ARRAY" as any, items: { type: "STRING" as any } } }
        });

        const data = JSON.parse(result.response.text());

        if (data.failures && data.failures.length > 0) {
            return {
                id: 'ai-link-purpose',
                impact: 'serious',
                description: 'Link text is generic and context is insufficient (AI Verified).',
                help: 'Ensure link intent is clear from the text or immediate context (WCAG 2.4.4).',
                nodes: data.failures.map((f: string) => ({ target: [f], html: `<a>${f}</a>` }))
            };
        }

    } catch (e) {
        console.error('[SEMANTIC_AI] Link Purpose check failed', e);
    }
    return null;
}

async function analyzeHeadings(page: Page): Promise<SemanticViolation | null> {
    try {
        // Collect headings and their immediate following content
        const headings = await page.evaluate(() => {
            const data: any[] = [];
            document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
                const text = ((h as HTMLElement).innerText || '').trim();
                // Get next sibling text roughly
                let next = h.nextElementSibling;
                let content = '';
                while (next && content.length < 100) {
                    content += (next as HTMLElement).innerText || '';
                    next = next.nextElementSibling;
                }

                if (text) {
                    // Unique ID
                    let id = h.tagName.toLowerCase();
                    if (h.id) id += `#${h.id}`;
                    else if (h.className) id += `.${h.className.split(' ')[0]}`;

                    data.push({ id, text, content: content.substring(0, 100) });
                }
            });
            return data.slice(0, 20); // Analyze top 20 headings
        });

        if (headings.length === 0) return null;

        const model = getGeminiModel(MODEL_NAME);
        const prompt = `Analyze these headings for Accessibility (WCAG 2.4.6).
        Does the Heading Text accurately describe the Content snippet?
        If a heading is "Untitled" or unrelated, fail it.
        
        Headings:
        ${JSON.stringify(headings, null, 2)}
        
        Return JSON Object: { "failures": [ "id_1" ] }`;

        const result = await generateWithRetry(model, prompt, {
            type: "OBJECT" as any,
            properties: { failures: { type: "ARRAY" as any, items: { type: "STRING" as any } } }
        });

        const data = JSON.parse(result.response.text());

        if (data.failures && data.failures.length > 0) {
            return {
                id: 'ai-heading-descriptive',
                impact: 'moderate',
                description: 'Heading label does not appear to describe its content (AI Verified).',
                help: 'Headings must describe the topic or purpose of the content below (WCAG 2.4.6).',
                nodes: data.failures.map((f: string) => ({ target: [f], html: `<h>${f}</h>` }))
            };
        }
    } catch (e) {
        console.error('[SEMANTIC_AI] Heading check failed', e);
    }
    return null;
}

async function analyzeErrorSuggestions(page: Page): Promise<SemanticViolation | null> {
    try {
        const formHandle = await page.$('form');
        if (!formHandle) return null;

        console.log('[SEMANTIC_AI] Testing form validation...');

        const errors = await page.evaluate(async () => {
            const submitBtn = document.querySelector('button[type="submit"], input[type="submit"]');
            if (!submitBtn) return null;

            // Click it
            (submitBtn as HTMLElement).click();

            await new Promise(r => setTimeout(r, 500));

            const candidates = document.querySelectorAll('[role="alert"], .error, .invalid, [aria-invalid="true"]');
            const msgs: string[] = [];
            candidates.forEach(el => {
                if ((el as HTMLElement).innerText && (el as HTMLElement).innerText.length > 5) {
                    msgs.push((el as HTMLElement).innerText.substring(0, 100));
                }
            });
            return msgs.length > 0 ? msgs : null;
        });

        if (!errors || errors.length === 0) return null;

        const model = getGeminiModel(MODEL_NAME);
        const prompt = `Analyze these form error messages for Accessibility (WCAG 3.3.3 Error Suggestion).
        Does the error message describe HOW to fix the error?
        
        Examples:
        - "Invalid input" -> FAIL (No suggestion)
        - "Field is required" -> PASS (Suggestion is to fill it)
        - "Enter a valid email address" -> PASS (Suggestion implies format)
        - "Error 500" -> FAIL
        
        Messages:
        ${JSON.stringify(errors, null, 2)}
        
        Return JSON Object: { "failures": [ "message text" ] }`;

        const result = await generateWithRetry(model, prompt, {
            type: "OBJECT" as any,
            properties: { failures: { type: "ARRAY" as any, items: { type: "STRING" as any } } }
        });

        const data = JSON.parse(result.response.text());

        if (data.failures && data.failures.length > 0) {
            return {
                id: 'ai-error-suggestion',
                impact: 'moderate',
                description: 'Error messages do not provide suggestions for correction (AI Verified).',
                help: 'Ensure error messages explain how to correct the input (WCAG 3.3.3).',
                nodes: data.failures.map((f: string) => ({ html: `Error: "${f}"` }))
            };
        }

    } catch (e) {
        console.error('[SEMANTIC_AI] Error Suggestion check failed', e);
    }
    return null;
}

async function analyzeLanguageOfParts(page: Page): Promise<SemanticViolation | null> {
    try {
        // Collect text nodes that DO NOT have a lang attribute but might contain foreign text
        // We look for block level elements or generic containers
        const textBlocks = await page.evaluate(() => {
            const data: any[] = [];
            const candidates = document.querySelectorAll('p, div, span, li, blockquote');

            candidates.forEach((el, i) => {
                // Skip if it has a lang attribute or is very short
                if (el.getAttribute('lang')) return;
                const text = (el as HTMLElement).innerText || '';
                if (text.length < 10 || text.length > 300) return; // Ignore very short/long

                // heuristic: skip if duplicate (common on navs)
                if (data.some(d => d.text === text)) return;

                // Unique ID
                let selector = el.tagName.toLowerCase();
                if (el.id) selector += `#${el.id}`;
                else if (el.className) selector += `.${el.className.split(' ')[0]}`;
                selector += `(${i})`; // Index to ensure uniqueness

                data.push({ selector, text });
            });
            return data.slice(0, 15); // Sample 15 blocks
        });

        if (textBlocks.length === 0) return null;

        const model = getGeminiModel(MODEL_NAME);
        const prompt = `Analyze these text blocks for Accessibility (WCAG 3.1.2 Language of Parts).
        The page language is English. Identify blocks that are entirely or mostly in a DIFFERENT language (e.g. Spanish, French, German) but lack a "lang" attribute.
        Ignore:
        - Proper nouns (names, places)
        - Common loan words (e.g. "carte blanche", "taco")
        - Gibberish or code snippets
        
        Text Blocks:
        ${JSON.stringify(textBlocks, null, 2)}
        
        Return JSON Object: { "failures": [ "selector_1" ] } using the provided selector for blocks that are DEFINITELY foreign language.`;

        const result = await generateWithRetry(model, prompt, {
            type: "OBJECT" as any,
            properties: { failures: { type: "ARRAY" as any, items: { type: "STRING" as any } } }
        });

        const data = JSON.parse(result.response.text());

        if (data.failures && data.failures.length > 0) {
            return {
                id: 'ai-language-of-parts',
                impact: 'serious',
                description: 'Content appears to be in a foreign language but lacks the "lang" attribute (AI Verified).',
                help: 'Programmatically determine the language of all content (WCAG 3.1.2). Add lang="xx" to these elements.',
                nodes: data.failures.map((f: string) => ({ target: [f], html: `<element>${f}</element>` }))
            };
        }

    } catch (e) {
        console.error('[SEMANTIC_AI] Language of Parts check failed', e);
    }
    return null;
}

async function analyzeSensoryCharacteristics(page: Page): Promise<SemanticViolation | null> {
    try {
        const sensoryText = await page.evaluate(() => {
            const data: any[] = [];
            document.querySelectorAll('p, li, span, div').forEach((el, i) => {
                const text = (el as HTMLElement).innerText || '';
                if (text.length < 10 || text.length > 150) return;

                // lightweight pre-filter
                const sensoryWords = ['click the', 'see the', 'on the right', 'on the left', 'green', 'red', 'blue', 'round', 'square', 'bottom of'];
                if (sensoryWords.some(w => text.toLowerCase().includes(w))) {
                    let selector = el.tagName.toLowerCase();
                    if (el.className) selector += `.${el.className.split(' ')[0]}`;
                    selector += `(${i})`;
                    data.push({ selector, text });
                }
            });
            return data.slice(0, 15);
        });

        if (sensoryText.length === 0) return null;

        const model = getGeminiModel(MODEL_NAME);
        const prompt = `Analyze these text snippets for Accessibility (WCAG 1.3.3 Sensory Characteristics).
        Identify instructions that rely SOLELY on sensory characteristics (shape, size, visual location, orientation, sound) to be understood.
        
        Examples of FAIL:
        - "Click the green button" (Color only)
        - "Use the menu on the right" (Location only)
        - "Press the round key" (Shape only)
        
        Examples of PASS:
        - "Click the green Submit button" (Color + Label)
        - "See the diagram below (Figure 1)" (Location + Label)
        
        Snippets:
        ${JSON.stringify(sensoryText, null, 2)}
        
        Return JSON Object: { "failures": [ "selector" ] }`;

        const result = await generateWithRetry(model, prompt, {
            type: "OBJECT" as any,
            properties: { failures: { type: "ARRAY" as any, items: { type: "STRING" as any } } }
        });

        const data = JSON.parse(result.response.text());

        if (data.failures && data.failures.length > 0) {
            return {
                id: 'ai-sensory-characteristics',
                impact: 'moderate',
                description: 'Instructions appear to rely solely on sensory characteristics (color, shape, location).',
                help: 'Ensure instructions do not rely solely on sensory characteristics (WCAG 1.3.3). Include text labels.',
                nodes: data.failures.map((f: string) => ({ target: [f], html: `<element>${f}</element>` }))
            };
        }

    } catch (e) {
        console.error('[SEMANTIC_AI] Sensory Characteristics check failed', e);
    }
    return null;
}
