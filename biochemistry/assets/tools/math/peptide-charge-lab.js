/* Peptide Charge Lab model: BchMath.peptideChargeLab (docs/tools-v2-peptide-charge-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure
   functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/peptide-charge-lab.mjs) and the test run this
   code. pKa values are the course's (Chapter 2 notes, amino-acid-charge and peptide-charge). A peptide is a string of one letter
   codes. One letter alone is a free amino acid, whose two ends have other pKa values than the ends of a chain.

     groups(seq)          the groups that can hold or lose H+, along the chain: { id, pos, kind 'base' | 'acid', pk, name }
     share(g, pH)         share that holds its H+;  charge(g, pH)  its average charge;  net(seq, pH)
     zero(seq)            the pH where the average charge is 0, solved;  steps(seq)  the hand method: H+ off, lowest pKa first
     pI(seq)              { a, b, avg, exact, text }: the two pKa values around the zero form, their average, and the text shown
     way(q)               'minus' | 'plus' | 'stay': the electrode it moves to
     chain(seq, pH), chainMix(list, pH), randomSeq(r, o), readNum(text), generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;
  var L10 = Math.LN10, KEYS = 'DEHCYKR', PLAIN = 'AGSVLNQF', MAX = 8;
  var AA = {
    A: { name: 'alanine' }, G: { name: 'glycine' }, S: { name: 'serine' }, V: { name: 'valine' }, L: { name: 'leucine' }, N: { name: 'asparagine' }, Q: { name: 'glutamine' }, F: { name: 'phenylalanine' },
    D: { name: 'aspartate', pk: 3.7, kind: 'acid' }, E: { name: 'glutamate', pk: 4.2, kind: 'acid' }, H: { name: 'histidine', pk: 6.0, kind: 'base' }, C: { name: 'cysteine', pk: 8.2, kind: 'acid' },
    Y: { name: 'tyrosine', pk: 10.1, kind: 'acid' }, K: { name: 'lysine', pk: 10.5, kind: 'base' }, R: { name: 'arginine', pk: 12.5, kind: 'base' }
  }, ENDS = { chain: { N: 8.0, C: 3.3 }, free: { N: 9.5, C: 2.2 } };
  function p10(x){ return Math.exp(x * L10); }
  function sum(a){ return a.reduce(function(x, y){ return x + y; }, 0); }
  function groups(seq){
    var e = seq.length === 1 ? ENDS.free : ENDS.chain, free = seq.length === 1, out = [{ id: 'nt', pos: 0, kind: 'base', pk: e.N, name: free ? 'amino group' : 'N-terminus', short: free ? 'amino' : 'N-term' }];
    seq.split('').forEach(function(l, i){ var a = AA[l]; if(a.pk) out.push({ id: l + i, aa: l, pos: i, kind: a.kind, pk: a.pk, name: l, short: l }); });
    out.push({ id: 'ct', pos: seq.length - 1, kind: 'acid', pk: e.C, name: free ? 'carboxyl group' : 'C-terminus', short: free ? 'carboxyl' : 'C-term' }); return out;
  }
  function share(g, pH){ return 1 / (1 + p10(pH - g.pk)); }
  function charge(g, pH){ return share(g, pH) - (g.kind === 'acid' ? 1 : 0); }
  function netOf(gs, pH){ return sum(gs.map(function(g){ return charge(g, pH); })); }
  function net(seq, pH){ return netOf(groups(seq), pH); }
  function solve(gs, want){ var a = -4, b = 18, i, m; for(i = 0; i < 60; i++){ m = (a + b) / 2; if(netOf(gs, m) > want) a = m; else b = m; } return (a + b) / 2; }
  function zero(seq){ return solve(groups(seq), 0); }
  function stepsOf(gs){ var q = gs.filter(function(g){ return g.kind === 'base'; }).length; return gs.slice().sort(function(a, b){ return a.pk - b.pk; }).map(function(g){ return { g: g, pk: g.pk, from: q, to: --q }; }); }
  function steps(seq){ return stepsOf(groups(seq)); }
  function pIof(gs){ var s = stepsOf(gs), i = s.findIndex(function(x){ return x.to === 0; }); if(i < 0 || i + 1 >= s.length) return null; return { a: s[i].pk, b: s[i + 1].pk, avg: (s[i].pk + s[i + 1].pk) / 2 }; }
  function pI(seq){ var o = pIof(groups(seq)), e = zero(seq); o.exact = e; o.text = Math.abs(e - o.avg) <= 0.05 ? trim(o.avg) : 'about ' + M.fixed(e, 1); return o; }
  function way(q){ return Math.abs(q) < 0.05 ? 'stay' : q > 0 ? 'minus' : 'plus'; }

  /* ---- words */
  function trim(x){ var s = M.fixed(x, 2); return s.replace(/(\.\d)0$/, '$1'); }
  function qf(x, d){ d = d || 2; x = +M.fixed(x, d); var w = Math.round(x), whole = Math.abs(x - w) < 0.005, s = whole ? String(Math.abs(w)) : M.fixed(Math.abs(x), d); return whole && !w ? '0' : (x < 0 ? '−' : '+') + s; }
  function ph(x){ return M.fixed(x, 1); }
  function role(q){ return { stay: 'ok', minus: 'pos', plus: 'neg' }[way(q)]; }
  function chain(seq, pH){
    var gs = groups(seq), a = sum(gs.filter(function(g){ return g.kind === 'acid'; }).map(function(g){ return charge(g, pH); })), b = sum(gs.filter(function(g){ return g.kind === 'base'; }).map(function(g){ return charge(g, pH); })), q = a + b, w = way(q);
    return [{ t: 'pH ' + ph(pH), role: 'ph' }, { t: 'plus charges ' + qf(b), role: 'pos' }, { t: 'minus charges ' + qf(a), role: 'neg', join: '+' }, { t: 'net ' + qf(q), role: role(q) }, { t: w === 'stay' ? (Math.abs(pH - zero(seq)) < 0.1 ? 'stays put: this is the pI' : 'stays put: almost no net charge') : w === 'minus' ? 'moves to the − electrode' : 'moves to the + electrode', role: role(q) }];
  }
  function chainMix(list, pH){
    var by = { minus: [], stay: [], plus: [] }, out = [{ t: 'pH ' + ph(pH), role: 'ph' }], first = true; list.forEach(function(s){ by[way(net(s, pH))].push(s); });
    [['minus', 'pos', 'plus charge, to the − electrode'], ['stay', 'ok', 'about 0, stays put'], ['plus', 'neg', 'minus charge, to the + electrode']].forEach(function(k){ if(!by[k[0]].length) return; var o = { t: by[k[0]].join(', ') + ': ' + k[2], role: k[1] }; if(!first) o.join = '+'; first = false; out.push(o); }); return out;
  }
  var MIXES = [{ id: 'three', name: 'Acid, neutral, basic', short: 'Acid to basic', list: ['ADEGS', 'ALGSV', 'AKGRS'] }, { id: 'his', name: 'With histidine', short: 'With His', list: ['ADGHS', 'AHGHS', 'AKGHS'] }, { id: 'close', name: 'One letter apart', short: 'One letter', list: ['AEGKS', 'ACGKS', 'AYGKS'] }];
  var PICKS = ['DAKC', 'EAKHGR', 'GDEYA'];

  function readNum(raw){
    var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s+/g, ''); if(!s) return null;
    s = s.replace(/^(ph|pi)=?/i, '').replace(',', '.'); if(/^(\d+\.?\d*|\.\d+)[+-]$/.test(s)) s = s.slice(-1) + s.slice(0, -1); // 2+ is +2
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'groups', label: 'Find the groups' }, { value: 'whole', label: 'Quick charge' }, { value: 'charge', label: 'Charge near a pKa' }, { value: 'pi', label: 'Find the pI' }, { value: 'move', label: 'Which way does it move?' }, { value: 'match', label: 'Match the curve' }, { value: 'sep', label: 'Pull two apart' }, { value: 'amino', label: 'One free amino acid' }];
  var H = 'H<sup>+</sup>', PK = 'p<i>K</i><sub>a</sub>';
  function randomSeq(r, o){
    o = o || {}; var n = o.n || r.int(o.min || 4, o.max || 7), k = Math.min(n, o.k || r.int(1, Math.min(4, n - 1))), pool = o.keys || KEYS, a = [], i; for(i = 0; i < n; i++) a.push(i < k ? pool[Math.floor(r() * pool.length)] : PLAIN[Math.floor(r() * PLAIN.length)]); return M.shuffle(r, a).join('');
  }
  function base(type, o){ o.type = type; if(!o.topic) o.topic = 'peptide-charge'; return o; }
  function slips(key, tol, list){ var seen = []; return list.filter(function(m){ if(m.value == null || !isFinite(m.value) || Math.abs(m.value - key) <= 2.2 * tol || seen.some(function(v){ return Math.abs(v - m.value) <= 2 * tol; })) return false; seen.push(m.value); return true; }); }
  function gname(g){ return g.id === 'nt' || g.id === 'ct' ? 'the ' + g.name : g.name; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function names(gs){ var a = gs.map(gname); return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function b(s){ return '<b>' + s + '</b>'; }
  function plusList(gs, f){ return gs.map(function(g, i){ var x = f(g), t = qf(x); return i ? (t.charAt(0) === '−' ? ' − ' : ' + ') + t.replace(/^[−+]/, '') : t; }).join(''); }
  function kindLine(){ return 'D, E, C, Y and the carboxyl end are 0 with ' + H + ' and −1 without. H, K, R and the amino end are +1 with ' + H + ' and 0 without.'; }
  function whole(g, pH){ return (pH < g.pk ? 1 : 0) - (g.kind === 'acid' ? 1 : 0); }
  function walk(gs){ return stepsOf(gs).map(function(s){ return qf(s.from) + ' to ' + qf(s.to) + ' at ' + ph(s.pk); }); }
  // a hand answer: groups more than 2 units away count as whole
  function near(gs, pH){ return gs.filter(function(g){ return Math.abs(g.pk - pH) <= 2; }); }
  function hand(gs, pH){ return sum(gs.map(function(g){ return Math.abs(g.pk - pH) > 2 ? whole(g, pH) : +M.fixed(charge(g, pH), 2); })); }
  function nearPh(r, gs){ // a pH close to one group, with at most two groups in between forms
    for(var t = 0; t < 60; t++){ var g = r.pick(gs), pH = Math.round((g.pk + r.pick([-1, -0.8, -0.7, -0.5, -0.4, -0.3, 0.3, 0.4, 0.5, 0.7, 0.8, 1])) * 10) / 10, N = near(gs, pH); if(pH < 1 || pH > 13 || N.length > 2) continue; if(Math.abs(hand(gs, pH) - netOf(gs, pH)) <= 0.02) return pH; } return null;
  }
  function chargeSlips(gs, pH, key){
    var N = near(gs, pH), out = [], no = gs.filter(function(g){ return g.id !== 'nt' && g.id !== 'ct'; }), swap = gs.map(function(g){ return { id: g.id, kind: g.kind, name: g.name, pk: g.id === 'nt' ? (g.pk === 8 ? 9.5 : 8) : g.id === 'ct' ? (g.pk === 3.3 ? 2.2 : 3.3) : g.pk }; });
    N.forEach(function(g){ var f = share(g, pH), W = cap(gname(g)); out.push({ value: key - f + (1 - f), why: 'You used the wrong share for ' + gname(g) + '. The share that <b>holds</b> ' + H + ' is ' + M.fixed(f, 2) + ' here.' }, { value: key - f + (f > 0.5 ? 1 : 0), why: W + ' has ' + PK + ' ' + ph(g.pk) + ', close to pH ' + ph(pH) + '. Use a share for it, not a whole charge.' }, { value: key - charge(g, pH), why: 'You left out ' + gname(g) + '.' }); });
    out.push({ value: -key, why: 'The size is right and the sign is not. Positive groups add, negative groups take away.' });
    if(no.length) out.push({ value: netOf(no, pH), why: 'You left out the two ends. The amino end and the carboxyl end count too.' });
    out.push({ value: netOf(swap, pH), why: gs[0].pk === 8 ? 'You used the ' + PK + ' values of a free amino acid for the ends. In a chain they are 8.0 and 3.3.' : 'You used the values for the ends of a chain. A free amino acid has 9.5 and 2.2.' });
    gs.forEach(function(g){ if(g.aa === 'Y' || g.aa === 'C') out.push({ value: key + 1, why: g.aa + ' is never positive. It is 0 with its ' + H + ' and −1 without.' }); });
    return out;
  }
  function chargeSolution(gs, pH, key){
    var N = near(gs, pH), F = gs.filter(function(g){ return N.indexOf(g) < 0; }), out = [];
    if(F.length) out.push('Far from pH ' + ph(pH) + ': ' + F.map(function(g){ return gname(g) + ' ' + qf(whole(g, pH)); }).join(', ') + '.');
    N.forEach(function(g){ var d = Math.round((pH - g.pk) * 10) / 10, f = share(g, pH); out.push(cap(gname(g)) + ' (' + ph(g.pk) + '): the share with ' + H + ' is 1 / (1 + 10<sup>' + M.minus(ph(d)) + '</sup>) = ' + M.fixed(f, 2) + ', so its charge is ' + (g.kind === 'acid' ? M.fixed(f, 2) + ' − 1 = ' : '') + qf(charge(g, pH)) + '.'); });
    out.push('Add: ' + plusList(F.concat(N), function(g){ return N.indexOf(g) < 0 ? whole(g, pH) : +M.fixed(charge(g, pH), 2); }) + ' = ' + b(qf(key)) + '.'); return out;
  }
  function piSlips(gs, key){
    var s = stepsOf(gs), pk = s.map(function(x){ return x.pk; }), i = s.findIndex(function(x){ return x.to === 0; }), out = [], best = null, j, free = gs[0].pk === 9.5; for(j = 0; j + 1 < pk.length; j++) if(best == null || pk[j + 1] - pk[j] < pk[best + 1] - pk[best]) best = j;
    out.push({ value: sum(pk) / pk.length, why: 'That averages every ' + PK + '. Only the two around the zero form count.' });
    if(i > 0) out.push({ value: (pk[i - 1] + pk[i]) / 2, why: 'Those two values are around the +1 form. Take off one more ' + H + '.' }); if(i + 2 < pk.length) out.push({ value: (pk[i + 1] + pk[i + 2]) / 2, why: 'Those two values are around the −1 form. You took off one ' + H + ' too many.' });
    out.push({ value: (pk[best] + pk[best + 1]) / 2, why: 'Those are the two closest values. Use the two on either side of the zero form.' }, { value: pk[i], why: 'That is one ' + PK + '. Average it with the next one up.' }, { value: pk[i + 1], why: 'That is one ' + PK + '. Average it with the one before.' });
    out.push({ value: (gs[0].pk + gs[gs.length - 1].pk) / 2, why: 'That uses only the two ends. The side chains count too.' });
    var sw = pIof(gs.map(function(g){ return { id: g.id, kind: g.kind, pk: g.id === 'nt' ? (free ? 8 : 9.5) : g.id === 'ct' ? (free ? 3.3 : 2.2) : g.pk }; })); if(sw) out.push({ value: sw.avg, why: free ? 'You used the values for the ends of a chain. A free amino acid has 9.5 and 2.2.' : 'You used the ' + PK + ' values of a free amino acid for the ends. In a chain they are 8.0 and 3.3.' }); return out;
  }
  function piSolution(gs, o){ var s = stepsOf(gs); return ['Every ' + H + ' on: ' + b(qf(s[0].from)) + '.', 'Take them off, lowest ' + PK + ' first: ' + walk(gs).join(', ') + '.', 'The zero form lies between ' + ph(o.a) + ' and ' + ph(o.b) + '.', 'pI = (' + ph(o.a) + ' + ' + ph(o.b) + ') / 2 = ' + b(trim(o.avg)) + '.']; }
  function endsNote(){ return 'In a chain the ends are 8.0 (N-terminus) and 3.3 (C-terminus).'; }
  var ELEC = [{ key: 'minus', t: 'To the − electrode' }, { key: 'plus', t: 'To the + electrode' }, { key: 'stay', t: 'It stays put' }];

  var GEN = {
    groups: function(r){
      for(;;){
        var seq = randomSeq(r, { min: 5, max: 8, k: r.int(2, 5) }), gs = groups(seq), ask = r.pick(['all', 'all', 'acid', 'base']), nq = (seq.match(/[NQ]/g) || []).length; if(ask !== 'all' && r() < 0.4 && !nq) continue;
        var L = gs.filter(function(g){ return ask === 'all' || g.kind === ask; }), key = L.length, side = L.filter(function(g){ return g.aa; }).length;
        return base('groups', { seqs: [seq], pH: null, ask: ask, key: key, tol: 0, whole: true, label: 'Number of groups', practice: '2', level: 'recall', diff: 1,
          text: 'In the peptide ' + b(seq) + ', how many groups ' + (ask === 'all' ? 'can gain or lose ' + H + '?' : ask === 'acid' ? 'can become negative?' : 'can be positive?'), todo: 'Count the ends too. Type a whole number.',
          slips: [{ value: side, why: 'You left out the ' + (ask === 'all' ? 'two ends' : ask === 'acid' ? 'carboxyl end' : 'amino end') + ' of the chain.' }, { value: key + nq, why: 'N and Q are amides, not acids. They never carry a charge.' }, { value: 2 * seq.length + side, why: 'Inside the chain, the amino and carboxyl groups are used up in peptide bonds. Only the ends are free.' }, { value: gs.length, why: 'That counts every group. This question asks only for the ones that can be ' + (ask === 'acid' ? 'negative' : 'positive') + '.' }, { value: side + 1, why: 'A chain has two ends: one amino and one carboxyl.' }].filter(function(s, i, a){ return s.value !== key && !(i === 1 && !nq) && a.findIndex(function(x){ return x.value === s.value; }) === i; }),
          hints: ['Only the two ends of a chain have free amino and carboxyl groups.', 'The side chains that count are ' + (ask === 'all' ? 'D, E, H, C, Y, K and R' : ask === 'acid' ? 'D, E, C and Y' : 'H, K and R') + '.'],
          solution: [(ask === 'all' ? 'The ends: one amino group and one carboxyl group.' : ask === 'acid' ? 'One end counts: the carboxyl group.' : 'One end counts: the amino group.'), side ? 'Side chains: ' + L.filter(function(g){ return g.aa; }).map(function(g){ return g.aa; }).join(', ') + '.' : 'No side chain of that kind.', 'Total: ' + b(key) + '.' + (nq ? ' N and Q do not count: they are amides.' : '')] });
      }
    },
    whole: function(r){
      for(;;){
        var swap = r() < 0.3, seq = randomSeq(r, { min: 5, max: 8, k: r.int(2, 5) }), pH = swap ? 7 : r.pick([1, 1.5, 5.1, 7, 7, 7, 9.1, 11.5]), gs = groups(seq), q = netOf(gs, pH), key, s2 = null, x, y, i;
        if(swap){ var at = seq.split('').map(function(l, j){ return j; }).filter(function(j){ return /[DEKRAGNQ]/.test(seq[j]); }); if(!at.length) continue; i = r.pick(at); x = seq[i]; y = r.pick('DEKRAG'.split('').filter(function(l){ return l !== x; })); s2 = seq.slice(0, i) + y + seq.slice(i + 1); var d = net(s2, 7) - q; key = Math.round(d) || 0; if(!key || Math.abs(d - key) > 0.1) continue; }
        else { key = Math.round(q) || 0; if(Math.abs(q - key) > 0.25 || gs.some(function(g){ return Math.abs(g.pk - pH) < 0.9; }) || sum(gs.map(function(g){ return whole(g, pH); })) !== key) continue; }
        var W = function(l){ return l === 'D' || l === 'E' ? -1 : l === 'K' || l === 'R' ? 1 : 0; }, no = gs.filter(function(g){ return g.aa; }), hs = (seq.match(/H/g) || []).length, nq = (seq.match(/[NQ]/g) || []).length, wa = function(L){ return sum(L.map(function(g){ return whole(g, pH); })); };
        var S = swap ? [{ value: -key, why: 'The size is right and the sign is not. Take the new charge minus the old one.' }, { value: key / 2, why: 'You lose one charge and gain the opposite one. Count both.' }, { value: Math.round(net(s2, 7)), why: 'That is the charge of the new peptide. The question asks for the change.' }, { value: Math.round(q), why: 'That is the charge of the first peptide. The question asks for the change.' }]
          : [{ value: wa(no), why: 'You left out the two ends of the chain.' }, pH > 6 ? { value: key + hs, why: 'H has ' + PK + ' 6.0. At pH ' + ph(pH) + ' it has lost its ' + H + ', so it is 0.' } : { value: null }, { value: key - nq, why: 'N and Q are amides. They never carry a charge.' }, pH < 3 ? { value: key - gs.filter(function(g){ return g.kind === 'acid'; }).length, why: 'At pH ' + ph(pH) + ' the acid groups still hold their ' + H + ', so they are 0.' } : { value: null }, { value: -key, why: 'The size is right and the sign is not.' }, { value: key - gs.filter(function(g){ return (g.aa === 'C' || g.aa === 'Y') && pH < g.pk; }).length, why: 'C and Y still hold their ' + H + ' at pH ' + ph(pH) + ', so they are 0.' }, { value: key + 1, why: 'One minus charge is missing, or one plus too many. Go along the chain once more, ends too.' }, { value: key - 1, why: 'One plus charge is missing, or one minus too many. Go along the chain once more, ends too.' }];
        return base('whole', { seqs: swap ? [s2] : [seq], was: swap ? seq : null, pH: pH, key: key, tol: 0.26, sign: true, whole: true, label: swap ? 'Change in charge' : 'Net charge', practice: swap ? '6' : '4', level: 'apply', diff: swap ? 2 : 1,
          text: swap ? 'In the peptide ' + b(seq) + ', ' + (seq.split(x).length > 2 ? 'one ' : 'the ') + x + ' is replaced by ' + y + '. By how much does the net charge change at pH 7.0?' : 'What is the net charge of ' + b(seq) + ' at pH ' + ph(pH) + '?', todo: 'To the nearest whole number, with its sign.',
          slips: slips(key, 0.26, S), hints: swap ? ['What is the charge of ' + x + ' at pH 7? And of ' + y + '?', x + ' is ' + qf(W(x)) + ' and ' + y + ' is ' + qf(W(y)) + '.'] : ['For each group, ask: is the pH below its ' + PK + ' (' + H + ' on) or above it (' + H + ' off)?', kindLine()],
          solution: swap ? [x + ' has charge ' + qf(W(x)) + ' at pH 7.', y + ' has charge ' + qf(W(y)) + '.', 'Change: new minus old = ' + b(qf(key)) + '. The peptide goes from about ' + qf(Math.round(q)) + ' to about ' + qf(Math.round(net(s2, 7))) + '.'] : (function(){ var P = gs.filter(function(g){ return whole(g, pH) > 0; }), N = gs.filter(function(g){ return whole(g, pH) < 0; }), Z = gs.filter(function(g){ return !whole(g, pH); }); return [P.length ? '+1 each: ' + names(P) + '.' : 'Nothing is positive.', N.length ? '−1 each: ' + names(N) + '.' : 'Nothing is negative yet.'].concat(Z.length ? ['0: ' + names(Z) + '.'] : [], [P.length + ' plus and ' + N.length + ' minus make ' + b(qf(key)) + '.' + (Math.abs(q - key) >= 0.005 ? ' Counted with shares it is ' + qf(q) + '.' : '')]); })() });
      }
    },
    charge: function(r){
      for(;;){
        var seq = randomSeq(r, { min: 4, max: 7, k: r.int(1, 4) }), gs = groups(seq), pH = nearPh(r, gs); if(pH == null) continue; var key = netOf(gs, pH), N = near(gs, pH);
        return base('charge', { seqs: [seq], pH: pH, key: key, tol: 0.04, sign: true, label: 'Average net charge', practice: '4', level: 'apply', diff: N.length > 1 ? 3 : 2,
          text: 'What is the average charge of ' + b(seq) + ' at pH ' + ph(pH) + '?', todo: 'To two decimals, with its sign. ' + endsNote(), slips: slips(key, 0.04, chargeSlips(gs, pH, key)),
          hints: ['Sort the groups. More than 2 units from pH ' + ph(pH) + ': a whole charge. Closer: a share.', 'Close to this pH: ' + names(N) + '. The share that holds ' + H + ' is 1 / (1 + 10<sup>pH − ' + PK + '</sup>).'], solution: chargeSolution(gs, pH, key) });
      }
    },
    pi: function(r){
      for(;;){
        var seq = randomSeq(r, { min: 4, max: 7, k: r.int(1, 4) }), gs = groups(seq), o = pI(seq); if(Math.abs(o.avg - o.exact) > 0.04 || o.b - o.a < 0.3) continue; var n = gs.length;
        return base('pi', { seqs: [seq], pH: null, key: o.avg, tol: 0.06, label: 'pI', practice: '4', level: 'apply', diff: n > 4 ? 3 : 2, text: 'What is the pI of ' + b(seq) + '?', todo: endsNote(), slips: slips(o.avg, 0.06, piSlips(gs, o.avg)),
          hints: ['Start with every ' + H + ' on and add up the charge. Then take ' + H + ' off one at a time, lowest ' + PK + ' first.', 'All on, the charge is ' + qf(stepsOf(gs)[0].from) + '. In order: ' + walk(gs).slice(0, 2).join(', ') + ', and so on. Which form is 0?'], solution: piSolution(gs, o) });
      }
    },
    move: function(r){
      for(;;){
        if(r() < 0.35){ // which of several goes farthest
          var pH = r.pick([2, 5, 7, 7, 9, 11.5]), n = r.int(5, 6), L = [], t = 0; while(L.length < 4 && t++ < 60){ var c = randomSeq(r, { n: n, k: r.int(1, 4) }); if(L.every(function(x){ return Math.abs(net(x, pH) - net(c, pH)) >= 0.6; })) L.push(c); } if(L.length < 4) continue;
          var up = r() < 0.5, sorted = L.slice().sort(function(a, z){ return up ? net(z, pH) - net(a, pH) : net(a, pH) - net(z, pH); }), top = net(sorted[0], pH); if(up ? top < 0.7 : top > -0.7) continue;
          return base('move', { ask: 'far', seqs: L, pH: pH, answer: sorted[0], up: up, practice: '6', level: 'analyze', diff: 3, text: 'Four peptides of the same length run together at pH ' + ph(pH) + '. Which one goes farthest toward the ' + (up ? '−' : '+') + ' electrode?', todo: 'Same size, so only the charge decides.',
            options: L.map(function(x){ return { key: x, t: x }; }), hints: ['The ' + (up ? '−' : '+') + ' electrode pulls ' + (up ? 'positive' : 'negative') + ' charge.', 'Find the most ' + (up ? 'positive' : 'negative') + ' one. ' + kindLine()],
            solution: sorted.map(function(x){ return b(x) + ': ' + qf(net(x, pH), 1); }).map(function(x, i, a){ return i ? null : 'Net charge at pH ' + ph(pH) + ': ' + a.join(', ') + '.'; }).filter(Boolean).concat(['The most ' + (up ? 'positive' : 'negative') + ' one, ' + b(sorted[0]) + ', is pulled hardest to the ' + (up ? '−' : '+') + ' electrode.']) });
        }
        var seq = randomSeq(r, { min: 4, max: 7, k: r.int(1, 4) }), o = pI(seq), want = r.pick(['minus', 'minus', 'plus', 'plus', 'stay']), p; if(o.exact < 3 || o.exact > 11.8 || Math.abs(o.avg - o.exact) > 0.05) continue;
        p = want === 'stay' ? Math.round(o.exact * 10) / 10 : Math.round((o.exact + (want === 'minus' ? -1 : 1) * r.pick([1, 1.5, 2, 2.5, 3, 4])) * 10) / 10; var q = net(seq, p); if(p < 1 || p > 13 || want === 'stay' && Math.abs(q) > 0.03 || want !== 'stay' && Math.abs(q) < 0.35) continue;
        return base('move', { ask: 'way', seqs: [seq], pH: p, answer: want, practice: '6', level: 'apply', diff: 2, text: b(seq) + ' is put in an electric field at pH ' + ph(p) + '. Which way does it move?', todo: 'Find the sign of its net charge first. ' + endsNote(), options: ELEC.map(function(x){ return { key: x.key, t: x.t }; }),
          hints: ['Positive molecules go to the − electrode, negative ones to the + electrode.', 'The pI is ' + trim(o.avg) + '. Is pH ' + ph(p) + ' below it (positive) or above it (negative)?'],
          solution: ['The pI of ' + b(seq) + ' is (' + ph(o.a) + ' + ' + ph(o.b) + ') / 2 = ' + trim(o.avg) + '.', want === 'stay' ? 'pH ' + ph(p) + ' is right at the pI, so the net charge is about 0.' : 'pH ' + ph(p) + ' is ' + (want === 'minus' ? 'below' : 'above') + ' the pI, so more ' + H + ' are ' + (want === 'minus' ? 'on' : 'off') + ': the net charge is ' + qf(q) + '.', want === 'stay' ? 'With no net charge it ' + b('stays put') + '.' : 'A ' + (q > 0 ? 'positive' : 'negative') + ' peptide moves ' + b('to the ' + (q > 0 ? '−' : '+') + ' electrode') + '.'] });
      }
    },
    match: function(r){
      for(;;){
        var n = r.int(4, 6), seq = randomSeq(r, { n: n, k: r.int(1, 3) }), L = [seq], t = 0, far = function(a, z){ var d = 0; for(var p = 1; p <= 13; p += 0.5) d = Math.max(d, Math.abs(net(a, p) - net(z, p))); return d; };
        while(L.length < 4 && t++ < 80){ var a = seq.split(''), i = r.int(0, n - 1); a[i] = r.pick((KEYS + 'AGN').split('')); if(r() < 0.5) a[r.int(0, n - 1)] = r.pick((KEYS + 'AGQ').split('')); var c = a.join(''); if(L.every(function(x){ return far(x, c) >= 0.7; })) L.push(c); } if(L.length < 4) continue;
        var gs = groups(seq), hi = stepsOf(gs)[0].from, lo = stepsOf(gs)[gs.length - 1].to, o = pI(seq);
        return base('match', { seqs: [seq], pH: 7, answer: seq, practice: '5', level: 'analyze', diff: 3, text: 'Which peptide has this charge curve?', todo: 'Drag along the curve to read it.', options: M.shuffle(r, L).map(function(x){ return { key: x, t: x }; }),
          hints: ['At very low pH every ' + H + ' is on. The charge there is the number of groups that can be positive.', 'The curve starts at ' + qf(hi) + ' and ends at ' + qf(lo) + '. Then look where it steps: each step is one ' + PK + '.'],
          solution: ['It starts at ' + qf(hi) + ': ' + names(gs.filter(function(g){ return g.kind === 'base'; })) + '.', 'It ends at ' + qf(lo) + ': ' + names(gs.filter(function(g){ return g.kind === 'acid'; })) + '.', 'It crosses 0 near pH ' + o.text.replace('about ', '') + ', the pI of ' + b(seq) + '.'] });
      }
    },
    sep: function(r){
      for(;;){
        var n = r.int(4, 6), A = randomSeq(r, { n: n, k: r.int(1, 3) }), B = randomSeq(r, { n: n, k: r.int(1, 3) }), a = pI(A), z = pI(B); if(Math.abs(a.exact - z.exact) < 1.6 || Math.min(a.exact, z.exact) < 3 || Math.max(a.exact, z.exact) > 12 || Math.abs(a.exact - a.avg) > 0.05 || Math.abs(z.exact - z.avg) > 0.05) continue;
        var lo = a.exact < z.exact ? A : B, hi = lo === A ? B : A, pl = pI(lo), pu = pI(hi), key = null, best = 0; for(var p = Math.ceil(pl.exact * 10) / 10; p < pu.exact; p += 0.1){ var m = Math.min(-net(lo, p), net(hi, p)); if(m > best){ best = m; key = Math.round(p * 10) / 10; } } if(best < 0.45) continue;
        var start = r() < 0.5 ? 1.5 : 12.8; if(start > pl.exact - 0.4 && start < pu.exact + 0.4) continue;
        return base('sep', { seqs: [A, B], pH: start, key: key, lo: lo, hi: hi, practice: '6', level: 'analyze', diff: 3, text: 'Pick a pH that sends ' + b(A) + ' and ' + b(B) + ' to opposite electrodes.', todo: 'Drag the pH, then press Check to run the gel. ' + endsNote(),
          hints: ['One has to be positive while the other is negative. Where is that, compared with their pI values?', 'The pI of ' + b(lo) + ' is ' + trim(pl.avg) + '. Find the pI of ' + b(hi) + ' and choose a pH between them.'],
          solution: [b(lo) + ': pI = (' + ph(pl.a) + ' + ' + ph(pl.b) + ') / 2 = ' + trim(pl.avg) + '.', b(hi) + ': pI = (' + ph(pu.a) + ' + ' + ph(pu.b) + ') / 2 = ' + trim(pu.avg) + '.', 'Between them ' + b(lo) + ' is above its pI (negative) and ' + b(hi) + ' is below its pI (positive). At pH ' + ph(key) + ' they carry ' + qf(net(lo, key)) + ' and ' + qf(net(hi, key)) + '.'] });
      }
    },
    amino: function(r){
      for(;;){
        var l = r.pick((KEYS + KEYS + 'AGSVLNQF').split('')), gs = groups(l), nm = b(AA[l].name) + ' (' + l + ')', o = pI(l);
        if(r() < 0.4) return base('amino', { topic: 'amino-acid-charge', ask: 'pi', seqs: [l], pH: null, key: o.avg, tol: 0.06, label: 'pI', practice: '4', level: 'apply', diff: 2, text: 'What is the pI of free ' + nm + '?', todo: 'In a free amino acid the shared groups are 2.2 and 9.5.', slips: slips(o.avg, 0.06, piSlips(gs, o.avg)),
          hints: ['Start with every ' + H + ' on and add up the charge. Then take ' + H + ' off, lowest ' + PK + ' first.', 'In order: ' + walk(gs).join(', ') + '. Which form is 0?'], solution: piSolution(gs, o) });
        var pH = nearPh(r, gs); if(pH == null) continue; var key = netOf(gs, pH), N = near(gs, pH);
        return base('amino', { topic: 'amino-acid-charge', ask: 'charge', seqs: [l], pH: pH, key: key, tol: 0.04, sign: true, label: 'Average charge', practice: '4', level: 'apply', diff: 2, text: 'What is the average charge of free ' + nm + ' at pH ' + ph(pH) + '?', todo: 'To two decimals, with its sign. In a free amino acid the shared groups are 2.2 and 9.5.', slips: slips(key, 0.04, chargeSlips(gs, pH, key)),
          hints: ['Sort the groups. More than 2 units from pH ' + ph(pH) + ': a whole charge. Closer: a share.', 'Close to this pH: ' + names(N) + '. The share that holds ' + H + ' is 1 / (1 + 10<sup>pH − ' + PK + '</sup>).'], solution: chargeSolution(gs, pH, key) });
      }
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function check(p, a){
    if(p.type === 'sep'){
      var ql = net(p.lo, a), qh = net(p.hi, a); if(ql <= -0.15 && qh >= 0.15) return { ok: true, why: [] };
      if(Math.abs(ql) < 0.15 || Math.abs(qh) < 0.15){ var z = Math.abs(ql) < Math.abs(qh) ? p.lo : p.hi; return { ok: false, why: ['At pH ' + ph(a) + ' ' + b(z) + ' is at its pI, or very near it, so it hardly moves. Go farther from that pH.'] }; }
      return { ok: false, why: ['At pH ' + ph(a) + ' both are ' + (ql > 0 ? 'positive, so both go to the − electrode. Go up in pH.' : 'negative, so both go to the + electrode. Go down in pH.')] };
    }
    if(p.options){
      if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
      if(p.type === 'match'){ var s = steps(a), t = steps(p.answer), e = s.length - 1, f = t.length - 1; if(s[0].from !== t[0].from) return { ok: false, why: [b(a) + ' would start at ' + qf(s[0].from) + '. This curve starts at ' + qf(t[0].from) + '.'] }; if(s[e].to !== t[f].to) return { ok: false, why: [b(a) + ' would end at ' + qf(s[e].to) + '. This curve ends at ' + qf(t[f].to) + '.'] };
        var d = 0, w = 7; for(var x = 1; x <= 13; x += 0.5){ var u = Math.abs(net(a, x) - net(p.answer, x)); if(u > d + 1e-9){ d = u; w = x; } } return { ok: false, why: ['The two ends fit, the middle does not. At pH ' + ph(w) + ' ' + b(a) + ' would be at ' + qf(net(a, w), 1) + '. Read the curve there.'] }; }
      var q = net(p.ask === 'far' ? a : p.seqs[0], p.pH);
      if(p.ask === 'far') return { ok: false, why: [(p.up ? q < 0.05 : q > -0.05) ? 'At pH ' + ph(p.pH) + ' ' + b(a) + ' has a net charge of ' + qf(q, 1) + ', so it does not go toward the ' + (p.up ? '−' : '+') + ' electrode.' : b(a) + ' goes the right way, with ' + qf(q, 1) + '. Another one has more charge.'] };
      if(p.answer === 'stay') return { ok: false, why: ['It would need a net charge to move. Compare pH ' + ph(p.pH) + ' with the pI.'] }; if(a === 'stay') return { ok: false, why: ['A peptide stays put only at its pI. Work out the pI and compare.'] };
      return { ok: false, why: ['Check the sign. Below the pI a peptide is positive, above it negative. Opposite charges attract.'] };
    }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(v)) return { blank: true, why: ['Type one number, such as ' + (p.whole ? '3' : p.sign ? '−0.23' : '5.85') + '.'] };
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var m = p.slips.filter(function(s){ return Math.abs(v - s.value) <= (p.tol || 1e-9); })[0]; if(m) return { ok: false, why: [m.why] };
    if(!p.whole && Math.abs(v - p.key) <= 2.2 * p.tol) return { ok: false, why: ['Close. Keep more digits and round at the end.'] };
    return { ok: false, why: [p.type === 'groups' ? 'Not yet. Go along the chain letter by letter, then add the ends that count.' : p.type === 'pi' || p.ask === 'pi' ? 'Not yet. List every ' + PK + ' in order, start from the charge with all ' + H + ' on, and find the zero form.' : p.was ? 'Not yet. Take the charge of the new letter minus the charge of the old one.' : 'Not yet. List every group with its charge at this pH, ends too, then add.'] };
  }
  M.register('peptideChargeLab', { AA: AA, KEYS: KEYS, PLAIN: PLAIN, MAX: MAX, PICKS: PICKS, MIXES: MIXES, ENDS: ENDS, groups: groups, share: share, charge: charge, net: net, zero: zero, steps: steps, pI: pI, way: way, qf: qf, ph: ph, trim: trim, role: role, chain: chain, chainMix: chainMix, randomSeq: randomSeq, readNum: readNum, TYPES: TYPES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
