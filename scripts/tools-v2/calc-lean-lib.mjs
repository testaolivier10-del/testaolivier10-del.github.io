/* Shared helpers for the sweeps of the AP® Calculus AB tools built in the lean round (rule drills, curve analyzer,
   related rates): a static server, a page opened at a width and theme (dark asserted), the layout probe every state
   runs, and the report. Each tool's sweep (scripts/tools-v2/calc-<tool>-sweep.mjs) adds its own states and the checks
   that tie its picture and its words together. Premium is unlocked only in the browser (premium.js's has() answered
   true by a route), never in a file.

   probe(opts) runs in the page:
     opts.scene   the picture's box (labels and knobs must stay inside it)
     opts.labels  selectors of words on the picture (all checked: inside, 11 px or more, 4 px apart)
     opts.marks   selectors of things words must not sit under (knobs)
     opts.cause   the cause line (at most two rows on a phone)
   Returns { out: [problems], ch: cause line height }. */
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
  const args = argv.slice(2), si = args.indexOf('--shots');
  const o = {
    BASE: 'http://127.0.0.1:' + server.address().port, server,
    SHOTS: si >= 0 ? args[si + 1] : null, DARK: args.includes('--dark'), FIT: args.includes('--fit'), FRAMES: args.includes('--frames'),
    WIDTHS: (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number),
    PREMIUM: readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;'),
    browser: await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }),
    total: 0, fails: 0
  };
  o.THEME = o.DARK ? 'dark' : 'light';
  if (o.SHOTS) mkdirSync(o.SHOTS, { recursive: true });
  o.open = async (w, h, page0, { keys = [], cue = false, motion = false, ready, wait = 500 } = {}) => {
    const ctx = await o.browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: motion ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage(), errs = [];
    page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await page.route('**/assets/premium.js', r => r.fulfill({ body: o.PREMIUM, contentType: 'application/javascript' }));
    await page.addInitScript(t => { window.LevlToolTest = true; try { localStorage.setItem('nremt_theme', t); } catch (e) {} }, o.THEME);
    if (!cue) await page.addInitScript(k => { try { k.forEach(x => localStorage.setItem(x, '1')); } catch (e) {} }, keys);
    await page.goto(o.BASE + page0, { waitUntil: 'load' });
    if (ready) await page.waitForSelector(ready);
    await page.waitForTimeout(wait);
    const dark = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark');
    if (o.DARK && !dark) throw new Error('the page is not dark');
    if (!o.DARK && dark) throw new Error('the page is dark');
    return { page, errs, ctx };
  };
  o.report = (w, name, list) => { o.total++; if (list.length) { o.fails += list.length; console.log(`${w} ${o.THEME} ${name}: ` + [...new Set(list)].slice(0, 8).join('; ')); } };
  o.settle = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  o.end = async (label) => {
    await o.browser.close(); o.server.close();
    console.log(`${label} ${o.THEME}: ${o.total} states, ${o.fails} problems`);
    process.exit(o.fails ? 1 : 0);
  };
  return o;
}

/* Runs in the page (pass it to page.evaluate with its options). */
export const probe = (opt) => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => { if (!e || !e.getClientRects().length || e.closest('[hidden]')) return false; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return false; let p = e.parentElement; while (p) { const c = getComputedStyle(p); if (+c.opacity < 0.05 || c.display === 'none') return false; p = p.parentElement; } const r = R(e); return r.w > 0 && r.h > 0; };
  const q = s => [...document.querySelectorAll(s)].filter(vis), out = [];
  const scEl = document.querySelector(opt.scene), sc = R(scEl);
  const inS = (x, name, tol = 0.6) => { if (x.l < sc.l - tol || x.r > sc.r + tol || x.t < sc.t - tol || x.b > sc.b + tol) out.push('clipped: ' + name); };
  const hit = (a, c, g = 0.6) => !(a.r - g <= c.l || c.r - g <= a.l || a.b - g <= c.t || c.b - g <= a.t);
  const name = e => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const labs = q(opt.labels.join(',')).map(e => ({ n: 'label "' + name(e) + '"', r: R(e), e }));
  const marks = (opt.marks || []).length ? q(opt.marks.join(',')).map(e => ({ n: 'knob', r: R(e) })) : [];
  labs.forEach(x => inS(x.r, x.n));
  marks.forEach(x => inS(x.r, x.n));
  labs.forEach(x => {
    // the smallest rendered text inside the label (svg text: font size times the svg's scale)
    let fs = parseFloat(getComputedStyle(x.e).fontSize);
    const svg = x.e.ownerSVGElement; if (svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) fs *= svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    if (!svg) x.e.querySelectorAll('*').forEach(c => { if (c.tagName.toLowerCase() === 'mi' || c.tagName.toLowerCase() === 'mn' || c.tagName.toLowerCase() === 'mo') { const f = parseFloat(getComputedStyle(c).fontSize); const sup = c.closest('msup > :not(:first-child), msub > :not(:first-child), msubsup > :not(:first-child), mfrac, mroot > :last-child'); if (!sup && f < fs) fs = f; } });
    if (fs < 10.95) out.push(x.n + ' renders at ' + fs.toFixed(1) + ' px');
  });
  if (!opt.noOverlap) for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
    if (opt.pairOk && opt.pairOk(labs[i].e, labs[j].e)) continue;
    if (hit(labs[i].r, labs[j].r, -4)) out.push('closer than 4 px: ' + labs[i].n + ' and ' + labs[j].n);
  }
  labs.forEach(a => marks.forEach(c => { if (hit(a.r, c.r, 1)) out.push(a.n + ' under a knob'); }));
  if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + document.scrollingElement.scrollWidth);
  const ce = document.querySelector(opt.cause), ch = ce ? ce.getBoundingClientRect().height : 0;
  if (ce && innerWidth <= 640 && ch > 2 * 34 + 18) out.push('cause line ' + ch.toFixed(0) + ' px tall on a phone');
  q('.tk2-cue').forEach(c => { const r = R(c); inS(r, 'cue'); labs.forEach(a => { if (hit(a.r, r)) out.push('the cue covers ' + a.n); }); });
  return { out, ch: Math.round(ch) };
};

/* --fit: at these screens the main control, the picture and the cause line are in view at once once the stage's top is
   at the top of the screen, and the picture does not scroll inside itself. */
export const FIT_SIZES = [[390, 844], [1024, 768], [1280, 800], [375, 667], [360, 740]];
export const fitCheck = (opt) => {
  const out = [], top = (document.querySelector(opt.top) || document.querySelector(opt.scene)).getBoundingClientRect().top + scrollY - 6;
  window.scrollTo(0, top);
  const sc = document.querySelector(opt.scene).getBoundingClientRect(), ce = document.querySelector(opt.cause).getBoundingClientRect();
  const ctl = opt.control ? document.querySelector(opt.control) : null, cr = ctl ? ctl.getBoundingClientRect() : null;
  if (sc.top < -1 || sc.bottom > innerHeight + 1) out.push('the picture is not all in view (' + Math.round(sc.top) + ' to ' + Math.round(sc.bottom) + ' of ' + innerHeight + ')');
  if (ce.bottom > innerHeight + 1) out.push('the cause line is below the screen (' + Math.round(ce.bottom) + ' of ' + innerHeight + ')');
  if (cr && (cr.top < -1 || cr.bottom > innerHeight + 1)) out.push('the main control is out of view');
  const s = document.querySelector(opt.scene); if (s.scrollHeight > s.clientHeight + 1) out.push('the picture scrolls inside itself');
  return out;
};
