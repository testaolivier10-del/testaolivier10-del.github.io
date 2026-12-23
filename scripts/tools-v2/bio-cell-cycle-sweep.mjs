/* Tools v2 sweep for AP® Biology Cell cycle checkpoints (docs/tools-v2-bio-cell-cycle-checkpoints-brief.md), on the
   shared runner scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-cell-cycle-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-cell-cycle-sweep.mjs 390 --perf      frame times while the dish replays after p53 breaks (CPU x4)
   States: Cyclins at 0.25, 8.5, 15, 23, 23.7 and 23.92 h; DNA damage as it opens, p53 lost at 24 and 72 h, no UV, the
   spindle poison at 24 h; Brakes at 0, 50 and 100% growth factor, Rb lost, Ras stuck on at 24 h, too much cyclin D.
   Agree probe (window.__agree): every kind of drawn cell (phase, held, damaged) is the model's count / 100 at the clock's
   hour; the gauge's numbers are the drawn cells × 100; numbers in the cause line are the drawn counts; on Cyclins the
   cyclins sitting in the drawn CDKs are the model's counts, the gates open exactly when their cyclin–CDK is full, and
   the graph's cursor sits at the cell's hour. */
import { run } from './bio-lean-sweep-lib.mjs';
const cyc = (label, t) => ({ label, go: `__cc.setTab('cyclins'); __cc.setT(${t});`, wait: 300 });
const dish = (label, tab, fn, t) => ({ label, go: `__cc.setTab('${tab}'); ${fn ? `__cc.change(${fn});` : ''} __cc.setT(${t});`, wait: 900 });
const T = {
  name: 'AP Bio cell cycle', page: '/bio/tools/cell-cycle-checkpoints.html', api: '__cc', sceneSel: '.cc2 .cc2-scene', rootSel: '.cc2:not(.cc2-find)', cueKeys: ['apbio-cell-cycle'],
  tapSel: '.cc2-tap:not([hidden]), .cc2-mend',
  fitNeed: 'return { "picture": document.querySelector(".cc2 .cc2-scene"), "Watch it": document.querySelector(".cc2 .tk2-play") };',
  states: [
    cyc('cyc-0', 0.25), cyc('cyc-1-8h', 8.5), cyc('cyc-2-15h', 15), cyc('cyc-3-23h', 23.25), cyc('cyc-4-meta', 23.7), cyc('cyc-5-split', 23.92),
    dish('dmg-0-open', 'damage', null, 72),
    dish('dmg-1-p53-24h', 'damage', 'x => { x.p53 = false; }', 24),
    dish('dmg-2-p53-72h', 'damage', null, 72),
    dish('dmg-3-noUV', 'damage', 'x => { x.p53 = true; x.dmg = 0; }', 72),
    dish('dmg-4-spindle', 'damage', 'x => { x.dmg = 0.02; x.spindle = true; }', 24),
    dish('gro-0-none', 'growth', 'x => { x.gf = 0; }', 72),
    dish('gro-1-half', 'growth', 'x => { x.gf = 0.5; }', 72),
    dish('gro-2-full', 'growth', 'x => { x.gf = 1; }', 48),
    dish('gro-3-rb', 'growth', 'x => { x.gf = 0; x.rb = true; }', 72),
    dish('gro-4-ras-24h', 'growth', 'x => { x.rb = false; x.ras = true; }', 24),
    dish('gro-5-cycd', 'growth', 'x => { x.ras = false; x.cycd = true; }', 72)
  ],
  quiz: [
    { hash: '#find', check: 'function check(){ const o = []; if (!document.querySelector(".ccf svg .cc2-c")) o.push("no mystery dish cells"); if (document.querySelectorAll(".cc2-ask input").length !== 4) o.push("not four options"); return o; }' },
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".ccp svg")) o.push("no practice figure"); return o; }' },
    // review fixes 2026-12-23, must fix 1: a time problem's figure (seed 7: a squash, 9: a DNA stain) names the phases
    // without Explore's hours, which would contradict the problem's own cycle
    ...['?seed=7#practice', '?seed=9#practice'].map(hash => ({ hash, check: 'function check(){ const o = []; const f = document.querySelector(".ccp svg"); if (!f) return ["no practice figure"]; if (f.querySelector(".cc2-hrs")) o.push("the figure prints phase hours"); [...f.querySelectorAll("text")].forEach(t => { if (/\\d\\s*h\\b|½/.test(t.textContent) && !/cycle:/.test(t.textContent)) o.push("hours on the figure: " + t.textContent); }); if (![...f.querySelectorAll(".cc2-ph")].length) o.push("no phase names"); return o; }' })),
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__cc, out = [], S = A.S, G = A.G();
    if (S.tab === 'cyclins') {
      const t = S.cyclins.t, c = A.cyc(t), d = A.V.drawn;
      const on = k => document.querySelectorAll('.cc2-cdk.is-on.is-' + k).length;
      if (on('E') !== c.nE || on('A') !== c.nA || on('B') !== c.nB) out.push('cyclins in the CDKs E' + on('E') + ' A' + on('A') + ' B' + on('B') + ', the model E' + c.nE + ' A' + c.nA + ' B' + c.nB);
      const g1 = document.querySelectorAll('.cc2-gates .cc2-gate')[0].classList.contains('is-open'), g2 = document.querySelectorAll('.cc2-gates .cc2-gate')[1].classList.contains('is-open');
      if (g1 !== (t >= 9 || c.nE >= 4)) out.push('G1 gate open ' + g1 + ' with cyclin E–CDK2 ' + c.nE);
      if (g2 !== ((t >= 23.5 && t < 24) || c.nB >= 4)) out.push('G2 gate open ' + g2 + ' with cyclin B–CDK1 ' + c.nB);
      const cur = document.querySelector('.cc2-gcur').getAttribute('d'), x = parseFloat(cur.slice(1));
      if (Math.abs(x - G.gx(t)) > 0.6) out.push('graph cursor at ' + x + ', the cell at ' + G.gx(t));
      const lab = document.querySelector('.cc2-blab').textContent;
      if (c.nB && !/B/.test(lab)) out.push('the label does not name cyclin B: ' + lab);
      return { out, n: 5 };
    }
    const want = A.drawnWant(S[S.tab].t), have = A.dish.counts();
    Object.keys(want).forEach(k => { if (want[k] !== have[k]) out.push('drawn ' + k + ' ' + have[k] + ', the model gives ' + want[k]); });
    // what is really on the page: elements by kind
    const els = {}; document.querySelectorAll('.cc2:not(.cc2-find) .cc2-cells .cc2-c').forEach(e => { const k = e.getAttribute('data-k'); if (k !== 'gone') els[k] = (els[k] || 0) + 1; });
    Object.keys(want).forEach(k => { if ((els[k] || 0) !== want[k]) out.push('elements ' + k + ' ' + (els[k] || 0) + ', want ' + want[k]); });
    let cells = 0, dam = 0, g0 = 0; Object.keys(have).forEach(k => { cells += have[k]; if (k.slice(-1) === '1') dam += have[k]; if (/^G0/.test(k)) g0 += have[k]; });
    const num = s => +String(s).replace(/,/g, '');
    const gv = k => { const e = document.querySelector('.cc2-gv[data-g="' + k + '"]'); return e ? num(e.textContent) : null; };
    if (gv('cells') !== cells * 100) out.push('gauge cells ' + gv('cells') + ' for ' + cells + ' drawn');
    if (S.tab === 'damage' && gv('dam') !== dam * 100) out.push('gauge damaged ' + gv('dam') + ' for ' + dam + ' drawn');
    if (S.tab === 'growth' && gv('g0') !== g0 * 100) out.push('gauge G0 ' + gv('g0') + ' for ' + g0 + ' drawn');
    const cz = document.querySelector('.cc2:not(.cc2-find) .tk2-cause').textContent, m = cz.match(/([\\d,]+) of ([\\d,]+) cells damaged/);
    if (m && (num(m[1]) !== dam * 100 || num(m[2]) !== cells * 100)) out.push('cause line ' + m[0] + ' against ' + dam + ' of ' + cells + ' drawn');
    const m2 = cz.match(/([\\d,]+) cells, (all cycling|still dividing)/); if (m2 && num(m2[1]) !== cells * 100) out.push('cause line ' + m2[0] + ' against ' + cells + ' drawn');
    const m3 = cz.match(/([\\d,]+) cells resting in G0/); if (m3 && num(m3[1]) !== g0 * 100) out.push('cause line ' + m3[0] + ' against ' + g0 + ' drawn');
    return { out, n: 22 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__cc.setTab('damage'); window.__cc.change(x => { x.p53 = false; }); }); await page.waitForTimeout(6500); }
};
run(T);
