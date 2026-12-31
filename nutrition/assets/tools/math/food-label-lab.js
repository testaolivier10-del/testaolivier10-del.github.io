/* Food Label Lab model: NtrMath.foodLabelLab (docs/tools-v2-food-label-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/food-label-lab.mjs) and the test run this code.

     DV                      the FDA Daily Values the topic teaches
     print(id, x)            an amount as a label may print it (21 CFR 101.9(c); vitamins and minerals: FDA questions and answers, 2018)
     percent(id, x)          the printed % Daily Value of an amount
     FOODS, PAIRS            the foods of Explore. Every food is invented; package and serving sizes follow the FDA rules
     serve(food, n)          n servings out of the package: amounts and percents, from the printed numbers
     weigh(pair, g)          g grams of the first food against one serving of the second
     generate(r, type), check(p, answer)      Test yourself. TYPES */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  var DV = { fat: 78, sodium: 2300, fiber: 28, sugar: 50, vitd: 20, calcium: 1300, iron: 18, potassium: 4700 };
  var NUT = {
    fat: { name: 'total fat', label: 'Total Fat', unit: 'g' }, sodium: { name: 'sodium', label: 'Sodium', unit: 'mg' }, fiber: { name: 'fiber', label: 'Dietary Fiber', unit: 'g' },
    sugar: { name: 'added sugars', label: 'Added Sugars', unit: 'g', many: true }, vitd: { name: 'vitamin D', label: 'Vitamin D', unit: 'mcg', vit: true }, calcium: { name: 'calcium', label: 'Calcium', unit: 'mg', vit: true },
    iron: { name: 'iron', label: 'Iron', unit: 'mg', vit: true }, potassium: { name: 'potassium', label: 'Potassium', unit: 'mg', vit: true }, kcal: { name: 'energy', label: 'Calories', unit: 'kcal' } };
  var MAIN = ['sodium', 'fiber', 'sugar', 'calcium'];
  function step(x, s){ return Math.round(x / s + 1e-9) * s; }
  function tidy(x){ return +x.toFixed(4); }
  function print(id, x){
    var v; if(id === 'kcal') v = x < 5 ? 0 : x <= 50 ? step(x, 5) : step(x, 10);
    else if(id === 'fat') v = x < 0.5 ? 0 : x < 5 ? step(x, 0.5) : step(x, 1);
    else if(id === 'sodium') v = x < 5 ? 0 : x <= 140 ? step(x, 5) : step(x, 10);
    else if(id === 'fiber' || id === 'sugar') v = x < 0.5 ? 0 : step(x, 1);
    else if(id === 'calcium' || id === 'potassium') v = step(x, 10); else v = step(x, 0.1); // iron, vitamin D
    return tidy(v);
  }
  function percent(id, x){ var p = x / DV[id] * 100; if(!NUT[id].vit) return Math.round(p + 1e-9); return p < 2 ? 0 : p <= 10 ? step(p, 2) : p <= 50 ? step(p, 5) : step(p, 10); }

  /* ---- Explore. sv: servings in the package, step: the smallest helping (a slice, a scoop, a quarter serving), focus: the line the words follow */
  var FOODS = [
    { id: 'tea', art: 'tea', tab: 'Iced tea', name: 'Peach iced tea', pack: 'bottle', dish: 'jug', act: 'Pour', sv: 3.5, about: true, step: 0.25, size: '12 fl oz (360 mL)', per: 360, u: 'mL', focus: 'sugar', kcal: 100, n: { sodium: 15, fiber: 0, sugar: 24, calcium: 0 } },
    { id: 'pizza', art: 'pizza', tab: 'Pizza', name: 'Frozen cheese pizza', pack: 'pizza', dish: 'plate', act: 'Serve', sv: 4, step: 0.5, size: '1/4 pizza (140 g)', per: 140, u: 'g', focus: 'sodium', kcal: 310, n: { sodium: 640, fiber: 2, sugar: 3, calcium: 200 } },
    { id: 'soup', art: 'soup', tab: 'Soup', name: 'Lentil soup', pack: 'carton', dish: 'bowl', act: 'Pour', sv: 4, step: 0.25, size: '1 cup (245 g)', per: 245, u: 'g', focus: 'sodium', kcal: 130, n: { sodium: 690, fiber: 5, sugar: 2, calcium: 50 } },
    { id: 'pint', art: 'pint', tab: 'Ice cream', name: 'Vanilla ice cream', pack: 'pint', dish: 'bowl', act: 'Scoop', sv: 3, step: 0.5, size: '2/3 cup (100 g)', per: 100, u: 'g', focus: 'sugar', kcal: 250, n: { sodium: 70, fiber: 0, sugar: 22, calcium: 130 }, dual: true }];
  /* two foods whose serving sizes differ: the first is weighed out, the second stays at one serving */
  var PAIRS = [
    { id: 'cereal', tab: 'Two cereals', nut: 'sugar', max: 90, a: { art: 'ring', name: 'Ring cereal', per: 40, amt: 10 }, b: { art: 'cluster', name: 'Cluster cereal', per: 60, amt: 12 } },
    { id: 'salt', tab: 'Crackers, bread', short: 'Crackers', nut: 'sodium', max: 75, a: { art: 'cracker', name: 'Crackers', per: 30, amt: 200 }, b: { art: 'bread', name: 'Sliced bread', per: 50, amt: 240 } },
    { id: 'fiber', tab: 'Popcorn, bread', short: 'Popcorn', nut: 'fiber', max: 75, a: { art: 'popcorn', name: 'Popcorn', per: 30, amt: 3 }, b: { art: 'bread', name: 'Whole wheat bread', per: 50, amt: 5 } }];
  function food(id){ return FOODS.filter(function(f){ return f.id === id; })[0]; }
  function serve(f, n){ var o = { n: n, kcal: tidy(f.kcal * n), amt: {}, pct: {} }; Object.keys(f.n).forEach(function(k){ o.amt[k] = tidy(f.n[k] * n); o.pct[k] = f.n[k] * n / DV[k] * 100; }); return o; }
  function weigh(p, g){ return { a: g / p.a.per * p.a.amt, b: p.b.amt, even: Math.abs(g - p.b.per) < 1e-9, tip: g - p.b.per }; }

  /* ---- words */
  function num(x, d){ var s = (+x.toFixed(d == null ? 1 : d)), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function amt(id, x){ return num(x, NUT[id].unit === 'mg' && x >= 10 ? 0 : 1) + ' ' + NUT[id].unit; }
  function servings(n){ var w = Math.floor(n + 1e-9), f = Math.round((n - w) * 4), F = ['', '¼', '½', '¾'][f]; return (w || !F ? w : '') + F + (n > 1 || n === 0 ? ' servings' : ' serving'); }
  // the sentence under the picture: what was served and what it did. [[role|words]] takes the nutrient's color (K.cause().say)
  function says(f, n){
    var k = f.focus, s = serve(f, n), N = NUT[k], on = (f.dish === 'plate' ? 'on the ' : 'in the ') + f.dish;
    if(!n) return 'Nothing is ' + on + '. The label still says ' + amt(k, f.n[k]) + ' of ' + N.name + ', because that is one serving.';
    if(n === 1) return 'One serving is ' + on + ', so the label fits it: [[' + k + '|' + amt(k, f.n[k]) + ']] of ' + N.name + '.';
    return 'You served ' + servings(n) + ', so the ' + f.dish + ' holds [[' + k + '|' + amt(k, s.amt[k]) + ']] of ' + N.name + ', [[' + k + '|' + Math.round(s.pct[k]) + '%]] of the Daily Value. The label still shows one serving.';
  }
  function whole(f){ var k = f.focus; return f.dual ? 'The whole pint is 3 servings. The second column already says so: ' + amt(k, f.n[k] * f.sv) + ' of ' + NUT[k].name + '.' : 'The whole ' + f.pack + ' is ' + servings(f.sv) + ', so every number on the label counts ' + num(f.sv) + ' times.'; }
  function weighSays(p, g){
    var w = weigh(p, g), N = NUT[p.nut], a = p.a.name, b = p.b.name;
    if(!g) return 'The left bowl is empty, so there is nothing to compare yet.';
    if(!w.even) return num(g) + ' g against ' + num(p.b.per) + ' g is not a fair comparison: one bowl simply holds more food.';
    if(Math.abs(w.a - w.b) < 1e-9) return 'At ' + num(g) + ' g each, both hold [[' + p.nut + '|' + amt(p.nut, w.a) + ']] of ' + N.name + '.';
    var A = w.a > w.b, hi = A ? a : b; return 'You made the weights equal. At ' + num(g) + ' g each, the ' + hi.toLowerCase() + (/s$/.test(hi) ? ' have' : ' has') + ' more ' + N.name + ': [[' + p.nut + '|' + amt(p.nut, A ? w.a : w.b) + ']] against [[' + p.nut + '|' + amt(p.nut, A ? w.b : w.a) + ']].';
  }

  /* ================================================================ Test yourself */
  var T0 = 'nutrition-facts-label', T1 = 'label-claims';
  var TYPES = [{ value: 'amount', label: 'Amount in a portion' }, { value: 'dv', label: 'Percent Daily Value' }, { value: 'reach', label: 'Reach a share' }, { value: 'back', label: 'From percent to amount' }, { value: 'compare', label: 'Compare two foods' }, { value: 'claim', label: 'Judge a claim' }, { value: 'make', label: 'Serve it yourself' }];
  /* kinds of food with believable ranges for one serving (invented products). Packages hold more than 3 servings, because the
     law wants a second column, which would give the answer away, on packages of 2 to 3 servings */
  var KINDS = [
    { art: 'tea', names: ['Lemon iced tea', 'Berry drink', 'Ginger drink', 'Orange drink'], pack: 'bottle', dish: 'jug', act: 'Pour', sv: [3.5, 4, 5], step: 0.25, size: '12 fl oz (360 mL)', per: 360, u: 'mL', r: { kcal: [60, 170], sodium: [10, 60], fiber: [0, 0], sugar: [12, 38], calcium: [0, 0], potassium: [20, 180] }, portions: ['whole', 'half', 'u', 'u'] },
    { art: 'pizza', names: ['Vegetable pizza', 'Cheese pizza', 'Mushroom pizza', 'Tomato pizza'], pack: 'pizza', dish: 'plate', act: 'Serve', sv: [4], step: 0.5, size: '1/4 pizza (140 g)', per: 140, u: 'g', cut: 'slices', r: { kcal: [270, 370], sodium: [480, 820], fiber: [2, 5], sugar: [1, 6], calcium: [120, 330], iron: [1.2, 3.4], fat: [8, 17] }, portions: ['whole', 'half', 'slices', 'slices', 'slices'] },
    { art: 'soup', names: ['Tomato soup', 'Bean soup', 'Vegetable soup', 'Split pea soup'], pack: 'carton', dish: 'bowl', act: 'Pour', sv: [4, 6], step: 0.25, size: '1 cup (245 g)', per: 245, u: 'g', cup: 1, r: { kcal: [80, 190], sodium: [350, 890], fiber: [2, 9], sugar: [0, 9], calcium: [30, 120], iron: [0.8, 3.2], potassium: [250, 700] }, portions: ['whole', 'half', 'cups', 'cups'] },
    { art: 'pint', names: ['Chocolate ice cream', 'Strawberry ice cream', 'Coffee ice cream', 'Oat frozen dessert'], pack: 'tub', dish: 'bowl', act: 'Scoop', sv: [6], step: 0.5, size: '2/3 cup (90 g)', per: 90, u: 'g', cup: 2 / 3, r: { kcal: [140, 280], sodium: [40, 120], fiber: [0, 3], sugar: [12, 26], calcium: [70, 200], fat: [2, 15] }, portions: ['half', 'cups', 'cups', 'u'] },
    { art: 'ring', names: ['Ring cereal', 'Honey rings', 'Oat rings', 'Corn rings'], pack: 'box', dish: 'bowl', act: 'Pour', sv: [8, 9, 10], step: 0.25, size: '1 1/3 cups (40 g)', per: 40, u: 'g', r: { kcal: [140, 170], sodium: [150, 320], fiber: [2, 7], sugar: [0, 14], calcium: [40, 200], iron: [3.6, 16.2], vitd: [2, 4] }, portions: ['u', 'u', 'half'] },
    { art: 'cracker', names: ['Wheat crackers', 'Sesame crackers', 'Rye crackers', 'Salted crackers'], pack: 'box', dish: 'bowl', act: 'Pour', sv: [6, 7, 8], step: 0.25, size: '10 crackers (30 g)', per: 30, u: 'g', cr: 10, r: { kcal: [120, 160], sodium: [120, 330], fiber: [1, 5], sugar: [0, 4], calcium: [20, 60], iron: [0.6, 2], fat: [3, 8] }, portions: ['whole', 'half', 'crackers', 'crackers', 'crackers'] },
    { art: 'popcorn', names: ['Salted popcorn', 'Cheese popcorn', 'Sweet popcorn', 'Plain popcorn'], pack: 'box', dish: 'bowl', act: 'Pour', sv: [5, 6, 7], step: 0.25, size: '3 cups (30 g)', per: 30, u: 'g', cup: 3, r: { kcal: [120, 170], sodium: [5, 330], fiber: [2, 5], sugar: [0, 12], calcium: [0, 20], fat: [2, 11] }, portions: ['whole', 'half', 'cups', 'cups'] }];
  function between(r, a, b){ return a + r() * (b - a); }
  function product(r, art){
    var K = r.pick(art ? KINDS.filter(function(k){ return k.art === art; }) : KINDS), f = { art: K.art, name: r.pick(K.names), pack: K.pack, dish: K.dish, act: K.act, sv: r.pick(K.sv), step: K.step, size: K.size, per: K.per, u: K.u, K: K, n: {}, pct: {}, rows: [] };
    f.about = f.sv % 1 !== 0;
    var u = 0; Object.keys(K.r).forEach(function(id){ if(id === 'kcal'){ u = r(); return; } var x = between(r, K.r[id][0], K.r[id][1]); f.n[id] = print(id, x); f.pct[id] = percent(id, f.n[id]); f.rows.push(id); });
    // Calories fit the fat (9 a gram) and sugars (4 a gram) on the same label, plus some starch and protein; a sweet drink has only its sugars
    var least = 9 * (f.n.fat || 0) + 4 * (f.n.sugar || 0) + 2 * (f.n.fiber || 0), more = { tea: 0, pizza: 120, soup: 30, pint: 20, ring: 60, cracker: 50, popcorn: 20 }[f.art], lo = Math.max(K.r.kcal[0], least + more);
    f.kcal = print('kcal', f.art === 'tea' ? least + 8 * u : lo + u * Math.max(0, K.r.kcal[1] - lo));
    var OR = ['fat', 'sodium', 'fiber', 'sugar', 'vitd', 'calcium', 'iron', 'potassium']; f.rows.sort(function(a, b){ return OR.indexOf(a) - OR.indexOf(b); });
    return f;
  }
  // sodium and the rest from 100 up print to 10; below a few units a printed number is too coarse to work with
  function usable(f, id, low){ return f.n[id] >= (low || { fat: 2, sodium: 20, fiber: 2, sugar: 2, vitd: 1, calcium: 40, iron: 0.8, potassium: 50 }[id]) && f.pct[id] >= 2; }
  function lines(f, low){ return f.rows.filter(function(id){ return usable(f, id, low); }); }
  function portion(r, f){ // a helping in the words of the food, and how many servings it is
    for(var g = 0; g < 60; g++){
      var K = f.K, w = r.pick(K.portions), n, t, how;
      if(w === 'whole'){ n = f.sv; t = 'the whole ' + f.pack; how = 'The package holds ' + num(f.sv) + ' servings.'; }
      else if(w === 'half'){ n = f.sv / 2; t = 'half the ' + f.pack; how = 'Half of ' + num(f.sv) + ' servings is ' + num(n, 2) + ' servings.'; }
      else if(w === 'slices'){ var k = r.pick([1, 3, 4, 5, 6]); n = k / 2; t = k + (k > 1 ? ' slices' : ' slice') + ' of the 8'; how = 'A serving is 1/4 of 8 slices, so 2 slices. ' + k + (k > 1 ? ' slices are ' : ' slice is ') + num(n) + (n > 1 ? ' servings.' : ' serving.'); }
      else if(w === 'cups'){ var c = r.pick(K.cup === 3 ? [4.5, 6, 7.5, 9] : K.cup === 1 ? [1.5, 2, 2.5, 3] : [1, 4 / 3, 2]); n = tidy(c / K.cup); var cw = c === 4 / 3 ? '1 1/3' : c % 1 ? Math.floor(c) + ' 1/2' : String(c); t = cw + (c > 1 ? ' cups' : ' cup'); how = cw + (c > 1 ? ' cups' : ' cup') + ' ÷ ' + (K.cup === 2 / 3 ? '2/3 cup' : K.cup + (K.cup > 1 ? ' cups' : ' cup')) + ' = ' + num(n, 2) + ' servings.'; }
      else if(w === 'crackers'){ var q = r.pick([5, 15, 20, 25, 30]); n = q / 10; t = q + ' crackers'; how = q + ' crackers ÷ 10 crackers = ' + num(n, 2) + (n > 1 ? ' servings.' : ' serving.'); }
      else { n = r.pick([0.5, 1.5, 2, 2.5, 3]); t = num(n * f.per, 0) + ' ' + f.u; how = num(n * f.per, 0) + ' ' + f.u + ' ÷ ' + f.per + ' ' + f.u + ' = ' + num(n, 2) + (n > 1 ? ' servings.' : ' serving.'); }
      if(n > f.sv || n === 1) continue; return { n: tidy(n), t: t, how: how };
    }
    return { n: 2, t: num(2 * f.per, 0) + ' ' + f.u, how: num(2 * f.per, 0) + ' ' + f.u + ' ÷ ' + f.per + ' ' + f.u + ' = 2 servings.' };
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function low(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function these(f){ return (/s$/.test(f.name) ? 'these ' : 'this ') + low(f.name); }
  function of(h, f){ return / crackers$/.test(h.t) ? h.t.replace(' crackers', '') + ' of ' + these(f) : h.t + ' of ' + these(f); }
  function dec(x){ return Math.abs(x) < 10 ? 2 : 1; }
  function slips(key, tol, list){ return list.filter(function(m){ return isFinite(m.value) && m.value > 0 && Math.abs(m.value - key) > 2 * tol; }); }
  var GEN = {
    amount: function(r){
      for(;;){
        var f = product(r), L = lines(f), id = r.pick(L.concat(['kcal'])), h = portion(r, f), one = id === 'kcal' ? f.kcal : f.n[id], key = tidy(one * h.n), tol = Math.max(key >= 20 ? 0.51 : 0.051, key * 0.006); if(!L.length) continue;
        return { type: 'amount', topic: T0, practice: '2', level: 'apply', diff: h.n % 1 ? 2 : 1, food: f, nut: id, h: h, n: h.n, key: key, tol: tol, unit: NUT[id].unit, lab: id === 'kcal' ? 'Calories (kcal)' : cap(NUT[id].name),
          text: 'Someone serves ' + of(h, f) + '. How ' + (id === 'kcal' ? 'many Calories' : (NUT[id].many ? 'many grams of ' : 'much ') + NUT[id].name) + ' ' + (id === 'kcal' || NUT[id].many ? 'are' : 'is') + (/s$/.test(f.name) || f.art === 'cracker' ? ' in them?' : ' in it?'), todo: 'Read the serving size first. Answer in ' + NUT[id].unit + '.',
          slips: slips(key, tol, [{ value: one, why: 'That is the number for <b>one</b> serving. How many servings are served?' }, { value: one / h.n, why: 'You divided by the servings. More food holds more, so multiply.' }, { value: one * f.sv, why: 'That is the whole ' + f.pack + '. Here only ' + h.t + ' is served.' }, { value: id === 'kcal' ? NaN : f.pct[id] * h.n, why: 'That is the percent. The question asks for the amount in ' + NUT[id].unit + '.' }]),
          hints: ['How many servings is ' + h.t + '? Compare it with the serving size at the top of the label.', h.how + ' Multiply the label’s number by that.'],
          solution: [h.how, 'One serving has ' + (id === 'kcal' ? num(one) + ' Calories' : amt(id, one) + ' of ' + NUT[id].name) + '.', num(h.n, 2) + ' × ' + num(one) + ' = ' + (id === 'kcal' ? num(key, 1) + ' Calories' : num(key, dec(key)) + ' ' + NUT[id].unit) + '.'] };
      }
    },
    dv: function(r){
      for(;;){
        var f = product(r), L = lines(f), h = r() < 0.25 ? { n: 1, t: 'one serving', how: 'One serving, so the amount is on the label.' } : portion(r, f); if(!L.length) continue;
        var id = r.pick(L), one = f.n[id], got = tidy(one * h.n), key = got / DV[id] * 100, tol = 0.6, u = NUT[id].unit; if(key < 4 || key > 260) continue;
        var oth = Object.keys(DV).filter(function(k){ return k !== id && NUT[k].unit === u; })[0];
        return { type: 'dv', topic: T0, practice: '2', level: 'apply', diff: h.n === 1 ? 1 : 2, food: f, nut: id, h: h, n: h.n, hide: 'pct', key: key, tol: tol, unit: '%', lab: 'Percent of the Daily Value',
          text: 'The percent for ' + NUT[id].name + ' is smudged. The Daily Value is ' + amt(id, DV[id]) + '. What percent of it is in ' + of(h, f) + '?', todo: 'A whole percent is close enough.',
          slips: slips(key, tol, [{ value: key / 100, why: 'That is the share as a decimal. Multiply by 100 for a percent.' }, { value: h.n === 1 ? NaN : one / DV[id] * 100, why: 'That is the percent for <b>one</b> serving. Now count the servings.' }, { value: DV[id] / got * 100, why: 'You divided the other way round. The Daily Value goes below.' }, { value: DV[id] / got, why: 'You divided the other way round. The Daily Value goes below.' }, { value: got, why: 'That is the amount in ' + u + '. Now compare it with the Daily Value.' }, { value: oth ? got / DV[oth] * 100 : NaN, why: 'That uses the Daily Value of ' + NUT[oth || id].name + '. Use ' + amt(id, DV[id]) + '.' }]).filter(function(m){ return Math.abs(m.value - f.pct[id] * h.n) > 0.6; }),
          hints: ['First find the amount in ' + h.t + '. Then divide it by the Daily Value.', (h.n === 1 ? 'The amount is ' + amt(id, got) : h.how + ' That holds ' + num(got, 1) + ' ' + u) + '. Divide by ' + num(DV[id]) + ' and multiply by 100.'],
          solution: (h.n === 1 ? [] : [h.how, 'Amount: ' + num(h.n, 2) + ' × ' + num(one) + ' = ' + num(got, dec(got)) + ' ' + u + '.']).concat([num(got, dec(got)) + ' ÷ ' + num(DV[id]) + ' × 100 = ' + num(key, 1) + '%, so about ' + num(key, 0) + '% of the Daily Value.', key >= 100 ? 'A percent can pass 100. It compares the food with one reference amount.' : 'It is a share of the Daily Value, not of the food.']) };
      }
    },
    reach: function(r){
      for(;;){
        var f = product(r), L = lines(f), share = r.pick([20, 50, 50, 100, 100]); if(!L.length) continue;
        var id = r.pick(L), one = f.n[id], need = DV[id] * share / 100, key = need / one, alt = share / f.pct[id]; if(key < 1.2 || key > 14 || Math.abs(alt - key) > 0.6) continue;
        var words = share === 100 ? 'the full Daily Value' : share === 50 ? 'half the Daily Value' : '20% of the Daily Value', tol = 0.051;
        return { type: 'reach', topic: T0, practice: '2', level: 'apply', diff: 2, food: f, nut: id, n: 0, share: share, key: key, alt: alt, tol: tol, unit: 'servings', lab: 'Servings',
          text: 'How many servings of ' + these(f) + ' hold ' + words + ' for ' + NUT[id].name + ' (' + amt(id, DV[id]) + ' is 100%)?', todo: 'One decimal place. It is only arithmetic: a Daily Value is not a personal goal.',
          slips: slips(key, 0.12, [{ value: 1 / key, why: 'You divided the other way round. The amount you want goes on top.' }, { value: share === 100 ? NaN : DV[id] / one, why: 'That reaches the full Daily Value. The question asks for ' + words + '.' }, { value: key / f.sv, why: 'Those are packages. The question asks for servings.' }, { value: need, why: 'That is the amount you want, in ' + NUT[id].unit + '. How many servings hold it?' }]),
          hints: ['Find the amount you want first: ' + (share === 100 ? 'the Daily Value itself.' : share + '% of ' + amt(id, DV[id]) + '.'), 'You want ' + amt(id, need) + ', and one serving has ' + amt(id, one) + '. Divide.'],
          solution: ['Wanted: ' + (share === 100 ? '' : num(share / 100, 2) + ' × ' + num(DV[id]) + ' = ') + amt(id, need) + '.', 'One serving has ' + amt(id, one) + '.', num(need, 1) + ' ÷ ' + num(one) + ' = ' + num(key, 1) + ' servings.' + (key > f.sv ? ' The whole ' + f.pack + ' holds only ' + num(f.sv) + '.' : '') + (Math.abs(alt - key) > 0.05 ? ' From the printed percent, ' + share + ' ÷ ' + f.pct[id] + ' = ' + num(alt, 1) + ', is right too: labels are rounded.' : '')] };
      }
    },
    back: function(r){
      for(;;){
        var f = product(r), L = lines(f), h = r() < 0.5 ? { n: 1, t: 'one serving', how: '' } : portion(r, f); if(!L.length) continue;
        var id = r.pick(L), p = f.pct[id], u = NUT[id].unit, key = p / 100 * DV[id] * h.n, half = NUT[id].vit ? (p <= 10 ? 1 : p <= 50 ? 2.5 : 5) : 0.5; if(p < 4) continue;
        var tol = Math.max(half * 0.4 / 100 * DV[id] * h.n, key >= 20 ? 0.6 : 0.1), other = tidy(f.n[id] * h.n);
        return { type: 'back', topic: T0, practice: '2', level: 'apply', diff: h.n === 1 ? 2 : 3, food: f, nut: id, h: h, n: h.n, hide: 'amt', key: key, alt: other, tol: tol, unit: u, lab: cap(NUT[id].name),
          text: 'The amount of ' + NUT[id].name + ' is smudged, but its percent is not. The Daily Value is ' + amt(id, DV[id]) + '. How ' + (NUT[id].many ? 'many grams are' : 'much is') + ' in ' + of(h, f) + '?', todo: 'Answer in ' + u + '. Near is fine, because labels are rounded.',
          slips: slips(key, tol, [{ value: h.n === 1 ? NaN : p / 100 * DV[id], why: 'That is one serving. Now multiply by the servings.' }, { value: p * DV[id] * h.n, why: 'Turn the percent into a decimal first: ' + p + '% is ' + p / 100 + '.' }, { value: DV[id] / p, why: 'Multiply the Daily Value by the percent as a decimal. Do not divide by it.' }, { value: p * h.n, why: 'That is a percent. Turn it into ' + u + ' with the Daily Value.' }, { value: DV[id] - key, why: 'That is what is left up to the Daily Value. The question asks what is in the food.' }]).filter(function(m){ return m.value < Math.min(key, other) - 2 * tol || m.value > Math.max(key, other) + 2 * tol; }),
          hints: ['The percent is a share of ' + amt(id, DV[id]) + '.', 'One serving has ' + p + '% of ' + amt(id, DV[id]) + ': ' + p / 100 + ' × ' + num(DV[id]) + '.' + (h.n === 1 ? '' : ' Then count the servings: ' + low(h.how))],
          solution: ['One serving: ' + p / 100 + ' × ' + num(DV[id]) + ' = ' + num(p / 100 * DV[id], dec(p / 100 * DV[id])) + ' ' + u + '.'].concat(h.n === 1 ? [] : [h.how, num(h.n, 2) + ' × ' + num(p / 100 * DV[id], dec(p / 100 * DV[id])) + ' = ' + num(key, dec(key)) + ' ' + u + '.'], ['Printed percents are rounded, so this is an estimate. The smudge hides ' + amt(id, f.n[id]) + ' for one serving.']) };
      }
    },
    compare: function(r){
      var POOL = [ // two foods whose serving sizes differ, with one serving's range for the line compared
        ['sugar', { art: 'ring', name: 'Ring cereal', per: 40, r: [4, 15] }, { art: 'cluster', name: 'Cluster cereal', per: 60, r: [4, 18] }], ['fiber', { art: 'ring', name: 'Oat rings', per: 40, r: [2, 7] }, { art: 'cluster', name: 'Bran clusters', per: 60, r: [3, 11] }],
        ['sodium', { art: 'cracker', name: 'Crackers', per: 30, r: [120, 330] }, { art: 'bread', name: 'Sliced bread', per: 50, r: [160, 330] }], ['fiber', { art: 'popcorn', name: 'Popcorn', per: 30, r: [2, 5] }, { art: 'bread', name: 'Whole wheat bread', per: 50, r: [2, 7] }],
        ['fiber', { art: 'cracker', name: 'Rye crackers', per: 30, r: [2, 6] }, { art: 'bread', name: 'Rye bread', per: 50, r: [2, 6] }], ['sodium', { art: 'popcorn', name: 'Popcorn', per: 30, r: [60, 330] }, { art: 'cluster', name: 'Cluster cereal', per: 60, r: [60, 260] }],
        ['sodium', { art: 'ring', name: 'Corn rings', per: 40, r: [150, 320] }, { art: 'cluster', name: 'Nut clusters', per: 60, r: [60, 260] }], ['sugar', { art: 'popcorn', name: 'Sweet popcorn', per: 30, r: [4, 14] }, { art: 'cluster', name: 'Fruit clusters', per: 60, r: [6, 18] }]];
      var want = r.pick(['trap', 'trap', 'trap', 'same', 'plain']);
      for(;;){
        var q = r.pick(POOL), id = q[0], N = NUT[id], flip = r() < 0.5, a = q[flip ? 2 : 1], b = q[flip ? 1 : 2], x = print(id, between(r, a.r[0], a.r[1])), y = want === 'same' ? print(id, x / a.per * b.per) : print(id, between(r, b.r[0], b.r[1])), pa = x / a.per, pb = y / b.per, same = Math.abs(pa - pb) < 1e-9;
        if(want === 'same' ? !same : same || Math.max(pa, pb) / Math.min(pa, pb) < 1.2) continue; var hi = pa > pb ? 'a' : 'b', first = x > y ? 'a' : x < y ? 'b' : 'eq'; if(want === 'trap' && first === hi || want === 'plain' && first !== hi) continue;
        var g = b.per, xs = x * b.per / a.per, ans = same ? 'same' : hi, H = hi === 'a' ? a : b, v = function(o){ return /s$/.test(o.name) ? 'have' : 'has'; }, d = xs % 1 ? 1 : 0, no = function(o, other, more){ return more && o.per > other.per ? 'It holds more per serving, but its serving is heavier: ' + o.per + ' g against ' + other.per + ' g.' : 'Bring both to the same weight first. ' + (o === b ? a.name + ': one serving is ' + a.per + ' g. ' + b.name + ': ' + b.per + ' g.' : g + ' g of ' + low(a.name) + ' is ' + num(g / a.per, 2) + (g > a.per ? ' servings.' : ' of a serving.')); };
        return { type: 'compare', topic: T0, practice: '3', level: 'analyze', diff: want === 'plain' ? 2 : 3, nut: id, pair: { nut: id, max: b.per * 1.5, a: { art: a.art, name: a.name, per: a.per, amt: x }, b: { art: b.art, name: b.name, per: b.per, amt: y } }, answer: ans, key: ans,
          text: 'Each bowl holds one serving. Which food has more ' + N.name + ' <b>at the same weight</b>?', todo: 'The serving sizes are not the same.',
          options: M.shuffle(r, [{ key: 'a', t: a.name }, { key: 'b', t: b.name }, { key: 'same', t: 'The same at equal weight' }, { key: 'cant', t: 'It cannot be told from labels' }]),
          whys: { a: hi === 'a' && !same ? '' : no(a, b, x > y), b: hi === 'b' && !same ? '' : no(b, a, y > x), same: x === y ? 'The numbers per serving are equal, but the servings are not.' : 'Work out both for ' + g + ' g.', cant: 'It can. Each label gives the serving in grams, so you can scale one food to the weight of the other.' },
          hints: ['Bring both foods to one weight, for example ' + g + ' g.', g + ' g of ' + low(a.name) + ' is ' + g + ' ÷ ' + a.per + ' = ' + num(g / a.per, 2) + ' servings.'],
          solution: [a.name + ', ' + g + ' g: ' + amt(id, x) + ' × ' + g + ' ÷ ' + a.per + ' = ' + num(xs, d) + ' ' + N.unit + '.', b.name + ', ' + g + ' g: ' + amt(id, y) + '.', same ? 'The same at equal weight. Only the serving sizes differ.' : H.name + ' ' + v(H) + ' more at the same weight.' + (first !== hi ? ' Per serving it looked ' + (first === 'eq' ? 'like a tie.' : 'the other way round.') : '')] };
      }
    },
    claim: function(r){ // low sodium and low fat: a food with a serving of 30 g or less must also meet the limit per 50 g (21 CFR 101.61, 101.62), so cases that turn on that are left out
      var id = r.pick(['good', 'good', 'high', 'high', 'lowna', 'lowna', 'freesug', 'lowfat', 'reduced', 'reduced', 'function', 'function']), want = r() < 0.55;
      for(;;){
        var f = product(r), c = null, i, L, s, ok, rule, calc, why;
        if(id === 'good' || id === 'high'){ L = lines(f).filter(function(k){ return k !== 'sodium' && k !== 'sugar' && k !== 'fat' && f.n[k] > 0; }); if(!L.length) continue; i = r.pick(L); s = f.n[i] / DV[i] * 100; if(Math.abs(s - 10) < 1.2 || Math.abs(s - 20) < 1.2 || Math.abs(s - 19) < 1 || s < 3) continue; var pp = f.pct[i]; if((s >= 10) !== (pp >= 10) || (s >= 20) !== (pp >= 20)) continue; // the printed percent and the exact one must say the same
          if(id === 'good'){ ok = pp >= 10 && pp <= 19; if(pp >= 20) continue; c = 'Good source of ' + NUT[i].name; rule = '“Good source” means 10 to 19% of the Daily Value in one serving.'; } else { ok = pp >= 20; c = r.pick(['High in ', 'Rich in ', 'Excellent source of ']) + NUT[i].name; rule = '“' + c.split(' ' + NUT[i].name)[0] + '” means 20% of the Daily Value or more in one serving.'; }
          calc = 'One serving has ' + amt(i, f.n[i]) + ', which is ' + pp + '% of the Daily Value.'; }
        else if(id === 'lowna'){ i = 'sodium'; if(!f.n.sodium || Math.abs(f.n.sodium - 140) < 6) continue; ok = f.n.sodium <= 140; if(ok && f.per <= 30 && f.n.sodium * 50 / f.per > 140) continue; c = 'Low sodium'; rule = '“Low sodium” means 140 mg or less in one serving.'; calc = 'One serving has ' + amt(i, f.n.sodium) + '.'; }
        else if(id === 'freesug'){ i = 'sugar'; if(f.n.sugar > 0) f.n.sugar = r.pick([1, 2, 3]); f.pct.sugar = percent('sugar', f.n.sugar); if(f.art === 'pint' || f.art === 'soup' || f.art === 'pizza' || f.art === 'tea') continue; if(f.n.sugar === 0) continue; ok = false; c = 'Sugar free'; rule = '“Sugar free” means less than 0.5 g of sugars in one serving.'; calc = 'One serving has ' + amt(i, f.n.sugar) + ' of added sugars alone.'; }
        else if(id === 'lowfat'){ i = 'fat'; if(f.n.fat == null || f.n.fat === 3.5) continue; ok = f.n.fat <= 3; if(ok && f.per <= 30 && f.n.fat * 50 / f.per > 3) continue; c = 'Low fat'; rule = '“Low fat” means 3 g of fat or less in one serving.'; calc = 'One serving has ' + amt(i, f.n.fat) + '.'; }
        else if(id === 'reduced'){ i = 'sodium'; if(f.n.sodium < 150) continue; var cut = r.pick([10, 15, 20, 28, 33, 40]), reg = step(f.n.sodium / (1 - cut / 100), 10), real = (reg - f.n.sodium) / reg * 100; if(Math.abs(real - 25) < 2) continue; ok = real >= 25; c = 'Reduced sodium'; rule = '“Reduced” means at least 25% less than the regular product.'; calc = '(' + num(reg) + ' − ' + num(f.n.sodium) + ') ÷ ' + num(reg) + ' = ' + num(real, 0) + '% less.'; f.reg = reg; }
        else { i = null; c = r.pick(['Supports a healthy immune system', 'Helps maintain strong bones', 'Made with real ingredients', 'Natural goodness', 'Wholesome']); ok = null; rule = 'These words name no amount and no disease.'; calc = /Supports|Helps/.test(c) ? 'It is a structure/function claim. The maker must be able to back it up, but no one checks the evidence before the product is sold.' : 'Words like these tell you little or nothing about nutrients.'; }
        if(ok !== null && id !== 'freesug' && ok !== want) continue;
        var pack = i && i !== 'fat' && ok === false && (id === 'good' || id === 'high'), ans = ok === null ? 'none' : ok ? 'yes' : 'no';
        why = { yes: ok === null ? 'Which number would it have to reach? These words set none.' : 'Check the rule for one serving again. ' + rule, no: ok === null ? 'It misses no rule, because these words come with none.' : 'Work it out for one serving. ' + rule, pack: 'Claims are judged on one serving, never on the whole package.', none: 'These words do have a number behind them. ' + rule };
        return { type: 'claim', topic: T1, practice: '4', level: 'analyze', diff: id === 'reduced' || pack ? 3 : 2, food: f, nut: i, n: 1, h: { n: 1, t: 'one serving', how: '' }, claim: c, reg: id === 'reduced' ? f.reg : null, id: id, answer: ans, key: ans,
          text: 'The front of the package says “' + c + '”.' + (id === 'reduced' ? ' The regular product has ' + num(f.reg) + ' mg of sodium in a serving.' : '') + ' What does the label say about that claim?', todo: 'Use the numbers for one serving.',
          options: M.shuffle(r, [{ key: 'yes', t: 'One serving meets the rule for these words' }, { key: 'no', t: 'One serving misses the rule for these words' }, { key: 'pack', t: 'It depends on the whole package, not one serving' }, { key: 'none', t: 'No amount is fixed for these words' }]), whys: why,
          hints: [ok === null ? 'Does the claim name an amount, a disease or a function of the body?' : 'Which rule belongs to these words? It is about one serving.', ok === null ? 'Try to say how much of something the claim promises.' : rule], solution: [rule, calc, ok === null ? 'So the label cannot confirm it or rule it out.' : ok ? 'The claim is allowed. It is about one amount, not a verdict on the food.' : 'The claim is not allowed on this package.'] };
      }
    },
    make: function(r){
      for(;;){
        var f = product(r), L = lines(f), how = r.pick(['amt', 'pct', 'w']); if(!L.length) continue; var id = r.pick(L), one = f.n[id], ks = Math.round(Math.min(f.sv, 5) / f.step), n = r.int(1, ks) * f.step; if(n === 1 || n * one / DV[id] > 1.75) continue; var got = tidy(n * one), pc = got / DV[id] * 100;
        if(how === 'pct'){ var gap = f.step * one / DV[id] * 100; if(gap < 3 || pc < 5) continue; }
        var goal = how === 'amt' ? num(got, dec(got)) + ' ' + NUT[id].unit + ' of ' + NUT[id].name : how === 'pct' ? num(pc, 0) + '% of the Daily Value for ' + NUT[id].name : num(n * f.per, 0) + ' ' + f.u;
        return { type: 'make', topic: T0, practice: '3', level: 'apply', diff: how === 'pct' ? 3 : 2, food: f, nut: id, n: n, how: how, goal: goal, key: n, tol: f.step * 0.49,
          text: how === 'w' ? 'Serve ' + goal + ' of ' + these(f) + '.' : 'Serve an amount with ' + goal + '.', todo: how === 'pct' ? 'Drag the food out, then press Check. The percents on the label are rounded.' : 'Drag the food out, then press Check.',
          hints: how === 'w' ? ['One serving is ' + f.per + ' ' + f.u + '. How many of those make ' + goal + '?', num(n * f.per, 0) + ' ÷ ' + f.per + ' = ' + num(n, 2) + ' servings.'] : ['Find how many servings hold that much.', 'One serving has ' + (how === 'pct' ? num(one / DV[id] * 100, 1) + '%' : amt(id, one)) + '. Divide the goal by that.'],
          solution: how === 'w' ? ['One serving is ' + f.per + ' ' + f.u + '.', num(n * f.per, 0) + ' ÷ ' + f.per + ' = ' + num(n, 2) + (n > 1 ? ' servings.' : ' serving.')] : [how === 'pct' ? num(pc, 0) + '% of ' + amt(id, DV[id]) + ' is about ' + num(got, dec(got)) + ' ' + NUT[id].unit + '.' : 'One serving has ' + amt(id, one) + '.', num(got, dec(got)) + ' ÷ ' + num(one) + ' = ' + num(n, 2) + (n > 1 ? ' servings.' : ' serving.')] };
      }
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  /* a number however it is typed: "1,280 mg", "56 %", "2 1/2", "½" */
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/−|–/g, '-').replace(/(\d)\s*½/g, '$1.5').replace(/½/g, '0.5').replace(/(\d)\s*¼/g, '$1.25').replace(/¼/g, '0.25').replace(/(\d)\s*¾/g, '$1.75').replace(/¾/g, '0.75').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/^(\d+),(\d{1,2})(?!\d)/, '$1.$2');
    var m = /^(?:about|=|~|≈)?\s*(-?\d+)\s+(\d+)\/(\d+)/.exec(s); if(m && +m[3]) return +m[1] + m[2] / m[3]; m = /^(?:about|=|~|≈)?\s*(-?\d+)\/(\d+)/.exec(s); if(m && +m[2]) return m[1] / m[2];
    m = /^(?:about|=|~|≈)?\s*(-?(?:\d+\.?\d*|\.\d+))\s*(?:%|g|mg|mcg|µg|kcal|cal|calories|servings?|percent|grams?|milligrams?|of.*)?\.?$/i.exec(s); return m ? +m[1] : NaN;
  }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    if(p.type === 'make'){ if(!a) return { blank: true, why: ['Serve some food first.'] }; if(Math.abs(a - p.key) < p.tol) return { ok: true, why: [] }; var got = p.how === 'w' ? num(a * p.food.per, 0) + ' ' + p.food.u : p.how === 'pct' ? num(a * p.food.n[p.nut] / DV[p.nut] * 100, 0) + '%' : num(a * p.food.n[p.nut], 1) + ' ' + NUT[p.nut].unit; return { ok: false, why: ['You served ' + servings(a) + '. That holds ' + got + ', so serve ' + (a < p.key ? 'more.' : 'less.')] }; }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 45.'] };
    if(Math.abs(x - p.key) <= p.tol + 1e-9 || p.alt != null && x >= Math.min(p.key, p.alt) - p.tol - 1e-9 && x <= Math.max(p.key, p.alt) + p.tol + 1e-9) return { ok: true, why: [] };
    if(p.type === 'dv' && Math.abs(x - p.food.pct[p.nut] * p.n) <= 0.51) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(x - m.value) <= Math.max(p.tol * (m.value < p.key / 10 ? 0.05 : 1), Math.abs(m.value) * 0.006); })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x - p.key) <= 2.5 * p.tol) return { ok: false, why: ['Very close. Round only at the end.'] };
    return { ok: false, why: [{ amount: 'Count the servings first, then multiply the label’s number.', dv: 'Amount served, divided by the Daily Value, times 100.', reach: 'Amount wanted, divided by the amount in one serving.', back: 'Percent as a decimal, times the Daily Value.' }[p.type]] };
  }
  M.register('foodLabelLab', { DV: DV, NUT: NUT, MAIN: MAIN, FOODS: FOODS, PAIRS: PAIRS, KINDS: KINDS, TYPES: TYPES, print: print, percent: percent, food: food, serve: serve, weigh: weigh, num: num, amt: amt, servings: servings, says: says, whole: whole, weighSays: weighSays, product: product, generate: generate, readNum: readNum, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
