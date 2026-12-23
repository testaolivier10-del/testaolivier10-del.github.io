/* Reagent Roadmap — functional groups as places on a map, reagents as the roads between them.

   Tools v2 (docs/tools-v2-standard.md, brief: docs/tools-v2-ochem-reagent-roadmap-brief.md). The picture is in
   reagent-roadmap-explore.js; this file holds the graph engine, the drawing helpers, the practice pools and the
   page.

   THE GRAPH
   ---------
   Every functional-group interconversion the course teaches is an edge of the graph in reagent-roadmap-data.js:
   the groups are the nodes, the reactions the edges. Nothing here decides chemistry; the data file is the one
   place a reaction can be wrong, and scripts/test/tool-content.test.mjs holds it to things that do not come from
   it (the oxidation ladder, the curriculum, one right answer per question).

   ROUTES
   ------
   routes(from, to, opts) walks the graph breadth first and returns every shortest chain, after refining the
   substitution patterns a real substrate would have to carry: a route that goes through an alkene forgets what
   the alkene looked like, and that is how a naive roadmap produces nonsense (tert-butyl alcohol dehydrates to an
   alkene, alkenes make alkynes, so tert-butyl alcohol makes an alkyne — it does not, because the alkene it gives
   has no H on one of its carbons). `skeleton: true`, the default everywhere a student is asked for a route, also
   bars the steps that make or break a C–C bond: "make butanoic acid from butan-1-ol" is one question and
   "with a Grignard and CO₂" gives you an acid one carbon longer, which is a different one.

   REAL MOLECULES
   --------------
   A road joins two groups, but a student learns a reaction on a molecule. The Synthesis Trainer's families
   (synthesis-data.js) say which molecule each group is on one carbon skeleton, so Explore and Test yourself draw
   "butan-2-ol + PCC → butanone", with the regiochemistry the patterns demand.

   The engine is exposed as window.OchemRoadmapEngine, the puzzle as window.OchemRoadmapPuzzle and the practice
   pools as window.OchemRoadmapPools, so the tests can hold all three to known chemistry without a browser. */
(function(){
  var D = window.OchemRoadmap;
  if(!D) return;

  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var D = window.OchemRoadmap;
  if(!D) return;

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c];
    });
  }

  /* ======================================================================
     The engine
     ====================================================================== */

  function patternsOf(nodeId){
    var n = D.node(nodeId);
    if(!n || !n.patterns) return ['*'];
    return Object.keys(D.PATTERNS[n.patterns].set);
  }

  function union(a, b){
    var out = a.slice();
    b.forEach(function(x){ if(out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function inter(a, b){ return a.filter(function(x){ return b.indexOf(x) >= 0; }); }

  /* What an edge can produce, given the patterns its start might have. */
  function through(e, inSet){
    var ok = e.needs ? inter(inSet, e.needs) : inSet.slice();
    if(!ok.length) return [];
    if(e.map){
      var o = [];
      ok.forEach(function(p){ o = union(o, e.map[p] || []); });
      return o;
    }
    // `keep`: the pattern walks through unchanged (an aldehyde oxidized to
    // an acid is still ArC(=O)– if it started as one).
    if(e.keep) return inter(ok, patternsOf(e.to));
    return e.gives ? e.gives.slice() : patternsOf(e.to);
  }

  var OUT = {}, IN = {};
  D.NODES.forEach(function(n){ OUT[n.id] = []; IN[n.id] = []; });
  D.EDGES.forEach(function(e){ OUT[e.from].push(e); IN[e.to].push(e); });

  function allowed(e, opts, target){
    if(e.from === e.to) return false;
    // ccOk / edgeOk: a caller's own rules (the Synthesis Trainer allows the
    // one C–C step a problem is built on, and bans a step a problem's
    // substrate cannot do).
    if(opts.skeleton && e.cc && !(opts.ccOk && opts.ccOk(e))) return false;
    if(opts.edgeOk && !opts.edgeOk(e, target)) return false;
    // A step that fastens a second molecule on can only end a route: after
    // it, "the product" is two things and the next step would not say which.
    if(e.final && e.to !== target) return false;
    return true;
  }

  /* Hops from each node to the target, ignoring patterns — a lower bound
     that lets the search skip everything that cannot arrive in time. */
  function distancesTo(target, opts){
    var dist = {}; dist[target] = 0;
    var queue = [target];
    while(queue.length){
      var v = queue.shift();
      IN[v].forEach(function(e){
        if(!allowed(e, opts, target)) return;
        if(dist[e.from] === undefined){ dist[e.from] = dist[v] + 1; queue.push(e.from); }
      });
    }
    return dist;
  }

  /* Every simple path of exactly `len` hops from `from` to `to` whose
     patterns can be satisfied, capped so a well-connected pair cannot
     produce a wall of near-identical routes. */
  function pathsOfLength(from, to, len, opts, dist, cap){
    var found = [];
    var seen = {}; seen[from] = true;
    function go(node, set, nodes){
      if(found.length >= cap) return;
      if(node === to){ if(nodes.length - 1 === len && (!opts.end || inter(set, opts.end).length)) found.push(nodes.slice()); return; }
      if(nodes.length - 1 >= len) return;
      var byNext = {};
      OUT[node].forEach(function(e){
        if(!allowed(e, opts, to)) return;
        (byNext[e.to] = byNext[e.to] || []).push(e);
      });
      Object.keys(byNext).forEach(function(v){
        if(seen[v]) return;
        if(dist[v] === undefined || nodes.length + dist[v] > len) return;
        var next = [];
        byNext[v].forEach(function(e){ next = union(next, through(e, set)); });
        if(!next.length) return;
        seen[v] = true; nodes.push(v);
        go(v, next, nodes);
        nodes.pop(); seen[v] = false;
      });
    }
    go(from, opts.set || patternsOf(from), [from]);
    return found;
  }

  /* Turns a path of groups into a route: at each hop, the reactions that
     actually work given what came before AND what has to come after, and at
     each patterned group, which patterns the route relies on. A reaction that
     reaches the right group but in a form the next step cannot use is left
     out rather than offered as an alternative that dead-ends. */
  function refine(nodes, opts){
    var k = nodes.length - 1, target = nodes[k];
    var cand = [], R = [opts.set || patternsOf(nodes[0])];
    for(var i = 0; i < k; i++){
      cand[i] = OUT[nodes[i]].filter(function(e){ return e.to === nodes[i + 1] && allowed(e, opts, target); });
      var nx = [];
      cand[i].forEach(function(e){ nx = union(nx, through(e, R[i])); });
      R[i + 1] = nx;
    }
    // opts.end: the patterns the route has to arrive with (a target that is a
    // particular alkene, say). Used by the Synthesis Trainer.
    var N = []; N[k] = opts.end ? inter(R[k], opts.end) : R[k];
    for(i = k - 1; i >= 0; i--){
      N[i] = R[i].filter(function(p){
        return cand[i].some(function(e){ return inter(through(e, [p]), N[i + 1]).length > 0; });
      });
    }
    var F = [inter(R[0], N[0])], hops = [];
    for(i = 0; i < k; i++){
      var ok = cand[i].filter(function(e){ return inter(through(e, F[i]), N[i + 1]).length > 0; });
      if(!ok.length) return null;
      var nxt = [];
      ok.forEach(function(e){ nxt = union(nxt, inter(through(e, F[i]), N[i + 1])); });
      F[i + 1] = nxt;
      hops.push(ok);
    }
    return { nodes: nodes, hops: hops, states: F };
  }

  /* The shortest routes, and the ones a single step longer — those are often
     the ones worth knowing (the anti diol is one step longer than the syn). */
  function routes(from, to, opts){
    opts = opts || {};
    /* opts: skeleton (refuse C–C steps), set (the patterns the start can
       have; default all), end (the patterns the end must have; default any). */
    var res = { shortest: [], longer: [], length: 0 };
    if(!from || !to || from === to) return res;
    var dist = distancesTo(to, opts);
    if(dist[from] === undefined) return res;
    var MAX = 7;
    for(var len = dist[from]; len <= MAX; len++){
      var ps = pathsOfLength(from, to, len, opts, dist, 40).map(function(p){ return refine(p, opts); }).filter(Boolean);
      if(ps.length){
        res.length = len;
        res.shortest = rank(ps);
        if(len + 1 <= MAX){
          res.longer = rank(pathsOfLength(from, to, len + 1, opts, dist, 40)
            .map(function(p){ return refine(p, opts); }).filter(Boolean));
        }
        return res;
      }
    }
    return res;
  }

  /* Fewer carbon-changing steps first, then fewer steps that need a special
     substrate, then the order the data lists things in (stable). */
  function rank(list){
    function cost(r){
      var c = 0;
      r.hops.forEach(function(h){
        if(h.every(function(e){ return e.cc; })) c += 10;
        if(h.every(function(e){ return e.needs || e.sub; })) c += 1;
      });
      return c;
    }
    return list.map(function(r, i){ return { r: r, c: cost(r), i: i }; })
      .sort(function(a, b){ return a.c - b.c || a.i - b.i; })
      .map(function(x){ return x.r; });
  }

  function edgesForReagent(key){
    return D.EDGES.filter(function(e){ return e.keys.indexOf(key) >= 0; });
  }

  /* Search that forgives how people type formulas: "nabh4" finds NaBH₄,
     "h2cro4" finds Jones, "na/nh3" finds the dissolving-metal entry. */
  var SUB = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','⁺':'+','⁻':'-','′':'\'' };
  function norm(s){
    return String(s).replace(/[₀-₉⁺⁻′]/g, function(c){ return SUB[c]; })
      .toLowerCase().replace(/[\s·\-–—\/(),.]/g, '');
  }
  function searchReagents(q){
    var n = norm(q || '');
    if(!n) return D.REAGENTS.slice();
    return D.REAGENTS.filter(function(r){
      return [r.name, r.full, r.id].concat(r.aka || []).some(function(s){ return norm(s).indexOf(n) >= 0; });
    });
  }

  window.OchemRoadmapEngine = {
    routes: routes, through: through, patternsOf: patternsOf, allowed: allowed,
    edgesFrom: function(id){ return OUT[id] ? OUT[id].slice() : []; },
    edgesInto: function(id){ return IN[id] ? IN[id].slice() : []; },
    edgesForReagent: edgesForReagent, searchReagents: searchReagents, norm: norm
  };

  /* ======================================================================
     Drawing helpers (shared by the map, the reaction cards and the drills)
     ====================================================================== */

  var root = document.getElementById('rrRoot');
  if(!root) return;

  /* Short names for the cards and the cause line: 1 to 3 words, naming exactly what is drawn. */
  var GN = { acid: 'Carboxylic acid', 'acid-chloride': 'Acid chloride', diol: '1,2-diol', 'alcohol-1': '1° alcohol',
    'alcohol-2': '2° alcohol', 'alcohol-3': '3° alcohol', 'halide-1': '1° halide', 'halide-2': '2° halide',
    'halide-3': '3° halide', arene: 'Benzene ring', diazonium: 'Aryl diazonium' };

  function nodeName(id){ var n = D.node(id); return n ? n.name : id; }

  function rxHtml(e){
    if(e.rx.length === 1) return esc(e.rx[0]);
    return e.rx.map(function(s, i){ return '<span class="rr-rx__n">' + (i + 1) + '.</span> ' + esc(s); }).join(' ');
  }
  function rxText(e){
    return e.rx.length === 1 ? e.rx[0] : e.rx.map(function(s, i){ return (i + 1) + '. ' + s; }).join('  ');
  }

  var KIND = {
    up:     { cls: 'up',     text: '↑ oxidation' },
    down:   { cls: 'down',   text: '↓ reduction' },
    across: { cls: 'across', text: '→ no redox' },
    join:   { cls: 'join',   text: '+ joins a second molecule' },
    ring:   { cls: 'across', text: 'on the ring' },
    cc:     null
  };
  function tags(e){
    var out = '';
    var k = KIND[e.kind];
    if(k) out += '<span class="rr-tag rr-tag--' + k.cls + '">' + k.text + '</span>';
    if(e.cc) out += '<span class="rr-tag rr-tag--cc">C–C: ' + esc(e.cc) + '</span>';
    return out;
  }

  function topicLink(id){
    var C = window.OchemCurriculum;
    var t = C && C.findTopic ? C.findTopic(id) : null;
    var title = t ? t.title : id;
    return '<a class="rr-learn" href="../notes/' + esc(id) + '.html">Read: ' + esc(title) + ' &rarr;</a>';
  }

  function example(e){
    if(!e.ex) return '';
    return '<div class="rr-ex"><span class="rr-ex__k">e.g.</span> ' +
      '<span class="rr-ex__f">' + esc(e.ex[0]) + '</span>' +
      ' <span class="rr-ex__arrow">' + (e.with ? '<small>' + esc(e.with) + '</small>' : '') + '&rarr;</span> ' +
      '<span class="rr-ex__f">' + esc(e.ex[1]) + '</span></div>';
  }

  function notes(e){
    var rows = [];
    if(e.sub) rows.push(['Needs', e.sub]);
    if(e.regio) rows.push(['Where', e.regio]);
    if(e.stereo) rows.push(['Stereo', e.stereo]);
    if(e.note) rows.push(['Note', e.note]);
    if(e.final) rows.push(['Mind', 'Your molecule becomes one half of the product; the other half comes from the reagent.']);
    if(!rows.length) return '';
    return '<dl class="rr-notes">' + rows.map(function(r){
      return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('') + '</dl>';
  }
  var SD = window.OchemSynthesisData || null;
  function baseId(id){ return String(id).split('.')[0]; }
  function inListE(list, e){ return !!list && (list.indexOf(e.id) >= 0 || list.indexOf(baseId(e.id)) >= 0); }
  function famLookup(fam, g, set, e, prevSet){
    for(var i = 0; i < fam.mols.length; i++){
      var m = fam.mols[i];
      if(m.g !== g) continue;
      if(m.via && !(e && inListE(m.via, e))) continue;
      if(m.after && !(prevSet && inter(prevSet, m.after).length)) continue;
      if(m.p && set.indexOf(m.p) < 0 && set.indexOf('*') < 0) continue;
      return m;
    }
    return null;
  }
  function molWalk(r){
    if(!SD || !r || r.hops.some(function(alts){ return alts[0].cc; })) return null;
    var fams = Object.keys(SD.FAMILIES).map(function(k){ return SD.FAMILIES[k]; }), found = null;
    fams.forEach(function(fam){
      if(found && found.drawn) return;
      var set = patternsOf(r.nodes[0]), m0 = famLookup(fam, r.nodes[0], set, null, null);
      if(!m0) return;
      if(m0.p) set = [m0.p];
      var mols = [m0], used = [];
      for(var i = 0; i < r.hops.length; i++){
        var hop = null;
        for(var j = 0; j < r.hops[i].length && !hop; j++){
          var e = r.hops[i][j];
          if(fam.ban && (fam.ban[baseId(e.id)] || fam.ban[e.id])) continue;
          var out = through(e, set);
          if(!out.length) continue;
          var m = famLookup(fam, e.to, out, e, set);
          if(m) hop = { e: e, m: m, set: m.p && out.indexOf(m.p) >= 0 ? [m.p] : out };
        }
        if(!hop) return;
        mols.push(hop.m); used.push(hop.e); set = hop.set;
      }
      var walk = { fam: fam, mols: mols, edges: used, drawn: mols.every(function(x){ return !!x.f; }) };
      if(!found || (walk.drawn && !found.drawn)) found = walk;
    });
    return found;
  }
  var SUBD = '₀₁₂₃₄₅₆₇₈₉', molCache = {};
  /* A structure as the Synthesis Trainer draws one: labels carry their
     hydrogens, the skeleton spread so bonds between labels read, cropped. */
  function molSvg(f, label, relabel){
    var B = window.OchemBuilder, Ch = window.OchemChem, MolR = window.OchemMolecules;
    if(!f || !B || !Ch || !MolR) return '';
    var key = JSON.stringify(f) + JSON.stringify(relabel || 0);
    if(molCache[key] === undefined){
      var mol = null;
      try{
        var r = typeof f === 'string' ? B.parse(f) : B.parseRing(f);
        if(r && r.st){
          B.centre(r.st);
          var st = r.st;
          mol = Ch.toMolecule(st);
          Object.keys(st.atoms).forEach(function(k){
            var a = st.atoms[k], m = mol.atoms[k];
            if(!a.el || a.group) return;
            var h = a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0);
            m.label = a.el + (h > 0 ? 'H' + (h > 1 ? SUBD[h] : '') : '');
            if(relabel && relabel[k]){ m.label = relabel[k]; m.lp = 0; }
            m.r = Math.max(m.r || 14, m.label.length > 2 ? 17 : 15);
          });
          Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k]; t.x = 160 + (t.x - 160) * 1.45; t.y = 85 + (t.y - 85) * 1.45; });
          var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
          Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k], pd = t.r + (t.lp ? 11 : 5);
            x0 = Math.min(x0, t.x - pd); x1 = Math.max(x1, t.x + pd); y0 = Math.min(y0, t.y - pd); y1 = Math.max(y1, t.y + pd); });
          var w = Math.max(110, x1 - x0), hg = Math.max(80, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          mol.viewBox = Math.round(cx - w / 2) + ' ' + Math.round(cy - hg / 2) + ' ' + Math.round(w) + ' ' + Math.round(hg);
        }
      }catch(err){ mol = null; }
      molCache[key] = mol;
    }
    return molCache[key] ? MolR.svg(molCache[key], { caption: '', label: label }) : '';
  }
  /* Each group as a structure fragment: a small real molecule with the
     carbons that stand for "the rest" relabelled R (and the halogen X). */
  var FRAG = {
    acid: { f: 'CH3C(=O)OH', r: { a1: 'R' } },
    'acid-chloride': { f: 'CH3C(=O)Cl', r: { a1: 'R' } },
    ester: { f: 'CH3C(=O)OCH3', r: { a1: 'R', a5: 'R′' } },
    amide: { f: 'CH3C(=O)NH2', r: { a1: 'R' } },
    nitrile: { f: 'CH3C#N', r: { a1: 'R' } },
    aldehyde: { f: 'CH3CHO', r: { a1: 'R' } },
    ketone: { f: 'CH3C(=O)CH3', r: { a1: 'R', a4: 'R′' } },
    alkyne: { f: 'CH3C#CCH3', r: { a1: 'R', a4: 'R′' } },
    diol: { f: 'CH3CH(OH)CH2OH', r: { a1: 'R' } },
    'alcohol-1': { f: 'CH3CH2OH', r: { a1: 'R' } },
    'alcohol-2': { f: 'CH3CH(OH)CH3', r: { a1: 'R', a4: 'R′' } },
    'alcohol-3': { f: '(CH3)3COH', r: { a2: 'R', a3: 'R′', a4: 'R″' } },
    ether: { f: 'CH3OCH3', r: { a1: 'R', a3: 'R′' } },
    'halide-1': { f: 'CH3CH2Br', r: { a1: 'R', a3: 'X' } },
    'halide-2': { f: 'CH3CH(Br)CH3', r: { a1: 'R', a3: 'X', a4: 'R′' } },
    'halide-3': { f: '(CH3)3CBr', r: { a2: 'R', a3: 'R′', a4: 'R″', a5: 'X' } },
    amine: { f: 'CH3NH2', r: { a1: 'R' } },
    alkene: { f: 'CH3CH=CHCH3', r: { a1: 'R', a4: 'R′' } },
    alkane: { f: 'CH3CH3', r: { a1: 'R' } },
    arene: { f: { n: 6, aromatic: true } },
    alkylbenzene: { f: { n: 6, aromatic: true, subs: { 0: 'CH3' } }, r: { a7: 'R' } },
    'aryl-ketone': { f: { n: 6, aromatic: true, subs: { 0: 'COCH3' } } },
    nitroarene: { f: { n: 6, aromatic: true, subs: { 0: 'NO2' } } },
    phenol: { f: { n: 6, aromatic: true, subs: { 0: 'OH' } } },
    'aryl-halide': { f: { n: 6, aromatic: true, subs: { 0: 'Br' } }, r: { a7: 'X' } },
    aniline: { f: { n: 6, aromatic: true, subs: { 0: 'NH2' } } }
  };
  function fragSvg(id, label){ var g = FRAG[id]; return g ? molSvg(g.f, label || nodeName(id), g.r) : ''; }
  // The reagents of a step, short enough to ride an arrow ("PCC", "BH₃, H₂O₂").
  function edgeTag(e){
    var names = (e.keys || []).map(function(k){ var r = D.reagent(k); return r ? r.name : ''; }).filter(Boolean);
    var t = names.length ? names.join(', ') : (e.rx[0] || '');
    return t.length > 16 ? t.slice(0, 15) + '…' : t;
  }

  /* ======================================================================
     Real molecules on a road
     ======================================================================

     A road joins two GROUPS, but a student learns a reaction on a MOLECULE.
     The Synthesis Trainer's families (synthesis-data.js) say which molecule
     each group is on one carbon skeleton, so the picture can draw
     "butan-2-ol + PCC → butanone" instead of "2° alcohol → ketone". The
     family is chosen once, from the group the road leaves, and the product is
     looked up in the SAME family: that is what makes the regiochemistry
     honest (but-2-ene is hydroborated to butan-2-ol, never butan-1-ol). */
  var FAM_ORDER = ['C4', 'C3', 'iC4', 'cyc', 'PhEt', 'benz', 'benzCOOH', 'PhPr', 'C5yne', 'C6yne'];
  function famList(){
    if(!SD) return [];
    return FAM_ORDER.map(function(k){ return SD.FAMILIES[k]; }).filter(Boolean)
      .concat(Object.keys(SD.FAMILIES).map(function(k){ return SD.FAMILIES[k]; }).filter(function(f){ return FAM_ORDER.indexOf(f.id) < 0; }));
  }
  function generic(g){ var n = D.node(g); return { g: g, name: lc(n ? n.name : g), text: n ? n.short : '', generic: true }; }
  /* The family to draw a road from: the first that has a real, drawable molecule at the start group (a ring
     group only ever matches a ring family, so the order is safe). */
  function pickFam(g, set){
    var fams = famList();
    for(var i = 0; i < fams.length; i++){
      var m = famLookup(fams[i], g, set, null, null);
      if(m && m.f && !/^an? /.test(m.name)) return { fam: fams[i], m: m };
    }
    for(var j = 0; j < fams.length; j++){
      var m2 = famLookup(fams[j], g, set, null, null);
      if(m2) return { fam: fams[j], m: m2 };
    }
    return { fam: null, m: generic(g) };
  }
  function inFam(fam, g, set, e, prevSet){
    var m = fam ? famLookup(fam, g, set, e, prevSet) : null;
    return m || generic(g);
  }
  function banned(fam, e){ return !!(fam && fam.ban && (fam.ban[baseId(e.id)] || fam.ban[e.id])); }

  /* The regio and stereo line of a reaction, and the few words of it that fit the cause line. */
  function whyText(e){
    return [e.regio, e.stereo, e.sub, e.note].filter(Boolean)[0] || '';
  }
  function shortWhy(e){
    var t = e.regio || e.stereo || '';
    if(!t) return '';
    var head = String(t).split(/[:.;]/)[0].trim();
    if(!head) return '';
    if(head.length > 26) head = head.slice(0, 25).replace(/[,\s]+$/, '') + '…';
    return head;
  }
  var fragCache = {};
  function fragHtml(id){
    if(fragCache[id] === undefined) fragCache[id] = fragSvg(id, (GN[id] || nodeName(id)) + ', ' + (D.node(id) ? D.node(id).short : ''));
    return fragCache[id];
  }
  function molHtml(m){
    if(!m) return '';
    return m.f ? molSvg(m.f, m.name) : '';
  }

  /* ======================================================================
     Practice pools (docs/tools-v2-ochem-reagent-roadmap-brief.md, "Depth")
     ======================================================================

     Every Test yourself part draws from a pool built from the graph itself,
     so practice does not run out and nothing is written twice. Each pool is a
     list of SPECS; a question is built from a spec only when it is asked for.
     The pools are exposed on window.OchemRoadmapPools so the tests can count
     them and play every one of them in node. */

  /* 1. Plan a route: every pair of groups a 2 to 5 step route joins, keeping the carbon skeleton. */
  var planPool = null;
  function plans(){
    if(planPool) return planPool;
    planPool = [];
    D.NODES.forEach(function(a){
      D.NODES.forEach(function(b){
        if(a.id === b.id) return;
        var r = routes(a.id, b.id, { skeleton: true });
        if(!r.shortest.length) return;
        if(r.length < 2 || r.length > 5) return;
        planPool.push({ from: a.id, to: b.id, len: r.length });
      });
    });
    return planPool;
  }

  /* 2 to 4. One step on a real molecule: for every family molecule, every road out of it that the molecule's
     own substitution pattern allows, with the product the same family gives. */
  var stepPool = null;
  function stepItems(){
    if(stepPool) return stepPool;
    stepPool = [];
    famList().forEach(function(fam){
      fam.mols.forEach(function(m, mi){
        if(m.via || m.after || !m.f || /^an? /.test(m.name)) return;
        var set = m.p ? [m.p] : patternsOf(m.g);
        var outs = edgesFromSafe(m.g).filter(function(e){
          return allowed(e, { skeleton: true }) && through(e, set).length > 0 && !e.final && !banned(fam, e);
        });
        var made = outs.map(function(e){
          var ns = through(e, set), p = inFam(fam, e.to, ns, e, set);
          return { e: e, set: ns, prod: p };
        }).filter(function(x){ return x.prod && !x.prod.generic && x.prod.name && !/^an? /.test(x.prod.name); });
        if(made.length < 2) return;
        made.forEach(function(x, i){
          stepPool.push({ fam: fam.id, mi: mi, ei: x.e.id, prod: x.prod.name, all: made.length });
        });
      });
    });
    return stepPool;
  }
  function edgesFromSafe(id){ return OUT[id] ? OUT[id].slice() : []; }
  /* A spec made whole: the molecule, the reaction, the product, and every other reaction of that molecule
     with the product it would really give (what a wrong pick is told). */
  function stepOf(spec){
    var fam = SD && SD.FAMILIES[spec.fam];
    if(!fam) return null;
    var m = fam.mols[spec.mi], e = D.edge(spec.ei);
    if(!m || !e) return null;
    var set = m.p ? [m.p] : patternsOf(m.g);
    var others = edgesFromSafe(m.g).filter(function(d){
      return d !== e && allowed(d, { skeleton: true }) && through(d, set).length > 0 && !d.final && !banned(fam, d);
    }).map(function(d){
      var ns = through(d, set);
      return { e: d, prod: inFam(fam, d.to, ns, d, set) };
    }).filter(function(x){ return !x.prod.generic && !/^an? /.test(x.prod.name); });
    var ns = through(e, set);
    return { fam: fam, mol: m, e: e, set: set, prod: inFam(fam, e.to, ns, e, set), others: others,
      id: spec.fam + ':' + spec.mi + ':' + spec.ei };
  }
  function sameRx(a, b){ return a.keys.some(function(k){ return b.keys.indexOf(k) >= 0; }) || rxText(a) === rxText(b); }

  /* Which distractors to keep, out of the ones that are fair. A student must never be able to spot the answer
     by its shape, so of the sets the chemistry allows this takes one where the right answer is NOT the only
     longest and NOT the only shortest option. (Both sides of a regio call are usually the same length —
     butan-1-ol against butan-2-ol — so this mostly matters where two groups are named very differently.) */
  function balanced(rightLen, cands, lenOf, want){
    var tryN = [];
    for(var n = Math.min(want, cands.length); n >= 2; n--) tryN.push(n);
    for(var t = 0; t < tryN.length; t++){
      var got = pickN(rightLen, cands, lenOf, tryN[t]);
      if(got.score === 0) return got.set;
      if(t === 0) var first = got;
    }
    return first ? first.set : cands.slice(0, want);
  }
  function pickN(rightLen, cands, lenOf, want){
    var best = null;
    function score(set){
      var lens = set.map(lenOf).concat([rightLen]);
      var mx = Math.max.apply(null, lens), mn = Math.min.apply(null, lens);
      var only = (rightLen === mx && lens.filter(function(l){ return l === mx; }).length === 1 ? 1 : 0) +
                 (rightLen === mn && lens.filter(function(l){ return l === mn; }).length === 1 ? 1 : 0);
      return only;
    }
    // every choice of `want` out of the first eight candidates (cheap, and the order of candidates is the
    // chemistry's own order, so the first good set is the most natural one)
    var pool = cands.slice(0, 8), idx = [];
    (function walk(start, picked){
      if(best === 0) return;
      if(picked.length === want){ var sc = score(picked); if(best === null || sc < best){ best = sc; idx = picked.slice(); } return; }
      for(var i = start; i < pool.length; i++){ picked.push(pool[i]); walk(i + 1, picked); picked.pop(); }
    })(0, []);
    return { set: idx.length ? idx : cands.slice(0, want), score: best === null ? 2 : best };
  }
  /* True when the key is the only longest or the only shortest option. Where the chemistry leaves no balanced
     set, two in three of those questions are left out of the pool: enough that the length of an answer is no
     help (well under the one in two a random key would hit), and not so few that "never the long one" becomes
     a cue of its own. Which two in three is decided by the question's own id, so a pool is the same every time. */
  function hash(s){ var h = 0; for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }
  function keyStandsOut(rightLen, set, lenOf){
    var lens = set.map(lenOf).concat([rightLen]);
    var mx = Math.max.apply(null, lens), mn = Math.min.apply(null, lens);
    return (rightLen === mx && lens.filter(function(l){ return l === mx; }).length === 1) ||
           (rightLen === mn && lens.filter(function(l){ return l === mn; }).length === 1);
  }

  /* "Name the reagent": the molecule and the product are given, the reagent is the answer. A wrong option
     only counts as wrong when nothing it shares a reagent with makes the same product. */
  function askRx(spec){
    var S0 = stepOf(spec);
    if(!S0) return null;
    var wrong = S0.others.filter(function(x){ return x.prod.name !== S0.prod.name && !sameRx(x.e, S0.e); });
    var seen = {}, cands = [];
    wrong.forEach(function(x){
      var k = rxText(x.e);
      if(seen[k] || cands.some(function(y){ return sameRx(y.e, x.e); })) return;
      seen[k] = 1; cands.push(x);
    });
    if(cands.length < 2) return null;
    var lenRx = function(x){ return rxText(x.e).length; };
    var pick = balanced(rxText(S0.e).length, cands, lenRx, Math.min(3, cands.length));
    if(keyStandsOut(rxText(S0.e).length, pick, lenRx) && hash('rx' + S0.id) % 3 !== 0) return null;
    return { kind: 'rx', id: 'rx:' + S0.id, topic: S0.e.topic, step: S0,
      options: [{ id: S0.e.id, text: rxText(S0.e), html: rxHtml(S0.e), right: true }].concat(pick.map(function(x){
        return { id: x.e.id, text: rxText(x.e), html: rxHtml(x.e), right: false, gives: x.prod.name, why: x.e.name };
      })) };
  }
  /* "Name the product": the molecule and the reagent are given. The reagent has to mean one thing on this
     molecule, or the question would have two right answers. */
  function askProd(spec){
    var S0 = stepOf(spec);
    if(!S0) return null;
    if(S0.others.some(function(x){ return sameRx(x.e, S0.e) && x.prod.name !== S0.prod.name; })) return null;
    var seen = {}; seen[S0.prod.name] = 1;
    var cands = [];
    S0.others.forEach(function(x){
      if(seen[x.prod.name] || sameRx(x.e, S0.e)) return;
      seen[x.prod.name] = 1; cands.push(x);
    });
    if(cands.length < 2) return null;
    var lenP = function(x){ return x.prod.name.length; };
    var pick = balanced(S0.prod.name.length, cands, lenP, Math.min(3, cands.length));
    if(keyStandsOut(S0.prod.name.length, pick, lenP) && hash('pr' + S0.id) % 3 !== 0) return null;
    return { kind: 'prod', id: 'pr:' + S0.id, topic: S0.e.topic, step: S0,
      options: [{ id: 'right', mol: S0.prod, text: S0.prod.name, right: true }].concat(pick.map(function(x){
        return { id: x.e.id, mol: x.prod, text: x.prod.name, right: false, from: rxText(x.e), why: x.e.name };
      })) };
  }
  /* "Which way does it go?": the regiochemistry and stereochemistry call. The reagent is given and so is a
     rival reagent that reaches the SAME group with a DIFFERENT molecule (Markovnikov against
     anti-Markovnikov, syn against anti, cis against trans, Zaitsev against Hofmann). */
  function askWay(spec){
    var S0 = stepOf(spec);
    if(!S0) return null;
    /* A rival is another reagent on the SAME molecule that lands at the same oxidation level with a different
       molecule: that is exactly what a regio or stereo call is. In this graph the two sides of Markovnikov are
       two different groups (a 2° halide against a 1° halide, a ketone against an aldehyde, butan-2-ol against
       butan-1-ol), and the two sides of syn against anti, or cis against trans, are one group with two
       molecules — so the test is the band, not the node. */
    var band = D.node(S0.e.to) ? D.node(S0.e.to).band : null;
    var rivals = S0.others.filter(function(x){
      var n = D.node(x.e.to);
      return n && n.band === band && x.prod.name !== S0.prod.name && !sameRx(x.e, S0.e) &&
        (x.e.regio || x.e.stereo || x.e.spec || S0.e.regio || S0.e.stereo || S0.e.spec);
    });
    if(!rivals.length) return null;
    // the regio or stereo partner first (the reaction whose own note says where it goes), then the rest
    rivals.sort(function(a, b){ return (b.e.regio || b.e.stereo ? 1 : 0) - (a.e.regio || a.e.stereo ? 1 : 0); });
    var seen = {}; seen[S0.prod.name] = 1;
    var pick = [];
    rivals.forEach(function(x){ if(pick.length >= 2 || seen[x.prod.name]) return; seen[x.prod.name] = 1; pick.push(x); });
    /* The real regio or stereo partner is always offered. Where the two names make the answer the only longest
       or only shortest option, one more product of the same molecule joins them, so the shape of the word never
       gives it away. */
    function onlyExtreme(set){
      var lens = set.map(function(x){ return x.prod.name.length; }).concat([S0.prod.name.length]), r = S0.prod.name.length;
      var mx = Math.max.apply(null, lens), mn = Math.min.apply(null, lens);
      return (r === mx && lens.filter(function(l){ return l === mx; }).length === 1) ||
             (r === mn && lens.filter(function(l){ return l === mn; }).length === 1);
    }
    if(onlyExtreme(pick)){
      /* The regio or stereo partner is always on the card. Where the two names leave the key the only longest
         or only shortest option, one more product of the same molecule joins them so the shape of the word gives
         nothing away; the rule still decides between the two that sit at the same level. */
      var extra = null;
      S0.others.forEach(function(x){
        if(extra || seen[x.prod.name] || sameRx(x.e, S0.e)) return;
        if(!onlyExtreme(pick.concat([x]))) extra = x;
      });
      if(extra){ seen[extra.prod.name] = 1; pick.push(extra); }
      else if(hash('wy' + S0.id) % 3 !== 0) return null;
    }
    return { kind: 'way', id: 'wy:' + S0.id, topic: S0.e.topic, step: S0,
      options: [{ id: 'right', mol: S0.prod, text: S0.prod.name, right: true }].concat(pick.map(function(x){
        return { id: x.e.id, mol: x.prod, text: x.prod.name, right: false, from: rxText(x.e), why: x.e.name };
      })) };
  }
  // The specs each kind can really ask (a spec that cannot make a fair question is not in its pool).
  var kindPool = {};
  function poolOf(kind){
    if(kindPool[kind]) return kindPool[kind];
    var make = kind === 'rx' ? askRx : kind === 'prod' ? askProd : askWay;
    kindPool[kind] = stepItems().filter(function(s){ return !!make(s); });
    return kindPool[kind];
  }
  function makeOf(kind, spec){ return (kind === 'rx' ? askRx : kind === 'prod' ? askProd : askWay)(spec); }

  window.OchemRoadmapPools = {
    plans: plans, stepItems: stepItems, pool: poolOf, make: makeOf, step: stepOf,
    pickFam: pickFam, inFam: inFam, shortWhy: shortWhy
  };
  var P = { from: null, to: null, at: null, set: null, steps: [], miss: 0, done: false, best: 0, note: null, tray: [] };

  function shuffleArr(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Reactions available from here: skeleton kept, and the start's pattern
     can go through them. */
  function movesFrom(at, set){
    return OUT[at].filter(function(e){
      return allowed(e, { skeleton: true }, P.to) && through(e, set).length > 0;
    });
  }

  function startPuzzle(from, to){
    var r = routes(from, to, { skeleton: true });
    if(!r.shortest.length) return false;
    P.from = from; P.to = to; P.at = from; P.set = patternsOf(from);
    P.steps = []; P.miss = 0; P.done = false; P.best = r.length; P.note = null; P.tray = null;
    return true;
  }

  function newPuzzle(){
    var tries = 0;
    while(tries++ < 300){
      var a = D.NODES[Math.floor(Math.random() * D.NODES.length)].id;
      var b = D.NODES[Math.floor(Math.random() * D.NODES.length)].id;
      if(a === b) continue;
      var r = routes(a, b, { skeleton: true });
      if(r.length >= 2 && r.length <= 4 && startPuzzle(a, b)) break;
    }
    renderPuzzle(); sync();
  }

  /* The tray for where you stand: each reagent that works here once, and as
     many decoys, chosen from reagents that do something somewhere else on
     the map. Fixed until you move, so tiles do not jump under a finger. */
  function tray(){
    if(P.tray) return P.tray;
    var here = movesFrom(P.at, P.set), keys = {};
    here.forEach(function(e){ var k = e.rx.join(' / '); if(!keys[k]) keys[k] = { k: k, edges: [] }; keys[k].edges.push(e); });
    var real = Object.keys(keys).map(function(k){ return keys[k]; });
    /* An alkene has fifteen reactions here, which is a wall rather than a
       choice. Keep every reagent that still leads to the target, and at most
       three that work but lead somewhere else. */
    var left = routes(P.at, P.to, { skeleton: true, set: P.set }).length || 0;
    var useful = function(t){ return t.edges.some(function(e){ var ns = through(e, P.set);
      if(e.to === P.to) return true;
      var d = routes(e.to, P.to, { skeleton: true, set: ns }).length;
      return d > 0 && d + 1 <= left + 1; }); };
    var good = real.filter(useful), other = shuffleArr(real.filter(function(t){ return !useful(t); })).slice(0, 2);
    real = good.concat(other);
    var used = {}; real.forEach(function(t){ used[t.k] = 1; });
    /* A decoy shares no reagent with anything the map does to the current
       group, C–C steps included: Jones is listed under two wordings, and
       "nothing happens" to a 2° alcohol with it would be false. */
    var hereKeys = {};
    OUT[P.at].forEach(function(x){ x.keys.forEach(function(k){ hereKeys[k] = 1; }); });
    (REACTS_OFF_MAP[P.at] || []).forEach(function(k){ hereKeys[k] = 1; });
    var pool = shuffleArr(D.EDGES.filter(function(e){
      var k = e.rx.join(' / ');
      return !used[k] && !e.cc && e.from !== P.at && !e.keys.some(function(r){ return hereKeys[r]; });
    }));
    var decoys = [];
    pool.forEach(function(e){ var k = e.rx.join(' / '); if(decoys.length < 3 && !used[k]){ used[k] = 1; decoys.push({ k: k, edges: [], decoy: e }); } });
    P.tray = shuffleArr(real.concat(decoys));
    return P.tray;
  }

  /* Reagents that react with a group although the map draws no edge for it:
     kept in reagent-roadmap-data.js (D.REACTS_OFF_MAP), shared with the
     Synthesis Trainer, which offers the same kind of decoy. */
  var REACTS_OFF_MAP = D.REACTS_OFF_MAP;
  function rxShort(k){ return k.length > 46 ? k.slice(0, 44) + '…' : k; }

  function play(i){
    if(P.done) return;
    var t = tray()[i];
    if(!t) return;
    if(!t.edges.length){
      P.miss++;
      var d = t.decoy;
      P.note = { bad: true, k: t.k, text: 'Not a step from ' + lc(nodeName(P.at)) + ' on this map. It is the reagent for ' +
        d.name.charAt(0).toLowerCase() + d.name.slice(1) + ': ' + lc(nodeName(d.from)) + ' to ' + lc(nodeName(d.to)) + '.' };
      renderPuzzle(); return;
    }
    /* One tile can name several reactions (H₂, Pd/C on an alkyne or an
       alkene): take the one that keeps the target reachable, else the first. */
    var pick = null, best = Infinity;
    t.edges.forEach(function(e){
      /* The molecule's exact kind is only known up to the patterns the route
         allows (an alkene that may be mono- or 1,1-disubstituted), so a
         reagent with two outcomes here takes the one the student is
         steering for: the target itself, else the shortest way on. */
      var nset = through(e, P.set);
      var d = e.to === P.to ? 0 : (routes(e.to, P.to, { skeleton: true, set: nset }).length || Infinity);
      if(d < best){ best = d; pick = e; }
    });
    var e = pick || t.edges[0];
    var from = P.at;
    P.set = through(e, P.set);
    P.at = e.to;
    P.tray = null;
    var dead = P.at !== P.to && !routes(P.at, P.to, { skeleton: true, set: P.set }).shortest.length;
    P.steps.push({ e: e, from: from, dead: dead });
    if(P.at === P.to) P.done = true;
    P.note = { bad: dead, step: true };
    renderPuzzle(true);
  }

  function undo(){
    if(!P.steps.length) return;
    P.steps.pop();
    P.at = P.from; P.set = patternsOf(P.from);
    P.steps.forEach(function(st){ P.set = through(st.e, P.set); P.at = st.e.to; });
    P.done = false; P.note = null; P.tray = null;
    renderPuzzle();
  }

  window.OchemRoadmapPuzzle = { state: P, start: startPuzzle, tray: tray, play: play, undo: undo, REACTS_OFF_MAP: REACTS_OFF_MAP };


  /* ======================================================================
     The page: Explore (the map) and Test yourself (four parts)
     ======================================================================

     Explore is the map in reagent-roadmap-explore.js. Test yourself keeps the
     old puzzle (Plan a route) and adds three generated kinds on real
     molecules, then the page's Check yourself quiz. The old modes Reagent and
     Groups are the "?" sheet (every reagent and what it does, every group's
     roads and traps), because they are reference, not play. */

  // a deck per kind, so a new problem never repeats until the pool is used up
  function shuffled(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var decks = {};
  function deal(kind, pool, keep){
    if(!decks[kind] || !decks[kind].length){
      decks[kind] = shuffled(pool);
      if(keep != null && decks[kind].length > 1 && JSON.stringify(decks[kind][0]) === JSON.stringify(keep)) decks[kind].push(decks[kind].shift());
    }
    return decks[kind].shift();
  }

  var studio = window.OchemStudio || null, Kit = window.OchemStudioKit, K2 = window.LevlKit2;
  var X = null, kitApi = null, Q = { rx: null, prod: null, way: null }, answered = {}, qn = { plan: 0, rx: 0, prod: 0, way: 0 };
  var planHints = null, qHints = {}, docks = {}, stages = {}, chipHost = {};
  function part(){ return kitApi && kitApi.mode() === 'quiz' ? kitApi.part() : null; }
  function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }
  function extras(o){ return Kit && Kit.extras ? Kit.extras(o || { topic: 'functional-group-interconversion' }) : []; }

  /* ---- Plan a route (the old puzzle, on the map) ------------------------------------------------------- */
  function newPlan(){
    var pool = plans(), spec = deal('plan', pool, P.from ? { from: P.from, to: P.to } : null);
    var guard = 0;
    while(spec && !startPuzzle(spec.from, spec.to) && guard++ < 40) spec = deal('plan', pool, null);
    qn.plan++;
    if(planHints) planHints.reset(planHintList());
    renderPuzzle();
    sync();
  }
  function planHintList(){
    var r = routes(P.from, P.to, { skeleton: true }).shortest[0];
    var first = r && r.hops[0] && r.hops[0][0];
    return [
      'Work backwards: what is the last step into ' + lc(nodeName(P.to)) + '?',
      'The shortest route takes ' + P.best + (P.best === 1 ? ' step' : ' steps') + ', keeping the carbon skeleton.',
      first ? 'The first step is ' + lc(first.name) + ': ' + rxText(first) + '.' : ''
    ].filter(Boolean);
  }
  function planTask(){
    if(!P.from) return { kicker: 'Test yourself', title: 'Plan a route', todo: 'Press New route to get a start and a target.' };
    var n = 'Route ' + qn.plan;
    if(P.done) return { kicker: 'Test yourself', count: n, title: 'You got there.',
      todo: nodeName(P.from) + ' to ' + lc(nodeName(P.to)) + ' in ' + P.steps.length + (P.steps.length === 1 ? ' step' : ' steps') + '.', tone: 'good' };
    return { kicker: 'Test yourself', count: n, title: 'Get from ' + lc(nodeName(P.from)) + ' to ' + lc(nodeName(P.to)),
      todo: 'Tap reagents to walk the map, keeping the carbon skeleton.' };
  }
  /* The tray, the trail and the map, drawn where tools v2 puts them: the map is the stage (the explorer draws
     it in plan mode), the reagent tiles are the side panel, each step's card is Explanation. */
  function renderPuzzle(moved){
    if(!P.from){ newPlan(); return; }
    if(!X) return;
    X.plan({ from: P.from, to: P.to, at: P.at, done: P.done,
      steps: P.steps.map(function(st){ return { from: st.from, to: st.e.to, dead: st.dead, tag: edgeTag(st.e) }; }) });
    var host = chipHost.plan;
    host.innerHTML = '';
    if(!P.done) tray().forEach(function(t, i){
      var b = mk('button', 'tchip rr2-tile', esc(rxShort(t.k)));
      b.type = 'button';
      b.addEventListener('click', function(){ playTile(i); });
      host.appendChild(b);
    });
    var last = P.steps[P.steps.length - 1];
    var note = '';
    if(P.note && P.note.bad && !P.note.step) note = '<p class="rr2-note is-bad"><b>' + esc(rxShort(P.note.k)) + '</b> ' + esc(P.note.text) + '</p>';
    else if(last && P.note && P.note.step) note = '<p class="rr2-note' + (last.dead ? ' is-bad' : '') + '"><b>' + esc(last.e.name) + '</b> ' +
      esc(lc(nodeName(last.from))) + ' to ' + esc(lc(nodeName(last.e.to))) + '. ' +
      (last.dead ? 'From here nothing in the course reaches ' + esc(lc(nodeName(P.to))) + ' without making or breaking a C–C bond. Undo it.'
        : (function(){ var r = routes(P.at, P.to, { skeleton: true, set: P.set }); return r.length ? r.length + (r.length === 1 ? ' step' : ' steps') + ' to go at best.' : ''; })()) + '</p>';
    document.getElementById('rrPlanNote').innerHTML = note;
    document.getElementById('rrPlanUndo').hidden = !P.steps.length || P.done;
    whyEl.innerHTML = P.steps.length ? '<ol class="rr2-steps">' + P.steps.map(function(st, i){
      return '<li' + (st.dead ? ' class="is-dead"' : '') + '><b>' + esc(nodeName(st.from)) + ' &rarr; ' + esc(nodeName(st.e.to)) + '</b>' +
        (st.e.spec ? ' <span class="tmuted">(' + esc(st.e.spec) + ')</span>' : '') +
        '<br><span class="rr-rx">' + rxHtml(st.e) + '</span> ' + tags(st.e) +
        (whyText(st.e) ? '<br><span class="tmuted">' + esc(whyText(st.e)) + '</span>' : '') +
        '<br>' + topicLink(st.e.topic) + '</li>';
    }).join('') + '</ol>' : '';
    if(studio){
      studio.task(planTask(), 'quiz');
      if(P.done){
        var par = P.steps.length === P.best;
        studio.done({ kicker: 'Test yourself', count: 'Route ' + qn.plan, title: par ? 'Made it in the fewest steps.' : 'Made it.',
          text: nodeName(P.from) + ' to ' + lc(nodeName(P.to)) + ' in ' + P.steps.length + (P.steps.length === 1 ? ' step' : ' steps') +
            (par ? '.' : '; the shortest takes ' + P.best + '.') + (P.miss ? ' ' + P.miss + ' reagent' + (P.miss > 1 ? 's' : '') + ' did nothing on the way.' : ''),
          next: { label: 'Next route', onClick: function(){ newPlan(); } },
          links: [{ label: 'Try this route again', onClick: function(){ startPuzzle(P.from, P.to); renderPuzzle(); } }].concat(extras({ topic: 'multistep-synthesis' })) }, 'quiz');
      } else studio.done(false, 'quiz');
    }
  }
  function playTile(i){
    var before = P.at, t = tray()[i];
    play(i);
    if(planHints) planHints.attempt();
    if(t && t.edges.length && X) X.travel(before, P.at);
  }

  /* ---- the three generated kinds ----------------------------------------------------------------------- */
  var KINDS = {
    rx: { label: 'Name the reagent', word: 'Problem', ask: 'Which reagents do this?',
      todo: 'Pick the reagents that turn the first molecule into the second.' },
    prod: { label: 'Name the product', word: 'Problem', ask: 'What does this reagent give?',
      todo: 'Pick the molecule this reagent really makes from it.' },
    way: { label: 'Which way does it go?', word: 'Problem', ask: 'Which product?',
      todo: 'Tap the structure this reagent gives: the regiochemistry and stereochemistry decide it.' }
  };
  function newQ(kind){
    var pool = poolOf(kind);
    if(!pool.length) return;
    var spec = deal(kind, pool, Q[kind] ? Q[kind].spec : null), q = null, guard = 0;
    while(!q && guard++ < 40){ q = makeOf(kind, spec); if(!q) spec = deal(kind, pool, null); }
    if(!q) return;
    q.spec = spec;
    q.shown = shuffled(q.options);
    Q[kind] = q;
    answered[kind] = null;
    qn[kind]++;
    if(qHints[kind]) qHints[kind].reset(hintList(kind, q));
    renderQ(kind);
  }
  function hintList(kind, q){
    var e = q.step.e, out = [];
    if(kind === 'rx') out.push('It is a ' + lc(e.kind === 'up' ? 'step up the oxidation ladder' : e.kind === 'down' ? 'step down the oxidation ladder' : 'step across, with no oxidant or reductant') + '.');
    else out.push('Read the reagent, then ask what it does to this group.');
    if(whyText(e)) out.push(whyText(e));
    out.push('The reaction is ' + lc(e.name) + '.');
    return out;
  }
  function renderQ(kind){
    var q = Q[kind], host = chipHost[kind], st = stages[kind];
    if(!q || !st) return;
    var got = answered[kind], right = got && got.right;
    var startPic = molHtml(q.step.mol), prodPic = molHtml(q.step.prod);
    if(kind === 'way'){
      st.innerHTML = '<div class="rr2-q"><div class="rr2-q__row">' +
        '<div class="rr2-q__m">' + startPic + '<span class="rr2-q__nm">' + esc(q.step.mol.name) + '</span></div>' +
        '<div class="rr2-q__arrow"><span class="rr2-q__rx">' + rxHtml(q.step.e) + '</span>' +
          '<svg viewBox="0 0 80 14" aria-hidden="true"><path d="M2 7h72M68 2.5 76 7l-8 4.5"/></svg></div>' +
        '</div><div class="rr2-q__opts" role="group" aria-label="Which product?">' +
        q.shown.map(function(o, i){
          var mark = got ? (o.right ? ' is-right' : (got.id === o.id ? ' is-wrong' : '')) : '';
          return '<button type="button" class="rr2-opt' + mark + '" data-o="' + i + '"' + (got ? ' aria-disabled="true"' : '') + '>' +
            molHtml(o.mol) + '<span class="rr2-opt__nm">' + esc(o.text) + '</span></button>';
        }).join('') + '</div></div>';
      st.querySelectorAll('.rr2-opt').forEach(function(b){
        b.addEventListener('click', function(){ answer(kind, q.shown[+b.getAttribute('data-o')]); });
      });
      host.innerHTML = '';
    } else {
      st.innerHTML = '<div class="rr2-q"><div class="rr2-q__row">' +
        '<div class="rr2-q__m">' + startPic + '<span class="rr2-q__nm">' + esc(q.step.mol.name) + '</span></div>' +
        '<div class="rr2-q__arrow"><span class="rr2-q__rx">' + (kind === 'rx' ? (got ? rxHtml(q.step.e) : '<span class="rr2-q__ask">?</span>') : rxHtml(q.step.e)) + '</span>' +
          '<svg viewBox="0 0 80 14" aria-hidden="true"><path d="M2 7h72M68 2.5 76 7l-8 4.5"/></svg></div>' +
        '<div class="rr2-q__m is-prod">' + (kind === 'prod' && !got ? '<span class="rr2-q__ask">?</span>' : prodPic + '<span class="rr2-q__nm">' + esc(q.step.prod.name) + '</span>') + '</div>' +
        '</div></div>';
      host.innerHTML = '';
      q.shown.forEach(function(o){
        var b = mk('button', 'tchip rr2-choice' + (got ? (o.right ? ' is-right' : (got.id === o.id ? ' is-wrong' : '')) : ''),
          kind === 'rx' ? '<span class="rr-rx">' + o.html + '</span>' : esc(o.text));
        b.type = 'button';
        if(got) b.setAttribute('aria-disabled', 'true');
        else b.addEventListener('click', function(){ answer(kind, o); });
        host.appendChild(b);
      });
    }
    if(studio){
      studio.task(qTask(kind), 'quiz');
      if(got){
        whyEl.innerHTML = whyHtml(kind, q, got);
        studio.done({ kicker: 'Test yourself', count: KINDS[kind].word + ' ' + qn[kind],
          title: right ? 'Right.' : 'Not this time.',
          text: q.step.mol.name + ' with ' + rxText(q.step.e) + ' gives ' + q.step.prod.name + ' (' + lc(q.step.e.name) + ').',
          tone: right ? 'good' : 'bad',
          next: { label: 'Next problem', onClick: function(){ newQ(kind); } },
          links: [{ label: 'Try this one again', onClick: function(){ answered[kind] = null; Q[kind].shown = shuffled(Q[kind].options); renderQ(kind); } }].concat(extras({ topic: q.topic })) }, 'quiz');
      } else { whyEl.innerHTML = ''; studio.done(false, 'quiz'); }
    }
  }
  function qTask(kind){
    var q = Q[kind], got = answered[kind];
    if(!q) return { kicker: 'Test yourself', title: KINDS[kind].label, todo: 'Press New problem to start.' };
    if(!got) return { kicker: 'Test yourself', count: KINDS[kind].word + ' ' + qn[kind], title: KINDS[kind].ask, todo: KINDS[kind].todo };
    return { kicker: 'Test yourself', count: KINDS[kind].word + ' ' + qn[kind], title: got.right ? 'Right.' : 'Not this time.',
      todo: q.step.prod.name + ' is what comes out.', tone: got.right ? 'good' : 'bad' };
  }
  /* Explanation: the reaction, its regio and stereo rule, and for every wrong option the molecule it really
     would have given (never a bare "wrong"). */
  function whyHtml(kind, q, got){
    var e = q.step.e;
    var out = '<p><b>' + esc(e.name) + '.</b> ' + esc(whyText(e) || '') + '</p>' +
      '<p class="rr2-why__rx">' + esc(q.step.mol.name) + ' + <span class="rr-rx">' + rxHtml(e) + '</span> &rarr; <b>' + esc(q.step.prod.name) + '</b></p>';
    var wrongs = q.options.filter(function(o){ return !o.right; });
    if(wrongs.length) out += '<ul class="rr2-why__list">' + wrongs.map(function(o){
      return '<li>' + (kind === 'rx'
        ? '<span class="rr-rx">' + o.html + '</span> would give ' + esc(o.gives) + ' (' + esc(lc(o.why)) + ').'
        : esc(o.text) + ' is what ' + esc(o.from) + ' gives (' + esc(lc(o.why)) + ').') + '</li>';
    }).join('') + '</ul>';
    out += (e.ex ? example(e) : '') + notes(e) + topicLink(e.topic);
    return out;
  }
  function answer(kind, o){
    if(answered[kind]) return;
    answered[kind] = o;
    if(qHints[kind]) qHints[kind].attempt();
    renderQ(kind);
    if(window.HubProgress && window.HubProgress.recordActivity) window.HubProgress.recordActivity('ochem', 1);
  }

  /* ---- "?" the reference: every reagent, every group, and how to read the map -------------------------- */
  function refHtml(){
    var fams = {};
    D.REAGENTS.forEach(function(r){ (fams[r.fam] = fams[r.fam] || []).push(r); });
    return '<section class="rr2-ref">' +
      '<h3>How to read the map</h3>' +
      '<p>Every group of the course is a place on the map, stacked by oxidation level: the acid level at the top, ' +
      'the alkane at the foot, the benzene ring in its own band. Every reaction is a road, labelled with its reagent ' +
      'and conditions. Tap a group to light its roads out; tap a reagent to see the reaction drawn on a real ' +
      'molecule, with its regiochemistry and stereochemistry. <b>A route</b> joins any two groups and walks the chain.</p>' +
      '<p><button type="button" class="link-underline" id="rrRefHow">Show me how</button></p>' +
      '<h3>Every reagent in the course (' + D.REAGENTS.length + ')</h3>' +
      '<p class="tmuted">What each one does, and what it leaves alone.</p>' +
      Object.keys(fams).map(function(f){
        return '<details class="tool-more"><summary>' + esc(f) + ' (' + fams[f].length + ')</summary><dl class="rr2-ref__dl">' +
          fams[f].map(function(r){
            var n = edgesForReagent(r.id).length;
            return '<div><dt>' + esc(r.name) + ' <span class="tmuted">' + esc(r.full) + '</span></dt>' +
              '<dd>' + esc(r.does) + ' <span class="tmuted">' + n + (n === 1 ? ' road' : ' roads') + ' on the map.</span></dd></div>';
          }).join('') + '</dl></details>';
      }).join('') +
      '<h3>What does not work</h3>' +
      '<p class="tmuted">The traps the course warns about, group by group.</p>' +
      D.NODES.filter(function(n){ return n.dead && n.dead.length; }).map(function(n){
        return '<details class="tool-more"><summary>' + esc(n.name) + ' (' + n.dead.length + ')</summary><dl class="rr2-ref__dl">' +
          n.dead.map(function(d){ return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl></details>';
      }).join('') +
      '<h3>What the tool knows</h3>' +
      '<p>' + D.NODES.length + ' groups, ' + D.EDGES.length + ' reactions, ' + D.REAGENTS.length + ' reagents, all from the course\'s own notes. ' +
      'Routes keep the carbon skeleton unless you switch that off, and a route is only offered when some real substrate ' +
      'can take every step of it (tert-butyl alcohol cannot become an alkyne, because the alkene it gives has no hydrogen on one carbon).</p>' +
      '</section>';
  }

  /* ---- the address bar ---------------------------------------------------------------------------------- */
  var linkRead = true;
  function sync(){
    if(!window.OchemToolState || !X || !linkRead) return;
    var s = X.state ? X.state() : null, p = part();
    window.OchemToolState.write({
      m: p === 'plan' ? 'puzzle' : (p === 'rx' || p === 'prod' || p === 'way' ? p : null),
      f: !p && s && s.tab === 'route' ? s.from : null,
      t: !p && s && s.tab === 'route' ? s.to : null,
      c: null,
      g: !p && s && s.tab === 'step' ? s.at : null,
      pz: p === 'plan' && P.from ? P.from + '.' + P.to : null
    });
  }

  /* ---- build it ------------------------------------------------------------------------------------------ */
  var whyEl = mk('div', 'rr2-why');
  if(studio && Kit && Kit.kit2 && K2 && window.OchemRoadmapExplore){
    studio.root.classList.add('rr-ls');
    X = window.OchemRoadmapExplore(K2, {
      D: D, R: window.OchemRoadmapEngine,
      frag: fragHtml, mol: function(f, label){ return molSvg(f, label); },
      pickFam: pickFam, inFam: inFam,
      rxText: rxText, rxHtml: rxHtml, edgeTag: edgeTag, nodeName: nodeName, lc: function(s){ return lc(s); },
      why: whyText, shortWhy: shortWhy,
      onState: function(){ sync(); }
    });
    root.hidden = true;

    // Plan a route: the map is the stage, the tiles are the side panel
    chipHost.plan = mk('div', 'rr2-tiles');
    chipHost.plan.setAttribute('role', 'group');
    chipHost.plan.setAttribute('aria-label', 'Reagents');
    docks.plan = mk('div', 'rr2-dock');
    docks.plan.appendChild(chipHost.plan);
    var planNote = mk('div', 'rr2-notebox'); planNote.id = 'rrPlanNote'; planNote.setAttribute('aria-live', 'polite');
    docks.plan.appendChild(planNote);
    planHints = studio.hints ? studio.hints({ label: 'Need a hint?', gate: 1 }) : null;
    if(planHints){ docks.plan.appendChild(planHints.card); docks.plan.appendChild(planHints.row); }
    var planActs = mk('div', 'trow ls-act');
    var undoB = mk('button', 'tchip', 'Undo the last step'); undoB.type = 'button'; undoB.id = 'rrPlanUndo';
    undoB.addEventListener('click', function(){ undo(); renderPuzzle(); });
    var newB = mk('button', 'tchip', 'New route'); newB.type = 'button';
    newB.addEventListener('click', function(){ newPlan(); });
    planActs.appendChild(undoB); planActs.appendChild(newB);
    docks.plan.appendChild(planActs);

    // the three generated kinds: the question is drawn on the stage, the answers are in the side panel
    ['rx', 'prod', 'way'].forEach(function(kind){
      stages[kind] = mk('div', 'rr2-qstage'); stages[kind].hidden = true;
      X.test.appendChild(stages[kind]);
      docks[kind] = mk('div', 'rr2-dock');
      chipHost[kind] = mk('div', 'tchips'); chipHost[kind].setAttribute('role', 'group');
      chipHost[kind].setAttribute('aria-label', KINDS[kind].ask);
      docks[kind].appendChild(chipHost[kind]);
      qHints[kind] = studio.hints ? studio.hints({ label: 'Need a hint?', gate: 1 }) : null;
      if(qHints[kind]){ docks[kind].appendChild(qHints[kind].card); docks[kind].appendChild(qHints[kind].row); }
      var row = mk('div', 'trow ls-act');
      var nb = mk('button', 'tchip', 'New problem'); nb.type = 'button';
      nb.addEventListener('click', function(){ newQ(kind); });
      row.appendChild(nb);
      docks[kind].appendChild(row);
    });

    studio.add('why', whyEl, { mode: 'quiz' });
    var ref = mk('div', 'rr2-refbox', refHtml());
    // read the link before anything can write to the address bar
    var q0 = window.OchemToolState ? window.OchemToolState.read() : {};
    linkRead = false;

    kitApi = Kit.kit2({
      stage: X.stage, ref: ref,
      parts: [
        { value: 'plan', label: 'Plan a route', dock: docks.plan, task: function(){ return planTask(); } },
        { value: 'rx', label: KINDS.rx.label, dock: docks.rx, task: function(){ return qTask('rx'); } },
        { value: 'prod', label: KINDS.prod.label, dock: docks.prod, task: function(){ return qTask('prod'); } },
        { value: 'way', label: KINDS.way.label, dock: docks.way, task: function(){ return qTask('way'); } }],
      check: { label: 'Quiz: 6 questions', task: { kicker: 'Test yourself', title: 'Quiz: 6 questions',
        todo: 'Name the reagent for a step, or the product of one.' } },
      onShow: function(mode, p){
        var q = mode === 'quiz';
        X.show(mode, p);
        ['rx', 'prod', 'way'].forEach(function(k){ stages[k].hidden = !(q && p === k); });
        whyEl.innerHTML = '';
        if(q && p === 'plan'){ if(!P.from) newPlan(); else renderPuzzle(); }
        if(q && (p === 'rx' || p === 'prod' || p === 'way')){ if(!Q[p]) newQ(p); else renderQ(p); }
        sync();
      }
    });
    var how = ref.querySelector('#rrRefHow');
    if(how) how.addEventListener('click', function(){ studio.close(); if(kitApi) kitApi.go('explore'); var h = X.stage.querySelector('.rr2-ex .tk2-how'); if(h) h.click(); });

    // a link opens the tool where it points (docs/tools-v2-standard.md: deep links keep working)
    var opened = false;
    if(q0.m === 'puzzle'){
      if(q0.pz){ var pz = String(q0.pz).split('.'); if(D.node(pz[0]) && D.node(pz[1]) && pz[0] !== pz[1] && startPuzzle(pz[0], pz[1])) qn.plan = 1; }
      kitApi.go('quiz', 'plan'); opened = true;
    } else if(q0.m === 'rx' || q0.m === 'prod' || q0.m === 'way'){ kitApi.go('quiz', q0.m); opened = true; }
    else if(q0.f && D.node(q0.f) && q0.t && D.node(q0.t)) X.go({ tab: 'route', from: q0.f, to: q0.t });
    else if(q0.g && D.node(q0.g)) X.go({ tab: 'step', at: q0.g });
    else if(q0.r && D.reagent(q0.r)) studio.open('details');
    linkRead = true;
    X.start();
    sync();
  }

  /* ======================================================================
     Check yourself
     ======================================================================

     Two kinds of question, both built from the edges rather than written by
     hand, so they cannot drift from the map above.

       "Which reagents take X to Y?"   the wrong options are the other things
                                       X does — so they are all plausible, and
                                       each explanation says what it would
                                       have made instead
       "What does X give with R?"      the wrong options are the other places
                                       X goes

     Exactly one option may be right, and that is enforced here rather than
     hoped for: an option is only a distractor if no reaction from X that
     shares a reagent with it reaches the answer. Where two reactions share
     a start and an end but not an outcome (Lindlar and Na/NH₃ both make an
     alkene), the question names the outcome, and the pair becomes the
     question. */

  // "Alkene" on a chip, "an alkene" mid-sentence; "1,2-diol" and "2° alcohol" as they are.
  function lc(s){ return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function sharesKey(a, b){ return a.keys.some(function(k){ return b.keys.indexOf(k) >= 0; }); }
  function label(e){ return nodeName(e.to) + (e.spec ? ' — ' + e.spec : ''); }
  function sameOutcome(a, b){ return a.to === b.to && (a.spec || '') === (b.spec || ''); }

  function exampleLine(e){
    return e.ex ? '<span class="tformula">' + esc(e.ex[0]) + '</span>' + (e.with ? ' + <span class="tformula">' + esc(e.with) + '</span>' : '') : '';
  }

  function whyLine(e){
    return [e.regio, e.stereo, e.note].filter(Boolean).slice(0, 2).map(esc).join(' ');
  }

  function askReagent(e){
    var from = e.from;
    var pool = OUT[from].filter(function(d){
      if(d === e || d.from === d.to) return false;
      if(sameOutcome(d, e)) return false;                       // also right
      if(rxText(d) === rxText(e)) return false;
      // Would this reagent ALSO make the answer? Then it is not wrong.
      return !OUT[from].some(function(x){ return sameOutcome(x, e) && sharesKey(x, d); });
    });
    // Shuffled first, then thinned so no two wrong options share a reagent:
    // three Grignard variants side by side teach nothing about Grignards.
    if(window.OchemToolQuiz) pool = window.OchemToolQuiz.shuffle(pool);
    var distract = [];
    pool.forEach(function(d){
      if(distract.length >= 3) return;
      if(distract.some(function(x){ return sharesKey(x, d) || rxText(x) === rxText(d); })) return;
      distract.push(d);
    });
    if(distract.length < 2) return null;

    return {
      id: 'rx:' + e.id,
      topic: e.topic,
      prompt: 'Which reagents take <b>' + esc(lc(nodeName(from))) + '</b> to <b>' + esc(lc(label(e))) + '</b>?' +
        (e.ex ? '<br><span class="tmuted">e.g. <span class="tformula">' + esc(e.ex[0]) + '</span> &rarr; <span class="tformula">' + esc(e.ex[1]) + '</span></span>' : ''),
      options: [{ id: e.id, label: '<span class="rr-rx">' + rxHtml(e) + '</span>', correct: true }].concat(
        distract.map(function(d){ return { id: d.id, label: '<span class="rr-rx">' + rxHtml(d) + '</span>', correct: false }; })),
      explain: '<b>' + esc(e.name) + '.</b> ' + whyLine(e) +
        '<br>' + distract.map(function(d){
          return esc(rxText(d)) + ' would give ' + esc(lc(label(d))) + ' instead.';
        }).join(' ')
    };
  }

  function askProduct(e){
    var from = e.from;
    // The reagent has to mean one thing from here, or the question is unfair.
    if(OUT[from].some(function(x){ return x !== e && sharesKey(x, e) && !sameOutcome(x, e); })) return null;
    if(!e.ex) return null;
    var seen = {}, distract = [];
    OUT[from].forEach(function(d){
      if(d.from === d.to || sameOutcome(d, e)) return;
      var l = label(d);
      if(seen[l]) return;
      // A place this reagent can also reach from here is not a wrong answer.
      if(OUT[from].some(function(x){ return sameOutcome(x, d) && sharesKey(x, e); })) return;
      seen[l] = true;
      distract.push(d);
    });
    if(distract.length < 2) return null;
    distract = window.OchemToolQuiz ? window.OchemToolQuiz.shuffle(distract).slice(0, 3) : distract.slice(0, 3);

    return {
      id: 'pr:' + e.id,
      topic: e.topic,
      prompt: exampleLine(e) + ' treated with <span class="rr-rx">' + rxHtml(e) + '</span> gives…',
      options: [{ id: e.id, label: esc(label(e)), correct: true }].concat(
        distract.map(function(d){ return { id: d.id, label: esc(label(d)), correct: false }; })),
      explain: '<b>' + esc(label(e)) + '</b>: <span class="tformula">' + esc(e.ex[1]) + '</span>. ' +
        esc(e.name) + '. ' + whyLine(e)
    };
  }


  if(window.OchemToolQuiz){
    var askable = D.EDGES.filter(function(e){ return e.from !== e.to; });
    window.OchemToolQuiz.mount(document.getElementById('tool-quiz'), {
      slug: 'reagent-roadmap',
      rounds: 6,
      intro: 'Name the reagent for a step, or the product of one — the pairs the course says exams are built on.',
      make: function(recent){
        var e = askable[Math.floor(Math.random() * askable.length)];
        if(recent.some(function(id){ return id.slice(3) === e.id; })) return null;
        return Math.random() < 0.5 ? askReagent(e) : askProduct(e);
      }
    });
  }
})();
