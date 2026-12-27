/* Development trainer page, tools v2 (docs/tools-v2-appsych-development-brief.md; standard docs/tools-v2-standard.md).
   OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore is this tool's own stage
   on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill (record ids
   development:<context>:<step>, ?seed= and #quiz). The model is ApPsychMath.development
   (psychology/assets/tools/math/development.js); the content psychology/data/tools/development.json.

   Explore, four tabs, one idea each, the control on the picture:
     1 Thinking     one person on a road of years (drag the age): the task of the stage in front of them and their
                    answer drawn (a toy under a cloth; two glasses of juice; a balance worked as a hypothesis); past 20,
                    two bars from the sketch of the usual pattern: knowledge (crystallized) holds, speed (fluid) slips.
     2 Life stages  the same person in a scene for the age, with Erikson's stage and its question.
     3 Attachment   one playroom: the door (tap: the parent leaves, then returns), a stranger in a chair, and the
                    toddler drawn reacting for the chosen pattern (four chips on the picture). The reunion is named.
     4 Parenting    the kitchen at curfew: drag one dot on a notepad grid (warmth across, rules up); the parent's pose,
                    face and words change and the style is named.
   The person drawing (person(), lifeScene()) is shared with the drill figures below. Every person is invented. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath, P = window.ApPsychPlot;
  if(!T || !M || !M.development || M.development.stub) return;
  var D = M.development, esc = T.esc;
  var AGES = [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 25, 28, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];
  var LENSES = [{ v: 'life', label: 'Lifespan' }, { v: 'attach', label: 'Attachment' }, { v: 'parent', label: 'Parenting' }, { v: 'aging', label: 'Aging mind' }];
  var LANE_CLS = { think: 'dv-c1', self: 'dv-c2', bond: 'dv-c3', grow: 'dv-c4' };
  var TICKS = [0, 1, 2, 5, 7, 12, 18, 25, 40, 65, 90];
  function ageWords(a){ return D.ageWords(a); }
  /* The age axis: square-root spaced, so infancy and old age both get room. */
  function ax(a){ return Math.sqrt(Math.max(0, Math.min(90, a)) / 90); }
  var LANE_SUB = { think: 'Piaget, then adult IQ', self: 'Erikson', bond: 'Attachment, play, peers', grow: 'Puberty to adulthood' };

  /* Text width for label fitting (the svg uses the page font). */
  var MEAS = null;
  function textW(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 700) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.56; }
  }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }

  /* ---------------------------------------------------------- people
     person(o) -> svg: a flat illustrated figure standing (or sitting) on
     the floor at (x, y), o.h tall. Proportions follow age by head units (a
     toddler is about 4.5 heads tall, a 6-year-old about 5, an adult about
     7.5) so the figure looks its age. o: { x, y, h, age, pose, face, facing,
     look, shirt, pants, hair, skin, hairStyle, gray, glasses, build, prop }.
     Poses: stand, sit, write, baby (a sitting infant), reach, hold, point,
     phone, cross, cane, freeze, away. The props callback gets the hands. */
  var SKIN = ['#F2C9A5', '#D9A37A', '#B5774F', '#7D4E33'];
  var POSE = { // [elbow dx, dy, hand dx, dy] in arm lengths; dx toward the facing side
    stand: [[0.07, 0.5, 0.1, 0.98], [-0.07, 0.5, -0.1, 0.98]],
    reach: [[0.32, 0.24, 0.66, -0.06], [0.26, 0.3, 0.6, 0.02]],
    hold: [[0.06, 0.5, 0.42, 0.66], [0.02, 0.52, 0.36, 0.7]],
    point: [[0.42, 0.1, 0.94, 0.02], [-0.07, 0.5, -0.1, 0.98]],
    phone: [[0.06, 0.48, 0.32, 0.36], [0.02, 0.5, 0.28, 0.42]],
    cross: [[0.24, 0.46, -0.26, 0.4], [-0.2, 0.46, 0.26, 0.44]],
    cane: [[0.16, 0.46, 0.34, 0.82], [-0.07, 0.5, -0.1, 0.98]],
    write: [[0.22, 0.44, 0.66, 0.5], [0.16, 0.46, 0.58, 0.54]],
    sit: [[0.18, 0.46, 0.46, 0.64], [0.12, 0.48, 0.4, 0.68]],
    freeze: [[0.34, 0.36, 0.56, 0.66], [-0.3, 0.38, -0.52, 0.66]],
    away: [[-0.16, 0.48, -0.1, 0.96], [0.16, 0.48, 0.22, 0.92]],
    up: [[0.2, -0.32, 0.34, -0.86], [0.08, -0.34, 0.16, -0.9]],
    push: [[0.46, 0.18, 0.96, 0.08], [0.4, 0.22, 0.9, 0.16]],
    play: [[0.24, 0.42, 0.62, 0.78], [0.16, 0.46, 0.5, 0.84]],
    cry: [[0.3, 0.12, 0.2, -0.22], [0.24, 0.16, 0.14, -0.2]]
  };
  function n1(v){ return Math.round(v * 10) / 10; }
  function person(o){
    var a = o.age == null ? 30 : o.age, h = o.h, x = o.x, y = o.y, fc = o.facing || 1, pose = o.pose || 'stand';
    var real = window.LevlFx && window.LevlFx.art.cast({ x: x, y: y, h: h, age: a, pose: pose, face: o.face, facing: fc, look: o.look, floor: o.floor, gray: o.gray, who: o.who, long: o.hairStyle === 'long' || o.hairStyle === 'bun', si: Math.max(0, SKIN.indexOf(o.skin || SKIN[1])) });
    if(real) return '<g class="dv-person">' + real.svg + (o.prop ? o.prop(real.geo) : '') + '</g>';
    if(pose === 'baby') return baby(o);
    var heads = a < 3 ? 4.4 : a < 7 ? 5.1 : a < 12 ? 5.9 : a < 16 ? 6.8 : 7.4;
    var onFloor = !!o.floor, seated = pose === 'sit' || pose === 'write' || onFloor;
    var HH = h / heads, R = HH * 0.54, fem = o.build === 'f';
    var skin = o.skin || SKIN[1], shirt = o.shirt || 'var(--dv-shirt)', pants = o.pants || 'var(--dv-pants)';
    var hair = o.gray ? (a >= 75 ? '#E6E2DA' : '#B3ACA2') : (o.hair || '#3B2A20');
    var sw = (a < 7 ? 0.78 : a < 12 ? 0.9 : a < 16 ? 1.0 : fem ? 0.98 : 1.12) * HH, hw = (a < 12 ? 0.68 : fem ? 0.92 : 0.8) * HH;
    var legW = (a < 7 ? 0.6 : 0.5) * HH, armW = (a < 7 ? 0.42 : 0.36) * HH, L = h * (a < 7 ? 0.33 : 0.37);
    var legFrac = a < 3 ? 0.36 : a < 7 ? 0.42 : a < 12 ? 0.45 : 0.47;
    var stoop = a >= 75 ? HH * 0.28 * fc : 0, g = [];
    var top = y - h, crotch = y - h * legFrac, shY = top + HH * 1.18, tl = crotch - shY;
    var seatY = onFloor ? y - legW * 0.55 : y - h * 0.27;
    if(seated){ crotch = seatY; shY = seatY - tl; top = shY - HH * 1.18; }
    var hx = x + stoop, hcY = top + R + HH * 0.02, waist = shY + tl * 0.62;
    // far arm first (behind the body)
    var P = POSE[pose] || POSE.stand, shN = [hx + fc * sw * 0.84, shY + armW * 0.45], shF = [hx - fc * sw * 0.84, shY + armW * 0.45];
    function arm(sh, p){ return { s: sh, e: [sh[0] + fc * p[0] * L, sh[1] + p[1] * L], hand: [sh[0] + fc * p[2] * L, sh[1] + p[3] * L] }; }
    var far = arm(shF, P[1]), near = arm(shN, P[0]);
    g.push(limb(far, armW, shirt, skin, true));
    // legs
    if(onFloor){
      // sitting on the floor, legs out in front
      [-1, 1].forEach(function(s){
        var ox = s * hw * 0.3, kx = x + fc * h * 0.3 + ox * 0.3;
        g.push('<line x1="' + n1(x + ox) + '" y1="' + n1(crotch) + '" x2="' + n1(kx) + '" y2="' + n1(crotch) + '" stroke="' + pants + '" stroke-width="' + n1(legW) + '" stroke-linecap="round"' + (s < 0 ? ' class="dv-far"' : '') + '/>');
        g.push('<g transform="rotate(' + (-fc * 90) + ' ' + n1(kx) + ' ' + n1(crotch) + ')">' + shoe(kx, crotch + HH * 0.22, HH, fc) + '</g>');
      });
    } else if(seated){
      var thigh = h * 0.24, shinY = y - legW * 0.3;
      [-1, 1].forEach(function(s){
        var ox = s * hw * 0.32, kx = x + fc * thigh + ox * 0.4;
        g.push('<path d="M' + n1(x + ox) + ' ' + n1(crotch) + ' L' + n1(kx) + ' ' + n1(crotch) + ' L' + n1(kx + fc * HH * 0.05) + ' ' + n1(shinY) + '" fill="none" stroke="' + pants + '" stroke-width="' + n1(legW) + '" stroke-linecap="round" stroke-linejoin="round"' + (s < 0 ? ' class="dv-far"' : '') + '/>');
        g.push(shoe(kx + fc * HH * 0.05, y, HH, fc));
      });
    } else {
      [-1, 1].forEach(function(s){
        var x0 = x + s * hw * 0.48, x1 = x + s * hw * 0.52 + (pose === 'away' ? s * HH * 0.18 : 0);
        g.push('<line x1="' + n1(x0) + '" y1="' + n1(crotch - HH * 0.1) + '" x2="' + n1(x1) + '" y2="' + n1(y - HH * 0.2) + '" stroke="' + pants + '" stroke-width="' + n1(legW) + '" stroke-linecap="round"/>');
        g.push(shoe(x1, y, HH, fc));
      });
    }
    // hips (pants) and torso (shirt)
    g.push('<path class="dv-ol" d="M' + n1(x - hw) + ' ' + n1(waist) + ' L' + n1(x + hw) + ' ' + n1(waist) + ' L' + n1(x + hw * 0.98) + ' ' + n1(crotch) + ' L' + n1(x - hw * 0.98) + ' ' + n1(crotch) + ' Z" fill="' + pants + '"/>');
    var bw = Math.max(hw, sw * 0.82), rr = HH * 0.38;
    if(o.hairStyle === 'long') g.push('<path d="M' + n1(hx - R * 1.02) + ' ' + n1(hcY - R * 0.1) + ' Q' + n1(hx - R * 1.18) + ' ' + n1(hcY + R * 1.7) + ' ' + n1(hx - R * 0.5) + ' ' + n1(hcY + R * 2.05) + ' L' + n1(hx + R * 0.5) + ' ' + n1(hcY + R * 2.05) + ' Q' + n1(hx + R * 1.18) + ' ' + n1(hcY + R * 1.7) + ' ' + n1(hx + R * 1.02) + ' ' + n1(hcY - R * 0.1) + ' Z" fill="' + hair + '"/>');
    g.push('<path class="dv-ol" d="M' + n1(hx - sw + rr) + ' ' + n1(shY) + ' Q' + n1(hx - sw) + ' ' + n1(shY) + ' ' + n1(hx - sw) + ' ' + n1(shY + rr) + ' L' + n1(x - bw) + ' ' + n1(waist + HH * 0.12) + ' L' + n1(x + bw) + ' ' + n1(waist + HH * 0.12) + ' L' + n1(hx + sw) + ' ' + n1(shY + rr) + ' Q' + n1(hx + sw) + ' ' + n1(shY) + ' ' + n1(hx + sw - rr) + ' ' + n1(shY) + ' Z" fill="' + shirt + '"/>');
    // neck with a collar notch
    g.push('<path d="M' + n1(hx - R * 0.3) + ' ' + n1(hcY + R * 0.6) + ' L' + n1(hx - R * 0.3) + ' ' + n1(shY + HH * 0.02) + ' L' + n1(hx) + ' ' + n1(shY + HH * 0.22) + ' L' + n1(hx + R * 0.3) + ' ' + n1(shY + HH * 0.02) + ' L' + n1(hx + R * 0.3) + ' ' + n1(hcY + R * 0.6) + ' Z" fill="' + skin + '"/>');
    g.push(head(hx, hcY, R, a, skin, hair, o, fc));
    g.push(limb(near, armW, shirt, skin, false));
    if(o.prop) g.push(o.prop({ x: x, hx: hx, R: R, HH: HH, sw: sw, shY: shY, hipY: crotch, hand: near.hand, far: far.hand, fc: fc, h: h }));
    return '<g class="dv-person">' + g.join('') + '</g>';
  }
  function limb(A, w, shirt, skin, far){
    return '<path d="M' + n1(A.s[0]) + ' ' + n1(A.s[1]) + ' L' + n1(A.e[0]) + ' ' + n1(A.e[1]) + ' L' + n1(A.hand[0]) + ' ' + n1(A.hand[1]) + '" fill="none" stroke="' + shirt + '" stroke-width="' + n1(w) + '" stroke-linecap="round" stroke-linejoin="round"' + (far ? ' class="dv-far"' : '') + '/>' +
      '<circle cx="' + n1(A.hand[0]) + '" cy="' + n1(A.hand[1]) + '" r="' + n1(w * 0.62) + '" fill="' + skin + '"' + (far ? ' class="dv-far"' : '') + '/>';
  }
  function shoe(x, y, HH, fc){ return '<path class="dv-shoe" d="M' + n1(x - fc * HH * 0.22) + ' ' + n1(y) + ' L' + n1(x - fc * HH * 0.22) + ' ' + n1(y - HH * 0.22) + ' Q' + n1(x + fc * HH * 0.05) + ' ' + n1(y - HH * 0.3) + ' ' + n1(x + fc * HH * 0.4) + ' ' + n1(y - HH * 0.08) + ' L' + n1(x + fc * HH * 0.4) + ' ' + n1(y) + ' Z"/>'; }
  function head(cx, cy, R, a, skin, hair, o, fc){
    var g = [], face = o.face || 'smile', away = o.look === 'away', turn = away ? -fc : fc, ex = turn * R * 0.14;
    // ear, face
    g.push('<ellipse cx="' + n1(cx - turn * R * 0.9) + '" cy="' + n1(cy + R * 0.12) + '" rx="' + n1(R * 0.2) + '" ry="' + n1(R * 0.26) + '" fill="' + skin + '" class="dv-ol"/>');
    g.push('<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(R * 0.96) + '" ry="' + n1(R) + '" fill="' + skin + '" class="dv-ol"/>');
    // hair
    if(a < 1.5) g.push('<path d="M' + n1(cx - R * 0.2) + ' ' + n1(cy - R * 0.92) + ' q' + n1(R * 0.18) + ' ' + n1(-R * 0.4) + ' ' + n1(R * 0.46) + ' ' + n1(-R * 0.14) + '" stroke="' + hair + '" stroke-width="' + n1(R * 0.14) + '" fill="none" stroke-linecap="round"/>');
    else if(o.hairStyle === 'bald') g.push('<path d="M' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.05) + ' Q' + n1(cx - R * 1.04) + ' ' + n1(cy - R * 0.55) + ' ' + n1(cx - R * 0.72) + ' ' + n1(cy - R * 0.72) + ' L' + n1(cx - R * 0.66) + ' ' + n1(cy - R * 0.18) + ' Z M' + n1(cx + R * 0.98) + ' ' + n1(cy + R * 0.05) + ' Q' + n1(cx + R * 1.04) + ' ' + n1(cy - R * 0.55) + ' ' + n1(cx + R * 0.72) + ' ' + n1(cy - R * 0.72) + ' L' + n1(cx + R * 0.66) + ' ' + n1(cy - R * 0.18) + ' Z" fill="' + hair + '"/>');
    else if(o.hairStyle === 'curly'){ for(var k = 0; k < 7; k++){ var an = Math.PI * (1.05 + k * 0.15); g.push('<circle cx="' + n1(cx + Math.cos(an) * R * 0.9) + '" cy="' + n1(cy + Math.sin(an) * R * 0.9) + '" r="' + n1(R * 0.36) + '" fill="' + hair + '"/>'); } }
    else g.push('<path d="M' + n1(cx - R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Q' + n1(cx - R * 1.12) + ' ' + n1(cy - R * 1.22) + ' ' + n1(cx) + ' ' + n1(cy - R * 1.1) + ' Q' + n1(cx + R * 1.12) + ' ' + n1(cy - R * 1.22) + ' ' + n1(cx + R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Q' + n1(cx + R * 0.92) + ' ' + n1(cy - R * 0.48) + ' ' + n1(cx + turn * R * 0.2) + ' ' + n1(cy - R * 0.52) + ' Q' + n1(cx - R * 0.78) + ' ' + n1(cy - R * 0.42) + ' ' + n1(cx - R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Z" fill="' + hair + '"/>');
    if(o.hairStyle === 'bun') g.push('<circle cx="' + n1(cx - turn * R * 0.55) + '" cy="' + n1(cy - R * 1.02) + '" r="' + n1(R * 0.4) + '" fill="' + hair + '"/>');
    if(away){ g.push('<path d="M' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Q' + n1(cx) + ' ' + n1(cy + R * 0.42) + ' ' + n1(cx + R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Q' + n1(cx + R * 1.1) + ' ' + n1(cy - R * 1.12) + ' ' + n1(cx) + ' ' + n1(cy - R * 1.1) + ' Q' + n1(cx - R * 1.1) + ' ' + n1(cy - R * 1.12) + ' ' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Z" fill="' + hair + '"/>'); return g.join(''); }
    var ey = cy + R * 0.08, er = R * 0.1;
    [-1, 1].forEach(function(s){ g.push('<ellipse cx="' + n1(cx + ex + s * R * 0.36) + '" cy="' + n1(ey) + '" rx="' + n1(er) + '" ry="' + n1(er * 1.25) + '" class="dv-eye"/>'); });
    var bl = face === 'angry' ? [0.26, 0.1] : face === 'sad' || face === 'cry' || face === 'worried' ? [0.1, 0.2] : [0.2, 0.2];
    [-1, 1].forEach(function(s){ g.push('<path d="M' + n1(cx + ex + s * R * 0.54) + ' ' + n1(ey - R * 0.22 - R * bl[1]) + ' L' + n1(cx + ex + s * R * 0.2) + ' ' + n1(ey - R * 0.22 - R * bl[0]) + '" class="dv-brow"/>'); });
    g.push('<path d="M' + n1(cx + ex + turn * R * 0.1) + ' ' + n1(ey + R * 0.12) + ' q' + n1(turn * R * 0.12) + ' ' + n1(R * 0.14) + ' 0 ' + n1(R * 0.2) + '" class="dv-nose"/>');
    var my = cy + R * 0.52, mx = cx + ex;
    if(face === 'smile') g.push('<path d="M' + n1(mx - R * 0.26) + ' ' + n1(my - R * 0.04) + ' Q' + n1(mx) + ' ' + n1(my + R * 0.24) + ' ' + n1(mx + R * 0.26) + ' ' + n1(my - R * 0.04) + '" class="dv-mouth"/>');
    else if(face === 'neutral' || face === 'worried') g.push('<path d="M' + n1(mx - R * 0.18) + ' ' + n1(my + R * 0.06) + ' L' + n1(mx + R * 0.18) + ' ' + n1(my + R * 0.06) + '" class="dv-mouth"/>');
    else if(face === 'cry' || face === 'angry') g.push('<ellipse cx="' + n1(mx) + '" cy="' + n1(my + R * 0.08) + '" rx="' + n1(R * 0.2) + '" ry="' + n1(R * 0.15) + '" class="dv-mouth-o"/>');
    else g.push('<path d="M' + n1(mx - R * 0.22) + ' ' + n1(my + R * 0.14) + ' Q' + n1(mx) + ' ' + n1(my - R * 0.06) + ' ' + n1(mx + R * 0.22) + ' ' + n1(my + R * 0.14) + '" class="dv-mouth"/>');
    if(face === 'cry') g.push('<path d="M' + n1(cx + ex + R * 0.4) + ' ' + n1(ey + R * 0.2) + ' q' + n1(R * 0.09) + ' ' + n1(R * 0.26) + ' 0 ' + n1(R * 0.36) + ' q' + n1(-R * 0.09) + ' ' + n1(-R * 0.1) + ' 0 ' + n1(-R * 0.36) + '" class="dv-tear"/>');
    if(face !== 'angry') [-1, 1].forEach(function(s){ g.push('<circle cx="' + n1(cx + ex + s * R * 0.58) + '" cy="' + n1(cy + R * 0.38) + '" r="' + n1(R * 0.15) + '" class="dv-blush"/>'); });
    if(a >= 60) g.push('<path d="M' + n1(cx + ex + R * 0.5) + ' ' + n1(ey - R * 0.02) + ' l' + n1(R * 0.12) + ' ' + n1(R * 0.06) + ' M' + n1(cx + ex - R * 0.5) + ' ' + n1(ey - R * 0.02) + ' l' + n1(-R * 0.12) + ' ' + n1(R * 0.06) + '" class="dv-wrinkle"/>');
    if(o.glasses) g.push('<g class="dv-glass"><circle cx="' + n1(cx + ex - R * 0.36) + '" cy="' + n1(ey) + '" r="' + n1(R * 0.25) + '"/><circle cx="' + n1(cx + ex + R * 0.36) + '" cy="' + n1(ey) + '" r="' + n1(R * 0.25) + '"/><path d="M' + n1(cx + ex - R * 0.11) + ' ' + n1(ey) + ' h' + n1(R * 0.22) + '"/></g>');
    return g.join('');
  }
  /* A sitting infant: o.h is the sitting height (head and trunk). */
  function baby(o){
    var x = o.x, y = o.y, h = o.h, HH = h / 2.6, R = HH * 0.58, g = [], fc = o.facing || 1;
    var skin = o.skin || SKIN[1], shirt = o.shirt || 'var(--dv-kid)', hair = o.hair || '#3B2A20';
    var shY = y - h + HH * 1.1, bot = y - HH * 0.22;
    [-1, 1].forEach(function(s){ g.push('<path d="M' + n1(x + s * HH * 0.3) + ' ' + n1(bot - HH * 0.1) + ' Q' + n1(x + s * HH * 0.85) + ' ' + n1(bot) + ' ' + n1(x + s * HH * 1.0) + ' ' + n1(y - HH * 0.16) + '" fill="none" stroke="' + skin + '" stroke-width="' + n1(HH * 0.42) + '" stroke-linecap="round"/><ellipse cx="' + n1(x + s * HH * 1.08) + '" cy="' + n1(y - HH * 0.15) + '" rx="' + n1(HH * 0.22) + '" ry="' + n1(HH * 0.14) + '" fill="' + skin + '" class="dv-ol"/>'); });
    g.push('<path class="dv-ol" d="M' + n1(x - HH * 0.5) + ' ' + n1(shY) + ' Q' + n1(x - HH * 0.95) + ' ' + n1(bot) + ' ' + n1(x - HH * 0.6) + ' ' + n1(bot + HH * 0.06) + ' L' + n1(x + HH * 0.6) + ' ' + n1(bot + HH * 0.06) + ' Q' + n1(x + HH * 0.95) + ' ' + n1(bot) + ' ' + n1(x + HH * 0.5) + ' ' + n1(shY) + ' Z" fill="' + shirt + '"/>');
    var hn = [x + fc * HH * 0.72, shY + HH * 0.62], hf = [x - fc * HH * 0.7, shY + HH * 0.72];
    g.push(limb({ s: [x - fc * HH * 0.42, shY + HH * 0.14], e: [x - fc * HH * 0.62, shY + HH * 0.42], hand: hf }, HH * 0.3, shirt, skin, true));
    g.push(head(x, shY - R * 0.82, R, 0.5, skin, hair, o, fc));
    g.push(limb({ s: [x + fc * HH * 0.42, shY + HH * 0.14], e: [x + fc * HH * 0.62, shY + HH * 0.4], hand: hn }, HH * 0.3, shirt, skin, false));
    if(o.prop) g.push(o.prop({ x: x, R: R, HH: HH, hand: hn, fc: fc, h: h }));
    return '<g class="dv-person">' + g.join('') + '</g>';
  }
  /* The same person all through the life lens. Heights are typical
     heights relative to an adult (about 50 cm at birth, 110 cm at 5,
     150 cm at 12, 172 cm as an adult), so the figure grows as it should. */
  var ME = { skin: SKIN[1], hair: '#3B2A20' };
  var CM = [[0, 50], [1, 75], [2, 87], [3, 95], [5, 110], [7, 122], [10, 138], [12, 150], [14, 162], [16, 168], [18, 172], [70, 170], [90, 164]];
  function heightAt(a){ for(var i = 1; i < CM.length; i++) if(a <= CM[i][0]){ var p = CM[i - 1], q = CM[i]; return (p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0])) / 172; } return CM[CM.length - 1][1] / 172; }
  function room(X, Y, W, H, floor, phone){
    var g = [];
    g.push('<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="14" class="dv-room"/>');
    g.push('<rect x="' + X + '" y="' + n1(floor - 7) + '" width="' + W + '" height="7" class="dv-base"/>');
    g.push('<path d="M' + X + ' ' + floor + ' H' + (X + W) + ' V' + n1(Y + H - 14) + ' Q' + (X + W) + ' ' + (Y + H) + ' ' + (X + W - 14) + ' ' + (Y + H) + ' H' + (X + 14) + ' Q' + X + ' ' + (Y + H) + ' ' + X + ' ' + n1(Y + H - 14) + ' Z" class="dv-floor"/>');
    for(var k = 1; k < 6; k++) g.push('<line class="dv-board-l" x1="' + n1(X + W * k / 6) + '" x2="' + n1(X + W * k / 6 - 10) + '" y1="' + floor + '" y2="' + (Y + H) + '"/>');
    // a window with a sky and a curtain, top right
    var ww = Math.min(W * 0.24, 96), wh = Math.min(H * 0.32, 110), wx = X + W - ww - W * 0.07, wy = Y + H * 0.12;
    g.push('<rect x="' + n1(wx) + '" y="' + n1(wy) + '" width="' + n1(ww) + '" height="' + n1(wh) + '" rx="5" class="dv-window"/><circle cx="' + n1(wx + ww * 0.72) + '" cy="' + n1(wy + wh * 0.3) + '" r="' + n1(ww * 0.11) + '" class="dv-sun"/><path d="M' + n1(wx + ww / 2) + ' ' + n1(wy) + ' v' + n1(wh) + ' M' + n1(wx) + ' ' + n1(wy + wh / 2) + ' h' + n1(ww) + '" class="dv-mullion"/><rect x="' + n1(wx - 3) + '" y="' + n1(wy - 3) + '" width="' + n1(ww + 6) + '" height="' + n1(wh + 6) + '" rx="6" class="dv-frame"/><path d="M' + n1(wx - 8) + ' ' + n1(wy - 6) + ' h' + n1(ww * 0.3) + ' q' + n1(-ww * 0.1) + ' ' + n1(wh * 0.6) + ' ' + n1(-ww * 0.02) + ' ' + n1(wh + 12) + ' h' + n1(-ww * 0.26) + ' Z" class="dv-curtain"/>');
    // a plant
    if(!phone || W > 300){ var px = X + W - ww * 0.4 - W * 0.07, ps = Math.min(H * 0.16, 44); g.push('<path d="M' + n1(px - ps * 0.32) + ' ' + n1(floor - ps * 0.5) + ' h' + n1(ps * 0.64) + ' l' + n1(-ps * 0.08) + ' ' + n1(ps * 0.5) + ' h' + n1(-ps * 0.48) + ' Z" class="dv-pot"/>' + [[-0.5, -1.2], [0, -1.5], [0.5, -1.15], [-0.25, -0.95], [0.3, -0.9]].map(function(l){ return '<ellipse cx="' + n1(px + l[0] * ps * 0.5) + '" cy="' + n1(floor - ps * 0.5 + l[1] * ps * 0.45) + '" rx="' + n1(ps * 0.13) + '" ry="' + n1(ps * 0.3) + '" transform="rotate(' + (l[0] * 40) + ' ' + n1(px + l[0] * ps * 0.5) + ' ' + n1(floor - ps * 0.5 + l[1] * ps * 0.45) + ')" class="dv-leaf"/>'; }).join('')); }
    return g.join('');
  }
  /* A scene for an age: the props around the person. */
  function lifeScene(a, X, Y, W, H, phone){
    var floor = Y + H - Math.round(H * 0.13), full = (floor - Y) * 0.78, ph = full * heightAt(a), cx = X + W * (phone ? 0.42 : 0.4), g = [room(X, Y, W, H, floor, phone)];
    g.push('<ellipse cx="' + n1(cx) + '" cy="' + n1(floor + (Y + H - floor) * 0.45) + '" rx="' + n1(Math.min(W * 0.3, full * 0.5)) + '" ry="' + n1((Y + H - floor) * 0.32) + '" class="dv-rug"/>');
    var o = { x: cx, y: floor + (Y + H - floor) * 0.42, h: ph, age: a, skin: ME.skin, hair: ME.hair, hairStyle: a >= 62 ? 'bald' : 'short', gray: a >= 55, face: 'smile', glasses: a >= 45 };
    var fy = o.y;
    if(a < 1.5){
      o.pose = 'baby'; o.h = full * (a < 0.5 ? 0.3 : 0.36); o.shirt = 'var(--dv-kid)';
      o.prop = function(p){ return '<g class="dv-rattle"><line x1="' + n1(p.hand[0]) + '" y1="' + n1(p.hand[1]) + '" x2="' + n1(p.hand[0] + p.HH * 0.3) + '" y2="' + n1(p.hand[1] - p.HH * 0.6) + '"/><circle cx="' + n1(p.hand[0] + p.HH * 0.36) + '" cy="' + n1(p.hand[1] - p.HH * 0.74) + '" r="' + n1(p.HH * 0.2) + '"/></g>'; };
      g.push(toyBlocks(cx + full * 0.34, fy, Math.max(10, full * 0.08), 2));
    } else if(a < 3){
      o.pose = 'hold'; o.shirt = 'var(--dv-kid)'; o.pants = 'var(--dv-kidpants)';
      o.prop = function(p){ return '<rect x="' + n1(p.hand[0] - p.HH * 0.1) + '" y="' + n1(p.hand[1] - p.HH * 0.45) + '" width="' + n1(p.HH * 0.5) + '" height="' + n1(p.HH * 0.5) + '" rx="2" class="dv-blk2"/>'; };
      g.push(toyBlocks(cx + full * 0.32, fy, Math.max(10, full * 0.09), 3));
    } else if(a < 7){
      o.pose = 'hold'; o.shirt = 'var(--dv-kid)'; o.pants = 'var(--dv-kidpants)';
      o.prop = function(p){ return plane(p.hand[0] + p.HH * 0.25, p.hand[1] - p.HH * 0.1, p.HH * 1.5); };
      g.push(toyBlocks(cx + full * 0.36, fy, Math.max(9, full * 0.07), 2));
    } else if(a < 12){
      o.pose = 'write'; o.x = cx - full * 0.08;
      var dx = o.x + full * 0.2, dt = fy - full * 0.42;
      g.push(chair(o.x - full * 0.02, fy, full * 0.27, -1));
      o.prop = function(p){ return '<rect x="' + n1(dx) + '" y="' + n1(dt) + '" width="' + n1(full * 0.36) + '" height="' + n1(full * 0.035) + '" rx="2" class="dv-desk"/><line x1="' + n1(dx + full * 0.32) + '" y1="' + n1(dt) + '" x2="' + n1(dx + full * 0.32) + '" y2="' + n1(fy) + '" class="dv-deskleg"/><path d="M' + n1(dx + full * 0.08) + ' ' + n1(dt) + ' l' + n1(full * 0.08) + ' ' + n1(-full * 0.02) + ' l' + n1(full * 0.08) + ' ' + n1(full * 0.02) + ' Z" class="dv-book"/>'; };
    } else if(a < 18){
      o.pose = 'phone'; o.hairStyle = 'short';
      o.prop = function(p){ return '<rect x="' + n1(p.hand[0] - p.HH * 0.12) + '" y="' + n1(p.hand[1] - p.HH * 0.4) + '" width="' + n1(p.HH * 0.26) + '" height="' + n1(p.HH * 0.46) + '" rx="' + n1(p.HH * 0.05) + '" class="dv-phone"/><path d="M' + n1(p.hx - p.fc * p.sw * 0.6) + ' ' + n1(p.shY) + ' l' + n1(-p.fc * p.HH * 0.5) + ' ' + n1(p.HH * 0.2) + ' l0 ' + n1(p.HH * 1.5) + ' l' + n1(p.fc * p.HH * 0.4) + ' ' + n1(p.HH * 0.1) + ' Z" class="dv-pack"/>'; };
    } else if(a < 25){
      o.pose = 'hold';
      o.prop = function(p){ return '<rect x="' + n1(p.hand[0] - p.HH * 0.12) + '" y="' + n1(p.hand[1] - p.HH * 0.5) + '" width="' + n1(p.HH * 0.4) + '" height="' + n1(p.HH * 0.48) + '" rx="' + n1(p.HH * 0.06) + '" class="dv-mug"/><path d="M' + n1(p.hand[0] + p.HH * 0.06) + ' ' + n1(p.hand[1] - p.HH * 0.6) + ' q' + n1(p.HH * 0.1) + ' ' + n1(-p.HH * 0.15) + ' 0 ' + n1(-p.HH * 0.3) + ' M' + n1(p.hand[0] + p.HH * 0.18) + ' ' + n1(p.hand[1] - p.HH * 0.6) + ' q' + n1(p.HH * 0.1) + ' ' + n1(-p.HH * 0.15) + ' 0 ' + n1(-p.HH * 0.3) + '" class="dv-steam"/>'; };
    } else if(a < 40){
      o.pose = 'hold';
      o.prop = function(p){ return '<rect x="' + n1(p.hand[0] - p.HH * 0.4) + '" y="' + n1(p.hand[1] - p.HH * 0.05) + '" width="' + n1(p.HH * 0.9) + '" height="' + n1(p.HH * 0.62) + '" rx="' + n1(p.HH * 0.08) + '" class="dv-case"/><path d="M' + n1(p.hand[0] - p.HH * 0.12) + ' ' + n1(p.hand[1] - p.HH * 0.05) + ' v' + n1(-p.HH * 0.12) + ' h' + n1(p.HH * 0.3) + ' v' + n1(p.HH * 0.12) + '" class="dv-handle2"/>'; };
    } else if(a < 65){
      o.pose = 'point'; o.x = cx - full * 0.12;
      var bx = o.x + full * 0.3, bw = full * 0.34;
      g.push('<rect x="' + n1(bx) + '" y="' + n1(fy - full * 0.86) + '" width="' + n1(bw) + '" height="' + n1(full * 0.28) + '" rx="4" class="dv-board"/><path d="M' + n1(bx + bw * 0.12) + ' ' + n1(fy - full * 0.64) + ' l' + n1(bw * 0.22) + ' ' + n1(-full * 0.07) + ' l' + n1(bw * 0.2) + ' ' + n1(full * 0.04) + ' l' + n1(bw * 0.32) + ' ' + n1(-full * 0.1) + '" class="dv-chart"/><line x1="' + n1(bx + bw / 2) + '" y1="' + n1(fy - full * 0.58) + '" x2="' + n1(bx + bw / 2) + '" y2="' + n1(fy) + '" class="dv-deskleg"/>');
    } else if(a < 75){
      o.pose = 'sit'; g.push(bench(cx + full * 0.02, fy, full * 0.27, full * 0.62));
      o.prop = function(p){ return '<rect x="' + n1(p.hand[0] - p.HH * 0.3) + '" y="' + n1(p.hand[1] - p.HH * 0.42) + '" width="' + n1(p.HH * 0.7) + '" height="' + n1(p.HH * 0.5) + '" rx="2" class="dv-book"/>'; };
    } else {
      o.pose = 'cane';
      o.prop = function(p){ return '<path d="M' + n1(p.hand[0]) + ' ' + n1(p.hand[1]) + ' L' + n1(p.hand[0] + p.fc * p.HH * 0.12) + ' ' + n1(fy) + ' M' + n1(p.hand[0]) + ' ' + n1(p.hand[1]) + ' q' + n1(-p.fc * p.HH * 0.25) + ' ' + n1(-p.HH * 0.2) + ' ' + n1(-p.fc * p.HH * 0.32) + ' ' + n1(p.HH * 0.08) + '" class="dv-cane"/>'; };
    }
    g.push(person(o));
    return g.join('');
  }
  function toyBlocks(x, floor, s, n){ var g = [], cls = ['dv-blk1', 'dv-blk2', 'dv-blk3']; for(var i = 0; i < n; i++) g.push('<rect x="' + (x - s / 2 + (i % 2) * s * 0.12) + '" y="' + (floor - s * (i + 1)) + '" width="' + s + '" height="' + s + '" rx="2" class="' + cls[i % 3] + '"/>'); return g.join(''); }
  function plane(x, y, s){ return '<g class="dv-plane"><path d="M' + (x - s * 0.5) + ' ' + y + ' L' + (x + s * 0.5) + ' ' + y + ' L' + (x + s * 0.62) + ' ' + (y - s * 0.08) + ' L' + (x - s * 0.4) + ' ' + (y - s * 0.08) + ' Z"/><path d="M' + (x - s * 0.05) + ' ' + (y - s * 0.05) + ' L' + (x + s * 0.12) + ' ' + (y - s * 0.38) + ' L' + (x + s * 0.24) + ' ' + (y - s * 0.05) + ' Z"/><path d="M' + (x - s * 0.48) + ' ' + (y - s * 0.05) + ' L' + (x - s * 0.5) + ' ' + (y - s * 0.24) + ' L' + (x - s * 0.36) + ' ' + (y - s * 0.07) + ' Z"/></g>'; }
  function chair(x, floor, s, fc){ return '<g class="dv-chair"><rect x="' + (x - s * 0.35) + '" y="' + (floor - s * 0.98) + '" width="' + (s * 0.7) + '" height="' + (s * 0.08) + '" rx="2"/><line x1="' + (x - s * 0.3) + '" y1="' + (floor - s * 0.92) + '" x2="' + (x - s * 0.3) + '" y2="' + floor + '"/><line x1="' + (x + s * 0.3) + '" y1="' + (floor - s * 0.92) + '" x2="' + (x + s * 0.3) + '" y2="' + floor + '"/><line x1="' + (x + fc * s * 0.33) + '" y1="' + (floor - s * 0.95) + '" x2="' + (x + fc * s * 0.36) + '" y2="' + (floor - s * 2.0) + '"/></g>'; }
  function bench(x, floor, s, w){ return '<g class="dv-chair"><rect x="' + (x - w * 0.45) + '" y="' + (floor - s * 0.98) + '" width="' + (w * 0.9) + '" height="' + (s * 0.1) + '" rx="3"/><rect x="' + (x - w * 0.45) + '" y="' + (floor - s * 1.9) + '" width="' + (w * 0.9) + '" height="' + (s * 0.1) + '" rx="3"/><line x1="' + (x - w * 0.38) + '" y1="' + (floor - s * 0.9) + '" x2="' + (x - w * 0.38) + '" y2="' + floor + '"/><line x1="' + (x + w * 0.38) + '" y1="' + (floor - s * 0.9) + '" x2="' + (x + w * 0.38) + '" y2="' + floor + '"/><line x1="' + (x - w * 0.38) + '" y1="' + (floor - s * 1.9) + '" x2="' + (x - w * 0.38) + '" y2="' + (floor - s * 0.98) + '"/><line x1="' + (x + w * 0.38) + '" y1="' + (floor - s * 1.9) + '" x2="' + (x + w * 0.38) + '" y2="' + (floor - s * 0.98) + '"/></g>'; }

  /* ------------------------------------------------- the timeline */
  /* timeline(X, Y, W, H, age, o) -> svg: four lanes of bands on a log age
     axis, the current bands filled, a marker at the age. o.hide: lanes whose
     bands are drawn without labels or highlight (a drill before its step);
     o.only: one lane; o.focus: name only the band the marker is in (the
     rest carry their name as a tooltip and get named as the marker reaches
     them). Returns { svg, x(age) } so a drag can invert it. */
  function timeline(X, Y, W, H, age, o){
    o = o || {};
    var phone = W < 520, lanes = o.only ? D.LANES.filter(function(l){ return l.id === o.only; }) : D.LANES;
    var labW = phone ? 0 : 118, x0 = X + labW + 6, x1 = X + W - 12, axisH = 26;
    var laneGap = phone ? 20 : 10, lh = Math.max(22, Math.min(o.only ? 40 : 58, (H - axisH - lanes.length * laneGap) / lanes.length)), g = [];
    var xa = function(a){ return x0 + ax(a) * (x1 - x0); };
    var y = Y + (phone ? 16 : 4), mk = g.length, lanesY = [];
    lanes.forEach(function(L){
      lanesY.push(y);
      var cls = LANE_CLS[L.id], hide = o.hide && o.hide.indexOf(L.id) > -1;
      var cur = !hide && age != null ? D.bandAt(L, age) : null;
      if(phone) g.push('<text class="dv-lane-h ' + cls + '-t" x="' + x0 + '" y="' + (y - 5) + '">' + esc(L.name) + (cur ? '<tspan class="dv-lane-v">: ' + esc(cur[2].length > 34 ? cur[3] : cur[2]) + '</tspan>' : '') + '</text>');
      else if(o.focus) g.push('<text class="dv-lane-h ' + cls + '-t" x="' + X + '" y="' + (y + lh / 2 + 4) + '">' + esc(L.name) + '<title>' + esc(LANE_SUB[L.id]) + '</title></text>');
      else g.push('<text class="dv-lane-h ' + cls + '-t" x="' + X + '" y="' + (y + lh / 2 - 2) + '">' + esc(L.name) + '</text><text class="dv-lane-s" x="' + X + '" y="' + (y + lh / 2 + 12) + '">' + esc(LANE_SUB[L.id]) + '</text>');
      var late = [];
      L.bands.forEach(function(b, i){
        var bx0 = xa(b[0]) + 1, bx1 = xa(b[1]) - 1, on = !hide && age != null && age >= b[0] && (age < b[1] || (b[1] === 90 && age >= 90));
        g.push('<rect x="' + bx0.toFixed(1) + '" y="' + y + '" width="' + Math.max(1, bx1 - bx0).toFixed(1) + '" height="' + lh + '" rx="7" class="dv-band ' + cls + (on ? ' is-on' : (i % 2 ? ' is-alt' : '')) + '">' + (o.focus ? '<title>' + esc(b[2]) + '</title>' : '') + '</rect>');
        if(hide) return;
        var size = phone ? 10.5 : 12, full = b[2], short = b[3], room = bx1 - bx0 - 8, txt = textW(full, size, 800) <= room ? full : textW(short, size, 800) <= room ? short : '';
        if(o.focus){
          if(!on || phone) return; // on a phone the lane heading above names it
          if(!txt){
            // too narrow for its name: write it beside the band, on the side with room
            var nw = textW(full, size, 800), right = bx1 + 8 + nw <= x1, tx = right ? bx1 + 8 : bx0 - 8;
            late.push('<text class="dv-band-t is-out" x="' + tx.toFixed(1) + '" y="' + (y + lh / 2 + size * 0.36).toFixed(1) + '" text-anchor="' + (right ? 'start' : 'end') + '" font-size="' + size + '">' + esc(full) + '</text>');
            return;
          }
        }
        if(txt) g.push('<text class="dv-band-t' + (on ? ' is-on' : '') + '" x="' + ((bx0 + bx1) / 2).toFixed(1) + '" y="' + (y + lh / 2 + size * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + size + '">' + esc(txt) + '</text>');
      });
      g.push(late.join(''));
      y += lh + laneGap;
    });
    var by = y - laneGap + 6;
    g.push('<line class="dv-axis" x1="' + x0 + '" x2="' + x1 + '" y1="' + by + '" y2="' + by + '"/>');
    var mxa = age != null ? xa(Math.min(90, age)) : -99;
    TICKS.forEach(function(t){
      if(phone && (t === 7 || t === 1)) return;
      if(Math.abs(xa(t) - mxa) < 12 && t !== 0) return;
      g.push('<line class="dv-axis" x1="' + xa(t).toFixed(1) + '" x2="' + xa(t).toFixed(1) + '" y1="' + by + '" y2="' + (by + 4) + '"/><text class="dv-tick" x="' + xa(t).toFixed(1) + '" y="' + (by + 16) + '" text-anchor="middle">' + t + '</text>');
    });
    if(!phone) g.push('<text class="dv-tick" x="' + X + '" y="' + (by + 16) + '">Age (years)</text>');
    if(age != null){
      var mx = xa(Math.min(90, age)), top = Y + (phone ? 4 : 0);
      lanesY.forEach(function(ly){ g.splice(mk, 0, '<line class="dv-mark" x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + (ly - 3) + '" y2="' + (ly + lh + 3) + '"/>'); });
      g.push('<g class="dv-handle"><circle cx="' + mx.toFixed(1) + '" cy="' + by + '" r="9"/><text x="' + mx.toFixed(1) + '" y="' + (by + 3.6) + '" text-anchor="middle">⇔</text></g>');
    }
    return { svg: g.join(''), x: xa, x0: x0, x1: x1, bottom: by + 20 };
  }

  /* ------------------------------------------------- attachment */
  /* The strange situation, drawn as the child's behavior in each pattern
     (Ainsworth's descriptions, with Main and Solomon's disorganized):
     secure cries when the parent leaves, reaches up and calms on return,
     then plays; avoidant keeps playing with the blocks, back to the door,
     and ignores the return; anxious is very upset, then clings and pushes
     away; disorganized freezes and approaches with the head turned away.
     k: [face, pose, on the floor, facing the door, playing] per panel. */
  var REUNION = {
    secure: { note: ['Cries, reaches for the door', 'Upset, stops playing', 'Reaches up, calms, then plays'], k: [['cry', 'up', 0, 1], ['sad', 'stand', 1, 1], ['smile', 'up', 0, 1]] },
    avoidant: { note: ['Little distress, keeps playing', 'Keeps playing', 'Back turned, ignores parent'], k: [['neutral', 'play', 1, 0, 1], ['neutral', 'play', 1, 0, 1], ['neutral', 'play', 1, 0, 1]] },
    anxious: { note: ['Very upset, screams', 'Cries, cannot settle', 'Clings, then pushes away'], k: [['cry', 'up', 0, 1], ['cry', 'cry', 1, 1], ['angry', 'push', 0, 1]] },
    disorganized: { note: ['Freezes, confused', 'Dazed, still', 'Comes near, head turned, freezes'], k: [['worried', 'freeze', 0, 1], ['neutral', 'freeze', 0, 1], ['worried', 'freeze', 0, 1]] }
  };
  function attachScene(style, W, H){
    var phone = W < 560, n = 3, g = [], gap = 10, A = REUNION[style];
    var pw = phone ? W - 16 : (W - 16 - gap * 2) / 3, ph = phone ? (H - 16 - gap * 2) / 3 : Math.min(H - 16, pw * 1.75);
    var titles = ['1. Parent leaves', '2. Alone in the room', '3. Parent returns'];
    for(var i = 0; i < n; i++){
      var px = 8 + (phone ? 0 : i * (pw + gap)), py = 8 + (phone ? i * (ph + gap) : (H - 16 - ph) / 2), floor = py + ph - 12;
      g.push('<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="12" class="dv-room' + (i === 2 ? ' is-key' : '') + '"/><rect x="' + px + '" y="' + floor + '" width="' + pw + '" height="12" class="dv-floor"/>');
      var head = phone ? 26 : 50, room = floor - py - head;
      var adultH = phone ? room * 0.96 : room * 0.78, kidH = adultH * (phone ? 0.6 : 0.5);
      // door on the left: open when the parent goes or comes
      var dw = Math.min(pw * 0.16, adultH * 0.3), dh = Math.min(room * 0.95, adultH * 1.08), dx = px + 10;
      g.push('<rect x="' + n1(dx) + '" y="' + n1(floor - dh) + '" width="' + n1(dw) + '" height="' + n1(dh) + '" rx="3" class="dv-door' + (i === 1 ? '' : ' is-open') + '"/><circle cx="' + n1(dx + dw * 0.8) + '" cy="' + n1(floor - dh * 0.48) + '" r="2" class="dv-knob"/>');
      var K = A.k[i], face = K[0], pose = K[1], sitting = !!K[2], toDoor = !!K[3], playing = !!K[4];
      var parX = dx + dw + adultH * 0.12, fc = toDoor ? -1 : 1;
      var kidX = i === 2 && (style === 'secure' || style === 'anxious') ? parX + adultH * 0.3 : i === 2 && style === 'disorganized' ? parX + adultH * 0.42 : px + pw * (phone ? 0.6 : 0.62);
      if(sitting) kidX = Math.min(kidX, px + pw - kidH * 0.9);
      // the blocks: in front of the child when playing, else off to the side
      var bs = Math.max(8, kidH * 0.17);
      if(playing) g.push(toyBlocks(kidX + fc * kidH * 0.55, floor, bs, 2), toyBlocks(kidX + fc * kidH * 0.8, floor, bs, 1));
      else g.push(toyBlocks(px + pw - bs - 8, floor, bs, i === 1 && style === 'secure' ? 1 : 2));
      if(i === 0) g.push(person({ x: Math.max(dx + dw * 0.5, px + adultH * 0.2), y: floor, h: adultH, age: 32, skin: SKIN[2], hair: '#2A1C14', hairStyle: 'long', shirt: 'var(--dv-shirt2)', pose: 'away', facing: -1, look: 'away' }));
      if(i === 2) g.push(person({ x: parX, y: floor, h: adultH, age: 32, skin: SKIN[2], hair: '#2A1C14', hairStyle: 'long', shirt: 'var(--dv-shirt2)', pose: style === 'disorganized' ? 'stand' : 'hold', facing: 1, face: 'smile' }));
      var look = i === 2 && style === 'disorganized' ? 'away' : null;
      g.push(person({ x: kidX, y: floor, h: kidH, age: 1.6, skin: SKIN[2], hair: '#2A1C14', shirt: 'var(--dv-kid)', pants: 'var(--dv-kidpants)', pose: pose, face: face, facing: fc, look: look, floor: sitting }));
      var topK = floor - (sitting ? kidH * 0.62 : kidH) - 6;
      // what the child is doing, drawn on top
      if(face === 'cry'){ var big = style === 'anxious'; g.push('<g class="dv-sob">' + [0, 1, 2].slice(0, big ? 3 : 2).map(function(j){ return '<path d="M' + n1(kidX - kidH * 0.32 - j * 6) + ' ' + n1(topK - 4 - j * 5) + ' l-6 -5 M' + n1(kidX + kidH * 0.32 + j * 6) + ' ' + n1(topK - 4 - j * 5) + ' l6 -5"/>'; }).join('') + '</g>'); }
      if(style === 'disorganized') g.push('<text class="dv-q" x="' + n1(kidX + kidH * 0.3) + '" y="' + n1(topK - 4) + '">?</text>');
      if(i === 2 && style === 'secure') g.push('<path class="dv-heart" transform="translate(' + n1((kidX + parX) / 2 + kidH * 0.05) + ' ' + n1(floor - adultH * 0.68) + ') scale(' + n1(kidH / 90) + ')" d="M0 6 C-14 -6 -8 -16 0 -9 C8 -16 14 -6 0 6 Z"/>');
      if(i === 2 && style === 'anxious') g.push('<path class="dv-motion" d="M' + n1(Math.min(kidX + kidH * 0.45, px + pw - 18)) + ' ' + n1(floor - kidH * 0.75) + ' q8 4 0 10 M' + n1(Math.min(kidX + kidH * 0.55, px + pw - 12)) + ' ' + n1(floor - kidH * 0.6) + ' q8 4 0 10"/>');
      if(i === 2 && style === 'avoidant') g.push('<path class="dv-gaze" d="M' + n1(kidX + kidH * 0.2) + ' ' + n1(floor - kidH * 0.5) + ' l' + n1(kidH * 0.32) + ' ' + n1(kidH * 0.22) + '"/>');
      if(i === 2 && style === 'disorganized') g.push('<path class="dv-gaze" d="M' + n1(kidX + kidH * 0.05) + ' ' + n1(floor - kidH * 0.86) + ' l' + n1(kidH * 0.4) + ' ' + n1(-kidH * 0.1) + '"/>');
      g.push('<text class="dv-ptitle" x="' + (px + 10) + '" y="' + (py + 20) + '">' + titles[i] + '</text>');
      g.push('<text class="dv-pnote' + (i === 2 ? ' is-key' : '') + '" x="' + (phone ? px + pw - 10 : px + 10) + '" y="' + (phone ? py + 20 : py + 38) + '"' + (phone ? ' text-anchor="end"' : '') + '>' + esc(A.note[i]) + '</text>');
    }
    return g.join('');
  }

  /* --------------------------------------------------- parenting */
  var SAYS = {
    authoritative: '“Curfew is 10. Here is why. If something comes up, let us talk.”',
    authoritarian: '“Curfew is 10. Because I said so.”',
    permissive: '“Come home whenever you like, sweetie.”',
    uninvolved: '“Mm-hm.” (still looking at the phone)'
  };
  /* o.blank: the grid only (a drill before its style step: no dot, no
     highlight, no scene, so nothing gives the key away). */
  function parentScene(w, d, W, H, o){
    o = o || {};
    var phone = W < 560, g = [], st = o.blank ? null : D.parentStyle(w, d);
    // grid
    var gs = o.blank ? Math.min(W - 80, H - 70) : phone ? Math.min(W - 70, H * 0.48) : Math.min(H - 70, W * 0.42), gx = o.blank ? (W - gs) / 2 + 12 : phone ? (W - gs) / 2 + 12 : 52, gy = o.blank ? (H - gs) / 2 - 10 : phone ? 16 : (H - gs) / 2 - 6;
    var sx = function(v){ return gx + v / 10 * gs; }, sy = function(v){ return gy + gs - v / 10 * gs; };
    D.PARENT.forEach(function(p){
      var qx = p.warm ? sx(5) : sx(0), qy = p.demand ? sy(10) : sy(5), on = p === st;
      g.push('<rect x="' + qx + '" y="' + qy + '" width="' + (gs / 2) + '" height="' + (gs / 2) + '" class="dv-quad' + (on ? ' is-on' : '') + '"/>');
      // The dot sat on its own quadrant's name ("Aut●ritative"): that name moves to the half of the quadrant the dot is not in.
      var ly = qy + gs / 4 + 4;
      if(on && !o.blank) ly = sy(d) - qy < gs / 4 ? qy + gs / 2 - 12 : qy + 20;
      g.push('<text class="dv-quad-t' + (on ? ' is-on' : '') + '" x="' + (qx + gs / 4) + '" y="' + ly + '" text-anchor="middle">' + p.name + '</text>');
    });
    g.push('<rect x="' + gx + '" y="' + gy + '" width="' + gs + '" height="' + gs + '" class="dv-gridbox"/>');
    g.push('<text class="dv-axl" x="' + (gx + gs / 2) + '" y="' + (gy + gs + 24) + '" text-anchor="middle">Warmth →</text>');
    g.push('<text class="dv-axl" transform="translate(' + (gx - 14) + ',' + (gy + gs / 2) + ') rotate(-90)" text-anchor="middle">Demands and rules →</text>');
    if(o.blank) return { svg: g.join(''), grid: { x: gx, y: gy, s: gs } };
    g.push('<circle class="dv-dot" cx="' + sx(w) + '" cy="' + sy(d) + '" r="11"/>');
    // scene: parent and teen with a speech bubble
    var sX = phone ? 8 : gx + gs + 36, sY = phone ? gy + gs + 40 : 14, sW = phone ? W - 16 : W - sX - 10, sH = phone ? H - sY - 8 : H - 28;
    if(sW > 120 && sH > 120){
      g.push('<rect x="' + sX + '" y="' + sY + '" width="' + sW + '" height="' + sH + '" rx="14" class="dv-room"/>');
      var floor = sY + sH - 12, hh = Math.min(sH * 0.62, sW * 0.7);
      g.push('<rect x="' + sX + '" y="' + floor + '" width="' + sW + '" height="12" class="dv-floor"/>');
      var px = sX + sW * 0.3, tx = sX + sW * 0.7;
      g.push(person({ x: px, y: floor, h: hh, age: 42, skin: SKIN[0], hair: '#6B4A2E', hairStyle: 'bun', shirt: 'var(--dv-shirt2)', pose: st.id === 'uninvolved' ? 'phone' : st.id === 'authoritarian' ? 'point' : st.id === 'permissive' ? 'reach' : 'hold', facing: 1, face: st.id === 'authoritarian' ? 'angry' : st.id === 'uninvolved' ? 'neutral' : 'smile', look: st.id === 'uninvolved' ? null : null,
        prop: st.id === 'uninvolved' ? function(p){ return '<rect x="' + (p.hand[0] - p.R * 0.18) + '" y="' + (p.hand[1] - p.R * 0.45) + '" width="' + (p.R * 0.36) + '" height="' + (p.R * 0.62) + '" rx="' + (p.R * 0.08) + '" class="dv-phone"/>'; } : null }));
      g.push(person({ x: tx, y: floor, h: hh * 0.92, age: 15, skin: SKIN[0], hair: '#6B4A2E', shirt: 'var(--dv-kid)', pose: st.id === 'authoritarian' ? 'cross' : 'stand', facing: -1, face: st.id === 'authoritarian' ? 'sad' : st.id === 'uninvolved' ? 'worried' : 'smile' }));
      var fs = phone ? 12.5 : 13.5, bw = sW - 24, bx = sX + 12, byy = sY + 12, lines = wrap(SAYS[st.id], bw - 24, fs + 1);
      var bh = 14 + lines.length * (fs + 4.5);
      g.push('<rect x="' + bx + '" y="' + byy + '" width="' + bw + '" height="' + bh + '" rx="10" class="dv-bubble"/><path d="M' + (px + 6) + ' ' + (byy + bh) + ' l8 12 l6 -12 Z" class="dv-bubble"/>');
      lines.forEach(function(l, i){ g.push('<text class="dv-speech" font-size="' + fs + '" x="' + (bx + 10) + '" y="' + (byy + 20 + i * (fs + 4.5)) + '">' + esc(l) + '</text>'); });
    }
    return { svg: g.join(''), grid: { x: gx, y: gy, s: gs } };
  }
  function wrap(t, w, size){
    var words = String(t).split(' '), out = [], cur = '';
    words.forEach(function(x){ var n = cur ? cur + ' ' + x : x; if(textW(n, size, 700) > w && cur){ out.push(cur); cur = x; } else cur = n; });
    if(cur) out.push(cur); return out;
  }

  /* --------------------------------------------------- aging mind */
  function agingScene(a, W, H){
    var phone = W < 560, g = [], A = Math.max(20, a);
    var pw = phone ? W - 16 : W * 0.34, gx = phone ? 44 : pw + 64, gy = phone ? Math.round(H * 0.46) : 24, gw = W - gx - (phone ? 30 : 16), gh = phone ? H - gy - 74 : H - gy - 48;
    var sceneH = phone ? gy - 30 : H - 16;
    g.push(lifeScene(A, 8, 8, pw, sceneH, phone));
    var sx = function(v){ return gx + (v - 20) / 70 * gw; }, sy = function(v){ return gy + gh - (v - 30) / 110 * gh; };
    for(var t = 20; t <= 90; t += 10) g.push('<line class="dv-grid" x1="' + sx(t) + '" x2="' + sx(t) + '" y1="' + gy + '" y2="' + (gy + gh) + '"/><text class="dv-tick" x="' + sx(t) + '" y="' + (gy + gh + 15) + '" text-anchor="middle">' + t + '</text>');
    var ptsC = [], ptsF = [];
    for(var k = 20; k <= 90; k += 1){ ptsC.push(sx(k).toFixed(1) + ',' + sy(D.crystallized(k)).toFixed(1)); ptsF.push(sx(k).toFixed(1) + ',' + sy(D.fluid(k)).toFixed(1)); }
    g.push('<polyline class="dv-cry" points="' + ptsC.join(' ') + '"/><polyline class="dv-flu" points="' + ptsF.join(' ') + '"/>');
    g.push('<line class="dv-axis" x1="' + gx + '" x2="' + (gx + gw) + '" y1="' + (gy + gh) + '" y2="' + (gy + gh) + '"/><line class="dv-axis" x1="' + gx + '" x2="' + gx + '" y1="' + gy + '" y2="' + (gy + gh) + '"/>');
    g.push('<text class="dv-tick" x="' + gx + '" y="' + (gy + gh + 30) + '">Age (years)</text>');
    g.push('<text class="dv-lab dv-c1-t" x="' + (sx(22)) + '" y="' + (sy(D.crystallized(36)) - 14) + '" text-anchor="start">Crystallized: knowledge, words</text>');
    g.push('<text class="dv-lab dv-c2-t" x="' + (sx(22)) + '" y="' + (sy(D.fluid(30)) + (phone ? 24 : 28)) + '" text-anchor="start">Fluid: new problems, speed</text>');
    g.push('<line class="dv-mark" x1="' + sx(A) + '" x2="' + sx(A) + '" y1="' + gy + '" y2="' + (gy + gh) + '"/><circle class="dv-pt1" cx="' + sx(A) + '" cy="' + sy(D.crystallized(A)) + '" r="6"/><circle class="dv-pt2" cx="' + sx(A) + '" cy="' + sy(D.fluid(A)) + '" r="6"/>');
    g.push('<text class="dv-note" x="' + gx + '" y="' + (gy - 8) + '">A sketch of the usual pattern, not data. People vary a lot.</text>');
    return g.join('');
  }


  /* ================================================================ tools v2 Explore */
  function r1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tx(x, y, s, cls, anchor, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function pill(x, y, s, cls, fs, anchor){
    fs = fs || 13; var w = Math.ceil(textW(s, fs, 800)) + 16, h = fs + 11, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="dv2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, s, '', 'middle', ' font-size="' + fs + '"') + '</g>', w: w, h: h, x0: x0 };
  }
  function bubble(x, y, s, fs, maxW, tailX, tailY, cls){
    var lh = Math.round(fs * 1.5) + 4, lines = wrap(s, maxW - 22, fs), w = Math.min(maxW, Math.max.apply(null, lines.map(function(l){ return textW(l, fs, 700); })) + 24), h = 12 + lines.length * lh;
    var x0 = x - w / 2, out = '<g class="dv2-bub ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="12"/>';
    if(tailX != null) out += '<path d="M' + r1(clamp(tailX, x0 + 14, x0 + w - 24)) + ' ' + r1(y + h - 1) + ' l10 0 L' + r1(tailX) + ' ' + r1(tailY) + ' Z"/>';
    lines.forEach(function(l, i){ out += tx(x0 + 12, y + 8 + fs + i * lh, l, 'dv2-say', 'start', ' font-size="' + fs + '"'); });
    return { svg: out + '</g>', w: w, h: h };
  }
  var TABS = [{ value: 'think', label: 'Thinking', short: 'Thinking' }, { value: 'stages', label: 'Life stages', short: 'Stages' }, { value: 'attach', label: 'Attachment', short: 'Attach' }, { value: 'parent', label: 'Parenting', short: 'Parenting' }];
  var PURPOSE = { think: 'See how a person reasons at each age.', stages: 'See the social question each age brings.', attach: 'See how a toddler greets a returning parent.', parent: 'See how warmth and rules make a style.' };
  var PHASES = ['with', 'away', 'back'];
  // Piaget's stages as textbooks print the ages (the model's bands end where the next begins)
  var RANGE = {}; D.PIAGET.forEach(function(p){ RANGE[p.id] = p.range; });
  var WITH = { secure: ['smile', 'play', 1, 0, 1], avoidant: ['neutral', 'play', 1, 0, 1], anxious: ['worried', 'stand', 0, 1, 0], disorganized: ['worried', 'freeze', 0, 1, 0] };
  var WITH_NOTE = { secure: 'Plays, checking back with the parent', avoidant: 'Plays alone, seldom checks on the parent', anxious: 'Stays close, explores little', disorganized: 'Confused: comes near, then pulls away' };

  function explore2(app, data, ctx, K){
    var X = data.explore || {};
    var startI = AGES.indexOf(X.startAge != null ? X.startAge : 5); if(startI < 0) startI = 10;
    var st = { tab: 'think', mode: 'explore', ai: startI, age: AGES[startI], style: 'secure', phase: 0, w: 8, d: 8 };
    var hashTab = (location.hash.match(/^#(thinking|stages|attachment|parenting)\b/) || [])[1];
    if(hashTab) st.tab = { thinking: 'think', stages: 'stages', attachment: 'attach', parenting: 'parent' }[hashTab];
    var A = { raf: 0, shown: st.age, f: 1, pf: 1 }, G = null;

    var stage = document.createElement('div'); stage.className = 'dv2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS.map(function(t){ return { value: t.value, label: t.label, short: t.short }; }), onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'dv2-scene';
    sceneBox.innerHTML = '<svg class="dv2-svg dv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="dv2-static"></g><g class="dv2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gStatic = svg.querySelector('.dv2-static'), gDyn = svg.querySelector('.dv2-dyn');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'dv2-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'dv2-side';
    var player = K.player({ min: 0, max: AGES.length - 1, speed: 2.4, get: function(){ return st.ai; }, set: function(v){ setAge(Math.round(v), true); },
      before: function(){ hideCue(true); }, onEnd: function(){ cause.take(st.tab === 'think' ? 'Thinking changes in stages; past 20, knowledge holds while speed slips.' : 'Each age brings its own social question.'); },
      labels: { play: 'Watch a life', again: 'Watch again' } });
    player.el.classList.add('is-sm'); side.appendChild(player.el);
    lines.appendChild(side);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- controls on the picture */
    var agePath = K.handle(layer, { key: 'appsych-dev-age', label: 'Age', value: st.ai, min: 0, max: AGES.length - 1, step: 1, chip: false,
      at: function(v){ return G && G.path ? [pathX(AGES[Math.round(v)]), G.path.y] : [0, 0]; },
      pick: function(x){ if(!G || !G.path) return null; var best = 0, bd = 1e9; AGES.forEach(function(a, i){ var d = Math.abs(pathX(a) - x); if(d < bd){ bd = d; best = i; } }); return best; },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Age ' + ageWords(AGES[Math.round(v)]); },
      tag: function(v){ return 'Age ' + ageWords(AGES[Math.round(v)]); }, tagSide: function(){ return 'up'; },
      bounds: function(){ return G && G.path ? [G.path.x0 - 10, 0, G.path.x1 + 10, G.H] : [0, 0, 1, 1]; },
      onStart: function(){ hideCue(true); if(player.playing()) player.stop(); },
      onInput: function(v){ tourDid('age'); setAge(Math.round(v), false); } });
    var doorTap = K.tap(layer, { key: 'appsych-dev-door', label: 'Parent leaves', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('door'); nextPhase(); } });
    var styleTaps = D.ATTACH.map(function(a){ var t = K.tap(layer, { key: null, label: a.name + ' pattern', box: [0, 0, 10, 10], pressed: a.id === st.style, chip: false, onClick: function(){ hideCue(true); tourDid('style'); setStyle(a.id); } }); t.el.classList.add('dv2-chip'); return t; });
    var dot = K.handle(layer, { key: 'appsych-dev-dot', label: 'Warmth and rules', value: st.w * 11 + st.d, min: 0, max: 120, step: 1, chip: false,
      at: function(v){ return G && G.grid ? gridPt(Math.floor(v / 11), v % 11) : [0, 0]; },
      pick: function(x, y){ if(!G || !G.grid) return null; var g = G.grid, w = Math.round(clamp((x - g.x) / g.s * 10, 0, 10)), d = Math.round(clamp((g.y + g.s - y) / g.s * 10, 0, 10)); return w * 11 + d; },
      keys: function(v, key){ var w = Math.floor(v / 11), d = v % 11; if(key === 'ArrowRight') w = Math.min(10, w + 1); else if(key === 'ArrowLeft') w = Math.max(0, w - 1); else if(key === 'ArrowUp') d = Math.min(10, d + 1); else if(key === 'ArrowDown') d = Math.max(0, d - 1); else return undefined; return w * 11 + d; },
      dir: function(){ return 45; }, valuetext: function(v){ var w = Math.floor(v / 11), d = v % 11; return 'Warmth ' + w + ', rules ' + d + ': ' + D.parentStyle(w, d).name; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('dot'); st.w = Math.floor(v / 11); st.d = v % 11; paint(); sayParent(); } });

    /* ================================================================ geometry */
    function pathX(a){ var p = G.path; return p.x0 + (p.x1 - p.x0) * Math.sqrt(clamp(a, 0, 90) / 90); }
    function gridPt(w, d){ var g = G.grid; return [g.x + g.s * w / 10, g.y + g.s - g.s * d / 10]; }
    function geo(W, H){
      var g = { W: W, H: H, ph: W < 560, tab: st.tab }, pad = g.ph ? 10 : 20; g.pad = pad;
      if(st.tab === 'think' || st.tab === 'stages'){
        g.path = { x0: pad + (g.ph ? 22 : 40), x1: W - pad - (g.ph ? 22 : 40), y: H - (g.ph ? 34 : 40) };
        g.floor = g.path.y - (g.ph ? 70 : 78);
        g.room = [0, 0, W, g.floor + 26];
      } else if(st.tab === 'attach'){
        g.floor = H - (g.ph ? 70 : 64);
        g.chips = g.ph ? 46 : 56;
        g.door = [pad + (g.ph ? 6 : 30), g.floor - Math.min(H * 0.52, g.ph ? 220 : 300), g.ph ? 56 : 78, Math.min(H * 0.52, g.ph ? 220 : 300)];
        g.adultH = Math.min(g.door[3] * 0.98, g.ph ? 210 : 290); g.kidH = g.adultH * 0.46;
      } else {
        if(g.ph){ g.grid = { x: 64, y: H - 250, s: Math.min(W - 100, 200) }; g.kitchen = [0, 0, W, H - 286]; }
        else { var s = Math.min(H - 150, W * 0.3, 300); g.grid = { x: W - pad - s - 30, y: (H - s) / 2 - 6, s: s }; g.kitchen = [0, 0, W - s - 2 * pad - 90, H]; }
      }
      return g;
    }

    /* ================================================================ drawing */
    var DEFS = '<defs><filter id="dv2f-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-opacity=".18"/></filter></defs>';
    function drawStatic(){
      var g = G, out = [DEFS];
      if(g.path){
        // the age path: a road of years under the room, ticks at the usual stage edges
        var p = g.path;
        out.push('<rect class="dv2-ground" x="0" y="' + r1(g.floor + 26) + '" width="' + g.W + '" height="' + r1(g.H - g.floor - 26) + '"/>');
        out.push('<line class="dv2-road" x1="' + r1(p.x0) + '" y1="' + r1(p.y) + '" x2="' + r1(p.x1) + '" y2="' + r1(p.y) + '"/>');
        var ticks = g.W < 700 ? [0, 2, 7, 12, 20, 40, 65, 90] : [0, 1, 2, 3, 6, 7, 12, 20, 40, 65, 90];
        ticks.forEach(function(t){ var x = pathX(t); out.push('<line class="dv2-rt" x1="' + r1(x) + '" y1="' + r1(p.y - 6) + '" x2="' + r1(x) + '" y2="' + r1(p.y + 6) + '"/>' + tx(x, p.y + 22, String(t), 'dv2-tick', 'middle')); });
        out.push(tx(p.x0 - (g.ph ? 14 : 30), p.y + 5, g.ph ? '' : 'Age', 'dv2-axt', 'end'));
      }
      if(st.tab === 'attach'){
        out.push('<rect class="dv-room" x="0" y="0" width="' + g.W + '" height="' + r1(g.floor) + '"/><rect class="dv-floor" x="0" y="' + r1(g.floor) + '" width="' + g.W + '" height="' + r1(g.H - g.floor) + '"/>');
        out.push('<rect class="dv2-rug" x="' + r1(g.W * 0.3) + '" y="' + r1(g.floor + 8) + '" width="' + r1(g.W * 0.5) + '" height="' + r1(g.ph ? 20 : 26) + '" rx="12"/>');
        // a chair for the stranger on the right
        var cxs = g.W - g.pad - (g.ph ? 40 : 80);
        out.push(chair(cxs, g.floor, g.adultH * 0.3, 1));
      }
      if(st.tab === 'parent'){
        var k = g.kitchen;
        out.push('<rect class="dv2-kwall" x="' + r1(k[0]) + '" y="' + r1(k[1]) + '" width="' + r1(k[2]) + '" height="' + r1(k[3]) + '"/>');
        var fl = k[3] - (g.ph ? 26 : 40);
        out.push('<rect class="dv-floor" x="' + r1(k[0]) + '" y="' + r1(fl) + '" width="' + r1(k[2]) + '" height="' + r1(k[3] - fl) + '"/>');
        var clockX = k[0] + k[2] * 0.5, clockY = g.ph ? 30 : 56, cr = g.ph ? 16 : 22;
        out.push('<circle class="dv2-clock" cx="' + r1(clockX) + '" cy="' + r1(clockY) + '" r="' + cr + '"/><line class="dv2-hand" x1="' + r1(clockX) + '" y1="' + r1(clockY) + '" x2="' + r1(clockX) + '" y2="' + r1(clockY - cr * 0.7) + '"/><line class="dv2-hand" x1="' + r1(clockX) + '" y1="' + r1(clockY) + '" x2="' + r1(clockX - cr * 0.5) + '" y2="' + r1(clockY + cr * 0.1) + '"/>');
        out.push(tx(clockX + cr + 8, clockY + 5, '9:50 p.m.', 'dv2-tick', 'start'));
        // the notepad with the grid
        var gr = g.grid, np = 22;
        out.push('<rect class="dv2-pad" x="' + r1(gr.x - np - 26) + '" y="' + r1(gr.y - np - 18) + '" width="' + r1(gr.s + 2 * np + 26) + '" height="' + r1(gr.s + 2 * np + 46) + '" rx="10" filter="url(#dv2f-sh)"/>');
        D.PARENT.forEach(function(p){ var qx = p.warm ? gr.x + gr.s / 2 : gr.x, qy = p.demand ? gr.y : gr.y + gr.s / 2; out.push('<rect class="dv2-quad is-' + p.id + '" x="' + r1(qx) + '" y="' + r1(qy) + '" width="' + r1(gr.s / 2) + '" height="' + r1(gr.s / 2) + '"/>'); });
        out.push('<rect class="dv2-gridbox" x="' + r1(gr.x) + '" y="' + r1(gr.y) + '" width="' + r1(gr.s) + '" height="' + r1(gr.s) + '"/>');
        out.push(tx(gr.x + gr.s / 2, gr.y + gr.s + 24, 'Warmth →', 'dv2-axt', 'middle'));
        out.push('<text class="dv2-axt" transform="translate(' + r1(gr.x - 14) + ',' + r1(gr.y + gr.s / 2) + ') rotate(-90)" text-anchor="middle">Rules and demands →</text>');
      }
      gStatic.innerHTML = out.join('');
    }
    // Thinking: the task for the stage at the drawn age, and the person's answer
    function taskSvg(a, fx, fy, full, ph){
      var out = [], say = null, stg = D.stageAt(D.PIAGET, a).id;
      if(a >= 20) return { svg: '', say: null, stg: 'adult' };
      var tx0 = fx + full * (ph ? 0.36 : 0.42);
      if(stg === 'sensorimotor'){
        // a toy, then a cloth over it; the baby reaches for the cloth only once object permanence develops (about 8 months)
        var finds = a >= 0.75, s = Math.max(16, full * 0.1), cx = tx0, cy = fy;
        out.push('<path class="dv2-cloth" d="M' + r1(cx - s * 1.1) + ' ' + r1(cy) + ' Q' + r1(cx - s * 0.9) + ' ' + r1(cy - s * 1.3) + ' ' + r1(cx) + ' ' + r1(cy - s * 1.35) + ' Q' + r1(cx + s * 0.9) + ' ' + r1(cy - s * 1.3) + ' ' + r1(cx + s * 1.1) + ' ' + r1(cy) + ' Z"/>');
        if(finds) out.push('<path class="dv2-cloth-lift" d="M' + r1(cx + s * 0.2) + ' ' + r1(cy - s * 1.3) + ' q' + r1(-s * 0.5) + ' ' + r1(-s * 0.4) + ' ' + r1(-s * 0.9) + ' ' + r1(-s * 0.2) + '"/>', toyBlocks(cx + s * 0.3, cy, s * 0.55, 1));
        say = finds ? { t: 'Lifts the cloth to find the toy', who: 'act' } : { t: 'Toy hidden: stops looking for it', who: 'act' };
        return { svg: out.join(''), say: say, stg: stg, finds: finds };
      }
      if(stg === 'preoperational' || stg === 'concrete'){
        // conservation of liquid: a short wide glass and a tall thin one with the same juice
        var gw = Math.max(20, full * 0.12), gh = gw * 1.1, x1 = tx0 - gw * 0.9, x2 = tx0 + gw * 0.9, fill = 0.7;
        out.push('<rect class="dv2-table" x="' + r1(tx0 - gw * 2.2) + '" y="' + r1(fy - full * 0.3) + '" width="' + r1(gw * 4.4) + '" height="8" rx="3"/>');
        var ty = fy - full * 0.3;
        out.push('<rect class="dv2-juice" x="' + r1(x1 - gw / 2 + 2) + '" y="' + r1(ty - gh * fill) + '" width="' + r1(gw - 4) + '" height="' + r1(gh * fill) + '"/><rect class="dv2-glass" x="' + r1(x1 - gw / 2) + '" y="' + r1(ty - gh) + '" width="' + r1(gw) + '" height="' + r1(gh) + '" rx="2"/>');
        var tw2 = gw * 0.5, th = gh * 2.2;
        out.push('<rect class="dv2-juice" x="' + r1(x2 - tw2 / 2 + 2) + '" y="' + r1(ty - th * fill) + '" width="' + r1(tw2 - 4) + '" height="' + r1(th * fill) + '"/><rect class="dv2-glass" x="' + r1(x2 - tw2 / 2) + '" y="' + r1(ty - th) + '" width="' + r1(tw2) + '" height="' + r1(th) + '" rx="2"/>');
        say = stg === 'preoperational' ? { t: '“The tall one has more!”', who: 'kid' } : { t: '“The same. You just poured it.”', who: 'kid' };
        return { svg: out.join(''), say: say, stg: stg };
      }
      // formal: a balance problem reasoned as a hypothesis
      var bw = Math.max(70, full * 0.42), by = fy - full * 0.34, bx = tx0;
      out.push('<rect class="dv2-table" x="' + r1(bx - bw * 0.7) + '" y="' + r1(fy - full * 0.24) + '" width="' + r1(bw * 1.4) + '" height="8" rx="3"/>');
      out.push('<path class="dv2-fulcrum" d="M' + r1(bx) + ' ' + r1(by) + ' l-10 ' + r1(fy - full * 0.24 - by) + ' h20 z"/><line class="dv2-beam" x1="' + r1(bx - bw / 2) + '" y1="' + r1(by) + '" x2="' + r1(bx + bw / 2) + '" y2="' + r1(by) + '"/>');
      out.push('<rect class="dv2-wt" x="' + r1(bx - bw * 0.42) + '" y="' + r1(by - 18) + '" width="16" height="16" rx="2"/><rect class="dv2-wt" x="' + r1(bx + bw * 0.12) + '" y="' + r1(by - 14) + '" width="12" height="12" rx="2"/><rect class="dv2-wt" x="' + r1(bx + bw * 0.12) + '" y="' + r1(by - 26) + '" width="12" height="12" rx="2"/>');
      say = { t: '“If I move this weight out, then that side should drop. Let me test it.”', who: 'kid' };
      return { svg: out.join(''), say: say, stg: stg };
    }
    function personAt(a, x, y, h, extra){
      var o = { x: x, y: y, h: h, age: a, skin: ME.skin, hair: ME.hair, hairStyle: a >= 62 ? 'bald' : 'short', gray: a >= 55, face: 'smile', glasses: a >= 45 };
      if(a < 1.5){ o.pose = 'baby'; o.h = h * (a < 0.5 ? 0.85 : 1); o.shirt = 'var(--dv-kid)'; }
      else if(a < 12){ o.shirt = 'var(--dv-kid)'; o.pants = 'var(--dv-kidpants)'; o.pose = 'stand'; }
      else o.pose = a >= 75 ? 'cane' : 'stand';
      for(var k in (extra || {})) o[k] = extra[k];
      return person(o);
    }
    function paintThink(){
      var g = G, a = A.shown, out = [], ph = g.ph, floor = g.floor;
      out.push(room(0, 0, g.W, g.floor + 26, floor, ph));
      var full = (floor - (ph ? 70 : 60)) * 0.86, hgt = full * heightAt(a), px = g.W * (ph ? 0.3 : 0.34);
      if(a < 1.5) hgt = full * (a < 0.5 ? 0.3 : 0.36);
      var task = taskSvg(a, px, floor, full, ph);
      out.push(task.svg);
      var pose = task.stg === 'sensorimotor' ? (task.finds ? 'baby' : 'baby') : task.stg === 'formal' ? 'point' : task.stg === 'adult' ? (a >= 75 ? 'cane' : 'stand') : 'point';
      out.push(personAt(a, px, floor, hgt, { pose: a < 1.5 ? 'baby' : pose, look: task.stg === 'sensorimotor' && !task.finds ? 'away' : null }));
      var stage = D.stageAt(D.PIAGET, a);
      var nm = a >= 20 ? 'Adult thinking' : stage.name + ' (' + RANGE[stage.id] + ')';
      out.push(pill(g.pad + 4, ph ? 22 : 30, nm, 'is-think is-solid', ph ? 13 : 15, 'start').svg);
      if(task.say){
        var topY = floor - hgt - (ph ? 70 : 84);
        if(task.say.who === 'act') out.push(pill(px + (ph ? 40 : 70), floor - hgt - 22, task.say.t, 'is-ink', ph ? 12 : 14, 'start').svg);
        else out.push(bubble(Math.min(g.W - g.pad - (ph ? 110 : 160), px + (ph ? 70 : 110)), Math.max(ph ? 40 : 52, topY), task.say.t, ph ? 13 : 15, ph ? 200 : 300, px + hgt * 0.08, floor - hgt * 0.86).svg);
      }
      if(a >= 20){
        // the aging mind: a bookshelf of knowledge (crystallized) and a stopwatch's speed (fluid), from the sketch's curves
        var c = (D.crystallized(a) - 30) / 110, f = (D.fluid(a) - 30) / 110, bx = g.W * (ph ? 0.58 : 0.6), bw = ph ? 54 : 84, maxH = floor - (ph ? 90 : 110), gap = ph ? 22 : 40;
        [['Knowledge', 'crystallized', c, 'is-cry'], ['Speed', 'fluid', f, 'is-flu']].forEach(function(b, i){
          var x = bx + i * (bw + gap), h = maxH * clamp(b[2], 0, 1), y = floor - h;
          out.push('<rect class="dv2-barbg" x="' + r1(x) + '" y="' + r1(floor - maxH) + '" width="' + bw + '" height="' + r1(maxH) + '" rx="6"/>');
          out.push('<rect class="dv2-bar ' + b[3] + '" x="' + r1(x + 4) + '" y="' + r1(y) + '" width="' + (bw - 8) + '" height="' + r1(Math.max(0, h - 2)) + '" rx="4"/>');
          if(i === 0) for(var j = 0; j < Math.floor(h / 22); j++) out.push('<rect class="dv2-book" x="' + r1(x + 8 + (j % 3) * 4) + '" y="' + r1(floor - 22 * (j + 1)) + '" width="' + (bw - 22) + '" height="16" rx="2"/>');
          out.push(tx(x + bw / 2, floor + 18, b[0], 'dv2-axt', 'middle') + tx(x + bw / 2, floor - maxH - 8, '(' + b[1] + ')', 'dv2-tick', 'middle'));
        });
      }
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'A person at age ' + ageWords(a) + '. ' + (task.say ? task.say.t : '') + (a >= 20 ? ' Knowledge (crystallized) ' + Math.round((D.crystallized(a) - 30) / 1.1) + '%, speed (fluid) ' + Math.round((D.fluid(a) - 30) / 1.1) + '% of the scale.' : ''));
      return task;
    }
    function paintStages(){
      var g = G, a = A.shown, out = [];
      out.push(lifeScene(a, 0, 0, g.W, g.floor + 26 + 30, g.ph));
      var e = D.stageAt(D.ERIKSON, a);
      out.push(pill(g.pad + 4, g.ph ? 22 : 30, e.name, 'is-self is-solid', g.ph ? 13 : 15, 'start').svg);
      out.push(bubble(g.W * (g.ph ? 0.62 : 0.66), g.ph ? 44 : 60, e.q, g.ph ? 13 : 16, g.ph ? 190 : 280, null, null, 'is-q').svg);
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'The person at age ' + ageWords(a) + ': ' + e.name + '. ' + e.q);
    }
    function paintAttach(){
      var g = G, out = [], s = st.style, ph = PHASES[st.phase], R = REUNION[s], k = ph === 'with' ? WITH[s] : R.k[st.phase === 1 ? 1 : 2];
      var face = k[0], pose = k[1], sitting = !!k[2], toDoor = !!k[3], playing = !!k[4];
      var d = g.door, open = ph !== 'away' && A.pf < 1;
      out.push('<rect class="dv-door' + (open ? ' is-open' : '') + '" x="' + r1(d[0]) + '" y="' + r1(d[1]) + '" width="' + r1(d[2]) + '" height="' + r1(d[3]) + '" rx="4"/><circle class="dv-knob" cx="' + r1(d[0] + d[2] * 0.8) + '" cy="' + r1(d[1] + d[3] * 0.52) + '" r="3"/>');
      out.push(tx(d[0] + d[2] / 2 - 6, d[1] - 40, ph === 'away' ? 'Parent returns' : ph === 'with' ? 'Parent leaves' : 'Start again', 'dv2-act', 'start'));
      // the parent: by the toddler, gone, or coming back through the door (animated)
      var parX = d[0] + d[2] + g.adultH * 0.3, f = ease(A.pf), parentIn = ph !== 'away';
      var px = ph === 'with' ? parX + (d[0] + d[2] * 0.5 - parX) * (A.leaving ? f : 0) : ph === 'back' ? d[0] + d[2] * 0.5 + (parX - d[0] - d[2] * 0.5) * f : null;
      // the stranger, seated on the right the whole time
      var sx = g.W - g.pad - (g.ph ? 40 : 80);
      out.push(person({ x: sx, y: g.floor, h: g.adultH * 0.95, age: 45, skin: SKIN[3], hair: '#1E1A16', hairStyle: 'short', shirt: 'var(--dv-pants)', pose: 'sit', facing: -1, face: 'smile' }));
      if(!g.ph) out.push(tx(sx, g.floor - g.adultH - 4, 'Stranger', 'dv2-tick', 'middle'));
      var kidX = ph === 'back' && (s === 'secure' || s === 'anxious') ? parX + g.adultH * 0.3 : ph === 'back' && s === 'disorganized' ? parX + g.adultH * 0.45 : ph === 'with' && toDoor ? parX + g.adultH * 0.32 : g.W * 0.56;
      var fc = (ph === 'back' && s !== 'avoidant') || (ph === 'with' && toDoor) ? -1 : ph === 'away' && toDoor ? -1 : 1;
      if(ph === 'back' && s === 'avoidant') fc = 1;
      var bs = Math.max(9, g.kidH * 0.17);
      if(playing) out.push(toyBlocks(kidX + fc * g.kidH * 0.55, g.floor, bs, 2), toyBlocks(kidX + fc * g.kidH * 0.8, g.floor, bs, 1));
      else out.push(toyBlocks(g.W * 0.76, g.floor, bs, 2));
      if(px != null && !(A.leaving && A.pf >= 1)) out.push(person({ x: px, y: g.floor, h: g.adultH, age: 32, skin: SKIN[2], hair: '#2A1C14', hairStyle: 'long', shirt: 'var(--dv-shirt2)', pose: A.leaving ? 'away' : ph === 'back' && s !== 'disorganized' ? 'hold' : 'stand', facing: A.leaving ? -1 : 1, face: 'smile', look: A.leaving ? 'away' : null }));
      // the toddler reacts once the parent has left or is back (not before: the reaction follows the event)
      var reactNow = A.pf >= 1, kk = reactNow ? k : WITH[s];
      out.push(person({ x: kidX, y: g.floor, h: g.kidH, age: 1.6, skin: SKIN[2], hair: '#2A1C14', shirt: 'var(--dv-kid)', pants: 'var(--dv-kidpants)', pose: reactNow ? pose : WITH[s][1], face: reactNow ? face : WITH[s][0], facing: fc, look: reactNow && ph === 'back' && s === 'disorganized' ? 'away' : null, floor: reactNow ? sitting : !!WITH[s][2] }));
      var topK = g.floor - g.kidH - 8;
      if(reactNow && face === 'cry') out.push('<g class="dv-sob">' + [0, 1].map(function(j){ return '<path d="M' + r1(kidX - g.kidH * 0.32 - j * 6) + ' ' + r1(topK - j * 5) + ' l-6 -5 M' + r1(kidX + g.kidH * 0.32 + j * 6) + ' ' + r1(topK - j * 5) + ' l6 -5"/>'; }).join('') + '</g>');
      if(reactNow && ph === 'back' && s === 'secure') out.push('<path class="dv-heart" transform="translate(' + r1((kidX + parX) / 2) + ' ' + r1(g.floor - g.adultH * 0.7) + ') scale(' + r1(g.kidH / 90) + ')" d="M0 6 C-14 -6 -8 -16 0 -9 C8 -16 14 -6 0 6 Z"/>');
      // what the toddler is doing, named once it is drawn
      var note = !reactNow ? '' : ph === 'with' ? WITH_NOTE[s] : R.note[st.phase === 1 ? 1 : 2];
      var nw = textW(note || '', g.ph ? 12 : 14, 800) / 2 + 12, nx0 = g.ph ? nw + 6 : Math.max(nw + 6, d[0] + d[2] / 2 - 6 + textW(ph === 'away' ? 'Parent returns' : ph === 'with' ? 'Parent leaves' : 'Start again', 13, 800) + nw + 12);
      if(note) out.push(pill(clamp(kidX, nx0, g.W - nw - 6), g.floor - g.adultH - (g.ph ? 24 : 34), note, ph === 'back' ? 'is-attach is-solid' : 'is-ink', g.ph ? 12 : 14).svg);
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'A playroom: a toddler, a parent, a stranger in a chair. Pattern: ' + D.ATTACH.filter(function(x){ return x.id === s; })[0].name + '. ' + (ph === 'with' ? 'The parent is in the room.' : ph === 'away' ? 'The parent has left.' : 'The parent is back.') + (note ? ' The toddler: ' + note.toLowerCase() + '.' : ''));
    }
    function paintParent(){
      var g = G, out = [], w = st.w, d = st.d, P = D.parentStyle(w, d), k = g.kitchen, ph = g.ph, fl = k[3] - (ph ? 26 : 40);
      var hh = Math.min(k[3] * (ph ? 0.6 : 0.58), k[2] * 0.6, ph ? k[3] - 26 - 96 : 9999), px = k[0] + k[2] * 0.3, tx2 = k[0] + k[2] * 0.68;
      // the table
      out.push('<rect class="dv2-table" x="' + r1(k[0] + k[2] * 0.36) + '" y="' + r1(fl - hh * 0.42) + '" width="' + r1(k[2] * 0.24) + '" height="10" rx="3"/><line class="dv2-tleg" x1="' + r1(k[0] + k[2] * 0.48) + '" y1="' + r1(fl - hh * 0.42) + '" x2="' + r1(k[0] + k[2] * 0.48) + '" y2="' + r1(fl) + '"/>');
      out.push(person({ x: px, y: fl, h: hh, age: 42, skin: SKIN[0], hair: '#6B4A2E', hairStyle: 'bun', shirt: 'var(--dv-shirt2)', pose: P.id === 'uninvolved' ? 'phone' : P.id === 'authoritarian' ? 'point' : P.id === 'permissive' ? 'reach' : 'hold', facing: 1, face: P.warm ? 'smile' : 'neutral',
        prop: P.id === 'uninvolved' ? function(p){ return '<rect x="' + (p.hand[0] - p.R * 0.18) + '" y="' + (p.hand[1] - p.R * 0.45) + '" width="' + (p.R * 0.36) + '" height="' + (p.R * 0.62) + '" rx="' + (p.R * 0.08) + '" class="dv-phone"/>'; } : null }));
      out.push(person({ x: tx2, y: fl, h: hh * 0.92, age: 15, skin: SKIN[0], hair: '#6B4A2E', shirt: 'var(--dv-kid)', pose: P.id === 'authoritarian' ? 'cross' : 'stand', facing: -1, face: P.id === 'authoritarian' ? 'sad' : P.id === 'uninvolved' ? 'worried' : 'smile' }));
      var sayT = SAYS[P.id];
      out.push(bubble(k[0] + k[2] * 0.5, ph ? 52 : 92, sayT, ph ? 13 : 15, Math.min(k[2] - 30, ph ? 320 : 380), px + hh * 0.06, fl - hh * 0.92).svg);
      // the dot's quadrant lit, and the style named in it
      var gr = g.grid;
      out.push('<rect class="dv2-qon" x="' + r1(P.warm ? gr.x + gr.s / 2 : gr.x) + '" y="' + r1(P.demand ? gr.y : gr.y + gr.s / 2) + '" width="' + r1(gr.s / 2) + '" height="' + r1(gr.s / 2) + '"/>');
      D.PARENT.forEach(function(p){ var qx = (p.warm ? gr.x + gr.s / 2 : gr.x) + gr.s / 4, qy = (p.demand ? gr.y : gr.y + gr.s / 2) + gr.s / 4, on = p === P, dp = gridPt(w, d);
        var ly = on && Math.abs(dp[1] - qy) < 26 && Math.abs(dp[0] - qx) < gr.s / 4 ? (dp[1] > qy ? qy - 18 : qy + 22) : qy + 5;
        out.push(tx(qx, ly, p.name, 'dv2-qt' + (on ? ' is-on' : ''), 'middle', ' font-size="' + (ph ? 12 : 13) + '"')); });
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'At the kitchen table at curfew time. Warmth ' + w + ', rules ' + d + ': ' + P.name + '. The parent says: ' + sayT.replace(/[“”]/g, ''));
    }
    function paint(){
      if(!G) return;
      var t = st.tab;
      if(t === 'think'){ paintThink(); agePath.place(); }
      else if(t === 'stages'){ paintStages(); agePath.place(); }
      else if(t === 'attach'){ paintAttach(); placeAttach(); }
      else { paintParent(); dot.place(); }
      causeNow();
    }
    function placeAttach(){
      var g = G, d = g.door;
      doorTap.place([d[0] - 6, d[1] - 6, d[2] + 12, d[3] + 12]);
      doorTap.el.setAttribute('aria-label', st.phase === 0 ? 'Parent leaves the room' : st.phase === 1 ? 'Parent returns' : 'Start again: the parent in the room');
      var n = D.ATTACH.length, cw = g.ph ? (g.W - 2 * g.pad - 3 * 6) / 4 : Math.min(150, (g.W - 2 * g.pad - 24) / 4), x0 = g.ph ? g.pad : g.W - g.pad - n * cw - (n - 1) * 8, y0 = g.ph ? g.H - 52 : g.pad;
      styleTaps.forEach(function(t, i){ t.place([x0 + i * (cw + (g.ph ? 6 : 8)), y0, cw, 44]); t.pressed(D.ATTACH[i].id === st.style); t.el.textContent = ''; var sp = document.createElement('span'); sp.className = 'dv2-chipt'; sp.textContent = g.ph ? ['Secure', 'Avoidant', 'Anxious', 'Disorg.'][i] : D.ATTACH[i].name.replace(' (ambivalent)', ''); t.el.appendChild(sp); });
    }
    function causeNow(){
      var t = st.tab, a = A.shown;
      if(t === 'think'){
        if(a >= 20){ var c = D.crystallized(a), f = D.fluid(a); return cause.set([{ t: 'Age ' + ageWords(a), role: 'ink' }, { t: a < 30 ? 'speed at its peak' : 'knowledge ' + (c >= D.crystallized(a - 5) ? 'still growing' : 'holding') , role: 'cry' }, { t: 'speed ' + (a < 30 ? 'near its best' : 'slowly lower'), role: 'flu' }]); }
        var s = D.stageAt(D.PIAGET, a), say = s.id === 'sensorimotor' ? (a >= 0.75 ? 'finds the hidden toy' : 'stops looking') : s.id === 'preoperational' ? 'says the tall glass has more' : s.id === 'concrete' ? 'knows it is the same' : 'reasons “if… then…”';
        return cause.set([{ t: 'Age ' + ageWords(a), role: 'ink' }, { t: s.name.toLowerCase(), role: 'think' }, { t: say, role: 'think' }]);
      }
      if(t === 'stages'){ var e = D.stageAt(D.ERIKSON, a); return cause.set([{ t: 'Age ' + ageWords(a), role: 'ink' }, { t: e.name.replace('vs.', 'or'), role: 'self' }]); }
      if(t === 'attach'){
        var A2 = D.ATTACH.filter(function(x){ return x.id === st.style; })[0], ph = PHASES[st.phase];
        if(ph === 'with' || A.pf < 1) return cause.set([{ t: A2.name.replace(' (ambivalent)', ''), role: 'attach' }, { t: ph === 'with' ? 'tap the door: parent leaves' : ph === 'away' ? 'the parent leaves' : 'the parent comes back', role: 'ink' }]);
        if(ph === 'away') return cause.set([{ t: 'Parent leaves', role: 'ink' }, { t: A2.leave, role: 'attach' }]);
        return cause.set([{ t: REUNION[st.style].note[2], role: 'attach', say: 'The parent returns: ' + REUNION[st.style].note[2].toLowerCase() }, { t: A2.name.replace(' (ambivalent)', '').toLowerCase(), role: 'attach' }], 'Reunion:');
      }
      var P = D.parentStyle(st.w, st.d);
      cause.set([{ t: 'Warmth ' + st.w + ', rules ' + st.d, role: 'ink' }, { t: P.name.toLowerCase(), role: 'parent' }]);
    }
    function sayParent(){ var P = D.parentStyle(st.w, st.d); say('Warmth ' + st.w + ', rules ' + st.d + ': ' + P.name + '. ' + P.line); }

    /* ---- actions */
    function setAge(i, fromPlay){
      i = clamp(i, 0, AGES.length - 1); if(i === st.ai && !fromPlay) return;
      st.ai = i; st.age = AGES[i]; agePath.value(i);
      cancelAnimationFrame(A.raf);
      var from = A.shown, to = st.age;
      if(K.reduced() || fromPlay || Math.abs(Math.sqrt(to) - Math.sqrt(from)) < 0.5){ A.shown = to; paint(); sayAge(); return; }
      var t0 = performance.now();
      (function fr(t){ var f = ease(clamp((t - t0) / 380, 0, 1)); A.shown = Math.pow(Math.sqrt(from) + (Math.sqrt(to) - Math.sqrt(from)) * f, 2); if(f >= 1) A.shown = to; paint(); if(f < 1) A.raf = requestAnimationFrame(fr); else sayAge(); })(t0);
    }
    function sayAge(){ var a = st.age; if(st.tab === 'think'){ var s = a >= 20 ? 'Adult thinking' : D.stageAt(D.PIAGET, a).name; say('Age ' + ageWords(a) + ': ' + s + '. ' + cause.text()); } else if(st.tab === 'stages'){ var e = D.stageAt(D.ERIKSON, a); say('Age ' + ageWords(a) + ': ' + e.name + '. ' + e.q); } }
    function setStyle(id){ st.style = id; st.phase = 0; A.pf = 1; A.leaving = false; cancelAnimationFrame(A.raf); paint(); say(D.ATTACH.filter(function(x){ return x.id === id; })[0].name + ' pattern. Tap the door to have the parent leave.'); }
    function nextPhase(){
      cancelAnimationFrame(A.raf);
      var leaving = st.phase === 0;
      if(st.phase === 2){ st.phase = 0; A.pf = 1; A.leaving = false; paint(); say('The parent is back in the room. Tap the door to have the parent leave.'); return; }
      A.leaving = leaving; A.pf = 0; st.phase = leaving ? 0 : 2;
      var t0 = performance.now(), D2 = K.reduced() ? 1 : 900;
      (function fr(t){
        A.pf = clamp((t - t0) / D2, 0, 1);
        if(A.pf >= 1 && leaving){ st.phase = 1; A.leaving = false; }
        else if(A.pf >= 1) st.phase = 2;
        paint();
        if(A.pf < 1){ A.raf = requestAnimationFrame(fr); return; }
        var A2 = D.ATTACH.filter(function(x){ return x.id === st.style; })[0];
        if(st.phase === 1) say('The parent leaves. The toddler ' + A2.leave + '.');
        else { say('The parent returns. The toddler ' + A2.back + '. ' + A2.name + ' attachment.'); setTimeout(function(){ if(st.phase === 2 && st.tab === 'attach') cause.take('The reunion, not the crying, tells the pattern.'); }, 1500); }
      })(t0);
    }

    /* ---- cue, tour, tabs */
    var CUE = {
      think: { text: 'Drag the age', at: function(){ return G && G.path ? [pathX(A.shown), G.path.y - 52] : [0, 0]; }, side: 'above' },
      stages: { text: 'Drag the age', at: function(){ return G && G.path ? [pathX(A.shown), G.path.y - 52] : [0, 0]; }, side: 'above' },
      attach: { text: 'Tap the door', at: function(){ return G && G.door ? [G.door[0] + G.door[2] + 8, G.door[1] + G.door[3] * 0.4] : [0, 0]; }, side: 'right' },
      parent: { text: 'Drag the dot', at: function(){ return G && G.grid ? (function(){ var p = gridPt(st.w, st.d); return [p[0] + (st.w >= 5 ? -26 : 26), p[1]]; })() : [0, 0]; }, side: null } };
    var cues = {};
    TABS.forEach(function(t){ var co = { key: 'appsych-dev-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); } }; Object.defineProperty(co, 'side', { get: function(){ return CUE[t.value].side || (st.w >= 5 ? 'left' : 'right'); } }); cues[t.value] = K.cue(layer, co); });
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      think: [{ id: 'age', text: 'Drag the age along the road of years.', target: function(){ return agePath.knob; } }, { id: 'read', text: 'Watch what the person does with the task in front of them.', target: function(){ return sceneBox; } }],
      stages: [{ id: 'age', text: 'Drag the age. Each stage brings its own question.', target: function(){ return agePath.knob; } }],
      attach: [{ id: 'style', text: 'Pick a pattern.', target: function(){ return styleTaps[0].el; } }, { id: 'door', text: 'Tap the door: the parent leaves, then returns. Watch the reunion.', target: function(){ return doorTap.el; } }],
      parent: [{ id: 'dot', text: 'Drag the dot: warmth across, rules up. The parent changes.', target: function(){ return dot.knob; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-dev-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }
    function setTab(v){
      if(v === st.tab) return;
      stopAll(); hideCue(false);
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]);
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + { think: 'thinking', stages: 'stages', attach: 'attachment', parent: 'parenting' }[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function showFor(){ var t = st.tab; agePath.hide(t !== 'think' && t !== 'stages'); player.el.hidden = t !== 'think' && t !== 'stages'; doorTap.el.hidden = t !== 'attach'; styleTaps.forEach(function(x){ x.el.hidden = t !== 'attach'; }); dot.hide(t !== 'parent'); }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === H && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
      G = geo(Wd, H); drawStatic(); showFor(); paint();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    function stopAll(){
      if(player.playing()) player.stop();
      cancelAnimationFrame(A.raf); A.shown = st.age;
      if(A.pf < 1){ A.pf = 1; if(A.leaving){ st.phase = 1; A.leaving = false; } }
      TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); });
    }

    /* ---- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec dv2-ref';
    ref.innerHTML = '<p class="dv2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Thinking: Piaget, then adult intelligence</h3>' +
      '<p>Piaget described four stages: <b>sensorimotor</b> (birth to about 2: learning through senses and actions; <b>object permanence</b>, knowing a hidden toy still exists, develops in the first year), <b>preoperational</b> (about 2 to 7: words and pretend play, egocentrism, no <b>conservation</b> yet, so the taller glass “has more”), <b>concrete operational</b> (about 7 to 11: logic about real things; conserves quantity) and <b>formal operational</b> (about 12 and up: abstract and hypothetical reasoning, “if… then…”). The ages are the usual textbook ages: children vary, and later research found some abilities earlier than Piaget thought (for example, infants seem to expect hidden objects to exist months before they search for them).</p>' +
      '<p>In adulthood, <b>crystallized intelligence</b> (knowledge, vocabulary) holds or grows into late life, while <b>fluid intelligence</b> (speed, solving new problems) peaks in early adulthood and slowly declines (Horn and Cattell; Salthouse). The bars are a sketch of that usual pattern, not data; people vary a lot. Dementia is a disease, not normal aging.</p>' +
      '<h3 class="ls-title-l">Life stages: Erikson</h3><ul class="dv-plist">' + D.ERIKSON.map(function(e){ return '<li><b>' + esc(e.name) + '</b> (' + e.from + ' to ' + (e.to === 90 ? 'late life' : e.to) + '): ' + esc(e.q) + '</li>'; }).join('') + '</ul>' +
      '<p class="bt-small">Body and roles from 12 to 25 (puberty, the imaginary audience and personal fable, emerging adulthood) are in the drills, under “Adolescence to adulthood”.</p>' +
      '<h3 class="ls-title-l">Attachment: the strange situation</h3>' +
      '<p>In Ainsworth’s strange situation (Ainsworth and others, 1978) a toddler plays with the parent near, a stranger comes in, the parent leaves and returns. The <b>reunion</b> shows the pattern: <b>secure</b> (upset when the parent leaves, comforted on return, back to play), <b>avoidant</b> (little distress, ignores the parent on return), <b>anxious or ambivalent</b> (very upset, clings then pushes away, hard to soothe) and <b>disorganized</b> (confused, contradictory; added by Main and Solomon, 1990). It is a structured observation, so links to later life are correlations, not causes; patterns can change.</p>' +
      '<h3 class="ls-title-l">Parenting styles</h3>' +
      '<p>Baumrind described styles by warmth and demands: <b>authoritative</b> (warm, clear rules explained), <b>authoritarian</b> (strict, little warmth), <b>permissive</b> (warm, few rules); Maccoby and Martin added <b>uninvolved</b> (little warmth, few rules). Authoritative parenting is linked with good outcomes on average, but these studies are correlational (children’s temperament shapes parenting too) and the links differ across cultures.</p>' +
      '<p class="bt-small">Studying age: a cross-sectional study compares different age groups at one time; a longitudinal study follows the same people over years. Practice both in the drills, under “Studying age”. Every person here is invented. Sources: OpenStax Psychology 2e, 9.2 and 9.3; OpenStax Lifespan Development 1.3; the AP® Psychology course framework, topics 3.1 to 3.6.</p>' +
      '<p class="dv-notes">Notes for these topics: <a href="../notes/cognitive-development.html">Cognitive development</a> and <a href="../notes/social-emotional-development.html">Social and emotional development</a></p>';
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });

    function shown(mode){ st.mode = mode; if(mode !== 'explore'){ stopAll(); hideCue(false); return; } setTimeout(function(){ layoutNow(true); showCue(); }, 30); }
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden) stopAll(); });
    try{ new MutationObserver(function(){ if(G) layoutNow(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });

    window.__dv2 = { S: function(){ return { tab: st.tab, ai: st.ai, age: st.age, shown: A.shown, style: st.style, phase: st.phase, w: st.w, d: st.d }; }, G: function(){ return G; },
      busy: function(){ return player.playing() || A.shown !== st.age || A.pf < 1; }, D: D, AGES: AGES, RANGE: RANGE, REUNION: REUNION, WITH_NOTE: WITH_NOTE, ageWords: ageWords,
      set: function(o){ if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); } stopAll();
        if(o.age != null){ var i = AGES.indexOf(o.age); if(i > -1) setAge(i, true); }
        if(o.style){ setStyle(o.style); }
        if(o.phase != null){ st.phase = o.phase; A.pf = 1; A.leaving = false; paint(); }
        if(o.next) nextPhase();
        if(o.w != null){ st.w = o.w; st.d = o.d; dot.value(st.w * 11 + st.d); paint(); } } };

    return { stage: stage, ref: ref, shown: shown };
  }

  /* ---------------------------------------------------------- mount */
  T.mount('development', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'development',
      explore: function(host){
        ex = explore2(app, data, ctx, window.LevlKit2);
        host.appendChild(ex.stage); host.appendChild(ex.ref);
        return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } };
      },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'development', noun: 'drill',
      generate: function(r, ctx, type){ return D.generate(r, ctx, type); },
      types: [{ value: 'piaget', label: 'Piaget\'s stages' }, { value: 'erikson', label: 'Erikson\'s stages' }, { value: 'attachment', label: 'Attachment' }, { value: 'parenting', label: 'Parenting styles' }, { value: 'adolescence', label: 'Adolescence to adulthood' }, { value: 'adultcog', label: 'The aging mind' }, { value: 'methods', label: 'Studying age' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { piaget: 'Piaget\'s stages', erikson: 'Erikson\'s stages', attachment: 'Attachment', parenting: 'Parenting styles', adolescence: 'Adolescence to adulthood', adultcog: 'The aging mind', methods: 'Studying age' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); }
    });
  }
  /* The drill's figure, drawn from the problem: the person at their age;
     the timeline's band is lit only once the step that asks for it is done. */
  function figure(el, p, st){
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    var phone = (window.innerWidth || 1280) <= 640, W = phone ? 360 : 640, H = phone ? 330 : 300, out = '', label = '';
    if(g.kind === 'life'){
      // Desktop: the person's scene full width with their lane below, so the figure fills the stage (tool review 2026-11).
      if(!phone) H = 450;
      var sw = phone ? W - 16 : W - 16, sh = phone ? 150 : 290;
      out += lifeScene(g.age, 8, 8, sw, sh, phone);
      var lane = g.lane, open = lane === 'think' ? st.stage : lane === 'self' ? st.stage : lane === 'grow' ? st.period : st.style;
      var tx = 8, ty = phone ? sh + 20 : sh + 50;
      var t = timeline(tx, ty, W - tx - 4, phone ? H - ty - 6 : H - ty - 10, g.age, { only: lane, hide: open ? [] : [lane] });
      // On a phone the name and age go at the right end of the row, clear of the lane's own label at its left
      // ("Maya, age 13 months" sat on "Relationships"; consistency audit 2026-11, C3).
      out += t.svg + '<text class="dv-now-h" x="' + (phone ? W - 4 : tx + 124) + '" y="' + (ty - (phone ? 2 : 10)) + '"' + (phone ? ' text-anchor="end"' : '') + '>' + esc(g.name) + ', age ' + esc(ageWords(g.age)) + '</text>';
      label = g.name + ', age ' + ageWords(g.age) + ', on the ' + D.LANES.filter(function(l){ return l.id === lane; })[0].name.toLowerCase() + ' lane of the lifespan timeline' + (open ? '.' : '; the stages are revealed after you answer.');
    } else if(g.kind === 'parent'){
      out = parentScene(g.warm, g.demand, W, H, { blank: !st.style }).svg;
      label = 'Parenting grid of warmth and demands' + (st.style ? ', with this home placed in its quadrant.' : '.');
    } else if(g.kind === 'adult'){
      out = agingScene(g.age, W, H);
      label = 'Crystallized and fluid intelligence across adulthood, a sketch of the usual pattern, with ' + g.name + ' at ' + Math.round(g.age) + '.';
    } else if(g.kind === 'design'){
      out = designFig(g, W, H, phone, st);
      label = (st.method ? (g.design === 'cross' ? 'Cross-sectional design: different age groups tested once.' : 'Longitudinal design: the same people tested again and again.') : 'The study\'s design, drawn as people and testing times.') + ' Scores: ' + g.data.join(', ') + ' ' + g.unit + '.';
    }
    el.innerHTML = '<figure class="cd-fig dv-qfig"><svg class="dv-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out + '</svg></figure>';
  }
  function designFig(g, W, H, phone, st){
    var out = [], cols = 3, cw = (W - 24) / cols, base = H - 40, shown = !!st.method;
    out.push('<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="14" class="dv-room"/>');
    var ages = g.ages || [20, 40, 60];
    function ageLab(a){ return a < 2 ? Math.round(a * 12) + ' months' : 'age ' + a; }
    for(var i = 0; i < cols; i++){
      var cx = 12 + cw * (i + 0.5);
      out.push('<text class="dv-ptitle" x="' + cx + '" y="28" text-anchor="middle">' + (g.design === 'cross' ? 'Group ' + (i + 1) : 'Testing ' + (i + 1)) + '</text>');
      for(var k = 0; k < (g.design === 'cross' ? 3 : 1); k++){
        var a = ages[i], hgt = Math.min(H * 0.55, 130), x = cx + (g.design === 'cross' ? (k - 1) * hgt * 0.42 : 0);
        out.push(person({ x: x, y: base, h: hgt * (g.design === 'cross' ? 0.82 : 1), age: a, skin: SKIN[(i + k) % 4], hair: ['#3B2A20', '#1E1A16', '#6B4A2E'][(i + k) % 3], hairStyle: k === 1 ? 'long' : a >= 60 ? 'bald' : 'short', gray: a >= 55, glasses: a >= 45, shirt: g.design === 'cross' ? ['var(--dv-shirt)', 'var(--dv-shirt2)', 'var(--dv-kid)'][(i + k) % 3] : 'var(--dv-shirt)', face: 'smile' }));
      }
      if(shown) out.push('<text class="dv-tick" x="' + cx + '" y="' + (base + 18) + '" text-anchor="middle">' + ageLab(ages[i]) + (g.design === 'cross' ? ' (different people)' : ' (same person)') + '</text>');
      else out.push('<text class="dv-tick" x="' + cx + '" y="' + (base + 18) + '" text-anchor="middle">' + ageLab(ages[i]) + '</text>');
    }
    if(g.design === 'long' && shown) out.push('<path class="dv-arrow" d="M' + (12 + cw * 0.75) + ' ' + (base - 30) + ' H' + (12 + cw * 2.25) + '"/>');
    return out.join('');
  }
})();
