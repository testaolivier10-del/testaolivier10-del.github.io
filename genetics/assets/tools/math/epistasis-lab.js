/* Epistasis Lab model: GenMath.epistasisLab (docs/tools-v2-epistasis-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/epistasis-lab.mjs) and the test
   (scripts/test/genetics-tool-epistasis-lab.test.mjs) run this code.

   A pathway is { job, mid, end }: what gene B does, the color of the middle compound, the color of the last one.
     next    white -A-> mid -B-> end                  B works on what A made
     same    white -A or B-> end                      either enzyme does the one step (mid is not used)
     block   white -(every plant)-> mid -A-> end      B's product blocks the first step
     own     white -A-> yellow, white -B-> pink       two colors side by side; together they look orange
   Genes assort independently and one working allele is enough. A genotype is [a, b], the working alleles of each gene
   (2 = AA, 1 = Aa, 0 = aa). The four groups, always in this order: 0 A_ B_, 1 A_ bb, 2 aa B_, 3 aa bb.

     color(c, a, b)          -> the flower's color ('white', 'yellow', 'orange', 'pink', 'red')
     weights(P1, P2)         -> the four groups out of 16
     parts(P1, P2)           the same in lowest whole numbers
     classes(c, w)           -> [{ col, groups: [0, 2], n }] groups that look alike, in the order they are written
     shares(c, P1, P2)       -> { orange: 9, white: 7 } out of 16
     chain(c, a, b)          -> what happens in one plant, for the line under the picture
     generate(r, type)       -> one problem; r is M.rng(seed)
     grade*(p, answer)       -> { ok, why: [html], blank? }
   Types: ratio (pathway and cross -> ratio), test (the same for a testcross), job (counts -> pathway),
   parent (counts and pathway -> a parent's genotype). */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var COLORS = ['orange', 'red', 'pink', 'yellow', 'white'];
  var JOBS = [
    { value: 'next', label: 'Next step' },
    { value: 'same', label: 'Same step' },
    { value: 'block', label: 'Blocks' },
    { value: 'own', label: 'Own color' }
  ];
  var GROUPS = ['A_ B_', 'A_ bb', 'aa B_', 'aa bb'];
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function sum(l){ return l.reduce(function(s, x){ return s + x; }, 0); }
  function reduce(l){ var g = l.reduce(function(a, b){ return gcd(a, b); }, 0) || 1; return l.map(function(x){ return x / g; }); }
  function color(c, a, b){
    if(c.job === 'next') return !a ? 'white' : b ? c.end : c.mid;
    if(c.job === 'same') return a || b ? c.end : 'white';
    if(c.job === 'block') return b ? 'white' : a ? c.end : c.mid;
    return a && b ? 'orange' : a ? 'yellow' : b ? 'pink' : 'white';
  }
  function gcolor(c, g){ return color(c, g < 2 ? 1 : 0, g % 2 ? 0 : 1); }
  function groupOf(g){ return (g[0] ? 0 : 2) + (g[1] ? 0 : 1); }
  function weights(P, Q){
    var d = [0, 1].map(function(i){ return 4 - (2 - P[i]) * (2 - Q[i]); });
    return [d[0] * d[1], d[0] * (4 - d[1]), (4 - d[0]) * d[1], (4 - d[0]) * (4 - d[1])];
  }
  function parts(P, Q){ return reduce(weights(P, Q)); }
  // the order the groups stand in, so that groups that look alike are neighbors
  function order(c){ return c.job !== 'block' ? [0, 1, 2, 3] : c.mid === 'white' ? [0, 2, 3, 1] : [0, 2, 1, 3]; }
  function classes(c, w){
    var out = [];
    order(c).forEach(function(g){
      if(!w[g]) return;
      var col = gcolor(c, g), k = out.filter(function(x){ return x.col === col; })[0];
      if(k){ k.groups.push(g); k.n += w[g]; } else out.push({ col: col, groups: [g], n: w[g] });
    });
    return out;
  }
  function shares(c, P, Q){ var o = {}; classes(c, weights(P, Q)).forEach(function(k){ o[k.col] = k.n; }); return o; }
  function palette(c){ return c.job === 'own' ? ['orange', 'yellow', 'pink', 'white'] : COLORS.filter(function(x){ return x === 'white' || x === c.end || (c.job !== 'same' && x === c.mid); }); }
  function key(c){ return c.job + (c.job === 'next' || c.job === 'block' ? ':' + (c.mid === 'white' ? 'w' : 'c') : ''); }
  // the six arrangements, with one set of colors
  function configs(mid, end){
    return [{ job: 'next', mid: mid }, { job: 'next', mid: 'white' }, { job: 'same', mid: 'white' }, { job: 'block', mid: mid }, { job: 'block', mid: 'white' }, { job: 'own', mid: mid }].map(function(c){ c.end = end; return c; });
  }

  /* ---------------------------------------------------------------- words */
  function it(s){ return '<i>' + s + '</i>'; }
  function pair(d, i){ var L = i ? 'B' : 'A', l = i ? 'b' : 'a'; return d === 2 ? L + L : d === 1 ? L + l : l + l; }
  function geno(g){ return pair(g[0], 0) + ' ' + pair(g[1], 1); }
  function genoHtml(g){ return it(geno(g)); }
  function grp(g){ return it(GROUPS[g]); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function an(w){ return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; }
  function and(l){ return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  function ratioText(l){ return l.join(' : '); }
  function ratioHtml(cl){ return cl.map(function(k){ return k.n + ' ' + k.col; }).join(' : '); }
  /* One plant, step by step: [{ t, role }]. role: a, b (a gene), pile (what builds up), flower. */
  function chain(c, a, b){
    var col = color(c, a, b), out = [], m = c.mid, mw = m === 'white' ? 'the middle compound' : m;
    if(c.job === 'next'){
      out.push(a ? { t: 'A makes ' + mw, role: 'a' } : { t: 'no enzyme A', role: 'a' });
      if(a) out.push(b ? { t: 'B makes ' + c.end, role: 'b' } : { t: 'no enzyme B', role: 'b' });
      if(!a || !b) out.push({ t: (a ? (m === 'white' ? 'it' : m) : 'white') + ' builds up', role: 'pile' });
      if(!a && b) out.push({ t: 'B has nothing to work on', role: 'b' });
    } else if(c.job === 'same'){
      if(a && b) out.push({ t: 'A and B both make ' + c.end, role: 'a' });
      else if(a) out.push({ t: 'no enzyme B', role: 'b' }, { t: 'A still makes ' + c.end, role: 'a' });
      else if(b) out.push({ t: 'no enzyme A', role: 'a' }, { t: 'B still makes ' + c.end, role: 'b' });
      else out.push({ t: 'no enzyme A or B', role: 'a' }, { t: 'white builds up', role: 'pile' });
    } else if(c.job === 'block'){
      if(b){ out.push({ t: 'B blocks the first step', role: 'b' }, { t: 'white builds up', role: 'pile' }); if(a) out.push({ t: 'A has nothing to work on', role: 'a' }); }
      else {
        out.push({ t: 'no blocker', role: 'b' });
        if(a) out.push({ t: 'A makes ' + c.end, role: 'a' }); else out.push({ t: 'no enzyme A', role: 'a' }, { t: (m === 'white' ? 'the middle compound' : m) + ' builds up', role: 'pile' });
      }
    } else {
      out.push(a ? { t: 'A makes yellow', role: 'a' } : { t: 'no enzyme A', role: 'a' }, b ? { t: 'B makes pink', role: 'b' } : { t: 'no enzyme B', role: 'b' });
    }
    out.push({ t: col + ' flower', role: 'flower', col: col });
    return out;
  }
  // why a group has its color, as one sentence
  function why(c, g){
    var a = g < 2, b = !(g % 2), col = gcolor(c, g), m = c.mid === 'white' ? 'the middle compound, which is white' : c.mid;
    if(c.job === 'next') return !a ? 'no enzyme A, so the pathway stops at the start' + (b ? '. Enzyme B has nothing to work on' : '') + ': white' : b ? 'both steps work: ' + col : 'enzyme A works, then the pathway stops at ' + m;
    if(c.job === 'same') return a && b ? 'both enzymes do the step: ' + col : a ? 'enzyme A does the step alone: ' + col : b ? 'enzyme B does the step alone: ' + col : 'neither enzyme, so the step does not happen: white';
    if(c.job === 'block') return b ? 'the blocker stops the first step' + (a ? '. Enzyme A has nothing to work on' : '') + ': white' : a ? 'no blocker and enzyme A works, so both steps run: ' + col : 'no blocker, but no enzyme A, so the pathway stops at ' + m;
    return a && b ? 'yellow and pink together look orange' : a ? 'only yellow is made' : b ? 'only pink is made' : 'no color is made: white';
  }
  // the pathway in one sentence
  function tell(c){
    if(c.job === 'next') return 'Gene B does the next step. A turns white into ' + (c.mid === 'white' ? 'a second white compound' : c.mid) + ', and B turns that into ' + c.end + '.';
    if(c.job === 'same') return 'Genes A and B do the same step. Either enzyme turns white into ' + c.end + '.';
    if(c.job === 'block') return 'Gene B blocks the first step. Without the blocker, white becomes ' + (c.mid === 'white' ? 'a second white compound' : c.mid) + ', and A turns that into ' + c.end + '.';
    return 'Each gene makes its own color: A yellow, B pink. Together they look orange.';
  }
  // what the regrouping did, for the sentence under the picture
  function takeaway(c, w){
    var cl = classes(c, w), m = cl.filter(function(k){ return k.groups.length > 1; });
    if(!m.length) return 'No two groups look alike, so the ratio stays ' + ratioText(cl.map(function(k){ return k.n; })) + '.';
    return m.map(function(k){ return cap(and(k.groups.map(function(g){ return grp(g); }))) + (k.groups.length > 2 ? ' are all ' : ' are both ') + k.col + ': ' + k.groups.map(function(g){ return w[g]; }).join(' + ') + ' = ' + k.n; }).join('. ') + '. The ratio is ' + ratioText(cl.map(function(k){ return k.n; })) + '.';
  }

  /* ---------------------------------------------------------------- counts */
  // Pearson's statistic for counts { color: n } against shares { color: part }; a color the cross cannot give rules it out
  function misfit(counts, sh){
    var N = 0, T = 0, x = 0, k; for(k in counts) N += counts[k]; for(k in sh) T += sh[k];
    for(k in counts) if(counts[k] && !sh[k]) return Infinity;
    for(k in sh){ var e = N * sh[k] / T; x += Math.pow((counts[k] || 0) - e, 2) / e; }
    return x;
  }
  /* Draws N offspring. Kept only when the true answer fits well and every other allowed answer fits badly (a misfit of
     at least FAR, where a good fit is under NEAR); null when that cannot be reached, and the caller tries another cross. */
  var NEAR = 1.6, FAR = 14;
  function sample(r, sh, N, rivals){
    var ks = Object.keys(sh), T = sum(ks.map(function(k){ return sh[k]; }));
    for(var t = 0; t < 60; t++){
      var o = {}; ks.forEach(function(k){ o[k] = 0; });
      for(var i = 0; i < N; i++){ var u = r() * T, j = 0; while(u >= sh[ks[j]]){ u -= sh[ks[j]]; j++; } o[ks[j]]++; }
      if(misfit(o, sh) < NEAR && rivals.every(function(s){ return misfit(o, s) >= FAR; })) return o;
    }
    return null;
  }
  // dividing each count by a sixteenth of the total must round to its true part, since that is the method taught
  function wholeParts(p){ return classes(p.c, p.w).every(function(k){ return Math.round(p.counts[k.col] * 16 / p.N) === k.n; }); }
  function expected(sh, N){ var T = sum(Object.keys(sh).map(function(k){ return sh[k]; })), o = {}; Object.keys(sh).forEach(function(k){ o[k] = N * sh[k] / T; }); return o; }
  function list(o, cols, round){ return and((cols || Object.keys(o)).filter(function(k){ return o[k]; }).map(function(k){ return (round ? Math.round(o[k]) : o[k]) + ' ' + k; })); }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'ratio', label: 'Find the ratio' },
    { value: 'test', label: 'Testcross ratio' },
    { value: 'job', label: 'Find gene B’s job' },
    { value: 'parent', label: 'Find a hidden parent' }
  ];
  var GENOS = []; [2, 1, 0].forEach(function(a){ [2, 1, 0].forEach(function(b){ GENOS.push([a, b]); }); });
  function rndConfig(r){
    var end = r.pick(['orange', 'orange', 'red', 'pink']), mid = end === 'red' ? r.pick(['yellow', 'pink']) : 'yellow', c = r.pick(configs(mid, end));
    return c.job === 'own' ? { job: 'own', mid: 'yellow', end: 'orange' } : c;
  }
  function solveRatio(c, w, what){
    var cl = classes(c, w);
    return ['<b>The four groups</b> of ' + what + ':<br>' + order(c).filter(function(g){ return w[g]; }).map(function(g){ return w[g] + ' ' + grp(g) + ': ' + why(c, g) + '.'; }).join('<br>'),
      '<b>Add the groups that look alike.</b> ' + (cl.some(function(k){ return k.groups.length > 1; }) ? cl.filter(function(k){ return k.groups.length > 1; }).map(function(k){ return cap(k.col) + ': ' + k.groups.map(function(g){ return w[g]; }).join(' + ') + ' = ' + k.n + '.'; }).join(' ') : 'None do, so nothing is added.'),
      '<b>Ratio:</b> ' + ratioHtml(cl) + '.'];
  }
  function generate(r, type){
    if(!type) type = r.pick(['ratio', 'test', 'job', 'job', 'parent', 'parent']);
    var p = { type: type, topic: 'epistasis' }, c, guard = 0;
    if(type === 'ratio' || type === 'test'){
      c = rndConfig(r); p.c = c; p.A = [1, 1]; p.B = type === 'test' ? [0, 0] : r() < 0.6 ? [1, 1] : r.pick([[1, 0], [0, 1]]);
      p.w = parts(p.A, p.B); p.cols = palette(c);
      var cl = classes(c, p.w); p.key = p.cols.map(function(k){ return cl.reduce(function(s, x){ return s + (x.col === k ? x.n : 0); }, 0); });
      p.practice = '2';
      p.text = type === 'test' ? 'The <i>Aa Bb</i> plant is testcrossed with <i>aa bb</i>. What ratio of flower colors do you expect?' : 'What ratio of flower colors does ' + genoHtml(p.A) + ' × ' + genoHtml(p.B) + ' give?';
      p.todo = 'Follow each group along the pathway, then add the groups that look alike.';
      p.solution = [tell(c)].concat(solveRatio(c, p.w, genoHtml(p.A) + ' × ' + genoHtml(p.B)));
    } else if(type === 'job'){
      var all = configs('yellow', 'orange');
      c = r.pick(all); p.c = c; p.A = [1, 1]; p.B = [1, 1]; p.w = parts(p.A, p.B); p.cols = ['orange', 'yellow', 'pink', 'white'];
      do { p.N = r.int(14, 30) * 16 + r.int(-7, 7); p.counts = sample(r, shares(c, p.A, p.B), p.N, all.filter(function(x){ return key(x) !== key(c); }).map(function(x){ return shares(x, p.A, p.B); })); if(p.counts && !wholeParts(p)) p.counts = null; } while(!p.counts && ++guard < 400);
      p.start = key(c) === 'next:c' ? { job: 'same', mid: 'yellow', end: 'orange' } : { job: 'next', mid: 'yellow', end: 'orange' };
      p.practice = '3';
      p.text = 'Two ' + color(c, 1, 1) + ' <i>Aa Bb</i> plants gave these ' + p.N + ' offspring. What does gene B do?';
      p.todo = 'Set gene B’s job. Tap the middle color to change it. Then check.';
      var u = p.N / 16, k2 = classes(c, p.w);
      p.solution = ['<b>Find the parts.</b> Two genes give 16 parts, and ' + p.N + ' ÷ 16 is about ' + M.round(u, 1) + ' plants a part. ' + k2.map(function(k){ return cap(k.col) + ': ' + p.counts[k.col] + ' ÷ ' + M.round(u, 1) + ' is about ' + k.n; }).join('. ') + '.',
        '<b>Find the groups.</b> ' + k2.map(function(k){ return k.n + ' ' + k.col + (k.groups.length > 1 ? ' = ' + k.groups.map(function(g){ return p.w[g] + ' ' + grp(g); }).join(' + ') : ' = ' + grp(k.groups[0])); }).join('; ') + '.',
        '<b>Find the cause.</b> ' + tell(c) + (c.job === 'block' ? ' Every plant with <i>B</i> is white, even the <i>Aa Bb</i> parents.' : '')];
    } else {
      /* Parent 2 is hidden, but its flower shows. Asked only when the counts point to one genotype among all those with
         that flower. */
      var sh, riv;
      do {
        c = rndConfig(r); p.c = c; p.A = r.pick([[1, 1], [1, 1], [0, 0], [1, 0], [0, 1]]); p.B = r.pick(GENOS); p.N = r.int(120, 320);
        sh = shares(c, p.A, p.B); p.looks = color(c, p.B[0], p.B[1]);
        riv = GENOS.filter(function(g){ return String(g) !== String(p.B) && color(c, g[0], g[1]) === p.looks; });
        p.counts = riv.length ? sample(r, sh, p.N, riv.map(function(g){ return shares(c, p.A, g); })) : null;
      } while(!p.counts && ++guard < 4000);
      p.w = parts(p.A, p.B); p.cols = palette(c); p.practice = '3'; p.riv = riv;
      var l1 = color(c, p.A[0], p.A[1]);
      p.text = cap(an(l1)) + ' plant, ' + genoHtml(p.A) + ', was crossed with a hidden plant that is ' + (p.looks === l1 ? 'also ' : '') + p.looks + '. What is the hidden plant’s genotype?';
      p.todo = 'Tap genes A and B to set the hidden plant, then check it against its ' + p.N + ' offspring.';
      var opts = [p.B].concat(riv).sort(function(x, y){ return y[0] * 3 + y[1] - x[0] * 3 - x[1]; });
      p.solution = ['<b>The pathway.</b> ' + tell(c),
        '<b>What its flower allows.</b> ' + cap(an(p.looks)) + ' plant can be ' + opts.map(genoHtml).join(', ').replace(/, ([^,]*)$/, ' or $1') + '.',
        '<b>What each would give with ' + genoHtml(p.A) + ',</b> out of ' + p.N + ':<br>' + opts.map(function(g){ return genoHtml(g) + ': ' + (function(s){ var ks = p.cols.filter(function(k){ return s[k]; }); return ks.length === 1 ? 'all ' + ks[0] : 'about ' + list(expected(s, p.N), p.cols, true); })(shares(c, p.A, g)); }).join('<br>'),
        '<b>The counts</b> are ' + list(p.counts, p.cols) + '. Only ' + genoHtml(p.B) + ' fits.'];
    }
    return p;
  }

  /* ---------------------------------------------------------------- grading */
  function gradeRatio(p, l){
    if(l.some(function(x){ return x == null || !isFinite(x) || x < 0; }) || !sum(l)) return { ok: false, blank: true, why: ['Type a number for every color. Use 0 for a color that does not appear.'] };
    // decimals and percents (they add to about 1 or 100) may be rounded, as in 0.56; whole parts must be exact (16 : 1 is not 15 : 1)
    var T = sum(l), K = sum(p.key), off = [], tol = Math.abs(T - 1) < 0.03 || Math.abs(T - 100) < 3 ? 0.0075 : 0.002;
    l.forEach(function(x, i){ if(Math.abs(x / T - p.key[i] / K) > tol) off.push(i); });
    if(!off.length) return { ok: true, why: [] };
    // a whole group in the wrong color is the usual slip: name the group
    if(Math.abs(T - K) < 1e-9){
      for(var g = 0; g < 4; g++){
        var t = p.cols.indexOf(gcolor(p.c, g)), n = p.w[g]; if(!n) continue;
        for(var j = 0; j < l.length; j++) if(j !== t && l.every(function(x, i){ return Math.abs(x - p.key[i] - (i === j ? n : i === t ? -n : 0)) < 1e-9; }))
          if(!otherMove(p, l, g)) return { ok: false, why: ['Look again at the ' + n + ' ' + grp(g) + (n > 1 ? ' plants' : ' plant') + '. Where does the pathway stop for ' + (n > 1 ? 'them' : 'it') + '?'] };
      }
    }
    var i0 = off.filter(function(i){ return p.key[i]; })[0]; if(i0 == null) i0 = off[0];
    return { ok: false, why: [p.key[i0] ? 'Check <b>' + p.cols[i0] + '</b>. Go through the four groups and add every group that ends up ' + p.cols[i0] + '.' : 'No plant in this cross can be <b>' + p.cols[i0] + '</b>.'] };
  }
  // would another group of the same size explain the same slip?
  function otherMove(p, l, g){ for(var h = 0; h < 4; h++) if(h !== g && p.w[h] === p.w[g] && gcolor(p.c, h) === gcolor(p.c, g)) return true; return false; }
  function gradeJob(p, c){
    if(key(c) === key(p.c)) return { ok: true, why: [] };
    var sh = shares(c, p.A, p.B), e = expected(sh, p.N), extra = p.cols.filter(function(k){ return sh[k] && !p.counts[k]; }), miss = p.cols.filter(function(k){ return !sh[k] && p.counts[k]; });
    if(miss.length) return { ok: false, why: ['Your pathway gives no ' + miss[0] + ' flowers, and ' + p.counts[miss[0]] + ' of the offspring are ' + miss[0] + '.'] };
    if(extra.length) return { ok: false, why: ['Your pathway would give about ' + Math.round(e[extra[0]]) + ' ' + extra[0] + ' offspring. There are none.'] };
    return { ok: false, why: ['Your pathway would give about ' + list(e, p.cols, true) + '. The offspring are ' + list(p.counts, p.cols) + '.'] };
  }
  function gradeParent(p, g){
    if(g[0] == null || g[1] == null) return { ok: false, blank: true, why: ['Set both genes first. Each tap changes one.'] };
    if(g[0] === p.B[0] && g[1] === p.B[1]) return { ok: true, why: [] };
    var col = color(p.c, g[0], g[1]);
    if(col !== p.looks) return { ok: false, why: [genoHtml(g) + ' would have ' + col + ' flowers. The hidden plant is ' + p.looks + '.'] };
    var s = shares(p.c, p.A, g), ks = p.cols.filter(function(k){ return s[k]; });
    return { ok: false, why: [genoHtml(g) + ' would give ' + (ks.length === 1 ? 'only ' + ks[0] : 'about ' + list(expected(s, p.N), p.cols, true)) + '. The offspring are ' + list(p.counts, p.cols) + '.'] };
  }
  function hints(p){
    var c = p.c;
    if(p.type === 'ratio' || p.type === 'test'){
      var g = [3, 2, 1].filter(function(x){ return p.w[x]; })[0];
      return ['Start with one group. ' + grp(g) + ': ' + why(c, g) + '.', 'Now the others. ' + [0, 1, 2, 3].filter(function(x){ return p.w[x] && x !== g; }).map(function(x){ return grp(x) + ': ' + why(c, x) + '.'; }).join(' ') + ' Add the groups with the same color.'];
    }
    if(p.type === 'job'){
      var cl = classes(c, p.w);
      return ['Divide every count by ' + M.round(p.N / 16, 1) + ', one sixteenth of ' + p.N + '. You get parts out of 16.', 'The parts are ' + ratioHtml(cl) + '. The four groups are 9 ' + grp(0) + ', 3 ' + grp(1) + ', 3 ' + grp(2) + ' and 1 ' + grp(3) + '. Which of them were added?'];
    }
    return ['Use the flower first. Which genotypes are ' + p.looks + ' in this pathway? Tap the genes to try them.', 'Then use the offspring: ' + list(p.counts, p.cols) + '. Which of those genotypes gives these colors in these amounts with ' + genoHtml(p.A) + '?'];
  }

  M.register('epistasisLab', { COLORS: COLORS, JOBS: JOBS, GROUPS: GROUPS, TYPES: TYPES, GENOS: GENOS, NEAR: NEAR, FAR: FAR, sum: sum, reduce: reduce, color: color, gcolor: gcolor, groupOf: groupOf,
    weights: weights, parts: parts, order: order, classes: classes, shares: shares, palette: palette, key: key, configs: configs, pair: pair, geno: geno, genoHtml: genoHtml, grp: grp, and: and, cap: cap,
    ratioText: ratioText, ratioHtml: ratioHtml, chain: chain, why: why, tell: tell, takeaway: takeaway, misfit: misfit, expected: expected, list: list,
    generate: generate, hints: hints, gradeRatio: gradeRatio, gradeJob: gradeJob, gradeParent: gradeParent });
})(typeof window !== 'undefined' ? window : globalThis);
