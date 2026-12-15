/* Pedigrees (genetics/assets/tools/gen-pedigree.js): the family's data is checked, laid out with standard
   generation and person numbers, drawn as an accessible SVG and put into words. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Pedigree as P } from '../lib/genetics-mathlib.mjs';

const fam = () => ({ trait: 'cystic fibrosis', mode: 'AR', people: [
  { id: 'dad', sex: 'm', carrier: true }, { id: 'mom', sex: 'f', carrier: true, deceased: true },
  { id: 'ann', sex: 'f', parents: ['dad', 'mom'] }, { id: 'bob', sex: 'm', affected: true, proband: true, parents: ['dad', 'mom'] },
  { id: 'eve', sex: 'f', parents: ['dad', 'mom'] }, { id: 'sam', sex: 'm' }, { id: 'kid', sex: 'u', parents: ['eve', 'sam'] },
] });
const list = x => JSON.parse(JSON.stringify(x));

test('a sound family passes, with generations and numbers worked out', () => {
  assert.deepEqual(list(P.check(fam())), []);
  const n = Object.fromEntries(P.layout(fam()).people.map(p => [p.id, p.n]));
  assert.equal(n.dad, 'I-1'); assert.equal(n.mom, 'I-2'); assert.equal(n.bob, 'II-2'); assert.equal(n.kid, 'III-1');
});

test('the drawing: a role, a label, one symbol a person, and a viewBox that fits a phone', () => {
  const svg = P.svg(fam());
  assert.match(svg, /^<svg[^>]*role="img"/);
  assert.match(svg, /aria-label="[^"]{20,}"/);
  assert.equal((svg.match(/>(I|II|III)-\d<|>\d+</g) || []).length >= 7, true, 'every person is numbered');
  assert.ok(P.layout(fam()).W <= 360, `width ${P.layout(fam()).W}`);
  assert.doesNotMatch(svg, /NaN|undefined/);
  assert.doesNotMatch(svg, /recessive|autosomal|\bAR\b/i, 'the mode of inheritance is never given away');
});

test('the words say who is who', () => {
  const t = P.text(fam()).join(' ');
  for (const re of [/I-1/, /affected/, /II-2/, /died|deceased/i]) assert.match(t, re);
  assert.doesNotMatch(t, /recessive/i);
});

test('mistakes in the data are named', () => {
  const bad = (f, re) => { const d = fam(); f(d); const e = list(P.check(d)).join(' | '); assert.match(e, re, e || '(no problem reported)'); };
  bad(d => { d.people[3].id = 'ann'; }, /ann/);
  bad(d => { d.people[2].parents = ['dad', 'nobody']; }, /nobody/);
  bad(d => { d.people[2].parents = ['dad']; }, /parent/i);
  bad(d => { d.people[0].sex = 'x'; }, /sex/i);
  bad(d => { d.people[2].parents = ['dad', 'bob']; }, /./);
  bad(d => { d.people[0].carrier = false; delete d.people[0].carrier; d.people[0].affected = true; d.people[1].carrier = false; d.people[1].affected = true; d.people[1].deceased = false; }, /ann|eve|II-/);
  bad(d => { d.people[0].parents = ['eve', 'sam']; }, /./);
});

test('an id written as a position must match the computed one', () => {
  const d = { trait: 'x', people: [{ id: 'I-1', sex: 'm' }, { id: 'I-2', sex: 'f' }, { id: 'II-2', sex: 'f', parents: ['I-1', 'I-2'] }] };
  assert.match(list(P.check(d)).join(' '), /II-2/);
});
