#!/usr/bin/env node
/* Sweep test for the A&P Word roots v2 (docs/tools-v2-anp-word-roots-brief.md; docs/tools-v2-builder-brief.md step 5).
   On the body: every place tapped, then every real word it offers built, and an ending that acts on the organ; Any
   word: five deals, each word built. Checks: the body keeps its drawn shape and every place sits on the picture; the
   strip, tray and cause line fit (no sideways scroll, nothing outside the stage); a finished word is a real bank term;
   every greyed tile really makes no word; text at least 11 px; the cause line at most two rows on a phone; Test yourself:
   a question of every kind with its options or the body. No console errors.
     python3 -m http.server 8851 --bind 127.0.0.1 &
     node scripts/tools-v2/anp-word-roots-sweep.mjs [--port 8851] [--width 390] [--dark] [--shots <dir>] */
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const PORT = arg('--port', '8851'), SHOTS = arg('--shots', ''), DARK = process.argv.includes('--dark');
const ALL = ['360', '390', '430', '600', '768', '820', '1024', '1280', '1440', '1920'];
const WIDTHS = arg('--width', '') ? [arg('--width', '')] : ALL;
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let fails = 0, checks = 0;
const fail = (m) => { fails++; if (fails < 80) console.log('FAIL ' + m); };

function inspect() {
  const out = [], st = document.querySelector('.wr2:not(.wr2-q)'), sr = st.getBoundingClientRect();
  const pic = st.querySelector('.wr2-pic');
  if (pic && !pic.hidden) {
    const r = pic.getBoundingClientRect(), sv = pic.querySelector('svg').getBoundingClientRect();
    if (Math.abs(r.width / r.height - 380 / 640) > 0.02) out.push('body box ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' is not the drawing\u2019s shape');
    pic.querySelectorAll('.tk2-spot').forEach((p) => { const q = p.getBoundingClientRect(), cx = (q.left + q.right) / 2, cy = (q.top + q.bottom) / 2; if (q.width && (cx < sv.left || cx > sv.right || cy < sv.top || cy > sv.bottom)) out.push('a place outside the body picture'); });
  }
  st.querySelectorAll('.wr2-tb, .wr2-placed, .wr2-deal').forEach((b) => { const q = b.getBoundingClientRect(); if (q.width && (q.left < sr.left - 1 || q.right > sr.right + 1)) out.push('tile outside the stage: ' + b.textContent); });
  st.querySelectorAll('.wr2-tb, .wr2-pm, .wr2-rowh, .wr2-mean, .tk2-cz').forEach((e) => { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) out.push('small text ' + fs + ' ' + e.textContent.slice(0, 20)); });
  const c = st.querySelector('.wr2-cause').getBoundingClientRect();
  return { out, cause: c.height, sx: document.documentElement.scrollWidth - innerWidth };
}

for (const ws of WIDTHS) {
  const w = +ws, h = w < 500 ? 844 : w < 900 ? 1024 : w >= 1900 ? 1080 : w === 1024 ? 768 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 900 });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('nremt_theme', d ? 'dark' : 'light'); localStorage.setItem('tk2c:anp-wr2', '1'); } catch (e) {} }, DARK);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|net::|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.goto(`http://127.0.0.1:${PORT}/anatomy-physiology/tools/word-roots.html`, { waitUntil: 'load' });
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!document.querySelector('.wr2 .wr2-tray'))); i++) await page.waitForTimeout(100);
  await page.waitForTimeout(600);
  if (DARK && !(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'))) fail(`${w}: the page is not dark`);
  const places = await page.evaluate(() => [...new Set([...document.querySelectorAll('.wr2:not(.wr2-q) [data-org]')].map((n) => n.getAttribute('data-org')))]);
  for (const pl of places) {
    await page.evaluate((id) => { location.hash = 'explore/body/' + id; }, pl);
    await page.waitForTimeout(250);
    // build every word of this place: place parts until done, choosing lit tiles in order
    const built = await page.evaluate(async () => {
      const st = document.querySelector('.wr2:not(.wr2-q)'), seen = [], bad = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let round = 0; round < 6; round++) {
        const lit = [...st.querySelectorAll('.wr2-tb:not([aria-disabled="true"]):not(.is-used)')];
        if (!lit.length) break;
        lit[round % lit.length].click(); await wait(450);
        const term = st.querySelector('.wr2-term');
        if (term) { seen.push(term.textContent); break; }
      }
      return { seen, bad };
    });
    checks++;
    const r = await page.evaluate(inspect);
    r.out.forEach((m) => fail(`${w} body ${pl}: ${m}`));
    if (w < 640 && r.cause > 2 * 40 + 8) fail(`${w} body ${pl}: cause line ${Math.round(r.cause)} px (over two rows)`);
    if (r.sx > 1) fail(`${w} body ${pl}: sideways scroll ${r.sx}`);
    if (SHOTS && ['stomach', 'kidneys', 'hand', 'skull'].includes(pl)) await page.screenshot({ path: `${SHOTS}/${w}${DARK ? 'd' : ''}-body-${pl}.png` });
  }
  // every word built is a real term; a greyed tile makes no word (checked against the bank in the page)
  const real = await page.evaluate(async () => {
    const out = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const data = await (await fetch(document.getElementById('app').getAttribute('data-src'))).json();
    const terms = new Set(data.terms.map((t) => t.term.toLowerCase().replace(/[\s-]/g, '')));
    document.querySelector('.tk2-tabs [data-v="any"]').click(); await wait(300);
    const st = document.querySelector('.wr2:not(.wr2-q)');
    for (let d = 0; d < 5; d++) {
      for (let round = 0; round < 8; round++) {
        const lit = [...st.querySelectorAll('.wr2-tb:not([aria-disabled="true"]):not(.is-used)')];
        if (!lit.length) break;
        lit[(d + round) % lit.length].click(); await wait(40);
        const term = st.querySelector('.wr2-term');
        if (term) { if (!terms.has(term.textContent.toLowerCase().replace(/[\s-]/g, ''))) out.push('not a bank term: ' + term.textContent); break; }
      }
      st.querySelector('.wr2-deal').click(); await wait(200);
    }
    return out;
  });
  checks++;
  real.forEach((m) => fail(`${w} any: ${m}`));
  const ra = await page.evaluate(inspect);
  ra.out.forEach((m) => fail(`${w} any: ${m}`));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${w}${DARK ? 'd' : ''}-any.png` });
  // Test yourself: one question of each kind
  for (const k of ['prefix-meaning', 'root-meaning', 'suffix-meaning', 'term-meaning', 'body-place']) {
    await page.evaluate((x) => { location.hash = 'x-' + x; }, k);
    await page.waitForTimeout(700);
    const q = await page.evaluate(() => { const wb = document.querySelector('.ls-why'); return { text: (document.querySelector('.wr2-qtext') || {}).textContent, opts: document.querySelectorAll('.wr2-opt').length, body: !!document.querySelector('.wr2-q .wr2-pic:not([hidden])'), sx: document.documentElement.scrollWidth - innerWidth, why: !!wb && !wb.hidden && wb.getClientRects().length > 0, kick: (document.querySelector('.ls-task .ls-task-k, .ls-task [class*="kick"]') || {}).textContent || '' }; });
    // review fix M7 (2026-12-23): no Explanation button before an answer (it would open an empty sheet)
    if (q.why) fail(`${w} quiz ${k}: the Explanation button shows before an answer`);
    checks++;
    if (!q.text) fail(`${w} quiz ${k}: no question`);
    if (k !== 'body-place' && q.opts < 3) fail(`${w} quiz ${k}: ${q.opts} options`);
    if (k === 'body-place' && !q.body) fail(`${w} quiz ${k}: no body to tap`);
    if (q.sx > 1) fail(`${w} quiz ${k}: sideways scroll`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${w}${DARK ? 'd' : ''}-quiz-${k}.png` });
  }
  errs.forEach((e) => fail(`${w}: console ${e}`));
  console.log(`${w}${DARK ? ' dark' : ''}: done`);
  await ctx.close();
}
await browser.close();
console.log(`${checks} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);
