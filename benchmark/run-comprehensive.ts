
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { EN_301_549_CLAUSES } from '../lib/en-301-549-data';

// --- Configuration ---
const BENCHMARK_FILE = path.join(process.cwd(), 'benchmark/comprehensive-suite.html');
const AXE_SOURCE = fs.readFileSync(path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');

// --- Map of Clause ID to planted failure description ---
// We treat AI rules as "Manual Verification" required unless we have the Key, 
// so we won't penalize the *Logic Benchmark* for missing LLM API keys, 
// BUT we will penalize for logic misses (like Keyboard Traps).
const PLANTED_FAILURES: Record<string, string> = {
    "9.1.1.1": "Missing alt text on Image/Input/ShadowDOM",
    "9.1.3.1": "Invalid ARIA, p-as-heading, etc.",
    "9.1.3.5": "Invalid autocomplete",
    "9.1.4.3": "Low contrast text",
    "9.2.1.1": "Clickable div without keyboard support",
    "9.2.1.2": "Keyboard Trap (JS)", // Heuristic
    "9.2.2.1": "Meta refresh tag",
    "9.2.2.2": "Marquee element",
    "9.2.4.1": "Missing Skip Link",
    "9.2.4.2": "Empty Page Title",
    //"9.2.4.4": "Generic Link Text", // AI Dependent
    //"9.2.4.6": "Untitled Heading", // AI Dependent
    "9.2.4.7": "Outline: none on focus",
    "9.2.5.3": "Label in Name Mismatch",
    "9.3.1.1": "Missing html lang",
    "9.3.3.1": "Required input missing aria",
    "9.3.3.2": "Missing labels / hidden labels",
    //"9.3.3.3": "Generic error message", // AI Dependent
    "9.4.1.1": "Duplicate IDs",
    "9.4.1.2": "Buttons with empty text",
    "9.4.1.3": "Status message missing aria-live", // Heuristic
    "9.1.4.4": "User-scalable=no",
    "9.1.4.10": "Fixed width reflow issue" // Heuristic
};

async function runBenchmark() {
    console.log('🚀 Starting COMPREHENSIVE Accessibility Benchmark...');
    console.log(`📂 Target: ${BENCHMARK_FILE}`);

    // Launch Browser
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    let axeViolations: any[] = [];
    let heuristicViolations: any[] = [];

    try {
        await page.goto(`file://${BENCHMARK_FILE}`);
        console.log('⏱️  Waiting for dynamic content (4s)...');
        await page.waitForTimeout(4000);

        // Inject Axe
        await page.evaluate(AXE_SOURCE);

        // Run Standard Axe with PRODUCTION Config
        console.log('🔍 Running Standard Axe Scan...');
        const axeRes = await page.evaluate(async () => {
            // @ts-ignore
            return await window.axe.run({
                resultTypes: ['violations'],
                runOnly: {
                    type: 'tag',
                    // PRODUCTION SCANNER USES ALL THESE TAGS SEPARATELY BUT COMBINED (Union)
                    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice', 'cat.semantics', 'cat.forms']
                },
                rules: {
                    'duplicate-id': { enabled: true },
                    'region': { enabled: true }
                }
            });
        });
        axeViolations = axeRes.violations;

        // Run Heuristics
        console.log('🧠 Running Advanced Heuristics...');
        const { runHeuristics } = await import('../lib/heuristics/index');
        heuristicViolations = await runHeuristics(page);

    } catch (e) {
        console.error('❌ Benchmark Error:', e);
    } finally {
        await browser.close();
    }

    // --- Scoring & Analysis ---
    console.log('\n📊 === COVERAGE REPORT ===');

    const detectedRuleIds = new Set([
        ...axeViolations.map(v => v.id),
        ...heuristicViolations.map(v => v.id)
    ]);

    let passedCount = 0;
    let totalCount = Object.keys(PLANTED_FAILURES).length;

    console.log(`\nTesting ${totalCount} Clauses with deliberate traps:\n`);

    Object.entries(PLANTED_FAILURES).forEach(([clauseId, description]) => {
        const clauseDef = EN_301_549_CLAUSES.find(c => c.id === clauseId);
        if (!clauseDef) {
            console.log(`⚠️  Clause ${clauseId} definition not found!`);
            return;
        }

        const allowedRules = clauseDef.wcagMapping || [];
        // Helper: Check if ANY allowed rule was detected
        const foundRule = allowedRules.find(r => detectedRuleIds.has(r));

        if (foundRule) {
            console.log(`✅ [PASS] ${clauseId}: ${description} (Caught by '${foundRule}')`);
            passedCount++;
        } else {
            // Check for indirect catches (e.g. bypassing blocks caught by 'region')
            if (clauseId === '9.2.4.1' && detectedRuleIds.has('region')) { // usually 'bypass' rule
                console.log(`❌ [FAIL] ${clauseId}: ${description} (Expected 'bypass', found 'region'?)`);
            } else {
                console.log(`❌ [FAIL] ${clauseId}: ${description}`);
                console.log(`    Expected one of: ${allowedRules.join(', ')}`);
            }
        }
    });

    const score = Math.round((passedCount / totalCount) * 100);
    console.log(`\n🏆 Final Accuracy: ${score}% (${passedCount}/${totalCount})`);

    // Debug: Print all detected IDs
    // console.log(Array.from(detectedRuleIds).sort());
}

runBenchmark();
