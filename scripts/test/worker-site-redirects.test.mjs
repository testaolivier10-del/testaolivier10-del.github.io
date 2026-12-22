/* The site Worker's redirect for the removed free unit test pages (owner 2026-12-20): every old address
   /<course>/unit-tests/<unit>.html goes, 301, to that unit's practice, /<course>/practice.html?unit=<unit>. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import worker, { unitTestRedirect } from '../../worker/site/index.js';

const COURSES = ['bio', 'calculus', 'calculus-bc', 'chem', 'environmental-science', 'human-geography',
  'macroeconomics', 'microeconomics', 'physics', 'precalculus', 'psychology', 'statistics'];

test('every course\'s unit test address maps to that unit in its practice', () => {
  for (const c of COURSES) {
    assert.equal(unitTestRedirect(`/${c}/unit-tests/unit-1.html`), `/${c}/practice.html?unit=unit-1`, c);
    assert.ok(existsSync(`${c}/practice.html`), `${c}/practice.html exists`);
    assert.equal(existsSync(`${c}/unit-tests`), false, `${c}/unit-tests is gone`);
  }
  assert.equal(unitTestRedirect('/calculus-bc/unit-tests/unit-10.html'), '/calculus-bc/practice.html?unit=unit-10');
});

test('nothing else is redirected', () => {
  for (const p of ['/nremt/unit-tests/unit-1.html', '/bio/unit-tests/', '/bio/unit-tests/unit-1', '/bio/practice.html',
    '/bio/exams.html', '/x/bio/unit-tests/unit-1.html', '/bio/unit-tests/a/unit-1.html', '/bio/unit-tests/Unit-1.html']) {
    assert.equal(unitTestRedirect(p), null, p);
  }
});

test('the Worker answers an old address with a 301 to the unit\'s practice', async () => {
  let asked = 0;
  const env = { ASSETS: { fetch: async () => { asked++; return new Response('', { status: 404 }); } } };
  const r = await worker.fetch(new Request('https://levlprep.com/chem/unit-tests/unit-5.html'), env);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('Location'), 'https://levlprep.com/chem/practice.html?unit=unit-5');
  assert.equal(asked, 0, 'no asset lookup before the redirect');
});
