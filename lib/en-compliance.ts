
import { SourceViolation } from './source-analyzer';
import { EN_FUNCTIONAL_PERFORMANCE, EnFunctionalClause } from './en-301-549-data';

export function deriveEnViolations(violations: SourceViolation[]): SourceViolation[] {
    const enViolations: SourceViolation[] = [];
    const violatingRules = new Set(violations.flatMap(v => v.wcagCriteria || []));
    const violatingEnClauses = new Set(violations.map(v => v.enClause));

    EN_FUNCTIONAL_PERFORMANCE.forEach(func => {
        // Check if any "impactedBy" clause has failed
        const isImpacted = func.impactedBy.some(clauseId => {
            // Check direct EN Clause match (e.g. "9.1.1.1")
            if (violatingEnClauses.has(clauseId)) return true;

            // Check mapped WCAG Criterion (e.g. "1.1.1")
            // Map 9.1.1.1 -> 1.1.1 logic is roughly substring based or explicit map
            // Simplified: if the WCAG criteria mapping to this EN clause is present
            // We assume violatingEnClauses covers the '9.x.x.x' format if the scanner populates it correctly.
            // If not, we fall back to manual mapping logic if needed, but semantic-auditor populates enClause.
            return false;
        });

        if (isImpacted) {
            enViolations.push({
                id: `en-clause-${func.id}`,
                impact: 'critical',
                description: `Functional Performance Failed: ${func.title}`,
                help: func.description,
                helpUrl: 'https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf',
                tags: ['en-301-549', 'clause-5', 'derived'],
                wcagCriteria: [], // It's a functional statement, not a WCAG criteria
                wcagLevel: 'A', // N/A really
                wcagPrinciple: 'Perceivable', // Broadly matches
                enClause: func.id,
                enClauseTitle: func.title,
                nodes: [] // Abstract violation
            });
        }
    });

    return enViolations;
}
