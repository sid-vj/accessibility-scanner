import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { COST_PER_AI_FIX, TOKENS_PER_FIX } from '@/lib/cost-constants';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function generateWithRetry(model: any, prompt: string, retries = 3, delay = 1000): Promise<any> {
    try {
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "OBJECT" as any,
                    properties: {
                        explanation: {
                            type: "STRING" as any,
                            description: "Brief explanation of the fix"
                        },
                        suggestedCode: {
                            type: "STRING" as any,
                            description: "The corrected code snippet"
                        }
                    },
                    required: ["explanation", "suggestedCode"]
                }
            }
        });
        return result;
    } catch (error: any) {
        if (retries > 0 && (error.status === 503 || error.message.includes('503') || error.message.includes('overloaded'))) {
            console.warn(`[GEMINI_RETRY] 503 received. Retrying in ${delay}ms... (${retries} retries left)`);
            await sleep(delay);
            return generateWithRetry(model, prompt, retries - 1, delay * 2);
        }
        throw error;
    }
}

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!process.env.GEMINI_API_KEY) {
        return NextResponse.json({ error: 'Gemini API Key not configured. Please add GEMINI_API_KEY to your .env file.' }, { status: 500 });
    }

    try {
        const { violations } = await req.json();

        if (!violations || !Array.isArray(violations)) {
            return NextResponse.json({ error: 'Invalid violations data' }, { status: 400 });
        }

        // Check Plan Limits
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) {
            const { getPlanLimits } = await import('@/lib/plans');
            const limits = getPlanLimits(dbUser.plan, dbUser.email);

            // Approximate check: if current count + requested count > limit
            // For now, we just check if they are already at limit
            if (dbUser.fixCount >= limits.maxFixes) {
                return NextResponse.json(
                    { error: 'AI Fix limit reached for your plan.', code: 'LIMIT_REACHED' },
                    { status: 403 }
                );
            }
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

        // Chunk violations to avoid hitting rate limits or overwhelming the server
        const CHUNK_SIZE = 3;
        const fixes: any[] = [];
        let successfulFixesCount = 0;

        for (let i = 0; i < violations.length; i += CHUNK_SIZE) {
            const chunk = violations.slice(i, i + CHUNK_SIZE);
            const chunkPromises = chunk.map(async (violation: any) => {
                try {
                    const prompt = `You are a world-class Web Compliance and Accessibility (WCAG 2.1 AA) expert.
Analyze the following accessibility violation and provide the best, most concise code fix.

Violation Rule: ${violation.id}
Impact: ${violation.impact}
Help Text: ${violation.help}
Failing HTML: ${violation.nodes[0]?.html || 'N/A'}

Provide a JSON response with:
- explanation: A brief explanation of the fix (1-2 sentences)
- suggestedCode: The corrected HTML/CSS code snippet`;

                    const result = await generateWithRetry(model, prompt);

                    const response = result.response;
                    const text = response.text();
                    // console.log(`[GEMINI] Response for ${violation.id}:`, text);
                    const fixData = JSON.parse(text);

                    return {
                        ...violation,
                        fix: fixData,
                        success: true
                    };
                } catch (err: any) {
                    console.error(`[GEMINI_ERROR] Error generating fix for ${violation.id}:`, err);
                    return {
                        ...violation,
                        fix: {
                            explanation: `Unable to generate fix at this time: ${err.message || 'Service overloaded'}. Please try again.`,
                            suggestedCode: "<!-- AI Fix Unavailable -->"
                        },
                        success: false
                    };
                }
            });

            const chunkResults = await Promise.all(chunkPromises);

            // Count successes
            chunkResults.forEach((res: any) => {
                if (res.success) {
                    successfulFixesCount++;
                    delete res.success; // Cleanup
                } else {
                    delete res.success;
                }
                fixes.push(res);
            });

            // Small delay between chunks to be nice to the API
            if (i + CHUNK_SIZE < violations.length) {
                await sleep(500);
            }
        }

        // Increment fix usage
        if (successfulFixesCount > 0) {
            await prisma.user.update({
                where: { id: userId },
                data: { fixCount: { increment: successfulFixesCount } }
            });

            // Log Token Usage
            await prisma.tokenLog.create({
                data: {
                    userId: userId,
                    tokens: TOKENS_PER_FIX * successfulFixesCount,
                    cost: COST_PER_AI_FIX * successfulFixesCount,
                    model: 'gemini-2.5-flash-lite'
                }
            });
        }

        return NextResponse.json({ fixes });
    } catch (error) {
        console.error('[GENERATE_FIX_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
