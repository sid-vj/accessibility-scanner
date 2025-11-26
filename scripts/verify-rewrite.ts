
import { load } from 'cheerio';
import * as path from 'path';

function testRewrite() {
    const htmlContent = `
        <html>
        <head>
            <link rel="stylesheet" href="style.css">
            <link rel="stylesheet" href="./css/main.css">
            <link rel="stylesheet" href="/global.css">
            <link rel="stylesheet" href="https://cdn.example.com/lib.css">
        </head>
        <body>
            <img src="img/logo.png">
            <script src="../js/app.js"></script>
        </body>
        </html>
    `;

    const owner = 'user';
    const repo = 'repo';
    const foundPath = 'src/index.html';

    const $ = load(htmlContent);
    const baseUrl = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD`;
    const basePath = path.dirname(foundPath); // 'src'

    const resolveUrl = (url: string) => {
        if (!url || url.startsWith('http') || url.startsWith('data:') || url.startsWith('#')) return url;

        if (url.startsWith('/')) {
            return `${baseUrl}${url}`;
        }

        const resolvedPath = path.join(basePath, url);
        const normalizedPath = resolvedPath.split(path.sep).join('/');

        return `${baseUrl}/${normalizedPath}`;
    };

    $('link[href]').each((_: any, el: any) => {
        const href = $(el).attr('href');
        if (href) $(el).attr('href', resolveUrl(href));
    });

    $('script[src]').each((_: any, el: any) => {
        const src = $(el).attr('src');
        if (src) $(el).attr('src', resolveUrl(src));
    });

    $('img[src]').each((_: any, el: any) => {
        const src = $(el).attr('src');
        if (src) $(el).attr('src', resolveUrl(src));
    });

    console.log($.html());
}

testRewrite();
