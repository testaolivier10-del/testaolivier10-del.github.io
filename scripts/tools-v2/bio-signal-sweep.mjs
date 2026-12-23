/* Tools v2 sweep for AP® Biology Signal transduction and amplification
   (docs/tools-v2-bio-signal-transduction-amplification-brief.md), on the shared runner
   scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-signal-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-signal-sweep.mjs 390 --perf      frame times while 50 nM epinephrine plays (CPU x4)
   States: Amplify at 10 nM (300 s), at 3 and 8 s, at 0, 1, 100 and 200 nM; Switch off before the washout, 5, 30 and
   150 s after it, the G protein locked on and off, the phosphodiesterase and PKA inhibitors, the antagonist.
   Agree probe (window.__agree): every row's lit molecules are the model's count at the clock's second over the row's
   scale; every count on the picture is that count (three significant figures); the glucose travelling out is the
   glucose row's drawn number; the × between rows is the ratio of the counts shown; the numbers in the cause line are
   the counts shown. */
import { run } from './bio-lean-sweep-lib.mjs';
const amp = (label, L, t) => ({ label, go: `__sg.setTab('amplify'); __sg.setL(${L}); __sg.setT(${t});`, wait: 700 });
const off = (label, fn, washed, t) => ({ label, go: `__sg.setTab('off'); __sg.block(${fn}); __sg.wash(${washed}); __sg.setT(${t});`, wait: 700 });
const T = {
  name: 'AP Bio signal transduction', page: '/bio/tools/signal-transduction-amplification.html', api: '__sg', sceneSel: '.sg2 .sg2-scene', rootSel: '.sg2', cueKeys: ['apbio-signal'],
  tapSel: '.sg2-tap:not([hidden]), .sg2-mend:not([hidden])',
  fitNeed: 'return { "time bar": document.querySelector(".sg2 .tk2-prog"), "picture": document.querySelector(".sg2 .sg2-scene") };',
  states: [
    amp('amp-0-10nM', 10, 300), amp('amp-1-3s', 10, 3), amp('amp-2-8s', 10, 8), amp('amp-3-0nM', 0, 300), amp('amp-4-1nM', 1, 300), amp('amp-5-100nM', 100, 300), amp('amp-6-200nM', 200, 60),
    off('off-0-before', 'x => { x.antagonist = false; x.gprotein = "normal"; x.pde = false; x.pka = false; }', false, 120),
    off('off-1-5s', 'x => {}', true, 125), off('off-2-30s', 'x => {}', true, 150), off('off-3-150s', 'x => {}', true, 270),
    off('off-4-gon', 'x => { x.gprotein = "on"; }', true, 200), off('off-5-goff', 'x => { x.gprotein = "off"; }', true, 100),
    off('off-6-pde', 'x => { x.gprotein = "normal"; x.pde = true; }', true, 200), off('off-7-pka', 'x => { x.pde = false; x.pka = true; }', false, 120),
    off('off-8-antagonist', 'x => { x.pka = false; x.antagonist = true; }', false, 120)
  ],
  quiz: [
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".sgp svg")) o.push("no practice figure"); return o; }' },
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__sg, out = [], d = A.V.drawn; if (!d) return { out: ['nothing drawn'], n: 1 };
    const o = A.at(A.S[A.S.tab].t), want = A.drawnOf(o), fmt = window.ApBioMath.signal.fmt, num = s => +String(s).replace(/[^0-9.]/g, '');
    const lit = sel => document.querySelectorAll('.sg2 .sg2-scene ' + sel + '.is-on').length;
    const have = { R: lit('.sg2-rec'), AC: lit('.sg2-ac'), G: lit('.sg2-m.is-G'), cAMP: lit('.sg2-m.is-cAMP'), PKA: lit('.sg2-m.is-PKA'), PhK: lit('.sg2-m.is-PhK'), GP: lit('.sg2-m.is-GP') };
    Object.keys(have).forEach(k => { if (have[k] !== want[k]) out.push(k + ' lit ' + have[k] + ', the model gives ' + want[k]); });
    const glu = [...document.querySelectorAll('.sg2 .sg2-glucose')].filter(e => +e.style.opacity > 0.5).length;
    if (glu !== want.rate) out.push('glucose drawn ' + glu + ', want ' + want.rate);
    ['R', 'AC', 'G', 'cAMP', 'PKA', 'PhK', 'GP', 'rate'].forEach(k => { const e = document.querySelector('.sg2 [data-count="' + k + '"]'); if (e && num(e.textContent) !== num(fmt(o[k]))) out.push('count ' + k + ' says ' + e.textContent + ', the model ' + fmt(o[k])); });
    const cz = document.querySelector('.sg2 .tk2-cause').textContent;
    const m1 = cz.match(/([\\d,]+) receptors bound/); if (m1 && num(m1[1]) !== num(fmt(o.R))) out.push('cause line ' + m1[0]);
    const m2 = cz.match(/([\\d,]+) cAMP/); if (m2 && num(m2[1]) !== num(fmt(o.cAMP))) out.push('cause line ' + m2[0]);
    const m3 = cz.match(/([\\d,]+) glucose a second/); if (m3 && num(m3[1]) !== num(fmt(o.rate))) out.push('cause line ' + m3[0]);
    document.querySelectorAll('.sg2 [data-chip]').forEach(e => { const t = e.textContent; if (!t) return; const k = e.getAttribute('data-chip'), up = { G: 'R', cAMP: 'AC', PhK: 'PKA', GP: 'PhK', rate: 'GP' }[k], r = o[k] / o[up], shown = num(t); if (Math.abs(shown - r) / r > 0.06) out.push('chip ' + k + ' ' + t + ' for a ratio of ' + r.toFixed(2)); });
    return { out, n: 18 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__sg.setTab('amplify'); window.__sg.setL(50); window.__sg.player.start(); }); await page.waitForTimeout(6000); }
};
run(T);
