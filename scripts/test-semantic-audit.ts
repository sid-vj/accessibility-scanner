
import 'dotenv/config'; // Load env before other imports
import { harvestContent } from '../lib/semantic-harvester';
import { auditSemantics } from '../lib/semantic-auditor';

// Mock component with semantic failures
const MOCK_BAD_SEMANTICS = `
<div>
    <!-- 1.1.1 Failure: Bad Alt Text -->
    <img src="logo.png" alt="logo.png" />
    <img src="photo.jpg" alt="image" />
    
    <!-- 2.4.4 Failure: Ambiguous Link -->
    <p>
        To learn more about our services, <a href="/services">click here</a>.
    </p>

    <!-- 2.4.2 Failure: Bad Title would be in <head> usually, but let's test title parsing -->
    <head>
        <title>Untitled Document</title>
    </head>

    <!-- 2.4.6 Failure: Empty Heading (Static check usually, but let's see if harvester picks it up) -->
    <h1></h1>
</div>
`;

async function testSemanticAudit() {
    console.log('--- 🧠 STARTING SEMANTIC AI AUDIT ---');

    // 1. Harvest
    console.log('1. Harvesting Content...');
    const harvested = harvestContent(MOCK_BAD_SEMANTICS);

    console.log(`   - Images found: ${harvested.images.length}`);
    console.log(`   - Links found: ${harvested.links.length}`);
    console.log(`   - Title found: "${harvested.title}"`);

    // 2. Audit
    console.log('\n2. Sending to AI (Gemini)...');
    try {
        const violations = await auditSemantics(harvested, 'mock-file.html');

        console.log(`\n--- VIOLATIONS FOUND: ${violations.length} ---`);
        violations.forEach(v => {
            console.log(`[${v.id}] ${v.description}`);
            v.nodes.forEach(n => console.log(`  - Target: ${n.target} | HTML: ${n.html.trim()} \n  - Reason: ${n.failureSummary}`));
        });

        // Verification Logic
        const altFail = violations.find(v => v.id === 'ai-alt-text-quality');
        const linkFail = violations.find(v => v.id === 'ai-link-purpose');
        const titleFail = violations.find(v => v.id === 'ai-page-title-quality');

        if (altFail && linkFail && titleFail) {
            console.log('\n✅ SUCCESSS: AI correctly identified all semantic issues!');
        } else {
            console.log('\n❌ FAILURE: AI missed some issues.');
            if (!altFail) console.log('   - Missed Bad Alt Text');
            if (!linkFail) console.log('   - Missed Ambiguous Link');
            if (!titleFail) console.log('   - Missed Bad Title');
        }

    } catch (e) {
        console.error('Audit failed:', e);
    }
}

testSemanticAudit();
