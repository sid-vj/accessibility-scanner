
import { runManualTestSuite } from './lib/manual-tests/runner';

async function test() {
    try {
        console.log('Starting manual test suite verification...');
        // Use a dummy internal URL or external safe URL
        // Since we don't have a guaranteed running server, we test a public URL
        const report = await runManualTestSuite('https://example.com');
        console.log('Report generated successfully:');

        // Log all categories
        const categories = ['wcag22', 'assistiveTech', 'contentFocus', 'screenReader', 'en301549'];
        categories.forEach(cat => {
            // @ts-ignore
            if (report.categories[cat]) {
                console.log(`\n=== ${cat.toUpperCase()} ===`);
                // @ts-ignore
                console.log(JSON.stringify(report.categories[cat], null, 2));
            }
        });
    } catch (e) {
        console.error('Test failed:', e);
    }
}

test();
