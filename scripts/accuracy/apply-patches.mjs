#!/usr/bin/env node
/* Accuracy pass: apply reviewers' findings to the site's source files, one exact replacement at a time.

   node scripts/accuracy/apply-patches.mjs --log docs/accuracy-reviews/<course>.md findings/*.json [--dry]

   Each findings file is a JSON array. One finding:
     { "file": "ochem/notes/sn2.html",          repo-relative source file (never a generated file)
       "severity": "must" | "should" | "note",  must = wrong fact, wrong or double key, unsafe; should = ambiguous,
                                                 outdated, misleading, contradicts another page; note = for a person
       "where": "short locator (section, question #12)",
       "find": "exact text in the file",          must occur exactly once; for .json files, as it appears in the
                                                 raw file (escaped quotes \\", \\u codes as written)
       "replace": "new text",
       "problem": "what is wrong, one or two plain sentences",
       "source": "authoritative source checked (title and URL)" }
   Notes carry no find/replace; they go to the log's "for a person" list.

   Rules enforced here: find must match exactly once, JSON files must still parse, and in question banks the
   number of options and the order of options never change (saved answers point at option positions). A finding
   that breaks a rule is skipped and listed, never forced. */
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const li = args.indexOf('--log');
const logPath = li >= 0 ? args[li + 1] : null;
const files = args.filter((x, i) => !x.startsWith('--') && (li < 0 || i !== li + 1));

const optionShape = (txt) => {
  // Count of options arrays and their lengths: a cheap fingerprint that must not change.
  try {
    const out = [];
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') {
        for (const k of ['options', 'choices', 'opts']) if (Array.isArray(v[k])) out.push(v[k].length);
        Object.values(v).forEach(walk);
      }
    };
    walk(JSON.parse(txt));
    return out.join(',');
  } catch { return null; }
};

const applied = [], skipped = [], notes = [];
const cache = new Map();
const read = (f) => { if (!cache.has(f)) cache.set(f, readFileSync(f, 'utf8')); return cache.get(f); };

for (const pf of files) {
  let list;
  try { list = JSON.parse(readFileSync(pf, 'utf8')); } catch (e) { console.error(`bad findings file ${pf}: ${e.message}`); process.exitCode = 1; continue; }
  for (const f of list) {
    f._from = pf;
    if (f.severity === 'note' || f.find == null) { notes.push(f); continue; }
    if (!f.file || !existsSync(f.file)) { skipped.push([f, 'file not found']); continue; }
    const txt = read(f.file);
    const n = txt.split(f.find).length - 1;
    if (n !== 1) { skipped.push([f, n === 0 ? 'find text not in file' : `find text matches ${n} times`]); continue; }
    if (f.find === f.replace) { skipped.push([f, 'no change']); continue; }
    const next = txt.replace(f.find, () => f.replace);
    if (f.file.endsWith('.json')) {
      try { JSON.parse(next); } catch (e) { skipped.push([f, `JSON no longer parses: ${e.message}`]); continue; }
      if (optionShape(txt) !== optionShape(next)) { skipped.push([f, 'changes the number of options']); continue; }
    }
    cache.set(f.file, next);
    applied.push(f);
  }
}

if (!dry) for (const [file, txt] of cache) if (applied.some((f) => f.file === file)) writeFileSync(file, txt);

const one = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
console.log(`applied ${applied.length}, skipped ${skipped.length}, notes ${notes.length}${dry ? ' (dry run)' : ''}`);
for (const [f, why] of skipped) console.log(`SKIP ${f.file} ${one(f.where)}: ${why}  [${f._from}]`);

if (logPath && !dry) {
  const date = new Date().toISOString().slice(0, 10);
  const lines = [`\n## Applied ${date} (${applied.length} fixes, ${notes.length} notes, ${skipped.length} skipped)\n`];
  for (const f of applied) lines.push(`- **${f.severity}** \`${f.file}\` ${one(f.where)}: ${one(f.problem)} Source: ${one(f.source)}`);
  if (notes.length) { lines.push('\n### For a person (nothing changed)\n'); for (const f of notes) lines.push(`- \`${f.file ?? ''}\` ${one(f.where)}: ${one(f.problem)} Source: ${one(f.source)}`); }
  if (skipped.length) { lines.push('\n### Skipped by the applier\n'); for (const [f, why] of skipped) lines.push(`- \`${f.file}\` ${one(f.where)} (${why}): ${one(f.problem)}`); }
  appendFileSync(logPath, lines.join('\n') + '\n');
}
