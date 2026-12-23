/* Tools v2 sweep for AP® Chemistry Buffer calculations (docs/tools-v2-chem-buffer-drills-brief.md), on the chem lean
   runner (chem-lean-sweep-lib.mjs).
     node scripts/tools-v2/chem-buffer-calculations-sweep.mjs [widths] [--shots dir] [--height H]
     node scripts/tools-v2/chem-buffer-calculations-sweep.mjs 390 --perf
   Tool checks at every state (four tabs, three buffers, both amounts; the ends, equal amounts, capacity and past it,
   half-equivalence and equivalence, a target with no pair): the counts are the particles drawn in each form; the sheet
   (the equation, the Before, Change, After table, the curve's working, the mix) and the cause line say those counts and
   the pH the method gives for them; the knob sits where its value is drawn; the dot is on the curve at the drawn volume;
   the half and equivalence marks show only once reached; the best bottle is the nearest pKa within 1; the cylinders'
   volumes give the target pH. After the states: a fast run of knob changes is followed frame by frame (every frame the
   sheet and the cause line equal what is drawn), a drag back undoes drops one by one, and leaving for Test yourself mid
   change stops the stage. */
import { run } from './chem-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(opt){
  const X = window.__bc2, s = X.state(), out = [], q = sel => document.querySelector(sel), F = X.F, P = X.pair();
  const plain = t => (t || '').replace(/\\u200b/g, '').replace(/\\s+/g, ' ').trim();
  const sheet = plain((q('.bc2-sheet') || q('.bc2-mix') || {}).textContent);
  const cz = q('.bc2 .tk2-cause'), take = cz.classList.contains('is-take'), ct = plain(cz.innerText);
  const busy = X.busy();
  const c = X.drawn(), parts = X.parts();
  const acid = parts.filter(p => p.f >= 0.5).length;
  if (s.tab !== 'choose' && acid !== c.acid) out.push('acid count ' + c.acid + ' vs drawn ' + acid);
  if (s.tab === 'ratio') {
    const r = X.ratio(), want = 'log(' + c.base + ' / ' + c.acid + ')';
    if (!sheet.includes(want)) out.push('sheet lacks ' + want + ': ' + sheet.slice(0, 80));
    if (!sheet.includes(F(r.m.pH, 2))) out.push('sheet pH ' + F(r.m.pH, 2) + ' missing');
    if (!take && !ct.includes(F(r.m.pH, 2))) out.push('cause pH: ' + ct);
    if (!take && !ct.includes(String(c.base))) out.push('cause counts: ' + ct);
    if (c.base + c.acid !== 22) out.push('22 particles expected, ' + (c.base + c.acid));
    if (!busy && c.base !== s.st.aim) out.push('at rest ' + c.base + ' base form, knob ' + s.st.aim);
    if (Math.abs(r.m.pH - (Math.round(-Math.log10(P.Ka) * 100) / 100 + Math.log10(c.base / c.acid))) > 1e-9) out.push('pH is not Henderson-Hasselbalch with pKa as written');
  }
  if (s.tab === 'moles') {
    const N = X.moles(), n = s.amt;
    if (c.base + c.acid !== 2 * n) out.push('particles ' + (c.base + c.acid) + ' vs ' + 2 * n);
    if (c.base !== N.after.A || c.acid !== N.after.HA) out.push('drawn ' + c.base + ' : ' + c.acid + ' vs table ' + N.after.A + ' : ' + N.after.HA);
    if ((c.oh + c.h3o) !== N.left) out.push('ions left drawn ' + (c.oh + c.h3o) + ' vs table ' + N.left);
    const after = [...document.querySelectorAll('.bc2-sheet .bc2-td.is-after')].map(e => e.textContent);
    const wantAfter = N.k < 0 ? [N.after.A, N.left, N.after.HA] : [N.after.HA, N.left, N.after.A];
    if (after.join() !== wantAfter.join()) out.push('After row ' + after.join() + ' vs ' + wantAfter.join());
    if (!sheet.includes(F(N.m.pH, 2))) out.push('sheet pH ' + F(N.m.pH, 2) + ' missing');
    if (!take && !ct.includes(F(N.m.pH, 2))) out.push('cause pH: ' + ct);
    if (!busy && N.k !== s.st.aim) out.push('at rest the table says ' + N.k + ', knob ' + s.st.aim);
    if (N.left && !q('.bc2-sheet .is-left')) out.push('leftover not marked');
  }
  if (s.tab === 'half') {
    const H = X.half(), t = X.X.titr;
    if (H.acid !== c.acid || H.base !== c.base) out.push('lens ' + c.acid + '/' + c.base + ' vs working ' + H.acid + '/' + H.base);
    if (!sheet.includes(F(H.vml, 2) + ' mL')) out.push('volume ' + F(H.vml, 2) + ' missing: ' + sheet.slice(0, 60));
    if (!sheet.includes(F(H.m.pH, 2))) out.push('pH ' + F(H.m.pH, 2) + ' missing');
    const dot = q('.bc2-dot'), pt = X.curvePt(H.k);
    if (Math.abs(+dot.getAttribute('cx') - pt[0]) > 0.6 || Math.abs(+dot.getAttribute('cy') - pt[1]) > 0.6) out.push('dot not at the drawn volume');
    if (!!q('.bc2-hmark') !== (H.k >= t.n / 2)) out.push('half mark at ' + H.k);
    if (!!q('.bc2-emark') !== (H.k >= t.n)) out.push('equivalence mark at ' + H.k);
    if (H.half && !sheet.includes('= pKa')) out.push('half without = pKa');
    if (H.half && Math.abs(H.m.pH - Math.round(-Math.log10(P.Ka) * 100) / 100) > 1e-9) out.push('half-equivalence pH is not pKa');
    if (!take && H.k && !ct.includes(F(H.vml, 2))) out.push('cause volume: ' + ct);
    if (!busy && H.k !== s.st.aim) out.push('at rest ' + H.k + ', knob ' + s.st.aim);
  }
  if (s.tab === 'choose') {
    const m = X.mix(), best = q('.bc2-bottle.is-best');
    if (m) {
      if (!best || +best.getAttribute('data-i') !== m.b.i) out.push('best bottle not lit');
      if (!busy) { const vt = [...document.querySelectorAll('.bc2-cylv')].map(e => e.textContent); if (vt[0] !== F(m.VA, 1) + ' mL' || vt[1] !== F(m.VH, 1) + ' mL') out.push('cylinders ' + vt.join(',') + ' vs ' + m.VA + ', ' + m.VH);
        const ph = Math.round(-Math.log10(m.b.q.Ka) * 100) / 100 + Math.log10(m.VA / m.VH); if (Math.abs(ph - s.st.tg) > 0.006) out.push('mix gives pH ' + ph.toFixed(3) + ' for target ' + s.st.tg);
        if (!sheet.includes(F(m.VA, 1) + ' mL')) out.push('working lacks the volume'); }
      const lit = document.querySelectorAll('.bc2-band.is-best').length; if (lit !== 1) out.push(lit + ' best bands');
    } else { if (best) out.push('a best bottle with no pair in range'); if (!sheet.includes('No pair')) out.push('no-pair line missing'); }
    if (!take && !ct.includes(F(s.st.tg, 2))) out.push('cause target: ' + ct);
  }
  return { out, n: 8 };
};`;
const T = (tab, extra) => `window.__bc2.tab('${tab}'); ${extra || ''}`;
const states = [];
for (const [b, bn] of [[0, 'acetic'], [1, 'hocl'], [2, 'ammonia']]) for (const a of [2, 6, 11, 16, 20]) states.push({ label: `ratio-${bn}-${a}`, go: T('ratio', `window.__bc2.buffer(${b}); window.__bc2.set(${a});`) });
for (const k of [-8, -5, -2, 0, 3, 5, 8]) states.push({ label: `moles-acetic-5-${k}`, go: T('moles', `window.__bc2.buffer(0); window.__bc2.amount(5); window.__bc2.set(${k});`) });
for (const k of [-13, -4, 10, 12]) states.push({ label: `moles-ammonia-10-${k}`, go: T('moles', `window.__bc2.buffer(2); window.__bc2.amount(10); window.__bc2.set(${k});`) });
for (const [b, bn] of [[0, 'acetic'], [2, 'ammonia'], [1, 'hocl']]) for (const k of (b === 1 ? [10, 26] : [0, 1, 5, 10, 19, 20, 21, 32])) states.push({ label: `half-${bn}-${k}`, go: T('half', `window.__bc2.buffer(${b}); window.__bc2.set(${k});`) });
for (const tg of [3.2, 4.0, 5.0, 6.0, 7.3, 9.0, 11.0]) states.push({ label: `choose-${tg}`, go: T('choose', `window.__bc2.set(${tg});`) });
states.push({ label: 'ratio-takeaway', go: T('ratio', `window.__bc2.buffer(0); window.__bc2.set(14); setTimeout(() => window.__bc2.set(11), 50);`), wait: 2200 });
const fitNeed = `const k=document.querySelector('.bc2 .tk2-knob'); return { 'knob': k, 'beaker': document.querySelector('.bc2-glassrim'), 'sheet': document.querySelector('.bc2-sheet .bc2-eq') };`;
async function after(page, o) {
  const out = []; let n = 0;
  // frame by frame through a fast run of changes on Moles first (forward past capacity, then back across zero)
  await page.evaluate(() => { window.__bc2.tab('moles'); window.__bc2.buffer(0); window.__bc2.amount(5); });
  await page.waitForTimeout(200);
  await page.evaluate(() => { window.__fr = { bad: [], n: 0, on: true }; const loop = () => { const F = window.__fr; if (!F.on) return; F.n++; const a = window.__agree(); a.out.filter(x => !/at rest|cause/.test(x)).forEach(x => F.bad.length < 20 && F.bad.push('frame ' + F.n + ': ' + x)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  await page.evaluate(() => window.__bc2.set(8)); await page.waitForTimeout(900);
  await page.evaluate(() => window.__bc2.set(-3)); await o.settle(page);
  await page.evaluate(() => { window.__bc2.tab('half'); window.__bc2.buffer(2); window.__bc2.set(24); }); await page.waitForTimeout(700);
  await page.evaluate(() => window.__bc2.set(6)); await o.settle(page);
  await page.evaluate(() => { window.__bc2.tab('ratio'); window.__bc2.buffer(1); window.__bc2.set(20); }); await page.waitForTimeout(250);
  await page.evaluate(() => window.__bc2.set(3)); await o.settle(page);
  const fr = await page.evaluate(() => { window.__fr.on = false; return window.__fr; }); n += fr.n;
  fr.bad.slice(0, 10).forEach(m => out.push('frames ' + m));
  if (fr.n < 30) out.push('too few frames followed (' + fr.n + ')');
  // a real drag of the Moles first knob
  await page.evaluate(() => { window.__bc2.tab('moles'); window.__bc2.startOver(); }); await page.waitForTimeout(200);
  const kb = await page.locator('.bc2 .tk2-knob').first().boundingBox(), tx = await page.evaluate(() => window.__bc2.G().ruler.ax(4));
  const svgB = await page.locator('.bc2-svg').boundingBox(), k = svgB.width / (await page.evaluate(() => window.__bc2.G().W));
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  await page.mouse.move(svgB.x + tx * k, kb.y + kb.height / 2, { steps: 6 }); await page.mouse.up();
  await o.settle(page); n++;
  const s1 = await page.evaluate(() => window.__bc2.moles());
  if (s1.k !== 4) out.push('a drag to +4 left ' + s1.k);
  // leaving mid change
  await page.evaluate(() => window.__bc2.set(-6)); await page.waitForTimeout(250);
  await page.click('button:has-text("Test yourself")').catch(() => {}); await page.waitForTimeout(500); n++;
  const lv = await page.evaluate(() => ({ busy: window.__bc2.busy() }));
  if (lv.busy) out.push('leaving for Test yourself mid change did not stop the stage');
  await page.click('button:has-text("Explore")').catch(() => {}); await page.waitForTimeout(600);
  const ag = await page.evaluate(() => window.__agree()); ag.out.filter(x => !/cause|at rest/.test(x)).forEach(m => out.push('after coming back: ' + m)); n++;
  return { out, n };
}
async function perf(page) {
  await page.evaluate(() => { window.__bc2.tab('moles'); window.__bc2.amount(10); window.__bc2.set(13); }); await page.waitForTimeout(4500);
  await page.evaluate(() => window.__bc2.set(-13)); await page.waitForTimeout(6000);
}
await run({ name: 'Buffer calculations', page: '/chem/tools/buffer-calculations.html', api: '__bc2', premium: true, cueKeys: ['apchem-bc-ratio', 'apchem-bc-moles', 'apchem-bc-half', 'apchem-bc-target'], sceneSel: '.bc2-scene', rootSel: '.bc2', agreeSrc, states, fitNeed, after, perf });
