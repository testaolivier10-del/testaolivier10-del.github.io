/* First Weeks Lab (developmentalpsychology/tools/first-weeks-lab.html): docs/tools-v2-first-weeks-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each part of the body is built on its own days, many of them before a pregnancy is noticed. Left, an ordinary kitchen and its
   calendar. Right, the embryo at the stage of that day, with its size on a ruler. Below, one road of weeks on both clocks, a bar for each
   part while it is being built, and the knob: the day. Everything is read from V.day, which runs to S.st.day.

   The embryo: cells, the ball and the layers are painted here; day 16 to 30 from the back is lit from a height map (backView); from day 22
   its left side is blended from rendered frames (first-weeks-embryo.webp, scripts/scene-art/embryo.py). The heart beats at one beat a second,
   slower than life. Model and words: DvpMath.firstWeeksLab. Kit: LevlKit2 on the Tool Studio. Person: scripts/people/drawn. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.firstWeeksLab;
  if(!T || !X) return;
  var SLUG = 'first-weeks-lab', esc = T.esc, PI = Math.PI, D1 = X.D1;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function sm(a, b, x){ var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color for a part, on its bar and on its label at the embryo
  var INK = '#2A2233', COL = { tube: '#6B4FB0', heart: '#C22F3B', limbs: '#0F7285', eyes: '#8A5A00', ears: '#A23C7F', mouth: '#2F6C3E', brain: '#4B5F8F' }, GOLD = '#8A5A00';
  var STRIP = {"w":340,"h":400,"cols":6,"days":[22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,66,72,78,84],"at":{"22":{"heart":[164.0,160.4,31.4],"eye":[134.3,81.2,6.6],"ear":[206.9,101.0,6.6],"pa":[239.9,173.6,6.6],"fo":[230.0,292.4,6.6],"neck":[239.9,104.3,29.7],"t1":[253.1,157.1,29.0],"lum":[243.2,269.3,25.7],"sac":[223.4,318.8,20.5],"mid":[170.6,58.1,31.4],"face":[131.0,104.3,23.1],"jaw":[157.4,117.5,18.1],"cord1":[104.6,239.6,39.6]},"24":{"heart":[166.2,175.8,34.1],"eye":[134.3,94.4,8.2],"ear":[215.7,106.5,7.7],"pa":[244.8,190.1,8.8],"fo":[227.8,296.8,7.7],"neck":[249.2,113.1,31.9],"t1":[264.1,167.0,30.9],"lum":[246.5,277.0,27.1],"sac":[220.1,322.1,21.3],"mid":[170.6,65.8,35.8],"face":[128.8,121.9,23.7],"jaw":[158.5,134.0,18.7],"cord1":[102.4,246.2,33.5]},"26":{"heart":[168.4,191.2,36.8],"eye":[134.3,107.6,9.9],"ear":[224.5,112.0,8.8],"pa":[249.8,206.6,11.0],"fo":[225.6,301.2,8.8],"neck":[258.6,121.9,34.1],"t1":[275.1,176.9,32.8],"lum":[249.8,284.7,28.4],"sac":[216.8,325.4,22.2],"mid":[170.6,73.5,40.2],"face":[126.6,139.5,24.2],"jaw":[159.6,150.5,19.2],"cord1":[100.2,252.8,27.5]},"28":{"heart":[170.6,206.6,39.6],"eye":[134.3,120.8,11.6],"ear":[233.3,117.5,9.9],"pa":[254.8,223.1,13.2],"fo":[223.4,305.6,9.9],"neck":[268.0,130.7,36.3],"t1":[286.1,186.8,34.6],"lum":[253.1,292.4,29.7],"sac":[213.5,328.7,23.1],"mid":[170.6,81.2,44.6],"face":[124.4,157.1,24.8],"jaw":[160.7,167.0,19.8],"cord1":[98.0,259.4,21.4]},"30":{"heart":[173.1,209.1,39.6],"eye":[133.1,124.1,11.6],"ear":[230.8,122.4,10.3],"pa":[241.5,227.6,14.7],"fo":[217.6,308.5,10.9],"neck":[266.7,134.0,36.7],"t1":[284.4,188.4,35.9],"lum":[253.9,292.4,31.4],"sac":[214.3,328.7,23.9],"mid":[171.4,83.7,47.0],"face":[124.4,160.4,25.6],"jaw":[159.9,171.1,20.6],"cord1":[96.3,266.0,20.4]},"32":{"heart":[175.5,211.6,39.6],"eye":[131.8,127.4,11.7],"ear":[228.3,127.4,10.7],"pa":[228.3,232.2,16.2],"fo":[211.8,311.4,11.9],"neck":[265.5,137.3,37.1],"t1":[282.8,190.1,37.1],"lum":[254.8,292.4,33.0],"sac":[215.1,328.7,24.8],"mid":[172.2,86.1,49.5],"face":[124.4,163.7,26.4],"jaw":[159.0,175.2,21.4],"cord1":[94.7,272.6,19.3]},"34":{"heart":[178.0,214.0,39.6],"eye":[130.6,130.7,11.8],"ear":[225.9,132.4,11.1],"pa":[215.1,236.7,17.7],"fo":[206.1,314.3,12.9],"neck":[264.2,140.6,37.5],"t1":[281.1,191.8,38.4],"lum":[255.6,292.4,34.6],"sac":[216.0,328.7,25.6],"mid":[173.1,88.6,52.0],"face":[124.4,167.0,27.2],"jaw":[158.2,179.4,22.3],"cord1":[93.0,279.2,18.2]},"36":{"heart":[180.5,216.5,39.6],"eye":[129.3,134.0,11.9],"ear":[223.4,137.3,11.6],"pa":[201.9,241.2,19.1],"fo":[200.3,317.1,13.9],"neck":[263.0,143.9,38.0],"t1":[279.5,193.4,39.6],"lum":[256.4,292.4,36.3],"sac":[216.8,328.7,26.4],"mid":[173.9,91.1,54.5],"face":[124.4,170.3,28.1],"jaw":[157.4,183.5,23.1],"cord1":[91.4,285.8,17.2]},"38":{"heart":[183.8,219.0,39.6],"eye":[128.5,134.8,12.2],"ear":[219.3,143.9,11.6],"pa":[193.7,239.2,18.6],"fo":[188.3,319.6,14.2],"neck":[260.5,149.7,38.0],"t1":[275.4,196.7,40.0],"lum":[253.1,294.1,37.1],"sac":[215.1,329.5,27.2],"mid":[175.5,91.9,56.1],"face":[125.2,170.3,28.9],"jaw":[155.8,185.1,23.3],"cord1":[89.7,290.8,16.6]},"40":{"heart":[187.1,221.4,39.6],"eye":[127.7,135.6,12.5],"ear":[215.1,150.5,11.7],"pa":[185.4,237.1,18.1],"fo":[176.4,322.1,14.5],"neck":[258.0,155.4,38.0],"t1":[271.2,200.0,40.4],"lum":[249.8,295.7,37.9],"sac":[213.5,330.3,28.1],"mid":[177.2,92.8,57.8],"face":[126.0,170.3,29.7],"jaw":[154.1,186.8,23.4],"cord1":[88.1,295.7,16.0]},"42":{"heart":[190.4,223.9,39.6],"eye":[126.9,136.5,12.9],"ear":[211.0,157.1,11.8],"pa":[177.2,235.1,17.7],"fo":[164.4,324.6,14.8],"neck":[255.6,161.2,38.0],"t1":[267.1,203.3,40.8],"lum":[246.5,297.4,38.8],"sac":[211.8,331.2,28.9],"mid":[178.8,93.6,59.4],"face":[126.9,170.3,30.5],"jaw":[152.4,188.4,23.6],"cord1":[86.4,300.6,15.4]},"44":{"heart":[193.7,226.4,39.6],"eye":[126.0,137.3,13.2],"ear":[206.9,163.7,11.9],"pa":[168.9,233.0,17.2],"fo":[152.4,327.0,15.2],"neck":[253.1,167.0,38.0],"t1":[263.0,206.6,41.2],"lum":[243.2,299.0,39.6],"sac":[210.2,332.0,29.7],"mid":[180.5,94.4,61.0],"face":[127.7,170.3,31.4],"jaw":[150.8,190.1,23.8],"cord1":[84.8,305.6,14.9]},"46":{"heart":[194.5,228.1,39.6],"eye":[126.0,137.7,13.0],"ear":[205.2,164.5,11.9],"pa":[164.8,233.4,16.5],"fo":[147.5,329.9,14.5],"neck":[249.0,170.3,37.1],"t1":[258.9,209.1,41.2],"lum":[239.9,299.8,39.6],"sac":[209.4,332.0,30.5],"mid":[182.1,94.4,61.9],"face":[128.5,168.6,32.2],"jaw":[150.4,189.7,24.0],"cord1":[83.2,308.9,14.1]},"48":{"heart":[195.3,229.7,39.6],"eye":[126.0,138.1,12.9],"ear":[203.6,165.4,11.9],"pa":[160.7,233.8,15.8],"fo":[142.5,332.8,13.9],"neck":[244.8,173.6,36.3],"t1":[254.8,211.6,41.2],"lum":[236.6,300.6,39.6],"sac":[208.5,332.0,31.4],"mid":[183.8,94.4,62.7],"face":[129.3,167.0,33.0],"jaw":[150.0,189.3,24.3],"cord1":[81.5,312.2,13.4]},"50":{"heart":[196.2,231.4,39.6],"eye":[126.0,138.5,12.7],"ear":[201.9,166.2,11.9],"pa":[156.6,234.2,15.2],"fo":[137.6,335.7,13.2],"neck":[240.7,176.9,35.5],"t1":[250.6,214.0,41.2],"lum":[233.3,301.5,39.6],"sac":[207.7,332.0,32.2],"mid":[185.4,94.4,63.5],"face":[130.2,165.4,33.8],"jaw":[149.6,188.9,24.5],"cord1":[79.8,315.5,12.6]},"52":{"heart":[197.0,233.0,39.6],"eye":[126.0,138.9,12.5],"ear":[200.3,167.0,11.9],"pa":[152.4,234.6,14.5],"fo":[132.6,338.6,12.5],"neck":[236.6,180.2,34.6],"t1":[246.5,216.5,41.2],"lum":[230.0,302.3,39.6],"sac":[206.9,332.0,33.0],"mid":[187.1,94.4,64.3],"face":[131.0,163.7,34.6],"jaw":[149.1,188.4,24.8],"cord1":[78.2,318.8,11.9]},"54":{"heart":[196.6,233.0,39.2],"eye":[126.9,138.1,12.2],"ear":[199.5,165.8,11.7],"pa":[150.4,234.6,14.0],"fo":[131.0,340.2,12.1],"neck":[232.9,181.4,33.8],"t1":[243.2,217.3,40.8],"lum":[227.9,302.3,39.4],"sac":[206.1,331.6,33.4],"mid":[188.3,95.2,63.9],"face":[132.2,162.5,34.6],"jaw":[149.6,187.6,24.5],"cord1":[76.5,318.8,11.4]},"56":{"heart":[196.2,233.0,38.8],"eye":[127.7,137.3,11.9],"ear":[198.6,164.5,11.6],"pa":[148.3,234.6,13.5],"fo":[129.3,341.9,11.7],"neck":[229.2,182.7,33.0],"t1":[239.9,218.1,40.4],"lum":[225.9,302.3,39.3],"sac":[205.2,331.2,33.8],"mid":[189.6,96.1,63.5],"face":[133.5,161.2,34.6],"jaw":[150.0,186.8,24.3],"cord1":[74.9,318.8,10.9]},"58":{"heart":[195.8,233.0,38.4],"eye":[128.5,136.5,11.6],"ear":[197.8,163.3,11.4],"pa":[146.3,234.6,13.0],"fo":[127.7,343.5,11.3],"neck":[225.5,183.9,32.2],"t1":[236.6,219.0,40.0],"lum":[223.8,302.3,39.1],"sac":[204.4,330.8,34.2],"mid":[190.8,96.9,63.1],"face":[134.7,160.0,34.6],"jaw":[150.4,186.0,24.0],"cord1":[73.2,318.8,10.4]},"60":{"heart":[195.3,233.0,38.0],"eye":[129.3,135.6,11.2],"ear":[197.0,162.1,11.2],"pa":[144.2,234.6,12.5],"fo":[126.0,345.2,10.9],"neck":[221.8,185.1,31.4],"t1":[233.3,219.8,39.6],"lum":[221.8,302.3,38.9],"sac":[203.6,330.4,34.6],"mid":[192.0,97.7,62.7],"face":[135.9,158.8,34.6],"jaw":[150.8,185.1,23.8],"cord1":[71.6,318.8,9.9]},"66":{"heart":[193.7,227.2,37.4],"eye":[131.0,130.7,10.6],"ear":[196.3,155.9,10.7],"pa":[143.4,230.5,11.9],"fo":[122.7,345.2,10.5],"neck":[218.9,180.2,29.9],"t1":[230.4,214.0,38.4],"lum":[221.8,299.0,38.7],"sac":[203.6,328.7,35.2],"mid":[191.6,95.6,60.1],"face":[137.6,152.1,33.4],"jaw":[151.2,177.7,22.6],"cord1":[71.6,316.3,9.2]},"72":{"heart":[192.0,221.4,36.8],"eye":[132.6,125.8,9.9],"ear":[195.7,149.7,10.2],"pa":[142.5,226.4,11.2],"fo":[119.4,345.2,10.1],"neck":[216.0,175.2,28.5],"t1":[227.5,208.2,37.1],"lum":[221.8,295.7,38.4],"sac":[203.6,327.0,35.8],"mid":[191.2,93.6,57.4],"face":[139.2,145.6,32.2],"jaw":[151.6,170.3,21.4],"cord1":[71.6,313.9,8.6]},"78":{"heart":[190.4,215.7,36.2],"eye":[134.3,120.8,9.2],"ear":[195.0,143.5,9.7],"pa":[141.7,222.3,10.6],"fo":[116.1,345.2,9.7],"neck":[213.1,170.3,27.1],"t1":[224.6,202.5,35.9],"lum":[221.8,292.4,38.2],"sac":[203.6,325.4,36.4],"mid":[190.8,91.5,54.8],"face":[140.9,138.9,30.9],"jaw":[152.0,162.9,20.3],"cord1":[71.6,311.4,7.9]},"84":{"heart":[188.8,209.9,35.6],"eye":[135.9,115.8,8.6],"ear":[194.4,137.3,9.2],"pa":[140.9,218.1,9.9],"fo":[112.8,345.2,9.2],"neck":[210.2,165.4,25.7],"t1":[221.8,196.7,34.6],"lum":[221.8,289.1,38.0],"sac":[203.6,323.8,37.0],"mid":[190.4,89.4,52.1],"face":[142.5,132.4,29.7],"jaw":[152.4,155.4,19.1],"cord1":[71.6,308.9,7.3]}}}, IMG = {}, onArt = function(){};
  function img(n){ if(!IMG[n]){ var i = new Image(), sc = document.querySelector('script[src*="scene-fx"]'), me = document.querySelector('script[src*="tools/first-weeks-lab.js"]'); i.onload = function(){ onArt(); }; i.src = n === 'embryo' ? (me ? me.src.replace(/first-weeks-lab\.js.*$/, '') : '../assets/tools/') + 'first-weeks-embryo.webp' : (sc ? sc.src.replace(/scene-fx\.js.*$/, '') : '../../assets/course/') + 'people/' + n + '.webp'; IMG[n] = i; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }

  /* the back of the embryo, day 16 to 30, as a height map with one light: a plate, a groove with two rims, a zipper that starts in the middle
     (day 22), reaches the head end by day 25 and the tail end by day 28. Beads beside it are the somites. */
  var BW = 150, BH = 300, backC = null, backDay = -9;
  function shut(d){ return d < 21.5 ? null : [mix(0.42, 0, sm(21.5, 25, d)), mix(0.46, 1.02, sm(21.5, 28, d))]; }
  function backView(d){
    d = clamp(d, 16, 30); if(backC && Math.abs(d - backDay) < 0.04) return backC; if(!backC){ backC = document.createElement('canvas'); backC.width = BW; backC.height = BH; } backDay = d;
    var c = backC.getContext('2d'), I = c.createImageData(BW, BH), H = new Float32Array(BW * BH), A = new Float32Array(BW * BH), Q = new Float32Array(BW * BH), z = shut(d), slim = sm(17, 27, d), rise = sm(17, 20, d), some = clamp((d - 20) * 3.4, 0, 28), x, y, i;
    for(y = 0; y < BH; y++){
      var s = (y + 0.5) / BH * 1.08 - 0.04, hw = mix(mix(0.86, 0.60, sm(0.05, 0.9, s)), mix(0.60, 0.30, sm(0.16, 0.42, s)) * mix(1, 0.72, sm(0.7, 1, s)), slim) * Math.sqrt(clamp(1 - Math.pow(Math.max(0, 1 - s / 0.17), 2.2), 0, 1)) * Math.sqrt(clamp(1 - Math.pow(Math.max(0, (s - 0.80) / 0.20), 2.2), 0, 1)), gap = 0;
      if(z) gap = s < z[0] ? sm(0, 0.16, z[0] - s) * mix(0.24, 0.16, sm(22, 25, d)) : s > z[1] ? sm(0, 0.22, s - z[1]) * 0.15 : 0; else gap = mix(0.09, mix(0.25, 0.13, sm(0.1, 0.5, s)), rise);
      gap = Math.min(gap, hw * 0.62);
      for(x = 0; x < BW; x++){
        i = y * BW + x; var u = (x + 0.5) / BW * 2 - 1, a = Math.abs(u), e = a / Math.max(hw, 0.001); A[i] = clamp((hw - a) * BW * 0.5 + 0.5, 0, 1) * (s > 0 && s < 1 ? 1 : 0); if(!A[i]) continue;
        var h = 0.30 * Math.sqrt(Math.max(0, 1 - e * e)) * mix(0.45, 1, slim), rim = Math.exp(-Math.pow((a - gap) / 0.055, 2)), dip = gap > 0.012 ? sm(0, gap, gap - a) : 0; h += rim * (gap > 0.012 ? 0.13 * rise : 0.085) - dip * 0.24 * rise; Q[i] = gap > 0.012 ? Math.max(dip, rim * 0.35) * rise : rim * 0.55;
        if(some > 0){ var k = (s - 0.36) / 0.0195, n = Math.floor(k); if(n >= 0 && n < some){ var fr = k - n - 0.5, on = clamp(some - n, 0, 1); h += 0.055 * on * Math.exp(-Math.pow(fr / 0.30, 4)) * Math.exp(-Math.pow((a - Math.max(0.135, gap + 0.08)) / 0.055, 4)); } }
        H[i] = h;
      }
    }
    for(y = 0; y < BH; y++) for(x = 0; x < BW; x++){ i = y * BW + x; if(!A[i]) continue; var gx = (H[y * BW + Math.min(BW - 1, x + 1)] - H[y * BW + Math.max(0, x - 1)]) * BW * 0.25, gy = (H[Math.min(BH - 1, y + 1) * BW + x] - H[Math.max(0, y - 1) * BW + x]) * BW * 0.25, l = Math.sqrt(gx * gx + gy * gy + 1), dif = clamp((gx * 0.42 + gy * 0.62 + 0.66) / l, 0, 1), rimL = Math.pow(1 - 1 / l, 1.6), v = (0.26 + 0.92 * dif) * (1 - q * 0.16), q = Q[i], o = i * 4, R = mix(236, 150, q * 0.75), Gn = mix(158, 110, q * 0.85), B = mix(136, 186, q * 0.8); I.data[o] = R * v + rimL * 70; I.data[o + 1] = Gn * v + rimL * 34; I.data[o + 2] = B * v + rimL * 26; I.data[o + 3] = A[i] * 255; }
    c.putImageData(I, 0, 0); return backC;
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var PRE = [['know', 'Before anyone knows', 'Unnoticed', 10], ['tube', 'The neural tube closes', 'Tube', 28], ['hands', 'Hands take shape', 'Hands', 44], ['late', 'A late exposure', 'Late', 70], ['folic', 'Folic acid at the test', 'Folic acid', 16]];
    var EX = { day: 3, mark: null }, PRESET = '', S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { day: 3, page: 0, mark: 0 }, play = 0, P0 = 0;

    /* ---- the stage */
    var stage = el('div', 'fw-stage'), head = K.head({ purpose: 'Many parts begin before a pregnancy is noticed', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pre = el('div', 'fw-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Five moments'); PRE.forEach(function(p){ var b = el('button', 'fw-p', '<span class="fw-long">' + p[1] + '</span><span class="fw-short">' + p[2] + '</span>'); b.type = 'button'; b.dataset.id = p[0]; b.setAttribute('aria-label', p[1]); b.addEventListener('click', function(){ preset(p[0]); }); pre.appendChild(b); });
    var bar = el('div', 'fw-bar'), bMark = el('button', 'fw-b', ''), bPlay = el('button', 'fw-b is-main', ''); [bMark, bPlay].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    bMark.addEventListener('click', function(){ var st = S.st; stop(); first(); st.mark = st.mark ? null : { d: st.day }; PRESET = ''; V.mark = 0; tour.did('mark'); sync(); words(); if(K.reduced()) fade(); wake(); use('mark'); });
    bPlay.addEventListener('click', function(){ togglePlay(); });
    var row = el('div', 'fw-row'); row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'fw-scene', '<svg class="fw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What this day shows' }), why = el('div', 'fw-why'); why.appendChild(cause.el); var care = el('p', 'fw-care', esc(X.CARE));
    var below = el('div', 'fw-below'); below.hidden = true; var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, care, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }
    function use(w){ T.event('developmentalpsychology-tool-use', { tool: SLUG, what: w }); }

    /* ---- the one control */
    var kD = K.drag(layer, { key: 'dvp-fw-day', label: 'Day after conception', min: 0, max: D1, step: 1, value: 3, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return 'day ' + v; }, onInput: function(v){ stop(); first(); S.st.day = v; if(!S.q && PRESET && PRESET !== 'folic' && PRESET !== 'late') PRESET = ''; if(v >= 22) tour.did('day'); sync(); words(); wake(); } });
    function first(){ cue.hide(true); }
    function preset(id){ stop(); first(); var p = PRE.filter(function(x){ return x[0] === id; })[0]; PRESET = id; EX.day = p[3]; EX.mark = id === 'late' ? { d: p[3] } : id === 'folic' ? { d: p[3], folic: 1 } : null; V.mark = 0; tour.did('case'); if(K.reduced()) fade(); sync(); words(); wake(); use('preset-' + id); }
    function togglePlay(){ first(); var st = S.st; if(K.reduced()){ st.day = st.day >= D1 ? 0 : Math.min(D1, st.day + 7); fade(); sync(); words(); wake(); return; } if(play){ stop(); return; } if(st.day >= D1){ st.day = 0; V.day = 0; } if(!S.q){ PRESET = ''; st.mark = null; } play = 1; P0 = st.day; sync(); words(); wake(); use('play'); }
    function stop(){ if(play){ play = 0; sync(); } }
    function label(b, k, h, a){ if(b.dataset.k === k) return; b.dataset.k = k; b.innerHTML = h; b.setAttribute('aria-label', a); }
    function sync(){
      var q = S.q, st = S.st, m = st.mark; pre.hidden = !!q; bMark.hidden = !!q; if(kD.value() !== st.day) kD.value(st.day);
      label(bMark, m ? 'c' : 'm', m ? '<span class="fw-long">Clear the mark</span><span class="fw-short">Clear</span>' : '<span class="fw-long">Mark an exposure</span><span class="fw-short">Exposure</span>', m ? 'Clear the mark' : 'Mark an exposure on this day');
      [].forEach.call(pre.children, function(b){ var on = b.dataset.id === PRESET; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var t = K.reduced() ? (st.day >= D1 ? 'Again' : 'Next week') : play ? 'Pause' : 'Play'; label(bPlay, t, K.icon(play ? 'pause' : 'play') + '<span>' + t + '</span>', t === 'Play' ? 'Play the days' : t);
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, home = vw >= 1000 || vh <= 540 && vw >= 640 || S.q ? row : layer.el; if(bar.parentNode !== home) home.appendChild(bar); row.hidden = !!S.q;
      if(vw >= 1000){ scene.style.height = ''; return; } if(vh <= 540 && vw >= 640){ scene.style.height = clamp(vh - 84, 300, 420) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 480 : 600) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 104 : 120)), ph ? 500 : 600, ph ? 600 : 780) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var wide = W >= 640, low = H < 430, nar = W < 520, n = X.PARTS.length, g = { W: W, H: H, wide: wide, low: low, nar: nar, bh: low ? 8 : nar ? 11 : H > 560 ? 14 : 12, gap: low ? 3.5 : nar ? 5 : 5 };
      g.lab = nar ? 82 : 168; g.x0 = g.lab + (nar ? 14 : 18); g.x1 = W - (nar ? 18 : 34); g.axis = low ? 44 : nar ? 58 : 60; g.strip = n * (g.bh + g.gap) + g.axis + (low ? 8 : 14); g.floor = H - g.strip; g.ay = g.floor + (low ? 7 : 12) + n * (g.bh + g.gap) + (low ? 15 : 20);
      var kh = wide ? g.floor : Math.round(g.floor * 0.41), kw = wide ? Math.round(clamp(W * 0.37, 230, 500)) : W; g.k = [0, 0, kw, kh]; g.e = wide ? [kw, 0, W - kw, g.floor] : [0, kh, W, g.floor - kh]; g.trk = [g.x0, g.ay, g.x1, g.ay]; kD.place(g.trk); g.inBar = bar.parentNode === layer.el;
      G = g; bg = null; sync(); paint(); if(cue.active()) cue.place();
    }
    function xd(d){ return G.x0 + (G.x1 - G.x0) * d / D1; }

    /* ================================================================ motion */
    var raf = 0, last = 0, now0 = 0, seen = true, idle = 0;
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function pageOf(d){ return X.addDays(2, 4, Math.floor(d) + 14)[0] - 2; } // March, April, May, June
    function wake(){ idle = 0; if(K.reduced()){ V.day = S.st.day; V.page = pageOf(V.day); V.mark = 1; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ wake(); return; }
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016, st = S.st; last = t; now0 += dt; idle += dt;
      if(play){ idle = 0; P0 = Math.min(D1, P0 + dt * (P0 < 30 ? 3.2 : 5)); V.day = P0; if(P0 >= D1) play = 0; var n = Math.floor(P0); if(n !== st.day){ st.day = n; kD.value(n); words(); } if(!play) sync(); }
      else if(V.day !== st.day){ idle = 0; var d = st.day - V.day, stp = clamp(Math.abs(d) * (1 - Math.exp(-dt / 0.14)), 0, 46 * dt); V.day = Math.abs(d) < 0.03 ? st.day : V.day + Math.sign(d) * stp; }
      var pg = pageOf(V.day); if(Math.abs(V.page - pg) > 0.001){ idle = 0; V.page += clamp(pg - V.page, -dt * 2.4, dt * 2.4); } if(V.mark < 1){ V.mark = Math.min(1, V.mark + dt / 0.4); idle = 0; }
      if(idle < 1.2 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function tw(c, t, px, w){ c.font = (w || 900) + ' ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, col, al, px, lo, hi){ var w = tw(c, t, px) + px * 1.3, h = px * 1.72, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, lo == null ? 3 : lo, (hi == null ? G.W - 3 : hi) - w); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); text(c, t, x0 + px * 0.65, y + 0.6, px, '#fff', 'left', 900); return [x0, x0 + w]; }
    function lin(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(q, i){ g.addColorStop(a.length > 1 ? i / (a.length - 1) : 0, q); }); return g; }
    function rad(c, x, y, r, a, fx, fy){ var g = c.createRadialGradient(x + (fx || 0) * r, y + (fy || 0) * r, 0, x, y, r); a.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

    /* everything that never changes: the kitchen without its calendar and person, the inside of the uterus, the paper of the road */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), k = G.k, e = G.e, i, w = k[2], h = k[3], u = h / 330; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = lin(c, 0, 0, 0, h, ['#F6EBDA', '#EAD9C0']); c.fillRect(0, 0, w, h);
      var ct = h * 0.70; // counter: tiles above it, doors below
      c.fillStyle = '#DCE9E6'; c.fillRect(0, ct - h * 0.20, w, h * 0.20); c.strokeStyle = 'rgba(120,150,150,.4)'; c.lineWidth = 1; for(i = 0; i < w; i += 26 * u + 8){ c.beginPath(); c.moveTo(i, ct - h * 0.20); c.lineTo(i, ct); c.stroke(); } c.beginPath(); c.moveTo(0, ct - h * 0.10); c.lineTo(w, ct - h * 0.10); c.stroke();
      c.fillStyle = lin(c, 0, ct, 0, h, ['#7FA39B', '#64897F']); c.fillRect(0, ct, w, h - ct); c.strokeStyle = 'rgba(40,70,62,.45)'; c.lineWidth = 1.5; var dw = Math.max(70, w / 5); for(i = 0; i < w; i += dw){ round(c, i + 6, ct + h * 0.075, dw - 12, h, 5); c.stroke(); c.fillStyle = '#E8D9A8'; round(c, i + dw - 20, ct + h * 0.11, 5, h * 0.06, 2.5); c.fill(); }
      c.fillStyle = lin(c, 0, ct - 4, 0, ct + h * 0.045, ['#C89A66', '#A5774A']); c.fillRect(0, ct - 3, w, h * 0.045 + 3); c.fillStyle = 'rgba(60,35,10,.22)'; c.fillRect(0, ct + h * 0.045, w, h * 0.022);
      c.fillStyle = lin(c, 0, h * 0.93, 0, h, ['#A98258', '#C39B6C']); c.fillRect(0, h * 0.93, w, h * 0.07); c.fillStyle = 'rgba(50,30,10,.35)'; c.fillRect(0, h * 0.925, w, 3);
      // a plant
      var px = w * (G.wide ? 0.93 : 0.95), py = ct - 3; c.fillStyle = '#C7683F'; c.beginPath(); c.moveTo(px - 15 * u, py - 26 * u); c.lineTo(px + 15 * u, py - 26 * u); c.lineTo(px + 11 * u, py); c.lineTo(px - 11 * u, py); c.closePath(); c.fill(); for(i = 0; i < 9; i++){ var a = -PI / 2 + (i - 4) * 0.27, L = (34 + rnd(i, 3) * 20) * u; c.strokeStyle = ['#3F7D4A', '#57985C', '#2F6A3E'][i % 3]; c.lineWidth = 5.5 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py - 25 * u); c.quadraticCurveTo(px + Math.cos(a) * L * 0.4, py - 30 * u - L * 0.6, px + Math.cos(a) * L, py - 27 * u + Math.sin(a) * L); c.stroke(); }
      c.restore();
      // inside the uterus: deep and warm, with folds of the lining all round
      c.save(); c.beginPath(); c.rect(e[0], e[1], e[2], e[3]); c.clip(); var ex = e[0] + e[2] / 2, ey = e[1] + e[3] / 2, R = Math.hypot(e[2], e[3]) / 2; c.fillStyle = rad(c, ex, ey, R, [[0, '#7A3345'], [0.45, '#592338'], [1, '#2C1022']]); c.fillRect(e[0], e[1], e[2], e[3]);
      for(i = 0; i < 70; i++){ var an = rnd(i, 21) * PI * 2, rr = 0.80 + rnd(i, 22) * 0.34, bx = ex + Math.cos(an) * e[2] * 0.56 * rr, by = ey + Math.sin(an) * e[3] * 0.60 * rr, br = (16 + rnd(i, 23) * 34) * Math.max(0.55, e[3] / 420); c.fillStyle = rad(c, bx, by, br, [[0, 'rgba(196,92,104,.40)'], [0.6, 'rgba(150,58,78,.28)'], [1, 'rgba(110,38,60,0)']], -0.3, -0.4); c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill(); }
      c.restore(); c.fillStyle = lin(c, e[0], 0, e[0] + 10, 0, ['rgba(20,5,15,.45)', 'rgba(20,5,15,0)']); if(G.wide) c.fillRect(e[0], 0, 10, G.floor);
      c.fillStyle = '#FBF6EA'; c.fillRect(0, G.floor, G.W, G.strip); c.fillStyle = 'rgba(60,50,30,.25)'; c.fillRect(0, G.floor, G.W, 1.5); return v;
    }

    /* ---- the kitchen */
    function kitchen(c){
      var k = G.k, w = k[2], h = k[3], u = h / 330, d = V.day, rd = K.reduced(), i, ct = h * 0.70; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
      var wx = w * (G.wide ? 0.60 : 0.76), ww = w * (G.wide ? 0.33 : 0.21), hi0 = G.inBar && !G.wide, wy = h * 0.09 + (hi0 ? 44 : 0), wh = hi0 ? h * 0.26 : h * 0.34; // the window: buds, then leaves, as the weeks pass
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.fillStyle = lin(c, 0, wy, 0, wy + wh, ['#8CC7E8', '#DDF0F6']); c.fillRect(wx, wy, ww, wh); c.fillStyle = 'rgba(255,255,255,.85)'; for(i = 0; i < 2; i++){ var cxx = wx + ((rnd(i, 5) + (rd ? 0 : now0 * 0.012)) % 1.3 - 0.15) * ww, cy = wy + wh * (0.2 + 0.2 * i); [[0, 0, 11], [12, -4, 14], [26, 0, 10]].forEach(function(b){ c.beginPath(); c.ellipse(cxx + b[0] * u, cy + b[1] * u, b[2] * u * 1.3, b[2] * u * 0.75, 0, 0, 7); c.fill(); }); }
      c.fillStyle = '#9CC58A'; c.beginPath(); c.ellipse(wx + ww * 0.5, wy + wh * 1.12, ww * 0.9, wh * 0.36, 0, 0, 7); c.fill(); c.strokeStyle = '#7A5A42'; c.lineCap = 'round'; c.lineWidth = 5 * u; c.beginPath(); c.moveTo(wx + ww * 0.78, wy + wh); c.lineTo(wx + ww * 0.76, wy + wh * 0.42); c.stroke(); c.lineWidth = 2.4 * u; [[-0.16, 0.30], [0.12, 0.26], [-0.08, 0.16], [0.2, 0.42]].forEach(function(b){ c.beginPath(); c.moveTo(wx + ww * 0.765, wy + wh * 0.6); c.lineTo(wx + ww * (0.765 + b[0]), wy + wh * b[1]); c.stroke(); }); var lf = sm(4, 60, d); for(i = 0; i < 26; i++){ var la = rnd(i, 31) * 6.28, lr = Math.sqrt(rnd(i, 32)); c.fillStyle = hex(['#E7A9BE', '#F0C3D0', '#DD93AE'][i % 3], ['#5E9A4E', '#76B05F', '#4C8A44'][i % 3], sm(20, 44, d + rnd(i, 33) * 10)); c.beginPath(); c.arc(wx + ww * 0.775 + Math.cos(la) * lr * ww * 0.24 + (rd ? 0 : Math.sin(now0 * 0.8 + i) * 0.7), wy + wh * 0.32 + Math.sin(la) * lr * wh * 0.26, (2 + 6.5 * lf) * u, 0, 7); c.fill(); }
      c.restore(); c.strokeStyle = '#FFFDF8'; c.lineWidth = 7 * u; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 4 * u; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke(); c.strokeStyle = 'rgba(90,70,40,.35)'; c.lineWidth = 1; c.strokeRect(wx - 3.5 * u, wy - 3.5 * u, ww + 7 * u, wh + 7 * u);
      // on the counter: a mug that steams, then the test, then the folic acid if it was started
      var mx = w * (G.wide ? 0.72 : 0.79), my = ct - 2; c.fillStyle = lin(c, mx - 9 * u, 0, mx + 11 * u, 0, ['#F9F6EE', '#D3CCBE']); round(c, mx - 10 * u, my - 24 * u, 21 * u, 24 * u, 3); c.fill(); c.strokeStyle = '#D9D2C4'; c.lineWidth = 3.4 * u; c.beginPath(); c.arc(mx + 12 * u, my - 13 * u, 6.5 * u, -1.3, 1.3); c.stroke(); for(i = 0; i < 2; i++){ var pp = rd ? 0.45 : (now0 * 0.35 + i * 0.5) % 1; c.strokeStyle = 'rgba(140,130,120,' + (0.4 * Math.sin(pp * PI)).toFixed(3) + ')'; c.lineWidth = 2.6 * u; c.beginPath(); c.moveTo(mx - 3 * u + i * 6 * u, my - 26 * u - pp * 14 * u); c.quadraticCurveTo(mx + (i ? 6 : -9) * u, my - 34 * u - pp * 16 * u, mx + (i ? 2 : -2) * u, my - 42 * u - pp * 18 * u); c.stroke(); }
      var fo = S.st.mark && S.st.mark.folic && d >= S.st.mark.d - 0.5 || S.q && S.q.done && S.q.p.folic; if(fo){ var fx = w * (G.wide ? 0.835 : 0.89); c.globalAlpha = V.mark; c.fillStyle = lin(c, fx - 11 * u, 0, fx + 11 * u, 0, ['#F2B441', '#C98716']); round(c, fx - 11 * u, my - 32 * u, 22 * u, 32 * u, 4); c.fill(); c.fillStyle = '#FFFDF6'; c.fillRect(fx - 11 * u, my - 23 * u, 22 * u, 14 * u); c.fillStyle = '#FFF'; round(c, fx - 9 * u, my - 39 * u, 18 * u, 8 * u, 2); c.fill(); c.strokeStyle = 'rgba(90,60,10,.4)'; c.lineWidth = 1; c.stroke(); if(!G.nar && u > 0.8) text(c, 'folic', fx, my - 16 * u, 8 * u, '#7A4A00', 'center', 900); c.globalAlpha = 1; }
      person(c, w * (G.wide ? 0.545 : 0.655), h * (G.wide ? 0.985 : 1.16), h * (G.wide ? 0.74 : 0.92), d);
      calendar(c, w * (G.wide ? 0.05 : G.inBar ? 0.27 : 0.06), h * 0.07, Math.min(w * 0.38, h * (G.wide ? 0.56 : 0.74)), d); c.restore();
    }
    var POSE = [[0, 5], [13.4, 6], [15.4, 2], [19, 5], [40, 0]]; // cells of cast-female2: on the phone, arms crossed over a date, the test in hand, a call, standing
    function person(c, x, y, h, d){
      var im = img('cast-female2'), i; if(!im) return; var W0 = 219, H0 = 330, H = h * 1.0947, W = H * W0 / H0, put = function(cell, a){ if(a < 0.01) return; c.globalAlpha = a; c.drawImage(im, cell * W0, 0, W0, H0, x - W * 0.339, y - H * 0.994, W, H); if(cell === 2){ var hx = x + 0.165 * h, hy = y - 0.71 * h; c.save(); c.translate(hx, hy); c.rotate(-0.25); c.fillStyle = '#FCFBF7'; round(c, -h * 0.055, -h * 0.013, h * 0.115, h * 0.026, h * 0.012); c.fill(); c.strokeStyle = '#A9A294'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#C22F3B'; c.fillRect(h * 0.006, -h * 0.008, h * 0.006, h * 0.016); c.fillRect(h * 0.020, -h * 0.008, h * 0.006, h * 0.016); c.restore(); } c.globalAlpha = 1; };
      for(i = POSE.length - 1; i > 0 && POSE[i][0] > d; i--); var t = i ? clamp((d - POSE[i][0]) / 0.6, 0, 1) : 1; if(t < 1) put(POSE[i - 1][1], 1 - t * t); put(POSE[i][1], t < 1 ? Math.min(1, t * 1.5) : 1);
    }
    /* the calendar: a real month (1 March on a Sunday), days crossed off, the days of the period, the date the next one is due. Conception is never on it */
    var MN = ['March', 'April', 'May', 'June'], ML = [31, 30, 31, 30], M0 = [0, 3, 5, 1];
    function sheet(c, m, x, y, w, d){
      var cell = w / 7.4, hh = cell * 1.25, h = hh + cell * 6.2, i; c.fillStyle = '#FFFEFA'; round(c, x, y, w, h, 4); c.fill(); c.fillStyle = '#B5483C'; round(c, x, y, w, hh, 4); c.fill(); text(c, MN[m], x + w / 2, y + hh * 0.55, cell * 0.72, '#FFF', 'center', 900);
      for(i = 1; i <= ML[m]; i++){ var p = i - 1 + M0[m], cxx = x + cell * 0.2 + (p % 7 + 0.5) * cell, cy = y + hh + cell * 0.12 + (Math.floor(p / 7) + 0.5) * cell, dd = i - 18; for(var j = 0; j < m; j++) dd += ML[j]; // 18 March is day 0
        if(dd >= -14 && dd <= -10){ c.fillStyle = 'rgba(194,47,59,.80)'; c.beginPath(); c.arc(cxx, cy, cell * 0.40, 0, 7); c.fill(); } text(c, String(i), cxx, cy + 0.5, cell * 0.46, dd >= -14 && dd <= -10 ? '#FFF' : dd <= d ? '#A59C8E' : '#3B3340', 'center', 800);
        if(dd === X.DUE){ c.strokeStyle = '#C22F3B'; c.lineWidth = Math.max(1.6, cell * 0.10); c.beginPath(); c.arc(cxx, cy, cell * 0.45, 0, 7); c.stroke(); }
        if(dd < Math.floor(d) && !(dd >= -14 && dd <= -10)){ c.strokeStyle = 'rgba(90,80,70,.55)'; c.lineWidth = Math.max(1, cell * 0.06); c.beginPath(); c.moveTo(cxx - cell * 0.28, cy + cell * 0.26); c.lineTo(cxx + cell * 0.28, cy - cell * 0.26); c.stroke(); }
        if(dd === Math.floor(d)){ c.strokeStyle = INK; c.lineWidth = Math.max(2, cell * 0.13); round(c, cxx - cell * 0.48, cy - cell * 0.46, cell * 0.96, cell * 0.92, 3); c.stroke(); } }
      return h;
    }
    function calendar(c, x, y, w, d){
      var a = Math.floor(V.page + 1e-6), t = V.page - a, u = w / 170, h; a = clamp(a, 0, 3); c.fillStyle = 'rgba(60,40,20,.22)'; round(c, x + 3, y + 4, w, w * 1.0, 5); c.fill(); if(t < 0.001) h = sheet(c, a, x, y, w, d); else { h = sheet(c, Math.min(3, a + 1), x, y, w, d); c.save(); c.translate(0, y); c.scale(1, Math.max(0.02, Math.cos(t * PI / 2))); c.translate(0, -y); sheet(c, a, x, y, w, d); c.fillStyle = 'rgba(60,40,20,' + (0.35 * t).toFixed(3) + ')'; c.fillRect(x, y, w, h); c.restore(); }
      c.fillStyle = '#6B5A48'; c.beginPath(); c.arc(x + w * 0.5, y - 3 * u, 3.4 * u, 0, 7); c.fill();
      var L = Math.floor(d) - X.DUE, px = G.nar ? 11 : clamp(w * 0.078, 11, 14.5), t1 = L < 0 ? 'Nothing to notice' : L === 0 ? 'Period is due' : L + (L === 1 ? ' day late' : ' days late'); pill(c, t1, x + w / 2, y + h + px * 0.6, L < 0 ? '#5E5A66' : '#A32632', 'center', px, 4, G.k[2] - 4);
    }

    /* ---- the embryo */
    function cell(c, x, y, r, hue, al){ c.globalAlpha = al == null ? 1 : al; c.fillStyle = rad(c, x, y, r, [[0, hex(hue, '#FFFFFF', 0.62)], [0.55, hue], [1, hex(hue, '#5A2036', 0.45)]], -0.34, -0.38); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(110,60,120,.30)'; c.beginPath(); c.arc(x + r * 0.08, y + r * 0.10, r * 0.34, 0, 7); c.fill(); c.globalAlpha = 1; }
    function early(c, x, y, R, d){ // one cell, then 2, 4, 8, 16 inside their clear coat, then a hollow ball that sinks into the lining
      var rd = K.reduced(), w = rd ? 0 : now0, i, HUE = '#F0B3A4';
      if(d < 5.5){ var al = 1 - sm(4.6, 5.4, d), g = clamp(d, 0, 4), n0 = Math.pow(2, Math.floor(g)), n1 = Math.min(16, n0 * 2), t = sm(0.25, 1, g - Math.floor(g)), P = function(n, i){ if(n === 1) return [0, 0, 0]; if(n === 2) return [(i ? 1 : -1) * 0.42, 0, i]; var a = i * 2.39996, zz = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - zz * zz), rr = n === 4 ? 0.48 : n === 8 ? 0.55 : 0.60; return [Math.cos(a) * q * rr, Math.sin(a) * q * rr, zz]; }, SZ = { 1: 0.80, 2: 0.56, 4: 0.44, 8: 0.36, 16: 0.29 }, L = []; if(g >= 4){ n0 = 16; t = 0; n1 = 16; }
        c.globalAlpha = al; for(i = 0; i < n1; i++){ var p0 = P(n0, Math.floor(i * n0 / n1)), p1 = P(n1, i); L.push([mix(p0[0], p1[0], t), mix(p0[1], p1[1], t), mix(p0[2], p1[2], t), mix(SZ[n0], SZ[n1], t)]); } L.sort(function(a, b){ return a[2] - b[2]; }); L.forEach(function(q){ cell(c, x + q[0] * R + Math.sin(w * 0.7 + q[2] * 3) * R * 0.012, y + q[1] * R, q[3] * R, HUE, al); });
        c.globalAlpha = al; c.strokeStyle = 'rgba(255,225,235,.55)'; c.lineWidth = R * 0.10; c.beginPath(); c.arc(x, y, R * 1.08, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, R * 1.13, 0, 7); c.stroke(); c.globalAlpha = 1; }
      if(d >= 4.6 && d < 15){ var a2 = sm(4.6, 5.4, d) * (1 - sm(13.4, 14.4, d)), sink = sm(6, 13, d), yy = y + R * 0.45 * sink, ly = y + R * mix(1.9, 0.55, sm(5, 7, d)); c.globalAlpha = a2;
        c.fillStyle = lin(c, 0, ly - R * 0.2, 0, ly + R * 2, ['#C56A78', '#7F3049']); c.beginPath(); c.moveTo(x - R * 6, ly + R * 3); for(i = -12; i <= 12; i++){ var xx = x + i * R * 0.5, dip = -Math.exp(-Math.pow(i * 0.5 / 1.0, 4)) * R * 0.5 * sink; c.lineTo(xx, ly + Math.sin(i * 1.7) * R * 0.05 - dip * 0.4); } c.lineTo(x + R * 6, ly + R * 3); c.closePath(); c.fill();
        for(i = 0; i < 16; i++){ cell(c, x + (i - 7.5) * R * 0.62 + rnd(i, 41) * R * 0.2, ly + R * (0.35 + rnd(i, 42) * 0.8), R * (0.10 + 0.05 * rnd(i, 43)), '#D98895', a2 * 0.75); } c.globalAlpha = a2;
        c.fillStyle = 'rgba(255,214,206,.22)'; c.beginPath(); c.arc(x, yy, R * 0.98, 0, 7); c.fill(); var N = 26; for(i = 0; i < N; i++){ var an = i / N * PI * 2 + 0.05; cell(c, x + Math.cos(an) * R * 0.90, yy + Math.sin(an) * R * 0.90, R * 0.135, '#E9C08E', a2); } for(i = 0; i < 15; i++){ var q = i * 2.4, rr = Math.sqrt(i / 15) * R * 0.36; cell(c, x + Math.cos(q) * rr * 1.15, yy + R * 0.48 + Math.sin(q) * rr * 0.75, R * 0.125, '#E8907E', a2); }
        if(sink > 0.05) for(i = 0; i < 9; i++){ var f = PI * (0.12 + i * 0.095), l2 = R * (0.3 + 0.25 * rnd(i, 44)) * sink; for(var j = 0; j < 3; j++) cell(c, x + Math.cos(f) * (R * 1.0 + l2 * j * 0.42), yy + Math.sin(f) * (R * 1.0 + l2 * j * 0.42), R * 0.11 * (1 - j * 0.2), '#E9C08E', a2 * sink); } c.globalAlpha = 1; return [x, yy]; }
      return [x, y];
    }
    var LAY = [['#8E77C9', 'outer layer', 'brain, nerves, skin'], ['#D3525C', 'middle layer', 'heart, muscle, bone'], ['#E0B04A', 'inner layer', 'gut, lungs, liver']];
    function layers(c, x, y, R, d){ var a = sm(13.3, 14, d) * (1 - sm(17.3, 18, d)), op = sm(13.7, 14.7, d) * (1 - sm(17.05, 17.7, d)), i, nar = G.nar || G.e[2] < 520, ox = nar ? -R * 0.55 : -R * 0.5; if(a <= 0.01) return; c.globalAlpha = a; for(i = 2; i >= 0; i--){ var yy = y + (i - 1) * R * (0.10 + 0.52 * op), rx = R * 1.05, ry = R * 0.36, th = R * 0.10; c.fillStyle = hex(LAY[i][0], '#3A1030', 0.38); c.beginPath(); c.ellipse(x + ox, yy + th, rx, ry, 0, 0, PI); c.lineTo(x + ox - rx, yy); c.ellipse(x + ox, yy, rx, ry, 0, PI, 0, true); c.closePath(); c.fill(); c.fillRect(x + ox - rx, yy, rx * 2, th * 0.4); c.fillStyle = rad(c, x + ox, yy, rx, [[0, hex(LAY[i][0], '#FFFFFF', 0.45)], [1, LAY[i][0]]], -0.3, -0.12); c.beginPath(); c.ellipse(x + ox, yy, rx, ry, 0, 0, 7); c.fill(); if(op > 0.5){ c.globalAlpha = a * sm(0.5, 1, op); text(c, LAY[i][1], x + ox + rx + 12, yy - 6, nar ? 12.5 : 15, '#FFF4EC', 'left', 900); text(c, nar ? LAY[i][2].split(', ').slice(0, 2).join(', ') : LAY[i][2], x + ox + rx + 12, yy + 11, nar ? 11 : 13, '#F0C9C2', 'left', 700); c.globalAlpha = a; } } c.globalAlpha = 1; }
    function atSide(d, k){ var D = STRIP.days, i; for(i = 1; i < D.length - 1 && D[i] < d; i++); var a = STRIP.at[D[i - 1]][k], b = STRIP.at[D[i]][k], t = clamp((d - D[i - 1]) / (D[i] - D[i - 1]), 0, 1); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
    function side(c, x, y, h, d, al){ // x, y: the middle. Two frames blended: the older one stays full, the newer one comes over it
      var im = img('embryo'), D = STRIP.days, i, k = h / STRIP.h, w = STRIP.w * k, x0 = x - w * 0.52, y0 = y - h / 2; if(!im) return null; d = clamp(d, 22, D1); for(i = 1; i < D.length - 1 && D[i] < d; i++); var t = clamp((d - D[i - 1]) / (D[i] - D[i - 1]), 0, 1), put = function(j, a){ if(a > 0.01){ c.globalAlpha = al * a; c.drawImage(im, j % STRIP.cols * STRIP.w, Math.floor(j / STRIP.cols) * STRIP.h, STRIP.w, STRIP.h, x0, y0, w, h); } };
      put(i - 1, t > 0.75 ? (1 - t) * 4 : 1); put(i, t < 0.25 ? t * 4 * 0.55 + t : clamp(0.55 + (t - 0.25) * 1.8 + t * 0, 0, 1)); c.globalAlpha = 1;
      var H = atSide(d, 'heart'), ph = K.reduced() ? 0.5 : now0 % 1, bt = Math.exp(-Math.pow((ph - 0.12) / 0.07, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.34) / 0.08, 2)), hx = x0 + H[0] * k, hy = y0 + H[1] * k, hr = H[2] * k * (0.62 + 0.16 * bt), vis = al * mix(0.85, 0.30, sm(34, 60, d)); c.globalAlpha = vis; c.fillStyle = rad(c, hx, hy, hr, [[0, 'rgba(214,28,40,' + (0.55 + 0.4 * bt).toFixed(3) + ')'], [0.55, 'rgba(190,24,36,.42)'], [1, 'rgba(170,20,34,0)']]); c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill(); c.globalAlpha = 1;
      return { x0: x0, y0: y0, k: k, w: w, h: h };
    }
    function tag(c, t, x, y, tx, ty, col, al, px){ c.globalAlpha = al; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(tx, ty, 3.4, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 2, 0, 7); c.fill(); pill(c, t, x, y, col, tx < x ? 'left' : 'right', px, G.e[0] + 4, G.e[0] + G.e[2] - 4); c.globalAlpha = 1; }
    function embryo(c){
      var e = G.e, d = V.day, nar = e[2] < 460, rul = G.low ? 34 : 46, x = e[0] + e[2] / 2, top = e[1] + (nar ? 34 : 44), bot = e[1] + e[3] - rul, y = (top + bot) / 2, h = bot - top, rd = K.reduced(), fl = rd ? 0 : Math.sin(now0 * 0.7) * 3, px = nar ? 11.5 : G.low ? 12 : 13.5; c.save(); c.beginPath(); c.rect(e[0], e[1], e[2], e[3]); c.clip();
      var sac = sm(17, 22, d); if(sac > 0){ var sr = h * 0.56, sx = Math.min(sr * 1.28, e[2] * 0.47); c.globalAlpha = sac; c.fillStyle = rad(c, x, y, Math.max(sr, sx), [[0, 'rgba(255,196,176,.20)'], [0.8, 'rgba(255,190,176,.10)'], [1, 'rgba(255,200,190,.02)']]); c.beginPath(); c.ellipse(x, y, sx, sr, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,214,204,.42)'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; for(var i = 0; i < 9; i++){ var pp = rd ? rnd(i, 50) : (rnd(i, 50) + now0 * 0.015) % 1; c.fillStyle = 'rgba(255,225,215,.30)'; c.beginPath(); c.arc(x + (rnd(i, 51) - 0.5) * sx * 1.5, y + sr * 0.8 - pp * sr * 1.6, 1.6, 0, 7); c.fill(); } }
      if(d < 15) early(c, x, y - h * 0.04 + fl, Math.min(h * 0.33, e[2] * 0.2), d); layers(c, x, y, Math.min(h * 0.40, e[2] * 0.26), d);
      var bk = sm(17.2, 18, d) * (1 - sm(29.6, 31, d)), sd = sm(20.9, 21.9, d), two = sm(20.6, 21.9, d) * (1 - sm(29.6, 31.4, d)), dx; h = mix(h, Math.min(h, e[2] * 0.6), two); bot = mix(bot, Math.min(bot, y + h / 2 + 12), two); dx = Math.min(e[2] * 0.235, h * 0.62) * two; // two views side by side: as large as the width allows
      if(bk > 0.01){ var bh = h * 0.92, bw = bh / 2, bx = x - dx, by = y + fl * 0.6; c.globalAlpha = bk; c.imageSmoothingQuality = 'high'; c.drawImage(backView(d), bx - bw / 2, by - bh / 2, bw, bh); c.globalAlpha = 1;
        var z = shut(d), yy = function(v){ return by - bh / 2 + (v + 0.04) / 1.08 * bh; }, lx = bx - bw * 0.5 - (nar ? 2 : 14); if(!nar && !G.low || !z || two < 0.5){ if(d >= 18.5 && !z) tag(c, 'open groove', bx + bw * 0.40 + 10, yy(0.42), bx + 2, yy(0.42), COL.tube, bk, px); }
        if(z && d < 27.9){ if(z[0] > 0.06) tag(c, 'open', lx, yy(z[0] * 0.4), bx, yy(z[0] * 0.4), COL.tube, bk, px); tag(c, 'closed', lx, yy((Math.max(0.1, z[0]) + Math.min(0.9, z[1])) / 2), bx, yy((Math.max(0.1, z[0]) + Math.min(0.9, z[1])) / 2), COL.tube, bk, px); if(z[1] < 0.93) tag(c, 'open', lx, yy(0.5 + z[1] / 2), bx, yy(0.5 + z[1] / 2), COL.tube, bk, px); } else if(z) tag(c, 'closed', lx, yy(0.5), bx, yy(0.5), COL.tube, bk, px);
        if(two > 0.5){ c.globalAlpha = two * bk; text(c, 'from the back', bx, bot + (G.low ? 2 : 6), nar ? 11 : 13, '#F6D9CF', 'center', 800); c.globalAlpha = 1; } }
      if(sd > 0.01){ var hh = h * 1.02, g = side(c, x + dx, y + fl, hh, d, sd); if(g){ var L = [], p = function(k){ var q = atSide(clamp(d, 22, D1), k); return [g.x0 + q[0] * g.k, g.y0 + q[1] * g.k, q[2] * g.k]; }; if(two > 0.5){ c.globalAlpha = two; text(c, 'from its left side', x + dx, bot + (G.low ? 2 : 6), nar ? 11 : 13, '#F6D9CF', 'center', 800); c.globalAlpha = 1; }
        var lf = x + dx - g.w * 0.46, rt = x + dx + g.w * 0.46, big = !nar, q; if(d < 43){ q = p('heart'); L.push(['heart', q, d < 24 ? 'first heartbeat' : 'heart', -1]); } if(d >= 27 && d < 57){ q = p('pa'); L.push(['limbs', q, d < 36 ? 'arm bud' : d < 43 ? 'hand plate' : d < 50 ? 'finger rays' : 'fingers', d < 38 ? 1 : -1]); q = p('fo'); if(two < 0.5) L.push(['limbs', q, d < 38 ? 'leg bud' : d < 47 ? 'foot plate' : d < 53 ? 'toe rays' : 'toes', d < 40 ? 1 : -1]); } if(d >= 31 && d < 53){ q = p('eye'); L.push(['eyes', q, 'eye', -1]); } if(d >= 31 && d < 64){ q = p('ear'); L.push(['ears', q, 'ear', 1]); } if(d >= 42 && d < 64){ q = p('face'); L.push(['mouth', [q[0] - q[2] * 0.42, q[1] + q[2] * 0.30], 'roof of the mouth', -1]); } if(d >= 57){ q = p('mid'); L.push(['brain', [q[0], q[1] - q[2] * 0.2], 'brain, still building', 1]); }
        if(nar && L.filter(function(l){ return l[3] < 0; }).length > 4) L.forEach(function(l){ if(/^(foot|toe)/.test(l[2])) l[3] = 1; }); // five names do not fit beside a small embryo
        [-1, 1].forEach(function(sg){ var S1 = L.filter(function(l){ return l[3] === sg; }).sort(function(a, b){ return a[1][1] - b[1][1]; }), ly = -1e9; S1.forEach(function(l){ l[4] = ly = Math.max(l[1][1] + (sg < 0 ? -4 : 0), ly + px * 2.0); }); var over = Math.max(0, ly - (bot - px * 0.6)); ly = -1e9; S1.forEach(function(l){ var tight = sg > 0 && two > 0.5 && rt + 2 > e[0] + e[2] - 8 - tw(c, l[2], px) - px * 1.3, yy = Math.max(l[1][1] + (sg < 0 ? -4 : tight ? px * 2.6 : 0), ly + px * 2.0); if(over) yy = l[4] - over; ly = yy; var lxx = sg < 0 ? Math.max(lf - 4, e[0] + 8 + tw(c, l[2], px) + px * 1.3) : Math.min(rt + 2, e[0] + e[2] - 8 - tw(c, l[2], px) - px * 1.3); tag(c, l[2], lxx, yy, l[1][0], l[1][1], COL[l[0]], sd, px); }); }); } }
      var ev = X.evAt(d); pill(c, 'Day ' + Math.floor(d) + ': ' + ev.t, e[0] + (nar ? 8 : 14), e[1] + (nar ? 18 : 24), INK, 'left', nar ? 13 : 16); ruler(c, e, d, rul); c.restore();
    }
    /* its length beside a ruler; the ruler's scale never changes, so the bar grows with the days */
    function ruler(c, e, d, rul){ var nar = e[2] < 460, x0 = e[0] + (nar ? 10 : 18), k = Math.min(3.78, (e[2] - (nar ? 116 : 165)) / 90), y = e[1] + e[3] - (G.low ? 8 : 12), v = X.mm(d), i, w = 90 * k; c.fillStyle = '#F3DDA6'; round(c, x0 - 5, y - 9, w + 10, 16, 3); c.fill(); c.strokeStyle = '#7A5A1C'; c.lineWidth = 1; for(i = 0; i <= 90; i += 5){ c.beginPath(); c.moveTo(x0 + i * k, y - 9); c.lineTo(x0 + i * k, y - (i % 10 ? 5 : 2)); c.stroke(); } if(!G.low || !nar) for(i = 10; i <= 90; i += nar ? 40 : 20) text(c, i / 10 + '', x0 + i * k, y + 3, 8.5, '#6B4A10', 'center', 800); c.fillStyle = '#FF9E86'; round(c, x0, y - 15, Math.max(1.2, v * k), 5, 2.5); c.fill(); text(c, X.size(d), Math.max(x0 + w + 12, x0), y - 3, nar ? 11.5 : 14, '#FFF1EA', 'left', 900); text(c, 'cm', x0 + 5 * k, y + 3, 8.5, '#6B4A10', 'center', 800); }

    /* ---- the road: a bar for every part, both clocks, the knob */
    function road(c){
      var y0 = G.floor + (G.low ? 7 : 12), d = V.day, m = S.st.mark, i, bh = G.bh, st = bh + G.gap, ay = G.ay, hd = S.q && S.q.p.hideDoc && !S.q.done, at = m && !m.folic ? m.d : d, end = y0 + X.PARTS.length * st;
      c.fillStyle = 'rgba(163,38,50,.09)'; c.fillRect(xd(0), y0 - 4, xd(X.DUE) - xd(0), end - y0 + 4); text(c, G.W < 900 ? 'unnoticed' : 'period not due yet', xd(X.DUE / 2), y0 + st * (G.nar ? 6.4 : 6.42), G.nar ? 9 : 11.5, '#8E2B36', 'center', 800);
      X.PARTS.forEach(function(p, j){ var y = y0 + j * st, a = xd(p.form[0]), b = xd(p.form[1]), col = COL[p.id], on = X.inForm(p, at); c.fillStyle = 'rgba(90,80,60,.10)'; round(c, G.x0, y, G.x1 - G.x0, bh, bh / 2); c.fill(); if(p.form[1] < D1){ c.fillStyle = hex(col, '#FFFFFF', 0.72); round(c, b - bh, y, G.x1 - b + bh, bh, bh / 2); c.fill(); } c.fillStyle = on ? col : hex(col, '#FFFFFF', 0.36); round(c, a, y, b - a, bh, bh / 2); c.fill(); if(on){ c.strokeStyle = INK; c.lineWidth = 2; round(c, a, y, b - a, bh, bh / 2); c.stroke(); }
        text(c, G.nar ? { limbs: 'Arms, legs', mouth: 'Mouth roof' }[p.id] || p.name : p.name, G.lab, y + bh / 2 + 0.5, G.low ? 11 : G.nar ? 12 : 14, on ? hex(col, '#000000', 0.15) : '#5A5364', 'right', on ? 900 : 700); });
      var fol = m && m.folic ? m.d : null; if(fol != null){ var fa = xd(fol), fb = mix(fa, G.x1, V.mark); c.strokeStyle = '#E2A21C'; c.lineWidth = 4; c.beginPath(); c.moveTo(fa, y0 - 5); c.lineTo(fb, y0 - 5); c.stroke(); c.fillStyle = '#E2A21C'; c.beginPath(); c.arc(fa, y0 - 5, 6, 0, 7); c.fill(); if(V.mark > 0.6) pill(c, 'folic acid from here', fa + 12, y0 + bh / 2 + st, GOLD, 'left', G.nar ? 11 : 12.5); }
      if(m && !m.folic){ var mx = xd(m.d), drop = (1 - V.mark) * -16; c.globalAlpha = V.mark; c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, y0 - 6 + drop); c.lineTo(mx, end + drop); c.stroke(); pill(c, 'exposure, day ' + m.d, mx + (mx > G.W * 0.6 ? -8 : 8), end - bh / 2 - G.gap + drop, GOLD, mx > G.W * 0.6 ? 'right' : 'left', G.nar ? 11 : 12.5); c.globalAlpha = 1; }
      var tx = xd(d); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx, y0 - 4); c.lineTo(tx, ay); c.stroke();
      // two clocks on one road
      c.fillStyle = '#D8CDB4'; round(c, G.x0 - 5, ay - 5, G.x1 - G.x0 + 10, 10, 5); c.fill(); var y1 = ay + (G.low ? 14 : 18), y2 = y1 + (G.low ? 13 : 16), ps = G.low || G.nar ? 11 : 13; for(i = 0; i <= 12; i += 2){ text(c, String(i), xd(i * 7), y1, ps, '#4A4458', 'center', 800); if(!hd) text(c, String(i + 2), xd(i * 7), y2, ps, '#A32632', 'center', 800); } c.textAlign = 'right';
      text(c, G.nar ? 'from concep.' : 'weeks from conception', G.lab, y1, G.nar ? 10.5 : ps, '#4A4458', 'right', 800); if(!hd) text(c, G.nar ? 'doctor’s wks' : 'doctor’s weeks', G.lab, y2, G.nar ? 10.5 : ps, '#A32632', 'right', 800);
    }
    function paint(){ if(!G) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); if(!bg) bg = drawBg(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore(); kitchen(c); embryo(c); road(c); }
    onArt = function(){ paint(); };

    /* ---- words */
    function words(){ var st = S.st, t; if(S.q){ t = 'Day ' + st.day + ' after conception, embryo ' + X.size(st.day) + ': ' + X.evAt(st.day).say + '. Being built: ' + (X.forming(st.day).map(function(p){ return p.low; }).join(', ') || 'no part yet') + '. ' + X.calendar(st.day) + '.'; } else { cause.say(X.line(st.day, st.mark)); t = cause.text(); } cv.setAttribute('aria-label', 'A kitchen with a calendar, the embryo beside it, and a bar for each part of the body. ' + t); say(t); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var dd = scene.getBoundingClientRect().top - 64; if(dd < 0) window.scrollBy({ top: dd, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [Math.max((r.left + r.width / 2 - z.left) / k, 112), (r.top - z.top) / k + 4]; }
    var cue = K.cue(layer, { key: 'dvp-fw-day', text: 'Drag the day', side: 'above', at: function(){ return at(knobEl(kD)); } });
    var tour = K.tour({ key: 'dvp-fw', label: 'Show me how', steps: [
      { id: 'day', text: 'Drag the day past the heartbeat. Watch the embryo, the calendar and the bars.', target: function(){ return knobEl(kD); } },
      { id: 'mark', text: 'Mark an exposure here. Which parts are being built on that day?', target: function(){ return bMark; } },
      { id: 'case', text: 'Now see the day on which the neural tube is closed. How late is the period?', target: function(){ return pre.querySelector('[data-id="tube"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ stop(); EX.day = 3; EX.mark = null; PRESET = ''; show(EX); } tour.start(true); }
    var ref = el('div', 'fw-ref');
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><p class="fw-careref"><b>A real pregnancy?</b> Ask a doctor or midwife. In the US, MotherToBaby answers questions about medicines and other exposures free of charge: 866-626-6847.</p>' +
        '<h3 class="ls-title-l">Two clocks</h3><p>A doctor counts from the first day of the last period. Books on development count from conception, about two weeks later. So 6 weeks pregnant is 4 weeks after conception.</p>' +
        '<h3 class="ls-title-l">What a bar means</h3><p><b>Dark:</b> the part is being built, and its shape can still be changed. <b>Light:</b> it has its shape. Growth and the way it works can still be affected, above all in the brain.</p><p>A bar is not a risk. What an exposure does depends on what it is, how much, how long, on genes and on chance. Most exposed pregnancies go well. When a child is born with a difference, the cause is often never found, and most of the time it is nothing the parents did.</p>' +
        T.dataTable(['Part', 'Built, days after conception'], X.PARTS.map(function(p){ return [p.name, p.form[1] >= D1 ? 'from about ' + p.form[0] + ', until long after birth' : 'about ' + p.form[0] + ' to ' + p.form[1]]; }), 'The dark bars') +
        '<h3 class="ls-title-l">Folic acid</h3><p>US health agencies advise 400 micrograms a day for everyone who could become pregnant, from at least a month before. It lowers the risk that the neural tube stays open. Some people need another amount, and a doctor decides that.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><ul><li>One invented pregnancy with a cycle of 28 days. Real cycles and embryos differ by days, and charts of these weeks differ from one another.</li><li>The embryo is our own model after published stages, not a photograph. Its size on the screen stays the same, and the ruler shows how long it is, from crown to rump.</li><li>The heart beats once a second here. A real one is faster.</li><li>In the first two weeks an exposure usually either ends the pregnancy or leaves no mark. There are exceptions.</li></ul>' +
        '<h3 class="ls-title-l">Where it comes from</h3><ul><li>Stages, days and lengths: UNSW Embryology, Carnegie stages and timeline.</li><li>When each part is most sensitive: Moore’s chart in LifeMap’s table, and the notes on teratogens.</li><li>First two weeks: MotherToBaby. Folic acid: CDC.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function stOf(p){ return { day: p.day || 0, mark: null }; }
    function show(st){ stop(); S.st = st; V.day = st.day; V.page = pageOf(st.day); V.mark = 1; G = null; layout(true); words(); wake(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'fw-form'), msg = el('div', 'fw-msg'), sol = el('ol', 'fw-sol'), act = el('div', 'fw-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'fw-num', '<span class="fw-lab">' + esc(p.lab) + '</span><span class="fw-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + esc(p.unit) + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'fw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fw-op', '<input type="radio" name="fw-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri fw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = q.done ? msg.innerHTML : ''; };
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = String(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        S.st = q.st = { day: p.at == null ? p.day : p.at, mark: p.folic ? { d: p.folic, folic: 1 } : p.mark != null ? { d: p.mark } : null }; V.mark = 0; Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? p.key + ' ' + (p.key === 1 ? p.unit.replace(/s$/, '') : p.unit) : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'fw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(K.reduced()) fade(); sync(); wake(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) wake(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) wake(); });

    // read by the checks, never by the page
    window.__fw = { S: S, V: V, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, day: function(v, now){ stop(); S.st.day = v; if(now){ V.day = v; V.page = pageOf(v); } sync(); words(); wake(); } };
  });
})();
