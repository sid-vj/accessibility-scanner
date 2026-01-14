
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LRUCache } from 'lru-cache';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const cache = new LRUCache<string, any>({
    max: 500, // Store up to 500 recent responses
    ttl: 1000 * 60 * 60 * 24, // 24 hours
});

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function generateWithRetry(model: any, prompt: string | any[], schema?: any, retries = 3, delay = 1000, useCache = true): Promise<any> {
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
        if (retries > 0 && (error.status === 503 || error.status === 429 || error.message?.includes('503') || error.message?.includes('429') || error.message?.includes('overloaded'))) {
            const isRateLimit = error.status === 429 || error.message?.includes('429');
            // If rate limit, wait significantly longer (Aggressive backoff for Free Tier)
            // Error logs suggest waits of ~60s. We step up: 10s, 20s, 40s, 60s
            const backoff = [10000, 20000, 40000, 60000];
            const index = Math.min(3, 4 - retries); // 0, 1, 2, 3
            const rateLimitDelay = backoff[index];

            const waitTime = isRateLimit ? Math.max(delay, rateLimitDelay) : delay;

            console.warn(`[GEMINI_RETRY] ${isRateLimit ? '429 Rate Limit' : '503 Service Error'}. Retrying in ${waitTime}ms... (${retries} retries left)`);
            await sleep(waitTime);
            return generateWithRetry(model, prompt, schema, retries - 1, waitTime, useCache);
        }
        throw error;
    }
}

export function getGeminiModel(modelName: string = 'gemini-2.5-flash-lite') {
    // Defaulting to 2.5-flash-lite as requested by user
    return genAI.getGenerativeModel({ model: modelName });
}
