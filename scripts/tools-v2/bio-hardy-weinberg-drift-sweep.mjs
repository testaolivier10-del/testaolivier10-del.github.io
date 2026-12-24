/* Tools v2 sweep for AP® Biology Hardy-Weinberg and the forces of evolution
   (docs/tools-v2-bio-hardy-weinberg-drift-brief.md), on the shared runner scripts/tools-v2/bio-lean-sweep-lib.mjs.
   Run one width per process:
     node scripts/tools-v2/bio-hardy-weinberg-drift-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-hardy-weinberg-drift-sweep.mjs 390 --perf      frame times while Watch it plays (CPU x4)
   States: Drift at N 20 (generation 100, 0 and 37), N 4, N 1,000, very large, the storm and the founders; Selection
   (aa 0.5, lethal aa, Aa best); Gene flow (10% migrants, none); Inbreeding (F 0.5, 0, 1).
   Agree probe (window.__agree): the beetles drawn are the generation shown (one per adult up to 50, else apportioned
   to 50; on Mating 100 in the model's shares) by genotype; the key's numbers are the model's adults (or shares); the
   generation sign and the notebook's label give island 1's p at that generation (or when it lost or fixed A); the
   cause line's "k of 10 islands lost an allele" is the count of lines ended by that generation; the bars on Mating
   are the drawn shares; the rings are round(nF) beetles, all homozygous, and no pairs are drawn (review 2026-12-22). */
import { run } from './bio-lean-sweep-lib.mjs';
const S = (label, go) => ({ label, go: go + '; __hd.player.stop();', wait: 450 });
const T = {
  name: 'AP Bio Hardy-Weinberg drift', page: '/bio/tools/hardy-weinberg-drift.html', api: '__hd', sceneSel: '.hd2:not(.hd2-guess) .hd2-scene', rootSel: '.hd2:not(.hd2-guess)', cueKeys: ['apbio-hwd'],
  tapSel: '.hd2-chip',
  fitNeed: 'return { "picture": document.querySelector(".hd2 .hd2-scene") };',
  states: [
    S('drift-0-n20', `__hd.setTab('drift'); __hd.setC({ N: 20, event: null })`),
    S('drift-1-gen0', `__hd.setGen(0)`),
    S('drift-2-gen37', `__hd.setGen(37)`),
    S('drift-3-n4', `__hd.setC({ N: 4 })`),
    S('drift-4-n1000', `__hd.setC({ N: 1000 })`),
    S('drift-5-large', `__hd.setC({ N: 0 })`),
    S('drift-6-storm', `__hd.setC({ N: 200, event: { gen: 30, size: 5, len: 2 } }); __hd.setGen(31)`),
    S('drift-7-founders', `__hd.setC({ N: 200, event: { gen: 30, size: 5, len: 1 } }); __hd.setGen(30)`),
    S('sel-0-aa-half', `__hd.setTab('sel')`),
    S('sel-1-lethal', `__hd.setC({ w: [1, 1, 0], p0: 0.5 })`),
    S('sel-2-het', `__hd.setC({ w: [0.8, 1, 0.6], p0: 0.1 }); __hd.setGen(60)`),
    S('flow-0-ten', `__hd.setTab('flow')`),
    S('flow-1-none', `__hd.setC({ m: 0 })`),
    S('mate-0-half', `__hd.setTab('mate')`),
    S('mate-1-none', `__hd.setC({ F: 0 })`),
    S('mate-2-all', `__hd.setC({ F: 1, p0: 0.3 })`)
  ],
  quiz: [
    { hash: '#guess', check: 'function check(){ const o = []; if (!document.querySelector(".hd2-gfig svg")) o.push("no Guess N graph"); if (document.querySelectorAll(".hd2-ask input").length !== 4) o.push("not 4 choices"); if (!document.querySelector(".hd2-lostq input")) o.push("no lost-an-allele question"); return o; }' },
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".hd2-pfig svg")) o.push("no practice figure"); return o; }' },
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__hd, out = [], tab = A.S.tab, ts = A.S[tab], t = tab === 'mate' ? 0 : ts.t, r = A.run(), tt = Math.min(t, r.c.gens), r0 = r.reps[0];
    const gc = A.genCounts(t), dc = A.drawnCounts();
    if (String(dc.gen) !== String(t)) out.push('the beetles drawn are generation ' + dc.gen + ', the time bar says ' + t);
    if (dc.counts.join() !== gc.drawn.join()) out.push('beetles drawn ' + dc.counts + ', the model gives ' + gc.drawn);
    const keys = [...document.querySelectorAll('.hd2-keyt')].map(e => e.textContent);
    const F2 = v => window.ApBioMath.fixed(v, 2);
    if (gc.real) gc.real.forEach((v, k) => { if (!keys[k] || !keys[k].endsWith(' ' + v)) out.push('key ' + keys[k] + ' for ' + v + ' adults'); });
    if (tab !== 'mate') {
      const sg = [...document.querySelectorAll('.hd2-sign.is-gen text')].map(e => e.textContent)[0] || '';
      if (sg !== 'Gen ' + t + ' · p ' + F2(r0.p[tt])) out.push('generation sign "' + sg + '" for generation ' + t + ', p ' + F2(r0.p[tt]));
      const pl = (document.querySelector('.hd2-plab') || {}).textContent || '';
      const end = r0.end != null && r0.end <= tt ? (r0.p[r0.end] === 1 ? 'A fixed at ' : 'A lost at ') + r0.end : 'p ' + F2(r0.p[tt]);
      if (pl !== end) out.push('notebook label "' + pl + '" for ' + end);
      const cz = document.querySelector('.hd2:not(.hd2-guess) .tk2-cause').textContent, m = /(\\d+) of 10 islands lost/.exec(cz);
      if (m && +m[1] !== A.lostBy(tt)) out.push('cause line says ' + m[1] + ' islands lost an allele, the lines drawn show ' + A.lostBy(tt));
      const lines = document.querySelectorAll('.hd2-book .hd2-rep').length + document.querySelectorAll('.hd2-book .hd2-p').length;
      if (lines !== r.reps.length) out.push(lines + ' lines for ' + r.reps.length + ' islands');
    } else {
      const bars = [...document.querySelectorAll('.hd2-gbar')].map(b => +b.getAttribute('height')), P0 = A.G().plot;
      gc.share.forEach((f, k) => { if (Math.abs(bars[k] - P0.h * f) > 0.6) out.push('bar ' + k + ' height ' + bars[k] + ' for share ' + f); });
      const cz = document.querySelector('.hd2:not(.hd2-guess) .tk2-cause').textContent;
      if (!cz.includes('p stays ' + F2(ts.c.p0))) out.push('cause line does not keep p: ' + cz);
      if (/matings/.test(cz)) out.push('cause line calls F a share of matings: ' + cz);
      if (ts.c.F === 0 && /not \d/.test(cz)) out.push('cause line compares with itself at F 0: ' + cz);
      // review 2026-12-22: the rings are the beetles whose two copies are identical by descent, round(nF) of them, all homozygous
      const rings = document.querySelectorAll('.hd2-rels .hd2-relring').length, nb = dc.counts[0] + dc.counts[1] + dc.counts[2];
      if (rings !== Math.round(nb * ts.c.F)) out.push(rings + ' rings for F ' + ts.c.F + ' of ' + nb + ' beetles');
      if (document.querySelectorAll('.hd2-rels line').length) out.push('related pairs are drawn: F is not a share of matings');
    }
    return { out, n: 8 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__hd.setGen(0); window.__hd.player.start(); }); await page.waitForTimeout(6000); }
};
run(T);
