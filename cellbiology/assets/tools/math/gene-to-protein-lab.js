/* Gene to Protein Lab, the model and the problems (docs/tools-v2-gene-to-protein-lab-brief.md): CelMath.geneToProteinLab.
   Pure functions, no DOM. OWNED BY THIS TOOL ONLY.

   A GENE is a list of bases of the CODING strand, written 5' to 3': [{ id, b }]. ids are 0, 1, 2 ... in the normal gene; a base
   put in between gets an id between its neighbors, so ids always rise. Landmarks (box, tss, don, br, acc, sig, cut) are ids of the
   normal gene, so a change never moves them by accident.
   express(g, bases) follows the rules of the cell and gives pre-mRNA, mRNA and protein. Nothing else here decides what a change
   does: every label, picture and answer is read from it.
     transcription  needs the TATA box; starts at tss; does not read codons; the RNA is cut after the tail signal
     splicing       needs GU at the intron's start, AG at its end and the branch point A; else the intron stays
     translation    starts at the first AUG with a purine 3 before it or a G after it; reads threes to the first stop in step */
(function(G){
  'use strict';
  var M = G.CelMath; if(!M) return;
  var COMP = { A: 'T', C: 'G', G: 'C', T: 'A', U: 'A' }, ORDER = 'UCAG', AAS = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  var THREE = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'stop' };
  var FULL = { F: 'phenylalanine', L: 'leucine', S: 'serine', Y: 'tyrosine', C: 'cysteine', W: 'tryptophan', P: 'proline', H: 'histidine', Q: 'glutamine', R: 'arginine', I: 'isoleucine', M: 'methionine', T: 'threonine', N: 'asparagine', K: 'lysine', V: 'valine', A: 'alanine', D: 'aspartic acid', E: 'glutamic acid', G: 'glycine' };
  var CODE = {}; (function(){ for(var i = 0; i < 64; i++) CODE[ORDER[i >> 4] + ORDER[(i >> 2) & 3] + ORDER[i & 3]] = AAS[i]; })();
  function rna(s){ return s.replace(/T/g, 'U'); }
  function dna(s){ return s.replace(/U/g, 'T'); }
  function rev(s){ return s.split('').reverse().join(''); }
  function comp(s, toRna){ return s.split('').map(function(c){ var d = COMP[c]; return toRna && d === 'T' ? 'U' : d; }).join(''); }
  function aaOf(c){ return CODE[rna(c)]; }
  function str(bases){ return bases.map(function(x){ return x.b; }).join(''); }

  /* ================================================================ a gene */
  var UP = 8, SPACE = 24, CUT = 15, DOWN = 16; // the TATA box starts 30 before the first RNA base; the cut comes 15 after the signal
  function word(r, n, abc){ var s = ''; while(s.length < n){ var c = r.pick(abc || ['A', 'C', 'G', 'T']); if(s.slice(-2) === c + c) continue; s += c; } return s; }
  function codons(r, n){ var out = []; while(out.length < n){ var c = word(r, 3); if(aaOf(c) === '*' || c === 'ATG' || out.length && THREE[aaOf(c)] === THREE[aaOf(out[out.length - 1])]) continue; out.push(c); } return out.join(''); }
  function count(s, re){ return (s.match(re) || []).length; }
  /* o: { n1, n2: codons in each exon (n1 with ATG), phase: how many bases of a split codon lie in exon 1 } */
  function makeGene(r, o){
    o = o || {}; var guard = 0;
    for(;;){
      var n1 = o.n1 || r.int(6, 8), n2 = o.n2 || r.int(6, 8), ph = o.phase == null ? r.pick([0, 0, 1, 2]) : o.phase;
      var code = 'ATGG' + word(r, 2) + codons(r, n1 + n2 - 2), stop = r.pick(['TAA', 'TAG', 'TGA']), at = n1 * 3 + ph;
      if(code.length % 3 || aaOf(code.slice(3, 6)) === '*') continue;
      var u5 = r.pick(['A', 'G']) + word(r, r.int(8, 11)) + r.pick(['GCCACC', 'GCCGCC', 'CAGACC', 'GTAACC']);
      var intron = 'GTAAGT' + word(r, r.int(9, 13)) + 'TACTAAC' + word(r, 14, ['C', 'T', 'T']) + 'CAG', br = 6 + (intron.length - 6 - 7 - 17) + 5;
      var u3a = word(r, r.int(12, 15)), u3b = word(r, CUT - 2) + 'CA', down = 'G' + word(r, DOWN - 1), up = word(r, UP) + 'TATAAA' + word(r, SPACE - 1) + 'C';
      var ex1 = u5 + code.slice(0, at), ex2 = code.slice(at) + stop + u3a + 'AATAAA' + u3b, pre = ex1 + intron + ex2, all = up + pre + down, m = ex1 + ex2;
      if(++guard > 20000) throw new Error('no gene');
      if(ex1.slice(-1) !== 'G' && ph === 0 && guard < 15000 && r() < 0.6) continue;
      if(/G/.test(ex2[0]) || /ATG/.test(u5) || m.indexOf('ATG') !== u5.length || /ATG/.test(intron)) continue;
      if(count(all, /TATA[AT]A/g) !== 1 || count(all, /A[AT]TAAA/g) !== 1 || /AATAAATAAA/.test(all) || /(A{4}|C{4}|G{4}|T{5})/.test(all)) continue;
      if(count(intron, /AG/g) !== 2) continue; // GTAAGT and the end, no other
      if(count(intron, /CTAA[CT]/g) !== 1) continue;
      // every reading frame meets a stop before the cut, so a shifted ribosome always gets there
      var tail = code.slice(-9) + stop + u3a + 'AATAAA' + u3b.slice(0, 6), ok = [0, 1, 2].every(function(f){ for(var i = 12 + f; i + 3 <= tail.length; i += 3) if(aaOf(tail.slice(i, i + 3)) === '*') return true; return false; }); if(!ok) continue;
      var L = { box: UP, tss: up.length }; L.atg = L.tss + u5.length; L.don = L.tss + ex1.length; L.br = L.don + br; L.acc = L.don + intron.length; L.stop = L.acc + (code.length - at); L.sig = L.stop + 3 + u3a.length; L.cut = L.sig + 6 + CUT - 1; L.end = all.length;
      return { L: L, bases: all.split('').map(function(b, i){ return { id: i, b: b }; }), phase: ph, n: n1 + n2 };
    }
  }

  /* ================================================================ from DNA to protein */
  function firstFrom(bases, id){ for(var i = 0; i < bases.length; i++) if(bases[i].id >= id) return i; return bases.length; }
  function express(g, bases){
    bases = bases || g.bases; var L = g.L, s = str(bases), i, o = { dna: s, n: s.length, b: bases };
    var at = function(id, re, n, near){ var p = firstFrom(bases, id); return re.test(s.substr(p, n)) ? p : (near || re).test(s.substr(p + 1, n + 3)) && re.test(s.substr(p + 1, n)) ? p + 1 : (near || re).test(s.substr(p - 1, n + 3)) && re.test(s.substr(p - 1, n)) ? p - 1 : -1; };
    o.boxAt = at(L.box, /^TATA[AT]A/, 6); o.box = o.boxAt >= 0; o.t0 = firstFrom(bases, L.tss);
    o.sigAt = at(L.sig, /^A[AT]TAAA/, 6); o.tail = o.sigAt >= 0; o.t1 = o.tail ? firstFrom(bases, L.cut + 0.9999) : s.length; // t1: one past the last RNA base
    o.pre = rna(s.slice(o.t0, o.t1));
    // the intron
    var don = at(L.don, /^GT/, 2, /^GTAAG/), acc = firstFrom(bases, L.acc), end = -1; [0, 1, -1].some(function(d){ if(s.substr(acc + d - 2, 2) === 'AG'){ end = acc + d; return true; } return false; });
    var b = firstFrom(bases, L.br), branch = s[b] === 'A' ? b : -1;
    o.fail = don < 0 ? 'start' : branch < 0 ? 'branch' : end < 0 ? 'end' : ''; o.spliced = !o.fail; o.i0 = don < 0 ? firstFrom(bases, L.don) : don; o.i1 = end < 0 ? acc : end; o.branch = branch;
    o.map = []; for(i = o.t0; i < o.t1; i++) if(!(o.spliced && i >= o.i0 && i < o.i1)) o.map.push(i);
    o.mrna = o.map.map(function(k){ return rna(s[k]); }).join(''); o.jct = o.spliced ? o.i0 - o.t0 : -1;
    // the ribosome
    o.start = -1; for(i = 0; i + 3 <= o.mrna.length; i++) if(o.mrna.substr(i, 3) === 'AUG' && (/[AG]/.test(o.mrna[i - 3] || '') || o.mrna[i + 3] === 'G')){ o.start = i; break; }
    o.codons = []; o.stop = -1; if(o.start >= 0) for(i = o.start; i + 3 <= o.mrna.length; i += 3){ var c = o.mrna.substr(i, 3), a = CODE[c]; if(a === '*'){ o.stop = i; break; } o.codons.push({ at: i, c: c, a: a }); }
    o.protein = o.codons.map(function(x){ return x.a; }).join('');
    o.few = !o.box ? 'box' : !o.tail ? 'tail' : ''; o.nonstop = o.start >= 0 && o.stop < 0;
    return o;
  }
  // where a base of the DNA is in the mRNA: its index, or null
  function inMrna(e, i){ if(i < e.t0 || i >= e.t1) return null; if(e.spliced){ if(i >= e.i0 && i < e.i1) return null; if(i >= e.i1) return i - e.t0 - (e.i1 - e.i0); } return i - e.t0; }
  function codonAt(e, m){ if(m == null || e.start < 0 || m < e.start) return null; var k = Math.floor((m - e.start) / 3); if(k < e.codons.length) return { k: k, stop: false, at: e.codons[k].at }; if(e.stop >= 0 && m < e.stop + 3) return { k: k, stop: true, at: e.stop }; return null; }
  function region(g, id){ var L = g.L; return id < L.box ? 'up' : id < L.box + 6 ? 'box' : id < L.tss ? 'spacer' : id < L.atg ? 'utr5' : id < L.don ? 'ex1' : id < L.acc ? 'intron' : id < L.stop ? 'ex2' : id < L.stop + 3 ? 'stop' : id < L.sig ? 'utr3' : id < L.sig + 6 ? 'sig' : id <= L.cut ? 'utr3b' : 'down'; }

  /* ---- changes. A base added or lost inside a run of the same letter gives the same DNA wherever it is: use the leftmost place. */
  function apply(bases, ed){
    var b = bases.slice(), i = -1, k; for(k = 0; k < b.length; k++) if(b[k].id === ed.id){ i = k; break; } if(i < 0) return b;
    if(ed.op === 'sub') b[i] = { id: b[i].id, b: ed.b };
    else if(ed.op === 'del'){ while(i > 0 && b[i - 1].b === b[i].b) i--; b.splice(i, 1); }
    else if(ed.op === 'add'){ while(i >= 0 && b[i].b === ed.b) i--; var a = i < 0 ? b[0].id - 1 : b[i].id, c = i + 1 < b.length ? b[i + 1].id : a + 1; b.splice(i + 1, 0, { id: (a + c) / 2, b: ed.b }); }
    return b;
  }
  function applyAll(g, eds){ return eds.reduce(apply, g.bases); }

  /* ---- what differs between the normal gene and the changed one, molecule by molecule */
  function plural(n, w){ return n + ' ' + w + (n === 1 ? '' : 's'); }
  function diffSeq(a, b, what){ // the least said about two sequences
    if(a === b) return { state: 'same', text: 'Same' }; var d = b.length - a.length, i = 0, j = 0; if(!d){ var n = 0; for(i = 0; i < a.length; i++) if(a[i] !== b[i]) n++; return { state: 'changed', n: n, d: 0, text: plural(n, 'base') + ' changed' }; }
    return { state: 'changed', d: d, text: plural(Math.abs(d), 'base') + (d > 0 ? ' longer' : ' shorter') };
  }
  function diffProtein(a, b){
    if(a.protein === b.protein && !b.nonstop) return { state: 'same', kind: 'same', text: 'Same' }; if(b.start < 0) return { state: 'none', kind: 'none', text: 'None made' }; if(b.nonstop) return { state: 'none', kind: 'nonstop', text: 'Never finished' };
    var p = a.protein, q = b.protein, i = 0, j = 0; while(i < p.length && i < q.length && p[i] === q[i]) i++; while(j < p.length - i && j < q.length - i && p[p.length - 1 - j] === q[q.length - 1 - j]) j++;
    var from = i + 1, o = { state: 'changed', from: from, i: i, j: j };
    if(p.length === q.length && i + j === p.length - 1){ o.kind = 'one'; o.text = THREE[p[i]] + ' ' + from + ' is now ' + THREE[q[i]]; }
    else if(i === q.length){ o.kind = 'short'; o.text = 'Cut short: ' + q.length + ' of ' + p.length; }
    else if(i === p.length){ o.kind = 'long'; o.text = plural(q.length - p.length, 'amino acid') + ' longer'; }
    else if(i + j === q.length && q.length < p.length){ o.kind = 'lost'; o.n = p.length - q.length; o.text = plural(o.n, 'amino acid') + ' lost'; }
    else if(i + j === p.length && q.length > p.length){ o.kind = 'gained'; o.n = q.length - p.length; o.text = plural(o.n, 'amino acid') + ' added'; }
    else if(j >= 2 && Math.abs(p.length - q.length) <= 1){ o.kind = 'few'; o.text = 'Changed at ' + from; }
    else { o.kind = 'shift'; o.text = 'Wrong from ' + from + ' on'; }
    return o;
  }
  function compare(e0, e1){
    var o = { dna: diffSeq(e0.dna, e1.dna), pre: diffSeq(e0.pre, e1.pre), mrna: diffSeq(e0.mrna, e1.mrna), protein: diffProtein(e0, e1) };
    if(e1.few === 'box') ['pre', 'mrna', 'protein'].forEach(function(k){ o[k] = { state: 'few', same: o[k].state === 'same', text: 'Hardly any made' }; }); // the molecule itself may well be unchanged
    else if(e1.few === 'tail') ['mrna', 'protein'].forEach(function(k){ o[k] = { state: 'few', text: k === 'mrna' ? 'Hardly any left' : 'Hardly any made' }; });
    if(e1.few !== 'box' && e1.fail && !e0.fail && !e1.few) o.mrna.text = 'Intron still in it';
    return o;
  }

  /* ---- the cause line: at most four short links. Roles: d DNA, r RNA, p protein, x lost or broken, s same */
  function chain(g, eds, e0, e1){
    var P = function(t, role){ return { t: t, role: role }; }; if(!eds.length) return [P('The gene is copied into RNA', 'r'), P('the intron is cut out', 'r'), P('three bases name one amino acid', 'p')];
    var c = compare(e0, e1), pr = c.protein, one = eds.length === 1 ? eds[0] : null, ed = one || eds[eds.length - 1], rg = region(g, ed.id), end;
    if(c.dna.state === 'same') return [P('The DNA is back to normal', 'd'), P('so is everything made from it', 's')];
    if(e1.few === 'box') return [P('The TATA box is broken', 'd'), P('RNA polymerase hardly ever starts', 'x'), P('hardly any RNA or protein', 'x')];
    if(e1.few === 'tail') return [P('The tail signal is broken', 'd'), P('the RNA is not cut and gets no tail', 'r'), P('it is soon broken down', 'x')];
    if(e1.fail) return [P({ start: 'The intron’s GU is gone', end: 'The intron’s AG is gone', branch: 'The branch point A is gone' }[e1.fail], 'd'), P('this gene’s only intron stays in the mRNA', 'r'), proteinPart(e0, e1, pr)];
    if(c.pre.state === 'same') return [P(rg === 'down' ? 'The change lies after the cut' : 'The change lies before the first RNA base', 'd'), P('no RNA base changes', 's'), P('same protein', 's')];
    if(c.mrna.state === 'same') return [P(one ? 'The change lies in the intron' : 'The changes lie outside the exons', 'd'), P('it is cut out with the intron', 'r'), P('same mRNA, same protein', 's')];
    if(eds.length === 3 && eds.every(function(x){ return x.op === 'cut'; }) && pr.kind === 'lost') return [P('Three bases fewer', 'r'), P('the later codons stay in step', 's'), P(low(pr.text), 'p')];
    if(!one) return [P(plural(eds.length, 'change') + ' in the DNA', 'd'), P('mRNA: ' + low(c.mrna.text), 'r'), proteinPart(e0, e1, pr)];
    if(e1.start < 0) return [P('AUG is gone', 'r'), P('the ribosome finds no start', 'x'), P('no protein', 'x')];
    var sid = function(e){ return e.b[e.map[e.start]].id; }, was = firstFrom(g.bases, ed.id), m0 = inMrna(e0, was), c0 = codonAt(e0, m0);
    if(sid(e1) < sid(e0) && !(c0 && c0.k === 0)) return [P('A new AUG comes first', 'r'), P('the ribosome starts there', 'r'), proteinPart(e0, e1, pr)];
    if(sid(e1) !== sid(e0) && Math.abs(sid(e1) - sid(e0)) >= 1) return [P('AUG is gone', 'r'), P('the ribosome starts at a later AUG', 'r'), proteinPart(e0, e1, pr)];
    if(ed.op === 'sub'){
      if(!c0) return [P('An untranslated base changes', 'r'), P(rg === 'utr5' ? 'it lies before the start codon' : 'it lies after the stop codon', 'r'), P('same protein', 's')];
      var a = e0.mrna.substr(c0.at, 3), b = e1.mrna.substr(c0.at, 3), A = CODE[a], B = CODE[b];
      if(A === B) return [P(a + ' becomes ' + b, 'r'), P(A === '*' ? 'both mean stop' : 'both mean ' + THREE[A], 's'), P('same protein', 's')];
      if(B === '*') return [P(a + ' becomes ' + b + ', a stop', 'r'), P('the RNA is as long as before', 's'), P('the protein is cut short', 'p')];
      if(A === '*') return [P('The stop ' + a + ' becomes ' + b, 'r'), P('the ribosome reads on', 'r'), P(low(pr.text), 'p')];
      return [P(a + ' becomes ' + b, 'r'), P(THREE[A] + ' becomes ' + THREE[B], 'p')];
    }
    var ad = ed.op === 'add' ? 'One base more' : 'One base fewer'; if(pr.kind === 'same') return [P(ad + ' in the mRNA', 'r'), P('the codons read the same', 's'), P('same protein', 's')];
    return [P(ad, 'r'), P('every later codon is read out of step', 'r'), proteinPart(e0, e1, pr)];
  }
  function low(t){ return /^(Same|None|Cut|Wrong|Never|Changed|Hardly|Intron)/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  function proteinPart(e0, e1, pr){ return pr.kind === 'same' ? { t: 'same protein', role: 's' } : pr.state === 'none' ? { t: 'no finished protein', role: 'x' } : { t: 'protein: ' + low(pr.text), role: 'p' }; }

  /* ---- ready made changes, found by the model in any gene */
  var TRY = [{ id: 'third', label: 'Third base', name: 'Change the third base of a codon' }, { id: 'second', label: 'Middle base', name: 'Change the middle base of a codon' }, { id: 'stop', label: 'New stop', name: 'Make a stop codon' }, { id: 'lose1', label: 'Lose 1 base', name: 'Lose one base' }, { id: 'lose3', label: 'Lose 3 bases', name: 'Lose three bases' }, { id: 'intron', label: 'In the intron', name: 'Change a base inside the intron' }, { id: 'splice', label: 'Splice site', name: 'Change the start of the intron' }, { id: 'box', label: 'Promoter', name: 'Change the promoter' }];
  function tryEdits(g, id){
    var L = g.L, e0 = express(g), b = g.bases, out = null, k, x, n = e0.codons.length;
    function test(eds, want){ var e = express(g, applyAll(g, eds)), d = compare(e0, e); return want(d, e) ? eds : null; }
    if(id === 'box') return [{ op: 'sub', id: L.box + 2, b: 'G' }]; if(id === 'splice') return [{ op: 'sub', id: L.don, b: 'A' }]; if(id === 'intron') return [{ op: 'sub', id: L.don + 10, b: b[L.don + 10].b === 'C' ? 'T' : 'C' }];
    var order = [3, 4, 5, 2, 6, 7, 8, 9, 1, 10, 11, 12, 13, 14].filter(function(i){ return i < n - 1; });
    for(k = 0; k < order.length; k++){
      var c = e0.codons[order[k]], pos = e0.map[c.at], i3 = e0.map[c.at + 2]; if(i3 !== pos + 2) continue; // a codon split by the intron is left alone
      if(id === 'lose1'){ out = test([{ op: 'del', id: b[pos].id }], function(d){ return d.protein.kind === 'shift'; }); if(out) return out; continue; }
      if(id === 'lose3'){ out = [0, 1, 2].map(function(j){ return { op: 'cut', id: b[pos + j].id }; }); var e = express(g, b.filter(function(y){ return y.id < pos || y.id > pos + 2; })); if(compare(e0, e).protein.kind === 'lost') return out; continue; }
      for(x = 0; x < 4; x++){ var nb = 'TCGA'[x]; for(var j = id === 'third' ? 2 : id === 'second' ? 1 : 0; j < (id === 'stop' ? 3 : id === 'third' ? 3 : 2); j++){ if(b[pos + j].b === nb) continue; out = test([{ op: 'sub', id: b[pos + j].id, b: nb }], function(d, e){ return id === 'third' ? d.protein.kind === 'same' : id === 'second' ? d.protein.kind === 'one' : d.protein.kind === 'short' && e.protein.length >= 2; }); if(out) return out; } }
    }
    return null;
  }
  // 'cut' takes out exactly the base named (three in a row would slide if each were moved left)
  var apply0 = apply; apply = function(bases, ed){ return ed.op === 'cut' ? bases.filter(function(x){ return x.id !== ed.id; }) : apply0(bases, ed); };

  /* ================================================================ time: the gene is copied, spliced, exported and read */
  // phases with their lengths in steps; run(e, s) says where everything is at step s
  function phases(e){
    var l = [], t = 0; function p(id, n){ l.push({ id: id, a: t, b: t + n }); t += n; }
    p('bind', 24); if(!e.box){ p('leave', 40); return l; }
    p('copy', (e.t1 - e.t0) + (e.tail ? 12 : 0)); if(e.spliced) p('splice', 56); else p('keep', 26); if(!e.tail){ p('decay', 50); return l; }
    p('tail', 22); p('export', 46); p('scan', 26); if(e.start < 0){ p('nostart', 24); return l; } p('read', 9 * (e.codons.length - 1)); if(e.stop < 0){ p('stuck', 40); return l; } p('stop', 22); p('done', 30); return l;
  }
  function runEnd(e){ var l = phases(e); return l[l.length - 1].b; }
  function run(e, s){
    var l = phases(e), i = 0; while(i < l.length - 1 && s >= l[i].b) i++; var p = l[i], o = { id: p.id, k: M.near(p.b, p.a, 0, 1e-9) ? 1 : Math.max(0, Math.min(1, (s - p.a) / (p.b - p.a))), i: i, list: l }, f = function(id){ var q = l.filter(function(x){ return x.id === id; })[0]; return !q ? 0 : Math.max(0, Math.min(1, (s - q.a) / (q.b - q.a))); };
    var cp = l.filter(function(x){ return x.id === 'copy'; })[0]; o.bind = f('bind'); o.pol = cp ? e.t0 + Math.max(0, Math.min(cp.b - cp.a + 14, s - cp.a)) : e.t0; o.made = cp ? Math.max(0, Math.min(e.t1 - e.t0, s - cp.a)) : 0; o.cut = e.tail && o.pol >= e.t1 + 6;
    o.splice = f('splice'); o.tail = f('tail'); o.exp = f('export'); o.scan = f('scan'); o.stopK = f('stop'); o.done = f('done'); o.decay = f('decay'); o.stuck = f('stuck'); o.leave = f('leave');
    var rd = l.filter(function(x){ return x.id === 'read'; })[0]; o.codon = rd && s >= rd.a ? Math.min(e.codons.length - 1, (s - rd.a) / 9) : -1; o.aas = o.codon < 0 ? 0 : Math.min(e.codons.length, o.codon < 0.45 ? 1 : Math.floor(o.codon - 0.45 + 1e-9) + 2);
    return o;
  }
  function runChain(e, s, changed){
    var o = run(e, s), P = function(t, role){ return { t: t, role: role }; };
    switch(o.id){
      case 'bind': return e.box ? [P('The TATA box marks the promoter', 'd'), P('RNA polymerase II lands beside it', 'r')] : [P('The TATA box is broken', 'x'), P('RNA polymerase II cannot settle', 'x')];
      case 'leave': return [P('RNA polymerase II drifts off', 'x'), P('hardly any RNA or protein is made', 'x')];
      case 'copy': var ps = e.stop >= 0 ? e.map[e.stop + 2] : 1e9; return e.tail && o.pol >= e.t1 ? [P('Tail signal copied', 'r'), P('the RNA is cut free here', 'r'), P('polymerase runs on a little', 'd')] : o.pol > ps ? [P('Stop codon copied like any other bases', 'r'), P('RNA polymerase goes on', 'r')] : e.t0 + 25 > o.pol ? [P('Polymerase reads the template 3′ to 5′', 'd'), P('RNA grows 5′ to 3′', 'r')] : [P('Exons and intron are all copied', 'r'), P('polymerase does not read codons', 'r')];
      case 'splice': return o.splice < 0.5 ? [P('The branch point A attacks the intron’s start', 'r'), P('the intron makes a loop', 'r')] : [P('Exon 1 joins exon 2', 'r'), P('the intron is let go', 'x')];
      case 'keep': return [P('A splice signal is missing', 'x'), P('the intron stays in', 'r')];
      case 'decay': return [P('The RNA has no tail', 'x'), P('it is broken down', 'x')];
      case 'tail': return [P('About 200 A are added to the 3′ end', 'r'), P('no DNA codes for them', 'd')];
      case 'export': return [P('The mRNA leaves through a pore', 'r'), P('the DNA stays in the nucleus', 'd')];
      case 'scan': return [P('The small subunit starts at the cap', 'r'), P('it looks for the first good AUG', 'r')];
      case 'nostart': return [P('No good AUG', 'x'), P('no protein', 'x')];
      case 'read': var c = e.codons[Math.min(e.codons.length - 1, Math.floor(o.codon + 1e-9) + 1)]; return [P(c.c + ' means ' + THREE[c.a], 'r'), P(THREE[c.a] + ' joins the chain', 'p')];
      case 'stuck': return [P('No stop codon', 'x'), P('the ribosome runs into the tail', 'r'), P('protein and mRNA are destroyed', 'x')];
      case 'stop': return [P(e.mrna.substr(e.stop, 3) + ' fits no tRNA', 'r'), P('a release factor cuts the chain free', 'p')];
      default: return [P('The protein is finished: ' + plural(e.protein.length, 'amino acid'), 'p'), P('the mRNA can be read again', 'r')];
    }
  }
  /* ---- copying the DNA: a fork that opens base f, both sides copied. The new strand on the template side grows with the fork. */
  var OKA = 46; // one piece as drawn (real ones in our cells: 100 to 200)
  function copyState(n, f){
    var o = { f: f, lead: Math.max(0, Math.min(n, f - 6)), lag: [] }, k; for(k = 0; k * OKA < n; k++){ var a = k * OKA, b = Math.min(n, a + OKA), st = Math.min(b + 8, n + 4); if(f < st) break; var tip = Math.max(a, b - (f - st)); o.lag.push({ a: a, b: b, tip: tip, sealed: tip <= a }); } return o;
  }
  function copyEnd(n){ return n + OKA + 38; }
  function copyChain(n, f, eds){
    var P = function(t, role){ return { t: t, role: role }; }; if(f <= 2) return [P('Before a cell divides, it copies all its DNA', 'd')];
    if(f < n + OKA + 24) return [P('DNA polymerase copies every base', 'd'), P('promoter, intron and stop codon too', 'd'), P('no RNA message, no protein', 's')];
    return eds ? [P('Two DNA copies, both with your change', 'd'), P('no protein was made', 's')] : [P('Two DNA copies, the same as before', 'd'), P('no protein was made', 's')];
  }

  /* ================================================================ problems */
  var TYPES = [{ value: 'strands', label: 'DNA to RNA' }, { value: 'protein', label: 'RNA to protein' }, { value: 'change', label: 'One change in a codon' }, { value: 'where', label: 'Which molecule changes' }, { value: 'copy', label: 'Copying and expressing' }];
  function base(type, topic, practice, level, diff, o){ o.type = type; o.topic = topic; o.practice = practice; o.level = level; o.diff = diff; return o; }
  function choice(r, list){ return M.shuffle(r, list).map(function(x){ return { key: x[0], t: x[1], why: x[2] || '' }; }); }
  function comma(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function seq(r, n){ for(;;){ var s = word(r, n); if(!/(.)\1\1/.test(s) && s !== rev(s) && comp(s) !== rev(s) && comp(s) !== s && new Set(s.split('')).size > 2 && /[AT]/.test(s)) return s; } }
  function names(p){ return p.split('').map(function(a){ return THREE[a]; }).join('-'); }
  function spaced(s){ return s.split('').join(', '); }
  // a short mRNA: a leader without AUG, AUG, codons, a stop, a few bases more
  function message(r, n, lead){ for(;;){ var L = word(r, lead), code = 'ATG' + codons(r, n - 1), stop = r.pick(['TAA', 'TAG', 'TGA']), end = word(r, r.int(2, 4)), all = L + code + stop + end; if(all.indexOf('ATG') !== L.length || lead % 3 === 0 && r() < 0.8 || /(.)\1\1\1/.test(all)) continue; return { all: rna(all), lead: lead, code: rna(code), stop: rna(stop), aa: names(code.match(/.../g).map(aaOf).join('')), p: code.match(/.../g).map(aaOf).join('') }; } }

  var STR = {
    temp: function(r){
      var n = r.int(7, 9), key = rna(seq(r, n)), t = comp(key), left3 = r() < 0.5; // t runs 3' to 5' beside the RNA
      return base('strands', 'genetic-code-trna', '3', 'apply', left3 ? 2 : 3, { sub: 'temp', strands: [{ n: 'Template strand', t: left3 ? t : rev(t), a: left3 ? 3 : 5, b: left3 ? 5 : 3, k: 'dna' }], key: key, slips: [{ v: dna(key), why: 'RNA has U where DNA has T.' }, { v: rev(key), why: 'Those are the right bases, written from 3′ to 5′. Start at the RNA’s 5′ end.' }, { v: rna(left3 ? t : rev(t)), why: 'That is the template itself with U for T. The RNA pairs with the template.' }],
        text: 'RNA polymerase reads this template strand. Write the RNA, 5′ to 3′.', todo: 'Type the bases from the 5′ end, such as ACGU.', hints: ['RNA grows 5′ to 3′ and runs opposite to its template. So its 5′ end pairs with the template’s 3′ end.', 'Start at the template’s 3′ end, on the ' + (left3 ? 'left' : 'right') + '. A pairs with U, T with A, G with C.'],
        solution: ['Read the template from its 3′ end: ' + spaced(t) + '.', 'Write the RNA partners: ' + spaced(key) + '.', 'So the RNA is 5′-' + key + '-3′.'] });
    },
    coding: function(r){
      var n = r.int(8, 10), s = seq(r, n), key = rna(s), f = r() < 0.5; if(!/T/.test(s)) return STR.coding(r);
      return base('strands', 'genetic-code-trna', '3', 'apply', 2, { sub: 'coding', strands: [{ n: 'Coding strand', t: f ? s : rev(s), a: f ? 5 : 3, b: f ? 3 : 5, k: 'dna' }], key: key, slips: [{ v: s, why: 'RNA has U where DNA has T.' }, { v: rna(comp(s)), why: 'That pairs with the coding strand. RNA polymerase reads the other strand, the template.' }, { v: rna(rev(comp(s))), why: 'That is the RNA you would get if this strand were the template. It is the coding strand.' }, { v: rev(key), why: 'Those are the right bases, written from 3′ to 5′. Start at the 5′ end.' }],
        text: 'This is the coding strand of a gene. Write the RNA made from this stretch, 5′ to 3′.', todo: 'Type the bases from the 5′ end, such as ACGU.', hints: ['Polymerase reads the template strand. The RNA pairs with the template, and so does the coding strand.', 'So the RNA has the same order as the coding strand, with U for T.'],
        solution: ['The coding strand and the RNA both pair with the template, so they read alike.', 'The coding strand from its 5′ end: ' + spaced(s) + '.', 'Put U for T: 5′-' + key + '-3′.'] });
    },
    which: function(r){
      var n = r.int(9, 11), s = seq(r, n), top5 = r() < 0.5, codTop = r() < 0.5, topS = codTop ? (top5 ? s : rev(s)) : (top5 ? rev(comp(s)) : comp(s)), a = top5 ? 5 : 3, b = top5 ? 3 : 5, ans = codTop ? 'bottom' : 'top'; // s: the coding strand 5' to 3'
      return base('strands', 'genetic-code-trna', '3', 'analyze', 3, { sub: 'which', strands: [{ n: 'Strand 1', t: topS, a: a, b: b, k: 'dna' }, { n: 'Strand 2', t: comp(topS), a: b, b: a, k: 'dna' }], rna: rna(s), text: 'The RNA made from this DNA is 5′-' + rna(s) + '-3′. Which strand was the template?', todo: 'Compare the RNA with both strands.', answer: ans,
        options: choice(r, [['top', 'Strand 1', ans === 'top' ? '' : 'Strand 1 reads the same as the RNA, with T for U. So it is the coding strand.'], ['bottom', 'Strand 2', ans === 'bottom' ? '' : 'Strand 2 reads the same as the RNA, with T for U. So it is the coding strand.'], ['both', 'Both strands', 'For one gene only one strand is read. The two strands would give two different RNAs.']]),
        hints: ['The RNA pairs with the template and runs opposite to it.', 'Look for the strand that reads like the RNA from 5′ to 3′, with T for U. That one is not the template.'],
        solution: ['From 5′ to 3′, ' + (codTop ? 'strand 1' : 'strand 2') + ' reads ' + s + ': the RNA with T for U. It is the coding strand.', 'So the template is ' + (codTop ? 'strand 2' : 'strand 1') + '. It pairs with the RNA base by base.'] });
    },
    anti: function(r){
      var c, a, back = r() < 0.45; do { c = rna(word(r, 3)); a = CODE[c]; } while(a === '*' || c === rev(c) || rev(comp(c, true)) === c); var anti = rev(comp(c, true)), key = back ? c : anti, given = back ? anti : c;
      return base('strands', 'genetic-code-trna', '3', 'apply', 2, { sub: 'anti', strands: [{ n: back ? 'Anticodon in the tRNA' : 'Codon in the mRNA', t: given, a: 5, b: 3, k: 'rna' }], key: key, back: back, slips: [{ v: rev(key), why: 'Those bases pair, but they are written from 3′ to 5′. Turn them round.' }, { v: dna(key), why: 'This is RNA, so write U, not T.' }],
        text: back ? 'Which codon pairs with this anticodon base for base (no wobble)? Write it 5′ to 3′.' : 'Which anticodon pairs with this codon base for base (no wobble)? Write it 5′ to 3′.', todo: 'Type three bases.', hints: ['Codon and anticodon run in opposite directions.', 'Write the partners, then turn them round so that you start at the 5′ end.'],
        solution: ['The partners of ' + given + ' are ' + comp(given, true) + ', read from 3′ to 5′.', 'From 5′ to 3′ that is ' + key + '.'].concat(back ? ['The codon ' + c + ' means ' + THREE[a] + '.'] : ['This tRNA carries ' + THREE[a] + '.']) });
    }
  };
  var PRO = {
    read: function(r){
      var m = message(r, r.int(4, 5), r.int(3, 7)), f1 = (m.all.match(/.../g) || []).map(aaOf).join('').split('*')[0];
      return base('protein', 'genetic-code-trna', '3', 'apply', 2, { sub: 'read', strands: [{ n: 'mRNA', t: m.all, a: 5, b: 3, k: 'rna' }], m: m, key: m.p, aa: true, slips: [{ v: f1, why: 'You read from the first base. The ribosome starts at the first AUG.' }, { v: m.p.slice(1), why: 'AUG is the start, and it also stands for Met. Met belongs in the chain.' }],
        text: 'Write the amino acids that the ribosome joins, in order.', todo: 'Type names such as Met-Ala or letters such as MA. The code table is under the picture.', hints: ['Find the first AUG. It sets how the bases are read in threes.', 'From AUG the codons are ' + m.code.match(/.../g).join(', ') + ', then ' + m.stop + '.'],
        solution: ['The first AUG is base ' + (m.lead + 1) + ' to ' + (m.lead + 3) + '.', m.code.match(/.../g).map(function(c){ return c + ' ' + THREE[CODE[c]]; }).join(', ') + '.', m.stop + ' is a stop. It adds no amino acid.'] });
    },
    dna: function(r){
      var code, s, t; do { code = 'ATG' + codons(r, 3); s = word(r, r.int(1, 2)) + code + r.pick(['TAA', 'TAG', 'TGA']); } while(s.indexOf('ATG') !== s.length - code.length - 3 || /(.)\1\1\1/.test(s)); t = comp(s); var left3 = r() < 0.6, p = code.match(/.../g).map(aaOf).join('');
      return base('protein', 'genetic-code-trna', '3', 'analyze', 3, { sub: 'dna', strands: [{ n: 'Template strand', t: left3 ? t : rev(t), a: left3 ? 3 : 5, b: left3 ? 5 : 3, k: 'dna' }], key: p, aa: true, m: { all: rna(s), p: p }, slips: [],
        text: 'This template strand is copied into RNA, and the RNA is read. Write the amino acids in order.', todo: 'Type names such as Met-Ala or letters such as MA. The code table is under the picture.', hints: ['First write the RNA. Start at the template’s 3′ end, on the ' + (left3 ? 'left' : 'right') + '.', 'The RNA is 5′-' + rna(s) + '-3′. Now find AUG.'],
        solution: ['The RNA is 5′-' + rna(s) + '-3′.', 'From AUG: ' + rna(code).match(/.../g).map(function(c){ return c + ' ' + THREE[CODE[c]]; }).join(', ') + ', then stop.'] });
    },
    first: function(r){
      var m = message(r, 4, r.int(4, 8)), k = r.int(1, 2), c = m.code.substr(k * 3, 3), a = CODE[c], w = k === 1 ? 'second' : 'third', f = m.all.substr(k * 3, 3), g = m.all.substr(m.lead + 1 + (k - 1) * 3, 3), list = [[a, THREE[a], '']], used = {}; used[a] = 1; used['*'] = 1;
      [[f, 'That comes from reading in threes from the very first base. Reading starts at AUG.'], [g, 'That reads one base out of step. Count threes from the A of AUG.'], [comp(c, true), 'That looks up the bases of the anticodon. The table lists codons of the mRNA.'], [rev(c), 'That reads the codon backward. Read it 5′ to 3′.'], [m.all.substr(m.lead + 2 + k * 3, 3), 'That reads out of step. Count threes from the A of AUG.']].forEach(function(x){ var b = CODE[x[0]]; if(b && !used[b] && list.length < 4){ used[b] = 1; list.push([b, THREE[b], x[1]]); } }); if(list.length < 4) return PRO.first(r);
      return base('protein', 'ribosome-cycle', '3', 'apply', 2, { sub: 'first', strands: [{ n: 'mRNA', t: m.all, a: 5, b: 3, k: 'rna' }], m: m, k: k, text: 'Which amino acid is the ' + w + ' one in this protein?', todo: 'Find the start, then count in threes. The code table is under the picture.', options: choice(r, list), answer: a, hints: ['The bases before the first AUG are not translated.', 'AUG is number one. The ' + w + ' codon is ' + c + '.'], solution: ['Reading starts at the first AUG, base ' + (m.lead + 1) + '.', 'The ' + w + ' codon is ' + c + '. It means ' + THREE[a] + '.'] });
    },
    count: function(r){
      var u5 = r.int(30, 120), aa = r.int(90, 480), u3 = r.int(80, 600), tot = u5 + (aa + 1) * 3 + u3;
      return base('protein', 'ribosome-cycle', '4', 'apply', 2, { sub: 'count', given: { u5: u5, u3: u3, tot: tot }, map: [['utr', u5, 'Before the start'], ['code', (aa + 1) * 3, 'Start to stop'], ['utr', u3, 'After the stop']], unit: 'amino acids', key: aa, exact: true, slips: [{ v: aa + 1, why: 'That counts the stop codon. It adds no amino acid.' }, { v: Math.round((aa + 1) * 3), why: 'Those are bases. Three bases make one codon.' }, { v: Math.floor(tot / 3), why: 'That counts the untranslated ends too. Take only the bases from AUG to the stop.' }],
        text: 'An mRNA has ' + comma(tot) + ' bases without its tail. There are ' + u5 + ' before the start codon and ' + u3 + ' after the stop codon. How many amino acids are joined?', todo: 'The first Met counts.', hints: ['Take away both untranslated ends. What is left runs from AUG to the end of the stop codon.', 'Divide by 3. The last codon is the stop.'],
        solution: [comma(tot) + ' − ' + u5 + ' − ' + u3 + ' = ' + comma((aa + 1) * 3) + ' bases from start to stop.', comma((aa + 1) * 3) + ' ÷ 3 = ' + (aa + 1) + ' codons.', 'One of them is the stop: ' + aa + ' amino acids.'] });
    }
  };
  // a stretch of codons for the change problems: five or six codons in step, from the middle of a gene
  function stretch(r, n){ for(;;){ var s = rna(codons(r, n)); if(!/(.)\1\1/.test(s)) return s; } }
  var KIND = { same: 'The protein stays the same', one: 'One amino acid is replaced', short: 'The protein is cut short here', shift: 'Every amino acid from here on may be wrong' };
  var CH = {
    sub: function(r){
      var want = r.pick(['same', 'one', 'short', 'same', 'short', 'one']), s, i, b, c, d, k, g = 0; do { s = stretch(r, 5); i = r.int(3, 11); b = r.pick(['A', 'C', 'G', 'U']); k = Math.floor(i / 3); c = s.substr(k * 3, 3); d = c.slice(0, i % 3) + b + c.slice(i % 3 + 1); } while((b === s[i] || (CODE[d] === '*' ? 'short' : CODE[d] === CODE[c] ? 'same' : 'one') !== want) && ++g < 5000);
      var A = THREE[CODE[c]], B = THREE[CODE[d]], line = c + ' (' + A + ') becomes ' + d + ' (' + B + ').';
      return base('change', 'genetic-code-trna', '3', 'analyze', 2, { sub: 'sub', strands: [{ n: 'mRNA, in codons', t: s, a: 5, b: 3, k: 'rna', step: 3, mark: i }], s: s, i: i, op: 'sub', b: b, text: 'A change in the DNA turns the marked ' + s[i] + ' of this mRNA into ' + b + '. What happens to the protein?', todo: 'The bases are already grouped in codons. The code table is under the picture.', answer: want,
        options: choice(r, ['same', 'one', 'short', 'shift'].map(function(x){ return [x, KIND[x], x === want ? '' : x === 'shift' ? 'No base was added or lost, so the later codons are read as before.' : 'Look the new codon up: ' + d + '. Compare it with ' + c + '.']; })), hints: ['Write the new codon and look it up.', line], solution: [line, want === 'same' ? 'Several codons mean ' + A + ', so the protein does not change.' : want === 'one' ? 'Only this codon changes, so only this amino acid does.' : 'The ribosome stops there. The mRNA itself is as long as before.'] });
    },
    indel: function(r){
      var n = r.pick([1, 1, 2, 3, 3, 4, 6]), add = r() < 0.5, ans = n % 3 ? 'step' : 'whole', w = plural(n, 'base'), k = n / 3; return base('change', 'genetic-code-trna', '6', 'analyze', 2, { sub: 'indel', n: n, add: add, strands: [{ n: 'mRNA, in codons', t: stretch(r, 6), a: 5, b: 3, k: 'rna', step: 3 }], answer: ans, text: 'Early in the coding part of a gene, ' + w + (n === 1 ? ' is ' : ' next to each other are ') + (add ? 'added' : 'lost') + '. No new stop appears at that place. What happens to the codons after it?', todo: 'Think of the ribosome counting in threes.',
        options: choice(r, [['step', 'They are read out of step', ans === 'step' ? '' : n + ' is a multiple of 3, so the ribosome is back in step after the change.'], ['whole', 'They are read as before', ans === 'whole' ? '' : n + ' is not a multiple of 3. Every later group of three is moved.'], ['rna', 'They are missing from the mRNA', 'RNA polymerase does not read codons. It copies the bases after the change as usual.'], ['next', 'Only the next codon is wrong', 'Nothing puts the ribosome back in step after one codon.']]),
        hints: ['Is ' + n + ' a multiple of 3?', 'The ribosome never skips a base to get back in step.'], solution: n % 3 ? [n + ' is not a multiple of 3. This is a frameshift.', 'Every later codon is read out of step, usually until a wrong stop comes up.'] : [n + ' = 3 × ' + k + ', so the later codons keep their groups.', 'The protein ' + (add ? 'gains' : 'loses') + ' about ' + plural(k, 'amino acid') + '. The rest is as before.'] });
    },
    after: function(r){
      var s, i, t, p, q, add = r() < 0.4, b = '', g = 0; do { s = stretch(r, 6); i = r.int(1, 5); if(add){ b = r.pick(['A', 'C', 'G', 'U']); t = s.slice(0, i + 1) + b + s.slice(i + 1); } else t = s.slice(0, i) + s.slice(i + 1); t = t.slice(0, 12); q = t.match(/.../g).map(aaOf).join(''); p = s.slice(0, 12).match(/.../g).map(aaOf).join(''); } while(q.indexOf('*') >= 0 || q === p || q.slice(1) === p.slice(1) || add && (s[i] === b || s[i + 1] === b) || !add && (s[i] === s[i - 1] || s[i] === s[i + 1]));
      return base('change', 'genetic-code-trna', '3', 'analyze', 3, { sub: 'after', strands: [{ n: 'mRNA, in codons', t: s, a: 5, b: 3, k: 'rna', step: 3, mark: i }], s: s, i: i, op: add ? 'add' : 'del', b: b, now: t, key: q, aa: true, slips: [{ v: p, why: 'Those are the old amino acids. Group the bases in threes again after the change.' }],
        text: add ? 'A change in the DNA puts one ' + b + ' right after the marked base. Write the first four amino acids of this stretch now.' : 'A change in the DNA takes out the marked base. Write the first four amino acids of this stretch now.', todo: 'Type names such as Ala-Gly or letters such as AG. The code table is under the picture.', hints: ['Write the bases again ' + (add ? 'with the new one' : 'without the lost one') + '. Then group them in threes from the left.', 'The new codons are ' + t.match(/.../g).join(', ') + '.'],
        solution: ['Before: ' + s.slice(0, 12).match(/.../g).join(' ') + ', ' + names(p) + '.', 'Now: ' + t.match(/.../g).map(function(c){ return c + ' ' + THREE[CODE[c]]; }).join(', ') + '.', 'From the change on, the bases fall into other groups.'] });
    },
    near: function(r){
      var one = function(c){ for(var i = 0; i < 3; i++) for(var k = 0; k < 4; k++){ var d = c.slice(0, i) + ORDER[k] + c.slice(i + 1); if(d !== c && CODE[d] === '*') return d; } return ''; }, yes = Object.keys(CODE).filter(function(c){ return CODE[c] !== '*' && one(c); }), no = Object.keys(CODE).filter(function(c){ return CODE[c] !== '*' && !one(c); }), key = r.pick(yes), l = M.shuffle(r, no).slice(0, 3);
      return base('change', 'genetic-code-trna', '3', 'analyze', 3, { sub: 'near', text: 'Which of these codons can turn into a stop by changing one base?', todo: 'The stops are UAA, UAG and UGA.', strands: [{ n: 'The three stop codons', t: 'UAAUAGUGA', a: 0, b: 0, k: 'rna', step: 3 }], options: choice(r, [[key, key + ' (' + THREE[CODE[key]] + ')', '']].concat(l.map(function(c){ return [c, c + ' (' + THREE[CODE[c]] + ')', 'Compare ' + c + ' with UAA, UAG and UGA. It differs from each in at least two bases.']; }))), answer: key,
        hints: ['Lay each codon over UAA, UAG and UGA and count the bases that differ.', 'You need exactly one difference.'], solution: [key + ' and ' + one(key) + ' differ in one base.', 'Each of the others differs from every stop codon in two or three bases.'] });
    }
  };
  // places on a gene, and what a change there does. The words are checked against the model by the validator.
  var SITE = {
    box: { w: 'in the TATA box', at: 'box', eff: 'few' }, intron: { w: 'in the middle of the intron, away from its signals', at: 'intron', eff: 'pre' }, gu: { w: 'in the GU at the start of this gene’s only intron, so it cannot be spliced', at: 'don', eff: 'long' },
    third: { w: 'in the third base of a codon, and the new codon means the same amino acid', at: 'code', eff: 'silent' }, early: { w: 'in the coding part of the last exon, and it makes a stop codon', at: 'code', eff: 'short' }, utr: { w: 'after the stop codon, away from the tail signal', at: 'utr3', eff: 'silent' }, laststop: { w: 'in the stop codon, and the new codon names an amino acid', at: 'stop', eff: 'longp' }
  };
  var EFF = { few: 'Much less RNA and protein, but of the usual kind', pre: 'One base of the pre-mRNA; the mRNA and the protein stay the same', long: 'A longer mRNA, because the intron stays in it', silent: 'One base of the mRNA; the protein stays the same', short: 'A shorter protein from an mRNA of the usual length', longp: 'A longer protein from an mRNA of the usual length', shortr: 'A shorter mRNA that ends at the new stop codon' };
  var EWHY = { few: 'Fewer RNAs are started only when the promoter is hit.', pre: 'That fits a base that is cut out with the intron.', long: 'The intron stays only when one of its signals is hit.', silent: 'That fits a base of the mRNA that does not change what the codons mean.', short: 'That needs a new stop codon.', longp: 'That needs the usual stop codon to be gone.', shortr: 'RNA polymerase does not read codons. It copies stop codons like any other bases.' };
  var WHERE = {
    site: function(r){
      var id = r.pick(['box', 'intron', 'gu', 'third', 'early', 'early', 'utr', 'laststop']), S = SITE[id], ans = S.eff, near = { few: ['pre', 'silent', 'short'], pre: ['silent', 'long', 'few'], long: ['pre', 'few', 'shortr'], silent: ['pre', 'short', 'few'], short: ['shortr', 'few', 'silent'], longp: ['long', 'silent', 'shortr'] }[ans];
      return base('where', id === 'gu' || id === 'intron' ? 'rna-splicing' : id === 'box' ? 'eukaryotic-transcription' : 'genetic-code-trna', '6', 'analyze', 2, { sub: 'site', site: id, gene: 1, pin: S.at, text: 'One base changes ' + S.w + '. What changes in the cell?', todo: 'Follow the marked place: is it copied, does it stay, is it read?', answer: ans, options: choice(r, [ans].concat(near).map(function(k){ return [k, EFF[k], k === ans ? '' : EWHY[k]]; })),
        hints: ['Ask in order. Is this place copied into RNA? Does it stay after splicing? Does the ribosome read it as a codon?', { box: 'The box is not copied. It is where the machinery lands.', intron: 'It is copied into the pre-mRNA. What happens to it next?', gu: 'Without GU the spliceosome cannot find the start of the intron.', third: 'It is in the mRNA. Does the codon’s meaning change?', early: 'Which machine reads stop codons: RNA polymerase or the ribosome?', utr: 'It is in the mRNA, but no ribosome gets that far.', laststop: 'Which machine stops there: RNA polymerase or the ribosome?' }[id]],
        solution: [{ box: 'The TATA box itself is not copied, so the RNA keeps its usual bases.', intron: 'The base is copied into the pre-mRNA. It leaves with the intron.', gu: 'The intron cannot be cut out at that place, so the mRNA is longer.', third: 'The base is in the mRNA, but both codons mean the same amino acid.', early: 'RNA polymerase copies the new stop codon and goes on. The mRNA keeps its length.', utr: 'The base is in the mRNA, after the place where the ribosome stops.', laststop: 'RNA polymerase copies the changed codon and goes on as before.' }[id], { box: 'Fewer polymerases start, so there is much less of everything.', intron: 'Same mRNA, same protein.', gu: 'If it is read, the ribosome meets intron bases, so the protein is usually wrong too. In a gene with more introns, the whole exon beside the broken signal is usually skipped instead.', third: 'Same protein.', early: 'The ribosome stops there, so the protein is shorter.', utr: 'Same protein.', laststop: 'The ribosome reads on to the next stop in step, so the protein is longer.' }[id]] });
    },
    data: function(r){
      var ex = r.int(9, 24) * 100, inl = r.int(3, 12) * 100, aa = Math.floor(ex * r.between(0.5, 0.75, 2) / 3), id = r.pick(['box', 'intron', 'gu', 'early', 'third', 'laststop']), am = r.int(94, 106), ml = ex, pl = String(aa), pa = r.int(94, 105); if(id === 'box'){ am = r.int(3, 8); pa = r.int(3, 8); } if(id === 'gu'){ ml = ex + inl; pl = String(Math.floor(aa * r.between(0.3, 0.6, 2))); } if(id === 'early') pl = String(Math.floor(aa * r.between(0.3, 0.8, 2))); if(id === 'laststop') pl = String(aa + r.int(12, 60));
      var N = { box: 'In the promoter', intron: 'In the middle of an intron', gu: 'At the start of an intron, in its GU', early: 'In the last exon, making a stop codon', laststop: 'In the usual stop codon' }, silent = id === 'intron' || id === 'third', ans = silent ? 'intron' : id, W = { box: 'A weaker promoter gives less mRNA. Look at the amount.', intron: 'A base inside an intron is cut out, so nothing in this table would change.', gu: 'Then the intron would stay, and the mRNA would be ' + comma(ex + inl) + ' long.', early: 'Then the protein would be shorter, with an mRNA of the usual length.', laststop: 'Then the protein would be longer.' };
      return base('where', 'rna-splicing', '5', 'analyze', 3, { sub: 'data', id: ans, d: [am, ml, pl, pa], g: [ex, inl, aa], table: { head: ['', 'Normal', 'Changed'], rows: [['mRNA amount', '100', String(am)], ['mRNA length without tail', comma(ex), comma(ml)], ['Protein length', String(aa), pl], ['Protein amount', '100', String(pa)]] }, gene: 1, text: 'A gene has one intron of ' + comma(inl) + ' bases. One base of the gene is changed, and the cells are compared with normal ones. Where can the change be?', todo: 'Invented data. Amounts are in percent, lengths in bases and amino acids.', answer: ans,
        options: choice(r, [ans].concat(M.shuffle(r, Object.keys(N).filter(function(k){ return k !== ans; })).slice(0, 3)).map(function(k){ return [k, N[k], k === ans ? '' : W[k]]; })), hints: ['Go down the table. Find the first line that is clearly not normal. A few percent up or down is only scatter.', { box: 'There is far less mRNA, but its length is normal.', gu: 'The mRNA is longer by ' + comma(ml - ex) + ' bases. What has that length?', early: 'The mRNA is normal, but the protein is shorter.', laststop: 'The mRNA is normal, but the protein is longer.', intron: 'Nothing here is clearly different. Which change would not be seen?' }[ans]],
        solution: { box: ['The mRNA has its usual length, but there is only ' + am + '% of it.', 'So copying starts too rarely: the promoter is hit.'], gu: ['The mRNA is ' + comma(ml) + ' − ' + comma(ex) + ' = ' + comma(inl) + ' bases longer, exactly the intron.', 'So the intron stays in: one of its signals is hit.'], early: ['The mRNA has its usual length and amount.', 'The protein ends early, so there is a new stop codon. RNA polymerase does not stop at it.'], laststop: ['The mRNA has its usual length and amount.', 'The protein is longer, so the ribosome has passed the usual stop codon.'], intron: ['mRNA and protein are normal in length and amount.', 'A base inside the intron is cut out before the mRNA is finished.'] }[ans] });
    },
    long: function(r){
      var e1 = r.int(15, 40) * 10, i1 = r.int(6, 40) * 100, e2 = r.int(40, 90) * 10, u5 = r.int(4, 9) * 10, aa = Math.floor((e1 + e2 - u5) * 0.6 / 3), st = r.int(20, Math.floor((e1 - u5) / 3) - 5), ask = r.pick(['pre', 'mrna', 'protein', 'mrna']), pre = e1 + i1 + e2, m = e1 + e2, key = { pre: pre, mrna: m, protein: st - 1 }[ask], cutAt = u5 + st * 3;
      return base('where', 'rna-splicing', '4', 'analyze', 3, { sub: 'long', given: { e1: e1, i1: i1, e2: e2, u5: u5, st: st, aa: aa, ask: ask }, map: [['ex', e1, 'Exon 1'], ['in', i1, 'Intron'], ['ex', e2, 'Exon 2']], unit: ask === 'protein' ? 'amino acids' : 'bases', key: key, exact: true, slips: ask === 'pre' ? [{ v: cutAt, why: 'RNA polymerase does not stop at a stop codon. It copies the whole gene.' }, { v: m, why: 'That is the mRNA. The pre-mRNA still has the intron.' }] : ask === 'mrna' ? [{ v: cutAt, why: 'The mRNA does not end at the stop codon. Only the protein does.' }, { v: pre, why: 'That still has the intron in it.' }] : [{ v: st, why: 'Codon ' + st + ' is the stop. It adds no amino acid.' }, { v: aa, why: 'That is the normal protein.' }],
        text: 'The bar shows how a gene’s RNA is divided. The start codon comes after ' + u5 + ' bases, and the normal protein has ' + aa + ' amino acids. A change turns codon ' + st + ' into UAG. How long is the ' + { pre: 'pre-mRNA', mrna: 'mRNA, without its tail,', protein: 'protein' }[ask] + ' now?', todo: ask === 'protein' ? 'The start codon is codon 1.' : 'Give the number of bases.', hints: [{ pre: 'Which machine makes the pre-mRNA, and does it read codons?', mrna: 'The mRNA is what is left after splicing. Does splicing depend on stop codons?', protein: 'The ribosome stops when it meets codon ' + st + '.' }[ask], ask === 'pre' ? 'Add exon 1, the intron and exon 2.' : ask === 'mrna' ? 'Add the two exons.' : 'Count the codons before it. The first one is AUG.'],
        solution: ask === 'pre' ? ['RNA polymerase copies the new stop codon like any other bases.', comma(e1) + ' + ' + comma(i1) + ' + ' + comma(e2) + ' = ' + comma(pre) + ' bases, as before.'] : ask === 'mrna' ? ['The change is one base for another, and the intron is cut out as before.', comma(e1) + ' + ' + comma(e2) + ' = ' + comma(m) + ' bases, as before. Only the protein is shorter.'] : ['Codon ' + st + ' is now a stop, and a stop adds no amino acid.', 'So codons 1 to ' + (st - 1) + ' are used: ' + (st - 1) + ' amino acids instead of ' + aa + '.'] });
    }
  };
  var COPY = {
    machine: function(r){
      var P0 = [['pro', 'The promoter, before the first RNA base', 1, 0, 0, 'pro'], ['intron', 'The middle of an intron', 1, 1, 0, 'intron'], ['u5', 'The bases between the cap and the start codon', 1, 1, 0, 'utr5'], ['code', 'A codon in the middle of the coding part', 1, 1, 1, 'code'], ['next', 'The DNA between this gene and the next', 1, 0, 0, 'next']];
      var Q = r.pick([['dna', 'copied by DNA polymerase but not by RNA polymerase II', function(x){ return x[2] && !x[3]; }], ['rna', 'copied by RNA polymerase II but never read as codons by the ribosome', function(x){ return x[3] && !x[4]; }], ['ribo', 'read as codons by the ribosome', function(x){ return x[4]; }]]), ok = r.pick(P0.filter(Q[2])), no = M.shuffle(r, P0.filter(function(x){ return !Q[2](x); })).slice(0, 3);
      var why = function(x){ return x[4] ? 'All three machines pass here. The ribosome reads it as a codon.' : x[3] ? 'RNA polymerase II copies it too. The ribosome does not read it as codons.' : 'RNA polymerase II does not copy it, so no ribosome ever meets it.'; };
      return base('copy', 'eukaryotic-transcription', '6', 'apply', 2, { sub: 'machine', ask: Q[0], gene: 1, options: choice(r, [ok].concat(no).map(function(x){ return [x[0], x[1], x === ok ? '' : why(x)]; })), answer: ok[0], pin: ok[5], late: true, text: 'Which part is ' + Q[1] + '?', todo: 'Think of where each machine starts and stops.', hints: ['DNA polymerase copies all the DNA. RNA polymerase II copies from the first RNA base to a little past the tail signal. The ribosome reads from AUG to the stop.', 'Test each part: is it before, inside or after that stretch?'],
        solution: [Q[0] === 'dna' ? 'DNA polymerase copies every base. RNA polymerase II starts only after the promoter and ends after the gene.' : Q[0] === 'rna' ? 'RNA polymerase II copies exons and introns alike. The ribosome reads only from AUG to the stop, in the finished mRNA.' : 'The ribosome reads only from the start codon to the stop codon, in the finished mRNA.', ok[1] + ' fits.'] });
    },
    cells: function(r){
      var X0 = r.pick([['albumin', 'liver cells', ['nerve cells', 'skin cells', 'muscle cells']], ['insulin', 'beta cells of the pancreas', ['liver cells', 'skin cells', 'nerve cells']], ['trypsinogen', 'cells of the pancreas that make digestive enzymes', ['heart muscle cells', 'skin cells', 'nerve cells']], ['myosin heavy chain of the heart', 'heart muscle cells', ['liver cells', 'skin cells', 'nerve cells']]]), oth = r.pick(X0[2]), g = 'the ' + X0[0] + ' gene', ask = r.pick(['have', 'pcr', 'pcr', 'div']);
      var T = { have: ['The protein ' + X0[0] + ' is made by ' + X0[1] + ', not by ' + oth + '. What do ' + oth + ' of the same person have?', 'gene', [['gene', 'The gene, but almost no mRNA or protein from it', ''], ['none', 'No gene, no mRNA and no protein', 'Body cells come from one fertilized egg by copying all the DNA. A gene that is not used is still there.'], ['mrna', 'The gene and its mRNA, but no protein', 'A gene that is off is usually not transcribed, so there is hardly any mRNA either.'], ['half', 'Only the exons of the gene', 'Introns are cut out of RNA. The DNA keeps them.']], ['DNA is copied whole before each division. So nearly all body cells have the same genes.', 'Cells differ in which genes they transcribe.'], 'The DNA was copied whole at every division, so the gene is there.', 'It is not transcribed in these cells, so there is hardly any mRNA or protein.'],
        pcr: ['You take DNA from equal numbers of ' + X0[1] + ' and ' + oth + '. PCR copies a piece of ' + g + '. Which sample gives more product?', 'equal', [['equal', 'Both give about the same', ''], ['on', 'The ' + X0[1] + ', because the gene is on there', 'PCR here starts from DNA. Expressing a gene makes RNA, not more copies of the gene.'], ['only', 'Only the ' + X0[1], 'The gene is in the DNA of the other cells too. They just do not use it.'], ['off', 'The ' + oth + ', because the gene is not in use', 'Using a gene does not use it up. The DNA stays as it was.']], ['What does the PCR start from here, DNA or RNA?', 'Does transcription change how many copies of the gene a cell has?'], 'Both cell types have the gene in equal numbers.', 'Transcription makes RNA from it. It makes no more DNA.'],
        div: ['Cells turn ' + g + ' on for the first time and make a lot of its protein. They do not divide. What happens to the number of copies of the gene in each cell?', 'same', [['same', 'It stays the same', ''], ['up', 'It rises with the amount of protein', 'Expression makes many RNAs and proteins from the same DNA. Only replication makes more DNA.'], ['down', 'It falls, because the DNA is turned into RNA', 'RNA is built from free nucleotides. The DNA is read, not used up.'], ['one', 'It doubles once, because the gene is copied into RNA', 'That copy is RNA. Doubling the DNA is replication, before a cell divides.']], ['The DNA is a template. Is a template used up or added to?', 'Which process makes more DNA, and when?'], 'Transcription reads the DNA and leaves it as it was.', 'More copies of the gene come only from replication, before a division.'] }[ask];
      return base('copy', 'eukaryotic-transcription', '6', 'analyze', 2, { sub: 'cells', ask: ask, cells: X0[0] + '/' + oth, gene: 1, text: T[0], todo: 'Choose the best answer.', answer: T[1], options: choice(r, T[2]), hints: T[3], solution: [T[4], T[5]] });
    },
    parts: function(r){
      var k = r.int(3, 4), ex = [], inn = [], i, map = [], ask; for(i = 0; i < k; i++){ ex.push(r.int(8, 40) * 10); if(i < k - 1) inn.push(r.int(9, 60) * 20); } ex.forEach(function(x, j){ map.push(['ex', x, 'Exon ' + (j + 1)]); if(j < k - 1) map.push(['in', inn[j], 'Intron ' + (j + 1)]); }); var sum = function(a){ return a.reduce(function(x, y){ return x + y; }, 0); }, E = sum(ex), I = sum(inn), skip = r.int(1, k - 2); ask = r.pick(['mrna', 'pre', 'keep', 'skip']); var j = r.int(0, k - 2), key = ask === 'mrna' ? E : ask === 'pre' ? E + I : ask === 'keep' ? E + inn[j] : E - ex[skip];
      return base('copy', 'rna-splicing', '4', 'apply', 2, { sub: 'parts', given: { ex: ex, inn: inn, ask: ask, j: j, skip: skip }, map: map, unit: 'bases', key: key, exact: true, slips: [{ v: E, why: ask === 'pre' ? 'That is the spliced mRNA. The pre-mRNA still has its introns.' : 'That is the usual mRNA. Now ' + (ask === 'keep' ? 'one intron stays in.' : 'one exon is left out.') }, { v: E + I, why: 'That still has every intron in it.' }, { v: I, why: 'Those are the introns, the part that is cut out.' }].filter(function(x){ return Math.abs(x.v - key) > 0.5; }),
        text: { mrna: 'The bar shows a pre-mRNA. How long is the finished mRNA, without its tail?', pre: 'The bar shows the parts of a gene that are copied. How long is the pre-mRNA?', keep: 'A change breaks a splice signal of intron ' + (j + 1) + ', and here that intron stays in. How long is the mRNA, without its tail?', skip: 'A change breaks a splice signal beside exon ' + (skip + 1) + '. The cell skips that exon, together with the introns on both sides. How long is that mRNA, without its tail?' }[ask], todo: 'Give the number of bases.', hints: [{ mrna: 'Splicing takes the introns out.', pre: 'RNA polymerase II copies exons and introns alike.', keep: 'Add the exons and the intron that stays.', skip: 'Add the exons that are left.' }[ask], 'The exons are ' + ex.map(comma).join(', ') + '.'],
        solution: [ask === 'pre' ? 'Everything is copied: ' + ex.concat(inn).map(comma).join(' + ') + '.' : 'Add ' + (ask === 'skip' ? ex.filter(function(_, z){ return z !== skip; }) : ask === 'keep' ? ex.concat([inn[j]]) : ex).map(comma).join(' + ') + '.', 'That makes ' + comma(key) + ' bases.'].concat(ask === 'skip' ? ['Skipping the exon is the most common result of a broken splice signal in human genes.'] : ask === 'keep' ? ['An intron can stay in, but in human genes the exon beside the broken signal is more often skipped.'] : []) });
    },
    build: function(r){
      var Q = r.pick([['dna2', 'Two double strands of DNA, each with one old strand', 'Replication'], ['rna1', 'A single strand with U, made from one of the two DNA strands', 'Transcription'], ['prot', 'A chain of amino acids, joined in the order of the codons', 'Translation'], ['lar', 'A shorter RNA and a loop with a tail', 'Splicing']]), W = { Replication: 'Replication copies both DNA strands and gives two DNA molecules.', Transcription: 'Transcription copies one strand of a gene into RNA.', Translation: 'Translation reads mRNA and gives a protein.', Splicing: 'Splicing cuts introns out of RNA and gives a shorter RNA.' }, wh = { Replication: 'the nucleus, before the cell divides', Transcription: 'the nucleus, whenever the gene is on', Translation: 'the cytosol, on ribosomes', Splicing: 'the nucleus, on new RNA' }, form = r() < 0.5;
      return base('copy', 'ribosome-cycle', '6', 'recall', 1, { sub: 'build', ask: Q[0], form: form, gene: 1, text: form ? 'In a human cell, one process gives this product: ' + Q[1].charAt(0).toLowerCase() + Q[1].slice(1) + '. Which process?' : 'Which of these products does ' + Q[2].toLowerCase() + ' give in a human cell?', todo: 'Look at what goes in and what comes out.', answer: Q[2], options: form ? choice(r, Object.keys(W).map(function(k){ return [k, k, k === Q[2] ? '' : W[k]]; })) : choice(r, [['Replication', 'Two DNA molecules, each with one old strand'], ['Transcription', 'An RNA copied from one DNA strand'], ['Translation', 'A chain of amino acids'], ['Splicing', 'An RNA without its introns']].map(function(x){ return [x[0], x[1], x[0] === Q[2] ? '' : 'That comes from ' + x[0].toLowerCase() + '.']; })), hints: ['Is the product DNA, RNA or protein?', W[Q[2]]], solution: [W[Q[2]], 'It takes place in ' + wh[Q[2]] + '.'] });
    }
  };
  var SETS = { strands: [STR, ['temp', 'coding', 'which', 'anti']], protein: [PRO, ['read', 'read', 'dna', 'first', 'count']], change: [CH, ['sub', 'sub', 'indel', 'after', 'near']], where: [WHERE, ['site', 'site', 'data', 'long']], copy: [COPY, ['machine', 'cells', 'parts', 'build']] };
  function generate(r, type, sub){ var S = SETS[type || r.pick(TYPES).value], k = sub || r.pick(S[1]), p = S[0][k](r); if(p.slips) p.slips = p.slips.filter(function(x, i, l){ return x.v !== '' && x.v !== p.key && l.map(function(y){ return y.v; }).indexOf(x.v) === i; }); return p; }

  /* ---- reading what is typed */
  function readBases(a){ var t = String(a == null ? '' : a).toUpperCase().replace(/[’′‘`´]/g, "'"); if(!t.trim()) return null; var back = /^\s*3\s*'?/.test(t) || /5\s*'?\s*$/.test(t); var b = t.replace(/[35]\s*'?/g, '').replace(/[\s,;.\-–—−|]+/g, ''); if(!b || /[^ACGTU]/.test(b)) return NaN; return back ? rev(b) : b; }
  // amino acids: Met-Ala, met ala, MetAla, MA, M A, full names; N- and -C ends and a last "stop" are fine
  var NAME = {}; Object.keys(THREE).forEach(function(k){ NAME[THREE[k].toLowerCase()] = k; if(FULL[k]) NAME[FULL[k].replace(/ /g, '')] = k; }); NAME.aspartate = 'D'; NAME.glutamate = 'E'; NAME.start = 'M'; NAME.ter = '*';
  function readAas(a){
    var t = String(a == null ? '' : a).toLowerCase().replace(/(aspartic|glutamic) acid/g, '$1acid').replace(/^\s*(h2n|nh2|n)\s*[-–:]\s*(?=[a-z]{2})/, '').replace(/[-–]\s*(cooh|c)\s*$/, function(m, x){ return x === 'cooh' ? '' : m; }); if(!t.trim()) return null; var w = t.split(/[^a-z*]+/).filter(Boolean), out = ''; if(!w.length) return NaN;
    if(w.length === 1 && !NAME[w[0]] && w[0].length % 3 === 0 && w[0].match(/.../g).every(function(x){ return NAME[x]; })) w = w[0].match(/.../g);
    var three = w.some(function(x){ return NAME[x]; }); if(three && w[w.length - 1] === 'c') w.pop(); for(var i = 0; i < w.length; i++){ if(NAME[w[i]]) out += NAME[w[i]]; else if(!three && /^[acdefghiklmnpqrstvwy*]+$/.test(w[i])) out += w[i].toUpperCase(); else return NaN; }
    return out.replace(/\*+$/, '');
  }
  function readNum(a){ var t = String(a == null ? '' : a).toLowerCase().trim(); if(!t) return null; var m = /(\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d*\.?\d+)\s*(kb|k(?![a-z]))?/.exec(t); if(!m) return NaN; return parseFloat(m[1].replace(/[ ,]/g, '')) * (m[2] ? 1000 : 1); }
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function check(p, a){
    var no = function(w){ return { ok: false, why: [w] }; }, blank = function(w){ return { blank: true, why: [w] }; }, slip = function(v){ return (p.slips || []).filter(function(m){ return m.v === v; })[0]; }, h, i;
    if(p.options){ if(!a) return blank('Choose an answer.'); if(a === p.answer) return { ok: true, why: [] }; h = p.options.filter(function(x){ return x.key === a; })[0]; return no((h && h.why) || 'Not that one.'); }
    if(p.aa){
      var q = readAas(a); if(q == null) return blank('Type the amino acids first.'); if(typeof q !== 'string') return blank('Use names such as Met-Ala, or one letter each, such as MA.'); if(q === p.key) return { ok: true, why: [] }; if((h = slip(q))) return no(h.why); if(rev(q) === p.key) return no('Those are the right amino acids in the wrong order. Read the mRNA from its 5′ end.');
      i = 0; while(i < q.length && q[i] === p.key[i]) i++; if(i === q.length) return no('Right so far, but there ' + (p.key.length - i === 1 ? 'is one more.' : 'are more.')); if(i === p.key.length) return no('That is too many. ' + (p.sub === 'after' ? 'Write four.' : 'The ribosome stops at the stop codon.')); return no((i ? 'The first ' + (i === 1 ? 'one is' : NUM[i] + ' are') + ' right. ' : '') + 'Look up codon ' + (i + 1) + ' again.');
    }
    if(p.strands){
      var b = readBases(a); if(b == null) return blank('Type the bases first.'); if(typeof b !== 'string') return blank('Use only the letters A, C, G and U.'); if(b === p.key) return { ok: true, why: [] }; if((h = slip(b))) return no(h.why); if(rna(b) === p.key) return no('RNA has U where DNA has T.');
      if(b.length !== p.key.length) return no('You have ' + plural(b.length, 'base') + '. The answer has ' + p.key.length + '.'); i = 0; while(rna(b)[i] === p.key[i]) i++; return no((i ? 'The first ' + (i === 1 ? 'base is' : NUM[i] + ' are') + ' right. ' : '') + 'Check base ' + (i + 1) + '.');
    }
    var x = readNum(a); if(x == null) return blank('Type a number.'); if(!isFinite(x)) return blank('Type one number, such as 250.'); if(Math.abs(x - p.key) < 0.5) return { ok: true, why: [] }; h = p.slips.filter(function(m){ return Math.abs(m.v - x) < 0.5; })[0]; return no(h ? h.why : 'Not yet. ' + p.hints[0]);
  }
  function answerText(p){ if(p.options){ return p.options.filter(function(x){ return x.key === p.answer; })[0].t; } if(p.aa) return names(p.key); if(p.strands) return '5′-' + p.key + '-3′'; return comma(p.key) + ' ' + p.unit; }

  M.register('geneToProteinLab', { CODE: CODE, THREE: THREE, FULL: FULL, COMP: COMP, ORDER: ORDER, makeGene: makeGene, express: express, inMrna: inMrna, codonAt: codonAt, region: region, firstFrom: firstFrom, apply: function(b, e){ return apply(b, e); }, applyAll: function(g, e){ return e.reduce(function(b, x){ return apply(b, x); }, g.bases); }, compare: compare, chain: chain, TRY: TRY, tryEdits: tryEdits, phases: phases, run: run, runEnd: runEnd, runChain: runChain, OKA: OKA, copyState: copyState, copyEnd: copyEnd, copyChain: copyChain,
    rna: rna, dna: dna, rev: rev, comp: comp, names: names, comma: comma, plural: plural, TYPES: TYPES, SUBS: SETS, SITE: SITE, generate: generate, check: check, readBases: readBases, readAas: readAas, readNum: readNum, answerText: answerText });
})(typeof window !== 'undefined' ? window : globalThis);
