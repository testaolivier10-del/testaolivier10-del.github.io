/* Population growth, tools v2 (docs/tools-v2-bio-population-growth-brief.md; the standard: docs/tools-v2-standard.md),
   on the shared kit (assets/course/tool-kit2.js) through the course adapter ApBioTools.studioKit2. The model is
   ApBioMath.population (bio-tool-math.js: the formula sheet's dN/dt = r_max N and dN/dt = r_max N (K − N)/K in steps of
   0.1 year); the questions, the mini FRQ, the practice contexts and Explore's words are data
   (bio/data/tools/population-growth.json).

   THE ONE IDEA: a population grows fast while there is room, then slows as it nears what its habitat can feed (K).
   Three tabs, one idea each: "No limit" (exponential, the J), "Carrying capacity" (logistic, the S), "Fastest growth"
   (dN/dt is largest at N = K/2).

   EXPLORE: a meadow at the edge of a wood, one drawn rabbit for every 10. The fence is K: its place is linear in K, so
   more meadow means more grass and more rabbits. The grass thins as N nears K. THE MAIN CONTROL is on the picture: how
   many each rabbit adds a year (No limit), the fence (Carrying capacity), the dot on the hump (Fastest growth). Quiet:
   the starting size on the graph's axis, how many each rabbit adds. Hard winter (removes half, whatever the density)
   and Drought (halves K) are two buttons beside the time bar. Everything shown is read from the model at the year drawn.
   TEST YOURSELF: "Solve population problems" (kind pop in bio-skill-problems.js) and the questions with the mini FRQ
   (unchanged). One colour per idea: N rabbit brown, K green, each rabbit's share gold, the winter blue, the drought
   orange. Reduced motion: rabbits appear at once. */
(function(){
  'use strict';
  var SLUG = 'population-growth';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function n1(v){ return (+v).toFixed(1); }
  function int(v){ return Math.round(v).toLocaleString('en-US'); }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(String(t)).width; }
  var PER = 10, POOL = 130, KMAX = 1000, YTOP = 1200, STOP = 1000, WINTER = 14, DROUGHT = 20, END = { exp: 20, log: 30 };

  /* the rabbit, one cached picture (a data URI) shared by every rabbit drawn: a hundred of them repaint cheaply */
  function sprite(fur, edge){
    var f = ' fill="' + fur + '" stroke="' + edge + '" stroke-width=".7"';
    return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -16 30 26" width="90" height="78"><ellipse cx="0" cy="8.3" rx="12" ry="1.6" fill="#17300B" opacity=".25"/>' +
      '<circle cx="-11.6" cy="1.6" r="2.9" fill="#FFFDF8" stroke="#D8CDBB" stroke-width=".5"/><ellipse' + f + ' cx="3" cy="3.2" rx="7" ry="4.8"/><ellipse' + f + ' cx="-4" cy="1.8" rx="7.8" ry="6.4"/>' +
      '<path d="M-9 6.4a5.6 5.6 0 0 1 9.4-4.2" fill="none" stroke="' + edge + '" stroke-width=".9" opacity=".7"/><ellipse' + f + ' cx="-4" cy="8" rx="4.6" ry="1.5"/><ellipse' + f + ' cx="7" cy="8" rx="3" ry="1.3"/>' +
      '<ellipse' + f + ' cx="6.2" cy="-9.4" rx="1.9" ry="5.4" transform="rotate(-20 6.2 -9.4)"/><ellipse' + f + ' cx="9" cy="-9.8" rx="1.9" ry="5.4" transform="rotate(4 9 -9.8)"/><ellipse cx="9" cy="-9.6" rx=".8" ry="3.8" transform="rotate(4 9 -9.6)" fill="#F0B9A6"/>' +
      '<circle' + f + ' cx="9" cy="-2.2" r="4.4"/><circle cx="10.4" cy="-3" r=".95" fill="#1E1510"/><circle cx="13.2" cy="-1.6" r=".7" fill="#7A3E34"/></svg>');
  }
  var ADULT = sprite('#A9774A', '#7C5230'), YOUNG = sprite('#E2A94F', '#A8741E');

  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, Pop = M.population, EX = data.explore;
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="pg-q"><h2 id="pg-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');
      var S = { tab: 'exp', mode: 'explore', r: 0.5, K: 500, N0: 10, N: 250, winter: false, drought: false, took: false, t: { exp: 6, log: 12 } };
      var cache = { key: '', sim: null };
      function sim(){
        var c = S.tab === 'exp' ? { model: 'exp', N0: 10, r: S.r, K: S.K, dt: 0.1, tEnd: END.exp, nMax: STOP }
          : { model: 'log', N0: S.N0, r: S.r, K: S.K, dt: 0.1, tEnd: END.log, disasters: S.winter ? [{ t: WINTER, f: 0.5 }] : [], kChange: S.drought ? { t: DROUGHT, K: S.K / 2 } : null };
        var k = JSON.stringify(c); if(cache.key !== k){ cache.key = k; cache.sim = Pop.simulate(c); } return cache.sim;
      }
      function lastT(){ var p = sim().points; return p[p.length - 1].t; }
      /* what is shown now: everything on screen is read from this */
      function cur(){
        if(S.tab === 'half') return { t: null, N: S.N, K: S.K, dNdt: Pop.rate('log', S.r, S.K, S.N), perCap: Pop.perCap('log', S.r, S.K, S.N), pre: null };
        return Pop.at(sim(), Math.min(S.t[S.tab], lastT()));
      }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'pg2';
      var tabs = K.tabs({ label: 'Which idea', items: ['exp', 'log', 'half'].map(function(t){ return { value: t, label: EX.tabs[t], short: EX.tabsShort[t] }; }), value: 'exp', onChange: function(v){ setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.exp, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var scene = document.createElement('div'); scene.className = 'pg2-scene';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pg2-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('data-ls-text', 'keep');
      scene.appendChild(svg);
      // the animals (and the snow and the signs) are their own svg over the land, for the same reason
      var svgA = document.createElementNS(NS, 'svg'); svgA.setAttribute('class', 'pg2-svg pg2-gsvg'); svgA.setAttribute('aria-hidden', 'true'); svgA.setAttribute('data-ls-text', 'keep'); scene.appendChild(svgA);
      // the graph is its own svg: a moving cursor never repaints the meadow, and a hopping rabbit never repaints the graph
      var svg2 = document.createElementNS(NS, 'svg'); svg2.setAttribute('class', 'pg2-svg pg2-gsvg'); svg2.setAttribute('aria-hidden', 'true'); svg2.setAttribute('data-ls-text', 'keep');
      scene.appendChild(svg2); stage.appendChild(scene);
      var layer = K.layer(scene);
      var timeRow = document.createElement('div'); timeRow.className = 'pg2-time';
      // one time bar per tab (20 years, 30 years): a bar's length is fixed when it is made
      function bar(tab){ return K.progress({ label: 'Year', min: 0, max: END[tab], step: 1, value: S.t[tab], big: true, valuetext: function(v){ return 'Year ' + Math.round(v); },
        onStart: function(){ touch('time'); player.stop(); }, onInput: function(v){ setT(v); } }); }
      var bars = { exp: bar('exp'), log: bar('log') }, prog = bars.exp;
      bars.log.el.hidden = true;
      var player = K.player({ min: 0, max: 100, speed: function(){ return S.tab === 'exp' ? 2.6 : 4; }, labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again' },
        get: function(){ return S.t[S.tab] >= lastT() - 1e-9 ? 100 : S.t[S.tab]; },
        set: function(v){ if(v >= lastT()){ player.stop(); finish(); } else setT(v, true); },
        before: function(){ touch('time'); toScene(); }, onEnd: function(){ finish(); } });
      player.el.classList.add('is-sm');
      function finish(){ S.took = true; setT(lastT(), true); }
      function toggle(txt, key, aria){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tk2-btn is-sm pg2-ev is-' + key; b.textContent = txt; b.setAttribute('aria-label', aria); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function(){ touch('more'); player.stop(); S[key] = !S[key]; b.setAttribute('aria-pressed', String(S[key])); S.t.log = key === 'winter' ? WINTER + 0.4 : DROUGHT + 2; if(!S[key]) S.t.log = Math.min(S.t.log, END.log); changed(); say(S[key] ? aria : txt + ' off'); });
        return b;
      }
      var bWinter = toggle('Hard winter', 'winter', 'Hard winter in year ' + WINTER + ': half of the rabbits die, at any density'), bDry = toggle('Drought', 'drought', 'Drought from year ' + DROUGHT + ': the meadow feeds half as many');
      [bars.exp.el, bars.log.el, player.el, bWinter, bDry].forEach(function(e){ timeRow.appendChild(e); });
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'pg2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
      function toScene(){ var b = scene.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ scene.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }
      function touch(id){ if(cue && cue.active()) cue.hide(true); S.took = false; if(tour && tour.active()) tour.did(id); }

      /* ---------------------------------------------------- geometry */
      var Gm = null;
      function geometry(W, H){
        var phone = W < 760, g = { W: W, H: H, phone: phone, fs: phone ? 12 : 13 };
        if(!phone){ var bw = Math.round(W * 0.56); g.B = { x: 0, y: 0, w: bw, h: H }; g.C = { x: bw + 14, y: 12, w: W - bw - 26, h: H - 24 }; }
        else { var bh = Math.round(H * (S.tab === 'half' ? 0.43 : 0.5)); g.B = { x: 0, y: 0, w: W, h: bh }; g.C = { x: 8, y: bh + 8, w: W - 16, h: H - bh - 16 }; }
        g.hz = Math.round(g.B.h * (phone ? 0.27 : 0.25)); g.bank = g.B.h - (S.tab === 'half' ? 34 : phone ? 50 : 62); g.slant = phone ? 12 : 22;
        var C = g.C, L = 56, R = 16;
        if(S.tab === 'half'){
          var ph = (C.h - 40 - 46 - 52) / 2;
          g.P = { x: C.x + L, y: C.y + 40, w: C.w - L - R, h: ph + ph * 0.24 }; g.P2 = { x: C.x + L, y: g.P.y + g.P.h + 40, w: C.w - L - R, h: ph - ph * 0.24 };
        } else g.P = { x: C.x + L, y: C.y + 46, w: C.w - L - R, h: C.h - 46 - 52 };
        return g;
      }
      function fenceX(k){ return Gm.B.x + (Gm.B.w - 22 - Gm.slant) * k / KMAX; }        // the fence's middle
      function fenceAt(k, y){ return fenceX(k) + Gm.slant * (2 * (y - Gm.hz) / (Gm.bank - Gm.hz) - 1); }

      function el(tag, cls){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); return e; }
      var gScene, gRabs, gSigns, gCard, grass, dry, snow, tuftG, rabs = [], ctl = {};
      function drawStatic(){
        lastSet = {}; var W = Math.max(300, Math.round(scene.clientWidth || 600)), H = Math.max(300, Math.round(scene.clientHeight || 480));
        Gm = geometry(W, H); cardKey = ''; drawnN = -1;
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg2.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svgA.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.innerHTML = '<defs><linearGradient id="pg2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pg2-sky0"/><stop offset="1" class="pg2-sky1"/></linearGradient>' +
          '<linearGradient id="pg2-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pg2-gr0"/><stop offset="1" class="pg2-gr1"/></linearGradient>' +
          '<linearGradient id="pg2-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pg2-soil0"/><stop offset="1" class="pg2-soil1"/></linearGradient>' +
          '<clipPath id="pg2-land"><rect x="' + Gm.B.x + '" y="0" width="' + Gm.B.w + '" height="' + Gm.B.h + '"/></clipPath><clipPath id="pg2-past"><path/></clipPath></defs>' +
          '<g class="pg2-land" clip-path="url(#pg2-land)"></g><g class="pg2-fence"></g><g class="pg2-front"></g>';
        svgA.innerHTML = '<g class="pg2-rabs"></g><g class="pg2-snowing"></g><g class="pg2-signs"></g>';
        svg2.innerHTML = '<defs><clipPath id="pg2-gone"><rect/></clipPath><clipPath id="pg2-plot"><rect x="' + n1(Gm.P.x) + '" y="' + n1(Gm.P.y - 1) + '" width="' + n1(Gm.P.w + 1) + '" height="' + n1(Gm.P.h + 2) + '"/></clipPath>' + '</defs><g class="pg2-card"></g>';
        gScene = svg.querySelector('.pg2-land'); gRabs = svgA.querySelector('.pg2-rabs'); gSigns = svgA.querySelector('.pg2-signs'); gCard = svg2.querySelector('.pg2-card');
        drawLand(); makeRabbits(); controls(); placeFence(); paint(true);
      }
      function drawLand(){
        var B = Gm.B, hz = Gm.hz, bk = Gm.bank, o = [], R = M.rng(41), i, x, y, h;
        o.push('<rect x="' + B.x + '" y="' + B.y + '" width="' + B.w + '" height="' + (hz + 2) + '" fill="url(#pg2-sky)"/>');
        // the wood: far hills, then two rows of trees along the meadow's far edge
        o.push('<path class="pg2-hill" d="M0 ' + hz + 'V' + n1(hz * 0.66) + 'Q' + n1(B.w * 0.2) + ' ' + n1(hz * 0.4) + ' ' + n1(B.w * 0.45) + ' ' + n1(hz * 0.66) + 'T' + B.w + ' ' + n1(hz * 0.58) + 'V' + hz + 'Z"/>');
        for(var row = 0; row < 2; row++) for(x = row * 9 - 6; x < B.w + 12; x += 15 + R() * 9){
          h = hz * (row ? 0.3 + R() * 0.12 : 0.36 + R() * 0.14);
          if(R() > 0.45) o.push('<path class="pg2-tree' + row + '" d="M' + n1(x) + ' ' + hz + 'l' + n1(-h * 0.3) + ' 0L' + n1(x) + ' ' + n1(hz - h) + 'l' + n1(h * 0.3) + ' ' + n1(h) + 'Z"/>');
          else o.push('<ellipse class="pg2-tree' + row + '" cx="' + n1(x) + '" cy="' + n1(hz - h * 0.52) + '" rx="' + n1(h * 0.34) + '" ry="' + n1(h * 0.5) + '"/>');
        }
        // the ploughed field beyond the fence, then the meadow
        o.push('<rect x="' + B.x + '" y="' + hz + '" width="' + B.w + '" height="' + (B.h - hz) + '" fill="url(#pg2-soil)"/>');
        for(i = -8; i < 26; i++) o.push('<path class="pg2-furrow" d="M' + n1(B.w * (0.3 + i * 0.035)) + ' ' + hz + 'L' + n1(B.w * (0.3 + i * 0.035) + (i - 6) * 14) + ' ' + bk + '"/>');
        o.push('<g clip-path="url(#pg2-past)"><rect class="pg2-meadow" x="' + B.x + '" y="' + hz + '" width="' + B.w + '" height="' + (B.h - hz) + '" fill="url(#pg2-gr)"/><rect class="pg2-bare" x="' + B.x + '" y="' + hz + '" width="' + B.w + '" height="' + (B.h - hz) + '"/><rect class="pg2-dry" x="' + B.x + '" y="' + hz + '" width="' + B.w + '" height="' + (B.h - hz) + '"/><g class="pg2-tufts">');
        var nT = Gm.phone ? 60 : 110;
        for(i = 0; i < nT; i++){
          var u = (0.5 + i * 0.7548776662) % 1, v = (0.5 + i * 0.5698402910) % 1, sc = 0.7 + v * 0.7; x = 6 + u * (B.w - 12); y = hz + 14 + v * (bk - hz - 14);
          o.push('<path class="pg2-tuft" transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + n1(sc) + ')" d="M-3.6 0Q-5 -6 -6.4 -8Q-3 -6 -1.6 0ZM-1.6 0Q-1 -8 0 -12Q1.2 -7 1.4 0ZM1.2 0Q3 -6 6.4 -9Q5 -4 3.6 0Z' + '"/>');
          if(i % 9 === 0) o.push('<circle class="pg2-flower" cx="' + n1(x + 7) + '" cy="' + n1(y - 8 * sc) + '" r="' + n1(1.8 * sc) + '"/>');
        }
        o.push('</g><rect class="pg2-snow" x="' + B.x + '" y="' + hz + '" width="' + B.w + '" height="' + (B.h - hz) + '"/></g>');
        gScene.innerHTML = o.join('');
        grass = gScene.querySelector('.pg2-bare'); dry = gScene.querySelector('.pg2-dry'); snow = gScene.querySelector('.pg2-snow'); tuftG = gScene.querySelector('.pg2-tufts');
        // falling snow (shown in the winter's year)
        var f = ''; for(i = 0; i < 46; i++) f += '<circle cx="' + n1(((i * 0.7549) % 1) * B.w) + '" cy="' + n1(((i * 0.5698) % 1) * bk) + '" r="' + n1(1.4 + (i % 3) * 0.7) + '"/>';
        svgA.querySelector('.pg2-snowing').innerHTML = f;
        // the near bank: a doe and her young beside "how many each rabbit adds"
        var bankH = B.h - bk, out = '<path class="pg2-bank" d="M0 ' + (bk + 5) + 'Q' + n1(B.w * 0.25) + ' ' + (bk - 3) + ' ' + n1(B.w * 0.5) + ' ' + (bk + 3) + 'T' + B.w + ' ' + bk + 'V' + B.h + 'H0Z"/>';
        out += '<g class="pg2-family"></g>';
        svg.querySelector('.pg2-front').innerHTML = out;
        Gm.family = { x: 28, y: bk + bankH * 0.55 };
      }
      /* the rabbits: a pool of elements in a fixed order, well spread for any count; the first n are shown */
      function makeRabbits(){
        gRabs.textContent = ''; rabs = [];
        var ord = [];
        for(var i = 0; i < POOL + 30; i++){
          var g = el('g', 'pg2-r'), u = el('image');
          u.setAttribute('href', ADULT); u.setAttribute('x', -15); u.setAttribute('y', -16); u.setAttribute('width', 30); u.setAttribute('height', 26);
          g.appendChild(u);
          rabs.push({ g: g, u: u, a: (0.31 + i * 0.7548776662) % 1, b: (0.17 + i * 0.5698402910) % 1, flip: (i * 7) % 5 < 2, on: false, kit: false });
          ord.push(rabs[i]);
        }
        ord.sort(function(p, q){ return p.b - q.b; }).forEach(function(p){ gRabs.appendChild(p.g); });
      }
      function placeRabbits(){
        var y0 = Gm.hz + 17, y1 = Gm.bank - 8, s0 = Gm.phone ? 0.62 : clamp(Math.min(Gm.B.w / 620, Gm.B.h / 440), 0.95, 1.7) * 0.9;   // bigger rabbits on a bigger meadow
        rabs.forEach(function(p){
          var y = y0 + p.b * (y1 - y0), xr = S.tab === 'exp' ? Gm.B.w - 14 : fenceAt(S.K, y) - 13, s = s0 * (0.82 + 0.36 * p.b), x = 12 + p.a * (xr - 12);
          p.x = x; p.y = y;
          p.g.setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (p.flip ? -s : s).toFixed(2) + ' ' + s.toFixed(2) + ')');
        });
      }
      var drawnN = -1, drawnKits = 0;
      function showRabbits(n, kits){
        n = clamp(n, 0, POOL); kits = clamp(kits, 0, rabs.length - n);
        if(n === drawnN && kits === drawnKits) return;
        drawnN = n; drawnKits = kits;
        rabs.forEach(function(p, i){
          var on = i < n + kits, kit = on && i >= n;
          if(on !== p.on){ p.on = on; p.g.classList.toggle('is-on', on); }
          if(kit !== p.kit){ p.kit = kit; p.g.classList.toggle('is-kit', kit); p.u.setAttribute('href', kit ? YOUNG : ADULT); }
        });
      }
      function placeFence(){
        var hz = Gm.hz, bk = Gm.bank, W = Gm.B.w, clip = svg.querySelector('#pg2-past path'), gF = svg.querySelector('.pg2-fence');
        if(S.tab === 'exp'){ clip.setAttribute('d', 'M0 ' + hz + 'H' + W + 'V' + Gm.B.h + 'H0Z'); gF.innerHTML = ''; }
        else {
          var xa = fenceAt(S.K, hz), xb = fenceAt(S.K, bk + 6), o = [], top = [], low = [], n = 7;
          clip.setAttribute('d', 'M0 ' + hz + 'H' + n1(xa) + 'L' + n1(xb) + ' ' + n1(bk + 6) + 'V' + Gm.B.h + 'H0Z');
          for(var i = 0; i <= n; i++){ var f = Math.pow(i / n, 1.35), y = hz + 2 + f * (bk + 4 - hz), x = fenceAt(S.K, y), h = 12 + f * (Gm.phone ? 12 : 18); top.push(n1(x) + ' ' + n1(y - h * 0.82)); low.push(n1(x) + ' ' + n1(y - h * 0.4)); o.push('<path class="pg2-post" style="stroke-width:' + n1(2.4 + f * 2.4) + 'px" d="M' + n1(x) + ' ' + n1(y) + 'v' + n1(-h) + '"/>'); }
          var back = '<path class="pg2-rail" d="M0 ' + (hz - 7) + 'H' + n1(xa) + 'M0 ' + (hz - 3) + 'H' + n1(xa) + '"/>'; for(var bx = 8; bx < xa - 6; bx += 26) back += '<path class="pg2-post" style="stroke-width:2px" d="M' + bx + ' ' + (hz + 1) + 'v-11"/>';
          gF.innerHTML = back + '<path class="pg2-rail is-near" d="M' + top.join('L') + 'M' + low.join('L') + '"/>' + o.join('');
        }
        placeRabbits();
      }
      function family(){
        // a doe and more young beside her as each rabbit adds more
        var g = svg.querySelector('.pg2-family'); if(!g) return;
        if(S.tab === 'half'){ g.innerHTML = ''; return; }
        var k = Math.max(1, Math.round(S.r * 3)), F = Gm.family, s = Gm.phone ? 0.9 : 1.15, o = '<image href="' + ADULT + '" x="-15" y="-16" width="30" height="26" transform="translate(' + F.x + ' ' + n1(F.y) + ') scale(' + s + ')"/>';
        for(var i = 0; i < k; i++) o += '<image href="' + YOUNG + '" x="-15" y="-16" width="30" height="26" transform="translate(' + n1(F.x + 26 * s + i * 14 * s) + ' ' + n1(F.y + 4 * s) + ') scale(' + n1(s * 0.55) + ')"/>';
        g.innerHTML = o;
      }

      /* ---------------------------------------------------- the controls on the picture */
      function controls(){
        Object.keys(ctl).forEach(function(k){ ctl[k].el.remove(); }); ctl = {};
        var B = Gm.B, bk = Gm.bank, mid = Gm.hz + (bk - Gm.hz) * 0.5, tab = S.tab;
        if(tab !== 'half'){
          var y = bk + (B.h - bk) * (Gm.phone ? 0.68 : 0.7), xR = B.w - (Gm.phone ? 26 : 34), x0 = Math.max(Gm.phone ? 128 : 160, B.w * 0.48);
          ctl.r = K.drag(layer, { key: 'apbio-pg-r', label: 'How many each rabbit adds a year with nothing in short supply (r max)', min: 0.1, max: 1, step: 0.05, value: S.r, quiet: tab !== 'exp', chip: false, track: [x0, y, xR, y],
            valuetext: function(v){ return 'each rabbit adds ' + T.F(v, 2) + ' a year with nothing in short supply'; }, tag: function(v){ return tab === 'exp' ? 'Each adds ' + T.F(v, 2) + ' a year' : 'With room, each adds ' + T.F(v, 2); }, tagSide: 'up', onInput: function(v){ touch(tab === 'exp' ? 'main' : 'r'); player.stop(); S.r = v; changed(); } });
          ctl.r.el.classList.add('pg2-rk');
        }
        if(tab === 'log'){
          ctl.K = K.drag(layer, { key: 'apbio-pg-K', label: 'The fence: carrying capacity K, the rabbits this meadow can feed', min: 200, max: KMAX, step: 50, value: S.K, chip: false, track: [fenceX(200), mid, fenceX(KMAX), mid],
            valuetext: function(v){ return 'K ' + v + ' rabbits'; }, onInput: function(v){ touch('main'); player.stop(); S.K = v; placeFence(); changed(); } });
          var P = Gm.P;
          ctl.n0 = K.drag(layer, { label: 'Starting number of rabbits', min: 10, max: 1000, step: 10, value: S.N0, quiet: true, track: [P.x, P.y + P.h * (1 - 10 / YTOP), P.x, P.y + P.h * (1 - 1000 / YTOP)],
            valuetext: function(v){ return v + ' rabbits at year 0'; }, onInput: function(v){ touch('n0'); player.stop(); S.N0 = v; changed(); } });
          ctl.n0.el.classList.add('pg2-n0');
        }
        if(tab === 'half') ctl.N = K.handle(layer, { key: 'apbio-pg-N', label: 'Rabbits in the meadow, N', min: 0, max: S.K * 1.2, step: 10, value: S.N, chip: false,
          at: function(v){ return [HX(v), HY(Pop.rate('log', S.r, S.K, v))]; }, pick: function(x){ return clamp(Math.round((x - Gm.P.x) / Gm.P.w * S.K * 1.25 / 10) * 10, 0, S.K * 1.2); },
          valuetext: function(v){ return v + ' rabbits: the meadow gains ' + Math.round(Pop.rate('log', S.r, S.K, v)) + ' a year'; }, onInput: function(v){ touch('main'); S.N = v; paint(); refSoon(); } });
      }
      function HX(v){ return Gm.P.x + Gm.P.w * v / (S.K * 1.25); }
      function HYmax(){ return S.r * S.K / 4 * 1.22; }
      function HY(g){ return Gm.P.y + Gm.P.h * 0.5 * (1 - g / HYmax()); }

      /* ---------------------------------------------------- changes */
      function changed(){ if(ctl.K) ctl.K.value(S.K); S.took = false; if(S.tab !== 'half') S.t[S.tab] = clamp(S.t[S.tab], 0, lastT()); paint(); refSoon(); }
      /* playing: the clock keeps every fraction of a year (a frame adds less than a model step, so rounding here would stop
         it); what is drawn is always the model's last step reached */
      function setT(v, playing){ S.t[S.tab] = clamp(playing ? v : Math.round(v * 10) / 10, 0, lastT()); paint(); if(!playing) refSoon(); }
      function setTab(v){
        if(cue.active()) cue.hide(false); if(tour.active()) tour.stop();
        player.stop(); S.tab = v; S.took = false; head.purpose(EX.purpose[v]); if(v === 'half') S.N = clamp(S.N, 0, S.K * 1.2);
        timeRow.hidden = v === 'half'; bWinter.hidden = bDry.hidden = v !== 'log';
        if(v !== 'half'){ prog = bars[v]; bars.exp.el.hidden = v !== 'exp'; bars.log.el.hidden = v !== 'log'; }
        drawStatic(); refHtml();
        if(S.mode === 'explore') cue.show();
      }

      /* ---------------------------------------------------- paint: one moment, read from the model */
      var lastSet = {};
      function once(key, v, fn){ if(lastSet[key] !== v){ lastSet[key] = v; fn(v); } }   // a frame only touches what changed
      function drawnCount(N){ return N <= 0 ? 0 : Math.max(1, Math.round(N / PER)); }
      function paint(){
        if(!Gm) return;
        var p = cur(), tab = S.tab, t = p.t, room = tab === 'exp' ? 1 : clamp((p.K - p.N) / p.K, 0, 1);
        showRabbits(drawnCount(p.N), tab === 'half' && p.dNdt > 0 ? Math.round(p.dNdt / PER) : 0);
        once('bare', (Math.round((1 - room) * 14) / 14 * 0.78).toFixed(3), function(v){ grass.style.opacity = v; });
        once('tuft', (0.28 + 0.72 * Math.round(room * 14) / 14).toFixed(2), function(v){ tuftG.style.opacity = v; });
        var isDry = tab === 'log' && S.drought && t >= DROUGHT - 1e-9, isWin = tab === 'log' && S.winter && t >= WINTER - 1e-9 && t < WINTER + 1 - 1e-9;
        once('dry', isDry, function(v){ dry.style.opacity = v ? 0.55 : 0; }); once('win', isWin, function(v){ snow.style.opacity = v ? 0.86 : 0; svgA.classList.toggle('is-winter', v); });
        once('fam', S.tab + S.r, family); signs(p); card(p); words(p, isWin, isDry);
        if(tab !== 'half'){ prog.value(Math.floor(t + 1e-9)); prog.name('Year ' + Math.floor(t + 1e-9)); }
        once('aria', aria(p), function(v){ svg.setAttribute('aria-label', v); });
      }
      function sign(x, y, txt, cls, right){
        var fs = Gm.fs, w = tw(txt, fs) + 18, X = right ? x - w : x;
        return '<g class="pg2-sign ' + cls + '"><rect x="' + n1(X) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + (fs + 12) + '" rx="' + ((fs + 12) / 2) + '"/><text x="' + n1(X + w / 2) + '" y="' + n1(y + fs + 3.5) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(txt) + '</text></g>';
      }
      function signs(p){
        var B = Gm.B, out = sign(10, 10, (p.t == null ? '' : 'Year ' + Math.floor(p.t + 1e-9) + ': ') + int(p.N) + ' rabbits', 'is-n') + sign(B.w - 10, 10, '1 drawn = ' + PER, 'is-key', true);
        if(S.tab !== 'exp'){
          // K is named on the fence, at the year shown (a drought lowers it)
          var txt = 'K ' + int(p.K) + (p.K < S.K ? ', dry' : ''), w = tw(txt, Gm.fs) + 18, y = Gm.hz + (Gm.bank - Gm.hz) * 0.5 - (Gm.phone ? 46 : 54), x = clamp(fenceAt(S.K, y) - w / 2, 6, B.w - w - 6);
          out += sign(x, y, txt, 'is-k');
        }
        if(S.tab === 'half') out += sign(B.w / 2 + (tw(gainText(p), Gm.fs) + 18) / 2, Gm.bank + 5, gainText(p), 'is-gain', true);
        once('signs', out, function(v){ gSigns.innerHTML = v; });
      }
      function gainText(p){ var g = Math.round(p.dNdt); return g > 0 ? 'Gains ' + int(g) + ' rabbits a year' : g < 0 ? 'Loses ' + int(-g) + ' rabbits a year' : 'Gains 0 a year'; }

      /* the graph card, built once per setting; a new year only moves the clip, the cursor and the dot */
      var cardKey = '', ck = null;
      function line(pts){ return pts.map(function(q, i){ return (i ? 'L' : 'M') + n1(q[0]) + ' ' + n1(q[1]); }).join(''); }
      function text(cls, x, y, t, anchor, extra){ return '<text class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + ' style="font-size:' + Gm.fs + 'px">' + t + '</text>'; }
      function page(){ var C = Gm.C; return '<rect class="pg2-csh" x="' + (C.x + 2) + '" y="' + (C.y + 3) + '" width="' + C.w + '" height="' + C.h + '" rx="12"/><rect class="pg2-page" x="' + C.x + '" y="' + C.y + '" width="' + C.w + '" height="' + C.h + '" rx="12"/>'; }
      function card(p){
        if(S.tab === 'half') return halfCard(p);
        var exp = S.tab === 'exp', P = Gm.P, C = Gm.C, tE = END[S.tab], top = exp ? STOP : YTOP, sm = sim(), fs = Gm.fs;
        var X = function(t){ return P.x + P.w * t / tE; }, Y = function(n){ return P.y + P.h * (1 - n / top); }, key = [cache.key, Gm.W, Gm.H, S.tab].join('|');
        if(key !== cardKey){
          cardKey = key; var o = [page()], i, pts = [];
          o.push(text('pg2-ct', C.x + 14, C.y + 23, exp ? 'Rabbits over the years' : 'Rabbits over the years, and K'));
          for(i = 0; i <= top; i += 200) o.push('<line class="pg2-grid" x1="' + n1(P.x) + '" x2="' + n1(P.x + P.w) + '" y1="' + n1(Y(i)) + '" y2="' + n1(Y(i)) + '"/>' + (i % 400 && !(exp && i === 1000) || exp && i === 0 ? '' : text('pg2-tick', P.x - (exp ? 7 : 15), Y(i) + 4, int(i), 'end')));
          for(i = 0; i <= tE; i += 5) o.push((i % 10 ? '' : text('pg2-tick', X(i), P.y + P.h + 16, String(i), 'middle')) + '<line class="pg2-grid" y1="' + n1(P.y) + '" y2="' + n1(P.y + P.h) + '" x1="' + n1(X(i)) + '" x2="' + n1(X(i)) + '"/>');
          o.push('<path class="pg2-axis" d="M' + n1(P.x) + ' ' + n1(P.y) + 'V' + n1(P.y + P.h) + 'H' + n1(P.x + P.w) + '"/>' + text('pg2-axn', P.x + P.w / 2, C.y + C.h - 11, 'Year', 'middle'));
          sm.points.forEach(function(q){ if(q.pre != null) pts.push([X(q.t), Y(q.pre)]); pts.push([X(q.t), Y(q.N)]); });
          if(!exp){
            var kp = sm.points.map(function(q){ return [X(q.t), Y(q.K)]; });
            // the J from the same start, faint, until it leaves the page
            var j = Pop.simulate({ model: 'exp', N0: S.N0, r: S.r, K: S.K, dt: 0.1, tEnd: tE, nMax: YTOP }).points.map(function(q){ return [X(q.t), Y(q.N)]; });
            o.push('<g clip-path="url(#pg2-plot)"><path class="pg2-j" d="' + line(j) + '"/></g><path class="pg2-kl" d="' + line(kp) + '"/>');
            var jt = j[j.length - 1], jw = tw('no limit', fs), jx = clamp(jt[0] + 8, P.x + 26, P.x + P.w - jw - 4);
            if(Y(YTOP) + 14 < Y(S.K) - 22) o.push(text('pg2-jt', jx, P.y + 13, 'no limit'));
            o.push(text('pg2-klt', P.x + P.w - 4, Y(sm.points[sm.points.length - 1].K) - 7, 'K ' + int(sm.points[sm.points.length - 1].K), 'end'));
          }
          o.push('<path class="pg2-all" d="' + line(pts) + '"/><g clip-path="url(#pg2-gone)"><path class="pg2-n" d="' + line(pts) + '"/></g><line class="pg2-cur"/><circle class="pg2-dot" r="6"/>');
          if(exp && sm.stopped != null) o.push('<text class="pg2-stop" style="font-size:' + fs + 'px" text-anchor="' + (X(sm.stopped) > P.x + P.w * 0.55 ? 'end' : 'start') + '" x="' + n1(X(sm.stopped) + (X(sm.stopped) > P.x + P.w * 0.55 ? -16 : 14)) + '" y="' + n1(P.y + 15) + '">still speeding up</text>');
          gCard.innerHTML = o.join('');
          ck = { clip: svg2.querySelector('#pg2-gone rect'), cur: gCard.querySelector('.pg2-cur'), dot: gCard.querySelector('.pg2-dot') };
          ck.clip.setAttribute('x', n1(P.x - 6)); ck.clip.setAttribute('y', n1(P.y - 8)); ck.clip.setAttribute('height', n1(P.h + 14));
          if(ck.stop = gCard.querySelector('.pg2-stop')) ck.stopT = sm.stopped;
        }
        ck.clip.setAttribute('width', n1(X(p.t) - P.x + 6.5));
        ck.cur.setAttribute('x1', n1(X(p.t))); ck.cur.setAttribute('x2', n1(X(p.t))); ck.cur.setAttribute('y1', n1(P.y)); ck.cur.setAttribute('y2', n1(P.y + P.h));
        ck.dot.setAttribute('cx', n1(X(p.t))); ck.dot.setAttribute('cy', n1(Y(Math.min(p.N, top))));
        if(ck.stop) ck.stop.style.display = p.t >= ck.stopT - 1e-9 ? '' : 'none';
      }
      function halfCard(p){
        var P = Gm.P, Q = Gm.P2, C = Gm.C, KK = S.K, r = S.r, key = ['half', KK, r, Gm.W, Gm.H].join('|'), y2 = function(v){ return Q.y + Q.h * (1 - (v / r + 0.2) / 1.2); };
        if(key !== cardKey){
          cardKey = key; var o = [page()], i, a = [], xs = [0, KK / 2, KK];
          for(i = 0; i <= 120; i++) a.push([HX(KK * 1.2 * i / 120), HY(Pop.rate('log', r, KK, KK * 1.2 * i / 120))]);
          o.push(text('pg2-ct', C.x + 14, C.y + 22, 'The whole meadow: gain a year, dN/dt'));
          xs.forEach(function(x){ o.push('<line class="' + (x === KK / 2 ? 'pg2-halfl' : 'pg2-grid') + '" x1="' + n1(HX(x)) + '" x2="' + n1(HX(x)) + '" y1="' + n1(P.y) + '" y2="' + n1(P.y + P.h) + '"/><line class="' + (x === KK / 2 ? 'pg2-halfl' : 'pg2-grid') + '" x1="' + n1(HX(x)) + '" x2="' + n1(HX(x)) + '" y1="' + n1(Q.y) + '" y2="' + n1(Q.y + Q.h) + '"/>' +
            (x ? text('pg2-tick' + (x === KK ? ' is-k' : ''), HX(x), Q.y + Q.h + 15, x === KK ? 'K' : 'K/2', 'middle') : '')); });
          o.push('<path class="pg2-axis" d="M' + n1(P.x) + ' ' + n1(P.y) + 'V' + n1(P.y + P.h) + 'M' + n1(P.x) + ' ' + n1(HY(0)) + 'H' + n1(P.x + P.w) + '"/>' + text('pg2-tick', P.x - 7, HY(0) + 4, '0', 'end') + text('pg2-tick', P.x - 7, HY(r * KK / 4) + 4, '+' + int(r * KK / 4), 'end'));
          o.push('<path class="pg2-n" d="' + line(a) + '"/>');
          o.push(text('pg2-ct is-pc', C.x + 14, Q.y - 16, 'Each rabbit: what it adds a year'));
          o.push('<path class="pg2-axis" d="M' + n1(Q.x) + ' ' + n1(Q.y) + 'V' + n1(Q.y + Q.h) + 'M' + n1(Q.x) + ' ' + n1(y2(0)) + 'H' + n1(Q.x + Q.w) + '"/>' + text('pg2-tick', Q.x - 7, y2(0) + 4, '0', 'end') + text('pg2-tick', Q.x - 7, y2(r) + 9, '+' + T.F(r, 2), 'end'));
          o.push('<path class="pg2-pc" d="M' + n1(HX(0)) + ' ' + n1(y2(r)) + 'L' + n1(HX(KK * 1.2)) + ' ' + n1(y2(-0.2 * r)) + '"/><line class="pg2-link"/><circle class="pg2-dot2" r="6"/>');
          o.push(text('pg2-axn', Q.x + Q.w / 2, C.y + C.h - 10, 'Rabbits in the meadow, N', 'middle'));
          gCard.innerHTML = o.join(''); ck = { link: gCard.querySelector('.pg2-link'), d2: gCard.querySelector('.pg2-dot2') };
        }
        var x0 = HX(p.N); ck.link.setAttribute('x1', n1(x0)); ck.link.setAttribute('x2', n1(x0)); ck.link.setAttribute('y1', n1(HY(p.dNdt))); ck.link.setAttribute('y2', n1(y2(p.perCap)));
        ck.d2.setAttribute('cx', n1(x0)); ck.d2.setAttribute('cy', n1(y2(p.perCap)));
      }

      /* the cause line, read from the moment shown */
      function sgn(v, d){ var s = T.F(Math.abs(v), d); return (v < 0 ? '−' : '+') + s; }
      function words(p, isWin, isDry){
        var tab = S.tab, N = int(p.N), g = Math.round(p.dNdt);
        if(S.took && EX.takeaway[tab] && !S.winter && !S.drought && !(tab === 'log' && (S.N0 >= S.K / 2 || p.N < p.K * 0.95))){ cause.take(EX.takeaway[tab]); return; }
        var some = '[[n|' + N + (p.N === 1 ? ' rabbit' : ' rabbits') + ']]';
        if(tab === 'exp'){ cause.say(some + ' each add [[pc|' + T.F(p.perCap, 2) + ' a year]], so the meadow gains [[res|' + int(g) + ' a year]]. More rabbits add more, so growth keeps speeding up.'); return; }
        var level = Math.abs(p.perCap) < 0.005, f = p.N / p.K, dry = isDry && p.N > p.K * 1.02;
        var why = isWin ? '[[win|The hard winter kills half.]] ' : dry ? '[[dry|The drought cut the food.]] ' : '', room = ' on land that feeds ' + int(p.K);
        if(p.N <= 0) cause.say(why + 'No rabbits are left, so there is nothing to grow.');
        else if(level) cause.say(why + some + room + ': births match deaths, so the number [[res|levels off]].');
        else if(p.perCap < 0) cause.say(why + some + room + ': each loses [[pc|' + T.F(-p.perCap, 2) + ' a year]], so the meadow ' + (g === 0 ? 'is [[res|almost level]].' : 'loses [[res|' + int(-g) + ' a year]] and keeps shrinking.'));
        else cause.say(why + some + room + ': each adds [[pc|' + T.F(p.perCap, 2) + ' a year]], so the meadow ' + (g === 0 ? 'is [[res|almost level]].' : 'gains [[res|' + int(g) + ' a year]]' + (Math.abs(f - 0.5) < 0.026 ? ', the most it can.' : f < 0.5 ? ', and growth is speeding up.' : ', and growth is slowing.')));
      }
      function aria(p){
        var s = EX.tabs[S.tab] + ': a meadow with ' + drawnCount(p.N) + ' rabbits drawn, one for every ' + PER + '. ' + (p.t == null ? '' : 'Year ' + Math.floor(p.t + 1e-9) + ', ') + int(p.N) + ' rabbits' + (S.tab === 'exp' ? '' : ' of a carrying capacity of ' + int(p.K)) + ', changing by ' + Math.round(p.dNdt) + ' a year. ';
        return s + (S.tab === 'half' ? 'Two graphs beside it show dN/dt, a hump that peaks at half of K, and the per rabbit rate, a line that falls to zero at K.' : 'A graph beside it shows the number of rabbits over the years.');
      }

      /* ---------------------------------------------------- the cue and Show me how */
      var cue = null, tour = null, cues = {};
      ['exp', 'log', 'half'].forEach(function(t){ cues[t] = K.cue(layer, { key: 'apbio-pg-' + t, text: EX.cue[t], side: t === 'half' ? 'below' : 'above', at: function(){
        if(!Gm) return [0, 0];
        if(t === 'exp'){ var y = Gm.bank + (Gm.B.h - Gm.bank) * 0.3, xR = Gm.B.w - (Gm.phone ? 26 : 34), x0 = Math.max(Gm.phone ? 128 : 160, Gm.B.w * 0.48); return [x0 + (xR - x0) * (S.r - 0.1) / 0.9, y - 12]; }
        if(t === 'log') return [fenceX(S.K), Gm.hz + (Gm.bank - Gm.hz) * 0.5 - (Gm.phone ? 48 : 58)];
        return [HX(S.N), HY(Pop.rate('log', S.r, S.K, S.N)) + 18]; } }); });
      cue = { active: function(){ return cues[S.tab].active(); }, hide: function(u){ cues[S.tab].hide(u); }, show: function(){ cues[S.tab].show(); }, place: function(){ cues[S.tab].place(); } };
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key) && cue.active()) cue.hide(true); }, true);
      var tourSteps = [];
      tour = K.tour({ key: 'apbio-pg', label: 'Show me how', steps: tourSteps });
      function tourFor(tab){
        var E = EX.tour, list = [{ id: 'main', text: E.main[tab], target: function(){ var c = ctl.K || ctl.N || ctl.r; return c ? c.el.querySelector('.tk2-knob') : scene; } }];
        if(tab === 'half') list.push({ id: 'per', text: E.per, target: function(){ return ck.d2; } });
        else list.push({ id: 'time', text: E.time, target: function(){ return prog.input; } });
        if(tab === 'log') list.push({ id: 'more', text: E.more, target: function(){ return bWinter; } });
        tourSteps.length = 0; list.forEach(function(x){ tourSteps.push(x); });
      }
      function startTour(){
        if(cue.active()) cue.hide(false);
        if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore');
        tourFor(S.tab);
        setTimeout(function(){ tour.start(true); }, 60);
      }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec pg2-ref'; var refT = 0;
      function refSoon(){ clearTimeout(refT); refT = setTimeout(refHtml, 180); }
      function refHtml(){
        var p = cur(), tab = S.tab, html = '<p class="pg2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
        var eq = tab === 'exp' ? 'dN/dt = r<sub>max</sub>N = ' + T.F(S.r, 2) + ' × ' + int(p.N) + ' = ' + T.F(p.dNdt, 1) : 'dN/dt = r<sub>max</sub>N(K − N)/K = ' + T.F(S.r, 2) + ' × ' + int(p.N) + ' × (' + int(p.K) + ' − ' + int(p.N) + ')/' + int(p.K) + ' = ' + T.F(p.dNdt, 1);
        html += '<h3 class="ls-title-l">What is shown now</h3><p class="bt-small">' + eq + ' rabbits per year. Per rabbit: ' + T.F(p.perCap, 3) + ' per year.' + (tab === 'log' && S.winter ? ' The winter in year ' + WINTER + ' removes half of the rabbits whatever N is, so it is density-independent.' : '') + (tab === 'log' && S.drought ? ' The drought from year ' + DROUGHT + ' halves K.' : '') + '</p>';
        if(tab !== 'half') html += '<details class="bt-data"><summary>This run, every two years</summary>' + T.dataTable(['Year', 'N'].concat(tab === 'log' ? ['K'] : []).concat(['dN/dt (per year)', 'Per rabbit (per year)']), sim().points.filter(function(q){ return Math.abs(q.t / 2 - Math.round(q.t / 2)) < 1e-6; }).map(function(q){ return [T.F(q.t, 0), int(q.N)].concat(tab === 'log' ? [int(q.K)] : []).concat([T.F(q.dNdt, 1), T.F(q.perCap, 3)]); }), 'The model run shown') + '</details>';
        html += '<h3 class="ls-title-l">Four growth rates, K ' + int(S.K) + '</h3>' + T.dataTable(['Each rabbit adds (r<sub>max</sub>)', 'Fastest dN/dt', 'at N', 'Year N passes K/2'], [0.25, 0.5, 0.75, 1].map(function(r){ var s = Pop.simulate({ model: 'log', N0: 10, r: r, K: S.K, dt: 0.1, tEnd: 60 }), h = s.points.filter(function(q){ return q.N >= S.K / 2; })[0]; return [T.F(r, 2), T.F(r * S.K / 4, 1), int(S.K / 2), h ? T.F(h.t, 1) : '']; }), 'From 10 rabbits: a larger r gets there sooner, K stays the same');
        html += '<h3 class="ls-title-l">How this model works</h3>' + data.howItWorks + '<p class="bt-small">' + esc(EX.refNote) + '</p>';
        ref.innerHTML = html;
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ================================================ Test yourself: population problems (kind pop), their picture */
      /* The habitat as places: K is a fenced field of 40 places, each animal drawn stands for K / 40, so the empty places
         are the share of K still free. Animals above K have no place and stand outside. Finding K: the size of the field is
         the question, so only the animals are drawn. After the last part the hump is drawn beside it. */
      function popStage(host, s){
        var x = s.input, done = s.phase === 'checked', W = Math.max(300, Math.min(980, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 600) - 8)), H = W < 460 ? 270 : Math.round(Math.max(330, Math.min(W * 0.56, (window.innerHeight || 800) - 330))), fs = W < 460 ? 12 : 13.5, o = [];
        function t(cls, xx, yy, tx, an){ return '<text class="' + cls + '" x="' + n1(xx) + '" y="' + n1(yy) + '" text-anchor="' + (an || 'middle') + '" style="font-size:' + fs + 'px">' + esc(tx) + '</text>'; }
        function animal(cx, cy, r, cls){ return '<g class="pg2-an ' + (cls || '') + '" transform="translate(' + n1(cx) + ' ' + n1(cy) + ') scale(' + (r / 10).toFixed(2) + ')"><ellipse class="b" cx="-1.4" cy="1" rx="8" ry="5.6"/><circle class="b" cx="6.4" cy="-2.6" r="4"/><circle class="b" cx="4.6" cy="-6.4" r="1.7"/><circle class="b" cx="8.2" cy="-6.4" r="1.7"/><circle class="e" cx="7.6" cy="-3" r=".9"/></g>'; }
        function field(x0, y0, w, h){ return '<rect class="pg2-field" x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="10"/>'; }
        o.push('<defs><linearGradient id="pg2-fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pg2-gr0"/><stop offset="1" class="pg2-gr1"/></linearGradient></defs><rect class="pg2-page" x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="12"/>');
        var i, j;
        if(x.ask === 'bd'){
          var cx = W / 2, cy = H * 0.47, rx = W * 0.2, ry = H * 0.27, R = M.rng(9), nB = Math.max(1, Math.round(x.B / x.N * 24)), nD = Math.max(1, Math.round(x.D / x.N * 24)), ar = W < 460 ? 7 : Math.max(9.5, H / 34);
          o.push('<ellipse class="pg2-field" cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '"/>');
          for(i = 0; i < 24; i++){ var a = i * 2.39996, f = Math.sqrt((i + 0.5) / 24) * 0.82; o.push(animal(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f, ar)); }
          function side(n, x0, cls){ for(var q = 0; q < n; q++) o.push(animal(x0 + ((q % 3) - 1) * ar * 2.4, cy - Math.ceil(n / 3) * ar * 0.95 + Math.floor(q / 3) * ar * 1.95, ar * 0.78, cls)); }
          side(nB, W * 0.12, 'is-new'); side(nD, W * 0.88, 'is-dead');
          o.push('<path class="pg2-in" d="M' + n1(W * 0.215) + ' ' + n1(cy) + 'h' + n1(W * 0.055) + 'm-8 -6l8 6l-8 6"/><path class="pg2-out" d="M' + n1(W * 0.73) + ' ' + n1(cy) + 'h' + n1(W * 0.055) + 'm-8 -6l8 6l-8 6"/>' + t('pg2-ct', W * 0.12, 26, int(x.B) + ' born') + t('pg2-ct', W * 0.88, 26, int(x.D) + ' die') + t('pg2-ct', cx, 26, 'N ' + int(x.N)));
          o.push(t('pg2-ct', cx, H - 18, done ? 'dN/dt = ' + (x.B - x.D < 0 ? '−' : '+') + int(Math.abs(x.B - x.D)) + ' per ' + x.v.unit : 'One ' + x.v.unit + ' of births and deaths'));
        } else if(x.ask === 'factor'){
          // equal areas, so the denser one looks denser; the animals that died are gray: their share, not their number, is the clue
          var gap = W * 0.03, w = (W - gap * 4) / 3, top = 46, h = H - top - 62, per = x.N[0] / 10;
          for(i = 0; i < 3; i++){
            var n = Math.round(x.N[i] / per), x0 = gap + i * (w + gap), cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols), dead = Math.round(n * x.S[i] / 100), ord = M.rng(31 + i).shuffle(Array.apply(null, { length: n }).map(function(z, q){ return q; })), gone = {};
            ord.slice(0, dead).forEach(function(q){ gone[q] = 1; });
            o.push(field(x0, top, w, h) + t('pg2-ct', x0 + w / 2, 30, 'ABC'[i] + ': ' + int(x.N[i])) + t('pg2-ct', x0 + w / 2, H - 38, x.S[i] + '% die'));
            for(j = 0; j < n; j++) o.push(animal(x0 + w * ((j % cols) + 0.5 + (Math.floor(j / cols) % 2 ? 0.12 : -0.12)) / cols, top + h * (Math.floor(j / cols) + 0.5) / rows, W < 460 ? 4.6 : Math.max(7, H / 50), gone[j] ? 'is-dead' : ''));
          }
          o.push(t(done ? 'pg2-ct' : 'pg2-axn', W / 2, H - 13, done ? (x.dep ? 'The share climbs with density' : 'The same share at any density') : 'Gray: died'));
        } else {
          var both = done && W >= 560, showField = !done || both, fw = both ? W * 0.44 : Math.min(W - 40, H * 1.6), over = x.N > x.K;
          if(showField){
            var find = x.ask === 'findk' && !done, C = 8, Rw = 5, xf = both ? 16 : (W - fw) / 2, yf = 46, inW = over ? fw * 0.78 : fw, hf = H - yf - 56, fill = Math.round(x.N / x.K * 40), ar2 = Math.min(inW / C, hf / Rw) * 0.29;
            o.push(field(xf, yf, inW, hf));
            for(i = 0; i < 40; i++){ var px = xf + inW * ((i % C) + 0.5) / C, py = yf + hf * (Math.floor(i / C) + 0.5) / Rw; if(!find) o.push('<ellipse class="pg2-place" cx="' + n1(px) + '" cy="' + n1(py + ar2 * 0.5) + '" rx="' + n1(ar2 * 1.15) + '" ry="' + n1(ar2 * 0.62) + '"/>'); if(find ? i % 2 === 0 && i < 40 : i < fill) o.push(animal(px, py, ar2)); }
            for(i = 40; i < fill; i++) o.push(animal(xf + inW + (fw - inW) * (((i - 40) % 2) + 0.75) / 2.2, yf + hf * (Math.floor((i - 40) / 2) + 0.5) / Rw, ar2, 'is-out'));
            o.push(t('pg2-ct', xf + 2, 30, 'N ' + int(x.N) + ' ' + x.v.pl, 'start') + t('pg2-klt', xf + fw - 2, 30, find ? 'K = ?' : 'K ' + int(x.K), 'end'));
            o.push(t('pg2-axn', xf + fw / 2, H - 28, find ? 'How many could live here?' : over ? 'No place left for ' + int(x.N - x.K) : 'Empty places: room for ' + int(x.K - x.N)));
          }
          if(done){
            var L = both ? W * 0.52 : 26, pw = W - L - 22, mx = x.r * x.K / 4, low = Math.max(0.24, over ? 0.12 - Pop.rate('log', x.r, x.K, x.N) / mx : 0), ph = (H - 126) / (1 + low), y0 = 62 + ph, a2 = [], X = function(nn){ return L + pw * nn / (x.K * 1.28); }, Y = function(g){ return y0 - g / mx * ph; }, lim = Math.min(x.K * 1.28, Math.max(x.K * 1.06, over ? x.N : 0));
            for(i = 0; i <= 80; i++) a2.push([X(lim * i / 80), Y(Pop.rate('log', x.r, x.K, lim * i / 80))]);
            o.push('<line class="pg2-halfl" x1="' + n1(X(x.K / 2)) + '" x2="' + n1(X(x.K / 2)) + '" y1="' + n1(Y(mx)) + '" y2="' + n1(y0) + '"/><path class="pg2-axis" d="M' + n1(L) + ' ' + n1(Y(mx) - 14) + 'V' + n1(y0) + 'H' + n1(L + pw) + '"/><path class="pg2-n" d="' + line(a2) + '"/><circle class="pg2-dot" r="6" cx="' + n1(X(x.N)) + '" cy="' + n1(Y(Pop.rate('log', x.r, x.K, x.N))) + '"/>');
            o.push(t('pg2-ct', X(x.K / 2), Y(mx) - 14, 'dN/dt, fastest at K/2') + t('pg2-tick', X(x.K / 2), y0 + 18, 'K/2') + t('pg2-klt', X(x.K) + 13, y0 - 8, 'K') + (Math.abs(x.N / x.K - 0.5) < 0.02 ? '' : t('pg2-ct', X(x.N) + (over ? 8 : x.N < x.K / 2 ? 14 : -14), Y(Pop.rate('log', x.r, x.K, x.N)) + (over ? 22 : 20), 'now', over ? 'middle' : x.N < x.K / 2 ? 'start' : 'end')) + t('pg2-axn', L + pw / 2, H - 14, 'Number of ' + x.v.pl + ', N'));
          }
        }
        host.innerHTML = '<figure class="pg2-pfig"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label) + '">' + o.join('') + '</svg></figure>';
      }

      /* ---------------------------------------------------- the two modes */
      function shown(mode){
        S.mode = mode;
        if(mode !== 'explore'){ if(cue.active()) cue.hide(false); player.stop(); if(tour.active()) tour.stop(); return; }
        setTimeout(function(){ drawStatic(); if(!tour.active()) cue.show(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Population problems', parts: [{ value: 'practice', label: 'Population problems', practice: true }], onShow: function(m){ shown(m); } };
      bWinter.hidden = bDry.hidden = true;
      refHtml();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      T.skillTool(app, { contexts: data.practice.contexts }, { slug: SLUG, kind: 'pop', stage: popStage, pickLabel: 'Population problems', pickSub: '' });

      // test hooks (scripts/tools-v2/bio-population-growth-sweep.mjs reads the drawn state through them)
      window.__pg = { S: S, G: function(){ return Gm; }, cur: cur, sim: sim, player: player, setTab: function(v){ tabs.value(v); setTab(v); }, set: function(o){ player.stop(); Object.keys(o).forEach(function(k){ S[k] = o[k]; }); bWinter.setAttribute('aria-pressed', String(S.winter)); bDry.setAttribute('aria-pressed', String(S.drought)); drawStatic(); }, setT: function(v){ player.stop(); S.took = false; setT(v); }, finish: finish,
        rabbits: function(){ return rabs.filter(function(p){ return p.on && !p.kit; }).length; }, kits: function(){ return rabs.filter(function(p){ return p.on && p.kit; }).length; }, outside: function(){ return S.tab === 'exp' ? 0 : rabs.filter(function(p){ return p.on && p.x > fenceAt(S.K, p.y) - 6; }).length; }, busy: function(){ return player.playing(); } };
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && scene.clientWidth && (!Gm || Math.abs(scene.clientWidth - Gm.W) > 1 || Math.abs(scene.clientHeight - Gm.H) > 1)){ drawStatic(); if(cue.active()) cue.place(); } }, 60); }).observe(scene); }
      setTimeout(function(){ drawStatic(); }, 0);
      document.addEventListener('visibilitychange', function(){ if(document.hidden) player.stop(); });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    [up + 'tool-kit2.css', (window.ApBioBase || '../') + 'assets/tools/population-growth.css'].forEach(function(h){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
