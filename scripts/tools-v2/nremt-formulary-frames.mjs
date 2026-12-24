/* Frame check for the NREMT formulary (rule 14): while a finding is added, the cause line's verdict appears only once
   the stamp shows it and every monitor number has reached the finding's value; the stamp never shows the new verdict
   while a number is still counting. Usage: node scripts/tools-v2/nremt-formulary-frames.mjs [width] */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { const p = join(ROOT, normalize(decodeURIComponent(q.url.split('?')[0]))); if (!existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const w = +(process.argv[2] || 390);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, serviceWorkers: 'block' });
const page = await ctx.newPage(); await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
await page.addInitScript(() => { localStorage.setItem('tk2c:nremt-formulary', '1'); });
await page.goto('http://127.0.0.1:' + server.address().port + '/nremt/formulary.html'); await page.waitForTimeout(2500);
const cases = [['nitro', 'bp'], ['nitro', null], ['epi', 'skin'], ['naloxone', 'breathing'], ['oxygen', 'calm'], ['aspirin', 'gi'], ['albuterol', 'tired']];
let frames = 0; const fails = [];
for (const [d, f] of cases) {
  await page.evaluate(d => window.__fx.set({ drug: d, find: null }), d); await page.waitForTimeout(1600);
  const res = await page.evaluate(([d, f]) => new Promise(done => {
    const X = window.__fx; X.set({ find: f }); const want = X.S().x, out = []; let n = 0;
    const verdict = want.give ? ((d === 'nitro' || d === 'albuterol') ? 'Assist' : 'Give') : 'Hold';
    const t0 = performance.now();
    (function tick(){
      n++;
      const s = X.S(), pills = [...document.querySelectorAll('.fx2 .tk2-cz')].map(e => e.textContent.trim()), last = pills[pills.length - 1];
      const at = JSON.stringify(s.shownVit) === JSON.stringify(want.vit);
      if (last === want.cause[2] && (s.stamp !== verdict || !at)) out.push('cause verdict before the picture at ' + Math.round(performance.now() - t0) + ' ms');
      if (s.stamp === verdict && !at && JSON.stringify(want.vit) !== JSON.stringify(X.S().x.vit)) out.push('stamp before the numbers');
      if (performance.now() - t0 < 2200) requestAnimationFrame(tick); else done({ out, n });
    })();
  }), [d, f]);
  frames += res.n; res.out.slice(0, 3).forEach(m => fails.push(`${d}/${f}: ${m}`));
}
await browser.close(); server.close();
console.log(`formulary frames ${w}: ${frames} frames, ${fails.length} failures`); fails.forEach(m => console.log(m));
process.exit(fails.length ? 1 : 0);
