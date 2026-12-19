/* Tools v2 layout sweep for AP® Calculus AB Rule drills (docs/tools-v2-calc-rule-drills-brief.md). Every example
   function and two typed ones (a short one and a long one), each closed, with the last machine open, with the outer
   layer open, with an inner machine tapped first (the path outside it opens) and all open; plus the first visit.
   At each width given, in the theme given (dark asserted). At each state:
     - nothing on the picture is clipped (labels, machines, crates, the ticket); no rendered text under 11 px;
     - no two labels closer than 4 px; no two machines touching; no machine under the ticket;
     - the picture agrees with itself and with the words: each machine is drawn open exactly when it is open, its piece
       and rule show exactly then; the ticket has one green hole per closed machine whose outside is open, one purple
       piece for the machine just opened, and no hole once all are open; the cause line names the machine just opened
       and its rule, or the last step when none is open, and is the takeaway once all are open;
     - the line is the largest thing on the stage (the machines and belts span 60% of the picture's width or height);
     - the cause line is at most two rows on a phone; no sideways scroll; no console errors;
     - on a first visit one cue is shown, whole, covering no label.
   --fit: at 390x844, 1024x768, 1280x800, 375x667 and 360x740 the machines, the ticket and the cause line are in view
   at once, with no inner scroll.
   --frames: frame by frame while Open all runs and while a machine further in opens its outside first: every frame the
   agreement checks above.

     node scripts/tools-v2/calc-rule-drills-sweep.mjs [widths] [--dark] [--shots dir] [--fit] [--frames]  */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const o = await start(process.argv);
const KEYS = ['tk2c:apcalc-rule-drills', 'tk2h:apcalc-rule-drills', 'tk2t:apcalc-rule-drills'];
const PAGE = '/calculus/tools/rule-drills.html';
const PROBE = { scene: '.rd2-scene', labels: ['.rd2-over .rd2-lab', '.rd2-ticket'], cause: '.rd2 .tk2-cause' };
const FUNCS = process.env.FUNCS ? JSON.parse(process.env.FUNCS) : [0, 1, 2, 3, 4, 5, 6, 7, 'own:x^3 ln(x) - 4/x', 'own:sqrt(1 + sin(3x)^2)/(x ln(x))'];

const agree = () => {
  const out = [], T = window.ApCalcRuleDrills, st = T.st, ms = st.ms;
  const sc = document.querySelector('.rd2-scene').getBoundingClientRect();
  const fr = ms.filter(m => !st.open[m.id] && (!m.parent || st.open[m.parent.id])), all = ms.every(m => st.open[m.id]);
  ms.forEach(m => {
    const on = !!st.open[m.id];
    if (m.g.classList.contains('is-open') !== on) out.push('machine ' + m.id + ' drawn ' + (on ? 'closed' : 'open'));
    if (m.lk.classList.contains('is-on') !== on || m.lr.classList.contains('is-on') !== on) out.push('machine ' + m.id + ' piece or rule shown wrongly');
    if (!on && fr.includes(m) && Object.keys(st.open).length && !m.g.classList.contains('is-next')) out.push('machine ' + m.id + ' is next but not lit');
  });
  const tk = document.querySelector('.rd2-tk-f');
  const holes = [...tk.querySelectorAll('.rd2-hole')].filter(h => !h.parentElement.closest('.rd2-hole')).length;
  if (holes !== (all ? 0 : fr.length)) out.push('the ticket has ' + holes + ' holes, ' + (all ? 0 : fr.length) + ' machines are next');
  const neu = tk.querySelectorAll('.rd2-new').length;
  if ((st.last != null && st.open[st.last]) !== (neu > 0)) out.push('the purple piece does not match the machine just opened');
  const ce = document.querySelector('.rd2 .tk2-cause'), ct = ce.textContent.replace(/\s+/g, ' ');
  if (all) { if (!ce.classList.contains('is-take') || !/^Outside in: f′\(x\) = /.test(ct)) out.push('all open but no takeaway: ' + ct); }
  else if (st.last != null && st.open[st.last]) { const m = ms[st.last]; if (ct.indexOf(m.lr.textContent) < 0) out.push('the cause line does not name ' + m.lr.textContent + ': ' + ct); }
  else if (!/^last step: /.test(ct) || ct.indexOf(ms[0].lr.textContent + ' first') < 0) out.push('closed, but the cause line is not the last step: ' + ct);
  // machines: inside, apart, clear of the ticket
  const tkr = document.querySelector('.rd2-ticket').getBoundingClientRect();
  const box = m => m.g.querySelector('.rd2-body').getBoundingClientRect();
  ms.forEach((m, i) => {
    const a = box(m);
    if (a.left < sc.left - 0.5 || a.right > sc.right + 0.5 || a.top < sc.top - 0.5) out.push('machine ' + i + ' clipped');
    if (a.bottom > tkr.top - 2) out.push('machine ' + i + ' under the ticket (' + Math.round(a.bottom - tkr.top) + ' px)');
    for (let j = i + 1; j < ms.length; j++) { const b = box(ms[j]); if (!(a.right + 4 <= b.left || b.right + 4 <= a.left || a.bottom + 4 <= b.top || b.bottom + 4 <= a.top)) out.push('machines ' + i + ' and ' + j + ' touch'); }
  });
  // the line spans the picture
  const xs = [...document.querySelectorAll('.rd2-belt .rd2-bed, .rd2-body')].map(e => e.getBoundingClientRect());
  const L = Math.min(...xs.map(r => r.left)), Rr = Math.max(...xs.map(r => r.right)), Tp = Math.min(...xs.map(r => r.top)), B = Math.max(...xs.map(r => r.bottom));
  if ((Rr - L) < sc.width * 0.6 && (B - Tp) < (tkr.top - sc.top) * 0.6) out.push('the line spans under 60% of the picture both ways');
  return out;
};

async function setState(page, f, s) {
  await page.evaluate(async ({ f, s }) => {
    const T = window.ApCalcRuleDrills, wait = ms => new Promise(r => setTimeout(r, ms));
    if (typeof f === 'string') { if (T.st.f !== f.slice(4)) T.own(f.slice(4)); }
    else if (T.st.f !== T.examples[f]) { document.querySelector('.rd2-sel').value = String(f); document.querySelector('.rd2-sel').dispatchEvent(new Event('change')); }
    await wait(60);
    const ms = T.st.ms;
    if (s === 'closed') T.setOpen([]);
    else if (s === 'root') T.setOpen([0]);
    else if (s === 'outer') T.setOpen(ms.filter(m => m.depth <= 1).map(m => m.id));
    else if (s === 'inner') { T.closeAll(); const deep = ms.slice().sort((a, b) => b.depth - a.depth)[0]; T.tap(deep.id); await wait(60); }
    else if (s === 'all') T.setOpen(ms.map(m => m.id));
  }, { f, s });
  await page.waitForTimeout(80);
  await o.settle(page);
}

if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rd2-m' });
    for (const f of [0, 1, 6]) { await setState(page, f, 'all'); const list = await page.evaluate(fitCheck, { scene: '.rd2-scene', top: '.rd2 .tk2-head', cause: '.rd2 .tk2-cause' }); o.report(w + 'x' + h, 'fit ' + f, list.concat(errs)); }
    await ctx.close();
  }
  await o.end('rule-drills fit');
}

for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  // first visit: one cue, whole, over nothing
  {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, cue: true, ready: '.rd2-m', wait: 700 });
    const r = await page.evaluate(probe, PROBE);
    const cues = await page.evaluate(() => document.querySelectorAll('.rd2 .tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator('.rd2').screenshot({ path: join(o.SHOTS, `rd-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rd2-m' });
  const heights = new Set();
  for (const f of FUNCS) for (const s of ['closed', 'root', 'outer', 'inner', 'all']) {
    await setState(page, f, s);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree);
    if (w <= 640) heights.add(r.ch);
    o.report(w, `f${String(f).slice(0, 14)}-${s}`, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && (s === 'all' || s === 'root') && (f === 0 || f === 1 || f === 6 || typeof f === 'string')) await page.locator('.rd2').screenshot({ path: join(o.SHOTS, `rd-${w}-${o.THEME}-${String(f).replace(/[^a-z0-9]/gi, '').slice(0, 10)}-${s}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    // Open all and an inner tap, frame by frame (motion on)
    const m = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rd2-m', motion: true, wait: 900 });
    for (const f of [0, 6]) {
      await setState(m.page, f, 'closed');
      const bad = await m.page.evaluate(async (src) => {
        const agreeF = new Function('return (' + src + ')()'), T = window.ApCalcRuleDrills, out = [];
        T.openAll();
        const t0 = performance.now();
        while (performance.now() - t0 < 5200) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); }
        T.closeAll(); const deep = T.st.ms.slice().sort((a, b) => b.depth - a.depth)[0]; T.tap(deep.id);
        const t1 = performance.now();
        while (performance.now() - t1 < 1600) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); }
        return [...new Set(out)];
      }, agree.toString());
      o.report(w, 'frames f' + f, bad.concat(m.errs.splice(0)));
    }
    await m.ctx.close();
  }
  await ctx.close();
}
await o.end('rule-drills sweep');
