// Regenerates public/og.png (1200×630) and the favicons from the site's own art.
// Usage: npm run og   (needs `npx playwright install chromium` once)
import { chromium } from 'playwright';
import sharp from 'sharp';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';

const root = resolve(import.meta.dirname, '..');
const f = (p) => pathToFileURL(resolve(root, p)).href;
const order = ['anaja', 'kodakandla', 'sudarsanam', 'bentham-mill', 'macintyre-hobbes'];

const html = `<!doctype html><html><head><style>
@font-face{font-family:"Patrick Hand";src:url(${f('node_modules/@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#9BC3EB;font-family:"Patrick Hand";color:#231F20;position:relative;overflow:hidden}
.floor{position:absolute;left:0;right:0;bottom:0;height:46px;background:#C8D1D9}
.chip{position:absolute;top:44px;left:50%;transform:translateX(-50%);background:#F4E8C4;border:3px solid #231F20;border-radius:999px;padding:4px 22px 2px;font-size:30px;font-style:italic;box-shadow:4px 4px 0 rgba(35,31,32,.13)}
h1{position:absolute;top:104px;width:100%;text-align:center;font-weight:400;font-size:104px;line-height:.98}
.row{position:absolute;bottom:22px;left:0;right:0;display:flex;justify-content:center;align-items:flex-end;gap:6px}
.row img{width:212px}
.row img.gap{margin-left:34px}
</style></head><body>
<div class="chip">United States v. Flores</div>
<h1>The Court of<br>Competing Values</h1>
<div class="floor"></div>
<div class="row">${order.map((s, i) => `<img class="${i === 3 ? 'gap' : ''}" src="${f(`src/assets/justices/${s}.png`)}">`).join('')}</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// Render from a file:// page so the local font and art can load.
const tmpDir = resolve(root, 'node_modules/.cache/og');
mkdirSync(tmpDir, { recursive: true });
const tmp = resolve(tmpDir, 'og.html');
writeFileSync(tmp, html);
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: 'png' });
await browser.close();
rmSync(tmpDir, { recursive: true, force: true });
await sharp(png).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(resolve(root, 'public/og.png'));

// Favicon: a gavel in ink on sky.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#9BC3EB"/>
<rect x="12" y="46" width="34" height="8" rx="2.5" fill="#231F20"/>
<path d="M27 37 L52 22" stroke="#231F20" stroke-width="6" stroke-linecap="round"/>
<g transform="translate(23 39) rotate(-31)"><rect x="-7" y="-13" width="14" height="26" rx="3.5" fill="#231F20"/></g>
</svg>`;
writeFileSync(resolve(root, 'public/favicon.svg'), svg);
await sharp(Buffer.from(svg)).resize(32, 32).png().toFile(resolve(root, 'public/favicon-32.png'));
await sharp(Buffer.from(svg)).resize(180, 180).flatten({ background: '#9BC3EB' }).png().toFile(resolve(root, 'public/apple-touch-icon.png'));
console.log('Wrote public/og.png, favicon.svg, favicon-32.png, apple-touch-icon.png');
