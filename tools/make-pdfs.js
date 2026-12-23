// Rebuilds everything that depends on content/: pages, print sizes and PDFs.
// GitHub Actions runs it on every push (.github/workflows/update-resume.yml).
// To run it by hand (Node.js, Python 3 and Playwright):
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/make-pdfs.js
//
// For "1" and "2" pages it finds the largest type size that fits in that many
// pages on both A4 and Letter, and saves it in content/print-sizes.json.
// "full" keeps the size set in content/site.json and has no page limit.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const site = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
const MIN = 8.5, MAX = 11.5, STEP = 0.1;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.gif': 'image/gif', '.woff2': 'font/woff2' };

const build = () => {
    try {
        execFileSync('python3', ['build.py'], { cwd: root, stdio: 'inherit' });
    } catch {
        throw new Error('build.py failed; see the message above. No PDF was changed.');
    }
};
const countPages = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length;

const server = http.createServer((req, res) => {
    let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
});

// Same rule as pdf_path() in build.py
function pdfPath(lang, option) {
    if (option === 'full') return lang.pdf;
    return path.join('pdf', option === '1' ? '1-page' : `${option}-pages`, path.basename(lang.pdf));
}

async function main() {
    build();
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const browser = await chromium.launch();
    const newPage = async () => {
        const page = await browser.newPage();
        // Printing uses only local files; skip the web fonts of the screen designs.
        await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
        return page;
    };

    const open = async (page, lang, option) => {
        await page.goto(`http://127.0.0.1:${server.address().port}/${lang.dir ? lang.dir + '/' : ''}?pages=${option}`);
        const ok = await page.evaluate(async () => {
            const loaded = await Promise.all(['', 'bold ', 'italic '].map((s) => document.fonts.load(s + '12px "Resume Print"')));
            return loaded.every((f) => f.length > 0);
        });
        if (!ok) throw new Error('The print font did not load.');
    };
    const pdf = (page, format) => page.pdf({ format, tagged: true });
    const longest = async (page, size) => {
        await page.evaluate((s) => document.documentElement.style.setProperty('--print-size', s + 'pt'), size);
        return Math.max(countPages(await pdf(page, 'A4')), countPages(await pdf(page, 'Letter')));
    };

    const sizes = {};
    for (const code of Object.keys(site.languages)) sizes[code] = {}; // keeps the order stable
    await Promise.all(Object.entries(site.languages).map(async ([code, lang]) => {
        const page = await newPage();
        for (const option of site.page_options) {
            await open(page, lang, option);
            if (option === 'full') {
                await longest(page, site.full_font_size_pt);
                sizes[code].full = { size: site.full_font_size_pt, pages: countPages(await pdf(page, 'A4')) };
                continue;
            }
            const limit = Number(option);
            let lo = 0, hi = Math.round((MAX - MIN) / STEP);
            const at = (i) => Number((MIN + i * STEP).toFixed(1));
            const smallest = await longest(page, at(0));
            if (smallest > limit) {
                // Keep going, so the other PDFs still get updated.
                console.log(`::warning::${code}: the ${limit}-page version needs ${smallest} pages even at ${MIN}pt. ` +
                    (limit === 1 ? 'Lower "one_page_points" in' : 'Shorten the text in') + ` content/${lang.content}.`);
                hi = 0;
            }
            while (lo < hi) {
                const mid = Math.ceil((lo + hi) / 2);
                if (await longest(page, at(mid)) <= limit) lo = mid; else hi = mid - 1;
            }
            // One step of slack for small differences between browsers.
            sizes[code][option] = { size: at(Math.max(lo - 1, 0)), pages: limit };
        }
    }));
    fs.writeFileSync(path.join(root, 'content/print-sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
    build();

    await Promise.all(Object.values(site.languages).map(async (lang) => {
        const page = await newPage();
        for (const option of site.page_options) {
            await open(page, lang, option);
            const out = path.join(root, pdfPath(lang, option));
            fs.mkdirSync(path.dirname(out), { recursive: true });
            const data = await pdf(page, 'A4');
            fs.writeFileSync(out, data);
            console.log(`${path.relative(root, out)}: ${countPages(data)} page(s)`);
        }
    }));
    await browser.close();
}

main().then(() => server.close(), (e) => { console.error(e.message || e); process.exit(1); });
