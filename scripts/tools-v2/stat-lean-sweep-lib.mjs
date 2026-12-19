/* Shared runner for the lean AP Statistics tools v2 sweeps (docs/tools-v2-builder-brief.md "Lean process"):
   scripts/tools-v2/stat-distribution-areas-sweep.mjs, stat-probability-trees-sweep.mjs and stat-regression-lab-sweep.mjs.
   The pattern of scripts/tools-v2/stat-p-value-explorer-sweep.mjs, written once for three tools: each tool hands over
   its page, its test hook (window.<hook>, set when window.LevlToolTest is on), its landmark states, its label
   selectors and its AGREE function (every number read back from the picture as drawn).
   Checks at every state, widths 360 to 1920, light and dark (the dark run asserts data-theme="dark" through
   localStorage.nremt_theme):
     - no sideways scroll; nothing clipped by the scene (every label, sign, pill and the knobs);
     - labels never overlap each other (4 px) and keep clear of the posts, poles and knobs; no text under 11 px;
     - phones: the cause line at most two rows and the same height in every state;
     - the acted-on picture is the largest part of the scene;
     - the knob, the picture and the cause line show together at 390 x 844, 375 x 667, 360 x 740, 1024 x 768 and
       1280 x 800 with no inner scroll;
     - AGREE; "?" is filled and names the current number; no console errors.
   --frames (390 and 1440): AGREE after every animation frame through the tool's frame script (drags, keys, switches,
   leaving mid change, a real touch drag at 390, reduced motion). */
import { createServer } from 'node:http';
import { existsSync, statSync, createReadStream, readFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const WIDTHS = [360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920];
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };

export async function run(cfg) {
  const ONE = arg('--width', null), FRAMES = process.argv.includes('--frames'), SHOTS = arg('--shots', null), THEME = arg('--theme', 'both');
  if (!ONE && !FRAMES) {
    let pass = 0, fail = 0, bad = false;
    const runs = WIDTHS.map(w => ['--width', String(w)]).concat([['--frames']]);
    for (const a of runs) {
      const r = spawnSync(process.execPath, [cfg.script, ...a, ...(SHOTS ? ['--shots', SHOTS] : [])], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
      process.stdout.write(r.stdout);
      const m = /(\d+) passed, (\d+) failed/.exec(r.stdout || '');
      if (m) { pass += +m[1]; fail += +m[2]; } else bad = true;
    }
    console.log(`\n${cfg.name} sweep, all runs: ${pass} passed, ${fail} failed${bad ? ' (a run did not finish)' : ''}`);
    process.exit(fail || bad ? 1 : 0);
  }
  let chromium;
  try { ({ chromium } = await import('playwright')); }
  catch (e) {
    for (const r of [process.env.PW_ROOT, '/home/claude/nm', '/opt/npm-tools'].filter(Boolean)) { try { ({ chromium } = createRequire(r + '/')('playwright')); break; } catch (e2) {} }
    if (!chromium) { console.error('This sweep needs playwright (set PW_ROOT).'); process.exit(0); }
  }
  const EXE = process.env.CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome') ? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' : undefined);
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
  const server = createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const file = resolve(ROOT, '.' + p);
    if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    // Premium is unlocked in this test only (never committed): has() answers yes
    if (p === '/assets/premium.js') { res.writeHead(200, { 'Content-Type': MIME['.js'] }); res.end(readFileSync(file, 'utf8').replace('function has(course) {', 'function has(course) { return true;')); return; }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
  });
  await new Promise(ok => server.listen(0, ok));
  const PORT = server.address().port, URL0 = `http://localhost:${PORT}/statistics/tools/${cfg.page}.html`;
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  let pass = 0; const fails = [];
  const ok = (c, msg) => { if (c) pass++; else fails.push(msg); };

  async function open(w, h, dark, o = {}) {
    const browser = await chromium.launch({ executablePath: EXE });
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 600, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
    await ctx.route(u => !u.href.startsWith(`http://localhost:${PORT}`) && !u.href.startsWith('data:'), r => r.abort());
    const page = await ctx.newPage(); const errs = [];
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await page.addInitScript(([dark, keys, frames, hook]) => {
      window.LevlToolTest = 1;
      try { if (dark) localStorage.setItem('nremt_theme', 'dark'); keys.forEach(k => localStorage.setItem(k, '1')); } catch (e) {}
      if (frames) {
        const raf = window.requestAnimationFrame.bind(window);
        window.__fr = { n: 0, bad: [] };
        window.requestAnimationFrame = (cb) => raf((t) => { cb(t); if (window.__AGREE && window[hook]) { window.__fr.n++; const b = window.__AGREE(); if (b.length && window.__fr.bad.length < 20) window.__fr.bad.push(b.join('; ')); } });
      }
    }, [dark, o.noCue ? cfg.cueKeys : [], !!o.frames, cfg.hook]);
    await page.goto(URL0 + (o.hash || ''));
    if (!o.hash) await page.waitForSelector(cfg.ready, { timeout: 30000 });
    await page.waitForTimeout(700);
    await page.evaluate(`window.__AGREE = ${cfg.agree.toString()}`);
    return { browser, page, errs };
  }
  const until = async (page, fn, a) => { for (let i = 0; i < 200; i++) { if (await page.evaluate(fn, a)) return true; await page.waitForTimeout(50); } return false; };
  const still = (page) => until(page, (h) => !window[h].busy(), cfg.hook);

  // the generic checks of one state (runs in the page)
  const CHECK = ([sel, phone]) => {
    const out = [], sc = document.querySelector(sel.scene), R = sc.getBoundingClientRect();
    if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push('sideways scroll ' + document.documentElement.scrollWidth);
    const vis = (e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; let p = e.parentElement; while (p && p !== sc) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity === 0) return false; p = p.parentElement; } const r = e.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5; };
    const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, e }; };
    const name = (e) => (e.getAttribute('class') || e.tagName) + ' "' + (e.textContent || '').trim().slice(0, 24) + '"';
    const labs = [...sc.querySelectorAll(sel.labels)].filter(vis).map(box);
    const ruler = [...sc.querySelectorAll(sel.ruler || '.none')].filter(vis).map(box);
    const knobs = [...sc.querySelectorAll('.tk2-knob')].filter(e => vis(e) && !e.closest('[hidden]')).map(box);
    for (const b of labs.concat(ruler, knobs)) if (b.l < R.left - 0.5 || b.r > R.right + 0.5 || b.t < R.top - 0.5 || b.b > R.bottom + 0.5) out.push('clipped ' + name(b.e));
    const hit = (a, b, m) => a.l < b.r + m && b.l < a.r + m && a.t < b.b + m && b.t < a.b + m;
    for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) if (!labs[i].e.contains(labs[j].e) && !labs[j].e.contains(labs[i].e) && hit(labs[i], labs[j], 4)) out.push('overlap ' + name(labs[i].e) + ' / ' + name(labs[j].e));
    for (let i = 0; i < ruler.length; i++) for (let j = i + 1; j < ruler.length; j++) if (hit(ruler[i], ruler[j], 2)) out.push('ruler overlap ' + name(ruler[i].e) + ' / ' + name(ruler[j].e));
    for (const k of knobs) for (const l of labs) if (hit(k, l, 2)) out.push('knob covers ' + name(l.e));
    // poles and other lines a label must keep clear of
    const lines = [...sc.querySelectorAll(sel.lines || '.none')].filter(vis).map(box);
    for (const l of labs) { if (l.e.matches(sel.own || '.none')) continue; for (const p of lines) if (hit(l, p, 3)) out.push('label on a line ' + name(l.e)); }
    for (const t of sc.querySelectorAll('text')) if (vis(t) && parseFloat(getComputedStyle(t).fontSize) < 11) out.push('text under 11 px ' + name(t));
    const big = sc.querySelector(sel.big); if (big) { const r = big.getBoundingClientRect(); if (r.width * r.height < 0.3 * R.width * R.height) out.push('the picture is not the largest part'); }
    const cz = document.querySelector(sel.cause); const czh = cz ? cz.getBoundingClientRect().height : 0;
    if (phone && cz) { const lh = parseFloat(getComputedStyle(cz).lineHeight) || 30; if (czh > 2 * Math.max(lh, 30) + 18) out.push('cause line over two rows ' + czh); }
    return { out, czh: Math.round(czh) };
  };

  if (ONE) {
    const w = +ONE, h = w < 600 ? 844 : w < 1000 ? 1024 : w < 1300 ? 800 : 900;
    for (const dark of (THEME === 'both' ? [false, true] : [THEME === 'dark'])) {
      const { browser, page, errs } = await open(w, h, dark, {});
      if (dark) ok(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'), `${w} dark: the page is not dark`);
      const tag = `${w}${dark ? ' dark' : ''}`;
      const czh = new Set();
      for (const st of cfg.states) {
        if (st.only && !st.only(w)) continue;
        if (st.first) { /* the first visit: the cue is up */ }
        else { await page.evaluate(st.run); await still(page); await page.waitForTimeout(80); }
        const r = await page.evaluate(CHECK, [cfg.sel, w < 600]);
        for (const f of r.out) ok(false, `${tag} ${st.name}: ${f}`); if (!r.out.length) ok(true);
        if (w < 600 && !st.take) czh.add(r.czh);
        const ag = await page.evaluate(() => window.__AGREE());
        for (const f of ag) ok(false, `${tag} ${st.name}: AGREE ${f}`); if (!ag.length) ok(true);
        if (cfg.refCheck) { const rf = await page.evaluate(cfg.refCheck); ok(!rf, `${tag} ${st.name}: "?" ${rf}`); }
        if (st.first) ok(await page.evaluate(() => !!document.querySelector('.tk2-cue')), `${tag} first visit: no cue`);
        if (SHOTS && (w === 390 || w === 768 || w === 1440)) await page.screenshot({ path: `${SHOTS}/${cfg.page}-${w}${dark ? 'd' : ''}-${st.name.replace(/\W+/g, '_')}.png` });
      }
      if (w < 600) ok(czh.size <= 1, `${tag}: the cause line changes height between states (${[...czh].join(', ')})`);
      // Test yourself opens and comes back
      await page.evaluate(() => { const b = document.querySelector('.bt-mode[data-m="quiz"]'); if (b) b.click(); });
      await page.waitForTimeout(500);
      ok(await page.evaluate(() => !!document.querySelector('.ls-drill .cd-steps, .cd-steps')), `${tag}: Test yourself shows no problem`);
      await page.evaluate(() => { const b = document.querySelector('.bt-mode[data-m="explore"]'); if (b) b.click(); });
      await page.waitForTimeout(400);
      ok(await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().width > 50, cfg.sel.scene), `${tag}: Explore does not come back`);
      ok(!errs.length, `${tag}: console errors ${errs.slice(0, 3).join(' | ')}`);
      await browser.close();
    }
    // the fit: the knob, the picture and the cause line together, no inner scroll
    const fits = { 360: [[360, 740]], 390: [[390, 844], [375, 667]], 1024: [[1024, 768]], 1280: [[1280, 800]] }[w] || [];
    for (const [fw, fh] of fits) {
      const { browser, page } = await open(fw, fh, false, { noCue: true });
      for (const st of (cfg.fitStates || [{ name: 'open', run: () => 0 }])) {
        await page.evaluate(st.run); await still(page); await page.waitForTimeout(150);
        await page.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); window.scrollBy(0, r.top - 6); }, cfg.sel.scene);
        await page.waitForTimeout(150);
        const r = await page.evaluate(([sel]) => {
          const vh = window.innerHeight, sc = document.querySelector(sel.scene).getBoundingClientRect(), cz = document.querySelector(sel.cause).getBoundingClientRect();
          const kn = [...document.querySelectorAll(sel.scene + ' .tk2-knob')].filter(k => k.offsetParent && !k.closest('[hidden]')).map(k => k.getBoundingClientRect());
          const stg = document.querySelector('.ls-stage') || document.body, inner = stg.scrollHeight > stg.clientHeight + 2 && getComputedStyle(stg).overflowY !== 'visible';
          return { sc: sc.top >= -1 && sc.bottom <= vh + 1, cz: cz.bottom <= vh + 1, kn: kn.every(k => k.bottom <= vh + 1 && k.top >= 0), inner };
        }, [cfg.sel]);
        ok(r.sc && r.cz && r.kn, `fit ${fw}x${fh} ${st.name}: picture ${r.sc}, cause line ${r.cz}, knob ${r.kn}`);
        ok(!r.inner, `fit ${fw}x${fh} ${st.name}: the stage scrolls inside itself`);
      }
      await browser.close();
    }
    if (w === 390 || w === 1440) {
      for (const hsh of ['#quiz', '?seed=12345#quiz']) {
        const { browser, page, errs } = await open(w, 844, false, { hash: hsh });
        await page.waitForTimeout(1200);
        ok(await page.evaluate(() => !!document.querySelector('.cd-steps')), `${w} ${hsh}: no problem`);
        ok(!errs.length, `${w} ${hsh}: console errors ${errs.slice(0, 2).join(' | ')}`);
        await browser.close();
      }
    }
  }

  if (FRAMES) {
    for (const w of [390, 1440]) {
      for (const fr of cfg.frames) {
        if (fr.only && !fr.only(w)) continue;
        const { browser, page, errs } = await open(w, w < 600 ? 844 : 900, false, { frames: true, noCue: true, reduced: !!fr.reduced });
        await page.evaluate(() => { window.__fr.n = 0; window.__fr.bad = []; });
        await fr.run(page, w, { still: () => still(page), until: (f, a) => until(page, f, a) });
        await still(page); await page.waitForTimeout(120);
        const r = await page.evaluate(() => ({ n: window.__fr.n, bad: window.__fr.bad, end: window.__AGREE() }));
        ok(!r.bad.length, `frames ${w} ${fr.name}: ${r.bad.slice(0, 3).join(' | ')}`);
        ok(!r.end.length, `frames ${w} ${fr.name} (settled): ${r.end.join('; ')}`);
        if (fr.check) { const c = await page.evaluate(fr.check); ok(!c, `frames ${w} ${fr.name}: ${c}`); }
        if (!fr.reduced && fr.minFrames) ok(r.n >= fr.minFrames, `frames ${w} ${fr.name}: only ${r.n} frames checked`);
        ok(!errs.length, `frames ${w} ${fr.name}: console errors ${errs.slice(0, 2).join(' | ')}`);
        await browser.close();
      }
    }
  }
  server.close();
  console.log(`${cfg.name} ${ONE ? 'width ' + ONE : 'frames'}: ${pass} passed, ${fails.length} failed`);
  for (const f of fails.slice(0, 40)) console.log('  FAIL ' + f);
  process.exit(0);
}
