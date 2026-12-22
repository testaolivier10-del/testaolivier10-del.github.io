/* Tools v2 sweep for AP® Biology Meiosis and nondisjunction (docs/tools-v2-bio-meiosis-nondisjunction-brief.md), on the
   shared runner scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-meiosis-sweep.mjs 390 [--shots dir]      layout, light and dark
     node scripts/tools-v2/bio-meiosis-sweep.mjs 390 --perf             frame times of a tap and its replay (CPU x4)
   States: tab 1 at every stage with no error (G1 to the gametes), the long pair stuck at anaphase I and at the
   gametes; tab 2 with the short chromosome's sisters stuck at metaphase II, anaphase II and the gametes.
   Agree probe (window.__agree): every gamete sign counts the chromatids drawn inside that gamete and names n, n + 1
   or n − 1 for it; the drawn counts equal ApBioMath.meiosis for the setting; every chromatid drawn is inside a cell
   (the union of the drawn ellipses); the cause line names a result only once the gametes are drawn, and the result
   it names is the drawn one; the "stuck" word shows only with a clamp. */
import { run } from './bio-lean-sweep-lib.mjs';
const st = (label, go) => ({ label, go: go + '; window.__mei.words();', wait: 250 });
const T = {
  name: 'AP Bio meiosis', page: '/bio/tools/meiosis-nondisjunction.html', api: '__mei', sceneSel: '.mei2 .mei2-scene', rootSel: '.mei2:not(.mei2-make)', cueKeys: ['apbio-meiosis-nondisjunction'],
  tapSel: '.mei2-flip',
  fitNeed: 'return { "time bar": document.querySelector(".mei2 .tk2-prog"), "picture": document.querySelector(".mei2 .mei2-scene") };',
  states: [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(t => st('1-' + t + '-normal', `__mei.setTab('I'); __mei.S.set.I = null; __mei.sc.set({ stuckI: null, stuckII: null }); __mei.sc.t(${t}); __mei.S.t.I = ${t};`)),
    st('1-4-stuck', `__mei.S.set.I = 0; __mei.sc.set({ stuckI: 0, stuckII: null }); __mei.sc.t(4); __mei.S.t.I = 4;`),
    st('1-8-stuck', `__mei.sc.t(8); __mei.S.t.I = 8;`),
    st('2-6-stuck', `__mei.setTab('II'); __mei.S.set.II = { cell: 1, pair: 2 }; __mei.sc.set({ stuckI: null, stuckII: { cell: 1, pair: 2 } }); __mei.sc.t(6); __mei.S.t.II = 6;`),
    st('2-7-stuck', `__mei.sc.t(7); __mei.S.t.II = 7;`),
    st('2-8-stuck', `__mei.sc.t(8); __mei.S.t.II = 8;`)
  ],
  quiz: [
    { hash: '#make', check: 'function check(){ const o = []; if (!document.querySelector(".mei2-dock .mei2-tsvg")) o.push("no target gamete"); if (!document.querySelector(".mei2-make .mei2-scene svg .mei2-ct")) o.push("no cell in Make this gamete"); return o; }' },
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".mp svg")) o.push("no practice figure"); return o; }' },
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__mei, sc = A.sc, out = [], d = sc.drawn(), G = sc.geo(), st = sc.state(), k = st.k, t = sc.t();
    const signs = [...document.querySelectorAll('.mei2:not(.mei2-make) .mei2-sign')].filter(s => s.style.display !== 'none' && +s.style.opacity > 0.5);
    // the cells drawn: membrane fills
    const cells = [...document.querySelectorAll('.mei2:not(.mei2-make) .mei2-cyto')].filter(e => e.style.display !== 'none').map(e => ({ cx: +e.getAttribute('cx'), cy: +e.getAttribute('cy'), rx: +e.getAttribute('rx'), ry: +e.getAttribute('ry') }));
    d.forEach((q, c) => { if (q.op < 0.5) return; if (!cells.some(e => ((q.x - e.cx) / e.rx) ** 2 + ((q.y - e.cy) / e.ry) ** 2 <= 1.0001)) out.push('chromatid ' + c + ' drawn outside every cell'); });
    if (t >= 7.99) {
      const r = window.ApBioMath.meiosis.simulate({ pairs: k, orient: st.orient, nd: st.stuckI != null ? 'I' : st.stuckII ? 'II' : 'none', ndPair: st.stuckI != null ? st.stuckI : st.stuckII ? st.stuckII.pair : 0, ndCell: st.stuckII ? st.stuckII.cell : 0 });
      const gam = cells.slice(0, 4);
      if (signs.length !== 4) out.push('signs shown: ' + signs.length);
      signs.forEach((s, g) => {
        const e = gam[g], n = d.filter(q => q.op > 0.5 && ((q.x - e.cx) / e.rx) ** 2 + ((q.y - e.cy) / e.ry) ** 2 <= 1).length;
        const want = n - k === 0 ? 'n' : n - k > 0 ? 'n + ' + (n - k) : 'n \\u2212 ' + (k - n);
        const t1 = s.querySelector('.mei2-s1').textContent, t2 = s.querySelector('.mei2-s2').textContent;
        if (t1 !== want) out.push('gamete ' + (g + 1) + ' sign says ' + t1 + ', drawn ' + n + ' chromatids');
        if (!t2.startsWith(n + ' chromosome')) out.push('gamete ' + (g + 1) + ' count says ' + t2 + ', drawn ' + n);
      });
      const dr = sc.counts().slice().sort().join(','), md = r.gametes.map(x => x.n).sort().join(',');
      if (dr !== md) out.push('drawn gamete counts ' + dr + ', model ' + md);
    } else if (signs.length) out.push('a gamete sign shows before the gametes');
    const cz = document.querySelector('.mei2:not(.mei2-make) .tk2-cause').textContent;
    if (t < 7.85 && /gametes? n|n \\+ 1|n \\u2212 1/.test(cz) && !/stays together|stay together/.test(cz.replace(/n \\+ 1|n \\u2212 1/g, ''))) out.push('the cause line names a result before the gametes: ' + cz);
    if (t < 7.85 && /\\d gametes?/.test(cz)) out.push('result words before the gametes: ' + cz);
    if (t >= 7.85 && !/n/.test(cz)) out.push('no result at the gametes: ' + cz);
    const word = document.querySelector('.mei2:not(.mei2-make) .mei2-clampt'), clamp = document.querySelector('.mei2:not(.mei2-make) .mei2-clamp');
    if ((word.style.display !== 'none') !== (clamp.style.display !== 'none')) out.push('the stuck word and the clamp disagree');
    return { out, n: 6 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__mei.tap(2, 'tap'); }); await page.waitForTimeout(4200); }
};
run(T);
