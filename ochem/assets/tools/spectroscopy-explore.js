/* Spectroscopy Lab, tools v2 Explore (docs/tools-v2-spectroscopy-brief.md). Loaded before spectroscopy.js, which calls
   window.OchemSpectroExplore(K, api) and hands the stage to the ochem adapter (OchemStudioKit.kit2) with the Test
   yourself parts. One idea: each feature of a spectrum comes from one part of the molecule. Two tabs:
     IR      the molecule above its IR spectrum; a scan knob on the wavenumber axis. In a band, the bond that absorbs
             there stretches on the molecule (faster for higher wavenumbers) and the band fills; between bands nothing
             moves. A tap on the spectrum jumps the knob to the band nearest the finger.
     ¹H NMR  the molecule above its ¹H spectrum, each signal with its H drawn as dots above it (the integration). Tap a
             signal or an atom: its equivalent H glow, the neighbors that split it glow faintly, and a splitting tree
             grows down from one line into the n + 1 lines of the signal.
   Every band and signal is the course's own record (spectroscopy.js COMPOUNDS, or the prediction for a drawn
   structure, spectra-predict.js); the molecule and the H on each atom come from nmrMap() (the builder's layout). */
(function(){
  'use strict';
  function f1(x){ return Math.round(x * 10) / 10; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var EL = { H:'h', C:'c', N:'n', O:'o', F:'x', Cl:'x', Br:'x', I:'x', S:'s' };
  var IR_START = ['ethanol', 'acetone', 'acetic', 'hexyne', 'acetonitrile-sp', 'ethylamine'];
  var NMR_START = ['etac', 'isopropanol-sp', 'toluene', 'pxylene', 'benzaldehyde', 'ethylamine'];
  var NEIGH = { s:0, d:1, t:2, q:3, quint:4, sext:5, sept:6, oct:7, non:8 };
  var NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  window.OchemSpectroExplore = function(K, api){
    function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }
    var C = api.COMPOUNDS, byId = {}; C.forEach(function(c){ byId[c.id] = c; });
    var stage = mk('div', 'sp2 pb2'), ex = mk('div', 'sp2-ex');
    var PURPOSE = { ir: 'Each kind of bond absorbs IR light at its own wavenumber.', nmr: 'Each set of equal H gives one signal, split by its neighbors.' };
    var head = K.head({ purpose: PURPOSE.ir, how: { label: 'Show me how', onClick: function(){ demo(); } } });
    var tabs = K.tabs({ label: 'Spectrum', items: [{ value: 'ir', label: 'IR', short: 'IR' }, { value: 'nmr', label: '¹H NMR', short: '¹H NMR' }], value: 'ir', onChange: function(v){ setTab(v); } });
    ex.appendChild(head.el); ex.appendChild(tabs.el);
    var box = mk('div', 'sp2-scene');
    box.innerHTML = '<svg class="sp2-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep"><defs>' + defs() + '</defs>' +
      '<rect class="sp2-wall" x="0" y="0" width="10" height="10" fill="url(#rs2g-bg)"/><g class="sp2-plot"></g><g class="sp2-tree"></g><g class="sp2-mol"></g><g class="sp2-lab"></g></svg>';
    ex.appendChild(box);
    var svg = box.querySelector('svg'), gP = svg.querySelector('.sp2-plot'), gT = svg.querySelector('.sp2-tree'), gM = svg.querySelector('.sp2-mol'), gL = svg.querySelector('.sp2-lab'), wall = svg.querySelector('.sp2-wall');
    var layer = K.layer(box);
    var pickL = mk('label', 'sp2-pick', '<span class="tk2-sr">Compound</span><select aria-label="Compound"></select>');
    layer.el.appendChild(pickL);
    var sel = pickL.querySelector('select');
    var hit = mk('div', 'sp2-hit'); hit.tabIndex = 0; hit.setAttribute('role', 'application'); hit.setAttribute('aria-roledescription', 'spectrum'); layer.el.appendChild(hit);
    var cause = K.cause({ label: 'Why' });
    var lines = mk('div', 'sp2-lines'); lines.appendChild(cause.el); ex.appendChild(lines);
    var live = mk('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); ex.appendChild(live);
    stage.appendChild(ex);
    var test = mk('div', 'sp2-test'); test.hidden = true; stage.appendChild(test);

    var S = { tab: 'ir', c: { ir: byId.ethanol, nmr: byId.etac }, band: null, sig: null, v: 3700, grow: 1 };
    var L = null, knob = null, cue = null, vib = 0, treeRaf = 0, cache = {};
    function cur(){ return S.c[S.tab]; }

    function defs(){
      function g(id){ return '<radialGradient id="sp2g-' + id + '" cx="0.36" cy="0.32" r="0.75"><stop offset="0" class="sp2s-' + id + '0"/><stop offset="0.55" class="sp2s-' + id + '1"/><stop offset="1" class="sp2s-' + id + '2"/></radialGradient>'; }
      return ['c', 'h', 'o', 'n', 'x', 's'].map(g).join('') +
        '<linearGradient id="rs2g-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rs2s-bg0"/><stop offset="1" class="rs2s-bg1"/></linearGradient>' +
        '<radialGradient id="rs2g-sh"><stop offset="0" class="rs2s-sh0"/><stop offset="1" class="rs2s-sh1"/></radialGradient>' +
        '<linearGradient id="sp2g-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sp2s-b0"/><stop offset="1" class="sp2s-b1"/></linearGradient>';
    }
    function fillPicker(){
      var start = S.tab === 'ir' ? IR_START : NMR_START, c = cur();
      var opt = function(x){ return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; };
      sel.innerHTML = '<optgroup label="Start here">' + start.map(function(id){ return opt(byId[id]); }).join('') + '</optgroup>' +
        '<optgroup label="More compounds">' + C.filter(function(x){ return start.indexOf(x.id) < 0; }).map(opt).join('') + '</optgroup>' +
        (c && c.predicted ? '<option value="__own">' + esc(c.name || 'Your molecule') + ' (predicted)</option>' : '') +
        '<option value="__draw">Draw your own…</option>';
      sel.value = c && c.predicted ? '__own' : c.id;
    }
    sel.addEventListener('change', function(){
      if(sel.value === '__draw'){ fillPicker(); if(api.openBuilder) api.openBuilder(); return; }
      if(sel.value === '__own') return;
      setCompound(byId[sel.value]);
    });

    /* ---- the molecule: the builder's layout, fitted to its region */
    function molOf(c){
      var k = (c.predicted ? 'p:' + c.formula + ':' + c.nmr.length : c.id);
      if(cache[k]) return cache[k];
      var map = api.nmrMap(c);
      if(!map) return null;
      var st = map.st, atoms = {}, H = {};
      Object.keys(map.mol.atoms).forEach(function(id){ var m = map.mol.atoms[id], a = st.atoms[id]; if(!a || !a.el || a.group) return;
        atoms[id] = { x: m.x, y: m.y, el: a.el, label: m.label || a.el }; H[id] = a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0); });
      var bonds = (map.mol.bonds || []).filter(function(b){ return atoms[b.a] && atoms[b.b]; }).map(function(b){ return { a: b.a, b: b.b, o: b.order || 1 }; });
      var nb = {}; bonds.forEach(function(b){ (nb[b.a] = nb[b.a] || []).push(b.b); (nb[b.b] = nb[b.b] || []).push(b.a); });
      return (cache[k] = { map: map, atoms: atoms, bonds: bonds, H: H, nb: nb });
    }

    /* ---- layout */
    function layout(){
      var W = Math.max(300, box.clientWidth), Hh = Math.max(360, box.clientHeight), phone = W < 600;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      wall.setAttribute('width', W); wall.setAttribute('height', Hh);
      var pad = phone ? 14 : 28, molTop = phone ? 56 : 60, split = Math.round(Hh * (S.tab === 'nmr' ? 0.37 : 0.42));
      var ins = S.tab === 'ir' ? Math.max(pad + (phone ? 6 : 16), 30) : pad + (phone ? 6 : 16), plot = { x0: ins, x1: W - ins, y0: split + (S.tab === 'nmr' ? (phone ? 92 : 104) : 26), y1: Hh - (S.tab === 'ir' ? (phone ? 76 : 80) : (phone ? 52 : 56)) };
      L = { W: W, H: Hh, phone: phone, mol: { x0: pad, x1: W - pad, y0: molTop, y1: split - 26 }, plot: plot, tree: { y0: split + 8, y1: plot.y0 - 12 } };
      pickL.style.left = pad + 'px'; pickL.style.top = (phone ? 10 : 14) + 'px';
      hit.style.left = plot.x0 + 'px'; hit.style.top = (S.tab === 'nmr' ? L.tree.y0 : plot.y0 - 10) + 'px'; hit.style.width = (plot.x1 - plot.x0) + 'px'; hit.style.height = (plot.y1 - (S.tab === 'nmr' ? L.tree.y0 : plot.y0 - 10) + 4) + 'px';
      fit();
      if(S.tab === 'ir') placeKnob(); else if(knob){ knob.el.remove(); knob = null; }
      draw();
      if(cue) cue.place();
    }
    function fit(){
      var m = molOf(cur()); L.m = m;
      if(!m) return;
      var ks = Object.keys(m.atoms), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      ks.forEach(function(k){ var a = m.atoms[k]; x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y); });
      var R = L.mol, rmax = L.phone ? 24 : 34, rw = R.x1 - R.x0 - 2 * rmax - 20, rh = R.y1 - R.y0 - 2 * rmax;
      // a molecule taller than it is wide lies down across a wide picture (benzaldehyde's ring and C=O)
      L.rot = (y1 - y0) > (x1 - x0) * 1.15 && rw > rh * 1.4;
      if(L.rot){ var t0 = x0, t1 = x1; x0 = -y1; x1 = -y0; y0 = t0; y1 = t1; }
      var bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
      var s = Math.min(rw / bw, rh / bh, L.phone ? 1.45 : 2.1);
      L.ms = s; L.mr = clamp(16 * s, 13, L.phone ? 21 : 30);
      L.mx = R.x0 + (R.x1 - R.x0) / 2 - (x0 + bw / 2) * s; L.my = R.y0 + (R.y1 - R.y0) / 2 - (y0 + bh / 2) * s;
    }
    function P(a){ var x = L.rot ? -a.y : a.x, y = L.rot ? a.x : a.y; return [L.mx + x * L.ms, L.my + y * L.ms]; }

    /* ---- IR: axis, trace, knob */
    var IRMAX = 4000, IRMIN = 500;
    function irX(cm){ var p = L.plot; return p.x0 + (IRMAX - cm) / (IRMAX - IRMIN) * (p.x1 - p.x0); }
    function irV(x){ var p = L.plot; return IRMAX - (x - p.x0) / (p.x1 - p.x0) * (IRMAX - IRMIN); }
    function irY(t){ var p = L.plot, top = p.y0 + 20; return top + (100 - t) / 100 * (p.y1 - top); }
    function bandAt(v){
      var c = cur(), best = null, bd = Infinity;
      (c.ir || []).forEach(function(b, i){ var reach = Math.max(14, b.w * 0.6), d = Math.abs(b.cm - v); if(d <= reach && d < bd){ bd = d; best = i; } });
      return best;
    }
    function placeKnob(){
      if(knob){ knob.place(); return; }
      knob = K.handle(layer, { key: 'ochem-sp-scan', label: 'Wavenumber scanned', value: S.v, min: IRMIN, max: IRMAX, step: 10,
        at: function(v){ return [irX(v), L.plot.y1 + 46]; }, dir: function(){ return 180; }, chip: false,
        pick: function(x){ return clamp(Math.round(irV(x) / 10) * 10, IRMIN, IRMAX); },
        keys: function(v, key, shift){
          // arrows jump from band to band (the bands are what there is to read); Page keys step 100
          var c = cur(), cms = (c.ir || []).map(function(b){ return b.cm; }).sort(function(a, b){ return b - a; });
          if(key === 'ArrowRight' || key === 'ArrowDown'){ var n = cms.filter(function(x){ return x < v - 5; })[0]; return n != null ? n : v; }
          if(key === 'ArrowLeft' || key === 'ArrowUp'){ var p = cms.filter(function(x){ return x > v + 5; }).pop(); return p != null ? p : v; }
          if(key === 'PageDown') return Math.max(IRMIN, v - 100);
          if(key === 'PageUp') return Math.min(IRMAX, v + 100);
          return undefined;
        },
        valuetext: function(v){ var i = bandAt(v), b = i == null ? null : cur().ir[i]; return v + ' per centimetre' + (b ? ', ' + b.label : ', no band'); },
        tag: function(v){ return v + ' cm⁻¹'; }, tagSide: function(v){ return irX(v) > L.W - 150 ? 'left' : 'right'; },
        bounds: function(){ return [L.plot.x0, 0, L.plot.x1, L.H]; },
        onStart: function(){ hideCue(); }, onInput: function(v){ scan(v); } });
    }
    function scan(v){
      S.v = v;
      var i = bandAt(v);
      if(i !== S.band){ S.band = i; draw(); words(); startVib(); }
      else { drawIR(); drawLabels(); }
    }
    function trace(c){
      var key = (c.id || 'p') + ':' + (L.plot.x1 - L.plot.x0) + ':' + (L.plot.y1 - L.plot.y0);
      if(cache['tr:' + key]) return cache['tr:' + key];
      var bands = api.irBands(c), d = '', step = Math.max(2, Math.round((IRMAX - IRMIN) / ((L.plot.x1 - L.plot.x0) * 1.5)));
      for(var cm = IRMAX; cm >= IRMIN; cm -= step) d += (cm === IRMAX ? 'M ' : ' L ') + f1(irX(cm)) + ' ' + f1(irY(api.irTAt(bands, cm)));
      return (cache['tr:' + key] = { d: d, bands: bands });
    }
    function drawIR(){
      var c = cur(), p = L.plot, h = '', tr = trace(c);
      h += '<rect class="sp2-plotbg" x="' + p.x0 + '" y="' + (p.y0 - 6) + '" width="' + (p.x1 - p.x0) + '" height="' + (p.y1 - p.y0 + 6) + '" rx="10"/>';
      var ticks = L.phone ? [4000, 3000, 2000, 1000] : [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500];
      ticks.forEach(function(t){ var x = irX(t); h += '<line class="sp2-grid" x1="' + f1(x) + '" y1="' + p.y0 + '" x2="' + f1(x) + '" y2="' + p.y1 + '"/>'; });
      // the band under the knob, filled from the 100% line down to the trace
      if(S.band != null){
        var b = c.ir[S.band], lo = b.cm + Math.max(20, b.w * 1.1), hi = b.cm - Math.max(20, b.w * 1.1), seg = 'M ' + f1(irX(lo)) + ' ' + f1(irY(100));
        for(var cm = lo; cm >= hi; cm -= 3) seg += ' L ' + f1(irX(cm)) + ' ' + f1(irY(api.irTAt(tr.bands, cm)));
        seg += ' L ' + f1(irX(hi)) + ' ' + f1(irY(100)) + ' Z';
        h += '<path class="sp2-bandfill" d="' + seg + '"/>';
      }
      h += '<path class="sp2-trace" d="' + tr.d + '"/>';
      // a small dot at the foot of every band the course explains: these are what there is to read (and to tap)
      (c.ir || []).forEach(function(b, i){ var x = irX(b.cm), y = irY(api.irTAt(tr.bands, b.cm)); h += '<circle class="sp2-bdot' + (i === S.band ? ' is-on' : '') + '" cx="' + f1(x) + '" cy="' + f1(y + 9) + '" r="' + (i === S.band ? 5.5 : 4) + '"/>'; });
      h += '<line class="sp2-axis" x1="' + p.x0 + '" y1="' + p.y1 + '" x2="' + p.x1 + '" y2="' + p.y1 + '"/>';
      var sx = irX(S.v); h += '<line class="sp2-scanline" x1="' + f1(sx) + '" y1="' + (p.y0 - 4) + '" x2="' + f1(sx) + '" y2="' + (p.y1 + 30) + '"/>';
      gP.innerHTML = h; gT.innerHTML = '';
    }

    /* ---- NMR: axis, signals with their dots, the splitting tree */
    var PPMHI = 12.5, PPMLO = 0;
    function nmX(ppm){ var p = L.plot; return p.x0 + (PPMHI - ppm) / (PPMHI - PPMLO) * (p.x1 - p.x0); }
    function lineSp(){ return L.phone ? 7 : 10; }
    function sigLines(s){
      var n = s.mult === 'dd' ? 2 : (NEIGH[s.mult] != null ? NEIGH[s.mult] : -1), sp = lineSp();
      if(s.mult === 'dd') return [[-1.5, 1], [-0.5, 1], [0.5, 1], [1.5, 1]].map(function(q){ return [q[0] * sp, q[1] / 4]; });
      if(n < 0){ return [[-2, 0.5], [-1.2, 0.8], [-0.4, 1], [0.5, 0.85], [1.3, 0.6], [2.1, 0.35]].map(function(q){ return [q[0] * sp, q[1] / 4.1]; }); }
      var out = [], tot = Math.pow(2, n);
      for(var k = 0; k <= n; k++) out.push([(k - n / 2) * sp, api.binomial(n, k) / tot]);
      return out;
    }
    function drawNMR(){
      var c = cur(), p = L.plot, h = '';
      h += '<rect class="sp2-plotbg" x="' + p.x0 + '" y="' + (L.tree.y0 - 4) + '" width="' + (p.x1 - p.x0) + '" height="' + (p.y1 - L.tree.y0 + 4) + '" rx="10"/>';
      var ticks = L.phone ? [12, 10, 8, 6, 4, 2, 0] : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
      ticks.forEach(function(t){ var x = nmX(t); h += '<line class="sp2-grid" x1="' + f1(x) + '" y1="' + p.y0 + '" x2="' + f1(x) + '" y2="' + p.y1 + '"/>'; });
      var maxH = Math.max.apply(null, c.nmr.map(function(s){ return s.h; })), top = p.y0 + 10, base = p.y1;
      L.dots = [];
      c.nmr.forEach(function(s, i){
        var x = nmX(s.ppm), tall = (base - top) * (0.35 + 0.65 * s.h / maxH), ls = sigLines(s), mx = Math.max.apply(null, ls.map(function(q){ return q[1]; }));
        ls.forEach(function(q){ var y = base - tall * q[1] / mx; h += '<line class="sp2-sig' + (i === S.sig ? ' is-on' : '') + (s.mult === 's' && /O|N/.test(s.label) ? ' is-broad' : '') + '" x1="' + f1(x + q[0]) + '" y1="' + f1(base) + '" x2="' + f1(x + q[0]) + '" y2="' + f1(y) + '"/>'; });
        L.dots.push({ i: i, x: x, top: base - tall, h: s.h });
      });
      h += '<line class="sp2-axis" x1="' + p.x0 + '" y1="' + p.y1 + '" x2="' + p.x1 + '" y2="' + p.y1 + '"/>';
      gP.innerHTML = h;
      drawTree();
    }
    // the integration as dots above each signal, columns pushed apart where signals sit close
    function dotsHtml(){
      var r = L.phone ? 3.2 : 3.8, gap = r * 2 + 2.2, minDx = r * 2 + 5, list = L.dots.slice().sort(function(a, b){ return a.x - b.x; }), h = '';
      for(var k = 1; k < list.length; k++) if(list[k].x - (list[k - 1].dx || list[k - 1].x) < minDx) list[k].dx = (list[k - 1].dx || list[k - 1].x) + minDx; else list[k].dx = list[k].x;
      if(list[0]) list[0].dx = list[0].x;
      list.forEach(function(d){
        var x = d.dx, y0 = d.top - 9;
        if(Math.abs(x - d.x) > 1) h += '<line class="sp2-lead" x1="' + f1(d.x) + '" y1="' + f1(d.top - 2) + '" x2="' + f1(x) + '" y2="' + f1(y0 + 2) + '"/>';
        for(var j = 0; j < d.h; j++) h += '<circle class="sp2-dot' + (d.i === S.sig ? ' is-on' : '') + '" cx="' + f1(x) + '" cy="' + f1(y0 - j * gap) + '" r="' + r + '"/>';
      });
      return h;
    }
    function drawTree(){
      var c = cur(), s = S.sig == null ? null : c.nmr[S.sig];
      if(!s){ gT.innerHTML = ''; return; }
      var n = s.mult === 'dd' ? 2 : NEIGH[s.mult], x = nmX(s.ppm), T = L.tree, h = '';
      if(n == null){ gT.innerHTML = ''; return; }
      var levels = Math.max(1, n), dy = Math.min(16, (T.y1 - T.y0 - 8) / (levels + 1)), sp = lineSp(), y = T.y0 + 6, pts = [0];
      var shown = Math.min(levels, Math.floor(S.grow * levels + 1e-6));
      h += '<line class="sp2-tline" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x) + '" y2="' + f1(y + dy * 0.7) + '"/>';
      for(var lv = 1; lv <= n; lv++){
        var nxt = [], wspan = s.mult === 'dd' ? (lv === 1 ? 2 : 1) : 1;
        pts.forEach(function(p0){ [-0.5, 0.5].forEach(function(sg){ var q = p0 + sg * sp * wspan; if(lv <= shown) h += '<line class="sp2-tline" x1="' + f1(x + p0) + '" y1="' + f1(y + dy * (lv - 1) + dy * 0.7) + '" x2="' + f1(x + q) + '" y2="' + f1(y + dy * lv + dy * 0.7) + '"/>'; nxt.push(q); }); });
        pts = nxt.filter(function(v, i, a){ return a.indexOf(v) === i || s.mult === 'dd'; });
      }
      gT.innerHTML = h;
    }

    /* ---- the molecule, with the lit bond stretching (IR) or the lit H glowing (NMR) */
    var lit = { atoms: [], bonds: [], nbr: [] };
    function litNow(){
      var c = cur(), m = L.m; lit = { atoms: [], bonds: [], nbr: [] };
      if(!m) return;
      if(S.tab === 'ir' && S.band != null){ var r = api.irLit(m.map, c.ir[S.band]); lit.atoms = r.atoms; lit.bonds = r.bonds; }
      if(S.tab === 'nmr' && S.sig != null){ lit.atoms = (m.map.sig[S.sig] || []).slice(); lit.nbr = neighbors(S.sig).atoms; }
    }
    // the H that split a signal: on the atoms next to one of its atoms (not in the same signal, not O–H or N–H, which
    // exchange); when that count is not the signal's n (a ≡C–H coupling across the triple bond), one atom further
    function neighbors(i){
      var c = cur(), m = L.m, s = c.nmr[i], own = m.map.sig[i] || [], a0 = own[0], want = s.mult === 'dd' ? 2 : NEIGH[s.mult];
      if(!a0 || /^(O|N)$/.test(m.atoms[a0] && m.atoms[a0].el)) return { atoms: [], n: 0, far: false };
      function ok(k){ return m.atoms[k] && m.H[k] > 0 && own.indexOf(k) < 0 && !/^(O|N)$/.test(m.atoms[k].el); }
      var near = (m.nb[a0] || []).filter(ok), n = near.reduce(function(t, k){ return t + m.H[k]; }, 0);
      if(want != null && n !== want){
        var far = []; (m.nb[a0] || []).forEach(function(k){ (m.nb[k] || []).forEach(function(j){ if(j !== a0 && ok(j) && far.indexOf(j) < 0) far.push(j); }); });
        var nf = far.reduce(function(t, k){ return t + m.H[k]; }, 0);
        if(nf === want && near.length === 0) return { atoms: far, n: nf, far: true };
      }
      return { atoms: near, n: n, far: false };
    }
    function drawMol(t){
      var m = L.m; if(!m){ gM.innerHTML = ''; return; }
      var c = cur(), b = S.band != null ? c.ir[S.band] : null, pos = {}, h = '';
      // the stretch: the two atoms of a lit bond move apart and together, at a rate that rises with the wavenumber
      var amp = K.reduced() ? 0 : Math.max(2.2, L.mr * 0.16), ph = b ? Math.sin(t * 2 * Math.PI * (b.cm / 1000) * 1.1) : 0;
      Object.keys(m.atoms).forEach(function(k){ pos[k] = P(m.atoms[k]); });
      if(b) lit.bonds.forEach(function(bd){ var A = pos[bd[0]], Z = pos[bd[1]], dx = Z[0] - A[0], dy = Z[1] - A[1], d = Math.hypot(dx, dy) || 1; pos[bd[0]] = [A[0] - dx / d * amp * ph * 0.5, A[1] - dy / d * amp * ph * 0.5]; pos[bd[1]] = [Z[0] + dx / d * amp * ph * 0.5, Z[1] + dy / d * amp * ph * 0.5]; });
      // NMR glows: the signal's H (teal) and its neighbors (amber)
      if(S.tab === 'nmr'){ lit.nbr.forEach(function(k){ var p = pos[k]; h += '<circle class="sp2-nglow" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + f1(L.mr * 1.7) + '"/>'; });
        lit.atoms.forEach(function(k){ var p = pos[k]; if(p) h += '<circle class="sp2-hglow" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + f1(L.mr * 1.9) + '"/>'; }); }
      m.bonds.forEach(function(bd){
        var A = pos[bd.a], Z = pos[bd.b], dx = Z[0] - A[0], dy = Z[1] - A[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, gap = Math.max(4, L.mr * 0.3);
        var on = lit.bonds.some(function(q){ return (q[0] === bd.a && q[1] === bd.b) || (q[0] === bd.b && q[1] === bd.a); });
        for(var j = 0; j < bd.o; j++){ var off = (j - (bd.o - 1) / 2) * gap; h += '<line class="sp2-stick' + (on ? ' is-on' : '') + '" x1="' + f1(A[0] + nx * off) + '" y1="' + f1(A[1] + ny * off) + '" x2="' + f1(Z[0] + nx * off) + '" y2="' + f1(Z[1] + ny * off) + '"/>'; }
      });
      Object.keys(m.atoms).forEach(function(k){
        var a = m.atoms[k], p = pos[k], g = EL[a.el] || 'c', r = L.mr * (a.label.length > 2 ? 1.12 : 1), fs = Math.max(11, Math.min(r * (a.label.length > 2 ? 0.66 : 0.85), 22));
        var on = S.tab === 'ir' && lit.atoms.indexOf(k) >= 0;
        // an X–H stretch: the H on that atom drawn out on its bond, moving in and out
        var hxy = on ? hOut(k, p, r, amp * ph) : null;
        if(hxy){ var hx = hxy[0], hy = hxy[1], hr = hxy[2];
          h += '<line class="sp2-stick is-on" x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(hx) + '" y2="' + f1(hy) + '"/>' +
            '<g class="sp2-ball"><circle class="sp2-b is-h" cx="' + f1(hx) + '" cy="' + f1(hy) + '" r="' + f1(hr) + '" fill="url(#sp2g-h)"/><text class="sp2-al is-h" x="' + f1(hx) + '" y="' + f1(hy + Math.max(11, hr) * 0.36) + '" text-anchor="middle" style="font-size:' + f1(Math.max(11, hr)) + 'px">H</text></g>'; }
        h += '<g class="sp2-ball' + (on ? ' is-on' : '') + '"><ellipse class="rs2-shadow" cx="' + f1(p[0] + r * 0.18) + '" cy="' + f1(p[1] + r * 0.9) + '" rx="' + f1(r * 0.95) + '" ry="' + f1(r * 0.34) + '"/>' +
          '<circle class="sp2-b is-' + g + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + f1(r) + '" fill="url(#sp2g-' + g + ')"/>' +
          '<text class="sp2-al is-' + g + '" x="' + f1(p[0]) + '" y="' + f1(p[1] + fs * 0.36) + '" text-anchor="middle" style="font-size:' + f1(fs) + 'px">' + esc(a.label.replace(/H(\d)/, function(q, n){ return 'H' + '₀₁₂₃₄₅₆₇₈₉'[+n]; })) + '</text></g>';
      });
      gM.innerHTML = h;
      L.pos = pos;
    }
    /* where the stretching H is drawn for an X–H band: out from the molecule's middle, only where it stays inside the
       molecule's region, clear of the other atoms and of the name, and on at most three atoms */
    function hOut(k, p, r, d){
      var m = L.m, ctr = center(), ux = p[0] - ctr[0], uy = p[1] - ctr[1], ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul; if(ul < 2){ ux = 0; uy = -1; }
      var hr = Math.max(8, L.mr * 0.5), reach = r + L.mr * 0.8 + d * 1.3, hx = p[0] + ux * reach, hy = p[1] + uy * reach, R = L.mol, far = r + L.mr * 0.8 + Math.abs(d) * 1.3 + 4;
      var fx = p[0] + ux * far, fy = p[1] + uy * far;
      if(fx - hr < R.x0 || fx + hr > R.x1 || fy - hr < 4 || fy + hr > R.y1 + 2) return null;
      var clash = Object.keys(m.atoms).some(function(j){ if(j === k) return false; var q = P(m.atoms[j]); return Math.hypot(q[0] - fx, q[1] - fy) < L.mr + hr + 2; });
      if(clash) return null;
      var used = lit.atoms.filter(function(j){ return j !== k; }).indexOf(k);
      if(lit.atoms.indexOf(k) > 2) return null;
      return [hx, hy, hr];
    }
    function center(){ var m = L.m, x = 0, y = 0, n = 0; Object.keys(m.atoms).forEach(function(k){ var p = P(m.atoms[k]); x += p[0]; y += p[1]; n++; }); return [x / n, y / n]; }

    /* ---- words on the picture */
    function drawLabels(){
      var c = cur(), p = L.plot, labs = [];
      if(S.tab === 'ir'){
        var ticks = L.phone ? [4000, 3000, 2000, 1000] : [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500];
        ticks.forEach(function(t){ labs.push({ x: irX(t), y: p.y1 + 18, a: 'middle', t: String(t), c: 'is-num' }); });
        labs.push({ x: p.x1 - 6, y: p.y0 + 10, a: 'end', t: 'wavenumber (cm⁻¹)', c: 'is-axis' });
        labs.push({ x: p.x0 + 6, y: p.y0 + 10, a: 'start', t: 'more light through', c: 'is-axis' });
        if(S.band != null){ var b = c.ir[S.band], tr = trace(c), y = irY(api.irTAt(tr.bands, b.cm)); labs.push({ x: irX(b.cm), y: Math.min(p.y1 - 30, y + 30), a: 'middle', t: short(b.label), c: 'is-band' }); }
      } else {
        var tk = L.phone ? [12, 10, 8, 6, 4, 2, 0] : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
        tk.forEach(function(t){ labs.push({ x: nmX(t), y: p.y1 + 18, a: 'middle', t: String(t), c: 'is-num' }); });
        labs.push({ x: p.x1, y: p.y1 + 36, a: 'end', t: 'chemical shift (ppm)', c: 'is-axis' });
        if(S.sig != null){ var s = c.nmr[S.sig], xs = nmX(s.ppm), wn = ((NEIGH[s.mult] || (s.mult === 'dd' ? 3 : 2)) * lineSp()) / 2 + 10, left = xs > (p.x0 + p.x1) / 2; labs.push({ x: xs + (left ? -wn : wn), y: L.tree.y0 + 16, a: left ? 'end' : 'start', t: api.MULT_NAME[s.mult] || s.mult, c: 'is-band' }); }
      }
      labs.push({ x: L.mol.x0 + (L.mol.x1 - L.mol.x0) / 2, y: L.mol.y1 + 20, a: 'middle', t: (c.name || 'Your molecule') + (c.predicted ? ' (predicted)' : ''), c: 'is-name is-state' });
      var h = (S.tab === 'nmr' ? dotsHtml() : '') + labs.map(function(l){ return '<text class="sp2-l ' + l.c + '" x="' + f1(l.x) + '" y="' + f1(l.y) + '" text-anchor="' + l.a + '">' + esc(l.t) + '</text>'; }).join('');
      gL.innerHTML = h;
      // keep words inside the picture and apart (the name and the band's name win)
      var els = [].slice.call(gL.querySelectorAll('text')), bb = els.map(function(e){ try{ return e.getBBox(); }catch(x){ return null; } });
      els.forEach(function(e, i){ var b2 = bb[i]; if(!b2) return; if(b2.x < 2) e.setAttribute('x', f1(+e.getAttribute('x') + 2 - b2.x)); if(b2.x + b2.width > L.W - 2) e.setAttribute('x', f1(+e.getAttribute('x') - (b2.x + b2.width - L.W + 2))); });
      bb = els.map(function(e){ try{ return e.getBBox(); }catch(x){ return null; } });
      function pri(e){ var c2 = e.getAttribute('class'); return /is-axis/.test(c2) ? 0 : /is-num/.test(c2) ? 1 : 5; }
      for(var i = 0; i < els.length; i++) for(var j = i + 1; j < els.length; j++){ var a = bb[i], z = bb[j]; if(!a || !z || els[i].style.display === 'none' || els[j].style.display === 'none') continue;
        if(a.x < z.x + z.width + 4 && z.x < a.x + a.width + 4 && a.y < z.y + z.height + 2 && z.y < a.y + a.height + 2) (pri(els[i]) <= pri(els[j]) ? els[i] : els[j]).style.display = 'none'; }
    }
    function short(l){ return String(l).replace(/ stretch.*$/, '').replace(/^(O–H|N–H) \((.*)\)$/, '$1 ($2)'); }

    function draw(t){
      if(!L) return;
      litNow();
      if(S.tab === 'ir') drawIR(); else drawNMR();
      drawMol(t || 0);
      drawLabels();
    }
    function startVib(){
      cancelAnimationFrame(vib);
      if(S.tab !== 'ir' || S.band == null || K.reduced() || stage.getAttribute('data-mode') === 'quiz') return;
      var t0 = performance.now();
      (function tick(now){ if(S.band == null || S.tab !== 'ir' || ex.hidden) return; drawMol((now - t0) / 1000); vib = requestAnimationFrame(tick); })(t0);
    }

    /* ---- the cause line */
    function words(){
      var c = cur();
      if(S.tab === 'ir'){
        var b = S.band != null ? c.ir[S.band] : null;
        if(!b){ cause.set([{ t: 'Slide the scan', role: 'scan' }, { t: 'stop on a dip', role: 'ir' }, { t: 'see which bond absorbs', role: 'ink' }]); say('At ' + S.v + ' per centimetre no bond of ' + c.name + ' absorbs.'); return; }
        var shape = b.w >= 120 ? 'broad' : b.w <= 30 ? 'sharp' : 'medium width', str = b.d >= 60 ? 'strong' : b.d < 30 ? 'weak' : 'medium';
        var bend = /substitut|ring$/.test(b.label);
        var look = [shape === 'medium width' ? '' : shape, str === 'medium' && shape !== 'medium width' ? '' : str].filter(Boolean).join(', ') + (shape === 'medium width' && str === 'medium' ? ' band' : '');
        cause.set([{ t: short(b.label).replace(/ \(.*\)$/, '') + (bend ? ' bends' : ' stretches'), role: 'ir' }, { t: 'absorbs at ' + b.cm + ' cm⁻¹', role: 'scan' }, { t: look, role: 'ink' }]);
        say(b.label + ' at ' + b.cm + ' per centimetre: ' + shape + ', ' + str + '. ' + (b.note || ''));
      } else {
        var s = S.sig != null ? c.nmr[S.sig] : null;
        if(!s){ cause.set([{ t: 'Tap a signal or an atom', role: 'hh' }, { t: 'see which H make it', role: 'ink' }]); say(c.name + ': ' + c.nmr.length + ' signals.'); return; }
        var name = api.MULT_NAME[s.mult] || s.mult, at = s.ppm.toFixed(2) + ' ppm';
        if(s.mult === 's' && /O–?H|N–?H|NH|OH|COOH/.test(s.label)){ cause.set([{ t: s.label + ' H swaps fast', role: 'hh' }, { t: 'no splitting', role: 'nb' }, { t: 'singlet at ' + at, role: 'ink' }]); }
        else if(s.mult === 'm'){ cause.set([{ t: s.h + ' H, unequal neighbors', role: 'hh' }, { t: 'lines overlap', role: 'nb' }, { t: 'multiplet at ' + at, role: 'ink' }]); }
        else if(s.mult === 'dd'){ cause.set([{ t: '2 different neighbors', role: 'nb' }, { t: '2 × 2 = 4 lines', role: 'hh' }, { t: 'dd at ' + at, role: 'ink' }]); }
        else { var nb = neighbors(S.sig), n = NEIGH[s.mult];
          cause.set([{ t: n ? (nb.far ? n + ' H across C≡C' : n + ' neighbor H') : 'No neighbor H', role: 'nb' }, { t: n + ' + 1 = ' + (n + 1) + (n ? ' lines' : ' line'), role: 'hh' }, { t: name + ' at ' + at, role: 'ink' }]); }
        say(s.label + ', ' + s.h + ' H, ' + name + ' at ' + at + '. ' + (s.note || ''));
      }
      if(api.onPick) api.onPick(S.tab, S.tab === 'ir' ? (S.band != null ? c.ir[S.band] : null) : (S.sig != null ? c.nmr[S.sig] : null), c);
    }
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- taps: the spectrum (both tabs) and the atoms (NMR) */
    function pickSig(i){
      hideCue();
      S.sig = i; S.grow = 0;
      cancelAnimationFrame(treeRaf);
      var c = cur(), s = i == null ? null : c.nmr[i], n = s ? (s.mult === 'dd' ? 2 : NEIGH[s.mult] || 0) : 0;
      cause.el.classList.add('is-wait');
      if(K.reduced() || !n){ S.grow = 1; draw(); cause.el.classList.remove('is-wait'); words(); return; }
      var t0 = performance.now(), ms = 260 * n;
      (function tick(now){ S.grow = clamp((now - t0) / ms, 0, 1); draw(); if(S.grow < 1) treeRaf = requestAnimationFrame(tick); else { cause.el.classList.remove('is-wait'); words(); } })(t0);
    }
    hit.addEventListener('pointerdown', function(e){
      var r = box.getBoundingClientRect(), k = layer.scale(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
      if(S.tab === 'ir'){
        var c = cur(), best = null, bd = 44;
        (c.ir || []).forEach(function(b){ var d = Math.abs(irX(b.cm) - x); if(d < bd){ bd = d; best = b.cm; } });
        var v = best != null ? best : clamp(Math.round(irV(x) / 10) * 10, IRMIN, IRMAX);
        if(knob){ knob.value(v); } scan(v); hideCue();
      } else {
        var bi = null, bdd = 30;
        L.dots.forEach(function(d){ var dd = Math.abs(d.x - x); if(dd < bdd){ bdd = dd; bi = d.i; } });
        if(bi != null) pickSig(bi);
      }
    });
    hit.addEventListener('keydown', function(e){
      if(S.tab !== 'nmr') return;
      var n = cur().nmr.length, order = cur().nmr.map(function(s, i){ return i; }).sort(function(a, b){ return cur().nmr[b].ppm - cur().nmr[a].ppm; });
      var at = order.indexOf(S.sig);
      if(e.key === 'ArrowRight' || e.key === 'ArrowDown'){ e.preventDefault(); pickSig(order[Math.min(n - 1, at + 1)]); }
      else if(e.key === 'ArrowLeft' || e.key === 'ArrowUp'){ e.preventDefault(); pickSig(order[Math.max(0, at < 0 ? 0 : at - 1)]); }
      else if(e.key === 'Escape'){ pickSig(null); }
    });
    box.addEventListener('pointerdown', function(e){
      if(S.tab !== 'nmr' || e.target.closest('.sp2-pick, .sp2-hit, .tk2-handle, .tk2-drag')) return;
      var r = box.getBoundingClientRect(), k = layer.scale(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, best = null, bd = L.mr * 1.6;
      Object.keys(L.pos || {}).forEach(function(id){ var p = L.pos[id], d = Math.hypot(p[0] - x, p[1] - y); if(d < bd){ bd = d; best = id; } });
      if(!best) return;
      var sigs = (L.m.map.bySig[best] || []);
      if(sigs.length) pickSig(sigs.length > 1 && sigs[0] === S.sig ? sigs[1] : sigs[0]);
    });

    function setTab(v){
      S.tab = v; S.band = null; S.sig = null; S.grow = 1; stage.setAttribute('data-tab', v);
      cancelAnimationFrame(vib); cancelAnimationFrame(treeRaf);
      head.purpose(PURPOSE[v]);
      hit.setAttribute('aria-label', v === 'ir' ? 'IR spectrum: tap a band' : '¹H NMR spectrum: tap a signal, or use the arrow keys');
      fillPicker(); layout();
      if(v === 'ir' && knob){ knob.value(S.v); scan(S.v); }
      words(); showCue();
      if(!K.reduced()){ svg.style.opacity = '0'; requestAnimationFrame(function(){ svg.style.transition = 'opacity .3s ease'; svg.style.opacity = '1'; setTimeout(function(){ svg.style.transition = ''; }, 320); }); }
    }
    function setCompound(c){
      if(!c) return;
      S.c[S.tab] = c; S.band = null; S.sig = null;
      cancelAnimationFrame(vib);
      fillPicker(); layout();
      if(S.tab === 'ir') scan(S.v);
      words();
      if(!K.reduced()){ gM.style.opacity = '0'; requestAnimationFrame(function(){ gM.style.transition = 'opacity .3s ease'; gM.style.opacity = '1'; setTimeout(function(){ gM.style.transition = ''; }, 320); }); }
      if(api.onCompound) api.onCompound(c);
    }

    /* ---- the one cue: at the knob (IR) or at the tallest signal (NMR) */
    function showCue(){
      hideCue(false);
      if(!L) return;
      if(S.tab === 'ir') cue = K.cue(layer, { key: 'ochem-sp-ir', text: 'Slide to scan', side: 'above', at: function(){ return [irX(S.v), L.plot.y1 - 34]; } });
      else { var c = cur(), i = 0; c.nmr.forEach(function(s, j){ if(s.h > c.nmr[i].h) i = j; });
        cue = K.cue(layer, { key: 'ochem-sp-nmr', text: 'Tap a signal', side: 'above', at: function(){ var d = (L.dots || []).filter(function(q){ return q.i === i; })[0], r = L.phone ? 3.2 : 3.8; return d ? [d.x, d.top - 14 - d.h * (r * 2 + 2.2)] : [L.W / 2, L.plot.y0]; } }); }
      if(!cue.show()) cue = null;
    }
    function hideCue(used){ if(cue){ cue.hide(used !== false); cue = null; } }
    function demo(){
      if(S.tab === 'ir'){ var c = cur(), b = c.ir[0]; if(!b || !knob) return; var from = S.v, t0 = performance.now(), ms = 1200;
        (function tick(now){ var k = clamp((now - t0) / ms, 0, 1), v = Math.round((from + (b.cm - from) * (1 - Math.pow(1 - k, 3))) / 10) * 10; knob.value(v); scan(v); if(k < 1) requestAnimationFrame(tick); })(t0); }
      else { var cc = cur(), i = 0; cc.nmr.forEach(function(s, j){ if((NEIGH[s.mult] || 0) > (NEIGH[cc.nmr[i].mult] || 0)) i = j; }); pickSig(i); }
    }

    if(window.ResizeObserver) new ResizeObserver(function(){ if(!ex.hidden && box.clientWidth) layout(); }).observe(box);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(L && !ex.hidden) layout(); });
    stage.spState = function(){ var c = cur(); return { tab: S.tab, name: c.name, band: S.band != null ? c.ir[S.band].label : null, sig: S.sig != null ? c.nmr[S.sig].label : null }; };

    return {
      stage: stage, test: test, head: head,
      start: function(q){
        if(q && q.c && byId[q.c]){ S.c.ir = byId[q.c]; S.c.nmr = byId[q.c]; }
        if(q && q.tab === 'nmr'){ tabs.value('nmr'); S.tab = 'nmr'; head.purpose(PURPOSE.nmr); }
        stage.setAttribute('data-tab', S.tab); fillPicker(); layout(); if(S.tab === 'ir') scan(S.v); words(); showCue();
      },
      show: function(mode){
        var q = mode === 'quiz';
        ex.hidden = q; test.hidden = !q; stage.setAttribute('data-mode', q ? 'quiz' : 'explore');
        if(q){ cancelAnimationFrame(vib); cancelAnimationFrame(treeRaf); if(S.grow < 1){ S.grow = 1; } cause.el.classList.remove('is-wait'); hideCue(false); }
        else { layout(); startVib(); }
      },
      setCompound: function(c){ if(S.tab !== 'ir' && S.tab !== 'nmr') return; setCompound(c); },
      compound: cur, tab: function(){ return S.tab; }
    };
  };
})();
