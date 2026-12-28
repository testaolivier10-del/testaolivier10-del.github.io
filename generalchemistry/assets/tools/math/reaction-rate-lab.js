/* Reaction Rate Lab: the model and the problems (GchMath.reactionRateLab). Pure functions, no DOM.
   docs/tools-v2-reaction-rate-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A collision has an energy E along the line it hits, and a side it hits with. It reacts when E is at least the barrier Ea and the
   side is right. In a gas at T the share of collisions with at least Ea is exp(-Ea / RT) (their average energy is RT), and they come
   as often as the square root of T. Energies in kJ/mol, T in kelvins. */
(function(G){
  'use strict';
  var M = G.GchMath, R = 0.008314; // kJ/(mol K)

  /* ---- Explore */
  // carbon monoxide and nitrogen dioxide: barrier and energy change as general chemistry books print them
  var HIT = { Ea: 134, dH: -226, max: 250 };
  var SIDES = [{ value: 'co', label: 'C meets O', ok: true }, { value: 'oo', label: 'O meets O', ok: false }, { value: 'cn', label: 'C meets N', ok: false }];
  // k = A exp(-B / T), A in cm3 per molecule per s: IUPAC evaluations, J. Phys. Chem. Ref. Data (O + O3, 200 to 400 K; Cl + O3, 200 to 300 K)
  var PATH = { none: { A: 8.0e-12, B: 2060, eq: 'O + O_3 → 2 O_2' }, cl: { A: 2.9e-11, B: 260, eq: 'Cl + O_3 → ClO + O_2' } };
  var N = 10000, T0 = 300, TMIN = 200, TMAX = 400, NA = 6.022e23;
  function ea(p){ return PATH[p].B * R; }
  function lnk(p, T){ return Math.log(PATH[p].A * NA / 1000) - PATH[p].B / T; } // k in L/(mol s)
  function share(Ea, T){ return Math.exp(-Ea / (R * T)); }
  function over(Ea, T){ return Math.round(N * share(Ea, T)); }
  function often(T){ return Math.sqrt(T / T0); }
  function sideOk(v){ return v === 'co'; }
  function hit(st){ return !sideOk(st.side) ? 'side' : st.E < HIT.Ea ? 'low' : 'yes'; }
  // energies of N collisions, spread evenly over the chances: collision i has more than Ea in exactly the right number of cases
  function energy(u, T){ return -R * T * Math.log(1 - u); }

  function p3(v){ return M.minus(Math.abs(v) >= 1000 ? String(Math.round(v)) : Number(v).toPrecision(3)); }
  function f1(v){ return M.fixed(v, 1); }
  function big(v){ v = M.sig(v, 2); return v >= 10000 ? String(v).replace(/\B(?=(\d{3})+$)/g, ',') : String(v); }
  function times(v){ return v >= 9.95 ? big(v) : f1(v); }
  function chainHit(st, out){
    var s = SIDES.filter(function(q){ return q.value === st.side; })[0], h = hit(st), o = [];
    if(!out) return [{ t: s.label, role: 'a' }, { t: st.E + ' kJ/mol', role: 'e', join: '+' }, { t: 'on their way', role: 'off' }];
    if(h === 'side') return [{ t: s.label + ': the wrong side', role: 'a' }, { t: 'they bounce, however hard they hit', role: 'off' }];
    o.push({ t: st.E + ' is ' + (h === 'low' ? 'less than ' : st.E === HIT.Ea ? 'just ' : 'more than ') + HIT.Ea, role: 'e' });
    o.push(h === 'low' ? { t: 'they roll back and bounce apart', role: 'off' } : { t: 'over the top: O moves to C', role: 'p' }); return o;
  }
  function chainMany(st){
    var E = ea(st.path), n = over(E, st.T), o = [], r = share(E, st.T) / share(E, T0);
    o.push(st.path === 'cl' ? { t: 'Chlorine opens a path with a lower hill', role: 'c' } : { t: st.T > T0 ? 'Hotter: harder hits' : st.T < T0 ? 'Colder: softer hits' : 'At 300 K the average hit has 2.5 kJ/mol', role: 'e' });
    if(st.path === 'cl' || st.T === T0) o.push({ t: (n ? big3(n) : 'fewer than 1') + ' in 10,000 get over', role: 'p' });
    else o.push({ t: M.fixed(often(st.T), 2) + '× the collisions', role: 'off' }, { t: (r >= 1 ? times(r) : M.fixed(r, 2)) + '× as many get over', role: 'p', join: '+' });
    return o;
  }
  function big3(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function chainPlot(st, pts){
    if(pts < 2) return [{ t: 'One temperature gives one point', role: 'e' }, { t: 'warm or cool it for a line', role: 'off' }];
    return [{ t: st.path === 'cl' ? 'Low hill: a nearly flat line' : 'High hill: a steep line', role: st.path === 'cl' ? 'c' : 'e' }, { t: 'slope −' + big3(PATH[st.path].B) + ' K', role: 'off' }, { t: 'times 8.314: Ea is ' + p3(ea(st.path)) + ' kJ/mol', role: 'p' }];
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'hit', label: 'Does this hit react?' }, { value: 'hill', label: 'Read the hill' }, { value: 'change', label: 'What changes?' }, { value: 'factor', label: 'How many times faster?' }, { value: 'ea', label: 'Find the barrier' }, { value: 'lines', label: 'Compare the lines' }];
  function base(type, o){ o.type = type; o.topic = 'arrhenius-activation'; return o; }
  var L3 = [['A', 'B', 'C'], ['X', 'Y', 'Z'], ['Q', 'R', 'T'], ['D', 'E', 'G'], ['J', 'K', 'L']];
  // things that react, with an activation energy the problem makes up
  var THINGS = ['a glue hardening', 'an ink fading', 'peroxide breaking down in a bottle', 'a vitamin breaking down in juice', 'a dye losing its color', 'a medicine breaking down on the shelf', 'a resin setting', 'a battery losing charge in a drawer', 'a paint drying by reaction', 'a sugar turning brown', 'a gas splitting on heating', 'a plastic aging', 'a scent breaking down in air', 'a bleach losing strength'];
  function K(c){ return c + 273.15; }
  function ex(v){ if(v >= 0.01 && v < 1000) return p3(v); var e = Math.floor(Math.log10(v)), m = M.sig(v / Math.pow(10, e), 3); if(m >= 10){ m = 1; e++; } return m.toFixed(2) + ' × 10<sup>' + M.minus(e) + '</sup>'; }
  function val(v){ return M.sig(v, 3); }

  var GEN = {
    hit: function(r){ // the barrier has to be read as a climb, from where the reactants stand
      var kind = r.pick(['yes', 'low', 'low', 'side', 'yes']), r0 = 10 * r.int(1, 6), Ea = 10 * r.int(4, 14), dH = 10 * r.nonzero(-12, 5), E, l = r.pick(L3), cat = r() < 0.3 ? 10 * r.int(1, Math.floor(Ea / 10) - 2) : 0;
      if(r0 + dH < 0) dH = -r0; if(dH > Ea - 20) dH = Ea - 20; if(!dH) dH = -10; if(dH < -r0) dH = -r0; if(Ea - cat < dH + 10) cat = 0; var eff = Ea - cat;
      if(kind === 'low') E = Math.max(5, eff - 5 * r.int(1, Math.max(1, Math.min(6, Math.floor(eff / 5) - 1)))); else E = eff + 5 * r.int(1, 7); if(kind !== 'low' && r() < 0.55 && r0 > 10) E = eff + 5 * r.int(1, Math.max(1, Math.floor(r0 / 5) - 1)); // above the climb, below the number at the top
      var good = kind !== 'side', word = good ? l[0] + ' hits the ' + l[1] + ' end' : l[0] + ' hits the ' + l[2] + ' end';
      return base('hit', { g: { r: r0, top: r0 + Ea, p: r0 + dH, cat: cat ? r0 + eff : null, E: E, bad: !good, names: [l[0] + ' + ' + l[1] + l[2], l[0] + l[1] + ' + ' + l[2]] }, Ea: eff, E: E, side: good, cat: cat, practice: '2', level: 'apply', diff: cat || !good ? 3 : 2,
        options: [{ key: 'yes', t: 'It reacts' }, { key: 'low', t: 'It bounces: not enough energy' }, { key: 'side', t: 'It bounces: wrong side' }], answer: kind,
        text: l[0] + ' + ' + l[1] + l[2] + ' → ' + l[0] + l[1] + ' + ' + l[2] + '. ' + (cat ? 'A catalyst is present, and its path is the lower hill. ' : '') + 'In one collision ' + word + ' with <b>' + E + ' kJ/mol</b>. What happens?', todo: 'Read how far this hit has to climb.',
        hints: ['Two things have to be right: the side it hits, and enough energy for the climb.', 'To make ' + l[0] + l[1] + ', ' + l[0] + ' has to touch ' + l[1] + '. The climb goes from ' + r0 + ' up to ' + (r0 + eff) + '.'],
        solution: ['The climb is ' + (r0 + eff) + ' − ' + r0 + ' = ' + eff + ' kJ/mol' + (cat ? ' on the catalyst\'s path' : '') + '. It starts at the reactants, not at zero.', good ? 'The side is right: ' + l[0] + ' touches ' + l[1] + '.' : l[0] + ' has to touch ' + l[1] + ', and it hits ' + l[2] + '.', kind === 'yes' ? E + ' is more than ' + eff + ', so it goes over the top and reacts.' : kind === 'low' ? E + ' is less than ' + eff + ', so it rolls back.' : 'No bond can form there. The ' + E + ' kJ/mol would have been enough on the right side.'] });
    },
    hill: function(r){
      var ask = r.pick(['fwd', 'rev', 'dh', 'cat', 'catrev']), r0 = 10 * r.int(2, 9), Ea = 10 * r.int(4, 13), dH = 10 * r.nonzero(-9, 6); if(r0 + dH < 0) dH = -r0 + 10; if(dH >= Ea - 10) dH = Ea - 20; if(!dH) dH = -10;
      var top = r0 + Ea, p0 = r0 + dH, lo = Math.max(r0, p0), cat = /cat/.test(ask) || r() < 0.35 ? lo + 10 * r.int(1, Math.max(1, Math.floor((top - lo) / 10) - 1)) : null; if(cat === top) cat = null; if(/cat/.test(ask) && !cat) ask = 'rev';
      var ans = { fwd: Ea, rev: top - p0, dh: dH, cat: cat - r0, catrev: cat - p0 }[ask], q = { fwd: 'the activation energy of the <b>forward</b> reaction' + (cat ? ' <b>without</b> the catalyst' : ''), rev: 'the activation energy of the <b>reverse</b> reaction' + (cat ? ' <b>without</b> the catalyst' : ''), dh: 'Δ<i>H</i> of the forward reaction', cat: 'the activation energy of the forward reaction <b>with the catalyst</b>', catrev: 'the activation energy of the <b>reverse</b> reaction <b>with the catalyst</b>' }[ask];
      var from = /rev/.test(ask) ? p0 : r0, to = ask === 'dh' ? p0 : /cat/.test(ask) ? cat : top;
      var mis = [{ value: to, why: 'You read the height above zero. Start from the ' + (/rev/.test(ask) ? 'products' : 'reactants') + '.' }, { value: ask === 'dh' ? -dH : (/rev/.test(ask) ? to - r0 : to - p0), why: ask === 'dh' ? 'The size is right. Going downhill is negative, uphill is positive.' : 'You started from the wrong side of the hill.' }, { value: /cat/.test(ask) ? top - from : cat ? cat - from : NaN, why: /cat/.test(ask) ? 'That is the hill without the catalyst.' : 'That is the hill with the catalyst.' }, { value: ask === 'dh' ? Ea : dH, why: ask === 'dh' ? 'That is the climb to the top. Compare the two ends.' : 'That compares the two ends. The question asks for the climb.' }];
      return base('hill', { g: { r: r0, top: top, p: p0, cat: cat }, ask: ask, unit: 'kJ/mol', cell: M.cell(ans, 0, mis, 2.5), label: ask === 'dh' ? 'ΔH' : 'Activation energy', answerText: M.minus(ans) + ' kJ/mol', practice: '2', level: 'apply', diff: ask === 'fwd' ? 2 : 3,
        text: 'The picture shows the energy as one reaction goes from left to right' + (cat ? '. The lower hill is the path with a catalyst' : '') + '. What is ' + q + '?', todo: 'Read two heights on the axis and subtract.',
        hints: [ask === 'dh' ? 'Δ<i>H</i> compares the two ends. The hill does not matter.' : 'A climb starts where the molecules stand, not at zero.', 'Start at ' + from + ' and go to ' + to + '.'],
        solution: [(/rev/.test(ask) ? 'The reverse reaction starts at the products, at ' : 'The reactants stand at ') + from + ' kJ/mol.', (ask === 'dh' ? 'The products stand at ' : 'The top of ' + (/cat/.test(ask) ? 'the lower hill' : 'the hill') + ' is at ') + to + ' kJ/mol.', to + ' − ' + from + ' = ' + M.minus(ans) + ' kJ/mol.'] });
    },
    change: function(r){
      var ev = r.pick(['heat', 'heat', 'cool', 'cat', 'more', 'why', 'why']), th = r.pick(THINGS), a = 5 * r.int(1, 8), d = 5 * r.int(2, 6), Ea = r.int(14, 26), t1 = a, t2 = a + d, ti = r.pick(['', 'A lab watches ', 'You time ']);
      if(ev === 'why'){
        var E = 5 * r.int(9, 20), f = Math.exp(E / R * (1 / K(a) - 1 / K(a + d))), nf = Math.sqrt(K(a + d) / K(a)); // named factor against more collisions
        return base('change', { ev: 'why', g: { Ea: Ea, T: [K(a), K(a + d)], cat: 0, many: 1 }, f: f, options: [{ key: 'share', t: 'Many more collisions have enough energy' }, { key: 'often', t: 'The molecules collide much more often' }, { key: 'lower', t: 'Heat lowers the activation energy' }, { key: 'dh', t: 'The reaction gives off more heat' }], answer: 'share', practice: '4', level: 'analyze', diff: 3,
          text: 'Think of ' + th + '. Warming it from ' + a + ' to ' + (a + d) + ' °C makes it go <b>' + times(f) + ' times</b> as fast. What is the main reason?', todo: 'Pick the reason that is big enough.',
          hints: ['How often molecules meet grows only with the square root of the temperature in kelvins.', 'From ' + a + ' to ' + (a + d) + ' °C, molecules of a gas meet only ' + M.fixed(nf, 2) + ' times as often.'],
          solution: ['The hill stays as high as it was. Heat does not change it.', 'Meeting a little more often gives only a factor of about ' + M.fixed(nf, 2) + '.', 'Collision energies are spread out, and only the far end is enough. Warming makes that far end grow ' + times(f / nf) + ' times or so.'] });
      }
      var ask = r.pick(ev === 'cat' ? ['hill', 'hill', 'share', 'dh', 'made'] : ev === 'more' ? ['hill', 'share', 'often'] : ['hill', 'hill', 'share', 'often']);
      var EV = { heat: 'You warm it from ' + t1 + ' to ' + t2 + ' °C', cool: 'You cool it from ' + t2 + ' to ' + t1 + ' °C', cat: 'You add a catalyst and keep it at ' + t1 + ' °C', more: 'You squeeze ' + r.pick(['twice', 'three times', 'four times']) + ' as much gas into the same flask at ' + t1 + ' °C' }[ev];
      var key = ({ heat: { hill: '0', share: '+', often: '+' }, cool: { hill: '0', share: '-', often: '-' }, cat: { hill: '-', share: '+', dh: '0', made: '0' }, more: { hill: '0', share: '0', often: '+' } })[ev][ask];
      var Q = { hill: 'the lowest activation energy open to the reaction', share: 'the share of collisions with enough energy', often: 'the number of collisions each second', dh: 'Δ<i>H</i> of the reaction', made: 'the amount of product when everything has settled' }[ask];
      var WHY = { hill: ev === 'cat' ? 'A catalyst opens a second path, and its hill is lower.' : 'The hill belongs to the reaction itself. ' + (ev === 'more' ? 'More molecules do not change it.' : 'Temperature does not change it.'), share: ev === 'cat' ? 'The hits are no harder, but the hill is lower, so more of them are enough.' : ev === 'more' ? 'The share depends on temperature and on the hill. Both stayed.' : ev === 'heat' ? 'Warmer means harder hits, so more of them reach the top.' : 'Colder means softer hits, so fewer of them reach the top.', often: ev === 'more' ? 'More molecules in the same space meet more often.' : 'The molecules move ' + (ev === 'heat' ? 'faster' : 'slower') + ' and meet a little ' + (ev === 'heat' ? 'more' : 'less') + ' often.', dh: 'The two ends of the path stay where they were. Only the hill between them changed.', made: 'A catalyst gets you there sooner. It does not move the end.' }[ask];
      return base('change', { ev: ev, ask: ask, g: { Ea: Ea, T: ev === 'heat' ? [K(t1), K(t2)] : ev === 'cool' ? [K(t2), K(t1)] : [K(t1), K(t1)], cat: ev === 'cat' ? 0.45 : 0, many: ev === 'more' ? 2 : 1 }, options: [{ key: '+', t: 'It goes up' }, { key: '-', t: 'It goes down' }, { key: '0', t: 'It stays the same' }], answer: key, practice: '4', level: 'apply', diff: ask === 'hill' || ask === 'dh' ? 3 : 2,
        text: 'A gas reacts in a closed flask, over a hill of ' + Ea + ' kJ/mol. ' + EV + '. What happens to <b>' + Q + '</b>?', todo: 'Picture the hill and the hits. Which of them did you change?',
        hints: ['Ask first: did you change the hill, how hard the hits are, or how many hits there are?', { heat: 'Warming makes the hits harder.', cool: 'Cooling makes the hits softer.', cat: 'A catalyst changes the path, not the temperature.', more: 'More molecules means more hits, at the same temperature.' }[ev]], solution: [WHY, { '+': 'So it goes up.', '-': 'So it goes down.', '0': 'So it stays the same.' }[key]] });
    },
    factor: function(r){
      var ask = r.pick(['warm', 'warm', 'cool', 'cat']), th = r.pick(THINGS), a = r.int(2, 30), d = 5 * r.int(2, 8), Ea = r.int(35, 110), f, mis, sol, hints, text, x;
      if(ask === 'cat'){ var dE = r.int(8, 34), T = 5 * r.int(56, 76), cat = Ea - dE; if(cat < 15){ Ea += 25; cat += 25; } f = Math.exp(dE / (R * T));
        mis = [{ value: Math.exp(-dE / (R * T)), why: 'That is upside down. The catalyst makes it faster.' }, { value: dE / (R * T), why: 'That is the exponent. Raise e to it.' }, { value: Ea / cat, why: 'You divided the two barriers. They sit in an exponent.' }];
        text = 'Without help, the activation energy is ' + Ea + ' kJ/mol. A catalyst brings it down to ' + cat + ' kJ/mol. How many times faster is the reaction at ' + T + ' K? Take the frequency factors as equal.'; x = dE / (R * T);
        hints = ['Only the difference counts: ' + dE + ' kJ/mol, or ' + big3(dE * 1000) + ' J/mol.', 'The exponent is ' + big3(dE * 1000) + ' ÷ (8.314 × ' + T + ').']; sol = ['Difference: ' + Ea + ' − ' + cat + ' = ' + dE + ' kJ/mol = ' + big3(dE * 1000) + ' J/mol.', 'Exponent: ' + big3(dE * 1000) + ' ÷ (8.314 × ' + T + ') = ' + p3(x) + '.', 'e<sup>' + p3(x) + '</sup> = ' + ex(f) + ' times as fast.'];
        return base('factor', { ask: ask, g: { Ea: Ea, cat: cat, T: [T, T] }, unit: '', cell: M.cell(f, 0.03, mis), label: 'Times as fast', answerText: ex(f) + ' times as fast', practice: '4', level: 'apply', diff: 3, text: text, todo: 'Use the difference between the two hills.', hints: hints, solution: sol }); }
      var c1 = ask === 'warm' ? a : a + d, c2 = ask === 'warm' ? a + d : a; x = Ea / R * (1 / K(c1) - 1 / K(c2)); f = Math.exp(x); var cel = Math.exp(Ea / R * (1 / c1 - 1 / c2));
      mis = [{ value: 1 / f, why: 'That is upside down. Is k larger or smaller at ' + c2 + ' °C?' }, { value: x, why: 'That is the exponent. Raise e to it.' }, { value: cel, why: 'You put degrees Celsius into the equation. It needs kelvins.' }, { value: K(c2) / K(c1), why: 'The rate constant does not grow in proportion to T. T is in an exponent.' }, { value: Math.exp(x / 1000), why: 'Your R is in joules and your barrier in kilojoules.' }];
      return base('factor', { ask: ask, g: { Ea: Ea, cat: null, T: [K(c1), K(c2)] }, unit: '', cell: M.cell(f, 0.03, mis), label: '<i>k</i> at ' + c2 + ' °C ÷ <i>k</i> at ' + c1 + ' °C', answerText: ex(f), practice: '4', level: 'apply', diff: 3,
        text: 'Think of ' + th + ', with an activation energy of ' + Ea + ' kJ/mol. It ' + (ask === 'warm' ? 'warms' : 'cools') + ' from ' + c1 + ' to ' + c2 + ' °C. By what factor does the rate constant change?', todo: 'Give the new k divided by the old k.',
        hints: ['Use ln(<i>k</i><sub>2</sub>/<i>k</i><sub>1</sub>) = (<i>E</i><sub>a</sub>/<i>R</i>)(1/<i>T</i><sub>1</sub> − 1/<i>T</i><sub>2</sub>), with kelvins and joules.', 'The right side comes to ' + p3(x) + '.'],
        solution: ['In kelvins: ' + M.fixed(K(c1), 2) + ' and ' + M.fixed(K(c2), 2) + '.', '(' + big3(Ea * 1000) + ' ÷ 8.314) × (1/' + M.fixed(K(c1), 2) + ' − 1/' + M.fixed(K(c2), 2) + ') = ' + p3(x) + '.', 'e<sup>' + p3(x) + '</sup> = ' + ex(f) + '.', ask === 'warm' ? 'Warmer has to be above 1, and it is.' : 'Colder has to be below 1, and it is.'] });
    },
    ea: function(r){
      var th = r.pick(THINGS), a = r.int(4, 40), d = 5 * r.int(2, 8), E0 = r.between(38, 115, 3), k1 = r.between(1, 9.9, 3) * Math.pow(10, -r.int(2, 6)), T1 = K(a), T2 = K(a + d), k2 = val(k1 * Math.exp(E0 / R * (1 / T1 - 1 / T2))); k1 = val(k1);
      var L = Math.log(k2 / k1), D = 1 / T1 - 1 / T2, Ea = R * L / D, u = r.pick(['s', 'min', 'h', 'day']), un = ' ' + u + '<sup>−1</sup>';
      var mis = [{ value: R * L / (1 / a - 1 / (a + d)), why: 'You used degrees Celsius. The equation needs kelvins.' }, { value: Ea * 1000, why: 'That is in J/mol. The box asks for kJ/mol.' }, { value: Ea / Math.LN10, why: 'You used log. The equation has the natural log, ln.' }, { value: -Ea, why: 'The barrier is a climb, so it is positive. Swap the two temperatures.' }, { value: L / D, why: 'That is Ea divided by R. Multiply by 8.314 J/(mol·K).' }, { value: L / D / 1000, why: 'You still have to multiply by 8.314.' }];
      return base('ea', { pts: [[T1, k1], [T2, k2]], unit: 'kJ/mol', cell: M.cell(Ea, 0.02, mis), label: 'Activation energy', answerText: p3(Ea) + ' kJ/mol', practice: '4', level: 'apply', diff: 3,
        text: 'You study ' + th + '. Its rate constant is ' + ex(k1) + un + ' at ' + a + ' °C and ' + ex(k2) + un + ' at ' + (a + d) + ' °C. What is the activation energy?', todo: 'Two temperatures and two rate constants give the slope.',
        hints: ['Change to kelvins, and take ln of the ratio of the two rate constants.', 'ln(<i>k</i><sub>2</sub>/<i>k</i><sub>1</sub>) = ' + p3(L) + ' and 1/<i>T</i><sub>1</sub> − 1/<i>T</i><sub>2</sub> = ' + ex(D) + ' K<sup>−1</sup>.'],
        solution: ['ln(' + ex(k2) + ' ÷ ' + ex(k1) + ') = ' + p3(L) + '.', '1/' + M.fixed(T1, 2) + ' − 1/' + M.fixed(T2, 2) + ' = ' + ex(D) + ' K<sup>−1</sup>.', '<i>E</i><sub>a</sub> = 8.314 × ' + p3(L) + ' ÷ (' + ex(D) + ') = ' + ex(R * 1000 * L / D) + ' J/mol, or ' + p3(Ea) + ' kJ/mol.'] });
    },
    lines: function(r){ // three straight lines of ln k against 1/T; which one ...
      var nm = r.pick([['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['K', 'L', 'M']]), ask = r.pick(['steep', 'flat', 'warm', 'hot', 'cold', 'cat']), i = 0, L, x0 = 2.4, x1 = 3.6, key, xc = 3.0, A, B;
      do { L = nm.map(function(n){ return { n: n, m: -r.between(1.2, 9, 2), c: r.between(-7, 7, 2) }; }); // ln k = c + m (x - xc), x = 1000/T
        A = L.map(function(q){ return q.c + q.m * (x0 - xc); }); B = L.map(function(q){ return q.c + q.m * (x1 - xc); }); i++;
      } while(i < 800 && !(apart(L.map(function(q){ return q.m; }), 1.6) && apart(A, 1.6) && apart(B, 1.6) && apart(L.map(function(q){ return q.c; }), 0.8) && Math.max.apply(0, A) < 9 && Math.min.apply(0, B) > -11));
      function best(list, sgn){ var k = 0; list.forEach(function(v, j){ if(sgn * v > sgn * list[k]) k = j; }); return nm[k]; }
      var ms = L.map(function(q){ return q.m; }), O = nm.map(function(n){ return { key: n, t: 'Line ' + n }; }), g = { L: L, x: [x0, x1] }, text, hints, sol, st, fl;
      st = best(ms, -1); fl = best(ms, 1);
      if(ask === 'steep'){ key = st; text = 'which reaction has the <b>highest</b> activation energy'; } else if(ask === 'flat'){ key = fl; text = 'which reaction has the <b>lowest</b> activation energy'; } else if(ask === 'warm'){ key = st; text = 'which reaction speeds up by the <b>largest factor</b> when all are warmed by the same amount'; }
      else if(ask === 'hot'){ key = best(A, 1); text = 'which reaction has the largest rate constant at the <b>highest</b> temperature shown'; } else if(ask === 'cold'){ key = best(B, 1); text = 'which reaction has the largest rate constant at the <b>lowest</b> temperature shown'; }
      else { key = fl; text = 'suppose all three are the <b>same</b> reaction, once with nothing added and with two different catalysts. Which one lowered the hill the <b>most</b>'; }
      var isT = ask === 'hot' || ask === 'cold';
      hints = isT ? ['The bottom axis is 1/<i>T</i>. So where is it hot?', ask === 'hot' ? 'A small 1/<i>T</i> means a high <i>T</i>. Look at the left end.' : 'A large 1/<i>T</i> means a low <i>T</i>. Look at the right end.'] : ['The slope of each line is −<i>E</i><sub>a</sub>/<i>R</i>. How high a line sits does not matter here.', ask === 'steep' || ask === 'warm' ? 'A high hill gives a steep line.' : 'A low hill gives a line that is nearly flat.'];
      sol = isT ? ['Hot is on the left, because the axis is 1/<i>T</i>.', 'At the ' + (ask === 'hot' ? 'left' : 'right') + ' end, line ' + key + ' is on top, so it has the largest rate constant there.'] : [ask === 'steep' || ask === 'warm' ? 'Line ' + key + ' falls the most from left to right.' : 'Line ' + key + ' is the flattest.', 'The slope is −<i>E</i><sub>a</sub>/<i>R</i>: about ' + big3(Math.round(-L[nm.indexOf(key)].m * 1000)) + ' K × 8.314 J/(mol·K) = ' + p3(-L[nm.indexOf(key)].m * 8.314) + ' kJ/mol.'].concat(ask === 'warm' ? ['The higher the hill, the more it helps to have harder hits.'] : []);
      return base('lines', { g: g, ask: ask, options: O, answer: key, practice: '5', level: 'analyze', diff: 3, text: (ask === 'cat' ? '' : 'The lines belong to three reactions. ') + (ask === 'cat' ? text.charAt(0).toUpperCase() + text.slice(1) : 'Tell ' + text) + (ask === 'cat' ? '?' : '.'), todo: isT ? 'Find that temperature on the bottom axis first.' : 'Compare how steep the lines are.', hints: hints, solution: sol });
    }
  };
  function apart(L, d){ return Math.abs(L[0] - L[1]) >= d && Math.abs(L[1] - L[2]) >= d && Math.abs(L[0] - L[2]) >= d; }
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options && p.options.length > 3) p.options = M.shuffle(r, p.options); return p; }

  function num(s){ // any fair way of writing a number: "58.1 kJ", "58,1", "1.2 x 10^2", "1.2e2"
    s = String(s == null ? '' : s).trim().replace(/−/g, '-'); if(!s) return null; s = s.replace(/(\d)\s*[x×*·]\s*10\s*\^?\s*([-+]?\d+)/i, '$1e$2'); if(/^\D*\d+,\d{1,2}(\D|$)/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); s = s.replace(/(\d),(?=\d{3})/g, '$1'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim().toLowerCase() } : null;
  }
  function check(p, a){
    if(p.cell){
      var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(p.unit && /^j/.test(v.rest)) v.v /= 1000;
      var d = M.diagnose(p.cell, v.v); return { ok: !!d.ok, why: d.ok ? [] : [d.why || (p.type === 'hill' ? 'Not yet. Read where the climb starts and where it ends.' : 'Not yet. Check the kelvins, the joules and the exponent.')] };
    }
    if(a == null) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'hit') return { ok: false, why: [a === 'side' ? 'The side is right this time. Compare the energy with the climb.' : a === 'low' ? (p.answer === 'side' ? 'The energy is enough. What does it touch?' : 'Read the climb from where the reactants stand, not from zero.') : p.answer === 'side' ? 'The energy is enough. But what does it touch?' : 'Compare the energy of the hit with the whole climb.'] };
    if(p.type === 'change'){
      if(p.ev === 'why') return { ok: false, why: [{ often: 'They do meet more often, but only a few percent. That is far too little for ' + times(p.f) + ' times.', lower: 'The hill does not change with temperature. A catalyst gives a lower one.', dh: 'How much heat comes out does not decide how fast it goes.' }[a]] };
      return { ok: false, why: [p.ask === 'hill' ? (p.ev === 'cat' ? 'A catalyst opens another path. Is its hill higher or lower?' : 'Did anything change the path itself?') : p.ask === 'dh' || p.ask === 'made' ? 'A catalyst changes the hill between the two ends. Does it move the ends?' : p.ask === 'often' ? 'Think of how fast the molecules move and how many there are.' : p.ev === 'more' ? 'There are more hits. But is each one harder than before?' : 'Compare how hard the hits are with how high the hill is.'] };
    }
    return { ok: false, why: [p.ask === 'hot' || p.ask === 'cold' ? 'The axis is 1/<i>T</i>, so hot is on the left. Look at the other end.' : 'Look at how steep each line is, not at how high it sits.'] };
  }
  M.register('reactionRateLab', { R: R, HIT: HIT, SIDES: SIDES, PATH: PATH, N: N, T0: T0, TMIN: TMIN, TMAX: TMAX, TYPES: TYPES, ea: ea, lnk: lnk, share: share, over: over, often: often, hit: hit, energy: energy, chainHit: chainHit, chainMany: chainMany, chainPlot: chainPlot, p3: p3, ex: ex, big3: big3, num: num, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
