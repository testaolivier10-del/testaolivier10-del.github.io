/* Hardy-Weinberg and the forces of evolution, tools v2 (docs/tools-v2-bio-hardy-weinberg-drift-brief.md; the standard:
   docs/tools-v2-standard.md), on the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApBioTools.studioKit2. The model is ApBioMath.popgen (bio-tool-math.js: Wright-Fisher sampling of N adults from a
   seeded generator, then selection, mutation, migration and non-random mating, in that order); the sizes, the presets,
   the questions and the mini FRQ are data (bio/data/tools/hardy-weinberg-drift.json; Explore's own words are its
   "explore" block).

   THE ONE IDEA: chance alone changes allele frequencies, and more so in small populations. Four tabs, one idea each:
   "Drift" (the island's size), "Selection" (which beetles survive), "Gene flow" (migrants by raft), "Inbreeding (F)"
   (inbreeding changes genotypes, not p; F is the chance that an individual's two copies are identical by descent).

   EXPLORE: a beach seen from above, with ground beetles drawn as beetles, one per adult up to 50 (then each beetle
   stands for several, said on the picture): AA dark, Aa dark with pale spots, aa pale (pattern and colour). Beside it a
   field notebook with p, the frequency of A, over 100 generations: ten islands run at once, faint, and the one on the
   beach bold. THE MAIN CONTROL of each tab is on the picture: Drift, drag the shoreline (N from 4 to 1,000, or very
   large); Selection, three handles, one per genotype, for its survival; Gene flow, the raft's load (the share of
   migrants); Inbreeding, F (review 2026-12-22: F is not a share of matings). A change redraws the whole run at once (cached per
   setting); the time bar reads any generation and Watch it plays the generations, the beetles of each generation
   replacing the last. Quiet: the starting p on the notebook's axis, New run (another seed), Storm and Founders on the
   Drift tab, two preset chips on the Selection tab, the mainland's p on Gene flow. The cause line and every count are
   read from the generation shown.
   TEST YOURSELF, one dropdown: "Predict the population" (kind hwd in bio-skill-problems.js: selection, gene flow,
   inbreeding, heterozygote advantage, founders, which force), "Guess N" (the old part, record ids
   hardy-weinberg-drift:guess-n<N>:a, #guess) and the questions with the mini FRQ (unchanged).
   "?": how the model works, this run's islands, the four population sizes side by side, the genotypes against
   Hardy-Weinberg with chi-square for the generation shown, the seed.
   One colour per idea: the A allele umber (dark beetles, the p line), the a allele sand (pale beetles), migrants
   blue, the bird and selection red, relatives purple. Reduced motion: no crawling; each new generation is a short
   cross fade. */
(function(){
  'use strict';
  var SLUG = 'hardy-weinberg-drift';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function n1(v){ return (+v).toFixed(1); }
  function F2(v){ return T.F(v, 2); }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(String(t)).width; }
  var GENO = ['AA', 'Aa', 'aa'];
  /* a share as a percent, one decimal only where it is needed (37.5%, 25%) */
  function pct(f){ var v = Math.round(f * 1000) / 10; return (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1)) + '%'; }
  var GENS = 100, REPS = 10;

  /* the beetle drawings (symbols): AA dark, Aa dark with pale spots, aa pale; legs and feelers in ink */
  function beetleDefs(id){
    function bug(k){
      var body = k === 2 ? 'hd2-shell is-aa' : 'hd2-shell is-AA';
      return '<symbol id="hd2-b' + k + '-' + id + '" viewBox="-12 -9 24 18" overflow="visible"><g class="hd2-legs"><path d="M-3 -3 l-3 -5 M0 -4 l0 -5 M3 -3 l3 -5 M-3 3 l-3 5 M0 4 l0 5 M3 3 l3 5"/><path d="M8.5 -1.5 l3 -3.5 M8.5 1.5 l3 3.5"/></g>' +
        '<ellipse class="' + body + '" cx="-1" cy="0" rx="7.4" ry="5.2"/><ellipse class="' + body + ' is-pro" cx="6.2" cy="0" rx="2.7" ry="3.2"/><circle class="hd2-head" cx="9" cy="0" r="1.8"/>' +
        '<path class="hd2-seam" d="M-8 0 H5.2"/>' + (k === 1 ? '<circle class="hd2-spot" cx="-4.5" cy="-2.2" r="1.35"/><circle class="hd2-spot" cx="-0.5" cy="2.4" r="1.35"/><circle class="hd2-spot" cx="2.4" cy="-2.3" r="1.2"/><circle class="hd2-spot" cx="-5" cy="2.5" r="1.1"/>' : '') + '</symbol>';
    }
    return bug(0) + bug(1) + bug(2);
  }

  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, G = M.popgen, EX = data.explore, SIZES = data.sizes;
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="hw-q"><h2 id="hw-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');
      var TABS = ['drift', 'sel', 'flow', 'mate'];
      function cfgOf(o){ return Object.assign({ p0: 0.5, N: 20, gens: GENS, reps: REPS, seed: 2026, w: [1, 1, 1], u: 0, v: 0, m: 0, pm: 0.5, F: 0, event: null }, o); }
      var S = { tab: 'drift', mode: 'explore', took: false,
        drift: { c: cfgOf({ N: 20 }), t: GENS }, sel: { c: cfgOf({ N: 500, w: [1, 1, 0.5] }), t: GENS },
        flow: { c: cfgOf({ N: 20, m: 0.1, pm: 0.5 }), t: GENS }, mate: { c: cfgOf({ N: 0, F: 0.5, gens: 1, reps: 1 }), t: 0 } };
      function TS(){ return S[S.tab]; }
      var cache = {};
      function sim(c){ var k = JSON.stringify(c); if(!cache[k]){ var keys = Object.keys(cache); if(keys.length > 60) delete cache[keys[0]]; cache[k] = G.simulate(c); } return cache[k]; }
      function run(){ return sim(TS().c); }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'hd2';
      var tabs = K.tabs({ label: 'Which force', items: TABS.map(function(t){ return { value: t, label: EX.tabs[t], short: EX.tabsShort[t] }; }), value: 'drift',
        onChange: function(v){ hideCue(true); setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.drift, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var scene = document.createElement('div'); scene.className = 'hd2-scene';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hd2-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('data-ls-text', 'keep');
      scene.appendChild(svg);
      var fade = document.createElement('div'); fade.className = 'hd2-fade'; fade.setAttribute('aria-hidden', 'true'); scene.appendChild(fade);
      stage.appendChild(scene);
      var layer = K.layer(scene);
      var timeRow = document.createElement('div'); timeRow.className = 'hd2-time';
      var prog = K.progress({ label: 'Generation', min: 0, max: GENS, step: 1, value: GENS, big: true, valuetext: function(v){ return 'Generation ' + Math.round(v); },
        onStart: function(){ hideCue(true); player.stop(); S.took = false; tourDid('time'); },
        onInput: function(v){ setGen(v); } });
      var player = K.player({ min: 0, max: GENS, speed: 10, labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again' },
        get: function(){ var ts = TS(); return ts.tf != null && Math.floor(ts.tf + 1e-9) === ts.t ? ts.tf : ts.t; }, set: function(v){ var ts = TS(), g = Math.floor(v + 1e-9); ts.tf = v; if(g !== ts.t || v >= GENS) setGen(v >= GENS ? GENS : g, true); },
        before: function(){ hideCue(true); S.took = false; tourDid('time'); toScene(); },
        onEnd: function(){ S.took = true; setGen(GENS); } });
      player.el.classList.add('is-sm');
      var newRun = document.createElement('button'); newRun.type = 'button'; newRun.className = 'tk2-btn is-sm hd2-new'; newRun.textContent = 'New run';
      newRun.setAttribute('aria-label', 'New run: the same settings with a new chance seed');
      newRun.addEventListener('click', function(){ hideCue(true); var ts = TS(); ts.c = Object.assign({}, ts.c, { seed: 1 + Math.floor(Math.random() * 99999) }); changed(); say('A new run with seed ' + ts.c.seed + '.'); });
      timeRow.appendChild(prog.el); timeRow.appendChild(player.el); timeRow.appendChild(newRun);
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'hd2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
      function toScene(){ var b = scene.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ scene.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }

      /* ---------------------------------------------------- geometry */
      var Gm = null;
      function geometry(W, H){
        var phone = W < 760, g = { W: W, H: H, phone: phone }, tab = S.tab;
        if(!phone){ var bw = Math.round(W * 0.55); g.beach = { x: 0, y: 0, w: bw, h: H }; g.book = { x: bw + 12, y: 12, w: W - bw - 24, h: H - 24 }; }
        else { var bh = Math.round(H * 0.54); g.beach = { x: 0, y: 0, w: W, h: bh }; g.book = { x: 8, y: bh + 10, w: W - 16, h: H - bh - 18 }; }
        var B = g.beach;
        // the island: its centre, its smallest and largest radius (x; y is 0.7 of it)
        var mainW = tab === 'flow' ? Math.round(B.w * (phone ? 0.2 : 0.18)) : 0;
        g.main = mainW ? { x: B.x, y: B.y, w: mainW, h: B.h } : null;
        var left = B.x + mainW, room = B.w - mainW;
        g.cx = left + room * (tab === 'flow' ? 0.58 : 0.5); g.cy = B.y + B.h * (tab === 'sel' ? 0.37 : 0.5);
        g.rMax = Math.min(room * (tab === 'flow' ? 0.36 : 0.44), (B.h * (tab === 'sel' ? 0.25 : 0.4)) / 0.7);
        g.rMin = Math.max(34, g.rMax * 0.22);
        g.bs = phone ? 0.95 : 1.15;   // beetle scale
        var bk = g.book; g.plot = { x: bk.x + 64, y: bk.y + 48, w: bk.w - 80, h: bk.h - 48 - 48 };
        return g;
      }
      function radiusOf(i){ var f = i / (SIZES.length - 1); return Gm.rMin + (Gm.rMax - Gm.rMin) * Math.sqrt(f); }
      function sizeIndex(N){ var i = SIZES.indexOf(N); return i < 0 ? 2 : i; }
      function islandR(){ var c = TS().c; return S.tab === 'drift' ? radiusOf(sizeIndex(c.N)) : S.tab === 'flow' ? radiusOf(2) * 1.25 : Gm.rMax; }
      function blob(cx, cy, r, ry, seed){
        var d = '', n = 48;
        for(var i = 0; i <= n; i++){ var a = i / n * Math.PI * 2, k = 1 + 0.06 * Math.sin(3 * a + seed) + 0.04 * Math.sin(5 * a + seed * 2.1) + 0.025 * Math.sin(9 * a + seed);
          d += (i ? 'L' : 'M') + n1(cx + r * k * Math.cos(a)) + ' ' + n1(cy + ry * k * Math.sin(a)); }
        return d + 'Z';
      }

      /* ---------------------------------------------------- drawing: the beach, the beetles, the notebook */
      var bid = 'x', gBack, gBeetles, gBook, gFront, groups = [], gCur = 0, slots = null, slotKey = '';
      function el(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
      function drawStatic(){
        var W = Math.max(300, Math.round(scene.clientWidth || 600)), H = Math.max(300, Math.round(scene.clientHeight || 480));
        Gm = geometry(W, H);
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.innerHTML = '<defs>' + beetleDefs(bid) + '<radialGradient id="hd2-sea-' + bid + '" cx=".5" cy=".5" r=".75"><stop offset="0" class="hd2-sea0"/><stop offset="1" class="hd2-sea1"/></radialGradient>' +
          '<radialGradient id="hd2-sand-' + bid + '" cx=".45" cy=".4" r=".7"><stop offset="0" class="hd2-sand0"/><stop offset="1" class="hd2-sand1"/></radialGradient></defs>' +
          '<g class="hd2-back"></g><g class="hd2-bg0"></g><g class="hd2-bg1"></g><g class="hd2-front"></g><g class="hd2-book"></g>';
        gBack = svg.querySelector('.hd2-back'); groups = [svg.querySelector('.hd2-bg0'), svg.querySelector('.hd2-bg1')]; gFront = svg.querySelector('.hd2-front'); gBook = svg.querySelector('.hd2-book');
        groups.forEach(function(g){ g.style.opacity = 0; }); gCur = 0; shownGen = null; shownKey = ''; bookKey = '';
        drawBeach(); controls(); paint(true);
      }
      function drawBeach(){
        var B = Gm.beach, out = [], tab = S.tab, r = islandR(), ry = r * 0.7;
        out.push('<rect class="hd2-sea" x="' + B.x + '" y="' + B.y + '" width="' + B.w + '" height="' + B.h + '" fill="url(#hd2-sea-' + bid + ')"/>');
        for(var i = 0; i < 5; i++){ var yy = B.y + B.h * (0.12 + i * 0.2); out.push('<path class="hd2-wave" d="M' + n1(B.x + 14 + (i % 2) * 30) + ' ' + n1(yy) + ' q10 -5 20 0 t20 0"/>'); }
        if(Gm.main){ var Mn = Gm.main; out.push('<path class="hd2-mainland" d="M' + Mn.x + ' ' + Mn.y + 'H' + n1(Mn.x + Mn.w * 0.8) + 'Q' + n1(Mn.x + Mn.w * 1.05) + ' ' + n1(Mn.y + Mn.h * 0.3) + ' ' + n1(Mn.x + Mn.w * 0.85) + ' ' + n1(Mn.y + Mn.h * 0.55) + 'T' + n1(Mn.x + Mn.w * 0.9) + ' ' + n1(Mn.y + Mn.h) + 'H' + Mn.x + 'Z"/>'); }
        out.push('<path class="hd2-wet" d="' + blob(Gm.cx, Gm.cy, r + 9, ry + 7, 1.3) + '"/><path class="hd2-sand" fill="url(#hd2-sand-' + bid + ')" d="' + blob(Gm.cx, Gm.cy, r, ry, 1.3) + '"/>');
        if(r > 70){ out.push('<g class="hd2-grass"><path d="M' + n1(Gm.cx - r * 0.55) + ' ' + n1(Gm.cy - ry * 0.45) + 'l-3 -8 M' + n1(Gm.cx - r * 0.55) + ' ' + n1(Gm.cy - ry * 0.45) + 'l1 -10 M' + n1(Gm.cx - r * 0.55) + ' ' + n1(Gm.cy - ry * 0.45) + 'l5 -7"/></g>'); }
        gBack.innerHTML = out.join('');
      }
      /* places for up to 50 beetles inside the island (fixed per island size, so a new generation reshuffles who is where) */
      function slotsFor(n){
        var r = islandR(), key = [Gm.W, Gm.H, S.tab, n1(r), n].join('|');
        if(slots && slotKey === key) return slots;
        var R = M.rng(97), ry = r * 0.7, out = [], d0 = Math.min(26 * Gm.bs, Math.sqrt(Math.PI * r * 0.8 * ry * 0.8 / Math.max(n, 1)) * 0.92), tries = 0;
        while(out.length < n && tries < 6000){
          tries++;
          var a = R() * Math.PI * 2, f = Math.sqrt(R()) * 0.8, x = Gm.cx + Math.cos(a) * r * f, y = Gm.cy + Math.sin(a) * ry * f, dmin = tries > 4000 ? d0 * 0.6 : d0;
          if(Gm.main && x < Gm.main.x + Gm.main.w + 20) continue;
          if(out.every(function(p){ return Math.hypot(p[0] - x, p[1] - y) >= dmin; })) out.push([x, y, R() * 360]);
        }
        slots = out; slotKey = key;
        return out;
      }
      /* the genotype counts of the generation shown (each drawn beetle one adult up to 50, else apportioned to 50) */
      function genCounts(t){
        var r = run(), rep = r.reps[0], tt = Math.min(t, r.c.gens), g = rep.g[tt], n = rep.n[tt];
        if(S.tab === 'mate'){ return { drawn: M.apportion(g, 100), real: null, n: 0, per: 0, share: g }; }
        if(n > 0 && n <= 50) return { drawn: g.map(function(x){ return Math.round(x * n); }), real: g.map(function(x){ return Math.round(x * n); }), n: n, per: 1, share: g };
        if(n > 0) return { drawn: M.apportion(g, 50), real: g.map(function(x){ return Math.round(x * n); }), n: n, per: n / 50, share: g };
        return { drawn: M.apportion(g, 50), real: null, n: 0, per: 0, share: g };
      }
      var shownGen = null, shownKey = '';
      function drawBeetles(t, animate){
        var gc = genCounts(t), list = [], total = gc.drawn[0] + gc.drawn[1] + gc.drawn[2], sl = slotsFor(total), R = M.rng(1000 + t * 7 + TS().c.seed % 997);
        for(var k = 0; k < 3; k++) for(var j = 0; j < gc.drawn[k]; j++) list.push(k);
        list = R.shuffle(list);
        var key = S.tab + '|' + t + '|' + JSON.stringify(TS().c) + '|' + Gm.W;
        if(key === shownKey) return gc;
        shownKey = key;
        var next = groups[1 - gCur], old = groups[gCur], s = Gm.bs * (total > 60 ? 0.8 : 1), out = [];
        list.forEach(function(k, i){ var p = sl[i] || sl[i % sl.length], rot = (p[2] + t * 47 + i * 13) % 360, jx = (R() - 0.5) * 4, jy = (R() - 0.5) * 4;
          out.push('<use class="hd2-b is-' + GENO[k] + '" data-g="' + k + '" href="#hd2-b' + k + '-' + bid + '" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(p[0] + jx) + ' ' + n1(p[1] + jy) + ') rotate(' + n1(rot) + ') scale(' + s + ')"/>'); });
        next.innerHTML = out.join('');
        next.setAttribute('data-gen', t);
        var red = K.reduced();
        if(animate && !red){
          next.style.transition = 'none'; old.style.transition = 'none';
          next.style.opacity = 0; next.style.transform = 'translate(0px, 5px)';
          void next.getBoundingClientRect();
          next.style.transition = 'opacity .16s ease, transform .2s ease'; old.style.transition = 'opacity .14s ease';
          next.style.opacity = 1; next.style.transform = 'translate(0px, 0px)'; old.style.opacity = 0;
          busyUntil = now() + 220;
        } else {
          next.style.transition = 'none'; old.style.transition = 'none'; next.style.opacity = 1; next.style.transform = ''; old.style.opacity = 0;
          if(animate && red) crossfade();
        }
        old.setAttribute('data-gen', '');
        gCur = 1 - gCur; shownGen = t;
        return gc;
      }
      var busyUntil = 0;
      function now(){ return (window.performance && performance.now()) || Date.now(); }
      function crossfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

      /* the beach's words: the size, the key with counts, and per tab the bird, the raft, the relatives */
      function drawFront(t, gc){
        var out = [], B = Gm.beach, tab = S.tab, c = TS().c, fs = Gm.phone ? 12 : 12.5, r = islandR(), ry = r * 0.7;
        // the genotype key: three beetles with their counts (adults), along the bottom of the beach
        var kx = B.x + 12, ky = B.y + B.h - 16, real = gc.real || gc.drawn;
        var keyW = 0, items = GENO.map(function(gn, k){ var txt = gn + ' ' + (gc.real ? real[k] : pct(gc.share[k])); return { gn: gn, k: k, txt: txt, w: 26 + tw(txt, fs, 800) + 12 }; });
        items.forEach(function(it){ keyW += it.w; });
        out.push('<rect class="hd2-keybg" x="' + n1(kx - 6) + '" y="' + n1(ky - 18) + '" width="' + n1(keyW + 6) + '" height="28" rx="14"/>');
        items.forEach(function(it){ out.push('<use href="#hd2-b' + it.k + '-' + bid + '" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(kx + 10) + ' ' + n1(ky - 4) + ') scale(.82)"/><text class="hd2-keyt" x="' + n1(kx + 22) + '" y="' + n1(ky + 1) + '" style="font-size:' + fs + 'px">' + esc(it.txt) + '</text>'); kx += it.w; });
        // the size sign (top left of the beach)
        var sz = tab === 'mate' ? EX.mateSign : c.N > 0 ? ('N ' + gc.n + ' adults' + (gc.per > 1 ? ' · each beetle ' + Math.round(gc.per) : '')) : 'Very large · no drift';
        if(tab !== 'mate' && c.event && gc.n !== c.N) sz = 'N ' + gc.n + ' (' + (c.event.len === 1 ? 'founders' : 'storm') + ')';
        out.push(sign(B.x + (Gm.main ? Gm.main.w + 14 : 12), B.y + 12, sz, fs, 'is-n'));
        // the generation sign (top right of the beach)
        if(tab !== 'mate') out.push(sign(B.x + B.w - 12, B.y + 12, 'Gen ' + t + ' · p ' + F2(run().reps[0].p[Math.min(t, run().c.gens)]), fs, 'is-gen', true));
        if(tab === 'sel'){ out.push(bird()); (Gm.wx || []).forEach(function(w, i){ out.push('<use href="#hd2-b' + i + '-' + bid + '" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(w[0] - 14) + ' ' + n1(w[1]) + ') rotate(-90) scale(1.5)"/>'); }); }
        if(tab === 'flow') out.push(raft(t));
        if(tab === 'mate'){ out.push(pairs()); if(c.F > 0) out.push(ringSign(fs)); }
        gFront.innerHTML = out.join('');
      }
      /* the rings' legend under the size sign: a ring, then "identical by descent" (its right edge also bounds the p knob) */
      function ringBox(fs){ var B = Gm.beach; return { x: B.x + 12, y: B.y + 12 + fs + 18, w: tw(EX.mateRing, fs, 800) + 40, h: fs + 12 }; }
      function ringSign(fs){
        var b = ringBox(fs);
        return '<g class="hd2-sign is-ring"><rect x="' + n1(b.x) + '" y="' + n1(b.y) + '" width="' + n1(b.w) + '" height="' + b.h + '" rx="' + (b.h / 2) + '"/><circle class="hd2-relring" cx="' + n1(b.x + 15) + '" cy="' + n1(b.y + b.h / 2) + '" r="6.5"/><text x="' + n1(b.x + 27) + '" y="' + n1(b.y + fs + 3) + '" style="font-size:' + fs + 'px">' + esc(EX.mateRing) + '</text></g>';
      }
      function sign(x, y, txt, fs, cls, right){
        var w = tw(txt, fs, 800) + 18, X = right ? x - w : x;
        return '<g class="hd2-sign ' + cls + '"><rect x="' + n1(X) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + (fs + 12) + '" rx="' + ((fs + 12) / 2) + '"/><text x="' + n1(X + w / 2) + '" y="' + n1(y + fs + 3) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(txt) + '</text></g>';
      }
      /* a hungry bird circling over the island (selection) */
      function bird(){
        var x = Gm.cx + islandR() * 0.62, y = Gm.cy - islandR() * 0.7 * 0.95, s = Gm.phone ? 0.85 : 1.1;
        return '<g class="hd2-bird" transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + s + ')"><ellipse class="hd2-birdsh" cx="6" cy="28" rx="16" ry="4"/><path class="hd2-wing" d="M-22 -4 Q-10 -16 0 -2 Q10 -16 22 -4 Q10 -8 0 4 Q-10 -8 -22 -4Z"/><ellipse class="hd2-birdb" cx="0" cy="0" rx="5" ry="9"/><path class="hd2-beak" d="M0 -9 l-2 -5 l4 0z"/></g>';
      }
      /* the raft from the mainland, its load the migrants of one generation (as a share of the island) */
      function raft(t){
        var c = TS().c, Mn = Gm.main, x0 = Mn.x + Mn.w + 8, x1 = Gm.cx - islandR() - 18, y = Gm.cy + islandR() * 0.7 * 0.15, f = S.raftF == null ? 1 : S.raftF;
        var x = x0 + (x1 - x0) * f, nm = Math.round(c.m * 20), out = '<g class="hd2-raft" transform="translate(' + n1(x) + ' ' + n1(y) + ')"><rect class="hd2-log" x="-22" y="-12" width="44" height="7" rx="3.5"/><rect class="hd2-log" x="-22" y="-4" width="44" height="7" rx="3.5"/><rect class="hd2-log" x="-22" y="4" width="44" height="7" rx="3.5"/>';
        for(var i = 0; i < Math.min(nm, 6); i++) out += '<use href="#hd2-b' + (i % 3 === 2 ? 2 : i % 3) + '-' + bid + '" class="hd2-mig" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(-15 + (i % 3) * 15) + ' ' + n1(i < 3 ? -6 : 6) + ') scale(.62)"/>';
        out += '</g>';
        // the mainland's own beetles, mixed by its p
        var mp = M.apportion(G.zygotes(c.pm, 0), 9), list = []; for(var k = 0; k < 3; k++) for(var j = 0; j < mp[k]; j++) list.push(k);
        var R = M.rng(5);
        list.forEach(function(k, i){ out += '<use href="#hd2-b' + k + '-' + bid + '" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(Mn.x + 10 + (i % 3) * (Mn.w - 30) / 2 + 10) + ' ' + n1(Mn.y + Mn.h * (0.22 + Math.floor(i / 3) * 0.2)) + ') rotate(' + Math.round(R() * 360) + ') scale(' + Gm.bs * 0.9 + ')"/>'; });
        out += sign(Mn.x + 6, Mn.y + 12, 'Mainland', Gm.phone ? 11.5 : 12, 'is-main');
        return out;
      }
      /* inbreeding: a ring round each beetle whose two copies of the gene are identical by descent (both copied from
         one ancestor's copy). A share F of the beetles, so they are homozygous: AA with chance p, aa with chance q (the
         pF and qF in AA = p²(1 − F) + pF and aa = q²(1 − F) + qF). Review 2026-12-22, must fix 5: F is that chance for
         an individual, not a share of matings, so no pairs are drawn. */
      function pairs(){
        var c = TS().c, g = groups[gCur], byG = [[], [], []], out = '';
        g.querySelectorAll('use').forEach(function(u){ var k = +((u.getAttribute('href') || '').match(/hd2-b(\d)/) || [0, -1])[1], m = u.transform.baseVal.consolidate().matrix; if(byG[k]) byG[k].push([m.e, m.f]); });
        var n = byG[0].length + byG[1].length + byG[2].length, ibd = ibdCounts(n, c.F, c.p0, byG);
        [0, 2].forEach(function(k){ for(var i = 0; i < ibd[k]; i++){ var a = byG[k][i]; out += '<circle class="hd2-relring" cx="' + n1(a[0]) + '" cy="' + n1(a[1]) + '" r="' + n1(13 * Gm.bs + 2) + '"/>'; } });
        return '<g class="hd2-rels">' + out + '</g>';
      }
      /* how many of the n beetles drawn are identical by descent: round(nF), split AA : aa as p : q, never more than drawn */
      function ibdCounts(n, Fv, p, byG){
        var tot = Math.round(n * Fv), a = Math.min(byG[0].length, Math.round(tot * p)), b = Math.min(byG[2].length, tot - a);
        return [a, 0, b];
      }
      /* the field notebook: p over the generations, ten islands faint and island 1 bold, to the generation shown */
      /* the notebook is built once per setting (grid, whole lines under a clip); a new generation only moves the
         clip's edge, the cursor, island 1's dot and its label (perf: Watch it redraws ten times a second) */
      var bookKey = '', bk = null;
      function drawBook(t){
        var b = Gm.book, out = [], fs = Gm.phone ? 12 : 12.5, tab = S.tab;
        var px0 = Gm.plot.x, py0 = Gm.plot.y, pw = Gm.plot.w, ph = Gm.plot.h;
        if(tab === 'mate'){ bookKey = ''; out.push('<rect class="hd2-booksh" x="' + n1(b.x + 3) + '" y="' + n1(b.y + 4) + '" width="' + n1(b.w) + '" height="' + n1(b.h) + '" rx="10"/><rect class="hd2-page" x="' + n1(b.x) + '" y="' + n1(b.y) + '" width="' + n1(b.w) + '" height="' + n1(b.h) + '" rx="10"/>'); return mateBook(out, fs); }
        var r = run(), tt = Math.min(t, r.c.gens), X0 = function(k){ return px0 + pw * k / GENS; }, Y0 = function(p){ return py0 + ph * (1 - p); };
        var key = [tab, JSON.stringify(r.c), Gm.W, Gm.H].join('|');
        if(key !== bookKey || !gBook.querySelector('.hd2-clipr')){
          bookKey = key;
          out.push('<rect class="hd2-booksh" x="' + n1(b.x + 3) + '" y="' + n1(b.y + 4) + '" width="' + n1(b.w) + '" height="' + n1(b.h) + '" rx="10"/><rect class="hd2-page" x="' + n1(b.x) + '" y="' + n1(b.y) + '" width="' + n1(b.w) + '" height="' + n1(b.h) + '" rx="10"/>');
          out.push('<text class="hd2-btitle" x="' + n1(b.x + 14) + '" y="' + n1(b.y + 24) + '" style="font-size:' + (fs + 1) + 'px">' + esc(EX.bookTitle) + '</text>');
          for(var v = 0; v <= 1.0001; v += 0.1){ var y = py0 + ph * (1 - v), major = Math.abs(v * 10 % 5) < 1e-6 || Math.abs(v * 10 % 5 - 5) < 1e-6; out.push('<line class="hd2-' + (major ? 'major' : 'minor') + '" x1="' + n1(px0) + '" x2="' + n1(px0 + pw) + '" y1="' + n1(y) + '" y2="' + n1(y) + '"/>'); if(major) out.push('<text class="hd2-tick" x="' + n1(px0 - 16) + '" y="' + n1(y + 4) + '" text-anchor="end" style="font-size:' + fs + 'px">' + v.toFixed(1) + '</text>'); }
          for(var gx = 0; gx <= GENS; gx += 10){ var X = px0 + pw * gx / GENS, maj = gx % 50 === 0; out.push('<line class="hd2-' + (maj ? 'major' : 'minor') + '" y1="' + n1(py0) + '" y2="' + n1(py0 + ph) + '" x1="' + n1(X) + '" x2="' + n1(X) + '"/>'); if(maj) out.push('<text class="hd2-tick" x="' + n1(X) + '" y="' + n1(py0 + ph + 16) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + gx + '</text>'); }
          out.push('<line class="hd2-axis" x1="' + n1(px0) + '" x2="' + n1(px0 + pw) + '" y1="' + n1(py0 + ph) + '" y2="' + n1(py0 + ph) + '"/><line class="hd2-axis" x1="' + n1(px0) + '" x2="' + n1(px0) + '" y1="' + n1(py0) + '" y2="' + n1(py0 + ph) + '"/>');
          out.push('<text class="hd2-axn" x="' + n1(px0 + pw / 2) + '" y="' + n1(b.y + b.h - 10) + '" text-anchor="middle" style="font-size:' + fs + 'px">Generation</text>');
          out.push('<text class="hd2-axn is-p" transform="translate(' + n1(b.x + 15) + ' ' + n1(py0 + ph / 2) + ') rotate(-90)" text-anchor="middle" style="font-size:' + fs + 'px">p, frequency of A</text>');
          if(tab === 'flow'){ var yp = Y0(r.c.pm); out.push('<line class="hd2-mainp" x1="' + n1(px0) + '" x2="' + n1(px0 + pw) + '" y1="' + n1(yp) + '" y2="' + n1(yp) + '"/>'); }
          var cid = 'hd2-clip-' + bid;
          out.push('<clipPath id="' + cid + '"><rect class="hd2-clipr" x="' + n1(px0 - 6) + '" y="' + n1(py0 - 6) + '" width="0" height="' + n1(ph + 12) + '"/></clipPath><g clip-path="url(#' + cid + ')">');
          r.reps.forEach(function(rep, i){ if(i === 0) return; out.push('<path class="hd2-rep" d="' + linePath(rep.p, r.c.gens, X0, Y0) + '"/>'); if(rep.end != null) out.push('<circle class="hd2-end" cx="' + n1(X0(rep.end)) + '" cy="' + n1(Y0(rep.p[rep.end])) + '" r="2.6"/>'); });
          out.push('<path class="hd2-p" d="' + linePath(r.reps[0].p, r.c.gens, X0, Y0) + '"/></g>');
          out.push('<line class="hd2-cur"/><circle class="hd2-pdot" r="4.5"/><text class="hd2-plab" style="font-size:' + fs + 'px"></text>');
          gBook.innerHTML = out.join('');
          bk = { clip: gBook.querySelector('.hd2-clipr'), cur: gBook.querySelector('.hd2-cur'), dot: gBook.querySelector('.hd2-pdot'), lab: gBook.querySelector('.hd2-plab') };
        }
        // the generation shown: the lines up to it, a cursor and island 1's p
        var r0 = r.reps[0], cx = X0(tt), cy = Y0(r0.p[tt]);
        bk.clip.setAttribute('width', n1(cx - px0 + 6 + (tt >= r.c.gens ? 6 : 0.5)));
        bk.cur.setAttribute('x1', n1(cx)); bk.cur.setAttribute('x2', n1(cx)); bk.cur.setAttribute('y1', n1(py0)); bk.cur.setAttribute('y2', n1(py0 + ph));
        bk.dot.setAttribute('cx', n1(cx)); bk.dot.setAttribute('cy', n1(cy));
        var e0 = endMark(r0, tt), lbl = e0 ? (e0.p === 1 ? 'A fixed' : 'A lost') + ' at ' + e0.at : 'p ' + F2(r0.p[tt]);
        var lw = tw(lbl, fs, 800), lx = cx + 8 + lw > px0 + pw ? cx - 8 - lw : cx + 8, ly = clamp(cy + (cy < py0 + 24 ? 18 : -9), py0 + 14, py0 + ph - 6);
        // clear of island 1's own line (review 2026-12-22: at 390 the bold line ran through "p 0.88"): above the line's
        // highest point under the label, or below its lowest, whichever fits
        var k0 = Math.max(0, Math.floor((lx - px0) / pw * GENS) - 1), k1 = Math.min(tt, Math.ceil((lx + lw - px0) / pw * GENS) + 1);
        if(k1 >= k0){ var hiP = -1, loP = 2; for(var kk = k0; kk <= k1; kk++){ hiP = Math.max(hiP, r0.p[kk]); loP = Math.min(loP, r0.p[kk]); }
          var above = Y0(hiP) - 7, below = Y0(loP) + fs + 5;
          if(above - fs >= py0 - 2) ly = above; else if(below <= py0 + ph - 2) ly = below; }
        bk.lab.setAttribute('x', n1(lx)); bk.lab.setAttribute('y', n1(ly)); if(bk.lab.textContent !== lbl) bk.lab.textContent = lbl;
      }
      function linePath(ps, tt, X, Y){ var d = ''; for(var k = 0; k <= tt; k++) d += (k ? 'L' : 'M') + n1(X(k)) + ' ' + n1(Y(ps[k])); return d; }
      function endMark(rep, tt){ return rep.end != null && rep.end <= tt ? { at: rep.end, p: rep.p[rep.end] } : null; }
      function mateBook(out, fs){
        var b = Gm.book, c = TS().c, p = c.p0, z = genCounts(0).share, hw = G.zygotes(p, 0), P0 = Gm.plot;
        out.push('<text class="hd2-btitle" x="' + n1(b.x + 14) + '" y="' + n1(b.y + 24) + '" style="font-size:' + (fs + 1) + 'px">' + esc(EX.mateTitle) + '</text>');
        for(var v = 0; v <= 1.0001; v += 0.1){ var y = P0.y + P0.h * (1 - v), major = Math.round(v * 10) % 5 === 0; out.push('<line class="hd2-' + (major ? 'major' : 'minor') + '" x1="' + n1(P0.x) + '" x2="' + n1(P0.x + P0.w) + '" y1="' + n1(y) + '" y2="' + n1(y) + '"/>'); if(major) out.push('<text class="hd2-tick" x="' + n1(P0.x - 6) + '" y="' + n1(y + 4) + '" text-anchor="end" style="font-size:' + fs + 'px">' + Math.round(v * 100) + '%</text>'); }
        out.push('<line class="hd2-axis" x1="' + n1(P0.x) + '" x2="' + n1(P0.x + P0.w) + '" y1="' + n1(P0.y + P0.h) + '" y2="' + n1(P0.y + P0.h) + '"/><line class="hd2-axis" x1="' + n1(P0.x) + '" x2="' + n1(P0.x) + '" y1="' + n1(P0.y) + '" y2="' + n1(P0.y + P0.h) + '"/>');
        var bw = P0.w / 3 * 0.5;
        GENO.forEach(function(gn, k){
          var x = P0.x + P0.w * (k + 0.5) / 3, h = P0.h * z[k], yh = P0.y + P0.h * (1 - hw[k]);
          out.push('<rect class="hd2-gbar is-' + gn + '" x="' + n1(x - bw / 2) + '" y="' + n1(P0.y + P0.h - h) + '" width="' + n1(bw) + '" height="' + n1(h) + '" rx="2"/>');
          out.push('<line class="hd2-hw" x1="' + n1(x - bw / 2 - 6) + '" x2="' + n1(x + bw / 2 + 6) + '" y1="' + n1(yh) + '" y2="' + n1(yh) + '"/>');
          out.push('<text class="hd2-tick" x="' + n1(x) + '" y="' + n1(P0.y + P0.h + 16) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + gn + ' ' + pct(z[k]) + '</text>');
        });
        out.push('<text class="hd2-axn" x="' + n1(P0.x + P0.w / 2) + '" y="' + n1(b.y + b.h - 10) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(EX.mateKey) + '</text>');
        out.push('<text class="hd2-axn is-p" transform="translate(' + n1(b.x + 15) + ' ' + n1(P0.y + P0.h / 2) + ') rotate(-90)" text-anchor="middle" style="font-size:' + fs + 'px">Share of beetles</text>');
        gBook.innerHTML = out.join('');
      }

      /* ---------------------------------------------------- the controls on the picture */
      var shore = null, wH = [], mH = null, fH = null, pH = null, pmH = null, chips = [];
      function controls(){
        [shore, mH, fH, pH, pmH].concat(wH).forEach(function(x){ if(x) x.el.remove(); }); wH = []; shore = mH = fH = pH = pmH = null;
        chips.forEach(function(b){ b.remove(); }); chips = [];
        var tab = S.tab, c = TS().c, k = layer.scale();
        if(tab === 'drift'){
          var y = Gm.cy, x0 = Gm.cx + Gm.rMin, x1 = Gm.cx + Gm.rMax;
          shore = K.drag(layer, { key: 'apbio-hwd-shore', chip: false, label: 'Island size: adults per generation', min: 0, max: SIZES.length - 1, step: 1, value: sizeIndex(c.N), track: [x0, y, x1, y],
            valuetext: function(v){ var n = SIZES[v]; return n ? n + ' adults per generation' : 'very large (no drift)'; }, tag: function(v){ var n = SIZES[v]; return n ? 'N ' + n : 'Very large'; }, tagSide: 'down',
            onInput: function(v){ hideCue(true); tourDid('main'); S.took = false; setC({ N: SIZES[v] }); } });
          shore.el.classList.add('hd2-shore');
          placeShore();
          chip('Storm', 'Storm: 5 adults for 2 generations, from generation 30', function(){ setC({ event: c2().event && c2().event.len === 2 ? null : { gen: 30, size: 5, len: 2 } }); }, function(){ var e = c2().event; return !!(e && e.len === 2); });
          chip('Founders', 'Founders: 5 beetles start a new island at generation 30', function(){ setC({ event: c2().event && c2().event.len === 1 ? null : { gen: 30, size: 5, len: 1 } }); }, function(){ var e = c2().event; return !!(e && e.len === 1); });
        }
        if(tab === 'sel'){
          var B = Gm.beach, gap = Math.min(150, B.w * 0.28), bx = Gm.cx - gap, yb = B.y + B.h - 52, ht = Math.min(84, B.h * 0.17);
          Gm.wx = [];
          GENO.forEach(function(gn, i){
            var x = bx + i * gap; Gm.wx.push([x, yb, ht]);
            wH.push(K.drag(layer, { key: i === 2 ? 'apbio-hwd-fit' : null, chip: false, label: gn + ' survival (fitness)', min: 0, max: 1, step: 0.05, value: c.w[i], track: [x + 10, yb, x + 10, yb - ht], quiet: i !== 2,
              valuetext: function(v){ return gn + ' fitness ' + F2(v); }, tag: function(v){ return Gm.phone ? F2(v) : gn + ' ' + F2(v); }, tagSide: 'right',
              onInput: function(v){ hideCue(true); tourDid('main'); S.took = false; var w = c2().w.slice(); w[i] = v; setC({ w: w }); } }));
          });
          chip('Lethal aa', 'Preset: aa leave no offspring (fitness 1, 1, 0)', function(){ setC({ w: [1, 1, 0], p0: 0.5 }); syncW(); }, function(){ var w = c2().w; return w[0] === 1 && w[1] === 1 && w[2] === 0; });
          chip('Aa best', 'Preset: heterozygote advantage (fitness 0.8, 1, 0.6), starting at p 0.1', function(){ setC({ w: [0.8, 1, 0.6], p0: 0.1 }); syncW(); }, function(){ var w = c2().w; return w[0] === 0.8 && w[1] === 1 && w[2] === 0.6; });
        }
        if(tab === 'flow'){
          var Mn = Gm.main, xa = Mn.x + Mn.w + 14, xb = Gm.cx - islandR() - 14, yy = Math.max(Gm.beach.y + 72, Gm.cy - islandR() * 0.7 - 30);
          mH = K.drag(layer, { key: 'apbio-hwd-raft', label: 'Migrants: share of the island gene pool each generation', min: 0, max: 0.5, step: 0.01, value: c.m, track: [xa, yy, Math.max(xa + 80, xb), yy],
            valuetext: function(v){ return Math.round(v * 100) + ' percent migrants each generation'; }, tag: function(v){ return Math.round(v * 100) + '% migrants'; }, tagSide: 'down', chip: false,
            onInput: function(v){ hideCue(true); tourDid('main'); S.took = false; setC({ m: v }); } });
          pmH = K.drag(layer, { label: 'The mainland p', min: 0, max: 1, step: 0.05, value: c.pm, quiet: true, track: [Mn.x + Mn.w * 0.62, Mn.y + Mn.h - 60, Mn.x + Mn.w * 0.62, Mn.y + Mn.h * 0.5],
            valuetext: function(v){ return 'mainland p ' + F2(v); }, tag: function(v){ return 'p ' + F2(v); }, tagSide: 'right', onInput: function(v){ hideCue(true); S.took = false; setC({ pm: v }); } });
        }
        if(tab === 'mate'){
          // on a phone the knob sits higher, so its tag and the first-visit "Drag" pill clear the genotype key (review 2026-12-22)
          var B2 = Gm.beach, yf = B2.y + B2.h - (Gm.phone ? 92 : 50);
          fH = K.drag(layer, { key: 'apbio-hwd-F', label: 'Inbreeding (F): the chance that a beetle\'s two copies are identical by descent', min: 0, max: 1, step: 0.05, value: c.F, track: [B2.x + B2.w * 0.3, yf, B2.x + B2.w * 0.86, yf],
            valuetext: function(v){ return 'Inbreeding F ' + F2(v) + ': each beetle\'s two copies are identical by descent with chance ' + F2(v); }, tag: function(v){ return 'F ' + F2(v); }, tagSide: 'up',
            onInput: function(v){ hideCue(true); tourDid('main'); setC({ F: v }); } });
        }
        // the starting p, a quiet knob on the notebook's p axis at generation 0 (on Mating: the one p)
        var P0 = Gm.plot;
        pH = K.drag(layer, { label: tab === 'mate' ? 'p, the frequency of A' : 'Starting p, the frequency of A', min: 0.05, max: 0.95, step: 0.05, value: c.p0, quiet: true,
          track: tab === 'mate' ? [Math.max(Gm.beach.x + Gm.beach.w * 0.4, ringBox(Gm.phone ? 12 : 12.5).x + ringBox(Gm.phone ? 12 : 12.5).w + 34), Gm.beach.y + 26, Gm.beach.x + Gm.beach.w * 0.86, Gm.beach.y + 26] : [P0.x, P0.y + P0.h * 0.95, P0.x, P0.y + P0.h * 0.05],
          valuetext: function(v){ return 'p ' + F2(v); }, tag: tab === 'mate' ? function(v){ return 'p ' + F2(v); } : null, tagSide: 'down', onInput: function(v){ hideCue(true); S.took = false; setC({ p0: v }); } });
        pH.el.classList.add('hd2-pknob');
        paintChips();
      }
      function c2(){ return TS().c; }
      function syncW(){ wH.forEach(function(h, i){ h.value(c2().w[i]); }); }
      function placeShore(){ if(!shore) return; }
      function chip(txt, aria, fn, on){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tk2-btn is-sm hd2-chip'; b.textContent = txt; b.setAttribute('aria-label', aria); b._on = on;
        b.addEventListener('click', function(){ hideCue(true); S.took = false; fn(); paintChips(); });
        layer.el.appendChild(b); chips.push(b);
      }
      function paintChips(){
        var k = layer.scale(), B = Gm.beach, x = (B.x + B.w - 10) * k, y = (B.y + 46) * k;
        chips.forEach(function(b){ b.setAttribute('aria-pressed', String(!!b._on())); b.style.top = y + 'px'; b.style.right = ((Gm.W - (B.x + B.w - 10)) * k) + 'px'; b.style.left = 'auto'; y += 40; });
      }

      /* ---------------------------------------------------- changes */
      function setC(o){ var ts = TS(); ts.c = Object.assign({}, ts.c, o); changed(); }
      function changed(){
        var ts = TS();
        player.stop();
        ts.t = S.tab === 'mate' ? 0 : GENS; prog.value(ts.t);
        if(S.tab === 'drift' && shore){ slots = null; drawBeach(); shore.value(sizeIndex(ts.c.N)); }
        if(S.tab === 'flow' && mH){ mH.value(ts.c.m); pmH.value(ts.c.pm); }
        if(S.tab === 'mate' && fH) fH.value(ts.c.F);
        if(pH) pH.value(ts.c.p0);
        paint(true); refHtml(); paintChips();
      }
      function setGen(v, playing){ var ts = TS(); ts.t = clamp(Math.round(v), 0, GENS); if(!playing) ts.tf = null; prog.value(ts.t); paint(true, playing); if(!playing) refSoon(); }
      var refT = 0;
      function refSoon(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }   // "?" follows the generation shown (review lesson: help sheets follow the current state)
      function setTab(v){
        player.stop(); S.tab = v; S.took = false; slots = null; shownKey = '';
        head.purpose(EX.purpose[v]);
        timeRow.hidden = v === 'mate';
        prog.value(TS().t);
        crossfade(); drawStatic(); refHtml();
      }

      /* ---------------------------------------------------- paint: beetles, words, notebook, cause line (one generation) */
      function paint(animate, playing){
        if(!Gm) return;
        var ts = TS(), t = S.tab === 'mate' ? 0 : ts.t;
        if(S.tab === 'flow') S.raftF = playing ? 0.15 + 0.85 * ((now() / 600) % 1) : 1;
        var gc = drawBeetles(t, animate);
        drawFront(t, gc || genCounts(t)); drawBook(t); causeLine(t);
        prog.name('Generation ' + t);
        svg.setAttribute('aria-label', sceneWords(t));
      }
      function sceneWords(t){
        var gc = genCounts(t), r = run(), p = r.reps[0].p[Math.min(t, r.c.gens)];
        return EX.tabs[S.tab] + ': a beach with ' + (gc.drawn[0] + gc.drawn[1] + gc.drawn[2]) + ' beetles drawn (' + GENO.map(function(g, k){ return gc.drawn[k] + ' ' + g; }).join(', ') + ') at generation ' + t + ', p ' + F2(p) + '. A notebook beside it plots p over ' + GENS + ' generations for ' + r.reps.length + ' islands.';
      }
      /* the cause line: read from the generation shown */
      function lostBy(t){ var r = run(); return r.reps.filter(function(rep){ return rep.end != null && rep.end <= t; }).length; }
      function causeLine(t){
        var ts = TS(), c = ts.c, r = run(), r0 = r.reps[0], tt = Math.min(t, r.c.gens), p = r0.p[tt], parts = [], tab = S.tab, lost = lostBy(tt);
        if(tab === 'drift'){
          if(c.N > 0){
            var nNow = r0.n[tt] || c.N;
            parts.push({ t: (c.event && r0.n[tt] !== c.N ? (c.event.len === 1 ? nNow + ' founders' : 'storm: ' + nNow + ' adults') : 'N ' + c.N), role: 'n' });
            parts.push({ t: 2 * nNow + ' gene copies drawn', role: 'chance' });
            parts.push(tt === 0 ? { t: 'all start at p ' + F2(c.p0), role: 'p' } : lost ? { t: lost + ' of ' + REPS + ' islands lost an allele', role: 'p' } : { t: 'p wanders', role: 'p' });
            if(tt > 0 && !lost) parts.push({ t: 'p ' + F2(p) + ' now', role: 'res' });
          } else parts.push({ t: 'Very large island', role: 'n' }, { t: 'chance evens out', role: 'chance' }, { t: 'p stays ' + F2(c.p0), role: 'p' });
        } else if(tab === 'sel'){
          var w = c.w, lo = Math.min.apply(null, w), hi = Math.max.apply(null, w), wi = w.indexOf(lo);
          if(hi - lo < 1e-9) parts.push({ t: 'All survive alike', role: 'sel' }, { t: 'no selection', role: 'chance' }, { t: 'p ' + F2(p) + (tt ? ' by gen ' + tt : ''), role: 'p' });
          else if(w[1] > w[0] && w[1] > w[2]) parts.push({ t: 'Aa survive best', role: 'sel' }, { t: 'both alleles kept', role: 'chance' }, { t: tt ? 'q ' + F2(1 - p) + ' by gen ' + tt : 'q starts ' + F2(1 - c.p0), role: 'p' });
          else {
            // who survives worst, and which allele that removes; the direction is read from the run itself
            var lows = GENO.filter(function(gn, k){ return Math.abs(w[k] - lo) < 1e-9; }), set = lows.join(' and ');
            var against = set === 'aa' || set === 'Aa and aa' ? 'a' : set === 'AA' || set === 'AA and Aa' ? 'A' : null;
            parts.push({ t: set + ' survive ' + F2(lo), role: 'sel' }, { t: against ? 'fewer ' + against + ' copies passed on' : 'Aa removed: one allele wins', role: 'chance' });
            var nm = against === 'A' ? 'p' : 'q', q0 = nm === 'q' ? 1 - r0.p[0] : r0.p[0], qt = nm === 'q' ? 1 - p : p;
            // review 2026-12-22: selection alone never takes the last copies (a rare recessive hides in Aa); once island 1's
            // line has ended, the last copies went by chance, so say that instead of "falls to 0.00"
            var e1 = endMark(r0, tt);
            parts.push(tt === 0 ? { t: nm + ' starts ' + F2(q0), role: 'p' } : e1 ? { t: (e1.p === 1 ? 'a' : 'A') + ' lost by chance at gen ' + e1.at, role: 'p' } : { t: nm + ' ' + (qt < q0 - 0.005 ? 'falls' : qt > q0 + 0.005 ? 'rises' : 'holds') + ' to ' + F2(qt) + ' by gen ' + tt, role: 'p' });
          }
        } else if(tab === 'flow'){
          if(c.m > 0) parts.push({ t: Math.round(c.m * 100) + '% migrants', role: 'mig' }, { t: 'pulled toward ' + F2(c.pm), role: 'chance' });
          else parts.push({ t: 'No migrants', role: 'mig' }, { t: 'drift alone', role: 'chance' });
          parts.push(tt === 0 ? { t: 'all start at p ' + F2(c.p0), role: 'p' } : { t: lost + ' of ' + REPS + ' islands lost an allele', role: 'p' });
        } else {
          var dz = genCounts(0).share, hw = G.zygotes(c.p0, 0);
          // review 2026-12-22: "F 0.50 → Aa 25%, not 50% → p stays 0.50"; at F 0 there is nothing to compare ("not 50%" dropped)
          parts.push({ t: 'F ' + F2(c.F), role: 'rel' }, { t: c.F > 0 ? 'Aa ' + pct(dz[1]) + ', not ' + pct(hw[1]) : 'Aa ' + pct(dz[1]) + ', as Hardy-Weinberg', role: 'chance' }, { t: 'p stays ' + F2(c.p0), role: 'p' });
        }
        if(S.took && tt === GENS && tab !== 'mate'){ cause.take(EX.takeaway[tab]); return; }
        cause.set(parts);
      }

      /* ---------------------------------------------------- the cue and Show me how */
      var cueBelow = (window.innerWidth || 1024) < 800;   // a phone: below the knob (room to slide sideways); wider: left of it, over the island, clear of the notebook
      var cue = K.cue(layer, { key: 'apbio-hwd', text: EX.cue, side: cueBelow ? 'below' : 'left', at: function(){ return Gm ? (cueBelow ? [Gm.cx + radiusOf(sizeIndex(c2().N)), Gm.cy + 18] : [Gm.cx + radiusOf(sizeIndex(c2().N)) - 18, Gm.cy]) : [0, 0]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-hwd', label: 'Show me how', steps: [
        { id: 'main', text: EX.tour.main, target: function(){ var h = shore || wH[2] || mH || fH; return h ? h.el.querySelector('.tk2-knob') : scene; } },
        { id: 'time', text: EX.tour.time, target: function(){ return S.tab === 'mate' ? scene : prog.input; } },
        { id: 'new', text: EX.tour.newRun, target: function(){ return S.tab === 'mate' ? pH.el.querySelector('.tk2-knob') : newRun; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec hd2-ref';
      function refHtml(){
        var ts = TS(), c = ts.c, r = run(), t = Math.min(ts.t, r.c.gens), r0 = r.reps[0], g = r0.g[t], n = r0.n[t], p = r0.p[t];
        var html = '<p class="hd2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
        html += '<h3 class="ls-title-l">This setting</h3><p class="bt-small">' + esc(settingWords(c)) + ' Seed ' + c.seed + ' (New run picks another).</p>';
        if(S.tab !== 'mate'){
          html += T.dataTable(['Island', 'p at generation ' + t, 'Fate by generation ' + GENS], r.reps.map(function(rep, i){ return [String(i + 1), F2(rep.p[t]), rep.fate === 'fixed' ? 'A fixed at ' + rep.end : rep.fate === 'lost' ? 'A lost at ' + rep.end : 'both alleles'];}), 'The ten islands of this run');
          html += '<h3 class="ls-title-l">Four island sizes, the same start and seed</h3><div class="hd2-cmp">' + [10, 50, 200, 1000].map(function(N){ return miniPlot(Object.assign({}, c, { N: N, event: null }), 'N = ' + N); }).join('') + '</div>';
        }
        html += '<h3 class="ls-title-l">Genotypes against Hardy-Weinberg, generation ' + t + ', island 1</h3>' + chiBlock(g, n, p) + '<h3 class="ls-title-l">How this model works</h3>' + data.howItWorks + '<p class="bt-small">' + esc(EX.refNote) + '</p>';
        ref.innerHTML = html;
      }
      function settingWords(c){
        var f = [c.N > 0 ? c.N + ' adults per generation' : 'a very large population (no drift)', 'starting p ' + F2(c.p0)];
        if(c.w[0] !== 1 || c.w[1] !== 1 || c.w[2] !== 1) f.push('fitness AA ' + F2(c.w[0]) + ', Aa ' + F2(c.w[1]) + ', aa ' + F2(c.w[2]));
        if(c.m) f.push(Math.round(c.m * 100) + '% migrants each generation with p ' + F2(c.pm));
        if(c.F) f.push('F ' + F2(c.F));
        if(c.event) f.push(c.event.len === 1 ? c.event.size + ' founders at generation ' + c.event.gen : 'a storm leaves ' + c.event.size + ' adults for ' + c.event.len + ' generations from generation ' + c.event.gen);
        return f.join('; ') + '.';
      }
      function miniPlot(c, title){
        var s2 = sim(c), W = 220, H = 150, L = 30, R = 8, Tp = 34, B = 20, pw = W - L - R, ph = H - Tp - B, out = [];
        var X = function(k){ return L + pw * k / c.gens; }, Y = function(v){ return Tp + ph * (1 - v); };
        out.push('<text class="hd2-mt" x="6" y="14">' + esc(title) + '</text><text class="hd2-mf" x="6" y="28">' + (s2.fates.fixed + s2.fates.lost) + ' of ' + c.reps + ' lost an allele</text>');
        [0, 0.5, 1].forEach(function(v){ out.push('<line class="hd2-major" x1="' + L + '" x2="' + (L + pw) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="hd2-tick" x="' + (L - 4) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>'); });
        s2.reps.forEach(function(r){ out.push('<path class="hd2-rep is-mini" d="' + r.p.map(function(v, k){ return (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('') + '"/>'); });
        return '<svg class="hd2-mini" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title + ': ' + (s2.fates.fixed + s2.fates.lost) + ' of ' + c.reps + ' islands lost or fixed an allele in ' + c.gens + ' generations.') + '">' + out.join('') + '</svg>';
      }
      function chiBlock(g, n, p){
        var hw = G.zygotes(p, 0), rows = GENO.map(function(k, i){ return [k, F2(g[i]), F2(hw[i])]; });
        var html = T.dataTable(['Genotype', 'Observed', 'Hardy-Weinberg (p², 2pq, q²)'], rows, 'Genotype frequencies, p = ' + T.F(p, 3));
        if(!(n > 0)) return html + '<p class="bt-small">A very large population: no chance, so the genotypes are exactly the frequencies the mating rule gives (with F above 0, fewer Aa than Hardy-Weinberg).</p>';
        var x = G.chi(g, n);
        if(x.chi2 == null) return html + '<p class="bt-small">One allele is fixed, so every beetle has the same genotype and there is nothing to test.</p>';
        var dec = function(rj){ return rj ? 'significant: reject Hardy-Weinberg' : 'not significant: consistent with Hardy-Weinberg'; };
        return html + '<p class="bt-small">χ² = ' + T.F(x.chi2, 2) + ' from ' + x.n + ' adults. With 2 degrees of freedom (critical value ' + T.F(x.crit2, 2) + ') the difference is ' + dec(x.reject2) + '; with 1 (critical value ' + T.F(x.crit1, 2) + '), ' + dec(x.reject1) + '.' + (x.reject1 === x.reject2 ? '' : ' The two rules disagree here, so say which one you used.') + (x.small ? ' At least one expected count is below 5, so the test is unreliable.' : '') + '</p>';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ================================================ Test yourself: Guess N (the old part, same ids) */
      var gq = { n: 0, seed: 1 + Math.floor(Math.random() * 99999), cur: null };
      var gStage = document.createElement('div'); gStage.className = 'hd2 hd2-guess';
      var gDock = document.createElement('div'); gDock.className = 'hd2-gdock';
      var CHOICES = [10, 30, 100, 1000];   // 30 added (review 2026-12-22, depth): clear cut by how many islands lost an allele
      function gNew(){
        var R = M.rng(gq.seed + 7919 * gq.n); gq.n++;
        var N = CHOICES[(gq.n + R.int(0, 3)) % 4], c, s2;
        /* only clear-cut draws (each holds in about 90% of runs, 400 seeds each, 2026-12-22): N = 10, at least 7 of 8
           islands lost an allele by generation 60; N = 30, 2 to 6; N = 100, at most 1 with the final p spread (SD) over
           0.15; N = 1000, none, with SD under 0.10. Any other draw is redrawn. */
        for(var tries = 0; tries < 60; tries++){
          c = cfgOf({ p0: 0.5, N: N, gens: 60, reps: 8, seed: R.int(1, 99999) });
          s2 = G.simulate(c);
          var ps = s2.reps.map(function(r){ return r.p[60]; }), mu = M.mean(ps), sdv = Math.sqrt(M.mean(ps.map(function(x){ return (x - mu) * (x - mu); }))), nl = s2.fates.fixed + s2.fates.lost;
          if((N === 10 && nl >= 7) || (N === 30 && nl >= 2 && nl <= 6) || (N === 100 && nl <= 1 && sdv > 0.15) || (N === 1000 && nl === 0 && sdv < 0.1)) break;
        }
        gq.cur = { N: N, s: s2, done: false };
        gPaint();
        if(ctx.studio){ ctx.studio.done(false, 'quiz'); ctx.studio.task({ kicker: 'Population ' + gq.n, title: 'How many adults does each island have?', todo: 'Eight islands, all starting at p = 0.50, only chance acting. Read how far the lines spread, then count the islands that lost an allele.' }, 'quiz'); }
      }
      function gPaint(){
        var cu = gq.cur, W = Math.max(300, Math.min(760, (gStage.clientWidth || 640) - 8)), H = Math.round(clamp(W * 0.55, 230, 400)), L = 48, Tp = 18, B = 42, R = 14, pw = W - L - R, ph = H - Tp - B, out = [];
        var X = function(k){ return L + pw * k / 60; }, Y = function(v){ return Tp + ph * (1 - v); };
        out.push('<rect class="hd2-page" x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="10"/>');
        for(var v = 0; v <= 1.0001; v += 0.1){ var maj = Math.round(v * 10) % 5 === 0; out.push('<line class="hd2-' + (maj ? 'major' : 'minor') + '" x1="' + L + '" x2="' + (L + pw) + '" y1="' + n1(Y(v)) + '" y2="' + n1(Y(v)) + '"/>' + (maj ? '<text class="hd2-tick" x="' + (L - 6) + '" y="' + n1(Y(v) + 4) + '" text-anchor="end">' + v.toFixed(1) + '</text>' : '')); }
        for(var k = 0; k <= 60; k += 10) out.push('<line class="hd2-minor" y1="' + Tp + '" y2="' + (Tp + ph) + '" x1="' + n1(X(k)) + '" x2="' + n1(X(k)) + '"/><text class="hd2-tick" x="' + n1(X(k)) + '" y="' + (Tp + ph + 16) + '" text-anchor="middle">' + k + '</text>');
        out.push('<line class="hd2-axis" x1="' + L + '" x2="' + (L + pw) + '" y1="' + (Tp + ph) + '" y2="' + (Tp + ph) + '"/><line class="hd2-axis" x1="' + L + '" x2="' + L + '" y1="' + Tp + '" y2="' + (Tp + ph) + '"/>');
        cu.s.reps.forEach(function(r){ out.push('<path class="hd2-p is-guess" d="' + r.p.map(function(p, i){ return (i ? 'L' : 'M') + n1(X(i)) + ' ' + n1(Y(p)); }).join('') + '"/>'); });
        // a dot where each line ends (an allele fixed or lost), nudged inward when two end at the same place, so they can be counted
        var dots = [];
        cu.s.reps.forEach(function(r){ if(r.end == null) return; var x = X(r.end), top = r.p[r.end] === 1, y = Y(top ? 1 : 0), k = 0; while(dots.some(function(d){ return Math.abs(d[0] - x) < 8 && Math.abs(d[1] - y) < 8; }) && k < 8){ y += top ? 8 : -8; k++; } dots.push([x, y]); out.push('<circle class="hd2-end is-guess" cx="' + n1(x) + '" cy="' + n1(y) + '" r="4"/>'); });
        out.push('<text class="hd2-axn" x="' + n1(L + pw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">Generation</text><text class="hd2-axn is-p" transform="translate(14 ' + n1(Tp + ph / 2) + ') rotate(-90)" text-anchor="middle">p, frequency of A</text>');
        gStage.innerHTML = '<figure class="hd2-gfig"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc('p over 60 generations in 8 islands of a hidden size, all starting at 0.50. Final p values: ' + cu.s.reps.map(function(r){ return F2(r.p[60]); }).join(', ') + '.') + '">' + out.join('') + '</svg><figcaption class="bt-small">Eight islands of the same hidden size, each starting at p = 0.50. No selection, migration or mutation: only chance acts. A dot marks a line that reached 0 or 1.</figcaption></figure>';
        var id = T.nid('hwg');
        /* a second question on the same run (review 2026-12-22, depth): read the fates off the graph, then explain them by N */
        gDock.innerHTML = '<fieldset class="hd2-ask"><legend>Each island has…</legend>' + CHOICES.map(function(n, i){ return '<div class="bt-radio"><input type="radio" name="' + id + '" id="' + id + i + '" value="' + n + '"><label for="' + id + i + '">' + n + ' adults</label></div>'; }).join('') + '</fieldset>' +
          '<div class="hd2-lostq"><label for="' + id + 'L">How many of the 8 islands lost an allele (p reached 0 or 1) by generation 60?</label><input type="text" inputmode="numeric" id="' + id + 'L" class="hd2-lostin" autocomplete="off"></div>' +
          '<div class="bt-buttons"><button type="button" class="btn-press sm" data-g="check">Check</button></div><div class="hd2-gfb" role="status" aria-live="polite"></div>';
        gDock.querySelector('[data-g="check"]').addEventListener('click', gCheck);
      }
      function gCheck(){
        var cu = gq.cur, a = gDock.querySelector('input:checked'), fb = gDock.querySelector('.hd2-gfb');
        if(cu.done) return;
        var li = gDock.querySelector('.hd2-lostin'), lv = li ? String(li.value).trim() : '';
        if(!a){ fb.textContent = 'Pick a size first.'; return; }
        if(!/^\d+$/.test(lv)){ fb.textContent = 'Type how many islands lost an allele (0 to 8).'; return; }
        cu.done = true;
        gDock.querySelectorAll('input,button').forEach(function(x){ x.disabled = true; });
        var ok = +a.value === cu.N, f = cu.s.fates, N = cu.N, nl = f.fixed + f.lost, okL = +lv === nl;
        var why = N === 10 ? 'With only 20 gene copies a generation, chance swings p widely: ' + (f.fixed + f.lost) + ' of 8 islands already lost or fixed an allele.' : N === 30 ? 'With 60 gene copies a generation the lines spread fast: some islands (' + (f.fixed + f.lost) + ' of 8 here) lost an allele within 60 generations, but not all.' : N === 100 ? 'With 200 gene copies a generation the lines wander, but most keep both alleles for 60 generations; they spread apart steadily.' : 'With 2,000 gene copies a generation, chance mostly cancels out: the lines stay close to 0.50 and none lose an allele. Drift is weakest in large populations.';
        T.record(SLUG, [{ id: SLUG + ':guess-n' + N + ':a', correct: ok, topic: data.topic, level: 'analyze', diff: 2, group: 'guess' }, { id: SLUG + ':guess-lost:a', correct: okL, topic: data.topic, level: 'apply', diff: 1, group: 'guess' }]);
        T.event('apbio-tool-question', { tool: SLUG, correct: ok && okL });
        var lostWhy = (okL ? 'Right: ' : 'Count the dots: ') + nl + ' of 8 islands lost an allele by generation 60.';
        fb.innerHTML = '<p><span class="bio-mark ' + (ok ? 'ok">Right' : 'no">Not quite') + '</span> N = ' + N + '.</p><p><span class="bio-mark ' + (okL ? 'ok">Right' : 'no">Not quite') + '</span> ' + esc(lostWhy) + '</p>';
        if(ctx.studio){
          var both = ok && okL;
          ctx.studio.task(null, 'quiz');
          ctx.studio.done({ kicker: both ? 'Right' : ok || okL ? 'One of two' : 'Not quite', tone: both ? 'good' : 'bad', title: esc('Each island had ' + N + ' adults; ' + nl + ' of 8 lost an allele.'), text: esc(why) + (window.LevlReport ? ' ' + T.report(SLUG + ':guess-n' + N) : ''),
            next: { label: 'Next population', onClick: function(){ gNew(); } }, links: [] }, 'quiz');
        }
      }

      /* ================================================ Test yourself: Predict the population (kind hwd), its picture */
      function hwdStage(host, s){
        var x = s.input, done = s.phase === 'checked', W = Math.max(300, Math.min(700, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 600) - 8)), H = W < 460 ? 200 : 220, out = [], fs = W < 460 ? 12 : 13;
        out.push('<rect class="hd2-sea" x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="url(#hd2-sea-p)"/>');
        var ask = x.ask, cy = H * 0.52;
        function isl(cx, r, n, mix){ var o = '<path class="hd2-wet" d="' + blob(cx, cy, r + 7, r * 0.7 + 6, 2) + '"/><path class="hd2-sand" fill="url(#hd2-sand-p)" d="' + blob(cx, cy, r, r * 0.7, 2) + '"/>'; var R = M.rng(11), cnt = M.apportion(mix, n), list = []; for(var k = 0; k < 3; k++) for(var j = 0; j < cnt[k]; j++) list.push(k); list = R.shuffle(list);
          list.forEach(function(k, i){ var a = i * 2.39996, f = Math.sqrt((i + 0.5) / n) * 0.78; o += '<use href="#hd2-b' + k + '-p" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(cx + Math.cos(a) * r * f) + ' ' + n1(cy + Math.sin(a) * r * 0.7 * f) + ') rotate(' + Math.round(R() * 360) + ')"/>'; }); return o; }
        function tag(xx, yy, t2, anchor){ return '<text class="hd2-ptag" x="' + n1(xx) + '" y="' + n1(yy) + '" text-anchor="' + (anchor || 'middle') + '" style="font-size:' + fs + 'px">' + esc(t2) + '</text>'; }
        if(ask === 'sel' || ask === 'het'){
          var wv = ask === 'sel' ? x.wv : [1 - x.s, 1, 1 - x.t];
          GENO.forEach(function(gn, k){ var cx = W * (0.2 + k * 0.3), bh = 70 * wv[k];
            out.push('<use href="#hd2-b' + k + '-p" x="-12" y="-9" width="24" height="18" transform="translate(' + n1(cx) + ' ' + n1(H * 0.3) + ') scale(2)"/>');
            out.push('<rect class="hd2-wtrack" x="' + n1(cx - 30) + '" y="' + n1(H * 0.55) + '" width="60" height="14" rx="7"/><rect class="hd2-wbar" x="' + n1(cx - 30) + '" y="' + n1(H * 0.55) + '" width="' + n1(60 * wv[k]) + '" height="14" rx="7"/>');
            out.push(tag(cx, H * 0.55 + 36, gn + ' fitness ' + F2(wv[k]))); });
          if(done && ask === 'sel') out.push(tag(W / 2, H - 12, 'q goes from ' + F2(1 - x.p) + ' to ' + F2(s.sol.parts[0].answer)));
          if(done && ask === 'het') out.push(tag(W / 2, H - 12, 'settles at q = ' + T.F(s.sol.parts[0].answer, 3)));
        } else if(ask === 'flow'){
          out.push('<path class="hd2-mainland" d="M0 0H' + n1(W * 0.2) + 'Q' + n1(W * 0.26) + ' ' + n1(H * 0.5) + ' ' + n1(W * 0.2) + ' ' + H + 'H0Z"/>');
          out.push(isl(W * 0.66, Math.min(90, W * 0.2), 14, G.zygotes(x.p, 0)));
          out.push('<g class="hd2-raft" transform="translate(' + n1(W * 0.36) + ' ' + n1(cy) + ')"><rect class="hd2-log" x="-22" y="-12" width="44" height="7" rx="3.5"/><rect class="hd2-log" x="-22" y="-4" width="44" height="7" rx="3.5"/><rect class="hd2-log" x="-22" y="4" width="44" height="7" rx="3.5"/></g>');
          out.push(tag(W * 0.1, 22, cap(x.source)), tag(W * 0.1, 40, 'p ' + F2(x.pm)), tag(W * 0.36, cy + 34, Math.round(x.m * 100) + '% migrants'), tag(W * 0.66, 22, 'p ' + F2(x.p) + (done ? ' → ' + T.F(s.sol.parts[1].answer, 3) + ' after ' + x.t + ' gen.' : '')));
        } else if(ask === 'mate'){
          out.push(isl(W * 0.5, Math.min(110, W * 0.26), 20, G.zygotes(x.p, x.F)));
          out.push(tag(W / 2, 22, 'p ' + F2(x.p) + ', F ' + F2(x.F) + (done ? ': Aa ' + T.F(s.sol.parts[0].answer, 3) : '')));
        } else if(ask === 'found'){
          out.push(isl(W * 0.7, Math.min(80, W * 0.18), 10, G.zygotes(1 - x.q, 0)));
          out.push('<g class="hd2-raft" transform="translate(' + n1(W * 0.28) + ' ' + n1(cy) + ')"><rect class="hd2-log" x="-30" y="-12" width="60" height="7" rx="3.5"/><rect class="hd2-log" x="-30" y="-4" width="60" height="7" rx="3.5"/><rect class="hd2-log" x="-30" y="4" width="60" height="7" rx="3.5"/></g>');
          out.push(tag(W * 0.7, 22, 'Source: q ' + F2(x.q)), tag(W * 0.28, cy + 36, x.n + ' founders, ' + 2 * x.n + ' gene copies'));
          if(done) out.push(tag(W / 2, H - 12, 'No a among them: chance ' + T.F(s.sol.parts[0].answer, 3)));
        } else {
          out.push(isl(W * 0.5, Math.min(110, W * 0.26), 18, [0.3, 0.45, 0.25]));
          if(done) out.push(tag(W / 2, 22, s.sol.parts[0].options[s.sol.parts[0].correct]));
        }
        host.innerHTML = '<figure class="hd2-pfig"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label) + '"><defs>' + beetleDefs('p') +
          '<radialGradient id="hd2-sea-p" cx=".5" cy=".5" r=".75"><stop offset="0" class="hd2-sea0"/><stop offset="1" class="hd2-sea1"/></radialGradient><radialGradient id="hd2-sand-p" cx=".45" cy=".4" r=".7"><stop offset="0" class="hd2-sand0"/><stop offset="1" class="hd2-sand1"/></radialGradient></defs>' + out.join('') + '</svg></figure>';
      }
      function cap(s2){ return String(s2).charAt(0).toUpperCase() + String(s2).slice(1); }

      /* ---------------------------------------------------- the two modes */
      function shown(mode, part){
        S.mode = mode;
        if(mode !== 'explore'){ hideCue(false); player.stop(); if(tour.active()) tour.stop(); }
        if(mode === 'quiz' && part === 'guess') setTimeout(function(){ if(!gq.cur) gNew(); else { gPaint(); if(!gq.cur.done && ctx.studio) ctx.studio.task({ kicker: 'Population ' + gq.n, title: 'How many adults does each island have?', todo: 'Eight islands, all starting at p = 0.50, only chance acting. Read how far the lines spread, then count the islands that lost an allele.' }, 'quiz'); } }, 30);
        if(mode !== 'explore') return;
        setTimeout(function(){ drawStatic(); if(!tour.active()) cue.show(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Predict the population',
        parts: [{ value: 'practice', label: 'Predict the population', practice: true }, { value: 'guess', label: 'Guess N', dock: gDock, stage: gStage, task: { kicker: 'Guess N', title: 'How many adults does each island have?', todo: 'Read how far the lines spread, then count the islands that lost an allele.' } }],
        onShow: function(m, p){ shown(m, p); } };
      refHtml();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      T.skillTool(app, { contexts: data.practice.contexts }, { slug: SLUG, kind: 'hwd', stage: hwdStage, pickLabel: 'Predict the population', pickSub: '' });

      // test hooks (scripts/tools-v2/bio-hardy-weinberg-drift-sweep.mjs reads the drawn state through them)
      window.__hd = { S: S, G: function(){ return Gm; }, setTab: function(v){ setTab(v); }, setC: setC, setGen: function(v){ player.stop(); setGen(v); }, run: run, genCounts: genCounts, lostBy: lostBy, player: player, prog: prog, cause: cause,
        drawnCounts: function(){ var g = groups[gCur], c = [0, 0, 0]; g.querySelectorAll('use').forEach(function(u){ c[+u.getAttribute('data-g')]++; }); return { counts: c, gen: g.getAttribute('data-gen') }; },
        busy: function(){ return player.playing() || now() < busyUntil; } };
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && scene.clientWidth){ drawStatic(); if(cue.active()) cue.place(); } }, 60); }).observe(scene); }
      setTimeout(function(){ drawStatic(); }, 0);
      document.addEventListener('visibilitychange', function(){ if(document.hidden) player.stop(); });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/hardy-weinberg-drift.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
