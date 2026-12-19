/* The 3-day Premium trial and the reminder email rules that came with it (owner 2026-12-19, docs/trial.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trialTop, trialMessage, GIFT_PASSES, passesEnding } from '../../worker/src/premium.js';
import { nextWeeklySend, holdFor, render } from '../../worker/src/email.js';

const NOW = Date.parse('2026-12-20T18:00:00Z');
const H = 3600000, DAY = 24 * H;

test('the trial email names the course used most and what it counted', () => {
  assert.deepEqual(trialTop({ nremt: 85, apbio: 12, nope: 900 }), { course: 'nremt', n: 85 });
  assert.equal(trialTop({}), null);
  const m = trialMessage({ ends_at: new Date(NOW + 22 * H).toISOString(), use: { apbio: 40 } }, NOW, 'https://levlprep.com');
  assert.equal(m.title, 'Your free Premium ends tomorrow');
  assert.match(m.body, /You answered 40 questions in AP® Biology during your trial\./);
  assert.match(m.body, /15 questions a day/);
  assert.equal(m.url, 'https://levlprep.com/premium.html?course=bio');   // never "ap" in a URL
  assert.equal(m.cta, 'Keep Premium');
  assert.doesNotMatch(m.body + m.title, /—/);
});

test('with nothing used, the trial email says what Premium is and never "0 questions"', () => {
  const m = trialMessage({ ends_at: new Date(NOW + 6 * H).toISOString(), use: {} }, NOW);
  assert.equal(m.title, 'Your free Premium ends today');
  assert.doesNotMatch(m.body, /\b0\b/);
  assert.equal(m.cta, 'See Premium');
});

test('trial passes get no "your pass ends" email of their own', () => {
  assert.ok(GIFT_PASSES.has('trial'));
  const rows = [{ id: 1, user_id: 'u', course: 'nremt', pass: 'trial', order_id: 'trial:u:nremt',
    expires_at: new Date(NOW + DAY).toISOString(), refunded_at: null, ending_reminded_at: null }];
  assert.equal(passesEnding(rows, NOW).length, 0);
});

test('email reminders go weekly after the first, on their own hour', () => {
  const at = new Date(NOW - 5 * 60000).toISOString();
  assert.equal(nextWeeklySend(at, NOW), new Date(Date.parse(at) + 7 * DAY).toISOString());
  const old = new Date(NOW - 20 * DAY).toISOString();
  const next = Date.parse(nextWeeklySend(old, NOW));
  assert.ok(next > NOW && next <= NOW + 7 * DAY);
});

test('a default reminder skips class students, and any reminder waits a day after the trial email', () => {
  const inClass = new Set(['c']), trialMailed = new Set(['t']);
  assert.equal(holdFor({ user_id: 'c', source: 'default' }, { inClass, trialMailed }), 'class');
  assert.equal(holdFor({ user_id: 'c', source: 'chosen' }, { inClass, trialMailed }), null);   // they asked
  assert.equal(holdFor({ user_id: 't', source: 'chosen' }, { inClass, trialMailed }), 'trial');
  assert.equal(holdFor({ user_id: 'x', source: 'default' }, { inClass, trialMailed }), null);
});

test('the reminder footer says why it came and that it is rare', () => {
  const row = { title: 'Ready when you are', body: 'NREMT: pick up where you left off.', url: '/', unsub_token: 'a'.repeat(36) };
  assert.match(render({ ...row, source: 'default' }, {}), /because you have a LevlPrep account/);
  assert.match(render({ ...row, source: 'chosen' }, {}), /You turned these on/);
  assert.match(render(row, {}), /at most once a week/);
});
