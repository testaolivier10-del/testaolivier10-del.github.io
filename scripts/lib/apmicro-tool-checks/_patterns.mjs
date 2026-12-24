/* Option-pattern attacks on a choice step (tools v2 review fix, docs/tools-v2-reviews/micro2-review-2026-12-23.md M1
   and M2): a test-wise student who does not know the economics but reads the options for patterns. Each attack picks a
   set of candidate options from the option texts alone and guesses evenly among them; when it finds no candidate it
   guesses among all the options. hits(step) returns, for each attack, the chance it lands on the key, so a sweep can
   average them and hold each to the 40% bar.

   Each option is split at its first connector ("because", "since", ", as", ", which", ", so", a colon, a semicolon,
   an arrow) into a head (the verdict: who, which way, what) and a reason. The subjects an option names come from
   SUBJECTS, one canonical name for each set of words that mean the same thing in these tools (labor and workers,
   buyers and consumers, more and rises). The attacks:
     head-once, head-twice     an option whose head names a subject that one (two) of the heads name
     any-once, any-twice       the same over the whole option text
     reason-once, reason-twice the same over the reasons
     verdict-most, -fewest     the options whose head says what the most (fewest) heads say (same subjects)
     majority, minority        the option whose parts (split at every connector) appear most (least) often elsewhere
     rank-<k>                  the option at place k when the options are sorted by length (ties shared)
     longest, shortest         the only longest (shortest) option
     stem-echo                 the option sharing the most words with the stem (the problem text and the step label)
     opening-odd, -common      the options whose opening (first two words) no other option has, or the largest
                               group of options opening alike (only when the openings are not all alike or all apart)
     (and, across problems, uniqueWords(): a word only one option has, if it marks the key over 40% of the problems
     where it is that rare; recheck 2026-12-23, N1 to N3)
     num-low, num-high, num-mid when every option leads with its own number: the smallest, largest or a middle one
   (when two options share a number, the number is one side of a two-by-two, a content dimension, not a rank) */
const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ');
const CONNECT = /\s*(?:,\s*)?\b(?:because|since)\b\s*|,\s*(?:as|which|so)\b\s*|\s+and so\s+|\s*:\s*|\s*;\s*|\s+→\s+/i;
const ALLCUT = /\s*(?:,\s*)?\b(?:because|since)\b\s*|,\s*(?:as|which|so|and)\b\s*|\s*:\s*|\s*;\s*|\s+→\s+|\s+and\s+(?:so\s+)?/i;
// Who or what an option names (the side, the input, the verdict word), for the head and whole-option counts.
export const SUBJECTS = [
  ['labor', /\blabor\b|\bworkers?\b/], ['capital', /\bcapital\b|\bmachines?\b/],
  ['buyers', /\bbuyers?\b|\bconsumers?\b/], ['sellers', /\bsellers?\b|\bproducers?\b/],
  ['government', /\bgovernment\b/], ['license', /\blicen[cs]e|\bimporters?\b/], ['total', /\btotal surplus\b/],
  ['even', /\bevenly\b|\bequal shares\b|\bsame share\b|\bsplit\b/], ['neither', /\bneither\b|\bthis mix\b/], ['both', /\bboth\b/],
  ['shortage', /\bshortage\b/], ['surplus', /\ba surplus\b/], ['efficient', /\b(at|to) the efficient\b/], ['marketq', /\b(at|to) the market \d/], ['zero', /\bzero\b/]
];
// The direction an option's verdict takes (more or less), counted in the heads only.
const DIRECTION = [['more', /\bmore\b|\brises?\b|\braises?\b|\bup\b|\bhigher\b|\bgains?\b/], ['less', /\bless\b|\bfewer\b|\bfalls?\b|\blowers?\b|\bdown\b|\blower\b|\blose\b|\bloses\b/]];
// The idea a reason gives, for the reason counts.
export const REASONS = [
  ['perdollar', /per dollar|for each dollar/], ['mp', /\bmp\b|marginal product/], ['mrp', /\bmrp\b/], ['cheap', /cheaper|price per unit/],
  ['elastic', /elastic|responds less/], ['collect', /collected|send the tax|register|goes up/],
  ['excl', /kept (from|out)|stopped from/], ['rival', /leaves less|uses it up/], ['wait', /\bwait/], ['cost', /\bcosts?\b/],
  ['ignore', /ignore|leave out|leaves out/], ['includes', /includes|already count/], ['shift', /\bshift/], ['along', /\balong\b/],
  ['quantity', /quantity (demanded|supplied)|units than/], ['curve', /demand increased|supply increased|demand increase|supply increase/]
];
const find = (L, t) => L.filter(([, re]) => re.test(t.toLowerCase())).map(([n]) => n);
const subj = t => find(SUBJECTS, t), head = t => find(SUBJECTS, t).concat(find(DIRECTION, t)), why = t => find(REASONS, t);
export function split(o) {
  const t = plain(o), m = t.match(CONNECT);
  return m ? { head: t.slice(0, m.index), reason: t.slice(m.index + m[0].length) } : { head: t, reason: '' };
}
const parts = o => plain(o).split(ALLCUT).map(x => x.trim().toLowerCase()).filter(Boolean);

const STOP = new Set('the a an and or of to in on at for by is are it its as be this that with from than more less what which who how does do each one their they them his her not no but so if into out per'.split(' '));
const words = t => plain(t).toLowerCase().replace(/[’']/g, '').split(/[^a-z]+/).filter(w => w.length >= 3 && !STOP.has(w));
export function hits(step, stem) {
  const n = step.options.length, k = step.correct, out = {};
  const pick = (name, cand) => { out[name] = !cand.length ? 1 / n : cand.includes(k) ? 1 / cand.length : 0; };
  const S = step.options.map(split), H = S.map(s => head(s.head)), A = step.options.map(o => subj(plain(o))), R = S.map(s => why(s.reason));
  const byCount = (L, c) => { const cnt = {}; L.forEach(ss => new Set(ss).forEach(x => { cnt[x] = (cnt[x] || 0) + 1; })); return L.map((ss, i) => ss.some(x => cnt[x] === c) ? i : -1).filter(i => i >= 0); };
  pick('head-once', byCount(H, 1)); pick('head-twice', byCount(H, 2));
  pick('any-once', byCount(A, 1)); pick('any-twice', byCount(A, 2));
  pick('reason-once', byCount(R, 1)); pick('reason-twice', byCount(R, 2));
  const sig = H.map(h => h.slice().sort().join('+') || '·'), size = sig.map(x => sig.filter(y => y === x).length);
  const mx = Math.max(...size), mn = Math.min(...size);
  pick('verdict-most', mx === mn ? [] : size.map((x, i) => x === mx ? i : -1).filter(i => i >= 0));
  pick('verdict-fewest', mx === mn ? [] : size.map((x, i) => x === mn ? i : -1).filter(i => i >= 0));
  const P = step.options.map(parts), score = P.map((ps, i) => ps.reduce((a, x) => a + P.filter((q, j) => j !== i && q.includes(x)).length, 0));
  const top = Math.max(...score), low = Math.min(...score);
  pick('majority', top === low ? [] : score.map((x, i) => x === top ? i : -1).filter(i => i >= 0));
  pick('minority', top === low ? [] : score.map((x, i) => x === low ? i : -1).filter(i => i >= 0));
  const L = step.options.map(o => plain(o).length), sorted = [...L].sort((a, b) => b - a);
  // rank-r: pick the option at place r by length; a tie of j options shares those places, 1/j each
  for (let r = 0; r < n; r++) out['rank-' + (r + 1)] = L[k] === sorted[r] ? 1 / L.filter(x => x === sorted[r]).length : 0;
  const longest = L.filter(x => x === sorted[0]).length === 1 ? [L.indexOf(sorted[0])] : [], shortest = L.filter(x => x === sorted[n - 1]).length === 1 ? [L.indexOf(sorted[n - 1])] : [];
  out.longest = longest.includes(k) ? 1 : 0; out.shortest = shortest.includes(k) ? 1 : 0;
  if (stem != null) {
    const sw = new Set(words(stem)), ec = step.options.map(o => new Set(words(o)).size ? [...new Set(words(o))].filter(w => sw.has(w)).length : 0);
    const em = Math.max(...ec), en = Math.min(...ec);
    pick('stem-echo', em > en ? ec.map((x, i) => x === em ? i : -1).filter(i => i >= 0) : []);
  }
  const op = step.options.map(o => plain(o).toLowerCase().split(/\s+/).slice(0, 2).join(' ').replace(/[,:;]$/, ''));
  const og = op.map(x => op.filter(y => y === x).length), ogMax = Math.max(...og), ogMin = Math.min(...og);
  pick('opening-odd', ogMax > 1 && ogMin === 1 ? og.map((x, i) => x === 1 ? i : -1).filter(i => i >= 0) : []);
  pick('opening-common', ogMax > ogMin ? og.map((x, i) => x === ogMax ? i : -1).filter(i => i >= 0) : []);
  const N = step.options.map(o => { const m = plain(o).replace(/,(\d{3})/g, '$1').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; });
  if (N.every(x => x != null) && new Set(N).size === n) {
    const lo = Math.min(...N), hi = Math.max(...N);
    pick('num-low', N.map((x, i) => x === lo ? i : -1).filter(i => i >= 0)); pick('num-high', N.map((x, i) => x === hi ? i : -1).filter(i => i >= 0));
    pick('num-mid', N.map((x, i) => x !== lo && x !== hi ? i : -1).filter(i => i >= 0));
  }
  return out;
}

/* Across problems: for each word, the problems in which exactly one option has it, and how often that option is the
   key. add(step) per problem; worst(minShare) gives the word that marks the key most often among words rare in at
   least minShare of the problems (a word that only the key ever has, like "lose" in N2, scores 100%). */
export function uniqueWords() {
  const W = {}; let n = 0;
  return {
    add(step) {
      n++;
      const sets = step.options.map(o => new Set(words(o))), seen = new Set();
      sets.forEach((ws, i) => ws.forEach(w => { if (seen.has(w)) return; seen.add(w); const holders = sets.filter(x => x.has(w)).length; if (holders !== 1) return; const e = W[w] || (W[w] = { u: 0, k: 0 }); e.u++; if (i === step.correct) e.k++; }));
    },
    worst(minShare = 0.2) {
      let best = { word: null, rate: 0, u: 0 };
      for (const [w, e] of Object.entries(W)) if (e.u >= minShare * n && e.k / e.u > best.rate) best = { word: w, rate: e.k / e.u, u: e.u };
      return best;
    }
  };
}

/* Two more guessers (micro3 review 2026-12-23, must fix 5), kept out of hits() so the earlier groups' tests are
   unchanged; the micro3 depth test runs them on every reason step:
     no-absolute   skip the options with an absolute word (all, every, any, only, at once, never) when some options
                   have one and some do not
     word-majority the option sharing the most distinct words with the other options (opt.stop false: every word,
                   no stop list; recheck item 3) */
const ABS = /\b(all|every|any|only|never)\b|\bat once\b/i;
export function hits2(step, opt = {}) {
  const n = step.options.length, k = step.correct, out = {};
  const pick = (name, cand) => { out[name] = !cand.length ? 1 / n : cand.includes(k) ? 1 / cand.length : 0; };
  const abs = step.options.map(o => ABS.test(plain(o)));
  pick('no-absolute', abs.some(Boolean) && !abs.every(Boolean) ? abs.map((a, i) => a ? -1 : i).filter(i => i >= 0) : []);
  const allWords = t => plain(t).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  const W = step.options.map(o => new Set(opt.stop === false ? allWords(o) : words(o)));
  const sh = W.map((ws, i) => [...ws].filter(w => W.some((v, j) => j !== i && v.has(w))).length);
  const mx = Math.max(...sh), mn = Math.min(...sh);
  pick('word-majority', mx > mn ? sh.map((x, i) => x === mx ? i : -1).filter(i => i >= 0) : []);
  return out;
}
