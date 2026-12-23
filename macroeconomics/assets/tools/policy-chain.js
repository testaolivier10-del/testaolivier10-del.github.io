/* Policy chain page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-policy-chain-brief.md).
   Mounts into #app with ApMacroTools.kit2; the model is ApMacroMath.policyChain (tools/math/policy-chain.js).
   EXPLORE: explore() below: a drawn economy over the linked markets the chain touches, the lever on the acting
   building, the chain on a time bar; the own-words hints in "?". TEST YOURSELF: ApMacroTools.drill: every link a
   graded step (policy-chain:<context>:<link>) and the kind Write it out (policy-chain:write:<family>); its stage
   figure is the stations row drawn by paint() below. */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, G = window.ApMacroGraph;
  var app0 = document.getElementById('app');
  if(!T || !M || !M.policyChain || M.policyChain.stub || !G) return;
  var PC = M.policyChain, esc = T.esc;
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  var TITLE = { reserves: 'Reserve market', money: 'Money market', adas: 'AD-AS', lf: 'Loanable funds market', forex: 'Foreign exchange market' };

  T.mount('policy-chain', function(app, data){
    T.kit2(app, { slug: 'policy-chain',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------ drawing */
  /* A link's graph: ApMacroGraph.svg with the shift and E2; the renderer draws
     the arrow, the old curve's label clear of the new one and the axis marks
     (YF at the start on AD-AS). */
  function graphSvg(g){
    var spec = { kind: g.kind }; if(g.start) spec.start = g.start; if(g.names) spec.names = g.names;
    var shifts = g.shifts || {}, moved = Object.keys(shifts).some(function(c){ return shifts[c]; });
    var e1 = moved ? G.eq(spec, shifts) : null;
    var label = TITLE[g.kind] + ' graph: ' + G.describe(spec, { shifts: shifts });
    var html = G.svg(spec, { shifts: shifts, eq: e1, marks0: g.kind === 'adas' && !(g.start && g.start.AD) ? { x: 'F' } : null }, { label: label }).replace('<svg class="mac-graph-svg"', '<svg class="mac-graph-svg is-' + g.kind + '"');
    return html.replace('<svg class="mac-graph-svg"', '<svg class="mac-graph-svg" preserveAspectRatio="xMidYMin meet"');
  }
  /* The graph that goes with link i: the newest link up to i that has one. */
  function graphAt(ch, i){ for(var k = Math.min(i, ch.links.length - 1); k >= 0; k--) if(ch.links[k].graph) return { g: ch.links[k].graph, k: k }; return null; }
  /* The chain as stations, left to right: one per market touched (its links
     in a row share one graph) and, between them, the links with no graph
     (investment rises, net exports fall) as arrows with words. */
  function stations(ch){
    var out = [];
    ch.links.forEach(function(l, i){
      // the investment demand curve is drawn only in Explore; here its link is a step with words
      var gk = l.graph && TITLE[l.graph.kind] ? l.graph.kind : null, key = gk ? 'g:' + gk : 't', last = out[out.length - 1];
      if(last && last.key === key) last.idx.push(i); else out.push({ key: key, kind: gk, idx: [i] });
    });
    return out;
  }
  /* A link's number on the Test yourself stage: the steps are numbered (1 to n - 1, as "Answer the n - 1 steps" counts
     them); the first link is the given change, a dot without a number (review S16). */
  function lnum(k){ return k ? String(k) : '•'; }
  function chainHtml(ch, n, opts){
    opts = opts || {};
    return ch.links.slice(0, n + 1).map(function(l, k){
      var cur = k === n, miss = opts.missed && opts.missed[l.id];
      return '<li class="pc-link' + (cur ? ' is-now' : '') + (l.graph ? ' has-g' : '') + (miss ? ' is-miss' : '') + '"' + (cur ? ' aria-current="step"' : '') + '><span class="pc-n" aria-hidden="true">' + lnum(k) + '</span><span class="pc-t">' + esc(cap(l.say)) + '</span>' +
        (l.graph ? '<span class="pc-gtag">' + esc(TITLE[l.graph.kind].replace(' for dollars', '')) + '</span>' : '') + '</li>';
    }).join('') + (opts.more ? '<li class="pc-link is-next" aria-hidden="true"><span class="pc-n">' + lnum(n + 1) + '</span><span class="pc-t">?</span></li>' : '');
  }
  function stageHtml(){
    return '<div class="pc-fig"><p class="pc-title"></p><div class="pc-row" role="list" aria-label="The chain so far"></div><ol class="pc-dots" aria-hidden="true"></ol><div class="pc-focus" aria-hidden="true"></div>' +
      '<ol class="pc-chain" aria-hidden="true"></ol></div>';
  }
  function linkLi(ch, k, n, opts){
    var l = ch.links[k], miss = opts.missed && opts.missed[l.id];
    return '<li class="pc-sl' + (k === n ? ' is-now' : '') + (miss ? ' is-miss' : '') + '"' + (k === n ? ' aria-current="step"' : '') + '><span class="pc-n" aria-hidden="true">' + lnum(k) + '</span><span class="pc-t">' + esc(cap(l.say)) + '</span></li>';
  }
  function paint(fig, ch, n, opts){
    opts = opts || {};
    fig.querySelector('.pc-title').innerHTML = '<b>' + esc(ch.title) + '</b> <span>' + esc(PC.familyOf(ch.family).name) + '</span>';
    var st = stations(ch), html = [];
    st.forEach(function(S, j){
      var reached = S.idx[0] <= n, now = S.idx.indexOf(n) > -1, seen = S.idx.filter(function(k){ return k <= n; });
      var cls = 'pc-st ' + (S.kind ? 'is-g' : 'is-t') + (now ? ' is-now' : reached ? ' is-done' : ' is-todo') + (S.idx.length > 1 ? ' is-many' : '');
      if(j) html.push('<div class="pc-arr' + (reached ? ' is-on' : '') + '" aria-hidden="true"><i></i></div>');
      var body = '';
      if(S.kind){
        var last = seen.length ? seen[seen.length - 1] : null;
        body = (reached ? '<p class="pc-sth"><b>' + esc(TITLE[S.kind].replace(' market', '').replace('Foreign exchange for dollars', 'Market for dollars')) + '</b></p>' : '') +
          '<div class="pc-g">' + (last !== null ? graphSvg(ch.links[last].graph) : '<span class="pc-ghost" aria-hidden="true">?</span>') + '</div>';
      }
      body += '<ol class="pc-sls">' + seen.map(function(k){ return linkLi(ch, k, n, opts); }).join('') +
        (S.idx.length > seen.length ? '<li class="pc-sl is-todo" aria-hidden="true"><span class="pc-n">' + lnum(S.idx[seen.length]) + '</span><span class="pc-t">?</span></li>' : '') + '</ol>';
      html.push('<div class="' + cls + '" role="listitem"' + (reached ? '' : ' aria-hidden="true"') + '>' + body + '</div>');
      if(now) fig.querySelector('.pc-focus').innerHTML = '<div class="' + cls + '">' + body + '</div>';
    });
    var row = fig.querySelector('.pc-row');
    row.innerHTML = html.join('');
    row.setAttribute('data-n', String(st.length));
    row.style.setProperty('--pc-g', String(st.filter(function(S){ return S.kind; }).length || 1));
    // Pass 3: where you are in the chain as numbered dots (the stage's small thumbnails were unreadable); Enlarge shows every station
    fig.querySelector('.pc-dots').innerHTML = ch.links.map(function(l, k){ return '<li class="pc-dot' + (k === n ? ' is-now' : k < n ? ' is-done' : '') + (opts.missed && opts.missed[l.id] ? ' is-miss' : '') + (k ? '' : ' is-given') + '">' + lnum(k) + '</li>'; }).join('');
    // the list form of the chain, kept for the phone's newest-link line
    fig.querySelector('.pc-chain').innerHTML = chainHtml(ch, n, { more: false, missed: opts.missed });
    fig.classList.toggle('no-g', !graphAt(ch, ch.links.length - 1));
    // a phone shows the current station large and the rest small: keep it in view
    var cur = row.querySelector('.pc-st.is-now');
    if(cur && row.scrollWidth > row.clientWidth + 2) row.scrollLeft = Math.max(0, cur.offsetLeft - row.offsetLeft - 12);
  }

  /* ------------------------------------------------------------ explore (tools v2) */
  /* docs/tools-v2-apmacro-policy-chain-brief.md. One screen: a drawn economy (the acting building first, then the
     places the chain reaches) over the markets the chain touches, side by side (a phone or a narrow screen shows one at
     a time, with a switch). Push the lever on the acting building: the chain runs link by link on the time bar; each
     market's curve shifts when its link arrives and stays; the interest rate carries across from the reserve market
     (or the money market, or loanable funds) to investment demand as one level; the cause line lists the links so far
     and is built from the drawn frame. The investment demand graph is drawn here in the course renderer's frame and
     classes (ApMacroGraph has no investment kind). */
  var IDK = { L: 50, T: 14, PW: 250, PH: 226, W: 320, H: 300 };
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function ez(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  /* the markets each chain hangs, in order; each event: the link index it starts at and what it moves */
  function plan(fam, variant){
    if(fam === 'monetary') return variant === 'ample' ? ['reserves', 'invest', 'adas'] : ['money', 'invest', 'adas'];
    if(fam === 'crowding') return ['lf', 'invest'];
    if(fam === 'open') return ['forex', 'adas'];
    return ['adas'];
  }
  var VSHORT = { ample: 'Ample', limited: 'Bonds', discount: 'Discount rate', rr: 'Reserve ratio', spend: 'Spending', tax: 'Taxes', transfer: 'Transfers', rates: 'Home rates', abroad: 'Rates abroad', deficit: 'More spending', taxcut: 'Tax cut' };
  var GNAME = { reserves: 'Reserves', money: 'Money', invest: 'Investment', adas: 'AD-AS', lf: 'Loanable funds', forex: 'Currency' };
  /* short words for each link, for the cause line (the full sentence is the model's link.say) */
  function shortOf(ch, l){
    var d = ch.dir, up = function(a, b, s){ return (s > 0 ? a : b); };
    var cur = ch.names && ch.names.cur || 'currency';
    var S = {
      'monetary:policy': ch.variant === 'ample' ? up('IORB down', 'IORB up', d) : ch.variant === 'limited' ? up('buys bonds', 'sells bonds', d) : ch.variant === 'discount' ? up('discount rate down', 'discount rate up', d) : up('reserve ratio down', 'reserve ratio up', d),
      'monetary:policy-rate': up('policy rate down', 'policy rate up', d), 'monetary:rates': up('loan rates down', 'loan rates up', d),
      'monetary:money': up('money supply up', 'money supply down', d), 'monetary:rate': up('interest rate down', 'interest rate up', d),
      'fiscal:policy': ch.variant === 'tax' ? up('taxes cut', 'taxes raised', d) : ch.variant === 'transfer' ? up('transfers up', 'transfers down', d) : up('purchases up', 'purchases down', d),
      'fiscal:income': up('income and consumption up', 'income and consumption down', d),
      'open:rates': ch.variant === 'abroad' ? up('rates abroad up', 'rates abroad down', d) : up('home rates up', 'home rates down', d),
      'open:capital': (ch.variant === 'abroad' ? d < 0 : d > 0) ? 'capital flows in' : 'capital flows out',
      'open:demand': up('demand for the ' + cur + ' up', 'demand for the ' + cur + ' down', d), 'open:supply': up('supply of the ' + cur + ' up', 'supply of the ' + cur + ' down', d),
      'open:value': (ch.variant === 'abroad' ? d < 0 : d > 0) ? 'the ' + cur + ' appreciates' : 'the ' + cur + ' depreciates',
      'open:nx': (ch.variant === 'abroad' ? d < 0 : d > 0) ? 'net exports down' : 'net exports up',
      'crowding:deficit': up('deficit up', 'deficit down', d), 'crowding:borrow': up('demand for loanable funds up', 'demand for loanable funds down', d),
      'crowding:rate': up('real rate up', 'real rate down', d), 'crowding:invest': up('investment down', 'investment up', d), 'crowding:growth': up('capital and growth slower', 'capital and growth faster', d),
      'selfadjust:gap': up('inflationary gap', 'recessionary gap', d), 'selfadjust:wages': up('wages up', 'wages down', d), 'selfadjust:sras': up('SRAS left', 'SRAS right', d), 'selfadjust:back': up('back at full employment, price level higher', 'back at full employment, price level lower', d)
    };
    var k = ch.family + ':' + l.id;
    if(S[k]) return S[k];
    if(l.id === 'invest') return up('investment up', 'investment down', d);
    if(l.id === 'ad') return /right/.test(l.say) ? 'AD right' : 'AD left';
    if(l.id === 'outcome') return up('output up, price level up', 'output down, price level down', d);
    return l.say;
  }
  function roleOf(id){ return { policy: 'pol', deficit: 'pol', rates: 'rate', 'policy-rate': 'rate', rate: 'rate', money: 'pol', income: 'spend', invest: 'spend', capital: 'fx', demand: 'fx', supply: 'fx', value: 'fx', nx: 'spend', ad: 'ad', outcome: 'out', borrow: 'pol', growth: 'out', gap: 'out', wages: 'wage', sras: 'sras', back: 'out' }[id] || 'out'; }

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var fams = PC.FAMILIES.filter(function(f){ return (data.contexts || []).some(function(c){ return (c.families || []).indexOf(f.id) > -1 && (c.types || []).indexOf('write') < 0; }); });
    if(!fams.length) fams = PC.FAMILIES;
    var st = { fam: fams[0].id, variant: fams[0].variants[0].id, d: 0, t: 0, st: 0, show: 0, mode: 'explore', pick: null };
    if(fams.some(function(f){ return f.id === 'monetary'; })){ st.fam = 'monetary'; st.variant = 'ample'; }
    try{ var u0 = new URLSearchParams(location.search), f0 = u0.get('chain'); if(fams.some(function(f){ return f.id === f0; })){ st.fam = f0; st.variant = PC.familyOf(f0).variants[0].id; } }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, CH = null, cacheTown = '', cacheG = [], lastGraphs = '';
    var stage = document.createElement('div'); stage.className = 'pcx';
    var head = K.head({ purpose: 'Each link causes the next, all the way to output and prices', how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'pcx-scene';
    sceneBox.innerHTML = '<svg class="pcx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Policy chain picture" data-ls-text="keep"><g class="pcx-town"></g><g class="pcx-graphs"></g><g class="pcx-over"></g></svg><div class="pcx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gTown = svg.querySelector('.pcx-town'), gGraphs = svg.querySelector('.pcx-graphs'), gOver = svg.querySelector('.pcx-over'), fade = sceneBox.querySelector('.pcx-fade');
    var layer = K.layer(sceneBox);
    // the chain picker (quiet) and the version switch, on the picture
    var pick = document.createElement('label'); pick.className = 'pcx-pick';
    pick.innerHTML = '<span class="tk2-sr">Chain</span><select aria-label="Which chain">' + fams.map(function(f){ return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('') + '</select>';
    layer.el.appendChild(pick);
    var sel = pick.querySelector('select'); sel.value = st.fam;
    var vsw = document.createElement('div'); vsw.className = 'pcx-vsw'; vsw.setAttribute('role', 'group'); vsw.setAttribute('aria-label', 'Version'); vsw.setAttribute('data-ls-allchips', '');
    layer.el.appendChild(vsw);
    var gsw = document.createElement('div'); gsw.className = 'pcx-gsw'; gsw.setAttribute('role', 'group'); gsw.setAttribute('aria-label', 'Which market to show'); gsw.setAttribute('data-ls-allchips', '');
    layer.el.appendChild(gsw);
    // the lever on the acting building: up is the family's first direction word
    var kLev = K.drag(layer, { key: 'apmacro-pcx-lever', label: 'The policy lever: drag up or down to start the chain', min: -1, max: 1, step: 1, value: 0, track: [0, 1, 0, 0],
      valuetext: function(v){ return v ? dirWord(v) : 'No change'; }, tag: function(v){ return v ? dirWord(v) : 'Push me'; }, tagSide: 'right',
      onInput: function(v){ hideCue(true); tourDid('lever'); setDir(v); } });
    function dirWord(v){ var f = PC.familyOf(st.fam); return v > 0 ? f.dirs[0] : f.dirs[1]; }
    var lines = document.createElement('div'); lines.className = 'pcx-lines';
    var prog = K.progress({ label: 'The chain, link by link', min: 0, max: 5, step: 0.01, value: 0, big: true,
      valuetext: function(v){ return CH ? 'Link ' + (Math.floor(v + 1e-6) + 1) + ' of ' + CH.links.length + ': ' + PC.lc(CH.links[Math.min(CH.links.length - 1, Math.floor(v + 1e-6))].say) : ''; },
      onStart: function(){ player.stop(); }, onInput: function(v){ hideCue(true); tourDid('time'); if(!st.d){ setDir(1, true); } st.t = v; st.pick = null; ease(); } });
    var player = K.player({ min: 0, max: 5, speed: 0.9, get: function(){ return st.t; }, set: function(v){ st.t = v; st.st = v; prog.value(v); paint(); },
      stops: function(){ var a = []; for(var i = 1; CH && i < CH.links.length; i++) a.push(i); return a; }, hold: 0.7, onEnd: function(){ paint(); },
      before: function(){ hideCue(true); tourDid('time'); if(!st.d){ setDir(1, true); } if(st.t >= maxT() - 1e-6){ st.t = st.st = 0; prog.value(0); } st.pick = null; return true; }, labels: { play: 'Play', again: 'Play again' } });
    var prow = document.createElement('div'); prow.className = 'pcx-prow'; prow.appendChild(player.el); prow.appendChild(prog.el);
    lines.appendChild(prow);
    var cause0 = K.cause({ label: 'The chain so far' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec pcx-ref';
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = '800 ' + fs + 'px ' + FAM; return MC.measureText(t).width; }

    function maxT(){ return CH ? CH.links.length - 1 : 1; }
    function rebuild(){
      CH = PC.chain(st.fam, st.variant, st.d || 1, st.fam === 'open' ? PC.PAIRS[0] : null);
      prog.el.querySelector('input').max = String(maxT()); prog.value(st.t);
      var f = PC.familyOf(st.fam);
      vsw.innerHTML = f.variants.length > 1 ? f.variants.map(function(v){ return '<button type="button" data-v="' + v.id + '" aria-pressed="' + (v.id === st.variant) + '" aria-label="' + esc(v.name) + '"><span class="pcx-l">' + esc(v.name) + '</span><span class="pcx-s">' + esc(VSHORT[v.id] || v.name) + '</span></button>'; }).join('') : '';
      vsw.hidden = f.variants.length < 2;
      var P = plan(st.fam, st.variant);
      gsw.innerHTML = P.length > 1 ? P.map(function(k, i){ return '<button type="button" data-i="' + i + '" aria-pressed="false">' + esc(GNAME[k]) + '</button>'; }).join('') : '';
    }
    function setDir(v, quiet){
      st.d = v; st.t = 0; st.st = 0; st.pick = null; prog.value(0); kLev.value(v);
      rebuild();
      if(v && !quiet && !K.reduced()) player.start(); else paint();
    }
    sel.addEventListener('change', function(){ hideCue(true); player.stop(); st.fam = sel.value; st.variant = PC.familyOf(st.fam).variants[0].id; st.d = 0; st.t = st.st = 0; kLev.value(0); rebuild(); xfade(); layoutNow(true); refHtml(); urlSet(); });
    vsw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('variant'); player.stop(); st.variant = b.getAttribute('data-v'); st.t = st.st = 0; prog.value(0); rebuild(); xfade(); layoutNow(true); if(st.d && !K.reduced()) player.start(); });
    gsw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; st.pick = +b.getAttribute('data-i'); xfade(); paint(); });
    function urlSet(){ try{ var u = new URL(location.href); u.searchParams.set('chain', st.fam); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){} }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced()){ st.st = st.t; xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){ if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var d = st.t - st.st;
        if(Math.abs(d) < 0.004) st.st = st.t; else st.st += d * Math.min(1, 10 * dt);
        paint(); if(st.st !== st.t) raf = requestAnimationFrame(stp); else { raf = 0; paint(); } }
      raf = requestAnimationFrame(stp);
    }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 560; return clamp(window.innerHeight - (sc.top + window.scrollY) - 150, 440, 700); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), P = plan(st.fam, st.variant), n = P.length;
      g.ctlH = g.phone ? 60 + (vsw.hidden ? 0 : Math.max(44, vsw.offsetHeight || 44)) : 54;
      g.town = { x0: 8, x1: W - 8, y0: g.ctlH + 6, y1: g.ctlH + 6 + (g.phone ? 92 : 118) };
      var top = g.town.y1 + 8, gap = 22;
      var per = (W - 24 - (n - 1) * gap) / n, maxByH = (H - top - 10) / 0.9375;
      g.one = per < 300 && n > 1;
      if(g.one){ var w1 = Math.min(W - (g.phone ? 40 : 60), 420, maxByH + (g.phone ? 60 : 0)); g.graphs = P.map(function(){ return { x: (W - w1) / 2, y: top + 44, w: w1 }; }); H = top + 44 + w1 * 0.9375 + 6; }
      else { var w = Math.min(per, maxByH, n === 1 ? 470 : 460), tot = n * w + (n - 1) * gap, x0 = (W - tot) / 2; g.graphs = P.map(function(k, i){ return { x: x0 + i * (w + gap), y: top, w: w }; }); H = Math.max(H, top + w * 0.9375 + 8); }
      g.P = P; g.H = H;
      return g;
    }

    /* ---------------------------------------------------- the drawn economy */
    var BUILD = {
      monetary: ['bank-central', 'bank', 'site', 'shops'], fiscal: ['capitol', 'homes', 'shops'], crowding: ['treasury', 'bank', 'site', 'factory'],
      open: ['exchange', 'harbor', 'shops'], selfadjust: ['factory', 'shops']
    };
    // which link lights each building
    function litAt(fam, j, n){ var L = CH.links.length; return Math.round(j * (L - 1) / Math.max(1, n - 1)); }
    function building(kind, x, y1, w, h, on){
      var o = '<g class="pcx-b' + (on ? ' is-on' : '') + '">', bw = w, by = y1 - h;
      if(kind === 'bank-central' || kind === 'treasury' || kind === 'capitol'){
        o += '<rect class="pcx-stone" x="' + r1(x) + '" y="' + r1(by + h * 0.3) + '" width="' + r1(bw) + '" height="' + r1(h * 0.7) + '"/>';
        for(var i = 0; i < 5; i++) o += '<rect class="pcx-col" x="' + r1(x + bw * (0.08 + i * 0.19)) + '" y="' + r1(by + h * 0.38) + '" width="' + r1(bw * 0.08) + '" height="' + r1(h * 0.52) + '"/>';
        o += '<path class="pcx-roof" d="M' + r1(x - 3) + ' ' + r1(by + h * 0.3) + 'L' + r1(x + bw / 2) + ' ' + r1(by + (kind === 'capitol' ? h * 0.12 : 0)) + 'L' + r1(x + bw + 3) + ' ' + r1(by + h * 0.3) + 'Z"/>';
        if(kind === 'capitol') o += '<path class="pcx-roof" d="M' + r1(x + bw * 0.36) + ' ' + r1(by + h * 0.14) + 'A' + r1(bw * 0.14) + ' ' + r1(h * 0.14) + ' 0 0 1 ' + r1(x + bw * 0.64) + ' ' + r1(by + h * 0.14) + 'Z"/>';
      } else if(kind === 'bank'){
        o += '<rect class="pcx-wall is-bank" x="' + r1(x) + '" y="' + r1(by + h * 0.25) + '" width="' + r1(bw) + '" height="' + r1(h * 0.75) + '" rx="3"/><rect class="pcx-door" x="' + r1(x + bw * 0.4) + '" y="' + r1(by + h * 0.6) + '" width="' + r1(bw * 0.2) + '" height="' + r1(h * 0.4) + '"/>';
        o += '<circle class="pcx-vault" cx="' + r1(x + bw * 0.2) + '" cy="' + r1(by + h * 0.55) + '" r="' + r1(Math.min(bw, h) * 0.12) + '"/>';
      } else if(kind === 'site'){
        o += '<path class="pcx-crane" d="M' + r1(x + bw * 0.2) + ' ' + r1(y1) + 'V' + r1(by) + 'H' + r1(x + bw * 0.95) + 'M' + r1(x + bw * 0.2) + ' ' + r1(by + 10) + 'L' + r1(x + bw * 0.4) + ' ' + r1(by) + 'M' + r1(x + bw * 0.8) + ' ' + r1(by) + 'V' + r1(by + h * 0.35) + '"/>';
        o += '<rect class="pcx-beam" x="' + r1(x + bw * 0.45) + '" y="' + r1(by + h * 0.55) + '" width="' + r1(bw * 0.5) + '" height="' + r1(h * 0.45) + '"/>';
      } else if(kind === 'shops' || kind === 'homes'){
        for(var s = 0; s < 3; s++){ var sx = x + s * bw / 3, sh = h * (0.55 + 0.15 * (s % 2)); o += '<rect class="pcx-wall is-' + (kind === 'homes' ? 'home' : 'shop') + s + '" x="' + r1(sx + 2) + '" y="' + r1(y1 - sh) + '" width="' + r1(bw / 3 - 4) + '" height="' + r1(sh) + '" rx="2"/>' + (kind === 'homes' ? '<path class="pcx-roof" d="M' + r1(sx) + ' ' + r1(y1 - sh) + 'L' + r1(sx + bw / 6) + ' ' + r1(y1 - sh - h * 0.2) + 'L' + r1(sx + bw / 3) + ' ' + r1(y1 - sh) + 'Z"/>' : '<rect class="pcx-win" x="' + r1(sx + bw * 0.06) + '" y="' + r1(y1 - sh * 0.55) + '" width="' + r1(bw / 3 - bw * 0.12) + '" height="' + r1(sh * 0.3) + '"/>'); }
      } else if(kind === 'factory'){
        o += '<rect class="pcx-stack" x="' + r1(x + bw * 0.15) + '" y="' + r1(by) + '" width="' + r1(bw * 0.1) + '" height="' + r1(h * 0.5) + '"/><path class="pcx-wall is-fac" d="M' + r1(x) + ' ' + r1(y1) + 'V' + r1(by + h * 0.45) + 'l' + r1(bw / 3) + ' -' + r1(h * 0.15) + 'v' + r1(h * 0.15) + 'l' + r1(bw / 3) + ' -' + r1(h * 0.15) + 'v' + r1(h * 0.15) + 'l' + r1(bw / 3) + ' -' + r1(h * 0.15) + 'V' + r1(y1) + 'Z"/>';
      } else if(kind === 'exchange'){
        o += '<rect class="pcx-wall is-bank" x="' + r1(x) + '" y="' + r1(by + h * 0.2) + '" width="' + r1(bw) + '" height="' + r1(h * 0.8) + '" rx="3"/><rect class="pcx-board" x="' + r1(x + bw * 0.12) + '" y="' + r1(by + h * 0.3) + '" width="' + r1(bw * 0.76) + '" height="' + r1(h * 0.3) + '" rx="2"/>';
      } else if(kind === 'harbor'){
        o += '<rect class="pcx-sea" x="' + r1(x) + '" y="' + r1(y1 - h * 0.25) + '" width="' + r1(bw) + '" height="' + r1(h * 0.25) + '"/><path class="pcx-ship" d="M' + r1(x + bw * 0.15) + ' ' + r1(y1 - h * 0.25) + 'h' + r1(bw * 0.6) + 'l-' + r1(bw * 0.08) + ' ' + r1(h * 0.14) + 'h-' + r1(bw * 0.44) + 'z"/>';
        for(var c = 0; c < 3; c++) o += '<rect class="pcx-box is-' + c + '" x="' + r1(x + bw * (0.22 + c * 0.16)) + '" y="' + r1(y1 - h * 0.25 - h * 0.18) + '" width="' + r1(bw * 0.14) + '" height="' + r1(h * 0.18) + '"/>';
      }
      return o + '</g>';
    }
    function town(T0, t){
      var B = BUILD[st.fam], n = B.length, W = T0.x1 - T0.x0, H = T0.y1 - T0.y0, gy = T0.y1 - 10, o = '';
      o += '<rect class="pcx-sky" x="' + r1(T0.x0) + '" y="' + r1(T0.y0) + '" width="' + r1(W) + '" height="' + r1(H) + '" rx="12"/><rect class="pcx-ground" x="' + r1(T0.x0) + '" y="' + r1(gy) + '" width="' + r1(W) + '" height="10"/>';
      var slot = W / n, bw = Math.min(slot * 0.5, 120), bh = H * 0.7, pos = [];
      for(var j = 0; j < n; j++){
        var x = T0.x0 + slot * j + (slot - bw) / 2 + (j === 0 ? -slot * 0.08 : 0), on = st.d && t >= litAt(st.fam, j, n) - 0.02;
        o += building(B[j], x, gy, bw, bh, on || (j === 0 && st.d));
        pos.push([x + bw / 2, gy - bh * 0.5]);
        if(j < n - 1){ var ax = x + bw + 6, bx = T0.x0 + slot * (j + 1) + (slot - bw) / 2 - 6, ay = gy - bh * 0.35, on2 = st.d && t >= litAt(st.fam, j + 1, n) - 0.02;
          o += '<path class="pcx-flow' + (on2 ? ' is-on' : '') + '" d="M' + r1(ax) + ' ' + r1(ay) + 'H' + r1(bx) + '"/><path class="pcx-flowh' + (on2 ? ' is-on' : '') + '" d="M' + r1(bx - 7) + ' ' + r1(ay - 5) + 'L' + r1(bx) + ' ' + r1(ay) + 'L' + r1(bx - 7) + ' ' + r1(ay + 5) + '"/>'; }
      }
      Gm.lev = { x: T0.x0 + slot * 0 + (slot - bw) / 2 - slot * 0.08 + bw + 22, y0: T0.y0 + 14, y1: gy - 8 };
      Gm.tok = { pos: pos, y: gy - bh * 0.35, n: n };
      return o;
    }

    /* ---------------------------------------------------- the markets */
    // how far each link's change has gone at the drawn time (0 to 1, eased)
    function at(i){ return ez(st.st - i + 1); }
    function linkIdx(id){ for(var i = 0; i < CH.links.length; i++) if(CH.links[i].id === id) return i; return -1; }
    /* the investment graph's level y (stage px) and where the carried rate must stop: before the r marks at the axis,
       with a gap around the y axis title when the level crosses it (the same sizes as idGraph draws). */
    function idY(r, v){ var s = r.w / IDK.W; return r.y + (IDK.T + (10 - v) / 10 * IDK.PH) * s; }
    function idCut(r, y){
      var s = r.w / IDK.W, fs = Math.max(11.5, 12 * s), fsub = Math.max(11, 10 * s), x0 = r.x + IDK.L * s, top = idY(r, 10);
      var tx = x0 - 34 * s, tlen = 'Real interest rate'.length * fs * 0.56, title = y > top - 4 && y < top + tlen + 4 ? [tx - fs - 3, tx + 5] : null;
      return { end: x0 - 4 * s - (fs * 0.62 + fsub * 0.62) - 4, title: title };
    }
    function idGraph(r, r0, r1n, show, dirLabel){
      var s = r.w / IDK.W, X = function(v){ return r.x + (IDK.L + v / 10 * IDK.PW) * s; }, Y = function(v){ return r.y + (IDK.T + (10 - v) / 10 * IDK.PH) * s; };
      var fs = Math.max(11.5, 12 * s), fsub = Math.max(11, 10 * s), o = '<g class="pcx-id ek-graph">';
      o += '<path class="mac-gr-axis" d="M' + r1(X(0)) + ' ' + r1(Y(10)) + 'V' + r1(Y(0)) + 'H' + r1(X(10)) + '" style="stroke-width:' + r1(1.6 * s) + '"/>';
      o += '<text class="mac-gr-alabel" x="' + r1(X(10)) + '" y="' + r1(Y(0) + 40 * s) + '" text-anchor="end" style="font-size:' + r1(fs) + 'px">Quantity of investment</text>';
      o += '<text class="mac-gr-alabel" transform="translate(' + r1(X(0) - 34 * s) + ' ' + r1(Y(10)) + ') rotate(-90)" text-anchor="end" style="font-size:' + r1(fs) + 'px">Real interest rate</text>';
      o += '<path class="mac-gr-curve pcx-idc" d="M' + r1(X(1.5)) + ' ' + r1(Y(8.5)) + 'L' + r1(X(9)) + ' ' + r1(Y(1)) + '" style="stroke-width:' + r1(2.8 * s) + '"/>';
      o += '<text class="mac-gr-clabel ek-c-ID" x="' + r1(X(9) + 4 * s) + '" y="' + r1(Y(1) - 6 * s) + '" style="font-size:' + r1(14 * s) + 'px">ID</text>';
      var p0 = [10 - r0, r0], p1 = [10 - r1n, r1n], moved = Math.abs(r1n - r0) > 0.004;
      function guide(p, cls){ return '<path class="mac-gr-guide ' + cls + '" d="M' + r1(X(0)) + ' ' + r1(Y(p[1])) + 'H' + r1(X(p[0])) + 'V' + r1(Y(0)) + '" style="stroke-width:' + r1(1.1 * s) + '"/>'; }
      o += guide(p0, 'is-old') + '<circle class="mac-gr-eq is-old" cx="' + r1(X(p0[0])) + '" cy="' + r1(Y(p0[1])) + '" r="' + r1(4 * s) + '"/>';
      var sub = function(t, n2, cls, x, y, anc){ return '<text class="mac-gr-mark ' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + anc + '" style="font-size:' + r1(fs) + 'px">' + t + '<tspan class="mac-gr-sub" dy="3" style="font-size:' + r1(fsub) + 'px">' + n2 + '</tspan></text>'; };
      // r1 and r2 keep 4 px apart: a small change spreads them about their middle (the guides keep the true levels)
      var yr0 = Y(p0[1]) + 4 * s, yr1 = Y(p1[1]) + 4 * s, needR = 21 * s + 4;
      if(moved && Math.abs(yr1 - yr0) < needR){ var midR = (yr0 + yr1) / 2, sgR = yr1 > yr0 ? 1 : -1; yr0 = midR - sgR * needR / 2; yr1 = midR + sgR * needR / 2; }
      if(show){
        o += sub('r', moved ? '1' : '', 'is-old', X(0) - 4 * s, yr0, 'end') + sub('I', moved ? '1' : '', 'is-old', X(p0[0]) + (moved ? (p1[0] > p0[0] ? -2 : 2) * s : 0), Y(0) + 13 * s, moved ? (p1[0] > p0[0] ? 'end' : 'start') : 'middle');
      }
      if(moved){
        o += guide(p1, '') + '<circle class="mac-gr-eq" cx="' + r1(X(p1[0])) + '" cy="' + r1(Y(p1[1])) + '" r="' + r1(6 * s) + '"/>';
        if(show) o += sub('r', '2', '', X(0) - 4 * s, yr1, 'end') + sub('I', '2', '', X(p1[0]) + (p1[0] > p0[0] ? 2 : -2) * s, Y(0) + 13 * s, p1[0] > p0[0] ? 'start' : 'end');
      }
      return o + '</g>';
    }
    /* the markets at the drawn time: their specs, states and the carried rate */
    function markets(){
      var P = Gm.P, fam = st.fam, d = st.d || 1, out = [], gate = st.d ? 1 : 0, ls = CH.links, rate0 = 5, rate1 = 5, rateShown = false;
      P.forEach(function(k, gi){
        var m = { kind: k, spec: null, state: null, svg: '' };
        if(k === 'reserves'){ var i0 = linkIdx('policy'), f = gate * at(i0); m.spec = { kind: 'reserves' }; m.state = { shifts: { RD: -d * f } }; var e = G.eq(m.spec, m.state.shifts); rate0 = G.eq(m.spec, {})[1]; rate1 = e[1]; m.done = f >= 1; if(m.done){ m.state.eq = e; } rateShown = st.st >= linkIdx('rates') - 0.02; m.f = f; }
        else if(k === 'money'){ var i1 = linkIdx('money'), f1 = gate * at(i1); m.spec = { kind: 'money' }; m.state = { shifts: { MS: d * f1 } }; var e1 = G.eq(m.spec, m.state.shifts); rate0 = 5; rate1 = e1[1]; m.done = f1 >= 1; if(m.done) m.state.eq = e1; rateShown = st.st >= linkIdx('rate') - 0.02; m.f = f1; }
        else if(k === 'lf'){ var i2 = linkIdx('borrow'), f2 = gate * at(i2); m.spec = { kind: 'lf' }; m.state = { shifts: { DLF: d * f2 } }; var e2 = G.eq(m.spec, m.state.shifts); rate0 = 5; rate1 = e2[1]; m.done = f2 >= 1; if(m.done) m.state.eq = e2; rateShown = st.st >= linkIdx('rate') - 0.02; m.f = f2; }
        else if(k === 'forex'){ var i3 = linkIdx(st.variant === 'abroad' ? 'supply' : 'demand'), f3 = gate * at(i3), c = st.variant === 'abroad' ? 'S' : 'D'; m.spec = { kind: 'forex', names: { currency: PC.PAIRS[0].cur, other: PC.PAIRS[0].abroad.toLowerCase().slice(0, 3) } }; m.state = { shifts: {} }; m.state.shifts[c] = d * f3; m.done = f3 >= 1; if(m.done) m.state.eq = G.eq(m.spec, m.state.shifts); m.f = f3; }
        else if(k === 'invest'){ var ii = linkIdx('invest'), fi = gate * at(ii); m.r0 = rate0; m.r = rate0 + (rate1 - rate0) * fi; m.show = fi >= 1; m.f = fi; m.rateShown = rateShown; m.done = fi >= 1; }
        else if(k === 'adas'){
          if(fam === 'selfadjust'){ var iw = linkIdx('sras'), fw = gate * at(iw); m.spec = { kind: 'adas' }; m.state = { shifts: { AD: d, SRAS: -d * fw }, marks0: { x: 'F' }, n1: fw >= 1 ? '3' : '2' }; m.done = fw >= 1 || fw <= 0; if(st.d && m.done) m.state.eq = G.eq(m.spec, m.state.shifts); if(!st.d){ m.state.shifts = {}; } m.f = fw; m.self = true; }
          else { var ia = linkIdx('ad'), fa = gate * at(ia), dirAD = /right/.test(ls[ia].say) ? 1 : -1; m.spec = { kind: 'adas' }; m.state = { shifts: { AD: dirAD * fa }, marks0: { x: 'F' } }; m.done = fa >= 1; if(m.done && st.st >= linkIdx('outcome') - 0.02 || (m.done && linkIdx('outcome') < 0)) m.state.eq = G.eq(m.spec, m.state.shifts); m.f = fa; }
        }
        out.push(m);
      });
      return out;
    }

    /* ---------------------------------------------------- paint */
    function paint(){
      if(!Gm || !CH) return;
      var t = st.st, M2 = markets(), graphs = '', over = '', g = Gm;
      // the town is drawn again only when a building lights; the token moves on its own
      var tk = st.fam + '|' + st.d + '|' + BUILD[st.fam].map(function(b, j){ return st.d && t >= litAt(st.fam, j, BUILD[st.fam].length) - 0.02 ? 1 : 0; }).join('') + '|' + g.W + 'x' + g.H;
      if(tk !== cacheTown){ cacheTown = tk; gTown.innerHTML = town(g.town, t); }
      if(st.d && t > 0.001 && t < maxT() - 0.001 && g.tok){ var tp = g.tok, f0 = t / maxT() * (tp.n - 1), j0 = Math.min(tp.n - 2, Math.floor(f0)), fr0 = f0 - j0; over += '<circle class="pcx-token" cx="' + r1(tp.pos[j0][0] + (tp.pos[j0 + 1][0] - tp.pos[j0][0]) * fr0) + '" cy="' + r1(tp.y) + '" r="7"/>'; }
      // which market shows when one at a time: the newest reached (or the one picked)
      var cur = 0; M2.forEach(function(m, i){ if(m.f > 0) cur = i; });
      if(st.pick != null) cur = st.pick;
      [].forEach.call(gsw.children, function(b, i){ b.setAttribute('aria-pressed', String(i === cur)); });
      gsw.hidden = !g.one;
      M2.forEach(function(m, i){
        if(g.one && i !== cur) return;
        var r = g.graphs[i];
        // a market is drawn again only when what it shows changed (one market moves at a time)
        // labels hide only while the market moves: at rest (before the lever, or before its link) every curve is named
        var mv = !m.done && m.f > 0;
        var gk = m.kind + '|' + JSON.stringify(m.state || [m.r0, m.r, m.show]) + '|' + m.done + '|' + mv + '|' + r.x + ',' + r.y + ',' + r.w;
        if(cacheG[i] && cacheG[i].k === gk) graphs += cacheG[i].s;
        else { var gs = m.kind === 'invest' ? idGraph(r, m.r0, m.r, m.show, st.d) : T.econ.graph(m.spec, m.state, r, { label: GNAME[m.kind] + ' graph', cls: 'pcx-g' + (mv ? ' pcx-mv' : '') }); cacheG[i] = { k: gk, s: gs }; graphs += gs; }
        if(m.kind !== 'invest' && !m.done && st.d && m.f > 0 && m.spec.kind !== 'reserves'){ var mp = T.econ.map(r), e = G.eq(m.spec, m.state.shifts); if(e) over += '<circle class="pcx-now" cx="' + r1(mp.X(e[0])) + '" cy="' + r1(mp.Y(e[1])) + '" r="' + r1(5.5 * mp.s) + '"/>'; }
      });
      // the rate carried across: one level from the rate's market to investment demand
      // It stops short of the r mark and breaks around the "Real interest rate" title, so it crosses no words (review S13).
      if(!g.one){ M2.forEach(function(m, i){ if(m.kind === 'invest' && m.f > 0 || (m.kind === 'invest' && m.rateShown)){ var a = g.graphs[i - 1], b = g.graphs[i], ma = T.econ.map(a), y = idY(b, m.r), cut = idCut(b, y), x0 = ma.X(10), d = 'M' + r1(x0) + ' ' + r1(y);
        d += cut.title ? 'H' + r1(cut.title[0]) + 'M' + r1(cut.title[1]) + ' ' + r1(y) : '';
        over += '<path class="pcx-carry" d="' + d + 'H' + r1(cut.end) + '"/>'; } }); }
      if(graphs !== lastGraphs){ lastGraphs = graphs; gGraphs.innerHTML = graphs; } gOver.innerHTML = over;
      // the lever on the acting building
      kLev.place([g.lev.x, g.lev.y1, g.lev.x, g.lev.y0]);
      pick.style.left = '10px'; pick.style.top = '8px';
      vsw.style.left = g.phone ? '10px' : (pick.offsetWidth + 22) + 'px'; vsw.style.top = (g.phone ? 56 : 8) + 'px'; vsw.style.right = '10px';
      if(g.one){ var r0 = g.graphs[0]; gsw.style.left = '10px'; gsw.style.right = '10px'; gsw.style.top = (r0.y - 44) + 'px'; }
      causeLine(t);
      [cueL].forEach(function(c){ if(c.active()) c.place(); });
    }
    function causeLine(t){
      if(!st.d){ cause.set([{ t: CH.title.replace(/^(A |An )/, ''), role: 'pol' }, { t: 'push the lever', role: 'muted' }]); live.textContent = 'Push the lever to start the chain.'; return; }
      var n = Math.floor(t + 0.02), parts = [];
      for(var i = 0; i <= Math.min(n, CH.links.length - 1); i++) parts.push({ t: shortOf(CH, CH.links[i]), role: roleOf(CH.links[i].id) });
      // a phone keeps the line to two rows: the first link, then the newest two (every link is in "?" and read out)
      if(Gm && Gm.phone && parts.length > 3) parts = [parts[0], { t: '…', role: 'muted' }].concat(parts.slice(-2));
      cause.set(parts);
      live.textContent = 'Link ' + (n + 1) + ': ' + CH.links[Math.min(n, CH.links.length - 1)].say;
      svg.setAttribute('aria-label', CH.title + ': ' + cause.text());
      if(n >= CH.links.length - 1 && st.t >= maxT() - 1e-6 && st.st >= maxT() - 1e-3) cause.take(takeaway());
    }
    function takeaway(){
      var f = st.fam, d = st.d;
      if(f === 'crowding') return d > 0 ? 'Government borrowing raises the real interest rate and crowds out private investment, so the capital stock and long-run growth slow.' : 'Less government borrowing lowers the real interest rate and crowds in private investment, so the capital stock grows faster.';
      if(f === 'selfadjust') return 'With no policy, nominal wages move SRAS until output is back at full employment; only the price level changed.';
      if(f === 'open'){ var up = st.variant === 'abroad' ? d < 0 : d > 0; return up ? 'The currency appreciates, net exports fall, and AD shifts left.' : 'The currency depreciates, net exports rise, and AD shifts right.'; }
      return d > 0 ? 'Every link points up the chain: real output and the price level rise, and unemployment falls.' : 'Every link points down the chain: real output and the price level fall, and unemployment rises.';
    }
    var cueL = K.cue(layer, { key: 'apmacro-pcx', text: 'Push the lever', side: 'right', at: function(){ return Gm && Gm.lev ? [Gm.lev.x + (Gm.phone ? 44 : 90), (Gm.lev.y0 + Gm.lev.y1) / 2 + (Gm.phone ? 16 : 0)] : [0, 0]; } });
    function hideCue(u){ if(cueL.active()) cueL.hide(u); }

    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cueL.active()) cueL.place(); return; }
      lastW = W; lastH = H0; cacheTown = ''; cacheG = []; lastGraphs = ''; if(!CH) rebuild(); vsw.classList.toggle('is-ph', W < 640); vsw.style.left = W < 640 ? '10px' : (pick.offsetWidth + 22) + 'px'; vsw.style.right = '10px'; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how and "?" */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      tour = K.tour({ key: 'apmacro-pcx', label: 'Show me how', steps: [
        { id: 'lever', text: 'Push the lever on the building that acts: up for one direction, down for the other. The chain then runs.', target: function(){ return knobEl(kLev); } },
        { id: 'time', text: 'Drag the time bar to walk the chain one link at a time, forward or back. Each market’s curve moves when its link arrives.', target: function(){ return prog.el; } },
        { id: 'variant', text: 'Pick another chain or version: ample or limited reserves, spending or taxes, crowding out, an open economy.', target: function(){ return pick; } }],
        onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }
    function refHtml(){
      var ch = PC.chain(st.fam, st.variant, st.d || 1, st.fam === 'open' ? PC.PAIRS[0] : null);
      ref.innerHTML = '<p class="pcx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">This chain, every link</h3><ol class="pcx-reflist">' + ch.links.map(function(l){ return '<li>' + esc(l.say) + '.</li>'; }).join('') + '</ol>' +
        '<h3 class="ls-h">Reading the markets</h3>' +
        '<ul><li><b>Ample reserves</b> (how the Fed sets rates now): the Fed moves its administered rates (IORB and the ON RRP rate); the flat part of reserve demand moves and the policy rate follows. A change in reserve supply in the flat range leaves the rate alone.</li><li><b>Limited reserves</b>: buying or selling bonds, the discount rate and the reserve requirement shift the money supply on the money market graph, and the nominal interest rate moves along money demand.</li><li><b>Investment demand</b> (ID): the lower the real interest rate, the more firms invest. The rate is carried across from the left graph as one level; with expected inflation unchanged, the nominal and real rates move together.</li><li><b>Crowding out</b>: government borrowing is a demand for loanable funds; the real interest rate rises and private investment falls.</li><li><b>Open economy</b>: the currency market is for the home currency; its price is in the foreign currency. The invented home country trades with the rest of the world.</li><li><b>Self-adjustment</b> runs through nominal wages and SRAS only, never through AD or automatic stabilizers.</li></ul>' +
        '<h3 class="ls-h">Write it in your own words</h3><label class="bt-small" for="pcx-txt">Write this chain as you would on the exam. The hints update as you type; they are not a score.</label><textarea id="pcx-txt" class="pc-text" rows="4"></textarea><ul class="pc-hints" aria-live="polite"></ul>' +
        '<p class="ls-sub">Test yourself grades every link, and Write it out asks for the one sentence that names them all. The old step-by-step Next link button is the time bar.</p>';
      var ta = ref.querySelector('#pcx-txt'); ta.addEventListener('input', function(){ hints(ta.value); }); hints('');
    }
    function hints(text){
      var c = PC.chain(st.fam, st.variant, st.d || 1, st.fam === 'open' ? PC.PAIRS[0] : null), W = PC.write(c), el = ref.querySelector('.pc-hints');
      if(!text.trim()){ el.innerHTML = '<li class="bt-small">Start with the ' + (c.family === 'selfadjust' ? 'gap' : 'policy') + ', then name every link.</li>'; return; }
      var fl = window.ApMacroGrade.flags(W, text), cov = PC.covered(c, text), miss = c.links.filter(function(l, i){ return !cov[i]; });
      el.innerHTML = fl.map(function(f){ return '<li class="' + (f.ok ? 'is-ok' : 'is-no') + '">' + (f.ok ? (f.rule === 'directional' ? 'You say which way things move.' : f.rule === 'mechanism' ? 'You link the steps (because, so, leads to).' : 'OK.') : esc(f.hint)) + '</li>'; }).join('') +
        '<li class="' + (miss.length ? 'is-no' : 'is-ok') + '">' + (miss.length ? 'Links you have not named yet: ' + miss.map(function(l){ return esc(PC.lc(l.say)); }).join('; ') + '.' : 'Every link is named.') + '</li>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    rebuild(); refHtml();
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FAM = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cueL.show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; player.stop(); st.st = st.t; stopTour(); hideCue(false); }
    }
    window.__pcx = { G: function(){ return Gm; }, S: function(){ return st; }, CH: function(){ return CH; }, busy: function(){ return !!raf || player.playing(); },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; player.stop(); if(o.fam){ st.fam = o.fam; sel.value = o.fam; st.variant = o.variant || PC.familyOf(o.fam).variants[0].id; } else if(o.variant) st.variant = o.variant;
        if(o.d != null){ st.d = o.d; kLev.value(o.d); } rebuild(); if(o.t != null){ st.t = st.st = o.t; prog.value(o.t); } st.pick = o.pick != null ? o.pick : null; layoutNow(true); refHtml(); },
      markets: function(){ return markets(); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    var types = PC.FAMILIES.map(function(f){ return { value: f.id, label: f.name }; }).concat([{ value: 'write', label: 'Write it out (the whole chain)' }]);
    T.drill(host, data, { slug: 'policy-chain', noun: 'drill',
      generate: function(r, ctx, type){ return PC.generate(r, ctx, type); },
      types: types, typeLabel: 'Chain',
      title: function(p){ var g = p.given; return (p.type === 'write' ? 'Write it out: ' : '') + PC.chain(g.family, g.variant, g.dir, g.names).title; },
      extra: function(el, p, api){
        var g = p.given;
        api.ch = PC.chain(g.family, g.variant, g.dir, g.names); api.n = 0; api.missed = {}; api.write = p.type === 'write';
        el.innerHTML = stageHtml(); api.fig = el.querySelector('.pc-fig');
        paint(api.fig, api.ch, 0);
      },
      // Write it out: the whole chain appears once the sentence is answered
      onStep: function(s, right, api){ if(api.write){ api.n = api.ch.links.length - 1; paint(api.fig, api.ch, api.n, {}); return; } if(!right) api.missed[s.key] = true; api.n++; paint(api.fig, api.ch, api.n, { missed: api.missed }); }
    });
  }
})();
