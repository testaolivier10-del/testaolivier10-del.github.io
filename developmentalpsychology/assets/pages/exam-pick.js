/* Which questions a Developmental Psychology test gets (docs/developmentalpsychology-spec.md section 1, "Tests"). Pure, no DOM, so
   scripts/test/developmentalpsychology-exams.test.mjs runs this very file. Every test is drawn from the bank when it starts:

     chapter test     one chapter, 20 or 25 questions, an equal share for every topic
     midterm          a range of chapters, 30 or 40 questions, each chapter by how many topics it has
     cumulative final 50 questions over every chapter the same way, at least one from each

   At least half of a test is PROBLEM items (a number, a setup, or any question in a data set) wherever the chosen
   chapters' bank allows. Question sets stay whole and in order.

     DvpExamPick.isProblem(stub)
     DvpExamPick.split(n, weights, caps)              largest-remainder split, capped by what exists
     DvpExamPick.draw(stubs, { chapters, n, rand })   -> { blocks, n, total, problems, problemsAvailable, byChapter }
   stubs are the bank index's ({ id, topic, unit, type, stimulus }); a block is { stimulus, topic, unit, items }. */
(function(root){
  'use strict';
  function isProblem(q){ return !!q.stimulus || q.type === 'numeric' || q.type === 'setup'; }
  function size(bs){ return bs.reduce(function(n, b){ return n + b.items.length; }, 0); }
  function problems(bs){ return bs.reduce(function(n, b){ return n + b.items.filter(isProblem).length; }, 0); }
  function blocksOf(stubs){
    var out = [];
    stubs.forEach(function(q){
      var last = out[out.length - 1];
      if(q.stimulus && last && last.stimulus === q.stimulus && last.topic === q.topic) last.items.push(q);
      else out.push({ stimulus: q.stimulus || null, topic: q.topic, unit: q.unit, items: [q] });
    });
    return out;
  }
  function split(n, weights, caps){
    var keys = Object.keys(weights), tw = keys.reduce(function(s, k){ return s + weights[k]; }, 0), out = {}, sum = 0;
    if(!tw) return out;
    // A question for every key first, while there are enough.
    var live = keys.filter(function(k){ return caps[k] > 0; });
    keys.forEach(function(k){ out[k] = Math.min(caps[k], Math.max(n >= live.length && caps[k] ? 1 : 0, Math.floor(n * weights[k] / tw))); sum += out[k]; });
    function worst(dir){
      var best = null, bv = 0;
      keys.forEach(function(k){
        if(dir > 0 ? out[k] >= caps[k] : out[k] <= 1) return;
        var v = dir * (n * weights[k] / tw - out[k]);
        if(best === null || v > bv){ best = k; bv = v; }
      });
      return best;
    }
    for(var guard = 0; sum !== n && guard < 2000; guard++){
      var k = worst(sum < n ? 1 : -1);
      if(k === null) break;
      if(sum < n){ out[k]++; sum++; } else { out[k]--; sum--; }
    }
    return out;
  }
  function draw(stubs, o){
    var rand = o.rand || Math.random, chapters = o.chapters;
    function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var pool = stubs.filter(function(q){ return chapters.indexOf(q.unit) > -1; }), all = blocksOf(pool);
    var n = Math.min(o.n, pool.length), caps = {}, weights = {}, topics = {};
    chapters.forEach(function(c){
      topics[c] = [];
      pool.forEach(function(q){ if(q.unit === c && topics[c].indexOf(q.topic) < 0) topics[c].push(q.topic); });
      caps[c] = pool.filter(function(q){ return q.unit === c; }).length;
      if(caps[c]) weights[c] = topics[c].length;
    });
    var alloc = split(n, weights, caps), picked = [];
    Object.keys(alloc).forEach(function(c){
      var want = alloc[c], mine = shuffle(all.filter(function(b){ return b.unit === c; })), got = [], per = {};
      topics[c].forEach(function(t){ per[t] = 0; });
      function left(){ return want - size(got); }
      function add(b){ got.push(b); per[b.topic] += b.items.length; mine.splice(mine.indexOf(b), 1); }
      /* The next block of a kind, from the topic that has the fewest questions so far. */
      function next(test){
        var best = null;
        mine.forEach(function(b){ if(test(b) && b.items.length <= left() && (best === null || per[b.topic] < per[best.topic])) best = b; });
        return best;
      }
      var b, half = Math.ceil(want / 2);
      // Question sets up to about half of the chapter's share, then numbers and setups up to half, then the rest.
      while((b = next(function(x){ return x.stimulus && size(got.filter(function(y){ return y.stimulus; })) + x.items.length <= Math.max(half, 3); }))) add(b);
      while(problems(got) < half && (b = next(function(x){ return !x.stimulus && isProblem(x.items[0]); }))) add(b);
      while(left() > 0 && (b = next(function(x){ return !x.stimulus; }))) add(b);
      while(left() > 0 && (b = next(function(){ return true; }))) add(b);
      picked = picked.concat(got);
    });
    /* Short because only whole sets were left: take singles, then the smallest set, from any chosen chapter. */
    function unused(test){ return shuffle(all.filter(function(b){ return picked.indexOf(b) < 0 && test(b); })); }
    var more;
    while(size(picked) < n && (more = unused(function(b){ return b.items.length <= n - size(picked); })[0])) picked.push(more);
    /* Still under half problems: trade other questions for problems, in the same chapter first. */
    var need = Math.ceil(size(picked) / 2);
    while(problems(picked) < need){
      var outs = picked.filter(function(x){ return !x.stimulus && !isProblem(x.items[0]); }), ins = unused(function(x){ return !x.stimulus && isProblem(x.items[0]); }), trade = null;
      outs.some(function(x){ return ins.some(function(y){ if(x.unit === y.unit){ trade = [x, y]; return true; } return false; }); });
      if(!trade) outs.some(function(x){ return ins.some(function(y){ if(size(picked.filter(function(z){ return z.unit === x.unit; })) > 1){ trade = [x, y]; return true; } return false; }); });
      if(!trade) break;
      picked[picked.indexOf(trade[0])] = trade[1];
    }
    var by = {}; picked.forEach(function(x){ by[x.unit] = (by[x.unit] || 0) + x.items.length; });
    return { blocks: shuffle(picked), n: size(picked), total: pool.length, problems: problems(picked), problemsAvailable: problems(all), byChapter: by };
  }
  root.DvpExamPick = { isProblem: isProblem, split: split, draw: draw, blocksOf: blocksOf };
})(typeof window !== 'undefined' ? window : globalThis);
