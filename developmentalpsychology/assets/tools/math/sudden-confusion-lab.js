/* Sudden Confusion Lab model: DvpMath.suddenConfusionLab (docs/tools-v2-sudden-confusion-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/developmentalpsychology-tool-checks/sudden-confusion-lab.mjs) and
   the test run this code.

   Two years on one road, in LAST + 1 stops: 0 to WEEKS by month, WEEKS to HOURS by week, HOURS to LAST every two hours (three days,
   Monday 8 am to Thursday 8 am, which is now).
     clock(i)      { part: 'month' | 'week' | 'hour', days (before now), hour, day, text, season }
     state(P, i)   { att, mem, mood (0 to 100, a sketch, never shown as numbers), wake (-1 drowsy, 0 calm, 1 restless), asleep, place, sudden, hit }
     P             { slow: { mem, att, from }, sudden: { at, depth, style, place }, low: { from, depth } }: any mix; none is the usual person
     course(P)     'none' | 'dementia' | 'delirium' | 'both' | 'low'
     says(s), line(P, i, who), generate(r, type), check(p, answer). Types: TYPES.
   The curves are drawn by hand to follow the published descriptions, they are not measurements: delirium begins within hours to days,
   swings within a day, is often worse at night and hits attention (Merck Manual, Delirium, 2025); dementia creeps over months to years
   and hits memory first; depression sets in over weeks, with "I don't know" answers (Geriatric Depression and Cognitive Impairment, 2021). */
(function(G){
  'use strict';
  var M = G.DvpMath;
  if(!M) return;
  var WEEKS = 21, HOURS = 33, LAST = 69, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function hourText(h){ return h === 0 ? 'midnight' : h === 12 ? 'noon' : (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); }

  function clock(i){
    var x = clamp(i, 0, LAST), days, o;
    if(x < WEEKS){ var m = 24 - x; o = { part: 'month', days: 91 + (m - 3) * (730 - 91) / 21, hour: 14, day: -1 }; m = Math.round(m); o.text = m === 24 ? '2 years ago' : m === 12 ? '1 year ago' : m + ' months ago'; }
    else if(x < HOURS){ days = 91 - (x - WEEKS) * 88 / 12; o = { part: 'week', days: days, hour: 14, day: -1, text: days > 13.5 ? Math.round(days / 7) + ' weeks ago' : Math.round(days) + ' days ago' }; }
    else { var h = (x - HOURS) * 2, H = 8 + h; o = { part: 'hour', days: 3 - h / 24, hour: H % 24, day: Math.floor(H / 24), h: h }; o.text = x >= LAST ? 'Now, Thursday, 8 am' : DAYS[o.day] + ', ' + hourText(Math.round(o.hour) % 24); }
    // October now, so October two years ago as well: 0 January to 11 December
    o.season = ((9.5 - o.days / 30.4) % 12 + 36) % 12; return o;
  }
  /* 1 at 2 am, 0 at 2 pm */
  function night(hour){ return (1 + Math.cos((hour - 2) / 12 * Math.PI)) / 2; }
  var USUAL = { att: 92, mem: 86, mood: 82 };

  function state(P, i){
    var c = clock(i), s = { att: USUAL.att, mem: USUAL.mem, mood: USUAL.mood, wake: 0, asleep: false, bed: false, place: 'home', sudden: 0, hit: 0, clock: c }, t;
    if(P.slow){ t = clamp((P.slow.from * 30.4 - c.days) / (P.slow.from * 30.4), 0, 1); s.mem -= P.slow.mem * t; s.att -= P.slow.att * t; s.mood -= 8 * t; }
    if(P.low){ t = ease((P.low.from * 7 - c.days) / (P.low.from * 7 * 0.6)); s.mood -= P.low.depth * t; s.att -= 16 * t; s.mem -= 20 * t; if(c.part === 'hour') s.att -= 5 * t * clamp((13 - c.hour) / 6, 0, 1); }
    if(P.sudden){
      if(c.part === 'hour' && P.sudden.place === 'ward') s.place = 'ward';
      if(c.part === 'hour' && c.h > P.sudden.at){
        t = ease((c.h - P.sudden.at) / 8); var f = t * (0.26 + 0.74 * night(c.hour)); s.sudden = t; s.hit = f;
        s.att = Math.max(8, s.att - P.sudden.depth * f); s.mem = Math.min(s.mem, Math.max(8, s.mem - P.sudden.depth * 0.9 * f)); s.mood -= 26 * f;
        s.wake = (P.sudden.style === 'restless' ? 1 : -1) * clamp(f * 1.35, 0, 1);
      }
    }
    if(c.part === 'hour' && s.sudden < 0.15){ var h = c.hour; s.asleep = h >= 22 || h < (P.low && P.low.depth > 20 ? 4 : 6); }
    if(s.asleep || s.sudden > 0.3 || s.place === 'ward') s.bed = true;
    return s;
  }
  function course(P){ return P.sudden ? (P.slow ? 'both' : 'delirium') : P.slow ? 'dementia' : P.low ? 'low' : 'none'; }
  /* words for a height: what a visitor would notice */
  function level(v){ return v >= 70 ? 2 : v >= 46 ? 1 : 0; }

  var CASES = {
    slow: { label: 'Slow decline', short: 'Slow', slow: { mem: 58, att: 14, from: 23 } },
    quiet: { label: 'Quiet, after surgery', short: 'Quiet', sudden: { at: 10, depth: 72, style: 'quiet', place: 'ward', why: 'for a hip operation' } },
    restless: { label: 'Restless at night', short: 'Restless', sudden: { at: 8, depth: 72, style: 'restless', place: 'ward', why: 'with a lung infection' } },
    both: { label: 'Both at once', short: 'Both', slow: { mem: 40, att: 9, from: 23 }, sudden: { at: 12, depth: 66, style: 'quiet', place: 'ward', why: 'with a bladder infection' } },
    low: { label: 'Low mood after a loss', short: 'Low mood', low: { from: 10, depth: 56 } }
  }, ORDER = ['slow', 'quiet', 'restless', 'both', 'low'];

  /* ---- what the daughter asks each time, and what he answers */
  var ASK = { att: 'Can you say the months backward?', mem: 'What did we do on Sunday?' };
  function says(s){
    if(s.asleep) return null;
    var a = level(s.att), m = level(s.mem), low = s.mood < 48 && !s.sudden, quiet = s.wake < 0, o = {};
    if(low) o.att = '“It is too much for me.” Then, slowly: “December, November, October …”';
    else if(a === 2) o.att = s.att > 84 ? '“December, November, October, September …”' : '“December … November … October. Yes.”';
    else if(a === 1) o.att = '“December, November … sorry, where was I?”';
    else o.att = quiet ? '“December …” His eyes close.' : '“December? I have to go. They are waiting for me.”';
    if(low) o.mem = '“I don’t know.” After a while: “We had soup at the lake.”';
    else if(s.sudden && a === 0) o.mem = quiet ? 'He looks up, but no answer comes.' : '“Sunday? The train leaves at six.”';
    else o.mem = m === 2 ? '“We walked to the lake and had soup.”' : m === 1 ? '“We went out, I think. Was there soup?”' : '“Did we do something? I don’t think so.”';
    return o;
  }
  function wears(s){ return s.asleep ? 'asleep' : s.wake < -0.62 ? 'hard to keep awake' : s.wake < -0.25 ? 'drowsy' : s.wake > 0.62 ? 'restless and afraid' : s.wake > 0.25 ? 'uneasy' : s.mood < 48 ? 'sad and tired' : s.att >= 70 ? 'awake and calm' : 'losing the thread'; }
  function urgent(P, i){ var s = state(P, i); return s.sudden > 0.3; }

  /* the line under the picture, in plain sentences */
  function line(P, i, who){
    var s = state(P, i), c = s.clock, k = course(P), n = who || 'Anselm', mo = P.slow ? Math.round(P.slow.from - c.days / 30.4) : 0;
    if(s.sudden > 0.3){
      var early = c.h < P.sudden.at + 8, day = c.hour >= 10 && c.hour <= 18, was = P.slow ? 'He was forgetful before, but not like this.' : 'On Monday morning he was himself.', now = '[[now|Sudden and new means medical care now.]]';
      if(day && !early) return 'By day he [[att|follows better]] again, but he is not well: last night he was far worse. This swing within a day is a sign of delirium. ' + now;
      return was + ' Within hours he [[att|' + (level(s.att) ? 'loses the thread' : 'can hardly follow a question') + ']]' + (P.sudden.style === 'quiet' ? ', and he is so quiet that it is easy to miss. ' : s.wake > 0.5 ? ' and wants to get up. ' : '. ') + 'This is delirium. ' + now;
    }
    if(P.sudden && c.part === 'hour') return s.asleep ? 'He is asleep, as he would be on any night.' : 'He is in the hospital ' + P.sudden.why + '. So far he answers [[att|as he always does]]. Go on by a few hours.';
    if(s.asleep) return 'He sleeps through most of the night, as before. ' + (k === 'dementia' ? 'Nothing has changed since yesterday.' : 'Go on to the morning.');
    if(k === 'dementia' || k === 'both'){
      if(mo < 4) return n + ' is as his daughter knows him: he [[att|follows her questions]] and [[mem|remembers Sunday]]. Drag on through the months.';
      if(c.part === 'hour') return 'Morning or evening, he is about the same. He [[att|follows a question]], but [[mem|Sunday is gone]]. This slow course is typical of dementia: see a doctor, and there is time to plan.';
      return 'Over ' + mo + ' months [[mem|recent events]] have slipped away bit by bit. He still [[att|follows a question]]. No single day was the day it began.';
    }
    if(k === 'low'){
      var wk = Math.round(P.low.from - c.days / 7); if(wk < 1) return n + ' is as his daughter knows him: he [[att|follows her questions]] and [[mem|remembers Sunday]]. Drag on to the last weeks.';
      return 'His brother died ' + P.low.from + ' weeks ago, and his [[mood|mood]] has sunk since. He says “I don’t know”, yet with time [[mem|the answer comes]]. This can be depression, which can be treated: see a doctor soon.';
    }
    return n + ' is as his daughter knows him: he [[att|follows her questions]] and [[mem|remembers Sunday]]. Drag on through the months.';
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'course', label: 'Which course is it?' }, { value: 'find', label: 'Find the moment' }, { value: 'sign', label: 'Which sign decides?' }, { value: 'usual', label: 'New or usual?' }, { value: 'quiet', label: 'Spot the quiet one' }, { value: 'report', label: 'What to report' }, { value: 'next', label: 'What to do' }];
  var T0 = 'dementia', NAMES = ['Walter', 'Joseph', 'Emil', 'Harold', 'Amadou', 'Luis', 'Kenji', 'Tomasz', 'Rafael', 'Dev', 'Henrik', 'Samuel'];
  function mix(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function choose(r, right, bad){ var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; }); return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' }; }
  function base(type, r, o){ return mix({ type: type, topic: T0, look: r.int(0, 5), practice: '4', level: 'apply', diff: 2 }, o); }
  var CAUSES = ['a hip operation', 'a lung infection', 'a bladder infection', 'a new sleeping tablet', 'too little to drink in the heat', 'a knee operation', 'a heart operation'];
  function person(r, k){
    var P = {}; if(k === 'dementia') P.slow = { mem: r.int(48, 64), att: r.int(8, 16), from: r.int(16, 23) }; if(k === 'both') P.slow = { mem: r.int(34, 44), att: r.int(6, 10), from: r.int(17, 23) };
    if(k === 'delirium' || k === 'both') P.sudden = { at: 2 * r.int(2, 14), depth: r.int(60, 76), style: r.pick(['quiet', 'quiet', 'restless']), place: 'ward', why: 'with ' + r.pick(CAUSES) };
    if(k === 'low') P.low = { from: r.int(6, 11), depth: r.int(48, 60) }; return P;
  }
  /* for the written cases: at home, begun last night (Wednesday evening), still clear to see now */
  function lastNight(r, P, style){ P.sudden = { at: 58 + 2 * r.int(0, 2), depth: 80, style: style, place: 'home', why: '' }; return P; }
  function who(r){ return { name: r.pick(NAMES), age: r.int(74, 91) }; }
  var CN = { dementia: 'Dementia alone', delirium: 'Delirium alone', both: 'Delirium on top of dementia', low: 'Depression' };
  /* the first stop at which he is clearly not his usual self, and the stops that show it well */
  function onset(P){ for(var i = HOURS; i <= LAST; i++) if(state(P, HOURS).att - state(P, i).att >= 18) return i; return -1; }

  var GEN = {
    course: function(r){
      var k = r.pick(['dementia', 'delirium', 'both', 'low', 'delirium', 'both']), w = who(r), P = person(r, k), rest = P.sudden && P.sudden.style === 'restless';
      var W = { dementia: { delirium: 'Look at the last three days: he changes within hours. Memory loss over years does not do that.', both: 'The slow loss of memory is there. But look at what is new in the last three days.', low: 'Look at his mood, and at when it all began. Weeks are too fast for dementia, and he finds the answers with time.' }, delirium: { dementia: 'Nothing changed within hours. Compare noon and night in the last three days.', both: 'That is half of it. Drag back a year: was his memory fine then?', low: 'Morning and night are much alike. His mood sank over weeks.' }, both: { dementia: 'There is no swing in the last three days, only the slow loss.', delirium: 'Drag back a year. He remembered Sunday well until this week.', low: 'His memory was fine until a few weeks ago, and nothing swings within a day.' }, low: { dementia: 'His mood is about the same. It is his memory that fades, over many months.', delirium: 'His mood was fine until Monday. The change came within hours.', both: 'A low mood does not swing within hours. Compare noon and night.' } }, wh = {};
      Object.keys(CN).forEach(function(x){ if(x !== k) wh[x] = W[x][k]; });
      return base('course', r, { P: P, who: w, free: true, start: 0, kind: k, options: M.shuffle(r, Object.keys(CN).map(function(x){ return { key: x, t: CN[x] }; })), whys: wh, answer: k, key: k, diff: 3, level: 'analyze',
        text: w.name + ' is ' + w.age + '. Drag through his last two years. Which course fits what you see?', todo: 'Compare last year with this week, and noon with night.', hints: ['Look at his memory over the months first, then at the last three days by day and by night.', { dementia: 'The change took many months, and the last three days are alike.', delirium: 'Until Monday he was himself. Then something changed within hours.', both: 'Two things happen: one took many months, one took hours.', low: 'It began some weeks ago, and his mood fell first.' }[k]],
        solution: { dementia: ['Over ' + P0(P) + ' months recent events slip away bit by bit.', 'In the last three days noon and night look alike, and he follows a question.', 'Slow, steady, memory first: this is typical of dementia.'], delirium: ['For two years he is his usual self.', 'Then, within hours, he can hardly follow a question, ' + (rest ? 'and he is restless at night.' : 'and he is drowsy, not loud.'), 'Sudden, swinging, attention first: this is delirium, and it needs medical care now.'], both: ['His memory has faded for ' + P0(P) + ' months. That is his usual state by now.', 'In the last three days he suddenly cannot follow a question, and it swings with the hour.', 'Something new on top of something old: delirium in a person with dementia. It needs medical care now.'], low: ['Until ' + (P.low ? P.low.from : 0) + ' weeks ago he was well.', 'Then his mood sank, and he often says “I don’t know”. With time the answers come.', 'Weeks, low mood, no swing by the hour: this fits depression, which can be treated.'] }[k] });
    },

    find: function(r){
      for(;;){
        var id = r.pick(['worst', 'first', 'worst']), k = r.pick(['delirium', 'both']), w = who(r), P = person(r, k), i, ok = [], on = onset(P); if(on < 0) continue;
        if(id === 'worst'){ for(i = HOURS; i <= LAST; i++) if(level(state(P, i).att) === 0) ok.push(i); } else for(i = Math.max(HOURS + 1, on - 1); i <= Math.min(LAST, on + 1); i++) ok.push(i);
        if(!ok.length || ok.length > 26) continue;
        var tx = id === 'worst' ? r.pick(['The doctor saw ' + w.name + ', ' + w.age + ', at 2 pm and wrote “alert, answers well”. The night nurse disagrees. Drag to a visit that shows what the nurse saw.', w.name + ', ' + w.age + ', seems fine at every lunch. His family is worried all the same. Drag to a time when he can hardly follow a question.', 'You can visit ' + w.name + ', ' + w.age + ', only once. Drag to a time in the last three days that would not miss his delirium.']) : r.pick(['The doctors ask: “Since when?” Drag to the first visit at which ' + w.name + ', ' + w.age + ', is clearly not his usual self.', w.name + ', ' + w.age + ', was himself on Monday at 8 am. Drag to the visit where the sudden change begins to show.']);
        var a = id === 'worst' ? ok.reduce(function(b, x){ return state(P, x).att < state(P, b).att ? x : b; }, ok[0]) : on;
        return base('find', r, { P: P, who: w, free: true, start: id === 'worst' ? HOURS + 3 : HOURS, make: true, id: id, kind: k, ok: ok, way: a, diff: 3, text: tx, todo: id === 'worst' ? 'Drag along the last three days, then press Check.' : 'Two hours early or late is fine. Then press Check.',
          hints: id === 'worst' ? ['When in the day is delirium often worst?', 'Try the hours after midnight.'] : ['Watch the attention row for the first clear step down.', 'Look between ' + clock(Math.max(HOURS, on - 3)).text + ' and ' + clock(Math.min(LAST, on + 3)).text + '.'],
          solution: id === 'worst' ? ['On ' + clock(a).text + ' he can hardly follow a question.', 'Around noon he is clearer. One visit in daylight can miss a delirium.', 'So ask those who saw him at night, and look more than once.'] : ['The change shows on ' + clock(on).text + '.', 'Before that he answered as usual.', 'A beginning that can be named to the hour or the day points to delirium. Dementia has no such moment.'] });
      }
    },

    sign: function(r){
      var w = who(r), n = w.name, up = r() < 0.72, D = [['Since yesterday evening he cannot follow a simple question', 'sudden'], ['Yesterday at lunch he chatted, and by night he did not know where he was', 'sudden'], ['Since last night he drifts off in the middle of every sentence', 'attention'], ['Two days ago he did the crossword, and today he cannot name the days of the week in order', 'attention'], ['Since last night he pulls at his blanket and talks to someone who is not there', 'sudden'], ['Since yesterday he has been clear for an hour and then hard to keep awake for the next', 'swing']],
        S = [['For two years he has asked the same questions again and again', 'slow'], ['Over the last year he has got lost twice on the way home', 'slow'], ['Since about spring he has mixed up the names of his grandchildren', 'slow'], ['For a year and a half his bills have lain unopened', 'slow']],
        N = ['He has worn a hearing aid for ten years', 'He walks with a cane since his fall in spring', 'He takes a tablet for his blood pressure', 'He sleeps a little less than he did at 60', 'He is ' + w.age + ' years old', 'He needs glasses to read', 'He looks for a word now and then', 'He has lived alone since 2019'];
      var d = r.pick(D), sl = r.pick(S), nn = M.shuffle(r, N.slice()), facts = M.shuffle(r, [d[0], sl[0], nn[0], nn[1]]), right = up ? d[0] : sl[0], other = up ? sl[0] : d[0], wh = {}, op = facts.map(function(t, i){ var key = t === right ? 'ok' : 'w' + i; if(key !== 'ok') wh[key] = t === other ? (up ? 'That is a slow change over months. It fits dementia, and it is not new today.' : 'That is sudden or swings by the hour. It points to delirium.') : 'That is common at his age and says nothing about either.'; return { key: key, t: t }; });
      var P = lastNight(r, person(r, 'both'), /blanket/.test(d[0]) ? 'restless' : 'quiet'); return base('sign', r, { P: P, who: w, start: LAST, fact: right, up: up, options: op, whys: wh, answer: 'ok', key: 'ok', text: 'Four notes about ' + n + ', ' + w.age + '. Which one ' + (up ? 'points to <b>delirium</b> and cannot wait?' : 'points to a slow <b>dementia</b>, not to a delirium?'), todo: 'Ask of each note: since when, and does it swing?', hints: ['Two of the notes are common at this age.', up ? 'Of the other two, one took many months and one took hours.' : 'Of the other two, look for the one that crept in over months.'],
        solution: up ? ['“' + d[0] + '”: ' + { sudden: 'it began within hours.', swing: 'it swings within a day.', attention: 'he can no longer hold his attention, and it is new.' }[d[1]], 'A sudden change in thinking is delirium until shown otherwise, also in a person who has dementia. It needs medical care now.'] : ['“' + sl[0] + '”: it crept in over many months.', 'That is a reason for an appointment and a proper check. The sudden change is the one that cannot wait.'] });
    },

    usual: function(r){
      var w = who(r), n = w.name, U = [['asks what day it is several times a day', 'asks what day it is'], ['forgets by noon what he had for breakfast', 'cannot say what he had for breakfast'], ['calls his son by his brother’s name', 'calls his son by his brother’s name'], ['puts his keys in odd places', 'has lost his keys and finds them in the bread box'], ['tells the same story twice in an hour', 'tells you the same story twice']],
        X = [['follows a talk well', 'cannot keep to a question and stares at the wall'], ['is up and dressed by eight', 'is hard to wake and falls asleep again while you talk'], ['knows his home', 'thinks he is on a ship and wants to go on deck'], ['sleeps through the night', 'was up all night and picked at things in the air'], ['eats with a good appetite', 'does not notice the plate in front of him and drifts off while you speak']], isNew = r() < 0.6, u = r.pick(U), x = r.pick(X), u2 = r.pick(U.filter(function(q){ return q !== u; })), day = r.pick(['This morning', 'Since last night', 'Today']);
      if(isNew && /up all night/.test(x[1])) day = 'Last night'; else if(!isNew && day === 'Since last night') day = 'Today';
      var know = r.pick(['His wife tells you', 'His daughter tells you', 'The nurse who has known him for a year tells you']), P = person(r, isNew ? 'both' : 'dementia'); if(isNew) lastNight(r, P, /ship|up all night/.test(x[1]) ? 'restless' : 'quiet');
      var o = [{ key: 'usual', t: 'This is usual for him. Go on as before' }, { key: 'now', t: 'This is new. He needs medical care now' }, { key: 'wait', t: 'This is new, but it can wait for his next appointment' }, { key: 'age', t: 'This is what happens to everybody at ' + w.age }], key = isNew ? 'now' : 'usual', wh = isNew ? { usual: 'Compare it with what ' + know.replace(/ tells you/, '').replace(/^H/, 'h').replace(/^T/, 't') + ' describes. Is it on that list?', wait: 'A sudden change in thinking can be the first sign of an infection or another illness. It should not wait.', age: 'Sudden confusion is never part of normal aging.' } : { now: 'It is on the list of what he has done for a long time. Nothing here is sudden.', wait: 'Compare it with what is usual for him. It is not new.', age: 'Most people of ' + w.age + ' do not do this. It belongs to his dementia, and for him it is not new.' };
      return base('usual', r, { P: P, who: w, start: LAST, isNew: isNew, options: M.shuffle(r, o), whys: wh, answer: key, key: key, diff: isNew ? 3 : 2, level: 'analyze', text: n + ', ' + w.age + ', has had dementia for three years. ' + know + ' that he ' + u[0] + ' and ' + u2[0] + ', but ' + x[0] + '. ' + day + ' he ' + (isNew ? x[1] : u[1]) + '. What do you make of it?', todo: 'Compare today with what is usual for him, not with other people.', hints: ['Go through what is usual for him. Is today’s sign on the list?', isNew ? 'It is not on the list, and it began within a day.' : 'It is on the list, word for word almost.'],
        solution: isNew ? ['Usual for him: he ' + u[0] + '. He ' + x[0] + '.', day + ' he ' + x[1] + '. That is new and sudden.', 'People with dementia get delirium more easily than others. “He has dementia” does not explain a change within a day.'] : ['He has done this for a long time, and the rest of his day is as always.', 'It belongs to his dementia. If it changed within hours or days, that would be another matter.'] });
    },

    quiet: function(r){
      var A = [['slept through breakfast, which is not like him, and lost the thread twice while we spoke', 'answers in single words since last night and keeps dozing off', 'has hardly eaten since yesterday, lies still and looks past me when I speak', 'was chatty on Monday. Today his eyes close in the middle of my questions'], ['is loud and cross about the food, follows every word and argues well', 'rings the bell often because of pain, and tells me exactly where it hurts', 'complains about the noise and wants another room. Quick and clear', 'walks the corridor because he is bored, and beat me at cards'], ['asks where his glasses are for the third time. His wife says it has been like that for two years', 'does not remember my name. According to his son that has been so for a long time', 'tells me about 1961 again. He has done that at every stay since last year', 'needs a note on the door to find his room, as he did last winter too'], ['reads the paper, sleeps well, and wants to go home on Friday', 'is tired after a bad night, and names the months backward without a slip', 'is quiet by nature, his wife says, and follows our talk with a smile', 'dozes after lunch as every day, wakes at once and asks for coffee']];
      var ages = [r.int(74, 91), r.int(74, 91), r.int(74, 91), r.int(74, 91)], names = M.shuffle(r, NAMES.slice()).slice(0, 4), idx = M.shuffle(r, [0, 1, 2, 3]), notes = idx.map(function(k, b){ return { k: k, who: names[b], age: ages[b], t: r.pick(A[k]) }; }), wh = {}, key;
      notes.forEach(function(o, b){ if(o.k === 0) key = 'b' + b; else wh['b' + b] = ['', 'Loud is easy to notice, but he follows every word. Attention is the test, not volume.', 'He is forgetful, but it is not new. Somebody who knows him says so.', 'He is quiet or tired, but he follows. Look for a new change in attention.'][o.k]; });
      return base('quiet', r, { four: notes, options: notes.map(function(o, b){ return { key: 'b' + b, t: '<b>' + o.who + ', ' + o.age + ',</b> ' + o.t + '.' }; }), whys: wh, answer: key, key: key, diff: 3, level: 'analyze', text: 'Four notes from the night shift. Who may have a delirium that nobody has noticed?', todo: 'Look for a new change in attention, not for the loudest patient.', hints: ['Loud is not the sign. Who cannot keep his mind on a talk?', 'It must also be new. In one of the notes a relative says that it has long been like this.'], solution: [notes[+key.slice(1)].who + ' ' + notes[+key.slice(1)].t + '.', 'That is new, and it is about attention: a quiet delirium.', 'In one study only 41% of 29 nurses recognized the quiet form in a written case. It is missed because it disturbs nobody.'] });
    },

    report: function(r){
      var w = who(r), n = w.name, t0 = r.pick(['yesterday evening', 'last night', 'about midnight', 'nine o’clock last night']), dem = r() < 0.45, was = r.pick(dem ? ['Yesterday he found his way to lunch by himself', 'Yesterday he sang along with the radio and laughed', 'Yesterday he told me about his garden', 'Two days ago he helped to set the table'] : ['Yesterday he did the crossword', 'Yesterday he told me about his garden', 'Two days ago he paid his own bills', 'Yesterday he beat his grandson at chess']), now = r.pick(['he cannot say the days of the week in order', 'he loses the thread after three words', 'he does not know where he is', 'he drifts off while I speak']), sw = r.pick(['It comes and goes by the hour', 'For an hour he was clearer, and now he is worse again', 'It changes from one hour to the next']), P = lastNight(r, person(r, dem ? 'both' : 'delirium'), 'quiet');
      var ch = choose(r, '“' + was + '. Since ' + t0 + ' ' + now + '. ' + sw + '.”', [['“He is ' + w.age + ' and a bit confused, as people often are at that age. It will pass if he gets some rest.”', 'This calls it normal, and nobody will come. Say what is new, and since when.'], ['“He is being difficult today. He does not want to answer me, and he will not take part in anything.”', 'That judges him. Say what he can no longer do, and since when.'], ['“He has always been forgetful, his family says. He often forgets names and where he put his glasses.”', 'That hides the sudden change. What is different from yesterday?'], ['“He seems tired today. I let him sleep and did not disturb him, so that he can rest for a while.”', 'New sleepiness can be the quiet form of delirium. It has to be reported.'], ['“I think that he has dementia now. My aunt was just like this, and it took years.”', 'Dementia does not begin overnight. Report what you saw and leave the diagnosis to the doctor.'], ['“His blood pressure is as usual, he has no fever, and he ate half of his lunch at noon.”', 'Good to know, but it leaves out the change in his thinking.']]);
      return base('report', r, mix({ P: P, who: w, start: LAST, practice: '6', text: 'You are with ' + n + ', ' + w.age + (dem ? ', who has had dementia for two years' : '') + '. He is suddenly confused, and you call for medical help. Which sentence helps the most?', todo: 'A good report says what changed, since when, and compared with what.', hints: ['Which one tells what he could do before?', 'Look for three things: his usual state, the time it began, and the swing.'], solution: ['It names his usual state: ' + was.charAt(0).toLowerCase() + was.slice(1) + '.', 'It says since when: ' + t0 + '.', 'It says that it swings. These three point to delirium, and only someone who knows him can tell them.'] }, ch));
    },

    next: function(r){
      var k = r.pick(['now', 'now', 'visit', 'low', 'stay']), w = who(r), n = w.name, P, tx, ch, hi, so;
      var urg = 'Get medical care now: call 911 or the local emergency number, or go to an emergency room';
      if(k === 'now'){ P = person(r, r.pick(['delirium', 'both'])); var h = r.pick(['since last night', 'since yesterday evening', 'since the middle of the night']), b = r.pick([['He sees people in the empty garden', 'He is restless and wants to leave the house'], ['He is very quiet and hard to keep awake', 'It looks as if he were only tired'], ['He cannot follow a question', 'An hour ago he was clearer']]), nw = (lastNight(r, P, /people|leave/.test(b.join()) ? 'restless' : 'quiet'), r.pick(['He began a new sleeping tablet on Monday', 'He has a cough and feels hot', 'He has drunk very little in the heat', 'It burns when he passes water', 'He fell two days ago'])); tx = n + ', ' + w.age + ', lives at home' + (P.slow ? ' and has dementia' : '') + '. He has been confused ' + h + '. ' + b[0] + '. ' + b[1] + '. ' + nw + '. What should his family do?';
        ch = choose(r, urg, [['Let him sleep and see how he is in the morning', 'Hours count. Sudden confusion can be the first sign of a serious illness.'], ['Make an appointment with a memory clinic', 'That is for a slow change. This one began within hours.'], ['Wait, because he is clearer now and then', 'The swing is part of delirium. It does not mean that it is over.'], ['Nothing, since confusion is part of old age', 'Sudden confusion is never part of normal aging.'], ['Give him one more tablet so that he calms down', 'New medicines are a common cause. A doctor must decide that.']]); hi = ['How fast did it begin?', 'Within hours. Which of the answers does not lose time?']; so = ['Sudden confusion is an emergency, whatever the cause turns out to be.', 'Until help comes: stay with him, say who you are and where he is, use short sentences, and write down his medicines.']; }
      else if(k === 'visit'){ P = person(r, 'dementia'); tx = 'Over the last ' + r.pick(['year', 'year and a half', 'two years']) + ' ' + n + ', ' + w.age + ', has ' + r.pick(['asked the same questions again and again', 'paid several bills twice', 'got lost near his home twice', 'stopped cooking because he loses track of the steps']) + '. It has come on slowly, and today is a day like any other. What should his family do?'; ch = choose(r, 'Make an appointment with his doctor soon and have it checked', [['Call an ambulance tonight', 'Nothing is sudden here. If he changed within hours, that would be right.'], ['Nothing, since everybody of ' + w.age + ' is like this', 'It is not part of normal aging, and some causes can be treated.'], ['Test him at home with puzzles from the internet', 'No home test or website can tell what is behind it. A doctor can.'], ['Keep it secret from him', 'He has a right to know and to plan while he can take part.']]); hi = ['How fast did it begin?', 'It crept in over many months. What fits that?']; so = ['A slow change is a reason for an appointment, not for an ambulance.', 'An early check finds causes that can be treated and gives time to plan. If he gets worse within hours or days, that is an emergency.']; }
      else if(k === 'low'){ P = person(r, 'low'); tx = n + ', ' + w.age + ', lost ' + r.pick(['his brother', 'his best friend', 'his wife', 'his old dog']) + ' ' + r.pick(['two months', 'nine weeks', 'ten weeks']) + ' ago. Since then he sleeps badly, takes no pleasure in anything, and says that his memory has gone. Asked what he ate, he says “I don’t know”, and a minute later he does. What fits best?'; ch = choose(r, 'He should see a doctor soon: this can be depression, and it can be treated', [['It is dementia, and nothing can be done', 'It came on within weeks, and with time he finds the answers. Depression can look like this.'], ['It is only grief, so there is no need to tell anyone', 'Grief is normal. When joy, sleep and memory go for weeks, a doctor should look.'], ['It is delirium', 'Nothing swings within hours, and he can follow a question.'], ['He is not trying', 'He is not lazy. Low mood makes thinking slow and hard.']]); hi = ['Did it begin over years, over weeks, or within hours?', 'His mood fell first, some weeks ago.']; so = ['Weeks, a low mood and “I don’t know” answers fit depression.', 'It can be treated, and thinking often gets better with it. Only a doctor can tell the causes apart, and more than one can be there at once.']; }
      else { P = lastNight(r, person(r, r.pick(['delirium', 'both'])), r.pick(['quiet', 'restless'])); tx = n + ', ' + w.age + ', is suddenly confused, and an ambulance is on its way. What helps him most while you wait?'; ch = choose(r, r.pick(['Stay with him, say who you are and where he is, and use short, calm sentences', 'Sit with him, speak calmly in short sentences, and have a list of his medicines ready']), [['Ask him many questions to see how bad it is', 'He cannot follow them now, and it can frighten him more.'], ['Hold him firmly in his chair so that he keeps still', 'Being held down can frighten and hurt him. Let him move unless he is in danger.'], ['Leave him alone in a dark room to rest', 'He needs a familiar voice, and somebody must see how he is.'], ['Tell him firmly that nothing he sees is there', 'Arguing does not help. Tell him that he is safe and that you are with him.']]); hi = ['He can hardly follow a question now. What would calm you in his place?', 'Which answer gives him a familiar voice?']; so = ['A calm person he knows, short sentences, and a word on where he is.', 'Glasses and hearing aid help too. The medicine list helps the doctors to find the cause.']; }
      return base('next', r, mix({ P: P, who: w, start: LAST, id: k, practice: '6', text: tx, todo: 'Think of how fast it began.', hints: hi, solution: so }, ch));
    }
  };
  function P0(P){ return P.slow ? P.slow.from : 0; }
  function generate(r, type){ return GEN[type && GEN[type] ? type : r.pick(TYPES).value](r); }
  function check(p, a){
    if(p.make){
      var i = Math.round(a); if(p.ok.indexOf(i) >= 0) return { ok: true, why: [] };
      if(i < HOURS) return { ok: false, why: ['At this time he is his usual self. Go on to the last three days.'] };
      if(p.id === 'worst') return { ok: false, why: ['On ' + clock(i).text.replace(/^Now, /, '') + ' he still ' + (level(state(p.P, i).att) === 2 ? 'follows a question well.' : 'follows in part.') + ' Try another time of day.'] };
      return { ok: false, why: [i < p.ok[0] ? 'On ' + clock(i).text + ' he still answers as usual. Go on.' : 'By then it has already begun. Go back to the first step down.'] };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] };
    return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.register('suddenConfusionLab', { WEEKS: WEEKS, HOURS: HOURS, LAST: LAST, USUAL: USUAL, CASES: CASES, ORDER: ORDER, ASK: ASK, clock: clock, night: night, state: state, course: course, level: level, says: says, wears: wears, urgent: urgent, onset: onset, line: line, hourText: hourText, TYPES: TYPES, NAMES: NAMES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
