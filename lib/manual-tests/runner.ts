/**
 * Manual Test Suite Runner
 * 
 * Orchestrates all manual accessibility tests and generates comprehensive reports.
 */

import { chromium as localChromium, type Page, type Browser } from 'playwright';
// Import types only
import type { Browser as CoreBrowser } from 'playwright-core';

// imports for tests...
import { runKeyboardTests } from './keyboard-tests';
import { runScreenReaderTests } from './screen-reader-tests';
import { runAssistiveTechTests } from './assistive-tech-tests';
import { runContentFocusTests } from './content-focus-tests';
import { testFocusObscured } from './focus-obscured';
import { testDraggingMovements } from './dragging-movements';
import { testTargetSize } from './target-size';
import { testAccessibleAuth, testConsistentHelp } from './wcag22-heuristics';
import { testTextResizing } from './resize-text';
import { testStatusMessages } from './status-messages';
import { testLandmarks, testListStructure, testMultipleWays } from './structure-tests';
// New Imports
import { runVisualTests } from './visual-perceptual';
import { runReflowTests } from './reflow-zoom';
import { runMotionTests } from './motion-sensory';
import { runFormTests } from './forms-errors';
import { runTimingTests } from './timing-interruptions';
import { runPointerTests } from './pointer-touch';
import { runCognitiveTests } from './cognitive-predictability';
import { runMediaTests } from './media-content';
import { runTaskFlowTests } from './task-flow';
import { checkEnDocumentation } from './en-301-549/documentation';
import { runAudioVideoChecks } from './en-301-549/audio-video-checks';
import { runMetaRefreshChecks } from './en-301-549/meta-refresh-checks';

import {
    type ManualTestReport,
    type CategoryResult,
    type TestResult,
    calculateCategoryScore
} from './types';

/**
 * Run all manual accessibility tests against a URL
 */
export async function runManualTestSuite(url: string): Promise<ManualTestReport> {
    let browser: Browser | CoreBrowser | null = null;

    try {
        console.log(`[MANUAL_TEST_SUITE] Starting tests for: ${url}`);
        console.log(`[MANUAL_TEST_SUITE] Environment: ${process.env.NODE_ENV}`);

        if (process.env.NODE_ENV === 'production') {
            // Production (Vercel/Lambda) execution using @sparticuz/chromium
            console.log('[MANUAL_TEST_SUITE] Using serverless configuration (@sparticuz/chromium)');
            const chromium = require('@sparticuz/chromium');
            const playwright = require('playwright-core');

            // Optional: load custom font if needed, otherwise skip
            // await chromium.font('...');

            browser = await playwright.chromium.launch({
                args: chromium.args,
                defaultViewport: chromium.defaultViewport,
                executablePath: await chromium.executablePath(),
                headless: chromium.headless,
                ignoreHTTPSErrors: true,
            });
        } else {
            // Local development execution
            console.log('[MANUAL_TEST_SUITE] Using local configuration (standard playwright)');
            browser = await localChromium.launch({ headless: true });
        }

        if (!browser) {
            throw new Error('Failed to launch browser');
        }

        const context = await browser.newContext({
            viewport: { width: 1280, height: 720 },
            ignoreHTTPSErrors: true
        });
        const page = await context.newPage() as unknown as Page;

        // Navigate to the URL
        await page.goto(url, {
            timeout: 30000,
            waitUntil: 'domcontentloaded',
        });

        // Wait for page to be interactive
        await page.waitForTimeout(1000);

        console.log(`[MANUAL_TEST_SUITE] Page loaded, running tests...`);

        // Run all test categories
        const keyboardResults = await runKeyboardTests(page);

        let screenReaderResults = await runScreenReaderTests(page);
        screenReaderResults = [...screenReaderResults, await testStatusMessages(page)];

        let assistiveTechResults = await runAssistiveTechTests(page);
        assistiveTechResults = [...assistiveTechResults, await testTextResizing(page)];

        let contentFocusResults = await runContentFocusTests(page);
        contentFocusResults = [...contentFocusResults, await testLandmarks(page), await testListStructure(page), await testMultipleWays(page)];

        // Run WCAG 2.2 Tests
        const wcag22Results = [
            await testFocusObscured(page),
            await testDraggingMovements(page),
            await testTargetSize(page),
            await testAccessibleAuth(page),
            await testConsistentHelp(page)
        ];

        // New Categories
        const visualResults = await runVisualTests(page);
        const reflowResults = await runReflowTests(page);
        const motionResults = await runMotionTests(page);
        const formResults = await runFormTests(page);
        const timingResults = await runTimingTests(page);
        const pointerResults = await runPointerTests(page);
        const cognitiveResults = await runCognitiveTests(page);
        const mediaResults = await runMediaTests(page);
        const taskFlowResults = await runTaskFlowTests(page);
        let enResults = await checkEnDocumentation(page);
        enResults = [
            ...enResults,
            ...(await runAudioVideoChecks(page)),
            ...(await runMetaRefreshChecks(page))
        ];

        // Build category results
        const categories = {
            keyboardNavigation: buildCategoryResult('keyboardNavigation', 'Keyboard Navigation', keyboardResults),
            screenReader: buildCategoryResult('screenReader', 'Screen Reader Testing', screenReaderResults),
            assistiveTech: buildCategoryResult('assistiveTech', 'Assistive Tech Compatibility', assistiveTechResults),
            contentFocus: buildCategoryResult('contentFocus', 'Content & Focus Order', contentFocusResults),
            wcag22: buildCategoryResult('wcag22', 'WCAG 2.2 New Rules', wcag22Results),
            // New
            visual: buildCategoryResult('visual', 'Visual & Perceptual', visualResults),
            reflow: buildCategoryResult('reflow', 'Reflow, Zoom & Responsive', reflowResults),
            motion: buildCategoryResult('motion', 'Motion & Sensory', motionResults),
            forms: buildCategoryResult('forms', 'Forms & Errors', formResults),
            timing: buildCategoryResult('timing', 'Timing & Interruptions', timingResults),
            pointer: buildCategoryResult('pointer', 'Pointer & Touch', pointerResults),
            cognitive: buildCategoryResult('cognitive', 'Cognitive & Predictability', cognitiveResults),
            media: buildCategoryResult('media', 'Media Content', mediaResults),
            taskFlow: buildCategoryResult('taskFlow', 'Task User Flow', taskFlowResults),
            en301549: buildCategoryResult('en301549', 'EN 301 549 Specifics', enResults),
        };

        // Calculate overall metrics
        const allTests = [
            ...keyboardResults, ...screenReaderResults, ...assistiveTechResults,
            ...contentFocusResults, ...wcag22Results,
            ...visualResults, ...reflowResults, ...motionResults, ...formResults,
            ...timingResults, ...pointerResults, ...cognitiveResults,
            ...mediaResults, ...taskFlowResults, ...enResults
        ];
        const summary = {
            totalTests: allTests.length,
            passedTests: allTests.filter(t => t.status === 'pass').length,
            failedTests: allTests.filter(t => t.status === 'fail').length,
            partialTests: allTests.filter(t => t.status === 'partial').length,
            unableToTest: allTests.filter(t => t.status === 'unable').length,
        };

        // Calculate overall score (weighted by category)
        const categoryScores = Object.values(categories).map(cat => cat.score);
        const overallScore = Math.round(categoryScores.reduce((a, b) => a + b, 0) / categoryScores.length);

        // Calculate automation coverage
        const ableTested = allTests.filter(t => t.status !== 'unable').length;
        const automationCoverage = Math.round((ableTested / allTests.length) * 100);

        const report: ManualTestReport = {
            url,
            timestamp: new Date(),
            overallScore,
            automationCoverage,
            categories,
            summary,
        };

        console.log(`[MANUAL_TEST_SUITE] Tests complete. Score: ${overallScore}, Coverage: ${automationCoverage}%`);

        return report;
    } catch (error) {
        console.error(`[MANUAL_TEST_SUITE] Error running tests:`, error);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

/**
 * Build a category result from test results
 */
function buildCategoryResult(
    category: string,
    displayName: string,
    tests: TestResult[]
): CategoryResult {
    const passedCount = tests.filter(t => t.status === 'pass').length;
    const score = calculateCategoryScore(tests);

    return {
        category,
        displayName,
        score,
        passedCount,
        totalCount: tests.length,
        tests,
    };
}

/**
 * Generate a formatted text report
 */
export function formatReportAsText(report: ManualTestReport): string {
    const lines: string[] = [];

    lines.push('═'.repeat(60));
    lines.push('  AUTOMATED MANUAL ACCESSIBILITY TEST REPORT');
    lines.push('═'.repeat(60));
    lines.push('');
    lines.push(`URL: ${report.url}`);
    lines.push(`Date: ${report.timestamp.toISOString()}`);
    lines.push('');
    lines.push(`OVERALL SCORE: ${report.overallScore}/100`);
    lines.push(`AUTOMATION COVERAGE: ${report.automationCoverage}%`);
    lines.push('');
    lines.push('─'.repeat(60));
    lines.push('SUMMARY');
    lines.push('─'.repeat(60));
    lines.push(`  ✓ Passed:  ${report.summary.passedTests}/${report.summary.totalTests}`);
    lines.push(`  ✗ Failed:  ${report.summary.failedTests}/${report.summary.totalTests}`);
    lines.push(`  ~ Partial: ${report.summary.partialTests}/${report.summary.totalTests}`);
    lines.push(`  ? Unable:  ${report.summary.unableToTest}/${report.summary.totalTests}`);
    lines.push('');

    // Each category
    for (const cat of Object.values(report.categories)) {
        lines.push('─'.repeat(60));
        lines.push(`${cat.displayName.toUpperCase()} (Score: ${cat.score}/100)`);
        lines.push('─'.repeat(60));

        for (const test of cat.tests) {
            const statusIcon = test.status === 'pass' ? '✓' :
                test.status === 'fail' ? '✗' :
                    test.status === 'partial' ? '~' : '?';

            lines.push(`  ${statusIcon} ${test.name}`);
            lines.push(`      Accuracy: ${test.automationAccuracy}%`);
            lines.push(`      ${test.details}`);

            if (test.evidence && test.evidence.length > 0) {
                lines.push(`      Evidence:`);
                test.evidence.slice(0, 3).forEach(e => {
                    lines.push(`        - ${e}`);
                });
            }

            if (test.humanVerificationNeeded) {
                lines.push(`      ⚠ Human verification recommended`);
            }
            lines.push('');
        }
    }

    lines.push('═'.repeat(60));
    lines.push('  END OF REPORT');
    lines.push('═'.repeat(60));

    return lines.join('\n');
}

/**
 * Test methodology explanations for each test
 */
export const TEST_METHODOLOGIES: Record<string, {
    approach: string;
    limitations: string[];
    accuracy: string;
}> = {
    tabOrder: {
        approach: 'Compare Tab key navigation order against visual element positions (top-to-bottom, left-to-right). We get bounding boxes of all focusable elements and check if Tab order follows the visual flow.',
        limitations: [
            'Cannot account for intentionally custom tab orders',
            'Visual position detection may be inaccurate for complex layouts',
            'Nested scrollable containers may affect results',
        ],
        accuracy: '~85%',
    },
    focusVisible: {
        approach: 'Programmatically focus each element and analyze computed CSS styles for outline, box-shadow, or border changes that indicate focus state.',
        limitations: [
            'Cannot determine if focus indicator is visually obvious to humans',
            'Custom focus styles may not be detected',
            'Pseudo-element focus styles are harder to detect',
        ],
        accuracy: '~90%',
    },
    skipLinks: {
        approach: 'Find anchor elements with href patterns like "#main" or "#content", click them, and verify focus moves to the target element.',
        limitations: [
            'Skip links hidden until focused may be missed',
            'Custom skip link implementations may not be detected',
        ],
        accuracy: '~95%',
    },
    modalFocusTrap: {
        approach: 'Locate elements with role="dialog" or aria-modal="true", tab through their contents, and verify focus stays within the modal boundaries.',
        limitations: [
            'Cannot open modals that require user interaction',
            'Modals implemented without ARIA may be missed',
            'JavaScript-based focus management may behave differently',
        ],
        accuracy: '~75%',
    },
    noKeyboardTraps: {
        approach: 'Tab through all focusable elements with a timeout. If focus stays on the same element for multiple Tab presses, a keyboard trap is detected.',
        limitations: [
            'May not catch traps that require specific key combinations',
            'Interactive widgets (date pickers, etc.) may trigger false positives',
        ],
        accuracy: '~80%',
    },
    pageTitle: {
        approach: 'Check that document.title exists, is not empty, is more than just the domain name, and has reasonable length (10-100 chars).',
        limitations: [
            'Cannot verify the title is actually meaningful or accurately describes the page',
            'Single-page apps may not update title on navigation',
        ],
        accuracy: '~95%',
    },
    headingStructure: {
        approach: 'Extract all h1-h6 elements, verify at least one h1 exists, check no heading levels are skipped, and ensure headings are not empty.',
        limitations: [
            'Cannot verify headings actually describe their sections',
            'Visual headings without heading elements are missed',
        ],
        accuracy: '~90%',
    },
    formLabels: {
        approach: 'For each form input, check for associated label via: <label for="id">, aria-label, aria-labelledby, or parent label element.',
        limitations: [
            'Cannot verify label text is actually descriptive',
            'Placeholder-only labels are flagged but may be acceptable in some contexts',
        ],
        accuracy: '~95%',
    },
    errorAnnouncements: {
        approach: 'Look for elements with role="alert", aria-live attributes, or error containers near form fields.',
        limitations: [
            'Cannot test actual screen reader announcement behavior',
            'Requires error state to be visible (may need form submission)',
            'Dynamic errors are hard to trigger automatically',
        ],
        accuracy: '~70%',
    },
    liveRegions: {
        approach: 'Count elements with aria-live attributes and roles that create implicit live regions (status, alert, log).',
        limitations: [
            'Cannot verify live regions actually update',
            'Cannot test announcement timing or verbosity',
        ],
        accuracy: '~65%',
    },
    voiceControl: {
        approach: 'Verify all buttons and links have accessible names that contain "speakable" text (letters, not just icons).',
        limitations: [
            'Cannot test actual voice recognition',
            'Some icon-only buttons may be intentional (with aria-label)',
        ],
        accuracy: '~85%',
    },
    zoomUsable: {
        approach: 'Simulate 200% zoom by halving viewport size, check for horizontal scrolling and content overflow.',
        limitations: [
            'Viewport simulation differs from browser zoom',
            'Cannot test touch target sizes',
            'Some responsive layouts may pass incorrectly',
        ],
        accuracy: '~75%',
    },
    highContrast: {
        approach: 'Check for forced-colors media query support and elements that rely solely on background images without text alternatives.',
        limitations: [
            'Cannot simulate Windows High Contrast Mode',
            'Testing forced-colors requires actual media query evaluation',
        ],
        accuracy: '~60%',
    },
    focusIndicatorVisible: {
        approach: 'Focus each element, extract focus indicator color, and calculate contrast ratio against background (WCAG requires 3:1).',
        limitations: [
            'Complex focus indicators may not be detected',
            'Background color detection is simplified',
        ],
        accuracy: '~85%',
    },
    labelsMatch: {
        approach: 'Compare visible text content with computed accessible name (aria-label, aria-labelledby). Flag mismatches per WCAG 2.5.3.',
        limitations: [
            'Case sensitivity may cause false positives',
            'Truncated visible text may match differently',
        ],
        accuracy: '~90%',
    },
    errorMessagesClear: {
        approach: 'Find error message elements and analyze text for actionable language patterns vs generic messages like "Error" or "Invalid".',
        limitations: [
            'Cannot determine if message is clear to users',
            'Multi-language support not considered',
        ],
        accuracy: '~70%',
    },
    instructionsClear: {
        approach: 'Check for fieldset/legend grouping, instructional text before form fields, and required field indicators.',
        limitations: [
            'Cannot verify instructions are understandable',
            'Visual position may differ from DOM order',
        ],
        accuracy: '~80%',
    },
};
