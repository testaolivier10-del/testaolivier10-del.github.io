/* Tools v2 sweep for AP® Chemistry Periodic trends and PES (docs/tools-v2-periodic-trends-brief.md), on the lean
   group's runner (chem-lean-sweep-lib.mjs).
     node scripts/tools-v2/chem-periodic-trends-sweep.mjs [widths] [--shots dir] [--height H]
   Tool checks at every state (one atom, a period pair, a group pair, a diagonal pair, noble gases, an ionization dip
   with its electron ringed, ions, each trend; the Spectrum tab with an element, a lit peak, a change of element): each
   drawn atom's cloud radius is its data radius times the one scale (the ion's for an ion), it is the largest thing in
   its slot and inside the stage; its labels name it and give the chosen trend's value; the table rings exactly the
   drawn elements; the cause line names the drawn pair and both values; on Spectrum every peak sits at its binding
   energy on the log axis with its height in electrons, and the lit peak's electrons are lit in the atom. After the
   states: a real tap on a table cell draws that element, a real tap on the ion button turns it into its ion, and a
   real tap on a peak lights it. */
import { run } from './chem-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__pt2, s = X.state(), G = X.G(), out = [];
  const sel = [...document.querySelectorAll('.pt2-cell.is-sel')].map(c => +c.getAttribute('data-z')).sort((a, b) => a - b);
  const want = s.sel.slice().sort((a, b) => a - b);
  if (JSON.stringify(sel) !== JSON.stringify(want)) out.push('table rings ' + sel + ', selected ' + want);
  const cz = document.querySelector('.pt2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'trends') {
    const d = X.drawn();
    if (d.length !== s.sel.length) out.push('drawn ' + d.length + ' atoms for ' + s.sel.length);
    d.forEach((a, i) => {
      const g = document.querySelector('.pt2-atom[data-key="' + a.key + '"]'); if (!g) { out.push('atom ' + a.key + ' not drawn'); return; }
      const r = +g.querySelector('.pt2-cloud').getAttribute('r'), want = X.rOf(a.z, a.ion) * G.k;
      if (Math.abs(r - want) > 0.15) out.push('atom ' + a.z + ' radius ' + r + ' vs data ' + want.toFixed(1));
      const el = X.el(a.z), ion = a.ion ? X.ionOf(a.z) : null;
      const an = g.querySelector('.pt2-an').textContent, av = g.querySelector('.pt2-av').textContent;
      if (!an.includes(ion ? ion.s : el.s)) out.push('label ' + an + ' for ' + (ion ? ion.s : el.s));
      const vt = X.valText(a.z, a.ion, s.key) || (s.key === 'r' ? '' : 'no value'); if (av !== vt) out.push('value label ' + av + ' vs ' + vt);
      if (!cz.includes(ion ? ion.s : el.s)) out.push('cause line misses ' + (ion ? ion.s : el.s) + ': ' + cz);
      const box = g.querySelector('.pt2-cloud').getBoundingClientRect(), sc = document.querySelector('.pt2-scene').getBoundingClientRect();
      if (box.left < sc.left - 0.5 || box.right > sc.right + 0.5 || box.top < sc.top - 0.5) out.push('atom ' + a.z + ' clipped');
    });
    if (d.length === 2) { const v = d.map(a => X.valText(a.z, a.ion, s.key)); if (/\d/.test(v[0]) && /\d/.test(v[1]) && !(cz.includes(v[1]) && cz.includes(v[0].replace(/ .*/, '')))) out.push('cause line misses the value ' + v[1] + ': ' + cz); }
    // the ring on a dip's electron, only for a dip pair on ionization energy
    const mk = document.querySelectorAll('.pt2-markring').length, ss = s.sel.slice().sort((a, b) => a - b).join('-');
    const dip = s.key === 'ie' && s.sel.length === 2 && ['4-5', '12-13', '20-31', '7-8', '15-16', '33-34'].includes(ss) && !Object.values(s.ion).some(Boolean);
    if (dip !== (mk === 1)) out.push('dip ring ' + mk + ' for ' + ss + ' on ' + s.key);
  } else {
    const e = X.el(s.sel[s.sel.length - 1]), peaks = [...document.querySelectorAll('.pt2-peak')];
    if (peaks.length !== e.pes.length) out.push(peaks.length + ' peaks for ' + e.pes.length + ' subshells');
    const lo = Math.log10(0.3), hi = Math.log10(2000);
    e.pes.forEach((p, i) => { const pk = peaks[i]; if (!pk) return; const d = pk.getAttribute('d'), m = /C[\\d.\\-]+ [\\d.\\-]+ [\\d.\\-]+ [\\d.\\-]+ ([\\d.\\-]+) ([\\d.\\-]+)/.exec(d); const x = G.px0 + (hi - Math.log10(p[1])) / (hi - lo) * (G.px1 - G.px0), y = G.py1 - p[2] / 11.5 * (G.py1 - G.py0); if (!m || Math.abs(+m[1] - x) > 0.2 || Math.abs(+m[2] - y) > 0.2) out.push(p[0] + ' peak not at ' + p[1] + ' MJ/mol, ' + p[2]); });
    if (s.peak) { const lit = document.querySelectorAll('.pt2-satom .pt2-e.is-lit').length, n = e.pes.find(p => p[0] === s.peak)[2]; if (lit !== n) out.push(lit + ' electrons lit for the ' + s.peak + ' peak of ' + n); if (!cz.includes(s.peak)) out.push('cause line misses ' + s.peak); }
    else if (!cz.includes(e.s)) out.push('cause line misses ' + e.s + ': ' + cz);
  }
  return { out, n: 8 };
};`;
const T = (o, label) => ({ label, go: `window.__pt2.set(${JSON.stringify(o)});` });
const states = [
  T({ tab: 'trends', key: 'r', sel: [11] }, 'r-na'), T({ key: 'r', sel: [11, 17] }, 'r-na-cl'), T({ key: 'r', sel: [3, 19] }, 'r-li-k'), T({ key: 'r', sel: [9, 19] }, 'r-f-k'),
  T({ key: 'r', sel: [2, 10] }, 'r-he-ne'), T({ key: 'r', sel: [17, 35], ion: { 17: true } }, 'r-clion-br'), T({ key: 'r', sel: [11, 12], ion: { 11: true, 12: true } }, 'r-ions'),
  T({ key: 'ie', sel: [7, 8] }, 'ie-n-o'), T({ key: 'ie', sel: [4, 5] }, 'ie-be-b'), T({ key: 'ie', sel: [33, 34] }, 'ie-as-se'), T({ key: 'ie', sel: [11, 19] }, 'ie-na-k'), T({ key: 'ie', sel: [1, 2] }, 'ie-h-he'),
  T({ key: 'en', sel: [8, 16] }, 'en-o-s'), T({ key: 'en', sel: [36, 9] }, 'en-kr-f'),
  T({ tab: 'spectrum', sel: [11] }, 'spec-na'), T({ tab: 'spectrum', sel: [36], peak: '3d' }, 'spec-kr-3d'), T({ tab: 'spectrum', sel: [12], prev: 11 }, 'spec-na-mg'), T({ tab: 'spectrum', sel: [1], peak: '1s' }, 'spec-h'),
  T({ tab: 'spectrum', sel: [31], peak: '4p' }, 'spec-ga-4p'), T({ tab: 'trends', key: 'r', sel: [11] }, 'back-trends')
];
const fitNeed = `return { 'table': document.querySelector('.pt2-table'), 'atom': document.querySelector('.pt2-atom .pt2-cloud'), 'ion button': document.querySelector('.pt2-iontap') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__pt2.set({ tab: 'trends', key: 'r', sel: [11] })); await page.waitForTimeout(200);
  const cell = await page.locator('.pt2-celltap[data-z="17"]').boundingBox();
  await page.mouse.click(cell.x + cell.width / 2, cell.y + cell.height / 2); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__pt2.state()); if (JSON.stringify(s.sel) !== '[11,17]') out.push('a tap on Cl drew ' + JSON.stringify(s.sel));
  const ion = await page.locator('.pt2-iontap').nth(1).boundingBox();
  await page.mouse.click(ion.x + ion.width / 2, ion.y + ion.height / 2); await o.settle(page); await page.waitForTimeout(500); n++;
  s = await page.evaluate(() => window.__pt2.state()); if (!s.ion[17]) out.push('the ion button did not make Cl⁻');
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the ion tap: ' + m));
  await page.click('.pt2 .tk2-tab:nth-child(2)'); await page.waitForTimeout(300);
  const pk = await page.locator('.pt2-peaktap').last().boundingBox();
  await page.mouse.click(pk.x + pk.width / 2, pk.y + pk.height / 2); await page.waitForTimeout(300); n++;
  s = await page.evaluate(() => window.__pt2.state()); if (!s.peak) out.push('a tap on a peak lit nothing');
  const ag2 = await page.evaluate(() => window.__agree()); ag2.out.forEach(m => out.push('after the peak tap: ' + m));
  return { out, n };
}
await run({ name: 'Periodic trends', page: '/chem/tools/periodic-trends-pes.html', api: '__pt2', cueKeys: ['apchem-trends-tap'], sceneSel: '.pt2-scene', rootSel: '.pt2', agreeSrc, states, fitNeed, after, perf: async page => { for (const z of [3, 19, 9, 11, 17, 36, 1, 55]) { await page.evaluate(z => window.__pt2.pick(z), z).catch(() => {}); await page.waitForTimeout(250); } } });
