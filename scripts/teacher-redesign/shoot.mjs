import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, readFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const ROOT = '/home/claude/testaolivier10-del.github.io';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const PATCH = {}; // path -> fn(text) for per-shot tweaks
const server = createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = resolve(ROOT, '.' + p);
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  if (PATCH[p]) { res.end(PATCH[p](readFileSync(file, 'utf8'))); return; }
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(8799, ok));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--no-proxy-server'] });
const shots = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const W = Number(process.argv[3] || 1280);
for (const s of shots) {
  for (const k of Object.keys(PATCH)) delete PATCH[k];
  for (const [path, from, to] of s.patch || []) { const prev = PATCH[path] || ((t) => t); PATCH[path] = (t) => { t = prev(t); if (!t.includes(from)) console.log('PATCH MISS', s.name, from); return t.replace(from, to); }; }
  const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: Number(process.argv[4] || (W < 600 ? 2 : 1)) });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://localhost:8799' + s.url, { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push(String(e)));
  await page.waitForTimeout(s.wait || 2500);
  for (const js of s.do || []) { await page.evaluate(js).catch((e) => errs.push('do: ' + e.message)); await page.waitForTimeout(1200); }
  await page.screenshot({ path: `${s.name}.png`, fullPage: true });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(s.name, h, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
await browser.close(); server.close();
