
import * as cheerio from 'cheerio';

interface HarvestedImage {
    type: 'image';
    html: string;
    alt: string | null;
    src?: string;
}

interface HarvestedLink {
    type: 'link';
    html: string;
    text: string;
    href: string | null;
    context: string; // Text around the link
}

interface HarvestedHeading {
    type: 'heading';
    level: number;
    text: string;
}

interface HarvestedForm {
    type: 'form-control';
    label: string | null;
    inputType: string | null;
    html: string;
}

export interface HarvestedInteractive {
    type: 'interactive';
    tagName: string;
    html: string;
    classes: string;
}

export interface HarvestedLogic {
    type: 'logic';
    snippet: string;
    category: 'timing' | 'shortcut' | 'status' | 'handler';
}

export interface HarvestedText {
    type: 'text';
    content: string;
    element: string;
}

export interface HarvestedContent {
    images: HarvestedImage[];
    links: HarvestedLink[];
    headings: HarvestedHeading[];
    forms: HarvestedForm[];
    interactives: HarvestedInteractive[];
    logic: HarvestedLogic[];
    texts: HarvestedText[];
    title: string | null;
    lang: string | null;
}

/**
 * Extracts semantic elements from HTML for AI analysis
 */
export function harvestContent(html: string): HarvestedContent {
    const $ = cheerio.load(html);

    // 1. Images
    const images: HarvestedImage[] = [];
    $('img, svg[role="img"]').each((_, el) => {
        images.push({
            type: 'image',
            html: $.html(el).slice(0, 150),
            alt: $(el).attr('alt') || $(el).attr('aria-label') || null,
            src: $(el).attr('src')
        });
    });

    // 2. Links
    const links: HarvestedLink[] = [];
    $('a').each((_, el) => {
        const parentText = $(el).parent().text().replace(/\s+/g, ' ').trim().slice(0, 100);
        links.push({
            type: 'link',
            html: $.html(el).slice(0, 150),
            text: $(el).text().trim(),
            href: $(el).attr('href') || null,
            context: parentText
        });
    });

    // 3. Headings
    const headings: HarvestedHeading[] = [];
    $('h1, h2, h3, h4, h5, h6').each((_, el) => {
        const level = parseInt(el.tagName.replace('h', ''));
        headings.push({
            type: 'heading',
            level,
            text: $(el).text().trim()
        });
    });

    // 4. Form Controls
    const forms: HarvestedForm[] = [];
    $('input, select, textarea').each((_, el) => {
        const id = $(el).attr('id');
        let label = $(el).attr('aria-label') || null;

        // Find explicit label
        if (id && !label) {
            const labelEl = $(`label[for="${id}"]`);
            if (labelEl.length) label = labelEl.text().trim();
        }

        // Find implicit label
        if (!label) {
            const parentLabel = $(el).closest('label');
            if (parentLabel.length) label = parentLabel.text().replace($(el).text(), '').trim();
        }

        forms.push({
            type: 'form-control',
            html: $.html(el).slice(0, 100),
            inputType: $(el).attr('type') || el.tagName,
            label
        });
    });

    // 5. Interactives (For Target Size / CSS Analysis)
    const interactives: HarvestedInteractive[] = [];
    $('button, a, [role="button"], input[type="submit"], input[type="button"]').each((_, el) => {
        interactives.push({
            type: 'interactive',
            tagName: el.tagName,
            html: $.html(el).slice(0, 150),
            classes: $(el).attr('class') || $(el).attr('className') || ''
        });
    });

    // 6. Logic Snippets (Regex-based from raw source)
    const logic: HarvestedLogic[] = [];

    // Timing (setTimeout/setInterval)
    const timingMatches = html.matchAll(/(setTimeout|setInterval)\s*\(([\s\S]*?)\)/g);
    for (const match of timingMatches) {
        logic.push({ type: 'logic', snippet: match[0].slice(0, 200), category: 'timing' });
    }

    // Shortcuts (onKeyDown, addEventListener keydown)
    const shortcutMatches = html.matchAll(/(onKeyDown|onKeyUp|onKeyPress|addEventListener\s*\(\s*['"]key)/gi);
    for (const match of shortcutMatches) {
        // Grab context
        const start = Math.max(0, match.index! - 20);
        const end = Math.min(html.length, match.index! + 150);
        logic.push({ type: 'logic', snippet: html.slice(start, end), category: 'shortcut' });
    }

    // Status Messages (useEffect with fetch? rough heuristic)
    // Looking for fetches or mutations that might update UI
    const statusMatches = html.matchAll(/(fetch\(|axios\.|mutation\()/gi);
    for (const match of statusMatches) {
        const start = Math.max(0, match.index! - 20);
        const end = Math.min(html.length, match.index! + 100);
        logic.push({ type: 'logic', snippet: html.slice(start, end), category: 'status' });
    }

    // 7. General Text (For Sensory/Color/Content Policy)
    const texts: HarvestedText[] = [];
    $('p, li, span, div:not(:has(*))').each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 10 && text.length < 300) { // Reasonable filtering
            texts.push({
                type: 'text',
                content: text,
                element: el.tagName
            });
        }
    });

    return {
        images,
        links,
        headings,
        forms,
        interactives,
        logic,
        texts,
        title: $('title').text().trim() || null,
        lang: $('html').attr('lang') || null
    };
}
