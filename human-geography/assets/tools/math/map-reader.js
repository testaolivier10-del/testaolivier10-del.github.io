/* Map reader model: ApHugMath.mapReader (docs/aphug-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T3, docs/aphug-briefs/t3.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/aphug-tool-checks/map-reader.mjs) and the
   test (scripts/test/aphug-tool-map-reader.test.mjs) run exactly this code.

   Every map is an ApHugMap spec on a committed base map (the world, a world
   region or the invented Country A), checked with ApHugMap.check (labels
   legible and apart at 360 px). Every thematic value is INVENTED for practice
   and labeled so (accuracy-risks.md: invented data on real outlines is fine
   when labeled); a pattern changes with every problem code, so no drill
   teaches a false fact about a real place. Disputed places get no value and
   are never marked or named in a key.

   Bases are loaded by the page (fetch) or the validator (fs) and handed in
   with setBases({ id: base }) before generate() runs.

     KINDS                   the six map types (reference, choropleth, dot,
                             symbol, isoline, cartogram) with what each shows
                             best and what it cannot show
     setBases(o), base(id)
     polys(feature), area(feature), inside(feature, [x, y])   geometry on the M/L/Z paths
     dataset(baseId, seed)   one invented data set for a base: per feature a
                             rate class, a count and a value (Explore)
     exploreSpec(baseId, render, o) -> { spec, key, table, cartogram? }
     cartogram(values)       a block cartogram of Country A: squares with area
                             proportional to each province's value, kept apart
     generate(rng, context, type) -> { ctx, topic, type, text, steps, solution, figure, given }
       type 'kind' | 'legend' | 'pattern' | 'breaks' | 'limits' | 'isoline' */
(function(G){
  'use strict';
  var M = G.ApHugMath;
  if(!M) return;
  function MAP(){ return G.ApHugMap; }
  function calc(fn, args){ return M.Calc().evaluate({ fn: fn, args: args }); }
  function pick(r, a){ return a[Math.floor(r() * a.length)]; }
  function nf(x, d){
    var s = M.fixed(x, d == null ? 0 : d);
    if(s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* ------------------------------------------------------------ bases */
  // A data title mid-sentence: lower case, but keep month and other proper words (July).
  function lcT(t){ return t.charAt(0).toLowerCase() + t.slice(1); }
  function art(w){ return /^[aeiou]/i.test(w) ? 'an' : 'a'; }
  var BASES = {};
  function setBases(o){ for(var k in o) if(o[k] && o[k].features) BASES[k] = o[k]; prep(); }
  function base(id){ var b = BASES[id]; if(!b) throw new Error('map-reader: base "' + id + '" is not loaded'); return b; }
  var GEOM = {};
  function prep(){
    Object.keys(BASES).forEach(function(id){
      if(GEOM[id]) return;
      var b = BASES[id], g = {};
      b.features.forEach(function(f){ var P = parse(f.d); g[f.id] = { polys: P, area: P.reduce(function(s, p){ return s + Math.abs(ringArea(p)); }, 0), box: bbox(P) }; });
      GEOM[id] = g;
    });
  }
  function parse(d){
    return String(d).split('M').filter(function(s){ return s.trim(); }).map(function(ring){
      return ring.replace(/Z/g, '').split('L').map(function(s){ var t = s.trim().split(/[\s,]+/).map(Number); return [t[0], t[1]]; }).filter(function(p){ return isFinite(p[0]) && isFinite(p[1]); });
    }).filter(function(p){ return p.length > 2; });
  }
  function ringArea(p){ var a = 0; for(var i = 0; i < p.length; i++){ var q = p[i], s = p[(i + 1) % p.length]; a += q[0] * s[1] - s[0] * q[1]; } return a / 2; }
  function bbox(P){ var b = [Infinity, Infinity, -Infinity, -Infinity]; P.forEach(function(p){ p.forEach(function(q){ b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); }); return b; }
  function inRing(p, x, y){ var c = false; for(var i = 0, j = p.length - 1; i < p.length; j = i++){ var a = p[i], b = p[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function geom(bid, fid){ prep(); return GEOM[bid][fid]; }
  function inside(bid, fid, pt){ var g = geom(bid, fid); if(pt[0] < g.box[0] || pt[0] > g.box[2] || pt[1] < g.box[1] || pt[1] > g.box[3]) return false; var n = 0; g.polys.forEach(function(p){ if(inRing(p, pt[0], pt[1])) n++; }); return n % 2 === 1; }
  /* Features that can carry a value: on the base itself (not grey context),
     not disputed. Markable: also big enough to hold a letter. */
  function valued(bid){ return base(bid).features.filter(function(f){ return !f.context && !f.disputed && !f.line && !f.station && !/^station-/.test(f.id); }); }
  function minArea(bid){ var b = base(bid); return b.invented ? 1000 : b.width >= 900 ? 180 : 900; }
  function markable(bid){ var m = minArea(bid); return valued(bid).filter(function(f){ return geom(bid, f.id).area >= m && f.c; }); }
  function nameOf(bid, fid){ var f = MAP().feature(base(bid), fid); return f ? f.name : fid; }
  function placeName(bid){ var b = base(bid); return b.invented ? 'Country A' : b.id === 'world' ? 'the world' : b.title; }

  /* ------------------------------------------------------- map types */
  var KINDS = {
    reference: { name: 'Reference map', short: 'Reference', best: 'where places are: borders, cities, rivers and roads', cannot: 'how much of anything there is in each place (a reference map carries no data values)',
      look: 'Places drawn and highlighted with no data scale' },
    choropleth: { name: 'Choropleth map', short: 'Choropleth', best: 'a rate or share (per person, per km², a percent) for whole areas, shaded from light to dark', cannot: 'differences inside each area: one shade covers the whole unit',
      look: 'Whole areas shaded light to dark by class' },
    dot: { name: 'Dot density map', short: 'Dot density', best: 'where many of something are found and how they cluster, as counts', cannot: 'a rate per person: dots count things, they do not divide by population',
      look: 'Many small dots, each one a set number' },
    symbol: { name: 'Graduated symbol map', short: 'Graduated symbol', best: 'how much there is at each place (a total), with the symbol sized by the amount', cannot: 'how the amount is spread out inside each place; big symbols can also hide small ones nearby',
      look: 'Circles sized by amount' },
    isoline: { name: 'Isoline map', short: 'Isoline', best: 'a value that changes smoothly across space (temperature, elevation, travel time), with lines joining places of equal value', cannot: 'the exact value between two lines, only the range it falls in',
      look: 'Lines joining places of equal value' },
    cartogram: { name: 'Cartogram', short: 'Cartogram', best: 'which places have the most of something, by redrawing each place with its size set by the data', cannot: 'true shape, area or distance: places are resized and moved',
      look: 'Places resized by the data, shapes distorted' }
  };
  var KIND_ORDER = ['reference', 'choropleth', 'dot', 'symbol', 'isoline', 'cartogram'];

  /* --------------------------------------------- invented variables */
  var RATE_VARS = [
    { title: 'Homes with rooftop solar panels (% of homes)', classes: ['Under 10%', '10% to 19%', '20% to 29%', '30% or more'] },
    { title: 'Bike-share trips per 1,000 people a year', classes: ['Under 50', '50 to 99', '100 to 199', '200 or more'] },
    { title: 'Public libraries per 100,000 people', classes: ['Under 2', '2 to 3.9', '4 to 5.9', '6 or more'] },
    { title: 'Adults who speak two or more languages (%)', classes: ['Under 25%', '25% to 49%', '50% to 74%', '75% or more'] },
    { title: 'Average trip to work (minutes)', classes: ['Under 20', '20 to 29', '30 to 39', '40 or more'] }
  ];
  var COUNT_VARS = [
    { title: 'Where people who work in fishing live', each: '1 dot = 20,000 workers', unit: 'thousand workers' },
    { title: 'Visitors to national parks', each: '1 dot = 50,000 visitors a year', unit: 'thousand visitors a year' },
    { title: 'Small farms', each: '1 dot = 10,000 farms', unit: 'thousand farms' }
  ];
  var ISO_VARS = [
    { title: 'Days of frost a year', unit: 'days of frost a year' },
    { title: 'Yearly rainfall', unit: 'mm of rain a year' },
    { title: 'Average July temperature', unit: '°C' }
  ];
  var NO_DATA = 'No value in this practice set';

  /* ---------------------------------------------- directions on a map */
  var DIRS = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
  var OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
  function along(f, dir){ var v = DIRS[dir]; return f.c[0] * v[0] + f.c[1] * v[1]; }
  /* Class indices 0..n-1 by rank of a score (equal counts): low to high. */
  function quantile(list, score, n){
    var s = list.slice().sort(function(a, b){ return score(a) - score(b); }), out = {};
    s.forEach(function(f, i){ out[f.id] = Math.min(n - 1, Math.floor(i * n / s.length)); });
    return out;
  }
  /* A trend toward one direction plus noise, so the top class sits on one side. */
  function medianAlong(bid, dir){ var s = valued(bid).map(function(f){ return along(f, dir); }).sort(function(a, b){ return a - b; }); return s[Math.floor(s.length / 2)]; }
  function trendClasses(r, bid, dir, n, noise){
    var L = valued(bid), lo = Infinity, hi = -Infinity;
    L.forEach(function(f){ var a = along(f, dir); lo = Math.min(lo, a); hi = Math.max(hi, a); });
    var sc = {}; L.forEach(function(f){ sc[f.id] = (along(f, dir) - lo) / (hi - lo || 1) + (r() - 0.5) * (noise == null ? 0.35 : noise); });
    return quantile(L, function(f){ return sc[f.id]; }, n);
  }

  /* ---------------------------------------------- marks, kept apart */
  function legibleMarks(bid, list, max){
    var B = base(bid), marks = [];
    for(var i = 0; i < list.length && marks.length < max; i++){
      var m = marks.concat([{ at: list[i], text: LETTERS[marks.length] }]);
      if(!MAP().check({ base: bid, render: 'reference', label: 'Checking the marks for overlap', marks: m }, B).length) marks = m;
    }
    return marks;
  }
  function keyOf(bid, marks){ return marks.map(function(m){ return { mark: m.text, at: m.at, name: typeof m.at === 'string' ? nameOf(bid, m.at) : '' }; }); }

  /* ---------------------------------------------- invented counts and dots */
  function countValues(r, bid, dir){
    var L = valued(bid), out = {};
    L.forEach(function(f){ var g = geom(bid, f.id), k = dir ? 0.4 + 1.4 * Math.max(0, Math.min(1, 0.5 + 0.5 * (along(f, dir) - mid(bid, dir)) / span(bid, dir))) : 1; out[f.id] = Math.max(1, Math.round(Math.sqrt(g.area) * k * (0.5 + r()))); });
    return out;
  }
  function mid(bid, dir){ var L = valued(bid).map(function(f){ return along(f, dir); }); return (Math.max.apply(null, L) + Math.min.apply(null, L)) / 2; }
  function span(bid, dir){ var L = valued(bid).map(function(f){ return along(f, dir); }); return (Math.max.apply(null, L) - Math.min.apply(null, L)) / 2 || 1; }
  /* Points inside a feature: [lon, lat] on a projected base, [x, y] on Country A. */
  function samplePoints(r, bid, fid, n){
    var B = base(bid), g = geom(bid, fid), out = [], tries = 0, proj = B.projection && B.projection.name === 'equal-earth';
    var bx = B.box || [-180, -60, 180, 85];
    while(out.length < n && tries++ < n * 400){
      var pt, xy;
      if(proj){ var lon = bx[0] + r() * (bx[2] - bx[0]), lat = bx[1] + r() * (bx[3] - bx[1]); pt = [M.round(lon, 2), M.round(lat, 2)]; xy = MAP().project(B, pt); }
      else { xy = [M.round(g.box[0] + r() * (g.box[2] - g.box[0]), 1), M.round(g.box[1] + r() * (g.box[3] - g.box[1]), 1)]; pt = xy; }
      if(xy[0] < g.box[0] || xy[0] > g.box[2] || xy[1] < g.box[1] || xy[1] > g.box[3]) continue;
      if(inside(bid, fid, xy)) out.push(pt);
    }
    return out;
  }
  function dotsFor(r, bid, counts, per){
    var pts = [];
    Object.keys(counts).forEach(function(id){ var n = Math.round(counts[id] / per); if(n > 0) pts = pts.concat(samplePoints(r, bid, id, n)); });
    return pts;
  }

  /* ------------------------------------------------ Country A isolines */
  /* Lines of equal value run north to south across Country A, bunched toward
     one side: x positions from the west, each line gently waved. */
  /* Each line keeps only its longest run of points inside Country A, so no
     line runs off the land. */
  function inCountryA(pt){ return base('country-a').features.some(function(f){ return inside('country-a', f.id, pt); }); }
  function isoLines(r, values, xs){
    var ph = r() * 6, amp = 10 + r() * 10;
    return values.map(function(v, i){
      var run = [], best = [];
      for(var y = 30; y <= 370; y += 10){
        var x = xs[i] + amp * Math.sin(y / 70 + ph + i * 0.4), pt = [M.round(x, 1), y];
        if(inCountryA([pt[0], pt[1] - 2]) && inCountryA([pt[0], pt[1] + 2])) run.push(pt); else { if(run.length > best.length) best = run; run = []; }
      }
      if(run.length > best.length) best = run;
      return { value: v, points: best };
    });
  }
  /* Lines of equal travel time around the capital (Explore): a closed loop for each hour, its radius per hour set by
     how good the roads are in that direction (best toward the eastern plains, worst toward the western uplands). The
     star sits 12 units east and 6 north of the Capital Region's center, where the page draws it. Each line's label
     sits on the land, at a different bearing from the others. */
  var CAP_STAR = [357.3, 194.5];
  function roadSpeed(a){ return 44 + 12 * Math.cos(a) + 4 * Math.sin(a); }
  function travelRings(){
    var c = CAP_STAR, lines = [], used = [];
    [1, 2, 3, 4, 5].forEach(function(h, i){
      var pts = [];
      for(var d = 0; d <= 360; d += 6){ var a = d * Math.PI / 180, rr = h * (roadSpeed(a) + 1.5 * Math.sin(3 * a + h)); pts.push([M.round(c[0] + rr * Math.cos(a), 1), M.round(c[1] + rr * Math.sin(a), 1)]); }
      pts[pts.length - 1] = pts[0].slice();
      var at = null;
      for(var t = 0; t < 60 && at == null; t++){ var dd = (160 + 6 * t) % 360, k = Math.round(dd / 6), q = pts[k]; if(inCountryA([q[0], q[1] - 6]) && inCountryA([q[0], q[1] + 6]) && inCountryA([q[0] - 10, q[1]]) && inCountryA([q[0] + 10, q[1]]) && used.every(function(u){ return Math.hypot(u[0] - q[0], u[1] - q[1]) > 70; })){ at = k / (pts.length - 1); used.push(q); } }
      lines.push({ value: h, points: pts, labelAt: at == null ? 0.5 : M.round(at, 3) });
    });
    return { lines: lines, center: c };
  }
  /* The value range at x on a line set (lines west to east): between which two lines. */
  function lineIndexAt(xs, x){ for(var i = 0; i < xs.length; i++) if(x < xs[i]) return i; return xs.length; }

  /* ------------------------------------------------------- cartogram */
  /* A block cartogram of Country A: one square per province, area
     proportional to its value, centered near the province's own center and
     pushed apart until no two touch. Coordinates in the base's 600 x 400 box. */
  function cartogram(values){
    var B = base('country-a'), ids = B.features.map(function(f){ return f.id; }), mx = 0;
    ids.forEach(function(id){ mx = Math.max(mx, values[id]); });
    var sq = ids.map(function(id){ var f = MAP().feature(B, id); return { id: id, name: f.name, x: f.c[0], y: f.c[1], s: 170 * Math.sqrt(values[id] / mx), value: values[id] }; });
    for(var it = 0; it < 400; it++){
      var moved = false;
      for(var i = 0; i < sq.length; i++) for(var j = i + 1; j < sq.length; j++){
        var a = sq[i], b = sq[j], need = (a.s + b.s) / 2 + 6, dx = b.x - a.x, dy = b.y - a.y;
        var ox = need - Math.abs(dx), oy = need - Math.abs(dy);
        if(ox > 0 && oy > 0){
          moved = true;
          if(ox < oy){ var sx = (dx >= 0 ? 1 : -1) * ox / 2; a.x -= sx; b.x += sx; }
          else { var sy = (dy >= 0 ? 1 : -1) * oy / 2; a.y -= sy; b.y += sy; }
        }
      }
      if(!moved) break;
    }
    // Fit back into the box.
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    sq.forEach(function(q){ x0 = Math.min(x0, q.x - q.s / 2); y0 = Math.min(y0, q.y - q.s / 2); x1 = Math.max(x1, q.x + q.s / 2); y1 = Math.max(y1, q.y + q.s / 2); });
    var k = Math.min(1, 560 / (x1 - x0), 370 / (y1 - y0));
    sq.forEach(function(q){ q.x = M.round(20 + (q.x - x0) * k + (560 - (x1 - x0) * k) / 2, 1); q.y = M.round(15 + (q.y - y0) * k + (370 - (y1 - y0) * k) / 2, 1); q.s = M.round(q.s * k, 1); });
    return { kind: 'cartogram', width: 600, height: 400, squares: sq };
  }

  function niceStep(v){ var p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  /* -------------------------------------------------- Explore data */
  /* One invented data set per base (fixed seed): people and land area, so
     the same numbers can be drawn as a choropleth (density, a rate), dots
     and graduated symbols (counts) and, on Country A, a cartogram. */
  function dataset(bid, seed){
    var r = M.rng(seed || 2027), B = base(bid), L = valued(bid), dir = pick(r, ['north', 'south', 'east', 'west']), out = { dir: dir, people: {}, land: {}, density: {} };
    L.forEach(function(f){
      var g = geom(bid, f.id), lean = 0.5 + 0.5 * (along(f, dir) - mid(bid, dir)) / span(bid, dir);
      var land = B.invented ? Math.round(g.area * 0.6 / 100) * 100 : Math.max(1, Math.round(g.area));
      var dens = M.round((B.invented ? 20 : 8) * (0.4 + 2.2 * lean) * (0.7 + 0.6 * r()), 1);
      out.land[f.id] = land; out.density[f.id] = dens; out.people[f.id] = Math.round(land * dens / (B.invented ? 1 : 1));
    });
    return out;
  }
  var DENS_CLASSES = { a: ['Under 15', '15 to 29', '30 to 44', '45 or more'], real: ['Under 6', '6 to 11', '12 to 17', '18 or more'] };
  function densityClass(v, inv){ var b = inv ? [15, 30, 45] : [6, 12, 18]; return v < b[0] ? 0 : v < b[1] ? 1 : v < b[2] ? 2 : 3; }
  /* exploreSpec(baseId, render, o): o.breaks 'even' | 'lumped' | 'totals' (choropleth), o.marks (feature ids to letter). */
  function exploreSpec(bid, render, o){
    o = o || {};
    var B = base(bid), D = dataset(bid, o.seed), inv = !!B.invented, L = valued(bid), r = M.rng(4049), unitW = inv ? 'people per km²' : 'people per unit of land';
    var spec = { base: bid, render: render, invented: true, label: '' }, table = [], extra = {};
    L.forEach(function(f){ table.push({ id: f.id, name: f.name, people: D.people[f.id], land: D.land[f.id], density: D.density[f.id] }); });
    if(render === 'choropleth'){
      var br = o.breaks || 'even', vals = {};
      if(br === 'totals'){
        var tq = quantile(L, function(f){ return D.people[f.id]; }, 4);
        spec.classes = inv ? ['Under 250,000', '250,000 to 399,999', '400,000 to 549,999', '550,000 or more'] : ['Fewest', 'Fewer', 'More', 'Most'];
        if(inv){ L.forEach(function(f){ var v = D.people[f.id]; vals[f.id] = v < 250000 ? 0 : v < 400000 ? 1 : v < 550000 ? 2 : 3; }); } else vals = tq;
        spec.legendTitle = 'Total people (invented)';
      } else if(br === 'lumped'){
        var bb = inv ? [8, 60] : [3, 25];
        spec.classes = inv ? ['Under 8', '8 to 59', '60 or more'] : ['Under 3', '3 to 24', '25 or more'];
        L.forEach(function(f){ var v = D.density[f.id]; vals[f.id] = v < bb[0] ? 0 : v < bb[1] ? 1 : 2; });
        spec.legendTitle = 'People per km² (invented), uneven classes';
      } else {
        spec.classes = DENS_CLASSES[inv ? 'a' : 'real'];
        L.forEach(function(f){ vals[f.id] = densityClass(D.density[f.id], inv); });
        spec.legendTitle = inv ? 'People per km² (invented)' : 'People per 1,000 km² (invented)';
      }
      spec.values = vals; spec.noData = NO_DATA;
      spec.label = 'Choropleth map of ' + placeName(bid) + ': ' + spec.legendTitle.toLowerCase() + ', highest toward the ' + D.dir;
    } else if(render === 'dot'){
      var per = inv ? 20000 : niceStep(Object.keys(D.people).reduce(function(s, k){ return s + D.people[k]; }, 0) / 320);
      spec.dots = { each: inv ? '1 dot = 20,000 people' : '1 dot = ' + (per >= 1000 ? nf(per / 1000) + ' million' : nf(per) + ' thousand') + ' people', points: dotsFor(r, bid, D.people, per) };
      spec.legendTitle = 'Where people live (invented)';
      spec.label = 'Dot density map of ' + placeName(bid) + ': where people live, with dots clustered toward the ' + D.dir;
    } else if(render === 'symbol'){
      var big = markable(bid).sort(function(a, b){ return D.people[b.id] - D.people[a.id]; }).slice(0, inv ? 8 : 9);
      spec.symbols = { unit: inv ? 'thousand people' : 'million people', items: big.map(function(f){ return { at: f.id, value: inv ? Math.round(D.people[f.id] / 1000) : Math.max(1, Math.round(D.people[f.id] / 1000)) }; }) };
      spec.legendTitle = 'Total people (invented)';
      spec.label = 'Graduated symbol map of ' + placeName(bid) + ': circles sized by the number of people in each place';
    } else if(render === 'isoline'){
      // Travel time to the capital (review 2026-12-23, M4): closed lines around the capital star, 0 at the star and
      // rising outward; closer together toward the west and north, where the roads are poorer.
      var ring = travelRings();
      spec.isolines = { unit: 'hours of travel to the capital', lines: ring.lines };
      spec.legendTitle = 'Travel time by road (invented)';
      spec.label = 'Isoline map of Country A: closed lines of equal travel time around the capital, closer together in the west where roads are poor';
      extra.center = ring.center;
    } else if(render === 'reference'){
      spec.focus = (o.focus || []).slice(); spec.legendTitle = 'Highlighted places'; delete spec.invented;
      spec.label = 'Reference map of ' + placeName(bid) + ' with its borders' + (spec.focus.length ? ' and ' + spec.focus.length + ' places highlighted' : '');
    }
    if(o.marks) spec.marks = o.marks.map(function(id, i){ return { at: id, text: LETTERS[i] }; });
    var res = { spec: spec, table: table, data: D };
    if(render === 'cartogram') res.cartogram = cartogram(D.people);
    for(var k in extra) res[k] = extra[k];
    return res;
  }

  /* ------------------------------------------------------------ drills */
  var SK = { kind: '4.A', best: '1.A', klass: '3.A', top: '3.A', area: '3.E', pattern: '3.B', slip: '3.F', which: '3.A', why: '3.F', fix: '3.F', cannot: '3.F', fill: '3.F', range: '3.A', fast: '3.C', dense: '3.A' };
  function step(key, label, o){ var s = { key: key, label: label, practice: SK[key] || '3.B' }; for(var k in o) s[k] = o[k]; return s; }
  function choice(key, label, opts, extra){ var s = step(key, label, { kind: 'choice', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 }); for(var k in extra || {}) s[k] = extra[k]; return s; }
  var TYPES = [
    { value: 'kind', label: 'Name the map type' },
    { value: 'legend', label: 'Read the legend' },
    { value: 'pattern', label: 'Name the pattern and the place' },
    { value: 'breaks', label: 'Spot a misleading map' },
    { value: 'limits', label: 'What the map cannot show' },
    { value: 'isoline', label: 'Read an isoline map' },
    { value: 'projection', label: 'Projections and what they distort' },
    { value: 'scale', label: 'Data at the right scale' }
  ];
  function mapFig(spec, key, o){ var f = { kind: 'map', spec: spec, key: key || [] }; for(var k in o || {}) f[k] = o[k]; return f; }
  function keyLine(key){ return key.length ? '<p class="hug-mr-keyline">' + key.map(function(k){ return '<b>' + k.mark + '</b> ' + k.name; }).join(' · ') + '</p>' : ''; }

  /* A random thematic or reference map of the given render (for 'kind' and 'limits'). */
  function anyMap(r, bid, render){
    var dir = pick(r, ['north', 'south', 'east', 'west']), L = valued(bid);
    if(render === 'cartogram'){ var D = dataset('country-a', 1 + Math.floor(r() * 9999)); return { fig: { kind: 'cartogram', data: cartogram(D.people), title: 'People in each province of Country A (invented)' }, dir: dir }; }
    var spec = { base: bid, render: render, invented: true };
    if(render === 'choropleth'){
      var V = pick(r, RATE_VARS); spec.classes = V.classes; spec.values = trendClasses(r, bid, dir, 4); spec.legendTitle = V.title + ' (invented)'; spec.noData = NO_DATA;
      spec.label = 'Choropleth map of ' + placeName(bid) + ': ' + lcT(V.title) + ', invented values highest toward the ' + dir;
    } else if(render === 'dot'){
      var CV = pick(r, COUNT_VARS), cnt = countValues(r, bid, dir), tot = Object.keys(cnt).reduce(function(s, k){ return s + cnt[k]; }, 0);
      spec.dots = { each: CV.each, points: dotsFor(r, bid, cnt, tot / 220) }; spec.legendTitle = CV.title + ' (invented)';
      spec.label = 'Dot density map of ' + placeName(bid) + ': ' + lcT(CV.title) + ', dots clustered toward the ' + dir;
    } else if(render === 'symbol'){
      var SV = pick(r, COUNT_VARS), cs = countValues(r, bid, dir), big = markable(bid).sort(function(a, b){ return cs[b.id] - cs[a.id]; });
      var chosen = legibleMarks(bid, big.map(function(f){ return f.id; }), 6).map(function(m){ return m.at; });
      spec.symbols = { unit: SV.unit, items: chosen.map(function(id){ return { at: id, value: cs[id] * 10 }; }) }; spec.legendTitle = SV.title + ' (invented)';
      spec.label = 'Graduated symbol map of ' + placeName(bid) + ': ' + lcT(SV.title) + ', circles sized by amount';
    } else if(render === 'isoline'){
      var IV = pick(r, ISO_VARS), xs = isoXs(r), vals = isoVals(r, IV);
      spec.base = 'country-a'; spec.isolines = { unit: IV.unit, lines: isoLines(r, vals, xs) }; spec.legendTitle = IV.title + ' (invented)';
      spec.label = 'Isoline map of Country A: ' + lcT(IV.title) + ', lines of equal value';
      placeIso(spec);
    } else {
      delete spec.invented;
      spec.focus = markable(bid).slice().sort(function(){ return r() - 0.5; }).slice(0, 3).map(function(f){ return f.id; }); spec.legendTitle = 'Highlighted places';
      spec.label = 'Reference map of ' + placeName(bid) + ' with borders and three places highlighted';
    }
    return { fig: mapFig(spec), dir: dir, L: L };
  }
  function again(msg){ var e = new Error('map-reader: ' + msg); e.retry = true; return e; }
  var LABEL_SETS = [[0.12, 0.88, 0.12, 0.88, 0.12], [0.88, 0.12, 0.88, 0.12, 0.88], [0.1, 0.9, 0.5, 0.1, 0.9], [0.9, 0.1, 0.5, 0.9, 0.1], [0.5, 0.1, 0.9, 0.5, 0.1], [0.3, 0.7, 0.3, 0.7, 0.3], [0.7, 0.3, 0.7, 0.3, 0.7]];
  /* Isoline labels placed where no two labels (or marks) touch at 360 px. */
  function placeIso(spec){
    var L = spec.isolines.lines, B = base('country-a');
    for(var t = 0; t < LABEL_SETS.length; t++){ L.forEach(function(l, i){ l.labelAt = LABEL_SETS[t][i % 5]; }); if(!MAP().check(spec, B).length) return spec; }
    throw again('isoline labels would touch');
  }
  function isoXs(r, flip){ var a = 90 + r() * 30, gaps = [130, 95, 65, 42].map(function(g){ return g * (0.9 + r() * 0.2); }), xs = [a]; gaps.forEach(function(g){ xs.push(xs[xs.length - 1] + g); }); xs = xs.map(function(x){ return M.round(x, 1); });
    // flip: the same lines mirrored, so the bunched lines lie in the west
    return flip ? xs.map(function(x){ return M.round(613 - x, 1); }).reverse() : xs; }
  function isoVals(r, IV){ var rain = /rain/.test(IV.unit), step0 = IV.unit === '°C' ? 2 : rain ? 100 : 10, v0 = IV.unit === '°C' ? 14 + 2 * Math.floor(r() * 4) : rain ? 100 * (4 + Math.floor(r() * 5)) : 10 * (1 + Math.floor(r() * 3)); var up = r() < 0.5; var out = [0, 1, 2, 3, 4].map(function(i){ return v0 + i * step0; }); return up ? out : out.reverse(); }

  var GEN = {};
  /* Which map type, then what it shows best. */
  GEN.kind = function(r, c){
    var render = pick(r, c.renders || KIND_ORDER), bid = render === 'isoline' || render === 'cartogram' ? 'country-a' : pick(r, c.bases), m = anyMap(r, bid, render), K = KINDS[render];
    var text = '<p>Look at the map' + (render === 'cartogram' ? ' (a drawn figure of Country A, invented data for practice)' : '') + '. Read its legend before you answer.</p>';
    var slipWhy = {
      reference: 'A reference map shows where places are and has no data scale. This map has a legend with values.',
      choropleth: 'A choropleth shades whole areas from light to dark by class. Look for that before you choose it.',
      dot: 'A dot density map is made of many small dots, each standing for a set number.',
      symbol: 'A graduated symbol map has circles or other symbols sized by amount.',
      isoline: 'An isoline map has lines that join places with the same value, each line labeled.',
      cartogram: 'A cartogram redraws places so their size shows the data; shapes and areas are distorted.'
    };
    var steps = [
      choice('kind', 'What type of map is this?', KIND_ORDER.map(function(k){ return [KINDS[k].short, k === render ? 'Right. ' + KINDS[k].look + ': ' + art(KINDS[k].name) + ' ' + KINDS[k].name.toLowerCase() + '.' : 'Not this one. ' + slipWhy[k] + ' This map: ' + K.look.toLowerCase() + '.']; }), { fixed: true, correct: KIND_ORDER.indexOf(render) }),
      choice('best', 'What does ' + art(K.name) + ' ' + K.name.toLowerCase() + ' show best?', [[cap(K.best) + '.', 'Right. That is what ' + art(K.name) + ' ' + K.name.toLowerCase() + ' is for.']].concat(KIND_ORDER.filter(function(k){ return k !== render; }).sort(function(){ return r() - 0.5; }).slice(0, 3).map(function(k){ return [cap(KINDS[k].best) + '.', 'That is what a ' + KINDS[k].name.toLowerCase() + ' shows best.']; })))
    ];
    var sol = ['It is a ' + K.name.toLowerCase() + ': ' + K.look.toLowerCase() + '.', 'It shows best ' + K.best + '.', 'It cannot show ' + K.cannot + '.'];
    return { text: text, steps: steps, solution: sol, figure: m.fig, given: { render: render, base: bid } };
  };
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  /* Read a choropleth's legend at marked places, or a graduated symbol map's circles. */
  GEN.legend = function(r, c){
    var bid = pick(r, c.bases), symbol = (c.renders || ['choropleth'])[Math.floor(r() * (c.renders || ['choropleth']).length)] === 'symbol';
    if(symbol){
      var m = anyMap(r, bid, 'symbol'), sp = m.fig.spec, items = sp.symbols.items.slice(0, 4), marks = legibleMarks(bid, items.map(function(i){ return i.at; }), 4);
      if(marks.length < 3) throw again('not enough legible symbols');
      sp.marks = marks; var key = keyOf(bid, marks);
      // The marked values in clear steps: one place 4 times the smallest, the rest between.
      var byId = {}; sp.symbols.items.forEach(function(i){ byId[i.at] = i.value; });
      var unit0 = pick(r, [50, 100, 200]), mult = M.shuffle(r, [4, 1, 2, 1.5].slice(0, marks.length)), top = null;
      marks.forEach(function(mk, i){ byId[mk.at] = unit0 * mult[i]; if(mult[i] === 4) top = mk; });
      sp.symbols.items.forEach(function(i){ if(marks.every(function(mk){ return mk.at !== i.at; })) byId[i.at] = Math.max(unit0, Math.min(unit0 * 3, Math.round(byId[i.at] / 10) * 10)); });
      var opts = marks.map(function(mk){ return [mk.text + ' (' + nameOf(bid, mk.at) + ')', mk === top ? 'Right. Its circle is the largest, so its value is the largest.' : 'Its circle is smaller than ' + top.text + '’s. Compare the circles, not the size of the country.']; });
      var steps = [
        choice('top', 'Which marked place has the largest value?', opts, { fixed: true, correct: marks.indexOf(top) }),
        choice('area', 'On this map a circle’s AREA shows the value. One place has 4 times the value of another. How do their circles compare?', [
          ['Its circle has 4 times the area, so it is about twice as wide.', 'Right. Area grows with the square of the width: twice as wide is 4 times the area.'],
          ['Its circle is 4 times as wide, because the width grows with the value.', 'A circle 4 times as wide has 16 times the area: that would mean 16 times the value.'],
          ['Its circle is the same size, because only the color changes with value.', 'On a graduated symbol map the size, not the color, shows the amount.'],
          ['Its circle is half as wide.', 'A larger value means a larger circle.']
        ])
      ];
      sp.symbols.items = sp.symbols.items.map(function(i){ return { at: i.at, value: byId[i.at] }; });
      return { text: '<p>The graduated symbol map shows invented data for practice. The letters mark four of the places.</p>' + keyLine(key), steps: steps,
        solution: [top.text + ' (' + nameOf(bid, top.at) + ') has the largest circle, so the largest value.', 'Circle area is proportional to the value: 4 times the value is 4 times the area and about 2 times the width.', 'Read the legend’s circles to estimate each value, then compare places by area, not by width.'],
        figure: mapFig(sp, key), given: { mode: 'symbol', base: bid, values: byId, marks: marks.map(function(x){ return x.at; }) } };
    }
    var V = pick(r, RATE_VARS), dir = pick(r, ['north', 'south', 'east', 'west']), cls = trendClasses(r, bid, dir, 4);
    // Four marked places: one in each class where possible, so the top is unique.
    var M4 = markable(bid).slice().sort(function(){ return r() - 0.5; }), cand = [];
    [3, 0, 2, 1].forEach(function(k){ M4.filter(function(f){ return cls[f.id] === k; }).forEach(function(f){ cand.push(f.id); }); });
    var byClass = {}; cand.forEach(function(id){ (byClass[cls[id]] = byClass[cls[id]] || []).push(id); });
    var order = []; for(var i = 0; i < 12; i++) [3, 0, 2, 1].forEach(function(k){ if(byClass[k] && byClass[k][i]) order.push(byClass[k][i]); });
    var marks = [], used = {};
    for(var j = 0; j < order.length && marks.length < 4; j++){ if(used[cls[order[j]]]) continue; var mm = legibleMarks(bid, marks.map(function(x){ return x.at; }).concat([order[j]]), 5); if(mm.length === marks.length + 1){ marks = mm; used[cls[order[j]]] = 1; } }
    if(marks.length < 3) throw again('legend drill could not place three marks on ' + bid);
    marks = marks.sort(function(){ return r() - 0.5; }).map(function(x, i){ return { at: x.at, text: LETTERS[i] }; });
    var spec = { base: bid, render: 'choropleth', invented: true, classes: V.classes, values: cls, legendTitle: V.title + ' (invented)', noData: NO_DATA, marks: marks,
      label: 'Choropleth map of ' + placeName(bid) + ': ' + lcT(V.title) + ' (invented), with places ' + marks.map(function(x){ return x.text; }).join(', ') + ' marked' };
    var key = keyOf(bid, marks), ask = marks[Math.floor(r() * marks.length)], k = cls[ask.at], top = marks.slice().sort(function(a, b){ return cls[b.at] - cls[a.at]; })[0];
    var steps = [
      choice('klass', 'Which class is place ' + ask.text + ' (' + nameOf(bid, ask.at) + ') in?', V.classes.map(function(lab, i){ return [lab, i === k ? 'Right. Its shade matches that legend box.' : i === V.classes.length - 1 - k ? 'That is the class at the other end of the legend. Darker shades mean higher values here.' : 'Match the shade of ' + ask.text + ' with the legend boxes again.']; }), { fixed: true, correct: k }),
      choice('top', 'Which marked place has the highest value class?', marks.map(function(mk){ return [mk.text + ' (' + nameOf(bid, mk.at) + ')', mk === top ? 'Right. It has the darkest shade of the marked places: ' + V.classes[cls[mk.at]] + '.' : 'Its class is ' + V.classes[cls[mk.at]] + '. Find the darkest marked place.']; }), { fixed: true, correct: marks.indexOf(top) })
    ];
    var sol = ['Match each marked place’s shade with a legend box: ' + marks.map(function(mk){ return mk.text + ' is ' + V.classes[cls[mk.at]]; }).join('; ') + '.', top.text + ' (' + nameOf(bid, top.at) + ') is in the highest class of the marked places.', 'A class is a range: two places in one class may still have different values.'];
    return { text: '<p>The choropleth shows invented data for practice. The letters mark four places.</p>' + keyLine(key), steps: steps, solution: sol, figure: mapFig(spec, key), given: { mode: 'choropleth', base: bid, classes: cls, ask: ask.at, marks: marks.map(function(x){ return x.at; }) } };
  };

  /* Name the pattern WITH its place: the key names a direction and two
     marked places in the top class; distractors are the slips readers dock. */
  GEN.pattern = function(r, c){
    var bid = pick(r, c.bases), dir = pick(r, c.dirs || ['north', 'south', 'east', 'west']), V = pick(r, RATE_VARS), cls = trendClasses(r, bid, dir, 4, base(bid).invented ? 0.05 : 0.35), P = placeName(bid);
    var med = medianAlong(bid, dir);
    var mk = markable(bid), top = mk.filter(function(f){ return cls[f.id] === 3 && along(f, dir) > med; }).sort(function(a, b){ return along(b, dir) - along(a, dir); }), low = mk.filter(function(f){ return cls[f.id] === 0; }).sort(function(a, b){ return along(a, dir) - along(b, dir); });
    var pool = [];
    for(var i = 0; i < Math.max(top.length, low.length); i++){ if(top[i]) pool.push(top[i].id); if(low[i]) pool.push(low[i].id); }
    var marks = legibleMarks(bid, pool, 4), T = marks.filter(function(x){ return cls[x.at] === 3; }), Lo = marks.filter(function(x){ return cls[x.at] === 0; });
    if(T.length < 2 || Lo.length < 2) throw again('pattern drill needs two marked places at each end on ' + bid);
    marks = marks.sort(function(){ return r() - 0.5; }).map(function(x, i){ return { at: x.at, text: LETTERS[i] }; });
    T = marks.filter(function(x){ return cls[x.at] === 3; }).slice(0, 2); Lo = marks.filter(function(x){ return cls[x.at] === 0; }).slice(0, 2);
    var nm = function(x){ return nameOf(bid, x.at) + ' (' + x.text + ')'; };
    var big = mk.filter(function(f){ return cls[f.id] < 2; }).sort(function(a, b){ return geom(bid, b.id).area - geom(bid, a.id).area; })[0];
    var topMean = 0, nTop = 0; valued(bid).forEach(function(f){ if(cls[f.id] === 3){ topMean += along(f, dir); nTop++; } });
    if(!big || !(topMean / nTop > med)) throw again('the top class does not lean toward the ' + dir);
    var spec = { base: bid, render: 'choropleth', invented: true, classes: V.classes, values: cls, legendTitle: V.title + ' (invented)', noData: NO_DATA, marks: marks,
      label: 'Choropleth map of ' + P + ': ' + lcT(V.title) + ' (invented), highest toward the ' + dir };
    var key = keyOf(bid, marks), v = V.title.split(' (')[0].toLowerCase();
    var steps = [
      choice('pattern', 'Which statement best describes the pattern on this map?', [
        ['Values are highest in the ' + dir + ' of ' + P + ', for example in ' + nm(T[0]) + ' and ' + nm(T[1]) + ', and lowest in the ' + OPP[dir] + '.', 'Right. It says where (a direction and named places) and what (high and low), the way a full-credit answer does.'],
        ['The values are clustered in a few places, and most of ' + P + ' has low values all over.', 'This names no place and no direction. Readers give no credit for “clustered” alone: say where.'],
        ['Values are highest in the ' + OPP[dir] + ' of ' + P + ', for example in ' + nm(Lo[0]) + ' and ' + nm(Lo[1]) + ', and lowest in the ' + dir + '.', 'That reverses the legend: the lightest shades are the lowest values on this map.'],
        ['Values are highest in the largest places of ' + P + ', such as ' + big.name + ', and lowest in the smallest places, wherever they are on the map.', big.name + ' is in a lower class. A large area is not a high value: read the shade, not the size.']
      ]),
      choice('slip', 'Why would “the map shows a pattern of ' + v + '” earn no credit on the exam?', [
        [pick(r, ['It names no place and does not say where the values are high or low.', 'It never says where on the map the values are highest or lowest.', 'It does not name a direction or a place, such as ' + nm(T[0]) + '.', 'A reader cannot tell from it where the high and low values are.']), 'Right. A pattern answer names the place and says how the values change across it.'],
        ['It is too long: a pattern answer should be one word, such as clustered.', 'Length is not the problem; the missing place is.'],
        ['It should list the exact value for every place, one by one.', 'A pattern answer needs where and what, not every value.'],
        ['Maps cannot show patterns, so no pattern answer earns credit on the exam.', 'Thematic maps exist to show patterns; the answer must still name where.']
      ])
    ];
    var sol = ['Read the legend: darker means higher (' + V.classes[3] + ').', 'Find where the darkest shades sit: in the ' + dir + ' of ' + P + ', for example ' + nm(T[0]) + ' and ' + nm(T[1]) + '.', 'Say both ends: highest in the ' + dir + ', lowest in the ' + OPP[dir] + '. The data are invented: the pattern changes with every problem.'];
    return { text: '<p>The choropleth shows invented data for practice. The letters mark four places.</p>' + keyLine(key), steps: steps, solution: sol, figure: mapFig(spec, key), given: { base: bid, dir: dir, classes: cls, top: T.map(function(x){ return x.at; }), low: Lo.map(function(x){ return x.at; }), big: big.id } };
  };

  /* Spot a misleading choropleth on Country A, with the numbers in a table. */
  GEN.breaks = function(r, c){
    var mode = pick(r, c.modes || ['lumped', 'totals', 'gap']), B = base('country-a'), F = B.features, ids = F.map(function(f){ return f.id; });
    var name = function(id){ return nameOf('country-a', id); };
    if(mode === 'totals'){
      // Big provinces hold the most people but are the least crowded.
      var land = {}, people = {}, dens = {};
      F.forEach(function(f){ land[f.id] = Math.max(1000, Math.round(geom('country-a', f.id).area * 0.6 / 100) * 100); });
      var small = ids.slice().sort(function(a, b){ return land[a] - land[b]; });
      small.forEach(function(id, i){ dens[id] = [140, 95, 70, 55, 42, 34, 28, 22][i] + Math.floor(r() * 4); people[id] = Math.round(land[id] * dens[id] / 1000) * 1000; });
      // Make the biggest-total province one of the large ones.
      var maxT = ids.slice().sort(function(a, b){ return people[b] - people[a]; })[0], maxD = ids.slice().sort(function(a, b){ return calc('arithmeticDensity', [people[b], land[b]]) - calc('arithmeticDensity', [people[a], land[a]]); })[0];
      if(maxT === maxD){ var bigL = ids.slice().sort(function(a, b){ return land[b] - land[a]; })[0]; people[bigL] = people[maxD] + 60000; maxT = bigL; }
      var tq = quantile(F, function(f){ return people[f.id]; }, 4);
      var spec = { base: 'country-a', render: 'choropleth', invented: true, classes: ['Fewest people', 'Fewer', 'More', 'Most people'], values: tq, legendTitle: 'Total people in each province (invented)',
        label: 'Choropleth map of Country A shaded by the total number of people, so large provinces look darkest' };
      var others = ids.filter(function(id){ return id !== maxD && id !== maxT; }).sort(function(){ return r() - 0.5; }).slice(0, 2);
      var opts = [maxD, maxT].concat(others);
      var steps = [
        choice('dense', 'Which province is the most crowded (people per km²)? Use the table.', opts.map(function(id){ var d = calc('arithmeticDensity', [people[id], land[id]]); return [name(id), id === maxD ? 'Right. ' + nf(people[id]) + ' ÷ ' + nf(land[id]) + ' km² ≈ ' + nf(d, 0) + ' people per km², the highest.' : id === maxT ? 'It has the most people (the darkest shade), but it is large: ' + nf(d, 0) + ' people per km². Divide by the land area.' : nf(d, 0) + ' people per km²: not the highest.']; }), { correct: 0 }),
        choice('why', 'Why does this choropleth mislead about where people are crowded?', [
          ['It shades totals, so large provinces look darkest; a choropleth should show a rate, such as people per km².', 'Right. Totals belong on a dot or graduated symbol map. A choropleth of totals makes big areas look high.'],
          ['It uses too few colors: four classes cannot show eight provinces, so each province needs its own shade.', 'Four classes are fine. The problem is that it maps totals, not a rate.'],
          ['The provinces are drawn at the wrong map scale, so the large provinces look darker and more crowded than they are.', 'The outlines are fine. The problem is the measure being shaded.'],
          ['It should use one color for every province, because people are spread evenly over Country A.', 'Then it would show nothing. Shade a rate instead of a total.']
        ])
      ];
      var tbl = { cols: ['Province', 'People', 'Land (km²)'], rows: ids.map(function(id){ return [name(id), nf(people[id]), nf(land[id])]; }) };
      return { text: '<p>A student shaded Country A by the total number of people in each province (invented data for practice). The table gives the numbers.</p>', steps: steps,
        solution: ['Density = people ÷ land: ' + name(maxD) + ' ≈ ' + nf(calc('arithmeticDensity', [people[maxD], land[maxD]]), 0) + ' people per km², the highest; ' + name(maxT) + ' has the most people but is large.', 'A choropleth of totals makes large areas look high. Shade a rate (people per km²) instead, or show totals with dots or graduated symbols.'],
        figure: mapFig(spec, [], { table: tbl }), given: { mode: mode, people: people, land: land, maxD: maxD, maxT: maxT } };
    }
    // lumped or gap: percent values in a table.
    var vals = {}, sorted = ids.slice().sort(function(){ return r() - 0.5; });
    var V0 = [3, 7, 14 + Math.floor(r() * 4), 31 + Math.floor(r() * 8), 52 + Math.floor(r() * 6), 71 + Math.floor(r() * 6), 84 + Math.floor(r() * 4), 95];
    if(mode === 'gap') V0 = [4, 11, 16, 20 + Math.floor(r() * 5), 38, 47, 63, 81];
    sorted.forEach(function(id, i){ vals[id] = V0[i]; });
    var title = 'Homes with internet access (%, invented)', cls = {}, classes, spec2;
    if(mode === 'lumped'){
      classes = ['0% to 9%', '10% to 89%', '90% to 100%'];
      ids.forEach(function(id){ var v = vals[id]; cls[id] = v < 10 ? 0 : v < 90 ? 1 : 2; });
      var mids = ids.filter(function(id){ return cls[id] === 1; }).sort(function(a, b){ return vals[a] - vals[b]; }), lo = mids[0], hi = mids[mids.length - 1];
      var near = ids.filter(function(id){ return cls[id] !== cls[lo]; })[0], mid2 = mids[1];
      spec2 = { base: 'country-a', render: 'choropleth', invented: true, classes: classes, values: cls, legendTitle: title, label: 'Choropleth map of Country A with uneven classes: one class spans 10% to 89%' };
      var steps2 = [
        choice('which', 'Which two provinces share one shade even though their values are far apart?', [
          [name(lo) + ' (' + vals[lo] + '%) and ' + name(hi) + ' (' + vals[hi] + '%)', 'Right. Both fall in the 10% to 89% class, so a gap of ' + (vals[hi] - vals[lo]) + ' points looks like no difference.'],
          [name(lo) + ' (' + vals[lo] + '%) and ' + name(mid2) + ' (' + vals[mid2] + '%)', 'They share a shade, but their values are closer than another pair in the same class.'],
          [name(lo) + ' (' + vals[lo] + '%) and ' + name(near) + ' (' + vals[near] + '%)', 'They are in different classes, so they have different shades.'],
          ['No two provinces share a shade: each class holds just one province.', 'Several provinces share the middle shade: look at the legend.']
        ]),
        choice('fix', 'Which change makes the map more honest?', [
          ['Use classes of about the same width, such as 0% to 24%, 25% to 49%, 50% to 74%, 75% to 100%.', 'Right. Even classes (or classes with about the same number of places) let real differences show.'],
          ['Use only two classes, such as 0% to 49% and 50% to 100%, so the map is simpler.', 'Fewer classes hide even more of the differences.'],
          ['Make the middle class wider still, such as 5% to 95%, so that more provinces share one shade.', 'It is already too wide: it hides most of the range.'],
          ['Leave the classes as they are and add a north arrow and a scale bar.', 'A north arrow does not fix uneven classes.']
        ])
      ];
      return { text: '<p>A mapmaker shaded Country A by the share of homes with internet access (invented data for practice). The table gives each value.</p>', steps: steps2,
        solution: ['The middle class runs from 10% to 89%: ' + mids.length + ' of the 8 provinces get one shade, from ' + vals[lo] + '% to ' + vals[hi] + '%.', 'Choosing class breaks is choosing what the map shows. Uneven breaks can hide (or invent) a pattern. Even-width or equal-count classes are fairer.'],
        figure: mapFig(spec2, [], { table: { cols: ['Province', 'Homes with internet (%)'], rows: ids.map(function(id){ return [name(id), vals[id] + '%']; }) } }), given: { mode: mode, vals: vals, cls: cls, lo: lo, hi: hi, near: near } };
    }
    // gap: classes 0-19, 25-49, 50-100; one province falls in the gap.
    classes = ['0% to 19%', '25% to 49%', '50% to 100%'];
    var gapId = ids.filter(function(id){ return vals[id] >= 20 && vals[id] < 25; })[0];
    ids.forEach(function(id){ var v = vals[id]; if(id !== gapId) cls[id] = v < 20 ? 0 : v < 50 ? 1 : 2; });
    spec2 = { base: 'country-a', render: 'choropleth', invented: true, classes: classes, values: cls, legendTitle: title, noData: 'Fits no class', label: 'Choropleth map of Country A whose legend skips the values from 20% to 24%' };
    var steps3 = [
      choice('which', name(gapId) + ' has ' + vals[gapId] + '%. Which class does it belong to on this legend?', [
        ['None: the legend skips 20% to 24%, so it fits no class.', 'Right. The classes must meet: there is no class for 20% to 24%.'],
        ['0% to 19%, the lowest class on the legend', vals[gapId] + '% is more than 19%.'],
        ['25% to 49%, the class just above the gap in the legend', vals[gapId] + '% is less than 25%.'],
        ['50% to 100%, the highest of the three classes on the legend', 'That class starts at 50%.']
      ]),
      choice('fix', 'Which change fixes the legend?', [
        ['Make the classes meet with no gap, such as 0% to 19%, 20% to 49%, 50% to 100%.', 'Right. Every value then fits exactly one class.'],
        ['Shade ' + name(gapId) + ' like its neighbor, so every province gets a color.', 'That hides the problem; the legend still skips values.'],
        ['Leave ' + name(gapId) + ' off the map, since it fits no class.', 'Leaving a place out to fit the legend misleads the reader.'],
        ['Add more provinces to the map, so that the missing values in the legend get filled.', 'The gap is in the legend, not in the number of places.']
      ])
    ];
    steps3[0].correct = 0;
    return { text: '<p>A mapmaker shaded Country A by the share of homes with internet access (invented data for practice). The table gives each value.</p>', steps: steps3,
      solution: ['The legend has 0% to 19% and then 25% to 49%: nothing covers 20% to 24%, so ' + name(gapId) + ' (' + vals[gapId] + '%) fits no class.', 'Class breaks must cover every value exactly once. Check a legend for gaps and overlaps before you trust a map.'],
      figure: mapFig(spec2, [], { table: { cols: ['Province', 'Homes with internet (%)'], rows: ids.map(function(id){ return [name(id), vals[id] + '%']; }) } }), given: { mode: mode, vals: vals, cls: cls, gap: gapId } };
  };

  /* What a map cannot show, and what data would fill the gap. */
  var LIMITS = {
    choropleth: { cannot: function(x){ return 'Where inside ' + x + ' the values are highest'; }, fill: 'The same measure for smaller units inside it, such as provinces or districts', why: 'One shade covers the whole country, so differences inside it are hidden.' },
    dot: { cannot: function(){ return 'The rate per 1,000 people in each country'; }, fill: 'The population of each country, to divide the counts by', why: 'Dots count things. A rate needs the count divided by the population.' },
    symbol: { cannot: function(x){ return 'How the amount is spread out inside ' + x; }, fill: 'A dot density map or values for smaller units inside it', why: 'One circle sits on each place, so it shows a total, not where inside the place it is.' },
    reference: { cannot: function(){ return 'How many people live in each country'; }, fill: 'A thematic map of population, such as a dot density or graduated symbol map', why: 'A reference map shows where places are, with no data values.' },
    isoline: { cannot: function(){ return 'The exact value at a point between two lines'; }, fill: 'Measurements at more points, or lines at smaller steps', why: 'Between two lines you only know the value is in their range.' }
  };
  var TIME = { cannot: 'How the values have changed over the last 20 years', fill: 'The same map for an earlier year', why: 'A single map shows one moment.' };
  GEN.limits = function(r, c){
    var render = pick(r, c.renders || ['choropleth', 'dot', 'symbol', 'reference', 'isoline']), bid = render === 'isoline' ? 'country-a' : pick(r, c.bases), m = anyMap(r, bid, render), sp = m.fig.spec;
    var mk = markable(bid), x = render === 'isoline' ? 'Country A' : null;
    if(!x){ var pickF = (render === 'symbol' ? sp.symbols.items.map(function(i){ return MAP().feature(base(bid), i.at); }) : mk.slice().sort(function(a, b){ return geom(bid, b.id).area - geom(bid, a.id).area; }).slice(0, 5))[Math.floor(r() * 3)]; x = the(pickF.name, true); }
    var useTime = render !== 'reference' && render !== 'isoline' && r() < 0.3, Lm = LIMITS[render];
    var cant = useTime ? TIME.cannot : Lm.cannot(x), fill = useTime ? TIME.fill : Lm.fill, why = useTime ? TIME.why : Lm.why;
    var can = {
      choropleth: ['Which class ' + x + ' is in', 'Whether values are higher in the ' + m.dir + ' or the ' + OPP[m.dir] + ' of ' + placeName(bid), 'Which places are in the lowest class'],
      dot: ['Where the dots cluster most', 'Whether ' + x + ' has more dots than its neighbors', 'What one dot stands for'],
      symbol: ['Which place has the largest amount', 'About how large the amount is at ' + x, 'Which places have smaller amounts than ' + x],
      reference: ['Where ' + x + ' is', 'Which places are highlighted', 'Which countries share a border with ' + x],
      isoline: ['Between which two values a place lies', 'Where the value changes fastest', 'Which side of Country A has the higher values']
    }[render];
    var steps = [
      choice('cannot', 'Which question can this map NOT answer?', [[cant + '.', 'Right. ' + why]].concat(can.map(function(q){ return [q + '.', 'The map can answer this: ' + (render === 'reference' ? 'it shows where places are.' : 'read it from the ' + (render === 'isoline' ? 'lines and their labels.' : 'legend.'))]; }))),
      choice('fill', 'Which extra data would answer that question?', [
        [fill + '.', 'Right. ' + why],
        [render === 'reference' ? 'A larger version of the same reference map' : 'The same map with darker colors', 'Changing how this map looks adds no new data.'],
        ['A map of the same data at a smaller map scale, showing a wider area', 'A wider view shows less detail, not more.'],
        ['A compass rose and a title', 'Those help a reader, but they add no data.']
      ])
    ];
    var K = KINDS[render];
    return { text: '<p>Look at the ' + K.name.toLowerCase() + '. Every map leaves something out.</p>', steps: steps,
      solution: ['It is a ' + K.name.toLowerCase() + '. It shows best ' + K.best + '.', 'It cannot answer: ' + lcT(cant) + '. ' + why, 'To answer it: ' + lcT(fill) + '.'],
      figure: m.fig, given: { render: render, time: useTime, place: x } };
  };

  /* An isoline map of Country A: the range at a point, and where values change fastest. */
  GEN.isoline = function(r, c){
    var IV = pick(r, ISO_VARS), flip = r() < 0.5, xs = isoXs(r, flip), vals = isoVals(r, IV), lines = isoLines(r, vals, xs);
    // A and B sit in two bands whose widths differ clearly (one about twice the other or more); either can be the tight one
    var ya = 120 + Math.floor(r() * 140), yb = 120 + Math.floor(r() * 140);
    var xAt = function(l, y){ var p = l.points, best = p[0]; p.forEach(function(q){ if(Math.abs(q[1] - y) < Math.abs(best[1] - y)) best = q; }); return best[0]; };
    var gapOf = function(i){ return xs[i + 1] - xs[i]; }, pairs = [];
    for(var i0 = 0; i0 < 4; i0++) for(var i1 = 0; i1 < 4; i1++) if(i0 !== i1 && Math.max(gapOf(i0), gapOf(i1)) > 1.8 * Math.min(gapOf(i0), gapOf(i1))) pairs.push([i0, i1]);
    if(!pairs.length) throw again('isoline bands too alike');
    var pr = pick(r, pairs), iA = pr[0], iB = pr[1];
    var A = [M.round((xAt(lines[iA], ya) + xAt(lines[iA + 1], ya)) / 2, 1), ya], Bp = [M.round((xAt(lines[iB], yb) + xAt(lines[iB + 1], yb)) / 2, 1), yb];
    var spec = { base: 'country-a', render: 'isoline', invented: true, isolines: { unit: IV.unit, lines: lines }, legendTitle: IV.title + ' (invented)', marks: [{ at: A, text: 'A' }, { at: Bp, text: 'B' }],
      label: 'Isoline map of Country A: ' + lcT(IV.title) + ' (invented), with points A and B marked' };
    placeIso(spec);
    var rng = function(i){ var a = vals[i], b = vals[i + 1]; return [Math.min(a, b), Math.max(a, b)]; };
    var u = IV.unit === '°C' ? ' °C' : /rain/.test(IV.unit) ? ' mm' : '', ra = rng(iA), opts = [0, 1, 2, 3].map(function(i){ var q = rng(i); return ['Between ' + q[0] + u + ' and ' + q[1] + u, i === iA ? 'Right. A lies between the lines labeled ' + q[0] + ' and ' + q[1] + '.' : 'Find the two lines on either side of A and read their labels.']; });
    var fastA = gapOf(iA) < gapOf(iB), side = flip ? 'west' : 'east';
    // the options name places only: the rule (close lines mean fast change) is what the student brings
    var steps = [
      choice('range', 'What is the value at point A?', opts, { fixed: true, correct: iA }),
      choice('fast', 'Where does the value change faster: near A or near B?', [
        ['Near ' + (fastA ? 'A' : 'B'), 'Right. The lines around ' + (fastA ? 'A' : 'B') + ' are closer together: a big change over a short distance.'],
        ['Near ' + (fastA ? 'B' : 'A'), 'The lines around ' + (fastA ? 'B' : 'A') + ' are farther apart, so the value changes slowly there.'],
        ['At the same rate near A and near B', 'The lines are not evenly spaced: compare the gaps around A and around B.'],
        ['Near whichever point has the larger value', 'The values tell you how high, not how fast; the spacing of the lines gives the rate of change.']
      ])
    ];
    return { text: '<p>The isoline map shows ' + lcT(IV.title) + ' across Country A (invented data for practice). Each line joins places with the same value.</p>', steps: steps,
      solution: ['A is between the lines labeled ' + ra[0] + ' and ' + ra[1] + ', so its value is in that range. The map cannot give the exact value between two lines.', 'The lines bunch together in the ' + side + ': the value changes fastest there, so near ' + (fastA ? 'A' : 'B') + '. Lines far apart mean slow change.'],
      figure: mapFig(spec, []), given: { xs: xs, vals: vals, A: A, B: Bp, iA: iA, iB: iB } };
  };


  /* ============================================== projections (tools v2, 2026-12-23)
     docs/tools-v2-aphug-map-reader-brief.md. The world base is drawn in Equal Earth (its "projection" record:
     px = (X - x0) k, py = (y1 - Y) k); the outlines are turned back into longitude and latitude once (the
     inverse of Equal Earth, by Newton's method) and drawn again in four projections the course names:
     Mercator, Robinson, Gall-Peters and a polar azimuthal equidistant map centered on the North Pole. Every
     coordinate below is in "unit" space with y pointing up (radians of the unit sphere); fitBox() turns it
     into picture pixels. Equal Earth keeps area, so a feature's true size is its area on the base itself. */
  var D2R = Math.PI / 180, EE1 = 1.340264, EE2 = -0.081106, EE3 = 0.000893, EE4 = 0.003796, SQ3 = Math.sqrt(3);
  function eeDen(t){ var t2 = t * t, t6 = t2 * t2 * t2; return EE1 + 3 * EE2 * t2 + t6 * (7 * EE3 + 9 * EE4 * t2); }
  function eeY(t){ var t2 = t * t, t6 = t2 * t2 * t2; return t * (EE1 + EE2 * t2 + t6 * (EE3 + EE4 * t2)); }
  function eeInverse(X, Y){
    var t = Y / EE1;
    for(var i = 0; i < 20; i++){ var d = (eeY(t) - Y) / eeDen(t); t -= d; if(Math.abs(d) < 1e-10) break; }
    var lat = Math.asin(Math.max(-1, Math.min(1, 2 * Math.sin(t) / SQ3))), lon = 3 * X * eeDen(t) / (2 * SQ3 * Math.cos(t));
    return [Math.max(-180, Math.min(180, lon / D2R)), lat / D2R];
  }
  function eeForward(lon, lat){ var t = Math.asin(SQ3 / 2 * Math.sin(lat * D2R)); return [2 * SQ3 * lon * D2R * Math.cos(t) / (3 * eeDen(t)), eeY(t)]; }
  // Robinson's table (every 5 degrees of latitude): the length of a parallel and its distance from the equator.
  var ROB_X = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
  var ROB_Y = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
  function robinson(lon, lat){
    var a = Math.min(89.999, Math.abs(lat)) / 5, i = Math.floor(a), f = a - i;
    var X = ROB_X[i] + (ROB_X[i + 1] - ROB_X[i]) * f, Y = ROB_Y[i] + (ROB_Y[i + 1] - ROB_Y[i]) * f;
    return [0.8487 * X * lon * D2R, 1.3523 * Y * (lat < 0 ? -1 : 1)];
  }
  var PROJS = {
    mercator: { name: 'Mercator', short: 'Mercator', f: function(lon, lat){ var p = Math.max(-84, Math.min(84, lat)) * D2R; return [lon * D2R, Math.log(Math.tan(Math.PI / 4 + p / 2))]; },
      keeps: 'Shape and compass direction, not area', area: 'Grows toward poles', shape: 'True', distance: 'Wrong', direction: 'True' },
    robinson: { name: 'Robinson', short: 'Robinson', f: robinson,
      keeps: 'Nothing exactly: each is a little off', area: 'A little off', shape: 'A little off', distance: 'A little off', direction: 'A little off' },
    peters: { name: 'Gall-Peters', short: 'Gall-Peters', f: function(lon, lat){ return [lon * D2R / Math.SQRT2, Math.SQRT2 * Math.sin(lat * D2R)]; },
      keeps: 'True area, but shapes are stretched', area: 'True', shape: 'Stretched', distance: 'Wrong', direction: 'Wrong' },
    azimuthal: { name: 'Polar azimuthal', short: 'Polar', f: function(lon, lat){ var r = (90 - lat) * D2R, l = lon * D2R; return [r * Math.sin(l), -r * Math.cos(l)]; },
      keeps: 'Distance and direction from the center', area: 'Grows to the rim', shape: 'Stretched at rim', distance: 'True from pole', direction: 'True from pole' }
  };
  var PROJ_ORDER = ['mercator', 'robinson', 'peters', 'azimuthal'];
  function project(pid, lon, lat){ return PROJS[pid].f(lon, lat); }
  // The world's outlines in longitude and latitude, one list of rings per feature (once per base).
  var LL = null;
  function worldLL(){
    if(LL) return LL;
    var B = base('world'), P = B.projection;
    LL = B.features.map(function(f){
      var rings = [], cur = null;
      String(f.d).replace(/([MLZ])\s*([-\d.]+)?[\s,]*([-\d.]+)?/g, function(m0, c, x, y){
        if(c === 'Z'){ cur = null; return m0; }
        var X = +x / P.k + P.x0, Y = P.y1 - (+y) / P.k, ll = eeInverse(X, Y);
        if(c === 'M' || !cur){ cur = []; rings.push(cur); }
        cur.push([M.round(ll[0], 3), M.round(ll[1], 3)]);
        return m0;
      });
      return { id: f.id, name: f.name, r: f.r, rings: rings.filter(function(q){ return q.length > 2; }) };
    });
    return LL;
  }
  function llOf(fid){ var w = worldLL(); for(var i = 0; i < w.length; i++) if(w[i].id === fid) return w[i]; return null; }
  function ringArea2(ring, pid){ var a = 0; for(var i = 0; i < ring.length; i++){ var p = pid ? project(pid, ring[i][0], ring[i][1]) : eeForward(ring[i][0], ring[i][1]), q0 = ring[(i + 1) % ring.length], q = pid ? project(pid, q0[0], q0[1]) : eeForward(q0[0], q0[1]); a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; }
  /* The area a feature (or a list of features) is drawn with on a projection; with no projection, its area on
     Equal Earth, which is proportional to its true area on the ground. */
  function drawnArea(fids, pid){ return [].concat(fids).reduce(function(s, id){ var f = llOf(id); return s + (f ? f.rings.reduce(function(t, q){ return t + ringArea2(q, pid); }, 0) : 0); }, 0); }
  var AFRICA = ['algeria', 'angola', 'benin', 'botswana', 'burkina-faso', 'burundi', 'cameroon', 'central-african-republic', 'chad', 'congo', 'cote-d-ivoire', 'democratic-republic-of-the-congo', 'djibouti', 'egypt', 'equatorial-guinea', 'eritrea', 'eswatini', 'ethiopia', 'gabon', 'gambia', 'ghana', 'guinea', 'guinea-bissau', 'kenya', 'lesotho', 'liberia', 'libya', 'madagascar', 'malawi', 'mali', 'mauritania', 'morocco', 'mozambique', 'namibia', 'niger', 'nigeria', 'rwanda', 'senegal', 'sierra-leone', 'somalia', 'somaliland', 'south-africa', 'south-sudan', 'sudan', 'tanzania', 'togo', 'tunisia', 'uganda', 'western-sahara', 'zambia', 'zimbabwe'];
  // A small circle on the globe: every point radiusKm from its center (Earth's mean radius 6,371 km).
  function circleLL(lat, lon, km, n){
    var d = km / 6371, p1 = lat * D2R, l1 = lon * D2R, out = [];
    for(var i = 0; i < (n || 36); i++){
      var b = 2 * Math.PI * i / (n || 36), p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
      var l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
      out.push([l2 / D2R, p2 / D2R]);
    }
    return out;
  }
  // Equal ground circles (each 1,000 km across) on a grid of latitudes and longitudes, kept inside the base.
  var TISSOT = []; [-40, -15, 15, 40, 62].forEach(function(lat){ [-150, -90, -30, 30, 90, 150].forEach(function(lon){ TISSOT.push([lat, lon]); }); });
  function tissot(){ return TISSOT.map(function(c){ return { lat: c[0], lon: c[1], ring: circleLL(c[0], c[1], 500, 28) }; }); }
  // The shortest route on the globe (a great circle), n points from a to b ([lat, lon] each).
  function greatCircle(a, b, n){
    var p1 = a[0] * D2R, l1 = a[1] * D2R, p2 = b[0] * D2R, l2 = b[1] * D2R;
    var v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)], v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
    var om = Math.acos(Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]))), out = [];
    for(var i = 0; i <= n; i++){ var t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om), v = [s1 * v1[0] + s2 * v2[0], s1 * v1[1] + s2 * v2[1], s1 * v1[2] + s2 * v2[2]]; out.push([Math.atan2(v[1], v[0]) / D2R, Math.asin(v[2]) / D2R]); }
    return { pts: out, km: Math.round(6371 * om) };
  }
  var ROUTE = { from: { name: 'London', at: [51.51, -0.13] }, to: { name: 'Los Angeles', at: [34.05, -118.24] } };
  /* How much a drawn line bends: the farthest point from its chord, as a share of the chord's length. */
  function bend(xy){ var a = xy[0], b = xy[xy.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, m = 0; xy.forEach(function(p){ m = Math.max(m, Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L); }); return m / L; }
  /* The box of every outline on a projection (unit space), so a picture fits it. */
  var BOXES = {};
  function projBox(pid){
    if(BOXES[pid]) return BOXES[pid];
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    worldLL().forEach(function(f){ f.rings.forEach(function(q){ q.forEach(function(p){ var x = project(pid, p[0], p[1]); b[0] = Math.min(b[0], x[0]); b[1] = Math.min(b[1], x[1]); b[2] = Math.max(b[2], x[0]); b[3] = Math.max(b[3], x[1]); }); }); });
    return (BOXES[pid] = b);
  }
  // A frame: unit space -> picture pixels inside W x H with a margin (y flipped).
  function fitBox(b, W, H, pad){ var k = Math.min((W - 2 * pad) / (b[2] - b[0]), (H - 2 * pad) / (b[3] - b[1])), ox = (W - (b[2] - b[0]) * k) / 2, oy = (H - (b[3] - b[1]) * k) / 2; return { k: k, P: function(p){ return [M.round(ox + (p[0] - b[0]) * k, 1), M.round(oy + (b[3] - p[1]) * k, 1)]; } }; }
  function pathOf(pts, F, close){ return pts.length ? 'M' + pts.map(function(p){ var q = F.P(p); return q[0] + ' ' + q[1]; }).join('L') + (close ? 'Z' : '') : ''; }
  function graticule(pid){
    var out = [];
    for(var lon = -180; lon <= 180; lon += 30){ var l = []; for(var lat = -58; lat <= 84; lat += 4) l.push(project(pid, lon, lat)); out.push(l); }
    [-30, 0, 30, 60].forEach(function(lat){ var l = []; for(var lon2 = -180; lon2 <= 180; lon2 += 6) l.push(project(pid, lon2, lat)); out.push(l); });
    return out;
  }
  /* The world on one projection as an svg (the drill figure; Explore draws its own so it can morph).
     o.hi: { fid: 'a' | 'b' } features to shade; o.tissot, o.route. Words stay out of the picture. */
  function worldSvg(pid, o){
    o = o || {};
    var W = 600, H = pid === 'azimuthal' ? 520 : pid === 'mercator' ? 470 : 330, F = fitBox(projBox(pid), W, H, 10), out = [];
    out.push('<rect width="' + W + '" height="' + H + '" fill="#DCEAF2"/>');
    out.push(graticule(pid).map(function(l){ return '<path d="' + pathOf(l, F) + '" fill="none" stroke="#9DB7C8" stroke-width="0.8"/>'; }).join(''));
    worldLL().forEach(function(f){ var cls = o.hi && o.hi[f.id]; out.push('<path d="' + f.rings.map(function(q){ return pathOf(q.map(function(p){ return project(pid, p[0], p[1]); }), F, true); }).join('') + '" fill="' + (cls === 'a' ? '#C8553D' : cls === 'b' ? '#2E7D8C' : '#EFE8D8') + '" stroke="#7C7464" stroke-width="0.5"/>'); });
    if(o.tissot) tissot().forEach(function(t){ out.push('<path d="' + pathOf(t.ring.map(function(p){ return project(pid, p[0], p[1]); }), F, true) + '" fill="#E3A33B" fill-opacity="0.55" stroke="#8A5A12" stroke-width="1"/>'); });
    return '<svg class="hug-mr-proj" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc0(o.label || 'A world map') + '">' + out.join('') + '</svg>';
  }
  // "the United Kingdom" in a sentence (start: capital The).
  var THE = { 'United States': 1, 'United States of America': 1, 'United Arab Emirates': 1, 'United Kingdom': 1, 'Democratic Republic of the Congo': 1, 'Bahamas': 1, 'Netherlands': 1, 'Philippines': 1, 'Central African Republic': 1, 'Dominican Republic': 1 };
  function the(n, mid){ return THE[n] ? (mid ? 'the ' : 'The ') + n : n; }
  function esc0(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* Pairs for "looks larger / is larger": a high-latitude country against a lower one. */
  var HIGH = ['greenland', 'canada', 'russia', 'norway', 'sweden', 'finland', 'iceland', 'united-kingdom', 'kazakhstan', 'mongolia'];
  var LOW = ['brazil', 'democratic-republic-of-the-congo', 'india', 'australia', 'mexico', 'indonesia', 'algeria', 'sudan', 'egypt', 'argentina', 'peru', 'nigeria', 'ethiopia', 'chad', 'niger', 'angola', 'mali', 'colombia', 'bolivia', 'venezuela', 'kenya', 'tanzania', 'madagascar', 'pakistan', 'iran', 'thailand'];
  // Left out (review 2026-12-23): Saudi Arabia's outline measures about 10% under its true area and Somalia's about
  // 24% under (Somaliland is a separate outline), so their true-size words would be off.
  function ratio(a, b, pid){ return drawnArea(a, pid) / drawnArea(b, pid); }
  function times(x){ return x >= 1.95 ? 'about ' + nf(Math.round(x * (x < 10 ? 2 : 1)) / (x < 10 ? 2 : 1), x < 10 ? 1 : 0) + ' times' : 'about ' + nf(Math.round(x * 10) / 10, 1) + ' times'; }
  var KEEP_WHY = {
    mercator: 'Mercator keeps shapes and compass directions true, so the circles stay round, but it stretches area more and more toward the poles: the circles grow.',
    robinson: 'Robinson is a compromise: no circle is badly stretched or badly resized, and none stays exactly true.',
    peters: 'Gall-Peters keeps area: every circle covers the same area on the map. To do that it stretches shapes, so the circles become ovals.',
    azimuthal: 'A polar azimuthal equidistant map keeps distance and direction true from its center, the North Pole. Away from the pole, shapes and areas stretch.'
  };
  var LOOK = {
    mercator: 'the circles stay round but grow larger toward the poles',
    robinson: 'the circles are only a little bent and resized, and the edges curve',
    peters: 'every circle covers the same area, but the circles are stretched into ovals',
    azimuthal: 'the map is a disk centered on the North Pole, and the circles stretch toward its rim'
  };
  GEN.projection = function(r, c){
    var pid = pick(r, c.projections || PROJ_ORDER), P = PROJS[pid], tries = 0, a, b, look, real, wantFlip = pid === 'mercator' && r() < 0.6;
    do {
      a = pick(r, HIGH); b = pick(r, LOW); look = ratio(a, b, pid); real = ratio(a, b);
    } while(tries++ < 200 && !(Math.abs(Math.log(look)) > Math.log(1.25) && Math.abs(Math.log(real)) > Math.log(1.25) && (!wantFlip || (look > 1) !== (real > 1))));
    if(tries > 200) throw again('no clear pair on ' + pid);
    var na = nameOf('world', a), nb = nameOf('world', b), bigLook = look > 1 ? na : nb, bigReal = real > 1 ? na : nb;
    var hi = {}; hi[a] = 'a'; hi[b] = 'b';
    var opts = PROJ_ORDER.map(function(q){ return [PROJS[q].name, q === pid ? 'Right. Here ' + LOOK[q] + '.' : 'Not this one. On ' + art(PROJS[q].name) + ' ' + PROJS[q].name.replace('Polar', 'polar') + ' map ' + LOOK[q] + '; on this map ' + LOOK[pid] + '.']; });
    var keep = PROJ_ORDER.map(function(q){ return [PROJS[q].keeps, q === pid ? 'Right. ' + KEEP_WHY[q] : 'That describes ' + art(PROJS[q].name) + ' ' + PROJS[q].name.replace('Polar', 'polar') + ' map. ' + KEEP_WHY[pid]]; });
    // "A is drawn about 3 times the size of B", always from the larger one.
    var rel = function(x, verb){ var big = x > 1 ? na : nb, small = x > 1 ? nb : na, y = x > 1 ? x : 1 / x; return the(big) + ' ' + verb + ' ' + times(y) + ' the size of ' + the(small, true); };
    var flip = bigLook !== bigReal ? ' This map makes ' + the(bigLook, true) + ' look larger: ' + (pid === 'azimuthal' ? 'it stretches area toward its rim.' : 'it stretches area toward the poles.') : '';
    var steps = [
      choice('which', 'Every orange circle covers the same area on the ground: a circle 1,000 km across. Which projection is this map drawn in?', opts, { fixed: true, correct: PROJ_ORDER.indexOf(pid) }),
      choice('keep', 'What does this projection keep true?', keep, { fixed: true, correct: PROJ_ORDER.indexOf(pid) }),
      choice('looks', 'On this map, which looks larger: ' + the(na, true) + ' (red) or ' + the(nb, true) + ' (blue)?', [[na, (look > 1 ? 'Right. ' : 'Look again: ') + rel(look, 'is drawn') + ' on this map.'], [nb, (look < 1 ? 'Right. ' : 'Look again: ') + rel(look, 'is drawn') + ' on this map.']], { fixed: true, correct: look > 1 ? 0 : 1 }),
      choice('truth', 'Which is larger on the ground?', [[na, (real > 1 ? 'Right. ' : 'Not this one. ') + rel(real, 'is') + ' on the ground.' + (real > 1 ? '' : flip)], [nb, (real < 1 ? 'Right. ' : 'Not this one. ') + rel(real, 'is') + ' on the ground.' + (real < 1 ? '' : flip)]], { fixed: true, correct: real > 1 ? 0 : 1 })
    ];
    steps.forEach(function(s){ s.why = s.why.map(function(w){ return w.replace(/\s+$/, '').replace(/:\s*$/, '.'); }); });
    return { text: '<p>A world map (Natural Earth outlines). Two countries are shaded: ' + na + ' in red and ' + nb + ' in blue.</p>', steps: steps,
      solution: ['The circles show the projection: ' + LOOK[pid] + '. That is ' + art(P.name) + ' ' + P.name.replace('Polar', 'polar') + ' map.', KEEP_WHY[pid], 'On this map ' + rel(look, 'is drawn') + '. On the ground ' + rel(real, 'is') + '.' + (bigLook !== bigReal ? ' The map reverses which is larger.' : '')],
      figure: { kind: 'svg', svg: worldSvg(pid, { hi: hi, tissot: true, label: 'A world map in one projection with equal ground circles; ' + na + ' shaded red and ' + nb + ' shaded blue' }), caption: 'Orange circles: each 1,000 km across on the ground. Base map: Natural Earth.' },
      given: { proj: pid, a: a, b: b, look: M.round(look, 3), real: M.round(real, 3) } };
  };

  /* Data at the right scale: three maps of one invented measure (the world by country, Country A by province, an
     invented city by neighborhood); the question names the units it needs. */
  var SCALE_Q = {
    world: { units: 'countries', unit: 'country', scale: 'global', base: 'world', q: ['Which countries have the highest values?', 'Across the world, country by country, where are the values highest?'] },
    'country-a': { units: 'provinces of Country A', unit: 'province', scale: 'national', base: 'country-a', q: ['Which provinces of Country A have the highest values?', 'Within Country A, province by province, where are the values highest?'] },
    metro: { units: 'neighborhoods of the city', unit: 'neighborhood', scale: 'local', base: 'metro', q: ['Which neighborhood of the city has the highest value?', 'Which neighborhoods of the city should get the program first?'] }
  };
  var SCALE_ORDER = ['world', 'country-a', 'metro'];
  GEN.scale = function(r, c){
    var V = pick(r, RATE_VARS), want = pick(r, SCALE_ORDER), order = SCALE_ORDER.slice().sort(function(){ return r() - 0.5; });
    var maps = order.map(function(bid, i){
      var dir = pick(r, ['north', 'south', 'east', 'west']), cls = trendClasses(r, bid, dir, 4, 0.3);
      return { bid: bid, dir: dir, cls: cls, spec: { base: bid, render: 'choropleth', invented: true, classes: V.classes, values: cls, legendTitle: V.title + ' (invented)', noData: NO_DATA, label: 'Map ' + (i + 1) + ': ' + lcT(V.title) + ' (invented) by ' + SCALE_Q[bid].unit } };
    });
    var k = order.indexOf(want), S = SCALE_Q[want], m = maps[k], qtext = pick(r, S.q);
    // the top place on the right map, against three others from it (one in each lower class where it can)
    var units = want === 'world' ? markable(want) : valued(want), top = units.filter(function(f){ return m.cls[f.id] === 3; });
    if(!top.length) throw again('no top class');
    var key = pick(r, top), others = [2, 1, 0].map(function(cl){ var l = units.filter(function(f){ return m.cls[f.id] === cl; }); return l.length ? pick(r, l) : null; }).filter(Boolean).slice(0, 3);
    if(others.length < 3) throw again('too few classes on ' + want);
    var opts2 = [[key.name, 'Right. ' + key.name + ' is in the darkest class on Map ' + (k + 1) + ' (' + V.classes[3] + ').']].concat(others.map(function(f){ return [f.name, f.name + ' is in the class ' + lcT(V.classes[m.cls[f.id]]) + ' on Map ' + (k + 1) + '. Find the darkest ' + S.unit + '.']; }));
    var mapOpts = maps.map(function(x, i){ return ['Map ' + (i + 1), i === k ? 'Right. Map ' + (i + 1) + ' is drawn by ' + SCALE_Q[x.bid].unit + ', the units the question asks about.' : 'Map ' + (i + 1) + ' is drawn by ' + SCALE_Q[x.bid].unit + '. The question asks about ' + S.units + '.']; });
    var bigger = want === 'world' ? null : want === 'country-a' ? 'province' : 'neighborhood';
    var infer = want === 'world' ? null : choice('infer', want === 'metro' ? 'Could the Country A map (by province) have answered the question instead?' : 'Could the world map (by country) have answered the question instead?', [
      ['No: one value covers each whole ' + (want === 'metro' ? 'province' : 'country') + ' and hides the ' + bigger + 's in it', 'Right. A larger unit gives one value for everything inside it, so it cannot rank the ' + bigger + 's.'],
      ['Yes: a ' + (want === 'metro' ? 'province' : 'country') + ' value is true of every ' + bigger + ' inside that unit', 'A value for a large unit is an average. The ' + bigger + 's inside it can be far above or below it.'],
      ['Yes: any map of the same measure answers the same questions at every scale', 'The same measure at another scale answers other questions: the units decide what the map can show.'],
      ['No: the larger map has a different legend from this one', 'The legend is the same here. The problem is the size of the units, not the legend.']
    ]);
    var steps = [
      choice('which', 'All three maps show the same invented measure: ' + lcT(V.title) + '. Which map can answer this question? ' + qtext, mapOpts, { fixed: true, correct: k }),
      choice('top', 'Read Map ' + (k + 1) + '. Which of these ' + S.unit + (S.unit === 'country' ? ' names' : 's') + ' is in the highest class?', opts2)
    ];
    if(infer) steps.push(infer);
    return { text: '<p>Three maps of one invented measure, each drawn with different units. The question: <b>' + qtext + '</b></p>', steps: steps,
      solution: ['The question asks about ' + S.units + ', so it needs a map at the ' + S.scale + ' scale: Map ' + (k + 1) + '.', 'On Map ' + (k + 1) + ', ' + key.name + ' is in the darkest class (' + V.classes[3] + ').', 'A map answers questions only at the scale of its units. Larger units hide the differences inside them.'],
      figure: { kind: 'maps', specs: maps.map(function(x){ return x.spec; }) },
      given: { want: want, order: order, top: key.id, vari: V.title } };
  };

  function generate(r, ctx, type){
    var t = type && ctx.types && ctx.types.indexOf(type) > -1 ? type : (ctx.types || [])[0];
    var g = GEN[t];
    if(!g) throw new Error('map-reader: no generator for type "' + t + '"');
    // A draw that cannot be made legible (marks too close, too few places at
    // one end) is drawn again from the same seeded stream.
    var p = null, last = null;
    for(var k = 0; k < 40 && !p; k++){ try{ p = g(r, ctx); }catch(e){ if(!e.retry) throw e; last = e; } }
    if(!p) throw last;
    p.ctx = ctx.id; p.topic = ctx.topic; p.type = t;
    return p;
  }
  /* The bases a set of contexts needs (the page fetches them before a drill). */
  function basesFor(contexts){ var s = { 'country-a': 1 }; (contexts || []).forEach(function(c){ if((c.types || []).indexOf('projection') > -1) s.world = 1; if((c.types || []).indexOf('scale') > -1){ s.world = 1; s.metro = 1; } }); (contexts || []).forEach(function(c){ (c.bases || []).forEach(function(b){ s[b] = 1; }); }); return Object.keys(s); }

  M.register('mapReader', { travelRings: travelRings, CAP_STAR: CAP_STAR, roadSpeed: roadSpeed,
    TYPES: TYPES, KINDS: KINDS, KIND_ORDER: KIND_ORDER, RATE_VARS: RATE_VARS, LETTERS: LETTERS, NO_DATA: NO_DATA,
    setBases: setBases, base: base, inside: inside, geom: geom, valued: valued, markable: markable, legibleMarks: legibleMarks,
    dataset: dataset, exploreSpec: exploreSpec, cartogram: cartogram, densityClass: densityClass, basesFor: basesFor, lineIndexAt: lineIndexAt, nf: nf,
    PROJS: PROJS, PROJ_ORDER: PROJ_ORDER, project: project, worldLL: worldLL, projBox: projBox, fitBox: fitBox, drawnArea: drawnArea, AFRICA: AFRICA,
    tissot: tissot, greatCircle: greatCircle, ROUTE: ROUTE, bend: bend, graticule: graticule, worldSvg: worldSvg, eeInverse: eeInverse, eeForward: eeForward,
    SCALE_Q: SCALE_Q, trendClasses: trendClasses,
    generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
