/* AP® Microeconomics graders: ApMicroGrade (docs/apmicro-spec.md section 7,
   docs/apmicro-architecture.md "Content formats"). Pure, no DOM: the question
   engine (mic-questions.js), the tools, the content check and the tests all
   call it. Nothing here is graded by an AI model. Forked from AP®
   Environmental Science's grader: numbers (descriptive statistics, worked
   by hand; the unit is optional: %, points, hours), and the "Make it
   specific" builders with microeconomics slots and hint flags.

     ApMicroGrade.readNumber(typed) -> { value, unit, scale } or null
       "2.5 million people", "2.5e6", "2.5 × 10^6 kWh", "2.5x10^6", "1,250 kg",
       "12%", "−3.4 %", "4.5 billion", "3 thousand", superscript powers.
       scale is the scale word read ("million"), so feedback can name it.
     ApMicroGrade.normUnit(u) -> a canonical form, so kWh = kW·h = kW h = kW*h,
       people/km^2 = people per km² = persons/square kilometer, % = percent,
       yr = year = years = y. An unreadable token only matches itself.
     ApMicroGrade.unitIs(typed, list) -> true when typed is one of list.
     ApMicroGrade.tolerance(N) -> the allowed distance from the key: N.tol
       (absolute) or N.rel (relative) if given, else the larger of 1% of the
       key and half a unit in the key's last shown place (N.places).
     ApMicroGrade.numeric(N, typed | { value, unit }) ->
       { valid, correct, score, value, parts: { value, unit }, notes, mistake }
       N: { answer, unit?, units?: [other accepted spellings], askUnit?
            (default: true when unit is set), places?, tol?, rel?,
            mistakes?: [{ value, why, unit? }] }
       The value and the unit are graded separately (the reader's point for
       an answer "with units"); authored mistakes are matched first, then the
       slips the Chief Reader Reports name: forgot × 100 (or did it twice),
       a factor of 1000 or a million (a prefix or a scale word), the sign.
     ApMicroGrade.formatKey(N) -> the key as text, with its unit.
     ApMicroGrade.specific(S, picks) -> { valid, correct, slots: { name: bool }, notes }
       the "Make it specific" builder: picks = { slot: option index }, every
       slot graded exactly (spec section 7, rule 4).
     ApMicroGrade.flags(S, text) -> [{ rule, ok, hint }]
       the free-text layer: hints only, never a score (rule 4). Rules from
       S.write: directional, noQuestion, variable [words], otherThan [words
       that must not appear], mechanism, context [words], forbid [phrases],
       cite (a "Source n" citation), concept [accepted concept words],
       restricted [words that do not count as the concept]. */
(function(root){
  'use strict';

  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  function unsup(x){ return String(x).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, function(c){ return SUP[c]; }); }
  var SCALE = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12, quadrillion: 1e15 };

  /* A typed answer, split into its number and unit. Commas are thousands
     separators ("1,250"); powers of ten may be e6, × 10^6, x10^6, *10**6 or
     10⁶; a scale word (thousand, million, billion, trillion) multiplies. */
  var NUM_RE = /^([+-]?)\s*([0-9][0-9,]*\.?[0-9]*|\.[0-9]+)\s*(?:[eE]\s*([+-]?[0-9]+)|[×xX*·]\s*10\s*(?:\^|\*\*)?\s*\(?\s*([+-]?[0-9]+)\s*\)?)?(?![0-9])\s*(.*)$/;
  // A unit may have a number in its denominator ("per 1,000 people",
  // "births/1000", "per 100,000"); that number is part of the unit, not a
  // second answer.
  var NUM_DEN = /(?:\bper|\/)\s*\d[\d,]*(?:\.\d+)?/gi;
  function readNumber(s){
    // A superscript run after a digit is a power ("10⁶" is 10^6, never 106);
    // after a letter it stays a unit power (km², handled by normUnit).
    s = String(s == null ? '' : s).replace(/(\d)\s*([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, function(m, d, sup){ return d + '^(' + unsup(sup) + ')'; });
    s = unsup(s).trim().replace(/[−–—]/g, '-').replace(/\s+/g, ' ');
    if(!s) return null;
    // A power of ten or a scale word with no number before it: "10^6 times",
    // "10^(6)", "a million times", "one billion" (Bluebook answers to "how
    // many times" questions).
    var pw = /^([+-]?)\s*10\s*(?:\^|\*\*)\s*\(?\s*([+-]?\d+)\s*\)?(?![0-9.])\s*(.*)$/.exec(s);
    if(pw) s = pw[1] + '1e' + pw[2] + (pw[3] ? ' ' + pw[3] : '');
    var sw = /^(?:(?:a|an|one)\s+)?(thousand|million|billion|trillion)\b\s*(.*)$/i.exec(s);
    if(sw) s = '1 ' + sw[1] + (sw[2] ? ' ' + sw[2] : '');
    var m = NUM_RE.exec(s);
    if(!m) return null;
    var digits = m[2], ex = m[3] != null ? m[3] : m[4], rest = (m[5] || '').trim();
    if(/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(digits)) digits = digits.replace(/,/g, '');
    else if(digits.indexOf(',') > -1) return null;
    var v = parseFloat(digits) * (ex != null ? Math.pow(10, +ex) : 1);
    if(!isFinite(v)) return null;
    var scale = null, sm = /^(thousand|million|billion|trillion|quadrillion)s?\b\s*(.*)$/i.exec(rest);
    if(sm){ scale = sm[1].toLowerCase(); v *= SCALE[scale]; rest = sm[2].trim(); }
    // A stray second number in the unit means the input is not one answer
    // ("2 3 kg"), except exponents right after a letter (km2, m^3, s-1).
    if(/[0-9]/.test(rest.replace(NUM_DEN, ' per ').replace(/([A-Za-z°)])(\^|\*\*)?[+-]?[0-9]+/g, '$1'))) return null;
    return { value: m[1] === '-' ? -v : v, unit: rest, scale: scale, digits: digits };
  }

  /* Units are compared after normalizing how they can be typed. Words and
     symbols, plurals, "per", "square" and "cubic", superscripts, the
     multiplication dot. Case matters for symbols (mg vs Mg) but not for
     words. */
  var WORDS = {
    percent: '%', percents: '%', pct: '%',
    year: 'yr', years: 'yr', yr: 'yr', yrs: 'yr', y: 'yr', annum: 'yr',
    day: 'day', days: 'day', d: 'day', hour: 'h', hours: 'h', hr: 'h', hrs: 'h', h: 'h', minute: 'min', minutes: 'min', min: 'min', mins: 'min',
    second: 's', seconds: 's', sec: 's', s: 's', week: 'week', weeks: 'week', month: 'month', months: 'month',
    person: 'person', people: 'person', persons: 'person', individual: 'individual', individuals: 'individual',
    organism: 'organism', organisms: 'organism', household: 'household', households: 'household', home: 'home', homes: 'home',
    tree: 'tree', trees: 'tree', fish: 'fish', bird: 'bird', birds: 'bird', car: 'car', cars: 'car', vehicle: 'vehicle', vehicles: 'vehicle',
    bulb: 'bulb', bulbs: 'bulb', woman: 'woman', women: 'woman', child: 'child', children: 'child', births: 'birth', birth: 'birth', deaths: 'death', death: 'death',
    dollar: '$', dollars: '$', usd: '$', '$': '$', cent: 'cent', cents: 'cent',
    gram: 'g', grams: 'g', kilogram: 'kg', kilograms: 'kg', kilo: 'kg', kilos: 'kg', milligram: 'mg', milligrams: 'mg', microgram: 'ug', micrograms: 'ug',
    tonne: 'tonne', tonnes: 'tonne', 'metric ton': 'tonne', ton: 'ton', tons: 'ton', pound: 'lb', pounds: 'lb', lbs: 'lb', ounce: 'oz', ounces: 'oz',
    meter: 'm', meters: 'm', metre: 'm', metres: 'm', kilometer: 'km', kilometers: 'km', kilometre: 'km', kilometres: 'km',
    centimeter: 'cm', centimeters: 'cm', millimeter: 'mm', millimeters: 'mm', foot: 'ft', feet: 'ft', inch: 'in', inches: 'in', mile: 'mi', miles: 'mi', yard: 'yd', yards: 'yd',
    hectare: 'ha', hectares: 'ha', acre: 'acre', acres: 'acre',
    liter: 'L', liters: 'L', litre: 'L', litres: 'L', l: 'L', milliliter: 'mL', milliliters: 'mL', ml: 'mL', gallon: 'gal', gallons: 'gal',
    joule: 'J', joules: 'J', kilojoule: 'kJ', kilojoules: 'kJ', megajoule: 'MJ', megajoules: 'MJ', calorie: 'cal', calories: 'cal', kilocalorie: 'kcal', kilocalories: 'kcal', kcal: 'kcal', cal: 'cal',
    watt: 'W', watts: 'W', kilowatt: 'kW', kilowatts: 'kW', megawatt: 'MW', megawatts: 'MW', gigawatt: 'GW', gigawatts: 'GW',
    btu: 'BTU', btus: 'BTU', quad: 'quad', quads: 'quad', therm: 'therm', therms: 'therm',
    // Metric tons as t or MT (never Mt, a megaton), decades, nanograms, kiloliters, seconds.
    t: 'tonne', MT: 'tonne', decade: 'decade', decades: 'decade', nanogram: 'ng', nanograms: 'ng', kiloliter: 'kL', kiloliters: 'kL', secs: 's',
    celsius: '°C', fahrenheit: '°F',
    // "How many times": times, x, fold and × all mean a plain multiplier.
    times: 'times', x: 'times', X: 'times', fold: 'times', '-fold': 'times',
    // Scale words in a unit's denominator: "per thousand" is "per 1,000".
    hundred: 'n100', thousand: 'n1000', million: 'n1000000',
    ppm: 'ppm', ppb: 'ppb', 'kilowatt-hour': 'kWh', 'kilowatt-hours': 'kWh', 'megawatt-hour': 'MWh', 'megawatt-hours': 'MWh'
  };
  // Compound symbols read as products: kWh is kW h, so "kW·h" and "kWh" agree.
  var COMPOUND = { kWh: ['kW', 'h'], MWh: ['MW', 'h'], GWh: ['GW', 'h'], TWh: ['TW', 'h'], Wh: ['W', 'h'] };
  function normUnit(u){
    u = unsup(String(u || '')).trim();
    if(!u) return '';
    if(/^(?:×|x|X|times|-?fold)$/.test(u)) return 'times';
    u = u.replace(/\b(?:degrees?|deg)\s*(C|F|celsius|fahrenheit)\b/gi, function(m, x){ return '°' + x.charAt(0).toUpperCase(); }).replace(/°\s+([CF])\b/g, '°$1')
      .replace(/\bmetric\s+ton(?:ne)?s?\b/gi, 'tonne').replace(/kilowatt[- ]hours?/gi, 'kWh').replace(/megawatt[- ]hours?/gi, 'MWh')
      .replace(/\bsquare\s+([A-Za-z]+)/gi, '$1^2').replace(/\bsq\.?\s+([A-Za-z]+)/gi, '$1^2').replace(/\bcubic\s+([A-Za-z]+)/gi, '$1^3')
      .replace(/([A-Za-z]+)\s+squared\b/gi, '$1^2').replace(/([A-Za-z]+)\s+cubed\b/gi, '$1^3')
      .replace(/\b(?:per|each|every|a)\b/gi, '/').replace(/\s*[·*•⋅×]\s*/g, ' ').replace(/[()]/g, ' ').replace(/\^/g, '');
    var agg = {};
    u.split('/').forEach(function(part, i){
      part.trim().split(/\s+/).filter(Boolean).forEach(function(tok){
        if(tok === 'of' || tok === 'the' || tok === '1') return;
        // A number in a unit ("per 1,000 people", "/100000"): one token, commas dropped.
        if(/^\d[\d,]*$/.test(tok)){ var nt = 'n' + tok.replace(/,/g, ''); agg[nt] = (agg[nt] || 0) + (i ? -1 : 1); return; }
        if(tok === '×'){ agg.times = (agg.times || 0) + 1; return; }
        var m = /^([A-Za-z°%$µμ][A-Za-z°%µμ-]*?)(-?\d+)?$/.exec(tok);
        if(!m){ agg['?' + tok] = (agg['?' + tok] || 0) + 1; return; }
        var name = m[1].replace(/[µμ]/g, 'u'), low = name.toLowerCase();
        var canon = WORDS[name] || WORDS[low] || (/^[a-z]{4,}s$/.test(name) && WORDS[low.slice(0, -1)]) || name;
        var e = (m[2] ? +m[2] : 1) * (i ? -1 : 1);
        (COMPOUND[canon] || [canon]).forEach(function(c){ agg[c] = (agg[c] || 0) + e; });
      });
    });
    return Object.keys(agg).filter(function(k){ return agg[k]; }).sort().map(function(k){ return agg[k] === 1 ? k : k + agg[k]; }).join(' ');
  }
  /* A crude rate keyed "births per 1,000 people" also accepts "per 1,000",
     "per thousand people" and "/1000": when both units carry a number in the
     denominator, the counted nouns (births, people ...) may be left out. */
  var COUNTED = { person: 1, birth: 1, death: 1, individual: 1, woman: 1, child: 1 };
  function bare(n){ return n.split(' ').filter(function(k){ return !COUNTED[k.replace(/-?\d+$/, '')]; }).join(' '); }
  function unitIs(typed, list){
    var t = normUnit(typed);
    return list.some(function(u){ var w = normUnit(u); return w === t || (/\bn\d+-1\b/.test(w) && /\bn\d+-1\b/.test(t) && bare(w) === bare(t)); });
  }

  /* The same unit with another prefix (kg for g, MWh for kWh), as a factor:
     typed value × factor = value in the wanted unit; null when unrelated. */
  var PREFIX = { T: 1e12, G: 1e9, M: 1e6, k: 1e3, h: 1e2, c: 1e-2, m: 1e-3, u: 1e-6, n: 1e-9 };
  function prefixFactor(typed, want){
    var t = normUnit(typed), w = normUnit(want);
    if(!t || !w || t === w) return t === w ? 1 : null;
    var bareW = String(want).trim(), baseW = bareW.replace(/^[TGMkhcmunµμ](?=[A-Za-z])/, ''), fw = baseW === bareW ? 1 : PREFIX[bareW.charAt(0).replace(/[µμ]/, 'u')];
    for(var p in PREFIX) if(normUnit(p + baseW) === t) return PREFIX[p] / fw;
    if(normUnit(baseW) === t) return 1 / fw;
    return null;
  }

  function places(N){
    if(N.places != null) return N.places;
    return null;
  }
  function tolerance(N){
    if(N.tol != null) return +N.tol;
    var A = Math.abs(+N.answer);
    if(N.rel != null) return +N.rel * A;
    var p = places(N), half = p == null ? 0 : 0.5 * Math.pow(10, -p);
    return Math.max(0.01 * A, half, 1e-12);
  }
  function near(v, A, tol){ return Math.abs(v - A) <= tol + 1e-9 * Math.abs(A); }

  /* A key whose unit starts with a scale word ("billion metric tons",
     "million people") is read in base units, so the scale word typed and the
     one in the key's unit cancel: "10.8 billion metric tons",
     "1.08e10 metric tons" and "10,800,000,000 t" all match a key of 10.8
     billion metric tons (u1-math review). A bare number in the key's scale
     ("10.8") still matches the value. */
  var SCALE_UNIT = /^\s*(thousand|million|billion|trillion)s?\b\s*/i;
  function baseKey(N){
    var m = SCALE_UNIT.exec(String(N.unit || ''));
    if(!m) return null;
    var k = SCALE[m[1].toLowerCase()], o = {}, key;
    for(key in N) o[key] = N[key];
    o.answer = +N.answer * k; o.unit = String(N.unit).replace(SCALE_UNIT, '');
    o.units = (N.units || []).map(function(u){ return String(u).replace(SCALE_UNIT, ''); });
    if(N.tol != null) o.tol = N.tol * k;
    o.places = null;
    o.mistakes = (N.mistakes || []).map(function(mk){ var c = {}, x; for(x in mk) c[x] = mk[x]; c.value = +mk.value * k; if(mk.tol != null) c.tol = mk.tol * k; return c; });
    o.scaleWord = m[1].toLowerCase(); o.scaleK = k;
    return o;
  }
  function numeric(N, typed){
    N = N || {};
    var B = baseKey(N);
    if(B){
      var p0 = readNumber(typed && typeof typed === 'object' ? typed.value : typed);
      // No scale word typed and the number is the key's own size: read it in the key's scale.
      if(p0 && !p0.scale && !/^\s*\S*\s*(?:e|×|x|\*)/.test(String(typed)) && Math.abs(p0.value) < B.scaleK / 10){
        var t2 = typed && typeof typed === 'object' ? { value: String(typed.value) + ' ' + B.scaleWord, unit: typed.unit } : String(typed).replace(/^(\s*[+-]?[0-9.,]+)/, '$1 ' + B.scaleWord);
        return numeric(B, t2);
      }
      return numeric(B, typed);
    }
    var raw = typed && typeof typed === 'object' ? typed.value : typed;
    var p = readNumber(raw);
    if(!p) return { valid: false, correct: false, score: 0, notes: ['Type a number, such as 1250, 2.5 million or 2.5e6, then its unit.'] };
    var unitTyped = typed && typeof typed === 'object' && typed.unit != null && String(typed.unit).trim() ? String(typed.unit).trim() : p.unit;
    var A = +N.answer, tol = tolerance(N), notes = [], mistake = null;
    var accepted = [N.unit].concat(N.units || []).filter(function(u){ return u != null && u !== ''; });
    var ask = N.askUnit != null ? !!N.askUnit : accepted.length > 0;
    // "How many times": the multiplier word is optional, never a lost point.
    if(ask && accepted.length && normUnit(N.unit) === 'times' && (!unitTyped || normUnit(unitTyped) === 'times')){ ask = false; }
    var parts = { value: near(p.value, A, tol), unit: null };
    if(ask && accepted.length){
      if(!unitTyped){ parts.unit = false; notes.push('Units: an answer needs its unit. This one is in ' + N.unit + '.'); }
      else if(unitIs(unitTyped, accepted)) parts.unit = true;
      else {
        parts.unit = false;
        var k = prefixFactor(unitTyped, N.unit);
        if(k != null && near(p.value * k, A, tol)) notes.push('Units: your number is right in ' + unitTyped + ', but the question asks for ' + N.unit + '. Convert before you report it.');
        else notes.push('Units: ' + unitTyped + ' is not the unit of this answer. It is in ' + N.unit + '.');
      }
    }
    if(!parts.value){
      (N.mistakes || []).some(function(mk){
        if(near(p.value, +mk.value, Math.max(tol, tolerance({ answer: mk.value, places: N.places, tol: mk.tol, rel: mk.rel }))) && (!mk.unit || !unitTyped || unitIs(unitTyped, [mk.unit]))){ mistake = mk; return true; }
        return false;
      });
      var v = p.value;
      var unitSaid = notes.length && /right in/.test(notes[0]);
      if(mistake) notes.unshift(mistake.why);
      else if(unitSaid){ /* the unit note already explains the number */ }
      else if(A && near(v * 100, A, tol)) notes.unshift('Value: your number is 100 times too small. A percent is the fraction times 100 (0.84 is 84%).');
      else if(A && near(v / 100, A, tol)) notes.unshift('Value: your number is 100 times too large. Check that you multiplied by 100 only once.');
      else if(A && (near(v / 1000, A, tol) || near(v * 1000, A, tol))) notes.unshift('Value: off by a factor of 1000. Check a prefix (k, M, m) or the word "thousand".');
      else if(A && (near(v / 1e6, A, tol) || near(v * 1e6, A, tol))) notes.unshift('Value: off by a factor of a million. Check "million" or the power of ten (× 10^6).');
      else if(A && (near(v / 1e9, A, tol) || near(v * 1e9, A, tol))) notes.unshift('Value: off by a factor of a billion. Check "billion" or the power of ten (× 10^9).');
      else if(A && near(-v, A, tol)) notes.unshift('Value: the size is right but the sign is wrong. Decide the direction first: a decrease, a loss or a negative cross-price or income elasticity carries a minus sign.');
      else if(A && near(v, A, tol * 10)) notes.unshift('Value: close. Keep every digit until the last step, then round.');
      else notes.unshift('Value: not this number. Check the setup step by step.');
    }
    var graded = ['value', 'unit'].filter(function(k){ return parts[k] !== null; });
    var right = graded.filter(function(k){ return parts[k]; }).length;
    return { valid: true, correct: right === graded.length, score: right / graded.length, value: p.value, scale: p.scale, parts: parts, notes: notes, mistake: mistake, right: right, total: graded.length };
  }

  /* The key as text: rounded to its places (else to 4 significant figures,
     trailing zeros dropped), thousands separated, then the unit. */
  function formatKey(N){
    var a = Number(N.answer), s;
    if(N.places != null) s = a.toFixed(N.places);
    else s = String(+a.toPrecision(Math.abs(a) >= 1e4 ? Math.max(4, Math.floor(Math.log10(Math.abs(a))) + 1) : 4));
    if(Math.abs(a) >= 1e15 || (Math.abs(a) > 0 && Math.abs(a) < 1e-4)) s = (+a.toPrecision(3)).toExponential().replace(/e\+?(-?\d+)/, ' × 10^$1');
    else if(Math.abs(a) >= 1e4) s = s.replace(/^(-?\d+)(\.\d+)?$/, function(m, i, d){ return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d || ''); });
    return s + (N.unit ? ' ' + N.unit : '');
  }

  /* ------------------------------------------------- "Make it specific" */
    // Microeconomics builders: the market, the curve, its direction, the rule (MR = MC,
  // MRP = MRC), the comparison, the outcome.
  var SLOT_NAME = { policy: 'the policy', shock: 'the change', curve: 'the curve', market: 'the market', direction: 'the direction', change: 'the change',
    because: 'the reason', link: 'the next link', rule: 'the rule', quantity: 'the quantity', price: 'the price', profit: 'the profit',
    entry: 'entry or exit', comparison: 'the comparison', strategy: 'the strategy', area: 'the area', wage: 'the wage', claim: 'the claim',
    concept: 'the microeconomics concept', variable: 'the variable', trend: 'the trend' };
  function specific(S, picks){
    var slots = (S && S.slots) || {}, names = Object.keys(slots), out = {}, notes = [];
    if(!names.length) return { valid: false, correct: false, notes: ['This item has no builder.'] };
    if(!picks || names.some(function(n){ return picks[n] == null || picks[n] === ''; })) return { valid: false, correct: false, notes: ['Choose an option in every blank.'] };
    names.forEach(function(n){
      var s = slots[n], ok = +picks[n] === s.correct;
      out[n] = ok;
      if(!ok){ var why = s.why && s.why[+picks[n]]; notes.push('Check ' + (s.label ? s.label.toLowerCase() : SLOT_NAME[n] || n) + (why ? ': ' + why : '.')); }
    });
    return { valid: true, correct: names.every(function(n){ return out[n]; }), slots: out, notes: notes, right: names.filter(function(n){ return out[n]; }).length, total: names.length };
  }

  var DIRECTIONAL = /\b(increase[sd]?|decrease[sd]?|higher|lower|more|less|fewer|greater|smaller|larger|rise[sn]?|rose|fall[sn]?|fell|drop(s|ped)?|grow(s|n)?|decline[sd]?|reduce[sd]?)\b/;
  var VAGUE = /\b(affects?|affected|impacts?|impacted|changes?|changed|alters?|altered|influences?|better|worse)\b/;
  var MECHANISM = /\b(because|since|so that|which (then )?(causes?|leads?|means|lets|allows|reduces?|increases?|shows?|suggests?)|leads? to|results? in|causes?|therefore|as a result|this (shows|suggests|supports|means))\b/;
  // A cited source: "(Source 1)", "Source 2 found", "according to Source 3".
  var CITE = /\bsource\s*[1-3]\b/i;
  function has(t, w){ return t.indexOf(' ' + String(w).toLowerCase()) > -1; }
  function flags(S, text){
    var W = (S && S.write) || {}, t = ' ' + String(text || '').toLowerCase().replace(/[\s\n]+/g, ' ').replace(/[.,;:!()]/g, ' ') + ' ', out = [];
    if(W.directional){
      var dir = DIRECTIONAL.test(t);
      out.push({ rule: 'directional', ok: dir, hint: dir ? '' : 'Say which way: "will increase" or "will decrease", not "will affect" or "will change".' });
      if(!dir && VAGUE.test(t)) out.push({ rule: 'vague', ok: false, hint: '"Affects", "changes" and "impacts" do not say a direction. Name it.' });
    }
    if(W.noQuestion) out.push({ rule: 'noQuestion', ok: String(text || '').indexOf('?') < 0, hint: 'A hypothesis is a statement you can test, not a question.' });
    if(W.variable && W.variable.length) out.push({ rule: 'variable', ok: W.variable.some(function(w){ return has(t, w); }), hint: 'Name the variable the scenario measures (' + W.variable[0] + ').' });
    if(W.otherThan && W.otherThan.length){
      var used = W.otherThan.filter(function(w){ return has(t, w); });
      out.push({ rule: 'otherThan', ok: !used.length, hint: 'The question says "other than" ' + W.otherThan[0] + ': give a different answer.' });
    }
    if(W.mechanism) out.push({ rule: 'mechanism', ok: MECHANISM.test(t), hint: 'Link it: "because ...", "this shows ...", "which suggests ...".' });
    if(W.cite) out.push({ rule: 'cite', ok: CITE.test(t), hint: 'Cite the source you use by its number: "(Source 1)" or "According to Source 3".' });
    if(W.concept && W.concept.length) out.push({ rule: 'concept', ok: W.concept.some(function(w){ return has(t, w); }), hint: 'Name a microeconomics concept and apply it to the evidence (' + W.concept[0] + ', for example).' });
    if(W.restricted && W.restricted.length){
      var only = W.restricted.filter(function(w){ return has(t, w); });
      if(only.length && !(W.concept || []).some(function(w){ return has(t, w); })) out.push({ rule: 'restricted', ok: false, hint: '"' + only[0] + '" does not count here: name the microeconomics concept itself.' });
    }
    if(W.context && W.context.length) out.push({ rule: 'context', ok: W.context.some(function(w){ return has(t, w); }), hint: "Tie it to the scenario, in the question's own words." });
    (W.forbid || []).forEach(function(f){ if(has(t, f)) out.push({ rule: 'forbid', ok: false, hint: 'Avoid "' + f + '" here.' }); });
    return out;
  }

  /* ------------------------------------------------------------ graphs */
  /* ApMicroGrade.graph(spec, response) -> { valid, correct, score, points:
     [{ id, ok, note }], notes, slip }. spec is a graph item's `graph`
     (mic-graph.js, docs/apmicro-architecture.md "graph"), response what
     ApMicroGraph.mount().get() returns. One rubric point per task, scored
     apart as readers do (framework.md section 5, "FRQ scoring rules"):
       labels       every axis and curve label right
       shift        the key's curves moved, each the key's way, nothing else
       equilibrium  E2 where the curves as drawn cross (consistent with the
                    student's own shift, as readers score it)
       outcome      E2 against E1 the key's way (price up, output down ...);
                    needs the right shift
       point        the placed point in the key's region, on the key's curve,
                    or up/down from the equilibrium
     The first wrong point's note is `slip`, the line the feedback leads with:
     "You shifted demand; a rise in input costs shifts supply." */
  // E2 snaps to quarter steps and one shift moves the crossing by half a step, so a
  // point within 0.3 is on the drawn crossing and a point on the old one is not.
  var EQ_TOL = 0.3;
  function merge(a, b){ var o = {}, k; for(k in a || {}) o[k] = a[k]; for(k in b || {}) o[k] = (o[k] || 0) + b[k]; return o; }
  // What a misplaced named point usually means (framework.md section 7).
  var POINT_HINT = {
    'profit-max': 'Find the quantity where MR = MC, then go straight up to the demand curve for the price (not to MR or MC).',
    'mr=mc': 'The profit-maximizing quantity is where MR crosses MC.',
    allocative: 'The allocatively efficient (socially optimal) point is where demand meets MC: P = MC.',
    'fair-return': 'The fair-return price is where demand meets ATC: P = ATC, zero economic profit.',
    'revenue-max': 'Total revenue is largest where MR = 0, at the unit-elastic point of demand.',
    firm: 'A price-taking firm produces where its price line (MR) crosses MC, on the rising part of MC.',
    'min-atc': 'Long-run equilibrium in perfect competition is at the minimum of ATC, where MC crosses it.',
    'min-avc': 'The shutdown point is the minimum of AVC, where MC crosses it.',
    hire: 'A monopsonist hires where MRP = MFC, then pays the wage read down on the labor supply curve, not on MRP.',
    'mrp=mfc': 'The monopsonist hires where MRP crosses MFC.',
    competitive: 'In a competitive labor market the wage and employment are where labor demand (MRP) meets labor supply.',
    efficient: 'The efficient quantity is where marginal social benefit equals marginal social cost.',
    market: 'The market outcome is where demand (MPB) meets supply (MPC).',
    eq: 'The equilibrium is where demand meets supply.'
  };
  function GR(){ return root.ApMicroGraph; }
  // The graph's usual name in a label note ("the vertical axis of the AD-AS graph").
  var GNAME = { ppc: 'PPC', sd: 'supply and demand graph', 'sd-micro': 'supply and demand graph', costs: 'cost curve graph', pc: 'side-by-side market and firm graphs',
    monopoly: 'monopoly graph', monocomp: 'monopolistic competition graph', labor: 'labor market and firm graphs', monopsony: 'monopsony graph',
    externality: 'externality graph', lorenz: 'Lorenz curve graph' };
  /* key.alt: other accepted shift sets ([[{ curve, dir }]]), for the changes the exam
     credits either way (a deficit as DLF right or SLF left; docs/apmicro-needs-author.md
     f-one-curve-keys). The response is graded against the key and each alternative,
     and the best result is kept, so the equilibrium and outcome follow the graph the
     student drew. */
  function graph(spec, resp){
    var alts = (spec && spec.key && spec.key.alt) || [];
    var best = graph1(spec, resp), sh = (resp && resp.shifts) || {};
    // On a tie, the set whose curves the student moved explains the slip best.
    var mine = function(set){ var cs = set.map(function(x){ return x.curve; }).sort().join(), mv = Object.keys(sh).filter(function(c){ return sh[c]; }).sort().join(); return cs === mv; };
    var bestMine = mine((spec.key && spec.key.shifts) || []);
    alts.forEach(function(a){
      var k = {}; for(var x in spec.key) if(x !== 'alt' && x !== 'outcome') k[x] = spec.key[x];
      k.shifts = a;
      var s2 = {}; for(var y in spec) s2[y] = spec[y];
      s2.key = k;
      // The alt's outcome is read off its own shifts, on the words the key
      // states, leaving out any its shifts leave to their sizes.
      if(spec.key.outcome){
        var o = GR().outcome(s2, GR().keyOffsets(s2)), ind = GR().indeterminate(s2, a), hold = spec.key.hold || [];
        if(o){ k.outcome = {}; Object.keys(spec.key.outcome).forEach(function(w){ if(w in o && (ind.indexOf(w) < 0 || hold.indexOf(w) > -1)) k.outcome[w] = o[w]; }); }
      }
      var g = graph1(s2, resp);
      if(g.right > best.right || (g.right === best.right && !bestMine && mine(a))){ best = g; bestMine = mine(a); }
    });
    return best;
  }
  function graph1(spec, resp){
    var M = GR();
    if(!M) throw new Error('ApMicroGrade.graph needs ApMicroGraph (mic-graph.js)');
    var k = M.KINDS[spec.kind], does = spec.do || [], key = spec.key || {}, r = resp || {}, sh = r.shifts || {}, pts = [];
    var cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
    var moved = Object.keys(sh).filter(function(c){ return sh[c]; });
    var valid = moved.length > 0 || !!r.point || Object.keys(r.labels || {}).length > 0 || (r.shade || []).length > 0 || (r.line != null && does.indexOf('line') > -1 && r.line !== M.lineStart(spec)) || (does.indexOf('shift') < 0 && does.indexOf('shade') < 0);
    if(does.indexOf('label') > -1){
      var wrong = M.labelSlots(spec).filter(function(s){ return (r.labels || {})[s] !== M.slotAnswer(spec, s); });
      var first = wrong[0], note = '', axisSlot = /^f?[xy]$/.test(first || ''), two = M.panels(spec).length > 1, ld = M.lineDef(spec);
      if(axisSlot){
        var got = (r.labels || {})[first], hz = first.slice(-1) === 'x' ? 'horizontal' : 'vertical', where = two ? (first.charAt(0) === 'f' ? "firm's " : "market's ") : '';
        note = !got ? 'Label the ' + where + hz + ' axis.' :
          'The ' + where + hz + ' axis of the ' + (GNAME[spec.kind] || k.title.toLowerCase()) + ' is ' + M.labelText(M.slotAnswer(spec, first), spec.names) + ', not ' + M.labelText(got, spec.names) + '.';
      } else if(first && ld && first === ld.id && (r.labels || {})[first]) note = spec.kind === 'pc' ? "A perfectly competitive firm is a price taker: its demand is the horizontal line at the market price, labeled d = MR = AR = P." : 'The line is ' + M.curveName(ld.id, spec) + '.';
      else if(first) note = (r.labels || {})[first] ? 'One curve has the wrong label: check which curve is ' + M.curveName(first, spec) + '.' : 'Label every curve and line.';
      pts.push({ id: 'labels', ok: !wrong.length, note: note });
    }
    var want = M.keyOffsets(spec), shiftOk = false;
    if(does.indexOf('shift') > -1){
      var cs = M.curves(spec, {}), need = Object.keys(want), because = key.because ? ' ' + key.because : '';
      var missing = need.filter(function(c){ return !sh[c]; }), extra = moved.filter(function(c){ return !want[c]; });
      var backwards = need.filter(function(c){ return sh[c] && (sh[c] > 0) !== (want[c] > 0); });
      var n2 = '';
      if(!moved.length) n2 = 'Nothing moved yet: shift the curve the change affects.';
      else if(extra.length && missing.length){
        var e = extra[0], m = missing[0];
        n2 = (spec.slips && spec.slips[e]) || 'You shifted ' + M.curveName(e, spec) + ';' + (because ? because + ' shifts ' : ' the change shifts ') + M.curveName(m, spec) + '.';
      } else if(backwards.length){
        var b = backwards[0], c = M.find(cs, b);
        n2 = cap(M.curveName(b, spec)) + ' is the right curve, but it shifts ' + M.dirWord(c.shape, want[b]) + ', not ' + M.dirWord(c.shape, sh[b]) + '.';
      } else if(missing.length) n2 = cap(M.curveName(missing[0], spec)) + ' shifts too' + (key.because ? ' (' + key.because + ')' : '') + '.';
      else if(extra.length) n2 = (spec.slips && spec.slips[extra[0]]) || 'Only ' + need.map(function(c){ return M.curveName(c, spec); }).join(' and ') + ' shift' + (need.length === 1 ? 's' : '') + ' here; ' + M.curveName(extra[0], spec) + ' stays put.';
      shiftOk = !n2;
      pts.push({ id: 'shift', ok: shiftOk, note: n2 });
    }
    if(does.indexOf('equilibrium') > -1){
      var at = M.eq(spec, sh), E = r.eq, near = at && E && Math.abs(E[0] - at[0]) <= EQ_TOL && Math.abs(E[1] - at[1]) <= EQ_TOL;
      pts.push({ id: 'equilibrium', ok: !!near, note: near ? '' : !at ? 'The curves you drew do not cross on the graph.' : 'Put E2 where the curves you drew cross now.' });
      if(key.outcome){
        // An axis the shifts leave to their sizes (two curves moving) is not
        // graded, whichever set (the key's or the student's) makes it so,
        // unless key.hold pins it (a long run that returns to full employment).
        var hold = key.hold || [], ind = M.indeterminate(spec, key.shifts).concat(M.indeterminate(spec, sh));
        var o = M.outcome(spec, sh) || {}, ws = Object.keys(key.outcome).filter(function(w){ return ind.indexOf(w) < 0 || hold.indexOf(w) > -1; }), off = ws.filter(function(w){ return o[w] !== key.outcome[w]; });
        var word = function(d){ return d === 'up' ? 'rises' : d === 'down' ? 'falls' : 'stays the same'; };
        // graded from the curves drawn, as E2 is (micro3 review): a shift that is not the key's but gives the same
        // result at E2 (labor demand alone for demand and MRP) keeps this point
        pts.push({ id: 'outcome', ok: !!near && !off.length, note: !near ? 'Mark the new equilibrium to show what happens.' :
          off.length ? 'At the new equilibrium the ' + off[0] + ' ' + word(key.outcome[off[0]]) + '.' : '' });
      }
    }
    if(does.indexOf('point') > -1){
      var P = key.point || {}, p = r.point, ok = !!p, n3 = p ? '' : 'Place the point.';
      if(p && P.at){
        // A named point read off the curves as the student drew them (their own shift and line).
        var want = M.named(spec, M.fixedOffsets ? merge(M.fixedOffsets(spec), sh) : sh, P.at, does.indexOf('line') > -1 ? r.line : null), tol = P.tol || EQ_TOL;
        if(!want){ ok = false; n3 = 'The curves as drawn give no such point on the graph.'; }
        else if(Math.abs(p[0] - want[0]) > tol || Math.abs(p[1] - want[1]) > tol){ ok = false; n3 = (spec.slips && spec.slips.point) || POINT_HINT[P.at] || 'The point is not where the curves say it is.'; }
      }
      if(p && P.region){ var rg = M.region(spec, {}, p); if(rg !== P.region){ ok = false; n3 = P.region === 'inside' ? 'Unemployed or wasted resources put the economy inside the curve.' : P.region === 'outside' ? 'A point the economy cannot reach now lies outside the curve.' : 'Full, efficient use of resources is a point on the curve.'; } }
      if(p && ok && P.on){ var c3 = M.find(M.curves(spec, {}), P.on); if(M.distTo(c3, p) > EQ_TOL){ ok = false; n3 = 'The point belongs on ' + M.curveName(P.on) + '.'; } }
      if(p && ok && (P.x || P.y)){
        var e0 = M.eq(spec, {}), dx = p[0] - e0[0], dy = p[1] - e0[1], fx = P.x && (P.x === 'up' ? dx <= 0.2 : dx >= -0.2), fy = P.y && (P.y === 'up' ? dy <= 0.2 : dy >= -0.2);
        if(fx || fy){ ok = false; n3 = 'Compared with the starting equilibrium, the point should be ' + [P.x ? (P.x === 'up' ? 'to the right' : 'to the left') : '', P.y ? (P.y === 'up' ? 'higher' : 'lower') : ''].filter(Boolean).join(' and ') + '.'; }
      }
      pts.push({ id: 'point', ok: ok, note: n3 });
    }
    if(does.indexOf('line') > -1){
      var KL = key.line || {}, lv = r.line, ln = '', ld2 = M.lineDef(spec), lname = M.curveName(ld2.id, spec);
      if(lv == null) ln = 'Place ' + lname + '.';
      else if(KL.at != null){ if(Math.abs(lv - KL.at) > EQ_TOL) ln = cap(lname) + ' belongs at ' + KL.at + '.'; }
      else if(KL.side){ var e3 = M.eq(spec, sh) || M.eq(spec, {}); if(KL.side === 'below' ? !(lv < e3[1] - 0.2) : !(lv > e3[1] + 0.2)) ln = (spec.slips && spec.slips[ld2.id]) || (ld2.id === 'Pc' ? 'A binding price ceiling sits below the equilibrium price; above it, it changes nothing.' : ld2.id === 'Pf' ? 'A binding price floor sits above the equilibrium price; below it, it changes nothing.' : cap(lname) + ' sits ' + KL.side + ' the equilibrium.'); }
      else if(KL.to === 'eq'){ var e4 = M.eq(spec, sh); if(!e4 || Math.abs(lv - e4[1]) > EQ_TOL) ln = (spec.slips && spec.slips[ld2.id]) || (spec.kind === 'pc' ? "The firm takes the market price: draw d = MR = AR = P level with the market's price as you drew it." : spec.kind === 'labor' ? 'The firm takes the market wage: draw its labor supply level with the wage set in the market.' : cap(lname) + ' sits at the equilibrium.'); }
      else if(KL.to){ var np = M.named(spec, sh, KL.to); if(!np || Math.abs(lv - np[1]) > EQ_TOL) ln = (spec.slips && spec.slips[ld2.id]) || POINT_HINT[KL.to] || cap(lname) + ' is not at the right height.'; }
      pts.push({ id: 'line', ok: !ln, note: ln });
    }
    if(does.indexOf('shade') > -1){
      var A = M.areas(spec), R = A.regions, keyNames = [].concat(key.shade || []), want2 = M.regionCells(spec, keyNames), got2 = (r.shade || []).slice().sort();
      var kw = keyNames.map(function(n){ return M.REGION[n] || n; }).join(' and '), sn = '';
      var same = function(a, b){ return a.length === b.length && a.every(function(x, i){ return x === b[i]; }); };
      if(!got2.length) sn = 'Shade the area: tap each part of it.';
      else if(!same(got2, want2)){
        var other = Object.keys(R).filter(function(n){ return keyNames.indexOf(n) < 0 && same(R[n].slice().sort(), got2); })[0];
        var sub = got2.every(function(c){ return want2.indexOf(c) > -1; }), sup = want2.every(function(c){ return got2.indexOf(c) > -1; });
        if(other) sn = (spec.slips && spec.slips[other]) || 'You shaded ' + (M.REGION[other] || other) + '; the question asks for ' + kw + '.';
        else if(sub) sn = 'That is only part of ' + kw + ': shade all of it. ' + (M.REGION_HINT[keyNames[0]] || '');
        else if(sup) sn = 'You shaded more than ' + kw + '. ' + (M.REGION_HINT[keyNames[0]] || '');
        else sn = 'That is not ' + kw + '. ' + (M.REGION_HINT[keyNames[0]] || '');
        sn = sn.trim();
      }
      pts.push({ id: 'shade', ok: !sn, note: sn });
    }
    var right = pts.filter(function(x){ return x.ok; }).length, bad = pts.filter(function(x){ return !x.ok; });
    return { valid: valid, correct: pts.length > 0 && !bad.length, score: pts.length ? right / pts.length : 0, points: pts, right: right, total: pts.length,
      notes: bad.map(function(x){ return x.note; }).filter(Boolean), slip: bad.length ? bad[0].note : '' };
  }

  root.ApMicroGrade = { readNumber: readNumber, normUnit: normUnit, unitIs: unitIs, prefixFactor: prefixFactor, tolerance: tolerance,
    numeric: numeric, formatKey: formatKey, specific: specific, flags: flags, graph: graph, POINT_HINT: POINT_HINT,
    // ApMicroGrade.matrix(spec, response): a payoff matrix item (mic-matrix.js), graded exactly.
    matrix: function(spec, resp){ if(!root.ApMicroMatrix) throw new Error('ApMicroGrade.matrix needs ApMicroMatrix (mic-matrix.js)'); return root.ApMicroMatrix.grade(spec, resp); }, SCALE: SCALE };
})(typeof window !== 'undefined' ? window : globalThis);
