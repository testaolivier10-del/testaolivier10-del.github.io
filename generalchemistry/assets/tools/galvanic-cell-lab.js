/* Galvanic Cell Lab (generalchemistry/tools/galvanic-cell-lab.html): docs/tools-v2-galvanic-cell-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: electrons go through the wire, ions through the bridge, and the two metals set the voltage.
   Run the cell: one event at a time an atom leaves the anode, its electrons run through the lamp, an ion lands on the cathode, and ions
   of the bridge make up the charge. Without a bridge the charge stays and stops everything. Pick the metals: two marks on a ladder of
   potentials drawn to scale; the gap is the voltage, the lower one gives.

   S.st is what is set: { l, r, on, link, pair }. A is what has happened; the charge, the counts and the words are read from A's particles.
   Model: GchMath.galvanicCellLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.galvanicCellLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'galvanic-cell-lab', PX = 'gc';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // each metal as light, middle, dark; its solution; X is the unknown of the problems
  var MET = { Mg: ['#F6F8F9', '#C3CCD1', '#6E7880'], Al: ['#F2F4F8', '#B4BECB', '#626E7E'], Zn: ['#DDEAF2', '#8FA9BB', '#435C6C'], Fe: ['#CFC6BC', '#8E8175', '#443A31'], Cd: ['#E9EDF4', '#A7B1C4', '#566076'], Sn: ['#EFF1E6', '#B8BFA6', '#666D52'], Pb: ['#AFB7C4', '#6C7688', '#333A47'], Cu: ['#F9C39B', '#C96F37', '#6B320F'], Ag: ['#FFFFFF', '#D9DDE2', '#838B95'], X: ['#E3CCF7', '#8E55C2', '#43206A'] };
  var SOL = { Cu: [58, 134, 214], Fe: [140, 190, 140], Ag: [190, 205, 215] }, K1 = ['#E6D0FA', '#9A5FCE', '#4C2475'], NB = ['#8FB4FF', '#2F62D0', '#15337A'], OB = ['#FF8A78', '#D8321F', '#7F150A'], CLB = ['#A8E58A', '#3E9E35', '#1C5718'], EB = ['#FFF6B8', '#FFD23B', '#9A7400'];
  var LIGHT = { room0: '#EDF3F5', room1: '#D8E3E8', bench: '#C9B08A', bench2: '#A98C61', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', sheet: '#FFFEF8', sheetS: '#A9B8C1', mute: '#4E5D68', grid: '#DDE5E9', glass: '#7E99A6', tube: 'rgba(214,226,232,.75)', wire: '#4A555E', a: '#9A4708', ab: '#FFDDB8', c: '#0A5F8A', cb: '#CBE6F4', v: '#1F6A3C', vb: '#DCEFE2', n: '#4E5D68', nb: '#F1F4F5', bad: '#A3161B', badb: '#FFDAD6', gap: 'rgba(255,205,80,.35)' };
  var DARK = { room0: '#1C2A33', room1: '#142029', bench: '#5A4A33', bench2: '#3F3424', lab: '#F3F5F4', halo: 'rgba(12,20,26,.88)', sheet: '#1B2831', sheetS: '#5A6D79', mute: '#B8C5CD', grid: '#2B3C47', glass: '#8FA9B6', tube: 'rgba(120,145,160,.4)', wire: '#AEBBC4', a: '#FFBE86', ab: '#5C3A17', c: '#8FD0F2', cb: '#1D4960', v: '#9BDDB2', vb: '#1F4030', n: '#B8C5CD', nb: '#22333D', bad: '#FFB4AC', badb: '#5E2022', gap: 'rgba(255,205,80,.2)' };

  T.mount(ID, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var TABS = [{ value: 'run', label: 'Run the cell', short: 'Run it' }, { value: 'pair', label: 'Pick the metals', short: 'Metals' }], tab = 'run';
    var WHY = { run: 'Close the switch, then take the salt bridge away', pair: 'Swap the metals and see what sets the voltage' };
    var EX = { run: { l: 'Zn', r: 'Cu', on: false, link: 'salt' }, pair: { l: 'Zn', r: 'Cu', on: true, link: 'salt', pair: true } };
    var S = { mode: 'explore', q: null, st: EX.run }, G = null, P = LIGHT, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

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
    function kase(){ // the cell that stands on the bench, whether its ladder shows, and what may be told already
      var q = S.q, p = q && q.p, d = q && q.done, st = S.st, o = { l: st.l, r: st.r, link: st.link, on: st.on, pair: !!st.pair, told: true, lim: 'ion', an: 'NO_3^-', cat: 'K^+' }; if(!q) return o;
      o.told = d; o.quiz = p.type; if(p.type === 'salt'){ o.hide = !d; if(d){ o.an = /NO_3$/.test(p.answer) ? 'NO_3^-' : 'Cl^-'; o.cat = /^Na/.test(p.answer) ? 'Na^+' : /^NH/.test(p.answer) ? 'NH_4^+' : 'K^+'; } } if(p.type === 'stop' && d) o.lim = p.answer; return o;
    }
    var C0 = null; function Q(){ return C0 || (C0 = kase()); }
    function cell(){ var o = Q(); if(o.l === 'X' || o.r === 'X'){ var p = S.q.p, k = o.r, up = p.up; return { l: 'X', r: k, V: p.gap, an: up ? k : 'X', ca: up ? 'X' : k, side: up ? 1 : -1, q: 2, a: 1, c: 1 }; } return X.cell(o.l, o.r); }
    function num(k){ return k === 'X' ? 2 : X.met(k).n; }
    function ion(k){ return k === 'X' ? 'X ion' : X.ionT(k); }
    function pot(k){ return k === 'X' ? S.q.p.x : X.met(k).E; }
    var LINKS = [{ value: 'salt', label: 'Salt bridge' }, { value: 'wire', label: 'Metal wire' }, { value: 'none', label: 'Nothing' }];
    function pickList(){ if(tab !== 'run') return null; var L = LINKS.slice(); L.name = 'Between the beakers'; return L; }
    function pickNow(){ return S.st.link; }
    function onPick(v){ if(S.st.link === v) return; S.st.link = v; tour.did('pick'); changed(); drawPicks(); }
    function changed(){ wordKey = ''; C0 = null; label(); if(K.reduced()){ still(); words(); paint(); } else { words(); run(); } }
    var bOn = pill('is-main', '', 'Close the switch', function(){ first(); if(how() === 'dead'){ fresh(); S.st.on = true; } else S.st.on = !S.st.on; tour.did('on'); changed(); });
    var bNew = pill('is-again', 'again', 'Fresh cell', function(){ first(); fresh(); changed(); });
    function label(){ var t = how() === 'dead' ? 'Fresh cell' : S.st.on ? 'Open the switch' : 'Close the switch'; if(bOn.getAttribute('aria-label') === t) return; bOn.setAttribute('aria-label', t); bOn.title = t; bOn.querySelector('span').textContent = t; }

    /* ---- the two marks on the ladder */
    var kL = null, kR = null, IDX = X.RUNGS;
    function mk(side){
      var key = side ? 'r' : 'l'; return K.handle(layer, { key: 'gch-gc-' + key, chip: false, label: 'Metal in the ' + (side ? 'right' : 'left') + ' beaker', min: 0, max: IDX.length - 1, step: 1, value: side ? 4 : 1, dir: function(){ return 90; },
        at: function(v){ return G && G.D ? [side ? G.D.x1 : G.D.x0, G.D.py(X.met(IDX[v]).E)] : [0, 0]; }, pick: function(x, y){ var b = 0, d = 1e9; IDX.forEach(function(k, i){ var e = Math.abs(G.D.py(X.met(k).E) - y); if(e < d){ d = e; b = i; } }); return b; },
        valuetext: function(v){ var m = X.met(IDX[v]); return m.name + ', ' + X.E0(m.k); }, onInput: function(v){ first(); S.st[key] = IDX[v]; if(S.q){ S.q.mv = true; S.q.touched(); } tour.did(key); C0 = null; bg = null; fresh(true); changed(); } });
    }
    function controls(){
      if(!kL){ kL = mk(0); kL.el.classList.add('is-l'); kR = mk(1); kR.el.classList.add('is-r'); } var q = S.q, on = q ? q.p.type === 'build' && !q.done : tab === 'pair'; [kL, kR].forEach(function(k){ k.el.hidden = !on; }); if(on){ kL.value(Math.max(0, IDX.indexOf(S.st.l))); kR.value(Math.max(0, IDX.indexOf(S.st.r))); } bOn.hidden = bNew.hidden = !!q || tab !== 'run'; label();
    }

    /* ================================================================ layout */
    function ladder(){ var q = S.q; return q ? q.p.type === 'volt' || q.p.type === 'build' : tab === 'pair'; }
    function qHeight(ph){ return ladder() ? (ph ? 540 : 640) : ph ? 390 : 460; }
    function geo(g){
      C0 = null; var W = g.W, H = g.H, p = g.pad, nar = g.nar, lad = ladder(), F, D = null; if(!lad) F = [p, p, W - 2 * p, H - 2 * p]; else if(g.stk || W < 860 && H > 600){ var fh = Math.round(H * 0.53); F = [p, p, W - 2 * p, fh - p]; D = [p, fh + (nar ? 6 : 12), W - 2 * p, H - fh - p - (nar ? 6 : 12)]; } else { var w1 = Math.round((W - 3 * p) * 0.55); F = [p, p, w1, H - 2 * p]; D = [2 * p + w1, p, W - 3 * p - w1, H - 2 * p]; }
      g.F = F; var top = !S.q && tab === 'run' ? (nar ? 58 : 66) : nar ? 20 : 30, foot = nar ? 50 : 64, base = F[1] + F[3] - foot, room1 = base - F[1] - top, gp = clamp(F[2] * 0.09, 18, 90), bw = Math.min((F[2] - gp - (nar ? 18 : 44)) / 2, room1 * 1.4), bh = Math.min(room1 * 0.68, bw * 1.45), cx1 = F[0] + F[2] / 2;
      g.base = base; g.bw = bw; g.bh = bh; g.nw = nar; g.cx = cx1; g.B = [0, 1].map(function(i){ var x = i ? cx1 + gp / 2 : cx1 - gp / 2 - bw; return { x: x, y: base - bh, w: bw, h: bh, ly: base - bh * 0.82 }; });
      g.sw = clamp(bw * 0.13, 17, 36); g.lr = clamp(bh * 0.13, 15, 34); g.yw = Math.max(F[1] + top + (nar ? 10 : 14), base - bh * 1.62, F[1] + g.lr + 8); g.lamp = [cx1, g.yw]; g.u = clamp(Math.sqrt(bw * bh * 0.8 / 26) * 0.25, nar ? 5.6 : 6.4, 13);
      g.S = [0, 1].map(function(i){ var b = g.B[i], x = i ? b.x + b.w * 0.88 - g.sw / 2 : b.x + b.w * 0.12 + g.sw / 2; return { x: x, y0: b.y - bh * 0.24, y1: base - bh * 0.13, inx: i ? -1 : 1 }; });
      var lx = g.B[0].x + bw * 0.8, rx = g.B[1].x + bw * 0.2, yb = Math.max(g.B[0].y - bh * 0.17, g.yw + g.lr + g.u * 1.65 + (nar ? 16 : 24)), dn = g.B[0].ly + bh * 0.2; g.T = { x0: lx, x1: rx, y: yb, dn: dn, r: Math.min(26, (rx - lx) * 0.3), w: clamp(g.u * 3.3, 19, 40) }; g.T.len = 2 * (dn - yb) + rx - lx;
      if(D){ var n1 = nar ? 26 : 40, y0 = D[1] + (nar ? 32 : 46), y1 = D[1] + D[3] - (nar ? 16 : 26); g.D = { R: D, x0: D[0] + n1, x1: D[0] + D[2] - n1, y0: y0, y1: y1, py: function(E){ return mix(y1, y0, (E + 2.45) / 3.6); } }; } else g.D = null;
      controls(); if(g.D && !kL.el.hidden){ kL.value(kL.value()); kR.value(kR.value()); }
      bOn.style.left = F[0] + (nar ? 6 : 12) + 'px'; bOn.style.top = bNew.style.top = F[1] + (nar ? 6 : 12) + 'px'; bNew.style.left = 'auto'; bNew.style.right = W - F[0] - F[2] + (nar ? 6 : 12) + 'px'; bNew.classList.add('is-icon');
    }
    function pathAt(P0, t){ var L = 0, i, d = []; for(i = 1; i < P0.length; i++){ d[i] = Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1]); L += d[i]; } t = clamp(t, 0, 1) * L; for(i = 1; i < P0.length; i++){ if(t <= d[i] || i === P0.length - 1){ var k = d[i] ? Math.min(1, t / d[i]) : 0; return [mix(P0[i - 1][0], P0[i][0], k), mix(P0[i - 1][1], P0[i][1], k)]; } t -= d[i]; } }
    function wireP(){ var g = G, a = g.S[0], b = g.S[1]; return [[a.x, a.y0 + 6], [a.x, g.yw], [b.x, g.yw], [b.x, b.y0 + 6]]; }
    function roadP(sd){ var g = G, p = wireP(); p = [[g.S[0].x, slotY(0, 2)]].concat(p, [[g.S[1].x, slotY(1, 2)]]); return sd < 0 ? p : p.reverse(); } // the electrons' road, from the anode
    function tubeP(){ var t = G.T; return [[t.x0, t.dn], [t.x0, t.y], [t.x1, t.y], [t.x1, t.dn]]; }
    function tubeAt(t, off){ var p = pathAt(tubeP(), t), q = pathAt(tubeP(), Math.min(1, t + 0.01)), o = pathAt(tubeP(), Math.max(0, t - 0.01)), dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1; return [p[0] - dy / d * off, p[1] + dx / d * off]; }
    function slotY(i, j){ var b = G.S[i], u = G.u; return b.y1 - u * 1.1 - j * u * 1.75; }
    function slot(i, j){ var b = G.S[i]; return [b.x + b.inx * (G.sw / 2 + G.u * 0.72), slotY(i, j)]; }

    /* ================================================================ what happens */
    var A = { p: [[], []], ev: null, k: 0, N: 0, glow: 0, sw: 0, lift: 0, nb: 0, cb: 0, t: 0, el: 0, mark: 1 }, rnd = M.rng(9), DUR = 2.5;
    function part(k, i, x, y){ var a = rnd() * 6.28; return { k: k, i: i, x: x, y: y, vx: Math.cos(a), vy: Math.sin(a) }; }
    function boxOf(i){ var b = G.B[i], u = G.u, s1 = G.S[i], x0 = b.x + u * 1.3, x1 = b.x + b.w - u * 1.3; if(i) x1 = s1.x - G.sw / 2 - u * 2.7; else x0 = s1.x + G.sw / 2 + u * 2.7; return [x0, b.ly + u * 1.5, x1, G.base - u * 1.5]; }
    function toss(i){ var b = boxOf(i); return [rnd(), rnd()]; void b; }
    function pos(m){ var b = boxOf(m.i); return [mix(b[0], b[2], m.x), mix(b[1], b[3], m.y)]; }
    function back(i, x, y){ var b = boxOf(i); return [clamp((x - b[0]) / (b[2] - b[0]), 0, 1), clamp((y - b[1]) / (b[3] - b[1]), 0, 1)]; }
    function fresh(keep){ // a new cell with the metals that are set
      C0 = null; var o = Q(), c = o.l && o.r ? cell() : { side: 0, c: 0, a: 0, q: 0 }, i, j; A.c = c; A.ev = null; A.k = 0; A.N = c.side && !o.pair && !ladder() ? Math.max(1, Math.floor(4 / c.c)) : 0; A.p = [[], []]; A.nb = A.cb = 2 + A.N * c.q; A.gone = 0; A.on = 0; if(!keep){ A.glow = 0; A.el = 0; } if(ladder() || o.pair) return;
      for(i = 0; i < 2; i++){ var k = i ? o.r : o.l, n = num(k), an = i ? c.side > 0 : c.side < 0, cnt = !c.side || !o.told ? 3 : an ? 2 : A.N * c.c + (o.lim === 'strip' ? 2 : 0), q; for(j = 0; j < cnt; j++){ q = toss(i); A.p[i].push(part(an ? 'a' : 'c', i, q[0], q[1])); } for(j = 0; j < cnt * n; j++){ q = toss(i); A.p[i].push(part('s', i, q[0], q[1])); } for(j = 0; j < 60; j++) drift(i, 0.05); }
    }
    function charge(i){ var o = Q(), c = A.c, z = 0; if(!c.side) return 0; A.p[i].forEach(function(m){ z += m.k === 's' || m.k === 'n' ? -1 : m.k === 'k' ? 1 : num(m.k === 'a' ? c.an : c.ca); }); return z; void o; }
    function count(i, k){ return A.p[i].filter(function(m){ return m.k === k; }).length; }
    function ai(){ return A.c.side < 0 ? 0 : 1; }
    function how(){ var o = Q(); if(!A.c || !A.c.side) return 'none'; if(A.ev && !A.ev.fix) return A.ev.br ? 'run' : 'blind'; if(A.k >= A.N && !charge(0)) return 'dead'; if(charge(0)) return o.link === 'salt' && o.on !== null ? 'run' : 'stuck'; return !o.on ? 'off' : o.link === 'salt' ? 'run' : 'blind'; }
    function drift(i, dt){
      var L = A.p[i], b = boxOf(i), w = b[2] - b[0], h = b[3] - b[1], R = G.u * 2.05, a, c; L.forEach(function(m){ if(m.hold) return; m.x += m.vx * 15 * dt / w; m.y += m.vy * 15 * dt / h; });
      for(a = 0; a < L.length; a++) for(c = a + 1; c < L.length; c++){ var p = L[a], q = L[c]; if(p.hold || q.hold) continue; var dx = (q.x - p.x) * w, dy = (q.y - p.y) * h, d = Math.hypot(dx, dy) || 0.01, ov = R - d; if(ov > 0){ dx /= d; dy /= d; var k = Math.min(ov / 2, 80 * dt); p.x -= dx * k / w; p.y -= dy * k / h; q.x += dx * k / w; q.y += dy * k / h; if((q.vx - p.vx) * dx + (q.vy - p.vy) * dy < 0){ var t = p.vx; p.vx = q.vx; q.vx = t; t = p.vy; p.vy = q.vy; q.vy = t; } } }
      L.forEach(function(m){ if(m.hold) return; if(m.x < 0){ m.x = 0; m.vx = Math.abs(m.vx); } if(m.x > 1){ m.x = 1; m.vx = -Math.abs(m.vx); } if(m.y < 0){ m.y = 0; m.vy = Math.abs(m.vy); } if(m.y > 1){ m.y = 1; m.vy = -Math.abs(m.vy); } });
    }
    function begin(){ // the next event: c.a atoms leave, c.q electrons run, c.c ions land
      var c = A.c, i = ai(), j, L = A.p[1 - i].filter(function(m){ return m.k === 'c'; }), o = Q(), e = { u: 0, br: o.link === 'salt', at: [], ca: [], q: c.q }; L.sort(function(x, y){ return (x.x - y.x) * (i ? 1 : -1); }); for(j = 0; j < c.a; j++) e.at.push({ s: A.k * c.a + j, to: [mix(0.12, 0.5, rnd()), mix(0.2, 0.9, rnd())] }); for(j = 0; j < c.c; j++) e.ca.push({ m: L[j], s: A.k * c.c + j }); if(!i) e.at.forEach(function(a){ void a; }); else e.at.forEach(function(a){ a.to[0] = 1 - a.to[0]; }); A.ev = e;
    }
    function anionsIn(){ var i = ai(), j, t = G.T, x = i ? t.x1 : t.x0; for(j = 0; j < A.c.q; j++){ var q = back(i, x + (j % 3 - 1) * G.u, t.dn + G.u * 1.6 + Math.floor(j / 3) * G.u); A.p[i].push(part('n', i, q[0], q[1])); } A.nb -= A.c.q; }
    function cationsIn(){ var i = 1 - ai(), j, t = G.T, x = i ? t.x1 : t.x0; for(j = 0; j < A.c.q; j++){ var q = back(i, x + (j % 3 - 1) * G.u, t.dn + G.u * 1.6 + Math.floor(j / 3) * G.u); A.p[i].push(part('k', i, q[0], q[1])); } A.cb -= A.c.q; }
    function ionsOut(e){ if(e.o1) return; e.o1 = true; var i = ai(); e.at.forEach(function(a){ A.p[i].push(part('a', i, a.to[0], a.to[1])); A.gone++; }); }
    function land(e){ if(e.o2) return; e.o2 = true; var i = 1 - ai(); e.ca.forEach(function(q){ A.p[i].splice(A.p[i].indexOf(q.m), 1); A.on++; }); }
    function step(dt){
      var o = Q(), c = A.c, e = A.ev, t; if(!c) return; A.t += dt; A.mark = clamp(A.mark + (S.q && S.q.done ? dt * 1.6 : 0), 0, 1); t = o.on && !(S.q && !S.q.done) ? 1 : 0; A.sw += clamp(t - A.sw, -dt * 6, dt * 6); t = o.link === 'salt' || e && e.br && e.u >= 0.2 ? 0 : 1; A.lift += clamp(t - A.lift, -dt * 2.4, dt * 2.4);
      if(ladder() || o.pair){ A.glow += clamp((c.side && o.told && o.on ? 1 : 0) - A.glow, -dt * 3, dt * 2); if(c.side && o.told && o.on) A.el = (A.el + dt * 0.16) % 1; return; }
      drift(0, dt); drift(1, dt); if(S.q && !S.q.done) return;
      if(!e){ if(charge(0) && o.link === 'salt' && A.lift < 0.05) A.ev = e = { fix: true, u: 0, br: true }; else if(!charge(0) && o.on && A.sw > 0.95 && A.k < A.N && c.side){ begin(); e = A.ev; } }
      A.glow += clamp((e && !e.fix && e.u < 0.92 || how() === 'run' && o.on && A.k < A.N ? 1 : 0) - A.glow, -dt * 3, dt * 2.5); if(!e){ label(); return; }
      if(e.fix){ e.u += dt / 0.9; if(e.u >= 1){ anionsIn(); cationsIn(); A.k++; A.ev = null; } return; }
      if(e.u < 0.2) e.br = o.link === 'salt' && A.lift < 0.3; e.u += dt / DUR; if(e.u > 0.2) ionsOut(e); if(e.br && !e.o3 && e.u >= 0.62){ e.o3 = true; anionsIn(); } if(e.u >= 0.86 && !e.o2){ land(e); if(e.br) cationsIn(); } if(e.u >= 1){ A.ev = null; if(e.br) A.k++; }
    }
    function enter(){ if(!G || !G.B){ A.late = true; } else fresh(); A.late = true; A.mark = S.q && S.q.done ? 0 : 1; A.sw = S.st.on && !(S.q && S.q.done) ? 1 : 0; A.lift = S.st.link === 'salt' ? 0 : 1; }
    function still(){ // without motion: two events and stop, or all of them once the switch is closed again
      var o = Q(), n = 0; A.sw = o.on && !(S.q && !S.q.done) ? 1 : 0; A.lift = o.link === 'salt' ? 0 : 1; A.mark = 1; if(!A.c || ladder() || o.pair){ A.glow = A.c && A.c.side && o.told && o.on ? 1 : 0; A.el = 0.5; return; } if(S.q && !S.q.done) return; if(!o.on) A.more = A.k > 0; if(charge(0) && o.link === 'salt'){ anionsIn(); cationsIn(); A.k++; }
      while(o.on && !charge(0) && A.k < A.N && (n < Math.ceil(A.N / 2) || A.more)){ begin(); var e = A.ev; ionsOut(e); if(e.br) anionsIn(); land(e); if(e.br){ cationsIn(); A.k++; } A.ev = null; n++; } A.more = false; A.glow = how() === 'run' && o.on ? 1 : 0;
    }
    function calm(){ var h = how(); return ladder() || !A.ev && h !== 'run' && h !== 'blind'; }

    /* ================================================================ paint */
    function drawBg(c){ var F = G.F, D = G.D; room(c, G.H + 9); c.save(); rr(c, F[0], F[1], F[2], F[3], G.nar ? 12 : 18); c.clip(); var g = c.createLinearGradient(0, F[1], 0, F[1] + F[3]); g.addColorStop(0, P.room0); g.addColorStop(1, P.room1); c.fillStyle = g; c.fillRect(F[0], F[1], F[2], F[3]); var by = G.base - G.bh * 0.1; g = c.createLinearGradient(0, by, 0, F[1] + F[3]); g.addColorStop(0, P.bench); g.addColorStop(1, P.bench2); c.fillStyle = g; c.fillRect(F[0], by, F[2], F[1] + F[3] - by); c.restore(); rr(c, F[0], F[1], F[2], F[3], G.nar ? 12 : 18); c.lineWidth = 1.5; c.strokeStyle = P.sheetS; c.stroke(); if(D) sheet(c, D.R[0], D.R[1], D.R[2], D.R[3], G.nar ? 12 : 18); }
    function draw(c){
      if(A.late){ A.late = false; fresh(); if(K.reduced()) still(); } var F = G.F; c.save(); rr(c, F[0], F[1], F[2], F[3], G.nar ? 12 : 18); c.clip(); wire(c); lamp(c); [0, 1].forEach(function(i){ beaker(c, i); }); bridge(c); if(!ladder()) events(c); else streams(c); [0, 1].forEach(function(i){ front(c, i); }); tags(c); c.restore(); if(G.D) rungs(c);
    }
    function wire(c){ var p = wireP(), g = G, sx = mix(g.S[0].x, g.cx, 0.42), L = g.D ? 0 : clamp(g.lr * 1.1, 20, 36), a = (1 - A.sw) * 0.62; c.lineJoin = c.lineCap = 'round'; [[P.wire, 5], [dark() ? '#7D8B95' : '#8C99A3', 1.6]].forEach(function(q){ c.strokeStyle = q[0]; c.lineWidth = q[1] * (g.nar ? 0.8 : 1); c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(sx - L / 2, g.yw); c.moveTo(sx + L / 2, g.yw); c.lineTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); c.stroke(); });
      if(!g.D){ c.strokeStyle = P.lab; c.lineWidth = g.nar ? 3.5 : 5; c.beginPath(); c.moveTo(sx - L / 2, g.yw); c.lineTo(sx - L / 2 + Math.cos(a) * L, g.yw - Math.sin(a) * L); c.stroke(); [sx - L / 2, sx + L / 2].forEach(function(x){ c.beginPath(); c.arc(x, g.yw, g.nar ? 4 : 6, 0, 7); c.fillStyle = P.lab; c.fill(); }); } }
    function lamp(c){ var x = G.lamp[0], y = G.lamp[1], r = G.lr, V0 = A.c && A.c.side ? A.c.V : 0, b = A.glow * clamp(0.3 + 0.28 * V0, 0.3, 1), g; if(b > 0.02){ g = c.createRadialGradient(x, y, r * 0.4, x, y, r * (2 + 1.6 * b)); g.addColorStop(0, 'rgba(255,214,90,' + 0.85 * b + ')'); g.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * (2 + 1.6 * b), 0, 7); c.fill(); }
      g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, b > 0.02 ? '#FFFDF0' : dark() ? '#4A5A66' : '#FFFFFF'); g.addColorStop(1, b > 0.02 ? 'rgb(255,' + Math.round(232 - 30 * b) + ',' + Math.round(190 - 100 * b) + ')' : dark() ? '#2C3942' : '#CBD6DC'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = P.glass; c.stroke(); c.strokeStyle = b > 0.02 ? '#B45F00' : P.mute; c.lineWidth = Math.max(1.8, r * 0.09); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.45, y); for(var i = 0; i < 4; i++) c.lineTo(x - r * 0.33 + i * r * 0.22, y + (i % 2 ? r * 0.3 : -r * 0.3)); c.lineTo(x + r * 0.45, y); c.lineTo(x + r, y); c.stroke(); }
    function shape(c, b, y){ var r = clamp(b.w * 0.07, 8, 18); c.beginPath(); c.moveTo(b.x, y); c.lineTo(b.x, G.base - r); c.quadraticCurveTo(b.x, G.base, b.x + r, G.base); c.lineTo(b.x + b.w - r, G.base); c.quadraticCurveTo(b.x + b.w, G.base, b.x + b.w, G.base - r); c.lineTo(b.x + b.w, y); }
    function beaker(c, i){
      var o = Q(), b = G.B[i], k = i ? o.r : o.l, col = SOL[k], frac = 1, g; if(!G.D && A.c.side && Q().told && k === A.c.ca) frac = clamp(count(i, 'c') / (A.N * A.c.c), 0, 1); c.fillStyle = 'rgba(8,24,40,.16)'; c.beginPath(); c.ellipse(b.x + b.w / 2, G.base + 3, b.w * 0.52, 7, 0, 0, 7); c.fill();
      shape(c, b, b.ly); c.closePath(); g = c.createLinearGradient(0, b.ly, 0, G.base); g.addColorStop(0, dark() ? 'rgba(90,160,190,.3)' : 'rgba(190,224,236,.75)'); g.addColorStop(1, dark() ? 'rgba(90,160,190,.42)' : 'rgba(160,206,224,.85)'); c.fillStyle = g; c.fill(); if(col){ c.fillStyle = 'rgba(' + col + ',' + 0.42 * frac + ')'; c.fill(); } c.strokeStyle = dark() ? 'rgba(170,215,235,.6)' : 'rgba(60,120,150,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(b.x + 2, b.ly); c.lineTo(b.x + b.w - 2, b.ly); c.stroke();
      if(!G.D) A.p[i].forEach(function(m){ if(!m.hold && !flying(m)){ var q = pos(m); ionAt(c, q[0], q[1], m.k, i); } }); if(k) strip(c, i, k);
    }
    function flying(m){ return A.ev && !A.ev.fix && !A.ev.o2 && A.ev.u > 0.25 && A.ev.ca.some(function(q){ return q.m === m; }); }
    function strip(c, i, k){
      var s1 = G.S[i], w = G.sw, m = MET[k], an = A.c.side && k === A.c.an && i === ai(), g = c.createLinearGradient(s1.x - w / 2, 0, s1.x + w / 2, 0), lim = Q().lim !== 'ion', bot = an && lim ? G.B[i].ly + G.u : s1.y1, j; g.addColorStop(0, m[0]); g.addColorStop(0.5, m[1]); g.addColorStop(1, m[2]); rr(c, s1.x - w / 2, s1.y0, w, bot - s1.y0, 4); c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = m[2]; c.stroke();
      if(!G.D && A.c.side && Q().told){ if(an){ var tot = lim ? A.N * A.c.a : 8; for(j = 0; j < tot; j++) if(j >= A.gone && !(A.ev && A.ev.at && !A.ev.o1 && A.ev.u > 0.02 && A.ev.at.some(function(a){ return a.s === j; }))){ var q = lim ? [s1.x, G.B[i].ly + G.u * 2 + (tot - 1 - j) * G.u * 1.75] : slot(i, j); ball(c, q[0], q[1], G.u, m); } } else for(j = 0; j < A.on; j++){ var z = slot(i, j); ball(c, z[0], z[1], G.u, m); } }
    }
    function sign(c, x, y, t, r){ c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#44525C'; c.stroke(); if(t.length > 1){ txt(c, x, y + 0.5, t, { s: r * 1.35, w: 900, fg: '#0B1B33' }); return; } c.strokeStyle = '#0B1B33'; c.lineWidth = Math.max(1.4, r * 0.28); c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x + r * 0.5, y); if(t === '+'){ c.moveTo(x, y - r * 0.5); c.lineTo(x, y + r * 0.5); } c.stroke(); }
    function ionAt(c, x, y, k, i, al){
      var u = G.u, r = clamp(u * 0.62, 4.6, 8), cl = (k === 's' ? 'NO_3^-' : Q().an) === 'Cl^-'; if(al != null) c.globalAlpha = al; if(k === 'a' || k === 'c'){ var n = k === 'a' ? A.c.an : A.c.ca, z = n ? num(n) : 0; if(!n) { n = i ? Q().r : Q().l; z = num(n); } ball(c, x, y, u, MET[n]); sign(c, x + u * 0.85, y - u * 0.85, z > 1 ? z + '+' : '+', z > 1 ? Math.max(8, r * 1.25) : r); }
      else if(k === 'k'){ ball(c, x, y, u * 0.95, K1); sign(c, x + u * 0.8, y - u * 0.8, '+', r); } else if(cl){ ball(c, x, y, u * 0.95, CLB); sign(c, x + u * 0.8, y - u * 0.8, '−'.replace('−', '-'), r); } else { [[0, -0.62], [-0.56, 0.36], [0.56, 0.36]].forEach(function(q){ ball(c, x + q[0] * u, y + q[1] * u, u * 0.5, OB); }); ball(c, x, y, u * 0.46, NB); sign(c, x + u * 0.85, y - u * 0.85, '-', r); } if(al != null) c.globalAlpha = 1;
    }
    function electron(c, x, y){ var r = G.nar ? 6 : 8; ball(c, x, y, r, EB); c.strokeStyle = '#4A3500'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.45, y); c.lineTo(x + r * 0.45, y); c.stroke(); }
    function tubePath(c, dy){ var t = G.T; c.beginPath(); c.moveTo(t.x0, t.dn + dy); c.lineTo(t.x0, t.y + t.r + dy); c.quadraticCurveTo(t.x0, t.y + dy, t.x0 + t.r, t.y + dy); c.lineTo(t.x1 - t.r, t.y + dy); c.quadraticCurveTo(t.x1, t.y + dy, t.x1, t.y + t.r + dy); c.lineTo(t.x1, t.dn + dy); }
    function bridge(c){
      var o = Q(), t = G.T, up = ease(A.lift), dy = -up * G.bh * 0.5, al = 1 - up, m = G.D ? [0.2, 0.4, 0.6, 0.8] : null, e = A.ev, n0 = A.nb0 || 0, i, side = A.c.side || -1; if(al > 0.02){
        c.globalAlpha = al; c.lineCap = 'butt'; tubePath(c, dy); c.lineWidth = t.w; c.strokeStyle = P.glass; c.stroke(); tubePath(c, dy); c.lineWidth = t.w - 4; c.strokeStyle = dark() ? '#33444F' : '#EAF1F4'; c.stroke();
        if(!m && !o.hide){ var tot = 2 + A.N * A.c.q, mv = e && e.br && e.u != null ? (e.fix ? e.u : clamp((e.u - 0.2) / 0.42, 0, 1)) : 0, mk = e && e.br ? (e.fix ? e.u : clamp((e.u - 0.44) / 0.42, 0, 1)) : 0; if(!side) side = -1; if(e && e.o3) mv = 0; if(e && e.o2) mk = 0;
          var one = function(j, sh, kind){ var f = (j + 0.5 - sh * A.c.q) / tot, neg = kind === 'n', dir = neg ? side < 0 : side > 0; f = f < 0 ? f * 0.6 : f; var tt = dir ? f : 1 - f, q = tubeAt(tt, neg ? -t.w * 0.22 : t.w * 0.22); if(tt < 0 || tt > 1) q = [tt < 0 ? t.x0 : t.x1, t.dn + Math.abs(tt < 0 ? tt : tt - 1) * t.len]; if(kind === 'n' && o.an === 'Cl^-') smallBall(c, q[0], q[1] + dy, CLB, '-'); else smallBall(c, q[0], q[1] + dy, neg ? null : K1, neg ? '-' : '+'); };
          for(i = 0; i < A.nb; i++) one(i, ease(mv), 'n'); for(i = 0; i < A.cb; i++) one(i, ease(mk), 'k'); }
        c.lineCap = 'butt'; if(o.hide) txt(c, G.cx, t.y + dy, '?', { s: t.w * 0.72, w: 900, fg: P.lab }); c.globalAlpha = 1; }
      if(up > 0.02 && o.link === 'wire'){ c.globalAlpha = up; tubePath(c, 0); c.lineCap = 'round'; c.lineWidth = G.nar ? 5 : 7; c.strokeStyle = MET.Cu[2]; c.stroke(); tubePath(c, 0); c.lineWidth = G.nar ? 2.5 : 3.5; c.strokeStyle = MET.Cu[1]; c.stroke(); c.globalAlpha = 1; }
    }
    function smallBall(c, x, y, col, s0){ var u = Math.min(G.u * 0.72, G.T.w * 0.23); if(col) ball(c, x, y, u, col); else { [[0, -0.62], [-0.56, 0.36], [0.56, 0.36]].forEach(function(q){ ball(c, x + q[0] * u, y + q[1] * u, u * 0.52, OB); }); ball(c, x, y, u * 0.48, NB); } c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - u * 0.45, y); c.lineTo(x + u * 0.45, y); if(s0 === '+'){ c.moveTo(x, y - u * 0.45); c.lineTo(x, y + u * 0.45); } c.stroke(); }
    function events(c){
      var e = A.ev, i, j, u; if(!e || e.fix) return; u = e.u; i = ai(); if(u > 0.02 && !e.o1) e.at.forEach(function(a){ var q0 = Q().lim !== 'ion' ? [G.S[i].x, G.B[i].ly + G.u * 2 + (A.N * A.c.a - 1 - a.s) * G.u * 1.75] : slot(i, a.s), b = boxOf(i), q1 = [mix(b[0], b[2], a.to[0]), mix(b[1], b[3], a.to[1])], k = ease(u / 0.2), x = mix(q0[0], q1[0], k), y = mix(q0[1], q1[1], k); if(k < 0.4) ball(c, x, y, G.u, MET[A.c.an]); else ionAt(c, x, y, 'a', i); });
      if(u > 0.25 && !e.o2) e.ca.forEach(function(q, n){ var p = pos(q.m), t = slot(1 - i, q.s), k = ease((u - 0.25 - n * 0.03) / 0.55); ionAt(c, mix(p[0], t[0], k), mix(p[1], t[1], k), 'c', 1 - i); });
      var road = roadP(i ? 1 : -1), gap = 0.26 / Math.max(1, e.q - 1); for(j = 0; j < e.q; j++){ var f = (u - 0.05 - j * gap) / 0.54; if(f > 0 && !e.o2){ var z = pathAt(road, f); if(f >= 1){ z = [z[0] + (G.S[1 - i].inx) * G.sw * 0.1, z[1] + (j - (e.q - 1) / 2) * 13]; } electron(c, z[0], z[1]); } }
    }
    function streams(c){ var o = Q(); if(!A.c.side || !o.told || !o.on || A.glow < 0.05) return; var road = roadP(A.c.side), j; c.globalAlpha = clamp(A.glow * 1.4, 0, 1); for(j = 0; j < 7; j++){ var p = pathAt(road, (A.el + j / 7) % 1); electron(c, p[0], p[1]); } c.globalAlpha = 1; }
    function front(c, i){ var b = G.B[i], s1 = G.S[i], w = G.sw, k = i ? Q().r : Q().l; if(k) txt(c, s1.x, (s1.y0 + G.B[i].ly) / 2 - G.bh * 0.02, k, { s: G.nar ? 12.5 : clamp(w * 0.55, 13, 18), w: 900, fg: '#0B1B33', halo: 'rgba(255,255,255,.75)' }); shape(c, b, b.y); c.lineWidth = G.nar ? 2.6 : 3.6; c.strokeStyle = P.glass; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(b.x - 3, b.y); c.lineTo(b.x + 4, b.y); c.moveTo(b.x + b.w - 4, b.y); c.lineTo(b.x + b.w + 3, b.y); c.stroke(); }
    function tags(c){
      var o = Q(), nar = G.nar, sz = nar ? 12 : 15, y1 = G.base + (nar ? 14 : 18), y2 = y1 + sz * 1.85, i, p = S.q && S.q.p; for(i = 0; i < 2; i++){
        var b = G.B[i], x = b.x + b.w / 2, k = i ? o.r : o.l, an = A.c.side && k === A.c.an, col = an ? [P.ab, P.a] : [P.cb, P.c], half1, z = charge(i); if(!k) continue; if(!o.told || !A.c.side){ tag(c, x, y1, k === 'X' ? 'metal X' : k + ' in ' + ion(k), { s: sz, bg: P.nb, fg: P.lab, st: P.sheetS }); continue; }
        half1 = an ? k + ' → ' + (k === 'X' ? 'X ions' : ion(k) + ' + ' + (num(k) > 1 ? num(k) : '') + 'e^-') : (k === 'X' ? 'X ions' : ion(k) + ' + ' + (num(k) > 1 ? num(k) : '') + 'e^-') + ' → ' + k;
        if(G.D){ tag(c, x, y1, (an ? 'anode' : 'cathode'), { s: sz, bg: col[0], fg: col[1] }); tag(c, x, y2, half1, { s: sz, bg: P.nb, fg: P.lab, st: P.sheetS }); continue; }
        if(p && p.type === 'mass'){ var give = p.ask === 'gain' ? an : p.ask === 'loss' ? !an : false, v = give ? p.given : p.cell.answer, know = p.ask !== 'mole' || an; tag(c, x, y1, an ? 'anode' : 'cathode', { s: sz, bg: col[0], fg: col[1] }); if(know) tag(c, x, y2, Number(v).toPrecision(3) + ' g ' + (an ? 'lighter' : 'heavier'), { s: sz, bg: P.nb, fg: P.lab, st: P.sheetS }); continue; }
        var t1 = an ? 'anode' : 'cathode', n1 = count(i, an ? 'a' : 'c') + ' ' + ion(k); tag(c, x, y1, t1 + ': ' + n1, { s: sz, bg: col[0], fg: col[1] }); tag(c, x, y2, z ? 'charge ' + (z > 0 ? '+' : '−') + Math.abs(z) : 'charge 0', { s: z ? sz * 1.12 : sz, bg: z ? P.badb : P.nb, fg: z ? P.bad : P.mute, st: z ? P.bad : P.sheetS });
      }
      var t = G.T, lab = !o.hide && o.link === 'salt' && A.lift < 0.2 && o.told; if(lab && !G.D && t.x1 - t.x0 > (nar ? 88 : 150) && t.y - t.w / 2 - G.yw - G.lr > (nar ? 13 : 20)){ var l1 = A.c.side > 0 ? [o.cat, o.an] : [o.an, o.cat], yy = t.y - t.w / 2 - (nar ? 8 : 12); txt(c, t.x0 - 2, yy, '← ' + l1[0], { s: nar ? 12 : 14.5, w: 900, al: 'left', fg: P.lab, halo: true }); txt(c, t.x1 + 2, yy, l1[1] + ' →', { s: nar ? 12 : 14.5, w: 900, al: 'right', fg: P.lab, halo: true }); }
    }
    /* ---- the ladder */
    function rungs(c){
      var o = Q(), D = G.D, R = D.R, nar = G.nar, q = S.q, sz = nar ? 12.5 : 16, list = !q || q.p.type === 'build' ? IDX.slice() : q.p.ask === 'cell' ? [o.l, o.r] : q.done ? ['X', o.r] : [o.r], show1 = o.told && o.l && o.r && A.c.side, xa = D.x0 + (nar ? 28 : 34), xb = D.x1 - (nar ? 28 : 34), xg = mix(xa, xb, nar ? 0.76 : 0.74), xt = xa + (nar ? 98 : 138), sel = function(k){ return k === o.l || k === o.r; };
      if(!kL.el.hidden){ txt(c, D.x0, R[1] + (nar ? 12 : 18), 'left', { s: nar ? 12 : 14.5, w: 900, fg: P.c }); txt(c, D.x1, R[1] + (nar ? 12 : 18), 'right', { s: nar ? 12 : 14.5, w: 900, fg: P.c }); } txt(c, (D.x0 + D.x1) / 2, R[1] + (nar ? 12 : 18), nar ? 'takes electrons' : 'higher: takes electrons', { s: nar ? 11.5 : 14, w: 800, fg: P.mute }); txt(c, (D.x0 + D.x1) / 2, R[1] + R[3] - (nar ? 8 : 13), nar ? 'gives electrons' : 'lower: gives electrons', { s: nar ? 11.5 : 14, w: 800, fg: P.mute });
      if(!kL.el.hidden) [D.x0, D.x1].forEach(function(x){ c.strokeStyle = P.grid; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, D.py(0.95)); c.lineTo(x, D.py(-2.42)); c.stroke(); }); var y0 = D.py(0); c.setLineDash([4, 4]); c.strokeStyle = P.sheetS; c.lineWidth = 1.4; c.beginPath(); c.moveTo(xa, y0); c.lineTo(xb, y0); c.stroke(); c.setLineDash([]); if(!nar || !sel('Sn')) txt(c, xb, y0 + (nar ? 0 : 0), '0 V', { s: nar ? 11 : 13, w: 700, al: 'right', fg: P.mute, halo: P.sheet });
      if(show1){ var a = D.py(pot(A.c.an)), b = D.py(pot(A.c.ca)), al = q ? A.mark : 1; c.globalAlpha = al; c.fillStyle = P.gap; c.fillRect(xg - (nar ? 34 : 50), b, nar ? 68 : 100, a - b); c.globalAlpha = 1; }
      list.forEach(function(k){ var y = D.py(pot(k)), on = sel(k), e = pot(k), t = (e > 0 ? '+' : '−') + M.fixed(Math.abs(e), 2) + ' V'; c.strokeStyle = on ? P.lab : P.sheetS; c.lineWidth = on ? 3 : 1.5; c.lineCap = 'butt'; c.beginPath(); if(on && !kL.el.hidden){ c.moveTo(k === o.l ? D.x0 : xa, y); c.lineTo(xa, y); c.moveTo(xt, y); c.lineTo(k === o.r ? D.x1 : xb, y); } else { c.moveTo(xt, y); c.lineTo(xb, y); } c.stroke(); ball(c, xa + (nar ? 8 : 11), y, nar ? 7 : 10, MET[k]); txt(c, xa + (nar ? 20 : 28), y, k, { s: sz, w: 900, al: 'left', halo: P.sheet }); txt(c, xa + (nar ? 45 : 66), y, t, { s: sz, w: on ? 900 : 700, al: 'left', fg: on ? P.lab : P.mute, halo: P.sheet }); });
      if(show1){ c.globalAlpha = q ? A.mark : 1; if(a - b > 14) arrow(c, xg, a, xg, b, P.v, nar ? 2.6 : 3.6); tag(c, xg, a - b > (nar ? 44 : 60) ? (a + b) / 2 : a - b > 0 && b - D.y0 > (nar ? 14 : 20) ? b - (nar ? 15 : 20) : a + (nar ? 15 : 20), X.V(A.c.V), { s: nar ? 14 : 19, bg: P.vb, fg: P.v }); c.globalAlpha = 1; }
      else if(o.told && o.l && o.l === o.r){ tag(c, xg, D.py(pot(o.l)) - (nar ? 15 : 20), '0.00 V', { s: nar ? 14 : 19, bg: P.nb, fg: P.lab, st: P.sheetS }); }
    }

    /* ---- words */
    function wordsKey(){ return JSON.stringify([S.st, tab, S.mode, how(), A.k, !!A.ev, A.c && [A.c.l, A.c.r], S.q && [S.q.seed, S.q.done]]); }
    function chain(){ if(A.late && G && G.B){ A.late = false; fresh(); } return tab === 'pair' ? X.chainPair(A.c) : X.chain(how(), S.st.link, A.c); }
    function aria(){
      var o = Q(), pl = function(t){ return String(t).replace(/[_^]/g, ''); }, nm = function(k){ return k === 'X' ? 'the unknown metal X' : k ? X.met(k).name : 'nothing yet'; }, t = 'Two beakers. Left: ' + nm(o.l) + '. Right: ' + nm(o.r) + '. '; if(!o.told) return t + (G && G.D && S.q.p.type === 'build' ? 'A ladder of potentials: ' + IDX.map(function(k){ return X.met(k).name + ' ' + X.E0(k); }).join(', ') + '.' : 'The switch is open.');
      if(!A.c || !A.c.side) return t + 'No voltage.'; t += nm(A.c.an) + ' is the anode, ' + nm(A.c.ca) + ' the cathode. '; if(G && G.D) return t + 'The gap on the ladder is ' + X.V(A.c.V) + '.'; var h = how(); return t + 'Between them: ' + { salt: 'a salt bridge', wire: 'a metal wire', none: 'nothing' }[o.link] + '. Charge left ' + charge(0) + ', right ' + charge(1) + '. ' + { off: 'Switch open, lamp off.', run: 'Lamp on.', blind: 'The first electrons move.', stuck: 'Lamp off, the charge stops the electrons.', dead: 'Lamp off, ' + (o.lim === 'strip' ? 'the strip is used up.' : 'no ' + pl(ion(A.c.ca)) + ' left.') }[h];
    }

    /* ---- cues, tour, "?" */
    function near(e, dx, dy){ return function(){ var n = e(); if(!n || !G) return [0, 0]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / G.W || 1; return [(r.left + r.width / 2 - z.left) / f + dx(), (r.top + r.height / 2 - z.top) / f + dy()]; }; }
    function knob(k){ return k && !k.el.hidden && k.el.querySelector('.tk2-knob'); }
    var cueOn = K.cue(layer, { key: 'gch-gc-on', text: 'Close the switch', side: 'below', at: near(function(){ return bOn; }, function(){ return 0; }, function(){ return 26; }) }), cueR = K.cue(layer, { key: 'gch-gc-r', text: 'Drag to swap a metal', side: 'below', at: function(){ return G && G.D ? [G.D.x1 - (G.nar ? 78 : 96), G.D.py(-1.05)] : [0, 0]; } }), cues = [cueOn, cueR];
    function cueFor(){ if(S.q) return; if(tab === 'pair') cueR.show(); }
    var tour = K.tour({ key: 'gch-gc', label: 'Show me how', steps: [
      { id: 'on', text: 'Close the switch and follow the yellow electrons.', target: function(){ return bOn.hidden ? scene : bOn; } },
      { id: 'pick', text: 'Now put nothing between the beakers. Watch the charge.', target: function(){ return picks.hidden ? scene : picks; } },
      { id: 'tab', text: 'Then pick the two metals yourself.', target: function(){ return tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function reference(){
      return '<h3 class="ls-title-l">Who does what</h3>' + T.dataTable(['', 'Anode', 'Cathode'], [['Potential', 'lower', 'higher'], ['What happens', 'oxidation, atoms become ions', 'reduction, ions become atoms'], ['The strip', 'gets lighter', 'gets heavier'], ['Electrons', 'leave by the wire', 'arrive by the wire'], ['From the bridge', 'negative ions come in', 'positive ions come in']], 'The two sides of a galvanic cell') + '<p>Voltage = cathode − anode, both as they stand in the table.</p>' +
        '<h3 class="ls-title-l">The potentials used</h3>' + T.dataTable(['Metal', 'E° (V)'], X.METALS.slice().reverse().map(function(m){ return [X.ionH(m.k) + '/' + m.k, X.E0(m.k).replace(' V', '')]; }), 'Standard reduction potentials at 25 °C') + '<p>Tables differ a little. For iron you may find −0.44 V. Use the table your course gives you.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The picture shows one pair of ions at a time. In a real cell all of this happens at once. Without a bridge, far less charge than one drawn ion is enough to stop the electrons.</p><p>A copper wire in place of the bridge does carry electrons. But no ion can enter it, and at its two ends the reactions would need as much voltage as this cell gives, so nothing runs.</p><p>Brightness follows the voltage. As ions run low a real voltage sinks a little before the end. On the ladder tab the solutions stay at 1 M and nothing is used up. Water is not drawn.</p>';
    }

    /* ---- Test yourself hooks */
    function qState(p){ return p.type === 'build' ? { l: 'Sn', r: 'Sn', on: false, link: 'salt', pair: true } : { l: p.l, r: p.r, on: false, link: 'salt' }; }
    function qValue(){ return S.q.mv ? [S.st.l, S.st.r] : null; }
    function qDone(p){ if(p.type === 'build' && !X.check(p, qValue()).ok){ S.st.l = p.way[0]; S.st.r = p.way[1]; } S.st.on = true; if(p.type === 'path' && p.ask === 'charge') S.st.link = 'none'; C0 = null; }
    function probe(){ return { how: how(), q: [charge(0), charge(1)], c: A.c, k: A.k, N: A.N, gone: A.gone, on: A.on, nb: A.nb, cb: A.cb, ev: A.ev && A.ev.u, glow: A.glow, n: A.p.map(function(L){ return L.length; }), inside: !G || ladder() || A.p.every(function(L){ return L.every(function(m){ return m.x >= 0 && m.x <= 1 && m.y >= 0 && m.y <= 1; }); }) }; }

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
    window.__gc = { S: S, A: A, G: function(){ return G; }, calm: calm, tab: function(){ return tab; }, more: probe };
  });
})();
