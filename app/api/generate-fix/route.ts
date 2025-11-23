import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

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

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

        // Process violations concurrently
        const fixes = await Promise.all(violations.map(async (violation: any) => {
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

                const response = result.response;
                const text = response.text();
                console.log(`[GEMINI] Response for ${violation.id}:`, text);
                const fixData = JSON.parse(text);

                return {
                    ...violation,
                    fix: fixData
                };
            } catch (err: any) {
                console.error(`[GEMINI_ERROR] Error generating fix for ${violation.id}:`, err);
                console.error(`[GEMINI_ERROR] Error details:`, err.message, err.stack);
                return {
                    ...violation,
                    fix: {
                        explanation: `Failed to generate fix: ${err.message || 'Unknown error'}`,
                        suggestedCode: "N/A"
                    }
                };
            }
        }));

        return NextResponse.json({ fixes });
    } catch (error) {
        console.error('[GENERATE_FIX_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
