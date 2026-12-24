/* Synthesis Trainer, tools v2 Explore (docs/tools-v2-ochem-synthesis-brief.md). Loaded before synthesis.js, which
   calls window.OchemSynthesisExplore(K, H) and hands the stage to the ochem adapter (OchemStudioKit.kit2) with the
   Test yourself parts.

   The one idea: THE MOLECULE YOU HAVE AFTER EACH STEP DECIDES WHAT THE NEXT STEP CAN DO. The picture is a bench:
   a row of round bottom flasks, the first holding a real molecule, and a shelf of reagent bottles above it holding
   exactly the reactions that molecule can take. Tip a bottle onto the last flask and a new flask slides in with the
   product drawn in it, the reagent written on the arrow between them.

   No chemistry is decided here. Every bottle on the shelf and every product in a flask is the Synthesis Trainer's
   own engine walking the Reagent Roadmap's graph (OchemSynthesisEngine.movesFrom / apply), handed in as H. */
(function(){
  'use strict';
  function f1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  var TAKE = 'Each product decides what the next step can do.';

  window.OchemSynthesisExplore = function(K, H){
    function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }

    /* ---- the stage -------------------------------------------------------------------------------------- */
    var stage = mk('div', 'sy2 pb2');
    var ex = mk('div', 'sy2-ex');
    var head = K.head({ purpose: 'What you have after each step decides what the next step can do.',
      how: { label: 'Show me how', onClick: function(){ tour(); } } });
    ex.appendChild(head.el);
    var box = mk('div', 'sy2-scene');
    box.innerHTML = '<svg class="sy2-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep">' +
      '<defs>' +
        '<linearGradient id="sy2g-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rs2s-bg0"/><stop offset="1" class="rs2s-bg1"/></linearGradient>' +
        '<linearGradient id="sy2g-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sy2s-g0"/><stop offset="0.45" class="sy2s-g1"/><stop offset="1" class="sy2s-g2"/></linearGradient>' +
        '<linearGradient id="sy2g-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sy2s-w0"/><stop offset="1" class="sy2s-w1"/></linearGradient>' +
      '</defs>' +
      '<rect class="sy2-wall" x="0" y="0" width="10" height="10" fill="url(#sy2g-bg)"/>' +
      '<g class="sy2-shelf"></g><g class="sy2-bench"></g><g class="sy2-pour"></g></svg>';
    ex.appendChild(box);
    var svg = box.querySelector('svg'), gShelf = svg.querySelector('.sy2-shelf'), gBench = svg.querySelector('.sy2-bench'),
        gPour = svg.querySelector('.sy2-pour'), wall = svg.querySelector('.sy2-wall');
    var layer = K.layer(box);
    var mols = mk('div', 'sy2-mols'); layer.el.appendChild(mols);
    var btns = mk('div', 'sy2-btns'); layer.el.appendChild(btns);
    var cause = K.cause({ label: 'Why' });
    var lines = mk('div', 'sy2-lines'); lines.appendChild(cause.el); ex.appendChild(lines);
    var acts = mk('div', 'sy2-acts'); ex.appendChild(acts);
    var live = mk('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); ex.appendChild(live);
    stage.appendChild(ex);
    var test = mk('div', 'sy2-test'); test.hidden = true; stage.appendChild(test);

    /* ---- state ------------------------------------------------------------------------------------------
       chain: the flasks, oldest first. Each is { s (engine state), e (the reaction that made it), mol, html }. */
    var S = { famId: null, chain: [], moves: [], all: [], page: 0, pour: null, goalMet: false, from: 0 };
    var L = null, raf = 0, cue = null, tourApi = null, pickSel = null;

    function cur(){ return S.chain[S.chain.length - 1]; }
    function fam(){ return H.family(S.famId); }

    /* ---- the bench's problem: free play on one skeleton --------------------------------------------------- */
    function reset(famId, keepCue){
      S.famId = famId || S.famId || H.families()[0].id;
      var st = H.bench(S.famId);
      S.chain = [{ s: st.start, e: null, mol: st.start.mol }];
      S.goalMet = false;
      S.pour = null;
      refreshMoves();
      layout();
      words();
      if(!keepCue) showCue();
    }
    /* Every reaction the molecule can take is on the shelf, a shelfful at a time (six, four on a phone, where six
       labels would not fit): the count says how many there are, and "More reagents" brings the rest (review
       ochem3, should fix 6). */
    function perShelf(){ return L && L.phone ? 4 : 6; }
    function refreshMoves(keepPage){
      S.all = H.moves(S.famId, cur().s);
      if(!keepPage) S.page = 0;
      var k = perShelf(), pages = Math.max(1, Math.ceil(S.all.length / k));
      S.page = S.page % pages;
      S.moves = S.all.slice(S.page * k, S.page * k + k);
    }

    /* ---- layout ------------------------------------------------------------------------------------------
       The shelf of bottles on top, the bench of flasks under it. Sizes are screen pixels, so no label ever
       renders under 11 px: the flasks shown at once drop from five to three as the picture narrows. */
    function layout(){
      var W = Math.max(300, box.clientWidth), Hh = Math.max(320, box.clientHeight);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      wall.setAttribute('width', W); wall.setAttribute('height', Hh);
      var phone = W < 640;
      var shelfH = clamp(Hh * 0.32, 128, 210);
      var bench = { x0: 14, x1: W - 14, y: Hh - (phone ? 28 : 34) };
      var seats = phone ? 2 : W < 900 ? 3 : 4;
      var was = L ? L.phone : null;
      L = { W: W, H: Hh, phone: phone, shelfY: shelfH, bench: bench, seats: seats };
      if((was === null ? phone : was !== phone) && cur()){ refreshMoves(); if(was !== null) words(); }
      paint();
      if(cue) cue.place();
    }

    /* ---- painting ----------------------------------------------------------------------------------------- */
    function paint(){
      if(!L || !cur()) return;
      drawShelf();
      drawBench();
      drawPour();
      acts.hidden = false;
    }

    /* The shelf: one bottle per reaction the molecule in the last flask can really take. */
    var bottleEl = {};
    function drawShelf(){
      var n = S.moves.length, W = L.W, y = L.shelfY;
      var html = '<rect class="sy2-shelfb" x="8" y="' + f1(y - 14) + '" width="' + f1(W - 16) + '" height="12" rx="4" fill="url(#sy2g-wood)"/>';
      var pad = 10, bw = Math.min(L.phone ? 100 : 138, (W - 20 - pad * (n - 1)) / Math.max(1, n));
      var bh = Math.min(y - 34, L.phone ? 86 : 124);
      var x0 = (W - (bw * n + pad * (n - 1))) / 2;
      L.bottles = [];
      S.moves.forEach(function(m, i){
        var x = x0 + i * (bw + pad), top = y - 14 - bh, nw = bw * 0.34;
        html += '<g class="sy2-bottle' + (S.pour && S.pour.i === i ? ' is-pour' : '') + '">' +
          '<rect class="sy2-bgl" x="' + f1(x + (bw - nw) / 2) + '" y="' + f1(top) + '" width="' + f1(nw) + '" height="' + f1(bh * 0.26) + '" rx="3"/>' +
          '<rect class="sy2-bcap" x="' + f1(x + (bw - nw * 1.3) / 2) + '" y="' + f1(top - 6) + '" width="' + f1(nw * 1.3) + '" height="7" rx="3"/>' +
          '<rect class="sy2-bbody" x="' + f1(x) + '" y="' + f1(top + bh * 0.22) + '" width="' + f1(bw) + '" height="' + f1(bh * 0.78) + '" rx="10" fill="url(#sy2g-glass)"/>' +
          '<rect class="sy2-bliq" x="' + f1(x + 3) + '" y="' + f1(top + bh * 0.46) + '" width="' + f1(bw - 6) + '" height="' + f1(bh * 0.5) + '" rx="8"/>' +
          '<rect class="sy2-blab" x="' + f1(x + 4) + '" y="' + f1(top + bh * 0.42) + '" width="' + f1(bw - 8) + '" height="' + f1(bh * 0.4) + '" rx="4"/>' +
          '</g>';
        L.bottles.push({ x: x, y: top, w: bw, h: bh, m: m });
      });
      gShelf.innerHTML = html;
      // the label and the tap target: a real button, so keys and screen readers work
      var keys = S.moves.map(function(m, i){ return 'b' + i; });
      Object.keys(bottleEl).forEach(function(k){ if(keys.indexOf(k) < 0){ bottleEl[k].remove(); delete bottleEl[k]; } });
      L.bottles.forEach(function(b, i){
        var el = bottleEl['b' + i];
        if(!el){
          el = document.createElement('button');
          el.type = 'button'; el.className = 'sy2-bbtn';
          btns.appendChild(el);
          bottleEl['b' + i] = el;
        }
        el.onclick = function(){ take(i); };
        el.style.left = f1(b.x) + 'px'; el.style.top = f1(b.y - 8) + 'px';
        el.style.width = f1(b.w) + 'px'; el.style.height = f1(b.h + 10) + 'px';
        // the name sits in the middle of the paper label (drawn from 0.42 to 0.82 of the bottle)
        el.style.padding = f1(b.h * 0.42 + 8) + 'px 4px ' + f1(b.h * 0.18 + 2) + 'px';
        var short = H.rxShort(b.m.e);
        el.innerHTML = '<span class="sy2-bname">' + esc(short) + '</span>';
        el.firstChild.style.fontSize = f1(clamp(b.w * 0.125, 11, 14)) + 'px';
        el.setAttribute('aria-label', H.rxText(b.m.e) + ': ' + H.lc(b.m.e.name) + '. Tip it onto the flask');
      });
    }

    /* The bench: the flasks, oldest first, the last one the live molecule. */
    var flaskEl = {};
    function drawBench(){
      var W = L.W, y = L.bench.y, seats = L.seats;
      var show = S.chain.slice(Math.max(0, S.chain.length - seats));
      var hidden = S.chain.length - show.length;
      var gapW = L.phone ? 46 : 74;
      var fw = Math.min(L.phone ? 170 : 260, (W - 28 - gapW * (show.length - 1)) / show.length);
      var fh = Math.max(120, y - L.shelfY - 46);
      var x0 = (W - (fw * show.length + gapW * (show.length - 1))) / 2;
      var html = '<rect class="sy2-benchtop" x="0" y="' + f1(y) + '" width="' + f1(W) + '" height="' + f1(L.H - y) + '" fill="url(#sy2g-wood)"/>';
      L.flasks = [];
      show.forEach(function(c, i){
        var x = x0 + i * (fw + gapW), bulbR = clamp(Math.min(fw * 0.46, fh * 0.42), 42, 150), cx = x + fw / 2, cy = y - bulbR - 26;
        var neckW = bulbR * 0.46, neckTop = cy - bulbR - fh * 0.2;
        html += '<g class="sy2-flask' + (i === show.length - 1 ? ' is-live' : '') + '">' +
          '<rect class="sy2-neck" x="' + f1(cx - neckW / 2) + '" y="' + f1(neckTop) + '" width="' + f1(neckW) + '" height="' + f1(cy - neckTop) + '" rx="3" fill="url(#sy2g-glass)"/>' +
          '<rect class="sy2-lip" x="' + f1(cx - neckW * 0.8) + '" y="' + f1(neckTop - 5) + '" width="' + f1(neckW * 1.6) + '" height="6" rx="3"/>' +
          '<circle class="sy2-bulb" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(bulbR) + '" fill="url(#sy2g-glass)"/>' +
          '<path class="sy2-liq" d="' + liqPath(cx, cy, bulbR) + '"/>' +
          '<ellipse class="sy2-shadow" cx="' + f1(cx) + '" cy="' + f1(y + 3) + '" rx="' + f1(bulbR * 0.95) + '" ry="5"/>' +
          '</g>';
        L.flasks.push({ x: x, cx: cx, cy: cy, r: bulbR, w: fw, top: neckTop });
        // the arrow between two flasks carries the reagent that made the second
        if(i > 0){
          var ax0 = x - gapW + 6, ax1 = x - 6, ay = cy;
          html += '<g class="sy2-arrow"><line x1="' + f1(ax0) + '" y1="' + f1(ay) + '" x2="' + f1(ax1 - 7) + '" y2="' + f1(ay) + '"/>' +
            '<path d="M ' + f1(ax1) + ' ' + f1(ay) + ' L ' + f1(ax1 - 8) + ' ' + f1(ay - 4.5) + ' L ' + f1(ax1 - 8) + ' ' + f1(ay + 4.5) + ' Z"/></g>';
        }
      });
      if(hidden > 0) html += '<text class="sy2-earlier" x="10" y="' + f1(y - 8) + '">' + hidden + ' earlier</text>';
      gBench.innerHTML = html;
      placeMols(show, hidden, gapW);
    }
    function liqPath(cx, cy, r){
      // liquid filling the lower half of the bulb, with a flat top
      var h = r * 0.5, w = Math.sqrt(Math.max(0, r * r - h * h));
      return 'M ' + f1(cx - w) + ' ' + f1(cy + h) + ' A ' + f1(r) + ' ' + f1(r) + ' 0 0 0 ' + f1(cx + w) + ' ' + f1(cy + h) + ' Z';
    }
    /* The molecule in each flask, and the reagent on each arrow: HTML over the drawing, so a structure is a real
       drawn structure and its name never renders under 11 px. */
    function placeMols(show, hidden, gapW){
      var keys = show.map(function(c, i){ return 'm' + (hidden + i); });
      Object.keys(flaskEl).forEach(function(k){ if(keys.indexOf(k) < 0){ flaskEl[k].remove(); delete flaskEl[k]; } });
      show.forEach(function(c, i){
        var k = 'm' + (hidden + i), f = L.flasks[i], el = flaskEl[k];
        if(!el){
          el = document.createElement('div');
          el.className = 'sy2-mol';
          el.innerHTML = '<span class="sy2-mol__pic"></span><span class="sy2-mol__n"></span>';
          mols.appendChild(el);
          flaskEl[k] = el;
        }
        var w = f.r * 1.5, h = f.r * 1.25;
        el.style.left = f1(f.cx - w / 2) + 'px'; el.style.top = f1(f.cy - h * 0.58) + 'px';
        el.style.width = f1(w) + 'px'; el.style.height = f1(h + f.r * 0.5) + 'px';
        var pic = el.firstChild, nm = el.lastChild;
        var want = c.mol.name + '|' + f1(w);
        if(el.getAttribute('data-m') !== want){
          el.setAttribute('data-m', want);
          pic.innerHTML = H.mol(c.mol) || '<span class="sy2-mol__t">' + esc(c.mol.text || c.mol.name) + '</span>';
        }
        nm.textContent = c.mol.name;
        nm.style.fontSize = f1(clamp(f.r * 0.17, 11, 15)) + 'px';
        el.className = 'sy2-mol' + (i === show.length - 1 ? ' is-live' : '');
        // the reagent that made this flask, on the arrow that leads into it
        var rk = 'r' + (hidden + i), rel = flaskEl[rk];
        if(i > 0 && c.e){
          if(!rel){ rel = document.createElement('div'); rel.className = 'sy2-rx'; mols.appendChild(rel); flaskEl[rk] = rel; }
          rel.textContent = H.rxShort(c.e);
          rel.style.fontSize = f1(clamp(f.r * 0.17, 11, 13)) + 'px';
          rel.style.left = f1(f.x - gapW) + 'px'; rel.style.top = f1(f.cy - f.r * 0.95) + 'px';
          rel.style.width = f1(gapW) + 'px';
        } else if(rel){ rel.remove(); delete flaskEl[rk]; }
        if(keys.indexOf(rk) < 0) keys.push(rk);
      });
    }
    /* A bottle tipping over the last flask: the drop falls, the liquid changes, the new flask slides in. */
    function drawPour(){
      var p = S.pour;
      if(!p || !L.bottles || !L.bottles[p.i] || !L.flasks.length){ gPour.innerHTML = ''; return; }
      var b = L.bottles[p.i], f = L.flasks[L.flasks.length - 1];
      var x0 = b.x + b.w / 2, y0 = b.y + b.h, t = p.t;
      var x = lerp(x0, f.cx, ease(t)), y = lerp(y0, f.cy - f.r * 0.4, ease(t));
      gPour.innerHTML = '<circle class="sy2-drop" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(Math.max(4, f.r * 0.1)) + '"/>';
    }

    /* ---- taking a step ------------------------------------------------------------------------------------ */
    function take(i){
      if(S.pour) return;
      hideCue();
      var m = S.moves[i];
      if(!m) return;
      S.pour = { i: i, t: 0 };
      cause.el.classList.add('is-wait');
      cancelAnimationFrame(raf);
      var t0 = performance.now(), ms = K.reduced() ? 150 : 520;
      (function tick(now){
        S.pour.t = clamp((now - t0) / ms, 0, 1);
        drawPour(); drawShelf();
        if(S.pour.t < 1) raf = requestAnimationFrame(tick);
        else {
          S.pour = null;
          S.chain.push({ s: m.next, e: m.e, mol: m.next.mol });
          refreshMoves();
          paint();
          cause.el.classList.remove('is-wait');
          words(m.e);
          if(tourApi) tourApi.did('bottle');
        }
      })(t0);
    }
    function undo(){
      if(S.chain.length < 2 || S.pour) return;
      S.chain.pop();
      refreshMoves();
      paint();
      words();
    }

    /* ---- the words ------------------------------------------------------------------------------------- */
    function words(e){
      var c = cur();
      if(!c) return;
      var n = S.all.length, shownN = S.moves.length;
      var many = shownN < n ? shownN + ' of ' + n + ' reagents' : n + (n === 1 ? ' reagent' : ' reagents');
      if(e){
        var parts = [{ t: H.rxShort(e), role: 'rx' }];
        var w = H.shortWhy(e);
        if(w) parts.push({ t: w, role: 'how' });
        parts.push({ t: c.mol.name, role: 'prod' });
        cause.set(parts);
        say(H.lc(e.name) + ': ' + c.mol.name + '. ' + n + (n === 1 ? ' reagent' : ' reagents') + ' work on it now. ' + (H.why(e) || ''));
      } else {
        cause.set([{ t: c.mol.name, role: 'prod' }, { t: shownN < n ? many + ' on the shelf' : many + (n === 1 ? ' works' : ' work') + ' on it', role: 'rx' },
          { t: 'tip one in', role: 'how' }]);
        say(c.mol.name + ': ' + n + (n === 1 ? ' reagent' : ' reagents') + ' on the shelf work on it. Tip one onto the flask.');
      }
      var goal = H.goal(S.famId);
      if(goal && !S.goalMet && c.mol.name === goal.name){
        S.goalMet = true;
        setTimeout(function(){ if(S.goalMet) cause.take('You made ' + goal.name + '. ' + TAKE); }, 900);
      } else if(S.chain.length >= 4 && !S.goalMet){
        setTimeout(function(){ if(S.chain.length >= 4 && !S.pour) cause.take(TAKE); }, 1600);
      }
      paintActs();
    }
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- the controls under the picture: the skeleton, Undo, Start over, and the one optional goal --------- */
    var undoB = null, overB = null, goalEl = null, moreB = null;
    function paintActs(){
      if(!undoB){
        var picker = mk('label', 'sy2-pick', '<span>Skeleton</span>');
        pickSel = document.createElement('select');
        H.families().forEach(function(f){
          var o = document.createElement('option');
          o.value = f.id; o.textContent = f.name;
          pickSel.appendChild(o);
        });
        pickSel.addEventListener('change', function(){ reset(pickSel.value, true); });
        picker.appendChild(pickSel);
        moreB = mk('button', 'tchip sy2-more'); moreB.type = 'button';
        moreB.addEventListener('click', function(){ S.page++; refreshMoves(true); paint(); words(); });
        undoB = mk('button', 'tchip', 'Undo the last step'); undoB.type = 'button';
        undoB.addEventListener('click', undo);
        overB = mk('button', 'tchip', 'Start over'); overB.type = 'button';
        overB.addEventListener('click', function(){ reset(S.famId, true); });
        goalEl = mk('p', 'sy2-goal');
        acts.appendChild(picker); acts.appendChild(moreB); acts.appendChild(undoB); acts.appendChild(overB); acts.appendChild(goalEl);
      }
      if(pickSel.value !== S.famId) pickSel.value = S.famId;
      undoB.disabled = S.chain.length < 2;
      var rest = S.all.length - S.moves.length;
      moreB.hidden = rest <= 0;
      if(rest > 0){
        var k = perShelf(), nextN = Math.min(k, S.all.length - ((S.page + 1) * k) % S.all.length);
        moreB.textContent = 'More reagents (' + S.all.length + ' in all)';
        moreB.setAttribute('aria-label', 'Show the next ' + nextN + ' of the ' + S.all.length + ' reagents that work on it');
      }
      var goal = H.goal(S.famId);
      goalEl.innerHTML = goal ? (S.goalMet ? '<b>Made it:</b> ' : 'Try to reach: ') + esc(goal.name) : '';
      goalEl.className = 'sy2-goal' + (S.goalMet ? ' is-met' : '');
    }

    /* ---- the one first-visit cue and the tour ------------------------------------------------------------- */
    function showCue(){
      if(cue || !L || !L.bottles || !L.bottles.length) return;
      cue = K.cue(layer, { key: 'ochem-sy-tip', text: 'Tip a reagent into the flask', side: 'below',
        at: function(){ var b = L && L.bottles && L.bottles[0]; return b ? [b.x + b.w / 2, L.shelfY + 6] : [0, 0]; } });
      if(!cue.show()) cue = null;
    }
    function hideCue(){ if(cue){ cue.hide(true); cue = null; } }
    function hideCueQuiet(){ if(cue){ cue.hide(false); cue = null; } }
    function tour(){
      if(!tourApi) tourApi = K.tour({ key: 'ochem-sy-tour', label: 'Show me how', steps: [
        { id: 'bottle', text: 'The shelf holds what this molecule can really take. Tip one in.', target: function(){ return bottleEl.b0 || box; } },
        { id: 'flask', text: 'The product is drawn in the next flask, with the reagent on the arrow.', target: function(){ return flaskEl['m' + (S.chain.length - 1)] || box; } },
        { id: 'shelf', text: 'The shelf changes: the new molecule has its own reactions.', target: function(){ return btns; } }
      ] });
      tourApi.start(true);
    }

    /* ---- what the picture shows now (the sweep checks the words against it) ------------------------------- */
    stage.syState = function(){
      return { fam: S.famId, flasks: S.chain.length, bottles: S.moves.length, moves: S.all.length, page: S.page,
        mol: cur() ? cur().mol.name : null, goalMet: S.goalMet,
        shelf: S.moves.map(function(m){ return H.rxShort(m.e); }),
        cause: cause.text() };
    };
    stage.syGo = function(o){
      if(o.fam && o.fam !== S.famId) reset(o.fam, true);
      if(o.take !== undefined) take(o.take);
      if(o.undo) undo();
    };

    if(window.ResizeObserver) new ResizeObserver(function(){ if(!stage.hidden && box.clientWidth) layout(); }).observe(box);
    else window.addEventListener('resize', layout);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(L) layout(); });

    return {
      stage: stage, test: test, head: head,
      start: function(famId){ reset(famId); },
      go: stage.syGo,
      state: stage.syState,
      show: function(mode){
        var q = mode === 'quiz';
        ex.hidden = q; test.hidden = !q;
        stage.setAttribute('data-mode', q ? 'quiz' : 'explore');
        if(q){
          cancelAnimationFrame(raf);
          S.pour = null;
          cause.el.classList.remove('is-wait');
          hideCueQuiet();
          if(tourApi) tourApi.stop();
          paint();
        } else if(cur()){ layout(); words(); }
      }
    };
  };
})();
