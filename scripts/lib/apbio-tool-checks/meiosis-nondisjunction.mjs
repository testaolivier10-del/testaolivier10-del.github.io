/* Validator for bio/data/tools/meiosis-nondisjunction.json (simulator).
   Checks the data's shape, every stimulus question and the mini FRQ, then the
   science through the model itself (ApBioMath.meiosis): meiosis halves the
   chromosome number and DNA, without crossing over a cell makes two kinds of
   gametes and all line-ups together make 2^n, crossing over makes the
   sisters differ, nondisjunction in meiosis I gives two n+1 and two n−1
   gametes while in meiosis II it gives one n+1, one n−1 and two n, a gamete
   meeting a normal one gives 2n+1 or 2n−1, mitosis keeps 2n and makes
   identical cells, and every number in the stimulus tables is recomputed
   from the model. */
import { runtime, base, question, frq } from './_shared.mjs';

const SLUG = 'meiosis-nondisjunction';

/* An independent token model of one chromosome pair (or the sex chromosomes) through meiosis, for the validator only
   (review fixes, 2026-12-22): homologs [a, b]; S phase gives each two sisters; a meiosis I error puts both homologs
   in one cell; a meiosis II error (in cell `cell`, whose chromosome it is) puts both sisters in one gamete. Returns
   the two cells after meiosis I and the four gametes (gametes 0, 1 from cell 0; 2, 3 from cell 1), as token lists. */
function tokMeiosis(a, b, where, cell = 0) {
  const cells = where === 'I' ? [[a, a, b, b], []] : [[a, a], [b, b]];
  const gam = [];
  cells.forEach((c, ci) => {
    const chroms = [...new Set(c)];
    const g0 = [], g1 = [];
    for (const t of chroms) {
      const k = c.filter(x => x === t).length; // sisters of each chromosome (a meiosis I error leaves both homologs, each with 2)
      if (where === 'II' && ci === cell) { g0.push(...Array(k).fill(t)); }
      else { for (let i = 0; i < k / 2; i++) { g0.push(t); g1.push(t); } }
    }
    gam.push(g0, g1);
  });
  return { cells: cells.map(c => [...new Set(c)]), gametes: gam };
}
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };

/* Count the chromosomes (practice depth, 2026-12-21; deepened 2026-12-22): 300 problems per context drawn as the page
   draws them (ApBioProblems kind "mei"); every key recomputed here from the givens (n = 2n / 2) and, for the new
   kinds, through the token model above, never through the solver; distinct problems and distinct answer sets per
   mode counted. */
export function checkPractice(data, n = 300) {
  const errs = [], count = {}, answers = {};
  const { M, P } = runtime();
  const pr = data.practice;
  if (!pr) return { errs, count, answers };
  if (!P.generate.mei || !P.solve.mei) return { errs: ['ApBioProblems has no "mei" kind'], count, answers };
  const seen = {}, ans = {};
  for (const c of pr.contexts || []) {
    if (!c.id || !c.topic || !c.organism || !Number.isInteger(c.n2) || c.n2 % 2 || c.n2 < 4) { errs.push(`practice context ${c.id}: id, topic, organism and an even 2n`); continue; }
    if (c.lineups && c.n2 / 2 > 24) errs.push(`practice context ${c.id}: lineups only where n is 24 or less`);
    if (c.named && c.n2 !== 46) errs.push(`practice context ${c.id}: named trisomies are human (2n = 46)`);
    for (let s = 1; s <= n; s++) {
      const r = M.rng(s * 7919 + c.id.length), x = P.generate.mei(r, c), sol = P.solve.mei(x), w = `practice ${c.id} seed ${s} (${x.mode})`, h = c.n2 / 2;
      const key = k => { const p = sol.parts.find(q => q.key === k); return p ? (p.type === 'num' ? p.answer : p.correct) : undefined; };
      const opt = k => { const p = sol.parts.find(q => q.key === k); return p && p.type === 'choice' ? p.options[p.correct] : undefined; };
      const txt = String(x.text || '').replace(/<[^>]+>/g, '');
      if (!x.text || !sol.parts.length || !sol.steps.length) errs.push(`${w}: text, parts and steps are required`);
      if (x.mode === 'mi') { if (key('plus') !== h + 1 || key('minus') !== h - 1 || key('normal') !== 0) errs.push(`${w}: keys`); if (x.gametes.filter(v => v === h).length !== 0) errs.push(`${w}: gametes`); }
      else if (x.mode === 'mii') { if (key('cells') !== h || key('plus') !== h + 1 || key('normal') !== 2) errs.push(`${w}: keys`); if (x.gametes.filter(v => v === h).length !== 2) errs.push(`${w}: gametes`); }
      else if (x.mode === 'diagnose') { const nn = x.gametes.filter(v => v === h).length, want = nn === 4 ? 2 : nn === 2 ? 1 : 0; if (key('when') !== want || key('zyg') !== Math.max(...x.gametes) + h) errs.push(`${w}: keys`); if (!/At most one/.test(txt)) errs.push(`${w}: say that at most one error happened`); }
      else if (x.mode === 'zygote') { if (key('z') !== x.gam + h || key('name') !== (x.gam > h ? 0 : x.gam < h ? 1 : 2)) errs.push(`${w}: keys`); }
      else if (x.mode === 'lineups') { if (!c.lineups || key('lu') !== 2 ** h) errs.push(`${w}: key`); }
      else if (x.mode === 'stage') {
        const where = /In meiosis I, the two homologs/.test(txt) ? 'I' : 'II', met = /metaphase II/.test(txt), plus = /got both|two copies/.test(txt) && !/where the sisters will/.test(txt);
        const T = tokMeiosis('a', 'b', where, 0);
        let pairCount;
        if (met) pairCount = where === 'II' ? T.cells[0].length : (plus ? 2 : 0);              // chromosomes of the pair in that cell
        else pairCount = (plus ? T.gametes.find(g => g.length === 2) : T.gametes.find(g => g.length === 0)).length;
        const chr = h - 1 + pairCount, ctd = met ? 2 * chr : chr;
        if (key('chr') !== chr || key('ctd') !== ctd) errs.push(`${w}: keys (want ${chr}, ${ctd})`);
      }
      else if (x.mode === 'origin') {
        const homologs = /one that the .* inherited from its mother and one from its father/.test(txt);
        const can = ['I', 'II'].filter(wh => [0, 1].some(cell => tokMeiosis('M', 'P', wh, cell).gametes.some(g => g.length === 2 && (homologs ? g[0] !== g[1] : g[0] === g[1]))));
        if (can.length !== 1) { errs.push(`${w}: the evidence must fit exactly one division (${can})`); continue; }
        const T = tokMeiosis('M', 'P', can[0], 0), gi = T.gametes.findIndex(g => g.length === 2), mate = T.gametes[gi ^ 1];
        if (key('when') !== (can[0] === 'I' ? 0 : 1) || key('mate') !== h - 1 + mate.length || key('normal') !== T.gametes.filter(g => g.length === 1).length) errs.push(`${w}: keys`);
      }
      else if (x.mode === 'sex') {
        if (!c.xy) errs.push(`${w}: sex chromosome problems only in xy contexts`);
        const fa = /the father's sex chromosomes/.test(txt), where = /in meiosis I \(/.test(txt) ? 'I' : 'II';
        const sc = (txt.match(/in the cell with the (X|Y)/) || [])[1];
        const T = fa ? tokMeiosis('X', 'Y', where, sc === 'Y' ? 1 : 0) : tokMeiosis('X', 'X', where, 0);
        const none = /with no sex chromosome|with no X/.test(txt);
        const pool = T.gametes.filter((g, i) => (none ? g.length === 0 : g.length === 2) && (where === 'I' || !fa || Math.floor(i / 2) === (sc === 'Y' ? 1 : 0)));
        const other = fa ? 'X' : /carrying a Y/.test(txt) ? 'Y' : 'X';
        if (!pool.length) { errs.push(`${w}: no such gamete`); continue; }
        const kids = new Set(pool.map(g => { const t = [...g, other]; const k = t.filter(v => v === 'X').join('') + t.filter(v => v === 'Y').join(''); return k.length === 1 ? k + 'O' : k; }));
        if (kids.size !== 1 || opt('kary') !== [...kids][0] || key('z') !== c.n2 - 2 + (none ? 1 : 3)) errs.push(`${w}: keys (${[...kids]}, ${opt('kary')})`);
      }
      else if (x.mode === 'sexinv') {
        if (!c.xy) errs.push(`${w}: sex chromosome problems only in xy contexts`);
        const k = (x.text.match(/born <b>(\w+)<\/b>/) || [])[1];
        const ev = [[/two Y chromosomes both came from its father/, t => t.filter(v => v === 'F:Y').length === 2],
          [/One X and the Y came from its father/, t => t.includes('F:X') && t.includes('F:Y')],
          [/Two of its X chromosomes came from its father/, t => t.filter(v => v === 'F:X').length === 2],
          [/her two different X chromosomes/, t => t.includes('M:Xa') && t.includes('M:Xb')],
          [/identical copies of one of her X/, t => t.filter(v => v === 'M:Xa').length === 2 || t.filter(v => v === 'M:Xb').length === 2]].find(e => e[0].test(txt));
        if (!k || !ev) { errs.push(`${w}: karyotype or evidence not understood`); continue; }
        const OPTS = [['F', 'I'], ['F', 'II'], ['M', 'I'], ['M', 'II']], fit = [];
        OPTS.forEach(([par, wh], oi) => {
          const homs = par === 'F' ? ['F:X', 'F:Y'] : ['M:Xa', 'M:Xb'], normal = par === 'F' ? [['M:Xa'], ['M:Xb']] : [['F:X'], ['F:Y']];
          const ok = [0, 1].some(cell => tokMeiosis(homs[0], homs[1], wh, cell).gametes.filter(g => g.length !== 1).some(g => normal.some(o => { const t = [...g, ...o], kk = t.filter(v => /X/.test(v)).length, ky = t.filter(v => /Y/.test(v)).length; return 'X'.repeat(kk) + 'Y'.repeat(ky) === k && ev[1](t); })));
          if (ok) fit.push(oi);
        });
        if (fit.length !== 1 || key('who') !== fit[0] || key('gam') !== h + 1 || key('z') !== c.n2 + 1) errs.push(`${w}: keys (fits ${fit})`);
      }
      else if (x.mode === 'named') {
        if (!c.named) errs.push(`${w}: named trisomies only in the human context`);
        const wh = /meiosis II/.test(txt) ? 'II' : 'I', T = tokMeiosis('a', 'b', wh, 0);
        if (key('copies') !== 3 || key('total') !== c.n2 + 1 || key('gam') !== h + 1 || key('many') !== T.gametes.filter(g => g.length === 2).length) errs.push(`${w}: keys`);
        if (!/trisomy (21|18|13) \((Down|Edwards|Patau) syndrome\)/.test(txt) || !{ 21: 'Down', 18: 'Edwards', 13: 'Patau' }[txt.match(/trisomy (\d+)/)[1]] || !txt.includes({ 21: 'Down', 18: 'Edwards', 13: 'Patau' }[txt.match(/trisomy (\d+)/)[1]])) errs.push(`${w}: trisomy name`);
      }
      else if (x.mode === 'luinv') {
        const kinds = Number((txt.match(/make ([\d,]+) different kinds/) || [])[1].replace(/,/g, '')), pairs = Math.log2(kinds);
        if (!c.lineups || !Number.isInteger(pairs) || key('pairs') !== pairs || key('dip') !== 2 * pairs || 2 * pairs !== c.n2) errs.push(`${w}: keys`);
        if (/2n = /.test(txt)) errs.push(`${w}: the inverse must not give 2n`);
      }
      else if (x.mode === 'lumat') { let mixed = 0; for (let k2 = 1; k2 < h; k2++) mixed += binom(h, k2); if (!c.lineups || key('onein') !== 2 ** h || key('mixed') !== mixed) errs.push(`${w}: keys`); }
      else if (x.mode === 'luzyg') { if (!c.lineups || h > 12 || key('each') !== 2 ** h || BigInt(key('zyg')) !== 2n ** BigInt(2 * h)) errs.push(`${w}: keys`); }
      else errs.push(`${w}: unknown mode`);
      for (const p of sol.parts) for (const sl of p.slips || []) if (p.type === 'num' && Math.abs(sl.value - p.answer) <= p.tol) errs.push(`${w}: a slip is graded right in ${p.key}`);
      if (/ - |—/.test(x.text)) errs.push(`${w}: a dash used as punctuation`);
      if (/\ba [aeiou]/i.test(txt) || /\bA [aeiou]/.test(sol.steps.join(' '))) errs.push(`${w}: "a" before a vowel`);
      (seen[x.mode] = seen[x.mode] || new Set()).add(JSON.stringify([c.id, x.text, x.gametes, x.cells, x.gam]));
      (ans[x.mode] = ans[x.mode] || new Set()).add(JSON.stringify(sol.parts.map(p => p.type === 'num' ? p.answer : p.correct)));
    }
  }
  for (const k in seen){ count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}
/* Floors on distinct problems and distinct answer sets per mode (300 draws per context in check(); set 2026-12-22
   a little under what the generator reaches, so a change that thins a mode fails the build). */
export const FLOORS = {
  problems: { mi: 30, mii: 60, diagnose: 100, zygote: 40, lineups: 12, stage: 90, origin: 70, sex: 60, sexinv: 40, named: 6, luinv: 12, lumat: 12, luzyg: 8 },
  answers: { mi: 15, mii: 15, diagnose: 40, zygote: 40, lineups: 10, stage: 45, origin: 28, sex: 28, sexinv: 28, named: 2, luinv: 10, lumat: 10, luzyg: 6 }
};
const grp = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* The rows a table's "check" spec gives (also used to write the tables). */
export function expectedRows(ck, M) {
  const Me = M.meiosis;
  if (ck.x === 'gametes') return ck.conds.map((c, i) => {
    const r = Me.simulate(c);
    return [ck.labels[i], ...r.gametes.map(g => `${g.n} (${g.label})`), String(r.kinds)];
  });
  if (ck.x === 'zygotes') return ck.conds.map((c, i) => {
    const r = Me.simulate(c);
    return [ck.labels[i], ...r.gametes.map(g => `${g.zygote} (${g.zlabel})`)];
  });
  if (ck.x === 'combos') return ck.ns.map(n => [String(n), String(2 * n), grp(Math.pow(2, n))]);
  throw new Error(`unknown check x "${ck.x}"`);
}

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, SLUG, map, errs, 'simulator');
  const Me = M.meiosis;
  if (!Me) { errs.push('ApBioMath.meiosis is missing'); return errs; }
  const opts = (data.pairs || {}).options || [];
  if (!opts.length || !opts.every(o => Number.isInteger(o.value) && o.value >= 1 && o.value <= 4)) errs.push('pairs.options: 1-4 homologous pairs each');
  if (!opts.some(o => o.value === (data.pairs || {}).value)) errs.push('pairs.value must be one of the options');
  const ids = (data.stages || []).map(s => s.id);
  if (JSON.stringify(ids) !== JSON.stringify(Array.from(Me.STAGES))) errs.push(`stages must be, in order: ${Array.from(Me.STAGES).join(', ')}`);
  for (const s of data.stages || []) if (!s.name || !s.text) errs.push(`stage ${s.id}: name and text are required`);
  for (const k of [2, 3]) {
    const n = Me.simulate({ pairs: k }), dna = st => n.stages.find(x => x.id === st).dna;
    if (!n.gametes.every(g => g.n === k && g.label === 'n' && g.zygote === 2 * k)) errs.push(`2n = ${2 * k}: normal meiosis must give four gametes of n = ${k}`);
    if (!(dna('g1')[0] === 2 && dna('s')[0] === 4 && dna('mei1').every(x => x === 2) && dna('gametes').every(x => x === 1))) errs.push('DNA per cell must go 2, 4, 2 (each cell after meiosis I), 1 (each gamete)');
    if (n.kinds !== 2) errs.push('without crossing over one cell makes two kinds of gametes');
    if (Me.series({ pairs: k }).kinds !== 2 ** k) errs.push(`every line-up together must give 2^n = ${2 ** k} kinds of gametes`);
    if (!(Me.series({ pairs: k, cross: true }).kinds > 2 ** k)) errs.push('crossing over must add kinds of gametes beyond 2^n');
    if (Me.simulate({ pairs: k, cross: true }).kinds !== 4) errs.push('with crossing over the sisters differ, so one cell makes four kinds of gametes');
    for (let p = 0; p < k; p++) {
      const one = Me.simulate({ pairs: k, nd: 'I', ndPair: p }).gametes.map(g => g.label).sort().join(',');
      if (one !== 'n+1,n+1,n−1,n−1') errs.push(`nondisjunction in meiosis I must give two n+1 and two n−1 gametes (${one})`);
      for (const cell of [0, 1]) {
        const r = Me.simulate({ pairs: k, nd: 'II', ndPair: p, ndCell: cell });
        const two = r.gametes.map(g => g.label).sort().join(',');
        if (two !== 'n,n,n+1,n−1') errs.push(`nondisjunction in meiosis II must give one n+1, one n−1 and two n gametes (${two})`);
        if (!r.gametes.every(g => g.zygote === g.n + k)) errs.push('a zygote is the gamete plus a normal gamete of n');
        const extra = r.gametes.find(g => g.label === 'n+1');
        if (!extra || extra.trisomy !== p || extra.zlabel !== '2n+1') errs.push('the n+1 gamete must give a zygote trisomic for the pair that did not separate');
      }
    }
    const mi = Me.mitosis({ pairs: k });
    if (!(mi.identical && mi.counts.every(x => x === 2 * k))) errs.push('mitosis must give two cells with 2n chromosomes, identical to the parent cell');
  }
  if (JSON.stringify(Me.simulate({ pairs: 3, cross: true })) !== JSON.stringify(Me.simulate({ pairs: 3, cross: true }))) errs.push('the model must be deterministic');
  // the stimulus tables, recomputed from the model
  for (const [sid, s] of Object.entries(data.stimuli || {})) for (const t of s.tables || []) {
    if (!t.check) { errs.push(`${sid}: every table needs a "check" spec`); continue; }
    let want;
    try { want = expectedRows(t.check, M); } catch (e) { errs.push(`${sid}: ${e.message}`); continue; }
    if (t.rows.length !== want.length) { errs.push(`${sid} "${t.caption}": ${t.rows.length} rows, the check gives ${want.length}`); continue; }
    want.forEach((row, i) => row.forEach((v, j) => {
      if (t.rows[i][j] !== v) errs.push(`${sid} "${t.caption}": row ${i + 1} column ${j + 1} says ${t.rows[i][j]}, the model gives ${v}`);
    }));
  }
  const qids = new Set();
  for (const q of data.questions || []) question(q, SLUG, map, data.stimuli, errs, qids);
  const n = (data.questions || []).length;
  if (n < 3 || n > 5) errs.push(`a simulator has 3-5 stimulus questions (${n})`);
  // the numeric item: 2^n for the species named in it
  const qn = (data.questions || []).find(q => q.id === `${SLUG}:cells:2`);
  if (qn && qn.numeric.answer !== 2 ** 4) errs.push(`${SLUG}:cells:2: answer ${qn.numeric.answer}, 2^4 = 16`);
  if (!data.frq) errs.push('a simulator ends with a mini FRQ'); else frq(data.frq, SLUG, map, errs);
  const pr = checkPractice(data, 300);
  errs.push(...pr.errs.slice(0, 20));
  if (data.practice) for (const k in FLOORS.problems) {
    if (!(pr.count[k] >= FLOORS.problems[k])) errs.push(`Count the chromosomes too thin in ${k}: ${pr.count[k]} problems (floor ${FLOORS.problems[k]})`);
    if (!(pr.answers[k] >= FLOORS.answers[k])) errs.push(`Count the chromosomes too thin in ${k}: ${pr.answers[k]} answer sets (floor ${FLOORS.answers[k]})`);
  }
  return errs;
}
