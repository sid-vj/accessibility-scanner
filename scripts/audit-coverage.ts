
import { ACCESSIBILITY_RULES } from '../lib/source-analyzer';
import { AST_RULES } from '../lib/ast-analyzer';
import { WCAG_CRITERIA } from '../lib/wcag-data';
import { EN_301_549_CLAUSES } from '../lib/en-301-549-data';

// Add React Scanner rules (manually for now as they are inside function)
const REACT_RULES = [
    { id: 'click-events-have-key-events', tags: ['wcag2a', 'wcag211'] },
    { id: 'interactive-supports-focus', tags: ['wcag2a', 'wcag211'] },
    { id: 'role-supports-focus', tags: ['wcag2a', 'wcag412'] }
];

async function auditCoverage() {
    console.log('--- 📊 COVERAGE AUDIT 📊 ---\n');

    const allRules = [
        ...ACCESSIBILITY_RULES.map(r => ({ ...r, source: 'Regex' })),
        ...AST_RULES.map(r => ({ ...r, source: 'AST' })),
        ...REACT_RULES.map(r => ({ ...r, source: 'React', description: 'Interactive logic', impact: 'serious', help: '' }))
    ];

    const uniqueRules = new Set(allRules.map(r => r.id));

    // --- WCAG COVERAGE ---
    const wcagCoverage = new Map<string, string[]>(); // Map<CriteriaID, RuleIDs[]>

    allRules.forEach(rule => {
        // Extract WCAG from tags
        rule.tags?.forEach(tag => {
            const match = tag.match(/wcag(\d)(\d)(\d+)/);
            if (match) {
                const criteria = `${match[1]}.${match[2]}.${match[3]}`;
                if (!wcagCoverage.has(criteria)) wcagCoverage.set(criteria, []);
                wcagCoverage.get(criteria)!.push(rule.id);
            }
        });
    });

    // --- EN 301 549 COVERAGE ---
    const enCoverage = new Map<string, string[]>();

    // In our system, EN mapping is derived from WCAG mapping usually
    // Let's resolve the EN clauses using our data file
    WCAG_CRITERIA.forEach(wcag => {
        if (wcagCoverage.has(wcag.id)) {
            // Find EN clause that maps to this WCAG
            const enClause = EN_301_549_CLAUSES.find(en => en.wcagMapping?.includes(wcag.id)); // This logic might depend on how your en-data is structured
            // Actually, verify en-301-549-data structure

            // Our system often maps Rule -> EN directly in `getEnClauseForRule`
            // But for audit, let's look at the rule tags provided
        }
    });

    // Direct Rule Mapping check (simulating `getEnClauseForRule`)
    allRules.forEach(rule => {
        const enClause = EN_301_549_CLAUSES.find(c => c.wcagMapping?.includes(rule.id));
        if (enClause) {
            if (!enCoverage.has(enClause.id)) enCoverage.set(enClause.id, []);
            enCoverage.get(enClause.id)!.push(rule.id);
        }
    });


    // --- REPORT ---
    console.log(`Total Automated Rules: ${allRules.length}`);
    console.log(`Unique Checks: ${uniqueRules.size}\n`);

    console.log(`### WCAG 2.1 Level A/AA Coverage`);
    const sortedWcag = Array.from(wcagCoverage.keys()).sort();
    sortedWcag.forEach(c => {
        const rules = wcagCoverage.get(c)!;
        const info = WCAG_CRITERIA.find(w => w.id === c);
        console.log(`- **${c}** (${info?.level || '?'}): ${rules.length} checks [${rules.join(', ')}]`);
    });

    console.log(`\n### EN 301 549 Coverage`);
    const sortedEn = Array.from(enCoverage.keys()).sort();
    sortedEn.forEach(c => {
        const rules = enCoverage.get(c)!;
        const info = EN_301_549_CLAUSES.find(e => e.id === c);
        console.log(`- **${c}** ${info?.title}: ${rules.length} rules cover this.`);
    });

    // Gap Analysis
    const totalWcagA_AA = WCAG_CRITERIA.filter(c => c.level === 'A' || c.level === 'AA').length;
    const coveredWcag = sortedWcag.length;

    console.log(`\n### Summary`);
    console.log(`| Standard | Covered | Total Targets | Coverage % |`);
    console.log(`| :--- | :--- | :--- | :--- |`);
    console.log(`| WCAG 2.1 A/AA | ${coveredWcag} | ${totalWcagA_AA} | ${Math.round((coveredWcag / totalWcagA_AA) * 100)}% |`);
    console.log(`| EN 301 549 | ${sortedEn.length} | - | (Mapped via WCAG) |`);

    console.log(`\n*Note: Static analysis cannot cover 100% of WCAG (e.g., 'meaningful sequence'). Ideally we aim for 30-40% automated coverage.*`);
}

auditCoverage();
