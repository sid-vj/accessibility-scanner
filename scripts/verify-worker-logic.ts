
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

async function runVerification() {
    console.log('Starting verification...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // CSS Dependency Test
    // Without CSS, this is black on white (Pass).
    // With CSS (simulated), it is light gray on white (Fail).
    const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <title>CSS Test</title>
            <style>
                /* This style block simulates an external CSS file */
                .low-contrast { color: #ccc; background: #fff; }
            </style>
            <!-- This link will fail to load in setContent without base URL -->
            <link rel="stylesheet" href="style.css"> 
        </head>
        <body>
            <main>
                <h1>Hello</h1>
                <p class="low-contrast">This should fail if CSS is loaded.</p>
                <p class="external-style">This relies on external CSS.</p>
            </main>
        </body>
        </html>
    `;

    try {
        await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
        console.log('Content loaded.');

        const axeCorePath = path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
        if (!fs.existsSync(axeCorePath)) {
            throw new Error(`axe-core not found at ${axeCorePath}`);
        }
        const axeSource = fs.readFileSync(axeCorePath, 'utf8');
        await page.evaluate(axeSource);
        console.log('Axe injected.');

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const results: any = await page.evaluate(() => {
            return new Promise((resolve) => {
                // @ts-expect-error - axe is global
                window.axe.run((err: any, results: any) => {
                    if (err) throw err;
                    resolve(results);
                });
            });
        });

        console.log(`Violations found: ${results.violations.length}`);
        results.violations.forEach((v: any) => {
            console.log(`- ${v.id}: ${v.help}`);
        });

        if (results.violations.length > 0) {
            console.log('SUCCESS: Violations detected.');
        } else {
            console.error('FAILURE: No violations detected in non-compliant HTML.');
        }

    } catch (error) {
        console.error('Error during verification:', error);
    } finally {
        await browser.close();
    }
}

runVerification();
