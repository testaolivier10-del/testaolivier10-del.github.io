/* Model Studio model: ApHugMath.modelStudio (docs/aphug-architecture.md, "Tools";
   docs/aphug-spec.md section 3.1). OWNED BY THIS TOOL ONLY (builder T1,
   docs/aphug-briefs/t1.md): no other tool edits this file, and this tool edits
   no shared file. Pure functions, no DOM, so the validator
   (scripts/lib/aphug-tool-checks/model-studio.mjs) and the test
   (scripts/test/aphug-tool-model-studio.test.mjs) run exactly this code.

   Content lives in human-geography/data/tools/model-studio.json: one context
   per model the CED names (its topic, so it unlocks with that topic), each
   with its model (ApHugModel: rings, sectors, stages, tiers or free spots on
   a drawn figure), its decoy pieces, the reasons each piece goes where it
   does, how to apply it (apply.kind), and its limits.

   A problem (generate(r, ctx), for ApHugTools.drill) has three parts:
     build   a model step: the pieces (shuffled, with up to two decoys) into
             their places, graded piece by piece, the slip named
     apply   one or two steps on a case: a map (ApHugMap spec), a plot
             (ApHugPlot spec) or a table; every number from ApHugCalc
     limits  a choice: one real limitation, against what the model claims
             and statements that misread it
   p.figs.build and p.figs.apply say what the stage shows for each part;
   each step names its figure (step.fig).

   Figures (figure(id, model)): the drawings for the free layouts (and the
   transition model's chart). Shapes only: every word, and every slot
   number, is HTML laid over the picture by percent (spots, labels) or under
   it (legend), so it stays legible at 360 px. overlaps(fig, px) measures
   those boxes at a given width. */
(function(root){
  'use strict';
  var M = root.ApHugMath;
  if(!M) return;
  function Calc(){ return root.ApHugCalc; }
  function Mdl(){ return root.ApHugModel; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plain(s){ return String(s == null ? '' : s).replace(/<[^>]+>/g, ''); }
  function thou(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var CA_IDS = ['north', 'northeast', 'east', 'capital', 'west', 'central', 'south', 'coast'];
  var CA_NAME = { north: 'Northern Hills', northeast: 'Lake District', east: 'Eastern Plains', capital: 'Capital Region', west: 'Western Uplands', central: 'Central Valley', south: 'Southern Forest', coast: 'South Coast' };
  // provinces that share a border (from the outlines in figures/base/country-a.json)
  var CA_NB = { north: ['northeast', 'west', 'central'], northeast: ['north', 'east', 'capital'], east: ['northeast', 'capital', 'coast'], capital: ['northeast', 'east', 'central', 'south', 'coast'], west: ['north', 'central', 'south'], central: ['north', 'capital', 'west'], south: ['capital', 'west', 'coast'], coast: ['east', 'capital', 'south'] };
  var COUNTRIES = ['Country K', 'Country L', 'Country N', 'Country P', 'Country R', 'Country T'];

  /* ------------------------------------------------------------ figures */
  var W = 600, H = 400;
  var COL = { land: '#F3EEE2', line: '#5B564E', water: '#BFD9EA', waterLine: '#5E8FB0', rail: '#3A3631', road: '#C99A2E', z: ['#E1F1F4', '#F2E3C9', '#E4DCF0', '#DCEFE2', '#F5D9CF', '#D7E6F5'], core: '#FFFFFF', ink: '#1B1B1B', accent: '#094953' };
  function pt(cx, cy, r, a){ var t = a * Math.PI / 180; return [r1(cx + r * Math.cos(t)), r1(cy + r * Math.sin(t))]; }
  function wedge(cx, cy, r0, r1_, a0, a1, fill){
    var p0 = pt(cx, cy, r1_, a0), p1 = pt(cx, cy, r1_, a1), q1 = pt(cx, cy, r0, a1), q0 = pt(cx, cy, r0, a0), big = (a1 - a0) > 180 ? 1 : 0;
    return '<path d="M' + q0 + 'L' + p0 + 'A' + r1_ + ' ' + r1_ + ' 0 ' + big + ' 1 ' + p1 + 'L' + q1 + (r0 > 0 ? 'A' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + q0 : '') + 'Z" fill="' + fill + '" stroke="' + COL.line + '" stroke-width="1.2" stroke-linejoin="round"/>';
  }
  function circle(cx, cy, r, fill, extra){ return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + COL.line + '" stroke-width="1.2"' + (extra || '') + '/>'; }
  function hex(cx, cy, r, attrs){ var p = []; for(var i = 0; i < 6; i++) p.push(pt(cx, cy, r, 60 * i + 30).join(' ')); return '<polygon points="' + p.join(' ') + '" ' + attrs + '/>'; }
  function rail(d){ return '<path d="' + d + '" fill="none" stroke="' + COL.rail + '" stroke-width="5"/><path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="7 7"/>'; }
  function road(d, w){ return '<path d="' + d + '" fill="none" stroke="#7A6A3A" stroke-width="' + ((w || 6) + 2) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + COL.road + '" stroke-width="' + (w || 6) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function blob(cx, cy, rx, ry, fill, rot){ return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + COL.line + '" stroke-width="1.2"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>'; }
  function arrowHead(x, y, a, c){ var p1 = pt(x, y, 13, a + 155), p2 = pt(x, y, 13, a - 155); return '<path d="M' + x + ' ' + y + 'L' + p1 + 'L' + p2 + 'Z" fill="' + (c || COL.ink) + '"/>'; }
  function arrow(x1, y1, x2, y2, c, w, dash){
    var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, e = pt(x2, y2, 10, a + 180);
    return '<path d="M' + x1 + ' ' + y1 + 'L' + e + '" stroke="' + (c || COL.ink) + '" stroke-width="' + (w || 3) + '" fill="none" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' + arrowHead(x2, y2, a, c);
  }
  function pct(x, y){ return [r1(100 * x / W), r1(100 * y / H)]; }
  function frame(inner, label){ return '<svg class="ms-fig-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '"><rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>' + inner + '</svg>'; }
  var LEG = {
    rail: { sw: 'rail', text: 'Rail line' }, road: { sw: 'road', text: 'Main road or highway' }, water: { sw: 'water', text: 'Water' },
    line: { sw: 'line', text: 'Boundary' }, relict: { sw: 'dash', text: 'Old boundary line, no longer used' }, hatch: { sw: 'hatch', text: 'Where one language group lives' },
    move: { sw: 'arrow', text: 'A flow of migrants' }
  };

  /* Each figure: { svg, spots: [[x%, y%] per slot, or a list of them], labels: [{ x, y, text }], legend: [...] }.
     spots are listed by slot index; a slot drawn in two places has two. */
  var FIGS = {
    hoyt: function(){
      var cx = 300, cy = 200, R = 178, o = [];
      o.push('<rect x="0" y="0" width="70" height="400" fill="' + COL.water + '"/><path d="M70 0V400" stroke="' + COL.waterLine + '" stroke-width="2"/>');
      var cut = [[-22.5, 22.5, 0], [22.5, 67.5, 1], [-67.5, -22.5, 1], [67.5, 135, 2], [-135, -67.5, 2], [135, 225, 3]];
      cut.forEach(function(c){ o.push(wedge(cx, cy, 0, R, c[0], c[1], COL.z[c[2]])); });
      o.push(rail('M' + cx + ' ' + cy + 'L600 ' + cy));
      o.push(road('M' + cx + ' ' + cy + 'L70 ' + cy, 7));
      o.push(circle(cx, cy, 36, COL.core));
      return { svg: frame(o.join(''), 'Hoyt sector model: wedges of land use around the CBD, a rail line to the east and a boulevard to the lakeshore in the west'),
        spots: [[pct(420, 200)], [pct(375, 125), pct(375, 275)], [pct(285, 95), pct(285, 305)], [pct(165, 135)]],
        labels: [{ x: 50, y: 50, text: 'CBD' }, { x: 8, y: 8, text: 'Lake' }], legend: [LEG.rail, { sw: 'road', text: 'Boulevard to the lakeshore' }, LEG.water] };
    },
    nuclei: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.land + '"/>');
      o.push('<path d="M0 290 C120 300 160 360 230 400 L0 400Z" fill="' + COL.water + '" stroke="' + COL.waterLine + '" stroke-width="2"/>');
      o.push(rail('M60 330 C180 280 240 210 300 195 L600 195'));
      o.push(road('M300 195 L300 0', 6)); o.push(road('M300 195 L120 30', 6)); o.push(road('M300 195 L480 400', 6)); o.push(road('M300 195 C400 150 470 110 600 80', 6));
      o.push(blob(300, 195, 52, 40, COL.z[0]));
      o.push(blob(400, 222, 46, 22, COL.z[1]));
      o.push(blob(118, 318, 62, 34, COL.z[4], -18));
      o.push(blob(478, 98, 48, 34, COL.z[2]));
      o.push(blob(130, 105, 70, 46, COL.z[3]));
      o.push(blob(512, 300, 56, 38, COL.z[5]));
      return { svg: frame(o.join(''), 'A drawn city with six separate centers of activity, a river port at the lower left, a rail line and highways'),
        spots: [[pct(300, 195)], [pct(400, 222)], [pct(118, 318)], [pct(478, 98)], [pct(130, 105)], [pct(512, 300)]],
        labels: [], legend: [LEG.rail, LEG.road, { sw: 'water', text: 'River, with a port' }] };
    },
    galactic: function(){
      var cx = 300, cy = 200, o = [];
      o.push('<rect width="600" height="400" fill="' + COL.land + '"/>');
      [[-45, 0], [135, 0], [30, 0], [210, 0], [-110, 0], [80, 0]].forEach(function(a){ var e = pt(cx, cy, 340, a[0]); o.push(road('M' + cx + ' ' + cy + 'L' + e.join(' '), 5)); });
      o.push('<circle cx="' + cx + '" cy="' + cy + '" r="128" fill="none" stroke="#7A6A3A" stroke-width="10"/><circle cx="' + cx + '" cy="' + cy + '" r="128" fill="none" stroke="' + COL.road + '" stroke-width="8"/>');
      o.push(circle(cx, cy, 34, COL.z[0]));
      var ec = pt(cx, cy, 128, -45); o.push(blob(ec[0], ec[1], 32, 26, COL.z[2]));
      o.push(blob(118, 300, 56, 30, COL.z[3], 25)); o.push(blob(470, 330, 46, 28, COL.z[3], -20)); o.push(blob(92, 92, 46, 26, COL.z[3], -30));
      o.push('<g transform="translate(470 210) rotate(-25)"><rect x="-58" y="-26" width="116" height="52" rx="8" fill="' + COL.z[5] + '" stroke="' + COL.line + '" stroke-width="1.2"/><path d="M-46 -6H46M-46 10H46" stroke="#5B564E" stroke-width="5"/></g>');
      return { svg: frame(o.join(''), 'Galactic city model: an old central city, a beltway around it, highways out from the center, and centers of activity spread along them'),
        spots: [[pct(cx, cy)], [pct(ec[0], ec[1])], [pct(118, 300), pct(470, 330), pct(92, 92)], [pct(470, 210)]],
        labels: [], legend: [{ sw: 'road', text: 'Highway (the loop is a ring road)' }] };
    },
    latin: function(){
      var cx = 300, cy = 205, o = [];
      o.push(circle(cx, cy, 190, COL.z[4])); o.push(circle(cx, cy, 140, COL.z[3])); o.push(circle(cx, cy, 88, COL.z[2]));
      o.push(wedge(cx, cy, 30, 190, -76, -44, COL.z[1]));
      o.push(wedge(cx, cy, 30, 190, 82, 104, '#D9D2C3'));
      o.push(road('M' + cx + ' ' + cy + 'L' + pt(cx, cy, 196, -60).join(' '), 6));
      o.push('<path d="M' + pt(cx, cy, 40, 93).join(' ') + 'C' + pt(cx, cy, 90, 99).join(' ') + ' ' + pt(cx, cy, 140, 88).join(' ') + ' ' + pt(cx, cy, 200, 94).join(' ') + '" fill="none" stroke="' + COL.waterLine + '" stroke-width="5"/>');
      o.push(circle(cx, cy, 30, COL.core));
      return { svg: frame(o.join(''), 'Latin American city model: a CBD, a spine running out along a main avenue, rings of housing and a wedge along a river'),
        spots: [[pct(cx, cy)], [pct.apply(null, pt(cx, cy, 128, -60))], [pct.apply(null, pt(cx, cy, 64, 180))], [pct.apply(null, pt(cx, cy, 114, 135))], [pct.apply(null, pt(cx, cy, 166, 200))], [pct.apply(null, pt(cx, cy, 150, 94))]],
        labels: [], legend: [{ sw: 'road', text: 'Main avenue' }, { sw: 'water', text: 'River' }] };
    },
    seasia: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.z[3] + '"/>');
      o.push('<path d="M0 0H600V70C470 90 130 90 0 70Z" fill="#E9E4D3" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push('<path d="M40 330 C120 210 480 210 560 330Z" fill="' + COL.z[2] + '" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push('<path d="M150 330 C200 260 400 260 450 330Z" fill="' + COL.z[1] + '" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push('<rect x="235" y="300" width="130" height="40" rx="6" fill="' + COL.z[0] + '" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push('<rect x="0" y="335" width="600" height="65" fill="' + COL.water + '"/><path d="M0 335H600" stroke="' + COL.waterLine + '" stroke-width="2"/>');
      o.push(blob(70, 170, 34, 22, COL.z[4])); o.push(blob(540, 160, 34, 22, COL.z[4])); o.push(blob(300, 140, 30, 20, COL.z[4]));
      return { svg: frame(o.join(''), 'Southeast Asian city model: a port on the sea, commercial zones beside it, housing around them and a band of farmland at the edge'),
        spots: [[pct(300, 320)], [pct(185, 318)], [pct(70, 170), pct(540, 160), pct(300, 140)], [pct(300, 38)]],
        labels: [{ x: 9, y: 93, text: 'Sea' }], legend: [LEG.water] };
    },
    africa: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.land + '"/>');
      o.push('<ellipse cx="300" cy="200" rx="215" ry="150" fill="' + COL.z[3] + '" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push(wedge(300, 200, 60, 250, -14, 14, COL.z[5]).replace('<path', '<path clip-path="url(#msaf)"'));
      o.push('<clipPath id="msaf"><ellipse cx="300" cy="200" rx="215" ry="150"/></clipPath>');
      o.push(rail('M300 200 L600 200'));
      var g = []; for(var i = 0; i < 4; i++){ g.push('M' + (222 + 12 * i) + ' 136V196'); g.push('M218 ' + (140 + 14 * i) + 'H272'); }
      o.push('<rect x="214" y="132" width="62" height="68" rx="6" fill="' + COL.z[0] + '" stroke="' + COL.line + '" stroke-width="1.2"/><path d="' + g.join('') + '" stroke="#8FA9AE" stroke-width="1.5"/>');
      o.push('<path d="M330 140 C350 126 384 134 388 156 C394 182 376 202 352 200 C328 198 318 170 330 140Z" fill="' + COL.z[1] + '" stroke="' + COL.line + '" stroke-width="1.2"/>');
      o.push(blob(300, 252, 46, 22, COL.z[2]));
      o.push(blob(58, 340, 40, 24, COL.z[4])); o.push(blob(548, 60, 36, 22, COL.z[4])); o.push(blob(70, 52, 34, 20, COL.z[4]));
      return { svg: frame(o.join(''), 'African city model: three central areas side by side, neighborhoods around them, a wedge along the rail line and settlements beyond the edge'),
        spots: [[pct(245, 166)], [pct(357, 168)], [pct(300, 252)], [pct(150, 230)], [pct(470, 200)], [pct(58, 340), pct(548, 60)]],
        labels: [], legend: [LEG.rail] };
    },
    christaller: function(){
      var cx = 300, cy = 200, o = [], rs = 46;
      o.push(hex(cx, cy, 182, 'fill="' + COL.z[0] + '" stroke="' + COL.accent + '" stroke-width="3"'));
      for(var i = 0; i < 6; i++){ var t = pt(cx, cy, 106, 60 * i); o.push(hex(t[0], t[1], 70, 'fill="none" stroke="#7FA7AE" stroke-width="1.6" stroke-dasharray="5 4"')); }
      var vill = pt(cx, cy, 106, 30);
      o.push(hex(vill[0], vill[1], rs * 0.7, 'fill="' + COL.z[1] + '" stroke="' + COL.line + '" stroke-width="1.2"'));
      o.push('<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="' + COL.ink + '"/>');
      for(var j = 0; j < 6; j++){ var q = pt(cx, cy, 106, 60 * j); o.push('<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9" fill="' + COL.ink + '"/>'); }
      for(var k = 0; k < 6; k++){ var v = pt(cx, cy, 106, 60 * k + 30); o.push('<circle cx="' + v[0] + '" cy="' + v[1] + '" r="5" fill="' + COL.ink + '"/>'); }
      var town = pt(cx, cy, 106, 0), v2 = pt(cx, cy, 106, 210), shade = pt(cx, cy, 106, 30);
      return { svg: frame(o.join(''), 'Central place theory: a large hexagon market area around a city, with towns and villages at the corners of smaller hexagons'),
        spots: [[pct(cx, cy + 34)], [pct(town[0] + 30, town[1])], [pct(v2[0], v2[1] + 28)], [pct(shade[0] + 30, shade[1] + 28)]],
        labels: [], legend: [{ sw: 'dotbig', text: 'Large dot: a bigger place' }, { sw: 'small', text: 'Small dot: a smaller place' }, { sw: 'dash', text: 'Edge of a market area' }] };
    },
    bidrent: function(){
      var o = [], X0 = 70, Y0 = 350;
      o.push('<path d="M' + X0 + ' 30V' + Y0 + 'H580" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var seg = [[70, 60, 170, 190], [170, 190, 300, 262], [300, 262, 440, 316], [440, 316, 580, 340]];
      seg.forEach(function(s, i){ o.push('<path d="M' + s[0] + ' ' + Y0 + 'V' + s[1] + 'L' + s[2] + ' ' + s[3] + 'V' + Y0 + 'Z" fill="' + COL.z[i] + '"/>'); if(i) o.push('<path d="M' + s[0] + ' ' + s[1] + 'V' + Y0 + '" stroke="#8C877E" stroke-width="1.5" stroke-dasharray="5 5"/>'); });
      o.push('<path d="M70 60L170 190L300 262L440 316L580 340" fill="none" stroke="' + COL.accent + '" stroke-width="4" stroke-linejoin="round"/>');
      return { svg: frame(o.join(''), 'Bid-rent graph: rent falls with distance from the CBD, in four parts, steepest near the center'),
        spots: [[pct(130, 250)], [pct(235, 300)], [pct(370, 252)], [pct(510, 290)]],
        labels: [{ x: 8, y: 5, text: 'Rent' }, { x: 72, y: 94, text: 'Distance from the CBD' }, { x: 11.7, y: 94, text: 'CBD' }], legend: [] };
    },
    malthus: function(){
      var o = [], X0 = 70, Y0 = 350, P = function(t){ return Y0 - 30 * Math.pow(2, t / 100); }, Fd = function(t){ return Y0 - 30 - 0.52 * t; };
      o.push('<path d="M' + X0 + ' 30V' + Y0 + 'H580" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var cross = 0; for(var t = 60; t <= 500; t++){ if(P(t) <= Fd(t)){ cross = t; break; } }
      var pop = [], food = [], gapA = [], gapB = [];
      for(var x = 0; x <= 330; x += 5) pop.push((X0 + x) + ' ' + r1(P(x)));
      for(var y = 0; y <= 500; y += 10) food.push((X0 + y) + ' ' + r1(Fd(y)));
      for(var g = cross; g <= 330; g += 5){ gapA.push((X0 + g) + ' ' + r1(P(g))); gapB.unshift((X0 + g) + ' ' + r1(Fd(g))); }
      o.push('<path d="M' + gapA.concat(gapB).join('L') + 'Z" fill="#F5D9CF"/>');
      o.push('<path d="M' + pop.join('L') + '" fill="none" stroke="#B5481F" stroke-width="4"/>');
      o.push('<path d="M' + food.join('L') + '" fill="none" stroke="' + COL.accent + '" stroke-width="4" stroke-dasharray="12 6"/>');
      o.push('<circle cx="' + (X0 + cross) + '" cy="' + r1(P(cross)) + '" r="9" fill="' + COL.ink + '"/>');
      return { svg: frame(o.join(''), 'Malthus: a curved line that grows faster and faster, a straight line that grows steadily, and the point where they cross'),
        spots: [[pct(X0 + 362, P(330) + 6)], [pct(560, Fd(490) + 34)], [pct(X0 + cross + 26, P(cross) + 28)], [pct(X0 + 300, (P(300) + Fd(300)) / 2 + 4)]],
        labels: [{ x: 10, y: 5, text: 'Amount' }, { x: 92, y: 94, text: 'Time' }], legend: [{ sw: 'popline', text: 'Solid line' }, { sw: 'food', text: 'Dashed line' }, { sw: 'gap', text: 'Shaded: the gap' }], cross: cross };
    },
    ravenstein: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.land + '"/>');
      o.push(circle(320, 200, 38, COL.z[1]));
      [[140, 300], [470, 110], [440, 320]].forEach(function(t){ o.push(circle(t[0], t[1], 18, COL.z[0])); });
      [[70, 250], [90, 360], [200, 360], [210, 250], [560, 50], [380, 40], [80, 60], [560, 370]].forEach(function(v){ o.push('<circle cx="' + v[0] + '" cy="' + v[1] + '" r="7" fill="' + COL.ink + '"/>'); });
      o.push(arrow(78, 256, 124, 290)); o.push(arrow(96, 352, 126, 314)); o.push(arrow(196, 352, 154, 314)); o.push(arrow(205, 258, 158, 292));
      o.push(arrow(556, 56, 484, 98)); o.push(arrow(458, 124, 352, 182));
      o.push(arrow(344, 230, 426, 306, '#B5481F', 3, '8 6'));
      o.push(arrow(88, 66, 288, 180, COL.ink, 3));
      return { svg: frame(o.join(''), 'Ravenstein: arrows of migrants in an invented region with one large city, three towns and many villages'),
        spots: [[pct(140, 250)], [pct(520, 128)], [pct(410, 248)], [pct(178, 140)]],
        labels: [], legend: [{ sw: 'big', text: 'Large circle: the big city' }, { sw: 'ring', text: 'Small circle: a town' }, { sw: 'small', text: 'Dot: a village' }, LEG.move, { sw: 'darrow', text: 'Dashed arrow: a move out' }] };
    },
    boundaries: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.water + '"/>');
      o.push('<path d="M30 40 C160 10 440 14 572 44 C590 150 584 280 560 362 C420 392 170 392 40 360 C18 260 16 140 30 40Z" fill="' + COL.land + '" stroke="' + COL.line + '" stroke-width="2"/>');
      o.push('<defs><pattern id="mshatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#E4DCF0"/><path d="M0 0V10" stroke="#9A86C0" stroke-width="3"/></pattern></defs>');
      o.push('<path d="M330 120 C380 110 470 130 500 170 C520 220 500 290 470 330 C420 352 360 344 340 300 C320 250 300 160 330 120Z" fill="url(#mshatch)" stroke="none"/>');
      o.push('<path d="M150 250 C200 230 260 236 286 270 C300 300 270 350 230 360 C190 366 140 340 130 300 C126 278 134 258 150 250Z" fill="url(#mshatch)" stroke="none"/>');
      var B = function(d, dash){ return '<path d="' + d + '" fill="none" stroke="' + COL.ink + '" stroke-width="3.5"' + (dash ? ' stroke-dasharray="9 7"' : '') + ' stroke-linejoin="round"/>'; };
      o.push(B('M30 120 L572 120'));
      o.push(B('M200 22 C210 60 190 90 205 120'));
      o.push(B('M330 120 C300 160 320 250 340 300 C350 330 360 350 370 382'));
      o.push(B('M30 230 C90 236 140 222 180 236 C220 250 250 230 300 224'));
      o.push(B('M210 236 L220 382'));
      o.push(B('M420 120 C440 170 400 200 430 250 C450 290 520 300 568 300', true));
      return { svg: frame(o.join(''), 'An invented continent with six numbered boundary lines, a straight line along a parallel, and two areas where one language group lives'),
        spots: [[pct(90, 120)], [pct(208, 66)], [pct(326, 210)], [pct(100, 232)], [pct(217, 330)], [pct(440, 220)]],
        labels: [], legend: [LEG.line, LEG.relict, LEG.hatch] };
    },
    diffusion: function(){
      var o = [], nodes = [[300, 52], [150, 170], [450, 170], [340, 300], [450, 300], [560, 300]];
      var L = function(a, b){ return '<path d="M' + nodes[a][0] + ' ' + (nodes[a][1] + 26) + 'L' + nodes[b][0] + ' ' + (nodes[b][1] - 26) + '" stroke="' + COL.line + '" stroke-width="2.5"/>'; };
      o.push(L(0, 1) + L(0, 2) + L(2, 3) + L(2, 4) + L(2, 5));
      nodes.forEach(function(n, i){ o.push('<rect x="' + (n[0] - (i ? 36 : 64)) + '" y="' + (n[1] - 26) + '" width="' + (i ? 72 : 128) + '" height="52" rx="10" fill="' + (i ? COL.z[i % 4] : COL.z[0]) + '" stroke="' + COL.line + '" stroke-width="1.5"/>'); });
      return { svg: frame(o.join(''), 'A tree of diffusion types: one box at the top branches into two, and the right one branches into three'),
        spots: [[pct(150, 170)], [pct(450, 170)], [pct(340, 300)], [pct(450, 300)], [pct(560, 300)]],
        labels: [{ x: 50, y: 13, text: 'Diffusion' }], legend: [] };
    },
    leastcost: function(){
      var o = [];
      o.push('<rect width="600" height="400" fill="' + COL.land + '"/>');
      o.push('<path d="M0 352 C150 330 450 330 600 352V400H0Z" fill="' + COL.water + '" stroke="' + COL.waterLine + '" stroke-width="2"/>');
      o.push(rail('M110 110 L490 110')); o.push(rail('M110 110 L300 318')); o.push(rail('M490 110 L300 318'));
      o.push('<path d="M70 120 L110 70 L150 120Z" fill="#8C7B65" stroke="' + COL.line + '" stroke-width="1.5"/><path d="M96 120 l14 -18 14 18z" fill="#3A3631"/>');
      o.push('<g fill="' + COL.z[2] + '" stroke="' + COL.line + '" stroke-width="1.5"><rect x="456" y="72" width="22" height="48"/><rect x="480" y="56" width="26" height="64"/><rect x="508" y="84" width="20" height="36"/></g>');
      o.push('<path d="M270 312 H330 L320 330 H280Z" fill="#5E8FB0" stroke="' + COL.line + '" stroke-width="1.5"/><path d="M300 312 V290 H316" fill="none" stroke="' + COL.line + '" stroke-width="2"/>');
      return { svg: frame(o.join(''), 'Least cost theory: a mine, a market city and a port, joined by rail lines'),
        spots: [[pct(110, 172)], [pct(490, 172)], [pct(300, 252)]],
        labels: [{ x: 18.3, y: 12, text: 'Mine' }, { x: 81.7, y: 8, text: 'Market' }, { x: 64, y: 80, text: 'Port' }], legend: [LEG.rail, LEG.water] };
    },
    /* The demographic transition: birth and death rates over five stages,
       one column a stage (the drawing for a `stages` model). */
    dtm: function(){
      var o = [], X0 = 40, X1 = 580, Y0 = 360, T = 40, w = (X1 - X0) / 5;
      for(var i = 0; i < 5; i++) o.push('<rect x="' + (X0 + w * i) + '" y="' + T + '" width="' + w + '" height="' + (Y0 - T) + '" fill="' + (i % 2 ? '#F6F3EC' : '#FFFFFF') + '"/>');
      for(var j = 1; j < 5; j++) o.push('<path d="M' + (X0 + w * j) + ' ' + T + 'V' + Y0 + '" stroke="#B9B3A8" stroke-width="1.2" stroke-dasharray="4 4"/>');
      o.push('<path d="M' + X0 + ' ' + T + 'V' + Y0 + 'H' + X1 + '" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var birth = 'M40 92 L148 90 C210 90 240 96 256 110 C300 160 330 250 364 270 C400 290 440 288 472 290 C510 292 540 300 580 304';
      var death = 'M40 100 C80 110 110 96 148 104 C190 160 220 240 256 262 C300 284 330 290 364 292 C400 294 440 292 472 290 C510 286 540 276 580 272';
      var pop = 'M40 340 C100 338 140 336 148 334 C200 316 240 270 256 250 C300 200 330 170 364 158 C420 142 460 140 472 140 C520 142 550 148 580 152';
      o.push('<path d="' + pop + '" fill="none" stroke="#7A4F9E" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>');
      o.push('<path d="' + birth + '" fill="none" stroke="' + COL.accent + '" stroke-width="4"/>');
      o.push('<path d="' + death + '" fill="none" stroke="#B5481F" stroke-width="4" stroke-dasharray="12 6"/>');
      var spots = []; for(var k = 0; k < 5; k++) spots.push([pct(X0 + w * (k + 0.5), 38)]);
      return { svg: frame(o.join(''), 'Demographic transition model: birth rate and death rate across five stages, with total population rising'),
        spots: spots, labels: [{ x: 50, y: 95, text: 'Time' }], legend: [{ sw: 'birth', text: 'Birth rate' }, { sw: 'death', text: 'Death rate' }, { sw: 'pop', text: 'Total population' }] };
    },
    /* Rostow: a staircase that rises stage by stage; each step is filled with
       the mix of work at that stage (farming at the bottom, then factories,
       then services), and a small drawing on top says what the stage looks
       like. Each step is a part (data-n), so See it builds the staircase. */
    rostow: function(){
      var o = [], X0 = 50, w = 100, Yb = 368, mix = [[75, 10, 15], [60, 18, 22], [40, 32, 28], [20, 42, 38], [6, 26, 68]], cols = [WORK.farm, WORK.factory, WORK.service];
      var icon = [
        // 1 fields: rows of sprouts
        function(x, y){ var s = ''; for(var i = 0; i < 4; i++){ var cx = x + 22 + 19 * i; s += '<path d="M' + cx + ' ' + y + 'V' + (y - 20) + 'M' + cx + ' ' + (y - 8) + 'l-7 -7M' + cx + ' ' + (y - 13) + 'l7 -7" stroke="#4F7A2E" stroke-width="3" stroke-linecap="round" fill="none"/>'; } return s; },
        // 2 a road with a cart and a small bridge: transport and trade begin
        function(x, y){ return '<path d="M' + (x + 8) + ' ' + (y - 3) + 'H' + (x + 92) + '" stroke="#7A6A3A" stroke-width="5" stroke-linecap="round"/><rect x="' + (x + 34) + '" y="' + (y - 26) + '" width="32" height="16" rx="3" fill="#C99A2E" stroke="#5B564E" stroke-width="1.5"/><circle cx="' + (x + 40) + '" cy="' + (y - 8) + '" r="5" fill="#3A3631"/><circle cx="' + (x + 60) + '" cy="' + (y - 8) + '" r="5" fill="#3A3631"/>'; },
        // 3 one factory with smoke: a few industries take off
        function(x, y){ return factory(x + 30, y, 1) + smoke(x + 68, y - 40); },
        // 4 several factories: industry spreads
        function(x, y){ return factory(x + 6, y, 0.8) + factory(x + 50, y, 1) + smoke(x + 88, y - 40); },
        // 5 a shop and a car: mass consumption
        function(x, y){ return '<rect x="' + (x + 14) + '" y="' + (y - 34) + '" width="44" height="34" fill="#FFFFFF" stroke="#5B564E" stroke-width="1.5"/><path d="M' + (x + 10) + ' ' + (y - 34) + 'h52l-4 -10h-44z" fill="#B5481F" stroke="#5B564E" stroke-width="1.2"/><rect x="' + (x + 30) + '" y="' + (y - 20) + '" width="12" height="20" fill="#8EC3E6" stroke="#5B564E" stroke-width="1"/>' +
          '<path d="M' + (x + 62) + ' ' + (y - 6) + 'v-10l8 -9h16l8 9v10z" fill="#094953"/><circle cx="' + (x + 69) + '" cy="' + (y - 4) + '" r="4.5" fill="#1B1B1B"/><circle cx="' + (x + 87) + '" cy="' + (y - 4) + '" r="4.5" fill="#1B1B1B"/>'; }
      ];
      o.push('<path d="M30 ' + Yb + 'H580" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var spots = [];
      for(var i = 0; i < 5; i++){
        var x = X0 + w * i, h = 60 + 62 * i, top = Yb - h, y = Yb, g = [];
        mix[i].forEach(function(p, k){ var bh = h * p / 100; g.push('<rect x="' + x + '" y="' + r1(y - bh) + '" width="' + w + '" height="' + r1(bh) + '" fill="' + cols[k] + '"/>'); y -= bh; });
        g.push('<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + COL.line + '" stroke-width="1.5"/>');
        g.push(icon[i](x, top - 2));
        o.push('<g class="ms-part" data-n="' + (i + 1) + '">' + g.join('') + '</g>');
        spots.push([pct(x + w / 2, top + 24)]);
      }
      return { svg: frame(o.join(''), 'Rostow: a staircase of five stages rising from left to right. Each step shows the share of work in farming, factories and services: farming shrinks and services grow as the steps rise.'),
        spots: spots, labels: [], legend: [{ sw: 'farm', text: 'Farm work' }, { sw: 'factory', text: 'Factory work' }, { sw: 'service', text: 'Service work' }],
        note: 'Each step is filled with the share of jobs at that stage (illustrative). Higher steps: more output and spending per person.' };
    },
    /* The epidemiological transition: what people die of, over four stages.
       Deaths from infection and famine fall (with spikes in stage 1), deaths
       from chronic diseases rise, and the typical age at death keeps rising
       (stage 4 is the same diseases, later in life). */
    epi: function(){
      var o = [], X0 = 40, X1 = 580, Y0 = 360, T = 40, w = (X1 - X0) / 4;
      for(var i = 0; i < 4; i++) o.push('<rect class="ms-col" data-n="' + (i + 1) + '" x="' + (X0 + w * i) + '" y="' + T + '" width="' + w + '" height="' + (Y0 - T) + '" fill="' + (i % 2 ? '#F6F3EC' : '#FFFFFF') + '"/>');
      for(var j = 1; j < 4; j++) o.push('<path d="M' + (X0 + w * j) + ' ' + T + 'V' + Y0 + '" stroke="#B9B3A8" stroke-width="1.2" stroke-dasharray="4 4"/>');
      o.push('<path d="M' + X0 + ' ' + T + 'V' + Y0 + 'H' + X1 + '" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var inf = 'M40 92 L62 78 L76 104 L96 70 L112 98 L132 84 L148 64 L160 96 L175 90 C210 100 240 150 260 210 C280 260 300 282 310 290 C360 304 400 310 445 314 C500 318 540 320 580 322';
      var deg = 'M40 318 C100 316 150 314 175 312 C220 300 250 262 280 200 C300 160 310 120 330 104 C380 92 420 90 445 90 C500 90 540 92 580 92';
      var age = 'M40 300 C100 300 150 298 175 296 C220 286 260 250 310 226 C360 206 410 196 445 190 C500 170 540 148 580 136';
      o.push('<path d="' + age + '" fill="none" stroke="#7A4F9E" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>');
      o.push('<path d="' + inf + '" fill="none" stroke="#B5481F" stroke-width="4" stroke-linejoin="round"/>');
      o.push('<path d="' + deg + '" fill="none" stroke="' + COL.accent + '" stroke-width="4" stroke-dasharray="12 6"/>');
      var spots = []; for(var k = 0; k < 4; k++) spots.push([pct(X0 + w * (k + 0.5), 38)]);
      return { svg: frame(o.join(''), 'Epidemiological transition: across four stages, deaths from infection and famine fall, deaths from chronic diseases rise, and the typical age at death keeps rising'),
        spots: spots, labels: [{ x: 50, y: 95, text: 'Time' }], legend: [{ sw: 'infect', text: 'Deaths from infection and famine' }, { sw: 'chronic', text: 'Deaths from chronic diseases' }, { sw: 'pop', text: 'Typical age at death' }] };
    },
    /* World system: core, semi-periphery and periphery as rings (not a world
       map: which country is which is contested). Raw materials flow in to the
       core; finished goods and profits flow out. */
    worldsys: function(){
      var cx = 300, cy = 205, o = [], RAW = '#8B5A2B', GOOD = COL.accent;
      o.push('<g class="ms-part" data-n="3">' + circle(cx, cy, 190, '#F5E1D6') + mine(pt(cx, cy, 160, 145)) + tree(pt(cx, cy, 160, 215)) + crop(pt(cx, cy, 160, 35)) + mine(pt(cx, cy, 162, -35)) + '</g>');
      o.push('<g class="ms-part" data-n="2">' + circle(cx, cy, 128, '#F2E3C9') + factory(pt(cx, cy, 96, 150)[0] - 18, pt(cx, cy, 96, 150)[1] + 14, 0.7) + crop(pt(cx, cy, 96, 210)) + factory(pt(cx, cy, 96, 28)[0] - 18, pt(cx, cy, 96, 28)[1] + 14, 0.7) + '</g>');
      o.push('<g class="ms-part" data-n="1">' + circle(cx, cy, 64, '#CFE6EA') + towers(cx + 6, cy + 40) + '</g>');
      [168, 192, 245].forEach(function(a){ var s = pt(cx, cy, 182, a), e = pt(cx, cy, 70, a); o.push(arrow(s[0], s[1], e[0], e[1], RAW, 5)); });
      [-12, 12, 65].forEach(function(a){ var s = pt(cx, cy, 70, a), e = pt(cx, cy, 182, a); o.push(arrow(s[0], s[1], e[0], e[1], GOOD, 5)); });
      return { svg: frame(o.join(''), 'World system: the core in the middle, the semi-periphery around it and the periphery outside. Brown arrows carry raw materials in to the core; teal arrows carry finished goods and profits out.'),
        spots: [[pct(cx, cy - 18)], [pct(cx, cy - 96)], [pct(cx, cy - 160)]], labels: [],
        legend: [{ sw: 'raw', text: 'Raw materials and cheap labor flow in' }, { sw: 'goods', text: 'Finished goods and profits flow out' }] };
    },
    /* Gravity: three pairs of towns. A town's circle has an area that grows
       with its population; the gap is the distance; the band between them is
       as wide as the interaction (P1 × P2 ÷ d²). The bands are the answer, so
       Build it hides them (class ms-ans) until the student checks. */
    gravity: function(model){
      var pairs = (model && model.pairs) || [{ n: 'A', p1: 6, p2: 3, d: 2 }, { n: 'B', p1: 8, p2: 5, d: 1 }, { n: 'C', p1: 4, p2: 2, d: 4 }];
      var key = model && model.key, o = [], labels = [], spots = [];
      var v = pairs.map(function(p){ return p.p1 * p.p2 / (p.d * p.d); }), vmax = Math.max.apply(null, v);
      var order = pairs.map(function(p, i){ return i; }).sort(function(a, b){ return v[b] - v[a]; });
      if(key) order = ['t0', 't1', 't2'].map(function(t){ var id = key[t]; for(var i = 0; i < pairs.length; i++) if('p' + pairs[i].n === id) return i; return 0; });
      var rad = function(p){ return r1(14 * Math.sqrt(p) + 4); };
      pairs.forEach(function(p, i){
        var y = 70 + 120 * i, c1 = 150, c2 = 150 + 100 * p.d, ra = rad(p.p1), rb = rad(p.p2), bw = Math.max(3, r1(40 * v[i] / vmax));
        o.push('<path d="M' + c1 + ' ' + y + 'H' + c2 + '" stroke="#B9B3A8" stroke-width="1.5" stroke-dasharray="3 5"/>');
        o.push('<rect class="ms-ans" x="' + c1 + '" y="' + r1(y - bw / 2) + '" width="' + (c2 - c1) + '" height="' + bw + '" fill="' + COL.accent + '" opacity=".85"/>');
        o.push(circle(c1, y, ra, '#F2E3C9')); o.push(circle(c2, y, rb, '#F2E3C9'));
        labels.push({ x: 14, y: pct(0, y)[1], text: p.n });
        labels.push({ x: pct(c1, 0)[0], y: pct(0, y)[1], text: p.p1 + ' M' });
        labels.push({ x: pct(c2, 0)[0], y: pct(0, y)[1], text: p.p2 + ' M' });
        labels.push({ x: pct((c1 + c2) / 2, 0)[0], y: pct(0, y + 60)[1], text: (100 * p.d) + ' km' });
      });
      order.forEach(function(i){ spots.push([pct(30, 70 + 120 * i)]); });
      return { svg: frame(o.join(''), 'Gravity model: three pairs of towns. Bigger circles are bigger towns; the gap is the distance; the band between them is as wide as the interaction.'),
        spots: spots, labels: labels, hide: true,
        legend: [{ sw: 'town', text: 'Circle: a town (bigger area, more people)' }, { sw: 'band', text: 'Band width: how much they interact' }],
        note: 'Interaction grows with both populations and falls with the square of the distance: P1 × P2 ÷ distance². Twice as far: one quarter as much.' };
    },
    /* Rank-size: city bars by rank against the rule's curve (the city ranked
       n has 1/n of the largest). The switch shows a primate city instead: the
       largest city far more than twice the next, the rest far below the rule. */
    ranksize: function(model){
      var L = (model && model.L) || 2400, o = [], X0 = 60, Y0 = 350, Htop = 60, Hs = Y0 - Htop;
      var bx = function(n){ return 110 + (n - 1) * 82; };
      var bar = function(n, f, fill, cls){ var h = r1(Hs * f); return '<rect class="' + cls + '" x="' + (bx(n) - 26) + '" y="' + r1(Y0 - h) + '" width="52" height="' + h + '" fill="' + fill + '" stroke="' + COL.line + '" stroke-width="1.2"/>'; };
      o.push('<path d="M' + X0 + ' 30V' + Y0 + 'H580" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var rule = [], prim = [], pf = [1, 0.3, 0.2, 0.15, 0.12, 0.1];
      for(var n = 1; n <= 6; n++){ rule.push(bar(n, 1 / n, n <= 4 ? '#F2E3C9' : '#F6F1E6', 'ms-ans')); prim.push(bar(n, pf[n - 1], n === 1 ? '#F5D9CF' : '#F2E3C9', '')); }
      o.push('<g class="ms-g-rule">' + rule.join('') + '</g><g class="ms-g-alt">' + prim.join('') + '</g>');
      var c = []; for(var t = 0.8; t <= 6.41; t += 0.05) c.push(r1(bx(t)) + ' ' + r1(Math.max(Htop - 20, Y0 - Hs / t)));
      o.push('<path d="M' + c.join('L') + '" fill="none" stroke="' + COL.accent + '" stroke-width="3.5" stroke-dasharray="10 6"/>');
      var spots = []; for(var k = 1; k <= 4; k++) spots.push([pct(bx(k), Y0 + 20)]);
      return { svg: frame(o.join(''), 'Rank-size rule: bars for the six largest cities by rank, and a dashed curve where the city ranked n has one nth of the largest city\'s people'),
        spots: spots, hide: true,
        labels: [{ x: 19, y: 6, text: 'People' }, { x: 86, y: 94, text: 'City rank' }, { x: 42, y: 18, text: 'Primate city', cls: 'ms-alt-only' }],
        legend: [{ sw: 'ruleline', text: 'The rule: rank n has 1/n of the largest' }, { sw: 'cbar', text: 'A city' }],
        alt: { off: 'Show a primate city', on: 'Back to the rank-size rule', note: 'Rank-size: the second city has half the people of the largest (' + thou(1000 * L / 2) + ' here), the third a third, and so on.', noteAlt: 'Primate city: the largest city is more than twice the size of the second (here more than three times), so every other city falls far below the rule\'s curve.' } };
    }
  };
  var WORK = { farm: '#B9D99A', factory: '#A7ABB3', service: '#9CCBEB' };
  function factory(x, y, s){ s = s || 1; var w = 44 * s, h = 26 * s; return '<path d="M' + x + ' ' + y + 'v' + (-h) + 'l' + (w / 3) + ' ' + (-h / 2.4) + 'v' + (h / 2.4) + 'l' + (w / 3) + ' ' + (-h / 2.4) + 'v' + (h / 2.4) + 'h' + (w / 3 - 8 * s) + 'v' + (-h * 0.9) + 'h' + (8 * s) + 'v' + (h * 1.9) + 'z" fill="#7C7F86" stroke="#3A3631" stroke-width="1.2"/>'; }
  function smoke(x, y){ return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#CFCAC0"/><circle cx="' + (x + 7) + '" cy="' + (y - 9) + '" r="6.5" fill="#DDD8CF"/>'; }
  function mine(p){ var x = p[0], y = p[1]; return '<path d="M' + (x - 14) + ' ' + (y + 10) + 'L' + x + ' ' + (y - 8) + 'L' + (x + 14) + ' ' + (y + 10) + 'Z" fill="#8C7B65" stroke="#3A3631" stroke-width="1.2"/><path d="M' + (x - 5) + ' ' + (y + 10) + 'l5 -7 5 7z" fill="#3A3631"/>'; }
  function tree(p){ var x = p[0], y = p[1]; return '<path d="M' + x + ' ' + (y + 12) + 'V' + (y + 2) + '" stroke="#6B4A2B" stroke-width="3"/><path d="M' + x + ' ' + (y - 14) + 'L' + (x + 10) + ' ' + (y + 4) + 'H' + (x - 10) + 'Z" fill="#4F7A2E"/>'; }
  function crop(p){ var x = p[0], y = p[1], s = ''; for(var i = -1; i <= 1; i++){ var cx = x + 9 * i; s += '<path d="M' + cx + ' ' + (y + 10) + 'V' + (y - 8) + 'M' + cx + ' ' + y + 'l-5 -5M' + cx + ' ' + (y - 4) + 'l5 -5" stroke="#4F7A2E" stroke-width="2.5" stroke-linecap="round" fill="none"/>'; } return s; }
  function towers(x, y){ return '<g fill="#5E8FB0" stroke="#1B1B1B" stroke-width="1.2"><rect x="' + (x - 30) + '" y="' + (y - 26) + '" width="14" height="26"/><rect x="' + (x - 14) + '" y="' + (y - 40) + '" width="16" height="40"/><rect x="' + (x + 4) + '" y="' + (y - 32) + '" width="14" height="32"/></g>'; }
  var figCache = {};
  /* figure(id) is the figure on its own; figure(id, model) draws a figure
     made from a generated model's numbers (gravity, rank-size). */
  function figure(id, model){
    if(!FIGS[id]) return null;
    if(model && FIGS[id].length) return FIGS[id](model);
    if(!figCache[id]) figCache[id] = FIGS[id]();
    return figCache[id];
  }
  /* The label boxes over a figure drawn `px` wide: a slot number is a 30 px
     badge; a label is about 8 px a character plus 14 px of padding, 24 px
     tall. Returns the pairs that touch (or would leave the picture). */
  function overlaps(fig, px){
    var k = px / W, hpx = H * k, boxes = [], out = [];
    (fig.spots || []).forEach(function(list, i){ list.forEach(function(p){ var x = p[0] / 100 * px, y = p[1] / 100 * hpx; boxes.push({ t: 'spot ' + (i + 1), b: [x - 17, y - 17, x + 17, y + 17] }); }); });
    (fig.labels || []).forEach(function(l){ var w = String(l.text).length * 8 + 14, x = l.x / 100 * px, y = l.y / 100 * hpx; boxes.push({ t: 'label "' + l.text + '"', b: [x - w / 2, y - 12, x + w / 2, y + 12] }); });
    boxes.forEach(function(a, i){
      if(a.b[0] < -2 || a.b[1] < -2 || a.b[2] > px + 2 || a.b[3] > hpx + 2) out.push(a.t + ' leaves the picture at ' + px + ' px');
      boxes.slice(i + 1).forEach(function(c){ if(a.b[0] < c.b[2] && c.b[0] < a.b[2] && a.b[1] < c.b[3] && c.b[1] < a.b[3]) out.push(a.t + ' and ' + c.t + ' touch at ' + px + ' px'); });
    });
    return out;
  }

  /* ------------------------------------------------------------ build */
  /* The model a student builds: the context's model (or one generated from
     numbers: rank-size, gravity), its pieces shuffled with up to two decoys
     from the pool; a decoy's own reason becomes a slip on every place. */
  function buildModel(r, ctx){
    var g = GEN[ctx.build] ? GEN[ctx.build](r, ctx) : null;
    var base = g || ctx.model;
    var m = JSON.parse(JSON.stringify(base));
    // A free slot's box sits on its first numbered spot in the figure.
    var fg = m.layout === 'free' && figure(ctx.figure);
    if(fg) m.slots.forEach(function(s, i){ var p = (fg.spots[i] || [[50, 50]])[0]; s.box = [r1(p[0] - 6), r1(p[1] - 6), 12, 12]; });
    var room = Math.max(0, Math.min(2, m.slots.length + 3 - m.pieces.length));
    var decoys = M.shuffle(r, (g && g.decoys) || ctx.decoys || []).slice(0, room);
    m.slips = (m.slips || []).slice();
    decoys.forEach(function(d){
      m.pieces.push({ id: d.id, text: d.text });
      if(d.why) m.slots.forEach(function(s){ m.slips.push({ piece: d.id, slot: s.id, why: d.why }); });
    });
    m.pieces = M.shuffle(r, m.pieces);
    delete m.decoys;
    return m;
  }
  var GEN = {
    /* Rank-size: the largest city L (thousands) and the rule's 1/n for ranks 1-4. */
    ranksize: function(r, ctx){
      var L = r.pick([1200, 2400, 3600, 4800]), C = Calc();
      var slots = [1, 2, 3, 4].map(function(n){ return { id: 'r' + n, name: n === 1 ? 'Rank 1 (largest city)' : 'Rank ' + n }; });
      var pieces = [1, 2, 3, 4].map(function(n){ return { id: 'c' + n, text: 'City of ' + thou(1000 * C.evaluate({ fn: 'rankSize', args: [L, n] })) }; });
      var key = {}; [1, 2, 3, 4].forEach(function(n){ key['r' + n] = 'c' + n; });
      return { layout: 'tiers', title: 'Rank-size rule: cities of Country ' + r.pick(['K', 'L', 'N']) + ' (invented)', slots: slots, pieces: pieces, key: key, L: L,
        decoys: [{ id: 'c5', text: 'City of ' + thou(1000 * C.evaluate({ fn: 'rankSize', args: [L, 5] })), why: 'That is the size the rule gives the city ranked 5: one fifth of the largest.' },
          { id: 'cx', text: 'City of ' + thou(1000 * C.evaluate({ fn: 'mul', args: [L, 2 / 3] })), why: 'The rule divides the largest city by its rank, so no city here is two thirds of it.' }] };
    },
    /* Gravity: three pairs of towns (populations in millions, distance in
       hundreds of km), ranked by P1 × P2 ÷ d², with clear gaps between them. */
    gravity: function(r, ctx){
      var C = Calc(), pairs, guard = 0;
      do {
        pairs = ['A', 'B', 'C'].map(function(n){ var p1 = r.int(2, 9), p2 = r.int(1, 6), d = r.int(1, 4); return { n: n, p1: p1, p2: p2, d: d, v: C.evaluate({ fn: 'gravity', args: [p1, p2, d] }) }; });
        var s = pairs.map(function(p){ return p.v; }).sort(function(a, b){ return b - a; });
      } while(guard++ < 200 && !(s[0] >= 1.4 * s[1] && s[1] >= 1.4 * s[2]));
      var order = pairs.slice().sort(function(a, b){ return b.v - a.v; });
      var names = ['Most interaction', 'Middle', 'Least interaction'];
      return { layout: 'tiers', title: 'Gravity model: three pairs of towns (invented)', pairs: pairs,
        slots: names.map(function(t, i){ return { id: 't' + i, name: t }; }),
        pieces: pairs.map(function(p){ return { id: 'p' + p.n, text: 'Pair ' + p.n + ': ' + p.p1 + ' and ' + p.p2 + ' million, ' + (100 * p.d) + ' km' }; }),
        key: { t0: 'p' + order[0].n, t1: 'p' + order[1].n, t2: 'p' + order[2].n }, decoys: [] };
    }
  };

  /* ------------------------------------------------------------ steps */
  function choiceFrom(right, wrongs, extra){
    var o = { kind: 'choice', options: [right.t].concat(wrongs.map(function(w){ return w.t; })), correct: 0,
      why: ['Yes. ' + right.why].concat(wrongs.map(function(w){ return 'Not this one. ' + w.why; })) };
    Object.keys(extra || {}).forEach(function(k){ o[k] = extra[k]; });
    return o;
  }
  /* Three distractors from a pool, picked so the key is neither the longest nor the shortest option every time:
     one longer than the key where the pool has one, one shorter where it has one, then the rest at random. */
  function balanced(r, key, list, n){
    var L = function(o){ return plain(o.t).length; }, k = L(key), rest = M.shuffle(r, list.slice()), out = [];
    var longer = rest.filter(function(o){ return L(o) > k; }), shorter = rest.filter(function(o){ return L(o) < k; });
    if(longer.length) out.push(longer[0]);
    if(shorter.length && out.length < n) out.push(shorter[0]);
    rest.forEach(function(o){ if(out.length < n && out.indexOf(o) < 0) out.push(o); });
    return M.shuffle(r, out);
  }
  function pool(r, item){ return balanced(r, item.right, item.wrong, 3); }
  function limitsStep(r, ctx){
    var L = ctx.limits, right = r.pick(L.right);
    var wrong = balanced(r, right, L.claims.map(function(t){ return { t: t, why: 'That is what the model says, not a limit of it.' }; }).concat(L.wrong), 3);
    return choiceFrom(right, wrong, { key: 'limits', fig: 'build', practice: '1.E', level: 'analyze',
      label: '<b>Find a limit.</b> Which statement is a limitation of this model (' + esc(ctx.name) + ')?' });
  }
  function numStep(key, label, answer, mistakes, d, unit, rel){
    var ms = (mistakes || []).slice();
    if(answer) ms.push({ value: -answer, why: 'The size is right but the sign is wrong.' });
    return { kind: 'num', key: key, label: label, cell: M.cell(answer, rel == null ? 0.005 : rel, ms, d != null ? Math.pow(10, -d) / 2 : 0), d: d, unit: unit, practice: '3.B', level: 'apply', fig: 'apply' };
  }

  /* Apply: (r, ctx) -> { fig, steps, say }. fig: { kind: 'map', map } | { kind: 'plot', spec } |
     { kind: 'table', cols, rows, caption } | null (the build figure stays). */
  var APPLY = {
    /* An authored case: one item from the pool (its map, or the build figure). */
    choice: function(r, ctx){
      var it = r.pick(ctx.apply.pool), st = choiceFrom(it.right, pool(r, it), { key: 'apply', practice: it.practice || '1.D', level: 'apply', label: '<b>Apply it.</b> ' + it.q });
      st.fig = it.map ? 'apply' : 'build';
      return { fig: it.map ? { kind: 'map', map: it.map } : null, steps: [st], say: it.right.t };
    },
    /* Demographic transition: an invented country's rates. */
    rates: function(r, ctx){
      var C = Calc(), stage = r.int(1, 5), b, d;
      if(stage === 1){ b = r.int(38, 46); d = r.int(Math.max(28, b - 8), Math.min(36, b - 2)); }
      else if(stage === 2){ b = r.int(36, 46); d = r.int(10, 17); }
      else if(stage === 3){ b = r.int(20, 28); d = r.int(6, 10); }
      else if(stage === 4){ d = r.int(8, 11); b = d + r.int(0, 3); }
      else { d = r.int(10, 13); b = d - r.int(1, 3); }
      var got = C.transitionStage({ cbr: b, cdr: d }).stage;
      if(got !== stage) throw new Error('model-studio: rates ' + b + '/' + d + ' fall in stage ' + got + ', not ' + stage);
      var name = r.pick(COUNTRIES), rni = C.evaluate({ fn: 'rni', args: [b, d] });
      var spec = { kind: 'bar', label: name + ' (invented data): crude birth rate ' + b + ' and crude death rate ' + d + ' per 1,000 people', categories: ['Birth rate', 'Death rate'], values: [b, d], y: [0, 50], yStep: 10, yLabel: 'per 1,000 people' };
      var why = ['both rates are high', 'the birth rate is high but the death rate has fallen', 'the birth rate is falling toward a low death rate', 'both rates are low and close together', 'deaths outnumber births'];
      var claim = ['Stage 1 has high birth and death rates', 'Stage 2 has a high birth rate and a falling death rate', 'Stage 3 has a falling birth rate and a low death rate', 'Stage 4 has low birth and death rates', 'Stage 5 has fewer births than deaths'];
      var opts = [1, 2, 3, 4, 5].map(function(n){ return 'Stage ' + n; });
      var st1 = { kind: 'choice', key: 'apply', fig: 'apply', practice: '2.B', level: 'apply', fixed: true, options: opts, correct: stage - 1,
        why: opts.map(function(o, i){ return i === stage - 1 ? 'Yes. With a birth rate of ' + b + ' and a death rate of ' + d + ', ' + why[i] + ': the data are consistent with stage ' + stage + '.' : 'Not this one. ' + claim[i] + ', but here ' + why[stage - 1] + '.'; }),
        label: '<b>Apply it.</b> ' + name + ' (invented) has a crude birth rate of ' + b + ' and a crude death rate of ' + d + ' per 1,000 people. Which stage of the model are these data consistent with?' };
      var st2 = numStep('rate', '<b>Now the growth.</b> What is ' + name + '’s rate of natural increase (RNI), as a percent?', rni,
        [{ value: b - d, why: 'That is the gap per 1,000 people. RNI is a percent: divide it by 10.' }, { value: (b + d) / 10, why: 'RNI is births minus deaths, not births plus deaths.' }], 1, '%');
      return { fig: { kind: 'plot', spec: spec }, steps: [st1, st2], b: b, d: d, say: 'stage ' + stage + ', RNI ' + M.fixed(rni, 1) + '%' };
    },
    /* Epidemiological transition: invented causes of death and life expectancy. */
    epi: function(r, ctx){
      var stage = r.int(1, 4), inf, le;
      if(stage === 1){ inf = r.int(58, 70); le = r.int(25, 35); }
      else if(stage === 2){ inf = r.int(36, 48); le = r.int(42, 52); }
      else if(stage === 3){ inf = r.int(10, 20); le = r.int(62, 69); }
      else { inf = r.int(3, 7); le = r.int(80, 84); }
      var name = r.pick(COUNTRIES), names = ['Stage 1: pestilence and famine', 'Stage 2: receding pandemics', 'Stage 3: degenerative and human-made diseases', 'Stage 4: delayed degenerative diseases'];
      var why = ['infections and famine cause most deaths and lives are short', 'infections still cause a large share of deaths, though less than in stage 1, and life expectancy has risen to the 40s or low 50s', 'chronic diseases such as heart disease and cancer cause most deaths, and life expectancy is in the 60s', 'chronic diseases cause most deaths, but at much older ages: life expectancy is over 80'];
      return { fig: { kind: 'table', cols: ['Measure', 'Value'], rows: [['Share of deaths from infectious diseases', inf + '%'], ['Life expectancy at birth', le + ' years']], caption: name + ' (invented data for practice)' },
        steps: [{ kind: 'choice', key: 'apply', fig: 'apply', practice: '3.B', level: 'apply', fixed: true, options: names, correct: stage - 1,
          why: names.map(function(n, i){ return i === stage - 1 ? 'Yes. Here ' + why[i] + '.' : 'Not this one. In ' + n.split(':')[0].toLowerCase() + ', ' + why[i] + '; these data do not show that.'; }),
          label: '<b>Apply it.</b> Read the table for ' + name + ' (invented). Which stage of the epidemiological transition do these data fit best?' }],
        inf: inf, le: le, say: names[stage - 1] };
    },
    /* Malthus: invented indexes of population and food output, 1960 = 100. */
    malthus: function(r, ctx){
      var gp = r.between(0.14, 0.22, 2), faster = r() < 0.5, years = [], pop = [], food = [], a;
      if(!faster) a = Math.round(100 * (Math.pow(1 + gp, 6) - 1) / 6 * r.between(0.45, 0.65, 2));
      for(var k = 0; k <= 6; k++){
        years.push(1960 + 10 * k);
        pop.push(Math.round(100 * Math.pow(1 + gp, k)));
        food.push(faster ? Math.round(100 * Math.pow(1 + gp + 0.07, k)) : 100 + a * k);
      }
      var name = r.pick(COUNTRIES), last = pop.length - 1;
      var spec = { kind: 'line', label: name + ' (invented data): population and food output as indexes, 1960 = 100, from 1960 to 2020', yLabel: 'Index (1960 = 100)', xLabel: 'Year',
        series: [{ name: 'Population', points: years.map(function(y, i){ return [y, pop[i]]; }) }, { name: 'Food output', points: years.map(function(y, i){ return [y, food[i]]; }), dashed: true }] };
      var fit = food[last] < pop[last];
      var A = { t: 'Yes: population grew faster than food output', why: 'Population reached ' + pop[last] + ' and food output only ' + food[last] + ', the squeeze Malthus predicted.' };
      var B = { t: 'No: food output grew faster than population', why: 'Food output reached ' + food[last] + ' and population ' + pop[last] + ': output kept ahead, as critics of Malthus point out.' };
      var right = fit ? A : B, other = fit ? B : A;
      return { fig: { kind: 'plot', spec: spec }, steps: [choiceFrom(right, [{ t: other.t, why: 'Compare the two lines in 2020: ' + (fit ? 'population' : 'food output') + ' ended higher.' },
        { t: 'Yes: food and population grew at the same rate', why: 'The lines end at ' + pop[last] + ' and ' + food[last] + ', so they did not grow at the same rate.' },
        { t: 'No: population fell over the period', why: 'Population rose from 100 to ' + pop[last] + '.' }],
        { key: 'apply', fig: 'apply', practice: '3.C', level: 'analyze', label: '<b>Apply it.</b> Do these invented data for ' + name + ' match what Malthus predicted?' }),
        numStep('gap', '<b>Now the gap.</b> In 2020, how many index points is the higher line above the lower one?', Math.abs(pop[last] - food[last]),
          [{ value: Math.max(pop[last], food[last]) - 100, why: 'That is how far the higher line rose since 1960. Subtract the lower line in 2020 instead.' }, { value: pop[last] + food[last], why: 'The gap is the difference between the two lines, not their sum.' }], 0, 'index points')], say: right.t, fit: fit, last: [pop[last], food[last]] };
    },
    /* Ravenstein: invented migration data for Country A. */
    ravenstein: function(r, ctx){
      var name = r.pick(COUNTRIES);
      if(r() < 0.5){
        var v = [r.int(110, 150)], cats = ['Under 50 km', '50 to 199 km', '200 to 499 km', '500 km or more'];
        for(var i = 1; i < 4; i++) v.push(Math.round(v[i - 1] * r.between(0.35, 0.6, 2)));
        var spec = { kind: 'bar', label: name + ' (invented data): migrants by distance moved, falling from ' + v[0] + ' thousand under 50 km to ' + v[3] + ' thousand at 500 km or more', categories: cats, values: v, yLabel: 'Migrants (thousands)' };
        return { fig: { kind: 'plot', spec: spec }, data: { kind: 'distance', v: v }, steps: [choiceFrom({ t: 'Most migrants move only a short distance', why: 'The tallest bar is the shortest distance, and each longer distance has fewer migrants.' },
          [{ t: 'Each flow produces a counterflow', why: 'That law is real, but this chart shows distances, not flows in both directions.' },
            { t: 'Most migrants move to another continent', why: 'The chart shows the fewest migrants at the longest distance.' },
            { t: 'Long-distance migrants go to farm villages', why: 'Ravenstein said long-distance migrants go to big cities, and this chart does not show where they go.' }],
          { key: 'apply', fig: 'apply', practice: '3.B', level: 'apply', label: '<b>Apply it.</b> Which of Ravenstein’s laws do these invented data for ' + name + ' support?' })], say: 'most moves are short' };
      }
      var city = 'City ' + r.pick(['M', 'Q', 'V']), inn = [], out = [], years = ['Year 1', 'Year 2', 'Year 3'];
      for(var j = 0; j < 3; j++){ inn.push(r.int(40, 70)); out.push(Math.round(inn[j] * r.between(0.4, 0.7, 2))); }
      var spec2 = { kind: 'bar', label: city + ' (invented data): people who moved in and people who moved out in each of three years', categories: years, series: [{ name: 'Moved in', values: inn }, { name: 'Moved out', values: out }], yLabel: 'People (thousands)' };
      return { fig: { kind: 'plot', spec: spec2 }, data: { kind: 'counter', inn: inn, out: out }, steps: [choiceFrom({ t: 'Each migration flow produces a counterflow', why: 'Every year many people moved out of ' + city + ' as others moved in.' },
        [{ t: 'Most migrants move only a short distance', why: 'That law is real, but this chart shows flows in and out, not distances.' },
          { t: 'Migrants never leave a city once they arrive', why: 'The chart shows thousands moving out of ' + city + ' each year.' },
          { t: 'More people leave the city than arrive', why: 'Each year the "moved in" bar is taller than the "moved out" bar.' }],
        { key: 'apply', fig: 'apply', practice: '3.B', level: 'apply', label: '<b>Apply it.</b> Which of Ravenstein’s laws do these invented data for ' + city + ' support?' })], say: 'each flow has a counterflow' };
    },
    /* Bid-rent: four land uses bid for land; the highest bid wins. */
    bidrent: function(r, ctx){
      var C = Calc(), uses, d, bids, best, guard = 0;
      do {
        uses = [{ n: 'Retail and offices', a: r.int(95, 110), b: r.int(28, 34) }, { n: 'Industry', a: r.int(66, 74), b: r.int(11, 14) }, { n: 'Housing', a: r.int(42, 48), b: r.int(4, 6) }, { n: 'Farming', a: r.int(16, 20), b: 1 }];
        d = r.pick([0.5, 1, 2, 3, 5, 7, 8]);
        bids = uses.map(function(u){ return C.evaluate({ fn: 'sub', args: [u.a, { fn: 'mul', args: [u.b, d] }] }); });
        var s = bids.slice().sort(function(x, y){ return y - x; });
        best = bids.indexOf(s[0]);
      } while(guard++ < 200 && !(s[0] - s[1] >= 4 && s[0] > 0));
      var series = uses.map(function(u){ var pts = []; for(var x = 0; x <= 9; x += 1){ var y = u.a - u.b * x; if(y >= 0) pts.push([x, r1(y)]); } return { name: u.n, points: pts }; });
      var spec = { kind: 'line', label: 'Bid-rent lines for four land uses in an invented city, from the CBD out to 9 km', x: [0, 9], y: [0, 120], xLabel: 'Distance from the CBD (km)', yLabel: 'Bid (rent per square meter)', series: series };
      var tbl = uses.map(function(u){ return u.n.toLowerCase() + ' ' + u.a + ' (\u2212' + u.b + ' a km)'; }).join(', ');
      var st1 = { kind: 'choice', key: 'apply', fig: 'apply', practice: '2.B', level: 'apply', fixed: true, options: uses.map(function(u){ return u.n; }), correct: best,
        why: uses.map(function(u, i){ return (i === best ? 'Yes. ' : 'Not this one. ') + 'The bid for ' + u.n.toLowerCase() + ' is ' + u.a + ' − ' + u.b + ' × ' + d + ' = ' + M.fmt(bids[i], 4) + (bids[i] <= 0 && i !== best ? ' (nothing left to bid there)' : '') + (i === best ? ', the highest bid there.' : ', but the bid for ' + uses[best].n.toLowerCase() + ' is ' + M.fmt(bids[best], 4) + '.'); }),
        label: '<b>Apply it.</b> In an invented city, each bid starts at the CBD and falls with each km: ' + tbl + '. Which land use outbids the others ' + d + ' km from the CBD?' };
      var st2 = numStep('rent', '<b>Now the number.</b> What does the winning use bid there, in rent per square meter?', bids[best],
        [{ value: uses[best].a, why: 'That is the bid at the CBD. Subtract what it loses over ' + d + ' km.' }, { value: uses[best].a + uses[best].b * d, why: 'Bids fall with distance: subtract, do not add.' }], 1, null, 0.001);
      return { fig: { kind: 'plot', spec: spec }, steps: [st1, st2], uses: uses, d: d, say: uses[best].n + ' (' + M.fmt(bids[best], 4) + ')' };
    },
    /* Central place: the threshold a good or service needs, against market areas. */
    christaller: function(r, ctx){
      var pl = [{ n: 'Village', p: 1000 * r.int(2, 5) }, { n: 'Town', p: 1000 * r.int(15, 40) }, { n: 'City', p: 1000 * r.int(120, 300) }];
      var lvl = r.int(0, 2), lo = lvl ? pl[lvl - 1].p : 500, T = 1000 * Math.round(r.between(lo * 1.3, pl[lvl].p * 0.8, 3) / 1000);
      if(T <= lo) T = lo + 1000;
      var good = ['a small grocery', 'a shoe store', 'a specialist hospital'][lvl];
      return { fig: { kind: 'table', cols: ['Place', 'People in its market area'], rows: pl.map(function(x){ return [x.n, thou(x.p)]; }), caption: 'An invented region (invented data for practice)' }, T: T, pl: pl,
        steps: [{ kind: 'choice', key: 'apply', fig: 'apply', practice: '2.B', level: 'apply', fixed: true, options: pl.map(function(x){ return x.n; }), correct: lvl,
          why: pl.map(function(x, i){ return i === lvl ? 'Yes. ' + x.n + ' has ' + thou(x.p) + ' people in its market area, at least the ' + thou(T) + ' it needs, and ' + (lvl ? 'the ' + pl[lvl - 1].n.toLowerCase() + ' has too few.' : 'it is the smallest place.') : x.p < T ? 'Not this one. ' + thou(x.p) + ' people is below the threshold of ' + thou(T) + '.' : 'Not this one. ' + x.n + ' could support it, but a smaller place can too: the question asks for the smallest.'; }),
          label: '<b>Apply it.</b> ' + good.charAt(0).toUpperCase() + good.slice(1) + ' needs at least ' + thou(T) + ' people in its market area to stay open (its threshold). Which is the smallest place in the table that can support it?' }],
        say: pl[lvl].n };
    },
    /* Rank-size or primate: invented city sizes, and the rule's number. */
    ranksize: function(r, ctx){
      var C = Calc(), L = r.pick([1200, 2400, 3600, 4800]), primate = r() < 0.5, pops = [L];
      for(var n = 2; n <= 5; n++) pops.push(primate ? Math.round(L / r.int(4, 6) / n * 2 / 10) * 10 : Math.round(L / n * r.between(0.95, 1.05, 3) / 10) * 10);
      if(primate) pops = [L].concat(pops.slice(1).sort(function(a, b){ return b - a; }));
      var name = r.pick(COUNTRIES), cats = pops.map(function(p, i){ return 'Rank ' + (i + 1); });
      var spec = { kind: 'bar', label: name + ' (invented data): populations of its five largest cities, in thousands, largest ' + thou(L) + ' thousand', categories: cats, values: pops, yLabel: 'People (thousands)' };
      var R = { t: primate ? 'A primate city: the largest is far bigger than the rest' : 'The rank-size rule: each city is about 1/n of the largest', why: primate ? 'The largest city has ' + thou(pops[0]) + ' thousand people, more than three times the second (' + thou(pops[1]) + ' thousand).' : 'The second city is about half the largest, the third about a third, and so on.' };
      var Wr = [{ t: primate ? 'The rank-size rule: each city is about 1/n of the largest' : 'A primate city: the largest is far bigger than the rest', why: primate ? 'By the rule the second city would be about ' + thou(L / 2) + ' thousand, but it is only ' + thou(pops[1]) + ' thousand.' : 'The largest is only about twice the second, as the rule expects.' },
        { t: 'All the cities are about the same size', why: 'The bars fall from ' + thou(pops[0]) + ' to ' + thou(pops[4]) + ' thousand.' },
        { t: 'Smaller cities have higher ranks than larger cities do in this country', why: 'Rank 1 is the largest city, and size falls as the rank number rises.' }];
      var k = r.pick([3, 4]), want = C.evaluate({ fn: 'rankSize', args: [L, k] });
      var st2 = numStep('rule', '<b>Now the rule.</b> The largest city has ' + thou(1000 * L) + ' people. By the rank-size rule, how many people would the city ranked ' + k + ' have, in thousands?', want,
        [{ value: L * k, why: 'The rule divides by the rank: the city ranked ' + k + ' has 1/' + k + ' of the largest.' }, { value: L - L / k, why: 'Divide the largest city by the rank; do not subtract.' }, { value: L / (k - 1), why: 'That is the city ranked ' + (k - 1) + '. Divide by ' + k + '.' }], 0, 'thousand');
      st2.practice = '3.B';
      return { fig: { kind: 'plot', spec: spec }, steps: [choiceFrom(R, Wr, { key: 'apply', fig: 'apply', practice: '3.C', level: 'analyze', label: '<b>Apply it.</b> Which pattern do these invented data for ' + name + ' show?' }), st2], primate: primate, pops: pops, L: L, k: k, say: R.t };
    },
    /* Gravity: one pair's index, and what halving the distance does. */
    gravity: function(r, ctx, model){
      var C = Calc(), pr = model.pairs, p = r.pick(pr), v = C.evaluate({ fn: 'gravity', args: [p.p1, p.p2, p.d] });
      var st1 = numStep('apply', '<b>Apply it.</b> Work out the interaction index for Pair ' + p.n + ': P1 × P2 ÷ d², with populations in millions and the distance in hundreds of km.', v,
        [{ value: p.p1 * p.p2 / p.d, why: 'Square the distance before you divide: d², not d.' }, { value: p.p1 * p.p2 * p.d * p.d, why: 'Divide by the distance squared; interaction falls with distance.' }, { value: p.p1 * p.p2, why: 'You left out the distance. Divide by d².' }], 2, null, 0.01);
      st1.fig = 'build';
      var st2 = choiceFrom({ t: 'It becomes 4 times as large', why: 'Interaction falls with the square of distance, so half the distance gives (1/2)² in the divisor: 4 times the interaction.' },
        [{ t: 'It doubles, because the distance is cut in half', why: 'Distance is squared in the model, so halving it does more than double the interaction.' }, { t: 'It falls by half', why: 'A shorter distance raises interaction; it does not lower it.' }, { t: 'It stays the same', why: 'Distance is in the model, so changing it changes the interaction.' }],
        { key: 'apply2', fig: 'build', practice: '1.D', level: 'apply', label: '<b>And then.</b> A new highway halves the travel distance for Pair ' + p.n + '. What happens to the interaction the model predicts?' });
      return { fig: null, steps: [st1, st2], p: p, say: 'index ' + M.fmt(v, 3) };
    },
    /* Least cost: ship the ore or ship the product. */
    leastcost: function(r, ctx){
      var C = Calc(), losing = r() < 0.5, D = 50 * r.int(2, 8), c = r.int(1, 4);
      var inW = losing ? r.int(3, 6) : r.pick([0.2, 0.4, 0.5]), outW = 1;
      var shipIn = C.evaluate({ fn: 'mul', args: [inW, D, c] }), shipOut = C.evaluate({ fn: 'mul', args: [outW, D, c] });
      var what = losing ? 'A copper smelter turns ' + inW + ' tons of ore from the mine into 1 ton of copper.' : 'A bottling plant turns ' + inW + ' tons of syrup from the mine region’s factory into 1 ton of drinks by adding local water.';
      var st1 = numStep('apply', '<b>Apply it.</b> ' + what + ' The mine and the market are ' + D + ' km apart, and rail freight costs $' + c + ' per ton per km. What does it cost to ship the inputs for 1 ton of product from the mine to a plant at the market, in dollars?', shipIn,
        [{ value: shipOut, why: 'That is the cost of shipping the finished ton. Here you ship the inputs: ' + inW + ' tons.' }, { value: inW * D, why: 'Multiply by the freight rate too: $' + c + ' per ton per km.' }, { value: inW * c, why: 'Multiply by the distance too: ' + D + ' km.' }], 0, 'dollars');
      var near = shipIn > shipOut;
      var st2 = choiceFrom({ t: near ? 'Near the mine, where the raw material is' : 'In the market city', why: near ? 'Shipping the inputs costs $' + thou(shipIn) + ' but the product only $' + thou(shipOut) + ': the process loses weight, so it locates near the raw material.' : 'The inputs cost $' + thou(shipIn) + ' to ship but the product $' + thou(shipOut) + ': the process gains weight, so it locates near the market.' },
        [{ t: near ? 'In the market city' : 'Near the mine, where the raw material is', why: 'Compare the two shipping costs: $' + thou(shipIn) + ' for the inputs and $' + thou(shipOut) + ' for the product.' },
          { t: 'Halfway between the two, so that both trips are short', why: 'Least cost theory puts the plant where total transport cost is lowest, here at one end of the route.' },
          { t: 'On costly land', why: 'The model minimizes costs; costly land only raises them.' }],
        { key: 'apply2', fig: 'build', practice: '2.C', level: 'analyze', label: '<b>And then.</b> Where does least cost theory expect this plant to locate?' });
      return { fig: null, steps: [st1, st2], losing: losing, D: D, c: c, inW: inW, say: near ? 'near the mine' : 'at the market' };
    },
    /* Rostow: an invented country's jobs by sector and its investment rate; which stage are they consistent with. */
    rostowData: function(r, ctx){
      var stage = r.int(1, 5), farm, ind, inv;
      if(stage === 1){ farm = r.int(76, 88); ind = r.int(4, 9); inv = r.int(2, 5); }
      else if(stage === 2){ farm = r.int(56, 68); ind = r.int(11, 17); inv = r.int(5, 8); }
      else if(stage === 3){ farm = r.int(36, 48); ind = r.int(22, 30); inv = r.int(10, 14); }
      else if(stage === 4){ farm = r.int(12, 24); ind = r.int(32, 40); inv = r.int(15, 20); }
      else { farm = r.int(1, 4); ind = r.int(17, 24); inv = r.int(18, 24); }
      var serv = 100 - farm - ind, name = r.pick(COUNTRIES), names = ['Traditional society', 'Preconditions for take-off', 'Take-off', 'Drive to maturity', 'High mass consumption'];
      var why = ['most people farm and little is invested', 'farming still leads, but industry and investment are starting to grow', 'industry grows fast and investment rises to about 10% of output or more', 'industry is at its largest share and farming is small', 'almost no one farms and most people work in services, buying goods and services'];
      var st = { kind: 'choice', key: 'apply', fig: 'apply', practice: '3.B', level: 'apply', fixed: true, options: names, correct: stage - 1,
        why: names.map(function(n, i){ return i === stage - 1 ? 'Yes. Here ' + why[i] + ': the data are consistent with ' + n.toLowerCase() + '.' : 'Not this one. In ' + n.toLowerCase() + ', ' + why[i] + '; these data show ' + farm + '% in farming, ' + ind + '% in industry and ' + inv + '% invested.'; }),
        label: '<b>Apply it.</b> Read the table for ' + name + ' (invented). Which of Rostow’s stages are these data most consistent with?' };
      return { fig: { kind: 'table', cols: ['Measure', 'Value'], rows: [['Workers in farming', farm + '%'], ['Workers in industry', ind + '%'], ['Workers in services', serv + '%'], ['Share of output invested', inv + '%']], caption: name + ' (invented data for practice)' },
        steps: [st], say: names[stage - 1] };
    },
    /* World system: three invented countries; which fits a tier. Then commodity dependence. */
    worldsystem: function(r, ctx){
      var C = Calc(), tiers = M.shuffle(r, ['core', 'semi', 'periphery']), names = ['Country P', 'Country Q', 'Country R'], rows = [];
      var gen = { core: function(){ return [r.int(5, 15), r.int(30, 45), r.int(25, 40)]; }, semi: function(){ return [r.int(30, 45), r.int(10, 18), r.int(10, 18)]; }, periphery: function(){ return [r.int(70, 90), r.int(1, 4), r.int(0, 3)]; } };
      var vals = tiers.map(function(t){ return gen[t](); });
      names.forEach(function(n, i){ rows.push([n, vals[i][0] + '%', '$' + vals[i][1], vals[i][2] + '%']); });
      var ask = r.pick(['periphery', 'core']), idx = tiers.indexOf(ask), word = ask === 'core' ? 'the core' : 'the periphery';
      var st1 = { kind: 'choice', key: 'apply', fig: 'apply', practice: '3.C', level: 'analyze', fixed: true, options: names.slice(), correct: idx,
        why: names.map(function(n, i){ return (i === idx ? 'Yes. ' : 'Not this one. ') + n + ' gets ' + vals[i][0] + '% of its exports from raw materials, pays about $' + vals[i][1] + ' an hour and sells ' + vals[i][2] + '% high-tech goods' + (i === idx ? ', the pattern of ' + word + '.' : ', which does not fit ' + word + ' best.'); }),
        label: '<b>Apply it.</b> Read the table of invented countries. Which country’s data fit ' + word + ' of the world system best?' };
      var share = r.int(70, 85), total = 10 * r.int(2, 9), crop = r.pick(['coffee', 'cocoa', 'copper', 'cotton']);
      var one = C.evaluate({ fn: 'mul', args: [total, share / 100] });
      var st2 = choiceFrom({ t: 'Its income rises and falls with one world price', why: crop.charAt(0).toUpperCase() + crop.slice(1) + ' brings in about $' + M.fmt(one, 3) + ' billion of $' + total + ' billion, so a fall in its price cuts most export income: commodity dependence.' },
        [{ t: 'It has a large and varied industrial base', why: 'One raw material earning ' + share + '% of exports is the opposite of a varied economy.' },
          { t: 'It sets the world price of ' + crop, why: 'A single exporter that depends on one product usually takes the world price; it does not set it.' },
          { t: 'Its exports are protected from swings in world prices by its trade partners', why: 'Depending on one product makes export income more exposed to price swings, not less.' }],
        { key: 'apply2', fig: 'apply', practice: '1.D', level: 'apply', label: '<b>And then.</b> In ' + names[tiers.indexOf('periphery')] + ', ' + crop + ' earns ' + share + '% of the country’s $' + total + ' billion in exports (invented). Which risk of commodity dependence does this bring?' });
      return { fig: { kind: 'table', cols: ['Country (invented)', 'Exports from raw materials', 'Average hourly wage', 'High-tech exports'], rows: rows, caption: 'Three invented countries (invented data for practice)' },
        steps: [st1, st2], tiers: tiers, vals: vals, ask: ask, say: names[idx] + ' fits ' + word };
    }    ,
    /* ---- tools v2 review fixes (2026-12-23): generated cases for the three undrawn models whose authored pools were
       thin (diffusion, boundaries, galactic city). Each keeps one right answer: the distractors are only types the
       described case cannot be. */
    /* Diffusion on Country A: hierarchical, contagious, relocation or stimulus, with numbered marks. */
    diffusionGen: function(r, ctx){
      var type = r.pick(['hierarchical', 'contagious', 'relocation', 'stimulus']), N = function(id){ return CA_NAME[id]; }, marks = [], q, why;
      var names = { hierarchical: 'Hierarchical', contagious: 'Contagious', relocation: 'Relocation', stimulus: 'Stimulus' };
      var given = { type: type };
      if(type === 'hierarchical'){
        var A, B, C, D, guard = 0;
        do { A = r.pick(['capital', 'coast', 'east']); var far = CA_IDS.filter(function(x){ return x !== A && CA_NB[A].indexOf(x) < 0; }), nb = CA_NB[A].slice();
          B = r.pick(far); C = r.pick(CA_IDS.filter(function(x){ return x !== A && x !== B; })); D = r.pick(nb.filter(function(x){ return x !== B && x !== C && x !== 'capital'; }));
        } while(guard++ < 50 && !D);
        var trait = r.pick(['a new phone app', 'a coffee shop chain', 'a new clothing style', 'a streaming service', 'a bubble tea brand', 'an electric scooter rental service', 'a new music style', 'a fitness club chain']);
        marks = [{ at: A, text: '1' }, { at: B, text: '2' }, { at: C, text: '2' }, { at: D, text: '3' }];
        q = 'On this invented map of Country A, ' + trait + ' appears first in the ' + N(A) + ' (1), where the largest city is, then in the ' + N(B) + ' and the ' + N(C) + ', where the next largest cities are (2), and only later in the rural ' + N(D) + ' (3), right next door to where it began. Which type of diffusion is this?';
        why = 'It jumps from the largest place to the next largest ones and reaches the rural ' + N(D) + ' last, though it borders the ' + N(A) + '.';
        given.A = A; given.second = [B, C]; given.last = D;
      } else if(type === 'contagious'){
        var S = r.pick(CA_IDS), ring = CA_NB[S].slice(), beyond = CA_IDS.filter(function(x){ return x !== S && ring.indexOf(x) < 0 && ring.some(function(n){ return CA_NB[n].indexOf(x) >= 0; }); });
        if(!beyond.length) beyond = CA_IDS.filter(function(x){ return x !== S && ring.indexOf(x) < 0; });
        var Tt = r.pick(beyond), what = r.pick(['a flu', 'a crop disease', 'a new way to water fields, passed from farmer to farmer,', 'a new slang word, passed from neighbor to neighbor,', 'a dance craze shared at village fairs', 'a rumor about a coming drought']);
        marks = [{ at: S, text: '1' }].concat(ring.map(function(x){ return { at: x, text: '2' }; }), [{ at: Tt, text: '3' }]);
        q = 'On this invented map of Country A, ' + what + ' starts in the ' + N(S) + ' (1), spreads to every province that borders it (2), then to the ' + N(Tt) + ' beyond them (3). Which type of diffusion is this?';
        why = 'It spreads outward to neighboring places in turn, like a wave, whatever their size.';
        given.S = S; given.ring = ring; given.T = Tt;
      } else {
        var X = r.pick(CA_IDS), Y = r.pick(CA_IDS.filter(function(x){ return x !== X && CA_NB[X].indexOf(x) < 0; }));
        marks = [{ at: X, text: 'A' }, { at: Y, text: 'B' }];
        if(type === 'relocation'){
          var bring = r.pick(['open restaurants that serve their home food', 'build a temple for their faith', 'keep speaking their own dialect at home and in their shops', 'start a festival of their home region’s music', 'found clubs for the sport they played at home']);
          q = 'On this invented map of Country A, families from the ' + N(X) + ' (A) move to the ' + N(Y) + ' (B) and ' + bring + '. Which type of diffusion is this?';
          why = 'The trait spread because the people who carry it moved.';
        } else {
          var st = r.pick([['a fast-food chain from the ', 'it opens shops but swaps beef for fish to fit local tastes'], ['the harvest festival of the ', 'people take up the idea but celebrate their own crops and saints'], ['a TV talent show from the ', 'it is copied but made with local singers and songs in the local dialect'], ['the night market of the ', 'people copy the idea but sell their own local crafts']]);
          q = 'On this invented map of Country A, ' + st[0] + N(X) + ' (A) reaches the ' + N(Y) + ' (B), where ' + st[1] + '. Which type of diffusion is this?';
          why = 'The idea spread, but people changed the trait to fit their own culture.';
        }
        given.from = X; given.to = Y;
      }
      var slip = {
        hierarchical: 'Hierarchical diffusion jumps from large, connected places down to smaller ones, skipping places between.',
        contagious: 'Contagious diffusion spreads to nearby places in turn, whatever their size.',
        relocation: 'Relocation diffusion moves with migrants; here ' + (type === 'hierarchical' || type === 'contagious' || type === 'stimulus' ? 'no one moved to carry it.' : 'they did.'),
        stimulus: 'Stimulus diffusion spreads an idea while the trait itself changes; here the trait ' + (type === 'stimulus' ? 'changed.' : 'did not change.')
      };
      var right = { t: names[type], why: why }, wrong = Object.keys(names).filter(function(k){ return k !== type; }).map(function(k){ return { t: names[k], why: slip[k] }; });
      var st1 = choiceFrom(right, wrong, { key: 'apply', fig: 'apply', practice: '1.D', level: 'apply', label: '<b>Apply it.</b> ' + q });
      var map = { base: 'country-a', render: 'reference', label: 'Reference map of invented Country A with ' + (type === 'hierarchical' || type === 'contagious' ? 'numbers showing where it spread first, second and third' : 'A in the ' + N(given.from) + ' and B in the ' + N(given.to)), marks: marks };
      return { fig: { kind: 'map', map: map }, steps: [st1], gen: 'diffusion', given: given, say: right.t };
    },
    /* Boundary types: an invented border with its history; the key is the one type it fits among the options. */
    boundaryGen: function(r, ctx){
      var L = M.shuffle(r, ['P', 'Q', 'R', 'S', 'T', 'V']), P1 = 'Country ' + L[0], P2 = 'Country ' + L[1], type = r.pick(['antecedent', 'geometric', 'relict', 'consequent', 'superimposed']), text, a;
      var both = P1 + ' and ' + P2 + ' (invented)';
      if(type === 'antecedent'){
        var along = r.pick(['a winding river', 'a mountain ridge']), land = along === 'a winding river' ? r.pick(['thick forest', 'empty grassland']) : r.pick(['empty highlands', 'cold, bare uplands']);
        text = 'In ' + r.int(1820, 1890) + ', surveyors from ' + both + ' drew their border along ' + along + ' through ' + land + ' where almost no one lived yet. Towns grew up on both sides later, and the line still divides the two countries.';
        a = { before: true, straight: false, works: true, culture: false, outside: false };
      } else if(type === 'geometric'){
        text = 'In ' + r.int(1850, 1950) + ', ' + both + ' agreed on a border that runs as a straight line along the ' + r.int(21, 52) + 'th parallel, across farmland where people of one language already lived on both sides. It still divides the two countries.';
        a = { before: false, straight: true, works: true, culture: false, outside: false };
      } else if(type === 'relict'){
        var y1 = r.int(1945, 1962), y2 = r.int(1989, 1996), town = r.pick(['Narvo', 'Tessin', 'Orla', 'Bruma']);
        text = 'From ' + y1 + ' to ' + y2 + ', a fenced border drawn where two armies stopped fighting ran along ' + r.pick(['streets and a canal', 'a winding road']) + ' through the town of ' + town + ', splitting neighborhoods of people who spoke the same language between ' + both + '. In ' + y2 + ' the two countries joined, but parts of the fence still stand.';
        a = { before: false, straight: false, works: false, culture: false, outside: false, armies: true };
      } else if(type === 'consequent'){
        var langs = M.shuffle(r, ['Arvian', 'Belish', 'Corran', 'Dalic']);
        text = 'In ' + r.int(1900, 1990) + ', leaders of two language groups who already lived in one valley agreed on a border that winds between their villages, so that speakers of ' + langs[0] + ' are on one side and speakers of ' + langs[1] + ' on the other. It is now the border between ' + both + '.';
        a = { before: false, straight: false, works: true, culture: true, outside: false };
      } else {
        var folk = r.pick(['Tamo', 'Kesi', 'Oruna', 'Vahli']);
        text = 'In ' + r.int(1880, 1914) + ', officials of a distant colonial power drew a border along a river through the lands of the ' + folk + ' people, who already lived on both banks, splitting them between two colonies. The line is now the border between ' + both + '.';
        a = { before: false, straight: false, works: true, culture: false, outside: true };
      }
      var TY = { antecedent: 'Antecedent', geometric: 'Geometric', relict: 'Relict', consequent: 'Consequent', superimposed: 'Superimposed' };
      var fits = { antecedent: a.before, geometric: a.straight, relict: !a.works, consequent: a.culture, superimposed: a.outside };
      var notWhy = { antecedent: 'An antecedent boundary comes before most settlement; here people already lived there.', geometric: 'A geometric boundary is a straight line, such as a parallel; this one is not.', relict: 'A relict boundary no longer works as one; this line still divides two countries.', consequent: 'A consequent boundary follows a cultural divide such as language; this one does not.', superimposed: 'A superimposed boundary is drawn by an outside power; this one was drawn by ' + (a.armies ? 'where the two countries’ own armies stopped.' : 'the people of the region themselves.') };
      var yes = { antecedent: 'It was drawn before most people settled there.', geometric: 'It is a straight line along a parallel.', relict: 'It no longer works as a boundary, but parts of it can still be seen.', consequent: 'It was drawn to follow the divide between two language groups.', superimposed: 'An outside power drew it over a people who already lived there, splitting them.' };
      var others = Object.keys(TY).filter(function(t){ return t !== type && !fits[t] && !(type === 'relict' && t === 'superimposed'); });
      var wrong = M.shuffle(r, others).slice(0, 3).map(function(t){ return { t: TY[t], why: notWhy[t] }; });
      var st1 = choiceFrom({ t: TY[type], why: yes[type] }, wrong, { key: 'apply', fig: 'build', practice: '1.D', level: 'apply', label: '<b>Apply it.</b> ' + text + ' Which type of boundary is it?' });
      return { fig: null, steps: [st1], gen: 'boundary', given: { type: type, a: a }, say: TY[type] };
    },
    /* Galactic city: where a new edge city grows in an invented metro with a beltway. */
    galacticGen: function(r, ctx){
      var ex = r.int(3, 48), rt = r.int(2, 99), km = r.int(10, 25), far = 5 * r.int(4, 8), what = r.pick(['a new edge city of office towers, hotels and a mall', 'a large new mall and office park', 'a cluster of office parks and hotels', 'a new corporate campus with thousands of jobs']);
      var metro = 'Metro ' + r.pick(['K', 'M', 'W', 'Z']);
      var key = r.pick(['Exit ' + ex + ', where Route ' + rt + ' meets the beltway', 'At Exit ' + ex + ', where Route ' + rt + ' crosses the beltway, about ' + km + ' km from downtown']);
      var pool = [
        { t: r.pick(['Main Street in the old downtown', 'Main Street in the old downtown, beside the old city hall and the courthouse']), why: 'The model shows offices and shops spreading out of the old CBD to junctions on the beltway.' },
        { t: r.pick(['A farm road ' + far + ' km past the beltway', 'A farm road ' + far + ' km past the beltway, far from any highway or exit']), why: 'Edge cities need highway access; a farm road far from the highways is hard to reach by car.' },
        { t: r.pick(['A quiet street of homes inside the beltway', 'A quiet street of homes inside the beltway, several km from any exit']), why: 'The model puts edge cities where highways meet, easy to reach by car from all over the metro, not on quiet streets.' }
      ];
      var st1 = choiceFrom({ t: key, why: 'Where a highway meets the beltway, the site is easy to reach by car from all over the metro.' }, pool, { key: 'apply', fig: 'build', practice: '2.B', level: 'apply',
        label: '<b>Apply it.</b> ' + metro + ' (invented) is a US metro with a beltway and highways running out of its old downtown. Where does the galactic city model expect ' + what + '?' });
      return { fig: null, steps: [st1], gen: 'galactic', given: { key: key }, say: key };
    }

  };


  /* ============================================== scenes (tools v2, 2026-12-23)
     docs/tools-v2-aphug-model-studio-brief.md. The city and farm models drawn as places seen from above, one engine
     for Explore and for the "read the map" step of Test yourself. A model is a list of zones in a circle of radius 1
     (the city's edge): rings and wedges { r0, r1, a0, a1 } (angles in degrees, 0 = east, the rail line's side) or
     patches { x, y, r } (unit coordinates). Each zone has a texture (towers, factories, houses of three sizes, tin
     roofs, trees, fields, cattle) drawn as many small shapes at seeded spots inside it, so the picture shows what is
     there and the student reads the model off it. Words never sit inside the drawing: the page lays them over it. */
  var SZ = {
    'von-thunen': { rings: [[0, 0.1, 'town', 'Market town'], [0.1, 0.3, 'dairy', 'Market gardening and dairying'], [0.3, 0.5, 'forest', 'Forest (wood and fuel)'], [0.5, 0.75, 'grain', 'Grain and field crops'], [0.75, 1, 'ranch', 'Livestock ranching']], ground: 'plain' },
    burgess: { rings: [[0, 0.13, 'cbd', 'CBD'], [0.13, 0.32, 'transition', 'Zone in transition (factories)'], [0.32, 0.52, 'working', 'Working-class homes'], [0.52, 0.74, 'middle', 'Middle-class homes'], [0.74, 1, 'commuter', 'Commuter zone']] },
    hoyt: { core: [0.14, 'cbd', 'CBD'], wedges: [[-22, 22, 'factory', 'Industry and warehouses'], [22, 70, 'working', 'Low-income housing'], [-70, -22, 'working', 'Low-income housing'], [70, 140, 'middle', 'Middle-income housing'], [-140, -70, 'middle', 'Middle-income housing'], [140, 220, 'rich', 'High-income housing']], rail: true, lake: 180 },
    'latin-american': { core: [0.13, 'cbd', 'CBD'], wedges: [[-18, 18, 'rich', 'Spine and elite housing'], [162, 198, 'slum', 'Disamenity sector']], rings: [[0.13, 0.42, 'middle', 'Zone of maturity'], [0.42, 0.72, 'working', 'Zone of in situ accretion'], [0.72, 1, 'squatter', 'Squatter settlements']], avenue: true },
    african: { patches: [[-0.13, -0.04, 0.12, 'grid', 'Colonial CBD'], [0.13, -0.03, 0.11, 'market', 'Traditional CBD'], [0, 0.2, 0.1, 'stalls', 'Market zone']], wedges: [[-24, 24, 'factory', 'Mining and manufacturing', 0.26, 0.95]], rings: [[0.26, 0.8, 'working', 'Ethnic and mixed neighborhoods']], sats: [[125, 0.9, 0.1], [205, 0.92, 0.1], [262, 0.9, 0.09]], satName: 'Informal satellite townships', rail: true },
    'southeast-asian': { sea: true, patches: [[0, 0.56, 0.17, 'port', 'Old colonial port zone'], [0.02, 0.27, 0.15, 'cbd', 'Western and immigrant commerce']], rings: [[0, 0.84, 'middle', null], [0.84, 1, 'fields', 'Market gardening']], sats: [[-160, 0.78, 0.08], [-110, 0.8, 0.08], [-35, 0.78, 0.08], [195, 0.76, 0.07]], satName: 'Squatter settlements' },
    'multiple-nuclei': { rings: [[0, 1, 'middle', null]], patches: [[0, 0, 0.14, 'cbd', 'Central business district'], [0.24, 0.05, 0.11, 'factory', 'Wholesale and light manufacturing'], [0.62, 0.2, 0.15, 'heavy', 'Heavy industry'], [-0.46, -0.36, 0.12, 'cbd', 'Outlying business district'], [-0.55, 0.46, 0.2, 'rich', 'Residential suburb'], [0.82, -0.5, 0.11, 'factory', 'Industrial suburb']], rail: true, river: true }
  };
  var SCENE_IDS = Object.keys(SZ);
  // the zones of a model in one list: { kind: 'ring' | 'patch', name, tex, r0, r1, a0, a1 | x, y, r }
  function zones(id, p){
    p = p || {};
    var Z = SZ[id], out = [], rot = p.rot || 0, w = p.widths || null;
    (Z.rings || []).forEach(function(z, i){ var r0 = w ? w[i] : z[0], r1 = w ? w[i + 1] : z[1]; out.push({ kind: 'ring', r0: r0, r1: r1, a0: -180, a1: 180, tex: z[2], name: z[3] }); });
    if(Z.core) out.push({ kind: 'ring', r0: 0, r1: Z.core[0], a0: -180, a1: 180, tex: Z.core[1], name: Z.core[2], top: true });
    (Z.wedges || []).forEach(function(z){ out.push({ kind: 'ring', r0: z[4] || (Z.core ? Z.core[0] : 0), r1: z[5] || 1, a0: z[0] + rot, a1: z[1] + rot, tex: z[2], name: z[3], top: true }); });
    (Z.patches || []).forEach(function(z){ var q = turn(z[0], z[1], rot); out.push({ kind: 'patch', x: q[0], y: q[1], r: z[2], tex: z[3], name: z[4], top: true }); });
    (Z.sats || []).forEach(function(z){ var a = (z[0] + rot) * D2R; out.push({ kind: 'patch', x: z[1] * Math.cos(a), y: z[1] * Math.sin(a), r: z[2], tex: 'squatter', name: Z.satName, top: true }); });
    return out;
  }
  var D2R = Math.PI / 180;
  function turn(x, y, deg){ var a = deg * D2R; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
  function angIn(a, a0, a1){ var d = ((a - a0) % 360 + 360) % 360; return d <= (a1 - a0) + 1e-9; }
  // the zone a point falls in: the last listed zone that holds it (wedges and patches sit over rings)
  function zoneAt(id, p, x, y){
    var Z = zones(id, p), r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x) / D2R, hit = null;
    if(SZ[id].sea && y > 0.74) return null;
    Z.forEach(function(z){ if(z.kind === 'ring' ? r >= z.r0 && r < z.r1 && angIn(a, z.a0, z.a1) : (x - z.x) * (x - z.x) + (y - z.y) * (y - z.y) < z.r * z.r) hit = z; });
    return hit && hit.name ? hit : hit ? { name: null, tex: hit.tex } : null;
  }
  function f1(v){ return Math.round(v * 10) / 10; }
  function arcPath(cx, cy, R, z){
    if(z.kind === 'patch') return 'M' + f1(cx + (z.x - z.r) * R) + ' ' + f1(cy + z.y * R) + 'a' + f1(z.r * R) + ' ' + f1(z.r * R) + ' 0 1 0 ' + f1(2 * z.r * R) + ' 0a' + f1(z.r * R) + ' ' + f1(z.r * R) + ' 0 1 0 ' + f1(-2 * z.r * R) + ' 0Z';
    var full = z.a1 - z.a0 >= 359.9;
    if(full){ var o = 'M' + f1(cx + z.r1 * R) + ' ' + f1(cy) + 'a' + f1(z.r1 * R) + ' ' + f1(z.r1 * R) + ' 0 1 0 ' + f1(-2 * z.r1 * R) + ' 0a' + f1(z.r1 * R) + ' ' + f1(z.r1 * R) + ' 0 1 0 ' + f1(2 * z.r1 * R) + ' 0Z'; if(z.r0 > 0) o += 'M' + f1(cx + z.r0 * R) + ' ' + f1(cy) + 'a' + f1(z.r0 * R) + ' ' + f1(z.r0 * R) + ' 0 1 1 ' + f1(-2 * z.r0 * R) + ' 0a' + f1(z.r0 * R) + ' ' + f1(z.r0 * R) + ' 0 1 1 ' + f1(2 * z.r0 * R) + ' 0Z'; return o; }
    var A0 = z.a0 * D2R, A1 = z.a1 * D2R, big = z.a1 - z.a0 > 180 ? 1 : 0;
    var P = function(r, a){ return f1(cx + r * R * Math.cos(a)) + ' ' + f1(cy + r * R * Math.sin(a)); };
    return 'M' + P(z.r0, A0) + 'L' + P(z.r1, A0) + 'A' + f1(z.r1 * R) + ' ' + f1(z.r1 * R) + ' 0 ' + big + ' 1 ' + P(z.r1, A1) + 'L' + P(z.r0, A1) + (z.r0 > 0 ? 'A' + f1(z.r0 * R) + ' ' + f1(z.r0 * R) + ' 0 ' + big + ' 0 ' + P(z.r0, A0) : '') + 'Z';
  }
  var TEX_FILL = { town: '#E9DCC4', dairy: '#CFE3B0', forest: '#7FA866', grain: '#EED999', ranch: '#D9CFA0', cbd: '#C9CCD3', transition: '#D9C7B8', working: '#E6CFC0', middle: '#E9E2CC', commuter: '#DCE8CC', factory: '#C8C3BB', rich: '#CFE6C9', squatter: '#D8C2A8', slum: '#CDB59A', grid: '#CBCBD6', market: '#E4C9A3', stalls: '#EFD9A8', port: '#C2CCD6', fields: '#D5E6B8', heavy: '#B9B3AA', plain: '#E6EBCF' };
  /* The drawn city or plain. o: { W, H, cx, cy, R, rot, widths, seed, ground: true, clip: false }. Returns an svg
     fragment (groups) to place inside a picture: ground, zone fills, textures, roads, the rail line. */
  function sceneSvg(id, o){
    var Z = zones(id, o), cx = o.cx, cy = o.cy, R = o.R, r = M.rng(o.seed || 7), out = [], sea = SZ[id].sea;
    var clipId = 'msx-c-' + id + '-' + Math.round(cx) + '-' + Math.round(cy);
    out.push('<clipPath id="' + clipId + '"><circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(R) + '"/></clipPath>');
    out.push('<g class="msx-zones" clip-path="url(#' + clipId + ')">');
    Z.forEach(function(z){ out.push('<path class="msx-z t-' + z.tex + '" d="' + arcPath(cx, cy, R, z) + '" fill-rule="evenodd"/>'); });
    out.push('</g>');
    // textures: seeded spots inside each zone (a point counts for the top zone at it)
    var T = [];
    var step = Math.max(8, R / 12.5), sz = Math.max(3.4, R / 30);
    for(var gy = -R; gy <= R; gy += step) for(var gx = -R; gx <= R; gx += step){
      var jx = gx + (r() - 0.5) * step * 0.8, jy = gy + (r() - 0.5) * step * 0.8, ux = jx / R, uy = jy / R;
      if(ux * ux + uy * uy > 0.97 || (sea && uy > 0.72)) continue;
      var hz = zoneAt(id, o, ux, uy), tex = hz ? hz.tex : null; if(!tex) continue;
      T.push(texture(tex, cx + jx, cy + jy, sz, r));
    }
    out.push('<g class="msx-tex">' + T.join('') + '</g>');
    // roads: main avenues from the center, a ring road; the rail line east; the boulevard opposite
    var roads = '';
    [0, 90, 180, 270].forEach(function(a){ var t = (a + (o.rot || 0) + 45) * D2R; roads += 'M' + f1(cx) + ' ' + f1(cy) + 'L' + f1(cx + R * Math.cos(t)) + ' ' + f1(cy + R * Math.sin(t)); });
    out.push('<path class="msx-road" d="' + roads + '"/>');
    if(SZ[id].rail){ var ra = (o.rot || 0) * D2R; out.push('<path class="msx-rail" d="M' + f1(cx + R * 0.06 * Math.cos(ra)) + ' ' + f1(cy + R * 0.06 * Math.sin(ra)) + 'L' + f1(cx + R * 1.02 * Math.cos(ra)) + ' ' + f1(cy + R * 1.02 * Math.sin(ra)) + '"/><path class="msx-railt" d="M' + f1(cx + R * 0.06 * Math.cos(ra)) + ' ' + f1(cy + R * 0.06 * Math.sin(ra)) + 'L' + f1(cx + R * 1.02 * Math.cos(ra)) + ' ' + f1(cy + R * 1.02 * Math.sin(ra)) + '"/>'); }
    if(SZ[id].avenue){ var aa = (o.rot || 0) * D2R; out.push('<path class="msx-avenue" d="M' + f1(cx) + ' ' + f1(cy) + 'L' + f1(cx + R * Math.cos(aa)) + ' ' + f1(cy + R * Math.sin(aa)) + '"/>'); }
    if(SZ[id].river){ out.push('<path class="msx-river" d="M' + f1(cx + R * 0.2) + ' ' + f1(cy + R * 1.05) + 'Q' + f1(cx + R * 0.45) + ' ' + f1(cy + R * 0.3) + ' ' + f1(cx + R * 1.05) + ' ' + f1(cy + R * 0.25) + '"/>'); }
    if(sea) out.push('<path class="msx-sea" d="M' + f1(cx - R * 1.2) + ' ' + f1(cy + R * 0.74) + 'Q' + f1(cx) + ' ' + f1(cy + R * 0.7) + ' ' + f1(cx + R * 1.2) + ' ' + f1(cy + R * 0.76) + 'V' + f1(cy + R * 1.3) + 'H' + f1(cx - R * 1.2) + 'Z"/>');
    if(SZ[id].lake != null && o.lake !== false){ var la = (SZ[id].lake + (o.rot || 0)) * D2R; out.push('<ellipse class="msx-lake" cx="' + f1(cx + R * 1.08 * Math.cos(la)) + '" cy="' + f1(cy + R * 1.08 * Math.sin(la)) + '" rx="' + f1(R * 0.26) + '" ry="' + f1(R * 0.18) + '"/>'); }
    out.push('<circle class="msx-edge" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(R) + '"/>');
    return out.join('');
  }
  // one small drawn thing of a texture at (x, y), size s
  function texture(t, x, y, s, r){
    var j = function(){ return (r() - 0.5) * s * 0.6; };
    switch(t){
      case 'cbd': case 'grid': { var w = s * (1.1 + r() * 0.6), h = s * (1.1 + r() * 0.9); return '<rect class="x-tower" x="' + f1(x - w / 2) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '"/><rect class="x-towerl" x="' + f1(x - w / 2 + w * 0.6) + '" y="' + f1(y - h / 2) + '" width="' + f1(w * 0.4) + '" height="' + f1(h) + '"/>'; }
      case 'factory': case 'heavy': case 'transition': if(t === 'transition' && r() < 0.5) return house(x, y, s * 0.8, 'x-old', j); return '<path class="x-fac" d="M' + f1(x - s) + ' ' + f1(y + s * 0.6) + 'v' + f1(-s * 0.9) + 'l' + f1(s * 0.66) + ' ' + f1(-s * 0.4) + 'v' + f1(s * 0.4) + 'l' + f1(s * 0.66) + ' ' + f1(-s * 0.4) + 'v' + f1(s * 0.4) + 'l' + f1(s * 0.66) + ' ' + f1(-s * 0.4) + 'v' + f1(s * 1.3) + 'z"/>' + (t === 'heavy' || r() < 0.3 ? '<rect class="x-chim" x="' + f1(x + s * 0.5) + '" y="' + f1(y - s * 1.3) + '" width="' + f1(s * 0.3) + '" height="' + f1(s * 1.2) + '"/>' : '');
      case 'working': return house(x, y, s * 0.62, 'x-small', j) + house(x + s * 0.8, y + s * 0.5, s * 0.62, 'x-small', j);
      case 'middle': return house(x, y, s * 0.85, 'x-mid', j);
      case 'commuter': return r() < 0.55 ? house(x, y, s * 0.9, 'x-mid', j) : xtree(x, y, s * 0.7);
      case 'rich': return r() < 0.5 ? house(x, y, s * 1.15, 'x-big', j) + '<rect class="x-pool" x="' + f1(x + s * 0.7) + '" y="' + f1(y - s * 0.2) + '" width="' + f1(s * 0.5) + '" height="' + f1(s * 0.35) + '" rx="1"/>' : xtree(x, y, s * 0.75);
      case 'slum': return '<path class="x-tin" d="M' + f1(x - s * 0.7 + j()) + ' ' + f1(y - s * 0.2) + 'h' + f1(s * 0.6) + 'l' + f1(s * 0.1) + ' ' + f1(s * 0.45) + 'h' + f1(-s * 0.7) + 'z"/><path class="x-tin2" d="M' + f1(x) + ' ' + f1(y - s * 0.45 + j()) + 'h' + f1(s * 0.5) + 'v' + f1(s * 0.4) + 'h' + f1(-s * 0.5) + 'z"/><path class="x-tin" d="M' + f1(x + s * 0.1 + j()) + ' ' + f1(y + s * 0.25) + 'h' + f1(s * 0.55) + 'v' + f1(s * 0.38) + 'h' + f1(-s * 0.55) + 'z"/>';
      case 'squatter': return '<path class="x-tin" d="M' + f1(x - s * 0.5 + j()) + ' ' + f1(y - s * 0.3) + 'h' + f1(s * 0.8) + 'l' + f1(s * 0.15) + ' ' + f1(s * 0.6) + 'h' + f1(-s * 0.9) + 'z"/><path class="x-tin2" d="M' + f1(x + s * 0.3) + ' ' + f1(y + s * 0.1 + j()) + 'h' + f1(s * 0.6) + 'v' + f1(s * 0.5) + 'h' + f1(-s * 0.6) + 'z"/>';
      case 'market': case 'stalls': return '<rect class="x-stall" x="' + f1(x - s * 0.5) + '" y="' + f1(y - s * 0.35) + '" width="' + f1(s * 0.6) + '" height="' + f1(s * 0.5) + '"/><rect class="x-stall2" x="' + f1(x + s * 0.2) + '" y="' + f1(y) + '" width="' + f1(s * 0.6) + '" height="' + f1(s * 0.5) + '"/>';
      case 'port': return r() < 0.5 ? '<rect class="x-crate" x="' + f1(x - s * 0.6) + '" y="' + f1(y - s * 0.3) + '" width="' + f1(s * 1.2) + '" height="' + f1(s * 0.5) + '"/>' : '<rect class="x-shed" x="' + f1(x - s * 0.8) + '" y="' + f1(y - s * 0.5) + '" width="' + f1(s * 1.5) + '" height="' + f1(s) + '"/>';
      case 'town': return house(x, y, s * 0.8, 'x-mid', j);
      case 'dairy': return r() < 0.5 ? '<rect class="x-plot" x="' + f1(x - s * 0.7) + '" y="' + f1(y - s * 0.4) + '" width="' + f1(s * 1.2) + '" height="' + f1(s * 0.8) + '"/>' : cow(x, y, s * 0.55);
      case 'forest': return xtree(x + j(), y + j(), s * 0.9) + xtree(x + s * 0.6, y + s * 0.5, s * 0.75);
      case 'grain': case 'fields': return '<path class="x-row" d="M' + f1(x - s) + ' ' + f1(y - s * 0.3) + 'h' + f1(s * 1.8) + 'M' + f1(x - s) + ' ' + f1(y + s * 0.2) + 'h' + f1(s * 1.8) + '"/>';
      case 'ranch': return r() < 0.35 ? cow(x + j(), y + j(), s * 0.6) : '<path class="x-grass" d="M' + f1(x) + ' ' + f1(y) + 'l' + f1(-s * 0.25) + ' ' + f1(-s * 0.5) + 'M' + f1(x) + ' ' + f1(y) + 'l' + f1(s * 0.25) + ' ' + f1(-s * 0.5) + '"/>';
    }
    return '';
  }
  function house(x, y, s, cls, j){ var dx = j(), dy = j(); return '<rect class="x-h ' + cls + '" x="' + f1(x - s / 2 + dx) + '" y="' + f1(y - s / 2 + dy) + '" width="' + f1(s) + '" height="' + f1(s * 0.8) + '"/><path class="x-roof" d="M' + f1(x - s / 2 + dx) + ' ' + f1(y - s / 2 + dy) + 'L' + f1(x + s / 2 + dx) + ' ' + f1(y + s * 0.3 + dy) + '"/>'; }
  function xtree(x, y, s){ return '<circle class="x-tree" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(s * 0.55) + '"/>'; }
  function cow(x, y, s){ return '<ellipse class="x-cow" cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(s * 0.9) + '" ry="' + f1(s * 0.5) + '"/><circle class="x-cowh" cx="' + f1(x + s * 0.85) + '" cy="' + f1(y - s * 0.2) + '" r="' + f1(s * 0.3) + '"/>'; }

  /* Read the map: an invented city (or plain) drawn by the model, turned and resized for each problem; A marks one
     zone. The student names what the model expects there. */
  /* Zones too small to tell apart by texture alone are not asked (the African city's three small centers). */
  var READ_SKIP = { african: ['Colonial CBD', 'Traditional CBD', 'Market zone'] };
  var READ_Q = { 'von-thunen': 'This invented farming region around one market town is drawn as the von Thünen model expects. What does the model expect at A?' };
  function readStep(r, ctx){
    var id = ctx.id, rot = SZ[id].wedges || SZ[id].patches ? r.pick([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]) : 0, widths = null;
    if(SZ[id].rings && !SZ[id].core && !SZ[id].wedges && !SZ[id].patches){ var base = SZ[id].rings.map(function(z){ return z[0]; }).concat([1]); widths = base.map(function(v, i){ return i === 0 || i === base.length - 1 ? v : r2(v + (r() - 0.5) * 0.06); }); }
    var p = { rot: rot, widths: widths }, Z = zones(id, p).filter(function(z){ return z.name && z.name !== 'CBD' && z.name !== 'Market town' && !(READ_SKIP[id] && READ_SKIP[id].indexOf(z.name) >= 0); });
    var names = []; Z.forEach(function(z){ if(names.indexOf(z.name) < 0) names.push(z.name); });
    var want, pt = null, tries = 0;
    for(var wi = 0; wi < 6 && !pt; wi++){ want = r.pick(names); pt = spotFor(want); }
    if(!pt) throw new Error('model-studio: no clear spot in ' + id);
    function spotFor(want){ var pt = null, tries = 0;
    // a spot well inside the zone: the same zone a little way off in every direction (patches: near their middle)
    var zw = Z.filter(function(z){ return z.name === want; }), zp = zw[Math.floor(r() * zw.length)];
    if(zp.kind === 'patch') pt = [r2(zp.x + (r() - 0.5) * zp.r * 0.5), r2(zp.y + (r() - 0.5) * zp.r * 0.5)];
    while(!pt && tries++ < 600){ var a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 0.93, x = r2(d * Math.cos(a)), y = r2(d * Math.sin(a)), z = zoneAt(id, p, x, y); if(z && z.name === want){
        var ok = [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].every(function(q){ var w = zoneAt(id, p, x + q[0], y + q[1]); return w && w.name === want; }); if(ok) pt = [x, y]; } }
    if(pt && (!zoneAt(id, p, pt[0], pt[1]) || zoneAt(id, p, pt[0], pt[1]).name !== want)) pt = null;
    return pt; }
    var others = M.shuffle(r, names.filter(function(n){ return n !== want; })).slice(0, 3);
    var why = function(n){ return WHY_ZONE[id] && WHY_ZONE[id][n] || n + ' is elsewhere on this drawing.'; };
    var step = choiceFrom({ t: want, why: why(want) }, others.map(function(n){ return { t: n, why: 'Not at A. ' + why(n) }; }), { key: 'apply', fig: 'read', practice: '2.B', level: 'apply',
      label: '<b>Read the map.</b> ' + (READ_Q[id] || 'This invented city is drawn as the ' + ctx.name.replace(/ model$/, '') + ' model expects, turned to fit its site. What does the model expect at A?') });
    return { fig: { kind: 'scene', id: id, rot: rot, widths: widths, seed: 3 + Math.floor(r() * 9), mark: [r2(pt[0]), r2(pt[1])] }, steps: [step], say: want + ' at A' };
  }
  function r2(v){ return Math.round(v * 100) / 100; }
  // why each zone sits where it does (said when it is the answer, or when it is picked by mistake)
  var WHY_ZONE = {
    'von-thunen': { 'Market gardening and dairying': 'Vegetables and milk spoil fast and are heavy to cart, so they are grown in the ring next to the market.', 'Forest (wood and fuel)': 'Wood is heavy and needed in town every day, so in von Thünen’s day the forest ring came second.', 'Grain and field crops': 'Grain keeps well and is lighter for its value than wood, so it grows in the third ring.', 'Livestock ranching': 'Animals walk to market, so grazing takes the cheap, far land in the outer ring.' },
    burgess: { 'Zone in transition (factories)': 'The ring next to the CBD mixes factories and old crowded housing, where newcomers arrive first.', 'Working-class homes': 'The second ring holds small homes of workers who walk to the factories nearby.', 'Middle-class homes': 'The third ring has larger homes of people who can pay to travel farther.', 'Commuter zone': 'The outer ring is suburbs and towns of people who commute in by rail or car.' },
    hoyt: { 'Industry and warehouses': 'Industry follows the rail line out from the center in its own wedge.', 'Low-income housing': 'Low-income homes lie in the wedges beside the industrial wedge, near the jobs and the noise.', 'Middle-income housing': 'Middle-income homes lie between the low-income and high-income wedges.', 'High-income housing': 'High-income homes grow outward in the wedge farthest from industry, along a boulevard toward the lake.' },
    'latin-american': { 'Spine and elite housing': 'A wide avenue runs out from the CBD with offices, shops and the homes of the wealthy along it.', 'Disamenity sector': 'The poorest wedge, often along a river or rail line, with the worst housing and few services.', 'Zone of maturity': 'The ring next to the center holds older, solid homes with services.', 'Zone of in situ accretion': 'The middle ring is a mix of homes still being built and improved.', 'Squatter settlements': 'The outer ring holds informal settlements on the city’s edge, with the fewest services.' },
    african: { 'Colonial CBD': 'The colonial CBD has a grid of streets and offices, left from colonial rule.', 'Traditional CBD': 'The traditional CBD has winding streets and older shops, beside the colonial one.', 'Market zone': 'A market zone of stalls and open-air trading lies near the centers.', 'Ethnic and mixed neighborhoods': 'A ring of neighborhoods, many settled by one ethnic group, surrounds the centers.', 'Mining and manufacturing': 'Mines and factories lie in a wedge along the rail line.', 'Informal satellite townships': 'Informal townships lie beyond the city’s edge.' },
    'southeast-asian': { 'Old colonial port zone': 'The model is focused on the old colonial port at the waterfront.', 'Western and immigrant commerce': 'Western and immigrant commercial streets lie just inland of the port.', 'Squatter settlements': 'Squatter settlements are scattered at the city’s edge.', 'Market gardening': 'A band of market gardens lies just beyond the city.' },
    'multiple-nuclei': { 'Central business district': 'The old center where the main roads meet.', 'Wholesale and light manufacturing': 'Beside the CBD, along the rail line, where goods move in and out.', 'Heavy industry': 'Heavy industry sits by the river port and rail, away from the wealthy suburb.', 'Outlying business district': 'A second center of shops and offices away from the CBD.', 'Residential suburb': 'A suburb of homes on the quiet side, away from industry.', 'Industrial suburb': 'An industrial suburb out along the rail line, beyond the city.' }
  };

  /* Where it fails: a real case (or an invented one, labeled so) against the model's assumptions. Each case breaks
     exactly one of the four (the validator checks the data shape; the authored list is in needs-author hug-lean2-v2). */
  function failsStep(r, ctx, avoid){
    var F = ctx.fails, txt = String(avoid || ''), ok = F.cases.filter(function(k){ return !(k.clash || []).some(function(w){ return txt.indexOf(w) >= 0; }); }), c = r.pick(ok.length ? ok : F.cases), opts = F.assume.map(function(a, i){ return { t: a, why: i === c.breaks ? c.why : F.wrong && F.wrong[i] ? F.wrong[i] : 'The case does not break this assumption.' }; });
    var right = opts[c.breaks], wrong = opts.filter(function(o, i){ return i !== c.breaks; });
    var st = choiceFrom(right, wrong.map(function(w){ return { t: w.t, why: 'Not this one. ' + w.why }; }), { key: 'limits', fig: 'build', practice: '1.E', level: 'analyze',
      label: '<b>Where it fails.</b> ' + c.text + ' Which assumption of the ' + ctx.name.replace(/^Wallerstein’s |^Rostow’s |^Ravenstein’s /, '') + ' does this case break?' });
    st.caseId = c.id;
    return st;
  }

  /* A problem for ApHugTools.drill. */
  function generate(r, ctx, type){
    var model = buildModel(r, ctx);
    var build = { kind: 'model', key: 'build', fig: 'build', practice: '1.A', level: 'apply', model: model,
      label: '<b>Build it.</b> ' + esc(ctx.name) + ': put each piece in its place.' + (model.pieces.length > model.slots.length ? ' Some pieces do not belong.' : '') };
    // the drawn models alternate the old authored case with reading a freshly drawn map; models with real cases
    // alternate the old limit question with "where it fails"
    var u = r(), GENS = { diffusion: 'diffusionGen', boundaries: 'boundaryGen', galactic: 'galacticGen' };
    var ap = ctx.apply.kind === 'choice' && SZ[ctx.id] && u < 0.6 ? readStep(r, ctx) : ctx.id === 'rostow' && u < 0.65 ? APPLY.rostowData(r, ctx) : GENS[ctx.id] && u < 0.7 ? APPLY[GENS[ctx.id]](r, ctx) : APPLY[ctx.apply.kind](r, ctx, model);
    var lim = ctx.fails && r() < 0.65 ? failsStep(r, ctx, ap.steps.map(function(x){ return plain(x.label); }).join(' ')) : limitsStep(r, ctx);
    var steps = [build].concat(ap.steps, [lim]);
    var keyText = model.slots.map(function(s, i){ return Mdl().slotName(model, i) + ': ' + plain(Mdl().pieceText(model, model.key[s.id])); }).join('; ');
    var lt = lim.options[lim.correct];
    return {
      ctx: ctx.id, topic: ctx.topic, type: (ctx.types || [ctx.id])[0], title: ctx.name, apply: ap,
      text: '<p><b>' + esc(ctx.name) + '.</b> Build the model, apply it to a case, then find one of its limits.</p>',
      steps: steps,
      figs: { build: { kind: 'model', figure: ctx.figure || null }, apply: ap.fig, read: ap.fig },
      solution: ['<b>The model.</b> ' + esc(keyText) + '.', '<b>The case.</b> ' + esc(ap.say.charAt(0).toUpperCase() + ap.say.slice(1)) + '.', '<b>A limit.</b> ' + esc(lt) + '.']
    };
  }

  var TYPES = ['dtm', 'epidemiological', 'malthus', 'ravenstein', 'diffusion', 'boundaries', 'von-thunen', 'bid-rent', 'rank-size', 'gravity', 'central-place', 'burgess', 'hoyt', 'multiple-nuclei', 'galactic', 'latin-american', 'southeast-asian', 'african', 'least-cost', 'rostow', 'world-system'];
  M.register('modelStudio', { SZ: SZ, READ_SKIP: READ_SKIP, CA_NB: CA_NB, CA_NAME: CA_NAME, SCENE_IDS: SCENE_IDS, zones: zones, zoneAt: zoneAt, sceneSvg: sceneSvg, texture: texture, arcPath: arcPath, readStep: readStep, failsStep: failsStep, WHY_ZONE: WHY_ZONE, balanced: balanced, TYPES: TYPES, generate: generate, buildModel: buildModel, figure: figure, figureIds: Object.keys(FIGS), overlaps: overlaps, APPLY: APPLY, GEN: GEN, limitsStep: limitsStep, W: W, H: H });
})(typeof window !== 'undefined' ? window : globalThis);
