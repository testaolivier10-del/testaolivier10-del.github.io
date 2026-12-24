/* Tools v2 sweep for AP® Microeconomics Game lab (docs/tools-v2-apmicro-game-lab-brief.md), on the lean runner
   (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-game-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: every number on the board is the payoff drawn this frame,
   in order, and the coins are those numbers (one coin per 10, a thin coin per 5, red below zero); each arrow is a
   strict gain from the tested cell (or, on Cartel, from any cell) with its gain on it; the Nash marks are the cells
   no firm gains by leaving; on Moves first every payoff on the tree's ends is the matrix's, each twice on the
   stage; the cause line names each arrow's gain. After the states: a real tap on a cell, a drag of the fine knob
   with frames during it, and the first-visit cue. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__glx, s = X.S(), R = X.R(), out = [];
  if (X.busy() || !R) return { out, n: 1 };
  const P = X.shown(), nums = [...document.querySelectorAll('.glx-svg .glx-num')].map(t => t.textContent.replace('−', '-'));
  const cz = document.querySelector('.glx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const flat = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let p = 0; p < 2; p++) flat.push(P[i][j][p]);
  if (s.tab !== 'seq') {
    const got = nums.map(Number); if (JSON.stringify(got) !== JSON.stringify(flat)) out.push('board numbers ' + got.join(',') + ' for ' + flat.join(','));
    let full = 0, half = 0; flat.forEach(v => { full += Math.floor(Math.abs(v) / 10); half += Math.abs(v) % 10 >= 5 ? 1 : 0; });
    const cf = document.querySelectorAll('.glx-svg .glx-coin:not(.is-half)').length, ch = document.querySelectorAll('.glx-svg .glx-coin.is-half').length;
    if (cf !== full || ch !== half) out.push(cf + ' coins and ' + ch + ' thin coins for ' + full + ' and ' + half);
    const debt = document.querySelectorAll('.glx-svg .glx-coin.is-debt').length, wantD = flat.filter(v => v < 0).reduce((a, v) => a + Math.floor(-v / 10) + (-v % 10 >= 5 ? 1 : 0), 0);
    if (debt !== wantD) out.push(debt + ' red coins for ' + wantD);
    // arrows: a strict gain each
    const gains = [...document.querySelectorAll('.glx-svg .glx-gain text')].map(t => +t.textContent.replace('+', ''));
    if (document.querySelectorAll('.glx-svg .glx-arr').length !== R.arrows.length) out.push('arrows drawn ' + document.querySelectorAll('.glx-svg .glx-arr').length + ' for ' + R.arrows.length);
    R.arrows.forEach(([i, j, p, g], k) => { const a = 1 - i, b = 1 - j, want = p === 0 ? P[a][j][0] - P[i][j][0] : P[i][b][1] - P[i][j][1]; if (want !== g || gains[k] !== g || g <= 0) out.push('arrow gain ' + gains[k] + ' for ' + want); if (s.tab === 'mx' && !cz.includes('+' + g) && !cz.includes((p === 0 ? P[1 - i][j][0] : P[i][1 - j][1]) + ' instead of ' + P[i][j][p])) out.push('cause line misses +' + g); });
    // Nash marks: no strict gain from them
    R.nash.forEach(([i, j]) => { if (P[1 - i][j][0] > P[i][j][0] || P[i][1 - j][1] > P[i][j][1]) out.push('Nash mark on ' + i + ',' + j + ' where a firm gains'); });
    if (document.querySelectorAll('.glx-svg .glx-np').length !== R.nash.length) out.push('Nash pills ' + document.querySelectorAll('.glx-svg .glx-np').length + ' for ' + R.nash.length);
    if (s.tab === 'cart' && R.cart && (R.cart.brk ? !/break/.test(cz) : R.cart.hold ? !/hold/.test(cz) : false)) out.push('cartel cause line: ' + cz);
  } else {
    // each payoff on the tree's ends is the matrix's: every number appears twice (an end and its cell)
    const want = {}; flat.forEach(v => { want[v] = (want[v] || 0) + 2; });
    const have = {}; nums.forEach(t => { const v = +t.split(' ').pop(); have[v] = (have[v] || 0) + 1; });
    if (JSON.stringify(Object.keys(want).sort().map(k => [k, want[k]])) !== JSON.stringify(Object.keys(have).sort().map(k => [k, have[k]]))) out.push('tree and matrix numbers disagree');
    if (s.step >= 3 && !document.querySelector('.glx-svg .glx-leaf.is-end')) out.push('no end leaf marked');
  }
  return { out, n: 6 };
};`;
const S = (o, label) => ({ label, go: `window.__glx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'mx', g: 'price-war', sel: null, br: [-1, -1], joint: false, amt: 0 }, 'mx-start'),
  S({ sel: [1, 1] }, 'mx-tap-joint'), S({ sel: [0, 1] }, 'mx-tap-01'), S({ sel: [0, 0] }, 'mx-tap-nash'),
  S({ sel: null, br: [1, -1] }, 'mx-br-a'), S({ br: [1, 1] }, 'mx-br-both'), S({ joint: true }, 'mx-joint'),
  S({ br: [-1, -1], joint: false, amt: -40, sel: [0, 0] }, 'mx-tax40'), S({ amt: 30, sel: [1, 0] }, 'mx-sub30'), S({ amt: -20, sel: null, br: [1, 1] }, 'mx-tax20-br'),
  S({ g: 'ads', amt: 0, br: [1, 1], joint: true }, 'ads-br'), S({ g: 'standard', br: [1, 1], joint: true }, 'standard-br'), S({ g: 'chase', br: [1, 1], joint: false, sel: null }, 'chase-br'), S({ g: 'chase', br: [-1, -1], sel: [1, 1] }, 'chase-tap'),
  S({ tab: 'seq', g: 'price-war', leader: 0, step: 0 }, 'seq-0'), S({ step: 1 }, 'seq-1'), S({ step: 2 }, 'seq-2'), S({ step: 3 }, 'seq-3'),
  S({ g: 'ads', leader: 1, step: 3 }, 'seq-ads-b'), S({ g: 'standard', leader: 0, step: 3 }, 'seq-std'), S({ g: 'chase', leader: 1, step: 2 }, 'seq-chase'),
  S({ tab: 'cart', fine: 0 }, 'cart-0'), S({ fine: 15 }, 'cart-15'), S({ fine: 20 }, 'cart-20-tie'), S({ fine: 25 }, 'cart-25'), S({ fine: 45 }, 'cart-45'), S({ fine: 60 }, 'cart-60'),
  S({ tab: 'mx', g: 'price-war', sel: null, br: [-1, -1], amt: 0 }, 'back-mx')
];
const fitNeed = `const s = window.__glx.S(); return { 'board or tree': document.querySelector('.glx-svg .glx-board'), 'a cell': document.querySelector('.glx .tk2-tap:not([hidden])') || document.querySelector('.glx-solve:not([hidden])') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__glx.set({ tab: 'mx', g: 'price-war', sel: null, br: [-1, -1], amt: 0 })); await o.settle(page);
  // a real tap on the bottom left cell: Alpha Air at High fare, Beta Jet at Low fare
  const taps = page.locator('.glx .tk2-tap:not([hidden])'); const b = await taps.nth(2).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await o.settle(page);
  const s1 = await page.evaluate(() => window.__glx.S()); if (JSON.stringify(s1.sel) !== '[1,0]') out.push('a tap on the bottom left cell selected ' + JSON.stringify(s1.sel)); n++;
  // the fine knob dragged: frames agree while the coins move
  await page.evaluate(() => window.__glx.set({ tab: 'cart', fine: 0 })); await o.settle(page);
  const k = await page.locator('.glx .tk2-drag:not([hidden]) .tk2-knob, .glx [data-key="apmicro-glx-fine"] .tk2-knob').first().boundingBox().catch(() => null);
  if (k) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
    for (let i = 1; i <= 8; i++) { await page.mouse.move(k.x + k.width / 2 + i * 22, k.y + k.height / 2); await page.waitForTimeout(30); const ag = await page.evaluate(() => { const X = window.__glx, b0 = X.busy; X.busy = () => false; const r = window.__agree(); X.busy = b0; return r; }); ag.out.filter(m => !/arrow|Nash|cartel|cause/.test(m)).forEach(m => out.push('drag frame ' + i + ': ' + m)); }
    await page.mouse.up(); await o.settle(page);
    const f = await page.evaluate(() => window.__glx.S().fine); if (!(f > 0)) out.push('the fine knob did not move (' + f + ')'); } else out.push('no fine knob');
  n++;
  await page.evaluate(() => { localStorage.removeItem('tk2c:apmicro-glx'); window.__glx.set({ tab: 'seq' }); window.__glx.set({ tab: 'mx', sel: null, br: [-1, -1], amt: 0 }); });
  await page.waitForTimeout(200);
  const bad = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.glx .tk2-cue')].filter(e => e.getClientRects().length)[0]; if (!q) return ['no cue'];
    const r = R(q), S = R(document.querySelector('.glx-scene')), o2 = [];
    if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) o2.push('cue clipped');
    [...document.querySelectorAll('.glx-svg text')].filter(e => e.getClientRects().length && e.textContent.trim()).forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) o2.push('cue covers "' + e.textContent + '"'); });
    return o2; });
  bad.forEach(m => out.push('first visit: ' + m)); n++;
  await page.evaluate(() => localStorage.setItem('tk2c:apmicro-glx', '1'));
  // the Test yourself tree: every text at least 4 px clear of every other, at this width, for every game and leader
  const tb = await page.evaluate(() => { const M = window.ApMicroMath.gameLab, o2 = [], W = document.querySelector('.glx-scene').getBoundingClientRect().width;
    const d = document.createElement('div'); d.className = 'gl-qfig'; const cf = document.createElement('figure'); cf.className = 'cd-fig'; const qt = document.createElement('div'); qt.className = 'gl-qtree'; cf.appendChild(qt); d.appendChild(cf); d.style.width = Math.min(680, W) + 'px'; document.body.appendChild(d);
    M.GAMES.concat([M.CARTEL]).forEach(g => [0, 1].forEach(L => { qt.innerHTML = window.__glqTree(M.spec(g), L); const T = [...d.querySelectorAll('text')].map(t => [t.textContent, t.getBoundingClientRect()]);
      T.forEach((a, i) => T.slice(i + 1).forEach(b => { const r = a[1], q = b[1]; if (r.left < q.right + 4 && q.left < r.right + 4 && r.top < q.bottom + 4 && q.top < r.bottom + 4) o2.push(g.id + ' leader ' + L + ': "' + a[0] + '" and "' + b[0] + '"'); }));
      // rendered size: the font size times the svg's scale on screen, at least 11 px (recheck item 1)
      const sv = d.querySelector('svg'), sc = sv.getBoundingClientRect().width / sv.viewBox.baseVal.width;
      [...d.querySelectorAll('svg text')].forEach(t => { const px = parseFloat(getComputedStyle(t).fontSize) * sc; if (px < 11) o2.push(g.id + ': text rendered at ' + px.toFixed(1) + ' px "' + t.textContent + '"'); }); }));
    d.remove(); return o2; });
  tb.forEach(m => out.push('quiz tree: ' + m)); n++;
  return { out, n };
}
await run({ name: 'Game lab', page: '/microeconomics/tools/game-lab.html', api: '__glx', premium: false, sceneSel: '.glx-scene', rootSel: '.glx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-glx', 'apmicro-glx-cell', 'apmicro-glx-tax', 'apmicro-glx-fine'],
  perf: async page => { await page.evaluate(() => window.__glx.set({ tab: 'cart', fine: 0 })); const k = await page.locator('.glx [data-key="apmicro-glx-fine"] .tk2-knob, .glx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + (i % 30) * 6, k.y + k.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); } });
