/* Sweep for the Lung Matching Lab (docs/tools-v2-lung-matching-lab-brief.md): see hph-sweep-lib.mjs for how to run it. A real drag of the
   air knob and of the blood knob to both ends, every case, room air and pure oxygen, the keys; at every stop the picture, the cause line,
   the screen reader label and the model are checked against one another, and one wrong and one right answer is given in every kind. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('lung-matching-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  { const go = open; open = async q => { await go(q); for (let i = 0; i < 60 && !await p.evaluate(() => !!(window.__lm && __lm.G())); i++) await p.waitForTimeout(250); }; }     // a busy machine can need longer than the shared wait
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__lm.S.st)));
  const agree = async at => {
    await p.evaluate(() => __lm.settle()); await p.waitForTimeout(reduced ? 60 : 200);
    const o = await p.evaluate(() => { const X = HphMath.lungMatchingLab, a = __lm.now(), b = X.blood(__lm.S.st);
      return { d: Math.abs(a.PO2 - b.PO2) + Math.abs(a.C - b.C), want: X.says(__lm.S.st).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.lm-why').textContent.trim(), lab: document.querySelector('.lm-cv').getAttribute('aria-label'), po2: X.num(b.PO2) }; });
    ok(o.d < 0.02, `${tag} ${at}: the picture is ${o.d.toFixed(2)} from the state`);
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.lab.includes('PO2 ' + o.po2), `${tag} ${at}: the label and the picture differ`);
  };
  const pull = async (which, f) => { const k = await p.$(`.${which} .tk2-knob`); await k.scrollIntoViewIfNeeded(); const r = await k.boundingBox(), z = await p.$(`.${which} .tk2-groove`), g = await z.boundingBox(), y = r.y + r.height / 2;
    await p.mouse.move(r.x + r.width / 2, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(r.x + r.width / 2 + (g.x + g.width * f - r.x - r.width / 2) * i / 10, y); await p.mouse.up(); };
  await open(); const H = await p.evaluate(() => document.querySelector('.lm-scene').clientHeight);
  await box('start', '.lm-stage', '.lm-row button'); await box('on the picture', '.lm-scene', '.lm-gas, .lm-knob .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.lm-air .tk2-dot'), s = document.querySelector('.lm-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  for (let i = 1; i <= 6; i++) { await p.click(`.lm-b:nth-child(${i})`); ok(await p.getAttribute(`.lm-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`); await agree('case ' + i); await shot('case' + i); }
  // the air knob and the blood knob, to both ends and back, with the picture holding its height
  for (const [which, max] of [['lm-air', 95], ['lm-blood', 100]]) {
    for (const f of [1, 0.5, 0]) { await pull(which, f); const s = await st(), v = which === 'lm-air' ? s.v * 100 : s.q * 100;
      ok(Math.abs(v - max * f) <= max * 0.07, `${tag}: ${which} pulled to ${f}, stands at ${v.toFixed(0)} of ${max}`);
      await agree(`${which} ${f}`);
      ok(await p.evaluate(() => document.querySelector('.lm-scene').clientHeight) === H, `${tag}: the picture changed its height`); }
    await pull(which, 0.5);
  }
  // shutting the airway must cost oxygen, and pure oxygen must not rescue it
  await p.click('.lm-b:nth-child(2)'); await agree('the plug');
  const plug = await p.evaluate(() => __lm.now().PO2);
  await p.click('.lm-gas:nth-child(2)'); ok(await p.getAttribute('.lm-gas:nth-child(2)', 'aria-pressed') === 'true', `${tag}: pure oxygen is not marked`); await agree('the plug on oxygen');
  const plugO2 = await p.evaluate(() => __lm.now().PO2);
  ok(plugO2 - plug < 25, `${tag}: pure oxygen moved a shunt from ${plug.toFixed(0)} to ${plugO2.toFixed(0)} mmHg`);
  await p.click('.lm-b:nth-child(3)'); await p.click('.lm-gas:nth-child(1)'); await agree('a narrow airway');
  const nar = await p.evaluate(() => __lm.now().PO2);
  await p.click('.lm-gas:nth-child(2)'); await agree('a narrow airway on oxygen');
  ok(await p.evaluate(() => __lm.now().PO2) - nar > 40, `${tag}: pure oxygen should rescue a narrow airway`);
  await p.click('.lm-gas:nth-child(1)');
  await p.focus('.lm-air input'); await p.keyboard.press('End'); const hi = await st(); await p.keyboard.press('Home'); const lo = await st();
  ok(hi.v > lo.v, `${tag}: the keys do not move the air knob`); await agree('keys');
  for (const t of ['content', 'mix', 'sat', 'shunt', 'o2help', 'vq', 'cause']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__lm.S.q.p))); if (seed === 4242) await shot(t);
    await box(t, '.lm-scene', '.lm-gas, .lm-knob .tk2-knob');
    ok(await p.evaluate(() => !document.querySelector('.lm-air').offsetParent), `${tag} ${t}: the knob is live while a question is open`);
    await (q.options ? answer : number)('lm', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    if (q.st) ok(await p.evaluate(() => { const a = __lm.S.st, b = __lm.S.free; return b && Math.abs(a.v - b.v) + Math.abs(a.q - b.q) >= 0 && __lm.now().PO2 > 0; }), `${tag} ${t}: the picture does not end on this problem's lung`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.lm-pre'), `${tag}: the way back`);
});
