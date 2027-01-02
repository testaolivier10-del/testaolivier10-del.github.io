/* Collision lab (Unit 4; docs/apphys-spec.md section 6). OWNED BY THIS TOOL
   ONLY. Job: crash two carts and see what is conserved: momentum always (no
   net external force), kinetic energy only when the bumper gives it back.

   Explore (tools v2, docs/tools-v2-phys-collision-lab-brief.md): tabs
   Collide, Explode and Impulse on the shared kit (below). The first version
   (sliders for masses, velocities, bounce and stiffness, Crash, a time
   slider, momentum and kinetic energy bars, the force-time graph) is now the
   three tabs; cart() below still draws Test yourself's figures.

   Test yourself: ApPhysTools.drill over generate(): sticky collisions, one
   final velocity, explosions, is KE conserved, impulse from a force-time
   graph, center-of-mass velocity, momentum or energy, and momentum bar
   charts built by dragging bars. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.collisionLab || !S) return;
  var C = M.collisionLab, esc = T.esc;
  (function(){
    var href = (window.ApPhysBase || '../') + 'assets/tools/collision-lab.css';
    if(!document.querySelector('link[href$="tools/collision-lab.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  })();
  function F(x, d){ return T.F(x, d == null ? 2 : d); }
  function n(x){ return Math.round(x * 10) / 10; }
  function sub(t){ return String(t).replace(/_(\w+)/, '<tspan dy="4" font-size="0.72em">$1</tspan>'); }
  /* Phones (docs/tools-phone-pass.md): every picture here draws in viewBox
     units, so a picture squeezed below its natural size shrinks its text. On a
     phone (.ls-phone) each svg gets --cl-k = viewBox units per CSS px (1 to
     1.8) and collision-lab.css multiplies its phone font sizes by it, so the
     labels keep their size on screen. */
  function kfit(root){
    if(!root) return;
    var ph = !!(root.closest && root.closest('.ls-phone'));
    (root.matches && root.matches('svg.phys-scene') ? [root] : [].slice.call(root.querySelectorAll('svg.phys-scene'))).forEach(function(svg){
      var vb = svg.viewBox && svg.viewBox.baseVal, r = svg.getBoundingClientRect();
      if(!ph || !vb || !vb.width || r.width < 20 || r.height < 20){ svg.style.removeProperty('--cl-k'); return; }
      var k = 1 / Math.min(r.width / vb.width, r.height / vb.height);
      svg.style.setProperty('--cl-k', String(Math.round(Math.max(1, Math.min(1.8, k)) * 100) / 100));
    });
  }
  // Is the root a phone (either way up)? Falls back to the width rule before the studio mounts.
  function phoneOf(el){ var r = el && el.closest && el.closest('.ls-root'); if(r) return r.classList.contains('ls-phone'); try{ return window.matchMedia('(max-width: 640px), (max-width: 999.98px) and (max-height: 540px)').matches; }catch(e){ return false; } }

  T.mount('collision-lab', function(app, data){
    document.body.classList.add('cl2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'collision-lab', labels: ['Explore', 'Test yourself'],
      explore: function(pane){ ex = explore(pane, data, kit); },
      quiz: function(pane){ quiz(pane, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-collision-lab-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea: the
     total momentum is the same before and after every collision; kinetic energy is not always. Three tabs:
       1 Collide. An air track with two gliders, A (red) and B (blue). Main control: the tip of each glider's velocity
         arrow. Quiet: the brass blocks on each glider (+ and −) and the bumpers (Velcro, rubber, spring). The momentum
         ledger over the track shows before and after at once (A then B, tip to tail, the total under them); Watch it
         plays the run (slow motion while the bumpers touch).
       2 Explode. The gliders at rest, touching, a squeezed spring between them held by a pin. Main control: how far
         the spring is squeezed. The ledger: 0 before, equal and opposite after.
       3 Impulse. Glider A runs into a spring bumper on the end stop. Main control: the bumper's stiffness. The force
         against time graph draws during contact: a stiffer bumper, a shorter and taller pulse with the same area,
         J = Δp. Quiet: the glider's speed.
     The run is the model's closed form (ApPhysMath.collisionLab.run). Momentum to 0.001 kg·m/s and energy to 0.001 J;
     each "after" pair is rounded so it adds up to the printed total. */
  var PURPOSE = { collide: 'Crash two gliders: what stays the same?', explode: 'Let a spring push two gliders apart.', impulse: 'Change the bumper: what stays the same?' };
  var CUE = { collide: 'Drag the arrow', explode: 'Drag to squeeze', impulse: 'Drag to make it stiffer' };
  var BUMP = [{ v: 0, k: 'velcro', label: 'Velcro', word: 'sticky' }, { v: 0.5, k: 'rubber', label: 'Rubber', word: 'rubber' }, { v: 1, k: 'spring', label: 'Spring', word: 'spring' }];
  var LCART = 0.24, BM = 0.03, KB = 1500, KX = 600, LB = 0.24;   // LB: the end stop's spring bumper at rest (m)   // glider center spacing at touch (m), one bumper's length, bumper and explode spring stiffness (N/m)
  var NS2 = 'http://www.w3.org/2000/svg';
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r3(x){ return Math.round(x * 1000 + (x >= 0 ? 1e-9 : -1e-9)) / 1000; }
  function P3(x){ return M.minus(M.fixed(Math.abs(x) < 0.0005 ? 0 : x, 3)); }
  function S2(x){ return M.minus(M.fixed(Math.abs(x) < 0.005 ? 0 : x, 2)); }
  function sgn3(x){ return (x > 0.0005 ? '+' : '') + P3(x); }
  function now(){ return window.performance ? performance.now() : Date.now(); }

  function explore(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'cl2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'collide', items: [{ value: 'collide', label: 'Collide' }, { value: 'explode', label: 'Explode' }, { value: 'impulse', label: 'Impulse' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.collide, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'cl2-scene'; box.id = 'cl2-scene';
    box.innerHTML = '<svg class="cl2-svg" xmlns="' + NS2 + '" role="img" aria-labelledby="cl2-t"><title id="cl2-t">Two gliders on an air track.</title><defs></defs><g class="cl2-bg"></g><g class="cl2-led"></g><g class="cl2-world"></g><g class="cl2-vel"></g><g class="cl2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.cl2-bg'), gLd = svg.querySelector('.cl2-led'), gW = svg.querySelector('.cl2-world'), gV = svg.querySelector('.cl2-vel'), gL = svg.querySelector('.cl2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    // quiet controls on the picture: bumpers, +/− mass, back to the start
    var seg = document.createElement('div'); seg.className = 'cl2-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Bumpers');
    seg.innerHTML = '<span class="cl2-seg-l" aria-hidden="true">Bumpers</span>' + BUMP.map(function(b){ return '<button type="button" class="cl2-segb" data-v="' + b.v + '">' + b.label + '</button>'; }).join('');
    layer.el.appendChild(seg);
    var massB = {};
    ['A', 'B'].forEach(function(c){ ['-', '+'].forEach(function(sg){ var b = document.createElement('button'); b.type = 'button'; b.className = 'cl2-mb'; b.setAttribute('data-c', c); b.setAttribute('data-s', sg); b.innerHTML = sg === '+' ? '+' : '−';
      b.setAttribute('aria-label', (sg === '+' ? 'Add a 0.25 kg block to glider ' : 'Take a 0.25 kg block off glider ') + c); layer.el.appendChild(b); massB[c + sg] = b; }); });
    var backB = document.createElement('button'); backB.type = 'button'; backB.className = 'cl2-back'; backB.textContent = 'Back to the start'; layer.el.appendChild(backB);
    var timeRow = document.createElement('div'); timeRow.className = 'cl2-time';
    var prog = kit ? K.progress({ label: 'Time in the run', min: 0, max: 1, step: 0.001, value: 0, big: true, valuetext: function(v){ if(!st) return 'the start of the run'; return 'at ' + S2(v * runOf().T) + ' seconds of ' + S2(runOf().T); },
      onStart: function(){ hideCue(true); stopWatch(); cause.take(null); }, onInput: function(v){ st.f = v; tourDid('time'); paint(); } }) : null;
    var watchB = document.createElement('button'); watchB.type = 'button'; watchB.className = 'tk2-btn cl2-watch'; watchB.textContent = 'Watch it';
    if(prog) timeRow.appendChild(prog.el);
    timeRow.appendChild(watchB);
    stage.appendChild(timeRow);
    var lines = document.createElement('div'); lines.className = 'cl2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm cl2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 120); }

    var DEF = { collide: { mA: 0.50, mB: 0.50, vA: 0.8, vB: 0, e: 0 }, explode: { mA: 0.50, mB: 1.00, x: 3.0 }, impulse: { mA: 0.50, u: 1.0, k: 200 } };
    var st = { tab: 'collide', mode: 'explore', f: 0, watch: null, collide: Object.assign({}, DEF.collide), explode: Object.assign({}, DEF.explode), impulse: Object.assign({}, DEF.impulse) };
    var G = null, W = 0, H = 0, built = '', raf = 0, H_ = {}, cue = null, tour = null, runC = null, runKey = '';
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function phone(){ return W < 520 || (window.innerWidth || 1000) < 600; }

    /* ---------------------------------------------------------------- the runs */
    function trackLen(){ return phone() ? 1.4 : 2.2; }
    function runOf(){
      var key = st.tab + JSON.stringify(st[st.tab]) + trackLen();
      if(key === runKey && runC) return runC;
      var Lt = trackLen(), r;
      if(st.tab === 'collide'){
        var c = st.collide;
        r = C.run({ m1: c.mA, m2: c.mB, v1: c.vA, v2: c.vB, e: c.e, k: KB, L: LCART, x1: Lt * 0.25, x2: Lt * 0.62, T: 8 });
      } else if(st.tab === 'explode'){
        var x = st.explode, E = 0.5 * KX * Math.pow(x.x / 100, 2);
        r = C.run({ mode: 'explode', m1: x.mA, m2: x.mB, E: E, k: KX, L: LCART, xc: Lt * 0.5, t0: 0.25, T: 8 });
      } else {
        var im = st.impulse, xw = Lt - 0.06;   // the end stop's face: a huge mass, its center so its bumper's face is at xw
        r = C.run({ m1: im.mA, m2: 1e7, v1: im.u, v2: 0, e: 1, k: im.k, L: LCART, x1: Lt * 0.3, x2: xw - LB + BM + LCART / 2, T: 8 });
      }
      // the run ends when a glider is about to leave the track, or 1.5 s after the last contact
      var lo = LCART / 2 + 0.01, hi = Lt - LCART / 2 - 0.01, Tend = isFinite(r.T1) && r.T1 > 0 ? r.T1 + 1.5 : 3, t;
      for(t = 0; t <= Tend; t += 0.005){ var q = r.at(t); if(q.x1 < lo || q.x1 > hi || (st.tab !== 'impulse' && (q.x2 < lo || q.x2 > hi))) break; }
      r.T = Math.max(0.3, Math.min(t, Tend));
      runC = r; runKey = key;
      return r;
    }
    /* what is printed: momenta to 0.001, the after pair adding up to the printed total */
    function ledger(){
      var r = runOf(), mA = r.m1, mB = st.tab === 'impulse' ? 0 : r.m2;
      var pA = r3(mA * r.v1i), pB = st.tab === 'impulse' ? 0 : r3(mB * r.v2i), tot = r3(pA + pB);
      var pA2 = r3(mA * r.v1f), pB2 = st.tab === 'impulse' ? 0 : r3(tot - pA2);
      if(st.tab === 'impulse') tot = pA;
      var Kb = r3(0.5 * mA * r.v1i * r.v1i + 0.5 * mB * r.v2i * r.v2i), Ka = r3(0.5 * mA * r.v1f * r.v1f + 0.5 * mB * r.v2f * r.v2f);
      return { pA: pA, pB: pB, tot: tot, pA2: pA2, pB2: pB2, tot2: st.tab === 'impulse' ? pA2 : r3(pA2 + pB2), Kb: Kb, Ka: Ka, lost: r3(Kb - Ka), hits: st.tab !== 'collide' || r.hits, r: r };
    }

    /* ---------------------------------------------------------------- geometry */
    function geo(){
      var g = { W: W, H: H, ph: phone() };
      g.top = g.ph ? 52 : 56;
      g.gy = H - (g.ph ? 26 : 34);        // bench top
      g.ty = g.gy - (g.ph ? 56 : 80);     // the track's top (gliders ride on it)
      g.x0 = g.ph ? 10 : 28; g.ppm = (W - 2 * g.x0) / trackLen();
      g.vs = g.ph ? 46 : 70;              // px per m/s for the velocity arrows
      g.ay = g.ty - (g.ph ? 92 : 118);    // the velocity arrows' row (above the gliders and their blocks)
      g.ledTop = g.top + 6;
      g.ledH = Math.max(80, g.ay - 30 - g.ledTop);
      return g;
    }
    function X(x){ return G.x0 + x * G.ppm; }

    /* ---------------------------------------------------------------- drawing */
    function defs(){
      return '<linearGradient id="cl2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cl2-w1"/><stop offset="1" class="cl2-w2"/></linearGradient>' +
        '<linearGradient id="cl2-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cl2-k1"/><stop offset="1" class="cl2-k2"/></linearGradient>' +
        '<linearGradient id="cl2-alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cl2-a1"/><stop offset=".5" class="cl2-a2"/><stop offset="1" class="cl2-a3"/></linearGradient>' +
        '<linearGradient id="cl2-gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cl2-ra1"/><stop offset="1" class="cl2-ra2"/></linearGradient>' +
        '<linearGradient id="cl2-gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cl2-rb1"/><stop offset="1" class="cl2-rb2"/></linearGradient>' +
        '<linearGradient id="cl2-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D67A"/><stop offset="1" stop-color="#B8892A"/></linearGradient>' +
        '<pattern id="cl2-fuzz" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#3B3F44"/><path d="M0 4L4 0" stroke="#6B7178" stroke-width="1"/></pattern>';
    }
    function build(){
      var g = G;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.querySelector('defs').innerHTML = defs();
      var bg = '<rect width="' + W + '" height="' + g.gy + '" fill="url(#cl2-wall)"/>' + window.LevlFx.art.lab(W, g.gy, { win: 0.06, shelf: 0.78 }) + '<rect y="' + g.gy + '" width="' + W + '" height="' + (H - g.gy) + '" fill="url(#cl2-bench)"/>' + window.LevlFx.art.grain(W, g.gy, H) + '<line class="cl2-edge" x1="0" x2="' + W + '" y1="' + (g.gy + 0.5) + '" y2="' + (g.gy + 0.5) + '"/>';
      // the air track: an aluminium beam on two feet, a row of air holes, end stops
      var x0 = X(0), x1 = X(trackLen()), th = g.ph ? 12 : 16;
      bg += '<rect class="cl2-foot" x="' + n(x0 + 20) + '" y="' + n(g.ty + th) + '" width="10" height="' + n(g.gy - g.ty - th) + '"/><rect class="cl2-foot" x="' + n(x1 - 30) + '" y="' + n(g.ty + th) + '" width="10" height="' + n(g.gy - g.ty - th) + '"/>';
      bg += '<rect x="' + n(x0) + '" y="' + n(g.ty) + '" width="' + n(x1 - x0) + '" height="' + th + '" rx="2" fill="url(#cl2-alu)"/>';
      for(var x = x0 + 8; x < x1 - 6; x += g.ph ? 9 : 11) bg += '<circle class="cl2-hole" cx="' + n(x) + '" cy="' + n(g.ty + th * 0.45) + '" r="1.2"/>';
      bg += '<rect class="cl2-stop" x="' + n(x0 - 6) + '" y="' + n(g.ty - 18) + '" width="8" height="' + (18 + th) + '" rx="2"/><rect class="cl2-stop" x="' + n(x1 - 2) + '" y="' + n(g.ty - 18) + '" width="8" height="' + (18 + th) + '" rx="2"/>';
      gBg.innerHTML = bg; gLd.innerHTML = ''; gW.innerHTML = ''; gV.innerHTML = ''; gL.innerHTML = '';
    }
    function arrow(x, y, dx, dy, cls, wd){
      var Ln = Math.hypot(dx, dy); if(Ln < 2) return '';
      var ux = dx / Ln, uy = dy / Ln, hd = Math.min(10, Ln * 0.5), bx = x + dx - ux * hd, by = y + dy - uy * hd;
      return '<g class="cl2-ar ' + cls + '" data-len="' + n(Ln) + '" data-dir="' + (dx >= 0 ? 1 : -1) + '"><line x1="' + n(x) + '" y1="' + n(y) + '" x2="' + n(bx) + '" y2="' + n(by) + '" stroke-width="' + (wd || 3.4) + '"/><polygon points="' + n(x + dx) + ',' + n(y + dy) + ' ' + n(bx - uy * hd * 0.6) + ',' + n(by + ux * hd * 0.6) + ' ' + n(bx + uy * hd * 0.6) + ',' + n(by - ux * hd * 0.6) + '"/></g>';
    }
    /* a glider: an aluminium body riding on the track, blocks on top, its bumper on the facing side (comp: squeeze, m) */
    function glider(xc, mass, cls, side, kind, comp){
      var g = G, ppm = g.ppm, lb = (LCART - 2 * BM) * ppm + BM * ppm * 0, hgt = g.ph ? 22 : 28, y = g.ty - hgt;
      var bodyL = (LCART - BM) * ppm, bx = xc * ppm + g.x0 - bodyL / 2 + (side > 0 ? -BM * ppm / 2 : BM * ppm / 2);
      // the body's center is shifted so body + bumper span LCART around xc
      var out = '<g class="cl2-glider ' + cls + '">';
      out += '<path d="M' + n(bx) + ' ' + n(g.ty) + 'L' + n(bx + 6) + ' ' + n(y) + 'H' + n(bx + bodyL - 6) + 'L' + n(bx + bodyL) + ' ' + n(g.ty) + 'Z" fill="url(#cl2-g' + (cls === 'is-a' ? 'A' : 'B') + ')" class="cl2-body"/>';
      out += '<rect class="cl2-sheen" x="' + n(bx + 8) + '" y="' + n(y + 3) + '" width="' + n(bodyL - 16) + '" height="3" rx="1.5"/>';
      // brass blocks: one per 0.25 kg above the glider's own 0.25 kg
      var nb = Math.round((mass - 0.25) / 0.25), bw = Math.min(bodyL * 0.6, g.ph ? 26 : 34), bh = g.ph ? 9 : 11;
      for(var i = 0; i < nb; i++) out += '<rect class="cl2-block" x="' + n(bx + bodyL / 2 - bw / 2) + '" y="' + n(y - (i + 1) * (bh + 1)) + '" width="' + n(bw) + '" height="' + bh + '" rx="2" fill="url(#cl2-brass)"/>';
      out += '<text class="cl2-id" x="' + n(bx + bodyL / 2) + '" y="' + n(y + hgt * 0.72) + '" text-anchor="middle">' + (cls === 'is-a' ? 'A' : 'B') + '</text>';
      // the bumper
      var bl = Math.max(2, (BM - (comp || 0) / 2) * ppm), fx = side > 0 ? bx + bodyL : bx - bl, by2 = y + hgt * 0.22, bhh = hgt * 0.56;
      if(kind === 'none') {}
      else if(kind === 'velcro') out += '<rect x="' + n(fx) + '" y="' + n(by2) + '" width="' + n(bl) + '" height="' + n(bhh) + '" fill="url(#cl2-fuzz)" rx="2"/>';
      else if(kind === 'rubber') out += '<rect class="cl2-rubber" x="' + n(fx) + '" y="' + n(by2) + '" width="' + n(bl) + '" height="' + n(bhh) + '" rx="' + n(Math.min(6, bl / 2)) + '"/>';
      else { var zz = 'M' + n(side > 0 ? fx : fx + bl) + ' ' + n(by2 + bhh / 2); for(var k = 1; k <= 6; k++) zz += 'L' + n((side > 0 ? fx : fx + bl) + side * bl * k / 6) + ' ' + n(by2 + (k % 2 ? 0 : bhh)); out += '<path class="cl2-coil" d="' + zz + '"/><rect class="cl2-plate" x="' + n(side > 0 ? fx + bl - 2 : fx) + '" y="' + n(by2 - 1) + '" width="3" height="' + n(bhh + 2) + '"/>'; }
      return out + '</g>';
    }
    function txt(x, y, s, cls, anchor){ return '<text class="cl2-l' + (cls ? ' ' + cls : '') + '" data-lab="1" x="' + n(x) + '" y="' + n(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
    function sub2(a, b){ return a + '<tspan class="cl2-sub" dy="3">' + b + '</tspan><tspan dy="-3"></tspan>'; }
    var meas = null, mcache = {};
    function measure(s2, cls){
      var key = (cls || '') + '|' + s2; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NS2, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'cl2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s2;
      var w2 = 0; try{ w2 = meas.getBBox().width; }catch(e){} if(!w2) w2 = s2.replace(/<[^>]+>/g, '').length * 7.4;
      mcache[key] = w2; return w2;
    }
    function labelsFit(list){
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q) return;
        var wd = measure(q.s, q.cls) + 4, ht = 17, x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        x = Math.max(4, Math.min(G.W - wd - 4, x));
        var tries = q.fixed ? [0] : [0, 15, -15, 30, -30], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){ var b = { x: x, y: q.y - 13 + tries[i], w: wd, h: ht }; if(b.y < 2 || b.y + ht > G.H - 2) continue;
          var hit = function(p){ return b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 4 && p.y < b.y + b.h + 4; };
          if(!placed.some(hit) && !(q.avoid || []).some(hit)) ok = b; }
        if(!ok) return;
        placed.push(ok); out += txt(ok.x + 2, ok.y + 13, q.s, q.cls);
      });
      return out;
    }
    function boxesOf(sel){
      var b = svg.getBoundingClientRect(), k = b.width / G.W, out = [];
      layer.el.querySelectorAll(sel).forEach(function(e){ if(e.hidden || e.closest('[hidden]')) return; var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 3, y: (r.top - b.top) / k - 3, w: r.width / k + 6, h: r.height / k + 6 }); });
      return out;
    }

    /* ---------------------------------------------------------------- paint */
    var drawn = {};
    function paint(){
      if(!G) return;
      var r = runOf();
      placeControls();
      paintLedger();
      if(st.tab === 'impulse') paintImpulse(r); else paintTrack(r);
      paintCause();
      if(prog) prog.name('t = ' + S2(st.f * r.T) + ' s of ' + S2(r.T) + ' s');
    }
    /* The momentum ledger: before and after, A then B tip to tail, the total under each row; or, on the Impulse tab,
       the force against time graph. */
    var ledKey = '';
    function paintLedger(){
      var g = G, L = ledger(), key = st.tab + JSON.stringify(st[st.tab]) + W + 'x' + H + (st.tab === 'impulse' ? '|' + st.f.toFixed(4) : '');
      if(key === ledKey) return; ledKey = key;
      if(st.tab === 'impulse'){ paintGraph(L); return; }
      var lw = g.ph ? 0 : 150, kw = g.ph ? 0 : 100, area = W - 2 * g.x0 - lw - kw - (g.ph ? 16 : 0), zx = g.x0 + (g.ph ? 8 : 0) + lw + area / 2;
      var need = Math.max(1.5, Math.abs(L.pA), Math.abs(L.pA + L.pB), Math.abs(L.tot), Math.abs(L.pA2), Math.abs(L.pA2 + L.pB2), Math.abs(L.tot2)), ps = (area / 2 - 8) / need;
      var rowH = Math.min(g.ph ? 50 : 54, g.ledH / 2), y1 = g.ledTop + rowH * (g.ph ? 0.62 : 0.5), y2 = y1 + rowH, out = '';
      out += '<rect class="cl2-card" x="' + n(g.x0) + '" y="' + n(g.ledTop - 6) + '" width="' + n(W - 2 * g.x0) + '" height="' + n(rowH * 2 + (g.ph ? 12 : 8)) + '" rx="10"/>';
      out += '<line class="cl2-zero" x1="' + n(zx) + '" x2="' + n(zx) + '" y1="' + n(g.ledTop - 2) + '" y2="' + n(y2 + rowH * 0.5) + '"/>';
      [[y1, L.pA, L.pB, L.tot, 'before', L.Kb], [y2, L.pA2, L.pB2, L.tot2, 'after', L.Ka]].forEach(function(row){
        var y = row[0] - 6;
        out += arrow(zx, y - 4, row[1] * ps, 0, 'is-pa', 5) + arrow(zx + row[1] * ps, y + 3, row[2] * ps, 0, 'is-pb', 5) + arrow(zx, y + 12, row[3] * ps, 0, 'is-ptot', 3);
      });
      gLd.innerHTML = out + '<g class="cl2-ledl"></g>';
      drawn.led = { zx: zx, ps: ps, y1: y1, y2: y2, rowH: rowH, L: L, lw: lw };
    }
    function ledLabels(av){
      var d = drawn.led, g = G; if(!d) return [];
      var L = d.L, out = [], tags = [];
      // the thin arrow is named on the picture: a small "total" tag at its tip, clear of every ledger arrow (review 2026-12-22)
      var bar = function(x0, len, y, hh){ return { x: Math.min(x0, x0 + len) - 2, y: y - hh, w: Math.abs(len) + 4, h: 2 * hh }; }, arrs = (av || []).slice();
      [[d.y1, L.pA, L.pB, L.tot], [d.y2, L.pA2, L.pB2, L.tot2]].forEach(function(row){ var y = row[0] - 6;
        arrs.push(bar(d.zx, row[1] * d.ps, y - 4, 5), bar(d.zx + row[1] * d.ps, row[2] * d.ps, y + 3, 5), bar(d.zx, row[3] * d.ps, y + 12, 4)); });
      [[d.y1, L.tot], [d.y2, L.tot2]].forEach(function(row){ var y = row[0] - 6 + 12, tip = d.zx + row[1] * d.ps, zero = Math.abs(row[1] * d.ps) < 2;
        tags.push({ s: zero ? 'total 0' : 'total', x: zero ? d.zx + 6 : tip + (row[1] > 0 ? 8 : -8), y: y + 5, anchor: zero || row[1] > 0 ? 'start' : 'end', cls: 'is-ptot is-tag', avoid: arrs }); });
      [[d.y1, L.pA, L.pB, L.tot, 'before', L.Kb], [d.y2, L.pA2, L.pB2, L.tot2, 'after', L.Ka]].forEach(function(row, i){
        if(g.ph){
          out.push({ s: row[4], x: g.x0 + 8, y: row[0] - 17, cls: 'is-row', fixed: true });
          out.push({ s: 'p ' + sgn3(row[3]), x: g.x0 + 64, y: row[0] - 17, cls: 'is-ptot', fixed: true });
          out.push({ s: 'K ' + P3(row[5]) + ' J', x: W - g.x0 - 8, y: row[0] - 17, anchor: 'end', cls: 'is-k', fixed: true });
          return;
        }
        out.push({ s: row[4], x: g.x0 + 8, y: row[0] - 10, cls: 'is-row', fixed: true });
        out.push({ s: 'p ' + sgn3(row[3]) + ' kg·m/s', x: g.x0 + 8, y: row[0] + 14, cls: 'is-ptot', fixed: true });
        out.push({ s: 'K ' + P3(row[5]) + ' J', x: W - g.x0 - 8, y: row[0] + 2, anchor: 'end', cls: 'is-k', fixed: true });
      });
      return out.concat(tags);
    }
    function paintTrack(r){
      var g = G, t = st.f * r.T, q = r.at(t), c = st[st.tab], kind = st.tab === 'explode' ? 'spring' : BUMP.filter(function(b){ return b.v === st.collide.e; })[0].k;
      var out = '';
      // the center of mass: a small marker on the track
      out += '<path class="cl2-cm" d="M' + n(X(q.xcm)) + ' ' + n(g.ty + (g.ph ? 14 : 18)) + 'l-6 9h12z"/>';
      out += glider(q.x1, r.m1, 'is-a', 1, kind, q.comp) + glider(q.x2, r.m2, 'is-b', -1, kind, q.comp);
      if(st.tab === 'explode' && t < r.T0){ var mx = (X(q.x1) + X(q.x2)) / 2; out += '<path class="cl2-pin" d="M' + n(mx) + ' ' + n(g.ty - (g.ph ? 32 : 40)) + 'v' + (g.ph ? 24 : 30) + '"/><circle class="cl2-pinh" cx="' + n(mx) + '" cy="' + n(g.ty - (g.ph ? 33 : 41)) + '" r="4"/>'; }
      gW.innerHTML = out;
      // the velocity arrows over the gliders, to one scale
      var va = arrow(X(q.x1), g.ay, q.v1 * g.vs, 0, 'is-va', 3.4) + arrow(X(q.x2), g.ay, q.v2 * g.vs, 0, 'is-vb', 3.4);
      gV.innerHTML = va;
      drawn.t = t; drawn.q = q; drawn.r = r;
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .cl2-seg, .cl2-mb, .cl2-back, .tk2-cue');
      var labs = ledLabels(av);
      var at0 = st.f < 1e-6;
      labs.push(
        { s: 'v ' + S2(q.v1) + ' m/s', x: X(q.x1) + (q.v1 >= 0 ? -6 : 6), y: g.ay - 12, anchor: q.v1 >= 0 ? 'end' : 'start', cls: 'is-va', avoid: av },
        { s: 'v ' + S2(q.v2) + ' m/s', x: X(q.x2) + (q.v2 > 0 ? -6 : 6), y: g.ay - 12, anchor: q.v2 > 0 ? 'end' : 'start', cls: 'is-vb', avoid: av },
        { s: S2(r.m1) + ' kg', x: X(q.x1), y: g.ty + (g.ph ? 30 : 38), anchor: 'middle', cls: 'is-m', avoid: av },
        { s: S2(r.m2) + ' kg', x: X(q.x2), y: g.ty + (g.ph ? 30 : 38), anchor: 'middle', cls: 'is-m', avoid: av },
        !g.ph || at0 ? { s: 'center of mass', x: X(q.xcm), y: g.ty + (g.ph ? 44 : 52) + 6, anchor: 'middle', cls: 'is-cm', avoid: av } : null
      );
      gL.innerHTML = labelsFit(labs);
      var L = ledger();
      title.textContent = (st.tab === 'collide' ? 'Glider A, ' + S2(r.m1) + ' kilograms at ' + S2(r.v1i) + ' meters per second, runs into glider B, ' + S2(r.m2) + ' kilograms at ' + S2(r.v2i) + ' meters per second, with ' + BUMP.filter(function(b){ return b.v === st.collide.e; })[0].label.toLowerCase() + ' bumpers. '
        : 'Gliders A, ' + S2(r.m1) + ' kilograms, and B, ' + S2(r.m2) + ' kilograms, start at rest with a spring squeezed ' + M.fixed(st.explode.x, 1) + ' centimeters between them. ') +
        'Total momentum ' + P3(L.tot) + ' before and ' + P3(L.tot2) + ' after; kinetic energy ' + P3(L.Kb) + ' joules before and ' + P3(L.Ka) + ' after.';
    }
    /* Impulse: the glider and the end stop on the track; the force against time graph above, drawn up to now */
    function gx(L){ var g = G; return { l: g.x0 + (g.ph ? 34 : 44), r: W - g.x0 - 12, t: g.ledTop + 6, b: g.ay - 46 }; }
    /* the graph's axes: fixed while the stiffness changes (so a stiffer bumper is seen as narrower and taller), set by the
       glider's mass and speed so the softest and the stiffest pulses both fit */
    var NICE = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 2, 2.5, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100];
    function niceUp(x){ for(var i = 0; i < NICE.length; i++) if(x <= NICE[i] + 1e-9) return NICE[i]; return Math.ceil(x / 20) * 20; }
    function axes(){ var im = st.impulse; return { T: niceUp(Math.PI * Math.sqrt(im.mA / KS[0]) * 1.08), F: niceUp(im.u * Math.sqrt(im.mA * KS[KS.length - 1]) * 1.05) }; }
    function paintGraph(L){
      var g = G, a = gx(), r = L.r, out = '', pw = a.r - a.l, ph = a.b - a.t, ax = axes(), TMAX = ax.T, FMAX = ax.F;
      var tst = TMAX <= 0.3 ? 0.05 : 0.1, fst = FMAX <= 30 ? 5 : FMAX <= 60 ? 10 : 20;
      var Xt = function(s){ return a.l + s / TMAX * pw; }, Yf = function(f){ return a.b - f / FMAX * ph; };
      out = '<rect class="cl2-card" x="' + n(g.x0) + '" y="' + n(a.t - 8) + '" width="' + n(W - 2 * g.x0) + '" height="' + n(ph + 28) + '" rx="10"/>' + out;
      var ticks = [];
      for(var s = 0; s <= TMAX + 1e-9; s += tst){ out += '<line class="cl2-grid" x1="' + n(Xt(s)) + '" x2="' + n(Xt(s)) + '" y1="' + n(a.t) + '" y2="' + n(a.b) + '"/>'; if(s > 1e-9 && s < TMAX - 1e-9) ticks.push('<text class="cl2-tk" x="' + n(Xt(s)) + '" y="' + n(a.b + 14) + '" text-anchor="middle">' + M.fmt(s, 2) + '</text>'); }
      for(var f = 0; f <= FMAX + 1e-9; f += fst){ out += '<line class="cl2-grid" x1="' + n(a.l) + '" x2="' + n(a.r) + '" y1="' + n(Yf(f)) + '" y2="' + n(Yf(f)) + '"/>'; ticks.push('<text class="cl2-tk" x="' + n(a.l - 6) + '" y="' + n(Yf(f) + 4) + '" text-anchor="end">' + f + '</text>'); }
      out += ticks.join('');
      out += '<line class="cl2-axis" x1="' + n(a.l) + '" x2="' + n(a.r) + '" y1="' + n(a.b) + '" y2="' + n(a.b) + '"/><line class="cl2-axis" x1="' + n(a.l) + '" x2="' + n(a.l) + '" y1="' + n(a.t) + '" y2="' + n(a.b) + '"/>';
      // the pulse up to the time shown (the whole pulse at the start and the end of the run)
      var t = st.f * r.T, upto = st.f < 1e-6 ? r.Tc : clamp(t - r.T0, 0, r.Tc), pts = [n(Xt(0)) + ',' + n(a.b)];
      for(var k = 0; k <= 80; k++){ var sk = upto * k / 80; pts.push(n(Xt(sk)) + ',' + n(Yf(r.pulse(sk)))); }
      pts.push(n(Xt(upto)) + ',' + n(a.b));
      if(upto > 0) out += '<polygon class="cl2-area" points="' + pts.join(' ') + '"/><polyline class="cl2-curve" points="' + pts.slice(1, -1).join(' ') + '"/>';
      gLd.innerHTML = out + '<g class="cl2-ledl"></g>';
      drawn.graph = { a: a, Xt: Xt, Yf: Yf, upto: upto, T: TMAX, F: FMAX };
    }
    function paintImpulse(r){
      var g = G, t = st.f * r.T, q = r.at(t), out = '';
      // the end stop with its bumper (a coil whose wire is thicker when stiffer)
      var xw = X(trackLen() - 0.06), comp = q.comp, bl = Math.max(3, (LB - comp) * g.ppm), hgt = g.ph ? 22 : 28, y = g.ty - hgt;
      out += '<rect class="cl2-wallb" x="' + n(xw) + '" y="' + n(y - 30) + '" width="' + n(X(trackLen()) - xw + 6) + '" height="' + n(hgt + 30) + '" rx="3"/>';
      var zz = 'M' + n(xw) + ' ' + n(y + hgt / 2), nturn = 14;
      for(var k = 1; k <= nturn; k++) zz += 'L' + n(xw - bl * k / nturn) + ' ' + n(y + (k % 2 ? hgt * 0.2 : hgt * 0.8));
      out += '<path class="cl2-coil is-k" style="stroke-width:' + n(1.2 + 3.2 * Math.log(st.impulse.k / 50) / Math.log(40)) + 'px" d="' + zz + '"/><rect class="cl2-plate" x="' + n(xw - bl - 3) + '" y="' + n(y + 2) + '" width="3" height="' + n(hgt - 4) + '"/>';
      var kt = kTrack();
      out += '<line class="cl2-groove" x1="' + n(kt[0]) + '" x2="' + n(kt[1]) + '" y1="' + n(kt[2]) + '" y2="' + n(kt[2]) + '"/>';
      KS.forEach(function(kk, i){ var xx = kt[0] + (kt[1] - kt[0]) * i / (KS.length - 1); out += '<circle class="cl2-notch" cx="' + n(xx) + '" cy="' + n(kt[2]) + '" r="2.5"/>'; });
      out += glider(q.x1, r.m1, 'is-a', 1, 'none', 0);
      gW.innerHTML = out;
      gV.innerHTML = arrow(X(q.x1), g.ay, q.v1 * g.vs, 0, 'is-va', 3.4);
      drawn.t = t; drawn.q = q; drawn.r = r;
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .cl2-mb, .cl2-back, .tk2-cue'), d = drawn.graph, L = ledger();
      var J = r3(L.pA - L.pA2), peak = r.Fmax, dt = r.Tc;
      gL.innerHTML = labelsFit([
        { s: 'force on the glider, to the left (N)', x: d.a.l + 6, y: d.a.t + 12, cls: 'is-ax', fixed: true },
        { s: 'time (s)', x: d.a.r - 2, y: d.a.b + 16, anchor: 'end', cls: 'is-ax', fixed: true },
        { s: 'area ' + P3(J) + ' N·s', x: d.Xt(dt / 2), y: Math.max(d.a.t + 34, d.Yf(peak) - 8), anchor: d.Xt(dt / 2) < d.a.l + 60 ? 'start' : 'middle', cls: 'is-area', avoid: av },
        { s: 'peak ' + M.fixed(peak, 1) + ' N', x: d.Xt(dt / 2) + 12, y: d.Yf(peak) + 18, cls: 'is-peak', avoid: av },
        { s: 'v ' + S2(q.v1) + ' m/s', x: X(q.x1) + (q.v1 >= 0 ? -6 : 6), y: g.ay - 12, anchor: q.v1 >= 0 ? 'end' : 'start', cls: 'is-va', avoid: av },
        { s: S2(r.m1) + ' kg', x: X(q.x1), y: g.ty + (g.ph ? 30 : 38), anchor: 'middle', cls: 'is-m', avoid: av },
        // the end words stay at the ends of the groove (below it, clear of the knob) and the value is its own label
        { s: 'softer', x: kt[0] - 6, y: kt[2] + 35, anchor: 'start', cls: 'is-kk', fixed: true },
        { s: 'stiffer', x: kt[1] + 6, y: kt[2] + 35, anchor: 'end', cls: 'is-kk', fixed: true },
        { s: 'k ' + st.impulse.k + ' N/m', x: (kt[0] + kt[1]) / 2, y: kt[2] - 16, anchor: 'middle', cls: 'is-kk', avoid: av }
      ]);
      title.textContent = 'Glider A, ' + S2(r.m1) + ' kilograms at ' + S2(r.v1i) + ' meters per second, bounces off a spring bumper of stiffness ' + st.impulse.k + ' newtons per meter. Contact lasts ' + M.fixed(dt, 3) + ' seconds with a peak force of ' + M.fixed(peak, 1) + ' newtons; the area under the force against time graph is ' + P3(J) + ' newton seconds, the change in momentum.';
    }

    /* ---------------------------------------------------------------- the controls on the picture */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle').forEach(function(e){ e.remove(); }); H_ = {}; }
    function rewind(){ if(st.f > 0){ stopWatch(); st.f = 0; if(prog) prog.value(0); } }
    function changed(){ runKey = ''; ledKey = ''; st.f = 0; if(prog) prog.value(0); paint(); }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var g = G;
      if(st.tab === 'collide'){
        ['A', 'B'].forEach(function(c){
          var key = c === 'A' ? 'vA' : 'vB', xs = c === 'A' ? 0.25 : 0.62;
          H_[key] = K.handle(layer, { key: c === 'A' ? 'apphys-cl-va' : null, chip: false, label: 'Glider ' + c + '’s velocity: drag the arrow’s tip left or right', value: st.collide[key], min: -1.5, max: 1.5, step: 0.1,
            at: function(v){ var x = X(trackLen() * xs), L0 = v * G.vs, sg = v > 0 || (v === 0 && c === 'A') ? 1 : -1; return [x + L0 + sg * 18, G.ay]; },
            pick: function(x){ var x0 = X(trackLen() * xs), d = x - x0; d = Math.abs(d) <= 18 ? 0 : d - (d > 0 ? 18 : -18); return clamp(Math.round(d / G.vs * 10) / 10, -1.5, 1.5); }, dir: function(){ return 0; },
            keys: function(v, k, shift){ var d = shift ? 0.5 : 0.1; if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(Math.round((v + d) * 10) / 10, -1.5, 1.5); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(Math.round((v - d) * 10) / 10, -1.5, 1.5); return undefined; },
            valuetext: function(v){ return 'glider ' + c + ' ' + (v === 0 ? 'at rest' : 'moving ' + (v > 0 ? 'right' : 'left') + ' at ' + S2(Math.abs(v)) + ' meters per second'); },
            onStart: function(){ hideCue(true); tourDid('arrow'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.collide[key] = Math.round(v * 10) / 10; changed(); }, onEnd: function(){ say(cause.text()); } });
        });
      } else if(st.tab === 'explode'){
        H_.x = K.handle(layer, { key: 'apphys-cl-squeeze', chip: false, label: 'Squeeze the spring between the gliders: drag left to push glider B in and squeeze it more', value: st.explode.x, min: 0.5, max: 4.0, step: 0.5,
          at: function(v){ var a = sqTrack(); return [a[0] - (v - 0.5) / 3.5 * a[1], a[2]]; },
          pick: function(x){ var a = sqTrack(); return clamp(Math.round((a[0] - x) / a[1] * 3.5 * 2) / 2 + 0.5, 0.5, 4); }, dir: function(){ return 180; },
          keys: function(v, k){ if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.min(4, v + 0.5); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.max(0.5, v - 0.5); return undefined; },
          valuetext: function(v){ var E = 0.5 * KX * Math.pow(v / 100, 2); return 'spring squeezed ' + M.fixed(v, 1) + ' centimeters, storing ' + P3(E) + ' joules'; }, tag: function(v){ return M.fixed(v, 1) + ' cm'; }, tagSide: function(){ return 'up'; },
          onStart: function(){ hideCue(true); tourDid('squeeze'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.explode.x = v; changed(); }, onEnd: function(){ say(cause.text()); } });
      } else {
        H_.k = K.handle(layer, { key: 'apphys-cl-k', chip: false, label: 'Bumper stiffness: drag right for a stiffer bumper, left for a softer one', value: kIndex(st.impulse.k), min: 0, max: KS.length - 1, step: 1,
          at: function(v){ var a = kTrack(); return [a[0] + (a[1] - a[0]) * v / (KS.length - 1), a[2]]; },
          pick: function(x){ var a = kTrack(); return clamp(Math.round((x - a[0]) / (a[1] - a[0]) * (KS.length - 1)), 0, KS.length - 1); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'bumper stiffness ' + KS[v] + ' newtons per meter'; }, 
          onStart: function(){ hideCue(true); tourDid('stiff'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.impulse.k = KS[v]; changed(); }, onEnd: function(){ say(cause.text()); } });
        H_.u = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Glider A’s speed: drag the arrow’s tip', value: st.impulse.u, min: 0.4, max: 1.4, step: 0.2,
          at: function(v){ return [X(trackLen() * 0.3) + v * G.vs + 16, G.ay]; }, pick: function(x){ return clamp(Math.round((x - X(trackLen() * 0.3) - 16) / G.vs * 5) / 5, 0.4, 1.4); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'glider A at ' + S2(v) + ' meters per second'; },
          onStart: function(){ hideCue(true); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.impulse.u = Math.round(v * 5) / 5; changed(); } });
      }
      placeControls();
    }
    /* the squeeze knob's track: from just right of glider B (0.5 cm) leftwards (4 cm); [x at 0.5 cm, length, y] */
    function sqTrack(){ var g = G, xR = X(trackLen() * 0.5) + (LCART + 0.02) * g.ppm, span = g.ph ? 80 : 120; return [xR + span, span, g.ty - (g.ph ? 11 : 14)]; }
    var KS = [50, 100, 200, 400, 800, 1600];
    function kIndex(k){ var i = KS.indexOf(k); return i < 0 ? 2 : i; }
    function kTrack(){ var g = G, xw = X(trackLen() - 0.06); return [Math.max(g.x0 + 30, xw - (g.ph ? 150 : 230)), xw - 24, g.ty - (g.ph ? 22 : 28) - 40]; }
    function placeControls(){
      if(!kit || !G) return;
      var at0 = st.f < 1e-6, g = G;
      Object.keys(H_).forEach(function(k){ var h2 = H_[k]; h2.el.hidden = !at0; if(!h2.el.hidden && h2.place) h2.place(); });
      backB.hidden = at0;
      if(!at0 && cue && cue.active()) cue.hide(false);
      var k = layer.scale();
      backB.style.left = (g.x0 + 4) * k + 'px'; backB.style.top = (g.ay + 14) * k + 'px';
      seg.hidden = st.tab !== 'collide';
      seg.style.right = (g.x0 + 4) * k + 'px'; seg.style.top = (g.ph ? 6 : 8) + 'px';
      seg.querySelectorAll('.cl2-segb').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === st.collide.e)); });
      // the +/− blocks beside each glider's mass, at the start only
      var r = runOf(), q = r.at(0), sh = at0 && st.tab !== 'impulse' || (at0 && st.tab === 'impulse');
      ['A', 'B'].forEach(function(c){
        var x = c === 'A' ? q.x1 : q.x2, m = c === 'A' ? r.m1 : r.m2, show = sh && !(c === 'B' && st.tab === 'impulse');
        ['-', '+'].forEach(function(sgn){ var b = massB[c + sgn]; b.hidden = !show; if(!show) return;
          b.disabled = sgn === '+' ? m >= 0.999 : m <= 0.251;
          b.style.left = (X(x) + (sgn === '+' ? 1 : -1) * (g.ph ? 52 : 52)) * k + 'px'; b.style.top = (g.ty + (g.ph ? 30 : 38) - 4) * k + 'px'; });
      });
    }
    seg.addEventListener('click', function(e){ var b = e.target.closest('.cl2-segb'); if(!b) return; hideCue(true); tourDid('bump'); stopWatch(); cause.take(null); rewind(); st.collide.e = +b.getAttribute('data-v'); fadeBox(); changed(); });
    Object.keys(massB).forEach(function(k){ massB[k].addEventListener('click', function(){
      hideCue(true); tourDid('mass'); stopWatch(); cause.take(null); rewind();
      var c = k[0], o = st[st.tab], key = c === 'A' ? 'mA' : 'mB'; o[key] = clamp(Math.round((o[key] + (k[1] === '+' ? 0.25 : -0.25)) * 100) / 100, 0.25, 1.0);
      changed(); say('Glider ' + c + ' now ' + S2(o[key]) + ' kilograms. ' + cause.text());
    }); });
    backB.addEventListener('click', function(){ hideCue(true); stopWatch(); cause.take(null); st.f = 0; if(prog) prog.value(0); ledKey = ''; paint(); var h2 = H_[Object.keys(H_)[0]]; if(h2 && h2.knob) try{ h2.knob.focus({ preventScroll: true }); }catch(e){} });

    /* ---------------------------------------------------------------- Watch it: real time, slow motion while the bumpers touch */
    function rateAt(t){ var r = runOf(); if(!isFinite(r.T0)) return 1; var a = r.T0 - 0.06, b = r.T0 + r.Tc + 0.06; return t > a && t < b ? (st.tab === 'impulse' ? 0.12 : 0.1) : 1; }
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    var tPrev = 0;
    function loop(){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]')) return;
      if(!st.watch) return;
      var r = runOf(), tn = now(), dt = Math.min(0.05, (tn - tPrev) / 1000); tPrev = tn;
      var t = st.f * r.T, sub = 8, h = dt / sub;
      for(var i = 0; i < sub; i++) t += h * rateAt(t);
      if(t >= r.T){ st.f = 1; st.watch = null; ledKey = ''; paint(); watchEnded(); if(prog) prog.value(1); return; }
      st.f = t / r.T; if(prog) prog.value(st.f);
      if(st.tab === 'impulse') ledKey = '';
      paint();
      raf = requestAnimationFrame(loop);
    }
    function startWatch(){
      hideCue(true); cause.take(null); tourDid('watch');
      if(red()){ st.f = 1; if(prog) prog.value(1); fadeBox(); ledKey = ''; paint(); watchEnded(); return; }
      st.watch = { on: true }; st.f = 0; tPrev = now(); if(prog) prog.value(0); watchB.textContent = 'Watching…'; watchB.disabled = true;
      var rb = box.getBoundingClientRect(); if(rb.top < 0 || rb.bottom > (window.innerHeight || 800)) try{ box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){}
      ledKey = ''; paint(); kick();
    }
    function stopWatch(){ if(st.watch) st.watch = null; watchB.textContent = 'Watch it'; watchB.disabled = false; }
    function watchEnded(){
      watchB.textContent = 'Watch it'; watchB.disabled = false;
      var L = ledger(), tk;
      if(st.tab === 'collide') tk = !L.hits ? 'They never meet: B moves away as fast as A or faster.' : st.collide.e === 1 ? 'Momentum is kept, and with spring bumpers kinetic energy is kept too.' : 'Momentum is kept; ' + P3(L.lost) + ' J of kinetic energy became thermal energy (and sound) in the ' + (st.collide.e === 0 ? 'Velcro' : 'rubber') + '.';
      else if(st.tab === 'explode') tk = C.explodeTake(st.explode.mA, st.explode.mB);
      else tk = 'A stiffer bumper: a shorter, harder push, but the same area, so the same change in momentum.';
      if(kit) cause.take(tk); say(tk);
    }
    watchB.addEventListener('click', startWatch);
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); stopWatch(); cause.take(null); st[st.tab] = Object.assign({}, DEF[st.tab]); st.f = 0; if(prog) prog.value(0); fadeBox(); built = ''; runKey = ''; ledKey = ''; layout(); });

    /* ---------------------------------------------------------------- the cause line */
    var causeQ = '';
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var L = ledger(), parts, pre = '', nm = (window.innerWidth || 1000) < 640, r = L.r;
      if(st.tab === 'collide'){
        var b = BUMP.filter(function(x){ return x.v === st.collide.e; })[0];
        if(!L.hits) parts = [{ t: 'p ' + P3(L.tot) + ' kg·m/s', role: 'tot' }, { t: 'they never meet', role: 'res' }];
        else {
          parts = [{ t: 'p before ' + P3(L.tot), role: 'tot' }, { t: b.word, role: 'ink' }, { t: 'p after ' + P3(L.tot2) + (nm ? '' : ' kg·m/s'), role: 'tot' }, { t: L.lost > 0.0005 ? 'K lost ' + P3(L.lost) + ' J' : 'K kept', role: 'k' }];
          if(!nm && st.collide.e === 0) parts[2].t = 'both ' + S2(r.v1f) + ' m/s, p after ' + P3(L.tot2);
        }
      } else if(st.tab === 'explode'){
        var E = r3(0.5 * KX * Math.pow(st.explode.x / 100, 2));
        parts = [{ t: 'p before 0', role: 'tot' }, { t: 'A ' + P3(L.pA2) + (nm ? '' : ' kg·m/s'), role: 'pa' }, { t: 'B ' + sgn3(L.pB2), role: 'pb', join: '+' }, { t: (nm ? 'K ' : 'spring ' + P3(E) + ' J → K ') + P3(L.Ka) + ' J', role: 'k' }];
        parts[2].t = 'B ' + sgn3(L.pB2) + ' = 0';
      } else {
        var J = r3(L.pA - L.pA2);
        parts = [{ t: (nm ? '' : 'contact ') + M.fixed(r.Tc, 3) + ' s, peak ' + M.fixed(r.Fmax, 1) + ' N', role: 'ink' }, { t: (nm ? 'J ' : 'area: impulse ') + P3(J) + ' N·s left', role: 'area' }, { t: 'p ' + sgn3(L.pA) + ' → ' + P3(L.pA2) + (nm ? '' : ' kg·m/s'), role: 'tot' }];
      }
      var q = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts, pre);
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec cl2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How this picture is drawn</h3><ul class="cl2-list">' +
      '<li>The gliders ride on air, so no friction: during a collision the only forces on each glider come from the other one, the net external force on the two is zero, and their total momentum p = m<sub>A</sub>v<sub>A</sub> + m<sub>B</sub>v<sub>B</sub> (right is +) is the same before and after.</li>' +
      '<li>The ledger at the top: each glider’s momentum as an arrow, A then B tip to tail, so where B’s arrow ends is the total; the thin arrow under each row is the total. Momentum to 0.001 kg·m/s; the after row is rounded so its two parts add up to the total shown.</li>' +
      '<li>Bumpers: Velcro sticks (the gliders move off together, the most kinetic energy lost), rubber gives back part of the push (coefficient of restitution 0.5), springs give it all back (an elastic collision: K is kept too). The lost kinetic energy warms the bumpers and makes sound.</li>' +
      '<li>Each glider is 0.25 kg; each brass block adds 0.25 kg. The center of mass (the small marker on the track) moves at a steady speed through every collision and stays put in an explosion.</li>' +
      '<li>Watch it plays the run in real time, slowed 10 times while the bumpers touch (the contact lasts a few hundredths of a second).</li>' +
      '<li>Impulse: the force of the bumper on the glider (it pushes to the left) against time. The area under it is the size of the impulse, J = F<sub>avg</sub>Δt, and the impulse equals the change in momentum Δp = m(v<sub>after</sub> − v<sub>before</sub>); here the glider bounces straight back at the same speed, so J = 2mv, to the left. A stiffer spring pushes harder for a shorter time: the same area.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">A velocity arrow’s tip: left and right by 0.1 m/s (Shift: 0.5). The spring: up and down. Stiffness: left and right. The time bar: the arrow keys move through the run.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="cl2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      var SIDE = { collide: ['above', 'above'], explode: ['above', 'above'], impulse: ['below', 'below'] }, cueAt = function(k, side){ return function(){
          var h2 = H_[k === 'collide' ? 'vA' : k === 'explode' ? 'x' : 'k']; if(!h2 || !G || h2.el.hidden) return [0, 0];
          var r = h2.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / G.W;
          if(side === 'below') return [(r.left + r.width / 2 - b.left) / s, (r.bottom - b.top) / s + 4];
          return [(r.left + r.width / 2 - b.left) / s, (r.top - b.top) / s - 4];
        }; };
      ['collide', 'explode', 'impulse'].forEach(function(k){
        var dk = K.cue(layer, { key: 'apphys-cl-' + k, text: CUE[k], side: SIDE[k][0], at: cueAt(k, SIDE[k][0]) }),
          ph = SIDE[k][1] === SIDE[k][0] ? dk : K.cue(layer, { key: 'apphys-cl-' + k, text: CUE[k], side: SIDE[k][1], at: cueAt(k, SIDE[k][1]) });
        cues[k] = { show: function(){ return (phone() ? ph : dk).show(); }, hide: function(u){ if(dk.active()) dk.hide(u); if(ph.active()) ph.hide(u); }, place: function(){ (dk.active() ? dk : ph).place(); }, active: function(){ return dk.active() || ph.active(); } };
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel) || stage.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.collide = K.tour({ key: 'apphys-cl-collide', label: 'Show me how', steps: [
        { id: 'arrow', text: 'Drag an arrow’s tip to set a glider’s velocity. The ledger shows the momentum before and after at once.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } },
        { id: 'bump', text: 'Change the bumpers: the total after never changes; the kinetic energy K does.', target: function(){ return seg.getBoundingClientRect(); } },
        { id: 'watch', text: 'Watch it: the crash in real time, slowed while the bumpers touch.', target: function(){ return watchB.getBoundingClientRect(); } }] });
      tours.explode = K.tour({ key: 'apphys-cl-explode', label: 'Show me how', steps: [
        { id: 'squeeze', text: 'Squeeze the spring more: both gliders leave faster, always with equal and opposite momenta.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } },
        { id: 'mass', text: 'Add blocks to one glider: it leaves slower, with the same size of momentum.', target: function(){ return kr('.cl2-mb:not([hidden])'); } }] });
      tours.impulse = K.tour({ key: 'apphys-cl-impulse', label: 'Show me how', steps: [
        { id: 'stiff', text: 'Drag to make the bumper stiffer: the push gets shorter and taller.', target: function(){ return kr('.tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob'); } },
        { id: 'watch', text: 'Watch it: the graph draws while the glider touches the bumper. Its area is always the same.', target: function(){ return watchB.getBoundingClientRect(); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - timeRow.getBoundingClientRect().height - 34;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      // never rebuild under a finger: a drag that changes the cause line's height waits until the drag ends
      if(Object.keys(H_).some(function(k){ return H_[k] && H_[k].dragging && H_[k].dragging(); })){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(clamp(availH(), ph ? 380 : 400, ph ? 520 : 600)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(400, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G = geo(); mcache = {}; runKey = ''; ledKey = '';
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
    }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopWatch(); cause.take(null);
      st.tab = v; st.f = 0; if(prog) prog.value(0); built = ''; causeQ = ''; runKey = ''; ledKey = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(PURPOSE[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      fadeBox(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'collision-lab', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopWatch(); if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__cl = { st: st, geo: function(){ return G; }, run: runOf, ledger: ledger, drawn: function(){ return drawn; }, layout: layout,
      set: function(o){ Object.assign(st[st.tab], o); st.f = 0; if(prog) prog.value(0); runKey = ''; ledKey = ''; makeControls(); paint(); }, time: function(f){ st.f = f; if(prog) prog.value(f); ledKey = ''; paint(); } };
    stage.setAttribute('data-tab', 'collide');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* A cart: a body with a mass label, two wheels, a bumper on the facing
     side (spring coil, Velcro pad or a loaded plunger). */
  function cart(cx, y, w, mass, cls, side, bumper, comp, label){
    var h = 34 + Math.min(16, mass * 6), x = cx - w / 2, top = y - 16 - h;
    var out = '<g class="cl-cart ' + cls + '"><rect class="cl-body" x="' + n(x) + '" y="' + n(top) + '" width="' + n(w) + '" height="' + n(h) + '" rx="6"/>' +
      '<rect class="cl-stripe" x="' + n(x + 6) + '" y="' + n(top + 6) + '" width="' + n(w - 12) + '" height="5" rx="2"/>' +
      '<text class="cl-name" x="' + n(cx) + '" y="' + n(top + h * 0.5 + 6) + '" text-anchor="middle">' + label + '</text>' +
      '<text class="cl-mass" x="' + n(cx) + '" y="' + n(top - 6) + '" text-anchor="middle">' + M.fmt(mass, 2) + ' kg</text>' +
      '<circle class="cl-wheel" cx="' + n(x + w * 0.22) + '" cy="' + n(y - 8) + '" r="8"/><circle class="cl-hub" cx="' + n(x + w * 0.22) + '" cy="' + n(y - 8) + '" r="2.5"/>' +
      '<circle class="cl-wheel" cx="' + n(x + w * 0.78) + '" cy="' + n(y - 8) + '" r="8"/><circle class="cl-hub" cx="' + n(x + w * 0.78) + '" cy="' + n(y - 8) + '" r="2.5"/>';
    if(side){
      var bx = side > 0 ? x + w : x, by = top + h / 2, len = Math.max(4, 16 - comp);
      if(bumper === 'velcro') out += '<rect class="cl-velcro" x="' + n(side > 0 ? bx : bx - 7) + '" y="' + n(by - 13) + '" width="7" height="26" rx="2"/>';
      else {
        var d = 'M' + n(bx) + ' ' + n(by), st = len / 5;
        for(var i = 0; i < 5; i++) d += ' L' + n(bx + side * st * (i + 0.5)) + ' ' + n(by + (i % 2 ? 6 : -6));
        d += ' L' + n(bx + side * len) + ' ' + n(by);
        out += '<path class="cl-coil" d="' + d + '"/><rect class="cl-plate" x="' + n(bx + side * len - (side > 0 ? 0 : 3)) + '" y="' + n(by - 11) + '" width="3" height="22"/>';
      }
    }
    return out + '</g>';
  }

  /* ============================================================ explore */
  /* ============================================================== quiz */
  var TYPES = [
    { value: 'sticky', label: 'Sticky collision' }, { value: 'onefinal', label: 'Find a final velocity' }, { value: 'explode', label: 'Explosion' },
    { value: 'ke', label: 'Is KE conserved?' }, { value: 'impulse', label: 'Impulse from a graph' }, { value: 'cm', label: 'Center of mass' },
    { value: 'choose', label: 'Momentum or energy?' }, { value: 'bars', label: 'Momentum bar charts' }
  ];
  // On a phone the problem text over the picture leaves the picture too little
  // height: there it is the caption instead, and the picture fills the stage.
  function narrowQ(){ try{ return window.matchMedia('(max-width: 760px)').matches; }catch(e){ return false; } }
  function quiz(pane, data){
    // A bar chart to build is the stage; its problem text is the caption.
    var opts = {
      slug: 'collision-lab', generate: function(r, c, t){ var p = C.generate(r, c, t); opts.textOnStage = !(p.figure && /bars/.test(p.figure.kind)) && !narrowQ(); return p; }, types: TYPES, typeLabel: 'Kind of problem', newLabel: 'New problem', textOnStage: true,
      title: function(p){ var t = TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Momentum problem'; },
      extra: function(host, p){
        var f = p.figure;
        if(!f) return;
        if(f.kind === 'pbars') return pbuilder(host, p);
        host.innerHTML = '<figure class="cd-fig cl-qfig">' + (f.kind === 'ft' ? ftFigure(f) : cartsFigure(f)) + '</figure>';
        requestAnimationFrame(function(){ kfit(host); });
      }
    };
    T.drill(pane, data, opts);
    var rq = 0; window.addEventListener('resize', function(){ if(rq) return; rq = requestAnimationFrame(function(){ rq = 0; kfit(document.querySelector('.ls-root') || pane); }); });
  }
  function cartsFigure(f){
    var w = 420, h = 150, y = 124, out = '<rect class="cl-bg" width="' + w + '" height="' + h + '"/><rect class="cl-rail" x="6" y="' + y + '" width="' + (w - 12) + '" height="8" rx="3"/>';
    var bump = f.bumper === 'velcro' ? 'velcro' : 'spring', ax = f.bumper === 'loaded' ? 168 : 120, bx = f.bumper === 'loaded' ? 252 : 300;
    out += cart(ax, y, 70, f.m1, 'cl-a', 1, bump, f.bumper === 'loaded' ? 10 : 0, 'A') + cart(bx, y, 70, f.m2, 'cl-b', 0, bump, f.bumper === 'loaded' ? 10 : 0, 'B');
    var sc = 26;
    if(f.v1) out += S.arrow(ax, 36, f.v1 * sc, 0, { cls: 'vel', label: 'v_A' });
    if(f.v2) out += S.arrow(bx, 36, f.v2 * sc, 0, { cls: 'vel', label: 'v_B' });
    if(f.cm){ var xc = (f.m1 * ax + f.m2 * bx) / (f.m1 + f.m2); out += '<g class="cl-cm"><line x1="' + n(xc) + '" x2="' + n(xc) + '" y1="20" y2="' + y + '"/><circle cx="' + n(xc) + '" cy="13" r="7"/><text x="' + n(xc + 10) + '" y="17">CM</text></g>'; }
    return S.svg(w, h, 'Two carts on a track: A ' + F(f.m1, 2) + ' kg, B ' + F(f.m2, 2) + ' kg' + (f.bumper === 'velcro' ? ', with Velcro bumpers.' : f.bumper === 'loaded' ? ', touching, a compressed spring between them.' : ', with spring bumpers.'), out);
  }
  function ftFigure(f){
    var W = 420, H = 230, l = 56, r = 26, tp = 18, b = 40, pw = W - l - r, ph = H - tp - b, tmax = f.dt * 1.25, fmax = f.Fm * 1.25;
    var X = function(t){ return l + t / tmax * pw; }, Y = function(F2){ return tp + ph - F2 / fmax * ph; }, out = '';
    var tst = T.niceStep(tmax, 5), fst = T.niceStep(fmax, 5);
    for(var t = 0; t <= tmax + 1e-9; t += tst){ out += '<line class="cl-grid" x1="' + n(X(t)) + '" x2="' + n(X(t)) + '" y1="' + tp + '" y2="' + (tp + ph) + '"/><text class="cl-tickt" x="' + n(X(t)) + '" y="' + (tp + ph + 15) + '" text-anchor="middle">' + M.fmt(t, 2).replace(/^0$/, '0') + '</text>'; }
    for(var F2 = 0; F2 <= fmax + 1e-9; F2 += fst){ out += '<line class="cl-grid" x1="' + l + '" x2="' + (l + pw) + '" y1="' + n(Y(F2)) + '" y2="' + n(Y(F2)) + '"/><text class="cl-tickt" x="' + (l - 6) + '" y="' + n(Y(F2) + 4) + '" text-anchor="end">' + M.fmt(F2, 3) + '</text>'; }
    out += '<line class="cl-axis" x1="' + l + '" x2="' + (l + pw) + '" y1="' + (tp + ph) + '" y2="' + (tp + ph) + '"/><line class="cl-axis" x1="' + l + '" x2="' + l + '" y1="' + tp + '" y2="' + (tp + ph) + '"/>';
    var pts = f.shape === 'tri' ? [[0, 0], [f.dt / 2, f.Fm], [f.dt, 0]] : f.shape === 'rect' ? [[0, 0], [0, f.Fm], [f.dt, f.Fm], [f.dt, 0]] : [[0, 0], [f.ramp, f.Fm], [f.dt - f.ramp, f.Fm], [f.dt, 0]];
    out += '<polygon class="cl-area" points="' + pts.map(function(q){ return n(X(q[0])) + ',' + n(Y(q[1])); }).join(' ') + '"/><polyline class="cl-curve" points="' + pts.map(function(q){ return n(X(q[0])) + ',' + n(Y(q[1])); }).join(' ') + '"/>';
    out += '<text class="cl-ax" x="' + (l + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Time t (s)</text><text class="cl-ax" x="14" y="' + (tp + ph / 2) + '" transform="rotate(-90 14 ' + (tp + ph / 2) + ')" text-anchor="middle">Force F (N)</text>';
    var desc = f.shape === 'tri' ? 'a triangle rising from 0 to ' + M.fmt(f.Fm, 3) + ' N at ' + M.fmt(f.dt / 2, 3) + ' s and back to 0 at ' + M.fmt(f.dt, 3) + ' s' : f.shape === 'rect' ? 'a constant ' + M.fmt(f.Fm, 3) + ' N from 0 to ' + M.fmt(f.dt, 3) + ' s' : 'a trapezoid rising to ' + M.fmt(f.Fm, 3) + ' N by ' + M.fmt(f.ramp, 3) + ' s, flat until ' + M.fmt(f.dt - f.ramp, 3) + ' s, back to 0 at ' + M.fmt(f.dt, 3) + ' s';
    return S.svg(W, H, 'Force against time graph: ' + desc + '.', out);
  }
  /* The momentum bar builder: six bars (A, B, total; before and after),
     dragged in units or typed; drill() puts the inputs in the slots. */
  function pbuilder(host, p){
    var f = p.figure, cells = f.cells, MAX = 8, W = 480, H = 240, L = 30, R = 8, Tp = 16, B = 26;
    var cw = (W - L - R) / cells.length, zy = Tp + (H - Tp - B) / 2, ppu = (H - Tp - B) / (2 * MAX);
    host.innerHTML = '<figure class="cl-build"><div class="cl-build-top">' + cartsFigure(f.scene) + '</div><div class="cl-chart"></div>' +
      '<div class="cl-slots" data-row="bars"><span></span>' + cells.map(function(c, i){ return '<span class="cl-slot" data-i="' + i + '" data-label="' + esc(c.label) + '"></span>'; }).join('') + '<span></span></div></figure>';
    var chart = host.querySelector('.cl-chart');
    function ins(){ return cells.map(function(c, i){ return host.querySelector('.cl-slot[data-i="' + i + '"] input'); }); }
    function val(x){ if(!x) return null; var v = window.ApPhysQuestions.parseNumber(x.value); return isFinite(v) ? v : null; }
    function draw(){
      var rc = chart.getBoundingClientRect();
      W = rc.width > 20 && rc.height > 20 ? Math.max(320, Math.min(900, H * rc.width / rc.height)) : 480; cw = (W - L - R) / cells.length;
      host.querySelector('.cl-slots').style.gridTemplateColumns = (L / W * 100).toFixed(2) + '% repeat(' + cells.length + ',minmax(0,1fr)) ' + (R / W * 100).toFixed(2) + '%';
      var I = ins(), out = '';
      for(var u = -MAX; u <= MAX; u++){ var y = zy - u * ppu; out += '<line class="' + (u === 0 ? 'cl-zero' : 'cl-grid') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + n(y) + '" y2="' + n(y) + '"/>' + (u % 2 === 0 ? '<text class="cl-tickt" x="' + (L - 5) + '" y="' + n(y + 4) + '" text-anchor="end">' + M.minus(String(u)) + '</text>' : ''); }
      out += '<text class="cl-grpt" x="' + (L + 4) + '" y="' + (Tp - 4) + '">Before</text><text class="cl-grpt" x="' + n(L + 3 * cw + 4) + '" y="' + (Tp - 4) + '">After</text><line class="cl-div" x1="' + n(L + 3 * cw) + '" x2="' + n(L + 3 * cw) + '" y1="4" y2="' + (H - 2) + '"/>';
      cells.forEach(function(c, i){
        var x = L + i * cw, v = val(I[i]), cls = /A/.test(c.key) ? 'cl-a' : /B/.test(c.key) ? 'cl-b' : 'cl-tot';
        if(v != null && v !== 0){ var hh = Math.min(MAX, Math.abs(v)) * ppu; out += '<rect class="cl-bar ' + cls + (I[i] && I[i].classList.contains('is-wrong') ? ' is-wrong' : I[i] && I[i].classList.contains('is-right') ? ' is-right' : '') + '" x="' + n(x + cw * 0.2) + '" y="' + n(v > 0 ? zy - hh : zy) + '" width="' + n(cw * 0.6) + '" height="' + n(hh) + '"/>'; }
        out += '<text class="cl-bl" x="' + n(x + cw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + (c.key.slice(1) === 'T' ? 'Total' : c.key.slice(1)) + '</text><rect class="cl-hit" data-c="' + i + '" x="' + n(x) + '" y="' + Tp + '" width="' + n(cw) + '" height="' + (H - Tp - B) + '"/>';
      });
      chart.innerHTML = S.svg(W, H, 'Momentum bar chart to build, in units of ' + M.fmt(f.unit, 2) + ' kg·m/s. ' + cells.map(function(c, i){ var v = val(I[i]); return c.label + ' ' + (v == null ? 'empty' : M.minus(String(v))); }).join(', ') + '.', out);
      kfit(host);
    }
    function setFrom(ev, svg, i){
      var inp = ins()[i]; if(!inp || inp.readOnly) return;
      var b = svg.getBoundingClientRect(), y = (ev.clientY - b.top) * H / b.height, v = Math.max(-MAX, Math.min(MAX, Math.round((zy - y) / ppu)));
      inp.value = String(v); draw();
    }
    host.addEventListener('pointerdown', function(e){
      var hit = e.target.closest && e.target.closest('.cl-hit'); if(!hit) return;
      var svg = hit.ownerSVGElement, i = +hit.getAttribute('data-c'); e.preventDefault(); setFrom(e, svg, i);
      var mv = function(ev){ setFrom(ev, svg, i); }, up = function(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); var x = ins()[i]; if(x && !x.readOnly) x.focus({ preventScroll: true }); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    host.addEventListener('input', draw);
    host.addEventListener('keydown', function(e){
      var inp = e.target; if(!inp.classList || !inp.classList.contains('cd-cell') || inp.readOnly || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault(); var v = Math.max(-MAX, Math.min(MAX, Math.round(val(inp) || 0) + (e.key === 'ArrowUp' ? 1 : -1))); inp.value = String(v); draw();
    });
    if(window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(host.querySelector('.cl-slots'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'readonly'] });
    draw();
  }
})();
