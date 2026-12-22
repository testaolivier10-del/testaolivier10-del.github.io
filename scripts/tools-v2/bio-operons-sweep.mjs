/* Tools v2 sweep for AP® Biology Lac and trp operons (docs/tools-v2-bio-operons-brief.md), on the shared runner
   scripts/tools-v2/bio-lean-sweep-lib.mjs. Run one width per process:
     node scripts/tools-v2/bio-operons-sweep.mjs 390 [--shots dir]
     node scripts/tools-v2/bio-operons-sweep.mjs 390 --perf      frame times while lactose goes in (CPU x4)
   States: lac settled with no sugar; lactose in at 1, 10 and 120 minutes; glucose added; lacI⁻, lacIˢ, Oᶜ, lacZ⁻ at
   120 minutes; trp settled without tryptophan; tryptophan in at 120 minutes; trpR⁻.
   Agree probe (window.__agree): the drawn mRNA ribbons and enzymes are the counts the time course gives at the
   clock's minute (each one 10 units); the gauge bars are those drawn counts; a settled repressor sits on the operator
   exactly when the model blocks it; the cause line says "blocked" exactly when it is blocked and names the mRNA level
   the ribbons show. */
import { run } from './bio-lean-sweep-lib.mjs';
const at = (label, go, t) => ({ label, go: go + `; const O = window.__op; O.player.stop(); O.S[O.S.tab].t = ${t}; O.prog.value(${t});`, wait: 1700 });
const T = {
  name: 'AP Bio operons', page: '/bio/tools/operons.html', api: '__op', sceneSel: '.op2 .op2-scene', rootSel: '.op2:not(.op2-which)', cueKeys: ['apbio-operons'],
  tapSel: '.op2-jarbtn, .op2-genebtn, .op2-mend',
  fitNeed: 'return { "time bar": document.querySelector(".op2 .tk2-prog"), "picture": document.querySelector(".op2 .op2-scene") };',
  states: [
    at('lac-0-settled', `__op.setTab('lac')`, 120),
    at('lac-1-lactose-1min', `__op.pour('lactose')`, 1),
    at('lac-2-lactose-10min', ``, 10),
    at('lac-3-lactose-120', ``, 120),
    at('lac-4-glucose-120', `__op.pour('glucose')`, 120),
    at('lac-5-I-minus', `__op.pour('glucose'); __op.pour('lactose'); __op.breakGene('I')`, 120),
    at('lac-6-I-super', `__op.breakGene('I'); __op.pour('lactose')`, 120),
    at('lac-7-Oc', `__op.breakGene('I'); __op.breakGene('O')`, 120),
    at('lac-8-Z-minus', `__op.breakGene('O'); __op.breakGene('Z')`, 120),
    at('trp-0-settled', `__op.setTab('trp')`, 120),
    at('trp-1-trp-120', `__op.pour('trp')`, 120),
    at('trp-2-R-minus', `__op.breakGene('R')`, 120)
  ],
  quiz: [
    { hash: '#mutant', check: 'function check(){ const o = []; if (!document.querySelector(".opw svg")) o.push("no flasks"); if (document.querySelectorAll(".op2-ask input").length < 3) o.push("fewer than 3 options"); return o; }' },
    { hash: '#practice', check: 'function check(){ const o = []; if (!document.querySelector(".opp svg")) o.push("no practice figure"); return o; }' },
    { hash: '#questions', check: 'function check(){ const o = []; if (!document.querySelector(".ls-qs input, .ls-qs button")) o.push("no questions"); return o; }' }
  ],
  agreeSrc: `window.__agree = function(){
    const A = window.__op, out = [], tg = A.target(), V = A.V, d = V.drawn;
    const ribs = [...document.querySelectorAll('.op2:not(.op2-which) .op2-scene .op2-rib:not(.is-key)')].filter(e => e.style.display !== 'none' && +e.style.opacity > 0.5).length;
    const enz = [...document.querySelectorAll('.op2:not(.op2-which) .op2-scene .op2-floaters .op2-enz')].filter(e => e.style.display !== 'none' && +e.style.opacity > 0.5).length;
    if (ribs !== tg.nr) out.push('ribbons drawn ' + ribs + ', the time course gives ' + tg.nr);
    if (enz !== tg.ne) out.push('enzymes drawn ' + enz + ', the time course gives ' + tg.ne);
    const G = A.G(), bm = +document.querySelector('.op2-gbar.is-m').getAttribute('width'), be = +document.querySelector('.op2-gbar.is-e').getAttribute('width');
    if (Math.abs(bm - G.gauge.bw * ribs / 10) > 0.6) out.push('mRNA bar ' + bm + ' for ' + ribs + ' ribbons');
    if (Math.abs(be - G.gauge.bw * enz / 10) > 0.6) out.push('enzyme bar ' + be + ' for ' + enz + ' enzymes');
    const blocked = tg.k.rep === 'bound' || tg.k.rep === 'super', cz = document.querySelector('.op2:not(.op2-which) .tk2-cause').textContent;
    if (d.settledRep) {
      const rep = document.querySelector('.op2-scene .op2-rep'), o = G.seg.O, b = rep.getBBox(), m = rep.transform.baseVal.consolidate().matrix;
      const onOp = Math.abs(m.e - (o.x + o.w / 2)) < 2 && m.f > G.dnaY - 60;
      if (rep.style.display !== 'none' && onOp !== blocked) out.push('repressor on the operator: ' + onOp + ', model blocked: ' + blocked);
      if (/blocked|blocks/i.test(cz) !== blocked) out.push('cause line and the block disagree: ' + cz);
      if (/Lots of mRNA/.test(cz) && ribs < 8) out.push('"Lots of mRNA" with ' + ribs + ' ribbons');
      if (/Almost no mRNA/.test(cz) && ribs > 0) out.push('"Almost no mRNA" with ' + ribs + ' ribbons');
      if (/A little mRNA/.test(cz) && !(ribs >= 1 && ribs < 8)) out.push('"A little mRNA" with ' + ribs + ' ribbons');
    }
    return { out, n: 8 };
  };`,
  perf: async page => { await page.evaluate(() => { window.__op.pour('lactose'); }); await page.waitForTimeout(6000); }
};
run(T);
