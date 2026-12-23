/* Policy chain model: ApMacroMath.policyChain (docs/apmacro-architecture.md, "Tools"; tools v2:
   docs/tools-v2-apmacro-policy-chain-brief.md). Pure functions, no DOM, so the validator
   (scripts/lib/apmacro-tool-checks/policy-chain.mjs) and the test (scripts/test/apmacro-tool-policy-chain.test.mjs)
   run exactly this code.

   A causal chain is a list of links, each a short statement with a direction, the graph that shows it (where it has
   one: an ApMacroGraph kind with its shifts, or 'invest' for the investment demand curve the page draws) and the
   traps readers report for that link (docs/apmacro-authoring-guide.md, "Causal chains with every link"). Every link is
   written once as a function of the direction d, so the "right link, wrong way" choice is the same sentence pointing
   the other way (the same length as the key: no key is told apart by its length).
     fiscal       spending, taxes or transfers (taxes and transfers through disposable income and consumption), AD
                  with the multiplier, output, prices, unemployment
     monetary     ample reserves (IORB, the policy rate) or limited reserves (open market operations, the discount
                  rate, the required reserve ratio: the money supply), then interest rates, investment, AD, output
     open         relative real interest rates (home rates or rates abroad change), financial capital flows, the
                  demand for (or supply of) the home currency, appreciation or depreciation, net exports, AD
     crowding     a deficit (more spending or a tax cut), government borrowing, the demand for loanable funds, the
                  real interest rate, private investment, the capital stock and long-run growth
     selfadjust   a gap, nominal wages and input prices, SRAS, back to full employment (never AD, never automatic
                  stabilizers)

     FAMILIES                      ids, names, variants, the direction words
     chain(family, variant, dir, names?) -> { title, intro, links: [{ id, say, flip, traps: [[text, why]], graph?,
                                    words }] }   names: the invented home and foreign countries of the open family
     next(chain, i, rng)           the choice step for link i: the link, the link after it (a skipped link), the link
                                   the wrong way, and its traps, each with why
     builder(chain, rng)           the "Make it specific" sentence: a slot per link for ApMacroGrade.specific
     sentence(chain, rng)          Write it out as a drill step: the whole chain as one sentence against three that
                                   skip a link, point one the wrong way or end on a trap (record id
                                   policy-chain:write:<family>, as before)
     write(chain), covered(chain, text)   the free-text hints (ApMacroGrade.flags) and which links a text names
     generate(rng, ctx, type)      the drills: a situation drawn from a pool (an invented country, its numbers, the
                                   cause), every link after the first a graded step; type 'write' is the sentence */
(function(G){
  'use strict';
  var M = G.ApMacroMath;
  if(!M) return;

  var FAMILIES = [
    { id: 'fiscal', name: 'Fiscal policy', short: 'Fiscal', variants: [{ id: 'spend', name: 'Spending' }, { id: 'tax', name: 'Taxes' }, { id: 'transfer', name: 'Transfers' }], dirs: ['Expansionary', 'Contractionary'] },
    { id: 'monetary', name: 'Monetary policy', short: 'Monetary', variants: [{ id: 'ample', name: 'Ample reserves' }, { id: 'limited', name: 'Limited: bonds' }, { id: 'discount', name: 'Limited: discount rate' }, { id: 'rr', name: 'Limited: reserve ratio' }], dirs: ['Expansionary', 'Contractionary'] },
    { id: 'open', name: 'Open economy', short: 'Open economy', variants: [{ id: 'rates', name: 'Home rates change' }, { id: 'abroad', name: 'Rates abroad change' }], dirs: ['Rates rise', 'Rates fall'] },
    { id: 'crowding', name: 'Crowding out', short: 'Crowding out', variants: [{ id: 'deficit', name: 'More spending' }, { id: 'taxcut', name: 'A tax cut' }], dirs: ['Bigger deficit', 'Smaller deficit'] },
    { id: 'selfadjust', name: 'Self-adjustment', short: 'Self-adjustment', variants: [{ id: 'gap', name: 'No policy' }], dirs: ['Inflationary gap', 'Recessionary gap'] }
  ];
  function familyOf(id){ return FAMILIES.filter(function(f){ return f.id === id; })[0]; }
  // A direction word pair: the first when d > 0.
  function w(d, a, b){ return d > 0 ? a : b; }
  /* L(id, fn(d) -> say, d, traps, graph, words): flip is fn(-d), the same sentence the other way. */
  function L(id, fn, d, traps, graph, words){ return { id: id, say: fn(d), flip: fn(-d), traps: traps, graph: graph || null, words: words || [] }; }
  function ad(d){ return { kind: 'adas', shifts: { AD: d } }; }
  // The open family's invented countries (authoring guide: graded content compares invented currencies only).
  var PAIRS = [
    { home: 'Tavria', cur: 'tav', abroad: 'Orvia' }, { home: 'Kestan', cur: 'kes', abroad: 'Zelor' },
    { home: 'Pellar', cur: 'pel', abroad: 'Calvor' }, { home: 'Ostrel', cur: 'ost', abroad: 'Varnia' }
  ];
  // Names that keep their capital inside a sentence (lc below): the invented countries and "Country X".
  var PROPER = new RegExp('^(Country |' + PAIRS.map(function(p){ return p.home + '|' + p.abroad; }).join('|') + ')');
  var HOME = { home: 'the home country', cur: 'home currency', abroad: 'other countries', generic: true };

  function outcome(d){
    return L('outcome', function(e){ return w(e, 'Real output rises, the price level rises and unemployment falls', 'Real output falls, the price level falls and unemployment rises'); }, d, [
      [w(d, 'Real output rises, the price level falls and unemployment falls', 'Real output falls, the price level rises and unemployment rises'), 'Along an upward-sloping SRAS, a shift in AD moves real output and the price level the same way.'],
      [w(d, 'The price level rises, real output stays put and unemployment too', 'The price level falls, real output stays put and unemployment too'), 'In the short run a shift in AD changes real output too. Only in the long run does output return to full employment.']
    ], ad(d), ['output', 'price level', 'unemployment']);
  }
  function invest(d){
    return L('invest', function(e){ return w(e, 'Investment and interest-sensitive consumption rise', 'Investment and interest-sensitive consumption fall'); }, d, [
      [w(d, 'Saving earns less, so households save more and consume less', 'Saving earns more, so households save less and consume more'), 'The link readers look for is spending: ' + w(d, 'cheaper', 'costlier') + ' borrowing ' + w(d, 'raises', 'cuts') + ' investment and purchases of durable goods.'],
      [w(d, 'The currency appreciates, so net exports fall right away', 'The currency depreciates, so net exports rise right away'), 'That is an open-economy link; the closed-economy chain goes through investment.']
    ], { kind: 'invest', rate: -d }, ['investment']);
  }
  function adLink(d, why){
    return L('ad', function(e){ return w(e, 'AD shifts right', 'AD shifts left'); }, d, [
      [w(d, 'SRAS shifts right', 'SRAS shifts left'), why || 'Investment and consumption are spending, so they shift AD, not SRAS.'],
      [w(d, 'LRAS shifts right', 'LRAS shifts left'), 'A change in spending moves AD in the short run; full-employment output (LRAS) does not change.'],
      ['AD stays put', 'Spending changed at every price level, so AD shifts; it does not stay put.']
    ], ad(d), ['AD', 'aggregate demand']);
  }

  /* d: +1 expansionary (or the family's first direction word), -1 the other. */
  function chain(family, variant, d, names){
    d = d > 0 ? 1 : -1;
    var out = outcome(d), links, title, intro, N = names || HOME;
    if(family === 'fiscal'){
      var incomeLink = function(why){ return L('income', function(e){ return w(e, 'Disposable income rises, so consumption rises', 'Disposable income falls, so consumption falls'); }, d, [
        [w(d, 'Government purchases rise', 'Government purchases fall'), why],
        [w(d, 'Interest rates fall, so investment rises', 'Interest rates rise, so investment falls'), 'That is the monetary policy chain. This change works through disposable income and consumption.']
      ], null, ['disposable income', 'consumption']); };
      if(variant === 'tax'){
        title = w(d, 'A tax cut', 'A tax increase');
        intro = w(d, 'The government cuts personal income taxes.', 'The government raises personal income taxes.');
        links = [
          L('policy', function(e){ return w(e, 'Personal income taxes are cut', 'Personal income taxes are raised'); }, d, [], null, ['tax']),
          incomeLink('A tax change leaves government purchases alone; it works through households’ disposable income and consumption.'),
          L('ad', function(e){ return w(e, 'AD shifts right by the tax multiplier times the tax change', 'AD shifts left by the tax multiplier times the tax change'); }, d, [
            [w(d, 'SRAS shifts right by the tax multiplier times the tax change', 'SRAS shifts left by the tax multiplier times the tax change'), 'A change in income taxes on households changes spending, so it shifts AD, not SRAS.'],
            [w(d, 'AD shifts right by the spending multiplier times the tax change', 'AD shifts left by the spending multiplier times the tax change'), 'Part of a tax change is saved, so the tax multiplier (MPC ÷ MPS) is smaller than the spending multiplier.']
          ], ad(d), ['AD', 'aggregate demand']),
          out
        ];
      } else if(variant === 'transfer'){
        title = w(d, 'Higher transfer payments', 'Lower transfer payments');
        intro = w(d, 'The government raises transfer payments, such as unemployment benefits and pensions.', 'The government cuts transfer payments, such as unemployment benefits and pensions.');
        links = [
          L('policy', function(e){ return w(e, 'Transfer payments to households rise', 'Transfer payments to households fall'); }, d, [], null, ['transfer']),
          incomeLink('Transfers are not government purchases of goods and services; they work through households’ disposable income.'),
          L('ad', function(e){ return w(e, 'AD shifts right by MPC ÷ MPS times the change in transfers', 'AD shifts left by MPC ÷ MPS times the change in transfers'); }, d, [
            [w(d, 'SRAS shifts right by MPC ÷ MPS times the change in transfers', 'SRAS shifts left by MPC ÷ MPS times the change in transfers'), 'Transfers change households’ spending, so they shift AD, not SRAS.'],
            [w(d, 'AD shifts right by 1 ÷ MPS times the change in transfers', 'AD shifts left by 1 ÷ MPS times the change in transfers'), 'Part of each transfer dollar is saved, so the multiplier is MPC ÷ MPS, as for a tax change.']
          ], ad(d), ['AD', 'aggregate demand']),
          out
        ];
      } else {
        title = w(d, 'More government spending', 'Less government spending');
        intro = w(d, 'The government increases its purchases of goods and services.', 'The government cuts its purchases of goods and services.');
        links = [
          L('policy', function(e){ return w(e, 'Government purchases of goods and services rise', 'Government purchases of goods and services fall'); }, d, [], null, ['government']),
          L('ad', function(e){ return w(e, 'AD shifts right by the multiplier times the change in purchases', 'AD shifts left by the multiplier times the change in purchases'); }, d, [
            [w(d, 'SRAS shifts right by the multiplier times the change in purchases', 'SRAS shifts left by the multiplier times the change in purchases'), 'Government purchases are spending on output, so they shift AD, not SRAS.'],
            [w(d, 'The money supply rises by the multiplier times the change in purchases', 'The money supply falls by the multiplier times the change in purchases'), 'Fiscal policy is taxes and government spending. The money supply belongs to the central bank.'],
            [w(d, 'AD shifts right by exactly the change in purchases, no more', 'AD shifts left by exactly the change in purchases, no more'), 'Each dollar spent becomes someone’s income and is partly spent again: AD shifts by the multiplier times the change.']
          ], ad(d), ['AD', 'aggregate demand']),
          out
        ];
      }
    } else if(family === 'monetary'){
      var rateLink = L('rate', function(e){ return w(e, 'The nominal interest rate falls', 'The nominal interest rate rises'); }, d, [
        ['The nominal interest rate stays the same', 'With limited reserves a shift in the money supply moves the interest rate along money demand (the ample-reserves result applies only to reserve supply in the flat range).'],
        [w(d, 'The demand for money rises', 'The demand for money falls'), 'Money demand shifts with income and the price level. Here the money supply moved, and the rate moves along money demand.']
      ], { kind: 'money', shifts: { MS: d } }, ['interest rate']);
      var msTraps = [
        [w(d, 'Money demand increases, so the rate rises', 'Money demand decreases, so the rate falls'), 'This tool changes banks’ reserves, so it shifts the money supply. Money demand shifts with income and the price level, not with the central bank’s tools.'],
        [w(d, 'The demand for loanable funds increases', 'The demand for loanable funds decreases'), 'This tool is drawn on the money market: the money supply shifts.']
      ];
      if(variant === 'limited'){
        title = w(d, 'An open market purchase', 'An open market sale');
        intro = w(d, 'With limited reserves, the central bank buys government bonds on the open market.', 'With limited reserves, the central bank sells government bonds on the open market.');
        links = [
          L('policy', function(e){ return w(e, 'The central bank buys government bonds', 'The central bank sells government bonds'); }, d, [], null, ['bond']),
          L('money', function(e){ return w(e, 'Bank reserves rise, so the money supply increases', 'Bank reserves fall, so the money supply decreases'); }, d, msTraps, { kind: 'money', shifts: { MS: d } }, ['money supply']),
          rateLink, invest(d), adLink(d), out
        ];
      } else if(variant === 'discount'){
        title = w(d, 'A lower discount rate', 'A higher discount rate');
        intro = w(d, 'With limited reserves, the central bank lowers the discount rate it charges banks.', 'With limited reserves, the central bank raises the discount rate it charges banks.');
        links = [
          L('policy', function(e){ return w(e, 'The central bank lowers the discount rate', 'The central bank raises the discount rate'); }, d, [], null, ['discount']),
          L('money', function(e){ return w(e, 'Banks borrow more from the central bank, so the money supply increases', 'Banks borrow less from the central bank, so the money supply decreases'); }, d, msTraps, { kind: 'money', shifts: { MS: d } }, ['money supply']),
          rateLink, invest(d), adLink(d), out
        ];
      } else if(variant === 'rr'){
        title = w(d, 'A lower reserve requirement', 'A higher reserve requirement');
        intro = w(d, 'With limited reserves, the central bank lowers the required reserve ratio.', 'With limited reserves, the central bank raises the required reserve ratio.');
        links = [
          L('policy', function(e){ return w(e, 'The central bank lowers the required reserve ratio', 'The central bank raises the required reserve ratio'); }, d, [], null, ['reserve ratio', 'reserve requirement']),
          L('money', function(e){ return w(e, 'Banks can lend more of each deposit, so the money supply increases', 'Banks can lend less of each deposit, so the money supply decreases'); }, d, msTraps, { kind: 'money', shifts: { MS: d } }, ['money supply']),
          rateLink, invest(d), adLink(d), out
        ];
      } else {
        title = w(d, 'A lower IORB rate', 'A higher IORB rate');
        intro = w(d, 'With ample reserves, the central bank lowers the interest rate on reserve balances (IORB) and the ON RRP rate.', 'With ample reserves, the central bank raises the interest rate on reserve balances (IORB) and the ON RRP rate.');
        var rres = { kind: 'reserves', shifts: { RD: -d } };
        links = [
          L('policy', function(e){ return w(e, 'The central bank lowers the IORB rate', 'The central bank raises the IORB rate'); }, d, [], rres, ['IORB', 'reserve']),
          L('policy-rate', function(e){ return w(e, 'The policy rate (the overnight interbank rate) falls', 'The policy rate (the overnight interbank rate) rises'); }, d, [
            [w(d, 'The supply of reserves shifts right, so the rate falls', 'The supply of reserves shifts left, so the rate rises'), 'With ample reserves, changing the administered rate moves the flat part of reserve demand; reserve supply does not move.'],
            [w(d, 'The required reserve ratio falls, so banks lend more', 'The required reserve ratio rises, so banks lend less'), 'IORB and the reserve requirement are different tools; with ample reserves the requirement does not bind.']
          ], rres, ['policy rate', 'interbank', 'federal funds']),
          L('rates', function(e){ return w(e, 'Other interest rates fall, including rates on loans', 'Other interest rates rise, including rates on loans'); }, d, [
            [w(d, 'The real interest rate on loanable funds rises at once', 'The real interest rate on loanable funds falls at once'), 'Banks borrow at the policy rate and lend above it, so the rates they charge move the same way as the policy rate.']
          ], { kind: 'reserves', shifts: { RD: -d } }, ['interest rate']),
          invest(d), adLink(d), out
        ];
      }
    } else if(family === 'open'){
      var cur = N.cur, H = N.home, F = N.abroad, Hs = N.generic ? 'home' : H + '’s';
      var fxD = { kind: 'forex', names: { currency: cur, other: N.generic ? 'foreign currency' : F.toLowerCase() + ' currency' } };
      var cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
      if(variant === 'abroad'){
        // d > 0: real interest rates abroad rise. Capital leaves home: home savers buy more foreign assets, so they
        // supply more of the home currency (its supply shifts right). The key names the supply side only; no
        // option says "demand for the home currency falls", which is also true (needs-author macro-lean1-v2).
        title = w(d, 'Higher real interest rates abroad', 'Lower real interest rates abroad');
        intro = N.generic ? w(d, 'Real interest rates abroad rise relative to those at home.', 'Real interest rates abroad fall relative to those at home.') : w(d, 'Real interest rates in ' + F + ' rise relative to those in ' + H + '.', 'Real interest rates in ' + F + ' fall relative to those in ' + H + '.');
        var fxS = { kind: 'forex', names: fxD.names, shifts: { S: d } };
        links = [
          L('rates', function(e){ return N.generic ? w(e, 'Real interest rates abroad rise relative to home', 'Real interest rates abroad fall relative to home') : w(e, 'Real interest rates in ' + F + ' rise relative to ' + H, 'Real interest rates in ' + F + ' fall relative to ' + H); }, d, [], null, ['real interest rate']),
          L('capital', function(e){ return w(e, 'Financial capital flows out as home savers buy more foreign assets', 'Financial capital flows in as home savers buy fewer foreign assets'); }, d, [
            [w(d, 'Home exports rise because foreign buyers have more income', 'Home exports fall because foreign buyers have less income'), 'Interest rates move financial capital first. Trade changes later, through the exchange rate.'],
            [w(d, 'Home saving rises because rates abroad are higher', 'Home saving falls because rates abroad are lower'), 'The question is where lenders put their funds: financial capital moves toward the higher real interest rate.']
          ], null, ['financial capital', 'capital flow', 'capital inflow', 'capital outflow', 'assets']),
          L('supply', function(e){ return w(e, 'The supply of the ' + cur + ' increases on the foreign exchange market', 'The supply of the ' + cur + ' decreases on the foreign exchange market'); }, d, [
            [w(d, 'The demand for the ' + cur + ' increases on the foreign exchange market', 'The demand for the ' + cur + ' decreases on the foreign exchange market'), w(d, 'Home savers buying foreign assets sell ' + cur + 's for foreign currency: the supply of ' + cur + 's increases. Nobody needs more ' + cur + 's now.', 'Home savers buying fewer foreign assets sell fewer ' + cur + 's: the supply of ' + cur + 's decreases. Nobody needs fewer ' + cur + 's to buy home assets.')]
          ], fxS, ['supply of the ' + cur, 'supply of ' + cur]),
          L('value', function(e){ return w(e, 'The ' + cur + ' depreciates', 'The ' + cur + ' appreciates'); }, d, [
            ['The ' + cur + '’s value stays the same because the other currency adjusts instead', 'An exchange rate is one price seen from two sides: if one currency buys more of the other, the other buys less of it.']
          ], fxS, ['apprecia', 'deprecia', 'value of the ' + cur]),
          L('nx', function(e){ return w(e, cap(Hs) + ' exports get cheaper abroad and imports dearer, so net exports rise', cap(Hs) + ' exports get dearer abroad and imports cheaper, so net exports fall'); }, d, [
            [w(d, cap(Hs) + ' net exports fall because its currency is worth less', cap(Hs) + ' net exports rise because its currency is worth more'), 'A ' + w(d, 'weaker', 'stronger') + ' currency makes home goods ' + w(d, 'cheaper', 'dearer') + ' to foreigners: exports ' + w(d, 'rise and imports fall', 'fall and imports rise') + '.']
          ], null, ['net exports', 'exports']),
          adLink(d, 'Net exports are part of spending (C + I + G + Xn), so they shift AD.')
        ];
      } else {
        title = w(d, 'Higher real interest rates at home', 'Lower real interest rates at home');
        intro = N.generic ? w(d, 'Real interest rates at home rise relative to those abroad.', 'Real interest rates at home fall relative to those abroad.') : w(d, 'Real interest rates in ' + H + ' rise relative to those in ' + F + '.', 'Real interest rates in ' + H + ' fall relative to those in ' + F + '.');
        var fxDd = { kind: 'forex', names: fxD.names, shifts: { D: d } };
        links = [
          L('rates', function(e){ return N.generic ? w(e, 'Real interest rates at home rise relative to abroad', 'Real interest rates at home fall relative to abroad') : w(e, 'Real interest rates in ' + H + ' rise relative to ' + F, 'Real interest rates in ' + H + ' fall relative to ' + F); }, d, [], null, ['real interest rate']),
          L('capital', function(e){ return w(e, 'Financial capital flows in as foreigners buy more home assets', 'Financial capital flows out as foreigners buy fewer home assets'); }, d, [
            [w(d, 'Home exports rise because home goods become cheaper', 'Home exports fall because home goods become dearer'), 'Interest rates move financial capital first. Trade changes later, through the exchange rate.'],
            [w(d, 'Home saving falls because borrowing now costs more', 'Home saving rises because borrowing now costs less'), 'The question is where lenders put their funds: financial capital moves toward the higher real interest rate.']
          ], null, ['financial capital', 'capital flow', 'capital inflow', 'capital outflow', 'assets']),
          L('demand', function(e){ return w(e, 'The demand for the ' + cur + ' increases on the foreign exchange market', 'The demand for the ' + cur + ' decreases on the foreign exchange market'); }, d, [
            [w(d, 'The supply of the ' + cur + ' increases on the foreign exchange market', 'The supply of the ' + cur + ' decreases on the foreign exchange market'), w(d, 'Foreigners buying more home assets need more ' + cur + 's, so the demand for ' + cur + 's increases. The supply comes from home holders buying foreign assets, and they buy fewer now, so it does not rise.', 'Foreigners buying fewer home assets need fewer ' + cur + 's, so the demand for ' + cur + 's decreases. The supply comes from home holders buying foreign assets, and they buy more now, so it does not fall.')]
          ], fxDd, ['demand for the ' + cur, 'demand for ' + cur]),
          L('value', function(e){ return w(e, 'The ' + cur + ' appreciates', 'The ' + cur + ' depreciates'); }, d, [
            ['The ' + cur + '’s value stays the same because the other currency adjusts instead', 'An exchange rate is one price seen from two sides: if one currency buys more of the other, the other buys less of it.']
          ], fxDd, ['apprecia', 'deprecia', 'value of the ' + cur]),
          L('nx', function(e){ return w(e, cap(Hs) + ' exports get dearer abroad and imports cheaper, so net exports fall', cap(Hs) + ' exports get cheaper abroad and imports dearer, so net exports rise'); }, d, [
            [w(d, cap(Hs) + ' net exports rise because its currency is worth more', cap(Hs) + ' net exports fall because its currency is worth less'), 'A ' + w(d, 'stronger', 'weaker') + ' currency makes home goods ' + w(d, 'dearer', 'cheaper') + ' to foreigners: exports ' + w(d, 'fall and imports rise', 'rise and imports fall') + '.']
          ], null, ['net exports', 'exports']),
          adLink(-d, 'Net exports are part of spending (C + I + G + Xn), so they shift AD.')
        ];
      }
    } else if(family === 'crowding'){
      var lf = { kind: 'lf', shifts: { DLF: d } };
      title = w(d, variant === 'taxcut' ? 'A deficit from a tax cut' : 'Deficit spending', variant === 'taxcut' ? 'A smaller deficit from a tax rise' : 'A smaller deficit');
      intro = variant === 'taxcut' ? w(d, 'The government cuts taxes without cutting its spending, so the budget deficit grows.', 'The government raises taxes without raising its spending, so the budget deficit shrinks.')
        : w(d, 'The government increases its spending without raising taxes, so the budget deficit grows.', 'The government cuts its spending without cutting taxes, so the budget deficit shrinks.');
      links = [
        L('deficit', function(e){ return w(e, 'The budget deficit grows', 'The budget deficit shrinks'); }, d, [], null, ['deficit']),
        L('borrow', function(e){ return w(e, 'The government borrows more, so the demand for loanable funds increases', 'The government borrows less, so the demand for loanable funds decreases'); }, d, [
          [w(d, 'Savers lend more, so the supply of loanable funds increases', 'Savers lend less, so the supply of loanable funds decreases'), 'Government borrowing is a demand for loanable funds; the supply comes from saving.'],
          [w(d, 'The central bank prints more, so the money supply increases', 'The central bank prints less, so the money supply decreases'), 'Borrowing from savers does not create money. Crowding out is drawn on the loanable funds market.']
        ], lf, ['loanable funds', 'borrow']),
        L('rate', function(e){ return w(e, 'The real interest rate rises', 'The real interest rate falls'); }, d, [
          [w(d, 'The nominal rate rises as the money supply falls', 'The nominal rate falls as the money supply rises'), 'Nothing happened to the money supply. A change in government borrowing moves the real interest rate in the loanable funds market.']
        ], lf, ['real interest rate', 'interest rate']),
        L('invest', function(e){ return w(e, 'Private investment falls: it is crowded out', 'Private investment rises: it is crowded in'); }, d, [
          [w(d, 'Consumption rises because saving earns more', 'Consumption falls because saving earns less'), 'The link readers look for is investment: a ' + w(d, 'higher', 'lower') + ' real interest rate makes borrowing for capital ' + w(d, 'costlier', 'cheaper') + '.'],
          ['Private investment stays put', 'Investment depends on the real interest rate, which ' + w(d, 'rose', 'fell') + ': firms borrow ' + w(d, 'less', 'more') + ' for new capital.']
        ], { kind: 'invest', rate: d }, ['investment', 'crowd']),
        L('growth', function(e){ return w(e, 'The capital stock grows more slowly, so long-run growth slows', 'The capital stock grows faster, so long-run growth speeds up'); }, d, [
          [w(d, 'AD shifts right a second time, so real output keeps rising for years', 'AD shifts left a second time, so real output keeps falling for years'), 'Crowding out works through investment in capital, which decides how fast the economy can grow in the long run.'],
          [w(d, 'Unemployment falls to zero and stays there for good', 'Unemployment rises above its natural rate for good'), 'The long-run effect is on the capital stock and growth, not a permanent change in unemployment.']
        ], null, ['capital', 'growth'])
      ];
    } else {
      // selfadjust: d > 0 an inflationary gap, d < 0 a recessionary gap.
      var start = { AD: d };
      var gap = { kind: 'adas', start: start, shifts: {} }, fixd = { kind: 'adas', start: start, shifts: { SRAS: -d } };
      title = w(d, 'An inflationary gap, no policy', 'A recessionary gap, no policy');
      intro = w(d, 'Real output is above full employment and no policy is used.', 'Real output is below full employment and no policy is used.');
      links = [
        L('gap', function(e){ return w(e, 'Real output is above full employment, and unemployment is below its natural rate', 'Real output is below full employment, and unemployment is above its natural rate'); }, d, [], gap, ['full employment']),
        L('wages', function(e){ return w(e, 'Over time, nominal wages and other input prices rise', 'Over time, nominal wages and other input prices fall'); }, d, [
          [w(d, 'Over time, aggregate demand shifts left on its own', 'Over time, aggregate demand shifts right on its own'), 'Self-adjustment works through wages and input prices, which shift SRAS. AD does not move without a policy or a shock.'],
          [w(d, 'The government cuts its spending to close the gap', 'The government raises its spending to close the gap'), 'That is fiscal policy. Self-adjustment is what happens with no policy at all.']
        ], gap, ['wage', 'input price']),
        L('sras', function(e){ return w(e, 'SRAS shifts left', 'SRAS shifts right'); }, d, [
          [w(d, 'LRAS shifts left', 'LRAS shifts right'), 'Full-employment output does not change when wages adjust. SRAS moves.'],
          [w(d, 'AD shifts left', 'AD shifts right'), 'Wages and input prices are costs of production: they shift SRAS, not AD.']
        ], fixd, ['SRAS', 'short-run aggregate supply']),
        L('back', function(e){ return w(e, 'Real output returns to full employment at a higher price level', 'Real output returns to full employment at a lower price level'); }, d, [
          [w(d, 'Real output stays above full employment for good', 'Real output stays below full employment for good'), 'In the long run wages adjust until output is back at full employment (LRAS).'],
          [w(d, 'Real output returns to full employment because LRAS shifts to meet it', 'Real output returns to full employment because LRAS shifts to meet it'), 'LRAS does not move when wages adjust: SRAS shifts until it meets AD on LRAS.']
        ], fixd, ['full employment', 'price level'])
      ];
    }
    return { family: family, variant: variant, dir: d, title: title, intro: intro, links: links, names: N };
  }

  /* The choice step for link i (i >= 1). */
  var SKIP_WHY = function(ch, i){ return 'Not yet: that comes later. First, ' + lc(ch.links[i].say) + '. Name every link in order.'; };
  function lc(t){ return /^[A-Z]{2}/.test(t) || PROPER.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function next(ch, i, r){
    var link = ch.links[i], seen = {}, opts = [];
    function add(t, why){ var k = t.toLowerCase(); if(seen[k]) return; seen[k] = 1; opts.push([cap(t) + '.', why]); }
    add(link.say, rightWhy(ch, i));
    var cands = [];
    if(link.flip) cands.push([link.flip, 'Right link, wrong direction: ' + lc(link.say) + '.']);
    if(ch.links[i + 1]) cands.push([ch.links[i + 1].say, SKIP_WHY(ch, i)]);
    link.traps.forEach(function(t){ cands.push(t); });
    // Four choices: the wrong way and the skipped link when there are traps enough, else as many as exist.
    var head = cands.slice(0, 2), tail = M.shuffle(r, cands.slice(2));
    head.concat(tail).forEach(function(c){ if(opts.length < 4) add(c[0], c[1]); });
    return { key: link.id, kind: 'choice', label: i === 1 ? 'What is the very first link?' : 'What is the very next link?', options: opts.map(function(o){ return o[0]; }), why: opts.map(function(o){ return o[1]; }), correct: 0,
      practice: link.id === 'outcome' || link.id === 'back' ? '3.A' : ch.family === 'open' ? '3.B' : '2.A' };
  }
  function rightWhy(ch, i){
    var l = ch.links[i], p = ch.links[i - 1];
    return cap(lc(p.say)) + ', so ' + lc(l.say) + '.';
  }

  /* The "Make it specific" sentence: one blank per link, graded by ApMacroGrade.specific (every slot exactly). */
  function builder(ch, r){
    var slots = {}, parts = [cap(ch.links[0].say)];
    ch.links.slice(1).forEach(function(l, k){
      var opts = [[l.say, '']], seen = {}; seen[l.say.toLowerCase()] = 1;
      [l.flip ? [l.flip, 'That is the right link the wrong way.'] : null].concat(l.traps).forEach(function(t){ if(t && !seen[t[0].toLowerCase()] && opts.length < 3){ seen[t[0].toLowerCase()] = 1; opts.push([t[0], t[1]]); } });
      var order = M.shuffle(r, opts.map(function(o, j){ return j; }));
      var name = 'link' + (k + 2);
      slots[name] = { label: 'Link ' + (k + 2), options: order.map(function(j){ return lc(opts[j][0]); }), correct: order.indexOf(0), why: order.map(function(j){ return opts[j][1]; }) };
      parts.push('{' + name + '}');
    });
    return { slots: slots, template: parts.join(' → ') };
  }
  /* Write it out as one choice: the whole chain against three sentences that fail in the ways readers see (a link
     the wrong way, a trap in place of a link, a link left out). The wrong sentences share their faults, so no option
     agrees with the others at every link (review M1, 2026-12-23: when each wrong sentence was the key with one edit,
     the option sharing the most links with the rest was always the key). Two patterns, drawn at random:
       A  at one link k: two sentences carry the same fault (one also leaves out another link), the third a different
          fault at the same link. The key is the only sentence right at k, and it shares fewer links than the one
          with the single shared fault.
       B  two links k and j: one sentence is wrong at k, one at j, one at both, with the same faults. Every sentence
          shares as many links as every other: a tie, so counting links finds nothing.
     The one with a link left out is never the only longest; scripts/test/apmacro-tool-macro1-depth.test.mjs caps
     the majority pick and the length cue at 40%. */
  function joinLinks(list){ return list.filter(function(t){ return t != null; }).map(function(t, k){ return k ? lc(t) : cap(t); }).join(' → ') + '.'; }
  function sentence(ch, r){
    var says = ch.links.map(function(l){ return l.say; }), n = says.length;
    var pos = []; for(var q = 1; q < n; q++) if(ch.links[q].traps.length) pos.push(q);
    var k = pos[Math.floor(r() * pos.length)], rest = pos.filter(function(x){ return x !== k; });
    var j = rest.length ? rest[Math.floor(r() * rest.length)] : (k === n - 1 ? n - 2 : n - 1);
    function fault(kind, at){
      var l = ch.links[at];
      if(kind === 'flip') return { text: l.flip, why: 'one link points the wrong way: it should read "' + lc(l.say) + '"' };
      var tr = l.traps[0];
      return { text: tr[0], why: '"' + lc(tr[0]) + '" is a trap: ' + lc(tr[1]).replace(/\.$/, '') };
    }
    function edit(list){ var out = says.slice(); list.forEach(function(e){ out[e[0]] = e[1]; }); return out; }
    function both(a, b){ return 'Two links are wrong: ' + a + '; and ' + b + '.'; }
    var opts = [[joinLinks(says), 'Right: every link named, in order, each pointing the right way.']];
    var shared = r() < 0.5 ? 'flip' : 'trap', other = shared === 'flip' ? 'trap' : 'flip';
    if(r() < 0.5 && j >= 1){
      // pattern A
      var fs = fault(shared, k), fo = fault(other, k), miss = 'a link is left out: "' + lc(says[j]) + '"';
      opts.push([joinLinks(edit([[k, fs.text]])), cap(fs.why) + '.']);
      opts.push([joinLinks(edit([[k, fs.text], [j, null]])), both(fs.why, miss)]);
      opts.push([joinLinks(edit([[k, fo.text]])), cap(fo.why) + '.']);
    } else {
      // pattern B: the same fault kind or two kinds, at k and at j
      var fk = fault(shared, k), fj = fault(r() < 0.5 ? shared : other, j);
      opts.push([joinLinks(edit([[k, fk.text]])), cap(fk.why) + '.']);
      opts.push([joinLinks(edit([[j, fj.text]])), cap(fj.why) + '.']);
      opts.push([joinLinks(edit([[k, fk.text], [j, fj.text]])), both(k < j ? fk.why : fj.why, k < j ? fj.why : fk.why)]);
    }
    var seen = {}, keep = [];
    opts.forEach(function(o){ var key = o[0].toLowerCase(); if(!seen[key]){ seen[key] = 1; keep.push(o); } });
    return { key: ch.family, kind: 'choice', label: 'Which sentence explains the whole chain, specific enough to earn the point?', options: keep.map(function(o){ return o[0]; }), why: keep.map(function(o){ return o[1]; }), correct: 0, practice: '2.A' };
  }
  /* The free-text hints for writing the chain out (flags: directional and mechanism, both ApMacroGrade.flags rules),
     and each link's words. */
  function write(ch){
    return { write: { directional: true, mechanism: true }, links: ch.links.map(function(l){ return { id: l.id, say: l.say, words: l.words }; }) };
  }
  /* Which links a written chain names (by their words): hints only. */
  function covered(ch, text){
    var t = ' ' + String(text || '').toLowerCase() + ' ';
    return ch.links.map(function(l){ return l.words.some(function(x){ return t.indexOf(x.toLowerCase()) > -1; }); });
  }

  /* ---------------------------------------------- the situations (depth: an invented country, its numbers, a cause) */
  var LETTERS = ['Country X', 'Country N', 'Country R', 'Country Z'];
  function pct(r, lo, hi){ return (lo + Math.floor(r() * ((hi - lo) * 10 + 1)) / 10).toFixed(1).replace(/\.0$/, '') + '%'; }
  var GAP_CAUSE = {
    rec: ['a sharp fall in consumer confidence', 'a recession among its trading partners', 'a crash in stock and house prices', 'a drop in business investment'],
    inf: ['a surge in consumer confidence', 'a boom among its trading partners', 'a rally in stock and house prices', 'a jump in business investment']
  };
  function situation(r, fam, variant, d, ch){
    var who = r.pick(LETTERS);
    if(fam === 'open'){
      var why = d > 0 ? r.pick(['after its central bank tightens policy', 'as its government borrows heavily', 'as investors expect faster growth there']) : r.pick(['after its central bank eases policy', 'as its government borrows less', 'as investors expect slower growth there']);
      var who2 = variant === 'abroad' ? ch.names.abroad : ch.names.home;
      return ch.names.home + ' (currency: the ' + ch.names.cur + ') trades with ' + ch.names.abroad + '. Real interest rates in ' + who2 + ' ' + (d > 0 ? 'rise' : 'fall') + ' ' + why + ', while rates elsewhere stay the same.';
    }
    if(fam === 'crowding') return who + ' has full employment and a budget deficit of ' + r.pick([2, 3, 4, 5, 6]) + '% of GDP. ' + ch.intro;
    if(fam === 'selfadjust'){
      var cause = r.pick(d > 0 ? GAP_CAUSE.inf : GAP_CAUSE.rec);
      return who + ' was at full employment until ' + cause + '. Unemployment is now ' + (d > 0 ? pct(r, 2.4, 3.6) : pct(r, 6.5, 9.5)) + ', ' + (d > 0 ? 'below' : 'above') + ' its natural rate of ' + pct(r, 4, 5.5) + '. ' + ch.intro;
    }
    // fiscal and monetary: expansionary in a recession, contractionary against inflation
    var state = d > 0 ? 'unemployment is ' + pct(r, 6.5, 9.5) + ' and inflation ' + pct(r, 0.5, 1.8) : 'inflation is ' + pct(r, 4.5, 8.5) + ' and unemployment ' + pct(r, 2.5, 3.8);
    return who + ': ' + state + '. ' + ch.intro;
  }

  /* ---------------------------------------------- the drills */
  function generate(r, c, type){
    var fams = c.families || FAMILIES.map(function(f){ return f.id; });
    var isWrite = type === 'write' || (!type && (c.types || []).indexOf('write') > -1 && (c.types || []).length === 1);
    var fam = !isWrite && type && fams.indexOf(type) > -1 ? type : r.pick(fams), F = familyOf(fam);
    var variant = r.pick(c.variants || F.variants.map(function(v){ return v.id; })), d = r.pick(c.dirs || [1, -1]);
    var ch = chain(fam, variant, d, fam === 'open' ? r.pick(PAIRS) : null);
    var sol = ch.links.map(function(l, k){ return (k ? '→ ' : '') + cap(l.say) + '.'; });
    var given = { family: fam, variant: variant, dir: d, names: fam === 'open' ? ch.names : null };
    if(isWrite){
      var st = sentence(ch, r);
      return { ctx: c.id, topic: c.topic, type: 'write', text: '<p>' + situation(r, fam, variant, d, ch) + ' On the exam you are asked to explain the effect, from the ' + (fam === 'selfadjust' ? 'gap' : 'change') + ' to the end.</p>', steps: [st], solution: sol, given: given, figure: { kind: 'chain' } };
    }
    var steps = [];
    for(var i = 1; i < ch.links.length; i++) steps.push(next(ch, i, r));
    var text = '<p>' + situation(r, fam, variant, d, ch) + ' Build the chain: choose each link in order, from the ' + (fam === 'selfadjust' ? 'gap' : 'change') + ' to the end.</p>';
    return { ctx: c.id, topic: c.topic, type: fam, text: text, steps: steps, solution: sol, given: given, figure: { kind: 'chain' } };
  }

  M.register('policyChain', {
    FAMILIES: FAMILIES, familyOf: familyOf, PAIRS: PAIRS, lc: lc, chain: chain, next: next, builder: builder, sentence: sentence, write: write, covered: covered,
    TYPES: FAMILIES.map(function(f){ return f.id; }),
    generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
