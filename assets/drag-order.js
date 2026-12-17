/* Drag to rank (owner 2026-12-12: "for ranking you should be able drag them"). Every course's ranking question draws
   a list whose items carry "Move up" / "Move down" buttons; this lets the student drag an item instead, and then
   presses those same buttons for them, so each engine's own order, grading and focus stay exactly as they are. The
   buttons stay for the keyboard. A mouse drags at once; a finger holds for a moment first, so a swipe still scrolls.
   A list marked data-reorder (the teacher's unit order) gets a levl:reorder event { from, to } instead.
   Loaded by assets/site-chrome.js on the first press on such an item. */
(function(){
  var doc = document, W = window, UP = 'button[aria-label^="Move up"]', DN = 'button[aria-label^="Move down"]';
  function rows(list){ return list.hasAttribute('data-reorder') ? [].slice.call(list.children) : [].filter.call(list.children, function(li){ return li.querySelector(UP + ',' + DN); }); }
  function label(li){ var c = li.cloneNode(true); [].forEach.call(c.querySelectorAll('button'), function(b){ b.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
  function start(e, li){
    var list = li.parentNode, items = rows(list), from = items.indexOf(li);
    if(from < 0 || items.length < 2) return;
    var touch = e.pointerType === 'touch', y0 = e.clientY, on = !touch, to = from, timer = null, id = e.pointerId;
    var rect = items.map(function(x){ return x.getBoundingClientRect(); }), h = rect[from].height + (items[1] ? rect[1].top - rect[0].bottom : 0);
    function arm(){
      on = true;
      li.style.position = 'relative'; li.style.zIndex = '5'; li.style.boxShadow = '0 10px 28px rgba(11,26,51,.22)'; li.style.cursor = 'grabbing';
      items.forEach(function(x){ if(x !== li) x.style.transition = 'transform .15s ease'; });
      if(navigator.vibrate) try{ navigator.vibrate(10); }catch(x){}
    }
    if(touch) timer = setTimeout(arm, 220); else arm();
    function move(ev){
      if(ev.pointerId !== id) return;
      if(!on){ if(Math.abs(ev.clientY - y0) > 8){ clearTimeout(timer); end(null); } return; }
      ev.preventDefault();
      var dy = ev.clientY - y0, mid = rect[from].top + rect[from].height / 2 + dy;
      to = from;
      rect.forEach(function(r, k){ var c = r.top + r.height / 2; if(k > from && mid > c) to = k; if(k < from && mid < c && to === from) to = k; });
      for(var k = 0; k < from; k++) if(mid < rect[k].top + rect[k].height / 2){ to = k; break; }
      li.style.transform = 'translateY(' + dy + 'px)';
      items.forEach(function(x, k){ if(x === li) return; x.style.transform = from < to && k > from && k <= to ? 'translateY(' + -h + 'px)' : from > to && k >= to && k < from ? 'translateY(' + h + 'px)' : ''; });
    }
    function tm(ev){ if(on) ev.preventDefault(); }
    function end(ev){
      clearTimeout(timer);
      doc.removeEventListener('pointermove', move); doc.removeEventListener('pointerup', end); doc.removeEventListener('pointercancel', end); doc.removeEventListener('touchmove', tm);
      items.forEach(function(x){ x.style.transform = ''; x.style.transition = ''; x.style.position = ''; x.style.zIndex = ''; x.style.boxShadow = ''; x.style.cursor = ''; });
      if(!on || !ev || ev.type !== 'pointerup' || to === from) return;
      // A list that owns its order ([data-reorder], e.g. a teacher's unit order) is told the move and redraws itself.
      if(list.hasAttribute('data-reorder')){ list.dispatchEvent(new CustomEvent('levl:reorder', { bubbles: true, detail: { from: from, to: to } })); return; }
      // Press the engine's own buttons, one step at a time, finding the item again after each redraw.
      var text = label(li), box = list.parentNode, dir = to > from ? DN : UP;
      for(var n = Math.abs(to - from); n > 0; n--){
        var cur = [].filter.call(box.querySelectorAll('li'), function(x){ return x.querySelector(dir) && label(x) === text; })[0];
        var b = cur && cur.querySelector(dir);
        if(!b || b.disabled) break;
        b.click();
      }
    }
    doc.addEventListener('pointermove', move, { passive: false }); doc.addEventListener('pointerup', end); doc.addEventListener('pointercancel', end);
    doc.addEventListener('touchmove', tm, { passive: false });
  }
  W.LevlDragOrder = start;
})();
