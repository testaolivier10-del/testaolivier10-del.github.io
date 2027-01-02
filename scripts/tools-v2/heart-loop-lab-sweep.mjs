/* Sweep for the Heart Loop Lab (docs/tools-v2-heart-loop-lab-brief.md): see hph-sweep-lib.mjs for how to run it. A real drag of the
   knob on the loop at each of the three influences, every case, the keys; at every stop the picture, the cause line and the model are
   checked against one another, the loop is checked against its own two volumes, and the answer is never on the picture before Check. */
import { sweep } from './hph-sweep-lib.mjs';
await sweep('heart-loop-lab', async ({ p, tag, ok, open, box, wait, shot, answer, number, reduced }) => {
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__hl.S.st)));
  const agree = async at => {
    await p.evaluate(() => __hl.wait()); await p.waitForTimeout(reduced ? 60 : 200);
    const o = await p.evaluate(() => { const X = HphMath.heartLoopLab, a = __hl.now(), b = X.beat(__hl.S.st);
      const fr = __hl.beatAt(); return { fr, fw: document.querySelector('.hl-why').offsetHeight, d: Math.abs(a.SV - b.SV) + Math.abs(a.Pes - b.Pes), want: X.says(__hl.S.st, b).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), is: document.querySelector('.hl-why').textContent.trim(),
        lab: document.querySelector('.hl-cv').getAttribute('aria-label'), sv: Math.round(a.SV), edv: Math.round(a.EDV), esv: a.ESV, pes: a.Pes }; });
    ok(o.d < 0.01, `${tag} ${at}: the picture is ${o.d.toFixed(2)} from the model`);
    ok(o.is === o.want, `${tag} ${at}: the line says "${o.is}", the state is "${o.want}"`);
    ok(o.lab.includes(o.sv + ' milliliters'), `${tag} ${at}: the label and the picture differ`);
    ok(o.esv > 0 && o.esv < o.edv && o.pes > 0, `${tag} ${at}: the beat is not a beat (${o.esv} of ${o.edv} at ${o.pes})`);
  };
  // in the middle of a case arriving, the sentence, the label and the drawn beat still carry one set of numbers
  const moving = async at => { const o = await p.evaluate(() => new Promise(k => requestAnimationFrame(() => { const b = __hl.now(); k({ sv: Math.round(b.SV), esv: Math.round(b.ESV), line: document.querySelector('.hl-why').textContent, lab: document.querySelector('.hl-cv').getAttribute('aria-label') }); })));
    const near = (t, v) => (t.match(/(\d+) (?:mL|milliliters)/g) || []).some(x => Math.abs(parseInt(x) - v) <= 2); ok(near(o.line, o.sv) && near(o.line, o.esv) && near(o.lab, o.sv), `${tag} ${at}: while it moves the beat ejects ${o.sv}, the line says "${o.line}"`); };
  // a real drag of the knob on the loop, dx and dy in pixels
  const pull = async (dx, dy) => { const k = await p.$('.hl-knob .tk2-knob'); await k.scrollIntoViewIfNeeded(); const r = await k.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(x + dx * i / 10, y + dy * i / 10); await p.mouse.up(); };
  await open(); const H = await p.evaluate(() => document.querySelector('.hl-scene').clientHeight);
  await box('start', '.hl-stage', '.hl-row button'); await box('on the picture', '.hl-scene', '.hl-chip, .hl-knob .tk2-knob'); await agree('start'); await shot('start');
  const cue = await p.evaluate(() => { const c = document.querySelector('.tk2-cue'), k = document.querySelector('.hl-knob .tk2-dot'), s = document.querySelector('.hl-scene').getBoundingClientRect(); if (!c || !c.offsetParent) return ''; const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    return a.bottom > b.top + 6 && a.top < b.bottom && a.right > b.left && a.left < b.right ? 'covers its knob' : a.left < s.left - 1 || a.right > s.right + 1 || a.top < s.top - 1 ? 'is cut off' : 'ok'; });
  ok(cue === 'ok', `${tag}: the cue ${cue || 'is missing'}`);
  for (const [n, id] of ['fill', 'load', 'strength'].entries()) {
    await p.click(`.hl-chip:nth-child(${n + 1})`); ok(await p.getAttribute(`.hl-chip:nth-child(${n + 1})`, 'aria-pressed') === 'true', `${tag}: ${id} is not marked`);
    const before = await st();
    for (const [dx, dy] of [[90, 0], [-150, 0], [0, -120], [0, 140]]) {
      await pull(dx, dy); const s = await st();
      ok(id !== 'fill' || dy !== 0 || Math.abs(s.fill - before.fill) > 0.2 || s.fill === 2 || s.fill === 20, `${tag}: a drag of ${dx} did not move the filling`);
      await agree(`${id} drag ${dx},${dy}`);
      ok(await p.evaluate(() => document.querySelector('.hl-scene').clientHeight) === H, `${tag}: the picture changed its height`);
      await box(`${id} drag`, '.hl-scene', '.hl-chip, .hl-knob .tk2-knob');
    }
    await shot('hand-' + id);
  }
  for (let i = 1; i <= 6; i++) { await p.click(`.hl-b:nth-child(${i})`); if (!reduced) { await p.waitForTimeout(250); await moving(`case ${i}`); } await wait(900); ok(await p.getAttribute(`.hl-b:nth-child(${i})`, 'aria-pressed') === 'true', `${tag}: case ${i} is not marked`); await agree(`case ${i}`); await shot('case' + i); }
  await p.focus('.hl-knob .tk2-knob'); await p.keyboard.press('End'); const hi = await st(); await p.keyboard.press('Home'); const lo = await st();
  ok(hi.E !== lo.E || hi.fill !== lo.fill || hi.ea !== lo.ea, `${tag}: the keys moved nothing`); await agree('keys');
  for (const t of ['read', 'corner', 'phase', 'which', 'sv', 'work', 'valve']) for (const seed of [4242, 777, 31]) {
    await open(`?seed=${seed}&type=${t}`); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__hl.S.q.p))); if (seed === 4242) await shot(t);
    await box(t, '.hl-scene', '.hl-chip, .hl-knob .tk2-knob');
    if (q.blind) ok(/hidden/.test(await p.getAttribute('.hl-cv', 'aria-label')), `${tag} ${t}: the label tells the numbers`);
    if (seed !== 4242) for (const s of ['the picture']) ok(await p.evaluate(() => Math.abs(__hl.now().EDV - 120) < 0.5), `${tag} ${t}: ${s} is not the beat at rest`);
    ok(!(await p.isVisible('.hl-knob .tk2-knob')), `${tag} ${t}: the knob is live inside a question`);
    await (q.options ? answer : number)('hl', q, `${t} ${seed}`);
    await wait(900); if (seed === 4242) await shot(t + '-done');
    ok(!/hidden/.test(await p.getAttribute('.hl-cv', 'aria-label')), `${tag} ${t}: the picture is still blank after the answer`);
    // the beat drawn after Check carries the numbers of the words
    const b = await p.evaluate(() => { const x = __hl.now(); return { EDV: x.EDV, ESV: x.ESV, Pes: x.Pes, mean: x.mean, SV: x.SV }; }), want = { read: [['EDV', q.EDV], ['ESV', q.ESV]], which: [['EDV', q.EDV1], ['ESV', q.ESV1], ['Pes', q.P1]], sv: [['EDV', q.EDV], ['Pes', q.P], ['ESV', q.V0 + q.P / q.E]], work: [['SV', q.SV]] }[t] || [];
    for (const [k, v] of want) ok(Math.abs(b[k] - v) < 0.6, `${tag} ${t} ${seed}: the picture has ${k} ${b[k].toFixed(1)}, the words ${v}`);
  }
  await open('#quiz'); await p.click('text=Explore'); await p.waitForTimeout(300); ok(await p.isVisible('.hl-pre'), `${tag}: the way back`);
});
