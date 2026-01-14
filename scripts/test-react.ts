
import fs from 'fs';
import path from 'path';
import { scanReactJSX } from '../lib/react-scanner';

const TEST_FILE = path.join(process.cwd(), 'components/Phase3TortureTest.tsx');

async function testReactScanner() {
    console.log('--- STARTING REACT SCANNER ---');
    console.log(`Target: ${TEST_FILE}`);

    if (!fs.existsSync(TEST_FILE)) {
        console.error('Test file not found!');
        process.exit(1);
    }

    const content = fs.readFileSync(TEST_FILE, 'utf-8');

    // Measure Speed
    console.time('Scanner Time');
    const violations = scanReactJSX(content, TEST_FILE);
    console.timeEnd('Scanner Time');

    console.log('\n--- DETECTION RESULTS ---');
    violations.forEach(r => {
        console.log(`[${r.impact.toUpperCase()}] ${r.id}: ${r.description}`);
        r.nodes.forEach(n => {
            console.log(`  - Target: ${n.target[0]} | Snippet: ${n.html}`);
        });
    });
}

testReactScanner();
