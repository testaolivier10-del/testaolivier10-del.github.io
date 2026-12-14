/* The data the LevlPrep app inside ChatGPT reads (docs/chatgpt-app.md, worker/src/chatgpt-app.js).

     node scripts/build-chatgpt-app.mjs [--out=<dir>]    default .deploy/vault/_app (the API Worker's private assets)

   Writes topics.json (every topic of every course: title, notes page, a short summary from the notes, how many
   questions) and q/<course>.json (that course's multiple-choice questions by topic, with the explanation for the
   right answer and for each option). Only what the free site already shows: notes and practice questions. Left out:
   questions that need a figure or table (stimulus), questions that are not single choice, and questions whose text
   carries math markup or HTML that a plain card cannot show. Read from the published files only, never data/. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSES } from './lib/courses.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.find((a) => a.startsWith('--out='));
const OUT = path.resolve(ROOT, outArg ? outArg.slice(6) : '.deploy/vault/_app');
const SITE = 'https://levlprep.com';

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const plain = (s) => typeof s === 'string' && s.length > 0 && s.length < 900 && !/[\\<>]|\$\$|\{\}/.test(s);
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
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
    out[id] = { title, url: `${SITE}/${dir}/notes/${f}`, summary: shorten(summary, 600) };
  }
  return out;
}

/* A stimulus (table or short passage) kept as simple HTML for the practice card: only text, table and emphasis tags,
   no attributes but colspan, rowspan and scope. Any picture, chart, SVG or math markup and the question is left out. */
const KEEP = new Set(['p', 'b', 'strong', 'i', 'em', 'sub', 'sup', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption', 'ul', 'ol', 'li']);
function stimulusHtml(st) {
  if (!st || typeof st.html !== 'string' || st.html.length > 6000) return null;
  if (/<(svg|img|canvas|math|figure|picture|iframe|video|object)\b|\\\(|\\\[|\$\$/i.test(st.html)) return null;
  const html = st.html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, tag, attrs) => {
      const t = tag.toLowerCase();
      if (!KEEP.has(t)) return '';
      if (m[1] === '/') return `</${t}>`;
      const keep = [...String(attrs).matchAll(/\b(colspan|rowspan|scope)="([a-z0-9]+)"/gi)].map((a) => ` ${a[1].toLowerCase()}="${a[2]}"`).join('');
      return `<${t}${keep}>`;
    })
    .replace(/\s+/g, ' ').trim();
  return html ? { t: clean(st.title || ''), h: html } : null;
}

/* Math is MathML in the banks (AP Calculus, Precalculus and others). Browsers draw MathML natively, so a question
   with math keeps it as cleaned MathML and is marked m: 1; the card then shows its text as HTML. */
const MATH = new Set(['math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'msubsup', 'mfrac', 'msqrt', 'mroot', 'mtext',
  'mspace', 'munder', 'mover', 'munderover', 'mtable', 'mtr', 'mtd', 'mstyle', 'mpadded', 'menclose', 'mphantom', 'annotation',
  'b', 'i', 'em', 'strong', 'sub', 'sup', 'br']);
const MATH_ATTR = /\b(stretchy|mathvariant|display|fence|separator|accent|accentunder|encoding|notation|linethickness|columnalign|class)="([^"<>]{0,60})"/gi;
function mathHtml(str) {
  if (typeof str !== 'string' || str.length > 4000 || !/<math\b/.test(str)) return null;
  let bad = false;
  const out = str.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, tag, attrs) => {
    const t = tag.toLowerCase();
    if (!MATH.has(t)) { bad = true; return ''; }
    if (m[1] === '/') return `</${t}>`;
    const keep = [...String(attrs).matchAll(MATH_ATTR)].map((a) => ` ${a[1].toLowerCase()}="${a[2]}"`).join('');
    return `<${t}${keep}>`;
  });
  return bad ? null : out.replace(/\s+/g, ' ').trim();
}

function addQ(map, topic, q) {
  if (Array.isArray(q.o) && (/<math\b/.test(q.q) || q.o.some((o) => /<math\b/.test(o)) || q.ow.some((o) => /<math\b/.test(o)) || /<math\b/.test(q.w))) {
    const esc = (t) => String(t).replace(/&(?![a-z#0-9]+;)/gi, '&amp;');
    const conv = (t) => (/<math\b/.test(t) ? mathHtml(t) : (/[<>]/.test(t) ? null : esc(t)));
    const qq = conv(q.q), oo = q.o.map(conv), ww = conv(q.w || ''), owo = q.ow.map(conv);
    if (qq == null || oo.some((x) => x == null) || ww == null || owo.some((x) => x == null)) return;
    if (q.o.length < 2 || q.o.length > 6 || !(q.c >= 0 && q.c < q.o.length)) return;
    Object.assign(q, { q: qq, o: oo, w: ww, ow: owo, m: 1 });
    (map[topic] || (map[topic] = [])).push(q);
    return;
  }
  if (!plain(q.q) || !Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6 || !q.o.every(plain)) return;
  if (!(q.c >= 0 && q.c < q.o.length)) return;
  (map[topic] || (map[topic] = [])).push(q);
}

/* AP courses and A&P: bank/<file>.json { items } and bank/<file>-why.json { id: { why: { correct, options } } }. */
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
      if (it.type !== 'single' || it.figure || it.img || !Array.isArray(it.options)) continue;
      let st = null;
      if (it.stimulus) { st = stimulusHtml(stimuli[it.stimulus]); if (!st) continue; }
      const w = (whys[it.id] && whys[it.id].why) || {};
      const q = { id: it.id, q: clean(it.q), o: it.options.map(clean), c: it.correct, w: clean(w.correct || ''), ow: Array.isArray(w.options) ? w.options.map(clean) : [], d: it.diff || null };
      if (st) q.st = st;
      addQ(map, it.topic, q);
    }
  }
  return map;
}

function nremtBank() {
  const map = {};
  const qs = readJson('nremt/assets/questions.json');
  const ow = exists('nremt/assets/option-whys.json') ? readJson('nremt/assets/option-whys.json') : {};
  for (const q of qs) {
    if (q.type && q.type !== 'mcq' && q.type !== 'single') continue;
    if (q.img || q.image || q.figure) continue;
    addQ(map, slug(q.topic || q.domain), { id: 'nremt-' + q.id, q: clean(q.q), o: (q.options || []).map(clean), c: q.correct, w: clean(q.explain || ''), ow: (ow[String(q.id)] || []).map(clean), d: q.diff || null, tn: clean(q.topic || q.domain) });
  }
  return map;
}

function ochemBank() {
  const map = {};
  const bank = readJson('ochem/assets/practice-bank.json');
  for (const topic of Object.keys(bank)) {
    (bank[topic] || []).forEach((q, i) => {
      if (q.type && q.type !== 'mcq') return;
      addQ(map, topic, { id: `ochem-${topic}-${i}`, q: clean(q.q), o: (q.options || []).map(clean), c: q.correct, w: clean(q.why || ''), ow: [], d: q.difficulty || null });
    });
  }
  return map;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'q'), { recursive: true });
const topics = [];
let total = 0;
for (const c of COURSES) {
  const notes = notesOf(c.dir);
  const qmap = c.key === 'nremt' ? nremtBank() : c.key === 'ochem' ? ochemBank() : apBank(c.dir);
  const ids = new Set([...Object.keys(notes), ...Object.keys(qmap)]);
  for (const id of ids) {
    const n = notes[id];
    const qs = qmap[id] || [];
    const title = n ? n.title : (qs[0] && qs[0].tn) || id.replace(/-/g, ' ');
    if (!n && !qs.length) continue;
    topics.push({ c: c.key, t: id, n: title, u: n ? n.url : `${SITE}/${c.dir}/`, s: n ? n.summary : '', q: qs.length });
  }
  for (const id of Object.keys(qmap)) qmap[id].forEach((q) => { delete q.tn; });
  total += Object.values(qmap).reduce((a, b) => a + b.length, 0);
  fs.writeFileSync(path.join(OUT, 'q', `${c.key}.json`), JSON.stringify(qmap));
}
const courses = COURSES.map((c) => ({ key: c.key, name: c.name, url: `${SITE}/${c.dir}/`, practice: `${SITE}/${c.dir}/practice.html`, path: `${SITE}/${c.dir}/` }));
fs.writeFileSync(path.join(OUT, 'topics.json'), JSON.stringify({ courses, topics }));
console.log(`chatgpt app data: ${topics.length} topics, ${total} questions in ${path.relative(ROOT, OUT)}`);
