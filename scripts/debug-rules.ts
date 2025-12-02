
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

async function listRules() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Inject axe-core
    const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
    const axeSource = fs.readFileSync(axeCorePath, 'utf8');
    await page.evaluate(axeSource);

    const rules = await page.evaluate(() => {
        // @ts-ignore
        return window.axe.getRules().map((r: any) => ({
            id: r.ruleId,
            tags: r.tags,
            enabled: r.enabled
        }));
    });

    console.log("Total Rules:", rules.length);

    const clickRules = rules.filter((r: any) => r.id.includes('click') || r.id.includes('keyboard'));
    console.log("\nClick/Keyboard related rules:");
    clickRules.forEach((r: any) => console.log(`- ${r.id} (Tags: ${r.tags.join(', ')})`));

    // Check for our missing friend
    const missing = rules.find((r: any) => r.id === 'click-events-have-key-events');
    if (missing) {
        console.log("\n[FOUND] 'click-events-have-key-events' IS present.");
    } else {
        console.log("\n[MISSING] 'click-events-have-key-events' is NOT present.");
    }

    await browser.close();
}

listRules().catch(console.error);
