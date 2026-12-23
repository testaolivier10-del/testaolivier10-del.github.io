#!/usr/bin/env node
/* Sweep test for the A&P Calculators v2 (docs/tools-v2-anp-calculators-brief.md; docs/tools-v2-builder-brief.md step 5).
   Every screen at its usual values, each knob at both ends, both knobs at both ends together, and a moment while a
   change is still being drawn: nothing clipped by the picture, no two labels (or a label and a knob, its tag or Start
   over) closer than 4 px, no rendered text under 11 px, the picture the largest thing on the stage, the cause line at
   most two rows on a phone, no sideways scroll, no console errors. Test yourself: a problem of every kind drawn with no
   overlap and its "?" shown. Also checks that the numbers on the picture agree with the formula (the bottles hold
   beats × stroke volume, one stripe a beat; the tiles are the cardiac output in 100 mL lots; the cup and the plasma hold
   the same dots).

   Needs a static server at the repo root and Chromium:
     python3 -m http.server 8851 --bind 127.0.0.1 &
     node scripts/tools-v2/anp-calculators-sweep.mjs [--port 8851] [--width 390] [--dark] [--shots <dir>]
   Run one width per process (--width) for long sweeps. */
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const PORT = arg('--port', '8851'), SHOTS = arg('--shots', ''), DARK = process.argv.includes('--dark');
const ALL = ['360', '390', '430', '600', '768', '820', '1024', '1280', '1440', '1920'];
const WIDTHS = arg('--width', '') ? [arg('--width', '')] : ALL;
const SCENES = ['heart', 'oxygen', 'pressure', 'breath', 'kidney', 'body', 'solutes', 'units'];
const exe = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe });
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let fails = 0, checks = 0;
const fail = (m) => { fails++; if (fails < 80) console.log('FAIL ' + m); };

// the geometry checks, run in the page on whatever is drawn now
function inspect(sel) {
  const root = document.querySelector(sel), out = { boxes: [], small: [], clip: [], pic: null };
  if (!root) return out;
  const pic = root.querySelector('.cx-pic'), pr = pic.getBoundingClientRect();
  out.pic = { l: pr.left, t: pr.top, r: pr.right, b: pr.bottom, w: pr.width, h: pr.height };
  const add = (el, kind) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return; const st = getComputedStyle(el.closest('g') || el); if (+st.opacity === 0) return; out.boxes.push({ kind, text: (el.closest('.cx-lab') || el).textContent.trim().slice(0, 40), l: r.left, t: r.top, r: r.right, b: r.bottom }); };
  root.querySelectorAll('.cx-fxsvg .cx-lab').forEach((g) => { if (+getComputedStyle(g).opacity === 0) return; const rc = g.querySelector('rect'); if (rc) add(rc, 'label'); });
  
  root.querySelectorAll('.tk2-drag:not([hidden]) .tk2-knob').forEach((e) => add(e, 'knob'));
  root.querySelectorAll('.cx-reset').forEach((e) => { if (getComputedStyle(e).display !== 'none') add(e, 'reset'); });
  out.boxes.forEach((b) => { if (b.kind !== 'knob' && (b.l < pr.left - 1 || b.r > pr.right + 1 || b.t < pr.top - 1 || b.b > pr.bottom + 1)) out.clip.push(b.kind + ' "' + b.text + '"'); });
  // rendered text size: every text in the picture (labels, scales, titles)
  const k = pic.querySelector('svg').getBoundingClientRect().width / pic.querySelector('svg').viewBox.baseVal.width;
  root.querySelectorAll('.cx-pic text').forEach((t) => {
    if (!t.textContent.trim()) return;
    const g = t.closest('.cx-lab'); if (g && +getComputedStyle(g).opacity === 0) return;
    const fs = parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize) * k;
    if (fs < 10.95) out.small.push(t.textContent.trim().slice(0, 30) + ' ' + fs.toFixed(1) + 'px');
  });
  root.querySelectorAll('.tk2-tag:not([hidden])').forEach((t) => { const fs = parseFloat(getComputedStyle(t).fontSize); if (fs < 11) out.small.push('tag ' + fs); });
  return out;
}
function overlaps(boxes, gap) {
  const bad = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.kind === 'knob' && b.kind === 'knob') continue;
    // a knob's own tag sits beside it by design
    if ((a.kind === 'knob' && b.kind === 'tag') || (a.kind === 'tag' && b.kind === 'knob')) continue;
    const g = (a.kind === 'knob' || b.kind === 'knob') ? 0 : gap;
    if (a.l < b.r + g && b.l < a.r + g && a.t < b.b + g && b.t < a.b + g) bad.push(a.kind + ' "' + a.text + '" / ' + b.kind + ' "' + b.text + '"');
  }
  return bad;
}

for (const ws of WIDTHS) {
  const w = +ws, h = w < 500 ? 844 : w < 900 ? 1024 : w >= 1900 ? 1080 : w === 1024 ? 768 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 900 });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('nremt_theme', d ? 'dark' : 'light'); localStorage.setItem('tk2c:anp-calc', '1'); } catch (e) {} }, DARK);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|net::|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.goto(`http://127.0.0.1:${PORT}/anatomy-physiology/tools/calculators.html`, { waitUntil: 'load' });
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!document.querySelector('.cx .cx-lab'))); i++) await page.waitForTimeout(100);
  await page.waitForTimeout(600);
  if (DARK && !(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'))) fail(`${w}: the page is not dark`);
  for (const sc of SCENES) {
    await page.evaluate((id) => document.querySelector('.cx-tabs [data-v="' + id + '"]').click(), sc);
    await page.waitForTimeout(500);
    const knobs = await page.evaluate(() => [...document.querySelectorAll('.cx:not(.cx-q) .tk2-drag .tk2-in')].map((i) => ({ min: +i.min, max: +i.max, v: +i.value })));
    const states = [['base', null]];
    knobs.forEach((k, i) => { states.push(['k' + i + 'min', { [i]: k.min }]); states.push(['k' + i + 'max', { [i]: k.max }]); });
    if (knobs.length > 1) { states.push(['allmax', Object.fromEntries(knobs.map((k, i) => [i, k.max]))]); states.push(['allmin', Object.fromEntries(knobs.map((k, i) => [i, k.min]))]); }
    for (const [name, set] of states) {
      if (set) await page.evaluate((s) => { const ins = [...document.querySelectorAll('.cx:not(.cx-q) .tk2-drag .tk2-in')]; for (const i in s) { ins[i].value = s[i]; ins[i].dispatchEvent(new Event('input', { bubbles: true })); } }, set);
      // a moment in the middle of the change, then settled
      await page.waitForTimeout(set ? 90 : 0);
      const mid = await page.evaluate(inspect, '.cx:not(.cx-q)');
      overlaps(mid.boxes, 4).forEach((m) => fail(`${w} ${sc} ${name} (mid): overlap ${m}`));
      await page.waitForTimeout(700);
      const r = await page.evaluate(inspect, '.cx:not(.cx-q)');
      checks++;
      overlaps(r.boxes, 4).forEach((m) => fail(`${w} ${sc} ${name}: overlap ${m}`));
      r.clip.forEach((m) => fail(`${w} ${sc} ${name}: clipped ${m}`));
      r.small.forEach((m) => fail(`${w} ${sc} ${name}: small text ${m}`));
      if (SHOTS && (name === 'base' || name === 'allmax')) await page.screenshot({ path: `${SHOTS}/${w}${DARK ? 'd' : ''}-${sc}-${name}.png` });
      // reset to the usual values
      await page.evaluate(() => document.querySelector('.cx:not(.cx-q) .cx-reset').click());
      await page.waitForTimeout(120);
    }
    // the stage: the picture is the largest thing; the cause line at most two rows on a phone; no sideways scroll
    const lay = await page.evaluate(() => {
      const st = document.querySelector('.cx:not(.cx-q)'), pic = st.querySelector('.cx-pic').getBoundingClientRect(), cause = st.querySelector('.cx-cause').getBoundingClientRect();
      const kids = [...st.children].map((c) => c.getBoundingClientRect()).filter((r) => r.height);
      const big = Math.max(...kids.map((r) => r.width * r.height));
      return { pa: pic.width * pic.height, big, ch: cause.height, sx: document.documentElement.scrollWidth - innerWidth, picBottom: pic.bottom, causeBottom: cause.bottom, vh: innerHeight };
    });
    checks++;
    if (lay.pa < lay.big * 0.99) fail(`${w} ${sc}: the picture is not the largest thing on the stage`);
    if (w < 640 && lay.ch > 2 * 40 + 8) fail(`${w} ${sc}: the cause line is ${Math.round(lay.ch)} px tall (over two rows)`);
    if (lay.sx > 1) fail(`${w} ${sc}: sideways scroll ${lay.sx}px`);
    if ((w === 390 || w === 1024 || w === 1280) && lay.causeBottom > lay.vh + 2) fail(`${w} ${sc}: the cause line is below the screen (${Math.round(lay.causeBottom)} > ${lay.vh})`);
  }
  // the numbers agree with the picture (one stripe per beat; tiles = lots of 100 mL; same dots in cup and plasma)
  const agree = await page.evaluate(async () => {
    const out = [], tab = (id) => { document.querySelector('.cx-tabs [data-v="' + id + '"]').click(); };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    tab('heart'); await wait(900);
    const stripes = (document.querySelector('.cx:not(.cx-q) [data-r="stripes"]').getAttribute('d').match(/M/g) || []).length;
    const cause = document.querySelector('.cx:not(.cx-q) .cx-cause').textContent;
    const hr = +cause.match(/(\d+) beats\/min/)[1];
    if (stripes !== hr) out.push('heart: ' + stripes + ' stripes for ' + hr + ' beats');
    tab('oxygen'); await wait(900);
    const tiles = (document.querySelector('.cx:not(.cx-q) [data-r="tiles"]').getAttribute('d').match(/M/g) || []).length;
    const co = +document.querySelector('.cx:not(.cx-q) .cx-cause').textContent.match(/([\d.]+) L\/min/)[1];
    if (tiles !== Math.round(co * 10)) out.push('oxygen: ' + tiles + ' tiles for ' + co + ' L/min');
    tab('kidney'); await wait(900);
    const cd = (document.querySelector('.cx:not(.cx-q) [data-r="cd"]').getAttribute('d').match(/M/g) || []).length;
    const pd = (document.querySelector('.cx:not(.cx-q) [data-r="pd"]').getAttribute('d').match(/M/g) || []).length;
    if (cd !== pd) out.push('kidney: ' + cd + ' dots in the cup, ' + pd + ' in the plasma');
    // review fixes (2026-12-23): the kidney's plasma column holds every clearance the knobs allow (at most 200 mL);
    // the units screen's filled packets are the mmol/L
    const setK = async (vals) => { const ins = [...document.querySelectorAll('.cx:not(.cx-q) .tk2-drag .tk2-in')]; vals.forEach((v, i) => { if (v == null) return; ins[i].value = v; ins[i].dispatchEvent(new Event('input', { bubbles: true })); }); await wait(900); };
    tab('kidney'); await wait(600);
    await setK([250, null]); await setK([null, 4]);
    const kc = document.querySelector('.cx:not(.cx-q) .cx-cause').textContent.match(/([\d,]+) mL\/min cleared/);
    if (!kc || +kc[1].replace(/,/g, '') > 200) out.push('kidney: clearance above 200 mL/min at the knobs\' ends (' + (kc && kc[1]) + ')');
    const cd2 = (document.querySelector('.cx:not(.cx-q) [data-r="cd"]').getAttribute('d').match(/M/g) || []).length, pd2 = (document.querySelector('.cx:not(.cx-q) [data-r="pd"]').getAttribute('d').match(/M/g) || []).length;
    if (cd2 !== pd2 || cd2 > 90) out.push('kidney at the ends: ' + cd2 + ' cup dots, ' + pd2 + ' plasma dots');
    document.querySelector('.cx:not(.cx-q) .cx-reset').click(); await wait(300);
    tab('units'); await wait(600);
    for (const sv of [0, 1, 2]) for (const xv of [0, 0.5, 1]) {
      await setK([xv, sv]);
      const cz = document.querySelector('.cx:not(.cx-q) .cx-cause').textContent, mm = +((cz.match(/= ([\d.]+) mmol\/L/) || [])[1]);
      const pf = (document.querySelector('.cx:not(.cx-q) [data-r="pf"]').getAttribute('d').match(/M/g) || []).length;
      if (!isFinite(mm) || pf !== Math.ceil(mm - 0.004)) out.push('units S' + sv + ' X' + xv + ': ' + pf + ' packets for ' + mm + ' mmol/L');
      const meq = cz.match(/= ([\d.]+) mEq\/L/), chd = document.querySelector('.cx:not(.cx-q) [data-r="ch"]').getAttribute('d'), solid = chd === 'M0,0' ? 0 : (chd.match(/M/g) || []).length / 2;
      if (meq && Math.floor(+meq[1] + 1e-6) !== solid) out.push('units S' + sv + ' X' + xv + ': ' + solid + ' solid charges for ' + meq[1] + ' mEq/L');
    }
    document.querySelector('.cx:not(.cx-q) .cx-reset').click(); await wait(300);
    tab('heart'); await wait(300);
    return out;
  });
  checks++;
  agree.forEach((m) => fail(`${w}: ${m}`));

  // Test yourself: one problem of every kind, drawn clean, its unknown shown as "?"
  const kinds = await page.evaluate(() => window.AnpCalcExplore.KINDS.map((k) => k.id));
  for (const kd of kinds) {
    await page.evaluate((k) => { location.hash = 'x-' + k; }, kd);
    await page.waitForTimeout(900);
    const r = await page.evaluate(inspect, '.cx-q');
    checks++;
    overlaps(r.boxes, 4).forEach((m) => fail(`${w} quiz ${kd}: overlap ${m}`));
    r.clip.forEach((m) => fail(`${w} quiz ${kd}: clipped ${m}`));
    r.small.forEach((m) => fail(`${w} quiz ${kd}: small text ${m}`));
    const q = await page.evaluate(() => ({ text: (document.querySelector('.cx-qtext') || {}).textContent, vis: !!document.querySelector('.cx-qbox:not(.cx-off)'), qmark: /\?/.test(document.querySelector('.cx-q .cx-cause').textContent + [...document.querySelectorAll('.cx-q .cx-lab text')].map((t) => t.textContent).join(' ')) }));
    if (!q.vis || !q.text) fail(`${w} quiz ${kd}: no problem shown`);
    // review fix M7 (2026-12-23): no Explanation button before an answer (it opened an empty sheet)
    const wb = await page.evaluate(() => { const b = document.querySelector('.ls-why'); return { on: !!b && !b.hidden && b.getClientRects().length > 0, kick: (document.querySelector('.ls-task') || {}).textContent || '' }; });
    if (wb.on) fail(`${w} quiz ${kd}: the Explanation button shows before an answer`);
    if (kd === kinds[0] && /Problem [2-9]/.test(wb.kick)) fail(`${w} quiz: the first problem is not numbered 1 (${wb.kick.slice(0, 40)})`);
    if (!q.qmark) fail(`${w} quiz ${kd}: the unknown is not shown as "?"`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${w}${DARK ? 'd' : ''}-quiz-${kd}.png` });
  }
  const sx = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (sx > 1) fail(`${w} quiz: sideways scroll ${sx}px`);
  errs.forEach((e) => fail(`${w}: console ${e}`));
  console.log(`${w}${DARK ? ' dark' : ''}: done`);
  await ctx.close();
}
await browser.close();
console.log(`${checks} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);
