/* Shared pieces of the AP® Physics 1 lean-round sweeps (free body diagrams, projectile lab, energy bar charts), after
   phys-torque-balance-sweep.mjs: a static server on a free port, a browser page with service workers blocked, Premium
   unlocked in the browser only (premium.js's has() routed to return true; nothing written to disk), the dark theme
   key, first-visit cues off unless asked, and the generic layout probe every state is checked with:
     - nothing drawn or labelled is clipped by the stage; no rendered text under 11 px;
     - no two labels come within 4 px (the tool marks its labels with data-lab; SVG text and pills);
     - no knob covers a label; on a phone the cause line is at most two rows; no sideways scroll;
     - at 1024 px and up the cause line is on screen.
   Each tool's sweep adds its own agreement checks (the numbers and words against what is drawn). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

export async function start(argv) {
  const server = createServer((req, res) => {
    const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
    if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const args = argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null;
  const DARK = args.includes('--dark'), FRAMES = args.includes('--frames'), PERF = args.includes('--perf');
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const PREMIUM = readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;');
  async function open(o) {
    const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: o.reduced ? 'reduce' : 'no-preference', hasTouch: !!o.touch });
    const page = await ctx.newPage(), errs = [];
    page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|supabase/.test(m.text() + (m.location().url || ''))) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await page.route('**/assets/premium.js', r => r.fulfill({ body: PREMIUM, contentType: 'application/javascript' }));
    await page.addInitScript(o2 => { try { if (o2.dark) localStorage.setItem('nremt_theme', 'dark'); if (!o2.cue) o2.cues.forEach(k => localStorage.setItem('tk2c:' + k, '1')); } catch (e) {} }, { dark: DARK, cue: !!o.cue, cues: o.cues || [] });
    await page.goto(BASE + o.path, { waitUntil: 'load' });
    if (o.ready) await page.waitForSelector(o.ready, { timeout: 15000 }).catch(e => { console.log('page errors: ' + errs.join(' | ')); throw e; });
    await page.waitForTimeout(500);
    if (DARK && !(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'))) errs.push('the page is not dark in a dark run');
    return { page, errs, ctx };
  }
  const W4 = w => String(w).padStart(4, '0') + (DARK ? 'd' : 'l');
  return { BASE, SHOTS, DARK, FRAMES, PERF, WIDTHS, browser, open, W4, server };
}
/* page.waitForFunction evaluates a string, which the page's CSP refuses: poll with evaluate instead. */
export async function until(page, fn, arg, ms = 8000) { const t0 = Date.now(); for (;;) { if (await page.evaluate(fn, arg)) return; if (Date.now() - t0 > ms) throw new Error('timed out: ' + fn.toString().slice(0, 90)); await page.waitForTimeout(40); } }

/* Runs in the page. o: { root, scene, labels, knobs, larger: [selector of the acted-on object, selectors of others] } */
export const layoutProbe = (o) => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const shown = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none' && !(e.closest('g') && [...ancestors(e)].some(a => a.style && a.style.display === 'none'));
  function* ancestors(e) { let p = e.parentNode; while (p && p !== document) { yield p; p = p.parentNode; } }
  const out = [], S = R(document.querySelector(o.scene));
  const gap = (a, c) => Math.max(c.l - a.r, a.l - c.r, c.t - a.b, a.t - c.b);
  const inS = (x, n, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + n); };
  const labs = [...document.querySelectorAll(o.labels)].filter(e => shown(e) && (e.textContent || '').trim()).map(e => ({ n: '"' + e.textContent.trim().slice(0, 30) + '"', r: R(e), el: e }));
  labs.forEach(x => {
    inS(x.r, x.n);
    const svg = x.el.ownerSVGElement, k = svg ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 1;
    [x.el, ...x.el.querySelectorAll('text, tspan')].forEach(t => { if (!t.textContent.trim() || t.closest('.fb2-sub, .pl2-sub, .eb2-sub, .ft2-sub, .cl2-sub')) return; const fs = parseFloat(getComputedStyle(t).fontSize) * (t.ownerSVGElement ? k : 1); if (fs < 10.95) out.push('text under 11 px: ' + x.n + ' ' + fs.toFixed(1)); });
  });
  // pills: a group's box; two labels of one group (a pill's two lines) are one label
  const groups = o.groups ? [...document.querySelectorAll(o.groups)].filter(shown).map(e => ({ n: 'pill "' + e.textContent.trim().slice(0, 30) + '"', r: R(e), el: e })) : [];
  groups.forEach(x => inS(x.r, x.n));
  const items = [...groups, ...labs.filter(x => !(o.groups && x.el.closest(o.groups)))];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    if (gap(items[i].r, items[j].r) < 4) out.push('labels closer than 4 px: ' + items[i].n + ' and ' + items[j].n);
  }
  const knobs = o.knobs ? [...document.querySelectorAll(o.knobs)].filter(shown).map(e => ({ r: R(e) })) : [];
  knobs.forEach(k => { inS(k.r, 'a knob', 2); items.forEach(a => { if (gap(a.r, k.r) < 0) out.push('a knob covers ' + a.n); }); });
  if (o.larger) {
    const main = document.querySelector(o.larger[0]);
    if (main && shown(main)) { const m = R(main), am = m.w * m.h; [...document.querySelectorAll(o.larger[1])].filter(shown).forEach(e => { const r = R(e); if (r.w * r.h > am * 1.001) out.push('not the largest object: ' + (e.getAttribute('class') || e.tagName)); }); }
  }
  const cause = document.querySelector(o.root + ' .tk2-cause');
  if (cause) {
    const rows = new Set([...cause.querySelectorAll('.tk2-cz, .tk2-cz-pre, .tk2-take, .tk2-cz-a')].filter(shown).map(e => Math.round(R(e).t + R(e).h / 2))).size;
    if (innerWidth <= 640 && rows > 2 && !cause.classList.contains('is-take')) out.push('cause line is ' + rows + ' rows: ' + cause.innerText.replace(/\s+/g, ' '));
    if (innerWidth >= 1000 && R(cause).b > innerHeight + 0.5) out.push('the cause line is below the screen');
  }
  if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
  return { out, causeH: cause ? Math.round(R(cause).h) : 0, cause: cause ? cause.innerText.replace(/\s+/g, ' ').trim() : '' };
};

/* The first visit: a cue shows, is whole, and covers no label, number or knob. */
export const cueProbe = (o) => {
  const R = e => e.getBoundingClientRect(), cue = [...document.querySelectorAll('.tk2-cue')].filter(e => e.getClientRects().length)[0];
  if (!cue) return ['no cue shown'];
  const r = R(cue), S = R(document.querySelector(o.scene)), out = [];
  if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) out.push('the cue is clipped by the stage');
  [...document.querySelectorAll(o.labels + ', ' + (o.knobs || '.tk2-dot'))].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none').forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) out.push('the cue covers ' + (e.textContent.trim() || 'a knob').slice(0, 24)); });
  return out;
};

/* Test yourself opens: a figure or a drawing stage, something to answer, no sideways scroll, Explore hidden. */
export async function testYourself(page, w, root, fails) {
  await page.click('.ls-root button:has-text("Test yourself")'); await page.waitForTimeout(700);
  const ty = await page.evaluate((root) => ({ fig: !!document.querySelector('.ls-stage svg'), step: !!document.querySelector('.ls-dock input, .ls-dock button, .ls-drill input, .ls-drill button, .fb-step button'), sw: document.documentElement.scrollWidth > innerWidth, ex: !!document.querySelector(root) && document.querySelector(root).getClientRects().length > 0 }), root);
  if (!ty.fig) fails.push(`${w} Test yourself: no figure on the stage`); if (!ty.step) fails.push(`${w} Test yourself: no step to answer`); if (ty.sw) fails.push(`${w} Test yourself: sideways scroll`); if (ty.ex) fails.push(`${w} Test yourself: the Explore stage still shows`);
  return 4;
}
export function heightOf(w) { return w <= 430 ? (w === 360 ? 740 : 844) : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w === 1440 ? 900 : 1080; }
