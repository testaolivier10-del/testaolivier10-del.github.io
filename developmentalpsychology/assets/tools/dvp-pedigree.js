/* Developmental Psychology pedigrees: DvpPedigree (docs/developmentalpsychology-architecture.md, "Pedigree"). Pure, no DOM: the build draws every
   pedigree stimulus with it (an SVG in the page, so no script is needed to see one), the content check validates
   with it, and a trainer can draw with it in the browser.

     DvpPedigree.check(P)  -> [problems]   every reason the data is not a family
     DvpPedigree.layout(P) -> { people: [{ id, n: 'II-3', gen, x, y, ... }], couples, rows, W, H }
     DvpPedigree.text(P)   -> the family in words, generated from the data: [sentences]
     DvpPedigree.svg(P)    -> the drawing (role="img", a short label); throws when check() finds a problem
     DvpPedigree.html(P)   -> the drawing, its key and the text version, as a stimulus shows it

   P: { trait: 'cystic fibrosis', people: [person], carrierMark?: 'half' | 'dot', mode?: 'AR'|'AD'|'XR'|'XD'|'Y'|'MT' }
   person: { id, sex: 'm'|'f'|'u', affected?, carrier?, deceased?, proband?, parents?: [id, id], partners?: [id], label? }
     id       any short name. An id written as a position ("II-3") must be that person's position in the drawing.
     parents  both, or leave it out for someone who joined the family.
     partners a partner with no children drawn (couples with children are read from `parents`).
     label    a short text under the number (a genotype, an age).
     mode     never shown: the check tries to give everyone genotypes that fit it, and fails when no set does.
   Generations and numbers are worked out: Roman numeral for the generation, then 1, 2, 3 from left to right.
   Symbols (standard): square male, circle female, diamond sex not given, filled affected, half filled (or a dot)
   carrier, slash deceased, arrow the proband, double line parents who are related. */
(function(root){
  'use strict';
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var PERSON_KEYS = { id: 1, sex: 1, affected: 1, carrier: 1, deceased: 1, proband: 1, parents: 1, partners: 1, label: 1 };
  var TOP_KEYS = { trait: 1, people: 1, carrierMark: 1, mode: 1 };
  var SEX = { m: 'male', f: 'female', u: 'sex not given' };
  var GAP = 46, COUPLE = 50, SIB = 14, ROW = 98, R = 13, LEFT = 34, TOP = 22;

  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function byId(P){ var o = {}; (P.people || []).forEach(function(p){ o[p.id] = p; }); return o; }
  /* Every couple: parents of someone, and declared partners. { a, b, kids: [id], related } */
  function couplesOf(P){
    var out = [], key = {};
    function add(a, b){ var k = [a, b].sort().join('|'); if(!key[k]){ key[k] = { a: a, b: b, kids: [], related: false }; out.push(key[k]); } return key[k]; }
    P.people.forEach(function(p){ if(p.parents) add(p.parents[0], p.parents[1]).kids.push(p.id); });
    P.people.forEach(function(p){ (p.partners || []).forEach(function(q){ add(p.id, q); }); });
    var B = byId(P);
    function ancestors(id, set){ var p = B[id]; (p && p.parents || []).forEach(function(q){ if(!set[q]){ set[q] = 1; ancestors(q, set); } }); return set; }
    out.forEach(function(c){ var A = ancestors(c.a, {}), C = ancestors(c.b, {}); A[c.a] = 1; C[c.b] = 1; c.related = Object.keys(A).some(function(x){ return C[x]; }); });
    return out;
  }

  /* ------------------------------------------------------------- checking */
  function check(P){
    var bad = [];
    if(!P || !Array.isArray(P.people)) return ['a pedigree needs "people": [ ... ]'];
    Object.keys(P).forEach(function(k){ if(!TOP_KEYS[k]) bad.push('"' + k + '" is not a pedigree field'); });
    if(!P.trait || typeof P.trait !== 'string') bad.push('"trait" (what filled symbols have) is missing');
    if(P.carrierMark !== undefined && P.carrierMark !== 'half' && P.carrierMark !== 'dot') bad.push('carrierMark must be half or dot');
    if(P.people.length < 3) bad.push('a pedigree needs at least 3 people');
    var B = {};
    P.people.forEach(function(p, i){
      var w = 'person ' + (p && p.id || i + 1);
      if(!p || typeof p.id !== 'string' || !p.id) { bad.push(w + ': needs an id'); return; }
      if(B[p.id]) bad.push(w + ': the id is used twice');
      B[p.id] = p;
      Object.keys(p).forEach(function(k){ if(!PERSON_KEYS[k]) bad.push(w + ': "' + k + '" is not a field'); });
      if(!SEX[p.sex]) bad.push(w + ': sex must be m, f or u');
      ['affected', 'carrier', 'deceased', 'proband'].forEach(function(k){ if(p[k] !== undefined && typeof p[k] !== 'boolean') bad.push(w + ': ' + k + ' must be true or false'); });
      if(p.affected && p.carrier) bad.push(w + ': a carrier is unaffected, so not both affected and carrier');
      if(p.label !== undefined && (typeof p.label !== 'string' || p.label.length > 9)) bad.push(w + ': label is a short text (9 characters at most)');
    });
    if(bad.length) return bad;
    P.people.forEach(function(p){
      var w = 'person ' + p.id;
      if(p.parents !== undefined){
        if(!Array.isArray(p.parents) || p.parents.length !== 2 || p.parents[0] === p.parents[1]) bad.push(w + ': parents is a list of two people');
        else {
          p.parents.forEach(function(q){ if(!B[q]) bad.push(w + ': unknown parent "' + q + '"'); });
          var s = p.parents.map(function(q){ return B[q] && B[q].sex; });
          if(s[0] && s[0] === s[1] && s[0] !== 'u') bad.push(w + ': parents must be one male and one female');
        }
      }
      (p.partners || []).forEach(function(q){ if(!B[q] || q === p.id) bad.push(w + ': unknown partner "' + q + '"'); });
    });
    if(bad.length) return bad;
    // No one is their own ancestor.
    P.people.some(function(p){
      var seen = {}, stack = (p.parents || []).slice();
      while(stack.length){ var q = stack.pop(); if(q === p.id){ bad.push('person ' + p.id + ' is their own ancestor'); return true; } if(!seen[q]){ seen[q] = 1; stack = stack.concat(B[q].parents || []); } }
      return false;
    });
    if(bad.length) return bad;
    if(P.people.filter(function(p){ return p.proband; }).length > 1) bad.push('only one proband');
    // One family: everyone reachable from the first person through parents, children and partners.
    var links = {}; function link(a, b){ (links[a] = links[a] || []).push(b); (links[b] = links[b] || []).push(a); }
    couplesOf(P).forEach(function(c){ link(c.a, c.b); c.kids.forEach(function(k){ link(c.a, k); }); });
    var got = {}, q = [P.people[0].id];
    while(q.length){ var x = q.pop(); if(got[x]) continue; got[x] = 1; q = q.concat(links[x] || []); }
    P.people.forEach(function(p){ if(!got[p.id]) bad.push('person ' + p.id + ' is not connected to the family'); });
    if(bad.length) return bad;
    var L = layout(P);
    if(L.rows.length < 2) bad.push('a pedigree needs at least two generations');
    if(L.rows.length > ROMAN.length) bad.push('at most ' + ROMAN.length + ' generations');
    if(L.rows.some(function(r){ return r.length > 14; })) bad.push('at most 14 people in a generation: draw a smaller family');
    L.people.forEach(function(p){ if(/^[IV]+-\d+$/.test(p.id) && p.id !== p.n) bad.push('person "' + p.id + '" is drawn as ' + p.n + ': reorder the people, or use a plain id'); });
    if(P.mode !== undefined) bad = bad.concat(fits(P));
    return bad;
  }

  /* Could this family happen under the stated inheritance? Each person starts with every genotype their symbol
     allows; genotypes no parent pair and no child can go with are struck out until nothing changes. */
  function fits(P){
    var MODES = { AR: 1, AD: 1, XR: 1, XD: 1, Y: 1, MT: 1 }, m = P.mode, B = byId(P);
    if(!MODES[m]) return ['mode must be one of ' + Object.keys(MODES).join(', ')];
    if(m !== 'AR' && m !== 'AD' && P.people.some(function(p){ return p.sex === 'u'; })) return ['mode ' + m + ' needs everyone\'s sex'];
    // Copies of the disease allele; a male has one X.
    function options(p){
      var male = p.sex === 'm', all = m === 'AR' || m === 'AD' ? [0, 1, 2] : m === 'XR' || m === 'XD' ? (male ? [0, 1] : [0, 1, 2]) : m === 'Y' ? (male ? [0, 1] : [0]) : [0, 1];
      return all.filter(function(g){
        var on = m === 'AR' ? g === 2 : m === 'XR' ? (male ? g === 1 : g === 2) : g > 0;
        return on === !!p.affected && (!p.carrier || g === 1);
      });
    }
    function gives(p, g){   // alleles a parent can pass on
      if(m === 'AR' || m === 'AD') return g === 0 ? [0] : g === 2 ? [1] : [0, 1];
      return p.sex === 'm' ? [g] : g === 0 ? [0] : g === 2 ? [1] : [0, 1];
    }
    function childOk(c, dad, gd, mom, gm, gc){
      if(m === 'Y') return c.sex === 'm' ? gc === gd : gc === 0;
      if(m === 'MT') return gc === gm;
      if((m === 'XR' || m === 'XD') && c.sex === 'm') return gives(mom, gm).indexOf(gc) > -1;
      return gives(dad, gd).some(function(x){ return gives(mom, gm).some(function(y){ return x + y === gc; }); });
    }
    var G = {}, out = [];
    P.people.forEach(function(p){ G[p.id] = options(p); });
    for(var changed = true; changed;){
      changed = false;
      P.people.forEach(function(c){
        if(!c.parents) return;
        var a = B[c.parents[0]], b = B[c.parents[1]], dad = a.sex === 'f' || b.sex === 'm' ? b : a, mom = dad === a ? b : a;
        var keep = { c: [], d: [], m: [] };
        G[c.id].forEach(function(gc){ G[dad.id].forEach(function(gd){ G[mom.id].forEach(function(gm){ if(childOk(c, dad, gd, mom, gm, gc)){ keep.c.push(gc); keep.d.push(gd); keep.m.push(gm); } }); }); });
        [[c.id, keep.c], [dad.id, keep.d], [mom.id, keep.m]].forEach(function(x){ var n = G[x[0]].filter(function(g){ return x[1].indexOf(g) > -1; }); if(n.length !== G[x[0]].length){ G[x[0]] = n; changed = true; } });
      });
    }
    P.people.forEach(function(p){ if(!G[p.id].length) out.push(p.id); });
    return out.length ? ['this family does not fit mode ' + m + ' (look at ' + out.slice(0, 3).join(', ') + ')'] : [];
  }

  /* --------------------------------------------------------------- layout */
  function layout(P){
    var B = byId(P), cs = couplesOf(P), gen = {}, i;
    P.people.forEach(function(p){ gen[p.id] = 0; });
    // A child is one row under its parents; partners share a row. Repeat until it settles.
    for(var pass = 0, moved = true; moved && pass < 60; pass++){
      moved = false;
      cs.forEach(function(c){
        var g = Math.max(gen[c.a], gen[c.b]);
        if(gen[c.a] !== g || gen[c.b] !== g){ gen[c.a] = gen[c.b] = g; moved = true; }
        c.kids.forEach(function(k){ if(gen[k] < g + 1){ gen[k] = g + 1; moved = true; } });
      });
    }
    var nRows = Math.max.apply(null, P.people.map(function(p){ return gen[p.id]; })) + 1, rows = [];
    for(i = 0; i < nRows; i++) rows.push([]);
    var partners = {}; cs.forEach(function(c){ (partners[c.a] = partners[c.a] || []).push(c.b); (partners[c.b] = partners[c.b] || []).push(c.a); });
    /* Each row in order: sibships in the order of their parents above, a joined partner beside the sibling: on the
       outer side for the first and last child, else on the right. Two blood members who marry are put end to end. */
    for(i = 0; i < nRows; i++){
      var here = P.people.filter(function(p){ return gen[p.id] === i; }), placed = {}, row = rows[i];
      var groups = [], gk = {};
      here.forEach(function(p){ if(!p.parents) return; var k = p.parents.slice().sort().join('|'); if(!gk[k]){ gk[k] = { kids: [], at: i ? Math.min(rows[i - 1].indexOf(p.parents[0]), rows[i - 1].indexOf(p.parents[1])) : 0 }; groups.push(gk[k]); } gk[k].kids.push(p.id); });
      groups.sort(function(a, b){ return a.at - b.at; });
      function groupOf(id){ for(var g = 0; g < groups.length; g++) if(groups[g].kids.indexOf(id) > -1) return g; return -1; }
      groups.forEach(function(g, gi){
        var first = [], mid = [], last = [];
        g.kids.forEach(function(id){
          var to = (partners[id] || []).map(groupOf).filter(function(x){ return x > -1 && x !== gi; })[0];
          (to === undefined ? mid : to < gi ? first : last).push(id);
        });
        g.kids = first.concat(mid, last);
      });
      function put(id){ if(!placed[id]){ placed[id] = 1; row.push(id); } }
      groups.forEach(function(g){
        g.kids.forEach(function(id, k){
          var joined = (partners[id] || []).filter(function(q){ return groupOf(q) < 0 && !placed[q]; });
          var left = joined.length > 1 || (joined.length === 1 && k === 0 && g.kids.length > 1) ? joined.slice(0, 1) : [];
          left.forEach(put); put(id);
          joined.slice(left.length).forEach(put);
        });
      });
      // Founders of this row: couples together, in the order written.
      here.forEach(function(p){ if(!placed[p.id]){ put(p.id); (partners[p.id] || []).forEach(function(q){ if(gen[q] === i) put(q); }); } });
    }
    // Across: pull children under their parents and parents over their children, keeping order and spacing.
    var x = {}, coupled = {}, sib = {};
    cs.forEach(function(c){ coupled[c.a + '|' + c.b] = coupled[c.b + '|' + c.a] = 1; });
    P.people.forEach(function(p){ sib[p.id] = p.parents ? p.parents.slice().sort().join('|') : ''; });
    function gaps(row){ return row.slice(1).map(function(id, k){ var a = row[k]; return coupled[a + '|' + id] ? COUPLE : GAP + (sib[a] !== sib[id] && sib[a] && sib[id] ? SIB : 0); }); }
    rows.forEach(function(row){ var at = 0, g = gaps(row); row.forEach(function(id, k){ x[id] = at; at += g[k] || 0; }); });
    /* The nearest positions to `want` that keep every gap (pool adjacent violators). */
    function settle(row, want){
      var g = gaps(row), off = 0, blocks = [];
      row.forEach(function(id, k){
        if(k) off += g[k - 1];
        blocks.push({ s: want[id] - off, n: 1, ids: [[id, off]] });
        while(blocks.length > 1 && blocks[blocks.length - 2].s / blocks[blocks.length - 2].n > blocks[blocks.length - 1].s / blocks[blocks.length - 1].n){
          var b = blocks.pop(), a = blocks[blocks.length - 1]; a.s += b.s; a.n += b.n; a.ids = a.ids.concat(b.ids);
        }
      });
      blocks.forEach(function(b){ b.ids.forEach(function(y){ x[y[0]] = b.s / b.n + y[1]; }); });
    }
    function mid(ids){ var v = ids.map(function(id){ return x[id]; }); return (Math.min.apply(null, v) + Math.max.apply(null, v)) / 2; }
    function wants(row){ var w = {}; row.forEach(function(id){ w[id] = x[id]; }); return w; }
    for(i = 0; i < 80; i++){
      for(var r = nRows - 2; r >= 0; r--){   // parents over their children
        var w = wants(rows[r]);
        cs.forEach(function(c){ if(gen[c.a] !== r || !c.kids.length) return; var d = mid(c.kids) - (x[c.a] + x[c.b]) / 2; w[c.a] = x[c.a] + d; w[c.b] = x[c.b] + d; });
        settle(rows[r], w);
      }
      for(r = 1; r < nRows; r++){            // sibships, with whoever joined them, under their parents
        var w2 = wants(rows[r]);
        cs.forEach(function(c){ if(!c.kids.length || gen[c.kids[0]] !== r) return; var d2 = (x[c.a] + x[c.b]) / 2 - mid(c.kids); c.kids.forEach(function(k){ w2[k] = x[k] + d2; (partners[k] || []).forEach(function(q){ if(!B[q].parents) w2[q] = x[q] + d2; }); }); });
        settle(rows[r], w2);
      }
    }
    var lo = Math.min.apply(null, P.people.map(function(p){ return x[p.id]; })), hi = Math.max.apply(null, P.people.map(function(p){ return x[p.id]; }));
    var labels = P.people.some(function(p){ return p.label; }), out = [];
    rows.forEach(function(row, g){ row.forEach(function(id, k){
      var p = B[id];
      out.push({ id: id, n: ROMAN[g] + '-' + (k + 1), gen: g, sex: p.sex, affected: !!p.affected, carrier: !!p.carrier, deceased: !!p.deceased, proband: !!p.proband, label: p.label || '', parents: p.parents || null, x: Math.round((x[id] - lo + LEFT + R + 14) * 10) / 10, y: TOP + g * ROW });
    }); });
    return { people: out, couples: cs, rows: rows, W: Math.ceil(hi - lo + LEFT + 2 * R + 34), H: TOP + (nRows - 1) * ROW + R + (labels ? 38 : 24) };
  }

  /* -------------------------------------------------------------- drawing */
  function symbol(p, dot){
    var s = '', on = p.affected ? 'dvp-ped-on' : 'dvp-ped-off', x = p.x, y = p.y, cl = ' class="' + on + '"';
    var d = R * 1.3, path = 'M' + x + ' ' + (y - d) + 'L' + (x + d) + ' ' + y + 'L' + x + ' ' + (y + d) + 'L' + (x - d) + ' ' + y + 'Z';
    s += p.sex === 'm' ? '<rect' + cl + ' x="' + (x - R) + '" y="' + (y - R) + '" width="' + 2 * R + '" height="' + 2 * R + '"/>' : p.sex === 'f' ? '<circle' + cl + ' cx="' + x + '" cy="' + y + '" r="' + R + '"/>' : '<path' + cl + ' d="' + path + '"/>';
    if(p.carrier) s += dot ? '<circle class="dvp-ped-mark" cx="' + x + '" cy="' + y + '" r="3.6"/>'
      : p.sex === 'm' ? '<rect class="dvp-ped-mark" x="' + x + '" y="' + (y - R) + '" width="' + R + '" height="' + 2 * R + '"/>'
      : p.sex === 'f' ? '<path class="dvp-ped-mark" d="M' + x + ' ' + (y - R) + 'A' + R + ' ' + R + ' 0 0 1 ' + x + ' ' + (y + R) + 'Z"/>'
      : '<path class="dvp-ped-mark" d="M' + x + ' ' + (y - d) + 'L' + (x + d) + ' ' + y + 'L' + x + ' ' + (y + d) + 'Z"/>';
    if(p.deceased) s += '<path class="dvp-ped-line" d="M' + (x - R - 5) + ' ' + (y + R + 5) + 'L' + (x + R + 5) + ' ' + (y - R - 5) + '"/>';
    if(p.proband) s += '<path class="dvp-ped-line" d="M' + (x - R - 17) + ' ' + (y + R + 15) + 'L' + (x - R - 3) + ' ' + (y + R + 2) + 'm-8 1l8 -1l-1 8"/>';
    return s;
  }
  function svg(P){
    var bad = check(P);
    if(bad.length) throw new Error('pedigree: ' + bad.join('; '));
    var L = layout(P), at = {}, s = '';
    L.people.forEach(function(p){ at[p.id] = p; });
    L.couples.forEach(function(c){
      var a = at[c.a], b = at[c.b], l = a.x < b.x ? a : b, r = l === a ? b : a, y = a.y, m = (l.x + r.x) / 2;
      // Partners who do not stand side by side (someone between them) are joined by a line under the row.
      var apart = Math.abs(L.rows[a.gen].indexOf(c.a) - L.rows[a.gen].indexOf(c.b)) > 1;
      if(apart){ s += '<path class="dvp-ped-line" d="M' + l.x + ' ' + (y - R) + 'V' + (y - R - 7) + 'H' + r.x + 'V' + (y - R) + '"/>'; y = y - R - 7; }
      else (c.related ? [-2.5, 2.5] : [0]).forEach(function(o){ s += '<path class="dvp-ped-line" d="M' + (l.x + R) + ' ' + (y + o) + 'H' + (r.x - R) + '"/>'; });
      if(!c.kids.length) return;
      var kids = c.kids.map(function(k){ return at[k]; }), ky = kids[0].y, bar = ky - R - 18, xs = kids.map(function(k){ return k.x; }).concat(m);
      s += '<path class="dvp-ped-line" d="M' + m + ' ' + (y + (c.related && !apart ? 2.5 : 0)) + 'V' + bar + 'M' + Math.min.apply(null, xs) + ' ' + bar + 'H' + Math.max.apply(null, xs) +
        kids.map(function(k){ return 'M' + k.x + ' ' + bar + 'V' + (k.y - (k.sex === 'u' ? R * 1.3 : R)); }).join('') + '"/>';
    });
    L.rows.forEach(function(row, g){ s += '<text class="dvp-ped-gen" x="8" y="' + (TOP + g * ROW + 5) + '">' + ROMAN[g] + '</text>'; });
    L.people.forEach(function(p){
      s += symbol(p, P.carrierMark === 'dot') + '<text class="dvp-ped-n" x="' + p.x + '" y="' + (p.y + R + 16) + '" text-anchor="middle">' + p.n + '</text>' +
        (p.label ? '<text class="dvp-ped-label" x="' + p.x + '" y="' + (p.y + R + 31) + '" text-anchor="middle">' + esc(p.label) + '</text>' : '');
    });
    var n = P.people.length, k = P.people.filter(function(p){ return p.affected; }).length;
    return '<svg class="dvp-ped-svg" viewBox="0 0 ' + L.W + ' ' + L.H + '" width="' + L.W + '" height="' + L.H + '" role="img" aria-label="' +
      esc('Pedigree for ' + P.trait + ': ' + L.rows.length + ' generations, ' + n + ' people, ' + k + ' affected. The same family in words follows the drawing.') + '" style="max-width:' + Math.round(L.W * 1.35) + 'px;min-width:' + Math.round(L.W * 0.86) + 'px">' + s + '</svg>';
  }

  function word(p){ return (SEX[p.sex] + ', ' + (p.affected ? 'affected' : p.carrier ? 'unaffected carrier' : 'unaffected') + (p.deceased ? ', deceased' : '') + (p.proband ? ', the proband' : '')) + (p.label ? ', labeled ' + p.label : ''); }
  function join(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function text(P){
    var L = layout(P), at = {}, out = [];
    L.people.forEach(function(p){ at[p.id] = p; });
    function order(c){ return at[c.a].gen * 100 + Math.min(+at[c.a].n.split('-')[1], +at[c.b].n.split('-')[1]); }
    L.rows.forEach(function(row, g){ out.push('Generation ' + ROMAN[g] + ': ' + row.map(function(id){ return at[id].n + ' (' + word(at[id]) + ')'; }).join('; ') + '.'); });
    L.couples.slice().sort(function(a, b){ return order(a) - order(b); }).forEach(function(c){
      var two = [at[c.a], at[c.b]].sort(function(p, q){ return p.x - q.x; }), k = c.kids.map(function(id){ return at[id]; }).sort(function(p, q){ return p.x - q.x; });
      out.push(two[0].n + ' and ' + two[1].n + (c.related ? ', who are related,' : '') + (k.length ? ' are the parents of ' + join(k.map(function(p){ return p.n; })) + '.' : ' are a couple with no children shown.'));
    });
    return out;
  }
  /* The key lists only the symbols this drawing uses. */
  function key(P){
    var has = function(f){ return P.people.some(f); }, dot = P.carrierMark === 'dot', items = [];
    function ic(p){ return '<svg viewBox="0 0 40 40" width="26" height="26" aria-hidden="true">' + symbol(Object.assign({ x: 20, y: 20 }, p), dot) + '</svg>'; }
    if(has(function(p){ return p.sex === 'm'; })) items.push([ic({ sex: 'm' }), 'Male']);
    if(has(function(p){ return p.sex === 'f'; })) items.push([ic({ sex: 'f' }), 'Female']);
    if(has(function(p){ return p.sex === 'u'; })) items.push([ic({ sex: 'u' }), 'Sex not given']);
    items.push([ic({ sex: has(function(p){ return p.affected && p.sex === 'f'; }) ? 'f' : 'm', affected: true }), 'Affected: ' + esc(P.trait)]);
    if(has(function(p){ return p.carrier; })) items.push([ic({ sex: 'f', carrier: true }), 'Carrier, unaffected']);
    if(has(function(p){ return p.deceased; })) items.push([ic({ sex: 'm', deceased: true }), 'Deceased']);
    if(has(function(p){ return p.proband; })) items.push(['<svg viewBox="0 0 40 40" width="26" height="26" aria-hidden="true"><path class="dvp-ped-line" d="M8 32L28 12m-10 1l10 -1l-1 10"/></svg>', 'Proband, the first person studied']);
    if(couplesOf(P).some(function(c){ return c.related; })) items.push(['<svg viewBox="0 0 40 40" width="26" height="26" aria-hidden="true"><path class="dvp-ped-line" d="M4 17H36M4 23H36"/></svg>', 'Parents who are related']);
    return '<ul class="dvp-ped-key" aria-label="Key">' + items.map(function(x){ return '<li>' + x[0] + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>';
  }
  function html(P){
    return '<div class="dvp-ped"><div class="dvp-ped-scroll" tabindex="0" role="region" aria-label="' + esc('Pedigree for ' + P.trait) + '">' + svg(P) + '</div>' + key(P) +
      '<details class="dvp-ped-text"><summary>The family in words</summary><ul>' + text(P).map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details></div>';
  }

  root.DvpPedigree = { check: check, layout: layout, text: text, svg: svg, html: html };
})(typeof window !== 'undefined' ? window : globalThis);
