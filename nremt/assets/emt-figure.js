/* The drawn patient for the NREMT formulary and reference cards (tools v2, 2026-12-23): the course's rendered figure
   (body-figs/, BodyParts3D) seen from above, lying on the stretcher, with clothes clipped to the body, hair, and the
   shared face (patient-draw.js). The measures are the scenario simulator's (scenario-explore.js measure()), so a face
   sits where it sits there.

     NremtFigure.load(cb)                      the figure set (fetched once)
     NremtFigure.fig(name)                     'adult-front' | 'female-front' | 'child-front' | 'toddler-front' | 'infant-front'
     NremtFigure.measure(f, kid)               { hx, hy, r, chin, eyeY, mouthY, noseY, notch, umb, groin, knee, w, h, ... }
     NremtFigure.svg(id, name, o)              the figure in its own pixels: o.top / o.bot cloth colours, o.hair
                                               [colour, long], o.under / o.over extra markup (image px). The face states are
                                               classes on a parent: data-eyes="open|half|closed", .is-sweat, .is-pale,
                                               .is-blue (lips), .is-pin (pupils), .is-swell (lips), .is-hives, .is-mottle
     NremtFigure.CREDIT                        the licence line "?" carries                                                */
(function(){
  'use strict';
  if(window.NremtFigure) return;
  var PD = window.NremtPatientDraw;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  var FIGS = null, wait = [], SET = 'cards';
  function load(cb){
    if(FIGS){ cb(FIGS); return; }
    wait.push(cb);
    if(wait.length > 1 || !window.LevlBodyFigs) return;
    // the tool's own people (NremtFigure.use('formulary') before the first load)
    window.LevlBodyFigs.load('people/' + SET, function(F){ FIGS = F; var w = wait; wait = []; w.forEach(function(f){ f(FIGS); }); });
  }
  function fig(name){ return FIGS && FIGS.figs[name] || null; }
  function measure(f, kid){
    var lm = f.landmarks, an = f.anchors, hd = an.simHead || an.head, hx = hd[0], hy = hd[1], r = hd[2], chin = lm.chin[1];
    var top = hy - r * (kid ? 1.55 : 1.62), legA = an.simLegL || an.legL, legB = an.simLegR || an.legR;
    return { hx: hx, hy: hy, r: r, chin: chin, top: top, hcy: (top + chin) / 2, hry: (chin - top) / 2, hrx: r, kid: kid,
      eyeY: f.who ? lm.eye[1] : hy + (chin - hy) * (kid ? 0.16 : 0.04), noseY: f.who ? lm.eye[1] + (lm.mouth[1] - lm.eye[1]) * 0.62 : hy + (chin - hy) * 0.4, mouthY: hy + (chin - hy) * 0.64,
      notch: lm.sternalNotch[1], xiph: lm.xiphoid[1], umb: lm.umbilicus[1], asis: lm.asisR[1], pubis: lm.pubis[1], groin: (f.lines && f.lines.groinY) || lm.pubis[1],
      torsoL: Math.min(lm.midaxR[0], lm.midaxL[0]) - 6, torsoR: Math.max(lm.midaxR[0], lm.midaxL[0]) + 6,
      legL: Math.min(legA[0], legB[0]) - legA[2] * 1.05, legR: Math.max(legA[0], legB[0]) + legA[2] * 1.05, knee: legA[1], thigh: [Math.min(legA[0], legB[0]) - legA[2] * 0.55, legA[1] - legA[2] * 1.6],
      armY: an.armL[1], armLx: an.armL[0], armRx: an.armR[0], wrist: ((f.lines && f.lines.groinY) || lm.pubis[1]) - f.h * 0.02,
      ankle: f.h * 0.93, neckR: (an.simNeck || [0, 0, r * 0.55])[2], w: f.w, h: f.h };
  }
  function hair(M, col, long){
    var a = M.hrx * 1.07, b = M.hry * 1.04, cy = M.hcy, x = M.hx, line = cy - b * 0.5;
    var cap = 'M' + f1(x - a) + ' ' + f1(cy - b * 0.05) + 'A' + f1(a) + ' ' + f1(b) + ' 0 0 1 ' + f1(x + a) + ' ' + f1(cy - b * 0.05) +
      'L' + f1(x + a * 0.9) + ' ' + f1(cy - b * 0.1) + 'Q' + f1(x + a * 0.55) + ' ' + f1(line - b * 0.04) + ' ' + f1(x) + ' ' + f1(line) + 'Q' + f1(x - a * 0.55) + ' ' + f1(line - b * 0.04) + ' ' + f1(x - a * 0.9) + ' ' + f1(cy - b * 0.1) + 'Z';
    var out = '';
    if(long){
      var y1 = M.chin + M.r * 0.75;
      [-1, 1].forEach(function(s){
        out += '<path class="ef-hair" d="M' + f1(x + s * a) + ' ' + f1(cy - b * 0.1) + 'C' + f1(x + s * a * 1.15) + ' ' + f1(cy + b * 0.5) + ' ' + f1(x + s * a * 1.25) + ' ' + f1(y1 - M.r * 0.2) + ' ' + f1(x + s * a * 1.05) + ' ' + f1(y1) +
          'Q' + f1(x + s * a * 0.85) + ' ' + f1(y1 + M.r * 0.12) + ' ' + f1(x + s * a * 0.78) + ' ' + f1(cy + b * 0.35) + 'Z" fill="' + col + '"/>';
      });
    }
    return out + '<path class="ef-hair" d="' + cap + '" fill="' + col + '"/><path d="' + cap + '" fill="url(#ef-light)"/>';
  }
  function defs(){
    return '<radialGradient id="ef-light" cx=".42" cy=".45" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".16"/><stop offset="1" stop-color="#000000" stop-opacity=".16"/></radialGradient>' +
      '<linearGradient id="ef-nit" x1="0" x2="1"><stop offset="0" stop-color="#6F69E0"/><stop offset=".55" stop-color="#8E89F2"/><stop offset="1" stop-color="#5D57CF"/></linearGradient>' +
      '<filter id="ef-blur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>';
  }
  /* the figure in its own pixels */
  function svg(id, name, o){
    o = o || {};
    var f = fig(name); if(!f) return '';
    if(f.who) return person(id, f, o);
    var kid = /child|infant/.test(name), M = measure(f, kid), url = FIGS.url(o.anat && f.anat ? { src: f.anat } : f), h = [];
    // o.noArms: the arms are left out (the tool draws them in a pose): the body's own regions without armL and armR
    var keep = o.noArms ? ['head', 'upper', 'lower', 'legL', 'legR', 'genitals'].map(function(k){ return f.regions[k] ? '<path d="' + f.regions[k] + '"/>' : ''; }).join('') : '';
    h.push('<defs><clipPath id="ef-body-' + id + '"><path d="' + f.outline + '"/></clipPath>' + (o.noArms ? '<clipPath id="ef-trunk-' + id + '">' + keep + '</clipPath>' : '') + '</defs>');
    var cl = o.noArms ? ' clip-path="url(#ef-trunk-' + id + ')"' : '';
    h.push('<g' + cl + '><path class="ef-shadow" d="' + f.outline + '" transform="translate(10 14)" filter="url(#ef-blur)"/></g>');
    if(o.under) h.push(o.under);
    h.push('<image href="' + url + '" x="0" y="0" width="' + f.w + '" height="' + f.h + '" preserveAspectRatio="none"' + cl + '/>');
    var c = [], shY = M.notch - (M.notch - M.chin) * 0.32, nw = M.neckR * 1.25, dip = M.notch + M.r * 0.12, waist = M.asis + M.r * 0.15, sl = M.notch + (M.armY - M.notch) * 0.55;
    if(o.top){
      c.push('<path class="ef-cl" fill="' + o.top + '" d="M-40 ' + f1(shY) + 'L' + f1(M.hx - nw) + ' ' + f1(shY) + 'Q' + f1(M.hx) + ' ' + f1(dip + M.r * 0.25) + ' ' + f1(M.hx + nw) + ' ' + f1(shY) +
        'L' + f1(f.w + 40) + ' ' + f1(shY) + 'L' + f1(f.w + 40) + ' ' + f1(sl) + 'L' + f1(M.torsoR) + ' ' + f1(sl) + 'L' + f1(M.torsoR) + ' ' + f1(waist) + 'L' + f1(M.torsoL) + ' ' + f1(waist) + 'L' + f1(M.torsoL) + ' ' + f1(sl) + 'L-40 ' + f1(sl) + 'Z"/>');
    }
    if(o.bot) c.push('<path class="ef-cl" fill="' + o.bot + '" d="M' + f1(M.legL - 8) + ' ' + f1(waist - M.r * 0.3) + 'L' + f1(M.legR + 8) + ' ' + f1(waist - M.r * 0.3) + 'L' + f1(M.legR + 8) + ' ' + f1(M.ankle) + 'L' + f1(M.legL - 8) + ' ' + f1(M.ankle) + 'Z"/>');
    h.push('<g clip-path="url(#ef-body-' + id + ')"><g' + cl + '>' + c.join('') + '</g>' + '<path class="ef-tint" d="' + f.outline + '"/>' +
      '<g class="ef-hives">' + hives(M) + '</g><g class="ef-mot">' + mottle(M) + '</g></g>');
    if(o.arms) h.push(o.arms);
    if(o.hair) h.push(hair(M, o.hair[0], o.hair[1]));
    h.push(PD.face('ef-', M.hx, M.eyeY, M.r / 44.3, { half: true }));
    if(o.over) h.push(o.over);
    return { svg: h.join(''), M: M, f: f };
  }
  /* a rendered person (body-figures.js people): already dressed, with hair and a face; the skin's states land on the
     bare skin only */
  function person(id, f, o){
    var M = measure(f, /child|girl|toddler|infant/.test(f.who)), P = PD.person('ef-', f), h = [];
    h.push('<defs><clipPath id="ef-skin-' + id + '"><path d="' + f.skinOutline + '"/></clipPath></defs>');
    h.push('<path class="ef-shadow" d="' + f.outline + '" transform="translate(10 14)" filter="url(#ef-blur)"/>');
    if(o.under) h.push(o.under);
    h.push('<image href="' + FIGS.url(f) + '" x="0" y="0" width="' + f.w + '" height="' + f.h + '" preserveAspectRatio="none"/>' + P.under + (o.face || ''));
    h.push('<g clip-path="url(#ef-skin-' + id + ')"><path class="ef-tint" d="' + f.skinOutline + '"/><g class="ef-hives">' + hives(M) + '</g><g class="ef-mot">' + mottle(M) + '</g></g>');
    h.push(P.over); if(o.over) h.push(o.over);
    return { svg: h.join(''), M: M, f: f };
  }
  /* hives: raised pale-centred welts over the chest, neck and arms (fixed places, so a redraw never moves them) */
  function hives(M){
    var out = [], pts = [[-0.9, 0.6], [-0.4, 1.4], [0.5, 0.9], [1.1, 1.6], [-1.3, 2.2], [0.1, 2.6], [1.4, 2.9], [-0.7, 3.4], [0.8, 3.8], [-1.8, 3.0], [1.9, 2.1], [0.2, 1.1], [-0.2, 4.1], [1.5, 4.4], [-1.4, 4.6]];
    pts.forEach(function(p, i){ var x = M.hx + p[0] * M.r * 0.9, y = M.notch + p[1] * M.r * 0.55, rr = M.r * (0.1 + (i % 3) * 0.035);
      out.push('<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rr * 1.3) + '" ry="' + f1(rr) + '"/>'); });
    [[M.armLx, M.armY], [M.armRx, M.armY]].forEach(function(a){ for(var j = 0; j < 4; j++) out.push('<ellipse cx="' + f1(a[0] + (j % 2 ? 6 : -6)) + '" cy="' + f1(a[1] - 40 + j * 34) + '" rx="' + f1(M.r * 0.16) + '" ry="' + f1(M.r * 0.11) + '"/>'); });
    return out.join('');
  }
  function mottle(M){
    var out = [];
    for(var i = 0; i < 26; i++){ var x = M.hx + Math.sin(i * 2.3) * M.r * 2.2, y = M.notch + ((i * 37) % 100) / 100 * (M.groin - M.notch); out.push('<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(M.r * 0.3) + '" ry="' + f1(M.r * 0.17) + '" transform="rotate(' + (i * 47 % 180) + ' ' + f1(x) + ' ' + f1(y) + ')"/>'); }
    return out.join('');
  }
  /* the shared styles, once: the face (patient-draw.js classes with the ef- prefix) and the states */
  function style(){
    if(document.getElementById('ef-style')) return;
    var s = document.createElement('style'); s.id = 'ef-style';
    s.textContent = '.ef-shadow{fill:rgba(0,0,0,.28);}.ef-cl{stroke:rgba(0,0,0,.18);stroke-width:2;}.ef-hair{stroke:rgba(0,0,0,.25);stroke-width:1.5;}' +
      '.ef-nose{fill:none;stroke:#B0735E;stroke-width:1.3;opacity:.7;}.ef-brow{fill:none;stroke:#5A4030;stroke-width:2.2;stroke-linecap:round;}' +
      '.ef-lid{fill:none;stroke:#6E4A3A;stroke-width:1.6;stroke-linecap:round;}.ef-lidh{fill:#D9A98F;stroke:#6E4A3A;stroke-width:1.4;}' +
      '.ef-white{fill:#FBF7F2;stroke:#9A6A58;stroke-width:.8;}.ef-iris{fill:#5B6E80;}.ef-pupil{fill:#1B1B1B;transition:r .6s ease;}' +
      '.ef-mouth{fill:none;stroke:#A0544C;stroke-width:1.8;stroke-linecap:round;}.ef-mo{display:none;}' +
      '.ef-lips{fill:#C9867A;fill-opacity:.55;transition:fill .8s ease,fill-opacity .8s ease,transform .8s ease;transform-box:fill-box;transform-origin:center;}' +
      '.is-blue .ef-lips{fill:#5B6FB8;fill-opacity:.8;}.is-swell .ef-lips{transform:scale(1.45,1.9);fill:#C76B66;fill-opacity:.85;}' +
      '.ef-sweat{fill:#E7F4FF;stroke:#8DB8D9;stroke-width:1;opacity:0;transition:opacity .8s ease;}.is-sweat .ef-sweat{opacity:1;}' +
      '.ef-eo,.ef-eh,.ef-ec{opacity:0;transition:opacity .45s ease;}[data-eyes="open"] .ef-eo,[data-eyes="half"] .ef-eh,[data-eyes="closed"] .ef-ec{opacity:1;}' +
      '.is-pin .ef-pupil{r:.6px;}' +
      '.ef-tint{fill:#E9EEF2;opacity:0;transition:opacity .8s ease;}.is-pale .ef-tint{opacity:.32;}' +
      '.ef-hives{fill:#E46A5E;fill-opacity:.55;stroke:#C24B42;stroke-width:1.2;stroke-opacity:.5;opacity:0;transition:opacity .8s ease;}.is-hives .ef-hives{opacity:1;}' +
      '.ef-mot{fill:#9C7FA6;fill-opacity:.28;opacity:0;transition:opacity .8s ease;}.is-mottle .ef-mot{opacity:1;}' +
      '.ef-glove{fill:url(#ef-nit);stroke:#3A3492;stroke-width:1.5;stroke-linejoin:round;}.ef-cuff{fill:url(#ef-nit);}.ef-rim{fill:#9D99EE;stroke:#3A3492;stroke-width:1.3;}' +
      '.ef-gl-cr{fill:none;stroke:#3A3492;stroke-width:1.2;stroke-linecap:round;opacity:.75;}.ef-gl-hi{fill:none;stroke:#FFFFFF;stroke-width:1.5;stroke-linecap:round;opacity:.5;}' +
      '.ef-mask{fill:rgba(220,236,245,.75);stroke:#7FA3B8;stroke-width:3;}.ef-mask-r{fill:none;stroke:#9FBCCD;stroke-width:3;}.ef-valve{fill:#4E6070;}.ef-bag{fill:#E2B341;stroke:#A9822A;stroke-width:3;}' +
      '@media (prefers-reduced-motion:reduce){.ef-eo,.ef-eh,.ef-ec,.ef-lips,.ef-sweat,.ef-tint,.ef-hives,.ef-mot,.ef-pupil{transition-duration:.15s;}}' +
      ':root[data-motion="reduce"] .ef-eo,:root[data-motion="reduce"] .ef-eh,:root[data-motion="reduce"] .ef-ec,:root[data-motion="reduce"] .ef-lips,:root[data-motion="reduce"] .ef-hives{transition-duration:.15s;}';
    document.head.appendChild(s);
  }
  window.NremtFigure = { use: function(set){ SET = set; }, load: load, fig: fig, measure: measure, svg: function(id, name, o){ style(); return svg(id, name, o); }, defs: defs, hair: hair,
    CREDIT: 'People rendered from the MakeHuman model (CC0).' };
})();
