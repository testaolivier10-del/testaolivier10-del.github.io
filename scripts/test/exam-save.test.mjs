/* Coming back to an unfinished exam (assets/course/exam-save.js, docs/exam-resume.md): every exam page that uses the
   shared helper hooks in all of it, and the helper keeps, restores and drops the right exam. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const AP = { bio: 'bio', chem: 'chem', physics: 'phys', calculus: 'calc', statistics: 'stat', 'environmental-science': 'env', psychology: 'psy', precalculus: 'pcalc', macroeconomics: 'mac', microeconomics: 'mic', 'human-geography': 'hug' };
const PAGES = [...Object.entries(AP).map(([d, px]) => [`${d}/assets/pages/exams.js`, px]), ['anatomy-physiology/assets/apps/exams.js', 'anp']];

test('every exam page saves, offers the exam again, holds Start and locks past answers', () => {
  for (const [f, px] of PAGES) {
    const s = readFileSync(f, 'utf8');
    assert.ok(s.includes("s.src = '/assets/course/exam-save.js';"), `${f} loads the helper`);
    assert.ok(s.includes(`px: '${px}'`), `${f} passes its class prefix`);
    assert.ok(s.includes("if(fe.unlimited || (SV && SV.saved())) return '';"), `${f}: no Premium gate over an open exam`);
    assert.ok(s.includes('if(SV) SV.card();'), `${f} shows the card`);
    assert.match(s, /!\(SV && SV\.saved\(\)\) && fe\.available|btn\.disabled = !!\(SV && SV\.saved\(\)\)/, `${f} holds Start`);
    assert.ok(s.includes('if(SV && run.res[q.id]) SV.lock(q, box, run.res[q.id].pick);'), `${f} locks answered questions`);
    if (px !== 'anp') {
      assert.ok(s.includes('LA ? null : saver()'), `${f}: a teacher's assignment never loads it`);
      assert.ok(s.includes('off: function(){ return !!CLS; }'), `${f}: and is never saved`);
    }
  }
});

function setup({ saved, off = false, unlimited = false } = {}) {
  const store = new Map(saved ? [['aphug_exam_run_v1', JSON.stringify(saved)]] : []), on = {}, log = [], el = () => ({ innerHTML: '', textContent: '' });
  let run = null;
  const app = { addEventListener(t, f) { on[t] = f; }, getAttribute: () => 'run', querySelector: s => /act=|form/.test(s) ? null : el(), querySelectorAll: () => [], contains: () => false };
  const ctx = { window: { addEventListener(t, f) { on[t] = f; } }, document: { addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) }, setInterval: () => 0, setTimeout: f => { f(); return 0; }, clearTimeout() {}, JSON, Date, Math, Promise, Object, Array, Event: class {}, URLSearchParams, location: { search: '' } };
  vm.createContext(ctx);
  vm.runInContext(readFileSync('assets/course/exam-save.js', 'utf8'), ctx);
  const SV = ctx.window.LevlExamSave({ ck: 'aphug', px: 'hug', app, base: '', off: () => off, run: () => run, bank: () => [], kit: () => null, core: { event: (n, d) => log.push([n, d]), freeExam: () => ({ unlimited, available: false }) }, start() {}, go() {}, setup() {} });
  return { SV, store, set: r => { run = r; }, tick: () => on.pagehide(), read: () => JSON.parse(store.get('aphug_exam_run_v1') || 'null') };
}
const exam = more => ({ label: 'Practice exam 1', meta: { kind: 'full' }, k: 1, section: 1, pi: 0, i: 3, limit: 60000, left: 41000, used: 19000, rows: [], frqs: [{ id: 'f1' }], mcqParts: [{ qs: [{ id: 'a', own: true }, { id: 'b' }] }, { qs: [{ id: 'c' }] }], res: { a: { correct: true, score: 1, pick: 2 } }, done: false, ...more });

test('the running exam is kept as ids, answers and the clock, and dropped once it is finished', () => {
  const b = setup(), r = exam();
  b.set(r); b.tick();
  const s = b.read();
  assert.deepEqual([s.qs, s.fs, s.own], [['a', 'b', 'c'], ['f1'], ['a']]);
  assert.deepEqual([s.i, s.left, s.limit, s.res.a.pick], [3, 41000, 60000, 2]);
  assert.equal(b.SV.kept(), true);
  r.done = true;
  assert.equal(b.SV.saved(), null, 'a finished exam is never offered again');
  assert.equal(b.read(), null);
});

test('an unanswered exam is kept only where starting it cost the free exam', () => {
  const free = setup(); free.set(exam({ res: {} })); free.tick(); assert.ok(free.read());
  const prem = setup({ unlimited: true }); prem.set(exam({ res: {} })); prem.tick(); assert.equal(prem.read(), null);
});

test("a teacher's assignment is never kept, and a broken save is ignored", () => {
  const c = setup({ off: true }); c.set(exam()); c.tick(); assert.equal(c.read(), null);
  assert.equal(setup({ saved: { v: 1 } }).SV.saved(), null);
});
