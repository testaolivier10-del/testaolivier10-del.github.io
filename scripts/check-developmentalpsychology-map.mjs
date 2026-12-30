/* The Developmental Psychology concept-ordering check.

   Two halves, one rule: nothing is used before it is taught.

   1. THE MAP. docs/developmentalpsychology-dependency-map.json lists the topics in course
      order and every concept with the topic that teaches it and the concepts
      it depends on. A concept that depends on something taught later fails
      unless its topic declares a preview box backed by a circularDependencies
      entry. So do unknown ids, dependency cycles, one word for two concepts
      and topic numbers out of order. Chapters nobody has written yet have no
      concepts: a warning, and a failure once the chapter is published.

   2. THE PAGES AND QUESTIONS. Every page under developmentalpsychology/ that declares a
      topic (<body data-topic>) is read for the terms of every concept taught
      after its topic; a hit outside a .dvp-preview box or .dvp-nav-ref fails.
      Question banks in developmentalpsychology/data/questions/<topic>.json are read the same
      way (q, options, stimulus, why).

     node scripts/check-developmentalpsychology-map.mjs            report
     node scripts/check-developmentalpsychology-map.mjs --check    exit non-zero on a failure (CI)
     node scripts/check-developmentalpsychology-map.mjs --order    print the course order
*/
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMap, validateMap, scanPages, scanQuestions, courseOrder } from './lib/developmentalpsychology-map.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const map = loadMap(join(ROOT, 'docs', 'developmentalpsychology-dependency-map.json'));
const args = new Set(process.argv.slice(2));

if (args.has('--order')) {
  let ch = null, n = 0;
  for (const t of courseOrder(map)) {
    const k = map.concepts.filter(c => c.taughtIn === t.id).length;
    if (t.kind === 'concept' && t.chapter !== ch) {
      ch = t.chapter;
      const c = map.chapters.find(x => x.id === ch);
      console.log(`\nChapter ${c.n}: ${c.title}`);
    }
    const label = t.kind === 'concept' ? t.ced : t.kind;
    console.log(`  ${String(++n).padStart(3)}. ${label.padEnd(5)} ${t.title}  (${t.id}, ${k} concepts)`);
  }
  process.exit(0);
}

const pub = join(ROOT, 'developmentalpsychology', 'data', 'published.json');
const published = existsSync(pub) ? JSON.parse(readFileSync(pub, 'utf8')).chapters || [] : [];
const { errors, warnings } = validateMap(map, { published });
const pages = scanPages(map, ROOT);
const questions = scanQuestions(map, ROOT);
const problems = [
  ...pages.flatMap(p => p.problems.map(m => `${p.file}: ${m}`)),
  ...questions.flatMap(q => q.problems.map(m => `${q.file}${q.id ? ` [${q.id}]` : ''}: ${m}`)),
];
const previews = map.topics.reduce((n, t) => n + (t.previews || []).length, 0);

console.log(`Developmental Psychology map: ${map.chapters.length} chapters, ${map.topics.length} topics, ${map.concepts.length} concepts, ${previews} preview boxes.`);
console.log(`Pages checked: ${pages.length}. Questions checked: ${questions.length}.`);
for (const w of warnings) console.log(`  warning: ${w}`);
for (const e of [...errors, ...problems]) console.log(`  FAIL: ${e}`);
if (!errors.length && !problems.length) console.log('Nothing is used before it is taught.');
if (args.has('--check') && (errors.length || problems.length)) process.exit(1);
