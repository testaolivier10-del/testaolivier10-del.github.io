/* Pedigree Solver (genetics/tools/pedigree-solver.html): docs/tools-v2-pedigree-solver-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: you find the mode of inheritance by ruling modes out, one family member at a time. A family hangs on a wall
   as framed portraits in the standard symbols (square male, round female, filled affected). Pick a mode and the name
   plates fill in with genotypes, person by person, until the family fits or a parent and child cannot both be right.
   Tap a person to change whether they are affected. Explore is free play; Test yourself asks on the same picture.

   One color per idea: purple = affected and the allele that causes it; red = what breaks a mode; green = it fits;
   blue = what a question asks about. Everything drawn comes from GenMath.pedigreeSolver: the plates from the step's
   sets (S.W.steps[S.k]), never from a separate list. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.pedigreeSolver;
  if(!T || !X) return;
  var esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function sv(tag, cls){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function plain(h){ return h.replace(/<sup>(?:<i>)?(.)(?:<\/i>)?<\/sup>/g, ' $1 ').replace(/<[^>]+>/g, '').replace(/([AaX])_/g, '$1 blank').replace(/\s+/g, ' ').replace(/ ([.,:])/g, '$1'); }
  function nb(h){ return h.replace(/(\d) (×|÷) (\d)/g, '$1 $2 $3'); }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.GenQuestions.parseNumber(raw); if(v == null || !isFinite(v)) return null; return /%\s*$/.test(raw) ? v / 100 : v; }
  function clone(P){ return JSON.parse(JSON.stringify(P)); }
  function ARW(d){ return '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>'; }
  var SEXW = { m: 'male', f: 'female' };

  /* ================================================================ portraits, in a box 100 wide around 0, 0 */
  var BODY = 'M-47 52C-46 25 -27 19 -10 14L-9 2H9L10 14C27 19 46 25 47 52Z';
  var HAIR = {
    m: ['M-19 -15C-23 -42 -6 -45 4 -43C20 -42 22 -27 19 -14C17 -22 14 -27 8 -28C-2 -26 -12 -28 -15 -24C-17 -21 -18 -18 -19 -15Z', 'M-18 -18C-21 -38 -8 -43 2 -42C18 -41 21 -28 18 -17C15 -26 8 -31 0 -31C-9 -31 -15 -26 -18 -18Z'],
    f: ['M-18 -13C-18 -23 -11 -29 -2 -29C9 -29 18 -23 18 -13C22 -24 19 -36 8 -39C10 -50 -10 -50 -8 -39C-19 -36 -22 -24 -18 -13Z', 'M-17 -14C-15 -25 -8 -27 2 -29C10 -27 16 -22 17 -14C18 -2 16 10 21 19C30 14 26 -8 24 -20C20 -46 -20 -46 -24 -20C-26 -8 -30 14 -21 19C-16 10 -18 -2 -17 -14Z']
  };
  function bust(sex, old){ return '<path class="ps-hb" d="' + BODY + '"/>' + '<ellipse class="ps-hd" cx="0" cy="-13" rx="17.5" ry="21"/><path class="ps-hh" d="' + HAIR[sex][old ? 0 : 1] + '"/>'; }

  /* ================================================================ the room */
  var PAL = {
    light: { w0: '#D6E5E1', w1: '#BCD3CD', st: '#FFFFFF', so: 0.16, wn0: '#FBF7EE', wn1: '#E9E1D0', ml: '#CDBF9F', rail: '#FFFDF7', glow: '#FFF6DA', go: 0.75, base: '#D9CDB4', pot0: '#C97B4F', pot1: '#8F4E2C', lf0: '#7FB154', lf1: '#3E7A2C', sh0: '#FFE7A8', sh1: '#F3C66A', pole: '#7A5A36', fl: '#B98A57' },
    dark: { w0: '#27413F', w1: '#1A2E2F', st: '#FFFFFF', so: 0.025, wn0: '#263537', wn1: '#1A2628', ml: '#41565A', rail: '#33474A', glow: '#FFDFA0', go: 0.16, base: '#16201F', pot0: '#9A5B39', pot1: '#633319', lf0: '#5E8E3D', lf1: '#2C5A20', sh0: '#FFE3A0', sh1: '#D9A040', pole: '#5B4327', fl: '#4A3722' }
  };

  /* ================================================================ mount */
  T.mount('pedigree-solver', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('ps');
    // what Explore keeps while Test yourself is open
    var EX = { P: X.starter(), x: /[?&]x=1\b/.test(location.search), hist: [] };
    /* S: P the family; m the mode being tried (or null); W its walk; k the step shown; seen: verdicts found for this
       family { key: { AR: true } }; q the question; pick: people marked in a question */
    var S = { P: EX.P, x: EX.x, m: null, W: null, k: 0, seen: {}, q: null, pick: [], view: 'explore' };
    function list(){ return S.x ? X.ALL : X.AUTO; }
    function fkey(){ return S.P.rows.map(function(r){ return r.length; }).join('') + S.P.people.map(function(p){ return p.sex + (p.affected ? 1 : 0) + (p.parents || []).join(''); }).join(''); }
    function known(){ return S.seen[fkey()] || (S.seen[fkey()] = {}); }

    /* ---- the stage */
    var stage = el('div', 'ps-stage');
    var tabs = K.tabs({ label: 'Which modes to try', big: true, value: 'a', items: [{ value: 'a', label: 'Autosomal', short: 'Autosomal' }, { value: 'x', label: 'With X-linked (Chapter 5)', short: 'X-linked too (Ch. 5)' }], onChange: function(v){ setX(v === 'x', true); } });
    tabs.value(S.x ? 'x' : 'a'); tabs.el.classList.add('ps-tabs');
    var head = K.head({ purpose: 'Which modes fit this family?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ps-scene', '<svg class="ps-svg ps-back" role="img" data-ls-text="keep" xmlns="' + NS + '"><g class="ps-bg"></g><g class="ps-cords"></g><g class="ps-people"></g></svg>');
    var back = scene.querySelector('.ps-back'), gBg = back.querySelector('.ps-bg'), gCords = back.querySelector('.ps-cords'), gPeople = back.querySelector('.ps-people');
    var layer = K.layer(scene);
    var air = sv('svg', 'ps-svg ps-air'); air.setAttribute('aria-hidden', 'true'); air.setAttribute('data-ls-text', 'keep'); scene.appendChild(air);
    var below = el('div', 'ps-below'); below.hidden = true;
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, below, live].forEach(function(e){ stage.appendChild(e); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = plain(t); }, 140); }

    /* ---- the modes, on the picture */
    var bar = el('div', 'ps-modes'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Try a mode'); layer.el.appendChild(bar);
    function paintModes(){
      var L = list(), kn = known();
      if(bar.getAttribute('data-l') !== L.join()){
        bar.setAttribute('data-l', L.join()); bar.style.setProperty('--n', L.length);
        bar.innerHTML = L.map(function(m){ var d = X.MODES[m]; return '<button type="button" class="ps-mode" data-m="' + m + '"><span>' + X.cap(d.chr) + (d.how ? ' ' : '') + '</span><span>' + d.how + '</span><i class="ps-mk" aria-hidden="true"></i></button>'; }).join('');
      }
      bar.querySelectorAll('.ps-mode').forEach(function(b){
        var m = b.getAttribute('data-m'), v = kn[m], on = S.m === m, i = b.querySelector('.ps-mk');
        b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-on', on);
        if(b.getAttribute('data-v') !== String(v)){
          b.setAttribute('data-v', String(v)); i.innerHTML = v == null ? '' : K.icon(v ? 'check' : 'cross');
          if(v != null && !K.reduced()) i.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
        }
        b.setAttribute('aria-label', X.cap(X.modeName(m)) + (v == null ? '' : v ? ': fits' : ': ruled out'));
      });
    }
    bar.addEventListener('click', function(e){ var b = e.target.closest('.ps-mode'); if(!b) return; cue.hide(true); tryMode(b.getAttribute('data-m')); tour.did('mode'); });

    /* ---- after "Which modes fit": the mode whose genotypes hang on the picture, on the side the first couple leaves free */
    var tag = el('p', 'ps-tag'); tag.hidden = true; layer.el.appendChild(tag);
    function paintTag(){
      var on = !!(S.q && S.q.done && S.q.p.type === 'modes' && S.W && G); tag.hidden = !on;
      dock.parentNode && [dock, below].forEach(function(h){ h.querySelectorAll('.ps-watch').forEach(function(b){ b.setAttribute('aria-pressed', String(on && b._m === S.m)); }); });
      if(!on) return;
      var xs = S.P.rows[0].map(function(k){ return G.x[k]; }), left = Math.min.apply(null, xs) > G.W - Math.max.apply(null, xs);
      tag.innerHTML = '<b>' + X.cap(X.modeName(S.m)) + '</b> ' + (S.W.fits ? 'fits' : 'is out'); tag.className = 'ps-tag ' + (S.W.fits ? 'is-good' : 'is-bad') + (left ? ' is-l' : ' is-r');
      tag.style.maxWidth = Math.round(clamp((left ? Math.min.apply(null, xs) : G.W - Math.max.apply(null, xs)) - G.s / 2 - (G.ph ? 11 : 24), 70, G.ph ? 108 : 200)) + 'px';
    }

    /* ---- the card on the panelling: what is happening, and the way back */
    var card = el('div', 'ps-card');
    card.innerHTML = '<p class="ps-say"></p><div class="ps-nav"><span class="ps-steps"><button type="button" class="ps-b" data-a="back" aria-label="Step back">' + ARW('M14.5 6L8.5 12l6 6') + '</button><span class="ps-cnt"></span><button type="button" class="ps-b" data-a="next" aria-label="Next step">' + ARW('M9.5 6l6 6-6 6') + '</button></span><span class="ps-fam"><button type="button" class="ps-b is-t" data-a="undo">Undo</button><button type="button" class="ps-b is-t" data-a="new">New family</button></span></div>';
    layer.el.appendChild(card);
    var sayEl = card.querySelector('.ps-say'), cnt = card.querySelector('.ps-cnt');
    card.addEventListener('click', function(e){
      var b = e.target.closest('.ps-b'); if(!b || b.getAttribute('aria-disabled') === 'true') return;
      var a = b.getAttribute('data-a');
      if(a === 'back') go1(-1); else if(a === 'next') go1(1); else if(a === 'undo') undo(); else fresh();
    });
    function paintCard(){
      var W = S.W, st = W && W.steps[S.k], t, tone = '';
      if(!W) t = 'Filled means affected. Pick a mode to see if everyone fits. ' + X.ASSUME;
      else {
        t = st.text;
        if(st.k === 'end'){ tone = 'good'; var v = X.verdict(S.P, list().filter(function(m){ return known()[m]; })); if(v){ t = t.replace(' Everyone has a genotype that works.', ' ') + v; tone = 'good2'; } }
        if(st.k === 'break') tone = 'bad';
        // until it has been done once: the family can be changed
        if(tone && tone !== 'good2' && known()[S.m] != null && !K.used('gen-ped-who')) t += ' <span class="ps-hint">Tap a person to change them.</span>';
        else if(tone === 'bad') t += ' <span class="ps-as">' + X.ASSUME.replace('Assume', 'Assumes') + '</span>';
      }
      if(sayEl.innerHTML !== t){ sayEl.innerHTML = t; if(!K.reduced()) sayEl.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 260 }); }
      card.classList.toggle('is-good', tone.slice(0, 4) === 'good'); card.classList.toggle('is-bad', tone === 'bad'); card.classList.toggle('is-idle', !W);
      cnt.textContent = W ? (S.k + 1) + ' of ' + W.steps.length : '';
      function dis(a, on){ card.querySelector('[data-a="' + a + '"]').setAttribute('aria-disabled', String(on)); }
      dis('back', !W || S.k === 0); dis('next', !W || S.k === W.steps.length - 1); dis('undo', !EX.hist.length);
      card.querySelector('[data-a="undo"]').hidden = !EX.hist.length;
      return t;
    }

    /* ================================================================ layout */
    var G = null, N = {}, L = null;
    function narrow(){ return window.innerWidth < 1000; }
    // a phone on its side: the modes stand in a column on the left, so family, modes and card fit on one screen;
    // on the narrowest phones five modes take two rows
    function sideways(){ return S.view === 'explore' && narrow() && window.innerWidth >= 600 && window.innerHeight <= 500; }
    function twoRows(w){ return S.view === 'explore' && S.x && w < 370; }
    function geo(W, H){
      var quiz = S.view === 'quiz', ph = W < 600, g = { W: W, H: H, ph: ph, quiz: quiz };
      g.top = quiz ? (ph ? 8 : 18) : ph ? (H >= 580 ? 97 : 71) : 74; if(twoRows(W)) g.top += 40; g.bot = quiz ? (ph ? 12 : 40) : ph ? (W < 370 ? 153 : 144) : W < 950 ? 126 : 96;
      g.side = sideways(); if(g.side){ g.top = 12; g.bot = W < 720 ? 98 : 88; } var lp = g.side ? 178 : 0;
      g.plH = ph ? 27 : 30; g.rows = L.rows.length; g.rowH = (H - g.top - g.bot) / g.rows;
      var pad = ph ? 8 : 24, cap = quiz ? 170 : 190, sz = clamp(g.rowH - g.plH - 4 - (g.side ? 17 : ph ? 22 : 30), 36, ph ? 62 : 104);
      for(var i = 0; i < 6; i++){ g.slot = Math.min((W - lp - 2 * pad - Math.max(sz, 52)) / Math.max(1, L.span), cap); sz = Math.min(sz, Math.max(36, g.slot - 10)); }
      g.s = Math.floor(sz); g.plW = Math.min(g.slot - 5, ph ? 58 : 70); g.tw = Math.min(24, (g.plW - 8) / 2); g.unit = g.s + 4 + g.plH;
      g.x = {}; g.y = {};
      var off = lp + (W - lp - L.span * g.slot) / 2, gapT = Math.max(0, g.rowH - g.unit);
      L.rows.forEach(function(r, j){ r.forEach(function(k){ g.x[k] = off + L.x[k] * g.slot; g.y[k] = g.top + j * g.rowH + (j ? gapT * 0.72 : Math.min(gapT * 0.5, 22)); }); });
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, quiz = S.view === 'quiz';
      if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600, rows = L ? L.rows.length : 3;
      var h = quiz ? (ph ? 20 + rows * 112 : 60 + rows * 160) : vh - Math.min(top, vh * 0.36) - (ph ? 24 : 40);
      scene.style.height = clamp(Math.round(h), quiz ? 230 : ph ? (twoRows(scene.clientWidth) ? 572 : 516) : 600, 860) + 'px';
      if(sideways()) scene.style.height = Math.max(330, vh - 16) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      L = X.place(S.P); fitHeight();
      var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); scene.classList.toggle('is-ph', G.ph); scene.classList.toggle('is-side', G.side);
      [back, air].forEach(function(v){ v.setAttribute('viewBox', '0 0 ' + W + ' ' + H); v.setAttribute('width', W); v.setAttribute('height', H); });
      drawRoom(); drawFamily(); paint(false); if(cue.active()) cue.place();
    }
    // below 1000 px the page scrolls: bring the end of e into view when it is cut off
    function see(e){
      if(!narrow()) return;
      requestAnimationFrame(function(){ var b = e.getBoundingClientRect(), d = b.bottom + 10 - window.innerHeight; if(d > 1) window.scrollBy({ top: Math.min(d, b.top - 10), behavior: K.reduced() ? 'auto' : 'smooth' }); });
    }

    /* ---- the still parts */
    function drawRoom(){
      var P = PAL[dark() ? 'dark' : 'light'], W = G.W, H = G.H, wy = H - (G.quiz ? (G.ph ? 0 : 26) : G.bot - 6), o, i;
      function lg(k, a, b, h){ return '<linearGradient id="' + id + '-' + k + '" x1="0" y1="0" x2="' + (h ? 1 : 0) + '" y2="' + (h ? 0 : 1) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      o = '<defs>' + lg('wall', P.w0, P.w1) + lg('wain', P.wn0, P.wn1) + lg('wood', '#B98350', '#7B4E28') + lg('brass', '#F8E7B4', '#D5B364') + lg('pot', P.pot0, P.pot1, 1) + lg('shade', P.sh0, P.sh1) + lg('leaf', P.lf0, P.lf1) +
        '<radialGradient id="' + id + '-glow" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="' + P.glow + '" stop-opacity="' + P.go + '"/><stop offset="1" stop-color="' + P.glow + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-spot"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".95"/><stop offset=".6" stop-color="#FFE9A0" stop-opacity=".5"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-lamp"><stop offset="0" stop-color="#FFE9B0" stop-opacity="' + (dark() ? 0.5 : 0.8) + '"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient></defs>';
      o += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + '-wall)"/>';
      var sw = G.ph ? 26 : 44; for(i = 0; i * sw < W; i += 2) o += '<rect x="' + i * sw + '" width="' + sw + '" height="' + H + '" fill="' + P.st + '" opacity="' + P.so + '"/>';
      o += '<rect width="' + W + '" height="' + n1(H * 0.8) + '" fill="url(#' + id + '-glow)"/>';
      if(!G.quiz || !G.ph){
        // the panelling under a rail
        o += '<rect y="' + n1(wy) + '" width="' + W + '" height="' + n1(H - wy) + '" fill="url(#' + id + '-wain)"/><rect y="' + n1(wy - 3) + '" width="' + W + '" height="9" fill="' + P.rail + '"/><rect y="' + n1(wy + 6) + '" width="' + W + '" height="3" fill="' + P.ml + '"/><rect y="' + n1(wy + 9) + '" width="' + W + '" height="5" fill="#000" opacity=".07"/>';
        if(!G.quiz){ var pn = G.ph ? 2 : 6, pw = W / pn; for(i = 0; i < pn; i++) o += '<rect x="' + n1(i * pw + 14) + '" y="' + n1(wy + 22) + '" width="' + n1(pw - 28) + '" height="' + n1(H - wy - 34) + '" rx="3" fill="none" stroke="' + P.ml + '" stroke-width="2"/><rect x="' + n1(i * pw + 18) + '" y="' + n1(wy + 26) + '" width="' + n1(pw - 36) + '" height="' + n1(H - wy - 42) + '" rx="2" fill="none" stroke="' + P.rail + '" stroke-width="1.5"/>'; o += '<rect y="' + (H - 7) + '" width="' + W + '" height="7" fill="' + P.base + '"/>'; }
      }
      // a lamp and a plant where the wall is free
      var xs = Object.keys(G.x).map(function(k){ return G.x[k]; }), free = Math.min.apply(null, xs) - G.s / 2, fy = G.quiz ? wy : H - 8;
      if(!G.ph && !G.side && free > 118){ var lx = Math.min(free / 2, 130), ps = Math.min(1, (free - 24) / 240), ty = fy - Math.min(430, (H - G.top) * 0.82);
        o += '<circle cx="' + n1(lx) + '" cy="' + n1(ty + 40) + '" r="170" fill="url(#' + id + '-lamp)"/><path d="M' + n1(lx) + ' ' + n1(ty + 60) + 'V' + n1(fy - 6) + '" stroke="' + P.pole + '" stroke-width="7" stroke-linecap="round"/><path d="M' + n1(lx - 1.5) + ' ' + n1(ty + 62) + 'V' + n1(fy - 8) + '" stroke="#fff" stroke-width="1.6" opacity=".35"/><ellipse cx="' + n1(lx) + '" cy="' + n1(fy - 3) + '" rx="36" ry="7" fill="' + P.pole + '"/>' +
          '<path d="M' + n1(lx - 26) + ' ' + n1(ty) + 'H' + n1(lx + 26) + 'L' + n1(lx + 48) + ' ' + n1(ty + 64) + 'H' + n1(lx - 48) + 'Z" fill="url(#' + id + '-shade)" stroke="#B98A3A" stroke-width="1.6" stroke-linejoin="round"/><path d="M' + n1(lx - 12) + ' ' + n1(ty + 3) + 'L' + n1(lx - 22) + ' ' + n1(ty + 61) + 'M' + n1(lx + 12) + ' ' + n1(ty + 3) + 'L' + n1(lx + 22) + ' ' + n1(ty + 61) + '" stroke="#fff" stroke-width="2" opacity=".4"/>';
        var px = 0, pt = -74; o += '<g transform="translate(' + n1(W - lx) + ' ' + n1(fy) + ') scale(' + ps.toFixed(3) + ')"><g>';
        [[-62, 150, 46], [-34, 205, 24], [-8, 238, 4], [26, 212, -18], [56, 158, -42], [-50, 92, 62], [48, 96, -60]].forEach(function(q){ var tx = px + q[0] * 1.15, tY = pt - q[1]; o += '<path d="M' + n1(px) + ' ' + n1(pt + 4) + 'Q' + n1(px + q[0] * 0.25) + ' ' + n1(pt - q[1] * 0.55) + ' ' + n1(tx) + ' ' + n1(tY + 30) + '" fill="none" stroke="' + P.lf1 + '" stroke-width="3.4"/><g transform="translate(' + n1(tx) + ' ' + n1(tY + 34) + ') rotate(' + -q[2] + ')"><path d="M0 8C-25 -8 -22 -48 0 -66C22 -48 25 -8 0 8Z" fill="url(#' + id + '-leaf)" stroke="' + P.lf1 + '" stroke-width="1.4"/><path d="M0 4V-56M0 -8L-12 -22M0 -8L12 -22M0 -26L-11 -39M0 -26L11 -39" stroke="#DDF0BE" stroke-width="1.3" fill="none" opacity=".6"/></g>'; });
        o += '</g><path d="M' + n1(px - 38) + ' ' + n1(pt) + 'H' + n1(px + 38) + 'L' + n1(px + 28) + ' 0H' + n1(px - 28) + 'Z" fill="url(#' + id + '-pot)"/><rect x="' + n1(px - 43) + '" y="' + n1(pt - 8) + '" width="86" height="16" rx="4" fill="url(#' + id + '-pot)"/></g>';
      }
      gBg.innerHTML = o;
    }
    // the lines of the family: partners, then down to each child
    function couple(c){ var a = G.x[c.dad] < G.x[c.mom] ? c.dad : c.mom, b = a === c.dad ? c.mom : c.dad, y = G.y[a] + G.s / 2; return { l: a, r: b, y: y, m: (G.x[a] + G.x[b]) / 2, by: G.y[c.kids[0]] - (G.ph ? 11 : 15) }; }
    function coupleOf(kid){ return L.couples.filter(function(c){ return c.kids.indexOf(kid) > -1; })[0]; }
    function cordPath(){
      return L.couples.map(function(c){
        var q = couple(c), xs = c.kids.map(function(k){ return G.x[k]; }).concat(q.m);
        return 'M' + n1(G.x[q.l] + G.s / 2) + ' ' + n1(q.y) + 'H' + n1(G.x[q.r] - G.s / 2) + 'M' + n1(q.m) + ' ' + n1(q.y) + 'V' + n1(q.by) + 'M' + n1(Math.min.apply(null, xs)) + ' ' + n1(q.by) + 'H' + n1(Math.max.apply(null, xs)) + c.kids.map(function(k){ return 'M' + n1(G.x[k]) + ' ' + n1(q.by) + 'V' + n1(G.y[k] + 1); }).join('');
      }).join('');
    }
    // a parent's way to a child along the lines, as points
    function route(from, kid){ var c = coupleOf(kid), q = couple(c), x = G.x[from], e = x < q.m ? G.s / 2 : -G.s / 2; return [[x + e, q.y], [q.m, q.y], [q.m, q.by], [G.x[kid], q.by], [G.x[kid], G.y[kid]]]; }
    function shapeOf(sex, r, cls, more){ return sex === 'm' ? '<rect class="' + cls + '" x="' + n1(-r) + '" y="' + n1(-r) + '" width="' + n1(2 * r) + '" height="' + n1(2 * r) + '" rx="2.5"' + (more || '') + '/>' : '<circle class="' + cls + '" r="' + n1(r) + '"' + (more || '') + '/>'; }
    function drawFamily(){
      var d = cordPath(), R = G.s / 2, fw = clamp(G.s * 0.085, 3.5, 8), B = X.byId(S.P);
      gCords.innerHTML = '<path class="ps-c0" d="' + d + '"/><path class="ps-c1" d="' + d + '"/><path class="ps-hot"/>';
      gPeople.innerHTML = ''; N = {};
      layer.el.querySelectorAll('.ps-who').forEach(function(b){ b.remove(); });
      var place0 = card;
      L.rows.forEach(function(r, gi){ r.forEach(function(k){
        var p = B[k], nx = k === 'next', sex = nx ? (S.P.next.sex || 'u') : p.sex, g = sv('g', 'ps-p'), h = '', ri = R - fw, cid = id + '-k' + k;
        g.setAttribute('data-id', k); g.setAttribute('transform', 'translate(' + n1(G.x[k]) + ' ' + n1(G.y[k] + R) + ')');
        if(nx){
          var dd = 'M0 ' + n1(-R) + 'L' + n1(R) + ' 0L0 ' + n1(R) + 'L' + n1(-R) + ' 0Z';
          h = (sex === 'u' ? '<path class="ps-nx" d="' + dd + '"/>' : shapeOf(sex, R - 2, 'ps-nx')) + '<text class="ps-nq" font-size="' + (S.q && S.q.done ? (G.ph ? 17 : 22) : 24) + '" y="' + n1(G.s * 0.11) + '">' + (S.q && S.q.done ? X.frac(S.q.p.num, S.q.p.den) : '?') + '</text>';
          g.innerHTML = '<g class="ps-in">' + h + '</g>'; gPeople.appendChild(g); N[k] = { g: g }; return;
        }
        h += '<circle class="ps-spot" r="' + n1(R * 1.75) + '" fill="url(#' + id + '-spot)"/><g class="ps-in"><g transform="translate(2.5 4.5)">' + shapeOf(sex, R, 'ps-sh') + '</g>' + shapeOf(sex, R, 'ps-fr', ' fill="url(#' + id + '-wood)"') + shapeOf(sex, R - fw * 0.42, 'ps-fl') +
          '<clipPath id="' + cid + '">' + shapeOf(sex, ri, '') + '</clipPath><g clip-path="url(#' + cid + ')">' + shapeOf(sex, ri, 'ps-mat') + '<circle class="ps-fill" r="' + n1(ri * 1.5) + '"/><g transform="scale(' + (ri / 50).toFixed(3) + ')">' + bust(sex, gi === 0) + '</g></g>' + shapeOf(sex, ri, 'ps-ed') +
          '<text class="ps-num" y="' + n1(ri * 0.84) + '" font-size="' + n1(clamp(G.s * 0.235, 12, 17)) + '">' + k + '</text>' + shapeOf(sex, R + 3.5, 'ps-ring') + '</g>' +
          '<g class="ps-pl" transform="translate(0 ' + n1(R + 4 + G.plH / 2) + ')"><rect class="ps-br" x="' + n1(-G.plW / 2) + '" y="' + n1(-G.plH / 2) + '" width="' + n1(G.plW) + '" height="' + n1(G.plH) + '" rx="5" fill="url(#' + id + '-brass)"/><g class="ps-tk"></g></g><g class="ps-x" transform="translate(' + n1(R * (sex === 'm' ? 0.98 : 0.8)) + ' ' + n1(-R * (sex === 'm' ? 0.98 : 0.8)) + ')"><circle r="10"/><path d="M-4 -4L4 4M4 -4L-4 4"/></g>';
        g.innerHTML = h; gPeople.appendChild(g);
        var b = el('button', 'ps-who'); b.type = 'button'; b.setAttribute('data-id', k);
        var bw = Math.max(Math.min(G.slot - 2, G.s + 22), 40); b.style.cssText = 'left:' + n1(G.x[k] - bw / 2) + 'px;top:' + n1(G.y[k] - 4) + 'px;width:' + n1(bw) + 'px;height:' + n1(G.unit + 8) + 'px;' + (sex === 'f' ? '--rr:' + n1(bw / 2) + 'px' : '');
        b.addEventListener('click', function(){ tapWho(k); });
        layer.el.insertBefore(b, place0);
        N[k] = { g: g, tk: g.querySelector('.ps-tk'), b: b, t: null, sex: sex };
      }); });
    }
    /* ---- a name plate: the two alleles */
    function tokSvg(t, x, w, h){
      var c = t.v === 1 ? 'is-t' : t.v === 0 ? (t.c ? 'is-n' : 'is-o') : 'is-u', f = Math.min(h * 0.66, w * (t.s ? 0.72 : 0.9));
      return '<g transform="translate(' + n1(x) + ' 0)"><rect class="ps-al ' + c + '" x="' + n1(-w / 2) + '" y="' + n1(-h / 2) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(Math.min(w, h) * 0.36) + '"/><text class="ps-at ' + c + (t.s || t.c || t.t === 'Y' ? '' : ' is-i') + '" y="' + n1(f * 0.35) + '" font-size="' + n1(f) + '">' + esc(t.t) + (t.s === '_' ? '_' : t.s ? '<tspan class="is-i" dy="' + n1(-f * 0.34) + '" font-size="' + n1(f * 0.82) + '">' + esc(t.s) + '</tspan>' : '') + '</text></g>';
    }
    // toks: what the plate shows now (null = empty). bad: the child's plate when a mode breaks on it.
    function plate(k, toks, anim, bad){
      var n = N[k]; if(!n || !n.tk) return; var key = toks ? JSON.stringify(toks) : '';
      n.g.classList.toggle('is-badpl', !!bad);
      if(n.t === key) return; n.t = key;
      n.tk.innerHTML = toks ? toks.map(function(t, i){ return tokSvg(t, (i - 0.5) * (G.tw + 1.5), G.tw, G.plH - 6); }).join('') : '';
      if(anim && toks && !K.reduced()) n.tk.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.18)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      else if(anim) n.tk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    }
    function toksOf(k, st){ var p = X.byId(S.P)[k]; return st && st.sets[k] ? X.toks(S.m, p.sex, st.sets[k]) : null; }

    /* ================================================================ showing one step */
    var run = 0, flyR = 0; // run: a number that goes up whenever something new starts, so old timers stop
    function wait(ms, f){ var r = run; setTimeout(function(){ if(r === run) f(); }, ms); }
    function clearAir(){ cancelAnimationFrame(flyR); air.innerHTML = ''; }
    function halt(){ run++; clearAir(); }
    function hot(ids, kid){
      var p = gCords.querySelector('.ps-hot'); if(!p) return;
      p.setAttribute('d', kid && ids.length > 1 ? ids.filter(function(q){ return q !== kid; }).map(function(q){ return route(q, kid).map(function(a, i){ return (i ? 'L' : 'M') + n1(a[0]) + ' ' + n1(a[1]); }).join(''); }).join('') : '');
    }
    function mark(st){
      var who = st ? st.who : [], bad = st && st.k === 'break', q = S.q;
      Object.keys(N).forEach(function(k){
        var c = N[k].g.classList, on = who.indexOf(k) > -1;
        c.toggle('is-hi', on && !bad); c.toggle('is-bad', on && bad); c.toggle('is-dim', !!who.length && !on);
        c.toggle('is-x', !!bad && st.child === k); c.toggle('is-ask', !!q && !q.done && q.p.who === k || !!q && q.done && q.p.who === k && !who.length);
        c.toggle('is-pick', S.pick.indexOf(k) > -1);
      });
      hot(bad ? who : [], bad ? st.child : null);
    }
    // the state of the picture with no motion (or plates that flip when they change)
    function paint(anim){
      if(!G) return;
      var st = S.W && S.W.steps[S.k], B = X.byId(S.P);
      S.P.people.forEach(function(p){
        var bad = st && st.k === 'break' && st.child === p.id, q = S.q;
        N[p.id].g.classList.toggle('is-on', !!p.affected);
        plate(p.id, bad ? X.received(S.P, S.m, S.W.conflict) : !S.W && q && q.p.who === p.id ? [{ t: '?', s: '', v: null }, { t: '?', s: '', v: null }] : toksOf(p.id, st), anim, bad);
      });
      mark(st); names(); paintModes(); paintTag(); if(S.view === 'explore') paintCard(); refLater(); void B;
    }
    function names(){
      var st = S.W && S.W.steps[S.k], q = S.q, B = X.byId(S.P), can = canTap();
      S.P.people.forEach(function(p){
        var b = N[p.id].b, g = st && st.sets[p.id] ? ', genotype ' + (st.k === 'break' && st.child === p.id ? 'does not fit' : X.gtText(S.m, p.sex, st.sets[p.id])) : '';
        b.setAttribute('aria-label', p.id + ', ' + SEXW[p.sex] + ', ' + (p.affected ? 'affected' : 'unaffected') + (p.parents ? ', child of ' + X.lr(S.P, p.parents).join(' and ') : '') + g + (can ? (q ? '. Press to mark' : '. Press to change') : ''));
        if(q && can) b.setAttribute('aria-pressed', String(S.pick.indexOf(p.id) > -1)); else b.removeAttribute('aria-pressed');
        b.disabled = !can;
      });
      back.setAttribute('aria-label', 'A family of ' + S.P.people.length + ' in ' + S.P.rows.length + ' generations. ' + S.P.rows.map(function(r){ return r.map(function(k){ return k + ' ' + SEXW[B[k].sex] + (B[k].affected ? ' affected' : ''); }).join(', '); }).join('. ') + '.' + (S.m ? ' Trying ' + X.modeName(S.m) + '.' : ''));
    }
    function canTap(){ return !S.q || (S.q.p.type === 'breaker' && !S.q.done); }

    /* ---- alleles travel along the lines from parent to child */
    function fly(list, done){
      clearAir(); if(K.reduced() || !list.length){ done(); return; }
      var r = run, items = list.map(function(f){
        var pts = route(f.from, f.to), len = [0], i, p = X.byId(S.P)[f.from];
        for(i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        var g = sv('g'), t = f.v == null ? { t: '_', s: '', v: null } : X.MODES[S.m].y ? { t: 'Y', s: '', v: f.v } : X.MODES[S.m].x ? { t: 'X', s: X.letter(S.m, f.v), v: f.v } : { t: X.letter(S.m, f.v), s: '', v: f.v };
        g.innerHTML = '<g class="ps-ft">' + tokSvg(t, 0, Math.max(22, G.tw), Math.max(24, G.plH - 4)) + '</g>'; air.appendChild(g); void p;
        return { g: g, pts: pts, len: len };
      }), t0 = 0, D = 950;
      function at(q, u){ var d = u * q.len[q.len.length - 1], i = 1; while(i < q.len.length - 1 && d > q.len[i]) i++; var v = (d - q.len[i - 1]) / ((q.len[i] - q.len[i - 1]) || 1); return [q.pts[i - 1][0] + (q.pts[i][0] - q.pts[i - 1][0]) * v, q.pts[i - 1][1] + (q.pts[i][1] - q.pts[i - 1][1]) * v]; }
      (function tick(now){
        if(r !== run) return;
        if(!t0) t0 = now || performance.now();
        var u = clamp(((now || t0) - t0) / D, 0, 1);
        items.forEach(function(q){ var a = at(q, ease(u)); q.g.setAttribute('transform', 'translate(' + n1(a[0]) + ' ' + n1(a[1]) + ')'); q.g.setAttribute('opacity', u > 0.92 ? n1((1 - u) / 0.08) : 1); });
        if(u < 1) flyR = requestAnimationFrame(tick); else { clearAir(); done(); }
      })(0);
    }
    /* Step k with its motion, then then(). */
    function play(k, then){
      var st = S.W.steps[k], prev = k ? S.W.steps[k - 1] : null, txt; S.k = k;
      if(S.view === 'explore'){ txt = paintCard(); say(txt); }
      if(K.reduced()){ paint(true); if(then) then(); return; }
      if(st.k === 'see'){
        var ord = X.order(S.P).filter(function(q){ return st.sets[q]; }), gap = Math.min(150, 1700 / ord.length);
        X.order(S.P).forEach(function(q){ plate(q, null, false); }); mark(null);
        ord.forEach(function(q, i){ wait(90 + i * gap, function(){ plate(q, toksOf(q, st), true); pop(q); }); });
        wait(90 + ord.length * gap + 120, function(){ paint(false); if(then) then(); });
      } else {
        mark({ who: st.who, k: 'up' }); if(st.k === 'break') N[st.child].g.classList.remove('is-x');
        wait(st.fly.length ? 260 : 60, function(){ fly(st.fly, function(){
          paint(true); void prev;
          if(st.k === 'break') N[st.child].g.querySelector('.ps-in').animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 420 });
          if(st.k === 'end') X.order(S.P).forEach(function(q, i){ wait(i * 45, function(){ pop(q); }); });
          if(then) then();
        }); });
      }
    }
    function pop(k){ if(N[k] && !K.reduced()) N[k].g.querySelector('.ps-spot').animate([{ opacity: 0 }, { opacity: 0.95 }, { opacity: 0 }], { duration: 520 }); }
    function auto(k){
      var r = run; play(k, function(){
        if(r !== run) return; var n = S.W.steps.length;
        if(k === n - 1){ settled(); return; }
        wait(clamp(plain(S.W.steps[k].text).length * 26, 1300, 2900), function(){ auto(k + 1); });
      });
    }
    function settled(){
      known()[S.m] = S.W.fits; paintModes();
      if(S.view === 'explore'){ var t = paintCard(); if(/rare|settle/.test(t)) say(t); }
    }
    function tryMode(m){
      halt(); S.m = m; S.W = X.walk(S.P, m); S.k = 0; see(card);
      if(K.reduced()){ S.k = S.W.steps.length - 1; known()[m] = S.W.fits; paint(true); say(S.W.steps[S.k].text); return; }
      paintModes(); auto(0);
      T.event('genetics-tool-try', { tool: 'pedigree-solver', mode: m });
    }
    function go1(d){
      if(!S.W) return; var k = clamp(S.k + d, 0, S.W.steps.length - 1); halt(); tour.did('step');
      if(k === S.k){ paint(false); return; }
      if(d < 0){ S.k = k; paint(true); say(paintCard()); return; }
      if(S.k < k){ paint(false); play(k, function(){ if(k === S.W.steps.length - 1) settled(); }); }
    }

    /* ---- changing the family */
    function tapWho(k){
      if(!canTap()) return;
      if(S.q){ var i = S.pick.indexOf(k); if(i > -1) S.pick.splice(i, 1); else S.pick.push(k); mark(null); names(); S.q.touched(); return; }
      cue.hide(true); K.markUsed('gen-ped-who'); halt();
      EX.hist.push(clone(S.P)); if(EX.hist.length > 60) EX.hist.shift();
      var p = X.byId(S.P)[k]; p.affected = !p.affected; EX.P = S.P; update(k + ' is now ' + (p.affected ? 'affected' : 'unaffected') + '. '); tour.did('who');
    }
    // the same people with other symbols: the mode on show is worked out again at once
    function update(lead){
      if(S.m){
        S.W = X.walk(S.P, S.m); S.k = S.W.steps.length - 1; known()[S.m] = S.W.fits;
        var st = S.W.steps[S.k];
        if(st.k === 'break' && !K.reduced()){
          S.P.people.forEach(function(p){ N[p.id].g.classList.toggle('is-on', !!p.affected); plate(p.id, toksOf(p.id, st), true); });
          play(S.k, function(){ names(); paintModes(); });
        } else paint(true);
      } else paint(true);
      say(lead + (S.m ? paintCard() : ''));
    }
    function swap(P, lead, anim){
      halt(); S.P = P; S.W = null; S.k = 0; S.pick = [];
      layout(true); if(anim) hang(); if(lead) say(lead);
    }
    function hang(){ // frames are hung one after the other
      if(K.reduced()){ gPeople.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); return; }
      gCords.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 620 });
      X.order(S.P).concat(S.P.next ? ['next'] : []).forEach(function(k, i){ var e = N[k].g.querySelector('.ps-in'), o = { duration: 360, delay: i * 35, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }; e.animate([{ transform: 'translateY(-22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], o); });
    }
    function undo(){
      if(!EX.hist.length) return; var was = S.P, P = EX.hist.pop(), sameShape = JSON.stringify(was.rows) === JSON.stringify(P.rows) && was.people.every(function(p, i){ return p.sex === P.people[i].sex && String(p.parents) === String(P.people[i].parents); });
      halt(); EX.P = P;
      if(sameShape){ S.P = P; update('Back one change. '); }
      else { S.m = null; swap(P, 'Back to the family before.', true); }
      focusKeep('undo', 'new');
    }
    function focusKeep(a, b){ var e = card.querySelector('[data-a="' + a + '"]'); if(e.hidden && (document.activeElement === e || document.activeElement === document.body)) card.querySelector('[data-a="' + b + '"]').focus(); }
    function fresh(){
      EX.hist.push(clone(S.P)); cue.hide(true); S.m = null; tour.did('new');
      EX.P = X.family(M.rng(1 + Math.floor(Math.random() * 1e9)), S.x); swap(EX.P, 'A new family of ' + EX.P.people.length + '. Pick a mode.', true);
    }
    function setX(x, user){
      if(S.x === x && user) return; S.x = EX.x = x; halt(); if(tabs.value() !== (x ? 'x' : 'a')) tabs.value(x ? 'x' : 'a');
      if(S.m && list().indexOf(S.m) < 0){ S.m = null; S.W = null; S.k = 0; } else if(S.W) S.k = S.W.steps.length - 1;
      if(G && G.W < 370) layout(true);
      paint(true); if(user){ say(x ? 'X-linked and Y-linked modes added. They come in Chapter 5.' : 'Autosomal modes only.'); if(!K.reduced()) bar.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 300 }); }
    }

    /* ---- the cues, the tour, "?" */
    var cueO = { key: 'gen-ped-mode', text: 'Try a mode', side: 'below', at: function(){
      // beside the first mode when there is room; else under the modes, right of the first couple, so it hides nobody
      var e = bar.querySelector('.ps-mode'), a = scene.getBoundingClientRect(), b = e.getBoundingClientRect();
      if(G && G.side) return [b.right - a.left - 16, b.top - a.top + b.height / 2];
      return cueO.side === 'left' ? [b.left - a.left + 16, b.top - a.top + b.height / 2] : [a.width * (G && G.ph ? 0.79 : 0.76), b.bottom - a.top - 19]; } };
    var cueK = K.cue(layer, cueO), cue = { show: function(){ cueO.side = G && G.side ? 'right' : bar.querySelector('.ps-mode').getBoundingClientRect().left - scene.getBoundingClientRect().left > 160 ? 'left' : 'below'; return cueK.show(); }, hide: cueK.hide, place: cueK.place, active: cueK.active };
    var tour = K.tour({ key: 'gen-ped', label: 'Show me how', steps: [
      { id: 'mode', text: 'Pick a mode to try. Each person gets the genotypes it allows.', target: function(){ return bar.querySelector('.ps-mode'); } },
      { id: 'step', text: 'Read why here. Step back or forward at your own pace.', target: function(){ return card; } },
      { id: 'who', text: 'Tap a person to make them affected or unaffected. The answer follows.', target: function(){ var r = S.P.rows[1]; return N[r[Math.floor(r.length / 2)]].b; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ps-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      var x = S.q ? S.q.p.x : S.x, o = '', W = S.W, st = W && W.steps[S.k];
      if(!S.q) o += '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>';
      if(W && st && (!S.q || S.q.done)) o += '<h3 class="ls-title-l">' + X.cap(X.modeName(S.m)) + ': everyone’s genotype</h3>' + (W.fits ? '' : '<p>' + W.steps[W.steps.length - 1].text + '</p>') + T.dataTable(['Person', 'Genotype', 'Why'], X.order(S.P).filter(function(k){ return W.sets[k]; }).map(function(k){ return [k, X.gt(S.m, X.byId(S.P)[k].sex, W.sets[k]), W.why[k]]; }), '');
      o += '<h3 class="ls-title-l">What rules a mode out</h3>' + T.dataTable(['You see', 'It rules out'], [['Unaffected parents, affected child', x ? 'Every dominant mode' : 'Dominant'], ['Affected parents, unaffected child', x ? 'Every recessive mode' : 'Recessive']].concat(x ? [['Affected mother, unaffected son', 'X-linked recessive'], ['Affected daughter, unaffected father', 'X-linked recessive'], ['Affected father, unaffected daughter', 'X-linked dominant'], ['Affected son, unaffected mother', 'X-linked dominant'], ['An affected female', 'Y-linked'], ['Father and son who differ', 'Y-linked']] : []), '');
      o += '<h3 class="ls-title-l">What is assumed</h3><p>Everyone with the genotype shows the trait (complete penetrance), no allele is a new mutation, and the parents are as drawn. Without that, a family could never rule a mode out for sure.</p>' +
        (x ? '<h3 class="ls-title-l">What is left out</h3><p>Mitochondrial inheritance, also in Chapter 5. An affected mother passes it to all of her children, an affected father to none. If a family looks like that, keep it in mind beside these five.</p>' : '') +
        '<h3 class="ls-title-l">How to read the picture</h3><ul><li>Square: male. Circle: female. Filled: affected.</li><li>The plate under a person holds the two alleles. Purple is the allele that causes the trait.</li><li>' + (x ? '<i>A_</i> and X<sup><i>A</i></sup>X_ mean that one allele is not settled.' : '<i>A_</i> means <i>AA</i> or <i>Aa</i>.') + '</li>' + (S.q && S.P.next ? '<li>Dashed, with a question mark: the next child.</li>' : '') + '</ul>' + (x ? '' : '<p>Genes on the X chromosome follow other patterns. They come in Chapter 5.</p>');
      ref.innerHTML = o;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', x: S.x, cur: null, n: 0, right: 0 }, dock = el('div', 'ps-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var q = { p: X.generate(M.rng(seed), Z.type || undefined, Z.x), seed: seed, done: false, tries: 0, first: null };
      Z.cur = q; openQ(q, true);
    }
    function openQ(q, anim){
      var p = q.p, ans = {}, inputs = [], choice = null;
      halt(); tag.hidden = true; S.q = q; S.P = p.P; S.x = p.x; S.m = null; S.W = null; S.k = 0; S.pick = [];
      s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + (Z.x ? '&amp;x=1' : '') + '">Link to this problem</a></p>';
      dock.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'ps-form'), msg = el('div', 'ps-msg'), sol = el('ol', 'ps-sol'), act = el('div', 'ps-act');
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clean(){ msg.innerHTML = ''; }
      if(p.type === 'modes'){
        p.modes.forEach(function(m){
          var row = el('div', 'ps-row', '<span class="ps-rn">' + X.cap(X.modeName(m)) + '</span>'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', X.cap(X.modeName(m)));
          [[true, 'Fits'], [false, 'Ruled out']].forEach(function(v){ var b = el('button', 'ps-opt ' + (v[0] ? 'is-f' : 'is-r'), v[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function(){ if(q.done) return; ans[m] = v[0]; row.querySelectorAll('.ps-opt').forEach(function(z){ z.setAttribute('aria-pressed', String(z === b)); }); row.classList.remove('is-no'); clean(); }); row.appendChild(b); });
          row._m = m; form.appendChild(row);
        });
      } else if(p.type === 'geno'){
        var box = el('div', 'ps-ch'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Genotype of ' + p.who);
        p.choices.forEach(function(c){ var b = el('button', 'ps-opt' + (c.value === 'open' ? ' is-w' : ''), '<span>' + c.label + '</span>'); b.type = 'button'; b.setAttribute('aria-label', c.say); b.setAttribute('aria-pressed', 'false'); b._v = c.value; b.addEventListener('click', function(){ if(q.done) return; choice = c.value; box.querySelectorAll('.ps-opt').forEach(function(z){ z.setAttribute('aria-pressed', String(z === b)); z.classList.remove('is-no'); }); clean(); }); box.appendChild(b); });
        form.appendChild(box);
      } else if(p.type === 'risk'){
        var i1 = el('input', 'ps-in1'); i1.type = 'text'; i1.autocomplete = 'off'; i1.setAttribute('aria-label', 'The chance'); i1.placeholder = 'such as 3/8'; inputs.push(i1); form.appendChild(i1); i1.addEventListener('input', function(){ i1.classList.remove('is-no'); clean(); });
      }
      var chk = el('button', 'tk2-btn tk2-btn-pri ps-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints.map(nb), answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } });
      /* On a phone everything the student does sits right under the picture; beside it on a wide screen. */
      q.place = function(){
        var to = narrow() ? below : dock; if(form.parentNode === to) return;
        [form, msg, lad.card, lad.row, sol, act].forEach(function(e){ if(!e._gone) to.appendChild(e); });
      };
      q.place(); q.touched = clean;
      function verdict(){
        return p.type === 'modes' ? X.gradeModes(p, ans) : p.type === 'breaker' ? X.gradeBreaker(p, S.pick) : p.type === 'geno' ? X.gradeGeno(p, choice) : X.gradeRisk(p, numOf(inputs[0].value));
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return;
        var v = verdict();
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; see(msg); return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul>' + v.why.map(function(w){ return '<li>' + nb(w) + '</li>'; }).join('') + '</ul>' : nb(v.why[0])) + '</div>'; see(msg);
        inputs.forEach(function(x){ x.classList.add('is-no'); });
        form.querySelectorAll('.ps-row').forEach(function(r){ r.classList.toggle('is-no', ans[r._m] !== (p.key.indexOf(r._m) > -1)); });
        form.querySelectorAll('.ps-ch .ps-opt').forEach(function(b){ b.classList.toggle('is-no', b._v === choice); });
      });
      function reveal(){ if(!q.done){ q.first = false; finish(true); } }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(e){ e._gone = true; e.remove(); });
        Z.n++; if(q.first && !shown) Z.right++;
        inputs.forEach(function(x){ x.value = X.frac(p.num, p.den); x.readOnly = true; x.classList.remove('is-no'); x.classList.add('is-ok'); });
        form.querySelectorAll('.ps-row').forEach(function(r){ var f = p.key.indexOf(r._m) > -1; r.classList.remove('is-no'); r.querySelectorAll('.ps-opt').forEach(function(b){ var on = b.classList.contains('is-f') === f; b.setAttribute('aria-pressed', String(on)); b.disabled = true; b.classList.toggle('is-ok', on); }); });
        form.querySelectorAll('.ps-ch .ps-opt').forEach(function(b){ var on = b._v === p.key; b.setAttribute('aria-pressed', String(on)); b.classList.remove('is-no'); b.classList.toggle('is-ok', on); b.disabled = true; });
        S.pick = [];
        if(p.type === 'risk'){ var nq = N.next.g.querySelector('.ps-nq'); nq.textContent = X.frac(p.num, p.den); nq.setAttribute('font-size', G.ph ? 17 : 22); if(!K.reduced()) N.next.g.querySelector('.ps-in').animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 380 }); }
        var a = p.type === 'modes' ? (p.key.length > 1 ? (p.key.length === 2 && !p.x ? 'Both fit' : X.cap(X.join(p.key.map(X.modeName))) + ' fit') : X.cap(X.modeName(p.key[0])) + ' is the only one ' + (p.x ? 'of the five ' : '') + 'that fits')
          : p.type === 'breaker' ? X.join(X.lr(p.P, p.key)) : p.type === 'geno' ? (p.key === 'open' ? 'The family does not settle it' : p.who + ' is ' + p.choices.filter(function(c){ return c.value === p.key; })[0].label) : X.frac(p.num, p.den) + (p.den > 1 ? ' (' + M.fmt(p.key, 3) + ')' : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + a + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join('');
        // each mode can be watched on the picture
        if(p.type === 'modes') sol.querySelectorAll('li').forEach(function(li, i){ var m = p.modes[i]; if(!m) return; var b = el('button', 'ps-watch', 'Show it'); b.type = 'button'; b._m = m; b.setAttribute('aria-label', 'Show ' + X.modeName(m) + ' on the picture'); b.addEventListener('click', function(){ showOn(m); seeTop(); }); li.appendChild(document.createTextNode(' ')); li.appendChild(b); });
        showOn(p.show);
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Open this family in Explore', 'ps-quiet', function(){ var P = clone(p.P); delete P.next; EX.hist.push(clone(EX.P)); EX.P = P; EX.x = p.x; go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'ps-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(narrow()) seeTop(); else { var f0 = msg.querySelector('.tk2-ok-t'); try{ f0.focus({ preventScroll: true }); }catch(e){} }
        T.record('pedigree-solver', [{ id: 'pedigree-solver:' + p.type + '-' + (p.x ? 'x' : 'a') + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.type === 'risk' ? 'apply' : 'analyze', diff: p.x || p.idea === 'bayes' ? 3 : 2, group: p.type }]);
      }
      layout(true); if(anim) hang();
    }
    // after an answer: the mode's plates fill in, or the break shows
    function showOn(m){
      halt(); S.m = m; S.W = X.walk(S.P, m); var n = S.W.steps.length - 1; paintTag();
      if(K.reduced()){ S.k = n; paint(true); return; }
      play(0, function(){ wait(200, function(){ S.k = n; if(S.W.fits){ paint(true); X.order(S.P).forEach(function(q, i){ wait(i * 40, function(){ pop(q); }); }); } else play(n); }); });
    }
    function seeTop(){ if(!narrow()) return; var t = scene.getBoundingClientRect(); if(t.top < 0 || t.top > window.innerHeight * 0.45) window.scrollBy({ top: t.top - 12, behavior: K.reduced() ? 'auto' : 'smooth' }); }
    function focusTask(){ requestAnimationFrame(function(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.setAttribute('tabindex', '-1'); try{ t.focus({ preventScroll: true }); }catch(e){} if(narrow()) window.scrollTo({ top: 0, behavior: K.reduced() ? 'auto' : 'smooth' }); } }); }

    /* ---- the two modes of the page */
    function go(v, user){
      var quiz = v === 'quiz'; if(S.view === v && !user) return;
      halt(); cue.hide(false); tour.stop && tour.stop();
      if(quiz && S.view === 'explore'){ EX.m = S.m; Z.x = S.x; if(pick) pick.value((Z.x ? 'x:' : 'a:') + Z.type); if(Z.cur && Z.cur.p.x !== Z.x) Z.cur = null; }
      S.view = v; if(s.mode() !== v) s.mode(v);
      s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el].forEach(function(e){ e.hidden = quiz; }); below.hidden = !quiz; bar.hidden = card.hidden = quiz;
      if(quiz){ if(Z.cur && !Z.cur.done) openQ(Z.cur); else newProblem(); }
      else {
        tag.hidden = true; S.q = null; S.pick = []; S.P = EX.P; S.x = EX.x; tabs.value(S.x ? 'x' : 'a'); S.m = EX.m && list().indexOf(EX.m) > -1 && known()[EX.m] != null ? EX.m : null; S.W = S.m ? X.walk(S.P, S.m) : null; S.k = S.W ? S.W.steps.length - 1 : 0; EX.m = null;
        layout(true); cue.show();
      }
      if(user) T.event('genetics-tool-mode', { tool: 'pedigree-solver', mode: v });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' });
    s.add('dock', dock, { mode: 'quiz' });
    s.add('about', el('div', 'ps-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    function items(k){ return [{ value: k, label: 'Mixed problems' }].concat(X.TYPES.map(function(t){ return { value: k + t.value, label: t.label }; })); }
    pick = s.picker({ label: 'What to practice', value: S.x ? 'x:' : 'a:', groups: [{ label: 'Autosomal', items: items('a:') }, { label: 'With X-linked (Chapter 5)', items: items('x:') }], onChange: function(v){ Z.x = v[0] === 'x'; Z.type = v.slice(2); EX.x = Z.x; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.view) go(v, true); } });
    layout(true); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })) Z.type = ty[1]; Z.x = S.x; pick.value((Z.x ? 'x:' : 'a:') + Z.type); Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined, Z.x), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });

    // read by the checks, never by the page
    window.__ps = { S: S, G: function(){ return G; }, N: function(){ return N; }, q: function(){ return S.q; }, problem: function(sd, t, x){ Z.type = t || ''; Z.x = !!x; newProblem(sd); }, family: function(P){ S.m = null; swap(P); EX.P = P; } };
  });
})();
