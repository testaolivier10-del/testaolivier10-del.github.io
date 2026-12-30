/* Generates sitemap.xml from the pages actually on disk.

   It used to be hand-maintained, which meant two failure modes that both fail
   quietly. Every <lastmod> said the same date — the day someone last did a
   find-and-replace across the file — so the dates were decoration rather than
   information. And a page added without a matching hand-edit here simply
   never got submitted; nothing would have said so.

   Each page's own canonical tag is the URL — the same string the page already
   advertises to a crawler — and git is the authority on when the file last
   changed, so neither fact is retyped here.

     node scripts/build-sitemap.mjs            rewrite
     node scripts/build-sitemap.mjs --check    fail if stale (CI)
*/
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, posix } from 'node:path';
import { isNoindex, isSearchHidden } from './lib/app-pages.mjs';
import { COURSES } from './lib/courses.mjs';
import { createHash } from 'node:crypto';
import { premiumCourse } from './vault/rules.mjs';

const OUT = 'sitemap.xml';
// New course folders held out until their pages have depth (scripts/sitemap-hold.json).
const HOLD = new Set(JSON.parse(readFileSync('scripts/sitemap-hold.json', 'utf8')).hold);
const check = process.argv.includes('--check');

// Same exclusions as the Open Graph tags, for the same reasons: 404.html and
// offline.html each stand in for an unbounded set of URLs, googleb*.html is an
// ownership token. The thirteen redirect stubs drop out on the meta-refresh
// test below — their canonical points at the real page, which is listed on
// its own.
//
// ochem/notes/** used to be skipped here as bare fragments. They are full
// pages now (scripts/build-notes-pages.mjs) and robots.txt no longer
// disallows them, so they are listed like anything else — they are the only
// form in which the ochem prose is readable without JavaScript. The same goes
// for nremt/notes/**, one page per study-notes chapter
// (scripts/build-nremt-notes-pages.mjs), listed at the notes priority.
// 'scripts' holds build tooling and files meant to be pasted into a
// dashboard (SQL, auth email templates) — none of it is a published page, so
// none of it needs an OG tag or a sitemap entry. check-site.mjs has always
// skipped it; these two now agree.
// docs/ holds notes and design boards (docs/redesign-r3/r10/boards/*.dc.html), never a page of the site.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'scripts', 'docs']);
const SKIP_FILES = /^(404\.html|offline\.html|googleb[0-9a-f]+\.html)$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue; // .git, .claude (agent worktrees)
    const full = join(dir, name);
    // anatomy-physiology/data holds the A&P sources (notes are HTML
    // fragments); build-anp.mjs turns them into the pages listed here.
    if (statSync(full).isDirectory()) { if (!full.endsWith(join('anatomy-physiology', 'data')) && !full.endsWith(join('calculus-bc', 'data')) && !full.endsWith(join('bio', 'data')) && !full.endsWith(join('chem', 'data')) && !full.endsWith(join('physics', 'data')) && !full.endsWith(join('calculus', 'data')) && !full.endsWith(join('statistics', 'data')) && !full.endsWith(join('environmental-science', 'data')) && !full.endsWith(join('psychology', 'data')) && !full.endsWith(join('precalculus', 'data')) && !full.endsWith(join('macroeconomics', 'data')) && !full.endsWith(join('microeconomics', 'data')) && !full.endsWith(join('human-geography', 'data')) && !full.endsWith(join('genetics', 'data')) && !full.endsWith(join('nutrition', 'data')) && !full.endsWith(join('developmentalpsychology', 'data')) && !full.endsWith(join('sociology', 'data')) && !full.endsWith(join('intropsychology', 'data')) && !full.endsWith(join('collegecalculus', 'data')) && !full.endsWith(join('generalbiology', 'data')) && !full.endsWith(join('immunology', 'data')) && !full.endsWith(join('biostatistics', 'data')) && !full.endsWith(join('humanphysiology', 'data')) && !full.endsWith(join('ecology', 'data')) && !full.endsWith(join('evolution', 'data')) && !full.endsWith(join('collegephysics', 'data')) && !full.endsWith(join('generalchemistry', 'data')) && !full.endsWith(join('cellbiology', 'data')) && !full.endsWith(join('microbiology', 'data')) && !full.endsWith(join('biochemistry', 'data'))) walk(full, out); }
    else if (name.endsWith('.html') && !SKIP_FILES.test(name)) out.push(full);
  }
  return out;
}

/* Priorities say which pages matter most to a searcher (site audit 2026-10:
   529 of 671 entries shared 0.8, which says nothing). Search engines weigh the
   field lightly, but it should at least rank the site's own pages honestly:
   the hub and course homes; the pages people search for by name (practice
   tests, exams, the textbook, the exam guide, Premium); the notes, which are
   the pages written to be read from a search; lessons and mechanisms; tools,
   which are mostly a canvas and a few buttons; then legal and credits. */
// Every course folder in the registry (assets/courses.js).
const DIRS = COURSES.map((c) => c.dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const COURSE_HOME = new RegExp(`^\\/(${DIRS})\\/$`);
const COURSE_NAMED = new RegExp(`^\\/(premium|(${DIRS})\\/(practice|exams|learn|study-notes|exam-day|glossary|flashcards|how-to-study|skillsheets|tools))\\.html$`);

function priorityFor(path) {
  if (path === '/') return '1.0';
  if (COURSE_HOME.test(path)) return '0.9';
  if (COURSE_NAMED.test(path)) return '0.8';
  if (/^\/(ochem\/notes|nremt\/notes|anatomy-physiology\/(notes|chapters)|bio\/(notes|units)|chem\/(notes|units)|physics\/(notes|units)|calculus\/(notes|units)|calculus-bc\/(notes|units)|statistics\/(notes|units)|environmental-science\/(notes|units)|genetics|nutrition|developmentalpsychology|sociology|intropsychology|collegecalculus|generalbiology|immunology|biostatistics|humanphysiology|ecology|evolution|collegephysics|generalchemistry|cellbiology|microbiology|biochemistry\/(notes|chapters))\//.test(path)) return '0.7';
  if (/^\/nremt\/[^/]+\.html$/.test(path)) return '0.7';
  if (/^\/(ochem\/(lessons|mechanisms)|anatomy-physiology\/(lessons|concepts)|bio\/(lessons|unit-sheets|frq)|chem\/(lessons|unit-sheets|frq)|physics\/(lessons|unit-sheets|frq)|calculus\/(lessons|unit-sheets|frq)|calculus-bc\/(lessons|unit-sheets|frq)|statistics\/(lessons|unit-sheets|frq)|environmental-science\/(lessons|unit-sheets|frq)|genetics|nutrition|developmentalpsychology|sociology|intropsychology|collegecalculus|generalbiology|immunology|biostatistics|humanphysiology|ecology|evolution|collegephysics|generalchemistry|cellbiology|microbiology|biochemistry\/(lessons|chapter-sheets|frq))\//.test(path)) return '0.6';
  if (/^\/(ochem|anatomy-physiology|bio|chem|physics|calculus|calculus-bc|statistics|environmental-science|genetics|nutrition|developmentalpsychology|sociology|intropsychology|collegecalculus|generalbiology|immunology|biostatistics|humanphysiology|ecology|evolution|collegephysics|generalchemistry|cellbiology|microbiology|biochemistry)\/tools\//.test(path)) return '0.5';
  if (/^\/(privacy|terms|changelog|sources)\.html$|credits\.html$/.test(path)) return '0.3';
  return '0.5';
}

/* When the page's own content last changed (site health 2026-11-10).

   This used to be the date of the last commit that touched the file. A
   sitewide change (a new header, a renamed stylesheet) touches every page, so
   all 2,696 entries said "changed" on the same day, twice in one week. Search
   Console showed the result: 98% of Google's few crawls went to rechecking
   pages it already had and 2% to new ones. A lastmod that is not about the
   content is worse than none.

   Now each page's readable text (no head, scripts, styles, header, nav or
   footer) is hashed, and scripts/sitemap-dates.json remembers the hash and
   the day it last changed. Same text, same date. A page seen for the first
   time takes the date it already had in sitemap.xml, else its last commit.
   The file is only written by a plain run, never by --check. */
const DATES = 'scripts/sitemap-dates.json';
const today = new Date().toISOString().slice(0, 10);
let dates = {};
try { dates = JSON.parse(readFileSync(DATES, 'utf8')); } catch { /* first run */ }
const previous = {};
try {
  for (const m of readFileSync(OUT, 'utf8').matchAll(/<loc>([^<]*)<\/loc>\s*<lastmod>([^<]*)<\/lastmod>/g)) previous[m[1]] = m[2];
} catch { /* no sitemap yet */ }

export function contentHash(html) {
  const body = html.replace(/^[\s\S]*?<body[^>]*>/i, '')
    .replace(/<(script|style|header|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return createHash('sha1').update(body).digest('hex').slice(0, 12);
}
function gitDate(file) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%as', '--', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || today;
  } catch {
    return today;
  }
}
const seen = {};
function lastModified(file, html, loc) {
  const hash = contentHash(html);
  const was = dates[file];
  const date = was && was[0] === hash ? was[1] : was ? today : previous[loc] || gitDate(file);
  seen[file] = [hash, date];
  return date;
}

const entries = [];
const problems = [];

for (const raw of walk('.')) {
  const file = posix.normalize(raw.replace(/\\/g, '/').replace(/^\.\//, ''));
  const html = readFileSync(file, 'utf8');

  if (/<meta\s+http-equiv=["']refresh["']/i.test(html)) continue;
  // A noindex page (dashboards, account, search, review: scripts/lib/app-pages.mjs)
  // asks not to be indexed, so submitting it would contradict itself.
  if (isNoindex(html)) continue;
  // Course app screens kept out of Google (owner 2026-12-12); the deploy marks them noindex.
  if (isSearchHidden(file, COURSES.map((c) => c.dir))) continue;

  const m = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!m) {
    problems.push(`${file}: no canonical, so there is no URL to submit`);
    continue;
  }
  // A page whose canonical is in another course folder renders the same source as
  // that page (AP® Calculus BC's pages for AB topics name the AB page): that page is
  // the one listed, so this copy is not submitted again.
  const top = file.includes('/') ? file.split('/')[0] : '';
  if (top && new URL(m[1]).pathname.split('/')[1] !== top) continue;
  // A Premium lesson is served to the public as a stub with a title and one
  // sentence (scripts/build-deploy.mjs), which also carries noindex. Listing
  // it would ask Google to spend its crawling on a page with nothing to rank
  // (751 of 2,700 entries on 2026-11-10). The free notes page for the same
  // topic is the one written to be found.
  if (premiumCourse(file, html)) continue;
  // A new course stays out until it has depth (owner decision 2026-11-14).
  if (top && HOLD.has(top)) continue;
  entries.push({ loc: m[1], path: new URL(m[1]).pathname, lastmod: lastModified(file, html, m[1]) });
}

if (problems.length) {
  console.error('Sitemap could not be built:');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

// Ordered by priority, then by URL: stable across runs, so a rebuild that
// changes nothing produces no diff.
entries.sort((a, b) => {
  const d = Number(priorityFor(b.path)) - Number(priorityFor(a.path));
  return d !== 0 ? d : a.loc.localeCompare(b.loc);
});

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  entries
    .map(
      (e) =>
        '  <url>\n' +
        `    <loc>${e.loc}</loc>\n` +
        `    <lastmod>${e.lastmod}</lastmod>\n` +
        `    <priority>${priorityFor(e.path)}</priority>\n` +
        '  </url>\n'
    )
    .join('') +
  '</urlset>\n';

if (check) {
  let current = '';
  try { current = readFileSync(OUT, 'utf8'); } catch { /* missing counts as stale */ }
  // Only the URL set is compared, not the dates: <lastmod> is derived from
  // commit history, so a checkout whose history differs from the committing
  // one would fail a byte comparison over something no one got wrong. A page
  // added or removed without regenerating is the failure worth catching.
  const locs = (s) => (s.match(/<loc>[^<]*<\/loc>/g) || []).sort().join('\n');
  if (locs(current) !== locs(xml)) {
    console.error(`${OUT} is out of date. Run: node scripts/build-sitemap.mjs`);
    const before = new Set((current.match(/<loc>([^<]*)<\/loc>/g) || []));
    const after = new Set((xml.match(/<loc>([^<]*)<\/loc>/g) || []));
    for (const l of after) if (!before.has(l)) console.error(`  missing: ${l.replace(/<\/?loc>/g, '')}`);
    for (const l of before) if (!after.has(l)) console.error(`  stale:   ${l.replace(/<\/?loc>/g, '')}`);
    process.exit(1);
  }
  console.log(`${OUT} lists all ${entries.length} pages.`);
} else {
  writeFileSync(OUT, xml);
  writeFileSync(DATES, JSON.stringify(Object.fromEntries(Object.keys(seen).sort().map((k) => [k, seen[k]])), null, 0).replace(/\],/g, '],\n') + '\n');
  console.log(`${entries.length} URLs -> ${OUT}`);
}
