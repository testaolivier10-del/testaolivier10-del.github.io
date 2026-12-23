/* City lab model: ApHugMath.cityLab (docs/aphug-architecture.md, "Tools"; tools v2:
   docs/tools-v2-aphug-city-lab-brief.md). Pure functions, no DOM, so the validator
   (scripts/lib/aphug-tool-checks/city-lab.mjs) and the tests run exactly this code, and the page draws Explore and
   Test yourself from the same numbers. Every number is invented for practice and chosen to work by hand.

   What it knows:
     FARM, TOWN  bid-rent lines, bid = A - a x distance. The land goes to the highest bid at each distance, so the
                 lines' upper edge gives von Thünen's rings (FARM) and a city's land-use bands (TOWN).
     ERAS        the city of Explore's first tab at three times (streetcar 1920, car 1970, today 2020): each era's
                 travel cost sets its bid-rent lines (shops and offices, apartments, houses) and its density gradient
                 D(d) = D0 e^(-b d), so the city spreads as travel gets cheaper and the gradient flattens.
     city(t)     the city at any moment between eras (Explore's time knob): bands, bids, densities, the edge.
     tractCity(r, pattern, variable) -> an invented city of 33 census tracts (a center, 4 rings of 8) whose values
                 follow rings, a wedge or several centers; classes(values) -> 4 classes for the legend.
     growthPlan(people, density) -> the land a plan needs (km²) = people / density.
     CITY        the seven city models the CED names (6.5), each with its signature clue, other clues, zones to ask
                 about and one limit
     GOODS       goods by order for central place theory
   generate(r, ctx, type) -> one drill problem for ApHugTools.drill:
     rings     place von Thünen's rings, read a farm's ring from the drawn radii, then a change to the model
     bidrent   two bid-rent lines with fresh numbers: each bid at a distance, then which use gets the land
     models    a city described by its clues: which model, where a zone sits in it, its limit
     density   a city's density gradient in two years: what changed, a reading, the likely cause
     tracts    a census tract map: a tract's class, the pattern (which model it fits), what the map hides
     growth    the same new people at sprawl and smart growth density: land needed, land saved, a policy
     change    a neighborhood's change: gentrification, urban renewal, informal settlement or suburbanization,
               and a sentence with one benefit and one cost
     central   range and threshold: people within range, whether the store opens, then the order of goods
     ranksize  the rank-size rule, then rank-size or a primate city */
(function(root){
  'use strict';
  var M = root.ApHugMath;
  if(!M) return;
  function Calc(){ return root.ApHugCalc; }
  function opt(t, ok, why){ return { t: t, ok: ok, why: why }; }
  // Options are shown in a fresh order every time (the drill shuffles a step that is not fixed).
  function choice(key, label, opts, practice, level){
    var c = -1; opts.forEach(function(o, i){ if(o.ok) c = i; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(o){ return o.t; }), why: opts.map(function(o){ return (o.ok ? 'Yes. ' : 'Not this one. ') + o.why; }), correct: c, practice: practice || '1.A', level: level || 'apply' };
  }
  function shuffled(r, list){ return M.shuffle(r, list.slice()); }
  /* n wrong options from a pool of { t, why }: one longer and one shorter than the key where the pool has them, so
     the key's length gives nothing away. */
  function around(r, key, pool, n){
    var k = key.length, out = [], longer = pool.filter(function(x){ return x.t.length > k; }), shorter = pool.filter(function(x){ return x.t.length < k; });
    if(longer.length && r() < 0.85) out.push(r.pick(longer));
    if(shorter.length && r() < 0.85) out.push(r.pick(shorter));
    shuffled(r, pool).forEach(function(x){ if(out.length < n && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function fmtN(n){ var s = String(Math.round(n * 100) / 100); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function lc(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function fill(t, o){ return t.replace(/\{(\w+)\}/g, function(m, k){ return o[k] != null ? o[k] : m; }); }

  /* ------------------------------------------------------------ bid rent */
  var FARM = [
    { id: 'dairy', name: 'Dairy and market gardens', short: 'Dairy, vegetables', A: 400, a: 40, why: 'Milk and vegetables spoil fast and earn a lot per hectare, so they pay most to be close to market.' },
    { id: 'forest', name: 'Forest (wood and fuel)', short: 'Forest', A: 300, a: 15, why: 'Wood was heavy and costly to haul by cart, so in von Thünen\'s model it grows near the town.' },
    { id: 'grain', name: 'Grain and field crops', short: 'Grain', A: 180, a: 5, why: 'Grain keeps well and is lighter for its value, so it can be grown farther out.' },
    { id: 'ranch', name: 'Ranching and livestock', short: 'Ranching', A: 100, a: 2.5, why: 'Animals walk themselves to market and need much land, so ranching takes the cheapest land farthest out.' }
  ];
  var TOWN = [
    { id: 'retail', name: 'Shops and offices', short: 'Shops, offices', A: 1000, a: 200, why: 'Shops and offices gain most from being where the most people pass, so they bid most for the center.' },
    { id: 'industry', name: 'Industry and warehouses', short: 'Industry', A: 700, a: 100, why: 'Industry needs access and space; it bids less than shops at the center but more than homes just outside it.' },
    { id: 'homes', name: 'Housing (homes and apartments)', short: 'Housing', A: 300, a: 20, why: 'Homes need space more than access, so they win the cheaper land farther out.' }
  ];
  // Ranges each use's numbers are drawn from (a fresh pair of lines every problem; all invented).
  var JIT = { dairy: [[340, 460, 10], [30, 50, 5]], forest: [[240, 320, 10], [10, 20, 1]], grain: [[150, 210, 10], [4, 7, 1]], ranch: [[80, 120, 10], [2, 3, 0.5]],
    retail: [[900, 1200, 50], [150, 250, 10]], industry: [[600, 800, 50], [80, 120, 5]], homes: [[260, 340, 10], [15, 25, 1]] };
  function draw(r, lohi){ var n = Math.round((lohi[1] - lohi[0]) / lohi[2]); return lohi[0] + r.int(0, n) * lohi[2]; }
  function bid(u, d, o){
    o = o || {};
    var A = u.A * (u.id === 'dairy' && o.price ? o.price : 1), a = u.a * (o.transport || 1) * (u.id === 'dairy' && o.fridge ? 0.5 : 1);
    return A - a * d;
  }
  // The winner at each distance, scanned in steps of 0.05 km.
  function rings(uses, o){
    var out = [], step = 0.05, d = 0, maxD = 0;
    uses.forEach(function(u){ maxD = Math.max(maxD, bid(u, 0, o) / (u.a * (o && o.transport || 1) * (u.id === 'dairy' && o && o.fridge ? 0.5 : 1))); });
    for(; d <= maxD + 1e-9; d = Math.round((d + step) * 100) / 100){
      var best = null, bv = 0;
      uses.forEach(function(u){ var b = bid(u, d, o); if(b > bv + 1e-9){ bv = b; best = u.id; } });
      if(!best) break;
      if(!out.length || out[out.length - 1].id !== best) out.push({ id: best, from: d, to: d });
      out[out.length - 1].to = d;
    }
    return out;
  }
  function cross(u, v){ return (u.A - v.A) / (u.a - v.a); }
  function useBy(list, id){ return list.filter(function(u){ return u.id === id; })[0]; }

  /* ---------------------------------------- Explore: a city over a century */
  // Three uses bid for the city's land: shops and offices, apartments, houses. Rent in $ per m² a year; distance km.
  // k is the travel cost factor of an era (1 = the streetcar city); every line's slope is a x k.
  var CUSE = [
    { id: 'core', name: 'Shops and offices', A: 900, a: 300 },
    { id: 'flats', name: 'Apartments', A: 420, a: 60 },
    { id: 'houses', name: 'Houses', A: 160, a: 14 }
  ];
  var ERAS = [
    { year: 1920, name: 'Streetcar city', k: 1, D0: 24000, b: 0.42, travel: 'streetcars and walking' },
    { year: 1970, name: 'Car city', k: 0.5, D0: 15000, b: 0.2, travel: 'cars and highways' },
    { year: 2020, name: 'Today', k: 0.4, D0: 13000, b: 0.14, travel: 'cars, highways and some new rail' }
  ];
  var RENT_FLOOR = 20; // farmland's rent: the city ends where no urban use bids more than farming
  function eraAt(t){ // t in years 1920 to 2020, eased between eras
    var i = t <= 1970 ? 0 : 1, a = ERAS[i], b = ERAS[i + 1], f = Math.max(0, Math.min(1, (t - a.year) / (b.year - a.year)));
    function L(x, y){ return x + (y - x) * f; }
    return { year: Math.round(t), k: L(a.k, b.k), D0: L(a.D0, b.D0), b: L(a.b, b.b) };
  }
  function city(t){
    var e = eraAt(t), uses = CUSE.map(function(u){ return { id: u.id, name: u.name, A: u.A, a: u.a * e.k }; });
    var bands = [], step = 0.05, d = 0, edge = 0;
    for(; d <= 60; d = Math.round((d + step) * 100) / 100){
      var best = null, bv = RENT_FLOOR;
      uses.forEach(function(u){ var b = u.A - u.a * d; if(b > bv + 1e-9){ bv = b; best = u.id; } });
      if(!best){ edge = d; break; }
      if(!bands.length || bands[bands.length - 1].id !== best) bands.push({ id: best, from: d, to: d });
      bands[bands.length - 1].to = d; edge = d;
    }
    return { year: e.year, k: e.k, uses: uses, bands: bands, edge: edge, D0: e.D0, b: e.b, density: function(x){ return x > edge ? 0 : e.D0 * Math.exp(-e.b * x); } };
  }

  /* ---------------------------------------------------- census tracts */
  // 33 tracts: tract 1 is the center; tracts 2 to 33 are 4 rings of 8 sectors (ring 1 inner), numbered ring by ring
  // from the north going clockwise. Each tract's middle in a 100 x 100 box (center 50, 50).
  var TR = (function(){ var t = [{ n: 1, ring: 0, sec: -1, c: [50, 50] }], n = 2; for(var ri = 1; ri <= 4; ri++) for(var s = 0; s < 8; s++){ var a = (s + 0.5) * Math.PI / 4 - Math.PI / 2, rad = (ri - 0.5) * 12 + 6; t.push({ n: n++, ring: ri, sec: s, c: [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)] }); } return t; })();
  var TVARS = {
    income: { name: 'Median household income', unit: '$', patterns: ['rings', 'sector'], lo: 28000, hi: 110000, up: true, step: 1000, fmt: function(v){ return '$' + fmtN(v); } },
    renters: { name: 'Share of homes rented', unit: '%', patterns: ['rings'], lo: 15, hi: 80, up: false, step: 1, fmt: function(v){ return v + '%'; } },
    built: { name: 'Median year homes were built', unit: '', patterns: ['rings'], lo: 1915, hi: 2005, up: true, step: 1, fmt: function(v){ return String(v); } },
    density: { name: 'People per km²', unit: '', patterns: ['rings', 'nuclei'], lo: 900, hi: 14000, up: false, step: 100, fmt: function(v){ return fmtN(v); } },
    degree: { name: 'Adults with a college degree', unit: '%', patterns: ['sector', 'nuclei'], lo: 12, hi: 70, up: true, step: 1, fmt: function(v){ return v + '%'; } }
  };
  function tractCity(r, pattern, variable){
    var V = TVARS[variable], vals = [], s0 = r.int(0, 7), nuc = [];
    if(pattern === 'nuclei'){ var picks = shuffled(r, TR.filter(function(t){ return t.ring >= 2; })), out = []; picks.forEach(function(t){ if(out.length < 3 && out.every(function(o){ return Math.hypot(o.c[0] - t.c[0], o.c[1] - t.c[1]) > 34; })) out.push(t); }); nuc = out.map(function(t){ return t.n; }); }
    TR.forEach(function(t){
      var f;
      if(pattern === 'rings') f = t.ring / 4;
      else if(pattern === 'sector'){ var ds = t.sec < 0 ? 4 : Math.min((t.sec - s0 + 8) % 8, (s0 - t.sec + 8) % 8); f = t.sec < 0 ? 0.35 : ds === 0 ? 1 : ds === 1 ? 0.72 : ds === 2 ? 0.3 : 0.08; }
      else { var dm = Math.min.apply(null, nuc.map(function(n){ var c = TR[n - 1].c; return Math.hypot(c[0] - t.c[0], c[1] - t.c[1]); })); f = Math.max(0, 1 - dm / 22); if(t.ring === 0) f = 0.25; }
      f = Math.max(0, Math.min(1, f + (r() * 2 - 1) * 0.05));
      var x = V.up ? f : 1 - f;
      if(pattern !== 'rings' && !V.up) x = f; // a wedge or centers of high values, whatever the variable
      vals.push(Math.round((V.lo + (V.hi - V.lo) * x) / V.step) * V.step);
    });
    return { pattern: pattern, variable: variable, values: vals, sector: pattern === 'sector' ? s0 : null, nuclei: nuc };
  }
  // Four classes with round breaks at the quartiles, low to high: [{ lo, hi, label }]
  function classes(values, variable){
    // breaks at data values near the quartiles, so every class holds at least one tract
    var V = TVARS[variable], s = values.slice().sort(function(a, b){ return a - b; }), u = s.filter(function(x, i){ return !i || x !== s[i - 1]; }), br = [];
    [0.25, 0.5, 0.75].forEach(function(p){ var q = s[Math.floor(p * (s.length - 1))], last = br.length ? br[br.length - 1] : s[0];
      var c = u.filter(function(x){ return x >= q && x > last; })[0]; if(c == null) c = u.filter(function(x){ return x > last; })[0]; br.push(c); });
    var lows = [s[0]].concat(br), highs = br.map(function(b){ return b - V.step; }).concat([s[s.length - 1]]);
    return lows.map(function(lo, i){ return { lo: lo, hi: highs[i], label: V.fmt(lo) + ' to ' + V.fmt(highs[i]) }; });
  }
  function classOf(v, cls){ for(var i = cls.length - 1; i >= 0; i--) if(v >= cls[i].lo) return i; return 0; }

  /* --------------------------------------------------- growth and sprawl */
  function growthPlan(people, density){ return people / density; }
  var SMART = ['An urban growth boundary that keeps new building inside a line', 'Zoning that mixes homes, shops and offices on the same streets', 'Apartments built within a short walk of new rail stations', 'Building on empty lots and old parking lots near downtown', 'Buying farmland\'s building rights so the fields stay farmed', 'Sidewalks, bike lanes and bus lanes on the main streets'];
  var SPRAWL = ['Zoning that allows only one house on each large lot', 'New highway exits built out in open farmland', 'Zoning that keeps homes, shops and offices in separate areas', 'Water and sewer lines run far out to empty land at low cost', 'Rules that make every new store build a huge parking lot', 'Office parks that can be reached only by car'];

  /* --------------------------------------------------------- city models */
  var CITY = {
    concentric: { name: 'Concentric zone model', full: 'Concentric zone model (Burgess)',
      sig: 'rings around one downtown, with factories and old, crowded housing just outside it',
      clues: ['homes that get wealthier with every ring outward', 'commuters living in a ring at the edge', 'working-class homes in the ring past the factories'],
      zones: [['factories and old, crowded housing', 'In the ring just outside the downtown'], ['the wealthiest commuters', 'In the outermost ring'], ['working-class homes', 'In the second ring out from downtown'], ['offices and department stores', 'In the downtown at the very center']],
      limit: 'It was built on one city (Chicago in the 1920s), before most people had cars, and ignores roads and rail lines that pull growth outward in wedges.' },
    sector: { name: 'Sector model', full: 'Sector model (Hoyt)',
      sig: 'wedges that run out from downtown along rail lines and main roads',
      clues: ['factories along one railway, with low-income homes beside them', 'one wedge of wealthy homes that keeps growing outward along a lakeshore', 'middle-income homes on both sides of the wealthy wedge'],
      zones: [['low-income homes', 'Next to the industrial wedge, on either side of it'], ['high-income homes', 'In one wedge that grows outward, away from industry'], ['offices and department stores', 'At the center, where all the wedges meet'], ['middle-income homes', 'Between the low-income and the high-income wedges']],
      limit: 'It is still centered on one downtown, and it does not explain cities with several centers or the growth of edge cities.' },
    nuclei: { name: 'Multiple nuclei model', full: 'Multiple nuclei model (Harris and Ullman)',
      sig: 'several separate centers, each drawing its own land uses around it',
      clues: ['an airport district with offices and hotels', 'a university district with its own shops', 'heavy industry gathered by the port, away from wealthy homes'],
      zones: [['heavy industry', 'Near a port or rail yard, away from wealthy homes'], ['an outlying business district', 'Around a second shopping and office center in the suburbs'], ['a residential suburb', 'Near the edge of the city, away from heavy industry'], ['the old business district', 'Downtown, as one center among several']],
      limit: 'It shows that a city has several centers but does not predict where new centers will form or how big they grow.' },
    galactic: { name: 'Galactic city model', full: 'Galactic city model',
      sig: 'edge cities of offices and malls where highways meet a ring road around the old downtown',
      clues: ['suburbs spread out between the edge cities', 'most people driving from one suburb to another for work', 'an airport and business parks beside the beltway'],
      zones: [['edge cities', 'Where highways meet the ring road'], ['farmland', 'Beyond the outer edge of the suburbs'], ['the old downtown', 'Inside the ring road, at the center'], ['suburban homes', 'Spread out between the edge cities']],
      limit: 'It describes car-based metropolitan areas in the United States and fits cities with strong public transit or little highway building less well.' },
    latin: { name: 'Latin American city model', full: 'Latin American city model',
      sig: 'a wide avenue, the spine, running out of downtown, lined by shops and wealthy homes',
      clues: ['rings of homes that get poorer farther from the center', 'informal settlements on the outer edge', 'a sector of the poorest housing beside a ravine and a dump'],
      zones: [['the wealthiest homes', 'Along the spine running out of downtown'], ['the newest homes, built by their owners', 'In the outer ring at the edge'], ['the main market and offices', 'In the downtown at the center'], ['older, well-built homes', 'In the ring just past the downtown']],
      limit: 'Many Latin American cities have grown edge cities, gated suburbs and new transit, so the rings blur; it is a general pattern, not the plan of one city.' },
    seasian: { name: 'Southeast Asian city model', full: 'Southeast Asian city model',
      sig: 'the old colonial port as the focus, with no single strong downtown',
      clues: ['separate commercial zones for Western firms and for immigrant merchants near the port', 'a government zone near the old port', 'farms and industrial estates mixed together at the edge'],
      zones: [['the old colonial port', 'At the water\'s edge, as the city\'s focus'], ['the merchant commercial zones', 'Near the port, with no single strong downtown'], ['industrial estates and farms', 'Mixed together at the outer edge'], ['middle-income suburbs', 'Between the old city and the outer edge']],
      limit: 'It rests on cities that grew as colonial ports; inland capitals and fast-growing cities since then do not all fit it.' },
    african: { name: 'African city model', full: 'African city model',
      sig: 'three centers side by side: a colonial downtown of high-rises, a traditional downtown and an open-air market zone',
      clues: ['ethnic and mixed neighborhoods around the centers', 'informal townships on the edge', 'a mining and factory zone along the rail line'],
      zones: [['the open-air market zone', 'Beside the colonial and traditional downtowns'], ['informal townships', 'At the outer edge'], ['a mining and factory zone', 'Along the rail line out of the center'], ['high-rise offices', 'In the colonial downtown, one of three centers']],
      limit: 'Africa\'s cities differ widely in history and size; cities that were never colonial capitals or that have grown fast since independence fit it less well.' }
  };
  var CITY_IDS = Object.keys(CITY);
  function lcModel(n){ return /^(Latin|Southeast|African)/.test(n) ? n : lc(n); }
  var CITY_SLIP = {
    concentric: 'The concentric zone model has rings around one downtown, with income rising outward.',
    sector: 'The sector model has wedges along transport routes from one downtown.',
    nuclei: 'The multiple nuclei model has several separate centers.',
    galactic: 'The galactic city model has edge cities at highway junctions on a ring road.',
    latin: 'The Latin American city model has a commercial spine with wealthy homes, and poorer rings outward to informal settlements.',
    seasian: 'The Southeast Asian city model centers on the old port, with no single strong downtown.',
    african: 'The African city model has three centers: colonial, traditional and a market zone.'
  };

  /* ------------------------------------------------------ central places */
  var GOODS = [
    { id: 'bread', name: 'A neighborhood bakery', order: 'low', range: 2, threshold: 1000 },
    { id: 'gas', name: 'A roadside gas station', order: 'low', range: 5, threshold: 2000 },
    { id: 'clothes', name: 'A big clothing store', order: 'middle', range: 20, threshold: 30000 },
    { id: 'cars', name: 'A new car dealership', order: 'high', range: 50, threshold: 100000 },
    { id: 'heart', name: 'A heart surgery unit', order: 'high', range: 150, threshold: 1000000 }
  ];
  var TOWNS = ['Arden', 'Belmont', 'Corvale', 'Dunmore', 'Eastby', 'Fenwick', 'Garrow', 'Holmfield'];
  function bidRecipe(u, d){ return { fn: 'sub', args: [u.A, { fn: 'mul', args: [u.a, d] }] }; }

  /* ------------------------------------------------------------ rings */
  function vtModel(){
    return { layout: 'rings', title: 'Von Thünen\'s rings around one market town', center: 'Market', unit: 'ring',
      slots: FARM.map(function(u, i){ return { id: 'r' + (i + 1) }; }),
      pieces: FARM.map(function(u){ return { id: u.id, text: u.name }; }).concat([{ id: 'factory', text: 'Factories' }]),
      key: { r1: 'dairy', r2: 'forest', r3: 'grain', r4: 'ranch' },
      slips: [{ piece: 'grain', slot: 'r2', why: 'In von Thünen\'s model the forest ring comes second: wood was heavy and costly to haul, so it grew close to town, and grain (lighter for its value) went farther out.' },
        { piece: 'ranch', slot: 'r1', why: 'Ranching needs the most land and its animals walk to market, so it takes the cheapest land, farthest out.' },
        { piece: 'factory', slot: 'r1', why: 'Von Thünen\'s model is about farm land use around a market town; factories are not part of it.' }] };
  }
  var CHANGES = [
    { id: 'fridge', t: 'Refrigerated trucks let milk travel far without spoiling.', right: 'The dairy ring spreads farther from the market', why: 'Cheaper transport for milk flattens dairy\'s bid-rent line, so dairy can outbid other uses farther out.' },
    { id: 'road', t: 'A new highway cuts the cost of hauling every crop.', right: 'Every ring spreads outward from the market', why: 'Lower transport costs flatten every bid-rent line, so each use can pay for land farther away.' },
    { id: 'dear', t: 'Fuel prices triple, so hauling every crop costs far more.', right: 'Every ring shrinks back toward the market', why: 'Dearer transport steepens every bid-rent line, so each use can pay for land only closer in.' },
    { id: 'river', t: 'A navigable river crosses the plain, and boats haul goods for less than carts.', right: 'The rings stretch out along the river', why: 'Land along the river is cheaper to ship from, so each ring reaches farther along it: the plain is no longer the same in every direction.' },
    { id: 'town', t: 'A second market town grows on the far side of the plain.', right: 'The new town grows its own set of rings', why: 'Each market draws its own rings; von Thünen assumed only one, which is a limit of the model.' },
    { id: 'coal', t: 'Townspeople switch from wood to coal for heating and cooking.', right: 'The forest ring loses its place close to town', why: 'Wood earned its ring near town because the town burned so much of it; with coal, forest bids less and other uses take that land.' }
  ];
  function genRings(r, ctx){
    var ch = r.pick(CHANGES);
    var wrongs = CHANGES.filter(function(x){ return x.id !== ch.id; });
    var opts = [ch].concat(shuffled(r, wrongs).slice(0, 3));
    // the plain as drawn: four rings with these outer edges in km
    var r1 = r.int(2, 5), r2 = r1 + r.int(3, 7), r3 = r2 + r.int(8, 16), r4 = r3 + r.int(10, 20), R = [0, r1, r2, r3, r4];
    var ring = r.int(0, 3), lo = R[ring] + 1, hi = R[ring + 1] - 1;
    if(hi < lo){ lo = hi = Math.round((R[ring] + R[ring + 1]) / 2 * 2) / 2; }
    var d = lo + r.int(0, Math.round(hi - lo));
    if(d <= R[ring] || d >= R[ring + 1]) d = (R[ring] + R[ring + 1]) / 2;
    var U = FARM[ring];
    return {
      type: 'rings', ctx: ctx.id, topic: ctx.topic, given: { change: ch.id, radii: [r1, r2, r3, r4], d: d },
      text: '<p>Von Thünen\'s model (1826) imagines one market town on a flat, even plain where farmers pay to haul their goods to market by cart. Each farm grows whatever pays the most rent after the cost of transport. The map shows an invented plain with its four rings and their distances.</p>',
      steps: [{ key: 'place', kind: 'model', label: 'Place the four land uses in von Thünen\'s rings, from the market outward.', model: vtModel(), practice: '1.A', level: 'apply' },
        choice('ringAt', 'Read the map. A farm lies ' + fmtN(d) + ' km from the market town. What does the model say it grows?', shuffled(r, FARM).map(function(u){ return opt(u.name, u.id === U.id, u.id === U.id ? fmtN(d) + ' km is in ring ' + (ring + 1) + ' (' + R[ring] + ' to ' + R[ring + 1] + ' km). ' + U.why : fmtN(d) + ' km is in ring ' + (ring + 1) + ', ' + R[ring] + ' to ' + R[ring + 1] + ' km from the market; ' + lc(u.name) + ' is ring ' + (FARM.indexOf(u) + 1) + '.'); }), '3.A', 'apply'),
        choice('change', 'Now this changes: ' + ch.t + ' What happens to the rings?', opts.map(function(x){ return opt(x.right, x.id === ch.id, x.id === ch.id ? ch.why : 'That would follow from a different change (' + lc(x.t).slice(0, -1) + ').'); }), '1.E', 'analyze')],
      solution: ['From the market: 1 dairy and market gardens, 2 forest, 3 grain and field crops, 4 ranching. ' + FARM.map(function(u){ return u.why; }).join(' '), fmtN(d) + ' km lies in ring ' + (ring + 1) + ' (' + R[ring] + ' to ' + R[ring + 1] + ' km): ' + lc(U.name) + '.', ch.why],
      figure: { kind: 'rings', radii: [r1, r2, r3, r4], d: d }
    };
  }

  /* ----------------------------------------------------------- bid rent */
  function freshPair(r, farm){
    var uses = farm ? FARM : TOWN;
    for(var tries = 0; tries < 60; tries++){
      var i = r.int(0, uses.length - 2), u0 = uses[i], v0 = uses[i + 1];
      var u = { id: u0.id, name: u0.name, why: u0.why, A: draw(r, JIT[u0.id][0]), a: draw(r, JIT[u0.id][1]) };
      var v = { id: v0.id, name: v0.name, why: v0.why, A: draw(r, JIT[v0.id][0]), a: draw(r, JIT[v0.id][1]) };
      var x = cross(u, v), zu = u.A / u.a, zv = v.A / v.a;
      if(u.A > v.A && u.a > v.a && x > 1.5 && x < Math.min(zu, zv) - 1.5) return { u: u, v: v, x: x };
    }
    return { u: uses[0], v: uses[1], x: cross(uses[0], uses[1]) };
  }
  function genBidrent(r, ctx){
    var C = Calc(), farm = ctx.id !== 'city', pr = freshPair(r, farm), u = pr.u, v = pr.v, x = pr.x, zeroU = u.A / u.a;
    var cand = [], whole = u.a % 1 === 0 && v.a % 1 === 0;
    for(var d = 1; d < Math.min(zeroU, v.A / v.a); d++) if(Math.abs(d - x) > 0.4 && (whole || d % 2 === 0)) cand.push(d);
    var d0 = r.pick(cand), bu = C.evaluate(bidRecipe(u, d0)), bv = C.evaluate(bidRecipe(v, d0)), win = bu > bv ? u : v, lose = win === u ? v : u;
    var unit = farm ? 'per hectare a year' : 'per square meter a year';
    var center = farm ? 'the market' : 'the city center';
    function cell(w){ var b = C.evaluate(bidRecipe(w, d0)); return M.cell(b, 0.0005, [{ value: w.A, why: 'That is the bid at ' + center + ' itself. Subtract the fall in the bid over ' + d0 + ' km.' }, { value: w.a * d0, why: 'That is how much the bid falls over ' + d0 + ' km. Subtract it from the bid at ' + center + '.' }, { value: w.A + w.a * d0, why: 'The bid falls with distance: subtract, do not add.' }].filter(function(m){ return Math.abs(m.value - b) > 0.5; }), 0.5); }
    return {
      type: 'bidrent', ctx: ctx.id, topic: ctx.topic, given: { farm: farm, u: u, v: v, d: d0 },
      text: '<p>Invented numbers for practice. Bid rent is what each land use can pay for land, in dollars ' + unit + '. ' + u.name + ' bid $' + fmtN(u.A) + ' at ' + center + ', falling $' + fmtN(u.a) + ' for every km away. ' + v.name + ' bid $' + fmtN(v.A) + ', falling $' + fmtN(v.a) + ' a km.</p>',
      steps: [
        { key: 'bidU', kind: 'num', label: 'What is the bid for ' + lc(u.name) + ' at ' + d0 + ' km?', hint: 'Bid = bid at ' + center + ' − fall per km × distance.', unit: '$', d: 0, practice: '3.B', level: 'apply', cell: cell(u) },
        { key: 'bidV', kind: 'num', label: 'What is the bid for ' + lc(v.name) + ' at ' + d0 + ' km?', hint: 'Same rule with its own numbers.', unit: '$', d: 0, practice: '3.B', level: 'apply', cell: cell(v) },
        choice('wins', 'Who most likely uses the land at ' + d0 + ' km?', [
          opt(win.name, true, 'It bids more there ($' + fmtN(Math.max(bu, bv)) + ' against $' + fmtN(Math.min(bu, bv)) + '), and land goes to the highest bidder. ' + win.why),
          opt(lose.name, false, 'It bids less there ($' + fmtN(Math.min(bu, bv)) + ' against $' + fmtN(Math.max(bu, bv)) + '). Land goes to the highest bid, not to the use that bids most at ' + center + '.')
        ].concat(around(r, win.name, [
          { t: 'Both uses share the land equally', why: 'Two bids are equal only where the lines cross, at ' + fmtN(x) + ' km. At ' + d0 + ' km one bids more.' },
          { t: 'Both, half each', why: 'Two bids are equal only where the lines cross, at ' + fmtN(x) + ' km. At ' + d0 + ' km one bids more.' },
          { t: 'No one: it is too far out', why: 'Both still bid more than $0 at ' + d0 + ' km.' },
          { t: 'No one: the land is too far out for any use to pay for it', why: 'Both still bid more than $0 at ' + d0 + ' km.' }
        ], 2).map(function(x){ return opt(x.t, false, x.why); })), '2.C', 'analyze')],
      solution: [u.name + ': ' + fmtN(u.A) + ' − ' + fmtN(u.a) + ' × ' + d0 + ' = ' + fmtN(bu) + '.', v.name + ': ' + fmtN(v.A) + ' − ' + fmtN(v.a) + ' × ' + d0 + ' = ' + fmtN(bv) + '.', 'The bid for ' + lc(win.name) + ' is higher than the bid for ' + lc(lose.name) + ' at ' + d0 + ' km. The lines cross at ' + fmtN(x) + ' km: that is where one ' + (farm ? 'ring' : 'zone') + ' gives way to the next.'],
      figure: { kind: 'bidrent', farm: farm, u: u, v: v, d: d0 }
    };
  }

  /* --------------------------------------------------------- city models */
  function genModels(r, ctx){
    var k = r.pick(CITY_IDS), Cm = CITY[k], clues = shuffled(r, Cm.clues).slice(0, r.int(1, 2));
    var desc = [Cm.sig].concat(clues);
    var others = shuffled(r, CITY_IDS.filter(function(x){ return x !== k; })).slice(0, 3);
    var steps = [choice('model', 'Which city model does this description fit best?', [k].concat(others).map(function(x){
      return opt(CITY[x].full, x === k, x === k ? CITY_SLIP[x] : CITY_SLIP[x] + ' That is not what the description shows.');
    }), '1.D', 'apply')];
    var zi = r.int(0, Cm.zones.length - 1), Z = Cm.zones[zi];
    steps.push(choice('zone', 'In the ' + lcModel(Cm.name) + ', where would you expect ' + Z[0] + '?', [zi].concat(shuffled(r, [0, 1, 2, 3].filter(function(i){ return i !== zi; }))).map(function(i){
      return opt(Cm.zones[i][1], i === zi, i === zi ? 'In this model, you find ' + Z[0] + ' here: ' + lc(Z[1]) + '.' : 'That is where this model puts ' + Cm.zones[i][0] + '.');
    }), '1.B', 'apply'));
    var lim = shuffled(r, CITY_IDS.filter(function(x){ return x !== k; })).slice(0, 3);
    steps.push(choice('limit', 'Which is a limit of the ' + lcModel(Cm.name) + '?', [k].concat(lim).map(function(x){
      return opt(CITY[x].limit, x === k, x === k ? 'Every model simplifies; this is where this one fails.' : 'That is a limit of the ' + lcModel(CITY[x].name) + ', not this one.');
    }), '1.E', 'analyze'));
    if(k === 'concentric') steps.splice(1, 0, { key: 'zones', kind: 'model', label: 'Place the zones of the concentric zone model, from the center outward.', practice: '1.A', level: 'apply', model: burgessModel() });
    var txt = desc.length === 2 ? desc[0] + ', and ' + desc[1] : desc[0] + ', ' + desc[1] + ', and ' + desc[2];
    return {
      type: 'models', ctx: ctx.id, topic: ctx.topic, given: { model: k, clues: clues, zone: zi },
      text: '<p>Invented description of a city. A geographer maps it and finds ' + txt + '.</p>',
      steps: steps,
      solution: [Cm.full + ': ' + Cm.sig + '.', 'In this model, you find ' + Z[0] + ' here: ' + lc(Z[1]) + '.', 'A limit: ' + Cm.limit],
      figure: null
    };
  }

  // the concentric zone model as a model item (kept from the old drill: step "zones", record city-lab:city:zones)
  function burgessModel(){
    return { layout: 'rings', title: 'Concentric zone model', unit: 'zone',
      slots: [0, 1, 2, 3, 4].map(function(i){ return { id: 'z' + (i + 1), name: i === 0 ? 'Center' : 'Ring ' + i + (i === 1 ? ' (next to the center)' : i === 4 ? ' (outermost)' : '') }; }),
      pieces: [{ id: 'cbd', text: 'CBD' }, { id: 'trans', text: 'Zone of transition' }, { id: 'work', text: 'Working-class homes' }, { id: 'mid', text: 'Middle-class homes' }, { id: 'comm', text: 'Commuter zone' }, { id: 'edge', text: 'Edge city' }],
      key: { z1: 'cbd', z2: 'trans', z3: 'work', z4: 'mid', z5: 'comm' },
      slips: [{ piece: 'comm', slot: 'z2', why: 'Commuters live farthest out in this model. Just outside the CBD is the zone of transition, with factories and old, crowded housing.' },
        { piece: 'edge', slot: 'z5', why: 'Edge cities belong to the galactic city model, built around highways. The outermost ring here is the commuter zone.' }] };
  }

  /* --------------------------------------------------------- density */
  var DCH = {
    flatten: { t: 'Density fell near the center and rose at the edge: the gradient flattened', cause: 'Cars and highways made it cheaper to live far out, so people moved to the suburbs' },
    recenter: { t: 'Density rose near the center, while the edge stayed about the same', cause: 'New apartments near downtown rail stations drew people back into the center' },
    crater: { t: 'Density fell in the very center, so it now peaks a few km out', cause: 'Offices and shops replaced homes in the center, so fewer people live there' }
  };
  var DWRONG = { t: 'Density rose by about the same amount at every distance', cause: 'The city stopped growing, so its density stayed the same everywhere' };
  function densityPair(r, kind){
    var D0 = r.int(16, 26) * 1000, b = 0.18 + r.int(0, 8) * 0.01, out = [], X = [0, 2, 4, 6, 8, 10, 12, 14, 16];
    var D0b, bb, f0 = null;
    if(kind === 'flatten'){ D0b = D0 * (0.55 + r.int(0, 4) * 0.05); bb = b * (0.45 + r.int(0, 4) * 0.05); }
    else if(kind === 'recenter'){ var up = 1.3 + r.int(0, 6) * 0.05; D0b = D0 * up; bb = b + Math.log(up) / 16; }
    else { D0b = D0 * (0.97 + r.int(0, 6) * 0.01); bb = b; f0 = 0.4 + r.int(0, 4) * 0.05; }
    X.forEach(function(x){
      var a = Math.round(D0 * Math.exp(-b * x) / 10) * 10, c = Math.round(D0b * Math.exp(-bb * x) / 10) * 10;
      out.push({ d: x, y1: a, y2: c });
    });
    if(f0 != null) out[0].y2 = Math.round(out[1].y2 * f0 / 10) * 10;
    return out;
  }
  function genDensity(r, ctx){
    var kind = r.pick(Object.keys(DCH)), rows = densityPair(r, kind), y1 = r.pick([1950, 1960, 1970]), y2 = y1 + 50;
    var ri = r.int(1, 7), at = rows[ri];
    var wrong = Object.keys(DCH).filter(function(k){ return k !== kind; });
    var s1 = choice('trend', 'Read the graph. What changed between ' + y1 + ' and ' + y2 + '?', [kind].concat(wrong).map(function(k){ return opt(DCH[k].t, k === kind, k === kind ? 'Compare the two lines: ' + densWords(rows) + '.' : 'Compare the two lines: ' + densWords(rows) + '.'); }).concat([opt(DWRONG.t, false, 'The two lines do not rise together: ' + densWords(rows) + '.')]), '3.C', 'analyze');
    var s2 = { key: 'read', kind: 'num', label: 'What was the density ' + at.d + ' km from the center in ' + y2 + ', in people per km²?', hint: 'Find ' + at.d + ' km on the distance axis and read the ' + y2 + ' line.', unit: 'people per km²', d: 0, practice: '3.A', level: 'apply',
      cell: M.cell(at.y2, 0.0005, [{ value: at.y1, why: 'That is the ' + y1 + ' line. The question asks about ' + y2 + '.' }].filter(function(m){ return Math.abs(m.value - at.y2) > 10; }), 6) };
    var s3 = choice('cause', 'What most likely caused the change?', [kind].concat(wrong).map(function(k){ return opt(DCH[k].cause, k === kind, k === kind ? 'That fits: ' + lc(DCH[kind].t) + '.' : 'That would give a different change: ' + lc(DCH[k].t) + '.'); }).concat([opt(DWRONG.cause, false, 'The densities did change between the two years.')]), '2.C', 'analyze');
    return {
      type: 'density', ctx: ctx.id, topic: ctx.topic, given: { kind: kind, rows: rows, years: [y1, y2], at: ri },
      text: '<p>Invented data for practice. The graph shows how many people live per km² at each distance from the center of an invented city, in ' + y1 + ' and in ' + y2 + '.</p>',
      steps: [s1, s2, s3],
      solution: [DCH[kind].t + ' (' + densWords(rows) + ').', 'At ' + at.d + ' km in ' + y2 + ': ' + fmtN(at.y2) + ' people per km².', DCH[kind].cause + '.'],
      figure: { kind: 'density', rows: rows, years: [y1, y2], at: ri }
    };
  }
  function densWords(rows){ var a = rows[0], z = rows[rows.length - 1]; return 'at the center ' + fmtN(a.y1) + ' then ' + fmtN(a.y2) + ', at ' + z.d + ' km ' + fmtN(z.y1) + ' then ' + fmtN(z.y2); }

  /* --------------------------------------------------------- tracts */
  var PATT = {
    rings: 'Rings around the center (concentric zones)',
    sector: 'One wedge out from the center (sector)',
    nuclei: 'Several separate centers (multiple nuclei)'
  };
  var PATT_WHY = { rings: 'Values change ring by ring from the center outward, the same in every direction.', sector: 'High values run out from the center in one wedge, while the opposite side stays low.', nuclei: 'High values gather around several centers away from the downtown.' };
  var MODEL_OF = { rings: 'the concentric zone model', sector: 'the sector model', nuclei: 'the multiple nuclei model' };
  function genTracts(r, ctx){
    var vk = r.pick(Object.keys(TVARS)), V = TVARS[vk], pat = r.pick(V.patterns), T = tractCity(r, pat, vk), cls = classes(T.values, vk);
    var want = r.int(0, 3), pool = TR.filter(function(t){ return classOf(T.values[t.n - 1], cls) === want; });
    if(!pool.length){ pool = TR; }
    var A = r.pick(pool), ac = classOf(T.values[A.n - 1], cls);
    var s1 = choice('read', 'Tract ' + A.n + ' is marked A. Which class of ' + lc(V.name) + ' is it in?', cls.map(function(c, i){ return opt(c.label, i === ac, i === ac ? 'Tract ' + A.n + ' is shaded as class ' + (i + 1) + ' of 4 in the legend.' : 'Match tract A\'s shade to the legend: it is ' + cls[ac].label + '.'); }), '3.A', 'apply');
    var s2 = choice('pattern', 'Which pattern does the map show?', Object.keys(PATT).map(function(k){ return opt(PATT[k], k === pat, k === pat ? PATT_WHY[k] + ' That fits ' + MODEL_OF[k] + '.' : PATT_WHY[pat]); }).concat([opt('No clear pattern: the values look random', false, PATT_WHY[pat])]), '3.C', 'analyze');
    var HK = 'Differences between households inside one tract';
    var s3 = choice('hides', 'What can a census tract map like this one not show?', [opt(HK, true, 'Each tract gets one value, so the people inside it are averaged together.')].concat(around(r, HK, [
      { t: 'Which tracts have higher values than the tracts around them', why: 'The shades show that.' },
      { t: 'Which tracts are higher', why: 'The shades show that.' },
      { t: 'How the values change as you go from the center out to the edge', why: 'Reading the shades outward shows that.' },
      { t: 'Where each tract sits', why: 'The map draws every tract in its place.' },
      { t: 'Where each tract sits inside the city', why: 'The map draws every tract in its place.' }
    ], 3).map(function(x){ return opt(x.t, false, x.why); })), '3.D', 'analyze');
    return {
      type: 'tracts', ctx: ctx.id, topic: ctx.topic, given: { variable: vk, pattern: pat, values: T.values, classes: cls, A: A.n, sector: T.sector, nuclei: T.nuclei },
      text: '<p>Invented data for practice. A census tract is a small area a census counts on its own, with a few thousand people. The map shades the tracts of an invented city by ' + lc(V.name) + '.</p>',
      steps: [s1, s2, s3],
      solution: ['Tract ' + A.n + ': ' + cls[ac].label + '.', PATT[pat] + '. ' + PATT_WHY[pat] + ' That fits ' + MODEL_OF[pat] + '.', 'A tract map gives one value per tract, so it hides differences between households inside a tract.'],
      figure: { kind: 'tracts', variable: vk, values: T.values, classes: cls, A: A.n }
    };
  }

  /* --------------------------------------------------------- growth */
  function genGrowth(r, ctx){
    var C = Calc(), G = r.int(4, 20) * 10000, Dl = r.pick([1000, 2000, 2500]), Dh = r.pick([4000, 5000, 10000]);
    var low = C.evaluate({ fn: 'div', args: [G, Dl] }), high = C.evaluate({ fn: 'div', args: [G, Dh] }), saved = low - high;
    var smart = r() < 0.5;
    var key = smart ? r.pick(SMART) : r.pick(SPRAWL), dis = shuffled(r, smart ? SPRAWL : SMART).slice(0, 3);
    var s3 = choice('policy', smart ? 'Which policy is part of smart growth?' : 'Which policy encourages sprawl?', [opt(key, true, smart ? 'Smart growth builds up and in, near transit and services, so the city takes less land.' : 'It spreads the city out at low density, so it takes more land and more driving.')].concat(dis.map(function(t){ return opt(t, false, smart ? 'That spreads the city out and leans on cars: it encourages sprawl.' : 'That builds up and in, near transit: it is smart growth.'); })), '1.D', 'apply');
    return {
      type: 'growth', ctx: ctx.id, topic: ctx.topic, given: { G: G, Dl: Dl, Dh: Dh },
      text: '<p>Invented numbers for practice. An invented city expects ' + fmtN(G) + ' more people. Plan 1 (sprawl) builds houses on large lots at ' + fmtN(Dl) + ' people per km². Plan 2 (smart growth) builds townhouses and apartments near transit at ' + fmtN(Dh) + ' people per km².</p>',
      steps: [
        { key: 'land', kind: 'num', label: 'How many km² of land does Plan 1 need?', hint: 'Land = people ÷ people per km².', unit: 'km²', d: 1, practice: '3.B', level: 'apply',
          cell: M.cell(low, 0.0005, [{ value: G * Dl, why: 'You multiplied. Divide the people by the people per km².' }, { value: high, why: 'That is Plan 2. The question asks about Plan 1.' }].filter(function(m){ return Math.abs(m.value - low) > 0.05; }), 0.05) },
        { key: 'saved', kind: 'num', label: 'How many km² of farmland does Plan 2 save compared with Plan 1?', hint: 'Work out Plan 2\'s land the same way, then subtract it from Plan 1\'s.', unit: 'km²', d: 1, practice: '3.B', level: 'apply',
          cell: M.cell(saved, 0.0005, [{ value: high, why: 'That is the land Plan 2 needs. Subtract it from Plan 1\'s land.' }, { value: low, why: 'That is Plan 1\'s land. Subtract Plan 2\'s.' }].filter(function(m){ return Math.abs(m.value - saved) > 0.05; }), 0.05) },
        s3],
      solution: ['Plan 1: ' + fmtN(G) + ' ÷ ' + fmtN(Dl) + ' = ' + fmtN(low) + ' km².', 'Plan 2: ' + fmtN(G) + ' ÷ ' + fmtN(Dh) + ' = ' + fmtN(high) + ' km², so it saves ' + fmtN(low) + ' − ' + fmtN(high) + ' = ' + fmtN(saved) + ' km².', (smart ? 'Smart growth: ' : 'Sprawl: ') + lc(key) + '.'],
      figure: { kind: 'growth', G: G, Dl: Dl, Dh: Dh }
    };
  }

  /* --------------------------------------------------------- change */
  var PROC = {
    gentrification: { name: 'Gentrification', def: 'Gentrification is higher-income people moving into a lower-income neighborhood, fixing it up and raising its rents and prices.', both: 'Old buildings are repaired and new shops open, but rising rents can push long-time residents out' },
    renewal: { name: 'Urban renewal', def: 'Urban renewal is a government clearing old, run-down blocks and rebuilding them, often with new towers, offices or highways.', both: 'Run-down buildings are replaced with new ones, but whole communities can be moved away and scattered' },
    informal: { name: 'Informal settlement', def: 'An informal (squatter) settlement is housing people build for themselves on land they do not own, often without city services.', both: 'People get homes they can afford near jobs, but often without safe water, sewers or a legal title' },
    suburban: { name: 'Suburbanization', def: 'Suburbanization is people and jobs moving out from the central city to new, lower-density areas at its edge.', both: 'Families gain space and quiet, but car commutes grow longer and farmland is built over' }
  };
  var PIDS = Object.keys(PROC);
  var PT = {
    gentrification: ['Since {y}, young professionals have bought and repaired old row houses in {n}, a working-class district near downtown. Cafés have opened, and rents there have doubled.', 'In {y}, an old warehouse district near the new rail station in {n} began turning into lofts and studios. Higher-income newcomers moved in, and the corner shops that served older residents have closed.', 'Since {y}, house prices in {n}, a lower-income neighborhood close to the center, have risen fast as higher-income buyers moved in and renovated, and many renters have moved away.'],
    renewal: ['In {y}, the city cleared twelve blocks of old, crowded housing in {n} and built office towers and a highway exit there. Most of the families who lived there were moved to other parts of the city.', 'In {y}, the city tore down the run-down tenements of {n} and put up new apartment towers and a plaza; few of the old tenants moved back.', 'In {y}, a city program bought and demolished the worn-out buildings of {n}, near downtown, to make way for a convention center.'],
    informal: ['Since {y}, families arriving from the countryside have built homes of brick and metal sheets on empty land at the edge of {c}, on land they do not own. There are no sewers, and water comes from a few shared taps.', 'Since {y}, a hillside outside {c} that no one was building on has filled with homes that families built themselves, without permits or city water.', 'Since {y}, homes built by their owners have spread over flood-prone land beside the river in {c}; the land belongs to the state, and there are no paved roads.'],
    suburban: ['Since {y}, families have left the old central city for new subdivisions of houses with yards built on farmland outside {c}, and many now drive an hour to work.', 'Since {y}, offices and stores have followed families out of downtown {c} to new low-density areas at the edge, reached mostly by car.', 'In {y}, builders began turning farms at the edge of {c} into streets of single-family homes, and the central city has lost people every decade since.']
  };
  var PREAL = [
    { proc: 'informal', text: 'Dharavi in Mumbai, India, grew from the late 1800s on marshy land at the edge of the city into one of Asia\'s largest informal settlements, full of homes and small workshops that people built themselves.' },
    { proc: 'renewal', text: 'From the 1950s, under the US Housing Act of 1949, many US cities cleared older neighborhoods to build highways, offices and housing towers, and moved out the families who lived there, many of them Black families.' },
    { proc: 'suburban', text: 'From 1947, builders turned potato fields on Long Island, New York, into Levittown, thousands of similar houses with yards for young families; most jobs were a drive away in the city.' },
    { proc: 'gentrification', text: 'In the 2010s, many higher-income workers moved into the Mission District of San Francisco, California; rents rose fast, and many long-time residents, many of them Latino families, and small businesses moved out.' }
  ];
  var NBH = ['Millbrook', 'Eastgate', 'Ashford', 'Riverside', 'Old Town'], CITIES = ['an invented city', 'the invented city of Marlow', 'the invented city of Corvale'];
  function genChange(r, ctx){
    var real = r() < 0.15 ? r.pick(PREAL) : null, k, text;
    if(real){ k = real.proc; text = real.text; }
    else { k = r.pick(PIDS); text = 'Invented case. ' + fill(r.pick(PT[k]), { y: r.int(195, 201) * 10 + r.int(0, 9), n: r.pick(NBH), c: r.pick(CITIES) }); }
    var s1 = choice('process', 'Which process does the case describe?', PIDS.map(function(x){ return opt(PROC[x].name, x === k, PROC[x].def + (x === k ? '' : ' That is not what the case describes.')); }), '1.D', 'apply');
    var s2 = choice('both', 'Which sentence gives one benefit and one cost of this change?', PIDS.map(function(x){ return opt(PROC[x].both, x === k, x === k ? 'Changes like this have both: the course asks for the benefit and the cost, with no verdict.' : 'That is a benefit and a cost of ' + lc(PROC[x].name) + ', not of this case.'); }), '2.C', 'analyze');
    return { type: 'change', ctx: ctx.id, topic: ctx.topic, given: { proc: k, real: !!real }, text: '<p>' + text + '</p>', steps: [s1, s2],
      solution: [PROC[k].name + '. ' + PROC[k].def, PROC[k].both + '.'], figure: null };
  }

  /* ------------------------------------------------------ central places */
  function genCentral(r, ctx){
    var C = Calc(), g0 = r.pick(GOODS.slice(0, 4)), town = r.pick(TOWNS);
    var range = Math.max(1, Math.round(g0.range * (0.8 + r.int(0, 9) * 0.05))), thr = Math.round(g0.threshold * (0.8 + r.int(0, 8) * 0.05) / 100) * 100;
    var area = Math.round(Math.PI * range * range), dens = Math.max(1, Math.round(thr * r.pick([0.5, 0.6, 0.8, 0.9, 1.2, 1.4, 1.6, 2]) / area));
    var people = C.evaluate({ fn: 'mul', args: [area, dens] }), ok = people >= thr;
    var big = r() < 0.5, ids = shuffled(r, ['bread', 'gas', 'clothes', 'heart']), keyId = big ? 'heart' : 'bread';
    var steps = [
      { key: 'people', kind: 'num', label: 'How many people live within its range around ' + town + '?', hint: 'People = area within range × people per square km.', unit: 'people', d: 0, practice: '3.B', level: 'apply',
        cell: M.cell(people, 0.0005, [{ value: C.evaluate({ fn: 'div', args: [area, dens] }), why: 'You divided. Multiply the area by the people per square km.' }, { value: C.evaluate({ fn: 'add', args: [area, dens] }), why: 'You added. Multiply the area by the people per square km.' }].filter(function(m){ return Math.abs(m.value - people) > 0.5; }), 0.5) },
      choice('open', 'Can ' + lc(g0.name) + ' make a profit in ' + town + '?', [
        opt('Yes: the people within its range meet its threshold', ok, ok ? fmtN(people) + ' people within range is at least the threshold of ' + fmtN(thr) + '.' : 'Only ' + fmtN(people) + ' people live within range, fewer than the threshold of ' + fmtN(thr) + '.'),
        opt('No: too few people live within its range', !ok, !ok ? fmtN(people) + ' is below the threshold of ' + fmtN(thr) + ', so it cannot get enough customers.' : fmtN(people) + ' people is at least the threshold of ' + fmtN(thr) + ', so it has enough customers.')
      ], '2.C', 'apply'),
      choice('order', 'In central place theory, which of these has the ' + (big ? 'largest' : 'smallest') + ' range and threshold?', ids.map(function(id){
        var x = GOODS.filter(function(q){ return q.id === id; })[0];
        return opt(x.name, id === keyId, id === keyId ? (big ? 'A high-order service: people travel far for it, and it needs a huge market, so only the largest cities have one.' : 'A low-order good: people buy it often and nearby, so a small market is enough.') : x.name + ' is a ' + x.order + '-order good, so its range and threshold are ' + (big ? 'smaller' : 'larger') + '.');
      }), '1.A', 'apply')
    ];
    return {
      type: 'central', ctx: ctx.id, topic: ctx.topic, given: { good: g0.id, range: range, area: area, dens: dens, threshold: thr },
      text: '<p>Invented numbers for practice. ' + g0.name + ' needs at least ' + fmtN(thr) + ' people to make a profit (its threshold). Shoppers will travel up to ' + range + ' km for it (its range). Around the town of ' + town + ', about ' + fmtN(area) + ' square km lie within that range (a circle reaching ' + range + ' km out from the town), with ' + dens + ' people per square km.</p>',
      steps: steps,
      solution: ['People = ' + fmtN(area) + ' × ' + dens + ' = ' + fmtN(people) + '.', ok ? 'That meets the threshold of ' + fmtN(thr) + ', so it can open.' : 'That is below the threshold of ' + fmtN(thr) + ', so it cannot make a profit there; shoppers go to a larger central place.', 'High-order goods and services, such as heart surgery, have the largest range and threshold; low-order goods, such as bread, the smallest.'],
      figure: { kind: 'central', range: range, ok: ok }
    };
  }
  function genRanksize(r, ctx){
    var C = Calc(), P1 = r.pick([3, 4, 5, 6, 8, 9, 10, 12]) * 1e6, rank = r.pick([2, 3, 4]), primate = r() < 0.5;
    var exp = C.evaluate({ fn: 'rankSize', args: [P1, rank] });
    var cities = [P1], second = P1 * r.pick([0.12, 0.15, 0.18, 0.2]);
    for(var i = 2; i <= 4; i++) cities.push(Math.round((primate ? second * [1, 0.7, 0.5][i - 2] : P1 / i * r.pick([0.95, 1, 1.05])) / 1e5) * 1e5);
    cities.sort(function(a, b){ return b - a; });
    var mil = function(n){ return M.fixed(n / 1e6, 1).replace(/\.0$/, '') + ' million'; };
    var steps = [
      { key: 'expected', kind: 'num', label: 'By the rank-size rule, how many people should the city of rank ' + rank + ' have, in millions?', hint: 'The nth city has 1/n the population of the largest.', unit: 'million', d: 1, practice: '3.B', level: 'apply',
        cell: M.cell(exp / 1e6, 0.005, [{ value: P1 * rank / 1e6, why: 'You multiplied by the rank. Divide the largest city by the rank.' }, { value: (P1 - P1 / rank) / 1e6, why: 'That is how many fewer people it has than the largest. The question asks for its own size.' }].filter(function(m){ return Math.abs(m.value - exp / 1e6) > 0.06; }), 0.051) },
      choice('pattern', 'What pattern do the four cities show?', [
        opt('They roughly follow the rank-size rule', !primate, !primate ? 'Each city is close to the largest city divided by its rank.' : 'The largest city is far more than twice the second: that is a primate city, not the rank-size rule.'),
        opt('The largest city is a primate city', primate, primate ? 'The largest city is more than three times the size of the second, far more than the rule predicts: a primate city dominates the country.' : 'The second city is about half the largest, as the rule predicts; no city dominates.'),
        opt('Every one of the cities is about the same size', false, 'The sizes fall steeply from the largest; they are not equal.'),
        opt('The smallest city matters most', false, 'The table shows size, and the largest city is the biggest by far.')
      ], '3.C', 'analyze'),
      choice('why', primate ? 'What most often explains a primate city?' : 'What does a rank-size pattern usually suggest about a country?', primate ? [
        opt('Power, trade and jobs gather in one city, often an old colonial capital', true, 'Primate cities often grew as the single center of power and trade.'),
        opt('Every region of the country has a big city of its own, so services are spread out across all of them', false, 'That would give a rank-size pattern, not one dominant city.'),
        opt('The country has no city over 1 million', false, 'The largest city here has ' + mil(P1) + '.'),
        opt('Farming employs most people in the largest city of the country', false, 'Large cities are centers of services and industry, not farming.')
      ] : [
        opt('Its cities form a connected hierarchy, with services spread among many', true, 'A rank-size pattern suggests a well-developed urban hierarchy rather than one dominant city.'),
        opt('One city holds almost all of the country\'s power, wealth, government offices and big companies', false, 'That describes a primate city.'),
        opt('Most people live in the largest city', false, 'Most city dwellers here live outside the largest city.'),
        opt('Its cities are all about the same size as one another', false, 'The sizes fall with rank, they are not equal.')
      ], '2.B', 'analyze')
    ];
    return {
      type: 'ranksize', ctx: ctx.id, topic: ctx.topic, given: { P1: P1, rank: rank, cities: cities, primate: primate },
      text: '<p>Invented country for practice. Its four largest cities:</p><table class="cl-table"><thead><tr><th scope="col">Rank</th><th scope="col">Population</th></tr></thead><tbody>' + cities.map(function(c, j){ return '<tr><th scope="row">' + (j + 1) + '</th><td>' + mil(c) + '</td></tr>'; }).join('') + '</tbody></table>',
      steps: steps,
      solution: ['Rank-size rule: ' + mil(P1) + ' / ' + rank + ' = ' + M.fixed(exp / 1e6, 1).replace(/\.0$/, '') + ' million.', primate ? 'The largest city is more than three times the second: a primate city.' : 'Each city is close to the largest divided by its rank: the rank-size rule fits.', primate ? 'Primate cities often hold the government, trade and jobs of a whole country.' : 'A rank-size pattern suggests a connected urban hierarchy.'],
      figure: { kind: 'ranksize', cities: cities, primate: primate }
    };
  }

  var GEN = { rings: genRings, bidrent: genBidrent, models: genModels, density: genDensity, tracts: genTracts, growth: genGrowth, change: genChange, central: genCentral, ranksize: genRanksize };
  var TYPES = Object.keys(GEN);
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types || TYPES);
    if(!GEN[t]) throw new Error('city-lab: unknown type ' + t);
    return GEN[t](r, ctx);
  }

  M.register('cityLab', {
    FARM: FARM, TOWN: TOWN, CUSE: CUSE, ERAS: ERAS, RENT_FLOOR: RENT_FLOOR, CITY: CITY, CITY_IDS: CITY_IDS, GOODS: GOODS, CHANGES: CHANGES, TR: TR, TVARS: TVARS, PATT: PATT,
    SMART: SMART, SPRAWL: SPRAWL, PROC: PROC, PIDS: PIDS, PREAL: PREAL, DCH: DCH, banks: { PT: PT },
    bid: bid, rings: rings, cross: cross, useBy: useBy, city: city, eraAt: eraAt, tractCity: tractCity, classes: classes, classOf: classOf, growthPlan: growthPlan,
    vtModel: vtModel, burgessModel: burgessModel, fmtN: fmtN, TYPES: TYPES, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
