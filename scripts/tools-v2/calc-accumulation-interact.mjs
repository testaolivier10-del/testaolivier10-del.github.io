/* Tools v2: the browser checks of AP® Calculus AB Accumulation (docs/tools-v2-calc-accumulation-brief.md) that a layout
   sweep cannot do: a real touch drag of the x knob (CDP touch events) at 390, a press on the sheet that brings x there,
   keys (arrows, Shift, Home, End) with aria-valuetext current, the a knob's stops (g shifts, g(a) = 0), Sweep across and
   its takeaway, the picker (every curve, the tank's units), your own f (forgiving input, an error for a bad one), Net
   change (the area is g(to) − g(from), reversed limits, the two knobs never on each other), "?" filled on a fresh page and
   following every change, the menu's Start over, reduced motion (the result at once), Test yourself (#quiz, ?seed=, a
   wrong answer, Show the answer, the tries recorded as accumulation:<context>:<step>), the locked Premium card unchanged
   without a pass, and no console errors. Light and dark. Premium is unlocked only in the browser (a route answers
   premium.js's has() true), never in a file.
     node scripts/tools-v2/calc-accumulation-interact.mjs */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => { const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0]))); if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p)); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port + '/calculus/tools/accumulation.html';
const PREMIUM = readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
let pass = 0; const fails = [];
const ok = (c, m) => { if (c) pass++; else fails.push(m); };
async function open(w, h, theme, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push(e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  if (!o.locked) await page.route('**/assets/premium.js', r => r.fulfill({ body: PREMIUM, contentType: 'application/javascript' }));
  await page.addInitScript(t => { window.LevlToolTest = true; localStorage.setItem('nremt_theme', t); localStorage.setItem('tk2c:apcalc-accumulation', '1'); localStorage.setItem('tk2t:apcalc-accumulation', '1'); }, theme);
  await page.goto(BASE + (o.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(900);
  ok((await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark')) === (theme === 'dark'), `${w} ${theme}: theme not applied`);
  return { ctx, page, errs };
}
const S = page => page.evaluate(() => { const T = window.ApCalcAccumulation, s = T.st; return { x: s.x, xd: s.xd, a: s.a, p: s.p, q: s.q, tab: s.tab, item: s.item, took: s.took, cause: document.querySelector('.ac2 .tk2-cause').textContent, ref: document.querySelector('.ac2-ref').textContent, vt: T.Hx.knob.getAttribute('aria-valuetext'), playing: T.sweep.playing() || T.tweening() }; });
const center = async (page, sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const at = (page, x) => page.evaluate(x => { const T = window.ApCalcAccumulation, F = T.G().F, r = document.querySelector('.ac2-scene').getBoundingClientRect(), k = r.width / T.G().W; return [r.left + F.sx(x) * k, r.top + Math.max(F.T, Math.min(F.B, F.sy(0))) * k]; }, x);
const idle = async page => { for (let i = 0; i < 40; i++) { if (!(await S(page)).playing) return; await page.waitForTimeout(150); } };
const near = (a, b, d = 1e-6) => Math.abs(a - b) <= d;
for (const theme of ['light', 'dark']) {
  { // 390, real touch, keys, the a knob, the sweep, the picker, your own f, Net change, "?", Start over
    const { ctx, page, errs } = await open(390, 844, theme, { touch: true });
    await idle(page);
    let s = await S(page);
    ok(/At x = /.test(s.ref) && /Values of g/.test(s.ref), `390 ${theme}: "?" empty on a fresh page`);
    ok(/f\(3\.1\)/.test(s.cause) && /draining/.test(s.cause), `390 ${theme}: first cause line ${s.cause}`);
    const cdp = await ctx.newCDPSession(page);
    const [x, y] = await center(page, '.ac2-hx .tk2-knob'), to = await at(page, 1);
    const tp = (type, px, py) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] });
    await tp('touchStart', x, y); for (let i = 1; i <= 12; i++) { await tp('touchMove', x + (to[0] - x) * i / 12, y); await page.waitForTimeout(20); } await tp('touchEnd');
    await page.waitForTimeout(200); s = await S(page);
    ok(near(s.x, 1, 0.051) && near(s.xd, s.x), `390 ${theme}: touch drag did not bring x to 1 (${s.x})`);
    ok(/f\(1\) ≈ 1\.73/.test(s.cause) && /filling/.test(s.cause) && /rising/.test(s.cause), `390 ${theme}: cause after the drag ${s.cause}`);
    await page.waitForTimeout(200); s = await S(page);
    ok(/At x = 1</.test(await page.evaluate(() => document.querySelector('.ac2-ref').innerHTML)) || /At x = 1\b/.test(s.ref), `390 ${theme}: "?" did not follow the drag`);
    // a press on the sheet brings x there
    const tap = await at(page, 5); await page.touchscreen.tap(tap[0], tap[1] - 30); await page.waitForTimeout(500); s = await S(page);
    ok(near(s.x, 5, 0.051), `390 ${theme}: a tap on the sheet did not bring x to 5 (${s.x})`);
    // keys: arrow, Shift, Home, End; the screen reader value says where it goes, with the cause line of now
    await page.focus('.ac2-hx .tk2-knob');
    await page.keyboard.press('ArrowLeft'); await idle(page); s = await S(page);
    ok(near(s.x, 4.9, 1e-6) && /x = 4\.9/.test(s.vt) && s.vt.indexOf((s.cause.match(/f\([^)]*\)/) || [''])[0]) >= 0, `390 ${theme}: ArrowLeft / valuetext ${s.x} ${s.vt}`);
    await page.keyboard.press('Shift+ArrowLeft'); await idle(page); s = await S(page); ok(near(s.x, 3.9, 1e-6), `390 ${theme}: Shift+ArrowLeft ${s.x}`);
    await page.keyboard.press('Home'); await idle(page); s = await S(page); ok(near(s.x, -4), `390 ${theme}: Home ${s.x}`);
    ok(await page.evaluate(() => { const T = window.ApCalcAccumulation; return Math.abs(T.gExact(-4) - window.ApCalcMath.accumulation.area(T.m().P, 0, -4)) < 1e-9; }), `390 ${theme}: g(−4) is not the signed area from 0`);
    await page.keyboard.press('End'); await idle(page); s = await S(page); ok(near(s.x, 7), `390 ${theme}: End ${s.x}`);
    // the a knob: steps between corners; g(a) = 0 and every value of g moves by the same amount
    const g7a0 = await page.evaluate(() => window.ApCalcAccumulation.gExact(7));
    await page.focus('.ac2-ha .tk2-knob'); await page.keyboard.press('ArrowRight'); await idle(page); s = await S(page);
    ok(near(s.a, 2), `390 ${theme}: a did not step to the next corner (2): ${s.a}`);
    const g = await page.evaluate(() => { const T = window.ApCalcAccumulation; return [T.gExact(2), T.gExact(7)]; });
    ok(near(g[0], 0, 1e-9) && near(g[1], g7a0 - Math.PI, 1e-6), `390 ${theme}: after a = 2, g(2) = ${g[0]}, g(7) = ${g[1]} (want ${g7a0 - Math.PI})`);
    await page.keyboard.press('ArrowLeft'); await idle(page);
    // Sweep across: runs to the end, then the takeaway
    await page.click('.ac2 .tk2-play'); await page.waitForTimeout(300); ok((await S(page)).playing, `390 ${theme}: the sweep did not start`);
    for (let i = 0; i < 60 && !(await S(page)).took; i++) await page.waitForTimeout(150);
    s = await S(page);
    ok(near(s.x, 7) && /the area grows at the rate f/.test(s.cause), `390 ${theme}: no takeaway after the sweep: ${s.cause}`);
    // the picker: every curve, the tank in liters
    for (const i of [1, 2, 3, 4, 5]) {
      await page.selectOption('.ac2-sel', String(i)); await page.waitForTimeout(400); await idle(page); s = await S(page);
      ok(s.item === i && !/NaN|undefined/.test(s.cause + s.ref), `390 ${theme}: curve ${i}: ${s.cause}`);
      if (i === 5) ok(/L\/h/.test(s.cause) && /liters/.test(s.ref), `390 ${theme}: the tank has no units: ${s.cause}`);
    }
    // your own f: forgiving input (t or x, spaces); a bad one gets a message, not a curve
    await page.evaluate(() => window.ApCalcAccumulation.own('1/t')); await page.waitForTimeout(300);
    ok(/not defined|Try another/.test(await page.evaluate(() => document.querySelector('.ac2-own-p').textContent)) && await page.evaluate(() => window.ApCalcAccumulation.m().it.id !== 'own'), `390 ${theme}: 1/t accepted`);
    // review 1: an asymptote inside −4 ≤ t ≤ 4 has no finite area, however the samples fall
    for (const bad of ['tan(t)', '1/(t-1.01)', '1/(t - 0.3)^2', 'tan(2t)']) {
      await page.evaluate(b => window.ApCalcAccumulation.own(b), bad); await page.waitForTimeout(250);
      ok(/not defined|Try another/.test(await page.evaluate(() => document.querySelector('.ac2-own-p').textContent)) && await page.evaluate(() => window.ApCalcAccumulation.m().it.id !== 'own'), `390 ${theme}: ${bad} accepted`);
    }
    // t works as the variable everywhere, "2t" too (the label says f(t))
    await page.evaluate(() => window.ApCalcAccumulation.own('2t')); await page.waitForTimeout(400); await idle(page);
    ok(await page.evaluate(() => window.ApCalcAccumulation.m().it.id === 'own' && Math.abs(window.ApCalcAccumulation.m().f(1.5) - 3) < 1e-9), `390 ${theme}: 2t refused or wrong`);
    await page.evaluate(() => window.ApCalcAccumulation.own('sin( t ) + t/2')); await page.waitForTimeout(400); await idle(page); s = await S(page);
    ok(await page.evaluate(() => document.querySelector('.ac2-sel').selectedOptions[0].textContent === 'Your function' && Math.abs(window.ApCalcAccumulation.m().f(1) - (Math.sin(1) + 0.5)) < 1e-9), `390 ${theme}: your own f not used`);
    // Net change: the area is g(to) − g(from); reversed limits flip the sign; the two never sit together
    await page.selectOption('.ac2-sel', '0'); await idle(page);
    await page.click('.ac2 .tk2-tab:nth-child(2)'); await page.waitForTimeout(300); await idle(page); s = await S(page);
    const ar = await page.evaluate(() => { const T = window.ApCalcAccumulation, s = T.st; return T.gExact(s.q) - T.gExact(s.p); });
    ok(s.tab === 'net' && new RegExp('≈ ' + Math.abs(ar).toFixed(2)).test(s.cause.replace('−', '-').replace('-', '')) , `390 ${theme}: net cause ${s.cause} vs ${ar}`);
    await page.evaluate(() => { const T = window.ApCalcAccumulation; T.jumpP(5); T.jump(1); }); await page.waitForTimeout(200); s = await S(page);
    ok(/right to left/.test(s.cause) || /from 5 to 1/.test(s.cause), `390 ${theme}: reversed limits not said: ${s.cause}`);
    await page.focus('.ac2-hx .tk2-knob'); for (let i = 0; i < 45; i++) await page.keyboard.press('ArrowRight'); await idle(page); s = await S(page);
    ok(!near(s.q, s.p, 1e-9), `390 ${theme}: to sat on from (${s.p}, ${s.q})`);
    ok(/From 5 to/.test(s.ref), `390 ${theme}: "?" did not follow Net change`);
    // the menu's Start over
    await page.evaluate(() => window.ApCalcAccumulation.startOver()); await page.waitForTimeout(300); await idle(page); s = await S(page);
    ok(s.tab === 'build' && s.item === 0 && near(s.a, 0) && near(s.x, 3.1), `390 ${theme}: Start over left ${JSON.stringify([s.tab, s.item, s.a, s.x])}`);
    // leaving mid sweep for Test yourself stops it; the picture comes back settled
    await page.click('.ac2 .tk2-play'); await page.waitForTimeout(300);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /Test yourself/.test(b.textContent) && b.offsetWidth); if (b) b.click(); }); await page.waitForTimeout(400);
    ok(!(await page.evaluate(() => window.ApCalcAccumulation.sweep.playing() || window.ApCalcAccumulation.tweening())), `390 ${theme}: the sweep runs on in Test yourself`);
    // leaving mid curve change: back in Explore the picture is the curve the picker names
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /^Explore$/.test(b.textContent.trim()) && b.offsetWidth); if (b) b.click(); }); await page.waitForTimeout(400);
    await page.selectOption('.ac2-sel', '2'); await page.waitForTimeout(120);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /Test yourself/.test(b.textContent) && b.offsetWidth); if (b) b.click(); }); await page.waitForTimeout(300);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /^Explore$/.test(b.textContent.trim()) && b.offsetWidth); if (b) b.click(); }); await page.waitForTimeout(500);
    s = await S(page); ok(s.item === 2 && await page.evaluate(() => window.ApCalcAccumulation.m().it.id === 'lines'), `390 ${theme}: left mid change, the picture is not the picked curve (${s.item})`);
    ok(errs.length === 0, `390 ${theme}: console: ${errs.join(' | ')}`);
    if (SHOTS) await page.screenshot({ path: SHOTS + '/interact-390-' + theme + '.png' });
    await ctx.close();
  }
}
{ // reduced motion: the sweep is at the end at once, with its takeaway; a new curve is there at once
  const { ctx, page, errs } = await open(1024, 800, 'light', { reduced: true });
  await page.click('.ac2 .tk2-play'); await page.waitForTimeout(250);
  let s = await S(page); ok(!s.playing && /the area grows at the rate f/.test(s.cause), `reduced motion: no takeaway at once (${s.cause})`);
  await page.selectOption('.ac2-sel', '3'); await page.waitForTimeout(150); s = await S(page);
  ok(s.item === 3 && !s.playing, 'reduced motion: the new curve was not there at once');
  // review 1: changing a by keys under reduced motion moves the g sheet's scale at once (g(7) with a = 4 is −5, on the sheet)
  await page.selectOption('.ac2-sel', '0'); await page.waitForTimeout(200);
  await page.locator('.ac2-ha .tk2-knob, .ac2 .tk2-knob[aria-label*="lower limit"]').first().focus();
  for (let i = 0; i < 2; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); }
  await page.locator('.ac2-hx .tk2-knob').first().focus(); await page.keyboard.press('End'); await page.waitForTimeout(300);
  const rm = await page.evaluate(() => { const T = window.ApCalcAccumulation, Gp = T.G().Gp, x = T.st.x, g = T.gExact(x), bv = document.querySelector('.ac2-labs .ac2-bval'); return { a: T.st.a, x, g, lo: Gp.y[0], hi: Gp.y[1], bv: bv ? +bv.textContent.replace('−', '-').replace(' L', '') : NaN }; });
  ok(rm.a !== 0 && rm.g >= rm.lo - 1e-6 && rm.g <= rm.hi + 1e-6 && Math.abs(rm.bv - rm.g) < 0.02, `reduced motion: after a moved, g is off its sheet or the barrel is wrong (${JSON.stringify(rm)})`);
  ok(errs.length === 0, `reduced: console: ${errs.join(' | ')}`);
  await ctx.close();
}
{ // Test yourself: #quiz, a wrong answer, the record id, Show the answer; ?seed= gives the same problem twice
  const { ctx, page, errs } = await open(1024, 900, 'light', { q: '?seed=7#quiz' });
  const text1 = await page.evaluate(() => (document.querySelector('.ls-drill-stage') || document.body).textContent.slice(0, 400));
  ok(await page.evaluate(() => document.querySelector('.ls-root') && document.querySelector('.ls-root').getAttribute('data-mode') === 'quiz'), '#quiz did not open Test yourself');
  const inp = page.locator('form input[type="text"], form input:not([type])').first();
  if (await inp.count()) {
    await inp.fill('999'); await page.locator('form button[type="submit"]').first().click(); await page.waitForTimeout(500);
    ok(await page.evaluate(() => ((document.querySelector('.cd-fb') || {}).textContent || '').length > 0), 'a wrong answer got no feedback');
  } else {
    const opt = page.locator('form input[type="radio"]').first(); await opt.check(); await page.locator('form button[type="submit"]').first().click(); await page.waitForTimeout(500);
    ok(await page.evaluate(() => ((document.querySelector('.cd-fb') || {}).textContent || '').length > 0), 'a choice got no feedback');
  }
  let shown = 0;
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => { const s = document.querySelector('.bt-solution'); return s && !s.hidden; })) break;
    const sh = page.locator('button:has-text("Show the answer"):visible').first();
    if (await sh.count()) { await sh.click(); shown++; await page.waitForTimeout(300); continue; }
    const f = page.locator('form.cd-step:not([hidden])').last();
    const ti = f.locator('input[type="text"]:visible').first(), ra = f.locator('input[type="radio"]:visible').first();
    if (await ti.count()) await ti.fill('999'); else if (await ra.count()) await ra.check(); else { const c = f.locator('button:visible').first(); if (await c.count()) await c.click(); }
    const sub = f.locator('button[type="submit"]:visible').first(); if (await sub.count()) await sub.click();
    await page.waitForTimeout(300);
  }
  ok(shown > 0, 'Show the answer never offered');
  ok(await page.evaluate(() => Object.keys(localStorage).some(k => /accumulation:[a-z-]+:[a-zA-Z0-9]+/.test(localStorage.getItem(k) || ''))), 'the tries were not recorded as accumulation:<context>:<step>');
  const p2 = await ctx.newPage(); await p2.route('**/assets/premium.js', r => r.fulfill({ body: PREMIUM, contentType: 'application/javascript' }));
  await p2.addInitScript(() => { window.LevlToolTest = true; }); await p2.goto(BASE + '?seed=7#quiz'); await p2.waitForTimeout(900);
  const text2 = await p2.evaluate(() => (document.querySelector('.ls-drill-stage') || document.body).textContent.slice(0, 400));
  ok(text1.slice(0, 120) === text2.slice(0, 120), '?seed=7 gave a different problem on a second load');
  ok(errs.length === 0, `quiz: console: ${errs.join(' | ')}`);
  await ctx.close();
}
{ // without a pass: the Premium card, as before, and no Explore
  const { ctx, page, errs } = await open(1024, 800, 'light', { locked: true });
  ok(await page.evaluate(() => /This is part of Premium/.test(document.body.textContent) && !document.querySelector('.ac2')), 'locked: no Premium card, or the tool shows');
  ok(errs.length === 0, `locked: console: ${errs.join(' | ')}`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(`Accumulation browser checks: ${pass} passing, ${fails.length} failing`);
fails.forEach(f => console.log('  ' + f));
process.exit(fails.length ? 1 : 0);
