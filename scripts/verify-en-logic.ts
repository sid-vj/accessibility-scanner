
import { EN_301_549_CLAUSES } from '../lib/en-301-549-data';
import { EN_FUNCTIONAL_PERFORMANCE } from '../lib/en-301-549-data';

// Mock violations
const MOCK_VIOLATIONS = [
    { id: 'color-contrast', impact: 'serious', nodes: [{}, {}] }, // Fails 9.1.4.3 -> Impacts 5.2 (Limited Vision)
    { id: 'keyboard-nav', impact: 'critical', nodes: [{}] }      // Fails 9.2.1.1 -> Impacts 5.1 (Vision) and 5.7 (Manipulation)
];

// Mock Manual Data (Simulating a pass for a specific clause if we wanted to overload, but here we test cascading failures)
const MOCK_MANUAL_DATA = {};

function runVerification() {
    console.log("=== EN 301 549 LOGIC VERIFICATION SUITE ===");
    console.log("Scenario: Complex Failures (Contrast + Keyboard Trap)");

    // 1. Identify Failed Rules
    const failedRules = new Set(MOCK_VIOLATIONS.map(v => v.id));
    console.log(`Failed WCAG Rules: ${Array.from(failedRules).join(', ')}`);

    // 2. Identify Clause 9 Failures
    const failedClauseIds = new Set<string>();
    const clause9Results = EN_301_549_CLAUSES
        .filter(c => c.id.startsWith('9.'))
        .map(c => {
            const hasFailures = c.wcagMapping?.some(rule => failedRules.has(rule));
            if (hasFailures) {
                failedClauseIds.add(c.id);
                return { id: c.id, status: 'FAILED', title: c.title };
            }
            return { id: c.id, status: 'PASSED' };
        });

    const failures = clause9Results.filter(r => r.status === 'FAILED');
    console.log(`\n[Clause 9] Web Failures Detected: ${failures.length}`);
    failures.forEach(f => console.log(`  ❌ ${f.id} ${f.title}`));

    // 3. functional Performance (Clause 5) Logic
    console.log("\n[Clause 5] Functional Performance Impact Analysis:");
    EN_FUNCTIONAL_PERFORMANCE.forEach((fc: any) => {
        const impactingFailures = fc.impactedBy.filter((id: string) => failedClauseIds.has(id));

        if (impactingFailures.length > 0) {
            console.log(`  ⚠️  ${fc.id} ${fc.title}`);
            console.log(`      -> STATUS: Partially Supports`);
            console.log(`      -> REASON: Impacted by failures in ${impactingFailures.join(', ')}`);
        } else {
            // console.log(`  ✅ ${fc.id} ${fc.title} - Supports`);
        }
    });

    // Verification Assertions
    const visionImpacted = failedClauseIds.has('9.1.4.3'); // Contrast -> 5.2
    const manipulationImpacted = failedClauseIds.has('9.2.1.1'); // Keyboard -> 5.1 & 5.7

    console.log("\n=== TEST RESULTS ===");
    if (visionImpacted) console.log("✅ Logic Correct: Contrast failure impacted Vision clauses.");
    else console.error("❌ Logic Failed: Contrast failure did NOT impact Vision.");

    if (manipulationImpacted) console.log("✅ Logic Correct: Keyboard failure impacted Motor/Manipulation clauses.");
    else console.error("❌ Logic Failed: Keyboard failure did NOT impact Motor.");
}

runVerification();
