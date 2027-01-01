/* Sweep for the Filtration Lab (docs/tools-v2-filtration-lab-brief.md): see hph-sweep-lib.mjs for how to run it. A real drag of the
   knob at both taps, the pressure knob, every case, autoregulation, the keys; at every stop the picture, the cause line and the model
   are checked against one another, and the answer is never on the picture before Check. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('filtration-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__fl.S.st)));
  const agree = async at => {
    await p.evaluate(() => __fl.settle()); await p.waitForTimeout(reduced ? 60 : 220);
    const o = await p.evaluate(() => { const X = HphMath.filtrationLab, a = __fl.now();
      return { want: X.says(__fl.S.st, a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.fl-why').textContent.trim(), lab: document.querySelector('.fl-cv').getAttribute('aria-label'),
        rpf: Math.round(a.RPF), gfr: a.GFR, pg: a.Pg, ff: a.FF }; });
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.lab.includes(String(o.rpf).replace(/\B(?=(\d{3})+$)/g, ',') + ' milliliters'), `${tag} ${at}: the label and the picture differ`);
    ok(o.gfr >= 0 && o.gfr <= o.rpf + 1 && o.pg > 10 && o.pg < 200, `${tag} ${at}: ${o.gfr} filtered of ${o.rpf} at ${o.pg}`);
    return o;
  };
  const pull = async (sel, f) => { const k = await p.$(`${sel} .tk2-knob`), z = await p.$(`${sel} .tk2-groove`); await k.scrollIntoViewIfNeeded();
    const r = await k.boundingBox(), g = await z.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    const tx = g.width > g.height ? g.x + g.width * f : x, ty = g.width > g.height ? y : g.y + g.height * (1 - f);
    await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(x + (tx - x) * i / 10, y + (ty - y) * i / 10); await p.mouse.up(); };
  await open(); const H = await p.evaluate(() => document.querySelector('.fl-scene').clientHeight);
  await box('start', '.fl-stage', '.fl-row button'); await box('on the picture', '.fl-scene', '.fl-chip, .fl-knob .tk2-knob, .fl-pknob .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.fl-knob .tk2-dot'), s = document.querySelector('.fl-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  const base = await p.evaluate(() => __fl.now());
  for (const [n, id] of ['afferent', 'efferent'].entries()) {
    await p.click(`.fl-chip:nth-child(${n + 1})`); ok(await p.getAttribute(`.fl-chip:nth-child(${n + 1})`, 'aria-pressed') === 'true', `${tag}: ${id} is not marked`);
    for (const f of [1, 0.5, 0]) {
      await pull('.fl-knob', f); const s2 = await st(), r = id === 'afferent' ? s2.ra : s2.re, want = 0.7 + f * (1.25 - 0.7);
      ok(Math.abs(r - want) <= 0.1, `${tag}: ${id} pulled to ${f}, stands at ${r}`);
      const o = await agree(`${id} ${f}`);
      if (id === 'afferent' && f === 0) ok(o.gfr < base.GFR, `${tag}: squeezing the afferent tap did not lower the filtrate`);
      if (id === 'efferent' && f === 0) ok(o.pg > base.Pg, `${tag}: squeezing the efferent tap did not raise the pressure inside`);
      ok(await p.evaluate(() => document.querySelector('.fl-scene').clientHeight) === H, `${tag}: the picture changed its height`);
      await box(`${id} drag`, '.fl-scene', '.fl-chip, .fl-knob .tk2-knob, .fl-pknob .tk2-knob');
    }
    await pull('.fl-knob', 0.55); await shot('tap-' + id);
  }
  // the quiet pressure knob, and autoregulation
  await pull('.fl-pknob', 1); const hi = await st(); ok(hi.Pa > 150, `${tag}: the pressure knob stands at ${hi.Pa}`); const off = await agree('pressure high');
  await p.click('.fl-what'); ok((await st()).autoreg, `${tag}: autoregulation did not turn on`); const on = await agree('autoregulated');
  ok(on.gfr < off.gfr - 20, `${tag}: autoregulation did not hold the filtrate down (${off.gfr.toFixed(0)} then ${on.gfr.toFixed(0)})`);
  await shot('autoreg'); await p.click('.fl-what'); await pull('.fl-pknob', (100 - 60) / 120);
  // in the middle of a case arriving, the sentence carries the numbers that are drawn
  const moving = async at => { for (let j = 0; j < 4; j++) { const o = await p.evaluate(() => new Promise(k => requestAnimationFrame(() => { const x = __fl.S.show; k({ v: [x.GFR, x.RPF, x.Pg].map(Math.round), t: document.querySelector('.fl-why').textContent }); }))), n = (o.t.replace(/,/g, '').match(/\d+/g) || []).map(Number);
    ok(o.v.every(v => n.some(x => Math.abs(x - v) <= 1)), `${tag} ${at}: while it moves the picture has ${o.v}, the line says "${o.t}"`); await p.waitForTimeout(90); } };
  for (let i = 1; i <= 6; i++) { await p.click(`.fl-b:nth-child(${i})`); if (!reduced) await moving(`case ${i}`); ok(await p.getAttribute(`.fl-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`); await agree(`case ${i}`); await shot('case' + i); }
  await p.focus('.fl-knob input'); await p.keyboard.press('End'); const k1 = await st(); await p.keyboard.press('Home'); const k2 = await st();
  ok((k1.re || k1.ra) !== (k2.re || k2.ra), `${tag}: the keys moved nothing`); await agree('keys');
  for (const t of ['net', 'tap', 'ff', 'load', 'table', 'change']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__fl.S.q.p))); if (seed === 4242) await shot(t);
    await box(t, '.fl-scene', '.fl-chip, .fl-knob .tk2-knob, .fl-pknob .tk2-knob');
    if (q.blind) ok(/hidden/.test(await p.getAttribute('.fl-cv', 'aria-label')), `${tag} ${t}: the label tells the numbers`);
    ok(!(await p.isVisible('.fl-knob .tk2-knob')), `${tag} ${t}: the knob is live inside a question`);
    await (q.options ? answer : number)('fl', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    ok(!/hidden/.test(await p.getAttribute('.fl-cv', 'aria-label')), `${tag} ${t}: the picture is still blank after the answer`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.fl-pre'), `${tag}: the way back`);
});
