#!/usr/bin/env node
/* Bake the site chrome into each course page at deploy (owner 2026-12-06: pages switch instantly, nothing
   pops in). assets/site-chrome.js draws the header, the course tabs and the phone's bottom tabs after the
   page loads, so every click showed a page without its header and then the header dropping in. This opens
   each built page in a headless browser, takes the chrome site-chrome.js drew for a signed-out visitor and
   writes it into the file in .deploy/site, with the header heights for a wide and a phone screen.
   site-chrome.js still runs on every page and redraws the same markup (name, XP, theme), so a baked page
   behaves exactly as before; it only shows its header from the first paint.

   Runs after scripts/build-deploy.mjs (the deploy workflow). Only pages whose header is the empty
   <header id="site-header"></header> are touched; a page that fails is left as it was and listed, and the
   deploy goes on (that page just behaves as today).

   node scripts/bake-chrome.mjs [dir] [--only=<substring>] [--jobs=N] [--fallback=<dir>]   (dir defaults to .deploy/site)
   The Premium lessons in .deploy/vault are baked too: node scripts/bake-chrome.mjs .deploy/vault --fallback=.deploy/site */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const DIR = path.resolve(args.find((a) => !a.startsWith('--')) || '.deploy/site');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7);
const FALLBACK = (args.find((a) => a.startsWith('--fallback=')) || '').slice(11);
const JOBS = Number((args.find((a) => a.startsWith('--jobs=')) || '--jobs=8').slice(7)) || 8;
const EMPTY = '<header id="site-header"></header>';
const PHONE = {};

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    let f = path.join(DIR, p);
    // --fallback: the Premium vault holds only lesson pages; their scripts and styles come from the site folder.
    if (FALLBACK && !fs.existsSync(f)) f = path.join(path.resolve(FALLBACK), p);
    const inside = f.startsWith(DIR) || (FALLBACK && f.startsWith(path.resolve(FALLBACK)));
    if (!inside || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

const GRAB = `(()=>{const h=document.getElementById('site-header'),n=document.querySelector('.course-nav'),
  b=document.getElementById('levlBottomNav'),s=document.getElementById('levl-settings-css'),r=document.documentElement.style;
  return {h:h?h.innerHTML:null,n:n?n.outerHTML:null,b:b?b.outerHTML:null,s:s?s.textContent:null,
  c:document.body.getAttribute('data-course'),r1:r.getPropertyValue('--chrome-row1-h'),hh:r.getPropertyValue('--site-header-h')}})()`;

function bake(src, d, m) {
  let out = src.replace(EMPTY, '<header id="site-header" data-baked>' + d.h + '</header>');
  if (out.includes('<div class="course-nav"></div>')) out = out.replace('<div class="course-nav"></div>', d.n);
  else out = out.replace('data-baked>' + d.h + '</header>', 'data-baked>' + d.h + '</header>' + d.n);
  const css = `:root{--chrome-row1-h:${d.r1};--site-header-h:${d.hh}}` +
    (m.r1 ? `@media (max-width:860px){:root{--chrome-row1-h:${m.r1};--site-header-h:${m.hh}}}` : '');
  out = out.replace('</head>', '<style id="levl-chrome-h">' + css + '</style>' +
    (d.s ? '<style id="levl-settings-css">' + d.s + '</style>' : '') + '</head>');
  if (d.c && !/<body[^>]*data-course=/.test(out)) out = out.replace(/<body(?=[\s>])/, '<body data-course="' + d.c + '"');
  if (d.b) out = out.replace(/<\/body>(?![\s\S]*<\/body>)/, d.b + '</body>');
  return holdFirstPaint(out);
}

/* The page's own scripts draw parts of it (the Practice panel, the path, the Read | Interactive switch). So that
   the page appears finished rather than filling in, its deferred scripts move into <head> as render-blocking:
   Chrome and Edge wait for them before the first paint (they still run after the page is parsed, in the same
   order, as defer always did). Other browsers ignore blocking="render" and paint as before. */
export function holdFirstPaint(html) {
  const i = html.indexOf('</head>');
  if (i < 0) return html;
  const re = /<script\b(?![^>]*\b(?:async|type=|blocking=))[^>]*\bsrc=[^>]*\bdefer\b[^>]*><\/script>\s*/gi;
  const head = html.slice(0, i).replace(/<script\b(?![^>]*\b(?:async|type=|blocking=))([^>]*\bsrc=[^>]*\bdefer\b[^>]*)><\/script>/gi,
    '<script blocking="render"$1></script>');
  const body = html.slice(i);
  const moved = (body.match(re) || []).map((t) => t.trim().replace(/^<script\b/i, '<script blocking="render"'));
  return head + (moved.length ? moved.join('\n') + '\n' : '') + body.replace(re, '');
}

async function main() {
  const t0 = Date.now();
  // Premium stubs (scripts/build-deploy.mjs) load their page from the vault at run time: left alone.
  const files = walk(DIR).filter((f) => { if (ONLY && !f.includes(ONLY)) return false;
    const h = fs.readFileSync(f, 'utf8'); return h.includes(EMPTY) && !h.includes('assets/vault.js'); });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(process.env.BAKE_CHROMIUM ? { executablePath: process.env.BAKE_CHROMIUM } : {});
  let done = 0;
  async function worker(list, full, failed) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} });
    // Only this site's pages, scripts and styles: no other hosts, and no pictures, fonts or media (not needed
    // to draw the header, and they are most of the time a page takes).
    await ctx.route('**/*', (r) => { const q = r.request();
      return q.url().startsWith(base) && (full || !['image', 'font', 'media'].includes(q.resourceType())) ? r.continue() : r.abort(); });
    const page = await ctx.newPage();
    while (list.next < list.files.length) {
      const f = list.files[list.next++];
      const rel = path.relative(DIR, f).split(path.sep).join('/');
      try {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(`${base}/${rel}`, { waitUntil: full ? 'load' : 'domcontentloaded', timeout: 20000 });
        await page.waitForSelector('.course-nav__inner', { state: 'attached', timeout: full ? 10000 : 4000 });
        const d = await page.evaluate(GRAB);
        if (!d.h || !d.n || new URL(page.url()).pathname !== '/' + rel) throw new Error('no chrome drawn');
        // The phone heights are the same across a course's pages: measured on its first page only.
        const course = rel.split('/')[0];
        if (!PHONE[course]) {
          await page.setViewportSize({ width: 390, height: 800 });
          await page.waitForTimeout(300);
          PHONE[course] = await page.evaluate(GRAB);
        }
        const m = PHONE[course];
        fs.writeFileSync(f, bake(fs.readFileSync(f, 'utf8'), d, m));
        done++;
      } catch (e) {
        failed.push({ f, why: rel + ' (' + String(e.message || e).split('\n')[0].slice(0, 80) + ')' });
      }
    }
    await ctx.close();
  }
  // Fast pass without pictures and fonts; a page that did not draw its chrome gets a second, full load.
  const miss = [], failed = [];
  const first = { files, next: 0 };
  await Promise.all(Array.from({ length: Math.min(JOBS, files.length || 1) }, () => worker(first, false, miss)));
  const again = { files: miss.map((x) => x.f), next: 0 };
  if (again.files.length) await Promise.all(Array.from({ length: Math.min(JOBS, again.files.length) }, () => worker(again, true, failed)));
  await browser.close();
  srv.close();
  console.log(`bake-chrome: ${done} of ${files.length} pages baked in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (failed.length) console.log('left as they were:\n  ' + failed.slice(0, 50).map((x) => x.why).join('\n  ') + (failed.length > 50 ? `\n  …and ${failed.length - 50} more` : ''));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error('bake-chrome failed, pages left as they were:', e); process.exit(0); });
}
