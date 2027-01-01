/* Calculus graders: CclGrade (docs/collegecalculus-architecture.md "Grading"). Pure, no DOM: the question engine
   (ccl-questions.js), the written problems' "check my number" box, the tools, the content check and the tests all
   call it. Nothing here is graded by an AI model.

     CclGrade.readNumber(typed) -> { value, unit, scale, frac } or null
       "1/8", "2 / 16", "1 in 8", "1 out of 8", ".125", "0.125", "12.5%", "1,250 plants", "2.5 million", "1.2e-3".
       frac is true when a fraction was typed; "%" is read as the unit.
     CclGrade.isProb(N) -> the answer is a probability or a fraction of a whole: N.prob when set, else a key from 0
       to 1 with no unit and no fixed decimals (N.places), or one in percent (unit "%"). For those, 1/8, 2/16,
       0.125, .125 and 12.5% are the same answer. Set prob: false on a number below 1 that is not a probability (a
       chi-square value), or give it N.places.
     CclGrade.fraction(v) -> "3/8" when v is a fraction collegecalculus makes (a denominator of 2s and 3s), else ''.
     CclGrade.normUnit(u), unitIs(typed, list) -> units compared without case, plurals or "per" spellings.
     CclGrade.tolerance(N) -> the allowed distance from the key: N.tol (absolute) or N.rel (relative) if given, else
       the larger of 1% of the key and half a unit in the key's last shown place (N.places). With neither given, a
       probability correctly rounded to two or more digits is right too (3/16 as 0.19).
     CclGrade.numeric(N, typed | { value, unit }) ->
       { valid, correct, score, value, parts: { value, unit }, notes, mistake }
       N: { answer, unit?, units?: [other accepted spellings], askUnit? (default: true when unit is set and is not "%"), places?,
            tol?, rel?, prob?, mistakes?: [{ value, why, unit? }] }
       Value and unit are graded separately; authored mistakes are matched first, then the common slips (a missing
       percent sign, the chance it does NOT happen, the sign, rounding too early).
     CclGrade.formatKey(N) -> the key as text: "1/8 (0.125)" for a probability, "128 plants".
     CclGrade.specific(S, picks) -> { valid, correct, slots: { name: bool }, notes }
       the builder: picks = { slot: option index }, every slot graded exactly.
     CclGrade.flags(S, text) -> [{ rule, ok, hint }]
       the free-text layer: hints only, never a score. Rules from S.write: directional, noQuestion, variable [words],
       otherThan [words that must not appear], mechanism, context [words], forbid [phrases]. */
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
    // A fraction ("3/8", "6 / 16", ".5/2"), or "3 in 8", "3 out of 8": one number.
    var fr = /^([+-]?)\s*(\d[\d,]*\.?\d*|\.\d+)\s*(?:\/|\bin\b|\bout\s+of\b)\s*(\d[\d,]*\.?\d*|\.\d+)(?![\d.])\s*(.*)$/i.exec(s);
    if(fr){
      var top = parseFloat(fr[2].replace(/,/g, '')), bot = parseFloat(fr[3].replace(/,/g, ''));
      // "3/4 * 1/2" is a setup, not an answer.
      // The 2 in "32/5 m/s^2" belongs to the unit.
      if(!bot || /[0-9*+=^]|^\//.test(fr[4].replace(/([A-Za-z°])(?:\^|\*\*)?-?[0-9]+/g, '$1')) || /\/\s*[0-9]/.test(fr[4])) return null;
      return { value: (fr[1] === '-' ? -1 : 1) * top / bot, unit: fr[4].trim().replace(/^of\s+(?:the\s+)?/i, ''), scale: null, digits: fr[2], frac: true };
    }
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
    person: 'person', people: 'person', persons: 'person', patient: 'person', patients: 'person', individual: 'ind', individuals: 'ind', cell: 'cell', cells: 'cell', beat: 'beat', beats: 'beat', breath: 'breath', breaths: 'breath', week: 'wk', weeks: 'wk', hectare: 'ha', hectares: 'ha', species: 'species', mmhg: 'mmHg', offspring: 'offspring',
    // Units a chemistry or physics student may spell out. One letter symbols are matched as typed (m is not M).
    'meter': 'm', 'meters': 'm', 'metre': 'm', 'metres': 'm', 'centimeter': 'cm', 'centimeters': 'cm',
    'millimeter': 'mm', 'millimeters': 'mm', 'kilometer': 'km', 'kilometers': 'km', 'nanometer': 'nm',
    'nanometers': 'nm', 'picometer': 'pm', 'picometers': 'pm', 'micrometer': 'um', 'micrometers': 'um', 'micron': 'um',
    'microns': 'um', 'second': 's', 'seconds': 's', 'sec': 's', 'millisecond': 'ms', 'milliseconds': 'ms', 'hour': 'h',
    'hours': 'h', 'hr': 'h', 'day': 'day', 'gram': 'g', 'grams': 'g', 'kilogram': 'kg', 'kilograms': 'kg',
    'milligram': 'mg', 'milligrams': 'mg', 'microgram': 'ug', 'micrograms': 'ug', 'liter': 'L', 'liters': 'L',
    'litre': 'L', 'litres': 'L', 'l': 'L', 'milliliter': 'mL', 'milliliters': 'mL', 'ml': 'mL', 'microliter': 'uL',
    'microliters': 'uL', 'mole': 'mol', 'moles': 'mol', 'millimole': 'mmol', 'millimoles': 'mmol', 'kelvin': 'K',
    'kelvins': 'K', 'molar': 'M', 'molars': 'M', 'molal': 'm', 'molals': 'm', 'joule': 'J', 'joules': 'J',
    'kilojoule': 'kJ', 'kilojoules': 'kJ', 'calorie': 'cal', 'calories': 'cal', 'kilocalorie': 'kcal',
    'kilocalories': 'kcal', 'volt': 'V', 'volts': 'V', 'millivolt': 'mV', 'millivolts': 'mV', 'kilovolt': 'kV',
    'kilovolts': 'kV', 'ampere': 'A', 'amperes': 'A', 'amp': 'A', 'milliampere': 'mA', 'milliamperes': 'mA',
    'milliamp': 'mA', 'milliamps': 'mA', 'coulomb': 'C', 'coulombs': 'C', 'pascal': 'Pa', 'pascals': 'Pa',
    'kilopascal': 'kPa', 'kilopascals': 'kPa', 'atmosphere': 'atm', 'atmospheres': 'atm', 'torr': 'torr',
    'newton': 'N', 'newtons': 'N', 'kilonewton': 'kN', 'kilonewtons': 'kN', 'watt': 'W', 'watts': 'W',
    'kilowatt': 'kW', 'kilowatts': 'kW', 'hertz': 'Hz', 'hz': 'Hz', 'kilohertz': 'kHz', 'kilohertzs': 'kHz',
    'megahertz': 'MHz', 'megahertzs': 'MHz', 'ohm': 'ohm', 'farad': 'F', 'farads': 'F', 'microfarad': 'uF',
    'microfarads': 'uF', 'picofarad': 'pF', 'picofarads': 'pF', 'tesla': 'T', 'teslas': 'T', 'millitesla': 'mT',
    'milliteslas': 'mT', 'weber': 'Wb', 'webers': 'Wb', 'henry': 'H', 'henries': 'H', 'electronvolt': 'eV',
    'electronvolts': 'eV', 'ev': 'eV', 'kev': 'keV', 'mev': 'MeV', 'degree': 'deg', 'degrees': 'deg', 'deg': 'deg',
    'radian': 'rad', 'radians': 'rad', 'revolution': 'rev', 'revolutions': 'rev', 'diopter': 'D', 'diopters': 'D',
    'dioptre': 'D', 'dioptres': 'D', 'decibel': 'dB', 'decibels': 'dB', 'db': 'dB', 'becquerel': 'Bq',
    'becquerels': 'Bq', 'curie': 'Ci', 'curies': 'Ci', 'gray': 'Gy', 'grays': 'Gy', 'sievert': 'Sv', 'sieverts': 'Sv',
    'atom': 'atom', 'atoms': 'atom', 'molecule': 'molecule', 'molecules': 'molecule', 'ion': 'ion',
    'electron': 'electron', 'electrons': 'electron', 'amu': 'u', 'secs': 's', 'hrs': 'h', 'days': 'day', 'mols': 'mol',
    'mol': 'mol', 'amps': 'A', 'ohms': 'ohm', '°': 'deg', 'Ω': 'ohm', 'Å': 'angstrom', 'angstrom': 'angstrom',
    '°C': 'degC', 'degC': 'degC', 'celsius': 'degC', 'g/mL': 'g/mL',
    generation: 'generation', generations: 'generation', year: 'yr', years: 'yr', yr: 'yr', yrs: 'yr', minute: 'min', minutes: 'min', min: 'min', mins: 'min',
    times: 'times', x: 'times', X: 'times', fold: 'times', '-fold': 'times',
    hundred: 'n100', thousand: 'n1000', million: 'n1000000'
  };
  function normUnit(u){
    u = unsup(String(u || '')).trim().replace(/\bbpm\b/gi, 'beat/min');
    if(!u) return '';
    if(/^(?:×|x|X|times|-?fold)$/.test(u)) return 'times';
    u = u.replace(/\bdegrees?\s+(?:c|celsius)\b/gi, '°C').replace(/°\s*C\b/g, 'degC').replace(/\belectron\s+volts?\b/gi, 'eV')
      .replace(/\bsquare\s+([A-Za-z]+)/gi, '$1^2').replace(/\bsq\.?\s+([A-Za-z]+)/gi, '$1^2').replace(/\bcubic\s+([A-Za-z]+)/gi, '$1^3')
      .replace(/([A-Za-z]+)\s+squared\b/gi, '$1^2').replace(/([A-Za-z]+)\s+cubed\b/gi, '$1^3')
      .replace(/\b(?:per|each|every)\b/gi, '/').replace(/\s*[·*•⋅×]\s*/g, ' ').replace(/[()]/g, ' ').replace(/\^/g, '');
    var agg = {};
    u.split('/').forEach(function(part, i){
      part.trim().split(/\s+/).filter(Boolean).forEach(function(tok){
        if(tok === 'of' || tok === 'the' || tok === '1') return;
        // A number in a unit ("per 1,000 people", "/100000"): one token, commas dropped.
        if(/^\d[\d,]*$/.test(tok)){ var nt = 'n' + tok.replace(/,/g, ''); agg[nt] = (agg[nt] || 0) + (i ? -1 : 1); return; }
        if(tok === '×'){ agg.times = (agg.times || 0) + 1; return; }
        var m = /^([A-Za-z°%$µμΩÅ][A-Za-z°%µμΩ-]*?)(-?\d+)?$/.exec(tok);
        if(!m){ agg['?' + tok] = (agg['?' + tok] || 0) + 1; return; }
        var name = m[1].replace(/[µμ]/g, 'u').replace(/([mku])Ω/g, '$1ohm'), low = name.toLowerCase();
        var canon = WORDS[name] || WORDS[low] || (/^[a-z]{4,}s$/.test(name) && (WORDS[low.slice(0, -1)] || (/[^su]s$/.test(low) && low.slice(0, -1)))) || (/^[A-Za-z]{4,}$/.test(name) ? low : name);
        var e = (m[2] ? +m[2] : 1) * (i ? -1 : 1);
        agg[canon] = (agg[canon] || 0) + e;
      });
    });
    return Object.keys(agg).filter(function(k){ return agg[k]; }).sort().map(function(k){ return agg[k] === 1 ? k : k + agg[k]; }).join(' ');
  }
  function unitIs(typed, list){
    var t = normUnit(typed);
    return list.some(function(u){ return normUnit(u) === t; });
  }

  /* Is the key a probability (or a fraction of a whole)? See the header. */
  function isProb(N){
    if(N.prob != null) return !!N.prob;
    var a = +N.answer;
    if(normUnit(N.unit) === '%') return a >= 0 && a <= 100;
    return !N.unit && N.places == null && a >= 0 && a <= 1;
  }
  /* v as a fraction whose denominator has only 2s and 3s (crosses of any size), reduced; '' otherwise. */
  function fraction(v){
    v = +v;
    if(!(v > 0 && v < 1)) return '';
    for(var a = 1; a <= 4096; a *= 2) for(var q = a; q <= 4096; q *= 3){
      var t = Math.round(v * q);
      if(q > 1 && t && Math.abs(v * q - t) < 1e-7){ var x = t, y = q; while(y){ var z = x % y; x = y; y = z; } return (t / x) + '/' + (q / x); }
    }
    return '';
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

  /* A probability typed as a decimal or percent that is the key correctly rounded, with two or more digits kept
     (3/16 as 0.19 or 18.8%), is right. */
  function roundedTo(p, shown, v, A){
    if(p.frac || p.scale) return false;
    var dec = (String(p.digits).split('.')[1] || '').length, sig = String(p.digits).replace('.', '').replace(/^0+/, '').length;
    return sig >= 2 && Math.abs(v - A) <= 0.5 * Math.pow(10, -dec) * Math.abs(shown ? v / shown : 1) + 1e-12;
  }

  var EXACT = /π|√|(?:pi|sqrt|cbrt|ln|log|exp|sinh?|cosh?|tanh?)(?![a-z])|(?:^|[^a-z])e(?:\^|$)/i;
  function numeric(N, typed){
    N = N || {};
    var raw = typed && typeof typed === 'object' ? typed.value : typed;
    var p = readNumber(raw), prob = isProb(N);
    // 54π or 2√3 is not the number 54 or 2: ask for the decimal, never mark it wrong.
    if(EXACT.test(String(raw || ''))) return { valid: false, correct: false, score: 0, notes: ['This box takes a plain number. Work out the decimal and type that, such as 9.42 for 3π.'] };
    if(!p) return { valid: false, correct: false, score: 0, notes: [/[*×+^]|\d\s*\/\s*\d.*\//.test(String(raw || '')) ? 'Work it out first, then type one number, such as 3/8 or 0.375.' : prob ? 'Type a fraction, a decimal or a percent, such as 3/8, 0.375 or 37.5%.' : 'Type a number, such as 128 or 3.84.'] };
    var unitTyped = typed && typeof typed === 'object' && typed.unit != null && String(typed.unit).trim() ? String(typed.unit).trim() : p.unit;
    var A = +N.answer, tol = tolerance(N), notes = [], mistake = null;
    /* A probability may be typed as a fraction, a decimal or a percent: put what was typed in the key's scale. A
       key with the unit "%" is in percent; any other is a decimal. */
    var pctKey = normUnit(N.unit) === '%', pctTyped = normUnit(unitTyped) === '%', v0 = p.value;
    if(pctTyped && !pctKey){
      /* 16% and 0.16 are the same number: a key with no unit takes the percent even with prob: false. */
      if(prob || (!N.unit && near(v0 / 100, A, tol))) p.value = v0 / 100;
      else return { valid: true, correct: false, score: 0, value: v0, parts: { value: false, unit: null }, notes: ['This answer is a number' + (N.unit ? ' of ' + N.unit : '') + ', not a percent.'], mistake: null, right: 0, total: 1 };
    } else if(pctKey && prob && !pctTyped && (p.frac || Math.abs(v0) <= 1) && !near(v0, A, tol)){ p.value = v0 * 100; unitTyped = '%'; }
    var accepted = [N.unit].concat(N.units || []).filter(function(u){ return u != null && u !== ''; });
    var ask = N.askUnit != null ? !!N.askUnit : accepted.length > 0 && !pctKey;
    // "How many times": the multiplier word is optional, never a lost point.
    if(ask && accepted.length && normUnit(N.unit) === 'times' && (!unitTyped || normUnit(unitTyped) === 'times')){ ask = false; }
    var parts = { value: near(p.value, A, tol) || (prob && N.tol == null && N.rel == null && roundedTo(p, v0, p.value, A)), unit: null };
    if(ask && accepted.length){
      if(!unitTyped){ parts.unit = false; notes.push('Units: an answer needs its unit. This one is in ' + N.unit + '.'); }
      else if(unitIs(unitTyped, accepted)) parts.unit = true;
      else {
        parts.unit = false;
        notes.push('Units: ' + unitTyped + ' is not the unit of this answer. It is in ' + N.unit + '.');
      }
    }
    if(!parts.value){
      (N.mistakes || []).some(function(mk){
        // 0.944 for 0.9436 is rounding, not the mistake 0.94.
        if(Math.abs(p.value - mk.value) <= Math.abs(p.value - A) && near(p.value, +mk.value, Math.max(tol, tolerance({ answer: mk.value, places: N.places, tol: mk.tol, rel: mk.rel }))) && (!mk.unit || !unitTyped || unitIs(unitTyped, [mk.unit]))){ mistake = mk; return true; }
        return false;
      });
      var v = p.value;
      if(mistake) notes.unshift(mistake.why);
      else if(prob && !pctKey && !pctTyped && !p.frac && v > 1 && near(v / 100, A, tol)) notes.unshift('Value: the number is right as a percent. Type the percent sign, or write it as a decimal: ' + p.value + '% is ' + (+(v / 100).toPrecision(6)) + '.');
      else if(prob && A !== 0.5 && near(v, (pctKey ? 100 : 1) - A, Math.min(tol, 0.02 * (pctKey ? 100 : 1)))) notes.unshift('Value: that is the chance it does not happen. Subtract it from 1.');
      else if(prob && v > (pctKey ? 100 : 1) + 1e-9) notes.unshift('Value: a probability is never more than 1 (100%). Check whether you added where you should multiply.');
      else if(A && near(-v, A, tol)) notes.unshift('Value: the size is right but the sign is wrong. Check the order of the subtraction.');
      else if(A && near(v, A, tol * 2) && Math.abs(v - A) <= 0.25 * Math.abs(A)) notes.unshift('Value: close. Keep every digit until the last step, then round.');
      else if(A && isFinite(v)) notes.unshift('Value: not this number. ' + (A < 0 && v < 0 ? 'Yours is too ' + (v < A ? 'large' : 'small') + ' a decrease' : 'Yours is too ' + (v > A ? 'high' : 'low')) + '; check the setup step by step.');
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
    if(isProb(N)){
      var pc = normUnit(N.unit) === '%', f = fraction(pc ? a / 100 : a);
      if(f) return pc ? String(+a.toPrecision(4)) + '% (' + f + ')' : f + ' (' + String(+a.toPrecision(4)) + ')';
    }
    if(N.places != null) s = a.toFixed(N.places);
    else s = String(+a.toPrecision(Math.abs(a) >= 1e4 ? Math.max(4, Math.floor(Math.log10(Math.abs(a))) + 1) : 4));
    if(Math.abs(a) >= 1e15 || (Math.abs(a) > 0 && Math.abs(a) < 1e-4)) s = (+a.toPrecision(3)).toExponential().replace(/e\+?(-?\d+)/, ' × 10^$1');
    else if(Math.abs(a) >= 1e4) s = s.replace(/^(-?\d+)(\.\d+)?$/, function(m, i, d){ return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d || ''); });
    return s + (N.unit ? (N.unit === '%' ? '' : ' ') + N.unit : '');
  }

  /* ------------------------------------------------- "Make it specific" */
  var SLOT_NAME = { iv: 'the independent variable', dv: 'the dependent variable', direction: 'the direction', change: 'the change', because: 'the reason',
    control: 'the control', purpose: "the control's purpose", constant: 'the constant', cause: 'the cause', effect: 'the effect', mechanism: 'how it works',
    solution: 'the solution', fit: 'how it fits the scenario', policy: 'policy or technology', scale: 'the scale', pro: 'the advantage', con: 'the disadvantage', trend: 'the trend' };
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
  var MECHANISM = /\b(because|since|so that|which (then )?(causes?|leads?|means|lets|allows|reduces?|increases?)|leads? to|results? in|causes?|by (reducing|increasing|removing|absorbing|trapping|filtering|blocking|capturing|allowing|preventing)|therefore|as a result)\b/;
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
    if(W.mechanism) out.push({ rule: 'mechanism', ok: MECHANISM.test(t), hint: 'Say how it works: "because ...", "which reduces ...", "by trapping ...".' });
    if(W.context && W.context.length) out.push({ rule: 'context', ok: W.context.some(function(w){ return has(t, w); }), hint: "Tie it to the scenario, in the question's own words." });
    (W.forbid || []).forEach(function(f){ if(has(t, f)) out.push({ rule: 'forbid', ok: false, hint: 'Avoid "' + f + '" here.' }); });
    return out;
  }

  root.CclGrade = { readNumber: readNumber, normUnit: normUnit, unitIs: unitIs, isProb: isProb, fraction: fraction, tolerance: tolerance,
    numeric: numeric, formatKey: formatKey, specific: specific, flags: flags, SCALE: SCALE };
})(typeof window !== 'undefined' ? window : globalThis);
