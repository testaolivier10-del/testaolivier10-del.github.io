/* A&P Calculators, tools v2 (docs/tools-v2-anp-calculators-brief.md; standard docs/tools-v2-standard.md).

   The one idea: a body formula is a picture with numbers on its parts, so changing one input visibly changes the
   result by a predictable amount. Eight drawn screens, one formula each, every number on the part it measures:
     Heart      cardiac output = heart rate × stroke volume (a ventricle ejecting a measured stroke volume each beat;
                one minute's output in 1 L bottles, one stripe per beat)
     Oxygen     oxygen used = cardiac output × oxygen taken from each 100 mL (blood packets through a muscle)
     Pressure   mean arterial pressure ≈ diastolic + ⅓ × pulse pressure (a monitor trace whose drawn shape has that
                exact time average, so the area above the MAP line equals the area below it)
     Breathing  minute ventilation = tidal volume × rate; alveolar ventilation = (tidal volume − 150 mL) × rate
     Kidney     clearance = (urine conc. × urine flow) ÷ plasma conc. (the creatinine in a minute of urine, and the
                plasma volume it came from, dot for dot)
     Body       BMI = kg ÷ m² and blood volume ≈ 70 mL per kg
     Solutes    plasma osmolality ≈ 2 × Na + glucose ÷ 18 + urea nitrogen ÷ 2.8 (one drawn particle per 5 mOsm)
     Units      mg/dL × 10 ÷ mass of 1 mmol = mmol/L; × charge = mEq/L (a liter as 10 dL bands; its mass counted in
                millimole packets, each with its charges)
   Formulas, constants and ranges are the course's own (data/tools/calculators.json, the notes pages): see the brief.

   The picture is a pure function of the SHOWN values: each knob sets a target, the shown value chases it, and every
   number, bottle, stripe, dot and the cause line are read from the shown values (never the targets).

   Test yourself: generated practice problems, one kind per screen, each drawn on the same picture with the unknown
   as "?" (revealed, animated, after Check), plus every one of the 89 calculators of the old tool unchanged ("Work it
   out" and "Practice", item ids calculators:<id>:practice). New items: calculators:x-<kind>:drill.

   window.AnpCalcExplore.start(studio) -> { sub, ready(DATA, old) }: sub stands in for the studio for the old tool
   (calculators.js), so its parts live in Test yourself; ready() routes the link. Pure parts for tests:
   window.AnpCalcExplore.KINDS, .gen(kind, seed), .grade(problem, text), .SCENES (formulas). */
(function(){
  'use strict';
  if(window.AnpCalcExplore) return;

  /* ------------------------------------------------------------------ helpers */
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function ss(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ''); }
  function sa(el, k, v){ if(!el) return; v = String(v); if(el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function st(el, t){ if(el && el.textContent !== t) el.textContent = t; }
  function so(el, v){ if(!el) return; v = String(v); if(el.style.opacity !== v) el.style.opacity = v; }
  function comma(s){ var p = String(s).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  // a number at dp decimals with thousands commas (the course's own rounding, data dp)
  function fmt(v, dp){ if(!isFinite(v)) return '?'; var s = (Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp); return comma(s); }
  function scatter(n, seed){ var a = [], i; for(i = 0; i < n; i++) a.push([((i + 1) * 0.6180339887 + (seed || 0)) % 1, ((i + 1) * 0.7548776662 + (seed || 0) * 0.37) % 1]); return a; }
  function rr(x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); return 'M' + f1(x + r) + ',' + f1(y) + 'H' + f1(x + w - r) + 'Q' + f1(x + w) + ',' + f1(y) + ' ' + f1(x + w) + ',' + f1(y + r) + 'V' + f1(y + h - r) + 'Q' + f1(x + w) + ',' + f1(y + h) + ' ' + f1(x + w - r) + ',' + f1(y + h) + 'H' + f1(x + r) + 'Q' + f1(x) + ',' + f1(y + h) + ' ' + f1(x) + ',' + f1(y + h - r) + 'V' + f1(y + r) + 'Q' + f1(x) + ',' + f1(y) + ' ' + f1(x + r) + ',' + f1(y) + 'Z'; }
  function circ(x, y, r){ return 'M' + f1(x - r) + ',' + f1(y) + 'a' + f1(r) + ',' + f1(r) + ' 0 1,0 ' + f1(2 * r) + ',0a' + f1(r) + ',' + f1(r) + ' 0 1,0 ' + f1(-2 * r) + ',0'; }
  function hexp(x, y, r){ var d = ''; for(var i = 0; i < 6; i++){ var a = Math.PI / 3 * i + Math.PI / 6; d += (i ? 'L' : 'M') + f1(x + r * Math.cos(a)) + ',' + f1(y + r * Math.sin(a)); } return d + 'Z'; }
  // a seeded random (problems are reproducible from their seed)
  function rng(seed){ var a = seed >>> 0 || 1; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pickR(r, a, b, step){ var n = Math.round((b - a) / step); return +(a + Math.floor(r() * (n + 1)) * step).toFixed(6); }
  function choose(r, list){ return list[Math.floor(r() * list.length)]; }
  // n points spread in a shape (inside(x, y) in a w x h box) with a minimum gap, from a fixed seed
  function spread(n, w, h, gap, inside, seed){
    var r = rng(seed || 7), pts = [], tries = 0;
    while(pts.length < n && tries < 20000){
      tries++;
      var x = r() * w, y = r() * h, g = tries > 8000 ? gap * 0.7 : gap;
      if(inside && !inside(x, y)) continue;
      if(pts.some(function(p){ return Math.hypot(p[0] - x, p[1] - y) < g; })) continue;
      pts.push([x, y]);
    }
    return pts;
  }

  /* A label on the picture: a white pill with colored text (the idea's color). Pills are sized from the text
     (estimated per character; the sweep measures the real boxes). */
  function labSvg(id, cls){ return '<g class="cx-lab ' + (cls || '') + '" data-r="' + id + '"><rect rx="7"/><text/></g>'; }
  function lab(E, g, text, x, y, anchor, opt){
    if(!g) return;
    opt = opt || {};
    var t = g.lastChild, r = g.firstChild, fs = (opt.fs || 1) * E.fs, w = String(text).length * fs * 0.56 + fs * 0.9, h = fs * 1.5;
    if(!text){ so(g, 0); g._box = null; return; }
    // try the given place, then each alternative, for one clear of everything already placed this frame
    var cands = [[x, y, anchor]].concat(opt.alt || []), gap = 5 / (E.k || 1), pick = null, first = null;
    for(var i = 0; i < cands.length; i++){
      var c = cands[i], a = c[2] || anchor, x0 = a === 'start' ? c[0] : a === 'end' ? c[0] - w : c[0] - w / 2, y0 = c[1] - h / 2;
      var inside = x0 >= E.X0 + 2 && x0 + w <= E.X0 + E.W - 2 && y0 >= 2 && y0 + h <= E.H - 2;
      x0 = clamp(x0, E.X0 + 3, E.X0 + E.W - w - 3); y0 = clamp(y0, 2, E.H - h - 2);
      var bx = [x0, y0, w, h];
      if(!first) first = bx;
      var hit = (E.placed || []).some(function(q){ return x0 < q[0] + q[2] + gap && q[0] < x0 + w + gap && y0 < q[1] + q[3] + gap && q[1] < y0 + h + gap; });
      if(inside && !hit){ pick = bx; break; }
    }
    pick = pick || first;
    so(g, opt.op == null ? 1 : opt.op);
    st(t, text);
    sa(r, 'x', f1(pick[0])); sa(r, 'y', f1(pick[1])); sa(r, 'width', f1(w)); sa(r, 'height', f1(h));
    sa(t, 'x', f1(pick[0] + w / 2)); sa(t, 'y', f1(pick[1] + h / 2 + fs * 0.36)); sa(t, 'font-size', f1(fs));
    g._box = pick;
    if(E.placed) E.placed.push(pick);
  }

  /* The 1 litre bottles: one minute's volume poured into a row of litre bottles. Segments [{ v (litres), cls }] fill the
     bottles in order (one path per class over all bottles) and a stripe marks the end of each event (a beat, a
     breath), so the number of stripes IS the count. */
  function bottlesGeo(box, n, cols){
    var rows = Math.ceil(n / cols), cw = box.w / cols, ch = box.h / rows, bw = cw * 0.62, bh = ch * 0.8, out = [];
    for(var i = 0; i < n; i++){
      var c = i % cols, r = Math.floor(i / cols), x = box.x + c * cw + (cw - bw) / 2, y = box.y + r * ch + (ch - bh) / 2;
      out.push({ x: x, y: y, w: bw, h: bh, neck: bh * 0.2 });
    }
    return out;
  }
  function bottlesArt(geo, cls){
    var body = '', marks = '';
    geo.forEach(function(b){
      var nx = b.x + b.w * 0.32, nw = b.w * 0.36, by = b.y + b.neck;
      body += 'M' + f1(nx) + ',' + f1(b.y) + 'h' + f1(nw) + 'v' + f1(b.neck * 0.55) + 'q' + f1(b.w * 0.32) + ',' + f1(b.neck * 0.2) + ' ' + f1(b.w * 0.32) + ',' + f1(b.neck * 0.45) +
        'V' + f1(b.y + b.h - 4) + 'q0,4 -4,4H' + f1(b.x + 4) + 'q-4,0 -4,-4V' + f1(by) + 'q0,' + f1(-b.neck * 0.25) + ' ' + f1(b.w * 0.32) + ',' + f1(-b.neck * 0.45) + 'Z';
      marks += 'M' + f1(b.x + b.w - 2) + ',' + f1(by + (b.h - b.neck) * 0.5) + 'h-' + f1(b.w * 0.18);
    });
    return '<path class="cx-bottle ' + (cls || '') + '" d="' + body + '"/><path class="cx-bmark" d="' + marks + '"/>';
  }
  // the fill region of a bottle (below its neck): 0 at the bottom, 1 at the shoulder
  function bFill(b, a, z){ var top = b.y + b.neck, h = b.y + b.h - top; return 'M' + f1(b.x + 1.5) + ',' + f1(top + h * (1 - z)) + 'H' + f1(b.x + b.w - 1.5) + 'V' + f1(top + h * (1 - a)) + 'H' + f1(b.x + 1.5) + 'Z'; }
  function bottlesPaths(geo, segs, every){
    var out = {}, acc = 0, stripes = '';
    segs.forEach(function(s){
      var a = acc, z = acc + s.v;
      acc = z;
      if(s.v <= 0) return;
      var d = out[s.cls] || '';
      for(var i = Math.floor(a); i < Math.min(geo.length, Math.ceil(z)); i++){
        var lo = clamp(a - i, 0, 1), hi = clamp(z - i, 0, 1);
        if(hi > lo) d += bFill(geo[i], lo, hi);
      }
      out[s.cls] = d;
      if(s.stripe && z < geo.length){
        var i2 = Math.min(geo.length - 1, Math.floor(z - 1e-9)), f = z - i2, b = geo[i2], top = b.y + b.neck, h = b.y + b.h - top, y = top + h * (1 - f);
        stripes += 'M' + f1(b.x + 2) + ',' + f1(y) + 'H' + f1(b.x + b.w - 2);
      }
    });
    out.stripes = stripes;
    return out;
  }

  /* ================================================================== the screens */
  /* A scene: { id, tab, short, purpose, cue, topics, calc, knobs: [{ key, label, min, max, step, base, unit, tag(v),
     text(v), track(E) -> [x0, y0, x1, y1] (picture units), quiet }], derive(v) -> values, art(E) -> svg, fx(E) -> svg,
     draw(E, R, v, d, t, mask), cause(v, d) -> parts, take(v, d) -> text | null, say(v, d), note, kinds } */
  var SCENES = [];

  /* Two compositions. Panel A (the body part) is drawn in its own 600 x 440 box in both; panel B (the result) is
     beside it on a wide screen (400 x 440) and under it on a tall one (600 x 280). */
  var LAY = {
    wide: { id: 'wide', w: 1000, h: 440, A: { x: 0, y: 0, w: 600, h: 440 }, B: { x: 600, y: 0, w: 400, h: 440 } },
    tall: { id: 'tall', w: 600, h: 724, A: { x: 0, y: 0, w: 600, h: 440 }, B: { x: 0, y: 444, w: 600, h: 280 } }
  };

  /* ------------------------------------------------------------------ 1. Heart: cardiac output */
  (function(){
    var ESV = 50;   // mL left in the ventricle after each beat (drawn; stroke volume is what leaves)
    var LVC = [350, 268], LVROT = -24;   // the left ventricle's cavity center and tilt toward the apex
    // the cavity: a rounded cone (base up, toward the valves) whose AREA grows with the volume in it
    function cavity(vol){
      var k = Math.sqrt(vol / 120), cx = LVC[0], cy = LVC[1], w = 38 * k, h = 96 * k, top = cy - 52 * k;
      return 'M' + f1(cx - w) + ',' + f1(top) + 'C' + f1(cx - w * 1.08) + ',' + f1(top + h * 0.6) + ' ' + f1(cx - w * 0.4) + ',' + f1(top + h) + ' ' + f1(cx) + ',' + f1(top + h) +
        'C' + f1(cx + w * 0.4) + ',' + f1(top + h) + ' ' + f1(cx + w * 1.08) + ',' + f1(top + h * 0.6) + ' ' + f1(cx + w) + ',' + f1(top) + 'Q' + f1(cx) + ',' + f1(top - 16 * k) + ' ' + f1(cx - w) + ',' + f1(top) + 'Z';
    }
    // the aorta's center line: up from the ventricle's outflow, over the arch, down behind the heart to the body
    var AORTA = [[340, 168], [334, 118], [340, 76], [372, 48], [424, 44], [470, 62], [496, 100], [506, 150], [508, 214]];
    function along(u){ var n = AORTA.length - 1, f = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; return [lerp(AORTA[i][0], AORTA[i + 1][0], t), lerp(AORTA[i][1], AORTA[i + 1][1], t)]; }
    function stripX(hr){ return 70 + (hr - 40) / 160 * 460; }
    SCENES.push({
      id: 'heart', tab: 'Heart', short: 'Heart', topics: ['cardiac-output'], calc: 'cardiac-output',
      purpose: 'Beats per minute times the blood in each beat',
      cue: 'Drag the heart rate', thing: 'the heart rate',
      knobs: [
        { key: 'HR', label: 'Heart rate', min: 40, max: 200, step: 1, base: 72, unit: 'beats/min',
          tag: function(v){ return Math.round(v) + ' beats/min'; }, text: function(v){ return Math.round(v) + ' beats per minute'; },
          track: function(){ return [stripX(40), 398, stripX(200), 398]; }, role: 'hr', sides: ['up', 'right', 'left'] },
        { key: 'SV', label: 'Stroke volume', min: 20, max: 130, step: 1, base: 70, unit: 'mL', quiet: true,
          tag: function(v){ return Math.round(v) + ' mL each beat'; }, text: function(v){ return Math.round(v) + ' milliliters each beat'; },
          track: function(){ return [246, 282, 246, 160]; }, role: 'sv', sides: ['left', 'up', 'down', 'right'] }
      ],
      derive: function(v){ var hr = Math.round(v.HR), sv = Math.round(v.SV); return { hr: hr, sv: sv, ml: hr * sv, co: hr * sv / 1000 }; },
      art: function(E){
        var B = E.B, geo = bottles(E);
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          // great veins and the pulmonary trunk behind, then the heart in front view with a window cut into the left ventricle
          '<path class="cx-vein" d="M214,40 V150" />' +
          '<path class="cx-aorta" d="M' + AORTA.map(function(p){ return f1(p[0]) + ',' + f1(p[1]); }).join('L') + '"/>' +
          '<path class="cx-aorta-in" d="M' + AORTA.map(function(p){ return f1(p[0]) + ',' + f1(p[1]); }).join('L') + '"/>' +
          '<path class="cx-pulmtr" d="M286,170 C276,120 296,86 330,74 C350,68 372,72 392,82" />' +
          '<path class="cx-heart-wall" d="M190,150 C150,200 164,300 252,346 C306,374 372,398 398,392 C428,384 446,334 452,272 C460,198 430,138 372,126 C320,114 240,112 190,150Z"/>' +
          '<path class="cx-ra" d="M190,150 C160,170 156,232 190,262 C214,280 236,250 234,214 C232,174 222,146 190,150Z"/>' +
          '<path class="cx-groove" d="M300,130 C292,200 322,300 392,388" />' +
          '<path class="cx-lvwall" d="M' + f1(LVC[0] - 62) + ',' + f1(LVC[1] - 66) + ' C' + f1(LVC[0] - 78) + ',' + f1(LVC[1] + 30) + ' ' + f1(LVC[0] - 26) + ',' + f1(LVC[1] + 84) + ' ' + f1(LVC[0] + 4) + ',' + f1(LVC[1] + 84) +
            ' C' + f1(LVC[0] + 40) + ',' + f1(LVC[1] + 84) + ' ' + f1(LVC[0] + 80) + ',' + f1(LVC[1] + 30) + ' ' + f1(LVC[0] + 62) + ',' + f1(LVC[1] - 66) + ' Q' + f1(LVC[0]) + ',' + f1(LVC[1] - 92) + ' ' + f1(LVC[0] - 62) + ',' + f1(LVC[1] - 66) + 'Z" transform="rotate(' + LVROT + ' ' + LVC[0] + ' ' + LVC[1] + ')"/>' +
          // the monitor strip: 6 seconds of the ECG
          '<rect class="cx-strip" x="40" y="388" width="520" height="44" rx="8"/>' +
          '<path class="cx-strip-grid" d="' + (function(){ var d = ''; for(var i = 1; i < 6; i++) d += 'M' + f1(40 + i * 520 / 6) + ',392V428'; return d; })() + '"/>' +
          // panel B: the bottles
          // on a phone the title keeps right of the heart rate knob's "Drag" chip (review fix, 2026-12-23)
          (E.L.id === 'wide' ? '<text class="cx-btitle" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + 28) + '" font-size="' + f1(E.fs) + '">Pumped in 1 minute, in 1 L bottles</text>' :
            '<text class="cx-btitle" style="text-anchor:end" x="' + f1(B.x + B.w - 140) + '" y="' + f1(B.y + 18) + '" font-size="' + f1(E.fsS) + '">1 min, in 1 L bottles</text>') +
          bottlesArt(geo, 'is-blood');
      },
      fx: function(E){
        return '<g transform="rotate(' + LVROT + ' ' + LVC[0] + ' ' + LVC[1] + ')"><path class="cx-cavity" data-r="cav"/><path class="cx-valve" data-r="valve"/><path class="cx-valve" data-r="valve2"/></g>' +
          '<path class="cx-bolus" data-r="bolus"/>' +
          '<path class="cx-ecg" data-r="ecg"/><path class="cx-ecg-cur" data-r="cur"/>' +
          '<path class="cx-fill is-blood" data-r="fill"/><path class="cx-stripes" data-r="stripes"/>' +
          labSvg('lAo', 'is-co') + labSvg('lStrip', 'is-hr') + labSvg('lTot', 'is-co') + labSvg('lQ', 'is-q');
      },
      draw: function(E, R, v, d, t, mask){
        // the beat: systole the first third of each cycle, then filling
        var ph = E.still ? 0.95 : (t * d.hr / 60) % 1, sv = d.sv, edv = ESV + sv;
        var vol = ph < 0.32 ? lerp(edv, ESV, ss(ph / 0.32)) : lerp(ESV, edv, 1 - Math.pow(1 - (ph - 0.32) / 0.68, 2.2));
        if(mask.SV) vol = ph < 0.32 ? lerp(120, ESV, ss(ph / 0.32)) : lerp(ESV, 120, 1 - Math.pow(1 - (ph - 0.32) / 0.68, 2.2));
        sa(R.cav, 'd', cavity(vol));
        // the mitral valve (inlet, left) shuts and the aortic valve (outlet, right) opens while the ventricle squeezes
        var vt = LVC[1] - 52 * Math.sqrt(vol / 120) - 4, vx = LVC[0];
        sa(R.valve, 'd', ph < 0.32 ? 'M' + f1(vx - 44) + ',' + f1(vt) + 'L' + f1(vx - 8) + ',' + f1(vt + 4) : 'M' + f1(vx - 44) + ',' + f1(vt) + 'L' + f1(vx - 30) + ',' + f1(vt + 30));
        sa(R.valve2, 'd', ph < 0.32 ? 'M' + f1(vx + 44) + ',' + f1(vt) + 'L' + f1(vx + 34) + ',' + f1(vt - 26) : 'M' + f1(vx + 44) + ',' + f1(vt) + 'L' + f1(vx + 8) + ',' + f1(vt + 4));
        // the blood leaving this beat: a bolus whose drawn area is the stroke volume, carried up the aorta
        if(!E.still && ph < 0.75){ var p = along(ph / 0.75), r = 6 + Math.sqrt((mask.SV ? 70 : sv) / 130) * 16; sa(R.bolus, 'd', circ(p[0], p[1], r)); so(R.bolus, ph < 0.62 ? 1 : 1 - (ph - 0.62) / 0.13); }
        else so(R.bolus, 0);
        // the ECG: 6 seconds, one complex per beat at the shown rate
        if(R.ecg._hr !== d.hr || R.ecg._m !== !!mask.HR){
          R.ecg._hr = d.hr; R.ecg._m = !!mask.HR;
          var per = 60 / (mask.HR ? 75 : d.hr), path = 'M40,414', x = 40;
          for(var s = per * 0.35; s < 6; s += per){
            var bx = 40 + s / 6 * 520;
            path += 'L' + f1(bx - 9) + ',414l3,-3l3,3L' + f1(bx - 1) + ',414l2,6l4,-28l4,30l2,-8L' + f1(bx + 18) + ',414q6,-8 12,0';
          }
          R.ecg.setAttribute('d', path + 'L560,414');
        }
        var cx = 40 + ((E.still ? 5.5 : t) % 6) / 6 * 520;
        sa(R.cur, 'd', 'M' + f1(cx) + ',392V430');
        // one minute in the bottles: one stripe per beat
        var geo = bottles(E), segs = [];
        if(mask.HR) segs.push({ v: d.co, cls: 'f' });
        else if(!mask.CO){ for(var b = 0; b < d.hr; b++) segs.push({ v: sv / 1000, cls: 'f', stripe: true }); }
        var pth = bottlesPaths(geo, segs);
        sa(R.fill, 'd', pth.f || 'M0,0'); sa(R.stripes, 'd', pth.stripes || 'M0,0');
        // labels
        lab(E, R.lStrip, '', 0, 0);
        lab(E, R.lAo, 'To the body', 508, 252, 'middle', { alt: [[508, 300, 'middle'], [590, 200, 'end']] });
        var last = geo[Math.min(geo.length - 1, Math.max(0, Math.ceil(d.co) - 1))];
        if(mask.CO) lab(E, R.lQ, '? L', E.B.x + E.B.w / 2, E.bottleTop + E.bottleH / 2, 'middle', { fs: 1.3 });
        else lab(E, R.lQ, '', 0, 0);
        lab(E, R.lTot, mask.CO ? '' : fmt(d.co, 2) + ' L', E.L.id === 'wide' ? E.B.x + E.B.w / 2 : E.B.x + E.B.w - 70, E.L.id === 'wide' ? E.B.y + E.B.h - 18 : E.B.y + 18, 'middle', { fs: 1.15 });
        void last;
      },
      cause: function(v, d, mask){
        return [{ t: mask.HR ? '? beats/min' : d.hr + ' beats/min', role: 'hr' }, { t: mask.SV ? '? mL each beat' : d.sv + ' mL each beat', role: 'sv', join: '×' },
          { t: mask.CO ? '? L/min' : fmt(d.co, 2) + ' L/min', role: 'co', join: '=' }];
      },
      take: function(v, d){
        if(d.hr > 150) return 'At ' + d.hr + ' beats/min a real ventricle has little time to fill, so its stroke volume usually falls: a faster heart does not always pump more.';
        if(d.co < 4) return fmt(d.co, 1) + ' L/min is below the resting range (about 4 to 8): less blood reaches the tissues each minute.';
        if(d.co > 8) return fmt(d.co, 1) + ' L/min is above the resting range, as in exercise.';
        return 'About ' + fmt(d.co, 1) + ' L/min, the resting range: roughly all 5 L of your blood passes each side of the heart every minute.';
      },
      say: function(v, d){ return d.hr + ' beats per minute times ' + d.sv + ' milliliters each beat is ' + fmt(d.co, 2) + ' liters per minute.'; },
      note: 'Cardiac output (CO) is the blood one ventricle pumps each minute: heart rate (HR, beats per minute) times stroke volume (SV, the milliliters that leave with each beat). The ventricle keeps about 50 mL after each beat (drawn); the stroke volume is what leaves. Each stripe in a bottle is one beat; the bottles hold one minute. A resting adult pumps about 4 to 8 L/min, typically near 5.'
    });
    function bottles(E){
      var B = E.B, wide = E.L.id === 'wide', box = wide ? { x: B.x + 16, y: B.y + 46, w: B.w - 32, h: B.h - 92 } : { x: B.x + 10, y: B.y + 34, w: B.w - 20, h: B.h - 40 };
      E.bottleTop = box.y; E.bottleH = box.h;
      return bottlesGeo(box, 30, wide ? 5 : 10);
    }
  })();


  /* ------------------------------------------------------------------ 2. Oxygen: the Fick principle */
  (function(){
    var X0 = 170, X1 = 430, TY = 250;           // where the capillary runs through the muscle (A coordinates)
    function content(x, ca, cv){ return x < X0 ? ca : x > X1 ? cv : lerp(ca, cv, (x - X0) / (X1 - X0)); }
    function tilesBox(E){ var B = E.B; return E.L.id === 'wide' ? { x: B.x + 18, y: B.y + 70, w: B.w - 36, h: B.h - 128, cols: 20 } : { x: B.x + 14, y: B.y + 50, w: B.w - 28, h: B.h - 62, cols: 25 }; }
    var DOTS = scatter(60, 0.21);
    SCENES.push({
      id: 'oxygen', tab: 'Oxygen use', short: 'O\u2082', topics: ['gas-exchange', 'oxygen-transport'], calc: 'oxygen-content',
      purpose: 'Blood flow times the oxygen taken from it',
      cue: 'Drag the oxygen left in the vein', thing: 'the venous oxygen',
      knobs: [
        { key: 'CV', label: 'Oxygen left in each 100 mL of venous blood', min: 5, max: 19, step: 0.5, base: 15, unit: 'mL per 100 mL',
          tag: function(v){ return 'Vein: ' + fmt(v, 1) + ' mL left'; }, text: function(v){ return fmt(v, 1) + ' mL of oxygen left in each 100 milliliters'; },
          track: function(){ return [530, 340, 530, 196]; }, role: 'o2', sides: ['left', 'right', 'up', 'down'],
          // the body uses at least about 150 mL O\u2082/min, so the knobs keep CO × (20 − venous) × 10 at 150 or more
          lim: function(T, v){ return Math.min(v, Math.floor((20 - 15 / (T.CO || 5)) * 2) / 2); } },
        { key: 'CO', label: 'Blood flow (cardiac output)', min: 2, max: 20, step: 0.5, base: 5, unit: 'L/min', quiet: true,
          tag: function(v){ return fmt(v, 1) + ' L/min'; }, text: function(v){ return fmt(v, 1) + ' liters per minute'; },
          track: function(){ return [36, 200, 150, 200]; }, role: 'co', sides: ['up', 'down'],
          lim: function(T, v){ return Math.max(v, Math.ceil(15 / (20 - (T.CV != null ? T.CV : 15)) * 2) / 2); } }
      ],
      derive: function(v){ var ca = v.CA || 20, cv = Math.min(ca - 0.5, Math.round(v.CV * 2) / 2), co = Math.round(v.CO * 2) / 2; return { ca: ca, cv: cv, co: co, diff: ca - cv, lots: co * 10, vo2: co * (ca - cv) * 10 }; },
      art: function(E){
        var B = E.B, fib = '';
        for(var i = 0; i < 7; i++){ var y = 132 + i * 38; if(Math.abs(y - TY) < 28) continue; fib += '<path class="cx-fiber" d="' + rr(150, y, 300, 30, 15) + '"/><path class="cx-stria" d="' + (function(){ var d = ''; for(var x = 162; x < 440; x += 9) d += 'M' + x + ',' + (y + 4) + 'v22'; return d; })() + '"/>'; }
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<path class="cx-tissue" d="' + rr(140, 118, 320, 272, 26) + '"/>' + fib +
          '<path class="cx-vessel is-art" d="M10,' + (TY - 22) + 'H' + X0 + 'V' + (TY + 22) + 'H10Z"/>' +
          '<path class="cx-vessel is-cap" d="M' + X0 + ',' + (TY - 18) + 'H' + X1 + 'V' + (TY + 18) + 'H' + X0 + 'Z"/>' +
          '<path class="cx-vessel is-ven" d="M' + X1 + ',' + (TY - 22) + 'H590V' + (TY + 22) + 'H' + X1 + 'Z"/>' +
          '<text class="cx-btitle" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '">1 minute of blood, in 100 mL lots</text>' +
          '<path class="cx-tiles" data-r="tiles"/>';
      },
      fx: function(E){
        var h = '<path class="cx-o2fly" data-r="fly"/>';
        for(var i = 0; i < 6; i++) h += '<g data-r="pk' + i + '"><path class="cx-packet"/><path class="cx-o2"/></g>';
        return h + '<path class="cx-tilebar" data-r="tbar"/>' + labSvg('lArt', 'is-o2') + labSvg('lMus', 'is-take') + labSvg('lTot', 'is-vo2') + labSvg('lQ', 'is-q');
      },
      draw: function(E, R, v, d, t, mask){
        // packets of 100 mL ride the vessel at a speed that grows with the flow; each carries its oxygen as dots
        var speed = 30 + d.co * 12, sp = (E.still ? 0.3 : t) * speed;
        for(var i = 0; i < 6; i++){
          var x = ((sp + i * 100) % 600) - 10, c = mask.CV ? (x < X0 ? d.ca : x > X1 ? null : d.ca) : content(x, d.ca, d.cv), g = R['pk' + i];
          if(c == null){ so(g, 0); continue; }
          so(g, x < -20 || x > 590 ? 0 : 1);
          var k = clamp((c - 5) / 15, 0, 1), pkt = g.firstChild, ox = g.lastChild;
          sa(pkt, 'd', rr(x - 26, TY - 15, 52, 30, 14)); sa(pkt, 'style', '--k:' + k.toFixed(2));
          var n = Math.round(c), dd = '';
          for(var j = 0; j < n; j++){ var cx = x - 20 + (j % 7) * 6.6, cy = TY - 9 + Math.floor(j / 7) * 6.2; dd += circ(cx, cy, 2.1); }
          sa(ox, 'd', dd || 'M0,0');
        }
        // oxygen leaving the capillary into the fibers: more dots for more oxygen used each minute
        var nf = mask.VO2 || mask.CV ? 10 : clamp(Math.round(d.vo2 / 18), 2, 60), fd = '';
        for(var f = 0; f < nf; f++){
          var pp = DOTS[f], ph = E.still ? 0.5 : ((t * 0.35 + pp[1]) % 1), fx = X0 + 12 + pp[0] * (X1 - X0 - 24), side = f % 2 ? 1 : -1, fy = TY + side * (20 + ph * 70);
          fd += circ(fx, fy, 2.4 * (1 - ph * 0.5));
        }
        sa(R.fly, 'd', fd);
        // one minute of blood: one tile per 100 mL pumped; the orange in each is the oxygen taken from it
        var tb = tilesBox(E), cols = tb.cols, rows = 10, tw = tb.w / cols, th = tb.h / rows, nT = Math.min(cols * rows, Math.round(d.lots)), tiles = '', bars = '';
        var fr = mask.VO2 || mask.CV ? 0 : d.diff / d.ca;
        for(var q = 0; q < (mask.CO ? 0 : nT); q++){
          var cc = q % cols, rw = Math.floor(q / cols), x0 = tb.x + cc * tw + 1.5, y0 = tb.y + rw * th + 1.5, w = tw - 3, hh = th - 3;
          tiles += 'M' + f1(x0) + ',' + f1(y0) + 'h' + f1(w) + 'v' + f1(hh) + 'h' + f1(-w) + 'Z';
          if(fr > 0) bars += 'M' + f1(x0) + ',' + f1(y0 + hh * (1 - fr)) + 'h' + f1(w) + 'v' + f1(hh * fr) + 'h' + f1(-w) + 'Z';
        }
        sa(R.tiles, 'd', tiles || 'M0,0'); sa(R.tbar, 'd', bars || 'M0,0');
        lab(E, R.lArt, 'Artery: ' + fmt(d.ca, 1) + ' mL O\u2082 in each 100 mL', 300, 64, 'middle', { alt: [[300, 96, 'middle']] });
        lab(E, R.lMus, mask.CV ? 'Muscle takes ? mL from each 100 mL' : 'Muscle takes ' + fmt(d.diff, 1) + ' mL from each 100 mL', 300, 412, 'middle');
        var wide = E.L.id === 'wide';
        lab(E, R.lTot, mask.VO2 ? '' : fmt(d.vo2, 0) + ' mL O\u2082 used', wide ? E.B.x + E.B.w / 2 : E.B.x + E.B.w / 2, wide ? E.B.y + E.B.h - 24 : E.B.y + 40, 'middle', { fs: 1.1 });
        lab(E, R.lQ, mask.VO2 ? '? mL O\u2082 used' : '', E.B.x + E.B.w / 2, wide ? E.B.y + E.B.h - 24 : E.B.y + 40, 'middle', { fs: 1.1 });
      },
      cause: function(v, d, mask){
        return [{ t: mask.CO ? '? L/min' : fmt(d.co, 1) + ' L/min', role: 'co' }, { t: mask.CO ? '? lots of 100 mL' : fmt(d.lots, 0) + ' lots of 100 mL', role: 'co', join: '=' },
          { t: mask.CV ? '? mL taken from each' : fmt(d.diff, 1) + ' mL taken from each', role: 'take', join: '×' }, { t: mask.VO2 ? '? mL O\u2082/min' : fmt(d.vo2, 0) + ' mL O\u2082/min', role: 'vo2', join: '=' }];
      },
      take: function(v, d){ return d.vo2 > 600 ? 'Exercise: muscles take more oxygen from each 100 mL and the heart pumps more, so oxygen use climbs many times over rest.' : 'At rest about 250 mL of oxygen a minute: 5 L of blood, each 100 mL giving up about 5 mL.'; },
      say: function(v, d){ return fmt(d.co, 1) + ' liters per minute, ' + fmt(d.diff, 1) + ' milliliters taken from each 100: ' + fmt(d.vo2, 0) + ' milliliters of oxygen per minute.'; },
      note: 'Oxygen used each minute = blood flow × oxygen taken out of each 100 mL (the Fick principle; turned around, it measures cardiac output). Arterial blood carries about 20 mL of oxygen in each 100 mL; resting venous blood about 15, so each 100 mL gives up about 5 mL. 5 L/min is 50 lots of 100 mL: 50 × 5 = 250 mL a minute, a resting adult\u2019s oxygen use. Each tile is 100 mL of blood pumped this minute; the orange part of it is the share of its oxygen the tissues took.'
    });
  })();

  /* ------------------------------------------------------------------ 3. Pressure: mean arterial pressure */
  (function(){
    // one beat's shape, 0 at diastole and 1 at the systolic peak, with a dicrotic notch; raised to a power so its
    // time average is exactly 1/3 (the resting shape the "diastolic + one third of the pulse pressure" rule assumes)
    function base(u){ if(u < 0.12) return ss(u / 0.12); if(u < 0.34) return 1 - 0.42 * ss((u - 0.12) / 0.22); if(u < 0.4) return 0.58 + 0.05 * Math.sin((u - 0.34) / 0.06 * Math.PI); return 0.58 * Math.pow(1 - (u - 0.4) / 0.6, 1.25); }
    var POW = (function(){ var lo = 0.2, hi = 5; for(var it = 0; it < 50; it++){ var m = (lo + hi) / 2, s = 0; for(var i = 0; i < 2000; i++) s += Math.pow(base((i + 0.5) / 2000), m); s /= 2000; if(s > 1 / 3) lo = m; else hi = m; } return (lo + hi) / 2; })();
    function shape(u){ return Math.pow(base(u), POW); }
    var SX0 = 56, SX1 = 544, SY0 = 52, SY1 = 318, BEAT = (SX1 - SX0) / 3;
    function y(p){ return SY1 - (p - 30) / 180 * (SY1 - SY0); }
    function xAt(b, u){ return SX0 + (b + u) * BEAT; }
    var PEAKX = xAt(1, 0.12), TROUGHX = xAt(2, 0);
    SCENES.push({
      id: 'pressure', tab: 'Pressure', short: 'Pressure', topics: ['blood-pressure-flow'], calc: 'map',
      purpose: 'The average pressure in your arteries over a beat',
      cue: 'Drag the top of the wave', thing: 'the systolic pressure',
      knobs: [
        { key: 'SBP', label: 'Systolic pressure', min: 80, max: 200, step: 1, base: 120, unit: 'mm Hg',
          tag: function(v){ return Math.round(v) + ' systolic'; }, text: function(v){ return Math.round(v) + ' millimeters of mercury systolic'; },
          track: function(){ return [PEAKX, y(80), PEAKX, y(200)]; }, role: 'sbp', sides: ['up', 'right', 'left'], lim: function(T, v){ return Math.max(v, (T.DBP || 80) + 10); } },
        { key: 'DBP', label: 'Diastolic pressure', min: 40, max: 120, step: 1, base: 80, unit: 'mm Hg', quiet: true,
          tag: function(v){ return Math.round(v) + ' diastolic'; }, text: function(v){ return Math.round(v) + ' millimeters of mercury diastolic'; },
          track: function(){ return [TROUGHX, y(40), TROUGHX, y(120)]; }, role: 'dbp', sides: ['down', 'right', 'left'], lim: function(T, v){ return Math.min(v, (T.SBP || 120) - 10); } }
      ],
      derive: function(v){ var s = Math.round(v.SBP), dd = Math.round(v.DBP); if(s < dd + 10) s = dd + 10; var pp = s - dd; return { sbp: s, dbp: dd, pp: pp, map: dd + pp / 3 }; },
      art: function(E){
        var g = '';
        for(var p = 40; p <= 200; p += 20) g += 'M' + SX0 + ',' + f1(y(p)) + 'H' + SX1;
        var ticks = '';
        for(var p2 = 40; p2 <= 200; p2 += 40) ticks += '<text class="cx-scr-t" x="' + (SX0 - 8) + '" y="' + f1(y(p2) + 4) + '" font-size="' + f1(E.fsS) + '">' + p2 + '</text>';
        var B = E.B, cx = B.x + B.w / 2, cy = B.y + B.h / 2 + (E.L.id === 'wide' ? 10 : 12);
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<path class="cx-mon" d="' + rr(14, 14, 572, 412, 26) + '"/><path class="cx-scr" d="' + rr(30, 30, 540, 306, 12) + '"/>' +
          '<path class="cx-scr-g" d="' + g + '"/>' + ticks +
          '<text class="cx-scr-u" x="' + (SX0 - 8) + '" y="' + (SY0 - 10) + '" font-size="' + f1(E.fsS) + '">mm Hg</text>' +
          '<path class="cx-mon-panel" d="' + rr(30, 348, 540, 64, 12) + '"/>' +
          // panel B: the artery in cross section, its wall stretched by the pressure now
          '<text class="cx-btitle" x="' + f1(cx) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '">The artery right now</text>' +
          '<circle class="cx-art-out" data-r="aout" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="90"/><circle class="cx-art-mid" data-r="amid" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="80"/><circle class="cx-art-lum" data-r="alum" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="70"/>';
      },
      fx: function(E){
        return '<path class="cx-map-hi" data-r="hi"/><path class="cx-map-lo" data-r="lo"/><path class="cx-wave" data-r="wave"/><path class="cx-mapline" data-r="mapl"/><path class="cx-pp" data-r="pp"/>' +
          '<path class="cx-sweep" data-r="sw"/><circle class="cx-sweep-dot" data-r="swd" r="6"/>' +
          '<text class="cx-mon-num" data-r="num" x="300" y="392"/>' +
          labSvg('lMap', 'is-map') + labSvg('lPP', 'is-pp') + labSvg('lNow', 'is-now') + labSvg('lQ', 'is-q');
      },
      draw: function(E, R, v, d, t, mask){
        var s = d.sbp, dd = d.dbp, pp = s - dd, map = dd + pp / 3, wave = '', hi = '', lo = '', ym = y(map);
        for(var b = 0; b < 3; b++){
          var pts = [];
          for(var i = 0; i <= 60; i++){ var u = i / 60; pts.push([xAt(b, u), y(dd + pp * shape(u))]); }
          wave += (b ? 'L' : 'M') + pts.map(function(p){ return f1(p[0]) + ',' + f1(p[1]); }).join('L');
          // the areas above and below the mean, which are equal over a beat
          var up = '', dn = '';
          pts.forEach(function(p, k){ var yy = Math.min(p[1], ym), yl = Math.max(p[1], ym); up += (k ? 'L' : 'M') + f1(p[0]) + ',' + f1(yy); dn += (k ? 'L' : 'M') + f1(p[0]) + ',' + f1(yl); });
          hi += up + 'L' + f1(xAt(b, 1)) + ',' + f1(ym) + 'L' + f1(xAt(b, 0)) + ',' + f1(ym) + 'Z';
          lo += dn + 'L' + f1(xAt(b, 1)) + ',' + f1(ym) + 'L' + f1(xAt(b, 0)) + ',' + f1(ym) + 'Z';
        }
        if(mask.SBP){ ym = y(v.MAPG); wave = 'M' + SX0 + ',' + f1(y(dd)) + 'H' + SX1; hi = lo = 'M0,0'; }
        sa(R.wave, 'd', wave);
        var showMap = !mask.MAP;
        sa(R.hi, 'd', showMap ? hi : 'M0,0'); sa(R.lo, 'd', showMap ? lo : 'M0,0');
        sa(R.mapl, 'd', showMap ? 'M' + SX0 + ',' + f1(ym) + 'H' + SX1 : 'M0,0');
        var bx = xAt(0, 0.12);
        sa(R.pp, 'd', 'M' + f1(bx - 14) + ',' + f1(y(s)) + 'h10M' + f1(bx - 9) + ',' + f1(y(s)) + 'V' + f1(y(dd)) + 'M' + f1(bx - 14) + ',' + f1(y(dd)) + 'h10');
        // the sweep: where the beat is now (one beat a second) and the artery's size at that pressure
        var tt = E.still ? 1.5 : (t % 3), sx = SX0 + tt * BEAT, uu = tt % 1, pNow = dd + pp * shape(uu);
        sa(R.sw, 'd', 'M' + f1(sx) + ',' + SY0 + 'V' + SY1); sa(R.swd, 'cx', f1(sx)); sa(R.swd, 'cy', f1(y(pNow)));
        var rl = 40 + pNow * 0.26;
        sa(R.alum, 'r', f1(rl)); sa(R.amid, 'r', f1(rl + 9)); sa(R.aout, 'r', f1(rl + 19));
        st(R.num, 'ABP ' + (mask.SBP ? '?' : s) + '/' + (mask.DBP ? '?' : dd) + ' (' + (mask.MAP ? '?' : Math.round(map)) + ')'); sa(R.num, 'font-size', f1(Math.max(E.fs * 1.5, 22)));
        lab(E, R.lMap, showMap ? 'MAP ' + fmt(map, 0) : '', SX1 - 6, ym - E.fs * 1.1, 'end', { alt: [[SX1 - 6, ym + E.fs * 1.1, 'end'], [SX1 - 90, ym - E.fs * 1.1, 'end']] });
        lab(E, R.lPP, mask.PP ? 'Pulse pressure ?' : 'Pulse pressure ' + pp, bx - 14, y(dd) + E.fs * 1.4, 'start', { alt: [[SX0 + 4, y(s) - E.fs * 1.4, 'start'], [bx - 14, y(dd) + E.fs * 3, 'start'], [SX0 + 4, y(dd) + E.fs * 4.6, 'start'], [SX1 - 4, y(s) - E.fs * 1.4, 'end']] });
        var B = E.B;
        lab(E, R.lNow, Math.round(pNow) + ' mm Hg now', B.x + B.w / 2, B.y + B.h - (E.L.id === 'wide' ? 40 : 22), 'middle');
        lab(E, R.lQ, mask.MAP ? 'MAP ?' : '', SX1 - 6, y(dd + pp / 3) - E.fs * 1.1, 'end', { alt: [[SX1 - 6, y(dd) + E.fs * 1.6, 'end']] });
      },
      cause: function(v, d, mask){
        return [{ t: mask.DBP ? '? diastolic' : d.dbp + ' diastolic', role: 'dbp' }, { t: mask.PP || mask.SBP ? '⅓ × ? pulse pressure' : '⅓ × ' + d.pp + ' pulse pressure', role: 'pp', join: '+' },
          { t: mask.MAP ? 'MAP ? mm Hg' : 'MAP ' + fmt(d.map, 0) + ' mm Hg', role: 'map', join: '=' }];
      },
      take: function(v, d){
        if(d.map < 65) return 'A MAP under about 65 mm Hg may not push enough blood through the brain, heart and kidneys.';
        return 'MAP sits nearer the diastolic number because a resting heart spends about two thirds of each beat in diastole; the shaded areas above and below the line are equal.';
      },
      say: function(v, d){ return d.sbp + ' over ' + d.dbp + ': pulse pressure ' + d.pp + ', mean arterial pressure about ' + fmt(d.map, 0) + '.'; },
      note: 'Mean arterial pressure (MAP) is the average pressure in your arteries over a whole beat. At rest the heart spends about two thirds of each beat in diastole, so MAP ≈ diastolic + ⅓ × pulse pressure (pulse pressure = systolic − diastolic). The wave on the monitor is drawn with exactly that average: the shaded area above the MAP line equals the area below it. The one third rule fits a resting heart; at fast rates diastole shortens and the true mean moves up toward the halfway point. Resting MAP is about 70 to 100 mm Hg.'
    });
  })();

  /* ------------------------------------------------------------------ 4. Breathing: minute and alveolar ventilation */
  (function(){
    var VD = 150;
    function stripX(rr){ return 124 + (rr - 6) / 24 * 410; }
    function scaleY(tv){ return 330 - (tv - 200) / 800 * 230; }
    function lungL(k){ var c = 228; return 'M' + f1(c + 50) + ',132 C' + f1(c - 40 * k) + ',118 ' + f1(c - 92 * k) + ',210 ' + f1(c - 86 * k) + ',' + f1(330 + 14 * (k - 1) * 3) + ' C' + f1(c - 40) + ',' + f1(352 + 20 * (k - 1)) + ' ' + f1(c + 30) + ',' + f1(348 + 20 * (k - 1)) + ' ' + f1(c + 54) + ',322 Z'; }
    function lungR(k){ var c = 372; return 'M' + f1(c - 50) + ',132 C' + f1(c + 40 * k) + ',118 ' + f1(c + 92 * k) + ',210 ' + f1(c + 86 * k) + ',' + f1(330 + 14 * (k - 1) * 3) + ' C' + f1(c + 40) + ',' + f1(352 + 20 * (k - 1)) + ' ' + f1(c - 30) + ',' + f1(348 + 20 * (k - 1)) + ' ' + f1(c - 54) + ',322 Z'; }
    var AIRWAY = 'M300,40 V150 M300,150 L262,182 L236,228 M262,182 L246,250 M236,228 L206,262 M236,228 L228,286 M300,150 L338,182 L364,228 M338,182 L354,250 M364,228 L394,262 M364,228 L372,286';
    var SACS = [[206, 262], [228, 286], [246, 250], [394, 262], [372, 286], [354, 250], [196, 296], [404, 296], [220, 316], [380, 316]];
    function bottles(E){
      var B = E.B, wide = E.L.id === 'wide', box = wide ? { x: B.x + 16, y: B.y + 46, w: B.w - 32, h: B.h - 100 } : { x: B.x + 10, y: B.y + 34, w: B.w - 20, h: B.h - 40 };
      return bottlesGeo(box, 30, wide ? 5 : 10);
    }
    SCENES.push({
      id: 'breath', tab: 'Breathing', short: 'Breath', topics: ['lung-volumes'], calc: 'ventilation',
      purpose: 'Air moved each minute, and how much reaches the alveoli',
      cue: 'Drag the breath size', thing: 'the tidal volume',
      knobs: [
        { key: 'TV', label: 'Tidal volume (each breath)', min: 200, max: 1000, step: 10, base: 500, unit: 'mL',
          tag: function(v){ return Math.round(v) + ' mL each breath'; }, text: function(v){ return Math.round(v) + ' milliliters each breath'; },
          track: function(){ return [52, scaleY(200), 52, scaleY(1000)]; }, role: 'tv', sides: ['right', 'up', 'down'] },
        { key: 'RR', label: 'Breathing rate', min: 6, max: 30, step: 1, base: 12, unit: 'breaths/min', quiet: true,
          tag: function(v){ return Math.round(v) + ' breaths/min'; }, text: function(v){ return Math.round(v) + ' breaths per minute'; },
          track: function(){ return [stripX(6), 398, stripX(30), 398]; }, role: 'rr', sides: ['up', 'right', 'left'] }
      ],
      derive: function(v){ var tv = Math.round(v.TV / 10) * 10, rr = Math.round(v.RR), vd = v.VD || VD; return { tv: tv, rr: rr, vd: vd, fresh: tv - vd, ve: tv * rr / 1000, va: (tv - vd) * rr / 1000 }; },
      art: function(E){
        var B = E.B, ticks = '';
        for(var tv = 200; tv <= 1000; tv += 200) ticks += 'M44,' + f1(scaleY(tv)) + 'h16';
        var ribs = '';
        for(var i = 0; i < 6; i++){ var yy = 138 + i * 36; ribs += 'M300,' + (yy - 8) + 'C250,' + (yy - 14) + ' 150,' + (yy + 6) + ' 122,' + (yy + 30) + 'M300,' + (yy - 8) + 'C350,' + (yy - 14) + ' 450,' + (yy + 6) + ' 478,' + (yy + 30); }
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<path class="cx-chest" d="M300,92 C180,92 104,140 98,250 C94,320 112,364 140,376 L460,376 C488,364 506,320 502,250 C496,140 420,92 300,92Z"/>' +
          '<path class="cx-ribs" d="' + ribs + '"/>' +
          '<path class="cx-vscale" d="M52,' + f1(scaleY(200)) + 'V' + f1(scaleY(1000)) + ticks + '"/>' +
          '<text class="cx-scr-t is-m" x="52" y="' + f1(scaleY(1000) - 30) + '" font-size="' + f1(E.fsS) + '">mL</text>' +
          '<rect class="cx-strip" x="40" y="388" width="520" height="44" rx="8"/>' +
          '<text class="cx-btitle" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '">Air moved in 1 minute, in 1 L bottles</text>' +
          bottlesArt(bottles(E), 'is-air');
      },
      fx: function(E){
        return '<path class="cx-lung" data-r="ll"/><path class="cx-lung" data-r="lr"/><path class="cx-sacs" data-r="sacs"/>' +
          '<path class="cx-airway" d="' + AIRWAY + '"/><path class="cx-airfill" data-r="air" d="' + AIRWAY + '"/>' +
          '<path class="cx-diaph" data-r="dia"/><path class="cx-spiro" data-r="spiro"/><path class="cx-ecg-cur" data-r="cur"/>' +
          '<path class="cx-fill is-dead" data-r="fd"/><path class="cx-fill is-fresh" data-r="ff"/><path class="cx-stripes" data-r="stripes"/>' +
          labSvg('lDead', 'is-dead') + labSvg('lFresh', 'is-fresh') + labSvg('lVE', 'is-ve') + labSvg('lVA', 'is-fresh') + labSvg('lStrip', 'is-rr');
      },
      draw: function(E, R, v, d, t, mask){
        var per = 60 / (mask.RR ? 12 : d.rr), ph = E.still ? 0.38 : (t / per) % 1, ins = ph < 0.4 ? ss(ph / 0.4) : 1 - ss((ph - 0.4) / 0.6);
        var tv = mask.TV ? 500 : d.tv, k = 1 + 0.13 * (tv / 1000) * ins * 1.6;
        sa(R.ll, 'd', lungL(k)); sa(R.lr, 'd', lungR(k));
        var sacs = '';
        SACS.forEach(function(p, i){ var dx = (p[0] - 300) * (k - 1) * 0.9; sacs += circ(p[0] + dx, p[1] + (k - 1) * 40, 10 + 5 * ins * tv / 1000); });
        sa(R.sacs, 'd', sacs); so(R.sacs, 0.35 + 0.6 * ins);
        so(R.air, 0.25 + 0.75 * ins);
        var dy = 330 + 26 * ins * (tv / 1000) + 12;
        sa(R.dia, 'd', 'M120,' + f1(dy + 24) + 'C180,' + f1(dy - 26) + ' 270,' + f1(dy - 6) + ' 300,' + f1(dy + 6) + 'C330,' + f1(dy - 6) + ' 420,' + f1(dy - 26) + ' 480,' + f1(dy + 24));
        // the breathing strip: 30 seconds, one wave per breath, its height the tidal volume
        if(R.spiro._k !== d.rr + '/' + tv){
          R.spiro._k = d.rr + '/' + tv;
          var path = '', n = 300;
          for(var i = 0; i <= n; i++){ var ts = i / n * 30, u = (ts / per) % 1, a = u < 0.4 ? ss(u / 0.4) : 1 - ss((u - 0.4) / 0.6); path += (i ? 'L' : 'M') + f1(40 + i / n * 520) + ',' + f1(426 - a * (4 + 30 * tv / 1000)); }
          R.spiro.setAttribute('d', path);
        }
        var cx = 40 + ((E.still ? 25 : t) % 30) / 30 * 520;
        sa(R.cur, 'd', 'M' + f1(cx) + ',392V430');
        // one minute in bottles: each breath its dead space (gray, stays in the airways) then its fresh air (blue)
        var geo = bottles(E), segs = [];
        for(var b = 0; b < d.rr; b++){ segs.push({ v: d.vd / 1000, cls: 'd' }); segs.push({ v: d.fresh / 1000, cls: 'f', stripe: true }); }
        var pth = bottlesPaths(geo, mask.VE || mask.VA ? [] : segs);
        sa(R.fd, 'd', pth.d || 'M0,0'); sa(R.ff, 'd', pth.f || 'M0,0'); sa(R.stripes, 'd', pth.stripes || 'M0,0');
        lab(E, R.lDead, d.vd + ' mL stays in airways', 318, 100, 'start', { alt: [[590, 100, 'end'], [590, 140, 'end'], [282, 100, 'end'], [590, 60, 'end'], [590, 26, 'end'], [300, 300, 'middle']] });
        lab(E, R.lFresh, mask.TV ? '? mL to the alveoli' : d.fresh + ' mL to the alveoli', 592, 210, 'end', { alt: [[592, 260, 'end'], [592, 160, 'end'], [300, 330, 'middle']] });
        var wide = E.L.id === 'wide', B = E.B;
        if(wide){
          lab(E, R.lVE, mask.VE ? '? L moved' : fmt(d.ve, 2) + ' L moved', B.x + B.w * 0.27, B.y + B.h - 26, 'middle');
          lab(E, R.lVA, mask.VA ? '? L to the alveoli' : fmt(d.va, 2) + ' L to the alveoli', B.x + B.w * 0.7, B.y + B.h - 26, 'middle');
        } else {
          lab(E, R.lVE, mask.VE ? '? L moved' : fmt(d.ve, 2) + ' L moved', B.x + 8, B.y + 14 + E.fs * 0.75, 'start');
          lab(E, R.lVA, mask.VA ? '? L to the alveoli' : fmt(d.va, 2) + ' L to the alveoli', B.x + B.w - 8, B.y + 14 + E.fs * 0.75, 'end');
        }
        lab(E, R.lStrip, '', 0, 0);
      },
      cause: function(v, d, mask){
        return [{ t: mask.TV ? '? mL each breath' : d.tv + ' mL each breath', role: 'tv' }, { t: mask.RR ? '? breaths/min' : d.rr + ' breaths/min', role: 'rr', join: '×' },
          { t: mask.VE ? '? L/min moved' : fmt(d.ve, 2) + ' L/min moved', role: 've', join: '=' }, { t: mask.VA ? '? L/min to the alveoli' : fmt(d.va, 2) + ' L/min to the alveoli', role: 'fresh', join: '·' }];
      },
      take: function(v, d){
        if(d.tv <= 300 && d.rr >= 20) return 'Fast shallow breaths: the same 150 mL fills the airways each time, so far less fresh air reaches the alveoli than the minute ventilation suggests.';
        if(d.tv >= 800 && d.rr <= 10) return 'Slow deep breaths: the 150 mL of dead space is a small share of each breath, so most of the air moved reaches the alveoli.';
        return 'Each breath\u2019s first 150 mL only fills the airways (dead space); the rest reaches the alveoli.';
      },
      say: function(v, d){ return d.tv + ' milliliters times ' + d.rr + ' breaths: ' + fmt(d.ve, 2) + ' liters a minute moved, ' + fmt(d.va, 2) + ' liters reach the alveoli.'; },
      note: 'Minute ventilation = tidal volume (the air in one breath) × breathing rate. Each breath\u2019s first 150 mL (an adult\u2019s anatomical dead space, the conducting airways) fills the airways and never reaches the alveoli, so alveolar ventilation = (tidal volume − 150 mL) × rate. In the bottles each breath is gray (its dead space) then blue (its fresh air reaching the alveoli); one stripe per breath. At rest: 500 mL × 12 = 6 L/min moved, 350 mL × 12 = 4.2 L/min to the alveoli.'
    });
  })();

  /* ------------------------------------------------------------------ 5. Kidney: renal clearance */
  (function(){
    var CUP = { x: 420, y: 230, w: 140, h: 176 }, P = 1;       // the urine cup (A) and the plasma creatinine (mg/dL)
    /* Review fix (2026-12-23): a kidney clears creatinine at about 120 to 125 mL/min, and never faster than its plasma
       flow (about 600 to 650 mL/min); the knobs hold U × V ÷ P at or under 200 mL/min, the plasma column's top. */
    var CMAX = 200;
    function cupY(V){ return CUP.y + CUP.h - 10 - (V / 5) * (CUP.h - 30); }
    var SLOTS = spread(90, 1, 1, 0.075, null, 5);
    function cyl(E){ var B = E.B; return E.L.id === 'wide' ? { x: B.x + 120, y: B.y + 60, w: 160, h: B.h - 120 } : { x: B.x + 230, y: B.y + 44, w: 140, h: B.h - 64 }; }
    SCENES.push({
      id: 'kidney', tab: 'Kidney', short: 'Kidney', topics: ['renal-function-urine', 'glomerular-filtration'], calc: 'ur-renal-clearance',
      purpose: 'How much plasma the kidneys clear each minute',
      cue: 'Drag the urine creatinine', thing: 'the urine creatinine',
      knobs: [
        { key: 'U', label: 'Urine creatinine', min: 20, max: 250, step: 1, base: 120, unit: 'mg/dL', lim: function(T, v){ return Math.min(v, Math.floor(CMAX * P / (T.V || 1))); },
          tag: function(v){ return Math.round(v) + ' mg/dL'; }, text: function(v){ return Math.round(v) + ' milligrams per deciliter of creatinine in the urine'; },
          track: function(){ return [CUP.x + CUP.w + 22, CUP.y + CUP.h - 10, CUP.x + CUP.w + 22, CUP.y + 20]; }, role: 'u', sides: ['up', 'left', 'down'] },
        { key: 'V', label: 'Urine flow', min: 0.5, max: 4, step: 0.1, base: 1, unit: 'mL/min', quiet: true,
          tag: function(v){ return fmt(v, 1) + ' mL/min'; }, text: function(v){ return fmt(v, 1) + ' milliliters of urine per minute'; },
          track: function(){ return [CUP.x - 22, cupY(0.5), CUP.x - 22, cupY(4)]; }, role: 'v', sides: ['left', 'up', 'down'],
          lim: function(T, v){ return Math.min(v, Math.floor(CMAX * P / (T.U || 120) * 10) / 10); } }
      ],
      derive: function(v){ var u = Math.round(v.U), V = Math.round(v.V * 100) / 100, p = v.P || P; return { u: u, V: V, p: p, mg: u * V / 100, c: u * V / p, dots: Math.round(u * V / 10) }; },
      art: function(E){
        var B = E.B, cy = cyl(E), ticks = '', tl = '';
        for(var ml = 0; ml <= CMAX; ml += 25){ var yy = cy.y + cy.h - ml / CMAX * cy.h; ticks += 'M' + f1(cy.x + cy.w) + ',' + f1(yy) + 'h' + (ml % 50 ? 8 : 14); if(ml % 50 === 0) tl += '<text class="cx-scr-t is-l" x="' + f1(cy.x + cy.w + 18) + '" y="' + f1(yy + 4) + '" font-size="' + f1(E.fsS) + '">' + ml + '</text>'; }
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          // the nephron: afferent arteriole, glomerulus in its capsule, the tubule down to the collecting duct
          '<path class="cx-vessel is-art" d="M10,92 H128 V112 H10Z"/>' +
          '<path class="cx-capsule" d="M120,58 C80,64 70,160 120,176 C160,188 226,186 238,150 L224,140 C214,168 160,170 132,160 C100,150 104,80 132,74Z"/>' +
          '<path class="cx-glom" d="M134,104 c10,-26 44,-26 54,-6 c16,-8 30,10 18,26 c10,16 -8,32 -24,24 c-8,16 -36,14 -40,-4 c-18,0 -22,-26 -8,-40Z"/>' +
          '<path class="cx-vessel is-ven" d="M196,80 C214,60 250,52 300,50 H340 V64 H302 C258,66 228,72 212,90Z"/>' +
          '<path class="cx-tubule" d="M236,146 C270,150 290,120 312,134 C334,148 300,176 330,184 C356,190 362,160 384,170 L392,214 C394,300 388,330 368,330 C348,330 344,300 346,214 C352,190 300,206 300,226"/>' +
          '<path class="cx-tubule" d="M300,226 C302,250 330,246 352,250"/>' +
          '<path class="cx-duct" d="M470,40 V214"/>' +
          '<path class="cx-tubule" d="M392,214 C420,204 448,210 470,190"/>' +
          '<path class="cx-cup" d="M' + CUP.x + ',' + CUP.y + ' L' + (CUP.x + 10) + ',' + (CUP.y + CUP.h) + ' H' + (CUP.x + CUP.w - 10) + ' L' + (CUP.x + CUP.w) + ',' + CUP.y + '"/>' +
          '<path class="cx-cupmarks" d="' + (function(){ var d = ''; for(var m = 1; m <= 4; m++) d += 'M' + f1(CUP.x + 14) + ',' + f1(cupY(m)) + 'h18'; return d; })() + '"/>' +
          // panel B: the plasma the urine's creatinine came from
          '<text class="cx-btitle" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '" data-r="ptitle">Plasma it came from (1.0 mg/dL)</text>' +
          '<path class="cx-cyl" d="M' + f1(cy.x) + ',' + f1(cy.y - 8) + 'V' + f1(cy.y + cy.h) + 'H' + f1(cy.x + cy.w) + 'V' + f1(cy.y - 8) + '"/><path class="cx-cylt" d="' + ticks + '"/>' + tl +
          '<text class="cx-scr-t is-l" x="' + f1(cy.x + cy.w + 18) + '" y="' + f1(cy.y - 14) + '" font-size="' + f1(E.fsS) + '">mL</text>';
      },
      fx: function(E){
        return '<path class="cx-dots" data-r="ad"/><path class="cx-dots" data-r="td"/><path class="cx-urine" data-r="urine"/><path class="cx-dots" data-r="cd"/>' +
          '<path class="cx-plasma" data-r="pl"/><path class="cx-dots" data-r="pd"/>' +
          labSvg('lP', 'is-p') + labSvg('lCup', 'is-u') + labSvg('lC', 'is-c') + labSvg('lQ', 'is-q');
      },
      draw: function(E, R, v, d, t, mask){
        var tt = E.still ? 0.4 : t, ad = '', td = '';
        // creatinine in the blood (1 dot per 0.1 mg in 10 mL at 1 mg/dL) and drifting down the tubule
        for(var i = 0; i < 6; i++){ var x = ((tt * 40 + i * 22) % 130) + 8; ad += circ(x, 102, 3); }
        for(var j = 0; j < 5; j++){ var u = ((tt * 0.12 + j / 5) % 1); var py = 40 + u * 170; td += circ(470, py, 3); }
        sa(R.ad, 'd', ad); sa(R.td, 'd', td);
        // the cup: one minute of urine, its creatinine as dots (one per 0.1 mg)
        var yv = cupY(d.V), fl = 'M' + f1(CUP.x + 4 + (yv - CUP.y) / CUP.h * 10) + ',' + f1(yv) + 'H' + f1(CUP.x + CUP.w - 4 - (yv - CUP.y) / CUP.h * 10) + 'L' + f1(CUP.x + CUP.w - 11) + ',' + f1(CUP.y + CUP.h - 1) + 'H' + f1(CUP.x + 11) + 'Z';
        sa(R.urine, 'd', fl); sa(R.urine, 'style', '--u:' + clamp(d.u / 250, 0.15, 1).toFixed(2));
        var cd = '', n = mask.C ? d.dots : d.dots, hgt = CUP.y + CUP.h - 6 - yv;
        for(var k = 0; k < n; k++){ var s = SLOTS[k % 90]; cd += circ(CUP.x + 18 + s[0] * (CUP.w - 36), yv + 6 + s[1] * Math.max(4, hgt - 10), 2.6); }
        sa(R.cd, 'd', cd || 'M0,0');
        // panel B: C mL of plasma holding the same dots
        var cy = cyl(E), hC = mask.C ? 0 : clamp(d.c / CMAX, 0, 1) * cy.h, top = cy.y + cy.h - hC;
        st(R.ptitle, 'Plasma it came from (' + fmt(d.p, 1) + ' mg/dL)');
        sa(R.pl, 'd', hC > 0.5 ? 'M' + f1(cy.x + 1.5) + ',' + f1(top) + 'H' + f1(cy.x + cy.w - 1.5) + 'V' + f1(cy.y + cy.h - 1) + 'H' + f1(cy.x + 1.5) + 'Z' : 'M0,0');
        var pd = '';
        if(!mask.C) for(var q = 0; q < d.dots; q++){ var s2 = SLOTS[q % 90]; pd += circ(cy.x + 10 + s2[0] * (cy.w - 20), top + 5 + s2[1] * Math.max(2, hC - 10), 2.6); }
        sa(R.pd, 'd', pd || 'M0,0');
        lab(E, R.lP, 'Plasma creatinine ' + fmt(d.p, 1) + ' mg/dL', 16, 136, 'start');
        lab(E, R.lCup, fmt(d.mg, 2) + ' mg in 1 minute of urine', CUP.x + CUP.w / 2, CUP.y - E.fs * 1.2, 'middle', { alt: [[CUP.x + CUP.w / 2, CUP.y - E.fs * 2.9, 'middle'], [CUP.x - 50, CUP.y - E.fs * 1.2, 'end'], [CUP.x + CUP.w / 2, CUP.y + CUP.h - E.fs, 'middle']] });
        var wide = E.L.id === 'wide';
        lab(E, R.lC, mask.C ? '' : fmt(d.c, 0) + ' mL cleared', wide ? cy.x + cy.w / 2 : cy.x - 14, wide ? cy.y + cy.h + 26 : clamp(top + 10, cy.y + 10, cy.y + cy.h - 10), wide ? 'middle' : 'end', { fs: 1.05 });
        lab(E, R.lQ, mask.C ? '? mL cleared' : '', wide ? cy.x + cy.w / 2 : cy.x - 14, wide ? cy.y + cy.h + 26 : cy.y + cy.h / 2, wide ? 'middle' : 'end', { fs: 1.05 });
      },
      cause: function(v, d, mask){
        return [{ t: d.u + ' mg/dL', role: 'u' }, { t: fmt(d.V, 1) + ' mL/min', role: 'v', join: '×' }, { t: fmt(d.p, 1) + ' mg/dL in plasma', role: 'p', join: '÷' },
          { t: mask.C ? '? mL/min cleared' : fmt(d.c, 0) + ' mL/min cleared', role: 'c', join: '=' }];
      },
      take: function(v, d){
        if(d.c < 60) return 'A creatinine clearance this low means the kidneys clean far less plasma each minute: GFR has fallen.';
        if(d.c > 160) return 'Over 160 mL/min is above the usual range (about 120 to 125); creatinine clearance runs 10 to 20% above GFR because the tubules secrete a little.';
        return 'Creatinine is filtered and hardly reabsorbed, so its clearance estimates GFR, about 120 to 125 mL/min.';
      },
      say: function(v, d){ return d.u + ' times ' + fmt(d.V, 1) + ' divided by ' + fmt(d.p, 1) + ': ' + fmt(d.c, 0) + ' milliliters of plasma cleared each minute.'; },
      note: 'Renal clearance is the volume of plasma the kidneys clear of a substance each minute: (urine concentration × urine flow) ÷ plasma concentration. The creatinine in one minute of urine (one dot per 0.1 mg) came from the plasma on the right, which holds the same dots at the plasma\u2019s 1.0 mg/dL. U and P are both in mg/dL, so they cancel and the answer is in mL/min. Creatinine is filtered freely and hardly reabsorbed, so its clearance estimates GFR (about 120 to 125 mL/min; it runs 10 to 20% high because the tubules secrete a little). Plasma creatinine is held at 1.0 mg/dL here; Test yourself changes it. The knobs stop at 200 mL/min: no kidney clears creatinine faster than its plasma flows through it (about 600 to 650 mL/min), and a working pair clears about 120.'
    });
  })();

  /* ------------------------------------------------------------------ 6. Body: BMI and blood volume */
  (function(){
    function hy(cm){ return 400 - cm * 1.82; }            // the height rule: floor at y 400
    function kgX(kg){ return 196 + (kg - 40) / 110 * 236; }
    function cat(b){ return b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy weight' : b < 30 ? 'Overweight' : 'Obesity'; }
    /* A person drawn to the height on the rule; the body's width follows the BMI (mass grows with height × width²). */
    function person(cm, kg){
      var top = hy(cm), H = 400 - top, cx = 300, w = Math.sqrt((kg / ((cm / 100) * (cm / 100))) / 22);
      var hr = H * 0.058, hy0 = top + hr * 1.15, ny = top + hr * 2.25, shy = ny + H * 0.03, wy = top + H * 0.5, cr = top + H * 0.53, ky = top + H * 0.75, an = 400 - H * 0.04;
      var sh = H * 0.13 * (0.75 + 0.25 * w), wa = H * 0.085 * w, hip = H * 0.095 * Math.max(0.9, w), leg = H * 0.05 * (0.6 + 0.4 * w), arm = H * 0.032 * (0.7 + 0.3 * w);
      var shirt = 'M' + f1(cx - sh) + ',' + f1(shy + 6) + 'Q' + f1(cx - sh * 0.6) + ',' + f1(shy - 4) + ' ' + f1(cx) + ',' + f1(shy - 2) + 'Q' + f1(cx + sh * 0.6) + ',' + f1(shy - 4) + ' ' + f1(cx + sh) + ',' + f1(shy + 6) +
        'C' + f1(cx + sh * 0.98) + ',' + f1(shy + H * 0.12) + ' ' + f1(cx + wa * 1.08) + ',' + f1(wy - H * 0.1) + ' ' + f1(cx + Math.max(wa, hip * 0.98)) + ',' + f1(wy + H * 0.02) +
        'H' + f1(cx - Math.max(wa, hip * 0.98)) + 'C' + f1(cx - wa * 1.08) + ',' + f1(wy - H * 0.1) + ' ' + f1(cx - sh * 0.98) + ',' + f1(shy + H * 0.12) + ' ' + f1(cx - sh) + ',' + f1(shy + 6) + 'Z';
      var hw = Math.max(wa, hip * 0.98);
      var legs = 'M' + f1(cx - hw) + ',' + f1(wy) + 'H' + f1(cx + hw) + 'C' + f1(cx + hip * 1.02) + ',' + f1(cr) + ' ' + f1(cx + leg * 1.25) + ',' + f1(ky) + ' ' + f1(cx + leg * 1.05) + ',' + f1(an) +
        'H' + f1(cx + 4) + 'L' + f1(cx + 3) + ',' + f1(cr + 4) + 'H' + f1(cx - 3) + 'L' + f1(cx - 4) + ',' + f1(an) + 'H' + f1(cx - leg * 1.05) + 'C' + f1(cx - leg * 1.25) + ',' + f1(ky) + ' ' + f1(cx - hip * 1.02) + ',' + f1(cr) + ' ' + f1(cx - hw) + ',' + f1(wy) + 'Z';
      var hand = H * 0.032, ay = wy + H * 0.04;
      function armP(sg){
        var x0 = cx + sg * sh * 0.92, x1 = cx + sg * (sh + arm * 1.4), xh = cx + sg * (Math.max(sh, hw) + arm * 0.9);
        return 'M' + f1(x0) + ',' + f1(shy + 4) + 'C' + f1(x1) + ',' + f1(shy + 8) + ' ' + f1(xh + sg * arm * 0.6) + ',' + f1(shy + H * 0.15) + ' ' + f1(xh + sg * arm * 0.5) + ',' + f1(ay) +
          'L' + f1(xh - sg * arm * 0.5) + ',' + f1(ay) + 'C' + f1(xh - sg * arm * 0.7) + ',' + f1(shy + H * 0.16) + ' ' + f1(x0 - sg * arm * 0.2) + ',' + f1(shy + H * 0.08) + ' ' + f1(x0 - sg * arm * 0.4) + ',' + f1(shy + 16) + 'Z' +
          circ(xh, ay + hand * 0.8, hand);
      }
      var shoes = 'M' + f1(cx - leg * 1.15 - 6) + ',400' + 'q0,' + f1(-H * 0.035) + ' ' + f1(leg * 1.1 + 4) + ',' + f1(-H * 0.035) + 'h2v' + f1(H * 0.035) + 'Z' +
        'M' + f1(cx + leg * 1.15 + 6) + ',400' + 'q0,' + f1(-H * 0.035) + ' ' + f1(-leg * 1.1 - 4) + ',' + f1(-H * 0.035) + 'h-2v' + f1(H * 0.035) + 'Z';
      var hair = 'M' + f1(cx - hr * 1.02) + ',' + f1(hy0) + 'C' + f1(cx - hr * 1.1) + ',' + f1(top - hr * 0.15) + ' ' + f1(cx + hr * 1.1) + ',' + f1(top - hr * 0.15) + ' ' + f1(cx + hr * 1.02) + ',' + f1(hy0) +
        'C' + f1(cx + hr * 0.7) + ',' + f1(top + hr * 0.5) + ' ' + f1(cx - hr * 0.7) + ',' + f1(top + hr * 0.5) + ' ' + f1(cx - hr * 1.02) + ',' + f1(hy0) + 'Z';
      return { body: shirt, legs: legs, arms: armP(-1) + armP(1), head: 'M' + f1(cx - hr) + ',' + f1(hy0) + 'a' + f1(hr) + ',' + f1(hr * 1.15) + ' 0 1,0 ' + f1(2 * hr) + ',0a' + f1(hr) + ',' + f1(hr * 1.15) + ' 0 1,0 ' + f1(-2 * hr) + ',0',
        hair: hair, shoes: shoes, neck: 'M' + f1(cx - hr * 0.45) + ',' + f1(top + hr * 1.9) + 'h' + f1(hr * 0.9) + 'v' + f1(shy - top - hr * 1.6) + 'h' + f1(-hr * 0.9) + 'Z', top: top };
    }
    function gauge(E){ var B = E.B; return E.L.id === 'wide' ? { cx: B.x + B.w / 2, cy: B.y + 200, r: 140 } : { cx: B.x + 150, cy: B.y + 160, r: 100 }; }
    // the dial runs from BMI 13 to 45; the knobs keep the BMI on it (review fix, 2026-12-23)
    var BLO = 13, BHI = 45, NB = 11;   // 11 bottles: 150 kg × 70 mL/kg = 10.5 L
    function gAng(b){ return Math.PI * (1 - (clamp(b, BLO, BHI) - BLO) / (BHI - BLO)); }
    function arc(g, a0, a1, r){ return 'M' + f1(g.cx + r * Math.cos(a0)) + ',' + f1(g.cy - r * Math.sin(a0)) + 'A' + r + ',' + r + ' 0 0,1 ' + f1(g.cx + r * Math.cos(a1)) + ',' + f1(g.cy - r * Math.sin(a1)); }
    function bvBox(E){ var B = E.B; return E.L.id === 'wide' ? { x: B.x + 30, y: B.y + 292, w: B.w - 60, h: 92 } : { x: B.x + 330, y: B.y + 70, w: 250, h: 150 }; }
    SCENES.push({
      id: 'body', tab: 'Body size', short: 'Body', topics: ['energy-balance-thermoregulation', 'blood-composition'], calc: 'met-bmi',
      purpose: 'Weight against height, and the blood your weight carries',
      cue: 'Drag the weight', thing: 'the weight',
      knobs: [
        { key: 'KG', label: 'Weight', min: 40, max: 150, step: 1, base: 70, unit: 'kg',
          tag: function(v){ return Math.round(v) + ' kg'; }, text: function(v){ return Math.round(v) + ' kilograms'; },
          track: function(){ return [kgX(40), 426, kgX(150), 426]; }, role: 'kg', sides: ['up', 'right', 'left'],
          lim: function(T, v){ var m2 = Math.pow((T.H || 175) / 100, 2); return clamp(v, Math.ceil(BLO * m2), Math.floor(BHI * m2)); } },
        { key: 'H', label: 'Height', min: 140, max: 205, step: 1, base: 175, unit: 'cm', quiet: true,
          tag: function(v){ return Math.round(v) + ' cm'; }, text: function(v){ return Math.round(v) + ' centimeters'; },
          track: function(){ return [128, hy(140), 128, hy(205)]; }, role: 'h', sides: ['right', 'down', 'up'],
          lim: function(T, v){ var kg = T.KG || 70; return clamp(v, Math.ceil(100 * Math.sqrt(kg / BHI)), Math.floor(100 * Math.sqrt(kg / BLO))); } }
      ],
      derive: function(v){ var kg = Math.round(v.KG), cm = Math.round(v.H), m = cm / 100; return { kg: kg, cm: cm, m: m, bmi: kg / (m * m), bv: kg * 70 / 1000 }; },
      art: function(E){
        var ticks = '', tl = '';
        for(var cm = 140; cm <= 200; cm += 10){ ticks += 'M100,' + f1(hy(cm)) + 'h16'; tl += '<text class="cx-scr-t" x="94" y="' + f1(hy(cm) + 4) + '" font-size="' + f1(E.fsS) + '">' + cm + '</text>'; }
        for(var c2 = 145; c2 <= 205; c2 += 10) ticks += 'M106,' + f1(hy(c2)) + 'h10';
        var g = gauge(E), bands = '', B = E.B;
        [[BLO, 18.5, 'is-lo'], [18.5, 25, 'is-ok'], [25, 30, 'is-hi'], [30, BHI, 'is-ob']].forEach(function(b){ bands += '<path class="cx-band ' + b[2] + '" d="' + arc(g, gAng(b[0]), gAng(b[1]), g.r) + '"/>'; });
        var gl = '';
        [18.5, 25, 30, 40].forEach(function(b){ var a = gAng(b); gl += '<text class="cx-scr-t is-m" x="' + f1(g.cx + (g.r + 22) * Math.cos(a)) + '" y="' + f1(g.cy - (g.r + 22) * Math.sin(a) + 4) + '" font-size="' + f1(E.fsS) + '">' + b + '</text>'; });
        var bb = bvBox(E), geo = bottlesGeo(bb, NB, E.L.id === 'wide' ? NB : 6);
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<path class="cx-floor" d="M20,400H580V440H20Z"/>' +
          '<path class="cx-rule" d="M100,' + f1(hy(207)) + 'V400H116V' + f1(hy(207)) + 'Z"/><path class="cx-rulet" d="' + ticks + '"/>' + tl +
          '<path class="cx-scale" d="' + rr(196, 396, 236, 18, 6) + '"/><path class="cx-beam" d="M196,426H432"/>' +
          // on a phone the title is short and at the left edge, clear of the weight knob just above it (recheck 2026-12-23)
          (E.L.id === 'wide' ? '<text class="cx-btitle" x="' + f1(g.cx) + '" y="' + f1(B.y + 28) + '" font-size="' + f1(E.fs) + '">Body mass index (kg/m²)</text>' :
            '<text class="cx-btitle" style="text-anchor:start" x="' + f1(B.x + 4) + '" y="' + f1(B.y + 18) + '" font-size="' + f1(E.fsS) + '">BMI (kg/m²)</text>') + bands + gl +
          '<text class="cx-btitle" x="' + f1(bb.x + bb.w / 2) + '" y="' + f1(bb.y - 10) + '" font-size="' + f1(E.fsS) + '">Blood, about 70 mL per kg</text>' +
          bottlesArt(geo, 'is-blood');
      },
      fx: function(E){
        return '<path class="cx-skin" data-r="arms"/><path class="cx-pants" data-r="legs"/><path class="cx-shoe" data-r="shoes"/><path class="cx-shirt" data-r="bod"/><path class="cx-skin" data-r="neck"/><path class="cx-skin" data-r="head"/><path class="cx-hair" data-r="hair"/><path class="cx-headbar" data-r="hbar"/>' +
          '<path class="cx-needle" data-r="ndl"/><circle class="cx-pin" data-r="pin" r="8"/><path class="cx-fill is-blood" data-r="bv"/>' +
          labSvg('lB', 'is-bmi') + labSvg('lCat', 'is-bmi') + labSvg('lBV', 'is-bv') + labSvg('lLb', 'is-kg');
      },
      draw: function(E, R, v, d, t, mask){
        var cm = mask.H ? 175 : d.cm, kg = mask.KG ? 70 : d.kg, pp = person(cm, kg);
        sa(R.bod, 'd', pp.body); sa(R.arms, 'd', pp.arms); sa(R.head, 'd', pp.head); sa(R.neck, 'd', pp.neck); sa(R.legs, 'd', pp.legs); sa(R.shoes, 'd', pp.shoes); sa(R.hair, 'd', pp.hair);
        sa(R.hbar, 'd', 'M100,' + f1(pp.top) + 'H' + 300);
        var g = gauge(E), hideB = mask.BMI || mask.KG, a = gAng(hideB ? BLO : d.bmi);
        sa(R.ndl, 'd', hideB ? 'M0,0' : 'M' + f1(g.cx) + ',' + f1(g.cy) + 'L' + f1(g.cx + (g.r - 16) * Math.cos(a)) + ',' + f1(g.cy - (g.r - 16) * Math.sin(a)));
        sa(R.pin, 'cx', f1(g.cx)); sa(R.pin, 'cy', f1(g.cy));
        var bb = bvBox(E), geo = bottlesGeo(bb, NB, E.L.id === 'wide' ? NB : 6), pth = bottlesPaths(geo, mask.BV || mask.KG ? [] : [{ v: d.bv, cls: 'f' }]);
        sa(R.bv, 'd', pth.f || 'M0,0');
        lab(E, R.lB, hideB ? 'BMI ?' : 'BMI ' + fmt(d.bmi, 1), g.cx, g.cy + E.fs * 1.4, 'middle', { fs: 1.2 });
        lab(E, R.lCat, hideB ? '' : cat(d.bmi), g.cx, g.cy + E.fs * 3.4 + 6 / (E.k || 1), 'middle');
        lab(E, R.lBV, mask.BV || mask.KG ? '? L of blood' : fmt(d.bv, 2) + ' L of blood', bb.x + bb.w / 2, bb.y + bb.h + E.fs * 0.9, 'middle');
        lab(E, R.lLb, mask.KG ? '' : '= ' + fmt(kg * 2.20462, 0) + ' lb', 184, 424, 'end', { alt: [[592, 424, 'end'], [184, 384, 'end']] });
      },
      cause: function(v, d, mask){
        return [{ t: mask.KG ? '? kg' : d.kg + ' kg', role: 'kg' }, { t: '(' + fmt(d.m, 2) + ' m)²', role: 'h', join: '÷' }, { t: mask.BMI || mask.KG ? 'BMI ?' : 'BMI ' + fmt(d.bmi, 1), role: 'bmi', join: '=' },
          { t: mask.BV || mask.KG ? 'blood ? L' : 'blood ' + fmt(d.bv, 2) + ' L', role: 'bv', join: '·' }];
      },
      take: function(v, d){ return 'BMI ' + fmt(d.bmi, 1) + ': ' + cat(d.bmi).toLowerCase() + ' by the adult table. BMI is a screening number: it does not measure fat, so a muscular athlete can score high with little fat.'; },
      say: function(v, d){ return d.kg + ' kilograms, ' + d.cm + ' centimeters: BMI ' + fmt(d.bmi, 1) + ', ' + cat(d.bmi) + '. Blood volume about ' + fmt(d.bv, 1) + ' liters.'; },
      note: 'Body mass index (BMI) = weight in kg ÷ (height in meters)². Adult bands: below 18.5 underweight, 18.5 to 24.9 healthy weight, 25 to 29.9 overweight, 30 or more obesity. BMI does not measure fat: a muscular athlete can be over 30 with little fat, and lower cutoffs are often used for people of South and East Asian ancestry. Blood is about 7 to 8% of body weight, roughly 70 mL per kg (about 5 L at 70 kg); fat holds less blood than muscle, so this estimate runs high in a person with a lot of body fat.'
    });
  })();

  /* ------------------------------------------------------------------ 7. Solutes: plasma osmolality */
  (function(){
    var C = { x: 300, y: 222, r: 186 }, BUN0 = 14;
    /* where particles sit: four fixed first particles carry the labels (an anion, a Na\u207a, a glucose, a urea), the
       rest spread with a gap; ions use the first 80 places, glucose 80 to 89, urea 90 to 99 */
    var ANCH = [[C.x + 96, C.y - 118], [C.x - 96, C.y - 118], [C.x - 84, C.y + 128], [C.x + 92, C.y + 128]];
    var REST = spread(110, 2 * C.r, 2 * C.r, 29, function(x, y){ var X = x + C.x - C.r, Y = y + C.y - C.r; return Math.hypot(X - C.x, Y - C.y) < C.r - 16 && ANCH.every(function(a){ return Math.hypot(a[0] - X, a[1] - Y) > 34; }); }, 11).map(function(p){ return [p[0] + C.x - C.r, p[1] + C.y - C.r]; });
    // ions 0 to 79, glucose 80 to 91 (12: 1,000 mg/dL is 55.6 mOsm/kg, 11 particles), urea 92 to 99
    var SLOTS = [ANCH[0], ANCH[1]].concat(REST.slice(0, 78), [ANCH[2]], REST.slice(78, 89), [ANCH[3]], REST.slice(89, 96));
    var SMAX = 400;   // the stacked bar's own scale, 0 to 400 mOsm/kg, with its own marks
    function naY(na){ return 380 - (na - 120) / 40 * 300; }
    function glY(g){ return 380 - (Math.log(g / 60) / Math.log(1000 / 60)) * 220; }
    function gauge(E){ var B = E.B; return E.L.id === 'wide' ? { x: B.x + 30, y: B.y + 130, w: B.w - 60 } : { x: B.x + 40, y: B.y + 96, w: B.w - 80 }; }
    // the gauge runs 240 to 400 mOsm/kg, so every value the knobs and problems make is on it (review fix, 2026-12-23)
    var GLO = 240, GHI = 400;
    function gx(G, o){ return G.x + (clamp(o, GLO, GHI) - GLO) / (GHI - GLO) * G.w; }
    function sbY(E, G){ return G.y + (E.L.id === 'wide' ? 150 : 104); }
    SCENES.push({
      id: 'solutes', tab: 'Solutes', short: 'Solutes', topics: ['electrolyte-balance', 'fluid-compartments-water'], calc: 'fab-osmolality',
      purpose: 'Every dissolved particle in plasma, counted',
      cue: 'Drag the sodium', thing: 'the sodium',
      knobs: [
        { key: 'NA', label: 'Sodium', min: 120, max: 160, step: 1, base: 140, unit: 'mmol/L',
          tag: function(v){ return 'Na\u207a ' + Math.round(v); }, text: function(v){ return Math.round(v) + ' millimoles per liter of sodium'; },
          track: function(){ return [62, naY(120), 62, naY(160)]; }, role: 'na', sides: ['right', 'up', 'down'] },
        { key: 'GL', label: 'Glucose', min: 60, max: 1000, step: 1, base: 90, unit: 'mg/dL', quiet: true,
          tag: function(v){ return 'Glucose ' + Math.round(v); }, text: function(v){ return Math.round(v) + ' milligrams per deciliter of glucose'; },
          track: function(){ return [538, glY(60), 538, glY(1000)]; }, role: 'gl', sides: ['left', 'up', 'down'] }
      ],
      derive: function(v){ var na = Math.round(v.NA), gl = Math.round(v.GL), bun = v.BUN != null ? v.BUN : BUN0, a = 2 * na, g = gl / 18, u = bun / 2.8; return { na: na, gl: gl, bun: bun, a: a, g: g, u: u, osm: a + g + u, nI: Math.round(a / 5), nG: Math.round(g / 5), nU: Math.round(u / 5) }; },
      art: function(E){
        var G = gauge(E), B = E.B, t = '';
        for(var o = GLO; o <= GHI; o += 20) t += 'M' + f1(gx(G, o)) + ',' + f1(G.y + 26) + 'v10';
        var tl = '';
        [240, 280, 320, 360, 400].forEach(function(o){ tl += '<text class="cx-scr-t is-m" x="' + f1(gx(G, o)) + '" y="' + f1(G.y + 54) + '" font-size="' + f1(E.fsS) + '">' + o + '</text>'; });
        // the stacked bar's own scale, from 0
        var sy = sbY(E, G), st2 = '';
        for(var so2 = 0; so2 <= SMAX; so2 += 100){ var sxx = G.x + so2 / SMAX * G.w; st2 += 'M' + f1(sxx) + ',' + f1(sy - 6) + 'v6'; tl += '<text class="cx-scr-t is-m" x="' + f1(sxx) + '" y="' + f1(sy - 10) + '" font-size="' + f1(E.fsS) + '">' + so2 + '</text>'; }
        t += st2;
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<circle class="cx-drop" cx="' + C.x + '" cy="' + C.y + '" r="' + C.r + '"/><circle class="cx-drop-hi" cx="' + (C.x - 60) + '" cy="' + (C.y - 80) + '" r="40"/>' +
          '<path class="cx-vscale" d="M62,' + f1(naY(120)) + 'V' + f1(naY(160)) + '"/><path class="cx-vscale" d="M538,' + f1(glY(60)) + 'V' + f1(glY(1000)) + '"/>' +
          '<text class="cx-btitle" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '">Osmolality (mOsm/kg)</text>' +
          '<path class="cx-ogauge" d="' + rr(G.x, G.y, G.w, 26, 13) + '"/><path class="cx-onorm" d="' + rr(gx(G, 275), G.y + 2, gx(G, 295) - gx(G, 275), 22, 10) + '"/><path class="cx-scr-g" d="' + t + '"/>' + tl;
      },
      fx: function(E){
        return '<path class="cx-ion is-na" data-r="na"/><path class="cx-ion is-an" data-r="an"/><path class="cx-ion is-gl" data-r="gl"/><path class="cx-ion is-ur" data-r="ur"/>' +
          '<path class="cx-optr" data-r="ptr"/><path class="cx-ostack is-na" data-r="s1"/><path class="cx-ostack is-gl" data-r="s2"/><path class="cx-ostack is-ur" data-r="s3"/>' +
          labSvg('lNa', 'is-na') + labSvg('lAn', 'is-an') + labSvg('lGl', 'is-gl') + labSvg('lUr', 'is-ur') + labSvg('lO', 'is-osm') + labSvg('lS', 'is-osm');
      },
      draw: function(E, R, v, d, t, mask){
        var j = E.still ? 0 : t, na = '', an = '', gl = '', ur = '';
        function at(i){ var s = SLOTS[i], w = Math.sin(j * 1.3 + i) * 2.5; return [s[0] + w, s[1] + Math.cos(j * 1.1 + i * 1.7) * 2.5]; }
        // ions alternate anion, Na+ (each Na+ comes with its anion)
        for(var i = 0; i < Math.min(80, d.nI); i++){ var p = at(i); if(i % 2) na += circ(p[0], p[1], 6); else an += circ(p[0], p[1], 8); }
        for(var g = 0; g < Math.min(12, d.nG); g++){ var q = at(80 + g); gl += hexp(q[0], q[1], 9); }
        for(var u = 0; u < Math.min(8, d.nU); u++){ var r = at(92 + u); ur += 'M' + f1(r[0] - 7) + ',' + f1(r[1]) + 'h14M' + f1(r[0]) + ',' + f1(r[1] - 4) + 'v8' + circ(r[0], r[1] + 6, 2); }
        sa(R.na, 'd', na || 'M0,0'); sa(R.an, 'd', an || 'M0,0'); sa(R.gl, 'd', gl || 'M0,0'); sa(R.ur, 'd', ur || 'M0,0');
        var G = gauge(E), hideO = mask.OSM, px = gx(G, d.osm);
        sa(R.ptr, 'd', hideO ? 'M0,0' : 'M' + f1(px) + ',' + f1(G.y - 4) + 'l-9,-14h18Z M' + f1(px) + ',' + f1(G.y - 2) + 'V' + f1(G.y + 28));
        // the sum as a stacked bar: 2 × Na, glucose, urea, on its own scale from 0 (400 mOsm/kg across, marked)
        var sx = G.x, sy = sbY(E, G), sw = G.w / SMAX;
        var a1 = d.a * sw, a2 = d.g * sw, a3 = d.u * sw;
        sa(R.s1, 'd', hideO ? 'M0,0' : 'M' + f1(sx) + ',' + f1(sy) + 'h' + f1(Math.min(a1, G.w)) + 'v24h' + f1(-Math.min(a1, G.w)) + 'Z');
        sa(R.s2, 'd', hideO ? 'M0,0' : 'M' + f1(sx + a1) + ',' + f1(sy) + 'h' + f1(a2) + 'v24h' + f1(-a2) + 'Z');
        sa(R.s3, 'd', hideO ? 'M0,0' : 'M' + f1(sx + a1 + a2) + ',' + f1(sy) + 'h' + f1(a3) + 'v24h' + f1(-a3) + 'Z');
        var off = E.fs * 1.45;
        lab(E, R.lNa, 'Na\u207a', ANCH[1][0], ANCH[1][1] - off, 'middle', { alt: [[ANCH[1][0], ANCH[1][1] + off, 'middle'], [ANCH[1][0] + 16, ANCH[1][1], 'start']] });
        lab(E, R.lAn, 'Cl\u207b and other anions', ANCH[0][0], ANCH[0][1] - off, 'middle', { alt: [[ANCH[0][0], ANCH[0][1] + off, 'middle'], [ANCH[0][0] - 16, ANCH[0][1], 'end']] });
        lab(E, R.lGl, d.nG ? 'Glucose' : '', ANCH[2][0], ANCH[2][1] + off, 'middle', { alt: [[ANCH[2][0], ANCH[2][1] - off, 'middle'], [ANCH[2][0] + 16, ANCH[2][1], 'start']] });
        lab(E, R.lUr, d.nU ? 'Urea' : '', ANCH[3][0], ANCH[3][1] + off, 'middle', { alt: [[ANCH[3][0], ANCH[3][1] - off, 'middle'], [ANCH[3][0] - 16, ANCH[3][1], 'end']] });
        lab(E, R.lO, hideO ? '? mOsm/kg' : fmt(d.osm, 0) + ' mOsm/kg', clamp(px, G.x + 40, G.x + G.w - 40), G.y - E.fs * 2.2, 'middle', { fs: 1.1 });
        lab(E, R.lS, hideO ? '' : fmt(d.a, 0) + ' + ' + fmt(d.g, 1) + ' + ' + fmt(d.u, 1), G.x + G.w / 2, sy + 24 + E.fs * 1.3, 'middle');
      },
      cause: function(v, d, mask){
        return [{ t: '2 × ' + d.na + ' Na\u207a = ' + d.a, role: 'na' }, { t: (mask.GL ? '?' : d.gl) + ' ÷ 18 = ' + (mask.GL || mask.GLM ? '?' : fmt(d.g, 1)), role: 'gl', join: '+' }, { t: fmt(d.bun, 1) + ' ÷ 2.8 = ' + fmt(d.u, 1), role: 'ur', join: '+' },
          { t: mask.OSM ? '? mOsm/kg' : fmt(d.osm, 0) + ' mOsm/kg', role: 'osm', join: '=' }];
      },
      take: function(v, d){
        if(d.gl >= 400) return 'Very high glucose adds real osmoles (' + fmt(d.g, 0) + ' here): plasma osmolality climbs and water is pulled out of cells.';
        if(d.osm < 275) return 'Below about 275 mOsm/kg the plasma is too dilute; low sodium is the usual cause, since sodium and its anions are most of the particles.';
        if(d.osm > 295) return 'Above about 295 mOsm/kg the plasma is too concentrated, which triggers thirst and ADH.';
        return 'Sodium and the anions with it make up almost all the particles, which is why sodium is doubled.';
      },
      say: function(v, d){ return 'Two times ' + d.na + ' plus ' + fmt(d.g, 1) + ' plus ' + fmt(d.u, 1) + ': about ' + fmt(d.osm, 0) + ' milliosmoles per kilogram.'; },
      note: 'Plasma osmolality is the concentration of every dissolved particle. Estimate it as 2 × Na + glucose ÷ 18 + urea nitrogen ÷ 2.8 (Na in mmol/L; glucose and urea nitrogen in mg/dL, divided to change mg/dL into mmol/L). Sodium is doubled because each Na\u207a comes with an anion (mostly Cl\u207b and HCO\u2083\u207b). One drawn particle = 5 mOsm/kg. Normal is about 275 to 295 mOsm/kg (set point near 285 to 290). Urea nitrogen is held at 14 mg/dL here; Test yourself changes it. The course uses osmolality (per kg of water); in plasma it is close to the osmolarity (per liter).'
    });
  })();

  /* ------------------------------------------------------------------ 8. Units: mg/dL, mmol/L and mEq/L */
  /* Owner decision (2026-12-23, review): A&P teaches no drug dosing, so tab 8 is the course's own unit work (the old
     calculators glucose-units and fab-calcium-units): mg/dL × 10 = mg/L; ÷ the mass of one millimole = mmol/L;
     × the charge = mEq/L. One liter of plasma is drawn as 10 deciliter bands; the liter's mass is counted out in
     millimole packets (one packet = one mmol, the last one part full), each packet carrying its charges. */
  (function(){
    var SUBS = [
      { id: 'calcium', name: 'Calcium', sym: 'Ca\u00b2\u207a', mass: 40, z: 2, lo: 6, mid: 10, hi: 14, dp: 1, mdp: 2, cols: 2, normal: 'Total calcium is about 8.5 to 10.5 mg/dL (2.1 to 2.6 mmol/L).' },
      { id: 'magnesium', name: 'Magnesium', sym: 'Mg\u00b2\u207a', mass: 24.3, z: 2, lo: 1, mid: 2, hi: 4, dp: 1, mdp: 2, cols: 2, normal: 'Magnesium is about 1.7 to 2.2 mg/dL (0.7 to 0.9 mmol/L).' },
      { id: 'glucose', name: 'Glucose', sym: 'glucose', mass: 180, z: 0, lo: 40, mid: 90, hi: 400, dp: 0, mdp: 1, cols: 6, normal: 'Fasting glucose is about 70 to 99 mg/dL (3.9 to 5.5 mmol/L).' }];
    // the reading knob: 0 is the substance's low end, 0.5 its usual value, 1 its high end (so one spot means the same
    // thing, "usual", for every substance)
    function toMg(sub, x){ var v = x <= 0.5 ? lerp(sub.lo, sub.mid, x / 0.5) : lerp(sub.mid, sub.hi, (x - 0.5) / 0.5); var k = Math.pow(10, sub.dp); return Math.round(v * k) / k; }
    var NOW = { sub: SUBS[0], mg: 10 };
    var BK = { x: 190, y: 124, w: 170, h: 274 };                 // the 1 L beaker: 10 bands of 1 dL
    function bandY(i){ return BK.y + i * BK.h / 10; }
    function subX(i){ return 240 + i * 110; }
    function grid(E, sub){
      var B = E.B, wide = E.L.id === 'wide', n = Math.ceil(sub.hi * 10 / sub.mass - 1e-9), cols = sub.cols, rows = Math.ceil(n / cols);
      var box = wide ? { x: B.x + 40, y: B.y + 60, w: B.w - 80, h: 240 } : { x: B.x + 330, y: B.y + 36, w: 250, h: 230 };
      var cw = box.w / cols, ch = box.h / rows, s = Math.min(cw, ch) * 0.82, out = [];
      for(var i = 0; i < n; i++){ var c = i % cols, r = Math.floor(i / cols); out.push({ x: box.x + c * cw + (cw - s) / 2, y: box.y + r * ch + (ch - s) / 2, s: s }); }
      return { cells: out, box: box };
    }
    SCENES.push({
      id: 'units', tab: 'Units', short: 'Units', topics: ['electrolyte-balance', 'pancreas-glucose'], calc: 'fab-calcium-units',
      purpose: 'One lab result in mg/dL, mmol/L and mEq/L',
      cue: 'Drag the lab result', thing: 'the lab result',
      knobs: [
        { key: 'X', label: 'Lab result', min: 0, max: 1, step: 0.005, base: 0.5, unit: 'mg/dL',
          tag: function(){ return fmt(NOW.mg, NOW.sub.dp) + ' mg/dL'; }, text: function(v){ return fmt(toMg(NOW.sub, v), NOW.sub.dp) + ' milligrams per deciliter of ' + NOW.sub.name.toLowerCase(); },
          track: function(){ return [BK.x - 40, BK.y + BK.h, BK.x - 40, BK.y]; }, role: 'mg', sides: ['left', 'up', 'down'] },
        { key: 'S', label: 'Substance', min: 0, max: 2, step: 1, base: 0, unit: '', quiet: true,
          tag: function(){ return NOW.sub.name; }, text: function(v){ return SUBS[clamp(Math.round(v), 0, 2)].name; },
          track: function(){ return [subX(0), 46, subX(2), 46]; }, role: 'sub', sides: ['right', 'left', 'down'] }
      ],
      derive: function(v){
        var sub = SUBS[clamp(Math.round(v.S), 0, 2)], mg = v.MG != null ? v.MG : toMg(sub, v.X), mgL = mg * 10, mm = mgL / sub.mass;
        NOW.sub = sub; NOW.mg = mg;
        return { sub: sub, mg: mg, mgL: mgL, mm: mm, eq: mm * sub.z };
      },
      art: function(E){
        var bands = '', B = E.B, st2 = '';
        for(var i = 1; i < 10; i++) bands += 'M' + f1(BK.x + 2) + ',' + f1(bandY(i)) + 'H' + f1(BK.x + BK.w - 2);
        SUBS.forEach(function(s, i){ st2 += '<text class="cx-scr-t is-m" x="' + subX(i) + '" y="' + f1(46 + 26 / (E.k || 1) + E.fsS * 1.1) + '" font-size="' + f1(E.fsS) + '">' + esc(s.sym) + '</text>'; });
        return '<rect class="cx-bg" x="' + f1(E.X0) + '" y="0" width="' + f1(E.W) + '" height="' + E.H + '"/>' +
          '<path class="cx-vscale" d="M' + subX(0) + ',46H' + subX(2) + '"/>' + st2 +
          // the liter of plasma: a beaker of 10 deciliter bands, the top band marked
          '<path class="cx-ufill" d="' + rr(BK.x, BK.y, BK.w, BK.h, 10) + '"/><path class="cx-udl" d="' + rr(BK.x + 1.5, BK.y + 1.5, BK.w - 3, BK.h / 10 - 1.5, 8) + '"/>' +
          '<path class="cx-ubands" d="' + bands + '"/><path class="cx-ubeak" d="' + rr(BK.x, BK.y, BK.w, BK.h, 10) + '"/>' +
          '<path class="cx-ubrace" d="M' + f1(BK.x + BK.w + 12) + ',' + f1(BK.y + 2) + 'h8V' + f1(BK.y + BK.h - 2) + 'h-8"/>' +
          '<text class="cx-scr-t is-m" x="' + f1(BK.x + BK.w / 2) + '" y="' + f1(BK.y + BK.h + 26) + '" font-size="' + f1(E.fsS) + '">1 L of plasma = 10 dL</text>' +
          // panel B: the liter's mass counted out in millimoles
          '<text class="cx-btitle" data-r="ut" x="' + f1(B.x + B.w / 2) + '" y="' + f1(B.y + (E.L.id === 'wide' ? 28 : 18)) + '" font-size="' + f1(E.fs) + '"></text>';
      },
      fx: function(E){
        return '<path class="cx-pslot" data-r="slot"/><path class="cx-pfill" data-r="pf"/><path class="cx-pchg" data-r="ch"/><path class="cx-pchg is-part" data-r="chp"/>' +
          labSvg('lDl', 'is-mg') + labSvg('lL', 'is-per') + labSvg('lMm', 'is-conc') + labSvg('lEq', 'is-ml') + labSvg('lQ', 'is-q');
      },
      draw: function(E, R, v, d, t, mask){
        var sub = d.sub, g = grid(E, sub), B = E.B, wide = E.L.id === 'wide', hide = mask.MM || mask.EQ || mask.MG;
        st(R.ut, '1 L counted in millimoles: 1 mmol of ' + (sub.z ? sub.sym : 'glucose') + ' = ' + fmt(sub.mass, sub.mass % 1 ? 1 : 0) + ' mg');
        var slot = '', pf = '', ch = '', chp = '', mm = hide ? 0 : d.mm;
        g.cells.forEach(function(c, i){
          slot += rr(c.x, c.y, c.s, c.s, c.s * 0.16);
          var f = clamp(mm - i, 0, 1);
          if(f > 0.004){ var hh = c.s * f; pf += rr(c.x, c.y + c.s - hh, c.s, hh, Math.min(c.s * 0.16, hh / 2)); }
          // the charges: z marks a packet, stacked bottom up; a mark is solid when the fill covers it, an outline when
          // it covers part of it
          for(var j = 0; j < sub.z; j++){
            var lo = j / sub.z, hi2 = (j + 1) / sub.z, my = c.y + c.s - (lo + hi2) / 2 * c.s, r = Math.min(c.s * 0.14, c.s / sub.z * 0.3), cx2 = c.x + c.s / 2;
            var plus = 'M' + f1(cx2 - r) + ',' + f1(my) + 'h' + f1(2 * r) + 'M' + f1(cx2) + ',' + f1(my - r) + 'v' + f1(2 * r);
            if(f >= hi2 - 1e-9) ch += plus; else if(f > lo + 1e-9) chp += plus;
          }
        });
        sa(R.slot, 'd', slot || 'M0,0'); sa(R.pf, 'd', pf || 'M0,0'); sa(R.ch, 'd', ch || 'M0,0'); sa(R.chp, 'd', chp || 'M0,0');
        var mgT = mask.MG ? '? mg' : fmt(d.mg, sub.dp) + ' mg', mgLT = mask.MG ? '? mg' : fmt(d.mgL, Math.max(0, sub.dp - 1)) + ' mg';
        lab(E, R.lDl, mgT + ' in 1 dL', BK.x + BK.w / 2, BK.y + BK.h / 20, 'middle', { alt: [[BK.x + BK.w + 30, BK.y + BK.h / 20, 'start']] });
        lab(E, R.lL, '× 10 dL = ' + mgLT + ' in 1 L', BK.x + BK.w + 28, BK.y + BK.h * 0.55, 'start', { alt: [[BK.x + BK.w / 2, BK.y + BK.h * 0.55, 'middle']] });
        // the counts: under the packets on a wide screen, beside them (left) on a phone
        var lx = wide ? g.box.x + g.box.w / 2 : B.x + 24, y1 = wide ? g.box.y + g.box.h + E.fs * 1.4 : B.y + 90, an = wide ? 'middle' : 'start';
        lab(E, R.lMm, mask.MM || mask.EQ ? '? mmol/L' : fmt(d.mm, sub.mdp) + ' mmol/L', lx, y1, an, { fs: 1.05 });
        lab(E, R.lEq, sub.z ? (mask.EQ ? '? mEq/L' : mask.MM ? '' : fmt(d.eq, sub.mdp) + ' mEq/L (\u00d7 ' + sub.z + ' charges)') : 'No charge: no mEq', lx, y1 + E.fs * 2.4, an);
        lab(E, R.lQ, '', 0, 0);
      },
      cause: function(v, d, mask){
        var sub = d.sub, out = [{ t: (mask.MG ? '?' : fmt(d.mg, sub.dp)) + ' mg/dL', role: 'mg' }, { t: '× 10 = ' + (mask.MG ? '?' : fmt(d.mgL, Math.max(0, sub.dp - 1))) + ' mg/L', role: 'per', join: '→' },
          { t: '÷ ' + fmt(sub.mass, sub.mass % 1 ? 1 : 0) + ' = ' + (mask.MM || mask.EQ ? '?' : fmt(d.mm, sub.mdp)) + ' mmol/L', role: 'conc', join: '→' }];
        if(sub.z) out.push({ t: '× ' + sub.z + ' = ' + (mask.EQ || mask.MM ? '?' : fmt(d.eq, sub.mdp)) + ' mEq/L', role: 'ml', join: '→' });
        return out;
      },
      take: function(v, d){
        var s = d.sub;
        return s.z ? 'Each ' + s.name.toLowerCase() + ' ion carries ' + s.z + ' charges, so mEq/L is ' + s.z + ' × mmol/L. ' + s.normal : 'Glucose carries no charge, so it has no mEq. ÷ 18 is the same as × 10 ÷ 180. ' + s.normal;
      },
      say: function(v, d){ var s = d.sub; return fmt(d.mg, s.dp) + ' milligrams per deciliter of ' + s.name.toLowerCase() + ' is ' + fmt(d.mm, s.mdp) + ' millimoles per liter' + (s.z ? ', ' + fmt(d.eq, s.mdp) + ' milliequivalents per liter.' : '.'); },
      note: 'Labs report the same amount in three units. mg/dL is a mass in a tenth of a liter (the United States uses it for glucose, calcium, magnesium and phosphate); mmol/L counts particles; mEq/L counts charge. To convert: mg/dL × 10 = mg/L (a liter is 10 dL); ÷ the mass of one millimole (the atomic or molecular mass in mg: calcium 40, magnesium 24.3, glucose 180) = mmol/L; × the size of the charge = mEq/L. For glucose, × 10 ÷ 180 is the same as ÷ 18. An ion with one charge (Na\u207a, K\u207a, Cl\u207b) has the same number in mmol/L and mEq/L. The drawing: one liter as 10 bands of 1 dL, and that liter\u2019s mass counted out in packets of one millimole each, each packet carrying its charges (a solid + is a whole mEq).',
      SUBS: SUBS
    });
  })();

  /* ================================================================== the view: one picture of one screen */
  /* makeView(K, { knobs: true | false, onKnob(), onEnd() }) -> { el, pic, scene(id?), vals(), set(vals, mask, now),
     shown(on), resize(), cause, line } A view draws one screen at a time. With knobs (Explore) the knobs sit on the
     picture; without (Test yourself) the values come from a problem and the unknown is masked ("?"). */
  function makeView(K, o){
    var view = {}, sc = null, T = {}, V = {}, mask = {}, raf = 0, last = 0, t0 = 0, onScreen = false, E = { fs: 13, X0: 0 }, R = {}, knobs = [];
    var main = document.createElement('div'); main.className = 'cx-main';
    main.innerHTML = '<div class="cx-pic"><svg class="cx-svg" viewBox="0 0 1000 440" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="cx-art"></g></svg>' +
      '<svg class="cx-svg cx-fxsvg" viewBox="0 0 1000 440" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="cx-fxg"></g></svg><div class="cx-over"></div></div>';
    var pic = main.querySelector('.cx-pic'), svg = main.querySelector('.cx-svg'), art = svg.querySelector('.cx-art'), fxs = main.querySelector('.cx-fxsvg'), fxg = fxs.querySelector('.cx-fxg'), over = main.querySelector('.cx-over');
    var layer = K.layer(pic);
    var cause = document.createElement('p'); cause.className = 'tk2-cause cx-cause'; cause.setAttribute('aria-label', 'Why');
    var causeKey = '';
    function setCause(parts){
      var h = parts.map(function(x, i){ return (i ? '<span class="tk2-cz-a" aria-hidden="true">' + esc(x.join || '→') + '</span>' : '') + '<span class="tk2-cz is-' + esc(x.role || 'ink') + '">' + esc(x.t) + '</span>'; }).join('');
      cause.classList.remove('is-take');
      if(cause.innerHTML !== h) cause.innerHTML = h;
    }
    function take(t){ cause.classList.add('is-take'); cause.textContent = t; }
    function scale(){ var r = svg.getBoundingClientRect(); return r.width ? r.width / (E.W || 1000) : 1; }
    function layout(){
      var w = main.clientWidth || pic.clientWidth || 0, id = w >= 880 ? 'wide' : 'tall', L = LAY[id], ex = 0;
      if(id === 'wide'){ var avail = Math.max(300, (window.innerHeight || 800) - (o.chrome || 330)), asp = w / avail; if(asp > L.w / L.h) ex = Math.min(440, Math.round(L.h * asp - L.w)); }
      E.L = L; E.W = L.w + ex; E.H = L.h; E.X0 = -ex / 2; E.A = L.A; E.B = L.B;
      var vb = f1(E.X0) + ' 0 ' + E.W + ' ' + E.H;
      svg.setAttribute('viewBox', vb); fxs.setAttribute('viewBox', vb); pic.setAttribute('data-lay', id);
      pic.style.maxWidth = id === 'wide' ? 'calc((100vh - ' + (o.chrome || 330) + 'px) * ' + (E.W / E.H).toFixed(4) + ')' : 'max(320px, calc((100vh - ' + (o.chrome || 300) + 'px) * ' + (L.w / L.h).toFixed(4) + '))';
    }
    function metrics(){ var k = scale() || 1; E.k = k; E.fs = clamp(12.8 / k, 9, 30); E.fsS = Math.max(E.fs * 0.86, 11.3 / k); }
    function build(){
      art.innerHTML = sc.art(E);
      fxg.innerHTML = sc.fx(E) + sc.knobs.map(function(kn, i){ return labSvg('kv' + i, 'is-' + (kn.role || 'q')); }).join('');
      R = {};
      fxg.querySelectorAll('[data-r]').forEach(function(n){ R[n.getAttribute('data-r')] = n; });
      art.querySelectorAll('[data-r]').forEach(function(n){ R[n.getAttribute('data-r')] = n; });
      svg.setAttribute('aria-label', sc.tab + ': ' + sc.purpose);
    }
    function makeKnobs(){
      knobs.forEach(function(k){ k.el.remove(); }); knobs = [];
      if(!o.knobs) return;
      sc.knobs.forEach(function(kn){
        var tr = kn.track(E);
        var k = K.drag(layer, { key: 'anp-calc-' + sc.id + '-' + kn.key, label: kn.label, min: kn.min, max: kn.max, step: kn.step, value: T[kn.key], quiet: !!kn.quiet, chip: !kn.quiet,
          track: [tr[0] - E.X0, tr[1], tr[2] - E.X0, tr[3]], tag: null, valuetext: kn.text,
          onInput: function(v){
            if(kn.lim){ var lv = kn.lim(T, v); if(lv !== v){ v = lv; k.value(v, false); } }
            T[kn.key] = v; if(K.reduced()){ V[kn.key] = v; flash(); } if(o.onKnob) o.onKnob(kn); kick();
          },
          onEnd: function(){ if(o.onEnd) o.onEnd(kn); kick(); } });
        k.kn = kn;
        knobs.push(k);
      });
    }
    function placeKnobs(){ knobs.forEach(function(k){ var tr = k.kn.track(E); k.place([tr[0] - E.X0, tr[1], tr[2] - E.X0, tr[3]]); }); }
    function flash(){ fxs.classList.remove('cx-xf'); void fxs.offsetWidth; fxs.classList.add('cx-xf'); }
    function settled(){ for(var k in T) if(Math.abs(V[k] - T[k]) > 1e-6) return false; return true; }
    function stepVals(dt){
      for(var k in T){
        var kn = sc.knobs.filter(function(x){ return x.key === k; })[0], span = kn ? kn.max - kn.min : Math.abs(T[k]) || 1;
        V[k] += (T[k] - V[k]) * (1 - Math.exp(-dt / 150));
        if(Math.abs(V[k] - T[k]) < span * 0.002) V[k] = T[k];
      }
    }
    function shownVals(){ var x = {}; for(var k in V) x[k] = V[k]; return x; }
    function frame(ts){
      raf = 0;
      if(!onScreen || !sc) return;
      if(!t0) t0 = ts;
      var dt = last ? Math.min(64, ts - last) : 16; last = ts;
      E.still = K.reduced();
      if(E.still){ for(var k in T) V[k] = T[k]; } else stepVals(dt);
      draw((ts - t0) / 1000);
      if(!E.still || !settled()) raf = requestAnimationFrame(frame);
    }
    /* Each input's value sits beside its knob (or, in Test yourself, where the knob would be): placed first, clear of
       every knob, then the screen's own labels are placed clear of these. */
    // Start over (an HTML button over the picture) in picture units, so labels keep off it
    function resetBox(){
      var b = over.querySelector('.cx-reset'), r = svg.getBoundingClientRect();
      if(!b || !r.width || getComputedStyle(b).display === 'none'){ E.rb = null; return; }
      var q = b.getBoundingClientRect(), k = r.width / E.W;
      E.rb = [(q.left - r.left) / k + E.X0, (q.top - r.top) / k, q.width / k, q.height / k];
    }
    function knobLabels(v){
      E.placed = E.rb ? [E.rb] : [];
      var kk = E.k || 1, rad = 26 / kk, gp = 5 / kk, h = E.fs * 1.5;
      var at = sc.knobs.map(function(kn){ var tr = kn.track(E), f = clamp(((T[kn.key] != null ? T[kn.key] : kn.base) - kn.min) / (kn.max - kn.min), 0, 1); return [lerp(tr[0], tr[2], f), lerp(tr[1], tr[3], f)]; });
      if(o.knobs) at.forEach(function(p){ E.placed.push([p[0] - rad, p[1] - rad, 2 * rad, 2 * rad]); });
      sc.knobs.forEach(function(kn, i){
        var p = at[i], txt = mask[kn.key] ? '? ' + kn.unit : kn.tag(v[kn.key]), sides = kn.sides || ['up', 'right', 'left', 'down'];
        var c = sides.map(function(sd){ return sd === 'left' ? [p[0] - rad - gp, p[1], 'end'] : sd === 'right' ? [p[0] + rad + gp, p[1], 'start'] : sd === 'down' ? [p[0], p[1] + rad + gp + h / 2, 'middle'] : [p[0], p[1] - rad - gp - h / 2, 'middle']; });
        lab(E, R['kv' + i], txt, c[0][0], c[0][1], c[0][2], { alt: c.slice(1) });
      });
    }
    function draw(t){
      var v = shownVals(), d = sc.derive(v);
      knobLabels(v);
      sc.draw(E, R, v, d, t || 0, mask);
      var parts = sc.cause(v, d, mask), key = JSON.stringify(parts);
      if(key !== causeKey && !(cause.classList.contains('is-take') && settled() && view.held)){ causeKey = key; setCause(parts); }
      view.d = d;
      if(o.onDraw) o.onDraw(v, d);
    }
    function kick(){ view.held = false; if(onScreen && !raf){ last = 0; raf = requestAnimationFrame(frame); } }
    view.el = main; view.pic = pic; view.cause = cause; view.layer = layer; view.E = E; view.R = function(){ return R; };
    view.knobs = function(){ return knobs; };
    view.take = function(tx){ view.held = true; take(tx); };
    view.scene = function(id, vals){
      if(id === undefined) return sc;
      var s = SCENES.filter(function(x){ return x.id === id; })[0] || SCENES[0];
      sc = s; T = {}; V = {}; mask = {};
      s.knobs.forEach(function(kn){ T[kn.key] = vals && vals[kn.key] != null ? vals[kn.key] : kn.base; V[kn.key] = T[kn.key]; });
      main.setAttribute('data-scene', s.id);
      layout(); metrics(); build(); makeKnobs(); resetBox(); causeKey = ''; draw(0); kick();
      return s;
    };
    // values for every input (Test yourself sets them all; Explore keeps its knobs)
    view.set = function(vals, m, now){
      mask = m || {};
      for(var k in vals){ T[k] = vals[k]; if(now || V[k] == null) V[k] = vals[k]; }
      knobs.forEach(function(k){ if(vals[k.kn.key] != null) k.value(vals[k.kn.key], false); });
      if(K.reduced()){ for(var k2 in T) V[k2] = T[k2]; flash(); }
      causeKey = ''; draw(0); kick();
    };
    view.vals = function(){ var x = {}; for(var k in T) x[k] = T[k]; return x; };
    view.shown = function(on){ onScreen = !!on; if(on){ view.resize(true); kick(); } else if(raf){ cancelAnimationFrame(raf); raf = 0; } };
    var lastW = 0, lastH = 0, rz = 0;
    view.resize = function(force){
      clearTimeout(rz);
      rz = setTimeout(function(){
        if(!sc || !main.isConnected || !main.clientWidth) return;
        var w = main.clientWidth, ih = window.innerHeight;
        if(!force && w === lastW && ih === lastH){ placeKnobs(); return; }
        var was = E.L && E.L.id, wasW = E.W; lastW = w; lastH = ih;
        layout(); metrics();
        if(force || was !== E.L.id || wasW !== E.W || Math.abs((view._fs || 0) - E.fs) > 0.4){ view._fs = E.fs; build(); }
        resetBox(); draw(0); placeKnobs(); if(o.onResize) o.onResize();
        kick();
      }, force ? 0 : 60);
    };
    if(window.ResizeObserver) new ResizeObserver(function(){ view.resize(); }).observe(main);
    window.addEventListener('resize', function(){ view.resize(); });
    view.over = over; view.svg = svg;
    return view;
  }

  /* ================================================================== Explore */
  function topicOf(id){ var ts = (window.AnpCurriculum || {}).topics || []; return ts.filter(function(x){ return x.id === id; })[0] || null; }
  function buildExplore(K, o){
    var cur = SCENES[0], store = {}, started = false;
    var stage = document.createElement('div'); stage.className = 'cx';
    var tabs = K.tabs({ label: 'Which formula', items: SCENES.map(function(s){ return { value: s.id, label: s.tab, short: s.short }; }), value: cur.id, onChange: function(v){ setTab(v, true); } });
    tabs.el.classList.add('cx-tabs');
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: cur.purpose, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var cue = null, tour = null;
    var view = makeView(K, { knobs: true,
      onKnob: function(kn){ hideCue(true); if(tour && tour.active()) tour.did('drag'); dirtyTake(); },
      onEnd: function(){ settleTake(); },
      onResize: function(){ if(cue && cue.active()) cue.place(); } });
    stage.appendChild(view.el);
    var lines = document.createElement('div'); lines.className = 'cx-lines'; lines.appendChild(view.cause); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var reset = document.createElement('button'); reset.type = 'button'; reset.className = 'cx-reset'; reset.setAttribute('aria-label', 'Start over');
    reset.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg><span>Start over</span>';
    view.over.appendChild(reset);
    reset.addEventListener('click', function(){
      var b = {}; cur.knobs.forEach(function(k){ b[k.key] = k.base; });
      view.set(b); store[cur.id] = null; say('Start over: ' + cur.tab + ' at its usual values.'); settleTake(true);
    });
    var takeT = 0;
    function dirtyTake(){ clearTimeout(takeT); }
    function settleTake(quick){
      clearTimeout(takeT);
      takeT = setTimeout(function(){ var d = view.d; if(!d) return; say(cur.say(view.vals(), d)); }, quick ? 50 : 700);
    }
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 40); }
    function setTab(id, user){
      if(cur) store[cur.id] = view.vals();
      var s = SCENES.filter(function(x){ return x.id === id; })[0]; if(!s) return;
      cur = s; tabs.value(s.id); head.purpose(s.purpose);
      view.scene(s.id, store[s.id]);
      refHtml();
      if(user){ try{ history.replaceState(null, '', location.pathname + location.search + '#explore/' + s.id); }catch(e){} }
      if(cue && cue.active()){ cue.hide(false); makeCue(); }
    }
    function knob0(){ return view.knobs()[0]; }
    function makeCue(){
      var k = knob0(); if(!k) return;
      cue = K.cue(view.layer, { key: 'anp-calc', text: cur.cue, side: 'right', at: function(){
        var kn = k.kn, tr = kn.track(view.E), f = (k.value() - kn.min) / (kn.max - kn.min);
        return [lerp(tr[0], tr[2], f) - view.E.X0, lerp(tr[1], tr[3], f) - 34];
      } });
      cue.show();
    }
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    tour = K.tour({ key: 'anp-calc', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag a knob on the picture. The parts it measures change, and so do their numbers.', target: function(){ var k = knob0(); return k ? k.el.querySelector('.tk2-knob') : view.pic; } },
      { id: 'why', text: 'The line under the picture is the formula with today\u2019s numbers in it.', target: function(){ return view.cause; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function startTour(){ hideCue(false); tour.start(true); }
    var ref = document.createElement('div'); ref.className = 'ls-sec cx-ref';
    function refHtml(){
      var B = o.base || '../', ts = cur.topics.map(topicOf).filter(function(t){ return t && t.built !== false; });
      ref.innerHTML = '<h3 class="ls-h">' + esc(cur.tab) + ': ' + esc(cur.purpose.toLowerCase()) + '</h3>' +
        '<p class="ls-sub">Drag a knob on the picture (or use the arrow keys on it). Every number sits on the part it measures, and the line under the picture is the formula with these numbers. The big knob is the one to try first; the small one is the second input. Pictures show the idea, not every detail.</p>' +
        '<p>' + cur.note + '</p>' +
        '<p><button type="button" class="btn-outline cx-ref-q">Practice problems on this</button></p>' +
        (ts.length ? '<p>Read the lesson: ' + ts.map(function(t){ return '<a href="' + esc(B + 'lessons/' + t.id + '.html') + '">' + esc(t.title) + '</a> · <a href="' + esc(B + 'notes/' + t.id + '.html') + '">notes</a>'; }).join('; ') + '</p>' : '') +
        '<p><button type="button" class="tk2-link cx-ref-how">Show me how</button></p>';
    }
    ref.addEventListener('click', function(e){
      if(e.target.closest('.cx-ref-q')){ if(o.studio && o.studio.close) o.studio.close(); if(o.onQuiz) o.onQuiz(cur.id); return; }
      if(e.target.closest('.cx-ref-how')){ if(o.studio && o.studio.close) o.studio.close(); setTimeout(startTour, 60); }
    });
    setTab(cur.id, false);
    return {
      stage: stage, ref: ref, view: view,
      tab: function(v){ if(v === undefined) return cur.id; setTab(v, false); },
      shown: function(on){
        view.shown(on);
        if(!on){ hideCue(false); if(tour.active()) tour.stop(); return; }
        if(!started){ started = true; setTimeout(makeCue, 120); }
      }
    };
  }

  /* ================================================================== Test yourself: generated problems */
  /* A kind per screen. gen(r) returns { text, vals (the picture's inputs), mask (what is unknown on the picture), ans,
     dp, unit, alt: [[unit, factor]] (other units the answer may be typed in), steps: [html], hints: [html], v }.
     The numbers come from ranges the course uses (data/tools/calculators.json "gen" ranges, widened a little); every
     answer is computed here, never stored. */
  var L_ = { mlmin: [['ml/min', 1000], ['ml per minute', 1000], ['ml/minute', 1000]], lmin: [['l/min', 0.001], ['l per minute', 0.001]] };
  function v3(r, list){ return list[Math.floor(r() * list.length)]; }
  // creatinine clearance in practice problems: about 15 (kidney failure) to 180 mL/min (review fix, 2026-12-23)
  var CL_LO = 15, CL_HI = 180, VO2_MIN = 150;
  /* The person in a problem fits its numbers (review fix, 2026-12-23): a person is named only when both numbers are
     inside that person's range [a0, a1] x [b0, b1]. Hearts: heart rate (beats/min) and stroke volume (mL); breathers:
     tidal volume (mL) and rate (breaths/min). All adults (a child's volumes and dead space are smaller). */
  var HEARTS = [
    { t: 'A resting adult\u2019s heart', a: [55, 100], b: [55, 100], co: 8000 },
    { t: 'An older adult\u2019s heart, at rest,', a: [55, 95], b: [50, 90], co: 8000 },
    { t: 'A teenager\u2019s heart, at rest,', a: [60, 100], b: [50, 90], co: 8000 },
    { t: 'A trained runner\u2019s heart, at rest,', a: [48, 60], b: [80, 120] },
    { t: 'A runner\u2019s heart, during a race,', a: [140, 180], b: [90, 120] },
    { t: 'The heart of a woman during a stress test', a: [110, 180], b: [60, 110] },
    { t: 'The heart of a patient on a monitor', a: [48, 150], b: [40, 100], co: 8000 },
    { t: 'The heart of a patient with a fast heart rhythm', a: [130, 180], b: [40, 75] },
    { t: 'The heart of a man recovering from surgery', a: [60, 120], b: [45, 90], co: 8000 }];
  var BREATHERS = [
    { t: 'A resting adult', a: [400, 700], b: [10, 20] },
    { t: 'A sleeping adult', a: [350, 550], b: [8, 14] },
    { t: 'An office worker at a desk', a: [400, 650], b: [10, 18] },
    { t: 'A patient after surgery, breathing shallowly,', a: [250, 450], b: [14, 30] },
    { t: 'A patient given an opioid pain medicine', a: [250, 450], b: [8, 12] },
    { t: 'A man with a fever', a: [400, 700], b: [16, 28] },
    { t: 'A woman in labor', a: [500, 900], b: [14, 30] },
    { t: 'A swimmer after a hard lap', a: [600, 900], b: [18, 30] },
    { t: 'An adult taking slow, deep breaths', a: [700, 900], b: [8, 14] }];
  function UNIT_SUBS(){ return SCENES.filter(function(x){ return x.id === 'units'; })[0].SUBS; }
  // where the reading knob sits for a value (0 low end, 0.5 usual, 1 high end)
  function unitX(sub, mg){ return mg <= sub.mid ? 0.5 * clamp((mg - sub.lo) / (sub.mid - sub.lo), 0, 1) : 0.5 + 0.5 * clamp((mg - sub.mid) / (sub.hi - sub.mid), 0, 1); }
  // co: the most cardiac output (mL/min) that fits the person (a resting output is about 4 to 8 L/min; recheck 2026-12-23)
  function whoFits(list, a, b){ return list.filter(function(x){ return a >= x.a[0] && a <= x.a[1] && b >= x.b[0] && b <= x.b[1] && (!x.co || a * b <= x.co); }); }
  var KINDS = [
    { id: 'cardiac-output', scene: 'heart', name: 'Cardiac output', topic: 'cardiac-output', core: ['homeostasis'], level: 'apply',
      gen: function(r){
        var hr, sv, fit = [];
        for(var tr = 0; tr < 50 && !fit.length; tr++){ hr = pickR(r, 48, 180, 1); sv = pickR(r, 40, 120, 1); fit = whoFits(HEARTS, hr, sv); }
        var ml = hr * sv, v = Math.floor(r() * 3), heart = v3(r, fit).t;
        if(v === 0) return { v: v, text: heart + ' beats ' + hr + ' times a minute, and each beat ejects ' + sv + ' mL. What is the cardiac output?', vals: { HR: hr, SV: sv }, mask: { CO: 1 },
          ans: ml / 1000, dp: 2, unit: 'L/min', alt: L_.mlmin,
          hints: ['Cardiac output = heart rate × stroke volume.', 'Multiply ' + hr + ' beats/min × ' + sv + ' mL/beat; the beats cancel, leaving mL/min. Then divide by 1,000 for liters.'],
          steps: ['CO = HR × SV', 'CO = ' + hr + ' beats/min × ' + sv + ' mL/beat = ' + comma(ml) + ' mL/min', comma(ml) + ' mL/min ÷ 1,000 = <b>' + fmt(ml / 1000, 2) + ' L/min</b>'] };
        if(v === 1) return { v: v, text: heart + ' pumps ' + comma(ml) + ' mL of blood each minute at a heart rate of ' + hr + ' beats/min. What is the stroke volume?', vals: { HR: hr, SV: sv }, mask: { SV: 1 },
          ans: sv, dp: 0, unit: 'mL', alt: [['ml/beat', 1], ['ml per beat', 1]],
          hints: ['Cardiac output = heart rate × stroke volume, so stroke volume = cardiac output ÷ heart rate.', 'Divide ' + comma(ml) + ' mL/min by ' + hr + ' beats/min.'],
          steps: ['SV = CO ÷ HR', 'SV = ' + comma(ml) + ' mL/min ÷ ' + hr + ' beats/min', '= <b>' + sv + ' mL</b> each beat'] };
        return { v: v, text: 'The stroke volume is ' + sv + ' mL, and ' + heart.charAt(0).toLowerCase() + heart.slice(1) + ' pumps ' + comma(ml) + ' mL/min. What is the heart rate?', vals: { HR: hr, SV: sv }, mask: { HR: 1 },
          ans: hr, dp: 0, unit: 'beats/min', alt: [['bpm', 1], ['beats per minute', 1], ['/min', 1]],
          hints: ['Heart rate = cardiac output ÷ stroke volume.', 'Divide ' + comma(ml) + ' mL/min by ' + sv + ' mL/beat.'],
          steps: ['HR = CO ÷ SV', 'HR = ' + comma(ml) + ' mL/min ÷ ' + sv + ' mL/beat', '= <b>' + hr + ' beats/min</b>'] };
      } },
    { id: 'oxygen-use', scene: 'oxygen', name: 'Oxygen use (Fick)', topic: 'gas-exchange', core: ['mass-balance'], level: 'apply',
      gen: function(r){
        // a living body uses at least about 150 mL O\u2082/min (about 250 at rest): review fix, 2026-12-23
        var co = pickR(r, 3, 20, 0.5), ca = pickR(r, 17, 21, 0.5), diff = pickR(r, 3, 12, 0.5);
        for(var tr = 0; tr < 50 && co * diff * 10 < VO2_MIN; tr++){ co = pickR(r, 3, 20, 0.5); diff = pickR(r, 3, 12, 0.5); }
        var cv = +(ca - diff).toFixed(1), vo2 = co * diff * 10, v = Math.floor(r() * 3);
        var base = { vals: { CO: co, CV: cv, CA: ca } };
        if(v === 0) return Object.assign(base, { v: v, text: 'Blood leaves the heart at ' + fmt(co, 1) + ' L/min. Arterial blood carries ' + fmt(ca, 1) + ' mL of oxygen in each 100 mL and venous blood ' + fmt(cv, 1) + ' mL. How much oxygen does the body use each minute?', mask: { VO2: 1 },
          ans: vo2, dp: 0, unit: 'mL/min', alt: L_.lmin,
          hints: ['Oxygen used = blood flow × oxygen taken from each 100 mL.', 'Each 100 mL gives up ' + fmt(ca, 1) + ' − ' + fmt(cv, 1) + ' = ' + fmt(diff, 1) + ' mL, and ' + fmt(co, 1) + ' L is ' + fmt(co * 10, 0) + ' lots of 100 mL.'],
          steps: ['Taken from each 100 mL: ' + fmt(ca, 1) + ' − ' + fmt(cv, 1) + ' = ' + fmt(diff, 1) + ' mL', fmt(co, 1) + ' L/min = ' + fmt(co * 10, 0) + ' × 100 mL each minute', fmt(co * 10, 0) + ' × ' + fmt(diff, 1) + ' mL = <b>' + fmt(vo2, 0) + ' mL O₂/min</b>'] });
        if(v === 1) return Object.assign(base, { v: v, text: 'A person uses ' + fmt(vo2, 1) + ' mL of oxygen a minute. Arterial blood holds ' + fmt(ca, 1) + ' mL of oxygen per 100 mL and venous blood ' + fmt(cv, 1) + ' mL. What is the cardiac output (the Fick principle)?', mask: { CO: 1 },
          ans: co, dp: 1, unit: 'L/min', alt: L_.mlmin,
          hints: ['Cardiac output = oxygen used ÷ oxygen taken from each liter of blood.', 'Each 100 mL gives up ' + fmt(diff, 1) + ' mL, so each liter gives up ' + fmt(diff * 10, 0) + ' mL.'],
          steps: ['Taken from each liter: (' + fmt(ca, 1) + ' − ' + fmt(cv, 1) + ') × 10 = ' + fmt(diff * 10, 0) + ' mL', 'CO = ' + fmt(vo2, 1) + ' mL/min ÷ ' + fmt(diff * 10, 0) + ' mL/L', '= <b>' + fmt(co, 1) + ' L/min</b>'] });
        return Object.assign(base, { v: v, text: 'The heart pumps ' + fmt(co, 1) + ' L/min and the body uses ' + fmt(vo2, 1) + ' mL of oxygen a minute. Arterial blood holds ' + fmt(ca, 1) + ' mL per 100 mL. How much oxygen is left in each 100 mL of venous blood?', mask: { CV: 1 },
          ans: cv, dp: 1, unit: 'mL/100 mL', alt: [['ml per 100 ml', 1], ['ml/dl', 1], ['ml', 1]],
          hints: ['Find the oxygen taken from each 100 mL first: oxygen used ÷ the number of 100 mL lots pumped.', fmt(co, 1) + ' L is ' + fmt(co * 10, 0) + ' lots of 100 mL; subtract what each gave up from ' + fmt(ca, 1) + '.'],
          steps: ['Lots of 100 mL each minute: ' + fmt(co * 10, 0), 'Taken from each: ' + fmt(vo2, 1) + ' ÷ ' + fmt(co * 10, 0) + ' = ' + fmt(diff, 1) + ' mL', 'Left: ' + fmt(ca, 1) + ' − ' + fmt(diff, 1) + ' = <b>' + fmt(cv, 1) + ' mL per 100 mL</b>'] });
      } },
    { id: 'mean-arterial-pressure', scene: 'pressure', name: 'Mean arterial pressure', topic: 'blood-pressure-flow', core: ['gradients'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 3), dbp = pickR(r, 50, 110, 1), pp = pickR(r, 20, 90, 1), sbp = dbp + pp;
        if(sbp > 200){ sbp = 200; pp = sbp - dbp; }
        var map = dbp + pp / 3, where = v3(r, ['in the clinic', 'at a health fair', 'on an arm cuff', 'before surgery', 'after a run', 'at a checkup']);
        if(v === 0) return { v: v, text: 'A blood pressure ' + where + ' reads ' + sbp + '/' + dbp + ' mm Hg. Estimate the mean arterial pressure.', vals: { SBP: sbp, DBP: dbp }, mask: { MAP: 1 },
          ans: map, dp: 0, unit: 'mm Hg', alt: [['mmhg', 1]], tolAbs: 1,
          hints: ['MAP ≈ diastolic + ⅓ × pulse pressure.', 'Pulse pressure = ' + sbp + ' − ' + dbp + ' = ' + pp + ' mm Hg; add a third of it to ' + dbp + '.'],
          steps: ['Pulse pressure = ' + sbp + ' − ' + dbp + ' = ' + pp + ' mm Hg', '⅓ × ' + pp + ' = ' + fmt(pp / 3, 1), 'MAP ≈ ' + dbp + ' + ' + fmt(pp / 3, 1) + ' = <b>' + fmt(map, 0) + ' mm Hg</b>'] };
        if(v === 1) return { v: v, text: 'A blood pressure ' + where + ' reads ' + sbp + '/' + dbp + ' mm Hg. What is the pulse pressure?', vals: { SBP: sbp, DBP: dbp }, mask: { PP: 1 },
          ans: pp, dp: 0, unit: 'mm Hg', alt: [['mmhg', 1]],
          hints: ['Pulse pressure = systolic − diastolic.'], steps: ['PP = ' + sbp + ' − ' + dbp + ' = <b>' + pp + ' mm Hg</b>'] };
        var pp3 = Math.max(21, Math.round(pp / 3) * 3), sb = Math.min(200, dbp + pp3); pp3 = sb - dbp; pp3 -= pp3 % 3; sb = dbp + pp3;
        var mp = dbp + pp3 / 3;
        return { v: 2, text: 'A patient\u2019s mean arterial pressure is ' + mp + ' mm Hg and the diastolic pressure is ' + dbp + ' mm Hg. Using MAP ≈ diastolic + ⅓ × pulse pressure, what is the systolic pressure?', vals: { SBP: sb, DBP: dbp, MAPG: mp }, mask: { SBP: 1 },
          ans: sb, dp: 0, unit: 'mm Hg', alt: [['mmhg', 1]],
          hints: ['MAP − diastolic is one third of the pulse pressure.', mp + ' − ' + dbp + ' = ' + (mp - dbp) + ', so the pulse pressure is 3 × ' + (mp - dbp) + '.'],
          steps: ['⅓ × PP = ' + mp + ' − ' + dbp + ' = ' + (mp - dbp) + ' mm Hg', 'PP = 3 × ' + (mp - dbp) + ' = ' + pp3 + ' mm Hg', 'Systolic = ' + dbp + ' + ' + pp3 + ' = <b>' + sb + ' mm Hg</b>'] };
      } },
    { id: 'ventilation', scene: 'breath', name: 'Minute and alveolar ventilation', topic: 'lung-volumes', core: ['gradients'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 3), tv, rr, fit = [];
        for(var tr = 0; tr < 50 && !fit.length; tr++){ tv = pickR(r, 250, 900, 10); rr = pickR(r, 8, 30, 1); fit = whoFits(BREATHERS, tv, rr); }
        var vd = v === 1 ? pickR(r, 120, 180, 10) : 150, ve = tv * rr, va = (tv - vd) * rr, who = v3(r, fit).t;
        if(v === 0) return { v: v, text: who + ' breathes ' + rr + ' times a minute with a tidal volume of ' + tv + ' mL. What is the minute ventilation?', vals: { TV: tv, RR: rr }, mask: { VE: 1 },
          ans: ve / 1000, dp: 2, unit: 'L/min', alt: L_.mlmin,
          hints: ['Minute ventilation = tidal volume × breathing rate.'], steps: ['VE = ' + tv + ' mL × ' + rr + ' breaths/min = ' + comma(ve) + ' mL/min', '= <b>' + fmt(ve / 1000, 2) + ' L/min</b>'] };
        if(v === 1) return { v: v, text: who + ' breathes ' + rr + ' times a minute with a tidal volume of ' + tv + ' mL. The anatomical dead space is ' + vd + ' mL. What is the alveolar ventilation?', vals: { TV: tv, RR: rr, VD: vd }, mask: { VA: 1 },
          ans: va / 1000, dp: 2, unit: 'L/min', alt: L_.mlmin,
          hints: ['Only the part of each breath beyond the dead space reaches the alveoli: (tidal volume − dead space) × rate.', 'Each breath brings ' + tv + ' − ' + vd + ' = ' + (tv - vd) + ' mL of fresh air to the alveoli.'],
          steps: ['Fresh air per breath = ' + tv + ' − ' + vd + ' = ' + (tv - vd) + ' mL', (tv - vd) + ' mL × ' + rr + ' = ' + comma(va) + ' mL/min', '= <b>' + fmt(va / 1000, 2) + ' L/min</b>'] };
        return { v: v, text: who + ' moves ' + comma(ve) + ' mL of air each minute at ' + rr + ' breaths per minute. What is the tidal volume?', vals: { TV: tv, RR: rr }, mask: { TV: 1 },
          ans: tv, dp: 0, unit: 'mL', alt: [['ml per breath', 1], ['ml/breath', 1], ['l', 0.001]],
          hints: ['Tidal volume = minute ventilation ÷ rate.'], steps: ['TV = ' + comma(ve) + ' mL/min ÷ ' + rr + ' breaths/min', '= <b>' + tv + ' mL</b>'] };
      } },
    { id: 'renal-clearance', scene: 'kidney', name: 'Renal clearance', topic: 'renal-function-urine', core: ['mass-balance'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 2), u = pickR(r, 40, 250, 1), p = pickR(r, 0.6, 3, 0.1), V;
        if(v === 0){ V = pickR(r, 0.5, 3, 0.1); for(var tr = 0; tr < 200 && (u * V / p > CL_HI || u * V / p < CL_LO); tr++){ u = pickR(r, 40, 250, 1); p = pickR(r, 0.6, 3, 0.1); V = pickR(r, 0.5, 3, 0.1); } var c = u * V / p;
          return { v: v, text: 'A urine sample has ' + u + ' mg/dL of creatinine, urine flow is ' + fmt(V, 1) + ' mL/min, and plasma creatinine is ' + fmt(p, 1) + ' mg/dL. What is the creatinine clearance?', vals: { U: u, V: V, P: p }, mask: { C: 1 },
            ans: c, dp: 0, unit: 'mL/min', alt: [['ml per minute', 1]],
            hints: ['Clearance = (urine concentration × urine flow) ÷ plasma concentration.', 'U and P are both in mg/dL, so their units cancel: ' + u + ' × ' + fmt(V, 1) + ' ÷ ' + fmt(p, 1) + '.'],
            steps: ['U × V = ' + u + ' × ' + fmt(V, 1) + ' = ' + fmt(u * V, 1), '÷ P: ' + fmt(u * V, 1) + ' ÷ ' + fmt(p, 1) + ' = <b>' + fmt(c, 0) + ' mL/min</b>', 'The creatinine in one minute of urine came from ' + fmt(c, 0) + ' mL of plasma.'] }; }
        var vol = pickR(r, 720, 2880, 24); V = vol / 1440; for(var tr2 = 0; tr2 < 200 && (u * V / p > CL_HI || u * V / p < CL_LO); tr2++){ vol = pickR(r, 720, 2880, 24); V = vol / 1440;  u = pickR(r, 40, 250, 1); p = pickR(r, 0.6, 3, 0.1); } var c2 = u * V / p;
        return { v: v, text: 'A 24 hour urine collection holds ' + comma(vol) + ' mL. Urine creatinine is ' + u + ' mg/dL and plasma creatinine is ' + fmt(p, 1) + ' mg/dL. What is the creatinine clearance? (24 hours = 1,440 minutes.)', vals: { U: u, V: V, P: p }, mask: { C: 1 },
          ans: c2, dp: 0, unit: 'mL/min', alt: [['ml per minute', 1]],
          hints: ['First find the urine flow in mL/min: ' + comma(vol) + ' mL ÷ 1,440 min.', 'Then clearance = U × V ÷ P.'],
          steps: ['V = ' + comma(vol) + ' mL ÷ 1,440 min = ' + fmt(V, 2) + ' mL/min', 'U × V = ' + u + ' × ' + fmt(V, 2) + ' = ' + fmt(u * V, 1), '÷ P: ' + fmt(u * V, 1) + ' ÷ ' + fmt(p, 1) + ' = <b>' + fmt(c2, 0) + ' mL/min</b>'] };
      } },
    { id: 'bmi-blood-volume', scene: 'body', name: 'BMI and blood volume', topic: 'energy-balance-thermoregulation', core: ['structure-function'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 3), kg = pickR(r, 45, 140, 1), cm = pickR(r, 150, 200, 1);
        // a BMI the dial can show, 15 to 45 (review fix, 2026-12-23)
        for(var tr = 0; tr < 50 && (kg / (cm * cm / 1e4) < 15 || kg / (cm * cm / 1e4) > 45); tr++){ kg = pickR(r, 45, 140, 1); cm = pickR(r, 150, 200, 1); }
        var m = cm / 100, bmi = kg / (m * m);
        if(v === 0) return { v: v, text: 'A person is ' + cm + ' cm tall and weighs ' + kg + ' kg. What is the BMI?', vals: { H: cm, KG: kg }, mask: { BMI: 1 }, topic: 'energy-balance-thermoregulation',
          ans: bmi, dp: 1, unit: 'kg/m²', alt: [['kg/m2', 1], ['kg/m^2', 1]],
          hints: ['BMI = weight in kg ÷ (height in meters)².', cm + ' cm = ' + fmt(m, 2) + ' m; square it, then divide ' + kg + ' by it.'],
          steps: [cm + ' cm = ' + fmt(m, 2) + ' m', fmt(m, 2) + '² = ' + fmt(m * m, 4), kg + ' ÷ ' + fmt(m * m, 4) + ' = <b>' + fmt(bmi, 1) + ' kg/m²</b>'] };
        if(v === 1){ kg = pickR(r, 45, 140, 0.5); for(var tr1 = 0; tr1 < 50 && (kg / (cm * cm / 1e4) < 15 || kg / (cm * cm / 1e4) > 45); tr1++) cm = pickR(r, 150, 200, 1); var bv = kg * 70 / 1000, who = v3(r, ['adult', 'blood donor', 'patient', 'man', 'woman']);
          return { v: v, text: 'Blood is about 70 mL per kilogram of body weight. Estimate the blood volume of a ' + fmt(kg, 1) + ' kg ' + who + '.', vals: { H: cm, KG: kg }, mask: { BV: 1 }, topic: 'blood-composition',
            ans: bv, dp: 2, unit: 'L', alt: [['ml', 1000], ['liters', 1], ['litres', 1]],
            hints: ['Multiply the weight by 70 mL/kg, then convert to liters.'], steps: [fmt(kg, 1) + ' kg × 70 mL/kg = ' + fmt(kg * 70, 0) + ' mL', '= <b>' + fmt(bv, 2) + ' L</b>'] }; }
        var target = v3(r, [18.5, 25, 30]), w = target * m * m;
        return { v: v, text: 'A person is ' + cm + ' cm tall. What weight gives a BMI of ' + target + '?', vals: { H: cm, KG: Math.round(w) }, mask: { KG: 1, BMI: 0 }, topic: 'energy-balance-thermoregulation',
          ans: w, dp: 0, unit: 'kg', alt: [['kilograms', 1]], tolAbs: 1,
          hints: ['Weight = BMI × (height in meters)².'], steps: [cm + ' cm = ' + fmt(m, 2) + ' m; ' + fmt(m, 2) + '² = ' + fmt(m * m, 4), target + ' × ' + fmt(m * m, 4) + ' = <b>' + fmt(w, 0) + ' kg</b>'] };
      } },
    { id: 'plasma-osmolality', scene: 'solutes', name: 'Plasma osmolality', topic: 'electrolyte-balance', core: ['gradients'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 3), na = pickR(r, 122, 158, 1), gl = pickR(r, 4, 50, 1) * 18, bun = pickR(r, 1, 20, 1) * 2.8;
        bun = Math.round(bun * 10) / 10;
        if(v === 0){ var osm = 2 * na + gl / 18 + bun / 2.8;
          return { v: v, text: 'A blood test shows sodium ' + na + ' mmol/L, glucose ' + gl + ' mg/dL and urea nitrogen ' + fmt(bun, 1) + ' mg/dL. Estimate the plasma osmolality.', vals: { NA: na, GL: gl, BUN: bun }, mask: { OSM: 1 },
            ans: osm, dp: 0, unit: 'mOsm/kg', alt: [['mosm/kg', 1], ['mosm/l', 1], ['mosm', 1]], tolAbs: 1,
            hints: ['Posm ≈ 2 × Na + glucose ÷ 18 + urea nitrogen ÷ 2.8.', '2 × ' + na + ' = ' + 2 * na + '; ' + gl + ' ÷ 18 = ' + fmt(gl / 18, 1) + '; ' + fmt(bun, 1) + ' ÷ 2.8 = ' + fmt(bun / 2.8, 1) + '.'],
            steps: ['2 × Na = 2 × ' + na + ' = ' + 2 * na, 'Glucose ÷ 18 = ' + gl + ' ÷ 18 = ' + fmt(gl / 18, 1), 'Urea nitrogen ÷ 2.8 = ' + fmt(bun, 1) + ' ÷ 2.8 = ' + fmt(bun / 2.8, 1), 'Sum = <b>' + fmt(osm, 0) + ' mOsm/kg</b>'] }; }
        if(v === 1){ gl = pickR(r, 60, 900, 1); var mm = gl / 18;
          return { v: v, text: 'A glucose meter reads ' + gl + ' mg/dL. What is that in mmol/L? (1 mmol/L of glucose = 18 mg/dL.)', vals: { NA: 140, GL: gl, BUN: 14 }, mask: { GLM: 1 },
            ans: mm, dp: 1, unit: 'mmol/L', alt: [['mmol', 1]],
            hints: ['Divide mg/dL by 18 to get mmol/L.'], steps: [gl + ' mg/dL ÷ 18 = <b>' + fmt(mm, 1) + ' mmol/L</b>'] }; }
        var mm2 = pickR(r, 2.5, 25, 0.1), mg = mm2 * 18;
        return { v: v, text: 'A meter abroad shows blood glucose as ' + fmt(mm2, 1) + ' mmol/L. What is that in mg/dL?', vals: { NA: 140, GL: Math.round(mg), BUN: 14 }, mask: { GL: 1 },
          ans: mg, dp: 0, unit: 'mg/dL', alt: [['mg/dl', 1], ['mg', 1]], tolAbs: 1,
          hints: ['Multiply mmol/L by 18 to get mg/dL.'], steps: [fmt(mm2, 1) + ' mmol/L × 18 = <b>' + fmt(mg, 0) + ' mg/dL</b>'] };
      } },
    { id: 'unit-conversions', scene: 'units', name: 'Lab units: mg/dL, mmol/L, mEq/L', topic: 'electrolyte-balance', core: ['mass-balance'], level: 'apply',
      gen: function(r){
        var v = Math.floor(r() * 3), si = r() < 0.65 ? 0 : 1, sub = UNIT_SUBS()[si], lab = v3(r, ['A blood test shows', 'A lab report lists', 'A routine panel shows', 'A hospital lab reports', 'A clinic lab measures', 'A patient\u2019s chart lists']);
        var name = sub.name.toLowerCase(), mm, mg;
        if(v === 2){ mm = si === 0 ? pickR(r, 1.5, 3.5, 0.01) : pickR(r, 0.45, 1.6, 0.01); mg = mm * sub.mass / 10; }
        else { mg = si === 0 ? pickR(r, 6, 14, 0.1) : pickR(r, 1, 4, 0.1); mm = mg * 10 / sub.mass; }
        var vals = { S: si, X: unitX(sub, mg), MG: mg }, m = fmt(sub.mass, sub.mass % 1 ? 1 : 0), what = (si === 0 ? 'total calcium' : 'magnesium');
        var mass = sub.name + '\u2019s atomic mass is ' + m;
        if(v === 0) return { v: v, text: lab + ' a ' + what + ' of ' + fmt(mg, 1) + ' mg/dL. ' + mass + '. What is that in mmol/L?', vals: vals, mask: { MM: 1 },
          ans: mm, dp: 2, unit: 'mmol/L', alt: [['mmol', 1], ['mm', 1]], tolAbs: 0.01,
          hints: ['mg/dL × 10 = mg/L (a liter is 10 dL); then ÷ the mass of one millimole (' + m + ' mg).', fmt(mg, 1) + ' × 10 = ' + fmt(mg * 10, 0) + ' mg/L; divide by ' + m + '.'],
          steps: [fmt(mg, 1) + ' mg/dL × 10 = ' + fmt(mg * 10, 0) + ' mg/L', fmt(mg * 10, 0) + ' mg/L ÷ ' + m + ' mg per mmol = <b>' + fmt(mm, 2) + ' mmol/L</b>'] };
        if(v === 1) return { v: v, text: lab + ' a ' + what + ' of ' + fmt(mg, 1) + ' mg/dL. ' + mass + ' and each ion carries two charges (' + sub.sym + '). What is that in mEq/L?', vals: vals, mask: { EQ: 1 },
          ans: mm * 2, dp: 2, unit: 'mEq/L', alt: [['meq', 1]], tolAbs: 0.02,
          hints: ['First mmol/L: mg/dL × 10 ÷ ' + m + '. Then × 2, because each ion carries two charges.', fmt(mg, 1) + ' × 10 ÷ ' + m + ' = ' + fmt(mm, 2) + ' mmol/L.'],
          steps: [fmt(mg, 1) + ' mg/dL × 10 = ' + fmt(mg * 10, 0) + ' mg/L', fmt(mg * 10, 0) + ' ÷ ' + m + ' = ' + fmt(mm, 2) + ' mmol/L', fmt(mm, 2) + ' mmol/L × 2 charges = <b>' + fmt(mm * 2, 2) + ' mEq/L</b>'] };
        return { v: v, text: 'A lab abroad reports ' + what + ' as ' + fmt(mm, 2) + ' mmol/L. ' + mass + '. What is that in mg/dL?', vals: vals, mask: { MG: 1, X: 1 },
          ans: mg, dp: 1, unit: 'mg/dL', alt: [['mg', 1]], tolAbs: 0.1,
          hints: ['Go the other way: mmol/L × ' + m + ' = mg/L, then ÷ 10 for mg/dL.', fmt(mm, 2) + ' × ' + m + ' = ' + fmt(mm * sub.mass, 1) + ' mg/L.'],
          steps: [fmt(mm, 2) + ' mmol/L × ' + m + ' mg per mmol = ' + fmt(mm * sub.mass, 1) + ' mg/L', fmt(mm * sub.mass, 1) + ' mg/L ÷ 10 = <b>' + fmt(mg, 1) + ' mg/dL</b>'] };
      } }
  ];
  function kindOf(id){ return KINDS.filter(function(k){ return k.id === id; })[0] || null; }
  function gen(kind, seed){ var k = typeof kind === 'string' ? kindOf(kind) : kind, p = k.gen(rng(seed)); p.kind = k.id; p.seed = seed; return p; }
  /* Grading is forgiving: commas, spaces and a unit are all fine; a unit the course also uses for this quantity is
     converted (5,040 mL/min for 5.04 L/min). Right within one unit in the last place shown, or 1.5%, whichever is
     larger (so a student who rounds one step early is not marked wrong). */
  function parse(text){
    var s = String(text || '').trim().toLowerCase().replace(/\u2212/g, '-').replace(/,(?=\d{3}(\D|$))/g, '').replace(/,/g, '.');
    var m = s.match(/^[^\d.\-]*(-?\d*\.?\d+(?:e-?\d+)?)\s*(.*)$/);
    if(!m) return null;
    return { v: parseFloat(m[1]), unit: m[2].replace(/\s+/g, ' ').replace(/\.$/, '').trim() };
  }
  function normUnit(u){ return String(u || '').toLowerCase().replace(/\s+/g, '').replace(/²/g, '2').replace(/\u00b2/g, '2').replace(/per/g, '/').replace(/minute/g, 'min').replace(/litres?|liters?/g, 'l'); }
  function grade(p, text){
    var a = parse(text);
    if(!a || !isFinite(a.v)) return { ok: false, empty: true };
    var x = a.v, u = normUnit(a.unit);
    if(u && u !== normUnit(p.unit)){ (p.alt || []).forEach(function(al){ if(normUnit(al[0]) === u) x = a.v / al[1]; }); }
    var tol = Math.max(p.tolAbs || Math.pow(10, -p.dp), Math.abs(p.ans) * 0.015);
    return { ok: Math.abs(x - p.ans) <= tol + 1e-9, value: x };
  }

  /* No repeats: a new problem draws fresh seeds, up to 25, until its text is not among the last 30 shown for that kind
     (kept for the visit and in sessionStorage). A seed always makes the same problem. */
  function recentOf(key){
    var sk = 'levl_recent_anp-calc-' + key, list = [];
    try{ list = JSON.parse(sessionStorage.getItem(sk) || '[]') || []; }catch(e){}
    return { has: function(t){ return list.indexOf(t) > -1; }, add: function(t){ list = list.filter(function(x){ return x !== t; }); list.push(t); if(list.length > 30) list = list.slice(-30); try{ sessionStorage.setItem(sk, JSON.stringify(list)); }catch(e){} } };
  }
  function freshSeed(){ return 10000 + Math.floor(Math.random() * 89999); }
  function unseen(kind){ var rec = recentOf(kind.id), s = freshSeed(); for(var i = 0; i < 25; i++){ var p = gen(kind, s); if(!rec.has(p.text)) return s; s = freshSeed(); } return s; }

  /* The Test yourself parts and the old tool inside them. Every quiz node carries data-cx-part ('gen' | 'old'); the
     old tool's own two modes become a small inner switch ("Work it out" | "Practice") over its parts. */
  function Parts(real){
    var P = { cur: 'gen', oldSub: 'calc', by: { gen: { cap: '', pills: [], done: false, task: null }, old: { capBy: {}, pillBy: {}, done: false } } };
    var seg = null, segO = null;
    function hideOldPick(){ if(real._pick && real._pick.el){ var off = P.cur !== 'old' || (real.kit2 && real.kit2.mode() !== 'quiz'); real._pick.el.classList.toggle('cx-off', off); } }
    P.paint = function(){
      real.root.querySelectorAll('[data-cx-part]').forEach(function(el){
        var off = el.getAttribute('data-cx-part') !== P.cur || (el.hasAttribute('data-cx-om') && el.getAttribute('data-cx-om') !== P.oldSub);
        el.classList.toggle('cx-off', off);
      });
      offWhy();
      if(seg) seg.querySelectorAll('button').forEach(function(b){ var on = b.getAttribute('data-v') === P.oldSub; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      var g = P.by[P.cur];
      if(P.cur === 'gen'){ real.caption(g.cap, 'quiz'); real.pills(g.pills, 'left', 'quiz'); real.task(g.task, 'quiz'); real.done(g.done || false, 'quiz'); }
      else { real.caption(g.capBy[P.oldSub] != null ? g.capBy[P.oldSub] : (g.capBy['*'] || ''), 'quiz'); real.pills(g.pillBy[P.oldSub] || [], 'left', 'quiz'); real.task(null, 'quiz'); real.done(false, 'quiz'); }
      hideOldPick();
    };
    P.show = function(part){ P.cur = part; P.paint(); setTimeout(hideOldPick, 0); };
    /* Review fix (2026-12-23): the studio shows the Explanation button while any child of its why panel is neither
       hidden nor ls-off and has text. The old tool's why nodes (its intro, usual values, picture caption) are only
       cx-off while the generated part shows, so they also get ls-off then: no button opens an empty sheet. The studio
       sets ls-off itself by mode (data-ls-only), so this runs again whenever a class in the panel changes. */
    var whyP = real.root.querySelector('.ls-why-panel');
    function offWhy(){
      if(!whyP) return;
      [].forEach.call(whyP.children, function(el){
        if(el.getAttribute('data-cx-part') !== 'old') return;
        var only = el.getAttribute('data-ls-only'), modeOff = !!only && real.mode && only.split(/\s+/).indexOf(real.mode()) < 0;
        var want = el.classList.contains('cx-off') || modeOff;
        if(el.classList.contains('ls-off') !== want) el.classList.toggle('ls-off', want);
      });
    }
    if(whyP && window.MutationObserver) new MutationObserver(offWhy).observe(whyP, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    P.offWhy = offWhy;
    // the stand in for the studio the old tool talks to
    var f = { root: real.root, stage: real.stage, dock: real.dock };
    function tag(els, om){ [].concat(els && els.nodeType ? [els] : [].slice.call(els || [])).forEach(function(el){ if(!el) return; el.setAttribute('data-cx-part', 'old'); if(om) el.setAttribute('data-cx-om', om); else el.removeAttribute('data-cx-om'); }); }
    f.suspend = function(x){ return real.suspend(x); };
    f.close = function(){ return real.close && real.close(); };
    f.put = function(region, els, o){ tag(els, o && o.mode); real.put(region, els, { mode: 'quiz', first: !!(o && o.first) }); P.paint(); return f; };
    f.add = function(region, els, o){ tag(els, o && o.mode); real.add(region, els, { mode: 'quiz' }); P.paint(); return f; };
    f.reset = function(){ real.reset(); P.by.old.done = false; P.paint(); setTimeout(hideOldPick, 5); return f; };
    f.modes = function(m){
      segO = m; P.oldSub = m.value || m.items[0].value;
      seg = document.createElement('div'); seg.className = 'cx-sub kt-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'How to use this calculator');
      var LBL = { calc: 'Work it out', practice: 'Practice' };
      seg.innerHTML = m.items.map(function(it){ return '<button type="button" data-v="' + esc(it.value) + '" aria-pressed="false">' + esc(LBL[it.value] || it.label) + '</button>'; }).join('');
      seg.addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if(!b) return; var v = b.getAttribute('data-v'); if(v === P.oldSub) return; P.oldSub = v; P.paint(); if(segO.onChange) segO.onChange(v); });
      seg.setAttribute('data-cx-part', 'old');
      real.add('dock', seg, { mode: 'quiz' });
      real.dock.insertBefore(seg, real.dock.firstChild);
      P.paint();
      return f;
    };
    f.mode = function(v){ if(v == null) return P.oldSub; P.oldSub = v; P.paint(); return f; };
    f.modeBar = function(on){ if(seg) seg.hidden = !on; return f; };
    f.hint = function(){ return null; };
    f.caption = function(html, m){ P.by.old.capBy[m || '*'] = html || ''; if(P.cur === 'old') P.paint(); return f; };
    f.pills = function(items, side, m){ P.by.old.pillBy[m || P.oldSub] = items || []; if(P.cur === 'old') P.paint(); return f; };
    f.mirror = function(el, m, fb){ if(!el) return f; function up(){ f.caption(el.innerHTML.trim() || fb || '', m); } if(window.MutationObserver) new MutationObserver(up).observe(el, { childList: true, characterData: true, subtree: true }); up(); return f; };
    P.sub = f;
    return P;
  }

  function buildQuiz(K, real, P, o){
    var kind = KINDS[0], p = null, tries = 0, recorded = false, n = 0;
    var qstage = document.createElement('div'); qstage.className = 'cx cx-q'; qstage.setAttribute('data-cx-part', 'gen');
    var view = makeView(K, { knobs: false, chrome: 360 });
    qstage.appendChild(view.el);
    var lines = document.createElement('div'); lines.className = 'cx-lines'; lines.appendChild(view.cause); qstage.appendChild(lines);
    real.add('stage', qstage, { mode: 'quiz' });
    var box = document.createElement('div'); box.className = 'cx-qbox'; box.setAttribute('data-cx-part', 'gen');
    box.innerHTML = '<p class="cx-qtext"></p><label class="cx-ans"><span class="cx-ans-l">Your answer</span><span class="cx-ans-row"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="cx-in"><span class="cx-unit"></span></span></label>' +
      '<p class="cx-fb" role="status"></p><div class="cx-hint"></div><div class="cx-acts ls-act"><button type="button" class="ls-btn ls-pri cx-check">Check</button></div>';
    real.add('dock', box, { mode: 'quiz' });
    var why = document.createElement('div'); why.className = 'ls-sec cx-why'; why.setAttribute('data-cx-part', 'gen');
    real.add('why', why, { mode: 'quiz' });
    var inp = box.querySelector('.cx-in'), fb = box.querySelector('.cx-fb'), chk = box.querySelector('.cx-check');
    var hints = real.hints({ hints: function(){ return p ? p.hints : []; }, gate: 1, answer: { label: 'Show the answer', onShow: function(){ finish(false, true); return ''; } } });
    box.querySelector('.cx-hint').appendChild(hints.card); box.querySelector('.cx-hint').appendChild(hints.row);
    var pick = real.picker({ label: 'What to practice', groups: [
      { label: 'Practice problems', items: KINDS.map(function(k){ return { value: k.id, label: k.name }; }) },
      { label: 'Every calculator', items: [{ value: 'all', label: 'All 89 calculators' }] }], value: kind.id,
      onChange: function(v){ o.go(v); } }, 'quiz');
    pick.el.setAttribute('data-cx-pick', '');
    function sceneOf(k){ return SCENES.filter(function(s){ return s.id === k.scene; })[0]; }
    function newProblem(seed){
      p = gen(kind, seed || unseen(kind)); tries = 0; recorded = false; n++;
      recentOf(kind.id).add(p.text);
      view.scene(kind.scene);
      // the picture starts from the screen's usual values, then takes the problem's (the unknown stays "?")
      view.set(p.vals, p.mask, true);
      box.querySelector('.cx-qtext').innerHTML = esc(p.text);
      box.querySelector('.cx-unit').textContent = p.unit;
      inp.value = ''; inp.disabled = false; chk.disabled = false; fb.textContent = ''; fb.className = 'cx-fb';
      hints.reset();
      why.innerHTML = '';
      var G = P.by.gen;
      G.task = { kicker: 'Problem ' + n, title: esc(kind.name), todo: 'Work it out from the numbers in the problem, then type your answer.' };
      G.cap = ''; G.pills = []; G.done = false;
      P.paint();
      if(o.onUrl) o.onUrl('#x-' + kind.id);
    }
    function solutionHtml(){
      return '<h3 class="ls-h">Worked solution</h3><ol class="cx-steps">' + p.steps.map(function(s){ return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<p class="ls-sub">Answer: <b>' + fmt(p.ans, p.dp) + ' ' + esc(p.unit) + '</b>. The picture now shows it.</p>';
    }
    function record(ok){
      if(recorded) return; recorded = true;
      if(window.AnpCore) window.AnpCore.toolResult('calculators', [{ id: 'calculators:x-' + kind.id + ':drill', correct: ok, topic: p.topic !== undefined ? p.topic : kind.topic, core: kind.core, level: kind.level, diff: 2, group: 'x-' + kind.id }]);
    }
    function reveal(){ var m = {}; view.set(p.vals, m); }
    function finish(ok, shown){
      record(ok && !shown);
      inp.disabled = true; chk.disabled = true;
      reveal();
      why.innerHTML = solutionHtml();
      var tp = topicOf(p.topic !== undefined ? p.topic : kind.topic), B = o.base || '../', links = [
        { label: 'Try this one again', onClick: function(){ newProblem(p.seed); } },
        { label: 'Full explanation', open: 'why' }];
      if(tp) links.push({ label: 'Read the lesson: ' + tp.title, href: B + 'lessons/' + tp.id + '.html' });
      var G = P.by.gen, ans = fmt(p.ans, p.dp) + ' ' + p.unit;
      G.pills = [{ html: ok && !shown ? 'Correct' : shown ? 'Answer shown' : 'Not quite', tone: ok && !shown ? 'good' : 'bad' }];
      G.done = { kicker: ok && !shown ? (tries > 1 ? 'Right on the second try' : 'Correct') : 'The answer', title: esc(ans), tone: ok && !shown ? 'good' : 'bad',
        text: (ok && !shown ? '' : (G.lastTyped ? 'You wrote ' + esc(G.lastTyped) + '. ' : '')) + 'The picture now shows it, and every step is under Full explanation.',
        next: { label: 'Next problem', onClick: function(){ newProblem(); } }, links: links };
      P.paint();
    }
    function check(){
      if(!p || inp.disabled) return;
      var g = grade(p, inp.value);
      if(g.empty){ fb.textContent = 'Type a number first (a unit is optional).'; fb.className = 'cx-fb is-warn'; return; }
      tries++; P.by.gen.lastTyped = inp.value.trim();
      if(g.ok){ finish(true); return; }
      record(false);
      if(tries >= 2){ finish(false); return; }
      hints.attempt();
      fb.innerHTML = '<b>Not yet.</b> ' + esc(p.hints[0]) + ' Try again, or press Show the answer.';
      fb.className = 'cx-fb is-bad';
      P.by.gen.pills = [{ html: 'Not yet', tone: 'warn' }]; P.paint();
      inp.focus(); inp.select();
    }
    chk.addEventListener('click', check);
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); check(); } });
    return {
      kind: function(id, seed){ var k = kindOf(id); if(!k) return; kind = k; pick.value(k.id); newProblem(seed); },
      current: function(){ return kind.id; }, view: view, pick: pick,
      recount: function(){ n = 0; if(P.by.gen.task) P.by.gen.task.kicker = 'Problem 1'; },
      problem: function(){ return p; },
      shown: function(on){ view.shown(on); },
      pickAll: function(){ pick.value('all'); }
    };
  }

  /* ================================================================== start and routing */
  function start(real){
    var K = window.LevlKit2; if(!K || !real) return null;
    var P = Parts(real), hash = (location.hash || '').replace(/^#/, ''), EX = null, Q = null, KIT = null, old = null, part = 'gen', ready = false;
    var base = window.ANP_BASE || '../';
    function setUrl(h){ try{ history.replaceState(null, '', location.pathname + location.search + h); }catch(e){} }
    EX = buildExplore(K, { base: base, studio: real, onQuiz: function(sid){ var k = KINDS.filter(function(x){ return x.scene === sid; })[0]; go(k ? k.id : KINDS[0].id); KIT.go('quiz'); } });
    KIT = window.AnpToolKit.kit2(real, { stage: EX.stage, ref: EX.ref, onShow: function(m, user){
      EX.shown(m === 'explore');
      if(Q) Q.shown(m === 'quiz' && part === 'gen');
      P.paint();
      if(!user) return;
      if(m === 'quiz'){ var k = KINDS.filter(function(x){ return x.scene === EX.tab(); })[0]; if(part === 'gen') go(k ? k.id : Q.current()); else setUrl('#' + (old && old.current() ? old.current().id : '')); }
      else setUrl('#explore/' + EX.tab());
    } });
    Q = buildQuiz(K, real, P, { base: base, go: function(v){ go(v); }, onUrl: function(h){ if(KIT.mode() === 'quiz') setUrl(h); } });
    function go(v, seed){
      if(v === 'all'){ part = 'old'; P.show('old'); Q.shown(false); Q.pickAll(); if(old && old.current()) setUrl('#' + old.current().id); return; }
      part = 'gen'; P.show('gen'); Q.kind(v, seed); Q.shown(KIT.mode() === 'quiz');
    }
    function route(h){
      var m = h.split('/');
      if(m[0] === 'explore'){ if(SCENES.some(function(s){ return s.id === m[1]; })) EX.tab(m[1]); KIT.go('explore'); setUrl('#explore/' + EX.tab()); return; }
      if(/^x-/.test(h) && kindOf(h.slice(2))){ var sd = +(new URLSearchParams(location.search).get('seed') || 0) || null; go(h.slice(2), sd); KIT.go('quiz'); return; }
      if(old && old.byId && old.byId(h)){ go('all'); old.select(h); KIT.go('quiz'); return; }
      KIT.go('explore'); setUrl('#explore/' + EX.tab());
    }
    window.addEventListener('hashchange', function(){ if(ready) route((location.hash || '').replace(/^#/, '')); });
    return {
      sub: P.sub,
      // the old tool has its data and has drawn its first calculator: route the link the page opened with
      ready: function(DATA, o2){
        old = o2; ready = true;
        if(!/^(explore|x-)/.test(hash) && !(old.byId && old.byId(hash))) hash = '';
        if(!Q.problem()) Q.kind(KINDS[0].id);
        Q.recount();   // the problem made before the first one shown does not count (review fix, 2026-12-23)
        route(hash);
      }
    };
  }

  window.AnpCalcExplore = { start: start, SCENES: SCENES, KINDS: KINDS, gen: gen, grade: grade, parse: parse, rng: rng };

})();
