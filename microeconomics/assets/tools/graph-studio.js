/* Graph Studio page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-graph-studio-brief.md).
   Mounts into #app with ApMicroTools.kit2; the model is ApMicroMath.graphStudio
   (microeconomics/assets/tools/math/graph-studio.js), the content microeconomics/data/tools/graph-studio.json (served
   filtered as assets/tool-data/graph-studio.json: a graph or scenario shows once its topic is published). Every graph
   is drawn by ApMicroGraph and every graph step graded by ApMicroGrade.graph (no second renderer or grader);
   ApMicroMath.graphStudio.refine only rewords a lost point's note when the answer is a known slip.

   EXPLORE: explore() below, one drawn stage. A quiet Graph picker (the eleven graphs), a small drawn scene of that
   market whose signs and counts read what the graph draws, and the graph itself (perfect competition and the labor
   market as the market beside the firm) with a knob on every curve the student can move; followers move with their
   leader (MR with demand, MFC with labor supply, AVC with MC). "What happens?" plays one scenario: the shift with E2,
   then its point, price line or shaded area, with the cause line and its takeaway. Nothing is graded here.

   TEST YOURSELF: quiz() below, unchanged in its flow (seeded problems, problem codes, the rubric strip, the record ids
   graph-studio:<context>:<step>, the Premium gate per graph, the worked solution); tools v2 adds the starting curves a
   step off the middle (the model's spec.start), every wrong label marked on its own menu, and a PPC drawn with its
   two goods on the other axes accepted. */
(function(){
  'use strict';
  var EA = window.EconArt;   // the drawn people, buildings and landscape (assets/course/econ-art.js)
  var T = window.ApMicroTools, M = window.ApMicroMath, G = window.ApMicroGraph, GR = window.ApMicroGrade;
  if(!T || !M || !M.graphStudio || M.graphStudio.stub || !G || !GR) return;
  var GS = M.graphStudio, esc = T.esc;
  var SLUG = 'graph-studio';
  var TASK = { labels: 'Labels', shift: 'Shift', equilibrium: 'E2', outcome: 'Result', line: 'Line', point: 'Point', shade: 'Shade', move: 'Shift or move', check: 'Reason' };
  var WORD = { quantity: 'Quantity', price: 'Price', wage: 'Wage', 'quantity of labor': 'Workers' };
  var ARROW = { up: '↑', down: '↓', same: '=' }, SAY = { up: 'up', down: 'down', same: 'unchanged' };
  var KINDS = ['', 'draw', 'shift', 'shade', 'mark', 'move'];
  var KIND_LABEL = [{ value: 'draw', label: 'Draw it from scratch (labels first)' }, { value: 'shift', label: 'Shift it and follow the result' },
    { value: 'shade', label: 'Shade the area' }, { value: 'mark', label: 'Mark the point or line' }, { value: 'move', label: 'Shift or movement along?' }];
  var UNITS = [['Unit 1', ['ppc']], ['Unit 2', ['sd', 'policy']], ['Unit 3', ['costs', 'pc']], ['Unit 4', ['monopoly', 'monocomp']], ['Unit 5', ['labor', 'monopsony']], ['Unit 6', ['externality', 'lorenz']]];
  var CTX_NAME = { surplus: 'Consumer and producer surplus', controls: 'Price controls, taxes and subsidies', trade: 'Trade and tariffs' };

  function reduced(){ return T.reduced ? T.reduced() : false; }
  function core(){ return window.ApMicroCore; }
  function locked(topic){ var c = core(); try{ return !!(c && c.locked && c.locked(c.unitOf ? c.unitOf(topic) : '', topic)); }catch(e){ return false; } }
  function capFirst(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function copy(x){ return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function curveShort(id, spec){ var c = G.curveText(spec, id); return c[0] + c[1]; }
  function moved(sh){ return Object.keys(sh || {}).some(function(c){ return Math.abs(sh[c]) > 1e-9; }); }
  function baseTask(k){ return /^check-/.test(k) ? 'check' : k; }
  function merge(a, b){ var o = {}, k; for(k in a || {}) o[k] = a[k]; for(k in b || {}) o[k] = (o[k] || 0) + b[k]; return o; }
  function regionWord(n){ return G.REGION[n] || n; }
  function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  /* Take a mounted graph's controls (handles, area buttons, label menus) out of
     its host into a dock slot, so the stage holds only the picture. The help
     line stays for screen readers (the handles point at it). */
  function liftControls(host, slot){
    if(!slot) return;
    slot.innerHTML = '';
    var labels = host.querySelector('.mic-gr-labels'), ctl = host.querySelector('.mic-gr-controls'), help = host.querySelector('.mic-gr-help');
    if(help){ help.classList.add('sr-only'); slot.appendChild(help); }
    if(labels) slot.appendChild(labels);
    if(ctl && ctl.children.length) slot.appendChild(ctl);
  }
  /* A spec as one task shows it: only that task's controls live, nothing that
     gives the answer away (a tax's guides while the tax is being drawn). */
  function viewSpec(spec, task){
    var s = copy(spec), t = task === 'labels' ? ['label'] : task === 'equilibrium' ? ['shift', 'equilibrium'] : task ? [task] : [];
    s.do = t;
    if(task === 'equilibrium') s.movable = [];
    if(s.policy && (s.policy.type === 'tax' || s.policy.type === 'subsidy') && (spec.do || []).indexOf('shift') > -1) delete s.policy;
    var K = spec.key || {};
    s.key = {};
    if(task === 'point' && K.point) s.key.point = K.point;
    if(task === 'shade') s.key.shade = K.shade;
    if(task === 'line') s.key.line = K.line;
    if(task !== 'shade') delete s.letters;
    return s;
  }
  function outcomePills(kind, o){
    var k = G.KINDS[kind];
    if(!k.out || !o) return [];
    return [k.out.y, k.out.x].filter(function(w){ return o[w]; }).map(function(w){ return { html: esc(WORD[w] || capFirst(w)) + ' <span aria-hidden="true">' + ARROW[o[w]] + '</span><span class="sr-only"> ' + SAY[o[w]] + '</span>', tone: o[w] === 'same' ? 'ghost' : 'readout' }; });
  }

  T.mount(SLUG, function(app, data){
    var qz = null, want = { graph: null }, md = null;
    md = T.kit2(app, { slug: SLUG,
      explore: function(host){ return explore(host, data, function(g){ want.graph = g; if(qz) qz.pick(g); if(md) md.show('quiz', true); }); },
      quiz: function(host){ qz = quiz(host, data, want); } });
  });

  /* ============================================================ explore (tools v2) */
  function f1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  // the curve families, one colour each everywhere (the curve, its label, its pill in the cause line)
  var FAM = { D: 'd', MSB: 'd', DL: 'd', MRP: 'd', LC: 'd', S: 's', SL: 's', MSC: 'x', MPC: 's', MC: 's', ATC: 'l', AVC: 'l', MR: 'd', MFC: 's', PPC: 'p', EQ: 'l', LRATC: 'l' };
  var DIRW = { up: '↑', down: '↓', same: '=' };
  var SCENE_NAME = { ppc: 'An island economy', sd: 'A street market', policy: 'A street market', costs: 'One workshop', pc: 'A farmers’ market', monopoly: 'The only seller in town', monocomp: 'A street of shops', labor: 'Workers and a firm', monopsony: 'A one-employer town', externality: 'A mill on a river', lorenz: 'A town’s households' };
  /* Every graph is ApMicroGraph's svg placed in the stage's svg at a rect (one per panel: perfect competition and the
     labor market draw the market beside the firm). Curve labels get ek-c-<id> so a curve and its label share a colour. */
  function placed(spec, state, rects, cls, label){
    var E = T.econ, n = G.panels(spec).length, out = '';
    if(n === 1) return E.graph(spec, state, rects[0], { label: label, cls: cls });
    // two panels: ApMicroTools.econ draws one svg, so each panel is drawn alone (the renderer's own panel svg) and
    // placed at its rect, with econ's label spacing
    var orig = G.svg;
    for(var i = 0; i < n; i++){
      G.svg = function(sp, st0, o){ var all = orig(sp, st0, o), parts = all.replace(/^<div class="mic-gr-panels">/, '').replace(/<\/div>$/, '').split(/(?=<svg class="mic-graph-svg")/); return parts[i] || parts[0]; };
      try{ var one = E.graph(spec, state, rects[i] || rects[0], { label: label, cls: cls });
        // stacked (the firm under the market), the price carried to the firm's panel has nowhere to go to the right
        if(i === 0 && rects[1] && rects[1].y > rects[0].y + 1) one = one.replace(/<path class="mic-gr-guide is-carry"[^>]*\/>/g, '');
        out += one; } finally { G.svg = orig; }
    }
    return out;
  }
  function explore(host, data, practise){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var graphs = GS.GRAPHS.map(function(id){ return (data.graphs || []).filter(function(x){ return x.id === id; })[0]; }).filter(Boolean);
    if(!graphs.length) return { stage: host, shown: function(){} };
    var st = { g: graphs.some(function(x){ return x.id === 'sd'; }) ? 'sd' : graphs[0].id, sc: null, sh: {}, ds: {}, phase: 0, mode: 'explore' };
    try{ var q0 = new URLSearchParams(location.search).get('g'); if(graphs.some(function(x){ return x.id === q0; })) st.g = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false, timer = 0;
    var stage = el('div', 'gmx');
    var head = K.head({ purpose: 'Shift a curve and read what the graph shows', how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var box = el('div', 'gmx-scene');
    box.innerHTML = '<svg class="gmx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graph studio picture" data-ls-text="keep"><g class="gmx-bg"></g><g class="gmx-fg"></g><g class="gmx-gr"></g></svg><div class="gmx-fade" aria-hidden="true"></div>';
    stage.appendChild(box);
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.gmx-bg'), gFg = svg.querySelector('.gmx-fg'), gGr = svg.querySelector('.gmx-gr'), fade = box.querySelector('.gmx-fade');
    var layer = K.layer(box);
    var gPick = el('label', 'gmx-pk gmx-pg');
    gPick.innerHTML = '<span class="gmx-pk-l">Graph</span><select aria-label="Graph: pick which graph to draw">' + graphs.map(function(x){ return '<option value="' + x.id + '">' + esc(GS.SHORT[x.id]) + '</option>'; }).join('') + '</select>';
    var sPick = el('label', 'gmx-pk gmx-ps');
    sPick.innerHTML = '<span class="gmx-pk-l">What happens?</span><select aria-label="What happens? Pick a change to see it on the graph"></select>';
    var gSel = gPick.querySelector('select'), sSel = sPick.querySelector('select');
    var resetB = el('button', 'gmx-btn gmx-reset'); resetB.type = 'button'; resetB.textContent = 'Start over';
    var pracB = el('button', 'gmx-btn gmx-prac'); pracB.type = 'button'; pracB.textContent = 'Practice drawing it';
    [gPick, sPick, resetB, pracB].forEach(function(x){ layer.el.appendChild(x); });
    var lines = el('div', 'gmx-lines');
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = el('div', 'ls-sec gmx-ref');
    function setH(n, h){ if(n.__h !== h){ n.__h = h; n.innerHTML = h; } }
    var MC = document.createElement('canvas').getContext('2d'), FONT = null;
    function tw(t, fs, wt){ if(!FONT) FONT = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FONT; return MC.measureText(String(t)).width; }

    /* ---------------------------------------------------- the graph's words and specs */
    function gdef(){ return graphs.filter(function(x){ return x.id === st.g; })[0]; }
    function words(){ return GS.namesFor(st.g, null, data); }
    function scens(){ return (data.scenarios || []).filter(function(x){ return x.graph === st.g; }); }
    function scen(){ return st.sc ? scens().filter(function(x){ return x.id === st.sc; })[0] || null : null; }
    // what the graph shows now: the free graph, or the scenario's own spec (its start, its policy, its case)
    function baseSpec(){
      var sc = scen();
      if(sc){ var sp = GS.taskSpec(sc, words(), GS.primaryTask(sc)) || GS.freeSpec(st.g, data); sp = copy(sp); if(sp.show){ delete sp.show; } if(sc.shadeWith) Object.keys(sc.shadeWith).forEach(function(k){ sp[k] = copy(sc.shadeWith[k]); }); return sp; }
      var f = GS.freeSpec(st.g, data); f.do = []; delete f.key; return f;
    }
    function viewOf(sp){ var v = copy(sp); v.do = []; delete v.key; if(v.policy && (v.policy.type === 'tax' || v.policy.type === 'subsidy') && scen() && scen().shifts) delete v.policy; return v; }
    function movable(){ var sp = baseSpec(); try{ return G.movable(sp).filter(function(id){ return !(sp.policy && (sp.policy.type === 'tax' || sp.policy.type === 'subsidy') && id === 'S' && !scen()); }); }catch(e){ return []; } }
    function fillScen(){
      var L = scens().filter(function(x){ return !x.along; }), grp = function(name, f){ var a = L.filter(f); return a.length ? '<optgroup label="' + name + '">' + a.map(function(x){ return '<option value="' + x.id + '">' + esc(x.title) + '</option>'; }).join('') + '</optgroup>' : ''; };
      sSel.innerHTML = '<option value="">Pick a change</option>' + grp('A curve shifts', function(x){ return !!x.shifts; }) + grp('Where a point is', function(x){ return !x.shifts && !!x.point; }) + grp('A price line', function(x){ return !x.shifts && !x.point && !!x.line; }) + grp('An area', function(x){ return !x.shifts && !x.point && !x.line && !!x.shade; });
      sSel.value = st.sc || '';
    }

    /* ---------------------------------------------------- layout */
    function two(){ return G.panels(baseSpec()).length > 1; }
    function availH(ph){ if(ph) return 1200; var r = box.getBoundingClientRect(); return clamp(window.innerHeight - (r.top + window.scrollY) - 112, 440, 760); }
    function geo(W){
      var g = { W: W, ph: W < 640 }, H = availH(g.ph), tw2 = two(), top = g.ph ? 104 : 56, ar = G.BOX.H / G.BOX.W;
      g.f = g.ph ? 12 : 13;
      if(tw2 && W >= 760){
        var sh = 120, gw = clamp(Math.min((W - 60) / 2, 470, (H - top - sh - 70) / ar), 300, 470), gap = Math.min(50, W - 2 * gw - 16);
        g.scene = { x0: 8, x1: W - 8, y0: top, y1: top + sh };
        g.rects = [{ x: (W - 2 * gw - gap) / 2, y: top + sh + 30, w: gw }, { x: (W - 2 * gw - gap) / 2 + gw + gap, y: top + sh + 30, w: gw }];
        g.H = g.rects[0].y + gw * ar + 64;
      } else if(tw2){
        var shn = 120, gw3 = Math.min(W - 16, 440);
        g.scene = { x0: 8, x1: W - 8, y0: top, y1: top + shn };
        g.rects = [{ x: (W - gw3) / 2, y: top + shn + 30, w: gw3 }]; g.rects.push({ x: g.rects[0].x, y: g.rects[0].y + gw3 * ar + 34, w: gw3 });
        g.H = g.rects[1].y + gw3 * ar + 70;
      } else if(W >= 900){
        var gw2 = clamp(Math.min(W * 0.52, 600, (H - top - 50) / ar), 340, 600);
        g.rects = [{ x: W - gw2 - 22, y: top + 10, w: gw2 }];
        g.scene = { x0: 8, x1: g.rects[0].x - 28, y0: top, y1: top + gw2 * ar };
        g.H = g.scene.y1 + 64;
      } else {
        var shm = g.ph ? 120 : 140, gw4 = Math.min(W - 16, g.ph ? 440 : 540);
        g.scene = { x0: 8, x1: W - 8, y0: top, y1: top + shm };
        g.rects = [{ x: (W - gw4) / 2, y: g.scene.y1 + 12, w: gw4 }];
        g.H = g.rects[0].y + gw4 * ar + 66;
      }
      return g;
    }
    function rectOf(panel){ if(!Gm) return null; var ps = G.panels(baseSpec()); var i = Math.max(0, ps.map(function(p){ return p.id; }).indexOf(panel)); return Gm.rects[i] || Gm.rects[0]; }
    function mapOf(r){ var s = r.w / G.BOX.W; return { X: function(v){ return r.x + G.px(v) * s; }, Y: function(v){ return r.y + G.py(v) * s; }, gx: function(x){ return ((x - r.x) / s - G.BOX.L) / G.BOX.PW * 10; }, gy: function(y){ return 10 - ((y - r.y) / s - G.BOX.T) / G.BOX.PH * 10; } }; }

    /* ---------------------------------------------------- the knobs: one per curve the student can move */
    var KN = {};
    function curveNow(id, v){ var sp = baseSpec(), off = {}; Object.keys(st.ds).forEach(function(c){ off[c] = st.ds[c]; }); off[id] = v; try{ return G.find(G.curves(sp, merge(G.fixedOffsets ? G.fixedOffsets(sp) : {}, off)), id); }catch(e){ return null; } }
    // the knob rides a fixed spot of its curve: a falling curve high on the left, a rising one high on the right
    function refX(id){
      var c = curveNow(id, 0); if(!c) return 5;
      if(c.shape === 'vertical') return null;
      var best = 5, bd = 1e9, target = c.shape === 'down' || c.shape === 'lorenz' ? 7.4 : 7.6;
      for(var x = 0.8; x <= 9.4; x += 0.1){ var y = G.y(c, x); if(y == null || y < 0.5 || y > 9.5) continue; var d = c.shape === 'down' ? Math.abs(y - target) : c.shape === 'lorenz' ? Math.abs(x - 6.5) : Math.abs(x - target); if(d < bd){ bd = d; best = x; } }
      return best;
    }
    function knobPt(id, v){
      var c = curveNow(id, v); if(!c) return null;
      if(c.shape === 'vertical') return [c.at, 2.2];
      var x = KN[st.g] && KN[st.g][id] ? KN[st.g][id].rx : refX(id), y = G.y(c, x);
      return y == null ? null : [x, y];
    }
    function knobsOf(gid){
      if(KN[gid]) return KN[gid];
      var set = {};
      movable().forEach(function(id){
        var nm = G.curveName(id, baseSpec()), lab = capFirst(nm) + ' (' + curveShort(id, baseSpec()) + '): drag it to shift it; arrow keys shift it one step';
        var o = { rx: refX(id) };
        o.h = K.handle(layer, { key: 'apmicro-gmx-' + gid + '-' + id, label: lab, value: 0, min: -2, max: 2, step: 0.01, chip: false,
          bounds: function(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; },
          at: function(v){ var c0 = curveNow(id, 0), r = rectOf(c0 && c0.panel); if(!r) return [0, 0]; var m = mapOf(r), p = knobPt(id, v); return p ? [m.X(p[0]), m.Y(p[1])] : [0, 0]; },
          pick: function(x, y){ var c0 = curveNow(id, 0), r = rectOf(c0 && c0.panel); if(!r) return null; var m = mapOf(r), best = null, bd = 1e9;
            for(var v = -2; v <= 2.0001; v += 0.05){ var p = knobPt(id, v); if(!p) continue; var d = Math.hypot(m.X(p[0]) - x, m.Y(p[1]) - y); if(d < bd){ bd = d; best = v; } }
            return best == null ? null : Math.round(best * 100) / 100; },
          dir: function(v){ var a = knobPt(id, v - 0.2), b = knobPt(id, v + 0.2); if(!a || !b) return 0; return Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI; },
          keys: function(v, key){ var d = key === 'ArrowRight' || key === 'ArrowUp' || key === 'PageUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' || key === 'PageDown' ? -1 : 0; if(key === 'Home') return 0; if(!d) return undefined; return clamp(d > 0 ? Math.floor(v + 1e-6) + 1 : Math.ceil(v - 1e-6) - 1, -2, 2); },
          valuetext: function(v){ var c = curveNow(id, 0); return capFirst(nm) + ' shifted ' + (Math.abs(v) < 0.05 ? 'none' : G.dirWord(c ? c.shape : 'down', v > 0 ? 1 : -1) + ' ' + Math.abs(f1(v)) + (Math.abs(f1(v)) === 1 ? ' step' : ' steps')); },
          // no tag: the curve's own label names it (a tag beside it labelled MC twice, half under the knob: review)
          onStart: function(){ dragging = true; cancelAnimationFrame(raf); raf = 0; snap(); }, onInput: function(v){ setCurve(id, v); }, onEnd: function(){ dragging = false; Object.keys(st.sh).forEach(function(c){ st.sh[c] = Math.round(st.sh[c]); }); paint(); ease(); } });
        set[id] = o;
      });
      KN[gid] = set;
      return set;
    }

    /* ---------------------------------------------------- changes */
    function clearScen(){ st.sc = null; st.phase = 0; sSel.value = ''; clearTimeout(timer); }
    function setCurve(id, v){ hideCue(true); tourDid('drag'); if(st.sc){ var keep = copy(st.sh); clearScen(); st.sh = keep; st.ds = copy(keep); } st.sh[id] = v; st.ds[id] = v; paint(); }
    function startOver(){ cancelAnimationFrame(raf); raf = 0; clearScen(); st.sh = {}; }
    function play(id){
      hideCue(true); tourDid('event');
      cancelAnimationFrame(raf); raf = 0; clearTimeout(timer);
      st.sh = {}; st.ds = {}; st.sc = id || null; st.phase = 0;
      Object.keys(KN).forEach(function(k){ Object.keys(KN[k]).forEach(function(c){ KN[k][c].h.hide(true); }); }); KN = {};
      var sc = scen();
      xfade(); layoutNow(true);
      if(!sc){ paint(); return; }
      if(sc.shifts){ var sp = GS.taskSpec(sc, words(), 'shift'); st.sh = G.keyOffsets(sp); }
      // the result marks (E2, the point, the line, the area) appear once the curves settle
      paint(); ease(true);
    }
    gSel.addEventListener('change', function(){ setGraph(gSel.value, true); });
    sSel.addEventListener('change', function(){ play(sSel.value); });
    resetB.addEventListener('click', function(){ hideCue(true); var had = !!st.sc; startOver(); if(had){ KN = {}; layoutNow(true); } ease(); });
    pracB.addEventListener('click', function(){ hideCue(true); if(practise) practise(st.g); });
    function setGraph(id, user){
      cancelAnimationFrame(raf); raf = 0; stopTour();
      var had = cue.active(); if(had) hideCue(false);
      st.g = id; gSel.value = id; st.sh = {}; st.ds = {}; clearScen();
      Object.keys(KN).forEach(function(k){ Object.keys(KN[k]).forEach(function(c){ KN[k][c].h.hide(true); }); }); KN = {};
      fillScen();
      if(user){ try{ var u = new URL(location.href); u.searchParams.set('g', id); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){} }
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    var cue = K.cue(layer, { key: 'apmicro-gmx', text: 'Drag a curve', side: 'right', at: function(){
      var ks = knobsOf(st.g), id = Object.keys(ks)[0]; if(!id || !Gm) return [0, 0]; var p = ks[id].h.el.getBoundingClientRect(), b = box.getBoundingClientRect(); return [p.left - b.left + 30, p.top - b.top + 22]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ st.ds[c] = st.sh[c] || 0; }); }
    function settled(){ if(dragging) return false; var ok = true; Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ if(Math.abs((st.ds[c] || 0) - (st.sh[c] || 0)) > 1e-9) ok = false; }); return ok; }
    function ease(then){
      function done(){ if(then && scen()){ st.phase = 1; paint(); } }
      if(K.reduced()){ snap(); xfade(); paint(); done(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var mv = false, ids = {};
        Object.keys(st.sh).concat(Object.keys(st.ds)).forEach(function(c){ ids[c] = 1; });
        Object.keys(ids).forEach(function(c){ var a = st.ds[c] || 0, b = st.sh[c] || 0, d = b - a; if(Math.abs(d) < 0.003){ st.ds[c] = b; return; } mv = true; st.ds[c] = a + d * Math.min(1, 7 * dt); });
        paint();
        if(mv) raf = requestAnimationFrame(stp); else { raf = 0; paint(); timer = setTimeout(done, 120); }
      }
      raf = requestAnimationFrame(stp);
    }

    /* ---------------------------------------------------- the scenes */
    function sign(x, y, word, d, f){
      var t = word + (d ? ' ' + DIRW[d] : ''), w = tw(t, f, 800) + 20, h = f + 12;
      return { bg: '<rect class="gmx-sign" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="7"/>', fg: tx(x + w / 2, y + h / 2 + f * 0.36, t, 'gmx-sgt' + (d === 'up' ? ' is-up' : d === 'down' ? ' is-dn' : ''), 'middle', f), w: w, h: h };
    }
    function person(x, y, s, k){ return EA.person(x, y, s * 3.5, k); }
    function bld(x, y1, w, h, cls){
      var t = String(cls || ''), k = +t.replace(/\D/g, '') || 0;
      if(t === 'is-house') return h > w * 1.5 ? EA.office(x, y1, w, h, { k: 1, rows: Math.max(2, Math.floor(h / 16)), cols: 2, lit: 99 }) : EA.house(x, y1, w, Math.max(9, h * 0.72), { k: Math.round(x) % 5, roof: Math.min(w * 0.4, Math.max(6, h * 0.4)) });
      if(t === 'is-mill' || (t === 'is-firm' && w > 60)) return EA.factory(x, y1, w, h, { cols: Math.max(3, Math.round(w / 26)), rows: h > 60 ? 2 : 1, lit: 99, stacks: t === 'is-mill' ? [] : [[0.1, 0.28]] });
      if(t === 'is-farm') return EA.house(x, y1, w, h * 0.66, { k: 0, roof: h * 0.4 });
      return EA.shop(x, y1, w, h, { k: t === 'is-firm' ? 0 : k });
    }
    /* the drawn result now against the start: which way the price (wage) and the quantity moved at the crossing */
    function readoutNow(sp){
      var k = G.KINDS[sp.kind]; if(!k.out || !k.eq) return null;
      var e0, e1; try{ e0 = G.eq(sp, {}); e1 = G.eq(sp, st.ds); }catch(e){ return null; } if(!e0 || !e1) return null;
      var cmp = function(a, b){ return Math.abs(a - b) < 1e-6 ? 'same' : a > b ? 'up' : 'down'; }, o = {}; o[k.out.y] = cmp(e1[1], e0[1]); o[k.out.x] = cmp(e1[0], e0[0]);
      return { e0: e0, e1: e1, o: o, any: moved(st.ds) };
    }
    function scene(S, g, sp, ro){
      var bg = '', fg = '', f = g.ph ? 11.5 : 12.5, W = S.x1 - S.x0, Hs = S.y1 - S.y0, gid = st.g, ground = Hs > 260 ? S.y0 + Hs * 0.7 : S.y1 - clamp(Hs * 0.18, 14, 60), avail = ground - S.y0 - 30, s = clamp(avail / 80, 0.7, 2.6);
      bg += '<rect class="gmx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(W) + '" height="' + f1(Hs) + '" rx="12"/>';
      bg += EA.hills(S.x0, S.x1, ground, avail * 0.42);
      bg += '<rect class="gmx-ground" x="' + f1(S.x0) + '" y="' + f1(ground) + '" width="' + f1(W) + '" height="' + f1(S.y1 - ground) + '" rx="10"/>';
      bg += EA.road(S.x0, S.x1, ground, S.y1, 2);
      [[0.46, 0.24], [0.8, 0.42]].forEach(function(c){ bg += EA.cloud(S.x0 + W * c[0], S.y0 + (ground - S.y0) * c[1] + 6, 5.5 * Math.min(s, 1.8)); });
      // a wide strip above two graphs: the scene stands in the middle of a town, not alone at its left end
      var wide = W > (S.y1 - S.y0) * 5;
      if(wide){ [0.03, 0.17, 0.235, 0.7, 0.78].forEach(function(q, i){ bg += EA.tree(S.x0 + W * q, ground, (26 + (i % 3) * 6) * Math.max(1, s), i); }); [0.06, 0.11, 0.73].forEach(function(q, i){ bg += EA.house(S.x0 + W * q, ground, 26 * Math.max(1, s), 17 * Math.max(1, s), { k: i }); }); }
      var x0 = S.x0 + (wide ? W * 0.3 : 14), room = (W - 28) * (g.ph ? 0.58 : 0.62), d = ro && ro.any ? ro.o : null, signs = [], nm = words().words || {};
      var q = ro ? ro.e1[0] : 5, cnt = Math.max(0, Math.round(q));
      fg += tx(S.x0 + 12, S.y0 + 20, SCENE_NAME[gid] || '', 'gmx-sn', 'start', f + 0.5);
      if(gid === 'sd' || gid === 'policy' || gid === 'externality'){
        var sw = Math.min(room * 0.5, 120 * s), sh2 = Math.min(avail * 0.75, 70 * s), sx = x0 + 4;
        bg += EA.stall(sx, ground, sw, sh2, { k: 0, counter: 0.36, awn: 0.2 });
        for(var b = 0; b < cnt; b++) bg += EA.sack('gmx-sack', sx + 6 + (b % 5) * Math.min(13 * s, (sw - 12) / 5), ground - sh2 * 0.4 - 10 * s - Math.floor(b / 5) * 9.4 * s, Math.min(11 * s, (sw - 12) / 5 - 1), 10 * s);
        if(gid === 'externality'){ var mx = sx + sw + 30 * s; bg += bld(mx, ground, 34 * s, 46 * s, 'is-mill') + '<path class="ea-chim" d="M' + f1(mx + 22 * s) + ' ' + f1(ground - 36 * s) + 'v' + f1(-28 * s) + 'h' + f1(6 * s) + 'v' + f1(28 * s) + 'z"/>'; var neg = !sp.ext || /neg/.test(sp.ext.type); if(neg) for(var p0 = 0; p0 < 3; p0++) bg += EA.puff('gmx-smoke', mx + 26 * s + p0 * 9 * s, ground - 70 * s - p0 * 7 * s, (6 + p0 * 2.2) * s); }
        if(gid !== 'externality') bg += EA.tree(S.x1 - 30 * s, ground, 62 * s);
        if(gid !== 'externality') for(var pb = 0; pb < 3; pb++) bg += person(sx + sw + 20 * s + pb * 16 * s, ground + 4 * s, 9.5 * s, pb);
        signs.push(['Price', d ? d.price : null], [g.ph ? cnt + ' sold' : 'Sold: ' + cnt + ' sacks', d ? d.quantity : null]);
      } else if(gid === 'labor' || gid === 'monopsony'){
        var wk = gid === 'labor' ? cnt : Math.max(0, Math.round(((G.named(sp, st.ds, 'hire') || [5])[0])));
        bg += bld(x0, ground, Math.min(room * 0.36, 80 * s), Math.min(avail * 0.85, 66 * s), 'is-firm');
        var stp = Math.min(13 * s, (room - Math.min(room * 0.36, 80 * s) - 12) / Math.max(1, wk));
        for(var u = 0; u < wk; u++) bg += person(x0 + Math.min(room * 0.36, 80 * s) + 16 + u * stp, ground + 2, 8.5 * s, u);
        if(gid === 'labor') signs.push(['Wage', d ? d.wage : null], [g.ph ? cnt + ' hired' : 'Hired: ' + cnt, d ? d['quantity of labor'] : null]);
        else signs.push([g.ph ? wk + ' hired' : 'Hired: ' + wk, null]);
      } else if(gid === 'ppc'){
        var isl = Math.min(room, 220 * s), ih = Math.min(avail * 0.8, 60 * s);
        bg += '<rect class="gsx-sea" x="' + f1(S.x0) + '" y="' + f1(ground) + '" width="' + f1(W) + '" height="' + f1(S.y1 - ground) + '"/>' + EA.waves(S.x0, S.x1, ground + 14, S.y1) + '<path class="ea-sand" d="M' + f1(x0 - 8) + ' ' + f1(ground + 11) + 'q' + f1(isl / 2 + 8) + ' ' + f1(-14) + ' ' + f1(isl + 16) + ' 0z"/>' + '<path class="gmx-island" d="M' + f1(x0) + ' ' + f1(ground + 4) + 'Q' + f1(x0 + isl * 0.1) + ' ' + f1(ground - ih) + ' ' + f1(x0 + isl * 0.5) + ' ' + f1(ground - ih) + 'Q' + f1(x0 + isl * 0.9) + ' ' + f1(ground - ih) + ' ' + f1(x0 + isl) + ' ' + f1(ground + 4) + 'Z"/>';
        bg += bld(x0 + isl * 0.18, ground - 4, 30 * s, 34 * s, 'is-firm') + bld(x0 + isl * 0.6, ground - 4, 26 * s, 26 * s, 'is-farm');
        var pc0 = (G.curves(sp, st.ds)[0] || {}).at || 7; signs.push([(pc0 > 7.2 ? 'Grows' : pc0 < 6.8 ? 'Shrinks' : 'Today'), pc0 > 7.2 ? 'up' : pc0 < 6.8 ? 'down' : null]);
      } else if(gid === 'lorenz'){
        var nh = 5, hw = Math.min(room / nh - 6, 34 * s), lc = (st.ds.LC || 0);
        for(var hh = 0; hh < nh; hh++){ var hgt = Math.min(avail * 0.9, (14 + hh * hh * (6 - lc * 1.4)) * s * 0.9); bg += bld(x0 + hh * (hw + 6), ground, hw, Math.max(12, hgt), 'is-house'); }
        signs.push([lc > 0.05 ? 'More equal' : lc < -0.05 ? 'Less equal' : 'Today', lc > 0.05 ? 'up' : lc < -0.05 ? 'down' : null]);
      } else {
        // a firm: costs, perfect competition, monopoly, monopolistic competition
        var nb = gid === 'pc' ? (g.ph ? 4 : 6) : gid === 'monocomp' ? (g.ph ? 3 : 4) : 1, bw = Math.min(room / nb - 8, (gid === 'monopoly' || gid === 'costs' ? 90 : 44) * s);
        for(var k2 = 0; k2 < nb; k2++) bg += bld(x0 + k2 * (bw + 8), ground, bw, Math.min(avail * 0.9, (gid === 'monopoly' ? 70 : 50) * s) * (gid === 'monocomp' ? 0.75 + 0.25 * ((k2 * 37) % 3) / 2 : 1), k2 === 0 ? 'is-firm' : 'is-' + (k2 % 3));
        var rd = GS.readout(st.g, sp, { shifts: st.ds });
        if(rd[0]) signs.push([/MC crosses/.test(rd[0].text) ? 'MC through the minimums' : g.ph ? capFirst(rd[0].text.replace('Economic ', '')) : rd[0].text, null]);
      }
      var sx0 = S.x1 - 10, syy = S.y0 + 10;
      signs.forEach(function(x, i){ var b0 = sign(0, 0, x[0], x[1], f), s1 = sign(sx0 - b0.w, syy + i * (b0.h + 8), x[0], x[1], f); bg += s1.bg; fg += s1.fg; });
      return { bg: bg, fg: fg };
    }

    /* ---------------------------------------------------- paint */
    var lastR = null;
    function paint(){
      if(!Gm) return;
      var g = Gm, set = settled(), sp = baseSpec(), k = G.KINDS[sp.kind], sc = scen(), ph = g.ph, w = words().words;
      var ro = readoutNow(sp);
      var sn = scene(g.scene, g, sp, ro);
      setH(gBg, sn.bg); setH(gFg, sn.fg);
      var view = viewOf(sp), stt = { shifts: copy(st.ds) }, mv = moved(st.ds), R = { g: st.g, sc: st.sc, settled: set, ds: copy(st.ds), marks: [] };
      if(set && mv && k.eq){ try{ stt.eq = G.eq(view, st.ds); R.marks.push('E2'); }catch(e){} }
      // a scenario's result, once the curves settle: its point, its line, its area
      if(sc && set && st.phase >= 1){
        var full = copy(sp); full.do = ['point', 'line', 'shade']; full.key = {};
        if(sc.shade){ var shs = GS.shadeSpec(sc, words(), false); var vv = copy(shs); vv.do = ['shade']; var kr = G.keyResponse(vv); if(kr.shade && kr.shade.length){ view = vv; view.do = []; delete view.key; stt.shade = kr.shade; if(shs.show || (shs.policy && (shs.policy.type === 'tax' || shs.policy.type === 'subsidy'))){ stt.shifts = {}; delete stt.eq; } R.marks.push('shade'); } }
        if(sc.point){ var mspec = GS.mainSpec(sc, words(), ['point']); if(mspec && mspec.key.point){ var pt = G.keyResponse(Object.assign(copy(view), { do: ['point'], key: { point: mspec.key.point }, pointLabel: mspec.pointLabel, start: view.start })).point; if(pt){ stt.point = pt; view.pointLabel = mspec.pointLabel; view.key = { point: mspec.key.point }; R.marks.push('point'); } } }
      }
      view.letters = false;
      var str = placed(view, stt, g.rects, 'gmx-k-' + st.g + (set ? '' : ' gmx-mv'), GS.SHORT[st.g] + ' graph');
      setH(gGr, str);
      // the knobs of this graph only
      var kn = knobsOf(st.g);
      Object.keys(KN).forEach(function(gid){ if(gid !== st.g) Object.keys(KN[gid]).forEach(function(c){ KN[gid][c].h.hide(true); }); });
      var showK = !(sc && sc.shade && st.phase >= 1);
      Object.keys(kn).forEach(function(c){ kn[c].h.hide(!showK); if(showK){ if(!dragging) kn[c].h.value(st.ds[c] || 0); kn[c].h.place(); } });
      // the controls on the picture
      gPick.style.left = '8px'; gPick.style.top = '6px';
      if(ph){ sPick.style.left = '8px'; sPick.style.top = '56px'; } else { sPick.style.left = (8 + gPick.offsetWidth + 12) + 'px'; sPick.style.top = '6px'; }
      resetB.style.right = '8px'; resetB.style.top = '6px';
      pracB.style.right = '8px'; pracB.style.top = (g.H - 50) + 'px';
      // the cause line, from what is drawn
      var parts = [], take = null;
      var dirParts = Object.keys(st.ds).filter(function(c){ return Math.abs(st.ds[c]) > 1e-6; }).map(function(c){ var cv = G.find(G.curves(view, {}), c) || { shape: 'down' }, dw = G.dirWord(cv.shape, (st.sh[c] || st.ds[c]) > 0 ? 1 : -1); return { t: curveShort(c, view) + ' ' + dw, role: FAM[c] || 'e', say: G.curveName(c, view) + ' shifts ' + dw }; });
      var outs = function(o){ return k.out ? [k.out.y, k.out.x].filter(function(x){ return o[x]; }).map(function(x){ return { t: (ph ? (WORD[x] || capFirst(x)).split(' ')[0] : (WORD[x] || capFirst(x))) + ' ' + DIRW[o[x]], role: 'e' }; }) : []; };
      if(sc){
        parts.push({ t: ph ? (sc.title.length > 22 ? sc.title.slice(0, 21) + '…' : sc.title) : sc.title, role: 'ev' });
        parts = parts.concat(dirParts);
        if(set && ro && ro.any && !sc.noOutcome) parts = parts.concat(outs(ro.o));
        if(set && st.phase >= 1){
          if(sc.point) parts.push({ t: 'point ' + ((GS.mainSpec(sc, words(), ['point']) || {}).pointLabel || 'X'), role: 'p' });
          if(sc.shade) parts.push({ t: 'shaded: ' + regionWord([].concat(sc.shade)[0]), role: 'a' });
          take = sc.point ? capFirst(GS.fill(sc.point.ask, w).replace(/\.$/, '')) + ': ' + GS.fill(sc.point.why, w) : sc.shade ? GS.fill(sc.shadeWhy || '', w) : sc.line && sc.line.why ? GS.fill(sc.line.why, w) : GS.fill((sc.why || [])[0] || '', w);
        }
      } else if(mv){
        parts = parts.concat(dirParts);
        if(set && ro && ro.any) parts = parts.concat(outs(ro.o));
        if(set) take = capFirst(dirParts.map(function(x){ return x.say; }).join(' and ')) + (ro && ro.any ? ': at E2 ' + [k.out.y, k.out.x].map(function(x){ return 'the ' + x + ' is ' + (ro.o[x] === 'up' ? 'higher' : ro.o[x] === 'down' ? 'lower' : 'the same'); }).join(' and ') + ' than at E1.' : '.') + ' A shift comes from a change that is not on an axis.';
      } else parts.push({ t: ph ? 'The start' : (k.eq ? 'E1: where the curves cross' : 'The graph as the exam draws it'), role: 'e' }, { t: ph ? 'drag a curve' : 'drag a curve, or pick a change', role: 'muted' });
      cause.set(parts);
      if(take && set) cause.take(take);
      var tt = cause.text(); if(live.__t !== tt){ live.__t = tt; live.textContent = tt; }
      var lab = GS.SHORT[st.g] + ' graph. ' + (function(){ try{ return G.describe(view, stt); }catch(e){ return ''; } })(); if(svg.__l !== lab){ svg.__l = lab; svg.setAttribute('aria-label', lab); }
      R.parts = parts; R.view = view; R.stt = stt; lastR = R;
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(box.getBoundingClientRect().width); if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; Gm = geo(W); FONT = null;
      box.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [gPick, sPick, resetB, pracB].forEach(function(e){ e.classList.toggle('is-ph', Gm.ph); });
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how and "?" */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var ks = knobsOf(st.g), first = ks[Object.keys(ks)[0]];
      var steps = [
        { id: 'drag', text: 'Drag a curve (or tab to its knob and use the arrow keys). It shifts one step at a time, the way the exam draws a shift.', target: function(){ return first ? first.h.knob || first.h.el : box; } },
        { id: 'event', text: 'Or pick what happens: the change plays on the graph, then its point, line or area appears.', target: function(){ return sSel; } },
        { id: 'read', text: 'Read the result: the line under the picture says what moved and why; Practice drawing it opens Test yourself on this graph.', target: function(){ return cause.el; } }];
      tour = K.tour({ key: 'apmicro-gmx', label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }
    function refHtml(){
      var g = gdef(), sp = baseSpec(), ps = G.panels(sp);
      var rows = (g.shifters || []).map(function(x){ return '<tr><th scope="row">' + esc(curveShort(x.curve, sp)) + '</th><td><ul>' + x.list.map(function(y){ return '<li>' + esc(y) + '</li>'; }).join('') + '</ul></td></tr>'; }).join('');
      ref.innerHTML = '<p class="gmx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">' + esc(g.title) + '</h3><p>' + esc(g.shows) + '</p>' +
        '<h3 class="ls-h">The axes</h3><p>' + ps.map(function(p){ return (ps.length > 1 ? '<b>' + esc(p.title) + '</b>: ' : '') + 'vertical <b>' + esc(G.labelText(p.y, sp.names)) + '</b>, horizontal <b>' + esc(G.labelText(p.x, sp.names)) + '</b>'; }).join('; ') + '. ' + esc(g.axes) + '</p>' +
        '<h3 class="ls-h">What shifts each curve</h3><div class="table-wrap" tabindex="0" role="region" aria-label="What shifts each curve"><table class="ls-tbl gmx-tbl"><tbody>' + rows + '</tbody></table></div>' +
        '<h3 class="ls-h">Shift or movement along</h3><p>' + esc(g.movement) + '</p>' +
        '<h3 class="ls-h">The picture</h3><p>The scene above the graph reads what the graph draws: its signs say which way the price (or wage) and the quantity moved at the crossing, and its counts follow the quantity in the graph’s steps (not real amounts). Curves that move together (MR with demand, MFC with labor supply, AVC with MC) move together here too. The graphs have no numbers, as on the exam.</p>' +
        '<h3 class="ls-h">How Test yourself grades a graph</h3><p>Point by point, the way readers score it: both axes and every curve labeled (each wrong label is marked), the right curve shifted the right way, the new equilibrium where the curves cross now, the point or line placed, the right area shaded, and what is true at E2. A PPC’s two goods can go on either axis. Each new problem starts its curves a step off the middle, so the answer is never in the same place twice.</p>' +
        '<p class="ls-sub">Explore draws every graph for everyone. In Test yourself the PPC and supply and demand drills are free; the other graphs’ drills are part of Premium.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(box);
    box.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FONT = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen) setTimeout(function(){ layoutNow(true); cue.show(); }, 40);
      else { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); dragging = false; snap(); if(st.sc) st.phase = 1; stopTour(); hideCue(false); paint(); }
    }
    fillScen(); gSel.value = st.g; refHtml();
    window.__gmx = { G: function(){ return Gm; }, S: function(){ return st; }, R: function(){ return lastR; }, busy: function(){ return !!raf || dragging; }, readout: function(){ return readoutNow(baseSpec()); }, spec: baseSpec,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); dragging = false;
        if(o.g && o.g !== st.g) setGraph(o.g);
        if(o.sc !== undefined){ sSel.value = o.sc || ''; play(o.sc); cancelAnimationFrame(raf); raf = 0; snap(); if(o.sc) st.phase = 1; }
        if(o.sh){ if(st.sc){ clearScen(); KN = {}; } st.sh = copy(o.sh); snap(); }
        if(o.reset){ startOver(); snap(); }
        layoutNow(true); } };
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
    function isLocked(c){ return !GS.FREE[c.graph] && locked(c.topic); }
    function ctxName(c){ return (CTX_NAME[c.id] || GS.SHORT[c.graph]) + (isLocked(c) ? ' (Premium)' : ''); }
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

    /* The code says which context and kind: (context index * 8 + kind) * 100000 + seed. */
    function decode(n){
      var hi = Math.floor(n / 100000), ci = Math.floor(hi / 8), ki = hi % 8, c = contexts[ci] || null, k = KINDS[ki] || '';
      if(c && k && GS.typesOf(c, data).indexOf(k) < 0) k = '';
      return { ctx: c, kind: k, seed: n };
    }
    function encode(ctx, k, r){ return (contexts.indexOf(ctx) * 8 + KINDS.indexOf(k)) * 100000 + r; }
    function choose(){
      var ok = contexts.filter(function(c){ return (!ctxSel || c.id === ctxSel) && (!kind || GS.typesOf(c, data).indexOf(kind) > -1); });
      if(!ctxSel){ var free = ok.filter(function(c){ return !isLocked(c); }); if(free.length) ok = free; }
      if(!ok.length) ok = contexts.filter(function(c){ return !kind || GS.typesOf(c, data).indexOf(kind) > -1; });
      if(!ok.length) ok = contexts;
      var r = fresh(), ctx = ok[Math.floor(Math.random() * ok.length)];
      return encode(ctx, kind && GS.typesOf(ctx, data).indexOf(kind) > -1 ? kind : '', r);
    }
    function pick(gr){
      var c = contexts.filter(function(x){ return x.graph === gr; })[0];
      if(c){ ctxSel = c.id; gsel.value = c.id; code = 0; draw(true); }
    }
    function gate(ctx){
      var c = core(), gt = c && c.gate ? c.gate('tools', SLUG, ctx.topic) : '';
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h" tabindex="-1">' + esc(ctxName(ctx).replace(/ \(Premium\)$/, '')) + ' drills are part of Premium</h2></div>' + (gt || '<p>These drills are part of Premium.</p>') +
        '<p class="bt-small">The PPC and supply-and-demand drills are free, and Explore draws every graph.</p><div class="bt-actions"><button type="button" class="btn-press sm ls-btn ls-pri gs-free">Practice supply and demand</button></div>';
      area.querySelector('.gs-free').addEventListener('click', function(){ ctxSel = 'sd'; gsel.value = 'sd'; code = 0; draw(true); });
      var sp0 = GS.freeSpec(ctx.graph, data); sp0.do = [];
      stage.innerHTML = '<figure class="gs-qfig"><div class="gs-host"><div class="mic-gr-stage">' + G.svg(sp0, {}) + '</div></div></figure>'; why.innerHTML = ''; det.innerHTML = '';
      if(s){ s.caption('The PPC and supply-and-demand drills are free, and Explore draws this graph for everyone.', 'quiz'); s.pills([{ html: 'Premium', tone: 'accent' }], 'left', 'quiz'); }
      if(std){ s.done(false, 'quiz'); s.task({ kicker: 'Test yourself', title: esc(ctxName(ctx).replace(/ \(Premium\)$/, '')) + ' drills are part of Premium', todo: 'Pick another graph above, or practice supply and demand.' }, 'quiz'); }
    }

    function draw(focus){
      if(!code) code = choose();
      var d = decode(code);
      if(!d.ctx){ code = choose(); d = decode(code); }
      if(gsel.value !== (ctxSel || '')) gsel.value = ctxSel || '';
      if(isLocked(d.ctx)){ gate(d.ctx); return; }
      var r = M.rng(d.seed), p = GS.generate(r, d.ctx, d.kind || undefined, data), results = [], firsts = {};
      // One response per graded spec: the main graph, and the graph to shade.
      var resp = { shifts: {}, eq: null, point: null, labels: {}, line: null, shade: [] }, respS = { shifts: {}, eq: null, point: null, labels: {}, line: null, shade: [] };
      var head = (CTX_NAME[p.ctx] || GS.SHORT[p.graph]) + ': ' + (p.type === 'move' ? 'shift or movement' : p.type === 'draw' ? 'draw it' : p.type === 'shade' ? 'shade it' : p.type === 'mark' ? 'mark it' : 'shift it');
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h" tabindex="-1">' + esc(head) + '</h2><p class="bt-code">Problem code <b>' + code + '</b> <a href="?seed=' + code + '">Link to this problem</a></p></div>' +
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
        if(std){ s.done(false, 'quiz'); s.task({ kicker: 'Test yourself', title: esc(head), todo: 'Score each rubric point in turn, then Check.' }, 'quiz'); }
      } else area.insertBefore(fig, steps);
      function paintRubric(cur){
        rub.innerHTML = p.steps.map(function(x, i){
          var st = firsts[x.key], cls = st === true ? 'is-ok' : st === false ? 'is-no' : i === cur ? 'is-cur' : '';
          return '<li class="' + cls + '"><span class="gs-rk" aria-hidden="true">' + (st === true ? '✓' : st === false ? '✕' : i + 1) + '</span>' + esc(TASK[baseTask(x.key)]) + '<span class="sr-only">' + (st === true ? ': right the first time' : st === false ? ': not right the first time' : i === cur ? ': now' : '') + '</span></li>';
        }).join('');
      }
      function isShade(x){ return x.spec && x.spec === p.shade; }
      /* A PPC drawn with its two goods on the other axes is a correct PPC too (tools v2, as AP Macroeconomics): the
         labels are graded as if put back, and the note says either way is right. */
      var swapped = false;
      function ppcSwap(L){
        swapped = false;
        if(p.graph !== 'ppc' || !L || L.x !== 'goodY' || L.y !== 'goodX') return L;
        var o = {}; for(var k0 in L) o[k0] = L[k0]; o.x = 'goodX'; o.y = 'goodY'; swapped = true; return o;
      }
      /* Every wrong label is marked on its own menu (a red outline and a word under it); returns the names of the
         wrong slots, the first one first. */
      function markLabels(form, spec, L){
        var want = G.keyResponse(spec).labels || {}, out = [], fixed = ppcSwap(L || {});
        (form.querySelectorAll('select[data-slot]') || []).forEach(function(sel){
          var slot = sel.getAttribute('data-slot'), wrong = (fixed[slot] || '') !== want[slot];
          var wrap = sel.closest('.mic-gr-label') || sel.parentNode, tag = wrap.querySelector('.gs-lbad');
          sel.classList.toggle('gs-bad', wrong); sel.setAttribute('aria-invalid', String(wrong));
          if(wrong){ if(!tag){ tag = el('span', 'gs-lbad'); wrap.appendChild(tag); } tag.textContent = fixed[slot] ? 'Not this one' : 'Choose one'; out.push(/^f?x$/.test(slot) ? 'a horizontal axis' : /^f?y$/.test(slot) ? 'a vertical axis' : 'the label of ' + G.curveName(slot, spec)); }
          else if(tag) tag.remove();
        });
        return out;
      }
      /* The graph as one step shows it: only that step's controls are live. A
         choice step shows the graph as it stands, read only. */
      function show(i){
        var x = p.steps[i] || {}, t = x.kind === 'graph' ? x.task : null, base = x.spec || (p.steps.slice(0, i).filter(function(z){ return z.spec; }).pop() || {}).spec || p.spec;
        var sp = viewSpec(base, t), R0 = base === p.shade ? respS : resp;
        if(t === 'shade' || base === p.shade) sp.letters = true;
        mnt = G.mount(gh, sp, { readonly: !t });
        var st = { shifts: R0.shifts, eq: t === 'equilibrium' ? (R0.eq || G.eq(base, {})) : R0.eq, point: R0.point, labels: t === 'labels' ? {} : R0.labels, line: R0.line, shade: R0.shade };
        mnt.set(st);
        var rs = gh.querySelector('.mic-gr-reset');
        if(rs && t !== 'labels' && t !== 'shift' && t !== 'point' && t !== 'shade' && t !== 'line') rs.remove();
        return mnt;
      }
      function step(i){
        if(i >= p.steps.length) return finish();
        var x = p.steps[i], sid = gid + '-s' + i, tries = 0, done = false, R0 = isShade(x) ? respS : resp;
        paintRubric(i);
        var g2 = show(i);
        var f = el('form', 'bt-part cd-step gs-step');
        f.setAttribute('novalidate', ''); f.setAttribute('aria-labelledby', sid + '-l');
        var hd = '<p class="cd-label" id="' + sid + '-l"><span class="cd-n">Step ' + (i + 1) + ' of ' + p.steps.length + '</span> ' + esc(x.label) + '</p>' + (x.hint && !std ? '<p class="bt-small gs-hint">' + esc(x.hint) + '</p>' : '');
        var body = '';
        if(x.kind === 'choice'){
          var ord = x.fixed ? x.options.map(function(o, k){ return k; }) : window.ApMicroQuestions.shuffle(x.options.map(function(o, k){ return k; }));
          body = '<fieldset class="cd-opts"><legend class="sr-only">' + esc(x.label) + '</legend>' + ord.map(function(k){
            return '<div class="bt-radio cd-opt"><input type="radio" name="' + sid + '" id="' + sid + '-o' + k + '" value="' + k + '"><label for="' + sid + '-o' + k + '">' + esc(x.options[k]) + '</label></div>';
          }).join('') + '</fieldset>';
        } else body = '<div class="gs-stepctl"></div>';
        f.innerHTML = hd + body + '<div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div>';
        steps.appendChild(f);
        if(x.kind === 'graph') liftControls(gh, f.querySelector('.gs-stepctl'));
        var fb = f.querySelector('.cd-fb');
        // Standard frame: the step's hint behind Hint, the answer after one wrong Check.
        var lad = T.stepLadder(s, f, x.hint ? esc(x.hint) : '', function(){ reveal(); });
        f.addEventListener('submit', function(e){ e.preventDefault(); check(); });
        function lockStep(){ if(lad && lad.row.parentNode) lad.row.parentNode.removeChild(lad.row); done = true; f.querySelectorAll('input').forEach(function(q){ q.disabled = true; }); if(g2 && g2.lock) g2.lock(); }
        function next(right){
          if(firsts[x.key] === undefined) firsts[x.key] = right;
          var bt = baseTask(x.key);
          results.push({ id: SLUG + ':' + p.ctx + ':' + x.key, correct: right, topic: (data.partTopics && data.partTopics[bt]) || p.topic, practice: x.practice, level: x.level || 'apply', diff: 2, group: bt });
          f.querySelector('.bt-actions').innerHTML = '';
          paintRubric(i + 1);
          step(i + 1);
          var nx = steps.lastElementChild;
          if(nx && nx !== f){ var q = nx.querySelector('input:not([disabled]), select:not([disabled]), .mic-gr-handle'); if(q) q.focus(); }
        }
        function current(){
          var r2 = g2.get(), cur = { shifts: R0.shifts, eq: R0.eq, point: R0.point, labels: R0.labels, line: R0.line, shade: R0.shade };
          if(x.task === 'labels') cur.labels = ppcSwap(r2.labels);
          if(x.task === 'shift') cur.shifts = r2.shifts;
          if(x.task === 'equilibrium') cur.eq = r2.eq;
          if(x.task === 'point') cur.point = r2.point;
          if(x.task === 'line') cur.line = r2.line;
          if(x.task === 'shade') cur.shade = r2.shade;
          return cur;
        }
        function blankNote(cur){
          if(x.task === 'labels') return G.labelSlots(x.spec).some(function(sl){ return !cur.labels[sl]; }) ? 'Choose a label for every axis, curve and line first.' : '';
          if(x.task === 'shift') return moved(cur.shifts) ? '' : 'Move a curve first: drag it, or use its button and the arrow keys.';
          if(x.task === 'equilibrium'){ var e0 = G.eq(x.spec, {}); return cur.eq && (Math.abs(cur.eq[0] - e0[0]) > 1e-9 || Math.abs(cur.eq[1] - e0[1]) > 1e-9) ? '' : 'Move E2 off E1 first, to where the curves cross now.'; }
          if(x.task === 'point') return cur.point ? '' : 'Place the point first: tap the graph.';
          if(x.task === 'line') return cur.line != null && Math.abs(cur.line - G.lineStart(viewSpec(x.spec, 'line'))) > 1e-9 ? '' : 'Move the line first: drag it, or use its button and the arrow keys.';
          if(x.task === 'shade') return cur.shade && cur.shade.length ? '' : 'Shade the area first: tap each part of it.';
          return '';
        }
        function keep(cur){ if(isShade(x)) respS = cur; else resp = cur; R0 = cur; }
        function reveal(){
          if(x.kind === 'choice'){ var c = f.querySelector('input[value="' + x.correct + '"]'); if(c) c.checked = true; fb.innerHTML = '<span class="mic-mark no">Shown</span> ' + esc(x.why[x.correct].replace(/^Yes\. /, '')); }
          else {
            var cur = current(), K = GS.keyResponse(x.spec);
            if(x.task === 'labels') cur.labels = K.labels;
            if(x.task === 'shift') cur.shifts = K.shifts;
            if(x.task === 'equilibrium') cur.eq = G.eq(x.spec, cur.shifts);
            if(x.task === 'point') cur.point = K.point;
            if(x.task === 'line') cur.line = K.line;
            if(x.task === 'shade') cur.shade = K.shade;
            keep(cur); g2.set(cur);
            if(x.task === 'shift' || x.task === 'point' || x.task === 'shade') g2.showKey(true);
            f.querySelectorAll('select').forEach(function(q){ q.value = cur.labels[q.getAttribute('data-slot')] || ''; });
            fb.innerHTML = '<span class="mic-mark no">Shown</span> ' + esc(shownNote(x.task));
          }
          f.classList.add('is-shown');
          lockStep(); next(false);
        }
        function shownNote(t){
          var sp = x.spec;
          if(t === 'labels') return G.panels(sp).map(function(pn){ return (G.panels(sp).length > 1 ? pn.title + ': ' : '') + 'vertical axis ' + G.labelText(pn.y, sp.names) + ', horizontal axis ' + G.labelText(pn.x, sp.names); }).join('. ') + '.';
          if(t === 'shift') return 'With ' + sp.key.because + ', ' + sp.key.shifts.map(function(z){ return G.curveName(z.curve, sp) + ' shifts ' + (z.dir === 'toward' ? 'toward equality' : z.dir === 'away' ? 'away from equality' : z.dir); }).join(' and ') + ' (dashed in green).';
          if(t === 'equilibrium') return 'E2 sits where the curves cross now.';
          if(t === 'point') return 'Point ' + (sp.pointLabel || 'X') + ' is dashed in green.';
          if(t === 'line') return 'The line is now where it belongs.';
          if(t === 'shade') return 'The area is outlined in green: ' + (G.REGION_HINT[[].concat(sp.key.shade)[0]] || capFirst(regionWord([].concat(sp.key.shade)[0])) + '.');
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
            var pt = GR.graph(x.spec, cur).points.filter(function(z){ return z.id === x.task; })[0];
            ok = pt.ok; note = pt.ok ? okNote(x.task) : GS.refine(x.spec, x.task, cur, pt.note);
            if(x.task === 'labels'){ var bad = markLabels(f, x.spec, g2.get().labels); if(!ok && bad.length > 1) note += ' Also check: ' + bad.slice(1).join(', ') + '.'; if(ok && swapped) note = 'Every axis and curve is labeled. The two goods can go on either axis of a PPC.'; }
            if(ok) keep(cur);
          }
          tries++;
          if(ok){
            f.classList.add('is-right'); f.classList.remove('is-wrong');
            fb.innerHTML = '<span class="mic-mark ok">Correct</span> ' + esc(note);
            if(s) s.pills([{ html: esc(TASK[baseTask(x.key)]) + ' ✓', tone: 'good' }], 'left', 'quiz');
            lockStep(); next(tries === 1); return;
          }
          f.classList.add('is-wrong');
          if(s) s.pills([{ html: esc(TASK[baseTask(x.key)]) + ': not yet', tone: 'warn' }], 'left', 'quiz');
          fb.innerHTML = '<span class="mic-mark no">Not yet</span> ' + esc(note) + (lad ? '' : '<div class="bt-actions"><button type="button" class="bt-btn cd-show">Show the answer</button></div>');
          if(lad) lad.attempt(); else fb.querySelector('.cd-show').addEventListener('click', reveal);
          if(firsts[x.key] === undefined) firsts[x.key] = false;
          paintRubric(i);
        }
        function okNote(t){
          if(t === 'labels') return 'Every axis, curve and line is labeled.';
          if(t === 'shift') return 'Right curve, right way.';
          if(t === 'equilibrium') return 'E2 is where the curves cross now.';
          if(t === 'point') return 'That is where it belongs.';
          if(t === 'line') return 'That is where the line belongs.';
          if(t === 'shade') return 'That is exactly the area.';
          return '';
        }
      }
      function finish(){
        paintRubric(-1);
        var right = results.filter(function(z){ return z.correct; }).length;
        var sol = area.querySelector('.bt-solution');
        sol.hidden = false;
        sol.innerHTML = '<h3 tabindex="-1">Worked solution</h3><ol class="bt-steps">' + p.solution.map(function(z){ return '<li>' + esc(z) + '</li>'; }).join('') + '</ol>';
        T.record(SLUG, results);
        T.event('apmicro-drill-check', { tool: SLUG, correct: right, total: results.length });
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
    if(want && want.graph){ var c0 = contexts.filter(function(x){ return x.graph === want.graph; })[0]; if(c0){ ctxSel = c0.id; gsel.value = c0.id; } }
    draw(false);
    return { pick: pick };
  }
})();
