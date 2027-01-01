/* Survival Curve Lab model: BstMath.survivalLab (docs/tools-v2-survival-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the
   page, the validator (scripts/lib/biostatistics-tool-checks/survival-lab.mjs) and the test run this code.

   A person is { t, e }: e true, the event came at time t; e false, last seen at t and still free of it (left early, or the study ended at T).
   Times are whole months, 1 to T. On a tie the event comes first, so whoever leaves at t is still at risk at t.
     km(list, T)          { rows: [{ t, n, d, S0, S }] one row per event time, S: [S after month 0, 1, ..., T] }      S(t) = product of (1 - d/n)
     atRisk(list, t)      people with a time of t or later          median(list, T)  first month with S <= 0.5, or null
     drop, never, gone    the three shortcuts as lists: leave the leavers out, count them as free to the end, count leaving as the event
     logrank(a, b)        { rows: [{ t, d, na, nb, da, ea, eb, v }], oa, ob, ea, eb, V, chi, p }    ea = d na / n, v hypergeometric
     say(before, after, i, T, name)   the line under the picture after one person was changed
     TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.BstMath, C = G.BstCalc; if(!M || !C) return;
  var NAMES = ['Ana', 'Ben', 'Cem', 'Dia', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo', 'Joy', 'Kai', 'Lea'], EPS = 1e-9;
  function list(s){ return s.split(' ').map(function(x){ return { t: parseInt(x, 10), e: !/\+/.test(x) }; }); }
  function copy(L){ return L.map(function(p){ return { t: p.t, e: p.e }; }); }
  function atRisk(L, t){ return L.filter(function(p){ return p.t >= t; }).length; }
  function km(L, T){
    var rows = [], S = [1], s = 1, t; for(t = 1; t <= T; t++){ var d = L.filter(function(p){ return p.e && p.t === t; }).length; if(d){ var n = atRisk(L, t), s0 = s; s = d === n ? 0 : s * (n - d) / n; rows.push({ t: t, n: n, d: d, S0: s0, S: s }); } S.push(s); } return { rows: rows, S: S };
  }
  function median(L, T){ var S = km(L, T).S, t; for(t = 0; t <= T; t++) if(S[t] <= 0.5 + EPS) return t; return null; }
  function drop(L){ return L.filter(function(p){ return p.e; }); }
  function never(L, T){ return L.map(function(p){ return p.e ? p : { t: T, e: false }; }); }
  function gone(L, T){ return L.map(function(p){ return p.t < T ? { t: p.t, e: true } : p; }); }
  function logrank(a, b, upto){
    var T = {}, rows = []; a.concat(b).forEach(function(p){ if(p.e && !(p.t > upto)) T[p.t] = 1; });
    Object.keys(T).map(Number).sort(function(x, y){ return x - y; }).forEach(function(t){ var na = atRisk(a, t), nb = atRisk(b, t), n = na + nb, da = a.filter(function(p){ return p.e && p.t === t; }).length, db = b.filter(function(p){ return p.e && p.t === t; }).length, d = da + db; rows.push({ t: t, d: d, na: na, nb: nb, da: da, db: db, ea: d * na / n, eb: d * nb / n, v: n > 1 ? d * na * nb * (n - d) / (n * n * (n - 1)) : 0 }); });
    function sum(k){ return rows.reduce(function(s, r){ return s + r[k]; }, 0); } var o = { rows: rows, oa: sum('da'), ob: sum('db'), ea: sum('ea'), eb: sum('eb'), V: sum('v') }; o.chi = o.V > EPS ? (o.oa - o.ea) * (o.oa - o.ea) / o.V : 0; o.p = o.V > EPS ? C.chi2Sf(o.chi, 1) : 1; return o;
  }

  var T1 = 18, T2 = 20;
  var SETS = [
    { id: 'stones', tab: 'Kidney stones', L: list('3 4+ 6 6 9+ 10 13 15+ 18+ 18+'), say: 'Each new stone cuts a [[ev|step]]. [[left|Leaving]] cuts none, but every later step is then shared by fewer people.' },
    { id: 'leaver', tab: 'One leaves early', L: list('2 5+ 6 8 10 12 14 16 18+ 18+'), pick: 1, say: 'Ben [[left|leaves]] at month 5, just before a step. Drag Ben past month 6 and see which steps move.' },
    { id: 'nobody', tab: 'Nobody leaves', L: list('2 4 5 7 9 10 12 13 15 17'), say: 'Nobody leaves, so the curve is simply the share still free. Every step has the same height, one person in ten.' },
    { id: 'few', tab: 'Few new stones', L: list('4 5+ 7 8+ 10+ 12 14+ 16+ 18+ 18+'), pick: 5, say: 'Only three people get a new [[ev|stone]]. The curve stays above 50%, so the median is not reached.' }
  ];
  var SETS2 = [
    { id: 'migraine', tab: 'Two drugs', a: list('6 9+ 13 16 20+ 20+'), b: list('3 5 8 8+ 11 14') },
    { id: 'apart', tab: 'Far apart', a: list('12 15 18+ 20+ 20+ 20+'), b: list('2 3 5 6 8 9') },
    { id: 'cross', tab: 'Curves that cross', a: list('2 3 4 20+ 20+ 20+'), b: list('9 11 13 14 16 18') },
    { id: 'late', tab: 'A gap only at the end', a: list('3 7 8+ 10+ 20+ 20+'), b: list('4 6 9+ 11+ 15 18') }
  ];

  /* ---- words */
  function pct(s){ return Math.round(s * 100 + 1e-9) + '%'; }
  function pct1(s){ return String(M.round(s * 100, 1)) + '%'; }
  function f1(x){ return M.fixed(x, 1); }
  function and(L){ return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
  function rowAt(K, t){ return K.rows.filter(function(r){ return r.t === t; })[0]; }
  function same(A, B){ return A.S.every(function(s, i){ return Math.abs(s - B.S[i]) < EPS; }); }
  function say(a, b, i, T, name){
    var x = a[i], y = b[i], A = km(a, T), B = km(b, T), h, r, rows; if(x.t === y.t && x.e === y.e) return '';
    if(y.e){ r = rowAt(B, y.t); return name + ' gets a new [[ev|stone]] at month ' + y.t + (r.d > 1 ? ', where ' + r.d + ' of ' + r.n + ' at risk now get one' : ', one of ' + r.n + ' still at risk') + '. The curve drops there from ' + pct(r.S0) + ' to ' + pct(r.S) + '.'; }
    h = y.t === T ? name + ' is still free at month ' + T + ', when the study ends. ' : name + ' [[left|leaves]] at month ' + y.t + ' and cuts no step. ';
    if(x.e){ r = rowAt(B, x.t); return h + (r ? 'The step at month ' + x.t + ' is smaller now.' : 'The step at month ' + x.t + ' is gone.'); }
    rows = B.rows.filter(function(r){ return y.t < x.t ? r.t > y.t && r.t <= x.t : r.t > x.t && r.t <= y.t; }); if(!rows.length) return h + 'No step lies between the old month and the new one, so the curve stays as it was.';
    r = rows[0]; return h + (y.t < x.t ? 'So at month ' + r.t + ' only ' + r.n + ' are at risk, not ' + (r.n + 1) + ', and that [[ev|step]] is bigger.' : 'So ' + name + ' still counts at month ' + r.t + ': ' + r.n + ' at risk, not ' + (r.n - 1) + ', and that [[ev|step]] is smaller.');
  }
  function times(p){ var k = p * 100; return p < 0.001 ? 'less than once in 1,000 studies' : p < 0.0095 ? 'about ' + Math.max(1, Math.round(p * 1000)) + ' in 1,000 times' : 'about ' + Math.round(k) + ' in 100 times'; }
  function sayTwo(a, b, now){ // two groups up to week now
    var q = logrank(a, b, now); if(!q.rows.length) return 'No attack so far, so there is nothing to share out.';
    var all = q.oa + q.ob, h = 'Shared out by who was still at risk, the new drug should have [[a|' + f1(q.ea) + ']] of the ' + all + (all === 1 ? ' attack' : ' attacks') + '. It has [[a|' + q.oa + ']]. '; return h + (q.V < EPS ? 'Too little to judge yet.' : 'With equal drugs, luck alone gives a gap this big ' + times(q.p) + '.');
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'risk', label: 'Who is at risk?' }, { value: 'step', label: 'Cut the next step' }, { value: 'read', label: 'Read the curve' }, { value: 'median', label: 'Find the median' }, { value: 'change', label: 'Someone leaves' }, { value: 'shortcut', label: 'Which shortcut?' }, { value: 'match', label: 'Find their curve' }, { value: 'share', label: 'Share out an event' }];
  var KMT = 'kaplan-meier', CEN = 'censoring-life-tables', LOG = 'log-rank';
  var CTX = [
    { u: 'month', ev: 'new stone', did: 'gets a new stone', plural: 'get a new stone', free: 'free of a new stone', who: 'Ten patients are followed after a kidney stone.', T: 18 },
    { u: 'week', ev: 'attack', did: 'has an attack', plural: 'have an attack', free: 'free of an attack', who: 'Ten people with migraine wait for the next attack.', T: 20 },
    { u: 'day', ev: 'first cigarette', did: 'smokes again', plural: 'smoke again', free: 'smoke-free', who: 'Ten people have just quit smoking.', T: 20 },
    { u: 'day', ev: 'cold', did: 'catches a cold', plural: 'catch a cold', free: 'free of a cold', who: 'Ten students move into a dorm in winter.', T: 24 },
    { u: 'week', ev: 'injury', did: 'gets hurt', plural: 'get hurt', free: 'free of an injury', who: 'Ten people take up running.', T: 16 },
    { u: 'month', ev: 'cavity', did: 'gets a cavity', plural: 'get a cavity', free: 'free of a new cavity', who: 'Ten patients are followed after a dental check.', T: 24 },
    { u: 'month', ev: 'cracked screen', did: 'cracks the screen', plural: 'crack the screen', free: 'without a cracked screen', who: 'Ten students buy the same phone.', T: 18 },
    { u: 'week', ev: 'flat tire', did: 'has a flat tire', plural: 'have a flat tire', free: 'without a flat tire', who: 'Ten people start to bike to work.', T: 16 }
  ];
  var CTX2 = [
    { u: 'week', ev: 'attack', evs: 'attacks', g: 'New drug', h: 'Old drug', who: 'Twelve people with migraine get a new or an old drug.', T: 20 },
    { u: 'day', ev: 'relapse', evs: 'relapses', g: 'Coach', h: 'Leaflet', who: 'Twelve people who quit smoking get a coach or a leaflet.', T: 20 },
    { u: 'week', ev: 'injury', evs: 'injuries', g: 'Slow start', h: 'Fast start', who: 'Twelve new runners start slowly or fast.', T: 16 },
    { u: 'day', ev: 'cold', evs: 'colds', g: 'Hand washing', h: 'As usual', who: 'Twelve students wash their hands more often, or go on as usual.', T: 24 }
  ];
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function draw(r, T, n, ev, end){ // n people, ev events, end still free at T, the rest leave early. Times differ but for one tie now and then
    var pool = []; for(var t = 2; t < T; t++) pool.push(t); pool = M.shuffle(r, pool); var L = [], i; for(i = 0; i < ev; i++) L.push({ t: pool.pop(), e: true }); if(ev > 3 && r() < 0.4) L[1].t = L[0].t; for(; i < n - end; i++) L.push({ t: pool.pop(), e: false }); for(; i < n; i++) L.push({ t: T, e: false }); return M.shuffle(r, L);
  }
  function mark(p){ return p.t + (p.e ? '' : '+'); }
  function base(type, o){ o.type = type; return o; }
  function slips(L, key, tol){ return L.filter(function(x, i){ return isFinite(x.v) && Math.abs(x.v - key) > tol * 2.05 && L.findIndex(function(y){ return Math.abs(y.v - x.v) < 1e-9; }) === i; }); }
  function d3(x){ return M.fixed(x, 3); }
  function frac(a, b){ return a + '/' + b; }
  var GEN = {
    risk: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 6), int(r, 1, 3)), K = km(L, c.T), row = r.pick(K.rows.slice(1)), ev = L.filter(function(p){ return p.e && p.t < row.t; }).length, out = L.filter(function(p){ return !p.e && p.t < row.t; }).length; if(!row || !out || row.n < 2) continue;
        return base('risk', { topic: KMT, practice: '2', level: 'apply', diff: 1, c: c, pic: { L: L, T: c.T, now: 0, c: c }, key: row.n, tol: 0.01, whole: true, at: row.t, text: c.who + ' At ' + c.u + ' ' + row.t + ', ' + (row.d > 1 ? row.d + ' of them ' + c.plural : 'one of them ' + c.did) + '. How many were at risk just before?', todo: 'Look along the paths at ' + c.u + ' ' + row.t + '.',
          slips: slips([{ v: 10, w: 'That is everybody at the start. Some are no longer on the path at ' + c.u + ' ' + row.t + '.' }, { v: 10 - ev, w: 'You took away those with an earlier ' + c.ev + '. Take away those who left, too.' }, { v: 10 - out, w: 'You took away those who left. Take away those with an earlier ' + c.ev + ', too.' }, { v: row.n - row.d, w: 'Count just before the ' + c.ev + '. Whoever has it at ' + c.u + ' ' + row.t + ' was still at risk.' }], row.n, 0.4),
          hints: ['At risk means still watched and still ' + c.free + '.', 'Count every path that reaches ' + c.u + ' ' + row.t + ' or goes on.'], solution: ['Before ' + c.u + ' ' + row.t + ', ' + ev + ' had the event and ' + out + ' left.', '10 − ' + ev + ' − ' + out + ' = ' + row.n + ' at risk.'] });
      }
    },
    step: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 6), int(r, 1, 3)), K = km(L, c.T), k = int(r, 1, K.rows.length - 1), row = K.rows[k], was = K.rows[k - 1]; if(!row) continue; var out = L.filter(function(p){ return !p.e && p.t < row.t; }).length; if(!out || row.n - row.d < 1 || row.S0 < 0.2) continue;
        return base('step', { topic: KMT, practice: '2', level: 'apply', diff: 2, c: c, pic: { L: L, T: c.T, now: row.t - 1, c: c }, key: row.S, tol: 0.006, at: row.t, text: c.who + ' The curve stands at ' + d3(row.S0) + '. At ' + c.u + ' ' + row.t + ' ' + (row.d > 1 ? row.d + ' people ' + c.plural : 'one person ' + c.did) + '. Where does the curve go?', todo: 'As a share or a percent.',
          slips: slips([{ v: row.S0 * (1 - row.d / 10), w: 'You divided by the 10 of the start. Use only those still at risk at ' + c.u + ' ' + row.t + '.' }, { v: row.S0 - row.d / 10, w: 'One person is not always one tenth. Those who left no longer share the step.' }, { v: 1 - row.d / row.n, w: 'That share gets past this one step. Now multiply by where the curve stood.' }, { v: row.S0 * row.d / row.n, w: 'That is the part that is lost. The curve keeps the rest.' }, { v: row.S0 * (1 - row.d / (was.n - was.d)), w: 'Someone left since the last step. Count again who is at risk at ' + c.u + ' ' + row.t + '.' }], row.S, 0.006),
          hints: ['How many paths reach ' + c.u + ' ' + row.t + '? That many are at risk.', 'Which share of them gets past? Multiply ' + d3(row.S0) + ' by it.'], solution: ['At risk at ' + c.u + ' ' + row.t + ': ' + row.n + '. Past it get ' + frac(row.n - row.d, row.n) + '.', d3(row.S0) + ' × ' + frac(row.n - row.d, row.n) + ' = ' + d3(row.S) + '.'] });
      }
    },
    read: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 7), int(r, 0, 2)), K = km(L, c.T), t = int(r, 3, c.T - 1), S = K.S[t], had = r() < 0.45, last = K.rows.filter(function(x){ return x.t < t; }).pop(); if(!last || rowAt(K, t) || S < 0.05 || Math.abs(S - 0.5) < 0.03) continue; var key = had ? 1 - S : S, nx = K.rows.filter(function(x){ return x.t > t; })[0];
        return base('read', { topic: KMT, practice: '5', level: 'apply', diff: had ? 2 : 1, c: c, pic: { L: L, T: c.T, now: c.T, c: c, bare: true, grid: true }, key: key, tol: 0.025, at: t, text: c.who + ' By this curve, what share ' + (had ? 'has had the event by ' : 'is still ' + c.free + ' at ') + c.u + ' ' + t + '?', todo: 'Read it from the curve. Close is good enough.',
          slips: slips([{ v: 1 - key, w: had ? 'That share is still ' + c.free + '. The question asks for the others.' : 'That share has had the event. The question asks for the others.' }, { v: had ? 1 - last.S0 : last.S0, w: 'That is the level before the last step. Go up exactly from ' + c.u + ' ' + t + '.' }, { v: nx ? had ? 1 - nx.S : nx.S : NaN, w: 'That step comes only at ' + c.u + ' ' + (nx ? nx.t : '') + '. Before it, the curve is level.' }], key, 0.025),
          hints: ['Go up from ' + c.u + ' ' + t + ' to the top of the stones, then left to the scale.', had ? 'The curve shows who is still free. Take that away from 100%.' : 'Between two steps the curve is level.'], solution: ['At ' + c.u + ' ' + t + ' the curve stands at ' + pct(S) + '. The last step was at ' + c.u + ' ' + last.t + '.'].concat(had ? ['The event came for the rest: 100% − ' + pct(S) + ' = ' + pct(1 - S) + '.'] : []) });
      }
    },
    median: function(r){
      for(;;){
        var not = r() < 0.3, c = r.pick(CTX), L = draw(r, c.T, 10, not ? int(r, 2, 4) : int(r, 4, 7), int(r, 1, 3)), K = km(L, c.T), m = median(L, c.T); if((m === null) !== not) continue; if(K.S.some(function(s){ return Math.abs(s - 0.5) < 0.02; })) continue;
        var ts = L.map(function(p){ return p.t; }).sort(function(a, b){ return a - b; }), es = drop(L).map(function(p){ return p.t; }).sort(function(a, b){ return a - b; }), mid = function(l){ var h = l.length >> 1; return l.length % 2 ? l[h] : (l[h - 1] + l[h]) / 2; };
        var key = m === null ? 'none' : 'm' + m, cand = [{ key: key, v: m }, { key: 'm' + mid(es), v: mid(es), w: 'That is the middle of the event times alone. It leaves out everyone who left. Read it from the curve.' }, { key: 'm' + mid(ts), v: mid(ts), w: 'That is the middle of all ten times. But for those who left, the time is only a lower limit.' }, { key: 'none', v: null, w: 'The curve does get down to 50%. Find where.' }].concat(M.shuffle(r, K.rows.slice()).map(function(x){ return { key: 'm' + x.t, v: x.t, w: x.S > 0.5 ? 'There the curve is still above 50%: it goes to ' + pct(x.S) + '.' : 'The curve was at or below 50% before that.' }; }));
        var o = [], seen = {}; cand.forEach(function(x){ if(!seen[x.key] && o.length < 4){ seen[x.key] = 1; o.push(x); } }); if(o.length < 4) continue; var whys = {}; o.forEach(function(x){ if(x.key !== key) whys[x.key] = m === null ? (/middle/.test(x.w) ? x.w : 'At that point the curve is still above 50%.') : x.w; }); o.sort(function(a, b){ return (a.v === null ? 99 : a.v) - (b.v === null ? 99 : b.v); });
        return base('median', { topic: KMT, practice: '5', level: 'apply', diff: 2, c: c, pic: { L: L, T: c.T, now: c.T, c: c, bare: true, grid: true }, answer: key, med: m, text: c.who + ' What is the median time until the ' + c.ev + '?', todo: 'Use the curve, not the list of times.', options: o.map(function(x){ return { key: x.key, t: x.v === null ? 'It is not reached' : 'About ' + x.v + ' ' + c.u + 's' }; }), whys: whys,
          hints: ['The median is where half are still ' + c.free + '.', 'Go along from 50% until you hit the edge of the stones, then down.'], solution: m === null ? ['The curve ends at ' + pct(K.S[c.T]) + ', above 50%. So the median is not reached.', 'All you can say: it is longer than ' + c.T + ' ' + c.u + 's.'] : ['At ' + c.u + ' ' + m + ' the curve drops from ' + pct(rowAt(K, m).S0) + ' to ' + pct(K.S[m]) + '. That is the first time it is at or below 50%.'] });
      }
    },
    change: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 6), int(r, 1, 2)), K = km(L, c.T), want = r.pick(['up', 'down', 'none']), i = L.findIndex(function(p){ return !p.e && p.t < c.T; }), a = L[i].t, b = int(r, 2, c.T - 1); if(K.S[c.T] < 0.05 || Math.abs(a - b) < 2) continue;
        var N = copy(L); N[i].t = b; var Kn = km(N, c.T), rows = K.rows.filter(function(x){ return b > a ? x.t > a && x.t <= b : x.t > b && x.t <= a; }), key = rows.length ? b > a ? 'up' : 'down' : 'none'; if(key !== want || L.some(function(p, j){ return j !== i && p.t === b; }) || rows.length > 2) continue; // no tie to argue about
        var name = NAMES[i], tr = (rows.length ? rows : [K.rows.filter(function(x){ return x.t > Math.min(a, b); })[0]]).map(function(x){ return x && x.t; }); if(!tr[0]) continue; var st = (tr.length > 1 ? 'The steps at ' + c.u + 's ' : 'The step at ' + c.u + ' ') + and(tr), g = tr.length > 1 ? ' get' : ' gets';
        return base('change', { topic: CEN, practice: '6', level: 'analyze', diff: 3, c: c, pic: { L: L, T: c.T, now: c.T, c: c, bare: true, pick: i }, after: N, who: i, from: a, to: b, answer: key, text: c.who + ' ' + name + ' left at ' + c.u + ' ' + a + '. Suppose ' + name + ' had left at ' + c.u + ' ' + b + ' instead. What happens to the curve?', todo: 'Think first who counts at each step.',
          options: [{ key: 'up', t: st + g + ' smaller, and the curve ends higher' }, { key: 'down', t: st + g + ' bigger, and the curve ends lower' }, { key: 'none', t: 'Nothing changes' }, { key: 'new', t: 'A new step appears at ' + c.u + ' ' + b }],
          whys: { up: key === 'none' ? 'Did ' + name + ' count at that step before? And after the change?' : name + ' leaves earlier, so fewer share the step. Does each one weigh less or more then?', down: key === 'none' ? 'Did ' + name + ' count at that step before? And after the change?' : name + ' stays longer, so more people share the step. Does each one weigh less or more then?', none: 'Look at the steps between ' + c.u + ' ' + Math.min(a, b) + ' and ' + c.u + ' ' + Math.max(a, b) + '. Is ' + name + ' counted there before and after?', 'new': 'Leaving is not the event. ' + name + ' was still ' + c.free + ', so no step is cut.' },
          hints: ['Leaving never makes a step. It only changes how many are at risk later.', 'Which steps lie between ' + c.u + ' ' + Math.min(a, b) + ' and ' + c.u + ' ' + Math.max(a, b) + '?'],
          solution: rows.length ? ['At ' + c.u + ' ' + rows[0].t + ' there were ' + rows[0].n + ' at risk. Now there are ' + rowAt(Kn, rows[0].t).n + '.', 'The step is ' + frac(rows[0].d, rowAt(Kn, rows[0].t).n) + ' instead of ' + frac(rows[0].d, rows[0].n) + ', and the curve ends at ' + pct(Kn.S[c.T]) + ' instead of ' + pct(K.S[c.T]) + '.'] : ['No step lies between ' + c.u + ' ' + Math.min(a, b) + ' and ' + c.u + ' ' + Math.max(a, b) + '.', 'So ' + name + ' counts at the same steps as before, and the curve stays.'] });
      }
    },
    shortcut: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 6), int(r, 0, 2)), K = km(L, c.T), row = r.pick(K.rows.slice(1)), t = row.t, V = { km: row.S, drop: km(drop(L), c.T).S[t], never: km(never(L, c.T), c.T).S[t], gone: km(gone(L, c.T), c.T).S[t] }, k = Object.keys(V); if(k.some(function(a, i){ return k.some(function(b, j){ return j > i && Math.abs(V[a] - V[b]) < 0.035; }); }) || V.drop < 0.05) continue;
        var key = r.pick(['km', 'drop', 'never', 'gone', 'drop', 'never']), nd = drop(L).length, evs = L.filter(function(p){ return p.e && p.t <= t; }).length, in10 = L.filter(function(p){ return p.t <= t; }).length;
        return base('shortcut', { topic: CEN, practice: '5', level: 'analyze', diff: 3, c: c, pic: { L: L, T: c.T, now: 0, c: c }, V: V, at: t, answer: key, said: Math.round(V[key] * 100), text: c.who + ' A report says that ' + pct(V[key]) + ' are still ' + c.free + ' after ' + c.u + ' ' + t + '. How did it treat the people with a plus sign?', todo: 'Work it out from the paths. A plus sign: left, or still free at the end. What happens at ' + c.u + ' ' + t + ' itself counts, too.',
          options: [{ key: 'km', t: 'Rightly: they counted for as long as they were seen' }, { key: 'drop', t: 'It dropped them. The result is too low' }, { key: 'never', t: 'It counted them as free to the end. The result is too high' }, { key: 'gone', t: 'It took leaving for the event. The result is too low' }],
          whys: { km: 'Multiply the shares that get past each step. That gives ' + pct(V.km) + '.', drop: 'Without all who were never seen to have the event, ' + nd + ' are left, and ' + (nd - evs) + ' of ' + nd + ' is ' + pct(V.drop) + '.', never: 'Then ' + evs + ' of 10 have had the event, and ' + pct(V.never) + ' are free.', gone: 'Then ' + in10 + ' of 10 are off the path, and ' + pct(V.gone) + ' are left.' },
          hints: ['Count first: how many had the event by ' + c.u + ' ' + t + ', and how many left before?', 'Try the easy ones: events out of 10, then events out of those with an event at all.'],
          solution: ['The right way gives ' + pct(V.km) + '. The report says ' + pct(V[key]) + '.', { km: 'So everyone was counted for as long as they were watched.', drop: 'Only the ' + nd + ' people with an event were used: ' + (nd - evs) + ' of ' + nd + '. Those who did well are gone, so it is too gloomy.', never: 'Only the ' + evs + ' seen events were counted, out of all 10. Some of the others will have one later, so it is too rosy.', gone: 'All ' + in10 + ' who are off the path were counted as events. Leaving is not the event, so it is too gloomy.' }[key]] });
      }
    },
    match: function(r){
      for(;;){
        var c = r.pick(CTX), L = draw(r, c.T, 10, int(r, 4, 6), int(r, 1, 2)), Kc = [{ key: 'km', S: km(L, c.T).S }, { key: 'drop', S: km(drop(L), c.T).S }, { key: 'never', S: km(never(L, c.T), c.T).S }, { key: 'gone', S: km(gone(L, c.T), c.T).S }], far = function(a, b){ var m = 0; a.S.forEach(function(s, i){ m = Math.max(m, Math.abs(s - b.S[i])); }); return m; }; if(Kc.some(function(a, i){ return Kc.some(function(b, j){ return j > i && far(a, b) < 0.13; }); })) continue;
        var K = km(L, c.T), one = K.rows.filter(function(x, i){ return i && x.n < 10 - L.filter(function(p){ return p.e && p.t < x.t; }).length; })[0]; if(!one) continue;
        return base('match', { topic: KMT, practice: '5', level: 'analyze', diff: 3, c: c, pic: { L: L, T: c.T, now: 0, c: c }, answer: 'km', text: c.who + ' Which curve belongs to them?', todo: 'Where are the steps, and how high is each?', options: M.shuffle(r, Kc.map(function(o){ return { key: o.key, S: o.S, t: 'A curve that ends at ' + pct(o.S[c.T]) }; })),
          whys: { drop: 'This one falls too fast. It was made without the people who left.', never: 'Its steps are all one tenth high. After someone leaves, each step must be bigger.', gone: 'This one also steps down where someone only left.' },
          hints: ['Steps belong only to events. Is there a step where someone left?', 'After someone has left, the next step is cut from fewer people, so it is higher.'], solution: ['Steps at ' + c.u + 's ' + and(K.rows.map(function(x){ return x.t; })) + ', and nowhere else.', 'With ' + one.n + ' at risk at ' + c.u + ' ' + one.t + ', the step takes ' + frac(one.d, one.n) + ' of what is left.'] });
      }
    },
    share: function(r){
      for(;;){
        var c = r.pick(CTX2), a = draw(r, c.T, 6, int(r, 2, 4), int(r, 1, 2)), b = draw(r, c.T, 6, int(r, 3, 5), int(r, 0, 1)), Q = logrank(a, b), tot = r() < 0.35, row = r.pick(Q.rows.slice(1)), first = r() < 0.5, all = Q.oa + Q.ob; if(!row || !row.na || !row.nb || row.na === row.nb) continue; var g = first ? c.g : c.h, h = first ? c.h : c.g;
        if(tot){ var ex = +M.fixed(first ? Q.eb : Q.ea, 2), key = +(all - ex).toFixed(2), ob = first ? Q.oa : Q.ob; if(Math.abs(key - ob) < 0.4 || Math.abs(ex - key) < 0.3) continue;
          return base('share', { topic: LOG, practice: '2', level: 'apply', diff: 2, c: c, pic: { L: a.concat(b), T: c.T, now: c.T, c: c, two: true, bare: true }, tot: true, key: key, tol: 0.03, text: c.who + ' In all there are ' + all + ' ' + c.evs + '. In the group “' + h + '”, ' + M.fixed(ex, 2) + ' were expected. How many were expected in “' + g + '”?', todo: 'With two decimals.', slips: slips([{ v: ob, w: 'That is how many there were. The question asks how many were expected.' }, { v: ex, w: 'That is the other group.' }, { v: all / 2, w: 'Half would be right only if both groups always had equally many at risk.' }], key, 0.03),
            hints: ['Every ' + c.ev + ' is shared out completely between the two groups.', 'So the two expected numbers add up to all ' + all + '.'], solution: [all + ' − ' + M.fixed(ex, 2) + ' = ' + M.fixed(key, 2) + ' expected.', 'There were ' + ob + ', so “' + g + '” had ' + (ob > key ? 'more' : 'fewer') + ' than its share.'] }); }
        var n = first ? row.na : row.nb, m = row.na + row.nb, k = row.d * n / m;
        return base('share', { topic: LOG, practice: '2', level: 'apply', diff: 2, c: c, pic: { L: a.concat(b), T: c.T, now: row.t - 1, c: c, two: true, bare: true }, key: k, tol: 0.006, at: row.t, text: c.who + ' At ' + c.u + ' ' + row.t + ' there ' + (row.d > 1 ? 'are ' + row.d + ' ' + c.evs : 'is one ' + c.ev) + '. If the groups were equal, how much of ' + (row.d > 1 ? 'these' : 'it') + ' would you expect in “' + g + '”?', todo: 'A fraction like 5/9 is fine.', slips: slips([{ v: row.d / 2, w: 'Half would be right only with equally many at risk in both groups.' }, { v: first ? row.da : row.db, w: 'That is what happened. Expected is its fair share.' }, { v: row.d - k, w: 'That is the share of the other group.' }, { v: row.d * n / 6, w: 'Divide by all who are at risk in both groups, not by the six of the start.' }, { v: row.d * n / 12, w: 'Divide by those still at risk, not by all twelve.' }].concat(row.d > 1 ? [{ v: n / m, w: 'That is the share of one. There are ' + row.d + '.' }] : []), k, 0.006),
          hints: ['Count who is at risk at ' + c.u + ' ' + row.t + ' in each group.', 'The group’s share is its people at risk out of all at risk.'], solution: ['At risk: ' + row.na + ' in “' + c.g + '” and ' + row.nb + ' in “' + c.h + '”.', (row.d > 1 ? row.d + ' × ' : '') + frac(n, m) + ' = ' + d3(k) + '.'] });
      }
    }
  };
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ return clean(GEN[type || r.pick(['risk', 'step', 'step', 'read', 'median', 'change', 'shortcut', 'match', 'share'])](r)); }
  function readNum(s, whole){ // 0.54, .54, 54%, 0,54, 5/9; a bare 54 is a percent unless whole numbers are asked for
    s = String(s == null ? '' : s).trim(); if(!s) return null; var q = /(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/.exec(s), n = function(x){ return parseFloat(x.replace(',', '.')); }; if(q) return n(q[2]) ? n(q[1]) / n(q[2]) : NaN; var m = /\d*[.,]?\d+/.exec(s); if(!m) return NaN; var v = n(m[0]); if(whole) return v; return /%|percent/i.test(s) || v > 1.5 ? v / 100 : v;
  }
  function check(p, a){
    if(p.options){ if(!a) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Look again.'] }; }
    var raw = p.whole || p.type === 'share', v = readNum(a, raw); if(v === null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Type a number, like ' + (p.whole ? '7' : p.type === 'share' ? '5/9 or 0.56' : '0.54 or 54%') + '.'] };
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(x){ return Math.abs(x.v - v) <= Math.min(p.tol, 0.012) + 1e-9; })[0]; if(s) return { ok: false, why: [s.w] };
    return { ok: false, why: [p.type === 'risk' ? 'Count the paths that reach this ' + p.c.u + ' or go on.' : p.type === 'read' ? 'Go straight up to the top of the stones, then straight left.' : p.type === 'step' ? v > 1 ? 'A share cannot be more than 1.' : v > (p.key) ? 'The curve goes lower than that. Who is still at risk?' : 'The curve does not fall that far. Who is still at risk?' : 'Count who is at risk in each group, and share the event out by that.'] };
  }
  M.survivalLab = { T1: T1, T2: T2, NAMES: NAMES, SETS: SETS, SETS2: SETS2, TYPES: TYPES, CTX: CTX, CTX2: CTX2, list: list, copy: copy, atRisk: atRisk, km: km, median: median, drop: drop, never: never, gone: gone, logrank: logrank, say: say, sayTwo: sayTwo, times: times, pct: pct, pct1: pct1, f1: f1, cap: cap, mark: mark, same: same, rowAt: rowAt, generate: generate, check: check, readNum: readNum };
})(typeof window !== 'undefined' ? window : globalThis);
