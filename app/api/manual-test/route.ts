import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { runManualTestSuite, formatReportAsText, TEST_METHODOLOGIES } from '@/lib/manual-tests';

export const maxDuration = 60; // Allow up to 60 seconds for tests

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { url } = body;

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 });
        }

        // Validate URL
        try {
            new URL(url);
        } catch {
            return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
        }

        console.log(`[MANUAL_TEST_API] Running manual tests for: ${url}`);

        // Run the test suite
        const report = await runManualTestSuite(url);

        // Return both JSON report and text format
        return NextResponse.json({
            success: true,
            report,
            textReport: formatReportAsText(report),
            methodologies: TEST_METHODOLOGIES,
        });
    } catch (error) {
        console.error('[MANUAL_TEST_API] Error:', error);
        return NextResponse.json(
            { error: 'Failed to run manual tests', details: String(error) },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    // Return test methodology documentation
    return NextResponse.json({
        description: 'Automated Manual Accessibility Test Suite',
        version: '1.0.0',
        categories: [
            {
                id: 'keyboardNavigation',
                name: 'Keyboard Navigation',
                tests: ['tabOrder', 'focusVisible', 'skipLinks', 'modalFocusTrap', 'noKeyboardTraps'],
            },
            {
                id: 'screenReader',
                name: 'Screen Reader Testing',
                tests: ['pageTitle', 'headingStructure', 'formLabels', 'errorAnnouncements', 'liveRegions'],
            },
            {
                id: 'assistiveTech',
                name: 'Assistive Tech Compatibility',
                tests: ['voiceControl', 'zoomUsable', 'highContrast'],
            },
            {
                id: 'contentFocus',
                name: 'Content & Focus Order',
                tests: ['focusIndicatorVisible', 'labelsMatch', 'errorMessagesClear', 'instructionsClear'],
            },
        ],
        methodologies: TEST_METHODOLOGIES,
        usage: {
            method: 'POST',
            body: { url: 'https://example.com' },
            response: 'ManualTestReport with scores and evidence',
        },
    });
}
