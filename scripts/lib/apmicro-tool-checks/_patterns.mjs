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

export function hits(step) {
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
  const N = step.options.map(o => { const m = plain(o).replace(/,(\d{3})/g, '$1').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; });
  if (N.every(x => x != null) && new Set(N).size === n) {
    const lo = Math.min(...N), hi = Math.max(...N);
    pick('num-low', N.map((x, i) => x === lo ? i : -1).filter(i => i >= 0)); pick('num-high', N.map((x, i) => x === hi ? i : -1).filter(i => i >= 0));
    pick('num-mid', N.map((x, i) => x !== lo && x !== hi ? i : -1).filter(i => i >= 0));
  }
  return out;
}
