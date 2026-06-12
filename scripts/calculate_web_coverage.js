
const { EN_301_549_CLAUSES } = require('./lib/en-301-549-data.ts');

const webApplicable = EN_301_549_CLAUSES.filter(c => c.webApplicable);
const totalWeb = webApplicable.length;
const automatedWeb = webApplicable.filter(c => c.type === 'automated').length;

console.log(`Total Web-Applicable Clauses: ${totalWeb}`);
console.log(`Automated Web Clauses: ${automatedWeb}`);
console.log(`Web Coverage %: ${(automatedWeb / totalWeb) * 100}`);
