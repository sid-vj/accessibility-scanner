
const cheerio = require('cheerio');

const html = `
    <div class="container">
        <h1>Title</h1>
        <ul>
            <li>Item 1</li>
            <div>Invalid List Item</div>
        </ul>
    </div>
`;

const $ = cheerio.load(html, { sourceCodeLocationInfo: true, xmlMode: true });

$('div').each((i, el) => {
    console.log('Element:', el.tagName);
    if (el.sourceCodeLocation) {
        console.log('Location:', el.sourceCodeLocation.startLine, el.sourceCodeLocation.startCol);
    } else {
        console.log('No location info');
    }
});
