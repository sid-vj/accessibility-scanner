
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { customAxeRules } from '../lib/axe-custom-rules';

async function runBenchmark() {
    console.log("Starting Accessify AI Benchmark...");

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const testFilePath = path.join(process.cwd(), 'tests/benchmark/suite.html');
    const fileUrl = `file://${testFilePath}`;

    console.log(`Loading benchmark suite: ${fileUrl}`);
    await page.goto(fileUrl);

    // Inject axe-core
    const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
    const axeSource = fs.readFileSync(axeCorePath, 'utf8');
    await page.evaluate(axeSource);

    // ---------------------------------------------------------
    // 1. Industry Standard (Default Axe-core)
    // ---------------------------------------------------------
    console.log("\n--- RUN 1: Industry Standard (Default Axe) ---");
    const standardResults: any = await page.evaluate(() => {
        return new Promise((resolve) => {
            // @ts-ignore
            window.axe.run({
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }
            }, (err: any, results: any) => {
                if (err) throw err;
                resolve(results);
            });
        });
    });

    // ---------------------------------------------------------
    // 2. Accessify AI (Enhanced Engine)
    // ---------------------------------------------------------
    console.log("\n--- RUN 2: Accessify AI (Enhanced) ---");
    const enhancedResults: any = await page.evaluate((customRules) => {
        return new Promise((resolve) => {
            // Hydrate custom rules (convert string to function)
            if (customRules && customRules.checks) {
                customRules.checks.forEach((check: any) => {
                    if (check.evaluateAsString) {
                        check.evaluate = new Function(check.evaluateAsString);
                        delete check.evaluateAsString;
                    }
                });
            }

            // @ts-ignore
            window.axe.configure(customRules);
            // @ts-ignore
            window.axe.run({
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'section508', 'best-practice', 'custom'] },
                rules: {
                    'duplicate-id': { enabled: true }
                }
            }, (err: any, results: any) => {
                if (err) throw err;
                resolve(results);
            });
        });
    }, customAxeRules);

    // ---------------------------------------------------------
    // Comparison & Report
    // ---------------------------------------------------------
    const standardViolations = standardResults.violations;
    const enhancedViolations = enhancedResults.violations;

    console.log("\n---------------------------------------------------");
    console.log("BENCHMARK REPORT");
    console.log("---------------------------------------------------");
    console.log(`Industry Standard Detected: ${standardViolations.length} violations`);
    console.log(`Accessify AI Detected:      ${enhancedViolations.length} violations`);

    const standardIds = new Set(standardViolations.map((v: any) => v.id));
    const enhancedIds = new Set(enhancedViolations.map((v: any) => v.id));

    const improvement = enhancedViolations.length - standardViolations.length;
    const percentImprovement = Math.round((improvement / standardViolations.length) * 100);

    console.log(`\nImprovement: +${improvement} violations (+${percentImprovement}%)`);

    const uniqueToAccessify = [...enhancedIds].filter(id => !standardIds.has(id));
    if (uniqueToAccessify.length > 0) {
        console.log("\nViolations caught ONLY by Accessify AI:");
        uniqueToAccessify.forEach(id => console.log(` + ${id}`));
    }

    // Check specifically for our custom rule
    if (enhancedIds.has('click-handler-missing-role')) {
        console.log("\n[SUCCESS] Custom Rule 'click-handler-missing-role' triggered successfully.");
    } else {
        console.error("\n[FAIL] Custom Rule 'click-handler-missing-role' DID NOT trigger.");
    }

    await browser.close();
}

runBenchmark().catch(console.error);
