/* The loupe (AnpToolKit.tapPick in tool-kit.js loads this on first use; new user audit 2026-12): a finger tap on a
   figure that could mean two or more small targets (the pathway tracer's printed labels and step points, the lab
   practical's blank label boxes, 8 px tall on a phone) opens a magnified copy of that spot, and the second tap there
   chooses. The copy is the figure itself, cloned, so it shows exactly what the student sees (blank boxes stay blank,
   the token and its trail are there); a tap on nothing in it just closes it. Escape, the close button or a tap
   outside close it too. Keyboard users never meet it: every target is its own button. */
(function(){
  'use strict';
  if(window.AnpLoupe) return;
  var st = document.createElement('style');
  st.textContent = '.ak-loupe{position:fixed;z-index:70;border-radius:16px;background:var(--white);box-shadow:0 12px 34px rgba(11,26,51,.30),0 0 0 2px var(--accent);overflow:hidden;animation:ak-loupe-in .16s ease-out;} .ak-loupe-bar{display:flex;align-items:center;gap:8px;padding:0 0 0 12px;min-height:44px;background:var(--surface2);color:var(--ink);font:800 14px/1.2 var(--font-ui);} .ak-loupe-bar span{flex:1;} .ak-loupe-x{flex:none;width:44px;height:44px;border:0;background:none;color:var(--ink);font:400 26px/1 var(--font-ui);cursor:pointer;} .ak-loupe-x:focus-visible{outline:3px solid var(--accent);outline-offset:-3px;} .ak-loupe-v{position:relative;overflow:hidden;background:#fff;cursor:pointer;touch-action:manipulation;} .ak-loupe-v *{pointer-events:none !important;} .ak-loupe-ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid var(--accent);opacity:.45;pointer-events:none;} @keyframes ak-loupe-in{from{opacity:0;transform:scale(.94);}to{opacity:1;transform:none;}} @media (prefers-reduced-motion:reduce){ .ak-loupe{animation:none;} }';
  document.head.appendChild(st);
  var loupeOff = null;
  function close(){ if(loupeOff) loupeOff(); }
  function open(fig, x, y, cands, opts, rank){
    close();
    var fr = fig.getBoundingClientRect();
    var small = Math.min.apply(null, cands.map(function(o){ return o.s; }));
    var k = Math.max(2.5, Math.min(5, 30 / Math.max(small, 1)));
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var W = Math.min(340, vw - 16), H = Math.min(240, Math.round(vh * 0.42));
    var L = Math.max(8, Math.min(vw - W - 8, x - W / 2)), T = y - (H + 44) - 28;
    if(T < 8) T = Math.min(vh - (H + 44) - 8, y + 28);
    var box = document.createElement('div');
    box.className = 'ak-loupe'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Zoomed view of the spot you tapped');
    box.style.cssText = 'left:' + Math.round(L) + 'px;top:' + Math.round(T) + 'px;width:' + W + 'px;';
    box.innerHTML = '<div class="ak-loupe-bar"><span>Tap the one you mean</span><button type="button" class="ak-loupe-x" aria-label="Close the zoomed view">&times;</button></div><div class="ak-loupe-v" style="height:' + H + 'px"></div>';
    var view = box.querySelector('.ak-loupe-v');
    var clone = fig.cloneNode(true);
    clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(function(n){ n.removeAttribute('id'); });
    clone.classList.add('ak-in-loupe');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('button, a, [tabindex]').forEach(function(n){ n.setAttribute('tabindex', '-1'); });
    var cs = fig.querySelectorAll('canvas'), cc = clone.querySelectorAll('canvas');
    for(var i = 0; i < cs.length && i < cc.length; i++){ try{ cc[i].getContext('2d').drawImage(cs[i], 0, 0); }catch(er){} }
    // the spot tapped sits in the middle of the view, k times larger
    var fx = x - fr.left, fy = y - fr.top;
    var ox = Math.max(Math.min(W / 2 - fx * k, 0), W - fr.width * k), oy = Math.max(Math.min(H / 2 - fy * k, 0), H - fr.height * k);
    if(fr.width * k < W) ox = (W - fr.width * k) / 2;
    if(fr.height * k < H) oy = (H - fr.height * k) / 2;
    clone.style.cssText += ';position:absolute;left:0;top:0;margin:0;width:' + fr.width + 'px;height:' + fr.height + 'px;max-width:none;transform-origin:0 0;transform:translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px) scale(' + k.toFixed(3) + ');';
    /* The copy keeps the page's styling: it sits inside a chain of boxless (display: contents) copies of the
       figure's ancestors, so every rule that styles the figure (the blank label boxes above all: without them the
       printed answers would show) still matches. */
    var host = view;
    var chain = [];
    for(var a = fig.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) chain.unshift(a);
    chain.forEach(function(an){
      var w = document.createElement(an.tagName === 'svg' ? 'div' : an.tagName);
      if(an.getAttribute('class')) w.setAttribute('class', an.getAttribute('class'));
      ['data-mode', 'data-theme'].forEach(function(at){ if(an.hasAttribute(at)) w.setAttribute(at, an.getAttribute(at)); });
      w.style.setProperty('display', 'contents', 'important');
      host.appendChild(w); host = w;
    });
    host.appendChild(clone);
    // the spot tapped, ringed, so the eye finds it at once
    var ring = document.createElement('span'); ring.className = 'ak-loupe-ring';
    ring.style.left = (ox + fx * k) + 'px'; ring.style.top = (oy + fy * k) + 'px';
    view.appendChild(ring);
    document.body.appendChild(box);
    function back(e){
      var vr = view.getBoundingClientRect();
      return [fr.left + (e.clientX - vr.left - ox) / k, fr.top + (e.clientY - vr.top - oy) / k];
    }
    view.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      var p = back(e), fr2 = fig.getBoundingClientRect();
      // the page may have moved under the loupe: measure the targets where they are now, in the old frame
      var dx = fr2.left - fr.left, dy = fr2.top - fr.top;
      var ts = (opts.targets() || []).map(function(t){
        var o = {}; for(var a in t) o[a] = t[a];
        if(t.rect) o.rect = { left: t.rect.left - dx, right: t.rect.right - dx, top: t.rect.top - dy, bottom: t.rect.bottom - dy, width: t.rect.width, height: t.rect.height };
        else { o.cx = t.cx - dx; o.cy = t.cy - dy; }
        return o;
      });
      var m = rank(ts, p[0], p[1], 6 / k);
      off();
      if(m.length) opts.pick(m[0].t);
    });
    box.querySelector('.ak-loupe-x').addEventListener('click', function(e){ e.stopPropagation(); off(); });
    function outside(e){ if(!box.contains(e.target)) off(); }
    function key(e){ if(e.key === 'Escape'){ e.preventDefault(); off(); } }
    function off(){
      loupeOff = null;
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', off);
      if(box.parentNode) box.parentNode.removeChild(box);
    }
    loupeOff = off;
    setTimeout(function(){
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', key, true);
      window.addEventListener('resize', off);
    }, 0);
  }
  window.AnpLoupe = { open: open, close: close };
})();
