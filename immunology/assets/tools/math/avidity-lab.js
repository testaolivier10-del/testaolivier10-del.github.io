/* Avidity Lab model: ImmMath.avidityLab (docs/tools-v2-avidity-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure
   functions, no DOM: the page, the validator (scripts/lib/immunology-tool-checks/avidity-lab.mjs) and the test all
   run this code.

   One idea: affinity is one site; avidity needs two sites to reach two epitopes at once, so the spacing decides it.

     affinity      one site on one epitope: share filled = L / (L + Kd), the course notes' equation. Kd is the free
                   concentration that fills half the sites, and a typical antibody lies between 1e-7 and 1e-10 M.
     avidity       the whole molecule on a surface. A second arm that reaches home holds the molecule on much longer,
                   so the off rate falls by a factor beta and the apparent Kd falls with it: Kd(apparent) = Kd / beta.
     spacing       beta depends on how far apart the epitopes are, because the two arms have a fixed reach.

   Where the numbers come from (each one is on the tool's "?" sheet with its source):
     - the occupancy equation, the typical Kd range, the marks at a tenth, one and nine times Kd, the worked IgG and
       Fab case (30 nM free against 0.3 nM on a virus, a hundredfold) and the cross-reaction rule of thumb: the
       course notes, Affinity, avidity and cross-reactivity.
     - beta measured on rods with a set epitope spacing: 16.8 at 6 nm, a maximum of 30 at 13 nm and 12.8 at 20 nm,
       with a monovalent Kd of 340 nM at pH 5.8 (PMC8209022).
     - the window in which two arms can reach at all, measured on DNA origami: bivalent binding from about 3 to
       17 nm, best near 16 nm, a tenfold worse Kd one nanometer further out, and monovalent behaviour again by
       29 nm; monomeric IgM still bivalent out to 29 nm (PMC6420075).
     - the two viruses: influenza about 450 spikes a particle, 10 nm apart or less; HIV about 14 (4 to 35), usually
       more than 20 nm apart; both particles about 120 nm across; the two binding sites of an IgG about 10 to 15 nm
       apart (PMC2877745, PMC6892280).
   Chosen for this tool, not measured: the shape of beta between the measured points, IgM treated as five pairs of
   arms with a longer reach, and every patient or antibody named here. All of that is said on "?".

     SURFACES, ABS, beta(nm, ab), kdApp(o), share(L, kd), need(share, kd), marks(kd)
     TYPES, generate(rng, type), grade(p, answer)                                                                 */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    KD: 30e-9,                 // the monovalent Kd of the antibody drawn here, in M (the notes' worked case)
    BETA: [[6, 16.8], [13, 30], [20, 12.8]],   // measured avidity factors, by spacing in nm
    WIN: { igg: [3, 17, 29], igm: [3, 29, 40] },  // from, best reach, where a molecule behaves as one site again
    BEST: 13,                  // the peak of the measured factors on rods (the origami found the best reach near 16)
    PAIRS: 3,                  // how much more ten arms hold than two: a chosen factor
    FLU: { spikes: 450, nm: 10 }, HIV: { spikes: 14, nm: 22 }, VIRUS: 120
  };
  var ABS = {
    fab: { id: 'fab', name: 'Fab', arms: 1, t: 'One arm, cut from an IgG' },
    igg: { id: 'igg', name: 'IgG', arms: 2, t: 'Two arms' },
    igm: { id: 'igm', name: 'IgM', arms: 10, t: 'Ten arms, five pairs' }
  };
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  /* how much longer the molecule stays, as a factor on the off rate, at this epitope spacing */
  function beta(nm, abId){
    var ab = ABS[abId] || ABS.igg, B = P.BETA, W = abId === 'igm' ? P.WIN.igm : P.WIN.igg, b;
    if(ab.arms < 2 || nm <= 0) return 1;
    if(nm < W[0] || nm > W[2]) return 1;
    if(nm <= B[0][0]) b = 1 + (B[0][1] - 1) * (nm - W[0]) / (B[0][0] - W[0]);          // up from the near edge to the first measured point
    else if(nm <= B[1][0]) b = B[0][1] + (B[1][1] - B[0][1]) * (nm - B[0][0]) / (B[1][0] - B[0][0]);
    else if(nm <= B[2][0]) b = B[1][1] + (B[2][1] - B[1][1]) * (nm - B[1][0]) / (B[2][0] - B[1][0]);
    else b = Math.max(1, B[2][1] * Math.pow(1 / B[2][1], (nm - B[2][0]) / (W[2] - B[2][0])));   // fades to a single site at the far edge
    // ten arms are five pairs, and more than one pair can hold at once: a chosen factor, said on "?"
    return Math.max(1, abId === 'igm' ? b * P.PAIRS : b);
  }
  /* o: { kd, nm, ab, free } -> the Kd the whole molecule shows on this surface */
  function kdApp(o){
    var kd = o.kd == null ? P.KD : o.kd;
    if(o.free) return { kd: kd, beta: 1, free: true };
    var b = beta(o.nm, o.ab || 'igg');
    return { kd: kd / b, beta: b, free: false };
  }
  function share(L, kd){ return L / (L + kd); }
  function need(sh, kd){ return kd * sh / (1 - sh); }                      // the free antigen that fills this share
  function marks(kd){ return [[kd / 10, 1 / 11], [kd, 0.5], [9 * kd, 0.9]]; }
  /* how many epitopes a square of surface carries at this spacing, and how many a particle holds */
  function density(nm){ return 1e6 / (nm * nm); }                          // per square micrometer
  function onVirus(nm){ return Math.max(1, Math.round(Math.PI * P.VIRUS * P.VIRUS / (nm * nm))); }

  var SURFACES = [
    { id: 'free', t: 'Single antigens, floating free', short: 'Free', free: true, nm: 0, note: 'nothing to reach: each arm holds its own molecule' },
    { id: 'flu', t: 'A densely covered virus', short: 'Dense', nm: P.FLU.nm, note: 'spikes about ' + P.FLU.nm + ' nm apart, as on an influenza particle' },
    { id: 'best', t: 'The spacing that fits best', short: 'Best fit', nm: P.BEST, note: 'about ' + P.BEST + ' nm: both arms reach, and the measured gain is largest' },
    { id: 'far', t: 'The same virus, spikes far apart', short: 'Far apart', nm: P.HIV.nm, note: 'about ' + P.HIV.nm + ' nm apart, as on an HIV particle' },
    { id: 'igm', t: 'IgM on a weak fit', short: 'IgM', nm: 12, ab: 'igm', kd: 3e-7, note: 'ten arms, five pairs, each site weak' },
    { id: 'cross', t: 'A cross-reactive relative', short: 'Cross-reactive', nm: P.FLU.nm, kd: 30e-9 * 4, note: 'the same antibody on a related epitope, with a Kd four times higher' }
  ];
  function surface(id){ return SURFACES.filter(function(s){ return s.id === id; })[0] || SURFACES[0]; }

  /* ---------------------------------------------------------------- problems */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* a concentration in the unit that reads best */
  function conc(M2){
    if(M2 >= 1e-7) return num(M2 * 1e9, M2 * 1e9 >= 100 ? 0 : 1) + ' nM';
    if(M2 >= 1e-10) return num(M2 * 1e9, M2 * 1e9 >= 10 ? 1 : 2) + ' nM';
    return num(M2 * 1e12, 1) + ' pM';
  }
  var TYPES = [
    { value: 'share', label: 'What share is filled' },
    { value: 'which', label: 'Affinity or avidity' },
    { value: 'tight', label: 'Which grip is tighter' },
    { value: 'spacing', label: 'What the spacing does' },
    { value: 'gain', label: 'How much avidity gains' },
    { value: 'cross', label: 'A related epitope' },
    { value: 'marks', label: 'Find the concentration' },
    { value: 'arms', label: 'Arms, affinity and avidity' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function opts(r, list){ return M.shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.why, ok: !!o.ok }; }); }
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  /* 1. the notes' own equation */
  function genShare(r){
    var q = base('share', 'affinity-avidity', '4', 'apply');
    var kd, L; do { kd = r.between(0.2, 200, 2) * 1e-9; L = r.between(0.1, 300, 2) * 1e-9; } while(share(L, kd) < 0.02 || share(L, kd) > 0.98);
    q.kd = kd; q.L = L; q.ask = r.pick(['share', 'share', 'free']);
    if(q.ask === 'free'){
      q.key = 100 * (1 - share(L, kd)); q.unit = '%'; q.tol = 0.02;
      q.text = 'An antibody site has a Kd of ' + conc(kd) + '. The free antigen is at ' + conc(L) + '. What share of the sites is <b>empty</b>?';
      q.todo = 'Type a percentage.';
    } else {
      q.key = 100 * share(L, kd); q.unit = '%'; q.tol = 0.02;
      q.text = 'An antibody site has a Kd of ' + conc(kd) + '. The free antigen is at ' + conc(L) + '. What share of the sites is filled?';
      q.todo = 'Type a percentage.';
    }
    q.hints = ['The share filled is L / (L + Kd), with both in the same unit.', 'Here that is ' + num(L * 1e9, 2) + ' / (' + num(L * 1e9, 2) + ' + ' + num(kd * 1e9, 2) + ') in nM.' + (q.ask === 'free' ? ' Then take it from 1.' : '')];
    q.solution = ['<b>The equation:</b> share filled = L / (L + Kd).', '<b>Here:</b> ' + num(L * 1e9, 2) + ' / (' + num(L * 1e9, 2) + ' + ' + num(kd * 1e9, 2) + ') = ' + num(share(L, kd), 3) + ', so ' + num(100 * share(L, kd), 1) + '% filled' + (q.ask === 'free' ? ', and ' + num(q.key, 1) + '% empty.' : '.'),
      '<b>Check it against the marks:</b> at a tenth of the Kd about 9% is filled, at the Kd 50%, and at nine times the Kd 90%. Here L is ' + num(L / kd, 2) + ' times the Kd.'];
    return q;
  }

  /* 2. affinity or avidity, from an experiment */
  function genWhich(r){
    var q = base('which', 'affinity-avidity', '5', 'analyze');
    var kind = r.pick(['virus', 'free', 'igm', 'spread', 'fab']);
    var kd = r.pick([10, 20, 30, 50]) * 1e-9, g = r.pick([30, 60, 100, 200]);
    q.kd = kd; q.g = g; q.kind = kind;
    var S = {
      virus: { x: 'An IgG and its Fab bind a free protein equally well, at a Kd of ' + conc(kd) + '. On a virus covered with that protein the IgG needs ' + conc(kd / g) + ' for half of the maximum, and the Fab still needs ' + conc(kd) + '. What does this ' + g + ' times lower value show?',
        ok: 'Avidity: the IgG holds with both arms at once, and the Fab has only one', L: [
        ['Affinity: the variable regions of the IgG bind better than those of the Fab', 'They are the same variable regions, and on free protein the two values are equal.'],
        ['Affinity: the virus changes the shape of the epitope', 'Then the Fab would change with it, and it does not.'],
        ['Nothing: the experiment compares two different antigens', 'It is the same protein, free in one tube and on the virus in the other. That is the whole design.']] },
      free: { x: 'An IgG and its Fab are tested on single antigen molecules floating free. Both give a Kd of ' + conc(kd) + '. What does that show?',
        ok: 'Affinity: with nothing to reach, a second arm gains nothing', L: [
        ['Avidity: two arms always hold better than one', 'Not with free molecules. Each arm holds its own, and neither is held in place by the other.'],
        ['That the IgG is broken', 'It behaves exactly as expected on free antigen.'],
        ['That the epitopes are too close together', 'There is no surface here, so there is no spacing at all.']] },
      igm: { x: 'An IgM with ten arms binds a coated surface at ' + conc(kd / g) + ', while one of its Fab pieces needs ' + conc(kd) + '. A student says the IgM has the higher affinity. What is wrong?',
        ok: 'Its avidity is higher; each site is what it always was', L: [
        ['Nothing is wrong: more arms means more affinity', 'Affinity is one site on one epitope. Counting arms is avidity.'],
        ['The Fab must have been cut badly', 'Nothing in the result needs that. The arms are the same; the hold of the whole molecule is not.'],
        ['The IgM binds a different epitope', 'It carries the same variable regions.']] },
      spread: { x: 'The same IgG gains ' + g + ' times on a densely coated surface and almost nothing on a surface with the same epitope spread far apart. Which is it?',
        ok: 'Avidity, which needs two epitopes within reach of the two arms', L: [
        ['Affinity, which falls when the epitopes are spread out', 'A single site does not know what its neighbors do. Its Kd is unchanged.'],
        ['Avidity, which does not depend on spacing', 'This experiment is exactly a change of spacing, and the gain went with it.'],
        ['Neither: the surface blocks the antibody', 'Then the dense surface would be worse, not better.']] },
      fab: { x: 'To measure the affinity of an antibody that will be used on a coated surface, what do you put in the tube?',
        ok: 'Its Fab, or the whole antibody with single free antigen molecules', L: [
        ['The whole antibody on the coated surface', 'That measures the whole molecule on its target, which is avidity.'],
        ['The whole antibody with the surface cut into pieces that still carry several epitopes each', 'Several epitopes on one piece still let two arms reach.'],
        ['An IgM made from the same variable regions', 'Ten arms make it worse, not better, for measuring one site.']] }
    };
    var s = S[kind];
    q.text = s.x; q.todo = 'Choose the best reading.';
    q.options = opts(r, [{ t: s.ok, ok: true }].concat(s.L.map(function(z){ return { t: z[0], ok: false, why: z[1] }; })));
    q.hints = ['Affinity is one site on one epitope. Avidity is the whole molecule on its target.', 'Ask what would change if the molecule had only one arm.'];
    q.solution = ['<b>Affinity:</b> measured with a Fab, or with single free antigens, where a second arm has nothing to reach.',
      '<b>Avidity:</b> measured with the whole antibody on a surface that carries the epitope many times.',
      '<b>Here:</b> ' + { virus: 'the same sites, the same antigen, and only the surface changed, so the factor of ' + g + ' is avidity.',
        free: 'nothing is linked, so the two arms cannot help each other and only affinity shows.',
        igm: 'ten arms raise the hold of the molecule, not the quality of any one site.',
        spread: 'the spacing was changed and the gain followed it, which is what avidity depends on.',
        fab: 'one site at a time is the only way to measure affinity.' }[kind]];
    return pickOk(q);
  }

  /* 3. the standing trap: a high Kd is weak */
  function genTight(r){
    var q = base('tight', 'affinity-avidity', '1', 'recall');
    var a = r.between(0.05, 150, 2) * 1e-9, b2 = a * r.pick([3, 4, 6, 10, 25, 40, 90, 150, 400]);
    var form = r.pick(['kd', 'kd', 'ka', 'mix']);
    q.a = a; q.b = b2; q.form = form;
    function ka(x){ var e = Math.floor(Math.log(1 / x) / Math.LN10), m = 1 / x / Math.pow(10, e); return 'a Ka of ' + num(m, 1) + ' x 10^' + e + ' per M'; }
    var ta = form === 'ka' ? ka(a) : 'a Kd of ' + conc(a), tb = form === 'ka' ? ka(b2) : 'a Kd of ' + conc(b2);
    if(form === 'mix'){ ta = 'a Kd of ' + conc(a); tb = ka(b2); }
    var one = r() < 0.5 ? 1 : 2, two = 3 - one; q.one = one; // the tighter one is not always antibody 1
    q.text = 'Antibody 1 has ' + (one === 1 ? ta : tb) + '. Antibody 2 has ' + (one === 1 ? tb : ta) + '. Which holds its antigen more tightly?';
    q.todo = 'Choose one.';
    q.options = opts(r, [
      { t: 'Antibody ' + one, ok: true },
      { t: 'Antibody ' + two, ok: false, why: form === 'kd' ? 'Its Kd is higher, and a higher Kd means it takes more antigen to fill half the sites: a weaker grip.' : 'Check which constant you were given. A higher Ka is a tighter grip, a higher Kd a weaker one.' },
      { t: 'They are the same', ok: false, why: 'The two numbers differ by a factor of ' + num(b2 / a, 0) + '.' },
      { t: 'It cannot be said without the antigen concentration', ok: false, why: 'The concentration decides how much is bound, not which antibody binds better. Kd is a property of the pair.' }]);
    q.hints = ['Kd is the free concentration that fills half the sites.', 'A tight antibody needs less antigen, so its Kd is lower. Ka is 1/Kd, so a higher Ka means tighter.'];
    q.solution = ['<b>Read the constant:</b> ' + (form === 'kd' ? 'both are Kd values, so lower is tighter.' : form === 'ka' ? 'both are Ka values, so higher is tighter. Ka = 1/Kd.' : 'one Kd and one Ka. Turn one into the other before comparing: ' + ka(b2) + ' is a Kd of ' + conc(b2) + '.'),
      '<b>Compare:</b> ' + conc(a) + ' against ' + conc(b2) + ', a factor of ' + num(b2 / a, 0) + '.',
      '<b>So:</b> antibody ' + one + ' holds more tightly. The usual slip is to read a high Kd as strong binding.'];
    return pickOk(q);
  }

  /* 4. what moving the epitopes does */
  function genSpacing(r){
    var q = base('spacing', 'affinity-avidity', '6', 'analyze');
    var from = r.pick([6, 8, 10, 12, 13, 16]), to = r.pick([29, 31, 33, 36]); /* wide enough that the gain is gone, as the answer says */
    if(r() < 0.4){ var t = from; from = to; to = t; }
    var b1 = beta(from, 'igg'), b2 = beta(to, 'igg'), up = b2 > b1;
    q.from = from; q.to = to;
    q.text = 'A surface carries one epitope every ' + from + ' nm. It is rebuilt with the same epitope every ' + to + ' nm, and nothing else changes. What happens to how tightly an IgG is held?';
    q.todo = 'Choose what happens, and why.';
    q.options = opts(r, [
      { t: up ? 'It is held more tightly, because both arms can now reach two epitopes at once' : 'It is held less tightly, because the two arms can no longer reach two epitopes at once', ok: true },
      { t: up ? 'It is held less tightly, because the epitopes are further apart' : 'It is held more tightly, because the epitopes are further apart', ok: false, why: 'The two arms of an IgG sit about 10 to 15 nm apart, and bivalent binding is measured from about 3 to 17 nm. ' + (up ? 'Going from ' + from + ' to ' + to + ' nm moves toward that window, not away from it.' : 'Going from ' + from + ' to ' + to + ' nm moves out of that window.') },
      { t: 'Nothing changes, because the Kd of each site is the same', ok: false, why: 'Each site is indeed unchanged. The hold of the whole molecule is not, and that is avidity.' },
      { t: 'Nothing changes, because the antibody binds one epitope at a time anyway', ok: false, why: 'An IgG has two sites and can hold two epitopes at once, if they are within reach.' }]);
    q.hints = ['The two binding sites of an IgG sit about 10 to 15 nm apart.', 'Two arms were measured to hold from about 3 to 17 nm apart, best at about 13 to 16, and the gain is gone by about 29 nm.'];
    q.solution = ['<b>At ' + from + ' nm:</b> the avidity factor is ' + (b1 < 1.05 ? '' : 'about ') + (b1 < 1.05 ? 'one, so there is no gain.' : num(b1, 0) + ' times.'), '<b>At ' + to + ' nm:</b> ' + (b2 < 1.05 ? 'one, so there is no gain left.' : 'about ' + num(b2, 0) + ' times.'),
      '<b>So:</b> ' + (up ? 'the hold grows, because the spacing moves into the reach of both arms.' : 'the hold falls back toward one site, because the second arm can no longer reach.') + ' Each site keeps its own Kd throughout.'];
    return pickOk(q);
  }

  /* 5. the apparent Kd of a molecule that holds with two arms */
  function genGain(r){
    var q = base('gain', 'affinity-avidity', '4', 'apply');
    var kd = r.between(1, 400, 2) * 1e-9, b2 = r.pick([10, 12.8, 16.8, 20, 25, 30, 50, 100]);
    q.kd = kd; q.b = b2; q.ask = r.pick(['kd', 'kd', 'factor']);
    if(q.ask === 'factor'){
      var app = kd / b2; q.app = app; q.key = b2; q.unit = ''; q.tol = 0.02;
      q.text = 'One site of this antibody has a Kd of ' + conc(kd) + '. The whole antibody on a coated surface behaves as if its Kd were ' + conc(app) + '. By what factor does the second arm improve the apparent Kd?';
      q.todo = 'Type the factor.';
      q.hints = ['The factor is the monovalent Kd divided by the apparent one.', conc(kd) + ' divided by ' + conc(app) + '.'];
      q.solution = ['<b>Monovalent:</b> ' + conc(kd) + '.', '<b>The whole molecule:</b> ' + conc(app) + '.', '<b>Factor:</b> ' + num(b2, 1) + ' times. It comes from staying bound longer, not from a better fit: on rods with a set spacing factors of about 13 to 30 were measured, and on a virus a hundred is possible.'];
    } else {
      q.key = kd / b2 * 1e9; q.unit = 'nM'; q.tol = 0.02;
      q.text = 'One site of this antibody has a Kd of ' + conc(kd) + '. On a surface where both arms reach, the molecule stays bound about ' + num(b2, 1) + ' times longer. What apparent Kd does the whole molecule show?';
      q.todo = 'Type the Kd in nM.';
      q.hints = ['The on rate hardly changes; the off rate falls by that factor.', 'Kd = off rate over on rate, so divide the Kd by ' + num(b2, 1) + '.'];
      q.solution = ['<b>Kd = k(off) / k(on):</b> only the off rate changed.', '<b>So:</b> ' + conc(kd) + ' / ' + num(b2, 1) + ' = ' + conc(kd / b2) + '.',
        '<b>Careful:</b> each site still has a Kd of ' + conc(kd) + '. The apparent value belongs to the whole molecule on that surface.'];
    }
    return q;
  }

  /* 6. a related epitope */
  function genCross(r){
    var q = base('cross', 'affinity-avidity', '5', 'analyze');
    var kd = r.between(0.3, 80, 2) * 1e-9, f = r.pick([3, 4, 5, 8, 10, 200, 300, 500, 800, 1000]), L = r.between(0.5, 200, 2) * 1e-9;
    q.kd = kd; q.f = f; q.L = L; q.ask = r.pick(['held', 'held', 'share']);
    var s1 = share(L, kd), s2 = share(L, kd * f);
    if(q.ask === 'share' && s2 < 0.02){ q.L = L = kd * f * r.between(0.3, 20, 2); s2 = share(L, kd * f); s1 = share(L, kd); }
    if(q.ask === 'share'){
      q.key = 100 * s2; q.unit = '%'; q.tol = 0.02;
      q.text = 'An antibody has a Kd of ' + conc(kd) + ' for its own epitope. A related protein carries an epitope it binds with a Kd ' + f + ' times higher. At ' + conc(L) + ' of that related protein, what share of the sites is filled?';
      q.todo = 'Type a percentage.';
      q.hints = ['First find the Kd for the related epitope: ' + conc(kd) + ' x ' + f + '.', 'Then use share = L / (L + Kd) with that value.'];
      q.solution = ['<b>The weaker Kd:</b> ' + conc(kd) + ' x ' + f + ' = ' + conc(kd * f) + '.', '<b>Share filled:</b> ' + num(L * 1e9, 2) + ' / (' + num(L * 1e9, 2) + ' + ' + num(kd * f * 1e9, 2) + ') = ' + num(100 * s2, 1) + '%.',
        '<b>Compare:</b> on its own epitope at the same concentration the antibody would be ' + num(100 * s1, 1) + '% filled.'];
      return q;
    }
    q.text = 'An antibody has a Kd of ' + conc(kd) + ' for its own epitope and binds a related epitope with a Kd ' + f + ' times higher. Is the related epitope still held at concentrations found in the body?';
    q.todo = 'Choose the best answer.';
    var yes = f <= 10;
    q.options = opts(r, [
      { t: yes ? 'Yes: a few times weaker is still a useful grip' : 'No: several hundred times weaker is hardly held at the amounts found in the body', ok: true },
      { t: yes ? 'No: any weaker binding means no binding at all' : 'Yes: the antibody binds anything related, however much weaker', ok: false, why: 'Cross-reactivity has degrees. Compare the Kd values: ' + f + ' times weaker ' + (yes ? 'is still well within the useful range.' : 'is far outside it.') },
      { t: 'It cannot be said: cross-reactivity means the test is faulty', ok: false, why: 'The site works as it always does. The two epitopes are simply alike.' },
      { t: 'It depends only on how many arms the antibody has', ok: false, why: 'Arms matter on a surface, through avidity. The question here is how good the fit of one site is.' }]);
    q.hints = ['Cross-reactivity has degrees: compare the Kd values.', 'The rule of thumb in the notes: about four times weaker is still held well; several hundred times weaker is hardly held at the amounts found in the body.'];
    q.solution = ['<b>Own epitope:</b> Kd ' + conc(kd) + '.', '<b>Related epitope:</b> Kd ' + conc(kd * f) + ', which is ' + f + ' times weaker.',
      '<b>So:</b> ' + (yes ? 'still held well. This is how one serum can protect against a relative of the microbe it was raised against.' : 'hardly held in the body, though a test with far more antigen can still show it.')];
    return pickOk(q);
  }

  /* 7. go the other way: what concentration fills a given share */
  function genMarks(r){
    var q = base('marks', 'affinity-avidity', '4', 'analyze');
    var kd = r.between(0.2, 120, 2) * 1e-9, sh = r.pick([0.05, 0.1, 0.2, 0.25, 0.33, 0.5, 0.6, 0.75, 0.8, 0.9, 0.95, 0.99]);
    q.kd = kd; q.sh = sh; q.key = need(sh, kd) * 1e9; q.unit = 'nM'; q.tol = 0.02;
    q.text = 'An antibody site has a Kd of ' + conc(kd) + '. How much free antigen fills ' + num(sh * 100, 0) + '% of the sites?';
    q.todo = 'Type the concentration in nM.';
    q.hints = ['Start from share = L / (L + Kd) and solve for L.', 'L = Kd x share / (1 - share), so ' + num(kd * 1e9, 2) + ' x ' + num(sh, 2) + ' / ' + num(1 - sh, 2) + ' nM.'];
    q.solution = ['<b>Rearrange:</b> L = Kd x share / (1 - share).', '<b>Here:</b> ' + conc(kd) + ' x ' + num(sh / (1 - sh), 3) + ' = ' + conc(need(sh, kd)) + '.',
      '<b>The marks worth knowing:</b> a tenth of the Kd fills about 9%, the Kd itself 50%, and nine times the Kd 90%. ' + (sh === 0.5 ? 'This is the middle mark, which is what a Kd means.' : 'Here the answer is ' + num(need(sh, kd) / kd, 2) + ' times the Kd.')];
    return q;
  }

  /* 8. arms, and the two words */
  function genArms(r){
    var q = base('arms', 'antibody-isotypes', '2', 'apply');
    var which = r.pick(['igm', 'count', 'early', 'single', 'word']);
    var S = {
      igm: { x: 'An IgM has ten binding sites and an IgG two, with the same variable regions. Which statement is right?', ok: 'They have the same affinity; on a surface the IgM has far higher avidity',
        L: [['The IgM has ten times the affinity', 'Affinity is one site on one epitope, and the sites are the same.'],
          ['The IgG has the higher avidity, because it is smaller', 'Avidity goes with how many arms can hold at once.'],
          ['Neither word applies until the antigen is named', 'Both words are about this antibody and this epitope, which are given.']],
        s: ['<b>Affinity:</b> one site on one epitope. Same variable regions, same affinity.', '<b>Avidity:</b> the whole molecule. Ten arms can hold a repeated epitope in many places at once.',
          '<b>Why it matters:</b> the first antibodies of a response are IgM, and their single sites are often weak. Avidity makes them useful anyway.'] },
      count: { x: 'How many epitopes can one IgG hold at the same moment?', ok: 'Two, if they are within reach of its two arms',
        L: [['One, because an antibody binds one epitope', 'It has two identical binding sites.'], ['Ten, as an IgM does', 'That is IgM, with five units.'],
          ['As many as fit on the surface under it', 'Only as many as it has arms.']],
        s: ['<b>An IgG:</b> two identical sites, about 10 to 15 nm apart.', '<b>Both at once:</b> only if two epitopes sit within that reach.', '<b>Otherwise:</b> it holds with one arm, and behaves as a single site would.'] },
      early: { x: 'Early in a response the single sites of the antibodies are often weak, and the antibodies are still useful. Why?', ok: 'They are IgM, and ten arms hold a repeated surface in many places at once',
        L: [['Their affinity is higher than it looks', 'The measured affinity of one site is what it is.'], ['There is more antigen early on', 'More antigen fills more sites, and that is true of any antibody.'],
          ['They are helped by complement', 'Complement follows binding, and IgM does start it well, but it is not why the antibody holds on.']],
        s: ['<b>Early antibody:</b> IgM, before the germinal center has improved the sites.', '<b>Ten arms:</b> a bacterium or virus shows the same epitope hundreds of times.',
          '<b>So:</b> avidity makes up for weak affinity until better antibody arrives.'] },
      single: { x: 'With single antigen molecules floating free, an IgM and a Fab from the same clone are compared. What do you expect?', ok: 'Much the same, because no arm can help another when every antigen floats alone',
        L: [['The IgM binds about ten times better', 'Ten arms gain nothing when each must hold its own free molecule.'], ['The Fab binds better, because it is smaller', 'Size is not what is measured here.'],
          ['The IgM cannot bind free antigen at all', 'It binds, one site at a time.']],
        s: ['<b>Avidity needs:</b> epitopes that are linked or fixed close together.', '<b>Free antigen:</b> each arm holds its own molecule, so there is nothing to hold on by.',
          '<b>Which is why:</b> affinity is measured with a Fab or with free antigen, and avidity on a coated surface.'] },
      word: { x: 'Which experiment measures affinity rather than avidity?', ok: 'A Fab with single free antigen molecules',
        L: [['A whole IgM on a bacterium', 'Ten arms on a repeated surface is avidity.'], ['A whole IgG on a coated plate', 'Two arms on a coated plate is avidity.'],
          ['A whole IgG on a virus', 'The classic avidity experiment.']],
        s: ['<b>Affinity:</b> one site, one epitope, nothing to reach.', '<b>Avidity:</b> the whole molecule on a target that carries the epitope many times.',
          '<b>In practice:</b> cut the antibody, or keep the antigen free and single.'] }
    };
    var s = S[which]; q.which = which;
    q.text = s.x; q.todo = 'Choose the best answer.';
    q.options = opts(r, [{ t: s.ok, ok: true }].concat(s.L.map(function(z){ return { t: z[0], ok: false, why: z[1] }; })));
    q.hints = ['Affinity: one site on one epitope. Avidity: the whole molecule on its target.', 'Ask whether a second arm has anything to reach.'];
    q.solution = s.s;
    return pickOk(q);
  }

  var GEN = { share: genShare, which: genWhich, tight: genTight, spacing: genSpacing, gain: genGain, cross: genCross, marks: genMarks, arms: genArms };
  function generate(r, type){ return (GEN[type] || genShare)(r); }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.02 : p.tol;
    if(p.unit === '%' && a.frac && a.unit !== '%') v *= 100;
    if(p.unit === 'nM' && /^p/i.test(a.unit || '')) v /= 1000;
    if(p.unit === 'nM' && /^(m|mol|M)$/.test(a.unit || '')) v *= 1e9;
    if(Math.abs(key) < 1e-12 ? Math.abs(v) < 1e-12 : Math.abs(v / key - 1) <= tol || (p.unit === '%' && key >= 1 && Math.abs(v - key) <= (key >= 5 && key <= 95 ? 0.5 : 0.06))) return { ok: true, why: [] };
    if(p.unit === '%' && Math.abs(v - (100 - key)) <= 0.6) return { ok: false, why: ['That is the other share. Read the question again: it asks for the sites that are ' + (p.ask === 'free' ? 'empty' : 'filled') + '.'] };
    if(p.type === 'share' || p.type === 'cross'){
      var kd = p.type === 'cross' ? p.kd * p.f : p.kd;
      if(Math.abs(v - 100 * p.L / kd) < 1) return { ok: false, why: ['L divided by Kd is not the share. The equation is L / (L + Kd).'] };
      if(p.type === 'cross' && Math.abs(v - 100 * share(p.L, p.kd)) < 0.6) return { ok: false, why: ['That uses the Kd for its own epitope. The related one is ' + p.f + ' times higher.'] };
      return { ok: false, why: ['Not yet. Put L and Kd in the same unit and work out L / (L + Kd).'] };
    }
    if(p.type === 'gain'){
      if(p.ask === 'kd' && Math.abs(v - p.kd * p.b * 1e9) < 0.01 * p.kd * p.b * 1e9) return { ok: false, why: ['Multiplying makes the grip weaker. Staying bound longer means a lower Kd, so divide.'] };
      return { ok: false, why: ['Not yet. Kd is the off rate over the on rate, and only the off rate changed.'] };
    }
    if(p.type === 'marks'){
      if(Math.abs(v - p.kd * p.sh * 1e9) < 0.01 * p.kd * 1e9) return { ok: false, why: ['Multiplying the Kd by the share is not the answer. Solve L / (L + Kd) = share for L.'] };
      if(Math.abs(v - p.kd * 1e9) < 0.001 * p.kd * 1e9) return { ok: false, why: ['The Kd itself fills half the sites. The question asks for ' + num(p.sh * 100, 0) + '%.'] };
      return { ok: false, why: ['Not yet. L = Kd x share / (1 - share).'] };
    }
    return { ok: false, why: ['Not yet. Check which number is the Kd and which is the free antigen.'] };
  }

  M.register('avidityLab', { P: P, ABS: ABS, SURFACES: SURFACES, surface: surface, beta: beta, kdApp: kdApp, share: share, need: need, marks: marks,
    density: density, onVirus: onVirus, conc: conc, num: num, com: com, TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
