/* Multiplier lab page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-multiplier-lab-brief.md).
   Mounts into #app with ApMacroTools.kit2; the model is ApMacroMath.multiplierLab
   (macroeconomics/assets/tools/math/multiplier-lab.js, every number an ApMacroCalc recipe).
   EXPLORE: explore() below, three tabs on one drawn stage: Spending rounds (a street of stacks and jars, the MPC as
   the split on the first stack), Close a gap (the Capitol's lever on the AD-AS gap), Money creation (banks along a
   street). TEST YOURSELF: ApMacroTools.drill over the model's four kinds (record ids multiplier-lab:<context>:<step>);
   its stage figures (cascade(), banksSvg(), the gap graph) are the helpers kept below. */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, G = window.ApMacroGraph;
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers & formulas'); })();
  if(!T || !M || !M.multiplierLab || M.multiplierLab.stub || !G) return;
  var ML = M.multiplierLab, esc = T.esc, n = ML.n, usd = ML.usd;
  function reduced(){ return T.reduced(); }

  T.mount('multiplier-lab', function(app, data){
    T.kit2(app, { slug: 'multiplier-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ helpers */
  function seg(label, items, value, onChange, cls){
    var el = document.createElement('div');
    el.className = 'ls-seg ml-seg' + (cls ? ' ' + cls : '');
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', label);
    el.innerHTML = '<span class="ml-seg-l" aria-hidden="true">' + esc(label) + '</span>' + items.map(function(it){ return '<button type="button" class="bt-mode" data-v="' + esc(it.value) + '" aria-pressed="' + (String(it.value) === String(value)) + '"' + (it.aria ? ' aria-label="' + esc(it.aria) + '"' : '') + '>' + esc(it.label) + '</button>'; }).join('');
    el.addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if(!b) return; set(b.getAttribute('data-v')); onChange(b.getAttribute('data-v')); });
    function set(v){ el.querySelectorAll('button[data-v]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
    return { el: el, set: set };
  }
  function f1(v){ return Math.round(v * 10) / 10; }


  /* The multiplier as money passing hand to hand. Each row is one round of
     income; the spent part (MPC) drops straight down to become the next
     row's income, the saved part (MPS) leaks right into the Saved tank. The
     tank ends equal to the injection: spending stops when saving has
     absorbed it. o: { x, y, w, h, inj (the injection, > 0), mpc, tax (the
     first row is a tax change, not spending), title, sign (+1 / -1), rows,
     unit, id }. Returns svg markup (a <g>). */
  function cascade(o){
    var mpc = o.mpc, mps = 1 - mpc, inj = o.inj, sgn = o.sign < 0 ? '−' : '';
    var tankW = Math.max(54, Math.min(84, o.w * 0.16)), gapW = 22, labW = Math.max(54, Math.min(70, o.w * 0.12));
    var xa = o.x + labW, W = o.w - labW - gapW - tankW, xt = o.x + o.w - tankW;
    var head = 34, foot = 6, rowsN = o.rows, avail = o.h - head - foot, rh = Math.max(16, Math.min(40, avail / (rowsN + 0.9) * 0.62)), gap = (avail - rh * rowsN) / Math.max(1, rowsN);
    gap = Math.max(8, Math.min(gap, 22));
    var dq = Math.pow(10, o.dp == null ? 1 : o.dp), g = [], fm = function(v){ return sgn + '$' + n(Math.round(v * dq) / dq); };
    g.push('<text class="ml-ch" x="' + o.x + '" y="' + (o.y + 13) + '">' + esc(o.w < 560 && o.short ? o.short : o.title) + '</text>');
    g.push('<text class="ml-cs" x="' + f1(xa) + '" y="' + (o.y + 28) + '"><tspan class="ml-k-sp">■</tspan> ' + (o.sign < 0 ? 'spending lost, passed on' : 'spent, passed on') + '  <tspan class="ml-k-sv">■</tspan> ' + (o.sign < 0 ? 'saving lost' : 'saved, leaks out') + (o.tax && o.w >= 520 ? '  <tspan class="ml-k-tx">dashed: disposable income, not spending yet</tspan>' : '') + '</text>');
    var savedSoFar = 0, inc = inj, y = o.y + head, rowsSvg = [], tankSegs = [];
    for(var i = 0; i < rowsN; i++){
      var sp = inc * mpc, sv = inc * mps, wInc = W * inc / inj, wSp = W * sp / inj, wSv = wInc - wSp;
      var cls = 'ml-row' + (o.tax && i === 0 ? ' is-taxrow' : '');
      var r = ['<g class="' + cls + '" style="animation-delay:' + (i * 110) + 'ms">'];
      // the spent part falls to the next row: a band of the same width
      if(i < rowsN - 1) r.push('<rect class="ml-pass" x="' + f1(xa) + '" y="' + f1(y + rh) + '" width="' + f1(Math.max(0.5, wSp)) + '" height="' + f1(gap) + '"/>');
      r.push('<rect class="ml-sp" x="' + f1(xa) + '" y="' + f1(y) + '" width="' + f1(Math.max(0.5, wSp)) + '" height="' + f1(rh) + '" rx="3"/>');
      r.push('<rect class="ml-sv" x="' + f1(xa + wSp) + '" y="' + f1(y) + '" width="' + f1(Math.max(0.5, wSv)) + '" height="' + f1(rh) + '" rx="3"/>');
      // the leak: from the saved part to the tank
      r.push('<path class="ml-leak" d="M' + f1(xa + wInc + 3) + ' ' + f1(y + rh / 2) + 'H' + f1(xt - 6) + '" marker-end="url(#' + o.id + '-ah)"/>');
      // Pass 2: "Round" written on the first two rows, then the number alone (an axis, not a label each).
      var rn = o.tax ? i : i + 1, lab = o.tax && i === 0 ? 'Tax ' + (o.sign < 0 ? 'rise' : 'cut') : rn <= 2 ? 'Round ' + rn : String(rn);
      r.push('<text class="ml-rl' + (o.tax && i === 0 ? ' is-tax' : '') + '" x="' + f1(xa - 6) + '" y="' + f1(y + rh / 2 + 4) + '" text-anchor="end">' + lab + '</text>');
      // amounts (pass 2): the first round's split only; the bars show the rest shrinking, the table has every number
      if(wSp > 46 && i === (o.tax ? 1 : 0)) r.push('<text class="ml-in" x="' + f1(xa + 6) + '" y="' + f1(y + rh / 2 + 4) + '">' + fm(sp) + '</text>');
      if(wSv > 40 && i === (o.tax ? 1 : 0)) r.push('<text class="ml-in is-sv" x="' + f1(xa + wSp + 5) + '" y="' + f1(y + rh / 2 + 4) + '">' + fm(sv) + '</text>');
      r.push('</g>');
      rowsSvg.push(r.join(''));
      tankSegs.push(sv); savedSoFar += sv;
      inc = sp; y += rh + gap;
    }
    // the tank: every round's saving stacked, the rest of the rounds faded, the line at the injection
    var tTop = o.y + head, tBot = y - gap, tH = tBot - tTop, ty = tBot;
    g.push('<rect class="ml-tank" x="' + f1(xt) + '" y="' + f1(tTop) + '" width="' + f1(tankW) + '" height="' + f1(tH) + '" rx="6"/>');
    tankSegs.forEach(function(v, i){ var hh = tH * v / inj; ty -= hh; g.push('<rect class="ml-tseg' + (i % 2 ? ' is-alt' : '') + '" x="' + f1(xt + 3) + '" y="' + f1(ty) + '" width="' + f1(tankW - 6) + '" height="' + f1(Math.max(0.5, hh)) + '"/>'); });
    var rest = inj - savedSoFar;
    if(rest > 1e-9){ var rhh = tH * rest / inj; g.push('<rect class="ml-tseg is-rest" x="' + f1(xt + 3) + '" y="' + f1(ty - rhh) + '" width="' + f1(tankW - 6) + '" height="' + f1(rhh) + '"/>'); }
    g.push('<text class="ml-th" x="' + f1(xt + tankW / 2) + '" y="' + (o.y + 13) + '" text-anchor="middle">' + (o.sign < 0 ? 'Less saved' : 'Saved') + '</text>');
    g.push('<text class="ml-tv" x="' + f1(xt + tankW / 2) + '" y="' + f1(tTop + 16) + '" text-anchor="middle">' + fm(inj) + '</text>');
    g.push('<text class="ml-tn" x="' + f1(xt + tankW / 2) + '" y="' + f1(tTop + 29) + '" text-anchor="middle">in the end</text>');
    var defs = '<defs><marker id="' + o.id + '-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="ml-ahead"/></marker></defs>';
    return defs + g.join('') + rowsSvg.join('') + '<text class="ml-more" x="' + f1(xa) + '" y="' + f1(Math.min(o.y + o.h - 2, y + 4)) + '">… and on, each round ' + n(mpc) + ' of the last</text>';
  }

  /* Money creation as banks in a row: each bank's deposit is a vault split
     into the reserve it must keep (the required ratio) and the excess it
     lends; the loan is spent and lands as the next bank's deposit. Under
     the banks, the running total of new money against the most it can
     reach. A sale of bonds runs the same loop backward (less lending). */
  function bankIcon(x, y, w, cls){
    var h = w * 0.62, r = [];
    r.push('<path class="ml-bk-roof ' + cls + '" d="M' + f1(x) + ' ' + f1(y + h * 0.34) + 'L' + f1(x + w / 2) + ' ' + f1(y) + 'L' + f1(x + w) + ' ' + f1(y + h * 0.34) + 'Z"/>');
    for(var k = 0; k < 4; k++){ var cx = x + w * (0.16 + k * 0.226); r.push('<rect class="ml-bk-col ' + cls + '" x="' + f1(cx) + '" y="' + f1(y + h * 0.4) + '" width="' + f1(w * 0.09) + '" height="' + f1(h * 0.44) + '"/>'); }
    r.push('<rect class="ml-bk-base ' + cls + '" x="' + f1(x) + '" y="' + f1(y + h * 0.86) + '" width="' + f1(w) + '" height="' + f1(h * 0.14) + '"/>');
    return r.join('');
  }
  function banksSvg(box, m, scn, rr, X, hide){
    hide = hide || {};   // drills: { ex: true } hides the amounts kept and lent, { dm: true } the total, until they are found
    var w = Math.max(300, box.clientWidth || 600), h = Math.max(190, Math.min(420, box.clientHeight || 260));
    var nb = w >= 720 ? 5 : w >= 480 ? 4 : 3, neg = m.ex < 0, sg = neg ? '−' : '';
    var slot = (w - 60) / nb, bw = Math.min(64, slot * 0.42), top = 4, iconH = bw * 0.62, labY = top + iconH + 14;
    var vTop = labY + 22, vBot = h - 74, narrow = w < 480, vH = Math.max(40, vBot - vTop), big = Math.abs(scn === 'buyBank' || scn === 'sellBank' ? X : m.deposit) || 1;
    var g = [], fm = function(v){ return sg + '$' + n(Math.round(Math.abs(v))); };
    for(var k = 0; k < nb; k++){
      var cx = 8 + slot * k + slot / 2, x = cx - bw / 2;
      // bank 1's money: a deposit (cash, the public's bond sale) or new reserves from the Fed (or reserves lost to it)
      var dep = k === 0 ? (scn === 'buyBank' || scn === 'sellBank' ? 0 : m.deposit) : m.rounds[k - 1], lend = m.rounds[k], keep = k === 0 ? (scn === 'buyBank' || scn === 'sellBank' ? 0 : m.req) : Math.abs(dep) - Math.abs(lend);
      var inflow = k === 0 && (scn === 'buyBank' || scn === 'sellBank') ? X : Math.abs(dep);
      var hh = vH * inflow / big, hk = vH * Math.abs(keep) / big, hl = vH * Math.abs(lend) / big, y0 = vBot - hh;
      g.push('<g class="ml-bank" style="animation-delay:' + (k * 140) + 'ms">');
      g.push(bankIcon(x, top, bw, neg ? 'is-neg' : ''));
      g.push('<text class="ml-bk-name" x="' + f1(cx) + '" y="' + f1(labY) + '" text-anchor="middle">Bank ' + (k + 1) + '</text>');
      // the vault: kept at the bottom, lent on top
      g.push('<rect class="ml-vault" x="' + f1(x) + '" y="' + f1(y0) + '" width="' + f1(bw) + '" height="' + f1(Math.max(1, hh)) + '" rx="4"/>');
      if(hk > 0.5) g.push('<rect class="ml-keep" x="' + f1(x) + '" y="' + f1(vBot - hk) + '" width="' + f1(bw) + '" height="' + f1(hk) + '" rx="3"/>');
      g.push('<rect class="ml-lend' + (neg ? ' is-neg' : '') + '" x="' + f1(x) + '" y="' + f1(y0) + '" width="' + f1(bw) + '" height="' + f1(Math.max(1, hl)) + '" rx="3"/>');
      var top1 = k === 0 && scn === 'buyBank' ? '+' + fm(X) + ' reserves' : k === 0 && scn === 'sellBank' ? '−$' + n(X) + ' reserves' : (k === 0 && scn === 'cash' ? 'cash ' : '') + 'deposit ' + fm(dep);
      if(k < 2 && !(hide.ex && k > 0)) g.push('<text class="ml-bk-v" x="' + f1(cx) + '" y="' + f1(y0 - 5) + '" text-anchor="middle">' + top1 + '</text>');
      // pass 2: the split written on the first bank that keeps and lends; the next banks repeat it smaller
      if(k < 2 && hk > 13 && !narrow && !hide.ex) g.push('<text class="ml-bk-in" x="' + f1(cx) + '" y="' + f1(vBot - hk / 2 + 4) + '" text-anchor="middle">' + (bw >= 70 && !neg ? 'keeps ' : '') + fm(keep) + '</text>');
      if(k < 2 && hl > 13 && !narrow && !hide.ex) g.push('<text class="ml-bk-in is-l' + (neg ? ' is-neg' : '') + '" x="' + f1(cx) + '" y="' + f1(y0 + Math.min(hl / 2, 18) + 4) + '" text-anchor="middle">' + (bw >= 70 && !neg ? 'lends ' : '') + fm(lend) + '</text>');
      // the loan travels to the next bank as its deposit
      if(k < nb - 1){
        var nx = cx + slot - bw / 2, ly = y0 + Math.min(hl / 2, 18), ny = vBot - vH * Math.abs(m.rounds[k]) / big;
        g.push('<path class="ml-loan' + (neg ? ' is-neg' : '') + '" d="M' + f1(x + bw + 2) + ' ' + f1(ly) + 'C' + f1(x + bw + slot * 0.32) + ' ' + f1(ly) + ' ' + f1(nx - slot * 0.3) + ' ' + f1(ny + 12) + ' ' + f1(nx - 3) + ' ' + f1(ny + 12) + '" marker-end="url(#ml-bah)"/>');
      }
      g.push('</g>');
    }
    // more banks, then the running total of new money
    g.push('<text class="ml-bk-more" x="' + f1(w - 10) + '" y="' + f1(vBot - 8) + '" text-anchor="end">… more banks</text>');
    g.push('<text class="ml-bk-key" x="8" y="' + f1(vBot + 16) + '"><tspan class="ml-k-keep">■</tspan> ' + (narrow ? 'kept (' + n(rr * 100) + '%)' : 'kept as required reserves (' + n(rr * 100) + '%)') + '   <tspan class="ml-k-lend">■</tspan> ' + (neg ? 'lending cut' : narrow ? 'lent, then redeposited' : 'lent, spent, and deposited at the next bank') + '   ($ million)</text>');
    var tY = h - 30, tX = 8, tW = w - 16, shown = m.now + m.rounds.slice(0, nb).reduce(function(a, v){ return a + v; }, 0), sc = Math.abs(m.dm) || 1;
    if(hide.dm) g.push('<text class="ml-tot-h" x="' + tX + '" y="' + f1(tY - 6) + '">New money: up to ?</text>');
    else g.push('<text class="ml-tot-h" x="' + tX + '" y="' + f1(tY - 6) + '">' + (narrow ? 'New money so far: ' : 'New money from these ' + nb + ' banks: ') + sg + '$' + n(Math.round(Math.abs(shown))) + ' of up to ' + sg + '$' + n(Math.abs(m.dm)) + (scn === 'cash' && !narrow ? ' (the cash deposit itself is not new money)' : '') + '</text>');
    g.push('<rect class="ml-tot-o" x="' + tX + '" y="' + f1(tY) + '" width="' + f1(tW) + '" height="14" rx="7"/>');
    var off = 0;
    if(m.now){ var wn = tW * Math.abs(m.now) / sc; g.push('<rect class="ml-tot-now" x="' + f1(tX) + '" y="' + f1(tY) + '" width="' + f1(wn) + '" height="14" rx="7"/>'); off = wn; }
    m.rounds.slice(0, nb).forEach(function(v, i){ var ww = tW * Math.abs(v) / sc; g.push('<rect class="ml-tot-l' + (i % 2 ? ' is-alt' : '') + (neg ? ' is-neg' : '') + '" x="' + f1(tX + off) + '" y="' + f1(tY) + '" width="' + f1(ww) + '" height="14"/>'); off += ww; });
    var defs = '<defs><marker id="ml-bah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ml-bahead"/></marker></defs>';
    var aria = 'Money creation, bank by bank: ' + (scn === 'buyBank' ? 'the Fed buys bonds from Bank 1, adding ' + usd(X, 'million') + ' of reserves, all excess; ' : scn === 'sellBank' ? 'the Fed sells bonds to Bank 1, which loses ' + usd(X, 'million') + ' of reserves and must cut lending; ' : 'Bank 1 gets a deposit of ' + usd(m.deposit, 'million') + ', keeps ' + usd(m.req, 'million') + ' and lends ' + usd(m.ex, 'million') + '; ') +
      'each loan is spent and deposited at the next bank, which keeps ' + n(rr * 100) + '% and lends the rest. The money supply can change by up to ' + usd(m.dm, 'million') + '.';
    return '<svg class="ml-banks" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(aria) + '">' + defs + g.join('') + '</svg>';
  }

  /* ============================================================ explore (tools v2) */
  /* Three tabs (docs/tools-v2-apmacro-multiplier-lab-brief.md), one stage, all of it drawn in one svg in CSS px:
       Rounds       a street: the first person gets the new money (a stack of notes), keeps the MPS share in a jar at
                    their feet and spends the MPC share at the next shop, and so on down the street, each stack
                    smaller. The MPC knob is the split line on the first stack; the change (purchases, a tax cut,
                    both) and its size sit on the picture. The banner adds the drawn rounds and the rest, so the
                    numbers on screen add up to the printed total.
       Close a gap  the Capitol's lever sets the change in purchases or taxes; AD on the AD-AS graph moves by the
                    change times the multiplier; the gap meter closes exactly at gap / multiplier and overshoots past.
       Money        banks along a street (limited reserves): the deposit lands in bank 1, the required share stays
                    in its vault, the loan walks to the next bank; the reserve ratio knob is the line in the first
                    vault. */
  var MPCS = ML.MPCS, AMOUNTS = [10, 20, 40, 50, 100], RRS = ML.RRS;
  var CHANGES = [{ value: 'G', label: 'Purchases rise', short: 'Purchases ↑' }, { value: 'T', label: 'Taxes cut', short: 'Tax cut' }, { value: 'BB', label: 'Both rise', short: 'Both ↑' }];
  var SCNS = [{ value: 'cash', label: 'Cash deposit', short: 'Cash in' }, { value: 'buyBank', label: 'Fed buys from a bank', short: 'Fed buys' }, { value: 'buyPublic', label: 'Fed buys from the public', short: 'From public' }, { value: 'sellBank', label: 'Fed sells to a bank', short: 'Fed sells' }];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function m2(v){ return Math.round(v * 100) / 100; }
  function money(v, dp){ var a = Math.abs(v), s = dp === 0 ? Math.round(a).toLocaleString('en-US') : n(m2(a)); return (v < -1e-9 ? '−' : '') + '$' + s; }

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var ctxs = (data.contexts || []).map(function(c){ return c.id; });
    var items = [{ value: 'rounds', label: 'Spending rounds', short: 'Rounds' }];
    if(ctxs.indexOf('gap') > -1) items.push({ value: 'gap', label: 'Close a gap', short: 'Close a gap' });
    if(ctxs.indexOf('money') > -1) items.push({ value: 'money', label: 'Money creation', short: 'Money' });
    var st = { tab: 'rounds', mode: 'explore', mpc: 0.8, smpc: 0.8, change: 'G', amt: 20, t: 99,
      gap: { kind: 'rec', tool: 'G', mpc: 0.75, v: 0, sv: 0, size: 200 }, money: { scn: 'cash', rr: 0.2, srr: 0.2, X: 1000, t: 99 } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(items.some(function(i){ return i.value === q0; })) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'mlx';
    var tabs = K.tabs({ label: 'Multiplier lab', value: st.tab, big: true, items: items, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { rounds: 'Each round of spending is the last one times the MPC', gap: 'Close a gap: direction first, then divide by the multiplier', money: 'Banks lend excess reserves, and loans come back as deposits' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'mlx-scene';
    sceneBox.innerHTML = '<svg class="mlx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Multiplier lab picture" data-ls-text="keep"><g class="mlx-bg"></g><g class="mlx-fg"></g></svg><div class="mlx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.mlx-bg'), gFg = svg.querySelector('.mlx-fg'), fade = sceneBox.querySelector('.mlx-fade');
    var layer = K.layer(sceneBox);
    function segEl(label, list, cls){ var e = document.createElement('div'); e.className = 'mlx-seg ' + cls; e.setAttribute('role', 'group'); e.setAttribute('aria-label', label); e.setAttribute('data-ls-allchips', '');
      e.innerHTML = list.map(function(it){ return '<button type="button" data-v="' + esc(String(it.value)) + '" aria-pressed="false"><span class="mlx-l">' + esc(it.label) + '</span><span class="mlx-s">' + esc(it.short || it.label) + '</span></button>'; }).join(''); layer.el.appendChild(e); return e; }
    function press(e, v){ [].forEach.call(e.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
    var segChange = segEl('The change', CHANGES, 'is-change'), segAmt = segEl('Its size, in billions', AMOUNTS.map(function(a){ return { value: a, label: '$' + a + 'B' }; }), 'is-amt');
    var segKind = segEl('The gap', [{ value: 'rec', label: 'Recessionary gap', short: 'Recessionary' }, { value: 'inf', label: 'Inflationary gap', short: 'Inflationary' }], 'is-kind');
    var segTool = segEl('The tool', [{ value: 'G', label: 'Purchases' }, { value: 'T', label: 'Taxes' }], 'is-tool');
    var segMpc = segEl('The MPC', MPCS.map(function(m){ return { value: m, label: 'MPC ' + n(m) }; }), 'is-mpc');
    var segScn = segEl('What happens', SCNS, 'is-scn');
    press(segChange, st.change); press(segAmt, st.amt); press(segKind, st.gap.kind); press(segTool, st.gap.tool); press(segMpc, st.gap.mpc); press(segScn, st.money.scn);
    var lines = document.createElement('div'); lines.className = 'mlx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec mlx-ref';
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = '800 ' + fs + 'px ' + FAM; return MC.measureText(t).width; }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 560; return clamp(window.innerHeight - (sc.top + window.scrollY) - 96, 460, 700); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), ph = g.phone;
      g.f = ph ? 11.5 : 13;
      if(st.tab === 'rounds'){
        g.ctl = { y: 8, h: 44 };
        g.N = ph ? 4 : 8;
        g.banner = { y: ph ? 122 : 70 };
        g.street = { x0: 10, x1: W - 10, y0: ph ? 160 : 112, y1: H - 58 };
        if(st.change === 'BB') g.street.mid = (g.street.y0 + g.street.y1) / 2;
      } else if(st.tab === 'gap'){
        g.ctl = { y: 8, h: 44 };
        if(ph){ g.cap = { x0: 8, x1: W - 8, y0: 108, y1: 248 }; var gw = Math.min(W - 56, 340); g.graph = { x: (W - gw) / 2, y: 252, w: gw }; H = 252 + gw * 300 / 320 + 6; }
        else { var gw2 = Math.min(W * 0.5, (H - 70) * 320 / 300); g.graph = { x: W - gw2 - 14, y: 62, w: gw2 }; g.cap = { x0: 16, x1: g.graph.x - 26, y0: 70, y1: H - 14 }; H = Math.max(H, 62 + gw2 * 300 / 320 + 8); }
      } else {
        g.ctl = { y: 8, h: 44 };
        g.NB = ph ? 3 : 5;
        g.banner = { y: ph ? 112 : 70 };
        g.street = { x0: 10, x1: W - 10, y0: ph ? 150 : 112, y1: H - 58 };
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- the knobs */
    // MPC: the split line on the first stack of notes (stops at the course's four MPCs)
    var kMpc = K.drag(layer, { key: 'apmacro-mlx-mpc', label: 'MPC: drag the split on the first stack of notes (0.5, 0.75, 0.8 or 0.9)', min: 50, max: 90, step: 5, value: 80, track: [0, 0, 0, 1],
      valuetext: function(v){ var m = snapMpc(v / 100); return 'MPC ' + n(m) + ': each round is ' + n(m) + ' of the one before; the multiplier is ' + n(1 / (1 - m)); },
      tag: function(v){ return 'MPC ' + n(snapMpc(v / 100)); }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('mpc'); var m = snapMpc(v / 100); if(Math.round(m * 100) !== v) kMpc.value(Math.round(m * 100)); if(m !== st.mpc){ st.mpc = m; st.t = 99; player.stop(); ease(); } } });
    function snapMpc(m){ var best = MPCS[0]; MPCS.forEach(function(x){ if(Math.abs(x - m) < Math.abs(best - m)) best = x; }); return best; }
    // the Capitol's lever: the change in purchases or taxes, in billions
    var kLev = K.drag(layer, { key: 'apmacro-mlx-lever', label: 'The policy lever: drag to set the change in purchases or taxes', min: 0, max: 200, step: 0.5, value: 0, track: [0, 1, 0, 0],
      valuetext: function(v){ return leverWords(v); }, tag: function(v){ return v ? money(v) + 'B' : 'No change'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('lever'); var nd = Math.abs(gapNow().need); if(Math.abs(v - nd) < Math.max(1.5, nd * 0.03)) v = m2(nd); st.gap.v = v; if(kLev.input && +kLev.input.value !== v) kLev.value(v); ease(); } });
    // the reserve ratio: the line in the first bank's vault
    var kRr = K.drag(layer, { key: 'apmacro-mlx-rr', label: 'Required reserve ratio: drag the line in the first vault (10%, 20% or 25%)', min: 10, max: 25, step: 5, value: 20, track: [0, 0, 0, 1],
      valuetext: function(v){ var r = snapRr(v / 100); return 'Required reserve ratio ' + n(r * 100) + '%: the money multiplier is ' + n(1 / r); },
      tag: function(v){ return 'Keep ' + n(snapRr(v / 100) * 100) + '%'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('rr'); var r = snapRr(v / 100); if(Math.round(r * 100) !== v) kRr.value(Math.round(r * 100)); if(r !== st.money.rr){ st.money.rr = r; st.money.t = 99; player.stop(); ease(); } } });
    function snapRr(r){ var best = RRS[0]; RRS.forEach(function(x){ if(Math.abs(x - r) < Math.abs(best - r)) best = x; }); return best; }
    // t = 99: every round drawn (the resting state); a watch runs t from 0 to the end
    var player = K.player({ min: 0, max: 9, speed: 1.6, get: function(){ var t = st.tab === 'money' ? st.money.t : st.t; return t >= 99 ? 0 : Math.min(t, 9); },
      set: function(v){ if(st.tab === 'money') st.money.t = v; else st.t = v; paint(); }, onEnd: function(){ if(st.tab === 'money') st.money.t = 99; else st.t = 99; paint(); },
      before: function(){ hideCue(true); tourDid('play'); if(st.tab === 'money') st.money.t = 0; else st.t = 0; return true; }, labels: { play: 'Watch the rounds', again: 'Watch again' } });
    player.el.classList.add('is-sm', 'mlx-play'); layer.el.appendChild(player.el);
    // the cue sits in the sky above the first stack's amount, clear of every number and label
    var cueR = K.cue(layer, { key: 'apmacro-mlx', text: 'Drag the split: the MPC', side: 'right', at: function(){ return Gm && Gm.n1 ? [Gm.n1.x - 14, Gm.n1.top - 44] : [0, 0]; } });
    // wide: right of the lever's knob; a phone: under the numbers in the right column (the knob's tag is on its left)
    // A right-hand cue on a phone starts where its whole bubble fits inside the stage (review S12: "Pull t…" and
    // "Drag the vau…" ran off the right edge); its arrow still lands on the lever or the vault line.
    function cueFit(x, text){ return Gm ? Math.min(x, Gm.W - (tw(text, Gm.phone ? 14.5 : 16) + 52) - 34) : x; }
    var cueG = K.cue(layer, { key: 'apmacro-mlx-gap', text: 'Pull the lever', side: 'right', at: function(){ if(!Gm || !Gm.lev) return [0, 0]; return [Gm.lev.x + 28, Gm.lev.y1 - (Gm.lev.y1 - Gm.lev.y0) * st.gap.v / Gm.lev.max]; } });
    // the phone's: left of the lever, over the Capitol (a picture, no words), clear of the lever's own tag
    var cueGp = K.cue(layer, { key: 'apmacro-mlx-gap', text: 'Pull the lever', side: 'left', at: function(){ if(!Gm || !Gm.lev) return [0, 0]; return [Math.max(Gm.lev.x - 18, (Gm.cap ? Gm.cap.x0 : 0) + tw('Pull the lever', 14.5) + 86), Gm.lev.y1 - (Gm.lev.y1 - Gm.lev.y0) * st.gap.v / Gm.lev.max]; } });
    var cueM = K.cue(layer, { key: 'apmacro-mlx-money', text: 'Drag the vault line', side: 'right', at: function(){ return Gm && Gm.v1 ? [Gm.v1.x + Gm.v1.w + 10, Gm.v1.line] : [0, 0]; } });
    // the phone's Money cue: shorter words, its arrow on the vault's right edge at the line (one key with the wide one)
    var cueMp = K.cue(layer, { key: 'apmacro-mlx-money', text: 'Drag the line', side: 'right', at: function(){ return Gm && Gm.v1 ? [cueFit(Gm.v1.x + Gm.v1.w + 10, 'Drag the line'), Gm.v1.line] : [0, 0]; } });
    function cueNow(){ return st.tab === 'gap' ? (Gm && Gm.phone ? cueGp : cueG) : st.tab === 'money' ? (Gm && Gm.phone ? cueMp : cueM) : cueR; }
    function hideCue(u){ [cueR, cueG, cueGp, cueM, cueMp].forEach(function(c){ if(c.active()) c.hide(u); }); }

    segChange.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('change'); st.change = b.getAttribute('data-v'); press(segChange, st.change); st.t = 99; player.stop(); xfade(); layoutNow(true); });
    segAmt.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.amt = +b.getAttribute('data-v'); press(segAmt, st.amt); st.t = 99; player.stop(); xfade(); paint(); });
    segKind.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.gap.kind = b.getAttribute('data-v'); press(segKind, st.gap.kind); resetLever(); });
    segTool.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('tool'); st.gap.tool = b.getAttribute('data-v'); press(segTool, st.gap.tool); resetLever(); });
    segMpc.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.gap.mpc = +b.getAttribute('data-v'); press(segMpc, st.gap.mpc); resetLever(); });
    segScn.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('scn'); st.money.scn = b.getAttribute('data-v'); press(segScn, st.money.scn); st.money.t = 99; player.stop(); xfade(); paint(); });
    function resetLever(){ st.gap.v = 0; kLev.value(0); ease(); xfade(); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; player.stop(); var had = [cueR, cueG, cueGp, cueM, cueMp].some(function(c){ return c.active(); }); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cueNow().show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced()){ st.smpc = st.mpc; st.gap.sv = st.gap.v; st.money.srr = st.money.rr; xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts, moving = false;
        function go(o, k, tol, rate){ var d = o[k] - o['s' + k]; if(Math.abs(d) < tol){ o['s' + k] = o[k]; return; } moving = true; o['s' + k] += d * Math.min(1, rate * dt); }
        go(st, 'mpc', 0.002, 10); go(st.gap, 'v', 0.05, 12); go(st.money, 'rr', 0.001, 10);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    var moving = false;

    /* ---------------------------------------------------- Rounds */
    // the rounds of one change: kind G (purchases), T (a tax cut: round 0 is income, not spending)
    function rounds(kind, mpc, amt, N){
      var out = [], inc = kind === 'T' ? amt : amt;
      for(var i = 0; i < N; i++){ out.push({ inc: inc, spend: inc * mpc, save: inc * (1 - mpc) }); inc = inc * mpc; }
      return out;
    }
    function street(S, faint){
      var o = '', W = S.x1 - S.x0, gy = S.y1 - 26;
      o += '<rect class="mlx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(W) + '" height="' + f1(gy - S.y0) + '" rx="12"/>';
      o += '<rect class="mlx-walk" x="' + f1(S.x0) + '" y="' + f1(gy) + '" width="' + f1(W) + '" height="' + f1(S.y1 - gy) + '"/>';
      return o;
    }
    function shopFront(x, y1, w, h, k){ var c = ['is-a', 'is-b', 'is-c', 'is-d'][k % 4]; return '<g class="mlx-shop ' + c + '"><rect x="' + f1(x) + '" y="' + f1(y1 - h) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="3"/><path class="mlx-awn" d="M' + f1(x - 2) + ' ' + f1(y1 - h * 0.72) + 'h' + f1(w + 4) + 'l-3 ' + f1(h * 0.12) + 'h' + f1(-(w - 2)) + 'z"/><rect class="mlx-swin" x="' + f1(x + w * 0.15) + '" y="' + f1(y1 - h * 0.52) + '" width="' + f1(w * 0.7) + '" height="' + f1(h * 0.3) + '"/></g>'; }
    function person(x, y, k, cls){ return '<g class="mlx-person ' + (cls || '') + '"><circle cx="' + f1(x) + '" cy="' + f1(y - 21 * k) + '" r="' + f1(5 * k) + '"/><path d="M' + f1(x - 6 * k) + ' ' + f1(y) + 'v' + f1(-9 * k) + 'a' + f1(6 * k) + ' ' + f1(6 * k) + ' 0 0 1 ' + f1(12 * k) + ' 0v' + f1(9 * k) + 'z"/></g>'; }
    // a jar of saving; neg: saving lost to a tax rise (drawn in the lost colour)
    function jar(x, y1, w, h, frac, neg){ var fh = h * clamp(frac, 0, 1); return '<g class="mlx-jar' + (neg ? ' is-neg' : '') + '"><rect class="mlx-jar-in" x="' + f1(x + 2) + '" y="' + f1(y1 - fh) + '" width="' + f1(w - 4) + '" height="' + f1(Math.max(0, fh - 1)) + '" rx="3"/><rect class="mlx-jar-g" x="' + f1(x) + '" y="' + f1(y1 - h) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="5"/><rect class="mlx-jar-lid" x="' + f1(x - 2) + '" y="' + f1(y1 - h - 4) + '" width="' + f1(w + 4) + '" height="5" rx="2"/></g>'; }
    /* One row of rounds in band [y0, y1]: sign +1 new spending, -1 spending lost (a tax rise). Returns svg and the
       numbers drawn. kind 'T' draws round 0 as a stack of income that is not spending. */
    function roundRow(B, kind, mpc, amt, sign, settled, showT, rowCls){
      // the street starts after room for the MPC knob and its tag on the left
      var g = Gm, N = g.N, L = g.phone ? 100 : 104, W = B.x1 - B.x0 - L, slot = W / (N + 1.05), o = '', drawn = 0, BX = B.x0 + L;
      var gy = B.y1 - 26, k = clamp((B.y1 - B.y0) / 230, 0.7, 1.25), noteW = Math.min(44, slot * 0.46), maxH = (gy - B.y0) - 86 * k - 36;
      maxH = Math.max(40, maxH);
      var R = rounds(kind, mpc, amt, N + 1), firstSpend = kind === 'T' ? 1 : 0;
      for(var i = 0; i < N; i++){
        var cx = BX + slot * (i + 0.55), r = R[i], hInc = maxH * r.inc / amt, hSp = hInc * mpc, x = cx - noteW / 2, yb = gy - 52 * k;
        var shown = showT >= i;
        o += shopFront(cx - slot * 0.42, gy, slot * 0.84, Math.min(78 * k, (gy - B.y0) * 0.35), i);
        o += person(cx - noteW * 0.2, gy, k, i === 0 ? 'is-first' : '');
        if(!shown){ continue; }
        var isIncome = kind === 'T' && i === 0;
        // the stack: the spent share at the bottom (it walks on), the saved share on top (it drops into the jar)
        o += '<g class="mlx-stack' + (sign < 0 ? ' is-neg' : '') + (isIncome ? ' is-income' : '') + '">' +
          '<rect class="mlx-sp" x="' + f1(x) + '" y="' + f1(yb - hSp) + '" width="' + f1(noteW) + '" height="' + f1(Math.max(1, hSp)) + '" rx="3"/>' +
          '<rect class="mlx-sv" x="' + f1(x) + '" y="' + f1(yb - hInc) + '" width="' + f1(noteW) + '" height="' + f1(Math.max(1, hInc - hSp)) + '" rx="3"/></g>';
        o += jar(cx + noteW * 0.32, gy - 2, noteW * 0.62, 26 * k, (r.save / (amt * (1 - mpc))), sign < 0);
        if(i < N - 1 && showT >= i + 1){ var nx = cx + slot - noteW / 2; o += '<path class="mlx-pass' + (sign < 0 ? ' is-neg' : '') + '" d="M' + f1(x + noteW + 3) + ' ' + f1(yb - hSp / 2) + 'Q' + f1((x + noteW + nx) / 2) + ' ' + f1(yb - hSp / 2 - 18) + ' ' + f1(nx - 6) + ' ' + f1(yb - R[i + 1].inc * maxH / amt * mpc / 2) + '" marker-end="url(#mlx-ah)"/>'; }
        if(settled){
          var lab = (isIncome ? 'income ' : '') + money(sign * (isIncome ? r.inc : r.inc));
          var fs = g.f;
          if(tw(lab, fs) > slot - 4){ lab = money(sign * r.inc); }
          o += tx(cx, yb - hInc - 7, lab, 'mlx-amt' + (sign < 0 ? ' is-neg' : '') + (isIncome ? ' is-income' : ''), 'middle', fs);
          // "Round" is written on the first two; the rest carry the number alone (an axis, not a label each)
          var rn = i + 1 - firstSpend;
          // a narrow street writes "Round" once at its left and the number under each stack
          var narrow = slot < 64;
          o += tx(cx, gy + 17, isIncome ? (narrow ? 'Tax' : sign < 0 ? 'Tax rise' : 'Tax cut') : (narrow ? String(rn) : 'Round ' + rn), 'mlx-rn', 'middle', fs - 0.5);
          if(narrow && i === 0) o += tx(B.x0 + 6, gy + 17, 'Round', 'mlx-rn', 'start', fs - 0.5);
        }
        if(!isIncome) drawn += r.inc;
      }
      // the rest of the rounds, faint, at the end of the street
      var cxr = BX + slot * (N + 0.45), restSp = 0;
      for(var j = N; j < 60; j++) restSp += (kind === 'T' ? amt * Math.pow(mpc, j) : amt * Math.pow(mpc, j));
      if(showT >= N){
        o += '<g class="mlx-rest"><rect class="mlx-sp is-rest" x="' + f1(cxr - noteW * 0.4) + '" y="' + f1(gy - 52 * k - Math.max(3, maxH * R[N].inc / amt)) + '" width="' + f1(noteW * 0.8) + '" height="' + f1(Math.max(3, maxH * R[N].inc / amt)) + '" rx="3"/></g>';
        if(settled) o += tx(cxr, gy + 17, 'and on', 'mlx-rn', 'middle', g.f - 0.5);
      }
      return { svg: o, drawn: drawn, slot: slot, noteW: noteW, maxH: maxH, gy: gy, k: k, x1: BX + slot * 0.55 - noteW / 2, yb: gy - 52 * k };
    }
    function paintRounds(){
      var g = Gm, mpc = st.smpc, settled = mpc === st.mpc && !raf || mpc === st.mpc, amt = st.amt, kind = st.change, showT = st.t;
      settled = mpc === st.mpc;
      var S = g.street, bg = street(S), fg = '<defs><marker id="mlx-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="mlx-ahead"/></marker></defs>';
      var k = 1 / (1 - st.mpc), kt = st.mpc / (1 - st.mpc), total, drawnSum = 0, line;
      if(kind === 'BB'){
        var top = { x0: S.x0, x1: S.x1, y0: S.y0, y1: S.mid }, bot = { x0: S.x0, x1: S.x1, y0: S.mid, y1: S.y1 };
        var a = roundRow(top, 'G', mpc, amt, 1, settled, showT), b = roundRow(bot, 'T', mpc, amt, -1, settled, showT);
        fg += a.svg + b.svg;
        g.n1 = { x: a.x1, w: a.noteW, split: a.yb - a.maxH * mpc, top: a.yb - a.maxH, bot: a.yb };
        total = amt;
        line = { gT: amt * k, tT: -amt * kt };
      } else {
        var rr = roundRow(S, kind, mpc, amt, 1, settled, showT);
        fg += rr.svg;
        var si = kind === 'T' ? 1 : 0, x1 = rr.x1 + rr.slot * si;
        g.n1 = { x: rr.x1, w: rr.noteW, split: rr.yb - rr.maxH * mpc, top: rr.yb - rr.maxH, bot: rr.yb };
        total = kind === 'G' ? amt * k : amt * kt; drawnSum = rr.drawn;
      }
      // the banner: the drawn rounds plus the rest equal the printed total
      var fsb = g.phone ? 12 : 14.5, by = g.banner.y, bx0 = S.x0 + 4, bx1 = S.x1 - 4, txt;
      if(!settled) txt = 'Each round: ' + (kind === 'T' ? 'MPC × the income before' : 'MPC × the round before');
      else if(kind === 'BB') txt = g.phone ? '+' + money(line.gT) + 'B − ' + money(-line.tT) + 'B = +' + money(total) + 'B' : 'Purchases add ' + money(line.gT) + 'B, the tax rise takes ' + money(-line.tT) + 'B: real GDP +' + money(total) + 'B (multiplier 1)';
      else if(showT < g.N) txt = 'New spending so far: ' + money(m2(roundsSum(kind, st.mpc, amt, Math.floor(showT) + 1))) + 'B';
      else { var dS = m2(roundsSum(kind, st.mpc, amt, g.N)), rest = m2(m2(total) - dS);
        txt = (g.phone ? 'Shown ' : 'Rounds shown ') + money(dS) + ' + later ' + money(rest) + ' = ' + money(total) + 'B'; }
      fg += pill((bx0 + bx1) / 2, by, txt, fsb, 'mlx-banner', bx0, bx1);
      if(settled && kind !== 'BB'){
        var mtxt = kind === 'G' ? 'Spending multiplier 1 ÷ MPS = 1 ÷ ' + n(m2(1 - st.mpc)) + ' = ' + n(m2(k)) : 'Tax multiplier −MPC ÷ MPS = −' + n(st.mpc) + ' ÷ ' + n(m2(1 - st.mpc)) + ' = −' + n(m2(kt));
        fg += tx((bx0 + bx1) / 2, by + fsb + 14, mtxt, 'mlx-sub', 'middle', g.f);
      }
      gBg.innerHTML = bg; gFg.innerHTML = fg;
      // the knob: on the first stack of new spending, at its split line
      var n1 = g.n1, x = n1.x - 12;
      kMpc.place([x, n1.bot - (n1.bot - n1.top) * 0.5, x, n1.bot - (n1.bot - n1.top) * 0.9]); kMpc.value(Math.round(st.mpc * 100));
      // the controls
      segChange.style.left = '10px'; segChange.style.top = g.ctl.y + 'px';
      if(g.phone){ segAmt.style.left = '10px'; segAmt.style.top = (g.ctl.y + 50) + 'px'; segAmt.style.right = ''; }
      else { segAmt.style.left = ''; segAmt.style.right = '10px'; segAmt.style.top = g.ctl.y + 'px'; }
      // Play sits over the short stacks at the street's far end, clear of the first stack's cue
      player.el.style.left = ''; player.el.style.right = '14px'; player.el.style.top = (S.y1 + 8) + 'px';
      // the cause line from what is drawn
      if(!settled) cause.set([{ t: 'MPC ' + n(m2(mpc)), role: 'mpc' }, { t: 'changing…', role: 'muted' }]);
      else if(kind === 'BB') cause.set([{ t: 'Purchases +' + money(amt) + 'B', role: 'g' }, { t: '× ' + n(m2(k)) + ' = +' + money(line.gT) + 'B', role: 'g' }, { t: 'taxes +' + money(amt) + 'B × ' + n(m2(kt)) + ' = −' + money(-line.tT) + 'B', role: 't' }, { t: 'net +' + money(amt) + 'B', role: 'out' }]);
      else cause.set([{ t: 'MPC ' + n(st.mpc), role: 'mpc' }, { t: (kind === 'G' ? 'multiplier ' + n(m2(k)) : 'tax multiplier −' + n(m2(kt))), role: 'mpc' }, { t: (kind === 'G' ? 'purchases +' : 'tax cut ') + money(amt) + 'B', role: kind === 'G' ? 'g' : 't' }, { t: 'real GDP +' + money(total) + 'B', role: 'out' }]);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Spending rounds: ' + cause.text());
    }
    function roundsSum(kind, mpc, amt, upTo){ var s = 0, inc = kind === 'T' ? amt * mpc : amt; for(var i = 0; i < upTo - (kind === 'T' ? 1 : 0); i++){ s += inc; inc *= mpc; } return s; }
    function pill(x, y, t, fs, cls, lo, hi){ var w = tw(t, fs) + 18, h = fs + 12, x0 = clamp(x - w / 2, lo, hi - w); return '<g class="mlx-pill ' + (cls || '') + '"><rect x="' + f1(x0) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }

    /* ---------------------------------------------------- Close a gap */
    function gapNow(){ var G0 = st.gap; return ML.gap(G0.kind === 'rec' ? 'recessionary' : 'inflationary', G0.size, G0.mpc, G0.tool, 0); }
    function leverWords(v){ var G0 = st.gap, up = G0.kind === 'rec'; if(!v) return 'No change yet'; return G0.tool === 'G' ? (up ? 'Purchases up ' : 'Purchases down ') + money(v) + ' billion' : (up ? 'Taxes cut by ' : 'Taxes raised by ') + money(v) + ' billion'; }
    function paintGap(){
      var g = Gm, G0 = st.gap, gp = gapNow(), mult = Math.abs(gp.mult), up = G0.kind === 'rec', v = G0.sv, settled = G0.sv === G0.v;
      var dY = v * mult, steps = dY / G0.size;   // the AD shift in exam steps: one step moves the crossing by the gap
      var start = { AD: up ? -1 : 1 }, sh = { AD: (up ? 1 : -1) * steps }, spec = { kind: 'adas', start: start };
      var e = G.eq(spec, sh), left = G0.size - dY, closed = settled && Math.abs(left) < 0.01;
      var st2 = { shifts: sh, marks0: {} }; if(settled && v > 0) st2.eq = e;
      var fg = T.econ.graph(spec, st2, g.graph, { label: 'AD-AS graph with the gap', cls: 'mlx-g' + (settled ? '' : ' mlx-mv') });
      var m = T.econ.map(g.graph), yf = 5, over = '';
      if(!(settled && v > 0)) over += '<circle class="mlx-now" cx="' + f1(m.X(e[0])) + '" cy="' + f1(m.Y(e[1])) + '" r="' + f1(5.5 * m.s) + '"/>';
      // the gap still open (or the overshoot), shaded between the drawn crossing and LRAS
      if(Math.abs(e[0] - yf) > 0.004){ var a = Math.min(e[0], yf), b = Math.max(e[0], yf), rec2 = e[0] < yf; over += '<rect class="mlx-gap is-' + (rec2 ? 'rec' : 'inf') + '" x="' + f1(m.X(a)) + '" y="' + f1(m.Y(10)) + '" width="' + f1(m.X(b) - m.X(a)) + '" height="' + f1(m.Y(0) - m.Y(10)) + '"/>'; }
      over += '<text class="mac-gr-mark mlx-yf" x="' + f1(m.X(5)) + '" y="' + f1(m.Y(0) + 38 * m.s) + '" text-anchor="middle" style="font-size:' + f1(Math.max(11.5, 12 * m.s)) + 'px">Y<tspan dy="3" style="font-size:' + f1(Math.max(11, 10 * m.s)) + 'px">F</tspan></text>';
      // the Capitol and its lever, and the gap meter, in the left panel
      var C = g.cap, bg = '<rect class="mlx-sky" x="' + f1(C.x0) + '" y="' + f1(C.y0) + '" width="' + f1(C.x1 - C.x0) + '" height="' + f1(C.y1 - C.y0) + '" rx="12"/>';
      var cw = g.phone ? 104 : Math.min((C.x1 - C.x0) * 0.52, 300), cx = C.x0 + (g.phone ? 8 : 24), cy1 = C.y1 - (g.phone ? 10 : 24), chh = g.phone ? 92 : Math.min((C.y1 - C.y0) * 0.5, 250);
      bg += capitol(cx, cy1, cw, chh);
      var lx = cx + cw + (g.phone ? 62 : 84), ly0 = g.phone ? C.y0 + 16 : cy1 - chh * 1.15, ly1 = cy1 - 8; g.lev = { x: lx, y0: ly0, y1: ly1, max: 200 };
      var need = Math.abs(gp.need), ny = ly1 - (ly1 - ly0) * need / 200;
      bg += '<path class="mlx-needtick" d="M' + f1(lx - 12) + ' ' + f1(ny) + 'h24"/>';
      kLev.place([lx, ly1, lx, ly0], g.phone ? 'right' : 'left'); if(Math.abs(+kLev.input.value - G0.v) > 0.01) kLev.value(G0.v);
      // the meter: how much gap is left (or how far past full employment)
      var mx0 = g.phone ? lx + 34 : C.x0 + 20, mx1 = C.x1 - (g.phone ? 8 : 16), my = g.phone ? C.y0 + 30 : C.y0 + 96, fsm = g.f;
      var fr = clamp(dY / G0.size, 0, 1.6), mw = mx1 - mx0, wGoal = mw / 1.6;
      bg += '<rect class="mlx-meter" x="' + f1(mx0) + '" y="' + f1(my) + '" width="' + f1(mw) + '" height="14" rx="7"/><rect class="mlx-meter-f' + (fr > 1.0001 ? ' is-over' : '') + '" x="' + f1(mx0) + '" y="' + f1(my) + '" width="' + f1(wGoal * fr) + '" height="14" rx="7"/><path class="mlx-goal" d="M' + f1(mx0 + wGoal) + ' ' + f1(my - 6) + 'v26"/>';
      var meterTxt = !v ? 'Gap: ' + money(G0.size) + 'B' : closed ? 'Gap closed' : left > 0 ? 'Gap left: ' + money(left) + 'B' : (g.phone ? 'Past by ' : 'Past full employment by ') + money(-left) + 'B';
      bg += tx(mx0, my - 8, meterTxt, 'mlx-mt' + (closed ? ' is-ok' : left < 0 ? ' is-over' : ''), 'start', fsm);
      bg += tx(clamp(mx0 + wGoal, mx0 + tw('full employment', fsm) / 2, mx1 - tw('full employment', fsm) / 2), my + 31, 'full employment', 'mlx-tick', 'middle', fsm);
      // the numbers on the Capitol's steps: the multiplier and the change needed
      var lines2 = g.phone ? [(G0.tool === 'G' ? 'Multiplier ' : 'Tax multiplier −') + n(m2(mult)), 'Need ' + money(G0.size) + ' ÷ ' + n(m2(mult)) + ' = ' + money(need) + 'B'] : [(G0.tool === 'G' ? 'Spending' : 'Tax') + ' multiplier ' + (G0.tool === 'T' ? '−' : '') + n(m2(mult)), 'Needed: ' + money(G0.size) + ' ÷ ' + n(m2(mult)) + ' = ' + money(need) + 'B'];
      lines2.forEach(function(t, i){ var yy = g.phone ? my + 52 + i * (fsm + 10) : cy1 - chh - 46 - (1 - i) * (fsm + 12); bg += tx(g.phone ? mx0 : cx, yy, t, i ? 'mlx-need' : 'mlx-mult', 'start', fsm); });
      gBg.innerHTML = bg; gFg.innerHTML = fg + over;
      // controls
      segKind.style.left = '10px'; segKind.style.top = g.ctl.y + 'px'; segKind.style.right = '';
      segTool.style.left = ''; segTool.style.right = '10px'; segTool.style.top = g.ctl.y + 'px';
      segMpc.style.left = (g.phone ? 10 : C.x0 + 12) + 'px'; segMpc.style.right = ''; segMpc.style.top = (g.phone ? g.ctl.y + 50 : C.y0 + 12) + 'px';
      // cause line (from what is drawn)
      if(!settled) cause.set([{ t: leverWords(v), role: G0.tool === 'G' ? 'g' : 't' }, { t: 'moving…', role: 'muted' }]);
      else if(!v) cause.set([{ t: (up ? 'Recessionary' : 'Inflationary') + ' gap ' + money(G0.size) + 'B', role: 'gap' }, { t: up ? 'needs more AD' : 'needs less AD', role: 'muted' }, { t: 'pull the lever', role: 'muted' }]);
      else cause.set([{ t: leverWords(v), role: G0.tool === 'G' ? 'g' : 't' }, { t: '× ' + (G0.tool === 'T' ? '' : '') + n(m2(mult)) + ' = AD ' + (up ? 'right' : 'left') + ' ' + money(dY) + 'B', role: 'ad' }, { t: closed ? 'gap closed' : left > 0 ? 'gap left ' + money(left) + 'B' : 'overshoot ' + money(-left) + 'B', role: closed ? 'out' : 'gap' }]);
      if(closed) cause.take('Divide the gap by the multiplier: ' + money(G0.size) + 'B ÷ ' + n(m2(mult)) + ' = ' + money(need) + 'B closes it exactly. Multiplying would overshoot.');
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Close a gap: ' + cause.text());
    }
    function capitol(x, y1, w, h){
      var o = '<g class="mlx-cap">', bw = w, bh = h * 0.46, by = y1 - bh;
      o += '<rect class="mlx-cap-b" x="' + f1(x) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(bh) + '"/>';
      for(var i = 0; i < 6; i++) o += '<rect class="mlx-cap-col" x="' + f1(x + bw * (0.07 + i * 0.155)) + '" y="' + f1(by + bh * 0.16) + '" width="' + f1(bw * 0.06) + '" height="' + f1(bh * 0.74) + '"/>';
      o += '<path class="mlx-cap-r" d="M' + f1(x - 4) + ' ' + f1(by) + 'L' + f1(x + bw / 2) + ' ' + f1(by - h * 0.14) + 'L' + f1(x + bw + 4) + ' ' + f1(by) + 'Z"/>';
      o += '<rect class="mlx-cap-b" x="' + f1(x + bw * 0.34) + '" y="' + f1(by - h * 0.3) + '" width="' + f1(bw * 0.32) + '" height="' + f1(h * 0.18) + '"/><path class="mlx-cap-d" d="M' + f1(x + bw * 0.3) + ' ' + f1(by - h * 0.3) + 'A' + f1(bw * 0.2) + ' ' + f1(h * 0.24) + ' 0 0 1 ' + f1(x + bw * 0.7) + ' ' + f1(by - h * 0.3) + 'Z"/>';
      return o + '</g>';
    }

    /* ---------------------------------------------------- Money */
    function paintMoney(){
      var g = Gm, M0 = st.money, rr = M0.srr, settled = rr === M0.rr, m = ML.money(M0.scn, M0.rr, M0.X, 12), mm = ML.money(M0.scn, rr, M0.X, 12), showT = M0.t;
      var S = g.street, bg = street(S), fg = '<defs><marker id="mlx-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="mlx-ahead"/></marker></defs>';
      var NB = g.NB, L = g.phone ? 100 : 104, W = S.x1 - S.x0 - L, slot = W / (NB + 1.05), gy = S.y1 - 26, k = clamp((S.y1 - S.y0) / 300, 0.7, 1.2), vw = Math.min(56, slot * 0.42);
      var big = Math.abs(M0.scn === 'buyBank' || M0.scn === 'sellBank' ? M0.X : mm.deposit) || 1, vMax = Math.max(60, (gy - S.y0) - 190 * k), neg = mm.ex < 0;
      var bankH = 70 * k, vBot = gy - bankH - 18, SB = ML.street(M0.scn, M0.rr, M0.X, NB);
      for(var i = 0; i < NB; i++){
        var cx = S.x0 + L + slot * (i + 0.55), x = cx - vw / 2;
        bg += bankBld(cx - slot * 0.38, gy, slot * 0.76, bankH, i);
        if(showT < i) continue;
        var dep = i === 0 ? (M0.scn === 'buyBank' || M0.scn === 'sellBank' ? M0.X : mm.deposit) : mm.rounds[i - 1];
        var lend = mm.rounds[i], keep = Math.abs(dep) - Math.abs(lend), hIn = vMax * Math.abs(dep) / big, hK = vMax * keep / big;
        fg += '<g class="mlx-vault' + (neg ? ' is-neg' : '') + '"><rect class="mlx-vin" x="' + f1(x) + '" y="' + f1(vBot - hIn) + '" width="' + f1(vw) + '" height="' + f1(Math.max(1, hIn)) + '" rx="4"/>' +
          (hK > 0.5 ? '<rect class="mlx-keep" x="' + f1(x) + '" y="' + f1(vBot - hK) + '" width="' + f1(vw) + '" height="' + f1(hK) + '" rx="3"/>' : '') + '</g>';
        // the ratio's knob rides the first vault that keeps a required share (bank 2 when the Fed trades with bank 1)
        if(i === ((M0.scn === 'buyBank' || M0.scn === 'sellBank') ? 1 : 0)) g.v1 = { x: x, w: vw, line: vBot - hK, top: vBot - hIn, bot: vBot, hIn: hIn };
        if(i < NB - 1 && showT >= i + 1){ var nx = cx + slot - vw / 2, ny = vBot - vMax * Math.abs(mm.rounds[i]) / big; fg += '<path class="mlx-pass' + (neg ? ' is-neg' : '') + '" d="M' + f1(x + vw + 3) + ' ' + f1(vBot - hIn + 8) + 'Q' + f1((x + vw + nx) / 2) + ' ' + f1(vBot - hIn - 16) + ' ' + f1(nx - 6) + ' ' + f1(ny + 6) + '" marker-end="url(#mlx-ah)"/>'; }
        if(settled){
          var amtW = money(SB.banks[i].value, 0) + 'M';
          var top = i === 0 && (M0.scn === 'buyBank' || M0.scn === 'sellBank') ? (M0.scn === 'buyBank' ? '+' : '−') + money(M0.X, 0) + 'M reserves' : (i === 0 && M0.scn === 'cash' ? 'Cash ' : neg ? 'Deposits ' : 'Deposit ') + amtW;
          // a narrow street drops the word to fit; bank 1 then writes its word as a small line above the amount, so a phone
          // still says what bank 1 holds (cash and reserves are not new money: recheck N1)
          var short = tw(top, g.f) > slot - 4, b1w = i === 0 ? (SB.banks[0].kind === 'reserves' ? 'reserves' : SB.banks[0].kind === 'cash' ? 'cash' : 'deposit') : '';
          if(short) top = i === 0 && (M0.scn === 'buyBank' || M0.scn === 'sellBank') ? (M0.scn === 'buyBank' ? '+' : '−') + money(M0.X, 0) + 'M' : amtW;
          if(short && b1w) fg += tx(cx, vBot - hIn - 17 - g.f, b1w + (SB.banks[0].isNew ? '' : ' *'), 'mlx-b1w' + (SB.banks[0].isNew ? '' : ' is-old'), 'middle', Math.max(11, g.f - 1));
          fg += tx(cx, vBot - hIn - 8, top, 'mlx-amt' + (neg ? ' is-neg' : '') + (i === 0 && !SB.banks[0].isNew ? ' is-b1old' : ''), 'middle', g.f);
          fg += tx(cx, gy + 17, 'Bank ' + (i + 1), 'mlx-rn', 'middle', g.f - 0.5);
        }
      }
      if(showT >= NB && settled) fg += tx(S.x0 + L + slot * (NB + 0.4), gy + 17, slot < 96 ? 'more' : '… more banks', 'mlx-rn', 'middle', g.f - 0.5);
      // banner: new money from the drawn banks plus the rest equals the most it can change
      var fsb = g.phone ? 12 : 14.5, by = g.banner.y, bx0 = S.x0 + 4, bx1 = S.x1 - 4, txt;
      if(!settled) txt = 'Each bank keeps the required share and lends the rest';
      else { var SBn = ML.street(M0.scn, M0.rr, M0.X, Math.min(NB, Math.floor(showT) + 1));
        // the sum of the new-money labels on screen (review M2): the last drawn bank's loan is still "later"
        txt = showT < NB ? 'New money so far: ' + money(SBn.shown, 0) + 'M' : (g.phone ? 'Shown ' : 'New money shown ') + money(SB.shown, 0) + ' + later ' + money(SB.later, 0) + ' = ' + money(SB.total, 0) + 'M'; }
      fg += pill((bx0 + bx1) / 2, by, txt, fsb, 'mlx-banner', bx0, bx1);
      if(settled) fg += tx((bx0 + bx1) / 2, by + fsb + 14, 'Money multiplier 1 ÷ ' + n(M0.rr) + ' = ' + n(m.mm) + (M0.scn === 'buyPublic' ? '; the deposit itself is new money too' : M0.scn === 'cash' ? (g.phone ? '; * cash was already money' : '; cash in the bank was already money') : (g.phone ? '; * reserves are not money' : '; bank 1’s reserves are not money')), 'mlx-sub', 'middle', g.f);
      gBg.innerHTML = bg; gFg.innerHTML = fg;
      var v1 = g.v1;
      if(v1){ kRr.hide(false); var vx = v1.x - 26; kRr.place([vx, v1.bot - v1.hIn * 0.1, vx, v1.bot - v1.hIn * 0.25], M0.scn === 'buyBank' || M0.scn === 'sellBank' ? 'up' : 'left'); kRr.value(Math.round(M0.rr * 100)); } else kRr.hide(true);
      segScn.style.left = '10px'; segScn.style.top = g.ctl.y + 'px';
      player.el.style.left = ''; player.el.style.right = '14px'; player.el.style.top = (S.y1 + 8) + 'px';
      if(!settled) cause.set([{ t: 'Reserve ratio ' + n(m2(rr * 100)) + '%', role: 'mpc' }, { t: 'changing…', role: 'muted' }]);
      else { var sc0 = SCNS.filter(function(s){ return s.value === M0.scn; })[0]; cause.set([{ t: (g.phone ? sc0.short : sc0.label) + ' ' + money(M0.X, 0) + 'M', role: 'g' }, { t: (g.phone ? 'excess ' : 'excess reserves ') + money(m.ex, 0) + 'M × ' + n(m.mm), role: 'mpc' }, { t: (g.phone ? 'money ' : 'money supply ') + (m.dm < 0 ? '' : '+') + money(Math.round(m.dm), 0) + 'M' + (g.phone ? '' : ' at most'), role: 'out' }]); }
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Money creation: ' + cause.text());
    }
    function bankBld(x, y1, w, h, i){ var o = '<g class="mlx-bank">', by = y1 - h * 0.78; o += '<rect class="mlx-bk" x="' + f1(x) + '" y="' + f1(by) + '" width="' + f1(w) + '" height="' + f1(h * 0.78) + '"/>';
      for(var c = 0; c < 4; c++) o += '<rect class="mlx-bk-col" x="' + f1(x + w * (0.12 + c * 0.22)) + '" y="' + f1(by + h * 0.1) + '" width="' + f1(w * 0.09) + '" height="' + f1(h * 0.6) + '"/>';
      o += '<path class="mlx-bk-r" d="M' + f1(x - 3) + ' ' + f1(by) + 'L' + f1(x + w / 2) + ' ' + f1(y1 - h) + 'L' + f1(x + w + 3) + ' ' + f1(by) + 'Z"/>'; return o + '</g>'; }

    /* ---------------------------------------------------- paint and layout */
    function paint(){
      if(!Gm) return;
      var t = st.tab;
      segChange.hidden = segAmt.hidden = t !== 'rounds'; segKind.hidden = segTool.hidden = segMpc.hidden = t !== 'gap'; segScn.hidden = t !== 'money';
      kMpc.hide(t !== 'rounds'); kLev.hide(t !== 'gap'); kRr.hide(t !== 'money'); player.el.hidden = t === 'gap';
      if(t === 'rounds') paintRounds(); else if(t === 'gap') paintGap(); else paintMoney();
      [cueR, cueG, cueGp, cueM, cueMp].forEach(function(c){ if(c.active()) c.place(); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ [cueR, cueG, cueGp, cueM, cueMp].forEach(function(c){ if(c.active()) c.place(); }); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [segChange, segAmt, segKind, segTool, segMpc, segScn].forEach(function(e){ e.classList.toggle('is-ph', Gm.phone); });
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'rounds' ? [
        { id: 'mpc', text: 'Drag the split on the first stack: the green part is spent at the next shop, the gold part saved in the jar. That share spent is the MPC.', target: function(){ return knobEl(kMpc); } },
        { id: 'change', text: 'Switch the change: a tax cut starts as income, not spending; both rising at once nets one times the change.', target: function(){ return segChange; } },
        { id: 'play', text: 'Watch the rounds pass down the street; the banner adds them up.', target: function(){ return player.el; } }]
        : st.tab === 'gap' ? [
        { id: 'lever', text: 'Pull the lever: AD moves by the change times the multiplier. The tick on the slot is the change that closes the gap exactly.', target: function(){ return knobEl(kLev); } },
        { id: 'tool', text: 'Switch to taxes: the tax multiplier is smaller, so taxes must change by more.', target: function(){ return segTool; } },
        { id: 'meter', text: 'Go past the tick and the meter turns: an inflationary gap. That is what multiplying the gap does.', target: function(){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + Gm.graph.x, top: b.top + Gm.graph.y, right: b.left + Gm.graph.x + Gm.graph.w, bottom: b.top + Gm.graph.y + Gm.graph.w * 0.94, width: Gm.graph.w, height: Gm.graph.w * 0.94 }; } }]
        : [{ id: 'rr', text: 'Drag the line in the first vault: the share each bank must keep. A lower ratio means more lending.', target: function(){ return knobEl(kRr); } },
           { id: 'scn', text: 'Switch what happens: a Fed purchase from a bank makes all of it excess reserves; a cash deposit adds no money at first.', target: function(){ return segScn; } },
           { id: 'play', text: 'Watch each loan land as the next bank’s deposit.', target: function(){ return player.el; } }];
      tour = K.tour({ key: 'apmacro-mlx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      ref.innerHTML = '<p class="mlx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">The formulas</h3>' +
        '<ul><li><b>MPS</b> = 1 − MPC.</li><li><b>Spending multiplier</b> = 1 ÷ MPS, for a change in purchases, investment or exports.</li><li><b>Tax multiplier</b> = −MPC ÷ MPS: negative and one smaller in size, because only the MPC share of a tax change is spent in the first round. A change in transfer payments works the same way with the opposite sign.</li><li>Purchases and taxes rising by the same amount raise real GDP by that amount (multiplier 1).</li><li><b>Closing a gap</b>: direction first, then change = gap ÷ multiplier. Multiplying the gap is the most common slip.</li><li><b>Money multiplier</b> (limited reserves) = 1 ÷ required reserve ratio. Largest change in the money supply = excess reserves × money multiplier, plus the new deposits themselves when the Fed buys from the public; a cash deposit adds nothing at first.</li></ul>' +
        '<h3 class="ls-h">What the street shows</h3>' +
        '<p>Each stack is one round of income: the green part is spent at the next shop (it becomes the next round), the gold part is saved in the jar. Stacks are drawn to scale against the first one. The banner adds the rounds drawn and the rounds past the end of the street, so the numbers on screen add up to the printed total. In the end all of the new money is saved: the jars together hold the original change. These are the largest changes, in the simple model with a constant price level, no income taxes and no imports.</p>' +
        '<h3 class="ls-h">The gap and the banks</h3>' +
        '<p>Close a gap: one step of AD on the graph is the whole gap ($200 billion), so the lever’s change times the multiplier moves AD that share of a step; the tick on the lever’s slot is the change that closes the gap. Money: the bank keeps the required share of each deposit and lends the rest; each loan is spent and redeposited at the next bank (no one holds more cash). With ample reserves the Fed sets its policy rate with administered rates, and the money multiplier does not describe what banks do.</p>' +
        '<p class="ls-sub">The old lab’s balance sheet and money market graph are in Test yourself (Money creation); the old cascade of rows is now the street.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FAM = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cueNow().show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; player.stop(); st.smpc = st.mpc; st.gap.sv = st.gap.v; st.money.srr = st.money.rr; if(st.t < 99) st.t = 99; if(st.money.t < 99) st.money.t = 99; stopTour(); hideCue(false); }
    }
    window.__mlx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf || player.playing(); },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; player.stop(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.mpc){ st.mpc = st.smpc = o.mpc; } if(o.change){ st.change = o.change; press(segChange, o.change); } if(o.amt){ st.amt = o.amt; press(segAmt, o.amt); }
        if(o.gap){ Object.keys(o.gap).forEach(function(k){ st.gap[k] = o.gap[k]; }); st.gap.sv = st.gap.v; press(segKind, st.gap.kind); press(segTool, st.gap.tool); press(segMpc, st.gap.mpc); kLev.value(st.gap.v); }
        if(o.money){ Object.keys(o.money).forEach(function(k){ st.money[k] = o.money[k]; }); st.money.srr = st.money.rr; press(segScn, st.money.scn); }
        if(o.t != null) st.t = o.t; layoutNow(true); },
      rounds: rounds, roundsSum: roundsSum };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ============================================================ test yourself */
  /* Every problem has a picture on the stage: the AD-AS graph of the gap
     (AD shifts once the policy is found), the spending rounds of the change
     (the total shows once it is found), or the first bank's balance sheet and
     its loan rounds. */
  function quiz(host, data){
    var fig = null, prob = null;
    var kinds = [];
    (data.contexts || []).forEach(function(c){ (c.types || []).forEach(function(t){ if(kinds.indexOf(t) < 0) kinds.push(t); }); });
    T.drill(host, data, { slug: 'multiplier-lab', noun: 'drill',
      types: kinds.map(function(k){ return { value: k, label: ML.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: ML.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        prob = p;
        fig = document.createElement('div'); fig.className = 'ml-qfig ml-qfig-' + p.type;
        el.appendChild(fig);
        fig.done = {};
        fig.paint = function(){ paintFig(fig, p); };
        requestAnimationFrame(fig.paint);
        if(window.ResizeObserver){ var k0 = ''; new ResizeObserver(function(){ var k = fig.clientWidth + 'x' + fig.clientHeight; if(k !== k0 && fig.isConnected){ k0 = k; fig.paint(); } }).observe(fig); }
      },
      onStep: function(s){ if(fig && prob){ fig.done[s.key] = 1; fig.paint(); } }
    });
  }
  function paintFig(fig, p){
    var v = p.values, done = fig.done;
    if(p.type === 'gap'){
      var rec = v.kind === 'recessionary', closed = !!done.size;
      var spec = { kind: 'adas', start: { AD: rec ? -1 : 1 }, do: [] }, sh = closed ? { AD: rec ? 1 : -1 } : {};
      fig.innerHTML = '<div class="ml-qgraph">' + G.svg(spec, { shifts: sh, eq: closed ? G.eq(spec, sh) : null }, { label: 'AD-AS graph: real GDP of ' + usd(v.y, 'billion') + ' is ' + (rec ? 'below' : 'above') + ' full employment (' + usd(v.yf, 'billion') + ', at LRAS).' + (closed ? ' AD has shifted to close the gap.' : '') }) + '</div>' +
        '<p class="ml-qcap">Real GDP ' + usd(v.y, 'billion') + ' · full employment ' + usd(v.yf, 'billion') + (closed ? ' · AD shifted ' + (rec ? 'right' : 'left') + ' by ' + (v.tool === 'G' ? 'purchases' : 'taxes') + ' of ' + usd(Math.abs(v.need), 'billion') : '') + '</p>';
      return;
    }
    if(p.type === 'money'){
      var m = ML.money(v.scn, v.rr, v.X, 8), showEx = !!done.ex, showDm = !!done.dm;
      var bonds = v.scn === 'buyBank' ? -v.X : v.scn === 'sellBank' ? v.X : 0;
      fig.innerHTML = '<table class="ml-t"><caption>Bank 1: what changes</caption><thead><tr><th scope="col">Assets</th><th scope="col">Liabilities</th></tr></thead><tbody><tr><td>' +
        '<span>Required reserves</span><b>' + (showEx ? usd(m.req) : '?') + '</b><span>Excess reserves</span><b class="is-ex">' + (showEx ? usd(m.ex) : '?') + '</b>' + (bonds ? '<span>Bonds</span><b>' + usd(bonds) + '</b>' : '') + '</td><td><span>Checking deposits</span><b>' + usd(m.deposit) + '</b></td></tr></tbody></table>' +
        '<div class="ml-qbars"></div>';
      // Pass 3: the same banks as Explore (the old bar chart is gone); amounts appear as they are found.
      var qb = fig.querySelector('.ml-qbars');
      qb.innerHTML = banksSvg(qb, m, v.scn, v.rr, v.X, { ex: !showEx, dm: !showDm });
      return;
    }
    // multiplier and total: the spending rounds
    var kind = p.type === 'total' ? (v.tool === 'T' ? 'T' : 'G') : 'G', amt = p.type === 'total' ? v.change : 1;
    var R = ML.ripple(kind, v.mpc, amt, 8), shown = p.type === 'total' ? !!done.dy : !!done.k;
    // Pass 3: the same spending rounds as Explore (spent falls to the next round, saved leaks to the tank).
    fig.innerHTML = '<div class="ml-qbars ml-qcasc"></div>';
    var qb2 = fig.querySelector('.ml-qcasc'), bw = Math.max(300, qb2.clientWidth || 600), bh = Math.max(220, Math.min(460, qb2.clientHeight || 300));
    var sg = kind === 'T' ? (amt > 0 ? -1 : 1) : (amt > 0 ? 1 : -1), inj = Math.abs(amt), tot = p.type === 'total' ? usd(Math.abs(R.total)) + ' billion' : '$' + n(Math.abs(R.total));
    var ttl = p.type === 'total'
      ? (kind === 'T' ? (amt < 0 ? 'A tax cut of ' : 'A tax rise of ') : (amt > 0 ? 'Spending rises ' : 'Spending falls ')) + usd(inj) + ' billion' + (shown ? ': real GDP ' + (R.total > 0 ? 'up ' : 'down ') + tot : ', round by round')
      : 'One extra dollar of spending' + (shown ? ': $1 becomes ' + tot : ', round by round');
    var sttl = p.type === 'total' ? (kind === 'T' ? (amt < 0 ? 'Tax cut ' : 'Tax rise ') : (amt > 0 ? 'Spending up ' : 'Spending down ')) + usd(inj) + 'B' + (shown ? ': GDP ' + (R.total > 0 ? '+' : '−') + usd(Math.abs(R.total)) + 'B' : '')
      : (shown ? '$1 becomes ' + tot : '$1 of new spending');
    qb2.innerHTML = '<svg class="ml-casc" viewBox="0 0 ' + bw + ' ' + bh + '" width="' + bw + '" height="' + bh + '" role="img" aria-label="' + esc('Spending rounds: each is ' + n(v.mpc) + ' of the one before' + (shown ? ', adding up to ' + tot + '.' : '; the total is to be found.')) + '">' +
      cascade({ id: 'mlq', x: 4, y: 2, w: bw - 8, h: bh - 4, inj: inj, mpc: v.mpc, tax: kind === 'T', sign: sg, rows: (bh < 300 ? 5 : 6) + (kind === 'T' ? 1 : 0), title: ttl, short: sttl, dp: 2 }) + '</svg>';
    if(reduced() || fig.done.painted) qb2.querySelector('svg').classList.add('is-still');
    fig.done.painted = 1;
  }
})();
