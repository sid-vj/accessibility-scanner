
import fs from 'fs';
import path from 'path';
import { scanSourceFile } from '../lib/source-analyzer';

const TEST_FILE = path.join(process.cwd(), 'components/Phase3TortureTest.tsx');

async function testRegex() {
    console.log('--- STARTING REGEX SCAN ---');
    console.log(`Target: ${TEST_FILE}`);

    if (!fs.existsSync(TEST_FILE)) {
        console.error('Test file not found!');
        process.exit(1);
    }

    const content = fs.readFileSync(TEST_FILE, 'utf-8');

    // Measure Speed
    console.time('Regex Scan Time');
    const result = scanSourceFile(TEST_FILE, content);
    console.timeEnd('Regex Scan Time');

    console.log('\n--- DETECTION RESULTS ---');
    result.violations.forEach(r => {
        console.log(`[${r.impact.toUpperCase()}] ${r.id}: ${r.description}`);
        r.nodes.forEach(n => {
            console.log(`  - Target: ${n.target[0]} | Snippet: ${n.html}`);
        });
    });
}

testRegex();
