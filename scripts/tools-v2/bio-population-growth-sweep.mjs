/* Tools v2 sweep for AP® Biology Population growth (docs/tools-v2-bio-population-growth-brief.md), on the shared runner
   scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-population-growth-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-population-growth-sweep.mjs 390 --perf      frame times while Watch it plays (CPU x4)
   Agree probe (window.__agree): rabbits drawn = N / 10, the kits drawn = the yearly gain / 10, none outside the fence,
   the signs, the time bar and the cause line give the model's N, K and dN/dt at the year shown. */
import { run } from './bio-lean-sweep-lib.mjs';
const S = (label, go, wait = 450) => ({ label, go, wait });
const base = 'r: 0.5, K: 500, N0: 10, N: 250, winter: false, drought: false';
const T = {
  name: 'AP Bio Population growth', page: '/bio/tools/population-growth.html', api: '__pg', sceneSel: '.pg2 .pg2-scene', rootSel: '.pg2', cueKeys: ['apbio-pg-exp', 'apbio-pg-log', 'apbio-pg-half'],
  tapSel: '.none', fitNeed: 'return { "picture": document.querySelector(".pg2 .pg2-scene") };',
  states: [
    S('exp-0-open', `__pg.setTab('exp'); __pg.set({ ${base} }); __pg.setT(6)`), S('exp-1-start', `__pg.setT(0)`), S('exp-2-end', `__pg.setT(20)`),
    S('exp-3-slow', `__pg.set({ r: 0.1 }); __pg.setT(20)`), S('exp-4-fast', `__pg.set({ r: 1 }); __pg.setT(20)`), S('exp-5-take', `__pg.set({ r: 0.5 }); __pg.finish()`),
    S('log-0-open', `__pg.setTab('log'); __pg.set({ ${base} }); __pg.setT(12)`), S('log-1-half', `__pg.setT(8)`), S('log-2-full', `__pg.setT(30)`), S('log-3-k200', `__pg.set({ K: 200 }); __pg.setT(30)`), S('log-4-k1000', `__pg.set({ K: 1000 }); __pg.setT(30)`),
    S('log-5-winter', `__pg.set({ K: 500, winter: true }); __pg.setT(14.4)`), S('log-6-drought', `__pg.set({ winter: false, drought: true }); __pg.setT(20.5)`), S('log-7-both-end', `__pg.set({ winter: true, r: 1 }); __pg.setT(30)`),
    S('log-8-above', `__pg.set({ ${base}, K: 400, N0: 1000 }); __pg.setT(1)`), S('log-9-dry1000', `__pg.set({ N0: 500, K: 1000, drought: true }); __pg.setT(20)`), S('log-a-take', `__pg.set({ ${base} }); __pg.finish()`),
    S('half-0-open', `__pg.setTab('half'); __pg.set({ ${base} })`), S('half-1-few', `__pg.set({ N: 50 })`), S('half-2-none', `__pg.set({ N: 0 })`), S('half-3-full', `__pg.set({ N: 500 })`), S('half-4-over', `__pg.set({ N: 600 })`), S('half-5-big', `__pg.set({ K: 1000, r: 1, N: 500 })`), S('half-6-small', `__pg.set({ K: 200, r: 0.1, N: 160 })`)
  ],
  quiz: [
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".pg2-pfig svg")) o.push("no practice figure"); return o; }' },
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = __pg, out = [], tab = A.S.tab, p = A.cur(), n = v => Math.round(v).toLocaleString('en-US');
    const want = p.N <= 0 ? 0 : Math.max(1, Math.round(p.N / 10));
    if (A.rabbits() !== want) out.push(A.rabbits() + ' rabbits drawn for N ' + p.N);
    if (tab === 'half' && A.kits() !== Math.max(0, Math.round(p.dNdt / 10))) out.push(A.kits() + ' young drawn for a gain of ' + p.dNdt);
    if (A.outside()) out.push(A.outside() + ' rabbits outside the fence');
    const sg = c => (document.querySelector('.pg2-sign.' + c + ' text') || {}).textContent || '';
    if (!sg('is-n').endsWith(n(p.N) + ' rabbits')) out.push('sign "' + sg('is-n') + '" for N ' + p.N);
    if (tab !== 'exp' && !new RegExp('^K ' + n(p.K) + '(,|$)').test(sg('is-k'))) out.push('fence sign "' + sg('is-k') + '" for K ' + p.K);
    if (tab !== 'half') { const y = Math.floor(p.t + 1e-9); if (!sg('is-n').startsWith('Year ' + y + ':')) out.push('sign year ' + sg('is-n')); const i = +[...document.querySelectorAll('.pg2-time input')].find(e => e.getClientRects().length).value; if (i !== y) out.push('time bar ' + i + ' for year ' + y); }
    const c = document.querySelector('.pg2 .tk2-cause'), t = c.textContent;
    if (!c.classList.contains('is-take')) {
      if (p.N > 0 && !t.includes(n(p.N))) out.push('cause line without N ' + p.N + ': ' + t);
      if (Math.abs(p.dNdt) >= 1 && Math.abs(p.perCap) >= 0.005 && !t.includes(n(Math.abs(p.dNdt)) + ' a year')) out.push('cause line without dN/dt ' + p.dNdt + ': ' + t);
      if (tab !== 'exp' && p.N > p.K * 1.02 && !/shrinking/.test(t)) out.push('above K but not shrinking: ' + t);
    }
    return { out, n: 7 };
  };`,
  after: async (page, o) => {
    const out = [];
    await page.evaluate(() => { __pg.setTab('log'); __pg.set({ r: 0.5, K: 500, N0: 10, winter: false, drought: false }); __pg.setT(30); });
    const k = page.locator('.pg2 .tk2-drag:not(.is-quiet) .tk2-in'); await k.scrollIntoViewIfNeeded(); await k.focus(); await page.keyboard.press('End'); await page.waitForTimeout(200);
    if (await page.evaluate(() => __pg.S.K) !== 1000) out.push('End on the fence did not set K 1000');
    const b = await page.evaluate(() => { const r = document.querySelector('.pg2 .tk2-drag:not(.is-quiet) .tk2-knob').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(b[0], b[1]); await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(b[0] - i * o.w * 0.02, b[1]); const a = await page.evaluate(() => __agree().out); if (a.length) { out.push('while the fence is dragged: ' + a[0]); break; } }
    await page.mouse.up();
    if (await page.evaluate(() => __pg.S.K) >= 1000) out.push('dragging the fence did not lower K');
    // Watch it really plays, at the screen's own speed (review 2026-12-24: rounding the clock froze it at 60 frames a second)
    for (const tab of ['exp', 'log']) {
      const t = await page.evaluate(async tab => { __pg.setTab(tab); __pg.set({ r: 0.5, K: 500, N0: 10, winter: false, drought: false }); __pg.setT(0); __pg.player.start(); await new Promise(r => setTimeout(r, 1500)); const t = __pg.S.t[tab]; __pg.player.stop(); return t; }, tab);
      if (!(t > 2)) out.push('Watch it reached only year ' + t + ' in 1.5 s on ' + tab);
    }
    // the takeaway never claims a level the run did not reach
    const tk = await page.evaluate(() => { __pg.setTab('log'); __pg.set({ r: 0.1, K: 1000, N0: 10 }); __pg.finish(); return document.querySelector('.pg2 .tk2-cause').textContent; });
    if (/levels off/.test(tk)) out.push('says it levels off at ' + tk);
    return { out, n: 15 };
  },
  perf: async page => { await page.evaluate(() => { __pg.setTab('log'); __pg.set({ K: 1000 }); __pg.setT(0); __pg.player.start(); }); await page.waitForTimeout(6500); }
};
run(T);
