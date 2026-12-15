/* Cross Builder model: GenMath.crossBuilder (docs/tools-v2-cross-builder-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/cross-builder.mjs) and the test
   (scripts/test/genetics-tool-cross-builder.test.mjs) run this code.

   A parent is a list of doses, one per gene: 2 = RR, 1 = Rr, 0 = rr (the number of dominant alleles). Genes assort
   independently and one allele of each is completely dominant.
   A class (phenotype) is a number whose bits, first gene highest, are 0 = dominant, 1 = recessive: the order of the
   jars, left to right, and of a ratio.

     GENES                       the three traits: letter, name, what each allele shows
     gametes(g)                  -> [[1, 0], ...] every different gamete (1 = dominant allele); all equally likely
     gene(a, b)                  -> [dominant, recessive] out of 4 for one gene
     classes(A, B)               -> expected parts per class, out of 4^n, by multiplying gene by gene
     ratio(A, B), reduce(list)   the same in lowest whole numbers (a class that cannot appear is 0)
     offspring(egg, pollen)      -> { geno: [2, 1], cls }
     genoText(g), className(c, n)
     generate(r, type)           -> one problem (types below); r is M.rng(seed)
     grade*(p, answer)           -> { ok, why: [html], blank? }
   Types: ratio (write the ratio), chance (one class), back (one hidden parent), both (two hidden parents), target. */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var GENES = [
    { id: 'shape', L: 'R', l: 'r', name: 'shape', dom: 'round', rec: 'wrinkled' },
    { id: 'color', L: 'Y', l: 'y', name: 'color', dom: 'yellow', rec: 'green' },
    { id: 'flower', L: 'P', l: 'p', name: 'flower', dom: 'purple', rec: 'white' }
  ];
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function sum(l){ return l.reduce(function(s, x){ return s + x; }, 0); }
  function reduce(l){ var g = l.reduce(function(a, b){ return gcd(a, b); }, 0) || 1; return l.map(function(x){ return x / g; }); }
  function gametes(g){
    return g.reduce(function(list, d){
      var al = d === 2 ? [1] : d === 0 ? [0] : [1, 0], out = [];
      list.forEach(function(h){ al.forEach(function(a){ out.push(h.concat(a)); }); });
      return out;
    }, [[]]);
  }
  function gene(a, b){ var rec = (2 - a) * (2 - b); return [4 - rec, rec]; }
  function classes(A, B){
    return A.reduce(function(list, a, i){
      var g = gene(a, B[i]), out = [];
      list.forEach(function(x){ out.push(x * g[0], x * g[1]); });
      return out;
    }, [1]);
  }
  function ratio(A, B){ return reduce(classes(A, B)); }
  function clsOf(geno){ return geno.reduce(function(c, d){ return c * 2 + (d ? 0 : 1); }, 0); }
  function offspring(e, p){ var geno = e.map(function(a, i){ return a + p[i]; }); return { geno: geno, cls: clsOf(geno) }; }
  function bit(c, i, n){ return (c >> (n - 1 - i)) & 1; }
  function pair(d, i){ var g = GENES[i]; return d === 2 ? g.L + g.L : d === 1 ? g.L + g.l : g.l + g.l; }
  function genoText(g){ return g.map(pair).join(' '); }
  function genoHtml(g){ return '<i>' + genoText(g) + '</i>'; }
  function trait(i, rec){ return rec ? GENES[i].rec : GENES[i].dom; }
  function className(c, n){ var out = []; for(var i = 0; i < n; i++) out.push(trait(i, bit(c, i, n)) + (i === 2 ? ' flowers' : '')); return out.join(', '); }
  function phrase(c, n){ return trait(0, bit(c, 0, n)) + (n > 1 ? ' and ' + trait(1, bit(c, 1, n)) : '') + (n > 2 ? ' with ' + trait(2, bit(c, 2, n)) + ' flowers' : ''); }
  function looks(g){ return className(clsOf(g), g.length); }
  function frac(a, b){ var g = gcd(a, b) || 1; return b / g === 1 ? String(a / g) : (a / g) + '/' + (b / g); }
  function same(a, b){ return a.length === b.length && a.every(function(x, i){ return x === b[i]; }); }
  // "3 round : 1 wrinkled", "all round"
  function geneWords(a, b, i){
    var g = reduce(gene(a, b));
    return !g[1] ? 'all ' + GENES[i].dom : !g[0] ? 'all ' + GENES[i].rec : g[0] + ' ' + GENES[i].dom + ' : ' + g[1] + ' ' + GENES[i].rec;
  }
  function geneCross(a, b, i){ return '<i>' + pair(a, i) + '</i> × <i>' + pair(b, i) + '</i>'; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function ratioText(l){ return l.join(' : '); }
  // Split observed or expected class numbers by one gene: [dominant, recessive].
  function byGene(l, i, n){ var d = [0, 0]; l.forEach(function(x, c){ d[bit(c, i, n)] += x; }); return d; }

  /* ---------------------------------------------------------- problems */
  var TYPES = [
    { value: 'ratio', label: 'Find the ratio' },
    { value: 'chance', label: 'Find one chance' },
    { value: 'back', label: 'Find a hidden parent' },
    { value: 'both', label: 'Find both parents' },
    { value: 'target', label: 'Choose the parents' }
  ];
  function rndGeno(r, n, w){ var g = []; for(var i = 0; i < n; i++) g.push(r.pick(w || [2, 1, 1, 1, 0])); return g; }
  function splits(A, B){ return A.filter(function(a, i){ var g = gene(a, B[i]); return g[0] && g[1]; }).length; }
  /* Counts that look sampled but stay readable: each gene's split is within 4 points of its expected share, and a
     class that can appear does appear. */
  function counts(r, A, B, N){
    var p = classes(A, B), T = sum(p), n = A.length, t, c, i, k;
    for(t = 0; t < 400; t++){
      c = p.map(function(){ return 0; });
      for(k = 0; k < N; k++){ var u = r() * T, j = 0; while(u >= p[j]){ u -= p[j]; j++; } c[j]++; }
      var ok = p.every(function(x, j){ return !x || c[j] > 0; });
      for(i = 0; i < n && ok; i++) if(Math.abs(byGene(c, i, n)[1] / N - gene(A[i], B[i])[1] / 4) > 0.04) ok = false;
      if(ok) return c;
    }
    return p.map(function(x){ return Math.round(x * N / T); });
  }
  function topicOf(type, A, B, n){
    if(type === 'back' && sum(A) === 0) return 'testcrosses';
    return n === 1 ? (type === 'back' || type === 'both' ? 'testcrosses' : 'one-gene-crosses') : n === 2 ? 'two-gene-crosses' : 'probability-multi-gene';
  }
  function steps(A, B){
    return A.map(function(a, i){ return '<b>' + cap(GENES[i].name) + ':</b> ' + geneCross(a, B[i], i) + ' gives ' + geneWords(a, B[i], i) + '.'; });
  }
  function product(A, B){
    var n = A.length, cl = classes(A, B), per = A.map(function(a, i){ return reduce(gene(a, B[i])); }), out = [];
    cl.forEach(function(x, c){
      if(!x) return;
      var f = per.map(function(g, i){ return g[bit(c, i, n)]; });
      out.push(className(c, n) + ': ' + (n > 1 ? f.join('\u00a0×\u00a0') + '\u00a0=\u00a0' : '') + f.reduce(function(a, b){ return a * b; }, 1));
    });
    return out.join('<br>');
  }
  function generate(r, type){
    if(!type) type = r.pick(['ratio', 'ratio', 'chance', 'chance', 'back', 'back', 'both', 'target', 'target']);
    var n, A, B, p = { type: type }, i, guard = 0;
    if(type === 'ratio'){
      n = r.pick([1, 2, 2, 2]);
      do { A = rndGeno(r, n); B = rndGeno(r, n); } while(splits(A, B) < 1 || (n === 2 && splits(A, B) < 2 && r() < 0.75));
      p.key = ratio(A, B);
      p.text = 'What offspring ratio do these parents give?';
      p.todo = 'Work out each gene, then multiply. Write 0 for a kind that cannot appear.';
      p.solution = steps(A, B).concat(n > 1 ? '<b>Multiply:</b><br>' + product(A, B) : '<b>Ratio:</b> ' + ratioText(p.key) + '.');
    } else if(type === 'chance'){
      n = r.pick([2, 3, 3]);
      var cl, T = Math.pow(4, n), ok;
      do { A = rndGeno(r, n); B = rndGeno(r, n); cl = classes(A, B); ok = cl.map(function(x, c){ return x && x < T ? c : -1; }).filter(function(c){ return c > -1; }); } while(splits(A, B) < 2 || !ok.length);
      p.cls = r.pick(ok); p.num = cl[p.cls]; p.den = T; p.key = p.num / T;
      p.text = 'What is the chance that one offspring is <b>' + phrase(p.cls, n) + '</b>?';
      p.todo = 'A fraction, decimal or percent all work.';
      var fs = A.map(function(a, i){ return frac(gene(a, B[i])[bit(p.cls, i, n)], 4); });
      p.solution = A.map(function(a, i){ return '<b>' + cap(GENES[i].name) + ':</b> ' + geneCross(a, B[i], i) + ' gives ' + trait(i, bit(p.cls, i, n)) + ' with chance ' + fs[i] + '.'; })
        .concat('<b>Multiply:</b> ' + fs.join(' × ') + ' = ' + frac(p.num, p.den) + '.');
    } else if(type === 'back'){
      // Parent 1 is never RR for a gene: an RR parent hides what parent 2 gave.
      n = r.pick([1, 2, 2, 3]);
      A = r() < 0.3 ? rndGeno(r, n, [0]) : rndGeno(r, n, [1, 1, 0]);
      B = rndGeno(r, n, [2, 1, 1, 0]);
      p.N = n === 1 ? r.int(60, 120) : n === 2 ? r.int(160, 320) : r.int(480, 640);
      p.counts = counts(r, A, B, p.N);
      p.text = 'These ' + p.N + ' offspring came from parent 1 and a hidden parent 2. What is parent 2?';
      p.todo = 'Tap parent 2’s genes on the picture to set them, then check.';
    } else if(type === 'both'){
      n = r.pick([1, 2, 2]);
      // Two parents that both look dominant with no recessive offspring leave one genotype open, so that is left out.
      do {
        A = rndGeno(r, n, [2, 1, 1, 0]); B = rndGeno(r, n, [2, 1, 1, 0]);
      } while(A.some(function(a, i){ return a && B[i] && a + B[i] > 2; }) || !splits(A, B));
      p.N = n === 1 ? r.int(60, 120) : r.int(160, 320);
      p.counts = counts(r, A, B, p.N);
      p.text = 'You see both parents and their ' + p.N + ' offspring. What are the two genotypes?';
      p.todo = 'Tap the genes on the picture to set them, then check.';
    } else {
      n = r.pick([1, 2, 2, 2, 3]);
      do { A = rndGeno(r, n, [2, 1, 1, 0]); B = rndGeno(r, n, [2, 1, 1, 0]); } while(splits(A, B) < Math.min(2, n) || ++guard > 400);
      p.target = ratio(A, B);
      p.text = 'Choose two parents that should give <b>' + ratioText(p.target) + '</b>.';
      p.todo = 'The jars show the target, left to right. Tap the genes to set both parents, then check.';
    }
    p.n = n; p.A = A; p.B = B;
    p.topic = topicOf(type, A, B, n);
    p.practice = type === 'ratio' ? '2' : type === 'chance' ? '4' : '3';
    if(p.counts) p.solution = A.map(function(a, i){
      var o = byGene(p.counts, i, n), g = GENES[i];
      return '<b>' + cap(g.name) + ':</b> ' + o[0] + ' ' + g.dom + ', ' + o[1] + ' ' + g.rec + ', ' + splitWords(o) + '. ' + backWhy(type, a, B[i], i);
    }).concat(type === 'back' ? '<b>Parent 2:</b> ' + genoHtml(B) + '.' : '<b>The parents:</b> ' + genoHtml(A) + ' × ' + genoHtml(B) + '.');
    if(p.target) p.solution = A.map(function(a, i){
      var o = reduce(byGene(p.target, i, n)), g = GENES[i];
      return '<b>' + cap(g.name) + ':</b> the target needs ' + (!o[1] ? 'all ' + g.dom : !o[0] ? 'all ' + g.rec : o[0] + ' ' + g.dom + ' : ' + o[1] + ' ' + g.rec) + '. ' + targetWhy(o, i);
    }).concat(ways(p) > 1 ? ['<b>One pair that works:</b> ' + genoHtml(A) + ' × ' + genoHtml(B) + '. There are ' + ways(p) + ' ways to set the two parents.'] : ['<b>The only pair:</b> ' + genoHtml(A) + ' × ' + genoHtml(B) + '.']);
    return p;
  }
  function splitWords(o){
    if(!o[1] || !o[0]) return 'so only one kind';
    var q = o[0] / o[1];
    return 'about ' + (q > 1.7 ? '3 : 1' : '1 : 1');
  }
  function backWhy(type, a, b, i){
    var g = GENES[i], R = '<i>' + g.L + '</i>', rr = '<i>' + pair(0, i) + '</i>', Rr = '<i>' + pair(1, i) + '</i>', RR = '<i>' + pair(2, i) + '</i>';
    if(a === 1 && b === 1) return 'A 3 : 1 split needs two ' + Rr + ' parents.';
    if(a + b === 1) return 'A 1 : 1 split needs ' + Rr + ' × ' + rr + (type === 'back' ? ', so parent 2 is <i>' + pair(b, i) + '</i>.' : '. The parent that looks ' + g.rec + ' is ' + rr + '.');
    if(a === 0 && b === 0) return 'Every offspring is ' + rr + ', so neither parent has an ' + R + ' to give.';
    // one parent RR (a is never 2 in "back")
    return type === 'back' ? 'Parent 1 can give <i>' + g.l + '</i>, yet none are ' + g.rec + ', so parent 2 always gives ' + R + ': it is ' + RR + '.'
      : 'The ' + g.rec + ' parent is ' + rr + '. None of the offspring are ' + g.rec + ', so the other parent always gives ' + R + ': it is ' + RR + '.';
  }
  function targetWhy(o, i){
    var g = GENES[i], Rr = '<i>' + pair(1, i) + '</i>', rr = '<i>' + pair(0, i) + '</i>', RR = '<i>' + pair(2, i) + '</i>';
    return !o[1] ? 'Make at least one parent ' + RR + '.' : !o[0] ? 'Make both parents ' + rr + '.' : o[0] === 3 ? 'Use ' + Rr + ' × ' + Rr + '.' : 'Use ' + Rr + ' × ' + rr + ', either way around.';
  }
  function every(n, f){ var t = Math.pow(3, n); for(var k = 0; k < t; k++){ var g = [], x = k; for(var i = 0; i < n; i++){ g.push(x % 3); x = Math.floor(x / 3); } f(g); } }
  // Every pair of parents that answers a problem (order counts: parent 1, parent 2).
  function answers(p){
    var out = [];
    every(p.n, function(A){ every(p.n, function(B){ if(gradeParents(p, A, B).ok) out.push([A, B]); }); });
    return out;
  }
  function ways(p){
    // multiplied gene by gene: 5 genotype pairs show no recessive, 1 gives 3:1, 2 give 1:1, 1 is all recessive
    return p.A.reduce(function(w, a, i){ var g = gene(a, p.B[i]); return w * (g[1] === 0 ? 5 : g[1] === 2 ? 2 : 1); }, 1);
  }

  /* ----------------------------------------------------------- grading */
  function gradeRatio(p, list){
    if(list.some(function(x){ return x == null || !isFinite(x) || x < 0; }) || !sum(list)) return { ok: false, blank: true, why: ['Type a number for every kind. Use 0 for a kind that cannot appear.'] };
    var T = sum(list), K = sum(p.key), ok = list.every(function(x, i){ return Math.abs(x / T - p.key[i] / K) < 0.002; });
    if(ok) return { ok: true, why: [] };
    var why = [];
    p.A.forEach(function(a, i){
      var o = byGene(list, i, p.n), e = gene(a, p.B[i]);
      if(Math.abs(o[1] / T - e[1] / 4) > 0.002) why.push('Your numbers do not give the right split for <b>' + GENES[i].name + '</b>. Look again at ' + geneCross(a, p.B[i], i) + '.');
    });
    if(!why.length) why.push('Each gene’s split is right on its own. Now multiply the two splits for every kind.');
    return { ok: false, why: why };
  }
  function gradeChance(p, x){
    if(x == null || !isFinite(x)) return { ok: false, blank: true, why: ['Type a number, such as 3/16 or 0.19.'] };
    if(Math.abs(x - p.key) <= Math.max(0.0051 * p.key, 0.00051) || (Math.abs(x - p.key) <= 0.0051 && Math.abs(x - M.round(p.key, 2)) < 1e-9)) return { ok: true, why: [] };
    var n = p.n, f = p.A.map(function(a, i){ return gene(a, p.B[i])[bit(p.cls, i, n)] / 4; });
    if(Math.abs(x - sum(f)) < 0.002) return { ok: false, why: ['You added. The offspring must be all of these at once, so multiply.'] };
    if(x > 1) return { ok: false, why: ['A chance is never more than 1.'] };
    for(var i = 0; i < n; i++) if(Math.abs(x * f[i] - p.key) < 0.0005 && f[i] < 1) return { ok: false, why: ['One gene is missing: multiply by the chance for <b>' + GENES[i].name + '</b> too.'] };
    for(i = 0; i < n; i++){
      // the genotype chance (1/2 for Rr) used for the phenotype
      if(!bit(p.cls, i, n) && p.A[i] === 1 && p.B[i] === 1 && Math.abs(x - p.key / 0.75 * 0.5) < 0.0005) return { ok: false, why: ['Count every offspring that <b>looks</b> dominant: <i>' + pair(2, i) + '</i> and <i>' + pair(1, i) + '</i> together.'] };
    }
    return { ok: false, why: ['Not this one. Find the chance for each gene, then multiply.'] };
  }
  /* back, both and target: the parents the student set (null = not set yet). */
  function gradeParents(p, A, B){
    if(A.concat(B).some(function(x){ return x == null; })) return { ok: false, blank: true, why: ['Set every gene first. Each tap changes one.'] };
    var why = [], n = p.n;
    for(var i = 0; i < n; i++){
      var g = GENES[i], got = gene(A[i], B[i]), nm = '<b>' + cap(g.name) + ':</b> ';
      if(p.type === 'both' && ((A[i] > 0) !== (p.A[i] > 0) || (B[i] > 0) !== (p.B[i] > 0))){
        var which = (A[i] > 0) !== (p.A[i] > 0) ? 1 : 2, rec = !(which === 1 ? p.A : p.B)[i];
        why.push(nm + 'parent ' + which + ' looks ' + trait(i, rec) + ', but <i>' + pair((which === 1 ? A : B)[i], i) + '</i> would look ' + trait(i, !rec) + '.'); continue;
      }
      if(p.type === 'back' && A[i] !== p.A[i]){ why.push(nm + 'parent 1 is given.'); continue; }
      var need = gene(p.A[i], p.B[i]);
      if(!same(got, need)) why.push(nm + geneCross(A[i], B[i], i) + ' gives ' + geneWords(A[i], B[i], i) + '. ' + (p.target ? 'The target needs ' + geneWords(p.A[i], p.B[i], i) + '.' : 'The offspring are ' + byGene(p.counts, i, n).map(function(x, k){ return x + ' ' + trait(i, k); }).join(' and ') + '.'));
    }
    return { ok: !why.length, why: why };
  }
  function hints(p){
    if(p.type === 'ratio' || p.type === 'chance') return ['One gene at a time. Start with ' + geneCross(p.A[0], p.B[0], 0) + ': it gives ' + geneWords(p.A[0], p.B[0], 0) + '.',
      p.n > 1 ? 'The other genes: ' + p.A.slice(1).map(function(a, i){ return geneWords(a, p.B[i + 1], i + 1); }).join(', and ') + '. Now multiply.' : 'Each parent gives one allele. Pair them up and count.'];
    if(p.type === 'target') return ['Split the target by gene. Add up the jars that share a trait.', '3 : 1 comes from two parents like <i>Rr</i>. 1 : 1 comes from <i>Rr</i> × <i>rr</i>. All one kind needs <i>RR</i>, or two <i>rr</i> parents.'];
    var o = byGene(p.counts, 0, p.n);
    return ['Look at one gene and add up the jars. ' + cap(GENES[0].name) + ': ' + o[0] + ' round and ' + o[1] + ' wrinkled.', '3 : 1 comes from <i>Rr</i> × <i>Rr</i>. 1 : 1 comes from <i>Rr</i> × <i>rr</i>.' + (p.type === 'both' ? ' A parent that looks recessive must be <i>rr</i>.' : '')];
  }

  M.register('crossBuilder', { GENES: GENES, TYPES: TYPES, gametes: gametes, gene: gene, classes: classes, ratio: ratio, reduce: reduce, offspring: offspring,
    clsOf: clsOf, bit: bit, pair: pair, genoText: genoText, genoHtml: genoHtml, className: className, phrase: phrase, looks: looks, trait: trait, frac: frac, byGene: byGene, ratioText: ratioText,
    geneWords: geneWords, sum: sum, same: same, every: every, generate: generate, answers: answers, ways: ways, hints: hints,
    gradeRatio: gradeRatio, gradeChance: gradeChance, gradeParents: gradeParents });
})(typeof window !== 'undefined' ? window : globalThis);
