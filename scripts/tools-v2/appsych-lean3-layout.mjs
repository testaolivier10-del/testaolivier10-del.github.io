/* Layout checks the lean runner (appsych-lean-sweep-lib.mjs, shared, left unchanged) does not make, added for the
   AP® Psychology lean group 3 sweeps (Social influence, Stats lab) after the 2026-12-23 review found four phone
   problems the sweep passed (S10). OWNED BY THESE TWO TOOLS. layoutSrc(rootSel, sceneSel) is page code that returns
   a list of failures; each sweep's agree probe runs it at every state:
     - every tab's label fits inside its pill (the "Dissonance" tab ran over its border at 390);
     - no tap target's hand badge covers a word on the picture (it hid the end of "Ally: off" and the number in
       "People per group: 20");
     - no drag knob and no knob tag ("You: 108") covers a word on the picture (knobs sat on "An hour of turning pegs"
       and "Driver who cut in"; the tag hid the 100 and 115 axis labels). */
export function layoutSrc(rootSel, sceneSel) {
  return `(function(){
  const out = [], R = e => e.getBoundingClientRect();
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && +getComputedStyle(e).opacity !== 0;
  const hit = (a, b, g) => !(a.right <= b.left + g || b.right <= a.left + g || a.bottom <= b.top + g || b.bottom <= a.top + g);
  for (const t of document.querySelectorAll(${JSON.stringify(rootSel)} + ' .tk2-tab')) {
    if (!vis(t)) continue;
    const lab = [...t.querySelectorAll('.tk2-tab-s, .tk2-tab-t')].filter(e => getComputedStyle(e).display !== 'none' && !(getComputedStyle(e).position === 'absolute' && R(e).width <= 1))[0] || t;
    const rg = document.createRange(); rg.selectNodeContents(lab); const a = rg.getBoundingClientRect(), b = R(t);
    if (a.left < b.left + 3 || a.right > b.right - 3) out.push('tab label runs over its pill: "' + lab.textContent.trim() + '"');
  }
  const scene = document.querySelector(${JSON.stringify(sceneSel)});
  const words = [...scene.querySelectorAll('svg text')].filter(vis).filter(t => t.textContent.replace(/\\u200b/g, '').trim() && +(t.closest('[opacity]') ? t.closest('[opacity]').getAttribute('opacity') : 1) > 0.05);
  const covers = [...scene.querySelectorAll('.tk2-tap .tk2-badge')].filter(vis).map(e => ['tap icon', e])
    .concat([...document.querySelectorAll(${JSON.stringify(rootSel)} + ' .tk2-handle:not([hidden]) .tk2-knob')].filter(vis).map(e => ['drag knob', e]))
    .concat([...document.querySelectorAll(${JSON.stringify(rootSel)} + ' .tk2-tag')].filter(vis).filter(e => e.textContent.trim()).map(e => ['knob tag "' + e.textContent.trim() + '"', e]));
  for (const [what, e] of covers) { const c = R(e); for (const w of words) if (hit(c, R(w), 1)) out.push(what + ' covers "' + w.textContent.trim().slice(0, 30) + '"'); }
  return out;
})()`;
}
