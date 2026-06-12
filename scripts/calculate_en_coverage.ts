
import { EN_301_549_CLAUSES } from './lib/en-301-549-data';

const total = EN_301_549_CLAUSES.length;
const automated = EN_301_549_CLAUSES.filter(c => c.type === 'automated').length;
const manual = EN_301_549_CLAUSES.filter(c => c.type === 'manual').length;
const webApplicable = EN_301_549_CLAUSES.filter(c => c.webApplicable);
const totalWeb = webApplicable.length;
const automatedWeb = webApplicable.filter(c => c.type === 'automated').length;

console.log(`\n=== EN 301 549 COVERAGE STATISTICS ===`);
console.log(`Total Clauses: ${total}`);
console.log(`Automated Clauses: ${automated}`);
console.log(`Manual Clauses: ${manual}`);
console.log(`Total Coverage: ${((automated / total) * 100).toFixed(1)}%`);

console.log(`\n--- Web Applicable Only ---`);
console.log(`Total Web Clauses: ${totalWeb}`);
console.log(`Automated Web Clauses: ${automatedWeb}`);
console.log(`Web Coverage: ${((automatedWeb / totalWeb) * 100).toFixed(1)}%`);

console.log(`\n--- Detailed Breakdown ---`);
EN_301_549_CLAUSES.forEach(c => {
    console.log(`[${c.type.toUpperCase()}] ${c.id}: ${c.title} (Web: ${c.webApplicable})`);
});
