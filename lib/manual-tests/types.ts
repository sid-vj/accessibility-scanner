/**
 * Manual Test Suite - Shared Types
 * 
 * Types for the automated manual accessibility test suite.
 */

export type TestStatus = 'pass' | 'fail' | 'partial' | 'unable';

export interface TestResult {
    id: string;
    name: string;
    category: 'keyboardNavigation' | 'screenReader' | 'visual' | 'reflow' | 'motion' | 'forms' | 'timing' | 'pointer' | 'cognitive' | 'media' | 'assistiveTech' | 'taskFlow' | 'contentFocus' | 'wcag22' | 'en301549';
    status: TestStatus;
    automationAccuracy: number;  // 0-100, how reliable this automated test is
    details: string;
    evidence?: string[];  // CSS selectors or descriptions of issues found
    humanVerificationNeeded: boolean;
    enClause?: string; // e.g. "9.1.1.1" or "12.1.2"
}

export interface CategoryResult {
    category: string;
    displayName: string;
    score: number;  // 0-100
    passedCount: number;
    totalCount: number;
    tests: TestResult[];
}

export interface ManualTestReport {
    url: string;
    timestamp: Date;
    overallScore: number;  // 0-100
    automationCoverage: number;  // % of tests that could be run
    categories: {
        keyboardNavigation: CategoryResult;
        screenReader: CategoryResult;
        visual: CategoryResult;
        reflow: CategoryResult;
        motion: CategoryResult;
        forms: CategoryResult;
        timing: CategoryResult;
        pointer: CategoryResult;
        cognitive: CategoryResult;
        media: CategoryResult;
        assistiveTech: CategoryResult;
        taskFlow: CategoryResult;
        contentFocus: CategoryResult; // Legacy, merge into others where appropriate or keep
        wcag22: CategoryResult; // Legacy
        en301549?: CategoryResult;
    };
    summary: {
        totalTests: number;
        passedTests: number;
        failedTests: number;
        partialTests: number;
        unableToTest: number;
    };
}

export interface TestContext {
    page: import('playwright').Page;
    url: string;
}

// Helper to calculate weighted score from test results
export function calculateCategoryScore(tests: TestResult[]): number {
    if (tests.length === 0) return 0;

    let totalWeight = 0;
    let weightedScore = 0;

    tests.forEach(test => {
        const weight = test.automationAccuracy / 100;
        totalWeight += weight;

        let score = 0;
        if (test.status === 'pass') score = 100;
        else if (test.status === 'partial') score = 50;
        else if (test.status === 'unable') score = 0; // Don't count against
        // fail = 0

        weightedScore += score * weight;
    });

    return totalWeight > 0 ? Math.round(weightedScore / totalWeight) : 0;
}
