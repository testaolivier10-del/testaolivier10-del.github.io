/* Job Chairs Lab model: SgyMath.jobChairsLab (docs/tools-v2-job-chairs-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/sociology-tool-checks/job-chairs-lab.mjs) and the test run
   this code.

   Twenty people look for work. J jobs are open; c of them ask for a certificate; tr lists the people who have one.
     hall(J, c, T)       the counts: filled, left, empty, least (left out even if everyone had a certificate), fit (the rest)
     place(J, c, tr)     who sits where. Certificate jobs take trained people. Jobs open to all take trained people first, then
                         go down the line (person 0 first). Fills as many jobs as any matching could.
     line(h), after(a, b, moved, what)   the sentence under the picture, at rest and after a step
     generate(r, type), check(p, answer)   Test yourself. Types: TYPES. */
(function(G){
  'use strict';
  var M = G.SgyMath;
  if(!M) return;
  var N = 20, LO = 8, HI = 22, CMAX = 12;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function hall(J, c, T){
    c = Math.min(c, J); var o = J - c, a = Math.min(c, T), b = Math.min(o, N - a), f = a + b;
    return { J: J, c: c, T: T, open: o, inC: a, inO: b, filled: f, left: N - f, empty: J - f, emptyC: c - a, emptyO: o - b, least: Math.max(0, N - J), fit: N - f - Math.max(0, N - J) };
  }
  function place(J, c, tr){
    var h = hall(J, c, tr.length), has = {}, line = [], i, out = { cert: [], open: [], left: [] }; tr.forEach(function(p){ has[p] = 1; });
    for(i = 0; i < N; i++) if(has[i]) line.push(i); out.cert = line.slice(0, h.inC); line = line.slice(h.inC);
    for(i = 0; i < N; i++) if(!has[i]) line.push(i); out.open = line.slice(0, h.inO); out.left = line.slice(h.inO).sort(function(a, b){ return a - b; }); return out;
  }
  function pl(n, one, many){ return n + ' ' + (n === 1 ? one : many || one + 's'); }
  // the sentence under the picture; [[role|words]] take their idea's color
  function line(h){
    if(!h.left) return 'Everyone has a job' + (h.empty ? ', and ' + pl(h.empty, 'job stays', 'jobs stay') + ' empty' : '') + '. There are ' + h.J + ' jobs for ' + N + ' people' + (h.c ? ', and enough of them have a certificate' : '') + '.';
    var out = '[[left|' + pl(h.left, 'person is', 'people are') + ' left out]]';
    if(!h.fit) return 'There are only [[job|' + h.J + ' jobs]] for ' + N + ' people, so ' + out + ', whoever they are.';
    var wait = pl(h.emptyC, 'job stays', 'jobs stay') + ' empty';
    if(!h.least) return 'There are enough jobs, but ' + wait + ' because too few people have a [[cert|certificate]]. ' + out.charAt(0) + out.slice(1) + '.';
    return out + ': ' + h.least + ' because there are only [[job|' + h.J + ' jobs]], and ' + h.fit + ' more because too few people have a [[cert|certificate]].';
  }
  // the sentence after one step: a and b are halls, moved: did somebody else end up on the bench, what: 'train' | 'untrain' | 'cert' | 'uncert'
  function after(a, b, moved, what){
    var d = b.left - a.left, did = what === 'train' ? 'You gave one more person a [[cert|certificate]]' : what === 'untrain' ? 'One person fewer has a [[cert|certificate]]' : what === 'cert' ? 'One more job asks for a [[cert|certificate]]' : 'One job no longer asks for a [[cert|certificate]]', now = b.left ? '[[left|' + pl(b.left, 'person is', 'people are') + ' left out]]' : 'nobody is left out';
    if(d < 0) return did + (what === 'train' ? ', and it fit an empty job. Now ' : ', so somebody from the bench can take it. Now ') + now + '.';
    if(d > 0) return did + ', and that job stays empty. Now ' + now + '.';
    if(!b.left) return did + '. Everyone has a job either way.';
    return did + '. ' + (moved ? 'Somebody else is on the bench now, but the number is still [[left|' + b.left + ']].' : 'The same [[left|' + pl(b.left, 'person', 'people') + ']] are on the bench.');
  }
  function plain(t){ return t.replace(/\[\[[a-z]+\|([^\]]+)\]\]/g, '$1'); }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'count', label: 'How many are left?' }, { value: 'which', label: 'Who or how many?' }, { value: 'claim', label: 'Check a claim' }, { value: 'case', label: 'Trouble or issue?' }, { value: 'remedy', label: 'Which plan reaches most?' }, { value: 'make', label: 'Make it happen' }];
  var TOPIC = 'sociological-imagination', NAMES = ['Kim', 'Sam', 'Alex', 'Jo', 'Robin', 'Casey', 'Lou', 'Ari', 'Max', 'Dana', 'Jess', 'Remy'];
  var RULE = 'Certificate jobs take only people with a certificate. The other jobs take them first too, then go down the line.';
  function some(r, k, from){ return M.shuffle(r, from.slice()).slice(0, k).sort(function(a, b){ return a - b; }); }
  function all(){ var a = []; for(var i = 0; i < N; i++) a.push(i); return a; }
  function state(J, c, tr, star, name){ return { J: J, c: c, tr: tr, star: star == null ? -1 : star, name: name || '' }; }
  function hs(s){ return hall(s.J, s.c, s.tr.length); }
  function same(a, b){ return a.length === b.length && a.every(function(x, i){ return x === b[i]; }); }
  function facts(s){ var h = hs(s); return N + ' people look for work. ' + pl(s.J, 'job is', 'jobs are') + ' open' + (h.c ? ', and ' + h.c + ' of them ' + (h.c === 1 ? 'asks' : 'ask') + ' for a certificate' : ', all without conditions') + '. ' + (s.tr.length ? pl(s.tr.length, 'person has', 'people have') + ' a certificate.' : 'Nobody has a certificate.'); }
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  function slips(key, list){ var seen = {}; return list.filter(function(m){ if(!isFinite(m.value) || m.value === key || seen[m.value]) return false; seen[m.value] = 1; return true; }); }
  function fillWhy(h){ return 'Certificate jobs filled: the smaller of ' + h.c + ' and ' + h.T + ', so ' + h.inC + '. Other jobs filled: ' + h.inO + '.'; }

  var GEN = {
    count: function(r){
      for(;;){
        var ask = r.pick(['left', 'left', 'empty', 'least', 'need', 'rate']), J = r.int(9, 22), c = r.pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10]), T = r.int(0, 11), h = hall(J, c, T), key, q, todo = 'Type a number.', sl, hi, so, unit = 'people';
        if(c > J - 1 || !h.left) continue; if(ask !== 'left' && ask !== 'rate' && !h.emptyC) continue; if(ask === 'least' && (!h.least || !h.fit)) continue; if((ask === 'left' || ask === 'rate') && c === 0 && r() < 0.7) continue;
        if(ask === 'left'){ key = h.left; q = 'How many people are left without a job?';
          sl = [{ value: N - J, why: 'That would be right if every job could be filled. Some ask for a certificate that too few people have.' }, { value: h.empty, why: 'That is the number of empty jobs. The question asks for people.' }, { value: h.filled, why: 'That many have a job. Take them away from ' + N + '.' }, { value: N - h.open, why: 'You left out the certificate jobs that do get filled.' }, { value: N - h.inC, why: 'You counted only the certificate jobs. The other jobs take people too.' }];
          hi = ['Count the jobs that somebody here can fill. Certificate jobs first.', fillWhy(h)]; so = [fillWhy(h), 'Filled in all: ' + h.inC + ' + ' + h.inO + ' = ' + h.filled + '.', 'Left out: ' + N + ' − ' + h.filled + ' = ' + key + '.']; }
        else if(ask === 'empty'){ key = h.empty; unit = 'jobs'; q = 'How many jobs stay empty?';
          sl = [{ value: h.left, why: 'That is the number of people left out. The question asks for empty jobs.' }, { value: h.c, why: 'Some of the certificate jobs are filled. Take those away.' }, { value: 0, why: 'People are waiting, but not every job takes them. Compare certificates with certificate jobs.' }, { value: h.filled, why: 'That many jobs are filled.' }];
          hi = ['Which jobs could stay empty while people are waiting?', h.c + ' jobs ask for a certificate, and ' + pl(T, 'person has', 'people have') + ' one.']; so = [h.c + ' jobs ask for a certificate and ' + pl(T, 'person has', 'people have') + ' one, so ' + h.emptyC + ' stay empty.', 'The other ' + h.open + ' are ' + (h.emptyO ? 'filled except for ' + h.emptyO + '.' : 'all taken.'), 'Empty: ' + key + ', while ' + pl(h.left, 'person is', 'people are') + ' left out.']; }
        else if(ask === 'least'){ key = h.least; q = 'Suppose all ' + N + ' people earned a certificate. How many would still be left without a job?';
          sl = [{ value: h.left, why: 'That is the number now. With certificates for all, the empty jobs get filled.' }, { value: 0, why: 'Certificates fill the empty jobs. They do not add new ones. Compare people and jobs.' }, { value: h.fit, why: 'That is how many the certificates would help. The question asks who is still left.' }, { value: J, why: 'That is the number of jobs. Take it away from the number of people.' }];
          hi = ['With a certificate for everyone, every job can be filled. How many jobs are there?', J + ' jobs for ' + N + ' people.']; so = ['Every one of the ' + J + ' jobs would be filled.', 'Left out: ' + N + ' − ' + J + ' = ' + key + '.', 'Now it is ' + h.left + '. Training could help ' + h.fit + ' of them, and only more jobs could help the other ' + key + '.']; }
        else if(ask === 'need'){ key = h.emptyC; q = 'How many more people must earn a certificate so that no certificate job stays empty?';
          sl = [{ value: h.c, why: 'Some people have a certificate already. Take them away.' }, { value: h.left, why: 'That is everyone left out. Look only at the empty certificate jobs.' }, { value: N - T, why: 'That would train everybody. Stop when the certificate jobs are full.' }];
          hi = ['Compare the certificates people have with the jobs that ask for one.', h.c + ' jobs ask for one, and ' + pl(T, 'person has', 'people have') + ' one.']; so = [h.c + ' − ' + T + ' = ' + key + ' more people.', 'After that, another certificate would change who gets a job, not how many do.']; }
        else { key = h.left * 5; unit = 'percent'; q = 'What percent of the people looking for work are left without a job?'; todo = 'Type a percent.';
          sl = [{ value: h.left, why: 'That is the number of people. Divide it by all ' + N + ' and multiply by 100.' }, { value: 100 - h.left * 5, why: 'That is the percent with a job.' }, { value: (N - J) * 5, why: 'That counts every job as filled. Some certificate jobs stay empty.' }, { value: Math.round(h.left / J * 100), why: 'You divided by the number of jobs. Divide by the number of people.' }];
          hi = ['First find how many are left out.', h.filled + ' people get a job, so ' + h.left + ' of ' + N + ' do not.']; so = [fillWhy(h), 'Left out: ' + N + ' − ' + h.filled + ' = ' + h.left + '.', h.left + ' / ' + N + ' = ' + key + '%.']; }
        var s = state(J, c, some(r, T, all()));
        return base('count', { st: s, wait: true, ask: ask, key: key, unit: unit, practice: '4', level: 'apply', diff: ask === 'left' && c === 0 ? 1 : 2, text: facts(s) + ' ' + q, todo: todo, slips: slips(key, sl), hints: hi, solution: so });
      }
    },
    which: function(r){
      var want = r.pick(['fewer', 'other', 'other', 'same', 'more']);
      for(;;){
        var J = r.int(9, 21), c = r.pick([0, 0, 3, 4, 5, 6, 7, 8]), tr = some(r, r.int(0, 9), all()), s = state(J, c, tr), h = hs(s), pl0 = place(J, c, tr); if(c >= J || h.left < 2) continue;
        var kind = r.pick(['one', 'one', 'course', 'jobs', 'close', 'drop', 'ask', 'work']), k = r.int(1, 4), b = state(J, c, tr.slice()), t, nm = r.pick(NAMES), who = -1, bench = pl0.left.filter(function(p){ return tr.indexOf(p) < 0; }), busy = pl0.open.filter(function(p){ return tr.indexOf(p) < 0; });
        if(kind === 'one'){ if(!bench.length) continue; who = r.pick(bench); b.tr.push(who); t = nm + ' (marked) is on the bench and now earns a certificate.'; }
        else if(kind === 'work'){ if(!busy.length) continue; who = r.pick(busy); b.tr.push(who); t = nm + ' (marked) has a job that is open to all, and now earns a certificate.'; }
        else if(kind === 'course'){ if(bench.length < k || k < 2) continue; b.tr = tr.concat(M.shuffle(r, bench).slice(0, k)); t = 'A free course gives ' + k + ' people from the bench a certificate.'; }
        else if(kind === 'jobs'){ if(J + k > HI) continue; b.J += k; t = 'A new shop opens ' + pl(k, 'job') + ' for anyone.'; }
        else if(kind === 'close'){ if(h.open <= k || J - k < LO) continue; b.J -= k; t = 'A shop closes, and ' + pl(k, 'job') + ' that ' + (k === 1 ? 'was' : 'were') + ' open to all ' + (k === 1 ? 'is' : 'are') + ' gone.'; }
        else if(kind === 'drop'){ if(c < k) continue; b.c -= k; t = pl(k, 'job') + ' that asked for a certificate ' + (k === 1 ? 'is' : 'are') + ' now open to all.'; }
        else { if(h.open <= k) continue; b.c += k; t = pl(k, 'job') + ' that ' + (k === 1 ? 'was' : 'were') + ' open to all now ' + (k === 1 ? 'asks' : 'ask') + ' for a certificate.'; }
        b.tr.sort(function(x, y){ return x - y; }); var hb = hs(b), lb = place(b.J, b.c, b.tr).left, key = hb.left < h.left ? 'fewer' : hb.left > h.left ? 'more' : same(lb, pl0.left) ? 'same' : 'other'; if(key !== want) continue;
        s.star = b.star = who; s.name = b.name = who < 0 ? '' : nm;
        var opts = [{ key: 'fewer', t: 'Fewer people are left out' }, { key: 'more', t: 'More people are left out' }, { key: 'other', t: 'The same number, but not the same people' }, { key: 'same', t: 'The same number, and the same people' }], num = key === 'other' || key === 'same';
        return base('which', { st: s, to: b, kind: kind, options: opts, answer: key, key: key, practice: '6', level: 'analyze', diff: 2, text: '' + h.left + ' people are left out in this town. ' + t + ' What happens on the bench?', todo: RULE,
          whys: { fewer: 'For fewer people on the bench, more jobs have to be filled. Does this add a job, or fit somebody to an empty one?', more: 'For more people on the bench, fewer jobs have to be filled. Does this take away a job that somebody had?', other: num ? 'Go through the line again. Does anybody move past a person who had a job?' : 'Count the filled jobs before and after. That number changes here.', same: num ? 'The number is right. Does the change put somebody ahead of a person who had a job?' : 'Count the filled jobs before and after. That number changes here.' },
          hints: ['Count the jobs that are filled, before and after the change.', 'Filled before: ' + h.filled + '. Filled after: ' + hb.filled + '.'],
          solution: ['Before: ' + h.filled + ' jobs filled, ' + h.left + ' people left out. After: ' + hb.filled + ' filled, ' + hb.left + ' left out.', key === 'other' ? 'No job was added and no empty job was filled. People changed places in the line, so the number stays.' : key === 'same' ? 'It moved nobody past anybody else, and it filled no empty job.' : key === 'fewer' ? 'More jobs could be filled, so the number itself went down.' : 'Fewer jobs could be filled, so the number itself went up.'] });
      }
    },
    claim: function(r){
      for(;;){
        var id = r.pick(['all', 'never', 'effort', 'equal', 'only', 'one']), J = r.int(9, 20), c = 0, T = r.int(0, 6), nm = r.pick(NAMES), n2 = r.pick(NAMES.filter(function(x){ return x !== nm; })), h, text, right, bad, so, hi;
        if(id === 'never' || id === 'only' || id === 'equal'){ c = r.int(4, 10); T = r.int(0, c - 2); } else if(r() < 0.5){ c = r.int(1, 5); T = r.int(c, c + 4); } if(id === 'equal') J = 20; if(id === 'only') J = r.int(11, 18); if(c >= J) continue;
        h = hall(J, c, T); if(h.left < 2) continue; if(/all|effort|one/.test(id) && (h.fit || J > 18)) continue; if(/never|equal|only/.test(id) && h.fit < 2) continue; if(id === 'only' && h.least < 2) continue;
        var s = state(J, c, some(r, T, all())), L = h.left;
        if(id === 'all'){ text = nm + ' earned a certificate, moved up the line and got a job. ' + n2 + ' says: “So if all ' + L + ' people on the bench did the same, all ' + L + ' would have a job.” Is that right?';
          right = 'No. ' + J + ' jobs still leave ' + L + ' of ' + N + ' people out';
          bad = [['Yes. What worked for ' + nm + ' works for each of them', 'It works for one at a time, because one person moves past another. Count the jobs if everyone does it.'], ['No. A certificate changes nothing for anybody', 'It changed something for ' + nm + '. It can decide who gets a job.'], ['Yes. Each trained person brings a new job with them', 'No job was added in this town. There are still ' + J + '.']];
          so = ['What is true for one person need not be true for all of them at once.', nm + ' got a job that somebody else would have had. ' + J + ' jobs for ' + N + ' people leave ' + L + ' out, whoever is trained.']; hi = ['Where did ' + nm + '’s job come from? Was it empty?', 'Give all ' + N + ' people a certificate in your head. How many jobs are there?']; }
        else if(id === 'one'){ text = nm + ' was on the bench, earned a certificate and got a job. ' + n2 + ' says: “One more person trained, one fewer without a job.” Is that right for this town?';
          right = 'No. ' + nm + ' took a place that somebody else had, so ' + L + ' are still left out';
          bad = [['Yes. ' + nm + ' has a job now, so the number went down by one', 'Look at the job ' + nm + ' got. Every job that people here can fill was filled already.'], ['No. ' + nm + ' would have got that job without the certificate', nm + ' was on the bench before. The certificate did help ' + nm + '.'], ['Nobody can say without knowing how hard ' + nm + ' tried', 'You can say it. Count the filled jobs before and after.']];
          so = ['All ' + h.filled + ' jobs that people here can fill were filled before, and ' + h.filled + ' are filled after.', 'The certificate changed <b>who</b> is on the bench, not <b>how many</b>.']; hi = ['Was there an empty job waiting for ' + nm + '?', 'Filled jobs before: ' + h.filled + '. And after?']; }
        else if(id === 'effort'){ text = nm + ' says: “The ' + L + ' people on the bench did not try hard enough. If they had, all of them would be working.” What does this town show?';
          right = 'Effort can decide who is on the bench, but ' + J + ' jobs leave ' + L + ' people there';
          bad = [[nm + ' is right. Whoever really tries finds a job', 'One of them could. Could all ' + L + '? Compare people and jobs.'], ['What a person does makes no difference at all', 'It can move one person past another. That matters a lot to the two of them.'], ['The ' + L + ' people must all have the same reason for being there', 'They may have very different reasons. What they share is a town with ' + J + ' jobs.']];
          so = ['Look at one life and effort can matter: it can move a person up the line.', 'Look at the whole town and the number is set by ' + J + ' jobs for ' + N + ' people.', 'Both are true at once. That is the sociological imagination.']; hi = ['Ask two questions: who is on the bench, and how many are?', 'Suppose everyone tried equally hard. How many would sit there?']; }
        else if(id === 'never'){ text = nm + ' says: “Training only changes who is on the bench. It never changes how many.” Is that right for this town?';
          right = 'No. ' + h.emptyC + ' certificate jobs are empty, and training can fill them';
          bad = [['Yes. The number of jobs is fixed at ' + J, 'It is fixed, but not all of them are filled. Look for the empty ones.'], ['Yes. For every person who gets a job, somebody loses one', 'That holds when every job is filled. Here some are empty.'], ['No. Every single certificate means one more person at work', 'Only while there is an empty certificate job. After ' + h.emptyC + ' more people, that ends.']];
          so = ['Certificate jobs: ' + c + '. People with a certificate: ' + T + '. So ' + h.emptyC + ' jobs are empty while ' + L + ' people wait.', 'Up to ' + h.emptyC + ' more trained people would each lower the number. ' + (h.least ? 'After that, ' + h.least + ' would still be left out.' : 'Then nobody would be left out.')]; hi = ['Is every job in this town filled?', T + ' people have a certificate, and ' + c + ' jobs ask for one.']; }
        else if(id === 'equal'){ text = nm + ' says: “There are ' + N + ' jobs for ' + N + ' people. So whoever is on the bench simply did not look for work.” What does this town show?';
          right = 'There are enough jobs, but ' + h.emptyC + ' of them ask for a certificate that too few people have';
          bad = [[nm + ' is right. With enough jobs, only not looking can leave you out', 'Look at the empty jobs. What do they ask for?'], ['There must be fewer than ' + N + ' jobs after all', 'Count them. There are ' + N + ', and some are empty.'], ['The people on the bench cannot be helped by anything', 'Training would help, and so would jobs that drop the condition.']];
          so = ['Jobs and people match in number, not in kind.', h.emptyC + ' jobs are empty and ' + L + ' people are left out at the same time. Training them, or changing what the jobs ask for, would bring the two together.']; hi = ['How can there be empty jobs and people waiting at the same time?', 'Look at the gold jobs.']; }
        else { text = nm + ' says: “All ' + L + ' people on the bench are there because there are too few jobs.” Is that right?';
          right = 'Only for ' + h.least + ' of the ' + L + '. The other ' + h.fit + ' are there because jobs and certificates do not match';
          bad = [['Yes. ' + J + ' jobs for ' + N + ' people explains the whole number', N + ' − ' + J + ' is ' + h.least + ', not ' + L + '. Something else adds to it.'], ['No. The number of jobs has nothing to do with it', 'There are ' + h.least + ' fewer jobs than people. That part no training can change.'], ['No. All ' + L + ' are there because they are not trained', 'Give everyone a certificate and count again. Some are still left out.']];
          so = [N + ' − ' + J + ' = ' + h.least + ' would be left out even if every job were filled.', h.emptyC + ' certificate jobs are empty, and that leaves ' + h.fit + ' more out.', 'Two causes, two remedies: more jobs for the first, training or other conditions for the second.']; hi = ['How many would be left out if every job were filled?', N + ' people, ' + J + ' jobs. That explains ' + h.least + '.']; }
        var list = [{ key: 'ok', t: right }], whys = {}; bad.forEach(function(b, i){ list.push({ key: 'w' + i, t: b[0] }); whys['w' + i] = b[1]; });
        return base('claim', { st: s, id: id, options: M.shuffle(r, list), answer: 'ok', key: 'ok', whys: whys, practice: /all|one|effort/.test(id) ? '6' : '2', level: 'analyze', diff: 2, text: text, todo: 'The picture shows the town. Choose the best answer.', hints: hi, solution: so });
      }
    },
    'case': function(r){
      var C = r.pick(CASES), k = r.pick(['issue', 'issue', 'trouble', 'growth', 'both', 'more']), nm = r.pick(NAMES), y1 = r.int(2014, 2019), y2 = y1 + r.int(2, 5), n1 = r.pick(C.n) * r.pick([1, 1.5, 2, 2.5]), p1 = r.pick([1.5, 2, 2.5, 3, 4]), n2, p2, a1, a2;
      n2 = k === 'growth' ? n1 * r.pick([2, 2.5, 3]) : n1 * r.pick([1, 1, 1.1, 0.9]); n2 = Math.round(n2 / 100) * 100; p2 = k === 'issue' || k === 'both' ? p1 * r.pick([2.5, 3, 3.5, 4]) : p1; a1 = Math.round(n1 * p1 / 100); a2 = Math.round(n2 * p2 / 100); if(k === 'trouble') a2 += r.pick([-1, 0, 1]);
      var r1 = a1 / n1 * 100, r2 = a2 / n2 * 100, f = function(v){ return M.fixed(v, 1) + '%'; }, own = nm + ' ' + r.pick(C.own) + '.', shared = r.pick(C.shared), ans = k === 'growth' ? 'trouble' : k, c = function(v){ return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
      var up = a2 > a1, first = nm + ' ' + C.event + ' in ' + y2 + '. ';
      var text = first + (k === 'issue' ? shared + '.' : k === 'both' ? own + ' And ' + shared.charAt(0).toLowerCase() + shared.slice(1) + '.' : k === 'more' ? 'That year the same happened to ' + c(a2) + ' of ' + c(n2) + ' ' + C.who + '.' : own + ' Nothing else that anybody knows of changed ' + C.where + '.') + ' What is the best reading?';
      var opts = [{ key: 'trouble', t: 'A personal trouble: the cause lies close to ' + nm }, { key: 'issue', t: 'A public issue: one cause reached many people' }, { key: 'both', t: 'Both: a cause that many share, and something in ' + nm + '’s own life' }, { key: 'more', t: 'Too early to say: there is no earlier number to compare with' }];
      return base('case', { board: { y1: k === 'more' ? null : y1, a1: a1, n1: n1, r1: r1, y2: y2, a2: a2, n2: n2, r2: r2, who: C.who, what: C.what }, kind: k, person: nm, options: opts, answer: ans, key: ans, practice: '6', level: 'analyze', diff: k === 'issue' || k === 'trouble' ? 2 : 3, text: text, todo: 'Read the boards. Compare rates, not counts. All places are invented.',
        whys: { trouble: k === 'more' ? 'You know one year only. Is ' + f(r2) + ' unusual, or is it like that every year?' : 'Work out the rate for both years. It jumped, so something reached many people at once.', issue: k === 'more' ? 'It may be. But one number cannot show a rise, and no shared cause is named.' : k === 'both' ? 'The rate did jump, for a reason many share. Read again what is said about ' + nm + '.' : (up ? 'The count went up. Divide by all the ' + C.who + ' in each year before you decide.' : 'Compare the two rates. They are about the same, and no shared cause is named.'), both: k === 'more' ? 'You cannot see either cause yet. What number is missing?' : k === 'issue' ? 'Nothing is said about a cause in ' + nm + '’s own life. Stay with what you know.' : 'Is there a cause that many share? Compare the two rates.', more: 'Both years are on the boards, so you can compare. Find the two rates.' },
        hints: k === 'more' ? ['Three questions: how many others, since when, and what changed for all of them?', 'You can answer the first. Can you answer the second?'] : ['Three questions: how many others, since when, and what changed for all of them?', y1 + ': ' + c(a1) + ' / ' + c(n1) + ' = ' + f(r1) + '. Now do ' + y2 + '.'],
        solution: k === 'more' ? [y2 + ': ' + c(a2) + ' / ' + c(n2) + ' = ' + f(r2) + '. That is one rate at one time.', 'Without an earlier year or another place, you cannot say whether it is rising or usual.', 'Look for the number first. Then ask what changed.'] : [y1 + ': ' + c(a1) + ' / ' + c(n1) + ' = ' + f(r1) + '. ' + y2 + ': ' + c(a2) + ' / ' + c(n2) + ' = ' + f(r2) + '.', k === 'growth' ? 'The count rose because there are more ' + C.who + '. The rate stayed the same.' : k === 'trouble' ? 'The rate hardly moved.' : 'The rate rose about ' + M.fixed(r2 / r1, 1) + ' times, and a shared cause is known.', k === 'issue' ? 'The cause lies in an arrangement that reached many, so a remedy has to reach them all too.' : k === 'both' ? 'The shared cause explains why so many more are affected. ' + nm + '’s own part still counts for ' + nm + '.' : 'No shared cause shows up. What is known points to ' + nm + '’s own life, and that is where help would start.'] });
    },
    remedy: function(r){
      for(;;){
        var J = r.int(9, 20), c = r.pick([0, 3, 4, 5, 6, 7, 8, 9, 10]), tr = some(r, r.int(0, 8), all()), s = state(J, c, tr), h = hs(s); if(c >= J || h.left < 3) continue;
        var P = [], a = r.int(3, 6), b = r.int(2, 4), d = r.int(2, 5), e = r.int(2, 4), un = all().filter(function(p){ return tr.indexOf(p) < 0; }), bench = place(J, c, tr).left.filter(function(p){ return tr.indexOf(p) < 0; }), add = bench.concat(un.filter(function(p){ return bench.indexOf(p) < 0; })).slice(0, a);
        P.push({ key: 'train', t: 'Train ' + a + ' people for a certificate', to: state(J, c, tr.concat(add).sort(function(x, y){ return x - y; })) }); if(J + b <= HI) P.push({ key: 'jobs', t: 'Open ' + b + ' new jobs for anyone', to: state(J + b, c, tr) });
        if(c >= d) P.push({ key: 'drop', t: 'Let ' + d + ' jobs drop the certificate', to: state(J, c - d, tr) }); if(J + e <= HI) P.push({ key: 'cert', t: 'Open ' + e + ' new jobs that ask for a certificate', to: state(J + e, c + e, tr) }); P.push({ key: 'letter', t: 'Teach everyone to write a better application', to: state(J, c, tr) });
        P = M.shuffle(r, P).slice(0, 4); if(P.length < 4) continue; P.forEach(function(p){ p.left = hs(p.to).left; }); var best = P.slice().sort(function(x, y){ return x.left - y.left; }); if(best[0].left === best[1].left || best[0].left >= h.left) continue;
        var W = {}; P.forEach(function(p){ var g = h.left - p.left; W[p.key] = 'Now ' + p.left + (p.left === 1 ? ' is' : ' are') + ' left out' + (g > 0 ? ', ' + g + ' fewer than before. Another plan does better.' : g === 0 ? ', as many as before. ' + (p.key === 'train' ? (h.emptyC ? '' : 'No certificate job was empty, so people only changed places.') : p.key === 'letter' ? 'Every job that people here can fill was filled already.' : p.key === 'cert' ? 'Nobody free has a certificate for the new jobs.' : 'Those jobs were filled already.') : '. That is more than before.'); });
        return base('remedy', { st: s, options: P.map(function(p){ return { key: p.key, t: p.t }; }), to: P.reduce(function(o, p){ o[p.key] = p.to; return o; }, {}), answer: best[0].key, key: best[0].key, practice: '6', level: 'analyze', diff: 3, text: facts(s) + ' ' + h.left + ' are left out. Which plan leaves the fewest people out in this town?', todo: 'A wrong choice plays on the picture, so you can see what it does.', whys: W,
          hints: [h.emptyC ? h.emptyC + ' certificate jobs are empty, and there are ' + (h.least ? h.least + ' fewer jobs than people.' : 'enough jobs in all.') : 'Every job is filled. What could still lower the number?', 'For each plan, ask how many more jobs would be <b>filled</b>.'],
          solution: P.slice().sort(function(x, y){ return x.left - y.left; }).map(function(p){ return p.t + ': ' + p.left + ' left out.'; }).concat(['This compares numbers in one invented town. Cost, pay and time matter for a real choice too, and people weigh them differently.']) });
      }
    },
    make: function(r){
      for(;;){
        var id = r.pick(['train', 'jobs', 'star', 'both', 'both']), J = r.int(9, 20), c = r.pick([0, 3, 4, 5, 6, 7, 8]), tr = some(r, r.int(0, 6), all()), s = state(J, c, tr), h = hs(s), g, text, way, lock = '', hi; if(c >= J || h.left < 2) continue;
        if(id === 'train'){ if(h.fit < 2) continue; var k = r.int(1, h.fit); g = { left: h.left - k }; lock = 'jobs'; text = h.left + ' people are left out. Bring it down to exactly ' + g.left + ' without changing any job.'; way = state(J, c, tr.concat(all().filter(function(p){ return tr.indexOf(p) < 0; }).slice(0, k))); hi = ['You can only train people. Which jobs are waiting for that?', 'Each new certificate fills one empty certificate job. You need ' + k + '.']; }
        else if(id === 'jobs'){ var L = r.int(0, h.left - 1), more = h.left - L; if(J + more > HI) continue; g = { left: L }; lock = 'people'; text = h.left + ' people are left out. Bring it down to exactly ' + L + ' without training anybody.'; way = state(J + more, c, tr); hi = ['Nobody new gets a certificate. So what has to change?', 'Open jobs that ask for nothing, or let certificate jobs drop the condition.']; }
        else if(id === 'star'){ var nm = r.pick(NAMES), bench = place(J, c, tr).left.filter(function(p){ return tr.indexOf(p) < 0; }); if(h.fit || !bench.length) continue; s.star = r.pick(bench); s.name = nm; g = { left: h.left, star: s.star }; lock = 'jobs'; text = nm + ' (marked) is on the bench with ' + (h.left - 1) + ' other' + (h.left === 2 ? '' : 's') + '. Get ' + nm + ' a job without changing any job. Then look at the number.'; way = state(J, c, tr.concat([s.star]), s.star, nm); hi = ['What can one person do to move up the line?', 'Tap ' + nm + ' on the picture.']; }
        else { var E = r.int(1, 7), L2 = r.int(Math.max(1, E - 2), 10); if(J < 1 || 20 - L2 + E < LO || (h.left === L2 && h.empty === E)) continue; g = { left: L2, empty: E }; var J2 = N - L2 + E, T2 = tr.length, c2 = T2 + E; if(J2 > HI || c2 > CMAX || c2 >= J2) continue; text = 'Set the town so that ' + pl(E, 'job is', 'jobs are') + ' empty and ' + pl(L2, 'person is', 'people are') + ' left out at the same time.'; way = state(J2, c2, tr); hi = ['A job stays empty while people wait only if it asks for something they do not have.', 'You need ' + E + ' more certificate jobs than people with a certificate. Then set the number of jobs: ' + (N - L2) + ' filled plus ' + E + ' empty.']; }
        way.tr.sort(function(x, y){ return x - y; }); var hw = hs(way); return base('make', { st: s, id: id, goal: g, lock: lock, way: way, key: g.left, practice: '6', level: 'analyze', diff: id === 'both' ? 3 : 2, text: text, todo: 'Change the town, then press Check.', hints: hi,
          solution: [hw.J + ' jobs, ' + hw.c + ' with a certificate, ' + hw.T + ' people trained: ' + hw.filled + ' filled, ' + hw.empty + ' empty, ' + hw.left + ' left out.', id === 'star' ? 'One person moved up, another moved to the bench. The number did not change.' : id === 'both' ? 'Empty jobs and people without work can exist side by side when the two do not match.' : id === 'train' ? 'Training lowered the number because there were empty jobs that asked for it.' : 'More jobs that people can fill means fewer people left out.'] });
      }
    }
  };
  var CASES = [ // invented places; own: a cause in one life, shared: one that reaches many
    { event: 'lost a job', who: 'workers', what: 'lost their job', where: 'in the town', n: [4000, 6000, 8000], own: ['had missed six shifts without calling', 'had argued with the owner for months'], shared: ['In that year the largest plant in the town closed', 'In that year orders fell at every factory in the valley'] },
    { event: 'was evicted', who: 'renting households', what: 'evicted', where: 'in the county', n: [2000, 4000, 8000], own: ['had stopped opening the landlord’s letters', 'had lent the rent money to a friend'], shared: ['The county had just ended its rent aid', 'Rents had gone up by a third across the county'] },
    { event: 'was late for school most weeks', who: 'students', what: 'often late', where: 'at the school', n: [800, 1200, 1600], own: ['had started to play games far into the night', 'had moved in with an uncle who sleeps late'], shared: ['The new bus timetable arrives after the first bell', 'The bridge on the way to school was closed all year'] },
    { event: 'fell behind on a loan', who: 'borrowers', what: 'behind on a loan', where: 'at the bank', n: [2000, 3000, 6000], own: ['had bought a boat on credit', 'had forgotten to set up the payments'], shared: ['The interest on every loan of this kind had gone up', 'The main employer had cut everyone’s hours'] },
    { event: 'gave up the farm', who: 'farms', what: 'gave up', where: 'in the district', n: [1000, 2000, 4000], own: ['had never kept the books in order', 'had wanted to live by the sea for years'], shared: ['It was the third dry summer in a row', 'The only dairy in the district had stopped buying milk'] },
    { event: 'missed a yearly check-up', who: 'patients', what: 'missed a check-up', where: 'in the area', n: [2000, 4000, 6000], own: ['had written down the wrong date', 'had been on a long trip'], shared: ['The only clinic in the area had closed', 'The bus line to the clinic had been cut'] },
    { event: 'closed a shop', who: 'shops', what: 'closed', where: 'in the city', n: [1000, 2000, 3000], own: ['had wanted to retire early', 'had fallen out with a business partner'], shared: ['A new highway now takes drivers around the city', 'Rents for shops had doubled in the whole city'] },
    { event: 'dropped out of college', who: 'students', what: 'dropped out', where: 'at the college', n: [2000, 5000, 8000], own: ['had chosen a subject to please a relative', 'had been offered a place in a band'], shared: ['The state had cut its student grants', 'The college had doubled its fees'] }
  ];
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s*(people|persons?|jobs?|percent|pct|%)\.?$/i, '').replace(/\s+/g, '').replace(',', '.'); if(!s) return null; return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.type === 'make'){
      var h = hs(a), g = p.goal, w; if(p.lock === 'jobs' && (a.J !== p.st.J || a.c !== p.st.c)) return { ok: false, why: ['The jobs have to stay as they were: ' + p.st.J + ' in all, ' + p.st.c + ' with a certificate.'] };
      if(p.lock === 'people' && !same(a.tr, p.st.tr)) return { ok: false, why: ['Nobody new may be trained in this one.'] };
      if(g.star != null && place(a.J, a.c, a.tr).left.indexOf(g.star) >= 0) return { ok: false, why: [p.st.name + ' is still on the bench. What would move ' + p.st.name + ' up the line?'] };
      if(h.left === g.left && (g.empty == null || h.empty === g.empty)) return { ok: true, why: [] };
      w = 'Now ' + h.left + (h.left === 1 ? ' is' : ' are') + ' left out' + (g.empty == null ? ', and you want ' + g.left + '.' : ' and ' + pl(h.empty, 'job is', 'jobs are') + ' empty. You want ' + g.left + ' and ' + g.empty + '.');
      return { ok: false, why: [w + (g.empty != null && h.empty !== g.empty ? ' Start with the empty jobs.' : '')] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 7.'] };
    if(Math.abs(x - p.key) < 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(m){ return Math.abs(m.value - x) < 1e-9; })[0];
    return { ok: false, why: [s ? s.why : p.unit === 'percent' ? 'Not yet. Find how many are left out, then divide by all ' + N + '.' : 'Not yet. Fill the certificate jobs first, then the others, and count again.'] };
  }
  M.register('jobChairsLab', { N: N, LO: LO, HI: HI, CMAX: CMAX, hall: hall, place: place, line: line, after: after, plain: plain, pl: pl, clamp: clamp, same: same, TYPES: TYPES, NAMES: NAMES, generate: generate, check: check, readNum: readNum });
})(typeof window !== 'undefined' ? window : globalThis);
