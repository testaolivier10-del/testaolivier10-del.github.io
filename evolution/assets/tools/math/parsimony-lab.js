/* Parsimony Lab model: EvoMath.parsimonyLab (docs/tools-v2-parsimony-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/evolution-tool-checks/parsimony-lab.mjs) and the test run this code.

   A tree is nested pairs of taxon numbers with the outgroup, 0, always first: [0, [1, [2, 3]]]. A site is one letter for each
   taxon ('0' and '1' for a trait that is absent or present).
     fitch(tree, site)     { n, sets, state, changes: [{ clade, from, to }] }: Fitch's algorithm. Up the tree: the states two
                           branches share, or, when they share none, all of them and one change. Down again: each node keeps its
                           parent's state when it can. So the changes drawn are one way to do it with the fewest.
     score(tree, sites)    [changes of each site]; total(tree, sites) their sum
     rooted(m)             every tree of taxa 1..m beside the outgroup: 3, 15, 105, 945 for m = 3, 4, 5, 6
     search(m, sites)      { min, best: [trees], n }: every tree scored
     move(tree, a, b)      cut the branch below clade a, attach it to the branch below clade b; null when that is not a move
     informative(site), least(site)
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.EvoMath;
  if(!M) return;
  function tips(t){ return typeof t === 'number' ? [t] : tips(t[0]).concat(tips(t[1])); }
  function key(t){ return tips(t).sort(function(a, b){ return a - b; }).join('.'); }
  function canon(t){ if(typeof t === 'number') return String(t); return '(' + [canon(t[0]), canon(t[1])].sort().join(',') + ')'; }
  function fitch(tree, site){
    var n = 0, sets = {}, state = {}, changes = [];
    (function up(t){ if(typeof t === 'number') return (sets[key(t)] = [site[t]]); var a = up(t[0]), b = up(t[1]), both = a.filter(function(x){ return b.indexOf(x) >= 0; }); if(!both.length){ n++; both = a.concat(b); } return (sets[key(t)] = both); })(tree);
    (function down(t, from){ var k = key(t), S = sets[k], st = from != null && S.indexOf(from) >= 0 ? from : from == null && S.indexOf(site[0]) >= 0 ? site[0] : S[0]; state[k] = st; if(from != null && st !== from) changes.push({ clade: k, from: from, to: st }); if(typeof t !== 'number'){ down(t[0], st); down(t[1], st); } })(tree, null);
    return { n: n, sets: sets, state: state, changes: changes };
  }
  function score(tree, sites){ return sites.map(function(s){ return fitch(tree, s).n; }); }
  function sum(a){ return a.reduce(function(x, y){ return x + y; }, 0); }
  function total(tree, sites){ return sum(score(tree, sites)); }
  function insertAll(t, x){ var o = [[t, x]]; if(typeof t !== 'number'){ insertAll(t[0], x).forEach(function(a){ o.push([a, t[1]]); }); insertAll(t[1], x).forEach(function(b){ o.push([t[0], b]); }); } return o; }
  var ROOTED = {};
  function rooted(m){ if(ROOTED[m]) return ROOTED[m]; var L = [1], i; for(i = 2; i <= m; i++) L = [].concat.apply([], L.map(function(t){ return insertAll(t, i); })); return (ROOTED[m] = L.map(function(t){ return [0, t]; })); }
  function search(m, sites){ var min = Infinity, best = [], all = rooted(m); all.forEach(function(t){ var s = total(t, sites); if(s < min){ min = s; best = []; } if(s === min) best.push(t); }); return { min: min, best: best, n: all.length }; }
  function counts(site){ var o = {}; site.split('').forEach(function(x){ o[x] = (o[x] || 0) + 1; }); return o; }
  function least(site){ return Object.keys(counts(site)).length - 1; }
  function informative(site){ var c = counts(site); return Object.keys(c).filter(function(k){ return c[k] >= 2; }).length >= 2; }
  function move(tree, a, b){ // a, b: keys of clades inside the ingroup
    var A = null, all = tips(tree).length - 1, inA = a.split('.'); if(a === b || a === '0' || b === '0' || inA.length >= all) return null;
    if(b.split('.').every(function(x){ return inA.indexOf(x) >= 0; })) return null; // a branch cannot hang on itself
    function cut(t){ if(typeof t === 'number') return t; for(var i = 0; i < 2; i++) if(key(t[i]) === a){ A = t[i]; return cut(t[1 - i]); } return [cut(t[0]), cut(t[1])]; }
    var rest = [0, cut(tree[1])], want = b.split('.').filter(function(x){ return inA.indexOf(x) < 0; }).join('.'); if(!A || !want) return null;
    var hit = false; function put(t){ if(!hit && key(t) === want){ hit = true; return [t, A]; } if(typeof t === 'number') return t; var l = put(t[0]); return [l, hit ? t[1] : put(t[1])]; }
    var out = [0, put(rest[1])]; return !hit || canon(out) === canon(tree) ? null : out;
  }

  /* ---- the two real data sets. Rows of the matrix are taxa, columns are traits or insertions */
  function col(all, have){ return all.map(function(t){ return have.indexOf(t) >= 0 ? '1' : '0'; }).join(''); }
  var AN = ['lamprey', 'shark', 'frog', 'lizard', 'pigeon', 'bat', 'mouse'], WH = ['camel', 'pig', 'cow', 'hippo', 'whale'];
  var SETS = {
    animals: { id: 'animals', taxa: AN, unit: 'trait', start: [0, [1, [[2, 3], [[4, 5], 6]]]],
      cols: [{ t: 'jaws', l: 'J', s: col(AN, AN.slice(1)) }, { t: 'four limbs', l: 'L', s: col(AN, AN.slice(2)) }, { t: 'amnion', l: 'A', s: col(AN, AN.slice(3)) }, { t: 'beta-keratin', l: 'K', s: col(AN, ['lizard', 'pigeon']) }, { t: 'feathers', l: 'F', s: col(AN, ['pigeon']) }, { t: 'hair', l: 'H', s: col(AN, ['bat', 'mouse']) }, { t: 'milk', l: 'M', s: col(AN, ['bat', 'mouse']) }, { t: 'wings', l: 'W', s: col(AN, ['pigeon', 'bat']) }] },
    whales: { id: 'whales', taxa: WH, unit: 'insertion', start: [0, [4, [1, [2, 3]]]],
      cols: [['pig', 'cow', 'hippo', 'whale'], ['cow', 'hippo', 'whale'], ['hippo', 'whale'], ['hippo', 'whale'], ['hippo', 'whale'], ['hippo', 'whale'], ['whale']].map(function(h, i){ return { t: 'insertion ' + (i + 1), s: col(WH, h) }; }) }
  };
  function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function word(n){ return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][n] || String(n); }
  function chg(n){ return n + ' change' + (n === 1 ? '' : 's'); }
  // the cause line: what the last move did (was and now are the changes of each column), or how the tree stands
  function chain(D, now, was, min, short){ // short: after a move on a phone the total is left to the big number on the picture
    var T = sum(now), o = [], up = [], dn = [], ex = []; D.cols.forEach(function(c, i){ if(was){ if(now[i] > was[i]) up.push(c.t); if(now[i] < was[i]) dn.push(c.t); } if(now[i] > least(c.s)) ex.push(c.t); });
    function name(a){ return a.length > 3 ? word(a.length) + ' ' + D.unit + 's' : list(a).replace(/insertion (\d)((?:,| and) insertion \d)+/, function(m){ return 'insertions ' + m.replace(/insertion /g, ''); }); }
    if(was && (up.length || dn.length)){ if(dn.length) o.push({ t: name(dn) + ': fewer changes', role: 'fit' }); if(up.length) o.push({ t: name(up) + ': more changes', role: 'extra', join: dn.length ? '+' : undefined }); }
    else if(was) o.push({ t: 'that move changed no count', role: 'fit' });
    else if(ex.length) o.push({ t: name(ex) + ' must change more than once', role: 'extra' }); else o.push({ t: 'every ' + D.unit + ' changes just once', role: 'fit' });
    if(!short || !was || !(min != null && T > min)) o.push({ t: chg(T) + ' in all', role: 'tot' }); if(was && min != null && T > min) o.push({ t: 'a better tree exists', role: 'tot' }); return o;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'one', label: 'Count one site' }, { value: 'score', label: 'Score a tree' }, { value: 'informative', label: 'Informative sites' }, { value: 'misfit', label: 'Sites that do not fit' }, { value: 'pick', label: 'Compare three trees' }, { value: 'best', label: 'Find the best tree' }];
  var TOPIC = 'parsimony', NAMES = ['outgroup', 'P', 'Q', 'R', 'S', 'T', 'U'], BASES = ['A', 'C', 'G', 'T'];
  function randomTree(r, m){ var L = [], i, a, b; for(i = 1; i <= m; i++) L.push(i); L = M.shuffle(r, L); while(L.length > 1){ i = r.int(0, L.length - 1); a = L.splice(i, 1)[0]; i = r.int(0, L.length - 1); b = L.splice(i, 1)[0]; L.push([a, b]); } return [0, L[0]]; }
  function clades(t){ var o = []; (function w(x){ if(typeof x === 'number') return; o.push(tips(x)); w(x[0]); w(x[1]); })(t[1]); return o; }
  function siteOf(r, m, kind, tree){ // clade: fits the tree; tip: one taxon differs; same: no difference; clash: a random group; three: three letters
    var b = M.shuffle(r, BASES.slice()), s = [], i, g; for(i = 0; i <= m; i++) s.push(b[0]);
    if(kind === 'clade'){ g = r.pick(clades(tree).filter(function(c){ return c.length < m; })); g.forEach(function(x){ s[x] = b[1]; }); }
    else if(kind === 'tip') s[r.int(1, m)] = b[1];
    else if(kind === 'clash' || kind === 'three'){ g = M.shuffle(r, s.map(function(_, k){ return k; })).slice(0, r.int(2, Math.max(2, m - 1))); g.forEach(function(x, k){ s[x] = kind === 'three' && k % 2 ? b[2] : b[1]; }); }
    return s.join('');
  }
  function matrix(r, m, kinds, tree){ return M.shuffle(r, kinds).map(function(k){ return siteOf(r, m, k, tree); }); }
  function nw(t){ return typeof t === 'number' ? NAMES[t] : '(' + nw(t[0]) + ', ' + nw(t[1]) + ')'; }
  function groupName(k){ var a = k.split('.').map(function(x){ return NAMES[+x]; }); return a.length === 1 ? a[0] : 'the ancestor of ' + list(a); }
  function says(f){ return f.changes.length ? f.changes.map(function(c){ return c.from + ' to ' + c.to + ' on the branch to ' + groupName(c.clade); }).join('; ') : 'none'; }
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  function slips(k, l){ var seen = {}; return l.filter(function(x){ if(x.value === k || x.value < 0 || seen[x.value]) return false; seen[x.value] = 1; return true; }); }
  function letters(s){ var c = counts(s), min = Object.keys(c).sort(function(a, b){ return c[a] - c[b]; }); return s.length - c[min[min.length - 1]]; }
  var GEN = {
    one: function(r){
      for(;;){ var m = r.int(4, 6), t = randomTree(r, m), s = siteOf(r, m, r.pick(['clash', 'clash', 'clash', 'three', 'clade', 'tip']), t), f = fitch(t, s); if(f.n === 1 && r() < 0.5 || f.n === 0) continue;
        return base('one', { m: m, tree: t, sites: [s], key: f.n, practice: '2', level: 'apply', diff: f.n > 1 ? 2 : 1, text: 'What is the smallest number of changes that can explain this site on this tree?', todo: 'The bases are beside the birds. Work from the tips to the root.',
          slips: slips(f.n, [{ value: letters(s), why: 'You counted birds that differ. Birds that share a branch can inherit one change together.' }, { value: least(s) + 1, why: 'That is how many different bases there are. Count the changes between them.' }, { value: least(s), why: 'That would be enough on the best possible tree. On this one the matching birds sit apart.' }, { value: f.n + 1, why: 'One too many. Can two neighbors have inherited the same change?' }]),
          hints: ['Go from the tips to the root. Where two branches share a base, keep it: no change. Where they share none, keep both and count one change.', 'One way to do it: start with ' + f.state[key(t)] + ' at the root, then put a change only where a branch needs another base.'], solution: ['Fewest changes: ' + f.n + '.', 'One way: ' + says(f) + '.', least(s) < f.n ? 'With ' + word(least(s) + 1) + ' bases, ' + word(least(s)) + ' would be the least on any tree. This site needs more here, so it is a homoplasy on this tree.' : 'With ' + word(least(s) + 1) + ' bases, no tree can do it with fewer.'] }); }
    },
    score: function(r){
      for(;;){ var m = r.int(3, 5), n = r.int(4, 6), t = randomTree(r, m), tr = r() < 0.5 ? t : randomTree(r, m), k = ['same', 'tip', 'clade', 'clash'], i; for(i = 4; i < n; i++) k.push(r.pick(['clade', 'clash', 'tip'])); var S = matrix(r, m, k, tr), c = score(t, S), T = sum(c), inf = sum(c.filter(function(_, j){ return informative(S[j]); })), lo = sum(S.map(least)); if(T === lo && r() < 0.6) continue;
        return base('score', { m: m, tree: t, sites: S, key: T, practice: '4', level: 'apply', diff: 3, text: 'What is the parsimony score of this tree?', todo: 'Add up the fewest changes of all ' + n + ' sites.',
          slips: slips(T, [{ value: inf, why: 'You left out sites that are not informative. They do not choose a tree, but their changes belong to the score.' }, { value: lo, why: 'That is the least any tree could need. On this tree some sites change more than once.' }, { value: S.filter(function(s){ return least(s) > 0; }).length, why: 'You counted sites that vary. Count the changes in each of them.' }, { value: sum(S.map(letters)), why: 'You counted birds that differ. Birds that share a branch can inherit one change together.' }]),
          hints: ['Take one site at a time. A site with one base needs 0. A site where one bird differs needs 1.', 'Now the others: put each change on a branch that leads to as many of the matching birds as possible. Site ' + (c.indexOf(Math.max.apply(null, c)) + 1) + ' needs the most, ' + Math.max.apply(null, c) + '.'], solution: ['Changes by site, 1 to ' + n + ': ' + c.join(' + ') + ' = ' + T + '.', S.some(function(s, j){ return c[j] > least(s); }) ? 'More than their least: site' + mult(S, c) + (c.filter(function(x, j){ return x > least(S[j]); }).length > 1 ? '. Those are homoplasies on this tree.' : '. It is a homoplasy on this tree.') : 'Every site needs only its least, so no tree can beat this one.'] }); }
    },
    informative: function(r){
      for(;;){ var m = r.int(3, 5), n = r.int(5, 7), t = randomTree(r, m), k = ['same', 'tip', 'clash'], i; for(i = 3; i < n; i++) k.push(r.pick(['clade', 'clash', 'tip', 'three', 'same'])); var S = matrix(r, m, k, t), a = pickIdx(S, informative); if(!a.length || a.length > n - 2) continue;
        return base('informative', { m: m, tree: null, sites: S, key: a, tapCols: true, practice: '5', level: 'analyze', diff: 2, text: 'Which sites are informative, so that they can favor one tree over another?', todo: 'Tap every one of them, then press Check.',
          hints: ['Look for at least two different bases, each in at least two birds.', 'There ' + (a.length === 1 ? 'is one' : 'are ' + word(a.length)) + '. A base seen in one bird alone groups nobody.'], solution: S.map(function(s, j){ return 'Site ' + (j + 1) + ': ' + tell(s) + '.'; }) }); }
    },
    misfit: function(r){
      for(;;){ var m = r.int(4, 5), n = r.int(4, 6), t = randomTree(r, m), k = ['clade', 'tip', 'clash'], i; for(i = 3; i < n; i++) k.push(r.pick(['clade', 'clash', 'clash', 'tip'])); var S = matrix(r, m, k, t), c = score(t, S), a = pickIdx(S, function(s, j){ return c[j] > least(s); }); if(!a.length || a.length === n) continue;
        return base('misfit', { m: m, tree: t, sites: S, key: a, tapCols: true, practice: '2', level: 'analyze', diff: 3, text: 'Which sites are homoplasies on this tree? They need more changes here than their number of bases asks for.', todo: 'Tap every one of them, then press Check.',
          hints: ['With two bases, one change is enough if the birds that share the newer base form a clade.', 'There ' + (a.length === 1 ? 'is one' : 'are ' + word(a.length)) + '. Look for birds with the same base that sit on separate branches.'], solution: S.map(function(s, j){ return 'Site ' + (j + 1) + ' needs ' + c[j] + (c[j] > least(s) ? ', and ' + least(s) + ' would do on another tree: a homoplasy.' : least(s) ? ': it fits.' : ': it does not vary.'); }) }); }
    },
    pick: function(r){
      for(;;){ var T = [[0, [3, [1, 2]]], [0, [2, [1, 3]]], [0, [1, [2, 3]]]], n = r.int(4, 7), tie = r() < 0.2, t = r.pick(T), k = ['tip', 'clade', 'clash'], i; for(i = 3; i < n; i++) k.push(r.pick(['clade', 'clash', 'clash', 'tip', 'same'])); var S = matrix(r, 3, k, t), c = T.map(function(x){ return total(x, S); }), lo = Math.min.apply(null, c), w = c.filter(function(x){ return x === lo; }).length; if((w > 1) !== tie) continue; if(!S.some(informative)) continue;
        var N = ['P and Q', 'P and R', 'Q and R'], a = tie ? 'tie' : 'k' + c.indexOf(lo), byS = function(x){ return score(x, S).join(' + ') + ' = ' + total(x, S); }, whys = {}; N.forEach(function(nm, j){ whys['k' + j] = tie ? 'That tree needs ' + c[j] + '. Another tree ' + (c[j] === lo ? 'needs just as many.' : 'needs only ' + lo + '.') : 'That tree needs ' + c[j] + ' changes. Another one needs ' + lo + '.'; }); whys.tie = 'The scores are not equal at the top: one tree needs ' + lo + ', and the next best ' + c.slice().sort(function(x, y){ return x - y; })[1] + '.';
        return base('pick', { m: 3, tree: null, best: T[c.indexOf(lo)], sites: S, key: a, answer: a, whys: whys, practice: '2', level: 'analyze', diff: 2, text: 'Which two of P, Q and R are closest relatives on the most parsimonious tree?', todo: 'Score the three possible trees, or let the informative sites vote.',
          options: N.map(function(x, j){ return { key: 'k' + j, t: x }; }).concat({ key: 'tie', t: 'Two or more trees tie' }), hints: ['Only informative sites can choose. Here those are the sites where two birds share one base and the other two share another.', 'Votes: ' + N.map(function(x, j){ return x + ' ' + votes(S, j); }).join(', ') + '.'], solution: N.map(function(x, j){ return x + ' together: ' + byS(T[j]) + '.'; }).concat(tie ? 'The lowest score, ' + lo + ', comes up more than once. Say so: the data do not decide.' : 'The lowest score wins: ' + lo + '.') }); }
    },
    best: function(r){
      for(;;){ var m = r.int(4, 5), n = r.int(5, 7), t = randomTree(r, m), k = ['tip', 'clash'], i; for(i = 2; i < n; i++) k.push(r.pick(['clade', 'clade', 'clade', 'clash'])); var S = matrix(r, m, k, t), z = search(m, S); if(z.best.length > 3) continue; var st = randomTree(r, m), a = total(st, S); if(a < z.min + 2) continue;
        var b = z.best[0], pair = clades(b).filter(function(c){ return c.length === 2; })[0];
        return base('best', { m: m, tree: st, sites: S, key: z.min, min: z.min, ways: z.best.length, best: b, trees: z.n, practice: '2', level: 'analyze', diff: 3, text: 'Rearrange the tree until no other tree needs fewer changes.', todo: 'Drag a bird or a branch point onto another branch. Then press Check.',
          hints: ['Look for two birds that share a base nobody else has, and make them neighbors.', 'In ' + (z.best.length > 1 ? 'one of the best trees' : 'the best tree') + ', ' + NAMES[pair[0]] + ' and ' + NAMES[pair[1]] + ' are closest relatives, and the score is ' + z.min + '.'], solution: ['A best tree: ' + nw(b) + '.', 'Changes by site: ' + score(b, S).join(' + ') + ' = ' + z.min + '. The tree you were given needs ' + a + '.', 'All ' + z.n + ' possible trees were checked. ' + (z.best.length > 1 ? word(z.best.length).replace(/^./, function(x){ return x.toUpperCase(); }) + ' of them tie for the best.' : 'Only this one needs so few.')] }); }
    }
  };
  function mult(S, c){ var a = pickIdx(S, function(s, j){ return c[j] > least(s); }).map(function(j){ return j + 1; }); return (a.length > 1 ? 's ' : ' ') + list(a); }
  function pickIdx(S, f){ var o = []; S.forEach(function(s, j){ if(f(s, j)) o.push(j); }); return o; }
  function votes(S, j){ var p = [[1, 2], [1, 3], [2, 3]][j]; return S.filter(function(s){ return informative(s) && s[p[0]] === s[p[1]] && s.split('').filter(function(x){ return x === s[p[0]]; }).length === 2; }).length; }
  function tell(s){ var c = counts(s), k = Object.keys(c); return informative(s) ? 'informative, ' + k.filter(function(x){ return c[x] > 1; }).map(function(x){ return x + ' in ' + word(c[x]); }).join(' and ') : k.length === 1 ? 'does not vary' : 'not informative, only ' + k.filter(function(x){ return c[x] > 1; })[0] + ' is in more than one'; }
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function check(p, a){
    if(p.type === 'best'){ var T = total(a, p.sites); return T === p.min ? { ok: true, why: [], n: T } : { ok: false, n: T, why: ['This tree needs ' + T + ' changes. A tree with fewer exists.'] }; }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    if(p.tapCols){
      a = a || []; if(!a.length) return { blank: true, why: ['Tap at least one site at the top of the table.'] };
      var x = a.filter(function(j){ return p.key.indexOf(j) < 0; }), miss = p.key.filter(function(j){ return a.indexOf(j) < 0; }); if(!x.length && !miss.length) return { ok: true, why: [] };
      if(x.length){ var s = p.sites[x[0]]; return { ok: false, why: ['Site ' + (x[0] + 1) + ' does not belong. ' + (p.type === 'misfit' ? 'It needs ' + chg(fitch(p.tree, s).n) + ' here, and no tree can do better.' : least(s) === 0 ? 'It does not vary.' : 'Only one base is in more than one bird, so it groups nobody against the rest.')] }; }
      return { ok: false, why: ['Those are right, and ' + (miss.length === 1 ? 'one more is' : word(miss.length) + ' more are') + ' missing.'] };
    }
    var t = String(a == null ? '' : a).trim(); if(!t) return { blank: true, why: ['Type a number.'] }; if(!/^\d+$/.test(t)) return { blank: true, why: ['Type a whole number.'] };
    if(+t === p.key) return { ok: true, why: [] }; var q = p.slips.filter(function(z){ return z.value === +t; })[0];
    return { ok: false, why: [q ? q.why : +t < p.key ? 'Too few. Somewhere two branches meet that share no base, and that takes a change.' : 'Too many. Look for neighbors that could have inherited one change together.'] };
  }
  M.register('parsimonyLab', { tips: tips, key: key, canon: canon, fitch: fitch, score: score, sum: sum, total: total, rooted: rooted, search: search, least: least, informative: informative, move: move, SETS: SETS, NAMES: NAMES, chain: chain, chg: chg, list: list, nw: nw, TYPES: TYPES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
