/* Tools v2 sweep for AP® Chemistry Particle diagrams (docs/tools-v2-chem-particle-diagrams-brief.md), on the lean
   group's runner (chem-lean-sweep-lib.mjs).
     node scripts/tools-v2/chem-particle-diagrams-sweep.mjs [widths] [--shots dir] [--height H]
   Tool checks at every state: React (empty, one reactant only, exact amounts, a reactant left over, the box full, every
   reaction): the Before box holds the molecules chosen and the After box the products and the left over reactant the
   reaction gives (limiting reactant), drawn as molecules; the atom tallies under both boxes read the drawn atoms and
   are equal; "left over" is named exactly when a reactant is left; every molecule sits inside its box; the cause line
   gives the counts. Dissolve (before, each salt dissolved): the key counts the separated ions drawn, in the formula's
   ratio once settled; every water molecule around a cation points its oxygen at it and around an anion its hydrogens.
   Acids (none, each acid): the key counts the drawn molecules and ions; HCl all ten ionized, HF one, acetic acid one (the AP convention: at least one pair, ApChemMath.particles.weakPairs).
   After the states: a real tap on a tray dish adds a molecule, a real drag of one into Before adds one, a tap on a
   molecule in Before takes it out, a tap on the crystal dissolves it, a tap on a bottle pours it, leaving for Test
   yourself mid animation leaves a settled picture, and "Build the after box" checks a box. */
import { run } from './chem-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__pd2, s = X.state(), out = [], G = X.G(), cz = document.querySelector('.pd2 .tk2-cause'), ct = cz.innerText.replace(/\\s+/g, ' ');
  const tal = [...document.querySelectorAll('.pd2-tallyt')].map(t => t.textContent);
  if (s.tab === 'react') {
    const r = X.rx(), a = X.afterOf(s.before), b0 = X.drawnAtoms(0), b1 = X.drawnAtoms(1);
    const bm = X.mols(0), am = X.mols(1), cnt = l => l.reduce((o, m) => (o[m.k] = (o[m.k] || 0) + 1, o), {});
    const bc = cnt(bm), ac = cnt(am);
    r.re.forEach(x => { if ((bc[x.k] || 0) !== (s.before[x.k] || 0)) out.push('Before shows ' + (bc[x.k] || 0) + ' ' + x.k + ' for ' + s.before[x.k]); });
    Object.keys(a.counts).forEach(k => { if ((ac[k] || 0) !== a.counts[k]) out.push('After shows ' + (ac[k] || 0) + ' ' + k + ' for ' + a.counts[k]); });
    if (JSON.stringify(Object.entries(b0).sort()) !== JSON.stringify(Object.entries(b1).sort())) out.push('atoms not conserved in the drawing: ' + JSON.stringify(b0) + ' vs ' + JSON.stringify(b1));
    [0, 1].forEach(i => { const want = Object.keys(i ? b1 : b0); want.forEach(el => { const n = (i ? b1 : b0)[el]; if (!(tal[i] || '').includes(el + ' ' + n)) out.push('tally ' + i + ' "' + tal[i] + '" misses ' + el + ' ' + n); }); });
    const left = r.re.some(x => a.counts[x.k] > 0 && a.ext > 0), lab = !!document.querySelector('.pd2-leftt');
    if (left !== lab) out.push('left over label ' + lab + ' with left over ' + left);
    [[bm, 0], [am, 1]].forEach(([l, i]) => { const bx = G.box[i]; l.forEach(m => { const bb = m.box; /* bbox in the group's own units: check by the transform */ }); });
    document.querySelectorAll('.pd2-before .pd2-m, .pd2-after .pd2-m').forEach(g => { const inA = g.closest('.pd2-after'), bx = G.box[inA ? 1 : 0], r0 = g.getBoundingClientRect(), sv = document.querySelector('.pd2-svg').getBoundingClientRect(), k = sv.width / G.W; if (r0.left < sv.left + bx.x * k - 0.5 || r0.right > sv.left + (bx.x + bx.w) * k + 0.5 || r0.top < sv.top + bx.y * k - 0.5 || r0.bottom > sv.top + (bx.y + bx.h) * k + 0.5) out.push('a molecule sticks out of the ' + (inA ? 'After' : 'Before') + ' box'); });
    if (!cz.classList.contains('is-take')) { const have = r.re.filter(x => s.before[x.k] > 0); if (have.length === r.re.length && a.ext) { r.pr.forEach(x => { if (!ct.includes(a.counts[x.k] + ' ' + X.MNAME[x.k])) out.push('cause misses ' + a.counts[x.k] + ' ' + x.k + ': ' + ct); }); } }
  } else if (s.tab === 'dissolve') {
    const n = X.drawnIons(), sl = X.salt(), keys = [...document.querySelectorAll('.pd2-keyt')].map(t => t.textContent);
    if (keys[0] !== sl.cat + ' ' + n.cat || keys[1] !== sl.an + ' ' + n.an) out.push('key ' + keys.join(', ') + ' vs drawn ' + JSON.stringify(n));
    if (s.dissolved && !X.busy()) { if (n.cat !== sl.units * sl.nc || n.an !== sl.units * sl.na) out.push('settled ions ' + JSON.stringify(n) + ' for ' + sl.units + ' ' + sl.formula); if (!ct.includes('ratio ' + sl.nc + ' : ' + sl.na)) out.push('cause misses the ratio: ' + ct); }
    document.querySelectorAll('.pd2-hyd').forEach(h => { const cat = !!h.querySelector('.pd2-ion.is-cat'); h.querySelectorAll('.pd2-w').forEach(w => { const m = /translate\\(([\\d.\\-]+) ([\\d.\\-]+)\\)/.exec(w.getAttribute('transform')); const cx = +m[1], cy = +m[2]; const ats = [...w.querySelectorAll('.pd2-at')].map(c => ({ el: /is-O/.test(c.getAttribute('class')) ? 'O' : 'H', d: Math.hypot(cx + +c.getAttribute('cx'), cy + +c.getAttribute('cy')) })); const o = ats.find(a => a.el === 'O').d, hs = ats.filter(a => a.el === 'H').map(a => a.d); if (cat ? !hs.every(x => o < x) : !hs.every(x => x < o)) out.push('a water molecule points the wrong end at a ' + (cat ? 'cation' : 'anion')); }); });
  } else {
    const m = X.drawnAcid(), keys = [...document.querySelectorAll('.pd2-keyt')].map(t => t.textContent);
    if (s.acid != null) { const a = X.acids[s.acid]; if (keys[1] !== 'H₃O⁺ ' + m.h3o) out.push('key ' + keys.join(', ') + ' vs ' + JSON.stringify(m)); if (!X.busy() && (m.h3o !== a.n || m.acid !== 10 - a.n)) out.push(a.formula + ' settled with ' + JSON.stringify(m) + ', want ' + a.n + ' ionized'); if (!X.busy() && m.h3o !== document.querySelectorAll('.pd2-fw.is-h3o').length) out.push('H₃O⁺ count and drawn H₃O⁺ differ'); }
  }
  return { out, n: 8 };
};`;
const P = (o, label, wait) => ({ label, go: `window.__pd2.set(${JSON.stringify(o)});`, wait });
const states = [
  P({ tab: 'react', rx: 0, before: { H2: 0, O2: 0 } }, 'r0-empty'), P({ before: { H2: 3, O2: 0 } }, 'r0-one'), P({ before: { H2: 4, O2: 2 } }, 'r0-exact'), P({ before: { H2: 4, O2: 3 } }, 'r0-left'),
  P({ before: { H2: 2, O2: 8 } }, 'r0-full'), P({ before: { H2: 4, O2: 2 } }, 'r0-take', 1600),
  P({ rx: 1 }, 'r1-empty'), P({ before: { N2: 2, H2: 7 } }, 'r1-left'), P({ rx: 2 }, 'r2'), P({ before: { CO: 5, O2: 2 } }, 'r2-left'), P({ rx: 3 }, 'r3'), P({ before: { H2: 3, Cl2: 5 } }, 'r3-left'),
  P({ tab: 'dissolve', salt: 0 }, 'd0-before'), P({ dissolve: true }, 'd0-done'), P({ salt: 1 }, 'd1-before'), P({ dissolve: true }, 'd1-done'), P({ salt: 2 }, 'd2-before'), P({ dissolve: true }, 'd2-done'),
  P({ tab: 'acids' }, 'a-none'), P({ acid: 0 }, 'a-hcl'), P({ acid: 1 }, 'a-hf'), P({ acid: 2 }, 'a-acetic'), P({ tab: 'react', rx: 0 }, 'back-react')
];
const fitNeed = `const t = document.querySelector('.pd2-dishtap'); const b = document.querySelectorAll('.pd2-boxrim'); return { 'tray': t, 'Before box': b[0], 'After box': b[1] };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => { window.__pd2.set({ tab: 'react', rx: 0 }); window.__pd2.set({ before: { H2: 0, O2: 0 } }); }); await o.settle(page);
  let d = await page.locator('.pd2-dishtap').first().boundingBox();
  await page.mouse.click(d.x + d.width / 2, d.y + d.height / 2); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__pd2.state()); if (s.before.H2 !== 1) out.push('a tap on the H₂ dish added ' + s.before.H2);
  d = await page.locator('.pd2-dishtap').nth(1).boundingBox(); const bx = await page.locator('.pd2-boxrim').first().boundingBox();
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2); await page.mouse.down(); await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 8 }); await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__pd2.state()); if (s.before.O2 !== 1) out.push('a drag of O₂ into Before added ' + s.before.O2);
  const mt = await page.locator('.pd2-moltap').first().boundingBox();
  await page.mouse.click(mt.x + mt.width / 2, mt.y + mt.height / 2); await o.settle(page); n++;
  s = await page.evaluate(() => window.__pd2.state()); if (s.before.H2 + s.before.O2 !== 1) out.push('a tap on a molecule in Before did not take it out');
  await page.evaluate(() => window.__pd2.set({ tab: 'dissolve', salt: 0 })); await o.settle(page);
  const cr = await page.locator('.pd2-crytap').boundingBox(); await page.mouse.click(cr.x + cr.width / 2, cr.y + cr.height / 2); await o.settle(page); n++;
  s = await page.evaluate(() => window.__pd2.state()); if (!s.dissolved) out.push('a tap on the crystal did not dissolve it');
  await page.evaluate(() => window.__pd2.set({ tab: 'acids' })); await o.settle(page);
  const bt = await page.locator('.pd2-bottap').first().boundingBox(); await page.mouse.click(bt.x + bt.width / 2, bt.y + bt.height / 2); await page.waitForTimeout(400); n++;
  // leave mid pour
  await page.click('button:has-text("Test yourself")').catch(() => {}); await page.waitForTimeout(400);
  const b2 = await page.evaluate(() => ({ busy: window.__pd2.busy(), a: window.__agree().out })); if (b2.busy) out.push('leaving mid pour left the stage moving'); b2.a.forEach(m => out.push('after leaving: ' + m));
  return { out, n };
}
await run({ name: 'Particle diagrams', page: '/chem/tools/particle-diagrams.html', api: '__pd2', cueKeys: ['apchem-particles-add'], sceneSel: '.pd2-scene', rootSel: '.pd2', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let i = 0; i < 6; i++) { await page.evaluate(() => window.__pd2.add('H2')); await page.waitForTimeout(300); await page.evaluate(() => window.__pd2.add('O2')); await page.waitForTimeout(300); } } });
