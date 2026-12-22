/* Shared runner for the AP® Biology lean group 2 sweeps (meiosis and nondisjunction, operons), copied from
   scripts/tools-v2/chem-lean-sweep-lib.mjs with the Premium unlock (assets/premium.js routed for the run only, never
   committed) and each tool's own Test yourself hash and check. Each tool's sweep file passes its page, its states and its
   own "agree" probe (the words on screen against what is drawn); this file opens the page at each width, light and
   dark (the dark run asserts the page is really dark), and checks at every state:
     - nothing on the picture is clipped by the stage (every svg text, every tap target, the cue);
     - every svg text sits at least 4 px clear of every other, and none renders under 11 px;
     - every tap target acts on what is drawn under it (elementFromPoint at its centre is that button);
     - the tool's agree probe (numbers, counts, labels and the cause line against the drawn state);
     - on a phone the cause line is at most two rows and keeps one height over the states; no sideways scroll;
       no console errors;
     - the screen fit: with the scene at the top of a phone screen (or as the page opens elsewhere) the tool's named
       parts and the cause line are on screen, and the card does not scroll inside;
     - on a first visit the cue is whole, inside the stage, and covers no text;
     - Test yourself (#quiz) shows the drill and not the Explore stage.
   Options: widths as the first argument (default all ten), --shots dir, --height H, --perf (frame times of the tool's
   perf action, CPU x4). Run one width per process. Exit code 1 on any failure. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
let chromium;
try { ({ chromium } = createRequire(join(ROOT, 'package.json'))('playwright')); }
catch (e) { ({ chromium } = createRequire('/home/claude/testaolivier10-del.github.io/package.json')('playwright')); }
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const IGNORE = /ERR_FAILED|ERR_BLOCKED|Service Worker|net::/;
export function HEIGHT(w, fix) { return fix || (w <= 430 ? 844 : w <= 600 ? 960 : w <= 820 ? 1024 : w <= 1024 ? 768 : w <= 1280 ? 800 : w <= 1440 ? 900 : 1080); }

export async function run(T) {
  const server = createServer((req, res) => {
    const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
    if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const args = process.argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null, hi = args.indexOf('--height'), HFIX = hi >= 0 ? +args[hi + 1] : 0;
  const PERF = args.includes('--perf');
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const fails = []; let checks = 0, states = 0;
  async function until(page, fn, ms = 20000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn).catch(() => false)) return; await page.waitForTimeout(50); } throw new Error('timed out waiting'); }
  async function open(o) {
    const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: o.reduced ? 'reduce' : 'no-preference', hasTouch: !!o.touch });
    const page = await ctx.newPage(), errs = [];
    page.on('console', m => { if (m.type() === 'error' && !IGNORE.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await page.route(/assets\/premium\.js/, async r => { const resp = await r.fetch(); const b = (await resp.text()).replace('function has(course) {', 'function has(course) { return true;'); r.fulfill({ response: resp, body: b }); });
    await page.addInitScript(([cue, theme, keys]) => { try { localStorage.setItem('nremt_theme', theme); if (!cue) keys.forEach(k => { localStorage.setItem('tk2c:' + k, '1'); localStorage.setItem('tk2h:' + k, '1'); }); } catch (e) {} }, [!!o.cue, o.theme || 'light', T.cueKeys]);
    await page.goto(BASE + T.page + (o.hash || ''), { waitUntil: 'load' });
    await page.addScriptTag({ content: T.agreeSrc });
    if (!o.hash) { await until(page, new Function('return !!(window.' + T.api + ' && window.' + T.api + '.G())')); await page.waitForTimeout(450); }
    else await page.waitForTimeout(1500);
    if (o.theme === 'dark') { const dk = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'); if (!dk) errs.push('the page is not dark in the dark run'); }
    return { page, errs, ctx };
  }
  const settle = async page => { await until(page, new Function('return !window.' + T.api + '.busy()')); await page.waitForTimeout(150); };
  const probe = new Function('o', `const sceneSel = o[0], rootSel = o[1], tapSel = o[2];
    const out = [], R = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && +getComputedStyle(e).opacity !== 0;
    const scene = document.querySelector(sceneSel), S = R(scene), svg = scene.querySelector('svg'), k = svg.getBoundingClientRect().width / (svg.viewBox.baseVal.width || 1);
    const inS = (x, n, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + n); };
    const gap = (a, c, g) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
    const texts = [...scene.querySelectorAll('svg text')].filter(vis).filter(t => t.textContent.replace(/\\u200b/g, '').trim() && !t.closest('.no-sweep')).map(t => ({ n: 'text "' + t.textContent.trim().slice(0, 30) + '"', r: R(t) }));
    texts.forEach(x => inS(x.r, x.n));
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) if (gap(texts[i].r, texts[j].r, 4)) out.push('closer than 4 px: ' + texts[i].n + ' and ' + texts[j].n);
    [...scene.querySelectorAll('svg text, svg tspan')].filter(vis).filter(t => t.textContent.replace(/\\u200b/g, '').trim()).forEach(t => { const fs = parseFloat(getComputedStyle(t).fontSize) * k; if (fs < 10.95) out.push('text under 11 px: "' + t.textContent.slice(0, 20) + '" ' + fs.toFixed(1)); });
    const taps = [...scene.querySelectorAll(tapSel || '.tk2-tap, .tk2-spot')].filter(vis);
    taps.forEach((t, i) => { const r = R(t); inS(r, 'tap ' + (t.getAttribute('aria-label') || i)); const e = document.elementFromPoint(r.l + r.w / 2, r.t + r.h / 2); if (e !== t && !t.contains(e)) out.push('tap target ' + (t.getAttribute('aria-label') || i) + ' is covered by ' + (e && (e.getAttribute('class') || e.tagName))); });
    const cause = document.querySelector(rootSel + ' .tk2-cause');
    const rows = new Set([...document.querySelectorAll(rootSel + ' .tk2-cz')].map(e => Math.round(R(e).t))).size;
    if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows: ' + cause.innerText);
    if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
    return { out, causeH: Math.round(R(cause).height) };`);
  const fitProbe = new Function('o', `const sceneSel = o[0], rootSel = o[1], needSrc = o[2];
    const out = [], R = e => e.getBoundingClientRect();
    const scene = document.querySelector(sceneSel);
    if (innerWidth <= 640) window.scrollTo(0, R(scene).top + scrollY);
    const body = scene.closest('.ls-stage-body') || scene.closest('.ls-stage');
    if (innerWidth > 640 && body && body.scrollHeight - body.clientHeight > 2) out.push('the card scrolls inside (' + body.scrollHeight + ' in ' + body.clientHeight + ')');
    const box = innerWidth > 640 && body ? R(body) : { top: 0, bottom: innerHeight };
    const need = (new Function(needSrc))();
    need['cause line'] = document.querySelector(rootSel + ' .tk2-cause');
    Object.keys(need).forEach(k => { const e = need[k]; if (!e) return out.push('no ' + k); const r = R(e); if (r.top < Math.max(0, box.top) - 1 || r.bottom > Math.min(innerHeight, box.bottom) + 1) out.push(k + ' off screen (' + Math.round(r.top) + ' to ' + Math.round(r.bottom) + ' of ' + innerHeight + ')'); });
    window.scrollTo(0, 0);
    return out;`);
  const W4 = w => String(w).padStart(4, '0');
  if (!PERF) for (const w of WIDTHS) {
    const h = HEIGHT(w, HFIX);
    for (const theme of ['light', 'dark']) {
      {
        const c = await open({ w, h, cue: true, theme });
        const bad = await c.page.evaluate(([sceneSel]) => { const R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.tk2-cue')].filter(e => e.getClientRects().length)[0]; if (!q) return ['no cue shown'];
          const r = R(q), S = R(document.querySelector(sceneSel)), out = [];
          if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) out.push('the cue is clipped by the stage');
          if (parseFloat(getComputedStyle(q).fontSize) < 11) out.push('the cue text is under 11 px');
          [...document.querySelectorAll(sceneSel + ' svg text')].filter(e => e.getClientRects().length && !e.closest('[hidden]') && e.textContent.trim()).forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) out.push('the cue covers "' + e.textContent.trim().slice(0, 24) + '"'); });
          return out; }, [T.sceneSel]);
        states++; checks += 3; bad.forEach(m => fails.push(`${w} ${theme} first visit: ${m}`));
        if (SHOTS) await c.page.locator(T.rootSel).screenshot({ path: join(SHOTS, `${W4(w)}-${theme}-0-first-visit.png`) });
        c.errs.forEach(e => fails.push(`${w} ${theme} first visit: console ${e}`));
        await c.ctx.close();
      }
      const c = await open({ w, h, theme });
      const fit = await c.page.evaluate(fitProbe, [T.sceneSel, T.rootSel, T.fitNeed]); states++; checks += 5; fit.forEach(m => fails.push(`${w}x${h} ${theme} screen fit: ${m}`));
      const causeH = [];
      for (const st of T.states) {
        await c.page.evaluate(new Function(st.go));
        await page_settle(c.page, settle, st);
        const res = await c.page.evaluate(probe, [T.sceneSel, T.rootSel, T.tapSel]);
        const ag = await c.page.evaluate(() => window.__agree());
        states++; checks += 12 + (ag.n || 0);
        res.out.concat(ag.out).forEach(m => fails.push(`${w} ${theme} ${st.label}: ${m}`));
        if (!st.noCauseH) causeH.push(res.causeH);
        if (SHOTS) await c.page.locator(T.rootSel).screenshot({ path: join(SHOTS, `${W4(w)}-${theme}-${st.label}.png`) });
      }
      if (w <= 640 && new Set(causeH).size > 1) fails.push(`${w} ${theme}: the cause line changes height on a phone (${[...new Set(causeH)].join(', ')})`);
      if (T.after) { const more = await T.after(c.page, { w, h, theme, settle }); states++; checks += more.n || 1; (more.out || []).forEach(m => fails.push(`${w} ${theme} ${m}`)); }
      c.errs.forEach(e => fails.push(`${w} ${theme}: console ${e}`));
      await c.ctx.close();
      for (const qz of T.quiz) {
        const q = await open({ w, h, theme, hash: qz.hash });
        await q.page.waitForTimeout(400);
        const qb = await q.page.evaluate(new Function('o', qz.check + `
          const out2 = []; const st = document.querySelector(o); if (st && st.getClientRects().length && !st.closest('[hidden]')) out2.push('the Explore stage shows in Test yourself');
          if (document.documentElement.scrollWidth > innerWidth) out2.push('sideways scroll');
          [...document.querySelectorAll('.ls-stage svg text')].filter(e => e.getClientRects().length && e.textContent.trim()).forEach(t => { const k = t.ownerSVGElement.getBoundingClientRect().width / (t.ownerSVGElement.viewBox.baseVal.width || t.ownerSVGElement.getBoundingClientRect().width); const fs = parseFloat(getComputedStyle(t).fontSize) * k; if (fs < 10.95) out2.push('Test yourself text under 11 px: ' + t.textContent.slice(0, 20) + ' ' + fs.toFixed(1)); });
          return check().concat(out2);`), T.rootSel);
        states++; checks += 4; qb.forEach(m => fails.push(`${w} ${theme} Test yourself ${qz.hash}: ${m}`)); q.errs.forEach(e => fails.push(`${w} ${theme} Test yourself ${qz.hash}: console ${e}`));
        if (SHOTS) await q.page.screenshot({ path: join(SHOTS, `${W4(w)}-${theme}-9-test-${qz.hash.slice(1)}.png`) });
        await q.ctx.close();
      }
    }
    console.log(`${w}: done`);
  }
  if (PERF) for (const w of WIDTHS) {
    const h = HEIGHT(w, HFIX), c = await open({ w, h });
    const cdp = await c.ctx.newCDPSession(c.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await c.page.evaluate(() => { window.__f = []; let last = performance.now(); window.__on = true; const loop = t => { window.__f.push(t - last); last = t; if (window.__on) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    await T.perf(c.page);
    const f = await c.page.evaluate(() => { window.__on = false; return window.__f.slice(2).sort((a, b) => a - b); });
    const med = f[Math.floor(f.length / 2)], p95 = f[Math.floor(f.length * 0.95)];
    console.log(`${w} perf: ${f.length} frames, median ${med.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`);
    if (p95 > 50.5) fails.push(`${w} perf p95 ${p95.toFixed(1)} ms`);
    await c.ctx.close();
  }
  await browser.close(); server.close();
  if (fails.length) { console.log(fails.slice(0, 80).join('\n')); console.log(`${T.name} sweep: ${states} states, ${checks} checks, ${fails.length} failures`); process.exit(1); }
  console.log(`${T.name} sweep: ${states} states, ${checks} checks, 0 failures` + (PERF ? ' (perf)' : ''));
}
async function page_settle(page, settle, st) { if (st.wait) await page.waitForTimeout(st.wait); await settle(page); }
