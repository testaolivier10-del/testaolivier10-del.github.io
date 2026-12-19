/* Acid/Base Comparator, tools v2 Explore (docs/tools-v2-acid-base-brief.md). Loaded before acid-base.js, which
   calls window.OchemAcidBaseExplore(K) and hands the stage to the ochem adapter (OchemStudioKit.kit2) with the Test
   yourself parts. One idea: the more the conjugate base holds or spreads its charge, the lower the pKa. Four tabs,
   one factor each (ARIO). The acid is drawn as a ball and stick model; the student pulls its acidic H off, the bond
   pair stays as a lone pair and the charge glows on every atom that shares it; a knob steps through the factor's
   series, the atoms morph and the marker slides on a pKa ruler with water as a fixed landmark.

   Every number shown is the course's value (ochem/assets/tools/acid-base.js ACIDS, the same table Test yourself
   grades by). Geometry is in bond units (an X–H bond is 1); the picture is drawn in screen pixels. */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function f1(x){ return Math.round(x * 10) / 10; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function pol(r, deg){ var a = deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
  function add(p, q){ return [p[0] + q[0], p[1] + q[1]]; }

  /* ---- the species ---------------------------------------------------------------------------------------------
     atoms: id -> [el, x, y, label]; the acidic H is always 'Ha', bonded to 'X' (Atom, Orbital) or 'O'.
     bonds: [a, b, order]. q: who carries the charge in the conjugate base, id -> share (they add to 1).
     pull: [from, to] bonds a group pulls along (drawn beside the bond, pointing at `to`).
     hyb: the carbanion's orbital (Orbital tab). Values are the course's (acid-base.js ACIDS). */
  var R = { H:0.27, C:0.4, N:0.38, O:0.38, F:0.36, Cl:0.5, Br:0.58, G:0.46 };
  var EL = { H:'h', C:'c', N:'n', O:'o', F:'f', Cl:'cl', Br:'br', G:'c' };
  function sp(o){ return o; }
  var O0 = [0, 0], HA = pol(1, -55);
  // carboxylic acids: O at the origin, the carbonyl C down left, its O below, the alpha C to the left
  var C1 = [-1.08, 0.62], O2 = [-1.08, 1.86], C2 = [-2.16, 0];
  function onC2(deg){ return add(C2, pol(1.42, deg)); }
  var TABS = [
    { id:'atom', label:'Atom', short:'Atom', knob:'Acid', series:[
      sp({ id:'ethane', name:'Ethane', cb:'Ethyl anion', pKa:50, tick:'CH₃CH₃',
        atoms:{ X:['C',0,0], C2:['G',-1.28,0,'CH₃'], Ha:['H'].concat(pol(1,-55)), Hb:['H'].concat(pol(1,55)), Hc:['H'].concat(pol(0.95,125)) },
        bonds:[['X','C2',1],['X','Ha',1],['X','Hb',1],['X','Hc',1]], q:{ X:1 }, qsay:'− on 1 C',
        off:[{ t:'Charge on C', role:'neg' }, { t:'C holds it poorly', role:'base' }, { t:'pKa 50', role:'ka' }] }),
      sp({ id:'ammonia', name:'Ammonia', cb:'Amide ion', pKa:38, tick:'NH₃',
        atoms:{ X:['N',0,0], Ha:['H'].concat(pol(1,-55)), Hb:['H'].concat(pol(1,55)), Hc:['H'].concat(pol(1,180)) },
        bonds:[['X','Ha',1],['X','Hb',1],['X','Hc',1]], q:{ X:1 }, qsay:'− on N',
        off:[{ t:'Charge on N', role:'neg' }, { t:'N more electronegative', role:'base' }, { t:'pKa 38', role:'ka' }] }),
      sp({ id:'water', name:'Water', cb:'Hydroxide ion', pKa:15.7, tick:'H₂O',
        atoms:{ X:['O',0,0], Ha:['H'].concat(pol(1,-55)), Hb:['H'].concat(pol(1,50)) },
        bonds:[['X','Ha',1],['X','Hb',1]], q:{ X:1 }, qsay:'− on O',
        off:[{ t:'Charge on O', role:'neg' }, { t:'O more electronegative', role:'base' }, { t:'pKa 15.7', role:'ka' }] }),
      sp({ id:'hf', name:'Hydrogen fluoride', cb:'Fluoride ion', pKa:3.2, tick:'HF',
        atoms:{ X:['F',0,0], Ha:['H'].concat(pol(1,-55)) }, bonds:[['X','Ha',1]], q:{ X:1 }, qsay:'− on small F',
        off:[{ t:'Charge on F', role:'neg' }, { t:'F most electronegative', role:'base' }, { t:'pKa 3.2', role:'ka' }] }),
      sp({ id:'hcl', name:'Hydrogen chloride', cb:'Chloride ion', pKa:-7, tick:'HCl',
        atoms:{ X:['Cl',0,0], Ha:['H'].concat(pol(1.15,-55)) }, bonds:[['X','Ha',1]], q:{ X:1 }, qsay:'− on big Cl',
        off:[{ t:'Cl⁻ bigger than F⁻', role:'neg' }, { t:'charge spread out', role:'base' }, { t:'pKa −7', role:'ka' }] }),
      sp({ id:'hbr', name:'Hydrogen bromide', cb:'Bromide ion', pKa:-9, tick:'HBr',
        atoms:{ X:['Br',0,0], Ha:['H'].concat(pol(1.25,-55)) }, bonds:[['X','Ha',1]], q:{ X:1 }, qsay:'− on bigger Br',
        off:[{ t:'Br⁻ bigger still', role:'neg' }, { t:'charge thinner', role:'base' }, { t:'pKa −9', role:'ka' }] })
    ] },
    { id:'res', label:'Resonance', short:'Resonance', knob:'Acid', series:(function(){
      var cx = -2.45, rr = 1.2, ring = {};
      [0, -60, -120, 180, 120, 60].forEach(function(d, i){ ring['r' + (i + 1)] = add([cx, 0], pol(rr, d)); });
      return [
        sp({ id:'ethanol', name:'Ethanol', cb:'Ethoxide ion', pKa:16, tick:'Ethanol',
          atoms:{ O:['O',0,0], Ha:['H'].concat(HA), C1:['G',-1.08,0.62,'CH₂'], C2:['G',-2.16,0,'CH₃'] },
          bonds:[['O','Ha',1],['O','C1',1],['C1','C2',1]], q:{ O:1 }, qsay:'− on 1 O',
          off:[{ t:'− on 1 O', role:'neg' }, { t:'nothing shares it', role:'base' }, { t:'pKa 16', role:'ka' }] }),
        sp({ id:'phenol', name:'Phenol', cb:'Phenoxide ion', pKa:10, tick:'Phenol',
          atoms:{ O:['O',0,0], Ha:['H'].concat(HA), C1:['C'].concat(ring.r1), C2:['C'].concat(ring.r2), r3:['C'].concat(ring.r3),
            r4:['C'].concat(ring.r4), r5:['C'].concat(ring.r5), r6:['C'].concat(ring.r6) },
          bonds:[['O','Ha',1],['O','C1',1],['C1','C2',2],['C2','r3',1],['r3','r4',2],['r4','r5',1],['r5','r6',2],['r6','C1',1]],
          q:{ O:0.55, C2:0.15, r4:0.15, r6:0.15 }, qsay:'− on O and 3 C',
          off:[{ t:'− shared with ring', role:'neg' }, { t:'charge spread', role:'base' }, { t:'pKa 10', role:'ka' }] }),
        sp({ id:'acetic', name:'Acetic acid', cb:'Acetate ion', pKa:4.76, tick:'Acetic',
          atoms:{ O:['O',0,0], Ha:['H'].concat(HA), C1:['C'].concat(C1), O2:['O'].concat(O2), C2:['G'].concat(C2, ['CH₃']) },
          bonds:[['O','Ha',1],['O','C1',1],['C1','O2',2],['C1','C2',1]], q:{ O:0.5, O2:0.5 }, qsay:'− shared by 2 O', half:[['O','C1'],['C1','O2']],
          off:[{ t:'− shared by 2 O', role:'neg' }, { t:'spread evenly', role:'base' }, { t:'pKa 4.76', role:'ka' }] })
      ];
    })() },
    { id:'ind', label:'Induction', short:'Induction', knob:'Acid', series:(function(){
      function acid(o){ var a = { O:['O',0,0], Ha:['H'].concat(HA), C1:['C'].concat(C1), O2:['O'].concat(O2) }; for(var k in o) a[k] = o[k]; return a; }
      var base = [['O','Ha',1],['O','C1',1],['C1','O2',2],['C1','C2',1]];
      var C3 = add(C2, pol(1.25, 210)), half = [['O','C1'],['C1','O2']];
      return [
        sp({ id:'acetic', name:'Acetic acid', cb:'Acetate ion', pKa:4.76, tick:'Acetic', thin:1,
          atoms:acid({ C2:['G'].concat(C2, ['CH₃']) }), bonds:base, q:{ O:0.5, O2:0.5 }, half:half, qsay:'− shared by 2 O',
          off:[{ t:'No pulling group', role:'pull' }, { t:'− on 2 O', role:'neg' }, { t:'pKa 4.76', role:'ka' }] }),
        sp({ id:'chloropropanoic', name:'3-chloropropanoic acid', cb:'3-chloropropanoate', pKa:4.0, pKaText:'4.0', tick:'3-Cl', thin:0.9,
          atoms:acid({ C2:['G'].concat(C2, ['CH₂']), C3:['G'].concat(C3, ['CH₂']), Cl1:['Cl'].concat(add(C3, pol(1.42, 150))) }),
          bonds:base.concat([['C2','C3',1],['C3','Cl1',1]]), q:{ O:0.5, O2:0.5 }, half:half, pull:[['C3','Cl1']], qsay:'− shared by 2 O', pullsay:'Cl far away',
          off:[{ t:'Cl 2 C away', role:'pull' }, { t:'weak pull', role:'neg' }, { t:'pKa 4.0', role:'ka' }] }),
        sp({ id:'chloroacetic', name:'Chloroacetic acid', cb:'Chloroacetate', pKa:2.86, tick:'Cl', thin:0.78,
          atoms:acid({ C2:['G'].concat(C2, ['CH₂']), Cl1:['Cl'].concat(onC2(210)) }),
          bonds:base.concat([['C2','Cl1',1]]), q:{ O:0.5, O2:0.5 }, half:half, pull:[['C2','Cl1']], qsay:'− shared by 2 O', pullsay:'Cl pulls',
          off:[{ t:'1 Cl pulls', role:'pull' }, { t:'O charge thinner', role:'neg' }, { t:'pKa 2.86', role:'ka' }] }),
        sp({ id:'dichloroacetic', name:'Dichloroacetic acid', cb:'Dichloroacetate', pKa:1.29, tick:'Cl₂', thin:0.66,
          atoms:acid({ C2:['G'].concat(C2, ['CH']), Cl1:['Cl'].concat(onC2(210)), Cl2:['Cl'].concat(onC2(270)) }),
          bonds:base.concat([['C2','Cl1',1],['C2','Cl2',1]]), q:{ O:0.5, O2:0.5 }, half:half, pull:[['C2','Cl1'],['C2','Cl2']], qsay:'− shared by 2 O', pullsay:'2 Cl pull',
          off:[{ t:'2 Cl pull', role:'pull' }, { t:'O charge thinner', role:'neg' }, { t:'pKa 1.29', role:'ka' }] }),
        sp({ id:'trichloroacetic', name:'Trichloroacetic acid', cb:'Trichloroacetate', pKa:0.65, tick:'Cl₃', thin:0.56,
          atoms:acid({ C2:['C'].concat(C2), Cl1:['Cl'].concat(onC2(210)), Cl2:['Cl'].concat(onC2(270)), Cl3:['Cl'].concat(onC2(150)) }),
          bonds:base.concat([['C2','Cl1',1],['C2','Cl2',1],['C2','Cl3',1]]), q:{ O:0.5, O2:0.5 }, half:half,
          pull:[['C2','Cl1'],['C2','Cl2'],['C2','Cl3']], qsay:'− shared by 2 O', pullsay:'3 Cl pull',
          off:[{ t:'3 Cl pull', role:'pull' }, { t:'O charge thinnest', role:'neg' }, { t:'pKa 0.65', role:'ka' }] })
      ];
    })() },
    { id:'orb', label:'Orbital', short:'Orbital', knob:'Acid', series:[
      sp({ id:'ethane', name:'Ethane', cb:'Ethyl anion', pKa:50, tick:'Ethane', hyb:'sp³', s:25,
        atoms:{ X:['C',0,0], C2:['G',-1.28,0,'CH₃'], Ha:['H'].concat(pol(1,-55)), Hb:['H'].concat(pol(1,55)), Hc:['H'].concat(pol(0.95,125)) },
        bonds:[['X','C2',1],['X','Ha',1],['X','Hb',1],['X','Hc',1]], q:{ X:1 }, qsay:'sp³: 25% s',
        off:[{ t:'sp³: 25% s', role:'neg' }, { t:'pair far from nucleus', role:'base' }, { t:'pKa 50', role:'ka' }] }),
      sp({ id:'ethene', name:'Ethene', cb:'Vinyl anion', pKa:44, tick:'Ethene', hyb:'sp²', s:33,
        atoms:{ X:['C',0,0], C2:['G',-1.28,0,'CH₂'], Ha:['H'].concat(pol(1,-60)), Hb:['H'].concat(pol(1,60)) },
        bonds:[['X','C2',2],['X','Ha',1],['X','Hb',1]], q:{ X:1 }, qsay:'sp²: 33% s',
        off:[{ t:'sp²: 33% s', role:'neg' }, { t:'pair closer', role:'base' }, { t:'pKa 44', role:'ka' }] }),
      sp({ id:'ethyne', name:'Ethyne', cb:'Acetylide ion', pKa:25, tick:'Ethyne', hyb:'sp', s:50,
        atoms:{ X:['C',0,0], C2:['G',-1.28,0,'CH'], Ha:['H',1,0] },
        bonds:[['X','C2',3],['X','Ha',1]], q:{ X:1 }, qsay:'sp: 50% s',
        off:[{ t:'sp: 50% s', role:'neg' }, { t:'pair closest', role:'base' }, { t:'pKa 25', role:'ka' }] })
    ] }
  ];
  // the carbanion's orbital, drawn from the nucleus: sp³ (25% s) longest, sp (50% s) shortest
  function lobeLen(sc){ return 1.25 - (sc - 25) / 25 * 0.47; }
  var TAKE = 'The acid is strong when its conjugate base is happy with the charge.';
  var WATER = 15.7, KMIN = -10, KMAX = 50;

  window.OchemAcidBaseExplore = function(K, o){
    o = o || {};
    function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }
    var stage = mk('div', 'ab2 pb2');
    var ex = mk('div', 'ab2-ex');
    var head = K.head({ purpose: 'A more stable conjugate base means a stronger acid.', how: { label: 'Show me how', onClick: function(){ tour(); } } });
    var tabs = K.tabs({ label: 'Factor', items: TABS.map(function(t){ return { value: t.id, label: t.label, short: t.short }; }), value: 'atom', onChange: function(v){ setTab(v); } });
    ex.appendChild(head.el); ex.appendChild(tabs.el);
    var box = mk('div', 'ab2-scene');
    box.innerHTML = '<svg class="ab2-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep"><defs>' + defs() + '</defs>' +
      '<rect class="ab2-wall" x="0" y="0" width="10" height="10" fill="url(#rs2g-bg)"/><g class="ab2-rul"></g><g class="ab2-mol"></g><g class="ab2-lab"></g></svg>';
    ex.appendChild(box);
    var svg = box.querySelector('svg'), gR = svg.querySelector('.ab2-rul'), gM = svg.querySelector('.ab2-mol'), gL = svg.querySelector('.ab2-lab'), wall = svg.querySelector('.ab2-wall');
    var layer = K.layer(box);
    var hBtn = mk('button', 'ab2-hbtn'); hBtn.type = 'button'; layer.el.appendChild(hBtn);
    var cause = K.cause({ label: 'Why' });
    var lines = mk('div', 'ab2-lines'); lines.appendChild(cause.el); ex.appendChild(lines);
    var live = mk('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); ex.appendChild(live);
    stage.appendChild(ex);
    var test = mk('div', 'ab2-test'); test.hidden = true; stage.appendChild(test);

    /* ---- state */
    var S = { tab: TABS[0], i: 0, off: 0, offTo: 0, from: null, t: 1, drag: null, seen: {} };
    var L = null, knob = null, cue = null, raf = 0, hraf = 0;
    function sp(){ return S.tab.series[S.i]; }

    function defs(){
      function g(id){ return '<radialGradient id="ab2g-' + id + '" cx="0.36" cy="0.32" r="0.75"><stop offset="0" class="ab2s-' + id + '0"/><stop offset="0.55" class="ab2s-' + id + '1"/><stop offset="1" class="ab2s-' + id + '2"/></radialGradient>'; }
      return ['c', 'h', 'o', 'n', 'f', 'cl', 'br'].map(g).join('') +
        '<linearGradient id="rs2g-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rs2s-bg0"/><stop offset="1" class="rs2s-bg1"/></linearGradient>' +
        '<radialGradient id="rs2g-neg"><stop offset="0.2" class="rs2s-ng0"/><stop offset="1" class="rs2s-ng1"/></radialGradient>' +
        '<radialGradient id="rs2g-sh"><stop offset="0" class="rs2s-sh0"/><stop offset="1" class="rs2s-sh1"/></radialGradient>' +
        '<radialGradient id="ab2g-lobe" cx="0.3" cy="0.5" r="0.8"><stop offset="0" class="ab2s-lb0"/><stop offset="1" class="ab2s-lb1"/></radialGradient>';
    }

    /* ---- layout: where the molecule, the ruler and the knob go, by the picture's size */
    function layout(){
      var W = Math.max(300, box.clientWidth), H = Math.max(320, box.clientHeight), phone = W < 600;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      wall.setAttribute('width', W); wall.setAttribute('height', H);
      var knobY = H - (phone ? 48 : 54), ticksY = knobY + 33;
      var rul = phone ? { horiz: true, x0: 58, x1: W - 30, y: knobY - 66 } : { horiz: false, x: W - 84, y0: 76, y1: knobY - 40 };
      var reg = phone ? { x0: 12, x1: W - 12, y0: 16, y1: rul.y - 58 } : { x0: 24, x1: W - 150, y0: 28, y1: knobY - 64 };
      // one scale for the whole series, so a step never zooms: fit the union of every member (and the H⁺ above)
      var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
      S.tab.series.forEach(function(s){
        Object.keys(s.atoms).forEach(function(id){ var a = s.atoms[id], r = R[a[0]] + 0.55; bx0 = Math.min(bx0, a[1] - r); bx1 = Math.max(bx1, a[1] + r); by0 = Math.min(by0, a[2] - r); by1 = Math.max(by1, a[2] + r); });
        var f = floatAt(s); bx0 = Math.min(bx0, f[0] - 0.5); bx1 = Math.max(bx1, f[0] + 0.6); by0 = Math.min(by0, f[1] - 0.6); by1 = Math.max(by1, f[1] + 0.5);
      });
      var rw = reg.x1 - reg.x0, rh = reg.y1 - reg.y0;
      var s = Math.min(rw / (bx1 - bx0), rh / (by1 - by0), phone ? 78 : 150);
      var ox = reg.x0 + (rw - (bx1 - bx0) * s) / 2 - bx0 * s, oy = reg.y0 + (rh - (by1 - by0) * s) / 2 - by0 * s;
      L = { W: W, H: H, phone: phone, s: s, ox: ox, oy: oy, rul: rul, reg: reg, knobY: knobY, ticksY: ticksY, molB: oy + by1 * s, molT: oy + by0 * s };
      var n = S.tab.series.length, kx0 = phone ? 40 : 60, kx1 = phone ? W - 40 : W - 190;
      L.kx0 = kx0; L.kx1 = kx1;
      if(!knob){
        knob = K.drag(layer, { key: 'ochem-ab-step', label: 'Acid in this series', min: 0, max: n - 1, step: 1, value: S.i, track: [kx0, knobY, kx1, knobY],
          valuetext: function(v){ var a = S.tab.series[v]; return a ? a.name + ', pKa ' + a.pKa : ''; }, chip: false,
          onInput: function(v){ step(v); } });
      } else knob.place([kx0, knobY, kx1, knobY]);
      paint();
      placeH();
      if(cue) cue.place();
    }
    function P(x, y){ return [L.ox + x * L.s, L.oy + y * L.s]; }
    function floatAt(s){
      var X = s.atoms.X || s.atoms.O, Hh = s.atoms.Ha, d = [Hh[1] - X[1], Hh[2] - X[2]], n = Math.hypot(d[0], d[1]) || 1;
      return [X[1] + d[0] / n * 2.05, X[2] + d[1] / n * 2.05];
    }
    function kpos(v){
      var r = L.rul, f = (KMAX - clamp(v, KMIN, KMAX)) / (KMAX - KMIN);   // stronger acid (low pKa) up / right
      return r.horiz ? [r.x0 + (r.x1 - r.x0) * f, r.y] : [r.x, r.y1 - (r.y1 - r.y0) * f];
    }

    /* ---- the frame: species A -> B at t, the H off by h */
    function frame(){
      var B = sp(), A = S.from && S.t < 1 ? S.from : null, t = A ? ease(S.t) : 1;
      var ids = {}, html = '', top = '';
      Object.keys(B.atoms).forEach(function(k){ ids[k] = 1; }); if(A) Object.keys(A.atoms).forEach(function(k){ ids[k] = 1; });
      var cA = A ? (A.atoms.X ? 'X' : 'O') : null, cB = B.atoms.X ? 'X' : 'O';
      var pos = {}, rad = {}, alpha = {};
      Object.keys(ids).forEach(function(k){
        var a = A && A.atoms[k], b = B.atoms[k];
        if(a && b){ pos[k] = [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; rad[k] = lerp(R[a[0]], R[b[0]], t); alpha[k] = 1; }
        else if(b){ pos[k] = [b[1], b[2]]; rad[k] = R[b[0]] * t; alpha[k] = t; }
        else { pos[k] = [a[1], a[2]]; rad[k] = R[a[0]] * (1 - t); alpha[k] = 1 - t; }
      });
      // the H: on its bond, being pulled, or floating off as H⁺
      var h = S.off, cen = pos[cB], hon = pos.Ha, fl = floatAt(B);
      if(A){ var fa = floatAt(A); fl = [lerp(fa[0], fl[0], t), lerp(fa[1], fl[1], t)]; }
      var hp = S.drag ? S.drag.p : [lerp(hon[0], fl[0], ease(h)), lerp(hon[1], fl[1], ease(h))];
      var pull = S.drag ? clamp((Math.hypot(hp[0] - cen[0], hp[1] - cen[1]) - Math.hypot(hon[0] - cen[0], hon[1] - cen[1])) / 0.7, 0, 1) : h;
      // charge: glows on the atoms that share it (both species blended through a step)
      function glows(s, w){
        var out = '';
        if(!s || w <= 0) return out;
        var thin = s.thin || 1;
        Object.keys(s.q).forEach(function(k){
          var p = pos[k]; if(!p) return;
          var share = s.q[k], ra = R[s.atoms[k][0]];
          var size = (ra + 0.42 + 0.5 * Math.sqrt(share)) * (s.id === 'hcl' || s.id === 'hbr' ? 1.25 : 1);
          // the same charge over a bigger ion is a dimmer glow (Atom tab: F⁻, Cl⁻, Br⁻)
          var dens = clamp((0.36 * 0.36) / (ra * ra), 0.35, 1.4);
          var op = clamp((0.3 + 0.7 * Math.sqrt(share)) * thin * (s.q[k] === 1 ? dens : 1), 0.12, 1) * w;
          var c = P(p[0], p[1]);
          out += '<circle class="ab2-glow" cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(size * L.s) + '" style="opacity:' + op.toFixed(3) + '"/>';
        });
        return out;
      }
      html += glows(A, (1 - t) * pull) + glows(B, t * pull);
      // Orbital tab: the carbanion's lone pair in its hybrid orbital, shorter as s character grows
      if(B.hyb && pull > 0){
        var lenA = A && A.hyb ? lobeLen(A.s) : null, lenB = lobeLen(B.s);
        var len = lenA == null ? lenB : lerp(lenA, lenB, t), dir = [hon[0] - cen[0], hon[1] - cen[1]], dn = Math.hypot(dir[0], dir[1]) || 1;
        var ux = dir[0] / dn, uy = dir[1] / dn, c0 = P(cen[0], cen[1]), Lp = len * L.s, wd = Lp * 0.42;
        var ang = Math.atan2(uy, ux) * 180 / Math.PI;
        html += '<g class="ab2-lobe" style="opacity:' + pull.toFixed(3) + '" transform="translate(' + f1(c0[0]) + ' ' + f1(c0[1]) + ') rotate(' + f1(ang) + ')">' +
          '<path d="M 0 0 C ' + f1(Lp * 0.3) + ' ' + f1(-wd) + ' ' + f1(Lp * 1.05) + ' ' + f1(-wd) + ' ' + f1(Lp * 1.05) + ' 0 C ' + f1(Lp * 1.05) + ' ' + f1(wd) + ' ' + f1(Lp * 0.3) + ' ' + f1(wd) + ' 0 0 Z"/></g>';
      }
      // bonds: each species gives its sticks a weight (a carboxylate's two C–O sticks go to one and a half as the
      // charge spreads); a step blends the two species' weights
      function sticks(s, key, pl){
        if(!s) return [];
        var b = s.bonds.filter(function(x){ return [x[0], x[1]].sort().join('|') === key; })[0];
        if(!b) return [];
        var out = []; for(var j = 0; j < b[2]; j++) out.push(1);
        var half = (s.half || []).some(function(x){ return x.slice().sort().join('|') === key; });
        if(half){ if(b[2] === 2) out[1] = 1 - 0.55 * pl; else out.push(0.45 * pl); }
        return out;
      }
      var keys = {};
      [A, B].forEach(function(s){ if(s) s.bonds.forEach(function(x){ keys[[x[0], x[1]].sort().join('|')] = [x[0], x[1]]; }); });
      Object.keys(keys).forEach(function(key){
        var ab = keys[key], p = pos[ab[0]], q = pos[ab[1]];
        if(!p || !q) return;
        var isH = ab[0] === 'Ha' || ab[1] === 'Ha';
        if(isH){ if(ab[0] === 'Ha') p = hp; else q = hp; }
        var lA = sticks(A, key, pull), lB = sticks(B, key, pull), n = Math.max(lA.length, lB.length), ws = [];
        for(var j = 0; j < n; j++) ws.push(A ? lerp(lA[j] || 0, lB[j] || 0, t) : (lB[j] || 0));
        var pa = P(p[0], p[1]), pb = P(q[0], q[1]), dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
        var op = isH ? clamp(1 - pull * 1.25, 0, 1) : 1, gap = 0.17 * L.s;
        ws.forEach(function(w, j){
          var off = (j - (n - 1) / 2) * gap, o2 = op * w;
          if(o2 <= 0.01) return;
          html += '<line class="ab2-stick' + (isH ? ' is-h' : '') + '" x1="' + f1(pa[0] + nx * off) + '" y1="' + f1(pa[1] + ny * off) + '" x2="' + f1(pb[0] + nx * off) + '" y2="' + f1(pb[1] + ny * off) + '" style="opacity:' + o2.toFixed(3) + '"/>';
        });
      });
      // induction: a pull arrow beside each C–Cl bond, pointing at the Cl
      function pulls(s, w){
        var out = '';
        if(!s || !s.pull || w <= 0) return out;
        s.pull.forEach(function(pr){
          var p = pos[pr[0]], q = pos[pr[1]]; if(!p || !q) return;
          var a = P(p[0], p[1]), b = P(q[0], q[1]), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
          var nx = -uy * 0.36 * L.s, ny = ux * 0.36 * L.s;
          var x1 = a[0] + dx * 0.3 + nx, y1 = a[1] + dy * 0.3 + ny, x2 = a[0] + dx * 0.62 + nx, y2 = a[1] + dy * 0.62 + ny, hs = Math.max(5, 0.12 * L.s);
          out += '<g class="ab2-pull" style="opacity:' + w.toFixed(3) + '"><line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '"/>' +
            '<path d="M ' + f1(x2 + ux * hs) + ' ' + f1(y2 + uy * hs) + ' L ' + f1(x2 - uy * hs * 0.8) + ' ' + f1(y2 + ux * hs * 0.8) + ' L ' + f1(x2 + uy * hs * 0.8) + ' ' + f1(y2 - ux * hs * 0.8) + ' Z"/></g>';
        });
        return out;
      }
      // balls (heavy first, then H), with element crossfade where an atom changes
      var order = Object.keys(ids).sort(function(x, y){ return (x === 'Ha') - (y === 'Ha'); });
      order.forEach(function(k){
        if(k === 'Ha') return;
        var a = A && A.atoms[k], b = B.atoms[k], r = rad[k] * L.s, p = P(pos[k][0], pos[k][1]);
        if(r < 0.5) return;
        if(a && b && (a[0] !== b[0] || (a[3] || '') !== (b[3] || ''))){ html += ball(p, r, a, (1 - t) * alpha[k]) + ball(p, r, b, t * alpha[k]); }
        else html += ball(p, r, b || a, alpha[k]);
      });
      html += pulls(A, 1 - t) + pulls(B, t);
      // the lone pair the bond leaves behind on the atom
      if(pull > 0){
        var dir2 = [hon[0] - cen[0], hon[1] - cen[1]], dn2 = Math.hypot(dir2[0], dir2[1]) || 1, ux2 = dir2[0] / dn2, uy2 = dir2[1] / dn2;
        var lobe = B.hyb ? (A && A.hyb ? lerp(lobeLen(A.s), lobeLen(B.s), t) : lobeLen(B.s)) : 0;
        var rr = (lobe ? rad[cB] + (lobe - rad[cB]) * 0.5 : rad[cB] + 0.16) * L.s, c2 = P(cen[0], cen[1]), mx = c2[0] + ux2 * rr, my = c2[1] + uy2 * rr, sep = Math.max(4, 0.1 * L.s);
        html += '<g class="ab2-pair" style="opacity:' + pull.toFixed(3) + '"><circle cx="' + f1(mx - uy2 * sep) + '" cy="' + f1(my + ux2 * sep) + '" r="' + f1(Math.max(3.2, 0.065 * L.s)) + '"/>' +
          '<circle cx="' + f1(mx + uy2 * sep) + '" cy="' + f1(my - ux2 * sep) + '" r="' + f1(Math.max(3.2, 0.065 * L.s)) + '"/></g>';
      }
      // the H itself, last (on top)
      var hpx = P(hp[0], hp[1]), hr = R.H * L.s;
      html += ball(hpx, hr, ['H'], 1, 'ab2-hh');
      if(!S.drag && h > 0.95){
        var br = Math.max(9, hr * 0.62);
        html += '<g class="ab2-hplus"><circle cx="' + f1(hpx[0] + hr * 0.78) + '" cy="' + f1(hpx[1] - hr * 0.78) + '" r="' + f1(br) + '"/><text x="' + f1(hpx[0] + hr * 0.78) + '" y="' + f1(hpx[1] - hr * 0.78 + br * 0.42) + '" text-anchor="middle" style="font-size:' + f1(br * 1.25) + 'px">+</text></g>';
      }
      gM.innerHTML = html;
      L.hp = hpx; L.hr = hr; L.cen = P(cen[0], cen[1]); L.pull = pull; L.pos = pos;
      return { A: A, B: B, t: t, pull: pull };
    }
    function ball(p, r, a, op, extra){
      if(op <= 0.01) return '';
      var e = a[0], g = EL[e] || 'c', lab = a[3] || (e === 'H' ? 'H' : e), fs = Math.max(11, Math.min(r * (lab.length > 2 ? 0.62 : 0.8), 26));
      return '<g class="ab2-ball ' + (extra || '') + '" style="opacity:' + op.toFixed(3) + '">' +
        '<ellipse class="rs2-shadow" cx="' + f1(p[0] + r * 0.18) + '" cy="' + f1(p[1] + r * 0.9) + '" rx="' + f1(r * 0.95) + '" ry="' + f1(r * 0.34) + '"/>' +
        '<circle class="ab2-b is-' + g + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + f1(r) + '" fill="url(#ab2g-' + g + ')"/>' +
        '<text class="ab2-al is-' + g + '" x="' + f1(p[0]) + '" y="' + f1(p[1] + fs * 0.36) + '" text-anchor="middle" style="font-size:' + f1(fs) + 'px">' + esc(lab) + '</text></g>';
    }

    /* ---- the ruler and the labels (numbers and words wait for the end of a step) */
    function paintRuler(fr){
      var r = L.rul, A = fr.A, B = fr.B, t = fr.t, v = A ? lerp(A.pKa, B.pKa, t) : B.pKa, html = '';
      var a0 = kpos(KMAX), a1 = kpos(KMIN);
      html += '<line class="ab2-rline" x1="' + f1(a0[0]) + '" y1="' + f1(a0[1]) + '" x2="' + f1(a1[0]) + '" y2="' + f1(a1[1]) + '"/>';
      for(var k = KMIN; k <= KMAX; k += 10){
        var p = kpos(k);
        html += r.horiz ? '<line class="ab2-rtick" x1="' + f1(p[0]) + '" y1="' + f1(p[1] - 5) + '" x2="' + f1(p[0]) + '" y2="' + f1(p[1] + 5) + '"/><text class="ab2-rnum" x="' + f1(p[0]) + '" y="' + f1(p[1] + 20) + '" text-anchor="middle">' + (k < 0 ? '−' + (-k) : k) + '</text>'
          : '<line class="ab2-rtick" x1="' + f1(p[0] - 5) + '" y1="' + f1(p[1]) + '" x2="' + f1(p[0] + 5) + '" y2="' + f1(p[1]) + '"/><text class="ab2-rnum" x="' + f1(p[0] - 10) + '" y="' + f1(p[1] + 4) + '" text-anchor="end">' + (k < 0 ? '−' + (-k) : k) + '</text>';
      }
      // the series members, faint
      S.tab.series.forEach(function(s){ var p = kpos(s.pKa); html += '<circle class="ab2-rdot" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="3.5"/>'; });
      var wp = kpos(WATER);
      html += r.horiz ? '<line class="ab2-water" x1="' + f1(wp[0]) + '" y1="' + f1(wp[1] - 12) + '" x2="' + f1(wp[0]) + '" y2="' + f1(wp[1] + 12) + '"/>'
        : '<line class="ab2-water" x1="' + f1(wp[0] - 12) + '" y1="' + f1(wp[1]) + '" x2="' + f1(wp[0] + 12) + '" y2="' + f1(wp[1]) + '"/>';
      var mp = kpos(v);
      html += '<g class="ab2-mark" transform="translate(' + f1(mp[0]) + ' ' + f1(mp[1]) + ')"><circle r="9"/></g>';
      gR.innerHTML = html;
      // words
      var labs = [];
      var head = r.horiz ? { x: r.x0 - 16, y: r.y + 5, a: 'end', t: 'pKa', c: 'is-rhead' } : { x: r.x, y: r.y0 - 38, a: 'middle', t: 'pKa', c: 'is-rhead' };
      labs.push(head);
      labs.push(r.horiz ? { x: r.x1, y: r.y - 16, a: 'end', t: 'stronger acid →', c: 'is-rsub' } : { x: r.x, y: r.y0 - 18, a: 'middle', t: '↑ stronger acid', c: 'is-rsub' });
      labs.push(r.horiz ? { x: wp[0], y: wp[1] + 40, a: 'middle', t: 'Water 15.7', c: 'is-water' } : { x: wp[0] - 16, y: wp[1] + 4, a: 'end', t: 'Water 15.7', c: 'is-water' });
      if(!A) labs.push(r.horiz ? { x: mp[0], y: mp[1] - 16, a: 'middle', t: B.pKaText || fmt(B.pKa), c: 'is-mark' } : { x: mp[0] + 16, y: mp[1] + 5, a: 'start', t: B.pKaText || fmt(B.pKa), c: 'is-mark' });
      return labs;
    }
    function fmt(v){ return v < 0 ? '−' + (-v) : String(v); }
    function paint(){
      if(!L) return;
      var fr = frame(), labs = paintRuler(fr), B = fr.B, A = fr.A;
      // ticks of the knob: the series, named under each stop
      var n = S.tab.series.length;
      S.tab.series.forEach(function(s, i){
        var x = L.kx0 + (L.kx1 - L.kx0) * (n > 1 ? i / (n - 1) : 0);
        labs.push({ x: x, y: L.ticksY, a: 'middle', t: s.tick, c: 'is-tick' + (i === S.i ? ' is-on' : '') });
      });
      if(!A){
        // the name under the molecule; with the H off, the conjugate base and where its charge is
        var nx = L.reg.x0 + (L.reg.x1 - L.reg.x0) / 2, ny = Math.min(L.molB + 22, L.reg.y1 + (L.phone ? 12 : 40));
        labs.push({ x: nx, y: ny, a: 'middle', t: fr.pull > 0.95 ? B.cb : B.name, c: 'is-name is-state' });
        if(fr.pull > 0.95) qLabel(B, labs);
      }
      gL.innerHTML = labs.map(function(l){ return '<text class="ab2-l ' + l.c + '" x="' + f1(l.x) + '" y="' + f1(l.y) + '" text-anchor="' + l.a + '">' + esc(l.t) + '</text>'; }).join('');
      // no two words overlap: a word that would is dropped, the least needed first (the "stronger" hint, then a
      // series tick's name; never the marker's number, the name or where the charge is)
      var els = [].slice.call(gL.querySelectorAll('text')), bb = els.map(function(e){ try{ return e.getBBox(); }catch(x){ return null; } });
      function pri(e){ var c = e.getAttribute('class'); return /is-rsub/.test(c) ? 0 : /is-tick/.test(c) && !/is-on/.test(c) ? 1 : /is-rnum/.test(c) ? 1.5 : /is-water/.test(c) ? 2 : /is-rhead/.test(c) ? 3 : /is-name/.test(c) ? 6 : /is-mark/.test(c) ? 7 : 5; }
      for(var i = 0; i < els.length; i++) for(var j = i + 1; j < els.length; j++){
        var a = bb[i], b = bb[j]; if(!a || !b || els[i].style.display === 'none' || els[j].style.display === 'none') continue;
        if(a.x < b.x + b.width + 4 && b.x < a.x + a.width + 4 && a.y < b.y + b.height + 2 && b.y < a.y + a.height + 2){
          var lo = pri(els[i]) <= pri(els[j]) ? els[i] : els[j]; lo.style.display = 'none';
        }
      }
      // the takeaway shows only when the picture shows the end of the series with the H off
      cause.el.classList.toggle('is-wait', !!A);
    }
    // the charge's label beside the atom that holds most of it, where it covers no ball, the H or another label
    function qLabel(B, labs){
      // the atom with the biggest share; of equal ones, the one farthest from the floating H⁺
      var fl = floatAt(B), main = Object.keys(B.q).sort(function(a, b){ return (B.q[b] - B.q[a]) || (Math.hypot(L.pos[b][0] - fl[0], L.pos[b][1] - fl[1]) - Math.hypot(L.pos[a][0] - fl[0], L.pos[a][1] - fl[1])); })[0], p = L.pos[main], c = P(p[0], p[1]);
      var text = B.pullsay ? B.pullsay : B.qsay, who = B.pullsay ? (B.pull[0][1]) : main;
      if(B.pullsay){ var pp = L.pos[who]; c = P(pp[0], pp[1]); }
      var rr = (R[B.atoms[who][0]] + 0.55) * L.s, w = text.length * 7.6 + 6, hgt = 16, best = null;
      [200, 160, 240, 120, 270, 90, 300, 60, 0, 180, 330, 30].forEach(function(d){
        if(best) return;
        var a = d * Math.PI / 180, x = c[0] + Math.cos(a) * (rr + w / 2 * Math.abs(Math.cos(a))), y = c[1] + Math.sin(a) * (rr + 10);
        var bx = { l: x - w / 2, r: x + w / 2, t: y - hgt + 4, b: y + 4 };
        if(bx.l < L.reg.x0 || bx.r > (L.phone ? L.W - 8 : L.rul.x - 100) || bx.t < 6 || bx.b > L.H - 70) return;
        var hit = Object.keys(L.pos).some(function(k){ var q = P(L.pos[k][0], L.pos[k][1]), r0 = (k === 'Ha' ? R.H : (B.atoms[k] ? R[B.atoms[k][0]] : 0)) * L.s + 3; return q[0] + r0 > bx.l && q[0] - r0 < bx.r && q[1] + r0 > bx.t && q[1] - r0 < bx.b; });
        if(!hit && L.hp){ var hr = L.hr + 12; if(L.hp[0] + hr > bx.l && L.hp[0] - hr < bx.r && L.hp[1] + hr > bx.t && L.hp[1] - hr < bx.b) hit = true; }
        if(!hit) hit = labs.some(function(l){ if(!/is-name/.test(l.c)) return false; var lw = l.t.length * 8; return l.x + lw / 2 > bx.l && l.x - lw / 2 < bx.r && l.y + 4 > bx.t && l.y - 14 < bx.b; });
        if(!hit) best = { x: x, y: y + 4, a: 'middle' };
      });
      if(!best){ var nm = labs.filter(function(l){ return /is-name/.test(l.c); })[0]; best = { x: L.reg.x0 + (L.reg.x1 - L.reg.x0) / 2, y: (nm ? nm.y : L.molB) + 20, a: 'middle' }; }
      labs.push({ x: best.x, y: best.y, a: best.a, t: text, c: B.pullsay ? 'is-pull' : 'is-q' });
    }

    /* ---- words: the cause line and the live region, set when a change has finished */
    function words(){
      var B = sp();
      if(S.off >= 1){
        cause.set(B.off);
        if(S.i === S.tab.series.length - 1){ setTimeout(function(){ if(S.off >= 1 && S.i === S.tab.series.length - 1 && S.t >= 1) cause.take(TAKE); }, 1400); }
        say(B.cb + ': ' + B.off.map(function(x){ return x.t; }).join(', ') + '.');
      } else {
        cause.set([{ t: B.name, role: 'ink' }, { t: 'pKa ' + (B.pKaText || fmt(B.pKa)), role: 'ka' }, { t: 'pull the H off', role: 'h' }]);
        say(B.name + ', pKa ' + (B.pKaText || fmt(B.pKa)) + '. Pull the H off to see its conjugate base.');
      }
      hBtn.setAttribute('aria-label', S.off >= 1 ? 'Put the H back on ' + B.cb : 'Pull the acidic H off ' + B.name);
      hBtn.setAttribute('aria-pressed', String(S.off >= 1));
    }
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- the H: pull it off (drag, tap, Enter), put it back (tap the H⁺, drag it back, Enter) */
    function placeH(){
      if(!L || !L.hp) return;
      var r = Math.max(22, L.hr + 8);
      hBtn.style.left = (L.hp[0] - r) + 'px'; hBtn.style.top = (L.hp[1] - r) + 'px'; hBtn.style.width = hBtn.style.height = (2 * r) + 'px';
    }
    function animOff(to, done){
      cancelAnimationFrame(hraf);
      var from = S.off, t0 = performance.now(), ms = K.reduced() ? 160 : 520;
      S.offTo = to;
      cause.el.classList.add('is-wait');
      (function tick(now){
        var k = clamp((now - t0) / ms, 0, 1);
        S.off = lerp(from, to, k); paint(); placeH();
        if(k < 1) hraf = requestAnimationFrame(tick);
        else { S.off = to; paint(); placeH(); cause.el.classList.remove('is-wait'); words(); if(done) done(); }
      })(t0);
    }
    function toggleH(){ hideCue(); animOff(S.off >= 1 ? 0 : 1); }
    hBtn.addEventListener('click', function(e){ if(S.moved){ S.moved = false; return; } toggleH(); });
    hBtn.addEventListener('pointerdown', function(e){
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      try{ hBtn.setPointerCapture(e.pointerId); }catch(x){}
      var B = sp(), cen = B.atoms.X || B.atoms.O;
      S.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, startOff: S.off, p: null, cen: [cen[1], cen[2]] };
      S.moved = false;
    });
    hBtn.addEventListener('pointermove', function(e){
      var d = S.drag; if(!d || d.id !== e.pointerId) return;
      if(!S.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
      if(!S.moved){ S.moved = true; hideCue(); cancelAnimationFrame(hraf); cause.el.classList.add('is-wait'); }
      var r = box.getBoundingClientRect(), k = layer.scale();
      var x = ((e.clientX - r.left) / k - L.ox) / L.s, y = ((e.clientY - r.top) / k - L.oy) / L.s;
      d.p = [x, y]; S.off = 0;
      paint(); placeH();
    });
    function endDrag(e){
      var d = S.drag; if(!d || d.id !== e.pointerId) return;
      S.drag = null;
      if(!S.moved) return;
      var B = sp(), Hh = B.atoms.Ha, hon = [Hh[1], Hh[2]], far = d.p ? Math.hypot(d.p[0] - d.cen[0], d.p[1] - d.cen[1]) - Math.hypot(hon[0] - d.cen[0], hon[1] - d.cen[1]) : 0;
      // where it was let go becomes the start of the glide: off past 0.7 bond lengths, else it springs back on
      var p = d.p, fl = floatAt(B), to = far > 0.7 ? 1 : 0;
      var dOn = Math.hypot(p[0] - hon[0], p[1] - hon[1]), dFl = Math.hypot(p[0] - fl[0], p[1] - fl[1]);
      S.off = to ? clamp(1 - dFl / (dOn + dFl), 0, 0.95) : clamp(dOn / (dOn + dFl), 0.05, 1);
      animOff(to);
    }
    hBtn.addEventListener('pointerup', endDrag); hBtn.addEventListener('pointercancel', endDrag);
    hBtn.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggleH(); } });

    /* ---- a step along the series: the atoms morph, the ruler marker slides, the words wait */
    function step(v){
      if(v === S.i) return;
      hideCue();
      cancelAnimationFrame(raf);
      S.from = sp(); S.i = v; S.t = 0;
      cause.el.classList.add('is-wait');
      var t0 = performance.now(), ms = K.reduced() ? 180 : 620;
      (function tick(now){
        S.t = clamp((now - t0) / ms, 0, 1);
        paint(); placeH();
        if(S.t < 1) raf = requestAnimationFrame(tick);
        else { S.from = null; paint(); placeH(); cause.el.classList.remove('is-wait'); words(); if(o.onState) o.onState(); }
      })(t0);
    }
    function setTab(v){
      cancelAnimationFrame(raf);
      S.tab = TABS.filter(function(t){ return t.id === v; })[0] || TABS[0];
      S.i = 0; S.from = null; S.t = 1;
      if(knob){ knob.el.remove(); knob = null; }
      layout(); words();
      // a short fade in, so the change of molecule is seen
      if(!K.reduced()){ gM.style.opacity = '0'; requestAnimationFrame(function(){ gM.style.transition = 'opacity .32s ease'; gM.style.opacity = '1'; setTimeout(function(){ gM.style.transition = ''; }, 360); }); }
    }

    /* ---- the one first-visit cue, at the H */
    function showCue(){
      if(cue || !L) return;
      // beside the H, on the side with room (never over the molecule or a word)
      var left = L.hp[0] > L.W * 0.55;
      cue = K.cue(layer, { key: 'ochem-ab-pull', text: 'Pull the H off', side: left ? 'left' : 'right', at: function(){ return L && L.hp ? [L.hp[0] + (left ? -1 : 1) * (L.hr + 6), L.hp[1]] : [0, 0]; } });
      if(!cue.show()) cue = null;
    }
    function hideCue(){ if(cue){ cue.hide(true); cue = null; } }
    function tour(){
      if(S.off >= 1) animOff(0, function(){ demo(); }); else demo();
    }
    // "Show me how": the H comes off by itself, then the knob steps once
    function demo(){
      setTimeout(function(){ animOff(1, function(){ setTimeout(function(){ if(S.i < S.tab.series.length - 1){ knob.value(S.i + 1); step(S.i + 1); } }, 700); }); }, 200);
    }

    // what the picture shows now (the sweep checks the words against it)
    stage.abState = function(){ var B = sp(); return { name: B.name, cb: B.cb, off: S.off >= 1, pk: B.pKaText || fmt(B.pKa) }; };
    if(window.ResizeObserver) new ResizeObserver(function(){ if(!stage.hidden && box.clientWidth) layout(); }).observe(box);
    else window.addEventListener('resize', layout);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(L) layout(); });

    return {
      stage: stage, test: test, head: head,
      start: function(){ layout(); words(); showCue(); },
      show: function(mode){
        var q = mode === 'quiz';
        ex.hidden = q; test.hidden = !q; stage.setAttribute('data-mode', q ? 'quiz' : 'explore');
        if(q){ cancelAnimationFrame(raf); cancelAnimationFrame(hraf); S.drag = null; if(S.t < 1){ S.from = null; S.t = 1; } if(S.off !== 0 && S.off !== 1){ S.off = S.offTo; } cause.el.classList.remove('is-wait'); words(); hideCueQuiet(); }
        else { layout(); words(); }
      },
      TABS: TABS
    };
    function hideCueQuiet(){ if(cue){ cue.hide(false); cue = null; } }
  };
  window.OchemAcidBaseExplore.TABS = TABS;
})();
