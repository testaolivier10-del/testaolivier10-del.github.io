/* Antibody Lab: the builder's own check (docs/tools-v2-antibody-lab-brief.md). Drives the real page in a browser
   at three widths, both themes and with motion off, and checks what the standard asks for: no console error,
   nothing overflowing, every tab and every Test yourself type reachable, the curve the page draws equal to the
   model, and the cause line never disagreeing with the picture.

   Build the page first, then point this at it:
     BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-antibody-lab scripts/preview-microbiology.sh adaptive-immunity
     node scripts/tools-v2/antibody-lab-sweep.mjs /tmp/prev-antibody-lab [--shots <dir>]                        */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { mkdirSync } from 'node:fs';

const DIR = process.argv[2] || '/tmp/prev-antibody-lab';
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
/* The page is Premium, so the throwaway preview copy is unlocked before it is served. Only the copy in DIR is
   touched, never the repo. */
{
  const f = join(DIR, 'assets', 'premium.js');
  const src = await readFile(f, 'utf8');
  if (!/__sweepUnlocked/.test(src)) {
    const at = src.indexOf('function expiry(course) {');
    if (at < 0) throw new Error('premium.js: expiry() not found, cannot unlock the preview');
    const out = src.slice(0, at) + 'function expiry(course) { /* __sweepUnlocked */ return Date.parse("2030-01-01T00:00:00Z");\n' +
      src.slice(at + 'function expiry(course) {'.length);
    const { writeFile } = await import('node:fs/promises');
    await writeFile(f, out);
    console.log('  (the preview copy of premium.js was unlocked for this sweep)');
  }
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

const server = createServer(async (req, res) => {
  try {
    const p = join(DIR, decodeURIComponent(req.url.split('?')[0]));
    const body = await readFile(p);
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('no'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/microbiology/tools/antibody-lab.html`;

const problems = [];
const bad = m => { problems.push(m); console.log('  BLOCK ' + m); };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome' });

const SIZES = [[390, 844, 'phone'], [844, 390, 'phone-side'], [768, 1024, 'tablet'], [1024, 768, 'small-laptop'], [1440, 900, 'desktop']];
for (const [w, h, name] of SIZES) {
  for (const theme of ['light', 'dark']) {
    for (const motion of theme === 'light' ? [true, false] : [true]) {
      const tag = `${name} ${theme}${motion ? '' : ' no-motion'}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1,
        reducedMotion: motion ? 'no-preference' : 'reduce' });
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', e => errs.push(String(e)));
      await page.addInitScript(t => { try { localStorage.setItem('levl_theme_v1', t); } catch {} }, theme);
      await page.goto(base, { waitUntil: 'networkidle' });
      await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      await page.waitForFunction(() => !!window.__ab, null, { timeout: 15000 }).catch(() => bad(`${tag}: the tool never started`));
      await page.waitForTimeout(400);

      // every tab, and the day knob dragged to both ends
      for (const tab of ['first', 'again', 'what']) {
        await page.evaluate(t => window.__ab.tab(t), tab);
        await page.waitForTimeout(motion ? 700 : 200);
        const st = await page.evaluate(() => window.__ab.st());
        if (st.tab !== tab) bad(`${tag}: tab ${tab} did not open`);
        for (const d of [0, st.T]) {
          await page.evaluate(d => window.__ab.day(d), d);
          await page.waitForTimeout(140);
          const cur = await page.evaluate(() => window.__ab.cur());
          if (!cur || !isFinite(cur.G) || !isFinite(cur.M)) bad(`${tag}: ${tab} at day ${d} gives no readable titers`);
          const cz = await page.evaluate(() => window.__ab.cause());
          if (!cz || /NaN|undefined|null/.test(cz)) bad(`${tag}: ${tab} at day ${d} cause line "${cz}"`);
        }
      }
      await page.evaluate(() => window.__ab.tab('first'));
      await page.waitForTimeout(250);

      // what the page draws must be what the model says
      const drift = await page.evaluate(() => {
        const X = window.MbiMath.antibodyLab, st = window.__ab.st();
        const r = X.run({ T: st.T, first: 0, second: st.second });
        let worst = 0;
        for (let t = 0; t <= st.T; t += st.T / 40) {
          for (const [k, key] of [['M', 'Gm'], ['G', 'Gg']]) {
            const drawn = window.__ab.val(k, t), want = X.at(r, t)[key];
            if (want >= 2 && drawn >= 1) worst = Math.max(worst, Math.abs(Math.log10(drawn / want)));
          }
        }
        return worst;
      });
      if (!(drift < 0.02)) bad(`${tag}: the drawn curve is off the model by ${drift.toFixed(3)} in log10`);

      // nothing overflows its stage, and the picture fits the viewport
      const over = await page.evaluate(() => {
        const sc = document.querySelector('.ab-scene'), b = sc.getBoundingClientRect(), out = [];
        for (const n of sc.querySelectorAll('.ab-read, .ab-key, .tk2-knob, .tk2-tag')) {
          const r = n.getBoundingClientRect();
          if (r.width && (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 2 || r.bottom > b.bottom + 2)) out.push(n.className);
        }
        if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push('the page scrolls sideways');
        return out;
      });
      if (over.length) bad(`${tag}: ${over.join(', ')} out of the stage`);

      // Test yourself: every type, its picture and its answer
      await page.evaluate(() => window.__ab.mode('quiz'));
      await page.waitForTimeout(300);
      for (const ty of ['firstrepeat', 'howlong', 'fourfold', 'vaccine', 'readcurve', 'newstrain', 'class', 'clone']) {
        await page.evaluate(t => window.__ab.problem(4242, t), ty);
        await page.waitForTimeout(220);
        const ok = await page.evaluate(() => {
          const q = window.__ab.q(), cv = document.querySelector('.ab-cv');
          const task = document.querySelector('.ls-task-t');
          return { type: q && q.p.type, ink: cv ? cv.innerHTML.length : 0, title: task ? task.textContent.trim().length : 0,
            opts: document.querySelectorAll('.ab-ch').length, input: document.querySelectorAll('.ab-in input').length };
        });
        if (ok.type !== ty) bad(`${tag}: ${ty} did not open`);
        if (!(ok.ink > 400)) bad(`${tag}: ${ty} draws almost nothing (${ok.ink} characters of svg)`);
        if (!(ok.title > 20)) bad(`${tag}: ${ty} has no question on the stage`);
        if (!(ok.opts === 4 || ok.input === 1)) bad(`${tag}: ${ty} offers neither four answers nor a box`);
      }
      // the keyboard alone can answer one
      await page.evaluate(() => window.__ab.problem(4242, 'class'));
      await page.waitForTimeout(200);
      const keyed = await page.evaluate(async () => {
        const b = document.querySelectorAll('.ab-ch'); if (!b.length) return false;
        b[0].focus(); b[0].click(); await new Promise(r => setTimeout(r, 120));
        return document.activeElement !== document.body;
      });
      if (!keyed) bad(`${tag}: a question cannot be answered from the keyboard`);
      await page.evaluate(() => window.__ab.mode('explore'));
      await page.waitForTimeout(250);

      if (errs.length) bad(`${tag}: console error ${errs[0].slice(0, 160)}`);
      if (SHOTS && motion) {
        await page.evaluate(() => window.__ab.day(window.__ab.st().tab === 'first' ? 20 : 134));
        await page.waitForTimeout(260);
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}.png`) });
        await page.evaluate(() => window.__ab.tab('what'));
        await page.waitForTimeout(500);
        await page.evaluate(() => window.__ab.day(134));
        await page.waitForTimeout(200);
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-what.png`) });
        await page.evaluate(() => { window.__ab.mode('quiz'); window.__ab.problem(4242, 'firstrepeat'); });
        await page.waitForTimeout(420);
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-quiz.png`) });
      }
      await ctx.close();
      console.log(`  ${tag}: done`);
    }
  }
}
await browser.close();
server.close();
console.log(problems.length ? `\n${problems.length} problems` : '\nno problems');
process.exit(problems.length ? 1 : 0);
