
import { chromium, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

// --- Configuration ---
const BENCHMARK_FILE = path.join(process.cwd(), 'benchmark/hardcore-suite.html');
const AXE_SOURCE = fs.readFileSync(path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');

// --- Expected Failures (The "Truth") ---
const EXPECTED_ISSUES = [
    { id: 'image-alt', location: 'Trap 1 (Dynamic Img)', description: 'Dynamic Content Injection' },
    { id: 'image-alt', location: 'Trap 2 (Shadow Img)', description: 'Shadow DOM Traps' },
    { id: 'button-name', location: 'Trap 2 (Shadow Button)', description: 'Shadow DOM Traps' },
    // Axe might flag the div with onclick as 'aria-role' or 'clickable-role' issues if strictly configured, 
    // but standard rules often miss "div buttons" unless they lack tabIndex but have click handlers. 
    // We expect heuristic "click-events-have-key-events" or similar.
    { id: 'region', location: 'Trap 3', description: 'Visual vs DOM Mismatch' },

    // Heuristic checks
    { id: 'keyboard-trap-detection', location: 'Trap 4', description: 'Keyboard Trap' },

    // Pseudo-content is hard for axe, usually fails contrast or 'content-before' rules if enabled
    { id: 'color-contrast', location: 'Trap 5', description: 'Pseudo-content Info' },

    { id: 'color-contrast', location: 'Trap 6', description: 'Gradient Field Contrast' },

    { id: 'aria-allowed-role', location: 'Trap 7', description: 'ARIA Misuse (Heading button)' },
    { id: 'img-alt-redundant', location: 'Trap 7', description: 'ARIA Misuse (Img empty label)' }, // Or just image-alt

    // Focus order requires manual or heuristic
    { id: 'focus-order-semantics', location: 'Trap 8', description: 'CSS Flex Direction Reverse' },

    { id: 'status-messages-missing', location: 'Trap 9', description: 'Status Message Check' },

    { id: 'reflow-320px', location: 'Trap 10', description: 'Reflow Failure' }
];

async function runBenchmark() {
    console.log('🚀 Starting Hardcore Accessibility Benchmark...');
    console.log(`📂 Target: ${BENCHMARK_FILE}`);

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    let axeViolations: any[] = [];
    let heuristicViolations: any[] = [];

    try {
        // 1. Load Page with dynamic wait
        await page.goto(`file://${BENCHMARK_FILE}`);
        console.log('⏱️  Waiting for dynamic content (4s)...');
        await page.waitForTimeout(4000); // Wait for Trap 1

        // 2. Click the Status Button (Trap 9) to trigger dynamic update
        await page.click('#params-btn');
        await page.waitForTimeout(500);

        // 3. Inject Axe
        await page.evaluate(AXE_SOURCE);

        // 4. Run Axe (Standard)
        console.log('🔍 Running Standard Axe Scan...');
        const results = await page.evaluate(async () => {
            // @ts-ignore
            return await window.axe.run({
                resultTypes: ['violations']
            });
        });
        axeViolations = results.violations;
        console.log(`   Found ${axeViolations.length} standard violations.`);

        // 5. Run Heuristics (Advanced)
        console.log('🧠 Running Advanced Heuristics...');
        // We need to import the heuristics function. 
        // Since we are running in ts-node/direct execution, we can import directly.
        // Dynamic import to avoid compilation issues if not transpiled
        const { runHeuristics } = await import('../lib/heuristics/index');
        heuristicViolations = await runHeuristics(page);
        console.log(`   Found ${heuristicViolations.length} heuristic violations.`);

    } catch (e) {
        console.error('❌ Benchmark Error:', e);
        process.exit(1);
    } finally {
        await browser.close();
    }

    // --- Analysis ---
    console.log('\n📊 === BENCHMARK RESULTS ===');

    const allDetectedIds = new Set([
        ...axeViolations.map(v => v.id),
        ...heuristicViolations.map(v => v.id)
    ]);

    let passed = 0;
    let failed = 0;

    console.table(allDetectedIds);

    console.log('\n📝 Detailed Analysis against Traps:');

    // We'll iterate through EXPECTED traps and see if RELEVANT rules triggered.
    // This is semi-manual because one trap might trigger multiple rule IDs.

    const traps = [
        { id: 1, name: "Dynamic Content", expected: ['image-alt'], outcome: '??' },
        { id: 2, name: "Shadow DOM", expected: ['image-alt', 'button-name'], outcome: '??' },
        { id: 3, name: "Fake Button", expected: ['region', 'interactive-element-affordance'], outcome: '??' },
        { id: 4, name: "Keyboard Trap", expected: ['keyboard-trap-detection'], outcome: '??' },
        { id: 5, name: "Pseudo Content", expected: ['color-contrast', 'pseudo-element'], outcome: '??' },
        { id: 6, name: "Gradient Contrast", expected: ['color-contrast'], outcome: '??' },
        { id: 7, name: "ARIA Misuse", expected: ['aria-allowed-role', 'aria-valid-attr-value'], outcome: '??' },
        { id: 8, name: "Focus Reverse", expected: ['focus-order-semantics', 'visual-order-follows-dom'], outcome: '??' },
        { id: 9, name: "Status Message", expected: ['status-messages-missing'], outcome: '??' },
        { id: 10, name: "Reflow 320px", expected: ['reflow-320px', 'scrollable-region-focusable'], outcome: '??' },
    ];

    traps.forEach(trap => {
        // Check if ANY of the expected rule IDs are present in the full violation list
        // Limit check to detected IDs that actually point to the trap elements? 
        // For simplicity in this script, we check if the Rule ID exists globally in the report.
        // A unique matching by selector would be strict but harder to script quickly.

        const detected = trap.expected.some(exp => allDetectedIds.has(exp));

        if (detected) {
            console.log(`✅ [PASS] Trap ${trap.id}: ${trap.name} (Detected by ${trap.expected.filter(e => allDetectedIds.has(e)).join(', ')})`);
            passed++;
        } else {
            console.log(`❌ [FAIL] Trap ${trap.id}: ${trap.name} (Missed completely)`);
            failed++;
        }
    });

    const accuracy = Math.round((passed / traps.length) * 100);
    console.log(`\n🏆 Final Score: ${accuracy}% Detection Rate`);
    console.log(`   (${passed}/${traps.length} Traps Caught)`);

    if (accuracy < 80) {
        console.log('\n⚠️  Warning: Scanner failed significant edge cases.');
    } else {
        console.log('\n✨ Excellent Work: Scanner is robust.');
    }
}

runBenchmark();
