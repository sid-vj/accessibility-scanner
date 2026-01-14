import { EN_301_549_CLAUSES, EnClause, EnStatus } from '../en-301-549-data';

export interface EnClauseResult {
    clauseId: string;
    title: string;
    description: string;
    status: 'pass' | 'fail' | 'manual_verification_required';
    wcagViolations?: string[]; // IDs of WCAG rules that caused failure
    manualCheckGuidance?: string;
}

export interface EnComplianceReport {
    summary: {
        totalClauses: number;
        passedForWeb: number;
        failed: number;
        pendingManual: number;
        complianceScore: number; // calculated conservatively
    };
    details: EnClauseResult[];
}

/**
 * Process Axe results to determine EN 301 549 compliance
 */
export function processEn301549Compliance(axeResults: any): EnComplianceReport {
    const violations = axeResults.violations || [];
    const passed = axeResults.passes || [];

    // Create a set of failed and passed rule IDs for quick lookup
    const failedRuleIds = new Set(violations.map((v: any) => v.id));
    const passedRuleIds = new Set(passed.map((p: any) => p.id));

    const clauseResults: EnClauseResult[] = [];

    let passedForWebCount = 0;
    let failedCount = 0;
    let pendingManualCount = 0;

    EN_301_549_CLAUSES.forEach((clause: EnClause) => {
        if (!clause.webApplicable) return;

        let status: 'pass' | 'fail' | 'manual_verification_required' = 'pass';
        const causingViolations: string[] = [];

        // Check WCAG mappings
        if (clause.wcagMapping && clause.wcagMapping.length > 0) {
            const relevantFailures = clause.wcagMapping.filter(ruleId => failedRuleIds.has(ruleId));

            if (relevantFailures.length > 0) {
                if (clause.type === 'logic') {
                    // Logic Triggered (e.g. Media found) -> Verification Required
                    status = 'manual_verification_required';
                } else {
                    status = 'fail';
                    causingViolations.push(...relevantFailures);
                }
            }
        }

        // Specific Logic for Manual types
        // If status is still 'pass' (default)
        if (status === 'pass') {
            if (clause.type === 'manual') {
                status = 'manual_verification_required';
            }
            // For 'logic', if we didn't hit the trigger above, it remains 'pass' (Not Applicable)
        }

        // Special handling: If type is 'automated' and no failures found, it is 'pass'
        // But for 'manual', even if WCAG passes, specific manual check is needed.

        clauseResults.push({
            clauseId: clause.id,
            title: clause.title,
            description: clause.description,
            status: status,
            wcagViolations: causingViolations.length > 0 ? causingViolations : undefined,
            manualCheckGuidance: clause.requiredManualCheck
        });

        if (status === 'fail') failedCount++;
        else if (status === 'pass') passedForWebCount++;
        else pendingManualCount++;
    });

    const totalWebClauses = passedForWebCount + failedCount + pendingManualCount;

    // Conservative scoring: Manual pending doesn't count as full pass, but doesn't deduct like fail
    // Or maybe it strictly shouldn't count as pass.
    // Score = (Passed / Total) * 100
    // "Compliance Incomplete" means score is provisional or capped.
    const score = totalWebClauses > 0 ? Math.floor((passedForWebCount / totalWebClauses) * 100) : 0;

    return {
        summary: {
            totalClauses: totalWebClauses,
            passedForWeb: passedForWebCount,
            failed: failedCount,
            pendingManual: pendingManualCount,
            complianceScore: score
        },
        details: clauseResults
    };
}
