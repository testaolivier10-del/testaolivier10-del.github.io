/* Writes every place the site states what is free, what Premium costs, or a
   catalogue count, from assets/premium.js and the data (audit 2026-10, W2).

     node scripts/build-pricing.mjs           apply
     node scripts/build-pricing.mjs --check   fail if anything is stale (CI)

   Before this, prices and counts were typed into pages and drifted: the
   purchase dialog sold a "3,795-question bank" that held 3,635, the 404 page
   said "Sixty-two interactive topics" when there were 121, the ochem app
   manifest said "14-module" for a 23-chapter course, and the hub hard-coded a
   founding price that would go stale on its own. It writes:

   1. premium.html: free vs Premium for each course, the passes and prices
      (founding price included, hidden by the page itself once it ends), the
      refund rule and Pass-or-extend's conditions, all from premium.js.
   2. The hub's pricing block (between <!-- pricing:start/end -->) and its
      structured data (Organization, the three courses with their offers).
   3. The bank counts in premium.js's Premium lists (lines marked
      `// count:<course>`).
   4. The four web app manifests' name, short_name and description.
   5. The Organic Chemistry card on 404.html (between <!-- nf-ochem:start/end -->).
   6. AP® Biology's hub and 404 cards (<!-- hub-bio:start/end -->,
      <!-- nf-bio:start/end -->) and its pricing section, only once a unit is
      published (OPEN in scripts/lib/courses.mjs; empty until then), and its
      manifest, bio/manifest.json, which never carries the mark.
   7. AP® Chemistry's the same way (<!-- hub-chem:start/end -->,
      <!-- nf-chem:start/end -->, chem/manifest.json), hidden until its first
      unit is published (docs/apchem-spec.md).
   9. The hub hero's course count and terms.html#fixed-date (the dated passes).
   8. AP® Physics 1's the same way (<!-- hub-phys:start/end -->,
      <!-- nf-phys:start/end -->, physics/manifest.json), hidden until its
      first unit is published (docs/apphys-spec.md).
   9. AP® Calculus AB's the same way (<!-- hub-calc:start/end -->,
      <!-- nf-calc:start/end -->, calculus/manifest.json), hidden until its
      first unit is published (docs/apcalc-spec.md).
  10. AP® Statistics's the same way (<!-- hub-stat:start/end -->,
      <!-- nf-stat:start/end -->, statistics/manifest.json), since its launch
      (docs/apstat-spec.md decision 15).
  11. AP® Environmental Science's the same way (<!-- hub-env:start/end -->,
      <!-- nf-env:start/end -->, environmental-science/manifest.json), hidden
      until its first unit is published (docs/apenv-spec.md).
  12. AP® Psychology's the same way (<!-- hub-psy:start/end -->,
      <!-- nf-psy:start/end -->, psychology/manifest.json), hidden until its
      first unit is published (docs/appsych-spec.md).
  13. AP® Precalculus's the same way (<!-- hub-pcalc:start/end -->,
      <!-- nf-pcalc:start/end -->, precalculus/manifest.json), hidden until its
      first unit is published (docs/apprecalc-spec.md).
  14. AP® Macroeconomics's the same way (<!-- hub-mac:start/end -->,
      <!-- nf-mac:start/end -->, macroeconomics/manifest.json), hidden until
      its first unit is published (docs/apmacro-spec.md).
  15. AP® Microeconomics's the same way (<!-- hub-mic:start/end -->,
      <!-- nf-mic:start/end -->, microeconomics/manifest.json), hidden until
      its first unit is published (docs/apmicro-spec.md).
  15. AP® Human Geography's the same way (<!-- hub-hug:start/end -->,
      <!-- nf-hug:start/end -->, human-geography/manifest.json), hidden until
      its first unit is published (docs/aphug-spec.md).
  14. AP® Calculus BC's the same way (<!-- hub-cbc:start/end -->,
      <!-- nf-cbc:start/end -->, calculus-bc/manifest.json), hidden until its
      launch (docs/apcalcbc-spec.md). */
import { footerLinks } from './lib/footer-links.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ORIGIN, FREE_SENTENCE, premiumData, counts, fmt, money, foundingPrice, longDate, courseOffers, guaranteeText, compareTable, SURE, dayAfterUS } from './lib/premium-data.mjs';
import { CSP } from './lib/site-config.mjs';
import { PAID, OPEN, isOpen } from './lib/courses.mjs';
import { DISCLAIMER } from './lib/apbio-build.mjs';
import { courseSection, cardSection, shortName, COURSE_URL } from './lib/pricing-section.mjs';

const check = process.argv.includes('--check');
const { COURSES, FOUNDING } = premiumData();
const N = counts();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const stale = [];
function put(rel, after) {
  const file = join(ROOT, rel);
  let before = '';
  try { before = readFileSync(file, 'utf8'); } catch { /* new file */ }
  if (before === after) return;
  stale.push(rel);
  if (!check) writeFileSync(file, after);
}
function between(src, start, end, inner, rel) {
  const a = src.indexOf(start), b = src.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error(`${rel}: missing ${start} … ${end}`);
  return src.slice(0, a + start.length) + '\n' + inner + '\n' + src.slice(b);
}

// The paid courses in registry order (assets/courses.js); hidden ones are not
// on sale yet, so not on the pricing page either, and nor is a course that
// publishes by chapter (AP® Biology) before its first chapter is out.
const ORDER = PAID.filter((c) => isOpen(c)).map((c) => c.key);
/* What the Premium page sells: an open course whose passes are on sale (onSale: false waits for its checkout). */
const SALE = ORDER.filter((k) => COURSES[k].onSale !== false);
// premium.html's course list, by subject (owner 2027-01-02). A course on sale that is in no group fails the build.
const PICK_GROUPS = [
  ['AP\u00ae', SALE.filter((k) => /^ap/.test(k)), 'two'],
  ['Biology', ['generalbiology', 'cellbiology', 'genetics', 'biochemistry', 'microbiology', 'immunology', 'evolution', 'ecology']],
  ['Health', ['nremt', 'anp', 'humanphysiology', 'nutrition'], 's'],
  ['Chemistry, physics, math', ['generalchemistry', 'ochem', 'collegephysics', 'collegecalculus', 'biostatistics']],
  ['Social sciences', ['intropsychology', 'developmentalpsychology', 'sociology'], 's'],
];
const PICK_NAME = { nremt: 'NREMT', apenv: 'AP\u00ae Environmental' };
// What else people type for a course; its name and short name are always searched.
const PICK_FIND = { nremt: 'emt', ochem: 'orgo', apenv: 'apes', aphug: 'hug', apstat: 'stats', biostatistics: 'stats', apmacro: 'economics', apmicro: 'economics', generalchemistry: 'gen chem', generalbiology: 'gen bio' };
function pickGroups() {
  const missing = SALE.filter((k) => !PICK_GROUPS.some((g) => g[1].includes(k)));
  if (missing.length) throw new Error(`build-pricing: add ${missing.join(', ')} to PICK_GROUPS (premium.html's course list)`);
  return PICK_GROUPS.map(([label, keys, cls]) => `        <div class="pm-group${cls ? ` ${cls}` : ''}"><p>${label}</p><ul class="pm-names">${keys.filter((k) => SALE.includes(k)).map((k) => {
    const name = PICK_NAME[k] || COURSES[k].name, ap = /^AP\u00ae /.test(name);
    const find = [COURSES[k].name, shortName(k), PICK_FIND[k] || ''].join(' ').replace(/\u00ae/g, '').replace('&', 'and').toLowerCase().trim();
    return `<li data-find="${esc(find)}"><a href="#${k}" data-pick="${k}">${ap ? '<span class="sr-only">AP\u00ae </span>' : ''}<span>${esc(name.replace(/^AP\u00ae /, ''))}</span></a></li>`;
  }).join('')}</ul></div>`).join('\n');
}

const PRICES = SALE.flatMap((k) => COURSES[k].passes.map((x) => x.price));
const LOW = Math.min(...PRICES), HIGH = Math.max(...PRICES);
const BIO = ORDER.includes('apbio');
const CHEM = ORDER.includes('apchem');
const PHYS = ORDER.includes('apphys');
const CALC = ORDER.includes('apcalc');
const STAT = ORDER.includes('apstat');
const ENV = ORDER.includes('apenv');
const PSY = ORDER.includes('appsych');
const PCALC = ORDER.includes('apprecalc');
const CBC = ORDER.includes('apcalcbc');
const MAC = ORDER.includes('apmacro');
const MIC = ORDER.includes('apmicro');
const HUG = ORDER.includes('aphug');
const GEN = ORDER.includes('genetics');
/* The three college biology courses (docs/college-bio-courses.md): one card each, after Genetics. */
const COLLEGE = [
  { key: 'biochemistry', name: 'Biochemistry', hand: 'follow every electron', line: 'College biochemistry in 18 chapters, from water and pH to enzymes and metabolism, with free notes for every topic.' },
  { key: 'microbiology', name: 'Microbiology', hand: 'meet the unseen majority', line: 'College microbiology in 14 chapters, from cells and viruses to immunity and infections, with free notes for every topic.' },
  { key: 'cellbiology', name: 'Cell and Molecular Biology', hand: 'every experiment tells a story', line: 'College cell and molecular biology in 16 chapters, from DNA and proteins to signaling and cancer, with free notes for every topic.' },
  { key: 'generalchemistry', name: 'General Chemistry', hand: 'every step, every unit', line: 'General Chemistry 1 and 2 in 22 chapters, from atoms and moles to equilibrium, buffers and electrochemistry, with free notes for every topic.' },
  { key: 'collegephysics', name: 'College Physics', hand: 'draw it, then solve it', line: 'College Physics 1 and 2, algebra based, in 26 chapters, from motion and forces to circuits, light and atoms, with free notes for every topic.', t: 'Physics' },
  { key: 'evolution', name: 'Evolution', hand: 'follow the branches back', line: 'College evolution in 15 chapters, from natural selection and family trees to genetics, new species and human origins, with free notes for every topic.' },
  { key: 'generalbiology', name: 'General Biology', hand: 'from atoms to ecosystems', line: 'General Biology 1 and 2 in 36 chapters, from atoms and cells to genetics, evolution, plants, animals and ecology, with free notes for every topic.' },
  { key: 'biostatistics', name: 'Biostatistics', hand: 'what does the data say?', line: 'College biostatistics in 18 chapters, from describing data to tests, regression, survival and study design, with free notes for every topic.' },
  { key: 'humanphysiology', name: 'Human Physiology', hand: 'follow the feedback loop', line: 'College human physiology in 22 chapters, from membranes and nerves to the heart, lungs, kidneys and hormones, with free notes for every topic.' },
  { key: 'ecology', name: 'Ecology', hand: 'everything is connected', line: 'College ecology in 19 chapters, from climate and populations to food webs, nutrient cycles and conservation, with free notes for every topic.' },
  { key: 'immunology', name: 'Immunology', hand: 'know who does what', line: 'College immunology in 20 chapters, from innate defenses and antibodies to T cells, vaccines, allergy and cancer, with free notes for every topic.' },
  { key: 'collegecalculus', name: 'Calculus', hand: 'one small step at a time', line: 'Calculus 1 and 2 in 21 chapters, from limits and derivatives to integrals, series and polar curves, with free notes for every topic.' },
  { key: 'intropsychology', name: 'Introductory Psychology', hand: 'why did they do that?', line: 'College introductory psychology in 15 chapters, from research methods and the brain to memory, disorders and treatment, with free notes for every topic.' },
  { key: 'sociology', name: 'Sociology', hand: 'zoom out and look again', line: 'College sociology in 22 chapters, from theory and research to class, race, family, work and social change, with free notes for every topic.' },
  { key: 'developmentalpsychology', name: 'Developmental Psychology', hand: 'from first breath to last', line: 'College developmental psychology in 20 chapters, from genes and prenatal growth to old age, dying and grief, with free notes for every topic.' },
  { key: 'nutrition', name: 'Nutrition', hand: 'what does it do in the body?', line: 'College nutrition in 19 chapters, from digestion and the nutrients to life stages, food safety and food systems, with free notes for every topic.' },
].filter((c) => ORDER.includes(c.key));
/* Once every topic in the map is published the card stops promising more.
   "N published topics" keeps clear of check-site's ochem topic-count claim. */
const CHEM_ALL = N.apchemTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apchem-dependency-map.json'), 'utf8')).topics.length;
const PHYS_ALL = N.apphysTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apphys-dependency-map.json'), 'utf8')).topics.length;
const CALC_ALL = N.apcalcTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apcalc-dependency-map.json'), 'utf8')).topics.length;
const STAT_ALL = N.apstatTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apstat-dependency-map.json'), 'utf8')).topics.length;
const ENV_ALL = N.apenvTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apenv-dependency-map.json'), 'utf8')).topics.length;
// AP® Psychology's map lands in Phase 0 Part B; until then nothing is "all".
const PSY_MAP = join(ROOT, 'docs', 'appsych-dependency-map.json');
const PSY_ALL = existsSync(PSY_MAP) && N.appsychTopics >= JSON.parse(readFileSync(PSY_MAP, 'utf8')).topics.length;
const PCALC_MAP = join(ROOT, 'docs', 'apprecalc-dependency-map.json');
const PCALC_ALL = existsSync(PCALC_MAP) && N.apprecalcTopics >= JSON.parse(readFileSync(PCALC_MAP, 'utf8')).topics.length;
const MAC_MAP = join(ROOT, 'docs', 'apmacro-dependency-map.json');
const MAC_ALL = existsSync(MAC_MAP) && N.apmacroTopics >= JSON.parse(readFileSync(MAC_MAP, 'utf8')).topics.length;
const MIC_MAP = join(ROOT, 'docs', 'apmicro-dependency-map.json');
const MIC_ALL = existsSync(MIC_MAP) && N.apmicroTopics >= JSON.parse(readFileSync(MIC_MAP, 'utf8')).topics.length;
const HUG_MAP = join(ROOT, 'docs', 'aphug-dependency-map.json');
const HUG_ALL = existsSync(HUG_MAP) && N.aphugTopics >= JSON.parse(readFileSync(HUG_MAP, 'utf8')).topics.length;
const CBC_ALL = N.apcalcbcTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apcalcbc-ced-map.json'), 'utf8')).bcTotal;
const BIO_ALL = N.apbioTopics >= JSON.parse(readFileSync(join(ROOT, 'docs', 'apbio-dependency-map.json'), 'utf8')).topics.length;
// Any course that uses the College Board's mark (AP® Biology, AP® Chemistry, AP® Physics 1, AP® Calculus AB, AP® Statistics, AP® Environmental Science, AP® Psychology, AP® Precalculus, AP® Calculus BC, AP® Macroeconomics).
const MARK = BIO || CHEM || PHYS || CALC || STAT || ENV || PSY || PCALC || CBC || MAC || MIC;
// The College Board sentence, on every page that uses the mark (docs/apbio-spec.md).
const TM_HTML = `<p class="tm-note">${esc(DISCLAIMER)}</p>`;
const founding = FOUNDING && FOUNDING.until ? FOUNDING : null;
/* The address terms.html and privacy.html publish. When hello@levlprep.com
   is set up (owner checklist), change it here and on those two pages. */
const CONTACT_EMAIL = 'hello@levlprep.com';
const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const listWords = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
// The courses whose pass runs through a date (the AP® passes), for the rules and terms.html#fixed-date.
const DATED = SALE.filter((k) => COURSES[k].passes.some((p) => p.until));
const lowest = (c) => c.passes.reduce((a, b) => (b.price < a.price ? b : a));

/* ---- 1. premium.html ----------------------------------------------------- */

/* The course cards (cover, Free vs Premium table, buy area) come from scripts/lib/pricing-section.mjs, which the
   course homes share (course redesign r4). */

/* "January 31": the last day of the founding offer, for the offer line at the top of premium.html. */
function dayMonthUS(iso) {
  const d = new Date(Date.parse(iso + 'T12:00:00Z'));
  return `${d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} ${d.getUTCDate()}`;
}

function premiumPage() {
  const title = 'Free vs Premium: Prices and Passes | LevlPrep';
  const desc = `What is free in each LevlPrep course and what Premium adds: one-time passes from ${money(Math.min(...SALE.map((k) => lowest(COURSES[k]).price)))}, no subscription, 7-day refunds, and Pass-or-extend for NREMT.`;
  const url = `${ORIGIN}/premium.html`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${url}#page`, name: 'Free vs Premium', url, description: desc, publisher: { '@id': `${ORIGIN}/#org` } },
      ...SALE.map((k) => ({
        '@type': 'Product', name: `${COURSES[k].name} Premium`, url: `${url}#${k}`,
        description: `Premium for ${COURSES[k].name}: ${COURSES[k].premium.join('; ')}.`,
        brand: { '@type': 'Brand', name: 'LevlPrep' },
        image: `${ORIGIN}/assets/og-image.png`,
        // Search Console flagged these Products for missing fields. A pass is a
        // digital product: always available, refundable in full for 7 days.
        offers: courseOffers(k).map((o) => ({
          ...o,
          availability: 'https://schema.org/InStock',
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy', applicableCountry: 'US',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 7, returnFees: 'https://schema.org/FreeReturn',
          },
        })),
      })),
    ],
  };
  const csp = CSP;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<script>try{var d=document.documentElement,s=localStorage,t=s.getItem("nremt_theme");if(t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)d.setAttribute("data-theme","dark");if(t=s.getItem("levl_text"))d.setAttribute("data-text",t);if(s.getItem("levl_motion"))d.setAttribute("data-motion","reduce")}catch(e){}</script>
<link rel="preload" href="/assets/fonts/nunito-variable-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/icon-180.png">
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#16332E">
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Generated by scripts/build-pricing.mjs from assets/premium.js. Edit those, not this. -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="LevlPrep">
<meta property="og:image" content="${ORIGIN}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="assets/theme.css">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="assets/site-pages.css">
<style>
  /* Free vs Premium, rethought (owner 2026-12-12, docs/premium-account-2026-12.md): the visitor's course first,
     picked from chips; one card answers what Premium adds, what it costs and whether it is safe. Shared parts are in
     assets/site-pages.css. */
  .pm{display:flex;flex-direction:column;gap:40px;padding:28px 0 64px}
  .pm-top{display:flex;justify-content:space-between;align-items:flex-end;gap:18px 24px;flex-wrap:wrap}
  .pm-top h1{margin:0;font:900 clamp(34px,4.2vw,52px)/1.02 var(--display);letter-spacing:-.03em;color:var(--ink)}
  .pm-top h1 span{color:var(--accent)}
  .pm-top p{margin:8px 0 0;font:700 17px/1.5 var(--font-ui);color:var(--muted);max-width:620px}
  .pm-offer{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:var(--panel);color:#fff;font:800 14px var(--font-ui)}
  .pm-top .pm-offer{margin:0;color:#fff;font:800 14px/1.4 var(--font-ui);max-width:none}
  .pm-offer b{color:#FFD23F}
  /* One course showing, every other one behind "Change course" (owner 2027-01-02): a search box and the courses by
     subject, names only. Without JavaScript the list and every card show. */
  .pm-box{--pm-soft:#EEF3F9;--pm-hover:#E6EDF5;--pm-edge:#D3DCE9;display:grid;gap:24px;scroll-margin-top:calc(var(--chrome-row1-h) + 16px)}
  html[data-theme="dark"] .pm-box{--pm-soft:rgba(255,255,255,.1);--pm-hover:rgba(255,255,255,.1);--pm-edge:rgba(255,255,255,.26)}
  .pm-js .pm-box{display:block;background:var(--white);border-radius:24px;box-shadow:0 0 0 1px var(--line),0 12px 32px rgba(11,26,51,.06);overflow:hidden}
  .pm-head,.pm-find{display:none}
  .pm-js .pm-head{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 32px;border-bottom:1px solid var(--line)}
  .pm-chg{display:flex;align-items:center;gap:10px;flex:none;min-height:46px;padding:0 18px;border:0;border-radius:14px;background:var(--pm-soft);color:var(--ink);font:900 15px var(--font-ui);cursor:pointer}
  .pm-chg svg{flex:none}
  .pm-chg[aria-expanded="true"] svg{transform:rotate(180deg)}
  .pm-chg:focus-visible,.pm-find input:focus-visible,.pm-names a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
  .pm-list{padding:22px 32px 28px;background:var(--paper);border-bottom:1px solid var(--line)}
  .pm-list[hidden],.pm-list [hidden]{display:none}
  .pm-js .pm-find{display:block;position:relative;width:300px;max-width:100%;margin:0 0 16px}
  .pm-find svg{position:absolute;left:14px;top:14px;color:var(--muted);pointer-events:none}
  .pm-find input[type="text"]{width:100%;height:46px;box-sizing:border-box;margin:0;padding:0 14px 0 40px;border:1.5px solid var(--pm-edge);border-radius:14px;background:var(--white);color:var(--ink);font:700 16px var(--font-ui)}
  .pm-groups{display:flex;gap:18px;align-items:flex-start}
  .pm-group{flex:1.1;min-width:0}
  .pm-group.s{flex:1}
  .pm-group.two{flex:1.75}
  .pm-group p{margin:0 0 4px;padding:0 10px;font:900 13px/1.4 var(--font-ui);color:var(--muted);white-space:nowrap}
  .pm-names{list-style:none;margin:0;padding:0}
  .pm-group.two .pm-names{columns:2;column-gap:0}
  .pm-names li{break-inside:avoid}
  .pm-names a{display:flex;align-items:center;min-height:34px;box-sizing:border-box;padding:7px 10px;border-radius:10px;font:800 14px/1.3 var(--font-ui);color:var(--ink);text-decoration:none}
  .pm-names a:hover{background:var(--pm-hover)}
  .pm-names a[aria-current="true"]{background:var(--panel);color:#fff}
  html[data-theme="dark"] .pm-names a[aria-current="true"]{box-shadow:inset 0 0 0 2px var(--accent)}
  .pm-js .pm-t tbody th{width:42%}.pm-js .pm-t td.f{width:27%}
  .pm-none{margin:0;padding:8px 10px;font:700 15px var(--font-ui);color:var(--muted)}
  .pm-cards{display:grid;gap:24px}
  .pm-js .pm-card:not(.on){display:none}
  .pm-js .pm-card .pm-cmp-h{display:none}
  .pm-card{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(320px,1fr);background:var(--white);border-radius:24px;box-shadow:0 0 0 1px var(--line),0 12px 32px rgba(11,26,51,.06);overflow:hidden;scroll-margin-top:calc(var(--chrome-row1-h) + 16px)}
  .pm-cmp{padding:30px 32px;display:flex;flex-direction:column;gap:14px}
  /* A #key link lands on the card; its name and button sit above it in .pm-head (97px, 116px on a phone). */
  .pm-js .pm-card{border-radius:0;box-shadow:none;scroll-margin-top:calc(var(--chrome-row1-h) + 113px)}
  .pm-js .pm-cmp{padding:18px 32px 28px}
  .pm-cmp-h{display:flex;align-items:center;gap:14px}
  .pm-cmp-h img{width:96px;height:48px;border-radius:12px;object-fit:cover;background:var(--panel)}
  .pm-cmp-h h2{margin:0;font:900 28px/1.15 var(--display);letter-spacing:-.02em;color:var(--ink)}
  .pm-sub{margin:-6px 0 0;color:var(--muted);font:700 15px var(--font-ui)}
  .pm-tw{margin:0;border:0;box-shadow:none;background:none;padding:0}
  .pm-t{width:100%;border-collapse:collapse;font:700 15px/1.4 var(--font-ui)}
  .pm-t thead th{font:900 12px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);text-align:left;padding:0 10px 10px;border-bottom:1.5px solid var(--line)}
  .pm-t thead th.p{color:var(--amber-text)}
  .pm-t tbody th,.pm-t td{padding:13px 10px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left}
  .pm-t tbody th{font-weight:800;color:var(--ink);width:44%}
  .pm-t td.f{color:var(--muted);width:24%}
  .pm-t td.p{color:var(--ink);font-weight:800;padding-left:38px;position:relative}
  .pm-t td.p::before{content:"";position:absolute;left:10px;top:14px;width:18px;height:18px;border-radius:50%;background:#2E8B57 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4L18 8' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat}
  .pm-both{margin:0;padding:12px 14px;border-radius:14px;background:var(--paper);font:700 14px/1.5 var(--font-ui);color:var(--muted)}
  .pm-both b{color:var(--ink)}
  .pm-fine{margin:0;font:700 13.5px/1.5 var(--font-ui);color:var(--muted)}
  .pm-fine a,.pp-guarantee a{color:var(--accent-text)}
  .pp-guarantee{background:var(--tint-accent);border-radius:14px;padding:12px 14px;font:600 14px/1.55 var(--font-ui);color:var(--muted)}
  .pp-guarantee > summary{cursor:pointer;font-weight:800;color:var(--ink)}
  .pp-guarantee > p{margin:8px 0 0}
  .pm-buy{background:var(--panel);color:#fff;padding:30px 30px 26px;display:flex;flex-direction:column;gap:14px}
  .pm-k{margin:0;font:700 24px Kalam,cursive;color:#FFD23F}
  .pm-price{margin:0;font:900 56px/1 var(--display);letter-spacing:-.03em}
  .pm-len{margin:0;font:800 15px/1.5 var(--font-ui);color:#C9D3E8}
  .pm-len [data-founding-until]{display:block;color:#fff}
  .pp-day{display:block;font:700 13px var(--font-ui);color:#93A3BF;margin-top:2px}
  .pp-day:empty{display:none}
  .pm-opts{display:flex;flex-direction:column;gap:8px;border:0;margin:0;padding:0}
  .pm-opt{position:relative;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22);font:800 15px var(--font-ui);cursor:pointer}
  .pm-opt input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
  .pm-opt:has(input:checked){box-shadow:inset 0 0 0 2px #FFD23F;background:rgba(255,210,63,.08)}
  .pm-opt:has(input:focus-visible){outline:3px solid #FFD23F;outline-offset:3px}
  .pm-op{font:900 18px var(--font-ui);white-space:nowrap}
  .pm-go{display:flex;justify-content:center;align-items:center;width:100%;min-height:56px;border:0;border-radius:16px;background:#FFD23F;color:#0B1A33;font:900 18px var(--font-ui);cursor:pointer;margin-top:4px}
  .pm-go:focus-visible{outline:3px solid #fff;outline-offset:3px}
  .pm-buy .pp-msg{margin:0;font:800 14px var(--font-ui);color:#fff}
  .pm-buy .pp-msg:empty{display:none}
  .pm-trust{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;font:700 14px/1.4 var(--font-ui);color:#C9D3E8}
  .pm-trust li{display:flex;gap:10px}
  .pm-trust li::before{content:"\\2713";color:#FFD23F;font-weight:900}
  .pm-free{margin:auto 0 0;padding-top:14px;border-top:1px dashed rgba(255,255,255,.25);font:700 14px/1.5 var(--font-ui);color:#C9D3E8}
  .pm-free a{color:#fff;font-weight:900}
  .pp-faq{display:block}
  .pp-faq .sp-h2{margin:0 0 18px}
  .pp-faq .sp-qa{display:block;columns:2;column-gap:12px}
  .pp-faq .sp-qa details{break-inside:avoid;margin:0 0 10px}
  .pp-rules p{color:var(--muted);margin:0 0 12px;max-width:40em}
  .pp-rules a{color:var(--accent-text)}
  .pp-faq-more{margin:8px 0 0;color:var(--muted);font-size:15px}
  .pp-faq-more a{color:var(--accent-text)}
  .pp-faq-more b{color:var(--ink);font-weight:800;user-select:all}
  .pm-teach{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 22px;border-radius:18px;background:var(--white);box-shadow:0 0 0 1px var(--line);font:700 15px var(--font-ui);color:var(--ink)}
  .pm-teach a{font-weight:900;color:var(--accent-text)}
  .pm-mob{display:none}
  @media (max-width:860px){.pp-faq .sp-qa{columns:1}}
  @media (min-width:761px) and (max-width:1080px){
    .pm-groups{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px}
    .pm-group.two{grid-column:1/-1}
    .pm-group.two .pm-names{columns:4;column-gap:12px}
  }
  @media (max-width:760px){
    .pm{gap:28px;padding-top:16px}
    .pm-offer{display:block;border-radius:16px;line-height:1.5}
    .pm-js .pm-head{flex-direction:column;align-items:stretch;gap:14px;padding:20px 18px 0;border-bottom:0}
    .pm-chg{justify-content:space-between}
    .pm-list{padding:14px 18px 22px;background:none;border-bottom:0}
    .pm-js .pm-find{width:auto}
    .pm-groups{flex-direction:column;align-items:stretch;gap:16px}
    .pm-group,.pm-group.s,.pm-group.two{flex:none}
    .pm-names,.pm-group.two .pm-names{display:grid;grid-template-columns:1fr 1fr;column-gap:6px;columns:auto}
    .pm-names a{min-height:44px;height:100%;font-size:15px}
    .pm-js .pm-box.open .pm-cards{display:none}
    .pm-card{grid-template-columns:minmax(0,1fr)}
    .pm-cmp{padding:22px 18px}
    .pm-js .pm-cmp{padding:12px 18px 22px}
    .pm-js .pm-card{scroll-margin-top:calc(var(--chrome-row1-h) + 132px)}
    .pm-cmp-h img{width:72px;height:36px}
    .pm-cmp-h h2{font-size:22px}
    .pm-t .f{display:none}
    .pm-t tbody th,.pm-js .pm-t tbody th{width:auto}
    .pm-buy{padding:22px 18px}
    .pm-price{font-size:44px}
    .pm-teach{flex-direction:column;align-items:flex-start}
    .pm-mob{position:fixed;left:0;right:0;bottom:0;z-index:40;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:var(--panel);color:#fff;box-shadow:0 -6px 20px rgba(11,26,51,.2)}
    .pm-mob.on{display:flex}
    .pm-mob b{font:900 20px var(--font-ui)}.pm-mob small{display:block;font:700 12px var(--font-ui);color:#C9D3E8}
    .pm-mob button{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border:0;border-radius:14px;background:#FFD23F;color:#0B1A33;font:900 16px var(--font-ui)}
  }
</style>
<script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/')}
</script>
</head>
<body class="sp-page">
<!-- The shared site header (site-chrome.js renders it from data-site-header),
     with its own skip link like the other pages outside a course. -->
<a class="skip-link" href="#main">Skip to content</a>
<header id="site-header" data-site-header>
  <div class="site-header__inner">
    <span class="site-header__brand-row"><a class="site-header__brand" href="/" aria-label="LevlPrep home"><span class="brand-mark" aria-hidden="true">+</span><span class="brand-text">LevlPrep</span></a></span>
  </div>
</header>

<div class="xshell" id="main" role="main" data-skip-target tabindex="-1">
<div class="pm">
  <section class="pm-top" aria-labelledby="ppTitle"><div><h1 id="ppTitle">Free to learn. <span>Pay once</span> for more.</h1><p>Every note stays free in every course. Premium is one payment for one course, and it never renews.</p></div>
    ${founding ? `<p class="pm-offer" data-founding-until="${founding.until}">Founding price: <b>${FOUNDING.off}% off every pass</b> until ${esc(dayMonthUS(founding.until))}</p>` : ''}</section>

  <div class="pm-box" id="pmBox">
    <div class="pm-head"><div class="pm-cmp-h"><img id="pmHeadI" src="assets/covers/thumb/${SALE[0]}.svg" alt="" width="640" height="320" decoding="async"><h2 id="pmHeadN" aria-live="polite">${esc(COURSES[SALE[0]].name)}</h2></div><button type="button" class="pm-chg" id="pmChg" aria-expanded="false" aria-controls="pmList"><span>Change course</span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>
    <nav class="pm-list" id="pmList" aria-label="Courses">
      <div class="pm-find"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><input type="text" id="pmFind" aria-label="Find a course" placeholder="Find a course" autocomplete="off" spellcheck="false"></div>
      <div class="pm-groups">
${pickGroups()}
      </div>
      <p class="pm-none" id="pmNone" role="status" hidden>No course by that name.</p>
    </nav>
    <div class="pm-cards" id="courses">
${SALE.map((k) => cardSection(k)).join('\n')}
    </div>
  </div>

  <section class="sp-faq pp-faq" aria-labelledby="ppRules">
    <h2 class="sp-h2" id="ppRules">Questions <span>before you buy</span></h2>
    <div class="sp-qa pp-rules">
      <details class="sp-box"><summary>What stays free?</summary><p>${esc(FREE_SENTENCE)}</p></details>
      <details class="sp-box"><summary>Is this a subscription?</summary><p>No. One payment, and the pass ends on its own. Prices are in US dollars; any sales tax or VAT is shown before you pay.</p></details>
      <details class="sp-box"><summary>Do I need an account?</summary><p>Only to buy, so the pass follows you to every device. Everything free works without one.</p></details>
      <details class="sp-box"><summary>Can I get a refund?</summary><p>Yes, in full, within 7 days, from <a href="settings.html#prem">Settings</a>. Once per account.</p></details>
      <details class="sp-box"><summary>What happens when a pass ends?</summary><p>Your progress stays; only the Premium parts lock again. A second pass starts when the first one ends.${DATED.length ? ` A pass with an end date (${esc(listWords(DATED.map((k) => COURSES[k].name)))}) runs through that date <a href="terms.html#fixed-date">whenever it is bought</a>.` : ''}</p></details>
      <details class="sp-box"><summary>I&rsquo;m a teacher. Is there anything for my class?</summary><p>Yes: <a href="teach/">teacher classes</a> for every course: AP&reg; Biology through AP&reg; Human Geography (all twelve), EMT (NREMT), organic chemistry, anatomy and physiology, genetics, biochemistry, microbiology, cell and molecular biology, general chemistry, college physics, evolution, general biology, biostatistics, human physiology, ecology, immunology, calculus, introductory psychology, sociology, developmental psychology and nutrition. Students join with a code; you assign work and see where each student struggles. Once 5 students join, the class gets every Premium feature free for 30 days. Then Class Premium, $5 a student and never more than $99 a class, keeps you assigning; buy it in your class&rsquo;s Settings. For a bigger class or a purchase order, email hello@levlprep.com.</p></details>
      <details class="sp-box"><summary>I&rsquo;m under 18. Can I buy one?</summary><p>With a parent or guardian&rsquo;s permission; under 16, they should make the purchase.</p></details>
    </div>
    <p class="pp-faq-more">Every detail is in the <a href="terms.html#premium">terms</a>. Something else? Email <b>hello@levlprep.com</b>.</p>
  </section>
  <p class="pm-teach"><span><b>Teaching a class?</b> Teacher classes in every course: free for 30 days, then $5 a student.</span><a href="teach/">For teachers &rarr;</a></p>
</div>
</div>
<div class="pm-mob" id="pmMob" aria-hidden="true"><span><b id="pmMobP"></b><small id="pmMobS"></small></span><button type="button" id="pmMobGo" tabindex="-1">Unlock</button></div>
<div class="xshell narrow">
  <footer>
${MARK ? `    ${TM_HTML}
` : ''}    ${footerLinks('')}
  </footer>
</div>

<script>
// One course at a time (owner 2026-12-12): ?course= (a key or its folder), a #key link, the course page that
// linked here, else the course with the most XP on this device, else the first with the course list open.
(function(){
  var cards = [].slice.call(document.querySelectorAll('.pm-card')), chips = [].slice.call(document.querySelectorAll('[data-pick]'));
  if(!cards.length) return;
  document.documentElement.classList.add('pm-js');
  function byKey(k){ return k && document.getElementById(k); }
  var box = document.getElementById('pmBox'), chg = document.getElementById('pmChg'), list = document.getElementById('pmList'), find = document.getElementById('pmFind');
  function filter(){
    var v = find.value.trim().toLowerCase(), any = false;
    [].forEach.call(list.querySelectorAll('.pm-group'), function(g){
      var n = 0;
      [].forEach.call(g.querySelectorAll('li'), function(li){ li.hidden = !!v && li.getAttribute('data-find').indexOf(v) < 0; if(!li.hidden) n++; });
      g.hidden = !n; if(n) any = true;
    });
    document.getElementById('pmNone').hidden = any;
  }
  function open(yes){
    list.hidden = !yes; box.classList.toggle('open', yes);
    chg.setAttribute('aria-expanded', yes ? 'true' : 'false');
    chg.querySelector('span').textContent = yes ? 'Close' : 'Change course';
    find.value = ''; filter(); mob();
  }
  function pick(card){
    cards.forEach(function(c){ c.classList.toggle('on', c === card); });
    chips.forEach(function(a){ a.setAttribute('aria-current', a.getAttribute('data-pick') === card.id ? 'true' : 'false'); });
    document.getElementById('pmHeadN').textContent = card.querySelector('h2').textContent;
    document.getElementById('pmHeadI').src = card.querySelector('.pm-cmp-h img').getAttribute('src');
    mob();
  }
  var want = null, q = null, ref = '', h = location.hash.replace('#', '');
  try { q = new URLSearchParams(location.search).get('course'); } catch(e){}
  try { var r = new URL(document.referrer); if(r.origin === location.origin) ref = r.pathname; } catch(e){}
  cards.forEach(function(c){ var folder = c.getAttribute('data-path').split('/').join(''); if(!want && q && (q === c.id || q === folder)) want = c; });
  if(!want && h && byKey(h) && byKey(h).classList.contains('pm-card')) want = byKey(h);
  if(!want && ref) cards.forEach(function(c){ if(!want && ref.indexOf(c.getAttribute('data-path')) === 0) want = c; });
  if(!want){ try { var xp = JSON.parse(localStorage.getItem('hub_xp_v1') || 'null'), best = 0; if(xp && xp.subjects) cards.forEach(function(c){ var n = +xp.subjects[c.id] || 0; if(n > best){ best = n; want = c; } }); } catch(e){} }
  pick(want || cards[0]);
  chips.forEach(function(a){ a.addEventListener('click', function(e){
    e.preventDefault(); var c = byKey(a.getAttribute('data-pick')); if(!c) return;
    pick(c); open(false); chg.focus({ preventScroll: true });
    if(box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
    try { history.replaceState(null, '', '#' + c.id); } catch(x){}
  }); });
  chg.addEventListener('click', function(){ open(list.hidden); });
  find.addEventListener('input', filter);
  list.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ open(false); chg.focus(); } });
  // Phone: the price and Unlock stay at the bottom until the buy column is on screen.
  var bar = document.getElementById('pmMob'), seen = false;
  function on(){ return cards.filter(function(c){ return c.classList.contains('on'); })[0]; }
  function mob(){
    var c = on(); if(!bar || !c) return;
    var price = c.querySelector('.pm-opt input:checked'), pr = price ? price.closest('.pm-opt').querySelector('.pm-op') : c.querySelector('.pm-price');
    document.getElementById('pmMobP').textContent = pr ? [].filter.call(pr.querySelectorAll('span'), function(s){ return !s.hidden; }).map(function(s){ return s.textContent; })[0] || pr.textContent : '';
    document.getElementById('pmMobS').textContent = c.querySelector('h2').textContent + ' \u00b7 never renews';
    bar.classList.toggle('on', !seen && list.hidden);
  }
  open(!want);
  document.getElementById('pmMobGo').addEventListener('click', function(){ var c = on(); var b = c && c.querySelector('[data-premium-buy]'); if(b) b.click(); });
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ seen = es.some(function(e){ return e.isIntersecting && e.target.closest('.pm-card').classList.contains('on'); }); mob(); });
    cards.forEach(function(c){ io.observe(c.querySelector('.pm-buy')); });
  }
  document.addEventListener('change', function(e){ if(e.target && /^pp-pass-/.test(e.target.name || '')) setTimeout(mob, 0); });
})();
</script>
<script>
// The founding price ends on its date without a rebuild: after it, the
// founding parts hide and the full price shows.
(function(){
  var now = Date.now();
  [].forEach.call(document.querySelectorAll('[data-founding-until]'), function(el){
    if (now > Date.parse(el.getAttribute('data-founding-until') + 'T23:59:59Z')) el.hidden = true;
  });
  [].forEach.call(document.querySelectorAll('[data-founding-after]'), function(el){
    if (now > Date.parse(el.getAttribute('data-founding-after') + 'T23:59:59Z')) el.hidden = false;
  });
})();
</script>
<script>
// A course with two passes: the switch picks which one the button buys.
document.addEventListener('change', function(e){
  var r = e.target;
  if (!r || r.type !== 'radio' || !/^pp-pass-/.test(r.name)) return;
  var box = r.closest('.pp-body');
  box.querySelector('[data-premium-buy]').setAttribute('data-premium-buy', r.value);
  [].forEach.call(box.querySelectorAll('[data-pp-for]'), function(el){ el.hidden = el.getAttribute('data-pp-for') !== r.value; });
});
</script>
<script>
// Each pass's price per day, from premium.js once it has loaded (a dated pass
// counts the days it has left, so this cannot be written at build time).
document.addEventListener('DOMContentLoaded', function(){
  var P = window.LevlPremium;
  if (!P || !P.perDay) return;
  [].forEach.call(document.querySelectorAll('.pp-day[data-pass]'), function(el){ el.textContent = P.perDay(el.getAttribute('data-pass')); });
});
</script>
<script src="assets/errors.js" defer></script>
<script src="assets/account.js" defer></script>
<script src="assets/premium.js" defer></script>
<script src="assets/hub-progress.js" defer></script>
<script src="assets/site-chrome.js" defer></script>
</body>
</html>
`;
}

put('premium.html', premiumPage());

/* ---- 2. the hub ------------------------------------------------------------ */

function hubPricing() {
  /* Free beside Premium, one card (owner 2026-12-22, docs/two-homes.md; before it the .home-pair card of 2026-11-08).
     Still the one short mention of the free/Premium story on the homepage (consistency audit 2026-11, D9); the full
     story lives on premium.html. No struck-through price (FTC 16 CFR 233): the founding price with the full price and
     the day it starts, then the full price alone once it has. */
  const low = (ks) => Math.min(...ks.map((k) => lowest(COURSES[k]).price));
  const ap = SALE.filter((k) => COURSES[k].name.startsWith('AP')), rest = SALE.filter((k) => !ap.includes(k));
  const uneven = (ks) => (new Set(ks.map((k) => lowest(COURSES[k]).price)).size > 1 || ks.some((k) => COURSES[k].passes.length > 1) ? '+' : '');
  const from = founding ? dayAfterUS(founding.until).replace(/,.*/, '').replace(/^([A-Z][a-z]{2})[a-z]*/, '$1') : '';
  const price = (name, ks) => {
    const p = low(ks), plus = uneven(ks);
    return `<div><strong>${name}</strong>${founding
      ? `<span data-founding-until="${founding.until}"><b>${money(foundingPrice(p))}${plus}</b>${money(p)}${plus} from ${from}</span><span data-founding-after="${founding.until}" hidden><b>${money(p)}${plus}</b></span>`
      : `<b>${money(p)}${plus}</b>`}</div>`;
  };
  return `  <h2 class="sec-h">Free to learn. <span>Pay once for more.</span></h2>
  <section class="duo" aria-label="Free and Premium">
    <div>
      <h3>Free</h3>
      <ul><li>All notes, forever</li><li>15 questions a day</li><li>One full exam</li></ul>
      <a class="btn-ghost" href="#subjects">Pick your course</a>
    </div>
    <div class="pm">
      <h3>Premium</h3>
      <div class="two">
        <ul><li>Unlimited questions</li><li>Every exam</li><li>Every lesson</li></ul>
        <div class="pr">${price('AP® Courses', ap)}${price('College, EMT', rest)}</div>
      </div>
      <a class="btn-gold" href="premium.html">Try Premium free for 3 days</a>
      <p class="sure">No card for the trial. Never renews. Refund within 7 days.</p>
    </div>
  </section>
<script>(function(){var n=Date.now();[].forEach.call(document.querySelectorAll('[data-founding-until],[data-founding-after]'),function(e){var u=e.getAttribute('data-founding-until'),a=e.getAttribute('data-founding-after');if(u&&n>Date.parse(u+'T23:59:59Z'))e.hidden=true;if(a&&n>Date.parse(a+'T23:59:59Z'))e.hidden=false;});})();</script>`;
}

/* The hub's three questions (site audit 2026-10, SEO: "No FAQ (affiliation,
   price, is it free)"). Shown on the page and given as FAQPage structured
   data; both come from here, the prices from premium.js. The founding price
   is left out: it expires on a date, and the block above states it and hides
   it once it has. */
const AFFILIATION = MARK
  ? `No. LevlPrep is an independent study aid. It is not affiliated with or endorsed by the National Registry of Emergency Medical Technicians (NREMT), ATI, OpenStax, the College Board or any university. ${DISCLAIMER}`
  : 'No. LevlPrep is an independent study aid. It is not affiliated with or endorsed by the National Registry of Emergency Medical Technicians (NREMT), ATI, OpenStax or any university.';
const passWords = (p) => (p.until ? `for a pass valid through ${longDate(p.until)}`
  : /^(semester|full year)/i.test(p.label) ? `a ${p.label[0].toLowerCase()}${p.label.slice(1)}` : `for ${p.label}`);
const passList = (k) => COURSES[k].passes.map((p) => `${money(p.price)} ${passWords(p)}`).join(' or ');
const PRICE = `Premium is a one-time pass per course, with no subscription: ${SALE.map((k) => `${COURSES[k].name}, ${passList(k)}`).join('; ')}. Prices are in US dollars.`;
/* On the page the price answer is one line plus the link (polish 2026-10-17,
   A7); the structured data keeps every price. */
const PRICE_SHORT = `A one-time pass for one course, from ${money(LOW)} to ${money(HIGH)} in US dollars, with no subscription.`;
const FAQ = [
  ['Is LevlPrep free?', FREE_SENTENCE],
  ['How much does Premium cost?', PRICE],
  [MARK ? 'Is LevlPrep affiliated with the NREMT or the College Board?' : 'Is LevlPrep affiliated with the NREMT?', AFFILIATION],
];


/* Who makes this, how the questions are written and what changes, folded into the FAQ instead of a row of
   cards under it (Olivier, 2026-10-26). They carry links, so they are written as HTML and stay out of the
   FAQPage data. */
/* Homepage questions (owner 2026-12-22, docs/two-homes.md): only what the page has not already said. The founder line
   above answers who makes it, the price card what it costs. */
const HOME_QA = [
  ['Do I need an account?', 'No, you can start practicing without one. A free account keeps your progress on every device and starts your 3 days of Premium.'],
  ['How are the questions written?', 'Each one is original and written for LevlPrep, with an explanation for every answer choice. NREMT questions follow current national guidelines and the Registry&rsquo;s 2025 exam outline; every other question follows the lesson that teaches it. <a href="sources.html">Sources and checks</a>.'],
  ['What happens when a pass ends?', 'Your progress stays. Only the Premium parts lock again.'],
  [esc(FAQ[2][0]), esc(FAQ[2][1])],
];

function hubFaq() {
  const item = ([q, a]) => `      <details class="faq-item"><summary>${q}</summary>
      <p>${a}</p></details>`;
  return `  <section class="home-faq" aria-labelledby="home-faq-h">
    <h2 id="home-faq-h">Questions</h2>
    <div class="hub-faq">
${HOME_QA.map(item).join('\n')}
    </div>
    <p class="faq-more">Something else? Email <b>hello@levlprep.com</b>.</p>
  </section>`;
}

function hubLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'LevlPrep', url: `${ORIGIN}/`,
        // Raster, 112 px or more: Google does not take an SVG logo (audit 2026-10).
        logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/icon-512.png`, width: 512, height: 512 },
        description: `Exam prep tools and interactive courses. ${FREE_SENTENCE} No ads.`,
        // Who runs it and how to reach them, as terms.html and privacy.html say.
        founder: { '@type': 'Person', name: 'Olivier Testa' },
        // The official channels, listed on about.html too.
        sameAs: ['https://www.youtube.com/@levlprep', 'https://www.tiktok.com/@levl.prep'],
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_EMAIL, url: `${ORIGIN}/terms.html` },
      },
      { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: 'LevlPrep', url: `${ORIGIN}/`, publisher: { '@id': `${ORIGIN}/#org` }, inLanguage: 'en' },
      {
        '@type': 'FAQPage', '@id': `${ORIGIN}/#faq`,
        // The questions the page shows, as it shows them (links dropped).
        mainEntity: HOME_QA.map((qa) => qa.map((t) => t.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&'))).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'ItemList', name: 'Courses and exam prep on LevlPrep',
        itemListElement: ORDER.map((k, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: { '@type': 'Course', '@id': `${ORIGIN}${COURSE_URL[k]}#course`, name: COURSES[k].name, url: `${ORIGIN}${COURSE_URL[k]}`,
            description: `${COURSES[k].name}, free to start.`, provider: { '@id': `${ORIGIN}/#org` }, offers: courseOffers(k) },
        })),
      },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld).replace(/<\//g, '<\\/')}\n</script>`;
}

/* The homepage course cards (site redesign 2026-10, docs/site-redesign.md):
   each course's own cover art (assets/covers/<key>.svg, never a video
   thumbnail) with its two-tone title and handwritten line, then the name, a
   badge and one line. The three complete courses are typed in index.html in
   the same shape; the AP® cards come from here, counted from what is
   published, never typed. "N published topics", not "N topics": check-site
   reads "N topics" on the hub as the ochem curriculum's count. */
export function courseCard({ href, tint, cover, t1, t2, hand, name, tag, line }) {
  return `        <a class="ccard" href="${href}" data-tint="${tint}">
          <span class="cover" data-cover="${cover}"><img src="assets/covers/${cover}.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><span class="cv-t"><b>${t1}<span>${t2}</span></b><em>${hand}</em></span></span>
          <span class="cmeta"><span class="cname">${name}</span><span class="tag${tag === 'Beta' ? ' tag--beta' : ''}">${tag}</span></span>
        </a>`;
}
const published = (all, topics, rest) => (all ? `All ${fmt(topics)} published topics, ${rest}.` : `${fmt(topics)} published topic${topics === 1 ? '' : 's'} so far, ${rest}.`);
const apCard = (o) => courseCard({ tag: 'Free to start', t1: 'AP®', ...o });
function hubBioCard() {
  return apCard({ href: 'bio/', tint: 'bio', cover: 'apbio', t2: 'Biology', hand: 'every unit, data questions', name: 'AP® Biology',
    line: published(BIO_ALL, N.apbioTopics, 'with data-heavy practice like the real exam') });
}
function hubChemCard() {
  return apCard({ href: 'chem/', tint: 'apchem', cover: 'apchem', t2: 'Chemistry', hand: 'units and sig figs, checked', name: 'AP® Chemistry',
    line: published(CHEM_ALL, N.apchemTopics, 'with units and significant figures checked') });
}
function hubPhysCard() {
  return apCard({ href: 'physics/', tint: 'apphys', cover: 'apphys', t2: 'Physics 1', hand: 'force by force', name: 'AP® Physics 1',
    line: published(PHYS_ALL, N.apphysTopics, 'with free-body diagrams graded force by force') });
}
function hubCalcCard() {
  return apCard({ href: 'calculus/', tint: 'apcalc', cover: 'apcalc', t2: 'Calculus AB', hand: 'typed like real math', name: 'AP® Calculus AB',
    line: published(CALC_ALL, N.apcalcTopics, 'with answers you type as expressions') });
}
function hubStatCard() {
  return apCard({ href: 'statistics/', tint: 'apstat', cover: 'apstat', t2: 'Statistics', hand: 'conclusions in context', name: 'AP® Statistics',
    line: published(STAT_ALL, N.apstatTopics, 'with conclusions checked in context') });
}
function hubEnvCard() {
  return apCard({ href: 'environmental-science/', tint: 'apenv', cover: 'apenv', t1: 'AP®', t2: 'Environ&shy;mental Science', hand: 'every calculation, with units', name: 'AP® Environmental Science',
    line: published(ENV_ALL, N.apenvTopics, 'with every calculation drilled with units') });
}
function hubCbcCard() {
  return apCard({ href: 'calculus-bc/', tint: 'apcalcbc', cover: 'apcalcbc', t2: 'Calculus BC', hand: 'every AB topic, then series', name: 'AP® Calculus BC',
    line: published(CBC_ALL, N.apcalcbcTopics, 'with intervals of convergence graded endpoint by endpoint') });
}
function hubPsyCard() {
  return apCard({ href: 'psychology/', tint: 'appsych', cover: 'appsych', t2: 'Psychology', hand: 'every concept, applied', name: 'AP® Psychology',
    line: published(PSY_ALL, N.appsychTopics, 'with every concept applied to a situation') });
}
function hubMacCard() {
  return apCard({ href: 'macroeconomics/', tint: 'apmacro', cover: 'apmacro', t2: 'Macro&shy;economics', hand: 'every graph, every shift', name: 'AP® Macroeconomics',
    line: published(MAC_ALL, N.apmacroTopics, 'with every graph you shift and label by hand') });
}
function hubMicCard() {
  return apCard({ href: 'microeconomics/', tint: 'apmicro', cover: 'apmicro', t2: 'Micro&shy;economics', hand: 'every curve, every area', name: 'AP® Microeconomics',
    line: published(MIC_ALL, N.apmicroTopics, 'with every graph you draw, shift and shade by hand') });
}
function hubHugCard() {
  return apCard({ href: 'human-geography/', tint: 'aphug', cover: 'aphug', t2: 'Human Geography', hand: 'every model, every scale', name: 'AP® Human Geography',
    line: published(HUG_ALL, N.aphugTopics, 'with every model built by hand') });
}
// Genetics is a college course: its card sits with Organic Chemistry's and A&P's, without the AP® line.
function hubGeneticsCard() {
  return `        <a class="ccard" href="genetics/" data-tint="genetics">
          <span class="cover" data-cover="genetics"><img src="assets/covers/genetics.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><span class="cv-t"><b>College<span>Genetics</span></b><em>work every cross yourself</em></span></span>
          <span class="cmeta"><span class="cname">Genetics</span><span class="tag">Free to start</span></span>
        </a>`;
}
function hubCollegeCard(c) {
  return `        <a class="ccard" href="${c.key}/" data-tint="${c.key}">
          <span class="cover" data-cover="${c.key}"><img src="assets/covers/${c.key}.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><span class="cv-t"><b>College<span>${c.t || c.name}</span></b><em>${c.hand}</em></span></span>
          <span class="cmeta"><span class="cname">${c.name}</span><span class="tag">Free to start</span></span>
        </a>`;
}
function hubPcalcCard() {
  return apCard({ href: 'precalculus/', tint: 'apprecalc', cover: 'apprecalc', t2: 'Precalculus', hand: 'see every function move', name: 'AP® Precalculus',
    line: published(PCALC_ALL, N.apprecalcTopics, 'with every function you can drag and watch') });
}

{
  const rel = 'index.html';
  let src = readFileSync(join(ROOT, rel), 'utf8');
  src = between(src, '<!-- pricing:start -->', '<!-- pricing:end -->', hubPricing(), rel);
  src = between(src, '<!-- faq:start -->', '<!-- faq:end -->', hubFaq(), rel);
  src = between(src, '<!-- hub-bio:start -->', '<!-- hub-bio:end -->', BIO ? hubBioCard() : '', rel);
  src = between(src, '<!-- hub-chem:start -->', '<!-- hub-chem:end -->', CHEM ? hubChemCard() : '', rel);
  src = between(src, '<!-- hub-phys:start -->', '<!-- hub-phys:end -->', PHYS ? hubPhysCard() : '', rel);
  src = between(src, '<!-- hub-calc:start -->', '<!-- hub-calc:end -->', CALC ? hubCalcCard() : '', rel);
  src = between(src, '<!-- hub-stat:start -->', '<!-- hub-stat:end -->', STAT ? hubStatCard() : '', rel);
  src = between(src, '<!-- hub-env:start -->', '<!-- hub-env:end -->', ENV ? hubEnvCard() : '', rel);
  src = between(src, '<!-- hub-psy:start -->', '<!-- hub-psy:end -->', PSY ? hubPsyCard() : '', rel);
  src = between(src, '<!-- hub-pcalc:start -->', '<!-- hub-pcalc:end -->', PCALC ? hubPcalcCard() : '', rel);
  src = between(src, '<!-- hub-cbc:start -->', '<!-- hub-cbc:end -->', CBC ? hubCbcCard() : '', rel);
  src = between(src, '<!-- hub-mac:start -->', '<!-- hub-mac:end -->', MAC ? hubMacCard() : '', rel);
  src = between(src, '<!-- hub-mic:start -->', '<!-- hub-mic:end -->', MIC ? hubMicCard() : '', rel);
  src = between(src, '<!-- hub-genetics:start -->', '<!-- hub-genetics:end -->', GEN ? hubGeneticsCard() : '', rel);
  src = between(src, '<!-- hub-college:start -->', '<!-- hub-college:end -->', COLLEGE.map(hubCollegeCard).join('\n'), rel);
  src = between(src, '<!-- hub-hug:start -->', '<!-- hub-hug:end -->', HUG ? hubHugCard() : '', rel);
  /* The hero's course count (owner, 2026-10-12: it said "Three courses" with
     five live): every open course, from the registry. */
  const word = (NUMBER_WORDS[OPEN.length] || String(OPEN.length));
  /* The try one question was removed (owner 2026-11-04: clutter); the hero shows a path preview instead,
     written in index.html, and assets/home-try.js is gone. */
  /* The desktop facts row (polish 2026-10-17, A2): course-neutral, counted
     from every open course's bank, never typed. AP® Calculus BC counts only its
     own questions: its bank also serves AB's, which apcalc already counts. */
  const BANK = { nremt: N.nremt, ochem: N.ochem, anp: N.anp, apbio: N.apbio, apchem: N.apchem, apphys: N.apphys, apcalc: N.apcalc, apstat: N.apstat, apenv: N.apenv, appsych: N.appsych, apprecalc: N.apprecalc, apcalcbc: N.apcalcbcOwn, apmacro: N.apmacro, apmicro: N.apmicro, aphug: N.aphug, genetics: N.genetics, biochemistry: N.biochemistry, microbiology: N.microbiology, cellbiology: N.cellbiology, generalchemistry: N.generalchemistry, collegephysics: N.collegephysics, evolution: N.evolution, generalbiology: N.generalbiology, biostatistics: N.biostatistics, humanphysiology: N.humanphysiology, ecology: N.ecology, immunology: N.immunology, collegecalculus: N.collegecalculus, intropsychology: N.intropsychology, sociology: N.sociology, developmentalpsychology: N.developmentalpsychology, nutrition: N.nutrition };
  const allQ = OPEN.reduce((n, c) => n + (BANK[c.key] || 0), 0);
  /* The facts strip under the hero is gone (owner comment 2026-11-02: clutter, it repeated the pill and the
     Free box); the question total sits in the one line under the headline (owner 2026-12-22). */
  src = between(src, '<!-- hero-facts:start -->', '<!-- hero-facts:end -->',
    `    <p class="fx">${fmt(allQ)} questions, every answer explained. No account to start.</p>`, rel);
  const m = src.indexOf('<!-- levlprep-structured-data -->');
  if (m === -1) throw new Error('index.html: no <!-- levlprep-structured-data --> marker');
  const s0 = src.indexOf('<script type="application/ld+json">', m);
  const s1 = src.indexOf('</script>', s0) + '</script>'.length;
  src = src.slice(0, s0) + hubLd() + src.slice(s1);
  put(rel, src);
}

/* ---- 2b. terms.html#fixed-date: every pass that runs through a date ------- */

{
  const rel = 'terms.html';
  const src = readFileSync(join(ROOT, rel), 'utf8');
  const until = DATED.length ? COURSES[DATED[0]].passes.find((p) => p.until).until : null;
  if (DATED.some((k) => COURSES[k].passes.find((p) => p.until).until !== until)) throw new Error('terms.html#fixed-date: the dated passes end on different days; write the paragraph per course');
  const names = listWords(DATED.map((k) => COURSES[k].name));
  const one = DATED.length === 1;
  const para = DATED.length
    ? `        <p id="fixed-date"><strong>Passes with an end date:</strong> most passes run for a number of days from when they start. ${one ? `The ${esc(names)} pass instead runs` : `The ${esc(names)} passes instead run`} through a date (${new Date(until + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}, the end of the 2027 exam season) whenever you buy ${one ? 'it' : 'one'}, never ending sooner; bought while another pass for the same course or a free month is running, it starts when that one ends and still runs through the date (at least a day). ${one ? 'It is' : 'They are'} not sold after that date.</p>`
    : '';
  put(rel, between(src, '<!-- fixed-date:start -->', '<!-- fixed-date:end -->', para, rel));
}

/* ---- 3. counts in premium.js ------------------------------------------------ */

{
  const rel = 'assets/premium.js';
  const src = readFileSync(join(ROOT, rel), 'utf8');
  const out = src.replace(/(The full )[\d,]+(-question bank[^\n]*\/\/ count:)(nremt|ochem|anp)/g,
    (_, a, b, k) => `${a}${fmt(N[k])}${b}${k}`);
  // AP® Biology and AP® Chemistry state no count while their banks grow unit by unit.
  for (const k of ORDER.filter((x) => x !== 'apbio' && x !== 'apchem' && x !== 'apphys' && x !== 'apcalc' && x !== 'apstat' && x !== 'apenv' && x !== 'appsych' && x !== 'apprecalc' && x !== 'apcalcbc' && x !== 'apmacro' && x !== 'apmicro' && x !== 'aphug' && x !== 'genetics' && !COLLEGE.some((c) => c.key === x))) if (!out.includes(`// count:${k}`)) throw new Error(`${rel}: no line marked // count:${k}`);
  put(rel, out);
}

/* ---- 4. manifests ------------------------------------------------------------ */

/* Manifests never carry the AP® mark (docs/apbio-spec.md, "Trademark": no
   "AP" in meta tags or ad copy, and an install name is both): AP® Biology's
   app is "Biology". */
const MANIFEST_NAMES = { nremt: 'NREMT-EMT exam prep', ochem: 'Organic Chemistry', anp: 'Anatomy & Physiology', apbio: 'Biology', apchem: 'Chemistry', apphys: 'Physics', apcalc: 'Calculus AB', apstat: 'Statistics', apenv: 'Environmental Science', apcalcbc: 'Calculus BC', appsych: 'Psychology', apprecalc: 'Precalculus', apmacro: 'Macroeconomics', apmicro: 'Microeconomics' , aphug: 'Human Geography', genetics: 'Genetics', biochemistry: 'Biochemistry', microbiology: 'Microbiology', cellbiology: 'Cell and Molecular Biology', generalchemistry: 'General Chemistry', collegephysics: 'College Physics', evolution: 'Evolution', generalbiology: 'General Biology', biostatistics: 'Biostatistics', humanphysiology: 'Human Physiology', ecology: 'Ecology', immunology: 'Immunology', collegecalculus: 'Calculus', intropsychology: 'Introductory Psychology', sociology: 'Sociology', developmentalpsychology: 'Developmental Psychology', nutrition: 'Nutrition' };
const MANIFESTS = {
  'manifest.json': {
    name: 'LevlPrep — NREMT-EMT, Organic Chemistry and A&P study tools',
    short_name: 'LevlPrep',
    description: `${NUMBER_WORDS[ORDER.length] || ORDER.length} courses, one login: ${listWords(ORDER.map((k) => MANIFEST_NAMES[k]))}. ${FREE_SENTENCE} Works offline.`,
  },
  'bio/manifest.json': {
    name: 'LevlPrep — Biology',
    short_name: 'LevlPrep Bio',
    description: `Biology on the 2025 course framework, in its order, for the May exam: every notes page is free forever and Units 1 and 2 are fully interactive, with every skills lesson; Premium adds unlimited practice, the FRQs, practice exams, every simulator and every lesson.`,
  },
  'chem/manifest.json': {
    name: 'LevlPrep — Chemistry',
    short_name: 'LevlPrep Chem',
    description: `Chemistry on the 2024 course framework, in its order, for the May exam: every notes page is free forever and Units 1 and 2 are fully interactive, with the math refresher; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'physics/manifest.json': {
    name: 'LevlPrep — Physics',
    short_name: 'LevlPrep Physics',
    description: `Physics 1 on the 2024-25 course framework, in its order, for the May exam: every notes page is free forever and Units 1 and 2 are fully interactive, with the math you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'calculus/manifest.json': {
    name: 'LevlPrep — Calculus',
    short_name: 'LevlPrep Calculus',
    description: `Calculus AB on the course framework, in its order, for the May exam: every notes page is free forever and Units 1 and 2 are fully interactive, with the math you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'statistics/manifest.json': {
    name: 'LevlPrep Statistics',
    short_name: 'LevlPrep Statistics',
    description: `Statistics on the revised course framework, in its order, for the May 2027 exam: every notes page is free forever and Unit 1 is fully interactive, with the math you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'environmental-science/manifest.json': {
    name: 'LevlPrep Environmental Science',
    short_name: 'LevlPrep Env Science',
    description: `Environmental Science on the course framework, in its order, for the May 2027 exam: every notes page is free forever and Units 1 and 2 are fully interactive, with the math you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'calculus-bc/manifest.json': {
    name: 'LevlPrep Calculus BC',
    short_name: 'LevlPrep Calculus BC',
    description: `Calculus BC on the course framework, in its order, for the May 2027 exam: every Calculus AB topic plus parametric, polar and series, every notes page free forever and Units 1 and 2 fully interactive; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'psychology/manifest.json': {
    name: 'LevlPrep Psychology',
    short_name: 'LevlPrep Psychology',
    description: `Psychology on the course framework, in its order, for the May 2027 exam: every notes page is free forever and Unit 1 is fully interactive, with the research skills you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'macroeconomics/manifest.json': {
    name: 'LevlPrep Macroeconomics',
    short_name: 'LevlPrep Macro',
    description: `Macroeconomics on the course framework, in its order, for the May 2027 exam: every notes page is free forever and Units 1 and 2 are fully interactive, with the graph skills you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'microeconomics/manifest.json': {
    name: 'LevlPrep Microeconomics',
    short_name: 'LevlPrep Micro',
    description: `Microeconomics on the course framework, in its order, for the May 2027 exam: every notes page is free forever and Unit 1 is fully interactive, with the graph skills you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'human-geography/manifest.json': {
    name: 'LevlPrep Human Geography',
    short_name: 'LevlPrep Geography',
    description: `Human geography on the course framework, in its order, for the May 2027 exam: every notes page is free forever and the skills chapter and Unit 1 are fully interactive; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  // Its hub card and 404 card sit between the hub-genetics and nf-genetics markers.
  'genetics/manifest.json': {
    name: 'LevlPrep Genetics',
    short_name: 'LevlPrep Genetics',
    description: `College genetics from Mendel to genomes: every notes page is free forever and the first two chapters are fully interactive; Premium adds unlimited practice, exams, written problems, every tool and every lesson.`,
  },
  'biochemistry/manifest.json': {
    name: 'LevlPrep Biochemistry',
    short_name: 'LevlPrep Biochem',
    description: `College biochemistry in 18 chapters, from water and pH to enzymes and metabolism, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'microbiology/manifest.json': {
    name: 'LevlPrep Microbiology',
    short_name: 'LevlPrep Micro',
    description: `College microbiology in 14 chapters, from cells and viruses to immunity and infections, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'cellbiology/manifest.json': {
    name: 'LevlPrep Cell and Molecular Biology',
    short_name: 'LevlPrep Cell Bio',
    description: `College cell and molecular biology in 16 chapters, from DNA and proteins to signaling and cancer, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'generalchemistry/manifest.json': {
    name: 'LevlPrep General Chemistry',
    short_name: 'LevlPrep Gen Chem',
    description: `General Chemistry 1 and 2 in 22 chapters, from atoms and moles to equilibrium, buffers and electrochemistry, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'collegephysics/manifest.json': {
    name: 'LevlPrep College Physics',
    short_name: 'LevlPrep Physics',
    description: `College Physics 1 and 2, algebra based, in 26 chapters, from motion and forces to circuits, light and atoms, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'evolution/manifest.json': {
    name: 'LevlPrep Evolution',
    short_name: 'LevlPrep Evolution',
    description: `College evolution in 15 chapters, from natural selection and family trees to genetics, new species and human origins, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'generalbiology/manifest.json': {
    name: 'LevlPrep General Biology',
    short_name: 'LevlPrep Gen Bio',
    description: `General Biology 1 and 2 in 36 chapters, from atoms and cells to genetics, evolution, plants, animals and ecology, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'biostatistics/manifest.json': {
    name: 'LevlPrep Biostatistics',
    short_name: 'LevlPrep Biostats',
    description: `College biostatistics in 18 chapters, from describing data to tests, regression, survival and study design, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'humanphysiology/manifest.json': {
    name: 'LevlPrep Human Physiology',
    short_name: 'LevlPrep Physiology',
    description: `College human physiology in 22 chapters, from membranes and nerves to the heart, lungs, kidneys and hormones, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'ecology/manifest.json': {
    name: 'LevlPrep Ecology',
    short_name: 'LevlPrep Ecology',
    description: `College ecology in 19 chapters, from climate and populations to food webs, nutrient cycles and conservation, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'immunology/manifest.json': {
    name: 'LevlPrep Immunology',
    short_name: 'LevlPrep Immunology',
    description: `College immunology in 20 chapters, from innate defenses and antibodies to T cells, vaccines, allergy and cancer, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'collegecalculus/manifest.json': {
    name: 'LevlPrep Calculus',
    short_name: 'LevlPrep Calculus',
    description: `Calculus 1 and 2 in 21 chapters, from limits and derivatives to integrals, series and polar curves, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'intropsychology/manifest.json': {
    name: 'LevlPrep Introductory Psychology',
    short_name: 'LevlPrep Intro Psych',
    description: `College introductory psychology in 15 chapters, from research methods and the brain to memory, disorders and treatment, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'sociology/manifest.json': {
    name: 'LevlPrep Sociology',
    short_name: 'LevlPrep Sociology',
    description: `College sociology in 22 chapters, from theory and research to class, race, family, work and social change, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'developmentalpsychology/manifest.json': {
    name: 'LevlPrep Developmental Psychology',
    short_name: 'LevlPrep Dev Psych',
    description: `College developmental psychology in 20 chapters, from genes and prenatal growth to old age, dying and grief, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'nutrition/manifest.json': {
    name: 'LevlPrep Nutrition',
    short_name: 'LevlPrep Nutrition',
    description: `College nutrition in 19 chapters, from digestion and the nutrients to life stages, food safety and food systems, with free notes, lessons, practice, tests and interactive tools.`,
  },
  'precalculus/manifest.json': {
    name: 'LevlPrep Precalculus',
    short_name: 'LevlPrep Precalculus',
    description: `Precalculus on the course framework, in its order, for the May 2027 exam: every notes page is free forever and Unit 1 is fully interactive, with the algebra you need; Premium adds unlimited practice, the FRQs, practice exams, every trainer and every lesson.`,
  },
  'nremt/manifest.json': {
    name: 'LevlPrep — NREMT-EMT Practice Exam & Study Tools',
    short_name: 'LevlPrep NREMT',
    description: `NREMT-EMT prep, free to start: a ${fmt(N.nremt)}-question bank, timed exams, study notes, flashcards and mnemonics. The notes are free forever, with ${COURSES.nremt.dailyFree} practice questions a day, one timed and one adaptive exam free; Premium adds unlimited practice, exams and analytics.`,
  },
  'ochem/manifest.json': {
    name: 'LevlPrep — Organic Chemistry I & II',
    short_name: 'LevlPrep Ochem',
    description: `Organic Chemistry I and II in ${N.ochemChapters} chapters and ${N.ochemTopics} topics, with mechanisms you perform yourself and ${N.ochemTools} interactive tools. Every textbook page is free forever and the first ${COURSES.ochem.freeChapters.length} chapters are fully interactive; Premium adds unlimited practice, exams, every lesson and analytics.`,
  },
  'anatomy-physiology/manifest.json': {
    name: 'LevlPrep — Anatomy & Physiology',
    short_name: 'LevlPrep A&P',
    description: `Anatomy & Physiology in ${N.anpChapters} chapters that build in strict order. Every notes page is free forever and the ${COURSES.anp.freeChapters.length} Foundations chapters are fully interactive; Premium adds unlimited practice, exams, every lesson and analytics.`,
  },
};
for (const [rel, fields] of Object.entries(MANIFESTS)) {
  // Replace the three fields in place, so the icon lists keep their layout.
  let src = readFileSync(join(ROOT, rel), 'utf8');
  for (const [k, v] of Object.entries(fields)) {
    const re = new RegExp(`("${k}":\\s*)"(?:[^"\\\\]|\\\\.)*"`);
    if (!re.test(src)) throw new Error(`${rel}: no "${k}"`);
    src = src.replace(re, (_, a) => a + JSON.stringify(v));
  }
  JSON.parse(src);
  put(rel, src);
}

/* ---- 5. the 404 page --------------------------------------------------------- */

{
  const rel = '404.html';
  const src = readFileSync(join(ROOT, rel), 'utf8');
  const card = `    <a class="card nf-card" href="/ochem/"><img class="sp-cv" src="/assets/covers/ochem.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>Organic Chemistry</h2>
      <p>${N.ochemChapters} chapters and ${N.ochemTopics} topics, ${N.ochemMechanisms} mechanisms you perform yourself, and ${N.ochemTools} tools.</p>
    </a>`;
  let out = between(src, '<!-- nf-ochem:start -->', '<!-- nf-ochem:end -->', card, rel);
  const bio = `    <a class="card nf-card" href="/bio/"><img class="sp-cv" src="/assets/covers/apbio.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Biology</h2>
      <p>${BIO_ALL ? `All ${fmt(N.apbioTopics)} published topics` : `${fmt(N.apbioTopics)} published topic${N.apbioTopics === 1 ? '' : 's'} so far`}, in the order of the 2025 course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-bio:start -->', '<!-- nf-bio:end -->', BIO ? bio : '', rel);
  const chem = `    <a class="card nf-card" href="/chem/"><img class="sp-cv" src="/assets/covers/apchem.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Chemistry</h2>
      <p>${CHEM_ALL ? `All ${fmt(N.apchemTopics)} published topics` : `${fmt(N.apchemTopics)} published topic${N.apchemTopics === 1 ? '' : 's'} so far`}, in the order of the 2024 course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-chem:start -->', '<!-- nf-chem:end -->', CHEM ? chem : '', rel);
  const phys = `    <a class="card nf-card" href="/physics/"><img class="sp-cv" src="/assets/covers/apphys.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Physics 1</h2>
      <p>${PHYS_ALL ? `All ${fmt(N.apphysTopics)} published topics` : `${fmt(N.apphysTopics)} published topic${N.apphysTopics === 1 ? '' : 's'} so far`}, in the order of the 2024-25 course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-phys:start -->', '<!-- nf-phys:end -->', PHYS ? phys : '', rel);
  const calc = `    <a class="card nf-card" href="/calculus/"><img class="sp-cv" src="/assets/covers/apcalc.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Calculus AB</h2>
      <p>${CALC_ALL ? `All ${fmt(N.apcalcTopics)} published topics` : `${fmt(N.apcalcTopics)} published topic${N.apcalcTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-calc:start -->', '<!-- nf-calc:end -->', CALC ? calc : '', rel);
  const stat = `    <a class="card nf-card" href="/statistics/"><img class="sp-cv" src="/assets/covers/apstat.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Statistics</h2>
      <p>${STAT_ALL ? `All ${fmt(N.apstatTopics)} published topics` : `${fmt(N.apstatTopics)} published topic${N.apstatTopics === 1 ? '' : 's'} so far`}, in the order of the revised course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-stat:start -->', '<!-- nf-stat:end -->', STAT ? stat : '', rel);
  const env = `    <a class="card nf-card" href="/environmental-science/"><img class="sp-cv" src="/assets/covers/apenv.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Environmental Science</h2>
      <p>${ENV_ALL ? `All ${fmt(N.apenvTopics)} published topics` : `${fmt(N.apenvTopics)} published topic${N.apenvTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-env:start -->', '<!-- nf-env:end -->', ENV ? env : '', rel);
  const psy = `    <a class="card nf-card" href="/psychology/"><img class="sp-cv" src="/assets/covers/appsych.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Psychology</h2>
      <p>${PSY_ALL ? `All ${fmt(N.appsychTopics)} published topics` : `${fmt(N.appsychTopics)} published topic${N.appsychTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-psy:start -->', '<!-- nf-psy:end -->', PSY ? psy : '', rel);
  const pcalc = `    <a class="card nf-card" href="/precalculus/"><img class="sp-cv" src="/assets/covers/apprecalc.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Precalculus</h2>
      <p>${PCALC_ALL ? `All ${fmt(N.apprecalcTopics)} published topics` : `${fmt(N.apprecalcTopics)} published topic${N.apprecalcTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-pcalc:start -->', '<!-- nf-pcalc:end -->', PCALC ? pcalc : '', rel);
  const cbc = `    <a class="card nf-card" href="/calculus-bc/"><img class="sp-cv" src="/assets/covers/apcalcbc.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Calculus BC</h2>
      <p>${CBC_ALL ? `All ${fmt(N.apcalcbcTopics)} published topics` : `${fmt(N.apcalcbcTopics)} published topic${N.apcalcbcTopics === 1 ? '' : 's'} so far`}, every Calculus AB topic and every BC topic in the order of the course framework, with free notes for every one.</p>
    </a>`;
  out = between(out, '<!-- nf-cbc:start -->', '<!-- nf-cbc:end -->', CBC ? cbc : '', rel);
  const mac = `    <a class="card nf-card" href="/macroeconomics/"><img class="sp-cv" src="/assets/covers/apmacro.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Macroeconomics</h2>
      <p>${MAC_ALL ? `All ${fmt(N.apmacroTopics)} published topics` : `${fmt(N.apmacroTopics)} published topic${N.apmacroTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one and every graph to shift by hand.</p>
    </a>`;
  out = between(out, '<!-- nf-mac:start -->', '<!-- nf-mac:end -->', MAC ? mac : '', rel);
  const mic = `    <a class="card nf-card" href="/microeconomics/"><img class="sp-cv" src="/assets/covers/apmicro.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Microeconomics</h2>
      <p>${MIC_ALL ? `All ${fmt(N.apmicroTopics)} published topics` : `${fmt(N.apmicroTopics)} published topic${N.apmicroTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one and every graph to draw and shade by hand.</p>
    </a>`;
  out = between(out, '<!-- nf-mic:start -->', '<!-- nf-mic:end -->', MIC ? mic : '', rel);
  const hug = `    <a class="card nf-card" href="/human-geography/"><img class="sp-cv" src="/assets/covers/aphug.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>AP® Human Geography</h2>
      <p>${HUG_ALL ? `All ${fmt(N.aphugTopics)} published topics` : `${fmt(N.aphugTopics)} published topic${N.aphugTopics === 1 ? '' : 's'} so far`}, in the order of the course framework, with free notes for every one and every model built by hand.</p>
    </a>`;
  out = between(out, '<!-- nf-hug:start -->', '<!-- nf-hug:end -->', HUG ? hug : '', rel);
  const gen = `    <a class="card nf-card" href="/genetics/"><img class="sp-cv" src="/assets/covers/genetics.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>Genetics</h2>
      <p>College genetics in 12 chapters, from Mendel to gene regulation and populations, with free notes for every topic.</p>
    </a>`;
  out = between(out, '<!-- nf-genetics:start -->', '<!-- nf-genetics:end -->', GEN ? gen : '', rel);
  const college = COLLEGE.map((c) => `    <a class="card nf-card" href="/${c.key}/"><img class="sp-cv" src="/assets/covers/${c.key}.svg" alt="" width="640" height="320" loading="lazy" decoding="async">
      <h2>${c.name}</h2>
      <p>${c.line}</p>
    </a>`).join('\n');
  out = between(out, '<!-- nf-college:start -->', '<!-- nf-college:end -->', college, rel);
  put(rel, out);
}

if (check) {
  if (stale.length) {
    console.error(`build-pricing: stale (run node scripts/build-pricing.mjs):\n  ${stale.join('\n  ')}`);
    process.exit(1);
  }
  console.log('build-pricing: up to date');
} else {
  console.log(stale.length ? `build-pricing: wrote ${stale.join(', ')}` : 'build-pricing: nothing to change');
}
