
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { customAxeRules } from '../lib/axe-custom-rules';

async function runComprehensiveAudit() {
    console.log("Starting Comprehensive Compliance Audit...");

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const testFilePath = path.join(process.cwd(), 'tests/comprehensive/suite.html');
    const fileUrl = `file://${testFilePath}`;

    console.log(`Loading comprehensive suite: ${fileUrl}`);
    await page.goto(fileUrl);

    // Inject axe-core
    const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
    const axeSource = fs.readFileSync(axeCorePath, 'utf8');
    await page.evaluate(axeSource);

    // ---------------------------------------------------------
    // Run Enhanced Engine (Full Ruleset)
    // ---------------------------------------------------------
    const results: any = await page.evaluate((customRules) => {
        return new Promise((resolve) => {
            // Hydrate custom rules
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
    // Analysis & Reporting
    // ---------------------------------------------------------
    const violations = results.violations;
    const passes = results.passes;
    const incomplete = results.incomplete;
    const inapplicable = results.inapplicable;

    console.log("\n---------------------------------------------------");
    console.log("COMPREHENSIVE AUDIT REPORT");
    console.log("---------------------------------------------------");
    console.log(`Total Rules Checked: ${violations.length + passes.length + incomplete.length + inapplicable.length}`);
    console.log(`Violations Found:    ${violations.length}`);
    console.log(`Passes:              ${passes.length}`);
    console.log(`Inapplicable:        ${inapplicable.length}`);

    console.log("\n--- VIOLATIONS DETECTED ---");
    violations.forEach((v: any) => {
        console.log(`[${v.id}] ${v.help} (Impact: ${v.impact})`);
        console.log(`   Nodes: ${v.nodes.length}`);
    });

    // Check for expected failures from our suite
    const expectedFailures = [
        'image-alt', 'input-image-alt', 'object-alt', 'area-alt', // Text Alt
        'landmark-one-main', 'heading-order', // Structure
        'listitem', 'dlitem', 'th-has-data-cells', // Lists/Tables
        'color-contrast', 'meta-viewport', // Distinguishable
        'click-handler-missing-role', 'tabindex', // Keyboard
        'marquee', 'blink', // Time
        'frame-title', 'link-name', 'duplicate-id', // Navigable
        'valid-lang', // Readable
        'label', 'select-name', // Input Assistance
        'aria-roles', 'aria-required-attr', 'aria-required-children', 'aria-hidden-focus' // ARIA
    ];

    const detectedIds = new Set(violations.map((v: any) => v.id));
    const missed = expectedFailures.filter(id => !detectedIds.has(id));

    if (missed.length > 0) {
        console.log("\n[WARNING] The following expected violations were NOT detected:");
        missed.forEach(id => console.log(` - ${id}`));

        // Debug why they were missed
        console.log("\n--- DEBUG: MISSED RULES STATUS ---");
        missed.forEach(id => {
            const passed = passes.find((r: any) => r.id === id);
            const inapp = inapplicable.find((r: any) => r.id === id);
            if (passed) console.log(`[${id}] PASSED`);
            else if (inapp) console.log(`[${id}] INAPPLICABLE`);
            else console.log(`[${id}] NOT RUN`);
        });
    } else {
        console.log("\n[SUCCESS] All expected violations were detected!");
    }

    await browser.close();
}

runComprehensiveAudit().catch(console.error);
