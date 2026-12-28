/* Galvanic Cell Lab: the model and the problems (GchMath.galvanicCellLab). Pure functions, no DOM.
   docs/tools-v2-galvanic-cell-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A cell is two metals, each in a 1 M solution of its own nitrate. The lower standard reduction potential is the anode. One "event" is the
   smallest number of electrons both sides can agree on: 2 for Zn and Cu, 2 for Zn and Ag (two silver ions), 6 for Al and Cu. */
(function(G){
  'use strict';
  var M = G.GchMath;
  // the course's own table (appendix and chapter 19 notes), volts at 25 °C; molar masses as on its periodic table
  var METALS = [
    { k: 'Mg', name: 'magnesium', n: 2, E: -2.37, M: 24.31 }, { k: 'Al', name: 'aluminum', n: 3, E: -1.66, M: 26.98 }, { k: 'Zn', name: 'zinc', n: 2, E: -0.76, M: 65.38 },
    { k: 'Fe', name: 'iron', n: 2, E: -0.45, M: 55.85 }, { k: 'Cd', name: 'cadmium', n: 2, E: -0.40, M: 112.41 }, { k: 'Sn', name: 'tin', n: 2, E: -0.14, M: 118.71 },
    { k: 'Pb', name: 'lead', n: 2, E: -0.13, M: 207.2 }, { k: 'Cu', name: 'copper', n: 2, E: 0.34, M: 63.55 }, { k: 'Ag', name: 'silver', n: 1, E: 0.80, M: 107.87 }
  ];
  var RUNGS = ['Mg', 'Zn', 'Fe', 'Sn', 'Cu', 'Ag']; // on the ladder of Explore
  function met(k){ for(var i = 0; i < METALS.length; i++) if(METALS[i].k === k) return METALS[i]; return null; }
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function ionT(k){ var n = met(k).n; return k + '^' + (n > 1 ? n : '') + '+'; } // for the canvas: "Zn^2+"
  function ionU(k){ var n = met(k).n; return k + (n > 1 ? String.fromCharCode(n === 2 ? 178 : 179) : '') + '⁺'; }
  function ionH(k){ var n = met(k).n; return k + '<sup>' + (n > 1 ? n : '') + '+</sup>'; }
  function cell(l, r){ // what this pair of metals does
    var a = met(l), b = met(r), V = M.round(Math.abs(a.E - b.E), 2), an = V === 0 ? null : a.E < b.E ? l : r, ca = V === 0 ? null : an === l ? r : l;
    if(!an) return { l: l, r: r, V: 0, an: null, ca: null, side: 0, q: 0, a: 0, c: 0 };
    var x = met(an).n, y = met(ca).n, q = x * y / gcd(x, y); return { l: l, r: r, V: V, an: an, ca: ca, side: an === l ? -1 : 1, q: q, a: q / x, c: q / y };
  }
  function V(v){ return M.fixed(v, 2) + ' V'; }
  function E0(k){ var e = met(k).E; return (e > 0 ? '+' : '') + M.minus(M.fixed(e, 2)) + ' V'; }

  /* ---- the words under the picture. link: 'salt' | 'wire' | 'none'. how: 'run' | 'blind' (the first electrons without a bridge) | 'stuck' | 'dead' | 'off'. c: the cell */
  function chain(how, link, c){
    var A = c.an, C = c.ca;
    if(how === 'off') return [{ t: 'Switch open', role: 'off' }, { t: 'no way across for the electrons', role: 'off' }];
    if(how === 'dead') return [{ t: 'No ' + ionU(C) + ' left', role: 'c' }, { t: 'nothing takes the electrons: the cell is dead', role: 'off' }];
    if(how === 'stuck') return [{ t: (link === 'wire' ? 'A wire carries no ions' : 'No path for ions'), role: 'off' }, { t: (c.side < 0 ? 'left +' + c.q + ', right −' + c.q : 'left −' + c.q + ', right +' + c.q), role: 'a' }, { t: 'the charge stops the electrons', role: 'off' }];
    if(how === 'blind') return [{ t: 'Electrons move', role: 'e' }, { t: 'but no ions follow', role: 'off' }];
    return [{ t: 'Electrons: ' + A + ', wire, ' + ionU(C), role: 'e' }, { t: 'ions: through the bridge', role: 'c' }, { t: 'lamp on', role: 'on' }];
  }
  function chainPair(c){
    if(!c.an) return [{ t: 'Same metal on both sides', role: 'off' }, { t: 'no difference: 0.00 V', role: 'off' }];
    return [{ t: c.an + ' is lower: it gives electrons', role: 'a' }, { t: ionU(c.ca) + ' takes them', role: 'c' }, { t: V(c.V) + ' apart', role: 'on' }];
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'path', label: 'What moves where?' }, { value: 'salt', label: 'Pick the bridge' }, { value: 'line', label: 'Cell notation' }, { value: 'volt', label: 'Find the voltage' }, { value: 'build', label: 'Build a cell' }, { value: 'mass', label: 'Weigh the strips' }, { value: 'stop', label: 'What runs out first?' }];
  function base(type, topic, o){ o.type = type; o.topic = topic; return o; }
  function pair(r, min){ var a, b, i = 0; do { a = r.pick(METALS); b = r.pick(METALS); i++; } while(i < 400 && (a === b || Math.abs(a.E - b.E) < (min || 0.2))); return cell(a.k, b.k); } // left and right at random
  function sides(c){ return 'A cell has ' + met(c.l).name + ' in ' + ionH(c.l) + ' on the left and ' + met(c.r).name + ' in ' + ionH(c.r) + ' on the right.'; }
  function table(c){ return '<i>E</i>°: ' + ionH(c.l) + '/' + c.l + ' ' + E0(c.l) + ', ' + ionH(c.r) + '/' + c.r + ' ' + E0(c.r) + '.'; }
  function L(c, k){ return k === c.l ? 'left' : 'right'; }
  function halves(c){ var a = met(c.an), b = met(c.ca); return [c.an + ' → ' + ionH(c.an) + ' + ' + (a.n > 1 ? a.n : '') + 'e<sup>−</sup>', ionH(c.ca) + ' + ' + (b.n > 1 ? b.n : '') + 'e<sup>−</sup> → ' + c.ca]; }
  function num1(n){ return n > 1 ? n : ''; }
  function p3(v){ return M.minus(Number(v).toPrecision(3)); }
  function mol(v){ return v >= 0.01 ? p3(v) : Number(v).toPrecision(3); }
  function aq(k, m){ return ionH(k) + '(' + (m || 'aq') + ')'; } // Zn2+(aq), or with its concentration Zn2+(0.50 M)
  function note(a, c, ma, mc){ return a + '(s) | ' + aq(a, ma) + ' || ' + aq(c, mc) + ' | ' + c + '(s)'; }
  function LINES(a, c, ma, mc){ return [['ok', note(a, c, ma, mc)], ['rev', note(c, a, mc, ma)], ['in', aq(a, ma) + ' | ' + a + '(s) || ' + c + '(s) | ' + aq(c, mc)], ['mix', a + '(s) | ' + aq(c, mc) + ' || ' + aq(a, ma) + ' | ' + c + '(s)']]; }

  var GEN = {
    path: function(r){
      var c = pair(r, 0.2), ask = r.pick(['wire', 'cross', 'anion', 'cation', 'gain', 'conc', 'charge']), A = met(c.an), C = met(c.ca), la = L(c, c.an), lc = L(c, c.ca), q, O, key, ex;
      if(ask === 'wire'){ q = 'Which way do the electrons go?'; key = 'ok'; O = [['ok', 'From ' + A.name + ' to ' + C.name + ', through the wire'], ['rev', 'From ' + C.name + ' to ' + A.name + ', through the wire'], ['sol', 'From ' + A.name + ' to ' + C.name + ', through the salt bridge'], ['loop', 'Along the wire, then back through the salt bridge']]; ex = 'The electrons take the wire from ' + A.name + ' to ' + C.name + '. There ' + ionH(c.ca) + ' takes them.'; }
      else if(ask === 'cross'){ q = 'What moves through the <b>salt bridge</b>?'; key = 'ok'; O = [['ok', 'Ions of its salt, positive ones one way and negative ones the other'], ['sol', 'Electrons, back to the ' + A.name + ' side'], ['loop', 'Electrons one way and ions the other way'], ['no', 'Nothing. It only holds the beakers together']]; ex = 'Electrons stay in the metal. In the bridge, negative ions go to the ' + A.name + ' side and positive ions to the ' + C.name + ' side.'; }
      else if(ask === 'anion'){ q = 'The bridge holds KNO<sub>3</sub>. Where do its <b>NO<sub>3</sub><sup>−</sup></b> ions go?'; key = 'ok'; O = [['ok', 'To the ' + A.name + ' side, where positive ions form'], ['rev', 'To the ' + C.name + ' side, where positive ions vanish'], ['both', 'To both sides equally'], ['no', 'Nowhere, only the K<sup>+</sup> moves']]; ex = ionH(c.an) + ' forms on that side. NO<sub>3</sub><sup>−</sup> comes in and keeps it neutral.'; }
      else if(ask === 'cation'){ q = 'The bridge holds KNO<sub>3</sub>. Where do its <b>K<sup>+</sup></b> ions go?'; key = 'ok'; O = [['ok', 'To the ' + C.name + ' side, where positive ions vanish'], ['rev', 'To the ' + A.name + ' side, where positive ions form'], ['both', 'To both sides equally'], ['no', 'Nowhere, only the NO<sub>3</sub><sup>−</sup> moves']]; ex = ionH(c.ca) + ' leaves the solution there. K<sup>+</sup> takes its place and keeps that side neutral.'; }
      else if(ask === 'gain'){ q = 'What happens to the <b>two strips</b> while it runs?'; key = 'ok'; O = [['ok', 'The ' + A.name + ' strip gets lighter, the ' + C.name + ' strip heavier'], ['rev', 'The ' + C.name + ' strip gets lighter, the ' + A.name + ' strip heavier'], ['both', 'Both strips get lighter'], ['no', 'Neither changes, only electrons move']]; ex = 'Atoms of ' + A.name + ' leave their strip as ions. Ions of ' + C.name + ' land on the other strip as atoms.'; }
      else if(ask === 'conc'){ q = 'What happens to the <b>metal ions</b> in the two beakers?'; key = 'ok'; O = [['ok', 'More ' + ionH(c.an) + ', less ' + ionH(c.ca)], ['rev', 'Less ' + ionH(c.an) + ', more ' + ionH(c.ca)], ['both', 'More of both'], ['no', 'Both stay the same']]; ex = ionH(c.an) + ' is made at the anode, and ' + ionH(c.ca) + ' is used up at the cathode.'; }
      else { q = 'Someone lifts the salt bridge out. Why does the lamp go off?'; key = 'ok'; O = [['ok', 'Charge builds up in both beakers and stops the electrons'], ['sol', 'The electrons can no longer come back through the bridge'], ['no', 'The ' + A.name + ' no longer touches the ' + ionH(c.ca)], ['rev', 'The bridge was what supplied the electrons']]; ex = 'The ' + A.name + ' side turns positive and the ' + C.name + ' side negative. That holds the electrons back at once.'; }
      return base('path', 'galvanic-cells', { ask: ask, l: c.l, r: c.r, options: O.map(function(o){ return { key: o[0], t: o[1] }; }), answer: key, practice: '1', level: ask === 'charge' || ask === 'cross' ? 'analyze' : 'recall', diff: 2,
        text: sides(c) + ' ' + q, todo: table(c), hints: ['The lower potential is the anode: here ' + A.name + ', on the ' + la + '. It gives the electrons.', 'Electrons move only in metal. Ions move only in the solutions and in the bridge.'], solution: ['Lower potential: ' + A.name + ' (' + E0(c.an) + '). It is the anode, on the ' + la + '. ' + C.name.charAt(0).toUpperCase() + C.name.slice(1) + ' is the cathode, on the ' + lc + '.', ex] });
    },
    salt: function(r){ // which salt may touch both solutions? solids as in the solubility rules of the course
      var BAD = { Ag: [['KCl', 'AgCl'], ['NaBr', 'AgBr'], ['KI', 'AgI'], ['Na_2CO_3', 'Ag_2CO_3'], ['K_3PO_4', 'Ag_3PO_4']], Pb: [['KCl', 'PbCl_2'], ['Na_2SO_4', 'PbSO_4'], ['KI', 'PbI_2'], ['K_2CO_3', 'PbCO_3'], ['Na_3PO_4', 'Pb_3(PO_4)_2']], x: [['Na_2CO_3', 0], ['K_3PO_4', 0], ['NaOH', 0]] };
      var c, s, i = 0; do { c = pair(r, 0.15); i++; s = c.l === 'Ag' || c.r === 'Ag' ? 'Ag' : c.l === 'Pb' || c.r === 'Pb' ? 'Pb' : 'x'; } while(i < 300 && s === 'x' && r() < 0.7); if((c.l === 'Ag' && c.r === 'Pb') || (c.l === 'Pb' && c.r === 'Ag')) s = r.pick(['Ag', 'Pb']);
      var w = c.l === s ? c.l : c.r === s ? c.r : c.l === 'Al' ? c.r : c.l, bad = M.shuffle(r, BAD[s]).slice(0, 3).map(function(q){ var sd = q[1] || (q[0] === 'NaOH' ? w + (met(w).n === 3 ? '(OH)_3' : '(OH)_2') : q[0] === 'Na_2CO_3' ? w + 'CO_3' : w + '_3(PO_4)_2'); if(w === 'Al' && !q[1]) sd = q[0] === 'NaOH' ? 'Al(OH)_3' : 'AlPO_4'; return { key: q[0], t: H(q[0]), solid: H(sd) }; }), good = r.pick(s === 'x' ? ['KNO_3', 'NaNO_3', 'NH_4NO_3', 'KCl', 'NaCl'] : s === 'Pb' ? ['KNO_3', 'NaNO_3', 'NH_4NO_3'] : ['KNO_3', 'NaNO_3', 'NH_4NO_3']);
      return base('salt', 'galvanic-cells', { l: c.l, r: c.r, w: w, options: [{ key: good, t: H(good) }].concat(bad), answer: good, practice: '2', level: 'apply', diff: 2, text: sides(c) + ' Which salt is right for the <b>salt bridge</b>?', todo: 'It touches both solutions. Nothing may turn solid.',
        hints: ['Which of these ions makes a solid with ' + ionH(w) + '?', 'Nitrates never make a solid. Neither do Na<sup>+</sup>, K<sup>+</sup> and NH<sub>4</sub><sup>+</sup>.'], solution: ['A bridge must only carry ions. A solid would block it and take ' + ionH(w) + ' away.', 'With ' + ionH(w) + ', ' + bad.map(function(b){ return b.t + ' gives solid ' + b.solid; }).join(', ') + '.', H(good) + ' stays dissolved on both sides.'] });
    },
    line: function(r){
      var c = pair(r, 0.2), ask = r.pick(['two', 'eq', 'back', 'rxn', 'seen', 'seen', 'conc', 'conc']), back = ask === 'back', A = c.an, C = c.ca, O, text, todo, sol, hints = ['The anode, where electrons leave, comes first.', 'A single line is a border between solid and solution. The double line is the salt bridge.'];
      if(ask === 'rxn'){ // the line is given, which reaction runs?
        var e = [num1(c.a) + A, num1(c.c) + ionH(C), num1(c.a) + ionH(A), num1(c.c) + C]; text = 'A cell is written ' + note(A, C) + '. Which reaction runs in it?'; todo = 'The metal on the left gives the electrons.';
        O = [['ok', e[0] + ' + ' + e[1] + ' → ' + e[2] + ' + ' + e[3]], ['rev', e[2] + ' + ' + e[3] + ' → ' + e[0] + ' + ' + e[1]], ['in', e[0] + ' + ' + e[3] + ' → ' + e[2] + ' + ' + e[1]], ['mix', e[2] + ' + ' + e[1] + ' → ' + e[0] + ' + ' + e[3]]];
        sol = ['Left half: ' + halves(c)[0] + '. Right half: ' + halves(c)[1] + '.', 'Match the electrons (' + c.q + ' on each side) and add: ' + O[0][1] + '.'];
      }
      else if(ask === 'seen'){ // only what can be seen is given
        var w1 = r() < 0.5, li = met(A).name, he = met(C).name; text = 'On the left, ' + met(c.l).name + ' stands in ' + ionH(c.l) + '. On the right, ' + met(c.r).name + ' stands in ' + ionH(c.r) + '. While the cell runs, ' + (w1 ? 'the ' + li + ' strip gets <b>lighter</b>' : 'the ' + he + ' strip gets <b>heavier</b>') + '. Which line describes it?'; todo = 'The line has its own order. It does not follow left and right on the bench.';
        O = LINES(A, C, '', ''); sol = [w1 ? cap(li) + ' loses atoms, so it is the anode and comes first.' : cap(he) + ' gains atoms, so it is the cathode and comes last.', 'Solid, its ion, bridge, the other ion, solid: ' + O[0][1] + '.'];
      }
      else if(ask === 'conc'){ // the same line with concentrations. The gap is at least 0.25 V and they differ by at most ten times, so the direction holds
        c = pair(r, 0.25); A = c.an; C = c.ca; var q = M.shuffle(r, [0.10, 0.20, 0.25, 0.50, 1.0]), mA = q[0].toPrecision(2) + ' M', mC = q[1].toPrecision(2) + ' M', lA = c.l === A;
        text = 'On the left, ' + met(c.l).name + ' in ' + (lA ? mA : mC) + ' ' + ionH(c.l) + '. On the right, ' + met(c.r).name + ' in ' + (lA ? mC : mA) + ' ' + ionH(c.r) + '. Which line describes the cell?'; todo = table(c) + ' The concentrations are too close to turn it round.';
        O = LINES(A, C, mA, mC); O[3] = ['swap', note(A, C, mC, mA)]; sol = [cap(met(A).name) + ' has the lower potential, so it is the anode and comes first.', 'Each concentration stays with its own ion: ' + O[0][1] + '.'];
      }
      else if(!back){ text = (ask === 'eq' ? 'A cell runs on ' + num1(c.a) + A + ' + ' + num1(c.c) + ionH(C) + ' → ' + num1(c.a) + ionH(A) + ' + ' + num1(c.c) + C + '.' : sides(c)) + ' Which line describes it?'; todo = ask === 'eq' ? 'Which metal gives electrons away?' : table(c); O = LINES(A, C, '', ''); sol = [cap(met(A).name) + (ask === 'eq' ? ' turns into ' + ionH(A) + ', so it gives electrons: it is the anode and comes first.' : ' has the lower potential, so it is the anode and comes first.'), 'Solid, its ion, bridge, the other ion, solid: ' + note(A, C) + '.']; }
      else { var a = met(A), b = met(C); text = 'A cell is written ' + note(A, C) + '. What does the line tell you?'; todo = 'Read it from left to right, as the electrons go.';
        O = [['ok', a.name.charAt(0).toUpperCase() + a.name.slice(1) + ' is oxidized, and ' + b.name + ' grows'], ['rev', b.name.charAt(0).toUpperCase() + b.name.slice(1) + ' is oxidized, and ' + a.name + ' grows'], ['in', ionH(A) + ' takes electrons from ' + b.name], ['mix', ionH(A) + ' flows through the bridge and lands on the ' + b.name]]; sol = ['The left half is the anode: ' + halves(c)[0] + '. That is oxidation.', 'The right half is the cathode: ' + halves(c)[1] + '. The ' + b.name + ' strip grows.']; }
      return base('line', 'galvanic-cells', { ask: ask, back: back, l: back || ask === 'rxn' ? A : c.l, r: back || ask === 'rxn' ? C : c.r, options: O.map(function(o){ return { key: o[0], t: o[1] }; }), answer: 'ok', practice: '3', level: 'recall', diff: 2, text: text, todo: todo, hints: hints, solution: sol });
    },
    volt: function(r){
      var c = pair(r, 0.1), ask = r.pick(['cell', 'cell', 'un', 'un']), A = met(c.an), C = met(c.ca), ans, mis, sol, hints, text, todo, x = null, known, up;
      if(ask === 'cell'){ ans = c.V; text = sides(c) + ' What voltage does it give under standard conditions?'; todo = table(c);
        mis = [{ value: Math.abs(A.E + C.E), why: 'You added the two values. The voltage is the gap between them: higher minus lower.' }, { value: -ans, why: 'Higher minus lower. A cell that runs has a positive voltage.' }];
        if(A.n !== C.n) mis.push({ value: Math.abs(C.E * c.c - A.E * c.a), why: 'Do not multiply a potential. More electrons means more charge, not more volts.' });
        hints = ['Find both on the ladder. The higher one is the cathode.', 'Take the cathode and subtract the anode. Mind the two minus signs.']; sol = ['Higher: ' + C.name + ', the cathode. Lower: ' + A.name + ', the anode.', E0(c.ca) + ' − (' + E0(c.an) + ') = ' + V(ans) + '.']; }
      else { up = r() < 0.5; known = r.pick(METALS); var g, i = 0; do { g = r.int(15, 240) / 100; x = M.round(known.E + (up ? g : -g), 2); i++; } while(i < 200 && (x < -2.45 || x > 1.3 || Math.abs(x) < 0.03)); if(x < -2.45 || x > 1.3){ up = known.E < 0; g = 0.5; x = M.round(known.E + (up ? g : -g), 2); } ans = x;
        text = 'An unknown metal X makes a cell with ' + known.name + ' (' + E0(known.k) + '). The meter shows <b>' + V(g) + '</b>, and the X strip gets <b>' + (up ? 'heavier' : 'lighter') + '</b>. What is the potential of X?'; todo = 'First decide whether X is higher or lower than ' + known.name + '.';
        mis = [{ value: M.round(known.E + (up ? -g : g), 2), why: 'Other side. ' + (up ? 'A strip that grows is the cathode, so X is higher.' : 'A strip that dissolves is the anode, so X is lower.') }, { value: -x, why: 'Check the sign.' }, { value: g, why: 'That is the gap, not the place of X on the ladder.' }];
        hints = [up ? 'The X strip grows, so X is the cathode: higher.' : 'The X strip dissolves, so X is the anode: lower.', 'Start at ' + E0(known.k) + ' and go ' + (up ? 'up' : 'down') + ' by ' + V(g) + '.']; sol = [up ? 'The strip that grows is the cathode, so X stands higher than ' + known.name + '.' : 'The strip that dissolves is the anode, so X stands lower than ' + known.name + '.', E0(known.k) + (up ? ' + ' : ' − ') + V(g) + ' = ' + (x > 0 ? '+' : '') + M.minus(M.fixed(x, 2)) + ' V.']; }
      mis = mis.filter(function(m){ return Math.abs(m.value - ans) > 0.02; });
      return base('volt', 'standard-potentials', { ask: ask, l: ask === 'cell' ? c.l : 'X', r: ask === 'cell' ? c.r : known.k, x: x, up: up, gap: ask === 'cell' ? c.V : g, cell: M.cell(ans, 0, mis, 0.006), label: ask === 'cell' ? '<i>E</i>°<sub>cell</sub>' : '<i>E</i>° of X', unit: 'V', answerText: (ans > 0 && ask !== 'cell' ? '+' : '') + M.minus(M.fixed(ans, 2)) + ' V', practice: '4', level: 'apply', diff: 2, text: text, todo: todo, hints: hints, solution: sol });
    },
    build: function(r){ // set the two metals on the ladder
      var a, b, i = 0; do { a = r.pick(RUNGS); b = r.pick(RUNGS); i++; } while(i < 200 && a === b); var c = cell(a, b), A = met(c.an), C = met(c.ca), ask = r.pick(['give', 'grow', 'give', 'grow', 'max', 'min', 'volt', 'dir', 'rxn', 'rxn']), text, hints, sol, dir = r.pick([-1, 1]), sided = /give|grow/.test(ask) && r() < 0.7, on = dir < 0 ? 'left' : 'right';
      if(ask === 'give'){ text = 'Build a cell in which <b>' + A.name + ' dissolves</b>' + (sided ? ' on the <b>' + on + '</b>' : '') + ' and the lamp gets <b>' + V(c.V) + '</b>.'; hints = [A.name + ' has to be the lower one.', 'Go up ' + V(c.V) + ' from ' + E0(c.an) + '.']; }
      else if(ask === 'grow'){ text = 'Build a cell in which <b>' + C.name + ' grows</b>' + (sided ? ' on the <b>' + (dir < 0 ? 'right' : 'left') + '</b>' : '') + ' and the lamp gets <b>' + V(c.V) + '</b>.'; hints = [C.name + ' has to be the higher one.', 'Go down ' + V(c.V) + ' from ' + E0(c.ca) + '.']; }
      else if(ask === 'dir'){ text = 'Build a cell that gives <b>' + V(c.V) + '</b>, with the electrons going <b>from ' + (dir < 0 ? 'left to right' : 'right to left') + '</b> through the wire.'; hints = ['Look for two rungs that are ' + V(c.V) + ' apart.', 'Electrons leave the lower metal. Put it on the ' + (dir < 0 ? 'left' : 'right') + '.']; }
      else if(ask === 'rxn'){ text = 'Build the cell that runs on <b>' + num1(c.a) + c.an + ' + ' + num1(c.c) + ionH(c.ca) + ' → ' + num1(c.a) + ionH(c.an) + ' + ' + num1(c.c) + c.ca + '</b>, with the <b>anode on the ' + on + '</b>.'; hints = ['Which metal turns into ions? That one gives the electrons.', A.name + ' is oxidized, so it is the anode.']; }
      else if(ask === 'min'){ var kn = r.int(0, 4), low = r() < 0.5; c = cell(RUNGS[kn], RUNGS[kn + 1]); A = met(c.an); C = met(c.ca); text = 'Use <b>' + (low ? A : C).name + '</b> as the <b>' + (low ? 'anode' : 'cathode') + '</b>. Build the cell with the <b>lowest voltage</b> that still runs.'; hints = ['Voltage is the gap on the ladder.', low ? 'The anode is the lower one. Which rung is next above it?' : 'The cathode is the higher one. Which rung is next below it?']; }
      else if(ask === 'max'){ var K = r.pick(['Zn', 'Fe', 'Sn', 'Cu']), an = r() < 0.5; c = an ? cell(K, 'Ag') : cell('Mg', K); A = met(c.an); C = met(c.ca); text = 'Use <b>' + met(K).name + '</b> as the <b>' + (an ? 'anode' : 'cathode') + '</b>. Build the cell with the <b>highest voltage</b>.'; hints = ['Voltage is the gap on the ladder.', an ? 'The anode is the lower one. Which rung is farthest above it?' : 'The cathode is the higher one. Which rung is farthest below it?']; }
      else { text = 'Build a cell from <b>' + met(a).name + ' and ' + met(b).name + '</b>, with the <b>cathode on the ' + (dir < 0 ? 'left' : 'right') + '</b>.'; hints = ['The higher potential is the cathode.', C.name.charAt(0).toUpperCase() + C.name.slice(1) + ' stands higher.']; }
      hints = hints.map(function(h){ return h.charAt(0).toUpperCase() + h.slice(1); }); sol = [C.name.charAt(0).toUpperCase() + C.name.slice(1) + ' (' + E0(c.ca) + ') is higher, so it is the cathode and grows. ' + A.name.charAt(0).toUpperCase() + A.name.slice(1) + ' (' + E0(c.an) + ') dissolves.', 'The gap: ' + E0(c.ca) + ' − (' + E0(c.an) + ') = ' + V(c.V) + '.'];
      if(ask === 'dir') sol.push('Electrons leave ' + A.name + ', so it stands on the ' + (dir < 0 ? 'left' : 'right') + '.'); if(ask === 'volt') sol[1] = 'So ' + C.name + ' goes on the ' + (dir < 0 ? 'left' : 'right') + '. The voltage is ' + V(c.V) + '.';
      if(sided || ask === 'rxn') sol.push('The anode, ' + A.name + ', stands on the ' + on + '.');
      var way = ask === 'dir' || ask === 'rxn' || sided ? (dir < 0 ? [c.an, c.ca] : [c.ca, c.an]) : ask === 'volt' ? (dir < 0 ? [c.ca, c.an] : [c.an, c.ca]) : [c.an, c.ca];
      return base('build', 'standard-potentials', { set: true, ask: ask, sided: sided, low: !!low, an: c.an, ca: c.ca, V: c.V, dir: dir, way: way, l: null, r: null, answerText: way.map(function(k){ return met(k).name; }).join(' on the left, ') + ' on the right, ' + V(c.V), practice: '3', level: 'apply', diff: 3, text: text, todo: 'Drag the two marks on the ladder, then press Check.', hints: hints, solution: sol });
    },
    mass: function(r){
      var c = pair(r, 0.2), A = met(c.an), C = met(c.ca), ask = r.pick(['gain', 'loss', 'mole']), n = r.pick([0.004, 0.005, 0.006, 0.0075, 0.008, 0.01, 0.012, 0.015, 0.02, 0.024, 0.025, 0.03, 0.036, 0.04, 0.05]), F = ask === 'loss' ? C : A, H1 = ask === 'loss' ? A : C, m, e, ans, mis, text;
      if(ask === 'mole'){ F = C; H1 = A; m = null; e = n * 6; ans = e / H1.n * H1.M; text = 'In a cell ' + note(c.an, c.ca) + ', <b>' + mol(e) + ' mol</b> of electrons pass through the lamp. How much lighter is the ' + H1.name + ' strip?'; }
      else { m = Number((n * F.M).toPrecision(3)); e = m / F.M * F.n; ans = e / H1.n * H1.M; text = 'In a cell ' + note(c.an, c.ca) + ', the ' + F.name + ' strip gets <b>' + p3(m) + ' g</b> ' + (ask === 'gain' ? 'lighter' : 'heavier') + '. How much ' + (ask === 'gain' ? 'heavier' : 'lighter') + ' does the ' + H1.name + ' strip get?'; }
      var mm = function(z){ return M.fixed(z.M, z.M > 200 ? 1 : 2); };
      mis = ask === 'mole' ? [{ value: e * H1.M, why: 'Each ' + H1.name + ' atom gives ' + H1.n + ' electrons. Divide by that first.' }, { value: e * H1.n * H1.M, why: 'Divide by the electrons per atom, do not multiply.' }] : [{ value: m, why: 'The atoms do not weigh the same. Go through moles.' }, { value: m / F.M * H1.M, why: 'That is one atom for one atom. Match the electrons: ' + F.n + ' for each ' + F.k + ', ' + H1.n + ' for each ' + H1.k + '.' }, { value: m / F.M * H1.n / F.n * H1.M, why: 'The electron ratio is upside down.' }];
      mis = mis.filter(function(q){ return Math.abs(q.value / ans - 1) > 0.03; });
      return base('mass', 'galvanic-cells', { ask: ask, l: c.an, r: c.ca, e: e, given: m, from: F.k, to: H1.k, cell: M.cell(ans, 0.01, mis, 0), label: 'Change in mass', unit: 'g', answerText: p3(ans) + ' g', practice: '4', level: 'apply', diff: 3, text: text, todo: 'Molar masses: ' + (ask === 'mole' ? '' : F.k + ' ' + mm(F) + ', ') + H1.k + ' ' + mm(H1) + ' g/mol.',
        hints: ['Every electron that leaves the anode arrives at the cathode.', ask === 'mole' ? 'One ' + H1.name + ' atom gives ' + H1.n + ' electrons.' : 'The electrons: ' + p3(m) + ' ÷ ' + mm(F) + ' × ' + F.n + ' = ' + mol(e) + ' mol.'], solution: (ask === 'mole' ? [] : [F.name.charAt(0).toUpperCase() + F.name.slice(1) + ': ' + p3(m) + ' g ÷ ' + mm(F) + ' g/mol = ' + mol(m / F.M) + ' mol, so × ' + F.n + ' = ' + mol(e) + ' mol of electrons.']).concat([mol(e) + ' mol of electrons ÷ ' + H1.n + ' = ' + mol(e / H1.n) + ' mol of ' + H1.name + '.', '× ' + mm(H1) + ' g/mol = ' + p3(ans) + ' g.']) });
    },
    stop: function(r){ // a limiting reactant problem with electrons in the middle
      var c, A, C, nA, vol, conc, eA, eC, i = 0, key, m, same = r() < 0.2; do { c = pair(r, 0.2); A = met(c.an); C = met(c.ca); vol = r.pick([50, 100, 150, 200, 250]); conc = r.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 1]); eC = vol / 1000 * conc * C.n; nA = same ? eC / A.n : r.pick([0.005, 0.01, 0.015, 0.02, 0.025, 0.04, 0.05, 0.08, 0.1]); m = Number((nA * A.M).toPrecision(3)); eA = nA * A.n; i++; } while(i < 500 && (m < 0.2 || m > 30 || (!same && (Math.abs(eA / eC - 1) < 0.24 || eA / eC > 6 || eC / eA > 6))));
      key = same ? 'both' : eA < eC ? 'strip' : 'ion';
      return base('stop', 'galvanic-cells', { l: c.an, r: c.ca, eA: eA, eC: eC, m: m, vol: vol, conc: conc, options: [{ key: 'strip', t: 'The ' + A.name + ' strip' }, { key: 'ion', t: 'The ' + ionH(c.ca) + ' ions' }, { key: 'both', t: 'Both at the same moment' }, { key: 'other', t: 'The ' + C.name + ' strip' }], answer: key, practice: '4', level: 'analyze', diff: 3,
        text: 'A cell has a <b>' + p3(m) + ' g</b> ' + A.name + ' strip (' + M.fixed(A.M, A.M > 200 ? 1 : 2) + ' g/mol) as the anode and <b>' + vol + ' mL of ' + p3(conc) + ' M ' + ionH(c.ca) + '</b> at the cathode. What runs out first?', todo: 'Count how many electrons each side can handle.',
        hints: ['Moles first. Then × the electrons per atom.', A.k + ' gives ' + A.n + ' each, ' + ionH(c.ca) + ' takes ' + C.n + ' each.'], solution: [A.name.charAt(0).toUpperCase() + A.name.slice(1) + ': ' + p3(m) + ' ÷ ' + M.fixed(A.M, A.M > 200 ? 1 : 2) + ' = ' + mol(nA) + ' mol. It can give ' + mol(eA) + ' mol of electrons.', ionH(c.ca) + ': ' + p3(vol / 1000) + ' L × ' + p3(conc) + ' M = ' + mol(eC / C.n) + ' mol. It can take ' + mol(eC) + ' mol of electrons.', key === 'both' ? 'The two match, so both run out together.' : (key === 'strip' ? 'The strip can give fewer electrons, so it is gone first.' : 'The ions can take fewer electrons, so they are gone first.')] });
    }
  };
  function H(t){ return t.replace(/_(\d+)/g, '<sub>$1</sub>'); }
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options) p.options = M.shuffle(r, p.options); return p; }

  function num(s){ s = String(s == null ? '' : s).trim().replace(/−/g, '-').replace(/^[-+]\s+/, function(q){ return q.trim(); }); if(/^\D*\d+,\d{1,3}(\D|$)/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim().toLowerCase() } : null; }
  var WHY = {
    path: { rev: 'That is the wrong way round. Which metal has the lower potential?', sol: 'Electrons cannot swim. They stay in the metal of the strips and the wire.', loop: 'Electrons do not come back through the bridge. They end up in the new metal atoms.', both: 'Then the two sides would not stay neutral. Look at what each strip does.', no: 'Look at what forms on one side and disappears on the other.' },
    line: { rev: 'The anode comes first. It is the metal with the lower potential.', 'in': 'The strips stand at the ends, because the wire is clipped to them.', mix: 'Each metal stands in a solution of its own ions.', swap: 'The order is right, but each concentration belongs to its own ion.' }
  };
  function check(p, a){
    if(p.type === 'build'){
      if(!a || !a[0] || !a[1]) return { blank: true, why: ['Drag the two marks on the ladder first.'] }; var c = cell(a[0], a[1]), need = p.ask, an = met(p.an).name, ca = met(p.ca).name; if(!c.an) return { ok: false, why: ['Both strips are the same metal. No gap, no voltage.'] };
      if(need === 'give' || need === 'max' && p.ca === 'Ag' || need === 'min' && p.low){ if(c.an !== p.an) return { ok: false, why: [c.ca === p.an ? cap(an) + ' is the higher one there, so it would grow.' : 'There is no ' + an + ' in that cell.'] }; } else if(need === 'grow' || need === 'max' || need === 'min'){ if(c.ca !== p.ca) return { ok: false, why: [c.an === p.ca ? cap(ca) + ' is the lower one there, so it would dissolve.' : 'There is no ' + ca + ' in that cell.'] }; }
      if(need === 'rxn'){ if(c.an !== p.an || c.ca !== p.ca) return { ok: false, why: ['The reaction needs ' + an + ' that dissolves and ' + ca + ' that grows.'] }; return c.side === p.dir ? { ok: true, why: [] } : { ok: false, why: ['Right metals. Now put the anode, ' + an + ', on the other side.'] }; }
      if(need === 'volt'){ if(!(c.an === p.an && c.ca === p.ca)) return { ok: false, why: ['Use ' + an + ' and ' + ca + '.'] }; if((c.ca === c.l ? -1 : 1) !== p.dir) return { ok: false, why: ['The cathode is on the other side there. The higher one is the cathode.'] }; return { ok: true, why: [] }; }
      if(Math.abs(c.V - p.V) > 0.006) return { ok: false, why: ['That cell gives ' + V(c.V) + '. ' + (need === 'max' ? 'Another partner gives more.' : need === 'min' ? 'Another partner gives less.' : c.V > p.V ? 'The gap is too big.' : 'The gap is too small.')] }; if(need === 'dir' && c.side !== p.dir) return { ok: false, why: ['Right gap, but the electrons run the other way. They leave the lower metal.'] }; if(p.sided && c.side !== p.dir) return { ok: false, why: ['Right metals. Now swap the two sides.'] }; return { ok: true, why: [] };
    }
    if(p.cell){ var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(p.unit === 'V' && /^mv/.test(v.rest)) v.v /= 1000; if(p.unit === 'g' && /^mg/.test(v.rest)) v.v /= 1000; if(p.unit === 'g') v.v = Math.abs(v.v); var d = M.diagnose(p.cell, v.v), own = p.cell.mistakes.some(function(m){ return m.why === d.why; }); return { ok: !!d.ok, why: d.ok ? [] : [own ? d.why : p.type === 'volt' ? 'Not yet. Mark both on the ladder and measure the gap.' : 'Not yet. Grams to moles, moles to electrons, and back.'] }; }
    if(a == null) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'salt'){ var o = p.options.filter(function(q){ return q.key === a; })[0]; return { ok: false, why: [o.t + ' would turn into solid ' + o.solid + ' with ' + ionH(p.w) + '.'] }; }
    if(p.type === 'stop') return { ok: false, why: [a === 'other' ? 'That strip grows. It cannot run out.' : a === 'both' ? 'Only if both can handle the same number of electrons. Do they?' : a === 'strip' ? 'Compare electrons, not grams. Which side can handle fewer?' : 'Compare electrons, not moles of metal. Which side can handle fewer?'] };
    if(p.type === 'line' && p.ask === 'rxn') return { ok: false, why: [a === 'rev' ? 'That runs backwards. The left end of the line is the anode, and its metal turns into ions.' : a === 'in' ? 'Two metals cannot both give electrons or both take them. One gives, one takes.' : 'The metal on the left is solid at the start and becomes ions.'] };
    if(p.type === 'line' && p.back) return { ok: false, why: [a === 'rev' ? 'The left end of the line is the anode. That is where oxidation happens.' : a === 'in' ? 'It is the other way: the metal on the left gives electrons away.' : 'Metal ions do not travel through the bridge to the other strip. Its own salt does that job.'] };
    if(p.type === 'path' && p.ask === 'charge') return { ok: false, why: [a === 'sol' || a === 'rev' ? 'Electrons never use the bridge, and it does not make any.' : 'They never touched, with the bridge in place either.'] };
    if(p.type === 'path' && p.ask === 'cross' && a === 'no') return { ok: false, why: ['Without it the lamp goes off, so something has to move in it.'] };
    if(p.type === 'path' && p.ask === 'gain' && a === 'both') return { ok: false, why: ['One strip loses atoms. Where do the ions of the other side go?'] };
    if(p.type === 'path' && p.ask === 'conc' && a === 'both') return { ok: false, why: ['One side makes ions. What does the other side do with its ions?'] };
    return { ok: false, why: [WHY[p.type][a]] };
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  M.register('galvanicCellLab', { METALS: METALS, RUNGS: RUNGS, TYPES: TYPES, met: met, cell: cell, ionT: ionT, ionH: ionH, ionU: ionU, V: V, E0: E0, chain: chain, chainPair: chainPair, num: num, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
