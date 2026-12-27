/* Loader for the rendered body figures (scripts/build-body-figures.mjs).

     LevlBodyFigs.load('body', function(F){ ... F.figs['adult-front'] ... });
     LevlBodyFigs.load('chest', cb)

   The data files (body-figs/body.js, body-figs/chest.js) are fetched on first
   use, so a page pays for them only when the figure is actually shown. Each
   figure: { src, w, h, outline, hitOutline, regions, anchors, lines, landmarks },
   in the image's own pixels; F.url(fig) is the image URL.

   The figures are derived from BodyParts3D, (c) 2008 Life Science Integrated
   Database Center, CC BY-SA 2.1 Japan; pages showing them credit it. */
(function(){
  'use strict';
  if(window.LevlBodyFigs && window.LevlBodyFigs.load) return;
  var s = document.currentScript;
  var base = s && s.src ? s.src.replace(/[^\/]*$/, '') : 'assets/';
  var F = { figs:{}, base: base, credit:'', sets:{}, waiting:{} };
  F.url = function(fig){ return base + fig.src; };
  F.add = function(d){
    for(var k in d.figs) F.figs[k] = d.figs[k];
    F.credit = d.credit;
  };
  /* the drawn patient over the model's frame (scripts/build-drawn-patient.mjs, body-figs/drawn.js): same pixels, same
     landmarks, a better picture. A figure's anatomy view keeps the model's own outline (anatOutline). */
  F.drawn = function(d){ F.drawnFigs = d; };
  function dress(){ var d = F.drawnFigs; if(d) for(var k in d) if(F.figs[k] && !F.figs[k].anatOutline){ F.figs[k].anatOutline = F.figs[k].outline; F.figs[k].src = d[k].src; F.figs[k].outline = d[k].outline; F.figs[k].ends = d[k].ends; } }
  /* one open eye of the drawn patient, for every tool that draws his face: x and y the eye's middle, s its scale, p the
     tool's class prefix (its iris colour and its pupil size, which carry meaning, stay the tool's own) */
  F.eye = function(p, x, y, s){
    var n = function(v){ return Math.round(v * 100) / 100; }, X = function(v){ return n(x + v * s); }, Y = function(v){ return n(y + v * s); };
    var id = 'lbe' + (F.eyeN = (F.eyeN || 0) + 1), al = 'M' + X(-9.4) + ' ' + Y(1) + 'Q' + X(-4) + ' ' + Y(-6.6) + ' ' + X(1) + ' ' + Y(-6) + 'Q' + X(6.5) + ' ' + Y(-5) + ' ' + X(9.4) + ' ' + Y(0.6) + 'Q' + X(4) + ' ' + Y(5.4) + ' ' + X(0) + ' ' + Y(5.2) + 'Q' + X(-5) + ' ' + Y(5) + ' ' + X(-9.4) + ' ' + Y(1) + 'Z';
    return '<g class="fx-blink"><clipPath id="' + id + '"><path d="' + al + '"/></clipPath><path class="' + p + 'white" d="' + al + '"/><g clip-path="url(#' + id + ')"><circle class="' + p + 'iris" cx="' + X(0) + '" cy="' + Y(-0.5) + '" r="' + n(4.7 * s) + '" stroke="rgba(20,20,30,.45)" stroke-width="' + n(1.1 * s) + '"/>' +
      '<circle class="' + p + 'pupil" cx="' + X(0) + '" cy="' + Y(-0.5) + '" r="' + n(2.1 * s) + '"/><path d="' + al + '" transform="translate(0 ' + n(-8.6 * s) + ')" fill="rgba(60,30,20,.28)"/><circle cx="' + X(-1.6) + '" cy="' + Y(-2.2) + '" r="' + n(1.25 * s) + '" fill="#fff"/></g>' +
      '<path d="M' + X(-10) + ' ' + Y(1.2) + 'Q' + X(-4) + ' ' + Y(-7) + ' ' + X(1) + ' ' + Y(-6.4) + 'Q' + X(6.8) + ' ' + Y(-5.4) + ' ' + X(10) + ' ' + Y(0.4) + '" fill="none" stroke="#3E261C" stroke-width="' + n(2 * s) + '" stroke-linecap="round"/></g>';
  };
  /* strands of light and dark over a head of hair: d the hair's own path, x the middle, top its crown, r the half width */
  F.strands = function(d, x, top, r){
    var id = 'lbh' + (F.hairN = (F.hairN || 0) + 1), h = '', n = function(v){ return Math.round(v * 10) / 10; };
    for(var i = -14; i <= 14; i++){ var a = i / 14, ex = x + a * r * 1.06, ey = top + r * (0.42 + 1.5 * a * a); h += '<path d="M' + n(x + a * r * 0.12) + ' ' + n(top - r * 0.05) + 'Q' + n(x + a * r * 0.95) + ' ' + n(top + r * 0.06) + ' ' + n(ex) + ' ' + n(ey) + '" stroke="' + (i % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,240,220,.11)') + '" stroke-width="' + n(r * (i % 2 ? 0.03 : 0.04)) + '" fill="none" stroke-linecap="round"/>'; }
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + h + '<ellipse cx="' + n(x - r * 0.25) + '" cy="' + n(top + r * 0.28) + '" rx="' + n(r * 0.5) + '" ry="' + n(r * 0.13) + '" fill="rgba(255,240,220,.16)" transform="rotate(-10 ' + n(x) + ' ' + n(top) + ')"/></g>';
  };
  F.load = function(set, cb){
    if(F.sets[set] === 'done'){ cb(F); return; }
    (F.waiting[set] = F.waiting[set] || []).push(cb);
    if(F.sets[set]) return;
    F.sets[set] = 'loading';
    var t = document.createElement('script');
    t.src = base + 'body-figs/' + set + '.js';
    t.onload = function(){ if(set !== 'chest' && set !== 'drawn' && !F.drawnFigs){ F.load('drawn', function(){ finish(); }); return; } finish(); };
    function finish(){ F.sets[set] = 'done'; if(set !== 'drawn') dress(); var w = F.waiting[set]; F.waiting[set] = []; w.forEach(function(f){ f(F); }); }
    t.onerror = function(){ F.sets[set] = null; var w = F.waiting[set]; F.waiting[set] = []; w.forEach(function(f){ f(null); }); };
    document.head.appendChild(t);
  };
  window.LevlBodyFigs = F;
})();
