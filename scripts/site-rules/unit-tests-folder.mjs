// The free unit test pages (<course>/unit-tests/<unit>.html) were removed in every course (owner 2026-12-20):
// a unit test is taken in Practice (pick the unit) or as the timed unit test in Exams, and the site Worker sends
// the old addresses to <course>/practice.html?unit=<unit> (worker/site/index.js). So no course may have a
// unit-tests folder again, and no page may link one. (Replaces the 2026-11 audit rule B14 on the bare folder.)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export default function ({ ROOT, fail, htmlFiles }) {
  for (const d of readdirSync(ROOT)) {
    if (d.startsWith('.') || d === 'node_modules') continue;
    const dir = join(ROOT, d, 'unit-tests');
    if (existsSync(dir) && statSync(dir).isDirectory()) fail(`${d}/unit-tests/: the free unit test pages were removed (owner 2026-12-20); unit tests live in Practice and Exams`);
  }
  const LINK = /href="([^"#?:]*unit-tests\/[^"]*)"/g;
  for (const f of htmlFiles) {
    const html = readFileSync(f, 'utf8');
    for (const m of html.matchAll(LINK)) fail(`${relative(ROOT, f)}: links ${m[1]}, a removed unit test page; link practice.html?unit=<unit> instead`);
  }
}
