/* The site Worker asks the second static Worker for the files of worker/site/more-files.js (docs/premium-vault.md, "File limit"). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../../worker/site/index.js';
import { MORE_FILE } from '../../worker/site/more-files.js';

const env = () => {
  const asked = [];
  return { asked, ASSETS: { fetch: async (r) => new Response('404 page', { status: new URL(r.url).pathname === '/404.html' ? 200 : 404 }) },
    MORE: { fetch: async (r) => { const p = new URL(r.url).pathname; asked.push(p); return new Response(p, { status: p.includes('missing') ? 404 : 200 }); } } };
};
const get = (e, p) => worker.fetch(new Request('https://levlprep.com' + p), e);

test('written problems, their data and printable sheets come from the second Worker, with and without .html', async () => {
  const e = env();
  for (const p of ['/ecology/frq/frq-a.html', '/bio/assets/frq/frq-a.json', '/bio/unit-sheets/unit-1.html', '/ecology/chapter-sheets/a.html'])
    assert.equal(await (await get(e, p)).text(), p);
  assert.equal(await (await get(e, '/ecology/frq/frq-a')).text(), '/ecology/frq/frq-a.html');
});
test('a missing file is the site\'s 404 page, and other paths never ask the second Worker', async () => {
  const e = env();
  assert.equal((await get(e, '/ecology/frq/missing.html')).status, 404);
  e.asked.length = 0;
  for (const p of ['/ecology/frq.html', '/ecology/notes/x.html', '/nope']) assert.equal((await get(e, p)).status, 404);
  assert.deepEqual(e.asked, []);
});
test('the deploy splits after baking and deploys the second Worker before the site', () => {
  const y = readFileSync('.github/workflows/deploy-worker.yml', 'utf8');
  const at = ['build-deploy.mjs', 'bake-chrome.mjs .deploy/site', 'split-deploy.mjs', 'working-directory: worker/more', 'working-directory: worker/site'].map((x) => y.indexOf(x));
  assert.ok(at.every((n) => n > 0)); assert.deepEqual(at, [...at].sort((a, b) => a - b));
  for (const f of ['bio/notes/a.html', 'bio/frq.html', 'bio/lessons/a.html', 'assets/course/frq.js']) assert.equal(MORE_FILE.test(f), false, f);
});
