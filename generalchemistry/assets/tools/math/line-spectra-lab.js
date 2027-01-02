/* Line Spectra Lab: the model and the problems (GchMath.lineSpectraLab). Pure functions, no DOM.
   docs/tools-v2-line-spectra-lab-brief.md. OWNED BY THIS TOOL ONLY.

   One electron, energies E = -B Z^2 / n^2 with the notes' B = 2.180e-18 J, and photon energy = the gap between two levels.
   Wavelength = hc / gap with the notes' hc = 1.986e-25 J m. A jump is [from, to]. Lines of the lamps are the strongest visible
   lines of the neutral atom in the NIST Handbook of Basic Atomic Spectroscopic Data, in air, in nm: [wavelength, relative strength]. */
(function(G){
  'use strict';
  var M = G.GchMath, B = 2.180e-18, HC = 1.986e-25, H = 6.626e-34, TOP = 6;
  function E(n, Z){ return -B * (Z || 1) * (Z || 1) / (n * n); }
  function gap(i, f, Z){ return Math.abs(E(f, Z) - E(i, Z)); }
  function nmOf(J){ return HC / J * 1e9; }
  function nm(i, f, Z){ return nmOf(gap(i, f, Z)); }
  var JUMPS = []; for(var a = 2; a <= TOP; a++) for(var b = 1; b < a; b++) JUMPS.push([a, b]);
  function band(w){ return w < 380 ? 'uv' : w > 750 ? 'ir' : 'vis'; }
  function word(w){ return w < 380 ? 'ultraviolet' : w > 750 ? 'infrared' : w < 425 ? 'violet' : w < 450 ? 'blue violet' : w < 478 ? 'blue' : w < 495 ? 'blue green' : w < 565 ? 'green' : w < 585 ? 'yellow' : w < 600 ? 'yellow' : w < 625 ? 'orange' : 'red'; }
  // an everyday approximation of how a pure color looks; ultraviolet and infrared get a pale and a dull tone, always with a label
  function rgb(w){
    if(w < 380) return [205, 196, 255]; if(w > 750) return [232, 176, 160]; var r = 0, g = 0, b = 0, f;
    if(w < 440){ r = (440 - w) / 60; b = 1; } else if(w < 490){ g = (w - 440) / 50; b = 1; } else if(w < 510){ g = 1; b = (510 - w) / 20; } else if(w < 580){ r = (w - 510) / 70; g = 1; } else if(w < 645){ r = 1; g = (645 - w) / 65; } else r = 1;
    f = w < 420 ? 0.62 + 0.38 * (w - 380) / 40 : w > 700 ? 0.55 + 0.45 * (750 - w) / 50 : 1; return [r, g, b].map(function(v){ return Math.round(255 * Math.pow(v * f, 0.8)); });
  }
  /* where a wavelength sits on the strip, 0 to 1: the visible part is stretched and even, the two ends are squeezed */
  function pos(w){ var l = Math.log; return w < 380 ? 0.2 * Math.max(0, l(w / 88) / l(380 / 88)) : w <= 750 ? 0.2 + 0.6 * (w - 380) / 370 : 0.8 + 0.2 * Math.min(1, l(w / 750) / l(8200 / 750)); }

  var LAMPS = [
    { id: 'H', name: 'Hydrogen', L: [[656.3, 1], [486.1, 0.55], [434.0, 0.3], [410.2, 0.18]], glow: [255, 120, 170] },
    { id: 'He', name: 'Helium', L: [[587.6, 1], [667.8, 0.45], [447.1, 0.45], [501.6, 0.35], [706.5, 0.35], [492.2, 0.18], [471.3, 0.18]], glow: [255, 205, 150] },
    { id: 'Ne', name: 'Neon', L: [[640.2, 1], [585.2, 0.7], [650.7, 0.65], [692.9, 0.6], [703.2, 0.6], [614.3, 0.6], [633.4, 0.55], [638.3, 0.55], [626.6, 0.5], [621.7, 0.45], [616.4, 0.45], [607.4, 0.45], [603.0, 0.4], [659.9, 0.45], [588.2, 0.4], [540.1, 0.3]], glow: [255, 105, 50] },
    { id: 'Na', name: 'Sodium', L: [[589.0, 1], [589.6, 0.8]], glow: [255, 196, 60] },
    { id: 'Hg', name: 'Mercury', L: [[435.8, 1], [546.1, 0.8], [404.7, 0.5], [577.0, 0.4], [579.1, 0.4]], glow: [170, 215, 255] },
    { id: 'Li', name: 'Lithium', L: [[670.8, 1], [610.4, 0.5]], glow: [255, 80, 90] },
    { id: 'Cd', name: 'Cadmium', L: [[643.8, 1], [508.6, 0.7], [480.0, 0.4], [467.8, 0.35], [609.9, 0.2]], glow: [150, 220, 255] },
    { id: 'Zn', name: 'Zinc', L: [[481.1, 1], [472.2, 0.7], [468.0, 0.45], [636.2, 0.5]], glow: [140, 190, 255] }
  ];
  function lamp(id){ return LAMPS.filter(function(x){ return x.id === id; })[0]; }

  /* ---- words */
  function pw(v, u){ var e = Math.floor(Math.log10(Math.abs(v)) + 1e-9), m = v / Math.pow(10, e); if(m.toFixed(2) === '10.00'){ m = 1; e++; } return M.minus(m.toFixed(2)) + ' × 10' + String(e).replace(/[-\d]/g, function(c){ return c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+c); }) + (u ? ' ' + u : ''); }
  function p3(v){ return M.minus(Math.abs(v) >= 1000 ? String(Math.round(v)) : Number(v).toPrecision(3)); }
  function wl(v){ return p3(v) + ' nm'; }
  function jn(j){ return 'level ' + j[0] + ' to level ' + j[1]; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function ion(Z){ return Z === 1 ? 'hydrogen atom' : ['', '', 'He<sup>+</sup>', 'Li<sup>2+</sup>', 'Be<sup>3+</sup>'][Z] + ' ion'; }
  /* the size of a jump next to the others drawn (15 of them) */
  function size(J){ var r = J / B; return r > 0.7 ? 'Huge' : r > 0.18 ? 'Large' : r > 0.09 ? 'Medium' : r > 0.04 ? 'Small' : 'Tiny'; }

  /* Tab 1: j is the last jump, there: has its light reached the strip? */
  function chainJump(j, there){
    if(!j) return [{ t: 'Electron up on a level', role: 'e' }, { t: 'no jump, no light', role: 'off' }];
    if(j[0] < j[1]) return [{ t: 'Up from ' + j[0] + ' to ' + j[1], role: 'e' }, { t: 'the electron takes energy in', role: 'gap' }, { t: 'no light comes out', role: 'off' }];
    var J = gap(j[0], j[1]), w = nmOf(J); return [{ t: 'Down from ' + j[0] + ' to ' + j[1] + ': ' + size(J).toLowerCase() + ' gap', role: 'gap' }, { t: pw(J, 'J') + ' photon', role: 'e' }, there ? { t: wl(w) + ', ' + word(w), role: 'line' } : { t: 'light on its way', role: 'off' }];
  }
  /* Tab 3: a photon of J joules meets an electron on level s. What happens? */
  function meet(s, J, tol){ var up = E(s) + J; if(up >= 0) return { out: true }; for(var n = s + 1; n <= TOP; n++) if(Math.abs(gap(s, n) - J) <= (tol || 1e-3) * J) return { n: n }; return { n: 0 }; }
  function chainIn(s, J){ var q = meet(s, J), o = [{ t: pw(J, 'J') + ' photon', role: 'e' }]; if(q.out) o.push({ t: 'more than enough', role: 'gap' }, { t: 'the electron leaves the atom', role: 'line' }); else if(q.n) o.push({ t: 'fits the gap ' + s + ' to ' + q.n, role: 'gap' }, { t: 'taken in, a dark line', role: 'line' }); else o.push({ t: 'fits no gap', role: 'gap' }, { t: 'passes straight through', role: 'off' }); return o; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'which', label: 'Which jump made it?' }, { value: 'make', label: 'Make the line' }, { value: 'rank', label: 'Compare jumps' }, { value: 'atom', label: 'An unknown atom' }, { value: 'lamp', label: 'Name the gas' }, { value: 'photon', label: 'Work out the photon' }, { value: 'level', label: 'Find the level' }];
  function base(type, o){ o.type = type; o.topic = 'bohr-line-spectra'; return o; }
  function opt(k, t, why){ return { key: k, t: t, why: why }; }
  function same(j, k){ return j[0] === k[0] && j[1] === k[1]; }
  var GAPN = 'Photon energy is the difference between two levels.';

  var GEN = {
    which: function(r){
      var j = r.pick(JUMPS), dark = r() < 0.3, w = nm(j[0], j[1]), key = 'j', T = dark ? [j[1], j[0]] : j, say = function(q){ return 'The electron goes from level ' + q[0] + ' to level ' + q[1]; }, o = [opt(key, say(T))], c = [];
      c.push(opt('rev', say([T[1], T[0]]), dark ? 'Going down gives light off. A dark line is light taken out.' : 'Going up takes light in. A bright line is light given off.'));
      c.push(opt('stay', 'The electron stays in level ' + (dark ? j[1] : j[0]), 'An electron that stays put gives off nothing and takes in nothing. A line needs a jump.'));
      var near = M.shuffle(r, JUMPS.filter(function(q){ return !same(q, j) && (q[1] === j[1] || q[0] === j[0]); })), m = near[0]; if(dark) m = [m[1], m[0]];
      c.push(opt('near', say(m), 'That gap is ' + pw(gap(m[0], m[1]), 'J') + '. The photon has ' + pw(gap(j[0], j[1]), 'J') + '.'));
      return base('which', { j: j, dark: dark, w: w, options: o.concat(c), answer: key, practice: '4', level: 'analyze', diff: 2,
        text: dark ? 'White light shines through hydrogen gas. A dark line appears at <b>' + wl(w) + '</b> (' + pw(gap(j[0], j[1]), 'J') + '). What happens in the atoms?' : 'Hydrogen gives off a line at <b>' + wl(w) + '</b> (' + pw(gap(j[0], j[1]), 'J') + '). What happens in the atoms?', todo: 'Use the energies next to the levels.',
        hints: [dark ? 'A dark line means that light is missing. The atoms took it in.' : 'A bright line is light that comes out. Does the atom lose energy or gain it?', 'Look for two levels that are ' + pw(gap(j[0], j[1]), 'J') + ' apart.'],
        solution: ['Level ' + j[0] + ': ' + pw(E(j[0]), 'J') + '. Level ' + j[1] + ': ' + pw(E(j[1]), 'J') + '.', 'The difference is ' + pw(gap(j[0], j[1]), 'J') + ', just what the photon has.', dark ? 'The light is taken in, so the electron goes up.' : 'The light comes out, so the electron goes down.'] });
    },
    make: function(r){
      var ask = r.pick(['nm', 'J', 'end', 'start', 'pair', 'pair', 'pair']), want, text, hints, d = 2;
      if(ask === 'pair'){ var s = M.shuffle(r, JUMPS).slice(0, 2).sort(function(p, q){ return nm(p[0], p[1]) - nm(q[0], q[1]); }); want = s; text = 'Make lines at <b>' + wl(nm(s[0][0], s[0][1])) + '</b> and <b>' + wl(nm(s[1][0], s[1][1])) + '</b>, and no others.'; hints = ['The shorter wavelength needs the larger gap.', 'One of them is the jump from ' + jn(s[0]) + '.']; d = 3; }
      else if(ask === 'end' || ask === 'start'){ var lon = r() < 0.5, k = ask === 'end' ? r.int(1, 4) : r.int(3, TOP); want = [ask === 'end' ? [lon ? k + 1 : TOP, k] : [k, lon ? k - 1 : 1]]; text = 'Of all the jumps shown here that <b>' + (ask === 'end' ? 'end on level ' + k : 'start on level ' + k) + '</b>, make the one with the <b>' + (lon ? 'longest' : 'shortest') + '</b> wavelength.'; hints = [lon ? 'A long wavelength means a photon with little energy.' : 'A short wavelength means a photon with a lot of energy.', lon ? 'So you need the smallest gap.' : 'So you need the largest gap.']; }
      else { var j = r.pick(JUMPS), g = gap(j[0], j[1]); want = [j]; text = ask === 'nm' ? 'Make a line at <b>' + wl(nmOf(g)) + '</b>.' : 'Make the atom give off a photon of <b>' + pw(g, 'J') + '</b>.'; hints = [nmOf(g) < 380 ? 'Ultraviolet needs a large gap. Which level is far below the others?' : nmOf(g) > 750 ? 'Infrared needs a small gap.' : 'All the visible lines of hydrogen end on the same level.', 'The jump ends on level ' + j[1] + '.']; }
      return base('make', { ask: ask, want: want, answer: want.map(function(q){ return q.join('>'); }).join(), practice: '4', level: 'analyze', diff: d, text: text, todo: 'Tap levels to move the electron, then press Check.', hints: hints,
        solution: want.map(function(q){ var g = gap(q[0], q[1]); return 'From ' + jn(q) + ' the gap is ' + pw(g, 'J') + '. That is ' + wl(nmOf(g)) + ', ' + word(nmOf(g)) + '.'; }).concat(['Getting the electron up to the starting level gives no line. Only the way down does.']) });
    },
    rank: function(r){
      var L = M.shuffle(r, JUMPS).slice(0, 4), A = r.pick([['longest wavelength', -1], ['shortest wavelength', 1], ['photon with the most energy', 1], ['photon with the least energy', -1], ['highest frequency', 1], ['lowest frequency', -1]]), S = L.slice().sort(function(p, q){ return A[1] * (gap(q[0], q[1]) - gap(p[0], p[1])); }), best = S[0];
      return base('rank', { L: L, ask: A[0], answer: best.join('>'), options: L.map(function(q){ var g = gap(q[0], q[1]); return opt(q.join('>'), 'From ' + jn(q), 'That gap is ' + pw(g, 'J') + '. Is there one that is ' + (A[1] > 0 ? 'larger' : 'smaller') + '?'); }), practice: '4', level: 'analyze', diff: 2,
        text: 'A hydrogen atom makes each of these jumps. Which one gives the <b>' + A[0] + '</b>?', todo: 'Compare the gaps, not the level numbers.', hints: ['A larger gap means more energy, a higher frequency and a shorter wavelength.', 'You need the ' + (A[1] > 0 ? 'largest' : 'smallest') + ' of the four gaps.'],
        solution: ['The gaps, from large to small: ' + L.slice().sort(function(p, q){ return gap(q[0], q[1]) - gap(p[0], p[1]); }).map(function(q){ return q[0] + ' to ' + q[1]; }).join(', ') + '.', 'The ' + A[0] + ' belongs to the ' + (A[1] > 0 ? 'largest' : 'smallest') + ' gap: ' + best[0] + ' to ' + best[1] + ', ' + wl(nm(best[0], best[1])) + '.', 'Counting levels does not work, because the levels are not evenly spaced.'] });
    },
    atom: function(r){ // levels nobody has seen before, in units of 1e-19 J; index 0 is the lowest
      var n = r.int(3, 4), v, D, i, k, ok, guard = 0;
      do { v = [-r.int(80, 160) / 10]; for(i = 1; i < n; i++) v.push(Math.round((v[i - 1] + (0.25 + 0.4 * r()) * -v[i - 1]) * 10) / 10); D = []; for(i = 1; i < n; i++) for(k = 0; k < i; k++) D.push({ i: i, f: k, d: Math.round((v[i] - v[k]) * 10) / 10 });
        ok = v[n - 1] < -0.7 && v.every(function(x, q){ return !q || x - v[q - 1] >= 0.8; }); D.forEach(function(p, s){ D.forEach(function(q, t){ if(s < t && Math.abs(p.d - q.d) < 0.35) ok = false; }); v.forEach(function(x){ if(Math.abs(p.d + x) < 0.35) ok = false; }); }); } while(!ok && guard++ < 900);
      var ask = r.pick(['not', 'not', 'absorb', 'count', 'long']), u = ' × 10⁻¹⁹ J', f1 = function(x){ return M.fixed(x, 1) + u; }, show = v.map(function(x, q){ return 'level ' + (q + 1) + ' at ' + M.minus(M.fixed(x, 1)); }).join(', '), O, ans, sol, hints, text, gaps = D.slice().sort(function(p, q){ return q.d - p.d; }), t = r.int(1, n - 1), why;
      var lev = M.shuffle(r, v.map(function(x, q){ return { x: -x, q: q + 1 }; }));
      if(ask === 'not'){ var bad = lev[0]; ans = 'n'; O = [opt('n', f1(bad.x))].concat(M.shuffle(r, D).slice(0, 3).map(function(p, q){ return opt('d' + q, f1(p.d), 'It can. That is the gap between level ' + (p.i + 1) + ' and level ' + (p.f + 1) + '.'); })); text = 'An unknown atom has only the ' + n + ' levels in the picture. Which photon can it <b>not</b> give off when an electron falls from one of them to another?'; hints = [GAPN, 'Subtract every pair of levels: ' + n * (n - 1) / 2 + ' gaps.']; sol = ['The gaps are ' + gaps.map(function(p){ return M.fixed(p.d, 1); }).join(', ') + ' (× 10⁻¹⁹ J).', f1(bad.x) + ' is not among them. It is the energy of level ' + bad.q + ' itself, without its minus sign. One level alone gives no line.']; }
      else if(ask === 'absorb'){ var g0 = D.filter(function(p){ return p.f === 0; }), p0 = r.pick(g0), oth = D.filter(function(p){ return p.f > 0; }), c = [opt('l', f1(p0.f === 0 ? -v[p0.i] : 0), 'That is the energy of level ' + (p0.i + 1) + ' itself. The photon has to match the gap.')]; M.shuffle(r, oth).forEach(function(p, q){ if(c.length < 3) c.push(opt('u' + q, f1(p.d), 'That fits level ' + (p.f + 1) + ' to level ' + (p.i + 1) + '. But no electron sits in level ' + (p.f + 1) + '.')); }); var ex = lev.filter(function(x){ return x.q !== p0.i + 1; }); while(c.length < 3){ var e = ex.shift(); c.push(opt('e' + e.q, f1(e.x), 'That is the energy of level ' + e.q + ' itself. The photon has to match the gap.')); } ans = 'a'; O = [opt('a', f1(p0.d))].concat(c); text = 'All the electrons of this unknown atom sit in <b>level 1</b>. Which photon can the atom take in to reach another level in the picture?'; hints = ['The electron starts in level 1, so one end of the gap is fixed.', 'The gaps up from level 1 are ' + g0.map(function(p){ return M.fixed(p.d, 1); }).join(', ') + ' (× 10⁻¹⁹ J).']; sol = ['From level 1 the gaps are ' + g0.map(function(p){ return M.fixed(p.d, 1) + ' (to level ' + (p.i + 1) + ')'; }).join(', ') + ' × 10⁻¹⁹ J.', f1(p0.d) + ' fits level 1 to level ' + (p0.i + 1) + '.']; t = p0; }
      else if(ask === 'count'){ var N = n * (n - 1) / 2; ans = 'x' + N; O = [N, n, n - 1, N + n].filter(function(x, q, A){ return A.indexOf(x) === q; }); for(k = 1; O.length < 4; k++) if(O.indexOf(N + k) < 0) O.push(N + k); O = O.slice(0, 4).map(function(x){ return opt('x' + x, x + ' lines', x === n ? 'That counts the levels. Count the jumps between them.' : x === n - 1 ? 'An electron can also skip levels on the way down.' : 'Count each way down once.'); }); text = 'Many of these unknown atoms glow at once, with electrons in every level of the picture. How many different lines can they give at most?'; hints = ['Each pair of levels is one possible way down.', 'From level ' + n + ' there are ' + (n - 1) + ' ways down.']; sol = ['Count the ways down: ' + v.slice(1).map(function(x, q){ return (n - 1 - q) + ' from level ' + (n - q); }).join(', ') + '.', 'That makes ' + N + '. All ' + N + ' gaps are different, so there are ' + N + ' lines from only ' + n + ' levels.']; }
      else { var lo = r() < 0.5, pick = lo ? gaps[gaps.length - 1] : gaps[0]; ans = 'j' + pick.i + pick.f; var rest = M.shuffle(r, D.filter(function(p){ return p !== pick; })).slice(0, 3); O = [pick].concat(rest).map(function(p){ return opt('j' + p.i + p.f, 'Level ' + (p.i + 1) + ' to level ' + (p.f + 1), 'That gap is ' + f1(p.d) + '. Look for a ' + (lo ? 'smaller' : 'larger') + ' one.'); }); while(O.length < 4) O.push(opt('z', 'All the same', 'The gaps differ, so the photons differ.')); text = 'Which jump of this unknown atom gives the line with the <b>' + (lo ? 'longest' : 'shortest') + ' wavelength</b>?'; hints = ['A ' + (lo ? 'long' : 'short') + ' wavelength means a photon with ' + (lo ? 'little' : 'a lot of') + ' energy.', 'Find the ' + (lo ? 'smallest' : 'largest') + ' gap between two levels.']; sol = ['The gaps are ' + gaps.map(function(p){ return M.fixed(p.d, 1); }).join(', ') + ' (× 10⁻¹⁹ J).', 'The ' + (lo ? 'smallest' : 'largest') + ', ' + f1(pick.d) + ', is level ' + (pick.i + 1) + ' to level ' + (pick.f + 1) + '.']; t = pick; }
      return base('atom', { ask: ask, v: v, D: D, jump: typeof t === 'object' ? t : null, options: O, answer: ans, practice: '4', level: 'analyze', diff: 3, text: text, todo: 'The energies in the picture are in 10⁻¹⁹ J.', hints: hints, solution: sol, alt: show });
    },
    lamp: function(r){
      var two = r() < 0.6, S = M.shuffle(r, LAMPS), T = S.slice(0, two ? 2 : 1), pool = S.slice(two ? 2 : 1), O = [], nmz = function(L){ return M.shuffle(r, L).map(function(x){ return x.name; }).join(' and '); }, key = function(L){ return L.map(function(x){ return x.id; }).sort().join('+'); };
      O.push(T); if(two) O.push([T[0], pool[0]], [T[1], pool[r() < 0.5 ? 0 : 1]], [pool[0], pool[1]]); else O.push([pool[0]], [pool[1]], [pool[2]]);
      var seen = two ? T.concat(pool.slice(0, 2)) : T.concat(pool.slice(0, 3)); seen = M.shuffle(r, seen);
      return base('lamp', { gas: T.map(function(x){ return x.id; }), refs: seen.map(function(x){ return x.id; }), answer: key(T), practice: '5', level: 'apply', diff: two ? 3 : 1,
        options: O.map(function(L){ var no = L.filter(function(x){ return T.indexOf(x) < 0; })[0]; return opt(key(L), nmz(L), no ? no.name + ' has a line near ' + Math.round(no.L[0][0]) + ' nm. Is it in the lamp?' : ''); }), text: two ? 'This lamp holds a mixture of <b>two</b> gases. Which two?' : 'Which gas is in this lamp?', todo: 'Compare the top strip with the strips below it.',
        hints: ['Every line of a gas has to be there, not just one of them.', 'Start with ' + (two ? 'the lamp\'s line near ' : 'the line near ') + Math.round(T[0].L[0][0]) + ' nm.'],
        solution: T.map(function(x){ return x.name + ': all of its lines are in the lamp, such as ' + x.L.slice(0, 2).map(function(q){ return M.fixed(q[0], 1) + ' nm'; }).join(' and ') + '.'; }).concat([two ? 'Together they explain every line. Each element has its own levels, so it keeps its own lines in a mixture.' : 'Each element has its own levels, so it has its own lines.']) });
    },
    photon: function(r){
      var j = r.pick(JUMPS), Z = r.pick([1, 1, 2, 3, 4]), up = r() < 0.35, u = r.pick(['nm', 'nm', 'J', 'Hz']), g = gap(j[0], j[1], Z), ans = u === 'nm' ? nmOf(g) : u === 'J' ? g : g / H, s = up ? [j[1], j[0]] : j, conv = function(J){ return u === 'nm' ? nmOf(J) : u === 'J' ? J : J / H; };
      var mis = [{ value: conv(-E(j[0], Z)), why: 'That uses level ' + j[0] + ' alone. A photon carries the difference between two levels.' }, { value: conv(-E(j[1], Z)), why: 'That uses level ' + j[1] + ' alone. A photon carries the difference between two levels.' }, { value: conv(B * Z * Z * (1 / j[1] - 1 / j[0])), why: 'Square each n before you divide.' }];
      if(Z > 1) mis.push({ value: conv(gap(j[0], j[1])), why: 'That is hydrogen. With a nuclear charge of ' + Z + ', multiply each energy by ' + Z + '² = ' + Z * Z + '.' }, { value: conv(gap(j[0], j[1]) * Z), why: 'Multiply by Z squared, not by Z.' }); if(u === 'nm') mis.push({ value: g, why: 'That is the energy in joules. Now turn it into a wavelength with λ = hc / E.' });
      return base('photon', { j: j, Z: Z, up: up, unit: u, cell: M.cell(ans, 0.01, mis), ask: u === 'nm' ? 'Wavelength' : u === 'J' ? 'Energy of the photon' : 'Frequency', answerText: u === 'nm' ? wl(ans) : pw(ans, u), practice: '4', level: 'apply', diff: Z > 1 ? 3 : 2,
        text: 'The electron of a ' + ion(Z) + (Z > 1 ? ' (Z\u00a0=\u00a0' + Z + ')' : '') + (up ? ' takes in a photon and jumps' : ' falls') + ' from <b>level ' + s[0] + '</b> to <b>level ' + s[1] + '</b>. ' + (u === 'nm' ? 'What is the wavelength of the photon in nm?' : u === 'J' ? 'What energy does the photon have, in J?' : 'What is the frequency of the photon in Hz?'), todo: 'E<sub>n</sub> = −2.180 × 10⁻¹⁸ J × Z²/n², hc = 1.986 × 10⁻²⁵ J\u00a0m, h = 6.626 × 10⁻³⁴ J\u00a0s.',
        hints: ['Find the energy of each level first. Then subtract.', 'Level ' + j[0] + ' is at ' + pw(E(j[0], Z), 'J') + ' and level ' + j[1] + ' at ' + pw(E(j[1], Z), 'J') + '.'],
        solution: ['Level ' + j[0] + ': ' + pw(E(j[0], Z), 'J') + '. Level ' + j[1] + ': ' + pw(E(j[1], Z), 'J') + '.', 'The photon has the difference, ' + pw(g, 'J') + '.'].concat(u === 'nm' ? ['λ = hc / E = 1.986 × 10⁻²⁵ / ' + pw(g) + ' = ' + pw(ans * 1e-9, 'm') + ', or ' + wl(ans) + '.'] : u === 'Hz' ? ['ν = E / h = ' + pw(g) + ' / 6.626 × 10⁻³⁴ = ' + pw(ans, 'Hz') + '.'] : ['Its energy is positive. The minus signs only say that the levels lie below a free electron.']) });
    },
    level: function(r){
      var j = r.pick(JUMPS), Z = r.pick([1, 1, 1, 2, 3]), k = r.int(0, 2), inJ = r() < 0.4, g = gap(j[0], j[1], Z), ph = inJ ? pw(g, 'J') : wl(nmOf(g)), I = ion(Z) + (Z > 1 ? ' (Z\u00a0=\u00a0' + Z + ')' : ''), ans = k === 1 ? j[1] : j[0], known = k === 1 ? j[0] : j[1];
      var text = k === 0 ? 'The electron of a ' + I + ' is in <b>level ' + j[1] + '</b>. It takes in a photon of <b>' + ph + '</b>. Which level does it reach?' : k === 1 ? 'The electron of a ' + I + ' is in <b>level ' + j[0] + '</b>. It gives off a photon of <b>' + ph + '</b>. Which level does it land in?' : 'The electron of a ' + I + ' lands in <b>level ' + j[1] + '</b> and gives off a photon of <b>' + ph + '</b>. Which level did it start from?', s2 = Z * Z * B / -E(ans, Z);
      return base('level', { j: j, Z: Z, k: k, cell: { answer: ans, rel: 0, mistakes: [] }, whole: true, unit: '', ask: 'Level n', answerText: 'level ' + ans, practice: '4', level: 'apply', diff: 3, text: text, todo: 'E<sub>n</sub> = −2.180 × 10⁻¹⁸ J × Z²/n², hc = 1.986 × 10⁻²⁵ J\u00a0m.', known: known,
        hints: [(inJ ? '' : 'The photon has ' + pw(g, 'J') + '. ') + 'Level ' + known + ' is at ' + pw(E(known, Z), 'J') + '.', (k === 1 ? 'Going down, take the photon\'s energy away.' : 'The other level is higher. Add the photon\'s energy.') + ' Then solve for n.'],
        solution: ['Level ' + known + ' is at ' + pw(E(known, Z), 'J') + (inJ ? '.' : ', and the photon has ' + pw(g, 'J') + '.'), 'The other level is ' + (k === 1 ? 'lower' : 'higher') + ' by that much: ' + pw(E(ans, Z), 'J') + '.', 'n² = ' + (Z > 1 ? Z * Z + ' × ' : '') + '2.180 × 10⁻¹⁸ / ' + pw(-E(ans, Z)) + ' = ' + M.fixed(s2, 1) + ', so n = ' + ans + '.'] });
    }
  };
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options && p.ask !== 'count') p.options = M.shuffle(r, p.options); else if(p.options) p.options.sort(function(a, b){ return a.key.slice(1) - b.key.slice(1); }); return p; }

  function num(s){ // any fair way of writing a number: "656 nm", "656,3", "3.03 x 10^-19", "3.03e-19", "3.03 × 10⁻¹⁹ J", "10^-19"
    s = String(s == null ? '' : s).trim().replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function(t){ return '^' + t.replace(/./g, function(c){ return c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }); }).replace(/[−–]/g, '-'); if(!s) return null;
    s = s.replace(/(\d)\s*[x×*·]\s*10\s*\^?\s*\(?\s*([-+]?\d+)\)?/i, '$1e$2').replace(/(^|[^\d.e])10\s*\^\s*([-+]?\d+)/i, '$11e$2'); if(/^\D*\d+,\d+(\D|$)/.test(s) && s.indexOf('.') < 0 && !/\d,\d{3}(\D|$)/.test(s)) s = s.replace(',', '.'); s = s.replace(/(\d),(?=\d{3})/g, '$1'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim() } : null;
  }
  /* a: an option's key, what was typed, or the list of lines made ([[from, to], ...]) */
  function check(p, a){
    if(p.type === 'make'){
      if(!a || !a.length) return { blank: true, why: ['Move the electron first. Only a jump down makes a line.'] };
      var K = function(q){ return q.join('>'); }, mine = a.map(K), want = p.want.map(K), miss = want.filter(function(x){ return mine.indexOf(x) < 0; }), more = a.filter(function(q){ return want.indexOf(K(q)) < 0; }); if(!miss.length && !more.length) return { ok: true, why: [] };
      if(!more.length) return { ok: false, keep: true, why: ['One of the two is there. Now make the other one.'] };
      var x = more[0], w = nm(x[0], x[1]); if(!miss.length) return { ok: false, why: ['It is there, but so is a line at ' + wl(w) + '. The strip is empty again and the electron is back in level 1.'] };
      var t = p.want.filter(function(q){ return miss.indexOf(K(q)) >= 0; })[0], big = gap(x[0], x[1]) > gap(t[0], t[1]); return { ok: false, why: ['The jump ' + x[0] + ' to ' + x[1] + ' gives ' + wl(w) + '. You need a ' + (big ? 'smaller' : 'larger') + ' gap. The strip is empty again and the electron is back in level 1.'] };
    }
    if(p.cell){
      var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(p.whole) return v.v === p.cell.answer ? { ok: true, why: [] } : { ok: false, why: [v.v % 1 || v.v < 1 ? 'A level is a whole number, 1 or more.' : v.v === p.known ? 'That is the level you already know.' : p.k === 1 && v.v > p.known ? 'Light came out, so the electron went down.' : p.k !== 1 && v.v < p.known ? 'The other level is higher than level ' + p.known + '.' : 'Not that one. Level ' + v.v + ' is at ' + pw(E(v.v, p.Z), 'J') + '. Compare that with the energy you need.'] };
      if(p.unit === 'nm' && /^m(\b|$)/.test(v.rest)) v.v *= 1e9; else if(p.unit === 'nm' && /^[µμ]m/.test(v.rest)) v.v *= 1e3; else if(p.unit === 'Hz' && /^thz/i.test(v.rest)) v.v *= 1e12; else if(p.unit === 'J' && /^aj/i.test(v.rest)) v.v *= 1e-18;
      if(p.unit === 'nm' && v.v < 1e-3 && M.near(v.v * 1e9, p.cell.answer, p.cell.rel)) return { ok: false, why: ['Right in meters. The question asks for nm: 1 m is 10⁹ nm.'] }; if(p.unit !== 'nm' && v.v > 0 && Math.abs(Math.log10(v.v / p.cell.answer)) > 0.9){ var q = Math.log10(v.v / p.cell.answer); if(Math.abs(q - Math.round(q)) < 0.005) return { ok: false, why: ['The digits are right. Check the power of ten.'] }; }
      if(p.unit === 'J' && M.near(-v.v, p.cell.answer, p.cell.rel)) return { ok: false, why: ['Right size. A photon\'s own energy is positive.'] };
      var d = M.diagnose(p.cell, v.v); return { ok: !!d.ok, why: d.ok ? [] : [d.why || 'Not yet. Find both level energies, then subtract.'] };
    }
    if(a == null) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    return { ok: false, why: [p.options.filter(function(z){ return z.key === a; })[0].why] };
  }
  M.register('lineSpectraLab', { B: B, HC: HC, H: H, TOP: TOP, JUMPS: JUMPS, LAMPS: LAMPS, TYPES: TYPES, E: E, gap: gap, nm: nm, nmOf: nmOf, band: band, word: word, rgb: rgb, pos: pos, lamp: lamp, meet: meet, chainJump: chainJump, chainIn: chainIn, pw: pw, p3: p3, wl: wl, cap: cap, num: num, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
