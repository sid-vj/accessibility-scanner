
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LRUCache } from 'lru-cache';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const cache = new LRUCache<string, any>({
    max: 500, // Store up to 500 recent responses
    ttl: 1000 * 60 * 60, // 1 hour (Security: reduced from 24h to minimize retention)
});

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function generateWithRetry(model: any, prompt: string | any[], schema?: any, retries = 5, delay = 2000, useCache = true): Promise<any> {
    const cacheKey = useCache ? JSON.stringify({ prompt, schema }) : null;

    if (useCache && cacheKey && cache.has(cacheKey)) {
        console.log('[AI_CACHE] Cache hit');
        return cache.get(cacheKey);
    }

    try {
        const generationConfig: any = {
            responseMimeType: "application/json"
        };

        if (schema) {
            generationConfig.responseSchema = schema;
        }

        let contents;
        if (typeof prompt === 'string') {
            contents = [{ role: 'user', parts: [{ text: prompt }] }];
        } else {
            // Assume prompt is already a properly formatted Content object or array of parts
            // usage: generateWithRetry(model, [{ role: 'user', parts: [...] }])
            contents = Array.isArray(prompt) ? prompt : [prompt];
        }

        const result = await model.generateContent({
            contents,
            generationConfig
        });

        if (useCache && cacheKey) {
            cache.set(cacheKey, result);
        }

        return result;
    } catch (error: any) {
        // Security: Sanitize error logs
        const safeError = {
            message: error.message,
            status: error.status,
            // details: error.errorDetails // Omit if contains raw prompt
        };

        const isRetryable = error.status === 503 ||
            error.status === 429 ||
            error.message?.includes('503') ||
            error.message?.includes('429') ||
            error.message?.includes('overloaded') ||
            error.message?.includes('RESOURCE_EXHAUSTED');

        if (retries > 0 && isRetryable) {
            const isRateLimit = error.status === 429 ||
                error.message?.includes('429') ||
                error.message?.includes('RESOURCE_EXHAUSTED');

            // Aggressive exponential backoff for rate limits
            // Waits: 5s, 10s, 20s, 40s, 60s (for 5 retries)
            const backoffMultiplier = Math.pow(2, 5 - retries);
            const baseDelay = isRateLimit ? 5000 : 2000;
            const waitTime = Math.min(baseDelay * backoffMultiplier, 60000); // Cap at 60s

            console.warn(`[GEMINI_RETRY] ${isRateLimit ? '429 Rate Limit' : '503 Service Error'}. Waiting ${Math.round(waitTime / 1000)}s... (${retries} retries left)`);
            await sleep(waitTime);
            return generateWithRetry(model, prompt, schema, retries - 1, delay, useCache);
        }

        console.error('[AI_CLIENT] Generation failed:', JSON.stringify(safeError));
        throw error;
    }
}


export function getGeminiFlash() {
    return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

export function getGeminiPro() {
    return genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
}

export function getGeminiModel(modelName: string = 'gemini-1.5-flash') {
    return genAI.getGenerativeModel({ model: modelName });
}
