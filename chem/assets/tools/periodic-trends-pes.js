/* Periodic trends and PES, tools v2 (docs/tools-v2-periodic-trends-brief.md; the standard: docs/tools-v2-standard.md).
   On the shared kit (assets/course/tool-kit2.js) through the course adapter ApChemTools.studioKit2 (chem-tools.js).

   THE ONE IDEA: Coulomb's law (more protons pull harder, more shells sit farther) explains each trend, and a
   photoelectron spectrum is the atom's shells read as peaks.
   EXPLORE, two tabs. "Trends": the main groups of periods 1 to 4 as a table colored by the chosen trend (radius,
   first ionization energy, electronegativity: quiet chips); tap an element and its atom is drawn to scale (radius data)
   below: a glowing nucleus, the shells as rings of electrons inside its cloud, and an arrow of the pull on an outer
   electron whose width follows (protons − core electrons) / r². A second tap draws a second atom beside it at the same
   scale; the cause line compares the two (same period: more protons, same shell; same group: one more shell). An ion
   button on an atom that has ion data turns it into its ion (electrons leave or join; the size changes). The
   ionization energy dips light the electron that explains them. "Spectrum": the same table (picker) and the atom over
   its photoelectron spectrum on a fixed log axis (binding energy decreasing to the right, as the exam draws it);
   tapping a peak lights its electrons in the atom.
   Every size, value and word is read from what is drawn: the atom's drawn radius is its data radius times one scale,
   the labels name the drawn atoms, the cause line the drawn pair.
   TEST YOURSELF: the drill (T.drill: radius, ionization energy, the dips, electronegativity, ions, identify from a
   spectrum, compare two spectra; ids "periodic-trends-pes:<context>:<step>", ?seed= and #quiz open it). */
(function(){
  'use strict';
  var SLUG = 'periodic-trends-pes';
  var T = window.ApChemTools;
  if(!T) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fx(v, d){ var m = Math.pow(10, d), a = Math.abs(v), n = Math.round(a * m * (1 + 1e-12)); return (v < 0 && n ? '−' : '') + (n / m).toFixed(d); }
  var COLS = [1, 2, 13, 14, 15, 16, 17, 18], PERIODS = [1, 2, 3, 4];
  var KEYS = [{ k: 'r', label: 'Radius' }, { k: 'ie', label: 'Ionization energy', short: 'Ionization' }, { k: 'en', label: 'Electronegativity', short: 'Electroneg.' }];
  var NAMEK = { r: 'atomic radius', ie: 'first ionization energy', en: 'electronegativity' };
  var SUPN = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function sup(n){ return String(n).split('').map(function(c){ return SUPN[c]; }).join(''); }
  function boot(){
    var K = window.LevlKit2, M = window.ApChemMath, TR = M.trends;
    T.mount(SLUG, function(app, data, ctx){
      var els = data.elements, byZ = {}, bySym = {};
      els.forEach(function(e){ byZ[e.z] = e; bySym[e.s] = e; });
      var TABLE = els.filter(function(e){ return e.g != null && COLS.indexOf(e.g) > -1 && PERIODS.indexOf(e.p) > -1; });
      var IONS = {}; (data.ions || []).forEach(function(x){ if(bySym[x.el] && bySym[x.el].p <= 4) IONS[x.el] = x; });
      var DIPS = TR.DIPS.map(function(d){ return d[0] + '-' + d[1]; });
      var S = { tab: 'trends', key: 'r', sel: [11], ion: {}, peak: null, prevSpec: null, mode: 'explore' };
      function nobleR(e){ if(e.g !== 18) return null; var h = TABLE.filter(function(x){ return x.p === e.p && (e.p === 1 ? x.z === 1 : x.g === 17); })[0]; return h ? h.r : 50; }
      // what an atom (or its ion) holds, drawn: the shells' electron counts by subshell, and its radius in pm
      function shellsOf(e, ion){
        var conf = TR.parseConf(e.conf).map(function(x){ return [x[0], x[1]]; });
        if(ion){
          var q = ion.q;
          if(q > 0){ for(var k = conf.length - 1; k >= 0 && q > 0; k--){ var n = +conf[k][0][0], maxn = Math.max.apply(null, conf.map(function(x){ return +x[0][0]; })); if(n !== maxn) continue; var take = Math.min(q, conf[k][1]); conf[k][1] -= take; q -= take; } conf = conf.filter(function(x){ return x[1] > 0; }); }
          else { var last = conf[conf.length - 1], n0 = +last[0][0], pkey = n0 + 'p', pe = conf.filter(function(x){ return x[0] === pkey; })[0]; if(pe) pe[1] += -q; else conf.push([pkey, -q]); }
        }
        return conf;
      }
      function rOf(e, ion){ return ion ? ion.r : e.r != null ? e.r : nobleR(e); }
      function zeffOf(e, ion){ var conf = shellsOf(e, ion), N = Math.max.apply(null, conf.map(function(x){ return +x[0][0]; })), core = conf.reduce(function(c, x){ return c + (+x[0][0] < N ? x[1] : 0); }, 0); return { N: N, core: core, z: e.z - core, out: conf.reduce(function(c, x){ return c + (+x[0][0] === N ? x[1] : 0); }, 0) }; }
      function pullOf(e, ion){ var z = zeffOf(e, ion); return z.z / Math.pow(rOf(e, ion), 2); }
      var PULL = (function(){ var v = []; TABLE.forEach(function(e){ v.push(pullOf(e)); if(IONS[e.s]) v.push(pullOf(e, IONS[e.s])); }); return { lo: Math.log(Math.min.apply(null, v)), hi: Math.log(Math.max.apply(null, v)) }; })();
      var RMAXPM = Math.max.apply(null, TABLE.map(function(e){ return Math.max(rOf(e), IONS[e.s] ? IONS[e.s].r : 0); }));
      function valOf(e, ion, key){ if(ion) return key === 'r' ? ion.r : null; if(key === 'en' && e.g === 18) return null; return e[key] != null ? e[key] : null; }
      function valText(e, ion, key){
        var v = valOf(e, ion, key);
        if(v == null) return key === 'r' ? (e.g === 18 ? 'no bonded radius' : '') : key === 'en' ? 'no value' : (ion ? 'ion' : '');
        return key === 'r' ? Math.round(v) + ' pm' : key === 'ie' ? Math.round(v) + ' kJ/mol' : v.toFixed(2);
      }
      function nameOf(e, ion){ return ion ? ion.s : e.s; }
      function A(i){ return byZ[S.sel[i]]; }
      function ionOf(e){ return S.ion[e.z] && IONS[e.s] ? IONS[e.s] : null; }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'pt2';
      var top = document.createElement('div'); top.className = 'pt2-top';
      var tabs = K.tabs({ label: 'View', value: 'trends', items: [{ value: 'trends', label: 'Trends' }, { value: 'spectrum', label: 'Spectrum' }], onChange: function(v){ hideCue(true); setTab(v); } });
      top.appendChild(tabs.el);
      var chips = document.createElement('div'); chips.className = 'pt2-keys'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Trend to color the table by');
      chips.innerHTML = KEYS.map(function(x){ return '<button type="button" class="pt2-key" data-k="' + x.k + '" aria-pressed="' + (x.k === S.key) + '"><span class="pt2-kl">' + x.label + '</span>' + (x.short ? '<span class="pt2-ks" aria-hidden="true">' + x.short + '</span>' : '') + '</button>'; }).join('');
      chips.addEventListener('click', function(e){ var b = e.target.closest('.pt2-key'); if(!b) return; hideCue(true); S.key = b.getAttribute('data-k'); chips.querySelectorAll('.pt2-key').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); paintTable(); drawAtoms(false); paintCause(); refHtml(); });
      top.appendChild(chips);
      stage.appendChild(top);
      var head = K.head({ purpose: 'See how protons and shells set each trend.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sceneBox = document.createElement('div'); sceneBox.className = 'pt2-scene'; sceneBox.id = T.nid('pt2');
      sceneBox.innerHTML = '<svg class="pt2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg>';
      stage.appendChild(sceneBox);
      var svg = sceneBox.querySelector('svg'), layer = K.layer(sceneBox);
      var lines = document.createElement('div'); lines.className = 'pt2-lines';
      var cause = K.cause({ label: 'Why' });
      lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);

      /* ---------------------------------------------------- geometry */
      var G = null, lastW = 0;
      var MC = document.createElement('canvas').getContext('2d');
      var FAM = null;
      function measure(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
      function availH(phone){
        var sc = sceneBox.getBoundingClientRect(), lh = phone ? 92 : 56;
        if(phone) return Math.max(560, window.innerHeight - lh - 16);
        return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 28, 480, 820);
      }
      function geo(W){
        var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
        g.f = g.phone ? { sym: 14, lab: 12.5, big: 15, tick: 11.5 } : { sym: 15.5, lab: 13.5, big: 17, tick: 12 };
        g.H = H;
        // the table: 8 columns with a gap where the d block would be
        var pad = g.phone ? 8 : 16, dgap = g.phone ? 8 : 14, gap = g.phone ? 3 : 4;
        var tableMaxW = g.wide ? Math.min(W * 0.44, 600) : W - 2 * pad;
        g.cw = Math.floor(clamp((tableMaxW - dgap - gap * 7) / 8, 36, g.wide ? 66 : 60));
        g.ch = Math.round(clamp(g.cw * 0.86, 36, g.wide ? 66 : 50));
        g.gap = gap; g.dgap = dgap;
        g.tw = g.cw * 8 + gap * 7 + dgap;
        g.tx = g.wide ? pad + 6 : Math.round((W - g.tw) / 2);
        g.ty = 14;
        if(g.wide) g.ty = Math.max(14, Math.round((H - (g.ch * 4 + gap * 3) - g.f.tick - 18) / 2));
        g.th = g.ch * 4 + gap * 3;
        g.legY = g.ty + g.th + 10;
        g.tableBottom = g.legY + g.f.tick + 8;
        // the picture area (atoms, or the atom and its spectrum)
        if(g.wide){ g.ax0 = g.tx + g.tw + 24; g.ax1 = W - 16; g.ay0 = 14; g.ay1 = H - 12; }
        else { g.ax0 = 8; g.ax1 = W - 8; g.ay0 = g.tableBottom + 8; g.ay1 = H - 10; }
        var aw = g.ax1 - g.ax0, ah = g.ay1 - g.ay0;
        g.labH = g.f.big + g.f.lab * 2 + 34;     // the labels under an atom
        g.ionH = 40;                              // the ion button under them
        // the scale: the largest radius (K, 227 pm) fits a slot of half the area's width, and the height
        g.Rmax = Math.floor(Math.min(aw / 4.4, (ah - g.labH - g.ionH - 18) / 2, g.wide ? 150 : 120));
        // narrower screens: the scene ends under the atoms (no empty band), but keeps room for the spectrum tab
        if(!g.wide){ var need = Math.max(g.ay0 + 2 * g.Rmax + g.labH + g.ionH + 26, g.ay0 + 330); if(need < H){ H = g.H = need; g.ay1 = H - 10; ah = g.ay1 - g.ay0; } }
        g.k = g.Rmax / RMAXPM;
        g.acy = g.ay0 + Math.max(8, (ah - 2 * g.Rmax - g.labH - g.ionH) / 2) + g.Rmax;
        g.slots = { one: [(g.ax0 + g.ax1) / 2], two: [g.ax0 + aw * 0.27, g.ax0 + aw * 0.73] };
        // the spectrum tab: the atom small at the left/top, the spectrum beside or under it
        if(g.wide){ g.sR = Math.min(ah * 0.3, aw * 0.22); g.scx = g.ax0 + g.sR + 10; g.scy = g.ay0 + 10 + g.sR; g.px0 = g.ax0 + 54; g.px1 = g.ax1 - 14; g.py0 = g.scy + g.sR + g.labH * 0.55 + 34; g.py1 = g.ay1 - 44; }
        else { g.sR = Math.min(ah * 0.15, aw * 0.18, 64); g.scx = g.ax0 + 10 + g.sR; g.scy = g.ay0 + 6 + g.sR; g.px0 = g.ax0 + 44; g.px1 = g.ax1 - 12; g.py0 = g.scy + g.sR + 40; g.py1 = g.ay1 - 42; }
        g.sk = g.sR * 0.9 / RMAXPM;
        return g;
      }
      function cellXY(e){ var i = COLS.indexOf(e.g), j = PERIODS.indexOf(e.p); return [G.tx + i * (G.cw + G.gap) + (i >= 2 ? G.dgap : 0), G.ty + j * (G.ch + G.gap)]; }
      var ELO = Math.log10(0.3), EHI = Math.log10(2000);
      function pxE(E){ return G.px0 + (EHI - Math.log10(E)) / (EHI - ELO) * (G.px1 - G.px0); }
      function pyN(n){ return G.py1 - n / 11.5 * (G.py1 - G.py0); }

      /* ---------------------------------------------------- the still parts */
      var L = {};
      function drawStatic(){
        var g = G, h = [];
        h.push('<defs><radialGradient id="pt2g-cloud" cx=".5" cy=".5" r=".5"><stop offset="0" class="pt2s-c0"/><stop offset=".72" class="pt2s-c1"/><stop offset="1" class="pt2s-c2"/></radialGradient>' +
          '<radialGradient id="pt2g-nuc" cx=".38" cy=".35" r=".7"><stop offset="0" class="pt2s-n0"/><stop offset="1" class="pt2s-n1"/></radialGradient>' +
          '<radialGradient id="pt2g-glow" cx=".5" cy=".5" r=".5"><stop offset="0" class="pt2s-g0"/><stop offset="1" class="pt2s-g1"/></radialGradient>' +
          '<marker id="pt2m-ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="pt2-arh"/></marker></defs>');
        h.push('<rect class="pt2-bg" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
        h.push('<g class="pt2-table"></g><g class="pt2-legend"></g>');
        h.push('<g class="pt2-atoms"></g>');
        h.push('<g class="pt2-spec"></g>');
        svg.innerHTML = h.join('');
        L = { table: svg.querySelector('.pt2-table'), legend: svg.querySelector('.pt2-legend'), atoms: svg.querySelector('.pt2-atoms'), spec: svg.querySelector('.pt2-spec') };
      }
      function scaleOf(key){
        var v = TABLE.map(function(e){ return valOf(e, null, key); }).filter(function(x){ return x != null; });
        var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
        return function(x){ return clamp((x - lo) / (hi - lo || 1), 0, 1); };
      }
      function paintTable(){
        var g = G, sc = scaleOf(S.key), h = [], spec = S.tab === 'spectrum';
        TABLE.forEach(function(e){
          var p = cellXY(e), v = valOf(e, null, S.key), t = spec || v == null ? null : sc(v);
          var on = S.sel.indexOf(e.z), cls = 'pt2-cell' + (t == null ? (spec ? ' is-plain' : ' is-none') : t > 0.55 ? ' is-dark' : '') + (on > -1 ? ' is-sel is-sel' + (S.sel.length === 2 ? on : 1) : '');
          var fill = t == null ? '' : ' style="--t:' + (t * 100).toFixed(0) + '%"';
          h.push('<g class="' + cls + '" data-z="' + e.z + '"' + fill + '><rect x="' + p[0] + '" y="' + p[1] + '" width="' + g.cw + '" height="' + g.ch + '" rx="7"/>' +
            '<text class="pt2-csym" x="' + (p[0] + g.cw / 2) + '" y="' + (p[1] + g.ch / 2 + g.f.sym * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.sym + '">' + e.s + '</text></g>');
        });
        // the gap where the d block would be: a thin rule between Ca and Ga
        var x = g.tx + 2 * (g.cw + g.gap) + g.dgap / 2 - g.gap / 2;
        h.push('<path class="pt2-dgap" d="M' + x.toFixed(1) + ' ' + (g.ty + 3 * (g.ch + g.gap) + 4) + 'v' + (g.ch - 8) + '"/>');
        L.table.innerHTML = h.join('');
        // the legend (a gradient bar, low and high) under the table, on Trends only
        var lg = '';
        if(!spec){
          var lo = S.key === 'r' ? 'smaller' : 'lower', hi = S.key === 'r' ? 'larger' : 'higher', bw = Math.min(140, g.tw * 0.36), x1 = g.tx + g.tw, y = g.legY;
          var wHi = measure(hi, g.f.tick, 700), wLo = measure(lo, g.f.tick, 700);
          lg = '<text class="pt2-legt" x="' + (x1 - wHi - bw - 10) + '" y="' + (y + g.f.tick * 0.82).toFixed(1) + '" text-anchor="end" font-size="' + g.f.tick + '">' + lo + '</text>' +
            '<rect class="pt2-legbar" x="' + (x1 - wHi - bw - 4) + '" y="' + (y + 2) + '" width="' + bw + '" height="' + (g.f.tick - 2) + '" rx="4"/>' +
            '<text class="pt2-legt" x="' + x1 + '" y="' + (y + g.f.tick * 0.82).toFixed(1) + '" text-anchor="end" font-size="' + g.f.tick + '">' + hi + '</text>' +
            '<text class="pt2-legk" x="' + g.tx + '" y="' + (y + g.f.tick * 0.82).toFixed(1) + '" font-size="' + g.f.tick + '">' + (S.key === 'r' ? 'Radius' : S.key === 'ie' ? 'Ionization energy' : 'Electronegativity') + '</text>';
          void wLo;
        } else lg = '<text class="pt2-legk" x="' + g.tx + '" y="' + (g.legY + g.f.tick * 0.82).toFixed(1) + '" font-size="' + g.f.tick + '">Tap an element for its spectrum</text>';
        L.legend.innerHTML = lg;
      }

      /* ---------------------------------------------------- an atom, drawn */
      // shells as rings inside the cloud; electrons as dots (valence bright, core gray; by subshell on Spectrum)
      function atomSvg(e, ion, R, o){
        o = o || {};
        var conf = shellsOf(e, ion), N = Math.max.apply(null, conf.map(function(x){ return +x[0][0]; })), nr = 3.2 + 1.15 * Math.cbrt(e.z), dot = o.dot || (R > 60 ? 2.9 : 2.5);
        var h = [], noble = e.g === 18 && !ion;
        h.push('<circle class="pt2-cloud' + (noble ? ' is-noble' : '') + '" r="' + R.toFixed(1) + '"/>');
        if(!noble) h.push('<circle class="pt2-edge" r="' + R.toFixed(1) + '"/>');
        var rings = [];
        for(var n = 1; n <= N; n++){ var rr = N === 1 ? R * 0.62 : Math.max(nr + 5 + (n - 1) * 5, R * 0.82 * Math.pow(n / N, 1.2)); rings.push(rr); h.push('<circle class="pt2-ring' + (n === N ? ' is-out' : '') + '" r="' + rr.toFixed(1) + '"/>'); }
        var dots = [], lit = o.lit || null, mark = o.mark || null;
        for(n = 1; n <= N; n++){
          var list = []; conf.filter(function(x){ return +x[0][0] === n; }).forEach(function(x){ for(var k = 0; k < x[1]; k++) list.push(x[0]); });
          list.forEach(function(sub, k){
            var a = -Math.PI / 2 + 2 * Math.PI * k / list.length + n * 0.55, x = rings[n - 1] * Math.cos(a), y = rings[n - 1] * Math.sin(a);
            var cls = 'pt2-e ' + (o.bySub ? 'is-' + sub[1] : n === N ? 'is-val' : 'is-core') + (lit === sub ? ' is-lit' : '') + (mark && mark.sub === sub && k === list.lastIndexOf(sub) ? ' is-mark' : '');
            dots.push({ x: x, y: y, sub: sub, n: n, k: k });
            h.push('<circle class="' + cls + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (lit === sub ? dot * 1.45 : dot).toFixed(1) + '"/>');
          });
        }
        // the pull on an outer electron: an arrow from it toward the nucleus, its width the pull
        if(o.pull && N > 0){
          var pv = pullOf(e, ion), wv = 1.6 + 6.4 * (Math.log(pv) - PULL.lo) / (PULL.hi - PULL.lo), ang = -Math.PI * 0.22, r0 = rings[N - 1] - dot - 2, r1 = nr + 4 + wv;
          if(r0 - r1 > 6) h.push('<path class="pt2-pull" style="stroke-width:' + wv.toFixed(2) + 'px" marker-end="url(#pt2m-ar)" d="M' + (r0 * Math.cos(ang)).toFixed(1) + ' ' + (r0 * Math.sin(ang)).toFixed(1) + 'L' + (r1 * Math.cos(ang)).toFixed(1) + ' ' + (r1 * Math.sin(ang)).toFixed(1) + '"/>');
        }
        h.push('<circle class="pt2-glow" r="' + (nr * 2.4).toFixed(1) + '"/><circle class="pt2-nuc" r="' + nr.toFixed(1) + '"/>');
        // the dip's electron, ringed and named
        if(mark){
          var dd = dots.filter(function(q){ return q.sub === mark.sub; }); dd = dd[dd.length - 1];
          if(dd){ h.push('<circle class="pt2-markring" cx="' + dd.x.toFixed(1) + '" cy="' + dd.y.toFixed(1) + '" r="' + (dot + 4) + '"/>'); }
        }
        return { svg: h.join(''), N: N, rings: rings, dots: dots, nr: nr };
      }
      /* ---------------------------------------------------- Trends: the atoms */
      var drawn = [];   // { z, ion, R, x } as drawn now (the sweep reads it)
      function drawAtoms(animate){
        if(S.tab !== 'trends'){ L.atoms.innerHTML = ''; drawn = []; prevDrawn = []; makeIonTaps(); return; }
        var g = G, n = S.sel.length, xs = n === 2 ? g.slots.two : g.slots.one, old = {};
        L.atoms.querySelectorAll('.pt2-atom').forEach(function(a){ old[a.getAttribute('data-key')] = a; });
        var next = [], reduced = K.reduced();
        drawn = [];
        // the composition fits the atoms drawn: the labels sit under the larger of them, the group centred in the area
        var Rl = Math.max(28, Math.max.apply(null, S.sel.map(function(z){ var e = byZ[z]; return rOf(e, ionOf(e)) * g.k; })));
        g.Rl = Rl; g.acy = g.ay0 + Math.max(8, (g.ay1 - g.ay0 - 2 * Rl - g.labH - g.ionH) / 2) + Rl;
        S.sel.forEach(function(z, i){
          var e = byZ[z], ion = ionOf(e), R = rOf(e, ion) * g.k, x = xs[i], key = z + (ion ? 'i' : '');
          var mark = dipMark(i);
          var at = atomSvg(e, ion, R, { pull: true, mark: mark });
          var gEl = document.createElementNS(NS, 'g'); gEl.setAttribute('class', 'pt2-atom'); gEl.setAttribute('data-key', key); gEl.setAttribute('data-z', z);
          // the labels wait under the atom: symbol (and name), the trend value, protons and shells
          var ly = g.acy + Rl + 12 + g.f.big, nm = nameOf(e, ion) + (ion ? '' : '  ' + e.n), zz = zeffOf(e, ion);
          var lab = '<text class="pt2-an" x="0" y="' + (ly - g.acy).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.big + '">' + esc(ion ? ion.s + ' ion' : e.n + ' (' + e.s + ')') + '</text>' +
            '<text class="pt2-av" x="0" y="' + (ly - g.acy + g.f.lab + 12).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + esc(valText(e, ion, S.key) || (S.key === 'r' ? '' : 'no value')) + '</text>' +
            '<text class="pt2-ap" x="0" y="' + (ly - g.acy + 2 * g.f.lab + 24).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + e.z + ' protons, ' + zz.N + ' shell' + (zz.N === 1 ? '' : 's') + '</text>';
          var markLab = '';
          if(mark){ var dd = at.dots.filter(function(q){ return q.sub === mark.sub; }); dd = dd[dd.length - 1]; if(dd){ var mx = dd.x + (dd.x >= 0 ? 10 : -10), anc = dd.x >= 0 ? 'start' : 'end'; markLab = '<text class="pt2-marklab" x="' + mx.toFixed(1) + '" y="' + (dd.y - 9).toFixed(1) + '" text-anchor="' + anc + '" font-size="' + g.f.lab + '">' + esc(mark.label) + '</text>'; } }
          gEl.innerHTML = '<g class="pt2-body">' + at.svg + markLab + '</g><g class="pt2-labs">' + lab + '</g>';
          gEl.style.transform = 'translate(' + x.toFixed(1) + 'px,' + g.acy.toFixed(1) + 'px)';
          var was = old[key] || (animate && prevDrawn.filter(function(p){ return p.z === z; })[0] ? old[prevDrawn.filter(function(p){ return p.z === z; })[0].key] : null);
          if(old[key]){
            // the same atom moves to its new place
            var o = old[key]; delete old[key];
            o.style.transform = gEl.style.transform; o.innerHTML = gEl.innerHTML;
            next.push(o); drawn.push({ z: z, ion: !!ion, R: R, x: x, key: key });
            return;
          }
          // a new atom (or an atom turning into its ion): it grows from the size the slot had
          var fromR = null, prevSame = prevDrawn.filter(function(p){ return p.z === z; })[0], prevSlot = prevDrawn[i];
          if(prevSame) fromR = prevSame.R; else if(prevSlot) fromR = prevSlot.R;
          L.atoms.appendChild(gEl);
          var body = gEl.querySelector('.pt2-body'), labs = gEl.querySelector('.pt2-labs');
          if(animate && !reduced && fromR){
            body.style.transform = 'scale(' + (fromR / R).toFixed(3) + ')'; labs.style.opacity = '0';
            gEl.classList.add('is-grow');
            requestAnimationFrame(function(){ requestAnimationFrame(function(){ body.style.transform = ''; labs.style.opacity = ''; }); });
          } else if(animate){ gEl.classList.add('is-fadein'); }
          next.push(gEl); drawn.push({ z: z, ion: !!ion, R: R, x: x, key: key });
        });
        Object.keys(old).forEach(function(k){ var o = old[k]; if(animate && !K.reduced()){ o.classList.add('is-out'); setTimeout(function(){ o.remove(); }, 320); } else o.remove(); });
        prevDrawn = drawn.slice();
        busyUntil = now() + (animate && !reduced ? 520 : 0);
        makeIonTaps();
        svg.setAttribute('aria-label', describe());
      }
      var prevDrawn = [], busyUntil = 0;
      // the dip electron for the newer atom of a dip pair, on the ionization energy trend
      function dipMark(i){
        if(S.key !== 'ie' || S.sel.length !== 2) return null;
        var a = A(0), b = A(1), lo = a.z < b.z ? a : b, hi = lo === a ? b : a;
        if(DIPS.indexOf(lo.z + '-' + hi.z) < 0 || ionOf(a) || ionOf(b)) return null;
        if(S.sel[i] !== hi.z) return null;
        var pB = hi.g === 13;
        return { sub: hi.p + 'p', label: pB ? 'new ' + hi.p + 'p' : 'paired ' + hi.p + 'p' };
      }
      var ionTaps = [];
      function makeIonTaps(){
        ionTaps.forEach(function(t){ t.el.remove(); }); ionTaps = [];
        if(S.tab !== 'trends') return;
        drawn.forEach(function(d, i){
          var e = byZ[d.z], ion = IONS[e.s]; if(!ion) return;
          var on = !!S.ion[e.z], t = on ? 'Back to ' + e.s + ' atom' : 'Make ' + ion.s, w = measure(t, G.f.lab, 800) + 26, y = G.acy + G.Rl + 12 + G.f.big + 2 * G.f.lab + 36;
          var tp = K.tap(layer, { label: on ? 'Turn ' + ion.s + ' back into a ' + e.n.toLowerCase() + ' atom' : 'Turn ' + e.n.toLowerCase() + ' into the ' + ion.s + ' ion', chip: false, box: [d.x - w / 2, y, w, 34], onClick: function(){ hideCue(true); tourDid('ion'); S.ion[e.z] = !S.ion[e.z]; drawAtoms(true); paintCause(); } });
          tp.el.classList.add('pt2-iontap'); tp.el.innerHTML = '<span class="pt2-iont">' + esc(t) + '</span>';
          tp.el.setAttribute('aria-pressed', String(on));
          ionTaps.push(tp);
        });
      }

      /* ---------------------------------------------------- Spectrum: the atom over its spectrum */
      var peakTaps = [];
      function drawSpectrum(animate){
        peakTaps.forEach(function(t){ t.el.remove(); }); peakTaps = [];
        if(S.tab !== 'spectrum'){ L.spec.innerHTML = ''; return; }
        var g = G, e = A(S.sel.length - 1), h = [];
        var at = atomSvg(e, null, g.sR, { bySub: true, lit: S.peak, dot: g.phone ? 2.6 : 3 });   // the same size for every atom here: a shell picture, not a size comparison
        h.push('<g class="pt2-satom' + (S.peak ? ' has-lit' : '') + '" transform="translate(' + g.scx.toFixed(1) + ' ' + g.scy.toFixed(1) + ')">' + at.svg + '</g>');
        var ly = g.scy + g.sR + 10 + g.f.big, ltxt = e.n + ' (' + e.s + ')', conf = TR.parseConf(e.conf);
        var lx = g.scx + g.sR + 20, anc = 'start', ly0 = g.scy - g.f.big * 0.4;
        h.push('<text class="pt2-an" x="' + lx.toFixed(1) + '" y="' + ly0.toFixed(1) + '" text-anchor="' + anc + '" font-size="' + g.f.big + '">' + esc(ltxt) + '</text>');
        // the configuration, on one line or split in two where it would not fit
        var parts = conf.map(function(x){ return x[0] + sup(x[1]); }), room = g.ax1 - lx - 6, lines2 = [parts.join(' ')];
        if(measure(lines2[0], g.f.lab, 800) > room){ var cut = Math.ceil(parts.length / 2); lines2 = [parts.slice(0, cut).join(' '), parts.slice(cut).join(' ')]; }
        lines2.forEach(function(t, i){ h.push('<text class="pt2-av" x="' + lx.toFixed(1) + '" y="' + (ly0 + g.f.big * 0.35 + g.f.lab + 6 + i * (g.f.lab + 9)).toFixed(1) + '" text-anchor="' + anc + '" font-size="' + g.f.lab + '">' + t + '</text>'); });
        // the axes
        h.push('<rect class="pt2-pesbg" x="' + g.px0 + '" y="' + g.py0 + '" width="' + (g.px1 - g.px0) + '" height="' + (g.py1 - g.py0) + '" rx="6"/>');
        [1, 10, 100, 1000].forEach(function(E){ var x = pxE(E); h.push('<path class="pt2-pesgrid" d="M' + x.toFixed(1) + ' ' + g.py0 + 'V' + g.py1 + '"/><text class="pt2-tick" x="' + x.toFixed(1) + '" y="' + (g.py1 + g.f.tick + 6) + '" text-anchor="middle" font-size="' + g.f.tick + '">' + E + '</text>'); });
        [2, 6, 10].forEach(function(n){ var y = pyN(n); h.push('<path class="pt2-pesgrid is-h" d="M' + g.px0 + ' ' + y.toFixed(1) + 'H' + g.px1 + '"/><text class="pt2-tick" x="' + (g.px0 - 8) + '" y="' + (y + g.f.tick * 0.36).toFixed(1) + '" text-anchor="end" font-size="' + g.f.tick + '">' + n + '</text>'); });
        h.push('<path class="pt2-pesaxis" d="M' + g.px0 + ' ' + g.py0 + 'V' + g.py1 + 'H' + g.px1 + '"/>');
        h.push('<text class="pt2-axl" x="' + ((g.px0 + g.px1) / 2).toFixed(1) + '" y="' + (g.py1 + g.f.tick + g.f.lab + 16) + '" text-anchor="middle" font-size="' + g.f.lab + '">Binding energy (MJ/mol), decreasing →</text>');
        h.push('<text class="pt2-axl" x="' + (g.px0 + 6) + '" y="' + (g.py0 - 9) + '" font-size="' + g.f.lab + '">Electrons</text>');
        // the peaks: a narrow bell per subshell, height by electrons; labels staggered when close
        var pk = e.pes, labs = [];
        pk.forEach(function(p, i){
          var x = pxE(p[1]), y = pyN(p[2]), bw = Math.max(3, Math.min(9, (g.px1 - g.px0) / 70)), base = g.py1, sub = p[0][1];
          var path = 'M' + (x - bw * 1.7).toFixed(1) + ' ' + base + 'C' + (x - bw * 0.7).toFixed(1) + ' ' + base + ' ' + (x - bw * 0.55).toFixed(1) + ' ' + y.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + 'C' + (x + bw * 0.55).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + bw * 0.7).toFixed(1) + ' ' + base + ' ' + (x + bw * 1.7).toFixed(1) + ' ' + base + 'Z';
          h.push('<path class="pt2-peak is-' + sub + (S.peak === p[0] ? ' is-lit' : '') + '" data-sub="' + p[0] + '" d="' + path + '"/>');
          labs.push({ x: x, y: y, t: p[0], i: i, sub: sub });
        });
        // labels above their peaks; when two are closer than a label, the later one sits a row higher
        var rowY = [];
        labs.forEach(function(lb, i){
          var w = measure(lb.t, g.f.lab, 800) + 6, ly1 = lb.y - 8, prev = labs[i - 1];
          if(prev && Math.abs(prev.x - lb.x) < (w + prev.w) / 2 + 4 && Math.abs(prev.ly - ly1) < g.f.lab + 6) ly1 = Math.min(ly1, prev.ly - g.f.lab - 6);
          lb.w = w; lb.ly = Math.max(g.py0 + g.f.lab + 2, ly1);
          if(prev && Math.abs(prev.x - lb.x) < (w + prev.w) / 2 + 4 && Math.abs(prev.ly - lb.ly) < g.f.lab + 6) lb.ly = prev.ly + g.f.lab + 6 <= lb.y - 6 ? prev.ly + g.f.lab + 6 : prev.ly - g.f.lab - 6;
          h.push('<text class="pt2-peakl is-' + lb.sub + (S.peak === lb.t ? ' is-lit' : '') + '" x="' + lb.x.toFixed(1) + '" y="' + lb.ly.toFixed(1) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + lb.t + '</text>');
          void rowY;
        });
        L.spec.innerHTML = h.join('');
        if(animate && !K.reduced()){ L.spec.classList.remove('is-in'); void L.spec.getBBox; requestAnimationFrame(function(){ L.spec.classList.add('is-in'); }); busyUntil = now() + 420; }
        // tap targets: one per peak, each as wide as half the gap to its neighbors (never over the next peak)
        labs.forEach(function(lb, i){
          var lgap = i > 0 ? lb.x - labs[i - 1].x : 44, rgap = i < labs.length - 1 ? labs[i + 1].x - lb.x : 44, w0 = Math.min(22, lgap / 2), w1 = Math.min(22, rgap / 2);
          var top = Math.min(lb.ly - g.f.lab - 2, lb.y - 4);
          var tp = K.tap(layer, { label: lb.t + ' peak: ' + e.pes[i][2] + ' electrons at ' + e.pes[i][1] + ' MJ/mol', chip: false, box: [lb.x - w0, top, w0 + w1, g.py1 - top], pressed: S.peak === lb.t,
            onClick: function(){ hideCue(true); tourDid('peak'); S.peak = S.peak === lb.t ? null : lb.t; drawSpectrum(false); paintCause(); } });
          tp.el.classList.add('pt2-peaktap');
          peakTaps.push(tp);
        });
        svg.setAttribute('aria-label', describe());
      }

      /* ---------------------------------------------------- the table's taps (on the drawn cell under the finger) */
      var cellTaps = [];
      function makeCellTaps(){
        cellTaps.forEach(function(t){ t.el.remove(); }); cellTaps = [];
        TABLE.forEach(function(e){
          var p = cellXY(e);
          var tp = K.tap(layer, { label: e.n + ' (' + e.s + ')', chip: false, box: [p[0], p[1], G.cw, G.ch], onClick: function(){ hideCue(true); tourDid('tap'); pick(e.z); } });
          tp.el.classList.add('pt2-celltap'); tp.el.setAttribute('data-z', e.z);
          tp.el.addEventListener('keydown', function(ev){
            var dx = { ArrowLeft: -1, ArrowRight: 1 }[ev.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[ev.key] || 0; if(!dx && !dy) return;
            var ci = COLS.indexOf(e.g), pj = PERIODS.indexOf(e.p), tgt = null;
            for(var s = 1; s < 9 && !tgt; s++){ var c = COLS[ci + dx * s], pp = PERIODS[pj + dy * s]; tgt = TABLE.filter(function(x){ return x.g === (dx ? c : e.g) && x.p === (dy ? pp : e.p); })[0]; if(!dx && !dy) break; if(dy) break; }
            if(tgt){ ev.preventDefault(); var b = layer.el.querySelector('.pt2-celltap[data-z="' + tgt.z + '"]'); if(b) b.focus(); }
          });
          cellTaps.push(tp);
        });
      }
      function pick(z){
        if(S.tab === 'spectrum'){
          var cur = S.sel[S.sel.length - 1]; if(cur === z) return;
          S.prevSpec = cur; S.sel = [z]; S.peak = null;
          paintTable(); drawSpectrum(true); paintCause(); return;
        }
        if(S.sel[S.sel.length - 1] === z) return;
        if(S.sel.length === 2 && S.sel[0] === z){ S.sel = [S.sel[1], z]; }
        else S.sel = S.sel.length === 2 ? [S.sel[1], z] : [S.sel[0], z];
        paintTable(); drawAtoms(true); paintCause(); refNow();
      }
      function setTab(v){
        S.tab = v; S.peak = null; S.prevSpec = null;
        if(v === 'spectrum') S.sel = [S.sel[S.sel.length - 1]];
        chips.hidden = v !== 'trends';
        head.purpose(v === 'trends' ? 'See how protons and shells set each trend.' : 'Read an atom’s shells as the peaks of its spectrum.');
        sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap');
        paintTable(); drawAtoms(false); drawSpectrum(false); paintCause();
      }

      /* ---------------------------------------------------- the cause line, from the drawn atoms */
      function causeParts(){
        if(S.tab === 'spectrum'){
          var e = A(S.sel.length - 1), pk = e.pes;
          if(S.peak){
            var i = pk.map(function(p){ return p[0]; }).indexOf(S.peak), p = pk[i];
            var where = i === 0 ? 'closest to the nucleus, hardest to remove' : i === pk.length - 1 ? 'outermost, easiest to remove' : 'shell ' + p[0][0];
            return [{ t: p[0] + ' peak', role: 'sub' }, { t: p[2] + ' electron' + (p[2] === 1 ? '' : 's') + ', ' + p[1] + ' MJ/mol', role: 'ink' }, { t: where, role: 'pull' }];
          }
          if(S.prevSpec != null && byZ[S.prevSpec]){
            var a = byZ[S.prevSpec], d = e.z - a.z, more = d > 0;
            return [{ t: a.s + ' → ' + e.s, role: 'ink' }, { t: Math.abs(d) + ' ' + (more ? 'more' : 'fewer') + ' proton' + (Math.abs(d) === 1 ? '' : 's'), role: 'prot' },
              { t: 'every peak moves ' + (more ? 'left' : 'right') + ' (1s ' + a.pes[0][1] + ' → ' + e.pes[0][1] + ')', role: 'pull' }];
          }
          var tot = pk.reduce(function(s, q){ return s + q[2]; }, 0);
          return [{ t: e.s + ': ' + pk.length + ' peak' + (pk.length === 1 ? '' : 's'), role: 'ink' }, { t: TR.parseConf(e.conf).map(function(x){ return x[0] + sup(x[1]); }).join(' '), role: 'sub' }, { t: tot + ' electrons', role: 'ink' }];
        }
        var key = S.key, n = S.sel.length, a0 = A(0), i0 = ionOf(a0);
        if(n === 1){
          var z0 = zeffOf(a0, i0), v0 = valText(a0, i0, key);
          return [{ t: nameOf(a0, i0) + ': ' + a0.z + ' protons, ' + z0.core + ' core electrons', role: 'prot' }, { t: '+' + z0.z + ' pull on shell ' + z0.N, role: 'pull' }].concat(v0 ? [{ t: v0, role: 'val' }] : []);
        }
        var a = A(0), b = A(1), ia = ionOf(a), ib = ionOf(b), nb = nameOf(b, ib);
        var va = valOf(a, ia, key), vb = valOf(b, ib, key), word = key === 'r' ? (vb > va ? 'larger' : 'smaller') : (vb > va ? 'higher' : 'lower');
        var res = va != null && vb != null ? { t: word + ': ' + nameOf(a, ia) + ' ' + valText(a, ia, key).replace(/ .*/, '') + ' → ' + nb + ' ' + valText(b, ib, key), role: 'val' }
          : { t: (key === 'r' ? 'no bonded radius for ' : 'no value for ') + (va == null ? nameOf(a, ia) : nb), role: 'val' };
        var za = zeffOf(a, ia), zb = zeffOf(b, ib), ea = a.z - (ia ? ia.q : 0), eb = b.z - (ib ? ib.q : 0), dp = b.z - a.z;
        var prot = function(d){ return (d > 0 ? '+' : '−') + Math.abs(d) + ' proton' + (Math.abs(d) === 1 ? '' : 's'); };
        if(a.z === b.z){ var de = eb - ea; return [{ t: nb + ': ' + Math.abs(de) + ' ' + (de > 0 ? 'more' : 'fewer') + ' electron' + (Math.abs(de) === 1 ? '' : 's') + ', same ' + a.z + ' protons', role: 'prot' }, { t: de > 0 ? 'more repulsion' : zb.N < za.N ? 'outer shell gone' : 'less repulsion', role: 'pull' }, res]; }
        if(ea === eb) return [{ t: nb + ': ' + prot(dp) + ', same e⁻', role: 'prot' }, { t: dp > 0 ? 'stronger pull' : 'weaker pull', role: 'pull' }, res];
        if(ia || ib) return [{ t: nb + ': ' + (zb.N === za.N ? 'same shells, ' + prot(dp) : zb.N > za.N ? 'more shells' : 'fewer shells'), role: 'prot' }, { t: 'compare the data', role: 'pull' }, res];
        var lo = a.z < b.z ? a : b, hi2 = lo === a ? b : a;
        if(key === 'ie' && DIPS.indexOf(lo.z + '-' + hi2.z) > -1){
          var pB = hi2.g === 13;
          return [{ t: pB ? hi2.s + ': new ' + hi2.p + 'p subshell' : hi2.s + ': two ' + hi2.p + 'p electrons pair up', role: 'sub' }, { t: pB ? 'farther, shielded by ' + hi2.p + 's' : 'they repel', role: 'pull' }, res];
        }
        if(a.p === b.p) return [{ t: nb + ': ' + prot(dp) + ', same shell', role: 'prot' }, { t: dp > 0 ? 'stronger pull' : 'weaker pull', role: 'pull' }, res];
        if(a.g === b.g){ var up = b.p > a.p, ds = Math.abs(b.p - a.p); return [{ t: nb + ': ' + ds + ' ' + (up ? 'more' : 'fewer') + ' shell' + (ds === 1 ? '' : 's'), role: 'shell' }, { t: up ? 'farther, weaker pull' : 'closer, stronger pull', role: 'pull' }, res]; }
        // different period and group: both changes the same way, or the data decide
        var downB = b.p > a.p, rightB = COLS.indexOf(b.g) > COLS.indexOf(a.g), same = downB !== rightB;
        return [{ t: nb + ': ' + (same ? (downB ? 'more shells, farther left' : 'fewer shells, farther right') : 'one change each way'), role: 'shell' }, { t: same ? (downB ? 'weaker pull' : 'stronger pull') : 'compare the data', role: 'pull' }, res];
      }
      function paintCause(){ cause.set(causeParts()); live.textContent = cause.text(); }
      function describe(){
        if(S.tab === 'spectrum'){ var e = A(S.sel.length - 1); return 'Photoelectron spectrum of ' + e.n + ': ' + e.pes.map(function(p){ return p[0] + ' peak, ' + p[2] + ' electrons at ' + p[1] + ' MJ/mol'; }).join('; ') + '. Above it the atom with its electrons colored by subshell.'; }
        return 'Main groups of periods 1 to 4 colored by ' + NAMEK[S.key] + '. Drawn to scale: ' + S.sel.map(function(z){ var e = byZ[z], ion = ionOf(e); return (ion ? ion.s : e.n) + ', ' + (valText(e, ion, 'r') || 'no radius'); }).join(' and ') + '.';
      }

      /* ---------------------------------------------------- layout */
      function layoutNow(force){
        var r0 = sceneBox.getBoundingClientRect(), W = Math.round(r0.width);
        if(!W || (!force && W === lastW && G)){ if(cue.active()) cue.place(); return; }
        lastW = W;
        G = geo(W);
        sceneBox.style.height = G.H + 'px';
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); svg.setAttribute('width', W); svg.setAttribute('height', G.H);
        drawStatic(); prevDrawn = []; paintTable(); makeCellTaps(); drawAtoms(false); drawSpectrum(false); paintCause();
        if(cue.active()) cue.place();
      }

      /* ---------------------------------------------------- cue and tour */
      var cue = K.cue(layer, { key: 'apchem-trends-tap', text: 'Tap an element', side: 'right', at: function(){ if(!G) return [0, 0]; var p = cellXY(byZ[1]); return [p[0] + G.cw + 2, p[1] + G.ch / 2]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
      function rectOf(x, y, w, h){ var r0 = svg.getBoundingClientRect(), k = r0.width / G.W; return { left: r0.left + x * k, top: r0.top + y * k, right: r0.left + (x + w) * k, bottom: r0.top + (y + h) * k, width: w * k, height: h * k }; }
      var tour = K.tour({ key: 'apchem-trends', label: 'Show me how', steps: [
        { id: 'tap', text: 'Tap an element: its atom is drawn to scale. Tap a second to compare the two.', target: function(){ var p = cellXY(byZ[17]); return rectOf(p[0], p[1], G.cw, G.ch); } },
        { id: 'pull', text: 'The arrow is the pull on an outer electron: more protons pull harder, more shells sit farther.', target: function(){ return drawn[0] ? rectOf(drawn[0].x - drawn[0].R, G.acy - drawn[0].R, 2 * drawn[0].R, 2 * drawn[0].R) : sceneBox; } },
        { id: 'ion', text: 'Make an ion: electrons leave or join and the size changes. The Spectrum tab reads the shells as peaks.', target: function(){ return ionTaps[0] ? ionTaps[0].el : tabs.el; } }],
        onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ if(S.mode !== 'explore') return; if(S.tab !== 'trends'){ tabs.value('trends'); setTab('trends'); } hideCue(false); tour.start(true); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec pt2-ref';
      function refHtml(){
        var rows = els.filter(function(e){ return e.g != null && COLS.indexOf(e.g) > -1 && e.p <= 6; }).map(function(e){
          return '<tr><td>' + e.s + '</td><td>' + esc(e.n) + '</td><td>' + (e.r != null ? e.r + (e.rk === 'm' ? ' (metallic)' : ' (covalent)') : '—') + '</td><td>' + (e.ie != null ? Math.round(e.ie) : '—') + '</td><td>' + (e.en != null && e.g !== 18 ? e.en.toFixed(2) : '—') + '</td><td>' + (e.ea != null ? e.ea : '—') + '</td></tr>';
        }).join('');
        var ions = (data.ions || []).map(function(x){ return x.s + ' ' + x.r + ' pm'; }).join(', ');
        ref.innerHTML = '<p class="pt2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">The atoms</h3><p>Each atom is drawn to one scale: its cloud\'s radius is the element\'s atomic radius (metallic for metals, single-bond covalent for nonmetals; the two kinds differ, so a step from a metal to a nonmetal partly reflects the kind of radius). Shells are rings and electrons are dots on them (outer electrons bright, core electrons gray). This is a model: real electrons are not on circles, and the inner rings are not to scale. Noble gases form no bonds, so they have no bonded radius to compare; they are drawn at their period\'s halogen size with no edge.</p>' +
          '<h3 class="ls-title-l">The pull arrow</h3><p>By Coulomb\'s law the force on an outer electron grows with the charge pulling on it and falls with the square of the distance. The arrow\'s width follows a simple estimate: the protons minus the core electrons (the charge an outer electron feels), divided by the radius squared. Across a period the protons grow and the core stays the same, so the pull grows and the atom shrinks; down a group a whole shell is added, so the outer electrons sit farther out and the pull weakens.</p>' +
          '<h3 class="ls-title-l">Ionization energy dips</h3><p>The first ionization energy rises across a period with two kinds of exception. Group 13 (B, Al, Ga): the electron removed is the first in a new p subshell, a little farther out and shielded by the s electrons. Group 16 (O, S, Se): two p electrons share an orbital, and their repulsion makes one easier to remove. Tap Be then B, or N then O, with Ionization energy chosen: the electron is ringed.</p>' +
          '<h3 class="ls-title-l">Ions</h3><p>A cation loses its outer electrons; for these main group ions that empties the outer shell, so the ion is much smaller. An anion gains electrons with the same protons, so the electrons repel more and the ion is larger. Ionic radii (six-coordinate): ' + esc(ions) + '. Compare an ion with its own atom; an ionic radius and an atomic radius are measured in different ways.</p>' +
          '<h3 class="ls-title-l">Photoelectron spectra</h3><p>Each peak is one subshell. Its height is how many electrons it holds; its position is the energy needed to remove one (the binding energy). The axis is a log scale and decreases to the right, as the exam draws it, so the inner electrons sit at the left and the outermost at the right. More protons pull every electron harder, so from one element to the next every peak moves left. Tap a peak to light its electrons. On this tab every atom is drawn the same size: it shows the shells, not a size comparison (the Trends tab does that).</p>' +
          '<h3 class="ls-title-l">The data</h3><p>The table colors only the main groups of periods 1 to 4 (the elements the spectra cover); the transition metals are not shown (the thin rule between Ca and Ga marks where they would be). Every main group element through period 6, with electron affinity:</p><div class="table-wrap" tabindex="0" role="region" aria-label="Main group data"><table class="chem-data pt2-tbl"><caption>Main group elements, periods 1 to 6</caption><thead><tr><th scope="col">Symbol</th><th scope="col">Element</th><th scope="col">Radius (pm)</th><th scope="col">First IE (kJ/mol)</th><th scope="col">Electronegativity</th><th scope="col">Electron affinity (kJ/mol)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
          '<p class="bt-small">' + Object.keys(data.sources || {}).map(function(k){ return esc(data.sources[k]); }).join(' ') + '</p>' +
          '<div class="pt2-now"></div>' +
          '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How Test yourself checks') + '</h3>' + T.wrapTables(data.howItWorks || '') +
          '<p class="bt-small">Notes: <a href="../notes/periodic-trends.html">Periodic trends</a> · <a href="../notes/photoelectron-spectroscopy.html">Photoelectron spectroscopy</a></p>';
        refNow();
      }
      function refNow(){
        var box = ref.querySelector('.pt2-now'); if(!box) return;
        if(S.sel.length === 2){ var a = A(0), b = A(1); if(a.z !== b.z && !ionOf(a) && !ionOf(b) && TR.mainGroup(a) && TR.mainGroup(b) && TR.relation(a, b) !== 'other' && a.g !== 18 && b.g !== 18){ box.innerHTML = '<h3 class="ls-title-l">The explanation that earns the point, ' + a.s + ' and ' + b.s + '</h3><p>' + TR.why(a, b, S.key) + '</p>'; return; } }
        box.innerHTML = '';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(startTour, 60); });

      /* ================================================== TEST YOURSELF: the drill, unchanged */
      var qz = document.createElement('div'); qz.className = 'bt-pane bt-pane-quiz pt2-quiz';
      app.appendChild(qz);
      quiz(qz, data, M);
      var drillStage = ctx.studio ? ctx.studio.root.querySelector('.ls-drill-stage') : null, drillDock = ctx.studio ? ctx.studio.root.querySelector('.ls-drill') : qz.querySelector('.cd-problem');
      if(ctx.studio){ var dab = ctx.studio.root.querySelector('.bt-about'); if(dab) dab.remove(); }
      function shownMode(mode){
        S.mode = mode; tour.stop();
        stage.setAttribute('data-view', mode);
        if(mode !== 'explore'){ hideCue(false); return; }
        setTimeout(function(){ layoutNow(); if(!tour.active()) cue.show(); if(cue.active()) cue.place(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, onShow: shownMode,
        parts: [{ value: 'quiz', label: 'Problems', placed: true, stage: drillStage, dock: drillDock }],
        about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = '<p><b>Explore:</b> tap elements to draw their atoms to scale and compare them, see the pull of the nucleus on the outer electrons, make ions, and read each atom\'s photoelectron spectrum.</p><p><b>Test yourself:</b></p>' + (data.intro || ''); return d; })()],
        start: function(){ try{ if(/[?&#]seed=\d+/.test(location.search + location.hash) || /^#quiz\b/.test(location.hash)) return { mode: 'quiz', part: 'quiz' }; }catch(e){} return null; } };
      refHtml();
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shownMode('explore'); }
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G) layoutNow(true); });
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      else window.addEventListener('resize', function(){ layoutNow(); });
      window.__pt2 = {
        G: function(){ return G; }, busy: function(){ return now() < busyUntil; }, state: function(){ return { tab: S.tab, key: S.key, sel: S.sel.slice(), ion: Object.assign({}, S.ion), peak: S.peak, prev: S.prevSpec }; },
        drawn: function(){ return drawn.slice(); }, rOf: function(z, ion){ var e = byZ[z]; return rOf(e, ion ? IONS[e.s] : null); }, el: function(z){ return byZ[z]; }, ionOf: function(z){ var e = byZ[z]; return IONS[e.s] || null; },
        valText: function(z, ion, key){ var e = byZ[z]; return valText(e, ion ? IONS[e.s] : null, key); },
        set: function(o){ if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); } if(o.key){ var b = chips.querySelector('[data-k="' + o.key + '"]'); if(b) b.click(); } if(o.sel){ S.sel = o.sel.slice(); S.ion = o.ion || {}; S.peak = o.peak || null; S.prevSpec = o.prev || null; paintTable(); drawAtoms(false); drawSpectrum(false); paintCause(); } },
        pick: pick
      };
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }

  /* --------------------------------------------------------------- quiz */
  function quiz(app, data, M){
    var TR = M.trends, byZ = {};
    data.elements.forEach(function(e){ byZ[e.z] = e; });
    T.drill(app, data, {
      slug: 'periodic-trends-pes',
      generate: function(r, ctx){ return TR.generate(r, ctx, data.elements, data.ions); },
      types: [{ value: 'radius', label: 'Atomic radius' }, { value: 'ie', label: 'Ionization energy' }, { value: 'ie-dip', label: 'Ionization energy dips' }, { value: 'en', label: 'Electronegativity' },
        { value: 'ion', label: 'Ions' }, { value: 'pes-id', label: 'Identify from a spectrum' }, { value: 'pes-cmp', label: 'Compare two spectra' }],
      typeLabel: 'Kind of question',
      title: function(p){ return p.type === 'pes-id' ? 'Read the spectrum' : 'Predict, then explain'; },
      extra: function(host, p){
        if(p.type === 'pes-id'){
          // No subshell labels: naming the peaks is the second step.
          host.innerHTML = '<figure class="cd-fig ptx-qfig">' + TR.pesSvg(byZ[p.el], { w: phoneW() ? 380 : 560, h: phoneW() ? 380 : 240, labels: false, noSub: true, label: 'Photoelectron spectrum of an unknown atom: ' + byZ[p.el].pes.map(function(k){ return 'a peak at ' + k[1] + ' MJ/mol with relative height ' + k[2]; }).join('; ') + '.' }) + '</figure>';   // the axis title and the problem say the rest (pass 2)
          return;
        }
        if(p.type === 'pes-cmp'){
          // Both spectra on one shared axis, so the 1s peaks line up.
          var A = byZ[p.pair[0]], Bq = byZ[p.pair[1]], hiE = Math.max(A.pes[0][1], Bq.pes[0][1]) * 2.2, loE = 0.1, ph2 = phoneW() ? 230 : 170, pw2 = phoneW() ? 380 : 560;
          host.innerHTML = '<figure class="cd-fig ptx-qfig ptx-two">' + [A, Bq].map(function(e){
            return '<div class="ptx-twoone"><p class="ptx-pesh"><b>' + T.esc(e.n) + '</b> ' + TR.confHtml(e.conf) + '</p>' + TR.pesSvg(e, { w: pw2, h: ph2, hi: hiE, lo: loE }) + '</div>';
          }).join('') + '<figcaption class="bt-small">Same energy axis for both. Heights are relative numbers of electrons.</figcaption></figure>';
          return;
        }
        if(p.pair){
          var a = byZ[p.pair[0]], b = byZ[p.pair[1]];
          host.innerHTML = '<figure class="cd-fig ptx-qfig">' + miniTable([a, b]) + '<figcaption class="bt-small">Where the two elements sit on the table.</figcaption></figure>';
        }
      }
    });
    function phoneW(){ return (window.innerWidth || 1000) < 640; }
    function miniTable(mark){
      var c = [1, 2, 13, 14, 15, 16, 17, 18], cw = 40, ch = 40, g = [];
      data.elements.filter(function(e){ return e.g != null && c.indexOf(e.g) > -1 && e.p <= 6; }).forEach(function(e){
        var x = c.indexOf(e.g) * (cw + 3) + 2, y = (e.p - 1) * (ch + 3) + 2, on = mark.indexOf(e) > -1;
        g.push('<g class="ptx-cell' + (on ? ' is-sel' : ' is-quiet') + '"><rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="6"/><text class="ptx-s" x="' + (x + cw / 2) + '" y="' + (y + ch / 2 + 5) + '" text-anchor="middle">' + e.s + '</text></g>');
      });
      return '<svg class="chem-svg ptx-svg ptx-mini" viewBox="0 0 ' + (8 * 43 + 2) + ' ' + (6 * 43 + 2) + '" role="img" aria-label="The main groups of the periodic table with ' + mark.map(function(e){ return e.n; }).join(' and ') + ' highlighted.">' + g.join('') + '</svg>';
    }
  }

  if(window.LevlKit2) boot();
  else {
    var up = (window.ApChemBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; document.head.appendChild(sc);
  }
})();
