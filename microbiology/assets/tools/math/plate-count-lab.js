/* Plate Count Lab model: MbiMath.plateCountLab (docs/tools-v2-plate-count-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/microbiology-tool-checks/plate-count-lab.mjs) and the
   test all run this code. Symbols as in the notes: colonies C, dilution d (a fraction such as 0.0001), volume plated V.

     CFU per mL = C / (d x V)                                      MbiCalc.cfu(colonies, dilution, mL)
     pooled     = sum C / sum (V_i x d_i)   over the countable plates only

   The pooled form is the weighted mean of FDA BAM Chapter 3 (D-1), N = sum C / ([(1 x n1) + (0.1 x n2)] x d), written
   so it takes any set of plates: with two 1 mL plates at 10^-2 and two at 10^-3 the denominator is 0.022 either way.

   Countable range. The course and OpenStax Microbiology 9.1 count plates with 30 to 300 colonies, and the tool uses
   that everywhere. FDA BAM Chapter 3 (the conventional plate count of foods, AOAC 966.23) uses 25 to 250 instead;
   BAM is quoted in the reference sheet, never mixed into the numbers.

   Colonies are drawn from a Poisson distribution with mean (true CFU/mL) x d x V, because the cells land on the plate
   independently. That is the whole reason for the lower end of the range, and the tool shows it: nineteen repeats in
   twenty of a mean of 4 land between 0 and 8 (none of the answer, or twice it), and of a mean of 150 between 126 and
   174, about a sixth either way. spread() is that interval, and every line on screen quotes it rather than a guess.

   Sample concentrations are drawn inside sourced ranges; every source is in the reference sheet.

     dilution(steps) -> fraction        steps: [{ take, into }], a transfer of `take` mL into `into` mL
     tubes(sample, steps) -> [{ d, conc }]            plate(r, conc, d, mL) -> colonies
     cfu(C, d, mL)   pooled(plates)   verdict(C)   spread(mean) -> the swing a repeat plate would give
     bestStep(conc, mL) -> the number of 1 in 10 steps that lands nearest the middle of the range
     SLIPS: what a bench slip does to the reported number, as an exact ratio of volumes
     sci(x) (html), sciT(x), sciSay(x), com(x), dil(k) (html), dilT(k), generate(r, type), grade(p, answer) */
(function(G){
  'use strict';
  var M = G.MbiMath, C = G.MbiCalc;
  if(!M || !C) return;

  var LO = 30, HI = 300, BAM = [25, 250];
  function ev(fn, args){ return C.evaluate({ fn: fn, args: args }); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  /* ---- the samples. Every range is sourced; the tool draws one number inside it. */
  var SAMPLES = [
    { id: 'culture', name: 'Overnight broth culture', short: 'Culture', say: 'overnight culture', lo: 8.7, hi: 9.3, unit: 'mL', look: 'cloudy',
      note: 'A broth culture of <i>E. coli</i> grown overnight stops at about 1 to 2 billion cells per mL.' },
    { id: 'milk', name: 'Raw milk', short: 'Raw milk', say: 'raw milk', lo: 4, hi: 5.3, unit: 'mL', look: 'white',
      note: 'Grade “A” raw milk from one producer may not exceed 100,000 per mL before it is mixed with other milk (FDA Pasteurized Milk Ordinance).' },
    { id: 'pond', name: 'Pond water', short: 'Pond', say: 'pond water', lo: 2.6, hi: 4.4, unit: 'mL', look: 'green',
      note: 'Surface water holds roughly a thousand to ten thousand culturable cells per mL, far fewer than live there.' },
    { id: 'soil', name: 'Soil stirred into water', short: 'Soil', say: 'soil wash', lo: 6, hi: 7.6, unit: 'g', look: 'brown',
      note: 'A gram of soil gives about a million to ten million colonies on an ordinary plate, a small part of the cells in it.' }
  ];
  function sampleById(id){ return SAMPLES.filter(function(s){ return s.id === id; })[0] || SAMPLES[0]; }

  /* ---- dilutions. A transfer of `take` mL into `into` mL of diluent is take / (take + into). */
  function stepOf(s){ return s.take / (s.take + s.into); }
  function dilution(steps){ return (steps || []).reduce(function(a, s){ return a * stepOf(s); }, 1); }
  function tubes(conc, steps){
    var d = 1, out = [];
    (steps || []).forEach(function(s){ d *= stepOf(s); out.push({ d: d, conc: conc * d, step: s }); });
    return out;
  }
  function cfu(colonies, d, mL){ return ev('cfu', [colonies, d, mL]); }
  function expect(conc, d, mL){ return conc * d * mL; }

  /* Poisson: Knuth below 60, a rounded normal above it (the error is under a colony at these means). */
  function poisson(r, mean){
    if(!(mean > 0)) return 0;
    if(mean < 60){ var L = Math.exp(-mean), k = 0, p = 1; do{ k++; p *= r(); }while(p > L && k < 4000); return k - 1; }
    return Math.max(0, Math.round(M.normal(r, mean, Math.sqrt(mean))));
  }
  function plate(r, conc, d, mL){ return poisson(r, expect(conc, d, mL)); }
  /* How much a repeat plate would move: the middle 95% of a Poisson count, as colonies. */
  function spread(mean){ var sd = Math.sqrt(Math.max(mean, 0)); return [Math.max(0, Math.round(mean - 1.96 * sd)), Math.round(mean + 1.96 * sd)]; }

  function verdict(n){ return n < LO ? 'low' : n > HI ? 'high' : 'ok'; }
  function countable(plates, range){ var lo = range ? range[0] : LO, hi = range ? range[1] : HI; return (plates || []).filter(function(p){ return p.n >= lo && p.n <= hi; }); }
  /* FDA BAM D-1 written for any set of plates: every plate's own volume and dilution carries its weight. */
  function pooled(plates, range){
    var use = countable(plates, range);
    if(!use.length) return null;
    var num = use.reduce(function(a, p){ return a + p.n; }, 0), den = use.reduce(function(a, p){ return a + p.mL * p.d; }, 0);
    return { value: num / den, sum: num, den: den, used: use.length, of: plates.length };
  }
  /* The number of 1 in 10 steps that puts the count nearest the middle of 30 to 300, on a log scale. */
  function bestStep(conc, mL){
    var want = Math.sqrt(LO * HI) / (conc * mL), k = Math.round(-Math.log10(want));
    return Math.max(0, k);
  }
  function stepsInRange(conc, mL){
    var out = [];
    for(var k = 0; k <= 9; k++){ var m = expect(conc, Math.pow(10, -k), mL); if(m >= LO && m <= HI) out.push(k); }
    return out;
  }

  /* ---- bench slips. Each is exact volume arithmetic: ratio is reported / true. */
  var SLIPS = {
    none: { id: 'none', name: 'Everything done right', ratio: function(){ return 1; }, line: 'Every transfer was 1 mL into 9 mL, and 0.1 mL went on each plate.' },
    tenth: { id: 'tenth', name: 'Took 0.1 mL instead of 1 mL for one transfer', ratio: function(){ return stepOf({ take: 0.1, into: 9 }) / stepOf({ take: 1, into: 9 }); },
      line: '0.1 mL into 9 mL is 1 in 91, not 1 in 10. That tube and every tube after it are 9.1 times thinner than the label says, so the plate has fewer colonies and the reported count comes out 9.1 times too low.' },
    bigTube: { id: 'bigTube', name: 'Used a 99 mL bottle and still wrote 10 to the minus one', ratio: function(){ return stepOf({ take: 1, into: 99 }) / stepOf({ take: 1, into: 9 }); },
      line: '1 mL into 99 mL is 1 in 100. The tube is 10 times thinner than the label says, so the reported count is 10 times too low.' },
    whole: { id: 'whole', name: 'Spread 1 mL but worked it out as 0.1 mL', ratio: function(){ return 10; },
      line: 'Ten times the volume went on, so ten times the colonies grew. Dividing by 0.1 mL instead of 1 mL reports 10 times too many.' },
    skip: { id: 'skip', name: 'Skipped a tube and kept the labels', ratio: function(){ return 10; },
      line: 'The plate came from a tube one step less dilute than its label, so it carried 10 times more cells and the reported count is 10 times too high.' }
  };
  var SLIP_IDS = ['none', 'tenth', 'bigTube', 'whole', 'skip'];

  /* ---- words */
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function parts(x){ var e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / Math.pow(10, e) * 10) / 10; if(m >= 10){ m = 1; e++; } return [m.toFixed(1), e]; }
  function sup(e){ return (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(function(d){ return SUP[+d]; }).join(''); }
  function sci(x){ if(!(x > 0)) return '0'; var p = parts(x); return p[0] + ' × 10<sup>' + p[1] + '</sup>'; }
  function sciT(x){ if(!(x > 0)) return '0'; var p = parts(x); return p[0] + ' × 10' + sup(+p[1]); }
  function sciSay(x){ if(!(x > 0)) return '0'; var p = parts(x); return p[0] + ' times 10 to the ' + p[1]; }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function num(x, d){ return String(+x.toFixed(d == null ? 1 : d)); }
  function dil(k){ return '10<sup>−' + k + '</sup>'; }           // k: the number of 1 in 10 steps
  function dilT(k){ return '10' + sup(-k); }
  function dilSay(k){ return '10 to the minus ' + k; }
  function vol(mL){ return mL === 1 ? '1 mL' : num(mL, 1) + ' mL'; }
  function steps(k){ return k + (k === 1 ? ' step' : ' steps'); }
  /* a small volume as a plain decimal, never 2.20e-4 */
  function dec(x){ var s = x.toFixed(9).replace(/0+$/, ''); return s.replace(/\.$/, ''); }

  /* ================================================================ problems */
  var TYPES = [
    { value: 'count', label: 'From one plate to the sample' },
    { value: 'pick', label: 'Which plate can you count' },
    { value: 'design', label: 'Plan the dilution series' },
    { value: 'pool', label: 'Use every countable plate' },
    { value: 'slip', label: 'A slip at the bench' }
  ];
  function base(type, level){ return { type: type, topic: 'counting-cells', practice: type === 'pick' ? '5' : '4', level: level }; }
  var MLS = [0.1, 1];

  /* a true concentration that puts a plate of `mL` neatly inside the range at k steps */
  function concFor(r, k, mL){
    var want = r.int(LO + 6, HI - 20);                 // the colonies we aim at
    return M.sig(want / (Math.pow(10, -k) * mL), 2);
  }

  /* A problem that names one of the four samples draws its concentration inside that sample's own
     sourced range, so the number the question states about raw milk or pond water is a number that
     sample really has. Then the plate volume and the number of 1 in 10 steps are the ones that land
     the plate inside the countable range: exactly one k does, so the answer to `design` is unique. */
  /* exactly one number of steps works, and it is not zero: a `design` answer of "none" is never also right */
  function fitSteps(conc, mL){ var ks = stepsInRange(conc, mL); return ks.length === 1 && ks[0] >= 1 ? ks : []; }
  function sampleRun(r){
    var guard = 0, s, conc, mL, ks;
    do{
      s = r.pick(SAMPLES);
      /* rounding to three figures can step just outside the sourced range, so put it back inside */
      conc = clamp(M.sig(Math.pow(10, s.lo + (s.hi - s.lo) * r()), 3), Math.pow(10, s.lo), Math.pow(10, s.hi));
      mL = r.pick(MLS); ks = fitSteps(conc, mL);
      if(ks.length !== 1){ mL = mL === 1 ? 0.1 : 1; ks = fitSteps(conc, mL); }
      /* the question prints the concentration to two figures, so that number has to give the same answer */
      if(ks.length === 1 && String(fitSteps(M.sig(conc, 2), mL)) !== String(ks)) ks = [];
    }while(ks.length !== 1 && guard++ < 60);
    return { s: s, conc: conc, mL: mL, k: ks.length ? ks[0] : 1 };
  }

  function genCount(r){
    var run = sampleRun(r), q = base('count', 'apply'), mL = run.mL, k = run.k, conc = run.conc;
    var n = Math.round(expect(conc, Math.pow(10, -k), mL));
    var s = run.s;
    q.sample = s.id; q.k = k; q.mL = mL; q.n = n; q.conc = conc; q.key = cfu(n, Math.pow(10, -k), mL); q.unit = 'CFU per mL';
    q.plates = [{ k: k, n: n, mL: mL }];
    q.text = 'A plate spread with ' + vol(mL) + ' from the ' + dilT(k) + ' tube grew ' + n + ' colonies. How many CFU per mL were in the ' + s.say + '?';
    q.todo = 'Divide by the dilution and by the volume you put on the plate. You can type 4.2e5 or 4.2 × 10^5.';
    q.hints = ['The sample was thinned ' + com(Math.pow(10, k)) + ' times, so the answer must be far larger than ' + n + '.',
      'CFU per mL = colonies / (dilution × mL on the plate) = ' + n + ' / (' + dilT(k) + ' × ' + num(mL, 1) + ').'];
    q.solution = ['<b>The dilution:</b> ' + steps(k) + ' of 1 in 10 is ' + dil(k) + '.',
      '<b>The volume:</b> ' + (mL === 1 ? 'a whole 1 mL of that tube went on the plate, so the volume does not change the answer.'
        : 'only ' + vol(mL) + ' of that tube went on the plate, so divide by ' + num(mL, 1) + ' as well.'),
      '<b>Work back:</b> ' + n + ' / (' + dilT(k) + ' × ' + num(mL, 1) + ') = ' + sci(q.key) + ' CFU per mL.',
      '<b>Check it forward:</b> ' + sciT(q.key) + ' thinned ' + com(Math.pow(10, k)) + ' times is ' + com(q.conc * Math.pow(10, -k)) + ' per mL, and ' + vol(mL) + ' of that holds about ' + n + ' cells.'];
    return q;
  }

  function genPick(r){
    var mL = r.pick(MLS), k0 = r.int(2, 5), conc, rows, ok, guard = 0;
    do{
      conc = concFor(r, k0 + 1, mL); rows = [];
      for(var i = 0; i < 4; i++){
        var k = k0 + i, m = expect(conc, Math.pow(10, -k), mL), n = poisson(r, m);
        rows.push({ k: k, n: n > 2000 ? null : n, mL: mL });               // null: a lawn, nothing left to count
      }
      ok = rows.filter(function(x){ return x.n != null && verdict(x.n) === 'ok'; });
    }while(ok.length !== 1 && guard++ < 60);
    var q = base('pick', 'analyze');
    q.mL = mL; q.conc = conc; q.plates = rows; q.answer = 'k' + ok[0].k;
    q.options = rows.map(function(x){
      return { id: 'k' + x.k, t: 'The ' + dilT(x.k) + ' plate', ok: x.k === ok[0].k,
        why: x.n == null ? 'That plate is a lawn: the colonies have run together, so there is nothing to count.'
          : verdict(x.n) === 'high' ? 'That plate has ' + x.n + ' colonies. Over 300 they merge and hold each other back, so the count comes out low.'
          : verdict(x.n) === 'low' ? 'That plate has only ' + x.n + ' colonies. Under 30 a few cells either way move the answer a lot.'
          : 'That plate has ' + x.n + ' colonies, inside 30 to 300.' };
    });
    q.text = 'Four plates were spread with ' + vol(mL) + ', one from each tube. Which one may you count?';
    q.todo = 'A plate is countable with 30 to 300 colonies on it.';
    q.hints = ['Too few colonies and chance decides the answer. Too many and they merge.', 'Look for the one plate with between 30 and 300 colonies.'];
    var win = ok[0];
    q.key = win ? cfu(win.n, Math.pow(10, -win.k), mL) : null;
    q.solution = rows.map(function(x){
      return '<b>' + dilT(x.k) + ':</b> ' + (x.n == null ? 'a lawn, nothing to count.' : x.n + (x.n === 1 ? ' colony, ' : ' colonies, ') + (verdict(x.n) === 'ok' ? 'inside 30 to 300.' : verdict(x.n) === 'low' ? 'under 30, too few to trust.' : 'over 300, too crowded.')); })
      .concat(win ? ['<b>So count the ' + dilT(win.k) + ' plate:</b> ' + win.n + ' / (' + dilT(win.k) + ' × ' + num(mL, 1) + ') = ' + sci(q.key) + ' CFU per mL.'] : []);
    return q;
  }

  function genDesign(r){
    var run = sampleRun(r), mL = run.mL, k = run.k, conc = run.conc, q = base('design', 'analyze'), s = run.s;
    q.sample = s.id; q.mL = mL; q.conc = conc; q.key = k; q.unit = 'steps';
    q.text = 'A ' + s.say + ' sample holds about ' + sci(conc) + ' CFU per mL. You will spread ' + vol(mL) + ' on each plate. How many steps of 1 mL into 9 mL do you need before the plate is countable?';
    q.todo = 'Count the steps, not the dilution. Aim for 30 to 300 colonies.';
    q.hints = ['Each step divides by 10. Work out how many colonies ' + vol(mL) + ' of the sample itself would give, then thin it until that lands between 30 and 300.',
      vol(mL) + ' of the sample would hold about ' + sci(conc * mL) + ' cells. Divide by 10 until you reach a number between 30 and 300.'];
    var m0 = conc * mL;
    q.solution = ['<b>Start with the plate:</b> ' + vol(mL) + ' of the sample itself holds about ' + sci(m0) + ' cells, far too many.',
      '<b>Thin it:</b> each 1 mL into 9 mL step divides that by 10.',
      '<b>Count the steps:</b> after ' + steps(k) + ' the plate holds about ' + Math.round(expect(conc, Math.pow(10, -k), mL)) + ' colonies, inside 30 to 300.',
      '<b>So plate the ' + dilT(k) + ' tube.</b> In a real lab you would plate the tubes either side of it as well, because you only guessed the starting number.'];
    return q;
  }

  function genPool(r){
    var mL = r.pick(MLS), k = r.int(2, 6), conc, rows, plates, P, guard = 0;
    do{
      conc = concFor(r, k, mL); rows = []; plates = [];
      for(var i = 0; i < 2; i++){ var kk = k + i; rows.push({ k: kk, mL: mL, a: poisson(r, expect(conc, Math.pow(10, -kk), mL)), b: poisson(r, expect(conc, Math.pow(10, -kk), mL)) }); }
      rows.forEach(function(x){ plates.push({ n: x.a, d: Math.pow(10, -x.k), mL: x.mL, k: x.k }); plates.push({ n: x.b, d: Math.pow(10, -x.k), mL: x.mL, k: x.k }); });
      P = pooled(plates);
    }while((!P || P.used < 2) && guard++ < 60);
    var q = base('pool', 'analyze');
    q.mL = mL; q.conc = conc; q.rows = rows; q.plates = plates; q.key = P ? P.value : null; q.unit = 'CFU per mL';
    var use = countable(plates);
    q.text = 'Two plates were spread with ' + vol(mL) + ' from each of two tubes. What do you report, in CFU per mL?';
    q.todo = 'Add the colonies on every countable plate, then divide by the volume each of those plates stands for.';
    q.hints = ['Leave out any plate outside 30 to 300. Do not throw away a good plate because it sits at another dilution.',
      'Add the counts you keep. Then divide by the sum of (mL on the plate × its dilution) for those same plates.'];
    q.solution = rows.map(function(x){
      var w = [x.a, x.b].map(function(n){ return n + (verdict(n) === 'ok' ? '' : verdict(n) === 'low' ? ' (under 30, left out)' : ' (over 300, left out)'); });
      return '<b>' + dilT(x.k) + ':</b> ' + w.join(' and ') + ' colonies.';
    }).concat([
      '<b>Add the plates you keep:</b> ' + use.map(function(p){ return p.n; }).join(' + ') + ' = ' + P.sum + ' colonies.',
      '<b>The volume they stand for:</b> ' + use.map(function(p){ return num(p.mL, 1) + ' × ' + dilT(p.k); }).join(' + ') + ' = ' + dec(P.den) + ' mL of the sample.',
      '<b>Divide:</b> ' + P.sum + ' / ' + dec(P.den) + ' = ' + sci(P.value) + ' CFU per mL.'
    ]);
    return q;
  }

  function genSlip(r){
    var id = r.pick(SLIP_IDS.filter(function(x){ return x !== 'none'; })), S = SLIPS[id], ratio = S.ratio();
    /* the plate that was counted is a real, countable plate; the slip is in the tube behind it */
    /* `whole` is a slip about the volume itself, so the volume the answer was worked out with is always 0.1 mL */
    var mL = id === 'whole' ? 0.1 : r.pick(MLS), k = r.int(3, 6), n = r.int(LO + 5, HI - 10);
    var q = base('slip', 'analyze'), reported = cfu(n, Math.pow(10, -k), mL);
    q.slip = id; q.mL = mL; q.k = k; q.n = n; q.ratio = ratio; q.key = reported / ratio; q.reported = reported; q.unit = 'CFU per mL';
    q.plates = [{ k: k, n: n, mL: mL }];
    var grew = ' It grew ' + n + ' colonies, and the result was reported as ' + sci(reported) + ' CFU per mL. What was really in the sample?';
    q.text = ({
      tenth: 'One transfer in this series was 0.1 mL into 9 mL instead of 1 mL into 9 mL. The plate marked ' + dilT(k) + ' was spread with ' + vol(mL) + ' from a tube after that step.' + grew,
      bigTube: 'One step of this series went into a 99 mL bottle, and the tube was still labelled as a 1 in 10 step. The plate marked ' + dilT(k) + ' was spread with ' + vol(mL) + ' from a tube after that step.' + grew,
      whole: 'A whole 1 mL was spread on the plate marked ' + dilT(k) + ', but the answer was worked out as if 0.1 mL had gone on.' + grew,
      skip: 'A tube was skipped and the labels were kept, so the plate marked ' + dilT(k) + ' really came from the tube before it. It was spread with ' + vol(mL) + '.' + grew
    })[id];
    q.todo = 'Work out what the slip did to the dilution, then correct the reported number.';
    q.hints = ['Was the tube that was plated thinner or thicker than its label says?',
      S.line];
    q.solution = ['<b>What the slip did:</b> ' + S.line,
      '<b>The number that was reported:</b> ' + n + ' / (' + dilT(k) + ' × ' + num(mL, 1) + ') = ' + sci(reported) + ' CFU per mL.',
      '<b>Correct it:</b> the report is ' + num(ratio > 1 ? ratio : 1 / ratio, 1) + ' times too ' + (ratio > 1 ? 'high' : 'low') + ', so the sample really held ' + sci(q.key) + ' CFU per mL.'];
    return q;
  }

  var GEN = { count: genCount, pick: genPick, design: genDesign, pool: genPool, slip: genSlip };
  function generate(r, type){ return GEN[GEN[type] ? type : r.pick(TYPES).value](r); }

  /* ================================================================ grading */
  function near(x, y, rel, abs){ return Math.abs(x - y) <= Math.max(Math.abs(y) * (rel || 0), abs || 0); }
  function no(t){ return { ok: false, why: [t] }; }
  var FORGOT = 'You divided by the dilution but not by the volume on the plate. Only ';
  /* answer: an option id, or { v, unit? }. blank: a nudge, not a miss. */
  function grade(p, a){
    if(p.options){ var o = p.options.filter(function(x){ return x.id === a; })[0]; return o ? { ok: o.ok, why: [o.why] } : { blank: true, why: ['Pick a plate.'] }; }
    var v = a && a.v;
    if(v == null || !isFinite(v)) return { blank: true, why: ['Type a number.'] };
    if(p.type === 'design'){
      if(near(v, p.key, 0, 0.001)) return { ok: true, why: [] };
      if(near(v, Math.pow(10, -p.key), 0.02)) return { blank: true, why: ['That is the dilution. Give the number of steps instead.'] };
      if(v > p.key) return no('Too many steps. That plate would have fewer than 30 colonies, and a few cells either way would move the answer.');
      return no('Too few steps. That plate would have more than 300 colonies, and they would run together.');
    }
    var key = p.key;
    if(near(v, key, 0.03)) return { ok: true, why: [] };
    if(p.type === 'slip' && near(v, p.reported, 0.03)) return no('That is the number that was reported. The slip means it is wrong, so correct it.');
    if(p.mL !== 1 && near(v, key * p.mL, 0.03)) return no(FORGOT + num(p.mL, 1) + ' mL went on, so divide by ' + num(p.mL, 1) + ' as well.');
    if(p.mL !== 1 && near(v, key / p.mL, 0.03)) return no('You divided by the volume the wrong way round. Less than 1 mL on the plate makes the answer larger, not smaller.');
    if(p.type !== 'pool'){
      var n = p.n != null ? p.n : null, d = p.k != null ? Math.pow(10, -p.k) : null;
      if(n != null && d != null){
        if(near(v, n * d * p.mL, 0.03)) return no('You multiplied by the dilution. The sample was thinned, so the answer has to be larger than the colony count, not smaller.');
        if(near(v, n, 0.03)) return no('That is the number of colonies on the plate. Work back through the dilution and the volume.');
        if(near(v, key * 10, 0.03) || near(v, key / 10, 0.03)) return no('You are one step out. Count the tubes again: each 1 mL into 9 mL is one factor of 10.');
      }
    } else {
      if(p.plates.some(function(x){ return near(v, cfu(x.n, x.d, x.mL), 0.03); })) return no('That uses one plate on its own. Every countable plate counts, and a plate outside 30 to 300 counts for none.');
      var all = p.plates.reduce(function(a2, x){ return a2 + x.n; }, 0), den = p.plates.reduce(function(a2, x){ return a2 + x.mL * x.d; }, 0);
      if(near(v, all / den, 0.03)) return no('You kept every plate. Leave out the ones outside 30 to 300 before you add.');
    }
    return no('Not yet. CFU per mL = colonies / (dilution × mL on the plate).');
  }

  M.register('plateCountLab', { LO: LO, HI: HI, BAM: BAM, SAMPLES: SAMPLES, SLIPS: SLIPS, SLIP_IDS: SLIP_IDS, TYPES: TYPES, MLS: MLS,
    sampleById: sampleById, stepOf: stepOf, dilution: dilution, tubes: tubes, cfu: cfu, expect: expect, poisson: poisson, plate: plate, spread: spread,
    verdict: verdict, countable: countable, pooled: pooled, bestStep: bestStep, stepsInRange: stepsInRange,
    sci: sci, sciT: sciT, sciSay: sciSay, com: com, num: num, dil: dil, dilT: dilT, dilSay: dilSay, vol: vol, clamp: clamp,
    generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
