/* Tools v2 sweep for AP® Microeconomics Externality lab (docs/tools-v2-apmicro-externality-lab-brief.md), on the lean
   runner (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-externality-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: the shaded deadweight loss's drawn size (its corners in px over
   px per dollar times px per unit) is the model's, its label and the cause line read it, and there is none when the
   policy equals the harm or benefit; the smoke puffs are the mill's tons in fives and its rolls in tens; the people
   with a shot are the quantity of shots; the market price mark is on the axis; on Public goods the lit lamps are the
   lights put up, the current bar is that light's three benefits stacked and the cause line compares it with MC.
   After the states: a real drag of the tax knob, frames during it, and each tab's first-visit cue. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__xlx, s = X.S(), out = [];
  if (X.busy()) return { out, n: 1 };
  const g = X.G(), M = X.model, T = [...document.querySelectorAll('.xlx-svg text')].map(t => t.textContent);
  const cz = document.querySelector('.xlx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const d0 = v => (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'), c2 = v => '$' + v.toFixed(2);
  if (s.tab !== 'pub') {
    const o = s[s.tab], r = M.ext(s.tab, o.st, o.se), p = document.querySelector('.xlx-svg path.xlx-dwl');
    if (r.poly) { if (!p) out.push('no deadweight loss drawn'); else { const pts = p.getAttribute('d').replace(/[MZ]/g, '').split('L').map(q => q.trim().split(' ').map(Number)); let A = 0; for (let k = 0; k < pts.length; k++) { const u = pts[k], w = pts[(k + 1) % pts.length]; A += u[0] * w[1] - w[0] * u[1]; } const v = Math.abs(A) / 2 / ((g.P.w / 100) * (g.P.h / 16)); if (Math.abs(v - r.dwl) > Math.max(0.4, r.dwl * 0.01)) out.push('DWL drawn ' + v.toFixed(2) + ' for ' + r.dwl.toFixed(2)); }
      if (r.dwl >= 0.5 && !T.includes('DWL ' + d0(r.dwl))) out.push('no DWL label ' + d0(r.dwl)); if (!cz.includes('DWL ' + d0(r.dwl))) out.push('cause line DWL: ' + cz); }
    else { if (p) out.push('a loss is drawn when the policy fixes it'); if (!/no (deadweight loss|DWL)/.test(cz)) out.push('cause line: ' + cz); }
    const pm = s.tab === 'neg' ? M.pB(r.qm) : M.pC(r.qm); if (!T.includes(c2(pm))) out.push('no market price mark ' + c2(pm));
    if (s.tab === 'neg') { const puffs = document.querySelectorAll('.xlx-puff').length, rolls = document.querySelectorAll('.xlx-roll').length; if (puffs !== Math.round(r.qm / 5)) out.push(puffs + ' puffs for ' + r.qm); if (rolls !== Math.round(r.qm / 10)) out.push(rolls + ' rolls for ' + r.qm); if (!T.includes(Math.round(r.qm) + ' tons a day')) out.push('tons label'); }
    else { const shot = document.querySelectorAll('.xlx-pp.is-shot').length; if (shot !== Math.round(r.qm)) out.push(shot + ' with a shot for ' + r.qm); }
  } else {
    const R = M.pub(Math.round(s.pub.sn), s.pub.smc), on = document.querySelectorAll('.xlx-lamp.is-on').length;
    if (on !== R.n) out.push(on + ' lamps lit for ' + R.n);
    if (!s.pub.alone) { const bars = document.querySelectorAll('.xlx-mb').length; if (bars !== 15) out.push(bars + ' benefit bars'); if (R.n && !cz.includes('MSB ' + d0(R.rows[R.n - 1].sum))) out.push('cause line MSB: ' + cz); if (!T.includes('Worth it together: ' + R.eff + (R.eff === 1 ? ' light' : ' lights'))) out.push('efficient line ' + R.eff);
      const cur = document.querySelector('.xlx-cur'); if (R.n && !cur) out.push('no current bar'); }
    else if (!cz.includes(R.alone.join(', '))) out.push('cause line alone: ' + cz);
  }
  return { out, n: 7 };
};`;
const S = (o, label) => ({ label, go: `window.__xlx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'neg', t: 0, e: 3 }, 'neg-start'), S({ t: 1.5 }, 'neg-some'), S({ t: 3 }, 'neg-fixed'), S({ t: 5 }, 'neg-over'), S({ t: 0, e: 5 }, 'neg-harm5'), S({ t: 2, e: 1 }, 'neg-harm1-over'),
  S({ tab: 'pos', t: 0, e: 3 }, 'pos-start'), S({ t: 1.5 }, 'pos-some'), S({ t: 3 }, 'pos-fixed'), S({ t: 5 }, 'pos-over'), S({ t: 0, e: 5 }, 'pos-ben5'), S({ t: 4, e: 1 }, 'pos-ben1-over'),
  S({ tab: 'pub', n: 0, mc: 40, alone: false }, 'pub-none'), S({ n: 2 }, 'pub-2'), S({ n: 5 }, 'pub-5'), S({ n: 3, mc: 20 }, 'pub-cheap'), S({ mc: 70, n: 1 }, 'pub-dear'), S({ alone: true, mc: 25 }, 'pub-alone'), S({ alone: false, mc: 40, n: 1 }, 'pub-back'),
  S({ tab: 'neg', t: 0, e: 3 }, 'back-neg')
];
const fitNeed = `const s = window.__xlx.S(); return s.tab === 'pub' ? { 'lights knob': document.querySelector('.xlx .tk2-drag:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.xlx-svg .dw-axis') } : { 'policy knob': document.querySelector('.xlx .tk2-handle:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.xlx-svg .dw-axis') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__xlx.set({ tab: 'neg', t: 0, e: 3 })); await page.waitForTimeout(250);
  const k = await page.locator('.xlx .tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__xlx.G().P.h / 16);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - step * 4 * i / 10); await page.waitForTimeout(25); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('drag frame ' + i + ': ' + m)); n++; }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__xlx.S()); if (!(s.neg.t > 2.5)) out.push('a drag up left the tax at ' + s.neg.t); n++;
  for (const [tab, key] of [['pos', 'apmicro-xlx-pos'], ['pub', 'apmicro-xlx-pub'], ['neg', 'apmicro-xlx']]) {
    await page.evaluate(([t, k]) => { localStorage.removeItem('tk2c:' + k); window.__xlx.set({ tab: t === 'neg' ? 'pub' : 'neg' }); window.__xlx.set({ tab: t, t: 0, e: 3, n: 1, mc: 40, alone: false }); }, [tab, key]); await page.waitForTimeout(800);
    const bad = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.xlx .tk2-cue')].filter(e => e.getClientRects().length)[0]; if (!q) return ['no cue'];
      const r = R(q), S = R(document.querySelector('.xlx-scene')), o2 = [];
      if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) o2.push('cue clipped');
      [...document.querySelectorAll('.xlx-svg text')].filter(e => e.getClientRects().length && e.textContent.trim()).forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) o2.push('cue covers "' + e.textContent.trim().slice(0, 24) + '"'); });
      return o2; });
    bad.forEach(m => out.push(tab + ' first visit: ' + m)); n++;
    await page.evaluate(k => localStorage.setItem('tk2c:' + k, '1'), key);
  }
  return { out, n };
}
await run({ name: 'Externality lab', page: '/microeconomics/tools/externality-lab.html', api: '__xlx', premium: true, sceneSel: '.xlx-scene', rootSel: '.xlx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-xlx', 'apmicro-xlx-pos', 'apmicro-xlx-pub', 'apmicro-xlx-t', 'apmicro-xlx-e', 'apmicro-xlx-n', 'apmicro-xlx-c'],
  perf: async page => { const k = await page.locator('.xlx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 60 + 60 * Math.cos(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
