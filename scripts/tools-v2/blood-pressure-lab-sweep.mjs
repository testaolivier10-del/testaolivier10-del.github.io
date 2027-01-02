/* Sweep for the Blood Pressure Lab (docs/tools-v2-blood-pressure-lab-brief.md): see hph-sweep-lib.mjs for how to run it. A real drag of the
   push knob to both ends of all three pushes, every case, every nerve cut and mended, keys; the picture, the cause line and the model are
   checked against one another at every stop; the answer is never on the picture before Check; one wrong and one right answer in every kind. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('blood-pressure-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  { const go = open; open = async q => { await go(q); for (let i = 0; i < 60 && !await p.evaluate(() => !!window.__bp); i++) await p.waitForTimeout(250); }; }     // a busy machine can need longer than the shared wait
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__bp.S.st)));
  const agree = async at => {
    await p.evaluate(() => __bp.wait()); await p.waitForTimeout(reduced ? 60 : 260);
    const o = await p.evaluate(() => { const X = HphMath.bloodPressureLab, a = __bp.now(), b = X.settle(__bp.S.st).o;
      return { d: Math.abs(a.MAP - b.MAP) + Math.abs(a.HR - b.HR), want: X.says(__bp.S.st, __bp.S.s).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.bp-why').textContent.trim(), lab: document.querySelector('.bp-cv').getAttribute('aria-label'), map: Math.round(a.MAP) }; });
    ok(o.d < 0.02, `${tag} ${at}: the picture is ${o.d.toFixed(2)} from the settled state`);
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.lab.includes(o.map + ' millimeters'), `${tag} ${at}: the label and the picture differ`);
  };
  const pull = async f => { const k = await p.$('.bp-knob .tk2-knob'); await k.scrollIntoViewIfNeeded(); const r = await k.boundingBox(), z = await p.$('.bp-knob .tk2-groove'), g = await z.boundingBox(), y = r.y + r.height / 2;
    await p.mouse.move(r.x + r.width / 2, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(r.x + r.width / 2 + (g.x + g.width * f - r.x - r.width / 2) * i / 10, y); await p.mouse.up(); };
  await open(); const H = await p.evaluate(() => document.querySelector('.bp-scene').clientHeight);
  await box('start', '.bp-stage', '.bp-row button'); await box('on the picture', '.bp-scene', '.bp-chip, .bp-cut, .bp-knob .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.bp-knob .tk2-dot'), s = document.querySelector('.bp-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  for (let n = 0; n < 3; n++) { await p.click(`.bp-chip:nth-child(${n + 1})`); ok(await p.getAttribute(`.bp-chip:nth-child(${n + 1})`, 'aria-pressed') === 'true', `${tag}: push ${n} is not marked`);
    for (const f of [1, 0.5, 0]) { await pull(f); const s = await st(); const max = await p.evaluate(() => HphMath.bloodPressureLab.push(__bp.S.st.push).max);
      ok(Math.abs(s.v - max * f) <= max * 0.07, `${tag}: ${s.push} pulled to ${f}, stands at ${s.v} of ${max}`); await agree(`${s.push} ${f}`);
      ok(await p.evaluate(() => document.querySelector('.bp-scene').clientHeight) === H, `${tag}: the picture changed its height`); }
    await pull(0.7); await shot('push' + n); await box(`push ${n}`, '.bp-scene', '.bp-chip, .bp-cut, .bp-knob .tk2-knob'); }
  for (let i = 1; i <= 6; i++) { await p.click(`.bp-b:nth-child(${i})`); ok(await p.getAttribute(`.bp-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`); await agree(`case ${i}`); await shot('case' + i); }
  // every nerve: cutting it takes away that half of the answer, and mending it brings it back
  await p.click('.bp-b:nth-child(3)'); await agree('bleed');
  const whole = await p.evaluate(() => __bp.now());
  for (const [i, k] of ['sensor', 'heart', 'vessel'].entries()) {
    await p.click(`.bp-cut:nth-of-type(${i + 1})`); ok((await st()).cut[k], `${tag}: ${k} did not cut`); await agree('cut ' + k);
    const o = await p.evaluate(() => __bp.now());
    if (k !== 'vessel') ok(Math.abs(o.HR - 60) < 0.01, `${tag}: with the ${k} nerve cut the rate is ${o.HR.toFixed(1)}, not 60`);
    if (k !== 'heart') ok(Math.abs(o.TPR - 18.5) < 0.01, `${tag}: with the ${k} nerve cut the resistance is ${o.TPR.toFixed(2)}, not 18.5`);
    ok(o.MAP < whole.MAP + 0.01, `${tag}: cutting ${k} did not cost pressure`);
    await shot('cut-' + k); await p.click(`.bp-cut:nth-of-type(${i + 1})`); ok(!(await st()).cut[k], `${tag}: ${k} did not mend`);
  }
  await p.focus('.bp-knob input'); await p.keyboard.press('End'); ok((await st()).v > 0, `${tag}: End`); await p.keyboard.press('Home'); ok((await st()).v === 0, `${tag}: Home`); await agree('keys');
  for (const t of ['map', 'fire', 'which', 'gain', 'cut', 'reset', 'time']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__bp.S.q.p))); if (seed === 4242) await shot(t);
    await box(t, '.bp-scene', '.bp-chip, .bp-cut, .bp-knob .tk2-knob');
    if (q.blind){ ok(/hidden/.test(await p.getAttribute('.bp-cv', 'aria-label')), `${tag} ${t}: the label tells the numbers`);
      ok(await p.evaluate(() => { const c = HphMath.bloodPressureLab.CUTS; return c.every(q => !__bp.S.st.cut[q.id]); }), `${tag} ${t}: the cut is on the picture before Check`); }
    await (q.options ? answer : number)('bp', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    if (q.st) ok(await p.evaluate(() => { const a = __bp.S.st, b = __bp.S.q.p.st; return HphMath.bloodPressureLab.same(a, HphMath.bloodPressureLab.state(b)); }), `${tag} ${t}: the picture does not end at the answer`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.bp-pre'), `${tag}: the way back`);
});
