/* Confounder Lab model: NtrMath.confounderLab (docs/tools-v2-confounder-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/confounder-lab.mjs) and the test run this code.
   The idea of the model is Introductory Psychology's IpsMath.confounding (a third variable moves both; hold it still and read what is
   left: gone, less, same or turned; then let a coin set one of the two). There it is a cloud of dots and r. Here it is a cohort: yes or
   no for the food, the habit and the disease, so counts, risks and risk ratios.

   A story: { share: [without, with], risk: [[a, b], [c, d]], other: [[..],[..]], step }
     share   percent of each diet group that has the habit (group 0 does without the food, group 1 has it)
     risk    percent who get the disease: risk[habit][food]
     other   the shares of two more traits, which change nothing
     step    true: the food changes the habit (a step on the way), so it is no confounder
   people(story)              200 people, 100 a group: { d, t: [3 yes/no], y, u, m }. Counts are exact, never luck
   table(L, k)                risks by diet group, in all (k null) or split by trait k: [{ yes, g: [{ n, y, p }, { n, y, p }], rr }]
   verdict(story)             what sorting by the habit does to the link: gone, less, same, turned
   trial(story, n, r)         chance deals the food to n people (20, 200 or 20,000): { arms: [{ n, y, p, c }, ..], diff, rr }
   says, saysTrial            the sentence under the picture
   generate(r, type), check(p, answer)      Test yourself. TYPES */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  function tidy(x){ return +(+x).toFixed(6); }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 1 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function rat(x){ return num(x, x < 10 ? 1 : 0); }
  function often(x){ var t = rat(x); return t === '2' ? 'twice as often' : t === '0.5' ? 'half as often' : t + ' times as often'; }
  function fits(st){ return st.risk[1][0] > st.risk[0][0] ? ['smoke', 'age'] : ['active']; } // smoking and age go with more disease here, exercise with less
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  function people(st){
    var L = [], d, c, i; if(st._p) return st._p;
    for(d = 0; d < 2; d++) for(c = 1; c >= 0; c--){ var n = Math.round(c ? st.share[d] : 100 - st.share[d]); for(i = 0; i < n; i++){ var u = (i + 0.5) / n * 100; L.push({ d: d, t: [!!c, false, false], u: u, y: u < st.risk[c][d], m: 0 }); } }
    // two more traits, dealt evenly among sick and well, so they cannot make or hide the link
    [1, 2].forEach(function(k){ for(d = 0; d < 2; d++){ var s = st.other[k - 1][d] / 100, a = k === 1 ? 0.5 : 0.25; L.filter(function(p){ return p.d === d; }).forEach(function(p){ var b = a; a += s; p.t[k] = Math.floor(a + 1e-9) > Math.floor(b + 1e-9); }); } });
    // a step on the way depends on the food, so each person carries how easily it happens to them
    if(st.step) for(d = 0; d < 2; d++){ var Y = L.filter(function(p){ return p.d === d && p.t[0]; }), N = L.filter(function(p){ return p.d === d && !p.t[0]; }), s = st.share[d]; Y.forEach(function(p, j){ p.m = ((j * 7) % Y.length + 0.5) / Y.length * s; }); N.forEach(function(p, j){ p.m = s + ((j * 7) % N.length + 0.5) / N.length * (100 - s); }); }
    L.forEach(function(p, j){ p.i = j; }); return (st._p = L);
  }
  function cell(L){ var y = L.filter(function(p){ return p.y; }).length; return { n: L.length, y: y, p: L.length ? y / L.length * 100 : 0 }; }
  function table(L, k){ return (k == null ? [null] : [true, false]).map(function(v){ var g = [0, 1].map(function(d){ return cell(L.filter(function(p){ return p.d === d && (v === null || p.t[k] === v); })); }); return { yes: v, g: g, rr: g[0].p ? g[1].p / g[0].p : NaN }; }); }
  function crude(st){ var p = [0, 1].map(function(d){ return (st.share[d] * st.risk[1][d] + (100 - st.share[d]) * st.risk[0][d]) / 100; }); return { p: p, rr: p[1] / p[0] }; }
  function within(st){ return [1, 0].map(function(c){ return st.risk[c][1] / st.risk[c][0]; }); }
  function verdict(st){ var a = crude(st).rr, w = within(st), m = Math.sqrt(w[0] * w[1]), la = Math.log(a), lm = Math.log(m); return Math.abs(lm) < 0.02 ? (Math.abs(la) < 0.02 ? 'same' : 'gone') : la * lm < 0 || Math.abs(la) < 0.08 ? 'turned' : Math.abs(la - lm) < 0.02 ? 'same' : Math.abs(lm) < Math.abs(la) ? 'less' : 'more'; }
  // the risks a trial would find with endless people: chance gives both groups the same habits, unless the food itself changes the habit
  function truth(st){ var s = (st.share[0] + st.share[1]) / 2; return [0, 1].map(function(d){ var q = st.step ? st.share[d] : s; return (q * st.risk[1][d] + (100 - q) * st.risk[0][d]) / 100; }); }
  function deal(st, n, r){ // who gets the food, person by person: the people of the picture, or the first 20 of them in a random order
    var L = people(st), ix = M.shuffle(r, L.map(function(p, i){ return i; })); if(n < 200) ix = ix.slice(0, n); return ix.map(function(i, k){ var p = L[i], d = k < ix.length / 2 ? 1 : 0, c = st.step ? p.m < st.share[d] : p.t[0], u = r() * 100; return { i: i, d: d, t: [c, p.t[1], p.t[2]], y: u < st.risk[c ? 1 : 0][d] }; });
  }
  function trial(st, n, r){
    if(n <= 200){ var L = deal(st, n, r), arms = [0, 1].map(function(d){ var a = L.filter(function(p){ return p.d === d; }), o = cell(a); o.c = a.filter(function(p){ return p.t[0]; }).length; return o; }); return { size: n, L: L, arms: arms, diff: arms[1].p - arms[0].p, rr: arms[0].y ? arms[1].p / arms[0].p : NaN }; }
    // 20,000 people: 10,000 a group, the counts drawn from a normal curve with the spread of a binomial. The picture shows 200 of them, in the same shares
    var h = n / 2, S = (st.share[0] + st.share[1]) / 200, bin = function(m, q){ return Math.max(0, Math.min(m, Math.round(m * q + Math.sqrt(m * q * (1 - q)) * M.normal(r, 0, 1)))); }, A = [0, 1].map(function(d){ var c = bin(h, st.step ? st.share[d] / 100 : S), y1 = bin(c, st.risk[1][d] / 100), y0 = bin(h - c, st.risk[0][d] / 100); return { n: h, y: y1 + y0, p: (y1 + y0) / h * 100, c: c }; });
    var P = [], perm = M.shuffle(r, people(st).map(function(p, i){ return i; })); A.forEach(function(a, d){ var y = Math.round(a.p), c = Math.round(a.c / h * 100), hi = st.risk[1][d], lo = st.risk[0][d], cy = Math.max(0, y - (100 - c), Math.min(c, y, Math.round(y * (c * hi) / Math.max(1e-9, c * hi + (100 - c) * lo)))); for(var i = 0; i < 100; i++){ var sick = i < y, yes = sick ? i < cy : i - y < c - cy; P.push({ i: perm[d * 100 + i], d: d, t: [yes, false, false], y: sick }); } });
    return { size: n, L: P, arms: A, diff: A[1].p - A[0].p, rr: A[1].p / A[0].p };
  }
  function flat(n, y1, y0){ // a study as it is told in a problem, for the picture: every person up to 100 a group, else 100 that stand for all
    var m = Math.min(100, n), L = []; [y0, y1].forEach(function(y, d){ var k = Math.round(y / n * m); for(var i = 0; i < m; i++) L.push({ i: d * 100 + i, d: d, t: [false, false, false], y: i < k }); }); return { size: 2 * n, L: L, arms: [{ n: n, y: y0, p: y0 / n * 100, c: 0 }, { n: n, y: y1, p: y1 / n * 100, c: 0 }], diff: (y1 - y0) / n * 100 };
  }
  // how often chance alone gives a gap at least this large, when the same y sick people are dealt into two groups of n (exact)
  function luck(n, a, b){ var y = a + b, N = 2 * n, lf = [0], i; for(i = 1; i <= N; i++) lf.push(lf[i - 1] + Math.log(i)); var C = function(m, k){ return lf[m] - lf[k] - lf[m - k]; }, s = 0; for(i = Math.max(0, y - n); i <= Math.min(n, y); i++) if(Math.abs(2 * i - y) >= Math.abs(a - b) - 1e-9) s += Math.exp(C(n, i) + C(n, y - i) - C(N, y)); return Math.min(1, s); }

  /* ---- Explore. Everything is invented. left: the group with d = 1 */
  var TR = {
    smoke: { id: 'smoke', tab: 'Smoking', yes: 'Smoke', no: 'Do not smoke', ys: 'smokers', ns: 'people who do not smoke', it: 'smoking', thing: 'smoke' },
    active: { id: 'active', tab: 'Exercise', yes: 'Exercise', no: 'Do not exercise', ys: 'people who exercise', ns: 'people who do not', it: 'exercise', thing: 'exercise' },
    age: { id: 'age', tab: 'Age', yes: '60 and older', no: 'Under 60', ys: 'older people', ns: 'younger people', it: 'age', thing: 'are 60 or older' },
    bp: { id: 'bp', tab: 'Blood pressure', yes: 'High blood pressure', no: 'Normal pressure', ys: 'people with high blood pressure', ns: 'people with normal pressure', it: 'blood pressure', thing: 'have high blood pressure' } };
  var CASES = [
    { id: 'dessert', tab: 'No dessert', g1: 'Skip dessert', g0: 'Eat dessert', sub: 'people who skip dessert', do1: 'skipping dessert', dis: 'a lasting cough', traits: ['smoke', 'active', 'age'], share: [20, 60], risk: [[10, 10], [50, 50]], other: [[40, 60], [50, 50]] },
    { id: 'beans', tab: 'Sun beans', g1: 'Eat sun beans', g0: 'Eat none', sub: 'people who eat sun beans', do1: 'eating sun beans', dis: 'disease K', traits: ['age', 'smoke', 'active'], share: [30, 75], risk: [[20, 16], [50, 40]], other: [[30, 30], [50, 40]] },
    { id: 'soup', tab: 'Fern soup', g1: 'Eat fern soup', g0: 'Eat none', sub: 'people who eat fern soup', do1: 'eating fern soup', dis: 'disease P', traits: ['active', 'smoke', 'age'], share: [20, 80], risk: [[40, 30], [20, 15]], other: [[25, 25], [40, 50]] },
    { id: 'kelp', tab: 'Ginger kelp', g1: 'Eat ginger kelp', g0: 'Eat none', sub: 'people who eat ginger kelp', do1: 'eating ginger kelp', dis: 'disease M', traits: ['smoke', 'active', 'age'], share: [40, 40], risk: [[15, 30], [25, 50]], other: [[60, 40], [50, 50]] },
    { id: 'salt', tab: 'Salty snacks', g1: 'Eat salty snacks', g0: 'Eat none', sub: 'people who eat salty snacks', do1: 'eating salty snacks', dis: 'heart trouble', traits: ['bp', 'smoke', 'age'], share: [20, 60], risk: [[10, 10], [50, 50]], other: [[30, 30], [50, 50]], step: true }];
  function trait(c, k){ return TR[c.traits[k]]; }
  function pc(x){ return num(x, 0) + '%'; }
  function says(c, k){
    var L = people(c), a = table(L, null)[0], A = '[[sick|' + pc(a.g[1].p) + ']]', B = '[[sick|' + pc(a.g[0].p) + ']]';
    if(k == null) return cap(c.sub) + ' get ' + c.dis + ' ' + (Math.abs(a.rr - 1) < 0.05 ? 'about as often' : often(a.rr)) + ' as the others: ' + A + ' against ' + B + '. Is it the food? The two groups may differ in other ways, so sort them.';
    var t = trait(c, k), T = table(L, k), v = k ? 'same' : verdict(c), q = T.map(function(x){ return pc(x.g[1].p) + ' against ' + pc(x.g[0].p); }), lead = 'Among [[habit|' + t.ys + ']] it is ' + q[0] + ', among [[habit|' + t.ns + ']] ' + q[1] + '. ';
    if(v === 'gone') return lead + (c.step ? 'The link is gone, but the snacks raise blood pressure. That is a step on the way, not a confounder, and sorting by it hides a real cause.' : 'Like compared with like, the link is gone. ' + cap(t.it) + ' had made it.');
    if(v === 'turned') return lead + 'Now ' + c.do1 + ' looks better, not worse. ' + cap(t.it) + ' had hidden that.';
    if(v === 'less') return lead + 'The gap is smaller, but still there. ' + cap(t.it) + ' had made part of it.';
    return lead + 'The gap is still there, so ' + t.it + ' did not make it.';
  }
  function saysTrial(c, o){
    if(!o) return 'Now nobody chooses. Chance deals out who gets which diet, so ' + (c.step ? 'habits' : trait(c, 0).it) + ' and everything else, even what nobody measured, should end up about equal. Deal.';
    var t = trait(c, 0), D = truth(c), d = o.diff, real = Math.abs(D[1] - D[0]) > 1, A = o.arms, s = 'Chance dealt ' + num(o.size) + ' people: [[sick|' + num(A[1].p, o.size > 200 ? 1 : 0) + '%]] against [[sick|' + num(A[0].p, o.size > 200 ? 1 : 0) + '%]] get ' + c.dis + '. ', c1 = Math.round(A[1].c / A[1].n * 100), c0 = Math.round(A[0].c / A[0].n * 100);
    if(o.size === 20) return s + 'With 10 in each group, luck alone moves this a lot. Deal again and watch the marks jump.';
    var bal = c.step ? '' : cap(t.ys) + ' are now [[habit|' + c1 + '%]] and [[habit|' + c0 + '%]] of the groups. ';
    if(o.size > 200) return s + bal + 'So ' + c.do1 + ' itself ' + (real ? (D[1] > D[0] ? 'raises' : 'lowers') + ' the risk' + (c.step ? ', by way of blood pressure.' : '.') : 'changes nothing.');
    return s + bal + 'With 100 in each group, luck still moves the gap by several points.';
  }

  /* ================================================================ Test yourself */
  var T0 = 'nutrition-research';
  var TYPES = [{ value: 'find', label: 'Find the hidden habit' }, { value: 'inside', label: 'Risk inside a group' }, { value: 'after', label: 'What sorting does' }, { value: 'role', label: 'Confounder or not' }, { value: 'claim', label: 'A fair headline' }, { value: 'luck', label: 'Cause or luck' }];
  var FOODS = [['marsh tea', 'drink'], ['moss bread', 'eat'], ['blue lentils', 'eat'], ['cave cheese', 'eat'], ['cloud nuts', 'eat'], ['river plums', 'eat'], ['star melon', 'eat'], ['red barley', 'eat'], ['dune honey', 'eat'], ['pepper kale', 'eat']], DIS = ['D', 'H', 'K', 'M', 'P', 'R', 'S', 'T'];
  function setup(r){ var f = r.pick(FOODS); return { f: f[0], e: f[1], dis: 'disease ' + r.pick(DIS), years: r.pick([5, 8, 10, 12, 15, 20]) }; }
  function mk(w, traits, st){ return { id: 'q', tab: '', g1: cap(w.e) + ' ' + w.f, g0: cap(w.e) + ' none', sub: 'people who ' + w.e + ' ' + w.f, do1: w.e + 'ing ' + w.f, dis: w.dis, traits: traits, share: st.share, risk: st.risk, other: st.other || [[50, 50], [40, 40]], step: st.step }; }
  var SH = [20, 25, 30, 40, 50, 60, 70, 75, 80], RK = [5, 10, 12, 15, 16, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60];
  function whole(st){ for(var d = 0; d < 2; d++) for(var c = 0; c < 2; c++){ var x = (c ? st.share[d] : 100 - st.share[d]) * st.risk[c][d] / 100; if(Math.abs(x - Math.round(x)) > 1e-9 || x < 2) return false; } return true; }
  function story(r, want){ // a cohort with whole counts in which sorting by the habit does what is wanted
    for(var g = 0; g < 40000; g++){
      var q = want === 'gone' ? 1 : r.pick([0.5, 0.6, 0.75, 0.8, 1.25, 1.5, 2]), s0 = r.pick(SH), s1 = want === 'same' ? s0 : r.pick(SH), a = r.pick(RK), b = r.pick(RK), st = { share: [s0, s1], risk: [[a, tidy(a * q)], [b, tidy(b * q)]] }; if(Math.max(b, b * q, a, a * q) > 65 || Math.max(a, b) < 1.8 * Math.min(a, b) || !whole(st)) continue;
      var k = crude(st), R = k.rr, gap = Math.abs(k.p[1] - k.p[0]), la = Math.log(R), lm = Math.log(q); if(want !== 'turned' && (gap < 8 || Math.abs(la) < 0.3)) continue;
      if(want === 'less' && !(la * lm > 0 && Math.abs(la) > 1.5 * Math.abs(lm))) continue; if(want === 'turned' && !(la * lm < 0 && Math.abs(la) > 0.16 && gap > 4 && Math.abs(lm) > 0.2)) continue; if(verdict(st) !== want) continue; return st;
    }
    throw new Error('confounder-lab: no story for ' + want);
  }
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function facts(c, k, m){ var T = table(people(c), k), t = k == null ? null : trait(c, k); return T.map(function(x){ return { name: t ? (x.yes ? t.yes : t.no) : 'Everyone', g: x.g.map(function(q){ return { n: q.n * m, y: q.y * m }; }) }; }); }
  function slips(key, tol, L){ return L.filter(function(m){ return isFinite(m.value) && m.value > 0 && Math.abs(m.value - key) > 2.01 * tol; }); }
  function swap(c, to){ // put the habit that matters in place `to` of the three, so its place gives nothing away
    if(!to) return c; var o = {}, x; for(x in c) if(x !== '_p') o[x] = c[x]; o.traits = c.traits.slice(); o.traits[0] = c.traits[to]; o.traits[to] = c.traits[0]; o._p = people(c).map(function(p){ var t = p.t.slice(); t[0] = p.t[to]; t[to] = p.t[0]; return { d: p.d, t: t, y: p.y, u: p.u, m: p.m, i: p.i }; }); o.main = to; return o;
  }
  var GEN = {
    find: function(r){
      var w = setup(r), want = r.pick(['gone', 'gone', 'gone', 'turned', 'same']), st = story(r, want), h0 = r.pick(fits(st)), tr = [h0].concat(M.shuffle(r, ['smoke', 'active', 'age'].filter(function(x){ return x !== h0; }))); st.other = [[r.pick([30, 40, 50, 60]), r.pick([30, 40, 50, 60])], [r.pick([30, 40, 50, 60]), r.pick([30, 40, 50, 60])]];
      var to = r.int(0, 2), c = swap(mk(w, tr, st), to), key = want === 'same' ? 'none' : tr[0], T = trait(c, to), O = tr.map(function(x){ return [x, cap(TR[x].it)]; }).concat([['none', 'None of the three']]), W = {}, a = table(people(c), null)[0];
      tr.forEach(function(x){ var k = c.traits.indexOf(x), q = table(people(c), k); W[x] = 'Sort by ' + TR[x].it + ' and look: ' + q.map(function(y){ return pc(y.g[1].p) + ' against ' + pc(y.g[0].p); }).join(', and ') + '. The gap has not moved much from ' + pc(a.g[1].p) + ' against ' + pc(a.g[0].p) + '.'; }); W.none = 'One of them does change the picture. Try each button once.';
      return { type: 'find', topic: T0, practice: '3', level: 'analyze', diff: 2, c: c, want: want, answer: key, key: key, free: true, sort: null, end: want === 'same' ? null : to, options: opts(r, O), whys: W,
        text: cap(c.sub) + ' get ' + w.dis + ' ' + often(a.rr) + ' as people who ' + w.e + ' none. Which habit made or hid something here?', todo: 'Sort the people under the picture as often as you like, then answer. An invented town.',
        hints: ['A confounder changes the gap when you compare like with like.', 'Press each of the three buttons and read the two bars in every row.'],
        solution: want === 'same' ? ['However you sort, the ratio stays near ' + rat(a.rr) + '.', 'None of these three made the link. It may be the food, or something that nobody asked about.'] : ['Sorted by ' + T.it + ', the ratios are ' + within(st).map(function(x){ return rat(x); }).join(' and ') + ' in place of ' + rat(a.rr) + '.', want === 'gone' ? cap(T.it) + ' had made the whole link.' : cap(T.it) + ' had hidden it: like against like, the food goes the other way.', 'The other two leave the gap as it was.'] };
    },
    inside: function(r){
      var w = setup(r), st = story(r, r.pick(['gone', 'less', 'turned'])), c = mk(w, [r.pick(fits(st)), 'smoke', 'age'], st), m = r.pick([5, 10, 20, 25]), F = facts(c, 0, m), t = trait(c, 0), row = r.int(0, 1), ask = r.pick(['risk', 'rr', 'crude']), g = r.int(0, 1), A = F[row].g, all = facts(c, null, m)[0].g;
      var key = ask === 'risk' ? A[g].y / A[g].n * 100 : ask === 'rr' ? (A[1].y / A[1].n) / (A[0].y / A[0].n) : (all[1].y / all[1].n) / (all[0].y / all[0].n), tol = ask === 'risk' ? 0.51 : 0.051, grp = row ? t.ns : t.ys, has = 'who ' + w.e + ' ' + w.f, p1 = A[1].y / A[1].n * 100, p0 = A[0].y / A[0].n * 100;
      if(row === 1 && t.id === 'active') grp = 'people who do not exercise';
      return { type: 'inside', topic: T0, practice: '2', level: 'apply', diff: ask === 'risk' ? 2 : 3, c: c, m: m, ask: ask, row: row, g: g, key: key, tol: tol, unit: ask === 'risk' ? '%' : '', lab: ask === 'risk' ? 'Risk' : 'Risk ratio', table: F, sort: null, end: ask === 'crude' ? null : 0,
        text: ask === 'risk' ? 'Look only at ' + grp + '. What percent of those ' + (g ? has : 'who ' + w.e + ' none') + ' get ' + w.dis + '?' : ask === 'rr' ? 'Look only at ' + grp + '. What is the risk ratio for ' + w.dis + ', ' + w.f + ' against none?' : 'Take everyone together. What is the risk ratio for ' + w.dis + ', ' + w.f + ' against none?', todo: 'An invented cohort, followed for ' + w.years + ' years. ' + (ask === 'risk' ? 'A whole percent is enough.' : 'One decimal is enough.'),
        slips: slips(key, tol, ask === 'risk' ? [{ value: A[1 - g].y / A[1 - g].n * 100, why: 'That is the other diet group. Read the column again.' }, { value: all[g].y / all[g].n * 100, why: 'That is for everyone in that column. Use only the row of ' + grp + '.' }, { value: A[g].y / (A[0].y + A[1].y) * 100, why: 'That is a share of the sick. Divide by all ' + num(A[g].n) + ' people of that group.' }, { value: A[g].y / all[g].n * 100, why: 'You divided by the whole column. Divide by the ' + num(A[g].n) + ' people of this row.' }, { value: A[g].y, why: 'That is the number of people. Divide it by ' + num(A[g].n) + '.' }] : ask === 'rr' ? [{ value: A[1].y / A[0].y, why: 'You divided the counts. The groups have different sizes, so work out each risk first.' }, { value: 1 / key, why: 'Turned around. Put the people ' + has + ' on top.' }, { value: (all[1].y / all[1].n) / (all[0].y / all[0].n), why: 'That is the ratio for everyone together. Use only the row of ' + grp + '.' }] : [{ value: all[1].y / all[0].y, why: 'You divided the counts. Divide each by its group first.' }, { value: 1 / key, why: 'Turned around. Put the people ' + has + ' on top.' }, { value: within(c)[0], why: 'That is the ratio inside one row. Add the two rows first.' }]),
        hints: [ask === 'crude' ? 'Add the two rows of each column first.' : 'Use one row only: ' + (row ? t.no : t.yes).toLowerCase() + '.', ask === 'risk' ? num(A[g].y) + ' of ' + num(A[g].n) + ' people.' : ask === 'rr' ? 'With: ' + num(A[1].y) + ' ÷ ' + num(A[1].n) + '. Without: ' + num(A[0].y) + ' ÷ ' + num(A[0].n) + '.' : 'With: ' + num(all[1].y) + ' ÷ ' + num(all[1].n) + '. Without: ' + num(all[0].y) + ' ÷ ' + num(all[0].n) + '.'],
        solution: ask === 'risk' ? [num(A[g].y) + ' ÷ ' + num(A[g].n) + ' = ' + num(key) + '%.', 'The other diet group in the same row: ' + num(g ? p0 : p1) + '%. That is the fair comparison.'] : ask === 'rr' ? [num(p1) + '% ÷ ' + num(p0) + '% = ' + num(key, 2) + '.', 'For everyone together it is ' + num(crude(c).rr, 2) + '. The rest came from ' + t.it + '.'] : ['With: ' + num(all[1].y) + ' of ' + num(all[1].n) + ', ' + num(crude(c).p[1]) + '%. Without: ' + num(all[0].y) + ' of ' + num(all[0].n) + ', ' + num(crude(c).p[0]) + '%.', num(crude(c).p[1]) + ' ÷ ' + num(crude(c).p[0]) + ' = ' + num(key, 2) + '. Inside the rows it is ' + within(c).map(function(x){ return num(x, 2); }).join(' and ') + '.'] };
    },
    after: function(r){
      var want = r.pick(['gone', 'less', 'same', 'turned']), w = setup(r), st = story(r, want), c = mk(w, [r.pick(fits(st)), 'smoke', 'age'], st), t = trait(c, 0), k = crude(c), q = within(c), O = { gone: 'The link is gone', less: 'Part of the link is left', same: 'The link stays as it was', turned: 'The link turns around' }, row = c.risk;
      var W = { gone: 'Work out the ratio inside each row. It is not 1: it is ' + q.map(function(x){ return num(x, 2); }).join(' and ') + '.', less: want === 'gone' ? 'Inside each row the two diets have the same risk. Nothing is left.' : want === 'same' ? 'Compare the ratios: ' + num(k.rr, 2) + ' for everyone, and the same in each row.' : 'Look which diet has the higher risk in each row, and which for everyone.', same: 'For everyone the ratio is ' + num(k.rr, 2) + '. In the rows it is ' + num(q[0], 2) + '.', turned: 'To turn around, the other diet would need the higher risk in each row. It does not have it.' };
      return { type: 'after', topic: T0, practice: '3', level: 'analyze', diff: 3, c: c, want: want, answer: want, key: want, rows: [['Everyone', k.p[1], k.p[0]], [t.yes, row[1][1], row[1][0]], [t.no, row[0][1], row[0][0]]], sort: null, end: 0, options: opts(r, Object.keys(O).map(function(x){ return [x, O[x]]; })), whys: W,
        text: 'The table gives the percent who get ' + w.dis + '. What happens to the link with ' + w.f + ' once you compare like with like, by ' + t.it + '?', todo: 'An invented cohort, followed for ' + w.years + ' years.',
        hints: ['Compare the two columns in the first row, then in each of the other rows.', 'Everyone: ' + num(k.p[1]) + ' ÷ ' + num(k.p[0]) + ' = ' + num(k.rr, 2) + '. Do the same for the rows below.'],
        solution: ['Everyone: ratio ' + num(k.rr, 2) + '. Inside the rows: ' + q.map(function(x){ return num(x, 2); }).join(' and ') + '.', { gone: 'A ratio of 1 means no difference, so ' + t.it + ' had made the whole link.', less: cap(t.it) + ' had made part of it. The rest may be the food, or another habit.', same: cap(t.it) + ' is spread alike over both diets (' + c.share[0] + '% and ' + c.share[1] + '%), so it could not make the link.', turned: cap(t.it) + ' had hidden it. Like against like, the food goes the other way.' }[want]] };
    },
    role: function(r){
      var kind = r.pick(['conf', 'conf', 'diet', 'dis', 'step']), w = setup(r), hab, t, st, g = 0, STEP = r.pick(['High blood pressure', 'High blood sugar', 'High cholesterol', 'Low iron']), name;
      do { st = kind === 'conf' || kind === 'step' ? story(r, 'gone') : kind === 'dis' ? story(r, 'same') : { share: r.pick([[20, 60], [30, 70], [25, 60], [40, 80], [60, 20], [70, 30], [75, 40]]), risk: r.pick([[[20, 40], [20, 40]], [[10, 30], [10, 30]], [[30, 10], [30, 10]], [[40, 20], [40, 20]], [[15, 30], [15, 30]]]) }; g++; } while(!whole(st) || kind === 'step' && !(st.share[1] > st.share[0] && st.risk[1][0] > st.risk[0][0]));
      hab = kind === 'step' ? 'bp' : kind === 'diet' ? r.pick(['smoke', 'active', 'age', 'bp']) : r.pick(fits(st).concat(st.risk[1][0] > st.risk[0][0] ? ['bp'] : [])); t = TR[hab]; name = hab === 'bp' ? STEP : null;
      var c = mk(w, [hab, 'smoke' === hab ? 'active' : 'smoke', 'age' === hab ? 'active' : 'age'], st); if(kind === 'step') c.step = true;
      var s = st.share, hi = [st.risk[1][0], st.risk[0][0]];
      var has = name ? name + ' is found in ' + s[1] + '% of those who ' + w.e + ' ' + w.f + ' and in ' + s[0] + '% of the others.' : s[1] + '% of those who ' + w.e + ' ' + w.f + ' ' + t.thing + ', and ' + s[0] + '% of the others.', nm = name ? name.toLowerCase() : t.it, who = name ? ['people with ' + nm, 'people without it'] : [t.ys, t.ns === 'people who do not' ? 'people who do not exercise' : t.ns];
      var risk = 'Among people who ' + w.e + ' no ' + w.f + ', ' + (hi[0] === hi[1] ? hi[0] + '% of ' + who[0] + ' get ' + w.dis + ', and just as many, ' + hi[1] + '%, of ' + who[1] : hi[0] + '% of ' + who[0] + ' get ' + w.dis + ', and ' + hi[1] + '% of ' + who[1]) + '.', first = kind === 'step' ? 'At the start nobody had it. A trial shows that ' + w.f + ' can bring it on.' : name ? 'All of them had it before they first tried ' + w.f + ', and the food does not change it.' : cap(w.f) + (/lentils|nuts|plums/.test(w.f) ? ' do' : ' does') + ' not change ' + (hab === 'age' ? 'anyone’s age.' : 'who ' + (hab === 'smoke' ? 'smokes.' : 'exercises.'));
      var O = { conf: 'Yes: it is linked with both', diet: 'No: it is linked only with the food', dis: 'No: it is linked only with the disease', step: 'No: it is a step from the food to the disease' }, link = Math.abs(s[0] - s[1]) > 0, ill = hi[0] !== hi[1];
      return { type: 'role', topic: T0, practice: '3', level: 'analyze', diff: 3, c: c, kind: kind, s: s, hi: hi, answer: kind, key: kind, sort: null, end: 0, label: name, options: opts(r, Object.keys(O).map(function(x){ return [x, O[x]]; })),
        text: has + ' ' + risk + ' ' + first + ' Can ' + nm + ' be a confounder of the link between ' + w.f + ' and ' + w.dis + '?', todo: 'An invented study.',
        whys: { conf: kind === 'step' ? 'It is linked with both, yes. But the food brings it on, so it lies on the way from one to the other.' : link ? 'Look at the disease: it is as common with it as without it (' + hi[0] + '%).' : 'Look at the diets: it is as common in both groups (' + s[0] + '%).', diet: ill ? 'It is linked with the disease too: ' + hi[0] + '% against ' + hi[1] + '%.' : '', dis: link ? 'It is linked with the food too: ' + s[1] + '% against ' + s[0] + '%.' : '', step: 'A step on the way would have to be brought on by ' + w.f + '. The text says that the food does not change it.' },
        hints: ['Ask two things: is it more common in one diet group? Is the disease more common with it?', 'Then ask what came first. Does the food bring it on?'],
        solution: ['With the food: ' + s[1] + '% against ' + s[0] + '%, so ' + (link ? 'linked.' : 'not linked.') + ' With the disease: ' + hi[0] + '% against ' + hi[1] + '%, so ' + (ill ? 'linked.' : 'not linked.'), { conf: 'Linked with both, and not brought on by the food: a confounder. Sorting by it takes the false link apart.', diet: 'It takes both links to make a false one. This one cannot.', dis: 'It takes both links to make a false one. Both diet groups have equally many, so it cannot tip the balance.', step: 'The food brings it on, and it brings on the disease. Sorting by it would hide what the food does.' }[kind]] };
    },
    claim: function(r){
      var kind = r.pick(['watch', 'watch', 'sorted', 'trial', 'trial', 'null']), w = setup(r), up = r() < 0.6, e = w.e, n = r.pick([4000, 6000, 8000, 12000, 20000]), a, b, t = TR[r.pick(['smoke', 'active'])]; do { b = r.pick([4, 5, 6, 8, 10, 12, 15, 20]); a = kind === 'null' ? b : r.pick([4, 5, 6, 8, 10, 12, 15, 20, 24, 30]); } while(kind === 'sorted' && (a % 2 || b % 2) || kind !== 'null' && (Math.abs(a - b) < 0.25 * Math.max(a, b) || a > b !== up || kind === 'trial' && Math.abs(a - b) / Math.sqrt((a + b) * (200 - a - b) * 2 / n) < 3.6 /* luck: under 1 in 1,000 */));
      var hd = a > b ? 'more' : 'less', V = a > b ? 'raises' : 'cuts', F = cap(w.f), pl = /lentils|nuts|plums/.test(w.f), v1 = pl ? V.replace(/s$/, '') : V, lk = pl ? 'are' : 'is', dow = pl ? 'do' : 'does', O = { link: F + ' ' + lk + ' linked with ' + hd + ' ' + w.dis, cause: F + ' ' + v1 + ' the risk of ' + w.dis, none: F + ' ' + dow + ' not change the risk of ' + w.dis, every: 'Everyone who ' + e + 's ' + w.f + ' will ' + (a > b ? 'get ' : 'be spared ') + w.dis }; if(kind === 'null') O.link = F + ' ' + lk + ' linked with more ' + w.dis, O.cause = F + ' ' + (pl ? 'raise' : 'raises') + ' the risk of ' + w.dis, O.every = 'Everyone who ' + e + 's ' + w.f + ' will be spared ' + w.dis;
      var key = kind === 'watch' || kind === 'sorted' ? 'link' : kind === 'trial' ? 'cause' : 'none', nums = a + '% of those who ' + e + ' ' + w.f + ' and ' + b + '% of the others ' + (kind === 'sorted' ? 'got ' : 'got ') + w.dis, S = { watch: 'Researchers asked ' + num(n) + ' adults what they eat and followed them for ' + w.years + ' years. ' + cap(nums) + '.', sorted: 'Researchers followed ' + num(n) + ' adults for ' + w.years + ' years. They compared ' + t.ys + ' only with ' + t.ys + ', and the rest only with the rest. In both comparisons about ' + nums + '. Nobody asked about sleep, income or other foods.', trial: 'Chance decided which of ' + num(n) + ' adults got ' + w.f + ' for ' + w.years + ' years. The others got a look-alike without it. ' + cap(nums) + '. Luck alone would give such a gap less than once in 1,000 trials.', 'null': 'Chance decided which of ' + num(n) + ' adults got ' + w.f + ' for ' + w.years + ' years. The others got a look-alike without it. In both groups ' + b + '% got ' + w.dis + '.' }[kind];
      var c0 = mk(w, [t.id, t.id === 'smoke' ? 'active' : 'smoke', 'age'], { share: [50, 50], risk: [[b, a], [b, a]] });
      return { type: 'claim', topic: T0, practice: '4', level: 'analyze', diff: 2, c: c0, kind: kind, a: a, b: b, n: n, answer: key, key: key, sort: null, end: kind === 'sorted' ? 0 : null, tr: kind === 'sorted' ? null : flat(n / 2, a * n / 200, b * n / 200), options: opts(r, Object.keys(O).map(function(x){ return [x, O[x]]; })),
        text: S + ' Which headline says all that the study allows, and no more?', todo: 'An invented study.',
        whys: { link: kind === 'null' ? 'The two groups came out alike, so there is no link to report.' : 'True, but this study can say more: chance made the groups, so they were alike in everything else.', cause: kind === 'null' ? 'The two groups came out alike.' : 'People chose their own food here. ' + (kind === 'sorted' ? 'Sorting deals only with what was asked. Something nobody asked about may differ.' : 'Those who ' + e + ' ' + w.f + ' may differ in other ways too.'), none: 'The two groups did not come out alike: ' + a + '% against ' + b + '%.', every: a > b ? 'Look at the numbers: ' + a + '% is far from everyone.' : a + '% of them still got it.' },
        hints: ['Who decided what each person ate: the person, or chance?', kind === 'null' ? 'Compare the two percentages.' : kind === 'trial' ? 'Chance spreads all habits over both groups, even those nobody thought of.' : 'Could the two groups differ in something else?'],
        solution: { watch: ['People chose for themselves, so this shows a link.', 'Smoking, income, exercise or age may differ between the groups.'], sorted: ['Sorting took care of ' + t.it + ', and the link is still there. That makes a stronger case.', 'It cannot take care of what nobody asked about, so it is still a link.'], trial: ['Chance made the groups, so they are alike in habits, known and unknown.', 'Luck would seldom give this gap. So the food did it, for people like these.'], 'null': ['Chance made two groups that are alike, and the disease came equally often.', 'With this many people, a large effect would have shown.'] }[kind] };
    },
    luck: function(r){
      var w = setup(r), easy = r() < 0.5, n, a, b, p; do { n = r.pick([10, 12, 15, 20, 25, 40, 50, 80, 100, 200, 400, 1000]); a = Math.round(n * r.between(8, 70, 0) / 100); b = Math.round(n * r.between(8, 70, 0) / 100); p = luck(n, a, b); } while(a === b || a < 1 || b < 1 || Math.abs(a - b) / n < 0.04 || (easy ? p < 0.2 || p > 0.85 : p > 0.012 || p < 0.00095));
      var pa = a / n * 100, pb = b / n * 100, times = Math.round(p * 1000), low = a < b, say = times === 1 ? 'once' : num(times) + ' times', O = { luck: 'Luck alone could easily do this', cause: 'Luck alone would seldom do this, so the food is the likely cause', zero: 'The trial proves that ' + w.f + ' ' + (/lentils|nuts|plums/.test(w.f) ? 'do' : 'does') + ' nothing', conf: 'Some habit must have made the gap, because people chose their own food' }, key = easy ? 'luck' : 'cause', c = mk(w, ['smoke', 'active', 'age'], { share: [50, 50], risk: [[pb, pa], [pb, pa]] });
      return { type: 'luck', topic: T0, practice: '6', level: 'analyze', diff: 3, c: c, n: n, a: a, b: b, p: p, times: times, answer: key, key: key, sort: null, end: null, tr: flat(n, a, b), options: opts(r, Object.keys(O).map(function(x){ return [x, O[x]]; })),
        text: 'Chance puts ' + num(n) + ' people in each group. After ' + w.years + ' years ' + num(a) + ' of ' + num(n) + ' with ' + w.f + ' have ' + w.dis + ', and ' + num(b) + ' of ' + num(n) + ' without. A computer deals the same people into two groups 1,000 times, as if the food did nothing. A gap this large or larger comes up ' + say + '. What does this show?', todo: 'An invented trial.',
        whys: { luck: 'The computer had luck alone, and it gave such a gap ' + say + ' in 1,000 deals. That is seldom.', cause: 'The computer had luck alone, and it gave such a gap ' + say + ' in 1,000 deals. That is not seldom.', zero: easy ? 'A trial this small can miss a real effect. It leaves the question open.' : 'The groups differ: ' + num(pa) + '% against ' + num(pb) + '%.', conf: 'Nobody chose here. Chance made the groups.' },
        hints: ['The 1,000 deals show what luck can do without any effect.', 'Is ' + say + ' in 1,000 often or seldom?'],
        solution: ['The gap: ' + num(pa) + '% against ' + num(pb) + '%.', 'Luck alone gives one as large ' + say + ' in 1,000 deals.', easy ? 'So the trial cannot tell. A larger one could.' : 'So luck is a poor explanation. Chance made the groups, so the food is the likely cause: it ' + (low ? 'lowers' : 'raises') + ' the risk for people like these.'] };
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/^(\d+),(\d{1,2})(?!\d)/, '$1.$2'); var m = /^(?:about|=|~|≈|×|x)?\s*((?:\d+\.?\d*|\.\d+))\s*(?:%|×|x|times|percent|of.*)?\.?$/i.exec(s); return m ? +m[1] : NaN; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 12.'] };
    if(Math.abs(x - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(m){ return Math.abs(x - m.value) <= p.tol; })[0]; if(s) return { ok: false, why: [s.why] };
    if(p.ask === 'risk' && Math.abs(x * 100 - p.key) <= p.tol) return { ok: true, why: [] };
    return { ok: false, why: [p.ask === 'risk' ? 'Divide the sick by all people of that one group.' : 'Work out both risks first, then divide the one with the food by the one without.'] };
  }
  M.register('confounderLab', { CASES: CASES, TR: TR, TYPES: TYPES, people: people, table: table, crude: crude, within: within, verdict: verdict, truth: truth, trial: trial, flat: flat, luck: luck, trait: trait, says: says, saysTrial: saysTrial, num: num, rat: rat, pc: pc, cap: cap, story: story, generate: generate, readNum: readNum, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
