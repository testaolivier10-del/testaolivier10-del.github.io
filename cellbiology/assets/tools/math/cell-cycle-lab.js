/* Cell Cycle Lab model: CelMath.cellCycleLab (docs/tools-v2-cell-cycle-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions,
   no DOM: the page, the validator (scripts/lib/cellbiology-tool-checks/cell-cycle-lab.mjs) and the test run this code.

   One human cell that divides once a day (Chapter 15: G1 11 h, S 8 h, G2 4 h, M 1 h). Cyclin B is made from late S on. Pairs of
   cyclin B and CDK1 are blocked by Wee1 and freed by Cdc25, and active CDK1 turns Cdc25 up and Wee1 down, so the kinase jumps
   when cyclin reaches 100% of its usual peak. Three gates: whole DNA (G1), CDK1 switched on (G2), all attached (M).

   A set-up is { brk, loose, off: { p53, Wee1, Cdc25, APC, cyc }, syn }: broken DNA, one chromosome held loose, broken parts
   (cyc: cyclin B that cannot be destroyed), syn false: no cyclin is made.

     birth(size), step(s, set, dt)   the cell; dt is seconds on screen (RATE: hours a second, by phase)
     stop(s, set)     why it is held now: 'dna1' | 'dna2' | 'cdc25' | 'syn' | 'loose' | 'apc' | 'cyc' | null
     run(set, from)   to the end: { end: 'G1' | 'G2' | 'meta' | 'late' | 'ok', s, early, why, hours }
     chain(s, set)    why, now: [{ t, role }]; walk(set) the gates one by one, in words
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CelMath;
  if(!M) return;
  var HOURS = { G1: 11, S: 8, G2: 4, M: 1 }, RATE = { G1: 2.1, S: 1.8, G2: 1.05, M: 0.09 }, DT = 0.04;
  // round the ring, in degrees from the top: interphase to scale, mitosis drawn larger
  var DEG = { S: 112, G2: 194, M: 235, ana: 318, end: 360 };
  var PEAK = 125, DEG_C = Math.log(5) / 5.7, FROM = 6.3; // cyclin B: made from 6.3 h into S; 100% at the end of G2
  var FAST = 60, IN = 50; // the switch, per hour; the activity at which mitosis starts
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function hill(x, k, n){ var a = Math.pow(Math.max(0, x), n); return a / (Math.pow(k, n) + a); }
  function cdc25(A){ return 0.04 + hill(A, 15, 4); }
  function wee1(A){ return 0.04 + 1 - hill(A, 15, 4); }
  var PARTS = [
    { id: 'p53', name: 'p53', lost: 'no working p53', role: 'p53' }, { id: 'Wee1', name: 'Wee1', lost: 'no working Wee1', role: 'wee' },
    { id: 'Cdc25', name: 'Cdc25', lost: 'no working Cdc25', role: 'cdc' }, { id: 'APC', name: 'APC/C', lost: 'an APC/C that does not work', role: 'apc' },
    { id: 'cyc', name: 'Cyclin B', lost: 'a cyclin B that cannot be destroyed', role: 'cyc' }];
  function set0(){ return { brk: false, loose: false, syn: true, off: { p53: false, Wee1: false, Cdc25: false, APC: false, cyc: false } }; }
  function copy(q, more){ var o = { brk: !!q.brk, loose: !!q.loose, syn: q.syn !== false, off: {} }, k; PARTS.forEach(function(p){ o.off[p.id] = !!(q.off && q.off[p.id]); }); if(more) for(k in more) if(k === 'off') for(var j in more.off) o.off[j] = more.off[j]; else o[k] = more[k]; return o; }
  function birth(size){ return { ph: 'G1', h: 0, w: 0, m: 0, C: 0, y: 0, A: 0, p53: 0.1, c25: 0.04, w1: 1, apc: 0, sec: 1, sep: 0, out: 0, att: 0, rep: 0, size: size || 1, deg: 0, d0: 0, t: 0, held: 0 }; }
  function wound(s, q){ return q.brk && s.ph !== 'M'; } // the damage signal is silent once mitosis is under way
  function stop(s, q){
    if(s.ph === 'G1') return q.brk && !q.off.p53 && s.w >= HOURS.G1 ? 'dna1' : null;
    if(s.ph === 'G2'){ if(s.w < HOURS.G2 + 0.3 || s.A >= IN) return null; if(q.syn === false && s.C < 99) return 'syn'; if(q.off.Wee1) return null; return q.brk ? 'dna2' : q.off.Cdc25 ? 'cdc25' : null; }
    if(s.ph === 'M'){ if(s.sep === 0 && s.m >= 0.45){ if(q.loose || s.att < 1) return 'loose'; if(q.off.APC) return 'apc'; } if(s.sep >= 1 && s.A > 15 && (q.off.cyc || q.off.APC)) return q.off.cyc ? 'cyc' : 'apc'; }
    return null;
  }
  function next(s){ var o = {}; for(var k in s) o[k] = s[k]; return o; }
  function step(s0, q, dt){
    var s = next(s0), d = dt * RATE[s.ph], n = 6, e = d / n, i; s.t += dt;
    if(s.out >= 1) return s;
    var dna = wound(s, q); s.p53 = q.off.p53 ? 0 : s.p53 + clamp((q.brk ? 1 : 0.1) - s.p53, -0.9 * d, 0.45 * d);
    for(i = 0; i < n; i++){ // cyclin B and the switch
      var made = q.syn !== false && (s.ph === 'S' && s.w >= FROM || s.ph === 'G2' || s.ph === 'M' && s.apc < 0.05) ? PEAK * DEG_C : 0;
      var kill = s.apc > 0 ? (q.off.cyc ? 0 : 14 * s.apc) : 0, C1 = Math.max(0, s.C + e * (made - (made ? DEG_C * s.C : 0) - kill * s.C));
      var f = q.off.Cdc25 || dna ? 0 : FAST * cdc25(s.A), w = q.off.Wee1 ? 0 : FAST * wee1(s.A), join = made && C1 > 0 ? made * e / C1 : 0;
      var y = s.y + join * (1 - s.y), k = f + w; if(k > 0) y = f / k + (y - f / k) * Math.exp(-k * e); // exact for this small step
      s.C = C1; s.y = C1 < 0.01 ? 0 : clamp(y, 0, 1); s.A = s.C * s.y;
    }
    s.c25 = q.off.Cdc25 || dna ? 0 : cdc25(s.A); s.w1 = q.off.Wee1 ? 0 : wee1(s.A);
    s.h += d; if(s.ph !== 'M') s.size = Math.min(2.15, s.size + d / 23);
    if(s.ph === 'G1'){ s.w = Math.min(HOURS.G1, s.w + d); s.deg = DEG.S * Math.min(0.985, s.w / HOURS.G1); if(s.w >= HOURS.G1 && !(q.brk && !q.off.p53)){ s.ph = 'S'; s.w = 0; } }
    else if(s.ph === 'S'){ s.w = Math.min(HOURS.S, s.w + d); s.rep = s.w / HOURS.S; s.deg = DEG.S + (DEG.G2 - DEG.S) * s.rep; if(s.w >= HOURS.S){ s.ph = 'G2'; s.w = 0; } }
    else if(s.ph === 'G2'){ s.w = Math.min(HOURS.G2 + 0.6, s.w + d); s.deg = DEG.G2 + (DEG.M - DEG.G2) * Math.min(0.96, s.w / HOURS.G2); if(s.A >= IN){ s.ph = 'M'; s.d0 = s.deg; s.w = 0; s.m = 0; } }
    else {
      s.m += d; s.w = s.m;
      var can = s.m >= 0.24 ? 1 : 0; if(q.loose && s.sep === 0) s.att = Math.max(0, s.att - d / 0.06); else if(can) s.att = Math.min(1, s.att + d / 0.12);
      var go = s.sep > 0 || s.att >= 1 && !q.loose && s.m >= 0.45; if(q.off.APC || !go) s.apc = Math.max(0, s.apc - d / 0.03); else if(s.A > 25 || s.apc > 0) s.apc = Math.min(1, s.apc + d / 0.07);
      s.sec *= Math.exp(-22 * s.apc * d); if(s.sec < 0.08) s.sep = Math.min(1, s.sep + d / 0.13);
      if(s.sep >= 1 && s.A < 15) s.out = Math.min(1, s.out + d / 0.24);
      var a = s.m < 0.06 ? s.d0 + (DEG.M - s.d0) * s.m / 0.06 : DEG.M + (DEG.ana - DEG.M) * clamp((s.m - 0.06) / 0.39, 0, 1);
      s.deg = s.sep > 0 ? DEG.ana + 24 * s.sep + 18 * s.out : a;
    }
    return s;
  }
  function run(q, from, whenBrk){ // whenBrk: the phase in which the DNA breaks ('G1' or 'G2'); else q holds from the start
    var s = next(from || birth()), t = 0, why, set = q, two = whenBrk && whenBrk !== 'G1'; s.held = 0; if(two) set = copy(q, { brk: false });
    for(; t < 90; t += DT){ if(two && s.ph === whenBrk && s.w > 0.8){ set = q; two = false; } s = step(s, set, DT); if(s.out >= 1) return { end: 'ok', s: s, early: s.size < 1.9, why: null, hours: s.h }; why = stop(s, set); s.held = why ? s.held + DT : 0; if(s.held > 5) break; }
    return { end: s.ph === 'M' ? s.sep > 0 ? 'late' : 'meta' : s.ph, s: s, early: false, why: why, hours: s.h };
  }

  /* ---- words */
  function pct(x){ return M.fixed(x, 0) + '%'; }
  function stage(s, q){ // [name, what is happening]
    if(s.ph === 'G1') return ['G1', 'the cell grows']; if(s.ph === 'S') return ['S', 'DNA is copied']; if(s.ph === 'G2') return ['G2', 'getting ready'];
    if(s.out > 0) return ['Telophase', 'the cell splits']; if(s.sep > 0) return s.sep >= 1 && stop(s, q) ? ['Late mitosis', 'sisters are apart'] : ['Anaphase', 'sisters part'];
    return s.m < 0.22 ? ['Prophase', 'chromosomes pack'] : s.m < 0.43 ? ['Prometaphase', 'spindle attaches'] : ['Metaphase', 'lined up'];
  }
  var HELD = { dna1: 'Stopped in G1', dna2: 'Stopped in G2', cdc25: 'Stopped in G2', syn: 'Stopped in G2', loose: 'Stopped in metaphase', apc: 'Stopped in metaphase', cyc: 'Stopped in late mitosis' };
  function chain(s, q){
    var w = stop(s, q), off = q.off, B = { t: 'the break goes along', role: 'stop' };
    if(w === 'dna1') return [{ t: 'broken DNA', role: 'dna' }, { t: 'p53 builds up', role: 'p53' }, { t: 'its p21 blocks CDK2', role: 'p53' }, { t: 'stopped in G1', role: 'stop' }];
    if(w === 'dna2') return [{ t: 'broken DNA', role: 'dna' }, { t: 'Cdc25 is shut down', role: 'cdc' }, { t: 'the phosphate stays on CDK1', role: 'stop' }, { t: 'stopped in G2', role: 'stop' }];
    if(w === 'cdc25') return [{ t: 'no working Cdc25', role: 'cdc' }, { t: 'the phosphate stays on CDK1', role: 'stop' }, { t: 'stopped in G2, full of cyclin', role: 'stop' }];
    if(w === 'syn') return [{ t: 'no more cyclin B is made', role: 'cyc' }, { t: 'too little to trip the switch', role: 'cyc' }, { t: 'stopped in G2', role: 'stop' }];
    if(w === 'loose') return [{ t: 'one chromosome is loose', role: 'dna' }, { t: 'it keeps the APC/C off', role: 'apc' }, { t: 'cyclin B stays', role: 'cyc' }, { t: 'stopped in metaphase', role: 'stop' }];
    if(w === 'apc') return [{ t: 'no working APC/C', role: 'apc' }, { t: 'sisters stay joined', role: 'dna' }, { t: 'cyclin B stays', role: 'cyc', join: '+' }, { t: 'stopped in metaphase', role: 'stop' }];
    if(w === 'cyc') return [{ t: 'the APC/C lets the sisters part', role: 'apc' }, { t: 'this cyclin B cannot be destroyed', role: 'cyc' }, { t: 'CDK1 stays on', role: 'on' }, { t: 'stopped in late mitosis', role: 'stop' }];
    var o;
    if(s.ph === 'G1') o = q.brk && !off.p53 ? [{ t: 'broken DNA', role: 'dna' }, { t: 'p53 builds up', role: 'p53' }, { t: 'the G1 gate will stay shut', role: 'stop' }] : q.brk ? [{ t: 'broken DNA', role: 'dna' }, { t: 'no working p53', role: 'p53' }, { t: 'the G1 gate stays open', role: 'stop' }] : [{ t: 'no cyclin B yet', role: 'cyc' }, { t: 'CDK1 is off', role: 'off' }, { t: 'the cell grows', role: 'off' }];
    else if(s.ph === 'S') o = [{ t: q.brk ? 'broken DNA is copied' : 'DNA is copied', role: 'dna' }].concat(s.C > 1 ? [{ t: off.Wee1 ? 'cyclin B builds up with no block' : 'cyclin B starts to build up', role: 'cyc' }] : [{ t: 'no cyclin B yet', role: 'cyc' }]);
    else if(s.ph === 'G2') o = off.Wee1 ? [{ t: 'no working Wee1', role: 'wee' }, { t: s.C > 5 && s.y < 0.9 ? 'new pairs are not blocked' : 'nothing blocks CDK1', role: 'on' }, { t: s.w < 1 && s.size < 1.9 ? 'the switch trips early' : 'the switch trips', role: 'on' }] : q.brk ? [{ t: 'broken DNA', role: 'dna' }, { t: 'Cdc25 is shut down', role: 'cdc' }, { t: 'the phosphate stays on CDK1', role: 'stop' }] : off.Cdc25 ? [{ t: 'cyclin B builds up', role: 'cyc' }, { t: 'no working Cdc25', role: 'cdc' }, { t: 'the phosphate stays on CDK1', role: 'stop' }] : [{ t: 'cyclin B builds up', role: 'cyc' }, { t: 'Wee1 keeps CDK1 blocked', role: 'wee' }, { t: 'CDK1 waits', role: 'off' }];
    else if(s.out > 0) o = [{ t: 'cyclin B is gone', role: 'cyc' }, { t: 'CDK1 is off', role: 'off' }, { t: 'the cell splits', role: 'off' }];
    else if(s.sep > 0 || s.apc > 0.3) o = [{ t: 'every chromosome is attached', role: 'dna' }, { t: 'the APC/C switches on', role: 'apc' }, { t: 'the sisters part', role: 'dna' }].concat(off.cyc ? [{ t: 'cyclin B stays', role: 'cyc', join: '+' }] : [{ t: 'cyclin B is destroyed', role: 'cyc', join: '+' }]);
    else if(s.m < 0.24) o = [off.Wee1 ? { t: s.size < 1.9 ? 'some cyclin B, no block' : 'plenty of cyclin B, no Wee1', role: 'cyc' } : { t: 'enough cyclin B', role: 'cyc' }, { t: 'CDK1 switches on', role: 'on' }, { t: off.Wee1 && s.size < 1.9 ? 'mitosis starts early, in a small cell' : 'mitosis starts', role: 'on' }];
    else o = [{ t: 'CDK1 is on', role: 'on' }, { t: 'the spindle attaches each chromosome', role: 'dna' }];
    if(q.brk && s.ph === 'M') o.push(B); return o;
  }
  function walk(q, r, when){ // what happens at each gate, until it stops
    var o = [], off = q.off, g2 = when === 'G2';
    if(q.brk) o.push(g2 ? 'The G1 gate: the DNA was still whole, so the cell went through.' : off.p53 ? 'The G1 gate: without p53 there is no p21, so broken DNA does not hold the cell in G1.' : 'The G1 gate: p53 builds up, p21 blocks CDK2, and the cell waits in G1.'); else if(off.p53) o.push('The G1 gate: the DNA is whole, so p53 has nothing to do.');
    if(r.end === 'G1') return o;
    if(r.why === 'syn') o.push('The G2 gate: no new cyclin B, so CDK1 never gets the partners it needs.');
    else if(off.Wee1) o.push('The G2 gate: without Wee1 there is no blocking phosphate' + (off.Cdc25 || q.brk ? ', so it does not matter that Cdc25 is ' + (off.Cdc25 ? 'missing' : 'shut down') : '') + '. CDK1 switches on early.');
    else if(q.brk) o.push('The G2 gate: the damage signal shuts down Cdc25. The blocking phosphate stays, and CDK1 stays off.' + (off.p53 ? ' (Without p53 a cell cannot hold this stop for very long.)' : ''));
    else if(off.Cdc25) o.push('The G2 gate: without Cdc25 the blocking phosphate stays on CDK1, however much cyclin B there is.'); else o.push('The G2 gate: cyclin B reaches its peak and CDK1 switches on.');
    if(r.end === 'G2') return o;
    if(q.loose) o.push('The spindle gate: the loose chromosome keeps the APC/C off, so cyclin B stays and the sisters stay joined.'); else if(off.APC) o.push('The spindle gate: every chromosome is attached, but without the APC/C neither the ties between sisters nor cyclin B can go.'); else o.push('The spindle gate: every chromosome is attached, the APC/C switches on, and the sisters part.');
    if(r.end === 'meta') return o;
    o.push(off.cyc ? 'Leaving mitosis: cyclin B stays, so CDK1 stays on and the chromosomes stay packed.' : 'Leaving mitosis: cyclin B is destroyed, CDK1 goes off, and the cell splits.' + (q.brk ? ' The broken DNA is shared out.' : ''));
    return o;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'stop', label: 'Where does it stop?' }, { value: 'part', label: 'Which part is broken?' }, { value: 'held', label: 'What holds the kinase?' }, { value: 'next', label: 'Add a treatment' }, { value: 'pause', label: 'Repair or pause?' }, { value: 'make', label: 'Make it happen' }];
  var CK = 'cell-cycle-checkpoints', CY = 'cyclins-cdks';
  var END = [['G1', 'It stops in G1'], ['G2', 'It stops in G2'], ['meta', 'It stops in metaphase, sisters still joined'], ['late', 'It stops late in mitosis, sisters apart'], ['ok', 'It divides']];
  var SAY = { G1: 'stops in G1', G2: 'stops in G2', meta: 'stops in metaphase, with the sisters still joined', late: 'stops late in mitosis, with the sisters apart', ok: 'divides' };
  function opt(list){ return list.map(function(o){ return { key: o[0], t: o[1] }; }); }
  function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function lostWords(off){ return list(PARTS.filter(function(p){ return off[p.id]; }).map(function(p){ return p.lost; })); }
  var WHO = ['A human cell', 'A cell in a dish', 'A cultured human cell', 'A skin cell in culture'];
  var ONE = PARTS.map(function(p){ return [p.id]; }), TWO = [['p53', 'Wee1'], ['p53', 'Cdc25'], ['Wee1', 'Cdc25'], ['p53', 'APC'], ['Wee1', 'APC'], ['APC', 'cyc'], ['p53', 'cyc'], ['Wee1', 'cyc'], ['Cdc25', 'cyc'], ['Cdc25', 'APC']];
  function offs(a){ var o = {}; a.forEach(function(k){ o[k] = true; }); return o; }
  var HIT = { none: '', G1: ' In early G1, X-rays break one of its chromosomes, and the break is not mended.', G2: ' In early G2, X-rays break one of its chromosomes, and the break is not mended.', loose: ' If it gets to mitosis, one of its chromosomes will not attach to the spindle.' };
  function cases(){ var o = []; [[]].concat(ONE, TWO).forEach(function(a){ ['none', 'G1', 'G2', 'loose'].forEach(function(e){ if(!a.length && e === 'none') return; var q = copy({ off: offs(a) }, { brk: e === 'G1' || e === 'G2', loose: e === 'loose' }); o.push({ a: a, hit: e, set: q, when: q.brk ? e : null }); }); }); return o; }
  var CASES = cases(), BY = null;
  function byEnd(){ if(BY) return BY; BY = {}; CASES.forEach(function(c){ c.run = run(c.set, null, c.when); (BY[c.run.end] = BY[c.run.end] || []).push(c); }); return BY; }
  function base(type, o){ o.type = type; return o; }
  var HINT = 'Go round gate by gate: is the DNA whole, can CDK1 lose its blocking phosphate, is every chromosome attached, can cyclin B be destroyed?';

  var GEN = {
    stop: function(r){
      var B = byEnd(), c = r.pick(B[r.pick(['G1', 'G2', 'G2', 'meta', 'late', 'ok', 'ok'])]), w = r.pick(WHO), l = lostWords(c.set.off), ans = c.run.end, W = walk(c.set, c.run, c.when);
      return base('stop', { set: c.set, when: c.when, answer: ans, topic: c.hit === 'none' && c.a.indexOf('p53') < 0 ? CY : CK, practice: '6', level: 'analyze', diff: c.a.length > 1 || c.a.length && c.hit !== 'none' ? 3 : 2,
        text: w + (l ? ' has ' + l + '.' : ' has all its parts working.') + HIT[c.hit] + ' Where does it stop first, if it stops at all?', todo: 'Choose an answer, then watch the cell do it.', options: opt(END), hints: [HINT, W[0]], solution: W.length > 1 ? W : W.concat('So it ' + SAY[ans] + '.') });
    },
    part: function(r){
      var k = r.pick(['Cdc25', 'APC', 'cyc', 'Wee1', 'p53']), q = copy({ off: offs([k]), brk: k === 'p53' }), R = run(q), s = R.s, no = function(x, a){ return Math.round(x + r.int(-a, a)); };
      var cy = k === 'Wee1' ? no(50, 3) : no(94, 6), act = k === 'Wee1' ? cy - r.int(1, 4) : s.A > 50 ? cy - r.int(2, 6) : r.int(1, 5), hr = r.int(30, 48);
      var see = { Cdc25: 'a round nucleus', APC: 'packed chromosomes, sisters joined', cyc: 'packed chromosomes, sisters apart', Wee1: 'chromosomes starting to pack', p53: 'a round nucleus' }[k];
      var text = k === 'Wee1' ? 'A cell with one broken part does not stop. It enters mitosis almost 4 hours early, in a cell smaller than usual. Which part is broken?' : k === 'p53' ? 'X-rays break the DNA of cells in early G1. Normal cells stop with a DNA content of 2C. This cell, with one broken part, does not. ' + hr + ' hours later it looks like this. Which part is broken?' : 'A cell with one broken part has stopped. Its DNA is whole, and no chromosome is loose. ' + hr + ' hours after its birth it looks like this. Which part is broken?';
      return base('part', { set: q, answer: k, topic: k === 'p53' ? CK : CY, practice: '5', level: 'analyze', diff: 3, text: text, todo: 'Read the table. Which one part explains all of it?',
        table: [['Under the microscope', see], ['DNA content', '4C'], ['Cyclin B', cy + '% of the usual peak'], ['Blocking phosphate on CDK1', s.A > 50 || k === 'Wee1' ? 'no' : 'yes'], ['CDK1 activity', act + '%']],
        vals: { C: cy, A: act }, options: opt(PARTS.map(function(p){ return [p.id, p.id === 'cyc' ? 'Cyclin B: it cannot be destroyed' : p.name]; })),
        hints: [act > 20 ? 'CDK1 is on, so the switch has tripped. What came after that, and what did not?' : 'There is plenty of cyclin B and hardly any activity. What is on CDK1?', { Cdc25: 'Something puts the phosphate on, and something else has to take it off.', APC: 'One machine lets the sisters part and also marks cyclin B.', cyc: 'The sisters came apart, so the APC/C did its work. Did cyclin B follow?', Wee1: 'The switch tripped with about half of the usual cyclin B. What normally holds it until later?', p53: 'The cell went through the G1 gate with broken DNA. Which part should have shut it?' }[k]],
        solution: { Cdc25: ['Cyclin B is high, and still CDK1 is nearly off.', 'The blocking phosphate is on. Wee1 put it there, and Cdc25 should have taken it off.', 'So the cell waits in G2.'], APC: ['CDK1 is on and the chromosomes are packed, so the switch worked.', 'The sisters are joined and cyclin B is high. The APC/C should have ended both.', 'With every chromosome attached, nothing else was holding it back.'], cyc: ['The sisters are apart, so the APC/C switched on.', 'Cyclin B should have gone at the same time. It is still high, so it is the cyclin that cannot be destroyed.', 'CDK1 stays on, and the chromosomes stay packed.'], Wee1: ['Mitosis began with about half of the usual cyclin B.', 'There is no blocking phosphate, so every pair is active as soon as it forms.', 'Wee1 is the part that puts the phosphate on.'], p53: ['Broken DNA in G1 should raise p53, and its p21 should stop the cell at 2C.', 'This cell copied its DNA to 4C, so the G1 gate did not hold.', 'It waits in G2, where the damage signal shuts down Cdc25 without p53.'] }[k] });
    },
    held: function(r){
      var k = r.pick(['P', 'cyc', 'cdk', 'none']), c = k === 'cyc' ? r.int(6, 20) : r.int(62, 98), n = k === 'cdk' ? r.int(6, 18) : r.int(99, 100), top = Math.min(c, n), a2 = Math.max(2, top - r.int(1, 4)), a = k === 'none' ? a2 - r.int(0, 3) : k === 'P' ? r.int(2, 8) : Math.max(1, Math.round(top * 0.06) + r.int(0, 1)); if(k === 'cdk') a = a2 - r.int(0, 1);
      if(k === 'cyc') a = Math.max(1, a2 - r.int(1, 3));
      return base('held', { vals: { C: c, A: a, cdk: n, A2: a2 }, answer: k, topic: CY, practice: '5', level: 'analyze', diff: 2, set: set0(),
        text: 'You measure a sample of cells, then add purified Cdc25 and measure again. What holds the CDK1 activity back?', todo: 'Compare the first three rows, then look at what Cdc25 changed.',
        table: [['Cyclin B', c + '% of highest'], ['CDK1 protein', n + '% of highest'], ['CDK1 activity', a + '%'], ['CDK1 activity after Cdc25', a2 + '%']],
        options: opt([['P', 'The blocking phosphate'], ['cyc', 'Too little cyclin B'], ['cdk', 'Too little CDK1 protein'], ['none', 'Nothing: it is about as active as it can be']]),
        hints: ['Each active kinase needs one CDK1 and one cyclin B. The scarcer of the two sets the limit.', 'Cdc25 can only take a phosphate off. ' + (a2 - a > 15 ? 'Here it made a big difference.' : 'Here it changed almost nothing.')],
        solution: ['The scarcer partner is ' + (c < n ? 'cyclin B, ' + c + '%' : 'CDK1, ' + n + '%') + ', so the activity can reach about ' + top + '%.', 'It was ' + a + '%, and Cdc25 brought it to ' + a2 + '%.', { P: 'The pairs were there and Cdc25 set them free, so the blocking phosphate held them.', cyc: 'Taking phosphates off hardly helped. There are too few cyclins to make pairs.', cdk: 'Taking phosphates off hardly helped. There is plenty of cyclin B, but too little CDK1 to pair with.', none: 'Most of the pairs that can exist were already active.' }[k]] });
    },
    next: function(r){
      var t = r.pick(TREAT), w = r.pick(WHO), q0 = copy(set0(), t.a), q1 = copy(q0, t.b), s = null, R;
      if(t.at) s = until(q0, t.at); else s = run(q0, null, t.when).s; R = run(q1, s);
      return base('next', { id: t.id, set: q0, after: q1, when: t.when || null, from: s, answer: R.end, topic: t.topic, practice: '6', level: 'analyze', diff: 3, text: w + ' ' + t.t + ' ' + t.d + ' What does the cell do now?', todo: 'Choose an answer, then watch the cell do it.',
        options: opt([['G1', 'It stays in G1, or stops there'], ['G2', 'It stops in G2, or stays there'], ['meta', 'It stops in metaphase, or stays there'], ['late', 'It stops late in mitosis, or stays there'], ['ok', 'It goes on and divides']]), hints: ['What is holding this cell, or moving it, right now? Does the treatment touch that?', t.h], solution: t.why });
    },
    pause: function(r){
      var k = r.pick(['pause', 'repair', 'normal', 'cycle']), lo = r.int(4, 12), ok = r.int(94, 98), hold = r.pick([3, 4, 5]), a, b, u = ok;
      if(k === 'pause'){ a = lo; b = r.int(38, 58); } else if(k === 'repair'){ a = lo; b = lo + r.int(-1, 2); } else if(k === 'normal'){ a = r.int(52, 68); b = a + r.int(-2, 4); } else { u = r.int(3, 9); a = r.int(2, 5); b = r.int(2, 5); }
      var f = b / a;
      return base('pause', { vals: { a: a, b: b, u: u }, answer: k, topic: CK, practice: '5', level: 'analyze', diff: 2, set: copy(set0(), { brk: true }),
        text: 'Yeast of one strain get X-rays. Half are then held in G2 for ' + hold + ' hours by a drug, and half are not. A third dish gets the hold and no X-rays. In normal yeast about 60% survive X-rays. What is this strain like?', todo: 'Check the dish without X-rays first.',
        table: [['No X-rays, hold', u + '% survive'], ['X-rays, no hold', a + '% survive'], ['X-rays, then hold', b + '% survive']],
        options: opt([['pause', 'It can repair DNA, but does not pause to do it'], ['repair', 'It cannot repair the DNA'], ['normal', 'It pauses and repairs like normal yeast'], ['cycle', 'It lacks something that every cell cycle needs']]),
        hints: ['A hold gives a cell time. Which cells can use extra time?', k === 'cycle' ? 'Look at the cells that never saw X-rays.' : f > 1.3 ? 'The hold makes survival ' + M.fmt(f, 2) + ' times what it was.' : 'After X-rays, the hold hardly changes survival.'],
        solution: [k === 'cycle' ? 'Without X-rays only ' + u + '% survive. The trouble is there in every cycle, with or without damage.' : 'Without X-rays ' + u + '% survive, so the hold itself does no harm.', 'After X-rays the hold takes survival from ' + a + '% to ' + b + '%' + (f > 1.3 ? ', ' + M.fmt(f, 2) + ' times as many.' : ', which is hardly a change.'), { pause: 'Extra time saves many of them. They can repair, and what they lack is the pause. That is a checkpoint mutant.', repair: 'Extra time does nothing, so they cannot use it. The repair itself is missing.', normal: 'They already did well without the hold, because they paused by themselves.', cycle: 'So these numbers say nothing about a checkpoint. That is why the dish without X-rays is needed.' }[k]] });
    },
    make: function(r){
      var t = r.pick(TASKS), g = copy(set0(), t.given || {});
      return base('make', { id: t.id, set: g, lock: t.lock || [], goal: t.goal, max: t.max || 0, way: copy(g, t.way), key: t.goal.end, topic: t.topic, practice: '6', level: 'analyze', diff: t.diff || 2, text: t.t, todo: 'Set the cell up on the picture, then press Check. The cell starts in G1.', hints: [t.h, 'Try this: ' + words(g, copy(g, t.way)) + '.'], solution: walk(copy(g, t.way), run(copy(g, t.way))) });
    }
  };
  function words(a, b){ var o = []; if(b.brk !== a.brk) o.push(b.brk ? 'break the DNA' : 'mend the DNA'); if(b.loose !== a.loose) o.push(b.loose ? 'leave one chromosome loose' : 'attach the chromosome'); PARTS.forEach(function(p){ if(b.off[p.id] !== a.off[p.id]) o.push(p.id === 'cyc' ? 'use a cyclin B that cannot be destroyed' : 'break ' + p.name); }); return list(o); }
  function until(q, at){ var s = birth(), n = 0; while(n++ < 4000){ s = step(s, q, DT); if(s.ph === at.ph && s.w >= at.w) return s; } return s; }
  var TREAT = [
    { id: 'wee', topic: CY, a: { brk: true }, when: 'G2', b: { off: { Wee1: true } }, t: 'is held in G2 by broken DNA.', d: 'You add a drug that blocks Wee1. The break is still there.', h: 'The damage signal works by shutting down Cdc25. Does that matter if nothing puts phosphates on?', why: ['In G2 the damage signal holds the cell by keeping the blocking phosphate on CDK1.', 'With Wee1 blocked, new pairs of cyclin B and CDK1 are active from the start.', 'CDK1 switches on and the cell divides with broken DNA. Drugs that block Wee1 are being tested against cancer for this reason.'] },
    { id: 'mend1', topic: CK, a: { brk: true }, b: { brk: false }, t: 'is held in G1 by broken DNA.', d: 'Repair enzymes mend the break.', h: 'The checkpoint asks one question. What is the answer now?', why: ['p53 was high only because of the break.', 'Once the DNA is whole, p53 is destroyed again and p21 falls.', 'CDK2 is free, and the cell goes on. A checkpoint is a pause, not an end.'] },
    { id: 'mend2', topic: CK, a: { brk: true }, when: 'G2', b: { brk: false }, t: 'is held in G2 by broken DNA.', d: 'Repair enzymes mend the break.', h: 'What did the damage signal shut down, and what comes back?', why: ['The damage signal kept Cdc25 shut down.', 'With the break mended, Cdc25 works again and takes the blocking phosphate off.', 'There is plenty of cyclin B, so CDK1 switches on at once.'] },
    { id: 'p53g1', topic: CK, a: { brk: true }, b: { off: { p53: true } }, t: 'is held in G1 by broken DNA.', d: 'You add a drug that blocks p53. The break is still there.', h: 'The G1 gate opens. Is there another gate that asks about DNA?', why: ['Without p53 there is no p21, and the cell goes into S with broken DNA.', 'In G2 the damage signal shuts down Cdc25, and that does not need p53.', 'So it stops there, at least for a while.'] },
    { id: 'syn', topic: CY, a: {}, at: { ph: 'S', w: 6.6 }, b: { syn: false }, t: 'is near the end of S, with a little cyclin B.', d: 'From now on it makes no more cyclin B.', h: 'How much cyclin B does it take to trip the switch?', why: ['CDK1 needs a cyclin for each kinase, and the switch trips only when there is enough.', 'No more is made, so the amount stays too low.', 'The cell finishes S and waits in G2. In extracts without mRNA the cycles stop in the same way.'] },
    { id: 'synM', topic: CY, a: { off: { APC: true } }, b: { syn: false }, t: 'has an APC/C that does not work, and is stuck in metaphase.', d: 'You stop it from making any more cyclin B.', h: 'Mitosis ends when cyclin B is gone. Does stopping its production take away what is there?', why: ['The cyclin B that is already there keeps CDK1 on.', 'Nothing destroys it, because the APC/C does not work.', 'So the cell stays in metaphase. Cyclin has to be destroyed, not only no longer made.'] },
    { id: 'attach', topic: CK, a: { loose: true }, b: { loose: false }, t: 'has waited in metaphase for an hour, with one loose chromosome.', d: 'Now that chromosome is caught by the spindle from both sides.', h: 'What was the loose chromosome doing to the APC/C?', why: ['The loose chromosome sent the signal that kept the APC/C off.', 'Once it is attached the signal ends and the APC/C switches on.', 'The sisters part, cyclin B is destroyed, and the cell divides.'] },
    { id: 'prot', topic: CY, a: {}, at: { ph: 'M', w: 0.3 }, b: { off: { APC: true } }, t: 'is early in mitosis, and its chromosomes are being attached.', d: 'You add a drug that blocks the APC/C.', h: 'What does the APC/C do once every chromosome is attached?', why: ['The chromosomes line up and all of them are attached.', 'The APC/C should now free the sisters and mark cyclin B. It is blocked.', 'So the sisters stay joined and CDK1 stays on.'] },
    { id: 'cdcg2', topic: CY, a: {}, at: { ph: 'G2', w: 1.5 }, b: { off: { Cdc25: true } }, t: 'is in G2, and its cyclin B is still building up.', d: 'You add a drug that blocks Cdc25.', h: 'As pairs form, Wee1 blocks them. What takes the block off?', why: ['Cyclin B goes on building up, and the pairs form.', 'Each pair carries the phosphate from Wee1, and nothing takes it off.', 'CDK1 stays off, and the cell waits in G2.'] },
    { id: 'cdcM', topic: CK, a: {}, at: { ph: 'M', w: 0.3 }, b: { brk: true }, t: 'is early in mitosis, with CDK1 fully on.', d: 'Now X-rays break one of its chromosomes.', h: 'Which gates that ask about DNA are still ahead in this mitosis?', why: ['Both gates that check for breaks, in G1 and in G2, are behind this cell.', 'The spindle gate asks only whether every chromosome is attached.', 'So it divides, and the break goes along. The daughter with the break will stop in its own G1.'] },
    { id: 'stay', topic: CY, a: { off: { cyc: true } }, b: { syn: false }, t: 'makes a cyclin B that cannot be destroyed, and is stuck late in mitosis with its sisters apart.', d: 'You stop it from making any more cyclin B.', h: 'What keeps CDK1 on right now?', why: ['This cyclin B has no degron, so the APC/C cannot mark it.', 'What is already there keeps CDK1 on, whether or not more is made.', 'The chromosomes stay packed and the cell does not split.'] },
    { id: 'g1p', topic: CY, a: { off: { Cdc25: true } }, b: { off: { Wee1: true } }, t: 'has no working Cdc25 and is stuck in G2.', d: 'You add a drug that blocks Wee1.', h: 'Cdc25 undoes what Wee1 does.', why: ['Cdc25 is needed only to take off the phosphate that Wee1 puts on.', 'With Wee1 blocked, new pairs are active from the start.', 'CDK1 switches on, and the cell divides. Losing both can be better than losing one.'] }
  ];
  var TASKS = [
    { id: 'g1', topic: CK, t: 'Make this cell stop in G1.', way: { brk: true }, goal: { end: 'G1' }, h: 'The G1 gate asks whether the DNA is whole.' },
    { id: 'g2whole', topic: CY, t: 'Make this cell stop in G2 with whole DNA and plenty of cyclin B.', way: { off: { Cdc25: true } }, goal: { end: 'G2', brk: false }, h: 'The cyclin is there, so the blocking phosphate must stay on. Who takes it off?' },
    { id: 'metaAll', topic: CK, t: 'Make this cell stop in metaphase with every chromosome attached.', way: { off: { APC: true } }, goal: { end: 'meta', loose: false }, h: 'Attached chromosomes let one machine switch on. What if it does not work?' },
    { id: 'metaParts', topic: CK, t: 'Make this cell stop in metaphase without breaking any part.', way: { loose: true }, goal: { end: 'meta', parts: 0 }, h: 'What does the spindle gate wait for?' },
    { id: 'late', topic: CY, t: 'Make this cell stop in mitosis after its sisters have come apart.', way: { off: { cyc: true } }, goal: { end: 'late' }, h: 'The APC/C has to work, but one of its two jobs must fail.' },
    { id: 'small', topic: CY, t: 'Make this cell divide too early, while it is still small.', way: { off: { Wee1: true } }, goal: { end: 'ok', early: true }, h: 'Something holds CDK1 back until there is enough cyclin B.' },
    { id: 'g2brk', topic: CK, diff: 3, t: 'This cell’s DNA is broken in G1, and you cannot mend it. Make the cell stop in G2 instead of in G1.', given: { brk: true }, lock: ['brk'], way: { off: { p53: true } }, goal: { end: 'G2' }, h: 'Which part shuts the G1 gate? The G2 gate has a way of its own.' },
    { id: 'bad', topic: CK, diff: 3, t: 'This cell’s DNA is broken in G1, and you cannot mend it. Make it divide anyway, as a cancer cell might.', given: { brk: true }, lock: ['brk'], way: { off: { p53: true, Wee1: true } }, goal: { end: 'ok' }, h: 'It has to get through two gates, so you need to break two parts.' },
    { id: 'rescue', topic: CY, diff: 3, t: 'This cell has no working Cdc25, so it stops in G2. Break one more part to get it to divide.', given: { off: { Cdc25: true } }, lock: ['Cdc25'], way: { off: { Wee1: true } }, goal: { end: 'ok' }, h: 'Cdc25 takes a phosphate off. Who puts it there?' },
    { id: 'gone', topic: CY, diff: 3, t: 'This cell’s cyclin B cannot be destroyed. Make it stop before its sisters come apart, with every chromosome attached.', given: { off: { cyc: true } }, lock: ['cyc'], way: { off: { APC: true } }, goal: { end: 'meta', loose: false }, h: 'Which machine lets the sisters part?' },
    { id: 'highA', topic: CY, diff: 3, t: 'This cell has no working Wee1. Make it stop in mitosis with its sisters still joined.', given: { off: { Wee1: true } }, lock: ['Wee1'], way: { off: { APC: true } }, goal: { end: 'meta' }, h: 'Wee1 matters before mitosis. What has to happen for the sisters to part?' },
    { id: 'p53g2', topic: CK, diff: 3, t: 'This cell has no working p53. Break its DNA in G1, and make it get as far as metaphase and stop there.', given: { off: { p53: true } }, lock: ['p53'], way: { brk: true, loose: true, off: { Wee1: true } }, goal: { end: 'meta', brk: true }, h: 'Broken DNA will stop it in G2 unless you open that gate. Then give the spindle gate a reason to wait.' }
  ];

  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function meets(p, q, R){
    var g = p.goal; if(R.end !== g.end) return 'It ' + SAY[R.end] + '. You want a cell that ' + (g.early ? 'divides early' : SAY[g.end]) + '.';
    if(g.early && !R.early) return 'It divides, but at the usual time and size.'; if(g.brk === false && q.brk) return 'It does stop in G2, but its DNA is not whole.'; if(g.brk === true && !q.brk) return 'It stops in the right place, but its DNA is still whole.';
    if(g.loose === false && q.loose) return 'It does stop in metaphase, but one chromosome is loose.'; if(g.parts === 0 && PARTS.some(function(x){ return q.off[x.id]; })) return 'It does stop there, but you broke a part to do it.'; return '';
  }
  function check(p, a){
    if(p.type === 'make'){ var R = run(a), w = meets(p, a, R); return { ok: !w, end: R.end, why: w ? [w] : [] }; }
    if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    return { ok: false, why: [wrong(p, a)] };
  }
  function wrong(p, a){
    var ord = ['G1', 'G2', 'meta', 'late', 'ok'];
    if(p.type === 'stop' || p.type === 'next'){ var i = ord.indexOf(a), k = ord.indexOf(p.answer); return i < k ? { G1: 'Nothing holds it in G1. Only broken DNA with a working p53 does that.', G2: 'It gets through G2. Ask whether the blocking phosphate can still hold CDK1.', meta: 'It gets past metaphase. Ask whether every chromosome is attached and the APC/C works.', late: 'It gets out of mitosis. Ask whether cyclin B can be destroyed.' }[a] : 'It does not get that far. ' + { G1: 'Look at the first gate again: what does broken DNA do there?', G2: 'Look at the G2 gate again: what keeps the phosphate on CDK1?', meta: 'Look at the spindle gate again: can the APC/C switch on?', late: 'The sisters come apart. What else has to go before the cell can split?' }[p.answer]; }
    if(p.type === 'part') return { Cdc25: 'Without Cdc25 the blocking phosphate would stay on and the cell would never enter mitosis with full activity. Compare that with the table.', APC: 'Without the APC/C the switch still trips, and then the sisters stay joined with CDK1 on. Compare that with the table.', cyc: 'With this cyclin B the sisters come apart and CDK1 stays on. Compare that with the table.', Wee1: 'Without Wee1 there is no blocking phosphate, and mitosis comes early. Compare that with the table.', p53: 'p53 matters when DNA is broken, and it guards the G1 gate. Is that what went wrong here?' }[a];
    if(p.type === 'held') return { P: 'If the phosphate held it, taking phosphates off would have raised the activity a lot.', cyc: 'Compare cyclin B with the activity. Is cyclin B the scarcer partner, and is it the limit?', cdk: 'Look at the CDK1 protein. Is it the scarcer partner?', none: 'Compare the first activity with what the scarcer partner allows.' }[a];
    return { pause: 'If only the pause were missing, a hold would rescue many cells, and cells without X-rays would be fine.', repair: 'If repair were missing, a hold after X-rays would change nothing, and cells without X-rays would be fine.', normal: 'Normal yeast do about as well without the hold, because they pause by themselves: about 60% here.', cycle: 'Then the dish without X-rays would do badly too.' }[a];
  }
  M.register('cellCycleLab', { HOURS: HOURS, RATE: RATE, DEG: DEG, DT: DT, IN: IN, PARTS: PARTS, set0: set0, copy: copy, birth: birth, step: step, stop: stop, run: run, until: until, stage: stage, HELD: HELD, SAY: SAY, chain: chain, walk: walk, pct: pct, TYPES: TYPES, CASES: CASES, TREAT: TREAT, TASKS: TASKS, words: words, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
