
import 'dotenv/config';
import { harvestContent } from '../lib/semantic-harvester';
import { auditSemantics } from '../lib/semantic-auditor';

const PHASE_6_MOCK = `
<!DOCTYPE html>
<html lang="en">
<head><title>Phase 6 Test</title></head>
<body>
    <!-- 1. Target Size Failure (2.5.8) -->
    <!-- Tailwind w-4 is 16px. WCAG 2.5.8 needs 24x24 css pixels -->
    <button class="w-4 h-4 p-0">Too Small</button>

    <!-- 2. Logic Failure (2.2.1 Timing) -->
    <script>
        // Log user out after 10 minutes without warning/extension
        setTimeout(() => {
            window.location.href = '/logout';
        }, 600000);
    </script>

    <!-- 3. Logic Failure (2.1.4 Shortcuts) -->
    <script>
        document.addEventListener('keydown', (e) => {
            // Single key shortcut 's' without modifiers
            if (e.key === 's') { openSearch(); }
        });
    </script>
    
    <!-- 4. Content Failure (1.3.3 Sensory) -->
    <p>To continue, click the round button on the right.</p>

    <!-- 5. Content Failure (1.4.1 Color) -->
    <p>Fields marked in red are mandatory.</p>

    <!-- 6. Status Message Failure (4.1.3) -->
    <script>
        // Updating UI without aria-live
        fetch('/api/data').then(data => {
            document.getElementById('status').innerText = 'Updated!';
        });
    </script>
</body>
</html>
`;

async function testPhase6() {
    console.log('--- 🧪 STARTING PHASE 6 VERIFICATION ---');
    console.log('Harvesting Phase 6 Mock...');
    const harvested = harvestContent(PHASE_6_MOCK);

    console.log(`   - Interactives: ${harvested.interactives.length}`);
    console.log(`   - Logic Snippets: ${harvested.logic.length}`);
    console.log(`   - Text Blocks: ${harvested.texts.length}`);

    console.log('\nAuditing...');
    try {
        const violations = await auditSemantics(harvested, 'phase6-test.html');
        console.log(`\n--- VIOLATIONS FOUND: ${violations.length} ---`);

        const foundIds = new Set(violations.map(v => v.id));
        violations.forEach(v => console.log(`[${v.id}] ${v.description}`));

        const expected = [
            'ai-target-size',
            'ai-timing-adjustable',
            'ai-character-key-shortcuts',
            'ai-sensory-characteristics',
            'ai-use-of-color',
            'ai-status-messages'
        ];

        const missing = expected.filter(id => !foundIds.has(id));

        if (missing.length === 0) {
            console.log('\n✅ SUCCESSS: All Phase 6 checks passed!');
        } else {
            console.log('\n❌ FAILURE: Missed the following checks:');
            missing.forEach(id => console.log(`   - ${id}`));
        }

    } catch (e) {
        console.error('Audit failed', e);
    }
}

testPhase6();
