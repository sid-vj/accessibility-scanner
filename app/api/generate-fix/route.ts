import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { COST_PER_AI_FIX, TOKENS_PER_FIX } from '@/lib/cost-constants';
import { GenerateFixSchema } from '@/lib/validations';
import { getGeminiModel, generateWithRetry, sleep } from '@/lib/ai-client';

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

        // Use requested model
        const model = getGeminiModel('gemini-2.5-flash-lite');

        const CHUNK_SIZE = 3;
        const fixes: any[] = [];
        let successfulFixesCount = 0;

        // Define Schema for Fixes
        const fixSchema = {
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
        };

        for (let i = 0; i < violations.length; i += CHUNK_SIZE) {

            const chunk = violations.slice(i, i + CHUNK_SIZE);
            const chunkPromises = chunk.map(async (violation: any) => {
                const instanceCount = violation.nodes ? Math.min(violation.nodes.length, 10) : 0;

                try {
                    // Logic for Image Alt Text using Vision
                    const isImageViolation = ['image-alt', 'input-image-alt'].includes(violation.id);
                    let prompt: any = '';
                    let multimodalContents: any[] = [];
                    let hasImage = false;

                    // Helper to fetch image
                    const fetchImageAsBase64 = async (src: string, baseUrl?: string): Promise<string | null> => {
                        try {
                            if (!src) return null;
                            let fullUrl = src;
                            if (!src.startsWith('http') && baseUrl) {
                                try {
                                    fullUrl = new URL(src, baseUrl).toString();
                                } catch (e) { return null; }
                            } else if (!src.startsWith('http')) {
                                return null;
                            }

                            const response = await fetch(fullUrl, { signal: AbortSignal.timeout(3000) }); // 3s timeout
                            if (!response.ok) return null;
                            const buffer = await response.arrayBuffer();
                            return Buffer.from(buffer).toString('base64');
                        } catch (e) {
                            return null;
                        }
                    };

                    if (isImageViolation && body.pageUrl && violation.nodes?.[0]) {
                        // Extract src from the first instance HTML (simple regex)
                        const srcMatch = violation.nodes[0].html.match(/src=["']([^"']+)["']/);
                        if (srcMatch && srcMatch[1]) {
                            const base64Image = await fetchImageAsBase64(srcMatch[1], body.pageUrl);
                            if (base64Image) {
                                hasImage = true;
                                multimodalContents = [
                                    {
                                        role: 'user',
                                        parts: [
                                            {
                                                inlineData: {
                                                    mimeType: "image/jpeg", // Assuming jpeg/png generic handling by Gemini
                                                    data: base64Image
                                                }
                                            },
                                            {
                                                text: `You are an Accessibility Expert. Evaluate this image and the following code snippet.
                                        
Violation: ${violation.id} (Missing Alt Text)
                                        
The image provided is the actual image from the website.
Generate a concise, descriptive 'alt' text for this image. 
- If the image is decorative or spacer, suggest 'alt=""'.
- If it contains text, includes the text.
- If it's a chart, describe the trend.

Failing HTML Instance:
${violation.nodes[0].html}

Provide the fix in strict JSON format as requested.`
                                            }
                                        ]
                                    }
                                ];
                            }
                        }
                    }

                    if (!hasImage) {
                        // Standard Text-Only Prompt
                        const failingInstances = violation.nodes
                            ? violation.nodes
                                .slice(0, 10)
                                .map((node: any, idx: number) => `Instance ${idx + 1}:\n${node.html}`)
                                .join('\n\n')
                            : 'N/A';

                        prompt = `You are a world-class Web Compliance and Accessibility (WCAG 2.1 AA) expert.
Analyze the following accessibility violation instances (grouped by rule) and provide the best, most concise code fix for EACH instance.

Violation Rule: ${violation.id}
Impact: ${violation.impact}
Help Text: ${violation.help}

Failing HTML Instances:
${failingInstances}

Provide a JSON response with a "changes" array and a structured "generalExplanation" object.
Ensure you provide a fix for every instance listed above.`;
                    }

                    // Call Gemini
                    const result = await generateWithRetry(model, hasImage ? multimodalContents : prompt, fixSchema);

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
