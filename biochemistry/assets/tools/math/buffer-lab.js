/* Buffer Lab model: BchMath.bufferLab (docs/tools-v2-buffer-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM:
   the page, the validator (scripts/lib/biochemistry-tool-checks/buffer-lab.mjs) and the test run this code.
   Every pH is the exact charge balance with all pKa values, free H+ and free OH-; never Henderson-Hasselbalch alone, so it
   still holds when a form has run out. 25 °C, Kw = 1e-14, pKa values from the Chapter 1 and 2 notes.

   A state st is one of
     { kind: 'buf', b, T, S0, v }   buffer b, T mmol of it at 100 mM, made up with S0 mmol of its H+ already off;
                                    v mmol of strong base added (negative: strong acid)
     { kind: 'tit', b, T, v, ml?, max }  T mmol at 0.50 M with every H+ on; v = 5.0 M NaOH in mol per mol of b; ml: mL of
                                    NaOH in one v (an unknown whose axis is in mL); max: end of the axis
     lost(pk, pH)         H+ lost per molecule, on average;  shares(pk, pH) the share of each form (0, 1, 2 ... lost)
     pHof(st, v)          the pH;  curve(st, v0, v1) -> [[v, pH]]
     counts(st, v, N)     what is drawn: { n: [molecules with 0, 1 ... lost], h, oh } out of N molecules (DRAWN; half on a phone)
     chain(st), readNum(text), generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;
  var DRAWN = 40, L10 = Math.LN10;
  /* forms: [plain text, html, charge]; main: the pKa a buffer is chosen by */
  var MOL = {
    acetate: { name: 'Acetate', acid: 'acetic acid', pk: [4.76], forms: [['CH₃COOH', 0], ['CH₃COO⁻', -1]] },
    mes: { name: 'MES', pk: [6.10], forms: [['MES with H⁺', 0], ['MES⁻', -1]] },
    phosphate: { name: 'Phosphate', acid: 'phosphoric acid', pk: [2.15, 6.86, 12.4], main: 1, forms: [['H₃PO₄', 0], ['H₂PO₄⁻', -1], ['HPO₄²⁻', -2], ['PO₄³⁻', -3]] },
    hepes: { name: 'HEPES', pk: [7.50], forms: [['HEPES with H⁺', 0], ['HEPES⁻', -1]] },
    tris: { name: 'Tris', pk: [8.07], forms: [['Tris with H⁺', 1], ['Tris', 0]] },
    glycine: { name: 'Glycine', acid: 'glycine', pk: [2.2, 9.5], forms: [['Gly⁺', 1], ['Gly', 0], ['Gly⁻', -1]] },
    x1: { name: 'Unknown acid', pk: [4], forms: [['all H⁺ on', 0], ['1 H⁺ off', -1]] },
    x2: { name: 'Unknown acid', pk: [3, 8], forms: [['all H⁺ on', 0], ['1 H⁺ off', -1], ['2 H⁺ off', -2]] }
  }, BUFS = ['acetate', 'mes', 'phosphate', 'hepes', 'tris'], TITS = ['acetate', 'glycine', 'phosphate'];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function p10(x){ return Math.exp(x * L10); }
  function log(x){ return Math.log(x) / L10; }
  function shares(pk, pH){ var a = [1], s = 1, i; for(i = 0; i < pk.length; i++){ a.push(a[i] * p10(pH - pk[i])); s += a[i + 1]; } return a.map(function(x){ return x / s; }); }
  function lost(pk, pH){ return shares(pk, pH).reduce(function(t, x, i){ return t + x * i; }, 0); }
  function pks(st){ return st.pk || MOL[st.b].pk; }
  function main(b){ var m = MOL[b]; return m.pk[m.main || 0]; }
  function excess(pH){ return 1000 * (p10(pH - 14) - p10(-pH)); } // free OH- minus free H+, mM
  function litres(st, v){ return st.kind === 'buf' ? st.T / 100 : st.T / 500 * (1 + 0.1 * v); }
  // how much was added when the pH is this: explicit, so the curve needs no solving
  function vOf(st, pH){ var l = lost(pks(st), pH), D = excess(pH); if(st.kind === 'buf') return st.T * l + D * st.T / 100 - st.S0; return (l + D / 500) / (1 - 0.1 * D / 500); }
  function pHof(st, v){ if(v == null) v = st.v; var a = -0.5, b = 14.4, i, m; for(i = 0; i < 46; i++){ m = (a + b) / 2; if(vOf(st, m) < v) a = m; else b = m; } return (a + b) / 2; }
  function curve(st, v0, v1){
    var a = pHof(st, v0), b = pHof(st, v1), out = [[v0, a]], n = 260, i, v; for(i = 1; i < n; i++){ v = vOf(st, a + (b - a) * i / n); out.push([v, a + (b - a) * i / n]); } out.push([v1, b]); return out;
  }
  function buffer(b, set, T){ T = T || 10; return { kind: 'buf', b: b, T: T, S0: T * lost(MOL[b].pk, set) + excess(set) * T / 100, v: 0 }; }
  function mixture(b, base, acid){ return { kind: 'buf', b: b, T: base + acid, S0: base + (MOL[b].main || 0) * (base + acid), v: 0 }; }
  function titration(b){ return { kind: 'tit', b: b, T: 50, v: 0, max: b === 'acetate' ? 1.5 : 2.5 }; }
  function dealt(sh, N){ // largest remainders, so the drawn molecules always add up
    var q = sh.map(function(x){ return x * N; }), n = q.map(Math.floor), left = N - n.reduce(function(a, b){ return a + b; }, 0), o = q.map(function(x, i){ return [x - n[i], i]; }).sort(function(a, b){ return b[0] - a[0]; }); for(var i = 0; i < left; i++) n[o[i][1]]++; return n;
  }
  function counts(st, v, N){ N = N || DRAWN; var pH = pHof(st, v == null ? st.v : v), u = st.T / N, V = litres(st, v == null ? st.v : v); return { n: dealt(shares(pks(st), pH), N), h: Math.round(p10(-pH) * 1000 * V / u), oh: Math.round(p10(pH - 14) * 1000 * V / u), pH: pH }; }
  /* the acid form and the base form of the pair a buffer works with, in mmol */
  function pair(st, v){ var i = MOL[st.b].main || 0, s = shares(MOL[st.b].pk, pHof(st, v == null ? st.v : v)); return { acid: s[i] * st.T, base: s[i + 1] * st.T }; }

  /* ---- words */
  function ph(x, d){ return M.minus(M.fixed(x, d == null ? 2 : d)); }
  function low(b){ return /acetate|phosphate|glycine/.test(b) ? b : MOL[b].name; } // inside a sentence
  function an(b){ return (/^[aeiou]|^MES/.test(low(b)) ? 'an ' : 'a ') + low(b); }
  function amt(x){ return x > 0 && x < 0.05 ? 'under 0.1' : String(+M.fixed(x, 1)); }
  var ORDN = ['first', 'second', 'third'];
  function chain(st){ return st.kind === 'buf' ? chainBuf(st) : chainTit(st); }
  function chainBuf(st){
    var pK = main(st.b), p0 = pHof(st, 0), p = pHof(st), n = Math.abs(st.v), a = pair(st, 0), b = pair(st), d = pK - p0, N = MOL[st.b].name;
    if(!n){
      if(Math.abs(d) <= 1) return [{ t: 'pKa ' + ph(pK) + ', pH ' + ph(p0, 1), role: 'ph' }, { t: amt(a.acid) + ' mmol acid form', role: 'a' }, { t: amt(a.base) + ' mmol base form', role: 'b', join: '+' }, { t: 'both are ready', role: 'ok' }];
      return [{ t: 'pKa ' + ph(pK) + ' is ' + ph(Math.abs(d), 1) + ' from pH ' + ph(p0, 1), role: 'ph' }, { t: 'hardly any ' + (d < 0 ? 'acid' : 'base') + ' form', role: d < 0 ? 'a' : 'b' }, { t: 'added ' + (d < 0 ? 'base' : 'acid') + ' has almost nothing to react with', role: 'no' }];
    }
    var acid = st.v < 0, have = acid ? a.base : a.acid, left = acid ? b.base : b.acid, moved = p - p0, out = [{ t: String(+M.fixed(n, 2)) + ' mmol ' + (acid ? 'acid' : 'base'), role: acid ? 'a' : 'b' }];
    var end = { t: 'pH ' + ph(p0) + ' to ' + ph(p), role: 'ph' }, f = acid ? 'base' : 'acid', fr = acid ? 'b' : 'a';
    if(n > have * 0.985) out.push({ t: (have < 0.05 ? '' : 'only ') + amt(have) + ' mmol ' + f + ' form to react', role: fr }, { t: f + ' form used up', role: 'no' }, end);
    else if(left >= have) out.push({ t: 'base takes H⁺ from ' + MOL[st.b].forms[0][0] + ' first', role: 'a' }, { t: 'pH heads for the pKa, ' + ph(pK), role: 'no' }, end); // phosphate made up near pH 4
    else if(acid ? d < -1 : d > 1) out.push({ t: amt(have) + ' to ' + amt(left) + ' mmol ' + f + ' form', role: fr }, { t: 'pH heads for the pKa, ' + ph(pK), role: 'no' }, end);
    else out.push({ t: amt(have) + ' to ' + amt(left) + ' mmol ' + f + ' form', role: fr }, { t: 'the ratio ' + (Math.abs(moved) < 0.12 ? 'hardly changes' : Math.abs(moved) < 0.3 ? 'changes a little' : 'changes a lot'), role: Math.abs(moved) < 0.3 ? 'ok' : 'no' }, end);
    return out;
  }
  function chainTit(st){
    var m = MOL[st.b], pk = pks(st), n = pk.length, x = st.v, p = pHof(st), end = { t: 'pH ' + ph(p), role: 'ph' }, k = Math.floor(x + 1e-9), f = x - k, one = n === 1, O = one ? '' : ORDN[Math.min(k, n - 1)] + ' ';
    if(x < 0.012) return [{ t: 'no base yet', role: 'b' }, { t: (lost(pk, p) < 0.05 ? 'nearly every' : 'most') + ' H⁺ ' + (lost(pk, p) < 0.05 ? 'is' : 'are') + ' still on', role: 'a' }, end];
    if(f > 0.975){ k++; f = 0; }
    if(f <= 0.025 && k >= 1 && k <= n) return [{ t: one ? 'the H⁺ is off' : ORDN[k - 1] + ' H⁺ is off', role: 'b' }, { t: 'only ' + m.forms[k][0] + ' left', role: 'b' }, { t: 'pH jumps with the next drop', role: 'no' }, end];
    if(k >= n) return [{ t: 'no H⁺ left to take', role: 'b' }, { t: 'OH⁻ stays free', role: 'no' }, end];
    if(pk[k] > 11.5) return [{ t: m.forms[k][0] + ' holds its last H⁺ tightly', role: 'a' }, { t: 'some OH⁻ stays free', role: 'no' }, end];
    if(Math.abs(f - 0.5) < 0.012) return [{ t: 'half of the ' + O + 'H⁺ are off', role: 'b' }, { t: 'as much ' + m.forms[k][0] + ' as ' + m.forms[k + 1][0], role: 'ok' }, { t: Math.abs(p - pk[k]) < 0.005 ? 'pH = pKa ' + ph(p) : 'pH ' + ph(p) + ', about pKa ' + pk[k], role: 'ph' }];
    if(f < 0.09 && k > 0 || f > 0.91) return [{ t: 'OH⁻ takes the ' + O + 'H⁺', role: 'b' }, { t: 'one form is nearly gone', role: 'no' }, { t: 'pH climbs fast: ' + ph(p), role: 'ph' }];
    return [{ t: 'OH⁻ takes the ' + O + 'H⁺', role: 'b' }, { t: m.forms[k][0] + ' and ' + m.forms[k + 1][0] + ' both there', role: 'ok' }, { t: 'pH climbs slowly: ' + ph(p), role: 'ph' }];
  }
  function readNum(raw){
    var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s+/g, ''); if(!s) return null;
    s = s.replace(/^(ph|pka)=?/i, '').replace(/(mmol|%|percent)$/i, '').replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'choose', label: 'Choose a buffer' }, { value: 'share', label: 'Which form, how much?' }, { value: 'after', label: 'Add acid or base' }, { value: 'place', label: 'Read a titration curve' }, { value: 'equiv', label: 'How much base?' }, { value: 'charge', label: 'Average charge' }];
  var H = 'H<sup>+</sup>', PK = 'p<i>K</i><sub>a</sub>';
  function base(type, topic, o){ o.type = type; o.topic = topic; return o; }
  function slips(key, tol, list){ var seen = []; return list.filter(function(m){ if(!isFinite(m.value) || Math.abs(m.value - key) <= 2.2 * tol || seen.some(function(v){ return Math.abs(v - m.value) <= 2 * tol; })) return false; seen.push(m.value); return true; }); }
  function pct(x){ return M.fixed(x, x < 10 ? 1 : 0) + '%'; }
  var GEN = {
    choose: function(r){
      for(;;){
        var set = r.pick([4.5, 4.6, 4.8, 5.0, 5.9, 6.0, 6.1, 6.2, 6.8, 6.9, 7.4, 7.5, 7.6, 8.1, 8.2, 8.3, 8.4]), dir = r() < 0.5 ? -1 : 1, n = 2;
        var list = M.shuffle(r, BUFS.slice()).slice(0, 4), mv = {}, d = list.map(function(b){ mv[b] = Math.abs(pHof(buffer(b, set), dir * n) - set); return [Math.abs(main(b) - set), b]; }).sort(function(a, b){ return a[0] - b[0]; }), best = d[0][1];
        if(d[0][0] > 0.35 || d[1][0] - d[0][0] < 0.3) continue;
        if(list.some(function(b){ return b !== best && mv[b] < mv[best] * 1.15; })) continue; // the picture agrees, by a clear margin
        var where = r.pick(['An enzyme works best', 'A protein is stable', 'A cell extract has to stay']);
        return base('choose', 'buffers', { set: set, push: dir * n, key: best, answer: best, moves: mv, practice: '6', level: 'apply', diff: 1,
          text: where + ' at pH ' + ph(set, 1) + '. The reaction you run ' + (dir < 0 ? 'makes' : 'uses up') + ' ' + H + '. Which buffer holds the pH best?', todo: 'Each is made up to pH ' + ph(set, 1) + ', at the same concentration.',
          options: list.sort(function(a, b){ return main(a) - main(b); }).map(function(b){ return { key: b, t: MOL[b].name + ' <small>' + PK + ' ' + ph(main(b)) + '</small>' }; }),
          hints: ['A buffer needs plenty of both forms. When is that so?', 'Both forms are plentiful within about 1 unit of the ' + PK + ', and equal right at it. Compare each ' + PK + ' with ' + ph(set, 1) + '.'],
          solution: [MOL[best].name + ' has ' + PK + ' ' + ph(main(best)) + ', the closest to ' + ph(set, 1) + '.', 'So at this pH it has plenty of both forms: ' + pct(100 * pair(buffer(best, set), 0).base / 10) + ' base form.', n + ' mmol of ' + (dir < 0 ? 'acid' : 'base') + ' added to 10 mmol of buffer moves it only ' + ph(mv[best]) + ' pH units. ' + d.slice(1).map(function(q){ return MOL[q[1]].name + ' would move ' + ph(mv[q[1]]); }).join(', ') + '.'] });
      }
    },
    share: function(r){
      var b = r.pick(BUFS), pK = main(b), df = r.pick([-1.3, -1, -0.8, -0.6, -0.5, -0.3, 0.3, 0.5, 0.6, 0.8, 1, 1.3]), set = Math.round((pK + df) * 10) / 10, q = set - pK, wantBase = r() < 0.5, ratio = p10(q), fb = 100 * ratio / (1 + ratio), key = wantBase ? fb : 100 - fb, W = wantBase ? 'base' : 'acid';
      return base('share', 'buffers', { b: b, set: set, key: key, tol: 1.2, unit: '%', label: 'Share in the ' + W + ' form', practice: '4', level: 'apply', diff: 2,
        text: an(b).replace('a', 'A') + ' buffer (' + PK + ' ' + ph(pK) + ') is at pH ' + ph(set, set === Math.round(set * 10) / 10 ? 1 : 2) + '. What share of it is in the ' + W + ' form?', todo: 'Type a percent, to the nearest whole number.',
        slips: slips(key, 1.2, [{ value: 100 - key, why: 'That is the share of the other form. Above the ' + PK + ' the base form is the larger one.' }, { value: 100 * ratio, why: 'That is the ratio of base form to acid form. The share is one part out of the whole: ratio / (1 + ratio).' }, { value: 100 / ratio, why: 'That is a ratio of the two forms. A share is one part out of the whole.' }, { value: ratio, why: 'That is the ratio of base form to acid form, not a percent.' }, { value: 50, why: 'It is 50% only when pH equals ' + PK + '.' }]),
        hints: ['The ratio of base form to acid form is 10<sup>pH − ' + PK + '</sup>.', 'The ratio is 10<sup>' + ph(q) + '</sup> = ' + M.fmt(ratio, 3) + '. The base form is that many parts out of ' + M.fmt(1 + ratio, 3) + '.'],
        solution: ['Ratio: 10<sup>' + ph(set, 1) + ' − ' + ph(pK) + '</sup> = 10<sup>' + ph(q) + '</sup> = ' + M.fmt(ratio, 3) + ' base form for each acid form.', 'Base form: ' + M.fmt(ratio, 3) + ' / ' + M.fmt(1 + ratio, 3) + ' = ' + pct(fb) + '. Acid form: ' + pct(100 - fb) + '.', 'Check: the pH is ' + (q > 0 ? 'above' : 'below') + ' the ' + PK + ', so there is more ' + (q > 0 ? 'base' : 'acid') + ' form.'] });
    },
    after: function(r){
      for(;;){
        var b = r.pick(BUFS), T = r.pick([10, 20, 40]), B = Math.round(T * r.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8])), A = T - B, dir = r() < 0.5 ? -1 : 1, n = Math.round(T * r.pick([0.1, 0.2, 0.3])), b1 = B + dir * n, a1 = A - dir * n; if(b1 < 0.1 * T || a1 < 0.1 * T) continue;
        var pK = main(b), key = pK + log(b1 / a1), p0 = pK + log(B / A), W = dir < 0 ? 'HCl' : 'NaOH';
        return base('after', 'buffers', { b: b, B: B, A: A, push: dir * n, key: key, tol: 0.03, label: 'pH after', practice: '4', level: 'apply', diff: 2,
          text: 'A beaker holds ' + B + ' mmol of ' + low(b) + ' in the base form and ' + A + ' mmol in the acid form (' + PK + ' ' + ph(pK) + '). You add ' + n + ' mmol of ' + W + '. What is the pH now?', todo: 'Type the pH, to two decimals.',
          slips: slips(key, 0.03, [{ value: p0, why: 'That is the pH before the ' + W + '. Let it react first, then use what is left.' }, { value: pK + log(a1 / b1), why: 'Your ratio is upside down. Base form goes on top.' }, { value: pK + log((B - dir * n) / (A + dir * n)), why: 'The ' + W + ' went the wrong way. ' + (dir < 0 ? 'Added acid turns base form into acid form.' : 'Added base turns acid form into base form.') }, { value: pK + log(dir < 0 ? b1 / A : B / a1), why: 'You changed only one of the two amounts. What leaves one form arrives in the other.' }, { value: pK + log(dir < 0 ? B / a1 : b1 / A), why: 'You changed only one of the two amounts. What leaves one form arrives in the other.' }, { value: pK + Math.log(b1 / a1), why: 'That uses the natural log. The equation needs the ordinary log (base 10).' }, { value: pK, why: 'pH equals ' + PK + ' only when the two amounts are equal.' }]),
          hints: ['First let the ' + W + ' react completely, in mmol. Then use pH = ' + PK + ' + log(base form / acid form).', 'After it reacts there are ' + b1 + ' mmol of base form and ' + a1 + ' mmol of acid form.'],
          solution: ['The ' + W + ' turns ' + n + ' mmol of ' + (dir < 0 ? 'base form into acid form' : 'acid form into base form') + '.', 'Base form: ' + B + (dir < 0 ? ' − ' : ' + ') + n + ' = ' + b1 + '. Acid form: ' + A + (dir < 0 ? ' + ' : ' − ') + n + ' = ' + a1 + '.', 'pH = ' + ph(pK) + ' + log(' + b1 + ' / ' + a1 + ') = ' + ph(key) + '.', 'It moved from ' + ph(p0) + ', only ' + ph(Math.abs(key - p0)) + ' units.'] });
      }
    },
    place: function(r){
      var two = r() < 0.6, pk = two ? [r.pick([2.6, 2.9, 3.2, 3.5]), r.pick([7.6, 8.0, 8.4, 8.8, 9.2])] : [r.pick([3.9, 4.2, 4.5, 4.8, 5.4, 6.2])], ml = r.pick([8, 10, 12, 14, 16, 20]), max = two ? r.pick([2.3, 2.5, 2.7]) : r.pick([1.35, 1.6, 1.9]);
      var asks = two ? [['h1', 0.5], ['h2', 1.5], ['e1', 1], ['e2', 2]] : [['h1', 0.5], ['e1', 1]], a = r.pick(asks), O = two ? { h1: 'first ', h2: 'second ', e1: 'first ', e2: 'second ' }[a[0]] : '', half = a[0][0] === 'h';
      var worst = a[0] === 'e1' && two && r() < 0.5;
      return base('place', 'titration-curves', { unk: two ? 'x2' : 'x1', pk: pk, ml: ml, max: max, key: a[1], tol: 0.05, ask: a[0], two: two, practice: '5', level: 'analyze', diff: two ? 3 : 2,
        text: 'You titrate an unknown acid that gives up ' + (two ? 'two ' : 'one ') + H + '. ' + (half ? 'Put the point where pH equals the ' + O + PK + '.' : worst ? 'Between the two flat parts, put the point where it buffers worst.' : 'Put the point at the ' + O + 'equivalence point.'), todo: 'Drag along the curve, then press Check.',
        hints: [half ? 'pH equals ' + PK + ' in the middle of a flat part, not on a steep part.' : 'Look for the steepest part of the curve.', (two ? 'The first ' : 'The ') + 'steep rise is centered at ' + M.fixed(ml, 1) + ' mL. ' + (a[0] === 'h1' ? 'Half of the ' + H + ' is off at half that volume.' : a[0] === 'h2' ? 'The second ' + H + ' needs the same volume again. Go halfway through it.' : a[0] === 'e2' ? 'The second ' + H + ' needs the same volume again.' : '')],
        solution: [(two ? 'Each ' + H + ' takes ' : 'The ' + H + ' takes ') + M.fixed(ml, 1) + ' mL of base: that is where the ' + (two ? 'first ' : '') + 'steep rise is.', half ? (a[0] === 'h1' ? 'Halfway there, at ' + M.fixed(ml / 2, 1) + ' mL' : 'Halfway through the second, at ' + M.fixed(ml * 1.5, 1) + ' mL') + ', the two forms are equal, so pH = ' + PK + ' = ' + ph(pk[a[0] === 'h1' ? 0 : 1], 1) + '.' : 'At ' + M.fixed(ml * a[1], 1) + ' mL one form is used up, so there is nothing left to hold the pH' + (worst ? ', and it is as far as it can be from both ' + PK + ' values' : '') + '.'] });
    },
    equiv: function(r){
      var b = r.pick(['glycine', 'phosphate', 'glycine', 'phosphate', 'acetate']), m = MOL[b], T = r.pick([4, 8, 10, 12, 20, 30, 40, 50]), t = r.pick(b === 'acetate' ? [['h', 0, 0.5], ['e', 0, 1]] : [['h', 1, 1.5], ['h', 1, 1.5], ['e', 0, 1], ['e', 1, 2]]), key = t[2] * T, O = b === 'acetate' ? '' : ORDN[t[1]] + ' ';
      var goal = t[0] === 'h' ? 'pH ' + ph(m.pk[t[1]], b === 'glycine' ? 1 : 2) : 'the ' + O + 'equivalence point';
      return base('equiv', 'titration-curves', { b: b, T: T, key: key, tol: Math.max(0.02 * key, 0.1), to: t[2], unit: 'mmol', label: 'NaOH needed', practice: '4', level: 'apply', diff: t[1] ? 3 : 2,
        text: 'You have ' + T + ' mmol of ' + m.acid + ' with every ' + H + ' still on (' + PK + ' ' + m.pk.map(function(k){ return b === 'glycine' ? k.toFixed(1) : String(k); }).join(', ').replace(/, ([^,]*)$/, ' and $1') + '). How much NaOH takes it to ' + goal + '?', todo: 'Type the amount in mmol.',
        slips: slips(key, Math.max(0.02 * key, 0.1), [{ value: 0.5 * T, why: t[0] === 'h' ? 'That is halfway through the first ' + H + '. The whole first ' + H + ' has to come off before the second starts.' : 'That is only halfway to the first equivalence point.' }, { value: T, why: t[2] < 1 ? 'That takes off every ' + H + '. pH equals ' + PK + ' when half of it is off.' : 'That takes off only the first ' + H + '.' }, { value: 2 * T, why: t[0] === 'h' ? 'That takes off the whole second ' + H + '. pH equals ' + PK + ' when half of it is off.' : 'That takes off two ' + H + ' from each molecule.' }, { value: 1.5 * T, why: 'That goes halfway into the second ' + H + '.' }]),
        hints: ['The ' + H + ' come off one at a time, lowest ' + PK + ' first. Count how many each molecule has lost.', t[0] === 'h' ? 'pH ' + goal.slice(3) + ' is the ' + O + PK + ', where half of the ' + O + H + ' is off. ' + (t[1] ? 'The whole first ' + H + ' is gone by then.' : '') : 'At the ' + O + 'equivalence point each molecule has lost exactly ' + (t[1] ? 'two ' : 'one ') + H + '.'],
        solution: [t[0] === 'h' ? 'pH ' + goal.slice(3) + ' is the ' + O + PK + ', so half of the ' + O + H + ' is off.' : 'At the ' + O + 'equivalence point each molecule has lost ' + (t[1] ? 'two ' : 'one ') + H + '.', (t[1] && t[0] === 'h' ? '1 for the first ' + H + ' and 0.5 for the second: ' : '') + t[2] + ' mmol NaOH for each mmol of ' + m.acid + '.', t[2] + ' × ' + T + ' = ' + M.fmt(key, 3) + ' mmol.'] });
    },
    charge: function(r){
      for(;;){
        var b = r.pick(['glycine', 'phosphate']), m = MOL[b], k = r.pick(b === 'glycine' ? [0, 1] : [0, 1, 1]), pK = m.pk[k], set = Math.round((pK + r.pick([-0.9, -0.7, -0.5, -0.3, 0.3, 0.5, 0.7, 0.9])) * 10) / 10, f = 1 / (1 + p10(pK - set)), q0 = m.forms[k][1], key = q0 - f; if(Math.abs(key - (m.forms[0][1] - lost(m.pk, set))) > 0.02) continue;
        var pkT = m.pk.map(function(x){ return b === 'glycine' ? x.toFixed(1) : String(x); }).join(', ').replace(/, ([^,]*)$/, ' and $1'), Q = function(x){ return (x > 0 ? '+' : '') + M.minus(String(x)); }, Q2 = function(x){ return (+M.fixed(x, 2) > 0 ? '+' : '') + ph(x); };
        return base('charge', 'titration-curves', { b: b, set: set, key: key, tol: 0.04, sign: true, label: 'Average charge', practice: '4', level: 'analyze', diff: 3,
          text: 'What is the average charge of ' + (b === 'glycine' ? 'glycine' : 'phosphate') + ' at pH ' + ph(set, 1) + '? Its ' + PK + ' values are ' + pkT + '. With every ' + H + ' on, its charge is ' + Q(m.forms[0][1]) + '.', todo: 'Type the charge with its sign, to two decimals.',
          slips: slips(key, 0.04, [{ value: q0 - (1 - f), why: 'You used the share that still holds the ' + H + '. Each ' + H + ' that is <b>off</b> takes away 1.' }, { value: -key, why: 'The size is right and the sign is not. Losing ' + H + ' makes the charge more negative.' }, { value: q0, why: 'That leaves out the ' + H + ' with ' + PK + ' ' + pK + ', which is partly off at this pH.' }, { value: q0 - 1, why: 'That counts the ' + H + ' with ' + PK + ' ' + pK + ' as fully off. The pH is close to its ' + PK + ', so use a share.' }, { value: q0 + f, why: 'Losing ' + H + ' takes positive charge away. Subtract.' }, { value: (k ? q0 + 1 : q0 - 1) - f, why: k ? 'The first ' + H + ' is off too. That takes away 1 more.' : 'Only the first ' + H + ' comes off near this pH.' }]),
          hints: ['Take each ' + H + ' in turn: is the pH far above its ' + PK + ' (off), far below (on), or close (a share)?', (k ? 'The first ' + H + ' is off, so start from ' + Q(q0) + '. ' : 'The later ' + H + ' stay on. ') + 'For ' + PK + ' ' + pK + ' the ratio is 10<sup>' + ph(set - pK) + '</sup> = ' + M.fmt(p10(set - pK), 3) + '.'],
          solution: [(k ? 'The first ' + H + ' (' + PK + ' ' + m.pk[0] + ') is off: ' + Q(m.forms[0][1]) + ' − 1 = ' + Q(q0) + '.' : 'Only the ' + H + ' with ' + PK + ' ' + pK + ' is near its ' + PK + '. The others stay on.'), 'Ratio: 10<sup>' + ph(set, 1) + ' − ' + pK + '</sup> = ' + M.fmt(p10(set - pK), 3) + ', so the share that has lost it is ' + M.fmt(p10(set - pK), 3) + ' / ' + M.fmt(1 + p10(set - pK), 3) + ' = ' + M.fixed(f, 2) + '.', Q(q0) + ' − ' + M.fixed(f, 2) + ' = ' + Q2(key) + '.'] });
      }
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function check(p, a){
    if(p.type === 'choose'){
      if(!a) return { blank: true, why: ['Choose a buffer.'] }; if(a === p.answer) return { ok: true, why: [] };
      return { ok: false, why: ['With ' + low(a) + ' the pH moves by ' + ph(p.moves[a]) + '. Its ' + PK + ' is ' + ph(Math.abs(main(a) - p.set)) + ' away from pH ' + ph(p.set, 1) + '. Look for a closer one.'] };
    }
    if(p.type === 'place'){
      if(a == null || a <= 0.001) return { blank: true, why: ['Drag the point along the curve first.'] }; if(Math.abs(a - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
      var half = p.ask[0] === 'h', n = p.two ? 2 : 1, near = function(v){ return Math.abs(a - v) < 0.13; };
      if(half && (near(1) || near(2) && n > 1)) return { ok: false, why: ['That is a steep part: one form has run out there. pH equals ' + PK + ' in the middle of a flat part.'] };
      if(!half && (near(0.5) || near(1.5) && n > 1)) return { ok: false, why: ['That is the middle of a flat part, where the two forms are equal. An equivalence point is on a steep part.'] };
      if(p.ask === 'h1' && near(1.5) || p.ask === 'h2' && near(0.5) || p.ask === 'e1' && near(2) || p.ask === 'e2' && near(1)) return { ok: false, why: ['Right kind of place, wrong ' + H + '. The one with the lower ' + PK + ' comes off first.'] };
      return { ok: false, why: ['Not there yet. ' + (half ? 'Find the steep rise first. The point you want is halfway to it' + (p.ask === 'h2' ? ' from the one before' : '') + '.' : 'Go to the steepest part of the rise.')] };
    }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 7.25.'] };
    if(Math.abs(x - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    if(p.type === 'share' && Math.abs(100 * x - p.key) <= p.tol && x <= 1) return { ok: false, why: ['That is a fraction. Multiply by 100 to get a percent.'] };
    var s = p.slips.filter(function(m){ return Math.abs(x - m.value) <= p.tol; })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x - p.key) <= 2.2 * p.tol) return { ok: false, why: ['Close. Keep more digits and round at the end.'] };
    return { ok: false, why: [{ share: 'Not yet. Turn pH − ' + PK + ' into a ratio first, then the ratio into a share.', after: 'Not yet. Let the acid or base react in mmol first, then put base form over acid form.', equiv: 'Not yet. Count how many ' + H + ' each molecule has lost, then multiply by the mmol you have.', charge: 'Not yet. Start from the charge with every ' + H + ' on, and take away 1 for each ' + H + ' that is off.' }[p.type]] };
  }
  M.register('bufferLab', { MOL: MOL, BUFS: BUFS, TITS: TITS, DRAWN: DRAWN, low: low, main: main, shares: shares, lost: lost, pHof: pHof, vOf: vOf, curve: curve, buffer: buffer, mixture: mixture, titration: titration, counts: counts, pair: pair, ph: ph, amt: amt, chain: chain, readNum: readNum, TYPES: TYPES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
