import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { COST_PER_AI_FIX, TOKENS_PER_FIX } from '@/lib/cost-constants';
import { GenerateFixSchema } from '@/lib/validations';
import { getGeminiModel, generateWithRetry, sleep } from '@/lib/ai-client';
import { getStoredFix, saveFix } from '@/lib/fix-persistence';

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

        const { violations, scanId } = validation.data as any;

        const fixes: any[] = [];

        // If scanId is provided, check for cached fixes
        if (scanId) {
            for (const v of violations) {
                const storedFix = await getStoredFix(scanId, v.id);
                if (storedFix) {
                    fixes.push({
                        ...v,
                        fix: storedFix,
                        fromCache: true
                    });
                }
            }
        }

        // Filter out violations that were found in cache
        const violationsToProcess = scanId
            ? violations.filter((v: any) => !fixes.some(f => f.id === v.id))
            : violations;

        // If all resolved from cache, return early
        if (violationsToProcess.length === 0) {
            return NextResponse.json({ fixes });
        }

        const totalRequestedFixes = violationsToProcess.reduce((acc: number, v: any) => {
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

        // Use requested model (2.5-flash-lite)
        const model = getGeminiModel('gemini-2.5-flash-lite');
        let successfulFixesCount = 0;

        // Separate remaining violations
        const imageViolations = violationsToProcess.filter((v: any) => ['image-alt', 'input-image-alt'].includes(v.id));
        const textViolations = violationsToProcess.filter((v: any) => !['image-alt', 'input-image-alt'].includes(v.id));

        // --- 1. Batch Process Text Violations ---
        if (textViolations.length > 0) {
            // Strict small batches to avoid Rate Limits
            const BATCH_SIZE = 2;

            for (let i = 0; i < textViolations.length; i += BATCH_SIZE) {
                const batch = textViolations.slice(i, i + BATCH_SIZE);

                try {
                    // Add significant delay between batches (except first)
                    if (i > 0) {
                        console.log(`[BATCH_DELAY] Waiting 10s before next batch...`);
                        await sleep(10000);
                    }

                    // Construct Batch Prompt
                    const violationList = batch.map((v: any, index: number) => {
                        const failingInstances = v.nodes
                            ? v.nodes.slice(0, 5).map((node: any, idx: number) => `   Instance ${idx + 1}:\n${node.html}`).join('\n')
                            : 'N/A';

                        return `
VIOLATION #${index + 1} (ID: ${v.id})
Impact: ${v.impact}
Help: ${v.help}
Failing HTML:
${failingInstances}
`;
                    }).join('\n----------------------------------\n');

                    const batchPrompt = `
You are a Web Accessibility Expert (WCAG 2.1 AA).
I have a list of accessibility violations found on a webpage.
Please provide code fixes and explanations for EACH violation listed below.

${violationList}

INSTRUCTIONS:
- For each violation, analyze the failing HTML.
- Provide a corrected HTML snippet that fixes the issue.
- **CRITICAL: PRESERVE all existing attributes (class, id, style, etc.) from the original code unless they are the cause of the violation.** (e.g., do not remove Tailwind classes).
- Provide a clear, non-technical explanation.
- For 'frame-title', generate a descriptive title based on src.
- For 'link-name', suggest strict descriptive text.
- Return the results in a JSON object with a "responses" array, where each item corresponds to a violation.
`;

                    // Batch Schema
                    const batchSchema = {
                        type: "OBJECT" as any,
                        properties: {
                            responses: {
                                type: "ARRAY" as any,
                                items: {
                                    type: "OBJECT" as any,
                                    properties: {
                                        violationIndex: { type: "INTEGER" as any, description: "The 1-based index from the prompt (e.g., 1, 2, 3...)" },
                                        fix: {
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
                                                        issueDescription: { type: "STRING" as any },
                                                        disabilityImpact: { type: "STRING" as any },
                                                        whyItMatters: { type: "STRING" as any },
                                                        affectedGroups: {
                                                            type: "ARRAY" as any,
                                                            items: { type: "STRING" as any }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    };

                    // API Call
                    const result = await generateWithRetry(model, batchPrompt, batchSchema);
                    const responseData = JSON.parse(result.response.text());

                    // Map results back to original violations
                    if (responseData.responses && Array.isArray(responseData.responses)) {
                        responseData.responses.forEach((response: any) => {
                            // usage of 1-based index to find original in THIS batch
                            const batchIndex = response.violationIndex - 1;
                            if (batchIndex >= 0 && batchIndex < batch.length) {
                                const original = batch[batchIndex];
                                const instanceCount = original.nodes ? Math.min(original.nodes.length, 10) : 0;

                                fixes.push({
                                    ...original,
                                    fix: response.fix,
                                    success: true // For internal tracking if needed
                                });
                                successfulFixesCount += instanceCount;

                                // Save to DB if scanId is present
                                if (scanId) {
                                    saveFix(scanId, original.id, response.fix).catch(e => console.error("Async save failed", e));
                                }
                            }
                        });
                    }

                    // Fallback for missing items in batch response
                    batch.forEach((v: any) => {
                        const alreadyFixed = fixes.some(f => f.id === v.id);
                        if (!alreadyFixed) {
                            fixes.push({
                                ...v,
                                fix: { generalExplanation: { issueDescription: "Could not generate fix in batch." }, changes: [] }
                            });
                        }
                    });

                } catch (error: any) {
                    console.error("[BATCH_ERROR]", error);
                    // Fallback: report batch items as failed with specific message
                    batch.forEach((v: any) => {
                        fixes.push({
                            ...v,
                            fix: {
                                generalExplanation: {
                                    issueDescription: `Batch processing failed: ${error.message || 'Unknown error'}`,
                                    whyItMatters: "Try generating this fix individually if the issue persists."
                                },
                                changes: []
                            }
                        });
                    });
                }
            }
        }

        // --- 2. Sequential Process Image Violations (Heavy, Vision required) ---
        // We keep this sequential because vision models are heavier and rate limits might be stricter for vision
        for (let i = 0; i < imageViolations.length; i++) {
            const violation = imageViolations[i];
            const instanceCount = violation.nodes ? Math.min(violation.nodes.length, 10) : 0;

            try {
                // Fetch Image with browser simulation
                // Returns object with base64 and mimeType, or null
                const fetchImageDetails = async (src: string, baseUrl?: string): Promise<{ base64: string, mimeType: string, isTiny: boolean } | null> => {
                    try {
                        if (!src) return null;
                        let fullUrl = src;
                        if (!src.startsWith('http') && baseUrl) {
                            try { fullUrl = new URL(src, baseUrl).toString(); } catch (e) { return null; }
                        } else if (!src.startsWith('http')) { return null; }

                        console.log(`[IMAGE_FETCH] Attempting to view: ${fullUrl}`);
                        const response = await fetch(fullUrl, {
                            signal: AbortSignal.timeout(4000), // Slightly longer timeout
                            headers: {
                                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                                'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
                            }
                        });

                        if (!response.ok) {
                            console.warn(`[IMAGE_FETCH_FAIL] Status ${response.status} for ${fullUrl}`);
                            return null;
                        }

                        const contentType = response.headers.get('content-type') || 'image/jpeg';
                        const buffer = await response.arrayBuffer();

                        // Check for tiny images (tracking pixels)
                        // A 1x1 GIF is usually < 50 bytes. A 1x1 PNG is < 100 bytes.
                        // We safely assume anything under 150 bytes is likely a tracking pixel or spacer.
                        const isTiny = buffer.byteLength < 150;

                        return {
                            base64: Buffer.from(buffer).toString('base64'),
                            mimeType: contentType,
                            isTiny
                        };
                    } catch (e) {
                        console.warn(`[IMAGE_FETCH_ERROR] ${e}`);
                        return null;
                    }
                };

                let imageData = null;
                if (body.pageUrl && violation.nodes?.[0]) {
                    const srcMatch = violation.nodes[0].html.match(/src=["']([^"']+)["']/);
                    if (srcMatch && srcMatch[1]) {
                        imageData = await fetchImageDetails(srcMatch[1], body.pageUrl);
                    }
                }

                if (imageData) {
                    // CASE 1: Tracking Pixel / Tiny Image -> Skip AI, Return Standard Fix
                    if (imageData.isTiny) {
                        fixes.push({
                            ...violation,
                            fix: {
                                generalExplanation: {
                                    issueDescription: "This image appears to be very small (likely a tracking pixel or spacer).",
                                    disabilityImpact: "Screen readers might announce the filename if alt text is missing, which is distracting.",
                                    whyItMatters: "Decorative images and tracking pixels should be hidden from assistive technology using an empty alt attribute (alt=\"\").",
                                    affectedGroups: ["Blindness"]
                                },
                                changes: [{
                                    instanceIndex: 0,
                                    explanation: "Added alt=\"\" to mark this image as decorative so screen readers ignore it.",
                                    originalCode: violation.nodes?.[0]?.html || '<img>',
                                    suggestedCode: (violation.nodes?.[0]?.html || '<img>').replace(/(\/?>)$/, ' alt=""$1') // Safer replacement preserving closing tag style
                                }]
                            }
                        });
                        successfulFixesCount += instanceCount; // Count as success

                    } else {
                        // CASE 2: Normal Image -> Send to AI
                        const multimodalContents = [
                            {
                                role: 'user',
                                parts: [
                                    { inlineData: { mimeType: imageData.mimeType, data: imageData.base64 } },
                                    {
                                        text: `
You are an expert accessibility auditor. I am showing you an image that is missing an 'alt' text (or has a poor one).
Your task is to generate a fix for this specific violation: ${violation.id}.

FAILING HTML:
${violation.nodes?.[0]?.html ?? '<img>'}

INSTRUCTIONS:
1. LOOK at the image content.
2. If it contains TEXT: Transcribe the text exactly into the 'suggestedCode' alt attribute.
3. If it is a CHART/GRAPH: Summarize the key trend or data point in the 'suggestedCode' alt attribute.
4. If it is a PHOTO: Describe the subject and action briefly and objectively.
5. If it is DECORATIVE (e.g., a swirl, spacer, background pattern): Use alt="" (empty string) in 'suggestedCode'.
6. In 'issueDescription', describe what you actually see in the image and why the original code was insufficient.
7. **CRITICAL: PRESERVE all existing attributes (class, id, style, etc.) from the original code unless they are the cause of the violation.**

Format the output as JSON.
` }
                                ]
                            }
                        ];

                        // Specific Schema for Image Fix
                        const imageFixSchema = {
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
                                        issueDescription: { type: "STRING" as any },
                                        disabilityImpact: { type: "STRING" as any },
                                        whyItMatters: { type: "STRING" as any },
                                        affectedGroups: { type: "ARRAY" as any, items: { type: "STRING" as any } }
                                    }
                                }
                            }
                        };

                        // Use the stronger 1.5 flash model for vision
                        const visionModel = getGeminiModel('gemini-1.5-flash');
                        const result = await generateWithRetry(visionModel, multimodalContents, imageFixSchema);
                        const fixData = JSON.parse(result.response.text());

                        fixes.push({ ...violation, fix: fixData });
                        successfulFixesCount += instanceCount;

                        // Save to DB if scanId is present
                        if (scanId) {
                            saveFix(scanId, violation.id, fixData).catch(e => console.error("Async save failed", e));
                        }
                    }

                } else {
                    // No image found, fallback with explanation
                    fixes.push({
                        ...violation,
                        fix: {
                            generalExplanation: {
                                issueDescription: "We could not access this image file to analyze it (it might be blocked or private).",
                                disabilityImpact: "Users relying on screen readers cannot understand the content of this image.",
                                whyItMatters: "Alternative text is essential for non-visual understanding of image content.",
                                affectedGroups: ["Blindness", "Low Vision"]
                            },
                            changes: []
                        }
                    });
                }

                // Small delay if multiple images
                if (i < imageViolations.length - 1) await sleep(2000);

            } catch (err: any) {
                console.error(`[IMAGE_FIX_ERROR]`, err);
                const errorMessage = err.message || "Unknown AI error";
                fixes.push({
                    ...violation,
                    fix: {
                        generalExplanation: {
                            issueDescription: `Failed to generate image fix: ${errorMessage}. You may need to fix this manually.`,
                            whyItMatters: "Automated analysis failed."
                        },
                        changes: []
                    }
                });
            }
        }

        // Commit Usage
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
                    model: 'gemini-1.5-flash'
                }
            });
        }

        return NextResponse.json({ fixes });

    } catch (error) {
        console.error('[GENERATE_FIX_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
