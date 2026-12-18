/* Tools v2 layout sweep for the Organic Chemistry Acid/Base Comparator (docs/tools-v2-acid-base-brief.md). Every acid of
   every tab with the H on and off, light and dark, at ten widths; a mid step frame; the first visit cue; each Test
   yourself part. At each state it asserts:
     - nothing drawn or written is clipped by the picture (balls, the H⁺, words, the ruler, the knob);
     - no two words on the picture overlap, and none is under 11 px;
     - the molecule is the largest drawn thing;
     - the words agree with the picture: the name and the ruler's number are this acid's, the charge's label shows only
       with the H off;
     - on a phone the cause line is at most two rows and keeps one height;
     - at 390x844, 1024x768 and 1280x800 the knob, the picture and the cause line are all on screen at once;
     - no sideways scroll, no console errors, dark mode really dark.

     node scripts/tools-v2/acid-base-sweep.mjs [widths] [--shots dir] [--theme light|dark|both]

   Needs Playwright and Chromium (/opt/pw-browsers). Serves the repo on a free port, blocks service workers, and unlocks
   Premium in the test only (premium.js answered with has() returning true; nothing is written). Exit 1 on failure. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port;
const args = process.argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null, ti = args.indexOf('--theme');
const THEMES = ti >= 0 ? (args[ti + 1] === 'both' ? ['light', 'dark'] : [args[ti + 1]]) : ['light', 'dark'];
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
async function open(o) {
  const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, bypassCSP: true });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.route('**/assets/premium.js', r => r.fulfill({ body: readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;'), contentType: 'application/javascript' }));
  await page.route(/supabase|umami|api\.levlprep|polar/, r => r.abort());
  await page.addInitScript(([cue, theme]) => { try { if (!cue) localStorage.setItem('tk2c:ochem-ab-pull', '1'); if (theme === 'dark') localStorage.setItem('nremt_theme', 'dark'); } catch (e) {} }, [!!o.cue, o.theme]);
  await page.goto(BASE + '/ochem/tools/acid-base.html' + (o.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(800);
  return { page, errs, ctx };
}
const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
  const S = R(document.querySelector('.ab2-scene')), out = [];
  const inS = (x, name, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + name + ' ' + [x.l - S.l, S.r - x.r, x.t - S.t, S.b - x.b].map(v => v.toFixed(0)).join(',')); };
  const hit = (a, c, g = 0) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const balls = q('.ab2-mol .ab2-ball').filter(g => +g.style.opacity > 0.9).map(g => R(g.querySelector('circle')));
  balls.forEach(x => inS(x, 'a ball'));
  q('.ab2-hplus circle').forEach(e => inS(R(e), 'the H⁺ badge'));
  const words = q('.ab2-lab text, .ab2-rnum').map(e => ({ t: e.textContent, c: e.getAttribute('class'), r: R(e), fs: parseFloat(getComputedStyle(e).fontSize) }));
  words.forEach(x => { inS(x.r, 'word "' + x.t + '"'); if (x.fs < 11) out.push('word under 11 px: "' + x.t + '" ' + x.fs); });
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (hit(words[i].r, words[j].r, 2)) out.push('words overlap: "' + words[i].t + '" and "' + words[j].t + '"');
  // words never sit on a ball (the ball letters excepted)
  words.filter(x => !/is-tick|rnum/.test(x.c)).forEach(x => balls.forEach(c => { const pad = { l: c.l + 3, r: c.r - 3, t: c.t + 3, b: c.b - 3 }; if (hit(x.r, pad)) out.push('word "' + x.t + '" on a ball'); }));
  q('.ab2 .tk2-drag .tk2-knob, .ab2-mark circle').forEach(e => inS(R(e), 'knob or marker'));
  const uni = a => a.length ? { l: Math.min(...a.map(x => x.l)), t: Math.min(...a.map(x => x.t)), r: Math.max(...a.map(x => x.r)), b: Math.max(...a.map(x => x.b)) } : null;
  const area = u => u ? (u.r - u.l) * (u.b - u.t) : 0, M = uni(balls), rl = q('.ab2-rline').map(R)[0];
  if (!M) out.push('no molecule'); else if (rl && area(rl) > area(M)) out.push('the ruler is larger than the molecule');
  const name = words.find(x => /is-name/.test(x.c)), mark = words.find(x => /is-mark/.test(x.c)), qlab = words.find(x => /is-q|is-pull/.test(x.c));
  const st = window.__abState ? window.__abState() : null;
  if (!name) out.push('no name under the molecule');
  if (st) {
    if (name && name.t !== (st.off ? st.cb : st.name)) out.push('name says "' + name.t + '", the picture is ' + (st.off ? st.cb : st.name));
    if (!mark || mark.t !== st.pk) out.push('ruler number "' + (mark && mark.t) + '" is not ' + st.pk);
    if (st.off && !qlab) out.push('H off but no charge label');
    if (!st.off && qlab) out.push('charge label with the H on');
  }
  const cz = q('.ab2 .tk2-cz'), rows = new Set(cz.map(e => Math.round(R(e).t))).size, cause = R(document.querySelector('.ab2 .tk2-cause'));
  if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows');
  if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
  return { out, causeH: Math.round(cause.h), cause, scene: S, knob: R(document.querySelector('.ab2 .tk2-knob')), dark: getComputedStyle(document.body).backgroundColor };
};
let states = 0, checks = 0; const fails = [];
for (const theme of THEMES) for (const w of WIDTHS) {
  const h = w <= 430 ? 844 : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w >= 1920 ? 1080 : 900;
  const tag = `${w} ${theme}`;
  {
    const c = await open({ w, h, cue: true, theme });
    const r = await c.page.evaluate(() => { const R = e => e.getBoundingClientRect(), cq = document.querySelector('.tk2-cue'); if (!cq) return ['no cue']; const a = R(cq), S = R(document.querySelector('.ab2-scene')), out = [];
      if (a.left < S.left || a.right > S.right || a.top < S.top || a.bottom > S.bottom) out.push('cue clipped');
      [...document.querySelectorAll('.ab2-lab text, .ab2-ball circle, .ab2-rnum')].filter(e => e.getClientRects().length).forEach(e => { const x = R(e); if (!(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top)) out.push('cue covers "' + (e.textContent || 'a ball') + '"'); });
      return out; });
    states++; checks += 2; r.forEach(m => fails.push(`${tag} first visit: ${m}`));
    if (SHOTS) await c.page.locator('.ab2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-0-cue.png`) });
    await c.ctx.close();
  }
  // every deep link opens where it says (review 2026-12-17: the spectroscopy ?mode= links opened Explore)
  for (const [q, want] of [['?mode=rank', 'rank'], ['?mode=site&m=serine', 'site'], ['?mode=side', 'side'], ['?a=acetic&b=phenol', 'pair']]) {
    const c = await open({ w, h, theme, q });
    const got = await c.page.evaluate(() => { const r = document.querySelector('.ls-root, .tk2'); const sheet = document.querySelector('.ls-sheet'); const sel = document.querySelector('select.ls-pick-sel');
      return { mode: r ? r.getAttribute('data-mode') : null, part: sel && sel.offsetParent ? sel.value : null, sheet: !!(sheet && !sheet.hidden && document.querySelector('.is-sheet')) }; });
    states++; checks++;
    const ok = want === 'explore' ? got.mode === 'explore' : want === 'ref' ? got.sheet : got.part === want;
    if (!ok) fails.push(`${tag} link ${q}: opened ${JSON.stringify(got)}`);
    await c.ctx.close();
  }
  const { page, errs, ctx } = await open({ w, h, theme });
  await page.evaluate(() => { window.__abState = () => { const x = document.querySelector('.ab2'); return x && x.abState ? x.abState() : null; }; });
  const heights = new Set();
  const tabs = ['Atom', 'Resonance', 'Induction', 'Orbital'], counts = [6, 3, 5, 3];
  for (let ti2 = 0; ti2 < tabs.length; ti2++) {
    await page.getByRole('tab', { name: new RegExp(tabs[ti2]) }).click(); await page.waitForTimeout(500);
    for (let i = 0; i < counts[ti2]; i++) {
      await page.locator('.ab2 .tk2-drag input').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, i);
      await page.waitForTimeout(i ? 760 : 120);
      for (const off of [false, true]) {
        const pressed = await page.locator('.ab2-hbtn').getAttribute('aria-pressed');
        if ((pressed === 'true') !== off) { await page.locator('.ab2-hbtn').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(650); }
        const r = await page.evaluate(probe); states++; checks += 12;
        r.out.forEach(m => fails.push(`${tag} ${tabs[ti2]} ${i} ${off ? 'off' : 'on'}: ${m}`));
        if (w <= 640) heights.add(r.causeH);
        if (theme === 'dark' && !/rgb\((1\d|2\d|3\d|4\d),/.test(r.dark) && !/rgb\(\d{1,2},/.test(r.dark)) fails.push(`${tag}: page not dark (${r.dark})`);
        if ((w === 390 || w === 1024 || w === 1280) && (r.cause.bottom > h + 1 || r.scene.top < 0 || r.knob.bottom > h)) fails.push(`${tag} ${tabs[ti2]}: picture, knob and cause line not all on screen (cause bottom ${Math.round(r.cause.bottom)} of ${h})`);
        if (SHOTS && (i === counts[ti2] - 1 || i === 0) && off) await page.locator('.ab2').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-${ti2 + 1}-${tabs[ti2]}-${i}.png`) });
      }
    }
  }
  // a mid step frame: the words wait (cause line dimmed, no name or number under the moving molecule)
  await page.getByRole('tab', { name: /Induction/ }).click(); await page.waitForTimeout(450);
  await page.locator('.ab2 .tk2-drag input').evaluate(el => { el.value = 3; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(230);
  const mid = await page.evaluate(() => ({ wait: document.querySelector('.ab2 .tk2-cause').classList.contains('is-wait'), name: !!document.querySelector('.ab2-lab .is-name'), mark: !!document.querySelector('.ab2-lab .is-mark') }));
  states++; checks += 3;
  if (!mid.wait) fails.push(`${tag} mid step: cause line not waiting`);
  if (mid.name || mid.mark) fails.push(`${tag} mid step: a name or number shown while the molecule morphs`);
  if (SHOTS) await page.locator('.ab2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-5-mid.png`) });
  await page.waitForTimeout(700);
  if (w <= 640) { checks++; if (heights.size !== 1) fails.push(`${tag}: cause line height not constant: ${[...heights]}`); }
  // Test yourself: each part opens clean, no sideways scroll, nothing under 11 px in the side panel
  await page.getByText('Test yourself', { exact: true }).first().click(); await page.waitForTimeout(400);
  for (const part of ['pair', 'rank', 'site', 'side', 'check']) {
    await page.locator('select.ls-pick-sel').selectOption(part); await page.waitForTimeout(450);
    const r = await page.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
      [...document.querySelectorAll('.ls-dock *, .ab2-test *')].filter(e => e.getClientRects().length && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) out.push('text under 11 px: "' + e.textContent.trim().slice(0, 30) + '" ' + f); });
      return out; });
    states++; checks += 2; r.forEach(m => fails.push(`${tag} Test yourself ${part}: ${m}`));
    if (SHOTS && w % 390 === 0 || SHOTS && w === 1440) await page.screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-6-${part}.png`) });
  }
  const real = errs.filter(e => !/ERR_FAILED|net::/.test(e)); checks++; if (real.length) fails.push(`${tag}: console ${real.join('|')}`);
  await ctx.close();
}
await b.close(); server.close();
const uniq = [...new Set(fails)];
console.log(`states ${states}, checks ${checks}, failures ${uniq.length}`);
const kinds = {}; uniq.forEach(f => { const k = f.replace(/^\d+ \w+ [^:]*: /, '').replace(/".*?"/g, '""').replace(/[-\d.,]+/g, '#'); kinds[k] = (kinds[k] || 0) + 1; });
console.log(Object.entries(kinds).sort((a, c) => c[1] - a[1]).slice(0, 25).map(([k, n]) => n + ' x ' + k).join('\n'));
console.log(uniq.slice(0, 30).join('\n'));
process.exit(uniq.length ? 1 : 0);
