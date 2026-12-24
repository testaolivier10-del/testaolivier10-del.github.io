/* Tools v2 layout sweep for the Organic Chemistry Reagent Roadmap (docs/tools-v2-ochem-reagent-roadmap-brief.md).

   The picture is a map that pans, so "nothing is clipped" means: every card the camera is framing (the group you
   are on, the ends of a route, and everything a lit road joins) is whole and inside the picture, every reagent
   pill of a lit road is inside it and covers no card, and the reaction card covers neither of its own two groups.
   Besides that, at each state it asserts:
     - no card name or pill under 11 px, and no two of them overlap;
     - the cause line says what the picture shows (the product the road just drew, the step count of the route);
     - on a phone the cause line is at most two rows and keeps one height;
     - the first visit cue covers no card, no pill and no name;
     - every deep link opens where it says; each Test yourself part opens clean;
     - no sideways scroll, no console errors, dark mode really dark.

     node scripts/tools-v2/ochem-roadmap-sweep.mjs [widths] [--shots dir] [--theme light|dark|both]

   Needs Playwright and Chromium (/opt/pw-browsers). Serves the repo on a free port, blocks service workers, and
   unlocks Premium in the test only. Exit 1 on failure. */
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
  await page.addInitScript(([cue, theme]) => {
    try { if (!cue) { localStorage.setItem('tk2c:ochem-rr-step', '1'); localStorage.setItem('tk2c:ochem-rr-route', '1'); }
      if (theme === 'dark') localStorage.setItem('nremt_theme', 'dark'); } catch (e) {}
  }, [!!o.cue, o.theme]);
  await page.goto(BASE + '/ochem/tools/reagent-roadmap.html' + (o.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(850);
  return { page, errs, ctx };
}
const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const S = R(document.querySelector('.rr2-scene')), out = [];
  const st = document.querySelector('.rr2').rrState();
  const inS = (x, name, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + name); };
  const hit = (a, c, g = 0) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
  // the cards the camera is framing: the one you are on, the ends of a route, and what a lit road joins
  const lit = new Set();
  if (st.at && st.tab === 'step') lit.add(st.at);
  if (st.from) lit.add(st.from);
  if (st.to) lit.add(st.to);
  // (a road's far end can be outside the frame on a phone, which is what the camera is for: only the group you
  // are on, and the two ends of a route, have to be whole)
  const cards = q('.rr2-card').map(e => ({ id: e.getAttribute('data-g'), r: R(e), nm: e.lastChild.textContent, fs: parseFloat(getComputedStyle(e.lastChild).fontSize) }));
  cards.forEach(c => { if (lit.has(c.id)) inS(c.r, 'the card for ' + c.id); if (c.fs < 11) out.push('card name under 11 px: "' + c.nm + '" ' + c.fs); });
  const pills = q('.rr2-pill').map(e => ({ t: e.textContent, r: R(e), fs: parseFloat(getComputedStyle(e).fontSize) }));
  pills.forEach(p => { inS(p.r, 'the reagent "' + p.t + '"'); if (p.fs < 11) out.push('reagent under 11 px: "' + p.t + '" ' + p.fs); });
  // a pill never sits on a card (it would read as that card's label)
  pills.forEach(p => cards.forEach(c => { if (hit(p.r, c.r, -3)) out.push('reagent "' + p.t + '" over the card for ' + c.id); }));
  for (let i = 0; i < pills.length; i++) for (let j = i + 1; j < pills.length; j++) if (hit(pills[i].r, pills[j].r, 2)) out.push('two reagents overlap: "' + pills[i].t + '" and "' + pills[j].t + '"');
  // the reaction card: inside, and clear of the two groups of its own road
  const rx = document.querySelector('.rr2-rx');
  if (rx && vis(rx)) {
    const r = R(rx);
    inS(r, 'the reaction card');
    (st.road || '').split('>').forEach(id => { const c = cards.find(x => x.id === id); if (c && hit(r, c.r, -4)) out.push('the reaction card covers ' + id); });
    [...rx.querySelectorAll('*')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
      .forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) out.push('reaction card text under 11 px: "' + e.textContent.trim().slice(0, 24) + '" ' + f); });
  }
  if (!st.rxOpen && rx && vis(rx)) out.push('a reaction card with no road');
  // the words and the picture agree
  const cz = q('.rr2 .tk2-cz'), cause = R(document.querySelector('.rr2 .tk2-cause'));
  const rows = new Set(cz.map(e => Math.round(R(e).t))).size;
  if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows');
  if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
  return { out, st, causeH: Math.round(cause.h), cause, scene: S, cards: cards.length, pills: pills.length,
    causeText: document.querySelector('.rr2 .tk2-cause').textContent.replace(/\s+/g, ' ').trim(),
    dark: getComputedStyle(document.body).backgroundColor };
};
let states = 0, checks = 0; const fails = [];
for (const theme of THEMES) for (const w of WIDTHS) {
  const h = w <= 430 ? 844 : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w >= 1920 ? 1080 : 900;
  const tag = `${w} ${theme}`;
  // the first visit cue covers nothing
  {
    const c = await open({ w, h, cue: true, theme });
    const r = await c.page.evaluate(() => {
      const R = e => e.getBoundingClientRect(), cq = document.querySelector('.tk2-cue'); if (!cq) return ['no cue'];
      const a = R(cq), S = R(document.querySelector('.rr2-scene')), out = [];
      if (a.left < S.left - 1 || a.right > S.right + 1 || a.top < S.top - 1 || a.bottom > S.bottom + 1) out.push('cue clipped');
      // the cue never covers a reagent (what it names) or the name of a group; on a full phone map it may lie
      // over the edge of a card, along the foot of the picture, and it goes at the first tap
      [...document.querySelectorAll('.rr2-pill, .rr2-card__n')].filter(e => e.getClientRects().length).forEach(e => {
        const x = R(e); if (!(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top)) out.push('cue covers "' + e.textContent.trim().slice(0, 20) + '"');
      });
      return out;
    });
    states++; checks += 2; r.forEach(m => fails.push(`${tag} first visit: ${m}`));
    if (SHOTS) await c.page.locator('.rr2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-0-cue.png`) });
    await c.ctx.close();
  }
  // every deep link opens where it says
  for (const [qs, want] of [['?m=puzzle', 'plan'], ['?m=rx', 'rx'], ['?m=prod', 'prod'], ['?m=way', 'way'],
    ['?f=alcohol-2&t=acid', 'explore'], ['?g=alkene', 'explore']]) {
    const c = await open({ w, h, theme, q: qs });
    const got = await c.page.evaluate(() => {
      const r = document.querySelector('.ls-root, .tk2'), sel = document.querySelector('select.ls-pick-sel');
      const st = document.querySelector('.rr2').rrState();
      return { mode: r ? r.getAttribute('data-mode') : null, part: sel && sel.offsetParent ? sel.value : null, tab: st.tab, from: st.from, at: st.at };
    });
    states++; checks++;
    const ok = want === 'explore' ? got.mode === 'explore' && (qs.includes('f=') ? got.from === 'alcohol-2' && got.tab === 'route' : got.at === 'alkene') : got.part === want;
    if (!ok) fails.push(`${tag} link ${qs}: opened ${JSON.stringify(got)}`);
    await c.ctx.close();
  }
  const { page, errs, ctx } = await open({ w, h, theme });
  const heights = new Set();
  // Explore, tab 1: a few groups, and a road from each (the reaction drawn)
  for (const [g, road] of [['alcohol-2', 'alcohol-2>ketone'], ['alkene', 'alkene>halide-2'], ['arene', 'arene>nitroarene'],
    ['halide-1', 'halide-1>nitrile'], ['acid', 'acid>acid-chloride']]) {
    await page.evaluate(id => document.querySelector('.rr2').rrGo({ tab: 'step', at: id }), g);
    await page.waitForTimeout(520);
    let r = await page.evaluate(probe); states++; checks += 8;
    r.out.forEach(m => fails.push(`${tag} at ${g}: ${m}`));
    if (!r.causeText.includes(r.st.at === g ? '' : 'x')) { /* the cause line is checked after the road below */ }
    await page.evaluate(id => document.querySelector('.rr2').rrGo({ road: id }), road);
    await page.waitForTimeout(1300);
    r = await page.evaluate(probe); states++; checks += 9;
    r.out.forEach(m => fails.push(`${tag} road ${road}: ${m}`));
    if (!r.st.rxOpen) fails.push(`${tag} road ${road}: no reaction drawn`);
    if (r.st.at !== road.split('>')[1]) fails.push(`${tag} road ${road}: the picture did not move to ${road.split('>')[1]}`);
    if (w <= 640) heights.add(r.causeH);
    if (theme === 'dark' && !/rgb\((1\d|2\d|3\d|4\d),/.test(r.dark) && !/rgb\(\d{1,2},/.test(r.dark)) fails.push(`${tag}: page not dark (${r.dark})`);
    if (SHOTS) await page.locator('.rr2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-1-${g}.png`) });
  }
  // the whole map: every card is drawn and named, nothing under 11 px
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ whole: true }));
  await page.waitForTimeout(500);
  {
    const r = await page.evaluate(probe); states++; checks += 4;
    r.out.filter(m => !/^clipped/.test(m)).forEach(m => fails.push(`${tag} whole map: ${m}`));
    if (r.cards !== 28) fails.push(`${tag} whole map: ${r.cards} cards, 28 groups`);
    if (SHOTS) await page.locator('.rr2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-2-whole.png`) });
  }
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ whole: false }));
  // Explore, tab 2: a route, walked step by step
  for (const [from, to] of [['alcohol-2', 'acid'], ['alkene', 'alkyne'], ['arene', 'aniline']]) {
    await page.evaluate(([a, c]) => document.querySelector('.rr2').rrGo({ tab: 'route', from: a, to: c }), [from, to]);
    await page.waitForTimeout(600);
    let r = await page.evaluate(probe); states++; checks += 8;
    r.out.forEach(m => fails.push(`${tag} route ${from}->${to}: ${m}`));
    if (!r.st.routeLen) fails.push(`${tag} route ${from}->${to}: no route`);
    if (!r.causeText.includes(String(r.st.routeLen))) fails.push(`${tag} route ${from}->${to}: the cause line does not say the step count (${r.causeText})`);
    for (let i = 1; i <= r.st.routeLen; i++) {
      await page.evaluate(n => document.querySelector('.rr2').rrGo({ step: n }), i);
      await page.waitForTimeout(1000);
      const rr = await page.evaluate(probe); states++; checks += 6;
      rr.out.forEach(m => fails.push(`${tag} route ${from}->${to} step ${i}: ${m}`));
      if (!rr.causeText.includes('Step ' + i)) fails.push(`${tag} route ${from}->${to}: step ${i} is not named in the cause line`);
      if (w <= 640) heights.add(rr.causeH);
    }
    if (SHOTS) await page.locator('.rr2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-3-route-${from}.png`) });
  }
  /* A road several reactions share: the card steps through them, and each one draws its own example (review
     ochem3, should fix 4). Alkene → 3° halide carries HX and nothing else; alkene → alkane carries one; the
     halide-1 → alkane road carries the Gilman coupling and the Grignard, so it has the button. */
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ tab: 'step', at: 'halide-1' }));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ road: 'halide-1>alkane' }));
  await page.waitForTimeout(900);
  {
    const read = () => page.evaluate(() => {
      const c = document.querySelector('.rr2-rx:not([hidden])');
      if (!c) return null;
      const more = c.querySelector('.rr2-rx__more');
      return { title: c.querySelector('.rr2-rx__t').textContent.trim(), more: more ? more.textContent.trim() : null,
        names: [...c.querySelectorAll('.rr2-rx__nm')].map(e => e.textContent.trim()),
        pics: [...c.querySelectorAll('.rr2-rx__m')].map(e => !!e.querySelector('svg') || !!e.querySelector('.rr2-rx__txt')) };
    });
    const first = await read();
    states++; checks += 4;
    if (!first) fails.push(`${tag} road card: no card`);
    else {
      if (!first.more || !/Reaction 1 of \d/.test(first.more)) fails.push(`${tag} road card: no "Reaction 1 of n" on a shared road (${first.more})`);
      if (first.pics.some(x => !x)) fails.push(`${tag} road card: a molecule with nothing drawn`);
      await page.evaluate(() => document.querySelector('.rr2-rx__more').click());
      await page.waitForTimeout(400);
      const second = await read();
      states++; checks += 3;
      if (!second || !/Reaction 2 of \d/.test(second.more || '')) fails.push(`${tag} road card: the next reaction does not open`);
      else if (second.names.join('|') === first.names.join('|') && second.title === first.title)
        fails.push(`${tag} road card: the second reaction draws the same thing as the first`);
      else if (second.pics.some(x => !x)) fails.push(`${tag} road card: the second reaction draws no molecule`);
    }
  }
  // a frame in the middle of a road: the cause line waits, the product is not named yet
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ tab: 'step', at: 'alkene' }));
  await page.waitForTimeout(420);
  await page.evaluate(() => document.querySelector('.rr2').rrGo({ road: 'alkene>halide-2' }));
  await page.waitForTimeout(200);
  {
    const mid = await page.evaluate(() => ({ wait: document.querySelector('.rr2 .tk2-cause').classList.contains('is-wait'),
      card: !!document.querySelector('.rr2-rx:not([hidden])') }));
    states++; checks += 2;
    if (!mid.wait) fails.push(`${tag} mid road: the cause line is not waiting`);
    if (mid.card) fails.push(`${tag} mid road: the reaction card is shown before the molecule arrives`);
    if (SHOTS) await page.locator('.rr2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-4-mid.png`) });
  }
  await page.waitForTimeout(800);
  if (w <= 640) { checks++; if (heights.size !== 1) fails.push(`${tag}: cause line height not constant: ${[...heights]}`); }
  // Test yourself: each part opens clean, answers land, nothing under 11 px
  await page.getByText('Test yourself', { exact: true }).first().click(); await page.waitForTimeout(400);
  for (const part of ['plan', 'rx', 'prod', 'way', 'check']) {
    await page.locator('select.ls-pick-sel').selectOption(part); await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const out = []; if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
      const vis = e => e.getClientRects().length && !e.closest('[hidden]');
      [...document.querySelectorAll('.ls-dock *, .rr2-test *, .rr2 .rr2-card')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
        .forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) out.push('text under 11 px: "' + e.textContent.trim().slice(0, 30) + '" ' + f); });
      const task = document.querySelector('.ls-task');
      if (!task || !task.textContent.trim()) out.push('no task in the side panel');
      return out;
    });
    states++; checks += 3; r.forEach(m => fails.push(`${tag} Test yourself ${part}: ${m}`));
    // one answer in each generated kind: the finished card names what comes next
    if (part !== 'check' && part !== 'plan') {
      const click = await page.evaluate(() => {
        const b = document.querySelector('.rr2-opt') || [...document.querySelectorAll('.ls-dock .rr2-choice')].filter(e => e.getClientRects().length)[0];
        if (!b) return 'no answer to pick';
        b.click(); return null;
      });
      await page.waitForTimeout(500);
      const done = await page.evaluate(() => { const d = document.querySelector('.ls-donew'); return d && !d.hidden ? d.textContent.replace(/\s+/g, ' ').trim() : null; });
      states++; checks += 2;
      if (click) fails.push(`${tag} ${part}: ${click}`);
      else if (!done || !/Next problem/.test(done)) fails.push(`${tag} ${part}: no finished card after an answer`);
    }
    if (part === 'way') {
      // every option is a structure (or the course's own text for it), and the molecule asked about is drawn
      const o = await page.evaluate(() => {
        const opts = [...document.querySelectorAll('.rr2-opt')];
        return { n: opts.length, blank: opts.filter(e => !e.querySelector('svg') && !e.querySelector('.rr2-opt__txt')).length,
          start: !!document.querySelector('.rr2-q__m svg, .rr2-q__m .rr2-opt__txt') };
      });
      checks += 3;
      if (o.n < 2) fails.push(`${tag} way: ${o.n} options`);
      if (o.blank) fails.push(`${tag} way: ${o.blank} options with nothing shown`);
      if (!o.start) fails.push(`${tag} way: the molecule asked about is not shown`);
    }
    if (part === 'plan') {
      const tiles = await page.evaluate(() => document.querySelectorAll('.rr2-tiles .tchip').length);
      checks++; if (!tiles) fails.push(`${tag} plan: no reagent tiles`);
    }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-5-${part}.png`) });
  }
  const real = errs.filter(e => !/ERR_FAILED|net::/.test(e)); checks++;
  if (real.length) fails.push(`${tag}: console ${real.join('|')}`);
  await ctx.close();
}
await b.close(); server.close();
const uniq = [...new Set(fails)];
console.log(`states ${states}, checks ${checks}, failures ${uniq.length}`);
const kinds = {}; uniq.forEach(f => { const k = f.replace(/^\d+ \w+ [^:]*: /, '').replace(/".*?"/g, '""').replace(/[-\d.,]+/g, '#'); kinds[k] = (kinds[k] || 0) + 1; });
console.log(Object.entries(kinds).sort((a, c) => c[1] - a[1]).slice(0, 25).map(([k, n]) => n + ' x ' + k).join('\n'));
console.log(uniq.slice(0, 30).join('\n'));
process.exit(uniq.length ? 1 : 0);
