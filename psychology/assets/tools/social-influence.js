/* Social influence trainer page, tools v2 (docs/tools-v2-appsych-social-influence-brief.md; standard
   docs/tools-v2-standard.md). OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js):
   Explore is this tool's own stage on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the
   step drill (record ids social-influence:<context>:<step>, ?seed= and #quiz). The model is ApPsychMath.socialInfluence
   (psychology/assets/tools/math/social-influence.js); the content psychology/data/tools/social-influence.json.

   Explore: ten tabs, one idea each, the control on the picture and the result on a board beside it (below on a phone):
     1 Conformity   Asch's table: drag along the seats to seat 0 to "10 to 15" people who say the wrong line first;
                    tap Ally for one who answers right. Board: the published share of answers that went along.
     2 Why          the same task close up: drag how clear the lines are; tap Out loud / In private. Your speech and
                    thought bubbles show normative (says B, believes C) or informational influence (believes B).
     3 Obedience    Milgram's lab: drag the learner from behind the wall to the same room and to touch; a quiet track
                    for who gives the orders (Yale lab, run-down office, by phone, two peers refuse). Board: 40 men,
                    those who went to 450 V filled; a pairing Milgram did not run says so.
     4 Bystanders   the intercom booths: drag to light 0, 1 or 4 other booths. Board: reported the seizure in time and
                    the mean seconds, with your share of the responsibility drawn on your booth.
     5 Audience     a pool hall: drag four watchers in; tap good or weaker player. Board: shots made.
     6 Team         shouting blindfolded: drag to 1, 2 or 6 people you believe shout with you. Board: effort per person.
     7 Decisions    a jury and its opinion ruler: drag the minutes of talk; tap Like-minded or Wants harmony
                    (polarization against groupthink). A sketch, labeled.
     8 Attribution  a car cuts in: drag whose view (the driver behind or the driver who cut in); tap Learn why.
                    Thought bubbles and a balance of character against situation. A sketch.
     9 Dissonance   Festinger and Carlsmith: drag the payment (no lie, $1, $20). Board: the published rating of the dull
                    task and the tension it implies.
    10 Persuasion   an ad on TV: drag how much it matters to the viewer; tap strong or weak arguments, famous or unknown
                    speaker. Board: the route and the attitude it leaves. A sketch.
   Colors by idea: you cerulean; the wrong answer, the order and pressure vermillion; the right answer green; the
   result bar cerulean. Every number, count and word on the picture and in the cause line is read from what is drawn
   at that frame (the drawn values chase their targets; labels round the drawn value). */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath;
  if(!T || !M || !M.socialInfluence || M.socialInfluence.stub) return;
  var D = M.socialInfluence, esc = T.esc;
  var MEAS = null;
  function textW(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 700) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.56; }
  }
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
    away: [[-0.16, 0.48, -0.1, 0.96], [0.16, 0.48, 0.22, 0.92]]
  };
  function n1(v){ return Math.round(v * 10) / 10; }
  function stool(x, y, h, fc){
    var t = y - h * 0.248, a = x - fc * h * 0.085, b = x + fc * h * 0.095, l = Math.min(a, b), w = Math.abs(b - a);
    return '<path class="si-stool-l" d="M' + n1(l + w * 0.16) + ' ' + n1(t) + 'L' + n1(l + w * 0.06) + ' ' + n1(y) + 'M' + n1(l + w * 0.84) + ' ' + n1(t) + 'L' + n1(l + w * 0.94) + ' ' + n1(y) + 'M' + n1(l + w * 0.11) + ' ' + n1(y - h * 0.09) + 'H' + n1(l + w * 0.89) + '"/><rect class="si-stool" x="' + n1(l) + '" y="' + n1(t - h * 0.008) + '" width="' + n1(w) + '" height="' + n1(h * 0.026) + '" rx="' + n1(h * 0.01) + '"/>';
  }
  /* headphones (and a blindfold) on a head: the band runs over the hair, a cup on each ear; from the side, one cup */
  function headgear(p, blind, side){
    var R = p.R, top = p.hy != null ? p.hy - R * 1.42 : p.shY - R * 2.6, ey = top + R * 1.72, w = R * 1.02, cup = function(x){ return '<rect class="si-cup" x="' + n1(x - R * 0.2) + '" y="' + n1(ey - R * 0.36) + '" width="' + n1(R * 0.4) + '" height="' + n1(R * 0.78) + '" rx="' + n1(R * 0.18) + '"/>'; };
    if(side){ var ex = p.hx - (p.fc || 1) * R * 0.62; return '<path class="si-headset" d="M' + n1(ex) + ' ' + n1(ey) + 'Q' + n1(ex - (p.fc || 1) * R * 0.1) + ' ' + n1(top) + ' ' + n1(p.hx + (p.fc || 1) * R * 0.06) + ' ' + n1(top + R * 0.16) + '"/>' + cup(ex); }
    return (blind ? '<rect class="si-blind" x="' + n1(p.hx - w * 0.94) + '" y="' + n1(ey - R * 0.24) + '" width="' + n1(w * 1.88) + '" height="' + n1(R * 0.42) + '" rx="' + n1(R * 0.12) + '"/>' : '') +
      '<path class="si-headset" d="M' + n1(p.hx - w) + ' ' + n1(ey) + 'C' + n1(p.hx - w * 1.1) + ' ' + n1(top - R * 0.42) + ' ' + n1(p.hx + w * 1.1) + ' ' + n1(top - R * 0.42) + ' ' + n1(p.hx + w) + ' ' + n1(ey) + '"/>' + cup(p.hx - w) + cup(p.hx + w);
  }
  function person(o){
    var a = o.age == null ? 30 : o.age, h = o.h, x = o.x, y = o.y, fc = o.facing || 1, pose = o.pose || 'stand';
    var real = window.LevlFx && window.LevlFx.art.cast({ x: x, y: y, h: h, age: a, pose: pose, face: o.face, facing: fc, look: o.look, floor: o.floor, gray: o.gray, who: o.who, long: o.hairStyle === 'long' || o.hairStyle === 'bun', si: Math.max(0, SKIN.indexOf(o.skin || SKIN[1])) });
    if(real) return '<g class="si-person">' + (o.seat ? stool(x, y, h, fc) : '') + real.svg + (o.prop ? o.prop(real.geo) : '') + '</g>';
    if(pose === 'baby') return baby(o);
    var heads = a < 3 ? 4.4 : a < 7 ? 5.1 : a < 12 ? 5.9 : a < 16 ? 6.8 : 7.4;
    var seated = pose === 'sit' || pose === 'write';
    var HH = h / heads, R = HH * 0.54, fem = o.build === 'f';
    var skin = o.skin || SKIN[1], shirt = o.shirt || 'var(--si-shirt)', pants = o.pants || 'var(--si-pants)';
    var hair = o.gray ? (a >= 75 ? '#E6E2DA' : '#B3ACA2') : (o.hair || '#3B2A20');
    var sw = (a < 7 ? 0.78 : a < 12 ? 0.9 : a < 16 ? 1.0 : fem ? 0.98 : 1.12) * HH, hw = (a < 12 ? 0.68 : fem ? 0.92 : 0.8) * HH;
    var legW = (a < 7 ? 0.6 : 0.5) * HH, armW = (a < 7 ? 0.42 : 0.36) * HH, L = h * (a < 7 ? 0.33 : 0.37);
    var legFrac = a < 3 ? 0.36 : a < 7 ? 0.42 : a < 12 ? 0.45 : 0.47;
    var stoop = a >= 75 ? HH * 0.28 * fc : 0, g = [];
    var top = y - h, crotch = y - h * legFrac, shY = top + HH * 1.18, tl = crotch - shY;
    var seatY = y - h * 0.27;
    if(seated){ crotch = seatY; shY = seatY - tl; top = shY - HH * 1.18; }
    var hx = x + stoop, hcY = top + R + HH * 0.02, waist = shY + tl * 0.62;
    // far arm first (behind the body)
    var P = POSE[pose] || POSE.stand, shN = [hx + fc * sw * 0.84, shY + armW * 0.45], shF = [hx - fc * sw * 0.84, shY + armW * 0.45];
    function arm(sh, p){ return { s: sh, e: [sh[0] + fc * p[0] * L, sh[1] + p[1] * L], hand: [sh[0] + fc * p[2] * L, sh[1] + p[3] * L] }; }
    var far = arm(shF, P[1]), near = arm(shN, P[0]);
    g.push(limb(far, armW, shirt, skin, true));
    // legs
    if(seated){
      var thigh = h * 0.24, shinY = y - legW * 0.3;
      [-1, 1].forEach(function(s){
        var ox = s * hw * 0.32, kx = x + fc * thigh + ox * 0.4;
        g.push('<path d="M' + n1(x + ox) + ' ' + n1(crotch) + ' L' + n1(kx) + ' ' + n1(crotch) + ' L' + n1(kx + fc * HH * 0.05) + ' ' + n1(shinY) + '" fill="none" stroke="' + pants + '" stroke-width="' + n1(legW) + '" stroke-linecap="round" stroke-linejoin="round"' + (s < 0 ? ' class="si-far"' : '') + '/>');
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
    g.push('<path class="si-ol" d="M' + n1(x - hw) + ' ' + n1(waist) + ' L' + n1(x + hw) + ' ' + n1(waist) + ' L' + n1(x + hw * 0.98) + ' ' + n1(crotch) + ' L' + n1(x - hw * 0.98) + ' ' + n1(crotch) + ' Z" fill="' + pants + '"/>');
    var bw = Math.max(hw, sw * 0.82), rr = HH * 0.38;
    if(o.hairStyle === 'long') g.push('<path d="M' + n1(hx - R * 1.02) + ' ' + n1(hcY - R * 0.1) + ' Q' + n1(hx - R * 1.18) + ' ' + n1(hcY + R * 1.7) + ' ' + n1(hx - R * 0.5) + ' ' + n1(hcY + R * 2.05) + ' L' + n1(hx + R * 0.5) + ' ' + n1(hcY + R * 2.05) + ' Q' + n1(hx + R * 1.18) + ' ' + n1(hcY + R * 1.7) + ' ' + n1(hx + R * 1.02) + ' ' + n1(hcY - R * 0.1) + ' Z" fill="' + hair + '"/>');
    g.push('<path class="si-ol" d="M' + n1(hx - sw + rr) + ' ' + n1(shY) + ' Q' + n1(hx - sw) + ' ' + n1(shY) + ' ' + n1(hx - sw) + ' ' + n1(shY + rr) + ' L' + n1(x - bw) + ' ' + n1(waist + HH * 0.12) + ' L' + n1(x + bw) + ' ' + n1(waist + HH * 0.12) + ' L' + n1(hx + sw) + ' ' + n1(shY + rr) + ' Q' + n1(hx + sw) + ' ' + n1(shY) + ' ' + n1(hx + sw - rr) + ' ' + n1(shY) + ' Z" fill="' + shirt + '"/>');
    // neck with a collar notch
    g.push('<path d="M' + n1(hx - R * 0.3) + ' ' + n1(hcY + R * 0.6) + ' L' + n1(hx - R * 0.3) + ' ' + n1(shY + HH * 0.02) + ' L' + n1(hx) + ' ' + n1(shY + HH * 0.22) + ' L' + n1(hx + R * 0.3) + ' ' + n1(shY + HH * 0.02) + ' L' + n1(hx + R * 0.3) + ' ' + n1(hcY + R * 0.6) + ' Z" fill="' + skin + '"/>');
    g.push(head(hx, hcY, R, a, skin, hair, o, fc));
    g.push(limb(near, armW, shirt, skin, false));
    if(o.prop) g.push(o.prop({ x: x, hx: hx, R: R, HH: HH, sw: sw, shY: shY, hipY: crotch, hand: near.hand, far: far.hand, fc: fc, h: h }));
    return '<g class="si-person">' + g.join('') + '</g>';
  }
  function limb(A, w, shirt, skin, far){
    return '<path d="M' + n1(A.s[0]) + ' ' + n1(A.s[1]) + ' L' + n1(A.e[0]) + ' ' + n1(A.e[1]) + ' L' + n1(A.hand[0]) + ' ' + n1(A.hand[1]) + '" fill="none" stroke="' + shirt + '" stroke-width="' + n1(w) + '" stroke-linecap="round" stroke-linejoin="round"' + (far ? ' class="si-far"' : '') + '/>' +
      '<circle cx="' + n1(A.hand[0]) + '" cy="' + n1(A.hand[1]) + '" r="' + n1(w * 0.62) + '" fill="' + skin + '"' + (far ? ' class="si-far"' : '') + '/>';
  }
  function shoe(x, y, HH, fc){ return '<path class="si-shoe" d="M' + n1(x - fc * HH * 0.22) + ' ' + n1(y) + ' L' + n1(x - fc * HH * 0.22) + ' ' + n1(y - HH * 0.22) + ' Q' + n1(x + fc * HH * 0.05) + ' ' + n1(y - HH * 0.3) + ' ' + n1(x + fc * HH * 0.4) + ' ' + n1(y - HH * 0.08) + ' L' + n1(x + fc * HH * 0.4) + ' ' + n1(y) + ' Z"/>'; }
  function head(cx, cy, R, a, skin, hair, o, fc){
    var g = [], face = o.face || 'smile', away = o.look === 'away', turn = away ? -fc : fc, ex = turn * R * 0.14;
    // ear, face
    g.push('<ellipse cx="' + n1(cx - turn * R * 0.9) + '" cy="' + n1(cy + R * 0.12) + '" rx="' + n1(R * 0.2) + '" ry="' + n1(R * 0.26) + '" fill="' + skin + '" class="si-ol"/>');
    g.push('<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(R * 0.96) + '" ry="' + n1(R) + '" fill="' + skin + '" class="si-ol"/>');
    // hair
    if(a < 1.5) g.push('<path d="M' + n1(cx - R * 0.2) + ' ' + n1(cy - R * 0.92) + ' q' + n1(R * 0.18) + ' ' + n1(-R * 0.4) + ' ' + n1(R * 0.46) + ' ' + n1(-R * 0.14) + '" stroke="' + hair + '" stroke-width="' + n1(R * 0.14) + '" fill="none" stroke-linecap="round"/>');
    else if(o.hairStyle === 'bald') g.push('<path d="M' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.05) + ' Q' + n1(cx - R * 1.04) + ' ' + n1(cy - R * 0.55) + ' ' + n1(cx - R * 0.72) + ' ' + n1(cy - R * 0.72) + ' L' + n1(cx - R * 0.66) + ' ' + n1(cy - R * 0.18) + ' Z M' + n1(cx + R * 0.98) + ' ' + n1(cy + R * 0.05) + ' Q' + n1(cx + R * 1.04) + ' ' + n1(cy - R * 0.55) + ' ' + n1(cx + R * 0.72) + ' ' + n1(cy - R * 0.72) + ' L' + n1(cx + R * 0.66) + ' ' + n1(cy - R * 0.18) + ' Z" fill="' + hair + '"/>');
    else if(o.hairStyle === 'curly'){ for(var k = 0; k < 7; k++){ var an = Math.PI * (1.05 + k * 0.15); g.push('<circle cx="' + n1(cx + Math.cos(an) * R * 0.9) + '" cy="' + n1(cy + Math.sin(an) * R * 0.9) + '" r="' + n1(R * 0.36) + '" fill="' + hair + '"/>'); } }
    else g.push('<path d="M' + n1(cx - R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Q' + n1(cx - R * 1.12) + ' ' + n1(cy - R * 1.22) + ' ' + n1(cx) + ' ' + n1(cy - R * 1.1) + ' Q' + n1(cx + R * 1.12) + ' ' + n1(cy - R * 1.22) + ' ' + n1(cx + R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Q' + n1(cx + R * 0.92) + ' ' + n1(cy - R * 0.48) + ' ' + n1(cx + turn * R * 0.2) + ' ' + n1(cy - R * 0.52) + ' Q' + n1(cx - R * 0.78) + ' ' + n1(cy - R * 0.42) + ' ' + n1(cx - R * 1.0) + ' ' + n1(cy + R * 0.12) + ' Z" fill="' + hair + '"/>');
    if(o.hairStyle === 'bun') g.push('<circle cx="' + n1(cx - turn * R * 0.55) + '" cy="' + n1(cy - R * 1.02) + '" r="' + n1(R * 0.4) + '" fill="' + hair + '"/>');
    if(away){ g.push('<path d="M' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Q' + n1(cx) + ' ' + n1(cy + R * 0.42) + ' ' + n1(cx + R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Q' + n1(cx + R * 1.1) + ' ' + n1(cy - R * 1.12) + ' ' + n1(cx) + ' ' + n1(cy - R * 1.1) + ' Q' + n1(cx - R * 1.1) + ' ' + n1(cy - R * 1.12) + ' ' + n1(cx - R * 0.98) + ' ' + n1(cy + R * 0.2) + ' Z" fill="' + hair + '"/>'); return g.join(''); }
    var ey = cy + R * 0.08, er = R * 0.1;
    [-1, 1].forEach(function(s){ g.push('<ellipse cx="' + n1(cx + ex + s * R * 0.36) + '" cy="' + n1(ey) + '" rx="' + n1(er) + '" ry="' + n1(er * 1.25) + '" class="si-eye"/>'); });
    var bl = face === 'angry' ? [0.26, 0.1] : face === 'sad' || face === 'cry' || face === 'worried' ? [0.1, 0.2] : [0.2, 0.2];
    [-1, 1].forEach(function(s){ g.push('<path d="M' + n1(cx + ex + s * R * 0.54) + ' ' + n1(ey - R * 0.22 - R * bl[1]) + ' L' + n1(cx + ex + s * R * 0.2) + ' ' + n1(ey - R * 0.22 - R * bl[0]) + '" class="si-brow"/>'); });
    g.push('<path d="M' + n1(cx + ex + turn * R * 0.1) + ' ' + n1(ey + R * 0.12) + ' q' + n1(turn * R * 0.12) + ' ' + n1(R * 0.14) + ' 0 ' + n1(R * 0.2) + '" class="si-nose"/>');
    var my = cy + R * 0.52, mx = cx + ex;
    if(face === 'smile') g.push('<path d="M' + n1(mx - R * 0.26) + ' ' + n1(my - R * 0.04) + ' Q' + n1(mx) + ' ' + n1(my + R * 0.24) + ' ' + n1(mx + R * 0.26) + ' ' + n1(my - R * 0.04) + '" class="si-mouth"/>');
    else if(face === 'neutral' || face === 'worried') g.push('<path d="M' + n1(mx - R * 0.18) + ' ' + n1(my + R * 0.06) + ' L' + n1(mx + R * 0.18) + ' ' + n1(my + R * 0.06) + '" class="si-mouth"/>');
    else if(face === 'cry' || face === 'angry') g.push('<ellipse cx="' + n1(mx) + '" cy="' + n1(my + R * 0.08) + '" rx="' + n1(R * 0.2) + '" ry="' + n1(R * 0.15) + '" class="si-mouth-o"/>');
    else g.push('<path d="M' + n1(mx - R * 0.22) + ' ' + n1(my + R * 0.14) + ' Q' + n1(mx) + ' ' + n1(my - R * 0.06) + ' ' + n1(mx + R * 0.22) + ' ' + n1(my + R * 0.14) + '" class="si-mouth"/>');
    if(face === 'cry') g.push('<path d="M' + n1(cx + ex + R * 0.4) + ' ' + n1(ey + R * 0.2) + ' q' + n1(R * 0.09) + ' ' + n1(R * 0.26) + ' 0 ' + n1(R * 0.36) + ' q' + n1(-R * 0.09) + ' ' + n1(-R * 0.1) + ' 0 ' + n1(-R * 0.36) + '" class="si-tear"/>');
    if(face !== 'angry') [-1, 1].forEach(function(s){ g.push('<circle cx="' + n1(cx + ex + s * R * 0.58) + '" cy="' + n1(cy + R * 0.38) + '" r="' + n1(R * 0.15) + '" class="si-blush"/>'); });
    if(a >= 60) g.push('<path d="M' + n1(cx + ex + R * 0.5) + ' ' + n1(ey - R * 0.02) + ' l' + n1(R * 0.12) + ' ' + n1(R * 0.06) + ' M' + n1(cx + ex - R * 0.5) + ' ' + n1(ey - R * 0.02) + ' l' + n1(-R * 0.12) + ' ' + n1(R * 0.06) + '" class="si-wrinkle"/>');
    if(o.glasses) g.push('<g class="si-glass"><circle cx="' + n1(cx + ex - R * 0.36) + '" cy="' + n1(ey) + '" r="' + n1(R * 0.25) + '"/><circle cx="' + n1(cx + ex + R * 0.36) + '" cy="' + n1(ey) + '" r="' + n1(R * 0.25) + '"/><path d="M' + n1(cx + ex - R * 0.11) + ' ' + n1(ey) + ' h' + n1(R * 0.22) + '"/></g>');
    return g.join('');
  }
  /* A sitting infant: o.h is the sitting height (head and trunk). */
  function baby(o){
    var x = o.x, y = o.y, h = o.h, HH = h / 2.6, R = HH * 0.58, g = [], fc = o.facing || 1;
    var skin = o.skin || SKIN[1], shirt = o.shirt || 'var(--si-kid)', hair = o.hair || '#3B2A20';
    var shY = y - h + HH * 1.1, bot = y - HH * 0.22;
    [-1, 1].forEach(function(s){ g.push('<path d="M' + n1(x + s * HH * 0.3) + ' ' + n1(bot - HH * 0.1) + ' Q' + n1(x + s * HH * 0.85) + ' ' + n1(bot) + ' ' + n1(x + s * HH * 1.0) + ' ' + n1(y - HH * 0.16) + '" fill="none" stroke="' + skin + '" stroke-width="' + n1(HH * 0.42) + '" stroke-linecap="round"/><ellipse cx="' + n1(x + s * HH * 1.08) + '" cy="' + n1(y - HH * 0.15) + '" rx="' + n1(HH * 0.22) + '" ry="' + n1(HH * 0.14) + '" fill="' + skin + '" class="si-ol"/>'); });
    g.push('<path class="si-ol" d="M' + n1(x - HH * 0.5) + ' ' + n1(shY) + ' Q' + n1(x - HH * 0.95) + ' ' + n1(bot) + ' ' + n1(x - HH * 0.6) + ' ' + n1(bot + HH * 0.06) + ' L' + n1(x + HH * 0.6) + ' ' + n1(bot + HH * 0.06) + ' Q' + n1(x + HH * 0.95) + ' ' + n1(bot) + ' ' + n1(x + HH * 0.5) + ' ' + n1(shY) + ' Z" fill="' + shirt + '"/>');
    var hn = [x + fc * HH * 0.72, shY + HH * 0.62], hf = [x - fc * HH * 0.7, shY + HH * 0.72];
    g.push(limb({ s: [x - fc * HH * 0.42, shY + HH * 0.14], e: [x - fc * HH * 0.62, shY + HH * 0.42], hand: hf }, HH * 0.3, shirt, skin, true));
    g.push(head(x, shY - R * 0.82, R, 0.5, skin, hair, o, fc));
    g.push(limb({ s: [x + fc * HH * 0.42, shY + HH * 0.14], e: [x + fc * HH * 0.62, shY + HH * 0.4], hand: hn }, HH * 0.3, shirt, skin, false));
    if(o.prop) g.push(o.prop({ x: x, R: R, HH: HH, hand: hn, fc: fc, h: h }));
    return '<g class="si-person">' + g.join('') + '</g>';
  }

  /* --------------------------------------------------------- scenes */
  function bubble(x, y, text, cls, size){
    size = size || 13; var w = Math.max(size * 1.9, textW(text, size, 900) + 14), h = size + 12;
    return '<g class="si-bub ' + (cls || '') + '"><rect x="' + n1(x - w / 2) + '" y="' + n1(y - h) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/><path d="M' + n1(x - 4) + ' ' + n1(y - 1) + ' l4 7 l4 -7 Z"/><text x="' + n1(x) + '" y="' + n1(y - h / 2 + size * 0.36) + '" text-anchor="middle" font-size="' + size + '">' + esc(text) + '</text></g>';
  }
  function floorRoom(X, Y, W, H, floor, cls){
    return '<rect x="' + n1(X) + '" y="' + n1(Y) + '" width="' + n1(W) + '" height="' + n1(H) + '" rx="14" class="si-room ' + (cls || '') + '"/>' +
      '<path d="M' + n1(X) + ' ' + n1(floor) + ' H' + n1(X + W) + ' V' + n1(Y + H - 14) + ' Q' + n1(X + W) + ' ' + n1(Y + H) + ' ' + n1(X + W - 14) + ' ' + n1(Y + H) + ' H' + n1(X + 14) + ' Q' + n1(X) + ' ' + n1(Y + H) + ' ' + n1(X) + ' ' + n1(Y + H - 14) + ' Z" class="si-floor"/>';
  }
  var CREW = [
    { skin: SKIN[0], hair: '#3B2A20' }, { skin: SKIN[2], hair: '#1E1A16', hairStyle: 'curly' }, { skin: SKIN[1], hair: '#6B4A2E' }, { skin: SKIN[3], hair: '#1E1A16' },
    { skin: SKIN[0], hair: '#A0522D' }, { skin: SKIN[2], hair: '#2A1C14' }, { skin: SKIN[1], hair: '#1E1A16', hairStyle: 'curly' }, { skin: SKIN[3], hair: '#2A1C14' }
  ];
  var SHIRTS = ['var(--si-s1)', 'var(--si-s2)', 'var(--si-s3)', 'var(--si-s4)'];

  /* ================================================================ small svg helpers */
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function tlines(x, y, ls, cls, anchor, fs, gap){ gap = gap || Math.round(fs * 1.35); return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' font-size="' + fs + '">' + ls.map(function(l, i){ return '<tspan x="' + r1(x) + '"' + (i ? ' dy="' + gap + '"' : '') + '>' + esc(l) + '</tspan>'; }).join('') + '</text>'; }
  function txt(x, y, s, cls, anchor, fs, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (fs ? ' font-size="' + fs + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function pill(x, y, s, cls, fs, anchor){
    fs = fs || 13; var w = Math.ceil(textW(s, fs, 800)) + 18, h = fs + 12, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="si2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + txt(x0 + w / 2, y + fs * 0.36, s, '', 'middle', fs) + '</g>', w: w, h: h, x0: x0 };
  }
  /* A thought cloud with one to three lines, its tail of two small circles toward (tx, ty). */
  function thought(x, y, ls, cls, fs, tx, ty, op){
    fs = fs || 13; var w = Math.max.apply(null, ls.map(function(l){ return textW(l, fs, 800); })) + 26, h = ls.length * (fs + 6) + 12;
    var o = '<g class="si2-think ' + (cls || '') + '"' + (op != null && op < 1 ? ' opacity="' + r1(op * 100) / 100 + '"' : '') + '><rect x="' + r1(x - w / 2) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(Math.min(h / 2, 18)) + '"/>';
    if(tx != null){ var mx = lerp(x, tx, 0.45), my = lerp(y + h / 2, ty, 0.45); o += '<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="5"/><circle cx="' + r1(lerp(x, tx, 0.75)) + '" cy="' + r1(lerp(y + h / 2, ty, 0.75)) + '" r="3"/>'; }
    o += tlines(x, y - h / 2 + 6 + fs, ls, '', 'middle', fs, fs + 6);
    return o + '</g>';
  }
  /* a sign under a tap target: its text sits left of the kit's hand badge */
  /* a drawn track for a knob that runs over open space: the line, one dot per stop and its name above */
  function qtrack(tr, n, label){ return '<line class="si2-qtrack" x1="' + r1(tr[0]) + '" x2="' + r1(tr[2]) + '" y1="' + r1(tr[1]) + '" y2="' + r1(tr[1]) + '"/>' + M_range(n + 1).map(function(k){ return '<circle class="si2-qstop" cx="' + r1(tr[0] + (tr[2] - tr[0]) * k / n) + '" cy="' + r1(tr[1]) + '" r="3.5"/>'; }).join('') + txt(tr[0] - 6, tr[1] - 28, label, 'si2-note', 'start', 12); }
  function M_range(n){ var a = []; for(var i = 0; i < n; i++) a.push(i); return a; }
  /* The text is centered in the part left of the badge (the badge is 26 px at 5 px from the right edge, plus a
     5 px gap), and shrinks down to 11 px if it would run under the badge (review S10). */
  function sign(bb, t, on, fs){
    fs = fs || 13; var room = bb[2] - 44, w = textW(t, fs, 800);
    if(w > room) fs = Math.max(11, Math.floor(fs * room / w * 10) / 10);
    return '<rect class="si2-sign' + (on ? ' is-on' : '') + '" x="' + r1(bb[0]) + '" y="' + r1(bb[1]) + '" width="' + r1(bb[2]) + '" height="' + r1(bb[3]) + '" rx="9"/>' + txt(bb[0] + 8 + room / 2, bb[1] + bb[3] / 2 + fs * 0.38, t, 'si2-signtx', 'middle', fs);
  }
  /* a label kept inside [x0, x1] */
  function txtIn(x, y, s, cls, fs, x0, x1){ var w = textW(s, fs, 800) / 2 + 2; return txt(clamp(x, x0 + w, x1 - w), y, s, cls, 'middle', fs); }
  function boardBg(B, title, source, sketch){
    var o = '<rect class="si2-board" x="' + r1(B.x) + '" y="' + r1(B.y) + '" width="' + r1(B.w) + '" height="' + r1(B.h) + '" rx="14"/>';
    o += '<rect class="si2-board-pin" x="' + r1(B.x + B.w / 2 - 22) + '" y="' + r1(B.y - 4) + '" width="44" height="9" rx="3"/>';
    if(title) o += txt(B.x + 16, B.y + 30, title, 'si2-bt', 'start', 15);
    if(source) o += txt(B.x + 16, B.y + B.h - 14, source, 'si2-src', 'start', 12);
    if(sketch) o += txt(B.x + B.w - 14, B.y + B.h - 14, 'A sketch of the idea', 'si2-src', 'end', 12);
    return o;
  }
  /* A result bar in a box: vertical when the box is tall, else horizontal. o: { x, y, w, h, v (drawn), max, ticks,
     label (text at the bar's end), cls, mark: { v, text } } */
  function bar(o){
    var out = [], tall = o.h > o.w * 0.9, f = clamp(o.v / o.max, 0, 1);
    if(tall){
      var bw = Math.min(64, o.w * 0.34), bx = o.x + o.w / 2 - bw / 2 + 10, y0 = o.y + o.h, y1 = o.y;
      (o.ticks || []).forEach(function(t){ var yy = lerp(y0, y1, t / o.max); out.push('<line class="si2-grid" x1="' + r1(o.x + 34) + '" x2="' + r1(o.x + o.w) + '" y1="' + r1(yy) + '" y2="' + r1(yy) + '"/>' + txt(o.x + 28, yy + 4, t + (o.unit || '%'), 'si2-tick', 'end', 12)); });
      out.push('<rect class="si2-track" x="' + r1(bx) + '" y="' + r1(y1) + '" width="' + r1(bw) + '" height="' + r1(y0 - y1) + '" rx="6"/>');
      var top = lerp(y0, y1, f);
      out.push('<rect class="si2-bar ' + (o.cls || '') + '" x="' + r1(bx) + '" y="' + r1(top) + '" width="' + r1(bw) + '" height="' + r1(Math.max(0, y0 - top)) + '" rx="6"/>');
      if(o.mark){ var my = lerp(y0, y1, clamp(o.mark.v / o.max, 0, 1)); out.push('<line class="si2-mark" x1="' + r1(bx - 8) + '" x2="' + r1(bx + bw + 8) + '" y1="' + r1(my) + '" y2="' + r1(my) + '"/>' + txt(bx + bw + 12, my + 4, o.mark.text, 'si2-marktx', 'start', 12)); }
      if(o.label) out.push(txt(bx + bw / 2, top - 10, o.label, 'si2-val', 'middle', 20));
      o.end = [bx + bw / 2, top];
    } else {
      var x0 = o.x + 4, x1 = o.x + o.w - (o.labelW || 70), yb = o.y + o.h / 2, bh = Math.min(34, o.h * 0.5);
      (o.ticks || []).forEach(function(t){ var xx = lerp(x0, x1, t / o.max); out.push('<line class="si2-grid" x1="' + r1(xx) + '" x2="' + r1(xx) + '" y1="' + r1(yb - bh / 2 - 4) + '" y2="' + r1(yb + bh / 2 + 4) + '"/>' + txt(xx, yb + bh / 2 + 18, t + (o.unit || '%'), 'si2-tick', 'middle', 12)); });
      out.push('<rect class="si2-track" x="' + r1(x0) + '" y="' + r1(yb - bh / 2) + '" width="' + r1(x1 - x0) + '" height="' + r1(bh) + '" rx="6"/>');
      var xe = lerp(x0, x1, f);
      out.push('<rect class="si2-bar ' + (o.cls || '') + '" x="' + r1(x0) + '" y="' + r1(yb - bh / 2) + '" width="' + r1(Math.max(0, xe - x0)) + '" height="' + r1(bh) + '" rx="6"/>');
      if(o.mark){ var mx = lerp(x0, x1, clamp(o.mark.v / o.max, 0, 1)); out.push('<line class="si2-mark" x1="' + r1(mx) + '" x2="' + r1(mx) + '" y1="' + r1(yb - bh / 2 - 8) + '" y2="' + r1(yb + bh / 2 + 8) + '"/>' + txt(mx, yb - bh / 2 - 12, o.mark.text, 'si2-marktx', 'middle', 12)); }
      if(o.label) out.push(txt(xe + 10, yb + 7, o.label, 'si2-val', 'start', 20));
      o.end = [xe, yb];
    }
    return out.join('');
  }
  /* Published percents as the papers give them: whole percents from 10 up, one decimal below; while a bar is still
     moving, the drawn value rounded. */
  function pubPct(v, tv){
    if(tv == null || Math.abs(v - tv) > 0.05) return Math.round(v) + '%';
    return (tv >= 10 ? Math.round(tv) : Math.round(tv * 10) / 10) + '%';
  }
  function plural(n, a, b){ return n === 1 ? a : b; }

  /* ================================================================ tabs */
  var TABS = [{ value: 'conform', label: 'Conformity', short: 'Conform' }, { value: 'why', label: 'Why go along', short: 'Why' }, { value: 'obey', label: 'Obedience', short: 'Obey' },
    { value: 'bystand', label: 'Bystanders', short: 'Help' }, { value: 'audience', label: 'Audience', short: 'Audience' }, { value: 'team', label: 'Team effort', short: 'Team' },
    { value: 'decide', label: 'Group decisions', short: 'Decide' }, { value: 'attrib', label: 'Attribution', short: 'Explain' }, { value: 'dissonance', label: 'Dissonance', short: 'Dissonance' },
    { value: 'persuade', label: 'Persuasion', short: 'Persuade' }];
  var PURPOSE = { conform: 'See how many wrong answers it takes to sway people, and what one ally does.', why: 'See why people go along: to fit in, or because they believe the group.',
    obey: 'See which parts of the situation made people obey or stop.', bystand: 'See how other listeners change who helps.', audience: 'See how being watched helps easy tasks and hurts hard ones.',
    team: 'See how pooled effort makes each person try less.', decide: 'See how a group discussion goes extreme, or goes quiet.', attrib: 'See how the same act gets two explanations.',
    dissonance: 'See why a small reward changed minds more than a big one.', persuade: 'See when good reasons persuade, and when a famous face does.' };
  var HASH = { conform: 'conformity', why: 'why', obey: 'obedience', bystand: 'bystanders', audience: 'audience', team: 'team', decide: 'decisions', attrib: 'attribution', dissonance: 'dissonance', persuade: 'persuasion' };
  var SIZES = [0, 1, 2, 3, 4, 8, 16], SIZE_TAG = ['No one first', '1 answers first', '2 answer first', '3 answer first', '4 answer first', '8 answer first', '10 to 15 first'], SIZE_SAY = ['no one', '1 person', '2 people', '3 people', '4 people', '8 people', '10 to 15 people'];
  var CLEAR_TAG = ['Nearly equal', 'Hard to tell', 'Easy to see', 'Obvious'];
  var PLACE_TAG = ['Behind the wall', 'Heard protesting', 'Same room', 'Touch'], PLACE_SAY = ['Learner silent behind the wall', 'Learner heard protesting', 'Learner in the same room', 'Teacher must touch the learner'];
  var AUTH_TAG = ['Yale lab', 'Run-down office', 'Orders by phone', 'Two peers refuse'], AUTH_SAY = ['At Yale, experimenter in the room', 'In a run-down office', 'Orders by phone', 'Two peers refuse'];
  var BY_O = [0, 1, 4], TEAM_N = [1, 2, 6], PAY = ['none', 'one', 'twenty'], PAY_TAG = ['No lie told', 'Paid $1', 'Paid $20'];
  var CARE_TAG = ['Not at all', 'A little', 'Somewhat', 'Quite a lot', 'A lot'];

  function explore2(app, data, ctx, K){
    var st = { tab: 'conform', mode: 'explore', cf: { i: 3, ally: false }, why: { c: 3, priv: false }, ob: { p: 0, a: 0 }, by: { k: 2 }, au: { w: 1, good: true }, tm: { k: 2 },
      dc: { t: 0, mode: 'like' }, at: { v: 0, know: false }, ds: { k: 1 }, ps: { care: 4, strong: true, famous: true } };
    var h0 = (location.hash.match(/^#(conformity|why|obedience|bystanders|audience|team|decisions|attribution|dissonance|persuasion)\b/) || [])[1];
    if(h0) TABS.forEach(function(t){ if(HASH[t.value] === h0) st.tab = t.value; });
    var G = null;
    /* drawn values chase their targets */
    var Dr = {}, Tg = {}, SC = {}, raf = 0, last = 0;
    function setT(k, v, sc){ Tg[k] = v; SC[k] = sc || 1; if(Dr[k] == null || K.reduced()){ Dr[k] = v; if(K.reduced()) fadeIn(); } kick(); }
    function kick(){ if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
    function step(t){
      var dt = Math.min(64, t - last); last = t; var moving = false, a = 1 - Math.exp(-dt / 95);
      Object.keys(Tg).forEach(function(k){ var d = Tg[k] - Dr[k], e = SC[k] * 0.004; if(Math.abs(d) <= e){ Dr[k] = Tg[k]; return; } Dr[k] += d * a + (d > 0 ? 1 : -1) * Math.min(Math.abs(d) * (1 - a), SC[k] * 0.0006 * dt); if(Math.abs(Tg[k] - Dr[k]) <= e) Dr[k] = Tg[k]; else moving = true; });
      paint(); raf = moving && !stage.hidden ? requestAnimationFrame(step) : 0;
      if(!raf) Object.keys(Tg).forEach(function(k){ Dr[k] = Tg[k]; });
    }
    function settleAll(){ cancelAnimationFrame(raf); raf = 0; Object.keys(Tg).forEach(function(k){ Dr[k] = Tg[k]; }); }
    function fadeIn(){ gDyn.classList.remove('si2-fade'); void gDyn.getBoundingClientRect(); gDyn.classList.add('si2-fade'); }

    /* ---- the stage */
    var stage = document.createElement('div'); stage.className = 'si2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'si2-scene';
    sceneBox.innerHTML = '<svg class="si2-svg si-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="si2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gDyn = svg.querySelector('.si2-dyn');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'si2-lines';
    var cause = K.cause({ label: 'Why' }); lines.appendChild(cause.el);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function used(id){ hideCue(true); tourDid(id); }

    /* ---- controls (each tab: one main knob on the picture, quiet settings beside it) */
    function L(){ return G && G.L ? G.L : null; }
    function trackAt(v, n){ var l = L(); if(!l || !l.tr) return [0, 0]; return [lerp(l.tr[0], l.tr[2], v / n), lerp(l.tr[1], l.tr[3], v / n)]; }
    function trackPick(x, n, pts){ if(pts){ var best = 0; pts.forEach(function(px, i){ if(Math.abs(px - x) < Math.abs(pts[best] - x)) best = i; }); return best; } var l = L(); if(!l || !l.tr) return null; return Math.round(clamp((x - l.tr[0]) / (l.tr[2] - l.tr[0]), 0, 1) * n); }
    /* several lines as one svg text (tspans), so a block of lines reads as one label */

    function sceneBounds(){ return G ? [G.S.x + 4, G.S.y + 4, G.S.x + G.S.w - 4, G.S.y + G.S.h - 2] : [0, 0, 1, 1]; }
    function H(o){ return K.handle(layer, Object.assign({ dir: function(){ return 0; }, chip: false, bounds: sceneBounds, onStart: function(){ used(o.tour || o.key); } }, o)); }
    var hCf = H({ key: 'appsych-si-cf', tour: 'cf', label: 'People who answer before you', value: st.cf.i, min: 0, max: 6, step: 1,
      at: function(v){ return trackAt(v, 6); }, pick: function(x){ return trackPick(x, 6); }, tag: function(v){ return SIZE_TAG[v]; }, tagSide: function(){ return 'up'; },
      valuetext: function(v){ return SIZE_SAY[v] + ' answer before you: ' + cfPctText(v, st.cf.ally) + ' of answers went along'; },
      onInput: function(v){ st.cf.i = v; tgConform(); say(cfSay()); } });
    var tAlly = K.tap(layer, { key: null, label: 'Ally: one person who answers right', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('ally'); st.cf.ally = !st.cf.ally; tAlly.pressed(st.cf.ally); tgConform(); say(cfSay()); } });
    var hWhy = H({ key: 'appsych-si-why', tour: 'why', label: 'How clear the lines are', value: st.why.c, min: 0, max: 3, step: 1,
      at: function(v){ return trackAt(v, 3); }, pick: function(x){ return trackPick(x, 3); }, tag: function(v){ return CLEAR_TAG[v]; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return CLEAR_TAG[v] + ': ' + whySay(v, st.why.priv); }, onInput: function(v){ st.why.c = v; tgWhy(); say(whySay(v, st.why.priv)); } });
    var tPriv = K.tap(layer, { key: null, label: 'Answer out loud or in private', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('priv'); st.why.priv = !st.why.priv; tPriv.pressed(st.why.priv); tgWhy(); say(whySay(st.why.c, st.why.priv)); } });
    var hOb = H({ key: 'appsych-si-ob', tour: 'ob', label: 'Where the learner is', value: st.ob.p, min: 0, max: 3, step: 1,
      at: function(v){ var l = L(); return l && l.lx ? [lerp(l.lx[Math.floor(v)], l.lx[Math.min(3, Math.floor(v) + 1)], v - Math.floor(v)), l.ly] : [0, 0]; },
      pick: function(x){ var l = L(); return l && l.lx ? trackPick(x, 3, l.lx) : null; }, tag: function(v){ return PLACE_TAG[v]; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return PLACE_SAY[v] + ', ' + AUTH_SAY[st.ob.a] + ': ' + obSayN(v, st.ob.a); }, onInput: function(v){ st.ob.p = v; tgObey(); say(obSay()); } });
    var hAuth = K.handle(layer, { key: null, quiet: true, label: 'Who gives the orders, and where', value: st.ob.a, min: 0, max: 3, step: 1, dir: function(){ return 0; }, bounds: sceneBounds,
      at: function(v){ var l = L(); return l && l.at ? [lerp(l.at[0], l.at[2], v / 3), l.at[1]] : [0, 0]; }, pick: function(x){ var l = L(); return l && l.at ? Math.round(clamp((x - l.at[0]) / (l.at[2] - l.at[0]), 0, 1) * 3) : null; },
      tag: function(v){ return 'Orders: ' + AUTH_TAG[v]; }, tagSide: function(){ return 'down'; }, onStart: function(){ used('auth'); },
      valuetext: function(v){ return AUTH_SAY[v] + ', ' + PLACE_SAY[st.ob.p] + ': ' + obSayN(st.ob.p, v); }, onInput: function(v){ st.ob.a = v; tgObey(); say(obSay()); } });
    var hBy = H({ key: 'appsych-si-by', tour: 'by', label: 'Other students who can hear', value: st.by.k, min: 0, max: 2, step: 1,
      at: function(v){ var l = L(); return l && l.bx ? [l.bx[v], l.by] : [0, 0]; }, pick: function(x){ var l = L(); return l && l.bx ? trackPick(x, 2, l.bx) : null; },
      tag: function(v){ return BY_O[v] === 0 ? 'Only you hear' : BY_O[v] + (BY_O[v] === 1 ? ' other hears' : ' others hear'); }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ var d = D.DARLEY; return (BY_O[v] === 0 ? 'Only you hear it' : BY_O[v] + ' others hear it') + ': ' + d.beforeEnd[v] + '% reported the seizure in time, after ' + d.seconds[v] + ' seconds on average'; },
      onInput: function(v){ st.by.k = v; tgBy(); say(bySay()); } });
    var hAu = H({ key: 'appsych-si-au', tour: 'au', label: 'People watching the player', value: st.au.w, min: 0, max: 1, step: 1,
      at: function(v){ return trackAt(v, 1); }, pick: function(x){ return trackPick(x, 1); }, tag: function(v){ return v ? '4 watching' : 'No one watching'; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return (v ? 'Four people watch' : 'No one watches') + ': ' + auPctN(v, st.au.good) + '% of shots made'; }, onInput: function(v){ st.au.w = v; tgAu(); say(auSay()); } });
    var tSkill = K.tap(layer, { key: null, label: 'Good player or weaker player', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('skill'); st.au.good = !st.au.good; tSkill.pressed(!st.au.good); tgAu(); say(auSay()); } });
    var hTm = H({ key: 'appsych-si-tm', tour: 'tm', label: 'People you believe are shouting with you', value: st.tm.k, min: 0, max: 2, step: 1,
      at: function(v){ var l = L(); return l && l.bx ? [l.bx[v], l.by] : [0, 0]; }, pick: function(x){ var l = L(); return l && l.bx ? trackPick(x, 2, l.bx) : null; },
      tag: function(v){ return v === 0 ? 'Alone' : 'Group of ' + TEAM_N[v]; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return (v === 0 ? 'Shouting alone' : 'In a group of ' + TEAM_N[v]) + ': ' + D.LOAF.effort[v] + '% of the effort alone'; }, onInput: function(v){ st.tm.k = v; tgTm(); say(tmSay()); } });
    var hDc = H({ key: 'appsych-si-dc', tour: 'dc', label: 'Minutes of discussion', value: st.dc.t, min: 0, max: 12, step: 1,
      at: function(v){ return trackAt(v, 12); }, pick: function(x){ return trackPick(x, 12); }, tag: function(v){ return v * 5 + ' min of talk'; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return v * 5 + ' minutes of talk: ' + dcSayAt(v / 12); }, onInput: function(v){ st.dc.t = v; Tg.dcT = Dr.dcT = v / 12; paint(); say(dcSayAt(v / 12)); } });
    var tLike = K.tap(layer, { key: null, label: 'A like-minded group', box: [0, 0, 1, 1], pressed: true, onClick: function(){ used('mode'); setDcMode('like'); } });
    var tHarm = K.tap(layer, { key: null, label: 'A group that wants harmony', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('mode'); setDcMode('harmony'); } });
    var hAt = H({ key: 'appsych-si-at', tour: 'at', label: 'Whose view', value: st.at.v, min: 0, max: 1, step: 1,
      at: function(v){ return trackAt(v, 1); }, pick: function(x){ return trackPick(x, 1); }, tag: function(v){ return v ? 'View: driver who cut in' : 'View: driver behind'; }, tagSide: function(){ return G && G.ph ? 'up' : 'down'; },
      valuetext: function(v){ return atSay(v, st.at.know); }, onInput: function(v){ st.at.v = v; tgAt(); say(atSay(v, st.at.know)); } });
    var tKnow = K.tap(layer, { key: null, label: 'Learn why the driver cut in', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('know'); st.at.know = !st.at.know; tKnow.pressed(st.at.know); tgAt(); say(atSay(st.at.v, st.at.know)); } });
    var hDs = H({ key: 'appsych-si-ds', tour: 'ds', label: 'Payment for telling the next student the task was fun', value: st.ds.k, min: 0, max: 2, step: 1,
      at: function(v){ return trackAt(v, 2); }, pick: function(x){ return trackPick(x, 2); }, tag: function(v){ return PAY_TAG[v]; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return PAY_TAG[v] + ': the dull task was later rated ' + fmtRate(D.FEST.rating[PAY[v]]) + ' on a scale from −5 to +5'; }, onInput: function(v){ st.ds.k = v; tgDs(); say(dsSay()); } });
    var hPs = H({ key: 'appsych-si-ps', tour: 'ps', label: 'How much the topic matters to the viewer', value: st.ps.care, min: 0, max: 4, step: 1,
      at: function(v){ return trackAt(v, 4); }, pick: function(x){ return trackPick(x, 4); }, tag: function(v){ return 'Matters: ' + CARE_TAG[v].toLowerCase(); }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return 'Matters ' + CARE_TAG[v].toLowerCase() + ': ' + psSayAt(v); }, onInput: function(v){ st.ps.care = v; tgPs(); say(psSayAt(v)); } });
    var tArg = K.tap(layer, { key: null, label: 'Arguments in the ad: strong or weak', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('arg'); st.ps.strong = !st.ps.strong; tArg.pressed(!st.ps.strong); tgPs(); say(psSayAt(st.ps.care)); } });
    var tStar = K.tap(layer, { key: null, label: 'Speaker in the ad: famous or unknown', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('star'); st.ps.famous = !st.ps.famous; tStar.pressed(!st.ps.famous); tgPs(); say(psSayAt(st.ps.care)); } });

    /* ================================================================ targets per tab */
    function cfValid(i, ally){ return !ally || SIZES[i] >= D.ALLY_MIN; }
    function cfPct(i, ally){ return cfValid(i, ally) ? D.aschPct(SIZES[i], ally) : null; }
    function cfPctText(i, ally){ var p = cfPct(i, ally); return p == null ? 'not run' : pubPct(p, p); }
    function tgConform(){ var p = cfPct(st.cf.i, st.cf.ally); setT('cfN', Math.min(SIZES[st.cf.i], 8), 8); setT('cfBar', p == null ? 0 : p, 40); setT('cfAlly', st.cf.ally && SIZES[st.cf.i] >= 1 ? 1 : 0, 1); }
    function cfSay(){ var p = cfPct(st.cf.i, st.cf.ally); return SIZE_SAY[st.cf.i] + ' answer wrong before you' + (st.cf.ally ? ', with one ally' : '') + ': ' + (p == null ? 'Asch tested the ally only with 6 or more people.' : SIZES[st.cf.i] ? pubPct(p, p) + ' of answers went along.' : pubPct(p, p) + ' of answers were wrong, judging alone.'); }
    function whyClear(c){ return c >= 2; }
    function whySay(c, priv){ return whyClear(c) ? (priv ? 'Writing in private, you write C: no one to fit in with, no conformity.' : 'You say B but believe C: normative influence.') : (priv ? 'Even in private you write B: you believe them. Informational influence.' : 'You say B and believe B: informational influence.'); }
    function tgWhy(){ setT('whyC', st.why.c / 3, 1); setT('whyPriv', st.why.priv ? 1 : 0, 1); setT('whyMode', whyClear(st.why.c) ? 1 : 0, 1); }
    function obCond(p, a){ return D.milgramCond(D.PLACES[p], D.AUTH[a]); }
    function obPct(p, a){ var c = obCond(p, a); return c ? D.byId(D.MILGRAM, c).pct : null; }
    function obSayN(p, a){ var v = obPct(p, a); return v == null ? 'Milgram did not run this pairing' : Math.round(v * 0.4) + ' of 40 went to the last switch'; }
    function obSay(){ return PLACE_SAY[st.ob.p] + ', ' + AUTH_SAY[st.ob.a].toLowerCase() + ': ' + obSayN(st.ob.p, st.ob.a) + '.'; }
    function tgObey(){ var v = obPct(st.ob.p, st.ob.a); setT('obP', st.ob.p, 3); setT('obBar', v == null ? 0 : v, 100); setT('obRun', v == null ? 0 : 1, 1); }
    function tgBy(){ setT('byN', BY_O[st.by.k], 4); setT('byBar', D.DARLEY.beforeEnd[st.by.k], 100); setT('bySec', D.DARLEY.seconds[st.by.k], 180); }
    function bySay(){ var k = st.by.k; return (BY_O[k] ? BY_O[k] + ' others can hear: ' : 'Only you can hear: ') + D.DARLEY.beforeEnd[k] + '% reported the seizure before it ended.'; }
    function auPctN(w, good){ return D.FACIL[good ? 'good' : 'poor'][w]; }
    function tgAu(){ setT('auW', st.au.w, 1); setT('auBar', auPctN(st.au.w, st.au.good), 100); setT('auGood', st.au.good ? 1 : 0, 1); }
    function auSay(){ return (st.au.good ? 'A good player' : 'A weaker player') + (st.au.w ? ' with 4 watching: ' : ' alone: ') + auPctN(st.au.w, st.au.good) + '% of shots made.'; }
    function tgTm(){ setT('tmN', TEAM_N[st.tm.k] - 1, 5); setT('tmBar', D.LOAF.effort[st.tm.k], 100); }
    function tmSay(){ return (st.tm.k ? 'In a group of ' + TEAM_N[st.tm.k] : 'Alone') + ': each person shouts at ' + D.LOAF.effort[st.tm.k] + '% of the effort alone.'; }
    function setDcMode(m){ if(st.dc.mode === m) return; st.dc.mode = m; tLike.pressed(m === 'like'); tHarm.pressed(m === 'harmony'); setT('dcMix', m === 'harmony' ? 1 : 0, 1); say(dcSayAt(st.dc.t / 12)); }
    function dcOpinions(t, mix){
      var a = D.DECIDE.like, b = D.DECIDE.harmony, lead = b.start[b.leader];
      return a.start.map(function(s, i){
        var like = lerp(s, a.end[i], t), harm = i === b.leader ? lead : lerp(b.start[i], lead, clamp(t * 1.15, 0, 1));
        return lerp(like, harm, mix);
      });
    }
    function avg(a){ return a.reduce(function(s, v){ return s + v; }, 0) / a.length; }
    function dcSayAt(t){ if(st.dc.mode === 'like'){ var o = dcOpinions(t, 0); return 'Average opinion ' + avg(D.DECIDE.like.start).toFixed(1) + ' at the start, ' + avg(o).toFixed(1) + ' now: more extreme, same direction.'; } var n = yesCount(dcOpinions(t, 1)); return n + ' of 6 now say yes in public; 2 still doubt it privately.'; }
    function yesCount(o){ return o.filter(function(v){ return v >= 7.5; }).length; }
    function atSay(v, know){ return v ? 'The driver who cut in explains it by the situation: rushing a sick child to the hospital. The same act, two explanations: actor-observer bias.' : know ? 'Knowing the reason, the driver behind weighs the situation too.' : 'The driver behind blames the other driver\'s character: the fundamental attribution error.'; }
    function tgAt(){ setT('atV', st.at.v, 1); setT('atKnow', st.at.know ? 1 : 0, 1); var w = st.at.v ? -1 : st.at.know ? -0.2 : 1; setT('atTilt', w, 2); }
    function fmtRate(v){ return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2); }
    var TENSION = { none: 0, one: 0.9, twenty: 0.25 };
    function tgDs(){ var c = PAY[st.ds.k]; setT('dsR', D.FEST.rating[c], 10); setT('dsTen', TENSION[c], 1); setT('dsPay', st.ds.k, 2); }
    function dsSay(){ var c = PAY[st.ds.k]; return PAY_TAG[st.ds.k] + ': the dull task was rated ' + fmtRate(D.FEST.rating[c]) + ' later.'; }
    function psRoute(care){ return care >= 2 ? 'central' : 'peripheral'; }
    function psMeter(care, strong, famous){ var P = D.PERSUADE[care >= 2 ? 'high' : 'low']; return (strong ? P.strong : P.weak) + (famous ? P.famousAdds : 0); }
    function psSayAt(care){ var r = psRoute(care); return r === 'central' ? 'It matters to them: the central route, so the strength of the arguments decides' + (st.ps.strong ? '.' : ', and weak reasons fail.') : 'It hardly matters to them: the peripheral route, so surface cues decide' + (st.ps.famous ? ': the famous face sways them.' : ', and an unknown actor gives little to go on.'); }
    function tgPs(){ setT('psM', psMeter(st.ps.care, st.ps.strong, st.ps.famous), 6); setT('psCare', st.ps.care, 4); setT('psStrong', st.ps.strong ? 1 : 0, 1); setT('psStar', st.ps.famous ? 1 : 0, 1); }
    function tgAll(){ tgConform(); tgWhy(); tgObey(); tgBy(); tgAu(); tgTm(); Tg.dcT = Dr.dcT = st.dc.t / 12; SC.dcT = 1; setT('dcMix', st.dc.mode === 'harmony' ? 1 : 0, 1); tgAt(); tgDs(); tgPs(); }

    /* ================================================================ geometry */
    function geo(W, H){
      var ph = W < 640, S, B;
      if(ph){ S = { x: 6, y: 6, w: W - 12, h: Math.round(H * 0.6) }; B = { x: 6, y: S.y + S.h + 14, w: W - 12, h: H - S.h - 26 }; }
      else { var sw = Math.round(W * 0.64); S = { x: 8, y: 8, w: sw - 8, h: H - 16 }; B = { x: sw + 18, y: 20, w: W - sw - 30, h: H - 36 }; }
      return { W: W, H: H, ph: ph, S: S, B: B, L: {}, tab: st.tab };
    }

    /* ================================================================ scenes (each draws from Dr, the drawn values) */
    function cards(x, y, w, h, diff, big){
      // the standard line and A, B, C; C matches the standard; B is longer by diff (0.03 to 0.4 of the standard)
      var o = '<g class="si2-cards"><rect class="si2-card" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="6"/><rect class="si2-card" x="' + r1(x + w + 14) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="6"/>';
      var base = y + h - 24, unit = (h - 40) / (1.45), L0 = unit * 0.95, fs = big ? 14 : 13;
      o += '<line class="si-line" x1="' + r1(x + w / 2) + '" x2="' + r1(x + w / 2) + '" y1="' + r1(base) + '" y2="' + r1(base - L0) + '"/>' + txt(x + w / 2, base + 17, 'Standard', 'si2-cl', 'middle', fs);
      [['A', 0.72], ['B', 1 + diff], ['C', 1]].forEach(function(l, i){ var lx = x + w + 14 + w * (0.22 + i * 0.28); o += '<line class="si-line" x1="' + r1(lx) + '" x2="' + r1(lx) + '" y1="' + r1(base) + '" y2="' + r1(base - L0 * l[1]) + '"/>' + txt(lx, base + 17, l[0], 'si2-cl', 'middle', fs); });
      return o + '</g>';
    }
    function seatPeople(o, xs, ty, hh, list){
      list.forEach(function(p){ o.push(person({ x: p.x, y: ty + hh * 0.36, h: hh, age: 20, skin: p.c.skin, hair: p.c.hair, hairStyle: p.c.hairStyle || 'short', shirt: p.shirt, pose: 'sit', face: p.face || 'neutral', facing: p.facing || 1, prop: p.prop })); });
    }
    function dConform(){
      var S = G.S, o = [], floor = S.y + S.h * 0.86, ph = G.ph;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var cw = Math.min(S.w * (ph ? 0.36 : 0.26), 180), chh = Math.min(S.h * 0.25, 118), cx0 = S.x + S.w / 2 - cw - 7, cy = S.y + (ph ? 12 : 14);
      if(!ph) cx0 = S.x + S.w / 2 - cw - 7 + 30;
      o.push(cards(cx0, cy, cw, chh, 0.4));
      var ty = S.y + S.h * 0.66, x0 = S.x + S.w * 0.03, x1 = S.x + S.w * 0.97, slot = (x1 - x0) / 9, hh = Math.min(S.h * 0.36, slot * 2.3);
      var sx = function(i){ return x0 + slot * (i + 0.5); };
      var c = Dr.cfN, ally = Dr.cfAlly, list = [], bub = [];
      for(var i = 0; i < 8; i++){
        var a = clamp(c - i, 0, 1); if(a <= 0.02) continue;
        var px = sx(i) - (1 - a) * slot * 0.8, isAlly = i === 0 && ally > 0.5;
        list.push({ x: px, c: CREW[i % 8], shirt: SHIRTS[i % 4], face: 'neutral' });
        bub.push({ x: px, t: isAlly ? 'C' : 'B', cls: isAlly ? 'is-right' : 'is-wrong', a: a });
      }
      list.push({ x: sx(8), c: { skin: SKIN[1], hair: '#3B2A20' }, shirt: 'var(--cink)', face: 'worried', facing: -1 });
      seatPeople(o, null, ty, hh, list);
      o.push('<rect x="' + r1(x0) + '" y="' + r1(ty) + '" width="' + r1(x1 - x0) + '" height="' + r1(S.h * 0.045) + '" rx="4" class="si-table"/><rect x="' + r1(x0 + 6) + '" y="' + r1(ty + S.h * 0.045) + '" width="' + r1(x1 - x0 - 12) + '" height="' + r1(floor - ty - S.h * 0.045 + 3) + '" class="si-tablefront"/>');
      var by = ty - hh * 0.66;
      bub.forEach(function(b){ o.push('<g opacity="' + r1(b.a * 100) / 100 + '">' + bubble(b.x, by, b.t, b.cls, 14) + '</g>'); });
      o.push(bubble(sx(8), by, '?', 'is-me', 14));
      o.push(txt(sx(8), floor - 8, 'You', 'si2-you', 'middle', 13));
      if(ally > 0.5 && c > 0.5) o.push(txt(sx(0), floor - 8, 'Ally', 'si2-ally', 'middle', 13));
      if(SIZES[st.cf.i] > 8 && c > 7.9) o.push(txt(sx(4.5), floor - (ph ? 4 : 8), '8 of 10 to 15 shown', 'si2-note', 'middle', 12));
      G.L = { tr: [sx(0), ty + 2, sx(7), ty + 2], ally: ph ? [S.x + S.w / 2 - 59, ty + S.h * 0.062, 118, 32] : [S.x + 12, S.y + 12, 118, 38] };
      o.push(sign(G.L.ally, 'Ally: ' + (st.cf.ally ? 'on' : 'off'), st.cf.ally));
      return o.join('');
    }
    function bConform(){
      var B = G.B, p = cfPct(st.cf.i, st.cf.ally), o = [boardBg(B, SIZES[st.cf.i] ? 'Answers that went along' : 'Wrong answers, judging alone', p == null ? '' : st.cf.ally && SIZES[st.cf.i] >= D.ALLY_MIN ? 'Asch (1952)' : 'Asch (1951, 1956)')];
      var tall = !G.ph, box = tall ? { x: B.x + 14, y: B.y + 78, w: B.w - 28, h: B.h - 128 } : { x: B.x + 14, y: B.y + 46, w: B.w - 28, h: B.h - 86 };
      var lab = p == null ? '' : pubPct(Dr.cfBar, p);
      o.push(txt(B.x + 16, B.y + 57, (SIZE_SAY[st.cf.i] === 'no one' ? 'Judging alone' : SIZE_SAY[st.cf.i] + ' first') + (st.cf.ally ? ', one ally' : ''), 'si2-bsub', 'start', 13));
      if(p != null || Dr.cfBar > 0.5) o.push(bar(Object.assign(box, { v: Dr.cfBar, max: 40, ticks: [0, 10, 20, 30, 40], label: lab, cls: 'is-res' })));
      if(p == null && Dr.cfBar < 0.5) o.push(tlines(B.x + B.w / 2, B.y + B.h / 2, ['Not run: Asch tested the', 'ally with 6 or more people'], 'si2-notrun', 'middle', 13));
      return o.join('');
    }
    function dWhy(){
      var S = G.S, o = [], floor = S.y + S.h * 0.88, ph = G.ph, c = Dr.whyC, diff = lerp(0.03, 0.4, c), pv = Dr.whyPriv, mode = Dr.whyMode;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var cw = Math.min(S.w * (ph ? 0.4 : 0.3), 220), chh = Math.min(S.h * (ph ? 0.22 : 0.3), 150), cx0 = S.x + S.w / 2 - cw - 7, cy = S.y + 12;
      o.push(cards(cx0, cy, cw, chh, diff, true));
      var ty = S.y + S.h * 0.74, x0 = S.x + S.w * 0.04, x1 = S.x + S.w * 0.96, slot = (x1 - x0) / 4, hh = Math.min(S.h * 0.3, slot * 1.5);
      var sx = function(i){ return x0 + slot * (i + 0.5); }, list = [];
      for(var i = 0; i < 3; i++) list.push({ x: sx(i), c: CREW[i + 1], shirt: SHIRTS[i + 1] });
      list.push({ x: sx(3), c: { skin: SKIN[1], hair: '#3B2A20' }, shirt: 'var(--cink)', face: 'worried', facing: -1 });
      seatPeople(o, null, ty, hh, list);
      o.push('<rect x="' + r1(x0) + '" y="' + r1(ty) + '" width="' + r1(x1 - x0) + '" height="' + r1(S.h * 0.04) + '" rx="4" class="si-table"/><rect x="' + r1(x0 + 6) + '" y="' + r1(ty + S.h * 0.04) + '" width="' + r1(x1 - x0 - 12) + '" height="' + r1(floor - ty - S.h * 0.04 + 3) + '" class="si-tablefront"/>');
      var by = ty - hh * 0.7;
      for(var j = 0; j < 3; j++) o.push(bubble(sx(j), by, 'B', 'is-wrong', 14));
      // you: speech (out loud) or a note on the table (in private); your thought above
      var says = mode > 0.5 && pv > 0.5 ? 'C' : 'B', believe = mode > 0.5 ? 'C' : 'B';
      if(pv < 0.5) o.push(bubble(sx(3), by, says, says === 'C' ? 'is-right' : 'is-wrong', 14));
      else o.push('<g class="si2-note-pad"><rect x="' + r1(sx(3) - 26) + '" y="' + r1(ty - 30) + '" width="44" height="28" rx="3"/>' + txt(sx(3) - 4, ty - 10, says, says === 'C' ? 'si2-padC' : 'si2-padB', 'middle', 15) + '</g>');
      var thinkL = mode > 0.5 ? (pv > 0.5 ? ['It is C.'] : ['It is C, but', 'I will say B.']) : ['They must see', 'it better: B.'];
      var thx = Math.min(sx(3), S.x + S.w - 80), thy = by - (ph ? 44 : 50);
      o.push(thought(thx, thy, thinkL, mode > 0.5 ? 'is-norm' : 'is-info', ph ? 12 : 13, sx(3), by - 20));
      o.push(txt(sx(3), floor - 6, 'You', 'si2-you', 'middle', 13));
      G.L = { tr: [cx0 + 16, cy + chh + 16, cx0 + 2 * cw - 2, cy + chh + 16], priv: ph ? [S.x + 8, S.y + S.h - 40, 124, 34] : [S.x + 12, S.y + S.h - 50, 138, 38] };
      if(ph) G.L.tr = [S.x + 34, cy + chh + 20, Math.min(S.x + S.w * 0.56, thx - 70), cy + chh + 20];
      o.push(sign(G.L.priv, st.why.priv ? 'In private' : 'Out loud', st.why.priv));
      return o.join('');
    }
    function bWhy(){
      var B = G.B, o = [boardBg(B, 'What you say and believe', '', true)], clear = whyClear(st.why.c), pv = st.why.priv;
      var says = clear && pv ? 'C' : 'B', bel = clear ? 'C' : 'B', y = B.y + 64, rows = G.ph ? [[B.x + 16, y], [B.x + B.w / 2 + 6, y]] : [[B.x + 16, y + 6], [B.x + 16, y + 66]];
      [[pv ? 'You write' : 'You say', says], ['You believe', bel]].forEach(function(r, i){
        var p0 = rows[i]; o.push(txt(p0[0], p0[1] + 4, r[0], 'si2-bsub', 'start', 14));
        o.push('<circle class="si2-chip ' + (r[1] === 'C' ? 'is-right' : 'is-wrong') + '" cx="' + r1(p0[0] + 118) + '" cy="' + r1(p0[1]) + '" r="17"/>' + txt(p0[0] + 118, p0[1] + 6, r[1], 'si2-chiptx', 'middle', 17));
      });
      var name = clear ? (pv ? 'No pressure, no conformity' : 'Normative influence') : 'Informational influence';
      var py = G.ph ? B.y + 124 : B.y + 176, pl = pill(B.x + B.w / 2, py, name, clear && pv ? 'is-none' : clear ? 'is-norm' : 'is-info', 15);
      o.push(pl.svg);
      var why = clear ? (pv ? ['Out of sight, you write', 'what you see.'] : ['You go along to fit in,', 'not because you agree.']) : ['You go along because you', 'think the group is right.'];
      o.push(tlines(B.x + B.w / 2, py + 34, why, 'si2-bsub', 'middle', 13));
      return o.join('');
    }
    function dObey(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.84, a = st.ob.a, cond = obCond(st.ob.p, a), office = a === 1;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor, office ? 'is-office' : ''));
      if(office){ var wx = S.x + S.w * 0.08, wy = S.y + S.h * 0.2, ww = S.w * 0.18, wh = S.h * 0.18; o.push('<rect x="' + r1(wx) + '" y="' + r1(wy) + '" width="' + r1(ww) + '" height="' + r1(wh) + '" class="si-window"/>' + [0.12, 0.38, 0.62, 0.82].map(function(f, i){ return '<rect x="' + r1(wx + ww * f) + '" y="' + r1(wy + wh * (0.35 + (i % 2) * 0.15)) + '" width="' + r1(ww * 0.13) + '" height="' + r1(wh * (0.65 - (i % 2) * 0.15)) + '" class="si-bldg"/>'; }).join('') + '<path class="si2-crack" d="M' + r1(S.x + S.w * 0.4) + ' ' + r1(S.y + 50) + ' l12 30 l-8 22 l14 28"/>'); }
      var wallX = S.x + S.w * 0.7, hh = Math.min(S.h * 0.44, S.w * (ph ? 0.3 : 0.26));
      o.push('<rect x="' + r1(wallX) + '" y="' + r1(S.y + S.h * 0.12) + '" width="' + r1(Math.max(8, S.w * 0.022)) + '" height="' + r1(floor - S.y - S.h * 0.12) + '" class="si-wall"/><g class="si-intercom"><rect x="' + r1(wallX - 6) + '" y="' + r1(floor - hh * 1.1) + '" width="' + r1(Math.max(8, S.w * 0.022) + 12) + '" height="14" rx="3"/></g>');
      var gx = S.x + S.w * 0.05, gw = Math.min(S.w * (ph ? 0.4 : 0.34), hh * 1.25), gy = floor - hh * 0.62, gh = hh * 0.2;
      var lx = [S.x + S.w * 0.9, wallX + S.w * 0.08, wallX - S.w * 0.12, gx + gw + hh * 0.28];
      var pf = Dr.obP, i0 = Math.floor(clamp(pf, 0, 2.999)), lxNow = lerp(lx[i0], lx[i0 + 1], pf - i0);
      if(a !== 2) o.push(person({ x: gx + gw * 0.12, y: floor - hh * 0.02, h: hh * 1.04, age: 31, skin: SKIN[0], hair: '#2A1C14', shirt: 'var(--si-coat)', pose: 'stand', facing: 1, face: 'neutral', glasses: true }));
      if(a === 3){ [0, 1].forEach(function(k){ o.push(person({ x: gx + gw * (0.5 + k * 0.3), y: floor - hh * 0.02, h: hh * 0.98, age: 40, skin: CREW[k + 2].skin, hair: CREW[k + 2].hair, shirt: SHIRTS[k + 1], pose: 'cross', facing: 1, face: 'angry' })); }); o.push(txt(gx + gw * 0.6, floor - hh * 1.32, '"We won\'t go on."', 'si2-bad', 'middle', 13)); }
      o.push('<rect x="' + r1(gx) + '" y="' + r1(gy) + '" width="' + r1(gw) + '" height="' + r1(gh) + '" rx="4" class="si-gen"/><rect x="' + r1(gx + gw * 0.08) + '" y="' + r1(gy + gh) + '" width="' + r1(gw * 0.84) + '" height="' + r1(floor - gy - gh) + '" class="si-genstand"/>');
      for(var s = 0; s < 30; s++){ var swx = gx + 6 + (gw - 12) * (s + 0.5) / 30; o.push('<rect x="' + r1(swx - 1.6) + '" y="' + r1(gy + gh * 0.5) + '" width="3.2" height="' + r1(gh * 0.3) + '" rx="1" class="si-sw' + (s >= 27 ? ' is-xxx' : s >= 20 ? ' is-danger' : '') + '"/>'); }
      o.push(txt(gx + 6, gy + gh * 0.36 + 3, '15 V', 'si2-gl', 'start', 11) + txt(gx + gw - 6, gy + gh * 0.36 + 3, '450 V', 'si2-gl', 'end', 11));
      var tx = gx + gw * 0.5;
      o.push(person({ x: tx, y: floor, h: hh, age: 35, skin: SKIN[1], hair: '#3B2A20', shirt: 'var(--cink)', pose: st.ob.p === 3 && pf > 2.9 ? 'reach' : 'write', facing: 1, face: 'worried' }));
      // the learner, an actor (never drawn in pain beyond a worried face)
      o.push(person({ x: lxNow, y: floor, h: hh, age: 47, skin: SKIN[0], hair: '#B3ACA2', gray: true, hairStyle: 'bald', shirt: 'var(--si-s4)', seat: 1, pose: 'sit', facing: -1, face: pf < 0.5 ? 'neutral' : 'worried' }));
      if(pf > 2.6) o.push('<rect x="' + r1(lxNow - hh * 0.46) + '" y="' + r1(floor - hh * 0.5) + '" width="' + r1(hh * 0.22) + '" height="' + r1(hh * 0.045) + '" rx="2" class="si-plate"/>');
      // the learner's words: on a phone, behind the wall they are three short lines kept clear of the wall
      var lls = pf < 1.5 ? (ph ? ['Learner', pf < 0.5 ? 'pounds on' : 'protests', pf < 0.5 ? 'the wall' : 'aloud'] : ['Learner (an actor)', pf < 0.5 ? 'pounds on the wall' : 'protests aloud']) : ['Learner (an actor)'];
      var lw = Math.max.apply(null, lls.map(function(l){ return textW(l, 12, 800); })) / 2 + 4, lxl = clamp(lxNow, S.x + lw, S.x + S.w - lw);
      if(pf < 1.5) lxl = Math.min(S.x + S.w - lw, Math.max(lxl, wallX + Math.max(8, S.w * 0.022) + 4 + lw));
      o.push(tlines(lxl, floor - hh * 1.06 - (lls.length - 1) * 17, lls, 'si2-note', 'middle', 12, 17));
      if(pf >= 0.5 && pf < 1.5) o.push('<path class="si-wave" d="M' + r1(wallX - 6) + ' ' + r1(floor - hh * 0.7) + ' q-8 10 0 20 M' + r1(wallX - 14) + ' ' + r1(floor - hh * 0.74) + ' q-10 14 0 28"/>');
      // the experimenter, or a telephone
      if(a === 2) o.push('<g class="si-phone"><rect x="' + r1(gx + gw * 0.7) + '" y="' + r1(gy - hh * 0.1) + '" width="' + r1(hh * 0.16) + '" height="' + r1(hh * 0.1) + '" rx="3"/><path d="M' + r1(gx + gw * 0.7) + ' ' + r1(gy - hh * 0.11) + ' q' + r1(hh * 0.08) + ' ' + r1(-hh * 0.06) + ' ' + r1(hh * 0.16) + ' 0"/></g>' + txt(gx + gw * 0.78, gy - hh * 0.2, 'orders by phone', 'si2-note', 'middle', 12));
      G.L = { lx: lx, ly: floor + (S.y + S.h - floor) * 0.42, at: [S.x + 26, S.y + 50, S.x + S.w * (ph ? 0.56 : 0.4), S.y + 50] };
      var at0 = G.L.at; o.push('<line class="si2-qtrack" x1="' + r1(at0[0]) + '" x2="' + r1(at0[2]) + '" y1="' + r1(at0[1]) + '" y2="' + r1(at0[1]) + '"/>' + [0, 1, 2, 3].map(function(k){ return '<circle class="si2-qstop" cx="' + r1(lerp(at0[0], at0[2], k / 3)) + '" cy="' + r1(at0[1]) + '" r="3.5"/>'; }).join('') + txt(at0[0] - 6, at0[1] - 28, 'Who gives the orders:', 'si2-note', 'start', 12));
      void cond;
      return o.join('');
    }
    function bObey(){
      var B = G.B, v = obPct(st.ob.p, st.ob.a), run = Dr.obRun, n = Math.round(Dr.obBar * 0.4), o = [boardBg(B, 'Went to the last switch, 450 V', v == null ? '' : D.byId(D.MILGRAM, obCond(st.ob.p, st.ob.a)).src)];
      var cols = G.ph ? 20 : 8, rows = 40 / cols, gx = B.x + 18, gy = B.y + (G.ph ? 52 : 64), cw = (B.w - 36) / cols, chh = Math.min(G.ph ? 40 : 46, (B.h - (G.ph ? 120 : 170)) / rows), hh = Math.min(chh * 0.92, cw * 1.8);
      for(var i = 0; i < 40; i++){ var c = i % cols, r = Math.floor(i / cols), x = gx + cw * (c + 0.5), y = gy + chh * (r + 1); o.push('<g class="si2-man' + (v != null && i < n ? ' is-on' : '') + '"' + (v == null ? ' opacity="' + r1((0.35 + 0.65 * run) * 100) / 100 + '"' : '') + '><circle cx="' + r1(x) + '" cy="' + r1(y - hh * 0.78) + '" r="' + r1(hh * 0.17) + '"/><path d="M' + r1(x - hh * 0.22) + ' ' + r1(y) + ' Q' + r1(x - hh * 0.22) + ' ' + r1(y - hh * 0.56) + ' ' + r1(x) + ' ' + r1(y - hh * 0.56) + ' Q' + r1(x + hh * 0.22) + ' ' + r1(y - hh * 0.56) + ' ' + r1(x + hh * 0.22) + ' ' + r1(y) + ' Z"/></g>'); }
      var ty = gy + chh * rows + (G.ph ? 26 : 34);
      if(v != null) o.push(txt(B.x + B.w / 2, ty, n + ' of 40' + (Math.abs(Dr.obBar - v) < 0.05 ? ' (' + (v % 1 ? v.toFixed(1) : v) + '%)' : ''), 'si2-val', 'middle', 20));
      else if(run < 0.5){ o.push(tlines(B.x + B.w / 2, ty - 6, ['Milgram did not run this pairing.', 'He ran these orders with the learner', 'heard protesting through the wall.'], 'si2-notrun', 'middle', 13)); }
      return o.join('');
    }
    function dBy(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.86, nB = 6, bw = (S.w - 12) / nB, c = Dr.byN;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var hh = Math.min(S.h * 0.4, bw * 1.7), btop = Math.max(S.y + 40, floor - hh * 1.55), bx = function(i){ return S.x + 6 + i * bw; };
      for(var i = 0; i < nB; i++){
        var x = bx(i), me = i === 0, vic = i === nB - 1, lit = me || vic ? 1 : clamp(c - (i - 1), 0, 1);
        o.push('<rect x="' + r1(x + 3) + '" y="' + r1(btop) + '" width="' + r1(bw - 6) + '" height="' + r1(floor - btop) + '" rx="6" class="si2-booth' + (me ? ' is-me' : '') + (vic ? ' is-vic' : '') + '" opacity="' + r1((0.35 + 0.65 * lit) * 100) / 100 + '"/>');
        o.push('<g class="si-intercom" opacity="' + r1((0.3 + 0.7 * lit) * 100) / 100 + '"><rect x="' + r1(x + bw / 2 - 9) + '" y="' + r1(btop + 8) + '" width="18" height="12" rx="3"/></g>');
        if(vic){ o.push(tlines(x + bw / 2, btop + 44, ['Recorded', 'voice:', '"seizure"'], 'si2-bad', 'middle', 12)); o.push('<path class="si-wave" d="M' + r1(x + bw / 2 - 8) + ' ' + r1(btop + 96) + ' q-6 8 0 16 M' + r1(x + bw / 2 + 8) + ' ' + r1(btop + 96) + ' q6 8 0 16"/>'); continue; }
        if(lit <= 0.02) continue;
        var cc = me ? { skin: SKIN[1], hair: '#3B2A20' } : CREW[(i + 3) % 8];
        o.push('<g opacity="' + r1(lit * 100) / 100 + '">' + person({ x: x + bw / 2, y: floor, h: hh, age: 20, skin: cc.skin, hair: cc.hair, hairStyle: cc.hairStyle || 'short', shirt: me ? 'var(--cink)' : SHIRTS[i % 4], seat: 1, pose: 'sit', face: 'worried', facing: 1, prop: function(p){ return headgear(p, false, true); } }) + '</g>');
      }
      // the intercom line from the speaker to every booth that hears it
      var ly = btop - 12, lit2 = 1 + c; o.push('<line class="si2-wire" x1="' + r1(bx(0) + bw / 2) + '" x2="' + r1(bx(nB - 1) + bw / 2) + '" y1="' + r1(ly) + '" y2="' + r1(ly) + '"/>');
      // your share of the responsibility (the idea)
      var share = 1 / lit2, pr = Math.min(bw * 0.22, 22), pcx = bx(0) + bw / 2, pcy = btop + 46;
      o.push('<circle class="si2-pie0" cx="' + r1(pcx) + '" cy="' + r1(pcy) + '" r="' + r1(pr) + '"/>' + (share >= 0.999 ? '<circle class="si2-pie" cx="' + r1(pcx) + '" cy="' + r1(pcy) + '" r="' + r1(pr) + '"/>' : '<path class="si2-pie" d="M' + r1(pcx) + ' ' + r1(pcy) + ' L' + r1(pcx) + ' ' + r1(pcy - pr) + ' A' + r1(pr) + ' ' + r1(pr) + ' 0 ' + (share > 0.5 ? 1 : 0) + ' 1 ' + r1(pcx + pr * Math.sin(2 * Math.PI * share)) + ' ' + r1(pcy - pr * Math.cos(2 * Math.PI * share)) + ' Z"/>'));
      var shareTx = Math.abs(c - Math.round(c)) < 0.02 ? (Math.round(c) === 0 ? 'Your share: all' : Math.round(c) === 1 ? 'Your share: half' : 'Your share: a fifth') : 'Your share';
      o.push(txt(Math.max(S.x + 8, pcx - bw / 2 + 4), btop - 22, shareTx, 'si2-share', 'start', 12));
      o.push(txt(bx(0) + bw * (ph ? 0.34 : 0.5), floor + (S.y + S.h - floor) * 0.7, 'You', 'si2-you', 'middle', 13));
      G.L = { bx: BY_O.map(function(k){ return bx(1 + k) - 2; }), by: floor + (S.y + S.h - floor) * 0.36 };
      return o.join('');
    }
    function bBy(){
      var B = G.B, k = st.by.k, o = [boardBg(B, 'Reported the seizure before it ended', 'Darley and Latané (1968)')], d = D.DARLEY;
      var lab = Math.round(Dr.byBar) + '%';
      var box = G.ph ? { x: B.x + 14, y: B.y + 40, w: B.w * 0.6 - 14, h: B.h - 84, labelW: 56 } : { x: B.x + 14, y: B.y + 70, w: B.w - 28, h: (B.h - 110) * 0.55 };
      o.push(bar(Object.assign(box, { v: Dr.byBar, max: 100, ticks: [0, 50, 100], label: lab, cls: 'is-res' })));
      // the clock: mean seconds to report
      var cr = G.ph ? Math.min(34, B.h * 0.24) : Math.min(46, B.w * 0.18), cx = G.ph ? B.x + B.w * 0.82 : B.x + B.w / 2, cy = G.ph ? B.y + B.h / 2 - 4 : box.y + box.h + 40 + cr;
      var secs = Dr.bySec, ang = 2 * Math.PI * secs / 180;
      o.push('<circle class="si2-clock" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(cr) + '"/><path class="si2-clockfill" d="M' + r1(cx) + ' ' + r1(cy) + ' L' + r1(cx) + ' ' + r1(cy - cr) + ' A' + r1(cr) + ' ' + r1(cr) + ' 0 ' + (secs > 90 ? 1 : 0) + ' 1 ' + r1(cx + cr * Math.sin(ang)) + ' ' + r1(cy - cr * Math.cos(ang)) + ' Z"/><line class="si2-hand" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(cx + cr * 0.92 * Math.sin(ang)) + '" y2="' + r1(cy - cr * 0.92 * Math.cos(ang)) + '"/>');
      o.push(txt(cx, cy + cr + 18, Math.round(secs) + ' s on average', 'si2-bsub', 'middle', 13));
      void k; void d;
      return o.join('');
    }
    function dAud(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.86, w = Dr.auW, good = Dr.auGood > 0.5;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var hh = Math.min(S.h * 0.52, S.w * (ph ? 0.32 : 0.26)), tx = S.x + S.w * 0.4, tw = S.w * 0.42;
      var lyy = Math.max(S.y + 70, floor - hh * 1.35); o.push('<line class="si2-cord" x1="' + r1(tx) + '" x2="' + r1(tx) + '" y1="' + r1(S.y) + '" y2="' + r1(lyy) + '"/><path class="si2-lamp" d="M' + r1(tx - tw * 0.3) + ' ' + r1(lyy + 22) + ' L' + r1(tx - tw * 0.22) + ' ' + r1(lyy) + ' L' + r1(tx + tw * 0.22) + ' ' + r1(lyy) + ' L' + r1(tx + tw * 0.3) + ' ' + r1(lyy + 22) + ' Z"/>');
      o.push('<rect x="' + r1(tx - tw / 2) + '" y="' + r1(floor - hh * 0.42) + '" width="' + r1(tw) + '" height="' + r1(hh * 0.1) + '" rx="5" class="si-felt"/><rect x="' + r1(tx - tw / 2 + 8) + '" y="' + r1(floor - hh * 0.32) + '" width="' + r1(tw * 0.08) + '" height="' + r1(hh * 0.32) + '" class="si-tableleg"/><rect x="' + r1(tx + tw / 2 - 8 - tw * 0.08) + '" y="' + r1(floor - hh * 0.32) + '" width="' + r1(tw * 0.08) + '" height="' + r1(hh * 0.32) + '" class="si-tableleg"/>');
      [0.05, 0.12, 0.19].forEach(function(f, i){ o.push('<circle cx="' + r1(tx + tw * f) + '" cy="' + r1(floor - hh * 0.46) + '" r="' + r1(hh * 0.035) + '" class="si-ball b' + i + '"/>'); });
      var px = tx - tw / 2 - hh * 0.12;
      o.push(person({ x: px, y: floor, h: hh, age: 30, skin: SKIN[2], hair: '#1E1A16', shirt: 'var(--cink)', pose: 'hold', facing: 1, face: good ? (w > 0.5 ? 'smile' : 'neutral') : (w > 0.5 ? 'worried' : 'neutral'), prop: function(p){ return '<line x1="' + r1(p.far[0]) + '" y1="' + r1(p.far[1]) + '" x2="' + r1(p.hand[0] + p.HH * 1.7) + '" y2="' + r1(floor - hh * 0.47) + '" class="si-cue"/>'; } }));
      o.push(txt(px, floor + (S.y + S.h - floor) * 0.68, 'You', 'si2-you', 'middle', 13));
      for(var k = 0; k < 4; k++){
        var a = clamp(w * 1.25 - k * 0.08, 0, 1); if(a <= 0.02) continue;
        var cc = CREW[k + 4], wx = S.x + S.w * (0.72 + k * 0.065) + (1 - a) * S.w * 0.3;
        o.push('<g opacity="' + r1(a * 100) / 100 + '">' + person({ x: wx, y: floor, h: hh * 0.92, age: 25 + k * 8, skin: cc.skin, hair: cc.hair, hairStyle: cc.hairStyle || 'short', shirt: SHIRTS[k], pose: k % 2 ? 'cross' : 'stand', facing: -1, face: 'neutral' }) + '</g>');
      }
      G.L = { tr: [S.x + S.w * 0.96, floor + (S.y + S.h - floor) * 0.4, S.x + S.w * 0.74, floor + (S.y + S.h - floor) * 0.4], skill: ph ? [S.x + 8, S.y + 8, 150, 34] : [S.x + 12, S.y + 12, 170, 38] };
      o.push(sign(G.L.skill, st.au.good ? 'Player: good' : 'Player: weaker', !st.au.good));
      return o.join('');
    }
    function bAud(){
      var B = G.B, o = [boardBg(B, 'Shots made', 'Michaels and colleagues (1982)')], f = D.FACIL[st.au.good ? 'good' : 'poor'];
      o.push(txt(B.x + 16, B.y + 57, (st.au.good ? 'Good player' : 'Weaker player') + (st.au.w ? ', 4 watching' : ', no one watching'), 'si2-bsub', 'start', 13));
      var box = G.ph ? { x: B.x + 14, y: B.y + 50, w: B.w - 28, h: B.h - 90 } : { x: B.x + 14, y: B.y + 80, w: B.w - 28, h: B.h - 130 };
      o.push(bar(Object.assign(box, { v: Dr.auBar, max: 100, ticks: [0, 25, 50, 75, 100], label: Math.round(Dr.auBar) + '%', cls: 'is-res', mark: st.au.w ? { v: f[0], text: 'alone ' + f[0] + '%' } : null })));
      return o.join('');
    }
    function dTeam(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.84, c = Dr.tmN, n = 6, sp = (S.w - 24) / n, hh = Math.min(S.h * 0.5, sp * 2.1);
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var px = function(i){ return S.x + 12 + sp * (i + 0.5); };
      var eff = Dr.tmBar / 100;
      for(var i = 0; i < n; i++){
        var a = i === 0 ? 1 : clamp(c - (i - 1), 0, 1); if(a <= 0.02) continue;
        var cc = i === 0 ? { skin: SKIN[1], hair: '#3B2A20' } : CREW[i % 8];
        o.push('<g opacity="' + r1(a * 100) / 100 + '">' + person({ x: px(i), y: floor, h: hh, age: 22, skin: cc.skin, hair: cc.hair, hairStyle: cc.hairStyle || 'short', shirt: i === 0 ? 'var(--cink)' : SHIRTS[i % 4], pose: 'stand', face: 'cry', prop: function(p){ return headgear(p, true); } }) + '</g>');
      }
      // your sound: arcs whose reach is your effort
      var mx = px(0), my = floor - hh * 1.02, reach = hh * 0.42 * eff + hh * 0.06;
      for(var k = 1; k <= 3; k++){ var rr = reach * k / 3; o.push('<path class="si2-sound" d="M' + r1(mx - rr * 0.8) + ' ' + r1(my - rr * 0.35) + ' Q' + r1(mx) + ' ' + r1(my - rr * 1.25) + ' ' + r1(mx + rr * 0.8) + ' ' + r1(my - rr * 0.35) + '"/>'); }
      o.push(tlines(S.x + 14, S.y + 24, ['Blindfolds and headphones on:', c < 0.05 ? 'you shout alone' : 'you believe the others shout too'], 'si2-note', 'start', 12, 17));
      o.push(txt(px(0), floor + (S.y + S.h - floor) * 0.7, 'You', 'si2-you', 'middle', 13));
      G.L = { bx: [0, 1, 5].map(function(k){ return px(k) + sp * 0.42; }), by: ph ? S.y + 74 : floor + (S.y + S.h - floor) * 0.34 };
      return o.join('');
    }
    function bTeam(){
      var B = G.B, o = [boardBg(B, 'Your effort, compared with alone', 'Latané, Williams and Harkins (1979)')];
      o.push(txt(B.x + 16, B.y + 57, st.tm.k ? 'Group of ' + TEAM_N[st.tm.k] + ' (you believe)' : 'Shouting alone', 'si2-bsub', 'start', 13));
      var box = G.ph ? { x: B.x + 14, y: B.y + 50, w: B.w - 28, h: B.h - 90 } : { x: B.x + 14, y: B.y + 80, w: B.w - 28, h: B.h - 130 };
      o.push(bar(Object.assign(box, { v: Dr.tmBar, max: 100, ticks: [0, 25, 50, 75, 100], label: Math.round(Dr.tmBar) + '%', cls: 'is-res' })));
      return o.join('');
    }
    function dDecide(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.84, t = Dr.dcT, mix = Dr.dcMix, ops = dcOpinions(t, mix);
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      // the opinion ruler on the wall
      var rx0 = S.x + S.w * 0.1, rx1 = S.x + S.w * 0.9, ry = S.y + S.h * (ph ? 0.19 : 0.22);
      o.push('<rect class="si2-ruler" x="' + r1(rx0 - 10) + '" y="' + r1(ry - 6) + '" width="' + r1(rx1 - rx0 + 20) + '" height="12" rx="6"/>');
      for(var k = 0; k <= 10; k++){ var xx = lerp(rx0, rx1, k / 10); o.push('<line class="si2-rtick" x1="' + r1(xx) + '" x2="' + r1(xx) + '" y1="' + r1(ry + 6) + '" y2="' + r1(ry + (k % 5 ? 11 : 16)) + '"/>'); }
      o.push(txt(rx0, ry + 32, 'Small fine', 'si2-note', 'middle', 12) + txt(rx1, ry + 32, 'Largest fine', 'si2-note', 'middle', 12));
      var mk = Math.min(16, S.w / 40), seats = 6, ty = S.y + S.h * 0.68, x0 = S.x + S.w * 0.06, x1 = S.x + S.w * 0.94, slot = (x1 - x0) / seats, hh = Math.min(S.h * 0.32, slot * 1.6);
      // markers on the ruler, stacked so none overlap
      var placed = [];
      ops.forEach(function(v, i){ var x = lerp(rx0, rx1, v / 10), lvl = 0; while(placed.some(function(p){ return p.l === lvl && Math.abs(p.x - x) < mk * 2.1; })) lvl++; placed.push({ x: x, l: lvl }); o.push('<circle class="si2-op" cx="' + r1(x) + '" cy="' + r1(ry - 16 - lvl * (mk * 2 + 2)) + '" r="' + r1(mk) + '" style="fill:' + SHIRTS[i % 4] + '"/>'); });
      if(mix < 0.5){ var av = avg(ops), ax = lerp(rx0, rx1, av / 10); o.push('<path class="si2-avg" d="M' + r1(ax) + ' ' + r1(ry + 8) + ' l-9 16 h18 Z"/>' + txt(ax, ry + 58, 'Average ' + av.toFixed(1), 'si2-avgtx', 'middle', 13)); var a0 = lerp(rx0, rx1, avg(D.DECIDE.like.start) / 10); if(t > 0.02) o.push('<line class="si2-before" x1="' + r1(a0) + '" x2="' + r1(a0) + '" y1="' + r1(ry + 8) + '" y2="' + r1(ry + 20) + '"/>'); }
      var list = [];
      for(var i = 0; i < seats; i++) list.push({ x: x0 + slot * (i + 0.5), c: CREW[(i + 2) % 8], shirt: SHIRTS[i % 4], face: mix > 0.5 && D.DECIDE.harmony.doubts.indexOf(i) > -1 ? 'worried' : 'neutral' });
      seatPeople(o, null, ty, hh, list);
      o.push('<rect x="' + r1(x0) + '" y="' + r1(ty) + '" width="' + r1(x1 - x0) + '" height="' + r1(S.h * 0.04) + '" rx="4" class="si-table"/><rect x="' + r1(x0 + 6) + '" y="' + r1(ty + S.h * 0.04) + '" width="' + r1(x1 - x0 - 12) + '" height="' + r1(floor - ty - S.h * 0.04 + 3) + '" class="si-tablefront"/>');
      if(mix > 0.5){ var ld = D.DECIDE.harmony.leader; o.push(txt(x0 + slot * (ld + 0.5), ty + S.h * 0.04 + 17, 'Leader', 'si2-lead', 'middle', 12)); D.DECIDE.harmony.doubts.forEach(function(j){ o.push(thought(x0 + slot * (j + 0.5), ty - hh * (ph ? 0.92 : 1.0), ['Not sure…'], 'is-info', 12, x0 + slot * (j + 0.5), ty - hh * 0.7, clamp(t * 3, 0, 1))); }); }
      G.L = { tr: [S.x + S.w * 0.12, floor + (S.y + S.h - floor) * 0.36, S.x + S.w * 0.88, floor + (S.y + S.h - floor) * 0.36], like: ph ? [S.x + 8, S.y + 8, 120, 34] : [S.x + 12, S.y + 12, 140, 36], harm: ph ? [S.x + 136, S.y + 8, 140, 34] : [S.x + 160, S.y + 12, 170, 36] };
      if(ph){ G.L.like = [S.x + 8, S.y + S.h * 0.36, 134, 34]; G.L.harm = [S.x + S.w - 162, S.y + S.h * 0.36, 154, 34]; }
      [['like', 'Like-minded'], ['harm', 'Wants harmony']].forEach(function(q){ o.push(sign(G.L[q[0]], q[1], (q[0] === 'like') === (st.dc.mode === 'like'))); });
      return o.join('');
    }
    function bDecide(){
      var B = G.B, t = Dr.dcT, mix = Dr.dcMix, o = [boardBg(B, mix < 0.5 ? 'A like-minded group talks' : 'A group that wants harmony', '', true)], y = B.y + 62;
      if(mix < 0.5){
        var a0 = avg(D.DECIDE.like.start), a1 = avg(dcOpinions(t, 0));
        o.push(txt(B.x + 16, y, 'Average at the start: ' + a0.toFixed(1), 'si2-bsub', 'start', 14) + txt(B.x + 16, y + 26, 'Average now: ' + a1.toFixed(1), 'si2-bsub', 'start', 14));
        var pl = pill(B.x + B.w / 2, y + 70, t > 0.4 ? 'Group polarization' : 'Still talking', t > 0.4 ? 'is-norm' : 'is-none', 15); o.push(pl.svg);
        o.push(tlines(B.x + B.w / 2, y + 106, ['Same direction,', 'more extreme.'], 'si2-bsub', 'middle', 13));
      } else {
        var ys = yesCount(dcOpinions(t, 1));
        o.push(txt(B.x + 16, y, 'Saying yes in public: ' + ys + ' of 6', 'si2-bsub', 'start', 14) + txt(B.x + 16, y + 26, 'Doubts kept quiet: ' + (t > 0.1 ? 2 : 0), 'si2-bsub', 'start', 14) + txt(B.x + 16, y + 52, 'Other plans weighed: none', 'si2-bsub', 'start', 14));
        var pl2 = pill(B.x + B.w / 2, y + 92, t > 0.4 ? 'Groupthink' : 'Still talking', t > 0.4 ? 'is-info' : 'is-none', 15); o.push(pl2.svg);
      }
      return o.join('');
    }
    function car(x, y, w, cls, dir){
      var h = w * 0.42;
      return '<g class="si2-car ' + cls + '"><rect x="' + r1(x - w / 2) + '" y="' + r1(y - h * 0.55) + '" width="' + r1(w) + '" height="' + r1(h * 0.55) + '" rx="' + r1(h * 0.18) + '"/><path d="M' + r1(x - w * 0.28 * dir) + ' ' + r1(y - h * 0.55) + ' L' + r1(x - w * 0.16 * dir) + ' ' + r1(y - h) + ' L' + r1(x + w * 0.2 * dir) + ' ' + r1(y - h) + ' L' + r1(x + w * 0.34 * dir) + ' ' + r1(y - h * 0.55) + ' Z"/><rect class="si2-glass" x="' + r1(Math.min(x - w * 0.12 * dir, x + w * 0.22 * dir)) + '" y="' + r1(y - h * 0.92) + '" width="' + r1(w * 0.3) + '" height="' + r1(h * 0.32) + '" rx="3"/><circle class="si2-wheel" cx="' + r1(x - w * 0.3) + '" cy="' + r1(y) + '" r="' + r1(h * 0.2) + '"/><circle class="si2-wheel" cx="' + r1(x + w * 0.3) + '" cy="' + r1(y) + '" r="' + r1(h * 0.2) + '"/></g>';
    }
    function dAttr(){
      var S = G.S, o = [], ph = G.ph, v = Dr.atV, kn = Dr.atKnow, roadY = S.y + S.h * 0.66;
      o.push('<rect class="si2-sky" x="' + r1(S.x) + '" y="' + r1(S.y) + '" width="' + r1(S.w) + '" height="' + r1(S.h) + '" rx="14"/>');
      o.push('<rect class="si2-road" x="' + r1(S.x) + '" y="' + r1(roadY - S.h * 0.1) + '" width="' + r1(S.w) + '" height="' + r1(S.h * 0.3) + '"/><line class="si2-lane" x1="' + r1(S.x) + '" x2="' + r1(S.x + S.w) + '" y1="' + r1(roadY + S.h * 0.05) + '" y2="' + r1(roadY + S.h * 0.05) + '"/>');
      var cw = Math.min(S.w * 0.26, 170), bX = S.x + S.w * 0.24, aX = S.x + S.w * 0.62;
      o.push(car(bX, roadY + S.h * 0.14, cw, 'is-behind', 1));
      o.push(car(aX, roadY + S.h * 0.02, cw, 'is-cut', 1));
      o.push('<path class="si2-swerve" d="M' + r1(aX - cw * 0.9) + ' ' + r1(roadY + S.h * 0.15) + ' Q' + r1(aX - cw * 0.6) + ' ' + r1(roadY + S.h * 0.14) + ' ' + r1(aX - cw * 0.55) + ' ' + r1(roadY + S.h * 0.04) + '"/>');
      if(kn > 0.02 && v < 0.5) o.push('<g opacity="' + r1(kn * (1 - 2 * v) * 100) / 100 + '"><rect class="si2-note-card" x="' + r1(aX - cw * 0.46) + '" y="' + r1(roadY - S.h * 0.24) + '" width="' + r1(cw * 0.92) + '" height="40" rx="6"/>' + tlines(aX, roadY - S.h * 0.24 + 17, ['A sick child in back,', 'rushing to the hospital'], 'si2-note', 'middle', 12, 16) + '</g>');
      var thY = S.y + S.h * (ph ? 0.3 : 0.34), fs = ph ? 12 : 13;
      // the observer's thought (the driver behind), and the actor's (the driver who cut in)
      var obsL = kn > 0.5 ? ['Oh, an emergency.', 'Anyone might do that.'] : ['What a selfish jerk!'];
      o.push(thought(bX, thY, obsL, kn > 0.5 ? 'is-sit' : 'is-disp', fs, bX + cw * 0.05, roadY - S.h * 0.02, v > 0.5 ? 0.45 : 1));
      if(v > 0.02) o.push(thought(aX + (ph ? 0 : cw * 0.1), thY + (ph ? 44 : 0), ['I have to get my', 'kid to the hospital!'], 'is-sit', fs, aX, roadY - S.h * 0.12, v));
      var nmY = ph ? S.y + S.h - 8 : roadY + S.h * 0.225; o.push(txt(bX, nmY, 'Driver behind', 'si2-note', 'middle', 12) + txt(aX, nmY, 'Driver who cut in', 'si2-note', 'middle', 12));
      G.L = { tr: [bX, roadY + S.h * 0.31 - 2, aX, roadY + S.h * 0.31 - 2], know: ph ? [S.x + S.w - 156, S.y + 8, 148, 34] : [S.x + S.w - 150, S.y + 12, 138, 38] };
      if(ph){ G.L.tr[1] = G.L.tr[3] = S.y + S.h - 46; }
      o.push(sign(G.L.know, st.at.know ? 'Reason: shown' : 'Learn why', st.at.know));
      return o.join('');
    }
    function bAttr(){
      var B = G.B, o = [boardBg(B, 'What gets the blame', '', true)], tilt = Dr.atTilt, cx = B.x + B.w / 2, cy = B.y + (G.ph ? 96 : 120), arm = Math.min(B.w * 0.36, 120), ang = tilt * (G.ph ? 0.24 : 0.32);
      o.push('<path class="si2-stand" d="M' + r1(cx) + ' ' + r1(cy) + ' L' + r1(cx - 18) + ' ' + r1(cy + 60) + ' L' + r1(cx + 18) + ' ' + r1(cy + 60) + ' Z"/>');
      var lx = cx - arm * Math.cos(ang), ly = cy + arm * Math.sin(ang), rx = cx + arm * Math.cos(ang), ry = cy - arm * Math.sin(ang);
      o.push('<line class="si2-beam" x1="' + r1(lx) + '" y1="' + r1(ly) + '" x2="' + r1(rx) + '" y2="' + r1(ry) + '"/>');
      [[lx, ly, 'Character', 'is-disp'], [rx, ry, 'Situation', 'is-sit']].forEach(function(p){ o.push('<path class="si2-pan ' + p[3] + '" d="M' + r1(p[0] - 30) + ' ' + r1(p[1] + 18) + ' Q' + r1(p[0]) + ' ' + r1(p[1] + 34) + ' ' + r1(p[0] + 30) + ' ' + r1(p[1] + 18) + ' Z"/><line class="si2-str" x1="' + r1(p[0]) + '" y1="' + r1(p[1]) + '" x2="' + r1(p[0]) + '" y2="' + r1(p[1] + 18) + '"/>' + txt(p[0], p[1] - 12, p[2], 'si2-bsub', 'middle', 13)); });
      var name = st.at.v ? 'Actor-observer bias' : st.at.know ? 'Situation weighed too' : 'Fundamental attribution error', py = cy + (G.ph ? 80 : 112);
      o.push(pill(cx, py, name, st.at.v ? 'is-info' : st.at.know ? 'is-none' : 'is-norm', G.ph ? 13 : 14).svg);
      if(st.at.v && !G.ph) o.push(txt(cx, py + 34, 'The same act, two explanations.', 'si2-bsub', 'middle', 13));
      return o.join('');
    }
    function dPegs(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.84, pay = Dr.dsPay, kNow = st.ds.k;
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var hh = Math.min(S.h * 0.46, S.w * (ph ? 0.3 : 0.24)), tx = S.x + S.w * 0.24;
      // the dull task: a pegboard of square pegs to turn
      var pbw = Math.min(S.w * 0.24, 150), pbx = tx + hh * 0.2, pby = floor - hh * 0.48;
      o.push('<rect class="si-table" x="' + r1(pbx - 10) + '" y="' + r1(pby + pbw * 0.36) + '" width="' + r1(pbw + 20) + '" height="10" rx="3"/><rect class="si2-pegb" x="' + r1(pbx) + '" y="' + r1(pby) + '" width="' + r1(pbw) + '" height="' + r1(pbw * 0.36) + '" rx="4"/>');
      for(var r = 0; r < 3; r++) for(var c = 0; c < 8; c++) o.push('<rect class="si2-peg" x="' + r1(pbx + 8 + c * (pbw - 16) / 8) + '" y="' + r1(pby + 6 + r * pbw * 0.1) + '" width="' + r1(pbw * 0.05) + '" height="' + r1(pbw * 0.05) + '" transform="rotate(' + ((r + c) % 2 ? 45 : 0) + ' ' + r1(pbx + 8 + c * (pbw - 16) / 8 + pbw * 0.025) + ' ' + r1(pby + 6 + r * pbw * 0.1 + pbw * 0.025) + ')"/>');
      o.push(person({ x: tx, y: floor, h: hh, age: 20, skin: SKIN[1], hair: '#3B2A20', shirt: 'var(--cink)', seat: 1, pose: 'sit', facing: 1, face: 'neutral' }));
      o.push(txt(pbx + pbw / 2 + (G.ph ? -4 : 14), pby - 10, G.ph ? 'An hour of pegs' : 'An hour of turning pegs', 'si2-note', 'middle', 12));
      // then: telling the next student it was fun (or not)
      var sx = S.x + S.w * 0.7, lie = clamp(pay, 0, 1);
      o.push(person({ x: sx, y: floor, h: hh, age: 20, skin: SKIN[1], hair: '#3B2A20', shirt: 'var(--cink)', pose: 'stand', facing: 1, face: 'worried', prop: kNow > 0 ? function(p){ return '<rect class="si2-bill" x="' + r1(p.far[0] - p.HH * 1.0) + '" y="' + r1(p.far[1] - p.HH * 0.25) + '" width="' + r1(p.HH * 0.95) + '" height="' + r1(p.HH * 0.48) + '" rx="2"/>' + txt(p.far[0] - p.HH * 1.12, p.far[1] + p.HH * 0.1, kNow === 1 ? '$1' : '$20', 'si2-money', 'end', 15); } : null }));
      var sx2 = sx + hh * 0.55;
      o.push(person({ x: sx2, y: floor, h: hh * 0.98, age: 19, skin: CREW[3].skin, hair: CREW[3].hair, shirt: SHIRTS[2], pose: 'stand', facing: -1, face: 'neutral' }));
      if(lie > 0.02) o.push('<g opacity="' + r1(lie * 100) / 100 + '">' + bubble(sx + hh * 0.1, floor - hh * 1.08, '"It was really fun!"', 'is-me', ph ? 12 : 13) + '</g>');
      o.push(txt(tx, floor + (S.y + S.h - floor) * 0.7, 'You', 'si2-you', 'middle', 13) + txt(sx2 + hh * 0.08, floor + (S.y + S.h - floor) * 0.7, 'Next student', 'si2-note', 'middle', 12));
      G.L = { tr: [S.x + S.w * 0.2, floor + (S.y + S.h - floor) * 0.3, S.x + S.w * 0.8, floor + (S.y + S.h - floor) * 0.3] };
      G.L.tr = [S.x + S.w * 0.16, S.y + 48, S.x + S.w * 0.84, S.y + 48];
      o.push(qtrack(G.L.tr, 2, 'Payment for the lie:'));
      void lie;
      return o.join('');
    }
    function bDs(){
      var B = G.B, o = [boardBg(B, 'How enjoyable the task was, later', 'Festinger and Carlsmith (1959)')], v = Dr.dsR, c = PAY[st.ds.k], tv = D.FEST.rating[c];
      var x0 = B.x + 30, x1 = B.x + B.w - 30, y = B.y + (G.ph ? 76 : 96), X = function(s){ return lerp(x0, x1, (s + 5) / 10); };
      o.push('<line class="si2-scale" x1="' + r1(x0) + '" x2="' + r1(x1) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>');
      [-5, 0, 5].forEach(function(s){ o.push('<line class="si2-rtick" x1="' + r1(X(s)) + '" x2="' + r1(X(s)) + '" y1="' + r1(y - 8) + '" y2="' + r1(y + 8) + '"/>' + txt(X(s), y + 26, (s > 0 ? '+' : s < 0 ? '−' : '') + Math.abs(s), 'si2-tick', 'middle', 12)); });
      o.push(txt(x0, y - 18, 'Dull', 'si2-tick', 'middle', 12) + txt(x1, y - 18, 'Fun', 'si2-tick', 'middle', 12));
      o.push('<circle class="si2-dot" cx="' + r1(X(v)) + '" cy="' + r1(y) + '" r="10"/>' + txt(X(v), y - 18, Math.abs(v - tv) < 0.01 ? fmtRate(tv) : fmtRate(Math.round(v * 100) / 100), 'si2-val', 'middle', 17));
      // the tension (dissonance): the idea, not a measure
      var ten = Dr.dsTen, gy = y + (G.ph ? 52 : 76), gw = B.w - 60;
      o.push(txt(B.x + 30, gy, 'Tension from the lie (the idea)', 'si2-bsub', 'start', 13));
      o.push('<rect class="si2-track" x="' + r1(B.x + 30) + '" y="' + r1(gy + 10) + '" width="' + r1(gw) + '" height="14" rx="7"/><rect class="si2-bar is-bad" x="' + r1(B.x + 30) + '" y="' + r1(gy + 10) + '" width="' + r1(gw * ten) + '" height="14" rx="7"/>');
      var why = c === 'none' ? 'No lie, nothing to explain.' : c === 'one' ? '$1 does not explain the lie,' : '$20 explains the lie,', why2 = c === 'one' ? 'so the view of the task shifts.' : c === 'twenty' ? 'so the view stays put.' : '';
      o.push(tlines(B.x + 30, gy + 46, why2 ? [why, why2] : [why], 'si2-bsub', 'start', 13));
      return o.join('');
    }
    function dTV(){
      var S = G.S, o = [], ph = G.ph, floor = S.y + S.h * 0.86, care = Dr.psCare, strong = Dr.psStrong > 0.5, star = Dr.psStar > 0.5, route = psRoute(st.ps.care);
      o.push(floorRoom(S.x, S.y, S.w, S.h, floor));
      var tvx = S.x + S.w * (ph ? 0.52 : 0.56), tvw = Math.min(S.w * (ph ? 0.44 : 0.38), 300), tvh = tvw * 0.62, tvy = S.y + S.h * 0.14;
      o.push('<rect class="si2-tv" x="' + r1(tvx) + '" y="' + r1(tvy) + '" width="' + r1(tvw) + '" height="' + r1(tvh) + '" rx="8"/><rect class="si2-screen" x="' + r1(tvx + 8) + '" y="' + r1(tvy + 8) + '" width="' + r1(tvw - 16) + '" height="' + r1(tvh - 16) + '" rx="4"/><rect class="si2-tvstand" x="' + r1(tvx + tvw * 0.4) + '" y="' + r1(tvy + tvh) + '" width="' + r1(tvw * 0.2) + '" height="' + r1(floor - tvy - tvh) + '"/>');
      // the ad: a speaker and an argument panel
      var spx = tvx + tvw * 0.26, spy = tvy + tvh - 10, sh = tvh * 0.7;
      o.push(person({ x: spx, y: spy, h: sh, age: 30, skin: SKIN[2], hair: '#1E1A16', hairStyle: star ? 'long' : 'short', shirt: star ? 'var(--si-s1)' : 'var(--si-coat)', pose: 'point', facing: 1, face: 'smile' }));
      if(star) for(var k = 0; k < 3; k++){ var a = k * 2.1 + 0.4, sx = spx + Math.cos(a) * sh * 0.42, sy = spy - sh * 0.82 + Math.sin(a) * sh * 0.3; o.push('<path class="si2-spark" d="M' + r1(sx) + ' ' + r1(sy - 6) + ' L' + r1(sx + 2) + ' ' + r1(sy - 2) + ' L' + r1(sx + 6) + ' ' + r1(sy) + ' L' + r1(sx + 2) + ' ' + r1(sy + 2) + ' L' + r1(sx) + ' ' + r1(sy + 6) + ' L' + r1(sx - 2) + ' ' + r1(sy + 2) + ' L' + r1(sx - 6) + ' ' + r1(sy) + ' L' + r1(sx - 2) + ' ' + r1(sy - 2) + ' Z"/>'); }
      var ax = tvx + tvw * 0.52, aw = tvw * 0.4, ay = tvy + 18, ah = tvh - 36;
      o.push('<rect class="si2-argp" x="' + r1(ax) + '" y="' + r1(ay) + '" width="' + r1(aw) + '" height="' + r1(ah) + '" rx="4"/>');
      if(strong){ [0.35, 0.55, 0.8].forEach(function(f, i){ var bwd = aw / 5; o.push('<rect class="si2-argbar" x="' + r1(ax + bwd * (0.7 + i * 1.4)) + '" y="' + r1(ay + ah - 8 - (ah - 30) * f) + '" width="' + r1(bwd) + '" height="' + r1((ah - 30) * f) + '"/>'); }); o.push(txt(ax + aw / 2, ay + 16, 'Tested', 'si2-adtx', 'middle', 12)); }
      else o.push(tlines(ax + aw / 2, ay + ah / 2 - 4, ['Just', 'great!'], 'si2-adtx', 'middle', 13, 18));
      // the viewer on the couch, and what they take in
      var cx = S.x + S.w * 0.2, hh = Math.min(S.h * 0.44, S.w * 0.24);
      o.push('<rect class="si2-couch" x="' + r1(cx - hh * 0.5) + '" y="' + r1(floor - hh * 0.42) + '" width="' + r1(hh * 1.1) + '" height="' + r1(hh * 0.42) + '" rx="10"/>');
      o.push(person({ x: cx, y: floor - hh * 0.04, h: hh, age: 25, skin: SKIN[1], hair: '#3B2A20', shirt: 'var(--cink)', pose: 'sit', facing: 1, face: route === 'central' ? 'neutral' : 'smile' }));
      var think = route === 'central' ? (strong ? ['Good evidence.', 'Convincing.'] : ['Weak reasons.', 'Not convinced.']) : (star ? ['I love her!'] : ['Meh.']);
      o.push(thought(cx + hh * 0.2, floor - hh * 1.32, think, route === 'central' ? 'is-sit' : 'is-norm', ph ? 12 : 13, cx + hh * 0.05, floor - hh * 0.92));
      o.push(txt(cx, floor + (S.y + S.h - floor) * 0.72, 'You, watching', 'si2-you', 'middle', 13));
      G.L = { tr: [S.x + S.w * 0.1, floor + (S.y + S.h - floor) * 0.3, S.x + S.w * 0.9, floor + (S.y + S.h - floor) * 0.3], arg: [tvx, tvy + tvh + 10, tvw * 0.48, 34], star: [tvx + tvw * 0.52, tvy + tvh + 10, tvw * 0.48, 34] };
      G.L.tr = [S.x + S.w * 0.07, S.y + 48, S.x + Math.min(S.w * 0.46, tvx - S.x - 40), S.y + 48];
      o.push(qtrack(G.L.tr, 4, 'How much it matters to you:'));
      if(ph){ G.L.arg = [tvx, tvy + tvh + 8, tvw, 30]; G.L.star = [tvx, tvy + tvh + 44, tvw, 30]; }
      [['arg', st.ps.strong ? 'Strong reasons' : 'Weak reasons'], ['star', st.ps.famous ? 'Famous star' : 'Unknown actor']].forEach(function(q){ o.push(sign(G.L[q[0]], q[1], false, ph ? 12 : 13)); });
      void care;
      return o.join('');
    }
    function bTV(){
      var B = G.B, route = psRoute(st.ps.care), o = [boardBg(B, 'The viewer\'s attitude after the ad', '', true)], v = Dr.psM;
      var x0 = B.x + 30, x1 = B.x + B.w - 30, y = B.y + (G.ph ? 74 : 96), X = function(s){ return lerp(x0, x1, (s + 3) / 6); };
      o.push('<line class="si2-scale" x1="' + r1(x0) + '" x2="' + r1(x1) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>');
      [-3, 0, 3].forEach(function(s){ o.push('<line class="si2-rtick" x1="' + r1(X(s)) + '" x2="' + r1(X(s)) + '" y1="' + r1(y - 8) + '" y2="' + r1(y + 8) + '"/>'); });
      o.push(txt(x0, y + 26, 'Against', 'si2-tick', 'middle', 12) + txt(X(0), y + 26, 'Neutral', 'si2-tick', 'middle', 12) + txt(x1, y + 26, 'For it', 'si2-tick', 'middle', 12));
      o.push('<circle class="si2-dot" cx="' + r1(X(clamp(v, -3, 3))) + '" cy="' + r1(y) + '" r="10"/>');
      var py = y + (G.ph ? 60 : 74); o.push(pill(B.x + B.w / 2, py, route === 'central' ? 'Central route' : 'Peripheral route', route === 'central' ? 'is-sit' : 'is-norm', 15).svg);
      var l1 = route === 'central' ? (st.ps.strong ? 'The reasons decide.' : 'Weak reasons fail.') : (st.ps.famous ? 'The famous face decides.' : 'No cue to follow.'), l2 = route === 'central' ? (st.ps.strong ? 'The change lasts.' : 'Little change.') : (st.ps.famous ? 'The change fades fast.' : 'Little change.');
      o.push(tlines(B.x + B.w / 2, py + 34, [l1, l2], 'si2-bsub', 'middle', 13));
      return o.join('');
    }
    var DRAW = { conform: [dConform, bConform], why: [dWhy, bWhy], obey: [dObey, bObey], bystand: [dBy, bBy], audience: [dAud, bAud], team: [dTeam, bTeam], decide: [dDecide, bDecide], attrib: [dAttr, bAttr], dissonance: [dPegs, bDs], persuade: [dTV, bTV] };

    /* ================================================================ paint, controls, cause line */
    function paint(){
      if(!G) return;
      var d = DRAW[st.tab];
      gDyn.innerHTML = d[0]() + d[1]();
      placeControls(); causeNow();
    }
    var ALL = { conform: [hCf, tAlly], why: [hWhy, tPriv], obey: [hOb, hAuth], bystand: [hBy], audience: [hAu, tSkill], team: [hTm], decide: [hDc, tLike, tHarm], attrib: [hAt, tKnow], dissonance: [hDs], persuade: [hPs, tArg, tStar] };
    function showCtl(c, on){ if(c.hide) c.hide(!on); else c.el.hidden = !on; }
    function placeControls(){
      Object.keys(ALL).forEach(function(t){ ALL[t].forEach(function(c){ showCtl(c, t === st.tab); }); });
      var l = G.L;
      ALL[st.tab].forEach(function(c){ if(c.place && c.knob) c.place(); });
      if(st.tab === 'conform') tAlly.place(l.ally);
      if(st.tab === 'why') tPriv.place(l.priv);
      if(st.tab === 'audience') tSkill.place(l.skill);
      if(st.tab === 'decide'){ tLike.place(l.like); tHarm.place(l.harm); }
      if(st.tab === 'attrib') tKnow.place(l.know);
      if(st.tab === 'persuade'){ tArg.place(l.arg); tStar.place(l.star); }
      sceneBox.setAttribute('aria-label', sceneLabel());
    }
    function sceneLabel(){
      switch(st.tab){
        case 'conform': return 'Asch\'s line task: ' + cfSay();
        case 'why': return 'The line task close up, lines ' + CLEAR_TAG[st.why.c].toLowerCase() + ', answering ' + (st.why.priv ? 'in private' : 'out loud') + '. ' + whySay(st.why.c, st.why.priv);
        case 'obey': return 'Milgram\'s laboratory. ' + obSay();
        case 'bystand': return 'The intercom booths. ' + bySay();
        case 'audience': return 'A pool hall. ' + auSay();
        case 'team': return 'A shouting study. ' + tmSay();
        case 'decide': return 'A jury discussing, ' + st.dc.t * 5 + ' minutes in. ' + dcSayAt(st.dc.t / 12) + ' A sketch.';
        case 'attrib': return 'A car cuts in front of another. ' + atSay(st.at.v, st.at.know) + ' A sketch.';
        case 'dissonance': return 'The dull task, then the lie. ' + dsSay();
        default: return 'A viewer watching an ad. ' + psSayAt(st.ps.care) + ' A sketch.';
      }
    }
    var taken = null;
    function take(t){ taken = { tab: st.tab, t: t }; cause.take(t); }
    function untake(){ taken = null; }
    function causeNow(){
      if(taken && taken.tab === st.tab){ cause.take(taken.t); return; }
      switch(st.tab){
        case 'conform': { var p = cfPct(st.cf.i, st.cf.ally), lab = p == null ? 'not run' : pubPct(Dr.cfBar, p) + (SIZES[st.cf.i] ? ' went along' : ' wrong answers'); return cause.set([{ t: SIZES[st.cf.i] ? SIZE_SAY[st.cf.i] + (SIZES[st.cf.i] === 1 ? ' says B first' : ' say B first') : 'Judging alone', role: SIZES[st.cf.i] ? 'bad' : 'ink' }].concat(st.cf.ally ? [{ t: 'an ally says C', role: 'good', join: '+' }] : []).concat([{ t: lab, role: 'res' }])); }
        case 'why': { var cl = whyClear(st.why.c); return cause.set([{ t: CLEAR_TAG[st.why.c], role: 'ink' }, { t: st.why.priv ? 'in private' : 'out loud', role: 'ink', join: '+' }, { t: cl ? (st.why.priv ? 'writes C: no conformity' : 'says B, believes C: normative') : 'believes B: informational', role: cl ? (st.why.priv ? 'good' : 'bad') : 'info' }]); }
        case 'obey': { var v = obPct(st.ob.p, st.ob.a), nn = Math.round(Dr.obBar * 0.4); return cause.set([{ t: PLACE_TAG[st.ob.p], role: 'ink' }, { t: AUTH_TAG[st.ob.a], role: 'bad', join: '+' }, { t: v == null ? 'not run by Milgram' : nn + ' of 40 obeyed to the end', role: 'res' }]); }
        case 'bystand': { var c = Math.round(Dr.byN); return cause.set([{ t: c ? c + (c === 1 ? ' other hears' : ' others hear') : 'Only you hear', role: 'ink' }, { t: c === 0 ? 'all yours to act' : c === 1 ? 'your share: half' : 'your share: a fifth', role: 'bad' }, { t: Math.round(Dr.byBar) + '% reported in time', role: 'res' }]); }
        case 'audience': { var f = D.FACIL[st.au.good ? 'good' : 'poor']; return cause.set([{ t: st.au.good ? 'Practiced player' : 'Weaker player', role: 'ink' }, { t: st.au.w ? '4 watching' : 'no one watching', role: 'bad', join: '+' }, { t: Math.round(Dr.auBar) + '% of shots' + (st.au.w ? ' (' + f[0] + '% alone)' : ''), role: 'res' }]); }
        case 'team': return cause.set([{ t: st.tm.k ? 'Group of ' + TEAM_N[st.tm.k] + ', effort pooled' : 'Shouting alone', role: 'ink' }, { t: Math.round(Dr.tmBar) + '% of solo effort', role: 'res' }]);
        case 'decide': { var t = Dr.dcT; if(st.dc.mode === 'like') return cause.set([{ t: 'Like-minded talk, ' + st.dc.t * 5 + ' min', role: 'ink' }, { t: 'average ' + avg(D.DECIDE.like.start).toFixed(1) + ' to ' + avg(dcOpinions(t, Dr.dcMix)).toFixed(1), role: 'res' }, { t: t > 0.4 ? 'group polarization' : 'still talking', role: 'bad' }]);
          return cause.set([{ t: 'Pressure for harmony, ' + st.dc.t * 5 + ' min', role: 'ink' }, { t: yesCount(dcOpinions(t, Dr.dcMix)) + ' of 6 say yes, 2 doubt', role: 'res' }, { t: t > 0.4 ? 'groupthink' : 'still talking', role: 'info' }]); }
        case 'attrib': return st.at.v ? cause.set([{ t: 'Your own act', role: 'ink' }, { t: 'blame the situation', role: 'sit' }, { t: 'actor-observer bias', role: 'info' }]) : st.at.know ? cause.set([{ t: 'Someone else\'s act + the reason', role: 'ink' }, { t: 'situation weighed', role: 'sit' }]) : cause.set([{ t: 'Someone else\'s act', role: 'ink' }, { t: 'blame their character', role: 'bad' }, { t: 'fundamental attribution error', role: 'bad' }]);
        case 'dissonance': { var cc = PAY[st.ds.k], v2 = Dr.dsR, tv = D.FEST.rating[cc]; return cause.set([{ t: PAY_TAG[st.ds.k], role: 'ink' }, { t: cc === 'none' ? 'nothing to explain' : cc === 'one' ? 'no good reason for the lie' : 'the money explains the lie', role: cc === 'one' ? 'bad' : 'ink' }, { t: 'task rated ' + (Math.abs(v2 - tv) < 0.01 ? fmtRate(tv) : fmtRate(Math.round(v2 * 100) / 100)), role: 'res' }]); }
        default: { var rt = psRoute(st.ps.care); return cause.set([{ t: 'Matters ' + CARE_TAG[st.ps.care].toLowerCase(), role: 'ink' }, { t: rt === 'central' ? 'central route' : 'peripheral route', role: rt === 'central' ? 'sit' : 'bad' }, { t: rt === 'central' ? (st.ps.strong ? 'strong reasons persuade' : 'weak reasons fail') : (st.ps.famous ? 'the star persuades' : 'little effect'), role: 'res' }]); }
      }
    }

    /* ================================================================ cue and tour */
    var CUE = {
      conform: { text: 'Drag to seat more people', at: function(){ var p = trackAt(st.cf.i, 6); return [p[0], p[1] + 58]; }, side: 'below' },
      why: { text: 'Drag how clear the lines are', at: function(){ var p = trackAt(st.why.c, 3); return [p[0], p[1] + 56]; }, side: 'below' },
      obey: { text: 'Drag the learner closer', at: function(){ var l = L(); return l && l.lx ? [l.lx[st.ob.p] - 40, l.ly - 40] : [0, 0]; }, side: 'left' },
      bystand: { text: 'Drag to let more hear', at: function(){ var l = L(); return l && l.bx ? [l.bx[st.by.k] + 14, l.by - 46] : [0, 0]; }, side: 'right' },
      audience: { text: 'Drag the watchers in', at: function(){ var p = trackAt(st.au.w, 1); return [p[0] - 30, p[1] - 40]; }, side: 'left' },
      team: { text: 'Drag to add shouters', at: function(){ var l = L(); return l && l.bx ? [l.bx[st.tm.k] + 14, l.by - 40] : [0, 0]; }, side: 'right' },
      decide: { text: 'Drag the minutes of talk', at: function(){ var p = trackAt(st.dc.t, 12); return [p[0] + 20, p[1] - 44]; }, side: 'right' },
      attrib: { text: 'Drag to switch drivers', at: function(){ var p = trackAt(st.at.v, 1); return [p[0] + 24, p[1] - 44]; }, side: 'right' },
      dissonance: { text: 'Drag the payment', at: function(){ var p = trackAt(st.ds.k, 2); return [p[0], p[1] - 50]; }, side: 'above' },
      persuade: { text: 'Drag how much it matters', at: function(){ var p = trackAt(st.ps.care, 4); return [p[0], p[1] - 50]; }, side: 'above' } };
    var cues = {};
    TABS.forEach(function(t){ cues[t.value] = K.cue(layer, { key: 'appsych-si-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); }, side: CUE[t.value].side }); });
    function hideCue(u){ var c = cues[st.tab]; if(c && c.active()) c.hide(u); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      conform: [{ id: 'cf', text: 'Drag along the table to seat people who all say the wrong line, B, before you answer.', target: function(){ return hCf.knob; } }, { id: 'ally', text: 'Ally: one person who says the right line, C, first.', target: function(){ return tAlly.el; } }],
      why: [{ id: 'why', text: 'Drag to make line B nearly equal or obviously longer than the standard.', target: function(){ return hWhy.knob; } }, { id: 'priv', text: 'Switch between answering out loud and writing in private.', target: function(){ return tPriv.el; } }],
      obey: [{ id: 'ob', text: 'Drag the learner from behind the wall into the room.', target: function(){ return hOb.knob; } }, { id: 'auth', text: 'This quiet track changes who gives the orders, and where.', target: function(){ return hAuth.knob; } }],
      bystand: [{ id: 'by', text: 'Drag to light the booths of other students who can hear the seizure.', target: function(){ return hBy.knob; } }],
      audience: [{ id: 'au', text: 'Drag the four watchers to the pool table.', target: function(){ return hAu.knob; } }, { id: 'skill', text: 'Switch between a practiced player and a weaker one.', target: function(){ return tSkill.el; } }],
      team: [{ id: 'tm', text: 'Drag to add people you believe shout with you.', target: function(){ return hTm.knob; } }],
      decide: [{ id: 'dc', text: 'Drag the minutes of discussion and watch the opinions on the ruler.', target: function(){ return hDc.knob; } }, { id: 'mode', text: 'Switch between a like-minded group and a group that wants harmony.', target: function(){ return tHarm.el; } }],
      attrib: [{ id: 'at', text: 'Drag to see the same moment from the other driver\'s seat.', target: function(){ return hAt.knob; } }, { id: 'know', text: 'Learn why: the reason the driver cut in.', target: function(){ return tKnow.el; } }],
      dissonance: [{ id: 'ds', text: 'Drag the payment for telling the next student the dull task was fun.', target: function(){ return hDs.knob; } }],
      persuade: [{ id: 'ps', text: 'Drag how much the topic matters to the viewer.', target: function(){ return hPs.knob; } }, { id: 'arg', text: 'Switch the ad\'s arguments, or its speaker.', target: function(){ return tArg.el; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-si-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }

    /* ================================================================ tabs, layout, modes */
    function stopAll(){ settleAll(); TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); }); }
    function setTab(v){
      if(v === st.tab) return;
      stopAll(); hideCue(false); untake();
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]);
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + HASH[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), Hd = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === Hd && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Hd); svg.setAttribute('width', Wd); svg.setAttribute('height', Hd);
      G = geo(Wd, Hd); paint();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    var ref = document.createElement('div'); ref.className = 'ls-sec si2-ref';
    ref.innerHTML = refHtml();
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });
    function shown(mode){
      st.mode = mode;
      if(mode !== 'explore'){ stopAll(); hideCue(false); return; }
      setTimeout(function(){ layoutNow(true); showCue(); }, 30);
    }
    tgAll(); settleAll();
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ stopAll(); paint(); } });
    try{ new MutationObserver(function(){ if(G) paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });

    // for the sweep (scripts/tools-v2/appsych-social-influence-sweep.mjs)
    window.__si2 = { S: function(){ return JSON.parse(JSON.stringify({ tab: st.tab, cf: st.cf, why: st.why, ob: st.ob, by: st.by, au: st.au, tm: st.tm, dc: st.dc, at: st.at, ds: st.ds, ps: st.ps, Dr: Dr })); },
      G: function(){ return G; }, D: D, busy: function(){ return !!raf; }, cfPct: cfPct, obPct: obPct, dcOpinions: dcOpinions, psMeter: psMeter, SIZES: SIZES, BY_O: BY_O, TEAM_N: TEAM_N, PAY: PAY,
      set: function(o){
        untake();
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.cf){ Object.assign(st.cf, o.cf); hCf.value(st.cf.i); tAlly.pressed(st.cf.ally); tgConform(); }
        if(o.why){ Object.assign(st.why, o.why); hWhy.value(st.why.c); tPriv.pressed(st.why.priv); tgWhy(); }
        if(o.ob){ Object.assign(st.ob, o.ob); hOb.value(st.ob.p); hAuth.value(st.ob.a); tgObey(); }
        if(o.by){ Object.assign(st.by, o.by); hBy.value(st.by.k); tgBy(); }
        if(o.au){ Object.assign(st.au, o.au); hAu.value(st.au.w); tSkill.pressed(!st.au.good); tgAu(); }
        if(o.tm){ Object.assign(st.tm, o.tm); hTm.value(st.tm.k); tgTm(); }
        if(o.dc){ if(o.dc.mode) setDcMode(o.dc.mode); if(o.dc.t != null){ st.dc.t = o.dc.t; hDc.value(o.dc.t); Tg.dcT = Dr.dcT = o.dc.t / 12; } }
        if(o.at){ Object.assign(st.at, o.at); hAt.value(st.at.v); tKnow.pressed(st.at.know); tgAt(); }
        if(o.ds){ Object.assign(st.ds, o.ds); hDs.value(st.ds.k); tgDs(); }
        if(o.ps){ Object.assign(st.ps, o.ps); hPs.value(st.ps.care); tArg.pressed(!st.ps.strong); tStar.pressed(!st.ps.famous); tgPs(); }
        if(o.now) settleAll();
        paint();
      } };
    return { stage: stage, ref: ref, shown: shown };
  }
  function refHtml(){
    var A = D.ASCH, d = D.DARLEY, f = D.FACIL, l = D.LOAF, F = D.FEST.rating;
    function sgn(v){ return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2); }
    function row(c){ return '<tr><td>' + esc(c.name) + '</td><td>' + (c.pct % 1 ? c.pct.toFixed(1) : c.pct) + '% (' + Math.round(c.pct * 0.4) + ' of 40)</td></tr>'; }
    return '<p class="si2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Conformity: Asch\'s line studies</h3><p>Students judged which of three lines matched a standard line. Everyone else at the table was working with the experimenter and, on 12 of 18 trials, gave the same wrong answer first. Answers that went along with the wrong majority: alone ' + A.sizes[0][1] + '%; with 1 person ' + A.sizes[1][1] + '%, 2 people ' + A.sizes[2][1] + '%, 3 people ' + A.sizes[3][1] + '%, 4 people ' + A.sizes[4][1] + '%, 8 people ' + A.sizes[5][1] + '%, 10 to 15 people ' + A.sizes[6][1] + '% (Asch, 1951, 1956). With one ally who answered right, ' + A.partner + '% (Asch, 1952; tested with a majority of about six or more, so the tool shows it only from 6 people up). About three quarters went along at least once; about a quarter never did. Majorities of 5 to 7 and 9 were not run, so the tool has no stops there.</p>' +
      '<p>Later: a 2023 replication in Switzerland found about 33% (Franzen and Mader, 2023); a review of 133 studies found more conformity in collectivist cultures and less in later US studies (Bond and Smith, 1996).</p>' +
      '<h3 class="ls-title-l">Why go along: normative or informational</h3><p><b>Normative influence</b>: going along to fit in or avoid standing out, while privately disagreeing; it shrinks when answers are private (Deutsch and Gerard, 1955). <b>Informational influence</b>: going along because you believe the others know better, most when the situation is unclear; it stays even in private (Sherif\'s point of light that seems to move is the classic case). The Why tab is a sketch of this difference, not a study\'s numbers.</p>' +
      '<h3 class="ls-title-l">Obedience: Milgram</h3><p>Men aged 20 to 50 were told to give a "learner" (an actor who got no shocks) stronger shocks for each mistake, up to 450 V. Percent who went to the end, 40 men per condition:</p><table class="si2-tbl"><tbody>' + D.MILGRAM.map(row).join('') + '</tbody></table>' +
      '<p class="bt-small">The phone, office and refusing-peer conditions were run with the learner heard protesting through the wall, so the tool shows those only with that learner place; any other pairing says "not run". Sources: Milgram (1963, 1974).</p><p><b>Ethics.</b> The studies used deception and caused real distress; participants were debriefed, but the studies led to stronger protections and would not be approved today as run. A partial replication that stopped at 150 V found 70% went past that point, against Milgram\'s 82.5% (Burger, 2009); across 21 conditions obedience averaged about 43% (Haslam and colleagues, 2014).</p><p><b>A contested study, not drawn.</b> Zimbardo\'s Stanford prison study (1971) is often taught as proof that roles and situations turn people cruel. It is contested: recordings released later show the guards were encouraged to be tough (Le Texier, 2019), which Zimbardo disputed; it was never properly replicated; and a later prison study run for the BBC (Reicher and Haslam, 2006) found something different. The tool does not draw it.</p>' +
      '<h3 class="ls-title-l">Bystanders: Darley and Latané</h3><p>Students talked over an intercom and heard another student (a recording) have a seizure. Reported it before it ended: alone ' + d.beforeEnd[0] + '%, with 1 other listener ' + d.beforeEnd[1] + '%, with 4 others ' + d.beforeEnd[2] + '%; average time to report ' + d.seconds[0] + ', ' + d.seconds[1] + ' and ' + d.seconds[2] + ' seconds (Darley and Latané, 1968). This is <b>diffusion of responsibility</b>; the share of responsibility on your booth is the idea, not a measure. Later: the effect is weaker when the danger is clear (Fischer and colleagues, 2011), and in real public conflicts someone helped in about 9 of 10 cases (Philpot and colleagues, 2020).</p>' +
      '<h3 class="ls-title-l">Audience: social facilitation</h3><p>Pool players were watched by four people or not: good players went from ' + f.good[0] + '% to ' + f.good[1] + '% of shots made, weaker players from ' + f.poor[0] + '% to ' + f.poor[1] + '% (Michaels and colleagues, 1982). An audience raises arousal, which helps easy, practiced tasks and hurts hard or new ones.</p>' +
      '<h3 class="ls-title-l">Team effort: social loafing</h3><p>Blindfolded people with headphones shouted alone or in groups they believed shouted with them: each person\'s effort was ' + l.effort[1] + '% of shouting alone in a believed pair and ' + l.effort[2] + '% in a believed group of six (Latané, Williams and Harkins, 1979). When effort is pooled and no one is measured alone, people slack.</p>' +
      '<h3 class="ls-title-l">Group decisions: polarization and groupthink</h3><p><b>Group polarization</b>: a group whose members already lean one way leans further that way after discussing it. <b>Groupthink</b>: a close group wanting harmony silences doubts and stops weighing other options. The ruler is a sketch of the idea, not data.</p>' +
      '<h3 class="ls-title-l">Attribution</h3><p>The <b>fundamental attribution error</b>: explaining someone else\'s behavior by personality and underrating the situation. The <b>actor-observer bias</b>: explaining your own behavior by the situation and the same behavior in others by personality. The <b>self-serving bias</b> (credit for success, blame the situation for failure) is practiced in Test yourself. The balance is a sketch.</p>' +
      '<h3 class="ls-title-l">Cognitive dissonance: Festinger and Carlsmith</h3><p>Students did an hour of dull tasks, then were paid $1 or $20 to tell the next student it was fun; a control group told no one. Later they rated how enjoyable the task was (−5 to +5): no lie ' + sgn(F.none) + ', $1 ' + sgn(F.one) + ', $20 ' + sgn(F.twenty) + ' (Festinger and Carlsmith, 1959). $20 explained the lie; $1 did not, so the $1 group eased the tension by liking the task more. The tension bar is the idea, not a measure. Participants were deceived and debriefed.</p>' +
      '<h3 class="ls-title-l">Persuasion: two routes</h3><p>The <b>central route</b>: when a message matters to you and you can think about it, the quality of its arguments decides, and the change lasts. The <b>peripheral route</b>: when you are not thinking hard, surface cues (a famous or attractive speaker, music) decide, and the change fades. The attitude scale is a sketch.</p>' +
      '<p class="bt-small">The bars, counts and ratings are the published results named under each board; people in the scenes are illustrations. Practice: Test yourself has eight kinds of invented scenarios.</p>';
  }

  /* ------------------------------------------------------------ mount */
  T.mount('social-influence', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'social-influence',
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
    T.drill(host, data, { slug: 'social-influence', noun: 'drill',
      generate: function(r, ctx, type){ return D.generate(r, ctx, type); },
      types: [{ value: 'conformity', label: 'Conformity: normative or informational' }, { value: 'obedience', label: 'Obedience' }, { value: 'bystander', label: 'Bystanders' },
        { value: 'groups', label: 'Group effects' }, { value: 'attribution', label: 'Attribution' }, { value: 'compliance', label: 'Getting people to comply' },
        { value: 'dissonance', label: 'Dissonance and beliefs' }, { value: 'persuasion', label: 'Persuasion routes' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { conformity: 'Why go along?', obedience: 'An order, or not?', bystander: 'Why does no one help?', groups: 'A group effect', attribution: 'Explaining behavior', compliance: 'Getting a yes', dissonance: 'Attitudes and beliefs', persuasion: 'Which route?' }[p.type] || 'Practice problem'; }
    });
  }
})();
