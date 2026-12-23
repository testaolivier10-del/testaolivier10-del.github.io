/* Graph Studio page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-graph-studio-brief.md).
   Mounts into #app with ApMacroTools.kit2; the model is ApMacroMath.graphStudio
   (macroeconomics/assets/tools/math/graph-studio.js), the content macroeconomics/data/tools/graph-studio.json (served
   filtered as assets/tool-data/graph-studio.json: a graph or scenario shows once its topic is published). Every graph
   is drawn by ApMacroGraph (through ApMacroTools.econ in Explore) and every graph step graded by ApMacroGrade.graph
   (no second renderer or grader).

   EXPLORE: explore() below, one drawn stage. A quiet Graph picker (the eight graph kinds), a drawn scene of that
   market (a stall, a town, a bank, the central bank, savers and a building site, a job center, a harbour, an island)
   whose signs and counts read the crossing drawn on the graph, and the graph itself with a knob on every curve (and
   the point X on the PPC, B on the Phillips curves). "What happens?" plays one scenario: the shift (or the slide
   along a curve, or the point) with the new equilibrium E2 and the cause line. AD-AS draws the Phillips curves beside
   it and the currency market its mirror (on a narrow stage, a switch). Nothing is graded here.

   TEST YOURSELF: quiz() below, unchanged in its flow (seeded problems, problem codes, the rubric strip, the record ids
   graph-studio:<context>:<step>, the Premium gate per graph, the worked solution); tools v2 adds the starting curves
   a step off the middle (spec.start), every wrong label marked on its own menu, and a PPC drawn with its two goods on
   the other axes accepted (both ways are a correct PPC). */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, G = window.ApMacroGraph, GR = window.ApMacroGrade;
  if(!T || !M || !M.graphStudio || M.graphStudio.stub || !G || !GR) return;
  var GS = M.graphStudio, esc = T.esc;
  var SLUG = 'graph-studio';
  var TASK = { labels: 'Labels', shift: 'Shift', equilibrium: 'E2', outcome: 'Result', point: 'Point', move: 'Shift or move' };
  var WORD = { quantity: 'Quantity', price: 'Price', output: 'Real GDP', 'price level': 'Price level', 'quantity of money': 'Money',
    'nominal interest rate': 'Interest rate', 'quantity of reserves': 'Reserves', 'policy rate': 'Policy rate', 'quantity of loanable funds': 'Loanable funds',
    'real interest rate': 'Real rate', 'unemployment rate': 'Unemployment', 'inflation rate': 'Inflation', 'quantity of the currency': 'Quantity', 'value of the currency': 'Value' };
  var KIND_LABEL = [{ value: 'draw', label: 'Draw it from scratch (labels first)' }, { value: 'shift', label: 'Shift it and read the result' }, { value: 'move', label: 'Shift or movement along?' }];
  function core(){ return window.ApMacroCore; }
  function locked(topic){ var c = core(); try{ return !!(c && c.locked && c.locked(c.unitOf ? c.unitOf(topic) : '', topic)); }catch(e){ return false; } }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function curveShort(id){ var c = G.CURVE[id] || [id, '']; return c[0] + c[1]; }
  function f1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function cap(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function moved(sh){ return Object.keys(sh || {}).some(function(c){ return Math.abs(sh[c]) > 1e-9; }); }

  /* Take a mounted graph's controls (handles, label menus) out of its host into a dock slot, so the stage holds only
     the picture. The help line stays for screen readers (the handles point at it). */
  function liftControls(host, slot){
    if(!slot) return;
    slot.innerHTML = '';
    var labels = host.querySelector('.mac-gr-labels'), ctl = host.querySelector('.mac-gr-controls'), help = host.querySelector('.mac-gr-help');
    if(help){ help.classList.add('sr-only'); slot.appendChild(help); }
    if(labels) slot.appendChild(labels);
    if(ctl && ctl.children.length) slot.appendChild(ctl);
  }
  /* ApMacroGrade.graph words a wrong axis as "The vertical axis of the supply and demand is ..." (the kind's title);
     say it with the graph's usual name. */
  var GNAME = { ppc: 'PPC', sd: 'supply and demand graph', adas: 'AD-AS graph', money: 'money market graph', reserves: 'reserve market graph', lf: 'loanable funds graph', phillips: 'Phillips curve graph', forex: 'foreign exchange graph' };
  function axisNote(n){
    return String(n || '').replace(/^The (horizontal|vertical) axis of the (.+?) is /, function(m, a, t){
      var id = Object.keys(G.KINDS).filter(function(k){ return G.KINDS[k].title.toLowerCase() === t; })[0];
      return 'The ' + a + ' axis of the ' + (GNAME[id] || t) + ' is ';
    });
  }

  T.mount(SLUG, function(app, data){
    var qz = null, want = { graph: null }, md = null;
    md = T.kit2(app, { slug: SLUG,
      explore: function(host){ return explore(host, data, function(g){ want.graph = g; if(qz) qz.pick(g); if(md) md.show('quiz', true); }); },
      quiz: function(host){ qz = quiz(host, data, want); } });
  });

  /* ============================================================ explore (tools v2) */
  // the curve families, one colour each everywhere (curve, its label, its knob's pill in the cause line)
  var FAM = { D: 'd', AD: 'd', MD: 'd', DLF: 'd', RD: 'd', SRPC: 'd', S: 's', SRAS: 's', MS: 's', SLF: 's', RS: 's', LRAS: 'l', LRPC: 'l', PPC: 'p' };
  var DIRW = { up: '↑', down: '↓', same: '=' };
  // the knob of each straight curve rides at this height (graph units): a falling curve high on the left, a rising
  // one high on the right, a vertical one low, clear of the labels at their tops
  var LEVEL = { down: 7.6, up: 7.6, vertical: 2.2 };
  function explore(host, data, practise){
    var K = window.LevlKit2, E = T.econ;
    if(!K) return { stage: host, shown: function(){} };
    var graphs = GS.GRAPHS.map(function(id){ return (data.graphs || []).filter(function(x){ return x.id === id; })[0]; }).filter(Boolean);
    if(!graphs.length) return { stage: host, shown: function(){} };
    var st = { g: graphs.some(function(x){ return x.id === 'sd'; }) ? 'sd' : graphs[0].id, sc: null, sh: {}, ds: {}, pt: null, dpt: null, al: 0, dal: 0, along: null, view: 'main', mode: 'explore', base: {} };
    try{ var q0 = new URLSearchParams(location.search).get('g'); if(graphs.some(function(x){ return x.id === q0; })) st.g = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false;
    var stage = el('div', 'gsx');
    var head = K.head({ purpose: 'Shift a curve and find the new equilibrium', how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = el('div', 'gsx-scene');
    sceneBox.innerHTML = '<svg class="gsx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graph studio picture" data-ls-text="keep"><g class="gsx-bg"></g><g class="gsx-fg"></g><g class="gsx-gr"></g></svg><div class="gsx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.gsx-bg'), gFg = svg.querySelector('.gsx-fg'), gGr = svg.querySelector('.gsx-gr'), fade = sceneBox.querySelector('.gsx-fade');
    var layer = K.layer(sceneBox);
    // the quiet pickers on the picture: which graph, what happens
    var gPick = el('label', 'gsx-pk gsx-pg');
    gPick.innerHTML = '<span class="gsx-pk-l">Graph</span><select aria-label="Graph: pick which graph to draw">' + graphs.map(function(x){ return '<option value="' + x.id + '">' + esc(GS.SHORT[x.id]) + '</option>'; }).join('') + '</select>';
    var sPick = el('label', 'gsx-pk gsx-ps');
    sPick.innerHTML = '<span class="gsx-pk-l">What happens?</span><select aria-label="What happens? Pick a change to see the shift it causes"></select>';
    var gSel = gPick.querySelector('select'), sSel = sPick.querySelector('select');
    var resetB = el('button', 'gsx-btn gsx-reset'); resetB.type = 'button'; resetB.textContent = 'Start over';
    var vSw = el('div', 'gsx-vsw'); vSw.setAttribute('role', 'group'); vSw.setAttribute('aria-label', 'Which graph to show');
    var pracB = el('button', 'gsx-btn gsx-prac'); pracB.type = 'button'; pracB.textContent = 'Practice drawing it';
    [gPick, sPick, resetB, vSw, pracB].forEach(function(x){ layer.el.appendChild(x); });
    var lines = el('div', 'gsx-lines');
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function setH(node, h){ if(node.__h !== h){ node.__h = h; node.innerHTML = h; } }
    function sayAll(label){ var t = cause.text(); if(live.__t !== t){ live.__t = t; live.textContent = t; } if(svg.__l !== label){ svg.__l = label; svg.setAttribute('aria-label', label); } }
    var ref = el('div', 'ls-sec gsx-ref');
    var MC = document.createElement('canvas').getContext('2d'), FONT = null;
    function tw(t, fs, wt){ if(!FONT) FONT = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FONT; return MC.measureText(t).width; }
    function wrap(t, fs, w, max){ var words = String(t).split(/\s+/), out = [], cur = ''; words.forEach(function(x){ var n = cur ? cur + ' ' + x : x; if(tw(n, fs, 700) > w && cur){ out.push(cur); cur = x; } else cur = n; }); if(cur) out.push(cur); if(max && out.length > max){ out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/\s*\S*$/, '') + '…'; } return out; }

    /* ---------------------------------------------------- the graph's words */
    function gdef(){ return graphs.filter(function(x){ return x.id === st.g; })[0]; }
    function words(){ return GS.namesFor(st.g, null, data); }
    function specNow(){ var w = words(), sp = { kind: st.g, do: [], pointLabel: st.g === 'phillips' ? 'B' : 'X' }; if(w.names) sp.names = w.names; return sp; }
    function scens(){ return (data.scenarios || []).filter(function(x){ return x.graph === st.g; }); }
    function scen(){ var id = st.sc; return id ? scens().filter(function(x){ return x.id === id; })[0] || null : null; }
    function linkedNow(){ return GS.linked(st.g, st.ds, specNow().names); }
    function fillScen(){
      var L = scens(), grp = function(name, f){ var a = L.filter(f); return a.length ? '<optgroup label="' + name + '">' + a.map(function(x){ return '<option value="' + x.id + '">' + esc(x.title) + '</option>'; }).join('') + '</optgroup>' : ''; };
      sSel.innerHTML = '<option value="">Pick a change</option>' + grp('Shifts', function(x){ return !x.along && !x.point; }) + grp('Where the economy is', function(x){ return !!x.point; }) + grp('Movements along a curve', function(x){ return !!x.along; });
      sSel.value = st.sc || '';
    }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 640; return clamp(window.innerHeight - (sc.top + window.scrollY) - 112, 440, 760); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), link = !!linkedNow();
      g.f = g.phone ? 12 : 13; g.two = link && W >= 900; g.side = !link && W >= 900;
      var top = g.phone ? 104 : 56;
      if(g.two){
        var sh = 150, gw = clamp(Math.min((W - 70) / 2, 470, (H - top - sh - 46) * 320 / 300), 320, 470), gap = Math.min(70, W - 2 * gw - 20);
        g.scene = { x0: 8, x1: W - 8, y0: top, y1: top + sh };
        g.gv = { x: (W - 2 * gw - gap) / 2, y: top + sh + 14, w: gw }; g.gl = { x: g.gv.x + gw + gap, y: g.gv.y, w: gw };
        H = g.gv.y + gw * 300 / 320 + 30;
      } else if(g.side){
        var gw2 = clamp(Math.min(W * 0.52, 600, (H - top - 30) * 320 / 300), 340, 600);
        g.gv = { x: W - gw2 - 22, y: top, w: gw2 };
        g.scene = { x0: 8, x1: g.gv.x - 28, y0: top, y1: top + gw2 * 300 / 320 };
        H = g.scene.y1 + 30;
      } else {
        var shn = g.phone ? 130 : 150, gw3 = Math.min(W - 16, g.phone ? 420 : 520);
        g.scene = { x0: 8, x1: W - 8, y0: top, y1: top + shn };
        var gy = g.scene.y1 + (link ? 58 : 12);
        if(link) g.sw = { y: g.scene.y1 + 8 };
        g.gv = g.gl = { x: (W - gw3) / 2, y: gy, w: gw3 };
        H = gy + gw3 * 300 / 320 + 30 + (g.phone ? 34 : 18);
      }
      g.H = H;
      return g;
    }
    function grect(){ return Gm ? (st.view === 'link' && !Gm.two ? null : Gm.gv) : null; }
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }

    /* ---------------------------------------------------- the knobs */
    var KN = {};
    function knobsOf(gid){
      if(KN[gid]) return KN[gid];
      var set = {}, k = G.KINDS[gid];
      k.curves.forEach(function(c){
        var nm = G.curveName(c.id), lab = cap(nm) + ' (' + curveShort(c.id) + '): drag it to shift it; arrow keys shift it one step';
        var common = { key: 'apmacro-gsx-' + gid + '-' + c.id, label: lab, min: -2, max: 2, chip: false, bounds: bnd,
          valuetext: function(v){ return cap(nm) + ' shifted ' + (Math.abs(v) < 0.05 ? 'none' : G.dirWord(c.shape === 'rdemand' ? 'rdemand' : c.shape, v > 0 ? 1 : -1) + ' ' + Math.abs(f1(v)) + (Math.abs(f1(v)) === 1 ? ' step' : ' steps')); },
          onStart: function(){ startDrag(); }, onInput: function(v){ setCurve(c.id, v); }, onEnd: function(){ endDrag(); } };
        if(c.shape === 'down' || c.shape === 'up' || (c.shape === 'vertical' && c.at === 5)){
          set[c.id] = E.knob(K, layer, Object.assign({ shape: c.shape, level: LEVEL[c.shape], rect: grect,
            tag: function(){ return curveShort(c.id); }, tagSide: function(){ return c.shape === 'up' ? 'right' : 'left'; } }, common));
        } else {
          // the PPC (along the diagonal), the flat part of reserve demand (up or down), reserve supply at 7
          var pt = function(v){
            if(c.shape === 'rdemand') return [5.4, c.at + v];
            if(c.shape === 'vertical') return [c.at + v, 8.4];
            var r = c.at + v; return [r / Math.SQRT2, r / Math.SQRT2];
          };
          var val = function(gx, gy){ return c.shape === 'rdemand' ? gy - c.at : c.shape === 'vertical' ? gx - c.at : Math.hypot(gx, gy) - c.at; };
          set[c.id] = K.handle(layer, Object.assign({ value: 0, step: 0.01,
            at: function(v){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r), p = pt(v); return [m.X(p[0]), m.Y(p[1])]; },
            pick: function(x, y){ var r = grect(); if(!r) return null; var m = E.map(r); return clamp(Math.round(val(m.gx(x), m.gy(y)) * 100) / 100, -2, 2); },
            dir: function(){ return c.shape === 'rdemand' ? 90 : c.shape === 'vertical' ? 0 : -45; },
            keys: function(v, key){ var d = key === 'ArrowRight' || key === 'ArrowUp' || key === 'PageUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' || key === 'PageDown' ? -1 : 0; if(key === 'Home') return 0; if(!d) return undefined; return clamp(d > 0 ? Math.floor(v + 1e-6) + 1 : Math.ceil(v - 1e-6) - 1, -2, 2); },
            tag: function(){ return curveShort(c.id); }, tagSide: function(){ return c.shape === 'rdemand' ? 'up' : 'right'; } }, common));
        }
      });
      // the point X on the PPC (along the diagonal from the origin) and B on the short-run Phillips curve
      if(gid === 'ppc' || gid === 'phillips'){
        var isP = gid === 'ppc';
        set._pt = K.handle(layer, { key: 'apmacro-gsx-' + gid + '-pt', label: isP ? 'Point X, what the economy makes: drag it in or out' : 'Point B, where the economy is: drag it along the short-run Phillips curve', value: isP ? 7 : 5, min: isP ? 1.5 : 2, max: isP ? 10.5 : 8, step: 0.01, chip: false, quiet: false, bounds: bnd,
          at: function(v){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r), p = ptAt(v, gid); return p ? [m.X(p[0]), m.Y(p[1])] : [0, 0]; },
          pick: function(x, y){ var r = grect(); if(!r) return null; var m = E.map(r), gx = m.gx(x), gy = m.gy(y); return Math.round((isP ? (gx + gy) / Math.SQRT2 : gx) * 100) / 100; },
          dir: function(){ return isP ? -45 : 45; },
          keys: function(v, key){ var d = key === 'ArrowRight' || key === 'ArrowUp' ? 0.5 : key === 'ArrowLeft' || key === 'ArrowDown' ? -0.5 : 0; if(!d) return undefined; return clamp(Math.round((v + d) * 2) / 2, isP ? 1.5 : 2, isP ? 10.5 : 8); },
          valuetext: function(){ return ptWords(); },
          onStart: function(){ startDrag(); }, onInput: function(v){ setPoint(v); }, onEnd: function(){ endDrag(); } });
      }
      KN[gid] = set;
      return set;
    }
    // where the point sits: X on the diagonal at distance v; B on the drawn SRPC at unemployment v
    function ptAt(v, gid){
      if(v == null) return null;
      if((gid || st.g) === 'ppc') return [v / Math.SQRT2, v / Math.SQRT2];
      var c = G.find(G.curves(specNow(), st.ds), 'SRPC'), h = G.y(c, v); return h == null ? null : [v, h];
    }
    function ptWords(){
      var p = ptAt(st.dpt);
      if(!p) return '';
      if(st.g === 'ppc'){ var rg = G.region(specNow(), st.ds, p); return 'Point X is ' + (rg === 'on' ? 'on' : rg) + ' the PPC: ' + REGION[rg]; }
      return 'Point B: unemployment ' + (p[0] < 5 - 0.05 ? 'below' : p[0] > 5 + 0.05 ? 'above' : 'at') + ' the natural rate, inflation ' + (p[1] > eqPh()[1] + 0.05 ? 'higher' : p[1] < eqPh()[1] - 0.05 ? 'lower' : 'the same') + ' than at the long-run point';
    }
    var REGION = { inside: 'idle or wasted resources', on: 'every resource used, efficiently', outside: 'out of reach today' };
    function eqPh(){ return G.eq(specNow(), st.ds) || [5, 5]; }

    /* ---------------------------------------------------- changes */
    function clearScen(){ st.sc = null; st.along = null; st.al = st.dal = 0; sSel.value = ''; }
    function setCurve(id, v){ hideCue(true); tourDid('drag'); clearScen(); st.sh[id] = v; st.ds[id] = v; paint(); }
    function setPoint(v){ hideCue(true); tourDid('drag'); clearScen(); st.pt = v; st.dpt = v; paint(); }
    function startDrag(){ dragging = true; cancelAnimationFrame(raf); raf = 0; snap(); }
    function endDrag(){ dragging = false; Object.keys(st.sh).forEach(function(c){ st.sh[c] = Math.round(st.sh[c]); }); if(st.pt != null && st.g === 'phillips') st.pt = Math.round(st.pt * 2) / 2; paint(); ease(); }
    function ptDefault(gid){ if(gid === 'ppc'){ var c = G.find(G.curves({ kind: 'ppc', do: [], names: { x: 'a', y: 'b' } }, {}), 'PPC'); return c.at; } if(gid === 'phillips') return 5; return null; }
    function startOver(){ cancelAnimationFrame(raf); raf = 0; clearScen(); st.sh = {}; st.pt = ptDefault(st.g); }
    function play(id){
      hideCue(true); tourDid('event');
      cancelAnimationFrame(raf); raf = 0;
      // every scenario starts from E1: the curves go back first (at once), then the change plays
      st.sh = {}; st.ds = {}; st.pt = st.dpt = ptDefault(st.g); st.along = null; st.al = st.dal = 0;
      st.sc = id || null;
      var sc = scen();
      xfade();
      if(!sc){ paint(); return; }
      var w = words();
      if(sc.shifts){ var sp = GS.specOf(sc, w, ['shift']); st.sh = G.keyOffsets(sp); }
      else if(sc.along){ st.along = sc.along; st.al = 1; }
      else if(sc.point){ var sp2 = GS.specOf(sc, w, ['point']), kp = GS.keyPoint(sp2); st.pt = st.g === 'ppc' ? Math.hypot(kp[0], kp[1]) : kp[0]; }
      paint(); ease();
    }
    gSel.addEventListener('change', function(){ setGraph(gSel.value, true); });
    sSel.addEventListener('change', function(){ play(sSel.value); });
    resetB.addEventListener('click', function(){ hideCue(true); startOver(); ease(); });
    pracB.addEventListener('click', function(){ hideCue(true); if(practise) practise(st.g); });
    vSw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.view = b.getAttribute('data-v'); xfade(); paint(); });

    function setGraph(id, user){
      cancelAnimationFrame(raf); raf = 0; stopTour();
      var had = cue.active(); if(had) hideCue(false);
      st.g = id; gSel.value = id; st.view = 'main'; st.sh = {}; st.ds = {}; clearScen(); st.pt = st.dpt = ptDefault(id);
      Object.keys(KN).forEach(function(k){ Object.keys(KN[k]).forEach(function(c){ KN[k][c].hide(true); }); });
      fillScen();
      var lk = linkedNow();
      vSw.innerHTML = lk ? '<button type="button" data-v="main" aria-pressed="true">' + esc(GS.SHORT[id]) + '</button><button type="button" data-v="link" aria-pressed="false">' + esc(id === 'adas' ? 'Phillips curves' : 'Mirror market') + '</button>' : '';
      if(user){ try{ var u = new URL(location.href); u.searchParams.set('g', id); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){} }
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    var cue = K.cue(layer, { key: 'apmacro-gsx', text: 'Drag a curve', side: 'right', at: function(){
      var r = Gm && Gm.gv; if(!r) return [0, 0]; var c = G.KINDS[st.g].curves[0], m = E.map(r);
      if(c.shape === 'down') return [m.X(E.xAt('down', st.ds[c.id] || 0, LEVEL.down)) + 26, m.Y(LEVEL.down) + 24];
      return [m.X(7.2 / Math.SQRT2) + 26, m.Y(7.2 / Math.SQRT2) + 24]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var mv = false;
        var ids = {}; Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ ids[c] = 1; });
        Object.keys(ids).forEach(function(c){ var a = st.ds[c] || 0, b = st.sh[c] || 0, d = b - a; if(Math.abs(d) < 0.003){ st.ds[c] = b; return; } mv = true; st.ds[c] = a + d * Math.min(1, 7 * dt); });
        if(st.pt != null){ var dp = st.pt - (st.dpt == null ? st.pt : st.dpt); if(Math.abs(dp) < 0.003) st.dpt = st.pt; else { mv = true; st.dpt += dp * Math.min(1, 7 * dt); } }
        var da = st.al - st.dal; if(Math.abs(da) < 0.003) st.dal = st.al; else { mv = true; st.dal += da * Math.min(1, 5 * dt); }
        paint();
        if(mv) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ st.ds[c] = st.sh[c] || 0; }); st.dpt = st.pt; st.dal = st.al; }
    function settled(){ if(dragging) return false; var ok = true; Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ if(Math.abs((st.ds[c] || 0) - (st.sh[c] || 0)) > 1e-9) ok = false; }); return ok && st.dpt === st.pt && st.dal === st.al; }

    /* ---------------------------------------------------- the scenes */
    // a sign: a word and the way the drawn crossing moved it (↑ ↓ =), or a word alone at the start
    function sign(x, y, word, d, cls, f){
      var t = word + (d ? ' ' + DIRW[d] : ''), w = tw(t, f, 800) + 20, h = f + 12;
      return { bg: '<rect class="gsx-sign ' + (cls || '') + '" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="7"/>', fg: tx(x + w / 2, y + h / 2 + f * 0.36, t, 'gsx-sgt' + (d === 'up' ? ' is-up' : d === 'down' ? ' is-dn' : ''), 'middle', f), w: w, h: h };
    }
    function person(x, y, s, k){ var c = ['is-a', 'is-b', 'is-c', 'is-d'][k % 4]; return '<g class="gsx-pp ' + c + '"><circle cx="' + f1(x) + '" cy="' + f1(y - s * 2.3) + '" r="' + f1(s * 0.55) + '"/><path d="M' + f1(x - s * 0.62) + ' ' + f1(y) + 'L' + f1(x - s * 0.5) + ' ' + f1(y - s * 1.5) + 'Q' + f1(x) + ' ' + f1(y - s * 1.95) + ' ' + f1(x + s * 0.5) + ' ' + f1(y - s * 1.5) + 'L' + f1(x + s * 0.62) + ' ' + f1(y) + 'Z"/></g>'; }
    function building(x, y1, w, h, cls, rows, cols, lit){
      var o = '<rect class="gsx-bld ' + (cls || '') + '" x="' + f1(x) + '" y="' + f1(y1 - h) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="2"/>', n = 0;
      var ww = (w - 6) / cols, wh = Math.min(9, (h - 8) / rows);
      for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){ var on = n < lit; o += '<rect class="gsx-win' + (on ? ' is-lit' : '') + '" x="' + f1(x + 3 + c * ww + ww * 0.18) + '" y="' + f1(y1 - h + 5 + r * (wh + 3)) + '" width="' + f1(ww * 0.64) + '" height="' + f1(wh) + '"/>'; n++; }
      return o;
    }
    function count(q){ return Math.max(0, Math.round(2 * q)); }
    /* the drawn crossing now (E2 when settled, the moving crossing while the curves move) and at the start (E1) */
    function readout(spec){
      var e0 = G.eq(spec, {}), e1 = G.eq(spec, st.ds) || e0, k = G.KINDS[st.g], al = st.along && st.dal > 1e-3;
      if(!k.out || !e0) return null;
      // a movement along a curve: the point X sliding along it is what moved
      if(al){ var c = G.find(G.curves(spec, {}), st.along), x = e0[0] + st.dal * alongSign(); e1 = [x, G.y(c, x)]; }
      var cmp = function(a, b){ return Math.abs(a - b) < 1e-6 ? 'same' : a > b ? 'up' : 'down'; };
      var o = {}; o[k.out.y] = cmp(e1[1], e0[1]); o[k.out.x] = cmp(e1[0], e0[0]);
      return { e0: e0, e1: e1, o: o, any: moved(st.ds) || !!al };
    }
    function scene(S, g, spec, ro){
      var bg = '', fg = '', f = g.phone ? 11.5 : 12.5, W = S.x1 - S.x0, Hs = S.y1 - S.y0, gid = st.g, ph = g.phone;
      var ground = S.y1 - clamp(Hs * 0.2, 16, 110), avail = ground - S.y0 - 30, s = clamp(avail / 90, 0.7, 2.6), z = clamp(s, 1, 1.5);
      // the backdrop: sky, two clouds, far hills, the ground with a road
      bg += '<rect class="gsx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(W) + '" height="' + f1(Hs) + '" rx="12"/>';
      [[0.56, 0.18], [0.8, 0.3]].forEach(function(c, i){ var cx = S.x0 + W * c[0], cy = S.y0 + Hs * c[1] + 8, r = 7 * s; bg += '<path class="gsx-cloud" d="M' + f1(cx - 3 * r) + ' ' + f1(cy) + 'a' + f1(r) + ' ' + f1(r) + ' 0 0 1 ' + f1(1.6 * r) + ' ' + f1(-r) + 'a' + f1(1.3 * r) + ' ' + f1(1.3 * r) + ' 0 0 1 ' + f1(2.4 * r) + ' 0a' + f1(r) + ' ' + f1(r) + ' 0 0 1 ' + f1(1.6 * r) + ' ' + f1(r) + 'Z"/>'; });
      bg += '<path class="gsx-hill" d="M' + f1(S.x0) + ' ' + f1(ground) + 'V' + f1(ground - avail * 0.32) + 'Q' + f1(S.x0 + W * 0.25) + ' ' + f1(ground - avail * 0.55) + ' ' + f1(S.x0 + W * 0.5) + ' ' + f1(ground - avail * 0.3) + 'T' + f1(S.x1) + ' ' + f1(ground - avail * 0.36) + 'V' + f1(ground) + 'Z"/>';
      bg += '<rect class="gsx-ground" x="' + f1(S.x0) + '" y="' + f1(ground) + '" width="' + f1(W) + '" height="' + f1(S.y1 - ground) + '"/>';
      bg += '<rect class="gsx-road" x="' + f1(S.x0) + '" y="' + f1(ground + (S.y1 - ground) * 0.35) + '" width="' + f1(W) + '" height="' + f1((S.y1 - ground) * 0.4) + '"/>';
      var d = ro && ro.any ? ro.o : null, dy = function(w){ return d ? d[w] : null; };
      var signs = [], q = ro ? ro.e1[0] : 5;
      var title = gdef().title, name = tx(S.x0 + 12, S.y0 + 20, ph ? GS.SHORT[gid] : title, 'gsx-sn', 'start', f + 0.5);
      var cx0 = S.x0 + 14, inner = W - 28, room = inner * (ph ? 0.6 : 0.66);
      function tree(x, h){ return '<g class="gsx-tree"><rect x="' + f1(x - 2) + '" y="' + f1(ground - h * 0.45) + '" width="4" height="' + f1(h * 0.45) + '"/><circle cx="' + f1(x) + '" cy="' + f1(ground - h * 0.62) + '" r="' + f1(h * 0.28) + '"/></g>'; }
      function grid(n, x0, x1, yb, sz, gap, draw){ var per = Math.max(1, Math.floor((x1 - x0) / (sz + gap))), o = ''; for(var j = 0; j < n; j++){ var r = Math.floor(j / per), c = j % per; o += draw(x0 + c * (sz + gap), yb - (r + 1) * (sz + gap), sz); } return { svg: o, rows: Math.ceil(n / per) }; }
      var lab = function(x, y, t, a){ fg += tx(x, Math.min(y, S.y1 - 4), t, 'gsx-st', a || 'middle', f); };
      if(gid === 'sd'){
        var good = (words().words || {}).good || 'the good', sw = Math.min(room * 0.62, 150 * s), sh2 = Math.min(avail * 0.8, 92 * s), sx = cx0 + 6, top = ground - sh2, cnt = count(q);
        bg += '<rect class="gsx-stall" x="' + f1(sx) + '" y="' + f1(top + 14 * s) + '" width="' + f1(sw) + '" height="' + f1(sh2 - 14 * s) + '"/>';
        bg += '<rect class="gsx-counter" x="' + f1(sx - 4) + '" y="' + f1(ground - sh2 * 0.42) + '" width="' + f1(sw + 8) + '" height="' + f1(6 * s) + '"/>';
        for(var i = 0; i < 8; i++) bg += '<path class="gsx-awn' + (i % 2 ? ' is-b' : '') + '" d="M' + f1(sx - 8 + i * (sw + 16) / 8) + ' ' + f1(top) + 'h' + f1((sw + 16) / 8) + 'l-2 ' + f1(14 * s) + 'h' + f1(-(sw + 16) / 8 + 4) + 'Z"/>';
        var gd = grid(cnt, sx + 6, sx + sw - 6, ground - sh2 * 0.42, 11 * z, 3, function(x, y, z){ return '<rect class="gsx-sack" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(z) + '" height="' + f1(z) + '" rx="3"/>'; });
        bg += gd.svg;
        for(var b = 0; b < 3; b++) bg += person(sx + sw + 22 * s + b * 16 * s, ground, 7 * s, b);
        bg += tree(cx0 + room * 0.95, 60 * s);
        lab(sx + sw / 2, top + 14 * s + 15, cap(good));
        signs.push(['Price', dy('price'), 'is-y'], [ph ? cnt + ' sold' : 'Sold: ' + cnt + ' bags', dy('quantity'), 'is-x']);
      } else if(gid === 'adas'){
        var lit = Math.round(2.4 * q), nb = ph ? 4 : 6, bw = Math.min(room / nb - 8, 52 * s), total = 0, per2 = Math.ceil(26 / nb);
        for(var b2 = 0; b2 < nb; b2++){ var bh = Math.min(avail * 0.92, 96 * s) * (0.55 + 0.45 * ((b2 * 37) % 5) / 4), nwin = Math.min(per2, 2 * Math.max(2, Math.floor((bh - 8) / 12)));
          bg += building(cx0 + b2 * (bw + 8), ground, bw, bh, 'is-' + (b2 % 3), Math.ceil(nwin / 2), 2, Math.max(0, Math.min(nwin, lit - total))); total += nwin; }
        lit = Math.min(lit, total);
        bg += tree(cx0 + nb * (bw + 8) + 10 * s, 50 * s);
        signs.push(['Price level', dy('price level'), 'is-y'], [ph ? lit + ' lit' : 'Lit windows: ' + lit, dy('output'), 'is-x']);
      } else if(gid === 'money' || gid === 'reserves'){
        var isR = gid === 'reserves', bw2 = Math.min(room * 0.48, 120 * s), bh2 = Math.min(avail * 0.92, 88 * s), bx = cx0 + 4, n3 = count(q), base = ground - bh2 * 0.72;
        bg += '<rect class="gsx-bank" x="' + f1(bx) + '" y="' + f1(base) + '" width="' + f1(bw2) + '" height="' + f1(bh2 * 0.72) + '"/>';
        bg += isR ? '<path class="gsx-roof" d="M' + f1(bx + bw2 * 0.14) + ' ' + f1(base) + 'A' + f1(bw2 * 0.36) + ' ' + f1(bh2 * 0.28) + ' 0 0 1 ' + f1(bx + bw2 * 0.86) + ' ' + f1(base) + 'Z"/>' : '<path class="gsx-roof" d="M' + f1(bx - 4) + ' ' + f1(base) + 'L' + f1(bx + bw2 / 2) + ' ' + f1(ground - bh2) + 'L' + f1(bx + bw2 + 4) + ' ' + f1(base) + 'Z"/>';
        for(var c2 = 0; c2 < 4; c2++) bg += '<rect class="gsx-col" x="' + f1(bx + bw2 * (0.1 + c2 * 0.23)) + '" y="' + f1(base + bh2 * 0.1) + '" width="' + f1(bw2 * 0.09) + '" height="' + f1(bh2 * 0.56) + '"/>';
        var vx = bx + bw2 + 16, vw = Math.min(room - bw2 - 16, 120 * s), vh = Math.min(avail * 0.8, 70 * s);
        bg += '<rect class="gsx-vault" x="' + f1(vx) + '" y="' + f1(ground - vh) + '" width="' + f1(vw) + '" height="' + f1(vh) + '" rx="6"/>';
        var gd2 = grid(n3, vx + 8, vx + vw - 8, ground - 6, 12 * z, 4, function(x, y, w){ return '<rect class="' + (isR ? 'gsx-bar' : 'gsx-bill') + '" x="' + f1(x) + '" y="' + f1(y + w * 0.4) + '" width="' + f1(w) + '" height="' + f1(w * 0.6) + '" rx="1.5"/>'; });
        bg += gd2.svg;
        lab(bx + bw2 / 2, ground + 15, isR ? 'Central bank' : 'Bank');
        lab(vx + vw / 2, ground - vh - 6, isR ? 'Reserves' : 'Money');
        signs.push([isR ? 'Policy rate' : 'Interest rate', dy(isR ? 'policy rate' : 'nominal interest rate'), 'is-y'], [ph ? n3 + (isR ? ' bars' : ' stacks') : (isR ? 'Reserves: ' + n3 + ' bars' : 'Money: ' + n3 + ' stacks'), dy(isR ? 'quantity of reserves' : 'quantity of money'), 'is-x']);
      } else if(gid === 'lf'){
        var n4 = count(q);
        for(var p = 0; p < 3; p++) bg += person(cx0 + 10 * s + p * 16 * s, ground, 7.5 * s, p);
        var bk = cx0 + 62 * s, bkw = Math.min(room * 0.36, 90 * s), bkh = Math.min(avail * 0.8, 74 * s);
        bg += '<rect class="gsx-bank" x="' + f1(bk) + '" y="' + f1(ground - bkh) + '" width="' + f1(bkw) + '" height="' + f1(bkh) + '"/>';
        bg += grid(n4, bk + 6, bk + bkw - 6, ground - 2, 9 * z, 2, function(x, y, w){ return '<circle class="gsx-coin" cx="' + f1(x + w / 2) + '" cy="' + f1(y + w / 2) + '" r="' + f1(w / 2) + '"/>'; }).svg;
        var cr = bk + bkw + 26 * s, crh = Math.min(avail * 0.95, 96 * s);
        bg += '<path class="gsx-crane" d="M' + f1(cr) + ' ' + f1(ground) + 'V' + f1(ground - crh) + 'H' + f1(cr + 54 * s) + 'M' + f1(cr) + ' ' + f1(ground - crh + 8) + 'L' + f1(cr + 16) + ' ' + f1(ground - crh) + 'M' + f1(cr + 48 * s) + ' ' + f1(ground - crh) + 'V' + f1(ground - crh * 0.55) + '"/>';
        bg += building(cr + 10 * s, ground, 46 * s, crh * 0.42, 'is-1', 2, 2, 0);
        lab(cx0 + 26 * s, ground + 15, 'Savers'); lab(bk + bkw / 2, ground - bkh + 16, 'Lent'); lab(cr + 30 * s, ground + 15, 'Borrowers');
        signs.push(['Real interest rate', dy('real interest rate'), 'is-y'], [ph ? n4 + ' lent' : 'Lent: ' + n4 + ' coins', dy('quantity of loanable funds'), 'is-x']);
      } else if(gid === 'phillips'){
        var pp = ptAt(st.dpt) || eqPh(), un = Math.max(0, Math.round(2 * pp[0])), e0p = G.eq(spec, {}) || [5, 5];
        var jc = Math.min(room * 0.36, 100 * s), jh = Math.min(avail * 0.8, 70 * s);
        bg += '<rect class="gsx-bank is-job" x="' + f1(cx0) + '" y="' + f1(ground - jh) + '" width="' + f1(jc) + '" height="' + f1(jh) + '"/>';
        lab(cx0 + jc / 2, ground - jh - 6, 'Job center');
        var stp = Math.min(13 * s, (room - jc - 20) / Math.max(1, un));
        for(var u = 0; u < un; u++) bg += person(cx0 + jc + 12 + u * stp, ground, 6 * s, u);
        var anyP = Math.abs(pp[0] - e0p[0]) > 1e-6 || Math.abs(pp[1] - e0p[1]) > 1e-6, dir2 = function(a, b){ return a > b + 1e-6 ? 'up' : a < b - 1e-6 ? 'down' : 'same'; };
        signs.push(['Inflation', anyP ? dir2(pp[1], e0p[1]) : null, 'is-y'], [ph ? un + ' seeking' : 'Job seekers: ' + un, anyP ? dir2(pp[0], e0p[0]) : null, 'is-x']);
      } else if(gid === 'forex'){
        var nm = (words().words || {}), cur = nm.cur || 'currency', n5 = count(q), sea = ground - avail * 0.34;
        bg += '<rect class="gsx-sea" x="' + f1(S.x0) + '" y="' + f1(sea) + '" width="' + f1(W) + '" height="' + f1(S.y1 - sea) + '"/>';
        var shl = Math.min(room * 0.3, 100 * s); bg += '<path class="gsx-land" d="M' + f1(S.x0) + ' ' + f1(sea - 4) + 'H' + f1(S.x0 + shl) + 'Q' + f1(S.x0 + shl + 18) + ' ' + f1(sea + 20) + ' ' + f1(S.x0 + shl - 6) + ' ' + f1(S.y1) + 'H' + f1(S.x0) + 'Z"/>';
        bg += building(S.x0 + 12, sea - 4, Math.min(shl * 0.4, 34 * s), Math.min(avail * 0.5, 46 * s), 'is-0', 2, 2, 2) + building(S.x0 + 18 + Math.min(shl * 0.4, 34 * s), sea - 4, Math.min(shl * 0.36, 30 * s), Math.min(avail * 0.4, 36 * s), 'is-1', 2, 2, 1);
        var len = Math.min(room - shl - 20, 170 * s), hx = S.x0 + shl + 22, hh = 12 * s;
        bg += '<path class="gsx-hull" d="M' + f1(hx) + ' ' + f1(sea + 6) + 'H' + f1(hx + len) + 'L' + f1(hx + len - hh) + ' ' + f1(sea + 6 + hh) + 'H' + f1(hx + hh * 0.5) + 'Z"/>';
        bg += grid(n5, hx + 6, hx + len - 8, sea + 6, 10 * z, 2, function(x, y, w){ return '<rect class="gsx-crate" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(w) + '" rx="1.2"/>'; }).svg;
        lab(S.x0 + shl / 2, sea + 20, nm.home || 'Home');
        signs.push(['Value of the ' + cur, dy('value of the currency'), 'is-y'], [ph ? n5 + ' crates' : 'Traded: ' + n5 + ' crates', dy('quantity of the currency'), 'is-x']);
      } else if(gid === 'ppc'){
        var px0 = ptAt(st.dpt) || [5, 5], nx = Math.max(0, Math.round(px0[0])), ny = Math.max(0, Math.round(px0[1])), rg = G.region(spec, st.ds, px0), nmz = (spec.names || {});
        var isl = Math.min(room, 240 * s), ix = cx0, ih = Math.min(avail * 0.85, 80 * s);
        bg += '<path class="gsx-island" d="M' + f1(ix) + ' ' + f1(ground + 4) + 'Q' + f1(ix + isl * 0.08) + ' ' + f1(ground - ih) + ' ' + f1(ix + isl * 0.5) + ' ' + f1(ground - ih) + 'Q' + f1(ix + isl * 0.92) + ' ' + f1(ground - ih) + ' ' + f1(ix + isl) + ' ' + f1(ground + 4) + 'Z"/>';
        var hw = (isl - 40) / 2;
        bg += grid(nx, ix + 16, ix + 16 + hw, ground - 2, 11 * z, 3, function(x, y, w){ return '<rect class="gsx-gx" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(w) + '" rx="2"/>'; }).svg;
        bg += grid(ny, ix + 24 + hw, ix + 24 + 2 * hw, ground - 2, 11 * z, 3, function(x, y, w){ return '<circle class="gsx-gy" cx="' + f1(x + w / 2) + '" cy="' + f1(y + w / 2) + '" r="' + f1(w / 2) + '"/>'; }).svg;
        var wx = (nmz.x || 'Good A').toLowerCase(), wy = (nmz.y || 'Good B').toLowerCase(); if(ph){ wx = wx.split(' ')[0]; wy = wy.split(' ')[0]; } lab(ix + 16, ground + 15, nx + ' ' + wx, 'start'); lab(ix + 24 + 2 * hw, ground + 15, ny + ' ' + wy, 'end');
        signs.push([rg === 'on' ? 'On the curve' : rg === 'inside' ? 'Inside' : 'Outside', null, 'is-' + rg], [ph ? (rg === 'outside' ? 'Out of reach' : rg === 'on' ? 'Efficient' : 'Idle resources') : cap(REGION[rg]), null, 'is-' + rg]);
      }
      // the signs on the right, stacked, never over the drawing
      var sx0 = S.x1 - 10, syy = S.y0 + 10;
      var built = signs.map(function(x){ return sign(0, 0, x[0], x[1], x[2], f); });
      var maxW = Math.max.apply(null, built.map(function(b){ return b.w; }));
      built.forEach(function(b, i){ var s1 = sign(sx0 - b.w, syy + i * (b.h + 8), signs[i][0], signs[i][1], signs[i][2], f); bg += s1.bg; fg += s1.fg; });
      fg = name + fg;
      return { bg: bg, fg: fg, signW: maxW };
    }

    /* ---------------------------------------------------- paint */
    function paint(){
      if(!Gm) return;
      var g = Gm, set = settled(), spec = specNow(), k = G.KINDS[st.g], sc = scen(), ph = g.phone;
      var two = g.two, lk = linkedNow(), showMain = two || !lk || st.view === 'main', showLink = !!lk && (two || st.view === 'link');
      var ro = readout(spec);
      var sn = scene(g.scene, g, spec, ro);
      setH(gBg, sn.bg); setH(gFg, sn.fg);
      var stt = { shifts: st.ds }, mv = moved(st.ds), out = '';
      if(set && mv && k.eq) stt.eq = G.eq(spec, st.ds);
      if(st.g === 'ppc' || st.g === 'phillips'){ var pp = ptAt(st.dpt); if(pp && (st.g === 'ppc' || Math.abs(pp[0] - eqPh()[0]) > 0.15)) stt.point = pp; }
      if(st.along && st.dal > 1e-3){ var c = G.find(G.curves(spec, {}), st.along), e0 = G.eq(spec, {}) || [5, 5], xx = e0[0] + st.dal * alongSign(); stt.point = [xx, G.y(c, xx)]; }
      if(showMain) out += lrasLeft(E.graph(spec, stt, g.gv, { label: GS.SHORT[st.g] + ' graph', cls: 'gsx-gv gsx-k-' + st.g + (set ? '' : ' gsx-mv') }), st.ds);
      if(showLink){ var ls = lk.state; if(!set) delete ls.eq; out += E.graph(lk.spec, ls, two ? g.gl : g.gv, { label: st.g === 'adas' ? 'Phillips curves, linked' : 'The mirror market', cls: 'gsx-gl gsx-k-' + lk.spec.kind + (set ? '' : ' gsx-mv') });
        if(two) out += tx(g.gl.x + g.gl.w / 2, g.gl.y + g.gl.w * 300 / 320 + 22, st.g === 'adas' ? 'Linked: AD moves the economy along SRPC' : 'The mirror: buying one currency is selling the other', 'gsx-note', 'middle', 12); }
      setH(gGr, out);
      // the knobs of this graph only, on the main graph only
      var kn = knobsOf(st.g);
      Object.keys(KN).forEach(function(gid){ if(gid !== st.g) Object.keys(KN[gid]).forEach(function(c){ KN[gid][c].hide(true); }); });
      Object.keys(kn).forEach(function(c){ kn[c].hide(!showMain); if(showMain){ if(c === '_pt'){ if(!dragging) kn[c].value(st.dpt); } else if(!dragging) kn[c].value(st.ds[c] || 0); kn[c].place(); } });
      // the controls on the picture
      var top1 = 6;
      gPick.style.left = '8px'; gPick.style.top = top1 + 'px';
      if(ph){ sPick.style.left = '8px'; sPick.style.top = (top1 + 50) + 'px'; resetB.style.right = '8px'; resetB.style.top = top1 + 'px'; }
      else { sPick.style.left = (8 + gPick.offsetWidth + 12) + 'px'; sPick.style.top = top1 + 'px'; resetB.style.right = '8px'; resetB.style.top = top1 + 'px'; }
      pracB.style.right = '8px'; pracB.style.top = (g.H - 46) + 'px';
      vSw.hidden = !lk || two;
      if(lk && !two){ vSw.style.left = '50%'; vSw.style.transform = 'translateX(-50%)'; vSw.style.top = g.sw.y + 'px'; [].forEach.call(vSw.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === st.view)); }); }
      // the cause line, from what is drawn
      var parts = [], take = null, w = words().words;
      var dirParts = Object.keys(st.ds).filter(function(c){ return Math.abs(st.ds[c]) > 1e-6; }).map(function(c){ var cv = G.find(G.curves(spec, {}), c), dw = G.dirWord(cv.shape, st.sh[c] > 0 || (st.sh[c] === 0 && st.ds[c] > 0) ? 1 : -1); return { t: curveShort(c) + ' ' + dw, role: FAM[c], say: G.curveName(c) + ' shifts ' + dw }; });
      var outs = function(o){ return k.out ? [k.out.y, k.out.x].filter(function(x){ return o[x]; }).map(function(x){ return { t: WORD[x] + ' ' + DIRW[o[x]], role: 'e', say: (WORD[x] || x).toLowerCase() + ' ' + (o[x] === 'up' ? 'higher' : o[x] === 'down' ? 'lower' : 'the same') }; }) : []; };
      if(sc) parts.push({ t: ph ? shortTitle(sc) : sc.title, role: 'ev' });
      if(!set) parts.push({ t: 'moving…', role: 'muted' });
      else if(sc && sc.along){ var cv2 = G.curveName(sc.along); parts.push({ t: (/falls/.test(sc.cause) ? (ph ? 'price ↓' : (st.g === 'sd' ? 'price' : 'price level') + ' ↓') : (ph ? 'price ↑' : (st.g === 'sd' ? 'price' : 'price level') + ' ↑')), role: 'e' }, { t: 'along ' + curveShort(sc.along), role: FAM[sc.along], say: 'a movement along ' + cv2 + ', no shift' }, { t: (ph ? 'X ' : (st.g === 'sd' ? (sc.along === 'D' ? 'quantity demanded ' : 'quantity supplied ') : (sc.along === 'AD' ? 'real GDP demanded ' : 'real GDP supplied '))) + (alongSign() > 0 ? '↑' : '↓'), role: 'e' });
        take = GS.fill((sc.why || [])[0] || '', w); }
      else if(sc && sc.point){ var p2 = ptAt(st.dpt); if(st.g === 'ppc'){ var rg = G.region(spec, {}, p2); parts.push({ t: 'X ' + (rg === 'on' ? 'on' : rg) + ' the PPC', role: 'p' }, { t: REGION[rg], role: 'muted' }); }
        else parts.push({ t: 'along SRPC to B', role: 'd' }, { t: 'Unemployment ' + (p2[0] < 5 ? '↓' : '↑'), role: 'e' }, { t: 'Inflation ' + (p2[1] > 5 ? '↑' : '↓'), role: 'e' });
        take = 'Point ' + (sc.pointLabel || 'X') + ' is ' + GS.fill(sc.pointWhy || '', w); }
      else if(mv){
        parts = parts.concat(dirParts);
        if(ro) parts = parts.concat(outs(ro.o).filter(function(x){ return !/=$/.test(x.t) || true; }));
        if(sc){ take = GS.fill((sc.why || [])[0] || '', w); if(ro && ro.o) take += ' ' + GS.outcomeText(st.g, ro.o, spec.names); }
        else if(ro) take = cap(dirParts.map(function(x){ return x.say; }).join(' and ')) + ': at E2 ' + [k.out.y, k.out.x].map(function(x){ return 'the ' + (x === 'output' ? 'real output' : x) + ' is ' + (ro.o[x] === 'up' ? 'higher' : ro.o[x] === 'down' ? 'lower' : 'the same'); }).join(' and ') + ' than at E1. A shift comes from a change that is not on an axis.';
        else take = cap(dirParts.map(function(x){ return x.say; }).join(' and ')) + '.';
      }
      else if(st.g === 'ppc' || st.g === 'phillips'){ var p3 = ptAt(st.dpt); if(st.g === 'ppc'){ var rg2 = G.region(spec, st.ds, p3); parts.push({ t: 'X ' + (rg2 === 'on' ? 'on' : rg2) + ' the PPC', role: 'p' }, { t: REGION[rg2], role: 'muted' }); } else if(Math.abs(p3[0] - 5) > 0.15) parts.push({ t: 'B along SRPC', role: 'd' }, { t: 'Unemployment ' + (p3[0] < 5 ? '↓' : '↑'), role: 'e' }, { t: 'Inflation ' + (p3[1] > 5 ? '↑' : '↓'), role: 'e' }); else parts.push({ t: 'At the natural rate', role: 'l' }, { t: ph ? 'drag a curve or B' : 'drag a curve, or point B', role: 'muted' }); }
      else parts.push({ t: ph ? 'E1: the start' : 'E1: where the curves cross', role: 'e' }, { t: ph ? 'drag a curve' : 'drag a curve, or pick a change', role: 'muted' });
      cause.set(parts);
      if(take && set) cause.take(take);
      var gw = GS.SHORT[st.g] + ' graph. ' + G.describe(spec, stt);
      sayAll(gw + ' ' + cause.text());
      if(cue.active()) cue.place();
    }
    // which way the point slides along the curve: a higher price moves buyers left along a falling curve, sellers right
    function alongSign(){ var sc = scen(); if(!sc || !sc.along) return 0; var down = G.find(G.curves(specNow(), {}), sc.along).shape === 'down', rises = !/falls/.test(sc.cause); return (down === rises) ? -1 : 1; }
    /* LRAS (and LRPC) labeled left of their own line, at the top: on the right, a shifted SRAS2 runs up through the
       label once the shared label spreader moves it down a line (review). B.L + at / 10 * B.PW is the line's x. */
    function lrasLeft(str, ds){
      var B = G.BOX;
      return str.replace(/<text class="mac-gr-clabel([^"]*ek-c-(LRAS|LRPC)[^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="start">/g, function(m0, cls, id){
        var c = G.find(G.curves(specNow(), ds), id); if(!c || Math.abs(ds[id] || 0) > 1e-6) return m0;
        return '<text class="mac-gr-clabel' + cls + '" x="' + (B.L + c.at / 10 * B.PW - 6).toFixed(1) + '" y="' + (B.T + 14).toFixed(1) + '" text-anchor="end">';
      });
    }
    function shortTitle(sc){ var t = sc.title; return t.length > 24 ? t.replace(/^(Limited|Ample) reserves: /, '').replace(/^Fight (a recession|inflation): /, '').slice(0, 26) : t; }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [gPick, sPick, resetB, vSw, pracB].forEach(function(e){ e.classList.toggle('is-ph', Gm.phone); });
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c ? (c.knob || c.el.querySelector('.tk2-knob') || c.el) : sceneBox; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var first = knobsOf(st.g)[G.KINDS[st.g].curves[0].id];
      var steps = [
        { id: 'drag', text: 'Drag a curve (or tab to its knob and use the arrow keys). It shifts one step at a time, the way the exam draws a shift.', target: function(){ return knobEl(first); } },
        { id: 'event', text: 'Or pick what happens: the change plays on the graph, with the curve it shifts and the new equilibrium E2.', target: function(){ return sSel; } },
        { id: 'read', text: 'Read the result: the dashed lines from E2 meet the axes, the signs in the picture and the line under it say what rose and what fell.', target: function(){ return cause.el; } }];
      tour = K.tour({ key: 'apmacro-gsx', label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      var g = gdef(), k = G.KINDS[g.id], sp = specNow();
      var rows = (g.shifters || []).map(function(s){ return '<tr><th scope="row">' + esc(curveShort(s.curve)) + '<span class="gsx-cname"> ' + esc(G.curveName(s.curve)) + '</span></th><td><ul>' + s.list.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></td></tr>'; }).join('');
      ref.innerHTML = '<p class="gsx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">' + esc(g.title) + '</h3><p>' + esc(g.shows) + '</p>' +
        '<h3 class="ls-h">The axes</h3><p>Vertical: <b>' + esc(G.labelText(k.y, sp.names)) + '</b>. Horizontal: <b>' + esc(G.labelText(k.x, sp.names)) + '</b>. ' + esc(g.axes) + '</p>' +
        '<h3 class="ls-h">What shifts each curve</h3><div class="table-wrap" tabindex="0" role="region" aria-label="What shifts each curve"><table class="ls-tbl gsx-tbl"><tbody>' + rows + '</tbody></table></div>' +
        '<h3 class="ls-h">Shift or movement along</h3><p>' + esc(g.movement) + '</p>' + (g.link ? '<p>' + esc(g.link) + '</p>' : '') +
        '<h3 class="ls-h">The picture</h3><p>The signs in the scene read the crossing drawn on the graph: an arrow up means E2 is higher on that axis than E1. The counts (bags, windows, stacks, bars, coins, crates, people) are twice the quantity at the crossing in the graph’s steps, so they rise and fall with it; they are not real amounts. The graphs have no numbers, as on the exam.</p>' +
        '<h3 class="ls-h">How Test yourself grades a graph</h3><p>Point by point, the way readers score it: both axes and every curve labeled, the right curve shifted the right way, the new equilibrium E2 where the curves cross now, and what is true at E2. Where the exam accepts two ways to draw a change (a budget deficit as more demand for loanable funds or less supply; a capital flow on either side of the currency market), either earns the point. A PPC’s two goods can go on either axis.</p>' +
        '<p class="ls-sub">Explore draws every graph for everyone. In Test yourself the PPC, supply and demand, and shift or movement drills are free; the other graphs’ drills are part of Premium.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FONT = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cue.show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; dragging = false; snap(); stopTour(); hideCue(false); paint(); }
    }
    st.pt = st.dpt = ptDefault(st.g);
    fillScen(); gSel.value = st.g; refHtml();
    (function(){ var lk = linkedNow(); vSw.innerHTML = lk ? '<button type="button" data-v="main" aria-pressed="true">' + esc(GS.SHORT[st.g]) + '</button><button type="button" data-v="link" aria-pressed="false">' + esc(st.g === 'adas' ? 'Phillips curves' : 'Mirror market') + '</button>' : ''; })();
    window.__gsx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf; }, readout: function(){ return readout(specNow()); }, ptAt: function(v){ return ptAt(v); }, spec: specNow,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; dragging = false;
        if(o.g && o.g !== st.g) setGraph(o.g);
        if(o.view){ st.view = o.view; }
        if(o.sc !== undefined){ sSel.value = o.sc || ''; play(o.sc); }
        if(o.sh){ clearScen(); st.sh = JSON.parse(JSON.stringify(o.sh)); }
        if(o.pt !== undefined){ st.pt = o.pt; }
        if(o.reset) startOver();
        snap(); layoutNow(true); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }
  /* ======================================================= test yourself */
  function seedFromUrl(){ try{ var m = /[?&#]seed=(\d+)/.exec(location.search + location.hash); if(m) return +m[1]; }catch(e){} return 0; }
  function fresh(){ return 10000 + Math.floor(Math.random() * 89999); }
  function quiz(host, data, want){
    var contexts = (data.contexts || []).filter(function(c){ return GS.typesOf(c, data).length; });
    var gid = T.nid('gsq'), code = seedFromUrl(), ctxSel = '', kind = '';
    var fr = T.frame(host, data, { noun: 'drill', hid: gid + '-h', howTitle: 'How this drill works', moreHint: 'the graph and the kind of problem' });
    var area = fr.area, s = T.studioOf(host), only = { mode: 'quiz' };
    var stage = el('div', 'ls-drill-stage gs-qstage'), why = el('div', 'ls-sec ls-drill-why'), det = el('div', 'ls-sec ls-drill-det');
    var bar = el('div', 'gs-qbar');
    function ctxName(c){ return c.id === 'move' ? 'Shift or movement (supply and demand)' : GS.SHORT[c.graph] + (locked(c.topic) ? ' (Premium)' : ''); }
    bar.innerHTML = '<label for="' + gid + '-g">Graph</label><select class="bt-select" id="' + gid + '-g"><option value="">Any graph</option>' + contexts.map(function(c){ return '<option value="' + c.id + '">' + esc(ctxName(c)) + '</option>'; }).join('') + '</select>';
    var gsel = bar.querySelector('select');
    var kinds = KIND_LABEL.filter(function(k){ return contexts.some(function(c){ return GS.typesOf(c, data).indexOf(k.value) > -1; }); });
    T.kindPicker(fr.pick, { label: 'Kind of problem', options: kinds, onChange: function(v){ kind = v; code = 0; draw(true); } });
    if(s){
      s.add('stage', stage, only); s.add('why', why, only); s.add('details', det, only);
      var more = host.querySelector(':scope > .cd-more'), about = host.querySelector(':scope > .bt-about');
      area.classList.add('ls-drill');
      fr.pick.insertBefore(bar, fr.pick.firstChild);
      s.add('dock', area, only);
      if(more) s.add('details', more, only);
      if(about){ about.open = true; s.add('about', about, only); }
    } else { fr.pick.insertBefore(bar, fr.pick.firstChild); }
    gsel.addEventListener('change', function(){ ctxSel = gsel.value; code = 0; draw(true); });
    // Standard frame: the graph is the stage's picker in Test yourself (the kind stays in More options).
    var std = T.isStd(s);
    if(std) T.selectPicker(s, gsel, { mode: 'quiz', label: 'Graph', hide: gsel.parentNode });

    /* The code says which context and kind: (context index * 4 + kind) * 100000 + seed. */
    function decode(n){
      var hi = Math.floor(n / 100000), ci = Math.floor(hi / 4), ki = hi % 4, c = contexts[ci] || null, k = ['', 'draw', 'shift', 'move'][ki] || '';
      if(c && k && GS.typesOf(c, data).indexOf(k) < 0) k = '';
      return { ctx: c, kind: k, seed: n };
    }
    function encode(ctx, k, r){ return (contexts.indexOf(ctx) * 4 + ['', 'draw', 'shift', 'move'].indexOf(k)) * 100000 + r; }
    function choose(){
      var ok = contexts.filter(function(c){ return (!ctxSel || c.id === ctxSel) && (!kind || GS.typesOf(c, data).indexOf(kind) > -1); });
      if(!ctxSel){ var free = ok.filter(function(c){ return !locked(c.topic); }); if(free.length) ok = free; }
      if(!ok.length) ok = contexts.filter(function(c){ return !kind || GS.typesOf(c, data).indexOf(kind) > -1; });
      var r = fresh(), ctx = ok[Math.floor(Math.random() * ok.length)];
      return encode(ctx, kind && GS.typesOf(ctx, data).indexOf(kind) > -1 ? kind : '', r);
    }
    function pick(gr){
      var c = contexts.filter(function(x){ return x.graph === gr && x.id !== 'move'; })[0];
      if(c){ ctxSel = c.id; gsel.value = c.id; code = 0; draw(true); }
    }
    function gate(ctx){
      var c = core(), g = c && c.gate ? c.gate('tools', SLUG, ctx.topic) : '';
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h" tabindex="-1">' + esc(GS.SHORT[ctx.graph]) + ' drills are part of Premium</h2></div>' + (g || '<p>These drills are part of Premium.</p>') +
        '<p class="bt-small">The PPC, supply and demand, and shift-or-movement drills are free, and Explore draws every graph.</p><div class="bt-actions"><button type="button" class="btn-press sm ls-btn ls-pri gs-free">Practice supply and demand</button></div>';
      area.querySelector('.gs-free').addEventListener('click', function(){ ctxSel = 'sd'; gsel.value = 'sd'; code = 0; draw(true); });
      var w0 = GS.namesFor(ctx.graph, null, data), sp0 = { kind: ctx.graph, do: [] };
      if(w0.names) sp0.names = w0.names;
      stage.innerHTML = '<figure class="gs-qfig"><div class="gs-host"><div class="mac-gr-stage">' + G.svg(sp0, {}) + '</div></div></figure>'; why.innerHTML = ''; det.innerHTML = '';
      if(s){ s.caption('The PPC and supply-and-demand drills are free, and Explore draws this graph for everyone.', 'quiz'); s.pills([{ html: 'Premium', tone: 'accent' }], 'left', 'quiz'); }
      if(std){ s.done(false, 'quiz'); s.task({ kicker: 'Test yourself', title: esc(GS.SHORT[ctx.graph]) + ' drills are part of Premium', todo: 'Pick another graph above, or practice supply and demand.' }, 'quiz'); }
    }

    function draw(focus){
      if(!code) code = choose();
      var d = decode(code);
      if(!d.ctx){ code = choose(); d = decode(code); }
      if(gsel.value !== (ctxSel || '')) gsel.value = ctxSel || '';
      if(locked(d.ctx.topic)){ gate(d.ctx); return; }
      var r = M.rng(d.seed), p = GS.generate(r, d.ctx, d.kind || undefined, data), results = [], resp = { shifts: {}, eq: null, point: null, labels: {} }, firsts = {};
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h" tabindex="-1">' + esc(GS.SHORT[p.graph]) + ': ' + esc(p.type === 'move' ? 'shift or movement' : p.type === 'draw' ? 'draw it' : 'shift it') + '</h2><p class="bt-code">Problem code <b>' + code + '</b> <a href="?seed=' + code + '">Link to this problem</a></p></div>' +
        '<div class="bt-context">' + p.text + '</div><div class="cd-steps"></div><div class="bt-solution" hidden></div><div class="bt-next"></div>';
      var fig = el('figure', 'gs-qfig'), rub = el('ol', 'gs-rubric'), gh = el('div', 'gs-host gs-qhost');
      rub.setAttribute('aria-label', 'Rubric points');
      fig.appendChild(rub); fig.appendChild(gh);
      var steps = area.querySelector('.cd-steps'), mnt = null;
      if(s){
        stage.innerHTML = ''; stage.appendChild(fig);
        det.innerHTML = '<h3 class="ls-title-l">This problem</h3>'; det.appendChild(area.querySelector('.bt-context').cloneNode(true)); det.appendChild(area.querySelector('.bt-code'));
        area.querySelector('.bt-context').classList.add('sr-only');
        area.querySelector('.bt-prob-head h2').classList.add('sr-only');
        why.innerHTML = '<h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here once every step is answered.</p>';
        s.caption(esc(p.setting ? p.setting + ' ' : '') + esc(p.cause), 'quiz'); s.pills([], 'left', 'quiz');
        if(std){ s.done(false, 'quiz'); s.task({ kicker: 'Test yourself', title: esc(GS.SHORT[p.graph]) + ': ' + esc(p.type === 'move' ? 'shift or movement' : p.type === 'draw' ? 'draw it' : 'shift it'), todo: 'Score each rubric point in turn, then Check.' }, 'quiz'); }
      } else area.insertBefore(fig, steps);
      function paintRubric(cur){
        rub.innerHTML = p.steps.map(function(x, i){
          var st = firsts[x.key], cls = st === true ? 'is-ok' : st === false ? 'is-no' : i === cur ? 'is-cur' : '';
          return '<li class="' + cls + '"><span class="gs-rk" aria-hidden="true">' + (st === true ? '✓' : st === false ? '✕' : i + 1) + '</span>' + esc(TASK[x.key]) + '<span class="sr-only">' + (st === true ? ': right the first time' : st === false ? ': not right the first time' : i === cur ? ': now' : '') + '</span></li>';
        }).join('');
      }
      /* The graph as one step shows it: only that step's controls are live. */
      function show(i){
        var x = p.steps[i] || {}, t = x.task, d2 = [];
        if(t === 'labels') d2 = ['label'];
        else if(t === 'shift') d2 = ['shift'];
        else if(t === 'equilibrium') d2 = ['shift', 'equilibrium'];
        else if(t === 'point') d2 = ['point'];
        var sp = { kind: p.spec.kind, do: d2, names: p.spec.names, pointLabel: p.spec.pointLabel };
        if(p.spec.start) sp.start = p.spec.start;
        if(t === 'equilibrium') sp.movable = [];
        if(!sp.names) delete sp.names;
        mnt = G.mount(gh, sp, { readonly: !t });
        var st = { shifts: resp.shifts, eq: t === 'equilibrium' ? (resp.eq || G.eq(p.spec, {})) : resp.eq, point: resp.point, labels: t === 'labels' ? {} : resp.labels };
        mnt.set(st);
        var rs = gh.querySelector('.mac-gr-reset');
        if(rs && t !== 'labels' && t !== 'shift' && t !== 'point') rs.remove();
        return mnt;
      }
      /* A PPC drawn with its two goods on the other axes is a correct PPC too (no second defensible answer): the
         labels are graded as if put back, and the note says either way is right. */
      var swapped = false;
      function ppcSwap(L){
        swapped = false;
        if(p.graph !== 'ppc' || !L || L.x !== 'goodY' || L.y !== 'goodX') return L;
        var o = {}; for(var k0 in L) o[k0] = L[k0]; o.x = 'goodX'; o.y = 'goodY'; swapped = true; return o;
      }
      /* Every wrong label is marked on its own menu (red outline and a word under it, not only for a screen reader);
         returns the names of the wrong slots, the first one first. */
      function markLabels(form, L){
        var k = G.KINDS[p.graph], out = [], fixed = ppcSwap(L || {});
        (form.querySelectorAll('select[data-slot]') || []).forEach(function(sel){
          var slot = sel.getAttribute('data-slot'), want = slot === 'x' || slot === 'y' ? k[slot] : slot, wrong = (fixed[slot] || '') !== want;
          var wrap = sel.closest('.mac-gr-label') || sel.parentNode, tag = wrap.querySelector('.gs-lbad');
          sel.classList.toggle('gs-bad', wrong); sel.setAttribute('aria-invalid', String(wrong));
          if(wrong){ if(!tag){ tag = el('span', 'gs-lbad'); wrap.appendChild(tag); } tag.textContent = fixed[slot] ? 'Not this one' : 'Choose one'; out.push(slot === 'x' ? 'the horizontal axis' : slot === 'y' ? 'the vertical axis' : 'the label of ' + G.curveName(slot)); }
          else if(tag) tag.remove();
        });
        return out;
      }
      function step(i){
        if(i >= p.steps.length) return finish();
        var x = p.steps[i], sid = gid + '-s' + i, tries = 0, done = false;
        paintRubric(i);
        var g2 = show(i);
        var f = el('form', 'bt-part cd-step gs-step');
        f.setAttribute('novalidate', ''); f.setAttribute('aria-labelledby', sid + '-l');
        var head = '<p class="cd-label" id="' + sid + '-l"><span class="cd-n">Step ' + (i + 1) + ' of ' + p.steps.length + '</span> ' + esc(x.label) + '</p>' + (x.hint && !std ? '<p class="bt-small gs-hint">' + esc(x.hint) + '</p>' : '');
        var body = '';
        if(x.kind === 'choice'){
          var ord = x.fixed ? x.options.map(function(o, k){ return k; }) : window.ApMacroQuestions.shuffle(x.options.map(function(o, k){ return k; }));
          body = '<fieldset class="cd-opts"><legend class="sr-only">' + esc(x.label) + '</legend>' + ord.map(function(k){
            return '<div class="bt-radio cd-opt"><input type="radio" name="' + sid + '" id="' + sid + '-o' + k + '" value="' + k + '"><label for="' + sid + '-o' + k + '">' + esc(x.options[k]) + '</label></div>';
          }).join('') + '</fieldset>';
        } else body = '<div class="gs-stepctl"></div>';
        f.innerHTML = head + body + '<div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div>';
        steps.appendChild(f);
        if(x.kind === 'graph') liftControls(gh, f.querySelector('.gs-stepctl'));
        var fb = f.querySelector('.cd-fb');
        // Standard frame: the step's hint behind Hint, the answer after one wrong Check.
        var lad = T.stepLadder(s, f, x.hint ? esc(x.hint) : '', function(){ reveal(); });
        f.addEventListener('submit', function(e){ e.preventDefault(); check(); });
        function lockStep(){ if(lad && lad.row.parentNode) lad.row.parentNode.removeChild(lad.row); done = true; f.querySelectorAll('input').forEach(function(q){ q.disabled = true; }); if(g2 && g2.lock) g2.lock(); }
        function next(right){
          if(firsts[x.key] === undefined) firsts[x.key] = right;
          results.push({ id: SLUG + ':' + p.ctx + ':' + x.key, correct: right, topic: (data.partTopics && data.partTopics[x.key]) || p.topic, practice: x.practice, level: x.level || 'apply', diff: 2, group: x.key });
          f.querySelector('.bt-actions').innerHTML = '';
          paintRubric(i + 1);
          step(i + 1);
          var nx = steps.lastElementChild;
          if(nx && nx !== f){ var q = nx.querySelector('input:not([disabled]), select:not([disabled]), .mac-gr-handle'); if(q) q.focus(); }
        }
        // Grade the whole graph so far, then read this step's rubric point.
        function grade(cur){
          // Long-run growth: LRAS alone, the right way, earns the shift point as readers usually score it; the rest of
          // the problem follows the keyed graph (LRAS and SRAS), and the note says SRAS shifts with it (review).
          if(x.task === 'shift' && p.lrasAlone){
            var want = G.keyOffsets(p.spec), mv = Object.keys(cur.shifts || {}).filter(function(c){ return Math.abs(cur.shifts[c]) > 1e-9; });
            if(mv.length === 1 && mv[0] === 'LRAS' && (cur.shifts.LRAS > 0) === (want.LRAS > 0)) return { id: 'shift', ok: true, lras: true, note: '' };
          }
          if(x.task === 'shift' && p.alts.length){
            var best = null, bestSpec = p.spec;
            [p.spec].concat(p.alts).forEach(function(sp2){ var q = GR.graph(sp2, cur).points.filter(function(z){ return z.id === 'shift'; })[0]; if(!best || (q.ok && !best.ok)){ best = q; bestSpec = sp2; } });
            if(best.ok && bestSpec !== p.spec) useAlt(bestSpec);
            return best;
          }
          return GR.graph(p.spec, cur).points.filter(function(z){ return z.id === x.task; })[0];
        }
        function current(){
          var r2 = g2.get(), cur = { shifts: resp.shifts, eq: resp.eq, point: resp.point, labels: resp.labels };
          if(x.task === 'labels') cur.labels = ppcSwap(r2.labels);
          if(x.task === 'shift') cur.shifts = r2.shifts;
          if(x.task === 'equilibrium') cur.eq = r2.eq;
          if(x.task === 'point') cur.point = r2.point;
          return cur;
        }
        function blankNote(cur){
          if(x.task === 'labels') return G.labelSlots(p.spec).some(function(sl){ return !cur.labels[sl]; }) ? 'Choose a label for both axes and every curve first.' : '';
          if(x.task === 'shift') return moved(cur.shifts) ? '' : 'Move a curve first: drag it, or use its button and the arrow keys.';
          if(x.task === 'equilibrium'){ var e0 = G.eq(p.spec, {}); return cur.eq && (Math.abs(cur.eq[0] - e0[0]) > 1e-9 || Math.abs(cur.eq[1] - e0[1]) > 1e-9) ? '' : 'Move E2 off E1 first, to where the curves cross now.'; }
          if(x.task === 'point') return cur.point ? '' : 'Place the point first: tap the graph.';
          return '';
        }
        function keep(cur){ resp = cur; }
        function reveal(){
          var K = p.key;
          if(x.kind === 'choice'){ var c = f.querySelector('input[value="' + x.correct + '"]'); if(c) c.checked = true; fb.innerHTML = '<span class="mac-mark no">Shown</span> ' + esc(x.why[x.correct].replace(/^Yes\. /, '')); }
          else {
            var cur = current();
            if(x.task === 'labels') cur.labels = K.labels;
            if(x.task === 'shift') cur.shifts = K.shifts;
            if(x.task === 'equilibrium') cur.eq = G.eq(p.spec, cur.shifts);
            if(x.task === 'point') cur.point = K.point;
            keep(cur); g2.set(cur);
            if(x.task === 'shift' || x.task === 'point'){ g2.showKey(true); }
            f.querySelectorAll('select').forEach(function(q){ q.value = cur.labels[q.getAttribute('data-slot')] || ''; });
            fb.innerHTML = '<span class="mac-mark no">Shown</span> ' + esc(shownNote(x.task));
          }
          f.classList.add('is-shown');
          lockStep(); next(false);
        }
        function shownNote(t){
          var k = G.KINDS[p.graph];
          if(t === 'labels') return 'Vertical axis: ' + G.labelText(k.y, p.spec.names) + '. Horizontal axis: ' + G.labelText(k.x, p.spec.names) + '.';
          if(t === 'shift') return 'With ' + p.spec.key.because + ', ' + p.spec.key.shifts.map(function(z){ return G.curveName(z.curve) + ' shifts ' + z.dir; }).join(' and ') + ' (dashed in green).';
          if(t === 'equilibrium') return 'E2 sits where the curves cross now.';
          if(t === 'point') return 'Point ' + (p.spec.pointLabel || 'X') + ' is ' + p.pointWhy;
          return '';
        }
        function check(){
          if(done) return;
          var ok, note = '';
          if(x.kind === 'choice'){
            var c = f.querySelector('input:checked');
            if(!c){ fb.innerHTML = '<span class="bt-small">Choose an answer first.</span>'; return; }
            ok = +c.value === x.correct; note = x.why[+c.value];
          } else {
            var cur = current(), b = blankNote(cur);
            if(b){ fb.innerHTML = '<span class="bt-small">' + esc(b) + '</span>'; return; }
            var pt = grade(cur);
            ok = pt.ok; note = pt.ok ? okNote(x.task, cur) : axisNote(pt.note);
            if(x.task === 'labels'){ var bad = markLabels(f, g2.get().labels); if(!ok && bad.length > 1) note = axisNote(pt.note) + ' Also check: ' + bad.slice(1).join(', ') + '.'; if(ok && swapped) note = 'Every axis and curve is labeled. The two goods can go on either axis of a PPC.'; }
            if(ok && pt.lras){ cur.shifts = G.keyOffsets(p.spec); g2.set({ shifts: cur.shifts, eq: cur.eq, point: cur.point, labels: cur.labels }); note = 'LRAS is the right curve, the right way. SRAS usually shifts with it (lower costs at every price level), so the next steps use both.'; }
            if(ok) keep(cur);
          }
          tries++;
          if(ok){
            f.classList.add('is-right'); f.classList.remove('is-wrong');
            fb.innerHTML = '<span class="mac-mark ok">Correct</span> ' + esc(note);
            if(s) s.pills([{ html: esc(TASK[x.key]) + ' ✓', tone: 'good' }], 'left', 'quiz');
            lockStep(); next(tries === 1); return;
          }
          f.classList.add('is-wrong');
          if(s) s.pills([{ html: esc(TASK[x.key]) + ': not yet', tone: 'warn' }], 'left', 'quiz');
          fb.innerHTML = '<span class="mac-mark no">Not yet</span> ' + esc(note) + (lad ? '' : '<div class="bt-actions"><button type="button" class="bt-btn cd-show">Show the answer</button></div>');
          if(lad) lad.attempt(); else fb.querySelector('.cd-show').addEventListener('click', reveal);
          if(firsts[x.key] === undefined) firsts[x.key] = false;
          paintRubric(i);
        }
        function okNote(t, cur){
          if(t === 'labels') return 'Every axis and curve is labeled.';
          if(t === 'shift') return 'Right curve, right way.';
          if(t === 'equilibrium'){ var o = G.outcome(p.spec, cur.shifts); return o ? 'E2 is where the curves cross now.' : ''; }
          if(t === 'point') return 'That is where it belongs.';
          return '';
        }
      }
      /* A student who drew the accepted second key (deficit as less saving):
         the rest of the problem follows that graph, as readers score it. */
      function useAlt(sp2){
        p.spec = sp2;
        p.key = GS.keyResponse(sp2);
        var oc = p.steps.filter(function(z){ return z.key === 'outcome'; })[0];
        if(oc && sp2.key.outcome){ var c2 = GS.outcomeChoice(M.rng(d.seed + 1), p.graph, sp2.key.outcome, sp2.names, oc.vocab); oc.options = c2.options; oc.keys = c2.keys; oc.correct = c2.correct; oc.why = c2.why; oc.vocab = c2.vocab; }
      }
      function finish(){
        paintRubric(-1);
        var right = results.filter(function(z){ return z.correct; }).length;
        var sol = area.querySelector('.bt-solution');
        sol.hidden = false;
        sol.innerHTML = '<h3 tabindex="-1">Worked solution</h3><ol class="bt-steps">' + p.solution.map(function(z){ return '<li>' + esc(z) + '</li>'; }).join('') + '</ol>';
        T.record(SLUG, results);
        T.event('apmacro-drill-check', { tool: SLUG, correct: right, total: results.length });
        var nx = area.querySelector('.bt-next');
        nx.innerHTML = '<p class="bt-result" role="status">' + right + ' of ' + results.length + (results.length === 1 ? ' point' : ' points') + ' right the first time.</p><div class="bt-actions"><button type="button" class="btn-press sm cd-again">New problem</button>' + T.report(SLUG + ':' + p.ctx) + '</div>';
        nx.querySelector('.cd-again').addEventListener('click', function(){ code = 0; draw(true); });
        T.keepGoing(nx, { topic: p.topic, also: results.filter(function(z){ return !z.correct; }).map(function(z){ return z.topic; }) });
        if(s){
          why.innerHTML = ''; why.appendChild(sol);
          s.pills([{ html: right + ' of ' + results.length + ' points', tone: right === results.length ? 'good' : 'warn' }], 'left', 'quiz');
          s.caption('<b>' + right + ' of ' + results.length + ' rubric points right the first time.</b> The worked solution is under Explanation.', 'quiz');
          var again = nx.querySelector('.cd-again'); again.classList.add('ls-btn', 'ls-pri'); again.focus();
          T.doneCard(s, 'quiz', { right: right, total: results.length, unit: 'rubric points', p: p, again: again, area: area, esc: true });
        } else sol.querySelector('h3').focus();
      }
      step(0);
      if(s && p.steps.length > 1 && window.LevlStudio && window.LevlStudio.stepper) window.LevlStudio.stepper(steps, { items: ':scope > .cd-step', total: p.steps.length, done: function(){ var nx = area.querySelector(':scope > .bt-next'); return !!(nx && nx.children.length); } });
      if(focus){ var h = area.querySelector('h2'); if(h) h.focus(); }
    }
    if(want && want.graph){ var c0 = contexts.filter(function(x){ return x.graph === want.graph && x.id !== 'move'; })[0]; if(c0){ ctxSel = c0.id; gsel.value = c0.id; } }
    draw(false);
    return { pick: pick };
  }
})();
