/* MHC Presentation Lab (immunology/tools/mhc-presentation-lab.html): docs/tools-v2-mhc-presentation-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: where a protein was made decides which class carries it, and the groove
   decides which pieces fit.

   The picture: one cell cut open (canvas, LevlFx.canvas: a still layer painted once, the traffic on top) with the
   class I route up the left side (proteasome, TAP, loading in the ER) and the class II route up the right
   (acid endosome, cathepsins, the invariant chain and CLIP, HLA-DM), the surface across the top with a CD8 and a
   CD4 T cell waiting outside. Beside it, the complexes at the surface hour by hour (SVG). Take a part out and the
   traffic stops at its step: the pile-up in the picture is read from the model. Model: ImmMath.mhcPresentationLab.
   Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.mhcPresentationLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'mhc-presentation-lab', P = X.P, END = P.END;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function d0(t){ return String(Math.round(t)); }
  /* one color per idea, the same here as in the CSS and the cause line */
  var C = { one: '#1D4ED8', two: '#C2410C', pep: '#6D28D9', prot: '#4D7C6F', stop: '#B91C1C',
    cell: '#EAF4F8', er: '#DCEAF7', endo: '#F8E4D5', cd8: '#BFD4F5', cd4: '#F6D9C4', dm: '#0F766E' };
  var ROUTES = [
    { id: 'cytosol', tag: 'Made here', long: 'Made here, in the cytosol', cell: 'this cell' },
    { id: 'outside', tag: 'Taken in', long: 'Taken in from outside', cell: 'a macrophage' },
    { id: 'cross', tag: 'Taken in, dendritic cell', long: 'Taken in by a dendritic cell', cell: 'a dendritic cell' }
  ];
  var CHIPS = [
    { id: 'prot', t: 'Proteasome', short: 'Proteasome' },
    { id: 'tap', t: 'TAP', short: 'TAP' },
    { id: 'b2m', t: 'Beta-2 microglobulin', short: '\u03b2\u2082m' },
    { id: 'cath', t: 'Cathepsins', short: 'Cathepsins' },
    { id: 'ii', t: 'Invariant chain', short: 'Invariant ch.' },
    { id: 'dm', t: 'HLA-DM', short: 'HLA-DM' }
  ];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { route: 0, ko: '', add: 0, t: END }, st = EX, S = { mode: 'explore', q: null };
    var PRESET = 'virus';
    function optOf(o){ o = o || st; return { route: ROUTES[o.route].id, ko: o.ko, add: o.add }; }
    function koHas(id){ return (st.ko || '').split(',').indexOf(id) >= 0; }
    function koToggle(id){
      var list = (st.ko || '').split(',').filter(function(x){ return x; });
      var i = list.indexOf(id);
      if(i >= 0) list.splice(i, 1); else list.push(id);
      st.ko = list.join(',');
    }

    /* ---- the stage */
    var stage = el('div', 'mp-stage');
    var head = K.head({ purpose: 'Where the protein was decides which class carries it', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'mp-scene', '<svg class="mp-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="mp-bg"></g><g class="mp-ax"></g><g class="mp-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.mp-bg'), gAx = svg.querySelector('.mp-ax'), gCv = svg.querySelector('.mp-cv');
    var field = el('div', 'mp-field'), key = el('div', 'mp-key');
    [field, key].forEach(function(x){ x.setAttribute('aria-hidden', 'true'); scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'mp-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the cases */
    var PRE = [
      { id: 'virus', t: 'A virus made inside', short: 'Virus', set: { route: 0, ko: '', add: 0 } },
      { id: 'yeast', t: 'A yeast swallowed', short: 'Yeast', set: { route: 1, ko: '', add: 0 } },
      { id: 'notap', t: 'No TAP', short: 'No TAP', set: { route: 0, ko: 'tap', add: 0 } },
      { id: 'nob2m', t: 'No beta-2 microglobulin', short: 'No \u03b2\u2082m', set: { route: 0, ko: 'b2m', add: 0 } },
      { id: 'noii', t: 'No invariant chain', short: 'No Ii', set: { route: 1, ko: 'ii', add: 0 } },
      { id: 'cross', t: 'Cross-presentation', short: 'Cross', set: { route: 2, ko: '', add: 0 } }
    ];
    var pre = el('div', 'mp-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Six cases to try');
    PRE.forEach(function(p){
      var b = el('button', 'mp-p', '<span class="mp-long">' + p.t + '</span><span class="mp-short">' + p.short + '</span>');
      b.type = 'button'; b.setAttribute('data-id', p.id); b.setAttribute('aria-label', p.t);
      b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b);
    });
    var koRow = el('div', 'mp-ko'); koRow.setAttribute('role', 'group'); koRow.setAttribute('aria-label', 'Take a part out');
    koRow.appendChild(el('span', 'mp-ko-t', 'Take a part out'));
    CHIPS.forEach(function(c){
      var b = el('button', 'mp-c', '<span class="mp-long">' + c.t + '</span><span class="mp-short">' + c.short + '</span>');
      b.type = 'button'; b.setAttribute('data-id', c.id); b.setAttribute('aria-label', 'Take out ' + c.t);
      b.addEventListener('click', function(){
        koToggle(c.id); PRESET = matchPreset(); cue.hide(true); play.stop(); tour.did('ko');
        fresh(); say((koHas(c.id) ? c.t + ' taken out. ' : c.t + ' put back. ') + cause.text());
        flash();
      });
      koRow.appendChild(b);
    });
    var addB = el('button', 'mp-c mp-add', '<span class="mp-long">Add a ready-cut peptide</span><span class="mp-short">Add peptide</span>');
    addB.type = 'button'; addB.setAttribute('aria-label', 'Add a ready-cut peptide from outside');
    addB.addEventListener('click', function(){
      st.add = st.add ? 0 : 1; PRESET = matchPreset(); cue.hide(true); play.stop(); tour.did('ko');
      fresh(); say((st.add ? 'A ready-cut peptide added from outside. ' : 'The added peptide taken away. ') + cause.text()); flash();
    });
    koRow.appendChild(addB);
    ctl.appendChild(pre); ctl.appendChild(koRow);
    function flash(){ if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); }
    function paintCtl(){
      [].forEach.call(pre.children, function(b){
        var on = b.getAttribute('data-id') === PRESET;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      CHIPS.forEach(function(c){
        var b = koRow.querySelector('[data-id="' + c.id + '"]'), on = koHas(c.id);
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      addB.classList.toggle('is-on', !!st.add); addB.setAttribute('aria-pressed', st.add ? 'true' : 'false');
      pre.hidden = koRow.hidden = !!S.q;
    }
    function preset(id){
      var p = PRE.filter(function(x){ return x.id === id; })[0];
      if(!p) return;
      PRESET = id; cue.hide(true); play.stop();
      for(var k in p.set) st[k] = p.set[k];
      kR.value(st.route); st.t = END; tf = END; hT.value(END); fresh();
      tour.did('route'); say(p.t + '. ' + cause.text()); flash();
    }
    function matchPreset(){
      var hit = '';
      PRE.forEach(function(p){ if(p.set.route === st.route && p.set.ko === st.ko && p.set.add === st.add) hit = p.id; });
      return hit;
    }

    /* ---- the model as drawn */
    var D = null, cur = null;
    function build(){ D = X.run(optOf()); cur = X.at(D, st.t); }
    function fresh(){ build(); paintCtl(); layout(true); render(); refLater(); if(FC) FC.kick(); }

    /* ================================================================ layout */
    function plainQ(){ return !!S.q; }
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 330 && W >= 640), plain: plainQ() };
      if(g.plain){
        g.box = [6, 6, W - 12, H - 12]; g.P = [8, 10, W - 16, H - 20];
        g.x0 = g.P[0] + 40; g.x1 = g.P[0] + g.P[2] - 20; g.y0 = g.P[1] + 26; g.y1 = g.P[1] + g.P[3] - 26;
        g.key = [-999, -999];
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.54, 330, 660);
        g.box = [0, 0, g.LW, H];
        g.P = [g.LW + 4, 14, W - g.LW - 20, H - 28];
      } else {
        g.TH = clamp(Math.round(H * 0.63), 210, 410);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3], foot = H < 300 ? 58 : 78;
      g.foot = foot;
      g.track = [bx + 30, by + bh - 25, bx + bw - 30, by + bh - 25];   // low in its strip, so the first cue stands on the strip and not on the cell
      g.ml = g.wide ? 48 : 46;
      g.x0 = g.P[0] + g.ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 20 : 12); g.y0 = g.P[1] + (g.wide ? 38 : 32); g.y1 = g.P[1] + g.P[3] - (g.wide ? 40 : 34);
      g.key = [W - (bx + bw) + 10, by + bh - foot + 6];      // from the right edge: the first cue stands on the left
      return g;
    }
    function xo(t){ return G.x0 + clamp(t, 0, END) / END * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * END; }
    var TOP = 800;
    function yo(v){ return G.y1 - (G.y1 - G.y0) * clamp(v / TOP, 0, 1); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 480 : 250 + (W > 520 ? 350 : 312);
      if(S.q && W < 760) want = Math.min(want, W * 1.12);     // a question's picture has no graph under it
      if(vh < 640) want = Math.max(236, Math.min(want, vh - 156));
      scene.style.height = f1(want) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); themeIn();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      field.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 360);
      scene.classList.toggle('is-short', H < 300);
      field.style.cssText = 'left:' + f1(G.box[0]) + 'px;top:' + f1(G.box[1]) + 'px;width:' + f1(G.box[2]) + 'px;height:' + f1(G.box[3] - G.foot) + 'px';
      key.style.right = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px'; key.hidden = G.plain || H < 300;
      if(G.track) kR.place(G.track, tagSide());
      kR.hide(!!S.q); hT.hide(!!S.q);
      drawBg(); drawAx(); render();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }

    /* ---- the wall and the paper */
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawBg(){
      var o = '', W = G.W, H = G.H;
      o += '<rect width="' + W + '" height="' + H + '" class="mp-wall"/>';
      if(!G.plain){
        var bx = G.box[0], by = G.box[1], bw = G.box[2], bh = G.box[3];
        o += '<rect x="' + f1(bx) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(bh - G.foot) + '" class="mp-out"/>';
        o += '<rect x="' + f1(bx) + '" y="' + f1(by + bh - G.foot) + '" width="' + f1(bw) + '" height="' + f1(G.foot) + '" class="mp-bar"/>';
      }
      var Pb = G.P;
      o += '<rect x="' + f1(Pb[0] + 3) + '" y="' + f1(Pb[1] + 5) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" fill="#0B1B33" opacity=".16"/>' +
        '<rect x="' + f1(Pb[0]) + '" y="' + f1(Pb[1]) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" class="mp-paper"/>';
      gBg.innerHTML = o;
    }
    var YT = [0, 200, 400, 600, 800];
    function drawAx(){
      if(G.plain){ gAx.innerHTML = ''; return; }
      var o = '', i, step = (G.y1 - G.y0) < 170 ? 2 : 1;
      for(i = 0; i < YT.length; i += step){
        var y = yo(YT[i]);
        o += '<path class="mp-gr" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>' + tx(G.x0 - 7, y + 5, X.com(YT[i]), 'mp-tk', 'end');
      }
      for(i = 0; i <= 4; i++)
        o += '<path class="mp-gr is-half" d="M' + f1(xo(i * 6)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(i * 6), G.y1 + 18, d0(i * 6), 'mp-tk', 'middle');
      o += '<path class="mp-axl" d="M' + f1(G.x0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(G.x1) + '"/>' +
        tx((G.x0 + G.x1) / 2, G.y1 + (G.wide ? 37 : 34), 'hours', 'mp-tt', 'middle') +
        '<text class="mp-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 14 : 11)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">' +
        (G.wide ? 'complexes at the surface' : 'complexes') + '</text>';
      gAx.innerHTML = o;
    }

    /* ================================================================ what is true right now */
    function lineOf(get){
      var d = '', i, TT = Math.round(st.t * 2) / 2;
      for(i = 0; i <= TT + 1e-9; i += 0.5) d += (i ? 'L' : 'M') + f1(xo(i)) + ' ' + f1(yo(get(X.at(D, i))));
      return d;
    }
    function render(){
      if(!G || !D) return;
      cur = X.at(D, st.t);
      if(G.plain){ gCv.innerHTML = drawQ(S.q.p); aria(); return; }
      var o = '';
      o += '<path class="mp-line is-two" d="' + lineOf(function(a){ return a.cls2; }) + '"/>';
      o += '<path class="mp-line is-one" d="' + lineOf(function(a){ return a.cls1; }) + '"/>';
      o += '<path class="mp-now" d="M' + f1(xo(st.t)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>';
      o += '<circle class="mp-dot is-one" cx="' + f1(xo(st.t)) + '" cy="' + f1(yo(cur.cls1)) + '" r="5.5"/>';
      o += '<circle class="mp-dot is-two" cx="' + f1(xo(st.t)) + '" cy="' + f1(yo(cur.cls2)) + '" r="5.5"/>';
      // the two names, each above its own line: the upper one early, the lower one late, where the lines are apart
      if(st.t > 2){
        var oneUp = cur.cls1 >= cur.cls2, tU = Math.min(st.t * 0.5, END * 0.3), tL = Math.min(st.t * 0.72, END * (G.x1 - G.x0 < 280 ? 0.42 : 0.56));
        [[oneUp, tU, 'end'], [!oneUp, tL, 'middle']].forEach(function(q){
          var a1 = X.at(D, q[1]); o += tx(xo(q[1]) - (q[2] === 'end' ? 6 : 0), yo(q[0] ? a1.cls1 : a1.cls2) - 10, q[0] ? 'class I' : 'class II', 'mp-en ' + (q[0] ? 'is-one' : 'is-two'), q[2]);
        });
      }
      o += tx((G.x0 + G.x1) / 2, G.P[1] + 18, 'what this cell is showing', 'mp-tt', 'middle');
      gCv.innerHTML = o;
      paintKey(); hT.place(); if(cue.active()) cue.place();
      if(!S.q) paintCause();
      aria();
    }
    function paintKey(){
      var outside = st.route > 0;
      key.innerHTML = (G.wide ? '<span class="is-prot">whole protein</span>' : '') + '<span class="is-pep">peptide</span>' +
        (outside ? '<span class="is-clip">' + (koHas('ii') ? 'something else' : 'CLIP') + '</span>' : '');
    }
    function hourWord(t){ return t < 1 ? 'the first minutes' : 'hour ' + d0(t); }
    function routeWord(){ return ROUTES[st.route].long.toLowerCase(); }
    function paintCause(){
      var r = ROUTES[st.route].id, stop = cur.stop;
      if(stop){
        var pile = { prot: 'whole protein molecules waiting in the cytosol', tap: 'peptides waiting in the cytosol',
          b2m: 'peptides waiting in the ER', cath: 'whole protein molecules waiting in the endosome',
          ii: 'peptides waiting in the endosome', dm: 'class II molecules at the surface still holding CLIP' }[stop];
        var amount = { prot: cur.protein, tap: cur.cyt, b2m: cur.er, cath: cur.swal, ii: cur.end, dm: cur.clip }[stop];
        return cause.say('With ' + X.PART_NAME[stop] + ' gone the traffic stops at that step: ' + X.com(amount) + ' ' + pile +
          ' by ' + hourWord(st.t) + ', and ' + (stop === 'dm' ? 'only ' + X.com(cur.cls2) + ' [[two|class II]] molecules at the surface carry this peptide.' :
          (stop === 'cath' || stop === 'ii' ? 'only ' + X.com(cur.cls2) + ' [[two|class II]] complexes' : 'only ' + X.com(cur.cls1) + ' [[one|class I]] complexes') + ' at the surface.') +
          (st.add && stop === 'tap' ? ' The ready-cut peptide added from outside steadies class I anyway: ' + X.com(cur.cls1) + ' complexes.' :
            st.add && stop === 'b2m' ? ' The added peptide cannot help: with no beta-2 microglobulin there is no molecule to steady.' : ''));
      }
      if(r === 'cytosol') return cause.say('The protein was ' + routeWord() + ', so it goes proteasome, TAP, loaded on [[one|class I]] in the ER: ' +
        X.com(cur.cls1) + ' complexes at the surface by ' + hourWord(st.t) + ', read by a CD8 T cell. Nothing is on [[two|class II]], because nothing was swallowed.');
      if(r === 'outside') return cause.say('The protein was ' + routeWord() + ', so it is cut in the acid endosome and loaded on [[two|class II]] once HLA-DM swaps CLIP out: ' +
        X.com(cur.cls2) + ' complexes by ' + hourWord(st.t) + ', read by a CD4 T cell. Nothing is on [[one|class I]], because nothing of it was made in the cytosol.');
      return cause.say('A dendritic cell took the protein in, so most of it goes to [[two|class II]] (' + X.com(cur.cls2) + ' complexes by ' + hourWord(st.t) +
        '), and some is cross-presented on [[one|class I]] (' + X.com(cur.cls1) + '), which is how a CD8 T cell can be primed against a virus that never infected this cell.');
    }
    function aria(){
      var t;
      if(S.q) t = qAria(S.q.p);
      else t = 'One cell cut open. The class I route runs up the left side: proteasome, TAP, loading in the ER. The class II route runs up the right: acid endosome, cathepsins, the invariant chain and HLA-DM. The protein is ' +
        routeWord() + '. At ' + hourWord(st.t) + ' there are ' + X.com(cur.cls1) + ' class I and ' + X.com(cur.cls2) + ' class II complexes at the surface' +
        (cur.stop ? ', and the traffic has stopped at ' + X.PART_NAME[cur.stop] : '') + '.';
      svg.setAttribute('aria-label', t);
    }

    /* ================================================================ the cell, drawn live
       Two layers: the cell itself (membrane, nucleus, ER with its folds, Golgi, mitochondria) is painted once into a
       canvas of its own and only again when the size or the state changes; everything that travels is drawn on top.
       Places are given on a 660 by 440 sheet and stretched to the box (px, py); sizes scale with U. */
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--mp-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--mp-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    var TAU = Math.PI * 2, V = null;                       // V: the measures of the drawing now
    function px(x){ return x / 660 * V.w; }
    function py(y){ return y / 440 * V.h; }
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function oval(c, x, y, rx, ry, fill, edge, lw, rot){
      c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
      if(fill){ c.fillStyle = fill; c.fill(); }
      if(edge){ c.strokeStyle = edge; c.lineWidth = lw || 1.5; c.stroke(); }
    }
    /* a ball lit from the upper left */
    function ball(c, x, y, r, light, col, edge, lw){
      var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
      g.addColorStop(0, light); g.addColorStop(0.55, col); g.addColorStop(1, edge);
      oval(c, x, y, r, r, g, edge, lw || Math.max(1, r * 0.09));
    }
    /* a way through the cell: a smooth line through the given places, walked at an even pace */
    function way(pts){
      var out = [], i, j, L = 0;
      for(i = 0; i < pts.length - 1; i++){
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        for(j = 0; j < 14; j++){
          var t = j / 14, t2 = t * t, t3 = t2 * t, q = [0, 0], a;
          for(a = 0; a < 2; a++) q[a] = 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3);
          out.push(q);
        }
      }
      out.push(pts[pts.length - 1].slice());
      out[0][2] = 0;
      for(i = 1; i < out.length; i++){ L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); out[i][2] = L; }
      out.len = L; return out;
    }
    function on(p, k){
      var s0 = clamp(k, 0, 1) * p.len, i = 1;
      while(i < p.length - 1 && p[i][2] < s0) i++;
      var a = p[i - 1], b = p[i], u = (s0 - a[2]) / Math.max(1e-6, b[2] - a[2]);
      return [mix(a[0], b[0], u), mix(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
    }
    function trace(c, p){ c.beginPath(); p.forEach(function(q, i){ if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); }
    /* the lane of a route: a soft band the traffic runs on, so the way reads even in a still picture */
    function lane(c, p, col, shut){
      c.save(); c.lineCap = 'round'; trace(c, p);
      c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 15 * V.U + 2; c.stroke();
      c.globalAlpha = shut ? 0.4 : 0.85; c.strokeStyle = shut ? '#7B8B95' : col; c.lineWidth = Math.max(1.5, 2.4 * V.U);
      c.setLineDash([1, Math.max(5, 7.5 * V.U)]); c.stroke(); c.restore();
    }

    /* ---- the molecules */
    /* stamps: a molecule is painted once, at the size and sharpness in use, and then only copied each frame */
    var STAMP = {}, STAMPS = 0;
    function stamp(c, key, x, y, turn, hw, up, down, paint){
      var d = Math.max(2, Math.abs(c.getTransform().a) || 1); key = key + '|' + f1(d * 10) + '|' + f1(hw * 4);
      var sp = STAMP[key];
      if(!sp){
        if(STAMPS > 220){ STAMP = {}; STAMPS = 0; }
        sp = STAMP[key] = document.createElement('canvas'); STAMPS++;
        sp.width = Math.ceil(hw * 2 * d); sp.height = Math.ceil((up + down) * d);
        var b = sp.getContext('2d'); b.scale(d, d); b.translate(hw, up); b.lineJoin = 'round'; paint(b);
      }
      if(turn){ c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(sp, -hw, -up, sp.width / d, sp.height / d); c.restore(); }
      else c.drawImage(sp, x - hw, y - up, sp.width / d, sp.height / d);
    }
    function protein(c, x, y, r, turn){ stamp(c, 'pr', x, y, turn, r * 1.5, r * 1.5, r * 1.5, function(b){ protein0(b, 0, 0, r, 0); }); }
    function peptide(c, x, y, r, turn){ stamp(c, 'pe', x, y, turn, r * 3.4, r * 1.8, r * 1.8, function(b){ peptide0(b, 0, 0, r, 0); }); }
    function mhc(c, x, y, h, cl, load){ stamp(c, 'm' + cl + (load || ''), x, y, 0, h * 0.62, h * 1.02, h * 0.24, function(b){ mhc0(b, 0, 0, h, cl, load); }); }
    function vesicle(c, x, y, r, cl, load){ stamp(c, 'v' + cl + (load || ''), x, y, 0, r * 1.25, r * 1.25, r * 1.25, function(b){ vesicle0(b, 0, 0, r, cl, load); }); }
    function barrel(c, x, y, h, rot, gone){ stamp(c, 'b' + (gone ? 1 : 0), x, y, 0, h * 0.8, h * 0.8, h * 0.8, function(b){ barrel0(b, 0, 0, h, rot, gone); }); }
    function protein0(c, x, y, r, turn){
      // a whole protein: one chain folded on itself
      c.save(); c.translate(x, y); c.rotate(turn || 0);
      oval(c, 0, 0, r * 1.02, r * 0.86, 'rgba(38,92,72,.22)');
      c.lineCap = c.lineJoin = 'round';
      [['#1F5A45', r * 0.62], ['#56A585', r * 0.4], ['rgba(224,250,238,.75)', r * 0.11]].forEach(function(q, k){
        c.beginPath(); c.moveTo(-r * 0.78, r * 0.3);
        c.bezierCurveTo(-r * 0.9, -r * 0.9, -r * 0.1, -r * 0.9, -r * 0.12, -r * 0.05);
        c.bezierCurveTo(-r * 0.14, r * 0.9, r * 0.5, r * 0.8, r * 0.36, 0);
        c.bezierCurveTo(r * 0.25, -r * 0.75, r * 0.95, -r * 0.7, r * 0.78, r * 0.25);
        c.strokeStyle = q[0]; c.lineWidth = Math.max(k === 1 ? 1.4 : k ? 0.6 : 2.4, q[1]); c.stroke();
      });
      c.restore();
    }
    function peptide0(c, x, y, r, turn, col){
      // a cut piece: a short string of beads
      var i; c.save(); c.translate(x, y); c.rotate(turn || 0);
      for(i = -1.5; i < 2; i++){ oval(c, i * r * 1.15, Math.sin(i * 2) * r * 0.25, r, r, col || '#8B4DF0', col ? '#5E6B74' : '#4A1793', Math.max(0.8, r * 0.3)); }
      c.restore();
    }
    /* an MHC molecule standing on a membrane at (x, y), h tall. Class I: one long chain and its small partner, a
       groove shut at both ends. Class II: two chains of a kind, a groove open at both ends, the peptide hanging over. */
    function mhc0(c, x, y, h, cl, load, turn){
      var A = cl === 1 ? ['#A9C6FF', '#2F62E3', '#12338F'] : ['#FFD0AE', '#E0662A', '#7A2A08'],
        B = cl === 1 ? ['#F1F6FF', '#9FC0F7', '#3A62AE'] : ['#FFE7D3', '#F3A26C', '#9A4A1B'], lw = Math.max(1, h * 0.035), i;
      c.save(); c.translate(x, y); if(turn) c.rotate(turn);
      c.lineCap = 'round'; c.strokeStyle = A[2]; c.lineWidth = Math.max(1.6, h * 0.085);
      c.beginPath(); c.moveTo(-h * 0.16, h * 0.14); c.lineTo(-h * 0.16, -h * 0.24);
      if(cl === 2){ c.moveTo(h * 0.16, h * 0.14); c.lineTo(h * 0.16, -h * 0.24); } c.stroke();
      function dom(dx, dy, rx, ry, P2, rot){
        var g = c.createRadialGradient(dx - rx * 0.35, dy - ry * 0.45, ry * 0.05, dx, dy, Math.max(rx, ry) * 1.1);
        g.addColorStop(0, P2[0]); g.addColorStop(0.7, P2[1]); g.addColorStop(1, P2[1]); oval(c, dx, dy, rx, ry, g, P2[2], lw, rot);
      }
      dom(h * 0.17, -h * 0.33, h * 0.15, h * 0.16, B);
      dom(-h * 0.16, -h * 0.34, h * 0.16, h * 0.18, A);
      // the platform and the two walls of the groove
      dom(-h * 0.2, -h * 0.6, h * 0.24, h * 0.14, A); dom(h * 0.2, -h * 0.6, h * 0.24, h * 0.14, cl === 1 ? A : B);
      var pw = cl === 1 ? 0.24 : 0.43, n = cl === 1 ? 5 : 8;
      if(load) for(i = 0; i < n; i++) oval(c, mix(-pw, pw, i / (n - 1)) * h, -h * (0.78 + (i % 2) * 0.03), h * 0.075, h * 0.075, load === 'clip' ? '#C3CCD3' : '#8B4DF0', load === 'clip' ? '#5E6B74' : '#4A1793', Math.max(0.7, h * 0.022));
      if(cl === 1){ dom(-h * 0.36, -h * 0.75, h * 0.1, h * 0.13, A, 0.35); dom(h * 0.36, -h * 0.75, h * 0.1, h * 0.13, A, -0.35); }
      else { dom(-h * 0.25, -h * 0.7, h * 0.14, h * 0.07, A, 0.1); dom(h * 0.25, -h * 0.7, h * 0.14, h * 0.07, B, -0.1); }
      c.restore();
    }
    function vesicle0(c, x, y, r, cl, load){
      oval(c, x, y, r, r, 'rgba(255,255,255,.82)', cl === 1 ? '#3A62AE' : '#9A4A1B', Math.max(1.3, r * 0.15));
      oval(c, x, y, r * 0.8, r * 0.8, null, 'rgba(90,120,140,.35)', Math.max(0.6, r * 0.05));
      mhc0(c, x, y + r * 0.66, r * 1.42, cl, load);
    }
    function cross(c, x, y, r){
      c.save(); c.lineCap = 'round';
      [['#FFFFFF', 0.62], [C.stop, 0.34]].forEach(function(q){
        c.strokeStyle = q[0]; c.lineWidth = Math.max(2, r * q[1]);
        c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke();
      });
      c.restore();
    }
    /* the proteasome: four stacked rings of balls with a cap at the mouth. Taken out, only its empty outline is left */
    function barrel0(c, x, y, h, rot, gone){
      var w = h * 0.56, i, j; c.save(); c.translate(x, y); c.rotate(rot);
      if(gone){
        c.setLineDash([5, 4]); c.strokeStyle = C.stop; c.lineWidth = 2; rr(c, -w / 2, -h / 2, w, h, w * 0.3); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); c.stroke(); c.restore(); return;
      }
      var cols = [['#F9D7E4', '#C9688F'], ['#F3BCD1', '#A93F6D'], ['#F3BCD1', '#A93F6D'], ['#F9D7E4', '#C9688F']];
      oval(c, 0, -h * 0.47, w * 0.3, h * 0.06, '#5F1B3A');
      for(i = 0; i < 4; i++) for(j = 0; j < 4; j++){
        var bx = (j - 1.5) * w * 0.25, by = (i - 1.5) * h * 0.225, r = h * 0.128;
        ball(c, bx, by, r, '#FFF3F8', cols[i][0], cols[i][1], Math.max(0.9, h * 0.018));
      }
      // the cap that takes the protein in
      [[-0.24, 0.5, 0.15], [0.24, 0.5, 0.15], [0, 0.54, 0.17]].forEach(function(q){ ball(c, q[0] * w * 1.1, q[1] * h, h * q[2] * 0.8, '#FFF8E9', '#F1C67A', '#96661A', Math.max(0.9, h * 0.018)); });
      c.restore();
    }
    /* TAP: two halves side by side in the ER membrane, a channel between them */
    function tapArt(c, x, y, h, gone, open){
      c.save(); c.translate(x, y);
      if(gone){
        c.setLineDash([5, 4]); c.strokeStyle = C.stop; c.lineWidth = 2; rr(c, -h * 0.42, -h * 0.55, h * 0.84, h * 1.1, h * 0.25); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.stroke(); c.restore(); return;
      }
      [-1, 1].forEach(function(k){
        var g = c.createLinearGradient(-h * 0.4, 0, h * 0.4, 0); g.addColorStop(0, '#8FE0D4'); g.addColorStop(1, '#23857A');
        c.beginPath(); c.moveTo(k * h * 0.08, -h * 0.5); c.quadraticCurveTo(k * h * 0.5, -h * 0.6, k * h * 0.42, -h * 0.02);
        c.quadraticCurveTo(k * h * 0.66, h * 0.5, k * h * (0.32 + open * 0.05), h * 0.58); c.quadraticCurveTo(k * h * 0.1, h * 0.55, k * h * 0.12, h * 0.1); c.closePath();
        c.fillStyle = g; c.fill(); c.strokeStyle = '#0D4B45'; c.lineWidth = Math.max(1.2, h * 0.055); c.stroke();
      });
      c.restore();
    }
    /* a T cell leaning in from outside: a rough skin, a large nucleus, its receptors pointing at the surface */
    function tcell(c, x, y, r, cl, reads){ stamp(c, 't' + cl + (reads ? 1 : 0) + FONT.length, x, y, 0, r * 1.6, r * 1.6, r * 1.6, function(b){ tcell0(b, 0, 0, r, cl, reads); }); }
    function tcell0(c, x, y, r, cl, reads){
      var P1 = cl === 1 ? { l: '#EAF2FF', m: '#A9C4F2', e: '#4469B0', n: '#3D63B8', nd: '#1D3570', rc: '#1E3A72' }
        : { l: '#FFF3E8', m: '#F3C49E', e: '#B0683A', n: '#C06A35', nd: '#6B2E0B', rc: '#7C3D11' }, i, a, br = 0;
      c.save();
      if(reads){   // a cell that has read its peptide lights up
        var gl = c.createRadialGradient(x, y, r * 0.9, x, y, r * 1.55); gl.addColorStop(0, 'rgba(255,226,120,.85)'); gl.addColorStop(1, 'rgba(255,226,120,0)');
        oval(c, x, y, r * 1.55, r * 1.55, gl);
      }
      // receptors all round the lower half; the ones in the middle reach the molecules on the surface
      c.lineCap = 'round';
      for(i = -3; i <= 3; i++){
        a = Math.PI / 2 + i * 0.3; var len = r * (Math.abs(i) < 2 ? 0.34 : 0.22), bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r, ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
        [[P1.rc, 0.13], [P1.m, 0.055]].forEach(function(q){
          c.strokeStyle = q[0]; c.lineWidth = Math.max(q[1] < 0.1 ? 0.8 : 2, r * q[1]);
          c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey);
          [-0.5, 0.5].forEach(function(k){ c.moveTo(ex, ey); c.lineTo(ex + Math.cos(a + k) * len * 0.42, ey + Math.sin(a + k) * len * 0.42); }); c.stroke();
        });
      }
      c.beginPath();
      for(i = 0; i <= 90; i++){ a = i / 90 * TAU; var q2 = r * (1 + br + 0.022 * Math.sin(a * 17) + 0.014 * Math.sin(a * 7 + 1)); if(i) c.lineTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2); else c.moveTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2); }
      c.closePath();
      var g = c.createRadialGradient(x - r * 0.3, y - r * 0.2, r * 0.1, x, y, r * 1.05); g.addColorStop(0, P1.l); g.addColorStop(0.7, P1.m); g.addColorStop(1, P1.e);
      c.fillStyle = g; c.fill(); c.strokeStyle = P1.rc; c.lineWidth = Math.max(1.4, r * 0.05); c.stroke();
      ball(c, x, y, r * 0.66, cl === 1 ? '#7E9FE6' : '#E69A66', P1.n, P1.nd, Math.max(1, r * 0.04));
      c.fillStyle = '#FFFFFF'; c.font = '900 ' + f1(Math.max(11, r * 0.42)) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cl === 1 ? 'CD8' : 'CD4', x, y + r * 0.03);
      c.restore();
    }
    function pill(c, x, y, text, sub, fs, col){
      var pad = 7, f = fs || 12.5;
      c.font = '900 ' + f + 'px ' + FONT; var w1 = c.measureText(text).width;
      c.font = '700 ' + (f - 1) + 'px ' + FONT; var w2 = sub ? c.measureText(sub).width : 0, ww = Math.max(w1, w2) + pad * 2;
      var h = sub ? f * 2.5 : f * 1.56;
      x = clamp(x, ww / 2 + 4, V.w - ww / 2 - 4); y = clamp(y, h / 2 + 3, V.h - h / 2 - 3);
      stamp(c, 'pill' + PAPER + f1(h), x, y, 0, Math.ceil(ww / 2) + 8, h / 2 + 8, h / 2 + 8, function(b){ var w2 = Math.ceil(ww / 2) * 2, sd = Math.abs(b.getTransform().a);
        b.shadowColor = 'rgba(11,27,51,.28)'; b.shadowBlur = 5 * sd; b.shadowOffsetY = 1.5 * sd; b.fillStyle = PAPER; rr(b, -w2 / 2, -h / 2, w2, h, Math.min(h / 2, 10)); b.fill(); });
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = col || INK; c.font = '900 ' + f + 'px ' + FONT; c.fillText(text, x, y + (sub ? -f * 0.52 : 0.5));
      if(sub){ c.fillStyle = INK; c.font = '700 ' + (f - 1) + 'px ' + FONT; c.fillText(sub, x, y + f * 0.64); }
    }

    /* ---- the still part of the cell */
    function memY(x){ // the cut edge of the cell: it falls away at both sides, with a pit where something is being taken in
      var u = (x - V.w / 2) / (V.w / 2), y = V.mem + Math.pow(Math.abs(u), 3) * 30 * V.U + Math.sin(x / V.w * 11) * 2.2 * V.U;
      if(V.outside){ var d = (x - px(630)) / (11 * V.U + 3); y += 40 * V.U * Math.exp(-d * d); }
      return y;
    }
    function bilayer(c){
      // walked by its own length, so the heads stay evenly spaced round the pit
      var th = V.th, r = th * 0.24, step = r * 2.02, x = -8, i, P2 = [], last = null, acc = step;
      for(; x < V.w + 8; x += 0.6){
        var y = memY(x); if(last) acc += Math.hypot(x - last[0], y - last[1]);
        if(acc >= step){ var s2 = memY(x + 1) - memY(x - 1), L = Math.hypot(2, s2); P2.push([x, y, -s2 / L, 2 / L]); acc = 0; }
        last = [x, y];
      }
      function edge(k){ c.beginPath(); P2.forEach(function(q, n){ var ex = q[0] + q[2] * k, ey = q[1] + q[3] * k; if(n) c.lineTo(ex, ey); else c.moveTo(ex, ey); }); }
      edge(th / 2); c.strokeStyle = '#F6DFA6'; c.lineWidth = th * 0.95; c.stroke();
      c.strokeStyle = 'rgba(150,104,24,.5)'; c.lineWidth = Math.max(0.6, th * 0.055); c.beginPath();
      P2.forEach(function(q){ [-1, 1].forEach(function(k){ c.moveTo(q[0] + k * r * 0.4 + q[2] * th * 0.16, q[1] + q[3] * th * 0.16); c.lineTo(q[0] + k * r * 0.4 + q[2] * th * 0.84, q[1] + q[3] * th * 0.84); }); }); c.stroke();
      [0, th].forEach(function(k){ for(i = 0; i < P2.length; i++){ var q = P2[i]; ball(c, q[0] + q[2] * k, q[1] + q[3] * k, r, '#FFF6EC', '#EC9A72', '#9C4B2B', Math.max(0.6, r * 0.2)); } });
    }
    function mito(c, x, y, l, rot){
      var h = l * 0.44, i; c.save(); c.translate(x, y); c.rotate(rot);
      rr(c, -l / 2 + 2, -h / 2 + 4, l, h, h / 2); c.fillStyle = 'rgba(20,60,60,.16)'; c.fill();
      var g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#F9C9A4'); g.addColorStop(1, '#DB8357');
      rr(c, -l / 2, -h / 2, l, h, h / 2); c.fillStyle = g; c.fill(); c.strokeStyle = '#8A4224'; c.lineWidth = Math.max(1.2, l * 0.025); c.stroke();
      rr(c, -l / 2 + h * 0.13, -h / 2 + h * 0.13, l - h * 0.26, h * 0.74, h * 0.37); c.fillStyle = '#C5613A'; c.fill();
      c.lineCap = 'round'; c.strokeStyle = '#FBD9BE'; c.lineWidth = Math.max(1.4, h * 0.11); c.beginPath();
      for(i = 0; i < 6; i++){ var mx = -l / 2 + h * 0.45 + i * (l - h * 0.9) / 5, s1 = i % 2 ? 1 : -1; c.moveTo(mx, s1 * h * 0.33); c.quadraticCurveTo(mx + h * 0.1, 0, mx, -s1 * h * 0.08); } c.stroke();
      c.restore();
    }
    function erShape(c){
      // the open part of the ER where class I is loaded: a wide sac with uneven edges, on (165..412, 212..276)
      c.beginPath(); c.moveTo(px(186), py(214));
      c.bezierCurveTo(px(220), py(206), px(260), py(218), px(300), py(212)); c.bezierCurveTo(px(340), py(206), px(380), py(214), px(400), py(222));
      c.bezierCurveTo(px(418), py(236), px(416), py(262), px(398), py(272)); c.bezierCurveTo(px(360), py(282), px(330), py(270), px(290), py(276));
      c.bezierCurveTo(px(250), py(282), px(220), py(272), px(188), py(276)); c.bezierCurveTo(px(160), py(270), px(158), py(222), px(186), py(214)); c.closePath();
    }
    function ribo(c, x, y, r){ oval(c, x, y + r * 0.45, r * 0.8, r * 0.6, '#5E4A8C'); oval(c, x, y - r * 0.25, r, r * 0.78, '#8D74C4', '#3E2D68', Math.max(0.6, r * 0.22)); }
    function backdrop(c, w, h){
      var U = V.U, i, g;
      // outside: tissue fluid with a few fibers
      g = c.createLinearGradient(0, 0, 0, V.mem + 30); g.addColorStop(0, '#EFCFD6'); g.addColorStop(1, '#FBECE9'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.lineCap = 'round';
      for(i = 0; i < 7; i++){ c.strokeStyle = 'rgba(196,128,146,' + (0.12 + 0.05 * (i % 3)) + ')'; c.lineWidth = (3 + (i % 3) * 2.5) * U + 1; c.beginPath(); var fy = (rnd(i, 1) * 1.1 - 0.1) * V.mem;
        c.moveTo(-10, fy); c.bezierCurveTo(w * 0.3, fy + 34 * U * (rnd(i, 2) - 0.3), w * 0.6, fy - 30 * U * (rnd(i, 3) - 0.5), w + 10, fy + 40 * U * (rnd(i, 4) - 0.5)); c.stroke(); }
      function body(off){ c.beginPath(); c.moveTo(-6, h + 6); for(var x = -6; x <= w + 6; x += 2) c.lineTo(x, memY(x) + off); c.lineTo(w + 6, h + 6); c.closePath(); }
      // the outer face of the cell, curving away behind the cut
      c.save(); c.beginPath(); c.moveTo(-6, h); for(i = 0; i <= 60; i++){ var bx = w * i / 60, bu = (bx - w / 2) / (w / 2); c.lineTo(bx, V.mem - 17 * U + Math.pow(Math.abs(bu), 3) * 34 * U); } c.lineTo(w + 6, h); c.closePath();
      g = c.createLinearGradient(0, V.mem - 20 * U, 0, V.mem + 10 * U); g.addColorStop(0, '#F3C6A9'); g.addColorStop(1, '#D98B68'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(156,75,43,.55)'; c.lineWidth = 1.4; c.stroke();
      c.restore();
      // the cytosol, lighter where the light falls
      body(V.th / 2); g = c.createLinearGradient(0, V.mem, 0, h); g.addColorStop(0, '#D9F0E9'); g.addColorStop(0.5, '#BFE2DA'); g.addColorStop(1, '#93C6BE'); c.fillStyle = g; c.fill();
      c.save(); body(V.th / 2); c.clip();
      g = c.createRadialGradient(w * 0.42, V.mem + 40 * U, 10, w * 0.42, V.mem + 40 * U, w * 0.5); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      // the skeleton of the cell, and the crowd of small things in the cytosol
      c.strokeStyle = 'rgba(58,124,120,.2)'; c.lineWidth = Math.max(1, 2.2 * U);
      for(i = 0; i < 12; i++){ var a = -Math.PI * (0.04 + i * 0.084); c.beginPath(); c.moveTo(px(335), py(440)); c.quadraticCurveTo(px(335) + Math.cos(a) * w * 0.3, py(440) + Math.sin(a) * h * 0.5, px(335) + Math.cos(a + 0.12) * w * 0.72, py(440) + Math.sin(a + 0.12) * h * 1.05); c.stroke(); }
      for(i = 0; i < 230; i++){ var gx = rnd(i, 2) * w, gy = V.mem + rnd(i, 4) * (h - V.mem), gr = (1 + rnd(i, 6) * 2.1) * (0.5 + U * 0.5); oval(c, gx, gy, gr, gr, ['rgba(47,118,112,.22)', 'rgba(255,255,255,.55)', 'rgba(94,74,140,.2)'][i % 3]); }
      mito(c, px(43), py(218), 66 * U, -1.05); mito(c, px(478), py(420), 74 * U, -0.22); mito(c, px(630), py(425), 60 * U, 0.7);
      // the nucleus, double walled, with pores and its coiled contents
      var nx = px(335), ny = py(474), nr = 128 * U, nh = py(474) - py(352);
      oval(c, nx, ny + 5 * U, nr * 1.02, nh * 1.02, 'rgba(20,60,60,.18)');
      // the folds of the rough ER round the nucleus, studded with ribosomes, joined to the open sac above
      for(i = 3; i >= 1; i--){
        var ax = nr + i * 19 * U, ay = nh + i * (py(474) - py(455)) , a0 = -Math.PI * 0.84, a1 = -Math.PI * (0.24 + 0.02 * i), fw = 13 * U;
        c.lineCap = 'round';
        [['#2E5E8C', fw + Math.max(2, 3 * U)], ['#A9CDEB', fw], ['rgba(255,255,255,.55)', fw * 0.32]].forEach(function(q){ c.beginPath(); c.ellipse(nx, ny, ax, ay, 0, a0, a1); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); });
        for(var k = 0; k <= 26; k++){ var aa = mix(a0, a1, k / 26), side = k % 2 ? 1 : -1; ribo(c, nx + Math.cos(aa) * (ax + side * fw * 0.72), ny + Math.sin(aa) * (ay + side * fw * 0.72), 2.9 * U + 0.4); }
      }
      g = c.createRadialGradient(nx - nr * 0.35, ny - nh * 0.62, nr * 0.05, nx, ny, nr); g.addColorStop(0, '#E9DDFB'); g.addColorStop(0.55, '#B89BE4'); g.addColorStop(1, '#8561BF');
      oval(c, nx, ny, nr, nh, g, '#4B2E86', Math.max(1.6, 3 * U)); oval(c, nx, ny, nr - 6 * U, nh - 6 * U, null, 'rgba(75,46,134,.55)', Math.max(1, 1.6 * U));
      for(i = 0; i < 13; i++){ var pa = -Math.PI * (0.06 + i * 0.0735); oval(c, nx + Math.cos(pa) * (nr - 3 * U), ny + Math.sin(pa) * (nh - 3 * U), 5 * U, 3 * U, '#F4ECFF', '#4B2E86', Math.max(0.8, U), pa + Math.PI / 2); }
      c.save(); c.beginPath(); c.ellipse(nx, ny, nr - 9 * U, nh - 9 * U, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(75,46,134,.3)'; c.lineWidth = Math.max(1.4, 4 * U);
      for(i = 0; i < 16; i++){ var cx = nx + (rnd(i, 21) - 0.5) * nr * 1.7, cy = ny - rnd(i, 22) * nh * 0.9; c.beginPath(); c.moveTo(cx, cy); c.bezierCurveTo(cx + 18 * U, cy - 16 * U, cx + 22 * U, cy + 16 * U, cx + 42 * U, cy + 2 * U); c.stroke(); }
      c.restore(); ball(c, nx + nr * 0.45, ny - nh * 0.42, 17 * U, '#A182D6', '#6B47A8', '#472B80', 1);
      // the open sac of the ER, joined to the folds by two necks
      [px(286), px(366)].forEach(function(x){ [['#2E5E8C', 17], ['#C5DDF3', 13]].forEach(function(q){ c.strokeStyle = q[0]; c.lineWidth = q[1] * U; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, py(270)); c.lineTo(x, py(300)); c.stroke(); }); });
      c.save(); c.shadowColor = 'rgba(16,52,72,.35)'; c.shadowBlur = 9 * U; c.shadowOffsetY = 4 * U; erShape(c); c.fillStyle = '#C5DDF3'; c.fill(); c.restore();
      erShape(c); g = c.createLinearGradient(0, py(210), 0, py(278)); g.addColorStop(0, '#B4D2EE'); g.addColorStop(0.35, '#E7F2FC'); g.addColorStop(1, '#CFE3F6'); c.fillStyle = g; c.fill();
      c.strokeStyle = '#2E5E8C'; c.lineWidth = Math.max(3, 6.5 * U); c.stroke(); c.strokeStyle = '#A9CDEB'; c.lineWidth = Math.max(1.2, 3 * U); c.stroke();
      for(i = 0; i < 11; i++){ var ex = 204 + i * 18; if(ex > 218 && ex < 262) continue; ribo(c, px(ex), py(213) - 4.5 * U, 3.6 * U + 0.4); }
      for(i = 0; i < 9; i++){ var e2 = 236 + i * 19; if((e2 > 268 && e2 < 304) || (e2 > 350 && e2 < 384)) continue; ribo(c, px(e2), py(275.5) + 5 * U, 3.6 * U + 0.4); }
      // the Golgi: a stack of flat sacs
      for(i = 0; i < 4; i++){
        var gw = (118 - i * 15) * U, gx2 = px(322), gy2 = py(190) - i * 11.5 * U, gh = 8.5 * U;
        c.lineCap = 'round';
        [['#8E5C11', gh + Math.max(1.8, 2.6 * U)], [['#F5CB74', '#F2C063', '#EDB34F', '#E6A53C'][i], gh], ['rgba(255,255,255,.5)', gh * 0.28]].forEach(function(q){ c.beginPath(); c.moveTo(gx2 - gw / 2, gy2 - 5 * U); c.quadraticCurveTo(gx2, gy2 + 8 * U, gx2 + gw / 2, gy2 - 5 * U); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); });
        [-1, 1].forEach(function(k2){ ball(c, gx2 + k2 * (gw / 2 + 2 * U), gy2 - 5.5 * U, 6 * U, '#FFF0CF', '#EDB34F', '#8E5C11', 1); });
      }
      c.restore();
      bilayer(c);
    }
    var BACK = { cv: null, key: '' };
    function back(c, w, h){
      var d = c.canvas.width / w, k = [w, h, d, V.outside].join();
      if(BACK.key !== k){
        if(!BACK.cv) BACK.cv = document.createElement('canvas');
        BACK.cv.width = c.canvas.width; BACK.cv.height = c.canvas.height; BACK.key = k;
        var b = BACK.cv.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0); b.clearRect(0, 0, w, h); backdrop(b, w, h);
        // the ways are part of the still layer's measures: worked out once for each size
        WAY = null;
      }
      c.drawImage(BACK.cv, 0, 0, w, h);
    }
    var WAY = null;
    function ways(){
      function p(x, y){ return [px(x), py(y)]; }
      return {
        toCut: way([p(34, 368), p(66, 372), p(100, 350)]),
        escape: way([p(496, 332), p(410, 338), p(300, 330), p(190, 372), p(120, 372), p(100, 350)]),
        toTap: way([p(140, 302), p(172, 298), p(200, 296), p(206, 284)]),
        toLoad: way([p(206, 262), p(212, 240), p(252, 236)]),
        out1: way([p(272, 214), p(290, 192), p(276, 170), p(214, 164), p(150, 164), [px(116), memY(px(116)) + V.th + 12 * V.U]]),
        swallow: way([p(640, 84), [px(630), memY(px(630)) - 6 * V.U], p(638, 230), p(604, 276)]),
        cover: way([p(384, 178), p(430, 186), p(470, 216), p(492, 240)]),
        past: way([p(384, 180), p(440, 190), p(512, 190), [px(546), memY(px(546)) + V.th + 12 * V.U]]),
        out2: way([p(540, 220), p(552, 196), [px(546), memY(px(546)) + V.th + 12 * V.U]])
      };
    }
    /* pieces on the move: how many is read from the model */
    function each(n, seed, speed, still, fn){ for(var i = 0; i < n; i++) fn(frac((still ? 0.5 : clk * speed) + (i + rnd(i, seed) * 0.5) / n), i); }
    /* what has piled up in front of a shut step: spread over an oval, always in the same places */
    function pileUp(n, x, y, rx, ry, seed, still, fn){
      for(var i = 0; i < n; i++){ var a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n); fn(x + Math.cos(a) * q * rx + (still ? 0 : Math.sin(clk * 1.3 + i) * 1.3), y + Math.sin(a) * q * ry + (still ? 0 : Math.cos(clk * 1.1 + i * 2) * 1.3), i); }
    }
    function cellScene(c, w, h, still, Q){
        var i, R = ROUTES[st.route].id, stop = Q ? '' : cur.stop, ko = Q ? function(){ return false; } : koHas;
        var inside = !Q && (R === 'cytosol' || R === 'cross'), outside = !Q && (R === 'outside' || R === 'cross');
        var U = clamp(Math.min(w / 660, h / 440), 0.36, 1.3), small = w < 420 || h < 260, low = h < 215;
        V = { w: w, h: h, U: U, mem: 122 / 440 * h, th: Math.max(8, 14 * U), outside: outside };
        c.lineJoin = 'round';
        if(Q) backdrop(c, w, h); else back(c, w, h);
        if(!WAY || Q) WAY = ways();
        var W2 = WAY, s1 = ['prot', 'tap', 'b2m'].indexOf(stop), eX = px(540), eY = py(292), eR = Math.min(72 * U, h * 0.17);
        // ---- the lanes: gray behind a step that has been taken out
        if(inside){
          lane(c, R === 'cross' ? W2.escape : W2.toCut, '#2C7A5F', false); lane(c, W2.toTap, C.pep, s1 === 0); lane(c, W2.toLoad, C.pep, s1 === 0 || s1 === 1); lane(c, W2.out1, C.one, s1 >= 0);
        }
        if(outside){ lane(c, W2.swallow, '#2C7A5F', false); lane(c, ko('ii') ? W2.past : W2.cover, C.two, false); lane(c, W2.out2, C.two, stop === 'cath' || stop === 'ii'); }

        // ---- the class II side: the endosome, acid, with cathepsins, and class II waiting for its peptide
        c.save(); if(!outside && !Q) c.globalAlpha = 0.72;
        oval(c, eX + 2 * U, eY + 6 * U, eR * 1.02, eR * 1.02, 'rgba(16,52,52,.2)');
        var eg = c.createRadialGradient(eX - eR * 0.35, eY - eR * 0.4, eR * 0.1, eX, eY, eR); eg.addColorStop(0, '#FFF6EA'); eg.addColorStop(0.65, outside ? '#FCD9B4' : '#F3E3D0'); eg.addColorStop(1, outside ? '#F0A873' : '#DDBFA0');
        oval(c, eX, eY, eR, eR, eg, '#8F4A1F', Math.max(3, 6 * U)); oval(c, eX, eY, eR, eR, null, '#F2B98C', Math.max(1.2, 2.6 * U));
        c.restore();
        function cath(x, y, turn, gone){   // a cathepsin: an enzyme with a cleft that cuts
          c.save(); c.translate(x, y); c.rotate(turn); var q = 12 * U + 1, op = gone || still ? 0.34 : 0.2 + 0.2 * Math.abs(Math.sin(clk * 3 + turn));
          c.beginPath(); c.arc(0, 0, q, op, TAU - op); c.lineTo(-q * 0.15, 0); c.closePath();
          if(gone){ c.setLineDash([4, 3]); c.strokeStyle = C.stop; c.lineWidth = 1.6; c.stroke(); }
          else { var gg = c.createRadialGradient(-q * 0.3, -q * 0.4, 1, 0, 0, q); gg.addColorStop(0, '#FBD2D8'); gg.addColorStop(1, '#C64A62'); c.fillStyle = gg; c.fill(); c.strokeStyle = '#6E1B2C'; c.lineWidth = Math.max(1.1, 1.7 * U); c.stroke(); }
          c.restore();
        }
        var noCath = ko('cath'), noII = ko('ii'), noDM = ko('dm');
        if(outside){
          each(stop === 'cath' ? 2 : 3, 7, 0.16, still, function(k){ var q = on(W2.swallow, k); protein(c, q[0], q[1], 9 * U + 1.5, k * 5); });
          if(stop === 'cath') pileUp(clamp(Math.round(cur.swal / 45), 3, 12), eX + eR * 0.12, eY + eR * 0.28, eR * 0.62, eR * 0.45, 1, still, function(x, y, n){ protein(c, x, y, 9 * U + 1.5, n * 1.7); });
          else {
            protein(c, eX + eR * 0.66, eY - eR * 0.02, 9 * U + 1.5, 0.6);
            pileUp(stop === 'ii' ? clamp(Math.round(cur.end / 40), 6, 16) : 5, eX + eR * (stop === 'ii' ? 0.05 : 0.02), eY + eR * (stop === 'ii' ? 0.18 : 0.46), eR * (stop === 'ii' ? 0.6 : 0.42), eR * (stop === 'ii' ? 0.5 : 0.24), 2, still, function(x, y, n){ peptide(c, x, y, 2.6 * U + 0.7, n * 1.3); });
          }
          if(!noII && !noCath) each(2, 17, 0.14, still, function(k){ var q = on(W2.cover, k); vesicle(c, q[0], q[1], 12 * U + 1.5, 2, 'clip'); });
        }
        c.save(); if(!outside && !Q) c.globalAlpha = 0.72;
        cath(eX + eR * 0.52, eY + eR * 0.4, 2.9, noCath); cath(eX - eR * 0.5, eY + eR * 0.5, -0.5, noCath);
        if(noCath) cross(c, eX + eR * 0.52, eY + eR * 0.4, 8 * U + 2);
        // class II and HLA-DM, side by side in the wall of the endosome
        var mh2 = 46 * U + 4, mx2 = eX - eR * 0.3, my2 = eY + eR * 0.12;
        if(noII){ rr(c, mx2 - mh2 * 0.42, my2 - mh2 * 0.86, mh2 * 0.84, mh2 * 0.9, 6); c.setLineDash([5, 4]); c.strokeStyle = C.stop; c.lineWidth = 2; c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.stroke(); c.setLineDash([]); cross(c, mx2, my2 - mh2 * 0.4, 8 * U + 2); }
        else mhc(c, mx2, my2, mh2, 2, noDM || noCath || !outside ? 'clip' : (still || Math.sin(clk * 1.5) > -0.35) ? 'pep' : 'clip');
        var dx = eX + eR * 0.3, dy = eY - eR * 0.36, dr = 13 * U + 2;
        if(noDM){ oval(c, dx, dy, dr, dr * 0.86, 'rgba(255,255,255,.5)'); c.setLineDash([4, 3]); oval(c, dx, dy, dr, dr * 0.86, null, C.stop, 1.8); c.setLineDash([]); cross(c, dx, dy, 7 * U + 2); }
        else { ball(c, dx, dy, dr, '#A6E8DD', '#1C8E80', '#0B4E47', 1.4); c.fillStyle = '#FFFFFF'; c.font = '900 ' + f1(Math.max(8.5, 11 * U)) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DM', dx, dy + 0.5); }
        c.restore();
        if(outside && noII) each(3, 13, 0.14, still, function(k){ var q = on(W2.past, k); vesicle(c, q[0], q[1], 12 * U + 1.5, 2, 'clip'); });   // no cover, no address: straight to the surface
        else if(outside && cur.cls2 > 5) each(clamp(Math.ceil(cur.cls2 / 260), 1, 3), 13, 0.2, still, function(k){ var q = on(W2.out2, k); vesicle(c, q[0], q[1], 12 * U + 1.5, 2, 'pep'); });
        else if(outside && cur.clip > 20) each(2, 13, 0.2, still, function(k){ var q = on(W2.out2, k); vesicle(c, q[0], q[1], 12 * U + 1.5, 2, 'clip'); });

        // ---- the class I side: protein, proteasome, TAP, loading in the ER, Golgi, surface
        var bX = px(120), bY = py(326), bH = 62 * U + 4, tX = px(206), tY = py(276);
        if(inside && R === 'cytosol'){
          // a message being read: this is where the protein is made
          c.lineCap = 'round'; c.strokeStyle = '#5E4A8C'; c.lineWidth = Math.max(1.6, 2.6 * U); c.beginPath(); c.moveTo(px(6), py(386));
          c.bezierCurveTo(px(30), py(376), px(48), py(404), px(84), py(392)); c.stroke();
          [[22, 383], [54, 392]].forEach(function(q){ ribo(c, px(q[0]), py(q[1]), 9 * U + 1); });
        }
        if(inside){
          var cutWay = R === 'cross' ? W2.escape : W2.toCut;
          if(stop === 'prot') pileUp(clamp(Math.round(cur.protein / 40), 3, 14) , px(66), py(364), px(50), py(24), 3, still, function(x, y, n){ protein(c, x, y, 9 * U + 1.5, n * 1.9); });
          each(R === 'cross' ? 5 : stop === 'prot' ? 0 : 3, 5, 0.17, still, function(k){ var q = on(cutWay, k); protein(c, q[0], q[1], 9.5 * U + 1.5, k * 4); });
        }
        c.save(); if(!inside && !Q) c.globalAlpha = 0.72;
        barrel(c, bX, bY, bH, 0.78, ko('prot')); if(ko('prot')) cross(c, bX, bY, 10 * U + 2);
        c.restore();
        if(inside && stop !== 'prot'){
          if(stop === 'tap') pileUp(clamp(Math.round(cur.cyt / 28), 5, 22), px(192), py(306), px(38), py(17), 4, still, function(x, y, n){ peptide(c, x, y, 2.7 * U + 0.7, n * 1.1); });
          else each(5, 3, 0.24, still, function(k, n){ var q = on(W2.toTap, k); peptide(c, q[0], q[1] + Math.sin(n * 3) * 3 * U, 2.7 * U + 0.7, q[2] + n); });
        }
        tapArt(c, tX, tY, 34 * U + 5, ko('tap'), still ? 0 : Math.sin(clk * 3)); if(ko('tap')) cross(c, tX, tY, 9 * U + 2);
        if(inside && !stop.match(/^(prot|tap)$/)){
          if(stop === 'b2m') pileUp(clamp(Math.round(cur.er / 28), 5, 20), px(214), py(240), px(34), py(16), 5, still, function(x, y, n){ peptide(c, x, y, 2.7 * U + 0.7, n * 1.1); });
          else each(3, 23, 0.2, still, function(k, n){ var q = on(W2.toLoad, k); peptide(c, q[0], q[1], 2.7 * U + 0.7, q[2] + n); });
        }
        var lX = px(274), lY = py(268), lh = Math.min(50 * U + 4, py(268) - py(214));
        c.save(); if(!inside && !Q) c.globalAlpha = 0.72;
        if(ko('b2m')){
          // with no partner the heavy chain cannot fold: a loose thread on its stem
          c.lineCap = 'round'; [['#12338F', 5], ['#2F62E3', 3]].forEach(function(q){ c.strokeStyle = q[0]; c.lineWidth = q[1] * U + 1; c.beginPath(); c.moveTo(lX, lY + 4 * U); c.lineTo(lX, lY - lh * 0.3);
            c.bezierCurveTo(lX - lh * 0.5, lY - lh * 0.4, lX - lh * 0.1, lY - lh * 0.8, lX + lh * 0.1, lY - lh * 0.55); c.bezierCurveTo(lX + lh * 0.35, lY - lh * 0.3, lX + lh * 0.5, lY - lh * 0.7, lX + lh * 0.24, lY - lh * 0.88); c.stroke(); });
          c.setLineDash([4, 3]); oval(c, lX + lh * 0.38, lY - lh * 0.22, lh * 0.17, lh * 0.17, 'rgba(255,255,255,.6)', C.stop, 1.8); c.setLineDash([]); cross(c, lX + lh * 0.38, lY - lh * 0.22, 5 * U + 2);
        } else mhc(c, lX, lY, lh, 1, inside && !stop.match(/^(prot|tap)$/) ? 'pep' : '');
        c.restore();
        if(inside && s1 < 0 && cur.cls1 > 5) each(clamp(Math.ceil(cur.cls1 / 95), 1, 5), 11, 0.13, still, function(k){ var q = on(W2.out1, k); vesicle(c, q[0], q[1], 12 * U + 1.5, 1, 'pep'); });

        if(Q){   // a question's picture: both routes stand ready, nothing runs, nothing is counted
          mhc(c, px(116), memY(px(116)) + 1, 40 * U + 5, 1, 'pep'); mhc(c, px(538), memY(px(538)) + 1, 40 * U + 5, 2, 'pep'); WAY = null; return;
        }
        // ---- what is standing on the surface, and the two T cells outside reading it
        var mh = 32 * U + 4, gap = 31 * U + 3, LX = px(116), RX = px(538), sx;
        var n1 = cur.cls1 < 5 ? 0 : clamp(Math.round(cur.cls1 / 70), 1, 5), n2 = cur.cls2 < 5 ? 0 : clamp(Math.round(cur.cls2 / 110), 1, 5), nC = clamp(Math.round(cur.clip / 110), 0, Math.max(0, 5 - n2));
        var tr = Math.min(46 * U + 3, V.mem * 0.42), bob = still ? 0 : Math.sin(clk * 1.1) * 1.5 * U;
        function tcY(x, reads){ return memY(x) - mh * 0.88 - tr * 1.42 - (reads ? 0 : 7 * U) + bob; }
        tcell(c, LX, tcY(LX, cur.cd8), tr, 1, cur.cd8, still); tcell(c, RX, tcY(RX, cur.cd4), tr, 2, cur.cd4, still);
        for(i = 0; i < n1; i++){ sx = LX - (n1 - 1) * gap / 2 + i * gap; mhc(c, sx, memY(sx) + 1, mh, 1, 'pep'); }
        for(i = 0; i < n2 + nC; i++){ sx = RX - (n2 + nC - 1) * gap / 2 + i * gap; mhc(c, sx, memY(sx) + 1, mh, 2, i < n2 ? 'pep' : 'clip'); }
        // a ready-cut peptide poured on from outside
        if(st.add) each(8, 31, 0.12, still, function(k, n){ peptide(c, mix(px(8), LX + 40 * U, k) + Math.sin(n * 2.2) * 22 * U, mix(V.mem * 0.3, memY(LX) - mh * 1.02, k) + Math.cos(n * 1.7) * 9 * U, 2.9 * U + 0.8, n + k * 3); });

        // ---- the labels
        var LF = small ? 11 : 12.5, clipped = stop === 'dm', lineTwo = !small;
        pill(c, LX + tr + (w < 340 ? 40 : small ? 46 : 80), small ? 13 : 24, X.com(cur.cls1) + ' class I', lineTwo ? (cur.cd8 ? 'a CD8 T cell can read it' : 'too few to read') : null, LF, INK);
        pill(c, RX - tr - (w < 340 ? 40 : small ? 46 : 80), small ? 13 : 24, X.com(cur.cls2) + ' class II', lineTwo ? (cur.cd4 ? 'a CD4 T cell can read it' : 'too few to read') : null, LF, INK);
        pill(c, px(52), py(small ? 292 : 288), 'Proteasome', null, LF);
        pill(c, tX + (small ? 34 : 42) , tY + (small ? 13 : 17), 'TAP', null, LF);
        if(low) pill(c, px(352), py(243), 'ER', null, LF); else pill(c, px(354), py(243), 'ER', small ? null : 'class I loading', LF);
        if(!low) pill(c, px(322) + 74 * U + (small ? 24 : 26), py(158), 'Golgi', null, LF);
        var held = noII && outside ? 'class II passes it by' : noCath && outside ? 'nothing cuts it' : clipped ? 'still holding CLIP' : outside ? 'class II loading' : 'nothing swallowed';
        pill(c, eX + (small ? 0 : 4), eY + eR + (small ? 13 : 22), small ? (outside ? 'Endosome' : 'Nothing swallowed') : 'Endosome, pH 5', small ? null : held, LF);
        if(!small){
          c.fillStyle = '#FFFFFF'; c.font = '900 13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(75,46,134,.75)'; c.strokeText('Nucleus', px(322), py(408)); c.fillText('Nucleus', px(322), py(408));
          if(inside) pill(c, px(R === 'cross' ? 150 : 82), R === 'cross' ? py(402) : Math.min(py(419), h - 25), R === 'cross' ? 'Some slips into the cytosol' : 'Protein made here', null, LF);
          else pill(c, px(92), py(392), 'No protein in the cytosol', null, LF);
        }
    }
    var FC = FX.canvas(field, { cls: 'mp-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, tt, dt){
        if(!cur || !G || G.plain || !w || !h) return;
        var still = K.reduced();
        if(!still) clk += dt * 0.6;
        cellScene(c, w, h, still, false);
      } });
    /* ================================================================ the controls */
    var kR = K.drag(layer, { key: 'imm-mp-r', label: 'Where the protein came from', min: 0, max: 2, step: 1,
      value: EX.route, track: [0, 0, 1, 0], chip: false, tagSide: 'down',
      valuetext: function(v){ return ROUTES[v].long + ', in ' + ROUTES[v].cell; },
      tag: function(v){ return G && !G.wide ? ROUTES[v].tag : ROUTES[v].long; },
      onInput: function(v){ st.route = v; PRESET = matchPreset(); cue.hide(true); tour.did('route');
        if(G && G.track) kR.place(G.track, tagSide());
        build(); paintCtl(); render(); refLater(); if(FC) FC.kick(); },
      onEnd: function(){ say(cause.text()); } });
    function tagSide(){ return st.route >= 2 ? 'left' : 'right'; }
    var hT = K.handle(layer, { key: 'imm-mp-t', label: 'Time', value: END, min: 0, max: END, step: 0.5, chip: false,
      at: function(v){ return G && D ? [xo(v), yo(Math.max(X.at(D, v).cls1, X.at(D, v).cls2))] : [0, 0]; },
      pick: function(x){ return Math.round(tOf(x) * 2) / 2; },
      bounds: function(){ return G ? [G.P[0], G.P[1], G.P[0] + G.P[2], G.P[1] + G.P[3]] : [0, 0, 9999, 9999]; },
      tag: function(v){ return v < 1 ? d0(v * 60) + ' min' : 'hour ' + d0(v); },
      tagSide: function(v){ return v > END * 0.7 ? 'left' : 'up'; },
      valuetext: function(v){ var a = D ? X.at(D, v) : null; return (v < 1 ? d0(v * 60) + ' minutes' : 'hour ' + d0(v)) +
        (a ? ', ' + X.com(a.cls1) + ' class I and ' + X.com(a.cls2) + ' class II complexes' : ''); },
      onStart: function(){ play.stop(); cue.hide(true); },
      onInput: function(v){ st.t = v; tf = v; tour.did('time'); render(); if(FC) FC.kick(); },
      onEnd: function(){ say(cause.text()); refLater(); } });
    svg.addEventListener('pointerdown', function(e){
      if(!G || S.q || G.plain) return;
      var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(x < G.P[0] || x > G.P[0] + G.P[2] || y < G.P[1] || y > G.P[1] + G.P[3]) return;
      hT.grab(e);
    });
    var tf = END;                     // where the player stands between half hours; st.t is the half hour that is drawn
    var play = K.player({ min: 0, max: END, speed: 4, labels: { play: 'Run the day', again: 'Run it again' },
      // the player keeps its own place between half hours (tf): reading st.t back would throw away each frame's
      // step of about 0.06 h, and the day would crawl instead of running
      get: function(){ return tf; },
      set: function(v){ tf = clamp(v, 0, END); var n = clamp(Math.round(v * 2) / 2, 0, END); if(n !== st.t){ st.t = n; hT.value(st.t); render(); if(FC) FC.kick(); } },
      stops: function(){ return [0, 6, 12, 18, 24]; },
      hold: 0.3,
      before: function(){ cue.hide(true); tour.did('time'); return true; },
      onEnd: function(){ takeaway(); say(cause.text()); } });
    play.el.classList.add('mp-play');
    function takeaway(){
      var e = X.at(D, END), R = ROUTES[st.route].id;
      if(e.stop === 'tap' && st.add) return cause.take('With no TAP nothing reaches the ER, so nothing is loaded. The ready-cut peptide added from outside still steadies class I at the surface, because the heavy chain and beta-2 microglobulin are both there. That is the test that tells this cell from one with no beta-2 microglobulin.');
      if(e.stop === 'b2m' && st.add) return cause.take('With no beta-2 microglobulin the heavy chain cannot fold, so there is nothing for an added peptide to steady: class I stays at nothing. Compare it with the cell that has no TAP, where the same peptide works.');
      if(e.stop) return cause.take('Take ' + X.PART_NAME[e.stop] + ' out and the whole route stops at that one step, with the pieces piling up in front of it. The other route is untouched, because it never used this part.');
      if(R === 'cytosol') return cause.take('Made in the cytosol: proteasome, TAP, loaded on class I in the ER, ' + X.com(e.cls1) +
        ' complexes at the surface after a day, and a CD8 T cell reads them. Nothing reaches class II, because nothing was swallowed.');
      if(R === 'outside') return cause.take('Taken in from outside: acid endosome, cathepsins, class II with CLIP swapped out by HLA-DM, ' + X.com(e.cls2) +
        ' complexes after a day, and a CD4 T cell reads them. Nothing reaches class I, because nothing of it was made in the cytosol.');
      return cause.take('A dendritic cell takes the protein in and sends most of it to class II (' + X.com(e.cls2) + ' complexes), but also cross-presents some on class I (' +
        X.com(e.cls1) + '). That is how a dendritic cell that was never infected can prime a CD8 T cell against the virus.');
    }

    /* ---- the first cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'imm-mp', text: 'Drag: where was the protein?', side: 'above',
      at: function(){ return G ? [mix(G.track[0], G.track[2], st.route / 2), G.track[1]] : [0, 0]; } });
    var tour = K.tour({ key: 'imm-mp', label: 'Show me how', steps: [
      { id: 'route', text: 'Drag the protein from the cytosol to the outside. The whole route follows: cut in a different place, loaded on a different molecule, read by a different T cell.', target: function(){ return kR.el; } },
      { id: 'ko', text: 'Take a part out and watch where the traffic stops. The pieces pile up in front of that step, and the other route runs on.', target: function(){ return koRow; } },
      { id: 'time', text: 'Run the day, or drag the point on the graph, to see how fast each kind of complex builds up at the surface.', target: function(){ return play.el; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'mp-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>One cell cut open, with the outside above the membrane. Up the left side runs the class I route: a protein in the cytosol, the proteasome that cuts it, TAP pumping the pieces into the ER, and a class I molecule folding with beta-2 microglobulin around one of them. Up the right side runs the class II route: an acid endosome where cathepsins cut a swallowed protein, and a class II molecule whose groove is covered until HLA-DM swaps CLIP out. Blue is class I and everything a CD8 T cell reads; orange is class II and everything a CD4 T cell reads; violet is the peptide itself. Green threads are whole proteins, gray beads are CLIP. Loaded molecules ride to the surface in small vesicles, and a T cell glows when there are enough of its kind for it to read. The parts are drawn far larger than life. A red cross marks a step with its part taken out, and the pieces drawn in front of it are the pile-up the model computes.</p>' +
        '<p>The graph beside it is how many complexes of each class this cell is showing, hour by hour for a day.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Step', 'What the model does'], [
          ['Supply', 'the course notes\u2019 own arithmetic: ' + X.com(P.MADE) + ' copies a minute, ' + X.pc(P.DESTROY) + ' destroyed at once, one in ' + X.com(P.PER) + ' destroyed copies giving a peptide, so ' + X.com(X.shownIn(P.MADE, P.DESTROY, P.PER, 60)) + ' complexes in the first hour'],
          ['Class I route', 'protein \u2192 proteasome \u2192 peptides in the cytosol \u2192 TAP \u2192 peptides in the ER \u2192 loaded with beta-2 microglobulin \u2192 surface'],
          ['Class II route', 'protein \u2192 acid endosome \u2192 cathepsins \u2192 peptides in the endosome \u2192 class II with the invariant chain, CLIP swapped out by HLA-DM \u2192 surface'],
          ['A part taken out', 'that step\u2019s rate falls to zero, so the pool in front of it rises and nothing comes out behind it. The other route is untouched'],
          ['No HLA-DM', 'class II still reaches the surface, but holding CLIP instead of the peptide, drawn in gray'],
          ['A ready-cut peptide', 'it steadies class I at the surface, but only where there is a molecule to steady: with no beta-2 microglobulin it does nothing'],
          ['Cross-presentation', 'a dendritic cell sends ' + X.pc(P.CROSS) + ' of what it took in to the class I route as well']], 'The model, step by step') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The two routes and their machines in order, what is missing when each part is gone, the three mice told apart with a ready-cut peptide, an empty class I molecule falling apart within minutes, class I peptides of 8 to 10 and class II of 13 to 25, TAP carrying 8 to 16 and ERAP trimming, and the supply problem (' + X.com(P.MADE) + ' copies a minute, a quarter destroyed, one in ' + X.com(P.PER) + ' shown, ' + X.com(X.shownIn(P.MADE, P.DESTROY, P.PER, 60)) + ' in the first hour): the course notes, <i>MHC class I and II structure</i>, <i>Class I presentation</i> and <i>Class II presentation</i>.</li>' +
        '<li>The anchor scores for HLA-A*02:01 are measured relative binding values from a positional scanning peptide library, affinity readout: position 2 takes M (6.9) and L (5.0), the last position V (8.4), then L (2.7), I (2.5) and M (2.1). The paper\u2019s own rule is used here: above 2 is favored, below 0.5 is turned away. Rasmussen and colleagues, <i>Uncovering the Peptide-Binding Specificities of HLA-C</i>, Journal of Immunology 2014;193(10):4790, Table I.</li>' +
        '<li>The H-2 haplotypes of the inbred strains, MHC restriction and the specific killing sum: the course notes, <i>MHC restriction</i>, from Zinkernagel and Doherty\u2019s 1974 experiments.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>Fitting a groove is scored here from two anchor positions, not worked out from a structure, and only HLA-A*02:01 carries a measured table: the HLA-B*27:05 and class II grooves follow the rule in the course notes and have no measurements behind them. Tapasin and HLA-DM are drawn as one step each, "poor fits are thrown out". How fast each step runs, how much a swallowed load supplies, how much a dendritic cell cross-presents and how many complexes a T cell needs are chosen for this tool, not measured: they set how steep the picture is, not which way it goes. One cell, one protein and one allele at a time.</p>' +
        '<p>The I of I-A is a class <b>two</b> molecule, not class I: the mouse names are K, D and L for class I and I-A and I-E for class II. Every cell, mouse and sample in this tool is invented, and none of it is medical advice.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    /* the same drawn cell and molecules as in Explore, painted once and set into the question's SVG */
    var PIC = {};
    function pic(key, w, h, fn){
      w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); key = [key, w, h].join();
      if(!PIC[key]){
        var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w * 2; cv.height = h * 2; c.scale(2, 2);
        var keep = V, kw = WAY; fn(c, w, h); V = keep; WAY = kw; PIC[key] = cv.toDataURL();
      }
      return function(x, y){ return '<image href="' + PIC[key] + '" x="' + f1(x) + '" y="' + f1(y) + '" width="' + w + '" height="' + h + '"/>'; };
    }
    function mhcSvg(x, y, h, cl, pep){
      h *= 1.35; return pic('mhc' + cl + (pep ? 1 : 0), h * 1.3, h * 1.12, function(c, w){ mhc(c, w / 2, h * 0.95, h, cl, pep ? 'pep' : ''); })(x - h * 0.65, y - h * 0.95);
    }
    function protSvg(x, y, r, turn){ return pic('prot' + f1(turn || 0), r * 2.8, r * 2.8, function(c, w){ protein(c, w / 2, w / 2, r, turn); })(x - r * 1.4, y - r * 1.4); }
    function cellArt(x, y, r, opts){
      // a drawn cell: a lit body in a wall of two layers, a nucleus, mitochondria. Killed, its wall is broken open
      var dead = !!(opts && opts.dead), R = r * 1.14;
      return pic('cell' + (dead ? 1 : 0), R * 2, R * 2, function(c, w){
        var o = w / 2, n = Math.max(30, Math.round(r * 1.05)), i, U = r / 110, g = c.createRadialGradient(o - r * 0.3, o - r * 0.35, r * 0.1, o, o, r);
        function gone(a){ return dead && (Math.sin(a * 3 + 0.6) > 0.72 || Math.sin(a * 5 + 2) > 0.93); }
        g.addColorStop(0, '#F1FBF7'); g.addColorStop(0.6, dead ? '#DDE7E3' : '#C6E6DE'); g.addColorStop(1, dead ? '#B9C9C4' : '#8FC4BB');
        oval(c, o + 2, o + 4, r, r, 'rgba(20,60,60,.16)'); oval(c, o, o, r, r, g);
        V = { w: w, h: w, U: U };
        for(i = 0; i < 60; i++){ var a = rnd(i, 8) * TAU, q = Math.sqrt(rnd(i, 9)) * r * 0.86; oval(c, o + Math.cos(a) * q, o + Math.sin(a) * q, 1 + rnd(i, 6) * 1.6, 1 + rnd(i, 6) * 1.6, i % 2 ? 'rgba(47,118,112,.25)' : 'rgba(255,255,255,.6)'); }
        mito(c, o - r * 0.42, o + r * 0.56, r * 0.4, 0.4); mito(c, o + r * 0.6, o - r * 0.42, r * 0.34, 0.9);
        var ng = c.createRadialGradient(o + r * 0.05, o + r * 0.08, r * 0.04, o + r * 0.16, o + r * 0.2, r * 0.44); ng.addColorStop(0, '#E9DDFB'); ng.addColorStop(0.6, '#B89BE4'); ng.addColorStop(1, '#8561BF');
        oval(c, o + r * 0.16, o + r * 0.24, r * 0.42, r * 0.37, ng, '#4B2E86', Math.max(1.3, r * 0.02)); ball(c, o + r * 0.28, o + r * 0.3, r * 0.09, '#A182D6', '#6B47A8', '#472B80', 1);
        for(i = 0; i < n; i++){ var a2 = i / n * TAU; if(gone(a2)) continue;
          c.strokeStyle = '#F6DFA6'; c.lineWidth = r * 0.075; c.beginPath(); c.arc(o, o, r * 0.965, a2 - 0.6 / n * TAU, a2 + 0.6 / n * TAU); c.stroke(); }
        for(i = 0; i < n; i++){ var a3 = i / n * TAU; if(gone(a3)) continue;
          [1.02, 0.91].forEach(function(k){ ball(c, o + Math.cos(a3) * r * k, o + Math.sin(a3) * r * k, r * 0.029 * k, '#FFF6EC', '#EC9A72', '#9C4B2B', Math.max(0.5, r * 0.006)); }); }
      })(x - R, y - R);
    }
    function drawCellQ(p){
      // the cell of Explore with both routes standing ready and nothing running, and the protein of the question below it
      var o = '', x0 = G.P[0] + 10, w = G.P[2] - 20, y0 = G.P[1] + 10, foot = 40, h = Math.min(G.P[3] - 20 - foot, w * 0.74), small = w < 420 || h < 260;
      if(w > h * 2.1){ x0 += (w - h * 2.1) / 2; w = h * 2.1; }
      y0 += Math.max(0, (G.P[3] - 20 - foot - h) / 2);
      o += '<defs><clipPath id="mpqc"><rect x="' + f1(x0) + '" y="' + f1(y0) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="14"/></clipPath></defs><g clip-path="url(#mpqc)">' +
        pic('scene', w, h, function(c, a, b){ cellScene(c, a, b, true, true); })(x0, y0) + '</g>';
      function tag(x, y, t, cls, sub){
        var wd = Math.max(t.length * 7.6, (sub || '').length * 6.7) + 18, hh = sub ? 40 : 24; x = clamp(x, x0 + wd / 2 + 4, x0 + w - wd / 2 - 4);
        return '<rect x="' + f1(x - wd / 2) + '" y="' + f1(y - hh / 2) + '" width="' + f1(wd) + '" height="' + hh + '" rx="10" class="mp-paper"/>' + tx(x, y + (sub ? -3 : 5), t, 'mp-en ' + cls, 'middle') + (sub ? tx(x, y + 14, sub, 'mp-zs', 'middle') : '');
      }
      var ty = y0 + (small ? 20 : h * 0.075 + 8);
      o += tag(x0 + w * 0.176, ty, 'class I', 'is-one', small ? '' : 'proteasome, TAP, ER') + tag(x0 + w * 0.815, ty, 'class II', 'is-two', small ? '' : 'endosome, cathepsins') + tx(x0 + w / 2, ty + 5, 'outside', 'mp-zs mp-onart', 'middle');
      var cx = (G.x0 + G.x1) / 2, py2 = y0 + h + 23;
      o += protSvg(cx - 98, py2, 12, 0.4) + tx(cx + 12, py2 + 5, 'the protein in the question', 'mp-en', 'middle');
      return o;
    }
    /* a line of text that breaks in two where the paper is too narrow for it; up: the second line goes above */
    function tw(x, y, t, cls, up){
      if(t.length * 7.4 < G.P[2] - 16) return tx(x, y, t, cls, 'middle');
      var k = t.lastIndexOf(' ', Math.ceil(t.length / 2) + 4); return tx(x, up ? y - 16 : y, t.slice(0, k), cls, 'middle') + tx(x, up ? y : y + 16, t.slice(k + 1), cls, 'middle');
    }
    function supTx(x, y, base, sup, cls, a){
      return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + base +
        '<tspan dy="-5" font-size="0.72em">' + sup + '</tspan></text>';
    }
    function drawMiceQ(p){
      // the cell as the question describes it: a virus making protein inside, a yeast swallowed, both molecules above
      var o = '', cx = (G.x0 + G.x1) / 2, w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2 + 14;
      var r = clamp(Math.min(w * 0.36, (G.y1 - G.y0) * 0.31), 46, 210), i;
      o += cellArt(cx, y, r);
      // the virus, making its proteins in the cytosol
      for(i = 0; i < 6; i++){
        var vx = cx - r * 0.52 + rnd(i, 3) * r * 0.3, vy = y - r * 0.2 + rnd(i, 5) * r * 0.5;
        o += protSvg(vx, vy, r * 0.085, i);
      }
      o += tx(cx - r * 0.56, y + r + 24, 'a virus making', 'mp-zs', 'middle') + tx(cx - r * 0.56, y + r + 40, 'protein inside', 'mp-zs', 'middle');
      // the yeast, swallowed into an endosome
      o += pic('yeast', r * 0.74, r * 0.74, function(c, a){
        var g = c.createRadialGradient(a * 0.36, a * 0.34, a * 0.05, a / 2, a / 2, a * 0.46); g.addColorStop(0, '#FFF6EA'); g.addColorStop(0.65, '#FCD9B4'); g.addColorStop(1, '#F0A873');
        oval(c, a / 2, a / 2, a * 0.46, a * 0.46, g, '#8F4A1F', Math.max(2, a * 0.035)); oval(c, a / 2, a / 2, a * 0.46, a * 0.46, null, '#F2B98C', Math.max(1, a * 0.014));
        ball(c, a * 0.62, a * 0.37, a * 0.12, '#FFF4D2', '#E3B85C', '#80560F', Math.max(1, a * 0.02)); ball(c, a * 0.45, a * 0.56, a * 0.2, '#FFF4D2', '#E3B85C', '#80560F', Math.max(1, a * 0.02)); oval(c, a * 0.42, a * 0.58, a * 0.07, a * 0.06, '#B8864F');
      })(cx + r * 0.12, y - r * 0.5);
      o += tx(cx + r * 0.56, y + r + 24, 'a yeast', 'mp-zs', 'middle') + tx(cx + r * 0.56, y + r + 40, 'swallowed', 'mp-zs', 'middle');
      // what is on the surface, with its T cell waiting
      o += mhcSvg(cx - r * 0.5, y - r * 0.84, clamp(r * 0.24, 22, 44), 1, true) + mhcSvg(cx + r * 0.5, y - r * 0.84, clamp(r * 0.24, 22, 44), 2, true);
      o += tx(cx - r * 0.56, y - r * 0.84 - clamp(r * 0.24, 22, 44) * 1.5, 'class I, CD8', 'mp-en is-one', 'middle') + tx(cx + r * 0.56, y - r * 0.84 - clamp(r * 0.24, 22, 44) * 1.5, 'class II, CD4', 'mp-en is-two', 'middle');
      o += tx(cx, G.y0 + 12, 'mouse ' + p.name + ' lacks ' + X.PART_NAME[p.missing], 'mp-tt', 'middle');
      o += tx(cx, G.y0 + 32, p.ask === 'tell' ? 'and another mouse lacks ' + X.PART_NAME[p.other] + ': both show little class I' :
        'the cell is making one protein and has swallowed the other', 'mp-zs', 'middle');
      return o;
    }
    function drawGrooveQ(p){
      // the groove seen from the side: the floor with its two pockets, a helix above and below, and a peptide
      // lying in it with two side chains dropping into the pockets. The peptide is a generic one, so the
      // picture answers no question for the student.
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2 + 10;
      var w = clamp((G.x1 - G.x0) * 0.84, 240, 660), hh = clamp((G.y1 - G.y0) * 0.26, 56, 140);
      var x0 = cx - w / 2, i, step = w / 9, j;
      // the floor of the groove, with a notch under position 2 and under the last position
      var fy = y + hh * 0.16, fh = hh * 0.3, d = 'M' + f1(x0) + ' ' + f1(fy);
      [1, 8].forEach(function(pos){
        var px = x0 + step * (pos + 0.5);
        d += 'L' + f1(px - step * 0.3) + ' ' + f1(fy) + 'q' + f1(step * 0.3) + ' ' + f1(hh * 0.34) + ' ' + f1(step * 0.6) + ' 0';
      });
      d += 'L' + f1(x0 + w) + ' ' + f1(fy) + 'V' + f1(fy + fh) + 'H' + f1(x0) + 'z';
      o += '<path d="' + d + '" fill="#DCE8F2" stroke="#8FB7C4" stroke-width="2.5"/>';
      // a helix above and a helix below, the two walls
      [[y - hh * 0.62, '.95'], [y + hh * 0.78, '.55']].forEach(function(q){
        var dd = '';
        for(j = 0; j <= 30; j++) dd += (j ? 'L' : 'M') + f1(x0 + w * j / 30) + ' ' + f1(q[0] + Math.sin(j * 0.75) * hh * 0.09);
        o += '<path d="' + dd + '" stroke="' + C.one + '" stroke-width="' + f1(hh * 0.15) + '" fill="none" stroke-linecap="round" opacity="' + q[1] + '"/>';
      });
      // the peptide: a backbone with nine side chains, two of them in the pockets
      var d2 = '';
      for(i = 0; i < 9; i++) d2 += (i ? 'L' : 'M') + f1(x0 + step * (i + 0.5)) + ' ' + f1(y);
      o += '<path d="' + d2 + '" stroke="' + C.pep + '" stroke-width="' + f1(hh * 0.08) + '" fill="none" stroke-linecap="round"/>';
      for(i = 0; i < 9; i++){
        var bx = x0 + step * (i + 0.5), anchor = i === 1 || i === 8;
        o += '<path d="M' + f1(bx) + ' ' + f1(y) + 'V' + f1(anchor ? y + hh * 0.42 : y - hh * 0.3) + '" stroke="' + C.pep +
          '" stroke-width="' + f1(hh * 0.055) + '" stroke-linecap="round"' + (anchor ? '' : ' opacity=".5"') + '/>';
        o += '<circle cx="' + f1(bx) + '" cy="' + f1(anchor ? y + hh * 0.42 : y - hh * 0.3) + '" r="' + f1(hh * (anchor ? 0.1 : 0.075)) + '" fill="' + C.pep + '"' + (anchor ? '' : ' opacity=".5"') + '/>';
        o += '<circle cx="' + f1(bx) + '" cy="' + f1(y) + '" r="' + f1(hh * 0.07) + '" fill="' + C.pep + '"/>';
        o += tx(bx, y - hh * 0.86, String(i + 1), 'mp-zs', 'middle');
      }
      [1, 8].forEach(function(pos){ o += tx(x0 + step * (pos + 0.5), y + hh * 1.06, pos === 1 ? 'pocket B' : 'pocket F', 'mp-zs', 'middle'); });
      o += tw(cx, G.y0 + 14, X.alleleOf(p.allele).label + ': both ends of the peptide are gripped', 'mp-tt');
      o += tw(cx, G.y0 + (G.P[2] < 420 ? 50 : 34), 'the side chains at 2 and at the end drop into the pockets', 'mp-zs');
      o += tw(cx, G.y1 - 10, 'the rest face up, where the T cell reads them', 'mp-zs', true);
      return o;
    }
    function drawWindowsQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = clamp((G.x1 - G.x0) * 0.8, 220, 600);
      var n = 26, x0 = cx - w / 2, step = w / (n - 1), i;
      var d = '';
      for(i = 0; i < n; i++) d += (i ? 'L' : 'M') + f1(x0 + i * step) + ' ' + f1(y + Math.sin(i * 0.8) * 10);
      o += '<path d="' + d + '" stroke="' + C.prot + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
      for(i = 0; i < n; i++) o += '<circle cx="' + f1(x0 + i * step) + '" cy="' + f1(y + Math.sin(i * 0.8) * 10) + '" r="5" fill="' + C.prot + '"/>';
      o += '<rect x="' + f1(x0 + step * 4 - 8) + '" y="' + f1(y - 34) + '" width="' + f1(step * (Math.min(p.k, 9) - 1) + 16) + '" height="64" rx="10" fill="none" stroke="' + C.one + '" stroke-width="3" stroke-dasharray="7 5"/>';
      o += tw(cx, G.y0 + 14, 'a protein of ' + X.com(p.n) + ' amino acids', 'mp-tt');
      o += tx(x0 + step * 4 + step * (Math.min(p.k, 9) - 1) / 2 + 4, y - 44, 'one stretch of ' + p.k, 'mp-en is-one', 'middle');
      o += tw(cx, G.y1 - 10, 'the window can start at any amino acid', 'mp-zs', true);
      return o;
    }
    function drawRestrictQ(p){
      // the three targets as drawn cells: the killed ones broken open, the spared one whole, with a killer beside it
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2 + 6;
      var r = clamp(Math.min(w * 0.135, (G.y1 - G.y0) * 0.26), 30, 130), i;
      p.rows.forEach(function(row, i2){
        var x = G.x0 + w * (i2 + 0.5) / 3;
        o += cellArt(x, y, r, { dead: row.killed });
        // the virus inside every target, because every target is infected
        for(i = 0; i < 4; i++) o += protSvg(x - r * 0.6 + (i % 2) * r * 0.42 + rnd(i + i2 * 4, 3) * r * 0.16, y - r * 0.45 + Math.floor(i / 2) * r * 0.46 + rnd(i + i2 * 4, 5) * r * 0.14, r * 0.12, i + i2);
        o += mhcSvg(x, y - r * 0.92, clamp(r * 0.36, 16, 40), 1, true);
        if(row.killed){
          // what a dead cell lets out
          for(i = 0; i < 6; i++){
            var aa = i / 6 * 6.283;
            o += '<circle cx="' + f1(x + Math.cos(aa) * r * 1.17) + '" cy="' + f1(y + Math.sin(aa) * r * 1.2) + '" r="' + f1(r * 0.06) + '" fill="#8B4DF0" stroke="#4A1793" stroke-width="1.2"/>';
          }
        }
        o += tx(x, y - r * 0.92 - clamp(r * 0.36, 16, 40) * 1.45 - 6, row.killed ? 'killed' : 'not killed', 'mp-en ' + (row.killed ? 'is-stop' : ''), 'middle');
        o += tx(x, y + r + 24, 'target ' + row.name, 'mp-en', 'middle');
        o += supTx(x - r * 0.62, y + r + 44, 'K', row.K, 'mp-zs', 'middle') +
          supTx(x, y + r + 44, 'I-A', row.I, 'mp-zs', 'middle') +
          supTx(x + r * 0.62, y + r + 44, 'D', row.D, 'mp-zs', 'middle');
      });
      o += tw((G.x0 + G.x1) / 2, G.y0 + 12, 'the same virus in every target, the same T cells on every one', 'mp-tt');
      o += tw((G.x0 + G.x1) / 2, G.y1 - 6, 'what the targets share, and what the spared one lacks, is the whole answer', 'mp-zs', true);
      return o;
    }
    function drawKillQ(p){
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2;
      var cols = [['left alone', p.spon], ['with the T cells', p.test], ['broken open', p.max]];
      cols.forEach(function(q, i){
        // a well of a plate: medium over a floor of target cells, and in the medium what they have let out
        var x = G.x0 + w * (i + 0.5) / 3, h = clamp((G.y1 - G.y0) * 0.5, 70, 300), ww = Math.min(w * 0.27, h * 0.86), hw = ww / 2, e = ww * 0.13, yt = y - h / 2, yb = y + h / 2 - e, j, n = clamp(Math.round(q[1] / p.max * 14), 1, 14), rc = ww * 0.115;
        o += '<path d="M' + f1(x - hw) + ' ' + f1(yt) + 'V' + f1(yb) + 'A' + f1(hw) + ' ' + f1(e) + ' 0 0 0 ' + f1(x + hw) + ' ' + f1(yb) + 'V' + f1(yt) + 'z" fill="#EAF3F6" stroke="#5F8796" stroke-width="2.5"/>' +
          '<path d="M' + f1(x - hw + 3) + ' ' + f1(yt + h * 0.2) + 'V' + f1(yb) + 'A' + f1(hw - 3) + ' ' + f1(e) + ' 0 0 0 ' + f1(x + hw - 3) + ' ' + f1(yb) + 'V' + f1(yt + h * 0.2) + 'z" fill="#F9D6DC"/>' +
          '<ellipse cx="' + f1(x) + '" cy="' + f1(yt + h * 0.2) + '" rx="' + f1(hw - 3) + '" ry="' + f1(e * 0.8) + '" fill="#FCE8EB" stroke="#E2A3AF" stroke-width="1.5"/>' +
          '<ellipse cx="' + f1(x) + '" cy="' + f1(yt) + '" rx="' + f1(hw) + '" ry="' + f1(e) + '" fill="rgba(255,255,255,.7)" stroke="#5F8796" stroke-width="2.5"/>';
        for(j = 0; j < 4; j++) o += cellArt(x + (j - 1.5) * rc * 1.95, yb - rc * 0.55 + (j % 3 ? rc * 0.3 : 0), rc, { dead: i === 2 || (i === 1 && j < Math.round(4 * (p.test - p.spon) / Math.max(1, p.max - p.spon))) });
        for(j = 0; j < n; j++) o += '<circle cx="' + f1(x - hw * 0.68 + (j % 4) * hw * 0.45 + rnd(j, i + 3) * hw * 0.12) + '" cy="' + f1(yb - rc * 2 - Math.floor(j / 4) * (h * 0.115) - rnd(j, i + 7) * 5) + '" r="' + f1(clamp(ww * 0.032, 3, 6)) + '" fill="#8B4DF0" stroke="#4A1793" stroke-width="1.2"/>';
        o += tx(x, y + h / 2 + 20, q[0], 'mp-en', 'middle') + tx(x, y + h / 2 + 38, X.com(q[1]) + ' counts', 'mp-zs', 'middle');
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 12, 'three wells of the same target cells', 'mp-tt', 'middle');
      return o;
    }
    function drawShownQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var r = clamp(Math.min(w * 0.3, (G.y1 - G.y0) * 0.3), 36, 190);
      o += cellArt(cx, y, r);
      var i;
      for(i = 0; i < 9; i++) o += protSvg(cx - r * 0.62 + (i % 3) * r * 0.36 + rnd(i, 4) * r * 0.1, y - r * 0.56 + Math.floor(i / 3) * r * (i % 3 === 2 ? 0.2 : 0.34) + rnd(i, 5) * r * 0.08, r * 0.09, i);
      o += mhcSvg(cx, y - r * 0.93, clamp(r * 0.26, 20, 42), 1, true);
      o += tx(cx, G.y0 + 12, 'one infected cell, making viral protein', 'mp-tt', 'middle');
      o += tx(cx, y + r + 24, X.com(p.made) + ' copies a minute, ' + X.pc(p.frac) + ' destroyed at once', 'mp-zs', 'middle');
      o += tx(cx, y + r + 42, 'one in ' + X.com(p.per) + ' destroyed copies ends up on class I', 'mp-zs', 'middle');
      return o;
    }
    function drawQ(p){
      if(p.type === 'mice') return drawMiceQ(p);
      if(p.type === 'anchors') return drawGrooveQ(p);
      if(p.type === 'windows') return drawWindowsQ(p);
      if(p.type === 'restrict') return drawRestrictQ(p);
      if(p.type === 'killing') return drawKillQ(p);
      if(p.type === 'shown') return drawShownQ(p);
      // 'route' and 'parts': the cell with both routes in outline, which answers neither question for the student
      return drawCellQ(p);
    }
    function qAria(p){
      if(p.type === 'mice') return 'One cell with a virus inside it and a yeast swallowed, with both routes drawn and the missing part named.';
      if(p.type === 'anchors') return 'A class I groove seen from above: a floor between two helices, nine positions numbered, with pockets B and F under positions 2 and 9.';
      if(p.type === 'windows') return 'A protein drawn as a chain of amino acids with one window of the given length marked on it.';
      if(p.type === 'restrict') return 'Three target cells, each labeled with its K, I-A and D molecules and with whether it was killed.';
      if(p.type === 'killing') return 'Three wells of target cells, labeled with the counts they released.';
      if(p.type === 'shown') return 'One infected cell making viral protein, labeled with how fast it is made, how much is destroyed and how much is shown.';
      return 'One cell with the class I route on the left and the class II route on the right, and the protein of the question drawn in the middle.';
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'mp-q'), det = el('div', 'ls-drill-det'), pick = null, KEEP = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      var U = p.options ? '' : (p.unit || '');
      layout(true); render();
      s.done(false, 'quiz'); s.root.classList.remove('mp-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'mp-form'), msg = el('div', 'mp-msg'), sol = el('ol', 'mp-sol'), act = el('div', 'mp-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'mp-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'mp-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'mp-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri mp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){
          var had = document.activeElement === b;
          b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.');
          if(had){ var nx = opts2.filter(function(o){ return !o.disabled; })[0]; try{ (nx || msg).focus({ preventScroll: true }); }catch(e){} }
        }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true');
          inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.ImmGrade.readNumber(inp.value) : null;
        answer(r ? { v: r.value, unit: r.unit } : null);
      });
      function keyText(){ return p.key >= 1000 ? X.com(p.key) : X.num(p.key, p.key % 1 ? 1 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('mp-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? ' ' + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'mp-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'mp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice,
          level: p.level, diff: p.level === 'analyze' ? 3 : p.level === 'recall' ? 1 : 2, group: p.type }]);
        T.event('immunology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        refHtml();
        if(!K.reduced() && gCv.animate) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){
      var t = s.root.querySelector('.ls-task-t');
      if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){}
        if(window.innerWidth < 1000 && stage.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [head.el, cause.el, ctl, play.el].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(!quiz && S.mode === 'quiz') S.q = null;
      cue.hide(false); tour.stop(); play.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ KEEP = { t: st.t }; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('mp-done'); if(KEEP){ st.t = KEEP.t; tf = KEEP.t; } paintCtl(); layout(true); render(); cue.show(); if(FC) FC.kick(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'mp-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    scene.parentNode.insertBefore(play.el, cause.el);
    build(); paintCtl(); refHtml(); layout(true); render();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    // read by the checks, never by the page
    window.__mp = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; },
      run: function(){ return D; }, cause: function(){ return cause.text(); }, preset: preset, route: function(v){ kR.value(v, true); },
      ko: function(id){ koToggle(id); PRESET = matchPreset(); fresh(); }, addPep: function(v){ st.add = v ? 1 : 0; PRESET = matchPreset(); fresh(); },
      time: function(t){ st.t = clamp(t, 0, END); tf = st.t; hT.value(st.t); render(); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, mode: function(m){ go(m, true); } };
  });
})();
