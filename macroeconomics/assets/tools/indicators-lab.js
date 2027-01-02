/* Economic indicators lab page (skills tool, free; docs/apmacro-spec.md section 6; tools v2:
   docs/tools-v2-apmacro-indicators-lab-brief.md). Mounts into #app with ApMacroTools.kit2; the model is
   ApMacroMath.indicatorsLab (macroeconomics/assets/tools/math/indicators-lab.js): every number on the picture comes
   from it (ApMacroCalc recipes), and every total printed on the picture is the sum of what is drawn.

   EXPLORE: explore() below, five tabs on one drawn stage (each once its topic is published):
     GDP        an economy's transactions as tags on a street: tap one and it flies into its jar (C, I, G, exports;
                an import lands in C or I and its twin in −M) or into "Not in GDP" with the reason; the jars hold one
                coin per $10 billion and GDP = C + I + G + X − M is their sum. New economy deals another.
     Prices     a shop counter with the basket (10 pizzas, 4 movie tickets, 4 cans of 5 gallons of gas) and two
                receipts, the base year's and this year's: the CPI is this year's total ÷ the base year's × 100. The
                year knob on the calendar is the main control; the base year a quiet setting.
     Real GDP   the year's output in a yard (crates of 100 loaves, bikes) priced twice: at this year's prices
                (nominal GDP) and at 2021's (real GDP); the gap is only prices, and the deflator is their ratio.
     Jobs       100 adults in three places (at work, the job center with its three lines, not in the labor force);
                what happens walks people between places, and the bracket and the rates follow the people as they
                arrive.
     Interest   a loan at a bank counter: the nominal rate, inflation and the real rate that is left as arrows on a
                percent ruler, with the expected inflation the loan was priced on: who gains when inflation surprises.
   TEST YOURSELF: ApMacroTools.drill with the model's eight kinds (record ids indicators-lab:<context>:<step>). */
(function(){
  'use strict';
  var EA = window.EconArt;   // the drawn people, buildings and landscape (assets/course/econ-art.js)
  var T = window.ApMacroTools, M = window.ApMacroMath;
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers and formulas'); })();
  if(!T || !M || !M.indicatorsLab || M.indicatorsLab.stub) return;
  var IL = M.indicatorsLab, esc = T.esc, n = IL.n;

  T.mount('indicators-lab', function(app, data){
    T.kit2(app, { slug: 'indicators-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  function f1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function money(x, d){ var v = d ? M.fixed(Math.abs(x), 2) : String(Math.round(Math.abs(x))); var p = v.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 ? '−' : '') + '$' + p.join('.'); }
  function cap(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }

  // the short names of the transactions on the street (the long ones are in the model)
  var SHORT = { fridge: 'New fridge', haircut: 'Haircut', rent: 'Rent', groceries: 'Groceries', dentist: 'Dentist visit', trucks: 'New trucks', house: 'New house',
    inventory: 'Unsold sofas', datacenter: 'Data center', firefighters: 'Firefighters\u2019 pay', bridge: 'New bridge', ship: 'Navy ship', soybeans: 'Soybeans to Japan',
    tourist: 'Tourist\u2019s hotel', plane: 'Plane to India', laptops: 'Laptops from China', scanner: 'Scanners from Germany', socsec: 'Social Security',
    ubenefit: 'Jobless benefits', stock: 'Shares of stock', bond: 'Savings bond', usedcar: 'Used car', flour: 'Bakery\u2019s flour', cooking: 'Dinner at home', mexico: 'Car plant in Mexico' };
  var REASON = { socsec: 'a transfer', ubenefit: 'a transfer', stock: 'financial', bond: 'financial', usedcar: 'a used good', flour: 'intermediate', cooking: 'unpaid home work', mexico: 'made abroad' };
  var JAR = { C: 'C', I: 'I', G: 'G', X: 'X', CM: 'C', IM: 'I', none: 'out' };
  var JARS = [{ id: 'C', name: 'C', long: 'Consumption' }, { id: 'I', name: 'I', long: 'Investment' }, { id: 'G', name: 'G', long: 'Government' }, { id: 'X', name: 'X', long: 'Exports' }, { id: 'M', name: '−M', long: 'Imports' }, { id: 'out', name: 'Not in GDP', long: 'Not in GDP' }];
  var COIN = 10;   // one coin is $10 billion

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var live = {}; (data.contexts || []).forEach(function(c){ live[c.id] = 1; });
    var ALL = [{ value: 'gdp', ctx: 'gdp', label: 'GDP', short: 'GDP' }, { value: 'prices', ctx: 'prices', label: 'Prices (CPI)', short: 'CPI' }, { value: 'real', ctx: 'real', label: 'Real GDP', short: 'Real' }, { value: 'jobs', ctx: 'jobs', label: 'Jobs', short: 'Jobs' }, { value: 'rates', ctx: 'rates', label: 'Interest rates', short: 'Rates' }];
    var items = ALL.filter(function(x){ return live[x.ctx]; });
    if(!items.length) items = ALL.slice(0, 1);
    var st = { tab: items[0].value, mode: 'explore', seed: 7, econ: null, placed: {}, fly: null,
      y: 3, sy: 3, base: 0, ry: 3, sry: 3,
      jobs: null, people: [], ev: null,
      i: 6, si: 6, pi: 4, spi: 4, pe: 3 };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(items.some(function(i){ return i.value === q0; })) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false;
    var stage = el('div', 'ilx');
    var tabs = K.tabs({ label: 'Indicators lab', value: st.tab, big: true, items: items.map(function(x){ return { value: x.value, label: x.label, short: x.short }; }), onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { gdp: 'Only new, final, domestic output counts in GDP', prices: 'The CPI prices the same basket every year', real: 'Real GDP takes the price change out', jobs: 'Unemployment counts only people looking for work', rates: 'The real rate is the nominal rate minus inflation' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = el('div', 'ilx-scene');
    sceneBox.innerHTML = '<svg class="ilx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Indicators lab picture" data-ls-text="keep"><g class="ilx-bg"></g><g class="ilx-fg"></g></svg><div class="ilx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.ilx-bg'), gFg = svg.querySelector('.ilx-fg'), fade = sceneBox.querySelector('.ilx-fade');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'ilx-lines');
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var liveEl = el('p', 'tk2-sr'); liveEl.setAttribute('aria-live', 'polite'); stage.appendChild(liveEl);
    function setH(node, h){ if(node.__h !== h){ node.__h = h; node.innerHTML = h; } }
    function sayAll(label){ var t = cause.text(); if(liveEl.__t !== t){ liveEl.__t = t; liveEl.textContent = t; } if(svg.__l !== label){ svg.__l = label; svg.setAttribute('aria-label', label); } }
    var ref = el('div', 'ls-sec ilx-ref');
    var MC = document.createElement('canvas').getContext('2d'), FONT = null;
    function tw(t, fs, wt){ if(!FONT) FONT = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FONT; return MC.measureText(t).width; }

    /* ---------------------------------------------------- controls on the picture */
    function btn(text, cls){ var b = el('button', 'ilx-btn ' + (cls || '')); b.type = 'button'; b.textContent = text; layer.el.appendChild(b); return b; }
    var newB = btn('New economy', 'ilx-new'), resetB = btn('Start over', 'ilx-reset');
    var evPick = el('label', 'ilx-pk');
    evPick.innerHTML = '<span class="ilx-pk-l">What happens?</span><select aria-label="What happens? Pick an event that moves people"><option value="">Pick an event</option>' + IL.EVENTS.map(function(e){ return '<option value="' + e.id + '">' + esc(e.name) + '</option>'; }).join('') + '</select>';
    layer.el.appendChild(evPick);
    var evSel = evPick.querySelector('select');
    var basePick = el('label', 'ilx-pk ilx-bpk');
    basePick.innerHTML = '<span class="ilx-pk-l">Base year</span><select aria-label="Base year: the year whose basket cost is 100">' + IL.YEARS.map(function(y, i){ return '<option value="' + i + '">' + y + '</option>'; }).join('') + '</select>';
    layer.el.appendChild(basePick);
    var baseSel = basePick.querySelector('select');
    var taps = [];

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 640; return clamp(window.innerHeight - (sc.top + window.scrollY) - 112, 430, 740); }
    function geo(W){ var g = { W: W, phone: W < 640, f: W < 640 ? 12 : 13 }; g.H = availH(g.phone); return g; }

    /* ---------------------------------------------------- knobs */
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    var kYear = K.drag(layer, { key: 'apmacro-ilx-year', label: 'Year: drag along the calendar, 2021 to 2025', min: 0, max: 4, step: 1, value: 3, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'Year ' + IL.YEARS[v]; }, tag: function(v){ return String(IL.YEARS[v]); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('year'); if(st.tab === 'prices') st.y = v; else st.ry = v; ease(); } });
    var kNom = K.handle(layer, { key: 'apmacro-ilx-i', label: 'Nominal interest rate: drag the green arrow up or down, 0% to 12%', value: 6, min: 0, max: 12, step: 0.5, chip: true, bounds: bnd,
      at: function(v){ return rulerPt(v, 'i'); }, pick: function(x, y){ return pickRuler(y, 0, 12); }, dir: function(){ return 90; },
      valuetext: function(v){ return 'Nominal rate ' + n(v, 1) + '%'; }, tag: function(v){ return 'Nominal ' + n(v, 1) + '%'; }, tagSide: function(){ return 'left'; },
      onStart: function(){ dragging = true; }, onInput: function(v){ hideCue(true); tourDid('rate'); st.i = v; st.si = v; paint(); }, onEnd: function(){ dragging = false; paint(); } });
    var kInf = K.handle(layer, { key: 'apmacro-ilx-pi', label: 'Inflation: drag the red arrow, from 2% deflation to 10%', value: 4, min: -2, max: 10, step: 0.5, chip: false, bounds: bnd,
      at: function(v){ return rulerPt(v, 'pi'); }, pick: function(x, y){ return pickInf(y); }, dir: function(){ return 90; },
      valuetext: function(v){ return 'Inflation ' + n(v, 1) + '%'; }, tag: function(v){ return 'Inflation ' + n(v, 1) + '%'; }, tagSide: function(){ return 'right'; },
      onStart: function(){ dragging = true; }, onInput: function(v){ hideCue(true); tourDid('rate'); st.pi = v; st.spi = v; paint(); }, onEnd: function(){ dragging = false; paint(); } });
    var kExp = K.drag(layer, { key: 'apmacro-ilx-pe', label: 'Expected inflation when the loan was signed: 0% to 8%', min: 0, max: 8, step: 0.5, value: 3, track: [0, 0, 1, 0], quiet: true,
      valuetext: function(v){ return 'Expected inflation ' + n(v, 1) + '%'; }, tag: function(v){ return 'Expected ' + n(v, 1) + '%'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); st.pe = v; paint(); } });
    var CUES = {}; ['gdp', 'prices', 'real', 'jobs', 'rates'].forEach(function(t){ CUES[t] = K.cue(layer, { key: 'apmacro-ilx-' + t, text: { gdp: 'Tap a tag', prices: 'Drag the year', real: 'Drag the year', jobs: 'Pick what happens', rates: 'Drag the rate' }[t], side: t === 'prices' || t === 'real' ? 'left' : 'right', at: function(){ return cueAt(); } }); });
    var cue = { active: function(){ return CUES[st.tab].active(); }, show: function(){ CUES[st.tab].show(); }, place: function(){ CUES[st.tab].place(); }, hide: function(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); } };
    function cueAt(){
      if(!Gm) return [0, 0];
      if(st.tab === 'gdp' && Gm.cards && Gm.cards[0]){ var c = Gm.cards[0]; return [c.x + 30, Gm.cueY]; }
      if((st.tab === 'prices' || st.tab === 'real') && Gm.cal) return [Gm.cal.x0 + (Gm.cal.x1 - Gm.cal.x0) * (st.tab === 'prices' ? st.y : st.ry) / 4 - 24, Gm.cal.y + 26];
      if(st.tab === 'rates' && Gm.ru) { var p = rulerPt(st.i, 'i'); return [p[0] + 28, p[1] + 20]; }
      if(st.tab === 'jobs') return [Gm.phone ? 220 : 300, 28];
      return [0, 0];
    }
    function hideCue(u){ cue.hide(u); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; var had = cue.active(); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); st.fly = null;
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var mv = false;
        function go(k, sk, tol, rate){ var d = st[k] - st[sk]; if(Math.abs(d) < tol){ st[sk] = st[k]; return; } mv = true; st[sk] += d * Math.min(1, rate * dt); }
        go('y', 'sy', 0.004, 7); go('ry', 'sry', 0.004, 7);
        if(st.fly){ st.fly.t = Math.min(1, st.fly.t + dt / 0.6); if(st.fly.t >= 1){ st.placed[st.fly.id] = true; st.fly = null; } else mv = true; }
        st.people.forEach(function(p){ if(p.t < 1){ p.t = Math.min(1, p.t + dt / (0.7 + p.d)); mv = true; } });
        paint();
        if(mv) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ st.sy = st.y; st.sry = st.ry; if(st.fly){ st.placed[st.fly.id] = true; st.fly = null; } st.people.forEach(function(p){ p.t = 1; }); }
    function busy(){ return !!raf; }

    /* ======================================================== GDP */
    function newEcon(seed){ st.seed = seed; st.econ = IL.economy(M.rng(seed)); st.placed = {}; st.fly = null; }
    newEcon(7);
    function tapCard(id){
      hideCue(true); tourDid('tap');
      if(st.fly){ st.placed[st.fly.id] = true; st.fly = null; }
      if(st.placed[id]){ delete st.placed[id]; st.last = { id: id, back: true }; xfade(); paint(); return; }
      st.last = { id: id };
      if(K.reduced()){ st.placed[id] = true; xfade(); paint(); return; }
      st.fly = { id: id, t: 0 }; ease();
    }
    newB.addEventListener('click', function(){ hideCue(true); newEcon(st.seed + 1); st.last = null; xfade(); layoutNow(true); });
    function jarOf(t){ return JAR[t.cat]; }
    // what is in each jar: from the tags that have landed (a tag in flight is not counted until it lands)
    function jarTotals(){
      var s = { C: 0, I: 0, G: 0, X: 0, M: 0, out: 0 }, coins = { C: [], I: [], G: [], X: [], M: [], out: [] };
      st.econ.forEach(function(t){ if(!st.placed[t.id]) return; var j = jarOf(t); s[j] += t.amt; coins[j].push(t); if(t.cat === 'CM' || t.cat === 'IM'){ s.M += t.amt; coins.M.push(t); } });
      s.gdp = s.C + s.I + s.G + s.X - s.M; return { s: s, coins: coins };
    }
    function paintGdp(){
      var g = Gm, W = g.W, ph = g.phone, f = g.f, bg = '', fg = '', econ = st.econ;
      // the street: the tags in rows
      var cols = ph ? 2 : W < 900 ? 4 : 5, rows = Math.ceil(econ.length / cols), cw = (W - 24 - (cols - 1) * 10) / cols, ch = ph ? 50 : 54, top = 56;
      var streetH = rows * (ch + 12) + 60; g.cueY = top + rows * (ch + 12) + 22;
      bg += '<rect class="ilx-sky" x="8" y="' + top + '" width="' + f1(W - 16) + '" height="' + f1(streetH) + '" rx="12"/>';
      bg += '<rect class="ilx-road" x="8" y="' + f1(top + streetH - 18) + '" width="' + f1(W - 16) + '" height="18"/>';
      for(var b = 0; b < Math.floor((W - 16) / 70); b++){ var bx = 14 + b * 70, bh = 30 + ((b * 29) % 4) * 10; bg += b % 4 === 2 ? EA.shop(bx, top + streetH - 18, 56, 34 + (b % 3) * 4, { k: b }) : b % 4 === 3 ? EA.house(bx + 6, top + streetH - 18, 44, 26, { k: b }) : EA.office(bx, top + streetH - 18, 56, bh, { k: b, rows: Math.max(2, Math.round(bh / 13)), cols: 4, lit: (b * 5) % 9 }); }
      g.cards = [];
      econ.forEach(function(t, i){
        var r = Math.floor(i / cols), c = i % cols, x = 12 + c * (cw + 10), y = top + 10 + r * (ch + 12);
        g.cards.push({ id: t.id, x: x, y: y, w: cw, h: ch });
      });
      // the jars
      var jt = jarTotals(), jTop = top + streetH + 16, jw = Math.min((W - 24) / 6 - 10, 120), jh = ph ? 140 : clamp(g.H0 - jTop - 110, 130, 180), gap = (W - 24 - 6 * jw) / 5;
      g.jars = {};
      JARS.forEach(function(j, k){
        var x = 12 + k * (jw + gap), y0 = jTop + 22, y1 = y0 + jh;
        g.jars[j.id] = { x: x, y0: y0, y1: y1, w: jw };
        bg += '<path class="ilx-jar' + (j.id === 'M' ? ' is-m' : j.id === 'out' ? ' is-out' : '') + '" d="M' + f1(x + 6) + ' ' + f1(y0) + 'h' + f1(jw - 12) + 'q6 0 6 12V' + f1(y1 - 8) + 'q0 8 -8 8H' + f1(x + 8) + 'q-8 0 -8 -8V' + f1(y0 + 12) + 'q0 -12 6 -12Z"/>';
        // one coin per $10 billion, stacked from the bottom, each tag's coins in its own shade
        var cs = Math.min(22, (jw - 16) / 2.4), per = Math.max(1, Math.floor((jw - 12) / (cs + 2))), nC = 0;
        jt.coins[j.id].forEach(function(t, ti){ for(var q = 0; q < Math.round(t.amt / COIN); q++){ var rr = Math.floor(nC / per), cc = nC % per; bg += '<ellipse class="ilx-coin' + (j.id === 'M' ? ' is-m' : j.id === 'out' ? ' is-out' : ' is-' + (ti % 2)) + '" cx="' + f1(x + 6 + cc * (cs + 2) + cs / 2) + '" cy="' + f1(y1 - 8 - rr * (cs * 0.5) - cs * 0.3) + '" rx="' + f1(cs / 2) + '" ry="' + f1(cs * 0.28) + '"/>'; nC++; } });
        fg += tx(x + jw / 2, jTop + 14, ph ? j.name : (j.id === 'out' ? j.name : j.name + ': ' + j.long), 'ilx-jl' + (j.id === 'M' ? ' is-m' : ''), 'middle', ph ? 11.5 : f);
        fg += tx(x + jw / 2, y1 + 18, (j.id === 'M' && jt.s.M ? '−' : '') + '$' + jt.s[j.id] + 'B', 'ilx-jv' + (j.id === 'M' ? ' is-m' : j.id === 'out' ? ' is-out' : ''), 'middle', f);
      });
      // GDP: the sum of the jars as drawn
      var s = jt.s, eqY = jTop + 22 + jh + 46;
      var line = 'GDP = C + I + G + X − M = ' + s.C + ' + ' + s.I + ' + ' + s.G + ' + ' + s.X + ' − ' + s.M + ' = $' + s.gdp + 'B';
      if(ph && tw(line, f, 900) > W - 24) { fg += tx(W / 2, eqY, 'GDP = C + I + G + X − M', 'ilx-gdp', 'middle', f); fg += tx(W / 2, eqY + 20, s.C + ' + ' + s.I + ' + ' + s.G + ' + ' + s.X + ' − ' + s.M + ' = $' + s.gdp + 'B', 'ilx-gdp', 'middle', f); eqY += 20; }
      else fg += tx(W / 2, eqY, line, 'ilx-gdp', 'middle', f + 1);
      g.H = eqY + 20;
      // the tags (drawn over the jars: a flying tag is drawn last)
      var flyOut = '';
      econ.forEach(function(t, i){
        var c = g.cards[i], done = !!st.placed[t.id], flying = st.fly && st.fly.id === t.id;
        var o = '<g class="ilx-tag' + (done ? ' is-done' : '') + '">';
        var x = c.x, y = c.y;
        if(flying){ var J = g.jars[jarOf(t)], tt = st.fly.t, e = tt < 0.5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2, tx1 = J.x + J.w / 2 - c.w / 2, ty1 = J.y0 + 6; x = c.x + (tx1 - c.x) * e; y = c.y + (ty1 - c.y) * e - Math.sin(Math.PI * e) * 40; }
        o += '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(c.w) + '" height="' + f1(c.h) + '" rx="8"/><circle class="ilx-hole" cx="' + f1(x + 10) + '" cy="' + f1(y + c.h / 2) + '" r="3"/>';
        var nm = SHORT[t.id] || t.id, fs = ph ? 11.5 : 12.5; while(fs > 11 && tw(nm, fs, 800) > c.w - 52) fs -= 0.5;
        var nmT = nm; while(tw(nmT, fs, 800) > c.w - 52 && nmT.length > 4) nmT = nmT.slice(0, -2) + '…';
        o += tx(x + 18, y + 20, nmT, 'ilx-tn', 'start', fs) + tx(x + 18, y + c.h - 10, '$' + t.amt + 'B' + (done ? ' → ' + (t.cat === 'none' ? 'not in GDP' : t.cat === 'CM' ? 'C and −M' : t.cat === 'IM' ? 'I and −M' : t.cat) : ''), 'ilx-ta' + (done && t.cat === 'none' ? ' is-out' : ''), 'start', 11.5);
        o += '</g>';
        if(flying) flyOut = o; else bg += o;
      });
      setH(gBg, bg); setH(gFg, fg + flyOut);
      // the tap targets over the tags
      while(taps.length < econ.length) taps.push(K.tap(layer, { key: 'apmacro-ilx-tag', label: '', box: [0, 0, 1, 1], chip: false, onClick: (function(k){ return function(){ var t = st.econ[k]; if(t) tapCard(t.id); }; })(taps.length) }));
      taps.forEach(function(tp, k){ var t = econ[k]; if(!t){ tp.el.hidden = true; return; } tp.el.hidden = false; var c = g.cards[k]; tp.place([c.x, c.y, c.w, c.h]); tp.el.setAttribute('aria-label', t.text + ' $' + t.amt + ' billion. ' + (st.placed[t.id] ? 'In ' + (t.cat === 'none' ? 'Not in GDP' : t.cat) + '; tap to take it back.' : 'Tap to count it.')); if(tp.pressed) tp.pressed(!!st.placed[t.id]); });
      // the cause line: the last tag
      var lt = st.last && econ.filter(function(t){ return t.id === st.last.id; })[0], settled = !st.fly;
      if(!lt) cause.set([{ t: 'GDP $' + s.gdp + 'B', role: 'gdp' }, { t: ph ? 'tap a tag' : 'tap a tag to count it', role: 'muted' }]);
      else if(!settled) cause.set([{ t: SHORT[lt.id] + ' $' + lt.amt + 'B', role: 'ev' }, { t: 'moving…', role: 'muted' }]);
      else if(st.last.back) cause.set([{ t: SHORT[lt.id] + ' taken back', role: 'muted' }, { t: 'GDP $' + s.gdp + 'B', role: 'gdp' }]);
      else {
        var cat = lt.cat, parts = [{ t: SHORT[lt.id] + ' $' + lt.amt + 'B', role: 'ev' }];
        if(cat === 'none') parts.push({ t: REASON[lt.id] || 'not new output', role: 'out' }, { t: 'not in GDP', role: 'out' });
        else if(cat === 'CM' || cat === 'IM') parts.push({ t: (cat === 'CM' ? 'C' : 'I') + ' +' + lt.amt, role: 'in' }, { t: '−M −' + lt.amt, role: 'm' }, { t: 'GDP +0', role: 'gdp' });
        else parts.push({ t: cat + ' +' + lt.amt, role: 'in' }, { t: 'GDP $' + s.gdp + 'B', role: 'gdp' });
        cause.set(parts); cause.take(lt.why);
      }
      sayAll('GDP picture: ' + econ.length + ' transactions, ' + Object.keys(st.placed).length + ' counted. C ' + s.C + ', I ' + s.I + ', G ' + s.G + ', exports ' + s.X + ', imports ' + s.M + ', not in GDP ' + s.out + ' (billions); GDP ' + s.gdp + ' billion.');
    }

    /* ======================================================== Prices */
    function calX(v){ return Gm.cal.x0 + (Gm.cal.x1 - Gm.cal.x0) * v / 4; }
    function calendar(bg, fg, yv, f){
      var c = Gm.cal, o = '';
      o += '<rect class="ilx-cal" x="' + f1(c.x0 - 26) + '" y="' + f1(c.y - 30) + '" width="' + f1(c.x1 - c.x0 + 52) + '" height="56" rx="10"/>';
      o += '<rect class="ilx-track" x="' + f1(c.x0) + '" y="' + f1(c.y - 3) + '" width="' + f1(c.x1 - c.x0) + '" height="6" rx="3"/>';
      var t = '';
      IL.YEARS.forEach(function(y, i){ var x = calX(i); o += '<path class="ilx-tick" d="M' + f1(x) + ' ' + f1(c.y - 8) + 'v16"/>'; t += tx(x, c.y + 22, String(y), 'ilx-cy' + (i === Math.round(yv) ? ' is-on' : ''), 'middle', 11.5); });
      return { bg: bg + o, fg: fg + t };
    }
    function pizza(x, y, r){ return '<g class="ilx-pz"><circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '"/><circle class="ilx-pz-c" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r * 0.78) + '"/><circle class="ilx-pz-p" cx="' + f1(x - r * 0.3) + '" cy="' + f1(y - r * 0.2) + '" r="' + f1(r * 0.14) + '"/><circle class="ilx-pz-p" cx="' + f1(x + r * 0.28) + '" cy="' + f1(y + r * 0.25) + '" r="' + f1(r * 0.14) + '"/></g>'; }
    function ticket(x, y, w){ return '<path class="ilx-tk" d="M' + f1(x) + ' ' + f1(y) + 'h' + f1(w) + 'v' + f1(w * 0.18) + 'a' + f1(w * 0.12) + ' ' + f1(w * 0.12) + ' 0 0 0 0 ' + f1(w * 0.24) + 'v' + f1(w * 0.18) + 'h' + f1(-w) + 'v' + f1(-w * 0.18) + 'a' + f1(w * 0.12) + ' ' + f1(w * 0.12) + ' 0 0 0 0 ' + f1(-w * 0.24) + 'Z"/>'; }
    function can(x, y, w){ return '<g class="ilx-can"><rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(w * 1.25) + '" rx="3"/><rect class="ilx-can-s" x="' + f1(x + w * 0.62) + '" y="' + f1(y - w * 0.22) + '" width="' + f1(w * 0.22) + '" height="' + f1(w * 0.26) + '"/></g>'; }
    function receipt(x, y, w, title, lines, total, foot, cls, f){
      var lh = f + 10, h = 30 + lines.length * lh + 34 + (foot ? lh : 0), o = '', t = '';
      o += '<path class="ilx-rc ' + (cls || '') + '" d="M' + f1(x) + ' ' + f1(y) + 'h' + f1(w) + 'v' + f1(h) + 'l-8 6l-8 -6l-8 6l-8 -6l-8 6l-8 -6' + (function(){ var s = '', k = 0, left = w - 48; while(left > 8){ s += (k % 2 ? 'l-8 6' : 'l-8 -6'); left -= 8; k++; } return s; })() + 'L' + f1(x) + ' ' + f1(y + h) + 'Z"/>';
      t += tx(x + 12, y + 20, title, 'ilx-rh', 'start', f);
      lines.forEach(function(l, i){ t += tx(x + 12, y + 30 + (i + 1) * lh - 4, l[0], 'ilx-rl', 'start', f - 0.5) + tx(x + w - 12, y + 30 + (i + 1) * lh - 4, l[1], 'ilx-rl', 'end', f - 0.5); });
      var ty = y + 30 + lines.length * lh + 22;
      o += '<path class="ilx-rule" d="M' + f1(x + 10) + ' ' + f1(ty - 16) + 'H' + f1(x + w - 10) + '"/>';
      t += tx(x + 12, ty, 'Total', 'ilx-rt', 'start', f) + tx(x + w - 12, ty, total, 'ilx-rt', 'end', f);
      if(foot) t += tx(x + w - 12, ty + lh, foot, 'ilx-rf', 'end', f);
      return { bg: o, fg: t, h: h };
    }
    function paintPrices(){
      var g = Gm, W = g.W, ph = g.phone, f = g.f, bg = '', fg = '';
      var P = IL.prices(st.base), yi = Math.round(st.sy), yr = IL.YEARS[yi], B = IL.BASKET, set = Math.abs(st.sy - st.y) < 1e-9 && !dragging;
      // the counter with the basket
      var top = 56, ch = ph ? 150 : 170, cw = ph ? W - 16 : W * 0.46;
      bg += '<rect class="ilx-wall" x="8" y="' + top + '" width="' + f1(cw) + '" height="' + f1(ch) + '" rx="12"/><rect class="ilx-counter" x="8" y="' + f1(top + ch - 34) + '" width="' + f1(cw) + '" height="34"/>';
      var gx = 20, groupW = (cw - 36) / 3, base = top + ch - 40;
      var r = Math.min(ph ? 10 : 15, groupW / 12.5);
      for(var i = 0; i < B[0].q; i++){ var col = i % 5, row = Math.floor(i / 5); bg += pizza(gx + r + col * (r * 2 + 2), base - r - row * (r * 2 + 2), r); }
      var tkW = Math.min(ph ? 28 : 46, groupW / 4), gx2 = gx + groupW + 8;
      for(var k = 0; k < B[1].q; k++) bg += ticket(gx2 + (k % 2) * (tkW + 6), base - tkW * 0.6 - Math.floor(k / 2) * (tkW * 0.6 + 6), tkW);
      var cnW = Math.min(ph ? 20 : 34, groupW / 6), gx3 = gx + 2 * groupW + 12;
      for(var m = 0; m < 4; m++) bg += can(gx3 + m * (cnW + 6), base - cnW * 1.25, cnW);
      // the price tags, this year's
      [[gx, B[0]], [gx2, B[1]], [gx3, B[2]]].forEach(function(pr, j){ var label = B[j].q + ' ' + (j === 2 ? 'gal gas' : B[j].name.toLowerCase().replace('movie ', '')), price = money(B[j].p[yi], 1) + (j === 2 ? '/gal' : ' each');
        fg += tx(pr[0], top + 22, label, 'ilx-gn', 'start', ph ? 11.5 : f) + tx(pr[0], top + 22 + f + 9, price, 'ilx-gp', 'start', ph ? 11.5 : f); });
      fg += tx(gx3, base + 26, '4 cans × 5 gal', 'ilx-note', 'start', 11.5);
      // the receipts: the base year's and this year's, the same quantities
      var rw = ph ? (W - 28) / 2 : Math.min(260, (W - cw - 50) / 2), rx = ph ? 8 : cw + 24, ry = ph ? top + ch + 14 : top;
      var lineOf = function(t){ return B.map(function(b, j){ return [b.q + (j === 2 ? ' gal × ' : ' × ') + money(b.p[t], 1), money(b.q * b.p[t], 1)]; }); };
      var nm = function(b){ return b; };
      var r1 = receipt(rx, ry, rw, IL.YEARS[st.base] + (ph ? ' (base)' : ' basket, base year'), lineOf(st.base), money(P.cost[st.base], 1), 'CPI 100', 'is-base', ph ? 11.5 : f);
      var r2 = receipt(rx + rw + (ph ? 12 : 16), ry, rw, yr + (ph ? '' : ' basket'), lineOf(yi), money(P.cost[yi], 1), set ? 'CPI ' + n(P.cpi[yi], 1) : 'CPI …', 'is-now', ph ? 11.5 : f);
      bg += r1.bg + r2.bg; fg += r1.fg + r2.fg;
      // the calendar: the year knob
      var cy = Math.max(top + ch, ry + Math.max(r1.h, r2.h)) + 56;
      g.cal = { x0: ph ? 50 : 80, x1: W - (ph ? 50 : 80), y: cy };
      var cl = calendar(bg, fg, st.sy, f); bg = cl.bg; fg = cl.fg;
      g.H = cy + 48;
      kYear.place([g.cal.x0, g.cal.y, g.cal.x1, g.cal.y]); if(!dragging) kYear.value(st.y);
      setH(gBg, bg); setH(gFg, fg);
      // the cause line
      var cpi = P.cpi[yi], inf = yi ? P.infl[yi] : null;
      if(!set) cause.set([{ t: String(yr), role: 'ev' }, { t: 'moving…', role: 'muted' }]);
      else {
        var parts = [{ t: money(P.cost[yi], 1) + ' ÷ ' + money(P.cost[st.base], 1), role: 'ev', say: 'this year’s basket ' + money(P.cost[yi], 1) + ' divided by the base year’s ' + money(P.cost[st.base], 1) }, { t: 'CPI ' + n(cpi, 1), role: 'cpi' }];
        if(inf != null) parts.push({ t: (ph ? 'infl. ' : 'inflation ') + (inf >= 0 ? '' : '−') + n(Math.abs(inf), 1) + '%', role: 'inf', say: 'inflation from ' + IL.YEARS[yi - 1] + ' ' + n(inf, 1) + ' percent' });
        cause.set(parts);
        cause.take(yi === st.base ? 'The base year’s basket is the yardstick: its CPI is 100.' : 'CPI = ' + money(P.cost[yi], 1) + ' ÷ ' + money(P.cost[st.base], 1) + ' × 100 = ' + n(cpi, 1) + '.' + (inf != null ? ' Inflation from ' + IL.YEARS[yi - 1] + ' = (' + n(cpi, 1) + ' − ' + n(P.cpi[yi - 1], 1) + ') ÷ ' + n(P.cpi[yi - 1], 1) + ' × 100 = ' + n(inf, 1) + '%, whatever the base year.' : ''));
      }
      sayAll('Prices picture: the basket in ' + yr + ' costs ' + money(P.cost[yi], 1) + ', in the base year ' + IL.YEARS[st.base] + ' ' + money(P.cost[st.base], 1) + '. CPI ' + n(cpi, 1) + '.');
    }
    baseSel.addEventListener('change', function(){ hideCue(true); st.base = +baseSel.value; xfade(); paint(); });

    /* ======================================================== Real GDP */
    function crate(x, y, w){ return '<g class="ilx-crate"><rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(w * 0.72) + '" rx="2"/><path d="M' + f1(x + 2) + ' ' + f1(y + w * 0.36) + 'H' + f1(x + w - 2) + '"/></g>'; }
    function bike(x, y, s){ return '<g class="ilx-bike"><circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(s) + '"/><circle cx="' + f1(x + s * 2.6) + '" cy="' + f1(y) + '" r="' + f1(s) + '"/><path d="M' + f1(x) + ' ' + f1(y) + 'L' + f1(x + s * 1.1) + ' ' + f1(y - s * 1.3) + 'H' + f1(x + s * 2.2) + 'L' + f1(x + s * 2.6) + ' ' + f1(y) + 'M' + f1(x + s * 1.1) + ' ' + f1(y - s * 1.3) + 'L' + f1(x + s * 1.3) + ' ' + f1(y) + 'L' + f1(x + s * 2.2) + ' ' + f1(y - s * 1.3) + '"/></g>'; }
    function paintReal(){
      var g = Gm, W = g.W, ph = g.phone, f = g.f, bg = '', fg = '', R = IL.realEcon(0), G2 = IL.GOODS2;
      var yi = Math.round(st.sry), yr = IL.YEARS[yi], set = Math.abs(st.sry - st.ry) < 1e-9 && !dragging, top = 56;
      // the yard: this year's output
      var yh = ph ? 150 : 176, yw = ph ? W - 16 : W * 0.44;
      bg += '<rect class="ilx-yard" x="8" y="' + top + '" width="' + f1(yw) + '" height="' + f1(yh) + '" rx="12"/><rect class="ilx-floor" x="8" y="' + f1(top + yh - 24) + '" width="' + f1(yw) + '" height="24"/>';
      var nCr = Math.round(G2[0].q[yi] / 100), cw = Math.min(26, (yw * 0.48 - 10) / 6), base = top + yh - 28;
      for(var i = 0; i < nCr; i++){ var cc = i % 6, rr = Math.floor(i / 6); bg += crate(18 + cc * (cw + 3), base - (rr + 1) * (cw * 0.72 + 3), cw); }
      var nb = G2[1].q[yi], bs = clamp((yw * 0.46 - 10) / 6 / 3.9, 4, 7), bx0 = 18 + yw * 0.5, per = Math.max(1, Math.floor((yw * 0.46 - 10) / (bs * 3.9)));
      for(var j = 0; j < nb; j++){ var c2 = j % per, r2 = Math.floor(j / per); bg += bike(bx0 + c2 * bs * 3.9 + bs, base - bs - r2 * bs * 3.2, bs); }
      fg += tx(18, top + 20, n(G2[0].q[yi]) + ' loaves (crates of 100)', 'ilx-gn', 'start', ph ? 11.5 : f) + tx(bx0, top + 20 + (ph ? f + 6 : 0), nb + ' bikes', 'ilx-gn', 'start', ph ? 11.5 : f);
      fg += tx(18, top + yh - 8, 'Made in ' + yr, 'ilx-note', 'start', 11.5);
      // the two price boards
      var bw = ph ? W - 16 : Math.min(420, W - yw - 40), bxx = ph ? 8 : yw + 24, by = ph ? top + yh + 14 : top, lh = f + 10;
      function board(y, title, t, cls, total){
        var o = '<rect class="ilx-board ' + cls + '" x="' + f1(bxx) + '" y="' + f1(y) + '" width="' + f1(bw) + '" height="' + f1(3 * lh + 22) + '" rx="10"/>', s = '';
        s += tx(bxx + 12, y + 18, title, 'ilx-bh ' + cls, 'start', f);
        G2.forEach(function(gd, k){ s += tx(bxx + 12, y + 18 + (k + 1) * lh, n(gd.q[yi]) + ' × ' + money(gd.p[t], 1), 'ilx-rl', 'start', f - 0.5) + tx(bxx + bw - 12, y + 18 + (k + 1) * lh, money(gd.q[yi] * gd.p[t]), 'ilx-rl', 'end', f - 0.5); });
        s += tx(bxx + 12, y + 18 + 3 * lh, 'Total', 'ilx-rt', 'start', f) + tx(bxx + bw - 12, y + 18 + 3 * lh, total, 'ilx-rt ' + cls, 'end', f);
        return { bg: o, fg: s, h: 3 * lh + 22 };
      }
      var b1 = board(by, 'Nominal GDP: ' + yr + ' prices', yi, 'is-nom', money(R.nominal[yi]));
      var b2 = board(by + b1.h + 10, 'Real GDP: 2021 prices', 0, 'is-real', money(R.real[yi]));
      bg += b1.bg + b2.bg; fg += b1.fg + b2.fg;
      // the two totals as bars on one scale, the gap "only prices"
      var barTop = Math.max(top + yh, by + b1.h + b2.h + 10) + 18, maxV = 6000, bl = ph ? 16 : 120, bwid = W - bl - 30, bh = 18;
      var nW = bwid * R.nominal[yi] / maxV, rW = bwid * R.real[yi] / maxV;
      bg += '<rect class="ilx-bar is-nom" x="' + f1(bl) + '" y="' + f1(barTop) + '" width="' + f1(nW) + '" height="' + bh + '" rx="4"/>';
      bg += '<rect class="ilx-bar is-real" x="' + f1(bl) + '" y="' + f1(barTop + bh + 8) + '" width="' + f1(rW) + '" height="' + bh + '" rx="4"/>';
      if(!ph){ fg += tx(bl - 10, barTop + 13, 'Nominal', 'ilx-bl is-nom', 'end', f) + tx(bl - 10, barTop + bh + 21, 'Real', 'ilx-bl is-real', 'end', f); }
      var gapW = nW - rW;
      if(Math.abs(gapW) > 1){ var gx0 = bl + Math.min(nW, rW), gy = barTop + 2 * bh + 22; bg += '<path class="ilx-gap" d="M' + f1(gx0) + ' ' + f1(gy - 4) + 'v4H' + f1(gx0 + Math.abs(gapW)) + 'v-4"/>'; if(Math.abs(gapW) > 60) fg += tx(gx0 + Math.abs(gapW) / 2, gy + 14, 'only prices', 'ilx-note', 'middle', 11.5); }
      // the calendar
      var cy = barTop + 2 * bh + 40 + 46;
      g.cal = { x0: ph ? 50 : 80, x1: W - (ph ? 50 : 80), y: cy };
      var cl = calendar(bg, fg, st.sry, f); bg = cl.bg; fg = cl.fg;
      g.H = cy + 48;
      kYear.place([g.cal.x0, g.cal.y, g.cal.x1, g.cal.y]); if(!dragging) kYear.value(st.ry);
      setH(gBg, bg); setH(gFg, fg);
      if(!set) cause.set([{ t: String(yr), role: 'ev' }, { t: 'moving…', role: 'muted' }]);
      else {
        var parts = [{ t: 'nominal ' + money(R.nominal[yi]), role: 'nom' }, { t: 'real ' + money(R.real[yi]), role: 'real' }, { t: 'deflator ' + n(R.deflator[yi], 1), role: 'ev' }];
        cause.set(parts);
        var gr = yi ? ' From ' + IL.YEARS[yi - 1] + ': nominal GDP ' + (R.gNom[yi] >= 0 ? '+' : '−') + n(Math.abs(R.gNom[yi]), 1) + '%, real GDP ' + (R.gReal[yi] >= 0 ? '+' : '−') + n(Math.abs(R.gReal[yi]), 1) + '%' + (R.gReal[yi] < 0 && R.gNom[yi] > 0 ? ': prices rose while output fell.' : '.') : '';
        cause.take(yi === 0 ? 'In the base year, nominal and real GDP are the same: the prices are the same prices.' : 'Deflator = ' + money(R.nominal[yi]) + ' ÷ ' + money(R.real[yi]) + ' × 100 = ' + n(R.deflator[yi], 1) + '.' + gr);
      }
      sayAll('Real GDP picture, ' + yr + ': ' + n(G2[0].q[yi]) + ' loaves and ' + nb + ' bikes; nominal GDP ' + money(R.nominal[yi]) + ', real GDP ' + money(R.real[yi]) + '.');
    }

    /* ======================================================== Jobs */
    var GROUPS = ['E', 'uF', 'uS', 'uC', 'nDis', 'nRet', 'nStu', 'nOth'];
    var GNAME = { E: 'Employed', uF: 'Frictional', uS: 'Structural', uC: 'Cyclical', nDis: 'Discouraged', nRet: 'Retired', nStu: 'Students', nOth: 'Caring for family' };
    function jobsStart(){ st.jobs = JSON.parse(JSON.stringify(IL.JOBS0)); st.people = []; var k = 0; GROUPS.forEach(function(gp){ for(var i = 0; i < st.jobs[gp]; i++) st.people.push({ id: k++, from: gp, to: gp, t: 1, d: 0 }); }); st.ev = null; }
    jobsStart();
    // a person counts where they have arrived (a walker still counts where they left)
    function groupOf(p){ return p.t >= 1 ? p.to : p.from; }
    function counts(){ var c = {}; GROUPS.forEach(function(gp){ c[gp] = 0; }); st.people.forEach(function(p){ c[groupOf(p)]++; }); return c; }
    function applyEvent(id){
      hideCue(true); tourDid('event');
      snap();
      var out = IL.jobEvent(st.jobs, id), moves = [];
      GROUPS.forEach(function(gp){ var d = out.st[gp] - st.jobs[gp]; if(d < 0) moves.push([gp, -d]); });
      var takers = []; GROUPS.forEach(function(gp){ var d = out.st[gp] - st.jobs[gp]; for(var i = 0; i < d; i++) takers.push(gp); });
      var ti = 0;
      moves.forEach(function(m){ var left = m[1]; for(var i = st.people.length - 1; i >= 0 && left > 0; i--){ var p = st.people[i]; if(p.to === m[0]){ p.from = m[0]; p.to = takers[ti++]; p.t = 0; p.d = ti * 0.08; left--; } } });
      st.jobs = out.st; st.ev = id; st.say = out.say; st.moved = out.moved;
      if(K.reduced()){ snap(); xfade(); paint(); } else ease();
    }
    evSel.addEventListener('change', function(){ if(evSel.value) applyEvent(evSel.value); });
    function slotsOf(g){
      var W = g.W, ph = g.phone, top = 104 + (ph ? 0 : -48), out = {};
      var lfW = ph ? W - 16 : W * 0.64, nW = ph ? W - 16 : W - lfW - 32;
      var eH = ph ? 150 : 210, s = ph ? 15 : 18;
      out.E = { x: 20, y: top + 40, w: ph ? lfW - 24 : lfW * 0.56 - 16, h: eH, s: s };
      var ux = ph ? 20 : 20 + lfW * 0.56, uw = ph ? lfW - 24 : lfW * 0.44 - 20, uy = ph ? top + 40 + eH + 40 : top + 40;
      ['uF', 'uS', 'uC'].forEach(function(k, i){ out[k] = { x: ux + 10, y: uy + 32 + i * (ph ? 44 : 66), w: uw - 20, h: ph ? 30 : 46, s: s, line: true }; });
      var nx = ph ? 20 : lfW + 32, ny = ph ? uy + 3 * 44 + 64 : top + 40, nw = nW - 24;
      ['nRet', 'nStu', 'nOth', 'nDis'].forEach(function(k, i){ out[k] = { x: nx + 8, y: ny + 22 + i * (ph ? 40 : 52), w: nw - 16, h: ph ? 28 : 40, s: s * 0.9, line: true }; });
      out.lf = { x0: 12, x1: 12 + lfW, y: top + 18 }; out.nb = { x: nx - 4, y: ny - 16, w: nw, h: (ph ? 4 * 40 : 4 * 52) + 26 };
      out.ub = { x: ux, y: uy, w: uw, h: (ph ? 3 * 44 : 3 * 66) + 18 }; out.eb = { x: 12, y: top + 30, w: (ph ? lfW - 8 : lfW * 0.56 - 4), h: eH + 20 };
      out.bottom = ph ? ny + 4 * 40 + 40 : top + 40 + Math.max(eH, 3 * 66 + 30, 4 * 52 + 26) + 40;
      return out;
    }
    function slotPos(S, gp, k){
      var b = S[gp], s = b.s, per = Math.max(1, Math.floor(b.w / s)), r = Math.floor(k / per), c = k % per;
      return [b.x + c * s + s / 2, b.y + b.h - r * (s * 1.5)];
    }
    function figure(x, y, s, cls, i){ return EA.person(x, y, s * 1.34, i || 0, { cls: 'ilx-pp ' + cls, state: true, noshadow: s < 24 }); }
    function paintJobs(){
      var g = Gm, W = g.W, ph = g.phone, f = g.f, bg = '', fg = '', S = slotsOf(g), c = counts();
      // the places
      bg += '<rect class="ilx-place is-work" x="' + f1(S.eb.x) + '" y="' + f1(S.eb.y) + '" width="' + f1(S.eb.w) + '" height="' + f1(S.eb.h) + '" rx="10"/>';
      bg += '<rect class="ilx-place is-center" x="' + f1(S.ub.x) + '" y="' + f1(S.ub.y) + '" width="' + f1(S.ub.w) + '" height="' + f1(S.ub.h) + '" rx="10"/>';
      bg += '<rect class="ilx-place is-out" x="' + f1(S.nb.x) + '" y="' + f1(S.nb.y) + '" width="' + f1(S.nb.w) + '" height="' + f1(S.nb.h) + '" rx="10"/>';
      fg += tx(S.eb.x + 10, S.eb.y + 18, 'At work: ' + c.E, 'ilx-ph is-e', 'start', f);
      fg += tx(S.ub.x + 10, S.ub.y + 18, 'Job center: ' + (c.uF + c.uS + c.uC) + ' looking', 'ilx-ph is-u', 'start', f);
      fg += tx(S.nb.x + 10, S.nb.y + 18 - 2, 'Not in the labor force: ' + (c.nRet + c.nStu + c.nOth + c.nDis), 'ilx-ph is-n', 'start', ph ? 11.5 : f - 0.5);
      ['uF', 'uS', 'uC', 'nRet', 'nStu', 'nOth', 'nDis'].forEach(function(k){ var b = S[k]; fg += tx(b.x, b.y + 8, GNAME[k] + ' ' + c[k], 'ilx-gl', 'start', 11.5); bg += '<path class="ilx-line" d="M' + f1(b.x) + ' ' + f1(b.y + b.h + 2) + 'H' + f1(b.x + b.w) + '"/>'; });
      // the labor force bracket over work and the job center
      var lf = c.E + c.uF + c.uS + c.uC, U = c.uF + c.uS + c.uC;
      bg += '<path class="ilx-brk" d="M' + f1(S.lf.x0) + ' ' + f1(S.lf.y + 8) + 'v-8H' + f1(S.lf.x1) + 'v8"/>';
      fg += tx((S.lf.x0 + S.lf.x1) / 2, S.lf.y - 6, 'Labor force: ' + lf, 'ilx-lf', 'middle', f);
      // the people, one element each, where they are drawn
      var order = {}; GROUPS.forEach(function(gp){ order[gp] = 0; });
      var pos = st.people.map(function(p){ return null; });
      st.people.forEach(function(p, i){ if(p.t >= 1) pos[i] = slotPos(S, p.to, order[p.to]++); });
      var order0 = {}; GROUPS.forEach(function(gp){ order0[gp] = order[gp]; });
      st.people.forEach(function(p, i){
        if(p.t >= 1) return;
        var a = slotPos(S, p.from, order0[p.from]++), b = slotPos(S, p.to, order[p.to]++), tt = clamp((p.t - p.d / (0.7 + p.d)) / (1 - p.d / (0.7 + p.d)), 0, 1), e = tt < 0.5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2;
        pos[i] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 18];
      });
      st.people.forEach(function(p, i){ var gp = groupOf(p), cls = gp === 'E' ? 'is-e' : gp.charAt(0) === 'u' ? 'is-u' : 'is-n'; bg += figure(pos[i][0], pos[i][1], S[p.to].s * 1.05, cls + (p.t < 1 ? ' is-walk' : ''), i); });
      // the rates, from the people counted where they are
      var u = lf ? U / lf * 100 : 0, nat = lf ? (c.uF + c.uS) / lf * 100 : 0, lfpr = lf;
      var ry = S.bottom - 8, rows = ph ? [['Unemployment rate', U + ' ÷ ' + lf + ' = ' + n(u, 1) + '%'], ['Natural rate', (c.uF + c.uS) + ' ÷ ' + lf + ' = ' + n(nat, 1) + '%'], ['Participation', lf + ' ÷ 100 = ' + lfpr + '%']] : [['Unemployment rate = ' + U + ' ÷ ' + lf + ' = ' + n(u, 1) + '%', ''], ['Natural rate = ' + (c.uF + c.uS) + ' ÷ ' + lf + ' = ' + n(nat, 1) + '%', ''], ['Participation = ' + lf + ' ÷ 100 = ' + lfpr + '%', '']];
      if(ph) rows.forEach(function(r, i){ fg += tx(16, ry + i * 20, r[0], 'ilx-rk', 'start', f) + tx(W - 16, ry + i * 20, r[1], 'ilx-rv', 'end', f); });
      else { var xs = [16, W * 0.37, W * 0.68]; rows.forEach(function(r, i){ fg += tx(xs[i], ry, r[0], 'ilx-rk' + (i === 0 ? ' is-u' : ''), 'start', f); }); }
      g.H = ry + (ph ? 3 * 20 : 20);
      setH(gBg, bg); setH(gFg, fg);
      var walking = st.people.some(function(p){ return p.t < 1; }), ev = IL.EVENTS.filter(function(e){ return e.id === st.ev; })[0];
      if(walking) cause.set([{ t: ev ? ev.name : 'People moving', role: 'ev' }, { t: 'moving…', role: 'muted' }]);
      else if(ev){ cause.set([{ t: ev.name, role: 'ev' }, { t: (ph ? 'u ' : 'unemployment ') + n(u, 1) + '%', role: 'u' }, { t: (ph ? 'LF ' : 'labor force ') + lf, role: 'lf' }]); cause.take(st.moved ? st.say : 'No one was left to move: ' + st.say.charAt(0).toLowerCase() + st.say.slice(1)); }
      else cause.set([{ t: (ph ? 'u ' : 'unemployment ') + n(u, 1) + '%', role: 'u' }, { t: 'natural ' + n(nat, 1) + '%', role: 'lf' }, { t: ph ? 'pick an event' : 'pick what happens', role: 'muted' }]);
      sayAll('Jobs picture: ' + c.E + ' at work, ' + U + ' looking for work (' + c.uF + ' frictional, ' + c.uS + ' structural, ' + c.uC + ' cyclical), ' + (100 - lf) + ' not in the labor force. Unemployment rate ' + n(u, 1) + '%.');
    }

    /* ======================================================== Interest rates */
    function ruler(){ return Gm && Gm.ru; }
    function rY(v){ var r = ruler(); return r.y0 + (r.top - v) / (r.top - r.bot) * (r.y1 - r.y0); }
    function rulerPt(v, which){ var r = ruler(); if(!r) return [0, 0]; if(which === 'i') return [r.xi, rY(v)]; return [r.xp, rY(st.i - v)]; }
    function pickRuler(y, a, b){ var r = ruler(); if(!r) return null; var v = r.top - (y - r.y0) / (r.y1 - r.y0) * (r.top - r.bot); return clamp(Math.round(v * 2) / 2, a, b); }
    function pickInf(y){ var r = ruler(); if(!r) return null; var v = r.top - (y - r.y0) / (r.y1 - r.y0) * (r.top - r.bot); return clamp(Math.round((st.i - v) * 2) / 2, -2, 10); }
    function paintRates(){
      var g = Gm, W = g.W, ph = g.phone, f = g.f, bg = '', fg = '', top = 56;
      var i = st.i, pi = st.pi, pe = st.pe, R = IL.realRate(i, pi, pe), real = R.real;
      // the bank counter: the lender behind it, the borrowing family in front, the loan card between
      var sw = ph ? W - 16 : W * 0.5, sh = ph ? 230 : clamp(g.H0 - 150, 280, 380);
      bg += '<rect class="ilx-bankwall" x="8" y="' + top + '" width="' + f1(sw) + '" height="' + f1(sh) + '" rx="12"/>';
      var ctr = top + sh * 0.6, L = sh * (ph ? 0.26 : 0.36);
      // the teller's window: the lender behind the counter, the family in front of it
      bg += '<rect class="ilx-window" x="' + f1(8 + sw * 0.06) + '" y="' + f1(ctr - L * 1.25) + '" width="' + f1(sw * 0.28) + '" height="' + f1(L * 1.25) + '" rx="6"/>';
      var AF = window.LevlFx.art, who = function(x, y, h, n){ return AF.person(x, y, h, 0, { who: n, exact: 1 }); };
      bg += who(8 + sw * 0.2, ctr + L * 0.42, L * 1.55, 'adultold-cE');
      bg += '<rect class="ilx-counter" x="8" y="' + f1(ctr) + '" width="' + f1(sw) + '" height="' + f1(top + sh - ctr) + '"/>';
      bg += who(8 + sw * 0.62, top + sh - 6, L * 1.32, 'adult2-cC') + who(8 + sw * 0.75, top + sh - 6, L * 1.24, 'female2-cG') + who(8 + sw * 0.86, top + sh - 6, L * 0.82, 'girl-cL');
      fg += tx(8 + sw * 0.2, ctr + 18, 'Lender', 'ilx-gn', 'middle', f) + tx(8 + sw * 0.55, ctr + 18, 'Borrowers', 'ilx-gn', 'end', f);
      var cw = Math.min(210, sw * 0.5), cx = ph ? 8 + sw - cw - 10 : 8 + sw * 0.62 - cw / 2, cy = top + 12, ch4 = 5 * (f + 10) + 14;
      bg += '<rect class="ilx-card" x="' + f1(cx) + '" y="' + f1(cy) + '" width="' + f1(cw) + '" height="' + f1(ch4) + '" rx="8"/>';
      fg += tx(cx + 10, cy + 20, 'One-year loan', 'ilx-rh', 'start', f) + tx(cx + 10, cy + 20 + (f + 10), 'Nominal rate ' + n(i, 1) + '%', 'ilx-rl is-i', 'start', f - 0.5) + tx(cx + 10, cy + 20 + 2 * (f + 10), 'Expected inflation ' + n(pe, 1) + '%', 'ilx-rl is-pe', 'start', f - 0.5) + tx(cx + 10, cy + 20 + 3 * (f + 10), 'Planned real rate ' + n(R.planned, 1) + '%', 'ilx-rl', 'start', f - 0.5);
      // who gains: a coin over the one the surprise favours
      var gainW = R.gain === 'borrower' ? 'Borrowers gain' : R.gain === 'lender' ? 'Lender gains' : 'No one gains';
      if(R.gain !== 'neither'){ var gx = R.gain === 'borrower' ? 8 + sw * 0.95 - 12 : 8 + sw * 0.2, gy = R.gain === 'borrower' ? top + sh - L * 0.75 : ctr - L * 1.3 - 14; bg += '<circle class="ilx-coin is-0" cx="' + f1(gx) + '" cy="' + f1(gy) + '" r="10"/><text class="ilx-cs" x="' + f1(gx) + '" y="' + f1(gy + 4) + '" text-anchor="middle" style="font-size:11.5px">$</text>'; }
      fg += tx(cx + 10, cy + 20 + 4 * (f + 10), gainW, 'ilx-gain is-' + R.gain, 'start', f);
      // the percent ruler: nominal up from 0, inflation down from its tip, the real rate is what is left
      var rx0 = ph ? 50 : 8 + sw + 70, rx1 = ph ? W - 50 : W - 40, ry0 = ph ? top + sh + 40 : top + 20, ry1 = ph ? ry0 + 250 : top + sh + 80;
      g.ru = { y0: ry0, y1: ry1, top: 12, bot: -10, xi: rx0 + (rx1 - rx0) * 0.22, xp: rx0 + (rx1 - rx0) * 0.5, xr: rx0 + (rx1 - rx0) * 0.78 };
      var R0 = g.ru;
      bg += '<rect class="ilx-rulerbg" x="' + f1(rx0 - 34) + '" y="' + f1(ry0 - 10) + '" width="' + f1(rx1 - rx0 + 44) + '" height="' + f1(ry1 - ry0 + 20) + '" rx="10"/>';
      for(var v = -10; v <= 12; v += 2){ var yy = rY(v); bg += '<path class="ilx-grid' + (v === 0 ? ' is-zero' : '') + '" d="M' + f1(rx0) + ' ' + f1(yy) + 'H' + f1(rx1) + '"/>'; fg += tx(rx0 - 8, yy + 4, (v < 0 ? '−' : '') + Math.abs(v) + '%', 'ilx-tk', 'end', 11.5); }
      function arrow(x, a, b, cls){ var y0 = rY(a), y1 = rY(b), up = y1 < y0, hd = Math.min(10, Math.abs(y1 - y0)); return Math.abs(y1 - y0) < 0.5 ? '' : '<path class="ilx-ar ' + cls + '" d="M' + f1(x) + ' ' + f1(y0) + 'V' + f1(y1 + (up ? hd : -hd)) + '"/><path class="ilx-ah ' + cls + '" d="M' + f1(x - 7) + ' ' + f1(y1 + (up ? hd : -hd)) + 'L' + f1(x) + ' ' + f1(y1) + 'L' + f1(x + 7) + ' ' + f1(y1 + (up ? hd : -hd)) + 'Z"/>'; }
      bg += arrow(R0.xi, 0, i, 'is-i') + arrow(R0.xp, i, i - pi, 'is-pi') + arrow(R0.xr, 0, real, 'is-r');
      bg += '<path class="ilx-dash" d="M' + f1(R0.xi) + ' ' + f1(rY(i)) + 'H' + f1(R0.xp) + 'M' + f1(R0.xp) + ' ' + f1(rY(real)) + 'H' + f1(R0.xr) + '"/>';
      // the expected real rate the loan was priced on: a tick on the real arrow's column
      bg += '<path class="ilx-pl" d="M' + f1(R0.xr - 16) + ' ' + f1(rY(R.planned)) + 'H' + f1(R0.xr + 16) + '"/>';
      fg += tx(R0.xr + 20, rY(R.planned) + 4, 'planned', 'ilx-note', 'start', 11.5);
      fg += tx(R0.xr, ry1 + 2 + (ph ? 18 : 22), 'Real ' + (real < 0 ? '−' : '') + n(Math.abs(real), 1) + '%', 'ilx-al is-r', 'middle', f);
      fg += tx(R0.xi, ry1 + 2 + (ph ? 18 : 22), ph ? 'Nominal' : 'Nominal', 'ilx-al is-i', 'middle', f) + tx(R0.xp, ry1 + 2 + (ph ? 18 : 22), 'Inflation', 'ilx-al is-pi', 'middle', f);
      // the expected inflation knob (quiet) under the ruler
      var ey = ry1 + (ph ? 84 : 84);
      g.ex = { x0: rx0 + 20, x1: rx1 - 20, y: ey };
      bg += '<rect class="ilx-track" x="' + f1(g.ex.x0) + '" y="' + f1(ey - 3) + '" width="' + f1(g.ex.x1 - g.ex.x0) + '" height="6" rx="3"/>';
      kExp.place([g.ex.x0, ey, g.ex.x1, ey]); kExp.value(pe);
      g.H = ph ? ey + 30 : Math.max(top + sh + 20, ey + 30);
      setH(gBg, bg); setH(gFg, fg);
      kNom.place(); kInf.place(); if(!dragging){ kNom.value(i); kInf.value(pi); }
      cause.set([{ t: n(i, 1) + '% − ' + (pi < 0 ? '(−' + n(Math.abs(pi), 1) + '%)' : n(pi, 1) + '%'), role: 'i', say: 'nominal ' + n(i, 1) + ' percent minus inflation ' + n(pi, 1) + ' percent' }, { t: 'real ' + (real < 0 ? '−' : '') + n(Math.abs(real), 1) + '%', role: 'r' }, { t: gainW, role: R.gain === 'neither' ? 'muted' : 'pi' }]);
      if(!dragging) cause.take(real < 0 ? 'Inflation is above the nominal rate, so the real rate is negative: the money repaid buys less than the money lent.' : R.gain === 'borrower' ? 'Inflation came in above the ' + n(pe, 1) + '% the loan was priced on, so the real rate (' + n(real, 1) + '%) is below the planned ' + n(R.planned, 1) + '%: the borrower gains, the lender loses.' : R.gain === 'lender' ? 'Inflation came in below the ' + n(pe, 1) + '% expected, so the real rate (' + n(real, 1) + '%) is above the planned ' + n(R.planned, 1) + '%: the lender gains.' : 'Real rate = nominal rate − inflation. Inflation was as expected, so the real rate is the planned one.');
      sayAll('Interest picture: nominal rate ' + n(i, 1) + '%, inflation ' + n(pi, 1) + '%, real rate ' + n(real, 1) + '%. Expected inflation ' + n(pe, 1) + '%. ' + gainW + '.');
    }

    /* ---------------------------------------------------- paint and layout */
    function paint(){
      if(!Gm) return;
      var tb = st.tab, ph = Gm.phone;
      Gm.H = Gm.H0;
      newB.hidden = tb !== 'gdp'; resetB.hidden = tb !== 'gdp' && tb !== 'jobs' && tb !== 'rates'; evPick.hidden = tb !== 'jobs'; basePick.hidden = tb !== 'prices';
      kYear.hide(tb !== 'prices' && tb !== 'real'); kNom.hide(tb !== 'rates'); kInf.hide(tb !== 'rates'); kExp.hide(tb !== 'rates');
      taps.forEach(function(t){ t.el.hidden = tb !== 'gdp'; });
      if(tb === 'gdp') paintGdp(); else if(tb === 'prices') paintPrices(); else if(tb === 'real') paintReal(); else if(tb === 'jobs') paintJobs(); else paintRates();
      // the controls on the picture, at the top
      resetB.style.right = '8px'; resetB.style.top = '6px'; resetB.style.left = '';
      newB.style.right = (resetB.hidden ? 8 : 8 + resetB.offsetWidth + 8) + 'px'; newB.style.top = '6px';
      evPick.style.left = '8px'; evPick.style.top = '6px'; basePick.style.right = '8px'; basePick.style.top = '6px';
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + Gm.W + ' ' + Gm.H);
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; Gm = geo(W); Gm.H0 = Gm.H;
      [newB, resetB, evPick, basePick].forEach(function(e){ e.classList.toggle('is-ph', Gm.phone); });
      baseSel.value = String(st.base);
      paint(); paint();
      if(tour && tour.active()) tour.place();
    }
    resetB.addEventListener('click', function(){ hideCue(true);
      if(st.tab === 'gdp'){ st.placed = {}; st.fly = null; st.last = null; xfade(); paint(); }
      else if(st.tab === 'jobs'){ jobsStart(); evSel.value = ''; xfade(); paint(); }
      else { st.i = st.si = 6; st.pi = st.spi = 4; st.pe = 3; xfade(); paint(); } });

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var S = {
        gdp: [{ id: 'tap', text: 'Tap a tag on the street: it flies into its jar (C, I, G, exports, or −M for an import) or into Not in GDP.', target: function(){ return taps[0] ? taps[0].el : sceneBox; } },
          { id: 'sum', text: 'Each coin is $10 billion. GDP is C + I + G + X − M: the line under the jars adds what is in them.', target: function(){ return sceneBox; } },
          { id: 'new', text: 'New economy deals another set of transactions.', target: function(){ return newB; } }],
        prices: [{ id: 'year', text: 'Drag the year: this year’s receipt prices the same basket at that year’s prices.', target: function(){ return knobEl(kYear); } },
          { id: 'cpi', text: 'The CPI is this year’s total ÷ the base year’s total × 100. Inflation is the percent change in the CPI.', target: function(){ return sceneBox; } },
          { id: 'base', text: 'Change the base year: every CPI changes, the inflation rates do not.', target: function(){ return baseSel; } }],
        real: [{ id: 'year', text: 'Drag the year: the yard shows what was made, the boards price it twice.', target: function(){ return knobEl(kYear); } },
          { id: 'cpi', text: 'Nominal GDP uses that year’s prices, real GDP 2021’s. The gap is only prices; the deflator is nominal ÷ real × 100.', target: function(){ return sceneBox; } }],
        jobs: [{ id: 'event', text: 'Pick what happens: people walk between work, the job center and home.', target: function(){ return evSel; } },
          { id: 'rate', text: 'The unemployment rate is the people at the job center ÷ the labor force (work + job center). People not looking are not in it.', target: function(){ return sceneBox; } }],
        rates: [{ id: 'rate', text: 'Drag the green nominal rate or the red inflation arrow: the blue real rate is what is left.', target: function(){ return knobEl(kNom); } },
          { id: 'exp', text: 'The loan was priced on expected inflation: when inflation turns out higher, the borrower gains; lower, the lender.', target: function(){ return knobEl(kExp); } }]
      }[st.tab];
      tour = K.tour({ key: 'apmacro-ilx-' + st.tab, label: 'Show me how', steps: S, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      ref.innerHTML = '<p class="ilx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">GDP</h3><p><b>GDP = C + I + G + (X − M)</b>: the market value of final goods and services produced in the country this year. An import is counted where it is bought (C or I) and subtracted as M, so it adds nothing. Left out: used goods, transfer payments (Social Security, unemployment benefits, gifts), financial transactions (stocks, bonds), intermediate goods (flour in bread), unpaid work at home, production abroad. Unsold output counts as inventory investment; a newly built home is investment. In the picture one coin is $10 billion.</p>' +
        '<h3 class="ls-h">CPI and inflation</h3><p><b>CPI</b> = cost of the basket this year ÷ cost in the base year × 100 (the base year is 100). <b>Inflation</b> = (new CPI − old CPI) ÷ old CPI × 100; it does not depend on the base year. The basket: 10 pizzas, 4 movie tickets and 20 gallons of gas (4 cans of 5 gallons), teaching prices.</p>' +
        '<h3 class="ls-h">Real GDP and the deflator</h3><p><b>Nominal GDP</b> prices each year’s output at that year’s prices; <b>real GDP</b> at the base year’s (2021). <b>GDP deflator</b> = nominal ÷ real × 100, an index, not a percent; real = nominal ÷ deflator × 100. One crate is 100 loaves.</p>' +
        '<h3 class="ls-h">The labor force</h3><p><b>Labor force</b> = employed + unemployed (no job, looking). <b>Unemployment rate</b> = unemployed ÷ labor force × 100. <b>Participation</b> = labor force ÷ adults × 100. Retirees, students, people caring for family and discouraged workers (who stopped looking) are not in the labor force, so a discouraged worker lowers the unemployment rate. Part-time workers are employed. <b>Natural rate</b> = frictional + structural; cyclical is the rest. One figure is one of 100 adults.</p>' +
        '<h3 class="ls-h">Real and nominal interest rates</h3><p><b>Real rate = nominal rate − inflation</b> (the exam’s formula, a close approximation). A lender sets the nominal rate from the real return wanted plus <b>expected</b> inflation. Inflation above what was expected lowers the real rate earned: borrowers gain and lenders lose; below expected, the reverse.</p>' +
        '<p class="ls-sub">The economies, baskets and people are teaching values, not data for a real country. The PPI is not calculated in this course.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FONT = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cue.show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; dragging = false; snap(); stopTour(); hideCue(false); paint(); }
    }
    window.__ilx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: busy, counts: counts, jarTotals: jarTotals,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; dragging = false;
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.seed){ newEcon(o.seed); }
        if(o.place){ st.econ.forEach(function(t, k){ if(o.place === 'all' || o.place.indexOf(k) > -1) st.placed[t.id] = true; }); st.last = { id: st.econ[o.place === 'all' ? st.econ.length - 1 : o.place[o.place.length - 1]].id }; }
        if(o.unplace) st.placed = {};
        if(o.y !== undefined){ if(st.tab === 'prices') st.y = o.y; else st.ry = o.y; }
        if(o.base !== undefined){ st.base = o.base; baseSel.value = String(o.base); }
        if(o.ev){ evSel.value = o.ev; applyEvent(o.ev); }
        if(o.jobsReset){ jobsStart(); evSel.value = ''; }
        if(o.i !== undefined) st.i = st.si = o.i; if(o.pi !== undefined) st.pi = st.spi = o.pi; if(o.pe !== undefined) st.pe = o.pe;
        snap(); layoutNow(true); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ============================================================ test yourself */
  function quiz(host, data){
    var kinds = [];
    (data.contexts || []).forEach(function(c){ (c.types || []).forEach(function(t){ if(kinds.indexOf(t) < 0) kinds.push(t); }); });
    T.drill(host, data, { slug: 'indicators-lab', noun: 'drill',
      types: kinds.map(function(k){ return { value: k, label: IL.TITLE[k] }; }), typeLabel: 'Kind of problem',
      generate: IL.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        if(!p.fig || !p.fig.html) return;
        var box = document.createElement('div'); box.className = 'ind-qfig'; box.innerHTML = T.wrapTables ? T.wrapTables(p.fig.html) : p.fig.html;
        el.appendChild(box);
      }
    });
  }
})();
