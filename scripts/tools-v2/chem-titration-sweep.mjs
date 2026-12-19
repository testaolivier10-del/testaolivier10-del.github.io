/* Tools v2 sweep for AP® Chemistry Titration curve reader (docs/tools-v2-chem-titration-brief.md), on the lean group's
   runner (chem-lean-sweep-lib.mjs, after chem-buffers-sweep.mjs).
     node scripts/tools-v2/chem-titration-sweep.mjs [widths] [--shots dir] [--height H]
     node scripts/tools-v2/chem-titration-sweep.mjs 390 --perf
   Tool checks at every state (three flasks; 0 mL, early, half-equivalence, late, equivalence, just past, the end; the
   indicator changed): the meter reads the pH of the titrant LANDED; the burette tag reads its drawn meniscus; the
   magnifier's counts are the particles drawn and, at rest, the stoichiometry's; the curve ends at the dot and the dot at
   the landed volume and pH; the half-equivalence and equivalence marks show exactly once passed; the cause line names
   the volume and the pH (or the takeaway, only at or just past equivalence); the flask liquid takes the indicator
   colour of that pH. After the states: a real drag of the stopcock to Drip pours drops one by one (every frame: the
   meter equals the pH of what has landed, the burette never reads less than what landed), closing stops it, "+1 drop"
   adds exactly one drop, Start over empties the flask, and leaving for Test yourself mid pour stops the stage. */
import { run } from './chem-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__tc2, s = X.state(), a = X.analyte(), out = [], f2 = X.f2;
  const ph = X.pH(s.land), q = sel => document.querySelector(sel);
  if (q('.tc2-ph').textContent !== f2(ph)) out.push('meter ' + q('.tc2-ph').textContent + ' vs landed pH ' + f2(ph));
  const bt = q('.tc2-readt').textContent; if (bt !== f2(s.out * 0.05) + ' mL') out.push('burette reads ' + bt + ', drawn ' + f2(s.out * 0.05));
  const ly = +q('.tc2-burliq').getAttribute('y'); if (Math.abs(ly - X.level()) > 0.6) out.push('burette liquid not at its reading');
  const n = X.counts(), w = X.want(s.land);
  const rows = [...document.querySelectorAll('.tc2-krow')].map(r => r.querySelector('.tc2-kt').textContent);
  a.lines.forEach((k, i) => { const want = k + ''; const t = rows[i] || ''; if (!t.endsWith(' ' + n[k])) out.push('key row ' + t + ' vs drawn ' + n[k]); });
  if (!X.busy()) {
    const conv = a.kind === 'sa' ? 10 - n['H3O+'] : n[a.A1];
    if (conv !== w.conv || n[a.X] !== w.x) out.push('at rest the lens shows ' + JSON.stringify(n) + ', the stoichiometry ' + JSON.stringify(w));
  }
  const G = X.G(), dot = q('.tc2-dot'), gx = G.gx0 + s.land * 0.05 / 50 * (G.gx1 - G.gx0), gy = G.gy1 - Math.max(0, Math.min(14, ph)) / 14 * (G.gy1 - G.gy0);
  if (Math.abs(+dot.getAttribute('cx') - gx) > 0.6 || Math.abs(+dot.getAttribute('cy') - gy) > 0.6) out.push('the dot is not at the landed volume and pH');
  const pts = q('.tc2-curve').getAttribute('points').trim().split(' '), lastP = pts[pts.length - 1].split(',').map(Number);
  if (Math.abs(lastP[0] - gx) > 0.6 || Math.abs(lastP[1] - gy) > 0.6) out.push('the curve does not end at the dot');
  const half = !!q('.tc2-mt.is-half'), eq = !!q('.tc2-mt.is-eq');
  if (a.kind !== 'sa' && half !== (s.land >= s.ndEq / 2)) out.push('half mark shown ' + half + ' at ' + s.land);
  if (a.kind === 'sa' && half) out.push('a half-equivalence pKa mark on a strong acid');
  if (eq !== (s.land >= s.ndEq)) out.push('equivalence mark shown ' + eq + ' at ' + s.land);
  const cz = q('.tc2 .tk2-cause'), take = cz.classList.contains('is-take'), ct = cz.innerText.replace(/\\s+/g, ' ');
  if (take) { if (s.land < s.ndEq) out.push('the takeaway before equivalence'); }
  else { if (!ct.includes(f2(ph))) out.push('cause line pH: ' + ct + ' vs ' + f2(ph)); if (!ct.includes((s.land === 0 ? '0' : f2(s.land * 0.05)) + ' mL')) out.push('cause line volume: ' + ct);
    const ph5 = X.phase(s.land); if (ph5 === 'half' && !ct.includes('pKa')) out.push('half without pKa: ' + ct); if (ph5 === 'eq' && !ct.includes('equivalence')) out.push('equivalence not named: ' + ct); }
  return { out, n: 10 };
};`;
const S = (id, nd, label, extra) => ({ label: id + '-' + label, go: `const t=document.querySelector('.tk2-tab[data-v="${id}"]'); if(t.getAttribute('aria-selected')!=='true') t.click(); ${extra || ''} window.__tc2.set(${nd});` });
const states = [];
for (const id of ['hcl', 'acetic', 'ammonia']) for (const [nd, l] of [[0, 'start'], [100, '5ml'], [250, 'half'], [420, '21ml'], [500, 'eq'], [520, '26ml'], [1000, 'end']]) states.push(S(id, nd, l));
states.push(S('acetic', 500, 'eq-bromothymol', `const s=document.querySelector('.tc2-ind-s'); s.value='2'; s.dispatchEvent(new Event('change'));`));
states.push({ label: 'acetic-eq-takeaway', go: `window.__tc2.set(500);`, wait: 1500 });
const fitNeed = `const k=document.querySelector('.tc2 .tc2-knob .tk2-knob'); return { 'stopcock knob': k, 'flask': document.querySelector('.tc2-glassrim'), 'meter': document.querySelector('.tc2-meter'), 'magnifier': document.querySelector('.tc2-lensrim') ${''} };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => { const t = document.querySelector('.tk2-tab[data-v="acetic"]'); if (t.getAttribute('aria-selected') !== 'true') t.click(); window.__tc2.set(0); });
  await page.waitForTimeout(200);
  // frame by frame while a real drag opens the stopcock to Drip
  await page.evaluate(() => { window.__fr = { bad: [], n: 0, on: true }; const X = window.__tc2; const loop = () => { const F = window.__fr; if (!F.on) return; F.n++; const s = X.state(); const m = document.querySelector('.tc2-ph').textContent; if (m !== X.f2(X.pH(s.land))) F.bad.push('frame ' + F.n + ': meter ' + m + ' vs landed ' + X.f2(X.pH(s.land))); if (s.out < s.land) F.bad.push('burette below landed'); const a = window.__agree(); a.out.filter(x => !/cause|dot|curve|mark|rest/.test(x)).forEach(x => F.bad.length < 20 && F.bad.push('frame ' + F.n + ': ' + x)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  const kb = await page.locator('.tc2 .tc2-knob .tk2-knob').boundingBox(), G = await page.evaluate(() => { const g = window.__tc2.G(); return { t: g.track }; });
  const svgB = await page.locator('.tc2-svg').boundingBox(), k = svgB.width / (await page.evaluate(() => window.__tc2.G().W));
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  await page.mouse.move(svgB.x + (G.t[0] + (G.t[2] - G.t[0]) / 3) * k, kb.y + kb.height / 2, { steps: 4 }); await page.mouse.up();
  await page.waitForTimeout(1500);
  const s1 = await page.evaluate(() => window.__tc2.state()); n++;
  if (s1.flow !== 1 || s1.out < 3) out.push('a drag to Drip did not pour drops (' + JSON.stringify(s1) + ')');
  await page.evaluate(() => window.__tc2.flowTo(0)); await o.settle(page);
  const fr = await page.evaluate(() => { window.__fr.on = false; return window.__fr; }); n += fr.n;
  fr.bad.slice(0, 10).forEach(m => out.push('pour ' + m));
  const s2 = await page.evaluate(() => window.__tc2.state());
  if (s2.out !== s2.land) out.push('closed but not every drop landed');
  await page.waitForTimeout(400);
  const s3 = await page.evaluate(() => window.__tc2.state()); if (s3.out !== s2.out) out.push('the flow did not stop when closed');
  // +1 drop
  const db = await page.locator('.tc2 .tc2-tap').boundingBox();
  await page.mouse.click(db.x + db.width / 2, db.y + db.height / 2); await o.settle(page); n++;
  const s4 = await page.evaluate(() => window.__tc2.state()); if (s4.land !== s3.land + 1) out.push('+1 drop added ' + (s4.land - s3.land));
  // Start over
  await page.click('.tc2-again'); await o.settle(page); n++;
  const s5 = await page.evaluate(() => window.__tc2.state()); if (s5.land || s5.out) out.push('Start over left ' + s5.land);
  // leaving mid pour
  await page.evaluate(() => window.__tc2.flowTo(3)); await page.waitForTimeout(300);
  await page.click('.ls-modes [data-v="quiz"], [role="tab"]:has-text("Test yourself"), button:has-text("Test yourself")').catch(() => {});
  await page.waitForTimeout(500); n++;
  const s6 = await page.evaluate(() => ({ s: window.__tc2.state(), busy: window.__tc2.busy() }));
  if (s6.s.flow !== 0 || s6.busy || s6.s.out !== s6.s.land) out.push('leaving for Test yourself mid pour did not stop the stage ' + JSON.stringify(s6));
  const ag = await page.evaluate(() => window.__agree()); ag.out.filter(x => !/cause/.test(x)).forEach(m => out.push('after leaving: ' + m));
  return { out, n };
}
async function perf(page) {
  await page.evaluate(() => window.__tc2.flowTo(3)); await page.waitForTimeout(4000); await page.evaluate(() => window.__tc2.flowTo(0)); await page.waitForTimeout(1200);
}
await run({ name: 'Titration', page: '/chem/tools/titration-curve-reader.html', api: '__tc2', cueKeys: ['apchem-titration-cock'], sceneSel: '.tc2-scene', rootSel: '.tc2', agreeSrc, states, fitNeed, after, perf });
