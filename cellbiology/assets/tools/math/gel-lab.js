/* Gel Lab model: CelMath.gelLab (docs/tools-v2-gel-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page,
   the validator (scripts/lib/cellbiology-tool-checks/gel-lab.mjs) and the test run this code.

   Lengths and positions on DNA are whole tenths of a kb ("units": 36 is 3.6 kb, 3,600 bp), so sums are exact.
   A digest is { shape: 'circle' | 'line', L, A: [cuts], B: [cuts], names: [A, B] }.

     dist(bp), size(mm)     the gel: distance falls on a straight line against log size, set by the Chapter 8 notes
                            (3,000 bp at 32 mm, 1,000 bp at 50 mm)
     pieces(shape, L, cuts) -> [{ from, len }] in order along the DNA (circle, no cut: [{ from, len, ring }])
     bands(pieces)          -> [{ len, n }] longest first; pieces of one length share a band
     whole(L)               where an uncut circle runs: the lengths it seems to have (coiled, relaxed)
     chain(st, lane), chainRead(mm, band, log)     why: [{ t, role }]
     readSizes(text) -> [units], readBp(text) -> bp
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CelMath;
  if(!M) return;
  var LADDER = [10000, 5000, 3000, 2000, 1000, 500, 250], STEP = 18 / (Math.log(3) / Math.LN10); // mm for a tenfold change
  function log(x){ return Math.log(x) / Math.LN10; }
  function dist(bp){ return 32 - STEP * log(bp / 3000); }
  function size(mm){ return 3000 * Math.pow(10, (32 - mm) / STEP); }
  function sorted(c){ return c.slice().sort(function(a, b){ return a - b; }); }
  function uniq(c){ return sorted(c).filter(function(x, i, a){ return !i || x !== a[i - 1]; }); }
  function pieces(shape, L, cuts){
    var c = uniq(cuts), n = c.length;
    if(shape === 'circle') return n ? c.map(function(x, i){ return { from: x, len: i < n - 1 ? c[i + 1] - x : c[0] + L - x }; }) : [{ from: 0, len: L, ring: true }];
    var e = [0].concat(c, [L]); return e.slice(1).map(function(x, i){ return { from: e[i], len: x - e[i] }; });
  }
  function bands(ps){ var o = {}; ps.forEach(function(p){ o[p.len] = (o[p.len] || 0) + 1; }); return Object.keys(o).map(Number).sort(function(a, b){ return b - a; }).map(function(l){ return { len: l, n: o[l] }; }); }
  function whole(L){ return [L * 1.6, L * 0.65]; }
  function cutsOf(st, lane){ return lane === 'A' ? st.A : lane === 'B' ? st.B : st.A.concat(st.B); }
  function digest(st, lane){ return pieces(st.shape, st.L, cutsOf(st, lane)); }
  function lens(ps){ return ps.map(function(p){ return p.len; }).sort(function(a, b){ return b - a; }); }
  function start(){ return { shape: 'circle', L: 50, A: [7, 43], B: [4], names: ['PstI', 'SalI'] }; } // the worked problem of the notes
  function clone(s){ return { shape: s.shape, L: s.L, A: s.A.slice(), B: s.B.slice(), names: s.names.slice() }; }

  /* ---- words */
  function kb(u){ return (Math.round(u) / 10).toFixed(1); }
  function list(us, and){ var t = us.map(kb); return t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + (and || ' and ') + t[t.length - 1]; }
  function plus(us){ return us.map(kb).join(' + '); }
  function comma(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function two(bp){ return comma(M.sig(bp, 2)); } // a size read off a gel: two figures
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  function times(n){ return n === 1 ? 'once' : n === 2 ? 'twice' : NUM[n] + ' times'; }
  function many(n, w){ return 'There ' + (n === 1 ? 'is ' : 'are ') + NUM[n] + ' ' + w + (n === 1 ? '' : 's'); }
  function shapeName(s){ return s === 'circle' ? 'circle' : 'line'; }
  function twin(us){ return bands(us.map(function(l){ return { len: l }; })).filter(function(b){ return b.n > 1; })[0]; }
  function chain(st, lane){
    var a = digest(st, 'A'), n = st.names, circ = st.shape === 'circle';
    if(lane !== 'AB'){
      var c = uniq(cutsOf(st, lane)).length, r = lane === 'A' ? 'a' : 'b', nm = n[lane === 'A' ? 0 : 1], d = digest(st, lane), tw = twin(lens(d));
      if(!c) return circ ? [{ t: nm + ' has no site', role: r }, { t: 'the circle stays whole', role: 'p' }, { t: 'it does not run at its true length', role: 'g' }] : [{ t: nm + ' has no site', role: r }, { t: 'one piece: ' + kb(st.L) + ' kb', role: 'p' }];
      return [{ t: nm + ' cuts the ' + shapeName(st.shape) + ' ' + times(c), role: r }, { t: NUM[d.length] + (d.length > 1 ? ' pieces: ' : ' piece: ') + plus(lens(d)) + ' kb', role: 'p' }].concat(tw ? [{ t: 'equal pieces share a band', role: 'g' }] : d.length > 1 ? [{ t: kb(lens(d)[d.length - 1]) + ' runs farthest', role: 'g' }] : []);
    }
    var ca = uniq(st.A).length, cb = uniq(st.B).length;
    if(!ca && !cb) return circ ? [{ t: 'no cuts', role: 'p' }, { t: 'the circle stays whole', role: 'p' }, { t: 'it does not run at its true length', role: 'g' }] : [{ t: 'no cuts', role: 'p' }, { t: 'one piece: ' + kb(st.L) + ' kb', role: 'p' }];
    if(!ca || !cb) return [{ t: n[ca ? 1 : 0] + ' has no site', role: ca ? 'b' : 'a' }, { t: 'only ' + n[ca ? 0 : 1] + ' cuts: ' + plus(lens(digest(st, 'AB'))) + ' kb', role: ca ? 'a' : 'b' }];
    var hit = a.map(function(p){ return { p: p, in: uniq(st.B).filter(function(x){ var q = x - p.from; if(q < 0) q += st.L; return q > 0 && q < p.len; }) }; }).filter(function(h){ return h.in.length; });
    var out = [{ t: n[0] + ' gives ' + plus(lens(a)), role: 'a' }], kids = [];
    hit.forEach(function(h){ var at = 0; h.in.map(function(x){ return (x - h.p.from + st.L) % st.L; }).sort(function(x, y){ return x - y; }).concat([h.p.len]).forEach(function(q){ kids.push(q - at); at = q; }); });
    if(hit.length) out.push({ t: n[1] + ' cuts the ' + list(hit.map(function(h){ return h.p.len; })), role: 'b' }, { t: 'into ' + plus(lens(kids.map(function(k){ return { len: k }; }))) + ' kb', role: 'p' });
    if(twin(lens(digest(st, 'AB')))) out.push({ t: 'equal pieces share a band', role: 'g' });
    return out;
  }
  function between(mm, ladder){ var L = ladder || LADDER; for(var i = 1; i < L.length; i++) if(mm > dist(L[i - 1]) + 0.3 && mm < dist(L[i]) - 0.3) return [L[i - 1], L[i]]; return null; }
  function chainRead(mm, on, isLog){
    var b = between(mm), hit = LADDER.filter(function(x){ return Math.abs(dist(x) - mm) <= 0.3; })[0], o = [{ t: M.fmt(mm, 3) + ' mm from the wells', role: 'g' }];
    o.push({ t: hit ? 'level with the ' + comma(hit) + ' band' : b ? 'between ' + comma(b[0]) + ' and ' + comma(b[1]) : mm < dist(LADDER[0]) ? 'above the ladder' : 'below the ladder', role: 'p' });
    if(!hit && !b) o.push({ t: mm < dist(LADDER[0]) ? 'longer than ' + comma(LADDER[0]) + ' bp' : 'shorter than ' + comma(LADDER[LADDER.length - 1]) + ' bp', role: 'b' });
    else o.push({ t: (hit ? '' : 'about ') + (hit ? comma(hit) : two(size(mm))) + ' bp' + (on ? ': your piece' : ''), role: 'b' });
    if(!isLog) o.push({ t: 'on this scale the points bend', role: 'a', join: '+' });
    return o;
  }
  function readSizes(raw){ // "3.6, 1.1 and 0.3 kb", "3600 1100 300 bp"
    var s = String(raw == null ? '' : raw).toLowerCase().replace(/(^|[^\d.])(\d),(\d{3})(?!\d)/g, '$1$2$3').replace(/kilobases?|kbp?|base pairs?|bp|and|\+|;|&|\n/g, ' ').replace(/,/g, ' ').replace(/\.(?=\s|$)/g, ' ').trim(); if(!s) return null;
    var t = s.split(/\s+/); if(t.some(function(x){ return !/^(\d+\.?\d*|\.\d+)$/.test(x); })) return NaN;
    return t.map(function(x){ return +x >= 100 ? +x / 100 : +x * 10; });
  }
  function readBp(raw){
    var s = String(raw == null ? '' : raw).toLowerCase().trim().replace(/^(about|~|≈)\s*/, ''); if(!s) return null; var k = /k/.test(s) ? 1000 : 1;
    s = s.replace(/kilobases?|kbp?|k|base pairs?|bases|bp|nt/g, '').replace(/\s+/g, ''); s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
    if(!/^(\d+\.?\d*|\.\d+)$/.test(s)) return NaN; var x = +s; if(k === 1 && x < 30) k = 1000; return x * k;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'pieces', label: 'Predict the pieces' }, { value: 'lane', label: 'Which lane is it?' }, { value: 'size', label: 'Read a size' }, { value: 'count', label: 'Count the cuts' }, { value: 'map', label: 'Work back to a map' }, { value: 'orient', label: 'Which way is the gene?' }];
  var PAIRS = [['EcoRI', 'HindIII'], ['PstI', 'SalI'], ['BamHI', 'XhoI'], ['EcoRI', 'BamHI'], ['HindIII', 'PstI'], ['SalI', 'NotI']], TOL = 0.08;
  var LADDERS = [[9000, 3000, 1000, 300], [10000, 2500, 600, 200], [8000, 2000, 500, 200]];
  function apart(ls, gap){ var s = ls.slice().sort(function(a, b){ return b - a; }); return s.every(function(x, i){ return !i || dist(x * 100) - dist(s[i - 1] * 100) >= gap; }); }
  function same(a, b, tol){ if(a.length !== b.length) return false; var x = sorted(a), y = sorted(b); return x.every(function(v, i){ return Math.abs(v - y[i]) <= (tol || 0) + 1e-9; }); }
  function looks(a, b){ // two lanes a student can tell apart: another number of bands, or one that sits 3 mm away
    var x = bands(a.map(function(l){ return { len: l }; })), y = bands(b.map(function(l){ return { len: l }; })); return x.length !== y.length || x.some(function(q, i){ return Math.abs(dist(q.len * 100) - dist(y[i].len * 100)) >= 3; });
  }
  function randomDna(r, shape, na, nb, gap){ // sites with room between them; every digest has bands one can tell apart
    for(;;){
      var L = r.int(35, 95), all = [], i; for(i = 0; i < na + nb; i++) all.push(r.int(3, L - 3)); if(uniq(all).length !== na + nb) continue;
      var st = { shape: shape, L: L, A: sorted(all.slice(0, na)), B: sorted(all.slice(na)), names: r.pick(PAIRS).slice() };
      if(r() < 0.5) st.names.reverse();
      if(['A', 'B', 'AB'].every(function(k){ var l = lens(digest(st, k)); return l[l.length - 1] >= 3 && apart(l, gap || 2.4); })) return st;
    }
  }
  function dna(st){ return st.shape === 'circle' ? 'circular plasmid' : 'linear DNA'; }
  function A_(st){ return (st.shape === 'circle' ? 'A ' : 'A piece of ') + dna(st) + ' is ' + kb(st.L) + ' kb long.'; }
  function base(type, topic, o){ o.type = type; o.topic = topic; return o; }
  function subWork(st, cuts){ // one line per piece
    var c = uniq(cuts), ps = pieces(st.shape, st.L, c); return ps.map(function(p){ var to = p.from + p.len; return to > st.L ? '(' + kb(st.L) + ' − ' + kb(p.from) + ') + ' + kb(to - st.L) + ' = ' + kb(p.len) : kb(to) + ' − ' + kb(p.from) + ' = ' + kb(p.len); });
  }
  function asLine(st, cuts){ return lens(pieces('line', st.L, cuts)); }
  function asCircle(st, cuts){ return lens(pieces('circle', st.L, cuts)); }
  var RULE = { circle: 'In a circle, the number of pieces equals the number of cuts.', line: 'A line gives one piece more than the number of cuts.' };
  var GEN = {
    pieces: function(r){
      var shape = r() < 0.6 ? 'circle' : 'line', both = r() < 0.65, st = randomDna(r, shape, both ? r.int(1, 2) : r.int(2, 3), both ? r.int(1, 2) : 0), lane = both ? 'AB' : 'A', cuts = cutsOf(st, lane), key = lens(digest(st, lane)), who = both ? 'both ' + st.names[0] + ' and ' + st.names[1] : st.names[0], other = shape === 'circle' ? asLine(st, cuts) : asCircle(st, cuts);
      return base('pieces', 'restriction-cloning', { st: st, lane: lane, key: key, wrong: { shape: other, pos: sorted(cuts) }, practice: '4', level: 'apply', diff: both ? 3 : 2,
        text: A_(st) + ' You cut it with ' + who + '. How long are the pieces?', todo: 'The map gives each site’s position in kb' + (shape === 'circle' ? ', clockwise from 0' : ', from the left end') + '. Type every length, such as 2.5, 1.2.',
        hints: [RULE[shape] + ' Here that makes ' + NUM[key.length] + '.', 'Put the positions in order and subtract neighbors. ' + (shape === 'circle' ? 'One piece runs through 0: add what lies before 0 and what lies after it.' : 'The two ends of the DNA count as neighbors too.')],
        solution: [RULE[shape] + ' ' + many(uniq(cuts).length, 'cut') + ', so ' + NUM[key.length] + ' pieces.', subWork(st, cuts).join('; ') + '.', 'Check the total: ' + plus(key) + ' = ' + kb(st.L) + ' kb.'] });
    },
    lane: function(r){
      for(;;){
        var shape = r() < 0.6 ? 'circle' : 'line', st = randomDna(r, shape, r.int(1, 2), r.int(1, 2), 3), cuts = cutsOf(st, 'AB'), key = lens(digest(st, 'AB')), n = st.names, pool = [];
        pool.push({ id: 'shape', l: shape === 'circle' ? asLine(st, cuts) : asCircle(st, cuts), why: shape === 'circle' ? 'That lane has one piece too many. It treats the circle as a line, with a break at 0.' : 'That lane has one piece too few. It joins the two ends, as if the DNA were a circle.' });
        pool.push({ id: 'A', l: lens(digest(st, 'A')), why: 'That is ' + n[0] + ' alone. Add the cuts of ' + n[1] + '.' }, { id: 'B', l: lens(digest(st, 'B')), why: 'That is ' + n[1] + ' alone. Add the cuts of ' + n[0] + '.' });
        pool.push({ id: 'sum', l: uniq(lens(digest(st, 'A')).concat(lens(digest(st, 'B')))).reverse(), why: 'That lane simply adds the two single digests together. Its pieces add up to more than ' + kb(st.L) + ' kb.' });
        var take = [{ id: 'key', l: key }]; M.shuffle(r, pool).forEach(function(o){ if(take.length < 4 && o.l[o.l.length - 1] >= 3 && apart(o.l, 2.4) && take.every(function(t){ return looks(t.l, o.l); })) take.push(o); });
        if(take.length < 4) continue;
        take = M.shuffle(r, take); var at = take.map(function(t){ return t.id; }).indexOf('key');
        return base('lane', 'gels-blots', { st: st, lane: 'AB', lanes: take.map(function(t){ return t.l; }), whys: take.map(function(t){ return t.why || ''; }), key: at, answer: String(at), practice: '5', level: 'analyze', diff: 3,
          text: A_(st) + ' You cut it with both ' + n[0] + ' and ' + n[1] + '. Which lane shows the result?', todo: 'The map gives each site’s position in kb. Work out the pieces, then find them on the gel.',
          options: take.map(function(t, i){ return { key: String(i), t: 'Lane ' + (i + 1) }; }),
          hints: [RULE[shape] + ' Count the bands first.', 'The pieces are ' + list(key) + ' kb. Compare each with the ladder.'],
          solution: [many(uniq(cuts).length, 'cut') + ' in a ' + shapeName(shape) + ', so ' + NUM[key.length] + ' pieces.', subWork(st, cuts).join('; ') + '.', 'Lane ' + (at + 1) + ' has bands at ' + list(key) + ' kb.'] });
      }
    },
    size: function(r){
      var ld = r.pick(LADDERS), i = r.int(0, 2), hi = ld[i], lo = ld[i + 1], a = dist(hi), b = dist(lo), mm = Math.round(2 * (a + (b - a) * r.pick([0.3, 0.4, 0.5, 0.5, 0.6, 0.7]))) / 2, f = (mm - a) / (b - a), key = size(mm), lin = hi + (lo - hi) * f, back = Math.pow(10, log(lo) + (log(hi) - log(lo)) * f);
      return base('size', 'gels-blots', { ladder: ld, mm: mm, bp: key, key: key, slips: [{ value: lin, why: 'That goes along an ordinary scale. Distance follows the log of the size, so take logs first.' }, { value: back, why: 'You went the wrong way between the two ladder bands. Farther down means shorter.' }, { value: hi, why: 'That is the ladder band above yours. Your piece ran farther, so it is shorter.' }, { value: lo, why: 'That is the ladder band below yours. Your piece did not run as far, so it is longer.' }].filter(function(s){ return Math.abs(Math.log(s.value / key)) > Math.log(1 + 2.1 * TOL); }),
        practice: '4', level: 'apply', diff: 3, text: 'Your piece ran ' + M.fmt(mm, 3) + ' mm. The ladder bands around it are ' + comma(hi) + ' bp at ' + M.fixed(a, 1) + ' mm and ' + comma(lo) + ' bp at ' + M.fixed(b, 1) + ' mm. How long is your piece?', todo: 'Use the graph or work it out. Type the length in bp.',
        hints: ['How far is your band on the way from ' + comma(hi) + ' to ' + comma(lo) + '? It is ' + M.fixed(f, 2) + ' of the way.', 'Go the same part of the way between the logs: ' + M.fixed(log(hi), 2) + ' and ' + M.fixed(log(lo), 2) + '. Then take 10 to that power.'],
        solution: ['Part of the way: (' + M.fmt(mm, 3) + ' − ' + M.fixed(a, 1) + ') / (' + M.fixed(b, 1) + ' − ' + M.fixed(a, 1) + ') = ' + M.fixed(f, 2) + '.', 'On the log scale: ' + M.fixed(log(hi), 2) + ' − ' + M.fixed(f, 2) + ' × (' + M.fixed(log(hi), 2) + ' − ' + M.fixed(log(lo), 2) + ') = ' + M.fixed(log(key), 2) + '.', '10 to the power ' + M.fixed(log(key), 2) + ' is about ' + two(key) + ' bp.', 'An ordinary scale would give ' + two(lin) + ' bp, which is too long.'] });
    },
    count: function(r){
      for(;;){
        var shape = r() < 0.5 ? 'circle' : 'line', hide = r() < 0.55, nb = r.int(1, 3), bs = [], i; for(i = 0; i < nb; i++) bs.push(r.int(5, 45)); if(shape === 'circle' && nb === 1 && !hide) continue;
        bs = uniq(bs).reverse(); if(bs.length !== nb || !apart(bs, 3)) continue; var ls = bs.slice(), tw = null; if(hide){ tw = r.pick(bs); ls.push(tw); } var L = ls.reduce(function(s, x){ return s + x; }, 0), gap = L - bs.reduce(function(s, x){ return s + x; }, 0); if(L < 25 || L > 98) continue;
        // only one way to fill the missing length with a few more pieces of the sizes seen
        var ways = 0, go = function(k, left, m){ if(!left) { ways++; return; } if(k === bs.length || !m) return; for(var q = 0; q * bs[k] <= left && q <= m; q++) go(k + 1, left - q * bs[k], m - q); }; if(gap){ go(0, gap, 4); if(ways !== 1) continue; }
        ls.sort(function(a, b){ return b - a; }); var cuts = shape === 'circle' ? ls.length : ls.length - 1; if(cuts < 1 || cuts > 4) continue;
        var at = 0, c = M.shuffle(r, ls).map(function(x){ var y = at; at += x; return y; }); if(shape === 'line') c = c.slice(1); var nm = r.pick(PAIRS)[0], st = { shape: shape, L: L, A: sorted(c), B: [], names: [nm, ''] };
        return base('count', 'restriction-cloning', { st: st, lane: 'A', key: cuts, answer: String(cuts), seen: bs, twin: tw, naive: shape === 'circle' ? nb : nb - 1, practice: '5', level: 'analyze', diff: hide ? 3 : 2,
          text: A_(st) + ' After a full cut with ' + nm + ', the gel shows ' + (nb > 1 ? 'bands at ' + list(bs) + ' kb' : 'one band, at ' + kb(bs[0]) + ' kb') + '. How many ' + nm + ' sites does it have?', todo: 'Add up the pieces before you count.',
          options: ['1', '2', '3', '4'].map(function(k){ return { key: k, t: k }; }),
          hints: [bs.length > 1 ? 'The bands add up to ' + kb(L - gap) + ' kb. Is that the whole ' + kb(L) + ' kb?' : 'The band is ' + kb(bs[0]) + ' kb. Is that the whole ' + kb(L) + ' kb?', (tw ? 'The missing ' + kb(tw) + ' kb is a second piece hiding in the ' + kb(tw) + ' kb band. ' : 'Nothing is missing, so each band is one piece. ') + RULE[shape]],
          solution: [tw ? 'The bands add up to ' + kb(L - gap) + ' kb, but the DNA is ' + kb(L) + ' kb. ' + kb(gap) + ' kb is missing.' : 'The bands add up to ' + kb(L) + ' kb, so nothing is hidden.', tw ? 'Two pieces of ' + kb(tw) + ' kb share one band, which is brighter. That makes ' + NUM[ls.length] + ' pieces.' : 'That makes ' + NUM[ls.length] + ' pieces.', RULE[shape] + ' So ' + nm + ' cuts ' + times(cuts) + '.'] });
      }
    },
    map: function(r){
      for(;;){
      var shape = r() < 0.65 ? 'circle' : 'line', na = shape === 'circle' ? 2 : r.int(1, 2), nb = shape === 'circle' ? r.int(1, 2) : 1, st = randomDna(r, shape, na, nb, 2.6), n = st.names, a = lens(digest(st, 'A')), b = lens(digest(st, 'B')), ab = lens(digest(st, 'AB'));
      // the pieces of A that B cuts; none of them may be back, by chance, among the double digest's lengths
      var gone = digest(st, 'A').filter(function(p){ return st.B.some(function(x){ var q = (x - p.from + st.L) % st.L; return q > 0 && q < p.len; }); }).map(function(p){ return p.len; }).sort(function(x, y){ return y - x; });
      if(gone.some(function(g){ return ab.some(function(x){ return Math.abs(x - g) < 2; }); })) continue;
      var begin = { shape: shape, L: st.L, A: [Math.round(st.L * 0.5)], B: [Math.round(st.L * 0.75)], names: n.slice() };
      if(['A', 'B', 'AB'].every(function(k){ return !looks(lens(digest(begin, k)), lens(digest(st, k))); })) continue;
      return base('map', 'restriction-cloning', { st: st, start: begin, goal: { A: a, B: b, AB: ab }, key: ab, practice: '5', level: 'analyze', diff: 3,
        text: A_(st) + ' The gel shows ' + n[0] + ', ' + n[1] + ' and both together. Place the sites so that your pieces match.', todo: 'Set how many sites each enzyme has, drag them into place, then press Check.',
        hints: [RULE[shape] + ' So ' + n[0] + ' has ' + na + ' site' + (na > 1 ? 's' : '') + ' and ' + n[1] + ' has ' + nb + '.', 'Set ' + n[0] + ' first: ' + plus(a) + '. Then see which of its pieces ' + (gone.length > 1 ? 'are' : 'is') + ' missing from the double cut: ' + list(gone) + '. ' + n[1] + ' cuts there.'],
        solution: [n[0] + ' gives ' + NUM[a.length] + ' piece' + (a.length > 1 ? 's' : '') + ', so ' + NUM[na] + ' site' + (na > 1 ? 's' : '') + '. ' + n[1] + ' gives ' + NUM[b.length] + ', so ' + NUM[nb] + '.', 'With both, the ' + list(gone) + ' kb piece' + (gone.length > 1 ? 's of ' : ' of ') + n[0] + (gone.length > 1 ? ' are' : ' is') + ' gone. ' + n[1] + ' cuts inside.', 'Both together give ' + list(ab) + ' kb, which add up to ' + kb(st.L) + '.', shape === 'circle' ? 'Turned around or read the other way, the circle is the same map.' : 'Read from the other end, the line is the same map.'] });
      }
    },
    orient: function(r){
      for(;;){
        var P = r.int(30, 60), g = r.int(12, 28), a = r.int(4, 14), b = r.int(2, g - 2), nm = r.pick(PAIRS)[0], T = P + g, left = lens([{ len: a + b }, { len: T - a - b }]), right = lens([{ len: a + g - b }, { len: T - a - g + b }]); if(Math.abs(g - 2 * b) < 4 || !looks(left, right) || !apart(left, 2.4) || !apart(right, 2.4) || !looks(left, [P]) || Math.min(left[1], right[1]) < 3) continue;
        var key = r.pick(['left', 'right', 'left', 'right', 'none']), seen = key === 'left' ? left : key === 'right' ? right : [P], j = Math.round(T - g / 2), at = function(x){ return ((x % T) + T) % T; };
        var full = { shape: 'circle', L: T, A: sorted([at(j - a), at(key === 'right' ? j + g - b : j + b)]), B: [], names: [nm, ''] }, empty = { shape: 'circle', L: P, A: [at(P - a)], B: [], names: [nm, ''] };
        return base('orient', 'restriction-cloning', { st: { shape: 'circle', L: T, A: [at(j - a)], B: [], names: [nm, ''] }, gene: { from: j, len: g }, after: key === 'none' ? empty : full, dir: key, seen: seen, key: key, answer: key, parts: { P: P, G: g, a: a, b: b }, lane: 'A', cases: { left: left, right: right, none: [P] }, practice: '5', level: 'analyze', diff: 3,
          text: 'A ' + kb(g) + ' kb gene was joined into a ' + kb(P) + ' kb plasmid. ' + nm + ' cuts the plasmid once, ' + kb(a) + ' kb to the left of the join, and the gene once, ' + kb(b) + ' kb from its start. The gel shows one colony’s plasmid cut with ' + nm + '. What does this colony have?', todo: 'Work out the pieces for each case, then compare with the gel.',
          options: [{ key: 'left', t: 'The gene, with its start on the left' }, { key: 'right', t: 'The gene, with its start on the right' }, { key: 'none', t: 'The plasmid closed again without the gene' }],
          hints: ['With the gene the whole circle is ' + kb(T) + ' kb. Without it, ' + kb(P) + ' kb. What do the bands add up to?', 'Start on the left: the two sites are ' + kb(a) + ' + ' + kb(b) + ' = ' + kb(a + b) + ' kb apart. Now find how far apart they are the other way around.'],
          solution: ['Start on the left: ' + kb(a) + ' + ' + kb(b) + ' = ' + kb(a + b) + ' kb between the sites, and ' + kb(T - a - b) + ' for the rest.', 'Start on the right: the site is ' + kb(g) + ' − ' + kb(b) + ' = ' + kb(g - b) + ' kb from the left join. ' + kb(a) + ' + ' + kb(g - b) + ' = ' + kb(a + g - b) + ', and ' + kb(T - a - g + b) + ' for the rest.', 'No gene: one site in a circle gives one piece of ' + kb(P) + ' kb.', 'The gel shows ' + list(seen) + ' kb.'] });
      }
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function check(p, a){
    if(p.type === 'pieces'){
      var x = readSizes(a); if(x == null) return { blank: true, why: ['Type the lengths of the pieces in kb.'] }; if(!Array.isArray(x)) return { blank: true, why: ['Type only the lengths, with spaces or commas between them, such as 2.5, 1.2.'] };
      if(same(x, p.key, 0.5)) return { ok: true, why: [] };
      if(same(x, p.wrong.shape, 0.5)) return { ok: false, why: [p.st.shape === 'circle' ? 'That treats the circle as a line. Nothing breaks it at 0, so the first and last of those pieces are one.' : 'That joins the two ends, as if the DNA were a circle. In a line they are two separate pieces.'] };
      if(same(x, p.wrong.pos, 0.5)) return { ok: false, why: ['Those are the positions of the sites. The pieces are the stretches between them.'] };
      if(x.length !== p.key.length) return { ok: false, why: ['You have ' + x.length + ' length' + (x.length > 1 ? 's' : '') + '. ' + RULE[p.st.shape]] };
      var s = x.reduce(function(t, v){ return t + v; }, 0); if(Math.abs(s - p.st.L) > 0.6) return { ok: false, why: ['Your pieces add up to ' + kb(s) + ' kb, but the DNA is ' + kb(p.st.L) + ' kb.'] };
      return { ok: false, why: ['The number and the total are right, but not every length. Put the positions in order and subtract neighbors again.'] };
    }
    if(p.type === 'size'){
      x = readBp(a); if(x == null) return { blank: true, why: ['Type a length in bp.'] }; if(isNaN(x) || x <= 0) return { blank: true, why: ['Type one number, such as 1,700.'] }; var off = function(v){ return Math.abs(Math.log(x / v)); };
      if(off(p.key) <= Math.log(1 + TOL)) return { ok: true, why: [] }; if(off(p.key * 1000) < 0.1 || off(p.key / 1000) < 0.1 || off(p.key * 10) < 0.1 || off(p.key / 10) < 0.1) return { ok: false, why: ['The digits are right, but count the zeros. Your piece lies between the two ladder bands.'] };
      var h = p.slips.filter(function(m){ return off(m.value) <= 0.05; })[0]; if(h) return { ok: false, why: [h.why] };
      if(off(p.key) <= 2 * TOL) return { ok: false, why: ['Close. Keep two decimals in each log, and round at the end.'] };
      return { ok: false, why: ['Not yet. Follow your band across to the graph, then go down to the size. Each thin line is a new number, and they are not evenly spaced.'] };
    }
    if(p.type === 'map'){
      if(!a) return { blank: true, why: ['Place the sites first.'] }; var n = p.st.names, w = [], got = {}; ['A', 'B', 'AB'].forEach(function(k){ got[k] = lens(digest(a, k)); });
      var circle = p.st.shape === 'circle', none = function(k){ return circle && !cutsOf(a, k).length; }; // an uncut circle is no band of that length
      var good = function(k){ return !none(k) && same(got[k], p.goal[k], 1); };
      if(['A', 'B', 'AB'].every(good)) return { ok: true, why: [] };
      ['A', 'B'].forEach(function(k, i){ if(!good(k)) w.push(got[k].length !== p.goal[k].length || none(k) ? n[i] + ' should give ' + NUM[p.goal[k].length] + ' piece' + (p.goal[k].length > 1 ? 's' : '') + '. ' + RULE[p.st.shape] : 'With ' + n[i] + ' you get ' + plus(got[k]) + '. The gel shows ' + plus(p.goal[k]) + '.'); });
      // on a line the first enzyme's pieces can be right but in an order that no place of the second one can fit
      if(!w.length && !circle && !Array.from({ length: p.st.L }).some(function(x, u){ var t = clone(a); t.B = [u]; return u && a.A.indexOf(u) < 0 && ['A', 'B', 'AB'].every(function(k){ return same(lens(digest(t, k)), p.goal[k], 1); }); })) w.push('Each enzyme alone matches, but no place for ' + n[1] + ' gives the lane with both. The ' + n[0] + ' pieces must lie in another order along the line. Move the ' + n[0] + ' sites.');
      if(!w.length) w.push('Each enzyme alone matches. Together you get ' + plus(got.AB) + ', and the gel shows ' + plus(p.goal.AB) + '. Move ' + (a.B.length > 1 ? 'the ' + n[1] + ' sites' : n[1]) + (circle && a.B.length > 1 ? ' around the circle together.' : '.'));
      return { ok: false, why: w };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'lane') return { ok: false, why: [p.whys[+a]] };
    if(p.type === 'orient') return { ok: false, why: [a === 'none' ? 'Without the gene there would be one piece of ' + kb(p.parts.P) + ' kb.' : 'That way around you would see ' + list(p.cases[a]) + ' kb.'] };
    var k = +a; if(p.twin && k === p.naive) return { ok: false, why: ['The bands do not add up to ' + kb(p.st.L) + ' kb. Something is hiding.'] };
    return { ok: false, why: [k === p.key + (p.st.shape === 'line' ? 1 : -1) ? 'You may have mixed up pieces and cuts. ' + RULE[p.st.shape] : 'Count the pieces first, and check that they add up to ' + kb(p.st.L) + ' kb.'] };
  }
  M.register('gelLab', { LADDER: LADDER, LADDERS: LADDERS, dist: dist, size: size, pieces: pieces, bands: bands, whole: whole, cutsOf: cutsOf, digest: digest, lens: lens, start: start, clone: clone, kb: kb, list: list, comma: comma, two: two, chain: chain, chainRead: chainRead, readSizes: readSizes, readBp: readBp, TYPES: TYPES, TOL: TOL, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
