/* Tools v2 sweep for AP® Chemistry Equilibrium and kinetics (docs/tools-v2-chem-equilibrium-kinetics-brief.md), on the
   lean group's runner (chem-lean-sweep-lib.mjs; Premium unlocked for the run only).
     node scripts/tools-v2/chem-equilibrium-kinetics-sweep.mjs [widths] [--shots dir] [--height H]
     node scripts/tools-v2/chem-equilibrium-kinetics-sweep.mjs 390 --perf
   Tool checks at every state (Shift N₂O₄: start, heated, cooled, squeezed, expanded, +3 NO₂, −3 N₂O₄, the takeaway;
   Shift HI: start, heated, +3 H₂, squeezed; Rate: start, hotter, cooler, catalyst in, the takeaway): every molecule
   inside the gas under the piston; Shift: the dial's needle at Q of the DRAWN molecules and drawn volume, the notch at
   K of the thermometer's reading, the cause line's Q and K those same numbers and its comparison (<, >, ≈ or ", K")
   true, "at equilibrium" only at the nearest whole-molecule step, the graph's end labels the drawn concentrations, the
   gas tint from the drawn colored molecules; Rate: the cause line's share or factor from the shaded areas (mbAbove),
   the tail's printed power of ten the lens in use, the gauze in only with the catalyst. After the states: a real drag of
   the thermometer with every frame checked (dial and cause line against the drawn state), a real piston drag, a tank
   tap adds three, the cause line's direction never reverses within one change (HI +3 H₂ and −3 HI, N₂O₄ to 350 and
   300 K, expand to 2.00 L, ±3 N₂O₄; review 2026-12-22), and leaving for Test yourself mid shift stops the stage. */
import { run } from './chem-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ek2, s = X.state(), out = []; let n = 0; const q = sel => document.querySelector(sel);
  const fmt = (v) => { const a = Math.abs(v), e = Math.floor(Math.log10(a)); return v; };
  const b = X.box(); X.mols().forEach(m => { if (m.st === 'whole' && (m.x < b.x0 - 1 || m.x > b.x1 + 1 || m.y < b.y0 - 1 || m.y > b.y1 + 1)) out.push('a molecule outside the gas: ' + m.key + ' ' + m.x.toFixed(0) + ',' + m.y.toFixed(0)); }); n++;
  const cz = q('.ek2 .tk2-cause'), take = cz.classList.contains('is-take'), ct = cz.innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'shift') {
    const Qd = X.Q(), Kd = X.K(), sh = X.shown();
    if (Math.abs(sh.Q - Qd) > 1e-9 * Math.max(1, Qd)) out.push('the shown Q is not the drawn Q'); n++;
    if (Math.abs(sh.K - Kd) > 1e-12) out.push('the shown K is not K at the thermometer'); n++;
    if (!X.busy()) { const nd = X.needle(); if (Math.abs(nd.a - X.angOf(Qd)) > 0.02) out.push('needle not at the drawn Q'); n++; }
    const notch = (q('.ek2-knotch').getAttribute('d') || '').match(/M([\\d.]+) ([\\d.]+)/), G = X.G(), ak = X.angOf(Kd);
    if (notch && Math.abs(+notch[1] - (G.gx + Math.sin(ak) * (G.gr + 1))) > 0.6) out.push('the notch is not at K'); n++;
    if (!take) {
      const m = ct.match(/Q ([0-9.∞×⁰¹²³⁴⁵⁶⁷⁸⁹⁻ ]+?) (<|>|≈ K|, K) /);
      if (m) { const sym = m[2]; const near = X.near();
        if (sym === '<' && !(Qd < Kd)) out.push('says Q < K: ' + ct); if (sym === '>' && !(Qd > Kd)) out.push('says Q > K: ' + ct);
        if ((sym === '≈ K' || sym === ', K') && near.k !== near.ne) out.push('says at equilibrium off the nearest step: ' + ct);
        if (sym === '≈ K' && Math.abs(Qd / Kd - 1) > 0.06) out.push('≈ for a Q more than 6% off K: ' + ct);
        n += 2; }
      if (/at equilibrium/.test(ct) && !/Q unchanged/.test(ct)) { const near = X.near(); if (near.k !== near.ne) out.push('"at equilibrium" off the nearest step'); }
      if (/forward/.test(ct) && !(Qd < Kd)) out.push('forward but Q ≥ K'); if (/back:/.test(ct) && !(Qd > Kd)) out.push('back but Q ≤ K'); n += 2;
    }
    const d = X.drawn(), rx = X.rx(), ends = [...document.querySelectorAll('.ek2-end')].map(e => e.textContent);
    if (ends.length !== d.length) out.push('graph end labels ' + ends.length); n++;
    const tint = +getComputedStyle(q('.ek2-gas')).fillOpacity, ci = d[1] * rx.per / s.Vd, want = Math.min(0.6, ci / (rx.id === 'n2o4' ? 0.30 : 0.07) * 0.5);
    if (Math.abs(tint - want) > 0.01) out.push('gas tint ' + tint + ' vs drawn ' + want.toFixed(3)); n++;
  } else {
    const rx = X.rx();
    if (!take) {
      if (/past E\\S* [0-9]/.test(ct) || /past E\\S*: /.test(ct)) { const m = ct.match(/past E\\S*: ([0-9.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/); if (m) { const sup = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }; const v = +m[1] * Math.pow(10, +m[2].split('').map(c => sup[c]).join('')); if (Math.abs(v / X.share() - 1) > 0.03) out.push('share ' + v + ' vs drawn ' + X.share()); } }
      n++;
    }
    const mag = q('.ek2-mag').textContent.match(/10(-?\\d+)/); if (!mag || Math.abs(Math.pow(10, +mag[1]) / s.lens - 1) > 1e-9) out.push('tail factor label vs lens'); n++;
    const gz = q('.ek2-gauze'); if (!X.busy() && (gz.style.display !== 'none') !== s.cat) out.push('gauze shown ' + gz.style.display + ' with catalyst ' + s.cat); n++;
  }
  return { out, n };
};`;
const SH = (label, go, wait) => ({ label, go: `window.__ek2.tab('shift'); ${go}`, wait: wait || 400 });
const states = [
  { label: 'n2o4-start', go: `window.__ek2.tab('shift'); window.__ek2.reaction(0); window.__ek2.startOver();`, wait: 600 },
  SH('n2o4-hot', `window.__ek2.setT(365);`), SH('n2o4-cold', `window.__ek2.setT(285);`, 900), SH('n2o4-squeeze', `window.__ek2.setT(330); window.__ek2.setV(0.5);`, 900),
  SH('n2o4-expand', `window.__ek2.setV(2.0);`, 900), SH('n2o4-add-no2', `window.__ek2.setV(1.0); window.__ek2.add('NO2', 3);`, 900), SH('n2o4-remove-n2o4', `window.__ek2.add('N2O4', -3);`, 900),
  { label: 'n2o4-takeaway', go: `void 0;`, wait: 2600, noCauseH: false },
  { label: 'hi-start', go: `window.__ek2.reaction(1);`, wait: 700 }, SH('hi-hot', `window.__ek2.setT(780);`, 900), SH('hi-add-h2', `window.__ek2.add('H2', 3);`, 900), SH('hi-squeeze', `window.__ek2.setV(0.5);`, 900),
  { label: 'rate-start', go: `window.__ek2.tab('rate');`, wait: 700 }, { label: 'rate-hot', go: `window.__ek2.setT(360);`, wait: 400 }, { label: 'rate-cool', go: `window.__ek2.setT(300);`, wait: 400 },
  { label: 'rate-catalyst', go: `window.__ek2.setT(330); window.__ek2.cat();`, wait: 900 }, { label: 'rate-takeaway', go: `void 0;`, wait: 2600 }
];
const fitNeed = `return { 'thermometer knob': document.querySelector('.ek2 .ek2-thermo .tk2-knob'), 'cylinder': document.querySelector('.ek2-glassrim'), 'dial': document.querySelector('.ek2-dial') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => { window.__ek2.tab('shift'); window.__ek2.reaction(0); window.__ek2.startOver(); });
  await page.waitForTimeout(700);
  await page.evaluate(() => { window.__fr = { bad: [], n: 0, on: true }; const loop = () => { const F = window.__fr; if (!F.on) return; F.n++; const a = window.__agree(); a.out.filter(x => !/needle/.test(x)).forEach(x => F.bad.length < 20 && F.bad.push('frame ' + F.n + ': ' + x)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  const kb = await page.locator('.ek2 .ek2-thermo .tk2-knob').boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  await page.mouse.move(kb.x + kb.width / 2, kb.y - 120, { steps: 12 }); await page.mouse.up();
  await page.waitForTimeout(2500); n++;
  const s1 = await page.evaluate(() => window.__ek2.state()); if (!(s1.T > 330)) out.push('a drag up the thermometer did not heat (' + s1.T + ')');
  const pb = await page.locator('.ek2 .ek2-piston-k .tk2-knob').boundingBox();
  await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2); await page.mouse.down(); await page.mouse.move(pb.x + pb.width / 2, pb.y + 90, { steps: 10 }); await page.mouse.up();
  await page.waitForTimeout(2000); n++;
  const s2 = await page.evaluate(() => window.__ek2.state()); if (!(s2.V < 1)) out.push('a drag down the piston did not squeeze (' + s2.V + ')');
  const d0 = await page.evaluate(() => window.__ek2.drawn());
  await page.locator('.ek2 .ek2-pill').first().click(); await page.waitForTimeout(120); n++;
  const d1 = await page.evaluate(() => window.__ek2.drawn()); if (d1[0] - d0[0] !== 3) out.push('the +3 N₂O₄ valve added ' + (d1[0] - d0[0]));
  await page.waitForTimeout(1500);
  const fr = await page.evaluate(() => { window.__fr.on = false; return window.__fr; }); n += fr.n; fr.bad.slice(0, 10).forEach(m => out.push('drag ' + m));
  // the direction never reverses within one change (review 2026-12-22, must fix 2): the cause line read every frame
  const dirRun = async (label, go, ms) => {
    await page.evaluate(code => { window.__dr = { seen: [], on: true }; (new Function(code))(); const loop = () => { const D = window.__dr; if (!D.on) return; const t = document.querySelector('.ek2 .tk2-cause').innerText; const w = /forward/.test(t) ? 'f' : /back/.test(t) ? 'r' : ''; if (w && D.seen[D.seen.length - 1] !== w) D.seen.push(w); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }, go);
    await page.waitForTimeout(ms); n++;
    const seen = await page.evaluate(() => { window.__dr.on = false; return window.__dr.seen; });
    if (seen.length > 1) out.push(label + ': the direction reversed within one change (' + seen.join(' then ') + ')');
  };
  await page.evaluate(() => { window.__ek2.reaction(1); }); await page.waitForTimeout(500);
  await page.evaluate(() => window.__ek2.startOver()); await page.waitForTimeout(500);
  await dirRun('HI +3 H₂', `window.__ek2.add('H2', 3);`, 3200);
  await dirRun('HI −3 HI', `window.__ek2.add('HI', -3);`, 3200);
  await page.evaluate(() => window.__ek2.reaction(0)); await page.waitForTimeout(500);
  await page.evaluate(() => window.__ek2.startOver()); await page.waitForTimeout(500);
  await dirRun('N₂O₄ to 350 K', `window.__ek2.setT(350);`, 3200);
  await dirRun('N₂O₄ to 300 K', `window.__ek2.setT(300);`, 5800);
  await dirRun('expand to 2.00 L', `window.__ek2.setV(2.0);`, 3800);
  await dirRun('+3 N₂O₄', `window.__ek2.add('N2O4', 3);`, 3000);
  await dirRun('−3 N₂O₄', `window.__ek2.add('N2O4', -3);`, 3000);
  await page.evaluate(() => window.__ek2.setT(285)); await page.waitForTimeout(200);
  await page.click('.ls-modes [data-v="quiz"], [role="tab"]:has-text("Test yourself"), button:has-text("Test yourself")').catch(() => {});
  await page.waitForTimeout(600); n++;
  const t0 = await page.evaluate(() => window.__ek2.state().X); await page.waitForTimeout(600); const t1 = await page.evaluate(() => window.__ek2.state().X);
  if (t0 !== t1) out.push('leaving for Test yourself mid shift did not stop the stage');
  return { out, n };
}
async function perf(page) {
  await page.evaluate(() => window.__ek2.setT(370)); await page.waitForTimeout(2500); await page.evaluate(() => window.__ek2.add('NO2', 3)); await page.waitForTimeout(2500);
  await page.evaluate(() => window.__ek2.tab('rate')); await page.waitForTimeout(800); await page.evaluate(() => window.__ek2.setT(370)); await page.waitForTimeout(2500);
}
await run({ name: 'Equilibrium and kinetics', page: '/chem/tools/equilibrium-kinetics.html', api: '__ek2', premium: true, cueKeys: ['apchem-ek-thermo', 'apchem-ek-piston', 'apchem-ek-tank', 'apchem-ek-cat'], sceneSel: '.ek2-scene', rootSel: '.ek2', agreeSrc, states, fitNeed, after, perf });
