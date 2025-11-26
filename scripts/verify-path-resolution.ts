
import * as path from 'path';

function testPathResolution() {
    console.log('Testing Path Resolution...');

    const testCases = [
        { foundPath: 'index.html', link: 'style.css', expected: 'style.css' },
        { foundPath: 'index.html', link: './style.css', expected: 'style.css' },
        { foundPath: 'src/index.html', link: '../style.css', expected: 'style.css' },
        { foundPath: 'src/index.html', link: './css/main.css', expected: 'src/css/main.css' },
        { foundPath: 'src/pages/about.html', link: '../../global.css', expected: 'global.css' },
        { foundPath: 'index.html', link: '/assets/style.css', expected: 'assets/style.css' }, // Absolute path in HTML treated as relative to repo root
    ];

    testCases.forEach(({ foundPath, link, expected }) => {
        let resolved = '';
        const basePath = path.dirname(foundPath);

        if (link.startsWith('/')) {
            resolved = link.substring(1);
        } else {
            const p = path.join(basePath, link);
            resolved = p.split(path.sep).join('/');
        }

        if (resolved === expected) {
            console.log(`PASS: ${foundPath} + ${link} -> ${resolved}`);
        } else {
            console.error(`FAIL: ${foundPath} + ${link} -> ${resolved} (Expected: ${expected})`);
        }
    });
}

testPathResolution();
