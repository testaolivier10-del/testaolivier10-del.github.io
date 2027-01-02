/* The free/Premium facts every generator and site rule quotes, read from the
   one place they are written (audit 2026-10, workstream W2).

   assets/premium.js owns the split: COURSES (names, passes, prices, free and
   Premium lists, free chapters), FOUNDING (the founding-member discount) and
   GUARANTEE (Pass-or-extend's conditions). This reads those three object
   literals out of the file and evaluates them, so a page that shows a price
   or says what is free is generated from the same data the purchase dialog
   uses, and cannot drift from it.

   The counts (question banks, ochem chapters and topics) are counted from the
   data, never typed. */
import { byKey } from './courses.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const ORIGIN = 'https://levlprep.com';

/* The one sentence about what is free (owner's wording, 2026-10-02). Every
   page that sums up the split uses it; scripts/site-rules/free-claims.mjs
   rejects the older claims it replaced. */
export const FREE_SENTENCE = 'All notes and textbook pages are free forever; interactive lessons are free in the early chapters; Premium adds unlimited practice, exams, every lesson and analytics.';

function literal(src, name) {
  const start = src.indexOf(`var ${name} = `);
  if (start === -1) throw new Error(`assets/premium.js: no "var ${name} = "`);
  let i = src.indexOf('=', start) + 1;
  while (/\s/.test(src[i])) i++;
  const open = src[i];
  const close = open === '{' ? '}' : open === '[' ? ']' : null;
  if (!close) throw new Error(`assets/premium.js: ${name} is not an object literal`);
  let depth = 0, quote = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (quote) {
      if (c === '\\') { j++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '\'' || c === '"' || c === '`') { quote = c; continue; }
    if (c === '/' && src[j + 1] === '/') { j = src.indexOf('\n', j); continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return src.slice(i, j + 1);
  }
  throw new Error(`assets/premium.js: ${name} never closes`);
}

let cached = null;
export function premiumData() {
  if (cached) return cached;
  const src = readFileSync(join(ROOT, 'assets', 'premium.js'), 'utf8');
  const out = {};
  for (const name of ['COURSES', 'FOUNDING', 'GUARANTEE']) {
    out[name] = vm.runInNewContext(`(${literal(src, name)})`);
  }
  cached = out;
  return out;
}

export function foundingPrice(price, founding = premiumData().FOUNDING) {
  return Math.round(price * (100 - founding.off)) / 100;
}

export function money(n) {
  return '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
}

/* "15 October 2026"-style dates, as the legal pages write them. */
export function longDate(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  return `${d.getUTCDate()} ${d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} ${d.getUTCFullYear()}`;
}

/* ---- counts ------------------------------------------------------------ */

let countsCache = null;
export function counts() {
  if (countsCache) return countsCache;
  const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
  const nremt = read('nremt/assets/questions.json').length;
  const ob = read('ochem/assets/practice-bank.json');
  const ochem = Object.values(ob).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
  const bankDir = join(ROOT, 'anatomy-physiology', 'assets', 'bank');
  let anp = 0;
  if (existsSync(bankDir)) {
    for (const f of readdirSync(bankDir)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('anatomy-physiology', 'assets', 'bank', f));
      anp += Array.isArray(d) ? d.length : 0;
    }
  }
  // The ochem curriculum: chapters are MODULES, topics are those with a
  // lesson (check-site's section 8 counts them the same way).
  const sandbox = { window: {}, localStorage: { getItem: () => null, setItem: () => {} }, document: {} };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(join(ROOT, 'ochem', 'assets', 'curriculum.js'), 'utf8') +
    '\nthis.M = (typeof MODULES !== "undefined") ? MODULES : (window.OchemCurriculum && window.OchemCurriculum.MODULES);', sandbox);
  const modules = sandbox.M;
  const topics = modules.reduce((n, m) => n + m.topics.filter((t) => t.href && !t.notesOnly).length, 0);
  const mechanisms = readdirSync(join(ROOT, 'ochem', 'mechanisms')).filter((f) => f.endsWith('.html')).length;
  const toolsSrc = readFileSync(join(ROOT, 'ochem', 'assets', 'tools-registry.js'), 'utf8');
  const ochemTools = (toolsSrc.match(/\bslug:\s*'/g) || []).length;
  const anpMap = read('docs/anp-dependency-map.json');
  // AP® Biology: what scripts/build-apbio.mjs has published, all zero until
  // a unit is out (bio/data/published.json).
  const bioBank = join(ROOT, 'bio', 'assets', 'bank');
  let apbio = 0;
  if (existsSync(bioBank)) {
    for (const f of readdirSync(bioBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('bio', 'assets', 'bank', f));
      apbio += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const bioNotes = join(ROOT, 'bio', 'assets', 'notes-index.json');
  // AP® Chemistry: the same, from scripts/build-apchem.mjs (chem/data/published.json).
  const chemBank = join(ROOT, 'chem', 'assets', 'bank');
  let apchem = 0;
  if (existsSync(chemBank)) {
    for (const f of readdirSync(chemBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('chem', 'assets', 'bank', f));
      apchem += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const chemNotes = join(ROOT, 'chem', 'assets', 'notes-index.json');
  // AP® Physics 1: the same, from scripts/build-apphys.mjs (physics/data/published.json).
  const physBank = join(ROOT, 'physics', 'assets', 'bank');
  let apphys = 0;
  if (existsSync(physBank)) {
    for (const f of readdirSync(physBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('physics', 'assets', 'bank', f));
      apphys += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const physNotes = join(ROOT, 'physics', 'assets', 'notes-index.json');
  const calcBank = join(ROOT, 'calculus', 'assets', 'bank');
  let apcalc = 0;
  if (existsSync(calcBank)) {
    for (const f of readdirSync(calcBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('calculus', 'assets', 'bank', f));
      apcalc += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const calcNotes = join(ROOT, 'calculus', 'assets', 'notes-index.json');
  const statBank = join(ROOT, 'statistics', 'assets', 'bank');
  let apstat = 0;
  if (existsSync(statBank)) {
    for (const f of readdirSync(statBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('statistics', 'assets', 'bank', f));
      apstat += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const statNotes = join(ROOT, 'statistics', 'assets', 'notes-index.json');
  const envBank = join(ROOT, 'environmental-science', 'assets', 'bank');
  let apenv = 0;
  if (existsSync(envBank)) {
    for (const f of readdirSync(envBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('environmental-science', 'assets', 'bank', f));
      apenv += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const envNotes = join(ROOT, 'environmental-science', 'assets', 'notes-index.json');
  const psyBank = join(ROOT, 'psychology', 'assets', 'bank');
  let appsych = 0;
  if (existsSync(psyBank)) {
    for (const f of readdirSync(psyBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('psychology', 'assets', 'bank', f));
      appsych += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const psyNotes = join(ROOT, 'psychology', 'assets', 'notes-index.json');
  const pcalcBank = join(ROOT, 'precalculus', 'assets', 'bank');
  let apprecalc = 0;
  if (existsSync(pcalcBank)) {
    for (const f of readdirSync(pcalcBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('precalculus', 'assets', 'bank', f));
      apprecalc += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const pcalcNotes = join(ROOT, 'precalculus', 'assets', 'notes-index.json');
  const macBank = join(ROOT, 'macroeconomics', 'assets', 'bank');
  let apmacro = 0;
  if (existsSync(macBank)) {
    for (const f of readdirSync(macBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('macroeconomics', 'assets', 'bank', f));
      apmacro += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const macNotes = join(ROOT, 'macroeconomics', 'assets', 'notes-index.json');
  const micBank = join(ROOT, 'microeconomics', 'assets', 'bank');
  let apmicro = 0;
  if (existsSync(micBank)) {
    for (const f of readdirSync(micBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('microeconomics', 'assets', 'bank', f));
      apmicro += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const micNotes = join(ROOT, 'microeconomics', 'assets', 'notes-index.json');
  const hugBank = join(ROOT, 'human-geography', 'assets', 'bank');
  let aphug = 0;
  if (existsSync(hugBank)) {
    for (const f of readdirSync(hugBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('human-geography', 'assets', 'bank', f));
      aphug += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const hugNotes = join(ROOT, 'human-geography', 'assets', 'notes-index.json');
  const genBank = join(ROOT, 'genetics', 'assets', 'bank');
  let genetics = 0;
  if (existsSync(genBank)) {
    for (const f of readdirSync(genBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('genetics', 'assets', 'bank', f));
      genetics += Array.isArray(d.items) ? d.items.length : 0;
    }
  }
  const genNotes = join(ROOT, 'genetics', 'assets', 'notes-index.json');
  // The three college biology courses (docs/college-bio-courses.md).
  const college = {};
  for (const k of ['biochemistry', 'microbiology', 'cellbiology', 'generalchemistry', 'collegephysics', 'evolution', 'generalbiology', 'biostatistics', 'humanphysiology', 'ecology', 'immunology', 'collegecalculus', 'intropsychology', 'sociology', 'developmentalpsychology', 'nutrition']) {
    const dir = join(ROOT, k, 'assets', 'bank');
    college[k] = !existsSync(dir) ? 0 : readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('-why.json') && f !== 'index.json')
      .reduce((n, f) => n + (read(join(k, 'assets', 'bank', f)).items || []).length, 0);
    const idx = join(ROOT, k, 'assets', 'notes-index.json');
    college[`${k}Topics`] = existsSync(idx) ? read(join(k, 'assets', 'notes-index.json')).length : 0;
  }
  // AP® Calculus BC: its own bank (AB's topics and its own, built by build-apcalcbc.mjs).
  const cbcBank = join(ROOT, 'calculus-bc', 'assets', 'bank');
  let apcalcbc = 0, apcalcbcOwn = 0;
  if (existsSync(cbcBank)) {
    for (const f of readdirSync(cbcBank)) {
      if (!f.endsWith('.json') || f.endsWith('-why.json') || f === 'index.json') continue;
      const d = read(join('calculus-bc', 'assets', 'bank', f));
      apcalcbc += Array.isArray(d.items) ? d.items.length : 0;
      // BC's own questions (ids cbc-); the rest are AB's, already counted in apcalc.
      apcalcbcOwn += Array.isArray(d.items) ? d.items.filter((q) => String(q.id).startsWith('cbc-')).length : 0;
    }
  }
  const cbcNotes = join(ROOT, 'calculus-bc', 'assets', 'notes-index.json');
  countsCache = {
    nremt, ochem, anp,
    ochemChapters: modules.length, ochemTopics: topics, ochemMechanisms: mechanisms, ochemTools,
    anpChapters: anpMap.chapters.length, anpTopics: anpMap.topics.length,
    apbio, apbioTopics: existsSync(bioNotes) ? read('bio/assets/notes-index.json').length : 0,
    apchem, apchemTopics: existsSync(chemNotes) ? read('chem/assets/notes-index.json').length : 0,
    apphys, apphysTopics: existsSync(physNotes) ? read('physics/assets/notes-index.json').length : 0,
    apcalc, apcalcTopics: existsSync(calcNotes) ? read('calculus/assets/notes-index.json').length : 0,
    apstat, apstatTopics: existsSync(statNotes) ? read('statistics/assets/notes-index.json').length : 0,
    apenv, apenvTopics: existsSync(envNotes) ? read('environmental-science/assets/notes-index.json').length : 0,
    appsych, appsychTopics: existsSync(psyNotes) ? read('psychology/assets/notes-index.json').length : 0,
    apprecalc, apprecalcTopics: existsSync(pcalcNotes) ? read('precalculus/assets/notes-index.json').length : 0,
    apmacro, apmacroTopics: existsSync(macNotes) ? read('macroeconomics/assets/notes-index.json').length : 0,
    apmicro, apmicroTopics: existsSync(micNotes) ? read('microeconomics/assets/notes-index.json').length : 0,
    aphug, aphugTopics: existsSync(hugNotes) ? read('human-geography/assets/notes-index.json').length : 0,
    genetics, geneticsTopics: existsSync(genNotes) ? read('genetics/assets/notes-index.json').length : 0,
    ...college,
    apcalcbc, apcalcbcOwn, apcalcbcTopics: existsSync(cbcNotes) ? read('calculus-bc/assets/notes-index.json').length : 0,
  };
  return countsCache;
}

export const fmt = (n) => n.toLocaleString('en-US');

/* ---- structured data ----------------------------------------------------- */

/* A page whose main content is Premium: Google's paywalled-content markup.
   `selector` is a class on the element that locks. */
export function lockedLd(selector) {
  return {
    isAccessibleForFree: false,
    hasPart: { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: selector },
  };
}

/* A course: free to start, with the passes as offers. No "price: 0" anywhere:
   the free part is described by category, the passes by their real price. */
export function courseOffers(key) {
  const c = premiumData().COURSES[key];
  // Not on sale yet: the course is open, so its only offer is free.
  if (c.onSale === false) return [{ '@type': 'Offer', name: 'Free', category: 'Free', price: '0', priceCurrency: 'USD', url: `${ORIGIN}/${byKey(key).dir}/` }];
  return c.passes.map((p) => ({
    '@type': 'Offer',
    name: `Premium, ${p.label}`,
    category: 'Partially Free',
    price: String(p.price),
    priceCurrency: 'USD',
    url: `${ORIGIN}/premium.html#${key}`,
  }));
}

/* Pass-or-extend's conditions, as premium.js's guaranteeText() writes them:
   the function is read out of the file and run here, so the dialog, the
   account page and premium.html cannot word them differently. */
export function guaranteeText() {
  const src = readFileSync(join(ROOT, 'assets', 'premium.js'), 'utf8');
  const start = src.indexOf('function guaranteeText()');
  if (start === -1) throw new Error('assets/premium.js: no guaranteeText()');
  const end = src.indexOf('\n  }\n', start);
  const fn = src.slice(start, end + 4);
  return vm.runInNewContext(`${fn}\nguaranteeText();`, { GUARANTEE: premiumData().GUARANTEE });
}

/* ---- the Free vs Premium table and buy line (owner 2026-10-28) ----------
   Build-time twins of tableHtml, SURE and foundingLine in assets/premium.js,
   so premium.html and the dialog render the same table. Change both. */
const htmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ICON_YES = '<svg class="pc-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_NO = '<svg class="pc-ic pc-ic--no" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12h10"/></svg>';
function cellHtml(v) {
  if (v === 'yes') return ICON_YES + '<span class="sr-only">Included</span>';
  if (v === 'no') return ICON_NO + '<span class="sr-only">Not included</span>';
  return htmlEsc(v);
}
export function compareTable(c, priceHtml) {
  if (!c.rows) throw new Error(`assets/premium.js: ${c.name} has no rows`);
  return '<div class="table-wrap pc-wrap"><table class="pc-table"><caption class="sr-only">Free and Premium in ' + htmlEsc(c.name) + '</caption>' +
    '<thead><tr><th scope="col" class="pc-what">What you get</th>' +
    '<th scope="col" class="pc-free"><span class="pc-plan">Free</span><span class="pc-amt">$0</span></th>' +
    '<th scope="col" class="pc-prem"><span class="pc-plan">Premium</span><span class="pc-amt">' + priceHtml + '</span></th></tr></thead><tbody>' +
    c.rows.map((r) => '<tr><th scope="row">' + htmlEsc(r[0]) + '</th><td class="pc-free">' + cellHtml(r[1]) + '</td><td class="pc-prem">' + cellHtml(r[2]) + '</td></tr>').join('') +
    '</tbody></table></div>';
}
export const SURE = 'Full refund within 7 days · Never renews · Secure checkout by Polar';
/* "February 1, 2027": the day the full price starts, written as premium.js writes dates. */
export function dayAfterUS(iso) {
  const d = new Date(Date.parse(iso + 'T12:00:00Z') + 864e5);
  return `${d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
