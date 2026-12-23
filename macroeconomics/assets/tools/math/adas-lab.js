/* AD-AS lab model: ApMacroMath.adasLab (docs/apmacro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T4, docs/apmacro-briefs/t4.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmacro-tool-checks/adas-lab.mjs) and the
   test (scripts/test/apmacro-tool-adas-lab.test.mjs) run exactly this code.

   The economy is the shared AD-AS graph (ApMacroGraph kind "adas"): AD and SRAS
   at 5 plus their shifts a and s, LRAS at full employment (5). The Phillips
   graph beside it (kind "phillips") is tied to it point for point:
     unemployment u = 10 - real GDP  (output above YF: unemployment below the natural rate)
     inflation      = the price-level height (an AD shift moves along SRPC)
     SRPC shift     = -(SRAS shift)  (SRAS left, cost-push: SRPC right)
   so an AD shock moves along SRPC and an SRAS shock shifts it, and long-run
   self-adjustment (nominal wages, so SRAS) shifts SRPC back to LRPC.

     SHOCKS                    the named causes: { id, curve, dir, because, text, link }
     state(a, s)               { eq, gap ('recessionary'|'inflationary'|'none'), gapSize,
                                 srpc, point, longRunS }
     generate(r, ctx, type)    a drill problem for ApMacroTools.drill; types
                               shock, gap, selfadjust, phillips
   A graph step is ApMacroTools.drill's "graph" kind ({ kind: 'graph', spec,
   explain }): drill() grades the student's graph with ApMacroGrade.graph and
   records it as "adas-lab:<context>:graph", as before. */
(function(root){
  'use strict';
  var M = root.ApMacroMath;
  if(!M) return;
  function G(){ return root.ApMacroGraph; }
  function C(){ return root.ApMacroCalc; }

  /* ------------------------------------------------------------ shocks */
  // dir +1: right (an increase), -1: left. `because` feeds the graph slip line
  // ("... shifts short-run aggregate supply"); `link` is the chain in words.
  // texts: two framings of the same cause (Test yourself draws either); scene: the drawn cause in Explore.
  var SHOCKS = [
    { id: 'confidence-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Consumer confidence rises', because: 'a rise in consumer confidence', texts: ['Households grow more confident about their jobs and spend more of their income.', 'A survey shows households are much more optimistic about the year ahead, and they start spending more of each paycheck.'], link: 'Consumption (C) rises at every price level, so AD shifts right.' },
    { id: 'confidence-down', curve: 'AD', dir: -1, group: 'Spending', label: 'Consumer confidence falls', because: 'a fall in consumer confidence', texts: ['Households fear for their jobs and cut back on spending.', 'Worried about layoffs, households postpone buying cars, furniture and vacations.'], link: 'Consumption (C) falls at every price level, so AD shifts left.' },
    { id: 'gov-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Government spending rises', because: 'more government spending', texts: ['The government buys more goods and services (new roads and schools).', 'The government orders new bridges, buses and hospital equipment from domestic firms.'], link: 'Government purchases (G) are a part of AD, so AD shifts right.' },
    { id: 'gov-down', curve: 'AD', dir: -1, group: 'Spending', label: 'Government spending is cut', because: 'a cut in government spending', texts: ['The government cuts its purchases of goods and services.', 'The government cancels planned road and school projects and buys less equipment.'], link: 'Government purchases (G) fall, so AD shifts left.' },
    { id: 'tax-cut', curve: 'AD', dir: 1, group: 'Spending', label: 'Personal income taxes are cut', because: 'a cut in personal income taxes', texts: ['Personal income taxes are cut, so households keep more of what they earn.', 'A lower personal income tax rate takes effect, raising every worker’s take-home pay.'], link: 'Disposable income rises, consumption (C) rises, so AD shifts right.' },
    { id: 'tax-up', curve: 'AD', dir: -1, group: 'Spending', label: 'Personal income taxes rise', because: 'a rise in personal income taxes', texts: ['Personal income taxes rise, so households keep less of what they earn.', 'A higher personal income tax rate takes effect, cutting every worker’s take-home pay.'], link: 'Disposable income falls, consumption (C) falls, so AD shifts left.' },
    { id: 'transfers-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Transfer payments rise', because: 'higher transfer payments', texts: ['The government raises pension and unemployment benefit payments to households.', 'Households receive larger government transfer payments, such as bigger family benefit checks.'], link: 'Disposable income rises, consumption (C) rises, so AD shifts right.' },
    { id: 'transfers-down', curve: 'AD', dir: -1, group: 'Spending', label: 'Transfer payments are cut', because: 'lower transfer payments', texts: ['The government cuts pension and benefit payments to households.', 'Households receive smaller government transfer payments than last year.'], link: 'Disposable income falls, consumption (C) falls, so AD shifts left.' },
    { id: 'abroad-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Incomes abroad rise', because: 'rising incomes abroad', texts: ['Incomes rise in the country’s trading partners, so foreigners buy more of its exports.', 'A boom in the country’s main trading partners lifts their orders for its goods.'], link: 'Exports and so net exports (X − M) rise, so AD shifts right.' },
    { id: 'abroad-down', curve: 'AD', dir: -1, group: 'Spending', label: 'A recession abroad', because: 'a recession in trading partners', texts: ['A recession hits the country’s main trading partners, so they buy fewer of its exports.', 'Incomes fall in the countries that buy most of its goods, and export orders drop.'], link: 'Exports and so net exports fall, so AD shifts left.' },
    { id: 'expect-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Firms expect higher future sales', because: 'more optimistic business expectations', texts: ['Firms expect strong future sales and buy more new equipment.', 'Business leaders expect demand to grow, so they order new machines and build new plants.'], link: 'Investment (I) rises, so AD shifts right.' },
    { id: 'expect-down', curve: 'AD', dir: -1, group: 'Spending', label: 'Firms expect weaker sales', because: 'more pessimistic business expectations', texts: ['Firms expect weak future sales and put off buying new equipment.', 'Business leaders expect demand to slow, so they cancel plans for new plants and machines.'], link: 'Investment (I) falls, so AD shifts left.' },
    { id: 'wealth-up', curve: 'AD', dir: 1, group: 'Spending', label: 'Stock prices soar', because: 'a rise in household wealth', texts: ['Stock and house prices rise sharply, so households feel richer.', 'A long rally lifts the value of households’ retirement accounts and homes.'], link: 'Higher wealth raises consumption (C), so AD shifts right.' },
    { id: 'wealth-down', curve: 'AD', dir: -1, group: 'Spending', label: 'Stock prices crash', because: 'a fall in household wealth', texts: ['Stock and house prices fall sharply, so households feel poorer.', 'A market crash wipes out much of the value of households’ savings accounts and homes.'], link: 'Lower wealth cuts consumption (C), so AD shifts left.' },
    { id: 'rates-up', curve: 'AD', dir: -1, group: 'Spending', label: 'Interest rates rise', because: 'higher interest rates', texts: ['Interest rates rise, so borrowing to buy machines and new homes costs more.', 'Banks raise the rates they charge on business loans and mortgages.'], link: 'Interest-sensitive investment (I) falls, so AD shifts left.' },
    { id: 'rates-down', curve: 'AD', dir: 1, group: 'Spending', label: 'Interest rates fall', because: 'lower interest rates', texts: ['Interest rates fall, so borrowing to buy machines and new homes costs less.', 'Banks cut the rates they charge on business loans and mortgages.'], link: 'Interest-sensitive investment (I) rises, so AD shifts right.' },
    { id: 'currency-down', curve: 'AD', dir: 1, group: 'Spending', label: 'The currency depreciates', because: 'a depreciation of the currency', texts: ['The country’s currency depreciates, so its goods get cheaper for foreign buyers.', 'The currency loses value against its trading partners’ currencies, making exports cheaper abroad and imports dearer at home.'], link: 'Exports rise and imports fall, so net exports rise and AD shifts right.' },
    { id: 'currency-up', curve: 'AD', dir: -1, group: 'Spending', label: 'The currency appreciates', because: 'an appreciation of the currency', texts: ['The country’s currency appreciates, so its goods get dearer for foreign buyers.', 'The currency gains value against its trading partners’ currencies, making exports dearer abroad and imports cheaper at home.'], link: 'Exports fall and imports rise, so net exports fall and AD shifts left.' },
    { id: 'oil-up', curve: 'SRAS', dir: -1, group: 'Costs', label: 'Oil prices jump', because: 'a rise in oil and energy prices', texts: ['The price of oil, an input to almost every firm, jumps.', 'A war far away cuts oil supplies, and fuel and energy prices jump for every firm.'], link: 'Production costs rise at every price level, so SRAS shifts left (cost-push).' },
    { id: 'oil-down', curve: 'SRAS', dir: 1, group: 'Costs', label: 'Oil prices fall', because: 'a fall in oil and energy prices', texts: ['The price of oil and energy falls sharply.', 'New oil fields come into production abroad, and fuel prices fall for every firm.'], link: 'Production costs fall at every price level, so SRAS shifts right.' },
    { id: 'wages-up', curve: 'SRAS', dir: -1, group: 'Costs', label: 'Nominal wages rise', because: 'a rise in nominal wages', texts: ['New contracts raise nominal wages across the economy.', 'Unions and employers agree on large nominal wage increases in most industries.'], link: 'Labor costs rise at every price level, so SRAS shifts left.' },
    { id: 'wages-down', curve: 'SRAS', dir: 1, group: 'Costs', label: 'Nominal wages fall', because: 'a fall in nominal wages', texts: ['New contracts lower nominal wages across the economy.', 'Workers in most industries accept nominal wage cuts as contracts renew.'], link: 'Labor costs fall at every price level, so SRAS shifts right.' },
    { id: 'drought', curve: 'SRAS', dir: -1, group: 'Costs', label: 'A drought ruins harvests', because: 'a negative supply shock', texts: ['A severe drought ruins harvests, so raw materials cost more.', 'Months without rain ruin crops, and food processors pay much more for grain and cotton.'], link: 'A negative supply shock raises costs, so SRAS shifts left.' },
    { id: 'harvest', curve: 'SRAS', dir: 1, group: 'Costs', label: 'A bumper harvest', because: 'a positive supply shock', texts: ['Ideal weather brings a record harvest, so farm inputs get cheaper.', 'Farms produce far more grain and cotton than usual, and their prices to firms fall.'], link: 'A positive supply shock lowers costs, so SRAS shifts right.' },
    { id: 'expect-infl', curve: 'SRAS', dir: -1, group: 'Costs', label: 'Workers expect higher inflation', because: 'higher expected inflation', texts: ['Workers and firms expect higher inflation, so they build higher wages and prices into contracts.', 'Everyone now expects prices to rise faster, so new wage contracts include larger raises.'], link: 'Higher expected inflation raises nominal wages, so SRAS shifts left.' },
    { id: 'expect-disinfl', curve: 'SRAS', dir: 1, group: 'Costs', label: 'Workers expect lower inflation', because: 'lower expected inflation', texts: ['Workers and firms expect lower inflation, so they build smaller raises into contracts.', 'Everyone now expects prices to rise more slowly, so new wage contracts include smaller raises.'], link: 'Lower expected inflation slows nominal wage growth, so SRAS shifts right.' },
    { id: 'inputs-up', curve: 'SRAS', dir: -1, group: 'Costs', label: 'Raw materials get dearer', because: 'higher input prices', texts: ['The prices of raw materials and parts rise across the economy.', 'Steel, copper and lumber all cost firms much more than last year.'], link: 'Higher input prices raise production costs, so SRAS shifts left.' },
    { id: 'inputs-down', curve: 'SRAS', dir: 1, group: 'Costs', label: 'Raw materials get cheaper', because: 'lower input prices', texts: ['The prices of raw materials and parts fall across the economy.', 'Steel, copper and lumber all cost firms much less than last year.'], link: 'Lower input prices cut production costs, so SRAS shifts right.' },
    { id: 'subsidy', curve: 'SRAS', dir: 1, group: 'Costs', label: 'A subsidy cuts business costs', because: 'a subsidy to producers', texts: ['The government pays producers a subsidy for every unit they make.', 'A new subsidy pays firms a fixed amount for each unit of output.'], link: 'Lower costs per unit, so SRAS shifts right.' },
    { id: 'business-tax', curve: 'SRAS', dir: -1, group: 'Costs', label: 'A tax on each unit produced', because: 'a per-unit tax on producers', texts: ['The government puts a new tax on producers for every unit they make.', 'A new excise tax charges firms a fixed amount for each unit of output.'], link: 'Higher costs per unit, so SRAS shifts left.' },
    { id: 'regulation', curve: 'SRAS', dir: -1, group: 'Costs', label: 'Costly new rules for firms', because: 'costlier regulations on producers', texts: ['New rules require every firm to file costly paperwork for each batch it produces.', 'New safety rules add to the cost of producing each unit in most industries.'], link: 'Higher production costs, so SRAS shifts left.' },
    { id: 'storm', curve: 'SRAS', dir: -1, group: 'Costs', label: 'A storm shuts refineries', because: 'a negative supply shock', texts: ['A hurricane shuts refineries and ports for weeks, so fuel and shipping costs jump.', 'Storm damage closes ports and refineries, and transport costs rise for firms everywhere.'], link: 'A negative supply shock raises costs, so SRAS shifts left.' }
  ];
  // Long-run growth (kind "growth" and the "New technology" cause in Explore): LRAS shifts. A productivity gain
  // lowers costs too, so in Explore SRAS moves with it (two steps, keeping the economy on the new LRAS).
  var GROWTH = [
    { id: 'technology', dir: 1, label: 'New technology', because: 'new technology', texts: ['Firms adopt new technology that lets each worker produce more.', 'A new production method spreads through the economy and raises output per worker.'], link: 'Productivity rises, so the economy can produce more at full employment: LRAS shifts right.' },
    { id: 'capital', dir: 1, label: 'More capital', because: 'a larger capital stock', texts: ['Years of investment have built many new factories and machines.', 'The country’s stock of machines, roads and power plants grows.'], link: 'More capital raises full-employment output: LRAS shifts right.' },
    { id: 'education', dir: 1, label: 'Better training', because: 'more human capital', texts: ['More workers finish technical training and college.', 'A new training program raises the skills of the labor force.'], link: 'More human capital raises productivity: LRAS shifts right.' },
    { id: 'labor-up', dir: 1, label: 'A larger labor force', because: 'a larger labor force', texts: ['Immigration and more people joining the labor force raise the number of workers.', 'The working-age population grows and more people look for work.'], link: 'More workers raise full-employment output: LRAS shifts right.' },
    { id: 'infrastructure', dir: 1, label: 'Better infrastructure', because: 'better infrastructure', texts: ['New ports, rail lines and power plants let firms produce and ship far more.', 'A decade of building roads and power lines raises what firms can produce.'], link: 'More public capital raises full-employment output: LRAS shifts right.' },
    { id: 'research', dir: 1, label: 'Research pays off', because: 'research and development', texts: ['Years of research produce new methods that raise output per worker.', 'Firms’ research labs find faster ways to make most products.'], link: 'Higher productivity raises full-employment output: LRAS shifts right.' },
    { id: 'resources', dir: 1, label: 'New natural resources', because: 'new natural resources', texts: ['Large new deposits of minerals are found and put to use.', 'The country finds and starts using large new reserves of natural gas.'], link: 'More resources raise full-employment output: LRAS shifts right.' },
    { id: 'disaster', dir: -1, label: 'Factories destroyed', because: 'a loss of capital', texts: ['An earthquake destroys many factories, roads and power plants for good.', 'A disaster permanently destroys a large share of the country’s capital stock.'], link: 'Less capital lowers full-employment output: LRAS shifts left.' },
    { id: 'war', dir: -1, label: 'Capital lost in a war', because: 'a loss of capital', texts: ['A war destroys bridges, factories and power plants that are never rebuilt.', 'Fighting wrecks a large share of the country’s roads and factories for good.'], link: 'Less capital lowers full-employment output: LRAS shifts left.' },
    { id: 'brain-drain', dir: -1, label: 'Skilled workers leave', because: 'a loss of human capital', texts: ['Many engineers, doctors and skilled workers move abroad for good.', 'A large share of the country’s most trained workers emigrate.'], link: 'Less human capital lowers full-employment output: LRAS shifts left.' },
    { id: 'labor-down', dir: -1, label: 'A smaller labor force', because: 'a smaller labor force', texts: ['Many workers emigrate and the labor force shrinks for good.', 'An aging population means fewer people of working age each year.'], link: 'Fewer workers lower full-employment output: LRAS shifts left.' },
    // added for depth (review S9, 2026-12-23): at least 16 causes, two wordings each
    { id: 'health', dir: 1, label: 'Healthier workers', because: 'more human capital', texts: ['Better health care means workers are sick less often and produce more each hour.', 'A national health program cuts illness among workers and raises their output per hour.'], link: 'Healthier workers are more productive (more human capital): LRAS shifts right.' },
    { id: 'retire-later', dir: 1, label: 'People work longer', because: 'a larger labor force', texts: ['More people keep working past the old retirement age.', 'A change in pension rules leads many older people to stay in the labor force for more years.'], link: 'More workers raise full-employment output: LRAS shifts right.' },
    { id: 'automation', dir: 1, label: 'Robots in factories', because: 'new technology', texts: ['Factories install robots and software that raise output per worker.', 'Automation spreads through manufacturing, and each worker now produces far more.'], link: 'Productivity rises, so full-employment output rises: LRAS shifts right.' },
    { id: 'broadband', dir: 1, label: 'Fast internet everywhere', because: 'better infrastructure', texts: ['A national fiber network brings fast internet to every firm.', 'New communication networks let firms in every region produce and sell far more.'], link: 'Better infrastructure raises productivity: LRAS shifts right.' },
    { id: 'depletion', dir: -1, label: 'Mines run dry', because: 'fewer natural resources', texts: ['The country’s main mines and oil fields run dry.', 'Decades of use exhaust most of the country’s mineral and oil deposits.'], link: 'Fewer natural resources lower full-employment output: LRAS shifts left.' },
    { id: 'decay', dir: -1, label: 'Infrastructure crumbles', because: 'a loss of capital', texts: ['Roads, rail lines and power plants wear out and are not replaced.', 'Years without upkeep leave much of the country’s infrastructure unusable.'], link: 'Less capital lowers full-employment output: LRAS shifts left.' },
    { id: 'schools', dir: -1, label: 'Less schooling', because: 'less human capital', texts: ['Fewer young people finish school or technical training.', 'Cuts to schools and training programs leave new workers with fewer skills.'], link: 'Less human capital lowers productivity: LRAS shifts left.' }
  ];
  /* The "which other change also shifts LRAS" step (growth): the wrong options are short-run shifters whose curve
     no reader disputes (no government spending, interest rates, investment or wages, any of which a reader could
     argue builds capital), so there is no second defensible answer. */
  // No income tax change either: a supply-side reader can argue a lower tax rate raises labor supply (recheck N2).
  var SR_AD = { 1: ['confidence-up', 'transfers-up', 'abroad-up', 'wealth-up', 'currency-down'], '-1': ['confidence-down', 'transfers-down', 'abroad-down', 'wealth-down', 'currency-up'] };
  var SR_AS = { 1: ['oil-down', 'harvest', 'inputs-down'], '-1': ['oil-up', 'drought', 'inputs-up', 'storm'] };
  // Self-adjustment and the Phillips long run leave out the causes that are themselves wages or expected inflation:
  // "unions agree on large raises ... then nominal wages fall" is right in the model but reads as a contradiction
  // (review S5). Phillips keeps the expected-inflation causes: its long-run step is about them.
  var NO_SELF = ['wages-up', 'wages-down', 'expect-infl', 'expect-disinfl'], NO_PH = ['wages-up', 'wages-down'];
  function growth(id){ for(var i = 0; i < GROWTH.length; i++) if(GROWTH[i].id === id) return GROWTH[i]; return null; }
  function shock(id){ for(var i = 0; i < SHOCKS.length; i++) if(SHOCKS[i].id === id) return SHOCKS[i]; return null; }
  var NAME = { AD: 'aggregate demand (AD)', SRAS: 'short-run aggregate supply (SRAS)' };
  function dirWord(d){ return d > 0 ? 'right' : 'left'; }

  /* ------------------------------------------------------------ the model */
  var EPS = 1e-6;
  function adasSpec(){ return { kind: 'adas' }; }
  /* l: the LRAS shift (Explore's growth causes and the growth kind): full employment is at 5 + l. */
  function state(a, s, l){
    var e = G().eq(adasSpec(), { AD: a || 0, SRAS: s || 0 });
    var gap = e ? M.round(e[0] - 5 - (l || 0), 6) : 0;
    return {
      eq: e, gapSize: gap,
      gap: gap < -EPS ? 'recessionary' : gap > EPS ? 'inflationary' : 'none',
      srpc: -(s || 0), point: e ? [M.round(10 - e[0], 6), e[1]] : null,
      // Long run: nominal wages move until SRAS crosses AD on LRAS.
      longRunS: 2 * (l || 0) - (a || 0), yf: 5 + (l || 0)
    };
  }

  /* ------------------------------------------------------------ steps */
  function choice(key, label, options, correct, why, practice, extra){
    var s = { key: key, kind: 'choice', label: label, options: options, correct: correct, why: why, practice: practice, level: 'apply' };
    for(var k in (extra || {})) s[k] = extra[k];
    return s;
  }
  /* A graph step: ApMacroTools.drill's "graph" kind (drawn with
     ApMacroGraph, graded by ApMacroGrade.graph); explain is shown when right. */
  function graphStep(key, label, spec, practice, okWhy){
    return { key: key, kind: 'graph', spec: spec, label: label, explain: okWhy, practice: practice, level: 'apply' };
  }
  function thousands(x){ return M.minus(String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }
  function pickOrder(r, list){ return M.shuffle(r, list); }

  var GAP3 = ['Recessionary gap: real GDP below full employment', 'Inflationary gap: real GDP above full employment', 'No gap: real GDP stays at full employment'];
  var OUT4 = [['up', 'up'], ['up', 'down'], ['down', 'up'], ['down', 'down']];
  function outText(pl, y){ return 'The price level ' + (pl === 'up' ? 'rises' : 'falls') + ' and real GDP ' + (y === 'up' ? 'rises' : 'falls'); }

  /* --------------------------------------------------- type: shock */
  function genShock(r, ctx){
    var sh = r.pick(SHOCKS), txt = r.pick(sh.texts), other = sh.curve === 'AD' ? 'SRAS' : 'AD';
    var st = state(sh.curve === 'AD' ? sh.dir : 0, sh.curve === 'SRAS' ? sh.dir : 0);
    var o = G().outcome(adasSpec(), sh.curve === 'AD' ? { AD: sh.dir } : { SRAS: sh.dir });
    var spec = { kind: 'adas', do: ['shift', 'equilibrium'], movable: ['AD', 'SRAS'],
      key: { shifts: [{ curve: sh.curve, dir: dirWord(sh.dir) }], because: sh.because },
      slips: {} };
    spec.slips[other] = other === 'AD'
      ? 'This change hits production costs, not spending: it shifts SRAS, not AD.'
      : 'This change is in spending (C, I, G or net exports): it shifts AD, not SRAS.';
    var ci = -1;
    OUT4.forEach(function(p, i){ if(p[0] === o['price level'] && p[1] === o.output) ci = i; });
    var whyOut = OUT4.map(function(p, i){
      if(i === ci) return outText(p[0], p[1]) + '. ' + (sh.curve === 'AD' ? 'An AD shift moves the price level and real GDP the same way.' : 'An SRAS shift moves them opposite ways' + (sh.dir < 0 ? ': stagflation, higher prices with less output.' : '.'));
      if(sh.curve === 'AD' && p[0] !== p[1]) return 'Opposite moves come from an SRAS shift. Along the upward-sloping SRAS, an AD shift moves both the same way.';
      if(sh.curve === 'SRAS' && p[0] === p[1]) return 'Moving both the same way is what an AD shift does. An SRAS shift moves along AD, which slopes down, so they move opposite ways.';
      return 'Right pairing, wrong direction: follow the shift ' + dirWord(sh.dir) + ' to the new crossing with AD' + (sh.curve === 'AD' ? ' and SRAS' : '') + '.';
    });
    var gapC = st.gap === 'recessionary' ? 0 : 1;
    // The two gap options are the same length, so neither is told apart by its length (review rule).
    var gapWhy = [
      st.gap === 'recessionary' ? 'Right: real GDP is now below full employment (left of LRAS), so unemployment is above the natural rate.' : 'Real GDP is now above full employment (right of LRAS), not below it.',
      st.gap === 'inflationary' ? 'Right: real GDP is now above full employment (right of LRAS), so unemployment is below the natural rate.' : 'Real GDP is now below full employment (left of LRAS), not above it.',
      'The shock moved real GDP away from LRAS, so in the short run there is a gap. It closes only in the long run.'
    ];
    return {
      type: 'shock', ctx: ctx.id, topic: ctx.topic,
      text: '<p>The economy starts in long-run equilibrium at full employment. Then: <b>' + txt + '</b></p>',
      figure: { spec: spec },
      steps: [
        graphStep('graph', 'On the graph, shift the curve this change moves, then put E2 where the curves cross now.', spec, '4.C', sh.link),
        choice('outcome', 'In the short run, what happens to the price level and real GDP?', OUT4.map(function(p){ return outText(p[0], p[1]); }), ci, whyOut, '3.A'),
        choice('gap', 'Compared with full employment, what does the economy have now?', GAP3, gapC, gapWhy, '2.A')
      ],
      solution: [
        sh.link,
        outText(o['price level'], o.output) + ' at the new short-run equilibrium E2.',
        'Real GDP is ' + (st.gap === 'recessionary' ? 'below' : 'above') + ' full employment (LRAS): ' + (st.gap === 'inflationary' ? 'an ' : 'a ') + st.gap + ' gap, with unemployment ' + (st.gap === 'recessionary' ? 'above' : 'below') + ' the natural rate.'
      ],
      answer: { curve: sh.curve, dir: sh.dir, outcome: o, gap: st.gap }, shock: sh.id
    };
  }

  /* --------------------------------------------- type: selfadjust */
  function genSelf(r, ctx){
    var sh = r.pick(SHOCKS.filter(function(x){ return NO_SELF.indexOf(x.id) < 0; })), txt = r.pick(sh.texts), start = {}; start[sh.curve] = sh.dir;
    var lead = r.pick(['The economy was at full employment.', 'Until recently the economy was at full employment.']);
    var st = state(start.AD || 0, start.SRAS || 0), rec = st.gap === 'recessionary';
    var wdir = rec ? -1 : 1;   // wages fall in a recession, rise in a boom
    var spec = { kind: 'adas', do: ['shift', 'equilibrium'], movable: ['AD', 'SRAS'], start: start,
      key: { shifts: [{ curve: 'SRAS', dir: rec ? 'right' : 'left' }], because: rec ? 'falling nominal wages and input prices' : 'rising nominal wages and input prices' },
      slips: { AD: 'Self-adjustment works through nominal wages and SRAS. AD stays put unless spending or policy changes.' } };
    var wages = ['Nominal wages and input prices fall', 'Nominal wages and input prices rise', 'Nominal wages stay the same; prices adjust on their own', 'Transfer payments rise and lift spending'];
    var wC = rec ? 0 : 1;
    var wWhy = [
      rec ? 'Right: with unemployment above the natural rate, workers accept lower nominal wages as contracts renew, and input prices fall.' : 'With output above full employment, labor is scarce: nominal wages are bid up, not down.',
      !rec ? 'Right: with unemployment below the natural rate, firms compete for scarce workers, so nominal wages and input prices rise as contracts renew.' : 'With unemployment above the natural rate, workers are plentiful: nominal wages fall, not rise.',
      'Self-adjustment runs through nominal wages: they are sticky in the short run but flexible in the long run.',
      'Transfers are an automatic stabilizer, a policy effect on AD. Self-adjustment is the economy alone, through nominal wages and SRAS.'
    ];
    var pl = rec ? 'down' : 'up', y = rec ? 'up' : 'down', ci = -1;
    OUT4.forEach(function(p, i){ if(p[0] === pl && p[1] === y) ci = i; });
    var whyAdj = OUT4.map(function(p, i){
      if(i === ci) return outText(pl, y) + ' back to full employment as SRAS shifts ' + (rec ? 'right' : 'left') + ' along AD.';
      if(p[0] === p[1]) return 'Both moving the same way is an AD shift. During self-adjustment SRAS moves along a fixed AD, so they move opposite ways.';
      return 'Follow SRAS ' + (rec ? 'right' : 'left') + ' along AD: real GDP heads back to LRAS, ' + (rec ? 'so it rises.' : 'so it falls.');
    });
    // The long-run price level against the start (review S10): an AD shock leaves it higher or lower for good; an
    // SRAS shock is undone, so SRAS and the price level end where they began.
    var isAD = sh.curve === 'AD', lvC = isAD ? (sh.dir > 0 ? 0 : 1) : 2;
    var lv = ['Higher than it was before the shock', 'Lower than it was before the shock', 'The same as it was before the shock', 'Still rising every year, with no end'];
    var shockOut = isAD ? 'AD ' + (sh.dir > 0 ? 'rose' : 'fell') + ' and stays ' + (sh.dir > 0 ? 'right' : 'left') : 'SRAS moved ' + (sh.dir < 0 ? 'left' : 'right');
    var lvWhy = [
      lvC === 0 ? 'Right: AD stays to the right, so the new long-run equilibrium, where AD meets LRAS, is at a higher price level; only output is back where it started.' : (isAD ? 'AD fell and stays to the left, so AD meets LRAS lower down: the price level ends lower, not higher.' : 'The shock moved SRAS, and the adjustment moves it back to where it began: AD and SRAS meet on LRAS at the starting price level.'),
      lvC === 1 ? 'Right: AD stays to the left, so the new long-run equilibrium, where AD meets LRAS, is at a lower price level; only output is back where it started.' : (isAD ? 'AD rose and stays to the right, so AD meets LRAS higher up: the price level ends higher, not lower.' : 'The shock moved SRAS, and the adjustment moves it back to where it began: AD and SRAS meet on LRAS at the starting price level.'),
      lvC === 2 ? 'Right: wages move SRAS back to where it began, and AD never moved, so the economy returns to its starting point, at the starting price level.' : 'Here ' + shockOut + ', and the adjustment moves only SRAS: AD meets LRAS at a ' + (sh.dir > 0 ? 'higher' : 'lower') + ' price level than at the start.',
      'A one-time shock gives a one-time change: once AD, SRAS and LRAS meet again, the price level stops moving.'
    ];
    return {
      type: 'selfadjust', ctx: ctx.id, topic: ctx.topic,
      text: '<p>' + lead + ' Then: ' + txt + ' Now it is in ' + (rec ? 'a' : 'an') + ' <b>' + st.gap + ' gap</b>, as the graph shows. No further fiscal or monetary policy is used.</p>',
      figure: { spec: spec },
      steps: [
        choice('wages', 'Over time, with no policy, what happens to nominal wages and other input prices?', wages, wC, wWhy, '2.B'),
        graphStep('graph', 'Show the long-run adjustment: shift the curve that moves, then put E2 where the curves cross now.', spec, '4.C', 'As nominal wages ' + (rec ? 'fall' : 'rise') + ', production costs ' + (rec ? 'fall' : 'rise') + ', so SRAS shifts ' + (rec ? 'right' : 'left') + ' until it meets AD on LRAS.'),
        choice('adjust', 'During the adjustment, what happens to the price level and real GDP?', OUT4.map(function(p){ return outText(p[0], p[1]); }), ci, whyAdj, '3.A'),
        choice('level', 'When the adjustment is over, compared with before the shock, the price level is…', lv, lvC, lvWhy, '2.B')
      ],
      solution: [
        'In ' + (rec ? 'a ' : 'an ') + st.gap + ' gap unemployment is ' + (rec ? 'above' : 'below') + ' the natural rate, so nominal wages and input prices ' + (rec ? 'fall' : 'rise') + ' as contracts renew.',
        (rec ? 'Lower' : 'Higher') + ' costs shift SRAS ' + (rec ? 'right' : 'left') + ' (AD does not move: no policy).',
        outText(pl, y) + ', until AD, SRAS and LRAS meet at full employment and unemployment is back at the natural rate.',
        'Compared with before the shock, the price level ends ' + ['higher', 'lower', 'where it started'][lvC] + (isAD ? ': AD stays where the shock put it.' : ': SRAS is back where it began.')
      ],
      answer: { gap: st.gap, sras: rec ? 1 : -1, level: lvC }, shock: sh.id
    };
  }

  /* ---------------------------------------------------- type: gap */
  var YF = [800, 900, 1000, 1200, 1500, 1800, 2000, 2400], DY = [20, 25, 30, 40, 45, 50, 60, 75, 80, 90, 100, 120, 150], UN = [3.5, 4, 4.5, 5, 5.5, 6], DU = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.5];
  function genGap(r, ctx){
    // The unemployment gap follows the output gap loosely (review S8): same sign, and cyclical unemployment of
    // roughly half the output gap in percent (Okun's rule of thumb), between 0.3 and 0.8 of it.
    var yf = r.pick(YF), sign = r() < 0.5 ? -1 : 1;
    var fitsFor = function(du0){ return DY.filter(function(x){ var pc = 100 * x / yf; return pc * 0.3 <= du0 + 1e-9 && du0 <= pc * 0.8 + 1e-9; }); };
    var du = r.pick(DU.filter(function(x){ return fitsFor(x).length; })), d = r.pick(fitsFor(du));
    // the actual rate stays at 2% or more (recheck N6): a natural rate low enough for the cut is not drawn
    var un = r.pick(UN.filter(function(x){ return sign < 0 || x - du >= 2 - 1e-9; })), Y = yf + sign * d, u = M.round(un - sign * du, 2);
    var gap = C().evaluate({ fn: 'sub', args: [Y, yf] }), cyc = C().evaluate({ fn: 'cyclicalRate', args: [u, un] });
    var rec = gap < 0;
    var spec = { kind: 'adas', start: { AD: rec ? -1 : 1 } };
    // Four options of about one length: the key is never told apart by being the longest or shortest.
    var adj = ['Nominal wages fall, so SRAS shifts right', 'Nominal wages rise, so SRAS shifts left', 'Spending recovers, so AD shifts ' + (rec ? 'right' : 'left'), 'LRAS shifts ' + (rec ? 'left to meet the lower' : 'right to meet the higher') + ' real GDP'];
    var adjWhy = [
      rec ? 'Right: unemployment above the natural rate pushes nominal wages down; lower costs shift SRAS right back to LRAS.' : 'Falling wages go with a recessionary gap. Here output is above full employment, so wages rise.',
      !rec ? 'Right: unemployment below the natural rate bids nominal wages up; higher costs shift SRAS left back to LRAS.' : 'Rising wages go with an inflationary gap. Here output is below full employment, so wages fall.',
      'With no policy, spending does not jump back on its own to close the gap: nominal wages adjust and SRAS shifts.',
      'LRAS is the economy’s full-employment output; a gap does not move it. SRAS does the moving.'
    ];
    var fmtB = function(x){ return '$' + thousands(x) + ' billion'; };
    return {
      type: 'gap', ctx: ctx.id, topic: ctx.topic,
      text: '<p>Full-employment real GDP is <b>' + fmtB(yf) + '</b> and real GDP is <b>' + fmtB(Y) + '</b>. The natural rate of unemployment is <b>' + un + '%</b> and the actual rate is <b>' + u + '%</b>.</p>',
      figure: { spec: spec, static: true },
      steps: [
        { key: 'gap', kind: 'num', label: 'The output gap is real GDP minus full-employment real GDP. How large is it, in billions of dollars? (Use a minus sign for a shortfall.)', cell: M.cell(gap, 0.001, [{ value: Y, why: 'That is real GDP itself. The gap is real GDP minus full-employment real GDP.' }, { value: Y + yf, why: 'Subtract full-employment real GDP; do not add it.' }]), d: 0, unit: 'billion', practice: '2.B', level: 'apply' },
        choice('kind', 'What kind of gap is this?', ['Recessionary gap', 'Inflationary gap'], rec ? 0 : 1, [
          rec ? 'Right: real GDP is below full employment, left of LRAS.' : 'Real GDP is above full employment here, right of LRAS: that is an inflationary gap.',
          !rec ? 'Right: real GDP is above full employment, right of LRAS.' : 'Real GDP is below full employment here, left of LRAS: that is a recessionary gap.'], '2.A', { fixed: true }),
        { key: 'cyclical', kind: 'num', label: 'Cyclical unemployment is the actual rate minus the natural rate. What is it, in percent? (Negative when unemployment is below the natural rate.)', cell: M.cell(cyc, 0.001, [{ value: u, why: 'That is the actual rate. Cyclical unemployment is what is left after subtracting the natural rate.' }, { value: u + un, why: 'Subtract the natural rate; do not add it.' }], 1e-9), d: 1, unit: '%', practice: '2.B', level: 'apply' },
        choice('adjust', 'With no policy, how does the economy get back to full employment in the long run?', adj, rec ? 0 : 1, adjWhy, '3.A')
      ],
      solution: [
        'Output gap = ' + thousands(Y) + ' \u2212 ' + thousands(yf) + ' = ' + M.minus(String(gap)) + ' billion dollars' + (rec ? ' (a shortfall).' : '.'),
        'Real GDP is ' + (rec ? 'below' : 'above') + ' full employment: ' + (rec ? 'a recessionary' : 'an inflationary') + ' gap.',
        'Cyclical unemployment = ' + u + '% − ' + un + '% = ' + M.fmt(cyc, 3) + '%' + (rec ? '' : ' (below the natural rate)') + '.',
        rec ? 'Nominal wages fall, SRAS shifts right, and output returns to full employment at a lower price level.' : 'Nominal wages rise, SRAS shifts left, and output returns to full employment at a higher price level.'
      ],
      answer: { gap: gap, cyclical: cyc, Y: Y, yf: yf, u: u, un: un }
    };
  }

  /* ----------------------------------------------- type: phillips */
  function genPhillips(r, ctx){
    var sh = r.pick(SHOCKS.filter(function(x){ return NO_PH.indexOf(x.id) < 0; })), txt = r.pick(sh.texts), isAD = sh.curve === 'AD';
    var st = state(isAD ? sh.dir : 0, isAD ? 0 : sh.dir);
    var moves = ['A move up along SRPC: lower unemployment, higher inflation', 'A move down along SRPC: higher unemployment, lower inflation',
      'SRPC shifts right: higher unemployment and higher inflation', 'SRPC shifts left: lower unemployment and lower inflation'];
    var mC = isAD ? (sh.dir > 0 ? 0 : 1) : (sh.dir < 0 ? 2 : 3);
    var mWhy = moves.map(function(t, i){
      if(i === mC) return isAD ? 'Right: an AD shift moves the economy along the short-run Phillips curve, trading unemployment for inflation.' : 'Right: an SRAS shift changes unemployment and inflation the same way, so the whole SRPC shifts (opposite to SRAS).';
      if(isAD && i > 1) return 'An AD shift is a movement along SRPC. A shift of SRPC comes from SRAS (costs and expected inflation).';
      if(!isAD && i < 2) return 'A move along SRPC is what an AD shift does. A supply shock moves inflation and unemployment the same way, so SRPC shifts.';
      return 'Right kind of change, wrong direction: ' + (isAD ? (sh.dir > 0 ? 'more spending lowers unemployment and raises inflation.' : 'less spending raises unemployment and lowers inflation.') : (sh.dir < 0 ? 'SRAS left means higher costs: more inflation and more unemployment.' : 'SRAS right means lower costs: less inflation and less unemployment.'));
    });
    var spec;
    if(isAD){
      spec = { kind: 'phillips', do: ['point'], pointLabel: 'B', key: { point: { on: 'SRPC', x: sh.dir > 0 ? 'down' : 'up', y: sh.dir > 0 ? 'up' : 'down' } } };
    } else {
      spec = { kind: 'phillips', do: ['shift'], movable: ['SRPC', 'LRPC'], key: { shifts: [{ curve: 'SRPC', dir: sh.dir < 0 ? 'right' : 'left' }], because: sh.because },
        slips: { LRPC: 'LRPC sits at the natural rate of unemployment; a short-run supply shock leaves it alone and shifts SRPC.' } };
    }
    var lr = ['Back at the natural rate of unemployment, with inflation higher than at the start', 'Back at the natural rate of unemployment, with inflation lower than at the start',
      'Back at the natural rate of unemployment, with inflation where it started', 'It stays where the shock left it: unemployment stays away from the natural rate'];
    // A change in expected inflation moves the long-run point too: the new SRPC meets LRPC at the natural rate with
    // higher (or lower) inflation, as Graph Studio's ph-expect-up. Every other cost shock is one time and fades.
    var expD = sh.id === 'expect-infl' ? 1 : sh.id === 'expect-disinfl' ? -1 : 0, isExp = !!expD;
    var fy = 5 + (isAD ? sh.dir : expD), lC = fy > 5 ? 0 : fy < 5 ? 1 : 2;
    var lWhy = [
      lC === 0 ? (isExp ? 'Right: expected inflation is now higher, so the new SRPC meets LRPC at the natural rate of unemployment with a higher inflation rate.' : 'Right: people come to expect the higher inflation, nominal wages rise, SRAS shifts left and SRPC shifts right until unemployment is back at the natural rate (on LRPC).') : (expD < 0 ? 'Expected inflation went down, not up: the long-run point on LRPC has lower inflation.' : 'Inflation ends higher only after a lasting rise in AD or in expected inflation.'),
      lC === 1 ? (isExp ? 'Right: expected inflation is now lower, so the new SRPC meets LRPC at the natural rate of unemployment with a lower inflation rate.' : 'Right: expected inflation falls, nominal wages fall, SRAS shifts right and SRPC shifts left until unemployment is back at the natural rate (on LRPC), at lower inflation.') : (expD > 0 ? 'Expected inflation went up, not down: the long-run point on LRPC has higher inflation.' : 'Inflation ends lower only after a lasting fall in AD or in expected inflation.'),
      lC === 2 ? 'Right: as nominal wages adjust, SRAS (and with it SRPC) shifts back, so unemployment returns to the natural rate at the starting inflation rate.' : (isExp ? 'A one-time cost shock fades and inflation returns to where it started, but here expected inflation itself changed: SRPC now meets LRPC at a ' + (expD > 0 ? 'higher' : 'lower') + ' inflation rate.' : 'After an AD shock the economy reaches LRPC at a different inflation rate: expected inflation has changed.'),
      'In the long run unemployment always returns to the natural rate: the long-run Phillips curve is vertical there.'
    ];

    return {
      type: 'phillips', ctx: ctx.id, topic: ctx.topic,
      text: '<p>The economy starts at the natural rate of unemployment (point A, where SRPC meets LRPC). Then: <b>' + txt + '</b></p>',
      figure: { spec: spec },
      steps: [
        choice('move', 'What happens on the Phillips curves in the short run?', moves, mC, mWhy, '3.A'),
        graphStep('graph', isAD ? 'On the graph, tap where the economy moves in the short run (point B).' : 'On the graph, shift the curve this shock moves.', spec, '4.C', isAD ? 'Point B is on SRPC, ' + (sh.dir > 0 ? 'up and to the left of A: less unemployment, more inflation.' : 'down and to the right of A: more unemployment, less inflation.') : 'The supply shock shifts SRPC ' + (sh.dir < 0 ? 'right: higher inflation at every unemployment rate.' : 'left: lower inflation at every unemployment rate.')),
        choice('longrun', 'With no policy, where does the economy end up in the long run?', lr, lC, lWhy, '2.B')
      ],
      solution: [
        sh.link,
        isAD ? 'On the Phillips curves this is a movement along SRPC ' + (sh.dir > 0 ? 'up and to the left.' : 'down and to the right.') : 'On the Phillips curves SRPC shifts ' + (sh.dir < 0 ? 'right (stagflation).' : 'left.'),
        lr[lC] + '.'
      ],
      answer: { move: mC, longrun: lC, srpc: st.srpc }, shock: sh.id
    };
  }

  /* --------------------------------------------------- type: growth */
  var OPEN = ['Over the next ten years: ', 'In Country X: '];
  function genGrowth(r, ctx){
    var g = r.pick(GROWTH), txt = r.pick(OPEN) + r.pick(g.texts), up = g.dir > 0;
    var spec = { kind: 'adas', do: ['shift'], movable: ['AD', 'SRAS', 'LRAS'],
      key: { shifts: [{ curve: 'LRAS', dir: up ? 'right' : 'left' }], because: g.because },
      slips: { AD: 'Spending did not change: this changes what the economy can produce at full employment, so it shifts LRAS.', SRAS: 'This lasts: it changes full-employment output itself, so LRAS shifts (production costs alone would shift only SRAS).' } };
    var cur = ['LRAS shifts right', 'LRAS shifts left', 'SRAS shifts right only', 'Only AD shifts'];
    var cWhy = [
      up ? 'Right: ' + g.link : 'Right curve, wrong way: this ' + (g.dir < 0 ? 'lowers' : 'raises') + ' what the economy can produce, so LRAS shifts ' + (up ? 'right' : 'left') + '.',
      !up ? 'Right: ' + g.link : 'Right curve, wrong way: this raises what the economy can produce, so LRAS shifts right.',
      'A short-run cost change moves only SRAS. This changes the economy’s full-employment output for good, so LRAS moves.',
      'Nothing here is a change in spending. It changes what the economy can produce, so LRAS moves, not AD.'
    ];
    // Which other change also shifts LRAS this way (the answer changes with the problem): another growth cause
    // against a short-run AD shifter, a short-run SRAS shifter and a growth cause the other way.
    var sameDir = GROWTH.filter(function(x){ return x.dir === g.dir && x.id !== g.id && x.because !== g.because; }), oppDir = GROWTH.filter(function(x){ return x.dir !== g.dir; });
    var key2 = r.pick(sameDir), adC = shock(r.pick(SR_AD[g.dir])), asC = shock(r.pick(SR_AS[g.dir])), opC = r.pick(oppDir);
    var also = [key2.label, adC.label, asC.label, opC.label];
    var alsoWhy = [
      'Right: ' + key2.link,
      'That is a change in spending: it shifts AD for a while, not what the economy can produce at full employment.',
      'That changes production costs for a while: it shifts SRAS, not full-employment output, so LRAS stays put.',
      'That moves LRAS too, but the other way: ' + opC.link
    ];
    var pl = ['The price level falls', 'The price level rises', 'The price level stays the same', 'The price level falls to zero'];
    var pC = up ? 0 : 1;
    var pWhy = [
      up ? 'Right: with AD unchanged, the new long-run equilibrium where AD meets LRAS is further right and lower down AD: a lower price level.' : 'With less full-employment output and the same AD, AD meets LRAS higher up: the price level rises.',
      !up ? 'Right: with AD unchanged, AD meets the new LRAS further left and higher up AD: a higher price level.' : 'With more full-employment output and the same AD, AD meets LRAS lower down: the price level falls.',
      'AD slopes down, so where it meets a shifted LRAS is a different price level.',
      'The price level moves along AD to where it meets the new LRAS; it does not fall to zero.'
    ];
    return {
      type: 'growth', ctx: ctx.id, topic: ctx.topic,
      text: '<p>The economy starts in long-run equilibrium at full employment. ' + txt + ' AD does not change.</p>',
      figure: { spec: spec },
      steps: [
        choice('curve', 'Which curve shifts, and which way?', cur, up ? 0 : 1, cWhy, '3.A'),
        graphStep('graph', 'On the graph, shift the curve this change moves.', spec, '4.C', g.link),
        choice('also', 'Which other change would also shift LRAS ' + (up ? 'right' : 'left') + '?', also, 0, alsoWhy, '1.A', { ids: [key2.id, adC.id, asC.id, opC.id] }),
        choice('pl', 'With AD unchanged, what happens to the price level in the long run?', pl, pC, pWhy, '3.A')
      ],
      solution: [
        g.link,
        'Full-employment real GDP ' + (up ? 'rises' : 'falls') + ': LRAS is drawn there. "' + key2.label + '" would do the same; "' + adC.label + '" moves AD and "' + asC.label + '" moves SRAS, both only in the short run.',
        'With AD unchanged, AD meets the new LRAS at a ' + (up ? 'lower' : 'higher') + ' price level.'
      ],
      answer: { curve: 'LRAS', dir: g.dir }, growth: g.id
    };
  }

  var GEN = { shock: genShock, selfadjust: genSelf, gap: genGap, phillips: genPhillips, growth: genGrowth };
  var TYPES = ['shock', 'growth', 'selfadjust', 'gap', 'phillips'];
  function generate(r, ctx, type){
    var ok = ctx && ctx.types && ctx.types.length ? ctx.types : TYPES;
    var t = type && ok.indexOf(type) > -1 ? type : r.pick(ok);
    var p = GEN[t](r, ctx || {});
    // Options in a fixed order are fine for two choices; four shuffle on the page.
    return p;
  }

  M.register('adasLab', { SHOCKS: SHOCKS, shock: shock, GROWTH: GROWTH, growth: growth, NAME: NAME, TYPES: TYPES, state: state, generate: generate, pickOrder: pickOrder });
})(typeof window !== 'undefined' ? window : globalThis);
