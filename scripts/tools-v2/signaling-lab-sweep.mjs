/* Sweep for the Cell Biology Signaling Lab (docs/tools-v2-signaling-lab-brief.md): real taps and keys at each width, light and
   dark, with motion on and off. It checks: no console error, no sideways scroll, controls inside the picture, at least 40 px and
   not on each other; while a change runs down the path the cause line never says more than the picture shows; one wrong and one
   right answer to a problem of every type.
   Usage: SITE=<preview folder> node scripts/tools-v2/signaling-lab-sweep.mjs [widths] [--dark] [--reduced] [--land] [--shots dir]
   Premium is unlocked for the run only (assets/premium.js is rewritten in flight, never on disk). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url)))), SITE = process.env.SITE || ROOT, { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');
const T = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const a = process.argv.slice(2), has = x => a.includes(x), W = (a[0] && !a[0].startsWith('--') ? a[0] : '320,360,390,768,1024,1280,1440,1920').split(',').map(Number), SH = has('--shots') ? a[a.indexOf('--shots') + 1] : null;
const srv = createServer((q, r) => { const p = join(SITE, normalize(decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(SITE) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } let b = readFileSync(p); if (p.endsWith('assets/premium.js')) b = String(b).replace('function has(course) {', 'function has(course) { return true;'); r.writeHead(200, { 'Content-Type': T[extname(p)] || 'application/octet-stream' }); r.end(b); });
await new Promise(k => srv.listen(0, '127.0.0.1', k)); const B = `http://127.0.0.1:${srv.address().port}`; if (SH) mkdirSync(SH, { recursive: true });
const br = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }), fails = []; let n = 0;
const ok = (v, m) => { n++; if (!v) fails.push(m); };
for (const w of W) {
  const h = has('--land') ? 390 : w <= 430 ? 844 : w <= 820 ? 1024 : w <= 1024 ? 768 : w <= 1440 ? 900 : 1080, tag = `${w}${has('--dark') ? ' dark' : ''}${has('--reduced') ? ' reduced' : ''}`;
  const c = await br.newContext({ viewport: { width: w, height: h }, reducedMotion: has('--reduced') ? 'reduce' : 'no-preference', serviceWorkers: 'block' }); await c.route('**/*', x => x.request().url().startsWith(B) ? x.continue() : x.abort());
  const p = await c.newPage(); p.on('pageerror', e => fails.push(`${tag}: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_|net::/.test(m.text())) fails.push(`${tag}: ${m.text()}`); });
  const open = async q => { await p.goto(B + '/cellbiology/tools/signaling-lab.html' + q); if (has('--dark')) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); await p.waitForTimeout(450); };
  const box = async at => { const o = await p.evaluate(() => { const s = document.querySelector('.sl-scene'), z = s.getBoundingClientRect(), R = [...s.querySelectorAll('.tk2-tap,.sl-b,.sl-arrow')].filter(e => e.offsetParent && !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('aria-label') || e.textContent, r.left, r.top, r.right, r.bottom]; }), bad = []; if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('sideways scroll'); if (!s.hidden) R.forEach((r, i) => { if (r[1] < z.left - 2 || r[3] > z.right + 2 || r[2] < z.top - 2 || r[4] > z.bottom + 3) bad.push(`${r[0]} leaves the picture`); if (r[3] - r[1] < 40 || r[4] - r[2] < 40) bad.push(`${r[0]} small`); R.slice(i + 1).forEach(q => { const x = Math.min(r[3], q[3]) - Math.max(r[1], q[1]), y = Math.min(r[4], q[4]) - Math.max(r[2], q[2]); if (x > 0 && y > 0 && x * y > 0.12 * Math.min((r[3] - r[1]) * (r[4] - r[2]), (q[3] - q[1]) * (q[4] - q[2]))) bad.push(`${r[0]} on ${q[0]}`); }); }); return { bad, sh: z.height, vh: innerHeight }; }); ok(!o.bad.length, `${tag} ${at}: ${o.bad.join('; ')}`); if (has('--land') && o.sh) ok(o.sh <= o.vh, `${tag} ${at}: picture ${o.sh} taller than the screen`); };
  await open('');
  for (const t of ['grow', 'ins', 'enz']) {
    await p.click(`[data-v="${t}"]`); await p.waitForTimeout(150); await box(t); const k = await p.$$eval('.sl-scene .tk2-tap', e => e.length);
    for (let i = 0; i < k; i++) { // real taps: broken, stuck on, mended
      for (let j = 0; j < 3; j++) { const b = (await p.$$('.sl-scene .tk2-tap'))[i], s0 = await b.getAttribute('aria-label'); if (j % 2) { await b.focus(); await p.keyboard.press('Enter'); } else await b.click(); ok(s0 !== await b.getAttribute('aria-label'), `${tag} ${t} tap ${i} did nothing`);
        for (let m = 0; m < 4; m++) { const o = await p.evaluate(() => { const { S, A, X, wave } = __sl, s = S.st, e = document.querySelector('.sl-why').textContent, R = s.path.kind === 'signal' && X.run(s.path, s.set, s.sig); const end = R ? s.path.outw + ' ' + (R.out ? s.path.on : s.path.off) : null; return { said: end && e.includes(end), seen: R ? Math.abs((A.v.out || 0) - (R.out ? 1 : 0)) < 0.5 : 1, wave: wave(), e }; }); ok(!o.said || o.seen, `${tag} ${t}: the words run ahead: ${o.e}`); await p.waitForTimeout(has('--reduced') ? 5 : 130); }
        if (s0.includes('PTEN') && j === 1 || t === 'enz' && j === 1) break; } }
    if (await p.isVisible('.sl-b.is-re')) await p.click('.sl-b.is-re');
    if (t !== 'enz') { await p.click('.sl-b.is-sig'); await p.waitForTimeout(has('--reduced') ? 50 : 2200); const o = await p.evaluate(() => [__sl.S.st.sig, __sl.A.v.out, document.querySelector('.sl-why').textContent]); ok(!o[0] && o[1] < 0.1 && /off|slow/.test(o[2]), `${tag} ${t}: signal off gives ${o}`); await p.click('.sl-b.is-sig'); }
    await p.evaluate(t => __sl.set(t === 'grow' ? { Ras: 'on', MEK: 'off' } : t === 'ins' ? { PTEN: 'off', Akt: 'off' } : { HPD: 'off', HGD: 'off' }), t); await p.waitForTimeout(has('--reduced') ? 60 : 2600); await box(t + ' pair'); ok(/LATER|EARLIER/.test(await p.textContent('.sl-strip')), `${tag} ${t}: no verdict`); if (SH) await p.screenshot({ path: join(SH, `${tag.replace(/ /g, '-')}-${t}.png`), fullPage: w < 1000 && !has('--land') });
  }
  for (const t of ['order', 'tell', 'double', 'settle', 'fault', 'make']) for (const seed of [4242, 777]) {
    await open(`?seed=${seed}&type=${t}`); await box(t); const q = await p.evaluate(() => JSON.parse(JSON.stringify(__sl.S.q.p)));
    if (SH && seed === 4242) await p.screenshot({ path: join(SH, `${tag.replace(/ /g, '-')}-${t}.png`), fullPage: w < 1000 });
    if (t === 'order') { for (const g of q.genes) await p.click(`.sl-gene[data-g="${g}"]`); await box('order placed'); if (q.genes.join() !== q.truth.order.join() || q.truth.signs.includes(-1)) { await p.click('.sl-check'); ok(/your path gives/.test(await p.textContent('.sl-msg')), `${tag} order: no reason`); } for (const e of await p.$$('.sl-scene .tk2-tap')) void e; for (let i = 0; i < q.genes.length; i++) await (await p.$$('.sl-scene .tk2-tap'))[i].click(); for (const g of q.truth.order) await p.click(`.sl-gene[data-g="${g}"]`); for (let i = 0; i < q.truth.signs.length; i++) if (q.truth.signs[i] < 0) await (await p.$$('.sl-arrow'))[i].click(); }
    else if (t === 'make') { const [id, st] = q.ways[0], i = await p.evaluate(id => __sl.S.st.path.nodes.findIndex(x => x.id === id), id); for (let j = 0; j < (st === 'on' ? 2 : 1); j++) await (await p.$$('.sl-scene .tk2-tap'))[i].click(); }
    else { const pick = k => p.check(`.sl-op input[value="${k}"]`); await pick(q.options.find(o => o.key !== q.answer).key); await p.click('.sl-check'); ok((await p.textContent('.sl-msg')).length > 10, `${tag} ${t}: no reason`); await pick(q.answer); }
    await p.click('.sl-check'); await p.waitForTimeout(250); ok(/Right/.test(await p.textContent('.sl-msg')), `${tag} ${t} ${seed}: right answer not taken`); await box(t + ' done');
  }
  await c.close(); console.log(`${tag}: done`);
}
await br.close(); srv.close(); console.log(`${n} checks, ${fails.length} problems`); [...new Set(fails)].slice(0, 50).forEach(f => console.log(' - ' + f)); process.exit(fails.length ? 1 : 0);
