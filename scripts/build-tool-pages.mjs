/* Gives the seven ochem tool pages a body before JavaScript runs, and the
   structured data every other page on the site already had.

   THE PROBLEM THIS SOLVES
   -----------------------
   A tool page is about 5 KB of head and three empty divs. Everything a reader
   sees — the back link, the tool's name, its one-line promise, the row that
   switches to the other six tools, and the tool itself — is written into
   those divs by tool-shell.js and the tool's own script. That is a reasonable
   way to build a tool. It is a bad way to be a page: with JavaScript off, or
   before the scripts land, or to a crawler that does not run them, these seven
   URLs are blank. They had no <h1> at all, which was not an oversight in the
   markup — there was no markup for one to be missing from.

   The same argument applied to ochem/notes/** a while ago and was answered the
   same way (see the header of build-notes-pages.mjs): the fix is not to hide
   the pages, it is to make them pages. So the shell's first screen is written
   into #tool-top statically, from the same tools-registry.js the runtime reads,
   and tool-shell.js overwrites it with the identical markup the moment it runs.
   A reader with JavaScript sees no difference. A reader without one now gets a
   heading, a sentence saying what the tool does, and six links onward instead
   of nothing.

   WHAT IS GENERATED
   -----------------
   Only what is between the markers, in each of the seven pages:

     <!-- tool-top:start -->  ... static shell ...  <!-- tool-top:end -->
     <!-- tool-ld:start -->   ... JSON-LD ...       <!-- tool-ld:end -->
     <!-- tool-foot:start --> ... Keep going strip  <!-- tool-foot:end -->

   The registry is the one place a tool's name and blurb are written, so
   renaming a tool still means one edit, and a tool added to the registry
   appears in all seven switchers the moment this runs.

     node scripts/build-tool-pages.mjs            rewrite
     node scripts/build-tool-pages.mjs --check    fail if stale (CI)
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Hub } from './lib/hub.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { lockedLd } from './lib/premium-data.mjs';
import { toolsHubMain, toolBand } from './lib/r3-tools.mjs';

/* The free tools, from the one list ochem-premium.js gates by. The rest are
   Premium, so their structured data marks the tool (.tool-root) as locked and
   carries no "price: 0" offer (audit 2026-10). */
const FREE_TOOLS = JSON.parse(
  /var FREE_TOOLS = (\[[^\]]*\])/.exec(readFileSync(join(dirname(dirname(fileURLToPath(import.meta.url))), 'ochem', 'assets', 'ochem-premium.js'), 'utf8'))[1].replace(/'/g, '"'),
);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const check = process.argv.includes('--check');
const ORIGIN = 'https://levlprep.com';

const TOP_START = '<!-- tool-top:start -->';
const TOP_END = '<!-- tool-top:end -->';
const FOOT_START = '<!-- tool-foot:start -->';
const FOOT_END = '<!-- tool-foot:end -->';
const LD_START = '<!-- tool-ld:start -->';
const LD_END = '<!-- tool-ld:end -->';
/* Tools with `studio: true` in the registry load the shared Tool Studio
   layout (docs/tools-calm.md) from this block in their head. */
const STUDIO_START = '<!-- tool-studio:start -->';
const STUDIO_END = '<!-- tool-studio:end -->';
const STUDIO_HTML = '<link rel="stylesheet" href="../../assets/course/tool-studio.css">\n<script src="../../assets/course/tool-studio.js" defer></script>';
/* A tool with `kit2: true` (tools v2, docs/tools-v2-standard.md) also loads the shared kit, after the studio, the
   shared stylesheets it names in `css` (ochem/assets/tools/<name>.css: `push-board`, the electron pushing board), and
   its own stylesheet (ochem/assets/tools/<slug>.css) when it has one. */
const studioHtml = (tool) => STUDIO_HTML + (tool.kit2
  ? '\n<link rel="stylesheet" href="../../assets/course/tool-kit2.css">\n<link rel="stylesheet" href="../../assets/course/scene-fx.css">\n<script src="../../assets/course/tool-kit2.js" defer></script>\n<script src="../../assets/course/scene-fx.js" defer></script>' +
    (tool.css || []).map((n) => `\n<link rel="stylesheet" href="../assets/tools/${n}.css">`).join('') +
    (existsSync(join(ROOT, 'ochem', 'assets', 'tools', `${tool.slug}.css`)) ? `\n<link rel="stylesheet" href="../assets/tools/${tool.slug}.css">` : '')
  : '');

/* The last line of every tool page's head, and so the place the structured
   data is inserted the first time. */
const FONTS_LINK = '<link rel="stylesheet" href="../../assets/fonts/fonts.css">';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* tools-registry.js is a browser IIFE that hangs its list off window, so it is
   run in a sandbox rather than imported — the same approach
   build-notes-pages.mjs takes with curriculum.js. */
function loadTools() {
  const sandbox = { window: {}, document: {} };
  vm.createContext(sandbox);
  vm.runInContext(
    readFileSync(join(ROOT, 'ochem', 'assets', 'tools-registry.js'), 'utf8') +
    '\nthis.T = window.OchemTools;',
    sandbox,
  );
  if (!sandbox.T || !Array.isArray(sandbox.T.ALL)) throw new Error('tools-registry.js did not yield a tool list');
  return sandbox.T.ALL;
}

/* Mirrors tool-shell.js exactly. If the two ever disagree the page would flicker
   from one layout to another as the script lands, which is worse than either
   one alone — so this is the markup to change when that one changes.

   The opener is only the way back, the name, the one-line promise and the
   share control: on a 390px phone the tool itself has to be on the first
   screen (docs/tools-upgrade.md, point 6), so the switcher to the other tools
   lives in the Keep going strip under the tool instead. */
function topHtml(tool) {
  return `<div class="tool-topbar">` +
      `<a class="tool-back" href="../tools.html">&larr; All tools</a>` +
      `<div class="tool-share" id="tool-share"></div>` +
    `</div>` +
    `<div class="tool-title">` +
      `<span class="tool-tile__mark"><svg viewBox="0 0 24 24" aria-hidden="true">${tool.icon}</svg></span>` +
      `<h1>${esc(tool.name)}</h1>` +
    `</div>` +
    `<p class="tool-lede">${esc(tool.blurb)}</p>`;
}

/* The Keep going strip under the tool (docs/tools-upgrade.md, "Related
   strip"): the lessons for the registry's topics, the glossary entries in its
   `terms`, Practice on the first topic, and the other tools. Written into the
   page so it links without JavaScript; tool-quiz.js reads its links
   (data-topic, data-term) to point each answered question at its own lesson
   and term, so the names and hrefs are resolved once, here. */
function footHtml(tool, all) {
  const topics = tool.topic.map((id) => {
    const t = TOPICS.get(id);
    if (!t) throw new Error(`${tool.slug}: topic "${id}" is not in curriculum.js`);
    return t;
  });
  const terms = (tool.terms || []).map((id) => {
    const g = TERMS.get(id);
    if (!g) throw new Error(`${tool.slug}: term "${id}" is not in ochem/assets/glossary.json`);
    const lesson = TOPICS.get(g.topic);
    return { id, name: g.term, lesson };
  });
  const lessonLinks = topics.map((t) => (
    `<li><a href="../${esc(t.href)}" data-topic="${esc(t.id)}">${esc(t.title)}</a></li>`
  )).join('');
  const termLinks = terms.map((g) => (
    `<li><a href="../glossary.html#t-${esc(g.id)}" data-term="${esc(g.id)}"` +
    (g.lesson ? ` data-lesson="../${esc(g.lesson.href)}" data-lesson-title="${esc(g.lesson.title)}"` : '') +
    `>${esc(g.name)}</a></li>`
  )).join('');
  const others = all.filter((t) => t.slug !== tool.slug).map((t) => (
    `<a href="${esc(t.slug)}.html">${esc(t.name)}</a>`
  )).join('');
  return `<section class="tool-foot" aria-labelledby="tool-foot-h">` +
    `<h2 class="tool-foot__h" id="tool-foot-h">Keep going</h2>` +
    `<div class="tool-foot__cols">` +
      `<div class="tool-foot__col"><p class="tool-foot__k" id="tool-foot-l">Read the lesson</p>` +
        `<ul class="tool-foot__list" aria-labelledby="tool-foot-l">${lessonLinks}</ul></div>` +
      (termLinks ? `<div class="tool-foot__col"><p class="tool-foot__k" id="tool-foot-g">In the glossary</p>` +
        `<ul class="tool-foot__list" aria-labelledby="tool-foot-g">${termLinks}</ul></div>` : '') +
    `</div>` +
    `<div class="trow">` +
      `<a class="btn-press" href="../practice.html?topic=${esc(topics[0].id)}">Practice ${esc(topics[0].title)}</a>` +
      `<a class="link-quiet" href="../learn.html">Browse the textbook &rarr;</a>` +
    `</div>` +
    `<nav class="tool-switch" aria-labelledby="tool-switch-h"><p class="tool-foot__k" id="tool-switch-h">Other tools</p>` +
      `<div class="tool-switch__row">${others}</div></nav>` +
  `</section>`;
}

/* A tool is a thing you use, not a thing you read, so it is a WebApplication
   rather than the LearningResource the lessons and notes declare — with
   learningResourceType saying what kind of use it is. The course and the
   organisation carry the same @ids the rest of the site uses, so the graph
   joins up instead of describing a second, unrelated site.

   `teaches` and the lesson links come from the registry's `topic` field, which
   is checked against curriculum.js by check-curriculum.mjs — so the tool's
   structured data cannot point at a lesson that does not exist. */
function ldJson(tool) {
  const url = `${ORIGIN}/ochem/tools/${tool.slug}.html`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebApplication', 'LearningResource'],
        '@id': `${url}#tool`,
        name: tool.name,
        url,
        description: tool.blurb,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        learningResourceType: 'Interactive Tool',
        educationalLevel: 'Undergraduate',
        inLanguage: 'en',
        ...(FREE_TOOLS.includes(tool.slug)
          ? { isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }
          : lockedLd('.tool-root')),
        teaches: tool.teaches.split(/,\s*/).map((name) => ({ '@type': 'DefinedTerm', name })),
        isPartOf: { '@id': `${ORIGIN}/ochem/#course` },
        provider: { '@id': `${ORIGIN}/#org` },
        relatedLink: tool.topic.map((id) => `${ORIGIN}/ochem/notes/${id}.html`),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'LevlPrep', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Organic Chemistry', item: `${ORIGIN}/ochem/` },
          { '@type': 'ListItem', position: 3, name: 'Tools', item: `${ORIGIN}/ochem/tools.html` },
          { '@type': 'ListItem', position: 4, name: tool.name, item: url },
        ],
      },
    ],
  };
  return JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/');
}

/* Replaces what is between a pair of markers, inserting the pair after an
   anchor line the first time. Everything outside them is the page's own. */
function splice(html, start, end, body, anchor) {
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  const block = `${start}\n${body}\n${end}`;
  if (a !== -1 && b !== -1) return html.slice(0, a) + block + html.slice(b + end.length);
  const at = html.indexOf(anchor);
  if (at === -1) return null;
  return html.slice(0, at + anchor.length) + '\n' + block + html.slice(at + anchor.length);
}

/* Topic titles and hrefs from curriculum.js, and glossary names from the
   course glossary, for the Keep going strip. */
function loadTopics() {
  const sandbox = { window: {}, localStorage: { getItem: () => null, setItem: () => {} }, document: {} };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(join(ROOT, 'ochem', 'assets', 'curriculum.js'), 'utf8') +
    '\nthis.M = window.OchemCurriculum.MODULES;', sandbox);
  const map = new Map();
  for (const m of sandbox.M) for (const t of m.topics) map.set(t.id, { id: t.id, title: t.title, href: t.href });
  return map;
}
const TOPICS = loadTopics();
const TERMS = new Map(JSON.parse(readFileSync(join(ROOT, 'ochem', 'assets', 'glossary.json'), 'utf8')).terms.map((t) => [t.id, t]));

/* Round 3: the cover band at the top of each tool page, and the hub's round 3 <main> (board R10-Tools). The
   registry's tagline is the hand line and its blurb the lede; dashes in them read as a colon here. */
const BAND_START = '<!-- r3-toolband:start -->', BAND_END = '<!-- r3-toolband:end -->';
const undash = (s) => esc(s).replace(/\s+[—–]\s+/g, ': ');
function bandHtml(tool) {
  return toolBand({ key: 'ochem', up: '../../', slug: tool.slug, title: tool.name, hand: undash(tool.tagline), lede: undash(tool.blurb), backHref: '../tools.html',
    crumbs: [{ name: 'LevlPrep', href: '../../index.html' }, { name: 'Organic Chemistry', href: '../index.html' }, { name: 'Tools', href: '../tools.html' }, { name: esc(tool.name) }] })
    .replace(`${BAND_START}\n`, '').replace(`\n${BAND_END}`, '');
}


/* "About this tool", written into the tool's root (docs/site-health.md,
   "Fuller tool and lesson pages", 2026-11-12). A tool page was about 75 words
   until its script ran. This closed line says what the tool is for, what it
   teaches, what each of its topics' notes pages is about (that page's own
   description) and what its glossary terms mean (the glossary's own
   definitions). No new wording. Each tool sets root.innerHTML when it starts,
   so a student with JavaScript sees no change. */
const ABOUT_START = '<!-- tool-about:start -->', ABOUT_END = '<!-- tool-about:end -->';
function notesDesc(id) {
  const f = join(ROOT, 'ochem', 'notes', `${id}.html`);
  if (!existsSync(f)) return '';
  const m = /<meta name="description" content="([^"]*)"/.exec(readFileSync(f, 'utf8'));
  return m ? m[1] : '';
}
function aboutHtml(tool) {
  const topics = tool.topic.map((id) => TOPICS.get(id)).filter(Boolean).map((t) => {
    const d = notesDesc(t.id);
    return `<li><a href="../${esc(t.href)}">${esc(t.title)}</a>${d ? `: ${d}` : ''}</li>`;
  }).join('');
  const terms = (tool.terms || []).map((id) => TERMS.get(id)).filter(Boolean)
    .map((g) => `<li><b>${esc(g.term)}</b>: ${esc(g.def)}</li>`).join('');
  return `<details class="tool-about"><summary>About this tool</summary>` +
    `<p>${undash(tool.tagline)} ${esc(tool.blurb)}</p>` +
    `<p>What it teaches: ${esc(tool.teaches)}.</p>` +
    (topics ? `<h2 class="tool-about-h">The topics it covers</h2><ul>${topics}</ul>` : '') +
    (terms ? `<h2 class="tool-about-h">Terms you will use</h2><ul>${terms}</ul>` : '') +
    `</details>`;
}
function spliceRoot(html, body) {
  const re = /(<div id="[A-Za-z0-9]+" class="tool-root"[^>]*>)([\s\S]*?)(<\/div>)/;
  if (!re.test(html)) return null;
  return html.replace(re, (m, a, inner, c) => `${a}${ABOUT_START}${body}${ABOUT_END}${c}`);
}

const tools = loadTools();
const stale = [];
const broken = [];
let written = 0;

for (const tool of tools) {
  const file = join(ROOT, 'ochem', 'tools', `${tool.slug}.html`);
  if (!existsSync(file)) { broken.push(`${tool.slug}: no page`); continue; }
  const current = readFileSync(file, 'utf8');

  const ldBlock = `<!-- levlprep-structured-data -->\n<script type="application/ld+json">\n${ldJson(tool)}\n</script>`;
  let next = splice(current, LD_START, LD_END, ldBlock, FONTS_LINK);
  if (next === null) { broken.push(`${tool.slug}: no place to put the structured data`); continue; }

  if (tool.studio) next = splice(next, STUDIO_START, STUDIO_END, studioHtml(tool), LD_END);
  else if (next.includes(STUDIO_START)) next = next.slice(0, next.indexOf(STUDIO_START) - 1) + next.slice(next.indexOf(STUDIO_END) + STUDIO_END.length);

  next = splice(next, TOP_START, TOP_END, topHtml(tool), '<div class="tool-top" id="tool-top">');
  if (next === null) { broken.push(`${tool.slug}: no <div id="tool-top">`); continue; }

  next = splice(next, FOOT_START, FOOT_END, footHtml(tool, tools), '<div id="tool-foot">');
  if (next === null) { broken.push(`${tool.slug}: no <div id="tool-foot">`); continue; }

  // Round 3 (scripts/lib/r3-tools.mjs): the tool's cover band, after the breadcrumb.
  next = splice(next, BAND_START, BAND_END, bandHtml(tool), '<!-- crumb:end -->');
  if (next === null) { broken.push(`${tool.slug}: no <!-- crumb:end --> to put the cover band after`); continue; }

  next = spliceRoot(next, aboutHtml(tool));
  if (next === null) { broken.push(`${tool.slug}: no <div class="tool-root"> to put About this tool in`); continue; }

  if (next === current) continue;
  if (check) { stale.push(tool.slug); continue; }
  writeFileSync(file, next);
  written++;
}

/* The hub (ochem/tools.html): every registry tool as the shared tool card
   (assets/course/hub.js, the same card every course's tools hub uses),
   written into the page so it reads and links without JavaScript.
   tools-page.js adds the Premium pills at runtime. */
const HUB_START = '<!-- r3-tools:start -->', HUB_END = '<!-- r3-tools:end -->';
const hubFile = join(ROOT, 'ochem', 'tools.html');
const card = (t) => ({ slug: t.slug, href: `tools/${t.slug}.html`, name: t.name, desc: undash(t.tagline), foot: esc(t.teaches), free: FREE_TOOLS.includes(t.slug), attrs: ` data-tool="${esc(t.slug)}"` });
const freeTools = tools.filter((t) => FREE_TOOLS.includes(t.slug)), paidTools = tools.filter((t) => !FREE_TOOLS.includes(t.slug));
const hubHtml = '\n' + toolsHubMain({
  key: 'ochem', up: '../', mountId: 'toolHub', mountClass: 'cx-tools',
  hand: 'nothing graded, and every one tells you why',
  before: '<noscript><div class="site-nav-fallback"><p>Each tool computes its answer in your browser and needs JavaScript to run; the list below still links to every one.</p></div></noscript>',
  // Free, then With Premium, as on every course's hub (toolsHubMain's pass; consistency audit 2026-11, C5).
  pass: 'Organic Chemistry', groups: [{ h: 'Tools', cards: [...freeTools, ...paidTools].map(card) }],
  note: 'Or <a href="search.html">search the whole course at once</a>: the textbook, every lesson and mechanism, these tools, and every practice question.',
}) + '\n';
{
  const cur = readFileSync(hubFile, 'utf8');
  const a = cur.indexOf(HUB_START), b = cur.indexOf(HUB_END);
  if (a === -1 || b < a) broken.push(`ochem/tools.html: expected ${HUB_START} … ${HUB_END}`);
  else {
    const next = cur.slice(0, a + HUB_START.length) + hubHtml + cur.slice(b);
    if (next !== cur) { if (check) stale.push('tools.html (hub)'); else { writeFileSync(hubFile, next); written++; } }
  }
}

if (broken.length) {
  console.error('FAIL:');
  for (const b of broken) console.error(`  ${b}`);
  process.exit(1);
}

if (check) {
  if (stale.length) {
    console.error(`FAIL: ${stale.length} tool page(s) are stale: ${stale.join(', ')}`);
    console.error('Run: node scripts/build-tool-pages.mjs');
    process.exit(1);
  }
  console.log(`OK — all ${tools.length} tool pages are up to date.`);
} else {
  console.log(`Wrote ${written} of ${tools.length} tool pages.`);
}
