/* Starts a new college course from the Genetics engine (docs/college-bio-courses.md).

     node scripts/fork-college-course.mjs <key> "<Name>" <prefix> <Global>
     node scripts/fork-college-course.mjs biochemistry "Biochemistry" bch Bch

   The course key is also its folder, so one word is replaced by one word. Copies the runtime, the generator, the
   checks and the preview script; never copies Genetics content, tools or generated pages. Run once: it refuses to
   write over an existing course. Registration (assets/courses.js and every list check-courses.mjs names) is by hand. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [key, name, prefix, glob] = process.argv.slice(2);
if (!/^[a-z]+$/.test(key || '') || !name || !/^[a-z]{3}$/.test(prefix || '') || !/^[A-Z][a-z]{2}$/.test(glob || '')) {
  console.error('usage: fork-college-course.mjs <key> "<Name>" <3 letter prefix> <Global>'); process.exit(1);
}
if (existsSync(join(ROOT, key))) { console.error(`${key}/ exists already`); process.exit(1); }

const swap = s => s
  .replace(/GENETICS/g, key.toUpperCase()).replace(/Genetics/g, name).replace(/genetics/g, key)
  .replace(/\bGen(?=[A-Z])/g, glob).replace(/(?<![A-Za-z])gen(?=[-_][a-z<$*{'"`])/g, prefix)
  .replace(/\bbody\.gen\b/g, `body.${prefix}`).replace(/(class="[^"]*?)(?<![\w-])gen(?![\w-])/g, `$1${prefix}`);

const files = [];
const add = rel => files.push(rel);
for (const f of readdirSync(join(ROOT, 'genetics/assets'))) if (/^gen[-.]/.test(f) && f !== 'gen-curriculum.js') add(`genetics/assets/${f}`);
for (const f of readdirSync(join(ROOT, 'genetics/assets/pages'))) add(`genetics/assets/pages/${f}`);
for (const f of readdirSync(join(ROOT, 'genetics/assets/tools'))) if (/^gen-/.test(f)) add(`genetics/assets/tools/${f}`);
add('scripts/build-genetics.mjs'); add('scripts/check-genetics-content.mjs'); add('scripts/check-genetics-map.mjs');
add('scripts/preview-genetics.sh'); add('scripts/site-rules/genetics-course.mjs');
for (const f of ['build', 'map', 'mathlib']) add(`scripts/lib/genetics-${f}.mjs`);
add('scripts/lib/genetics-tool-checks/_shared.mjs');
add('genetics/data/descriptions.json');

const put = (rel, body, mode) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, body); if (mode) chmodSync(p, mode); };
// What is left is the bare word gen (class names, the exam save prefix, gen.css). In gen-pedigree.js it is a variable.
const bare = (rel, s) => /pedigree/.test(rel) ? s : s.replace(/(?<![\w])gen(?![\w])/g, prefix);
for (const rel of files) put(bare('', swap(rel)), bare(rel, swap(readFileSync(join(ROOT, rel), 'utf8'))), statSync(join(ROOT, rel)).mode);

const pages = JSON.parse(swap(readFileSync(join(ROOT, 'genetics/data/pages.json'), 'utf8')));
pages.tools = [];
put(`${key}/data/pages.json`, JSON.stringify(pages, null, 1) + '\n');
put(`${key}/data/published.json`, JSON.stringify({ about: `The chapters students can open. scripts/build-${key}.mjs builds only these.`, chapters: [] }, null, 1) + '\n');
console.log(`${files.length + 2} files written for ${name}.`);
