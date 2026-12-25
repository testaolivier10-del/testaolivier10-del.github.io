/* The LevlPrep app inside ChatGPT (docs/chatgpt-app.md, owner 2026-12-13).

   An MCP server at api.levlprep.com/mcp (Streamable HTTP, stateless, JSON responses), built on the Apps SDK's MCP
   Apps standard. Owner's rule: the app gives what the free site gives, at full quality, and nothing more: notes and
   quick answers for any topic, and practice questions with every choice explained, up to the site's free 15 a day.
   The path, progress, tools, exams, later lessons and free-response grading stay on the site; the app links there
   with utm_source=chatgpt-app so the analytics can follow those visitors. No pricing, no checkout, no upgrade
   prompts inside ChatGPT (OpenAI's app guidelines 1.3 and 5.1).

   Data: _app/topics.json and _app/q/<course>.json in the Worker's private assets (env.VAULT), written by
   scripts/build-chatgpt-app.mjs at every deploy. The vault route never serves them (its paths are lesson pages
   only). Nothing about the person is stored: the daily count is keyed by ChatGPT's anonymous subject id in the
   edge cache for one day. */

const APP_VERSION = '1.4.0';
const APP_WIDGET_URI = 'ui://widget/levlprep-practice-v2.html';
// The address OpenAI approved with 1.3.0. Still served: ChatGPT keeps asking for it until its scan takes the new one.
const APP_WIDGET_OLD = 'ui://widget/levlprep-practice-v1.html';
const APP_WIDGET_MIME = 'text/html;profile=mcp-app';
const APP_FREE_PER_DAY = 15;
const APP_MAX_PER_CALL = 5;
const APP_PH_KEY = 'phc_kj6qUemB9mJAmPtpLF7TqAubBYksUsc5aTs2vXEg685x';   // public project key (assets/analytics.js)
const APP_COURSE_KEYS = ['nremt', 'ochem', 'anp', 'apbio', 'apchem', 'apphys', 'apcalc', 'apstat', 'apenv', 'appsych', 'apprecalc', 'apcalcbc', 'apmacro', 'apmicro', 'aphug', 'genetics'];
const APP_COURSE_WORDS = {
  nremt: ['nremt', 'emt', 'ems', 'paramedic', 'emergency medical', 'prehospital'],
  ochem: ['ochem', 'organic chemistry', 'organic chem', 'orgo', 'o chem'],
  anp: ['anatomy', 'physiology', 'a&p', 'anp', 'a and p', 'anatomy and physiology'],
  apbio: ['ap bio', 'ap biology', 'biology'],
  apchem: ['ap chem', 'ap chemistry', 'general chemistry', 'gen chem', 'chemistry'],
  apphys: ['ap physics', 'physics 1', 'ap physics 1', 'physics'],
  apcalc: ['calc ab', 'calculus ab', 'ap calc', 'ap calculus', 'calculus'],
  apstat: ['ap stats', 'ap statistics', 'statistics', 'stats'],
  apenv: ['apes', 'environmental science', 'ap environmental', 'ap enviro'],
  appsych: ['ap psych', 'ap psychology', 'psychology', 'psych'],
  apprecalc: ['precalc', 'precalculus', 'pre calc', 'pre-calc', 'ap precalculus'],
  apcalcbc: ['calc bc', 'calculus bc', 'ap calc bc'],
  apmacro: ['macro', 'macroeconomics', 'ap macro', 'macroecon'],
  apmicro: ['micro', 'microeconomics', 'ap micro', 'microecon'],
  // Not the bare word: "AP Bio genetics" is AP Biology, and "genetics" alone should offer every course that has it.
  genetics: ['college genetics', 'genetics course', 'genetics class', 'intro genetics', 'introductory genetics'],
  aphug: ['aphg', 'aphug', 'human geography', 'ap human geo', 'ap hug'],
};
/* Words students use that the notes do not (seen in the 2026-12-14 search test). Each adds words to the query. */
const APP_SYNONYMS = [
  [/\b(krebs|tca|citric acid) cycle\b/, 'cellular respiration citric acid cycle'], [/\bglycolysis\b/, 'cellular respiration glycolysis'],
  [/\belectron transport\b/, 'cellular respiration oxidative phosphorylation'], [/\bprotein synthesis\b/, 'transcription translation gene expression'],
  [/\bmitosis\b/, 'mitosis cell cycle cell division'], [/\bnatural selection\b/, 'natural selection evolution'],
  [/\bcpr\b|\bcardiac arrest\b|\baed\b/, 'resuscitation cardiac arrest'], [/\bheart attack\b|\bchest pain\b|\bacs\b/, 'cardiac emergencies'],
  [/\b(childbirth|labor|delivery|pregnan\w*|newborn)\b/, 'obstetric obstetrics childbirth'], [/\bstrokes?\b|\bcva\b/, 'altered mental status stroke'],
  [/\bseizures?\b/, 'altered mental status seizure'], [/\b(overdose|poisoning|naloxone|narcan)\b/, 'poisoning overdose toxicology'],
  [/\b(asthma|copd|shortness of breath|dyspnea)\b/, 'respiratory emergencies'], [/\banaphyla\w*\b|\bepipen\b/, 'allergic reactions anaphylaxis'],
  [/\b(triage|mass casualty|mci)\b/, 'incident management mass casualty triage'], [/\bsplint\w*\b|\bfractures?\b/, 'musculoskeletal trauma fracture'],
  [/\bspinal (injury|immobili\w*)\b|\bc spine\b/, 'head neck spine trauma'], [/\bburns?\b/, 'burns soft tissue'],
  [/\bderivatives?\b/, 'derivative derivatives differentiation'], [/\bintegrals?\b|\bantiderivatives?\b/, 'integration integral'],
  [/\bln\b|\bnatural log\b/, 'logarithm ln'], [/\blogs?\b/, 'logarithm logarithmic'], [/\btrig\b/, 'trigonometry trigonometric'],
  [/\bu sub\w*\b/, 'integration by substitution'], [/\bseries\b/, 'series convergence'],
  [/\bsupply and demand\b/, 'demand supply market equilibrium'], [/\bgdp\b/, 'gross domestic product gdp'], [/\bmonopol\w*\b/, 'monopoly'],
  [/\bfed\b|\binterest rates?\b/, 'monetary policy federal reserve'], [/\bopportunity cost\b/, 'opportunity cost production possibilities'],
  [/\bhypothesis tests?\b|\bp values?\b|\bsignificance tests?\b/, 'significance test hypothesis p value'], [/\bt tests?\b/, 't test mean'],
  [/\bchi square\b/, 'chi square'], [/\bnormal distribution\b|\bz scores?\b/, 'normal distribution z score'], [/\bregression\b/, 'regression least squares'],
  [/\bkinematics\b/, 'motion kinematics velocity acceleration'], [/\bprojectiles?\b/, 'projectile two dimensions'], [/\bnewton'?s laws?\b/, 'newton law force'],
  [/\btitrations?\b/, 'titration acid base'], [/\bgas laws?\b|\bideal gas\b/, 'ideal gas law'], [/\bstoich\w*\b/, 'stoichiometry mole'],
  [/\bsn ?1\b/, 'sn1'], [/\bsn ?2\b/, 'sn2'], [/\be ?1\b/, 'e1'], [/\be ?2\b/, 'e2'], [/\bnmr\b/, 'nmr spectroscopy'], [/\bir\b/, 'ir infrared spectroscopy'],
  [/\bpavlov\b/, 'classical conditioning'], [/\bskinner\b|\breinforcement\b/, 'operant conditioning'], [/\bpiaget\b/, 'cognitive development piaget'],
  [/\bdtm\b|\bdemographic transition\b/, 'demographic transition'], [/\bpopulation pyramids?\b/, 'population composition pyramid'],
];
const APP_STOP = new Set(['ap', 'the', 'and', 'of', 'in', 'on', 'for', 'to', 'a', 'an', 'questions', 'question', 'practice', 'quiz', 'notes', 'help', 'me', 'with', 'about', 'what', 'is', 'are', 'how', 'do', 'does', 'i', 'my', 'test', 'exam', 'study', 'explain', 'give', 'some', 'review', 'levlprep', 'please', 'easy', 'easier', 'hard', 'harder', 'difficult', 'challenging', 'tough', 'basic', 'advanced']);

let appTopics = null;
let appIdx = null;
const appBanks = {};

async function appAsset(env, file) {
  if (!env.VAULT) throw new Error('app data not deployed');
  const r = await env.VAULT.fetch(new Request('https://vault.internal/_app/' + file));
  if (!r.ok) throw new Error('app data missing: ' + file + ' ' + r.status);
  return r.json();
}
async function appIndex(env) {
  if (!appTopics) { appTopics = await appAsset(env, 'topics.json'); appIdx = null; }
  return appTopics;
}
/* { q: { topic: [questions] }, s: { stimulus key: { t, h } } } */
async function appBank(env, course) {
  if (!appBanks[course]) appBanks[course] = await appAsset(env, 'q/' + course + '.json');
  return appBanks[course];
}

function appLink(url, tool) {
  const u = new URL(url);
  u.searchParams.set('utm_source', 'chatgpt-app');
  u.searchParams.set('utm_medium', 'app');
  u.searchParams.set('utm_campaign', tool);
  return u.toString();
}

/* Lower case, accents folded ("Châtelier" is "chatelier"), "&" read as "and". */
export function appNorm(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function appWords(s) { return appNorm(s).split(' ').filter((w) => w.length > 0); }
function appStem(w) {
  if (w.length <= 4) return w;
  return w.replace(/(ization|isation|ations|ation|ings|ing|ies|ied|es|ed|s)$/, (m) => (m === 'ies' || m === 'ied' ? 'y' : '')) || w;
}

/* A course from an explicit key, or from words in the query ("ap bio cell respiration"). */
export function appGuessCourse(course, query) {
  if (course && APP_COURSE_KEYS.includes(course)) return course;
  const q = ' ' + appNorm(query) + ' ';
  let best = null, bestLen = 0;
  for (const key of APP_COURSE_KEYS) {
    for (const w of APP_COURSE_WORDS[key]) {
      const n = appNorm(w);
      if (q.includes(' ' + n + ' ') && n.length > bestLen) { best = key; bestLen = n.length; }
    }
  }
  return best;
}

/* Search index, built once per Worker: each topic's word stems by field, and how rare each stem is (rare words
   decide more than common ones, so "hypothesis" outweighs "test"). */
function appSearchIndex(index) {
  if (appIdx && appIdx.src === index) return appIdx;
  const df = new Map();
  const rows = index.topics.map((t) => {
    const title = new Set(appWords(t.n).map(appStem));
    const terms = new Set((t.k || []).flatMap(appWords).map(appStem));
    const id = new Set(appWords(t.t).map(appStem));
    const sum = new Set(appWords((t.qa ? t.qa.q + ' ' : '') + t.s).map(appStem));
    for (const w of new Set([...title, ...terms, ...id])) df.set(w, (df.get(w) || 0) + 1);
    return { t, title, terms, id, sum, ntitle: ' ' + appNorm(t.n) + ' ' };
  });
  const n = rows.length;
  const idf = (w) => Math.log(1 + n / (1 + (df.get(w) || 0)));
  appIdx = { src: index, rows, idf };
  return appIdx;
}

/* Expands what the student typed with the words LevlPrep's notes use, and drops filler words. */
function appQueryWords(query, course) {
  let q = ' ' + appNorm(query) + ' ';
  for (const [re, add] of APP_SYNONYMS) if (re.test(q)) q += ' ' + add + ' ';
  const courseWords = new Set(course ? APP_COURSE_WORDS[course].flatMap(appWords) : []);
  return [...new Set(q.split(' ').filter((w) => w && !APP_STOP.has(w) && !courseWords.has(w)))];
}

export function appSearch(index, query, course, limit) {
  const { rows, idf } = appSearchIndex(index);
  const words = appQueryWords(query, course);
  const typed = appWords(query).filter((w) => !APP_STOP.has(w));
  const phrase = typed.length > 1 ? ' ' + typed.join(' ') + ' ' : null;
  const stems = words.map((w) => [w, appStem(w), idf(appStem(w))]);
  const scored = [];
  for (const r of rows) {
    const t = r.t;
    if (course && t.c !== course) continue;
    let score = 0, hits = 0;
    for (const [, st, wt] of stems) {
      let s = 0;
      if (r.title.has(st)) s = 6; else if (r.terms.has(st)) s = 3.5; else if (r.id.has(st)) s = 3; else if (r.sum.has(st)) s = 1;
      if (s) { hits++; score += s * wt; }
    }
    if (!stems.length) score = t.q > 0 ? 1 : 0.5;
    else if (!score) continue;
    if (phrase && r.ntitle.includes(phrase)) score += 12;
    if (stems.length) score *= 0.6 + 0.4 * (hits / stems.length);
    if (t.area) score *= 0.9;   // an NREMT chapter beats the broad exam area with the same words
    if (t.x && !/\b(exam|test day|format|how long|score|scoring|register|retake)\b/.test(appNorm(query))) continue;
    scored.push({ t, score: score + (t.q > 0 ? 0.25 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.t);
}

function appCourse(index, key) {
  return index.courses.find((c) => c.key === key) || null;
}

function appShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

async function appSha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
  return [...new Uint8Array(d)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Who is asking, for the daily count and for not repeating questions: ChatGPT's anonymous subject id, or the MCP
   session id this server gives each connection (Claude and other clients). Only a hash is used as a key. */
async function appUserKey(reqMeta, session) {
  const subject = reqMeta && (reqMeta['openai/subject'] || reqMeta['openai/user']);
  if (subject) return 'u' + await appSha('levlprep-app:' + subject);
  if (session) return 's' + await appSha('levlprep-app:' + session);
  return null;
}

async function appCacheGet(key) {
  if (typeof caches === 'undefined') return null;
  try { const r = await caches.default.match(new Request('https://app.levlprep.internal/' + key)); return r ? await r.text() : null; } catch { return null; }
}
async function appCachePut(key, value, seconds) {
  if (typeof caches === 'undefined') return;
  try { await caches.default.put(new Request('https://app.levlprep.internal/' + key), new Response(value, { headers: { 'Cache-Control': 'max-age=' + seconds } })); } catch { /* best effort */ }
}

/* The site's free daily amount per user. Kept in this data center's edge cache for the day, so it is approximate,
   never stored with anything else. */
async function appQuota(user, want) {
  if (!user) return { allowed: want, left: null };
  const key = 'quota/' + user + '/' + new Date().toISOString().slice(0, 10);
  const used = Number(await appCacheGet(key)) || 0;
  const allowed = Math.max(0, Math.min(want, APP_FREE_PER_DAY - used));
  if (allowed > 0) await appCachePut(key, String(used + allowed), 90000);
  return { allowed, left: APP_FREE_PER_DAY - used - allowed };
}

/* Questions this user saw on this topic in the last 30 days, so a new set brings new questions first. */
async function appSeen(user, course, topic) {
  if (!user) return [];
  try { return JSON.parse(await appCacheGet('seen/' + user + '/' + course + '/' + topic) || '[]'); } catch { return []; }
}
async function appSaveSeen(user, course, topic, ids) {
  if (!user) return;
  await appCachePut('seen/' + user + '/' + course + '/' + topic, JSON.stringify(ids.slice(-300)), 30 * 86400);
}

/* Memory across chats (docs/chatgpt-app.md, owner 2026-12-14): every checked answer is stored against the scrambled
   user key in Supabase app_progress (scripts/sql/migrations/2026-12a-app-progress.sql), so study_plan and review
   mode know what this student missed in earlier chats. ChatGPT gives a stable anonymous id per user; clients
   without one get a key per connection, so their memory lasts as long as the connection. */
function appSbReady(env) { return !!(env && env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY); }
async function appSb(env, path, init) {
  const r = await fetch(env.SUPABASE_URL + path, { ...init, headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_KEY, 'Content-Type': 'application/json', ...((init && init.headers) || {}) } });
  if (!r.ok) throw new Error('supabase ' + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
async function appHistory(env, user, course) {
  if (!user || !appSbReady(env)) return [];
  const q = '/rest/v1/app_progress?select=course,topic,qid,right_n,wrong_n,last_ok,last_at&user_key=eq.' + encodeURIComponent(user) +
    (course ? '&course=eq.' + encodeURIComponent(course) : '') + '&order=last_at.desc&limit=2000';
  try { return (await appSb(env, q)) || []; } catch { return []; }
}
/* A token the card sends back with its results, so answers are stored for the user the questions were shown to. */
async function appSign(env, user) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('levlprep-app-rt:' + (env.SUPABASE_SERVICE_KEY || 'dev')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(user));
  return user + '.' + [...new Uint8Array(sig)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function appVerify(env, token) {
  const t = String(token || ''); const dot = t.lastIndexOf('.');
  if (dot < 8) return null;
  const user = t.slice(0, dot);
  return (await appSign(env, user)) === t ? user : null;
}
/* Per topic: answered, right, missed now (last answer wrong). */
export function appSummarize(rows) {
  const topics = new Map();
  for (const r of rows) {
    const k = r.course + '|' + r.topic;
    const t = topics.get(k) || { course: r.course, topic: r.topic, answered: 0, right: 0, missed: 0, last: r.last_at };
    t.answered += r.right_n + r.wrong_n; t.right += r.right_n; if (!r.last_ok) t.missed++;
    if (r.last_at > t.last) t.last = r.last_at;
    topics.set(k, t);
  }
  return [...topics.values()].map((t) => ({ ...t, pct: t.answered ? Math.round((100 * t.right) / t.answered) : 0 }));
}

export function appDifficulty(text, explicit) {
  if (explicit === 'easy') return 1; if (explicit === 'medium') return 2; if (explicit === 'hard') return 3;
  if (explicit === 'mixed') return 0;
  const t = appNorm(text);
  if (/\b(easy|easier|basic|beginner|simple|warm up)\b/.test(t)) return 1;
  if (/\b(hard|harder|hardest|difficult|challenging|tough|advanced|tricky)\b/.test(t)) return 3;
  return 0;
}

/* The set: unseen first, one question per shared table, the asked difficulty when the topic has enough of it,
   questions with an explanation for every option preferred, easier first. */
export function appPick(pool, n, seen, diff) {
  const seenSet = new Set(seen);
  let cand = pool.filter((q) => !seenSet.has(q.id));
  let reset = false;
  if (cand.length < n) { cand = pool.slice(); reset = true; }
  if (diff) {
    const at = cand.filter((q) => (q.d || 2) === diff);
    const near = cand.filter((q) => Math.abs((q.d || 2) - diff) === 1);
    cand = at.length >= n ? at : at.concat(near.filter((q) => !at.includes(q))).length >= n ? at.concat(near.filter((q) => !at.includes(q))) : cand;
  }
  const rich = (q) => (q.ow && q.ow.length ? 0 : 1);
  const sorted = appShuffle(cand).sort((a, b) => rich(a) - rich(b));
  const out = [], tables = new Set();
  for (const q of sorted) {
    if (out.length >= n) break;
    if (q.sk && tables.has(q.sk)) continue;
    if (q.sk) tables.add(q.sk);
    out.push(q);
  }
  for (const q of sorted) { if (out.length >= n) break; if (!out.includes(q)) out.push(q); }
  out.sort((a, b) => (a.d || 2) - (b.d || 2));
  return { picked: out, reset };
}

function appPool(bank, topic, pics) {
  const lists = topic.b ? topic.b.map((k) => bank.q[k] || []) : [bank.q[topic.t] || [], pics ? bank.q[topic.t + '#pic'] || [] : []];
  let pool = lists.flat();
  if (topic.ids) { const ids = new Set(topic.ids); pool = pool.filter((q) => ids.has(q.id)); }
  return pool;
}

/* Anonymous use counts in PostHog (docs/tracking-plan.md): which tool, course and topic, how many questions. No
   text the student typed, no person profile. */
function appTrack(ctx, user, event, props) {
  if (!ctx || typeof ctx.waitUntil !== 'function') return;
  const body = JSON.stringify({ api_key: APP_PH_KEY, event, distinct_id: user || 'app-anonymous', properties: { ...props, app_version: APP_VERSION, $process_person_profile: false, $lib: 'levlprep-app' } });
  ctx.waitUntil(fetch('https://us.i.posthog.com/i/v0/e/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => {}));
}

/* Tools. OpenAI approved 1.3.0 on 2026-12-24; with CHATGPT_APP_V2 = "on" (1.4.0) the
   practice tool also takes a difficulty and specific question ids, and the card can ask for more (docs/chatgpt-app.md). */
function appTools(v2) {
  const practice = {
    name: 'practice_questions',
    title: 'Practice with LevlPrep questions',
    description: 'Show 1 to 5 LevlPrep practice questions in an interactive card where the student picks an answer, checks it and sees why every choice is right or wrong. Use it whenever a student wants to practice, be quizzed or test themselves on a topic in one of LevlPrep\'s courses. Give course and topic from search_topics, or a query. The answers are only in the card: do not state the correct answers in your reply, let the student work through the card.',
    inputSchema: { type: 'object', properties: { course: { type: 'string', enum: APP_COURSE_KEYS }, topic: { type: 'string', description: 'Topic id from search_topics.' }, query: { type: 'string', description: 'What to practice, when no topic id is known.' }, count: { type: 'integer', minimum: 1, maximum: APP_MAX_PER_CALL, description: 'How many questions, default 3.' }, mode: { type: 'string', enum: ['new', 'review'], description: 'new (default): questions the student has not seen yet. review: questions this student got wrong before, in this chat or earlier ones (for "review my mistakes", "what did I miss").' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    _meta: { ui: { resourceUri: APP_WIDGET_URI }, 'openai/outputTemplate': APP_WIDGET_URI, 'openai/toolInvocation/invoking': 'Getting questions…', 'openai/toolInvocation/invoked': 'Questions ready', 'openai/widgetAccessible': true },
  };
  practice.description += ' LevlPrep remembers each student\'s answers across chats: new questions never repeat ones already seen, and mode "review" brings back the ones they got wrong.';
  const plan = {
    name: 'study_plan',
    title: 'See what to study next',
    description: 'Show what this student has practiced with LevlPrep across all their chats: accuracy per topic, the topics they are weakest in, how many missed questions are waiting for review, and what to study next on the LevlPrep path. Use it when the student asks how they are doing, what to study today, what they should review, or what they keep getting wrong. Then offer practice_questions (mode review for their misses, or a weak or next topic).',
    inputSchema: { type: 'object', properties: { course: { type: 'string', enum: APP_COURSE_KEYS, description: 'Optional: one course only.' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  };
  const record = {
    name: 'record_results',
    title: 'Save practice results',
    description: 'Used by the LevlPrep practice card to save which questions the student got right or wrong. Not for the assistant.',
    inputSchema: { type: 'object', properties: { token: { type: 'string' }, course: { type: 'string', enum: APP_COURSE_KEYS }, results: { type: 'array', maxItems: 10, items: { type: 'object', properties: { id: { type: 'string' }, topic: { type: 'string' }, ok: { type: 'boolean' } }, required: ['id', 'ok'] } } }, required: ['token', 'course', 'results'], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    _meta: { ui: { visibility: ['app'] }, 'openai/visibility': 'private', 'openai/widgetAccessible': true },
  };
  if (v2) {
    practice.description += ' Use difficulty when the student asks for easier or harder questions, and question_ids to repeat questions the student missed (the card reports them).';
    practice.inputSchema.properties.difficulty = { type: 'string', enum: ['easy', 'medium', 'hard', 'mixed'], description: 'Question difficulty, default mixed (easier first).' };
    practice.inputSchema.properties.question_ids = { type: 'array', items: { type: 'string' }, maxItems: APP_MAX_PER_CALL, description: 'Repeat these questions (ids the card reported as missed).' };
    practice._meta['openai/widgetAccessible'] = true;
  }
  return [
    {
      name: 'search_topics',
      title: 'Find LevlPrep topics',
      description: 'Find topics in LevlPrep\'s free courses (NREMT-EMT, Organic Chemistry, Anatomy & Physiology, college Genetics, and AP Biology, Chemistry, Physics 1, Calculus AB and BC, Precalculus, Statistics, Environmental Science, Psychology, Macroeconomics, Microeconomics, Human Geography). Use it when a student names a subject or topic to study, to get the course and topic ids that get_notes and practice_questions take.',
      inputSchema: { type: 'object', properties: { query: { type: 'string', minLength: 1, description: 'What the student wants to study, e.g. "SN1 vs SN2" or "AP Bio cellular respiration".' }, course: { type: 'string', enum: APP_COURSE_KEYS, description: 'Optional course key when it is known.' } }, required: ['query'], additionalProperties: false },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    {
      name: 'get_notes',
      title: 'Get LevlPrep notes',
      description: 'Get the short explanation of one LevlPrep topic from its notes page, with a link to the full free notes. Use it when a student wants a topic explained or summarized. Take course and topic from search_topics.',
      inputSchema: { type: 'object', properties: { course: { type: 'string', enum: APP_COURSE_KEYS }, topic: { type: 'string', minLength: 1, description: 'Topic id from search_topics.' } }, required: ['course', 'topic'], additionalProperties: false },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    practice,
    plan,
    record,
  ];
}

function appText(text, structured, meta) {
  const r = { content: [{ type: 'text', text }] };
  if (structured) r.structuredContent = structured;
  if (meta) r._meta = meta;
  return r;
}

function appMin(s) { const m = Math.round((s || 0) / 60); return m ? m + ' min' : ''; }

async function appCall(env, name, args, reqMeta, ctx, session) {
  args = args || {};
  const v2 = env.CHATGPT_APP_V2 === 'on';
  const pics = v2 && env.CHATGPT_APP_PICS === 'on';
  const index = await appIndex(env);
  const user = await appUserKey(reqMeta, session);
  const findTopic = (c, t) => index.topics.find((x) => x.c === c && x.t === t);
  if (name === 'search_topics') {
    const course = appGuessCourse(args.course, args.query);
    const found = appSearch(index, args.query, course, 8);
    appTrack(ctx, user, 'app_search', { course: course || 'any', results: found.length, top_course: found[0] ? found[0].c : null, top_topic: found[0] ? found[0].t : null });
    if (!found.length) return appText('No LevlPrep topic matched. LevlPrep covers NREMT-EMT, Organic Chemistry, Anatomy & Physiology, college Genetics and 12 AP courses: try the course name with the topic, or answer from your own knowledge without LevlPrep.', { topics: [] });
    const topics = found.slice(0, 6).map((t) => ({ course: t.c, course_name: (appCourse(index, t.c) || {}).name, topic: t.t, title: t.n, questions: t.q, notes_url: appLink(t.u, 'search'), video: t.v ? true : undefined }));
    const courses = [...new Set(topics.map((t) => t.course))];
    const note = !course && courses.length > 1 ? `\n\nThese match in ${courses.length} courses. If you do not know which course the student is taking, ask before choosing.` : '';
    return appText(topics.map((t) => `${t.course_name}: ${t.title} (course ${t.course}, topic ${t.topic}, ${t.questions} practice questions${t.video ? ', has a video lesson' : ''})`).join('\n') + note, { topics });
  }
  if (name === 'get_notes') {
    const t = findTopic(args.course, args.topic);
    if (!t) return appText('That topic was not found. Use search_topics first.', null);
    const c = appCourse(index, t.c);
    const next = (t.nx || []).map((id) => findTopic(t.c, id)).filter(Boolean).map((x) => ({ topic: x.t, title: x.n }));
    const out = { course: t.c, course_name: c ? c.name : t.c, topic: t.t, title: t.n, summary: t.s, quick_answer: t.qa ? t.qa.a : undefined, notes_url: appLink(t.u, 'notes'), practice_url: t.p ? appLink(t.p, 'notes') : undefined, questions: t.q, video: t.v ? { title: t.v.t, url: appLink('https://www.youtube.com/watch?v=' + t.v.id, 'notes'), length: appMin(t.v.s) } : undefined, study_next: next.length ? next : undefined };
    appTrack(ctx, user, 'app_notes', { course: t.c, topic: t.t, has_video: !!t.v });
    let text = `${out.course_name}: ${t.n}\n\n`;
    if (t.qa) text += `In short (${t.qa.q}): ${t.qa.a}\n\n`;
    const same = t.qa && t.s && t.s.slice(0, 60) === t.qa.a.slice(0, 60);
    text += `${same ? '' : (t.s || 'The notes page explains this topic in full.') + '\n\n'}Full notes, free: ${out.notes_url}`;
    if (out.video) text += `\nVideo lesson${out.video.length ? ' (' + out.video.length + ')' : ''}: ${out.video.title} ${out.video.url}`;
    if (t.q) text += `\nLevlPrep has ${t.q} practice questions on this topic.`;
    if (next.length) text += `\nStudy next on the LevlPrep path: ${next.map((x) => x.title).join('; ')}.`;
    text += `\n\nBase your explanation on this summary, keep it focused, and include the notes link${out.video ? ' and mention the video' : ''}. Do not write a quiz of your own: if the student wants to practice, call practice_questions${t.q ? ` with course ${t.c} and topic ${t.t}` : ''}.`;
    return appText(text, out);
  }
  if (name === 'record_results') {
    const who = await appVerify(env, args.token);
    if (!who || !APP_COURSE_KEYS.includes(args.course) || !Array.isArray(args.results)) return appText('Not saved.', { saved: 0 });
    const rows = args.results.slice(0, 10).filter((r) => r && typeof r.id === 'string' && typeof r.ok === 'boolean')
      .map((r) => ({ course: args.course, topic: String(r.topic || '').slice(0, 120), qid: r.id.slice(0, 160), ok: r.ok }));
    if (!rows.length || !appSbReady(env)) return appText('Not saved.', { saved: 0 });
    try { await appSb(env, '/rest/v1/rpc/app_record', { method: 'POST', body: JSON.stringify({ p_user: who, p_rows: rows }) }); } catch { return appText('Not saved.', { saved: 0 }); }
    appTrack(ctx, who, 'app_record', { course: args.course, n: rows.length, right: rows.filter((r) => r.ok).length });
    return appText('Saved.', { saved: rows.length });
  }
  if (name === 'study_plan') {
    const course = args.course && APP_COURSE_KEYS.includes(args.course) ? args.course : null;
    const rows = await appHistory(env, user, course);
    appTrack(ctx, user, 'app_plan', { course: course || 'any', answered: rows.length });
    if (!rows.length) {
      return appText(`No LevlPrep practice saved for this student yet${course ? ' in ' + (appCourse(index, course) || {}).name : ''}. LevlPrep keeps track from the first practice set on, across chats. Ask which course they are studying (or use the one they named) and start with practice_questions; after a set or two, study_plan will show their weak topics and the questions to review.`, { answered: 0, topics: [] });
    }
    const sum = appSummarize(rows).sort((a, b) => (a.last < b.last ? 1 : -1));
    const name = (t) => { const x = findTopic(t.course, t.topic); return x ? x.n : t.topic.replace(/-/g, ' '); };
    const cname = (k) => (appCourse(index, k) || {}).name || k;
    const weak = sum.filter((t) => t.answered >= 3).sort((a, b) => a.pct - b.pct).slice(0, 3);
    const missed = rows.filter((r) => !r.last_ok).length;
    const courses = [...new Set(sum.map((t) => t.course))];
    const lastTopic = sum[0] ? findTopic(sum[0].course, sum[0].topic) : null;
    const nextUp = lastTopic && (lastTopic.nx || []).map((id) => findTopic(lastTopic.c, id)).find((x) => x && x.q > 0 && !sum.some((t) => t.course === x.c && t.topic === x.t));
    const total = rows.reduce((a, r) => a + r.right_n + r.wrong_n, 0), right = rows.reduce((a, r) => a + r.right_n, 0);
    const out = { answered: total, pct: total ? Math.round((100 * right) / total) : 0, missed_to_review: missed, courses: courses.map(cname),
      topics: sum.slice(0, 12).map((t) => ({ course: t.course, topic: t.topic, title: name(t), answered: t.answered, pct: t.pct, missed: t.missed })),
      weakest: weak.map((t) => ({ course: t.course, topic: t.topic, title: name(t), pct: t.pct, answered: t.answered })),
      next_on_path: nextUp ? { course: nextUp.c, topic: nextUp.t, title: nextUp.n } : undefined,
      path_url: appLink(appCourse(index, courses[0]).path, 'plan') };
    let text = `LevlPrep progress for this student (all their chats${course ? ', ' + cname(course) : ''}): ${total} questions answered, ${out.pct}% right, ${missed} missed question${missed === 1 ? '' : 's'} waiting for review.\n`;
    text += 'By topic, most recent first: ' + out.topics.map((t) => `${t.title} (${cname(t.course)}) ${t.pct}% of ${t.answered}${t.missed ? ', ' + t.missed + ' to review' : ''}`).join('; ') + '.\n';
    if (weak.length) text += 'Weakest: ' + weak.map((t) => `${name(t)} ${t.pct}%`).join(', ') + '.\n';
    if (nextUp) text += `Next on the LevlPrep path after ${lastTopic.n}: ${nextUp.n} (course ${nextUp.c}, topic ${nextUp.t}).\n`;
    text += `\nGive the student a short plan from this (two or three lines): ${missed ? 'first review their missed questions with practice_questions mode review, ' : ''}${weak.length ? 'then their weakest topic, ' : ''}${nextUp ? 'then the next topic on the path. ' : ''}Offer to start the first step now. Do not invent numbers that are not above.`;
    return appText(text, out);
  }
  if (name === 'practice_questions') {
    const count = Math.max(1, Math.min(APP_MAX_PER_CALL, Number(args.count) || 3));
    const diff = appDifficulty((args.query || '') + ' ' + (args.topic || ''), v2 ? args.difficulty : undefined);
    let course = appGuessCourse(args.course, args.query);
    let topic = course && args.topic ? index.topics.find((x) => x.c === course && x.t === args.topic && x.q > 0) : null;
    let note = '';
    const review = args.mode === 'review';
    let reviewRows = null;
    if (review) {
      const hist = (await appHistory(env, user, course)).filter((r) => !r.last_ok && (!topic || r.topic === topic.t || (topic.b || []).length));
      if (!hist.length) return appText(`This student has no missed LevlPrep questions to review${course ? ' in ' + (appCourse(index, course) || {}).name : ''} yet. Offer a new set with practice_questions instead (mode new), or study_plan to see their progress.`, { review: true, count: 0 });
      if (!course) course = hist[0].course;
      reviewRows = hist.filter((r) => r.course === course);
      if (!topic) topic = findTopic(course, reviewRows[0].topic) || index.topics.find((x) => x.c === course && x.q > 0);
    }
    if (!topic && !review) {
      const found = appSearch(index, args.query || args.topic || '', course, 10);
      topic = found.find((t) => t.q > 0) || null;
      if (topic && found[0] && found[0] !== topic) note = ` The closest topic, ${found[0].n}, has no practice questions yet, so these are from ${topic.n}.`;
      if (topic) course = topic.c;
    }
    if (!topic) return appText('No practice questions matched. Use search_topics to find a topic with questions.', null);
    if (topic.x) return appText(`That is ${topic.n}, an information page. Use get_notes with course ${topic.c} and topic ${topic.t} to explain it, or practice a topic of the course.`, null);
    const c = appCourse(index, course);
    const bank = await appBank(env, course);
    const pool = appPool(bank, topic, pics);
    const links = { notes: appLink(topic.u, 'practice'), practice: appLink(topic.p || c.practice, 'practice'), path: appLink(c.path, 'practice'), report: 'mailto:hello@levlprep.com' };
    if (topic.v) links.video = appLink('https://www.youtube.com/watch?v=' + topic.v.id, 'practice');
    const next = (topic.nx || []).map((id) => findTopic(course, id)).filter(Boolean).map((x) => ({ topic: x.t, title: x.n, url: appLink(x.u, 'practice') }));
    const base = { course, course_name: c.name, topic: topic.t, topic_title: topic.n, links, next, v2: v2 || undefined };
    let chosen;
    const wantIds = reviewRows ? reviewRows.map((r) => r.qid).slice(0, 40) : (v2 && Array.isArray(args.question_ids) ? args.question_ids.slice(0, APP_MAX_PER_CALL).map(String) : null);
    if (wantIds && wantIds.length) {
      const all = Object.values(bank.q).flat();
      const byId = new Map(all.map((q) => [q.id, q]));
      chosen = wantIds.map((id) => byId.get(id)).filter((q) => q && (pics || !q.f)).slice(0, count);
      if (reviewRows) { base.review = true; base.topic_title = 'Review: questions you missed'; }
    }
    const quota = await appQuota(user, Math.min(count, (chosen || pool).length));
    if (!quota.allowed) {
      appTrack(ctx, user, 'app_practice_limit', { course, topic: topic.t });
      return appText(`That is today's ${APP_FREE_PER_DAY} free LevlPrep practice questions in this chat. They come back tomorrow, and the free LevlPrep site has its own daily questions, notes and a study path: ${links.practice}`, { ...base, count: 0, limit_reached: true }, { questions: [] });
    }
    let reset = false;
    if (!chosen) {
      const hist = await appHistory(env, user, course);
      const seen = [...new Set((await appSeen(user, course, topic.t)).concat(hist.map((r) => r.qid)))];
      ({ picked: chosen, reset } = appPick(pool, quota.allowed, seen, diff));
      await appSaveSeen(user, course, topic.t, (reset ? [] : seen).concat(chosen.map((q) => q.id)));
    }
    chosen = chosen.slice(0, quota.allowed);
    const picked = chosen.map((q) => {
      const rr = reviewRows && reviewRows.find((r) => r.qid === q.id);
      const o = { id: q.id, t: rr ? rr.topic : topic.t, k: q.k || 's', q: q.q, o: q.o, c: q.c, w: q.w, ow: q.ow, d: q.d || 2, m: q.m || 0 };
      if (q.a) o.a = q.a;
      if (q.v) o.v = q.v;
      if (q.x) { o.x = q.x; o.g = q.g; }
      if (q.f && pics) o.f = q.f;
      if (q.sk && bank.s && bank.s[q.sk]) o.st = bank.s[q.sk];
      return o;
    });
    appTrack(ctx, user, 'app_practice', { course, topic: topic.t, asked: count, shown: picked.length, difficulty: diff || 'mixed', repeat: !!(wantIds && wantIds.length), pool: pool.length });
    // What each question asks, so the assistant describes the set accurately instead of guessing (seen 2026-12-13:
    // it invented a "topics covered" list). The question only, never the choices or the answer.
    const stem = (q) => { const t = String(q.q).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); return t.length > 140 ? t.slice(0, 137) + '…' : t; };
    const kinds = { s: '', m: ' (select all that apply)', n: ' (type a number)', o: ' (put in order)', p: ' (predict each change)', e: ' (type an expression)' };
    const fewer = !reviewRows && picked.length < count ? ` This topic has ${pool.length < count ? 'only ' + pool.length + ' questions' : 'fewer questions left today'}, so the set has ${picked.length}.` : '';
    const level = diff ? ` Difficulty: ${['', 'easier', 'medium', 'harder'][diff]} questions${pool.some((q) => (q.d || 2) === diff) ? '' : ' (this topic has none at that level, so a mix)'}.` : '';
    return appText(
      (reviewRows ? `Showing ${picked.length} question${picked.length > 1 ? 's' : ''} this student got wrong before (${c.name}, ${reviewRows.length} waiting in all), so they can try again.` : `Showing ${picked.length} practice question${picked.length > 1 ? 's' : ''} on ${topic.n} (${c.name}) in the card.`) + `${note}${fewer}${level}${reset ? ' The student has seen every question on this topic recently, so some repeat.' : ''} The questions ask:\n` +
        picked.map((q, k) => `${k + 1}. ${stem(q)}${kinds[q.k]}`).join('\n') +
        `\n\nReply in one or two short sentences that point the student to the card above. Do not list topics, do not restate or summarize these questions, do not write questions of your own, and do not answer or hint at the answers (they are only in the card). When the student finishes, the card tells you the score and which questions were missed: then offer to explain those or to practice them again. LevlPrep saves every answer, so in this or a later chat study_plan shows their progress and practice_questions with mode review brings back what they missed.`,
      { ...base, count: picked.length, left_today: quota.left, rt: user ? await appSign(env, user) : undefined },
      { questions: picked },
    );
  }
  throw Object.assign(new Error('Unknown tool: ' + name), { code: -32602 });
}

/* The practice card. MCP Apps bridge (ui/initialize, ui/notifications/tool-result, ui/message,
   ui/update-model-context, ui/open-link), with window.openai as a fallback. One question at a time; select, then Check
   (the site's rule); every option's explanation after checking. One answer, select all and number questions; a hint
   that rules out one wrong choice; "Ask about this question"; the score goes back to the chat; retry the misses.
   Keys: 1 to 8 pick, Enter checks and moves on. No backslashes in this template (they would be eaten). */
const APP_WIDGET_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--ink:#14211d;--muted:#5b6b66;--line:#dfe6e3;--band:#16332e;--ok:#1f7a4d;--okbg:#e8f5ee;--no:#b3261e;--nobg:#fdeceb;--gold:#ffd43b;--card:#fff;--bg:#f6f8f7;--focus:#2563eb}
@media (prefers-color-scheme:dark){:root{--ink:#e8efec;--muted:#a7b5b0;--line:#33413c;--card:#1b2420;--bg:#121916;--okbg:#17321f;--nobg:#3a1b19;--focus:#93c5fd}}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:transparent}
.wrap{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.top{background:var(--band);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.top b{font-size:14px}.top span{font-size:12px;opacity:.85}.brand{font-weight:800;letter-spacing:.01em}
.bar{height:4px;background:rgba(255,255,255,.18)}.bar i{display:block;height:100%;background:var(--gold);transition:width .25s}
.body{padding:16px}.stim{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:14px;overflow-x:auto;max-height:560px;overflow-y:auto}
.stim table{border-collapse:collapse;font-size:13px}.stim td,.stim th{border:1px solid var(--line);padding:4px 8px;text-align:left}
.stim svg{display:block;max-width:100%;height:auto;margin:6px auto;font:600 12px system-ui,sans-serif;--s1:#B0123A;--s2:#0072B2;--s3:#009E73;--s4:#D55E00;--s5:#7A4F9E}
@media (prefers-color-scheme:dark){.stim svg{--s1:#F590AC;--s2:#6BB4E8;--s3:#52CFA6;--s4:#F29A5C;--s5:#C3A3E0}}
.stim svg text:not([fill]){fill:var(--ink)}.stim svg text:not([stroke]){stroke:none}.stim svg [class*=tick] text:not([fill]),.stim svg text.tick{fill:var(--muted)}.stim svg [class*=label]:not([fill]),.stim svg .lbl,.stim svg [class*=axlabel]{font-weight:800;fill:var(--ink)}
.stim svg line:not([stroke]),.stim svg path:not([stroke]),.stim svg polyline:not([stroke]){stroke:var(--ink)}.stim svg path:not([fill]),.stim svg polyline:not([fill]){fill:none}.stim svg rect:not([fill]){fill:none}
.stim svg [class*=grid] line,.stim svg line.grid,.stim svg .grid{stroke:var(--line);stroke-width:1}.stim svg [class*=axis] line,.stim svg .axis{stroke:var(--ink);stroke-width:1.4}
.stim svg [class*=curve][class],.stim svg .series.series,.stim svg [class*=plot-line][class]{fill:none;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}
.stim svg .is-dashed,.stim svg [class*=asym]{stroke-dasharray:6 5}.stim svg [class*=shade]{fill:currentColor;fill-opacity:.16;stroke:none}
.stim svg [class*=-bar],.stim svg .bar{fill:currentColor;fill-opacity:.22;stroke-width:1.4}.stim svg [class*=-pt],.stim svg .pt{stroke-width:2}
.stim svg .s1.s1{stroke:var(--s1);color:var(--s1)}.stim svg .s2.s2{stroke:var(--s2);color:var(--s2)}.stim svg .s3.s3{stroke:var(--s3);color:var(--s3)}.stim svg .s4.s4{stroke:var(--s4);color:var(--s4)}.stim svg .s5.s5{stroke:var(--s5);color:var(--s5)}
.stim svg [class*=-pt].s1,.stim svg .pt.s1,.stim svg .bar.s1{fill:var(--s1)}.stim svg [class*=-pt].s2,.stim svg .pt.s2,.stim svg .bar.s2{fill:var(--s2)}.stim svg [class*=-pt].s3,.stim svg .pt.s3,.stim svg .bar.s3{fill:var(--s3)}.stim svg [class*=-pt].s4,.stim svg .pt.s4{fill:var(--s4)}
.stim svg .is-open{fill:var(--card)!important}.stim svg text.s1,.stim svg text.s2,.stim svg text.s3,.stim svg text.s4{stroke:none;fill:currentColor}
.stim svg{min-width:0!important;max-width:100%!important}.stim svg .gen-ped-off.gen-ped-off,.stim svg .gen-ped-on.gen-ped-on,.stim svg .gen-ped-mark.gen-ped-mark{stroke:var(--ink);stroke-width:2;fill:var(--card)}.stim svg .gen-ped-on.gen-ped-on,.stim svg .gen-ped-mark.gen-ped-mark{fill:#7A4F9E}
.stim li svg{display:inline-block;vertical-align:middle;margin:0 6px 0 0;width:22px}.stim li:has(>svg){list-style:none;margin-left:-20px}
.stim pre{margin:8px 0;overflow-x:auto;font:600 13px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.res:focus{outline:none}
.ord{display:grid;gap:8px}.ord li{list-style:none;display:flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:10px;padding:8px 10px}.ord{padding:0;margin:0}
.ord li.ok{border-color:var(--ok);background:var(--okbg)}.ord li.no{border-color:var(--no);background:var(--nobg)}.ord .pos{font-weight:800;color:var(--muted);min-width:18px}.ord .txt{flex:1}
.ord button{all:unset;cursor:pointer;border:1.5px solid var(--line);border-radius:8px;width:30px;height:30px;text-align:center;font-weight:800}.ord button[disabled]{opacity:.3;cursor:default}
.pred{display:grid;gap:8px}.pred .pv{border:1.5px solid var(--line);border-radius:10px;padding:8px 10px}.pred .pv.ok{border-color:var(--ok);background:var(--okbg)}.pred .pv.no{border-color:var(--no);background:var(--nobg)}
.pred .pn{font-weight:600;margin-bottom:6px}.pred .seg{display:flex;gap:6px;flex-wrap:wrap}.pred .seg button{all:unset;cursor:pointer;border:1.5px solid var(--line);border-radius:8px;padding:5px 10px;font-size:13px}
.pred .seg button[aria-pressed=true]{border-color:var(--band);box-shadow:0 0 0 2px var(--band) inset}.pred .seg button[disabled]{cursor:default}
.fig{position:relative;margin:0 0 12px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.fig img{display:block;width:100%;height:auto}
.fig .cov{position:absolute;background:#fff;border-radius:3px}.fig .pin{position:absolute;border:3px solid #e8590c;border-radius:6px;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;color:#e8590c}
.fig svg{position:absolute;inset:0;width:100%;height:100%}.expr .lhs{color:var(--muted);margin-right:6px}.expr input{width:min(100%,360px)}.err{color:var(--no);font-size:13px;margin-top:6px}.stim>b:first-child{display:block;margin-bottom:6px}
.q{font-weight:600;margin:0 0 6px}.kind{font-size:12px;color:var(--muted);margin:0 0 10px}.opts{display:grid;gap:8px}
button.o{all:unset;box-sizing:border-box;display:block;width:100%;border:1.5px solid var(--line);border-radius:10px;padding:10px 12px 10px 40px;cursor:pointer;background:var(--card);color:var(--ink);position:relative}
button.o .key{position:absolute;left:10px;top:10px;width:20px;height:20px;border-radius:6px;border:1.5px solid var(--line);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;color:var(--muted)}
button.o.multi .key{border-radius:4px}
button.o:hover{border-color:var(--muted)}button.o[aria-pressed=true]{border-color:var(--band);box-shadow:0 0 0 2px var(--band) inset}button.o[aria-pressed=true] .key{background:var(--band);color:#fff;border-color:var(--band)}
button.o.ok{border-color:var(--ok);background:var(--okbg)}button.o.no{border-color:var(--no);background:var(--nobg)}button.o:disabled{cursor:default}
button.o.out{opacity:.45;text-decoration:line-through}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.why{display:block;font-size:13px;color:var(--muted);margin-top:4px;text-decoration:none}.ok .why,.no .why{color:var(--ink)}
.num{display:flex;gap:8px;align-items:center}.num input{font:inherit;color:var(--ink);background:var(--card);border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;width:180px}
.num input.ok{border-color:var(--ok);background:var(--okbg)}.num input.no{border-color:var(--no);background:var(--nobg)}.num span{color:var(--muted)}
.res{margin-top:12px;font-weight:700}.res.ok{color:var(--ok)}.res.no{color:var(--no)}
.exp{margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--bg);font-size:14px}
.row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap}.row .left{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.btn{all:unset;cursor:pointer;border-radius:10px;padding:9px 16px;font-weight:700;font-size:14px}
.btn.main{background:var(--gold);color:#14211d}.btn.alt{border:1.5px solid var(--line)}.btn.small{padding:6px 10px;font-size:13px;font-weight:600}.btn[disabled]{opacity:.45;cursor:default}
.n{font-size:12px;color:var(--muted)}.end h2{margin:0 0 4px;font-size:20px}.end p{margin:0 0 12px;color:var(--muted)}
.miss{margin:0 0 14px;padding-left:18px;font-size:14px}.miss li{margin-bottom:4px}
.links{display:grid;gap:8px}.links a{display:block;text-decoration:none;color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;font-weight:600}
.links a.first{background:var(--gold);border-color:var(--gold);color:#14211d}.links small{display:block;font-weight:400;color:var(--muted)}
.foot{margin-top:12px;font-size:12px;color:var(--muted)}.foot a{color:var(--muted)}
.empty{padding:20px;color:var(--muted)}.sr{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
</style></head><body><div class="wrap" id="app"><div class="empty">Loading questions…</div></div><div class="sr" id="live" aria-live="polite"></div>
<script>
(function(){
  var app=document.getElementById('app'), live=document.getElementById('live');
  var data=null, qs=[], i=0, pick=[], num='', ord=[], pv=[], err='', checked=false, out=-1, results=[], nextId=1, pending={};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function rich(q,s){return q.m?String(s||''):esc(s);}
  function plain(h){var d=document.createElement('div');d.innerHTML=String(h||'');var t=(d.textContent||'').split(String.fromCharCode(10)).join(' ').replace(/ {2,}/g,' ').trim();return t.length>160?t.slice(0,157)+'…':t;}
  function rpc(method,params){var id=nextId++;try{parent.postMessage({jsonrpc:'2.0',id:id,method:method,params:params||{}},'*');}catch(e){}return id;}
  function note(method,params){try{parent.postMessage({jsonrpc:'2.0',method:method,params:params||{}},'*');}catch(e){}}
  function open(url){
    try{if(window.openai&&window.openai.openExternal){window.openai.openExternal({href:url});return;}}catch(e){}
    rpc('ui/open-link',{url:url});
  }
  function say(text){
    try{if(window.openai&&window.openai.sendFollowUpMessage){window.openai.sendFollowUpMessage({prompt:text});return;}}catch(e){}
    rpc('ui/message',{role:'user',content:[{type:'text',text:text}]});
  }
  function tell(text,state){
    try{if(window.openai&&window.openai.setWidgetState)window.openai.setWidgetState(state);}catch(e){}
    rpc('ui/update-model-context',{content:[{type:'text',text:text}]});
  }
  function take(sc,meta){
    if(!sc&&!meta)return;
    data=sc||{}; qs=(meta&&meta.questions)||[]; i=0; results=[]; reset(); draw();
  }
  function reset(){pick=[];num='';checked=false;out=-1;err='';pv=[];var q=qs[i];ord=[];if(q&&q.k==='o'){ord=q.o.map(function(o,k){return k;});for(var a=ord.length-1;a>0;a--){var b=Math.floor(Math.random()*(a+1));var t=ord[a];ord[a]=ord[b];ord[b]=t;}if(ord.every(function(v,k){return v===k;})){ord.push(ord.shift());}}}
  var DIRS=[['up','Increases'],['down','Decreases'],['none','No change']];
  function grader(q){return q.g==='p'?window.ApPrecalcExpr:window.ApCalcExpr;}
  function head(){
    var t=data&&data.topic_title?esc(data.topic_title):'Practice';
    var w=qs.length?Math.round(100*Math.min(i+(checked?1:0),qs.length)/qs.length):0;
    return '<div class="top"><div><b>'+t+'</b><br><span>'+esc(data&&data.course_name||'')+'</span></div><span class="brand">LevlPrep</span></div><div class="bar" aria-hidden="true"><i style="width:'+w+'%"></i></div>';
  }
  function links(){
    var L=(data&&data.links)||{}, nx=(data&&data.next)||[];
    return '<div class="links">'+
      (L.practice?'<a href="#" class="first" data-u="'+esc(L.practice)+'">Practice this topic on LevlPrep<small>More questions, every choice explained, free</small></a>':'')+
      (L.video?'<a href="#" data-u="'+esc(L.video)+'">Watch the video lesson<small>LevlPrep on YouTube</small></a>':'')+
      (L.notes?'<a href="#" data-u="'+esc(L.notes)+'">Read the notes for this topic<small>Free to read</small></a>':'')+
      (nx[0]?'<a href="#" data-u="'+esc(nx[0].url)+'">Study next: '+esc(nx[0].title)+'<small>The next stop on the LevlPrep path</small></a>':'')+
      (L.path?'<a href="#" data-u="'+esc(L.path)+'">Follow the full study path<small>Every topic of '+esc(data.course_name||'the course')+' in order</small></a>':'')+
    '</div>';
  }
  function correct(q){
    if(q.k==='o')return ord.every(function(v,k){return v===k;});
    if(q.k==='p')return q.v.every(function(v,k){return pv[k]===v.a;});
    if(q.k==='e'){var g=grader(q);var r=g?g.grade({expr:q.x},num):{valid:false};q._r=r;return !!r.correct;}
    if(q.k==='n'){var v=parseFloat(String(num).replace(/,/g,'').replace(/[^0-9eE.+-]/g,''));return isFinite(v)&&Math.abs(v-q.a.v)<=q.a.tol+1e-12;}
    if(q.k==='m'){var c=q.c.slice().sort().join(','), p=pick.slice().sort().join(',');return c===p;}
    return pick[0]===q.c;
  }
  function answerText(q){
    if(q.k==='o')return q.o.map(function(o,k){return (k+1)+'. '+plain(o);}).join(' ');
    if(q.k==='p')return q.v.map(function(v){return plain(v.n)+': '+({up:'increases',down:'decreases',none:'no change'})[v.a];}).join('; ');
    if(q.k==='e')return (q.x.lhs?plain(q.x.lhs)+' ':'')+q.x.answer;
    if(q.k==='n')return String(q.a.v)+(q.a.u?' '+q.a.u:'');
    var c=q.k==='m'?q.c:[q.c];return c.map(function(k){return plain(q.o[k]);}).join('; ');
  }
  function chosenText(q){
    if(q.k==='o')return ord.map(function(v,k){return (k+1)+'. '+plain(q.o[v]);}).join(' ');
    if(q.k==='p')return q.v.map(function(v,k){return plain(v.n)+': '+({up:'increases',down:'decreases',none:'no change'})[pv[k]];}).join('; ');
    if(q.k==='n'||q.k==='e')return num||'(blank)';
    return pick.length?pick.map(function(k){return plain(q.o[k]);}).join('; '):'(none)';
  }
  function report(final){
    var right=results.filter(function(r){return r.ok;}).length, miss=results.filter(function(r){return !r.ok;});
    var txt='LevlPrep card on '+(data.topic_title||'this topic')+' ('+(data.course_name||'')+'): the student '+(final?'finished with ':'has ')+right+' of '+(final?qs.length:results.length)+' right.';
    if(miss.length)txt+=' Missed: '+miss.map(function(r){return 'question '+r.n+' ("'+r.stem+'"), chose '+r.chose+', answer '+r.answer+' [id '+r.id+']';}).join('; ')+'.';
    tell(txt,{topic:data.topic,course:data.course,right:right,done:results.length,total:qs.length,missed:miss.map(function(r){return r.id;})});
  }
  function draw(){
    if(data&&data.limit_reached){app.innerHTML=head()+'<div class="body end"><h2>That is today’s free questions</h2><p>They come back tomorrow. The free LevlPrep site has its own daily questions, notes and a study path.</p>'+links()+'</div>';wire();return;}
    if(!qs.length){app.innerHTML=head()+'<div class="body empty">No questions to show.</div>';size();return;}
    if(i>=qs.length){
      var right=results.filter(function(r){return r.ok;}).length, miss=results.filter(function(r){return !r.ok;});
      var h=head()+'<div class="body end"><h2>'+right+' of '+qs.length+' right</h2><p>'+(right===qs.length?'All correct. Keep it fresh with a few more on LevlPrep.':'Your misses are the best thing to review next.')+'</p>'+(data.rt?'<p class="n" style="margin-top:-6px">Saved. In any chat, ask LevlPrep what to study next or to review what you missed.</p>':'');
      if(miss.length)h+='<ol class="miss">'+miss.map(function(r){return '<li>'+esc(r.stem)+'</li>';}).join('')+'</ol><div class="row" style="margin:0 0 14px"><div class="left"><button class="btn alt" id="retry">Retry the '+miss.length+' I missed</button><button class="btn alt" id="explain">Explain my misses</button>'+(data.v2?'<button class="btn alt" id="more">More questions</button>':'')+'</div></div>';
      else if(data.v2)h+='<div class="row" style="margin:0 0 14px"><div class="left"><button class="btn alt" id="more">More questions</button></div></div>';
      app.innerHTML=h+links()+'</div>';
      wire(); return;
    }
    var q=qs[i], h=head()+'<div class="body">';
    if(q.st&&q.st.h)h+='<div class="stim">'+(q.st.t?'<b>'+(q.st.tm?q.st.t:esc(q.st.t))+'</b>':'')+q.st.h+'</div>';
    if(q.f){h+='<div class="fig"><img src="'+esc(q.f.src)+'" alt="'+esc(q.f.alt||'')+'">';(q.f.covers||[]).forEach(function(b){h+='<span class="cov" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%"></span>';});if(q.f.fixes)h+=q.f.fixes;if(q.f.pin){var b=q.f.pin;h+='<span class="pin" role="img" aria-label="The label in question" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%">?</span>';}h+='</div>';}
    var kindText={m:'Select all that apply.',o:'Put these in order: move each step up or down.',p:'Predict how each one changes.',e:'Type an expression, like 3x^2 + 2x or sin(2x). Use ^ for powers.'}[q.k]||(q.k==='n'?'Type a number'+(q.a.d!=null?' to '+q.a.d+' decimal place'+(q.a.d===1?'':'s'):'')+'.':'Choose one answer.');
    h+='<p class="q" id="qt">'+rich(q,q.q)+'</p><p class="kind">'+kindText+'</p>';
    if(q.k==='o'){
      h+='<ol class="ord">';
      ord.forEach(function(v,k){var c=checked?(v===k?' class="ok"':' class="no"'):'';
        h+='<li'+c+'><span class="pos">'+(k+1)+'</span><span class="txt">'+rich(q,q.o[v])+(checked&&v!==k?'<span class="why">Belongs at '+(v+1)+'</span>':'')+'</span>'+
          (checked?'':'<button data-up="'+k+'" aria-label="Move up"'+(k===0?' disabled':'')+'>↑</button><button data-dn="'+k+'" aria-label="Move down"'+(k===ord.length-1?' disabled':'')+'>↓</button>')+'</li>';});
      h+='</ol>';
    } else if(q.k==='p'){
      h+='<div class="pred">';
      q.v.forEach(function(v,k){var c=checked?(pv[k]===v.a?' ok':' no'):'';
        h+='<div class="pv'+c+'"><div class="pn">'+rich(q,v.n)+'</div><div class="seg" role="group" aria-label="'+esc(plain(v.n))+'">';
        DIRS.forEach(function(d){h+='<button data-pv="'+k+'" data-d="'+d[0]+'" aria-pressed="'+(pv[k]===d[0])+'"'+(checked?' disabled':'')+'>'+d[1]+'</button>';});
        h+='</div>'+(checked?'<span class="why">'+(pv[k]===v.a?'':'Answer: '+({up:'increases',down:'decreases',none:'no change'})[v.a]+'. ')+(v.w?rich(q,v.w):'')+'</span>':'')+'</div>';});
      h+='</div>';
    } else if(q.k==='e'){
      var ce=checked?(results[i]&&results[i].ok?' class="ok"':' class="no"'):'';
      h+='<div class="num expr">'+(q.x.lhs?'<span class="lhs">'+rich(q,q.x.lhs)+'</span>':'')+'<input id="num" autocomplete="off" spellcheck="false" aria-labelledby="qt" value="'+esc(num)+'"'+ce+(checked?' disabled':'')+'></div>'+(err?'<div class="err">'+esc(err)+'</div>':'')+(grader(q)?'':'<div class="err">Typed answers need the LevlPrep site for this one.</div>');
    } else if(q.k==='n'){
      var cls=checked?(results[i]&&results[i].ok?' class="ok"':' class="no"'):'';
      h+='<div class="num"><input id="num" inputmode="decimal" autocomplete="off" aria-labelledby="qt" value="'+esc(num)+'"'+cls+(checked?' disabled':'')+'>'+(q.a.u?'<span>'+esc(q.a.u)+'</span>':'')+'</div>';
    } else {
      h+='<div class="opts" role="group" aria-labelledby="qt">';
      q.o.forEach(function(o,k){
        var isC=q.k==='m'?q.c.indexOf(k)>=0:k===q.c, sel=pick.indexOf(k)>=0;
        var c='o'+(q.k==='m'?' multi':'')+(checked?(isC?' ok':(sel?' no':'')):'')+(!checked&&k===out?' out':'');
        var why=checked&&q.ow&&q.ow[k]?'<span class="why">'+rich(q,q.ow[k])+'</span>':'';
        h+='<button class="'+c+'" data-k="'+k+'" aria-pressed="'+sel+'"'+(checked||k===out?' disabled':'')+'><span class="key" aria-hidden="true">'+(k+1)+'</span>'+rich(q,o)+why+'</button>';
      });
      h+='</div>';
    }
    if(checked){
      var ok=results[i]&&results[i].ok;
      h+='<div class="res '+(ok?'ok':'no')+'" id="res" tabindex="-1">'+(ok?'Correct.':'Not quite.')+(ok||(q.k!=='n'&&q.k!=='e'&&q.k!=='o')?'':' The answer is '+esc(answerText(q))+'.')+'</div>';
      if(q.k==='e'&&q._r&&q._r.notes&&q._r.notes.length)h+='<div class="exp">'+q._r.notes.map(function(n){return String(n);}).join(' ')+'</div>';
      if(q.w)h+='<div class="exp">'+rich(q,q.w)+'</div>';
    }
    var canCheck=q.k==='o'?true:q.k==='p'?q.v.every(function(v,k){return !!pv[k];}):(q.k==='n'||q.k==='e')?String(num).trim()!=='':pick.length>0;
    h+='<div class="row"><div class="left"><span class="n">Question '+(i+1)+' of '+qs.length+'</span>'+
      (!checked&&(q.k==='s'||q.k==='m')&&q.o.length>2&&out<0?'<button class="btn alt small" id="hint">Hint</button>':'')+
      (checked?'<button class="btn alt small" id="ask">Ask about this question</button>':'')+'</div>'+
      (checked?'<button class="btn main" id="next">'+(i+1<qs.length?'Next question':'See results')+'</button>':'<button class="btn main" id="check"'+(canCheck?'':' disabled')+'>Check</button>')+'</div>';
    h+='<div class="foot"><a href="#" id="rep">Report a problem with this question</a></div></div>';
    app.innerHTML=h; wire();
    if(checked){var r=document.getElementById('res');if(r)try{r.focus({preventScroll:true});}catch(e){}}
  }
  function doCheck(){
    var q=qs[i]; if(checked)return;
    if((q.k==='n'||q.k==='e')?String(num).trim()==='':(q.k==='p'?!q.v.every(function(v,k){return !!pv[k];}):(q.k!=='o'&&!pick.length)))return;
    var ok=correct(q);
    if(q.k==='e'&&q._r&&!q._r.valid){err=q._r.error||'That could not be read. Check the brackets and use ^ for powers.';draw();return;}
    err=''; checked=true;
    results[i]={n:i+1,id:q.id,ok:ok,stem:plain(q.q),chose:chosenText(q),answer:answerText(q)};
    live.textContent=ok?'Correct.':'Not quite. The answer is '+answerText(q)+'.';
    draw(); report(false); save(q,ok);
  }
  function save(q,ok){
    if(!data||!data.rt)return;
    var args={token:data.rt,course:data.course,results:[{id:q.id,topic:q.t||data.topic||'',ok:!!ok}]};
    try{if(window.openai&&window.openai.callTool){window.openai.callTool('record_results',args).catch(function(){});return;}}catch(e){}
    rpc('tools/call',{name:'record_results',arguments:args});
  }
  function doNext(){i++;reset();draw();if(i>=qs.length)report(true);}
  function hint(){
    var q=qs[i], wrong=[]; q.o.forEach(function(o,k){var isC=q.k==='m'?q.c.indexOf(k)>=0:k===q.c;if(!isC&&pick.indexOf(k)<0)wrong.push(k);});
    if(!wrong.length)return; out=wrong[Math.floor(Math.random()*wrong.length)];
    live.textContent='Choice '+(out+1)+' is ruled out.'; draw();
  }
  function choose(k){
    var q=qs[i]; if(checked||k===out||(q.k!=='s'&&q.k!=='m')||k<0||k>=q.o.length)return;
    if(q.k==='m'){var at=pick.indexOf(k);if(at>=0)pick.splice(at,1);else pick.push(k);}else pick=[k];
    draw(); var b=app.querySelector('button.o[data-k="'+k+'"]'); if(b)b.focus();
  }
  function size(){try{note('ui/notifications/size-changed',{height:document.documentElement.scrollHeight});}catch(e){}}
  function wire(){
    app.querySelectorAll('button.o').forEach(function(b){b.onclick=function(){choose(+b.getAttribute('data-k'));};});
    app.querySelectorAll('button[data-up],button[data-dn]').forEach(function(b){b.onclick=function(){var up=b.hasAttribute('data-up'),k=+(b.getAttribute(up?'data-up':'data-dn')),j=up?k-1:k+1;if(j<0||j>=ord.length)return;var t=ord[k];ord[k]=ord[j];ord[j]=t;draw();var nb=app.querySelector('button[data-'+(up?'up':'dn')+'="'+j+'"]')||app.querySelector('button[data-up="'+j+'"],button[data-dn="'+j+'"]');if(nb)nb.focus();};});
    app.querySelectorAll('button[data-pv]').forEach(function(b){b.onclick=function(){pv[+b.getAttribute('data-pv')]=b.getAttribute('data-d');draw();var nb=app.querySelector('button[data-pv="'+b.getAttribute('data-pv')+'"][data-d="'+b.getAttribute('data-d')+'"]');if(nb)nb.focus();};});
    app.querySelectorAll('.fig img').forEach(function(im){im.onload=size;});
    var el;
    if((el=document.getElementById('check')))el.onclick=doCheck;
    if((el=document.getElementById('next')))el.onclick=doNext;
    if((el=document.getElementById('hint')))el.onclick=hint;
    var inp=document.getElementById('num'); if(inp){inp.oninput=function(){num=inp.value;var c=document.getElementById('check');if(c)c.disabled=String(num).trim()==='';};if(!checked)try{inp.focus({preventScroll:true});}catch(e){}}
    if((el=document.getElementById('ask')))el.onclick=function(){var r=results[i];say('Explain LevlPrep practice question '+r.n+' on '+(data.topic_title||'this topic')+': "'+r.stem+'". I answered '+r.chose+'; the answer is '+r.answer+'. Why?');};
    if((el=document.getElementById('rep')))el.onclick=function(e){e.preventDefault();var q=qs[i];open('mailto:hello@levlprep.com?subject='+encodeURIComponent('Problem with LevlPrep question '+q.id)+'&body='+encodeURIComponent('Question: '+plain(q.q)+' (from the ChatGPT/Claude app)'));};
    if((el=document.getElementById('retry')))el.onclick=function(){var miss=results.filter(function(r){return !r.ok;}).map(function(r){return qs[r.n-1];});qs=miss;i=0;results=[];reset();draw();};
    if((el=document.getElementById('explain')))el.onclick=function(){var miss=results.filter(function(r){return !r.ok;});say('Explain the LevlPrep questions I missed on '+(data.topic_title||'this topic')+': '+miss.map(function(r){return '"'+r.stem+'" (I chose '+r.chose+', the answer is '+r.answer+')';}).join('; ')+'.');};
    if((el=document.getElementById('more')))el.onclick=function(){var args={course:data.course,topic:data.topic,count:Math.max(qs.length,3)};
      try{if(window.openai&&window.openai.callTool){window.openai.callTool('practice_questions',args).then(function(r){take(r&&r.structuredContent,r&&r._meta);});return;}}catch(e){}
      var id=rpc('tools/call',{name:'practice_questions',arguments:args}); pending[id]=true;};
    app.querySelectorAll('a[data-u]').forEach(function(a){a.onclick=function(e){e.preventDefault();open(a.getAttribute('data-u'));};});
    size();
  }
  document.addEventListener('keydown',function(e){
    if(!qs.length||i>=qs.length||e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target&&e.target.tagName;
    if(e.key==='Enter'){ if(t==='A'||(t==='BUTTON'&&e.target.id))return; e.preventDefault(); if(checked)doNext(); else doCheck(); return; }
    if(t==='INPUT')return;
    var k=parseInt(e.key,10); if(k>=1&&k<=8){e.preventDefault();choose(k-1);}
  });
  window.addEventListener('message',function(ev){
    var m=ev.data; if(!m||m.jsonrpc!=='2.0')return;
    if(m.method==='ui/notifications/tool-result'){var p=m.params||{};take(p.structuredContent,p._meta);}
    else if(m.id&&pending[m.id]){delete pending[m.id];var r=m.result||{};take(r.structuredContent,r._meta);}
  });
  try{new ResizeObserver(size).observe(document.body);}catch(e){window.addEventListener('resize',size);}
  rpc('ui/initialize',{appInfo:{name:'LevlPrep practice',version:'${APP_VERSION}'},appCapabilities:{},protocolVersion:'2026-01-26'});
  note('ui/notifications/initialized',{});
  function fromOpenai(){try{var o=window.openai;if(o&&(o.toolOutput||o.toolResponseMetadata)&&!data)take(o.toolOutput,o.toolResponseMetadata);}catch(e){}}
  fromOpenai(); window.addEventListener('openai:set_globals',fromOpenai);
})();
</script><!--graders--></body></html>`;

function appRpcResult(id, result) { return { jsonrpc: '2.0', id, result }; }
function appRpcError(id, code, message) { return { jsonrpc: '2.0', id: id == null ? null : id, error: { code, message } }; }

async function appHandle(env, msg, ctx, session) {
  const id = msg.id;
  const p = msg.params || {};
  const v2 = env.CHATGPT_APP_V2 === 'on';
  switch (msg.method) {
    case 'initialize':
      appTrack(ctx, null, 'app_connect', { client: String((p.clientInfo && p.clientInfo.name) || 'unknown').slice(0, 40), client_version: String((p.clientInfo && p.clientInfo.version) || '').slice(0, 20) });
      return appRpcResult(id, {
        protocolVersion: typeof p.protocolVersion === 'string' ? p.protocolVersion : '2025-06-18',
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: { name: 'levlprep', title: 'LevlPrep', version: APP_VERSION },
        instructions: 'LevlPrep is a free study site for NREMT-EMT, Organic Chemistry, Anatomy & Physiology, college Genetics and 12 AP courses. Use search_topics to find a topic, get_notes to explain it, and practice_questions to quiz the student in an interactive card. Keep your own replies short around LevlPrep results, and never write your own quiz when LevlPrep can show one.' +
          (v2 ? ' When the card reports a score, offer to explain the missed questions or to repeat them with practice_questions and their question_ids.' : ''),
      });
    case 'ping':
      return appRpcResult(id, {});
    case 'tools/list':
      return appRpcResult(id, { tools: appTools(v2) });
    case 'tools/call':
      try {
        return appRpcResult(id, await appCall(env, p.name, p.arguments, p._meta, ctx, session));
      } catch (e) {
        if (e && e.code === -32602) return appRpcError(id, -32602, e.message);
        return appRpcResult(id, { content: [{ type: 'text', text: 'LevlPrep could not load that right now. Try again in a moment.' }], isError: true });
      }
    case 'resources/list':
      return appRpcResult(id, { resources: [{ uri: APP_WIDGET_URI, name: 'LevlPrep practice card', mimeType: APP_WIDGET_MIME }] });
    case 'resources/templates/list':
      return appRpcResult(id, { resourceTemplates: [] });
    case 'resources/read': {
      if (p.uri !== APP_WIDGET_URI && p.uri !== APP_WIDGET_OLD) return appRpcError(id, -32602, 'Unknown resource');
      // The site's own expression graders (calculus, precalculus) for typed answers, read from the app data.
      let graders = '';
      try { graders = (await Promise.all(['calc-expr.js', 'pcalc-expr.js'].map((f) => env.VAULT.fetch(new Request('https://vault.internal/_app/' + f)).then((r) => (r.ok ? r.text() : ''))))).join('\n'); } catch { /* typed expressions then say they need the site */ }
      const text = APP_WIDGET_HTML.replace('<!--graders-->', graders ? '<script>' + graders.replace(/<\/script/gi, '<\\/script') + '</script>' : '');
      const csp = { connectDomains: [], resourceDomains: v2 ? ['https://levlprep.com'] : [] };
      const meta = { ui: { prefersBorder: false, csp }, 'openai/widgetDescription': 'An interactive LevlPrep practice card: the student picks an answer, checks it and reads why each choice is right or wrong.', 'openai/widgetPrefersBorder': false };
      if (v2) meta['openai/widgetCSP'] = { connect_domains: [], resource_domains: ['https://levlprep.com'] };
      return appRpcResult(id, { contents: [{ uri: p.uri, mimeType: APP_WIDGET_MIME, text, _meta: meta }] });
    }
    default:
      if (id === undefined) return null;   // a notification we do not need
      return appRpcError(id, -32601, 'Method not found');
  }
}

export async function chatgptAppRoute(request, env, ctx) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization', 'Access-Control-Expose-Headers': 'Mcp-Session-Id' };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  // No server-to-client stream: a client asking for one gets 405, as the Streamable HTTP spec asks.
  if (request.method === 'GET' && /text\/event-stream/.test(request.headers.get('Accept') || '')) return new Response('No event stream', { status: 405, headers: { ...cors, Allow: 'POST, DELETE, OPTIONS' } });
  if (request.method === 'GET') return new Response(JSON.stringify({ name: 'LevlPrep', mcp: 'POST JSON-RPC here' }), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (request.method === 'DELETE') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });
  let body;
  try {
    const text = await request.text();
    if (text.length > 65536) return new Response(JSON.stringify(appRpcError(null, -32600, 'Too large')), { status: 413, headers: { ...cors, 'Content-Type': 'application/json' } });
    body = JSON.parse(text);
  } catch {
    return new Response(JSON.stringify(appRpcError(null, -32700, 'Parse error')), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
  const many = Array.isArray(body);
  const msgs = (many ? body : [body]).slice(0, 20);
  // A session id per connection (the client sends it back on every later request): the key for the daily count
  // and for not repeating questions when the client sends no user id of its own. Nothing is stored against it.
  let session = (request.headers.get('Mcp-Session-Id') || '').slice(0, 128) || null;
  const extra = {};
  if (!session && msgs.some((m) => m && m.method === 'initialize')) { session = crypto.randomUUID(); extra['Mcp-Session-Id'] = session; }
  const out = [];
  for (const m of msgs) {
    if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') { out.push(appRpcError(m && m.id, -32600, 'Invalid request')); continue; }
    const r = await appHandle(env, m, ctx, session);
    if (r) out.push(r);
  }
  if (!out.length) return new Response(null, { status: 202, headers: { ...cors, ...extra } });
  return new Response(JSON.stringify(many ? out : out[0]), { status: 200, headers: { ...cors, ...extra, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
