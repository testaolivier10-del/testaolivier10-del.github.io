/* Sweep for the Loop of Henle Lab (docs/tools-v2-loop-of-henle-lab-brief.md): see hph-sweep-lib.mjs for how to run it. Real pulls of
   the lever (pump, then flow), every case, the what-if, the keys; at every stop the picture, the cause line and the model are checked
   against one another, and the answer is never on the picture before Check. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('loop-of-henle-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  { const go = open; open = async q => { await go(q); for (let i = 0; i < 60 && !await p.evaluate(() => !!(window.__lh && __lh.G())); i++) await p.waitForTimeout(250); }; }     // a busy machine can need longer than the shared wait
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__lh.S.st)));
  const agree = async at => {
    await p.waitForTimeout(reduced ? 80 : 420);
    const o = await p.evaluate(() => { const X = HphMath.loopOfHenleLab, a = __lh.S.st;
      return { want: X.says(a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.lh-why').textContent.trim(), lab: document.querySelector('.lh-cv').getAttribute('aria-label'),
        tip: Math.round(X.tip(a)), rounds: a.rounds, cortex: a.I[0], n: a.n, len: a.I.length }; });
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.rounds === 0 || o.lab.includes(X_num(o.tip)), `${tag} ${at}: the label does not give the tissue at the tip (${o.tip})`);
    ok(o.len === o.n, `${tag} ${at}: ${o.len} levels for a loop of ${o.n}`);
    return o;
  };
  const X_num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  // one pull of the lever: up (pump), then let go (flow)
  const pull = async () => { const k = await p.$('.lh-lever .tk2-knob'), z = await p.$('.lh-lever .tk2-groove'); await k.scrollIntoViewIfNeeded();
    const r = await k.boundingBox(), g = await z.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, dy = g.y + 6 - y;
    await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(x, y + dy * i / 6); await p.waitForTimeout(reduced ? 40 : 100);
    // in the middle of a move the sentence gives the tissue that is drawn
    if (!reduced) for (let j = 0; j < 3; j++) { const o = await p.evaluate(() => new Promise(k => requestAnimationFrame(() => { const d = __lh.drawn().I; k({ v: [d[0], d[d.length - 1]].map(Math.round), t: document.querySelector('.lh-why').textContent }); }))), n = (o.t.replace(/,/g, '').match(/\d+/g) || []).map(Number); ok(o.v.every(v => n.some(x => Math.abs(x - v) <= 1)), `${tag}: while it moves the tissue is ${o.v}, the line says "${o.t}"`); }
    await p.mouse.up(); await p.waitForTimeout(reduced ? 40 : 240); };
  await open(); const H = await p.evaluate(() => document.querySelector('.lh-scene').clientHeight);
  await box('start', '.lh-stage', '.lh-row button, .lh-what'); await box('on the picture', '.lh-scene', '.lh-lever .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.lh-lever .tk2-dot'), s = document.querySelector('.lh-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  let before = 300;
  for (let i = 0; i < 4; i++) { await pull(); const o = await agree(`pull ${i + 1}`); ok(o.rounds === i + 1, `${tag}: ${o.rounds} rounds after ${i + 1} pulls`); ok(o.tip > before, `${tag}: the tip did not climb (${o.tip} after ${before})`); before = o.tip;
    ok(await p.evaluate(() => document.querySelector('.lh-scene').clientHeight) === H, `${tag}: the picture changed its height`); }
  await shot('four-pulls'); await box('after pulls', '.lh-scene', '.lh-lever .tk2-knob');
  // the keys work the same lever
  await p.focus('.lh-lever input'); await p.keyboard.press('End'); await p.waitForTimeout(200); await p.keyboard.press('Home'); const k1 = await agree('keys'); ok(k1.rounds === 5, `${tag}: the keys did not work the lever (${k1.rounds})`);
  for (let i = 1; i <= 6; i++) { await p.click(`.lh-b:nth-child(${i})`); const o = await agree(`case ${i}`); ok(await p.getAttribute(`.lh-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`);
    await pull(); await agree(`case ${i} pulled`); await shot('case' + i); await box(`case ${i}`, '.lh-scene', '.lh-lever .tk2-knob'); }
  await p.click('.lh-what'); ok((await st()).leaky, `${tag}: the what-if did not turn on`); await pull(); await pull(); const lk = await agree('what-if');
  ok(Math.abs(lk.cortex - 300) < 60, `${tag}: with water let through the rising limb the tissue is ${lk.cortex}`); await shot('what-if');
  await p.click('.lh-what'); ok(!(await st()).leaky, `${tag}: the what-if did not turn off`);
  for (const t of ['next', 'leaves', 'after', 'flat', 'urine', 'dilute']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__lh.S.q.p))); if (seed === 4242) await shot(t);
    ok(await p.evaluate(() => __lh.walls().split(',')[3] === String(__lh.G().dx)), `${tag} ${t}: the walls are painted for another layout than the fluid`);
    await box(t, '.lh-scene', '.lh-lever .tk2-knob');
    if (q.blind) ok(/hidden/.test(await p.getAttribute('.lh-cv', 'aria-label')), `${tag} ${t}: the label tells the numbers`);
    ok(!(await p.isVisible('.lh-lever .tk2-knob')), `${tag} ${t}: the lever is live inside a question`);
    await (q.options ? answer : number)('lh', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    ok(!/hidden/.test(await p.getAttribute('.lh-cv', 'aria-label')), `${tag} ${t}: the picture is still blank after the answer`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.lh-pre'), `${tag}: the way back`);
});
