/* The shared part of the tools v2 width sweeps for the AP® Precalculus lean batch (unit circle, sinusoid builder,
   exponential and log lab; docs/tools-v2-pcalc-unit-circle-brief.md and its two siblings), after the pattern of
   scripts/tools-v2/pcalc-function-lab-sweep.mjs. A tool's sweep passes its page, its selectors, its states and a
   check that runs in the page (the words agree with the picture). At each state, light and dark, it asserts:
     - the page is really dark in a dark run (the site's key is localStorage nremt_theme);
     - every label, tag and chip is inside the scene; no two labels, tags, chips or numbers come within 4 px of each
       other (numbers with numbers excepted); no label or number under a knob;
     - no rendered text under 11 px;
     - the scene (the thing acted on) holds at least 60% of the tool's area;
     - the tool's own check (knobs where the drawn values put them, tags and cause line agreeing with the picture);
     - on a phone the cause line is at most two rows; no sideways scroll; no console errors.
   Once per width and theme: a first visit (one cue, whole, covering nothing; at 390x844, 1024x768 and 1280x800 the
   scene, the main knob, the cause line and the main button in view without scrolling), "?" shown whole. Once: #quiz
   opens Test yourself. Run one width per process: node <tool sweep> 390. Exit code 1 on any failure. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
export const HEIGHT = { 360: 740, 390: 844, 430: 932, 600: 960, 768: 1024, 820: 1180, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };

/* o: { page, root, scene, labels, ticks, knob, play, keys (localStorage first-time keys), hook (window name),
        premium (answer yes to Premium), states: [[name, fn(T, arg) run in page, arg]], check (in page: (T) -> [problems]),
        ready (selector to wait for), after(page, run, fail) } */
export async function sweep(o) {
  const { chromium } = require('playwright');
  const server = createServer((req, res) => {
    const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
    if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    // Premium is unlocked in this test only (never committed): has() answers yes
    if (o.premium && p.endsWith(join('assets', 'premium.js'))) { res.writeHead(200, { 'Content-Type': TYPES['.js'] }); res.end(readFileSync(p, 'utf8').replace('function has(course) {', 'function has(course) { return true;')); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const args = process.argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null, ti = args.indexOf('--themes');
  const THEMES = (ti >= 0 ? args[ti + 1] : 'light,dark').split(',');
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  async function open(w, h, theme, cue, hash) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: cue ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage(), errs = [];
    page.on('console', m => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await page.addInitScript(([theme, keys, cue, premium]) => {
      window.LevlToolTest = true;
      try { localStorage.setItem('nremt_theme', theme); if (!cue) keys.forEach(k => localStorage.setItem(k, '1')); } catch (e) {}
    }, [theme, o.keys, !!cue, !!o.premium]);
    await page.goto(BASE + o.page + (hash || ''), { waitUntil: 'load' });
    if (!hash) { await page.waitForSelector(o.ready, { timeout: 15000 }); await page.evaluate(() => document.fonts && document.fonts.ready); await page.waitForTimeout(350); }
    return { ctx, page, errs };
  }
  const probe = ([theme, sel, checkSrc, hook]) => {
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && getComputedStyle(e).opacity !== '0' && !e.closest('[hidden]') && R(e).w > 0;
    const q = s => [...document.querySelectorAll(s)].filter(vis), out = [];
    const root = document.querySelector(sel.root), sc = R(document.querySelector(sel.scene));
    const hit = (a, c, g = 0) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
    if (theme === 'dark' && document.documentElement.getAttribute('data-theme') !== 'dark') out.push('the dark run is not dark');
    const labs = q(sel.labels).map(e => ({ n: 'label "' + e.textContent.trim() + '"', r: R(e) }));
    const ticks = q(sel.ticks).map(e => ({ n: 'number "' + e.textContent + '"', r: R(e), tick: true }));
    const tags = q(sel.root + ' .tk2-tag').map(e => ({ n: 'tag "' + e.textContent + '"', r: R(e) }));
    const chips = q(sel.root + ' .tk2-chip').map(e => ({ n: 'chip', r: R(e) }));
    const knobs = q(sel.root + ' .tk2-handle:not([hidden]) .tk2-dot, ' + sel.root + ' .tk2-drag:not([hidden]) .tk2-dot').map(e => ({ n: 'knob', r: R(e) }));
    const tol = 0.8;
    [...labs, ...tags, ...chips, ...ticks].forEach(x => { if (x.r.l < sc.l - tol || x.r.r > sc.r + tol || x.r.t < sc.t - tol || x.r.b > sc.b + tol) out.push('outside the scene: ' + x.n); });
    const all = [...labs, ...tags, ...ticks, ...chips];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], c = all[j]; if (a.tick && c.tick) continue;
      if (hit(a.r, c.r, 4)) out.push('too close: ' + a.n + ' and ' + c.n);
    }
    [...labs, ...ticks, ...chips].forEach(a => knobs.forEach(c => { if (hit(a.r, c.r, 1)) out.push(a.n + ' under a knob'); }));
    tags.forEach(a => knobs.forEach(c => { if (hit(a.r, c.r, -2)) out.push(a.n + ' under a knob'); }));
    for (let i = 0; i < knobs.length; i++) for (let j = i + 1; j < knobs.length; j++) if (hit(knobs[i].r, knobs[j].r, 0)) out.push('two knobs touch');
    [...document.querySelectorAll(sel.root + ' text, ' + sel.root + ' .tk2-tag, ' + sel.root + ' .tk2-cz, ' + sel.root + ' .tk2-chip, ' + sel.root + ' .tk2-play, ' + sel.root + ' button, ' + sel.root + ' select')].filter(vis).forEach(e => {
      const svg = e.closest('svg'), k = svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? R(svg).w / svg.viewBox.baseVal.width : 1;
      const fs = parseFloat(getComputedStyle(e).fontSize) * (svg ? k : 1); if (e.textContent.trim() && fs < 10.95) out.push('text under 11 px (' + fs.toFixed(1) + '): ' + e.textContent.slice(0, 30));
    });
    const rr = R(root), share = sc.w * sc.h / (rr.w * rr.h);
    if (share < 0.6) out.push('the scene is ' + (share * 100).toFixed(0) + '% of the tool');
    try { const own = (new Function('return ' + checkSrc))()(window[hook]); own.forEach(x => out.push(x)); } catch (e) { out.push('check threw: ' + e.message); }
    const causeEl = document.querySelector(sel.root + ' .tk2-cause');
    const rows = new Set(q(sel.root + ' .tk2-cz').map(e => Math.round(R(e).t))).size;
    if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows: ' + causeEl.innerText);
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push('sideways scroll');
    return { out, share };
  };
  let checks = 0, states = 0; const fails = [], relooks = [], minShare = {};
  const fail = (w, th, name, list) => list.forEach(f => fails.push(`${w} ${th} ${name}: ${f}`));
  const sel = { root: o.root, scene: o.scene, labels: o.labels, ticks: o.ticks };
  for (const w of WIDTHS) {
    const h = HEIGHT[w] || 900, W4 = String(w).padStart(4, '0');
    for (const theme of THEMES) {
      { const c = await open(w, h, theme, true);
        await c.page.waitForTimeout(500);
        const bad = await c.page.evaluate(([sel, knob, play]) => {
          const R = e => e.getBoundingClientRect(), cue = document.querySelectorAll('.tk2-cue'), out = [];
          if (cue.length !== 1) return ['cues on screen: ' + cue.length];
          const r = R(cue[0]), S = R(document.querySelector(sel.scene));
          if (r.left < S.left - 1 || r.right > S.right + 1 || r.top < S.top - 1 || r.bottom > S.bottom + 1) out.push('the cue is clipped by the scene');
          const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && !e.closest('[hidden]');
          const hit = (a, c) => !(a.right + 3 <= c.left || c.right + 3 <= a.left || a.bottom + 3 <= c.top || c.bottom + 3 <= a.top);
          [...document.querySelectorAll(sel.labels + ', ' + sel.root + ' .tk2-tag, ' + sel.root + ' .tk2-dot')].filter(vis).forEach(e => { if (hit(r, R(e))) out.push('the cue covers ' + (e.textContent || e.getAttribute('class'))); });
          const fitW = [[390, 844], [1024, 768], [1280, 800]].some(([a, b]) => a === innerWidth && b === innerHeight);
          if (fitW) [['the scene', sel.scene], ['the main knob', knob], ['the cause line', sel.root + ' .tk2-cause'], ['the main button', play]].forEach(([n, s]) => { const e = document.querySelector(s); if (!e) { out.push(n + ' is missing'); return; } const b = R(e); if (b.top < -0.5 || b.bottom > innerHeight + 0.5) out.push(n + ' is not in view at ' + innerWidth + 'x' + innerHeight); });
          return out;
        }, [sel, o.knob, o.play]);
        checks += 8; states++;
        fail(w, theme, 'first visit', bad.concat(c.errs));
        if (SHOTS) await c.page.locator(o.root).screenshot({ path: join(SHOTS, `${W4}-${theme}-00-first.png`) });
        await c.ctx.close(); }
      const c = await open(w, h, theme, false), page = c.page;
      const run = async (name, fn, arg) => {
        await page.evaluate(([src, hook, arg]) => (new Function('return ' + src))()(window[hook], arg), [fn.toString(), o.hook, arg]);
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
        let r = await page.evaluate(probe, [theme, sel, o.check.toString(), o.hook]);
        if (r.out.length) { await page.waitForTimeout(300); const r2 = await page.evaluate(probe, [theme, sel, o.check.toString(), o.hook]); if (!r2.out.length) relooks.push(`${w} ${theme} ${name}: ${r.out[0]}`); r = r2; }
        checks += 16; states++;
        fail(w, theme, name, r.out);
        minShare[w] = Math.min(minShare[w] ?? 1, r.share);
        if (SHOTS) await page.locator(o.root).screenshot({ path: join(SHOTS, `${W4}-${theme}-${name}.png`) });
      };
      for (const [name, fn, arg] of o.states) await run(name, fn, arg);
      if (o.after) await o.after(page, run, (n, l) => fail(w, theme, n, l), () => checks++);
      // "?" is shown whole
      await page.click('.ls-help');
      await page.waitForTimeout(250);
      { const r = await page.evaluate(s => { const e = document.querySelector(s); return e ? { vis: e.getBoundingClientRect().width > 0, n: e.textContent.trim().length } : null; }, o.ref);
        checks++; if (!r || !r.vis || r.n < 200) fail(w, theme, '?', ['the reference is not shown whole: ' + JSON.stringify(r)]); }
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `${W4}-${theme}-zz-ref.png`) });
      fail(w, theme, 'console', c.errs);
      await c.ctx.close();
    }
    console.log(`${w}: done (${states} states so far, scene at least ${(minShare[w] * 100).toFixed(0)}%)`);
  }
  { const w = WIDTHS[0], h = HEIGHT[w] || 900, c = await open(w, h, 'light', false, '#quiz');
    await c.page.waitForSelector('.cd-step, .cd-steps', { timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(500);
    const r = await c.page.evaluate(() => ({ quiz: document.querySelector('.ls-root') ? document.querySelector('.ls-root').getAttribute('data-mode') : null, steps: document.querySelectorAll('.cd-step').length }));
    checks += 2; if (r.quiz !== 'quiz' || !r.steps) fail(w, 'light', '#quiz', ['#quiz does not open Test yourself: ' + JSON.stringify(r)]);
    fail(w, 'light', '#quiz console', c.errs);
    await c.ctx.close(); }
  await browser.close(); server.close();
  console.log(`${states} states, ${checks} checks, ${fails.length} failures (passed on a second look: ${relooks.length})`);
  relooks.forEach(x => console.log('  second look: ' + x));
  if (fails.length) { console.log(fails.slice(0, 80).join('\n')); process.exit(1); }
}
