/* Tools v2 width sweep for AP® Precalculus Unit circle (docs/tools-v2-pcalc-unit-circle-brief.md); the shared
   checks are in pcalc-lean-sweep-lib.mjs. States: every special angle in both tabs, a few whole-degree angles, the
   ends (0 and 2π), then Unroll one turn to its takeaway. The tool's own check: the knob sits on the rim at the drawn
   angle; its tag names the angle; the cause line names the same angle and the values the graph pills show; in the
   tangent tab the pill says undefined where cos θ = 0.
     node scripts/tools-v2/pcalc-unit-circle-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const PI = Math.PI, states = [];
const ANG = [0, 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24];
for (const tab of ['trig', 'tan']) {
  for (const m of ANG) states.push([tab + '-m' + m, (T, a) => T.set(a[0], a[1]), [m * PI / 12, tab]]);
  for (const d of [17, 71, 133, 200, 289, 341]) states.push([tab + '-d' + d, (T, a) => T.set(a[0], a[1]), [d * PI / 180, tab]]);
}
function check(T) {
  const PI = Math.PI;
  const out = [], S = T.S, G = T.G(), UC = T.UC, sc = document.querySelector('.uc2-scene').getBoundingClientRect(), k = sc.width / G.W;
  const kn = document.querySelector('.uc2-p .tk2-knob').getBoundingClientRect();
  const want = [sc.left + G.px(S.dth) * k, sc.top + G.py(S.dth) * k], off = Math.hypot(kn.left + kn.width / 2 - want[0], kn.top + kn.height / 2 - want[1]);
  if (off > 1.5) out.push('P is off the rim by ' + off.toFixed(1));
  const a = UC.at(S.dth), sp = a.special, tag = document.querySelector('.uc2-p .tk2-tag').textContent;
  const deg = Math.round(S.dth * 180 / PI);
  if (sp ? !tag.includes(sp.m ? sp.text + ' = ' + sp.m * 15 + '°' : '0') : !tag.includes(deg + '°')) out.push('tag "' + tag + '" does not name θ');
  const c = document.querySelector('.uc2 .tk2-cause'), ct = c.innerText.replace(/\n/g, ' ');
  if (!c.classList.contains('is-take')) {
    if (!ct.includes('θ = ' + deg + '°')) out.push('cause line "' + ct + '" does not name θ = ' + deg + '°');
    const labs = [...document.querySelectorAll('.uc2-labs .uc2-lab')].map(e => e.textContent);
    const v = kk => sp ? (sp[kk].undef ? 'undefined' : sp[kk].text) : UC.n3(a[kk]);
    if (S.tab === 'trig') {
      ['sin', 'cos'].forEach(kk => { if (!ct.includes(kk + ' θ') || !ct.includes(v(kk))) out.push('cause line lacks ' + kk + ' θ = ' + v(kk));
        if (!labs.some(t => t.startsWith(kk + ' θ') && t.includes(v(kk)))) out.push('no graph pill reads ' + kk + ' θ = ' + v(kk)); });
    } else if (Math.abs(a.cos) < 1e-9) { if (!ct.includes('undefined') || !labs.some(t => t.includes('undefined'))) out.push('tan θ is not called undefined at ' + deg + '°'); }
    else { if (!ct.includes(v('tan'))) out.push('cause line lacks tan θ = ' + v('tan')); if (!labs.some(t => t.startsWith('tan θ') && t.includes(v('tan')))) out.push('no post pill reads tan θ = ' + v('tan')); }
  }
  return out;
}
await sweep({ page: '/precalculus/tools/unit-circle.html', root: '.uc2', scene: '.uc2-scene', ready: '.uc2-svg .uc2-rad',
  labels: '.uc2-labs .uc2-lab', ticks: '.uc2-static text', knob: '.uc2-p .tk2-dot', play: '.uc2 .tk2-play', ref: '.uc2-ref',
  keys: ['tk2c:apprecalc-unit-circle', 'tk2h:apprecalc-unit-circle-drag', 'tk2t:apprecalc-unit-circle'], hook: 'ApPrecalcUnitCircle', states, check,
  after: async (page, run, fail, count) => {
    for (const tab of ['trig', 'tan']) {
      await page.evaluate(t => window.ApPrecalcUnitCircle.set(0, t), tab);
      for (let i = 0; i < 6; i++) { const end = await page.evaluate(() => document.querySelector('.uc2 .tk2-cause').classList.contains('is-take')); if (end) break; await page.click('.uc2 .tk2-play'); await page.waitForTimeout(60); }
      const r = await page.evaluate(() => { const c = document.querySelector('.uc2 .tk2-cause'); return { take: c.classList.contains('is-take'), t: c.textContent, th: window.ApPrecalcUnitCircle.S.th }; });
      count(); if (!r.take || Math.abs(r.th - 2 * Math.PI) > 1e-6) fail(tab + ' unroll', ['no takeaway after Unroll one turn: ' + JSON.stringify(r)]);
      await run(tab + '-unrolled', () => {}, null);
    }
  } });
