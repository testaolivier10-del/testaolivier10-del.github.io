/* Growth Chart Lab model: DvpMath.growthChartLab (docs/tools-v2-growth-chart-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/developmentalpsychology-tool-checks/growth-chart-lab.mjs) and the
   test run this code.

   WHO Child Growth Standards (2006), monthly L, M, S from birth to 12 months, copied from the percentile tables on who.int
   (wfa-boys-0-5, wfa-girls-0-5, lfa-boys-0-2, lfa-girls-0-2). value = M (1 + L S z)^(1/L); percentile = 100 F(z).
     value(meas, sex, month, pct)   kg or cm at a percentile. meas 'w' | 'l', sex 'g' | 'b'. Between months L, M, S are straight lines
     pct(meas, sex, month, x)       and back
   A path is six whole percentiles, one for each visit in VISITS (months 0, 2, 4, 6, 9, 12).
     read(path)                     { kind, look, spaces, from, to, ... }: does it hold its place? NICE NG75 1.2.1: a question, no diagnosis
     line(o), PRESETS, generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.DvpMath;
  if(!M) return;
  var LMS = {
    w: {
      b: [[0.3487, 3.3464, 0.14602], [0.2297, 4.4709, 0.13395], [0.1970, 5.5675, 0.12385], [0.1738, 6.3762, 0.11727], [0.1553, 7.0023, 0.11316], [0.1395, 7.5105, 0.11080], [0.1257, 7.9340, 0.10958], [0.1134, 8.2970, 0.10902], [0.1021, 8.6151, 0.10882], [0.0917, 8.9014, 0.10881], [0.0820, 9.1649, 0.10891], [0.0730, 9.4122, 0.10906], [0.0644, 9.6479, 0.10925]],
      g: [[0.3809, 3.2322, 0.14171], [0.1714, 4.1873, 0.13724], [0.0962, 5.1282, 0.13000], [0.0402, 5.8458, 0.12619], [-0.0050, 6.4237, 0.12402], [-0.0430, 6.8985, 0.12274], [-0.0756, 7.2970, 0.12204], [-0.1039, 7.6422, 0.12178], [-0.1288, 7.9487, 0.12181], [-0.1507, 8.2254, 0.12199], [-0.1700, 8.4800, 0.12223], [-0.1872, 8.7192, 0.12247], [-0.2024, 8.9481, 0.12268]]
    },
    l: {
      b: [[1, 49.8842, 0.03795], [1, 54.7244, 0.03557], [1, 58.4249, 0.03424], [1, 61.4292, 0.03328], [1, 63.8860, 0.03257], [1, 65.9026, 0.03204], [1, 67.6236, 0.03165], [1, 69.1645, 0.03139], [1, 70.5994, 0.03124], [1, 71.9687, 0.03117], [1, 73.2812, 0.03118], [1, 74.5388, 0.03125], [1, 75.7488, 0.03137]],
      g: [[1, 49.1477, 0.03790], [1, 53.6872, 0.03640], [1, 57.0673, 0.03568], [1, 59.8029, 0.03520], [1, 62.0899, 0.03486], [1, 64.0301, 0.03463], [1, 65.7311, 0.03448], [1, 67.2873, 0.03441], [1, 68.7498, 0.03440], [1, 70.1435, 0.03444], [1, 71.4818, 0.03452], [1, 72.7710, 0.03464], [1, 74.0150, 0.03479]]
    }
  };
  var VISITS = [0, 2, 4, 6, 9, 12], CURVES = [3, 15, 50, 85, 97], SPACE = 2 / 3, LOW = 1, HIGH = 99;
  var UNIT = { w: 'kg', l: 'cm' }, NAME = { w: 'weight', l: 'length' };

  /* ---- the normal curve and back */
  function phi(z){ // Abramowitz and Stegun 7.1.26 on erf, good to about 1e-7
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 + y / 2 : 0.5 - y / 2;
  }
  var ZP = {};
  function z(p){ // percentile (0 to 100) to z, by halving; the whole ones are kept
    if(ZP[p] != null) return ZP[p];
    if(p === 50) return (ZP[p] = 0);
    var q = p / 100, a = -5, b = 5, m; for(var i = 0; i < 48; i++){ m = (a + b) / 2; if(phi(m) < q) a = m; else b = m; }
    m = (a + b) / 2; if(p === Math.round(p)) ZP[p] = m; return m;
  }
  function lms(meas, sex, month){
    var T = LMS[meas][sex], m = Math.max(0, Math.min(12, month)), i = Math.min(11, Math.floor(m)), t = m - i, a = T[i], b = T[i + 1];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function atZ(meas, sex, month, zz){ var q = lms(meas, sex, month); return Math.abs(q[0]) < 1e-6 ? q[1] * Math.exp(q[2] * zz) : q[1] * Math.pow(1 + q[0] * q[2] * zz, 1 / q[0]); }
  function value(meas, sex, month, pct){ return atZ(meas, sex, month, z(pct)); }
  function zOf(meas, sex, month, x){ var q = lms(meas, sex, month); return Math.abs(q[0]) < 1e-6 ? Math.log(x / q[1]) / q[2] : (Math.pow(x / q[1], q[0]) - 1) / (q[0] * q[2]); }
  function pct(meas, sex, month, x){ return 100 * phi(zOf(meas, sex, month, x)); }
  /* the percentile of a path at any month: a straight line in z between two visits */
  function along(path, month){
    if(month <= 0) return path[0]; if(month >= 12) return path[5];
    for(var i = 1; i < 6; i++) if(month <= VISITS[i]){ var t = (month - VISITS[i - 1]) / (VISITS[i] - VISITS[i - 1]); return t === 1 ? path[i] : t === 0 ? path[i - 1] : 100 * phi(z(path[i - 1]) + (z(path[i]) - z(path[i - 1])) * t); }
  }

  /* ---- reading a path. A centile space is the gap between two lines on the UK charts, two thirds of an SD.
     NICE NG75, 1.2.1: think about faltering growth when weight falls 1 space or more (birth weight below the 9th), 2 or more (9th to
     91st), 3 or more (above the 91st), or when it is now below the 2nd. The fall is taken from the highest visit so far. */
  function need(birth){ return birth < 9 ? 1 : birth > 91 ? 3 : 2; }
  function read(path){
    var n = path.length - 1, zs = path.map(z), end = zs[n], hi = 0, i, j, fell = false, N = need(path[0]);
    for(i = 1; i < n; i++) if(zs[i] > zs[hi]) hi = i;
    for(j = 1; j < n; j++) for(i = 0; i < j; i++) if((zs[i] - zs[j]) / SPACE >= N - 1e-9) fell = true;
    var drop = n ? Math.max(0, zs[hi] - end) : 0, spaces = drop / SPACE, lowest = Math.min.apply(null, zs), range = Math.max.apply(null, zs) - lowest, rise = end - zs[0];
    // one inner dot far from both neighbours while all the others hold their place: more likely the scale than the baby
    var odd = -1; for(i = 1; i < n; i++){ var d1 = zs[i] - zs[i - 1], d2 = zs[i] - zs[i + 1], rest = zs.filter(function(v, q){ return q !== i; }); if(d1 * d2 > 0 && Math.min(Math.abs(d1), Math.abs(d2)) >= 0.75 && Math.max.apply(null, rest) - Math.min.apply(null, rest) < 0.4) odd = i; }
    var o = { odd: odd, need: N, spaces: spaces, hi: hi, from: path[hi], to: path[n], birth: path[0], n: n, rise: rise, fell: fell };
    o.look = path[n] < 2 || (odd < 0 && n > 0 && spaces >= N - 1e-9);
    o.kind = !n ? 'one' : path[n] < 2 ? 'low' : odd >= 0 ? 'odd' : o.look ? 'fall' : fell ? 'back' : range < SPACE ? 'steady' : rise >= 2 * SPACE ? 'climb' : n >= 4 && Math.abs(zs[3] - end) < 0.4 && Math.abs(rise) >= SPACE ? 'settle' : 'shift';
    return o;
  }

  /* ---- words */
  function ord(p){ var a = p % 100, b = p % 10; return p + (a > 10 && a < 14 ? 'th' : b === 1 ? 'st' : b === 2 ? 'nd' : b === 3 ? 'rd' : 'th'); }
  function f1(v){ return M.fixed(v, 1); }
  function show(meas, v){ return f1(v) + ' ' + UNIT[meas]; }
  function when(m){ return m === 0 ? 'at birth' : 'at ' + m + (m === 1 ? ' month' : ' months'); }
  function less(meas, n){ return meas === 'w' ? (n === 1 ? 'weighs less' : 'weigh less') : (n === 1 ? 'is shorter' : 'are shorter'); }
  function more(meas, n){ return meas === 'w' ? (n === 1 ? 'weighs more' : 'weigh more') : (n === 1 ? 'is longer' : 'are longer'); }
  /* the line under the picture, in plain sentences: the place now, then the path. [[role|words]] takes the color of the idea.
     o: { name, sex, meas, month, p, path, did: { i, from } | null } (did: the dot the student moved, and where it was) */
  function line(o){
    var r = read(o.path), she = o.sex === 'g' ? 'she' : 'he', her = o.sex === 'g' ? 'her' : 'his', them = o.sex === 'g' ? 'her' : 'him', kids = o.sex === 'g' ? 'girls' : 'boys', w = o.meas === 'w', d = o.did, up = d && o.p > d.from, few = (o.p <= 15 ? 'only ' : '');
    var than = '[[less|' + o.p + ' of 100]] ' + kids + ' ' + her + ' age ' + less(o.meas, o.p) + ' than ' + them + '.';
    var first = d && o.p !== d.from ? 'You made ' + o.name + ' ' + (w ? (up ? 'heavier' : 'lighter') : up ? 'longer' : 'shorter') + ' ' + when(o.month) + ', so now ' + few + than : cap(when(o.month)) + ' ' + o.name + ' is ' + (w ? 'heavier' : 'longer') + ' than ' + few + '[[less|' + o.p + ' of 100]] ' + kids + ' ' + her + ' age.';
    var ask = ' That is a question for the nurse, not a diagnosis.', to = 'from the ' + ord(r.birth) + ' to the ' + ord(r.to);
    return first + ' ' + { one: r.to < 2 ? 'Below the 2nd percentile a [[path|closer look]] is due.' + ask : 'One dot is only a place. [[path|The next visit starts a path]].', steady: 'The path [[path|keeps its place]], and that is steady growth.', settle: 'The path [[path|moved ' + to + ']] early on and then stayed.', shift: 'The path [[path|shifted ' + to + ']]. The next visits will show more.', climb: 'The path [[path|climbed ' + to + ']]. Catching up is one reason for that.', odd: 'Only [[path|the dot ' + when(VISITS[Math.max(0, r.odd)]) + ' stands out]], so a nurse would measure again first.', back: 'The path [[path|fell and came back to the ' + ord(r.to) + ']]: catch-up growth.', fall: 'But the path [[path|fell from the ' + ord(r.from) + ' to the ' + ord(r.to) + ']].' + ask, low: 'The last dot is [[path|below the 2nd percentile]].' + ask }[r.kind];
  }
  function takeaway(kind, meas){
    return { steady: 'A low or high place is not a mark. This path keeps its place, and that is what steady growth looks like.', settle: 'Size at birth reflects the pregnancy. Many healthy babies then move toward their own line and stay there.', odd: 'One dot stands out from a steady path. Weigh and measure again: a wriggling baby or a full diaper can move a dot.', shift: 'Small moves up and down are part of growing. The next visits show where the path goes.', climb: 'A climb has a reason too. After a small start or an illness it is often catch-up growth.', back: 'The illness cost places in line. The path came back: catch-up growth.', fall: 'No single dot here is a problem. The fall is what a nurse asks about: food, illness, feeding.', low: 'Below the 2nd percentile a nurse takes a closer look, whatever the path. It is still a question, not a diagnosis.' }[kind];
  }
  var PRESETS = [
    { id: 'small', label: 'Small and steady', short: 'Small', name: 'Noor', sex: 'g', w: [9, 8, 7, 8, 9, 8], l: [13, 12, 11, 12, 13, 12] },
    { id: 'big', label: 'Big and steady', short: 'Big', name: 'Tomas', sex: 'b', w: [90, 92, 91, 90, 92, 91], l: [86, 88, 87, 88, 86, 87] },
    { id: 'down', label: 'Crossing down', short: 'Down', name: 'Ines', sex: 'g', w: [72, 70, 56, 41, 18, 6], l: [66, 65, 64, 63, 61, 60] },
    { id: 'back', label: 'After an illness', short: 'Illness', name: 'Luca', sex: 'b', w: [60, 62, 60, 14, 38, 57], l: [58, 57, 57, 50, 51, 55] },
    { id: 'settle', label: 'Settling in', short: 'Settling', name: 'Ada', sex: 'g', w: [88, 75, 62, 54, 52, 53], l: [72, 66, 60, 57, 56, 56] }
  ];

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'rank', label: 'Place in line' }, { value: 'mean', label: 'What it means' }, { value: 'path', label: 'Which path?' }, { value: 'both', label: 'Weight and length' }, { value: 'read', label: 'Read the chart' }, { value: 'make', label: 'Draw the path' }];
  var TOPIC = 'infant-growth';
  var GIRLS = ['Mila', 'Aisha', 'Sofia', 'Keiko', 'Zuri', 'Hedda', 'Priya', 'Lena', 'Marisol', 'Ngozi'], BOYS = ['Omar', 'Felix', 'Mateo', 'Kofi', 'Ravi', 'Emil', 'Haru', 'Diego', 'Jonas', 'Tariq'];
  function kid(r, not){ for(;;){ var sex = r.pick(['g', 'b']), n = r.pick(sex === 'g' ? GIRLS : BOYS); if(n !== not) return { name: n, sex: sex, he: sex === 'g' ? 'she' : 'he', his: sex === 'g' ? 'her' : 'his', him: sex === 'g' ? 'her' : 'him' }; } }
  function peers(k){ return k.sex === 'g' ? 'girls' : 'boys'; }
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  function slips(key, list, tol){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.2 * tol; }); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function choose(r, right, bad){ // [text, why] each; the right one is 'ok'
    var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; });
    return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' };
  }
  function mix(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function snap(p){ return Math.max(LOW, Math.min(HIGH, Math.round(p))); }
  function shift(p, dz){ return snap(100 * phi(z(p) + dz)); }
  function wob(r, s){ return (r() - 0.5) * 2 * s; }

  /* ---- made up paths of a known kind, clear of every limit */
  function makePath(r, kind){
    for(var g = 0; g < 3000; g++){
      var p, a, b, o;
      if(kind === 'low' || kind === 'mid' || kind === 'high'){ a = kind === 'low' ? r.int(5, 13) : kind === 'mid' ? r.int(28, 72) : r.int(87, 95); p = VISITS.map(function(){ return shift(a, wob(r, 0.09)); }); }
      else if(kind === 'settle'){ a = r.int(80, 90); b = r.int(48, 58); p = [0, 0.4, 0.75, 1, 1, 1].map(function(t){ return shift(50, z(a) + (z(b) - z(a)) * t + wob(r, 0.05)); }); }
      else if(kind === 'up'){ a = r.int(12, 20); b = r.int(42, 55); p = [0, 0.4, 0.75, 1, 1, 1].map(function(t){ return shift(50, z(a) + (z(b) - z(a)) * t + wob(r, 0.05)); }); }
      else if(kind === 'fall'){ a = r.int(45, 85); b = r.int(3, 9); var k = r.int(1, 2); p = VISITS.map(function(m, i){ var t = i <= k ? 0 : (m - VISITS[k]) / (12 - VISITS[k]); return shift(50, z(a) + (z(b) - z(a)) * t + wob(r, 0.05)); }); }
      else if(kind === 'back'){ a = r.int(50, 75); b = r.int(5, 10); var v = r.int(2, 3); p = VISITS.map(function(m, i){ return shift(a, wob(r, 0.05) + (i === v ? z(b) - z(a) : i === v + 1 ? (z(b) - z(a)) * 0.45 : 0)); }); }
      o = read(p); if(kind === 'fall' ? o.look && o.spaces >= o.need + 0.35 && p[5] >= 2 : kind === 'back' ? o.kind === 'back' && o.spaces < 0.5 : !o.look && o.spaces <= o.need - 0.25 && o.kind === { settle: 'settle', up: o.kind, low: 'steady', mid: 'steady', high: 'steady' }[kind]) return p;
    }
    throw new Error('growth-chart-lab: no path of kind ' + kind);
  }
  function pathWords(p){ return VISITS.map(function(m, i){ return (m ? m + ' months' : 'birth') + ' ' + ord(p[i]); }).join(', '); }

  var GEN = {
    rank: function(r){
      var N = r.pick([20, 25, 40, 50]), step = 100 / N, k, P, m = r.pick(['w', 'w', 'l']), A = kid(r), mo = r.pick([2, 4, 6, 9, 12]), ask = r.pick(['less', 'more', 'pct', 'pct', 'between']);
      do { k = r.int(1, N - 1); P = k * step; } while(Math.abs(P - 50) < 6 || k === P || P !== Math.round(P));
      var ln = 'Picture ' + N + ' other ' + peers(A) + ', all ' + mo + ' months old, in line from ' + (m === 'w' ? 'lightest to heaviest' : 'shortest to longest') + '. ', o = { view: 'line', N: N, meas: m, sex: A.sex, month: mo, name: A.name, ask: ask, tol: 0.45, practice: '4', level: 'apply', diff: ask === 'between' ? 3 : 2, unit: ask === 'pct' ? 'percentile' : 'babies', todo: ask === 'pct' ? 'Give a number from 1 to 99.' : 'Give a whole number.' };
      if(ask === 'less' || ask === 'more'){
        var key = ask === 'less' ? k : N - k; o.k = k; o.key = key;
        o.text = ln + A.name + ' is at the ' + ord(P) + ' percentile. About how many of the ' + N + ' ' + (ask === 'less' ? less(m, 2) : more(m, 2)) + ' than ' + A.name + '?';
        o.slips = slips(key, [{ value: P, why: 'That would fit a line of 100. Here the line has ' + N + '.' }, { value: 100 - P, why: 'That would fit a line of 100. Here the line has ' + N + '.' }, { value: N - key, why: 'Those are the ones on the other side of ' + A.name + ' in line.' }], o.tol);
        o.hints = ['The percentile is the share of the line that ' + less(m, 1) + '.', ord(P) + ' percentile: ' + P + ' of every 100 ' + less(m, 2) + '. Take that share of ' + N + '.'];
        o.solution = [P + ' of every 100 ' + less(m, 2) + ' than ' + A.name + '.', 'Of ' + N + ': ' + P + ' / 100 × ' + N + ' = ' + k + '.'].concat(ask === 'more' ? ['The rest ' + more(m, 2) + ': ' + N + ' − ' + k + ' = ' + (N - k) + '.'] : []);
      } else if(ask === 'pct'){
        var flip = r() < 0.4; o.k = k; o.key = P;
        o.text = ln + (flip ? (N - k) + ' of them ' + more(m, N - k) : k + ' of them ' + less(m, k)) + ' than ' + A.name + '. At about which percentile is ' + A.name + '?';
        o.slips = slips(P, [{ value: k, why: 'That is ' + A.his + ' place in a line of ' + N + '. A percentile asks for the same place in a line of 100.' }, { value: 100 - P, why: 'A percentile counts the babies who ' + less(m, 2) + ', not those who ' + more(m, 2) + '.' }, { value: N - k, why: 'A percentile counts out of 100, and it counts those who ' + less(m, 2) + '.' }], o.tol);
        o.hints = [flip ? 'First find how many ' + less(m, 2) + '.' : 'Imagine the same line with 100 babies.', k + ' of ' + N + ' ' + less(m, k) + '. How many would that be out of 100?'];
        o.solution = (flip ? ['Those who ' + less(m, 2) + ': ' + N + ' − ' + (N - k) + ' = ' + k + '.'] : []).concat([k + ' / ' + N + ' = ' + M.fixed(k / N, 2) + ', so ' + P + ' of every 100 ' + less(m, 2) + '.', A.name + ' is at about the ' + ord(P) + ' percentile.']);
      } else {
        var B = kid(r, A.name), k2; B.sex = A.sex; for(var g = 0; B.name === A.name || (A.sex === 'g' ? GIRLS : BOYS).indexOf(B.name) < 0; g++) B.name = r.pick(A.sex === 'g' ? GIRLS : BOYS);
        do { k2 = r.int(1, N - 1); } while((k2 * step) % 1 || Math.abs(k2 - k) < 3 || (k2 - k) * step === Math.abs(k2 - k)); var lo = Math.min(k, k2), hi = Math.max(k, k2); o.k = lo; o.k2 = hi; o.name2 = B.name; o.key = hi - lo;
        o.text = ln + A.name + ' is at the ' + ord(lo * step) + ' percentile and ' + B.name + ' at the ' + ord(hi * step) + '. About how many of the ' + N + ' are between the two?';
        o.slips = slips(o.key, [{ value: (hi - lo) * step, why: 'That is the gap in a line of 100. Here the line has ' + N + '.' }, { value: hi, why: 'That counts everyone before ' + B.name + '. Take away those before ' + A.name + '.' }, { value: lo, why: 'That counts those before ' + A.name + '. You want the ones from there to ' + B.name + '.' }], o.tol);
        o.hints = ['Find each baby’s place in a line of ' + N + '.', A.name + ' has ' + lo + ' babies before ' + A.him + '. Do the same for ' + B.name + '.'];
        o.solution = ['Before ' + A.name + ': ' + lo * step + ' / 100 × ' + N + ' = ' + lo + '.', 'Before ' + B.name + ': ' + hi * step + ' / 100 × ' + N + ' = ' + hi + '.', 'Between them: ' + hi + ' − ' + lo + ' = ' + (hi - lo) + '.'];
      }
      return base('rank', o);
    },

    mean: function(r){
      for(;;){
        var id = r.pick(['say', 'say', 'same', 'aim', 'twice', 'sexes', 'ages', 'one']), A = kid(r), m = r.pick(['w', 'l']), mo = r.pick([2, 4, 6, 9, 12]), P = r.int(4, 96), o = { id: id, meas: m, sex: A.sex, month: mo, name: A.name, practice: '1', level: 'apply', diff: 2, view: 'line', N: 100 }, c, x, y;
        if(id === 'say'){
          if(Math.abs(P - 50) < 8) continue; o.k = P; o.text = A.name + ' is ' + mo + ' months old and at the ' + ord(P) + ' percentile for ' + NAME[m] + '. What does that say?';
          c = choose(r, 'About ' + P + ' of 100 ' + peers(A) + ' of ' + A.his + ' age ' + less(m, P), [
            [cap(A.he) + ' has ' + P + '% of the ' + NAME[m] + ' ' + A.he + ' should have', 'That reads it as a percent. A percentile is a place in line, not a part of an ideal ' + NAME[m] + '.'],
            ['About ' + (100 - P) + ' of 100 ' + peers(A) + ' of ' + A.his + ' age ' + less(m, 100 - P), 'That turns the line around. The percentile counts the ones who ' + less(m, 2) + '.'],
            [cap(A.his) + ' ' + NAME[m] + ' has gone up by ' + P + '% since birth', 'A percentile compares ' + A.name + ' with others today. It says nothing about the gain since birth.'],
            [cap(A.his) + ' growth gets ' + P + ' points out of 100', 'It is not a grade. Healthy babies stand at every place in the line.']]);
          o.hints = ['Think of 100 ' + peers(A) + ' of the same age in line by ' + NAME[m] + '.', 'The percentile counts the babies on one side of ' + A.name + '. Which side?'];
          o.solution = ['A percentile is a place in line among babies of the same age and sex.', P + ' ' + less(m, P) + ' and about ' + (100 - P) + ' ' + more(m, 100 - P) + '.'];
        } else if(id === 'same'){
          var a = r.int(1, 3), b = r.int(a + 1, 5), va = value(m, A.sex, VISITS[a], P), vb = value(m, A.sex, VISITS[b], P); o.view = 'chart'; o.paths = [{ p: [P, P, P, P, P, P], only: [a, b], name: A.name }];
          o.text = A.name + ' is at the ' + ord(P) + ' percentile for ' + NAME[m] + ' at ' + VISITS[a] + ' months, and at the ' + ord(P) + ' again at ' + VISITS[b] + ' months. What happened in between?';
          c = choose(r, cap(A.he) + ' grew, and kept ' + A.his + ' place in line', [
            [cap(A.he) + ' did not ' + (m === 'w' ? 'gain any weight' : 'get any longer'), 'The line itself grew. To keep the same place, ' + A.name + ' had to grow along with it.'],
            [cap(A.he) + ' grew by ' + P + '%', 'The ' + ord(P) + ' percentile is a place, not an amount of growth.'],
            [cap(A.he) + ' grew more slowly than most babies', 'Then other babies would have passed ' + A.him + ', and the percentile would be lower.'],
            ['Nothing can be said, because ' + A.he + ' is older now', 'The chart compares babies of the same age each time, so the two places can be compared.']]);
          o.hints = ['The curves on the chart climb. What does it take to stay on one?', 'All the other babies grew as well.'];
          o.solution = [cap(NAME[m]) + ' at ' + VISITS[a] + ' months: ' + show(m, va) + '. At ' + VISITS[b] + ' months: ' + show(m, vb) + '.', 'The place is the same because the other babies grew as well.'];
        } else if(id === 'aim'){
          P = r.int(6, 24); o.k = P; m = o.meas = 'w'; o.text = A.name + ' has been near the ' + ord(P) + ' percentile for weight at every visit. ' + r.pick(['A grandparent', 'A parent', 'A neighbor']) + ' says ' + A.he + ' should be fed more until ' + A.he + ' reaches the 50th. What is the best reply?'; o.practice = '2';
          c = choose(r, 'The 50th is not a goal. ' + A.name + ' keeps ' + A.his + ' own place, and half of healthy babies are below it', [
            ['Right, the 50th is the healthy weight for this age', 'The 50th is the middle of a line of healthy babies. Half of them are below it.'],
            ['Right, but only up to the 40th, to be safe', 'No percentile is a target. What counts is that the path keeps its place.'],
            ['No, because a lower percentile is healthier than a higher one', 'Neither end of the line is better. Healthy babies stand at every place.'],
            ['No, because babies on the chart are not healthy ones', 'The WHO curves come from healthy babies who grew up in good conditions.']]);
          o.hints = ['Who stands in that line of 100?', 'How many healthy babies have to be below the 50th percentile?'];
          o.solution = ['The curves are drawn from healthy babies, and by definition half of them are below the 50th.', 'The path is steady, so there is nothing in it to correct.'];
        } else if(id === 'twice'){
          P = r.pick([10, 15, 20, 25, 30, 35, 40, 45]); var P2 = 2 * P, B = kid(r, A.name); for(; (A.sex === 'g' ? GIRLS : BOYS).indexOf(B.name) < 0 || B.name === A.name;) B.name = r.pick(A.sex === 'g' ? GIRLS : BOYS); x = value(m, A.sex, mo, P); y = value(m, A.sex, mo, P2); o.view = 'chart'; o.paths = [{ p: [P, P, P, P, P, P], only: [VISITS.indexOf(mo)], name: A.name }, { p: [P2, P2, P2, P2, P2, P2], only: [VISITS.indexOf(mo)], name: B.name }];
          o.text = 'Two ' + peers(A) + ' are ' + mo + ' months old. ' + A.name + ' is at the ' + ord(P) + ' percentile for ' + NAME[m] + ', ' + B.name + ' at the ' + ord(P2) + '. How do their ' + (m === 'w' ? 'weights' : 'lengths') + ' compare?'; o.practice = '4';
          c = choose(r, B.name + ' ' + (m === 'w' ? 'weighs a little more' : 'is a little longer') + ': about ' + show(m, y) + ' against ' + f1(x), [
            [B.name + ' ' + (m === 'w' ? 'weighs' : 'is') + ' twice as ' + (m === 'w' ? 'much' : 'long'), 'The places in line are ' + P + ' and ' + P2 + '. Read the ' + NAME[m] + ' itself on the left of the chart.'],
            [B.name + ' ' + (m === 'w' ? 'weighs' : 'is') + ' ' + P + '% ' + (m === 'w' ? 'more' : 'longer'), 'The gap between two percentiles is a number of babies, not a percent of ' + NAME[m] + '.'],
            [A.name + ' ' + (m === 'w' ? 'weighs a little more' : 'is a little longer'), 'A higher percentile means farther along the line, toward the ' + (m === 'w' ? 'heavier' : 'longer') + ' babies.'],
            ['They ' + (m === 'w' ? 'weigh' : 'measure') + ' the same, because they are the same age', 'They are the same age, yet they stand at different places in line.']]);
          o.hints = ['A percentile is a place, not a number of ' + (m === 'w' ? 'kilograms' : 'centimeters') + '.', 'Read both dots across to the scale on the left.'];
          o.solution = ['Between the ' + ord(P) + ' and the ' + ord(P2) + ' stand ' + P + ' of 100 babies.', 'Their ' + NAME[m] + 's are close together: ' + f1(x) + ' and ' + show(m, y) + '.'];
        } else if(id === 'sexes'){
          x = Math.round(value(m, 'g', mo, r.int(25, 75)) * 10) / 10; var pg = Math.round(pct(m, 'g', mo, x)), pb = Math.round(pct(m, 'b', mo, x)), gn = r.pick(GIRLS), bn = r.pick(BOYS); if(pg - pb < 8) continue; o.view = 'none'; o.month = mo; o.x = x; o.pg = pg; o.pb = pb; o.practice = '4';
          o.text = gn + ', a girl, and ' + bn + ', a boy, are both ' + mo + ' months old and both ' + (m === 'w' ? 'weigh ' : 'measure ') + show(m, x) + '. Who is at the higher percentile?';
          c = choose(r, gn + ', because girls of this age are a little ' + (m === 'w' ? 'lighter' : 'shorter') + ' on average', [
            [bn + ', because boys grow faster', 'Boys are a little ' + (m === 'w' ? 'heavier' : 'longer') + ' on average. The same ' + NAME[m] + ' puts a boy nearer the start of his line.'],
            ['Neither: the same ' + NAME[m] + ' is the same percentile', 'Each is compared with babies of the same sex, so there are two different lines.'],
            ['Neither: boys and girls share one chart', 'The WHO has separate charts for girls and boys.'],
            [bn + ', because he is at the 50th by definition', 'The 50th is the middle of the line. Nobody is there by definition.']]);
          o.hints = ['Each baby is placed in a line of the same age and sex.', 'Which line is ' + (m === 'w' ? 'heavier' : 'longer') + ' overall? Where does the same ' + NAME[m] + ' land in each?'];
          o.solution = ['Girls’ line: ' + show(m, x) + ' is near the ' + ord(pg) + ' percentile.', 'Boys’ line: ' + show(m, x) + ' is near the ' + ord(pb) + '.'];
        } else if(id === 'ages'){
          var i1 = r.int(1, 3), i2 = i1 + r.int(1, 5 - i1), m1 = VISITS[i1], m2 = VISITS[i2], B2; m = o.meas = 'w'; x = Math.round(value(m, A.sex, m1, r.int(60, 95)) * 10) / 10; var q1 = Math.round(pct(m, A.sex, m1, x)), q2 = Math.round(pct(m, A.sex, m2, x)); if(q2 < 2 || q1 - q2 < 15) continue; o.view = 'none'; o.month = m1; o.m2 = m2; o.x = x; o.q1 = q1; o.q2 = q2; o.practice = '4';
          B2 = r.pick((A.sex === 'g' ? GIRLS : BOYS).filter(function(n){ return n !== A.name; }));
          o.text = 'Two ' + peers(A) + ' weigh ' + show(m, x) + ' each. ' + A.name + ' is ' + m1 + ' months old, ' + B2 + ' is ' + m2 + ' months old. Who is at the higher percentile for weight?';
          c = choose(r, A.name + ', because the line is lighter at ' + m1 + ' months', [
            [B2 + ', because older babies weigh more', 'That is why it is the other way round. Among the heavier ' + m2 + ' month olds, ' + show(m, x) + ' is not much.'],
            ['Both the same, because they weigh the same', 'The percentile compares each one with babies of the same age. These are two different lines.'],
            ['It cannot be known without their birth weights', 'Age, sex and today’s weight are enough for a percentile. Birth weight would tell you about the path.'],
            [B2 + ', because ' + A.he + ' has had more visits', 'The number of visits does not change a place in line.']]);
          o.hints = ['A percentile compares babies of the same age.', 'Picture two lines, one for each age. Which line is heavier?'];
          o.solution = ['At ' + m1 + ' months, ' + show(m, x) + ' is near the ' + ord(q1) + ' percentile.', 'At ' + m2 + ' months the same weight is near the ' + ord(q2) + '.'];
        } else {
          P = r.int(3, 9); m = o.meas = 'w'; o.k = P; o.practice = '6'; mo = o.month = r.pick([2, 4, 6]); o.text = A.name + ' is ' + mo + ' months old and new at the clinic. There are no earlier measurements. ' + cap(A.his) + ' weight is at the ' + ord(P) + ' percentile. What can the nurse say from the chart?';
          c = choose(r, cap(A.he) + ' is small for ' + A.his + ' age. The next visits will show whether ' + A.he + ' keeps this place', [
            [cap(A.his) + ' growth is faltering', 'Faltering is a fall along the way. One dot cannot show a fall.'],
            [cap(A.he) + ' is ill', 'A place in line is not a diagnosis. Some healthy babies are here from birth.'],
            [cap(A.he) + ' is growing well', 'That needs a path as well. One dot cannot show steady growth either.'],
            ['Nothing at all, the chart does not work this early', 'The chart starts at birth. It does show a place in line, but not yet a path.']]);
          o.hints = ['What does one dot show, and what does it leave open?', 'You need two dots or more to see a direction.'];
          o.solution = ['One dot gives a place: about ' + P + ' of 100 weigh less.', 'Steady, falling or climbing can only be seen from the next dots. The nurse will also ask how feeding goes.'];
        }
        o.todo = 'Choose the best answer.'; return base('mean', mix(o, c));
      }
    },

    path: function(r){
      var a = r.pick(['fall', 'fall', 'low', 'high', 'mid', 'settle', 'back', 'up']), b, good = ['low', 'high', 'mid', 'settle', 'back', 'up'];
      if(a === 'fall') b = r() < 0.15 ? 'fall' : r.pick(['low', 'low', 'high', 'settle', 'back']); else b = r() < 0.72 ? 'fall' : r.pick(good.filter(function(k){ return k !== a; }));
      for(;;){
        var sex = r.pick(['g', 'b']), L = sex === 'g' ? GIRLS : BOYS, n1 = r.pick(L), n2 = r.pick(L); if(n1 === n2) continue;
        var pa = makePath(r, a), pb = makePath(r, b); if(VISITS.some(function(m, i){ return i > 3 && Math.abs(z(pa[i]) - z(pb[i])) < 0.35; }) || Math.abs(z(pa[0]) - z(pb[0])) < 0.3) continue; break;
      }
      var la = read(pa).look, lb = read(pb).look, ans = la && lb ? 'both' : la ? 'a' : lb ? 'b' : 'none', K = [a, b], P = [pa, pb], N = [n1, n2];
      var TELL = { fall: function(n, p){ var o = read(p); return n + ' fell from the ' + ord(o.from) + ' to the ' + ord(o.to) + ' percentile. Other babies kept passing. That is a reason for questions.'; }, low: function(n, p){ return n + ' is small and stays near the ' + ord(p[5]) + ' at every visit. A low place that holds is not a warning by itself.'; }, high: function(n, p){ return n + ' stays near the ' + ord(p[5]) + '. A high place that holds is steady growth.'; }, mid: function(n, p){ return n + ' stays near the ' + ord(p[5]) + ' all year.'; }, settle: function(n, p){ return n + ' was born large, moved to about the ' + ord(p[3]) + ' by 6 months and stays there. Places change most in the first months.'; }, up: function(n, p){ return n + ' was born small, climbed to about the ' + ord(p[3]) + ' and holds it. Places change most in the first months.'; }, back: function(n, p){ return n + ' fell and came back to the ' + ord(p[5]) + '. The latest visits show catch-up growth.'; } };
      function tell(i){ return TELL[K[i]](N[i], P[i]); }
      var W = {}, look = [la, lb];
      if(ans !== 'a') W.a = la ? 'Look at ' + n2 + ' as well. That path falls too.' : 'Follow ' + n1 + ' to the last visit. ' + tell(0);
      if(ans !== 'b') W.b = lb ? 'Look at ' + n1 + ' as well. That path falls too.' : 'Follow ' + n2 + ' to the last visit. ' + tell(1);
      if(ans !== 'both') W.both = look[0] ? 'One of them falls. But look at ' + n2 + ' again. ' + tell(1) : look[1] ? 'One of them falls. But look at ' + n1 + ' again. ' + tell(0) : 'Neither path ends in a fall through the curves. A low, high or shifting path can be healthy.';
      if(ans !== 'none') W.none = 'One path crosses one curve after another on its way down and does not come back.';
      return base('path', { view: 'chart', meas: 'w', sex: sex, month: 12, paths: [{ p: pa, name: n1 }, { p: pb, name: n2 }], kinds: K, options: [{ key: 'a', t: n1 }, { key: 'b', t: n2 }, { key: 'both', t: 'Both' }, { key: 'none', t: 'Neither' }], answer: ans, key: ans, whys: W, practice: '4', level: 'analyze', diff: ans === 'none' || ans === 'both' ? 3 : 2,
        text: 'The chart shows the weight of two ' + (sex === 'g' ? 'girls' : 'boys') + ' over their first year. Whose latest path asks for a closer look?', todo: 'A closer look means questions at the clinic, not a diagnosis.',
        hints: ['Ignore how high or low the dots are. Look at the direction.', 'Which path crosses curve after curve on its way down, and is still down at 12 months?'],
        solution: [tell(0), tell(1)] });
    },

    both: function(r){
      var A = kid(r), k = r.pick(['thin', 'thin', 'slow', 'small', 'long', 'dip']), w, l, g;
      for(g = 0; g < 4000; g++){
        if(k === 'thin'){ w = makePath(r, 'fall'); l = makePath(r, 'mid'); if(Math.abs(z(w[0]) - z(l[0])) < 0.6) break; }
        else if(k === 'slow'){ w = makePath(r, 'fall'); var a = r.int(42, 60), b = r.int(8, 13); l = [0, 0, 0, 0.25, 0.65, 1].map(function(t){ return shift(50, z(a) + (z(b) - z(a)) * t + wob(r, 0.04)); }); break; }
        else if(k === 'small'){ w = makePath(r, 'low'); l = makePath(r, 'low'); break; }
        else if(k === 'long'){ w = makePath(r, 'mid').map(function(p){ return shift(p, -0.75); }); l = makePath(r, 'high'); if(read(w).kind === 'steady' && w[5] < 30 && w[5] > 10) break; }
        else { w = makePath(r, 'back'); l = makePath(r, 'mid'); if(Math.abs(z(w[0]) - z(l[0])) < 0.5) break; }
      }
      var S = { thin: 'Weight is falling and length is not. ' + cap(A.he) + ' is getting thinner', slow: 'Weight fell first, and length has begun to fall too', small: 'A small baby. Both paths keep their place', long: 'Long and light. Both paths keep their place', dip: 'Weight fell for a time and came back. Length held' };
      var Y = { thin: 'For that, weight has to end far below where it began while length holds.', slow: 'For that, both paths have to end far below where they began.', small: 'For that, both paths have to run low from the start and hold.', long: 'For that, length has to run high and weight low, both level.', dip: 'For that, weight has to go down and come back up.' };
      var keys = ['thin', 'slow', 'small', 'long', 'dip'], opts = [k].concat(M.shuffle(r, keys.filter(function(x){ return x !== k; })).slice(0, 3)), W = {}; opts.slice(1).forEach(function(x){ W[x] = Y[x] + ' Check where each path starts and ends.'; });
      var NEXT = { thin: 'Slow weight comes first. The nurse asks about food, illness and how feeding goes.', slow: 'Length follows weight when the hard time lasts. This one needs a closer look soon.', small: 'Small at birth and small now, with no fall. Nothing in the paths asks for more than the usual visits.', long: 'The two percentiles do not have to match. Neither path falls.', dip: 'This is what catch-up growth looks like, for example after an illness.' }[k];
      return base('both', { view: 'two', meas: 'w', sex: A.sex, month: 12, name: A.name, w: w, l: l, kind: k, options: M.shuffle(r, opts.map(function(x){ return { key: x, t: S[x] }; })), answer: k, key: k, whys: W, practice: '4', level: 'analyze', diff: 3,
        text: 'Two charts for ' + A.name + ': weight and length. What do they say together?', todo: 'Read each path from birth to 12 months, then combine them.',
        hints: ['Take one chart at a time. Does the path hold its place, fall, or fall and return?', 'Weight went from the ' + ord(w[0]) + ' to the ' + ord(w[5]) + '. Now do the same for length.'],
        solution: ['Weight: ' + pathWords(w) + '.', 'Length: ' + pathWords(l) + '.', NEXT] });
    },

    read: function(r){
      var A = kid(r), m = r.pick(['w', 'w', 'l']), i = r.int(1, 5), mo = VISITS[i], P = r.pick(CURVES), ask = r.pick(['val', 'val', 'curve', 'more', 'gain']), v = value(m, A.sex, mo, P), o = { view: 'chart', meas: m, sex: A.sex, month: mo, name: A.name, ask: ask, practice: '4', level: 'recall', diff: 1 };
      if(ask === 'val'){
        P = r.int(6, 94); v = value(m, A.sex, mo, P); o.P = P; o.key = v; o.tol = m === 'w' ? 0.35 : 1.3; o.unit = UNIT[m]; o.paths = [{ p: [P, P, P, P, P, P], only: [i], name: A.name }];
        o.text = 'The dot is ' + A.name + ' at one visit. ' + (m === 'w' ? 'How much does ' + A.he + ' weigh?' : 'How long is ' + A.he + '?'); o.todo = 'Read across to the scale on the left. Close is good enough.';
        o.slips = slips(v, [{ value: mo, why: 'That is the age, read from the bottom. The ' + NAME[m] + ' is on the left.' }, { value: value(m, A.sex, mo, 50), why: 'That is the 50th percentile at this age. Read the dot itself.' }], o.tol);
        o.hints = ['Go from the dot straight to the left.', 'The dot is ' + (v > value(m, A.sex, mo, 50) ? 'above' : 'below') + ' the 50th curve, which is at about ' + show(m, value(m, A.sex, mo, 50)) + ' here.'];
        o.solution = ['Age on the bottom: ' + mo + ' months.', 'Straight left from the dot: about ' + show(m, v) + '. That is near the ' + ord(P) + ' percentile.'];
      } else if(ask === 'gain'){
        var j, P1, P0, a, p = [50, 50, 50, 50, 50, 50]; do { j = r.int(0, i - 1); P1 = r.int(15, 85); P0 = r.int(15, 85); a = value(m, A.sex, VISITS[j], P0); v = value(m, A.sex, mo, P1); } while(v - a < (m === 'w' ? 1 : 4)); p[j] = P0; p[i] = P1; o.key = v - a; o.tol = m === 'w' ? 0.6 : 2.2; o.unit = UNIT[m]; o.paths = [{ p: p, only: [j, i], name: A.name }]; o.level = 'apply'; o.diff = 2;
        o.text = 'Two visits of ' + A.name + '. How much ' + (m === 'w' ? 'weight did ' + A.he + ' gain' : 'longer did ' + A.he + ' get') + ' from one to the other?'; o.todo = 'Read both dots on the left, then subtract. Close is good enough.';
        o.slips = slips(o.key, [{ value: v, why: 'That is the ' + NAME[m] + ' at the later visit. Take away the earlier one.' }, { value: P1 - P0, why: 'That is the change in place. The question asks for ' + UNIT[m] + '.' }, { value: mo - VISITS[j], why: 'That is the number of months between the visits.' }], o.tol);
        o.hints = ['Read each dot across to the left.', 'The later dot is at about ' + show(m, v) + '.']; o.solution = [cap(when(VISITS[j])) + ': about ' + show(m, a) + '. ' + cap(when(mo)) + ': about ' + show(m, v) + '.', 'Difference: ' + f1(v) + ' − ' + f1(a) + ' = about ' + show(m, v - a) + '.'];
      } else if(ask === 'curve'){
        o.P = P; o.paths = [{ p: [P, P, P, P, P, P], only: [i], name: A.name }]; o.text = A.name + ' is ' + mo + ' months old. At which percentile for ' + NAME[m] + ' is ' + A.he + '?'; o.todo = 'Follow the curve to its label.';
        var bad = CURVES.filter(function(c){ return c !== P; }), bk = M.shuffle(r, bad).slice(0, 3), W = {}; bk.forEach(function(c){ W['c' + c] = 'Follow the curve from the dot to its end. The ' + ord(c) + ' runs ' + (c > P ? 'above' : 'below') + ' the dot.'; });
        o.options = [P].concat(bk).sort(function(x, y){ return x - y; }).map(function(c){ return { key: 'c' + c, t: ord(c) }; }); o.answer = o.key = 'c' + P; o.whys = W; o.hints = ['The dot sits on one of the curves.', 'Each curve carries its percentile at the right end.']; o.solution = ['The dot is on the curve marked ' + ord(P) + '.', 'About ' + P + ' of 100 ' + peers(A) + ' of ' + mo + ' months ' + less(m, P) + '.'];
      } else {
        o.P = P; o.paths = [{ p: [P, P, P, P, P, P], only: [i], name: A.name }]; o.key = 100 - P; o.tol = 1.05; o.unit = 'of 100'; o.level = 'apply'; o.diff = 2; o.text = A.name + ' is ' + mo + ' months old. Of 100 ' + peers(A) + ' that age, about how many ' + more(m, 2) + '?'; o.todo = 'Find the curve first.';
        o.slips = P === 50 ? [] : slips(100 - P, [{ value: P, why: 'That is how many ' + less(m, 2) + '. The question asks for the other side of the line.' }], o.tol);
        o.hints = ['Which curve is the dot on?', 'The ' + ord(P) + ' percentile: ' + P + ' of 100 ' + less(m, P) + '.']; o.solution = ['The dot is on the ' + ord(P) + ' curve, so ' + P + ' of 100 ' + less(m, P) + '.', '100 − ' + P + ' = ' + (100 - P) + ' ' + more(m, 100 - P) + '.'];
      }
      return base('read', o);
    },

    make: function(r){
      var A = kid(r), k = r.pick(['hold', 'fall', 'settle', 'dip', 'up', 'kg']), g = [], way, t, P, hints;
      function near(v, p, s){ s = s || 0.3; g.push({ v: v, lo: shift(p, -s), hi: shift(p, s) }); }
      function rng(q){ return 'the ' + ord(q.lo) + ' to the ' + ord(q.hi); }
      if(k === 'hold'){ P = r.pick([8, 10, 12, 15, 20, 75, 80, 85, 90]); VISITS.forEach(function(m, i){ near(i, P); }); way = VISITS.map(function(){ return P; }); t = A.name + ' is ' + (P < 50 ? 'a small' : 'a large') + ' baby whose growth is steady. Draw a path that stays near the ' + ord(P) + ' percentile all year (from ' + rng(g[0]) + ').'; hints = ['Steady growth follows a curve. It does not run level on the chart.', 'Put all six dots near the ' + ord(P) + '.']; }
      else if(k === 'fall'){ P = r.pick([55, 60, 65, 70, 75]); var q = r.pick([5, 6, 8, 10]); near(0, P); near(1, P); near(2, P); g.push({ v: 4, lo: q + 1, hi: shift(P, -0.5) }); g.push({ v: 5, lo: 1, hi: q }); way = [P, P, P, snap((P + 30) / 2), shift(P, -1), q]; t = A.name + ' keeps near the ' + ord(P) + ' until 4 months (' + rng(g[0]) + '). Then ' + A.his + ' weight falls behind: lower at 9 months, and at the ' + ord(q) + ' or below at 12.'; hints = ['The first three dots stay together. The last two go down through the curves.', 'At 12 months the dot belongs near the lowest curves.']; }
      else if(k === 'settle'){ P = r.pick([80, 82, 85, 88]); var s = r.pick([50, 55, 60]); near(0, P); near(3, s); near(4, s); near(5, s); way = [P, shift(P, -0.4), shift(P, -0.8), s, s, s]; t = A.name + ' is born near the ' + ord(P) + ' (' + rng(g[0]) + '), moves to near the ' + ord(s) + ' by 6 months (' + rng(g[1]) + ') and stays there.'; hints = ['Birth is high, and the last three dots are close to one curve.', 'At 6, 9 and 12 months stay near the ' + ord(s) + '.']; }
      else if(k === 'up'){ P = r.pick([10, 12, 15, 20]); s = r.pick([45, 50, 55, 60]); near(0, P); near(3, s); near(4, s); near(5, s); way = [P, shift(P, 0.4), shift(P, 0.8), s, s, s]; t = A.name + ' is born small, near the ' + ord(P) + ' (' + rng(g[0]) + '). ' + cap(A.he) + ' climbs to near the ' + ord(s) + ' by 6 months (' + rng(g[1]) + ') and stays there.'; hints = ['Birth is low, and the last three dots are close to one curve.', 'At 6, 9 and 12 months stay near the ' + ord(s) + '.']; }
      else if(k === 'dip'){ P = r.pick([40, 45, 55, 60, 65]); var d = r.pick([2, 3]), f = r.pick([8, 10, 12]); for(var i = 0; i < d; i++) near(i, P); g.push({ v: d, lo: 1, hi: f }); near(5, P); way = VISITS.map(function(m, j){ return j === d ? f - 2 : j === d + 1 ? shift(P, d === 3 ? -0.5 : -0.6) : P; }); t = A.name + ' keeps near the ' + ord(P) + ' (' + rng(g[0]) + '). An illness brings ' + A.him + ' to the ' + ord(f) + ' or below at ' + VISITS[d] + ' months. By 12 months ' + A.he + ' is back near the ' + ord(P) + '.'; hints = ['One dot dips. The dots before it and the last one are at the same place.', 'The dip is at ' + VISITS[d] + ' months, at the ' + ord(f) + ' or below.']; }
      else { var a = r.int(1, 2), b = r.int(a + 1, 5), pa = r.int(20, 80), pb = r.int(20, 80), xa, xb; if(Math.abs(pa - 50) < 12) pa += 25; if(Math.abs(pb - 50) < 12) pb = pb > 38 && pb < 50 ? 25 : 78; xa = Math.round(value('w', A.sex, VISITS[a], pa) * 10) / 10; xb = Math.round(value('w', A.sex, VISITS[b], pb) * 10) / 10; way = [50, 50, 50, 50, 50, 50]; [[a, xa], [b, xb]].forEach(function(q){ var lo = Math.ceil(pct('w', A.sex, VISITS[q[0]], q[1] - 0.12)), hi = Math.floor(pct('w', A.sex, VISITS[q[0]], q[1] + 0.12)); g.push({ v: q[0], lo: lo, hi: hi, x: q[1] }); way[q[0]] = Math.round(pct('w', A.sex, VISITS[q[0]], q[1])); });
        t = 'The clinic wrote down ' + show('w', xa) + ' for ' + A.name + ' at ' + VISITS[a] + ' months and ' + show('w', xb) + ' at ' + VISITS[b] + ' months. Plot both visits.'; hints = ['Find the age on the bottom, then the weight on the left.', 'Leave the other dots where they are.']; }
      return base('make', { view: 'all', meas: 'w', sex: A.sex, month: 12, name: A.name, story: k, goals: g, start: [50, 50, 50, 50, 50, 50], way: way, key: way.join(), practice: k === 'kg' ? '4' : '2', level: k === 'kg' ? 'apply' : 'analyze', diff: k === 'hold' || k === 'kg' ? 2 : 3, text: t, todo: 'Drag the dots on the chart, then press Check.', hints: hints,
        solution: [k === 'kg' ? 'The dots: ' + g.map(function(q){ return show('w', q.x) + ' at ' + VISITS[q.v] + ' months, near the ' + ord(way[q.v]) + ' percentile'; }).join('; ') + '.' : 'One path that fits: ' + pathWords(way) + '.', { hold: 'It climbs on the chart all the time, because ' + A.he + ' keeps growing. ' + cap(A.his) + ' place in line stays the same.', fall: 'Each dot is heavier than the last, and still other babies pass ' + A.him + '. This path asks for a closer look.', settle: 'Size at birth reflects the pregnancy. Babies change places most in the first months.', up: 'Size at birth reflects the pregnancy. Babies change places most in the first months.', dip: 'After the illness ' + A.he + ' gains faster than the others and gets ' + A.his + ' place back. That is catch-up growth.', kg: 'The percentile is not written down at the visit. It comes from where the dot lands among the curves.' }[k]] });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/(kilograms|kilos|kg|centimeters|cm|babies|girls|boys|percentile|months|of100|%|st|nd|rd|th|\.)+$/, '').replace(/^(about|~|≈|the)+/, ''); if(!s) return String(raw || '').trim() ? NaN : null; s = s.replace(',', '.'); var q = /^(\d+)\/(\d+)$/.exec(s); if(q) return q[1] / q[2]; return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function fits(p, path){ return p.goals.filter(function(g){ return path[g.v] < g.lo || path[g.v] > g.hi; }); }
  function check(p, a){
    if(p.type === 'make'){
      var off = fits(p, a); if(!off.length) return { ok: true, why: [] }; var g = off[0], x = a[g.v], hi = x > g.hi;
      return { ok: false, at: g.v, why: [cap(when(VISITS[g.v])) + ' ' + p.name + ' is at the ' + ord(x) + (g.x ? ', ' + show('w', value('w', p.sex, VISITS[g.v], x)) + '. You want ' + show('w', g.x) + ': ' : '. The story puts this dot ' + (g.lo === 1 ? 'at the ' + ord(g.hi) + ' or below: ' : 'between the ' + ord(g.lo) + ' and the ' + ord(g.hi) + ': ')) + 'move it ' + (hi ? 'down.' : 'up.')] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(n)) return { blank: true, why: ['Type one number, such as 12.'] };
    if(Math.abs(n - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(n - m.value) <= p.tol / 2; })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: [p.type === 'read' ? (p.ask === 'more' ? 'Not yet. Find the curve first, then count the babies above it.' : 'Not yet. Your number is too ' + (n > p.key ? 'high' : 'low') + '. Follow the grid line to the left.') : 'Not yet. Turn the percentile into a share of the line, or the share into a percentile.'] };
  }
  M.register('growthChartLab', { LMS: LMS, VISITS: VISITS, CURVES: CURVES, SPACE: SPACE, UNIT: UNIT, NAME: NAME, phi: phi, z: z, atZ: atZ, value: value, zOf: zOf, pct: pct, along: along, need: need, read: read, ord: ord, show: show, when: when, less: less, more: more, line: line, takeaway: takeaway, PRESETS: PRESETS, TYPES: TYPES, makePath: makePath, fits: fits, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
