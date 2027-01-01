/* Food Web Routes Lab model: EcoMath.foodWebRoutesLab (docs/tools-v2-food-web-routes-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/ecology-tool-checks/food-web-routes-lab.mjs) and the test run this code.

   A web: { sp: [key], e: [[...]] }. e[i][j] is what species j does to species i: the change of ln(i) for one unit of ln(j).
   One species is held at another number. The rest settle where 0 = -x_i + sum of e_ij x_j (x = ln(now / usual)), the steady state of a
   multispecies Gompertz model, the model behind MAR(1) (Ives and others 2003).
     routes(e, s)        every route out of s that visits no species twice: { p: [index], sign, k }. k is that route's share of the effect:
                         the product of its links times det(M without the route) / det(M). The shares of all routes add up to the exact answer.
     solve(e, s, d)      the same answer by elimination, as a check
     place(id, cut)      one of the four places of Explore; act(id, s, lev, cut): counts and routes when species s is held at lev -1, 0 or 1
     line(...)           the sentence under the picture; generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.EcoMath; if(!M) return;
  var STEP = Math.log(3); // "few" is a third of usual, "many" three times
  function det(m){ var n = m.length, a = m.map(function(r){ return r.slice(); }), d = 1, i, j, k; for(i = 0; i < n; i++){ var p = i; for(j = i + 1; j < n; j++) if(Math.abs(a[j][i]) > Math.abs(a[p][i])) p = j; if(Math.abs(a[p][i]) < 1e-14) return 0; if(p !== i){ var t = a[p]; a[p] = a[i]; a[i] = t; d = -d; } d *= a[i][i]; for(j = i + 1; j < n; j++){ var f = a[j][i] / a[i][i]; for(k = i; k < n; k++) a[j][k] -= f * a[i][k]; } } return d; }
  function minor(e, keep){ return keep.map(function(i){ return keep.map(function(j){ return i === j ? 1 : -e[i][j]; }); }); }
  function routes(e, s){
    var n = e.length, out = [], all = [], i; for(i = 0; i < n; i++) if(i !== s) all.push(i); var D = det(minor(e, all));
    (function walk(p, w){ var at = p[p.length - 1]; for(var j = 0; j < n; j++){ if(p.indexOf(j) >= 0 || !e[j][at]) continue; var q = p.concat(j), v = w * e[j][at]; out.push({ p: q, sign: v > 0 ? 1 : -1, k: v * det(minor(e, all.filter(function(x){ return q.indexOf(x) < 0; }))) / D }); walk(q, v); } })([s], 1);
    return out.sort(function(a, b){ return a.p.length - b.p.length; });
  }
  function solve(e, s, d){ var n = e.length, R = [], i, j, k; for(i = 0; i < n; i++) if(i !== s) R.push(i); var m = minor(e, R).map(function(r, a){ return r.concat(e[R[a]][s] * d); }), N = R.length;
    for(i = 0; i < N; i++){ var p = i; for(j = i + 1; j < N; j++) if(Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; var t = m[p]; m[p] = m[i]; m[i] = t; for(j = 0; j < N; j++) if(j !== i){ var f = m[j][i] / m[i][i]; for(k = i; k <= N; k++) m[j][k] -= f * m[i][k]; } } var x = []; x[s] = d; R.forEach(function(r, a){ x[r] = m[a][N] / m[a][a]; }); return x; }
  function settles(e){ // every part of the web would settle by itself: all principal minors are positive
    var n = e.length; for(var b = 1; b < 1 << n; b++){ var k = []; for(var i = 0; i < n; i++) if(b >> i & 1) k.push(i); if(det(minor(e, k)) <= 1e-9) return false; } return true; }

  /* ================================================================ Explore: four real places. n: how many are drawn in a usual year (invented) */
  var SP = { otter: ['otters', 'otter'], urchin: ['urchins', 'urchin'], kelp: ['kelp'], rockfish: ['fish', 'fish'], pig: ['pigs', 'pig'], eagle: ['eagles', 'eagle'], fox: ['foxes', 'fox'], skunk: ['skunks', 'skunk'], star: ['sea stars', 'sea star'], mussel: ['mussels', 'mussel'], seaweed: ['seaweed'], limpet: ['limpets', 'limpet'], crayfish: ['crayfish', 'crayfish'], snail: ['snails', 'snail'], weed: ['pondweed'], algae: ['algae'],
    hawk: ['hawks', 'hawk'], snake: ['snakes', 'snake'], frog: ['frogs', 'frog'], mouse: ['mice', 'mouse'], rabbit: ['rabbits', 'rabbit'], hopper: ['grasshoppers', 'grasshopper'], spider: ['spiders', 'spider'], deer: ['deer', 'deer'], wolf: ['wolves', 'wolf'], grass: ['grass'], clover: ['clover'], berries: ['berries', 'berry'] };
  function nm(k){ return SP[k][0]; } function mass(k){ return !SP[k][1]; } function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function less(k){ return mass(k) ? 'less' : 'fewer'; } function amt(k, d){ return (d > 0 ? 'more ' : less(k) + ' ') + nm(k); } function is(k){ return mass(k) ? 'is' : 'are'; } function s3(k, v){ return mass(k) ? v + 's' : v; }
  /* links: [food, eater, effect of food on eater, effect of eater on food]; a fifth entry names a link that is not feeding, from the first to the second */
  var PLACES = {
    kelp: { name: 'Kelp forest', short: 'Kelp', sp: ['otter', 'urchin', 'kelp', 'rockfish'], n: [3, 8, 6, 6], links: [['urchin', 'otter', 0.4, -1.34], ['kelp', 'urchin', 0.35, -1.195], ['kelp', 'rockfish', 0.7, 0, 'shelter']] },
    island: { name: 'Fox island', short: 'Island', sp: ['pig', 'eagle', 'fox', 'skunk'], n: [4, 2, 5, 3], links: [['pig', 'eagle', 0.773, -0.2], ['fox', 'eagle', 0.1, -1.25], ['skunk', 'eagle', 0.05, -0.45], ['fox', 'skunk', -1.55, -0.1, 'rivals']] },
    shore: { name: 'Rocky shore', short: 'Shore', sp: ['star', 'mussel', 'seaweed', 'limpet'], n: [3, 9, 6, 5], links: [['mussel', 'star', 0.4, -1.05], ['mussel', 'seaweed', -1.08, -0.1, 'takes the space'], ['seaweed', 'limpet', 0.95, -0.25]] },
    lake: { name: 'Lake bed', short: 'Lake', sp: ['crayfish', 'snail', 'weed', 'algae'], n: [3, 8, 4, 8], links: [['snail', 'crayfish', 0.3, -1], ['weed', 'crayfish', 0.15, -1], ['algae', 'snail', 0.16, -0.9], ['weed', 'algae', 0.9, 0, 'gives a surface']] }
  };
  var CUTS = [0.3, 0.65, 1, 1.35, 1.7], CWORD = ['very little', 'a little', 'some', 'a lot', 'nearly all'];
  function fill(sp, links){ var e = sp.map(function(){ return sp.map(function(){ return 0; }); }); links.forEach(function(l){ var a = sp.indexOf(l[0]), b = sp.indexOf(l[1]); e[b][a] = l[2]; e[a][b] = l[3]; }); return e; }
  function place(id, cut){ var P = PLACES[id], L = P.links; if(id === 'lake') L = L.map(function(l){ return l[0] === 'weed' && l[1] === 'crayfish' ? [l[0], l[1], l[2], -CUTS[cut == null ? 1 : cut]] : l; }); return { id: id, sp: P.sp, n: P.n, links: L, e: fill(P.sp, L) }; }
  function act(id, s, lev, cut){
    var w = place(id, cut), d = lev * STEP, R = lev ? routes(w.e, s) : [], x = w.sp.map(function(k, i){ return i === s ? d : 0; }); R.forEach(function(r){ r.w = r.k * d; x[r.p[r.p.length - 1]] += r.w; });
    var big = R.reduce(function(m, r){ return Math.max(m, Math.abs(r.w)); }, 0); R.forEach(function(r){ var t = r.p[r.p.length - 1], b = R.reduce(function(m, q){ return q.p[q.p.length - 1] === t ? Math.max(m, Math.abs(q.w)) : m; }, 0); r.small = Math.abs(r.w) < 0.08 * big || Math.abs(r.w) < b / 4.1; }); // too small to show; it still counts
    return { web: w, s: s, lev: lev, x: x, n: x.map(function(v, i){ return w.n[i] * Math.exp(v); }), routes: R };
  }
  function most(id){ var P = PLACES[id], m = P.n.slice(); P.sp.forEach(function(k, s){ [-1, 1].forEach(function(l){ (id === 'lake' ? [0, 1, 2, 3, 4] : [0]).forEach(function(c){ act(id, s, l, c).n.forEach(function(v, i){ m[i] = Math.max(m[i], v); }); }); }); }); return m.map(function(v){ return Math.max(1, Math.round(v)); }); }

  /* the sentence: [[up|...]] and [[dn|...]] get the two colors */
  function line(id, s, lev, cut){
    if(!lev) return ''; var a = act(id, s, lev, cut), P = a.web.sp, u = {}, c = {}; P.forEach(function(k, i){ var o = a.web.n[i], n = Math.round(a.n[i]); u[k] = o; c[k] = n; });
    function go(k, t){ return c[k] === u[k] ? t + ' (still ' + u[k] + ')' : '[[' + (c[k] > u[k] ? 'up' : 'dn') + '|' + t + ' from ' + u[k] + ' to ' + c[k] + ']]'; }
    var k = P[s], m = lev > 0, T = {
      otter: m ? 'Many otters eat ' + go('urchin', 'urchins down') + '. ' + go('kelp', 'Kelp grows back') + ', and more fish find shelter in it.' : 'With few otters, ' + go('urchin', 'urchins rise') + '. They eat ' + go('kelp', 'the kelp down') + ', and the fish lose their shelter.',
      urchin: m ? 'Many urchins eat ' + go('kelp', 'the kelp down') + ', so fish lose their shelter. Otters find more food: ' + go('otter', 'they rise') + '.' : 'With few urchins, ' + go('kelp', 'kelp spreads') + ' and shelters more fish. Otters lose food: ' + go('otter', 'they fall') + '.',
      kelp: m ? 'More kelp shelters more fish and feeds more urchins. ' + go('urchin', 'Urchins rise') + ', which feeds the otters a little.' : 'With little kelp, ' + go('urchin', 'urchins go hungry and fall') + ', and fish lose their shelter. Fewer urchins feed fewer otters.',
      rockfish: 'Nothing else changes. The fish need the kelp, but nothing in this web depends on the fish.',
      pig: m ? 'Many pigs feed more eagles, and those eagles also kill foxes: ' + go('fox', 'they fall') + '. With their rival gone, ' + go('skunk', 'skunks rise') + '.' : 'Few pigs feed few eagles, so ' + go('fox', 'foxes recover') + '. More foxes take the skunks’ food, and ' + go('skunk', 'skunks fall') + '.',
      eagle: m ? 'Many eagles kill the foxes: ' + go('fox', 'they fall') + '. Eagles eat skunks too, yet ' + go('skunk', 'skunks rise') + ', because their rival is gone.' : 'With few eagles, ' + go('fox', 'foxes rise') + '. Skunks are eaten less too, yet ' + go('skunk', 'they fall') + ', because the foxes take their food.',
      fox: m ? 'Many foxes take the skunks’ food: ' + go('skunk', 'skunks fall') + '. The eagles live mostly on pigs, so they hardly change.' : 'With few foxes, the skunks lose their main rival: ' + go('skunk', 'they rise') + '. The eagles live mostly on pigs, so they hardly change.',
      skunk: 'A skunk is a weak rival for a fox and a small part of what eagles eat, so the others hardly change.',
      star: m ? 'Many sea stars eat ' + go('mussel', 'the mussels down') + '. That frees rock for ' + go('seaweed', 'seaweed, which spreads') + ' and feeds more limpets.' : 'With few sea stars, ' + go('mussel', 'mussels spread') + ' over the rock. ' + go('seaweed', 'Seaweed loses its place') + ', and limpets lose their food.',
      mussel: m ? 'Many mussels cover the rock, so ' + go('seaweed', 'seaweed shrinks') + ' and limpets go hungry. Sea stars find more food: ' + go('star', 'they rise') + '.' : 'With few mussels, ' + go('seaweed', 'seaweed spreads') + ' and feeds more limpets. Sea stars lose food: ' + go('star', 'they fall') + '.',
      seaweed: m ? 'More seaweed feeds more limpets: ' + go('limpet', 'they rise') + '. It hardly slows the mussels, which win the fight for space.' : 'Less seaweed feeds fewer limpets: ' + go('limpet', 'they fall') + '. The mussels hardly notice, because they win the fight for space.',
      limpet: m ? 'Many limpets graze ' + go('seaweed', 'the seaweed down') + '. The mussels and the sea stars hardly change.' : 'Few limpets graze less, so ' + go('seaweed', 'seaweed grows') + '. The mussels and the sea stars hardly change.',
      snail: m ? 'Many snails graze ' + go('algae', 'the algae down') + '. They also feed more crayfish, which cut the pondweed that algae grow on.' : 'Few snails graze less, so ' + go('algae', 'algae spread') + '. Crayfish lose some food, and a little more pondweed is left.',
      weed: m ? 'More pondweed gives algae more surface to grow on: ' + go('algae', 'they spread') + '. The extra algae feed more snails.' : 'Less pondweed leaves algae less surface to grow on: ' + go('algae', 'they shrink') + '. Fewer algae feed fewer snails.',
      algae: m ? 'More algae feed more snails, and snails feed crayfish. Two short steps up, each smaller than the one before.' : 'Fewer algae feed fewer snails, and fewer snails feed fewer crayfish. Each step is smaller than the one before.'
    }, q = c.algae - u.algae;
    if(k === 'crayfish'){ var A = m ? 'Many crayfish eat snails, which helps the algae, and cut pondweed, which hurts them. ' : 'Few crayfish spare the snails, which hurts the algae, and spare the pondweed, which helps them. ';
      return A + (!q ? 'The two routes cancel: algae stay at ' + u.algae + '.' : 'The ' + (q > 0 === m ? 'snail' : 'pondweed') + ' route is stronger: ' + go('algae', 'algae ' + (q > 0 ? 'rise' : 'fall')) + '.'); }
    return T[k];
  }

  /* ================================================================ Test yourself: webs cut out of one meadow */
  var FEED = [['grass', 'rabbit'], ['grass', 'hopper'], ['grass', 'deer'], ['grass', 'mouse'], ['clover', 'rabbit'], ['clover', 'deer'], ['clover', 'hopper'], ['berries', 'mouse'], ['berries', 'fox'], ['berries', 'deer'], ['hopper', 'frog'], ['hopper', 'spider'], ['spider', 'frog'], ['spider', 'mouse'], ['mouse', 'snake'], ['mouse', 'fox'], ['mouse', 'hawk'], ['frog', 'snake'], ['frog', 'hawk'], ['rabbit', 'fox'], ['rabbit', 'hawk'], ['snake', 'hawk'], ['deer', 'wolf'], ['rabbit', 'wolf']], CROWD = [['grass', 'clover'], ['grass', 'berries']];
  var ALL = ['hawk', 'wolf', 'fox', 'snake', 'frog', 'spider', 'mouse', 'rabbit', 'hopper', 'deer', 'grass', 'clover', 'berries'], PLANT = { grass: 1, clover: 1, berries: 1 };
  var TYPES = [{ value: 'chain', label: 'Follow one route' }, { value: 'routes', label: 'Find every route' }, { value: 'net', label: 'What happens in the end' }, { value: 'decide', label: 'Two routes, two strengths' }, { value: 'help', label: 'Who to change' }, { value: 'type', label: 'Name the effect' }];
  var T0 = 'indirect-interactions', T1 = 'trophic-cascades';
  function webOf(sp, r){ // r: draw other strengths
    function q(a, b){ return r ? a + r() * (b - a) : (a + b) / 2; } var L = []; FEED.forEach(function(l){ if(sp.indexOf(l[0]) >= 0 && sp.indexOf(l[1]) >= 0) L.push([l[0], l[1], q(0.1, 0.7), -q(0.2, 1.1)]); }); CROWD.forEach(function(l){ if(sp.indexOf(l[0]) >= 0 && sp.indexOf(l[1]) >= 0) L.push([l[0], l[1], -q(0.1, 0.6), -q(0.1, 0.6), 'rivals for light']); }); return { sp: sp, links: L, e: fill(sp, L) };
  }
  function linked(w){ var n = w.sp.length, seen = [0], i; for(i = 0; i < seen.length; i++) for(var j = 0; j < n; j++) if((w.e[j][seen[i]] || w.e[seen[i]][j]) && seen.indexOf(j) < 0) seen.push(j); return seen.length === n; }
  function cut(r, n, need){ // a web of n species: connected, at least one plant and one meat eater, no eater without food
    for(var g = 0; g < 5000; g++){
      var sp = (need || []).slice(); M.shuffle(r, ALL.slice()).forEach(function(k){ if(sp.length < n && sp.indexOf(k) < 0) sp.push(k); }); sp.sort(function(a, b){ return ALL.indexOf(a) - ALL.indexOf(b); });
      var w = webOf(sp), ok = linked(w) && sp.some(function(k){ return PLANT[k]; }) && sp.every(function(k){ return PLANT[k] || w.links.some(function(l){ return l[1] === k && !l[4]; }); }) && w.links.length <= n + 3; if(ok) return w;
    } throw new Error('food-web-routes-lab: no web');
  }
  function to(R, t){ return R.filter(function(q){ return q.p[q.p.length - 1] === t; }); }
  function verdict(w, s, t){ var q = to(routes(w.e, s), t), a = q.some(function(x){ return x.sign > 0; }), b = q.some(function(x){ return x.sign < 0; }); return !q.length ? 0 : a && b ? 'both' : a ? 1 : -1; }
  function real(w, s, t, r){ // "both" is asked only when the model really gives both answers for these arrows
    var up = 0, dn = 0; for(var i = 0; i < 160 && !(up > 3 && dn > 3); i++){ var v = webOf(w.sp, r); if(!settles(v.e)) continue; var x = solve(v.e, s, 1)[t]; if(x > 0.02) up++; if(x < -0.02) dn++; } return up > 3 && dn > 3; }
  function walk(w, p){ return p.map(function(i){ return nm(w.sp[i]); }).join(' → '); }
  function step(w, i, j, d){ // why j changes when i changes by d
    var a = w.sp[i], b = w.sp[j], l = w.links.filter(function(q){ return q[0] === a && q[1] === b || q[0] === b && q[1] === a; })[0], s = w.e[j][i] > 0 ? d : -d;
    if(l[4]) return cap(amt(a, d)) + (d > 0 ? ' ' + s3(a, 'shade') + ' the ' : ' ' + s3(a, 'leave') + ' more light for the ') + nm(b) + ', so there ' + is(b) + ' ' + amt(b, s) + '.';
    if(l[0] === a) return cap(amt(a, d)) + ' ' + s3(a, 'feed') + ' ' + amt(b, s) + '.'; return cap(amt(a, d)) + ' eat ' + amt(b, d) + ', so there ' + is(b) + ' ' + amt(b, s) + '.';
  }
  function told(w, p, d){ var o = [], x = d; for(var i = 1; i < p.length; i++){ o.push(step(w, p[i - 1], p[i], x)); x *= w.e[p[i]][p[i - 1]] > 0 ? 1 : -1; } return o; }
  function start(w, s, d){ return 'There ' + (d > 0 ? is(w.sp[s]) + ' suddenly many ' + nm(w.sp[s]).replace(/^(grass|clover)$/, 'much $1') : is(w.sp[s]) + ' suddenly ' + (mass(w.sp[s]) ? 'little ' : 'few ') + nm(w.sp[s])).replace('many much', 'much') + ', and it stays that way.'; }
  function pack(o){ o.practice = o.practice || '5'; o.topic = o.topic || T0; return o; }
  var GEN = {
    chain: function(r){
      for(;;){ var w = cut(r, r.pick([4, 5, 5, 6])), s = r.int(0, w.sp.length - 1), q = routes(w.e, s).filter(function(x){ return x.p.length >= 3 && x.p.length <= 5; }); if(!q.length) continue; var p = r.pick(q).p, d = r.pick([-1, 1, -1]), k = [], x = d; for(var i = 1; i < p.length; i++){ x *= w.e[p[i]][p[i - 1]] > 0 ? 1 : -1; k.push(x); }
        if(k.every(function(v){ return v === k[0]; }) && r() < 0.6) continue; var why = told(w, p, d);
        return pack({ type: 'chain', topic: p.length > 3 ? T1 : T0, web: w, s: s, d: d, to: p[p.length - 1], path: p, key: k, level: 'apply', diff: p.length - 1, text: start(w, s, d) + ' Follow only the lit route. What does it do to each species on the way?', todo: 'Choose more or ' + less('hawk') + ' for each one, in order.', whys: why,
          hints: ['Take one rope at a time. The arrow points from the food to the one that eats it.', 'First step: ' + why[0]], solution: why.concat(['A minus link turns the change around, a plus link passes it on. On this route: ' + minus(w, p) + ', so ' + amt(w.sp[s], d) + ' ' + s3(w.sp[s], 'mean') + ' ' + amt(w.sp[p[p.length - 1]], k[k.length - 1]) + ' by this route.']) }); }
    },
    routes: function(r){
      for(;;){ var w = cut(r, r.pick([4, 5, 5, 6])), n = w.sp.length, s = r.int(0, n - 1), t = r.int(0, n - 1); if(s === t) continue; var q = to(routes(w.e, s), t), k = r.pick([2, 2, 3, 3, 4, 1]); if(q.length !== k || k === 1 && q[0].p.length < 4) continue;
        return pack({ type: 'routes', web: w, s: s, to: t, d: 1, key: q.map(function(x){ return x.p.join('-'); }).sort(), practice: '3', level: 'analyze', diff: k > 2 ? 3 : 2, text: 'Find every route from the <b>' + nm(w.sp[s]) + '</b> to the <b>' + nm(w.sp[t]) + '</b>.', todo: 'Start at the ' + nm(w.sp[s]) + ' and tap from species to species along the ropes. A route may go up or down, and passes no species twice.',
          hints: ['Leave the ' + nm(w.sp[s]) + ' by each of their ropes in turn. There ' + (deg(w, s) === 1 ? 'is one' : 'are ' + deg(w, s)) + '.', 'There ' + (k === 1 ? 'is 1 route' : 'are ' + k + ' routes') + ' in all.'], solution: q.map(function(x, i){ return 'Route ' + (i + 1) + ': ' + walk(w, x.p) + '.'; }).concat([k === 1 ? 'There is only one way through, so its sign decides.' : 'A change in the ' + nm(w.sp[s]) + ' reaches the ' + nm(w.sp[t]) + ' by ' + (k === 2 ? 'both' : 'all ' + k) + ' routes, not only by the shortest.']) }); }
    },
    net: function(r){
      var want = r.pick(['both', 'one', 'one']); for(;;){ var w = cut(r, r.pick([4, 5, 5, 6])), n = w.sp.length, s = r.int(0, n - 1), t = r.int(0, n - 1); if(s === t) continue; var q = to(routes(w.e, s), t), v = verdict(w, s, t); if(q.length < 2 || q.length > 4 || (v === 'both') !== (want === 'both')) continue; if(v === 'both' && !real(w, s, t, r)) continue;
        var d = r.pick([-1, 1, -1]), S = w.sp[s], B = w.sp[t], key = v === 'both' ? 'both' : v * d > 0 ? 'more' : 'less';
        return pack({ type: 'net', topic: T0, web: w, s: s, to: t, d: d, key: key, answer: key, level: 'analyze', diff: v === 'both' ? 3 : 2, text: start(w, s, d) + ' What happens to the <b>' + nm(B) + '</b> in the end?', todo: 'Use every route, not only the shortest one.', options: [{ key: 'more', t: 'More ' + nm(B) }, { key: 'less', t: cap(less(B)) + ' ' + nm(B) }, { key: 'both', t: 'The arrows alone cannot tell' }],
          whys: { more: v === 'both' ? 'One route does give that. Now follow the others: does each one push the same way?' : 'Follow each route rope by rope and count the minus links. They all push the other way.', less: v === 'both' ? 'One route does give that. Now follow the others: does each one push the same way?' : 'Follow each route rope by rope and count the minus links. They all push the other way.', both: 'That is right only when routes push in different directions. Here every route pushes the same way.' },
          hints: ['There are ' + q.length + ' routes from the ' + nm(S) + ' to the ' + nm(B) + '. Find the sign of each.', 'Route 1, ' + walk(w, q[0].p) + ': ' + told(w, q[0].p, d).slice(-1)[0]],
          solution: q.map(function(x, i){ return walk(w, x.p) + ': ' + minus(w, x.p) + ', so this route means ' + amt(B, x.sign * d) + '.'; }).concat([v === 'both' ? 'The routes disagree. Which one wins depends on how strong the links are, and arrows do not show that.' : 'Every route pushes the same way, so the answer is sure: ' + amt(B, v * d) + '.']) }); }
    },
    decide: function(r){
      for(;;){ var w = cut(r, r.pick([4, 4, 5])), n = w.sp.length, s = r.int(0, n - 1), t = r.int(0, n - 1); if(s === t) continue; var q = to(routes(w.e, s), t); if(q.length !== 2 || q[0].sign === q[1].sign) continue; var d = r.pick([-1, 1]), B = w.sp[t], up = q[0].sign * d > 0 ? 0 : 1, a = r.pick([2, 3, 4, 5]), b = r.pick([2, 3, 4, 5, 6]), N = r.pick([20, 24, 30, 36, 40, 48, 60, 72, 80, 90, 120]), key = N * a / b; if(a === b || key !== Math.round(key) || N % b) continue;
        var unit = mass(B) ? ' patches of ' + nm(B) : ' ' + nm(B), A = N * a, C = N / b, U = q[up].p, D = q[1 - up].p;
        return pack({ type: 'decide', web: w, s: s, to: t, d: d, key: key, N: N, a: a, b: b, up: U, dn: D, unit: mass(B) ? 'patches' : nm(B), practice: '2', level: 'apply', diff: 3, text: start(w, s, d) + ' There were <b>' + N + unit + '</b>. How many are there once both lit routes have acted?', todo: cap(walk(w, U)) + ' alone: × ' + a + '. ' + cap(walk(w, D)) + ' alone: ÷ ' + b + '. When both act, use both factors.',
          slips: [{ value: A, why: 'That is the first route alone. The second route acts at the same time.' }, { value: C, why: 'That is the second route alone. The first route acts at the same time.' }, { value: N + (A - N) + (C - N), why: 'You added the two changes. Multiply by one factor, then divide by the other.' }, { value: N * b / a, why: 'You swapped the two factors. Multiply by ' + a + ' and divide by ' + b + '.' }].filter(function(x, i, L){ return Math.abs(x.value - key) > 0.6 && L.findIndex(function(y){ return y.value === x.value; }) === i; }),
          hints: ['Start with ' + N + '. Apply one route, then apply the other to the result.', 'By the first route: ' + N + ' × ' + a + ' = ' + A + '. Now divide by ' + b + '.'], solution: ['First route: ' + N + ' × ' + a + ' = ' + A + '.', 'Second route: ' + A + ' ÷ ' + b + ' = ' + key + '.', key > N ? 'More than ' + N + ': the first route wins.' : 'Fewer than ' + N + ': the second route wins.', 'With other strengths and the same arrows, the answer could turn around.'] }); }
    },
    help: function(r){
      for(;;){ var w = cut(r, r.pick([5, 6, 6])), n = w.sp.length, t = r.int(0, n - 1), o = []; for(var i = 0; i < n; i++) if(i !== t) [-1, 1].forEach(function(d){ var v = verdict(w, i, t); o.push({ s: i, d: d, v: v === 'both' ? 'both' : v * d }); });
        if(o.some(function(x){ return x.v === 0; })) continue; var good = M.shuffle(r, o.filter(function(x){ return x.v === 1 && !(w.e[t][x.s] && r() < 0.75); })), bad = M.shuffle(r, o.filter(function(x){ return x.v !== 1; })); if(!good.length) continue; var g = good[0], pick = []; bad.forEach(function(x){ if(pick.length < 3 && !pick.some(function(y){ return y.s === x.s; }) ) pick.push(x); }); if(pick.length < 3 || !pick.some(function(x){ return x.v === 'both'; }) && r() < 0.5) continue;
        var B = w.sp[t], Q = to(routes(w.e, g.s), t), ops = [g].concat(pick).map(function(x){ return { key: x.s + ':' + x.d, t: cap(amt(w.sp[x.s], x.d)), x: x }; }), whys = {}; ops.slice(1).forEach(function(q){ var R = to(routes(w.e, q.x.s), t); whys[q.key] = q.x.v === 'both' ? 'Not sure to help. One route helps the ' + nm(B) + ' and another hurts: ' + walk(w, R[0].p) + ' and ' + walk(w, R.filter(function(z){ return z.sign !== R[0].sign; })[0].p) + '.' : 'That hurts the ' + nm(B) + '. Follow ' + walk(w, R[0].p) + '.'; });
        return pack({ type: 'help', web: w, to: t, s: g.s, d: g.d, key: ops[0].key, answer: ops[0].key, options: M.shuffle(r, ops.map(function(q){ return { key: q.key, t: q.t }; })), whys: whys, practice: '6', level: 'analyze', diff: 3, text: 'You want <b>more ' + nm(B) + '</b>. Which change is sure to help?', todo: 'Sure means that every route to the ' + nm(B) + ' pushes up.',
          hints: ['Start at the ' + nm(B) + ' and go backward. Who eats them, what do they need, and who acts on those?', 'For each choice, find all routes and count the minus links.'], solution: Q.map(function(x){ return walk(w, x.p) + ': ' + told(w, x.p, g.d).join(' '); }).concat([Q.length > 1 ? 'Every route pushes up, so this change is sure to help.' : 'It is the only route, and it pushes up.']) }); }
    },
    type: function(r){
      var K = r.pick(['cascade', 'apparent', 'food', 'help', 'apparent', 'food']); for(;;){ var w = cut(r, r.pick([4, 5, 6])), n = w.sp.length, q = [], i, j, m; function eats(a, b){ return w.links.some(function(l){ return !l[4] && l[0] === w.sp[b] && l[1] === w.sp[a]; }); } function riv(a, b){ return w.links.some(function(l){ return l[4] && (l[0] === w.sp[a] && l[1] === w.sp[b] || l[0] === w.sp[b] && l[1] === w.sp[a]); }); }
        for(i = 0; i < n; i++) for(m = 0; m < n; m++) for(j = 0; j < n; j++){ if(i === j || i === m || j === m) continue; if(K === 'cascade' && eats(i, m) && eats(m, j) || K === 'apparent' && eats(m, i) && eats(m, j) || K === 'food' && eats(i, m) && eats(j, m) || K === 'help' && eats(i, m) && riv(m, j)) q.push([i, m, j]); } if(!q.length) continue; var p = r.pick(q), A = w.sp[p[0]], C = w.sp[p[1]], B = w.sp[p[2]], N = { cascade: 'Trophic cascade', apparent: 'Apparent competition', food: 'Exploitation competition', help: 'Indirect facilitation' }, sg = K === 'cascade' || K === 'help' ? 1 : -1;
        var W = { cascade: 'In a cascade an effect passes down the food chain: an eater, its food, and the food of that food.', apparent: 'Apparent competition needs one enemy that eats both.', food: 'Exploitation competition needs one food that both eat.', help: 'Here the middle species would have to be a rival of the last one.' }, S = { cascade: cap(nm(A)) + ' eat ' + nm(C) + ', and ' + nm(C) + ' eat ' + nm(B) + '. The effect passes down two steps: a trophic cascade.', apparent: cap(nm(C)) + ' eat both ' + nm(A) + ' and ' + nm(B) + '. More of one feeds the enemy of the other: apparent competition.', food: cap(nm(A)) + ' and ' + nm(B) + ' both eat ' + nm(C) + '. Each leaves less for the other: exploitation competition.', help: cap(nm(A)) + ' eat ' + nm(C) + ', the rival of ' + nm(B) + '. That helps the ' + nm(B) + ' without touching ' + (mass(B) ? 'it' : 'them') + ': indirect facilitation.' }, whys = {}; Object.keys(N).forEach(function(k){ if(k !== K) whys[k] = W[k]; });
        return pack({ type: 'type', topic: K === 'cascade' ? T1 : T0, web: w, s: p[0], to: p[2], d: 1, path: p, kind: K, key: K, answer: K, options: M.shuffle(r, Object.keys(N).map(function(k){ return { key: k, t: N[k] }; })), whys: whys, practice: '1', level: 'apply', diff: 2, text: 'Look only at the lit route, from the <b>' + nm(A) + '</b> to the <b>' + nm(B) + '</b>. What is this effect called?', todo: 'Ask who eats whom along the route.', hints: ['What ' + is(C) + ' the ' + nm(C) + ' to the ' + nm(A) + ', and to the ' + nm(B) + '? Food, enemy or rival?', cap(nm(A)) + ' and ' + nm(C) + ': ' + (eats(p[0], p[1]) ? 'the ' + nm(A) + ' eat the ' + nm(C) + '.' : 'the ' + nm(C) + ' eat the ' + nm(A) + '.')], solution: [S[K], cap(minus(w, p)) + ', so more ' + nm(A) + ' ' + s3(A, 'mean') + ' ' + amt(B, sg) + ' by this route.'] }); }
    }
  };
  function deg(w, s){ return w.sp.filter(function(k, j){ return j !== s && w.e[j][s]; }).length; }
  function minus(w, p){ var m = 0; for(var i = 1; i < p.length; i++) if(w.e[p[i]][p[i - 1]] < 0) m++; return m === 0 ? 'no minus link' : m === 1 ? 'one minus link' : ['', '', 'two', 'three', 'four', 'five'][m] + ' minus links, ' + (m % 2 ? 'an odd number' : 'which cancel in pairs'); }
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ var t = type || r.pick(['chain', 'routes', 'net', 'net', 'decide', 'help', 'type']); return clean(GEN[t](r)); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = s.replace(/\s/g, '').replace(/^(\d{1,3}),(\d{3})$/, '$1$2').replace(',', '.').match(/^[^\d.\-]*(\d*\.?\d+)(?:\/(\d*\.?\d+))?/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; }
  function check(p, a){
    if(p.type === 'chain'){ a = a || []; if(p.key.some(function(k, i){ return !a[i]; })) return { ok: false, blank: true, why: ['Choose for every species on the route.'] }; for(var i = 0; i < p.key.length; i++) if(a[i] !== p.key[i]) return { ok: false, at: i, why: [(i ? 'Right up to the ' + nm(p.web.sp[p.path[i]]) + '. ' : '') + p.whys[i].replace(/, so there.*$/, '. What does that do to the ' + nm(p.web.sp[p.path[i + 1]]) + '?').replace(/ feed (more|fewer|less) .*$/, ' ' + 'are food for the ' + nm(p.web.sp[p.path[i + 1]]) + '. What does that do to them?')] }; return { ok: true, why: [] }; }
    if(p.type === 'routes'){ a = a || []; if(!a.length) return { ok: false, blank: true, why: ['Tap a route first: start at the ' + nm(p.web.sp[p.s]) + '.'] }; var miss = p.key.filter(function(k){ return a.indexOf(k) < 0; }); if(!miss.length && a.length === p.key.length) return { ok: true, why: [] }; var q = miss.length ? miss[0].split('-') : null; return { ok: false, why: [q ? 'There is another way through. Look again at the ropes of the ' + nm(p.web.sp[+q[1]]) + '.' : 'One of these is not a route.'] }; }
    if(p.type === 'decide'){ var v = readNum(a); if(v == null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, blank: true, why: ['Type the answer as a number.'] }; if(Math.abs(v - p.key) <= Math.max(0.51, p.key * 0.011)) return { ok: true, why: [] }; var s = p.slips.filter(function(x){ return Math.abs(x.value - v) < 0.6; })[0]; return { ok: false, why: [s ? s.why : 'Not quite. Multiply ' + p.N + ' by one factor and divide by the other.'] }; }
    if(!a) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.foodWebRoutesLab = { STEP: STEP, SP: SP, PLACES: PLACES, CUTS: CUTS, CWORD: CWORD, TYPES: TYPES, FEED: FEED, CROWD: CROWD, det: det, routes: routes, solve: solve, settles: settles, place: place, act: act, most: most, line: line, webOf: webOf, verdict: verdict, to: to, told: told, nm: nm, amt: amt, cap: cap, mass: mass, less: less, generate: generate, check: check, readNum: readNum };
})(window);
