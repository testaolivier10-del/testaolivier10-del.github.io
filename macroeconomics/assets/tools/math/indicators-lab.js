/* Economic indicators lab model: ApMacroMath.indicatorsLab (docs/apmacro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T3, docs/apmacro-briefs/t3.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmacro-tool-checks/indicators-lab.mjs) and the
   test (scripts/test/apmacro-tool-indicators-lab.test.mjs) run exactly this code.

   Every number comes from ApMacroCalc (calc() below, a recipe each).

   Explore (the page draws these)
     TX                      transactions, each { id, cat, text, why }: cat C, I,
                             G, X, CM (consumption of an import: in C, then
                             subtracted as M), IM (investment in an import),
                             none (not in this year's US GDP)
     economy(r)              8 transactions with amounts, at least one of each
                             spending kind and three that are not counted
     totals(items)           { C, I, G, X, M, NX, gdp } of a list (gdp from
                             ApMacroCalc.gdp)
     BASKET, YEARS, prices(base)  the CPI basket: cost per year, CPI with the
                             chosen base year, inflation, a nominal and real wage
     NOMINAL                 nominal GDP and the deflator: real GDP per year
     JOBS0, EVENTS, jobEvent(st, id), rates(st)   100 adults, the events that
                             move them, and the rates (ApMacroCalc)
   Test yourself: generate(r, ctx, type), types 'gdp-count', 'gdp-calc' (context
   gdp, topic gdp-circular-flow), 'cpi' (prices, price-indices-inflation),
   'real' (real, real-nominal-gdp), 'unemp', 'utype' (jobs, unemployment).
   Every choice step's key is option 0 (the page shuffles). The PPI is never
   calculated (CED 2.4). */
(function(root){
  'use strict';
  var M = root.ApMacroMath;
  if(!M) return;
  function calc(fn){ return M.Calc().evaluate({ fn: fn, args: [].slice.call(arguments, 1) }); }
  function n(x, d){
    var s = M.fixed(Math.abs(x), d == null ? 2 : d).replace(/\.?0+$/, '');
    if(s === '') s = '0';
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (x < 0 && Number(s.replace(/,/g, '')) ? '−' : '') + p.join('.');
  }
  function usd(x, unit){ return (x < 0 ? '−' : '') + '$' + n(Math.abs(x)) + (unit ? ' ' + unit : ''); }
  function money2(x){ return '$' + M.fixed(x, 2); }

  var TYPES = ['gdp-count', 'gdp-calc', 'cpi', 'real', 'unemp', 'utype', 'natural', 'irate'];
  var TITLE = { 'gdp-count': 'What counts in GDP', 'gdp-calc': 'GDP by expenditure', cpi: 'CPI and inflation', real: 'Real versus nominal GDP', unemp: 'Unemployment and participation rates', utype: 'Who counts as unemployed', natural: 'The natural rate and cyclical unemployment', irate: 'Real and nominal interest rates' };
  var CAT = { C: 'Consumption (C)', I: 'Investment (I)', G: 'Government purchases (G)', X: 'Net exports (X − M)', none: 'Not counted in this year\'s US GDP' };
  var CAT_WHY = {
    C: 'Consumption is households buying new final goods and services.',
    I: 'Investment is firms buying new capital (machines, buildings), newly built homes, and goods added to inventories.',
    G: 'Government purchases are goods and services governments buy: salaries, roads, equipment. Transfer payments are not purchases.',
    X: 'Net exports are what the rest of the world buys from US producers minus what the US buys from abroad.',
    none: 'GDP leaves out transfers, financial assets, used goods, intermediate goods, unpaid household work and production in other countries.'
  };

  /* ------------------------------------------------------- transactions */
  var TX = [
    { id: 'fridge', cat: 'C', text: 'A family buys a new refrigerator made in Ohio this year.', why: 'A household buying a new final good: consumption.' },
    { id: 'haircut', cat: 'C', text: 'You pay a barber for a haircut.', why: 'Services count too: a household buying a service is consumption.' },
    { id: 'rent', cat: 'C', text: 'A student pays rent on an apartment.', why: 'Housing services bought by a household: consumption.' },
    { id: 'groceries', cat: 'C', text: 'Households buy groceries at the supermarket.', why: 'Food bought by households is a final good: consumption.' },
    { id: 'dentist', cat: 'C', text: 'A family pays a dentist for a checkup.', why: 'A service bought by a household: consumption.' },
    { id: 'trucks', cat: 'I', text: 'A trucking company buys five new trucks built in the US this year.', why: 'New capital bought by a firm: investment.' },
    { id: 'house', cat: 'I', text: 'A family buys a house that was built this year.', why: 'A newly built home is counted as investment (residential construction), not consumption.', trap: { C: 'A newly built home is the exception: GDP counts it as investment, not consumption.' } },
    { id: 'inventory', cat: 'I', text: 'A furniture maker\'s sofas made this year sit unsold in its warehouse at year end.', why: 'Goods produced but not yet sold are added to inventories, which counts as investment.', trap: { none: 'They were produced in the US this year, so they count: unsold output is inventory investment.' } },
    { id: 'datacenter', cat: 'I', text: 'A tech firm builds a new data center.', why: 'A new building for a business is capital: investment.' },
    { id: 'firefighters', cat: 'G', text: 'A city pays the salaries of its firefighters.', why: 'A government buying workers\' services: government purchases.' },
    { id: 'bridge', cat: 'G', text: 'The state builds a new bridge.', why: 'A government buying a new structure: government purchases.' },
    { id: 'ship', cat: 'G', text: 'The navy buys a new ship from a US shipyard.', why: 'A government buying a new good: government purchases.' },
    { id: 'soybeans', cat: 'X', text: 'A farm in Iowa sells soybeans to a buyer in Japan.', why: 'Made in the US and bought abroad: an export, so it adds to net exports.' },
    { id: 'tourist', cat: 'X', text: 'A tourist from Mexico pays for a hotel stay in Texas.', why: 'A US service bought by a foreign visitor is an export.', trap: { C: 'The buyer is a foreign household, so this is an export, not US consumption.' } },
    { id: 'plane', cat: 'X', text: 'A US aircraft maker sells a new airplane to an airline in India.', why: 'Made in the US and sold abroad: an export.' },
    { id: 'laptops', cat: 'CM', text: 'US households buy new laptops made in China.', why: 'Counted in consumption, then subtracted as an import: it adds nothing to US GDP, because it was not produced here.' },
    { id: 'scanner', cat: 'IM', text: 'A US hospital buys new medical scanners made in Germany.', why: 'Counted in investment, then subtracted as an import: no change in US GDP.' },
    { id: 'socsec', cat: 'none', text: 'The government sends Social Security checks to retirees.', why: 'A transfer payment: nothing is produced in exchange, so it is not a government purchase.', trap: { G: 'Social Security is a transfer payment: the government buys nothing with it, so it is not in G.' } },
    { id: 'ubenefit', cat: 'none', text: 'A laid-off worker receives unemployment benefits.', why: 'A transfer payment: no good or service is produced for it.', trap: { G: 'Unemployment benefits are a transfer payment, not a purchase of a good or service.' } },
    { id: 'stock', cat: 'none', text: 'You buy shares of stock in a company.', why: 'A financial asset changes hands; nothing new is produced.', trap: { I: 'Buying stock is a financial transaction, not investment in the GDP sense (new capital goods).' } },
    { id: 'bond', cat: 'none', text: 'You buy a government savings bond.', why: 'A financial asset, not a good or service.', trap: { I: 'A bond is a financial asset. In GDP, investment means new capital goods.' } },
    { id: 'usedcar', cat: 'none', text: 'You buy a used car from your neighbor.', why: 'The car was counted in GDP the year it was made; reselling it produces nothing new.', trap: { C: 'A used car was counted when it was new. Only new production counts.' } },
    { id: 'flour', cat: 'none', text: 'A bakery buys flour to bake the bread it sells.', why: 'An intermediate good: its value is already in the price of the bread, so counting it would count it twice.', trap: { I: 'Flour used up in the bread is an intermediate good, not capital: counting it would double-count.' } },
    { id: 'cooking', cat: 'none', text: 'A parent cooks dinner at home for the family.', why: 'Unpaid household work is not bought or sold, so GDP leaves it out.' },
    { id: 'mexico', cat: 'none', text: 'A US-owned factory in Mexico makes cars sold in Mexico.', why: 'GDP counts production inside the country: these cars are in Mexico\'s GDP.', trap: { X: 'Nothing crosses the border from the US: the cars are made and sold in Mexico.' } }
  ];
  var byCat = function(c){ return TX.filter(function(t){ return t.cat === c; }); };
  // whole $10 billion amounts, so the Explore jars draw exactly one coin per $10 billion (review must fix 1)
  var AMT = { C: [40, 60, 80, 120], I: [30, 40, 50, 70], G: [20, 30, 40, 50], X: [20, 30, 40], CM: [10, 20, 30], IM: [10, 20], none: [10, 20, 30, 50] };

  function economy(r){
    var pick = function(cat){ return r.pick(byCat(cat)); };
    var list = [pick('C'), pick('C'), pick('I'), pick('G'), pick('X'), r() < 0.5 ? pick('CM') : pick('IM')];
    var nones = M.shuffle(r, byCat('none')).slice(0, 3);
    list = list.concat(nones);
    var seen = {};
    list = list.filter(function(t){ if(seen[t.id]) return false; seen[t.id] = 1; return true; });
    return M.shuffle(r, list).map(function(t){ return { id: t.id, cat: t.cat, text: t.text, why: t.why, amt: r.pick(AMT[t.cat]) }; });
  }
  function totals(items){
    var s = { C: 0, I: 0, G: 0, X: 0, M: 0, none: 0 };
    items.forEach(function(t){
      if(t.cat === 'CM'){ s.C += t.amt; s.M += t.amt; }
      else if(t.cat === 'IM'){ s.I += t.amt; s.M += t.amt; }
      else s[t.cat] += t.amt;
    });
    s.NX = calc('netExports', s.X, s.M);
    s.gdp = calc('gdp', s.C, s.I, s.G, s.X, s.M);
    return s;
  }

  /* ------------------------------------------------------------- prices */
  var YEARS = [2021, 2022, 2023, 2024, 2025];
  var BASKET = [
    { id: 'pizza', name: 'Pizzas', q: 10, p: [10, 10.5, 11, 12, 12.5] },
    { id: 'movie', name: 'Movie tickets', q: 4, p: [12, 12, 13, 13.5, 14] },
    { id: 'gas', name: 'Gallons of gas', q: 20, p: [3, 3.5, 3.2, 3.8, 4] }
  ];
  var WAGE = [15, 16, 17.5, 18, 19.5];
  function prices(baseIdx){
    var cost = YEARS.map(function(_, i){ return calc('add', calc('mul', BASKET[0].q, BASKET[0].p[i]), calc('mul', BASKET[1].q, BASKET[1].p[i]), calc('mul', BASKET[2].q, BASKET[2].p[i])); });
    var cpi = cost.map(function(c){ return calc('cpi', c, cost[baseIdx]); });
    var infl = cpi.map(function(c, i){ return i ? calc('inflation', cpi[i - 1], c) : null; });
    var real = WAGE.map(function(w, i){ return calc('realValue', w, cpi[i]); });
    return { cost: cost, cpi: cpi, infl: infl, wage: WAGE.slice(), realWage: real, base: baseIdx };
  }
  var NOMINAL = { gdp: [1000, 1080, 1150, 1180, 1300], deflator: [100, 104, 110, 115, 118] };
  function realGdp(){
    var real = NOMINAL.gdp.map(function(g, i){ return calc('realValue', g, NOMINAL.deflator[i]); });
    return { nominal: NOMINAL.gdp.slice(), deflator: NOMINAL.deflator.slice(), real: real,
      gNom: real.map(function(_, i){ return i ? calc('growth', NOMINAL.gdp[i - 1], NOMINAL.gdp[i]) : null; }),
      gReal: real.map(function(r, i){ return i ? calc('growth', real[i - 1], r) : null; }),
      infl: real.map(function(_, i){ return i ? calc('inflation', NOMINAL.deflator[i - 1], NOMINAL.deflator[i]) : null; }) };
  }

  /* --------------------------------------------------------------- jobs */
  // 100 adults (each dot about 2.6 million people).
  var JOBS0 = { E: 62, uF: 2, uS: 1, uC: 0, nRet: 19, nStu: 10, nOth: 6, nDis: 0 };
  var GROUPS = [
    { id: 'E', name: 'Employed', lf: 1 }, { id: 'uF', name: 'Unemployed: frictional', lf: 1, u: 1 }, { id: 'uS', name: 'Unemployed: structural', lf: 1, u: 1 },
    { id: 'uC', name: 'Unemployed: cyclical', lf: 1, u: 1 }, { id: 'nDis', name: 'Discouraged workers (not in the labor force)' },
    { id: 'nRet', name: 'Retired' }, { id: 'nStu', name: 'Full-time students' }, { id: 'nOth', name: 'Others not looking (caring for family, ...)' }
  ];
  var EVENTS = [
    { id: 'recession', name: 'A recession hits', moves: [['E', 'uC', 4]], say: 'Spending falls and firms lay off workers: cyclical unemployment rises.' },
    { id: 'recovery', name: 'The economy recovers', moves: [['uC', 'E', 99]], say: 'Spending recovers and laid-off workers are rehired: cyclical unemployment goes back to zero.' },
    { id: 'grads', name: 'Students start job hunting', moves: [['nStu', 'uF', 2]], say: 'New graduates join the labor force and search: frictional unemployment rises, and so does the labor force.' },
    { id: 'hired', name: 'Job seekers find matches', moves: [['uF', 'E', 2]], say: 'Searchers find jobs that fit: frictional unemployment falls.' },
    { id: 'automation', name: 'Factories automate', moves: [['E', 'uS', 2]], say: 'Some skills are no longer needed: structural unemployment rises, and the natural rate with it.' },
    { id: 'retrain', name: 'Workers retrain', moves: [['uS', 'E', 2]], say: 'Workers learn the skills employers want: structural unemployment falls.' },
    { id: 'giveup', name: 'Some job seekers give up', moves: [['uC', 'nDis', 2], ['uS', 'nDis', 2], ['uF', 'nDis', 2]], say: 'Discouraged workers stop looking, so they leave the labor force: the unemployment rate falls even though no one found a job.' },
    { id: 'retire', name: 'Workers retire', moves: [['E', 'nRet', 3]], say: 'Retirees leave the labor force: participation falls; the same number of unemployed is now a slightly larger share.' }
  ];
  function jobEvent(st, id){
    var ev = EVENTS.filter(function(e){ return e.id === id; })[0], s = {}, moved = 0;
    for(var k in st) s[k] = st[k];
    if(!ev) return { st: s, moved: 0 };
    var budget = ev.id === 'giveup' ? 2 : Infinity;
    ev.moves.forEach(function(m){ var k = Math.min(m[2], s[m[0]], budget - moved); if(k > 0){ s[m[0]] -= k; s[m[1]] += k; moved += k; } });
    return { st: s, moved: moved, say: ev.say };
  }
  function rates(st){
    var U = st.uF + st.uS + st.uC, lf = calc('laborForce', st.E, U), adults = 100;
    var u = calc('unemploymentRate', U, lf), lfpr = calc('participationRate', lf, adults);
    var nat = calc('naturalRate', calc('pct', st.uF, lf), calc('pct', st.uS, lf));
    return { U: U, lf: lf, adults: adults, u: u, lfpr: lfpr, natural: nat, cyclical: calc('cyclicalRate', u, nat), nilf: calc('sub', adults, lf) };
  }

  /* ----------------------------------------------------------- problems */
  function num(key, label, answer, mistakes, o){
    o = o || {};
    var d = o.d == null ? 2 : o.d, abs = d === 1 ? 0.06 : d === 0 ? 0.5 : 0.006;
    var s = { key: key, kind: 'num', label: label, practice: o.practice || '3.A', level: o.level || 'apply', cell: M.cell(answer, 0.002, mistakes || [], abs), d: d };
    if(o.hint) s.hint = o.hint;
    if(o.unit) s.unit = o.unit;
    return s;
  }
  function choice(key, label, options, why, o){
    o = o || {};
    return { key: key, kind: 'choice', label: label, options: options, why: why, correct: 0, practice: o.practice || '2.A', level: o.level || 'apply' };
  }
  function table(caption, head, rows){
    return '<table class="ind-tbl"><caption>' + caption + '</caption><thead><tr>' + head.map(function(h, i){ return '<th scope="col"' + (i ? ' class="r"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r){ return '<tr>' + r.map(function(c, i){ return i ? '<td class="r">' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  function genCalc(r){
    var C = r.pick([600, 700, 800, 900, 1200]), I = r.pick([150, 200, 250, 300]), G = r.pick([200, 250, 300, 350]);
    var X = r.pick([80, 100, 120, 150]), Mi = r.pick([90, 110, 130, 160, 180]), T = r.pick([60, 90, 120, 150]), S = r.pick([40, 70, 100]);
    if(Mi === X) Mi += 20;
    var nx = calc('netExports', X, Mi), gdp = calc('gdp', C, I, G, X, Mi);
    var rows = M.shuffle(r, [
      ['Consumption', usd(C)], ['Investment', usd(I)], ['Government purchases', usd(G)], ['Exports', usd(X)], ['Imports', usd(Mi)],
      ['Government transfer payments', usd(T)], ['Purchases of stocks and bonds', usd(S)]
    ]);
    var fig = table('This year, in billions of dollars', ['Item', 'Amount'], rows);
    var steps = [
      num('nx', 'Net exports (a deficit is negative)', nx, [
        { value: calc('sub', Mi, X), why: 'You subtracted the wrong way. Net exports are exports minus imports, X − M.' },
        { value: calc('add', X, Mi), why: 'Imports are subtracted: net exports are X − M.' }
      ], { unit: 'billion dollars', practice: '3.A' }),
      num('gdp', 'GDP by the expenditure approach', gdp, [
        { value: calc('add', C, I, G, X, Mi), why: 'You added imports. Imports were produced abroad, so subtract them: C + I + G + (X − M).' },
        { value: calc('add', C, I, G, X), why: 'You left imports in. Use net exports, X − M, not exports alone.' },
        { value: calc('add', gdp, T), why: 'Transfer payments buy nothing new, so they are not in GDP (and not in G).' },
        { value: calc('add', gdp, T, S), why: 'Transfers and stock or bond purchases produce nothing new: leave both out.' },
        { value: calc('add', gdp, S), why: 'Buying stocks and bonds is a financial transaction, not investment in new capital: leave it out.' }
      ], { unit: 'billion dollars', practice: '3.A', level: 'analyze' })
    ];
    return { type: 'gdp-calc', fig: { html: fig }, values: { C: C, I: I, G: G, X: X, M: Mi, T: T, S: S, nx: nx, gdp: gdp }, text: '<p>Use the table to find net exports and GDP for this economy.</p>', steps: steps,
      solution: [
        'Net exports = X − M = ' + usd(X) + ' − ' + usd(Mi) + ' = <b>' + usd(nx, 'billion') + '</b>.',
        'GDP = C + I + G + (X − M) = ' + usd(C) + ' + ' + usd(I) + ' + ' + usd(G) + ' + (' + usd(nx) + ') = <b>' + usd(gdp, 'billion') + '</b>.',
        'Left out: transfer payments (' + usd(T) + ' billion) and stock and bond purchases (' + usd(S) + ' billion). Neither pays for new production.'
      ] };
  }

  var GOODS = [
    { name: 'Sandwiches', q: [5, 10, 20], p: [4, 5, 6, 8] }, { name: 'Bus rides', q: [10, 20, 40], p: [1, 1.5, 2, 2.5] },
    { name: 'Shirts', q: [2, 3, 4], p: [10, 12, 15, 20] }, { name: 'Phone plans', q: [1, 2], p: [30, 40, 50] },
    { name: 'Books', q: [2, 4, 5], p: [8, 10, 12, 15] }, { name: 'Gallons of milk', q: [4, 8, 10], p: [3, 3.5, 4] }
  ];
  function genCpi(r){
    var goods = M.shuffle(r, GOODS).slice(0, 3).map(function(g){
      var p0 = r.pick(g.p), up1 = r.pick([1, 1.05, 1.1, 1.2, 1.25]), up2 = r.pick([0.95, 1, 1.05, 1.1, 1.2, 1.25, 1.5]);
      return { name: g.name, q: r.pick(g.q), p: [p0, M.round(p0 * up1, 2), M.round(p0 * up1 * up2, 2)] };
    });
    var cost = [0, 1, 2].map(function(i){ return calc('add', calc('mul', goods[0].q, goods[0].p[i]), calc('mul', goods[1].q, goods[1].p[i]), calc('mul', goods[2].q, goods[2].p[i])); });
    if(cost[1] === cost[0] || cost[2] === cost[1]) return genCpi(r);
    var y0 = r.pick([2019, 2020, 2021, 2022]), Y = [y0, y0 + 1, y0 + 2];
    var cpi1 = calc('cpi', cost[1], cost[0]), cpi2 = calc('cpi', cost[2], cost[0]), infl = calc('inflation', cpi1, cpi2);
    var fig = table('A typical basket (' + Y[0] + ' is the base year)', ['Good', 'Quantity', 'Price ' + Y[0], 'Price ' + Y[1], 'Price ' + Y[2]],
      goods.map(function(g){ return [g.name, String(g.q), money2(g.p[0]), money2(g.p[1]), money2(g.p[2])]; }));
    var steps = [
      num('cost', 'The cost of the basket in ' + Y[0], cost[0], [
        { value: calc('add', goods[0].p[0], goods[1].p[0], goods[2].p[0]), why: 'You added the prices. The basket cost is each price times its quantity, added up.' }
      ], { unit: 'dollars', practice: '3.A' }),
      num('cpi1', 'The CPI in ' + Y[1], cpi1, [
        { value: calc('sub', cpi1, 100), why: 'That is the percent change since the base year. The CPI itself is (cost this year ÷ cost in the base year) × 100.' },
        { value: calc('div', cost[1], cost[0]), why: 'Multiply the ratio by 100: the CPI is an index with the base year at 100.' },
        { value: calc('cpi', cost[0], cost[1]), why: 'The ratio is upside down. Divide the cost this year by the cost in the base year.' }
      ], { d: 1, practice: '3.A' }),
      num('cpi2', 'The CPI in ' + Y[2], cpi2, [
        { value: calc('sub', cpi2, 100), why: 'That is the percent change since the base year. The CPI is (cost this year ÷ base-year cost) × 100.' },
        { value: calc('cpi', cost[2], cost[1]), why: 'Divide by the cost in the base year, ' + Y[0] + ', not the year before.' }
      ], { d: 1, practice: '3.A' }),
      num('infl', 'The inflation rate from ' + Y[1] + ' to ' + Y[2], infl, [
        { value: calc('sub', cpi2, cpi1), why: 'That is the change in index points. Inflation is a percent: divide the change by the earlier CPI, then × 100.' },
        { value: calc('mul', calc('div', calc('sub', cpi2, cpi1), cpi2), 100), why: 'Divide by the earlier year\'s CPI (' + n(cpi1, 1) + '), not the later one.' },
        { value: calc('sub', cpi2, 100), why: 'That is the inflation since the base year. From ' + Y[1] + ' to ' + Y[2] + ', start from ' + Y[1] + '\'s CPI.' }
      ], { d: 1, unit: '%', practice: '3.C', level: 'analyze', hint: 'Inflation = (new CPI − old CPI) ÷ old CPI × 100' })
    ];
    return { type: 'cpi', fig: { html: fig }, values: { goods: goods, cost: cost, cpi1: cpi1, cpi2: cpi2, infl: infl, years: Y }, text: '<p>Use the basket in the table to find the CPI and the inflation rate.</p>', steps: steps,
      solution: [
        'Basket cost = Σ quantity × price: ' + Y[0] + ' <b>' + money2(cost[0]) + '</b>, ' + Y[1] + ' ' + money2(cost[1]) + ', ' + Y[2] + ' ' + money2(cost[2]) + '.',
        'CPI = cost ÷ base-year cost × 100: ' + Y[1] + ' ' + money2(cost[1]) + ' ÷ ' + money2(cost[0]) + ' × 100 = <b>' + n(cpi1, 1) + '</b>; ' + Y[2] + ' <b>' + n(cpi2, 1) + '</b>. The base year is 100.',
        'Inflation = (' + n(cpi2, 1) + ' − ' + n(cpi1, 1) + ') ÷ ' + n(cpi1, 1) + ' × 100 = <b>' + n(infl, 1) + '%</b>' + (infl < 0 ? ' (deflation: the price level fell).' : '.')
      ] };
  }

  function genReal(r){
    var variant = r() < 0.6 ? 'deflate' : 'deflator', y0 = r.pick([2018, 2020, 2022]);
    if(variant === 'deflate'){
      var d1 = r.pick([100, 105, 110, 120, 125]), d2 = calc('add', d1, r.pick([2, 4, 5, 8, 10]));
      var g1 = r.pick([800, 1000, 1200, 1500, 2000]), g2 = calc('mul', g1, r.pick([1.02, 1.05, 1.08, 1.1, 1.12, 1.15]));
      var r1 = calc('realValue', g1, d1), r2 = calc('realValue', g2, d2), gr = calc('growth', r1, r2);
      var fig = table('Nominal GDP and the GDP deflator (the base year has a deflator of 100)', ['Year', 'Nominal GDP', 'GDP deflator'], [[String(y0), usd(g1) + ' billion', n(d1)], [String(y0 + 1), usd(g2) + ' billion', n(d2)]]);
      var steps = [
        num('r2', 'Real GDP in ' + (y0 + 1), r2, [
          { value: calc('div', calc('mul', g2, d2), 100), why: 'You multiplied by the deflator. To remove price changes, divide: real GDP = nominal GDP ÷ deflator × 100.' },
          { value: calc('div', g2, d2), why: 'Multiply by 100 too: the deflator is an index with the base year at 100.' },
          { value: g2, why: 'That is nominal GDP. Real GDP removes the price change: divide by the deflator, × 100.' }
        ], { unit: 'billion dollars', practice: '3.A' }),
        num('gr', 'The growth rate of real GDP from ' + y0 + ' to ' + (y0 + 1), gr, [
          { value: calc('growth', g1, g2), why: 'That is nominal GDP growth. Real growth uses real GDP in both years, so price changes are left out.' },
          { value: calc('sub', calc('growth', g1, g2), calc('inflation', d1, d2)), why: 'Close, but subtracting inflation from nominal growth is only an estimate. Compute real GDP in both years and take the percent change.' },
          { value: calc('sub', r2, r1), why: 'That is the change in billions. A growth rate is a percent: divide by the first year\'s real GDP, × 100.' }
        ], { d: 1, unit: '%', practice: '3.C', level: 'analyze' })
      ];
      return { type: 'real', fig: { html: fig }, values: { variant: variant, g1: g1, g2: g2, d1: d1, d2: d2, r1: r1, r2: r2, gr: gr }, text: '<p>Use nominal GDP and the GDP deflator to find real GDP and real growth.</p>', steps: steps,
        solution: [
          'Real GDP = nominal ÷ deflator × 100. ' + y0 + ': ' + usd(g1) + ' ÷ ' + n(d1) + ' × 100 = ' + usd(r1) + ' billion; ' + (y0 + 1) + ': ' + usd(g2) + ' ÷ ' + n(d2) + ' × 100 = <b>' + usd(r2, 'billion') + '</b>.',
          'Real growth = (' + usd(r2) + ' − ' + usd(r1) + ') ÷ ' + usd(r1) + ' × 100 = <b>' + n(gr, 1) + '%</b>, against ' + n(calc('growth', g1, g2), 1) + '% nominal growth: the rest was rising prices.'
        ] };
    }
    var real = r.pick([800, 1000, 1200, 1600, 2000]), defl = r.pick([104, 105, 108, 110, 112, 115, 120, 125]), nom = calc('nominalValue', real, defl);
    var dPrev = calc('sub', defl, r.pick([2, 3, 4, 5]));
    var defCalc = calc('deflator', nom, real), infl = calc('inflation', dPrev, defCalc);
    var fig2 = table(String(y0 + 1) + ', in billions of dollars', ['Measure', 'Value'], [['Nominal GDP', usd(nom)], ['Real GDP (base-year prices)', usd(real)], ['GDP deflator in ' + y0, n(dPrev)]]);
    var steps2 = [
      num('defl', 'The GDP deflator in ' + (y0 + 1), defCalc, [
        { value: calc('deflator', real, nom), why: 'The ratio is upside down. The deflator is nominal GDP ÷ real GDP × 100.' },
        { value: calc('div', nom, real), why: 'Multiply by 100: the deflator is an index, with the base year at 100. It is not a percent or a dollar amount.' },
        { value: calc('sub', defCalc, 100), why: 'That is the percent change since the base year, not the deflator itself.' }
      ], { d: 1, practice: '3.A' }),
      num('infl', 'The inflation rate from ' + y0 + ' to ' + (y0 + 1) + ', measured by the deflator', infl, [
        { value: calc('sub', defCalc, dPrev), why: 'That is the change in index points. Divide by the earlier deflator, × 100.' },
        { value: calc('sub', defCalc, 100), why: 'That is the change since the base year, not from ' + y0 + '.' }
      ], { d: 1, unit: '%', practice: '3.C', level: 'analyze' })
    ];
    return { type: 'real', fig: { html: fig2 }, values: { variant: variant, nom: nom, real: real, dPrev: dPrev, defl: defCalc, infl: infl }, text: '<p>Use nominal and real GDP to find the GDP deflator and the inflation rate it shows.</p>', steps: steps2,
      solution: [
        'Deflator = nominal ÷ real × 100 = ' + usd(nom) + ' ÷ ' + usd(real) + ' × 100 = <b>' + n(defCalc, 1) + '</b> (an index: no % sign, no dollars).',
        'Inflation = (' + n(defCalc, 1) + ' − ' + n(dPrev, 1) + ') ÷ ' + n(dPrev, 1) + ' × 100 = <b>' + n(infl, 1) + '%</b>.'
      ] };
  }

  function genUnemp(r){
    var E = r.pick([140, 150, 155, 160, 170]), U = r.pick([5, 6, 8, 9, 10, 12]), Ret = r.pick([40, 45, 50, 55]), Stu = r.pick([15, 20, 25]), D = r.pick([1, 2, 3, 4]);
    var adults = calc('add', E, U, Ret, Stu, D), lf = calc('laborForce', E, U), u = calc('unemploymentRate', U, lf), lfpr = calc('participationRate', lf, adults);
    var fig = table('Adults 16 and over, in millions', ['Group', 'People'], [
      ['Employed (full or part time)', n(E)], ['Without a job and looking for work', n(U)], ['Retired', n(Ret)], ['Full-time students, not looking', n(Stu)], ['Want a job but stopped looking (discouraged)', n(D)]
    ]);
    var steps = [
      num('lf', 'The labor force', lf, [
        { value: calc('add', E, U, D), why: 'Discouraged workers stopped looking, so they are not in the labor force. Labor force = employed + unemployed.' },
        { value: E, why: 'The labor force also includes the unemployed: people without a job who are looking.' },
        { value: adults, why: 'That is every adult. Retirees, students and discouraged workers are not in the labor force.' }
      ], { unit: 'million people', practice: '3.A' }),
      num('u', 'The unemployment rate', u, [
        { value: calc('pct', U, adults), why: 'Divide by the labor force, not by every adult: unemployed ÷ labor force × 100.' },
        { value: calc('pct', calc('add', U, D), calc('add', lf, D)), why: 'Discouraged workers are not counted as unemployed: they are out of the labor force.' },
        { value: calc('pct', U, E), why: 'Divide by the whole labor force (employed + unemployed), not by the employed alone.' }
      ], { d: 1, unit: '%', practice: '3.A' }),
      num('lfpr', 'The labor force participation rate', lfpr, [
        { value: calc('pct', E, adults), why: 'Participation counts the whole labor force, the unemployed too: labor force ÷ adult population × 100.' },
        { value: calc('pct', calc('add', lf, D), adults), why: 'Discouraged workers are not in the labor force.' },
        { value: calc('sub', 100, u), why: 'That is 100 minus the unemployment rate. Participation is labor force ÷ adult population × 100.' }
      ], { d: 1, unit: '%', practice: '3.A' })
    ];
    return { type: 'unemp', fig: { html: fig }, values: { E: E, U: U, Ret: Ret, Stu: Stu, D: D, adults: adults, lf: lf, u: u, lfpr: lfpr }, text: '<p>Use the table to find the labor force, the unemployment rate and the participation rate.</p>', steps: steps,
      solution: [
        'Labor force = employed + unemployed = ' + n(E) + ' + ' + n(U) + ' = <b>' + n(lf) + ' million</b>. Retirees, students and discouraged workers are outside it.',
        'Unemployment rate = ' + n(U) + ' ÷ ' + n(lf) + ' × 100 = <b>' + n(u, 1) + '%</b>.',
        'Participation rate = ' + n(lf) + ' ÷ ' + n(adults) + ' × 100 = <b>' + n(lfpr, 1) + '%</b> (the adult population is everyone in the table, ' + n(adults) + ' million).'
      ] };
  }

  /* ---------------------------------------- what counts in GDP (tools v2 depth pass) */
  /* Each transaction kind is a template with its own words, so a student sorting "used goods" meets a new one each
     time (a car from a neighbor, a textbook from a senior, a guitar online, a 1995 house), and every option names
     the reason, not just "not counted": where it goes (C, I, G, exports, an import) or why GDP leaves it out (used,
     transfer, financial, intermediate, unpaid home work, made abroad). An import and "made in another country" are
     never offered together (both describe a good made abroad), nor two answers that could both be argued. */
  var WHY2 = {
    C: 'Consumption (C)', I: 'Investment (I)', G: 'Government purchases (G)', X: 'An export: adds to net exports',
    M: 'An import: in C or I, then subtracted as M',
    used: 'Not counted: a used good', transfer: 'Not counted: a transfer payment', fin: 'Not counted: a financial transaction',
    inter: 'Not counted: an intermediate good', home: 'Not counted: unpaid work at home', abroad: 'Not counted: made in another country'
  };
  var COUNTED = ['C', 'I', 'G', 'X', 'M'], LEFT_OUT = ['used', 'transfer', 'fin', 'inter', 'home', 'abroad'];
  var EXPLAIN2 = {
    C: 'Consumption is households buying new final goods and services made this year.',
    I: 'Investment is firms buying new capital (machines, buildings), newly built homes, and output added to inventories.',
    G: 'Government purchases are goods and services a government buys: salaries, roads, equipment. Transfers are not purchases.',
    X: 'An export is made here and bought by someone abroad: it adds to net exports, X − M.',
    M: 'An import is counted where it is bought (C or I) and subtracted as M, so GDP, which counts only what is made here, does not change.',
    used: 'A used good was counted the year it was made; selling it again makes nothing new.',
    transfer: 'A transfer payment buys nothing: no good or service is produced for it.',
    fin: 'Buying stocks, bonds or other financial assets moves ownership; nothing new is produced.',
    inter: 'An intermediate good is used up making another good, whose price already includes it; counting both would count it twice.',
    home: 'Unpaid work at home is not bought or sold, so GDP leaves it out.',
    abroad: 'GDP counts production inside the country, whoever owns the factory.'
  };
  var CT = [
    { k: 'C', t: 'A family buys a new {item} made in {state} this year.', w: { item: ['refrigerator', 'sofa', 'bicycle', 'television', 'washing machine', 'mattress'], state: ['Ohio', 'Texas', 'Michigan', 'Georgia', 'Oregon'] } },
    { k: 'C', t: 'You pay a {who} for {what}.', w: { pair: [['barber', 'a haircut'], ['dentist', 'a checkup'], ['plumber', 'fixing your sink'], ['tutor', 'a math lesson'], ['mechanic', 'an oil change']] } },
    { k: 'C', t: 'A student pays rent on an apartment in {city}.', w: { city: ['Denver', 'Boston', 'Austin', 'Fresno', 'Tampa'] } },
    { k: 'C', t: 'Households buy {food} at the supermarket.', w: { food: ['groceries', 'fresh fruit', 'bread and milk', 'frozen dinners'] } },
    { k: 'I', t: 'A {firm} buys {n} new {cap} built in the US this year.', w: { pair: [['trucking company', 'trucks'], ['bakery', 'ovens'], ['farm', 'tractors'], ['print shop', 'printing presses'], ['taxi company', 'cars']], n: ['three', 'five', 'six', 'ten'] } },
    { k: 'I', t: 'A family buys a house that was built this year in {city}.', trap: { C: 'A newly built home is the exception: GDP counts it as investment, not consumption.', used: 'The house is new: it was built this year, so it counts.' }, w: { city: ['Denver', 'Boston', 'Austin', 'Fresno', 'Tampa'] } },
    { k: 'I', t: 'A {maker}\'s {goods} made this year sit unsold in its warehouse at year end.', trap: { used: 'They were made this year and never sold: unsold output is added to inventories, which counts as investment.', inter: 'They are finished goods, not inputs: unsold output is inventory investment.' }, w: { pair: [['furniture maker', 'sofas'], ['bike maker', 'bicycles'], ['toy maker', 'toys'], ['shoe maker', 'shoes']] } },
    { k: 'I', t: 'A {firm} builds a new {bld}.', w: { pair: [['tech firm', 'data center'], ['grocery chain', 'warehouse'], ['carmaker', 'factory'], ['hotel chain', 'hotel']] } },
    { k: 'G', t: 'A {gov} pays the salaries of its {jobs}.', trap: { transfer: 'Salaries pay for work done: the government buys a service, so it is a purchase, not a transfer.' }, w: { gov: ['city', 'town', 'county', 'state'], jobs: ['firefighters', 'teachers', 'police officers', 'park rangers'] } },
    { k: 'G', t: 'The state builds a new {thing}.', w: { thing: ['bridge', 'highway', 'school', 'courthouse'] } },
    { k: 'G', t: 'The navy buys a new {ship} from a US shipyard.', w: { ship: ['ship', 'submarine', 'patrol boat'] } },
    { k: 'X', t: 'A farm in {farm} sells {crop} to a buyer in {country}.', w: { farm: ['Iowa', 'Kansas', 'Nebraska'], crop: ['soybeans', 'wheat', 'corn'], country: ['Japan', 'Mexico', 'Egypt', 'Korea'] } },
    { k: 'X', t: 'A tourist from {country} pays for a hotel stay in {city}.', trap: { C: 'The buyer is a foreign household, so this is an export, not US consumption.' }, w: { country: ['Mexico', 'France', 'Brazil', 'India'], city: ['Texas', 'Florida', 'New York', 'California'] } },
    { k: 'X', t: 'A US aircraft maker sells a new airplane to an airline in {country}.', w: { country: ['India', 'Chile', 'Kenya', 'Poland'] } },
    { k: 'M', t: 'US households buy new {good} made in {country}.', trap: { C: 'It is counted in consumption, but it was made abroad, so it is also subtracted as an import: GDP does not change.' }, w: { good: ['laptops', 'phones', 'sneakers', 'toys'], country: ['China', 'Vietnam', 'Korea', 'Mexico'] } },
    { k: 'M', t: 'A US {firm} buys new {cap} made in {country}.', trap: { I: 'It is counted in investment, but it was made abroad, so it is also subtracted as an import: GDP does not change.' }, w: { pair: [['hospital', 'medical scanners'], ['factory', 'robots'], ['airline', 'jets']], country: ['Germany', 'Japan', 'France'] } },
    { k: 'used', t: 'You buy a {thing} that {seller} bought new {yrs} years ago.', trap: { C: 'It was counted when it was new. Only new production counts.' }, w: { pair: [['car', 'your neighbor'], ['textbook', 'an older student'], ['guitar', 'an online seller'], ['bike', 'a coworker']], yrs: ['two', 'three', 'five'] } },
    { k: 'used', t: 'A family buys a house built in {year} from its owner.', trap: { I: 'Only newly built homes are investment. This house was counted in GDP the year it was built.' }, w: { year: ['1995', '1980', '2008', '1972'] } },
    { k: 'transfer', t: 'The government sends {pay} to {whom}.', trap: { G: 'This is a transfer payment: the government buys no good or service with it, so it is not in G.' }, w: { pair: [['Social Security checks', 'retirees'], ['unemployment benefits', 'laid-off workers'], ['food assistance', 'low-income families'], ['disability payments', 'disabled workers']] } },
    { k: 'transfer', t: 'A grandparent gives a grandchild ${amt} for a birthday.', trap: { C: 'The gift buys nothing: it is a private transfer. If the grandchild later buys something new, that purchase counts.' }, w: { amt: ['50', '100', '200'] } },
    { k: 'fin', t: 'You buy {asset}.', trap: { I: 'In GDP, investment means new capital goods. This is a financial asset changing hands.' }, w: { asset: ['shares of stock in a company', 'a government savings bond', 'a corporate bond', 'shares of a mutual fund'] } },
    { k: 'inter', t: 'A {firm} buys {input} to make the {out} it sells this year.', trap: { I: 'The input is used up in the final good, not kept as capital: counting it would count it twice.', C: 'A firm, not a household, buys it, and it ends up inside another good: counting it would count it twice.' }, w: { pair: [['bakery', 'flour', 'bread'], ['carmaker', 'steel', 'cars'], ['pizza shop', 'cheese', 'pizzas'], ['furniture maker', 'wood', 'tables']] } },
    { k: 'home', t: '{who} for the family, and no one is paid for it.', trap: { C: 'Nothing is bought or sold, so GDP leaves it out.' }, w: { who: ['A parent cooks dinner', 'A teenager babysits a younger brother', 'A parent mows the lawn', 'A grandparent sews new curtains'] } },
    { k: 'abroad', t: 'A US-owned {plant} in {country} makes {goods} sold in {country}.', trap: { X: 'Nothing crosses the US border: it is made and sold abroad, so it is in that country\'s GDP.', I: 'The plant and its output are abroad: GDP counts production inside the country.' }, w: { pair: [['car plant', 'cars'], ['drug factory', 'medicine'], ['clothing factory', 'shirts']], country: ['Mexico', 'Ireland', 'Vietnam'] } }
  ];
  function fillTx(r, tpl){
    var w = tpl.w || {}, v = {};
    Object.keys(w).forEach(function(k){ var x = r.pick(w[k]); if(k === 'pair'){ var names = { C: ['who', 'what'], I: tpl.t.indexOf('{bld}') > -1 ? ['firm', 'bld'] : tpl.t.indexOf('{goods}') > -1 ? ['maker', 'goods'] : ['firm', 'cap'], M: ['firm', 'cap'], used: ['thing', 'seller'], transfer: ['pay', 'whom'], inter: ['firm', 'input', 'out'], abroad: ['plant', 'goods'] }[tpl.k]; names.forEach(function(nm, i){ v[nm] = x[i]; }); } else v[k] = x; });
    return tpl.t.replace(/\{(\w+)\}/g, function(m, k){ return v[k] != null ? v[k] : m; });
  }
  /* the four options of a step: two answers where it is counted, two where it is not, the key among them, the
     traps first, never an import beside "made in another country" */
  function optsFor(r, key, tpl){
    var traps = Object.keys(tpl.trap || {}), keyIn = COUNTED.indexOf(key) > -1;
    // pairs that could both be argued are never offered together: an import and "made in another country"; a
    // transfer and "a financial transaction" (some texts file transfers as purely financial; review must fix 2)
    var ok = function(c){ return c !== key && !((key === 'M' && c === 'abroad') || (key === 'abroad' && c === 'M') || (key === 'transfer' && c === 'fin') || (key === 'fin' && c === 'transfer')); };
    var pickFrom = function(list, n, have){ var a = M.shuffle(r, list.filter(function(c){ return ok(c) && have.indexOf(c) < 0; })); return a.slice(0, n); };
    var have = [key], tc = traps.filter(function(c){ return ok(c) && COUNTED.indexOf(c) > -1; }), tl = traps.filter(function(c){ return ok(c) && LEFT_OUT.indexOf(c) > -1; });
    var needIn = keyIn ? 1 : 2, needOut = keyIn ? 2 : 1;
    var cin = tc.slice(0, needIn); cin = cin.concat(pickFrom(COUNTED, needIn - cin.length, have.concat(cin)));
    var cout = tl.slice(0, needOut); cout = cout.concat(pickFrom(LEFT_OUT, needOut - cout.length, have.concat(cin, cout)));
    return [key].concat(cin, cout);
  }
  function genCount(r){
    var kinds = M.shuffle(r, COUNTED.concat(LEFT_OUT)).slice(0, 3), picks = kinds.map(function(k){ var tpl = r.pick(CT.filter(function(t){ return t.k === k; })); return { tpl: tpl, text: fillTx(r, tpl) }; });
    var steps = picks.map(function(pk, i){
      var key = pk.tpl.k, opts = optsFor(r, key, pk.tpl);
      return choice('t' + (i + 1), '“' + pk.text + '” How does GDP treat it?', opts.map(function(c){ return WHY2[c]; }),
        opts.map(function(c, j){ return j === 0 ? 'Right. ' + EXPLAIN2[key] : ((pk.tpl.trap && pk.tpl.trap[c]) || 'Not here. ' + EXPLAIN2[key]); }), { practice: '2.A' });
    });
    return { type: 'gdp-count', values: { kinds: kinds, texts: picks.map(function(p){ return p.text; }) }, text: '<p>GDP = C + I + G + (X − M), for what this economy produces this year. Sort each one below.</p>', steps: steps,
      solution: picks.map(function(pk){ return '<b>' + WHY2[pk.tpl.k] + ':</b> ' + pk.text + ' ' + EXPLAIN2[pk.tpl.k]; }) };
  }

  /* ---------------------------------------- kinds of unemployment and who counts (tools v2 depth pass) */
  var UT = { frictional: 'Frictional unemployment', structural: 'Structural unemployment', cyclical: 'Cyclical unemployment', out: 'Not unemployed: out of the labor force', employed: 'Not unemployed: employed' };
  var UW = {
    frictional: 'Frictional unemployment is the time spent searching between jobs or for a first job, while jobs that fit exist.',
    structural: 'Structural unemployment is a mismatch: the worker\'s skills or place no longer fit the jobs available, after a change in technology or industry.',
    cyclical: 'Cyclical unemployment comes from a downturn: less spending, so firms need fewer workers until spending recovers.',
    out: 'Someone who is not working and not looking for work is out of the labor force, so not counted as unemployed (a discouraged worker too).',
    employed: 'Anyone who did any paid work is employed, even part time or below their skills; they are not counted as unemployed.'
  };
  var NAMES = ['Ana', 'Ben', 'Chen', 'Dana', 'Eli', 'Farah', 'Gabe', 'Hana', 'Ivan', 'Jada', 'Kofi', 'Lena', 'Marco', 'Nia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tariq', 'Uma', 'Vera', 'Wes', 'Yuki', 'Zoe'];
  var US = [
    { k: 'frictional', t: '{n} quit a job as a {job} to move to {city} and is looking for work there.', w: { job: ['nurse', 'cook', 'mechanic', 'teacher'], city: ['Denver', 'Atlanta', 'Seattle', 'Omaha'] } },
    { k: 'frictional', t: '{n}, who just finished a degree in {field}, is searching for a first job in that field.', w: { field: ['nursing', 'accounting', 'chemistry', 'design'] } },
    { k: 'frictional', t: '{n} left a {job} job they disliked and is interviewing for a better one; such jobs are open nearby.', w: { job: ['retail', 'warehouse', 'office', 'restaurant'] } },
    { k: 'structural', t: '{n} lost a job as a {pair0} because {pair1}, and the open jobs nearby need skills {n} does not have.', w: { pair: [['typesetter', 'printing is now done digitally'], ['bank teller', 'customers now use apps and kiosks'], ['travel agent', 'booking moved online'], ['cashier', 'stores installed self-checkout machines'], ['coal miner', 'the region\'s mines closed for good'], ['film developer', 'cameras went digital']] } },
    { k: 'cyclical', t: 'In a recession, {ind}, and {n} is laid off from a job at {job} until spending recovers.', w: { pair: [['car sales fall', 'an auto plant'], ['fewer people eat out', 'a restaurant'], ['spending on new buildings falls', 'a construction firm'], ['furniture sales fall', 'a furniture factory'], ['travel falls', 'a hotel']] } },
    { k: 'out', t: 'After months of searching, {n} has stopped looking for work, believing no jobs are available.', w: {} },
    { k: 'out', t: '{n}, a retired {job}, is not working and not looking for work.', w: { job: ['teacher', 'pilot', 'nurse', 'electrician'] } },
    { k: 'out', t: '{n} is a full-time {school} student who is not working and not looking for work.', w: { school: ['college', 'high school', 'graduate'] } },
    { k: 'out', t: '{n} stays home to care for {who} and is not looking for paid work.', w: { who: ['a young child', 'an aging parent', 'a sick partner'] } },
    { k: 'employed', t: '{n} works {h} hours a week at a {place} but wants a full-time job.', w: { h: ['10', '15', '20'], place: ['grocery store', 'coffee shop', 'library'] } },
    { k: 'employed', t: '{n}, who has a degree in {field}, works full time as a {job}, below the skills the degree taught.', w: { field: ['engineering', 'biology', 'law'], job: ['delivery driver', 'barista', 'store clerk'] } }
  ];
  function fillU(r, tpl, name){
    var v = { n: name };
    Object.keys(tpl.w).forEach(function(k){ var x = r.pick(tpl.w[k]); if(k === 'pair'){ if(tpl.k === 'cyclical'){ v.ind = x[0]; v.job = x[1]; } else { v.pair0 = x[0]; v.pair1 = x[1]; } } else v[k] = x; });
    return tpl.t.replace(/\{(\w+)\}/g, function(m, k){ return v[k] != null ? v[k] : m; });
  }
  function genUtype(r){
    var ks = M.shuffle(r, Object.keys(UT)).slice(0, 2), names = M.shuffle(r, NAMES).slice(0, 2);
    var picks = ks.map(function(k, i){ var tpl = r.pick(US.filter(function(x){ return x.k === k; })); return { k: k, text: fillU(r, tpl, names[i]) }; });
    var steps = picks.map(function(sc, i){
      var others = M.shuffle(r, Object.keys(UT).filter(function(k){ return k !== sc.k; })).slice(0, 3), opts = [sc.k].concat(others);
      return choice('s' + (i + 1), '“' + sc.text + '” How is this person counted?', opts.map(function(k){ return UT[k]; }),
        opts.map(function(k, j){ return j === 0 ? 'Right. ' + UW[k] : (k === 'out' || k === 'employed' ? (sc.k === 'out' || sc.k === 'employed' ? '' : 'This person has no job and is looking for one, so they are in the labor force and unemployed. ') : '') + UW[sc.k]; }), { practice: '2.A' });
    });
    return { type: 'utype', values: { a: picks[0].k, b: picks[1].k, texts: picks.map(function(p){ return p.text; }) }, text: '<p>Say how each person is counted: one kind of unemployment, or not unemployed at all. The natural rate is frictional plus structural; cyclical is on top of it in a downturn.</p>', steps: steps,
      solution: picks.map(function(sc){ return '<b>' + UT[sc.k] + ':</b> ' + sc.text + ' ' + UW[sc.k]; }) };
  }

  /* ---------------------------------------- the natural rate (tools v2: new kind) */
  var GAP = ['Below full employment: a recessionary gap', 'At full employment', 'Above full employment: an inflationary gap'];
  function genNatural(r){
    var F = r.pick([1.5, 2, 2.5, 3, 3.5]), S = r.pick([1, 1.5, 2, 2.5]), side = r.pick([0, 1, 2]);
    var C = side === 1 ? 0 : side === 0 ? r.pick([0.5, 1, 1.5, 2, 2.5, 3]) : -r.pick([0.5, 1, 1.5]);
    var nat = calc('naturalRate', F, S), u = calc('add', nat, C), cyc = calc('cyclicalRate', u, nat);
    var fig = table('This year (percent of the labor force)', ['Measure', 'Rate'], M.shuffle(r, [['Frictional unemployment rate', n(F, 1) + '%'], ['Structural unemployment rate', n(S, 1) + '%'], ['Actual unemployment rate', n(u, 1) + '%']]));
    var steps = [
      num('nat', 'The natural rate of unemployment', nat, [
        { value: u, why: 'That is the actual rate. The natural rate leaves out cyclical unemployment: frictional + structural.' },
        { value: F, why: 'Add structural unemployment too: natural = frictional + structural.' }
      ], { d: 1, unit: '%', practice: '3.A' }),
      num('cyc', 'The cyclical unemployment rate (negative when the actual rate is below the natural rate)', cyc, [
        { value: calc('sub', nat, u), why: 'The sign is backwards: cyclical = actual − natural.' },
        { value: calc('sub', u, F), why: 'Subtract the whole natural rate, frictional and structural: cyclical = actual − natural.' }
      ], { d: 1, unit: '%', practice: '3.A' }),
      { key: 'gap', kind: 'choice', label: 'Compared with full-employment output, where is the economy?', options: GAP.slice(), fixed: true, correct: side, practice: '2.B', level: 'analyze',
        why: GAP.map(function(g, i){ return i === side ? 'Right. ' + (side === 0 ? 'Cyclical unemployment is positive: the actual rate is above the natural rate, so output is below full employment.' : side === 1 ? 'Cyclical unemployment is zero: the actual rate equals the natural rate, so output is at full employment.' : 'The actual rate is below the natural rate (cyclical unemployment is negative), so output is above full employment.') : 'Compare the actual rate (' + n(u, 1) + '%) with the natural rate (' + n(nat, 1) + '%): ' + (side === 0 ? 'it is higher, so there is cyclical unemployment: a recessionary gap.' : side === 1 ? 'they are equal, so output is at full employment.' : 'it is lower, so output is above full employment: an inflationary gap.'); }) }
    ];
    return { type: 'natural', fig: { html: fig }, values: { F: F, S: S, u: u, nat: nat, cyc: cyc, side: side }, text: '<p>Use the rates to find the natural rate and cyclical unemployment, then say where the economy is.</p>', steps: steps,
      solution: ['Natural rate = frictional + structural = ' + n(F, 1) + '% + ' + n(S, 1) + '% = <b>' + n(nat, 1) + '%</b>.', 'Cyclical = actual − natural = ' + n(u, 1) + '% − ' + n(nat, 1) + '% = <b>' + n(cyc, 1) + '%</b>.', '<b>' + GAP[side] + '</b>.'] };
  }

  /* ---------------------------------------- real and nominal interest rates (tools v2: new kind, topic nominal-real-rates) */
  var GAIN = ['The borrower gains: the dollars repaid buy less than both expected', 'The lender gains: the dollars repaid buy more than both expected', 'Neither gains: the real rate is the one both expected'];
  function genIrate(r){
    var v = r() < 0.5 ? 'loan' : 'set', pe = r.pick([1, 1.5, 2, 2.5, 3, 4, 5]), side = r.pick([0, 1, 2]);
    var pi = side === 2 ? pe : side === 0 ? calc('add', pe, r.pick([1, 1.5, 2, 3, 4])) : Math.max(-1, calc('sub', pe, r.pick([0.5, 1, 1.5, 2, 3])));
    if(side === 1 && pi === pe) pi = calc('sub', pe, 1);
    var steps = [], fig, rr, i, rExp, rAct, text;
    if(v === 'loan'){
      i = r.pick([3, 4, 5, 6, 7, 8, 9, 10]); rExp = calc('sub', i, pe); rAct = calc('sub', i, pi);
      text = '<p>A bank lends to a family for one year at a nominal interest rate of ' + n(i, 1) + '%. When they sign, both expect inflation of ' + n(pe, 1) + '%. Over the year, inflation turns out to be ' + n(pi, 1) + '%.</p>';
      steps.push(num('rexp', 'The real interest rate both expected when they signed', rExp, [
        { value: calc('add', i, pe), why: 'Inflation is subtracted, not added: real = nominal − expected inflation.' },
        { value: calc('sub', pe, i), why: 'The order is backwards: real = nominal − inflation.' }
      ], { d: 1, unit: '%', practice: '3.A', hint: 'Real rate = nominal rate − expected inflation' }));
    } else {
      rr = r.pick([1, 1.5, 2, 2.5, 3, 4]); i = calc('add', rr, pe); rAct = calc('sub', i, pi);
      text = '<p>A lender wants a real return of ' + n(rr, 1) + '% on a one-year loan and expects inflation of ' + n(pe, 1) + '%. Over the year, inflation turns out to be ' + n(pi, 1) + '%.</p>';
      steps.push(num('nom', 'The nominal interest rate the lender should charge', i, [
        { value: calc('sub', rr, pe), why: 'Add expected inflation to the real rate: nominal = real + expected inflation.' },
        { value: rr, why: 'That is the real rate. To keep it after prices rise, add expected inflation: nominal = real + expected inflation.' }
      ], { d: 1, unit: '%', practice: '3.A', hint: 'Nominal rate = real rate + expected inflation' }));
    }
    steps.push(num('ract', 'The real interest rate the lender actually earned', rAct, [
      { value: calc('sub', i, pe), why: 'That uses expected inflation. What was earned uses the inflation that happened: nominal − actual inflation.' },
      { value: calc('add', i, pi), why: 'Subtract inflation: real = nominal − inflation.' }
    ], { d: 1, unit: '%', practice: '3.A', level: 'analyze', hint: 'Real rate earned = nominal rate − the inflation that happened' }));
    steps.push(choice('who', 'Who gains from the inflation that actually happened?', GAIN.slice(), GAIN.map(function(g, k){ return k === side ? 'Right. ' + (side === 0 ? 'Inflation was higher than expected, so the real rate earned (' + n(rAct, 1) + '%) is below the expected one: the borrower repays in dollars that buy less.' : side === 1 ? 'Inflation was lower than expected, so the real rate earned (' + n(rAct, 1) + '%) is above the expected one: the lender gains.' : 'Inflation was what both expected, so the real rate is the one they planned on.') : 'Compare the inflation that happened (' + n(pi, 1) + '%) with what both expected (' + n(pe, 1) + '%): ' + (side === 0 ? 'higher, so the borrower gains.' : side === 1 ? 'lower, so the lender gains.' : 'the same, so neither gains.'); }), { practice: '2.B', level: 'analyze' }));
    steps[steps.length - 1].fixed = true; steps[steps.length - 1].correct = side;
    return { type: 'irate', values: { variant: v, i: i, pe: pe, pi: pi, r: rr, rAct: rAct, side: side }, text: text, steps: steps,
      solution: [v === 'loan' ? 'Expected real rate = nominal − expected inflation = ' + n(i, 1) + '% − ' + n(pe, 1) + '% = <b>' + n(calc('sub', i, pe), 1) + '%</b>.' : 'Nominal rate = real + expected inflation = ' + n(rr, 1) + '% + ' + n(pe, 1) + '% = <b>' + n(i, 1) + '%</b>.',
        'Real rate earned = nominal − actual inflation = ' + n(i, 1) + '% − ' + n(pi, 1) + '% = <b>' + n(rAct, 1) + '%</b>.', '<b>' + GAIN[side] + '</b>. Inflation that is higher than expected helps borrowers and hurts lenders; lower than expected does the reverse.'] };
  }

  /* ---------------------------------------- Explore: real GDP from goods, and interest rates */
  // Two goods an economy makes, five years: real GDP values every year's output at the base year's prices.
  var GOODS2 = [
    { id: 'bread', name: 'Loaves', q: [1000, 1040, 1060, 1030, 1100], p: [2, 2.1, 2.3, 2.5, 2.6] },
    { id: 'bike', name: 'Bikes', q: [20, 21, 22, 20, 23], p: [100, 102, 108, 125, 130] }
  ];
  function realEcon(base){
    base = base || 0;
    var nom = YEARS.map(function(_, t){ return calc('add', calc('mul', GOODS2[0].q[t], GOODS2[0].p[t]), calc('mul', GOODS2[1].q[t], GOODS2[1].p[t])); });
    var real = YEARS.map(function(_, t){ return calc('add', calc('mul', GOODS2[0].q[t], GOODS2[0].p[base]), calc('mul', GOODS2[1].q[t], GOODS2[1].p[base])); });
    var defl = nom.map(function(x, t){ return calc('deflator', x, real[t]); });
    return { nominal: nom, real: real, deflator: defl, base: base,
      gNom: nom.map(function(x, t){ return t ? calc('growth', nom[t - 1], x) : null; }), gReal: real.map(function(x, t){ return t ? calc('growth', real[t - 1], x) : null; }),
      infl: defl.map(function(x, t){ return t ? calc('inflation', defl[t - 1], x) : null; }) };
  }
  // nominal rate, inflation (actual and expected): the real rate earned and the one planned
  function realRate(i, pi, pe){ var re = calc('sub', i, pi), rp = calc('sub', i, pe == null ? pi : pe); return { real: re, planned: rp, gain: re < rp - 1e-9 ? 'borrower' : re > rp + 1e-9 ? 'lender' : 'neither' }; }

  var GEN = { 'gdp-count': genCount, 'gdp-calc': genCalc, cpi: genCpi, real: genReal, unemp: genUnemp, utype: genUtype, natural: genNatural, irate: genIrate };
  function generate(r, ctx, type){
    var list = (ctx && ctx.types) || TYPES;
    var t = type && list.indexOf(type) > -1 ? type : r.pick(list);
    var p = GEN[t](r);
    p.ctx = ctx ? ctx.id : t;
    p.topic = ctx ? ctx.topic : 'price-indices-inflation';
    p.title = TITLE[t];
    return p;
  }

  root.ApMacroMath.register('indicatorsLab', { TYPES: TYPES, TITLE: TITLE, CAT: CAT, CAT_WHY: CAT_WHY, TX: TX, n: n, usd: usd, money2: money2,
    economy: economy, totals: totals, YEARS: YEARS, BASKET: BASKET, WAGE: WAGE, prices: prices, NOMINAL: NOMINAL, realGdp: realGdp,
    JOBS0: JOBS0, GROUPS: GROUPS, EVENTS: EVENTS, jobEvent: jobEvent, rates: rates, UT: UT, US: US, CT: CT, WHY2: WHY2, GAP: GAP, GAIN: GAIN,
    GOODS2: GOODS2, realEcon: realEcon, realRate: realRate, generate: generate });
})(typeof window !== 'undefined' ? window : globalThis);
