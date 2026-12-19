/* The 3-day Premium trial and the reminder email rules that came with it (owner 2026-12-19, docs/trial.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createBrowser } from './harness.mjs';
import { trialTop, trialMessage, trialPrice, GIFT_PASSES, passesEnding, LOWEST_PRICE, MULTI_PASS, FOUNDING, courseHome } from '../../worker/src/premium.js';
import { nextWeeklySend, holdFor, render, renderText, renderTrial, renderTrialText, personalFrom, REPLY_TO, firstName } from '../../worker/src/email.js';

const NOW = Date.parse('2026-12-20T18:00:00Z');
const H = 3600000, DAY = 24 * H;

test('the trial email names the course used most, its count, the price and the way back to studying', () => {
  assert.deepEqual(trialTop({ nremt: 85, apbio: 12, nope: 900 }), { course: 'nremt', n: 85 });
  assert.equal(trialTop({}), null);
  const m = trialMessage({ ends_at: new Date(NOW + 22 * H).toISOString(), use: { apbio: 40 }, first_name: 'Olivier Testa' }, NOW, 'https://levlprep.com');
  assert.equal(m.title, 'Your free Premium ends tomorrow');
  assert.deepEqual(m.stat, { course: 'AP® Biology', n: 40 });
  assert.equal(m.cta, 'Keep Premium for $17.50');                         // founding price, before Jan 31
  assert.match(m.terms, /^One time, no subscription\. Founding price until Jan 31\.$/);
  assert.equal(m.url, 'https://levlprep.com/premium.html?course=bio');   // never "ap" in a URL
  assert.equal(m.freeUrl, 'https://levlprep.com/bio/');
  assert.match(m.preheader, /^40 questions in your trial/);
  const html = renderTrial(m, 'https://x/u'), text = renderTrialText(m, 'https://x/u');
  assert.match(html, /Hi Olivier,/);
  assert.match(html, /Not ready\? Keep studying free/);
  assert.match(text, /You answered 40 questions in AP® Biology/);
  for (const t of [html, text, m.title, m.terms, m.preheader]) assert.doesNotMatch(t, /—/);
});

test('several passes say "from"; after the founding date the full price shows with no deadline', () => {
  assert.equal(trialPrice('ochem', NOW).text, 'from $20.30');
  const later = Date.parse('2027-03-01T00:00:00Z');
  assert.deepEqual(trialPrice('nremt', later), { text: 'for $29.00', terms: 'One time, no subscription.' });
});

test('a course not on sale gets the general Premium page, and nothing used means no number', () => {
  const m = trialMessage({ ends_at: new Date(NOW + 6 * H).toISOString(), use: { appsych: 9 } }, NOW, 'https://levlprep.com', new Set(['nremt']));
  assert.equal(m.cta, 'See Premium');
  assert.equal(m.url, 'https://levlprep.com/premium.html');
  const none = trialMessage({ ends_at: new Date(NOW + 6 * H).toISOString(), use: {} }, NOW);
  assert.equal(none.title, 'Your free Premium ends today');
  assert.equal(none.stat, null);
  assert.doesNotMatch(renderTrial(none, 'u'), /\b0 questions/);
  assert.doesNotMatch(renderTrial(none, 'u'), /Hi /);                   // no name, no greeting
});

test('the Worker states the same prices as assets/premium.js, and course homes are real folders', () => {
  const b = createBrowser(); b.load('assets/premium.js');
  const P = b.window.LevlPremium;
  assert.deepEqual({ ...FOUNDING }, { ...P.FOUNDING });
  for (const [k, c] of Object.entries(P.COURSES)) {
    assert.equal(LOWEST_PRICE[k], Math.min(...c.passes.map((p) => p.price)), `${k} lowest price`);
    assert.equal(MULTI_PASS.has(k), c.passes.length > 1, `${k} pass count`);
    assert.ok(existsSync(`${courseHome(k)}/index.html`), `${k} home /${courseHome(k)}/`);
  }
});

test('emails to students come from Olivier, with replies to hello@', () => {
  assert.equal(personalFrom({ REMINDER_FROM: 'LevlPrep <reminders@levlprep.com>' }), 'Olivier at LevlPrep <reminders@levlprep.com>');
  assert.equal(personalFrom({}), 'Olivier at LevlPrep <reminders@levlprep.com>');
  assert.equal(REPLY_TO, 'hello@levlprep.com');
  assert.equal(firstName('Olivier Testa'), 'Olivier');
  assert.equal(firstName('<script>'), '');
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
  assert.match(render({ ...row, title: '12 questions are due in NREMT-EMT Prep' }, {}), />Review now</);
  assert.match(render(row, {}), />Continue</);
  assert.match(render({ ...row, first_name: 'Olivier' }, {}), /Hi Olivier,/);
  assert.match(renderText(row, {}), /Continue: https:\/\/levlprep\.com\/\?ref=email/);
});
