import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { COST_PER_AI_FIX, TOKENS_PER_FIX } from '@/lib/cost-constants';
import { GenerateFixSchema } from '@/lib/validations'; // Validation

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
                        changes: {
                            type: "ARRAY" as any,
                            items: {
                                type: "OBJECT" as any,
                                properties: {
                                    instanceIndex: { type: "INTEGER" as any },
                                    explanation: { type: "STRING" as any },
                                    originalCode: { type: "STRING" as any },
                                    suggestedCode: { type: "STRING" as any }
                                }
                            }
                        },
                        generalExplanation: {
                            type: "OBJECT" as any,
                            properties: {
                                issueDescription: { type: "STRING" as any, description: "Simple explanation of the technical issue" },
                                disabilityImpact: { type: "STRING" as any, description: "Specific explanation of how it affects disabled users" },
                                whyItMatters: { type: "STRING" as any, description: "Business and UX importance" },
                                affectedGroups: {
                                    type: "ARRAY" as any,
                                    items: { type: "STRING" as any },
                                    description: "List of affected user groups: 'Visual', 'Auditory', 'Motor', 'Cognitive'"
                                }
                            }
                        }
                    }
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
        const body = await req.json();
        const validation = GenerateFixSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({ error: 'Invalid violations data structure' }, { status: 400 });
        }

        const { violations } = validation.data;

        // Calculate total requested instances (each instance is a fix credit)
        const totalRequestedFixes = violations.reduce((acc: number, v: any) => {
            // Cap at 10 instances per violation as per our processing logic
            const instanceCount = v.nodes ? Math.min(v.nodes.length, 10) : 0;
            return acc + instanceCount;
        }, 0);

        // Check Plan Limits
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) {
            const { getPlanLimits } = await import('@/lib/plans');
            const limits = getPlanLimits(dbUser.plan, dbUser.email);

            if (dbUser.fixCount + totalRequestedFixes > limits.maxFixes) {
                return NextResponse.json(
                    { error: `Insufficient AI credits. This request requires ${totalRequestedFixes} credits.`, code: 'LIMIT_REACHED' },
                    { status: 403 }
                );
            }
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

        const CHUNK_SIZE = 3;
        const fixes: any[] = [];
        let successfulFixesCount = 0;

        for (let i = 0; i < violations.length; i += CHUNK_SIZE) {
            const chunk = violations.slice(i, i + CHUNK_SIZE);
            const chunkPromises = chunk.map(async (violation: any) => {
                const instanceCount = violation.nodes ? Math.min(violation.nodes.length, 10) : 0;

                try {
                    const failingInstances = violation.nodes
                        ? violation.nodes
                            .slice(0, 10)
                            .map((node: any, idx: number) => `Instance ${idx + 1}:\n${node.html}`)
                            .join('\n\n')
                        : 'N/A';

                    const prompt = `You are a world-class Web Compliance and Accessibility (WCAG 2.1 AA) expert.
Analyze the following accessibility violation instances (grouped by rule) and provide the best, most concise code fix for EACH instance.

Violation Rule: ${violation.id}
Impact: ${violation.impact}
Help Text: ${violation.help}

Failing HTML Instances:
${failingInstances}

Provide a JSON response with a "changes" array and a structured "generalExplanation" object.

Structure:
{
  "changes": [
    {
      "instanceIndex": 1, 
      "explanation": "Brief explanation for this specific instance",
      "originalCode": "The original failing HTML code (verbatim)",
      "suggestedCode": "The corrected HTML code"
    }
  ],
  "generalExplanation": {
    "issueDescription": "A simplified, jargon-free explanation of what is technically wrong.",
    "disabilityImpact": "A specific vivid description of how this barrier affects users with disabilities (e.g. 'Screen reader users will hear Silence instead of the button name').",
    "whyItMatters": "A persuasive reason to fix this, focusing on user independence or business compliance.",
    "affectedGroups": ["Visual", "Auditory", "Motor", "Cognitive"] // List of affected groups
  }
}
Ensure you provide a fix for every instance listed above.`;

                    const result = await generateWithRetry(model, prompt);

                    const response = result.response;
                    const text = response.text();
                    const fixData = JSON.parse(text);

                    return {
                        ...violation,
                        fix: fixData,
                        success: true,
                        instanceCount: instanceCount
                    };
                } catch (err: any) {
                    console.error(`[GEMINI_ERROR] Error generating fix for ${violation.id}:`, err);
                    return {
                        ...violation,
                        fix: {
                            generalExplanation: {
                                issueDescription: `Unable to generate fix at this time: ${err.message || 'Service overloaded'}`,
                                disabilityImpact: "N/A",
                                whyItMatters: "N/A",
                                affectedGroups: []
                            },
                            changes: []
                        },
                        success: false,
                        instanceCount: 0
                    };
                }
            });

            const chunkResults = await Promise.all(chunkPromises);

            chunkResults.forEach((res: any) => {
                if (res.success) {
                    successfulFixesCount += res.instanceCount;
                    delete res.success;
                    delete res.instanceCount;
                } else {
                    delete res.success;
                    delete res.instanceCount;
                }
                fixes.push(res);
            });

            if (i + CHUNK_SIZE < violations.length) {
                await sleep(500);
            }
        }

        if (successfulFixesCount > 0) {
            await prisma.user.update({
                where: { id: userId },
                data: { fixCount: { increment: successfulFixesCount } }
            });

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
