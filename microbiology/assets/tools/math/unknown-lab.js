/* Unknown Lab: the result tables, the logic and the problems (MbiMath.unknownLab). Pure functions, no DOM.
   docs/tools-v2-unknown-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A result is one letter: + or -, for a disk S (stopped) or R (grows up to it), for the blood plate b, a or g (beta, alpha, gamma).
   A species has a string for each test: every letter it may give. Two letters: strains differ, or sources do. '' : the test is not
   used on it. So a result rules a species out only when its string does not hold that letter.

   Gram-negative rods: the percentages are the share of strains positive after 2 days at 36 C in Farmer and others 1985 (J Clin
   Microbiol 21:46, PMC271578, Table 1); 90 or more is +, 10 or less is -, all else is both. Pseudomonas: Weaver and Hollis, CDC 1983
   (stacks.cdc.gov/view/cdc/7667, Table 6); its methyl red, Voges-Proskauer, citrate and motility: Univ. of Wyoming MOLB 2210 table.
   Gram-positive cocci: see SRC and the brief. */
(function(G){
  'use strict';
  var M = G.MbiMath;
  /* out: letter -> [what you see, its short name]; time: how long it takes; reads: what a result says about the cells */
  var TESTS = {
    ox: { name: 'Oxidase', low: 'oxidase test', kind: 'strip', time: 'seconds', out: { '+': 'dark purple', '-': 'no color' }, find: 'cytochrome c oxidase, one enzyme that hands electrons to oxygen' },
    lac: { name: 'Lactose', low: 'lactose test', kind: 'broth', time: '1 day', out: { '+': 'yellow, with gas', '-': 'still red' }, find: 'acid from lactose' },
    ind: { name: 'Indole', low: 'indole test', kind: 'layer', time: '1 day', out: { '+': 'red layer', '-': 'yellow layer' }, find: 'indole, cut from the amino acid tryptophan' },
    mr: { name: 'Methyl red', low: 'methyl red test', kind: 'even', time: '2 days', out: { '+': 'red', '-': 'yellow' }, find: 'strong acid that lasts' },
    vp: { name: 'Voges-Proskauer', low: 'Voges-Proskauer test', kind: 'even', time: '2 days', out: { '+': 'red', '-': 'pale' }, find: 'acetoin, made on the way to butanediol' },
    cit: { name: 'Citrate', low: 'citrate test', kind: 'slant', time: '1 day', out: { '+': 'blue', '-': 'still green' }, find: 'growth on citrate alone' },
    ure: { name: 'Urease', low: 'urease test', kind: 'slant', time: '1 day', out: { '+': 'pink', '-': 'still orange' }, find: 'an enzyme that splits urea to ammonia' },
    h2s: { name: 'H₂S', low: 'H₂S test', kind: 'stab', time: '1 day', out: { '+': 'black', '-': 'no black' }, find: 'hydrogen sulfide, which turns black with iron' },
    mot: { name: 'Motility', low: 'motility test', kind: 'stab', time: '1 day', out: { '+': 'growth spreads out', '-': 'growth stays on the line' }, find: 'cells that swim away from the stab' },
    cat: { name: 'Catalase', low: 'catalase test', kind: 'slide', time: 'seconds', out: { '+': 'bubbles', '-': 'no bubbles' }, find: 'an enzyme that splits hydrogen peroxide' },
    blo: { name: 'Blood plate', low: 'blood plate', kind: 'plate', time: '1 day', out: { b: 'clear zones (β)', a: 'green zones (α)', g: 'no zones (γ)' }, find: 'damage to red blood cells' },
    coa: { name: 'Coagulase', low: 'coagulase test', kind: 'tilt', time: 'a few hours', out: { '+': 'plasma clots', '-': 'plasma stays liquid' }, find: 'an enzyme that makes plasma clot' },
    man: { name: 'Mannitol salt', low: 'mannitol salt plate', kind: 'plate', time: '1 day', out: { '+': 'yellow', '-': 'still red' }, find: 'acid from mannitol, in salty agar' },
    nov: { name: 'Novobiocin', low: 'novobiocin disk', kind: 'plate', time: '1 day', out: { S: 'clear zone: stopped', R: 'grows up to the disk' }, find: 'growth beside a disk of novobiocin' },
    bac: { name: 'Bacitracin', low: 'bacitracin disk', kind: 'plate', time: '1 day', out: { S: 'zone: stopped', R: 'grows up to the disk' }, find: 'growth beside a disk with a little bacitracin' },
    opt: { name: 'Optochin', low: 'optochin disk', kind: 'plate', time: '1 day', out: { S: 'zone: stopped', R: 'grows up to the disk' }, find: 'growth beside a disk of optochin' },
    bil: { name: 'Bile esculin', low: 'bile esculin test', kind: 'slant', time: '1 day', out: { '+': 'black', '-': 'no black' }, find: 'cells that stand bile and split esculin' }
  };
  var SYM = { '+': '+', '-': '−', S: 'S', R: 'R', b: 'β', a: 'α', g: 'γ' };
  function sign(p){ return p >= 90 ? '+' : p <= 10 ? '-' : '+-'; }
  /* % of strains positive: lactose, indole, methyl red, Voges-Proskauer, citrate, urease, H2S, motility */
  var PCT = {
    coli: [95, 98, 99, 0, 1, 1, 1, 95], shig: [2, 0, 100, 0, 0, 0, 0, 0], salm: [1, 1, 100, 0, 95, 1, 95, 95], citr: [50, 5, 100, 0, 95, 70, 80, 95],
    kleb: [98, 0, 10, 98, 98, 95, 0, 0], ente: [93, 0, 5, 100, 100, 65, 0, 95], serr: [2, 1, 20, 98, 98, 15, 0, 97],
    pmir: [2, 2, 97, 50, 65, 98, 98, 95], pvul: [2, 98, 95, 0, 15, 95, 95, 95], morg: [1, 98, 97, 0, 0, 98, 5, 95]
  };
  var RODS = ['ox', 'lac', 'ind', 'mr', 'vp', 'cit', 'ure', 'h2s', 'mot'], COCCI = ['cat', 'blo', 'coa', 'man', 'nov', 'bac', 'opt', 'bil'];
  function enteric(id, n, s, w){ var r = { ox: '-' }; PCT[id].forEach(function(p, i){ r[RODS[i + 1]] = sign(p); }); if(id === 'coli') r.mot = '+-'; return { id: id, n: n, s: s, w: w, shape: 'rod', g: 'neg', r: r }; }
  function coccus(id, n, s, w, shape, r){ var o = {}; COCCI.forEach(function(t, i){ o[t] = r[i]; }); return { id: id, n: n, s: s, w: w, shape: shape, g: 'pos', r: o }; }
  var SETS = {
    rods: { id: 'rods', label: 'Gram-negative rods', what: 'gram-negative rod', tests: RODS, sp: [
      enteric('coli', 'Escherichia coli', 'E. coli', 'normal in the gut; some strains cause disease'), enteric('shig', 'Shigella sonnei', 'Shigella', 'causes diarrhea'),
      enteric('salm', 'Salmonella enterica', 'Salmonella', 'often from food'), enteric('citr', 'Citrobacter freundii', 'Citrobacter', 'found in water, soil and the gut'),
      enteric('kleb', 'Klebsiella pneumoniae', 'Klebsiella', 'has a thick capsule'), enteric('ente', 'Enterobacter cloacae', 'Enterobacter', 'found in water, soil and the gut'),
      enteric('serr', 'Serratia marcescens', 'Serratia', 'some strains make a red pigment'), enteric('pmir', 'Proteus mirabilis', 'P. mirabilis', 'swarms over plates'),
      enteric('pvul', 'Proteus vulgaris', 'P. vulgaris', 'swarms over plates'), enteric('morg', 'Morganella morganii', 'Morganella', 'once called Proteus morganii'),
      { id: 'pseu', n: 'Pseudomonas aeruginosa', s: 'Pseudomonas', w: 'often makes a blue-green pigment', shape: 'rod', g: 'neg', r: { ox: '+', lac: '-', ind: '-', mr: '-', vp: '-', cit: '+', ure: '+-', h2s: '-', mot: '+' } }] },
    cocci: { id: 'cocci', label: 'Gram-positive cocci', what: 'gram-positive coccus', tests: COCCI, sp: [
      coccus('aur', 'Staphylococcus aureus', 'S. aureus', 'grows in clusters', 'cluster', ['+', 'b', '+', '+', 'S', '', '', '']),
      coccus('epi', 'Staphylococcus epidermidis', 'S. epidermidis', 'normal on skin', 'cluster', ['+', 'bg', '-', '-', 'S', '', '', '']),
      coccus('sap', 'Staphylococcus saprophyticus', 'S. saprophyticus', 'a cause of bladder infections', 'cluster', ['+', 'g', '-', '+-', 'R', '', '', '']),
      coccus('pyo', 'Streptococcus pyogenes', 'S. pyogenes', 'the cause of strep throat', 'chain', ['-', 'b', '', '', '', 'S', '', '-']),
      coccus('aga', 'Streptococcus agalactiae', 'S. agalactiae', 'group B strep', 'chain', ['-', 'b', '', '', '', 'R', '', '-']),
      coccus('pne', 'Streptococcus pneumoniae', 'S. pneumoniae', 'mostly in pairs, with a capsule', 'pair', ['-', 'a', '', '', '', '', 'S', '+-']),
      coccus('vir', 'Viridans streptococci', 'Viridans strep', 'a group that lives in the mouth', 'chain', ['-', 'ag', '', '', '', '', 'R', '-']),
      coccus('fae', 'Enterococcus faecalis', 'E. faecalis', 'normal in the gut', 'chain', ['-', 'ag', '', '', '', '', 'R', '+'])] }
  };
  var BY = {}; Object.keys(SETS).forEach(function(k){ SETS[k].sp.forEach(function(s){ s.set = k; BY[s.id] = s; }); });
  var SRC = [
    ['Farmer and others, J. Clin. Microbiol. 21:46, 1985', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC271578/', 'percentages for all gut bacteria here'],
    ['Ewing, CDC, 1973', 'https://stacks.cdc.gov/view/cdc/7591', 'older percentages; only 62% of E. coli strains were motile'],
    ['Weaver and Hollis, CDC, 1983', 'https://stacks.cdc.gov/view/cdc/7667', 'Pseudomonas aeruginosa'],
    ['Watson, Univ. of Wyoming MOLB 2210 table', 'https://www.uwyo.edu/molb2210_lect/lab/info/Sheet1.htm', 'Pseudomonas and the cocci'],
    ['Ahern, Microbiology: A Laboratory Experience, SUNY, Appendix C', 'https://milnepublishing.geneseo.edu/suny-microbiology-lab/back-matter/appendix-c/', 'staphylococci'],
    ['LSU Health, Gram Positive Pyogenic Cocci', 'https://www.medschool.lsuhsc.edu/microbiology/DMIP/dmex16.htm', 'streptococci, and which test comes first'],
    ['Facklam and others, Appl. Microbiol., 1974', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC379976/', 'bacitracin and bile esculin'],
    ['Patterson, Medical Microbiology, chapter 13', 'https://www.ncbi.nlm.nih.gov/books/NBK7611/', 'hemolysis, bacitracin and optochin'],
    ['StatPearls, Staphylococcus saprophyticus', 'https://www.ncbi.nlm.nih.gov/books/NBK482367/', 'coagulase, novobiocin and blood']];

  /* ---------------------------------------------------------------- the logic */
  function sp(id){ return BY[id]; }
  function can(id, t, o){ var r = BY[id].r[t]; return r === '' || r.indexOf(o) >= 0; }
  function fits(id, res){ return Object.keys(res).every(function(t){ return can(id, t, res[t]); }); }
  function left(pool, res){ return pool.filter(function(id){ return fits(id, res); }); }
  function varies(id, t){ return BY[id].r[t].length > 1; }
  /* a test is read only when every suspect left is one that it is used on */
  function usable(pool, t){ return pool.every(function(id){ return BY[id].r[t] !== ''; }); }
  function outs(t){ return Object.keys(TESTS[t].out); }
  /* how many of the list stay for each result that some of them can give; worst: the most that can stay */
  function split(pool, t){
    var n = {}, w = 0; outs(t).forEach(function(o){ var k = pool.filter(function(id){ return BY[id].r[t].indexOf(o) >= 0; }).length; if(k){ n[o] = k; w = Math.max(w, k); } });
    return { n: n, worst: w, sure: outs(t).map(function(o){ return pool.filter(function(id){ return BY[id].r[t] === o; }).length; }), vary: pool.filter(function(id){ return varies(id, t); }).length };
  }
  /* the fewest tests that name the unknown whatever comes out (Infinity where a varying result can always leave two) */
  var memo = {};
  function depth(pool, tests){
    if(pool.length < 2) return 0; var k = pool.slice().sort().join() + '|' + tests.length, best = Infinity; if(memo[k] != null) return memo[k];
    tests.forEach(function(t){ if(!usable(pool, t)) return; var s = split(pool, t); if(s.worst >= pool.length) return; var w = 0; Object.keys(s.n).forEach(function(o){ var r = {}; r[t] = o; w = Math.max(w, depth(left(pool, r), tests)); }); best = Math.min(best, 1 + w); });
    return (memo[k] = best);
  }
  /* why a test has to wait: the suspects it is not used on, and what to run first */
  function wait(pool, t){
    var no = pool.filter(function(id){ return BY[id].r[t] === ''; }); if(!no.length) return null;
    var first = t === 'bac' || t === 'opt' ? (pool.some(function(id){ return BY[id].r.cat === '+'; }) ? 'cat' : 'blo') : 'cat';
    return { no: no, first: first, on: t === 'bac' ? 'β streptococci' : t === 'opt' ? 'streptococci that are not β' : t === 'bil' ? 'catalase-negative cocci' : 'catalase-positive cocci' };
  }
  function strain(r, id){ var o = {}; SETS[BY[id].set].tests.forEach(function(t){ var x = BY[id].r[t]; if(x) o[t] = x.length > 1 ? x.charAt(r.int(0, x.length - 1)) : x; }); return o; }
  /* an unknown whose full set of results fits one species only */
  function unknown(r, set, pool){
    pool = pool || SETS[set].sp.map(function(s){ return s.id; });
    for(var i = 0; i < 400; i++){ var id = r.pick(pool), o = strain(r, id); if(left(pool, o).length === 1) return { id: id, res: o }; }
    return null;
  }
  function pick(o, ks){ var r = {}; ks.forEach(function(k){ r[k] = o[k]; }); return r; }

  /* ---------------------------------------------------------------- words */
  function nm(id){ return id === 'vir' ? 'viridans streptococci' : '<i>' + BY[id].n + '</i>'; }
  function sn(id){ return id === 'vir' ? 'viridans streptococci' : '<i>' + BY[id].s.replace(/^S\. /, BY[id].n.charAt(2) === 'a' ? 'Staph. ' : 'Strep. ') + '</i>'; }
  function list(a){ return a.length < 2 ? (a[0] || '') : a.length === 2 ? a[0] + ' and ' + a[1] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function low1(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function strip(s){ return s.replace(/<[^>]+>/g, ''); }
  function code(res){ var d = [0, 0, 0]; RODS.forEach(function(t, i){ if(res[t] === '+') d[Math.floor(i / 3)] += [1, 2, 4][i % 3]; }); return d.join(''); }
  function word(t, o){ return o === '+' ? 'positive' : o === '-' ? 'negative' : o === 'S' ? 'stopped' : o === 'R' ? 'not stopped' : { b: 'β', a: 'α', g: 'γ' }[o]; }
  function said(t, o){ return cap(TESTS[t].low) + ': ' + TESTS[t].out[o] + (/[+-]/.test(o) ? ' (' + word(t, o) + ')' : ''); }

  /* THE CAUSE LINE. before: the list before this test; t and o: the test and its result */
  function chain(before, t, o){
    var r = {}; r[t] = o; var a = left(before, r), out = before.length - a.length, p = [{ t: TESTS[t].name + ': ' + TESTS[t].out[o], role: 'res' }];
    if(before.length === 1) p.push({ t: 'fits ' + strip(sn(a[0])), role: 'fit' });
    else if(!out) p.push({ t: 'every suspect can give this', role: 'none' }, { t: 'still ' + a.length + ' left', role: 'left' });
    else p.push({ t: 'rules out ' + (out < 3 ? strip(list(before.filter(function(id){ return a.indexOf(id) < 0; }).map(sn))) : out), role: 'out' }, { t: a.length === 1 ? 'only ' + strip(sn(a[0])) + ' is left' : a.length + ' left', role: a.length === 1 ? 'fit' : 'left' });
    return p;
  }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [{ value: 'read', label: 'Read a result' }, { value: 'rule', label: 'Who is still possible?' }, { value: 'next', label: 'Choose the next test' }, { value: 'name', label: 'Name the unknown' }, { value: 'code', label: 'Work with a code' }, { value: 'trust', label: 'Can you trust it?' }, { value: 'find', label: 'Find it yourself' }];
  /* for each test: what each result means, then two readings that are wrong, each with the reason */
  var READ = {
    ox: { '+': 'It has cytochrome c oxidase', '-': 'It lacks cytochrome c oxidase', x: [['It cannot use oxygen', 'One enzyme is tested here. Many cells use oxygen with another one.'], ['It ferments lactose', 'There is no sugar on this paper. The dye takes electrons from one enzyme.']] },
    lac: { '+': 'It makes acid from lactose', '-': 'It makes no acid from lactose', x: [['It makes ammonia from lactose', 'Lactose holds no nitrogen, so no ammonia can come from it.'], ['It cannot use any sugar', 'Only lactose is in this tube. Other sugars were not tested.']] },
    ind: { '+': 'It cuts tryptophan and frees indole', '-': 'It does not make indole', x: [['It makes strong acid from glucose', 'That is the methyl red test. Here the red or yellow sits in a layer of reagent on top.'], ['It needs tryptophan to grow', 'The test shows a product. It does not show what a cell needs.']] },
    mr: { '+': 'It makes strong acid that lasts', '-': 'It does not keep the broth strongly acid', x: [['It makes acetoin', 'That is the Voges-Proskauer test, done on another portion of the culture.'], ['It cannot ferment glucose', 'It may ferment glucose to products that are less acid.']] },
    vp: { '+': 'It makes acetoin', '-': 'It makes no acetoin', x: [['It makes a base that turns the dye red', 'No pH dye is used here. The reagents react with acetoin.'], ['It makes indole', 'Indole shows as a layer on top, with another reagent.']] },
    cit: { '+': 'It grows with citrate as the only carbon source', '-': 'It does not grow on citrate alone', x: [['It ferments citrate to acid', 'Acid would not turn this dye blue. Growth here makes the slant alkaline.'], ['It cannot live in air', 'The slant stands in air, and the tube tests a food.']] },
    ure: { '+': 'It splits urea and frees ammonia', '-': 'It does not split urea', x: [['It makes acid from urea', 'Pink is the alkaline color of phenol red. Ammonia is a base.'], ['It makes urea from ammonia', 'The enzyme works the other way: urea is what the tube is filled with.']] },
    h2s: { '+': 'It makes hydrogen sulfide', '-': 'It makes no hydrogen sulfide', x: [['It makes a black pigment of its own', 'The black is iron sulfide. The iron is in the medium.'], ['It needs iron to grow', 'The iron is there to show the gas. It does not test a need.']] },
    mot: { '+': 'It can swim', '-': 'It does not swim here', x: [['It grows only without air', 'Growth can reach the open top here. Look at how far it spreads sideways.'], ['It makes gas that splits the agar', 'Gas would leave cracks. Here a red dye marks where cells grew.']] },
    cat: { '+': 'It has catalase', '-': 'It lacks catalase', x: [['It makes carbon dioxide from peroxide', 'Peroxide holds no carbon. The gas of this test is oxygen.'], ['Peroxide has no effect on it', 'The test asks about one enzyme. Peroxide can harm cells either way.']] },
    blo: { b: 'It breaks red blood cells down fully', a: 'It changes the hemoglobin and leaves a green zone', g: 'It leaves the red blood cells as they are', x: [['It cannot grow on blood agar', 'Colonies are on the plate, so it does grow.']] },
    coa: { '+': 'It makes plasma clot', '-': 'It does not make plasma clot', x: [['It breaks red blood cells', 'Plasma is blood without its cells. A blood plate tests for that.'], ['It is stopped by plasma', 'The tube shows whether plasma clots. It does not measure growth.']] },
    man: { '+': 'It stands the salt and makes acid from mannitol', '-': 'It stands the salt and makes no acid from mannitol', x: [['It cannot stand salt', 'Colonies are on the plate, and the agar holds 7.5% salt.'], ['It makes ammonia from salt', 'Salt here is sodium chloride. It holds no nitrogen.']] },
    nov: { S: 'Novobiocin stops it', R: 'Novobiocin does not stop it', x: [['It eats novobiocin', 'Growth near a disk shows that the drug did not stop it. It says nothing of food.'], ['It makes novobiocin', 'The drug comes from the paper disk.']] },
    bac: { S: 'This small amount of bacitracin stops it', R: 'This small amount of bacitracin does not stop it', x: [['It breaks blood only near the disk', 'Look at where cells grow. The disk holds a drug.'], ['It makes bacitracin', 'The drug comes from the paper disk.']] },
    opt: { S: 'Optochin stops it', R: 'Optochin does not stop it', x: [['It breaks blood only near the disk', 'Look at where cells grow. The disk holds a drug.'], ['It needs optochin to grow', 'It grows far from the disk, where there is none.']] },
    bil: { '+': 'It grows with bile and splits esculin', '-': 'It does not split esculin in the presence of bile', x: [['It makes hydrogen sulfide', 'The black here comes from a piece of esculin with iron.'], ['It breaks red blood cells', 'There is no blood in this tube.']] }
  };
  var YES = { ox: 1, lac: 1, ind: 1, mr: 1, vp: 1, cit: 1, ure: 1, h2s: 1, mot: 1, cat: 1, coa: 1, man: 1, bil: 1 };
  function base(type, o){ o.type = type; o.topic = type === 'next' || type === 'trust' ? 'diagnosing-infections' : 'biochemical-tests'; return o; }
  function some(r, a, n){ return M.shuffle(r, a).slice(0, n); }
  function inOrder(set, ids){ return SETS[set].sp.map(function(s){ return s.id; }).filter(function(x){ return ids.indexOf(x) >= 0; }); }
  function poolOf(r, set, a, b){ return inOrder(set, some(r, SETS[set].sp.map(function(s){ return s.id; }), r.int(a, b))); }
  function names(ids){ return ids.length ? cap(list(ids.map(sn))) : 'None of them'; }
  function againstOf(id, res){ return Object.keys(res).filter(function(t){ return !can(id, t, res[t]); }); }
  function inT(t){ return t === 'blo' ? 'on the blood plate' : 'for ' + low(t); }
  function an(s){ return (/^[aeiou]|^H₂S/i.test(s) && !/^ur/.test(s) ? 'an ' : 'a ') + s; }
  function clash(id, t, o){ return sn(id) + ' ' + (BY[id].r[t].length > 1 ? 'can give either result' : 'gives ' + SYM[BY[id].r[t]]) + ' ' + inT(t) + ', and the unknown gave ' + SYM[o]; }
  function low(t){ return TESTS[t].name.replace(/^(?!H₂S|Voges)./, function(c){ return c.toLowerCase(); }); }
  function rest(s){ var k = Object.keys(s.n).map(function(o){ return s.n[o]; }).sort(function(a, b){ return b - a; }); return k; }
  function stays(t, s){ return list(Object.keys(s.n).map(function(o){ return s.n[o] + ' if it is ' + SYM[o]; })); }

  var GEN = {
    read: function(r){
      if(r() < 0.6){ // two tests of one culture
        var S2 = SETS[r.pick(['rods', 'rods', 'cocci'])], id = r.pick(S2.sp).id, all = strain(r, id), T = S2.tests.filter(function(x){ return all[x] && x !== 'blo'; }), tw = some(r, T, 2).sort(function(a, b){ return S2.tests.indexOf(a) - S2.tests.indexOf(b); }), A = outs(tw[0]), B = outs(tw[1]), k2 = all[tw[0]] + all[tw[1]], ops2 = [];
        A.forEach(function(a){ B.forEach(function(b){ var bad = a !== all[tw[0]] ? 0 : 1; ops2.push({ key: a + b, t: READ[tw[0]][a] + ', and ' + low1(READ[tw[1]][b]), why: 'Look at the ' + TESTS[tw[bad]].low + ' again. You see: ' + TESTS[tw[bad]].out[all[tw[bad]]] + '.' }); }); });
        return base('read', { t: tw[0], two: tw, res: pick(all, tw), show: 'two', options: ops2, answer: k2, practice: '1', level: 'apply', diff: 2, text: 'One culture, two tests: ' + an(TESTS[tw[0]].low) + ' and ' + an(TESTS[tw[1]].low) + '. What do they tell you about it?', todo: 'Read one at a time.',
          hints: tw.map(function(x){ return cap(TESTS[x].low) + ': it looks for ' + TESTS[x].find + '.'; }), solution: tw.map(function(x){ return said(x, all[x]) + '. ' + READ[x][all[x]] + '.'; }) });
      }
      var t = r.pick(RODS.concat(COCCI)), o = r.pick(outs(t)), Q = READ[t], ops = outs(t).map(function(k){ return { key: k, t: Q[k] }; }).concat(Q.x.map(function(x, i){ return { key: 'x' + i, t: x[0], why: x[1] }; }));
      return base('read', { t: t, o: o, show: 'one', options: ops, answer: o, practice: '1', level: 'recall', diff: 1, text: 'This is ' + an(TESTS[t].low) + ' after ' + (TESTS[t].time === 'seconds' ? 'a few seconds' : TESTS[t].time) + '. What does it tell you about the cells?', todo: 'Read the ' + (TESTS[t].kind === 'plate' ? 'plate' : TESTS[t].kind === 'strip' ? 'paper' : TESTS[t].kind === 'slide' ? 'slide' : 'tube') + ', then say what the cells did.',
        hints: ['This test looks for ' + TESTS[t].find + '.', 'What you see here: ' + TESTS[t].out[o] + '. The other result' + (t === 'blo' ? 's are ' : ' is ') + list(outs(t).filter(function(k){ return k !== o; }).map(function(k){ return TESTS[t].out[k]; })) + '.'],
        solution: ['The test looks for ' + TESTS[t].find + '.', 'You see: ' + TESTS[t].out[o] + '.' + (/[+-]/.test(o) ? ' That is ' + word(t, o) + '.' : '')] });
    },
    rule: function(r){
      for(;;){
        var set = r.pick(['rods', 'rods', 'cocci']), S = SETS[set], pool = set === 'rods' ? poolOf(r, set, 5, 7) : inOrder(set, some(r, r.pick([['aur', 'epi', 'sap', 'pyo', 'aga', 'pne', 'vir', 'fae'], ['pyo', 'aga', 'pne', 'vir', 'fae']]), r.int(5, 6)));
        var ts = S.tests.filter(function(t){ return usable(pool, t) && split(pool, t).worst < pool.length; }); if(!ts.length) continue;
        var vs = ts.filter(function(t){ return split(pool, t).vary; }), t = r.pick(vs.length && r() < 0.7 ? vs : ts), s = split(pool, t), o = r.pick(Object.keys(s.n)), res = {}; res[t] = o; var key = left(pool, res); if(!key.length || key.length === pool.length) continue;
        var sure = pool.filter(function(id){ return BY[id].r[t] === o; }), not = pool.filter(function(id){ return key.indexOf(id) < 0; }), vary = pool.filter(function(id){ return varies(id, t); }), c = {}, ops = [];
        function add(ids, why){ var k = inOrder(set, ids).join(); if(c[k] || ops.length > 3) return; c[k] = 1; ops.push({ key: k || 'none', t: names(inOrder(set, ids)), why: why }); }
        add(key); if(vary.length) add(sure, cap(list(vary.map(sn))) + ' can give either result, so ' + (vary.length > 1 ? 'they stay' : 'it stays') + ' on the list.');
        add(not, 'Those are the ones that ' + (vary.length ? 'cannot give this result' : 'give the other result') + '. They leave the list.'); if(vary.length) add(not.concat(vary), 'You kept those that give the other result. The unknown gave ' + SYM[o] + '.');
        add(vary, 'Those can give either result. Others give ' + SYM[o] + ' for certain.'); M.shuffle(r, pool).forEach(function(id){ var i = key.indexOf(id); add(i < 0 ? key.concat(id) : key.filter(function(x){ return x !== id; }), i < 0 ? clash(id, t, o) + '.' : cap(sn(id)) + ' fits this result too.'); });
        if(ops.length < 4) continue; ops = ops.slice(0, 4);
        return base('rule', { set: set, pool: pool, t: t, res: res, show: 'table', options: ops, answer: key.join(), practice: '3', level: 'apply', diff: vary.length ? 2 : 1, text: 'The ' + TESTS[t].low + ' of your unknown is done: <b>' + TESTS[t].out[o] + '</b>. Which suspects are still possible?', todo: 'Go down the ' + low(t) + ' column.',
          hints: ['Cross out only those that cannot give ' + SYM[o] + '.', vary.length ? 'A “v” means that strains differ. Can such a species give ' + SYM[o] + '?' : 'Every species in this column gives one clear result.'],
          solution: ['The unknown gave ' + SYM[o] + '. ' + cap(list(not.map(sn))) + ' cannot do that, so ' + (not.length > 1 ? 'they are' : 'it is') + ' ruled out.'].concat(vary.length ? [cap(list(vary.map(sn))) + ' ' + (vary.length > 1 ? 'vary' : 'varies') + ' in this test. A result that varies rules nobody out.'] : [], [key.length + ' of ' + pool.length + ' stay on the list.']) });
      }
    },
    next: function(r){
      for(;;){
        var set = r.pick(['rods', 'rods', 'rods', 'cocci']), S = SETS[set], n = r.pick([2, 2, 3, 4, 5, 6]), pool = poolOf(r, set, n, n), T = S.tests.filter(function(t){ return usable(pool, t); }).map(function(t){ return { t: t, s: split(pool, t) }; });
        if(T.length < 4) continue; var w = Math.min.apply(null, T.map(function(x){ return x.s.worst; })), good = T.filter(function(x){ return x.s.worst === w; }), poor = T.filter(function(x){ return x.s.worst > w; }); if(w >= n || poor.length < 3) continue;
        var g = r.pick(good), near = M.shuffle(r, poor).sort(function(a, b){ return b.s.vary - a.s.vary; }), ds = [near[0]].concat(some(r, near.slice(1), 2)), all = [g].concat(ds);
        return base('next', { set: set, pool: pool, res: {}, show: 'table', two: n === 2, options: all.map(function(x){ return { key: x.t, t: TESTS[x.t].name, why: n === 2 ? (x.s.vary ? TESTS[x.t].name + ' varies in ' + list(pool.filter(function(id){ return varies(id, x.t); }).map(sn)) + '. One of its results fits both.' : 'Both give ' + SYM[Object.keys(x.s.n)[0]] + ' ' + inT(x.t) + ', so it tells you nothing here.') : x.s.worst === n ? (Object.keys(x.s.n).length > 1 ? 'If it comes out ' + SYM[Object.keys(x.s.n).filter(function(o){ return x.s.n[o] === n; })[0]] + ', all ' + n + ' are still possible.' : 'All ' + n + ' give the same result ' + inT(x.t) + ', so nobody can leave.') : 'With ' + low(x.t) + ', ' + stays(x.t, x.s) + ' stay. Another test here leaves fewer in the worse case.' }; }), answer: g.t, practice: '3', level: 'analyze', diff: n === 2 ? 2 : 3,
          text: n === 2 ? 'Two suspects are left: ' + list(pool.map(sn)) + '. Which test tells them apart <b>for certain</b>?' : n + ' suspects are left. Which test leaves the <b>shortest list even if you are unlucky</b>?', todo: n === 2 ? 'Find a column where the two differ and neither says “v”.' : 'For each test, count who stays if it is + and who stays if it is −. The larger number is the unlucky one.',
          hints: [n === 2 ? 'A test that both pass costs a day and tells you nothing.' : 'A “v” stays on the list either way, so count it twice.', n === 2 ? 'Try the ' + list(some(r, all, 2).map(function(x){ return low(x.t); })) + ' columns first.' : 'For ' + low(g.t) + ': ' + stays(g.t, g.s) + '.'],
          solution: n === 2 ? [list(pool.map(function(id){ return cap(sn(id)) + ' gives ' + SYM[BY[id].r[g.t]]; })) + ' ' + inT(g.t) + '. Either result leaves one name.', 'The other three leave both possible with at least one result.'] : all.map(function(x){ return TESTS[x.t].name + ': ' + stays(x.t, x.s) + '. At worst ' + x.s.worst + '.'; }) });
      }
    },
    name: function(r){
      for(;;){
        var set = r.pick(['rods', 'rods', 'cocci']), S = SETS[set], pool = set === 'rods' ? poolOf(r, set, 6, 8) : S.sp.map(function(s){ return s.id; }), u = unknown(r, set, pool); if(!u) continue;
        var ks = some(r, Object.keys(u.res), set === 'rods' ? r.int(4, 6) : 9); if(set === 'cocci' && ks.indexOf('blo') < 0) continue; if(set === 'cocci' && ks.length > 4) ks = ks.filter(function(t){ return t === 'cat' || t === 'blo' || r() < 0.6; });
        ks = S.tests.filter(function(t){ return ks.indexOf(t) >= 0; }); var res = pick(u.res, ks); if(left(pool, res).length !== 1) continue;
        var o = pool.filter(function(id){ return id !== u.id; }).map(function(id){ return { id: id, a: againstOf(id, res) }; }).sort(function(a, b){ return a.a.length - b.a.length; }).slice(0, 3), v = ks.filter(function(t){ return varies(u.id, t); });
        return base('name', { set: set, pool: pool, res: res, show: 'table', options: [{ key: u.id, t: cap(nm(u.id)) }].concat(o.map(function(x){ return { key: x.id, t: cap(nm(x.id)), why: clash(x.id, x.a[0], res[x.a[0]]) + '.' }; })), answer: u.id, practice: '3', level: 'apply', diff: v.length ? 3 : 2, text: 'The tests of a ' + S.what + ' are done. Which one is it?', todo: 'Read each test marked “?” in the picture, then look for the row that agrees with all of them.',
          hints: ['Start with a result that few species give, and cross out rows from there.', cap(sn(o[0].id)) + ' comes close, but it fails at ' + low(o[0].a[0]) + '.'],
          solution: ['The results: ' + ks.map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '.', 'The only row that agrees with all of them: ' + nm(u.id) + '.' + (v.length ? ' This row varies in ' + list(v.map(low)) + ', so the result there does not speak against it.' : '')].concat(o.map(function(x){ return cap(sn(x.id)) + ' fails at ' + list(x.a.map(low)) + '.'; })) });
      }
    },
    code: function(r){
      for(;;){
        var pool = poolOf(r, 'rods', 6, 8), u = unknown(r, 'rods', pool); if(!u) continue; var res = u.res, c = code(res), way = r.pick(['make', 'read', 'who']), d = c.split('').map(Number), W = [1, 2, 4];
        var gr = function(i){ return RODS.slice(i * 3, i * 3 + 3); }, sum = function(i){ return gr(i).map(function(t, j){ return res[t] === '+' ? W[j] : 0; }).join(' + ') + ' = ' + d[i]; }, seen = {}, ops = [], add = function(k, t, why){ if(seen[k] || ops.length > 3) return; seen[k] = 1; ops.push({ key: k, t: t, why: why }); };
        var o = { set: 'rods', pool: pool, res: res, weights: true, code: c, practice: '5', level: 'apply', diff: 2 };
        if(way === 'make'){
          var flip = d.map(function(x){ return ((x & 1) << 2) | (x & 2) | ((x & 4) >> 2); }).join(''), cnt = d.map(function(x){ return (x & 1) + (x >> 1 & 1) + (x >> 2); }).join(''), neg = d.map(function(x){ return 7 - x; }).join('');
          add(c, c); add(cnt, cnt, 'You counted the positive tests. Add their scores: 1, 2 or 4.'); add(neg, neg, 'You scored the negative tests. Only positives score.'); add(flip, flip, 'The scores are the other way round: the left tube of each group is worth 1.');
          for(var i = 0; i < 3 && ops.length < 4; i++) [1, 2, 4].forEach(function(b){ var e = d.slice(); e[i] ^= b; add(e.join(''), e.join(''), 'One digit is off. Check group ' + (i + 1) + ' again.'); }); if(ops.length < 4) continue; ops = ops.slice(0, 4);
          return base('code', Object.assign(o, { way: way, show: 'rack', options: ops, answer: c, text: 'In each group of three, a positive test scores <b>1</b>, <b>2</b> or <b>4</b>. Add up each group. What is the code of this culture?', todo: 'Read each tube as + or −, then add the scores of the positives.', hints: ['A negative test scores 0.', 'Group 1: ' + gr(0).map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '. That gives ' + sum(0) + '.'], solution: [0, 1, 2].map(function(i){ return 'Group ' + (i + 1) + ': ' + sum(i) + '.'; }).concat('The code is ' + c + '.') }));
        }
        if(way === 'read'){
          var gi = r.int(0, 2), T = gr(gi), sets = [0, 1, 2, 3, 4, 5, 6, 7], say = function(x){ var p = T.filter(function(t, j){ return x & W[j]; }); return p.length ? cap(list(p.map(low))) + (p.length === 1 ? ' only' : '') : 'None of the three'; };
          add('k' + d[gi], say(d[gi])); M.shuffle(r, sets).forEach(function(x){ if(x !== d[gi]) add('k' + x, say(x), x ? 'That would be ' + T.map(function(t, j){ return x & W[j] ? W[j] : 0; }).filter(Boolean).join(' + ') + ([1, 2, 4].indexOf(x) < 0 ? ' = ' + x : '') + ', not ' + d[gi] + '.' : 'With no positive test the digit would be 0.'); });
          return base('code', Object.assign(o, { way: way, group: gi, hide: true, show: 'rack', options: ops, answer: 'k' + d[gi], text: 'A culture has the code <b>' + c + '</b>. In each group, the tests score 1, 2 and 4. Which tests of group ' + (gi + 1) + ' are positive?', todo: 'The digit for group ' + (gi + 1) + ' is ' + d[gi] + '. Which scores add up to it?', hints: ['Take the largest score that fits into the digit first.', 'The scores of group ' + (gi + 1) + ' are ' + list(T.map(function(t, j){ return low(t) + ' ' + W[j]; })) + '.'], solution: ['The digit is ' + d[gi] + '. ' + (d[gi] ? 'It can be made in one way only: ' + T.map(function(t, j){ return d[gi] & W[j] ? W[j] : 0; }).filter(Boolean).join(' + ') + '.' : 'No test scored.'), 'Positive: ' + say(d[gi]).replace(/^./, function(q){ return q === 'V' || q === 'H' ? q : q.toLowerCase(); }) + '.'] }));
        }
        var os = pool.filter(function(id){ return id !== u.id; }).map(function(id){ return { id: id, a: againstOf(id, res) }; }).sort(function(a, b){ return a.a.length - b.a.length; }).slice(0, 3);
        return base('code', Object.assign(o, { way: way, hide: true, show: 'table', diff: 3, options: [{ key: u.id, t: cap(nm(u.id)) }].concat(os.map(function(x){ return { key: x.id, t: cap(nm(x.id)), why: 'The code says ' + low(x.a[0]) + ' ' + SYM[res[x.a[0]]] + '. For ' + sn(x.id) + ' that does not fit.' }; })), answer: u.id, text: 'A culture has the code <b>' + c + '</b>. In each group, the tests score 1, 2 and 4. Which species is it?', todo: 'Turn each digit back into + and −, then find the row.', hints: ['Digit 1 is ' + d[0] + ', so in group 1: ' + gr(0).map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '.', 'Group 2: ' + gr(1).map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '. Group 3: ' + gr(2).map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '.'], solution: [0, 1, 2].map(function(i){ return 'Group ' + (i + 1) + ', digit ' + d[i] + ': ' + gr(i).map(function(t){ return low(t) + ' ' + SYM[res[t]]; }).join(', ') + '.'; }).concat('The only row that fits: ' + nm(u.id) + '.') }));
      }
    },
    trust: function(r){
      if(r() < 0.5) for(;;){ // a known positive and a known negative beside the unknown
        var set = r.pick(['rods', 'rods', 'cocci']), S = SETS[set], t = r.pick(S.tests.filter(function(x){ return x !== 'blo'; })), O = outs(t), ids = S.sp.map(function(s){ return s.id; }), p = ids.filter(function(id){ return BY[id].r[t] === O[0]; }), n = ids.filter(function(id){ return BY[id].r[t] === O[1]; }); if(!p.length || !n.length) continue;
        var k = r.pick(['pos', 'neg', 'dead', 'dirty']), tr = [k === 'dead' ? O[1] : O[0], k === 'dirty' ? O[0] : O[1], k === 'pos' || k === 'dirty' ? O[0] : O[1]], a = r.pick(p), b = r.pick(n), disk = !YES[t], w0 = disk ? 'stopped' : 'positive', w1 = disk ? 'not stopped' : 'negative';
        return base('trust', { way: 'control', set: set, t: t, three: tr, known: [a, b], show: 'three', answer: k, practice: '4', level: 'analyze', diff: 2, options: [{ key: 'pos', t: 'The unknown is ' + w0 }, { key: 'neg', t: 'The unknown is ' + w1 }, { key: 'dead', t: 'No answer: every culture looks ' + w1 }, { key: 'dirty', t: 'No answer: every culture looks ' + w0 }],
          text: cap(an(TESTS[t].low)) + ' was run on three cultures: ' + sn(a) + ', which should ' + (disk ? 'be stopped' : 'be positive') + ', ' + sn(b) + ', which should ' + (disk ? 'grow up to the disk' : 'be negative') + ', and your unknown. What can you report?', todo: 'Check the two known cultures first.',
          hints: ['The known cultures show if the test worked. ' + (disk ? 'One should have a zone and one should not.' : 'One should be positive and one negative.'), 'Here they read: ' + TESTS[t].out[tr[0]] + ', and ' + TESTS[t].out[tr[1]] + '.'],
          solution: k === 'pos' || k === 'neg' ? ['Both known cultures came out as they should, so the test works.', 'The unknown: ' + TESTS[t].out[tr[2]] + '. Report ' + (k === 'pos' ? w0 : w1) + '.'] : [cap(sn(k === 'dead' ? a : b)) + ' should be ' + (k === 'dead' ? w0 : w1) + ', and it is not.', k === 'dead' ? (disk ? 'The disks may have lost their drug.' : 'The medium or the reagent may be too old.') : (disk ? 'The disks may hold too much drug, or the plate too few cells.' : 'The medium may be spoiled, or other microbes may have got in.'), 'The unknown looks the same, but on this day everything does. Repeat the test with fresh material.'] });
      }
      for(;;){ // two species in one culture: each test shows the positives of both
        var P = poolOf(r, 'rods', 5, 6), two = some(r, P, 2), mix = union(two); if(Object.keys(mix).length < 7 || left(P, mix).length) continue;
        var pairs = []; P.forEach(function(x, i){ P.slice(i + 1).forEach(function(y){ pairs.push(inOrder('rods', [x, y])); }); }); var key = inOrder('rods', two), miss = function(q){ return Object.keys(mix).filter(function(t){ return mix[t] === '+' ? !can(q[0], t, '+') && !can(q[1], t, '+') : !can(q[0], t, '-') || !can(q[1], t, '-'); }); };
        var bad = pairs.map(function(q){ return { q: q, m: miss(q) }; }), fit = bad.filter(function(x){ return !x.m.length; }); if(fit.length !== 1) continue; bad = bad.filter(function(x){ return x.m.length; }).sort(function(x, y){ return x.m.length - y.m.length; }).slice(0, 3); if(bad.length < 3) continue;
        return base('trust', { way: 'mix', set: 'rods', pool: P, res: mix, two: key, show: 'table', answer: key.join(), practice: '3', level: 'analyze', diff: 3, options: [{ key: key.join(), t: cap(list(key.map(sn))) }].concat(bad.map(function(x){ var t = x.m[0]; return { key: x.q.join(), t: cap(list(x.q.map(sn))), why: mix[t] === '+' ? cap(low(t)) + ' is positive here, and neither of these two can do that.' : cap(low(t)) + ' is negative here, but ' + list(x.q.filter(function(id){ return !can(id, t, '-'); }).map(sn)) + ' would have made it positive.' }; })),
          text: 'No row fits all these results, because the culture was not pure. It held <b>two</b> species, and each test shows the positives of both. Which two?', todo: 'Every + needs one of the two that gives it. Every − needs two that can be negative.',
          hints: ['Start with a negative result. It rules out every species that is always positive there.', 'Negative here: ' + (list(Object.keys(mix).filter(function(t){ return mix[t] === '-'; }).map(low)) || 'nothing') + '.'], solution: ['Negative results rule species out: neither of the two may be positive there.', cap(list(key.map(sn))) + ' together give every positive here: ' + list(Object.keys(mix).filter(function(t){ return mix[t] === '+'; }).map(low)) + '.', 'The lesson: pick one colony, streak it again and test a pure culture.'] });
      }
    },
    find: function(r){
      for(;;){
        var set = r.pick(['rods', 'rods', 'cocci']), S = SETS[set], pool = poolOf(r, set, 4, 6), d = depth(pool, S.tests); if(!(d >= 2 && d <= 4)) continue; var u = unknown(r, set, pool); if(!u) continue;
        var best = S.tests.filter(function(t){ return usable(pool, t) && split(pool, t).worst < pool.length && 1 + Math.max.apply(null, Object.keys(split(pool, t).n).map(function(o){ var q = {}; q[t] = o; return depth(left(pool, q), S.tests); })) === d; }), way = [], P = pool, x; while(P.length > 1){ x = next(P, S.tests); way.push(x); P = left(P, pick(u.res, [x])); }
        return base('find', { set: set, pool: pool, u: u, res: {}, budget: d, show: 'table', live: true, way: way, options: pool.map(function(id){ return { key: id, t: cap(nm(id)) }; }), answer: u.id, practice: '3', level: 'analyze', diff: 3, text: 'Name this ' + S.what + ' with <b>at most ' + d + ' tests</b>.', todo: 'Tap a test in the picture to run it. When one name is left, choose it and press Check.',
          hints: ['Before each test, look down its column. The best one splits the list most evenly, with few “v”.', 'A good first test is ' + list(best.slice(0, 2).map(low)).replace(' and ', ' or ') + '.'], solution: ['One good way: ' + way.map(function(t, i){ return low(t) + ' (' + SYM[u.res[t]] + ')'; }).join(', then ') + '.', 'The only name that fits these results: ' + nm(u.id) + '.'] });
      }
    }
  };
  /* the best next test for a list: the one that needs the fewest tests after it, or where no order is sure to end, the best split */
  function next(P, tests){ var b = null, bd = Infinity; tests.forEach(function(t){ if(!usable(P, t)) return; var s = split(P, t); if(s.worst >= P.length) return; var w = 0; Object.keys(s.n).forEach(function(o){ var q = {}; q[t] = o; w = Math.max(w, depth(left(P, q), tests)); }); if(!b || w < bd || w === bd && s.worst < split(P, b).worst){ bd = w; b = t; } }); return b; }
  /* two species in one culture: + if one of them is always +, - if both are always -; the rest is left out as unclear */
  function union(two){ var o = {}; RODS.forEach(function(t){ var a = BY[two[0]].r[t], b = BY[two[1]].r[t]; if(a === '+' || b === '+') o[t] = '+'; else if(a === '-' && b === '-') o[t] = '-'; }); return o; }

  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.type !== 'find' && p.way !== 'control') p.options = M.shuffle(r, p.options); return p; }
  /* a: the key of the choice; done: for "Find it yourself", the results so far, in order */
  function check(p, a, done){
    if(p.type === 'find'){
      var n = Object.keys(done || {}).length, L = left(p.pool, done || {}); if(!n) return { blank: true, why: ['Run a test first. Tap one in the picture.'] }; if(!a) return { blank: true, why: [L.length > 1 ? L.length + ' suspects are still possible. Run another test.' : 'Now choose the name.'] };
      if(!fits(a, done)){ var t = againstOf(a, done)[0]; return { ok: false, why: [clash(a, t, done[t]) + '.'] }; }
      if(L.length > 1) return { ok: false, soft: true, why: [cap(list(L.filter(function(id){ return id !== a; }).map(sn))) + (L.length > 2 ? ' fit' : ' fits') + ' these results too. Run another test before you name it.'] };
      if(n > p.budget) return { ok: false, over: true, why: ['The name is right, but you used ' + n + ' tests. It can always be done with ' + p.budget + '. Start over and look for a better first split.'] };
      return { ok: true, why: [] };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    var o = p.options.filter(function(x){ return x.key === a; })[0];
    if(p.type === 'read' && p.show === 'one') return { ok: false, why: [o.why || 'That would look different: ' + TESTS[p.t].out[a] + '.'] };
    if(p.type === 'trust' && p.way === 'control') return { ok: false, why: [p.answer === 'pos' || p.answer === 'neg' ? (a === 'dead' || a === 'dirty' ? 'The two known cultures differ, as they should. So the test works.' : 'The test works, so read the unknown again. Which known culture does it look like?') : a === 'pos' || a === 'neg' ? 'Look at the two known cultures. They should differ, and they look the same.' : 'The test did fail, but the other way. Which known culture looks wrong?'] };
    return { ok: false, why: [cap(o.why || 'Compare again.')] };
  }
  M.register('unknownLab', { TESTS: TESTS, SETS: SETS, SYM: SYM, PCT: PCT, SRC: SRC, READ: READ, TYPES: TYPES, RODS: RODS, COCCI: COCCI, sign: sign, sp: sp, can: can, fits: fits, left: left, varies: varies, usable: usable, outs: outs, split: split, depth: depth, next: next, wait: wait, unknown: unknown, union: union, code: code, chain: chain, word: word, said: said, nm: nm, sn: sn, low: low, list: list, cap: cap, strip: strip, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
