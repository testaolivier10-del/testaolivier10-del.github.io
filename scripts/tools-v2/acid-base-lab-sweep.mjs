/* Sweep for the Acid-Base Lab (docs/tools-v2-acid-base-lab-brief.md): see hph-sweep-lib.mjs for how to run it. A real drag of the knob to
   both ends in every case, every case button, hours and days, the keys; at every stop the picture, the cause line, the screen reader label
   and the model are checked against one another; the numbers are never on the picture while a question that asks for them is open; one
   wrong and one right answer in every kind. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('acid-base-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  { const go = open; open = async q => { await go(q); for (let i = 0; i < 60 && !await p.evaluate(() => !!window.__ab); i++) await p.waitForTimeout(250); }; }     // a busy machine can need longer than the shared wait
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__ab.S.st)));
  const agree = async at => {
    await p.evaluate(() => __ab.settle()); await p.waitForTimeout(reduced ? 60 : 200);
    const o = await p.evaluate(() => { const X = HphMath.acidBaseLab, a = __ab.now(), b = X.blood(__ab.S.st);
      return { d: Math.abs(a.HCO - b.HCO) + Math.abs(a.PCO - b.PCO), want: X.says(__ab.S.st).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.ab-why').textContent.trim(), lab: document.querySelector('.ab-cv').getAttribute('aria-label'), pH: X.num(b.pH, 2) }; });
    ok(o.d < 0.02, `${tag} ${at}: the picture is ${o.d.toFixed(2)} from the state`);
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.lab.includes('pH ' + o.pH), `${tag} ${at}: the label and the picture differ`);
  };
  const pull = async f => { const k = await p.$('.ab-knob .tk2-knob'); await k.scrollIntoViewIfNeeded(); const r = await k.boundingBox(), z = await p.$('.ab-knob .tk2-groove'), g = await z.boundingBox(), y = r.y + r.height / 2;
    await p.mouse.move(r.x + r.width / 2, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(r.x + r.width / 2 + (g.x + g.width * f - r.x - r.width / 2) * i / 10, y); await p.mouse.up(); };
  await open(); const H = await p.evaluate(() => document.querySelector('.ab-scene').clientHeight);
  await box('start', '.ab-stage', '.ab-row button'); await box('on the picture', '.ab-scene', '.ab-time, .ab-knob .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.ab-knob .tk2-dot'), s = document.querySelector('.ab-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  // every case: the knob to both ends and the middle, and the picture never changes height under it
  for (let i = 1; i <= 5; i++) {
    await p.click(`.ab-b:nth-child(${i})`); ok(await p.getAttribute(`.ab-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`);
    await agree('case ' + i); await shot('case' + i);
    const metabolic = await p.evaluate(() => HphMath.acidBaseLab.cause(__ab.S.st.cause).organ === 'metabolic');
    ok(await p.isVisible('.ab-times') === !metabolic, `${tag}: case ${i} shows the hours and days chips the wrong way round`);
    for (const f of [1, 0.5, 0]) {
      await pull(f); const s = await st(), q = await p.evaluate(() => { const X = HphMath.acidBaseLab, m = X.cause(__ab.S.st.cause).organ === 'metabolic'; return m ? [X.B.loP, X.B.hiP] : [X.B.loH, X.B.hiH]; });
      ok(Math.abs(s.ans - (q[0] + f * (q[1] - q[0]))) <= (q[1] - q[0]) * 0.07, `${tag}: case ${i} pulled to ${f}, stands at ${s.ans} of ${q[0]} to ${q[1]}`);
      await agree(`case ${i} at ${f}`);
      ok(await p.evaluate(() => document.querySelector('.ab-scene').clientHeight) === H, `${tag}: the picture changed its height`);
    }
    if (!metabolic) { for (const n of [2, 1]) { await p.click(`.ab-time:nth-child(${n})`); ok(await p.getAttribute(`.ab-time:nth-child(${n})`, 'aria-pressed') === 'true', `${tag}: the timing is not marked`); await agree('timing ' + n); } }
  }
  // the rule asks for more after days than in the first hours, and the picture follows
  await p.click('.ab-b:nth-child(4)');
  const hours = await p.evaluate(() => { __ab.set({ cause: 'sedative', v: 20, time: 'hours' }); return HphMath.acidBaseLab.expect(__ab.S.st).want; });
  const days = await p.evaluate(() => { __ab.set({ cause: 'sedative', v: 20, time: 'days' }); return HphMath.acidBaseLab.expect(__ab.S.st).want; });
  ok(days > hours + 3, `${tag}: days ${days} against hours ${hours}`);
  await p.focus('.ab-knob input'); await p.keyboard.press('End'); const hi = await st(); await p.keyboard.press('Home'); const lo = await st();
  ok(hi.ans > lo.ans, `${tag}: the keys do not move the knob (${lo.ans} to ${hi.ans})`); await agree('keys');
  for (const t of ['ph', 'name', 'expect', 'fit', 'when', 'gap', 'organ']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__ab.S.q.p))); if (seed === 4242) await shot(t);
    await box(t, '.ab-scene', '.ab-time, .ab-knob .tk2-knob');
    if (q.blind) { ok(/hidden/.test(await p.getAttribute('.ab-cv', 'aria-label')), `${tag} ${t}: the label tells the numbers`);
      ok(await p.evaluate(() => !document.querySelector('.ab-knob').offsetParent), `${tag} ${t}: the knob is live while a blind question is open`); }
    await (q.options ? answer : number)('ab', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    if (q.g) ok(await p.evaluate(() => { const g = __ab.S.q.p.g, a = __ab.now(); return Math.abs(a.HCO - g.HCO) < 0.26 && Math.abs(a.PCO - g.PCO) < 0.6; }), `${tag} ${t}: the picture does not end on this problem's blood`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.ab-pre'), `${tag}: the way back`);
});
