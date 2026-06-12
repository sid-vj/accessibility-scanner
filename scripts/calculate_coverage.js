
const { EN_301_549_CLAUSES } = require('./lib/en-301-549-data.ts');

const total = EN_301_549_CLAUSES.length;
const automated = EN_301_549_CLAUSES.filter(c => c.type === 'automated').length;
const manual = EN_301_549_CLAUSES.filter(c => c.type === 'manual').length;

console.log(`Total Clauses: ${total}`);
console.log(`Automated: ${automated}`);
console.log(`Manual: ${manual}`);
console.log(`Automated %: ${(automated / total) * 100}`);

// List Automated Clauses for Confirmation
console.log("\nAutomated Clauses:");
EN_301_549_CLAUSES.filter(c => c.type === 'automated').forEach(c => {
    console.log(`- ${c.id}: ${c.title}`);
});
