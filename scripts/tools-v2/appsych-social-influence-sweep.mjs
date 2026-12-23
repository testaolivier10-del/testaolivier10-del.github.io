/* Tools v2 sweep for AP® Psychology Social influence (docs/tools-v2-appsych-social-influence-brief.md), on the lean
   runner (appsych-lean-sweep-lib.mjs, used unchanged).
     node scripts/tools-v2/appsych-social-influence-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state (every number on screen against what is drawn and the published value it settles on):
     Conformity  the board's percent is Asch's value for the size (or "not run" with an ally below 3); one bubble per
                 seated person, B in vermillion, C only for the ally; the cause line repeats the percent.
     Why         says and believes chips match the clarity and the out loud / in private setting; the pill names it.
     Obedience   the filled men are the published percent of 40; "n of 40" matches; a pairing not run fills none.
     Bystanders  the bar's percent and the clock's seconds are Darley and Latané's for 0, 1 or 4 others.
     Audience, Team   the bar's percent is Michaels and colleagues' or Latané, Williams and Harkins'.
     Decisions   the board's averages are the drawn markers' mean; the yes count matches the drawn markers.
     Attribution, Persuasion   the pill names the bias or the route for the setting.
     Dissonance  the rating is Festinger and Carlsmith's for the payment.
   After the states: a real drag of the seats, a real tap on Ally, a real drag of the learner. */
import { run } from './appsych-lean-sweep-lib.mjs';
import { layoutSrc } from './appsych-lean3-layout.mjs';
const agreeSrc = `window.__agree = function(){
  const A = window.__si2, s = A.S(), D = A.D, out = [];
  const T = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => e.textContent.trim());
  const cz = document.querySelector('.si2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const vals = T('.si2-val'), pills = T('.si2-pill text');
  const pct = v => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10) + '%';
  if (s.tab === 'conform') {
    const p = A.cfPct(s.cf.i, s.cf.ally), n = Math.min(A.SIZES[s.cf.i], 8);
    if (p == null) { if (!T('.si2-notrun').length) out.push('no not-run note'); }
    else { if (!vals.includes(pct(p))) out.push('board ' + vals.join('|') + ' for ' + pct(p)); if (!cz.includes(pct(p))) out.push('cause ' + cz); }
    const bubs = T('.si-bub text').filter(t => t === 'B' || t === 'C');
    if (bubs.length !== n) out.push(bubs.length + ' bubbles for ' + n + ' people');
    if (bubs.filter(t => t === 'C').length !== (s.cf.ally && n ? 1 : 0)) out.push('ally bubble count');
  } else if (s.tab === 'why') {
    const clear = s.why.c >= 2, says = clear && s.why.priv ? 'C' : 'B', bel = clear ? 'C' : 'B', ch = T('.si2-chiptx');
    if (ch[0] !== says || ch[1] !== bel) out.push('chips ' + ch.join('|') + ' for ' + says + bel);
    const name = clear ? (s.why.priv ? 'No pressure, no conformity' : 'Normative influence') : 'Informational influence';
    if (!pills.includes(name)) out.push('pill ' + pills.join('|'));
  } else if (s.tab === 'obey') {
    const v = A.obPct(s.ob.p, s.ob.a), on = document.querySelectorAll('.si2-man.is-on').length;
    if (v == null) { if (on) out.push('men filled on a pairing not run'); if (!T('.si2-notrun').some(t => /did not run/.test(t))) out.push('no not-run note'); }
    else { const n = Math.round(v * 0.4); if (on !== n) out.push(on + ' men filled for ' + n); if (!vals.some(t => t.startsWith(n + ' of 40'))) out.push('count ' + vals.join('|')); if (!cz.includes(n + ' of 40')) out.push('cause ' + cz); }
  } else if (s.tab === 'bystand') {
    const k = s.by.k; if (!vals.includes(D.DARLEY.beforeEnd[k] + '%')) out.push('bar ' + vals.join('|'));
    if (!T('.si2-bsub').includes(D.DARLEY.seconds[k] + ' s on average')) out.push('clock seconds');
    if (!cz.includes(D.DARLEY.beforeEnd[k] + '%')) out.push('cause ' + cz);
  } else if (s.tab === 'audience') {
    const v = D.FACIL[s.au.good ? 'good' : 'poor'][s.au.w]; if (!vals.includes(v + '%')) out.push('bar ' + vals.join('|') + ' for ' + v);
  } else if (s.tab === 'team') {
    const v = D.LOAF.effort[s.tm.k]; if (!vals.includes(v + '%')) out.push('bar ' + vals.join('|') + ' for ' + v);
  } else if (s.tab === 'decide') {
    const ops = A.dcOpinions(s.dc.t / 12, s.dc.mode === 'harmony' ? 1 : 0), av = ops.reduce((a, b) => a + b, 0) / 6, sub = T('.si2-bsub');
    if (document.querySelectorAll('.si2-op').length !== 6) out.push('markers');
    if (s.dc.mode === 'like') { if (!sub.includes('Average now: ' + av.toFixed(1))) out.push('average ' + sub.join('|') + ' for ' + av.toFixed(1)); if (!T('.si2-avgtx').includes('Average ' + av.toFixed(1))) out.push('ruler average'); }
    else { const y = ops.filter(v => v >= 7.5).length; if (!sub.includes('Saying yes in public: ' + y + ' of 6')) out.push('yes count ' + sub.join('|')); }
  } else if (s.tab === 'attrib') {
    const name = s.at.v ? 'Actor-observer bias' : s.at.know ? 'Situation weighed too' : 'Fundamental attribution error'; if (!pills.includes(name)) out.push('pill ' + pills.join('|'));
  } else if (s.tab === 'dissonance') {
    const v = D.FEST.rating[A.PAY[s.ds.k]], t = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2); if (!vals.includes(t)) out.push('rating ' + vals.join('|') + ' for ' + t);
  } else if (s.tab === 'persuade') {
    const name = s.ps.care >= 2 ? 'Central route' : 'Peripheral route'; if (!pills.includes(name)) out.push('route ' + pills.join('|'));
  }
  ${layoutSrc('.si2', '.si2-scene')}.forEach(m => out.push(m));
  return { out, n: 6 };
};`;
const S = (o, label, extra) => Object.assign({ label, go: `window.__si2.set(${JSON.stringify(Object.assign({ now: true }, o))});` }, extra || {});
const states = [
  S({ tab: 'conform', cf: { i: 3, ally: false } }, 'cf-3'), S({ cf: { i: 0 } }, 'cf-0'), S({ cf: { i: 1 } }, 'cf-1'), S({ cf: { i: 2 } }, 'cf-2'), S({ cf: { i: 6 } }, 'cf-16'), S({ cf: { i: 5, ally: true } }, 'cf-ally'), S({ cf: { i: 1, ally: true } }, 'cf-ally-notrun'), S({ cf: { i: 4, ally: true } }, 'cf-ally-4'),
  S({ tab: 'why', why: { c: 3, priv: false } }, 'why-norm'), S({ why: { priv: true } }, 'why-private'), S({ why: { c: 0, priv: true } }, 'why-info-priv'), S({ why: { priv: false } }, 'why-info'),
  S({ tab: 'obey', ob: { p: 0, a: 0 } }, 'ob-wall'), S({ ob: { p: 1 } }, 'ob-voice'), S({ ob: { p: 2 } }, 'ob-room'), S({ ob: { p: 3 } }, 'ob-touch'), S({ ob: { p: 1, a: 2 } }, 'ob-phone'), S({ ob: { a: 1 } }, 'ob-office'), S({ ob: { a: 3 } }, 'ob-peers'), S({ ob: { p: 3, a: 3 } }, 'ob-notrun'),
  S({ tab: 'bystand', by: { k: 0 } }, 'by-0'), S({ by: { k: 1 } }, 'by-1'), S({ by: { k: 2 } }, 'by-4'),
  S({ tab: 'audience', au: { w: 0, good: true } }, 'au-alone'), S({ au: { w: 1 } }, 'au-watched'), S({ au: { good: false } }, 'au-weak-watched'), S({ au: { w: 0 } }, 'au-weak-alone'),
  S({ tab: 'team', tm: { k: 0 } }, 'tm-1'), S({ tm: { k: 1 } }, 'tm-2'), S({ tm: { k: 2 } }, 'tm-6'),
  S({ tab: 'decide', dc: { mode: 'like', t: 0 } }, 'dc-like-0'), S({ dc: { t: 12 } }, 'dc-like-60'), S({ dc: { mode: 'harmony', t: 12 } }, 'dc-harm-60'), S({ dc: { t: 4 } }, 'dc-harm-20'),
  S({ tab: 'attrib', at: { v: 0, know: false } }, 'at-obs'), S({ at: { know: true } }, 'at-know'), S({ at: { v: 1 } }, 'at-actor'),
  S({ tab: 'dissonance', ds: { k: 0 } }, 'ds-none'), S({ ds: { k: 1 } }, 'ds-1'), S({ ds: { k: 2 } }, 'ds-20'),
  S({ tab: 'persuade', ps: { care: 4, strong: true, famous: true } }, 'ps-high'), S({ ps: { strong: false } }, 'ps-high-weak'), S({ ps: { care: 0 } }, 'ps-low-weak'), S({ ps: { famous: false } }, 'ps-low-plain'),
  S({ tab: 'conform' }, 'back-conform')
];
const fitNeed = `const s = window.__si2.S(); const q = c => document.querySelector(c);
  return { 'board': q('.si2-board'), 'knob': [...document.querySelectorAll('.si2 .tk2-handle')].filter(e => !e.hidden && e.getClientRects().length).map(e => e.querySelector('.tk2-knob') || e)[0] };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__si2.set({ tab: 'conform', cf: { i: 3, ally: false }, now: true })); await page.waitForTimeout(300);
  const G = await page.evaluate(() => { const G = window.__si2.G(), r = document.querySelector('.si2-scene').getBoundingClientRect(), k = r.width / G.W; return { x0: r.left + G.L.tr[0] * k, x1: r.left + G.L.tr[2] * k, y: r.top + G.L.tr[1] * k, k }; });
  const kb = await page.locator('.si2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(kb.x + kb.width / 2 + (G.x1 - kb.x - kb.width / 2) * i / 12, kb.y + kb.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__si2.S()); if (s.cf.i !== 6) out.push('a drag of the seats gave size index ' + s.cf.i);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the seat drag: ' + m));
  const tb = await page.locator('.si2 .tk2-tap:not([hidden])').first().boundingBox();
  await page.mouse.click(tb.x + tb.width / 2, tb.y + tb.height / 2); await o.settle(page); n++;
  s = await page.evaluate(() => window.__si2.S()); if (!s.cf.ally) out.push('a tap on Ally did not turn it on');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the ally tap: ' + m));
  await page.evaluate(() => window.__si2.set({ tab: 'obey', ob: { p: 0, a: 0 }, now: true })); await page.waitForTimeout(300);
  const ob = await page.evaluate(() => { const G = window.__si2.G(), r = document.querySelector('.si2-scene').getBoundingClientRect(), k = r.width / G.W; return { x: r.left + G.L.lx[2] * k }; });
  const kb2 = await page.locator('.si2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(kb2.x + kb2.width / 2, kb2.y + kb2.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(kb2.x + kb2.width / 2 + (ob.x - kb2.x - kb2.width / 2) * i / 10, kb2.y + kb2.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__si2.S()); if (s.ob.p !== 2) out.push('a drag of the learner gave place ' + s.ob.p);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the learner drag: ' + m));
  // leaving mid animation stops it cleanly
  await page.evaluate(() => window.__si2.set({ tab: 'conform', cf: { i: 0 } })); await page.evaluate(() => window.__si2.set({ cf: { i: 6 } }));
  await page.evaluate(() => window.__si2.set({ tab: 'team' })); await page.waitForTimeout(200); n++;
  if (await page.evaluate(() => window.__si2.busy())) { await page.waitForTimeout(1500); if (await page.evaluate(() => window.__si2.busy())) out.push('an animation kept running after leaving the tab'); }
  return { out, n };
}
const KEYS = ['conform', 'why', 'obey', 'bystand', 'audience', 'team', 'decide', 'attrib', 'dissonance', 'persuade'].map(t => 'appsych-si-' + t).concat(['cf', 'why', 'ob', 'by', 'au', 'tm', 'dc', 'at', 'ds', 'ps'].map(k => 'appsych-si-' + k));
await run({ name: 'Social influence', page: '/psychology/tools/social-influence.html', api: '__si2', premium: true, cueKeys: KEYS,
  sceneSel: '.si2-scene', rootSel: '.si2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__si2.set({ tab: 'conform' })); for (let r = 0; r < 3; r++) for (let i = 0; i <= 6; i++) { await page.evaluate(i => window.__si2.set({ cf: { i } }), i); await page.waitForTimeout(80); } } });
