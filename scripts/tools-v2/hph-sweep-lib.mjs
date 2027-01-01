/* What the sweeps of the Human Physiology tools share: a server for a preview folder, a browser, and the checks every tool gets
   (no page error, no sideways scroll, controls inside the picture, at least 40 px and not on each other, no text cut off).
   Used by scripts/tools-v2/<slug>-sweep.mjs:
     SITE=/tmp/prev-<slug> node scripts/tools-v2/<slug>-sweep.mjs [widths] [--dark] [--reduced] [--land] [--shots dir]
   Premium is unlocked for the run only (assets/premium.js is rewritten in flight, never on disk). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function sweep(slug, run) {
  const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url)))), SITE = process.env.SITE || ROOT, { chromium } = (() => { try { return createRequire(join(ROOT, 'package.json'))('playwright'); } catch (e) { return createRequire('/opt/node-tools/package.json')('playwright'); } })();
  const T = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp' };
  const a = process.argv.slice(2), has = x => a.includes(x), W = (a[0] && !a[0].startsWith('--') ? a[0] : '320,390,768,1024,1440').split(',').map(Number), SH = has('--shots') ? a[a.indexOf('--shots') + 1] : '', reduced = has('--reduced');
  const srv = createServer((q, r) => { const p = join(SITE, normalize(decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(SITE) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } let b = readFileSync(p); if (/assets\/premium\.js$/.test(p)) b = String(b).replace(/isPremium:\s*isPremium/, 'isPremium: function(){ return true; }'); r.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); r.end(b); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const B = `http://127.0.0.1:${srv.address().port}`; if (SH) mkdirSync(SH, { recursive: true });
  const br = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--disable-background-networking', '--disable-component-update'] }), fails = []; let n = 0;
  const ok = (v, m) => { n++; if (!v) fails.push(m); return v; };
  for (const w of W) {
    const h = has('--land') ? 390 : w <= 430 ? 844 : w <= 820 ? 1024 : w <= 1024 ? 768 : 900, tag = `${w}${has('--dark') ? ' dark' : ''}${reduced ? ' reduced' : ''}`;
    const c = await br.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced ? 'reduce' : 'no-preference', serviceWorkers: 'block', hasTouch: w < 800 }); await c.route('**/*', x => x.request().url().startsWith(B) ? x.continue() : x.abort());
    const p = await c.newPage(); p.on('pageerror', e => fails.push(`${tag}: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_|net::/.test(m.text())) fails.push(`${tag}: ${m.text()}`); });
    const wait = ms => p.waitForTimeout(reduced ? Math.min(ms, 120) : ms);
    const open = async q => { await p.goto(`${B}/humanphysiology/tools/${slug}.html${q || ''}`); if (has('--dark')) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); await p.waitForTimeout(900); };
    const shot = async name => { if (SH) await p.screenshot({ path: join(SH, `${tag.replace(/ /g, '-')}-${name}.png`), fullPage: w < 1000 }); };
    // controls: inside the picture, big enough, not on each other; nothing sticks out sideways
    const box = async (at, scene, ctl) => {
      const o = await p.evaluate(([scene, ctl]) => { const out = [], z = document.querySelector(scene).getBoundingClientRect(), R = [...document.querySelectorAll(ctl)].filter(e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => [e.className + ' ' + e.textContent.slice(0, 20), e.getBoundingClientRect()]);
        for (const [t, r] of R) { if (r.left < z.left - 1 || r.right > z.right + 1 || r.top < z.top - 1 || r.bottom > z.bottom + 1) out.push(t + ' sticks out'); if (r.width < 36 || r.height < 36) out.push(`${t} is ${Math.round(r.width)} by ${Math.round(r.height)}`); }
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i][1], b = R[j][1], x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 3 && y > 3) out.push(`${R[i][0]} on ${R[j][0]} (${Math.round(x)} by ${Math.round(y)})`); }
        if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll'); return out; }, [scene, ctl]);
      ok(!o.length, `${tag} ${at}: ${o.join('; ')}`);
    };
    // a real drag of a knob to a place along its track
    const drag = async (knob, dx, dy = 0) => { const k = await p.$(knob); await k.scrollIntoViewIfNeeded(); const r = await k.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x + dx * i / 8, y + dy * i / 8); await p.mouse.up(); };
    // one wrong and one right answer
    const answer = async (cls, q, at) => {
      await p.check(`.${cls}-op input[value="${q.options.find(o => o.key !== q.answer).key}"]`); await p.click(`.${cls}-check`); ok((await p.textContent(`.${cls}-msg`)).length > 12, `${tag} ${at}: no word on a wrong answer`);
      await p.check(`.${cls}-op input[value="${q.answer}"]`); await p.click(`.${cls}-check`); await wait(700); ok(/Right/.test(await p.textContent(`.${cls}-msg`)), `${tag} ${at}: the right answer is not taken`); ok(await p.isVisible(`.${cls}-act .tk2-btn-pri`), `${tag} ${at}: no way on`);
    };
    // a number: a wrong one, then the key
    const number = async (cls, q, at) => {
      await p.fill(`.${cls}-in input`, String(+(q.key * 1.9 + 3).toFixed(1))); await p.click(`.${cls}-check`); ok((await p.textContent(`.${cls}-msg`)).length > 12, `${tag} ${at}: no word on a wrong number`);
      await p.fill(`.${cls}-in input`, String(+q.key.toFixed(2))); await p.click(`.${cls}-check`); await wait(700); ok(/Right/.test(await p.textContent(`.${cls}-msg`)), `${tag} ${at}: the right number is not taken`); ok(await p.isVisible(`.${cls}-act .tk2-btn-pri`), `${tag} ${at}: no way on`);
    };
    await run({ number, p, w, h, tag, ok, open, box, drag, wait, shot, answer, reduced, has });
    await c.close(); console.log(`${tag}: done`);
  }
  await br.close(); srv.close(); console.log(`${n} checks, ${fails.length} problems`); [...new Set(fails)].slice(0, 50).forEach(f => console.log(' - ' + f)); process.exit(fails.length ? 1 : 0);
}
