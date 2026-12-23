/* The NREMT question runner. Three pages share it, each with its own start
   screen and one quiz/results screen between them:
     practice.html   drills, weak-spot practice, missed and flagged queues
     review.html     the spaced review queue
     exams.html      the timed 100-question exam
   The page says which it is with <body data-runner="practice|review|exams">.
   A start screen only carries the controls for its own modes, so every lookup
   goes through $id(), which hands back a detached stand-in for an element this
   page does not have: wiring a button that is not there is then a no-op rather
   than a TypeError, and the engine stays one file instead of three copies. */
// The address this page opened with: the Practice panel tidies it away (clean()) before a path stop starts.
const START_QS = location.search;
const RUNNER_PAGE = (document.body && document.body.getAttribute('data-runner')) || 'practice';
// The drag-and-drop, options-table and build-list interactions (assets/tei-items.js)
// and the adaptive exam's model (assets/cat.js, loaded by exams.html only).
const TEI = window.NremtTei;
const CAT = window.NremtCat || null;
// The page that runs each mode, so an attempt is resumed where it was started.
function runnerFileFor(m){ return m === 'full' || m === 'cat' ? 'exams.html' : 'practice.html'; }
/* Untimed practice and review use the layout every course shares (owner 2026-12-12, "nremt should share the same
   practice layout as the other courses"): one centered column with the set's name, the count and End session in a
   bar over the progress line, then the question numbers and the question. Timed and adaptive exams keep the side
   rail with the timer. The same nodes move, so every id the engine uses stays the same. */
function sessionLayout(flat){
  const qs = document.getElementById('quizScreen'), main = qs.querySelector('.quiz-main'), side = qs.querySelector('.quiz-side');
  let bar = qs.querySelector('.nr-bar');
  const parts = ['.progress-row', '.progress-track', '#jumpRow', '.quiz-side > .nav-row, .nr-bar .nav-row'].map(function(sel){ return qs.querySelector(sel); });
  qs.classList.toggle('nr-flat', flat);
  if(flat){
    if(!bar){ bar = document.createElement('div'); bar.className = 'nr-bar'; qs.insertBefore(bar, main); }
    const banner = document.getElementById('practiceBanner');
    bar.appendChild(banner); bar.appendChild(parts[0]); bar.appendChild(parts[3]); bar.appendChild(parts[1]); bar.appendChild(parts[2]);
  } else if(bar){
    const notes = side.querySelector('.r3-notes');
    [parts[0], parts[1], parts[2], parts[3]].forEach(function(n){ side.insertBefore(n, notes); });
    main.insertBefore(document.getElementById('practiceBanner'), main.firstChild);
    bar.remove();
  }
}
const RUNNER_SCREENS = `
  <div id="quizScreen">
    <div class="quiz-main cx-q">
      <div id="practiceBanner" class="practice-banner"></div>
      <div class="exit-row">
        <button id="exitBtn" class="exit-link">&larr; Exit exam</button>
        <button class="primary submit-top-btn" id="submitBtnTop" style="background:var(--accent);">Submit Now</button>
      </div>
      <div class="q-head-row">
        <div class="q-domain" id="qDomain"></div>
        <button type="button" class="flag-btn" id="flagBtn"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:5px;"><path d="M4 22V4a1 1 0 0 1 1-1h13.5a1 1 0 0 1 .9 1.5l-2.4 4.8a1 1 0 0 0 0 .9l2.4 4.8a1 1 0 0 1-.9 1.5H5"/></svg>Flag</button>
      </div>
      <div class="q-prompt" id="qPrompt" role="heading" aria-level="2" tabindex="-1"></div>
      <div class="options cx-opts" id="qOptions"></div>
      <div class="q-feedback cx-fb" id="qFeedback" role="status" hidden></div>
      <div class="nav-row cx-next-row">
        <button id="prevBtn">Previous</button>
        <button class="primary" id="nextBtn">Next</button>
      </div>
    </div>
    <aside class="quiz-side">
      <div id="timerBar">
        <div class="timer-row">
          <span>Time remaining</span>
          <span class="time-remaining" id="timeRemaining">2:00:00</span>
        </div>
        <div class="pace-line" id="paceLine">&mdash;</div>
      </div>
      <div class="progress-row">
        <span id="progressText">Question 1 of 100</span>
        <span id="answeredText">0 answered</span>
      </div>
      <div class="progress-track cx-progress"><div class="progress-fill" id="progressFill" style="width:1%"></div></div>
      <div class="jump-row" id="jumpRow"></div>
      <div class="nav-row">
        <button class="primary" id="submitBtn" style="background:var(--accent);">Submit Now</button>
      </div>
      <!-- Board R10-Practice-Question: the notes and the keys, under the session. -->
      <div class="cx-card r3-notes">
        <span class="r3-notes-art" aria-hidden="true"><img src="../assets/covers/nremt.svg" alt="" width="640" height="320" decoding="async" loading="lazy"></span>
        <div><h3>Read the notes</h3><p>Forty chapters of notes, free forever, from the call to the handover.</p><a href="study-notes.html">Open the notes &rarr;</a></div>
      </div>
      <div class="cx-card r3-kbd">
        <h3>Keyboard</h3>
        <dl>
          <dt><kbd aria-label="Up arrow">&uarr;</kbd><kbd aria-label="Down arrow">&darr;</kbd></dt><dd>move between answers</dd>
          <dt><kbd>Home</kbd><kbd>End</kbd></dt><dd>first or last answer</dd>
          <dt><kbd>Space</kbd><kbd>Enter</kbd></dt><dd>choose</dd>
          <dt><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></dt><dd>sort the item into that group</dd>
        </dl>
      </div>
    </aside>
  </div>

  <div id="flashcardScreen" style="display:none;">
    <div class="exit-row"><button id="flashcardExitBtn" class="exit-link">&larr; Exit flashcards</button></div>
    <div class="progress-row">
      <span id="fcProgressText">Card 1 of 20</span>
      <span id="fcDomain"></span>
    </div>
    <div class="progress-track"><div class="progress-fill" id="fcProgressFill" style="width:5%"></div></div>

    <div class="fc-card" id="fcCard">
      <div class="fc-face fc-front" id="fcFront"></div>
      <div class="fc-face fc-back" id="fcBack" style="display:none;"></div>
      <div class="fc-hint">Tap the card to flip</div>
    </div>

    <div class="nav-row">
      <button id="fcPrevBtn">Previous</button>
      <button class="primary" id="fcNextBtn">Next</button>
    </div>
  </div>

  <!-- The score card (docs/score-card.md): showResults draws LevlStudy.end into #nrEnd and moves the answer
       list (.results-main, whose filters are wired once below) into its last section. -->
  <div id="resultsScreen">
    <div id="nrEnd"></div>
    <div class="results-main">
      <div class="filter-row">
        <button class="active" data-filter="all">All</button>
        <button data-filter="incorrect">Incorrect only</button>
        <button data-filter="unanswered">Unanswered only</button>
      </div>
      <div id="reviewList"></div>
    </div>
  </div>
`;
const RUNNER_STANDINS = {};
function $id(id){
  return document.getElementById(id) || RUNNER_STANDINS[id] ||
    (RUNNER_STANDINS[id] = document.createElement(/Select$|Length$/.test(id) ? 'select' : id === 'realisticMode' ? 'input' : 'div'));
}
// practice.html?start=spaced was the home page's way into the review queue.
// Old links, reminders and bookmarks still carry it; the queue runs on this page
// again since 2026-12-12 (review.html sends its visitors here too).
const RUNNER_LEAVING = RUNNER_PAGE === 'practice' && new URLSearchParams(location.search).get('start') === 'spaced';
if(RUNNER_LEAVING) location.replace('practice.html?go=1&from=due');

// Runs after the deferred scripts above it: every external script on this
// page is deferred so the page can paint before they arrive, and deferred
// scripts execute, in order, just before DOMContentLoaded.
document.addEventListener('DOMContentLoaded', function(){
if(RUNNER_LEAVING) return;
// The quiz, flashcard and results screens are the same on all three pages, so
// they are written once, here, after the page's own start screen.
(function mountRunnerScreens(){
  const intro = document.getElementById('introScreen');
  if(!intro || document.getElementById('quizScreen')) return;
  intro.insertAdjacentHTML('afterend', RUNNER_SCREENS);
  // The shared keyboard list (LevlStudy.keys, consistency audit 2026-11, B8) plus NREMT's sorting keys.
  const kbd = document.querySelector('#quizScreen .r3-kbd dl');
  if(kbd && window.LevlStudy && LevlStudy.keys) kbd.outerHTML = LevlStudy.keys([['<kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>', 'sort the item into that group']]);
})();
// Everything below runs inside one async IIFE so the question bank can be
// awaited before any of it executes — every function here assumes QUESTIONS is
// already populated by the time it runs.
//
// It used to be a SYNCHRONOUS XMLHttpRequest instead, which looked equivalent
// and was not: Chromium does not route sync XHR through the service worker, so
// the bank was fetched straight off the network even when a perfectly good copy
// was sitting in the cache. Offline, that meant a precached 2.3 MB bank the page
// could not reach, and every practice mode silently dead. It also blocked the
// main thread on a 2.3 MB download and parse. fetch() has neither problem.
(async function(){

// The bank lives in its own JSON file rather than inline here, so it's a
// separately cacheable download and something search.html can fetch and index
// too.
//
// questions-core.json, specifically: the stems, options and answer keys, with
// the explanations stripped out into a second file. The explanations are two
// thirds of the bank's compressed weight and not one word of them is read
// until after a question has been answered, so waiting on them meant every
// visitor waited on 409 KB to see a question they could have been shown
// already. Both files are generated from questions.json and index-aligned
// with it — see scripts/build-question-bank.mjs.
//
// If it can't be loaded, every mode on this page is dead, so say so out loud
// instead of throwing and leaving the start buttons looking live but inert.
const QUESTIONS = await (async function(){
  try{
    const res = await fetch('assets/questions-core.json');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const parsed = await res.json();
    if(!Array.isArray(parsed) || !parsed.length) throw new Error('empty bank');
    return parsed;
  }catch(e){
    document.documentElement.classList.add('bank-unavailable');
    var banner = document.createElement('div');
    banner.className = 'bank-error';
    banner.setAttribute('role', 'alert');
    banner.innerHTML =
      '<strong>The question bank didn\'t load.</strong>' +
      '<span>Practice, drills and flashcards need it, so they\'re switched off on this ' +
      'page until it does. If you\'re offline, reconnect once and it will be stored for ' +
      'next time; if you\'re online, reload the page.</span>' +
      '<button type="button" onclick="location.reload()">Reload</button>';
    var host = document.querySelector('.xshell') || document.body;
    host.insertBefore(banner, host.firstChild);
    return [];
  }
})();

// What every stored record refers to. QUESTIONS is a list and the code below
// works in positions, because a position is a direct array lookup; but nothing
// that reaches localStorage may be a position, or editing the bank re-points
// every learner's records at different questions. QID translates between the
// two at each of those boundaries — see assets/question-ids.js.
const QID = window.NremtQuestionIds.attach(QUESTIONS);
// The Dashboard's exam-date card spreads the unanswered part of the bank over
// the days left, and should not have to fetch the bank to know its size.
if(QUESTIONS.length){ try{ localStorage.setItem('nremt_bank_size', String(QUESTIONS.length)); }catch(e){} }

// Premium (assets/premium.js, through assets/premium-gates.js). Before launch
// none of this locks or counts anything, and with either file missing every
// mode stays open: the stand-in below answers "allowed" to everything.
const G = window.NremtGates || {
  locked: () => false, badge: () => '', gate: () => '', quotaApplies: () => false,
  quotaLeft: () => Infinity, open: () => true, take: () => true, canStartExam: () => true,
  examStarted(){}, canUse: () => true, onChange(){},
};
// Positions in this attempt already counted against the free daily allowance,
// so going back to a question, or resuming the attempt, never counts it twice.
// What this session is called (a path stop's title) and the path address that opened it, kept with the saved
// attempt so coming back says the same name. next*: set by whoever starts a session, used once by beginQuiz.
let sessionLabel = '', sessionPath = '', nextLabel = '', nextPath = '';

// The other half of the bank, started now and deliberately not awaited. The
// earliest it can be wanted is the moment someone answers a question or flips
// a flashcard, which is many seconds of reading away; by then this has long
// since landed. The two places that do read it await the promise anyway,
// because "many seconds" is an assumption about a fast phone on good wifi and
// not a guarantee.
//
// Merged back onto the question objects rather than kept alongside them, so
// every q.explain on this page goes on meaning what it always meant.
//
// A failure here is not fatal the way a failure above is: every mode still
// runs, and the only thing missing is the "why" under an answer.
//
// Started when a session starts, not when the page opens. This page is also
// the hub for three modes, and most arrivals read it and pick one; fetching
// 1.2 MB for every one of those visits paid for explanations nobody had
// asked for yet. beginQuiz and the flashcard opener kick it off, so it lands
// long before the first answer, and the two render sites that need it await
// it. (sw.js still warms the file in the background after install, so a
// repeat visit reads it from the cache either way.)
let explanationsPromise = null;
function loadExplanations(){
  if(explanationsPromise) return explanationsPromise;
  explanationsPromise = (async function(){
  if(!QUESTIONS.length) return;
  try{
    const res = await fetch('assets/explanations.json');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const list = await res.json();
    if(!Array.isArray(list)) throw new Error('not an array');
    for(let i = 0; i < QUESTIONS.length; i++){
      if(typeof list[i] === 'string') QUESTIONS[i].explain = list[i];
    }
  }catch(e){
    /* leaves q.explain undefined; both render sites fall back to '' */
  }
  })();
  return explanationsPromise;
}

// One short line per option ("why this one is right", "why this one is not"), the same thing the AP courses and
// A&P show under each choice once an answer is checked. assets/option-whys.json is { id: [line, ...] } in the
// bank's STORED option order for every single and select-all item; order, drag-and-drop and table items have
// none. Loaded like the explanations: started with the session, never awaited before a question is shown, and
// if it never lands (or an id has no lines) every screen shows what it showed before the file existed.
let OPTION_WHYS = null;
let optionWhysPromise = null;
function loadOptionWhys(){
  if(optionWhysPromise) return optionWhysPromise;
  optionWhysPromise = (async function(){
    if(!QUESTIONS.length) return;
    try{
      const res = await fetch('assets/option-whys.json');
      if(!res.ok) throw new Error('HTTP ' + res.status);
      const map = await res.json();
      if(map && typeof map === 'object' && !Array.isArray(map)) OPTION_WHYS = map;
    }catch(e){ /* stays null: no per-option lines, everything else as before */ }
  })();
  return optionWhysPromise;
}
// The lines for one question in the order its options are SHOWN (the file is in stored order; OPTION_ORDERS maps
// shown position -> stored index), as escaped HTML with the "Correct: " / "Not this: " label taken off, since
// the option's own colour and mark already say which it is. null when there is nothing safe to show: not loaded,
// not a choice item, no lines, a length that does not match, or a "Correct" label that is not on a keyed option.
function optionWhys(q, qIdx){
  return window.NremtQuestionIds.shownWhys(OPTION_WHYS, q, QID.idOf(qIdx), OPTION_ORDERS);
}
function optWhySpan(line){ return line ? '<span class="nr-opt-why">' + line + '</span>' : ''; }

// The one place the pool size is shown as a live figure rather than prose, so
// it can't drift from the file the way the marketing copy twice has.
if(QUESTIONS.length){
  const poolEl = $id('poolCount');
  if(poolEl) poolEl.textContent = QUESTIONS.length.toLocaleString();
}

// Nothing below runs without questions. Bail out rather than letting every
// mode throw its own way.
if(!QUESTIONS.length){
  document.querySelectorAll('.start-btn, .domain-btn, .review-btn').forEach(function(el){
    el.setAttribute('disabled', 'disabled');
    el.setAttribute('aria-disabled', 'true');
  });
}

// Belt-and-braces against a keyed-position tell. The stored bank is kept
// position-balanced by scripts/check-site.mjs, which fails the build if any one
// index holds more than 40% of the keys — but this page shuffles each question's
// options (remapping its correct index to match) anyway, so the letter a learner
// sees is theirs alone and no ordering in the file can leak an answer here.
//
// The chosen order is persisted per-browser while an exam is in progress (re-rolled on every other page load): saved quiz
// progress (EXAM_STATE_KEY, below) stores each answer as an option INDEX, not option text.
// Re-shuffling on every load — as this used to do — silently changed what index 0/1/2/3
// pointed to, so resuming an in-progress exam (or even just reloading mid-quiz) could show
// "you picked C" for an option the user never clicked, and grade against the new order
// instead of the one shown when they answered.
//
// Keyed by question ID, not position. This was a positional array, which meant
// deleting one question re-dealt the letters of every question after it — for
// an exam already in progress, on a record whose entire purpose is to stay
// still. QID.readOrders() accepts the old array and returns the map, so the
// conversion happens on the next page load with no migration step.
const OPTION_ORDER_KEY = 'nremt_option_order';
let OPTION_ORDERS = {};   // id -> shown position -> bank index; updateMastery saves picks in bank order
(function shuffleQuestionOptions(){
  // Each visit deals every question's options afresh, so a student who sees a question again
  // cannot answer it from memory of the letter (question quality audit, 2026-11-06). Only while
  // an exam is in progress (nremt_inprogress_exam, EXAM_STATE_KEY below, which is declared later)
  // is the saved order kept, so the half-finished exam still grades against the letters it showed.
  // A question with no saved order (new to the bank) is shuffled either way.
  let orders = {};
  let changed = false;
  let keep = false;
  try{ keep = !!localStorage.getItem('nremt_inprogress_exam'); }catch(e){ keep = false; }
  try{
    const raw = keep ? localStorage.getItem(OPTION_ORDER_KEY) : null;
    if(!keep) changed = true;
    const parsed = raw ? JSON.parse(raw) : null;
    orders = QID.readOrders(parsed);
    // Dropping a stale entry, or converting the array, is itself a change
    // worth writing back — otherwise the conversion is redone on every load.
    if(raw && JSON.stringify(orders) !== raw) changed = true;
  }catch(e){ orders = {}; }

  QUESTIONS.forEach((q, qi) => {
    const id = QID.idOf(qi);
    let order = orders[id];
    const needsShuffle = !Array.isArray(order) || order.length !== q.options.length;
    if(needsShuffle){
      order = q.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      orders[id] = order;
      changed = true;
    }
    if(TEI.isTei(q)){
      // Rows move; the groups keep their order, which carries meaning.
      TEI.reorder(q, order);
    } else if(q.type === 'multi' || q.type === 'order'){
      const oldCorrect = q.correct;
      q.options = order.map(i => q.options[i]);
      q.correct = oldCorrect.map(oldIdx => order.indexOf(oldIdx));
    } else {
      const oldCorrect = q.correct;
      q.options = order.map(i => q.options[i]);
      q.correct = order.indexOf(oldCorrect);
    }
  });

  if(changed){
    try{ localStorage.setItem(OPTION_ORDER_KEY, JSON.stringify(orders)); }catch(e){}
  }
  OPTION_ORDERS = orders;
})();

const flagIcon = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:5px;"><path d="M4 22V4a1 1 0 0 1 1-1h13.5a1 1 0 0 1 .9 1.5l-2.4 4.8a1 1 0 0 0 0 .9l2.4 4.8a1 1 0 0 1-.9 1.5H5"/></svg>';
let mode = 'full'; // 'full', 'review', 'flagged', 'spaced', 'domain', 'adaptive', 'single', or 'flashcard'
let realisticMode = false; // timed exam only: hides Flag and Previous, and locks an answer once given
let selectedDomain = null;
let activeIndices = []; // maps position-in-quiz -> index into QUESTIONS
let current = 0;
let answers = [];
let checked = []; // untimed practice: which positions have had their answer checked
let recorded = []; // positions whose answer recordLive has already counted
let startTime = null;
let timerInterval = null;
const TIME_LIMIT_MS = 2 * 60 * 60 * 1000;
let TARGET_PACE_MS = TIME_LIMIT_MS / 100;

// Questions per domain in a full exam (and the "All domains" drill's split).
// NREMT EMT exam from 7 Apr 2025: Scene 15-19%, Primary 39-43%, Secondary
// 5-9%, Treatment & Transport 20-24%, Operations 10-14%; site-rules/
// nremt-domains.mjs keeps these in band. `system` is the old body-system label.
// Tag by the decision tested: Scene = safe? how many patients? resources?
// triage order, MOI. Primary = the life threat, or what first. Secondary =
// history, exam, vitals trend, reassessment. Treatment & Transport = doing or
// choosing an intervention, drug, packaging, destination. Operations = legal,
// documentation, communication/handoff, ICS roles, vehicles/air medical, crew.
const DOMAIN_TARGETS = {
  "Scene Size-Up & Safety": 17,
  "Primary Assessment": 41,
  "Secondary Assessment": 7,
  "Patient Treatment & Transport": 22,
  "Operations": 13
};
// The body-system labels the bank also carries, for drills by topic area and
// the weak-area readouts. Not exam domains.
const SYSTEMS = ["Assessment", "Airway & Respiratory", "Cardiac & Medical", "Trauma", "OB/Peds & Special Populations", "EMS Operations"];
// A drill picker value is either an exam domain, "system:<label>" for a topic
// area, or "all".
function poolFor(choice){
  if(!choice || choice === 'all') return QUESTIONS.map((_,i) => i);
  const sys = choice.indexOf('system:') === 0 ? choice.slice(7) : null;
  const out = [];
  QUESTIONS.forEach((q, i) => { if(sys ? q.system === sys : q.domain === choice) out.push(i); });
  return out;
}
// Splits `length` across the domains in DOMAIN_TARGETS proportions.
function stratifiedCounts(length){
  const rows = Object.entries(DOMAIN_TARGETS).map(([d, w]) => ({d, x: length * w / 100}));
  rows.forEach(r => { r.n = Math.floor(r.x); });
  let left = length - rows.reduce((a, r) => a + r.n, 0);
  rows.slice().sort((a, b) => (b.x - b.n) - (a.x - a.n)).forEach(r => { if(left-- > 0) r.n++; });
  const out = {};
  rows.forEach(r => { if(r.n) out[r.d] = r.n; });
  return out;
}
function choiceLabel(choice){
  if(!choice || choice === 'all') return 'All domains';
  return choice.indexOf('system:') === 0 ? choice.slice(7) + ' (topic area)' : choice;
}

function shuffle(arr){
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Supports five question types, mirroring NREMT's Technology-Enhanced Items:
// 'single' (default, omit) — one correct option index.
// 'multi' — select-N-of-M; q.correct is an array of correct option indices.
// 'order' — build list; q.correct is the array of option indices in their
// correct sequence.
// 'dnd' — drag and drop into q.bins; 'table' — options table with q.cols.
// For both, q.correct[i] is the bin or column for option i (assets/tei-items.js).
const LETTERS = ['A','B','C','D','E','F'];

// Answered means a full answer: a select-N item counts once N options are
// picked, not at the first click.
function isAnswered(q, ans){
  if(ans === null || ans === undefined) return false;
  if(q && q.type === 'multi') return Array.isArray(ans) && ans.length === q.correct.length;
  if(TEI.isTei(q)) return TEI.answered(q, ans);
  return true;
}
function answeredCount(){
  return answers.filter((a, i) => isAnswered(QUESTIONS[activeIndices[i]], a)).length;
}

function isAnswerCorrect(q, ans){
  if(ans === null || ans === undefined) return false;
  if(q.type === 'multi'){
    if(!Array.isArray(ans) || ans.length === 0) return false;
    const a = ans.slice().sort((x,y)=>x-y).join(',');
    const c = q.correct.slice().sort((x,y)=>x-y).join(',');
    return a === c;
  }
  if(q.type === 'order'){
    if(!Array.isArray(ans)) return false;
    return ans.join(',') === q.correct.join(',');
  }
  if(TEI.isTei(q)) return TEI.correct(q, ans);
  return ans === q.correct;
}

function formatUserAnswerText(q, ans, letters){
  if(ans === null || ans === undefined) return null;
  if(q.type === 'multi'){
    if(!Array.isArray(ans) || ans.length === 0) return null;
    return ans.slice().sort((x,y)=>x-y).map(i => `${letters[i]}) ${q.options[i]}`).join('; ');
  }
  if(q.type === 'order'){
    if(!Array.isArray(ans)) return null;
    return ans.map((optIdx, pos) => `${pos+1}. ${q.options[optIdx]}`).join('  ');
  }
  if(TEI.isTei(q)) return TEI.userText(q, ans);
  return `${letters[ans]}) ${q.options[ans]}`;
}

function formatCorrectAnswerText(q, letters){
  if(q.type === 'multi'){
    return q.correct.slice().sort((x,y)=>x-y).map(i => `${letters[i]}) ${q.options[i]}`).join('; ');
  }
  if(q.type === 'order'){
    return q.correct.map((optIdx, pos) => `${pos+1}. ${q.options[optIdx]}`).join('  ');
  }
  if(TEI.isTei(q)) return TEI.keyText(q);
  return `${letters[q.correct]}) ${q.options[q.correct]}`;
}

function filterPoolByDifficulty(pool, diffFilter, count){
  if(!diffFilter || diffFilter === 'all') return pool;
  const filtered = pool.filter(i => QUESTIONS[i].diff === diffFilter);
  if(filtered.length >= count) return filtered;
  // Not enough at this difficulty — fill the remainder from the rest of the pool
  const filteredSet = new Set(filtered);
  const rest = shuffle(pool.filter(i => !filteredSet.has(i)));
  return filtered.concat(rest);
}

// Tracks which questions a user has already been served by the full exam and
// domain drill builders, so repeat runs draw fresh questions first instead of
// re-serving the same random subset. Once every question in a given pool has
// already been seen, that pool's seen-state resets so the cycle starts over
// rather than ever blocking the user from taking a quiz.
const SEEN_KEY = 'nremt_seen_questions';
// Stored as ids, held in memory as positions. Same for the missed and flagged
// queues below: every one of these crosses into localStorage, so every one of
// them goes through QID on the way in and out.
function loadSeen(){
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? new Set(QID.indicesOf(JSON.parse(raw))) : new Set();
  } catch(e){ return new Set(); }
}
function saveSeen(seenSet){
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(QID.idsOf(Array.from(seenSet)))); } catch(e){}
}
function markSeen(indices){
  const seen = loadSeen();
  indices.forEach(i => seen.add(i));
  saveSeen(seen);
}
// Reorders a pool so not-yet-seen questions come first. If every question in
// the pool has already been seen, clears seen-state for just this pool so it
// becomes fully available again instead of forcing endless repeats.
function preferUnseen(pool, seenSet){
  const unseen = pool.filter(i => !seenSet.has(i));
  const alreadySeen = pool.filter(i => seenSet.has(i));
  if(unseen.length === 0){
    pool.forEach(i => seenSet.delete(i));
    saveSeen(seenSet);
    return shuffle(pool);
  }
  return shuffle(unseen).concat(shuffle(alreadySeen));
}

function buildRandomExamIndices(diffFilter){
  const byDomain = {};
  QUESTIONS.forEach((q, i) => {
    if(!byDomain[q.domain]) byDomain[q.domain] = [];
    byDomain[q.domain].push(i);
  });
  const seen = loadSeen();
  let selected = [];
  Object.entries(DOMAIN_TARGETS).forEach(([domain, count]) => {
    let pool = shuffle(byDomain[domain] || []);
    pool = filterPoolByDifficulty(pool, diffFilter, count);
    pool = preferUnseen(pool, seen);
    selected = selected.concat(pool.slice(0, count));
  });
  markSeen(selected);
  return shuffle(selected);
}

const introScreen = $id('introScreen');
const quizScreen = $id('quizScreen');
const resultsScreen = $id('resultsScreen');
const STORAGE_KEY = 'nremt_exam100_best';
const MISSED_KEY = 'nremt_exam100_missed';
const HISTORY_KEY = 'nremt_exam100_history';

// ---- In-progress exam autosave: lets exiting mid-quiz (accidentally or on
// purpose) be resumable instead of losing the attempt outright. Saved on every
// question render (option picked, next/prev, jump, flag) and cleared only once
// the attempt is actually finished (showResults) or the user discards it.
const EXAM_STATE_KEY = 'nremt_inprogress_exam';
function saveExamState(){
  const state = {
    mode, selectedDomain, activeIndices, current, answers, checked, recorded, startTime,
    withTimer: $id('timerBar').style.display === 'block', savedAt: Date.now(),
  };
  if(sessionLabel) state.label = sessionLabel;
  const setClock = window.LevlSetClock && window.LevlSetClock.get();
  if(setClock) state.setClock = setClock;
  if(sessionPath) state.path = sessionPath;
  if(mode === 'adaptive' && adaptiveState){
    state.adaptiveState = {
      length: adaptiveState.length,
      targetDifficulty: adaptiveState.targetDifficulty,
      sessionSeen: Array.from(adaptiveState.sessionSeen),
      sessionDomainStats: adaptiveState.sessionDomainStats,
      historicalAcc: adaptiveState.historicalAcc,
    };
  }
  try{ localStorage.setItem(EXAM_STATE_KEY, JSON.stringify(QID.writeExamState(state))); }catch(e){}
}
function loadExamState(){
  try{
    const raw = localStorage.getItem(EXAM_STATE_KEY);
    if(!raw) return null;
    // Returns null if the bank no longer has one of the questions this attempt
    // was asking. Resuming around a hole would mean grading someone against a
    // question they were never shown.
    const state = QID.readExamState(JSON.parse(raw));
    if(!state) return null;
    // The clock stops while the student is away (owner 2026-12-23, as in every course): the time since the last
    // save does not count.
    if(state.withTimer && state.savedAt) state.startTime += Math.max(0, Date.now() - state.savedAt);
    // A timed exam whose 2-hour window has already elapsed can't meaningfully
    // resume — the clock would just immediately end it again.
    if(state.withTimer && Date.now() - state.startTime >= TIME_LIMIT_MS) return null;
    return state;
  }catch(e){ return null; }
}
function clearExamState(){
  try{ localStorage.removeItem(EXAM_STATE_KEY); }catch(e){}
}

function loadHistory(){
  const raw = localStorage.getItem(HISTORY_KEY);
  return raw ? JSON.parse(raw) : [];
}
function saveHistoryEntry(entry){
  const history = loadHistory();
  history.push(entry);
  while(history.length > 20) history.shift();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

/* The readiness estimate Progress shows (docs/progress-profile.md): every answer in nremt_mastery through
   assets/course/readiness.js, each exam domain weighted by its share of the 2025 exam. Null without the model. */
function readinessPct(){
  const RR = window.LevlReady;
  if(!RR || !QUESTIONS.length) return null;
  const mastery = loadMastery(), answers = [], bank = {};
  QUESTIONS.forEach(q => { (bank[q.domain] || (bank[q.domain] = [])).push(q.diff || 'medium'); });
  Object.keys(mastery).forEach(id => {
    const i = QID.indexOf(id), rec = mastery[id]; if(i < 0 || !rec) return;
    const tot = (rec.timesCorrect || 0) + (rec.timesWrong || 0); if(!tot) return;
    const q = QUESTIONS[i];
    answers.push({ id: id, area: q.domain, right: rec.timesCorrect || 0, total: tot, t: rec.lastSeen || 0, diff: q.diff || 'medium' });
  });
  if(!answers.length) return null;
  let live = null; try{ const c = JSON.parse(localStorage.getItem('levl_qdiff_nremt') || 'null'); live = c && c.q; }catch(e){}
  const e = RR.estimate({ answers, bank, live, blueprint: { 'Scene Size-Up & Safety': 17, 'Primary Assessment': 41, 'Secondary Assessment': 7, 'Patient Treatment & Transport': 22, 'Operations': 12 } });
  return e.value == null ? null : e;
}

/* The end-of-exam readiness update: the same estimate as Progress (Premium; readiness itself lives only on
   Progress since 2026-11-13). Nothing without a pass or without answers. */
function renderReadiness(targetId){
  const el = $id(targetId);
  if(!el) return;
  const p = G.canUse('readiness') ? readinessPct() : null;
  if(!p){ el.innerHTML = ''; return; }
  const tier = p.value >= 80 ? 'good' : p.value >= 65 ? 'mid' : 'low', label = p.value >= 80 ? 'On track' : p.value >= 65 ? 'Within reach' : 'Needs more practice';
  el.innerHTML = `
      <div class="readiness-update">
        <div class="r-head">
          <span class="r-tag">Updated readiness</span>
          <span class="r-num">${p.value}<small>%</small></span>
          <span class="r-label tier-${tier}">${label}</span>
        </div>
        <div class="r-sub">Expected score on a full exam, likely ${p.lo}% to ${p.hi}% · on track is 80% · <a href="dashboard.html">Progress</a></div>
      </div>
    `;
}
function renderProgressChart(){
  const history = loadHistory();
  const panel = $id('progressPanel');
  const toggle = $id('progressToggle');
  const subStats = subtopicStatsAll();
  const subtopicRows = [];
  Object.entries(subStats).forEach(([d, topics]) => {
    Object.entries(topics).forEach(([t, ts]) => {
      if(ts.total < 3) return;
      subtopicRows.push({domain: d, topic: t, correct: ts.correct, total: ts.total, pct: Math.round(ts.correct/ts.total*100)});
    });
  });
  subtopicRows.sort((a,b) => a.pct - b.pct);

  if(history.length === 0 && subtopicRows.length === 0){
    toggle.style.display = 'none';
    return;
  }
  toggle.style.display = 'block';
  toggle.textContent = history.length > 0
    ? `View progress (${history.length} attempt${history.length===1?'':'s'}) \u2193`
    : `View progress \u2193`;

  let chartHtml = '';
  if(history.length > 0){
    const pcts = history.map(h => Math.round(h.score / h.total * 100));
    const avg = Math.round(pcts.reduce((a,b)=>a+b,0) / pcts.length);
    const best = Math.max(...pcts);

    const w = 300, h = 100, pad = 6;
    const max = 100, min = 0;
    const stepX = pcts.length > 1 ? (w - pad*2) / (pcts.length - 1) : 0;
    const pts = pcts.map((p,i) => {
      const x = pad + i * stepX;
      const y = h - pad - ((p - min) / (max - min)) * (h - pad*2);
      return [x,y];
    });
    const line = pts.length > 1
      ? pts.map((p,i) => (i===0?'M':'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')
      : `M${pts[0][0]},${pts[0][1]} L${pts[0][0]+0.01},${pts[0][1]}`;

    const svg = `<svg class="progress-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Score trend across recent attempts">
      <path d="${line}" fill="none" stroke="#2C9C8B" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      ${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="#16332E"/>`).join('')}
    </svg>`;

    const listHtml = history.slice().reverse().slice(0,8).map(hEntry => {
      const pct = Math.round(hEntry.score / hEntry.total * 100);
      const d = new Date(hEntry.date);
      return `<div class="p-row"><span>${d.toLocaleDateString()}</span><span>${hEntry.score}/${hEntry.total} (${pct}%)</span></div>`;
    }).join('');

    chartHtml = `
      <div class="progress-stats">
        <span>Average: <b>${avg}%</b></span>
        <span>Best: <b>${best}%</b></span>
        <span>Attempts: <b>${history.length}</b></span>
      </div>
      ${svg}
      <div class="progress-list">${listHtml}</div>
    `;
  }

  // Sub-topic breakdown: a finer-grained view than the domain-level chart above,
  // aggregated across every mode (full exams, domain drills, adaptive, review) so it
  // fills in even before a user has taken a full exam. Requires at least 3 attempts
  // in a sub-topic before showing it, so a single lucky/unlucky guess doesn't read
  // as a real strength or weakness.
  let subtopicHtml;
  if(subtopicRows.length > 0){
    subtopicHtml = `
      <div class="subtopic-panel">
        <div class="subtopic-title">Sub-topic breakdown (all-time, 3+ questions each)</div>
        ${subtopicRows.map(r => {
          const barColor = r.pct >= 75 ? 'var(--good)' : r.pct >= 55 ? 'var(--accent)' : 'var(--bad)';
          return `
            <div class="subtopic-row">
              <div class="subtopic-label">
                <span class="subtopic-name"><span class="subtopic-domain">${r.domain} \u2014 </span>${r.topic}</span>
                <span class="subtopic-pct">${r.correct}/${r.total} (${r.pct}%)</span>
              </div>
              <div class="subtopic-bar-wrap"><div class="subtopic-bar" style="width:${r.pct}%;background:${barColor}"></div></div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else {
    subtopicHtml = `
      <div class="subtopic-panel">
        <div class="subtopic-title">Sub-topic breakdown</div>
        <div class="subtopic-empty">Answer at least 3 questions in a sub-topic (any mode) to see it broken out here.</div>
      </div>
    `;
  }

  panel.innerHTML = chartHtml + subtopicHtml;
}

$id('progressToggle').addEventListener('click', () => {
  const panel = $id('progressPanel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
});

// Per-question mastery tracking (a simple Leitner-style level 0-5) — this is the
// data the weak-spot practice algorithm reads to decide what to ask next, and it's
// updated by every mode (full exam, domain drill, review, adaptive), not just
// adaptive sessions, so the algorithm benefits from everything you've ever answered.
const MASTERY_KEY = 'nremt_mastery';
// Keyed by question id. The keys come back from JSON as strings, which is
// what QID.indexOf() is string-tolerant for.
function loadMastery(){
  const raw = localStorage.getItem(MASTERY_KEY);
  return raw ? QID.pruneById(JSON.parse(raw)) : {};
}
function updateMastery(qIdx, correct, ans){
  const m = loadMastery();
  const qId = QID.idOf(qIdx);
  if(qId === undefined) return;
  // Teacher classes (docs/teacher-classes.md): the option picked, as its index in the bank (options are shown shuffled).
  if(typeof ans === 'number' && !QUESTIONS[qIdx].type) try{ const o = OPTION_ORDERS[qId], pk = 'nremt_picks_v1', po = JSON.parse(localStorage.getItem(pk) || '{}'); po[qId] = Array.isArray(o) ? o[ans] : ans; localStorage.setItem(pk, JSON.stringify(po)); }catch(e){}
  const rec = m[qId] || {level:0, timesCorrect:0, timesWrong:0, lastSeen:0};
  if(correct){
    rec.level = Math.min(5, rec.level + 1);
    rec.timesCorrect++;
  } else {
    rec.level = 0;
    rec.timesWrong++;
  }
  rec.lastSeen = Date.now();
  m[qId] = rec;
  localStorage.setItem(MASTERY_KEY, JSON.stringify(m));
}
// A "mastered" item that hasn't been seen in a while gradually becomes due again —
// a lightweight stand-in for spaced-repetition scheduling, without literal calendar
// scheduling (this is a study tool used in short sessions, not a daily-review app).
function effectiveMasteryLevel(rec){
  if(!rec) return 0;
  const daysSince = (Date.now() - rec.lastSeen) / 86400000;
  const decay = Math.floor(daysSince / 4);
  return Math.max(0, rec.level - decay);
}

// A fixed, explicit spaced-repetition queue built from the same mastery/decay data
// Weak-spot practice already uses to weight its live pool — this just surfaces it as
// a concrete, countable list: previously-answered questions whose decayed mastery
// is low, oldest/weakest first, capped so a session stays a reasonable length.
function loadDueForReview(limit){
  const mastery = loadMastery();
  const now = Date.now();
  const items = Object.keys(mastery)
    // The keys are ids; the queue this returns is positions. loadMastery() has
    // already dropped any id whose question has left the bank.
    .map(k => ({ i: QID.indexOf(k), rec: mastery[k] }))
    .filter(x => x.i !== -1)
    .map(({ i, rec }) => {
      return { i, eff: effectiveMasteryLevel(rec), daysSince: (now - rec.lastSeen) / 86400000 };
    })
    .filter(x => x.eff < 5)
    .sort((a, b) => (a.eff - b.eff) || (b.daysSince - a.daysSince));
  return items.slice(0, limit || 40).map(x => x.i);
}

// Per-domain accuracy aggregated across EVERY mode (not just full exams) — this is
// the shared source of truth for "which domains are actually weak," used by both
// Weak-spot practice's question weighting and the readiness score's weak-domain check.
const DOMAIN_STATS_KEY = 'nremt_domain_stats_all';
function loadDomainStatsAll(){
  const raw = localStorage.getItem(DOMAIN_STATS_KEY);
  return raw ? JSON.parse(raw) : {};
}
function recordDomainStatsAll(domainStats){
  const agg = loadDomainStatsAll();
  Object.entries(domainStats).forEach(([d,s]) => {
    if(!agg[d]) agg[d] = {correct:0, total:0, topics:{}};
    if(!agg[d].topics) agg[d].topics = {};
    agg[d].correct += s.correct;
    agg[d].total += s.total;
    Object.entries(s.topics || {}).forEach(([t,ts]) => {
      if(!agg[d].topics[t]) agg[d].topics[t] = {correct:0, total:0};
      agg[d].topics[t].correct += ts.correct;
      agg[d].topics[t].total += ts.total;
    });
  });
  localStorage.setItem(DOMAIN_STATS_KEY, JSON.stringify(agg));
}
function domainAccuracyPct(){
  const agg = loadDomainStatsAll();
  const pct = {};
  Object.entries(agg).forEach(([d,s]) => { pct[d] = s.total > 0 ? s.correct / s.total * 100 : null; });
  return pct;
}
// Sub-topic accuracy nested under each domain, aggregated the same cross-mode way as
// domainAccuracyPct() — the source of truth for the "Sub-topic breakdown" panel and
// the readiness card's weakest-area line.
function subtopicStatsAll(){
  const agg = loadDomainStatsAll();
  const out = {};
  Object.entries(agg).forEach(([d,s]) => {
    if(!s.topics) return;
    Object.entries(s.topics).forEach(([t,ts]) => {
      if(!out[d]) out[d] = {};
      out[d][t] = ts;
    });
  });
  return out;
}
// The same cross-mode record by 2025 exam domain, for the dashboard's Exam
// domains panel (which does not load the bank, so it cannot work this out from
// question ids). Started from the per-question mastery record the first time,
// so a learner with history before the 2025 domains sees it sorted under them.
const EXAM_DOMAIN_STATS_KEY = 'nremt_exam_domain_stats';
function recordExamDomainStats(stats){
  let agg = {};
  try{ agg = JSON.parse(localStorage.getItem(EXAM_DOMAIN_STATS_KEY) || '{}') || {}; }catch(e){ agg = {}; }
  Object.entries(stats).forEach(([d, s]) => {
    if(!agg[d]) agg[d] = {correct:0, total:0};
    agg[d].correct += s.correct;
    agg[d].total += s.total;
  });
  try{ localStorage.setItem(EXAM_DOMAIN_STATS_KEY, JSON.stringify(agg)); }catch(e){}
}
function seedExamDomainStatsIfNeeded(){
  if(localStorage.getItem(EXAM_DOMAIN_STATS_KEY)) return;
  const mastery = loadMastery();
  const agg = {};
  Object.keys(mastery).forEach(id => {
    const i = QID.indexOf(id);
    if(i === -1) return;
    const d = QUESTIONS[i].domain;
    const rec = mastery[id];
    if(!agg[d]) agg[d] = {correct:0, total:0};
    agg[d].correct += rec.timesCorrect || 0;
    agg[d].total += (rec.timesCorrect || 0) + (rec.timesWrong || 0);
  });
  if(Object.keys(agg).length){ try{ localStorage.setItem(EXAM_DOMAIN_STATS_KEY, JSON.stringify(agg)); }catch(e){} }
}

// One-time migration so users who already had full-exam history (recorded before
// this cross-mode aggregate existed) don't lose that domain signal.
function migrateDomainStatsIfNeeded(){
  if(localStorage.getItem(DOMAIN_STATS_KEY)) return;
  const agg = {};
  loadHistory().forEach(h => {
    if(!h.domainStats) return;
    Object.entries(h.domainStats).forEach(([d,s]) => {
      if(!agg[d]) agg[d] = {correct:0, total:0};
      agg[d].correct += s.correct;
      agg[d].total += s.total;
    });
  });
  if(Object.keys(agg).length) localStorage.setItem(DOMAIN_STATS_KEY, JSON.stringify(agg));
}

// ---- Daily streaks, study goals & reminders ----
const STREAK_KEY = 'nremt_streak';

function dayKey(offsetDays){
  const d = new Date();
  if(offsetDays) d.setDate(d.getDate() + offsetDays);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function loadStreak(){
  const raw = localStorage.getItem(STREAK_KEY);
  const defaults = {
    currentStreak: 0, longestStreak: 0, lastActiveDate: null, dailyCounts: {},
    dailyGoal: 15, remindersEnabled: false, reminderHour: 18, lastNotifiedDate: null,
  };
  return raw ? Object.assign(defaults, JSON.parse(raw)) : defaults;
}
function saveStreak(s){ localStorage.setItem(STREAK_KEY, JSON.stringify(s)); }

// Called with the number of questions/cards studied whenever real activity happens
// (finishing a quiz session, answering an adaptive question, advancing a flashcard).
// A calendar day only ever advances the streak once, no matter how many times this
// fires that day.
function recordStudyActivity(n){
  if(!n) return;
  // The streak itself is site-wide now (assets/hub-progress.js): a day of
  // ochem keeps this flame alive too, and the once-per-day XP bonus is
  // awarded there so two subjects can't both claim it. The local
  // nremt_streak record is still updated because the reminder settings and
  // the NREMT-only history live on it.
  if(window.LevlXP) window.LevlXP.recordActivity(n);
  const s = loadStreak();
  const today = dayKey(0);
  if(s.lastActiveDate !== today){
    const yesterday = dayKey(-1);
    s.currentStreak = (s.lastActiveDate === yesterday) ? s.currentStreak + 1 : 1;
    s.lastActiveDate = today;
    s.longestStreak = Math.max(s.longestStreak, s.currentStreak);
  }
  s.dailyCounts[today] = (s.dailyCounts[today] || 0) + n;
  const keys = Object.keys(s.dailyCounts).sort();
  while(keys.length > 60){ delete s.dailyCounts[keys.shift()]; }
  saveStreak(s);
  renderStreakWidget();
}

// The stored currentStreak reflects the streak as of lastActiveDate. If more than
// one full day has passed since then with no activity, it's actually broken —
// this derives what should be SHOWN right now without mutating storage (storage
// only updates the next time the user actually does something).
function streakStatus(){
  // Reads the shared record so the number here, the header chip, the
  // dashboard and the ochem course can never disagree. Falls back to the
  // local one if hub-progress.js hasn't loaded (offline, blocked CDN).
  const hp = window.HubProgress;
  if(hp){
    const st = hp.streak();
    return {
      display: st.current, longest: st.longest, todayCount: st.todayCount,
      goal: st.goal, metToday: st.metToday,
      // The goal the student actually chose, which is what the settings
      // control has to show — st.goal may be today's eased-off version of it.
      goalBase: st.goalBase, eased: st.eased,
      freezes: st.freezes, freezePending: st.freezePending,
    };
  }
  const s = loadStreak();
  const today = dayKey(0), yesterday = dayKey(-1);
  const broken = s.lastActiveDate !== null && s.lastActiveDate !== today && s.lastActiveDate !== yesterday;
  return {
    display: broken ? 0 : s.currentStreak,
    longest: s.longestStreak,
    todayCount: s.dailyCounts[today] || 0,
    goal: s.dailyGoal,
    metToday: (s.dailyCounts[today] || 0) >= s.dailyGoal,
    goalBase: s.dailyGoal, eased: false, freezes: 0, freezePending: null,
  };
}

function formatHour12(h){
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${period}`;
}

function handleRemindersToggle(checked){
  const s = loadStreak();
  if(!checked){
    s.remindersEnabled = false;
    saveStreak(s);
    renderStreakWidget();
    return;
  }
  if(typeof Notification === 'undefined'){
    alert('Notifications are not supported in this browser.');
    renderStreakWidget();
    return;
  }
  if(Notification.permission === 'denied'){
    alert("Notifications are blocked for this site in your browser's settings. Allow them there, then try again.");
    renderStreakWidget();
    return;
  }
  if(Notification.permission === 'granted'){
    s.remindersEnabled = true;
    saveStreak(s);
    renderStreakWidget();
    return;
  }
  Notification.requestPermission().then(perm => {
    const s2 = loadStreak();
    s2.remindersEnabled = (perm === 'granted');
    saveStreak(s2);
    renderStreakWidget();
  });
}

// Best-effort only: this only fires while this browser tab (or another tab of this
// site) is actually open — a static site with no backend can't push a notification
// to a closed browser. Checked once on load and periodically while the tab is open.
function maybeShowStudyReminder(){
  const s = loadStreak();
  if(!s.remindersEnabled) return;
  if(typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const today = dayKey(0);
  const st = streakStatus();
  const todayCount = st.todayCount;
  if(todayCount >= st.goal) return;
  if(new Date().getHours() < s.reminderHour) return;
  if(s.lastNotifiedDate === today) return;
  try {
    new Notification('Keep your streak going!', {
      body: `You're at ${todayCount}/${st.goal} questions today. A quick session keeps it alive.`,
    });
  } catch(e) { /* some browsers restrict Notification outside a user gesture — ignore */ }
  s.lastNotifiedDate = today;
  saveStreak(s);
}

function renderStreakWidget(){
  const el = $id('streakWidget');
  if(!el) return;
  const s = loadStreak();
  const st = streakStatus();
  const pct = Math.min(100, Math.round(st.todayCount / st.goal * 100));

  let nudge;
  if(st.freezePending && !st.metToday) nudge = `<span class="streak-warn">A streak freeze is holding yesterday open. Study today to keep it.</span>`;
  else if(st.metToday) nudge = `<span class="streak-done">Today's goal complete ✓</span>`;
  // Any study today already keeps the streak; the goal is a separate target.
  // Saying "practice today to keep your streak" after they have was wrong.
  else if(st.todayCount > 0) nudge = `<span class="streak-done">Streak safe for today</span>`;
  else if(st.display > 0) nudge = `<span class="streak-warn">Practice today to keep your streak alive</span>`;
  else nudge = `<span>Answer a few questions today to start a streak</span>`;

  const hourOptions = [12,14,16,18,19,20,21].map(h =>
    `<option value="${h}" ${s.reminderHour===h?'selected':''}>${formatHour12(h)}</option>`
  ).join('');

  el.innerHTML = `
    <div class="streak-card">
      <div class="streak-top">
        <div class="streak-flame-block">
          <span class="streak-flame" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M12 2c.6 3-1.2 4.6-2.6 6.2C7.8 10.2 7 12 7 14a5 5 0 0 0 10 0c0-1.6-.7-2.7-1.5-3.8.4 1.8-.3 3-1.3 3.4-.2-2-1.6-3-2.8-4.4-1 1.1-2.4 2.3-2.4 4a2 2 0 0 0 1.3 1.9c-1.6-.1-2.8-1.5-2.8-3.4 0-2.5 2.2-4 3.3-6.4.5-1.1.7-2.2.2-3.3Z" fill="var(--accent-2)"/></svg></span>
          <span class="streak-num">${st.display}</span>
          <span class="streak-word">day${st.display===1?'':'s'}</span>
        </div>
        <button class="streak-gear" id="streakSettingsToggle" type="button" aria-label="Streak settings"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 13a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V19a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H10a1.7 1.7 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V10a1.7 1.7 0 0 0 1.5 1H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg></button>
      </div>
      <div class="streak-goal-row">
        <span>${st.todayCount}/${st.goal} questions today${st.eased ? ` <span class="streak-eased" title="You missed a few days, so today's goal is lower. It goes back to ${st.goalBase} once you're studying again.">(easier target)</span>` : ''}</span>
        ${nudge}
      </div>
      <div class="streak-track"><div class="streak-fill${st.metToday?' met':''}" style="width:${pct}%"></div></div>
      ${st.longest > st.display ? `<div class="streak-best">Best streak: ${st.longest} day${st.longest===1?'':'s'}</div>` : ''}
      <div class="streak-settings" id="streakSettings" style="display:none;">
        <div class="streak-settings-row">
          <label for="dailyGoalSelect">Daily goal</label>
          <select id="dailyGoalSelect">
            ${[10,15,20,30,50].map(g => `<option value="${g}" ${(st.goalBase||st.goal)===g?'selected':''}>${g} questions/day${G.locked() && g > 15 ? ' (more than the free 15)' : ''}</option>`).join('')}
          </select>
        </div>
        <div class="streak-settings-row">
          <label><input type="checkbox" id="remindersCb" ${s.remindersEnabled?'checked':''}> Remind me in-browser if I haven't hit my goal by</label>
          <select id="reminderHourSelect">${hourOptions}</select>
        </div>
        <p class="streak-note">${st.freezes ? `You have ${st.freezes} streak freeze in hand: miss a single day and your streak survives it.` : `Study seven days in a row to earn a streak freeze, which covers one missed day.`} Miss several days and your daily goal eases off on its own until you're back.</p>
        <p class="streak-note">Browser reminders only fire while this tab or browser is open. A static site like this can't message you once it's fully closed. Your browser will ask permission the first time you turn this on.</p>
      </div>
    </div>
  `;

  $id('streakSettingsToggle').addEventListener('click', () => {
    const panel = $id('streakSettings');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });
  $id('dailyGoalSelect').addEventListener('change', (e) => {
    const goal = parseInt(e.target.value, 10);
    if(window.HubProgress) window.HubProgress.setGoal(goal);
    const st2 = loadStreak();
    st2.dailyGoal = goal;
    saveStreak(st2);
    renderStreakWidget();
    $id('streakSettings').style.display = 'block';
  });
  $id('remindersCb').addEventListener('change', (e) => {
    handleRemindersToggle(e.target.checked);
    setTimeout(() => { const p = $id('streakSettings'); if(p) p.style.display = 'block'; }, 0);
  });
  $id('reminderHourSelect').addEventListener('change', (e) => {
    const st2 = loadStreak();
    st2.reminderHour = parseInt(e.target.value, 10);
    saveStreak(st2);
    $id('streakSettings').style.display = 'block';
  });
}

function loadMissed(){
  const raw = localStorage.getItem(MISSED_KEY);
  return raw ? QID.indicesOf(JSON.parse(raw)) : [];
}
function saveMissed(list){
  localStorage.setItem(MISSED_KEY, JSON.stringify(QID.idsOf(list)));
}

// Flagged questions are a manual bookmark, unlike the missed-question queue —
// flagging/unflagging is purely a user decision and is never auto-added or
// auto-cleared based on whether the question was answered correctly.
const FLAGGED_KEY = 'nremt_exam100_flagged';
function loadFlagged(){
  const raw = localStorage.getItem(FLAGGED_KEY);
  return raw ? QID.indicesOf(JSON.parse(raw)) : [];
}
function saveFlagged(list){
  localStorage.setItem(FLAGGED_KEY, JSON.stringify(QID.idsOf(list)));
}
function toggleFlag(qIdx){
  const flagged = new Set(loadFlagged());
  if(flagged.has(qIdx)) flagged.delete(qIdx); else flagged.add(qIdx);
  saveFlagged(Array.from(flagged));
  const on = flagged.has(qIdx);
  // levl:flag, the event every course's flag sends, so the score card can list this session's flags.
  try{ const q = QUESTIONS[qIdx]; document.dispatchEvent(new CustomEvent('levl:flag', { detail: { course: 'nremt', id: q && q.id != null ? q.id : qIdx, on, stem: q ? (q.question || q.q || q.stem || '') : '' } })); }catch(e){}
  return on;
}

function refreshIntroState(){
  const best = localStorage.getItem(STORAGE_KEY);
  const line = $id('bestScoreLine');
  if(best){
    const data = JSON.parse(best);
    line.textContent = `Your best score so far: ${data.score}/${data.total || 100} (completed in ${formatDuration(data.timeMs)})`;
  }
  const missed = loadMissed();
  $id('missedCount').textContent = missed.length;
  $id('reviewBtn').disabled = missed.length === 0;
  const flagged = loadFlagged();
  $id('flaggedCount').textContent = flagged.length;
  $id('flaggedReviewBtn').disabled = flagged.length === 0;
  const due = loadDueForReview();
  $id('spacedCount').textContent = due.length;
  $id('spacedReviewBtn').disabled = due.length === 0;
  renderDueSummary(due.length);
  // An empty queue is hidden, not greyed out: three dead "0" buttons were the
  // first thing a new visitor saw. (On review.html the due queue is the page,
  // and an empty one gets its own explanation instead — see renderDueSummary.)
  var anyQueue = false;
  // Review's flagged card (review.html#nrFlagCard) shows only while something is flagged.
  const flagCard = document.getElementById('nrFlagCard');
  if(flagCard) flagCard.hidden = flagged.length === 0;
  ['reviewBtn','flaggedReviewBtn'].concat(RUNNER_PAGE === 'review' ? [] : ['spacedReviewBtn']).forEach(function(id){
    var btn = $id(id);
    btn.hidden = btn.disabled;
    if(!btn.disabled) anyQueue = true;
  });
  $id('reviewRow').hidden = !anyQueue;
  renderProgressChart();
  // Readiness lives only on Progress (owner 2026-11-13, docs/progress-profile.md); the end of an exam still shows
  // the short update (renderReadiness compact).
  renderWeakDomainsPanel();
  renderStreakWidget();
  renderResumeCard();
  renderPremium();
}

// ---- Premium on the start screens ----
// A slot for a gate card or a note, made once next to what it stands in for.
function premiumSlot(id, anchor){
  let el = document.getElementById(id);
  if(!el && anchor && anchor.parentNode){
    el = document.createElement('div');
    el.id = id;
    el.className = 'premium-slot';
    anchor.insertAdjacentElement('afterend', el);
  }
  return el;
}
function renderPremium(){
  document.querySelectorAll('[data-premium-badge]').forEach(el => { el.innerHTML = G.badge(); });
  const locked = G.locked();

  // The daily allowance, said up front on Practice and Review rather than
  // discovered. The two pages share it: one 15 a day, however it is spent.
  const head = document.querySelector('#introScreen .page-head');
  // Practice is the one-panel page now (docs/course-redesign-r4.md decision 5): no .page-head, the slot sits in the builder.
  const notice = document.getElementById('premiumNotice') || (head ? premiumSlot('premiumNotice', head) : null);
  if(notice){
    let html = '';
    if(locked && (RUNNER_PAGE === 'practice' || RUNNER_PAGE === 'review')){
      const left = G.quotaLeft();
      // The same free-tier line, in the same place, as the other courses'
      // study pages (docs/course-shell.md: .cx-free under the start button).
      // One string in every course (LevlPremium.allowanceLine, consistency audit 2026-11, B11). At the limit
      // the line says when the questions come back and the gentle daily-limit card stands under it (B5, B15).
      const P = window.LevlPremium;
      html = (P && P.allowanceLine ? P.allowanceLine('nremt', 'The study notes stay open.') : '') +
        (left > 0 ? '' : G.gate('daily-limit', RUNNER_PAGE));
      // On the Practice panel its own free line says this; the card shows once Start was tapped with none left.
      if(document.getElementById('pp')) html = left > 0 || !limitTapped ? '' : G.gate('daily-limit', RUNNER_PAGE);
    }
    notice.innerHTML = html;
  }

  // One free timed exam and one free adaptive exam (owner, 2026-10-27); the
  // start button gives way to the gate once the chosen one is spent.
  const startBtn = document.getElementById('startBtn');
  if(startBtn){
    const slot = premiumSlot('examGate', startBtn);
    const picked = document.querySelector('input[name="nrExam"]:checked');
    const kind = picked && picked.value === 'cat' ? 'cat' : 'full';
    const canStart = G.canStartExam(kind);
    startBtn.hidden = !canStart;
    const name = kind === 'cat' ? 'adaptive exam' : 'timed exam';
    slot.innerHTML = !canStart ? G.gate(kind === 'cat' ? 'cat' : 'exam', 'exams')
      : locked ? `<p class="cx-notice"><b>Your free ${name}.</b> One timed exam and one adaptive exam are free: starting one uses it, and once started you can always finish it. ${G.badge()}</p>` : '';
  }

  // Missed and spaced review are free and draw on the same allowance; once it
  // is spent the daily-limit card above stands in for the spaced start. The
  // queues and their counts are always kept and shown.
  // At the limit nothing on Review offers a start that cannot start (consistency audit 2026-11, B5): the
  // queue says plainly that it is still there and resumes tomorrow, and the flagged card keeps its count
  // without a dead "Review them".
  const spaced = document.getElementById('spacedReviewBtn');
  const out = RUNNER_PAGE === 'review' && !G.canUse('review');
  if(spaced && RUNNER_PAGE === 'review') spaced.hidden = out;
  const flagBtn = document.getElementById('flaggedReviewBtn');
  if(flagBtn && RUNNER_PAGE === 'review' && out) flagBtn.hidden = true;
  const sessLine = document.querySelector('[data-due-state="ready"] .nr-due-session');
  const waitLine = document.querySelector('[data-due-state="ready"] .nr-due-wait');
  if(sessLine) sessLine.hidden = out;
  if(waitLine) waitLine.hidden = !out;

  capLengthPickers();
}

// A drill can never be longer than the free questions left today, so the
// length pickers stop offering what would be cut short. (They said "20" and
// ran 15.) The full list comes back with a pass, or tomorrow.
function drillLen(n){
  return G.quotaApplies('domain') ? Math.max(0, Math.min(n, G.quotaLeft())) : n;
}
function capLengthPickers(){
  ['domainLength', 'adaptiveLength'].forEach(id => {
    const sel = document.getElementById(id);
    if(!sel) return;
    if(!sel.dataset.full) sel.dataset.full = sel.innerHTML;
    const want = sel.value;
    sel.innerHTML = sel.dataset.full;
    if(!G.quotaApplies('domain')){ if(want) sel.value = want; return; }
    const left = G.quotaLeft();
    [...sel.options].forEach(o => { if(+o.value > left) o.remove(); });
    if(left > 0 && ![...sel.options].some(o => +o.value === left)){
      const o = document.createElement('option');
      o.value = String(left);
      o.textContent = `${left} questions (today's free)`;
      sel.appendChild(o);
    }
    const values = [...sel.options].map(o => +o.value);
    sel.value = values.includes(+want) ? want : String(Math.max(0, ...values));
  });
}
// A start that was refused: the gate for it, on screen and in focus.
let limitTapped = false;
function blockWith(feature){
  if(feature === 'daily-limit') limitTapped = true;
  refreshIntroState();
  let card = document.querySelector(`#introScreen [data-premium-feature="${feature}"]`);
  const notice = document.getElementById('premiumNotice');
  if(!card && notice){
    notice.innerHTML = G.gate(feature, 'start');
    card = notice.querySelector('[data-premium-feature]');
  }
  if(!card) return;
  card.scrollIntoView({block: 'center'});
  const btn = card.querySelector('button');
  if(btn) btn.focus();
}
// Each exam has its own free attempt, so choosing the other one re-checks it.
document.querySelectorAll('input[name="nrExam"]').forEach(r => r.addEventListener('change', renderPremium));
// Signing in, or a pass landing, changes what the start screen offers.
(function(){
  let first = true;
  G.onChange(() => {
    if(first){ first = false; return; }
    if(introScreen.style.display !== 'none') refreshIntroState();
  });
})();

// The due-queue figures wherever a page shows them: the Review page's stat row,
// its ready/empty states, and the link card on Practice. Everything due is
// counted, though one session takes the 40 most pressing.
function renderDueSummary(sessionCount){
  const mastery = loadMastery();
  const ids = Object.keys(mastery).filter(k => QID.indexOf(k) !== -1);
  const tracked = ids.length;
  const mastered = ids.filter(k => effectiveMasteryLevel(mastery[k]) >= 5).length;
  const dueAll = tracked - mastered;
  document.querySelectorAll('[data-due="all"]').forEach(el => { el.textContent = dueAll.toLocaleString(); });
  document.querySelectorAll('[data-due="session"]').forEach(el => { el.textContent = sessionCount; });
  document.querySelectorAll('[data-due="tracked"]').forEach(el => { el.textContent = tracked.toLocaleString(); });
  document.querySelectorAll('[data-due="mastered"]').forEach(el => { el.textContent = mastered.toLocaleString(); });
  // Mastery levels, moved here from Progress (docs/progress-profile.md): each tracked question by level, 0 to 5.
  const lv = document.querySelector('[data-due-levels]');
  if(lv){
    const levels = [0, 0, 0, 0, 0, 0];
    ids.forEach(k => { levels[Math.min(5, Math.max(0, effectiveMasteryLevel(mastery[k])))]++; });
    const mx = Math.max(1, ...levels);
    lv.hidden = !tracked;
    lv.innerHTML = '<p class="nr-lv-h"><b>Your ' + tracked.toLocaleString() + ' questions by level</b> <span>A level drops by one for every four days a question goes unseen; 5 is held.</span></p>' +
      '<div class="nr-lv">' + levels.map((c, l) => '<div class="nr-lv-c"><span class="nr-lv-b" style="height:' + Math.max(3, Math.round(c / mx * 54)) + 'px"></span><b>' + c + '</b><small>L' + l + '</small></div>').join('') + '</div>';
  }
  document.querySelectorAll('[data-due-state]').forEach(el => {
    const want = el.getAttribute('data-due-state');
    el.hidden = want === 'ready' ? dueAll === 0 : want === 'empty-new' ? !(dueAll === 0 && tracked === 0) : want === 'empty-done' ? !(dueAll === 0 && tracked > 0) : false;
  });
}

// "Practice set", or "Practice set: Operations" when one area was chosen.
function setName(choice){ return !choice || choice === 'all' ? 'Practice set' : 'Practice set: ' + choiceLabel(choice); }
function examStateSummary(state){
  const totalLen = state.mode === 'adaptive' ? state.adaptiveState.length : state.mode === 'cat' ? 'up to ' + (CAT ? CAT.MAX : 120) : state.activeIndices.length;
  const answeredN = state.answers.filter((a, i) => isAnswered(QUESTIONS[state.activeIndices[i]], a)).length;
  const labels = {full:'Timed exam', cat:'Adaptive exam', review:'Missed-question review', flagged:'Flagged-question review', spaced:'Spaced review', adaptive:'Weak-spot practice', single:'Single question'};
  const label = state.label || (state.mode === 'domain' ? setName(state.selectedDomain) : labels[state.mode]) || 'Practice session';
  let extra = '';
  if(state.withTimer){
    const remaining = Math.max(0, TIME_LIMIT_MS - (Date.now() - state.startTime));
    extra = ` · ${formatDuration(remaining)} left, paused`;
  }
  return `${label} in progress: question ${state.current+1} of ${totalLen}, ${answeredN} answered${extra}`;
}
function renderResumeCard(){
  const card = $id('resumeExamCard');
  const state = loadExamState();
  if(!state){ card.style.display = 'none'; return; }
  card.style.display = 'flex';
  $id('resumeExamText').textContent = examStateSummary(state);
  $id('resumeExamBtn').textContent = state.mode === 'full' || state.mode === 'cat' ? 'Resume exam' : /review|flagged|spaced/.test(state.mode) ? 'Resume review' : 'Resume practice';
}
// An attempt resumes on the page it was started from, so a timed exam comes
// back under Exams and a spaced session under Review, whichever page noticed it.
function resumeAttempt(state){
  const home = runnerFileFor(state.mode);
  if(home !== RUNNER_PAGE + '.html'){
    location.href = home + '?resume=1';
    return;
  }
  // An unfinished path stop goes back through its own address, so it still counts toward the stop.
  if(state.path){
    let run = null;
    try{ run = (JSON.parse(localStorage.getItem('levlprep_pathrun_v1')) || {})['nremt|' + new URLSearchParams(state.path).get('ps')]; }catch(e){}
    if(run && !run.end){ location.href = 'practice.html' + state.path; return; }
  }
  beginQuiz(state.withTimer, state);
}
$id('resumeExamBtn').addEventListener('click', () => {
  const state = loadExamState();
  if(!state) return;
  resumeAttempt(state);
});
$id('discardExamBtn').addEventListener('click', () => {
  if(confirm('Discard this in-progress attempt? This cannot be undone.')){
    clearExamState();
    renderResumeCard();
  }
});

migrateDomainStatsIfNeeded();
seedExamDomainStatsIfNeeded();
refreshIntroState();
// The Practice panel (assets/course/practice-panel.js) shows the live due count and the bank's size.
window.NremtQueue = { due: function(){ return loadDueForReview().length; }, total: QUESTIONS.length };
document.dispatchEvent(new Event('nremt-queue'));
maybeShowStudyReminder();
setInterval(maybeShowStudyReminder, 15*60*1000);

// ?resume=1 is how another page hands over an attempt that belongs here (see
// resumeAttempt). It only ever resumes; with nothing saved it is ignored.
(function(){
  if(new URLSearchParams(location.search).get('resume') === null) return;
  history.replaceState(null, '', location.pathname);
  const state = loadExamState();
  if(state && runnerFileFor(state.mode) === RUNNER_PAGE + '.html') beginQuiz(state.withTimer, state);
})();

// Refreshing in the middle of a practice set stays on the same question (owner 2026-12-23, docs/open-work.md).
// A timed exam keeps its card: resuming starts its clock again. A path stop goes back through its own address.
(function(){
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if(!nav || nav.type !== 'reload' || location.search) return;
  const state = loadExamState();
  if(!state || state.withTimer || state.mode === 'full' || state.mode === 'cat') return;
  if(state.path){ resumeAttempt(state); return; }
  if(runnerFileFor(state.mode) === RUNNER_PAGE + '.html') beginQuiz(false, state);
})();
// Leaving saves the moment of leaving, so a paused exam clock is right to the second.
function saveOnLeave(){ if(quizScreen.style.display !== 'none' && quizScreen.style.display && activeIndices.length) saveExamState(); }
window.addEventListener('pagehide', saveOnLeave);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') saveOnLeave(); });
setInterval(saveOnLeave, 5000);
// Tapping away in the middle of an exam asks first (owner 2026-12-23), as in the other courses.
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if(!a || quizScreen.contains(a) || a.target === '_blank' || /^#/.test(a.getAttribute('href')) || e.ctrlKey || e.metaKey) return;
  if((mode !== 'full' && mode !== 'cat') || !quizScreen.style.display || quizScreen.style.display === 'none') return;
  saveOnLeave();
  if(!confirm('Leave this exam? It is saved and the clock stops. Resume it from Exams, Practice or the course home.')){ e.preventDefault(); e.stopPropagation(); }
}, true);

// Lets the dashboard's per-domain "Practice" links (practice.html?domain=X) jump
// straight into a 20-question drill on that domain, without the user having to
// manually reselect it from the dropdown. Skipped if there's an in-progress
// exam to resume — that takes priority over a fresh auto-launch.
(function(){
  const params = new URLSearchParams(location.search);
  let domain = params.get('domain');
  // ?system=Trauma drills a topic area. Links made before the 2025 domains
  // (bookmarks, the tutor) said ?domain=Trauma; those are topic areas now.
  if(params.get('system')) domain = 'system:' + params.get('system');
  else if(domain && SYSTEMS.includes(domain)) domain = 'system:' + domain;
  if(!domain || loadExamState()) return;
  const sel = $id('domainSelect');
  if(![...sel.options].some(o => o.value === domain)) return;
  sel.value = domain;
  history.replaceState(null, '', location.pathname);
  startDomainQuiz(domain, 20);
})();

// advertising (review.html?start=spaced, or practice.html?start=review for the missed
// advertising (practice.html?start=spaced, or ?start=review for the missed
// questions). The count on the home page is worth nothing if acting on it
// means landing here and hunting for the button it was talking about. Same
// precedence rule as ?domain= above: an exam in progress wins.
(function(){
  const start = new URLSearchParams(location.search).get('start');
  if(!start || loadExamState()) return;
  const queues = {
    spaced: loadDueForReview,
    review: loadMissed,
    flagged: loadFlagged,
  };
  const load = queues[start];
  if(!load) return;
  const items = load();
  history.replaceState(null, '', location.pathname);
  // An empty queue is not an error — the student may simply have cleared it on
  // another device since the home page rendered. Leave them on the start
  // screen, which is where they would have ended up anyway.
  if(!items.length) return;
  mode = start;
  activeIndices = items;
  beginQuiz(false);
})();

// Lets a search result (practice.html?q=ID) open the single question it found,
// untimed and on its own. Without this the dominant result type in the whole
// search index could only drop the reader on the exam start screen with no way
// back to the question they had just found. Same precedence rule as ?domain=
// above: an exam in progress wins over a fresh auto-launch.
//
// N is a question id, so a link shared in a study group or sitting in someone's
// bookmarks still opens the same question after the bank is edited — and every
// such link made before ids existed still resolves, because the ids were
// numbered in the order those links were counting positions in.
(function(){
  const raw = new URLSearchParams(location.search).get('q');
  if(raw === null || loadExamState()) return;
  const i = QID.indexOf(Number(raw));
  if(i === -1) return;
  mode = 'single';
  activeIndices = [i];
  history.replaceState(null, '', location.pathname);
  beginQuiz(false);
})();

function formatDuration(ms){
  const totalSec = Math.floor(ms/1000);
  const h = Math.floor(totalSec/3600);
  const m = Math.floor((totalSec%3600)/60);
  const s = totalSec%60;
  return h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}

$id('startBtn').addEventListener('click', () => {
  const pickedExam = document.querySelector('input[name="nrExam"]:checked');
  if(pickedExam && pickedExam.value === 'cat' && CAT){ startCat(); return; }
  mode = 'full';
  // The real cognitive exam is adaptive and one-directional: you answer, it
  // chooses the next item, and there is no route back. A practice exam with
  // Flag and Previous quietly trains the opposite habit — deferring the hard
  // ones — which is the habit the exam punishes hardest. On by default for
  // that reason; off is for the student who wants to review their reasoning
  // afterwards, which is a different and also useful exercise.
  realisticMode = $id('realisticMode').checked;
  const diffFilter = $id('difficultySelect').value;
  activeIndices = buildRandomExamIndices(diffFilter);
  TARGET_PACE_MS = TIME_LIMIT_MS / activeIndices.length;
  beginQuiz(true);
});

$id('reviewBtn').addEventListener('click', () => {
  const missed = loadMissed();
  if(missed.length === 0) return;
  mode = 'review';
  activeIndices = missed.slice();
  beginQuiz(false);
});

$id('flaggedReviewBtn').addEventListener('click', () => {
  const flagged = loadFlagged();
  if(flagged.length === 0) return;
  mode = 'flagged';
  activeIndices = flagged.slice();
  beginQuiz(false);
});

// The Practice panel's Review settings (docs/course-redesign-r4.md decision 5): review.html?go=1&domain=&n=.
// domain is an exam domain or "system:<topic area>" (the drill picker's values); n caps the queue. Only the
// start the panel asks for uses them; the page opened directly serves the queue as before.
let reviewPick = null;
function reviewArea(v){
  if(!v || v === 'all') return null;
  if(Object.prototype.hasOwnProperty.call(DOMAIN_TARGETS, v)) return { v, name: v };
  if(v.indexOf('system:') === 0 && SYSTEMS.indexOf(v.slice(7)) > -1) return { v, name: v.slice(7) };
  return null;
}
$id('spacedReviewBtn').addEventListener('click', () => {
  const pk = reviewPick;
  reviewPick = null;
  let due = loadDueForReview(pk && pk.area ? Infinity : undefined);
  if(pk && pk.area){
    const pool = new Set(poolFor(pk.area.v));
    due = due.filter(i => pool.has(i));
    if(due.length === 0){
      const box = $id('spacedReviewBtn').closest('.cx-actions');
      if(box && !document.getElementById('nrReviewPickNote')){
        const note = document.createElement('p');
        note.id = 'nrReviewPickNote';
        note.className = 'cx-notice';
        note.setAttribute('role', 'status');
        note.textContent = 'Nothing from ' + pk.area.name + ' is due right now. Start review for everything that is.';
        box.parentNode.insertBefore(note, box);
      }
      return;
    }
    due = due.slice(0, pk.n || 40);
  } else if(pk && pk.n) due = due.slice(0, pk.n);
  if(due.length === 0) return;
  mode = 'spaced';
  activeIndices = due;
  beginQuiz(false);
});

$id('flashcardBtn').addEventListener('click', () => {
  const domain = $id('domainSelect').value;
  const diffFilter = $id('difficultySelect').value;
  let pool = poolFor(domain);
  if(diffFilter && diffFilter !== 'all'){
    const filtered = pool.filter(i => QUESTIONS[i].diff === diffFilter);
    if(filtered.length > 0) pool = filtered;
  }
  if(G.quotaApplies('flashcard') && G.quotaLeft() <= 0){ blockWith('daily-limit'); return; }
  fcIndices = shuffle(pool);
  fcCurrent = 0;
  fcFlipped = false;
  fcServed = new Set();
  loadExplanations();
  introScreen.style.display = 'none';
  $id('flashcardScreen').style.display = 'block';
  window.scrollTo(0, 0);
  renderFlashcard();
});

let fcIndices = [];
let fcCurrent = 0;
let fcFlipped = false;
let fcServed = new Set(); // cards counted against the daily allowance

async function renderFlashcard(){
  // The back of the card is the explanation, so this is one of the two places
  // that has to have it. Awaited before anything is written, rather than
  // rendering the front and patching the back in later.
  await loadExplanations();
  // A card shows its answer, so it counts against the free allowance like a
  // question does — once per card per sitting.
  const fcIdx = fcIndices[fcCurrent];
  if(G.quotaApplies('flashcard') && !fcServed.has(fcIdx)){
    if(G.take(QUESTIONS[fcIdx].id)) fcServed.add(fcIdx);
    else {
      $id('fcFront').innerHTML = G.gate('daily-limit', 'flashcards');
      $id('fcBack').innerHTML = '';
      $id('fcFront').style.display = 'block';
      $id('fcBack').style.display = 'none';
      $id('fcNextBtn').disabled = true;
      return;
    }
  }
  $id('fcNextBtn').disabled = false;
  const q = QUESTIONS[fcIdx];
  $id('fcProgressText').textContent = `Card ${fcCurrent+1} of ${fcIndices.length}`;
  $id('fcDomain').innerHTML = `${q.domain}<span class="diff-badge ${q.diff}">${q.diff}</span>`;
  $id('fcProgressFill').style.width = ((fcCurrent+1)/fcIndices.length*100) + '%';

  const letters = LETTERS;
  const frontHint = q.type === 'multi'
    ? `<div style="font-size:12px;color:var(--accent);margin-bottom:8px;">Select ${q.correct.length}</div>`
    : q.type === 'order'
      ? `<div style="font-size:12px;color:var(--accent);margin-bottom:8px;">Put these in order</div>`
      : TEI.isTei(q)
        ? `<div style="font-size:12px;color:var(--accent);margin-bottom:8px;">${q.type === 'dnd' ? 'Sort each into' : 'For each row choose'}: ${TEI.groups(q).join(' / ')}</div>`
        : '';
  $id('fcFront').innerHTML = `
    <div style="margin-bottom:14px;">${q.q}</div>
    ${frontHint}
    <div style="font-size:13.5px;color:var(--muted);">
      ${q.options.map((o,i) => TEI.isTei(q) ? `&bull; ${o}` : `${letters[i]}) ${o}`).join('<br>')}
    </div>
  `;
  $id('fcBack').innerHTML = `
    <div class="answer">${formatCorrectAnswerText(q, letters)}</div>
    <div class="explain">${q.explain || ''}</div>
    <div class="r-report">${window.LevlReport ? window.LevlReport.button('nremt', QID.idOf(fcIndices[fcCurrent])) : ''}</div>
  `;
  if(window.LevlReport) window.LevlReport.paint();

  fcFlipped = false;
  $id('fcFront').style.display = 'block';
  $id('fcBack').style.display = 'none';
  $id('fcPrevBtn').disabled = fcCurrent === 0;
  $id('fcNextBtn').textContent = fcCurrent === fcIndices.length-1 ? 'Shuffle & Restart' : 'Next';
}

$id('fcCard').addEventListener('click', () => {
  fcFlipped = !fcFlipped;
  const front = $id('fcFront');
  const back  = $id('fcBack');
  front.style.display = fcFlipped ? 'none' : 'block';
  back.style.display  = fcFlipped ? 'block' : 'none';
  // Flipping swaps which face is display:none, and a screen reader is told
  // nothing by that — the whole point of the interaction is the side that just
  // became visible, so read it out.
  if(window.LevlAnnounce){
    window.LevlAnnounce.say((fcFlipped ? back : front).textContent);
  }
});

$id('fcPrevBtn').addEventListener('click', () => {
  if(fcCurrent > 0){ fcCurrent--; renderFlashcard(); }
});
$id('fcNextBtn').addEventListener('click', () => {
  recordStudyActivity(1);
  if(fcCurrent < fcIndices.length-1){
    fcCurrent++;
    renderFlashcard();
  } else {
    fcIndices = shuffle(fcIndices);
    fcCurrent = 0;
    renderFlashcard();
  }
});
$id('flashcardExitBtn').addEventListener('click', () => {
  if(confirm('Exit flashcard review?')){
    $id('flashcardScreen').style.display = 'none';
    introScreen.style.display = 'block';
    window.scrollTo(0, 0);
    refreshIntroState();
  }
});

function startDomainQuiz(domain, length){
  // A picker value no question carries (a page cached before the 2025
  // domains, beside today's bank) drills every domain instead of opening an
  // empty quiz (client_errors: q is undefined in renderQuestion).
  if(domain && domain !== 'all' && !poolFor(domain).length) domain = 'all';
  if(G.quotaApplies('domain')) length = Math.min(length, G.quotaLeft());
  const diffFilter = $id('difficultySelect').value;
  mode = 'domain';
  selectedDomain = domain === 'all' ? null : domain;
  const seen = loadSeen();
  if(!domain || domain === 'all'){
    const counts = stratifiedCounts(length);
    let picked = [];
    Object.keys(counts).forEach(d => {
      const pool = filterPoolByDifficulty(shuffle(poolFor(d)), diffFilter, counts[d]);
      picked = picked.concat(preferUnseen(pool, seen).slice(0, counts[d]));
    });
    activeIndices = shuffle(picked);
  } else {
    const pool = filterPoolByDifficulty(shuffle(poolFor(domain)), diffFilter, length);
    activeIndices = preferUnseen(pool, seen).slice(0, length);
  }
  markSeen(activeIndices);
  beginQuiz(false);
}

$id('domainStartBtn').addEventListener('click', () => {
  const domain = $id('domainSelect').value;
  const length = parseInt($id('domainLength').value, 10);
  startDomainQuiz(domain, length);
});

// ---- Weak-domain suggestions: surfaces the domain(s) dragging down accuracy
// (cross-mode, same aggregate the readiness card and dashboard use) with a
// one-click "Practice" action, so acting on a weak area doesn't require
// manually picking it from the domain-drill dropdown.
function getWeakestDomains(limit){
  const agg = loadDomainStatsAll();
  const rows = Object.entries(agg)
    .filter(([,s]) => s.total >= 5)
    .map(([d,s]) => ({domain: d, total: s.total, correct: s.correct, pct: Math.round(s.correct/s.total*100)}))
    .sort((a,b) => a.pct - b.pct);
  return rows.slice(0, limit || 3);
}
function renderWeakDomainsPanel(){
  const panel = $id('weakDomainsPanel');
  const weak = getWeakestDomains(3).filter(r => r.pct < 80);
  if(weak.length === 0){ panel.innerHTML = ''; return; }
  panel.innerHTML = `
    <div class="weak-domains-panel">
      <div class="weak-domains-title">Your weaker topic areas, worth a focused drill</div>
      ${weak.map(r => `
        <div class="weak-domain-row">
          <span class="name">${r.domain}</span>
          <span class="pct">${r.pct}% (${r.correct}/${r.total})</span>
          <button type="button" data-domain="system:${r.domain}">Practice ${drillLen(20)}</button>
        </div>
      `).join('')}
    </div>
  `;
}
$id('weakDomainsPanel').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-domain]');
  if(!btn) return;
  startDomainQuiz(btn.dataset.domain, 20);
});

// ---- Weak-spot practice ----
// Unlike the domain drill (a fixed set picked once, by hand) this builds the session
// one question at a time: after every answer it re-weights the remaining pool toward
// whatever domain you're currently weakest in (blending long-term history with how
// this session itself is going) and nudges a target difficulty up or down based on
// whether you got the last question right, so the session actually retargets live
// instead of just being a static list generated at the start.
const DIFF_TO_NUM = {easy:0, medium:1, hard:2, expert:3};
let adaptiveState = null;

function adaptiveDomainWeight(domain){
  const historical = adaptiveState.historicalAcc[domain];
  const s = adaptiveState.sessionDomainStats[domain];
  const sessionAcc = s && s.total > 0 ? s.correct / s.total * 100 : null;
  // Blend in session-so-far accuracy once there's enough of it to mean something,
  // so a bad run on one domain right now pulls next picks toward it immediately —
  // not just whatever your accuracy looked like coming into this session.
  let acc;
  if(sessionAcc !== null && s.total >= 3){
    const sessionWeight = Math.min(0.7, s.total / 10);
    acc = historical !== null && historical !== undefined
      ? historical * (1 - sessionWeight) + sessionAcc * sessionWeight
      : sessionAcc;
  } else {
    acc = historical;
  }
  if(acc == null) return 60; // no data yet on this domain — sample it at a moderate rate
  return Math.max(10, 100 - acc);
}

function pickNextAdaptiveQuestion(){
  const mastery = loadMastery();
  const globalSeen = loadSeen();
  const targetRounded = Math.round(adaptiveState.targetDifficulty);
  const candidates = [];
  QUESTIONS.forEach((q, i) => {
    if(adaptiveState.sessionSeen.has(i)) return;
    const lvl = effectiveMasteryLevel(mastery[i]);
    const itemFactor = 6 - lvl; // less-mastered items are weighted higher
    // Weighted by topic area (the body-system label), which is what the
    // cross-mode accuracy record is kept by.
    const dWeight = adaptiveDomainWeight(q.system);
    const diffFactor = DIFF_TO_NUM[q.diff] === targetRounded ? 2 : 1;
    const unseenBonus = globalSeen.has(i) ? 1 : 2; // favor questions never served before
    candidates.push({i, weight: dWeight * itemFactor * diffFactor * unseenBonus});
  });
  if(candidates.length === 0) return null;
  const totalWeight = candidates.reduce((a,c) => a + c.weight, 0);
  let r = Math.random() * totalWeight;
  for(const c of candidates){
    r -= c.weight;
    if(r <= 0){ adaptiveState.sessionSeen.add(c.i); markSeen([c.i]); return c.i; }
  }
  const last = candidates[candidates.length - 1];
  adaptiveState.sessionSeen.add(last.i);
  markSeen([last.i]);
  return last.i;
}

function updateAdaptiveDifficulty(q, correct){
  const d = DIFF_TO_NUM[q.diff];
  const delta = correct ? (0.15 + d * 0.1) : -(0.2 + (3 - d) * 0.1);
  adaptiveState.targetDifficulty = Math.max(0, Math.min(3, adaptiveState.targetDifficulty + delta));
}

/* A score per question topic for the course path (owner 2026-12-13; assets/course/path.js reads nremt_pq_v1, the
   same shape as the AP® courses' progress: { qid: { t, right, seen, d, n } }). */
function slugTopic(t){ return String(t || '').toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
/* Chapters 1 and 5 to 7 have no question topic of their own, so these bank questions are picked for them by hand
   (2026-12-15; before, their practice drew from every topic). The keys are NR_TOPIC's in assets/course/path.js;
   a question keeps its own topic and counts for both. */
const CHAPTER_PICKS = {
  'ems-systems': [193, 194, 195, 255, 258, 318, 892, 1611, 1628, 1678, 1684, 1719],
  'medical-terminology': [159, 171, 218, 702, 1111, 1154, 1186, 1505, 1517, 1620, 2028, 2029, 2030, 2031],
  'anatomy-physiology': [450, 1020, 1147, 1377, 1402, 1446, 1564, 1727, 1914, 1945],
  'pathophysiology': [54, 281, 336, 371, 675, 1215, 1304, 1311, 1739, 1869, 1932, 1944],
};
const CHAPTER_OF = {};
Object.keys(CHAPTER_PICKS).forEach(k => CHAPTER_PICKS[k].forEach(id => { CHAPTER_OF[id] = k; }));
function notePathScore(q, right){
  try{
    const k = 'nremt_pq_v1', all = JSON.parse(localStorage.getItem(k) || '{}') || {}, r = all[q.id] || { n: 0 };
    r.t = slugTopic(q.topic); if(CHAPTER_OF[q.id]) r.ch = CHAPTER_OF[q.id]; r.d = ({ easy: 1, medium: 2, hard: 3 })[q.diff] || 2; r.right = right ? 1 : 0; r.n = (r.n || 0) + 1; r.seen = Date.now();
    all[q.id] = r; localStorage.setItem(k, JSON.stringify(all));
  }catch(e){}
}

function recordAdaptiveAnswer(qIdx, correct, live){
  const q = QUESTIONS[qIdx];
  // Today's score (the daily-limit card), mastery and the day's count; already done by recordLive when the
  // answer was checked (live), so only once.
  if(!live){
    if(window.LevlPremium && window.LevlPremium.noteAnswer) window.LevlPremium.noteAnswer('nremt', correct, q.id, q.system);
    notePathScore(q, correct);
    updateMastery(qIdx, correct, answers[current]);
  }
  if(!adaptiveState.sessionDomainStats[q.system]) adaptiveState.sessionDomainStats[q.system] = {correct:0, total:0};
  adaptiveState.sessionDomainStats[q.system].total++;
  if(correct) adaptiveState.sessionDomainStats[q.system].correct++;
  updateAdaptiveDifficulty(q, correct);
  if(!live) recordStudyActivity(1);
}

$id('adaptiveStartBtn').addEventListener('click', () => {
  const length = parseInt($id('adaptiveLength').value, 10);
  mode = 'adaptive';
  selectedDomain = null;
  adaptiveState = {
    length,
    targetDifficulty: 1,
    sessionSeen: new Set(),
    sessionDomainStats: {},
    historicalAcc: domainAccuracyPct(),
  };
  const first = pickNextAdaptiveQuestion();
  activeIndices = first !== null ? [first] : [];
  beginQuiz(false);
});

// ---- Adaptive exam (exams.html): LevlPrep's simulation of the Registry's
// computer-adaptive EMT exam. The model is in assets/cat.js; everything it
// needs is rebuilt from activeIndices and answers, so a saved attempt resumes
// with no extra state.
function catResponses(){
  const out = [];
  activeIndices.forEach((qIdx, i) => {
    const q = QUESTIONS[qIdx];
    if(!isAnswered(q, answers[i])) return;
    out.push({ b: CAT.bOf(q.diff), right: isAnswerCorrect(q, answers[i]), domain: q.domain, qIdx });
  });
  return out;
}
function pickCatQuestion(theta){
  const asked = new Set(activeIndices);
  const counts = {};
  activeIndices.forEach(i => { const d = QUESTIONS[i].domain; counts[d] = (counts[d] || 0) + 1; });
  const pool = [];
  QUESTIONS.forEach((q, i) => { if(!asked.has(i)) pool.push({ i, domain: q.domain, diff: q.diff }); });
  const seen = loadSeen();
  const next = CAT.pick(pool, counts, DOMAIN_TARGETS, theta, i => seen.has(i));
  if(next !== null) markSeen([next]);
  return next;
}
function startCat(){
  mode = 'cat';
  selectedDomain = null;
  realisticMode = true;
  // The first question sits slightly below the passing line, as the Registry
  // describes its own exam starting.
  activeIndices = [];
  const first = pickCatQuestion(CAT.PASS - 0.5);
  activeIndices = first === null ? [] : [first];
  TARGET_PACE_MS = TIME_LIMIT_MS / CAT.MAX;
  beginQuiz(true);
}

function beginQuiz(withTimer, resumeState){
  // Premium, checked once here so every way in (buttons, links, ?start=)
  // meets the same rules. A resumed attempt is the same attempt and always
  // carries on.
  if(!resumeState){
    if(mode === 'full' || mode === 'cat'){
      const kind = mode === 'cat' ? 'cat' : 'full';
      if(!G.canStartExam(kind)){ blockWith(kind === 'cat' ? 'cat' : 'exam'); return; }
      G.examStarted(kind);
    }
    if(G.quotaApplies(mode)){
      const left = G.quotaLeft();
      if(left <= 0){ blockWith('daily-limit'); return; }
      if(mode === 'adaptive') adaptiveState.length = Math.min(adaptiveState.length, left);
      else activeIndices = activeIndices.slice(0, left);
    }
  }
  sessionLabel = (resumeState ? resumeState.label : nextLabel) || '';
  sessionPath = (resumeState ? resumeState.path : nextPath) || '';
  nextLabel = ''; nextPath = '';
  loadExplanations();
  loadOptionWhys();
  if(resumeState){
    mode = resumeState.mode;
    selectedDomain = resumeState.selectedDomain;
    activeIndices = resumeState.activeIndices;
    current = resumeState.current;
    answers = resumeState.answers;
    checked = Array.isArray(resumeState.checked) ? resumeState.checked : [];
    recorded = Array.isArray(resumeState.recorded) ? resumeState.recorded : [];
    startTime = resumeState.startTime;
    // The timer the Practice panel put over this set comes back with it, once the panel is there.
    if(resumeState.setClock){
      const back = () => { if(window.LevlSetClock) window.LevlSetClock.start(resumeState.setClock); };
      if(window.LevlSetClock) back(); else window.addEventListener('load', back, { once: true });
    }
    if(resumeState.adaptiveState){
      adaptiveState = {
        length: resumeState.adaptiveState.length,
        targetDifficulty: resumeState.adaptiveState.targetDifficulty,
        sessionSeen: new Set(resumeState.adaptiveState.sessionSeen),
        sessionDomainStats: resumeState.adaptiveState.sessionDomainStats,
        historicalAcc: resumeState.adaptiveState.historicalAcc,
      };
    }
    if(mode === 'full') TARGET_PACE_MS = TIME_LIMIT_MS / activeIndices.length;
    if(mode === 'cat') TARGET_PACE_MS = TIME_LIMIT_MS / CAT.MAX;
  } else {
    current = 0;
    const totalLen0 = sessionLength();
    answers = new Array(totalLen0).fill(null);
    checked = new Array(totalLen0).fill(false);
    recorded = [];
    startTime = Date.now();
  }
  const totalLen = sessionLength();
  // One event per attempt started. A resume is deliberately not counted: it is
  // the same attempt, and counting it would inflate starts against finishes
  // and make the completion rate read worse than it is.
  // Where an exam is left halfway, if it is (analytics.js examStart/exam-quit).
  // A resume continues the same attempt, so it is watched like a start.
  if(window.LevlAnalytics && window.LevlAnalytics.examStart){
    window.LevlAnalytics.examStart('nremt', mode, totalLen, function(){
      return answers.filter(function(a){ return a !== null && a !== undefined; }).length;
    });
  }
  if(!resumeState && window.LevlAnalytics){
    window.LevlAnalytics.event('exam-start', { mode: mode, questions: totalLen });
    // Once per browser, ever: how long this student had to hunt before they
    // were answering anything. A first session that starts in ten seconds and
    // one that starts in four minutes are different products.
    window.LevlAnalytics.once('first-questions', { secs: window.LevlAnalytics.secondsIn(), mode: mode });
  }
  introScreen.style.display = 'none';
  quizScreen.style.display = withTimer || mode === 'cat' ? 'grid' : 'block';
  window.scrollTo(0, 0);
  // The slim exam bar on exams.html says which exam is running.
  const fbt = document.querySelector('.r3-fb-t');
  if(fbt){
    if(!fbt.dataset.full) fbt.dataset.full = fbt.innerHTML;
    fbt.innerHTML = mode === 'cat' ? `<b>Adaptive exam</b><small>NREMT-EMT &middot; ${CAT.MIN} to ${CAT.MAX} questions, stops when it is sure</small>` : fbt.dataset.full;
    const fbs = document.querySelector('.r3-fb-submit');
    if(fbs) fbs.textContent = mode === 'cat' ? 'End exam' : 'Submit exam';
  }
  $id('timerBar').style.display = withTimer ? 'block' : 'none';
  const banner = $id('practiceBanner');
  if(!withTimer){
    banner.style.display = 'block';
    if(mode === 'review'){
      banner.textContent = 'Missed-question review, untimed';
    } else if(mode === 'flagged'){
      banner.textContent = 'Flagged-question review, untimed';
    } else if(mode === 'adaptive'){
      banner.textContent = 'Weak-spot practice, untimed. It retargets after every question.';
    } else if(mode === 'spaced'){
      banner.textContent = 'Spaced review, untimed. Oldest and weakest come first.';
    } else if(mode === 'single'){
      banner.textContent = 'One question from search. Answer it, or head back to the start.';
    } else {
      // Named from the choice that built the drill, not from whichever
      // question happened to come first (which said "EMS Operations" for an
      // all-domains drill).
      banner.textContent = `${sessionLabel || setName(selectedDomain)}, untimed. Each answer is checked as you go.`;
    }
  } else {
    banner.style.display = 'none';
  }
  // Practice says "End session" once, where the exam says "Submit exam";
  // the second, top-of-screen submit is only for the long timed exam.
  // One exit per session (consistency audit 2026-11, B9): untimed practice ends with "End session", as in
  // every course; the attempt is still saved on every answer, so leaving the page keeps the resume card.
  $id('exitBtn').innerHTML = '&larr; Exit exam';
  $id('exitBtn').hidden = !withTimer && mode !== 'cat';
  $id('submitBtn').textContent = mode === 'cat' ? 'End exam' : withTimer ? 'Submit exam' : 'End session';
  $id('submitBtnTop').textContent = mode === 'cat' ? 'End exam' : withTimer ? 'Submit exam' : 'End session';
  $id('submitBtnTop').hidden = !withTimer;
  sessionLayout(!withTimer && mode !== 'cat');
  renderQuestion();
  renderJumpRow();
  focusQuestion();
  if(withTimer){
    timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
  }
}

function updateTimer(){
  const elapsed = Date.now() - startTime;
  const remaining = TIME_LIMIT_MS - elapsed;
  const remEl = $id('timeRemaining');
  const paceEl = $id('paceLine');

  if(remaining <= 0){
    remEl.textContent = '0:00:00';
    remEl.classList.add('warn');
    clearInterval(timerInterval);
    showResults();
    return;
  }

  remEl.textContent = formatDuration(remaining);
  if(remaining < 10*60*1000) remEl.classList.add('warn');

  // Pace is answered questions over elapsed time. It used to divide by the
  // question you had REACHED, which meant clicking Next without answering made
  // your pace look great, and which declared you "ahead of pace" one second in
  // with nothing answered at all. Below the first answer there is no pace to
  // report, so report none.
  const answered = answeredCount();
  const targetSec = Math.round(TARGET_PACE_MS/1000);
  if(answered === 0){
    paceEl.textContent = `Target pace: ${targetSec}s per question`;
    paceEl.className = 'pace-line';
    return;
  }
  const avgPace = elapsed / answered;
  const paceDiff = TARGET_PACE_MS - avgPace;
  const paceSec = Math.round(avgPace/1000);

  if(paceDiff >= 0){
    paceEl.textContent = `Pace: ${paceSec}s/question avg (target ${targetSec}s), ahead of pace`;
    paceEl.className = 'pace-line ahead';
  } else {
    paceEl.textContent = `Pace: ${paceSec}s/question avg (target ${targetSec}s), behind pace`;
    paceEl.className = 'pace-line behind';
  }
}

function renderQuestion(){
  const totalLen = sessionLength();
  // The free allowance counts a question when it is checked (owner 2026-12-15), so opening, skipping, reloading
  // and coming back are free. The results leave out what was never answered, so no answer shows uncounted.
  if(G.quotaApplies(mode) && !checked[current] && !G.open(QUESTIONS[activeIndices[current]].id)){ renderQuotaStop(totalLen); return; }
  $id('nextBtn').hidden = false;
  const q = QUESTIONS[activeIndices[current]];
  $id('progressText').textContent = mode === 'cat' ? `Question ${current+1} (${CAT.MIN} to ${CAT.MAX})` : `Question ${current+1} of ${totalLen}`;
  $id('progressFill').style.width = ((current+1)/totalLen*100) + '%';
  $id('qDomain').innerHTML = `${q.domain}<span class="diff-badge ${q.diff}">${q.diff}</span>`;
  $id('qPrompt').textContent = q.q;

  const isFlagged = loadFlagged().includes(activeIndices[current]);
  const flagBtn = $id('flagBtn');
  flagBtn.innerHTML = flagIcon + (isFlagged ? 'Flagged' : 'Flag');
  flagBtn.classList.toggle('active', isFlagged);
  flagBtn.setAttribute('aria-pressed', isFlagged ? 'true' : 'false');

  const optsEl = $id('qOptions');
  // Which option had the keyboard before this re-render, so it keeps it.
  const focusedOpt = optsEl.contains(document.activeElement) && document.activeElement.hasAttribute('data-opt')
    ? +document.activeElement.getAttribute('data-opt') : null;
  optsEl.innerHTML = '';
  optsEl.removeAttribute('role');
  optsEl.removeAttribute('aria-label');

  if(q.type === 'multi'){
    const hint = document.createElement('div');
    hint.className = 'tei-hint';
    const picked = Array.isArray(answers[current]) ? answers[current].length : 0;
    hint.textContent = `Select ${q.correct.length} answer options (${picked} of ${q.correct.length} picked).`;
    optsEl.appendChild(hint);
    const selected = Array.isArray(answers[current]) ? answers[current] : [];
    optsEl.setAttribute('role', 'group');
    optsEl.setAttribute('aria-label', 'Answer options');
    q.options.forEach((opt, i) => {
      const div = document.createElement('div');
      div.className = 'option cx-opt multi' + (selected.includes(i) ? ' selected' : '');
      // A checkbox to assistive tech and the keyboard, not just a clickable box.
      div.setAttribute('role', 'checkbox');
      div.setAttribute('aria-checked', selected.includes(i) ? 'true' : 'false');
      div.setAttribute('data-opt', i);
      div.tabIndex = 0;
      div.innerHTML = `<span class="letter" aria-hidden="true">${selected.includes(i) ? '&check;' : LETTERS[i]}</span><span>${opt}</span>`;
      const toggle = () => {
        const cur = Array.isArray(answers[current]) ? answers[current].slice() : [];
        const pos = cur.indexOf(i);
        // Exactly N, as on the real exam: with N already picked, a new pick
        // has to wait until one is un-picked.
        if(pos === -1 && cur.length >= q.correct.length){
          if(window.LevlAnnounce) window.LevlAnnounce.say(`You have picked ${q.correct.length}. Unselect one to change your answer.`);
          return;
        }
        if(pos === -1) cur.push(i); else cur.splice(pos, 1);
        answers[current] = cur;
        renderQuestion();
        renderJumpRow();
      };
      div.addEventListener('click', toggle);
      div.addEventListener('keydown', e => {
        if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); toggle(); }
      });
      optsEl.appendChild(div);
    });
  } else if(q.type === 'order' || TEI.isTei(q)){
    // Drag-and-drop and table items carry their own one-line instructions.
    if(q.type === 'order'){
      const hint = document.createElement('div');
      hint.className = 'tei-hint';
      hint.textContent = 'Arrange these in the correct order: drag them, or use the arrows.';
      optsEl.appendChild(hint);
    }
    if(q.type === 'order' && !Array.isArray(answers[current])){
      answers[current] = q.options.map((_, i) => i);
    }
    const host = document.createElement('div');
    optsEl.appendChild(host);
    TEI.render(host, q, answers[current], next => {
      answers[current] = next;
      renderQuestion();
      renderJumpRow();
    });
  } else {
    /* A radio group: picking an option only records it (Next moves on), so
       the arrow keys can select as they move, the way radio buttons do. Tab
       enters the group on the chosen option, or the first. */
    optsEl.setAttribute('role', 'radiogroup');
    optsEl.setAttribute('aria-label', 'Answer options');
    const n = q.options.length;
    const pick = i => {
      answers[current] = i;
      renderQuestion();
      renderJumpRow();
    };
    const tabStop = answers[current] === null || answers[current] === undefined ? 0 : answers[current];
    q.options.forEach((opt, i) => {
      const div = document.createElement('div');
      div.className = 'option cx-opt' + (answers[current]===i ? ' selected' : '');
      div.setAttribute('role', 'radio');
      div.setAttribute('aria-checked', answers[current] === i ? 'true' : 'false');
      div.setAttribute('data-opt', i);
      div.tabIndex = i === tabStop ? 0 : -1;
      div.innerHTML = `<span class="letter" aria-hidden="true">${LETTERS[i]}</span><span>${opt}</span>`;
      div.addEventListener('click', () => pick(i));
      div.addEventListener('keydown', e => {
        const j = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % n
          : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i - 1 + n) % n
          : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1
          : (e.key === ' ' || e.key === 'Enter') ? i : -1;
        if(j < 0) return;
        e.preventDefault();
        pick(j);
        const el = optsEl.querySelector(`[data-opt="${j}"]`);
        if(el) el.focus();
      });
      optsEl.appendChild(div);
    });
  }
  // Untimed practice checks each answer as you go. Once checked, the options
  // are frozen (cloned without their handlers), marked right or wrong, and the
  // explanation follows. The timed exam never does this: it withholds every
  // answer until you submit, as the real exam does.
  const isChecked = practiceChecks() && !!checked[current];
  if(isChecked){
    showCheckedState(q, optsEl);
  } else {
    const fb = $id('qFeedback');
    fb.hidden = true;
    fb.innerHTML = '';
  }
  if(focusedOpt !== null && !isChecked){
    const el = optsEl.querySelector(`[data-opt="${focusedOpt}"]`);
    if(el) el.focus();
  }

  // In exam-realistic mode the two controls the real exam does not have are
  // removed rather than disabled: a greyed-out Previous still invites the habit
  // of planning to come back. The jump row goes for the same reason.
  const realistic = examRealistic();
  const prevBtn = $id('prevBtn');
  prevBtn.hidden = realistic;
  prevBtn.disabled = current === 0;
  const flagBtnEl = $id('flagBtn');
  if(flagBtnEl) flagBtnEl.hidden = realistic;
  const jumpRowEl = $id('jumpRow');
  if(jumpRowEl) jumpRowEl.hidden = realistic;
  const needsCheck = practiceChecks() && !isChecked && isAnswered(q, answers[current]);
  $id('nextBtn').textContent = needsCheck ? 'Check answer' : current === totalLen-1 ? 'Finish' : 'Next';
  $id('answeredText').textContent = `${answeredCount()} answered`;
  saveExamState();
}

// Every untimed mode. The two exams are the ones that withhold.
function practiceChecks(){ return mode !== 'full' && mode !== 'cat'; }
// How many questions this session can run to. The adaptive exam grows one
// question at a time and stops itself, so its ceiling is the exam's maximum.
function sessionLength(){
  return mode === 'adaptive' ? adaptiveState.length : mode === 'cat' ? CAT.MAX : activeIndices.length;
}
// The adaptive exam is always exam-realistic: no Previous, no Flag, no jumping.
function examRealistic(){ return mode === 'cat' || (realisticMode && mode === 'full'); }

function showCheckedState(q, optsEl){
  const ans = answers[current];
  const right = isAnswerCorrect(q, ans);
  if(q.type === 'order' || TEI.isTei(q)){
    optsEl.querySelectorAll('.order-btns button').forEach(b => { b.disabled = true; });
    TEI.markChecked(optsEl, q, ans);
  } else {
    optsEl.querySelectorAll('[data-opt]').forEach(el => {
      const i = +el.getAttribute('data-opt');
      const isKey = q.type === 'multi' ? q.correct.includes(i) : q.correct === i;
      const picked = q.type === 'multi' ? Array.isArray(ans) && ans.includes(i) : ans === i;
      const frozen = el.cloneNode(true);
      frozen.classList.toggle('correct', isKey);
      frozen.classList.toggle('incorrect', picked && !isKey);
      frozen.setAttribute('aria-disabled', 'true');
      frozen.tabIndex = -1;
      frozen.style.cursor = 'default';
      el.replaceWith(frozen);
    });
    paintOptionWhys(q, activeIndices[current], optsEl);
    // The lines may still be on their way on a slow connection.
    if(!OPTION_WHYS){
      const at = current;
      loadOptionWhys().then(() => {
        if(current === at && checked[at] && QUESTIONS[activeIndices[at]] === q) paintOptionWhys(q, activeIndices[at], optsEl);
      });
    }
  }
  const fb = $id('qFeedback');
  fb.hidden = false;
  fb.className = 'q-feedback cx-fb ' + (right ? 'is-right' : 'is-wrong');
  // A drag-and-drop or table item is marked row by row above, so the key is
  // not repeated here; the count says how close it was.
  fb.innerHTML = `<p class="q-feedback-head cx-fb-head">${right ? 'Correct.' : 'Not quite.'}</p>` +
    (right ? '' : TEI.isTei(q) ? `<p class="q-feedback-key">${TEI.rightCount(q, ans)} of ${q.options.length} rows right. The item counts only when every row is.</p>`
      : `<p class="q-feedback-key">Answer: ${formatCorrectAnswerText(q, LETTERS)}</p>`) +
    `<div class="q-feedback-explain cx-explain">${q.explain || ''}</div>` +
    // "This looks wrong" under the explanation, where the AP courses and ochem have it (it had been left only on the
    // end-of-session review list and flashcards, so practice never offered it; 0 reports ever, 2026-11-12).
    (window.LevlReport ? `<div class="r-report">${window.LevlReport.button('nremt', QID.idOf(activeIndices[current]))}</div>` : '');
  if(window.LevlReport) window.LevlReport.paint();
  // The explanation may still be on its way on a slow connection.
  if(!q.explain){
    loadExplanations().then(() => {
      const ex = fb.querySelector('.q-feedback-explain');
      if(ex && q.explain && checked[current] && QUESTIONS[activeIndices[current]] === q) ex.innerHTML = q.explain;
    });
  }
}

// Under each frozen option, its line (same markup as the AP courses: a span inside the option).
function paintOptionWhys(q, qIdx, optsEl){
  const lines = optionWhys(q, qIdx);
  if(!lines) return;
  optsEl.querySelectorAll('[data-opt]').forEach(el => {
    const line = lines[+el.getAttribute('data-opt')];
    if(line && !el.querySelector('.nr-opt-why')) el.insertAdjacentHTML('beforeend', optWhySpan(line));
  });
}

// Out of free questions mid-session (another tab used them, or a resumed
// attempt): the gate takes this question's place, and Submit still scores
// every question already shown.
function renderQuotaStop(totalLen){
  $id('progressText').textContent = `Question ${current+1} of ${totalLen}`;
  $id('qDomain').innerHTML = '';
  $id('qPrompt').textContent = '';
  $id('qOptions').innerHTML = G.gate('daily-limit', 'quiz') +
    '<p class="premium-quota">Submit to see your results for the questions you have answered.</p>';
  $id('nextBtn').hidden = true;
}

function renderJumpRow(){
  const row = $id('jumpRow');
  const flagged = new Set(loadFlagged());
  row.innerHTML = '';
  activeIndices.forEach((qIdx,i) => {
    const btn = document.createElement('button');
    btn.className = 'jump-btn' + (i===current?' current':'') + (isAnswered(QUESTIONS[qIdx], answers[i])?' answered':'') + (flagged.has(qIdx)?' flagged':'');
    btn.textContent = i+1;
    btn.addEventListener('click', () => { current = i; renderQuestion(); renderJumpRow(); focusQuestion(); });
    row.appendChild(btn);
  });
}

$id('flagBtn').addEventListener('click', () => {
  if(examRealistic()) return;
  toggleFlag(activeIndices[current]);
  renderQuestion();
  renderJumpRow();
});

$id('prevBtn').addEventListener('click', () => {
  if(examRealistic()) return;
  if(current > 0){ current--; renderQuestion(); renderJumpRow(); focusQuestion(); }
});
// The question heading takes focus on start and on every move between
// questions, so a screen reader starts reading the new question instead of
// being left on <body> or on a button that no longer means anything.
function focusQuestion(){
  const h = $id('qPrompt');
  if(h && h.textContent && typeof h.focus === 'function') h.focus({preventScroll: false});
}
$id('nextBtn').addEventListener('click', () => {
  const totalLen = sessionLength();
  const qNow = QUESTIONS[activeIndices[current]];
  if(qNow && practiceChecks() && !checked[current] && isAnswered(qNow, answers[current])){
    checked[current] = true;
    renderQuestion();
    renderJumpRow();
    const right = isAnswerCorrect(qNow, answers[current]);
    // Counted the moment it is checked, so the dashboard and Review see it at
    // once (consistency audit 2026-11, B1); showResults skips what was counted here.
    recordLive(current, qNow, right);
    // The per-correct XP is paid as the answer is checked, so the gain shows
    // on the answer that earned it (polish 2026-10-17, B11); showResults pays
    // the rest and skips what was paid here.
    if(right && window.LevlXP) window.LevlXP.awardXp(XP_PER_CORRECT);
    if(window.LevlSound && window.LevlSound.answer) window.LevlSound.answer(right);
    if(window.LevlAnnounce) window.LevlAnnounce.say(right ? 'Correct.' : 'Not quite. ' + formatCorrectAnswerText(qNow, LETTERS));
    $id('nextBtn').focus();
    return;
  }
  const atFrontier = current === activeIndices.length - 1;

  // The adaptive exam needs each answer before it can choose the next
  // question, and stops itself once it is sure (assets/cat.js).
  if(mode === 'cat'){
    if(!isAnswered(qNow, answers[current])){
      if(window.LevlAnnounce) window.LevlAnnounce.say('Answer this question to go on. The adaptive exam chooses the next one from your answer.');
      const hint = $id('qOptions').querySelector('.tei-hint') || $id('qPrompt');
      if(hint && hint.animate) hint.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}], {duration:200});
      return;
    }
    const d = CAT.decide(catResponses(), false);
    if(d.stop){ showResults(); return; }
    const next = pickCatQuestion(d.theta);
    if(next === null){ showResults(); return; }
    activeIndices.push(next);
    current++;
    renderQuestion();
    renderJumpRow();
    focusQuestion();
    return;
  }

  if(mode === 'adaptive' && atFrontier){
    const qIdx = activeIndices[current];
    recordAdaptiveAnswer(qIdx, isAnswerCorrect(QUESTIONS[qIdx], answers[current]), !!recorded[current]);
  }

  if(current < totalLen - 1){
    if(atFrontier && mode === 'adaptive'){
      const next = pickNextAdaptiveQuestion();
      if(next !== null) activeIndices.push(next);
    }
    current++;
    renderQuestion();
    renderJumpRow();
    focusQuestion();
  } else {
    showResults();
  }
});
$id('exitBtn').addEventListener('click', () => {
  if(confirm('Exit for now? Your progress is saved. You can resume this exact attempt from the start screen.')){
    clearInterval(timerInterval);
    quizScreen.style.display = 'none';
    $id('timerBar').style.display = 'none';
    $id('practiceBanner').style.display = 'none';
    introScreen.style.display = 'block';
    window.scrollTo(0, 0);
    refreshIntroState();
  }
});

function confirmSubmitNow(){
  if(confirm('Submit now? You can still review all questions and answers after.')){
    showResults();
  }
}
$id('submitBtn').addEventListener('click', confirmSubmitNow);
$id('submitBtnTop').addEventListener('click', confirmSubmitNow);

let allReviewData = [];
let lastSessionMisses = [];

/* One checked practice answer, recorded where every other page reads it:
   mastery (Review's queue), the missed list, the cross-mode accuracy by topic
   area and exam domain, today's count and the daily accuracy log. Before
   2026-11 all of it waited for the end of the session, so the dashboard said
   "Nothing here yet" mid-drill (consistency audit B1). recorded[i] marks the
   position, so showResults does not count it twice. Adaptive sessions already
   record mastery, today's count and the daily log in recordAdaptiveAnswer. */
function recordLive(i, q, right){
  if(recorded[i]) return;
  recorded[i] = true;
  notePathScore(q, right);
  // noteAnswer also sends the per-question tally (assets/analytics.js answer()).
  if(window.LevlPremium && window.LevlPremium.noteAnswer) window.LevlPremium.noteAnswer('nremt', right, q.id, q.system);
  else if(window.LevlAnalytics && window.LevlAnalytics.answer) window.LevlAnalytics.answer('nremt', q.id, right, q.system);
  updateMastery(activeIndices[i], right, answers[i]);
  recordStudyActivity(1);
  const topic = q.topic || 'General';
  const ds = {}; ds[q.system] = { correct: right ? 1 : 0, total: 1, topics: {} };
  ds[q.system].topics[topic] = { correct: right ? 1 : 0, total: 1 };
  recordDomainStatsAll(ds);
  const es = {}; es[q.domain] = { correct: right ? 1 : 0, total: 1 };
  recordExamDomainStats(es);
  const missed = new Set(loadMissed());
  if(right) missed.delete(activeIndices[i]); else missed.add(activeIndices[i]);
  saveMissed(Array.from(missed));
  saveExamState();
}

// XP for a completed quiz session (any mode): a flat completion bonus, 10 XP per
// correct answer, plus a one-time bonus the first time a domain crosses an
// accuracy milestone (see DOMAIN_TIER_THRESHOLDS in nav.js, which also renders
// the header's level badge). Awarded once per finished session, not live per
// question, so it stays a single localStorage write instead of one per answer.
// paidLive: correct answers whose XP was already awarded when they were
// checked (practice modes); the returned total still includes them, so the
// results screen shows what the whole session earned.
const XP_PER_CORRECT = 10;
function awardQuizXp(domainStats, score, paidLive){
  if(!window.LevlXP) return;
  const COMPLETION_BONUS = 25;
  let xpGain = score * XP_PER_CORRECT + COMPLETION_BONUS;
  const already = Math.min(score, paidLive || 0) * XP_PER_CORRECT;

  const xpState = window.LevlXP.loadXp();
  const allDomainStats = loadDomainStatsAll();
  const tierUpdates = {};
  Object.keys(domainStats).forEach(d => {
    const agg = allDomainStats[d];
    if(!agg || agg.total <= 0) return;
    const pct = agg.correct / agg.total * 100;
    let tier = xpState.domainTiers[d] || 0;
    window.LevlXP.DOMAIN_TIER_THRESHOLDS.forEach((t, i) => {
      if(tier <= i && agg.total >= t.minTotal && pct >= t.pct){
        xpGain += t.xp;
        tier = i + 1;
      }
    });
    if(tier !== (xpState.domainTiers[d] || 0)) tierUpdates[d] = tier;
  });

  window.LevlXP.awardXp(xpGain - already, tierUpdates);
  return xpGain;
}

function showResults(){
  // On the free allowance only answered questions are scored and reviewed: the review shows the answer key. An
  // answer picked but not checked counts now; one the allowance no longer covers is left out.
  if(G.quotaApplies(mode)){
    const keep = activeIndices.map((_, i) => i).filter(i => checked[i] ||
      (isAnswered(QUESTIONS[activeIndices[i]], answers[i]) && G.take(QUESTIONS[activeIndices[i]].id)));
    activeIndices = keep.map(i => activeIndices[i]);
    answers = keep.map(i => answers[i]);
    checked = keep.map(i => checked[i]);
    recorded = keep.map(i => recorded[i]);
    if(!activeIndices.length){
      clearInterval(timerInterval);
      clearExamState();
      quizScreen.style.display = 'none';
      introScreen.style.display = 'block';
      refreshIntroState();
      return;
    }
  }
  clearInterval(timerInterval);
  clearExamState();
  const elapsed = Date.now() - startTime;
  quizScreen.style.display = 'none';
  $id('timerBar').style.display = 'none';
  $id('practiceBanner').style.display = 'none';
  resultsScreen.style.display = 'block';
  window.scrollTo(0, 0);

  let score = 0;
  // Two tallies. domainStats is by topic area (the body-system label), which
  // is what the cross-mode accuracy record and the XP tiers have always been
  // kept by. examStats is by 2025 exam domain, for the breakdown on screen.
  const domainStats = {};
  const examStats = {};
  // What recordLive has not already counted (an answer checked in practice was recorded then).
  const domainNew = {};
  const examNew = {};
  let liveCount = 0;
  let missedSet = new Set(loadMissed());
  const sessionMisses = [];

  activeIndices.forEach((qIdx,i) => {
    const q = QUESTIONS[qIdx];
    if(!recorded[i]){
      const r = isAnswerCorrect(q, answers[i]) ? 1 : 0, t = q.topic || 'General';
      const dn = domainNew[q.system] || (domainNew[q.system] = {correct:0,total:0,topics:{}});
      dn.total++; dn.correct += r;
      const tn = dn.topics[t] || (dn.topics[t] = {correct:0,total:0});
      tn.total++; tn.correct += r;
      const en = examNew[q.domain] || (examNew[q.domain] = {correct:0,total:0});
      en.total++; en.correct += r;
    } else liveCount++;
    if(!domainStats[q.system]) domainStats[q.system] = {correct:0,total:0,topics:{}};
    const ds = domainStats[q.system];
    if(!examStats[q.domain]) examStats[q.domain] = {correct:0,total:0,topics:{}};
    const es = examStats[q.domain];
    ds.total++;
    es.total++;
    const topic = q.topic || 'General';
    if(!ds.topics[topic]) ds.topics[topic] = {correct:0,total:0};
    ds.topics[topic].total++;
    if(!es.topics[q.system]) es.topics[q.system] = {correct:0,total:0};
    es.topics[q.system].total++;
    const correct = isAnswerCorrect(q, answers[i]);
    if(correct){
      score++;
      ds.correct++;
      es.correct++;
      ds.topics[topic].correct++;
      es.topics[q.system].correct++;
      missedSet.delete(qIdx);
    } else {
      missedSet.add(qIdx);
      sessionMisses.push(qIdx);
    }
    // Weak-spot sessions already update mastery live, per-question, as they go —
    // every other mode records it here in bulk instead.
    if(mode !== 'adaptive' && !recorded[i]) updateMastery(qIdx, correct, answers[i]);
  });
  saveMissed(Array.from(missedSet));
  recordDomainStatsAll(domainNew);
  recordExamDomainStats(examNew);
  if(mode !== 'adaptive') recordStudyActivity(activeIndices.length - liveCount);
  const paidLive = practiceChecks() ? activeIndices.reduce((n, qIdx, i) => n + (checked[i] && isAnswerCorrect(QUESTIONS[qIdx], answers[i]) ? 1 : 0), 0) : 0;
  const xpGained = awardQuizXp(domainStats, score, paidLive);

  /* The one page on the site with no per-answer chime: this quiz withholds
     right/wrong until you submit, the way the real exam does, so a sound on
     selection would hand you the answer. The reward lands here instead, on the
     score reveal, pitched to how the attempt went. */
  if(window.LevlSound) window.LevlSound.flourish(score / activeIndices.length);
  // Submitting swaps the whole quiz screen for the results screen. The chime
  // above already says roughly how it went to anyone who can hear it; this is
  // the same news for anyone who cannot, and the exact figure besides.
  if(window.LevlAnnounce){
    window.LevlAnnounce.say(
      `Exam complete. You scored ${score} out of ${activeIndices.length}, ` +
      `${Math.round(score/activeIndices.length*100)} percent.`
    );
  }

  /* A finished exam is the other high point, alongside a level-up, where
     offering to save this is a favor rather than a toll — the student has
     just built something they would be annoyed to lose. StudyHubAccount holds
     the rules about whether to actually show anything; a short attempt is not
     one of those moments, so it does not ask after a five-question drill. */
  if(window.StudyHubAccount && activeIndices.length >= 20){
    setTimeout(function(){
      window.StudyHubAccount.promptToSave(mode === 'cat' ? 'Adaptive exam finished' : 'Exam finished \u2014 ' + score + '/' + activeIndices.length,
        { kind: 'exam', score: score, total: activeIndices.length, missed: missedSet.size });
    }, 2600);
  }

  /* Reminders ask at the same high point, and only if the save prompt did not
     take it. Both draw the same .levl-prompt and only one is ever in the DOM at
     once — LevlReminders.offer() checks for the other and stands down, so the
     two cannot stack and the student is never asked for two things at the end
     of one session. Saving progress wins the tie: it protects work that already
     exists, where a reminder is about work that does not exist yet. */
  if(window.LevlReminders && activeIndices.length >= 20){
    setTimeout(function(){ window.LevlReminders.offer('exam-finished'); }, 3400);
  }

  // The other half of the pair. Banded rather than exact: the useful question
  // is "are people passing", and a bare percentage per attempt is finer-grained
  // than that needs while saying more about the individual.
  if(window.LevlAnalytics){
    if(window.LevlAnalytics.examEnd) window.LevlAnalytics.examEnd();
    // A full exam is scored here, all at once, so its answers are tallied here
    // too, with the average time per question.
    if((mode === 'full' || mode === 'cat') && window.LevlAnalytics.answer){
      const avg = activeIndices.length ? (Date.now() - startTime) / 1000 / activeIndices.length : 0;
      activeIndices.forEach((qIdx, i) => {
        const q = QUESTIONS[qIdx];
        if(q && answers[i] !== null && answers[i] !== undefined) window.LevlAnalytics.answer('nremt', q.id, isAnswerCorrect(q, answers[i]), q.system, avg);
      });
    }
    const pct = Math.round(score / activeIndices.length * 100);
    window.LevlAnalytics.event('exam-finish', {
      mode: mode,
      questions: activeIndices.length,
      band: pct >= 80 ? '80-100' : pct >= 70 ? '70-79' : pct >= 60 ? '60-69' : 'under-60'
    });
  }

  // The 80% milestone for a full timed exam (assets/milestones.js, fetched on demand). check() reads the exam
  // history asynchronously, after it is saved below. Share result is a quiet link on the card (shareResult).
  // Only this attempt can set off the celebration (owner, 2026-11-14: a 0/100 showed "80% or higher").
  if(window.LevlLazy && mode === 'full'){ const attempt = { score, total: activeIndices.length }; window.LevlLazy('milestones', M => M.check('nremt', null, attempt)); }

  resultsScreen.setAttribute('data-mode', mode);
  // The adaptive exam's verdict, its scale and each domain against the line (sets lastCat for the history).
  const catHtml = mode === 'cat' ? renderCatResults(score, elapsed) : '';
  lastSessionMisses = sessionMisses.slice();

  // A note for the missed and flagged queues.
  let clearedText = '';
  if(mode === 'review'){
    clearedText = missedSet.size === 0
      ? "You've cleared your entire missed-question queue. Nice work. Take the full exam again to build a new one, or just keep it clean."
      : `${missedSet.size} question${missedSet.size===1?'':'s'} still in your review queue for next time.`;
  } else if(mode === 'flagged'){
    const stillFlagged = loadFlagged().length;
    clearedText = stillFlagged === 0
      ? "You've unflagged everything in this review session. Flag any question again from its answer screen whenever something's worth coming back to."
      : `${stillFlagged} question${stillFlagged===1?'':'s'} still flagged for review. Flags don't clear on their own. Unflag one with its Flag button once you're confident on it.`;
  }
  renderEnd({ score, elapsed, examStats, domainStats, xpGained, clearedText, catHtml });

  if(mode === 'full'){
    const best = localStorage.getItem(STORAGE_KEY);
    const bestData = best ? JSON.parse(best) : null;
    if(!bestData || score > bestData.score){
      localStorage.setItem(STORAGE_KEY, JSON.stringify({score, total: activeIndices.length, timeMs: elapsed}));
    }
    saveHistoryEntry({score, total: activeIndices.length, answered: activeIndices.length - activeIndices.reduce((k, qIdx, i) => k + (isAnswered(QUESTIONS[qIdx], answers[i]) ? 0 : 1), 0), timeMs: elapsed, date: Date.now(), domainStats, examStats});
    // Server-stamped record for the Pass-or-extend (assets/premium.js).
    if(window.LevlPremium && window.LevlPremium.recordExam) window.LevlPremium.recordExam('nremt', activeIndices.length);
  }

  if(mode === 'cat'){
    saveCatHistory(score, elapsed);
    // A finished adaptive exam counts toward Pass-or-extend (owner, 2026-10-27).
    // Only one that ran its course: stopped by the model, at the maximum or at
    // the clock, never one ended early by hand (at least the 70-question minimum).
    if(lastCat && lastCat.d.n >= CAT.MIN && window.LevlPremium && window.LevlPremium.recordExam) window.LevlPremium.recordExam('nremt', lastCat.d.n);
    $id('readinessUpdate').innerHTML = '';
  } else if(mode === 'full' || mode === 'domain' || mode === 'adaptive' || mode === 'spaced'){
    renderReadiness('readinessUpdate');
  } else {
    $id('readinessUpdate').innerHTML = '';
  }

  // Teacher classes (docs/teacher-classes.md): once per finished session, after mastery and the exam history are saved.
  try{ document.dispatchEvent(new CustomEvent('nremt:progress')); }catch(e){}

  allReviewData = activeIndices.map((qIdx,i) => {
    const q = QUESTIONS[qIdx];
    const userAns = answers[i];
    const isCorrect = isAnswerCorrect(q, userAns);
    return {q, qIdx, userAns, isCorrect, letters: LETTERS};
  });
  document.querySelectorAll('.filter-row button').forEach(b=>b.classList.remove('active'));
  document.querySelector('.filter-row button[data-filter="all"]').classList.add('active');
  renderReview('all');
}

/* ---- The score card (docs/score-card.md) ----
   One LevlStudy.end in every mode: the band (result, bar, time and pace on the clock, the adaptive exam's
   pass likelihood), the misses with their explanations, the next step and Retry, then the five domains (misses
   first, a Study button on each missed one), the topic areas under each domain, the adaptive verdict, and the
   full answer list with its filters. */
const END_KIND = { full: 'Timed exam', cat: 'Adaptive exam', spaced: 'Review', review: 'Missed questions', flagged: 'Flagged questions', adaptive: 'Weak spots' };
function shortDur(ms){
  const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), x = t % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
function endEsc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
// What the student picked and the key, as plain option text (the letters follow the shuffled display order, so
// they are left off here; the answer list below keeps its own wording).
function endAnswerText(q, ans, key){
  if(!key && (ans === null || ans === undefined)) return '';
  const v = key ? q.correct : ans;
  if(!q.type || q.type === 'single') return typeof v === 'number' ? q.options[v] : '';
  if(q.type === 'multi') return Array.isArray(v) ? v.slice().sort((a, b) => a - b).map(i => q.options[i]).join(', ') : '';
  return (key ? formatCorrectAnswerText(q, LETTERS) : formatUserAnswerText(q, ans, LETTERS)) || '';
}
// youWhy is the picked option's own line (LevlStudy.miss does the same from q.why.options[pick] in the AP courses).
function endYouWhy(q, qIdx, ans){
  const lines = typeof ans === 'number' && (!q.type || q.type === 'single') ? optionWhys(q, qIdx) : null;
  return (lines && lines[ans]) || '';
}
function endMiss(q, ans, qIdx){
  return { stem: q.q, you: endAnswerText(q, ans, false), ans: endAnswerText(q, ans, true), why: q.explain || '', youWhy: endYouWhy(q, qIdx, ans), href: '' };
}
function shareResult(r){
  if(!window.LevlLazy) return;
  window.LevlLazy('share', S => {
    const c = (S.COURSES && S.COURSES.nremt) || {};
    S.share({ what: 'exam', course: 'nremt', title: 'LevlPrep ' + (c.name || ''), text: S.resultText(r), url: c.home || '/' });
  });
}
function renderEnd(o){
  const host = $id('nrEnd');
  const list = resultsScreen.querySelector('.results-main');
  // The answer list lives inside the card; take it out before the card is redrawn.
  if(list) resultsScreen.appendChild(list);
  if(!window.LevlStudy || !LevlStudy.end){ host.innerHTML = ''; return; }
  const n = activeIndices.length, score = o.score;
  const skipped = activeIndices.reduce((k, qIdx, i) => k + (isAnswered(QUESTIONS[qIdx], answers[i]) ? 0 : 1), 0);
  const missed = [];
  activeIndices.forEach((qIdx, i) => {
    const q = QUESTIONS[qIdx];
    if(isAnswered(q, answers[i]) && !isAnswerCorrect(q, answers[i])) missed.push({ q, qIdx, ans: answers[i], m: Object.assign(endMiss(q, answers[i], qIdx), { n: i + 1 }) });
  });
  const timed = mode === 'full' || mode === 'cat';
  let agg = {};
  try{ agg = JSON.parse(localStorage.getItem(EXAM_DOMAIN_STATS_KEY) || '{}') || {}; }catch(e){ agg = {}; }
  const examOrder = Object.keys(DOMAIN_TARGETS);
  const doms = Object.entries(o.examStats).sort((a, b) => examOrder.indexOf(a[0]) - examOrder.indexOf(b[0]));
  const topics = LevlStudy.topics(doms.map(([d, s]) => {
    const notes = CAT_NOTES[d], a = agg[d];
    return { name: d, href: notes ? notes[0] : '', c: s.correct, n: s.total, mastery: a && a.total ? a.correct / a.total : null,
      links: notes ? [{ label: 'Notes', href: notes[0] }] : [] };
  }));
  const cat = mode === 'cat' && lastCat ? lastCat : null;
  const nMiss = lastSessionMisses.length;
  const shareR = { course: 'nremt', right: score, total: n,
    label: mode === 'full' ? 'a full-length NREMT-EMT practice exam' : mode === 'cat' ? 'an adaptive NREMT-EMT practice exam' : 'an NREMT-EMT practice set' };
  host.innerHTML = LevlStudy.end({
    course: 'nremt', kind: END_KIND[mode] || 'Practice set', right: score, total: n, skipped,
    hand: cat ? cat.v.head : undefined,
    timed: timed ? { used: shortDur(o.elapsed), limit: shortDur(TIME_LIMIT_MS), pace: n - skipped > 0 ? shortDur(o.elapsed / (n - skipped)) : '' } : null,
    chips: timed ? [] : ['Finished in ' + shortDur(o.elapsed)],
    estimate: cat ? { label: 'Pass likelihood', value: Math.round(cat.d.pAbove * 100) + '%' } : null,
    missed: missed.map(x => x.m),
    retry: nMiss ? { act: 'retry', label: 'Retry ' + (nMiss === 1 ? 'the miss' : 'the ' + nMiss + ' misses') } : null,
    // One next step (assets/next-step.js). Right after a review the due queue is what was just done. With
    // today's free questions used, the due queue cannot start until tomorrow, so it is not offered (B5).
    stepHtml: window.LevlNextStep ? LevlNextStep('nremt', { skip: mode === 'spaced' || mode === 'review' || !G.canUse('review') ? ['review'] : [],
      tags: Object.values(o.domainStats).flatMap(s => Object.keys(s.topics).filter(t => s.topics[t].total >= 5)).map(t => 'nremt:' + t) }) : '',
    // Score card v4 (owner 2026-11-14): no XP, print or Back to Start on the card; the domains are the one
    // breakdown (topic areas left); readiness shows only after a full or adaptive exam.
    extras: o.clearedText ? `<p class="cleared-note">${endEsc(o.clearedText)}</p>` : '',
    nextTitle: 'Exam domains', next: topics,
    more: (cat ? '<h2 class="cx-endp-h">Against the passing line</h2>' + o.catHtml : '') +
      '<div id="readinessUpdate"' + (timed ? '' : ' hidden') + '></div>',
    kept: '<h2 class="cx-endp-h">Every question, with the why</h2><div class="nr-kept"></div>'
  });
  const slot = host.querySelector('.nr-kept');
  if(slot && list) slot.appendChild(list);
  LevlStudy.wire(host, { retry: retryMisses, start: backToStart, print: printResult, share: () => shareResult(shareR) });
  // The explanations and the per-option lines may land after the card is drawn; fill the misses when they do.
  if(missed.some(x => !x.m.why) || (missed.length && !OPTION_WHYS)){
    Promise.all([loadExplanations(), loadOptionWhys()]).then(() => {
      const rows = host.querySelectorAll('.cx-mq .cx-mq-body');
      missed.forEach((x, i) => {
        const q = QUESTIONS[x.qIdx];
        const yw = x.m.youWhy ? '' : endYouWhy(q, x.qIdx, x.ans);
        if(!rows[i] || !q.explain || (x.m.why && !yw)) return;
        const mine = x.m.youWhy || yw;
        rows[i].innerHTML = (mine ? '<p><b>Your answer:</b> ' + mine + '</p>' : '') + '<p>' + q.explain + '</p>';
      });
    });
  }
}

async function renderReview(filter){
  // The other one: every row in the results list carries the explanation for
  // the question above it.
  await Promise.all([loadExplanations(), loadOptionWhys()]);
  const reviewEl = $id('reviewList');
  let items = allReviewData;
  if(filter === 'incorrect') items = allReviewData.filter(d => !d.isCorrect && isAnswered(d.q, d.userAns));
  if(filter === 'unanswered') items = allReviewData.filter(d => !isAnswered(d.q, d.userAns));

  const flagged = new Set(loadFlagged());
  reviewEl.innerHTML = items.map(({q,qIdx,userAns,isCorrect,letters}) => `
      <div class="review-item">
        <div class="r-head">
          <div class="r-domain">${q.domain}<span class="diff-badge ${q.diff}">${q.diff}</span></div>
          <button type="button" class="r-flag-btn${flagged.has(qIdx) ? ' active' : ''}" data-qidx="${qIdx}">${flagIcon}${flagged.has(qIdx) ? 'Flagged' : 'Flag'}</button>
        </div>
        <div class="r-q">${q.q}</div>
        ${(TEI.isTei(q) || q.type === 'order') ? reviewRows(q, userAns, isCorrect) : optionWhys(q, qIdx) ? reviewOptions(q, userAns, letters, optionWhys(q, qIdx)) : `
        <div class="r-answer ${isCorrect ? 'correct' : 'incorrect'}">
          Your answer: ${formatUserAnswerText(q, userAns, letters) ?? 'Not answered'} ${isCorrect ? '✓' : '✗'}
        </div>
        ${!isCorrect ? `<div class="r-answer correct">Correct answer: ${formatCorrectAnswerText(q, letters)}</div>` : ''}`}
        <div class="r-explain">${q.explain || ''}</div>
        <div class="r-report">${window.LevlReport ? window.LevlReport.button('nremt', QID.idOf(qIdx)) : ''}</div>
      </div>
  `).join('');
  currentReviewFilter = filter;
  // Re-paint after a re-render: a question already reported from another card
  // in this same list must not come back with a live button.
  if(window.LevlReport) window.LevlReport.paint();
  reviewEl.querySelectorAll('.r-flag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleFlag(parseInt(btn.dataset.qidx, 10));
      renderReview(currentReviewFilter);
    });
  });
}
let currentReviewFilter = 'all';
// A choice item in the answer list once its per-option lines are in: every option with its letter, a tag on the
// one picked and on the key, and its line, laid out as the AP courses' exam results are (their -ex-opts list).
function reviewOptions(q, userAns, letters, lines){
  const key = [].concat(q.correct);
  const picks = userAns === null || userAns === undefined ? [] : [].concat(userAns);
  const tag = (text, kind) => `<span class="r-tag ${kind}">${text}</span>`;
  return (picks.length ? '' : '<div class="r-answer incorrect">Your answer: Not answered ✗</div>') +
    '<ul class="r-opts">' + q.options.map((o, i) => {
      const isKey = key.includes(i), isPick = picks.includes(i);
      return `<li class="${isKey ? 'is-right' : isPick ? 'is-wrong' : ''}"><span class="r-otext">${letters[i]}) ${o}</span>` +
        (isPick ? tag('Your answer', isKey ? 'ok' : 'no') : '') + (isKey ? tag(q.type === 'multi' ? 'Correct' : 'Correct answer', 'key') : '') +
        optWhySpan(lines[i]) + '</li>';
    }).join('') + '</ul>';
}

/* ---- Adaptive exam results ----
   The decision in words, a picture of the estimate against the line, and
   each domain Above, Near or Below it, as the Registry reports a failed
   attempt, with the notes and a drill for whatever is not Above. */
const CAT_HISTORY_KEY = 'nremt_cat_history';
const CAT_NOTES = {
  'Scene Size-Up & Safety': ['notes/scene-size-up.html', 'Scene size-up'],
  'Primary Assessment': ['notes/primary-assessment.html', 'Primary assessment'],
  'Secondary Assessment': ['notes/secondary-assessment.html', 'Secondary assessment'],
  'Patient Treatment & Transport': ['study-notes.html', 'the chapters by condition'],
  'Operations': ['notes/ems-operations.html', 'EMS operations'],
};
let lastCat = null;
function catVerdict(d, timeUp){
  const pct = Math.round(d.pAbove * 100);
  const like = pct >= 97 ? 'very likely' : pct >= 80 ? 'likely' : pct >= 60 ? 'leaning toward' : pct > 40 ? 'right at' : pct > 20 ? 'leaning below' : 'unlikely to clear';
  if(d.reason === 'above') return { tier: 'good', head: 'Likely pass', text: `The exam stopped at ${d.n} questions, once it was 95% sure your level is above LevlPrep's passing line.` };
  if(d.reason === 'below') return { tier: 'low', head: 'Not yet at the line', text: `The exam stopped at ${d.n} questions, once it was 95% sure your level is below LevlPrep's passing line. The domains below say where to look first.` };
  if(d.reason === 'max') return { tier: d.pass ? 'mid' : 'low', head: (d.pass ? 'Pass' : 'Fail') + (pct > 25 && pct < 75 ? ', close to the line' : ' on the estimate'), text: `It ran to all ${CAT.MAX} questions without being 95% sure either way, so it decided on its best estimate, which is ${like} the line (about ${pct}% likely above it).${pct > 25 && pct < 75 ? ' A result this close can go either way on the day.' : ''}` };
  if(timeUp) return { tier: d.pass ? 'mid' : 'low', head: d.pass ? 'Pass on time' : 'Out of time', text: d.n < CAT.MIN
    ? `The clock ran out after ${d.n} questions, short of the minimum of ${CAT.MIN}, which LevlPrep scores as not passing.`
    : `The clock ran out at ${d.n} questions, so it decided on its best estimate, which is ${like} the line (about ${pct}% likely above it).` };
  return { tier: 'mid', head: 'Ended early', text: `You ended it after ${d.n} question${d.n === 1 ? '' : 's'}, before it could decide. On what you answered, your level is ${like} the line (about ${pct}% likely above it).` };
}
function catScale(d){
  // -3 to +3 on the ability scale, the line at the middle.
  const x = v => Math.max(0, Math.min(100, (v + 3) / 6 * 100));
  return `<div class="cat-scale" role="img" aria-label="Your estimated level ${d.theta >= 0 ? 'above' : 'below'} the passing line, with its 95% range ${d.lo > 0 ? 'wholly above it' : d.hi < 0 ? 'wholly below it' : 'crossing it'}.">
    <span class="cat-band" style="left:${x(d.lo)}%;width:${Math.max(1, x(d.hi) - x(d.lo))}%"></span>
    <span class="cat-line" style="left:50%"><i>Passing line</i></span>
    <span class="cat-dot" style="left:${x(d.theta)}%"></span>
  </div><div class="cat-scale-key"><span>Lower</span><span>Your level and its 95% range</span><span>Higher</span></div>`;
}
function renderCatResults(score, elapsed){
  const resp = catResponses();
  const timeUp = Date.now() - startTime >= TIME_LIMIT_MS;
  const d = CAT.decide(resp, timeUp);
  const v = catVerdict(d, timeUp);
  const doms = Object.keys(DOMAIN_TARGETS).map(name => {
    const mine = resp.filter(r => r.domain === name);
    return { name, ...CAT.domainBand(mine, d.theta), right: mine.filter(r => r.right).length };
  });
  lastCat = { d, v, doms };
  const word = { above: 'Above passing', near: 'Near passing', below: 'Below passing', none: 'Not tested' };
  const rows = doms.map(x => {
    const link = CAT_NOTES[x.name];
    const study = x.band === 'above' || x.band === 'none' ? '' :
      `<span class="cat-study">Study next: <a href="${link[0]}">notes: ${link[1]}</a> &middot; <a href="practice.html?domain=${encodeURIComponent(x.name)}">drill this domain</a></span>`;
    return `<div class="row cat-dom"><span class="cat-dom-name">${x.name}<small>${x.n ? `${x.right} of ${x.n} right` : 'no questions this time'}</small></span><span class="cat-tag is-${x.band}">${word[x.band]}</span>${study}</div>`;
  }).join('');
  return `<div class="nr-cat">
    <div class="cat-verdict tier-${v.tier}"><p class="cat-v-head">${v.head}</p><p>${v.text}</p>${catScale(d)}</div>
    ${rows}
    <p class="cat-note">LevlPrep&rsquo;s simulation of an adaptive exam, not the National Registry&rsquo;s algorithm. The passing line is our estimate from the bank&rsquo;s difficulty tags, and a domain is Near when the estimate for it is within one standard error of the line. <a href="exams.html#catHow">How it works</a>.</p></div>`;
}
function saveCatHistory(score, elapsed){
  if(!lastCat) return;
  try{
    const list = JSON.parse(localStorage.getItem(CAT_HISTORY_KEY) || '[]');
    list.push({ date: Date.now(), n: lastCat.d.n, right: score, timeMs: elapsed, pass: lastCat.d.pass, reason: lastCat.d.reason,
      theta: Math.round(lastCat.d.theta * 100) / 100, se: Math.round(lastCat.d.se * 100) / 100,
      domains: Object.fromEntries(lastCat.doms.map(x => [x.name, x.band])) });
    while(list.length > 20) list.shift();
    localStorage.setItem(CAT_HISTORY_KEY, JSON.stringify(list));
  }catch(e){}
}
// Build-list, drag-and-drop and table items in the results list: a verdict,
// then every row marked, with where it belongs.
function reviewRows(q, userAns, isCorrect){
  const tried = q.type === 'order' ? Array.isArray(userAns) : Array.isArray(userAns) && userAns.some(v => v !== null && v !== undefined);
  const verdict = isCorrect ? 'All in place ✓'
    : !tried ? 'Not answered ✗'
    : q.type === 'order' ? 'Not in the right order ✗'
    : `${TEI.rightCount(q, userAns)} of ${q.options.length} right ✗`;
  return `<div class="r-answer ${isCorrect ? 'correct' : 'incorrect'}">${verdict}</div>${TEI.reviewHtml(q, userAns)}`;
}

document.querySelectorAll('.filter-row button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-row button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    renderReview(btn.dataset.filter);
  });
});

function backToStart(){
  resultsScreen.style.display = 'none';
  introScreen.style.display = 'block';
  window.scrollTo(0, 0);
  refreshIntroState();
}
$id('retryBtn').addEventListener('click', backToStart);
function printResult(){
  resultsScreen.setAttribute('data-printed', new Date().toLocaleString());
  window.print();
}
function retryMisses(){
  if(!lastSessionMisses.length) return;
  resultsScreen.style.display = 'none';
  mode = 'review';
  selectedDomain = null;
  activeIndices = lastSessionMisses.slice();
  // Review always runs on the practice page; from Exams or Review it hands
  // the queue over there, where the missed list it came from already lives.
  if(RUNNER_PAGE !== 'practice'){ location.href = 'practice.html?start=review'; return; }
  beginQuiz(false);
}

// ?go=1 from the Practice panel (docs/course-redesign-r4.md decision 5): start this page's own mode with
// the settings in the URL, once every button above is wired. review.html: the spaced queue. exams.html:
// exam=full|cat, diff (the difficulty filter), real=1 (exam-realistic). An exam in progress wins.
(function(){
  const p = new URLSearchParams(location.search);
  if(p.get('go') !== '1' || loadExamState()) return;
  history.replaceState(null, '', location.pathname);
  if(RUNNER_PAGE === 'review'){
    const n = parseInt(p.get('n'), 10);
    reviewPick = { area: reviewArea(p.get('domain')), n: n > 0 ? n : 0 };
    const b = document.getElementById('spacedReviewBtn');
    if(b && !b.disabled && !b.hidden) b.click();
    reviewPick = null;
  } else if(RUNNER_PAGE === 'exams'){
    const r = document.querySelector('input[name="nrExam"][value="' + (p.get('exam') === 'cat' ? 'cat' : 'full') + '"]');
    if(r){ r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    const d = $id('difficultySelect');
    if(p.get('diff') && [...d.options].some(o => o.value === p.get('diff'))) d.value = p.get('diff');
    $id('realisticMode').checked = p.get('real') === '1';
    const b = document.getElementById('startBtn');
    if(b && !b.disabled && !b.hidden) b.click();
  } else if(RUNNER_PAGE === 'practice'){
    if(p.get('ps')) return; // a path stop: assets/path-run.js starts its exact questions through NremtPathHook
    // Practice v2: from=new (area= an exam domain or system:<topic area>, empty for the exam mix; diff=), weak, missed; n=.
    const n = parseInt(p.get('n'), 10) > 0 ? parseInt(p.get('n'), 10) : 20, from = p.get('from');
    if(from === 'missed'){ const b = $id('reviewBtn'); if(loadMissed().length) b.click(); return; }
    // Review runs here too, like every course (owner 2026-12-12): from=due is the spaced queue (domain=, n=),
    // from=flagged the flagged questions. review.html now sends its visitors here.
    if(from === 'due'){
      const k = parseInt(p.get('n'), 10);
      reviewPick = { area: reviewArea(p.get('domain')), n: k > 0 ? k : 0 };
      $id('spacedReviewBtn').click();
      reviewPick = null;
      return;
    }
    if(from === 'flagged'){ $id('flaggedReviewBtn').click(); return; }
    if(from === 'weak'){
      const sel = $id('adaptiveLength');
      if(![...sel.options].some(o => +o.value === n)){ const o = document.createElement('option'); o.value = String(n); o.textContent = String(n); sel.appendChild(o); }
      sel.value = String(n);
      $id('adaptiveStartBtn').click();
      return;
    }
    const d = $id('difficultySelect');
    if(p.get('diff') && [...d.options].some(o => o.value === p.get('diff'))) d.value = p.get('diff');
    const area = p.get('area') || 'all';
    startDomainQuiz([...$id('domainSelect').options].some(o => o.value === area) ? area : 'all', n);
  }
})();
// The Practice panel's clock (assets/course/practice-panel.js) ends a timed practice set here when time is up.
window.NremtPanel = { submit(){ if(quizScreen.style.display !== 'none') showResults(); } };
/* Path stops (owner 2026-12-13, docs/path-run.md): assets/path-run.js lists the questions with their topics and
   runs the exact ones a stop drew, so leaving and coming back resumes the same questions. */
const PATH_QS = /[?&]ps=/.test(START_QS) ? START_QS : '';
window.NremtPathHook = {
  list(){ return QUESTIONS.map(q => ({ id: q.id, topic: slugTopic(q.topic), also: CHAPTER_OF[q.id] || '' })); },
  run(ids, label){
    const at = {}; QUESTIONS.forEach((q, i) => { at[q.id] = i; });
    const idx = ids.map(id => at[id]).filter(i => i != null);
    if(!idx.length) return false;
    mode = 'domain'; selectedDomain = null; activeIndices = idx; markSeen(idx);
    nextLabel = label || 'Your path'; nextPath = PATH_QS;
    beginQuiz(false);
    return true;
  }
};

})();
});
