/* Allele Frequencies model: GenMath.alleleFrequencies (docs/tools-v2-genetics-allele-frequencies-brief.md). OWNED BY
   THIS TOOL ONLY. Pure functions, no DOM: the page, the validator and the test run this code.

   One gene with two alleles in a flock of chickens: BB is black, BW blue-gray, WW white. p is the frequency of B,
   q = 1 - p that of W. A genotype is the number of B copies: 2, 1 or 0. Counts and fitnesses are always in the order
   BB, BW, WW.
     hw(p)                        -> [p², 2pq, q²]
     freq(counts)                 -> p, by counting copies
     fitness(who, w)              -> [wBB, wBW, wWW] for the three choices of WHO
     select(p, w), balance(w)     the next generation; the resting frequency when BW is fittest
     migrate(p, m, pm)
     whole(shares, n)             -> whole birds that add up to n (largest remainders)
     flock(p, n)                  -> whole birds at Hardy-Weinberg
     chicks(r, birds)             -> one round of drift: n chicks, each with two copies drawn from random parents,
                                     and how many chicks each parent has: { birds, kids }
     path(r, p, N, gens)          -> p in every generation of one drifting flock
     generate(r, type), grade(q, answer) */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var GENO = [{ d: 2, g: 'BB', name: 'black' }, { d: 1, g: 'BW', name: 'gray' }, { d: 0, g: 'WW', name: 'white' }];
  function sum(l){ return l.reduce(function(a, b){ return a + b; }, 0); }
  function hw(p){ var q = 1 - p; return [p * p, 2 * p * q, q * q]; }
  function freq(c){ return (2 * c[0] + c[1]) / (2 * sum(c)); }
  var WHO = [{ value: 'white', label: 'White' }, { value: 'both', label: 'Gray and white' }, { value: 'ends', label: 'Black and white' }];
  function fitness(who, w){ return who === 'white' ? [1, 1, w] : who === 'both' ? [1, w, w] : [(1 + w) / 2, 1, w]; }
  function mean(p, w){ var h = hw(p); return h[0] * w[0] + h[1] * w[1] + h[2] * w[2]; }
  function select(p, w){ var h = hw(p), t = mean(p, w); return t ? (h[0] * w[0] + h[1] * w[1] / 2) / t : p; }
  function balance(w){ var s = 1 - w[0], t = 1 - w[2]; return t / (s + t); }
  function migrate(p, m, pm){ return (1 - m) * p + m * pm; }
  function whole(sh, n){
    var T = sum(sh), x = sh.map(function(v){ return v * n / T; }), f = x.map(function(v){ return Math.floor(v + 1e-9); }), left = n - sum(f);
    x.map(function(v, i){ return [v - f[i], i]; }).sort(function(a, b){ return b[0] - a[0] || a[1] - b[1]; }).slice(0, left).forEach(function(q){ f[q[1]]++; });
    return f;
  }
  /* Whole birds at Hardy-Weinberg. When p is a whole number of copies (0.5 of 20) the birds carry exactly that many. */
  function flock(p, n){
    var c = 2 * n * p, k = Math.round(c);
    if(Math.abs(c - k) > 1e-6) return whole(hw(p), n);
    var b = 2 * Math.round((2 * p * (1 - p) * n - k % 2) / 2) + k % 2; b = Math.max(0, Math.min(b, k, 2 * n - k));
    return [(k - b) / 2, b, n - (k - b) / 2 - b];
  }
  function chicks(r, birds){
    var n = birds.length, out = [], kids = birds.map(function(){ return 0; });
    for(var i = 0; i < n; i++){
      var a = Math.floor(r() * n), b = Math.floor(r() * n); kids[a]++; if(b !== a) kids[b]++;
      out.push((r() * 2 < birds[a] ? 1 : 0) + (r() * 2 < birds[b] ? 1 : 0));
    }
    return { birds: out, kids: kids };
  }
  function path(r, p, N, gens){
    var b = [], c = flock(p, N), out = [freq(c)]; GENO.forEach(function(g, i){ for(var k = 0; k < c[i]; k++) b.push(g.d); });
    for(var t = 0; t < gens; t++){ b = chicks(r, b).birds; out.push(sum(b) / (2 * N)); }
    return out;
  }

  /* ---------------------------------------------------------- problems */
  var TYPES = [
    { value: 'count', label: 'Count the alleles' },
    { value: 'expected', label: 'Expected genotypes' },
    { value: 'carrier', label: 'Carriers' },
    { value: 'select', label: 'After selection' },
    { value: 'migrate', label: 'After migration' },
    { value: 'name', label: 'Name the push' }
  ];
  function num(x, d){ return String(+(x + 1e-10).toFixed(d == null ? 3 : d)); }
  // p and N that give whole birds
  var EVEN = []; [[100, 10], [50, 5], [150, 5], [80, 4], [160, 4], [40, 2], [120, 2]].forEach(function(q){ for(var k = 1; k < q[1]; k++) EVEN.push([k / q[1], q[0]]); });
  var B = '<i>B</i>', W = '<i>W</i>';
  function generate(r, type){
    var q = { type: type, practice: '4' }, c, p, i;
    if(type === 'count'){
      do { var n = 5 * r.int(6, 32), a = r(), b = r(), x = Math.min(a, b), y = Math.abs(a - b); c = whole([x, y, 1 - x - y], n); p = freq(c); } while(c.some(function(v){ return v < 4; }) || Math.abs(p - c[0] / n) < 0.03 || Math.abs(p - Math.sqrt(c[0] / n)) < 0.02 || Math.abs(p - 0.5) < 0.03);
      q.topic = 'hardy-weinberg-genetics'; q.counts = c; q.N = n; q.key = [p]; q.cells = ['p, the frequency of B'];
      q.text = 'A flock has ' + c[0] + ' black (BB), ' + c[1] + ' gray (BW) and ' + c[2] + ' white (WW) birds. What is the frequency of ' + B + '?'; q.todo = 'To two decimals or more.';
      q.hints = ['Each bird has two copies, so the flock has 2 × ' + n + ' = ' + 2 * n + ' copies.', 'A black bird has two copies of ' + B + ', a gray bird has one.'];
      q.solution = ['<b>Copies of ' + B + ':</b> 2 × ' + c[0] + ' + ' + c[1] + ' = ' + (2 * c[0] + c[1]) + '.', '<b>All copies:</b> 2 × ' + n + ' = ' + 2 * n + '.', '<b>p</b> = ' + (2 * c[0] + c[1]) + ' / ' + 2 * n + ' = ' + num(p) + ', so q = ' + num(1 - p) + '.'];
    } else if(type === 'expected'){
      var e = r.pick(EVEN), giveQ = r() < 0.4; p = e[0]; c = hw(p).map(function(v){ return Math.round(v * e[1]); });
      q.topic = 'hardy-weinberg-genetics'; q.p0 = p; q.N = e[1]; q.key = c; q.cells = ['black (BB)', 'gray (BW)', 'white (WW)']; q.giveQ = giveQ;
      q.text = (giveQ ? 'The frequency of ' + W + ' is ' + num(1 - p) : 'The frequency of ' + B + ' is ' + num(p)) + '. The birds mate at random. How many of the next ' + e[1] + ' chicks do you expect of each kind?'; q.todo = 'Counts, not shares.';
      q.hints = [giveQ ? 'p = 1 − ' + num(1 - p) + ' = ' + num(p) + '.' : 'q = 1 − ' + num(p) + ' = ' + num(1 - p) + '.', 'Black is p², gray is 2pq, white is q². Multiply each by ' + e[1] + '.'];
      q.solution = ['<b>p</b> = ' + num(p) + ' and <b>q</b> = ' + num(1 - p) + '.', '<b>Black:</b> p² = ' + num(p * p, 4) + ', times ' + e[1] + ' = ' + c[0] + '.', '<b>Gray:</b> 2pq = ' + num(2 * p * (1 - p), 4) + ', times ' + e[1] + ' = ' + c[1] + '.', '<b>White:</b> q² = ' + num((1 - p) * (1 - p), 4) + ', times ' + e[1] + ' = ' + c[2] + '.'];
    } else if(type === 'carrier'){
      var k = r.pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100]), one = k * k, f = 1 / k, cr = 2 * f * (1 - f);
      q.topic = 'hardy-weinberg-genetics'; q.one = one; q.q0 = f; q.key = [cr]; q.cells = ['share of carriers'];
      q.text = 'A recessive condition (<i>dd</i>) shows in 1 of ' + one.toLocaleString('en-US') + ' chicks. Assume Hardy-Weinberg. What share of all chicks are carriers (<i>Dd</i>)?'; q.todo = 'A decimal, a fraction or a percent.';
      q.hints = ['Only <i>dd</i> chicks can be recognized. Their share is q².', 'q = √(1/' + one.toLocaleString('en-US') + ') = 1/' + k + ' = ' + num(f, 4) + '. Carriers are 2pq.'];
      q.solution = ['<b>q²</b> = 1/' + one.toLocaleString('en-US') + ', so q = 1/' + k + ' = ' + num(f, 4) + '.', '<b>p</b> = 1 − ' + num(f, 4) + ' = ' + num(1 - f, 4) + '.', '<b>Carriers:</b> 2pq = 2 × ' + num(1 - f, 4) + ' × ' + num(f, 4) + ' = ' + num(cr, 4) + ', about 1 in ' + num(1 / cr, 1) + '.', 'That is about ' + Math.round(cr / (f * f)) + ' carriers for each chick that shows the condition.'];
    } else if(type === 'select'){
      do { p = r.int(2, 8) / 10; q.who = r.pick(['white', 'white', 'both', 'ends']); q.w = fitness(q.who, r.pick([0, 0.2, 0.5, 0.8])); i = 1 - select(p, q.w); } while(Math.abs(i - (1 - p)) < 0.012);
      var h = hw(p), w = q.w, tot = mean(p, w);
      q.topic = 'selection-genetics'; q.p0 = p; q.key = [i]; q.cells = ['q, the frequency of W'];
      q.text = 'The frequency of ' + W + ' is ' + num(1 - p) + ' at birth. Relative fitness: black ' + num(w[0]) + ', gray ' + num(w[1]) + ', white ' + num(w[2]) + '. What is the frequency of ' + W + ' in the next generation?'; q.todo = 'To two decimals or more.';
      q.hints = ['At birth: black ' + num(h[0], 4) + ', gray ' + num(h[1], 4) + ', white ' + num(h[2], 4) + '. Multiply each by its fitness.', 'The total after selection is ' + num(tot, 4) + '. Divide by it, then take all of white and half of gray.'];
      q.solution = ['<b>Birth:</b> ' + h.map(function(v){ return num(v, 4); }).join(', ') + '.', '<b>Times fitness:</b> ' + h.map(function(v, j){ return num(v * w[j], 4); }).join(', ') + '. Total ' + num(tot, 4) + ', the mean fitness.', '<b>New q</b> = (' + num(h[2] * w[2], 4) + ' + ½ × ' + num(h[1] * w[1], 4) + ') / ' + num(tot, 4) + ' = ' + num(i) + '.'];
    } else if(type === 'migrate'){
      var m, pm; do { p = r.int(1, 19) / 20; pm = r.int(0, 10) / 10; m = r.pick([0.05, 0.1, 0.2, 0.25]); } while(Math.abs(p - pm) < 0.25);
      i = migrate(p, m, pm); q.topic = 'drift-migration-mutation'; q.p0 = p; q.pm = pm; q.m = m; q.key = [i]; q.cells = ['p, the frequency of B'];
      q.text = B + ' has a frequency of ' + num(p) + ' on the island and ' + num(pm) + ' on the mainland. ' + num(m * 100) + '% of the breeding birds are newcomers from the mainland. What is the frequency of ' + B + ' in the next generation?'; q.todo = 'To two decimals or more.';
      q.hints = ['Split the parents: ' + num(1 - m) + ' are from the island and ' + num(m) + ' from the mainland.', 'p′ = (1 − m) × p + m × the mainland’s p.'];
      q.solution = ['<b>Island parents:</b> ' + num(1 - m) + ' × ' + num(p) + ' = ' + num((1 - m) * p, 4) + '.', '<b>Newcomers:</b> ' + num(m) + ' × ' + num(pm) + ' = ' + num(m * pm, 4) + '.', '<b>New p</b> = ' + num(i, 4) + '. The gap to the mainland closes by ' + num(m * 100) + '%.'];
    } else {
      var kind = r.pick(['drift', 'select', 'migrate', 'none']), lines = [], st = [0.1, 0.25, 0.4, 0.55, 0.7, 0.9], t, v, l;
      pm = r.pick([0.3, 0.4, 0.6]); q.kind = kind; q.pm = pm;
      if(kind === 'drift'){ do { lines = st.map(function(){ return path(r, 0.5, 10, 50); }); var ends = lines.map(function(x){ return x[50]; }); } while(Math.min.apply(null, ends) > 0.1 || Math.max.apply(null, ends) < 0.9); }
      else st.forEach(function(s0){ l = [s0]; v = s0; for(t = 0; t < 50; t++){ v = kind === 'none' ? v : kind === 'select' ? select(v, [1, 1, 0.5]) : migrate(v, 0.1, pm); l.push(v); } lines.push(l); });
      q.topic = kind === 'select' ? 'selection-genetics' : kind === 'none' ? 'hardy-weinberg-genetics' : 'drift-migration-mutation'; q.lines = lines; q.practice = '3';
      q.text = 'Each line is one flock. What is at work in all six?'; q.todo = '';
      q.options = M.shuffle(r, [
        { id: 'drift', t: 'Drift: the flocks have 10 birds each', why: { select: 'Drift has no direction. Here every line goes the same way.', migrate: 'Drift makes flocks different. These flocks become alike.', none: 'In ten birds chance would move p in every generation.' } },
        { id: 'select', t: 'Selection: white birds have fitness 0.5', why: { drift: 'Selection would push every line the same way. These go up and down.', migrate: 'Selection against white would carry every line up toward 1. Some of these go down.', none: 'Selection against white would carry every line up.' } },
        { id: 'migrate', t: 'Migration from a mainland where p is ' + num(pm), why: { drift: 'Migration would bring the lines together near ' + num(pm) + '. These spread apart.', select: 'Migration would stop the lines at ' + num(pm) + '. These go past it, toward 1.', none: 'Migration would pull every line toward ' + num(pm) + '.' } },
        { id: 'none', t: 'Nothing: very large flocks, no push', why: { drift: 'Without a push p stays where it is. These lines move.', select: 'Without a push p stays where it is. These lines move.', migrate: 'Without a push p stays where it is. These lines move.' } }
      ].map(function(o){ return { id: o.id, t: o.t, ok: o.id === kind, why: o.why[kind] || '' }; }));
      q.hints = ['Do the lines go the same way, come together, spread apart or stay flat?', 'Chance spreads flocks apart. Migration brings them together. Selection carries them all one way.'];
      q.solution = [{ drift: '<b>The lines jump up and down</b> and spread apart, though all began at 0.5. Some reach 0 or 1 and stay there. That is drift.', select: '<b>Every line climbs toward 1</b>, wherever it began. The climb slows as ' + W + ' gets rare, because most of its copies are then in gray birds, who lose nothing here.', migrate: '<b>Every line heads for ' + num(pm) + '</b>, from above and from below. That is the mainland’s frequency.', none: '<b>Every line is flat.</b> In a very large flock with no selection, migration or mutation, p stays where it began.' }[kind]];
    }
    return q;
  }
  function near(x, a, t){ return Math.abs(x - a) <= t + 1e-9; }
  function tol(q){ return q.type === 'expected' ? 0.5 - 1e-6 : q.type === 'carrier' ? Math.max(0.02 * q.key[0], 0.0000501) : 0.00501; }
  function slip(q, i, x){
    var c, n, p, h, w;
    if(q.type === 'count'){
      c = q.counts; n = q.N; p = q.key[0];
      if(near(x, 1 - p, 0.00501)) return 'That is the frequency of ' + W + '. Count the copies of ' + B + '.';
      if(near(x, c[0] / n, 0.00501)) return 'That is the share of black birds. Gray birds carry ' + B + ' too.';
      if(near(x, Math.sqrt(c[0] / n), 0.00501)) return 'You can see every genotype, so count the copies. A square root would assume Hardy-Weinberg.';
      if(near(x, (c[0] + c[1]) / n, 0.00501)) return 'That is the share of birds that have ' + B + '. Count copies: a black bird has two.';
      if(near(x, (2 * c[0] + c[1]) / n, 0.0101)) return 'Every bird has two copies, so divide by ' + 2 * n + '.';
      return 'Add two copies for each black bird and one for each gray bird, then divide by ' + 2 * n + '.';
    }
    if(q.type === 'expected'){
      p = q.p0; h = hw(p);
      if(near(x, h[i], 0.005)) return 'That is a share. Multiply it by ' + q.N + '.';
      if(i === 1 && near(x, q.key[1] / 2, 0.5)) return 'There are two ways to get one of each copy, so it is 2pq.';
      if(i !== 1 && near(x, (i ? 1 - p : p) * q.N, 0.5)) return 'A chick needs two copies, so square the frequency.';
      if(i !== 1 && near(x, q.key[2 - i], 0.5) ) return 'Black and white are the wrong way around.';
      return ['p² × ', '2pq × ', 'q² × '][i] + q.N + '.';
    }
    if(q.type === 'carrier'){
      var f = q.q0;
      if(near(x, f, 0.02 * f)) return 'That is q, the frequency of the allele. Carriers are 2pq.';
      if(near(x, f * f, 0.02 * f * f)) return 'That is the share of chicks that show the condition, q².';
      if(near(x, f * (1 - f), 0.02 * f)) return 'That is pq. A carrier can get <i>d</i> from either parent, so it is 2pq.';
      if(near(x, 2 / q.one, 0.02 * 2 / q.one) || near(x, 2 / q.one * (1 - 1 / q.one), 0.02 * 2 / q.one)) return 'You used q² in place of q. Take the square root first.';
      return 'Take the square root of 1/' + q.one.toLocaleString('en-US') + ' to get q, then work out 2pq.';
    }
    if(q.type === 'select'){
      p = q.p0; w = q.w; h = hw(p);
      if(near(x, 1 - q.key[0], 0.00501)) return 'That is the frequency of ' + B + '. The question asks for ' + W + '.';
      if(near(x, h[2] * w[2] + h[1] * w[1] / 2, 0.00501)) return 'You did not divide by the total, ' + num(mean(p, w), 4) + '.';
      if(near(x, h[2] * w[2] / mean(p, w), 0.00501)) return 'Those are the white birds only. Half of the copies in gray birds are ' + W + ' too.';
      if(near(x, 1 - p, 0.00501)) return 'That is the frequency before selection.';
      return 'Multiply each genotype by its fitness, divide by the total, then take all of white and half of gray.';
    }
    if(near(x, q.p0, 0.00501)) return 'That is the island before anyone arrived.';
    if(near(x, q.m * q.p0 + (1 - q.m) * q.pm, 0.00501)) return 'The shares are swapped. Newcomers are ' + num(q.m) + ' of the parents, not ' + num(1 - q.m) + '.';
    if(near(x, (q.p0 + q.pm) / 2, 0.00501)) return 'That weighs both groups equally. Newcomers are only ' + num(q.m) + ' of the parents.';
    if(near(x, (1 - q.m) * q.p0, 0.00501)) return 'That leaves out the copies the newcomers bring.';
    return num(1 - q.m) + ' × ' + num(q.p0) + ' + ' + num(q.m) + ' × ' + num(q.pm) + '.';
  }
  function grade(q, a){
    if(q.options){ var o = q.options.filter(function(x){ return x.id === a; })[0]; return !o ? { ok: false, blank: true, why: ['Pick one.'] } : { ok: o.ok, why: o.ok ? [] : [o.why] }; }
    if(a.some(function(x){ return x == null; })) return { ok: false, blank: true, why: [q.key.length > 1 ? 'Fill in every box with a number.' : 'Type a number.'] };
    var t = tol(q), cells = a.map(function(x, i){ return near(x, q.key[i], t); }), why = [];
    cells.forEach(function(c, i){ if(!c) why.push((q.key.length > 1 ? '<b>' + q.cells[i].charAt(0).toUpperCase() + q.cells[i].slice(1) + ':</b> ' : '') + slip(q, i, a[i])); });
    return { ok: !why.length, cells: cells, why: why };
  }
  M.register('alleleFrequencies', { GENO: GENO, WHO: WHO, TYPES: TYPES, EVEN: EVEN, sum: sum, hw: hw, freq: freq, fitness: fitness, mean: mean, select: select, balance: balance, migrate: migrate, whole: whole, flock: flock, chicks: chicks, path: path, num: num, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
