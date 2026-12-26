/* The LevlPrep app in ChatGPT and Claude (worker/src/chatgpt-app.js, docs/chatgpt-app-gaps.md): search, difficulty,
   picking a set, and the data build (every course has questions, NREMT chapters join their exam areas). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { appSearch, appGuessCourse, appDifficulty, appPick, appNorm, appSummarize, chatgptAppRoute } from '../../worker/src/chatgpt-app.js';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'levlapp-'));
execFileSync('node', ['scripts/build-chatgpt-app.mjs', '--out=' + OUT], { stdio: 'pipe' });
const index = JSON.parse(fs.readFileSync(path.join(OUT, 'topics.json'), 'utf8'));
const top = (q) => { const c = appGuessCourse(null, q); const r = appSearch(index, q, c, 3); return r[0] ? r[0].c + ':' + r[0].t : null; };

test('every topic of every course has practice questions', () => {
  const empty = index.topics.filter((t) => !t.q && !t.x).map((t) => t.c + ':' + t.t);
  assert.deepEqual(empty, []);
});

test('NREMT chapters draw questions from their exam areas', () => {
  const ch = index.topics.find((t) => t.c === 'nremt' && t.t === 'cardiac-emergencies');
  assert.ok(ch.q >= 50, 'cardiac emergencies has questions');
  const bank = JSON.parse(fs.readFileSync(path.join(OUT, 'q', 'nremt.json'), 'utf8'));
  assert.ok(ch.b.every((a) => bank.q[a]), 'its areas exist');
});

test('select all and number questions are in the app', () => {
  const calc = JSON.parse(fs.readFileSync(path.join(OUT, 'q', 'apcalc.json'), 'utf8'));
  const all = Object.values(calc.q).flat();
  const n = all.find((q) => q.k === 'n');
  assert.ok(n && typeof n.a.v === 'number' && n.a.tol > 0);
  const anp = Object.values(JSON.parse(fs.readFileSync(path.join(OUT, 'q', 'anp.json'), 'utf8')).q).flat();
  const m = anp.find((q) => q.k === 'm');
  assert.ok(m && Array.isArray(m.c) && m.c.length >= 1);
});

test('ordering, predict, expression and picture questions are built', () => {
  const kinds = new Set();
  for (const f of fs.readdirSync(path.join(OUT, 'q'))) for (const list of Object.values(JSON.parse(fs.readFileSync(path.join(OUT, 'q', f), 'utf8')).q)) for (const q of list) { kinds.add(q.k || 's'); if (q.f) kinds.add('pic'); }
  for (const k of ['s', 'm', 'n', 'o', 'p', 'e', 'pic']) assert.ok(kinds.has(k), 'has ' + k);
  assert.ok(fs.existsSync(path.join(OUT, 'calc-expr.js')) && fs.existsSync(path.join(OUT, 'pcalc-expr.js')));
  assert.ok(index.topics.some((t) => t.c === 'nremt' && t.t === 'about-the-exam' && t.x));
  assert.equal(top('how long is the nremt exam'), 'nremt:about-the-exam');
});

test('search understands what students type', () => {
  assert.equal(top('Krebs cycle'), 'apbio:cellular-respiration');
  assert.match(top('CPR'), /^nremt:resuscitation$/);
  assert.match(top('childbirth emt'), /^nremt:obstetric/);
  assert.match(top('le chatelier'), /^apchem:/);
  assert.equal(top('classical conditioning').split(':')[0], 'appsych');
  assert.match(top('chain rule'), /^apcalc/);
  assert.equal(appNorm('Le Châtelier’s'), 'le chateliers');
});

test('difficulty words are read from the request', () => {
  assert.equal(appDifficulty('hard SN2 questions'), 3);
  assert.equal(appDifficulty('easy questions on mitosis'), 1);
  assert.equal(appDifficulty('mitosis'), 0);
  assert.equal(appDifficulty('anything', 'medium'), 2);
});

test('a set brings unseen questions, one per shared table, easier first', () => {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ id: 'q' + i, d: (i % 3) + 1, sk: i <= 3 ? 'table' : null, ow: ['x'] }));
  const { picked, reset } = appPick(pool, 4, ['q4', 'q5'], 0);
  assert.equal(reset, false);
  assert.equal(picked.length, 4);
  assert.ok(picked.every((q) => q.id !== 'q4' && q.id !== 'q5'));
  assert.ok(picked.filter((q) => q.sk === 'table').length <= 1);
  for (let i = 1; i < picked.length; i++) assert.ok(picked[i - 1].d <= picked[i].d);
  const hard = appPick(pool, 2, [], 3).picked;
  assert.ok(hard.every((q) => q.d === 3));
});

test('progress across chats is summarized per topic', () => {
  const rows = [
    { course: 'ochem', topic: 'sn1', qid: 'a', right_n: 2, wrong_n: 0, last_ok: true, last_at: '2026-12-14T10:00:00Z' },
    { course: 'ochem', topic: 'sn1', qid: 'b', right_n: 0, wrong_n: 1, last_ok: false, last_at: '2026-12-14T11:00:00Z' },
    { course: 'apbio', topic: 'mitosis', qid: 'c', right_n: 1, wrong_n: 1, last_ok: true, last_at: '2026-12-13T09:00:00Z' },
  ];
  const s = appSummarize(rows);
  const sn1 = s.find((t) => t.topic === 'sn1');
  assert.equal(sn1.answered, 3); assert.equal(sn1.pct, 67); assert.equal(sn1.missed, 1);
  assert.equal(sn1.last, '2026-12-14T11:00:00Z');
});

/* The server as ChatGPT calls it, on the built data. */
const envOf = (flags) => ({ ...flags, VAULT: { fetch: async (req) => { const f = path.join(OUT, new URL(req.url).pathname.replace('/_app/', '')); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 }); } } });
const rpc = async (env, method, params) => { const r = await chatgptAppRoute(new Request('https://api.levlprep.com/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }), env, null); return (await r.json()).result; };
const V2 = envOf({ CHATGPT_APP_V2: 'on', CHATGPT_APP_PICS: 'off' });
const PICS = envOf({ CHATGPT_APP_V2: 'on', CHATGPT_APP_PICS: 'on' });
const practice = (env, args) => rpc(env, 'tools/call', { name: 'practice_questions', arguments: args });

test('the Worker and the data offer the same courses, Genetics included', async () => {
  const { tools } = await rpc(V2, 'tools/list');
  const keys = tools.find((t) => t.name === 'practice_questions').inputSchema.properties.course.enum;
  assert.deepEqual([...keys].sort(), index.courses.map((c) => c.key).sort());
  const r = await practice(V2, { course: 'genetics', query: 'lac operon', count: 3 });
  assert.equal(r.structuredContent.course, 'genetics');
  assert.equal(r._meta.questions.length, 3);
  assert.equal(appGuessCourse(null, 'ap bio genetics'), 'apbio');
});

test('difficulty and repeating named questions work', async () => {
  const hard = await practice(V2, { course: 'apbio', topic: 'cellular-respiration', difficulty: 'hard', count: 3 });
  assert.ok(hard._meta.questions.every((q) => q.d === 3));
  assert.ok(hard.structuredContent.v2);
  const ids = hard._meta.questions.map((q) => q.id);
  const again = await practice(V2, { course: 'apbio', topic: 'cellular-respiration', question_ids: ids, count: 3 });
  assert.deepEqual(again._meta.questions.map((q) => q.id), ids);
});

test('picture questions wait for their own switch', async () => {
  const t = index.topics.filter((x) => x.c === 'anp' && x.qp).sort((a, b) => b.qp / (b.q + 1) - a.qp / (a.q + 1))[0];
  const id = JSON.parse(fs.readFileSync(path.join(OUT, 'q', 'anp.json'), 'utf8')).q[t.t + '#pic'][0].id;
  const args = { course: 'anp', topic: t.t, question_ids: [id], count: 1 };
  assert.ok(!(await practice(V2, args))._meta.questions.some((q) => q.f));
  const on = (await practice(PICS, args))._meta.questions[0];
  assert.match(on.f.src, /^https:\/\/levlprep\.com\//);
  assert.ok(fs.existsSync(on.f.src.replace('https://levlprep.com/', '')));
});

test('both card addresses are served, with permission for LevlPrep images', async () => {
  const { tools } = await rpc(V2, 'tools/list');
  const now = tools.find((t) => t.name === 'practice_questions')._meta['openai/outputTemplate'];
  for (const uri of [now, 'ui://widget/levlprep-practice-v1.html']) {
    const { contents } = await rpc(V2, 'resources/read', { uri });
    assert.equal(contents[0].uri, uri);
    assert.deepEqual(contents[0]._meta.ui.csp.resourceDomains, ['https://levlprep.com']);
  }
});

test('questions with italics and subscripts are kept, and only with safe tags', () => {
  const all = fs.readdirSync(path.join(OUT, 'q')).flatMap((f) => Object.values(JSON.parse(fs.readFileSync(path.join(OUT, 'q', f), 'utf8')).q).flat());
  assert.ok(all.some((q) => q.id.startsWith('gen-') && /<sub>/.test(q.q)));
  const bad = all.filter((q) => {
    const text = [q.q, q.w, ...(q.o || []), ...(q.ow || [])].filter(Boolean).join(' ');
    if (!q.m) return /<\/?(i|b|em|strong|sub|sup)>/.test(text);   // shown as plain text, so a tag would be visible
    return /<(?!\/?[a-z])|<(script|img|a|iframe|svg|style)\b|\son[a-z]+=/i.test(text);
  }).map((q) => q.id);
  assert.deepEqual(bad, []);
});
