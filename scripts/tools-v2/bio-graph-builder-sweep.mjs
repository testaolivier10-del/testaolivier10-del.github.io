/* Tools v2 sweep for AP® Biology Graph builder (docs/tools-v2-bio-graph-builder-brief.md), on the shared runner
   scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-graph-builder-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-graph-builder-sweep.mjs 390 --perf      frame times while every row flies in (CPU x4)
   States, on each of the three tabs: nothing plotted, three rows plotted, every row plotted, then drawn as each wrong
   kind of graph.
   Agree probe (window.__agree): the points, bars and error bars drawn are exactly the rows on the graph, each where its
   numbers put it on the scale drawn; the table ticks the same rows; the cause line counts the points drawn ("3 of 6
   plotted"), names the kind drawn, says what a wrong kind misleads, and names the trend only once every row is
   drawn; the pressed "Draw as" button is the kind drawn. */
import { run } from './bio-lean-sweep-lib.mjs';
const at = (label, go) => ({ label, go, wait: 250 });
const tab = id => `__gb.setSet('${id}'); __gb.clear();`;
const T = {
  name: 'AP Bio graph builder', page: '/bio/tools/graph-builder.html', api: '__gb', sceneSel: '.gb2 .gb2-scene', rootSel: '.gb2', cueKeys: ['apbio-graph-builder'],
  tapSel: '.gb2-rowbtn, .gb2-asbtn',
  fitNeed: 'return { "picture": document.querySelector(".gb2 .gb2-scene"), "first row": document.querySelector(".gb2-rowbtn") };',
  states: [].concat(...['catalase-temperature', 'fertilizer', 'seed-mass'].map(id => [
    at(id + '-0-empty', tab(id)),
    at(id + '-1-three', `__gb.as(__gb.ds().type); __gb.plot(0); __gb.plot(2); __gb.plot(3);`),
    at(id + '-2-all', `__gb.rest();`),
    at(id + '-3-as-line', `__gb.as('line');`),
    at(id + '-4-as-bar', `__gb.as('bar');`),
    at(id + '-5-as-dots', `__gb.as('scatter');`)
  ])).map(s => Object.assign(s, { wait: /-2-all/.test(s.label) ? 5200 : /-1-three/.test(s.label) ? 1800 : 400 })),
  quiz: [
    { hash: '#plot', check: 'function check(){ const o = []; if (!document.querySelector(".gb2p-grid svg")) o.push("no graph paper"); if (!document.querySelector(".gb2p-pick select")) o.push("no data set choice"); return o; }' },
    { hash: '#catalase-temperature', check: 'function check(){ const o = []; const s = document.querySelector(".gb2p-pick select"); if (!s || s.value !== "catalase-temperature") o.push("the old data set link did not open it"); return o; }' },
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".gb2-gt svg")) o.push("no Which graph? figure"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__gb, out = [], d = A.ds(), G = A.G(), S = A.S, L = S.landed[S.at], t = A.typeNow(), n = d.rows.length;
    const xi = d.columns.findIndex(c => c.id === d.iv), yi = d.columns.findIndex(c => c.id === d.dv), p = G.plot;
    const px = k => d.type === 'bar' ? p.x + p.w * (k + 0.5) / n : p.x + (d.rows[k][xi] - d.scale.x.min) / (d.scale.x.max - d.scale.x.min) * p.w;
    const py = v => p.y + p.h - (v - d.scale.y.min) / (d.scale.y.max - d.scale.y.min) * p.h;
    const pts = [...document.querySelectorAll('.gb2-plotg .gb2-pt')], bars = [...document.querySelectorAll('.gb2-plotg .gb2-bar')], errs = document.querySelectorAll('.gb2-plotg .gb2-err').length;
    const drawn = t === 'bar' ? bars.length : pts.length;
    if (drawn !== L.length) out.push(drawn + ' drawn for ' + L.length + ' rows on the graph');
    if (d.err && errs !== L.length) out.push(errs + ' error bars for ' + L.length + ' rows');
    const want = L.map(k => [px(k), py(d.rows[k][yi])]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const got = (t === 'bar' ? bars.map(b => [+b.getAttribute('x') + +b.getAttribute('width') / 2, Math.min(+b.getAttribute('y'), +b.getAttribute('y') + +b.getAttribute('height')) === +b.getAttribute('y') && py(0) > +b.getAttribute('y') ? +b.getAttribute('y') : +b.getAttribute('y') + +b.getAttribute('height')]) : pts.map(c => [+c.getAttribute('cx'), +c.getAttribute('cy')])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    want.forEach((w, i) => { const g = got[i]; if (!g || Math.abs(g[0] - w[0]) > 1 || Math.abs(g[1] - w[1]) > 1) out.push('row point ' + i + ' drawn at ' + (g && g.map(Math.round)) + ', its numbers put it at ' + w.map(Math.round)); });
    const ticks = document.querySelectorAll('.gb2-rowsg .gb2-tickmark').length;
    if (ticks !== L.length) out.push(ticks + ' rows ticked for ' + L.length + ' plotted');
    const cz = document.querySelector('.gb2 .tk2-cause').textContent;
    if (t === d.type) {
      if (L.length < n && !cz.includes(L.length + ' of ' + n + ' plotted')) out.push('cause line does not count the ' + L.length + ' points drawn: ' + cz);
      if (L.length === n && !(cz.includes(A.trend()) || document.querySelector('.gb2 .tk2-cause.is-take'))) out.push('every row drawn but no trend: ' + cz);
      if (L.length < n && cz.includes(A.trend())) out.push('trend named before every row is drawn');
    } else if (/ plotted/.test(cz)) out.push('a wrong kind of graph still counts rows: ' + cz);
    const pr = document.querySelector('.gb2-asbtn[aria-pressed="true"]');
    if (!pr || pr.getAttribute('data-t') !== t) out.push('the pressed Draw as button is not the kind drawn');
    return { out, n: 7 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__gb.clear(); window.__gb.rest(); }); await page.waitForTimeout(5000); }
};
run(T);
