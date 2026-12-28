/* Precipitation Lab: ions, solubility rules, the model and the problems (GchMath.precipitationLab). Pure functions, no DOM.
   docs/tools-v2-precipitation-lab-brief.md. OWNED BY THIS TOOL ONLY.

   fate(cation, anion): 's' stays dissolved, 'i' makes a solid, 'x' never used here (it dissolves a little, or something else
   happens as well: silver with hydroxide gives an oxide, copper(II) with iodide is a redox reaction, and so on). The 's' and 'i'
   entries follow the table in the course's notes. Numbers in a solid come from the charges alone. */
(function(G){
  'use strict';
  var M = G.GchMath;
  var CAT = { Na: ['Na', 1, 'sodium'], K: ['K', 1, 'potassium'], NH4: ['NH4', 1, 'ammonium'], Ag: ['Ag', 1, 'silver'], Pb: ['Pb', 2, 'lead(II)'], Ba: ['Ba', 2, 'barium'], Sr: ['Sr', 2, 'strontium'], Ca: ['Ca', 2, 'calcium'], Mg: ['Mg', 2, 'magnesium'], Cu: ['Cu', 2, 'copper(II)'], Ni: ['Ni', 2, 'nickel(II)'], Zn: ['Zn', 2, 'zinc'], Co: ['Co', 2, 'cobalt(II)'], Fe: ['Fe', 3, 'iron(III)'], Al: ['Al', 3, 'aluminum'] };
  var AN = { NO3: ['NO3', 1, 'nitrate'], Cl: ['Cl', 1, 'chloride'], Br: ['Br', 1, 'bromide'], I: ['I', 1, 'iodide'], OH: ['OH', 1, 'hydroxide'], SO4: ['SO4', 2, 'sulfate'], CO3: ['CO3', 2, 'carbonate'], CrO4: ['CrO4', 2, 'chromate'], S: ['S', 2, 'sulfide'], PO4: ['PO4', 3, 'phosphate'] };
  var POLY = { NH4: 1, NO3: 1, OH: 1, SO4: 1, CO3: 1, CrO4: 1, PO4: 1 };
  var SOLID = { Cl: ['Ag'], Br: ['Ag'], I: ['Ag', 'Pb'], SO4: ['Ba', 'Sr', 'Pb'], CO3: ['Ag', 'Pb', 'Ba', 'Ca', 'Sr'], PO4: ['Ag', 'Pb', 'Ba', 'Ca', 'Sr', 'Mg', 'Cu', 'Ni', 'Zn', 'Co', 'Fe', 'Al'], CrO4: ['Ag', 'Pb', 'Ba'], S: ['Ag', 'Pb', 'Cu', 'Ni', 'Zn', 'Co'], OH: ['Mg', 'Cu', 'Ni', 'Zn', 'Co', 'Fe'] };
  var MURKY = { Cl: ['Pb'], Br: ['Pb'], I: ['Cu', 'Fe'], SO4: ['Ca', 'Ag'], CO3: ['Mg', 'Cu', 'Ni', 'Zn', 'Co', 'Fe', 'Al'], CrO4: ['Ca', 'Sr', 'Mg', 'Cu', 'Ni', 'Zn', 'Co', 'Fe', 'Al'], S: ['Ba', 'Sr', 'Ca', 'Mg', 'Fe', 'Al'], OH: ['NH4', 'Ag', 'Pb', 'Ca', 'Sr', 'Al'], PO4: [], NO3: [] };
  var COLOR = { AgCl: ['white', '#F1F1EC'], AgBr: ['cream', '#F3E9C2'], AgI: ['yellow', '#EFDD7A'], Ag2CrO4: ['brick red', '#A8321E'], Ag3PO4: ['yellow', '#EBD04E'], Ag2CO3: ['pale yellow', '#F1E7B0'], Ag2S: ['black', '#2B2926'], PbI2: ['bright yellow', '#F6CF1C'], PbSO4: ['white', '#F1F1EC'], PbCrO4: ['yellow', '#F0B91A'], PbCO3: ['white', '#F1F1EC'], 'Pb3(PO4)2': ['white', '#F1F1EC'], PbS: ['black', '#2B2926'],
    BaCrO4: ['pale yellow', '#F0DF83'], FePO4: ['pale yellow', '#F1E7B0'], 'Cu(OH)2': ['blue', '#5DB4E6'], CuS: ['black', '#2B2926'], 'Cu3(PO4)2': ['blue green', '#63C2BE'], 'Fe(OH)3': ['rust brown', '#A6531C'], 'Ni(OH)2': ['green', '#8FCB90'], NiS: ['black', '#2B2926'], 'Ni3(PO4)2': ['green', '#8FCB90'], CoS: ['black', '#2B2926'], 'Co3(PO4)2': ['violet', '#9A7AC6'], 'Co(OH)2': ['pink', '#E9A3B0'] };
  function ion(k){ return CAT[k] || AN[k]; }
  function z(k){ return CAT[k] ? CAT[k][1] : -AN[k][1]; }
  function fate(c, a){ return (MURKY[a] || []).indexOf(c) >= 0 ? 'x' : (SOLID[a] || []).indexOf(c) >= 0 ? 'i' : 's'; }
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function ratio(c, a){ var p = CAT[c][1], q = AN[a][1], g = gcd(p, q); return [q / g, p / g]; }
  function piece(k, n){ return (n > 1 && POLY[k] ? '(' + k + ')' : k) + (n > 1 ? n : ''); }
  function formula(c, a){ var r = ratio(c, a); return piece(c, r[0]) + piece(a, r[1]); }
  function named(c, a){ return CAT[c][2] + ' ' + AN[a][2]; }
  function color(f){ return COLOR[f] || ['white', '#F1F1EC']; }
  /* text forms: HTML, and plain characters for the cause line and labels */
  function html(f){ return f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>'); }
  function chg(k){ var q = z(k), n = Math.abs(q); return (n > 1 ? n : '') + (q > 0 ? '+' : '−'); }
  function ionH(k){ return html(ion(k)[0]) + '<sup>' + chg(k) + '</sup>'; }
  var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '1': '¹', '2': '²', '3': '³', '+': '⁺', '−': '⁻' };
  function uni(f){ return f.replace(/([A-Za-z)])(\d+)/g, function(m, a, d){ return a + d.split('').map(function(q){ return SUB[+q]; }).join(''); }); }
  function ionU(k){ return uni(ion(k)[0]) + chg(k).split('').map(function(q){ return SUP[q]; }).join(''); }

  /* two salts, [cation, anion] each, n1 and n2 formula units (or moles) of them, both fully dissolved before they meet */
  function mix(s1, s2, n1, n2){
    var pairs = [[s1[0], s2[1]], [s2[0], s1[1]]], hit = pairs.filter(function(p){ return fate(p[0], p[1]) === 'i'; })[0] || null, murky = pairs.some(function(p){ return fate(p[0], p[1]) === 'x'; }), both = pairs.every(function(p){ return fate(p[0], p[1]) === 'i'; });
    var have = {}; [[s1, n1], [s2, n2]].forEach(function(q){ var r = ratio(q[0][0], q[0][1]); have[q[0][0]] = (have[q[0][0]] || 0) + r[0] * q[1]; have[q[0][1]] = (have[q[0][1]] || 0) + r[1] * q[1]; });
    var out = { have: have, hit: hit, murky: murky, both: both, units: 0, free: {}, watch: [] }, r, k; for(k in have) out.free[k] = have[k];
    if(hit){ r = ratio(hit[0], hit[1]); out.r = r; out.solid = formula(hit[0], hit[1]); out.max = Math.min(have[hit[0]] / r[0], have[hit[1]] / r[1]); out.units = Math.floor(out.max + 1e-9); out.free[hit[0]] -= r[0] * out.units; out.free[hit[1]] -= r[1] * out.units; }
    out.watch = Object.keys(have).filter(function(q){ return !hit || hit.indexOf(q) < 0; }).sort(function(p, q){ return z(q) - z(p); }); return out;
  }
  function usable(s1, s2){ var m = mix(s1, s2, 1, 1); return !m.murky && !m.both; }
  // whole number equation: how many of each bottle's formula units, and of the second product
  function balance(s1, s2){ var m = mix(s1, s2, 1, 1); if(!m.hit) return null; var h = m.hit, r1 = ratio(s1[0], s1[1]), r2 = ratio(s2[0], s2[1]), first = h[0] === s1[0], i1 = first ? r1[0] : r1[1], i2 = first ? r2[1] : r2[0], w1 = first ? m.r[0] : m.r[1], w2 = first ? m.r[1] : m.r[0], k = 1; while((w1 * k) % i1 || (w2 * k) % i2) k++; var n1 = w1 * k / i1, n2 = w2 * k / i2, o = [first ? s2[0] : s1[0], first ? s1[1] : s2[1]], ro = ratio(o[0], o[1]), a = first ? n2 * r2[0] : n1 * r1[0], b = first ? n1 * r1[1] : n2 * r2[1], g = gcd(gcd(n1, n2), gcd(k, a / ro[0])); return { n1: n1 / g, n2: n2 / g, k: k / g, other: o, no: a / ro[0] / g, wat: [[o[0], a / g], [o[1], b / g]] }; }
  function cf(n){ return n > 1 ? n + '\u00a0' : ''; }
  function st(t){ return '<small>(' + t + ')</small>'; }
  function netH(c, a, k){ var r = ratio(c, a); k = k || 1; return cf(r[0] * k) + ionH(c) + st('aq') + ' + ' + cf(r[1] * k) + ionH(a) + st('aq') + ' → ' + cf(k) + html(formula(c, a)) + st('s'); }

  /* ---- Explore */
  var SALTS = [['Na', 'Cl'], ['Ca', 'Cl'], ['Na', 'SO4'], ['Ag', 'Cl'], ['Ca', 'CO3']];
  var LEFT = [['Ag', 'NO3'], ['Pb', 'NO3'], ['Ba', 'Cl'], ['Cu', 'Cl'], ['Mg', 'Cl'], ['K', 'NO3']], RIGHT = [['Na', 'Cl'], ['K', 'I'], ['K', 'CrO4'], ['Na', 'SO4'], ['Na', 'OH'], ['Na', 'PO4']], MAX = 4;
  function list(L){ return L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
  function chain1(s, n){ // tab 1
    var c = ionU(s[0]), a = ionU(s[1]), r = ratio(s[0], s[1]); if(!n) return [{ t: 'Only water', role: 'off' }, { t: 'the bulb stays dark', role: 'off' }];
    if(fate(s[0], s[1]) === 's') return [{ t: 'Water pulls the ions off one by one', role: 'w' }, { t: r[0] * n + ' ' + c + ' and ' + r[1] * n + ' ' + a + ' move apart', role: 'free' }, { t: 'the bulb lights', role: 'free' }];
    return [{ t: c + ' and ' + a + ' hold on too tightly', role: 'solid' }, { t: 'the crystal stays', role: 'solid' }, { t: 'the bulb stays dark', role: 'off' }];
  }
  function chain2(s1, s2, n1, n2){
    var m = mix(s1, s2, n1, n2), w; if(!n1 || !n2) return [{ t: !n1 && !n2 ? 'Only water' : 'One salt, all its ions apart', role: 'free' }, { t: 'pour in the other one', role: 'off' }];
    if(!m.hit) return [{ t: 'No pair of ions sticks', role: 'free' }, { t: 'no solid, nothing reacts', role: 'off' }];
    var o = [{ t: ionU(m.hit[0]) + ' and ' + ionU(m.hit[1]) + ' stick', role: 'solid' }], left = m.hit.filter(function(k){ return m.free[k] > 0; }); if(m.units) o.push({ t: 'solid ' + uni(m.solid), role: 'solid' }); else o.push({ t: 'too few for the first ' + uni(m.solid), role: 'off' });
    w = list(m.watch.map(ionU)); o.push({ t: w + (m.watch.length > 1 ? ' just watch' : ' just watches'), role: 'free', join: '+' }); return o;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'solid', label: 'Does a solid form?' }, { value: 'picture', label: 'Pick the picture' }, { value: 'watch', label: 'Which ions watch?' }, { value: 'net', label: 'Net ionic equation' }, { value: 'mass', label: 'How much solid?' }, { value: 'pour', label: 'Choose the bottle' }, { value: 'build', label: 'Use it all up' }];
  var METAL = Object.keys(CAT).filter(function(k){ return !/^(Na|K|NH4)$/.test(k); }), G1 = ['Na', 'K', 'NH4'];
  function bottle(c, a){ return fate(c, a) === 's'; }
  function metalSalt(r){ for(;;){ var c = r.pick(METAL), a = r.pick(['NO3', 'NO3', 'Cl', 'Br', 'SO4']); if(bottle(c, a) && !(a === 'Br' && c === 'Fe')) return [c, a]; } }
  function plainSalt(r){ for(;;){ var c = r.pick(G1), a = r.pick(Object.keys(AN)); if(a === 'NO3' && r() < 0.6) continue; if(bottle(c, a)) return [c, a]; } }
  function pair(r, need){ for(var i = 0; i < 900; i++){ var s1 = metalSalt(r), s2 = r() < 0.9 ? plainSalt(r) : metalSalt(r); if(s1[0] === s2[0] || s1[1] === s2[1] || !usable(s1, s2)) continue; var hit = !!mix(s1, s2, 1, 1).hit; if(need != null && hit !== need) continue; return r() < 0.5 ? [s1, s2] : [s2, s1]; } return [['Ag', 'NO3'], ['Na', 'Cl']]; }
  function fH(s){ return html(formula(s[0], s[1])); }
  function nm(s){ return named(s[0], s[1]); }
  function base(type, o){ o.type = type; o.topic = 'precipitation-net-ionic'; return o; }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function why(c, a){ // the rule that decides
    var n = AN[a][2], C = CAT[c][2];
    if(/^(Na|K|NH4)$/.test(c)) return 'Compounds of ' + C + ' dissolve.'; if(a === 'NO3') return 'Every nitrate dissolves.';
    var f = fate(c, a), dis = /^(Cl|Br|I|SO4)$/.test(a); if(dis) return cap(n) + 's dissolve' + (f === 'i' ? ', but not with ' + C + '.' : ', and ' + C + ' is no exception.'); return 'Most ' + n + 's do not dissolve' + (f === 'i' ? ', and ' + C + ' is no exception.' : ', but ' + C + ' is an exception.');
  }
  function swapLine(s1, s2){ return 'The new pairs are ' + nm([s1[0], s2[1]]) + ' and ' + nm([s2[0], s1[1]]) + '.'; }
  function opt(L, key, t){ if(L.length < 4 && !L.some(function(o){ return o.key === key || o.t === t; })) L.push({ key: key, t: t }); }
  function tidy(k){ return ionH(k); }

  var GEN = {
    solid: function(r){
      var p = pair(r, r() < 0.7), s1 = p[0], s2 = p[1], m = mix(s1, s2, 1, 1), L = [], key = m.hit ? formula(m.hit[0], m.hit[1]) : 'none', words = r() < 0.4, A = [s1[0], s2[1]], B = [s2[0], s1[1]];
      opt(L, key, m.hit ? 'Solid ' + html(key) : 'No solid forms'); [A, B, s1, s2].forEach(function(q){ if(L.length < 3) opt(L, formula(q[0], q[1]), 'Solid ' + fH(q)); }); opt(L, 'none', 'No solid forms'); [s1, s2].forEach(function(q){ opt(L, formula(q[0], q[1]), 'Solid ' + fH(q)); });
      return base('solid', { s1: s1, s2: s2, options: L, answer: key, practice: '6', level: 'apply', diff: m.hit ? 2 : 3, text: 'You mix solutions of ' + (words ? nm(s1) + ' and ' + nm(s2) : fH(s1) + ' and ' + fH(s2)) + '. What do you see?', todo: 'Pair each positive ion with the other negative ion.',
        hints: [swapLine(s1, s2), why(A[0], A[1]) + ' What about ' + nm(B) + '?'], solution: [swapLine(s1, s2), cap(nm(A)) + ': ' + why(A[0], A[1]), cap(nm(B)) + ': ' + why(B[0], B[1]), m.hit ? 'So ' + html(key) + ' is the solid.' : 'Both dissolve, so all four kinds of ions stay in the water.'] });
    },
    picture: function(r){ // drawn choices; a spec is { free: { ion: n }, solid: [c, a, units], units: [[c, a, n]], twins, bits }
      var alone = r() < 0.45, L = [], s, n, add = function(key, sp, t){ if(L.length < 4) L.push({ key: key, spec: sp, t: t }); };
      if(alone){
        do { s = r() < 0.5 ? metalSalt(r) : plainSalt(r); } while(s[0] === 'NH4'); var q = ratio(s[0], s[1]); n = q[0] + q[1] > 3 ? 2 : r.int(2, 3); var f = {}; f[s[0]] = q[0] * n; f[s[1]] = q[1] * n;
        add('right', { free: f }, 'All ions apart, ' + n * q[0] + ' ' + ionU(s[0]) + ' and ' + n * q[1] + ' ' + ionU(s[1])); add('units', { units: [[s[0], s[1], n]] }, n + ' whole units of ' + uni(formula(s[0], s[1])) + ' floating'); add('crystal', { solid: [s[0], s[1], n] }, 'One crystal of ' + uni(formula(s[0], s[1])) + ' at the bottom');
        var g = {}; if(q[0] !== q[1]){ g[s[0]] = n; g[s[1]] = n; if(q[0] > 1 && q[1] > 1) g[s[1]] = n + 1; } else { g[s[0]] = n; g[s[1]] = 2 * n; } if(POLY[s[1]] && s[1] !== 'OH' && r() < 0.6){ var b = {}; b[s[0]] = q[0] * n; add('bits', { free: b, bits: [s[1], q[1] * n] }, ionU(s[1]) + ' broken into atoms'); } else add('count', { free: g }, 'All ions apart, ' + g[s[0]] + ' ' + ionU(s[0]) + ' and ' + g[s[1]] + ' ' + ionU(s[1]));
        return base('picture', { alone: true, s1: s, n1: n, options: L, answer: 'right', practice: '2', level: 'analyze', diff: 2, text: 'Which picture shows ' + n + ' units of ' + fH(s) + ' dissolved in water?', todo: 'Tap the picture you choose. Water is not drawn.',
          hints: ['Dissolved means that the ions have left each other.', fH(s) + ' gives ' + q[0] + ' ' + ionH(s[0]) + ' and ' + q[1] + ' ' + ionH(s[1]) + ' for each unit.'], solution: [cap(nm(s)) + ' dissolves, so every ion moves on its own.', n + ' units give ' + n * q[0] + ' ' + ionH(s[0]) + ' and ' + n * q[1] + ' ' + ionH(s[1]) + '.', POLY[s[1]] ? 'The atoms inside ' + ionH(s[1]) + ' stay together.' : 'No two of them travel as a pair.'] });
      }
      // at least two units of solid, so that one crystal and loose units look different
      var p, m, bl, n1, n2, k, fr, tot = function(q){ var z0 = 0, x; for(x in q.have) z0 += q.have[x]; return z0; }; for(;;){ p = pair(r, true); bl = balance(p[0], p[1]); n1 = bl.n1; n2 = bl.n2; if(bl.k < 2){ n1 *= 2; n2 *= 2; } m = mix(p[0], p[1], n1, n2); if(m.watch.length !== 2 || m.have.NH4 || tot(m) > 16) continue; var e = r(), a1 = n1 + (e < 0.3 ? 1 : 0), a2 = n2 + (e > 0.7 ? 1 : 0), m2 = mix(p[0], p[1], a1, a2); if(tot(m2) <= 17){ n1 = a1; n2 = a2; m = m2; } break; }
      var h = m.hit, o = bl.other; fr = {}; for(k in m.free) if(m.free[k]) fr[k] = m.free[k];
      add('right', { free: fr, solid: [h[0], h[1], m.units] }, 'A crystal of ' + uni(m.solid) + ', other ions apart'); add('apart', { free: m.have }, 'All ions apart, no solid'); var ro = ratio(o[0], o[1]), nu = Math.min(Math.floor(m.free[o[0]] / ro[0]), Math.floor(m.free[o[1]] / ro[1])), fr2 = {}; for(k in fr) fr2[k] = fr[k]; fr2[o[0]] -= ro[0] * nu; fr2[o[1]] -= ro[1] * nu;
      add('pairs', { free: fr2, solid: [h[0], h[1], m.units], units: [[o[0], o[1], nu]] }, 'A crystal of ' + uni(m.solid) + ', and whole units of ' + uni(formula(o[0], o[1])) + ' floating'); add('loose', { free: fr, units: [[h[0], h[1], m.units]] }, uni(m.solid) + ' as separate units in the water'); 
      return base('picture', { alone: false, s1: p[0], s2: p[1], n1: n1, n2: n2, options: L, answer: 'right', practice: '2', level: 'analyze', diff: 3, text: 'You mix ' + n1 + ' unit' + (n1 > 1 ? 's' : '') + ' of ' + fH(p[0]) + ' and ' + n2 + ' of ' + fH(p[1]) + ' in water. Which picture shows the end?', todo: 'Tap the picture you choose. Water is not drawn.',
        hints: [swapLine(p[0], p[1]) + ' One of them does not dissolve.', html(m.solid) + ' is the solid. What do the other ions do?'], solution: [why(h[0], h[1]) + ' So ' + ionH(h[0]) + ' and ' + ionH(h[1]) + ' build one crystal, ion by ion.', list(m.watch.map(tidy)) + ' stay' + ' apart in the water, as before.'].concat(h.filter(function(q){ return m.free[q]; }).map(function(q){ return m.free[q] + ' ' + ionH(q) + (m.free[q] > 1 ? ' are' : ' is') + ' left over, with nothing to stick to.'; })) });
    },
    watch: function(r){
      var p, m; do { p = pair(r, true); m = mix(p[0], p[1], 1, 1); } while(m.watch.length !== 2); var h = m.hit, w = m.watch.slice().sort(function(a, b){ return z(b) - z(a); }), L = [], put = function(a, b){ opt(L, [a, b].sort().join('+'), ionH(a) + ' and ' + ionH(b)); }; put(w[0], w[1]); put(h[0], h[1]); put(h[0], w[1]); put(w[0], h[1]);
      return base('watch', { s1: p[0], s2: p[1], options: L, answer: w.slice().sort().join('+'), practice: '3', level: 'apply', diff: 2, text: 'Solutions of ' + nm(p[0]) + ' and ' + nm(p[1]) + ' are mixed. Which ions are the spectators?', todo: 'Find the solid first. The spectators are not in it.', hints: [swapLine(p[0], p[1]), cap(nm(h)) + ' is the solid.'], solution: [why(h[0], h[1]) + ' The solid is ' + html(m.solid) + '.', 'It takes ' + ionH(h[0]) + ' and ' + ionH(h[1]) + ' out of the water.', cap(list(w.map(ionH))) + ' are in the water before and after.'] });
    },
    net: function(r){
      var p = pair(r, true), m = mix(p[0], p[1], 1, 1), h = m.hit, bl = balance(p[0], p[1]), q = m.r, L = [], f = html(m.solid), C = ionH(h[0]), A = ionH(h[1]), aq = st('aq'); opt(L, 'right', netH(h[0], h[1]));
      var wrong = [], w0 = bl.other; if(q[0] !== q[1]){ wrong.push(['swap', cf(q[1]) + C + aq + ' + ' + cf(q[0]) + A + aq + ' → ' + f + st('s')]); wrong.push(['bare', C + aq + ' + ' + A + aq + ' → ' + f + st('s')]); }
      wrong.push(['other', cf(ratio(w0[0], w0[1])[0]) + ionH(w0[0]) + aq + ' + ' + cf(ratio(w0[0], w0[1])[1]) + ionH(w0[1]) + aq + ' → ' + fH(w0) + st('s')]); wrong.push(['whole', cf(bl.n1) + fH(p[0]) + aq + ' + ' + cf(bl.n2) + fH(p[1]) + aq + ' → ' + cf(bl.k) + f + st('s') + ' + ' + cf(bl.no) + fH(w0) + aq]); wrong.push(['back', f + st('s') + ' → ' + cf(q[0]) + C + aq + ' + ' + cf(q[1]) + A + aq]); M.shuffle(r, wrong).forEach(function(x){ opt(L, x[0], x[1]); });
      return base('net', { s1: p[0], s2: p[1], options: L, answer: 'right', practice: '3', level: 'apply', diff: q[0] === q[1] ? 2 : 3, text: 'Which is the net ionic equation when ' + (r() < 0.5 ? nm(p[0]) + ' and ' + nm(p[1]) : fH(p[0]) + ' and ' + fH(p[1])) + ' solutions are mixed?', todo: 'Keep only what makes the solid.', hints: [cap(nm(h)) + ' is the solid. Work out its formula from the charges.', 'The solid is ' + f + ', so it takes ' + q[0] + ' ' + C + ' and ' + q[1] + ' ' + A + '.'], solution: [why(h[0], h[1]) + ' The solid is ' + f + '.', list(m.watch.map(ionH)) + (m.watch.length > 1 ? ' are' : ' is') + ' the same on both sides, so ' + (m.watch.length > 1 ? 'they are' : 'it is') + ' left out.', 'Check the charge: ' + (q[0] * z(h[0])) + '+ and ' + (q[1] * -z(h[1])) + '− add up to 0, like the solid.'] });
    },
    mass: function(r){
      for(var i = 0; i < 500; i++){
        var p = pair(r, true), v1 = r.int(2, 20) * 5, v2 = r.int(2, 20) * 5, c1 = r.pick([0.05, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4]), c2 = r.pick([0.05, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4]), n1 = v1 * c1 / 1000, n2 = v2 * c2 / 1000, m = mix(p[0], p[1], n1, n2), h = m.hit; if(m.watch.length !== 2) continue; var kc = m.have[h[0]] / m.r[0], ka = m.have[h[1]] / m.r[1], k = Math.min(kc, ka), K = Math.max(kc, ka); if(K < 1.1 * k) continue; var mm = M.round(M.Calc().molarMass(m.solid), 2), ans = k * mm; if(ans < 0.1 || ans > 12) continue; break;
      }
      var L = kc < ka ? 0 : 1, li = h[L], n0 = m.have[li], c3 = function(c){ return c.toFixed(3); }, g3 = function(v){ return M.minus(Number(v).toPrecision(3)); }, nl = li === p[0][0] || li === p[0][1] ? 0 : 1, sub = ratio(p[nl][0], p[nl][1])[L], nb = [n1, n2][nl], ol = h[1 - L], no = m.have[ol];
      return base('mass', { s1: p[0], s2: p[1], vol: [v1, v2], conc: [c1, c2], cell: M.cell(ans, 0.015, [{ value: K * mm, why: 'That uses the ion that is left over. Which one runs out first?' }, { value: (k + K) * mm, why: 'You added two answers. Only the ion that runs out first counts.' }, { value: n0 * mm, why: 'Look at how many ' + ionH(li) + ' each ' + html(m.solid) + ' needs.' }, { value: k * 1000 * mm, why: 'Turn mL into L first.' }, { value: k, why: 'That is in moles. Multiply by the molar mass.' }]), ask: 'Mass of solid', answerText: g3(ans) + ' g of ' + html(m.solid), practice: '4', level: 'analyze', diff: 3,
        text: 'You mix ' + v1 + '.0 mL of ' + c3(c1) + ' M ' + fH(p[0]) + ' with ' + v2 + '.0 mL of ' + c3(c2) + ' M ' + fH(p[1]) + '. What mass of ' + html(m.solid) + ' (' + mm.toFixed(2) + ' g/mol) forms?', todo: 'Find the moles of the two ions that stick.', hints: ['Moles are molarity times liters. Then count how many ' + ionH(h[0]) + ' and ' + ionH(h[1]) + ' that gives.', ionH(li) + ' runs out first. Each ' + html(m.solid) + ' needs ' + m.r[L] + ' of it.'],
        solution: ['Net ionic equation: ' + netH(h[0], h[1]) + '.', ionH(li) + ': ' + c3([c1, c2][nl]) + ' M × ' + g3([v1, v2][nl] / 1000) + ' L' + (sub > 1 ? ' × ' + sub : '') + ' = ' + g3(n0) + ' mol. That is enough for ' + g3(k) + ' mol of ' + html(m.solid) + '.', ionH(ol) + ': ' + g3(no) + ' mol, enough for ' + g3(K) + ' mol. So ' + ionH(li) + ' runs out first.', g3(k) + ' mol × ' + mm.toFixed(2) + ' g/mol = ' + g3(ans) + ' g.'] });
    },
    pour: function(r){ // one bottle takes the first ion out and leaves the second
      for(;;){
        var a = r.pick(METAL), b = r.pick(METAL); if(a === b) continue; var ans = M.shuffle(r, Object.keys(AN).filter(function(x){ return x !== 'NO3' && fate(a, x) === 'i' && fate(b, x) === 's'; }))[0]; if(!ans) continue; var rest = M.shuffle(r, Object.keys(AN).filter(function(x){ return x !== ans && fate(a, x) !== 'x' && fate(b, x) !== 'x' && !(fate(a, x) === 'i' && fate(b, x) === 's'); })); if(rest.length < 3) continue; var L = [], c = r.pick(['Na', 'K']); [ans].concat(rest).forEach(function(x){ opt(L, x, fH([c, x])); }); break;
      }
      return base('pour', { ions: [a, b], src: c, options: L, answer: ans, practice: '6', level: 'analyze', diff: 3, text: 'A solution holds ' + ionH(a) + ' and ' + ionH(b) + '. Which salt takes out the ' + CAT[a][2] + ' and leaves the ' + CAT[b][2] + ' in the water?', todo: 'Check each negative ion against both metals.', hints: ['You need a negative ion that sticks to ' + ionH(a) + ' but not to ' + ionH(b) + '.', 'What do the rules say about ' + AN[ans][2] + 's?'], solution: [cap(CAT[a][2]) + ': ' + why(a, ans) + ' The solid is ' + html(formula(a, ans)) + '.', cap(CAT[b][2]) + ': ' + why(b, ans), 'The others take out both, none, or the wrong one.'] });
    },
    build: function(r){
      for(;;){
        var s1 = r.pick(LEFT), s2 = r.pick(RIGHT); if(!usable(s1, s2) || !mix(s1, s2, 1, 1).hit) continue; var n1 = r.int(1, MAX), n2 = r.int(1, MAX), m = mix(s1, s2, n1, n2), h = m.hit; if(!m.units) continue; var x = m.free[h[0]], y = m.free[h[1]]; if(x && y) continue; if(x + y > 3) continue; break;
      }
      var end = !x && !y ? 'no ' + ionH(h[0]) + ' and no ' + ionH(h[1]) + ' left in the water' : (x || y) + ' ' + ionH(x ? h[0] : h[1]) + ' left in the water, and no ' + ionH(x ? h[1] : h[0]);
      return base('build', { s1: s1, s2: s2, want: { units: m.units, c: x, a: y }, way: [n1, n2], answer: [m.units, x, y].join(), practice: '2', level: 'analyze', diff: 3, text: 'Pour ' + fH(s1) + ' and ' + fH(s2) + ' so that you get <b>' + m.units + ' ' + html(m.solid) + '</b>, with <b>' + end + '</b>.', todo: 'Set both amounts on the picture, then press Check.', hints: ['One ' + html(m.solid) + ' takes ' + m.r[0] + ' ' + ionH(h[0]) + ' and ' + m.r[1] + ' ' + ionH(h[1]) + '.', 'In all you need ' + m.have[h[0]] + ' ' + ionH(h[0]) + ' and ' + m.have[h[1]] + ' ' + ionH(h[1]) + '. How many does each unit you pour bring?'], solution: ['Pour ' + n1 + ' ' + fH(s1) + ' and ' + n2 + ' ' + fH(s2) + '.', 'That brings ' + m.have[h[0]] + ' ' + ionH(h[0]) + ' and ' + m.have[h[1]] + ' ' + ionH(h[1]) + '.', 'The solid uses ' + m.units * m.r[0] + ' ' + ionH(h[0]) + ' and ' + m.units * m.r[1] + ' ' + ionH(h[1]) + '.'] });
    }
  };
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options) p.options = M.shuffle(r, p.options); return p; }
  function num(s){ s = String(s == null ? '' : s).trim().replace(/−/g, '-'); if(!s) return null; s = s.replace(/(\d)\s*[x×*]\s*10\s*\^?\s*([-+]?\d+)/i, '$1e$2'); if(/^\D*\d+,\d{1,3}(\D|$)/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim().toLowerCase() } : null; }
  var PW = { units: 'Those are whole units that still hold together. In water the ions let go of each other.', crystal: 'That salt has not dissolved. Look it up in the rules.', bits: 'The atoms inside a many atom ion stay together. Only whole ions come apart.', count: 'The ions are apart, but count them. Use the formula.', apart: 'One pair holds on to each other. Which one?', pairs: 'The solid is right. Do the other ions really pair up in water?', loose: 'A solid is one crystal of many ions, not separate units in the water.' };
  var NW = { swap: 'The numbers are the wrong way around. Check the charge on each side.', bare: 'Count the ions in the solid. The two sides do not match.', other: 'Those ions stay in the water. Which pair does not dissolve?', whole: 'That has the whole formulas. Write what is really in the water, then leave out what does not change.', back: 'That is the solid dissolving. Here the solid forms.' };
  /* a: an option's key, what was typed, or [n1, n2] */
  function check(p, a){
    if(p.type === 'build'){
      if(!a[0] && !a[1]) return { blank: true, why: ['Pour something first.'] }; var m = mix(p.s1, p.s2, a[0], a[1]), h = m.hit; if([m.units, m.free[h[0]], m.free[h[1]]].join() === p.answer) return { ok: true, why: [] };
      return { ok: false, why: ['You get ' + (m.units ? m.units + ' ' + html(m.solid) : 'no solid') + ', with ' + m.free[h[0]] + ' ' + ionH(h[0]) + ' and ' + m.free[h[1]] + ' ' + ionH(h[1]) + ' left in the water.'] };
    }
    if(p.cell){ var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(/^mg/.test(v.rest)) v.v /= 1000; else if(/^mol/.test(v.rest)) return { ok: false, why: ['The question asks for grams, not moles.'] }; var d = M.diagnose(p.cell, v.v); return { ok: !!d.ok, why: d.ok ? [] : [d.why || 'Not yet. Find which ion runs out first, then go from its moles.'] }; }
    if(a == null) return { blank: true, why: [p.type === 'picture' ? 'Tap a picture first.' : 'Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'picture') return { ok: false, why: [PW[a]] }; if(p.type === 'net') return { ok: false, why: [NW[a]] };
    if(p.type === 'solid') return { ok: false, why: [a === 'none' ? 'One of the new pairs does not dissolve. Check both against the rules.' : a === formula(p.s1[0], p.s1[1]) || a === formula(p.s2[0], p.s2[1]) ? 'That salt was already dissolved in its bottle. Look at the new pairs.' : 'Check that compound against the rules. Does it dissolve?'] };
    if(p.type === 'watch'){ var q = mix(p.s1, p.s2, 1, 1), n = a.split('+').filter(function(k){ return q.hit.indexOf(k) >= 0; }); return { ok: false, why: [n.length !== 1 ? 'Those two make the solid.' : ionH(n[0]) + ' ends up in the solid, so it does not just watch.'] }; }
    var A = fate(p.ions[0], a) === 'i', B = fate(p.ions[1], a) === 'i'; return { ok: false, why: [A && B ? cap(AN[a][2]) + ' takes out both metals.' : B ? 'That takes out the ' + CAT[p.ions[1]][2] + '. You want to keep it.' : 'With ' + AN[a][2] + ' both metals stay in the water.'] };
  }
  M.register('precipitationLab', { CAT: CAT, AN: AN, POLY: POLY, SOLID: SOLID, MURKY: MURKY, SALTS: SALTS, LEFT: LEFT, RIGHT: RIGHT, MAX: MAX, TYPES: TYPES, ion: ion, z: z, chg: chg, fate: fate, ratio: ratio, formula: formula, named: named, color: color, html: html, ionH: ionH, ionU: ionU, uni: uni, mix: mix, usable: usable, balance: balance, netH: netH, cf: cf, st: st, chain1: chain1, chain2: chain2, list: list, cap: cap, num: num, why: why, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
