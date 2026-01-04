import { type EnClauseDefinition, EN_301_549_DEFINITIONS, type EnRiskLevel, type EnscanLayer } from './definitions';
import { StructuralAnalyzer, type StructuralViolation } from './layers/structural';
import { FunctionalFlowEngine, type FunctionalViolation } from './layers/functional';
import { type Page } from 'playwright';

export type ComplianceStatus =
    | 'PASS_VERIFIED'   // Fully validated
    | 'PASS_INHERITED'  // Passed via WCAG mapping
    | 'FAIL'            // Failed validation
    | 'INCONCLUSIVE'    // Requires manual check
    | 'NOT_APPLICABLE'; // e.g. Hardware clauses

export interface EnClauseResult {
    clauseId: string;
    title: string;
    description: string;
    status: ComplianceStatus;
    risk: EnRiskLevel;
    wcagViolations?: string[];
    structuralViolations?: StructuralViolation[];
    functionalViolations?: FunctionalViolation[];
    manualCheckGuidance?: string;
    reasons?: string[];
}

export interface EnComplianceResult {
    summary: {
        score: number;
        riskScore: string;
        complianceStatus: string;
        manualChecksPending: number;
    };
    clauses: EnClauseResult[];
}

export class EnComplianceEngine {

    /**
     * Main Entry Point: Evaluate specific URL against EN 301 549
     * @param axeResults - The JSON output from axe-core
     * @param page - (Optional) Playwright Page object for Layer 2 & 3 analysis
     */
    static async evaluate(axeResults: any, page?: Page): Promise<EnComplianceResult> {
        let passedForWebCount = 0;
        let pendingManualCount = 0;

        const clauseResults: EnClauseResult[] = [];
        const failedRuleIds = new Set<string>();

        // 1. Ingest Axe Failures (Layer 1)
        if (axeResults && axeResults.violations) {
            axeResults.violations.forEach((v: any) => {
                failedRuleIds.add(v.id);
            });
        }

        // 2. Run Structural Analysis (Layer 2)
        let structuralViolationsMap = new Map<string, StructuralViolation[]>();
        let functionalViolationsMap = new Map<string, FunctionalViolation[]>();
        let riskScoreVal: EnRiskLevel = 'low';

        if (page) {
            try {
                // Layer 2: Structural
                const structAnalyzer = new StructuralAnalyzer(page);
                const structuralResults = await structAnalyzer.analyze();

                structuralResults.forEach(v => {
                    if (v.clauseId) {
                        const existing = structuralViolationsMap.get(v.clauseId) || [];
                        existing.push(v);
                        structuralViolationsMap.set(v.clauseId, existing);
                    }
                    updateRisk(v.risk);
                });

                // Layer 3: Functional Flows
                const funcEngine = new FunctionalFlowEngine(page);
                const functionalResults = await funcEngine.analyze();

                functionalResults.forEach(v => {
                    if (v.clauseId) {
                        const existing = functionalViolationsMap.get(v.clauseId) || [];
                        existing.push(v);
                        functionalViolationsMap.set(v.clauseId, existing);
                    }
                    updateRisk(v.risk);
                });

            } catch (e) {
                console.error('[EnEngine] Dynamic analysis failed:', e);
            }
        }

        function updateRisk(risk: EnRiskLevel) {
            if (risk === 'critical') riskScoreVal = 'critical';
            else if (risk === 'high' && riskScoreVal !== 'critical') riskScoreVal = 'high';
            else if (risk === 'medium' && riskScoreVal === 'low') riskScoreVal = 'medium';
        }

        // 3. Evaluate each EN Clause
        EN_301_549_DEFINITIONS.forEach((clause: EnClauseDefinition) => {
            const result = this.evaluateClause(clause, failedRuleIds, structuralViolationsMap, functionalViolationsMap);

            clauseResults.push({
                ...result,
                clauseId: clause.id,
                title: clause.title,
                description: clause.description,
                manualCheckGuidance: clause.requiredManualCheck
            });

            if (result.status === 'PASS_VERIFIED') passedForWebCount++;
            if (result.status === 'PASS_INHERITED') passedForWebCount++;
            if (result.status === 'INCONCLUSIVE') pendingManualCount++;
        });

        // 4. Calculate Score & Status
        let score = 0;
        const totalClauses = EN_301_549_DEFINITIONS.length;
        if (totalClauses > 0) {
            score = Math.floor((passedForWebCount / totalClauses) * 100);
        }

        let finalRiskScore = riskScoreVal.toUpperCase();
        const hasCriticalFailures = clauseResults.some(c => c.status === 'FAIL' && c.risk === 'critical');
        if (hasCriticalFailures) finalRiskScore = 'CRITICAL';

        const complianceStatus = pendingManualCount > 0
            ? "Compliance Incomplete"
            : (score === 100 ? "Compliant" : "Non-Compliant");

        return {
            summary: {
                score,
                riskScore: finalRiskScore,
                complianceStatus,
                manualChecksPending: pendingManualCount
            },
            clauses: clauseResults
        };
    }

    private static evaluateClause(
        clause: EnClauseDefinition,
        failedRuleIds: Set<string>,
        structuralViolationsMap: Map<string, StructuralViolation[]>,
        functionalViolationsMap: Map<string, FunctionalViolation[]>
    ): {
        status: ComplianceStatus;
        risk: EnRiskLevel;
        reasons: string[];
        wcagViolations?: string[];
        structuralViolations?: StructuralViolation[];
        functionalViolations?: FunctionalViolation[];
    } {
        const reasons: string[] = [];
        const structViolations = structuralViolationsMap.get(clause.id);
        const funcViolations = functionalViolationsMap.get(clause.id);

        // A. Functional Failures (Layer 3 - User Flow)
        if (funcViolations && funcViolations.length > 0) {
            funcViolations.forEach(v => reasons.push(`Functional Failure: ${v.description} (Step: ${v.step})`));
            return {
                status: 'FAIL',
                risk: 'critical', // Functional failures are almost always critical blockers
                reasons,
                structuralViolations: structViolations, // Include if any
                functionalViolations: funcViolations
            };
        }

        // B. Structural Failures (Layer 2 - Code Logic)
        if (structViolations && structViolations.filter(v => v.status === 'fail').length > 0) {
            structViolations.forEach(sv => reasons.push(`Structural Failure: ${sv.description}`));
            return {
                status: 'FAIL',
                risk: clause.riskLevel === 'critical' || structViolations.some(v => v.risk === 'critical') ? 'critical' : clause.riskLevel,
                reasons,
                structuralViolations: structViolations
            };
        }

        // C. WCAG Mapping Failures (Layer 1 - Static)
        if (clause.wcagMapping && clause.wcagMapping.length > 0) {
            const failures = clause.wcagMapping.filter(id => failedRuleIds.has(id));
            if (failures.length > 0) {
                failures.forEach(id => reasons.push(`Failed Rule: ${id}`));
                return {
                    status: 'FAIL',
                    risk: clause.riskLevel,
                    reasons,
                    wcagViolations: failures
                };
            }
        }

        // D. Manual Requirement (Layer 5)
        if (clause.requiredManualCheck || clause.classification === 'Manual-Only' || clause.classification === 'Process-Based') {
            reasons.push("Requires manual verification.");
            return {
                status: 'INCONCLUSIVE',
                risk: clause.riskLevel,
                reasons
            };
        }

        // E. Pass
        return {
            status: clause.classification === 'WCAG-Inherited' ? 'PASS_INHERITED' : 'PASS_VERIFIED',
            risk: 'low',
            reasons: ['Passed automated checks.']
        };
    }
}
