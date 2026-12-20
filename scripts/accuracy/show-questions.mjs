#!/usr/bin/env node
/* Accuracy pass helper: print questions compactly with their index and the keyed answer marked, for reading.

   node scripts/accuracy/show-questions.mjs ochem <topic> [topic...]   (ochem/assets/practice-bank.json)
   node scripts/accuracy/show-questions.mjs file <path.json> [key]      (any bank: an array, or an object of
                                                                          arrays; key picks one array)

   Fields printed: q (or question/stem/prompt), options with the key marked ★, why/explain, and any other
   short field. Long fields are printed whole: never trim what a student reads. */
import { readFileSync } from 'node:fs';

const [mode, a, ...rest] = process.argv.slice(2);
const show = (q, i, label) => {
  const stem = q.q ?? q.question ?? q.stem ?? q.prompt ?? q.text ?? '';
  const opts = q.options ?? q.choices ?? q.opts;
  const key = q.correct ?? q.answer ?? q.ans ?? q.key;
  const lines = [`--- ${label} #${i}${q.id != null ? ` id=${q.id}` : ''}${q.difficulty ?? q.diff ? ` diff=${q.difficulty ?? q.diff}` : ''}${q.type ? ` type=${q.type}` : ''}`];
  lines.push(`Q: ${typeof stem === 'string' ? stem : JSON.stringify(stem)}`);
  if (Array.isArray(opts)) opts.forEach((o, j) => {
    const hit = Array.isArray(key) ? key.includes(j) : key === j;
    lines.push(`  ${hit ? '★' : ' '} [${j}] ${typeof o === 'string' ? o : JSON.stringify(o)}`);
  });
  if (!Array.isArray(opts) || (typeof key !== 'number' && !Array.isArray(key))) lines.push(`  key: ${JSON.stringify(key)}`);
  const skip = new Set(['q', 'question', 'stem', 'prompt', 'text', 'options', 'choices', 'opts', 'correct', 'answer',
    'ans', 'key', 'id', 'difficulty', 'diff', 'type']);
  for (const [k, v] of Object.entries(q)) if (!skip.has(k)) lines.push(`  ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
  console.log(lines.join('\n'));
};

if (mode === 'ochem') {
  const bank = JSON.parse(readFileSync('ochem/assets/practice-bank.json', 'utf8'));
  for (const t of [a, ...rest]) {
    if (!bank[t]) { console.error(`no topic ${t}`); process.exitCode = 1; continue; }
    console.log(`===== ochem ${t}: ${bank[t].length} questions (ochem/assets/practice-bank.json) =====`);
    bank[t].forEach((q, i) => show(q, i, t));
  }
} else if (mode === 'file') {
  const data = JSON.parse(readFileSync(a, 'utf8'));
  const pick = rest[0];
  const groups = Array.isArray(data) ? { all: data } : pick ? { [pick]: data[pick] } : data;
  for (const [g, arr] of Object.entries(groups)) {
    if (!Array.isArray(arr)) { console.log(`(${g}: not an array)`); continue; }
    console.log(`===== ${a} ${g}: ${arr.length} =====`);
    arr.forEach((q, i) => show(q, i, g));
  }
} else {
  console.error('usage: show-questions.mjs ochem <topic...> | file <path.json> [key]');
  process.exit(2);
}
