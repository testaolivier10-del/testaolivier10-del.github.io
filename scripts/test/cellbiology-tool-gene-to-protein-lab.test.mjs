/* Gene to Protein Lab: its model (cellbiology/assets/tools/math/gene-to-protein-lab.js) against a second reader written here, what
   each kind of change does in many genes, the film of a gene at work, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, TABLE } from '../lib/cellbiology-tool-checks/gene-to-protein-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('gene-to-protein-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'gene-to-protein-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), genes = Array.from({ length: 30 }, (_, i) => X.makeGene(M.rng(i * 31 + 7))), id = (g, i) => g.bases[i].id;
const go = (g, eds) => { const e0 = X.express(g), e = X.express(g, X.applyAll(g, eds)); return { e0, e, c: X.compare(e0, e) }; }, sub = (g, i, b) => ({ op: 'sub', id: id(g, i), b });

test('a normal gene: the signals are where a cell looks for them, and it is read as a second reader reads it', () => {
  for (const g of genes) { const e = X.express(g), s = e.dna, L = g.L;
    assert.equal(s.slice(L.box, L.box + 6), 'TATAAA'); assert.equal(L.tss - L.box, 30, 'the TATA box lies 30 before the first RNA base'); assert.equal(s.slice(L.don, L.don + 2), 'GT'); assert.equal(s.slice(L.acc - 2, L.acc), 'AG'); assert.equal(s[L.br], 'A');
    assert.ok(L.acc - L.br >= 18 && L.acc - L.br <= 50, `branch point ${L.acc - L.br} before the end`); assert.equal(s.slice(L.sig, L.sig + 6), 'AATAAA'); const after = L.cut - (L.sig + 5); assert.ok(after >= 10 && after <= 30, 'cut 10 to 30 after the signal');
    const m = (s.slice(L.tss, L.don) + s.slice(L.acc, L.cut + 1)).replace(/T/g, 'U'); assert.equal(e.mrna, m); assert.equal(e.pre, s.slice(L.tss, L.cut + 1).replace(/T/g, 'U')); let p = '', i = m.indexOf('AUG'); assert.match(m[i - 3], /[AG]/); assert.equal(m[i + 3], 'G'); for (; TABLE[m.slice(i, i + 3)] !== '*'; i += 3) p += TABLE[m.slice(i, i + 3)]; assert.equal(e.protein, p); assert.equal(e.stop, i); assert.equal(p.length, g.n);
    e.map.forEach((k, j) => { assert.equal(X.inMrna(e, k), j); assert.equal(e.mrna[j], X.rna(s[k])); }); for (let k = L.don; k < L.acc; k++) assert.equal(X.inMrna(e, k), null); }
});

test('every single change in many genes: the same DNA always gives the same result, and the rules hold', () => {
  for (const g of genes.slice(0, 12)) { const seen = {}, L = g.L, e0 = X.express(g); for (let i = 0; i < g.bases.length; i++) for (const ed of [...'ACGT'].flatMap(b => [{ op: 'sub', id: i, b }, { op: 'add', id: i, b }]).concat([{ op: 'del', id: i }])) {
    if (ed.op === 'sub' && g.bases[i].b === ed.b) continue; const e = X.express(g, X.applyAll(g, [ed])), c = X.compare(e0, e), sum = JSON.stringify([e.pre, e.mrna, e.protein, e.few, e.fail]), at = `${ed.op} ${ed.b || ''} at ${i}`;
    if (seen[e.dna]) assert.equal(sum, seen[e.dna], `${at}: one DNA, two results`); seen[e.dna] = sum; const ch = X.chain(g, [ed], e0, e); assert.ok(ch.length >= 2 && !/undefined|NaN/.test(JSON.stringify(ch)), at);
    if (ed.op === 'sub' && !e.few) assert.equal(e.pre.length, e0.pre.length, `${at}: no change of one base for another alters the length of the pre-mRNA`); if (ed.op === 'sub' && !e.few && !e.fail) assert.equal(e.mrna.length, e0.mrna.length, at);
    if (ed.op === 'sub' && i < L.box) assert.deepEqual([c.pre.state, c.mrna.state, c.protein.state], ['same', 'same', 'same']); if (ed.op === 'sub' && i > L.don + 1 && i < L.acc - 2 && i !== L.br) { assert.equal(c.pre.state, 'changed'); assert.equal(c.mrna.state, 'same'); assert.equal(c.protein.state, 'same'); }
    if (ed.op === 'sub' && [L.don, L.don + 1, L.br, L.acc - 1, L.acc - 2].includes(i)) { assert.ok(e.fail, at); assert.equal(e.mrna.length, e0.mrna.length + L.acc - L.don); }
    if (/same protein/.test(JSON.stringify(ch))) assert.equal(e.protein, e0.protein, at); if (/cut short/.test(JSON.stringify(ch))) assert.ok(e0.protein.startsWith(e.protein) && e.protein.length < e0.protein.length, at); if (/no protein/.test(JSON.stringify(ch))) assert.equal(e.protein, '', at); } }
});

test('the ready made changes do what their buttons say, in every gene', () => {
  for (const g of genes) { const is = (t, f) => { const eds = X.tryEdits(g, t); if (eds) { const r = go(g, eds); f(r, eds); } return !!eds; };
    is('third', ({ c }) => { assert.equal(c.mrna.n, 1); assert.equal(c.protein.state, 'same'); }); is('second', ({ c }) => assert.equal(c.protein.kind, 'one'));
    is('stop', ({ c, e, e0 }) => { assert.equal(c.protein.kind, 'short'); assert.equal(e.pre.length, e0.pre.length, 'a stop codon does not stop transcription'); assert.equal(e.mrna.length, e0.mrna.length); });
    is('lose1', ({ c, e, e0 }) => { assert.equal(c.protein.kind, 'shift'); assert.equal(e.mrna.length, e0.mrna.length - 1); }); is('lose3', ({ c, e, e0 }) => { assert.equal(c.protein.kind, 'lost'); assert.equal(e.protein.length, e0.protein.length - 1); });
    assert.ok(is('intron', ({ c }) => { assert.equal(c.pre.state, 'changed'); assert.equal(c.mrna.state, 'same'); })); assert.ok(is('splice', ({ e }) => assert.equal(e.fail, 'start'))); assert.ok(is('box', ({ e, c }) => { assert.equal(e.few, 'box'); assert.ok(c.pre.same && c.protein.same, 'the few that are made are normal'); })); }
});

test('start, stop, tail and more than one change', () => {
  for (const g of genes) { const L = g.L, e0 = X.express(g); let r = go(g, [sub(g, L.atg, 'C')]); assert.ok(r.e.start < 0 || r.e.start > r.e0.start); assert.notEqual(r.e.protein, r.e0.protein);
    if (g.bases[L.stop].b === 'T') { r = go(g, [sub(g, L.stop, 'C')]); assert.ok(r.e.protein.startsWith(r.e0.protein) && r.e.protein.length > r.e0.protein.length); assert.equal(r.c.protein.kind, 'long'); assert.equal(r.e.pre.length, r.e0.pre.length); }
    r = go(g, [sub(g, L.sig + 2, 'G')]); assert.equal(r.e.few, 'tail'); r = go(g, [sub(g, L.box + 4, 'T')]); assert.equal(r.e.few, '', 'TATATA still works');
    const back = X.applyAll(g, [sub(g, 60, 'A'), sub(g, 60, g.bases[60].b)]); assert.equal(X.express(g, back).dna, e0.dna); r = go(g, [{ op: 'del', id: L.atg + 5 }, { op: 'del', id: L.atg + 8 }, { op: 'del', id: L.atg + 11 }]); assert.equal(r.e0.protein.length - r.e.protein.length === 1 || r.e.protein.length < r.e0.protein.length, true); }
});

test('the film: RNA grows, nothing jumps back, and the chain grows one amino acid a codon', () => {
  for (const g of genes.slice(0, 6)) for (const t of ['', 'stop', 'splice', 'box']) { const e = t ? go(g, X.tryEdits(g, t)).e : X.express(g), end = X.runEnd(e); let a = X.run(e, 0);
    for (let s = 0; s <= end + 1e-9; s += 0.5) { const o = X.run(e, s); assert.ok(o.made >= a.made && o.aas >= a.aas && o.aas - a.aas <= 1 && o.exp >= a.exp, `${t} ${s}`); if (o.splice > 0) assert.equal(o.made, e.pre.length, 'spliced after it is copied'); if (o.aas) assert.equal(o.exp, 1, 'read only in the cytosol'); const c = X.runChain(e, s); assert.ok(c.length > 1 && !/undefined|NaN/.test(JSON.stringify(c)), `${t} ${s}`); a = o; }
    const z = X.run(e, end); if (t === 'box') { assert.equal(z.made, 0); assert.equal(z.aas, 0); } else { assert.equal(z.made, e.pre.length); assert.equal(z.aas, e.protein.length); assert.equal(z.id, 'done'); } }
});

test('copying the DNA: both new strands are complete at the end, and pieces only grow away from the fork', () => {
  const n = 193; let a = X.copyState(n, 0); for (let f = 0; f <= X.copyEnd(n); f++) { const s = X.copyState(n, f); assert.ok(s.lead >= a.lead && s.lead <= n); s.lag.forEach((g, i) => { if (a.lag[i]) assert.ok(g.tip <= a.lag[i].tip); assert.ok(g.b <= f, 'a piece starts on opened DNA'); }); a = s; }
  assert.equal(X.copyState(n, X.copyEnd(n) - 22).lead, n); assert.ok(X.copyState(n, X.copyEnd(n) - 22).lag.every(g => g.sealed)); assert.equal(X.copyState(n, X.copyEnd(n) - 22).lag.length, Math.ceil(n / X.OKA));
});

test('typed answers are read forgivingly', () => {
  for (const [s, v] of [['Met-Ala', 'MA'], ['met ala', 'MA'], ['MetAla', 'MA'], ['MA', 'MA'], ['m a', 'MA'], ['methionine, glutamic acid', 'ME'], ['N-Met-Ala-C', 'MA'], ['H2N-Met-Ala-COOH', 'MA'], ['Met–Ala–Stop', 'MA'], ['Met Ala Cys', 'MAC'], ['MAC', 'MAC'], ['M-A-C', 'MAC']]) assert.equal(X.readAas(s), v, s); assert.equal(X.readAas(' '), null); assert.ok(Number.isNaN(X.readAas('Met-Xyz'))); assert.equal(X.readNum('1,250 bases'), 1250); assert.equal(X.readNum('1.2 kb'), 1200);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, planted mistakes are caught, and problems vary', () => {
  for (const t of X.TYPES) { assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
    for (const s of new Set(X.SUBS[t.value][1])) { const p = arr(X.generate(M.rng(seedOf(4)), t.value, s)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else if (typeof p.key === 'string') p.key = (p.key[0] === 'A' ? 'C' : 'A') + p.key.slice(1); else p.key += 7; recheck(p, 'planted', e); assert.ok(e.some(x => /solved/.test(x)), `${t.value} ${s}: ${e}`); }
    const all = Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), n = new Set(all.map(p => p.text + JSON.stringify([p.strands, p.map, p.table, p.options]))).size; assert.ok(n >= 200, `${t.value}: ${n}`); }
});

test('the page script parses, and the tool is registered, Premium, on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'gene-to-protein-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'gene-to-protein-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
