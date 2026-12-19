#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, Probability trees (docs/tools-v2-stat-probability-trees-brief.md). The checks are in
   scripts/tools-v2/stat-lean-sweep-lib.mjs. States: the first visit with its cue; each fork at its ends; Make them
   independent; every end room; Send 1,000 people; every scene; Flip the question with every given line and room; the
   die (6,000 rolls); Start over; Test yourself and back. AGREE: each end room's count is its hall's drawn width (the
   room card, the branch shares and the cause line must say it); in the table every crowd fills its room by its share of
   the given line, and the pill is the lit room's count over the given total.
   Usage: node scripts/tools-v2/stat-probability-trees-sweep.mjs [--width <px>] [--frames] [--shots <dir>] */
import { fileURLToPath } from 'node:url';
import { run } from './stat-lean-sweep-lib.mjs';

const H = 'ApStatProbabilityTrees';
const AGREE = () => {
  const X = window.ApStatProbabilityTrees, G = X.G(), P = X.P(), S = X.S, out = [];
  if (!G || !P) return ['no picture'];
  const sc = document.querySelector('.pt2-scene'); if (!sc.getBoundingClientRect().width) return [];
  const num = (t) => +String(t).replace(/,/g, '');
  const cz = document.querySelector('.pt2 .tk2-cause'), take = cz.classList.contains('is-take');
  const pills = [...cz.querySelectorAll('.tk2-cz')].map(e => e.textContent);
  if (G.tab === 't') {
    const N = S.sc.N || 10000, cnt = {};
    for (const L of ['AB', 'AnB', 'nAB', 'nAnB']) {
      const d = P.leaf[L].getAttribute('d'), m = /C[^C]* ([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)C/.exec(d);
      if (!m) { out.push('no hall ' + L); continue; }
      cnt[L] = (+m[4] - +m[2]) / G.Th * N;
      const t2 = P.room[L].t2.textContent.split(' → ');
      if (Math.abs(num(t2[0]) - cnt[L]) > 0.5 + 1e-6) out.push(`room ${L} says ${t2[0]}, the hall holds ${cnt[L].toFixed(2)}`);
      if (Math.abs(+t2[1] - cnt[L] / N) > 0.00005 + 1e-7) out.push(`room ${L} share ${t2[1]} vs ${(cnt[L] / N).toFixed(5)}`);
    }
    const A = cnt.AB + cnt.AnB, nA = N - A, near = (t, v) => Math.abs(+t - v) < 0.0000501;
    const chk = { A: A / N, nA: nA / N, AB: A ? cnt.AB / A : 0, AnB: A ? cnt.AnB / A : 0, nAB: nA ? cnt.nAB / nA : 0, nAnB: nA ? cnt.nAnB / nA : 0 };
    for (const k in chk) if (!near(P.br[k].textContent.split(' ').pop(), chk[k])) out.push(`branch ${k} "${P.br[k].textContent}" vs ${chk[k].toFixed(5)}`);
    if (!take && pills.length && !(S.sim && S.sim.done)) { const last = pills[pills.length - 1], v = +last.split('= ').pop(); if (Math.abs(v - cnt[S.leaf] / N) > 0.0000501) out.push(`cause "${last}" vs ${(cnt[S.leaf] / N).toFixed(5)}`); }
  } else {
    if (X.Dr.f2 >= 0.999) {
      const c = X.C(), ct = (L) => num(P.cells[L].t.textContent), rc = { AB: [0, 0], AnB: [0, 1], nAB: [1, 0], nAnB: [1, 1] };
      for (const L of ['AB', 'AnB', 'nAB', 'nAnB']) {
        if (Math.abs(ct(L) - c[L]) > 0.5) out.push(`room ${L} says ${ct(L)}`);
        const g = S.given, r = rc[L], tot = g === 'all' ? c.N : (g === 'A' || g === 'nA') ? (r[0] ? c.nA : c.A) : (r[1] ? c.nB : c.B);
        const hMax = G.ch - 6 - 2 * (G.phone ? 6 : 9) - ((G.phone ? 14 : 17) + 10), h = +P.cells[L].crowd.getAttribute('height');
        if (Math.abs(h - (tot ? c[L] / tot : 0) * hMax) > 0.11) out.push(`crowd ${L} height ${h} vs share ${(c[L] / tot).toFixed(3)}`);
      }
      const t = P.pillT.textContent, m = /= ([\d,]+) \/ ([\d,]+) = ([\d.]+)$/.exec(t);
      if (!m) out.push('pill ' + t);
      else { const den = S.given === 'all' ? c.N : c[S.given]; if (Math.abs(num(m[1]) - c[S.cell]) > 0.5 || Math.abs(num(m[2]) - den) > 0.5 || Math.abs(+m[3] - num(m[1]) / num(m[2])) > 0.0000501) out.push('pill ' + t); }
    }
  }
  return out;
};
const ex = (code) => new Function(`const X = window.${H}; ${code}`);
const states = [
  { name: 'first visit', first: true },
  { name: 'P(A) high', run: ex(`X.pA(0.9);`) },
  { name: 'P(A) low', run: ex(`X.pA(0.01);`) },
  { name: 'B given A low', run: ex(`X.q1(0.02);`) },
  { name: 'B given not A high', run: ex(`X.q2(0.97);`) },
  { name: 'independent', run: ex(`X.pA(0.4); X.indep();`), take: true },
  { name: 'room AnB', run: ex(`X.leaf('AnB');`) },
  { name: 'room nAB', run: ex(`X.leaf('nAB');`) },
  { name: 'room nAnB', run: ex(`X.leaf('nAnB');`) },
  { name: 'start over', run: ex(`X.reset();`), take: true },
  { name: 'sent', run: ex(`X.send();`), take: true },
  { name: 'students', run: ex(`X.setSc('students');`) },
  { name: 'spam', run: ex(`X.setSc('spam');`) },
  { name: 'die', run: ex(`X.setSc('dice');`) },
  { name: 'die dragged', run: ex(`X.q1(0.47);`) },
  { name: 'screening flip', run: ex(`X.setSc('screening'); X.setTab('f');`) },
  { name: 'given A', run: ex(`X.given('A');`), take: true },
  { name: 'given not A', run: ex(`X.given('nA');`) },
  { name: 'given not B', run: ex(`X.given('nB');`) },
  { name: 'everyone', run: ex(`X.given('all');`) },
  { name: 'room outside', run: ex(`X.given('B'); X.cell('nAnB');`) },
  { name: 'die flip', run: ex(`X.setSc('dice');`) },
  { name: 'spam flip', run: ex(`X.setSc('spam');`) },
  { name: 'back to branches', run: ex(`X.setTab('t');`) }
];
const knob = (i) => `.pt2 .pt2-knob:nth-of-type(${i}) .tk2-knob`;
const drag = async (page, idx, dy, steps = 12) => {
  const b = await page.locator('.pt2 .pt2-knob .tk2-knob').nth(idx).boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x, y + dy * i / steps); await page.waitForTimeout(16); }
  await page.mouse.up();
};
const frames = [
  { name: 'drag the first fork', run: async (page) => { await drag(page, 0, 120); await drag(page, 0, -160); } },
  { name: 'drag the second forks', run: async (page) => { await drag(page, 1, 60); await drag(page, 2, -80); } },
  { name: 'keys', run: async (page) => { await page.locator('.pt2 .pt2-knob .tk2-knob').first().focus(); for (const k of ['ArrowUp', 'PageUp', 'End', 'Home', 'ArrowDown']) { await page.keyboard.press(k); await page.waitForTimeout(120); } } },
  { name: 'independent and start over', minFrames: 6, run: async (page) => { await page.click('.pt2-ind'); await page.waitForTimeout(300); await page.click('.pt2-reset'); } },
  { name: 'send 1,000', minFrames: 20, run: async (page, w, h) => { await page.click('.pt2-send'); await h.until(() => window.ApStatProbabilityTrees.S.sim && window.ApStatProbabilityTrees.S.sim.done); } },
  { name: 'flip: given lines', minFrames: 6, run: async (page) => { await page.evaluate(() => window.ApStatProbabilityTrees.setTab('f')); await page.waitForTimeout(400);
    for (const g of ['A', 'nB', 'all', 'B']) { await page.evaluate((g) => window.ApStatProbabilityTrees.given(g), g); await page.waitForTimeout(150); } } },
  { name: 'leave mid change and back', run: async (page) => { await page.click('.pt2-ind'); await page.waitForTimeout(100);
    await page.click('.bt-mode[data-m="quiz"]'); await page.waitForTimeout(400); await page.click('.bt-mode[data-m="explore"]'); await page.waitForTimeout(500); },
    check: () => window.ApStatProbabilityTrees.busy() ? 'still animating after coming back' : '' },
  { name: 'touch drag', only: (w) => w < 600, run: async (page) => {
    const b = await page.locator('.pt2 .pt2-knob .tk2-knob').first().boundingBox(), y0 = await page.evaluate(() => window.scrollY), v0 = await page.evaluate(() => window.ApStatProbabilityTrees.S.pA);
    const cdp = await page.context().newCDPSession(page), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + 6 * i }] }); await page.waitForTimeout(20); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(300);
    const v1 = await page.evaluate(() => window.ApStatProbabilityTrees.S.pA), sy = await page.evaluate(() => window.scrollY);
    if (Math.abs(sy - y0) > 2) throw new Error('the page scrolled'); if (v1 === v0) throw new Error('the fork did not move'); } },
  { name: 'reduced motion', reduced: true, run: async (page) => { await page.click('.pt2-ind'); await page.waitForTimeout(80); await page.click('.pt2-send'); await page.waitForTimeout(80); },
    check: () => window.ApStatProbabilityTrees.busy() ? 'animating with reduced motion' : '' }
];
void knob;
await run({
  name: 'stat-probability-trees', script: fileURLToPath(import.meta.url), page: 'probability-trees', hook: H,
  ready: '.pt2-scene .pt2-hall', cueKeys: ['tk2c:apstat-probability-trees'],
  sel: { scene: '.pt2-scene', cause: '.pt2 .tk2-cause', labels: '.pt2-lab, .pt2-room rect.pt2-rbox, .pt2-pill, .pt2-vt, .pt2-tot', ruler: '.pt2-ct, .pt2-ht', lines: '.none', big: '.pt2-halls' },
  agree: AGREE, states, frames,
  fitStates: [{ name: 'branches', run: ex(`X.setTab('t');`) }, { name: 'flip', run: ex(`X.setTab('f');`) }],
  refCheck: () => { const r = document.querySelector('.pt2-ref'); return !r || r.textContent.length < 400 ? 'empty' : ''; }
});
