/* Ochem question engine — decides what to ask next.

   Two banks feed this:
     interactive-bank.js  76 richer questions: click an atom, push an arrow,
                          rank a series, predict a product, choose a
                          mechanism. Every wrong answer carries an authored
                          diagnosis. Preferred whenever one fits.
     practice-bank.json   ~1900 multiple-choice/true-false questions, 30 per
                          topic. Breadth and volume. Normalized here into the
                          same shape and concept-tagged by keyword inference
                          (see concepts.js) so they participate in adaptive
                          selection rather than sitting in a separate mode.

   The selection loop is the reason the page exists. Instead of dealing ten
   random cards off the top of a topic, the engine scores every eligible
   question against the student's current mastery profile and picks the one
   that teaches the most right now:

     need        how weak / how overdue the question's primary concept is
     tier fit    how close the question's difficulty is to the tier this
                 student should be working at for that concept — foundational
                 while an idea is shaky, challenge once it's solid
     format      interactive kinds are weighted up, because a session that is
                 twenty paragraphs in a row teaches less than one that makes
                 you point at the molecule
     diagnosis   questions with authored per-wrong-answer diagnoses are worth
                 more, since a miss there produces real remediation
     variety     repeating the last topic, concept, or question format is
                 penalized, so review interleaves instead of blocking
     mistakes    a question you previously missed and haven't since fixed is
                 boosted, which is what makes "resonance comes back inside an
                 acidity problem next week" actually happen
     freshness   recently served questions are damped so the pool rotates

   The top candidates are then sampled probabilistically rather than taking
   the argmax — a deterministic engine serves the same question every time
   the profile hasn't moved, which feels broken. */
(function(){
  /* ---- the free tier's question allowance and free exam ----------------
     Without Premium, a free chapter's questions are always open. A question
     from any other chapter is open while today's allowance
     (LevlPremium.quota, shared by Practice and Review) has some left, and
     checking one takes one. One full exam is free (LevlPremium.freeExam).
     They live here, not in ochem-premium.js, because only the pages that ask
     questions load this file; they are added to OchemPremium. Members and
     pre-launch visitors are unlimited (premium.js). */
  var G0 = window.OchemPremium;
  if(G0){
    var LP = function(){ return window.LevlPremium; };
    var quota = function(){
      return LP() && LP().quota ? LP().quota('ochem') : { limit: Infinity, used: 0, left: Infinity, take: function(){ return true; }, open: function(){ return true; } };
    };
    G0.quota = quota;
    G0.questionOpen = function(q){ return !q || !G0.topicLocked(q.topic) || quota().left > 0; };
    G0.takeQuestion = function(q){ return !q || !G0.topicLocked(q.topic) || quota().open(q.id); };
    // True when the allowance is what stops a question being asked today.
    G0.limitReached = function(){ return G0.locked() && quota().left <= 0; };
    G0.limitGate = function(source){
      return LP() ? LP().gate('ochem', 'daily-limit', source || 'daily-limit') +
        '<p class="ochem-lock__notes">Questions from the first four chapters stay unlimited. ' +
        'The allowance resets at midnight.</p>' : '';
    };
    // One line for a free user about what is left today; '' for members.
    G0.quotaNote = function(){
      if(!G0.locked()) return '';
      // The shared free-tier line, the same words in every course (LevlPremium.allowanceLine, audit 2026-11, B11).
      return LP() && LP().allowanceLine ? LP().allowanceLine('ochem', 'The first four chapters are unlimited.') : '';
    };
    G0.freeExam = function(){
      return LP() && LP().freeExam ? LP().freeExam('ochem') : { unlimited: true, used: false, available: true, use: function(){ return true; } };
    };
  }

  var SEEN_KEY = 'ochem_practice_seen_v1';
  var MAX_SEEN = 500;
  var DAY = 86400000;

  var C  = function(){ return window.OchemConcepts; };
  var M  = function(){ return window.OchemMastery; };
  var CU = function(){ return window.OchemCurriculum; };

  /* ---- seen log (so the pool rotates across sessions) ---------------- */
  function readSeen(){
    try{ var raw = localStorage.getItem(SEEN_KEY); return raw ? JSON.parse(raw) : {}; }
    catch(e){ return {}; }
  }
  function markSeen(qid){
    var s = readSeen();
    s[qid] = Date.now();
    var keys = Object.keys(s);
    if(keys.length > MAX_SEEN){
      keys.sort(function(a,b){ return s[a] - s[b]; });
      keys.slice(0, keys.length - MAX_SEEN).forEach(function(k){ delete s[k]; });
    }
    try{ localStorage.setItem(SEEN_KEY, JSON.stringify(s)); }catch(e){}
  }

  /* ---- the unified pool ---------------------------------------------- */
  var POOL = null;          // array of normalized questions
  var BY_CONCEPT = null;    // conceptId -> [questions]
  var BY_TOPIC = null;
  var BY_ID = null;         // questionId -> question

  // Legacy difficulty strings predate the four-tier ladder. easy/medium/hard
  // map onto foundational/intermediate/advanced; nothing in the legacy bank
  // is authored as a tier-4 challenge, which is what the interactive bank
  // supplies.
  var TIER_FROM_DIFFICULTY = { easy: 1, medium: 2, hard: 3 };

  function normalizeLegacy(topicId, raw, index){
    /* Concept attribution comes from the authored rules first and keyword
       inference only as a fallback. This is not just about feedback wording:
       this concept is what the engine indexes the question under, so it
       decides which drills serve it and which review queue it lands in.
       Inference alone got the topic default 39% of the time, which meant a
       third of the bank was filed under whatever that topic's headline
       concept happened to be. The October 2026 audit measured what the rules
       actually reached: 54% of non-recall questions still fell back to the
       topic default (the comment here used to claim 95% coverage). Rules for
       every topic that had none brought that to 6%; the check-site rule
       ochem-concept-fallback.mjs keeps it there. */
    var LG = window.OchemLegacyDiagnosis;
    var recall = LG ? LG.isRecall(topicId, raw.q) : false;
    var matched = (LG && LG.conceptFor(topicId, raw.q)) || C().inferConcept(raw.q, topicId);
    var concept = matched || C().defaultConceptFor(topicId);
    var q = {
      id: 'lb:' + topicId + ':' + index,
      kind: raw.type === 'tf' ? 'tf' : 'mcq',
      tier: TIER_FROM_DIFFICULTY[raw.difficulty] || 2,
      topic: topicId,
      concepts: concept ? [concept] : [],
      prompt: raw.q,
      options: raw.options,
      answer: raw.correct,
      /* Optional: the id of a molecules.js / question-molecules.js record to
         draw above the stem. An exam draws the structure and asks about it;
         a bank question that says "the compound shown" needs the compound to
         actually be shown, and this is the only thing carrying it from the
         bank file through to session-runner.js. Absent on most questions. */
      molecule: raw.molecule,
      source: 'legacy',
      legacy: true,
      /* Vocabulary and trivia. Still worth asking — knowing that saponification
         is base-promoted ester hydrolysis is useful — but it is not evidence
         about any concept, so nothing is recorded for it. */
      recall: recall,
      /* True when nothing matched and the concept is only the topic default.
         The question is still filed under it (drills and review need a home
         for it), but no page names it to the student as "the idea this
         question turns on": the audit found that line wrong about half the
         time when it came from the default. */
      conceptFallback: !matched || recall
    };

    /* `why` reads through to the explanations file instead of being copied in.

       The explanations are fetched separately and land after the core bank
       (assets/bank-loader.js), so a question can be normalized — and even
       answered — before they arrive. Copying raw.why here would freeze in
       whatever was available at that moment, leaving any question normalized
       during the gap permanently without an explanation. A getter resolves at
       display time instead, so the gap closes itself.

       Defined non-enumerably on purpose: several places copy a question with
       `for (var k in q)`, and a getter that copied as a getter would carry a
       live reference into an object meant to be a snapshot. */
    Object.defineProperty(q, 'why', {
      enumerable: false,
      configurable: true,
      get: function(){
        var all = window.OchemPracticeWhy;
        var list = all && all[topicId];
        var text = list && list[index];
        return text || '';
      }
    });
    return q;
  }

  /* The pool is always the whole bank. Without Premium, a question past the
     free chapters can only be SERVED while today's allowance lasts
     (ochem-premium.js); that is applied where questions are picked, by
     open() below, never here — flags, exams and history still find every
     question by id. */
  function build(){
    if(POOL) return;
    POOL = [];
    (window.OchemInteractiveBank ? window.OchemInteractiveBank.ALL : []).forEach(function(q){
      var copy = {};
      for(var k in q){ if(Object.prototype.hasOwnProperty.call(q, k)) copy[k] = q[k]; }
      copy.source = 'interactive';
      if(!copy.concepts || !copy.concepts.length){
        var d = C().defaultConceptFor(copy.topic);
        copy.concepts = d ? [d] : [];
      }
      POOL.push(copy);
    });
    var legacy = window.OchemPracticeBank || {};
    Object.keys(legacy).forEach(function(topicId){
      legacy[topicId].forEach(function(raw, i){ POOL.push(normalizeLegacy(topicId, raw, i)); });
    });

    BY_CONCEPT = {};
    BY_TOPIC = {};
    BY_ID = {};
    POOL.forEach(function(q){
      (q.concepts || []).forEach(function(c){ (BY_CONCEPT[c] = BY_CONCEPT[c] || []).push(q); });
      (BY_TOPIC[q.topic] = BY_TOPIC[q.topic] || []).push(q);
      BY_ID[q.id] = q;
    });
  }

  /* Drop the built pool so the next call rebuilds it.

     The legacy bank arrives over the network now (assets/bank-loader.js), so
     it is possible for something to call build() before it lands. That would
     cache a pool holding only the interactive questions — and because build()
     short-circuits on a non-null POOL, it would stay that way for the life of
     the page. The loader calls this once the bank is in, which makes the
     ordering irrelevant instead of something every caller has to get right. */
  function invalidate(){
    POOL = null;
    BY_CONCEPT = null;
    BY_TOPIC = null;
    BY_ID = null;
  }

  function all(){ build(); return POOL; }

  /* Keeps the questions that may be served right now. Without Premium, once
     today's allowance is spent, that is the free chapters' questions only.
     `record` notes when the allowance removed something, so the session
     runner can show the limit instead of just ending; the note lasts until
     resetLimited(), which the runner calls per session. */
  var limitedHit = false;
  function openOnly(list, record){
    var G = window.OchemPremium;
    if(!G || !G.limitReached()) return list;
    var kept = list.filter(function(q){ return !G.topicLocked(q.topic); });
    if(record !== false && kept.length < list.length) limitedHit = true;
    return kept;
  }
  function resetLimited(){ limitedHit = false; }
  function wasLimited(){ return limitedHit; }
  /* One question by id. Flags store ids, not questions, so anything that
     wants to show a flagged question's prompt has to come back through
     here. */
  function byId(id){ build(); return BY_ID[id] || null; }
  function primaryConcept(q){ return (q.concepts && q.concepts[0]) || C().defaultConceptFor(q.topic); }
  function isInteractive(q){ return q.kind !== 'mcq' && q.kind !== 'tf'; }

  /* ---- scoring -------------------------------------------------------- */

  /* `ctx` carries the session's short-term memory (what was just asked) plus
     cached long-term state (mastery profiles, the mistake list, the seen log)
     so scoring a 2000-question pool doesn't hit localStorage 2000 times. */
  function makeContext(session){
    var profiles = {};
    M().allProfiles().forEach(function(p){ profiles[p.id] = p; });
    var mistakes = {};
    M().mistakes({ limit: 200 }).forEach(function(m){ mistakes[m.qid] = m; });
    return {
      profiles: profiles,
      mistakes: mistakes,
      seen: readSeen(),
      recentTopics: (session && session.recentTopics) || [],
      recentConcepts: (session && session.recentConcepts) || [],
      recentKinds: (session && session.recentKinds) || [],
      askedIds: (session && session.askedIds) || []
    };
  }

  // Multiplier for "how recently did we serve something like this": index -1
  // (not in the window) is free, index 0 is the harshest.
  function recencyPenalty(idx, scale){
    return idx === -1 ? 1 : (scale[idx] === undefined ? scale[scale.length - 1] : scale[idx]);
  }

  function score(q, ctx){
    var cid = primaryConcept(q);
    var p = ctx.profiles[cid];
    if(!p) return 0;

    var s = M().needScore(p);

    // Difficulty matched to where this student actually is on this concept.
    var target = p.strength === null ? 1 : (p.strength < 0.45 ? 1 : p.strength < 0.70 ? 2 : p.strength < 0.88 ? 3 : 4);
    s *= 1 / (1 + 0.9 * Math.abs((q.tier || 2) - target));

    // Format: prefer the richer question types, and prefer questions whose
    // wrong answers will actually produce a diagnosis worth reading.
    if(isInteractive(q)) s *= 1.5;
    if(q.diag) s *= 1.25;

    // Previously missed and not yet redeemed — the core of spaced review.
    var miss = ctx.mistakes[q.id];
    if(miss){
      var ageDays = (Date.now() - miss.ts) / DAY;
      s *= ageDays >= 1 ? 1.9 : 1.2;   // give it a day before re-serving
    }

    // Interleaving. The penalty decays with distance rather than being a flat
    // "was it the last one", because chasing a single weak concept otherwise
    // produces four questions on it in five — technically optimal for that
    // concept, and a miserable session.
    s *= recencyPenalty(ctx.recentTopics.indexOf(q.topic), [0.3, 0.55, 0.75, 0.88]);
    s *= recencyPenalty(ctx.recentConcepts.indexOf(cid), [0.35, 0.6, 0.78, 0.9]);

    // Format rotation. The spec for this page is explicitly that practice
    // should not lean on multiple choice, but the legacy bank outnumbers the
    // interactive one 25:1 — so without an escalating nudge, a run of
    // multiple-choice questions is the statistically likely outcome even
    // with the flat bonus above.
    if(ctx.recentKinds[0] === q.kind) s *= 0.7;
    var plainRun = 0;
    for(var i=0;i<ctx.recentKinds.length;i++){
      if(ctx.recentKinds[i] === 'mcq' || ctx.recentKinds[i] === 'tf') plainRun++;
      else break;
    }
    if(plainRun >= 2) s *= isInteractive(q) ? (1 + 0.5 * plainRun) : 0.6;

    // Rotation: something answered last week is fair game; something answered
    // an hour ago is not.
    var seenAt = ctx.seen[q.id];
    if(seenAt){
      var d = (Date.now() - seenAt) / DAY;
      s *= d < 0.5 ? 0.15 : d < 3 ? 0.5 : d < 10 ? 0.85 : 1;
    } else {
      s *= 1.15;   // mild preference for questions never served
    }

    return s;
  }

  // Weighted sample from the best candidates. Taking the argmax would make
  // the engine deterministic and repetitive; sampling the top slice keeps it
  // adaptive without being predictable.
  function sampleTop(scored, topN){
    if(!scored.length) return null;
    scored.sort(function(a,b){ return b.s - a.s; });
    var slice = scored.slice(0, topN || 10).filter(function(x){ return x.s > 0; });
    if(!slice.length) return scored[0].q;
    var total = slice.reduce(function(a,x){ return a + x.s; }, 0);
    var r = Math.random() * total;
    for(var i=0;i<slice.length;i++){ r -= slice[i].s; if(r <= 0) return slice[i].q; }
    return slice[0].q;
  }

  /* ---- filters -------------------------------------------------------- */

  function poolFor(plan){
    build();
    var pool = POOL;
    if(plan.topic) pool = pool.filter(function(q){ return q.topic === plan.topic; });
    // Practice v2 (docs/course-redesign-r4.md decision 5): the chapters the panel picked, as their topics.
    if(plan.topics) pool = pool.filter(function(q){ return plan.topics.indexOf(q.topic) !== -1; });
    // An empty concept/qid list is a real, meaningful filter — "nothing is
    // due" must yield an empty pool, not silently fall through to every
    // question in the bank. Hence the `!== undefined` rather than a
    // truthiness check on length.
    if(plan.concepts !== undefined){
      pool = pool.filter(function(q){
        return (q.concepts || []).some(function(c){ return plan.concepts.indexOf(c) !== -1; });
      });
    }
    if(plan.qids !== undefined){
      pool = pool.filter(function(q){ return plan.qids.indexOf(q.id) !== -1; });
    }
    if(plan.tiers && plan.tiers.length){
      pool = pool.filter(function(q){ return plan.tiers.indexOf(q.tier || 2) !== -1; });
    }
    if(plan.interactiveOnly) pool = pool.filter(isInteractive);
    if(plan.maxTopicIndex !== undefined) pool = pool.filter(function(q){ return topicIndex(q.topic) <= plan.maxTopicIndex; });
    return openOnly(pool);
  }

  /* "Every chapter" from the Practice panel (owner 2026-12-23): it mixes chapters. A first set takes no more than two
     questions from any chapter, each from one not asked yet while there is one, so it finds where to start; later sets
     let the scoring lean to weak concepts under the same kind of cap. */
  function chapterIndex(topic){
    var at = -1;
    CU().MODULES.some(function(m, i){ if(m.topics.some(function(t){ return t.id === topic; })){ at = i; return true; } return false; });
    return at;
  }
  function spreadPool(plan, session, pool){
    var ch = {}, used = {}, by = {};
    function of(t){ return ch[t] === undefined ? (ch[t] = chapterIndex(t)) : ch[t]; }
    session.askedIds.forEach(function(id){ var q = byId(id); if(q) used[of(q.topic)] = (used[of(q.topic)] || 0) + 1; });
    pool.forEach(function(q){ var c = of(q.topic); (by[c] = by[c] || []).push(q); });
    var all = Object.keys(by), cap = Math.max(2, Math.ceil((plan.count || 10) / Math.max(1, CU().MODULES.length)) + (plan.first ? 0 : 1));
    var open = all.filter(function(c){ return (used[c] || 0) < cap; });
    if(!open.length) return pool;
    if(plan.first){
      var low = Math.min.apply(null, open.map(function(c){ return used[c] || 0; }));
      open = open.filter(function(c){ return (used[c] || 0) === low; });
      return by[open[Math.floor(Math.random() * open.length)]];
    }
    return open.reduce(function(l, c){ return l.concat(by[c]); }, []);
  }
  // Turns an adaptive plan into the one above; `first` until there is an answer to go on.
  function spread(plan){ delete plan.maxTopicIndex; plan.spread = true; plan.first = !M().overall(); return plan; }

  /* The one call the session runner makes between questions. Returns the
     single best next question given everything known so far, or null when the
     filtered pool is exhausted. */
  function next(plan, session){
    var pool = poolFor(plan).filter(function(q){ return session.askedIds.indexOf(q.id) === -1; });
    if(!pool.length) return null;
    if(plan.spread) pool = spreadPool(plan, session, pool);

    // 'cumulative' deliberately turns the adaptivity down: it's the "give me
    // a spread across everything I've finished" mode, and it should feel
    // different from adaptive rather than being a relabelled copy of it. It
    // is the only mode that mixes topics on purpose; makePlan bounds it to
    // the last completed topic.
    if(plan.mode === 'cumulative'){
      var byTopic = {};
      pool.forEach(function(q){ (byTopic[q.topic] = byTopic[q.topic] || []).push(q); });
      var topics = Object.keys(byTopic).filter(function(t){ return t !== session.recentTopics[0]; });
      if(!topics.length) topics = Object.keys(byTopic);
      var t = topics[Math.floor(Math.random() * topics.length)];
      var bucket = byTopic[t];

      /* Topic choice stays random — that spread is what the mode means. But
         the pick WITHIN a topic is weighted, because the pool is about 96%
         legacy multiple choice: drawing uniformly served 40 questions in a
         row without a single one you could click, which is the exact
         complaint this bank exists to answer. Turning the adaptivity down
         should relax which CONCEPT gets asked about, not flatten every
         question back into four sentences to choose between. */
      var seenNow = readSeen();
      var weights = bucket.map(function(q){
        var w = 1;
        if(isInteractive(q)) w *= 9;                       // ~4% of the pool, so this is what makes them visible
        else if(q.diag) w *= 2.5;                          // authored diagnosis, even as an mcq
        if(q.kind === session.recentKinds[0]) w *= 0.6;    // don't repeat the format back to back
        if(seenNow[q.id]) w *= 0.7;
        return w;
      });
      var total = weights.reduce(function(a, b){ return a + b; }, 0);
      var roll = Math.random() * total;
      for(var i = 0; i < bucket.length; i++){
        roll -= weights[i];
        if(roll <= 0) return bucket[i];
      }
      return bucket[bucket.length - 1];
    }

    var ctx = makeContext(session);
    var scored = pool.map(function(q){ return { q: q, s: score(q, ctx) }; });
    return sampleTop(scored, 12);
  }

  /* After a miss has been explained, serve a *different* question on the same
     concept at the same tier or one below — "now show me you can apply the
     correction". Prefers a different question format so it tests the idea
     rather than the memory of the last card.

     `maxTopic` is the missed question's own topic, and nothing past it is
     eligible: a concept's questions span the whole course, so without it a
     miss in curved arrows could be "checked" with a carboxylic-acid question.
     No candidate means no check, which the runner already handles. */
  function checkQuestion(conceptId, tier, excludeIds, lastKind, maxTopic){
    build();
    var max = maxTopic ? topicIndex(maxTopic) : Infinity;
    var candidates = openOnly((BY_CONCEPT[conceptId] || []).filter(function(q){
      return excludeIds.indexOf(q.id) === -1 && (q.tier || 2) <= Math.max(1, tier) &&
        topicIndex(q.topic) <= max;
    }), false);
    if(!candidates.length) return null;
    var seen = readSeen();
    candidates.sort(function(a, b){
      function rank(q){
        var r = 0;
        if((q.tier || 2) === Math.max(1, tier)) r += 3;      // same difficulty first
        if(q.kind !== lastKind) r += 2;                       // different format
        if(q.diag) r += 2;                                    // will diagnose if missed too
        if(isInteractive(q)) r += 1;
        if(!seen[q.id]) r += 1;
        return r + Math.random();                             // break ties randomly
      }
      return rank(b) - rank(a);
    });
    return candidates[0];
  }

  /* ---- spaced review -------------------------------------------------

     Review is a different product from practice and this is where that
     difference is implemented, not in the UI.

     Practice asks "what would teach the most right now" and never runs out.
     Review asks "what is closest to being forgotten", takes a capped batch
     of it, and ends. The queue is finite by construction: only concepts you
     have already met, only ones that are due, ordered by how overdue, minus
     leeches, capped at whatever is left of today's budget. */

  function reviewQueue(){
    build();
    var leechIds = M().leeches().map(function(p){ return p.id; });
    var reach = frontierIndex();
    // Due, already-met concepts, most overdue first. Weakness is deliberately
    // NOT part of this ordering — that is practice's question.
    var due = M().due().filter(function(p){
      return leechIds.indexOf(p.id) === -1 && reachable(p.id, reach);
    });
    var budget = M().reviewsRemainingToday();
    return {
      today: due.slice(0, budget),
      dueTotal: due.length,
      deferred: Math.max(0, due.length - budget),
      budget: budget,
      capReached: budget === 0 && due.length > 0,
      leeches: M().leeches().filter(function(p){ return (BY_CONCEPT[p.id] || []).length > 0; })
    };
  }

  /* Pick the question to review a concept with. Two rules that adaptive
     selection does not have:

     1. Hold the difficulty. `tier` comes from the highest tier the student
        has actually answered correctly on this concept (mastery.reachedTier),
        and questions above it are excluded. Review checks retention; it does
        not promote.
     2. Move it somewhere else. A concept is worth spacing because it should
        transfer, so a question from a DIFFERENT topic than where it was last
        seen is strongly preferred — resonance coming back inside an acidity
        problem, not the same card again. */
  function reviewQuestion(conceptId, tier, excludeIds, avoidTopics){
    build();
    var seen = readSeen();
    var avoid = avoidTopics || [];
    // "Somewhere else" still means somewhere the student has already been.
    var reach = frontierIndex();
    var own = openOnly((BY_CONCEPT[conceptId] || []).filter(function(q){ return topicIndex(q.topic) <= reach; }));
    var candidates = own.filter(function(q){
      return excludeIds.indexOf(q.id) === -1 && (q.tier || 2) <= tier;
    });
    if(!candidates.length){
      /* Nothing at or below the reached tier — possible when every question
         tagged with this concept is a harder one. Fall back to the LOWEST
         tier that exists and only that tier: taking "the easiest few" would
         quietly let a challenge question into a review session, which is
         exactly the promotion Review is supposed not to do. */
      var rest = own.filter(function(q){
        return excludeIds.indexOf(q.id) === -1;
      });
      if(!rest.length) return null;
      var lowest = rest.reduce(function(m, q){ return Math.min(m, q.tier || 2); }, 9);
      candidates = rest.filter(function(q){ return (q.tier || 2) === lowest; });
    }
    if(!candidates.length) return null;

    var scored = candidates.map(function(q){
      var s = 1;
      if((q.tier || 2) === tier) s *= 1.6;                 // hold the difficulty
      if(avoid.indexOf(q.topic) === -1) s *= 1.8;          // somewhere else
      if(isInteractive(q)) s *= 1.4;
      if(q.diag) s *= 1.2;
      var at = seen[q.id];
      if(at){
        var d = (Date.now() - at) / DAY;
        s *= d < 1 ? 0.2 : d < 5 ? 0.6 : d < 14 ? 0.9 : 1.1;
      } else {
        s *= 1.3;
      }
      return { q: q, s: s };
    });
    return sampleTop(scored, 6);
  }

  /* ---- plans ---------------------------------------------------------- */

  function planLabel(plan){
    switch(plan.mode){
      case 'adaptive': return window.OchemMastery && window.OchemMastery.overall && !window.OchemMastery.overall() ? 'Diagnostic' : 'Adaptive practice';
      case 'weak':     return 'Targeted: ' + (plan.conceptTitle || 'your weak spots');
      case 'mistakes': return 'Review your mistakes';
      case 'flagged':  return 'Flagged questions';
      case 'topic':    return 'Topic drill';
      case 'quick':    return 'Quick session';
      case 'cumulative': return 'Cumulative review';
      case 'path':     return 'Continue your path';
      default:         return 'Practice';
    }
  }

  // Target concepts plus their direct prerequisites, weakest first, capped so
  // a "targeted" session stays recognisably targeted.
  function withPrerequisites(conceptIds){
    var out = conceptIds.slice();
    conceptIds.forEach(function(id){
      var c = C().get(id);
      (c && c.dependsOn ? c.dependsOn : []).forEach(function(dep){
        if(out.indexOf(dep) === -1) out.push(dep);
      });
    });
    if(out.length <= conceptIds.length + 2) return out;
    var extras = out.slice(conceptIds.length).sort(function(a, b){
      return M().needScore(M().profile(b)) - M().needScore(M().profile(a));
    });
    return conceptIds.concat(extras.slice(0, 2));
  }

  function makePlan(mode, opts){
    opts = opts || {};
    if(mode === 'mixed') mode = 'cumulative';   // its old name; ?mode=mixed links still work
    var plan = { mode: mode, count: opts.count || 10 };
    switch(mode){
      case 'weak':
        plan.concepts = opts.concepts || M().weakest(3).map(function(p){ return p.id; });
        // Pull in each target's prerequisites. Two reasons: a drill confined
        // to one concept serves the same handful of topics over and over,
        // and the prerequisite is frequently where the actual gap is — if
        // you can't push an arrow you may not have resonance solid either.
        plan.concepts = withPrerequisites(plan.concepts);
        plan.conceptTitle = opts.conceptTitle;
        break;
      case 'mistakes':
        plan.qids = M().mistakes({ limit: 40 }).map(function(m){ return m.qid; });
        break;
      /* Flags are a bookmark the student set by hand, so this mode serves
         exactly what they flagged and nothing near it — no prerequisites
         pulled in, no adaptive substitution. The session is as long as the
         flag list unless a shorter count is asked for. */
      case 'flagged':
        plan.qids = opts.qids || (window.OchemFlags ? window.OchemFlags.list() : []);
        plan.count = opts.count || Math.max(1, plan.qids.length);
        break;
      case 'topic':
        plan.topic = opts.topic;
        break;
      case 'quick':
        plan.count = opts.count || 5;
        break;
      case 'path':
        plan.topic = opts.topic;
        plan.concepts = opts.concepts;
        break;
    }
    /* Nothing is served from a topic the student has not reached. Topic and
       path are one topic already, and mistakes and flagged replay questions
       already seen, so they need no bound. Cumulative review stops at the
       last topic completed rather than the one in progress. */
    if(mode === 'cumulative') plan.maxTopicIndex = completedIndex();
    else if(mode === 'adaptive' || mode === 'quick' || mode === 'weak') plan.maxTopicIndex = frontierIndex();
    if(opts.tiers) plan.tiers = opts.tiers;
    plan.label = planLabel(plan);
    return plan;
  }

  /* How many questions a plan can actually serve. The UI needs this so it
     never offers "8 targeted questions" and then runs dry at 3. */
  function availableCount(plan){
    return poolFor(plan).length;
  }

  /* ---- recommendations ------------------------------------------------ */

  // Next topic in the curriculum the student hasn't finished a lesson run on.
  function nextPathTopic(){
    var mods = CU().MODULES;
    for(var i=0;i<mods.length;i++){
      for(var j=0;j<mods[i].topics.length;j++){
        var t = mods[i].topics[j];
        if(CU().hasLesson(t) && CU().topicMastery(t.id) === null) return { topic: t, module: mods[i] };
      }
    }
    return null;
  }

  /* ---- how far the student has got ------------------------------------

     Positions in curriculum order. A topic the curriculum does not list is
     never counted as reached. */
  var TOPIC_INDEX = null;
  function topicIndex(id){
    if(!TOPIC_INDEX){
      TOPIC_INDEX = {};
      var i = 0;
      CU().MODULES.forEach(function(m){ m.topics.forEach(function(t){ TOPIC_INDEX[t.id] = i++; }); });
    }
    return Object.prototype.hasOwnProperty.call(TOPIC_INDEX, id) ? TOPIC_INDEX[id] : Infinity;
  }
  // Highest-placed topic with a completed lesson run, or -1.
  function lastCompletedIndex(){
    var best = -1;
    CU().MODULES.forEach(function(m){ m.topics.forEach(function(t){
      if(CU().topicMastery(t.id) !== null) best = Math.max(best, topicIndex(t.id));
    }); });
    return best;
  }
  /* The frontier: everything up to and including the next unfinished lesson,
     which the student may practise while they are on it. A lesson finished
     out of order counts as reached too, so the bound never falls below it. */
  function frontierIndex(){
    var p = nextPathTopic();
    return Math.max(p ? topicIndex(p.topic.id) : Infinity, lastCompletedIndex());
  }
  // Cumulative review's bound: the last completed topic, or the frontier
  // while nothing is completed, so a new student still gets questions.
  function completedIndex(){
    var c = lastCompletedIndex();
    return c >= 0 ? c : frontierIndex();
  }
  function reachable(conceptId, reach){
    return (BY_CONCEPT[conceptId] || []).some(function(q){ return topicIndex(q.topic) <= reach; });
  }

  /* The "Recommended for you" block. Returns an ordered list of concrete,
     startable recommendations, each with a plan attached — never generic
     advice. The first entry is the default the page leads with.

     The honest-claim rule: a recommendation that names a weakness ("you're
     struggling with anti-periplanar geometry") only appears when the mastery
     engine has enough attempts to defend it. With no history at all, the lead
     recommendation is a short diagnostic instead, which is the truthful
     version of "we don't know you yet". */
  function recommendations(){
    build();
    var out = [];
    var overall = M().overall();
    var weak = M().weakest(4);
    var reachDue = frontierIndex();
    var dueList = M().due(50).filter(function(p){ return reachable(p.id, reachDue); });
    var missed = M().mistakes({ limit: 50 });

    if(!overall || overall.touched < 4){
      out.push({
        key: 'diagnostic',
        headline: 'Start with a short diagnostic',
        detail: 'Eight mixed questions across the topics you\'ve unlocked, so the engine can find your level. After this, practice gets targeted.',
        cta: 'Start diagnostic',
        plan: makePlan('adaptive', { count: 8 })
      });
    }

    /* A leech — something missed four or more times and still under 45% — is
       not a drilling problem. Recommending eight more questions on it, while
       Review has deliberately pulled it out of the queue for the same reason,
       would have the two pages contradicting each other. Send them to the
       lesson instead. */
    var leech = M().leeches()[0];
    if(leech){
      var lessonTopic = C().lessonTopicFor(leech.id);
      out.push({
        key: 'leech',
        // phrase() not title(): "Meso compounds is not sticking" reads wrong,
        // and singular/plural concept titles make agreement unfixable.
        headline: 'You keep missing ' + C().phrase(leech.id),
        detail: 'You have missed this ' + (leech.attempts - leech.correct) + ' times out of ' +
          leech.attempts + '. Another question would just be the next wrong answer — this one needs the ' +
          'lesson again, not more drilling. It is out of your review queue until you go back to it.',
        cta: lessonTopic ? 'Re-read ' + lessonTopic.title : 'See your mastery map',
        href: lessonTopic ? lessonTopic.href : 'dashboard.html'
      });
    }

    // Weakest concept that is still worth drilling (leeches excluded above)
    // and that has questions in a topic the student has reached.
    var reach = frontierIndex();
    weak = weak.filter(function(p){ return !M().isLeech(p) && reachable(p.id, reach); });
    if(weak.length){
      var w = weak[0];
      var prereqs = M().weakPrerequisites(w.id);
      var count = Math.min(8, Math.max(4, availableCount(makePlan('weak', { concepts: [w.id] }))));
      var detail = 'You\'re at ' + Math.round(w.strength * 100) + '% on this across ' + w.attempts +
        ' question' + (w.attempts === 1 ? '' : 's') + '. ' + count + ' targeted questions should move it.';
      if(prereqs.length){
        detail += ' Heads up: ' + C().phrase(prereqs[0].id) +
          ' is shaky too, and this builds on it — expect some of those mixed in.';
      }
      // "...with IR functional groups in IR" reads like a bug, so the topic
      // is only named when it adds something the concept title doesn't.
      var where = '';
      var home = (w.concept.topics || []).filter(function(t){ return topicIndex(t) <= reach; })[0];
      if(home){
        var tt = topicTitle(home);
        if(w.concept.title.toLowerCase().indexOf(tt.toLowerCase()) === -1 &&
           tt.toLowerCase().indexOf(w.concept.title.toLowerCase()) === -1){
          where = ' in ' + tt;
        }
      }
      out.push({
        key: 'weak',
        headline: 'You\'re struggling with ' + C().phrase(w.id) + where,
        detail: detail,
        cta: 'Practice ' + count + ' targeted questions',
        concept: w,
        plan: makePlan('weak', {
          concepts: prereqs.length ? [w.id, prereqs[0].id] : [w.id],
          conceptTitle: w.concept.title, count: count
        })
      });
    }

    if(dueList.length >= 3){
      // Points at Review rather than starting a session here. Review's queue
      // is finite, capped per day and ordered by overdueness — different
      // rules from an adaptive session, and it owns them.
      var batch = Math.min(M().reviewsRemainingToday(), dueList.length);
      out.push({
        key: 'due',
        headline: dueList.length + ' concept' + (dueList.length === 1 ? '' : 's') + ' due for review',
        detail: batch
          ? 'Spaced repetition: these came up earlier and are scheduled to resurface now — inside new problems, not as the same card again. Review takes ' + batch + ' of them and stops.'
          : 'You have already done today\'s review batch. These are queued for tomorrow.',
        cta: batch ? 'Go to Review' : 'See the queue',
        href: 'review.html'
      });
    }

    if(missed.length >= 3){
      out.push({
        key: 'mistakes',
        headline: 'Redo ' + missed.length + ' question' + (missed.length === 1 ? '' : 's') + ' you missed',
        detail: 'Questions you got wrong and haven\'t answered correctly since. Getting one right retires it from this list.',
        cta: 'Review mistakes',
        plan: makePlan('mistakes', { count: Math.min(10, missed.length) })
      });
    }

    // There must always be a startable session at the top of the page. When
    // nothing specific is wrong — a student who is up to date and has missed
    // nothing — adaptive practice IS the recommendation, and saying so beats
    // an empty panel.
    /* There must always be something actionable at the top of the page. A due
       queue counts even though it hands off to Review — it is a concrete next
       step, and when one exists it should lead, because clearing the daily
       queue comes before open-ended practice. Only when nothing at all is
       pending does adaptive practice become the headline. */
    var hasAction = out.some(function(r){ return r.plan || r.key === 'due' || r.key === 'leech'; });
    if(!hasAction){
      out.unshift({
        key: 'adaptive',
        headline: overall ? 'You\'re on top of your review queue' : 'Adaptive practice',
        detail: overall
          ? 'Nothing is due and you have no outstanding mistakes, so the engine will keep pushing your difficulty up where you\'re solid and fill gaps where you\'re thin.'
          : 'The engine picks each question from your mastery profile as you go.',
        cta: 'Practice 10 questions',
        plan: makePlan('adaptive', { count: 10 })
      });
    }

    var path = nextPathTopic();
    if(path){
      out.push({
        key: 'path',
        headline: 'Next in your path: ' + path.topic.title,
        detail: 'Finish the lesson first; its questions are waiting.',
        cta: 'Go to the lesson',
        href: path.topic.href,
        plan: makePlan('topic', { topic: path.topic.id, count: 8 })
      });
    }

    return out;
  }

  function topicTitle(topicId){
    var t = CU().findTopic(topicId);
    return t ? t.title : topicId;
  }

  /* Topics that have questions, grouped by module — for the topic picker. */
  function topicsWithQuestions(){
    build();
    return CU().MODULES.map(function(mod){
      return {
        title: mod.title,
        topics: mod.topics.filter(function(t){ return (BY_TOPIC[t.id] || []).length > 0; })
      };
    }).filter(function(m){ return m.topics.length; });
  }

  function stats(){
    build();
    var interactive = POOL.filter(isInteractive).length;
    return { total: POOL.length, interactive: interactive, topics: Object.keys(BY_TOPIC).length };
  }

  window.OchemQuestionEngine = {
    all: all,
    byId: byId,
    next: next,
    checkQuestion: checkQuestion,
    makePlan: makePlan,
    spread: spread,
    availableCount: availableCount,
    recommendations: recommendations,
    topicsWithQuestions: topicsWithQuestions,
    reviewQueue: reviewQueue,
    reviewQuestion: reviewQuestion,
    primaryConcept: primaryConcept,
    isInteractive: isInteractive,
    markSeen: markSeen,
    topicTitle: topicTitle,
    stats: stats,
    invalidate: invalidate,
    resetLimited: resetLimited,
    wasLimited: wasLimited
  };
})();
