/* MHC Presentation Lab (immunology/tools/mhc-presentation-lab.html): docs/tools-v2-mhc-presentation-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: where a protein was made decides which class carries it, and the groove
   decides which pieces fit.

   The picture: one cell cut open (canvas, LevlFx.canvas, because every piece on both routes is moving) with the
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
        g.TH = clamp(Math.round(H * 0.6), 210, 380);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3], foot = g.wide ? 66 : 62;
      g.foot = foot;
      g.track = [bx + 30, by + bh - foot + 30, bx + bw - 30, by + bh - foot + 30];
      g.ml = g.wide ? 48 : 46;
      g.x0 = g.P[0] + g.ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 20 : 12); g.y0 = g.P[1] + (g.wide ? 38 : 32); g.y1 = g.P[1] + g.P[3] - (g.wide ? 40 : 34);
      g.key = [bx + 8, by + bh - foot - 24];
      return g;
    }
    function xo(t){ return G.x0 + clamp(t, 0, END) / END * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * END; }
    var TOP = 800;
    function yo(v){ return G.y1 - (G.y1 - G.y0) * clamp(v / TOP, 0, 1); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 470 : 250 + (W > 520 ? 320 : 272);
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
      field.hidden = key.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 360);
      scene.classList.toggle('is-short', H < 300);
      field.style.cssText = 'left:' + f1(G.box[0]) + 'px;top:' + f1(G.box[1]) + 'px;width:' + f1(G.box[2]) + 'px;height:' + f1(G.box[3] - G.foot) + 'px';
      key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px';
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
      // the two lines named where they end, never on top of each other
            // the two names sit on their own lines, well left of the time handle and its tag
      if(st.t > 2){
        var lt = Math.min(st.t * 0.5, END * 0.3), lx = xo(lt);
        var a1 = X.at(D, lt), y1 = yo(a1.cls1), y2 = yo(a1.cls2), sep = Math.abs(y1 - y2) > 22;
        o += tx(lx, y1 - 10, 'class I', 'mp-en is-one', 'middle');
        o += tx(lx, sep ? y2 - 10 : y2 + 20, 'class II', 'mp-en is-two', 'middle');
      }
      o += tx((G.x0 + G.x1) / 2, G.P[1] + 18, 'what this cell is showing', 'mp-tt', 'middle');
      gCv.innerHTML = o;
      paintKey(); hT.place(); if(cue.active()) cue.place();
      if(!S.q) paintCause();
      aria();
    }
    function paintKey(){
      key.innerHTML = '<span class="is-one">class I, CD8</span><span class="is-two">class II, CD4</span>' +
        '<span class="is-pep">peptide</span>' + (cur && cur.stop ? '<span class="is-stop">blocked</span>' : '');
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

    /* ================================================================ the cell, drawn live */
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--mp-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--mp-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    function blob(c, x, y, r, col, edge){
      var g = c.createRadialGradient(x - r * 0.3, y - r * 0.34, r * 0.1, x, y, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, col); g.addColorStop(1, edge);
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
      c.lineWidth = Math.max(1.2, r * 0.09); c.strokeStyle = edge; c.stroke();
    }
    function mhc(c, x, y, h, cl, hasPep, pepCol){
      // a groove on two legs: one leg for class I (with its small partner), two legs of a kind for class II
      var col = cl === 1 ? C.one : C.two;
      c.strokeStyle = col; c.lineWidth = Math.max(2, h * 0.17); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - h * 0.16, y); c.lineTo(x - h * 0.16, y - h * 0.62); c.stroke();
      c.beginPath(); c.moveTo(x + h * 0.16, y); c.lineTo(x + h * 0.16, y - h * (cl === 1 ? 0.42 : 0.62)); c.stroke();
      c.fillStyle = col;
      if(c.roundRect){ c.beginPath(); c.roundRect(x - h * 0.4, y - h * 0.86, h * 0.8, h * 0.26, h * 0.1); c.fill(); }
      else c.fillRect(x - h * 0.4, y - h * 0.86, h * 0.8, h * 0.26);
      if(hasPep){
        c.strokeStyle = pepCol || C.pep; c.lineWidth = Math.max(1.8, h * 0.13);
        c.beginPath(); c.moveTo(x - h * 0.3, y - h * 0.95); c.lineTo(x + h * 0.3, y - h * 0.95); c.stroke();
      }
    }
    function tcell(c, x, y, r, cl){
      blob(c, x, y, r, cl === 1 ? C.cd8 : C.cd4, cl === 1 ? '#5E85C8' : '#C58A5E');
      c.fillStyle = cl === 1 ? '#1E3A72' : '#7C3D11';
      c.font = '900 ' + Math.max(9, r * 0.62) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cl === 1 ? 'CD8' : 'CD4', x, y);
      // the T cell receptor reaching down to the surface
      c.strokeStyle = cl === 1 ? '#1E3A72' : '#7C3D11'; c.lineWidth = Math.max(1.6, r * 0.14);
      c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, y + r * 1.45); c.stroke();
    }
    function barrel(c, x, y, w, h, blocked){
      c.save();
      c.fillStyle = blocked ? '#E3CFD0' : '#D8DFE4'; c.strokeStyle = blocked ? C.stop : '#8DA0AD'; c.lineWidth = 2;
      if(c.roundRect){ c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 6); c.fill(); c.stroke(); }
      else { c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeRect(x - w / 2, y - h / 2, w, h); }
      for(var i = 1; i < 4; i++){
        c.beginPath(); c.moveTo(x - w / 2, y - h / 2 + i * h / 4); c.lineTo(x + w / 2, y - h / 2 + i * h / 4);
        c.strokeStyle = 'rgba(80,100,115,.45)'; c.lineWidth = 1.4; c.stroke();
      }
      c.restore();
    }
    function cross(c, x, y, r){
      c.strokeStyle = C.stop; c.lineWidth = Math.max(2.4, r * 0.3); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke();
    }
    function pill(c, x, y, text, sub, fs){
      var pad = 7, f = fs || 12.5;
      c.font = '900 ' + f + 'px ' + FONT; var w1 = c.measureText(text).width;
      c.font = '700 ' + (f - 1) + 'px ' + FONT; var w2 = sub ? c.measureText(sub).width : 0, ww = Math.max(w1, w2) + pad * 2;
      var h = sub ? f * 2.4 : f * 1.52;
      c.fillStyle = PAPER; c.globalAlpha = 0.9;
      if(c.roundRect){ c.beginPath(); c.roundRect(x - ww / 2, y - h / 2, ww, h, 9); c.fill(); } else c.fillRect(x - ww / 2, y - h / 2, ww, h);
      c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = INK; c.font = '900 ' + f + 'px ' + FONT; c.fillText(text, x, y + (sub ? -6 : 0));
      if(sub){ c.globalAlpha = 0.82; c.font = '700 ' + (f - 1) + 'px ' + FONT; c.fillText(sub, x, y + 8); c.globalAlpha = 1; }
    }
    /* a stream of pieces between two stations: how many is read from the model */
    function stream(c, x0, y0, x1, y1, n, col, r, still, speed, seed){
      var i;
      for(i = 0; i < n; i++){
        var k = frac((still ? 0.5 : clk * (speed || 0.35)) + rnd(i, seed || 3));
        var x = mix(x0, x1, k) + Math.sin(k * 9 + i) * 5, y = mix(y0, y1, k);
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill();
      }
    }
    function heap(c, x, y, w, n, col, r, still){
      // what has piled up in front of a shut step
      var i, rows = Math.ceil(n / 6);
      for(i = 0; i < n; i++){
        var cx = x + ((i % 6) - 2.5) * (w / 6), cy = y - Math.floor(i / 6) * r * 2.2 - (still ? 0 : Math.sin(clk * 1.4 + i) * 1.2);
        c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = col; c.fill();
      }
      return rows;
    }
    /* the cell, drawn as one scene: the surface and the two T cells outside across the top, the cytosol with its
       ER and nucleus below, the class I route up the left and the class II route up the right. Both routes are
       always drawn; the one this protein is not taking is drawn quiet, so neither half of the picture is empty. */
    var FC = FX.canvas(field, { cls: 'mp-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, tt, dt){
        if(!cur || !G || G.plain || !w || !h) return;
        var still = K.reduced(), i;
        if(!still) clk += dt * 0.6;
        var R = ROUTES[st.route].id;
        var inside = R === 'cytosol' || R === 'cross', outside = R === 'outside' || R === 'cross';
        var small = w < 420 || h < 260;
        var mem = clamp(h * 0.3, 64, 136);                  // the membrane, with the outside above it
        var L = w * 0.25, Rx = w * 0.75;
        var erY = mem + (h - mem) * 0.3, endY = mem + (h - mem) * 0.46;
        var proY = mem + (h - mem) * 0.6, srcY = mem + (h - mem) * (w < 420 || h < 260 ? 0.72 : 0.78);
        var endR = clamp(Math.min(w * 0.14, (h - mem) * 0.2), 22, 62);
        var wob = still ? 0 : Math.sin(clk * 0.8) * 2;
        // ---- the cytosol under a membrane that waves
        function memY(x){ return mem + Math.sin(x * 0.016 + (still ? 0 : clk * 0.3)) * 3; }
        c.fillStyle = C.cell; c.beginPath(); c.moveTo(0, memY(0));
        for(i = 0; i <= 60; i++) c.lineTo(w * i / 60, memY(w * i / 60));
        c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
        // the bilayer: two lines with heads between them
        c.strokeStyle = '#8FB7C4'; c.lineWidth = 2.4;
        [0, 7].forEach(function(off){
          c.beginPath();
          for(i = 0; i <= 60; i++){ var mx = w * i / 60, my = memY(mx) + off; if(i) c.lineTo(mx, my); else c.moveTo(mx, my); }
          c.stroke();
        });
        c.fillStyle = 'rgba(143,183,196,.45)';
        for(i = 0; i * 9 < w; i++){ var hx = i * 9 + 4; c.beginPath(); c.arc(hx, memY(hx) + 3.5, 1.7, 0, 7); c.fill(); }
        // the cytosol has things in it: faint granules that drift
        c.fillStyle = 'rgba(120,160,175,.22)';
        for(i = 0; i < 70; i++){
          var gx = rnd(i, 2) * w, gy = mem + 12 + rnd(i, 4) * (h - mem - 16);
          c.beginPath(); c.arc(gx + (still ? 0 : Math.sin(clk * 0.5 + i) * 2), gy, 1.6 + rnd(i, 6) * 1.8, 0, 7); c.fill();
        }
        // ---- the nucleus fills the bottom middle, so no band of the picture is empty
        var nx = w * 0.5, ny = h + (h - mem) * 0.18, nr = clamp(Math.min(w * 0.22, (h - mem) * 0.42), 36, 120);
        c.save();
        var ng = c.createRadialGradient(nx - nr * 0.3, ny - nr * 0.5, nr * 0.2, nx, ny, nr);
        ng.addColorStop(0, '#DCE6EE'); ng.addColorStop(1, '#BBCBD8');
        c.beginPath(); c.ellipse(nx, ny, nr, nr * 0.92, 0, 0, 7); c.fillStyle = ng; c.fill();
        c.strokeStyle = '#9DB2C2'; c.lineWidth = 3; c.stroke();
        c.restore();
        if(!small) pill(c, clamp(nx + nr * 0.62, 44, w - 46), clamp(ny - nr * 0.62, 20, h - 12), 'Nucleus');
        // ---- the ER: a lumen that runs across the cell, with the class I loading in it
        c.save();
        c.fillStyle = C.er; c.strokeStyle = '#9FBBD6'; c.lineWidth = 2.4;
        var ew = w * 0.62, eh = clamp((h - mem) * 0.22, 32, 76), ex = w * 0.05;
        c.beginPath();
        if(c.roundRect) c.roundRect(ex, erY - eh / 2 + wob, ew, eh, eh * 0.45); else c.rect(ex, erY - eh / 2, ew, eh);
        c.fill(); c.stroke();
        c.restore();
        if(!small) pill(c, ex + 26, erY + eh / 2 + 12 + wob, 'ER');
        // ---- the class II side: an endosome that gets more acid as it goes
        c.save();
        if(!outside) c.globalAlpha = 0.4;
        blob(c, Rx, endY, endR, C.endo, '#C98F5E');
        c.strokeStyle = '#C98F5E'; c.lineWidth = 1.6;
        for(i = 0; i < 4; i++){ var aa = 0.6 + i * 1.4 + (still ? 0 : clk * 0.2); c.beginPath();
          c.arc(Rx + Math.cos(aa) * endR * 0.55, endY + Math.sin(aa) * endR * 0.55, endR * 0.16, 0, 7); c.stroke(); }
        c.restore();
        // ---- the class I route, up the left
        c.save();
        if(!inside) c.globalAlpha = 0.4;
        var nProt = cur.stop === 'prot' ? clamp(Math.round(cur.protein / 45), 2, 16) : 3;
        heap(c, L, srcY, 54, nProt, C.prot, 5, still);
        barrel(c, L, proY, small ? 34 : 46, small ? 20 : 26, cur.stop === 'prot');
        if(cur.stop === 'prot') cross(c, L, proY, small ? 10 : 13);
        else if(inside) stream(c, L, proY - 14, L, erY + eh / 2 - 2, 6, C.pep, 3.4, still, 0.4, 3);
        if(cur.stop === 'tap'){ heap(c, L, erY + eh / 2 + 26, 58, clamp(Math.round(cur.cyt / 45), 2, 16), C.pep, 3.6, still); }
        // TAP sits in the ER membrane
        var tapY = erY + eh / 2;
        c.fillStyle = cur.stop === 'tap' ? '#E3CFD0' : '#CFE0EF'; c.strokeStyle = cur.stop === 'tap' ? C.stop : '#7FA0C0'; c.lineWidth = 2;
        if(c.roundRect){ c.beginPath(); c.roundRect(L - 12, tapY - 11 + wob, 24, 22, 5); c.fill(); c.stroke(); }
        if(cur.stop === 'tap') cross(c, L, tapY + wob, 11);
        // loading: a class I molecule folding around a peptide, with its small partner beside it
        if(cur.stop === 'b2m') heap(c, L + (small ? 46 : 70), erY + 14 + wob, 48, clamp(Math.round(cur.er / 50), 2, 12), C.pep, 3.4, still);
        var b2m = cur.stop !== 'b2m', lx = L + (small ? 46 : 70);
        mhc(c, lx, erY + 6 + wob, small ? 22 : 30, 1, b2m, C.pep);
        if(b2m){ c.fillStyle = C.one; c.beginPath(); c.arc(lx + (small ? 11 : 15), erY + wob, small ? 4 : 5.5, 0, 7); c.fill(); }
        else cross(c, lx, erY - 6 + wob, 11);
        if(inside) stream(c, lx - 6, erY - eh / 2 - 4, L, mem + 16, clamp(Math.round(cur.cls1 / 60), 0, 9), C.one, 4, still, 0.3, 11);
        c.restore();
        // ---- the class II route, up the right
        c.save();
        if(!outside) c.globalAlpha = 0.4;
        if(cur.stop === 'cath'){ heap(c, Rx, endY + 4, 50, clamp(Math.round(cur.swal / 50), 2, 12), C.prot, 4.4, still); cross(c, Rx, endY, 13); }
        else if(outside) stream(c, Rx - endR * 0.4, endY + endR * 0.4, Rx, endY - endR * 0.9, 6, C.pep, 3.4, still, 0.45, 7);
        var swapY = mem + (h - mem) * 0.2;
        if(cur.stop === 'ii'){ heap(c, Rx + 34, swapY + 30, 44, clamp(Math.round(cur.end / 50), 2, 10), C.pep, 3.4, still); cross(c, Rx, swapY + 6, 11); }
        var clipped = cur.stop === 'dm';
        mhc(c, Rx, swapY + 14, small ? 22 : 30, 2, true, clipped || cur.stop === 'ii' ? '#9AA7B0' : C.pep);
        if(!clipped && cur.stop !== 'ii' && outside){
          c.fillStyle = C.dm; c.beginPath(); c.arc(Rx - (small ? 24 : 32), swapY, small ? 7 : 9, 0, 7); c.fill();
          c.fillStyle = PAPER; c.font = '900 ' + (small ? 8.5 : 10) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('DM', Rx - (small ? 24 : 32), swapY);
        }
        if(outside) stream(c, Rx, swapY - 14, Rx, mem + 16, clamp(Math.round(cur.cls2 / 70), 0, 9), C.two, 4, still, 0.3, 13);
        c.restore();
        // ---- what is standing on the surface, and the two T cells outside reading it
        var mh = small ? 17 : 24, gap = small ? 15 : 21;
        var n1 = clamp(Math.round(cur.cls1 / 70), 0, 5), n2 = clamp(Math.round(cur.cls2 / 110), 0, 5), nC = clamp(Math.round(cur.clip / 110), 0, 4);
        for(i = 0; i < n1; i++){ var sx1 = L - (n1 - 1) * gap / 2 + i * gap; mhc(c, sx1, memY(sx1) + 1, mh, 1, true, C.pep); }
        for(i = 0; i < n2 + nC; i++){
          var sx2 = Rx - (n2 + nC - 1) * gap / 2 + i * gap;
          mhc(c, sx2, memY(sx2) + 1, mh, 2, true, i < n2 ? C.pep : '#9AA7B0');
        }
        // the outside band is laid out from the top down, so the two T cells never sit under their own labels
        var LF0 = small ? 11 : 12.5, twoLine = mem >= 112, ph = twoLine ? LF0 * 2.4 : LF0 * 1.52;
        var pillY = 7 + ph / 2;
        var tr = clamp(Math.min(w * 0.055, (mem - ph - 20 - mh * 0.9) / 2), 11, 26);
        var tcY = pillY + ph / 2 + 5 + tr;
        // ---- the labels: the station names inside the cell, and what each side is showing above the membrane
        var LF = small ? 11 : 12.5, held = cur.stop === 'ii' ? 'No cover, no guide' : clipped ? 'Still holding CLIP' : 'Class II loading';
        var names = [];
        names.push([L - (small ? 46 : 48), proY, 'Proteasome']);
        names.push([L + (small ? 40 : 42), tapY + (small ? 0 : 20) + wob, 'TAP']);
        names.push([clamp(Rx + (small ? 0 : endR + 34), 44, w - 46), outside ? (small ? endY + endR + 13 : endY) : endY + endR + 13,
          outside ? 'Cathepsins, pH 5' : 'Nothing swallowed']);
        if(!small){
          names.push([L + 138, erY + wob, 'Class I loading']);
          names.push([Rx + 56, swapY + 26, held]);
          names.push([L, srcY + 18, inside ? (R === 'cross' ? 'Taken in, cross-presented' : 'Protein in the cytosol') : 'No protein in the cytosol']);
        } else if(cur.stop === 'ii' || clipped) names.push([clamp(Rx, 56, w - 58), swapY + 22, held]);
        names.forEach(function(z){ pill(c, clamp(z[0], 42, w - 44), z[1], z[2], null, LF); });
        tcell(c, L, tcY, tr, 1);
        tcell(c, Rx, tcY, tr, 2);
        pill(c, L, pillY, X.com(cur.cls1) + ' class I', twoLine ? (cur.cd8 ? 'a CD8 T cell can read it' : 'too few to read') : null, LF);
        pill(c, Rx, pillY, X.com(cur.cls2) + ' class II', twoLine ? (cur.cd4 ? 'a CD4 T cell can read it' : 'too few to read') : null, LF);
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
    function tagSide(){ return st.route >= 2 ? 'left' : st.route === 0 ? 'right' : 'down'; }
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
        '<p>One cell cut open, with the outside above the membrane. Up the left side runs the class I route: a protein in the cytosol, the proteasome that cuts it, TAP pumping the pieces into the ER, and a class I molecule folding with beta-2 microglobulin around one of them. Up the right side runs the class II route: an acid endosome where cathepsins cut a swallowed protein, and a class II molecule whose groove is covered until HLA-DM swaps CLIP out. Blue is class I and everything a CD8 T cell reads; orange is class II and everything a CD4 T cell reads; violet is the peptide itself. A red cross marks a step with its part taken out, and the pieces drawn in front of it are the pile-up the model computes.</p>' +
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
    function cellSvg(x, y, r, fill, stroke){
      return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + f1(Math.max(1.4, r * 0.08)) + '"/>';
    }
    function mhcSvg(x, y, h, cl, pep){
      var col = cl === 1 ? C.one : C.two, o = '';
      o += '<path d="M' + f1(x - h * 0.16) + ' ' + f1(y) + 'V' + f1(y - h * 0.6) + 'M' + f1(x + h * 0.16) + ' ' + f1(y) + 'V' + f1(y - h * (cl === 1 ? 0.4 : 0.6)) +
        '" stroke="' + col + '" stroke-width="' + f1(Math.max(2, h * 0.16)) + '" stroke-linecap="round" fill="none"/>';
      o += '<rect x="' + f1(x - h * 0.4) + '" y="' + f1(y - h * 0.86) + '" width="' + f1(h * 0.8) + '" height="' + f1(h * 0.26) + '" rx="' + f1(h * 0.1) + '" fill="' + col + '"/>';
      if(pep) o += '<path d="M' + f1(x - h * 0.3) + ' ' + f1(y - h * 0.97) + 'H' + f1(x + h * 0.3) + '" stroke="' + C.pep + '" stroke-width="' + f1(Math.max(2, h * 0.13)) + '" stroke-linecap="round"/>';
      return o;
    }
    function drawCellQ(p){
      // one cell with both routes drawn in outline, and the protein where the question puts it
      var o = '', cx = (G.x0 + G.x1) / 2, w = G.x1 - G.x0, y0 = G.y0 + 26, y1 = G.y1 - 16;
      var r = clamp(Math.min(w * 0.3, (y1 - y0) * 0.55), 60, 200);
      o += '<rect x="' + f1(cx - r * 1.4) + '" y="' + f1(y0 + 26) + '" width="' + f1(r * 2.8) + '" height="' + f1(y1 - y0 - 30) + '" rx="26" fill="' + C.cell + '" stroke="#8FB7C4" stroke-width="3"/>';
      o += tx(cx, y0 + 12, 'outside the cell', 'mp-zs', 'middle');
      var ly = y0 + 70, ry = y0 + 70;
      o += mhcSvg(cx - r * 0.75, y0 + 30, 34, 1, true) + tx(cx - r * 0.75, ly, 'class I', 'mp-en is-one', 'middle');
      o += mhcSvg(cx + r * 0.75, y0 + 30, 34, 2, true) + tx(cx + r * 0.75, ry, 'class II', 'mp-en is-two', 'middle');
      o += tx(cx - r * 0.75, ly + 22, 'proteasome, TAP, ER', 'mp-zs', 'middle');
      o += tx(cx + r * 0.75, ry + 22, 'endosome, cathepsins', 'mp-zs', 'middle');
      o += '<circle cx="' + f1(cx) + '" cy="' + f1(y1 - 44) + '" r="12" fill="' + C.prot + '"/>' +
        tx(cx, y1 - 18, 'the protein in the question', 'mp-zs', 'middle');
      return o;
    }
    function cellArt(x, y, r, opts){
      // a drawn cell, not a circle: a gradient body, a nucleus and a membrane
      var o = '', id = 'mpg' + Math.round(x) + '-' + Math.round(y) + '-' + Math.round(r);
      o += '<defs><radialGradient id="' + id + '" cx="35%" cy="30%"><stop offset="0" stop-color="#FFFFFF"/>' +
        '<stop offset="55%" stop-color="' + (opts && opts.fill || C.cell) + '"/><stop offset="100%" stop-color="#B7CDD8"/></radialGradient></defs>';
      o += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="url(#' + id + ')" stroke="#8FB7C4" stroke-width="' + f1(Math.max(2, r * 0.07)) + '"' +
        (opts && opts.dead ? ' stroke-dasharray="8 6" opacity=".55"' : '') + '/>';
      o += '<ellipse cx="' + f1(x + r * 0.18) + '" cy="' + f1(y + r * 0.22) + '" rx="' + f1(r * 0.38) + '" ry="' + f1(r * 0.33) + '" fill="#C8D8E4" opacity=".75"/>';
      return o;
    }
    function supTx(x, y, base, sup, cls, a){
      return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + base +
        '<tspan dy="-5" font-size="0.72em">' + sup + '</tspan></text>';
    }
    function drawMiceQ(p){
      // the cell as the question describes it: a virus making protein inside, a yeast swallowed, both molecules above
      var o = '', cx = (G.x0 + G.x1) / 2, w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2 + 10;
      var r = clamp(Math.min(w * 0.26, (G.y1 - G.y0) * 0.36), 52, 150), i;
      o += cellArt(cx, y, r);
      // the virus, making its proteins in the cytosol
      for(i = 0; i < 6; i++){
        var vx = cx - r * 0.52 + rnd(i, 3) * r * 0.3, vy = y - r * 0.2 + rnd(i, 5) * r * 0.5;
        o += '<circle cx="' + f1(vx) + '" cy="' + f1(vy) + '" r="' + f1(r * 0.07) + '" fill="' + C.prot + '"/>';
      }
      o += tx(cx - r * 0.55, y + r * 0.78, 'a virus making', 'mp-zs', 'middle') + tx(cx - r * 0.55, y + r * 0.78 + 15, 'protein inside', 'mp-zs', 'middle');
      // the yeast, swallowed into an endosome
      o += '<circle cx="' + f1(cx + r * 0.48) + '" cy="' + f1(y + r * 0.12) + '" r="' + f1(r * 0.3) + '" fill="' + C.endo + '" stroke="#C98F5E" stroke-width="2.5"/>';
      o += '<ellipse cx="' + f1(cx + r * 0.48) + '" cy="' + f1(y + r * 0.12) + '" rx="' + f1(r * 0.15) + '" ry="' + f1(r * 0.11) + '" fill="#B8864F"/>';
      o += tx(cx + r * 0.52, y + r * 0.78, 'a yeast swallowed', 'mp-zs', 'middle');
      // what is on the surface, with its T cell waiting
      o += mhcSvg(cx - r * 0.5, y - r * 0.93, 30, 1, true) + mhcSvg(cx + r * 0.5, y - r * 0.93, 30, 2, true);
      o += tx(cx - r * 0.5, y - r * 1.25, 'class I, CD8', 'mp-en is-one', 'middle') + tx(cx + r * 0.5, y - r * 1.25, 'class II, CD4', 'mp-en is-two', 'middle');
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
      o += tx(cx, G.y0 + 14, X.alleleOf(p.allele).label + ': both ends of the peptide are gripped', 'mp-tt', 'middle');
      o += tx(cx, G.y0 + 34, 'the side chains at 2 and at the end drop into the pockets', 'mp-zs', 'middle');
      o += tx(cx, G.y1 - 10, 'the rest face up, where the T cell reads them', 'mp-zs', 'middle');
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
      o += tx(cx, G.y0 + 14, 'a protein of ' + X.com(p.n) + ' amino acids', 'mp-tt', 'middle');
      o += tx(x0 + step * 4 + step * (Math.min(p.k, 9) - 1) / 2 + 4, y - 44, 'one stretch of ' + p.k, 'mp-en is-one', 'middle');
      o += tx(cx, G.y1 - 10, 'the window can start at any amino acid', 'mp-zs', 'middle');
      return o;
    }
    function drawRestrictQ(p){
      // the three targets as drawn cells: the killed ones broken open, the spared one whole, with a killer beside it
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2 + 6;
      var r = clamp(Math.min(w * 0.12, (G.y1 - G.y0) * 0.26), 30, 84), i;
      p.rows.forEach(function(row, i2){
        var x = G.x0 + w * (i2 + 0.5) / 3;
        o += cellArt(x, y, r, { dead: row.killed });
        // the virus inside every target, because every target is infected
        for(i = 0; i < 4; i++) o += '<circle cx="' + f1(x - r * 0.4 + rnd(i + i2 * 4, 3) * r * 0.8) + '" cy="' + f1(y - r * 0.3 + rnd(i + i2 * 4, 5) * r * 0.6) + '" r="' + f1(r * 0.09) + '" fill="' + C.prot + '"/>';
        o += mhcSvg(x, y - r, Math.min(26, r * 0.42), 1, true);
        if(row.killed){
          // what a dead cell lets out
          for(i = 0; i < 6; i++){
            var aa = i / 6 * 6.283;
            o += '<circle cx="' + f1(x + Math.cos(aa) * r * 1.35) + '" cy="' + f1(y + Math.sin(aa) * r * 1.2) + '" r="' + f1(r * 0.09) + '" fill="' + C.pep + '" opacity=".75"/>';
          }
        }
        o += tx(x, y - r * 1.5 - 8, row.killed ? 'killed' : 'not killed', 'mp-en ' + (row.killed ? 'is-stop' : ''), 'middle');
        o += tx(x, y + r + 24, 'target ' + row.name, 'mp-en', 'middle');
        o += supTx(x - r * 0.62, y + r + 44, 'K', row.K, 'mp-zs', 'middle') +
          supTx(x, y + r + 44, 'I-A', row.I, 'mp-zs', 'middle') +
          supTx(x + r * 0.62, y + r + 44, 'D', row.D, 'mp-zs', 'middle');
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 12, 'the same virus in every target, the same T cells on every one', 'mp-tt', 'middle');
      o += tx((G.x0 + G.x1) / 2, G.y1 - 10, 'what the targets share, and what the spared one lacks, is the whole answer', 'mp-zs', 'middle');
      return o;
    }
    function drawKillQ(p){
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2;
      var cols = [['left alone', p.spon], ['with the T cells', p.test], ['broken open', p.max]];
      cols.forEach(function(q, i){
        var x = G.x0 + w * (i + 0.5) / 3, h = clamp((G.y1 - G.y0) * 0.3, 40, 110);
        o += '<rect x="' + f1(x - 26) + '" y="' + f1(y - h / 2) + '" width="52" height="' + f1(h) + '" rx="8" fill="#E7EEF5" stroke="#8FB7C4" stroke-width="2"/>';
        var n = clamp(Math.round(q[1] / p.max * 14), 1, 14), j;
        for(j = 0; j < n; j++) o += '<circle cx="' + f1(x - 18 + (j % 4) * 12) + '" cy="' + f1(y + h / 2 - 10 - Math.floor(j / 4) * 12) + '" r="4.5" fill="' + C.pep + '"/>';
        o += tx(x, y + h / 2 + 20, q[0], 'mp-en', 'middle') + tx(x, y + h / 2 + 38, X.com(q[1]) + ' counts', 'mp-zs', 'middle');
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 12, 'three wells of the same target cells', 'mp-tt', 'middle');
      return o;
    }
    function drawShownQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var r = clamp(Math.min(w * 0.17, (G.y1 - G.y0) * 0.3), 36, 96);
      o += cellSvg(cx, y, r, C.cell, '#8FB7C4');
      var i;
      for(i = 0; i < 9; i++) o += '<circle cx="' + f1(cx - r * 0.5 + (i % 3) * r * 0.5) + '" cy="' + f1(y - r * 0.3 + Math.floor(i / 3) * r * 0.4) + '" r="6" fill="' + C.prot + '"/>';
      o += mhcSvg(cx, y - r, 26, 1, true);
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
