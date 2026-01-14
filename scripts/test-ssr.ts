
import { scanUrl } from '../lib/ssr-scanner';

// Mock global fetch
const MOCK_HTML = `
<!DOCTYPE html>
<html>
<head><title>Test Page</title></head>
<body class="bg-gray-900"> <!-- Dark Background from Layout -->
    <main>
        <div id="root">
             <!-- Component with text-white (would fail in isolation, passes here) -->
             <div class="p-4">
                <p class="text-white">
                    This text is white on a dark inherited background.
                    SSR Analyzer should see the 'bg-gray-900' from body.
                </p>
             </div>
             
             <!-- Explicit Failure -->
             <div class="bg-white">
                <p class="text-gray-100">
                    This text is invisible (100 on white).
                </p>
             </div>
        </div>
    </main>
</body>
</html>
`;

// @ts-ignore
global.fetch = async (url: string) => {
    console.log(`[MOCK] Fetching ${url}`);
    return {
        ok: true,
        status: 200,
        statusText: 'OK',
        text: async () => MOCK_HTML
    };
};

async function testSSR() {
    console.log('--- STARTING SSR CHECK (Cross-File Context) ---');

    // 1. Run Scan
    const result = await scanUrl('https://localhost:3000/mock-test');

    if (!result) {
        console.error('Scan failed to return result');
        return;
    }

    console.log('\n--- VIOLATIONS FOUND ---');
    result.violations.forEach(v => {
        console.log(`[${v.impact.toUpperCase()}] ${v.id}`);
        v.nodes.forEach(n => console.log(`  - ${n.failureSummary}`));
    });

    console.log('\n--- VERIFICATION ---');

    // Check for False Positive on Good Contrast
    const falsePositive = result.violations.find(v =>
        v.id === 'color-contrast' &&
        v.nodes.some(n => n.failureSummary.includes('Text: #ffffff'))
    );

    if (!falsePositive) {
        console.log('✅ PASS: text-white on inherited bg-gray-900 was NOT flagged.');
        console.log('   (Proof that SSR solves Cross-File Context)');
    } else {
        console.log('❌ FAIL: Valid contrast was flagged (Inheritance missed).');
    }

    // Check for True Positive on Bad Contrast
    const truePositive = result.violations.find(v =>
        v.id === 'color-contrast' &&
        v.nodes.some(n => n.failureSummary.includes('Text: #f3f4f6')) // gray-100
    );

    if (truePositive) {
        console.log('✅ PASS: Invisible text was correctly flagged.');
    } else {
        console.log('❌ FAIL: Invisible text was missed.');
    }
}

testSSR();
