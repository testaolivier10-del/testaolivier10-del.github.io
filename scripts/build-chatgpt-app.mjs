/* The data the LevlPrep app inside ChatGPT and Claude reads (docs/chatgpt-app.md, worker/src/chatgpt-app.js).

     node scripts/build-chatgpt-app.mjs [--out=<dir>]    default .deploy/vault/_app (the API Worker's private assets)

   Writes topics.json (every topic of every course: title, notes page, summary, Quick Answer, video, key terms from
   the path, the next topics on the path, how many questions, the topic's practice link) and q/<course>.json
   ({ q: questions by topic, s: shared tables and drawings by key }). Questions: one answer, select all and number
   items, with the explanation for the right answer and for each option; MathML and inline SVG kept, pictures from
   files left out (docs/chatgpt-app-gaps.md). NREMT chapters draw from the 21 exam areas (NREMT_CHAPTERS). Fails
   when a course has no questions or a quarter of its topics have none. Read from the published files only. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Only courses students can open: a hidden or unpublished one has no app data.
import { OPEN as LIVE } from './lib/courses.mjs';
/* Every live course is in the app, Genetics since 1.4.0. A new course also needs its key and words in the Worker
   (APP_COURSE_KEYS, APP_COURSE_WORDS in worker/src/chatgpt-app.js); the test fails when the two lists differ. */
// The three college biology courses stay out until the app's listing is reviewed again (as Genetics did at its launch).
const COURSES = LIVE.filter((c) => !['biochemistry', 'microbiology', 'cellbiology', 'generalchemistry', 'collegephysics', 'evolution', 'generalbiology', 'biostatistics', 'humanphysiology', 'ecology', 'immunology', 'collegecalculus', 'intropsychology', 'sociology', 'developmentalpsychology', 'nutrition'].includes(c.key));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.find((a) => a.startsWith('--out='));
const OUT = path.resolve(ROOT, outArg ? outArg.slice(6) : '.deploy/vault/_app');
const SITE = 'https://levlprep.com';

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const plain = (s) => typeof s === 'string' && s.length > 0 && s.length < 900 && !/[\\<>]|\$\$|\{\}/.test(s);
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const tidy = (s) => clean(s).replace(/\s+([,.;:!?)\]])/g, '$1').replace(/([(\[])\s+/g, '$1');
const slug = (s) => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function stripHtml(h) {
  return clean(String(h).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;|&lsquo;/g, '’')
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&mdash;/g, ', ').replace(/&ndash;/g, '-').replace(/&[a-z]+;/g, ' '));
}

function shorten(text, max) {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  return (end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…');
}

/* Notes pages of one course: title and the first real paragraphs as the summary. */
function notesOf(dir) {
  const out = {};
  const nd = path.join(ROOT, dir, 'notes');
  if (!fs.existsSync(nd)) return out;
  let summaries = {};
  if (exists(`${dir}/assets/summaries.json`)) { try { summaries = readJson(`${dir}/assets/summaries.json`); } catch { /* none */ } }
  for (const f of fs.readdirSync(nd)) {
    if (!f.endsWith('.html') || f === 'index.html') continue;
    const id = f.slice(0, -5);
    const html = fs.readFileSync(path.join(nd, f), 'utf8');
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    const ti = /<title>([\s\S]*?)<\/title>/i.exec(html);
    let title = stripHtml(h1 ? h1[1] : (ti ? ti[1].split('|')[0] : id));
    title = title.replace(/\s*[|·–-]\s*(LevlPrep|AP®.*|Notes)$/i, '').trim();
    let summary = typeof summaries[id] === 'string' ? summaries[id] : '';
    if (!summary) {
      const qa = /class="[^"]*quick-answer[^"]*"[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i.exec(html);
      if (qa) summary = stripHtml(qa[1]);
    }
    if (!summary) {
      const main = (/<main[\s\S]*?<\/main>/i.exec(html) || [html])[0];
      const ps = [...main.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map((m) => stripHtml(m[1])).filter((p) => p.split(' ').length > 12);
      summary = ps.slice(0, 2).join(' ');
    }
    out[id] = { title, url: `${SITE}/${dir}/notes/${f}`, page: `${dir}/notes/${f}`, summary: shorten(tidy(summary), 600) };
  }
  return out;
}

/* A stimulus (table, passage, drawn graph or math) kept as simple HTML for the practice card: text, table and emphasis
   tags with no attributes but colspan, rowspan and scope; MathML through mathHtml; inline SVG drawings (the site's own
   files) with scripts, event attributes and outside links removed. Pictures from files are left out. */
const BLOCK = new Set(['div', 'section', 'blockquote', 'details', 'figure', 'h2', 'h3', 'h4', 'hr']);
const KEEP = new Set(['p', 'b', 'strong', 'i', 'em', 'sub', 'sup', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption', 'ul', 'ol', 'li']);
function svgSafe(svg) {
  if (/<(script|foreignobject|iframe|image|use)\b/i.test(svg)) return null;
  return svg.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/\s(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*')/gi, (m, v) => (/^["']#/.test(v) ? m : ''))
    .replace(/javascript:/gi, '').replace(/\s+/g, ' ');
}
function stimulusHtml(st) {
  if (!st || typeof st.html !== 'string' || st.html.length > 30000) return null;
  if (/<(img|canvas|figure|picture|iframe|video|object)\b|\\\(|\\\[|\$\$/i.test(st.html)) return null;
  const keep = [];
  let bad = false;
  let html = st.html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, (m) => { const v = svgSafe(m); if (v == null) bad = true; keep.push(v); return `\u0000${keep.length - 1}\u0000`; })
    .replace(/<math\b[\s\S]*?<\/math>/gi, (m) => { const v = mathHtml(m); if (v == null) bad = true; keep.push(v); return `\u0000${keep.length - 1}\u0000`; });
  if (bad) return null;
  // Lined-up text (DNA over protein) keeps its spaces and lines.
  html = html.replace(/<(span|pre)\b([^>]*)>((?:(?!<\/?(?:span|pre)\b)[\s\S])*)<\/\1>/gi, (m, tag, attrs, inner) => {
    if (tag.toLowerCase() !== 'pre' && !/white-space:\s*pre/i.test(attrs)) return m;
    keep.push('<pre>' + inner.replace(/<[^>]*>/g, '').replace(/^\n+|\s+$/g, '') + '</pre>');
    return `\u0000${keep.length - 1}\u0000`;
  });
  html = html.replace(/<(\/?)(?:summary|figcaption)\b[^>]*>/gi, '<$1p>').replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, tag, attrs) => {
      const t = tag.toLowerCase();
      if (!KEEP.has(t)) return BLOCK.has(t) ? ' ' : '';
      if (m[1] === '/') return `</${t}>`;
      const ok = [...String(attrs).matchAll(/\b(colspan|rowspan|scope)="([a-z0-9]+)"/gi)].map((x) => ` ${x[1].toLowerCase()}="${x[2]}"`).join('');
      return `<${t}${ok}>`;
    })
    .replace(/\s+/g, ' ').replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]).trim();
  if (html.length > 24000) return null;
  if (!html) return null;
  const title = String(st.title || '');
  if (/<math\b/.test(title)) { const tm = mathHtml(title.replace(/<\/?(?!\/?(?:math|mrow|mi|mo|mn|msup|msub|msubsup|mfrac|msqrt|mroot|mtext|mspace|munder|mover|munderover|mstyle|semantics|annotation|wbr)\b)[a-z0-9]+[^>]*>/gi, '')); return tm ? { t: tm, tm: 1, h: html } : { t: stripHtml(title), h: html }; }
  return { t: clean(stripHtml(title)), h: html };
}

/* Math is MathML in the banks (AP Calculus, Precalculus and others). Browsers draw MathML natively, so a question
   with math keeps it as cleaned MathML and is marked m: 1; the card then shows its text as HTML. */
const MATH = new Set(['math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'msubsup', 'mfrac', 'msqrt', 'mroot', 'mtext',
  'mspace', 'munder', 'mover', 'munderover', 'mtable', 'mtr', 'mtd', 'mstyle', 'mpadded', 'menclose', 'mphantom', 'annotation',
  'b', 'i', 'em', 'strong', 'sub', 'sup', 'br']);
const MATH_ATTR = /\b(stretchy|mathvariant|display|fence|separator|accent|accentunder|encoding|notation|linethickness|columnalign|class)="([^"<>]{0,60})"/gi;
function mathHtml(str) {
  if (typeof str !== 'string' || str.length > 12000 || !/<math\b/.test(str)) return null;
  let bad = false;
  const out = str.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, tag, attrs) => {
    const t = tag.toLowerCase();
    if (t === 'wbr') return '';
    if (!MATH.has(t)) { bad = true; return ''; }
    if (m[1] === '/') return `</${t}>`;
    const keep = [...String(attrs).matchAll(MATH_ATTR)].map((a) => ` ${a[1].toLowerCase()}="${a[2]}"`).join('');
    return `<${t}${keep}>`;
  });
  return bad ? null : out.replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g, '').replace(/<\/?semantics>/g, '').replace(/\s+/g, ' ').trim();
}

/* Simple text markup in a question: italics (gene and variable names), bold, subscripts and superscripts (F<sub>2</sub>).
   Kept with every attribute dropped; null when any other tag, a stray "<" or TeX is left. */
const TEXT_TAG = /<\/?(?:i|em|b|strong|sub|sup)(?:\s[^<>]*)?>|<br\s*\/?>/gi;
function textHtml(str) {
  if (str.length > 4000 || /\\|\$\$|\{\}/.test(str) || str.replace(TEXT_TAG, '').includes('<')) return null;
  return str.replace(TEXT_TAG, (m) => m.toLowerCase().replace(/^(<\/?[a-z]+)[^>]*>$/, '$1>')).replace(/&(?![a-z#0-9]+;)/gi, '&amp;');
}

/* Text fields of a question in card form: MathML and simple markup kept (and the question marked m: 1, so the card
   shows its text as HTML), plain text escaped. Null when some field carries markup the card cannot show safely. */
function cardText(q, fields) {
  const html = fields.some((f) => /<math\b/.test(f) || f.search(TEXT_TAG) >= 0);
  const esc = (t) => String(t).replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const conv = (t) => {
    if (/<math\b/.test(t)) return mathHtml(t);
    if (!html) return plain(t) || t === '' ? t : null;
    return t.search(TEXT_TAG) >= 0 ? textHtml(t) : (/[<>]/.test(t) ? null : esc(t));
  };
  const out = fields.map((t) => conv(tidy(t)));
  if (out.some((x) => x == null)) return null;
  if (html) q.m = 1;
  return out;
}

/* One question in the card's shape:
     k  's' one answer (c: index), 'm' select all (c: indexes), 'n' a number (a: { v, tol, u, d })
     q  question, o options, w why the answer is right, ow why each option is right or wrong, d difficulty 1 to 3,
     st an optional table or passage. */
function addQ(map, topic, q) {
  if (!topic) return;
  const k = q.k || 's';
  if (k === 'o') {
    if (!Array.isArray(q.o) || q.o.length < 3 || q.o.length > 8) return;
    const t = cardText(q, [q.q, q.w || '', ...q.o]);
    if (!t) return;
    q.q = t[0]; q.w = t[1]; q.o = t.slice(2); q.ow = [];
  } else if (k === 'p') {
    if (!Array.isArray(q.v) || q.v.length < 2 || q.v.length > 8 || !q.v.every((v) => ['up', 'down', 'none'].includes(v.a))) return;
    const t = cardText(q, [q.q, q.w || '', ...q.v.map((v) => v.n), ...q.v.map((v) => v.w || '')]);
    if (!t) return;
    const n = q.v.length;
    q.q = t[0]; q.w = t[1]; q.v = q.v.map((v, i) => ({ n: t[2 + i], a: v.a, w: t[2 + n + i] || undefined }));
  } else if (k === 'e') {
    if (!q.x || typeof q.x.answer !== 'string') return;
    const t = cardText(q, [q.q, q.w || '', q.x.lhs || '', ...(q.x.mistakes || []).map((m) => m.why || '')]);
    if (!t) return;
    q.q = t[0]; q.w = t[1]; q.x = { ...q.x, lhs: t[2] || undefined, mistakes: (q.x.mistakes || []).map((m, i) => ({ ...m, why: t[3 + i] })) };
  } else if (k === 'n') {
    if (!q.a || typeof q.a.v !== 'number' || !isFinite(q.a.v)) return;
    const t = cardText(q, [q.q, q.w || '']);
    if (!t) return;
    [q.q, q.w] = t; q.o = []; q.ow = [];
  } else {
    if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 8) return;
    const ow = Array.isArray(q.ow) && q.ow.length === q.o.length ? q.ow : [];
    const t = cardText(q, [q.q, q.w || '', ...q.o, ...ow]);
    if (!t) return;
    q.q = t[0]; q.w = t[1]; q.o = t.slice(2, 2 + q.o.length); q.ow = t.slice(2 + q.o.length);
    if (k === 's' && !(Number.isInteger(q.c) && q.c >= 0 && q.c < q.o.length)) return;
    if (k === 'm' && !(Array.isArray(q.c) && q.c.length >= 1 && q.c.every((x) => Number.isInteger(x) && x >= 0 && x < q.o.length))) return;
  }
  if (!q.q) return;
  if (q.f && !(q.f.src && /^https:\/\/levlprep\.com\//.test(q.f.src))) return;
  if (k !== 's') q.k = k; else delete q.k;
  if (!q.d) delete q.d;
  (map[topic] || (map[topic] = [])).push(q);
}

const STIMS = {};
const DIFF = { 1: 1, 2: 2, 3: 3, easy: 1, medium: 2, hard: 3, expert: 3 };
const SINGLE = new Set(['single', 'vignette', 'error', 'missing', 'mcq', 'tf']);

/* AP courses and A&P: bank/<file>.json { items, stimuli } and bank/<file>-why.json { id: { why: { correct, options } } }.
   Kept: one answer (single, vignette, error, missing), select all (multi) and number (numeric) items. Left out:
   pictures, expressions, ordering and the other item kinds the card has no control for (docs/chatgpt-app-gaps.md). */
function apBank(dir) {
  const map = {};
  const bd = path.join(ROOT, dir, 'assets', 'bank');
  if (!fs.existsSync(bd)) return map;
  for (const f of fs.readdirSync(bd)) {
    if (!f.endsWith('.json') || f === 'index.json' || f.endsWith('-why.json')) continue;
    const bank = readJson(`${dir}/assets/bank/${f}`);
    const whyFile = `${dir}/assets/bank/${f.replace(/\.json$/, '-why.json')}`;
    const whys = exists(whyFile) ? readJson(whyFile) : {};
    const items = Array.isArray(bank) ? bank : (bank.items || []);
    const stimuli = (!Array.isArray(bank) && bank.stimuli) || {};
    for (const it of items) {
      let type = it.type || 'single';
      let fig = null;
      if (it.fig || it.figure || it.img) {
        // Picture questions: only the site's own files with a known source, shown when CHATGPT_APP_PICS is on.
        if (!it.fig || !it.fig.src || /^https?:/.test(it.fig.src)) continue;
        fig = { src: `${SITE}/${dir}/${it.fig.src.replace(/^\.?\//, '')}`, alt: clean(it.fig.alt || ''), covers: it.fig.covers || undefined, pin: it.fig.pin || undefined };
        if (it.fig.fixes) { const fx = svgSafe(String(it.fig.fixes)); if (fx == null) continue; fig.fixes = fx; }
        if (type === 'image') type = 'single';
      }
      let k = null;
      if (SINGLE.has(type) && Array.isArray(it.options)) k = 's';
      else if (type === 'multi' && Array.isArray(it.options)) k = 'm';
      else if (type === 'numeric' && it.numeric) k = 'n';
      else if (type === 'order' && Array.isArray(it.options)) k = 'o';
      else if (type === 'predict' && Array.isArray(it.variables)) k = 'p';
      else if (type === 'expr' && it.expr && (dir === 'calculus' || dir === 'calculus-bc' || dir === 'precalculus')) k = 'e';
      if (!k) continue;
      let st = null;
      if (it.stimulus) { st = stimulusHtml(stimuli[it.stimulus]); if (!st) continue; }
      const w = (whys[it.id] && whys[it.id].why) || {};
      const q = { id: it.id, k, q: clean(it.q), w: clean(w.correct || ''), d: DIFF[it.diff] || null };
      if (k === 'o') { q.o = it.options.map(clean); }
      else if (k === 'p') {
        const wv = Array.isArray(whys[it.id] && whys[it.id].variables) ? whys[it.id].variables : [];
        q.v = it.variables.map((v, i) => ({ n: clean(v.name), a: v.answer, w: clean((wv[i] && wv[i].why) || '') }));
      } else if (k === 'e') {
        const E = it.expr;
        q.x = { answer: E.answer, vars: E.vars || ['x'], mode: E.mode || undefined, domain: E.domain || undefined, seed: E.seed || undefined, form: E.form || undefined, needC: E.needC, lhs: E.lhs ? clean(E.lhs) : undefined, mistakes: (E.mistakes || []).filter((m) => m && m.expr).map((m) => ({ expr: m.expr, mode: m.mode || undefined, why: clean(m.why || '') })) };
        q.g = dir === 'precalculus' ? 'p' : 'c';
      } else if (k === 'n') {
        const nu = it.numeric;
        const d = Number.isInteger(nu.decimals) ? nu.decimals : null;
        q.a = { v: Number(nu.answer), tol: typeof nu.tol === 'number' ? nu.tol : (d != null ? 0.5 * Math.pow(10, -d) : Math.abs(Number(nu.answer)) * 0.005 || 0.005), u: clean(nu.unit || ''), d };
      } else {
        q.o = it.options.map(clean); q.c = it.correct; q.ow = Array.isArray(w.options) ? w.options.map(clean) : [];
      }
      if (st) { STIMS[`${dir}:${it.stimulus}`] = st; q.sk = `${dir}:${it.stimulus}`; }
      if (fig) q.f = fig;
      addQ(map, fig ? it.topic + '#pic' : it.topic, q);
    }
  }
  return map;
}

/* NREMT: questions are tagged with 21 exam areas, the notes with 40 textbook chapters. Each chapter draws its
   practice from one or more areas, narrowed to questions that mention the chapter's own words when enough do. */
const NREMT_CHAPTERS = {
  'abdominal-emergencies': [['medical'], ['abdom', 'appendic', 'gallbladder', 'pancrea', 'bowel', 'hernia', 'aortic aneurysm', 'gi bleed', 'vomit']],
  'airway-management': [['airway-management'], []],
  'allergic-reactions': [['medical', 'pharmacology'], ['allerg', 'anaphyla', 'epinephrine', 'auto-injector', 'hives', 'urticaria', 'angioedema']],
  'anatomy-and-physiology': [['primary-assessment', 'secondary-assessment-and-history', 'medical', 'cardiac'], ['anatom', 'physiolog', 'ventricle', 'atrium', 'alveol', 'diaphragm', 'nervous system']],
  'behavioral-and-psychiatric-emergencies-and-suicide': [['medical', 'scene-size-up-and-safety'], ['behavior', 'psychiatr', 'suicid', 'agitat', 'restrain', 'delirium', 'depress', 'anxiety', 'psychos', 'violent']],
  'bleeding-control': [['bleeding-and-shock'], ['bleed', 'hemorrh', 'tourniquet', 'direct pressure', 'packing']],
  'cardiac-emergencies': [['cardiac'], []],
  'chest-and-abdominal-trauma': [['head-chest-and-abdominal-trauma'], ['chest', 'pneumothorax', 'hemothorax', 'abdom', 'rib', 'flail', 'tamponade', 'eviscerat', 'sucking']],
  'communication-and-documentation': [['documentation-and-handoff', 'incident-management-and-communication'], []],
  'diabetic-emergencies-and-altered-mental-status': [['medical'], ['diabet', 'glucose', 'hypoglyc', 'hyperglyc', 'insulin', 'altered mental', 'seizure', 'stroke', 'syncope', 'unresponsive']],
  'emergencies-for-patients-with-special-challenges': [['geriatrics-and-special-populations'], ['disab', 'special', 'autism', 'tracheostomy', 'ventilator', 'dialysis', 'bariatric', 'homeless', 'deaf', 'blind', 'feeding tube', 'shunt']],
  'ems-operations': [['scene-safety-and-operations'], []],
  'environmental-emergencies': [['medical', 'trauma-systems-and-special-situations'], ['hypotherm', 'hypertherm', 'heat', 'cold', 'frostbite', 'drown', 'lightning', 'bite', 'sting', 'diving', 'altitude', 'submersion']],
  'general-pharmacology': [['pharmacology', 'toxicology'], ['medication', 'dose', 'aspirin', 'nitroglycerin', 'oral glucose', 'epinephrine', 'albuterol', 'naloxone', 'route', 'indication', 'contraindication']],
  'hazardous-materials-mcis-and-incident-management': [['incident-management-and-communication', 'scene-safety-and-operations'], ['hazmat', 'hazardous', 'triage', 'mass casualty', 'mci', 'incident command', 'decontam', 'start triage', 'placard']],
  'hematologic-and-renal-emergencies': [['medical'], ['sickle', 'anemia', 'hemophilia', 'clot', 'dialysis', 'kidney', 'renal', 'blood disorder']],
  'highway-safety-and-vehicle-extrication': [['scene-safety-and-operations', 'trauma-systems-and-special-situations'], ['extricat', 'vehicle', 'highway', 'traffic', 'airbag', 'crash', 'roadway']],
  'infectious-diseases-and-sepsis': [['medical', 'scene-size-up-and-safety'], ['infect', 'sepsis', 'septic', 'fever', 'tuberculosis', 'mening', 'hiv', 'hepatitis', 'exposure', 'measles', 'covid']],
  'introduction-to-ems': [['legal-and-ethical-issues', 'scene-safety-and-operations'], ['ems system', 'medical direction', 'medical director', 'protocol', 'standing order', 'quality improvement', 'scope of practice', 'certification', 'national registry']],
  'life-span-development': [['pediatrics', 'geriatrics-and-special-populations'], ['infant', 'toddler', 'adolescent', 'school-age', 'older adult', 'aging', 'developmental', 'newborn', 'preschool']],
  'lifting-and-moving-patients': [['scene-safety-and-operations'], ['lift', 'moving', 'stretcher', 'carry', 'drag', 'body mechanics', 'stair chair', 'transfer', 'power grip']],
  'medical-legal-and-ethical-issues': [['legal-and-ethical-issues'], []],
  'medical-terminology': [['documentation-and-handoff', 'secondary-assessment-and-history'], ['term', 'abbreviation', 'prefix', 'suffix', 'anatomical position', 'medial', 'lateral', 'proximal', 'distal']],
  'multisystem-trauma': [['trauma-systems-and-special-situations'], []],
  'musculoskeletal-trauma': [['musculoskeletal-and-burns'], ['fractur', 'splint', 'dislocat', 'sprain', 'strain', 'traction', 'bone', 'femur', 'pelvi']],
  'obstetric-and-gynecologic-emergencies': [['obstetrics'], []],
  'poisoning-and-overdose-emergencies': [['toxicology'], []],
  'primary-assessment': [['primary-assessment'], []],
  'principles-of-assessment': [['primary-assessment', 'secondary-assessment-and-history', 'scene-size-up-and-safety'], ['assessment', 'history', 'sample', 'opqrst', 'chief complaint', 'mechanism of injury', 'nature of illness']],
  'principles-of-pathophysiology': [['bleeding-and-shock', 'medical', 'oxygenation-and-ventilation'], ['perfusion', 'shock', 'cellular', 'metabol', 'pathophysiol', 'oxygen delivery', 'hypoperfusion', 'compensat']],
  'reassessment': [['secondary-assessment-and-history', 'primary-assessment'], ['reassess', 'trend', 'repeat', 'every 5 minutes', 'every 15 minutes', 'en route']],
  'respiratory-emergencies': [['respiratory-emergencies'], []],
  'resuscitation': [['cardiac', 'airway-management'], ['cpr', 'aed', 'cardiac arrest', 'compression', 'defibrillat', 'rosc', 'resuscitat', 'pulseless']],
  'scene-size-up': [['scene-size-up-and-safety'], []],
  'secondary-assessment': [['secondary-assessment-and-history'], []],
  'soft-tissue-trauma': [['musculoskeletal-and-burns', 'bleeding-and-shock', 'trauma-systems-and-special-situations'], ['burn', 'wound', 'lacerat', 'abrasion', 'avulsion', 'amputat', 'impale', 'soft tissue', 'dressing', 'bandage', 'contusion']],
  'trauma-to-the-head-neck-and-spine': [['head-chest-and-abdominal-trauma', 'trauma-systems-and-special-situations'], ['head', 'brain', 'skull', 'concuss', 'spine', 'spinal', 'neck', 'immobiliz', 'gcs', 'cervical', 'restriction']],
  'ventilation-and-oxygen-equipment': [['oxygenation-and-ventilation'], []],
  'vital-signs-and-monitoring-devices': [['secondary-assessment-and-history', 'primary-assessment'], ['vital', 'pulse oximet', 'blood pressure', 'respiratory rate', 'capnograph', 'glucometer', 'spo2', 'pulse rate', 'skin signs']],
  'well-being-of-the-emt': [['scene-size-up-and-safety', 'scene-safety-and-operations'], ['stress', 'ppe', 'standard precaution', 'wellness', 'burnout', 'infection control', 'grief', 'hand hygiene', 'critical incident']],
};

function nremtBank() {
  const map = {};
  const names = {};
  const qs = readJson('nremt/assets/questions.json');
  const ow = exists('nremt/assets/option-whys.json') ? readJson('nremt/assets/option-whys.json') : {};
  for (const q of qs) {
    if (q.img || q.image || q.figure) continue;
    const type = q.type || 'single';
    const k = type === 'multi' ? 'm' : type === 'order' ? 'o' : (SINGLE.has(type) ? 's' : null);
    if (!k) continue;
    const area = slug(q.topic || q.domain);
    names[area] = clean(q.topic || q.domain);
    if (k === 'o') {
      // NREMT order items give the options shuffled and correct as the right sequence of indexes.
      const opts = (q.options || []).map(clean);
      if (!Array.isArray(q.correct) || q.correct.length !== opts.length) continue;
      addQ(map, area, { id: 'nremt-' + q.id, k, q: clean(q.q), o: q.correct.map((i) => opts[i]), w: clean(q.explain || ''), d: DIFF[q.diff] || null });
      continue;
    }
    addQ(map, area, { id: 'nremt-' + q.id, k, q: clean(q.q), o: (q.options || []).map(clean), c: q.correct, w: clean(q.explain || ''), ow: (ow[String(q.id)] || []).map(clean), d: DIFF[q.diff] || null });
  }
  return { map, names };
}

function ochemBank() {
  const map = {};
  const bank = readJson('ochem/assets/practice-bank.json');
  for (const topic of Object.keys(bank)) {
    (bank[topic] || []).forEach((q, i) => {
      if (q.type && !SINGLE.has(q.type)) return;
      addQ(map, topic, { id: `ochem-${topic}-${i}`, q: clean(q.q), o: (q.options || []).map(clean), c: q.correct, w: clean(q.why || ''), ow: [], d: DIFF[q.difficulty] || null });
    });
  }
  return map;
}

/* Videos and Quick Answers by page path, and each course's path order and key terms (assets/path/<key>.json). */
const VIDEOS = {};
if (exists('docs/videos.json')) for (const v of readJson('docs/videos.json').videos || []) for (const p of v.pages || []) if (!VIDEOS[p]) VIDEOS[p] = { id: v.id, t: clean(v.title), s: v.seconds || 0 };
const QUICK = exists('docs/quick-answers.json') ? (readJson('docs/quick-answers.json').pages || {}) : {};
function pathOf(key) {
  if (!exists(`assets/path/${key}.json`)) return { order: [], terms: {} };
  const p = readJson(`assets/path/${key}.json`);
  const order = [], terms = {};
  for (const t of p.topics || []) {
    const id = t.o ? t.o.replace(/^notes\//, '').replace(/\.html$/, '') : t.id;
    order.push(id);
    if (Array.isArray(t.s) && t.s.length) terms[id] = t.s.slice(0, 24).map(clean);
  }
  return { order, terms };
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'q'), { recursive: true });
const topics = [];
const problems = [];
let total = 0;
for (const c of COURSES) {
  const notes = notesOf(c.dir);
  const { order, terms } = pathOf(c.key);
  const practiceUrl = (id, area) => c.key === 'nremt' ? `${SITE}/${c.dir}/practice.html?domain=${encodeURIComponent(area || '')}` : `${SITE}/${c.dir}/practice.html?go=1&topic=${encodeURIComponent(id)}`;
  let qmap, names = {};
  if (c.key === 'nremt') ({ map: qmap, names } = nremtBank());
  else qmap = c.key === 'ochem' ? ochemBank() : apBank(c.dir);
  const entry = (id, extra) => {
    const n = notes[id];
    const page = n ? n.page : null;
    const t = { c: c.key, t: id, n: n ? n.title : id.replace(/-/g, ' '), u: n ? n.url : `${SITE}/${c.dir}/notes/`, s: n ? n.summary : '', q: 0, ...extra };
    if (page && VIDEOS[page]) t.v = VIDEOS[page];
    if (page && QUICK[page] && QUICK[page].a) t.qa = { q: clean(QUICK[page].q), a: tidy(QUICK[page].a) };
    if (terms[id]) t.k = terms[id];
    return t;
  };
  const courseTopics = [];
  if (c.key === 'nremt') {
    // Chapters (the notes) draw from exam areas; the 21 areas stay as topics of their own for "NREMT cardiac" asks.
    const byArea = {};
    for (const id of Object.keys(notes)) {
      const m = NREMT_CHAPTERS[id];
      if (!m) { problems.push(`nremt chapter ${id} has no exam area (NREMT_CHAPTERS)`); courseTopics.push(entry(id, {})); continue; }
      const [areas, words] = m;
      for (const a of areas) if (!qmap[a]) problems.push(`nremt chapter ${id}: unknown exam area ${a}`);
      (byArea[areas[0]] || (byArea[areas[0]] = [])).push(id);
      let pool = areas.flatMap((a) => qmap[a] || []);
      let ids = null;
      if (words.length) {
        const res = words.map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
        // The question's own words first; its options too when that finds too few; at least 3 or the whole area.
        let hit = pool.filter((q) => res.some((re) => re.test(q.q)));
        if (hit.length < 6) { const wide = pool.filter((q) => res.some((re) => re.test(q.q + ' ' + q.o.join(' ')))); if (wide.length >= 6 || hit.length < 3) hit = wide; }
        if (hit.length >= 3) { pool = hit; ids = hit.map((q) => q.id); }
        else if (areas.length > 1) { pool = qmap[areas[0]] || []; }
      }
      const t = entry(id, { b: ids ? areas : (words.length && areas.length > 1 ? [areas[0]] : areas), q: pool.length, p: practiceUrl(id, names[areas[0]]) });
      if (ids) t.ids = ids;
      courseTopics.push(t);
    }
    for (const a of Object.keys(qmap)) {
      const chapters = (byArea[a] || []).map((id) => notes[id].title);
      const first = (byArea[a] || [])[0];
      courseTopics.push({ c: c.key, t: a, n: names[a], u: first ? notes[first].url : `${SITE}/${c.dir}/notes/`,
        s: `${names[a]} is one of the NREMT-EMT exam areas.${chapters.length ? ` LevlPrep's notes teach it in: ${chapters.join(', ')}.` : ''}`,
        q: qmap[a].length, b: [a], p: practiceUrl(a, names[a]), area: 1 });
    }
  } else {
    const ids = new Set([...Object.keys(notes), ...Object.keys(qmap)]);
    for (const id of ids) {
      if (!notes[id] && !(qmap[id] || []).length) continue;
      if (id.endsWith('#pic')) continue;
      const pics = (qmap[id + '#pic'] || []).length;
      courseTopics.push(entry(id, { q: (qmap[id] || []).length, p: practiceUrl(id), ...(pics ? { qp: pics } : {}) }));
    }
    for (const id of Object.keys(qmap)) if (id.endsWith('#pic') && !courseTopics.some((t) => t.t === id.slice(0, -4))) delete qmap[id];
  }
  // The exam itself: the course's "about the exam" page when it has one, else its practice exams page.
  const examPage = [`${c.dir}/exam-day.html`, `${c.dir}/exams.html`].find(exists);
  if (examPage) {
    const html = fs.readFileSync(path.join(ROOT, examPage), 'utf8');
    const main = (/<main[\s\S]*?<\/main>/i.exec(html) || [html])[0].replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
    const text = stripHtml(main).replace(/This page needs JavaScript\.[^.]*\./g, '').replace(/^.*?›[^›]*›\s*/, '');
    courseTopics.push({ c: c.key, t: 'about-the-exam', n: `${c.name} exam: format and practice exams`, u: `${SITE}/${examPage}`, s: shorten(tidy(text), 900), q: 0, x: 1, k: ['exam', 'format', 'test day', 'how long', 'score', 'questions', 'multiple choice', 'free response'] });
  }
  // Study next: the following topics on the course path.
  const pos = new Map(order.map((id, i) => [id, i]));
  for (const t of courseTopics) {
    const i = pos.get(t.t);
    if (i != null) { t.o = i; t.nx = order.slice(i + 1, i + 3).filter((x) => courseTopics.some((y) => y.t === x)); }
  }
  topics.push(...courseTopics);
  const count = Object.values(qmap).reduce((a, b) => a + b.length, 0);
  if (!count) problems.push(`${c.key}: no questions in the app`);
  const empty = courseTopics.filter((t) => !t.q && !t.x).length;
  if (empty > courseTopics.length * 0.25) problems.push(`${c.key}: ${empty} of ${courseTopics.length} topics have no practice questions`);
  total += count;
  // Shared tables and passages once per course, by key (questions carry sk).
  const stims = {};
  for (const list of Object.values(qmap)) for (const q of list) if (q.sk && STIMS[q.sk]) stims[q.sk] = STIMS[q.sk];
  fs.writeFileSync(path.join(OUT, 'q', `${c.key}.json`), JSON.stringify({ q: qmap, s: stims }));
}
const courses = COURSES.map((c) => ({ key: c.key, name: c.name, url: `${SITE}/${c.dir}/`, practice: `${SITE}/${c.dir}/practice.html`, path: `${SITE}/${c.dir}/path.html`, report: `${SITE}/about.html` }));
fs.writeFileSync(path.join(OUT, 'topics.json'), JSON.stringify({ courses, topics }));
const kinds = { s: 0, m: 0, n: 0, o: 0, p: 0, e: 0, pic: 0 };
for (const f of fs.readdirSync(path.join(OUT, 'q'))) for (const list of Object.values(JSON.parse(fs.readFileSync(path.join(OUT, 'q', f), 'utf8')).q)) for (const q of list) { kinds[q.k || 's']++; if (q.f) kinds.pic++; }
console.log(`chatgpt app data: ${topics.length} topics, ${total} questions (one answer ${kinds.s}, select all ${kinds.m}, number ${kinds.n}, order ${kinds.o}, predict ${kinds.p}, expression ${kinds.e}; ${kinds.pic} with pictures) in ${path.relative(ROOT, OUT)}`);
// The expression graders the card runs for typed answers (calculus, precalculus), copied as they are.
fs.copyFileSync(path.join(ROOT, 'calculus/assets/calc-expr.js'), path.join(OUT, 'calc-expr.js'));
fs.copyFileSync(path.join(ROOT, 'precalculus/assets/pcalc-expr.js'), path.join(OUT, 'pcalc-expr.js'));
if (problems.length) { console.error('chatgpt app data problems:\n  ' + problems.join('\n  ')); process.exit(1); }
