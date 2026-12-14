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

const APP_VERSION = '1.0.0';
const APP_WIDGET_URI = 'ui://widget/levlprep-practice-v1.html';
const APP_WIDGET_MIME = 'text/html;profile=mcp-app';
const APP_FREE_PER_DAY = 15;
const APP_MAX_PER_CALL = 5;
const APP_COURSE_KEYS = ['nremt', 'ochem', 'anp', 'apbio', 'apchem', 'apphys', 'apcalc', 'apstat', 'apenv', 'appsych', 'apprecalc', 'apcalcbc', 'apmacro', 'apmicro', 'aphug'];
const APP_COURSE_WORDS = {
  nremt: ['nremt', 'emt', 'ems', 'paramedic', 'emergency medical'],
  ochem: ['ochem', 'organic chemistry', 'organic chem', 'orgo'],
  anp: ['anatomy', 'physiology', 'a&p', 'anp', 'a and p'],
  apbio: ['ap bio', 'ap biology', 'biology'],
  apchem: ['ap chem', 'ap chemistry', 'general chemistry', 'chemistry'],
  apphys: ['ap physics', 'physics 1', 'physics'],
  apcalc: ['calc ab', 'calculus ab', 'ap calc', 'calculus'],
  apstat: ['ap stats', 'ap statistics', 'statistics', 'stats'],
  apenv: ['apes', 'environmental science', 'ap environmental'],
  appsych: ['ap psych', 'ap psychology', 'psychology', 'psych'],
  apprecalc: ['precalc', 'precalculus', 'pre-calc'],
  apcalcbc: ['calc bc', 'calculus bc'],
  apmacro: ['macro', 'macroeconomics', 'ap macro'],
  apmicro: ['micro', 'microeconomics', 'ap micro'],
  aphug: ['aphg', 'aphug', 'human geography', 'ap human geo'],
};

let appTopics = null;
const appBanks = {};

async function appAsset(env, file) {
  if (!env.VAULT) throw new Error('app data not deployed');
  const r = await env.VAULT.fetch(new Request('https://vault.internal/_app/' + file));
  if (!r.ok) throw new Error('app data missing: ' + file + ' ' + r.status);
  return r.json();
}
async function appIndex(env) {
  if (!appTopics) appTopics = await appAsset(env, 'topics.json');
  return appTopics;
}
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

function appWords(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9&]+/g, ' ').split(' ').filter((w) => w.length > 1);
}

/* A course from an explicit key, or from words in the query ("ap bio cell respiration"). */
export function appGuessCourse(course, query) {
  if (course && APP_COURSE_KEYS.includes(course)) return course;
  const q = ' ' + String(query || '').toLowerCase() + ' ';
  let best = null, bestLen = 0;
  for (const key of APP_COURSE_KEYS) {
    for (const w of APP_COURSE_WORDS[key]) {
      if (q.includes(' ' + w + ' ') || q.includes(' ' + w + ',') || q.includes(' ' + w + '?')) {
        if (w.length > bestLen) { best = key; bestLen = w.length; }
      }
    }
  }
  return best;
}

/* Ranks topics by how many query words appear in the title (most), id and summary. */
export function appSearch(index, query, course, limit) {
  const words = appWords(query);
  const courseWords = new Set(course ? APP_COURSE_WORDS[course].flatMap(appWords) : []);
  const want = words.filter((w) => !courseWords.has(w) && !['ap', 'the', 'and', 'of', 'in', 'on', 'for', 'to', 'a', 'questions', 'practice', 'quiz', 'notes', 'help', 'me', 'with', 'about', 'what', 'is', 'how'].includes(w));
  const scored = [];
  for (const t of index.topics) {
    if (course && t.c !== course) continue;
    const title = ' ' + appWords(t.n).join(' ') + ' ', id = ' ' + t.t.replace(/-/g, ' ') + ' ', sum = ' ' + appWords(t.s).join(' ') + ' ';
    let score = 0;
    for (const w of want) {
      const stem = w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, '') : w;
      if (title.includes(' ' + w + ' ')) score += 6;
      else if (title.includes(' ' + stem)) score += 4;
      else if (id.includes(' ' + stem)) score += 3;
      else if (sum.includes(' ' + stem)) score += 1;
    }
    if (!want.length) score = t.q > 0 ? 1 : 0.5;
    if (score > 0) scored.push({ t, score: score + (t.q > 0 ? 0.5 : 0) });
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

/* The site's free daily amount, per ChatGPT user when ChatGPT sends its anonymous subject id. Kept in this data
   center's edge cache for the day, so it is approximate, never stored with anything else. */
async function appQuota(subject, want) {
  if (!subject || typeof caches === 'undefined') return { allowed: want, left: null };
  const day = new Date().toISOString().slice(0, 10);
  const key = new Request('https://quota.levlprep.internal/' + encodeURIComponent(String(subject).slice(0, 120)) + '/' + day);
  let used = 0;
  try { const r = await caches.default.match(key); if (r) used = Number(await r.text()) || 0; } catch { /* count from zero */ }
  const allowed = Math.max(0, Math.min(want, APP_FREE_PER_DAY - used));
  if (allowed > 0) {
    try { await caches.default.put(key, new Response(String(used + allowed), { headers: { 'Cache-Control': 'max-age=90000' } })); } catch { /* best effort */ }
  }
  return { allowed, left: APP_FREE_PER_DAY - used - allowed };
}

const APP_TOOLS = [
  {
    name: 'search_topics',
    title: 'Find LevlPrep topics',
    description: 'Find topics in LevlPrep\'s free courses (NREMT-EMT, Organic Chemistry, Anatomy & Physiology, and AP Biology, Chemistry, Physics 1, Calculus AB and BC, Precalculus, Statistics, Environmental Science, Psychology, Macroeconomics, Microeconomics, Human Geography). Use it when a student names a subject or topic to study, to get the course and topic ids that get_notes and practice_questions take.',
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
  {
    name: 'practice_questions',
    title: 'Practice with LevlPrep questions',
    description: 'Show 1 to 5 LevlPrep practice questions in an interactive card where the student picks an answer, checks it and sees why every choice is right or wrong. Use it whenever a student wants to practice, be quizzed or test themselves on a topic in one of LevlPrep\'s courses. Give course and topic from search_topics, or a query. The answers are only in the card: do not state the correct answers in your reply, let the student work through the card.',
    inputSchema: { type: 'object', properties: { course: { type: 'string', enum: APP_COURSE_KEYS }, topic: { type: 'string', description: 'Topic id from search_topics.' }, query: { type: 'string', description: 'What to practice, when no topic id is known.' }, count: { type: 'integer', minimum: 1, maximum: APP_MAX_PER_CALL, description: 'How many questions, default 3.' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    _meta: { ui: { resourceUri: APP_WIDGET_URI }, 'openai/outputTemplate': APP_WIDGET_URI, 'openai/toolInvocation/invoking': 'Getting questions…', 'openai/toolInvocation/invoked': 'Questions ready' },
  },
];

function appText(text, structured, meta) {
  const r = { content: [{ type: 'text', text }] };
  if (structured) r.structuredContent = structured;
  if (meta) r._meta = meta;
  return r;
}

async function appCall(env, name, args, reqMeta) {
  args = args || {};
  const index = await appIndex(env);
  if (name === 'search_topics') {
    const course = appGuessCourse(args.course, args.query);
    const found = appSearch(index, args.query, course, 6);
    if (!found.length) return appText('No LevlPrep topic matched. LevlPrep covers NREMT-EMT, Organic Chemistry, Anatomy & Physiology and 12 AP courses.', { topics: [] });
    const topics = found.map((t) => ({ course: t.c, course_name: (appCourse(index, t.c) || {}).name, topic: t.t, title: t.n, questions: t.q, notes_url: appLink(t.u, 'search') }));
    return appText(topics.map((t) => `${t.course_name}: ${t.title} (course ${t.course}, topic ${t.topic}, ${t.questions} practice questions)`).join('\n'), { topics });
  }
  if (name === 'get_notes') {
    const t = index.topics.find((x) => x.c === args.course && x.t === args.topic);
    if (!t) return appText('That topic was not found. Use search_topics first.', null);
    const c = appCourse(index, t.c);
    const out = { course: t.c, course_name: c ? c.name : t.c, topic: t.t, title: t.n, summary: t.s, notes_url: appLink(t.u, 'notes'), questions: t.q };
    return appText(`${out.course_name}: ${t.n}\n\n${t.s || 'The notes page explains this topic in full.'}\n\nFull notes, free: ${out.notes_url}${t.q ? `\nLevlPrep has ${t.q} practice questions on this topic.` : ''}\n\nBase your explanation on this summary, keep it focused, and include the notes link. Do not write a quiz of your own: if the student wants to practice, call practice_questions${t.q ? ` with course ${t.c} and topic ${t.t}` : ''}.`, out);
  }
  if (name === 'practice_questions') {
    const count = Math.max(1, Math.min(APP_MAX_PER_CALL, Number(args.count) || 3));
    let course = appGuessCourse(args.course, args.query);
    let topic = course && args.topic ? index.topics.find((x) => x.c === course && x.t === args.topic && x.q > 0) : null;
    if (!topic) {
      const found = appSearch(index, args.query || args.topic || '', course, 10).filter((t) => t.q > 0);
      topic = found[0] || null;
      if (topic) course = topic.c;
    }
    if (!topic) return appText('No practice questions matched. Use search_topics to find a topic with questions.', null);
    const c = appCourse(index, course);
    const bank = await appBank(env, course);
    const pool = bank[topic.t] || [];
    const subject = reqMeta && (reqMeta['openai/subject'] || reqMeta['openai/user']);
    const quota = await appQuota(subject, Math.min(count, pool.length));
    const links = { notes: appLink(topic.u, 'practice'), practice: appLink(c.practice, 'practice'), path: appLink(c.path, 'practice') };
    const base = { course, course_name: c.name, topic: topic.t, topic_title: topic.n, links };
    if (!quota.allowed) {
      return appText(`That is today's ${APP_FREE_PER_DAY} free LevlPrep practice questions in ChatGPT. They come back tomorrow, and the free LevlPrep site has its own daily questions, notes and a study path: ${links.practice}`, { ...base, count: 0, limit_reached: true }, { questions: [] });
    }
    const picked = appShuffle(pool).slice(0, quota.allowed).map((q) => ({ id: q.id, q: q.q, o: q.o, c: q.c, w: q.w, ow: q.ow, st: q.st || null, m: q.m || 0 }));
    // What each question asks, so ChatGPT describes the set accurately instead of guessing (seen 2026-12-13: it
    // invented a "topics covered" list). The question only, never the choices or the answer.
    const stem = (q) => { const t = String(q.q).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return t.length > 140 ? t.slice(0, 137) + '…' : t; };
    return appText(
      `Showing ${picked.length} practice question${picked.length > 1 ? 's' : ''} on ${topic.n} (${c.name}) in the card. The questions ask:\n` +
        picked.map((q, k) => `${k + 1}. ${stem(q)}`).join('\n') +
        `\n\nReply in one or two short sentences that point the student to the card above. Do not list topics, do not restate or summarize these questions, do not write questions of your own, and do not answer or hint at the answers (they are only in the card). Offer to explain any question after the student checks it.`,
      { ...base, count: picked.length, left_today: quota.left },
      { questions: picked },
    );
  }
  throw Object.assign(new Error('Unknown tool: ' + name), { code: -32602 });
}

/* The practice card. MCP Apps bridge (ui/initialize, ui/notifications/tool-result), with window.openai as a fallback.
   One question at a time; select, then Check (the site's rule); every option's explanation after checking. */
const APP_WIDGET_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--ink:#14211d;--muted:#5b6b66;--line:#dfe6e3;--band:#16332e;--ok:#1f7a4d;--okbg:#e8f5ee;--no:#b3261e;--nobg:#fdeceb;--gold:#ffd43b;--card:#fff;--bg:#f6f8f7}
@media (prefers-color-scheme:dark){:root{--ink:#e8efec;--muted:#a7b5b0;--line:#33413c;--card:#1b2420;--bg:#121916;--okbg:#17321f;--nobg:#3a1b19}}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:transparent}
.wrap{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.top{background:var(--band);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.top b{font-size:14px}.top span{font-size:12px;opacity:.85}.brand{font-weight:800;letter-spacing:.01em}
.body{padding:16px}.stim{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:14px;overflow-x:auto}
.stim table{border-collapse:collapse;font-size:13px}.stim td,.stim th{border:1px solid var(--line);padding:4px 8px;text-align:left}
.q{font-weight:600;margin:0 0 12px}.opts{display:grid;gap:8px}
button.o{all:unset;box-sizing:border-box;display:block;width:100%;border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;cursor:pointer;background:var(--card);color:var(--ink)}
button.o:hover{border-color:var(--muted)}button.o[aria-pressed=true]{border-color:var(--band);box-shadow:0 0 0 2px var(--band) inset}
button.o.ok{border-color:var(--ok);background:var(--okbg)}button.o.no{border-color:var(--no);background:var(--nobg)}button.o:disabled{cursor:default}
.why{display:block;font-size:13px;color:var(--muted);margin-top:4px}.ok .why,.no .why{color:var(--ink)}
.exp{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--bg);font-size:14px}
.row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap}
.btn{all:unset;cursor:pointer;border-radius:10px;padding:9px 16px;font-weight:700;font-size:14px}
.btn.main{background:var(--gold);color:#14211d}.btn.alt{border:1.5px solid var(--line)}.btn[disabled]{opacity:.45;cursor:default}
.n{font-size:12px;color:var(--muted)}.end h2{margin:0 0 4px;font-size:20px}.end p{margin:0 0 12px;color:var(--muted)}
.links{display:grid;gap:8px}.links a{display:block;text-decoration:none;color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;font-weight:600}
.links a.first{background:var(--gold);border-color:var(--gold);color:#14211d}.links small{display:block;font-weight:400;color:var(--muted)}
.empty{padding:20px;color:var(--muted)}
</style></head><body><div class="wrap" id="app"><div class="empty">Loading questions…</div></div>
<script>
(function(){
  var app=document.getElementById('app'), data=null, qs=[], i=0, pick=-1, checked=false, right=0, nextId=1;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function rich(q,s){return q.m?String(s||''):esc(s);}
  function rpc(method,params){var id=nextId++;try{parent.postMessage({jsonrpc:'2.0',id:id,method:method,params:params||{}},'*');}catch(e){}return id;}
  function note(method,params){try{parent.postMessage({jsonrpc:'2.0',method:method,params:params||{}},'*');}catch(e){}}
  function open(url){
    try{if(window.openai&&window.openai.openExternal){window.openai.openExternal({href:url});return;}}catch(e){}
    rpc('ui/open-link',{url:url});
    try{window.open(url,'_blank','noopener');}catch(e){}
  }
  function take(sc,meta){
    if(!sc&&!meta)return;
    data=sc||{}; qs=(meta&&meta.questions)||[]; i=0; pick=-1; checked=false; right=0; draw();
  }
  function head(){
    var t=data&&data.topic_title?esc(data.topic_title):'Practice';
    return '<div class="top"><div><b>'+t+'</b><br><span>'+esc(data&&data.course_name||'')+'</span></div><span class="brand">LevlPrep</span></div>';
  }
  function links(){
    var L=(data&&data.links)||{};
    return '<div class="links">'+
      (L.path?'<a href="'+esc(L.path)+'" class="first" data-u="'+esc(L.path)+'">Save your progress on a study path<small>Free on LevlPrep: see your mastery for this unit</small></a>':'')+
      (L.practice?'<a href="'+esc(L.practice)+'" data-u="'+esc(L.practice)+'">Keep practicing on LevlPrep<small>Every question explained, free questions daily</small></a>':'')+
      (L.notes?'<a href="'+esc(L.notes)+'" data-u="'+esc(L.notes)+'">Read the notes for this topic<small>Free to read</small></a>':'')+
    '</div>';
  }
  function draw(){
    if(data&&data.limit_reached){app.innerHTML=head()+'<div class="body end"><h2>That is today\\u2019s free questions</h2><p>They come back tomorrow. The free LevlPrep site has its own daily questions, notes and a study path.</p>'+links()+'</div>';wire();return;}
    if(!qs.length){app.innerHTML=head()+'<div class="body empty">No questions to show.</div>';return;}
    if(i>=qs.length){
      app.innerHTML=head()+'<div class="body end"><h2>'+right+' of '+qs.length+' right</h2><p>'+(right===qs.length?'All correct. Lock it in with spaced review on your path.':'Your misses are the best thing to review next.')+'</p>'+links()+'</div>';
      wire(); return;
    }
    var q=qs[i], h=head()+'<div class="body">';
    if(q.st&&q.st.h)h+='<div class="stim">'+(q.st.t?'<b>'+esc(q.st.t)+'</b>':'')+q.st.h+'</div>';
    h+='<p class="q">'+rich(q,q.q)+'</p><div class="opts" role="group" aria-label="Answer choices">';
    q.o.forEach(function(o,k){
      var cls='o'+(checked?(k===q.c?' ok':(k===pick?' no':'')):'');
      var why=checked&&q.ow&&q.ow[k]?'<span class="why">'+rich(q,q.ow[k])+'</span>':'';
      h+='<button class="'+cls+'" data-k="'+k+'" aria-pressed="'+(k===pick)+'"'+(checked?' disabled':'')+'>'+rich(q,o)+why+'</button>';
    });
    h+='</div>';
    if(checked&&q.w)h+='<div class="exp">'+rich(q,q.w)+'</div>';
    h+='<div class="row"><span class="n">Question '+(i+1)+' of '+qs.length+'</span>'+
      (checked?'<button class="btn main" id="next">'+(i+1<qs.length?'Next question':'See results')+'</button>':'<button class="btn main" id="check"'+(pick<0?' disabled':'')+'>Check</button>')+'</div></div>';
    app.innerHTML=h; wire();
  }
  function size(){try{note('ui/notifications/size-changed',{height:document.documentElement.scrollHeight});}catch(e){}}
  function wire(){
    app.querySelectorAll('button.o').forEach(function(b){b.onclick=function(){if(checked)return;pick=+b.getAttribute('data-k');draw();};});
    var c=document.getElementById('check'); if(c)c.onclick=function(){if(pick<0)return;checked=true;if(pick===qs[i].c)right++;draw();};
    var n=document.getElementById('next'); if(n)n.onclick=function(){i++;pick=-1;checked=false;draw();};
    app.querySelectorAll('a[data-u]').forEach(function(a){a.onclick=function(e){e.preventDefault();open(a.getAttribute('data-u'));};});
    size();
  }
  window.addEventListener('message',function(ev){
    var m=ev.data; if(!m||m.jsonrpc!=='2.0')return;
    if(m.method==='ui/notifications/tool-result'){var p=m.params||{};take(p.structuredContent,p._meta);}
  });
  rpc('ui/initialize',{appInfo:{name:'LevlPrep practice',version:'${APP_VERSION}'},appCapabilities:{},protocolVersion:'2026-01-26'});
  note('ui/notifications/initialized',{});
  function fromOpenai(){try{var o=window.openai;if(o&&(o.toolOutput||o.toolResponseMetadata)&&!data)take(o.toolOutput,o.toolResponseMetadata);}catch(e){}}
  fromOpenai(); window.addEventListener('openai:set_globals',fromOpenai);
})();
</script></body></html>`;

function appRpcResult(id, result) { return { jsonrpc: '2.0', id, result }; }
function appRpcError(id, code, message) { return { jsonrpc: '2.0', id: id == null ? null : id, error: { code, message } }; }

async function appHandle(env, msg) {
  const id = msg.id;
  const p = msg.params || {};
  switch (msg.method) {
    case 'initialize':
      return appRpcResult(id, {
        protocolVersion: typeof p.protocolVersion === 'string' ? p.protocolVersion : '2025-06-18',
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: { name: 'levlprep', title: 'LevlPrep', version: APP_VERSION },
        instructions: 'LevlPrep is a free study site for NREMT-EMT, Organic Chemistry, Anatomy & Physiology and 12 AP courses. Use search_topics to find a topic, get_notes to explain it, and practice_questions to quiz the student in an interactive card. Keep your own replies short around LevlPrep results, and never write your own quiz when LevlPrep can show one.',
      });
    case 'ping':
      return appRpcResult(id, {});
    case 'tools/list':
      return appRpcResult(id, { tools: APP_TOOLS });
    case 'tools/call':
      try {
        return appRpcResult(id, await appCall(env, p.name, p.arguments, p._meta));
      } catch (e) {
        if (e && e.code === -32602) return appRpcError(id, -32602, e.message);
        return appRpcResult(id, { content: [{ type: 'text', text: 'LevlPrep could not load that right now. Try again in a moment.' }], isError: true });
      }
    case 'resources/list':
      return appRpcResult(id, { resources: [{ uri: APP_WIDGET_URI, name: 'LevlPrep practice card', mimeType: APP_WIDGET_MIME }] });
    case 'resources/templates/list':
      return appRpcResult(id, { resourceTemplates: [] });
    case 'resources/read':
      if (p.uri !== APP_WIDGET_URI) return appRpcError(id, -32602, 'Unknown resource');
      return appRpcResult(id, { contents: [{ uri: APP_WIDGET_URI, mimeType: APP_WIDGET_MIME, text: APP_WIDGET_HTML,
        _meta: { ui: { prefersBorder: false, csp: { connectDomains: [], resourceDomains: [] } }, 'openai/widgetDescription': 'An interactive LevlPrep practice card: the student picks an answer, checks it and reads why each choice is right or wrong.', 'openai/widgetPrefersBorder': false } }] });
    default:
      if (id === undefined) return null;   // a notification we do not need
      return appRpcError(id, -32601, 'Method not found');
  }
}

export async function chatgptAppRoute(request, env) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization', 'Access-Control-Expose-Headers': 'Mcp-Session-Id' };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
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
  const out = [];
  for (const m of msgs) {
    if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') { out.push(appRpcError(m && m.id, -32600, 'Invalid request')); continue; }
    const r = await appHandle(env, m);
    if (r) out.push(r);
  }
  if (!out.length) return new Response(null, { status: 202, headers: cors });
  return new Response(JSON.stringify(many ? out : out[0]), { status: 200, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
