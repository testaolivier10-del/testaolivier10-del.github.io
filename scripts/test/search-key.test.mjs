/* "/" goes to the search page. It used to open search.html in an iframe, which
   worked locally and failed on levlprep.com: Cloudflare sends
   frame-ancestors 'none', so the browser refused the frame (2026-12-25). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../../assets/site-chrome.js', import.meta.url), 'utf8');
const from = src.indexOf('  function urlCourse(');
const code = src.slice(from, src.indexOf('  /* Not window.LevlSearch:', from));

function press(course, { key = '/', tag = 'BODY', pathname = '/bio/', box = null, ...mods } = {}) {
  let handler;
  const location = { pathname, href: pathname };
  const document = { addEventListener: (t, f) => { handler = f; }, querySelector: () => box };
  const list = [{ key: 'apbio', dir: 'bio' }, { key: 'nremt', dir: 'nremt' }];
  new Function('window', 'document', 'location', 'COURSE_LIST', code + '\nwireSearchKey(' + JSON.stringify(course) + ');')({}, document, location, list);
  handler({ key, target: { tagName: tag }, preventDefault() {}, ...mods });
  return location.href;
}

test('"/" goes to the search page, in the course', () => {
  assert.equal(press('apbio'), '/search.html?course=bio');
  assert.equal(press('nremt'), '/search.html?course=nremt');
  assert.equal(press(''), '/search.html');
});

test('"/" is left alone in a text field and with a modifier', () => {
  assert.equal(press('apbio', { tag: 'INPUT' }), '/bio/');
  assert.equal(press('apbio', { tag: 'TEXTAREA' }), '/bio/');
  assert.equal(press('apbio', { ctrlKey: true }), '/bio/');
});

test('"/" on the search page focuses the box', () => {
  let focused = false;
  assert.equal(press('', { pathname: '/search.html', box: { focus() { focused = true; } } }), '/search.html');
  assert.ok(focused);
});

test('the header script never frames one of the site\'s own pages', () => {
  assert.doesNotMatch(src, /<iframe/);
});
