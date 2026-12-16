/* Pedigree Solver model: GenMath.pedigreeSolver (docs/tools-v2-pedigree-solver-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/pedigree-solver.mjs) and the test
   (scripts/test/genetics-tool-pedigree-solver.test.mjs) run this code.

   A family P: { rows: [[id, ...], ...], people: [{ id: 'II-3', sex: 'm' | 'f', affected, parents?: [dad, mom] }],
   next?: { parents: [dad, mom], sex: null | 'm' | 'f' } }. An id is the person's place in the drawing.
   A genotype is the number of copies of the TRAIT allele (recessive modes: a; dominant modes: A; Y-linked: the Y that
   carries it): 0, 1, 2; a male has one X and one Y, so 0 or 1 there. A set is a sorted list of genotypes still open.
   Complete penetrance, no new mutation, parentage as drawn: every question says so (ASSUME).

     MODES, AUTO (the two of Chapter 3), ALL (with X and Y, Chapter 5), modeName(m)
     toks(m, sex, set)       the two alleles to draw; gt(m, sex, set) -> html; gtText -> plain text
     sight(p, m)             genotypes the symbol alone allows
     breaks(P, m)            every smallest group that cannot be: [{ ids, child, kind }]
     walk(P, m)              the solving, as steps: { fits, conflict, steps, sets, why }
     exact(P, m)             each person's genotypes over every way the whole family can be (backtracking)
     founders(P, m)          the fewest founders who must bring the allele in
     verdict(P, tried)       what two or more fitting modes mean for a rare trait
     place(P)                x in slots (neighbors at least 1 apart), row by row
     risk(P, m, next, event) the chance for the next child, [num, den]
     generate(r, type, x)    one problem; x = with X-linked modes. Types: modes, breaker, geno, risk
     family(r, x)            a family for Explore */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var ROM = ['I', 'II', 'III', 'IV'], AUTO = ['AR', 'AD'], ALL = ['AR', 'AD', 'XR', 'XD', 'Y'];
  var MODES = {
    AR: { name: 'autosomal recessive', chr: 'autosomal', how: 'recessive', rec: true },
    AD: { name: 'autosomal dominant', chr: 'autosomal', how: 'dominant' },
    XR: { name: 'X-linked recessive', chr: 'X-linked', how: 'recessive', x: true, rec: true },
    XD: { name: 'X-linked dominant', chr: 'X-linked', how: 'dominant', x: true },
    Y: { name: 'Y-linked', chr: 'Y-linked', how: '', y: true }
  };
  var ASSUME = 'Assume complete penetrance and no new mutation.';
  function modeName(m){ return MODES[m].name; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function join(a, w){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (w || 'and') + ' ' + a[a.length - 1]; }
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function frac(n, d){ var g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; }
  function same(a, b){ return a.length === b.length && a.every(function(x, i){ return x === b[i]; }); }
  function uniq(a){ return a.filter(function(x, i){ return a.indexOf(x) === i; }); }
  function byId(P){ var o = {}; P.people.forEach(function(p){ o[p.id] = p; }); return o; }
  function order(P){ return [].concat.apply([], P.rows); }
  var NUM = ['no one', 'one person', 'two people', 'three people', 'four people', 'five people'];
  function people(n){ return NUM[n] || n + ' people'; }
  // left to right, as drawn
  function lr(P, ids){ var o = order(P); return ids.slice().sort(function(a, b){ return o.indexOf(a) - o.indexOf(b); }); }
  function couples(P){
    var out = [], k = {};
    order(P).forEach(function(id){ var p = byId(P)[id]; if(!p.parents) return; var key = p.parents.join('|'); if(!k[key]) out.push(k[key] = { dad: p.parents[0], mom: p.parents[1], kids: [] }); k[key].kids.push(id); });
    if(P.next){ var n = P.next.parents.join('|'); if(!k[n]) out.push(k[n] = { dad: P.next.parents[0], mom: P.next.parents[1], kids: [] }); k[n].next = true; }
    return out;
  }

  /* ------------------------------------------------------------ writing alleles and genotypes */
  // v: 1 = the trait allele, 0 = the other one
  function letter(m, v){ return MODES[m].rec ? (v ? 'a' : 'A') : (v ? 'A' : 'a'); }
  function al(m, v){ return m === 'Y' ? 'Y' : MODES[m].x ? 'X<sup><i>' + letter(m, v) + '</i></sup>' : '<i>' + letter(m, v) + '</i>'; }
  function an(m, v){ return 'an ' + al(m, v); }
  /* The two alleles a plate shows: { t: text, s: superscript?, v: 1 trait | 0 other | null open, y: true a plain Y }. */
  function toks(m, sex, set){
    var x = MODES[m].x ? 'X' : '', hi = Math.max.apply(null, set), lo = Math.min.apply(null, set);
    function tk(v){ return v == null ? { t: x || '_', s: x ? '_' : '', v: null } : { t: x || letter(m, v), s: x ? letter(m, v) : '', v: v }; }
    if(m === 'Y') return sex === 'm' ? [{ t: 'X', s: '', v: 0, c: 'x' }, { t: 'Y', s: '', v: set.length > 1 ? null : set[0] }] : [{ t: 'X', s: '', v: 0, c: 'x' }, { t: 'X', s: '', v: 0, c: 'x' }];
    if(x && sex === 'm') return [tk(set.length > 1 ? null : set[0]), { t: 'Y', s: '', v: 0, c: 'y' }];
    // what is sure: one trait copy when every open genotype has one, one other copy when every one has that
    var a = lo >= 1 ? 1 : 0, b = hi <= 1 ? 1 : 0;
    var pair = set.length === 1 ? (lo === 2 ? [1, 1] : lo === 1 ? [1, 0] : [0, 0]) : a ? [1, null] : b ? [0, null] : [null, null];
    var big = MODES[m].rec ? 0 : 1; // the capital letter is written first
    return pair.sort(function(p, q){ return (p == null ? 2 : p === big ? 0 : 1) - (q == null ? 2 : q === big ? 0 : 1); }).map(tk);
  }
  function tokHtml(t){ return t.s ? t.t + (t.s === '_' ? '_' : '<sup><i>' + t.s + '</i></sup>') : t.t === 'X' || t.t === 'Y' ? t.t : '<i>' + t.t + '</i>'; }
  function gt(m, sex, set){
    if(m === 'Y') return sex === 'f' ? 'XX, no Y' : set.length > 1 ? 'XY' : set[0] ? 'XY, with the allele on the Y' : 'XY, without the allele';
    return toks(m, sex, set).map(tokHtml).join('').replace('</i><i>', '');
  }
  function gtText(m, sex, set){
    if(m === 'Y') return gt(m, sex, set);
    return toks(m, sex, set).map(function(t){ return t.s ? 'X ' + (t.s === '_' ? 'blank' : t.s) : t.t === '_' ? ' blank' : t.t; }).join(MODES[m].x ? ', ' : '');
  }

  /* ------------------------------------------------------------ the rules of each mode */
  function options(sex, m){ return m === 'AR' || m === 'AD' ? [0, 1, 2] : m === 'Y' ? (sex === 'm' ? [0, 1] : [0]) : sex === 'm' ? [0, 1] : [0, 1, 2]; }
  function shows(g, sex, m){ return m === 'AR' ? g === 2 : m === 'XR' ? (sex === 'm' ? g === 1 : g === 2) : g > 0; }
  function sight(p, m){ return options(p.sex, m).filter(function(g){ return shows(g, p.sex, m) === !!p.affected; }); }
  // What a parent can put into a child of this sex: [copies of the trait allele] (null = gives no such chromosome).
  function gifts(g, sex, m, kid){
    if(m === 'Y') return sex === 'm' && kid === 'm' ? [g] : [null];
    if(MODES[m].x && sex === 'm') return kid === 'f' ? [g] : [null];
    return g === 0 ? [0] : g === 2 ? [1] : [0, 1];
  }
  // Every way one child can come from its parents: [dad's genotype, mom's, child's, dad's gift, mom's gift]
  function ways(c, dad, mom, kid, m){
    var out = [];
    dad.forEach(function(d){ mom.forEach(function(e){ gifts(d, 'm', m, kid).forEach(function(x){ gifts(e, 'f', m, kid).forEach(function(y){
      var g = (x || 0) + (y || 0); if(c.indexOf(g) > -1) out.push([d, e, g, x, y]);
    }); }); }); });
    return out;
  }
  function col(list, i){ return uniq(list.map(function(w){ return w[i]; })).sort(); }

  /* The smallest groups that cannot be: a person alone, a child with one parent, or a child with both. */
  function breakAt(P, B, id, m){
    var c = B[id], S = sight(c, m), kid = c.sex;
    if(!S.length) return [{ ids: [id], child: id, kind: 'self' }];
    if(!c.parents) return [];
    var d = B[c.parents[0]], e = B[c.parents[1]], D = sight(d, m), E = sight(e, m), out = [];
    if(!D.length || !E.length) return [];
    if(!ways(S, D, options('f', m), kid, m).length) out.push({ ids: [d.id, id], child: id, kind: 'dad' });
    if(!ways(S, options('m', m), E, kid, m).length) out.push({ ids: [e.id, id], child: id, kind: 'mom' });
    if(!out.length && !ways(S, D, E, kid, m).length) out.push({ ids: [d.id, e.id, id], child: id, kind: 'both' });
    return out;
  }
  function breaks(P, m){ var B = byId(P); return [].concat.apply([], order(P).map(function(id){ return breakAt(P, B, id, m); })); }
  function breakText(P, m, k){
    var B = byId(P), c = B[k.child], d = c.parents && c.parents[0], e = c.parents && c.parents[1], n = c.id;
    var t = al(m, 1), o = al(m, 0), two = c.parents && lr(P, c.parents).join(' and ');
    if(k.kind === 'self') return n + ' is affected, but she has no Y chromosome.';
    if(m === 'Y') return c.affected ? n + ' got his Y from his father, ' + d + ', who is unaffected.' : d + ' gives his Y to every son, so ' + n + ' would be affected.';
    if(m === 'AR') return two + ' are both <i>aa</i>. They can only give <i>a</i>, so ' + n + ' would be affected.';
    if(m === 'AD') return n + ' needs an <i>A</i>. ' + two + ' are both <i>aa</i>, so neither has one.';
    if(m === 'XR'){
      if(k.kind === 'mom') return e + ' is ' + gt(m, 'f', [2]) + '. Every son gets an ' + t + ', so ' + n + ' would be affected.';
      if(k.kind === 'dad') return n + ' needs an ' + t + ' from each parent. Her father, ' + d + ', has only ' + o + '.';
      return two + ' can only give ' + t + ', so their daughter ' + n + ' would be affected.';
    }
    if(k.kind === 'dad') return d + ' gives his ' + t + ' to every daughter, so ' + n + ' would be affected.';
    if(k.kind === 'mom') return n + ' got his X from his mother, ' + e + '. She has no ' + t + ' to give.';
    return n + ' needs an ' + t + '. Neither ' + lr(P, c.parents).join(' nor ') + ' has one.';
  }

  /* ------------------------------------------------------------ the solving, step by step
     A step: { k: 'see' | 'up' | 'down' | 'end' | 'break', text, who: [ids], sets: { id: [..] }, fly: [{ from, to, v }] } */
  function seeText(m){
    var t = { AR: 'Start with what you see. Affected people are <i>aa</i>. Everyone else has an <i>A</i>, so write <i>A_</i>.', AD: 'Start with what you see. Unaffected people are <i>aa</i>. Affected people have an <i>A</i>, so write <i>A_</i>.' };
    var x = { XR: 'Start with what you see. A male has one X, so it shows. A female is affected only if she is ' + gt('XR', 'f', [2]) + '.', XD: 'Start with what you see. A male has one X, so it shows. One ' + al('XD', 1) + ' is enough for a female.', Y: 'Start with what you see. Only males have a Y.' };
    return t[m] || x[m];
  }
  function copy(s){ var o = {}; Object.keys(s).forEach(function(k){ o[k] = s[k].slice(); }); return o; }
  function walk(P, m){
    var B = byId(P), ord = order(P), S = {}, steps = [], why = {}, i, hit = null;
    for(i = 0; i < ord.length && !hit; i++){ S[ord[i]] = sight(B[ord[i]], m); hit = breakAt(P, B, ord[i], m)[0] || null; }
    ord.forEach(function(id){ var p = B[id]; if(S[id]) why[id] = (p.affected ? 'Affected.' : 'Unaffected.'); });
    if(hit){
      var bad = hit.child; steps.push({ k: 'see', text: seeText(m), who: [], sets: copy(S), fly: [] });
      var ch = B[bad], f = [];
      if(hit.kind !== 'self') ch.parents.forEach(function(q, j){
        if(hit.ids.indexOf(q) < 0) return;
        var g = uniq([].concat.apply([], S[q].map(function(x){ return gifts(x, B[q].sex, m, ch.sex); })));
        f.push({ from: q, to: bad, v: g.length === 1 ? g[0] : null });
      });
      steps.push({ k: 'break', text: '<b>' + cap(modeName(m)) + ' is out.</b> ' + breakText(P, m, hit), who: hit.ids, child: bad, sets: copy(S), fly: f });
      return { fits: false, conflict: hit, steps: steps, sets: S, why: why };
    }
    steps.push({ k: 'see', text: seeText(m), who: [], sets: copy(S), fly: [] });
    var cs = couples(P).filter(function(c){ return c.kids.length; }), moved = true, guard = 0;
    while(moved && guard++ < 40){
      moved = false;
      cs.forEach(function(c){
        // down: a parent who can give only one thing
        [c.dad, c.mom].forEach(function(q){
          var got = [];
          c.kids.forEach(function(k){
            var g = uniq([].concat.apply([], S[q].map(function(x){ return gifts(x, B[q].sex, m, B[k].sex); })));
            if(g.length !== 1 || g[0] == null) return;
            var n = q === c.dad ? col(ways(S[k], S[q], options('f', m), B[k].sex, m), 2) : col(ways(S[k], options('m', m), S[q], B[k].sex, m), 2);
            if(n.length < S[k].length){ S[k] = n; got.push([k, g[0]]); }
          });
          if(!got.length) return;
          moved = true;
          var ks = got.map(function(x){ return x[0]; }), v = got[0][1];
          var t = q + ' is ' + gt(m, B[q].sex, S[q]) + ' and can only give ' + al(m, v) + (MODES[m].x && B[q].sex === 'm' ? ' to a daughter' : '') + ', so ' + join(ks) + (ks.length > 1 ? ' are ' : ' is ') + gt(m, B[ks[0]].sex, S[ks[0]]) + '.';
          ks.forEach(function(k){ why[k] += ' Got ' + an(m, v) + ' from ' + q + ', who has nothing else to give.'; });
          steps.push({ k: 'down', text: t, who: [q].concat(ks), sets: copy(S), fly: ks.map(function(k){ return { from: q, to: k, v: v }; }) });
        });
        // up: a child who shows what a parent gave
        c.kids.forEach(function(k){
          var w = ways(S[k], S[c.dad], S[c.mom], B[k].sex, m), nd = col(w, 0), ne = col(w, 1), up = [];
          if(nd.length < S[c.dad].length) up.push([c.dad, col(w, 3)]);
          if(ne.length < S[c.mom].length) up.push([c.mom, col(w, 4)]);
          if(!up.length) return;
          moved = true;
          var both = up.length === 2, v = up[0][1][0], kg = gt(m, B[k].sex, S[k]), het = B[k].sex === 'f' && S[k].length === 1 && S[k][0] === 1, t;
          up.forEach(function(u){ S[u[0]] = u[0] === c.dad ? nd : ne; });
          var mine = gt(m, B[up[0][0]].sex, S[up[0][0]]);
          if(both) t = k + ' is ' + kg + ': one ' + al(m, v) + ' from each parent. So ' + lr(P, [c.dad, c.mom]).join(' and ') + ' are both ' + mine + '.';
          else if(MODES[m].x && B[k].sex === 'm') t = k + ' is ' + kg + ', and his X came from his mother. So ' + c.mom + ' is ' + mine + '.';
          else if(het && up[0][0] === c.mom) t = k + ' is ' + kg + '. Her father can only give ' + al(m, 1 - v) + ', so the ' + al(m, v) + ' came from ' + c.mom + ', who is ' + mine + '.';
          else t = k + ' is ' + kg + ': one ' + al(m, v) + ' from each parent. So ' + up[0][0] + ' is ' + mine + '.';
          up.forEach(function(u){ why[u[0]] += ' Gave ' + an(m, v) + ' to ' + k + '.'; });
          steps.push({ k: 'up', text: t, who: [k].concat(up.map(function(u){ return u[0]; })), sets: copy(S), fly: (MODES[m].x && B[k].sex === 'm' ? [c.mom] : [c.dad, c.mom]).map(function(q){
            return { from: q, to: k, v: up.some(function(u){ return u[0] === q; }) || !het ? v : 1 - v }; }) });
        });
      });
    }
    var open = ord.filter(function(id){ return S[id].length > 1; });
    open.forEach(function(id){ why[id] += ' No parent or child settles the other allele.'; });
    steps.push({ k: 'end', text: '<b>' + cap(modeName(m)) + ' fits.</b> Everyone has a genotype that works.', who: [], sets: copy(S), fly: [] });
    return { fits: true, conflict: null, steps: steps, sets: S, why: why };
  }
  // The two alleles the child in a break would have: what the parents in it give (null = not settled by them).
  function received(P, m, hit){
    var B = byId(P), c = B[hit.child], set, v = {};
    if(hit.kind === 'self') return toks(m, c.sex, options(c.sex, m));
    hit.ids.forEach(function(q){ if(q !== c.id) v[q] = gifts(sight(B[q], m)[0], B[q].sex, m, c.sex)[0]; });
    set = Object.keys(v).map(function(q){ return v[q]; });
    if(set.length === 2) return toks(m, c.sex, [set[0] + set[1]]);
    if(c.sex === 'm' && (m === 'Y' || MODES[m].x)) return toks(m, 'm', [set[0]]);
    return toks(m, c.sex, set[0] ? [1, 2] : [0, 1]);
  }
  function fits(P, m){ return !breaks(P, m).length; }

  /* ------------------------------------------------------------ the whole family at once (backtracking) */
  function each(P, m, start, f){
    var B = byId(P), ord = order(P), g = {};
    (function go(i){
      if(i === ord.length) return f(g);
      var p = B[ord[i]], S = start ? start[p.id] : sight(p, m);
      if(p.parents) S = S.filter(function(x){ return ways([x], [g[p.parents[0]]], [g[p.parents[1]]], p.sex, m).length; });
      for(var k = 0; k < S.length; k++){ g[p.id] = S[k]; if(go(i + 1) === false) return false; }
      delete g[p.id];
    })(0);
  }
  function exact(P, m){
    var out = {}; P.people.forEach(function(p){ out[p.id] = []; });
    each(P, m, null, function(g){ P.people.forEach(function(p){ if(out[p.id].indexOf(g[p.id]) < 0) out[p.id].push(g[p.id]); }); });
    P.people.forEach(function(p){ out[p.id].sort(); });
    return out;
  }
  function founders(P, m){
    var f = P.people.filter(function(p){ return !p.parents; }), best = Infinity;
    each(P, m, null, function(g){ best = Math.min(best, f.filter(function(p){ return g[p.id] > 0; }).length); });
    return best;
  }
  // Two or more modes fit: which is likelier when the allele is rare?
  function verdict(P, tried){
    var f = tried.filter(function(m){ return fits(P, m); }).map(function(m){ return { m: m, n: founders(P, m) }; });
    if(f.length < 2) return '';
    var min = Math.min.apply(null, f.map(function(x){ return x.n; })), top = f.filter(function(x){ return x.n === min; }), rest = f.filter(function(x){ return x.n > min; });
    if(top.length > 1){
      var t = top.map(function(x){ return modeName(x.m); });
      return rest.length ? 'For a rare trait, ' + join(t, 'or') + ' is more likely than ' + join(rest.map(function(x){ return modeName(x.m); }), 'or') + '. The family does not settle which.' : 'The family does not settle it between ' + join(t) + '.';
    }
    var r = Math.min.apply(null, rest.map(function(x){ return x.n; }));
    return 'If the trait is rare, ' + modeName(top[0].m) + ' is more likely: it needs ' + people(min) + ' to bring in the allele, not ' + people(r).split(' ')[0] + (rest.some(function(x){ return x.n !== r; }) ? ' or more' : '') + '.';
  }

  /* ------------------------------------------------------------ the drawing: x of everyone, in slots */
  function place(P){
    var B = byId(P), cs = couples(P), rows = P.rows.map(function(r){ return r.slice(); }), x = {}, sib = {}, it, r;
    if(P.next){ var at = -1, rn = rows.findIndex(function(q){ return q.indexOf(P.next.parents[0]) > -1; }) + 1, c0 = cs.filter(function(c){ return c.next; })[0];
      if(!rows[rn]) rows[rn] = [];
      if(c0.kids.length) at = Math.max.apply(null, c0.kids.map(function(k){ return rows[rn].indexOf(k); })) + 1;
      else { at = 0; cs.forEach(function(c){ if(c !== c0 && c.kids.length && rows[rn - 1].indexOf(c.dad) > -1 && rows[rn - 1].indexOf(c.dad) < rows[rn - 1].indexOf(c0.dad)) at = Math.max(at, rows[rn].indexOf(c.kids[c.kids.length - 1]) + 1); }); }
      rows[rn].splice(at, 0, 'next'); }
    P.people.forEach(function(p){ sib[p.id] = p.parents ? p.parents.join('|') : ''; }); if(P.next) sib.next = P.next.parents.join('|');
    function gap(a, b){ return sib[a] && sib[b] && sib[a] !== sib[b] ? 1.18 : 1; }
    rows.forEach(function(w){ var t = 0; w.forEach(function(id, i){ if(i) t += gap(w[i - 1], id); x[id] = t; }); });
    function settle(w, want){
      var off = 0, bl = [];
      w.forEach(function(id, i){
        if(i) off += gap(w[i - 1], id);
        bl.push({ s: want[id] - off, n: 1, ids: [[id, off]] });
        while(bl.length > 1 && bl[bl.length - 2].s / bl[bl.length - 2].n > bl[bl.length - 1].s / bl[bl.length - 1].n){ var b = bl.pop(), a = bl[bl.length - 1]; a.s += b.s; a.n += b.n; a.ids = a.ids.concat(b.ids); }
      });
      bl.forEach(function(b){ b.ids.forEach(function(y){ x[y[0]] = b.s / b.n + y[1]; }); });
    }
    function kidsOf(c){ return c.kids.concat(c.next ? ['next'] : []); }
    function mid(l){ var v = l.map(function(id){ return x[id]; }); return (Math.min.apply(null, v) + Math.max.apply(null, v)) / 2; }
    function wants(w){ var o = {}; w.forEach(function(id){ o[id] = x[id]; }); return o; }
    for(it = 0; it < 90; it++){
      for(r = rows.length - 2; r >= 0; r--){ var w = wants(rows[r]); cs.forEach(function(c){ if(rows[r].indexOf(c.dad) < 0) return; var d = mid(kidsOf(c)) - (x[c.dad] + x[c.mom]) / 2; w[c.dad] = x[c.dad] + d; w[c.mom] = x[c.mom] + d; }); settle(rows[r], w); }
      for(r = 1; r < rows.length; r++){ var w2 = wants(rows[r]); cs.forEach(function(c){ var ks = kidsOf(c); if(rows[r].indexOf(ks[0]) < 0) return; var d = (x[c.dad] + x[c.mom]) / 2 - mid(ks); ks.forEach(function(k){ w2[k] = x[k] + d; cs.forEach(function(q){ if(q.dad === k && !B[q.mom].parents) w2[q.mom] = x[q.mom] + d; if(q.mom === k && !B[q.dad].parents) w2[q.dad] = x[q.dad] + d; }); }); }); settle(rows[r], w2); }
    }
    var lo = Math.min.apply(null, Object.keys(x).map(function(k){ return x[k]; })), hi = 0;
    Object.keys(x).forEach(function(k){ x[k] -= lo; hi = Math.max(hi, x[k]); });
    return { x: x, rows: rows, span: hi, couples: cs.map(function(c){ return { dad: c.dad, mom: c.mom, kids: kidsOf(c) }; }) };
  }

  /* ------------------------------------------------------------ families */
  // rows of { k, sex, aff, par: [dad k, mom k] } -> a family with its ids; next: { par, sex }
  function build(rows, next){
    var id = {}, P = { rows: [], people: [] };
    rows.forEach(function(w, i){ P.rows.push(w.map(function(p, j){ return (id[p.k] = ROM[i] + '-' + (j + 1)); })); });
    rows.forEach(function(w){ w.forEach(function(p){ var q = { id: id[p.k], sex: p.sex, affected: !!p.aff }; if(p.par) q.parents = p.par.map(function(k){ return id[k]; }); P.people.push(q); }); });
    if(next) P.next = { parents: next.par.map(function(k){ return id[k]; }), sex: next.sex || null };
    return { P: P, id: id };
  }
  function shape(r){
    var n2 = r.int(2, 4), one = r.int(0, n2 - 1), two = n2 > 2 && r() < 0.7 ? (one + r.int(1, n2 - 1)) % n2 : -1, kids = [], rows, joined, total = 0;
    for(var i = 0; i < n2; i++) kids.push({ k: 'b' + i, sex: r() < 0.5 ? 'm' : 'f', par: ['a0', 'a1'] });
    rows = [[{ k: 'a0', sex: 'm' }, { k: 'a1', sex: 'f' }], [], []];
    kids.forEach(function(p, i){
      var has = i === one || i === two, q = has ? { k: 'j' + i, sex: p.sex === 'm' ? 'f' : 'm', out: true } : null, left = has && i === 0;
      if(left) rows[1].push(q); rows[1].push(p); if(has && !left) rows[1].push(q);
      if(!has) return;
      var d = p.sex === 'm' ? p.k : q.k, e = p.sex === 'm' ? q.k : p.k, n = two < 0 ? r.int(2, 4) : total ? r.int(1, 5 - total) : r.int(1, 3); n = Math.min(n, 3 + (two < 0 ? 1 : 0)); total += n;
      for(var j = 0; j < n; j++) rows[2].push({ k: 'c' + i + j, sex: r() < 0.5 ? 'm' : 'f', par: [d, e] });
    });
    return rows;
  }
  // Give the founders genotypes, pass alleles down at random, and read who is affected.
  function fill(r, rows, m){
    var g = {}, sx = {};
    var top = { AR: [[1, 1], [1, 1], [2, 1], [2, 0], [1, 0]], AD: [[1, 0], [0, 1], [1, 1]], XR: [[0, 1], [0, 1], [1, 0], [1, 1], [0, 2]], XD: [[1, 0], [1, 0], [0, 1]], Y: [[1, 0]] }[m], t = r.pick(top);
    rows.forEach(function(w, i){ w.forEach(function(p, j){
      sx[p.k] = p.sex;
      if(!p.par) g[p.k] = i === 0 ? t[j] : m === 'AR' || m === 'XR' ? (r() < 0.45 ? 1 : 0) : m === 'Y' ? 0 : (r() < 0.1 ? 1 : 0);
      else { var w2 = ways([0, 1, 2], [g[p.par[0]]], [g[p.par[1]]], p.sex, m); g[p.k] = r.pick(w2)[2]; }
      if(m === 'Y' && p.sex === 'f') g[p.k] = 0;
      p.aff = shows(g[p.k], p.sex, m);
    }); });
    return rows;
  }
  function roll(r, m, ok){
    for(var t = 0; t < 4000; t++){
      var P = build(fill(r, shape(r), m)).P, n = P.people.length, a = P.people.filter(function(p){ return p.affected; }).length;
      if(n < 7 || n > 13 || a < 2 || a > Math.ceil(n * 0.6) || P.rows[1].length > 6 || P.rows[2].length > 5) continue;
      if(ok(P)) return P;
    }
    throw new Error('pedigreeSolver: no family found');
  }
  function fitSet(P, list){ return list.filter(function(m){ return fits(P, m); }); }
  // The family a visitor meets first: recessive fits, dominant breaks at the first couple.
  function starter(){
    return build([[{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }],
      [{ k: 'j', sex: 'm' }, { k: 'c', sex: 'f', par: ['a', 'b'] }, { k: 'd', sex: 'm', aff: 1, par: ['a', 'b'] }, { k: 'e', sex: 'f', aff: 1, par: ['a', 'b'] }, { k: 'f', sex: 'm' }],
      [{ k: 'g', sex: 'm', par: ['j', 'c'] }, { k: 'h', sex: 'f', par: ['j', 'c'] }, { k: 'i', sex: 'm', par: ['f', 'e'] }, { k: 'l', sex: 'f', aff: 1, par: ['f', 'e'] }, { k: 'm', sex: 'm', par: ['f', 'e'] }]]).P;
  }
  function family(r, x){
    var m = r.pick(x ? ['XR', 'XR', 'XD', 'XD', 'AR', 'AD', 'Y'] : ['AR', 'AD', 'AR', 'AD', 'AD']);
    return roll(r, m, function(P){ var f = fitSet(P, x ? ALL : AUTO); return x ? f.length < 5 : f.length < 2 || r() < 0.4; });
  }

  /* ------------------------------------------------------------ the chance for the next child
     People who joined the family carry the allele only when the family shows it: a founder whose genotype is open is
     set to no copy. Everything else follows from segregation. */
  function seg(d, e, kid, m){ var w = ways([0, 1, 2], [d], [e], kid, m), o = {}; w.forEach(function(q){ o[q[2]] = (o[q[2]] || 0) + 1 / w.length; }); return o; }
  function risk(P, m, next, event){
    var S = exact(P, m), B = byId(P), start = {}, open = false, tot = 0, hit = 0;
    P.people.forEach(function(p){ start[p.id] = S[p.id]; if(!p.parents && S[p.id].length > 1){ if(S[p.id][0] !== 0) throw new Error('founder ' + p.id + ' is open'); start[p.id] = [0]; open = true; } });
    each(P, m, start, function(g){
      var w = 1; P.people.forEach(function(p){ if(p.parents) w *= seg(g[p.parents[0]], g[p.parents[1]], p.sex, m)[g[p.id]]; });
      tot += w;
      (next.sex ? [next.sex] : ['m', 'f']).forEach(function(s, i, l){ var q = seg(g[next.parents[0]], g[next.parents[1]], s, m); Object.keys(q).forEach(function(k){ var on = shows(+k, s, m); if(event === 'carrier' ? !on && +k === 1 : on) hit += w * q[k] / l.length; }); });
    });
    var v = hit / tot;
    for(var d = 1; d <= 4000; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return { v: v, num: Math.round(v * d), den: d, open: open };
    throw new Error('risk: not a fraction');
  }

  /* ---------------------------------------------------------- problems */
  var TYPES = [
    { value: 'modes', label: 'Which modes fit' },
    { value: 'breaker', label: 'Who rules it out' },
    { value: 'geno', label: 'Find a genotype' },
    { value: 'risk', label: 'Risk for the next child' }
  ];
  function S0(r){ return r() < 0.5 ? 'm' : 'f'; }
  function sibs(r, n, par, pre, aff){ var o = []; for(var i = 0; i < n; i++) o.push({ k: pre + i, sex: S0(r), par: par, aff: aff }); return o; }
  function pairOf(k, j, sex){ return sex === 'm' ? [k, j] : [j, k]; }
  var opp = { m: 'f', f: 'm' };
  /* Risk problems, one builder per idea. Each returns { m, rows, next, text(id), sol(id), slips: [[value, why]], topic }. */
  var RISK = {
    // two people proved to be carriers (or one affected): past children do not change the next one
    sure: function(r){
      var s = S0(r), aff = r() < 0.4, n = r.int(2, 3), hit = r.int(0, n - 1), kids = sibs(r, n, pairOf('f', 'j', s), 'c'); kids[hit].aff = 1;
      if(aff && n === 3 && r() < 0.4) kids[(hit + 1) % 3].aff = 1;
      var gr = [{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }], mid = sibs(r, r.int(1, 2), ['a', 'b'], 's').concat([{ k: 'f', sex: s, par: ['a', 'b'], aff: aff ? 1 : 0 }, { k: 'j', sex: opp[s] }]);
      if(!aff) mid[0].aff = 1; // so that the grandparents are settled too
      return { m: 'AR', rows: [gr, mid, kids], next: { par: pairOf('f', 'j', s) }, topic: 'pedigree-probability',
        sol: function(id){ var c = id['c' + hit]; return aff ? [id.f + ' is affected, so <i>aa</i>.', id.j + ' is unaffected and gave ' + c + ' an <i>a</i>, so <i>Aa</i>.', '<i>aa</i> × <i>Aa</i>: each child is <i>aa</i> with chance 1/2. The children they already have do not change that.']
          : [c + ' is <i>aa</i>, with one <i>a</i> from each parent. So ' + id.f + ' and ' + id.j + ' are both <i>Aa</i>.', '<i>Aa</i> × <i>Aa</i>: each child is <i>aa</i> with chance 1/4. The children they already have do not change that.']; },
        slips: aff ? [[0.25, 'That is for two carriers. One parent here is affected, so that parent always gives <i>a</i>.']] : [[0.5, 'That is the chance that one parent gives <i>a</i>. Both must give it.'], [0.75, 'That is the chance of an unaffected child.']], hints: ['Find the genotype of each parent first. What did the affected child get from each of them?', 'Each birth is a new draw. The earlier children do not change it.'] };
    },
    // an unaffected sibling of an affected person: 2/3, not 1/2
    sib: function(r){
      var s = S0(r), v = r.int(0, 2), up = [{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }], mid, n, hitK = { k: 's', sex: S0(r), par: ['a', 'b'], aff: 1 }, ex = r() < 0.6 ? sibs(r, 1, ['a', 'b'], 't') : [];
      mid = [hitK].concat(ex, [{ k: 'f', sex: s, par: ['a', 'b'] }]); n = { par: pairOf('f', 'j', s) };
      var first = function(id){ return id.s + ' is <i>aa</i>, so ' + id.a + ' and ' + id.b + ' are both <i>Aa</i>. ' + id.f + ' is unaffected, so not <i>aa</i>: the chance of <i>Aa</i> is 2/3.'; };
      if(v === 0){ mid.push({ k: 'j', sex: opp[s], aff: 1 }); return { m: 'AR', rows: [up, mid], next: n, topic: 'pedigree-probability',
        sol: function(id){ return [first(id), id.j + ' is <i>aa</i> and always gives <i>a</i>. A carrier gives it half the time.', '2/3 × 1/2 = 1/3.']; },
        slips: [[0.25, 'You used 1/2 for the carrier chance. An unaffected child of two carriers is <i>AA</i> or <i>Aa</i>, 1 to 2, so use 2/3.'], [0.5, 'That is right only if the unaffected parent is surely a carrier. Multiply by that chance.'], [1 / 6, 'An affected parent always gives <i>a</i>. Only the other parent’s gift is a 1/2 chance.']], hints: hSib }; }
      if(v === 1){ up.push({ k: 'c', sex: 'm' }, { k: 'd', sex: 'f' }); var w = r.int(0, 1); up[2 + w].aff = 1; mid.push({ k: 'j', sex: opp[s], par: ['c', 'd'] }); if(r() < 0.5) mid.push({ k: 'u', sex: S0(r), par: ['c', 'd'] });
        return { m: 'AR', rows: [up, mid], next: n, topic: 'pedigree-probability',
          sol: function(id){ return [first(id), id[w ? 'd' : 'c'] + ' is <i>aa</i> and gave ' + id.j + ' an <i>a</i>, so ' + id.j + ' is <i>Aa</i> for sure.', 'Two carriers have an affected child with chance 1/4. So 2/3 × 1/4 = 1/6.']; },
          slips: [[0.25, 'That is right only if both parents are surely carriers. One of them is a carrier with chance 2/3.'], [0.125, 'You used 1/2 for the carrier chance. An unaffected child of two carriers is <i>AA</i> or <i>Aa</i>, 1 to 2, so use 2/3.'], [1 / 9, 'One of the two is a carrier for sure: an affected parent always passes on <i>a</i>.']], hints: hSib }; }
      up.push({ k: 'c', sex: 'm' }, { k: 'd', sex: 'f' }); mid.push({ k: 'j', sex: opp[s], par: ['c', 'd'] }, { k: 'u', sex: S0(r), par: ['c', 'd'], aff: 1 });
      return { m: 'AR', rows: [up, mid], next: n, topic: 'pedigree-probability',
        sol: function(id){ return [first(id), 'The same is true for ' + id.j + ', because ' + id.u + ' is affected: 2/3.', 'Two carriers have an affected child with chance 1/4. So 2/3 × 2/3 × 1/4 = 1/9.']; },
        slips: [[1 / 16, 'You used 1/2 for each carrier chance. An unaffected child of two carriers is <i>AA</i> or <i>Aa</i>, 1 to 2, so use 2/3.'], [0.25, 'That is right only if both parents are surely carriers. Each is a carrier with chance 2/3.'], [1 / 6, 'Both parents have an affected sibling, so each has its own 2/3.'], [4 / 9, 'That is the chance that both are carriers. Multiply by the chance that two carriers have an affected child.']], hints: hSib };
    },
    // one generation on: 2/3 x 1/2 = 1/3 a carrier
    grand: function(r){
      var s = S0(r), t = S0(r), ex = r.int(0, 2);
      return { m: 'AR', rows: [[{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }], [{ k: 's', sex: S0(r), par: ['a', 'b'], aff: 1 }, { k: 'f', sex: s, par: ['a', 'b'] }, { k: 'j', sex: opp[s] }], sibs(r, ex, pairOf('f', 'j', s), 'x').concat([{ k: 'g', sex: t, par: pairOf('f', 'j', s) }, { k: 'p', sex: opp[t], aff: 1 }])],
        next: { par: pairOf('g', 'p', t) }, topic: 'pedigree-probability',
        sol: function(id){ return [id.s + ' is <i>aa</i>, so ' + id.f + ', unaffected, is a carrier with chance 2/3.', id.j + ' joined the family and is taken to be <i>AA</i>. So ' + id.g + ' is a carrier with chance 2/3 × 1/2 = 1/3.', id.p + ' is <i>aa</i> and always gives <i>a</i>. So 1/3 × 1/2 = 1/6.']; },
        slips: [[1 / 3, 'You have the chance that the parent is a carrier. Multiply by the chance that a carrier passes on <i>a</i>.'], [0.125, 'You used 1/2 for the first carrier chance. An unaffected child of two carriers is a carrier with chance 2/3.'], [0.5, 'That is right only if the unaffected parent is surely a carrier.']],
        hints: ['Go down one generation at a time. What is the chance that the first unaffected child of the two carriers is a carrier?', 'A carrier passes on <i>a</i> half the time. Multiply once for each step down.'] };
    },
    // unaffected children are evidence
    bayes: function(r){
      var s = S0(r), k = r.int(1, 3), b = Math.pow(2, k);
      return { m: 'AR', rows: [[{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }], [{ k: 's', sex: S0(r), par: ['a', 'b'], aff: 1 }].concat(r() < 0.5 ? sibs(r, 1, ['a', 'b'], 't') : [], [{ k: 'f', sex: s, par: ['a', 'b'] }, { k: 'j', sex: opp[s], aff: 1 }]), sibs(r, k, pairOf('f', 'j', s), 'x')],
        next: { par: pairOf('f', 'j', s) }, topic: 'conditional-probability',
        sol: function(id){ return [id.s + ' is <i>aa</i>, so ' + id.f + ' starts as a carrier with chance 2/3 and not a carrier with chance 1/3.', id.j + ' is <i>aa</i>. A carrier would have ' + (k > 1 ? k + ' unaffected children in a row' : 'an unaffected child') + ' with chance ' + frac(1, b) + '. An <i>AA</i> parent always would.',
          'Carrier: 2/3 × ' + frac(1, b) + ' = ' + frac(2, 3 * b) + '. Not a carrier: 1/3. So the updated chance is ' + frac(2, 3 * b) + ' ÷ (' + frac(2, 3 * b) + ' + 1/3) = ' + frac(2, 2 + b) + '.', 'The next child: ' + frac(2, 2 + b) + ' × 1/2 = ' + frac(1, 2 + b) + '.']; },
        slips: [[1 / 3, 'That ignores the children they already have. Each unaffected child makes it less likely that the parent is a carrier.'], [2 / (2 + b), 'That is the updated chance that the parent is a carrier. Multiply by the chance that a carrier passes on <i>a</i>.'], [0.5, 'That is right only if the unaffected parent is surely a carrier.']],
        hints: ['Start with 2/3 for the unaffected parent. Then ask how likely these unaffected children are if that parent is a carrier.', 'Compare the two cases, carrier and not a carrier, and divide the carrier case by the total. Then multiply by 1/2.'] };
    },
    dom: function(r){
      var s = S0(r), both = r() < 0.4, n = r.int(2, 3), kids = sibs(r, n, pairOf('f', 'j', s), 'c', 1), w = r.int(0, n - 1), g = r.int(0, 1), up = [{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }]; up[g].aff = 1;
      if(both) kids[w].aff = 0; else if(r() < 0.5) kids[w].aff = 0;
      return { m: 'AD', rows: [up, sibs(r, r.int(1, 2), ['a', 'b'], 's').concat([{ k: 'f', sex: s, par: ['a', 'b'], aff: 1 }, { k: 'j', sex: opp[s], aff: both ? 1 : 0 }]), kids], next: { par: pairOf('f', 'j', s) }, topic: 'pedigree-probability',
        sol: function(id){ return both ? [id['c' + w] + ' is unaffected, so <i>aa</i>, with one <i>a</i> from each parent. So ' + id.f + ' and ' + id.j + ' are both <i>Aa</i>.', '<i>Aa</i> × <i>Aa</i>: 1/4 of children are <i>aa</i> and unaffected. The other 3/4 are affected.']
          : [id.f + ' has an unaffected parent, ' + id[g ? 'a' : 'b'] + ', who is <i>aa</i>. So ' + id.f + ' is <i>Aa</i>. ' + id.j + ' is <i>aa</i>.', '<i>Aa</i> × <i>aa</i>: each child gets the <i>A</i> with chance 1/2. The children they already have do not change that.']; },
        slips: both ? [[0.25, 'That is the chance of an unaffected child. One <i>A</i> is enough to be affected.'], [0.5, 'That is the share of <i>Aa</i> children. Count <i>AA</i> too.'], [1, 'Two affected parents can have an unaffected child here: they already do.']] : [[1, 'The affected parent has an <i>a</i> too, from an unaffected parent.'], [0.75, 'That is for two <i>Aa</i> parents. Here one parent is <i>aa</i>.'], [0.25, 'The trait is dominant: one <i>A</i> is enough.']],
        hints: ['Find the genotype of each affected parent. An unaffected parent or child shows that there is an <i>a</i>.', 'One <i>A</i> is enough to be affected. Each birth is a new draw.'] };
    },
    // X-linked recessive: a woman proved to be a carrier
    xsure: function(r){
      var by = r() < 0.5, ask = r.pick(['', '', 'm', 'f']), n = r.int(2, 3), kids = sibs(r, n, ['j', 'f'], 'c'), up = [{ k: 'a', sex: 'm', aff: by ? 0 : 1 }, { k: 'b', sex: 'f' }], h = r.int(0, n - 1);
      if(by){ kids[h].sex = 'm'; kids[h].aff = 1; }
      var X = al('XR', 1), het = gt('XR', 'f', [1]);
      return { m: 'XR', rows: [up, sibs(r, r.int(1, 2), ['a', 'b'], 's').concat([{ k: 'f', sex: 'f', par: ['a', 'b'] }, { k: 'j', sex: 'm' }]), kids], next: { par: ['j', 'f'], sex: ask || null }, event: ask === 'f' ? 'carrier' : 'affected', topic: 'x-linked-pedigrees',
        sol: function(id){ return [by ? id['c' + h] + ' is affected and got his X from his mother. So ' + id.f + ' is ' + het + '.' : id.f + ' got her father’s only X, and he is affected. So she is ' + het + '.', 'She gives ' + X + ' to half of her children. ' + id.j + ' gives ' + al('XR', 0) + ' to every daughter.',
          ask === 'm' ? 'A son with ' + X + ' is affected: 1/2.' : ask === 'f' ? 'A daughter with her ' + X + ' is a carrier: 1/2.' : 'An affected child is a son who got ' + X + ': 1/2 × 1/2 = 1/4.']; },
        slips: ask === 'm' ? [[0.25, 'That is the chance before you know the sex. This child is a son.']] : ask === 'f' ? [[0.25, 'That is the chance before you know the sex. This child is a daughter.'], [1, 'Her mother gives ' + X + ' only half the time.']] : [[0.5, 'Half of her <b>sons</b> are affected. Only half of her children are sons.'], [0.75, 'Daughters of an unaffected father are unaffected.']], hints: hX };
    },
    // a carrier's daughter: 1/2, updated by unaffected sons
    xbayes: function(r){
      var k = r.int(0, 3), b = Math.pow(2, k), son = r() < 0.4, d = son ? 2 : 4, ks = sibs(r, k, ['j', 'f'], 'c'); ks.forEach(function(p){ p.sex = 'm'; });
      return { m: 'XR', rows: [[{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f' }], [{ k: 's', sex: 'm', par: ['a', 'b'], aff: 1 }].concat(r() < 0.6 ? sibs(r, 1, ['a', 'b'], 't') : [], [{ k: 'f', sex: 'f', par: ['a', 'b'] }, { k: 'j', sex: 'm' }]), ks], next: { par: ['j', 'f'], sex: son ? 'm' : null }, topic: 'x-linked-pedigrees',
        sol: function(id){ var o = [id.s + ' is affected, so his mother, ' + id.b + ', is a carrier. Her daughter ' + id.f + ' starts as a carrier with chance 1/2.'];
          if(k) o.push('A carrier would have ' + (k > 1 ? k + ' unaffected sons' : 'an unaffected son') + ' with chance ' + frac(1, b) + '. A non-carrier always would. So the updated chance is ' + frac(1, 2 * b) + ' ÷ (' + frac(1, 2 * b) + ' + 1/2) = ' + frac(1, b + 1) + '.');
          o.push(son ? 'A carrier’s son is affected with chance 1/2. So ' + frac(1, b + 1) + ' × 1/2 = ' + frac(1, 2 * (b + 1)) + '.' : 'A son, with the allele: 1/2 × 1/2. So ' + frac(1, b + 1) + ' × 1/4 = ' + frac(1, 4 * (b + 1)) + '.'); return o; },
        slips: [[1 / d, 'That is right only if ' + 'she is surely a carrier. Multiply by the chance that she is.']].concat(k ? [[1 / (2 * d), 'That ignores her unaffected sons. Each one makes it less likely that she is a carrier.']] : [], son ? [[1 / (4 * (b + 1)), 'This child is a son, so do not multiply by 1/2 for the sex.']] : [[1 / (2 * (b + 1)), 'That is the chance for a son. Only half of her children are sons.']]),
        hints: ['Her mother is a carrier. So what is the chance, before you look at her children, that she is one too?', k ? 'Each unaffected son is evidence. Compare the two cases, carrier and not a carrier.' : 'An affected child must be a son, and he must get the allele.'] };
    },
    xdom: function(r){
      var dad = r() < 0.5, son = r() < 0.5, kids = sibs(r, r.int(2, 3), dad ? ['f', 'j'] : ['j', 'f'], 'c'), up = [{ k: 'a', sex: 'm' }, { k: 'b', sex: 'f', aff: 1 }];
      var ask = dad ? (son ? 'm' : 'f') : null, X = al('XD', 1), w = r.int(0, kids.length - 1);
      kids.forEach(function(p, i){ p.aff = dad ? (p.sex === 'f' ? 1 : 0) : (i === w ? 1 : r() < 0.4 ? 1 : 0); });
      return { m: 'XD', rows: [up, sibs(r, 1, ['a', 'b'], 's').concat([{ k: 'f', sex: dad ? 'm' : 'f', par: ['a', 'b'], aff: 1 }, { k: 'j', sex: dad ? 'f' : 'm' }]), kids], next: { par: dad ? ['f', 'j'] : ['j', 'f'], sex: ask }, topic: 'x-linked-pedigrees',
        sol: function(id){ return dad ? [id.f + ' is ' + gt('XD', 'm', [1]) + '. ' + id.j + ' is unaffected, so she has no ' + X + '.', son ? 'A son gets his father’s Y and an X from his mother. So the chance is 0.' : 'A daughter always gets her father’s only X, which is ' + X + '. So the chance is 1.']
          : [id.f + ' has an unaffected father, who gave her ' + al('XD', 0) + '. So she is ' + gt('XD', 'f', [1]) + '.', 'She gives ' + X + ' to half of her children. One copy is enough for a son or a daughter, so the chance is 1/2.']; },
        slips: dad ? [[0.5, 'Ask which of his chromosomes this child gets. A son always gets the Y, a daughter always the X.']] : [[0.25, 'The trait is dominant: a daughter with one copy is affected too.'], [1, 'She has one X without the allele, from her unaffected father.']], hints: ['Which chromosome does the father give to a son? To a daughter?', 'One copy is enough to be affected.'] };
    }
  };
  var hSib = ['An unaffected child of two carriers is <i>AA</i> or <i>Aa</i>. Out of 4 equal boxes, 1 is <i>AA</i>, 2 are <i>Aa</i>, and the <i>aa</i> box is ruled out.', 'Multiply: the chance that each parent is a carrier, then the chance that the child gets an <i>a</i> from both.'];
  var hX = ['First decide whether she is a carrier for sure. Look at her father and at her sons.', 'A son gets his only X from his mother. A daughter gets one X from each parent.'];

  function generate(r, type, x){
    if(!type) type = r.pick(['modes', 'modes', 'breaker', 'geno', 'risk', 'risk']);
    var list = x ? ALL : AUTO, p = { type: type, x: !!x, modes: list }, P, m;
    if(type === 'modes'){
      var want = x ? null : r.pick(['AR', 'AD', 'AR,AD']), src = x ? r.pick(['XR', 'XR', 'XD', 'XD', 'AR', 'AD', 'Y']) : want === 'AR' ? 'AR' : 'AD';
      P = roll(r, src, function(Q){ var f = fitSet(Q, list); return x ? f.length <= 4 && (f.length <= 3 || r() < 0.1) : f.join() === want; });
      p.P = P; p.key = fitSet(P, list);
      p.text = x ? 'Which of these five modes fit this family?' : 'Is the trait recessive, dominant, or could it be either?';
      p.todo = (x ? 'More than one can fit. ' : 'The gene is on an autosome. Both modes can fit. ') + ASSUME;
      p.solution = list.map(function(q){ var w = walk(P, q); return '<b>' + cap(modeName(q)) + (w.fits ? ' fits.</b> At least ' + people(founders(P, q)) + ' must bring in the allele.' : ' is out.</b> ' + breakText(P, q, w.conflict)); });
      if(p.key.length > 1) p.solution.push(verdict(P, p.key));
      p.hints = ['Look for a child who differs from both parents.', x ? 'Then check each affected father’s daughters, each affected mother’s sons, and each affected daughter’s father.' : 'Unaffected parents with an affected child: not dominant. Affected parents with an unaffected child: not recessive. No such child: both fit.'];
      p.show = p.key[0]; p.practice = '3';
    } else if(type === 'breaker'){
      m = r.pick(x ? ['XR', 'XR', 'XD', 'XD', 'Y'] : AUTO);
      P = roll(r, r.pick(x ? (m === 'XR' ? ['XD', 'AD', 'AR'] : m === 'XD' ? ['XR', 'AR', 'AD'] : ['AR', 'AD']) : [m === 'AR' ? 'AD' : 'AR']), function(Q){ var b = breaks(Q, m); return b.length === 1 && b[0].ids.length === (x ? 2 : 3); });
      p.P = P; p.mode = m; p.key = breaks(P, m)[0].ids;
      p.text = 'This family rules out <b>' + modeName(m) + '</b>. Which ' + (x ? 'parent' : 'parents') + ' and child prove it?';
      p.todo = (x ? 'Tap the two of them on the picture, then check. ' : 'Tap all three on the picture, then check. ') + ASSUME;
      p.solution = [breakText(P, m, breaks(P, m)[0]), x ? 'Every other parent and child can be given genotypes that work.' : 'It takes both parents. If one of them had an <i>A</i>, the child could have got it.'];
      p.hints = [m === 'AR' ? 'If recessive, affected people are <i>aa</i>. Which couple could only have affected children?' : m === 'AD' ? 'If dominant, unaffected people are <i>aa</i>. Which couple could never have an affected child?' : m === 'XR' ? 'Check each affected mother and her sons, and each affected daughter and her father.' : m === 'XD' ? 'Check each affected father and his daughters, and each affected son and his mother.' : 'Follow the Y: from a father to every son.',
        'Take one family at a time: parents, then each child.'];
      p.show = m; p.practice = '5';
    } else if(type === 'geno'){
      m = x ? r.pick(['XR', 'XR', 'XD']) : r.pick(AUTO);
      var kind = r.pick(['one', 'one', 'one', 'open', 'open', 'sight']), who;
      P = roll(r, m, function(Q){
        if(!fits(Q, m)) return false;
        var S = exact(Q, m), c = Q.people.filter(function(q){ if(x && q.sex === 'm') return false; var s = S[q.id], si = sight(q, m); return kind === 'open' ? s.length > 1 : kind === 'one' ? s.length === 1 && si.length > 1 : s.length === 1 && si.length === 1 && q.affected === !!MODES[m].rec; });
        if(!c.length) return false; who = r.pick(c).id; return true;
      });
      p.P = P; p.mode = m; p.who = who;
      var sx = byId(P)[who].sex, S1 = exact(P, m)[who], W = walk(P, m);
      p.key = S1.length > 1 ? 'open' : String(S1[0]);
      var big = MODES[m].rec ? [0, 1, 2] : [2, 1, 0];
      p.choices = big.map(function(g){ return { value: String(g), label: gt(m, sx, [g]), say: gtText(m, sx, [g]) }; });
      p.choices.push({ value: 'open', label: 'Cannot tell: ' + gt(m, sx, [big[0]]) + ' or ' + gt(m, sx, [1]), say: 'Cannot tell: ' + gtText(m, sx, [big[0]]) + ' or ' + gtText(m, sx, [1]) });
      p.text = 'The trait is <b>' + modeName(m) + '</b>. What is ' + who + '’s genotype?';
      p.todo = 'Use the symbols, the parents and the children. ' + ASSUME;
      var mine = W.steps.filter(function(s){ return s.who.indexOf(who) > -1 && (s.k === 'up' || s.k === 'down'); });
      var vis = byId(P)[who].affected ? (MODES[m].rec ? who + ' is affected, so ' + gt(m, sx, [2]) + '.' : who + ' is affected, so ' + gt(m, sx, [1, 2]) + ': at least one ' + al(m, 1) + '.') : MODES[m].rec ? who + ' is unaffected, so ' + gt(m, sx, [0, 1]) + ': at least one ' + al(m, 0) + '.' : who + ' is unaffected, so ' + gt(m, sx, [0]) + '.';
      var last = mine.filter(function(s){ return s.sets[who].length === 1; })[0];
      p.solution = [vis].concat(S1.length === 1 && sight(byId(P)[who], m).length > 1 && last ? chain(W, last, who) : S1.length > 1 ? ['No parent or child of ' + who + ' settles the other allele. Both genotypes fit the whole family.'] : ['The symbol alone settles it.']);
      p.hints = ['What does the symbol alone tell you? One allele is sure. The other may be open.', 'Now the family: what did ' + who + ' give to each child, and what could each parent give?'];
      p.show = m; p.practice = '3';
    } else {
      var k = r.pick(x ? ['xsure', 'xsure', 'xbayes', 'xbayes', 'xdom'] : ['sure', 'sib', 'sib', 'sib', 'grand', 'bayes', 'dom', 'dom']), t = RISK[k](r), b = build(t.rows, t.next), ev = t.event || 'affected';
      p.P = b.P; p.mode = t.m; p.idea = k; p.event = ev;
      var z = risk(b.P, t.m, b.P.next, ev), n = b.P.next;
      p.key = z.v; p.num = z.num; p.den = z.den;
      var c = n.sex === 'm' ? 'son' : n.sex === 'f' ? 'daughter' : 'child';
      p.text = 'The trait is <b>' + modeName(t.m) + '</b>. What is the chance that the next ' + c + ' of ' + lr(b.P, n.parents).join(' and ') + ' is ' + (ev === 'carrier' ? 'a carrier' : 'affected') + '?';
      p.todo = 'A fraction, decimal or percent all work. ' + ASSUME + (z.open ? ' People who joined the family carry the allele only if the family shows it.' : '');
      p.solution = t.sol(b.id); p.hints = t.hints; p.topic = t.topic; p.show = t.m; p.practice = '4';
      p.slips = t.slips.filter(function(s){ return Math.abs(s[0] - z.v) > 1e-9; });
    }
    if(!p.topic) p.topic = x ? 'x-linked-pedigrees' : type === 'geno' ? 'reading-pedigrees' : 'autosomal-pedigrees';
    return p;
  }
  // The steps a genotype rests on: the deduction, and the one before it when it uses a deduced genotype.
  function chain(W, last, who){
    var i = W.steps.indexOf(last), out = [last.text], need = last.who.filter(function(q){ return q !== who; });
    for(i--; i > 0; i--){ var s = W.steps[i]; if(s.k === 'see') break; var ch = s.k === 'up' ? s.who.slice(1) : s.who.slice(1); if(ch.some(function(q){ return need.indexOf(q) > -1 && W.steps[i].sets[q].length < W.steps[i - 1].sets[q].length; }) && (last.k === 'down' ? need[0] === s.who[1] || ch.indexOf(need[0]) > -1 : ch.indexOf(last.who[0]) > -1)){ out.unshift(s.text); need = need.concat(s.who); last = s; } }
    return out;
  }

  /* ----------------------------------------------------------- grading: { ok, why: [html], blank? } */
  function gradeModes(p, ans){
    if(p.modes.some(function(m){ return ans[m] == null; })) return { ok: false, blank: true, why: ['Mark every mode: fits or ruled out.'] };
    var why = [];
    p.modes.forEach(function(m){
      var f = p.key.indexOf(m) > -1;
      if(ans[m] === f) return;
      if(f) why.push('<b>' + cap(modeName(m)) + ':</b> nobody breaks it. Try to give everyone a genotype.');
      else { var k = breaks(p.P, m)[0]; why.push('<b>' + cap(modeName(m)) + ':</b> someone does not fit.' + (k ? ' Look at ' + join(lr(p.P, k.ids)) + '.' : '')); }
    });
    return { ok: !why.length, why: why };
  }
  function gradeBreaker(p, ids){
    var B = byId(p.P), need = p.key.length;
    if(ids.length && ids.length === need && ids.every(function(i){ return p.key.indexOf(i) > -1; })) return { ok: true, why: [] };
    if(ids.length < need) return { ok: false, blank: true, why: ['Tap ' + (need === 3 ? 'three people: two parents and their child.' : 'two people: a parent and a child.')] };
    if(p.key.every(function(i){ return ids.indexOf(i) > -1; })) return { ok: false, why: ['They are in there. Mark only the ' + (need === 3 ? 'three' : 'two') + ' who break it.'] };
    var kid = ids.filter(function(i){ return B[i].parents && B[i].parents.filter(function(q){ return ids.indexOf(q) > -1; }).length === need - 1; })[0];
    if(!kid || ids.length > need) return { ok: false, why: ['Mark ' + (need === 3 ? 'two parents and one child of theirs.' : 'one parent and one child of theirs.')] };
    return { ok: false, why: [join(lr(p.P, ids)) + ' can ' + (need === 2 ? 'both' : 'all') + ' be given genotypes under ' + modeName(p.mode) + '. Look for a child who cannot.'] };
  }
  function gradeGeno(p, v){
    if(v == null) return { ok: false, blank: true, why: ['Pick one.'] };
    if(v === p.key) return { ok: true, why: [] };
    var q = byId(p.P)[p.who], S = sight(q, p.mode);
    if(v !== 'open' && S.indexOf(+v) < 0) return { ok: false, why: [p.who + ' is ' + (q.affected ? 'affected' : 'unaffected') + '. Someone with ' + gt(p.mode, q.sex, [+v]) + ' would be ' + (q.affected ? 'unaffected.' : 'affected.')] };
    if(p.key === 'open') return { ok: false, why: ['It could be. But another genotype fits the whole family too.'] };
    if(v === 'open' && S.length === 1) return { ok: false, why: ['The symbol is enough here. What does ' + (q.affected ? 'affected' : 'unaffected') + ' mean for this mode?'] };
    return { ok: false, why: ['A parent or child of ' + p.who + ' shows the other allele. Look at what each one must have given or received.'] };
  }
  function gradeRisk(p, x){
    if(x == null || !isFinite(x)) return { ok: false, blank: true, why: ['Type a number, such as 1/4 or 0.25.'] };
    if(Math.abs(x - p.key) <= 0.0051 * Math.max(p.key, 0.1) || (p.key > 0 && Math.abs(x - M.round(p.key, 2)) < 1e-9 && Math.abs(x - p.key) <= 0.0051)) return { ok: true, why: [] };
    if(x > 1 || x < 0) return { ok: false, why: ['A chance is between 0 and 1.'] };
    for(var i = 0; i < p.slips.length; i++) if(Math.abs(x - p.slips[i][0]) < 0.0034) return { ok: false, why: [p.slips[i][1]] };
    return { ok: false, why: ['Not this one. First find the chance of each parent’s genotype, then multiply by what they pass on.'] };
  }

  M.register('pedigreeSolver', { MODES: MODES, ASSUME: ASSUME, AUTO: AUTO, ALL: ALL, TYPES: TYPES, modeName: modeName, cap: cap, join: join, frac: frac, letter: letter, al: al, toks: toks, gt: gt, gtText: gtText, byId: byId, order: order, couples: couples, lr: lr, people: people,
    options: options, shows: shows, sight: sight, ways: ways, breaks: breaks, breakText: breakText, seeText: seeText, walk: walk, received: received, fits: fits, fitSet: fitSet, exact: exact, founders: founders, verdict: verdict, place: place, build: build, starter: starter, family: family,
    roll: roll, risk: risk, generate: generate, gradeModes: gradeModes, gradeBreaker: gradeBreaker, gradeGeno: gradeGeno, gradeRisk: gradeRisk });
})(typeof window !== 'undefined' ? window : globalThis);
