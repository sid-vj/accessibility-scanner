
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

async function runAudit() {
    console.log("Starting Audit of Accessify AI Compliance Engine Logic...");

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const testFilePath = path.join(process.cwd(), 'tests/synthetic/violations.html');
    const fileUrl = `file://${testFilePath}`;

    console.log(`Loading test file: ${fileUrl}`);
    await page.goto(fileUrl);

    // Inject axe-core (mimicking worker)
    const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
    const axeSource = fs.readFileSync(axeCorePath, 'utf8');
    await page.evaluate(axeSource);

    // DEBUG: List available rules
    const rules = await page.evaluate(() => {
        // @ts-ignore
        return window.axe.getRules().map(r => r.ruleId);
    });
    console.log("Available Axe Rules:", rules.length);
    if (!rules.includes('click-events-have-key-events')) {
        console.error("CRITICAL: 'click-events-have-key-events' is NOT in the rule list!");
    }
    if (!rules.includes('duplicate-id')) {
        console.error("CRITICAL: 'duplicate-id' is NOT in the rule list!");
    }

    // ---------------------------------------------------------
    // SCENARIO 1: NEW Scan Worker Logic (Dynamic Tags + Rules)
    // ---------------------------------------------------------
    console.log("\n--- SCENARIO 1: NEW Scan Worker Logic ---");
    const workerResults: any = await page.evaluate(() => {
        return new Promise((resolve) => {
            // @ts-ignore
            window.axe.run({
                // Simulating default full set including best-practice
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'section508', 'best-practice'] },
                rules: {
                    'duplicate-id': { enabled: true }
                }
            }, (err: any, results: any) => {
                if (err) throw err;
                resolve(results);
            });
        });
    });

    printViolations(workerResults.violations);

    // ---------------------------------------------------------
    // SCENARIO 2: Full Scan (All Rules)
    // ---------------------------------------------------------
    console.log("\n--- SCENARIO 2: Full Scan (All Rules) ---");
    const fullResults: any = await page.evaluate(() => {
        return new Promise((resolve) => {
            // @ts-ignore
            window.axe.run({}, (err: any, results: any) => {
                if (err) throw err;
                resolve(results);
            });
        });
    });

    printViolations(fullResults.violations);

    // ---------------------------------------------------------
    // SCENARIO 3: NEW Repo Worker Logic
    // ---------------------------------------------------------
    console.log("\n--- SCENARIO 3: NEW Repo Worker Logic ---");
    const repoResults: any = await page.evaluate(() => {
        return new Promise((resolve) => {
            // @ts-ignore
            window.axe.run({
                runOnly: {
                    type: 'tag',
                    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'section508', 'best-practice']
                },
                rules: {
                    'duplicate-id': { enabled: true }
                }
            }, (err: any, results: any) => {
                if (err) throw err;
                resolve(results);
            });
        });
    });

    printViolations(repoResults.violations);

    // ---------------------------------------------------------
    // ANALYSIS
    // ---------------------------------------------------------
    const workerIds = new Set(workerResults.violations.map((v: any) => v.id));
    const repoIds = new Set(repoResults.violations.map((v: any) => v.id));
    const fullIds = new Set(fullResults.violations.map((v: any) => v.id));

    console.log("\n--- AUDIT FINDINGS ---");
    console.log(`Scan Worker Detected: ${workerIds.size} violations`);
    console.log(`Repo Worker Detected: ${repoIds.size} violations`);
    console.log(`Full Scan Detected: ${fullIds.size} violations`);

    const missedByScan = [...fullIds].filter(id => !workerIds.has(id));
    if (missedByScan.length > 0) {
        console.log(`\n[CRITICAL] Missed by SCAN WORKER:`);
        missedByScan.forEach(id => console.log(` - ${id}`));
    }

    const missedByRepo = [...fullIds].filter(id => !repoIds.has(id));
    if (missedByRepo.length > 0) {
        console.log(`\n[CRITICAL] Missed by REPO WORKER:`);
        missedByRepo.forEach(id => console.log(` - ${id}`));
    }

    // Check for specific expected violations that were NOT found in FULL scan
    const expectedButMissing = ['duplicate-id', 'click-events-have-key-events', 'aria-allowed-role'];
    const missingFromFull = expectedButMissing.filter(id => !fullIds.has(id));

    if (missingFromFull.length > 0) {
        console.log(`\n[POTENTIAL BUG] The following expected violations were NOT found even in FULL scan:`);
        missingFromFull.forEach(id => console.log(` - ${id}`));

        // DEBUG: Check if they are in 'passes' or 'inapplicable'
        console.log("\n--- DEBUGGING MISSING RULES ---");
        const debugRules = ['duplicate-id', 'click-events-have-key-events', 'aria-allowed-role'];

        // We need to access the full results object from Scenario 2
        const fullReport: any = await page.evaluate(() => {
            return new Promise((resolve) => {
                // @ts-ignore
                window.axe.run({ resultTypes: ['violations', 'passes', 'inapplicable'] }, (err: any, results: any) => {
                    resolve(results);
                });
            });
        });

        debugRules.forEach(ruleId => {
            const passed = fullReport.passes.find((r: any) => r.id === ruleId);
            const inapplicable = fullReport.inapplicable.find((r: any) => r.id === ruleId);

            if (passed) {
                console.log(`[${ruleId}] PASSED (Unexpectedly)`);
                // passed.nodes.forEach((n: any) => console.log(`   - ${n.html}`));
            } else if (inapplicable) {
                console.log(`[${ruleId}] INAPPLICABLE (Why?)`);
            } else {
                console.log(`[${ruleId}] NOT RUN (Rule might be disabled or missing)`);
            }
        });
    }

    await browser.close();
}

function printViolations(violations: any[]) {
    if (violations.length === 0) {
        console.log("No violations found.");
        return;
    }
    violations.forEach((v: any) => {
        console.log(`[${v.id}] ${v.help} (Impact: ${v.impact})`);
        v.nodes.forEach((n: any) => {
            console.log(`   Target: ${n.target}`);
        });
    });
}

runAudit().catch(console.error);
