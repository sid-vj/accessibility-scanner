
import { Page } from 'playwright';
import { getGeminiModel, generateWithRetry, sleep } from '@/lib/ai-client';

export interface SemanticViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    nodes: any[];
}

// Use a fast model for batch analysis
// Use the fastest available model for real-time checks
const MODEL_NAME = 'gemini-1.5-flash-8b';

// Strict timeout to prevent Vercel function timeouts (max 10s on free tier)
const AI_TIMEOUT_MS = 8000;

// Delay between retries on failure (rate limit protection)
const INTER_BATCH_DELAY_MS = 1000;

/**
 * Batched AI semantic checks - reduces 5 API calls to 1 or 2 max.
 * Wrapped in strict timeout to prevent hanging the scan.
 */
export async function runSemanticChecks(page: Page): Promise<SemanticViolation[]> {
    console.log('[SEMANTIC_AI] Starting Batched AI Semantic Analysis...');

    try {
        // Step 1: Collect ALL data from the page in one pass
        const pageData = await collectPageData(page);

        if (!pageData.hasData) {
            console.log('[SEMANTIC_AI] No relevant data to analyze.');
            return [];
        }

        // Step 2: Send a single batched prompt to Gemini with STRICT TIMEOUT
        // On Vercel free tier, functions timeout at 10s. We MUST return before that.
        const violations = await Promise.race([
            runBatchedAnalysis(pageData),
            new Promise<SemanticViolation[]>((resolve) =>
                setTimeout(() => {
                    console.warn('[SEMANTIC_AI] Timeout reached (8s). Skipping AI checks to preserve scan integrity.');
                    resolve([]);
                }, AI_TIMEOUT_MS)
            )
        ]);

        console.log(`[SEMANTIC_AI] Completed. Found ${violations.length} types of semantic issues.`);
        return violations;

    } catch (error) {
        console.error('[SEMANTIC_AI] Batched analysis failed:', error);
        return [];
    }
}

interface PageData {
    hasData: boolean;
    links: { selector: string; text: string; context: string; href: string }[];
    headings: { id: string; text: string; content: string }[];
    errorMessages: string[];
    textBlocks: { selector: string; text: string }[];
    sensoryText: { selector: string; text: string }[];
}

/**
 * Collect all relevant data from the page in a single evaluation pass.
 */
async function collectPageData(page: Page): Promise<PageData> {
    console.log('[SEMANTIC_AI] Collecting page data...');

    const data = await page.evaluate(() => {
        const result = {
            links: [] as any[],
            headings: [] as any[],
            errorMessages: [] as any[],
            textBlocks: [] as any[],
            sensoryText: [] as any[],
        };

        // 1. Collect suspicious generic links (limit 30)
        const genericTerms = ['click here', 'read more', 'more', 'details', 'info', 'here', 'link'];
        document.querySelectorAll('a').forEach((a, i) => {
            const text = (a.innerText || '').trim();
            if (text.length < 20 && genericTerms.some(t => text.toLowerCase().includes(t))) {
                const parent = a.parentElement?.innerText || '';
                const context = parent.substring(0, 100).replace(/\s+/g, ' ');
                result.links.push({
                    selector: `a[${i}]`,
                    text,
                    context,
                    href: a.href
                });
            }
        });
        result.links = result.links.slice(0, 30);

        // 2. Collect headings (limit 15)
        document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
            const text = ((h as HTMLElement).innerText || '').trim();
            let next = h.nextElementSibling;
            let content = '';
            while (next && content.length < 80) {
                content += (next as HTMLElement).innerText || '';
                next = next.nextElementSibling;
            }
            if (text) {
                let id = h.tagName.toLowerCase();
                if (h.id) id += `#${h.id}`;
                result.headings.push({ id, text, content: content.substring(0, 80) });
            }
        });
        result.headings = result.headings.slice(0, 15);

        // 3. Collect existing error messages (if visible)
        const errorCandidates = document.querySelectorAll('[role="alert"], .error, .invalid, [aria-invalid="true"]');
        errorCandidates.forEach(el => {
            const txt = (el as HTMLElement).innerText;
            if (txt && txt.length > 5 && txt.length < 100) {
                result.errorMessages.push(txt.trim());
            }
        });
        result.errorMessages = result.errorMessages.slice(0, 10);

        // 4. Collect text blocks for language analysis (limit 10)
        const seenText = new Set<string>();
        document.querySelectorAll('p, blockquote').forEach((el, i) => {
            if (el.getAttribute('lang')) return;
            const text = (el as HTMLElement).innerText || '';
            if (text.length < 15 || text.length > 200) return;
            if (seenText.has(text)) return;
            seenText.add(text);

            let selector = el.tagName.toLowerCase();
            if (el.id) selector += `#${el.id}`;
            result.textBlocks.push({ selector: `${selector}[${i}]`, text });
        });
        result.textBlocks = result.textBlocks.slice(0, 10);

        // 5. Collect text with sensory keywords (limit 10)
        const sensoryWords = ['click the', 'see the', 'on the right', 'on the left', 'green', 'red', 'blue', 'round', 'square', 'bottom of'];
        document.querySelectorAll('p, li, span').forEach((el, i) => {
            const text = (el as HTMLElement).innerText || '';
            if (text.length < 10 || text.length > 120) return;
            if (sensoryWords.some(w => text.toLowerCase().includes(w))) {
                let selector = el.tagName.toLowerCase();
                result.sensoryText.push({ selector: `${selector}[${i}]`, text });
            }
        });
        result.sensoryText = result.sensoryText.slice(0, 10);

        return result;
    });

    const hasData = data.links.length > 0 ||
        data.headings.length > 0 ||
        data.errorMessages.length > 0 ||
        data.textBlocks.length > 0 ||
        data.sensoryText.length > 0;

    console.log(`[SEMANTIC_AI] Collected: ${data.links.length} links, ${data.headings.length} headings, ${data.errorMessages.length} errors, ${data.textBlocks.length} text blocks, ${data.sensoryText.length} sensory texts`);

    return { hasData, ...data };
}

/**
 * Run a single batched AI analysis on all collected data.
 */
async function runBatchedAnalysis(data: PageData): Promise<SemanticViolation[]> {
    const violations: SemanticViolation[] = [];

    // Build a comprehensive prompt
    const prompt = buildBatchedPrompt(data);

    console.log('[SEMANTIC_AI] Sending batched analysis request...');

    // Add delay before API call to help with rate limiting
    await sleep(INTER_BATCH_DELAY_MS);

    try {
        const model = getGeminiModel(MODEL_NAME);

        const schema = {
            type: "OBJECT" as any,
            properties: {
                linkFailures: { type: "ARRAY" as any, items: { type: "STRING" as any } },
                headingFailures: { type: "ARRAY" as any, items: { type: "STRING" as any } },
                errorMessageFailures: { type: "ARRAY" as any, items: { type: "STRING" as any } },
                foreignLanguageBlocks: { type: "ARRAY" as any, items: { type: "STRING" as any } },
                sensoryFailures: { type: "ARRAY" as any, items: { type: "STRING" as any } },
            }
        };

        const result = await generateWithRetry(model, prompt, schema, 4, 3000, true); // 4 retries, 3s base delay
        const response = JSON.parse(result.response.text());

        // Process link failures (WCAG 2.4.4)
        if (response.linkFailures?.length > 0) {
            violations.push({
                id: 'ai-link-purpose',
                impact: 'serious',
                description: 'Link text is generic and context is insufficient (AI Verified).',
                help: 'Ensure link intent is clear from the text or immediate context (WCAG 2.4.4).',
                nodes: response.linkFailures.map((f: string) => ({ target: [f], html: `<a>${f}</a>` }))
            });
        }

        // Process heading failures (WCAG 2.4.6)
        if (response.headingFailures?.length > 0) {
            violations.push({
                id: 'ai-heading-descriptive',
                impact: 'moderate',
                description: 'Heading label does not describe its content (AI Verified).',
                help: 'Headings must describe the topic or purpose of the content below (WCAG 2.4.6).',
                nodes: response.headingFailures.map((f: string) => ({ target: [f], html: `<h>${f}</h>` }))
            });
        }

        // Process error message failures (WCAG 3.3.3)
        if (response.errorMessageFailures?.length > 0) {
            violations.push({
                id: 'ai-error-suggestion',
                impact: 'moderate',
                description: 'Error messages do not provide suggestions for correction (AI Verified).',
                help: 'Ensure error messages explain how to correct the input (WCAG 3.3.3).',
                nodes: response.errorMessageFailures.map((f: string) => ({ html: `Error: "${f}"` }))
            });
        }

        // Process foreign language blocks (WCAG 3.1.2)
        if (response.foreignLanguageBlocks?.length > 0) {
            violations.push({
                id: 'ai-language-of-parts',
                impact: 'serious',
                description: 'Content appears to be in a foreign language but lacks the "lang" attribute (AI Verified).',
                help: 'Programmatically determine the language of all content (WCAG 3.1.2). Add lang="xx" to these elements.',
                nodes: response.foreignLanguageBlocks.map((f: string) => ({ target: [f], html: `<element>${f}</element>` }))
            });
        }

        // Process sensory characteristic failures (WCAG 1.3.3)
        if (response.sensoryFailures?.length > 0) {
            violations.push({
                id: 'ai-sensory-characteristics',
                impact: 'moderate',
                description: 'Instructions rely solely on sensory characteristics (color, shape, location).',
                help: 'Ensure instructions do not rely solely on sensory characteristics (WCAG 1.3.3). Include text labels.',
                nodes: response.sensoryFailures.map((f: string) => ({ target: [f], html: `<element>${f}</element>` }))
            });
        }

        console.log('[SEMANTIC_AI] Batched analysis completed successfully.');

    } catch (error: any) {
        console.error('[SEMANTIC_AI] Batched analysis failed after retries:', error.message);
        // Return empty rather than crashing the entire scan
    }

    return violations;
}

/**
 * Build a comprehensive prompt for batched analysis.
 */
function buildBatchedPrompt(data: PageData): string {
    let prompt = `You are an accessibility expert. Analyze the following page data for WCAG compliance issues.

For each category, identify ONLY the items that FAIL accessibility requirements. Return empty arrays for categories with no failures.

=== ANALYSIS CATEGORIES ===

`;

    // Section 1: Links
    if (data.links.length > 0) {
        prompt += `## 1. LINK PURPOSE (WCAG 2.4.4)
Analyze these links. FAIL if the link text is generic (like "click here", "read more") AND the context doesn't clarify the destination.

Links:
${JSON.stringify(data.links, null, 2)}

Return failing link selectors in "linkFailures".

`;
    } else {
        prompt += `## 1. LINK PURPOSE - No data, return empty linkFailures.\n\n`;
    }

    // Section 2: Headings
    if (data.headings.length > 0) {
        prompt += `## 2. DESCRIPTIVE HEADINGS (WCAG 2.4.6)
Analyze these headings. FAIL if the heading text doesn't describe the content that follows.

Headings:
${JSON.stringify(data.headings, null, 2)}

Return failing heading IDs in "headingFailures".

`;
    } else {
        prompt += `## 2. DESCRIPTIVE HEADINGS - No data, return empty headingFailures.\n\n`;
    }

    // Section 3: Error Messages
    if (data.errorMessages.length > 0) {
        prompt += `## 3. ERROR SUGGESTIONS (WCAG 3.3.3)
Analyze these error messages. FAIL if the message doesn't explain HOW to fix the error.
- "Invalid input" -> FAIL (no suggestion)
- "Enter a valid email address" -> PASS (explains format)

Error Messages:
${JSON.stringify(data.errorMessages, null, 2)}

Return failing messages in "errorMessageFailures".

`;
    } else {
        prompt += `## 3. ERROR SUGGESTIONS - No data, return empty errorMessageFailures.\n\n`;
    }

    // Section 4: Language of Parts
    if (data.textBlocks.length > 0) {
        prompt += `## 4. LANGUAGE OF PARTS (WCAG 3.1.2)
The page is in English. Identify text blocks that are ENTIRELY in a different language and lack a lang attribute.
Ignore: proper nouns, common loan words, code snippets.

Text Blocks:
${JSON.stringify(data.textBlocks, null, 2)}

Return selectors of foreign language blocks in "foreignLanguageBlocks".

`;
    } else {
        prompt += `## 4. LANGUAGE OF PARTS - No data, return empty foreignLanguageBlocks.\n\n`;
    }

    // Section 5: Sensory Characteristics
    if (data.sensoryText.length > 0) {
        prompt += `## 5. SENSORY CHARACTERISTICS (WCAG 1.3.3)
Identify instructions that rely SOLELY on sensory characteristics (color, shape, location) without text labels.
- "Click the green button" -> FAIL (color only)
- "Click the green Submit button" -> PASS (color + label)

Sensory Text:
${JSON.stringify(data.sensoryText, null, 2)}

Return failing selectors in "sensoryFailures".

`;
    } else {
        prompt += `## 5. SENSORY CHARACTERISTICS - No data, return empty sensoryFailures.\n\n`;
    }

    prompt += `=== RESPONSE FORMAT ===
Return a JSON object with these arrays (use empty arrays for categories with no failures):
{
  "linkFailures": [],
  "headingFailures": [],
  "errorMessageFailures": [],
  "foreignLanguageBlocks": [],
  "sensoryFailures": []
}`;

    return prompt;
}
