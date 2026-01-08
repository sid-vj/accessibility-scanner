
import { chromium } from 'playwright';
import { runHeuristics } from '../lib/heuristics';
import path from 'path';
import 'dotenv/config';

async function verify() {
    console.log('Launching browser...');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    const fileUrl = 'file://' + path.resolve(__dirname, '../benchmark/comprehensive-suite.html');
    console.log(`Navigating to ${fileUrl}...`);
    await page.goto(fileUrl);

    console.log('Running Heuristics (including AI checks)...');
    // Ensure GEMINI_API_KEY is available in env or passed
    if (!process.env.GEMINI_API_KEY) {
        console.warn('WARNING: GEMINI_API_KEY is missing. AI checks might fail or mock.');
    }

    try {
        const results = await runHeuristics(page);

        console.log('\n--- VERIFICATION RESULTS ---\n');

        const expectedIDs = [
            'focus-order-heuristic',
            'ai-language-of-parts',
            'ai-sensory-characteristics'
        ];

        const foundIDs = results.map(r => r.id);

        let allPassed = true;

        expectedIDs.forEach(id => {
            if (foundIDs.includes(id)) {
                console.log(`✅ FOUND: ${id}`);
            } else {
                console.log(`❌ MISSING: ${id}`);
                allPassed = false;
            }
        });

        console.log('\n--- ALL DETECTED VIOLATIONS ---');
        results.forEach(r => {
            console.log(`[${r.id}] ${r.description}`);
        });

        if (allPassed) {
            console.log('\nSUCCESS: All new heuristics verified.');
        } else {
            console.error('\nFAILURE: Some heuristics were not detected.');
            process.exit(1);
        }

    } catch (e) {
        console.error('Execution Failed:', e);
        process.exit(1);
    } finally {
        await browser.close();
    }
}

verify();
