/* Titration Lab (generalchemistry/tools/titration-lab.html): docs/tools-v2-titration-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: what is in the flask at each point explains the shape of the curve.
   Follow the flask: twenty drawn particles stand for the sample; each bit of titrant falls in, a proton moves, and the curve and the
   amounts under it (same volume axis) move on only as far as the particles have reacted. Change the strength: the halfway point is the
   control (its height is the pKa), the equivalence volume stays.

   S.st is what is set: { f, v } or { pKa, v }. A.v is how far the picture has got; the flask, the graphs and the words all read it.
   Model: GchMath.titrationLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.titrationLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'titration-lab', PX = 'tl';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // element colors as in most textbooks; radii in the units of SHAPE. "h" is the proton that moves
  var EL = { H: ['#FFFFFF', '#D5DEE5', '#73828E', 0.55], h: ['#FFF7C2', '#FFD23B', '#9A7400', 0.62], O: ['#FF8A78', '#D8321F', '#7F150A', 0.9], N: ['#8FB4FF', '#2F62D0', '#15337A', 0.92], C: ['#8A949C', '#3A444C', '#14191D', 0.92], Cl: ['#A8E58A', '#3E9E35', '#1C5718', 1.15], Br: ['#D9A08A', '#9C3F22', '#4F1A0B', 1.25], F: ['#D6F5B8', '#8CC63F', '#46711A', 0.85], A: ['#9FD9E8', '#2C8FB0', '#0E4C62', 1.35] };
  function ring(x){ return [0, 1, 2, 3, 4, 5].map(function(i){ return ['C', x + 1.35 * Math.cos(i * Math.PI / 3), 1.35 * Math.sin(i * Math.PI / 3)]; }); }
  var ME = [['H', -1.45, -0.85], ['H', -1.9, 0.2], ['H', -1.35, 0.95], ['C', -0.95, 0]], CO2 = [['O', 1.1, -1.0], ['C', 0.5, 0], ['O', 1.15, 0.95]];
  // [atoms, atoms with the moving proton, charge without it]
  var SHAPE = {
    'CH_3COOH': ME.concat(CO2, [['h', 2.1, 0.95]]), 'CH_3COO^-': ME.concat(CO2), 'HCOOH': [['H', -0.55, 0]].concat(CO2, [['h', 2.1, 0.95]]), 'HCOO^-': [['H', -0.55, 0]].concat(CO2), 'C_6H_5COOH': ring(-2.1).concat(CO2, [['h', 2.1, 0.95]]), 'C_6H_5COO^-': ring(-2.1).concat(CO2),
    'HF': [['F', 0, 0], ['h', 1.0, 0]], 'F^-': [['F', 0, 0]], 'HClO': [['Cl', -0.9, 0], ['O', 0.7, 0], ['h', 1.45, 0.5]], 'ClO^-': [['Cl', -0.9, 0], ['O', 0.7, 0]], 'HA': [['A', 0, 0], ['h', 1.35, -0.45]], 'A^-': [['A', 0, 0]],
    'H_3O^+': [['H', -0.9, 0.45], ['H', 0.9, 0.45], ['O', 0, 0], ['h', 0, -1.0]], 'H_2O': [['H', -0.9, 0.45], ['H', 0.9, 0.45], ['O', 0, 0]], 'OH^-': [['H', 0.95, 0.1], ['O', 0, 0]], 'Cl^-': [['Cl', 0, 0]], 'Br^-': [['Br', 0, 0]], 'NO_3^-': [['O', 0, -1.2], ['O', -1.05, 0.65], ['O', 1.05, 0.65], ['N', 0, 0]],
    'NH_3': [['H', -0.95, 0.4], ['H', 0.95, 0.4], ['H', 0, 0.98], ['N', 0, 0]], 'NH_4^+': [['H', -0.95, 0.4], ['H', 0.95, 0.4], ['H', 0, 0.98], ['N', 0, 0], ['h', 0, -1.02]], 'CH_3NH_2': ME.concat([['H', 0.95, -0.85], ['H', 1.0, 0.85], ['N', 0.5, 0]]), 'CH_3NH_3^+': ME.concat([['H', 0.95, -0.85], ['H', 1.0, 0.85], ['N', 0.5, 0], ['h', 1.5, 0]]), 'C_5H_5N': ring(0).map(function(q, i){ return i ? q : ['N', q[1], q[2]]; }), 'C_5H_5NH^+': ring(0).map(function(q, i){ return i ? q : ['N', q[1], q[2]]; }).concat([['h', 2.35, 0]])
  };
  var LIGHT = { room0: '#EDF3F5', room1: '#D8E3E8', bench: '#C9B08A', bench2: '#A98C61', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', sheet: '#FFFEF8', sheetS: '#A9B8C1', mute: '#4E5D68', grid: '#DDE5E9', glass: '#7E99A6', water: 'rgba(158,211,232,.42)', water2: 'rgba(120,186,214,.55)', l: '#0A5F8A', lb: '#CBE6F4', r: '#9A4708', rb: '#FFDDB8', x: '#6B2FA0', xb: '#E6D5F7', ph: '#1F6A3C', pb: '#DCEFE2', ref: '#A9B4BB' };
  var DARK = { room0: '#1C2A33', room1: '#142029', bench: '#5A4A33', bench2: '#3F3424', lab: '#F3F5F4', halo: 'rgba(12,20,26,.88)', sheet: '#1B2831', sheetS: '#5A6D79', mute: '#B8C5CD', grid: '#2B3C47', glass: '#8FA9B6', water: 'rgba(90,160,190,.28)', water2: 'rgba(90,160,190,.4)', l: '#8FD0F2', lb: '#1D4960', r: '#FFBE86', rb: '#5C3A17', x: '#D3B2F5', xb: '#44296A', ph: '#9BDDB2', pb: '#1F4030', ref: '#66757F' };
  var TWO = [['#0A5F8A', '#8FD0F2'], ['#9A4708', '#FFBE86']];

  T.mount(ID, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var TABS = [{ value: 'flask', label: 'Follow the flask', short: 'Flask' }, { value: 'weak', label: 'Change the strength', short: 'Strength' }], tab = 'flask';
    var WHY = { flask: 'Add titrant and see how the flask explains the curve', weak: 'Make the acid weaker or stronger and see what moves' };
    var EX = { flask: { f: 'wa', v: 0 }, weak: { pKa: 4.7, v: 25 } };
    var S = { mode: 'explore', q: null, st: EX.flask }, G = null, P = LIGHT, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

    /* ================================================================ the stage */
    var stage = el('div', PX + '-stage'), head = K.head({ purpose: WHY[tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: tab, items: TABS, onChange: function(v){ setTab(v); } });
    var picks = el('div', PX + '-picks'), pickFor = ''; picks.setAttribute('role', 'group');
    var scene = el('div', PX + '-scene', '<svg class="' + PX + '-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="' + PX + '-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', PX + '-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why' }), why = el('div', PX + '-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, picks, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 600); }
    function pill(cls, icon, text, fn){ var b = el('button', PX + '-b ' + cls, (icon ? K.icon(icon) : '') + '<span>' + text + '</span>'); b.type = 'button'; b.setAttribute('aria-label', text); b.title = text; b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    function drawPicks(){
      var L = S.q ? null : pickList(), k = L ? L.map(function(p){ return p.value; }).join() : ''; picks.hidden = !L; if(!L) return;
      if(k !== pickFor){ pickFor = k; picks.innerHTML = ''; picks.setAttribute('aria-label', L.name || 'Choose'); L.forEach(function(p){ var b = el('button', PX + '-pick', p.short ? '<span class="' + PX + '-long">' + p.label + '</span><span class="' + PX + '-short">' + p.short + '</span>' : p.label); b.type = 'button'; b.setAttribute('data-v', p.value); b.addEventListener('click', function(){ first(); onPick(p.value); T.event('generalchemistry-tool-set', { tool: ID, what: p.value }); }); picks.appendChild(b); }); }
      [].forEach.call(picks.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === pickNow())); });
    }

    /* ---- size: the scene keeps its natural height on a phone and fills the stage on a desktop */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 640; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = qHeight(ph) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - 96), ph ? 480 : 560, ph ? 560 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      P = dark() ? DARK : LIGHT; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 640; G = { W: W, H: H, nar: nar, stk: W < 660, pad: nar ? 8 : 18 }; bg = null; geo(G); [].concat(cues).forEach(function(c){ if(c.active()) c.place(); }); paint();
    }
    function sheet(c, x, y, w, h, r, f){ c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, x, y, w, h, r); c.fillStyle = f || P.sheet; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = P.sheetS; c.stroke(); }
    function room(c, by){ // a lab wall and, from by down, the bench
      var W = G.W, H = G.H, g = c.createLinearGradient(0, 0, 0, H), i, r = M.rng(4); g.addColorStop(0, P.room0); g.addColorStop(1, P.room1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(by < H){ g = c.createLinearGradient(0, by, 0, H); g.addColorStop(0, P.bench); g.addColorStop(1, P.bench2); c.fillStyle = g; c.fillRect(0, by, W, H - by); c.strokeStyle = P.bench2; c.lineWidth = 1; for(i = 0; i < 6; i++){ c.globalAlpha = 0.25; var y = by + 5 + r() * (H - by); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + 5, W * 0.6, y - 5, W, y + 2); c.stroke(); } c.globalAlpha = 1; }
    }
    function newBg(){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); drawBg(c); return v; }

    /* ---- text on the picture. "O_3" lowers the 3, "Zn^2+" raises the 2+ */
    function wid(c, t, sz, w){ c.font = (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    function parts(t){ var o = [], re = /_(\d+)|\^(\d*[+−-])/g, i = 0, m; t = String(t); while((m = re.exec(t))){ if(m.index > i) o.push([t.slice(i, m.index), 0]); o.push([m[1] || m[2], m[1] ? 1 : -1]); i = m.index + m[0].length; } if(i < t.length) o.push([t.slice(i), 0]); return o; }
    function fw(c, t, sz, w){ return parts(t).reduce(function(a, q){ return a + wid(c, q[0], q[1] ? sz * 0.72 : sz, w || 800); }, 0); }
    function txt(c, x, y, t, o){
      var W = fw(c, t, o.s, o.w || 800), x0 = o.al === 'right' ? x - W : o.al === 'left' ? x : x - W / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      [1, 0].forEach(function(halo){ if(halo && !o.halo) return; var xx = x0; parts(t).forEach(function(q){ var z = q[1] ? o.s * 0.72 : o.s, yy = y + (q[1] === 1 ? o.s * 0.27 : q[1] === -1 ? -o.s * 0.32 : 0); c.font = (o.w || 800) + ' ' + z + 'px ' + font; if(halo){ c.lineWidth = 4; c.strokeStyle = o.halo === true ? P.halo : o.halo; c.strokeText(q[0], xx, yy); } else { c.fillStyle = o.fg || P.lab; c.fillText(q[0], xx, yy); } xx += c.measureText(q[0]).width; }); }); return W;
    }
    function tag(c, x, y, t, o){ // a pill; al: which end x is
      var w = fw(c, t, o.s, 900) + o.s * 1.2, h = o.s * 1.6, x0 = o.al === 'right' ? x - w : o.al === 'left' ? x : x - w / 2; if(o.in){ x0 = clamp(x0, o.in[0], o.in[1] - w); } rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = o.bg; c.fill(); c.lineWidth = 1.4; c.strokeStyle = o.st || o.fg || P.lab; c.stroke(); txt(c, x0 + w / 2, y + 0.5, t, { s: o.s, w: 900, fg: o.fg }); return [x0, y - h / 2, w, h];
    }
    function arrow(c, x0, y0, x1, y1, col, w){ var a = Math.atan2(y1 - y0, x1 - x0), h = 4 + w * 2.2; c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * h * 0.8, y1 - Math.sin(a) * h * 0.8); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.45) * h, y1 - Math.sin(a - 0.45) * h); c.lineTo(x1 - Math.cos(a + 0.45) * h, y1 - Math.sin(a + 0.45) * h); c.closePath(); c.fill(); }
    function ball(c, x, y, R, col, al){ // a shaded sphere from three colors, kept as a picture
      var k = col[1] + Math.round(R * 4), v = SPR[k]; if(!v){ v = SPR[k] = document.createElement('canvas'); var h = Math.ceil(R + 2), d = v.getContext('2d'), g; v.width = v.height = Math.ceil(h * 2 * dpr); d.scale(dpr, dpr); g = d.createRadialGradient(h - R * 0.38, h - R * 0.42, R * 0.08, h, h, R * 1.05); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); d.beginPath(); d.arc(h, h, R, 0, 7); d.fillStyle = g; d.fill(); d.lineWidth = Math.max(0.7, R * 0.08); d.strokeStyle = col[2]; d.stroke(); v.h = h; }
      if(al != null) c.globalAlpha = al; c.drawImage(v, x - v.h, y - v.h, v.h * 2, v.h * 2); if(al != null) c.globalAlpha = 1;
    }

    /* ---- one clock */
    var raf = 0, last = 0, seen = true, wordKey = '';
    function run(){ if(K.reduced()){ still(); words(); paint(); return; } if(!raf && seen && !document.hidden && !stage.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; step(dt); words(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); }
    function paint(){ if(!G) return; if(!bg) bg = newBg(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.drawImage(bg, 0, 0); cx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(cx); }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    function words(){ var k = wordsKey(); if(k === wordKey) return; wordKey = k; if(!S.q){ var c = chain(); cause.set(c); if(calm()) say(cause.text()); } cv.setAttribute('aria-label', aria()); refLater(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function first(){ cues.forEach(function(c){ c.hide(true); }); }
    function hideCues(){ cues.forEach(function(c){ c.hide(false); }); }
    function setTab(v){ tab = v; if(S.q) return; hideCues(); head.purpose(WHY[v]); show(EX[v]); cueFor(); if(tour.active()) tour.place(); refHtml(); T.event('generalchemistry-tool-mode', { tool: ID, mode: v }); }
    function show(st){ S.st = st; G = null; wordKey = ''; enter(); drawPicks(); layout(true); if(!G) return; if(K.reduced()) still(); words(); paint(); run(); }
    function startTour(){ hideCues(); if(!S.q && tab !== TABS[0].value){ tabs.value(TABS[0].value); setTab(TABS[0].value); hideCues(); } tour.start(true); }
    var ref = el('div', PX + '-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){ ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + reference(); }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ what is set, and what is on screen */
    // what: the titration, the names of the two forms and of the titrant, the end of the axis, which parts show
    function what(){
      var q = S.q, o, N0; if(!q){ if(tab === 'weak') return { s: X.weak(S.st.pKa), nm: ['HA', 'A^-'], tit: 'OH^-', max: X.VMAX, flask: true, curve: true, ref: true, strip: true, whole: true };
        o = X.sys(S.st.f); return { s: o, nm: o.kind === 'wb' ? ['NH_3', 'NH_4^+'] : o.kind === 'sa' ? ['H_3O^+', 'Cl^-'] : ['CH_3COOH', 'CH_3COO^-'], tit: o.kind === 'wb' ? 'H_3O^+' : 'OH^-', max: X.VMAX, flask: true, curve: true, strip: true }; }
      var p = q.p, d = q.done; if(p.type === 'two') return { two: p.two, max: p.vmax, curve: true, whole: true }; if(p.type === 'read') return { s: p.s, nm: ['', ''], max: p.vmax, curve: true, whole: true, marks: d };
      N0 = p.s.kind === 'sa' ? ['H_3O^+', p.names[p.names.length - 1]] : p.names; return { s: p.s, nm: N0, tit: p.s.kind === 'wb' ? 'H_3O^+' : 'OH^-', max: p.vmax || Math.max(p.ve * 1.5, 5 * Math.ceil(p.v * 1.1 / 5)), flask: true, curve: p.set || d, strip: p.set ? d : d, whole: p.set, marks: d };
    }
    var W0 = null; function W(){ return W0 || (W0 = what()); }
    function ve(){ return X.veq(W().s); }
    function pickList(){ if(tab !== 'flask') return null; var L = X.FLASKS.map(function(f){ return { value: f.value, label: f.label + ': ' + f.name, short: f.label }; }); L.name = 'In the flask'; return L; }
    function pickNow(){ return S.st.f; }
    function onPick(v){ if(S.st.f === v) return; S.st.f = v; S.st.v = 0; W0 = null; enter(); geo(G); kV.value(0); bg = null; changed(); drawPicks(); }
    function changed(){ wordKey = ''; if(K.reduced()){ still(); words(); paint(); } else { words(); run(); } }
    var bAgain = pill('is-again', 'again', 'Start over', function(){ first(); S.st.v = 0; A.max = 0; kV.value(0); changed(); });
    var bPlay = pill('is-play', 'play', 'Run it all', function(){ first(); if(S.st.v >= W().max){ S.st.v = 0; A.v = 0; A.max = 0; fill(); } A.auto = !A.auto; changed(); });
    var kV = null, kK = null;
    function controls(){
      if(!kV){
        kV = K.drag(layer, { key: 'gch-tl-v', label: 'Volume of titrant added', min: 0, max: X.VMAX, step: 0.25, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return M.fixed(v * vk, 1) + ' milliliters'; }, onInput: function(v){ first(); A.auto = false; S.st.v = M.round(v * vk, 3); if(S.q) S.q.touched(); tour.did('v'); changed(); } }); kV.el.classList.add('is-v');
        kK = K.drag(layer, { key: 'gch-tl-k', label: 'pKa of the acid', min: 2.6, max: 9.6, step: 0.1, value: 4.7, track: [0, 1, 0, 0], chip: false, valuetext: function(v){ var l = X.like(v); return X.f1(v) + (l ? ', like ' + l : ''); }, onInput: function(v){ first(); S.st.pKa = v; W0 = null; changed(); } }); kK.el.classList.add('is-k');
      }
      var q = S.q, w = W(); vk = w.max / X.VMAX; kV.hide(q ? !q.p.set || q.done : false); kV.el.classList.toggle('is-quiet', !q && tab === 'weak'); kK.hide(!!q || tab !== 'weak'); if(S.st.v != null) kV.value(S.st.v / vk); if(S.st.pKa) kK.value(S.st.pKa); bAgain.hidden = bPlay.hidden = !!q || tab !== 'flask';
    }
    var vk = 1; // the knob always has the steps of Explore; vk turns them into this problem's mL

    /* ================================================================ layout */
    function qHeight(ph){ var w = W(); return w.flask && w.curve ? (ph ? 560 : 620) : ph ? 320 : 440; }
    function geo(g){
      W0 = null; var w = W(), W1 = g.W, H = g.H, p = g.pad, nar = g.nar, F = null, C; controls();
      if(w.flask && w.curve){ if(g.stk || W1 < 860 && H > 600){ var fh = Math.round(H * (nar ? 0.41 : 0.44)); F = [p, p, W1 - 2 * p, fh - p]; C = [p, fh + (nar ? 6 : 10), W1 - 2 * p, H - fh - p - (nar ? 6 : 10)]; } else { var fw1 = Math.round((W1 - 3 * p) * 0.46); F = [p, p, fw1, H - 2 * p]; C = [2 * p + fw1, p, W1 - 3 * p - fw1, H - 2 * p]; } }
      else if(w.flask) F = [p, p, W1 - 2 * p, H - 2 * p]; else C = [p, p, W1 - 2 * p, H - 2 * p]; g.F = F; g.C = C || null;
      if(F){ var top = nar ? 30 : 46, bh = F[3] - top - (nar ? 22 : 30), hb = Math.min(bh * 0.98, F[2] * (nar ? 0.7 : 1.02)), bw = Math.min(F[2] * (nar ? 0.8 : 0.94), hb * (nar ? 2.05 : 1.45)), nk = clamp(bw * 0.13, 22, 54), cx1 = F[0] + F[2] / 2, y1 = F[1] + F[3] - (nar ? 10 : 18), nh = clamp(bh * 0.16, 16, 46); g.f = { x: cx1, y1: y1, y0: y1 - hb + nh, yn: y1 - hb, bw: bw / 2, nk: nk / 2 };
        var liq = (g.f.y1 - levelY(0.35)) * bw * 0.72; g.u = clamp(Math.sqrt(liq / 27) / (w.nm[0] === 'C_6H_5COOH' ? 5.4 : 4.1), nar ? 3.7 : 5, nar ? 7.4 : 12.5); }
      if(C){ var X0 = C[0] + (nar ? 34 : 50), X1 = C[0] + C[2] - (nar ? 14 : 22), st = w.strip ? (nar ? 58 : clamp(C[3] * 0.24, 80, 150)) : 0, kn = w.strip ? (nar ? 34 : 44) : !kV.el.hidden ? (nar ? 50 : 60) : nar ? 38 : 52, bot = C[1] + C[3] - (w.strip ? (nar ? 20 : 28) : 0); g.c = { X0: X0, X1: X1, Y1: C[1] + (nar ? 24 : 38), Y0: bot - st - kn - (w.strip ? 0 : 0), S1: bot - st, S0: bot, kn: kn };
        g.vx = function(v){ return mix(X0, X1, v / w.max); }; g.py = function(ph){ return mix(g.c.Y0, g.c.Y1, ph / 14); }; var yk = g.c.Y0 + (w.strip ? kn * 0.52 : nar ? 18 : 23); kV.place([X0, yk, X1, yk]); if(!kK.el.hidden) kK.place([g.vx(12.5), g.py(2.6), g.vx(12.5), g.py(9.6)]); }
      bAgain.classList.add('is-icon'); bPlay.classList.toggle('is-icon', nar); if(F && C){ bAgain.style.top = bPlay.style.top = C[1] + (nar ? 4 : 8) + 'px'; }
    }
    function levelY(k){ var f = G.f; return mix(f.y1, f.y0, k); } // k: 0 the bottom, 1 where the neck starts
    function level(){ return mix(0.62, 0.93, clamp(A.v / W().max, 0, 1)); }
    function half(y){ var f = G.f; return y <= f.y0 ? f.nk : mix(f.nk, f.bw, Math.pow((y - f.y0) / (f.y1 - f.y0), 0.92)); }
    function place(){ if(!G || !G.C) return; var g = G.c, nar = G.nar, wb = W().s && W().s.kind === 'wb', a = bPlay.offsetWidth || 44, b = bAgain.offsetWidth || 44, x = wb ? G.C[0] + G.C[2] - 6 - a - b - 6 : g.X0 + 8; bPlay.style.left = x + 'px'; bAgain.style.left = x + a + 6 + 'px'; } // in the corner the curve never enters

    /* ================================================================ what moves */
    var A = { v: 0, max: 0, p: [], go: [], auto: false, mark: 1 }, rnd = M.rng(5);
    function target(){ var q = S.q; return !q ? S.st.v : q.p.set ? q.p.way : q.p.type === 'read' || q.p.type === 'two' ? 0 : q.done ? q.p.v : 0; }
    function kindOf(i, d){ return i < d.made ? 1 : 0; } // of the twenty, the first "made" ones have reacted
    function born(k, shape, x, y){ var a = rnd() * 6.28, v = mix(10, 24, rnd()); return { k: k, f: shape, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: rnd() * 6.28, w: (rnd() - 0.5) * 0.8, o: 1, dead: false }; }
    function spot(){ var y = mix(levelY(level() * 0.92), G.f.y1 - G.u * 2, Math.pow(rnd(), 0.8)), h = half(y) - G.u * 2.6; return [G.f.x + (rnd() * 2 - 1) * Math.max(4, h), y]; }
    function free(k){ return A.p.filter(function(m){ return m.k === k && !m.dead; }); }
    function fill(){ // the flask as it is at A.v, at once
      A.go = []; A.p = []; var w = W(); if(!w.flask || !G || !G.f) return; var d = X.drawn(w.s, A.v), i, q; for(i = 0; i < X.N; i++){ q = spot(); A.p.push(born(i < d.left ? 'l' : w.s.kind === 'sa' ? 'gone' : 'r', i < d.left ? w.nm[0] : w.nm[1], q[0], q[1])); } A.p = A.p.filter(function(m){ return m.k !== 'gone'; });
      if(w.s.kind === 'sa') for(i = 0; i < X.N; i++){ q = spot(); A.p.push(born('s', w.nm[1], q[0], q[1])); } for(i = 0; i < d.extra; i++){ q = spot(); A.p.push(born('x', w.tit, q[0], q[1])); } for(i = 0; i < 90; i++) drift(0.03);
    }
    function radius(m){ return m.R || (m.R = SHAPE[m.f].reduce(function(b, q){ return Math.max(b, Math.hypot(q[1], q[2]) + EL[q[0]][3] * 0.8); }, 0)); }
    function drift(dt){
      var L = A.p, i, j, top = levelY(level()), f = G.f, u = G.u; for(i = 0; i < L.length; i++){ var m = L[i]; if(m.hold) continue; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt; }
      for(i = 0; i < L.length; i++) for(j = i + 1; j < L.length; j++){ var p = L[i], q = L[j]; if(p.k === 'w' || q.k === 'w') continue; var dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 0.01, o = (radius(p) + radius(q)) * u * 0.86 - D; if(o > 0){ dx /= D; dy /= D; var k = Math.min(o / 2, 90 * dt); p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; var vr = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy; if(vr < 0){ p.vx += vr * dx; p.vy += vr * dy; q.vx -= vr * dx; q.vy -= vr * dy; } } }
      L.forEach(function(m){ var R = (m.f.indexOf('C_6') === 0 ? radius(m) : Math.min(radius(m), 2.3)) * u, y0 = top + R * 0.8 + 2, y1 = f.y1 - R * 0.9 - 3; if(m.y < y0){ m.y = Math.min(y0, y1); m.vy = Math.abs(m.vy); } if(m.y > y1){ m.y = y1; m.vy = -Math.abs(m.vy); } var h = Math.max(3, half(m.y) - R * 1.2 - 4); if(m.x < f.x - h){ m.x = f.x - h; m.vx = Math.abs(m.vx); } if(m.x > f.x + h){ m.x = f.x + h; m.vx = -Math.abs(m.vx); } var v = Math.hypot(m.vx, m.vy) || 1; if(v > 26){ m.vx *= 26 / v; m.vy *= 26 / v; } });
    }
    function unitsAt(v){ return Math.min(Math.round(W().max / ve() * X.N), Math.ceil(v / ve() * X.N - 1e-9)); } // titrant particles that have to fall for this volume: a started one counts
    function doneUnits(){ var d = X.drawn(W().s, A.v); return d.made + d.extra; }
    function step(dt){
      var w = W(), tg = target(), un, i; if(!w.flask){ A.mark = clamp(A.mark + (S.q && S.q.done ? dt * 1.6 : 0), 0, 1); return; } un = ve() / X.N; if(A.auto){ S.st.v = Math.max(S.st.v, Math.min(w.max, S.st.v + dt * 5.5, A.v + 2.6)); kV.value(S.st.v / vk); tg = S.st.v; if(S.st.v >= w.max) A.auto = false; }
      A.mark = clamp(A.mark + (S.q && S.q.done ? dt * 1.6 : 0), 0, 1);
      if(tg < A.v - 1e-9){ A.go.forEach(function(g){ if(g.t) g.t.hold = false; }); A.go = []; A.v = Math.max(tg, A.v - Math.max(25, 6 * (A.v - tg)) * dt); back(); }
      else if(A.v < tg){
        var have = landed() + A.go.length, need = whole(tg); while(have < need){ var g = { u: -0.045 * A.go.length, n: have }; g.sx = G.f.x + (rnd() - 0.5) * G.f.nk * 0.7; g.a = rnd() * 6; A.go.push(g); have++; }
        A.go.forEach(function(g){ g.u += dt / 0.62; }); while(A.go.length && A.go[0].u >= 1){ land(A.go.shift()); }
        var lim = A.go.length ? landed() * un + (landed() < X.N ? un * 0.999 * clamp(A.go[0].u, 0, 1) : 0) : tg; var ld = landed(), low = ld <= X.N ? ld * un : (ld - 1) * un + 1e-3; A.v = Math.min(tg, Math.max(A.v, low, Math.min(lim, A.v + Math.max(16, 7 * (tg - A.v)) * dt)));
      }
      A.max = Math.max(A.max, A.v); A.p.forEach(function(m){ if(m.tr != null){ m.tr += dt / 0.3; if(m.tr >= 1) m.tr = null; } if(m.k === 'w' || m.dead){ m.o -= dt * (m.dead ? 5 : 0.9); } }); A.p = A.p.filter(function(m){ return m.o > 0; }); if(w.flask) drift(dt);
    }
    function whole(v){ return Math.floor(v / ve() * X.N + 1e-9) > X.N ? Math.ceil(v / ve() * X.N - 1e-9) : v / ve() * X.N > X.N + 1e-9 ? Math.ceil(v / ve() * X.N - 1e-9) : Math.floor(v / ve() * X.N + 1e-9); } // as X.drawn counts them
    function landed(){ return (W().s.kind === 'sa' ? X.N - free('l').length : free('r').length) + free('x').length; }
    function land(g){ // one titrant particle is in: it takes (or gives) a proton, or finds nobody
      var w = W(), L = free('l'), x = G.f.x, y = levelY(level()) + G.u * 2, m = null, b = 1e9; if(g.t && !g.t.dead && g.t.k === 'l') m = g.t; else L.forEach(function(q){ var d = Math.hypot(q.x - x, q.y - y); if(d < b){ b = d; m = q; } });
      if(!m){ A.p.push(born('x', w.tit, x + (rnd() - 0.5) * 30, y)); return; } m.hold = false; var wa = born('w', 'H_2O', m.x + G.u * 2.2, m.y - G.u * 1.4); A.p.push(wa); m.tr = 0; m.to = w.s.kind === 'wb' ? 1 : -1; m.R = 0; if(w.s.kind === 'sa'){ m.k = 'w'; m.f = 'H_2O'; } else { m.k = 'r'; m.f = w.nm[1]; }
    }
    function back(){ // taking titrant out again: the newest changes go back
      var w = W(), d = X.drawn(w.s, A.v), L; L = free('x'); while(L.length > d.extra) L.pop().dead = true; if(w.s.kind === 'sa'){ L = free('l'); for(var i = L.length; i < d.left; i++){ var q = spot(); A.p.push(born('l', w.nm[0], q[0], q[1])); } } else { L = free('r'); while(L.length > d.made){ var m = L.pop(); m.k = 'l'; m.f = w.nm[0]; m.R = 0; m.tr = null; } }
    }
    function enter(){ W0 = null; A.auto = false; A.go = []; A.mark = S.q && S.q.done ? 0 : 1; if(!(S.q && S.q.done && !S.q.p.set && W().flask)){ A.v = target(); if(S.q) A.max = 0; else if(tab === 'weak') A.max = W().max; else A.max = Math.max(A.v, 0); } else A.max = 0; A.fresh = true; }
    function still(){ A.auto = false; A.v = target(); A.max = Math.max(A.max, A.v); A.mark = 1; fill(); }
    function calm(){ var w = W(); return !w.flask || Math.abs(A.v - target()) < 1e-9 && !A.go.length && !A.auto; }

    /* ================================================================ paint */
    function drawBg(c){ room(c, G.H + 9); [G.F, G.C].forEach(function(r, i){ if(r) sheet(c, r[0], r[1], r[2], r[3], G.nar ? 12 : 18, i ? P.sheet : dark() ? '#1E2E38' : '#F6FAFC'); }); }
    function draw(c){ if(A.fresh){ A.fresh = false; fill(); place(); } if(G.F) flask(c); if(G.C){ W().two ? twoCurves(c) : curve(c); if(W().strip) strip(c); } }
    function molecule(c, m, al){
      var u = G.u, co = Math.cos(m.a), si = Math.sin(m.a), L = SHAPE[m.f], ch = /\^(\d*[+-])$/.exec(m.f), tint = { l: P.lb, r: P.rb, x: P.xb }[m.k]; if(tint){ c.globalAlpha = al * 0.9; c.fillStyle = tint; c.beginPath(); c.arc(m.x, m.y, Math.min(radius(m), 2.75) * u * 1.02, 0, 7); c.fill(); c.globalAlpha = 1; }
      L.forEach(function(q){ var x = q[1], y = q[2], e = q[0], z = 1; if(e === 'h' && m.tr != null && m.to > 0){ var t = ease(m.tr); x = mix(2.4, x, t); y = mix(-1.6, y, t); } ball(c, m.x + (x * co - y * si) * u, m.y + (x * si + y * co) * u, EL[e][3] * u * z, EL[e], al); });
      if(m.tr != null && m.to < 0){ var t2 = ease(m.tr); ball(c, m.x + mix(1.9, 2.3, t2) * u, m.y + mix(0.6, -1.0, t2) * u, EL.h[3] * u, EL.h, al); }
      if(ch){ var r = clamp(u * 0.78, 5, 8.5), bo = Math.max(Math.min(radius(m), 2.4) * u, radius(m) * u * 0.6 + r * 0.95) * 0.74, bx = m.x + bo, by = m.y - bo; c.globalAlpha = al; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#44525C'; c.stroke(); c.strokeStyle = '#0B1B33'; c.lineWidth = Math.max(1.4, r * 0.28); c.beginPath(); c.moveTo(bx - r * 0.5, by); c.lineTo(bx + r * 0.5, by); if(ch[1] === '+'){ c.moveTo(bx, by - r * 0.5); c.lineTo(bx, by + r * 0.5); } c.stroke(); c.globalAlpha = 1; }
    }
    function glassPath(c, y){ var f = G.f, i, n = 12, yy; c.beginPath(); c.moveTo(f.x - half(y), y); for(i = 0; i <= n; i++){ yy = mix(Math.max(y, f.y0), f.y1 - 14, i / n); c.lineTo(f.x - half(yy), yy); } c.quadraticCurveTo(f.x - f.bw - 1, f.y1, f.x - f.bw + 14, f.y1); c.lineTo(f.x + f.bw - 14, f.y1); c.quadraticCurveTo(f.x + f.bw + 1, f.y1, f.x + half(f.y1 - 14), f.y1 - 14); for(i = n; i >= 0; i--){ yy = mix(Math.max(y, f.y0), f.y1 - 14, i / n); c.lineTo(f.x + half(yy), yy); } c.lineTo(f.x + half(y), y); }
    function flask(c){
      var F = G.F, f = G.f, nar = G.nar, w = W(), lv = levelY(level()), g, sz = nar ? 13 : 16, d = X.drawn(w.s, A.v), wb = w.s.kind === 'wb', sa = w.s.kind === 'sa'; c.save(); rr(c, F[0], F[1], F[2], F[3], nar ? 12 : 18); c.clip();
      glassPath(c, lv); c.closePath(); g = c.createLinearGradient(0, lv, 0, f.y1); g.addColorStop(0, P.water); g.addColorStop(1, P.water2); c.fillStyle = g; c.fill(); c.strokeStyle = dark() ? 'rgba(160,215,240,.55)' : 'rgba(60,130,165,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x - half(lv), lv); c.lineTo(f.x + half(lv), lv); c.stroke();
      c.save(); glassPath(c, f.yn); c.closePath(); c.clip(); A.p.forEach(function(m){ molecule(c, m, clamp(m.o, 0, 1) * (m.k === 'w' ? 0.75 : m.k === 's' ? 0.55 : 1)); }); c.restore();
      // the buret tip, and what falls from it
      var tw = clamp(f.nk * 0.32, 5, 11), ty = f.yn - (nar ? 4 : 8), by = F[1] - 2; c.fillStyle = dark() ? 'rgba(200,230,242,.28)' : 'rgba(196,226,236,.85)'; c.strokeStyle = P.glass; c.lineWidth = 1.8; c.beginPath(); c.moveTo(f.x - tw, by); c.lineTo(f.x - tw, mix(by, ty, 0.6)); c.lineTo(f.x - 2, ty); c.lineTo(f.x + 2, ty); c.lineTo(f.x + tw, mix(by, ty, 0.6)); c.lineTo(f.x + tw, by); c.closePath(); c.fill(); c.stroke(); txt(c, f.x + tw + 8, F[1] + (nar ? 11 : 16), wb ? 'HCl' : 'NaOH', { s: nar ? 12 : 14.5, w: 900, al: 'left', fg: P.x, halo: true });
      A.go.forEach(function(q){ if(q.u <= 0) return; if(!q.t || q.t.dead || q.t.k !== 'l'){ q.t = null; var L = free('l').filter(function(m){ return !m.hold; }), b = 1e9; L.forEach(function(m){ var D = Math.hypot(m.x - f.x, m.y - lv); if(D < b){ b = D; q.t = m; } }); if(q.t) q.t.hold = true; } var x2 = q.t ? q.t.x : f.x + (q.sx - f.x) * 3, y2 = q.t ? q.t.y - G.u : lv + G.u * 3, k = q.u, e = clamp(k / 0.45, 0, 1), x, y; if(k < 0.45){ x = q.sx; y = mix(ty, lv + G.u, e * e); } else { e = ease((k - 0.45) / 0.55); x = mix(q.sx, x2, e); y = mix(lv + G.u, y2, e); } molecule(c, { k: 'x', f: w.tit, x: x, y: y, a: q.a, R: 0 }, clamp(k * 6, 0, 1)); });
      glassPath(c, f.yn); c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.glass; c.lineJoin = 'round'; c.stroke(); c.lineWidth = nar ? 4 : 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x - f.nk - 4, f.yn); c.lineTo(f.x - f.nk + 1, f.yn); c.moveTo(f.x + f.nk - 1, f.yn); c.lineTo(f.x + f.nk + 4, f.yn); c.stroke();
      // how many of each, on the wall beside the neck
      var hid = S.q && !S.q.done && !S.q.p.set, x0 = F[0] + (nar ? 7 : 14), y0 = F[1] + (nar ? 15 : 24), L = []; if(d.left || sa || !hid && !d.made) L.push([d.left + ' ' + w.nm[0], P.lb, P.l]); if(!sa && d.made) L.push([d.made + ' ' + w.nm[1], P.rb, P.r]); if(d.extra) L.push([d.extra + ' extra ' + w.tit, P.xb, P.x]); L.forEach(function(q, i){ tag(c, x0, y0 + i * sz * 1.85, q[0], { s: sz, bg: q[1], fg: q[2], al: 'left' }); });
      if(!(S.q && !S.q.done)) tag(c, F[0] + F[2] - (nar ? 7 : 14), y0, 'pH ' + X.f2(X.pH(w.s, A.v)), { s: nar ? 15 : 20, bg: P.pb, fg: P.ph, al: 'right' }); c.restore();
    }
    /* ---- the curve and the amounts, on one volume axis */
    function axes(c){
      var g = G.c, nar = G.nar, ts = nar ? 12 : 14, v, w = W(), dx = w.max > 45 ? 10 : 5, big = !w.strip; c.lineWidth = 1; for(v = 0; v <= 14; v += big && !nar ? 1 : 2){ var y = G.py(v); c.strokeStyle = P.grid; c.lineWidth = v % 2 ? 0.7 : 1; c.beginPath(); c.moveTo(g.X0, y); c.lineTo(g.X1, y); c.stroke(); if(v % 2 === 0 && !((v === 6 || v === 8) && G.py(6) - G.py(7) < 14)) txt(c, g.X0 - 7, y, String(v), { s: ts, w: 700, al: 'right' }); } var y7 = G.py(7); c.strokeStyle = P.ref; c.lineWidth = 1.6; c.beginPath(); c.moveTo(g.X0, y7); c.lineTo(g.X1, y7); c.stroke(); txt(c, g.X0 - 7, y7, '7', { s: ts, w: 900, al: 'right', halo: P.sheet });
      var minor = big && !kV.el.hidden === false ? 1 : dx; for(v = 0; v <= w.max + 1e-6; v += minor){ var x = G.vx(v), m = Math.abs(v / dx - Math.round(v / dx)) < 1e-6; c.strokeStyle = P.grid; c.lineWidth = m ? 1 : 0.6; c.beginPath(); c.moveTo(x, g.Y0); c.lineTo(x, g.Y1); c.stroke(); }
      c.strokeStyle = P.lab; c.lineWidth = 2; c.beginPath(); c.moveTo(g.X0, g.Y1 - 4); c.lineTo(g.X0, g.Y0); c.lineTo(g.X1, g.Y0); c.stroke(); txt(c, G.C[0] + 10, G.C[1] + (nar ? 12 : 19), 'pH', { s: nar ? 14 : 18, w: 900, al: 'left', fg: P.ph });
      var knob = !kV.el.hidden, yy = w.strip ? g.S0 + (nar ? 10 : 14) : g.Y0 + (knob ? (nar ? 42 : 51) : 13); if(!w.strip && knob) yy = Math.min(yy, G.C[1] + G.C[3] - 8); for(v = 0; v <= w.max + 1e-6; v += dx) if(!(v > w.max - dx * 0.7 && v < w.max) && !(w.strip && G.vx(v) > G.C[0] + G.C[2] - (nar ? 38 : 46))) txt(c, G.vx(v), yy, String(v), { s: ts, w: 700 });
      txt(c, w.strip ? G.C[0] + G.C[2] - 8 : (g.X0 + g.X1) / 2, w.strip ? yy : knob ? g.Y1 - (nar ? 12 : 19) : yy + (nar ? 15 : 21), w.strip ? 'mL' : 'mL of ' + (w.s && w.s.kind === 'wb' ? 'HCl' : 'NaOH') + ' added', { s: nar ? 12.5 : 15, w: 900, al: w.strip ? 'right' : '', halo: P.sheet });
    }
    function trace(c, sy, to, col, lw){ var n = 0, E = X.veq(sy), pts = [], v; for(v = 0; v <= to; v += W().max / 160) pts.push(v); [-0.6, -0.3, -0.15, -0.07, -0.03, -0.01, 0, 0.01, 0.03, 0.07, 0.15, 0.3, 0.6].forEach(function(q){ v = E + q * E / 25; if(v < to) pts.push(v); }); pts.push(to); pts.sort(function(a, b){ return a - b; }); c.beginPath(); pts.forEach(function(q){ c[n++ ? 'lineTo' : 'moveTo'](G.vx(q), G.py(X.pH(sy, q))); }); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
    function dot(c, v, sy, col, big){ c.beginPath(); c.arc(G.vx(v), G.py(X.pH(sy, v)), G.nar ? (big ? 7.5 : 5) : big ? 10 : 7, 0, 7); c.fillStyle = big ? '#fff' : col; c.fill(); c.lineWidth = big ? 4 : 2; c.strokeStyle = big ? col : P.sheet; c.stroke(); }
    function curve(c){
      axes(c); var w = W(), sy = w.s, nar = G.nar, E = ve(), g = G.c, q = S.q, sz = nar ? 12.5 : 15.5, sa = sy.kind === 'sa', wb = sy.kind === 'wb', upto = w.whole ? w.max : A.max, at = q && q.p.set ? (q.done ? q.p.way : S.st.v) : q && q.p.type === 'read' ? null : A.v, seenEq = upto >= E - 1e-9 && (!q || w.marks);
      c.save(); rr(c, G.C[0], G.C[1], G.C[2], G.C[3], 12); c.clip(); if(w.ref){ trace(c, { kind: 'sa', C: 0.1, V: 25, Ct: 0.1 }, w.max, P.ref, nar ? 2.5 : 3.5); txt(c, G.vx(23.6), g.Y0 - (nar ? 8 : 12), 'a strong acid', { s: nar ? 11.5 : 14, w: 800, al: 'right', fg: P.mute }); }
      if(seenEq){ c.globalAlpha = q ? A.mark : 1; c.strokeStyle = P.r; c.lineWidth = 1.8; c.beginPath(); c.moveTo(G.vx(E), g.Y1 - 2); c.lineTo(G.vx(E), w.strip ? g.S0 : g.Y0); c.stroke(); c.globalAlpha = 1; }
      if(upto > 0) trace(c, sy, upto, P.lab, nar ? 3 : 4); if(at != null){ c.strokeStyle = P.ph; c.lineWidth = 2; c.beginPath(); c.moveTo(G.vx(at), G.py(X.pH(sy, at))); c.lineTo(G.vx(at), w.strip ? g.S0 : g.Y0 + g.kn * 0.5); c.stroke(); }
      if(!sa && upto >= E / 2 - 1e-9 && (!q || w.marks) && !(tab === 'weak' && !q)){ dot(c, E / 2, sy, P.l); mark(c, E / 2, sy, 'halfway: pH = pKa', P.l, P.lb, wb ? -1 : 1); } if(seenEq){ dot(c, E, sy, P.r); var pe = X.pH(sy, E); var et = nar ? 'all reacted' : 'all reacted: pH ' + X.f2(pe), er = G.vx(E) + 12 + fw(c, et, sz, 900) + sz * 1.2 < G.C[0] + G.C[2] - 4; tag(c, G.vx(E) + (er ? 12 : -12), G.py(pe) + (er ? 0 : (wb ? 1 : -1) * sz * 0.9), et, { s: sz, bg: P.rb, fg: P.r, al: er ? 'left' : 'right' }); }
      if(tab === 'weak' && !q){ var l = X.like(sy.pKa), yk = G.py(X.pH(sy, 12.5)); tag(c, G.vx(12.5) + (nar ? 25 : 32), yk + (nar ? 15 : 24), 'pKa ' + X.f1(sy.pKa) + (l && !nar ? ', like ' + l : ''), { s: sz, bg: P.lb, fg: P.l, al: 'left', in: [g.X0 + 4, G.vx(E) - 5] }); }
      if(at != null) dot(c, at, sy, P.ph, true); c.restore();
    }
    function mark(c, v, sy, t, fg, bgc, side){ tag(c, G.vx(v) - 6, G.py(X.pH(sy, v)) - side * (G.nar ? 21 : 28), t, { s: G.nar ? 12 : 15, bg: bgc, fg: fg, in: [G.c.X0 + 4, G.vx(ve()) - 8] }); }
    function strip(c){
      var g = G.c, w = W(), E = ve(), nar = G.nar, y0 = g.S0, y1 = g.S1 + 4, X0 = g.X0, xe = G.vx(E), xm = G.vx(w.max), top = y1, yh = mix(y0, y1, Math.min(1, (w.max - E) / E)), sa = w.s.kind === 'sa', sz = nar ? 12 : 15; function tri(p, col){ c.beginPath(); p.forEach(function(q, i){ c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fillStyle = col; c.fill(); }
      c.fillStyle = P.sheet; c.fillRect(X0, y1 - 2, xm - X0, y0 - y1 + 2); if(!sa){ tri([[X0, y1], [xe, y0], [xe, y1]], P.rb); tri([[xe, y1], [xm, y1], [xm, y0], [xe, y0]], P.rb); } tri([[X0, y1], [xe, y0], [X0, y0]], P.lb); tri([[xe, y0], [xm, yh], [xm, y0]], P.xb);
      c.strokeStyle = P.sheetS; c.lineWidth = 1.5; c.strokeRect(X0, y1, xm - X0, y0 - y1); var ym = y0 - sz * 0.75; txt(c, X0 + 7, ym, w.nm[0], { s: sz, w: 900, al: 'left', fg: P.l }); if(!sa) txt(c, xe - 7, y1 + sz * 0.8, w.nm[1], { s: sz, w: 900, al: 'right', fg: P.r }); if(xm - xe > 40) txt(c, xm - 6, ym, w.tit, { s: sz, w: 900, al: 'right', fg: P.x });
      var at = S.q && S.q.p.set ? S.q.p.way : A.v; c.strokeStyle = P.ph; c.lineWidth = 2.5; c.beginPath(); c.moveTo(G.vx(at), g.Y0); c.lineTo(G.vx(at), y0); c.stroke(); if(!nar){ c.save(); c.translate(G.C[0] + 17, (y0 + y1) / 2); c.rotate(-Math.PI / 2); txt(c, 0, 0, 'in the flask', { s: 13, w: 800, fg: P.mute }); c.restore(); }
    }
    function twoCurves(c){ axes(c); var q = S.q, nar = G.nar; W().two.forEach(function(t, i){ var col = TWO[i][dark() ? 1 : 0], win = q.done && q.p.answer === t.n; c.globalAlpha = q.done && !win && q.p.answer !== '=' ? 0.45 : 1; trace(c, t.s, W().max, col, (nar ? 3 : 4) + (win ? 2 * A.mark : 0)); var lv = W().max * 0.17, pa = X.pH(t.s, lv), pb = X.pH(W().two[1 - i].s, lv); txt(c, G.vx(lv), G.py(pa) + (nar ? 14 : 20) * (pa < pb || pa === pb && i ? 1 : -1), t.n, { s: nar ? 16 : 21, w: 900, fg: col, halo: P.sheet }); if(q.done){ c.globalAlpha = A.mark; if(q.p.ask === 'conc' || q.p.ask === 'vol' || q.p.ask === 'eqph') dot(c, t.ve, t.s, col); else if(t.s.kind === 'wa') dot(c, t.ve / 2, t.s, col); } c.globalAlpha = 1; }); }

    /* ---- words */
    function wordsKey(){ var d = W().flask ? X.drawn(W().s, A.v) : 0; return JSON.stringify([S.st, tab, S.mode, d, calm(), W().flask ? X.stage(W().s, A.v) : 0, Math.round(A.v * 2), S.q && [S.q.seed, S.q.done]]); }
    function chain(){ return tab === 'weak' ? X.chainWeak(S.st.pKa) : X.chain(S.st.f, A.v); }
    function aria(){
      var w = W(), q = S.q, pl = function(t){ return String(t).replace(/[_^]/g, ''); }; if(w.two) return 'Two titration curves. ' + w.two.map(function(t){ return 'Acid ' + t.n + ' starts at pH ' + X.f1(X.pH(t.s, 0)) + ', reads ' + X.f1(X.pH(t.s, t.ve / 2)) + ' at ' + X.ml(t.ve / 2) + ' milliliters, and is steepest at ' + X.ml(t.ve) + ' milliliters, around pH ' + X.f1(X.pH(t.s, t.ve)); }).join('. ') + '.';
      if(q && q.p.type === 'read') return 'A titration curve. pH at some volumes in milliliters: ' + [0, 0.25, 0.5, 0.75, 0.9, 1, 1.1, 1.5].map(function(k){ return X.ml(k * q.p.ve) + ': ' + X.f1(X.pH(w.s, k * q.p.ve)); }).join(', ') + '.';
      var d = X.drawn(w.s, A.v), L = 'In the flask: ' + d.left + ' ' + pl(w.nm[0]) + (w.s.kind === 'sa' ? '' : ', ' + d.made + ' ' + pl(w.nm[1])) + (d.extra ? ', ' + d.extra + ' extra ' + pl(w.tit) : '') + '. '; if(!q || q.done) L += X.ml(A.v) + ' milliliters added, pH ' + X.f2(X.pH(w.s, A.v)) + '.'; else if(q.p.set) L += 'A titration curve, steepest at ' + X.ml(q.p.ve) + ' milliliters. Your mark is at ' + X.ml(S.st.v) + ' milliliters.'; return L;
    }

    /* ---- cues, tour, "?" */
    function knobAt(k){ return function(){ var n = k() && k().el.querySelector('.tk2-knob'); if(!n || !G) return [0, 0]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / G.W || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top + r.height / 2 - z.top) / f]; }; }
    function knobEl(k){ return k && !k.el.hidden && k.el.querySelector('.tk2-knob'); }
    var cueV = K.cue(layer, { key: 'gch-tl-v', text: 'Drag to add NaOH', side: 'above', at: function(){ var p = knobAt(function(){ return kV; })(); return [p[0] + (G && G.nar ? 116 : 122), p[1] - 14]; } }), cueK = K.cue(layer, { key: 'gch-tl-k', text: 'Drag up: weaker acid', side: 'above', at: function(){ var p = knobAt(function(){ return kK; })(); return [p[0] + (G && G.nar ? 10 : 0), p[1] - (G && G.nar ? 40 : 52)]; } }), cues = [cueV, cueK];
    function cueFor(){ if(S.q) return; if(tab === 'flask'){ if(S.st.f !== 'wb' && !S.st.v) cueV.show(); } else cueK.show(); }
    var tour = K.tour({ key: 'gch-tl', label: 'Show me how', steps: [
      { id: 'v', text: 'Drag this to add titrant. Each bit takes one proton in the flask.', target: function(){ return knobEl(kV) || scene; } },
      { id: 'strip', text: 'The colors under the curve show what is in the flask at each volume.', target: function(){ return scene; } },
      { id: 'pick', text: 'Then try a strong acid, or a weak base.', target: function(){ return picks.hidden ? scene : picks; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function reference(){
      return '<h3 class="ls-title-l">Ask what is in the flask</h3>' + T.dataTable(['Point', 'Weak acid HA', 'How to get the pH'], [['Start', 'HA', '√(<i>K</i><sub>a</sub><i>C</i>)'], ['Before', 'HA and A<sup>−</sup>', 'p<i>K</i><sub>a</sub> + log(A<sup>−</sup>/HA)'], ['Halfway', 'equal amounts', 'p<i>K</i><sub>a</sub>'], ['Equivalence', 'A<sup>−</sup>', 'weak base, <i>K</i><sub>b</sub> = <i>K</i><sub>w</sub>/<i>K</i><sub>a</sub>'], ['After', 'A<sup>−</sup> and extra OH<sup>−</sup>', 'the extra OH<sup>−</sup>']], 'Weak acid with strong base') + '<p>With a weak base everything is mirrored. With a strong acid nothing is left at the equivalence point that reacts with water, so the pH is 7.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Blue is what has not reacted yet, orange is what it turns into, and purple is titrant that found nothing to react with. The proton that moves is yellow. The lower graph shows the same three amounts along the same volume axis.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>In Explore the flask holds 25.0 mL of 0.100 M sample and the titrant is 0.100 M. Each of the 20 drawn particles stands for 0.125 mmol. One real drop is much less than one drawn particle, so the last one goes just at the equivalence point.</p><p>The other ion of the titrant (Na<sup>+</sup> or Cl<sup>−</sup>) and most of the water are not drawn. A weak acid also lets go of a few protons by itself. At the start that is about 1 in 75 for acetic acid, too few to show here. The meter counts them. The liquid rises, but not to scale.</p>';
    }

    /* ---- Test yourself hooks */
    function qState(p){ return { v: p.set ? 0 : null }; }
    function qValue(){ return S.st.v > 0 || S.q.moved ? S.st.v : S.q.p.k === 0 ? 0 : null; }
    function qDone(p){ A.mark = 0; W0 = null; A.v = p.set ? p.way : 0; }
    function probe(){ var w = W(); return { v: A.v, target: target(), l: free('l').length, r: free('r').length, x: free('x').length, go: A.go.length, d: w.flask ? X.drawn(w.s, A.v) : null, ve: w.s ? ve() : 0, inside: !G || !G.f || A.p.every(function(m){ return m.y > levelY(level()) - 2 && m.y < G.f.y1 && Math.abs(m.x - G.f.x) < half(m.y) + 1; }) }; }

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', PX + '-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = qState(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', PX + '-form'), msg = el('div', PX + '-msg'), sol = el('ol', PX + '-sol'), act = el('div', PX + '-act'), ops = [], inp = null, set = !!p.set;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', PX + '-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', PX + '-op', '<input type="radio" name="' + PX + '-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.cell){ var lb = el('label', PX + '-num', '<span>' + p.label + '</span><span class="' + PX + '-in"><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"><b>' + (p.unit || '') + '</b></span>'); inp = lb.querySelector('input'); form.appendChild(lb); inp.addEventListener('input', clear); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ' + PX + '-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (set || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = clear;
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, set ? qValue() : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ inp.disabled = true; inp.closest('label').hidden = true; }
        qDone(p, shown); q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.answerText || p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', PX + '-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('generalchemistry-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); show(S.st); if(K.reduced()) fade(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; hideCues(); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cueFor(); }
      refHtml(); if(user) T.event('generalchemistry-tool-mode', { tool: ID, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', PX + '-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX[tab]); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cueFor();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ SPR = {}; layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__tl = { S: S, A: A, G: function(){ return G; }, calm: calm, tab: function(){ return tab; }, more: probe };
  });
})();
