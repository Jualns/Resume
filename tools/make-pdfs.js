// Regenerates the two PDFs from the print stylesheet (same result as Ctrl+P → Save as PDF).
// Optional helper. Requires Node.js and Playwright:
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/make-pdfs.js            (A4, like the files in the repository)
//   node tools/make-pdfs.js Letter     (US Letter, for U.S. applications)
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const format = process.argv[2] || 'A4';
const site = JSON.parse(fs.readFileSync(path.join(root, 'content', 'site.json'), 'utf8'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.gif': 'image/gif' };

const server = http.createServer((req, res) => {
    let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
}).listen(0, async () => {
    const port = server.address().port;
    const browser = await chromium.launch();
    const page = await browser.newPage();
    for (const lang of Object.values(site.languages)) {
        const url = `http://localhost:${port}/${lang.dir ? lang.dir + '/' : ''}`;
        let out = path.join(root, lang.pdf);
        if (format !== 'A4') out = out.replace(/\.pdf$/, ` (${format}).pdf`);
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.pdf({ path: out, format });
        console.log('wrote', path.relative(root, out));
    }
    await browser.close();
    server.close();
});
