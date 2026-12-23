/* Article analysis studio model: ApPsychMath.articleStudio (docs/appsych-architecture.md, "Tools";
   docs/appsych-spec.md sections 3.1 and 6). OWNED BY THIS TOOL ONLY (builder T1):
   no other tool edits this file, and this tool edits no shared file. Pure
   functions, no DOM, so the validator (scripts/lib/appsych-tool-checks/article-studio.mjs)
   and the test (scripts/test/appsych-tool-article-studio.test.mjs) run exactly this code.

   A context (psychology/data/tools/article-studio.json) is one invented study,
   written as the exam lays a study out: introduction (with the hypothesis),
   participants (with a small table), method (design, procedure, the measure,
   the ethical safeguards) and results (a graph). The model turns it into
     study(ctx, variant, r)   the numbers: group means (kind "means") or the
                              scatter points and r (kind "r"), every value
                              from ApPsychStats; variant "support" (the
                              predicted difference, statistically
                              significant), "null" (a small difference, not
                              significant; r near 0) or "reverse" (the
                              opposite difference, significant)
     summary(ctx, st)         the study as sections of HTML, every place an
                              AAQ part is answered tagged <span class="as-hl"
                              data-part="A"> (A method ... F argument)
     parts(ctx, st)           per part: where to look, a full-credit answer
                              and a typical miss with the slip the 2025 Chief
                              Reader Reports name (docs/appsych-research/framework.md
                              section 7)
     generate(r, ctx, type)   a seeded drill: type "full" (every part), "design"
                              (A method, B operational definition), "results"
                              (C the statistic, F the argument) or "ethics"
                              (D a safeguard and how it was applied, E
                              generalizability). Every wrong option names its
                              slip. */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return G.ApPsychStats; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cap(s){ s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function low(s){ s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function fx(v, d){ return M.fixed(v, d || 0); }
  function rtxt(v){ return M.minus(M.fixed(v, 2)).replace(/^(−?)0\./, '$1.'); }

  var TYPES = ['full', 'design', 'results', 'ethics'];
  var TYPE_LABEL = { full: 'The whole AAQ', design: 'Method and variable (A, B)', results: 'Statistic and argument (C, F)', ethics: 'Ethics and generalizing (D, E)' };
  var PARTS = [
    { k: 'A', name: 'Research method', short: 'Method', pts: 1, skill: '2.A' },
    { k: 'B', name: 'Operational definition', short: 'Variable', pts: 1, skill: '2.B' },
    { k: 'C', name: 'Statistic', short: 'Statistic', pts: 1, skill: '3.B' },
    { k: 'D', name: 'Ethical guideline', short: 'Ethics', pts: 1, skill: '2.D' },
    { k: 'E', name: 'Generalizability', short: 'Generalize', pts: 1, skill: '2.A' },
    { k: 'F', name: 'Argumentation', short: 'Argue', pts: 2, skill: '4.B' }
  ];
  /* The research methods a student may name (framework.md section 7: the wrong
     method, several methods, or a hybrid lose part A). */
  var METHODS = {
    experiment: 'An experiment',
    correlational: 'A correlational study',
    naturalistic: 'Naturalistic observation',
    case: 'A case study',
    survey: 'A survey',
    meta: 'A meta-analysis',
    hybrid: 'An experimental correlation'
  };
  /* Ethical safeguards (research-ethics topic), each with its general
     definition: a definition alone does not say how THIS study applied it. */
  var GUIDE = {
    consent: { name: 'Informed consent', def: 'Participants agree to take part after being told what the study involves.' },
    parent: { name: 'Parental consent', def: 'A parent or guardian agrees before a minor takes part.' },
    assent: { name: 'Informed assent', def: 'A child agrees in words the child can understand.' },
    withdraw: { name: 'The right to withdraw', def: 'Participants may stop at any time without a penalty.' },
    confidential: { name: 'Confidentiality', def: 'What participants share is kept private.' },
    debrief: { name: 'Debriefing', def: 'Participants are told the true purpose of the study afterward.' },
    irb: { name: 'Review by an institutional review board', def: 'A committee checks that a study is ethical before it begins.' },
    harm: { name: 'Protection from harm', def: 'Researchers keep physical and psychological risk to a minimum.' }
  };
  var VARIANTS = ['support', 'null', 'reverse'];

  /* ------------------------------------------------------------ numbers */
  /* A context may limit its results (ctx.variants): a reversed result is not
     offered where it would teach a false fact (caffeine helping sleep). */
  function variantOf(r, ctx){
    var u = r(), v = u < 0.6 ? 'support' : u < 0.85 ? 'null' : 'reverse', ok = (ctx && ctx.variants) || VARIANTS;
    return ok.indexOf(v) > -1 ? v : ok[0];
  }
  function study(ctx, variant, r){
    variant = variant || 'support';
    r = r || M.rng(7);
    return ctx.kind === 'r' ? corrStudy(ctx, variant, r) : meansStudy(ctx, variant, r);
  }
  function meansStudy(ctx, variant, r){
    var dv = ctx.dv, d = dv.dec || 0, step = Math.pow(10, -d), G2 = ctx.groups.length;
    var hi = ctx.predict[0], lo = ctx.predict[1];
    var base = M.round(r.between(dv.base[0], dv.base[1], 6), d);
    var gap = variant === 'null' ? M.round(r.between(dv.nullGap[0], dv.nullGap[1], 6), d) : M.round(r.between(dv.gap[0], dv.gap[1], 6), d);
    if(gap < step) gap = step;
    var means = [];
    for(var i = 0; i < G2; i++) means.push(null);
    var up = variant === 'reverse' ? lo : hi, down = variant === 'reverse' ? hi : lo;
    means[down] = base;
    means[up] = M.round(base + gap, d);
    // A third group sits between the two the hypothesis compares.
    for(var k = 0; k < G2; k++) if(means[k] == null) means[k] = M.round(base + gap * r.between(0.3, 0.7, 4), d);
    var n = ctx.participants.n, per = Math.floor(n / G2);
    var diff = S().evaluate({ fn: 'abs', args: [{ fn: 'sub', args: [means[hi], means[lo]] }] });
    return { kind: 'means', variant: variant, means: means, hi: hi, lo: lo, per: per, n: per * G2, diff: diff, dec: d,
      sig: variant !== 'null', higher: means[hi] > means[lo] ? hi : lo };
  }
  function corrStudy(ctx, variant, r){
    var X = ctx.x, Y = ctx.y, n = ctx.participants.n, pts, rv, guard = 0, spread = r.pick([0.12, 0.18, 0.26]);
    var dir = variant === 'reverse' ? -ctx.direction : ctx.direction;
    var xm = (X.range[0] + X.range[1]) / 2, ym = (Y.range[0] + Y.range[1]) / 2, k = (Y.range[1] - Y.range[0]) / (X.range[1] - X.range[0]);
    do {
      pts = [];
      for(var i = 0; i < n; i++){
        var x = M.round(r.between(X.range[0], X.range[1], 6), X.dec || 0);
        var noise = M.normal(r, 0, (Y.range[1] - Y.range[0]) * (variant === 'null' ? 0.22 : spread));
        var y = variant === 'null' ? ym + noise : ym + dir * 0.75 * k * (x - xm) + noise;
        y = Math.min(Y.range[1], Math.max(Y.range[0], M.round(y, Y.dec || 0)));
        pts.push([x, y]);
      }
      try{ rv = S().evaluate({ fn: 'r', args: [pts] }); }catch(e){ rv = NaN; }
      guard++;
    } while(guard < 400 && !(variant === 'null' ? Math.abs(rv) < 0.09 : (rv * dir >= 0.35 && rv * dir <= 0.88)));
    var r2 = M.round(rv, 2);
    return { kind: 'r', variant: variant, points: pts, r: rv, r2: r2, n: n, dir: Math.abs(r2) < 0.1 ? 0 : r2 > 0 ? 1 : -1,
      slope: S().evaluate({ fn: 'slope', args: [pts] }), intercept: S().evaluate({ fn: 'intercept', args: [pts] }), describe: S().describe(r2) };
  }


  /* ------------------------------------------------------------ the study factory (tools v2 depth pass, 2026-12-23) */
  /* A factory context (data: factory: true, templates: [...]) builds a new invented study for every problem: a
     template (the topic, its experiment, correlational or naturalistic version, two operational definitions of the
     outcome), one of its samples (below), the sample size, and the ethical safeguards the summary then describes.
     The built study has every field an authored context has, so summary(), parts() and generate() treat both alike;
     generate() returns it as p.built. Record ids stay article-studio:<factory id>:<step>. */
  var PLACES = { city: ['Columbus, Ohio', 'Austin, Texas', 'Portland, Oregon', 'Atlanta, Georgia', 'Denver, Colorado', 'Milwaukee, Wisconsin', 'Raleigh, North Carolina', 'Sacramento, California'],
    school: ['a public university in Ohio', 'a state university in Texas', 'a college in Oregon', 'a university in Georgia', 'a state university in Arizona', 'a college in Vermont'] };
  var SAMPLES = {
    college: { ages: [18, 22], who: 'university students', person: 'student', minor: false, reward: 'their course credit', via: ['an introductory psychology course', 'flyers in the student center', 'a campus email list'], where: 'school',
      gen: [{ key: 'yes', pop: 'first-year students at other US universities', because: 'the participants were 18- to 22-year-old university students, much like first-year students at other US universities.' },
        { key: 'no', pop: 'adults over 65', because: 'every participant was a university student aged 18 to 22, and adults over 65 differ from them in age and daily routines.' }] },
    teens: { ages: [14, 17], who: 'high school students', person: 'student', minor: true, reward: 'a $10 gift card', via: ['a letter sent home from school', 'an announcement at a school assembly'], where: 'hs',
      gen: [{ key: 'yes', pop: 'high school students in other US cities', because: 'the participants were 14- to 17-year-old high school students in a US city, much like high school students in other US cities.' },
        { key: 'no', pop: 'adults in their 50s', because: 'every participant was a teenager aged 14 to 17, and adults in their 50s differ from them in age and development.' }] },
    adults: { ages: [25, 60], who: 'adults', person: 'participant', minor: false, reward: 'a $25 gift card', via: ['online ads', 'a community newsletter', 'posters at public libraries'], where: 'city',
      gen: [{ key: 'yes', pop: 'working-age adults in other large US cities', because: 'the participants were adults aged 25 to 60 living in a large US city, like working-age adults in other large US cities.' },
        { key: 'no', pop: 'children under 10', because: 'every participant was an adult aged 25 to 60, and children under 10 differ from them in age and development.' }] },
    older: { ages: [65, 85], who: 'older adults', person: 'participant', minor: false, reward: 'a $25 gift card', via: ['senior center newsletters', 'notices at three senior centers'], where: 'city',
      gen: [{ key: 'yes', pop: 'adults over 65 in other US communities', because: 'the participants were adults aged 65 to 85 living in a US city, like older adults in other US communities.' },
        { key: 'no', pop: 'teenagers', because: 'every participant was 65 to 85 years old, and teenagers differ from them in age and development.' }] },
    kids: { ages: [8, 11], who: 'children', person: 'child', minor: true, reward: 'a small prize', via: ['letters sent home from four elementary schools'], where: 'elem',
      gen: [{ key: 'yes', pop: 'children aged 8 to 11 at other US elementary schools', because: 'the participants were 8- to 11-year-olds at US elementary schools, like children the same age at other US schools.' },
        { key: 'no', pop: 'adults', because: 'every participant was a child aged 8 to 11, and adults differ from them in age and development.' }] },
    young: { ages: [4, 6], who: 'preschool children', person: 'child', minor: true, reward: 'a sticker', via: ['letters sent home from three preschools'], where: 'pre',
      gen: [{ key: 'yes', pop: 'preschool children in other US cities', because: 'the participants were 4- to 6-year-olds at US preschools, like preschool children in other US cities.' },
        { key: 'no', pop: 'teenagers', because: 'every participant was a child aged 4 to 6, and teenagers differ from them in age and development.' }] }
  };
  function nWord(n){ return n; }
  function buildStudy(fctx, r){
    var tpl = r.pick(fctx.templates), designs = ['exp', 'cor', 'nat'].filter(function(k){ return tpl[k]; }), dk = r.pick(designs), D = tpl[dk];
    var dvs = tpl.dvs.filter(function(v){ return dk !== 'cor' || (v.y && !v.noCor); }), v = r.pick(dvs);
    var sk = r.pick(tpl.samples), SA = SAMPLES[sk];
    var n = dk === 'cor' ? r.pick([30, 36, 40, 45, 50]) : r.pick([40, 48, 60, 72, 80, 90, 100]);
    var place = r.pick(PLACES.city), girls = Math.round(n * r.between(0.42, 0.58, 3)), boys = n - girls;
    var where = SA.where === 'school' ? r.pick(PLACES.school) : SA.where === 'hs' ? 'two high schools in ' + place : SA.where === 'elem' ? 'four elementary schools in ' + place : SA.where === 'pre' ? 'three preschools in ' + place : place;
    var via = r.pick(SA.via), meanAge = M.fixed(r.between(SA.ages[0] + 0.6, SA.ages[1] - 0.6, 3), 1);
    var gw = SA.minor ? ['Girls and boys', 'girls', 'boys'] : ['Women and men', 'women', 'men'];
    var ctx = { id: fctx.id, topic: tpl.topic, built: tpl.id, design0: dk, title: tpl.title, intro: tpl.intro, concept: tpl.concept, variants: tpl.variants };
    ctx.participants = { n: n,
      html: (dk === 'nat' ? 'Observers watched ' : '') + n + ' ' + SA.who + ' (ages ' + SA.ages[0] + ' to ' + SA.ages[1] + ') ' + (SA.where === 'city' ? 'living in ' : 'at ') + where + (dk === 'nat' && tpl.nat.public ? '' : ', recruited through ' + via) + '; ' + girls + ' ' + gw[1] + ' and ' + boys + ' ' + gw[2] + '.',
      table: [['Ages', SA.ages[0] + ' to ' + SA.ages[1] + ' (mean ' + meanAge + ')'], [gw[0], girls + ' and ' + boys], [dk === 'nat' && tpl.nat.public ? 'Where' : 'Recruited from', dk === 'nat' && tpl.nat.public ? cap(where) : cap(via) + ', ' + where]] };
    if(dk === 'nat' && tpl.nat.public){ var pw = tpl.nat.pubWho.replace('{where}', where); ctx.participants.html = 'Observers recorded ' + n + ' ' + pw + ' (ages ' + SA.ages[0] + ' to ' + SA.ages[1] + ', as judged by the observers); about ' + girls + ' ' + gw[1] + ' and ' + boys + ' ' + gw[2] + '.'; ctx.participants.table = [['Who', cap(pw)], ['Ages', SA.ages[0] + ' to ' + SA.ages[1] + ' (judged by the observers)'], [gw[0], girls + ' and ' + boys]]; }
    var cor = dk === 'cor';
    ctx.dv = { name: v.name, what: v.what, how: cor && v.howCor ? v.howCor : v.how, howNear: cor && v.howNearCor ? v.howNearCor : v.howNear, vague: v.vague, near: v.near, sentence: cor && v.sentenceCor ? v.sentenceCor : v.sentence,
      res: v.res, more: v.more, axis: v.axis, max: v.max, base: v.base, gap: v.gap, nullGap: v.nullGap, dec: v.dec };
    ctx.design = D.design; ctx.procedure = D.procedure; ctx.flaw = D.flaw;
    if(cor){
      ctx.kind = 'r'; ctx.method = 'correlational'; ctx.x = D.x; ctx.y = v.y; ctx.direction = v.dir; ctx.iv = D.x.name; ctx.ivWhat = D.x.what;
      ctx.methodWhy = 'The researchers measured ' + D.x.name + ' and ' + v.y.name + ' in each participant without changing anything, then computed r.';
      ctx.hypothesis = 'participants who ' + D.x.more + ' would also ' + (v.dir > 0 ? v.y.up : v.y.down);
      ctx.dv.res = ''; ctx.dv.more = '';
    } else {
      ctx.kind = 'means'; ctx.method = dk === 'exp' ? 'experiment' : 'naturalistic'; ctx.iv = D.iv; ctx.ivWhat = D.ivWhat;
      ctx.groups = D.groups.map(function(g){ return { name: g.name, short: g.short, label: g.label, who: g.who }; });
      var hi = v.hi, lo = 1 - hi; ctx.predict = [hi, lo];
      ctx.methodWhy = dk === 'exp' ? 'The researchers manipulated ' + D.iv + ' and randomly assigned participants to the groups.' : 'The researchers watched and recorded behavior in its natural setting without stepping in or assigning anyone to a group.';
      var noun = dk === 'exp' ? 'participants' : SA.minor ? 'children' : 'people';
      // the hypothesis names the group the researchers changed first (the "less" wording when it is predicted lower)
      ctx.hypothesis = hi === 1 && v.lessInf ? noun + ' who ' + D.groups[0].who + ' would ' + v.lessInf + ' than ' + noun + ' who ' + D.groups[1].who
        : noun + ' who ' + D.groups[hi].who + ' would ' + v.moreInf + ' than ' + noun + ' who ' + D.groups[lo].who;
    }
    // ethics the summary describes, and the ones it does not (never a twin of a described one: no assent or parental
    // consent offered against an adult's informed consent, no informed consent against a parent's, no protection
    // from harm, which every reviewed study claims)
    var E2 = [], pub = dk === 'nat' && tpl.nat.public, task = D.task || tpl.task;
    var T2 = { consent: 'Before the study, each participant signed a consent form explaining that they would ' + task + '.',
      parent: 'A parent or guardian of each ' + SA.person + ' signed a permission form describing the study before it began.',
      assent: sk === 'young' ? 'Each child was asked, in simple words, whether they wanted to take part, and only children who said yes did.' : 'Each ' + SA.person + ' was told in plain words that they would ' + task + ', and agreed before starting.',
      withdraw: (SA.minor ? 'Each ' + SA.person + ' was told they could stop at any time and still get ' : 'Participants were told they could stop at any time and still receive ') + SA.reward + '.',
      confidential: pub ? 'Observers recorded no names, faces or other details that could identify anyone.' : dk === 'nat' ? 'Observers recorded each child by a number, never by name.' : 'Each participant’s answers were stored under a code number, never a name.',
      irb: 'A university institutional review board approved the study before it began.',
      debrief: tpl.debrief };
    var pool;
    if(pub){ E2 = ['irb', 'confidential']; pool = ['consent', 'debrief', 'withdraw']; }
    else if(dk === 'nat'){ E2 = ['parent', 'irb', 'confidential']; pool = ['debrief', 'withdraw']; }
    else if(SA.minor){ E2 = ['parent', 'assent'].concat(M.shuffle(r, ['withdraw', 'confidential', 'irb']).slice(0, r.int(0, 1))); pool = ['debrief', 'withdraw', 'confidential', 'irb']; }
    else { E2 = ['consent'].concat(M.shuffle(r, ['withdraw', 'confidential', 'irb']).slice(0, tpl.deceive ? 1 : r.int(1, 2))); if(tpl.deceive) E2.push('debrief'); pool = ['debrief', 'withdraw', 'confidential', 'irb']; }
    ctx.ethics = E2.map(function(g){ return { g: g, how: T2[g] }; });
    ctx.ethicsAbsent = pool.filter(function(g){ return E2.indexOf(g) < 0; });
    ctx.generalize = SA.gen.map(function(g){ return { key: g.key, pop: g.pop, because: g.because }; });
    return ctx;
  }

  /* ------------------------------------------------------------ the summary */
  function hl(part, html){ return '<span class="as-hl" data-part="' + part + '">' + html + '</span>'; }
  function meanText(ctx, st, i){ return ctx.dv.res.replace('{g}', ctx.groups[i].name).replace('{m}', fx(st.means[i], st.dec)); }
  function resultsHtml(ctx, st){
    if(st.kind === 'r'){
      return 'The correlation between ' + ctx.x.name + ' and ' + ctx.y.name + ' was <i>r</i> = ' + rtxt(st.r2) + ' (' + st.n + ' participants; each dot in the graph is one participant).';
    }
    var parts = ctx.groups.map(function(g, i){ return meanText(ctx, st, i); });
    var list = parts.length === 2 ? parts.join(', and ') : parts.slice(0, -1).join(', ') + ', and ' + parts[parts.length - 1];
    var cmp = ctx.groups[st.hi].name + ' and ' + ctx.groups[st.lo].name;
    return cap(list) + '. The difference between ' + cmp + ' was ' + (st.sig ? '<b>statistically significant</b> (<i>p</i> &lt; .05)' : '<b>not statistically significant</b> (<i>p</i> &gt; .05)') + '.';
  }
  function summary(ctx, st){
    var P = ctx.participants;
    var table = '<table class="as-ptable"><caption>Participants</caption><tbody>' + P.table.map(function(row){ return '<tr><th scope="row">' + row[0] + '</th><td>' + row[1] + '</td></tr>'; }).join('') +
      (st.kind === 'means' ? '<tr><th scope="row">Per group</th><td>' + st.per + '</td></tr>' : '') + '</tbody></table>';
    var measure = hl('B', ctx.dv.sentence);
    var ethics = ctx.ethics.map(function(e){ return hl('D', e.how); }).join(' ');
    return [
      { k: 'introduction', title: 'Introduction', html: '<p>' + ctx.intro + ' ' + hl('F', 'The researchers hypothesized that ' + ctx.hypothesis + '.') + '</p>' },
      { k: 'participants', title: 'Participants', html: '<p>' + hl('E', P.html) + '</p>' + table },
      { k: 'method', title: 'Method', html: '<p>' + hl('A', ctx.design) + ' ' + ctx.procedure + ' ' + measure + '</p><p>' + ethics + '</p>' },
      { k: 'results', title: 'Results', html: '<p>' + hl('C', resultsHtml(ctx, st)) + '</p>' }
    ];
  }

  /* ------------------------------------------------------------ the parts, in words */
  function supportsWord(st){ return st.variant === 'support' ? 'Supports' : st.variant === 'null' ? 'Does not support' : 'Refutes'; }
  function statRight(ctx, st){
    if(st.kind === 'r'){
      if(st.dir === 0) return '<i>r</i> = ' + rtxt(st.r2) + ' is ' + st.describe + ': in this sample ' + ctx.x.name + ' and ' + ctx.y.name + ' were not related.';
      return '<i>r</i> = ' + rtxt(st.r2) + ' is ' + st.describe + ': participants who ' + ctx.x.more + ' tended to ' + (st.dir > 0 ? ctx.y.up : ctx.y.down) + '. A correlation does not show that one causes the other.';
    }
    var A = ctx.groups[st.higher].name, B = ctx.groups[st.higher === st.hi ? st.lo : st.hi].name;
    var mA = st.means[st.higher], mB = st.means[st.higher === st.hi ? st.lo : st.hi];
    return cap(A) + ' ' + ctx.dv.more + ' on average (' + fx(mA, st.dec) + ') than ' + B + ' (' + fx(mB, st.dec) + '). ' +
      (st.sig ? 'The difference is statistically significant, so it is unlikely to be due to chance alone.' : 'The difference is not statistically significant, so it could plausibly be due to chance.');
  }
  function argueRight(ctx, st){
    var w = supportsWord(st);
    if(st.kind === 'r'){
      var rr = '<i>r</i> = ' + rtxt(st.r2);
      if(st.variant === 'support') return w + ': ' + rr + ' shows that participants who ' + ctx.x.more + ' tended to ' + (ctx.direction > 0 ? ctx.y.up : ctx.y.down) + ', the relationship the hypothesis predicts.';
      if(st.variant === 'null') return w + ': ' + rr + ' is close to 0, so ' + ctx.x.name + ' and ' + ctx.y.name + ' were not related in this sample.';
      return w + ': ' + rr + ' runs the opposite way: participants who ' + ctx.x.more + ' tended to ' + (ctx.direction > 0 ? ctx.y.down : ctx.y.up) + '.';
    }
    var H = ctx.groups[st.hi].name, L = ctx.groups[st.lo].name, mH = fx(st.means[st.hi], st.dec), mL = fx(st.means[st.lo], st.dec);
    if(st.variant === 'support') return w + ': ' + H + ' ' + ctx.dv.more + ' (' + mH + ') than ' + L + ' (' + mL + '), a statistically significant difference in the direction the hypothesis predicts.';
    if(st.variant === 'null') return w + ': ' + H + ' (' + mH + ') and ' + L + ' (' + mL + ') differed by only ' + fx(st.diff, st.dec) + ', and the difference was not statistically significant, so it could be due to chance.';
    return w + ': ' + L + ' ' + ctx.dv.more + ' (' + mL + ') than ' + H + ' (' + mH + '), a statistically significant difference opposite to the prediction.';
  }
  function parts(ctx, st){
    var g = ctx.generalize[0], e = ctx.ethics[0];
    return {
      A: { where: 'how people ended up in each condition.', earns: METHODS[ctx.method] + '. ' + ctx.methodWhy,
        misses: METHODS[ctx.method === 'experiment' ? 'correlational' : 'experiment'] + ', or two methods at once.', slip: 'The readers saw the wrong method, several methods, or a hybrid such as "an experimental correlation". Name one method, and only if the design fits it.' },
      B: { where: 'the sentence that says what was counted or scored, and when.', earns: cap(ctx.dv.what) + ' ' + ctx.dv.how + '.',
        misses: cap(ctx.dv.vague) + '.', slip: 'Describing the concept in general, not how this study measured it. Say what was counted or scored, on what scale, and when.' },
      C: { where: 'the numbers for each group (or r), and whether the difference was statistically significant.', earns: statRight(ctx, st),
        misses: st.kind === 'r' ? 'The correlation was ' + rtxt(st.r2) + '.' : 'The mean of ' + ctx.groups[st.hi].name + ' was ' + fx(st.means[st.hi], st.dec) + ' and the mean of ' + ctx.groups[st.lo].name + ' was ' + fx(st.means[st.lo], st.dec) + '.',
        slip: 'Restating the numbers without saying what they show for these groups, reversing the direction, or defining "mean" or "significant" in general.' },
      D: { where: 'the sentences about consent, withdrawal, review or debriefing.', earns: GUIDE[e.g].name + ': ' + e.how,
        misses: GUIDE[ctx.ethicsAbsent[0]].name + ' (the summary never mentions it), or random assignment (a design feature, not an ethical guideline).', slip: 'Naming a guideline the summary never describes, or not saying how the researchers applied it.' },
      E: { where: 'age, place, culture and how they were recruited.', earns: cap(g.key) + ', for ' + g.pop + ': ' + g.because,
        misses: 'No, only ' + ctx.participants.n + ' people took part.', slip: 'Arguing from sample size or a design flaw instead of who the participants were. Name the population and the trait that matters.' },
      F: { where: 'the hypothesis in the Introduction, then the finding in the Results.', earns: argueRight(ctx, st),
        misses: 'It proves that ' + ctx.hypothesis + '.', slip: 'Evidence with no explanation, an explanation with no result, misreading the result, or saying a study "proves" an idea.' }
    };
  }

  /* ------------------------------------------------------------ drills */
  function opt(t, why, key){ return { t: t, why: why, key: !!key }; }
  function choice(r, key, label, opts, practice, hint){
    var o = M.shuffle(r, opts), c = -1;
    o.forEach(function(x, i){ if(x.key) c = i; });
    var s = { kind: 'choice', key: key, label: label, options: o.map(function(x){ return x.t; }), why: o.map(function(x){ return x.why; }), correct: c, practice: practice, level: 'apply' };
    if(hint) s.hint = hint;
    return s;
  }
  function pickN(r, list, n){ return M.shuffle(r, list).slice(0, n); }

  function stepMethod(r, ctx){
    var key = ctx.method, pool = Object.keys(METHODS).filter(function(m){ return m !== key && m !== 'hybrid'; });
    var why = function(m){
      if(m === 'hybrid') return 'There is no such method. A study cannot be both an experiment (a variable is manipulated and participants are randomly assigned) and a correlational study (variables are only measured). The readers refuse hybrids.';
      if(key === 'experiment' && m === 'correlational') return 'The researchers manipulated ' + ctx.iv + ' and assigned participants to conditions at random. A correlational study only measures variables as they are.';
      if(key === 'experiment') return METHODS[m] + ' does not fit: the researchers manipulated ' + ctx.iv + ' and assigned participants at random, which makes it an experiment.';
      if(key === 'correlational' && m === 'experiment') return 'Nothing was manipulated and no one was assigned to a condition: the researchers measured ' + ctx.x.name + ' and ' + ctx.y.name + ' as they were. That is a correlational study.';
      if(key === 'correlational' && m === 'survey') return 'A questionnaire was one tool, but the study\'s design measures two variables and relates them with r. Name the method, not the tool: a correlational study.';
      if(key === 'correlational') return METHODS[m] + ' does not fit: the researchers measured two variables in each person and computed r, the design of a correlational study.';
      if(key === 'naturalistic' && m === 'experiment') return 'Comparing two groups is not enough for an experiment. No one was assigned to a group and nothing was manipulated: the researchers watched behavior where it happens.';
      if(key === 'naturalistic') return METHODS[m] + ' does not fit: the researchers watched and recorded behavior in its natural setting without stepping in.';
      return METHODS[m] + ' does not fit this design.';
    };
    // The method most often confused with this one, a hybrid half the time,
    // then others: three distractors in all.
    var near = key === 'experiment' ? 'correlational' : key === 'correlational' ? 'experiment' : 'experiment';
    var ds = [near].concat(r() < 0.5 ? ['hybrid'] : []);
    M.shuffle(r, pool).forEach(function(m){ if(ds.length < 3 && ds.indexOf(m) < 0) ds.push(m); });
    var opts = [opt(METHODS[key], 'Right. ' + ctx.methodWhy, true)].concat(ds.map(function(m){ return opt(METHODS[m], why(m)); }));
    return choice(r, 'method', '<b>Part A.</b> Identify the research method used in the study.', opts, '2.A', 'Read the Method: how did people end up in each condition?');
  }
  function stepWhat(r, ctx){
    var dv = ctx.dv;
    var opts = [
      opt(cap(dv.what), 'Right: this is what the researchers counted or scored for ' + dv.name + '.', true),
      opt(cap(dv.vague) + r.pick([', as the participants experienced it during the study', ', however each participant understood it during the study', ', in the everyday sense that most people would give it', ', as each person happened to feel it at the time of the study']), 'That describes ' + dv.name + ' in general. An operational definition says how this study measured it: what was counted or scored.'),
      opt(cap(ctx.ivWhat), ctx.method === 'experiment' ? 'That is the independent variable, the one the researchers manipulated. Part B asks how the outcome, ' + dv.name + ', was measured.' : 'That is how the other variable, ' + ctx.iv + ', was measured. This part asks about ' + dv.name + '.'),
      opt(cap(dv.near), 'The summary never measured this. Use the measure the Method describes.')
    ];
    return choice(r, 'what', '<b>Part B.</b> Build the operational definition of ' + dv.name + '. First: what did the researchers count or score?', opts, '2.B', 'The Method names the measure.');
  }
  function stepHow(r, ctx){
    var dv = ctx.dv;
    var opts = [
      opt(cap(dv.how), 'Right: the scale and the timing make the definition measurable and repeatable.', true),
      opt(cap(dv.howNear), 'Check the Method again: it says ' + dv.how + '.'),
      opt('Using a rating scale', 'Naming a scale without saying what was rated, on what range, or when does not make the variable measurable. The readers refuse "a Likert scale" alone.'),
      opt('At some point during the study', 'Too vague: an operational definition says when the measure was taken, so another researcher could repeat it.')
    ];
    return choice(r, 'how', 'Now finish it: how or when was it measured?', opts, '2.B', 'Look for the scale, the count and the moment of measurement.');
  }
  function stepDiff(ctx, st){
    var H = ctx.groups[st.hi].name, L = ctx.groups[st.lo].name, d = st.dec, step = Math.pow(10, -d);
    var mistakes = [
      { value: S().evaluate({ fn: 'add', args: [st.means[st.hi], st.means[st.lo]] }), why: 'You added the two means. The difference is the larger mean minus the smaller.' },
      { value: -st.diff, why: 'Subtract the smaller mean from the larger: here the difference is a positive number.' }
    ];
    if(ctx.groups.length > 2){
      var other = [0, 1, 2].filter(function(i){ return i !== st.hi && i !== st.lo; })[0];
      var wrong = S().evaluate({ fn: 'abs', args: [{ fn: 'sub', args: [st.means[other], st.means[st.lo]] }] });
      mistakes.push({ value: wrong, why: 'That compares ' + ctx.groups[other].name + ' with ' + L + '. The hypothesis compares ' + H + ' with ' + L + '.' });
    }
    return { kind: 'num', key: 'diff', label: 'By how much did the means of ' + H + ' and ' + L + ' differ (the larger minus the smaller)?', hint: 'Read both means in the Results. No calculator: subtract by hand.' + (d ? ' Give one decimal.' : ''),
      cell: M.cell(st.diff, 0, mistakes, step / 10), d: d, practice: '3.B', level: 'apply' };
  }
  function stepStat(r, ctx, st){
    var right = statRight(ctx, st), opts = [opt(right, st.kind === 'r' ? (st.dir === 0 ? 'Right: it names the two variables and reads an r near 0 as little or no relationship in this sample.' : 'Right: it names the two variables, the direction and the strength, without claiming cause.') : 'Right: it names the groups, the direction and what the result shows, including what the significance means.', true)];
    if(st.kind === 'r'){
      var rr = '<i>r</i> = ' + rtxt(st.r2), dirW = st.dir > 0 ? ctx.y.up : ctx.y.down, other = st.dir > 0 ? ctx.y.down : ctx.y.up;
      if(st.dir !== 0){
        opts.push(opt(rr + ' shows that ' + ctx.x.name + ' causes participants to ' + dirW + ', because the two moved together in this sample.', 'A correlation cannot show cause: a third variable or the reverse direction could explain it. Say what r shows: how the two variables go together.'));
        opts.push(opt(rr + ' is ' + st.describe + ': participants who ' + ctx.x.more + ' tended to ' + other + '. A correlation does not show that one causes the other.', 'The direction is reversed. A ' + (st.dir > 0 ? 'positive' : 'negative') + ' r means the two rise ' + (st.dir > 0 ? 'together' : 'and fall in opposite directions') + '.'));
        opts.push(opt(rr + ' means that ' + M.fixed(Math.abs(st.r2) * 100, 0) + '% of the participants in this study ' + dirW.replace(/^tended to /, '') + ', and the rest did not.', 'r is not a percent of people. It runs from −1 to 1 and gives the direction and strength of a relationship.'));
      } else {
        opts.push(opt(rr + ' shows a strong relationship between ' + ctx.x.name + ' and ' + ctx.y.name + ' in these participants, so the two go together closely.', 'An r this close to 0 is little or no correlation. Strength is how far r is from 0.'));
        opts.push(opt(rr + ' shows that ' + ctx.x.name + ' has no effect on anything, so changing it would never change how people do.', 'Too far: the study looked at ' + ctx.y.name + ' only, and a correlational study cannot test effects. Say what r shows for these two variables.'));
        opts.push(opt('The correlation coefficient is a number between −1 and 1 that tells how two variables go together in a set of data.', 'That defines r in general. The point is for what r shows in this study.'));
      }
    } else {
      var H = ctx.groups[st.higher].name, otherI = st.higher === st.hi ? st.lo : st.hi, Lw = ctx.groups[otherI].name;
      var mH = fx(st.means[st.higher], st.dec), mL = fx(st.means[otherI], st.dec);
      opts.push(opt(cap(Lw) + ' ' + ctx.dv.more + ' on average (' + mL + ') than ' + H + ' (' + mH + '). ' + (st.sig ? 'The difference is statistically significant, so it is unlikely to be due to chance alone.' : 'The difference is not statistically significant, so it could plausibly be due to chance.'), 'The direction is reversed: ' + H + ' had the higher mean. Read the Results again.'));
      opts.push(opt('The mean of ' + H + ' was ' + mH + ' and the mean of ' + Lw + ' was ' + mL + ', the average scores of the two groups in this study.', 'This restates the numbers. Part C needs what they show: which group was higher, and whether the difference is likely due to chance.'));
      if(st.sig) opts.push(opt('Statistically significant means the difference between ' + H + ' and ' + Lw + ' is large and important, so the groups differ by a lot.', 'Significance is not size. It means the difference is unlikely to be due to chance alone; and the answer must be about these groups.'));
      else opts.push(opt(cap(H) + ' ' + ctx.dv.more + ' on average (' + mH + ' against ' + mL + '), so ' + ctx.groups[st.higher].short + ' made a real difference for these participants.', 'Not statistically significant means the difference could plausibly be due to chance, so it is not evidence of a real difference.'));
    }
    return choice(r, st.kind === 'r' ? 'rstat' : 'stat', '<b>Part C.</b> Explain what the result' + (st.kind === 'r' ? ' (<i>r</i>)' : '') + ' shows for these participants.', opts, st.kind === 'r' ? '3.A' : '3.C', st.kind === 'r' ? 'Sign gives the direction; distance from 0 gives the strength.' : 'Which group was higher, and was the difference statistically significant?');
  }
  function stepEthics(r, ctx){
    var e = ctx.ethics[Math.floor(r() * ctx.ethics.length)];
    var absent = pickN(r, ctx.ethicsAbsent, 2);
    var opts = [opt(GUIDE[e.g].name, 'Right: the Method describes it.', true)]
      .concat(absent.map(function(a){ return opt(GUIDE[a].name, 'The summary never mentions ' + low(GUIDE[a].name) + '. Part D asks for a guideline the summary describes.'); }))
      .concat([opt('Random assignment to groups', 'Random assignment is a design feature that controls for differences between groups. It is not an ethical guideline.')]);
    return { step: choice(r, 'ethics', '<b>Part D.</b> Identify an ethical guideline the summary says the researchers followed.', opts, '2.D', 'Read the end of the Method.'), e: e };
  }
  function stepEthicsHow(r, ctx, e){
    var others = ctx.ethics.filter(function(x){ return x.g !== e.g; });
    var opts = [opt(e.how, 'Right: that is how this study applied ' + low(GUIDE[e.g].name) + '.', true),
      opt(GUIDE[e.g].def, 'That is the general definition. Part D needs how these researchers applied it, from the summary.'),
      opt('They made sure the study was ethical and safe for everyone who took part in it, from start to finish.', 'Too vague to score: describe the specific step the researchers took.')];
    if(others.length) opts.push(opt(others[0].how, 'True, but that is how they applied ' + low(GUIDE[others[0].g].name) + ', not ' + low(GUIDE[e.g].name) + '.'));
    else opts.push(opt('They randomly assigned participants to the conditions, so the groups started out alike in every other way.', 'That is a design feature, not how an ethical guideline was applied.'));
    return choice(r, 'ehow', 'Describe how the researchers applied ' + low(GUIDE[e.g].name) + '.', opts, '2.D');
  }
  var VERDICT = { yes: 'Yes', no: 'No', partly: 'Partly' };
  /* Part E (review M3, 2026-12-23): no option repeats the key's reason with the other verdict, and the verdicts are
     always two Yes and two No (the key, a misreading of who took part with the other verdict, a sample-size Yes and a
     design-flaw No), so the key's verdict is never the odd one out and counting verdicts finds nothing. */
  function stepGeneral(r, ctx){
    var g = ctx.generalize[Math.floor(r() * ctx.generalize.length)], P = ctx.participants;
    var og = ctx.generalize.filter(function(x){ return x.key !== g.key && x.pop !== g.pop; })[0];
    // four wordings for each wrong option, two of them without the population phrase (second recheck): neither the
    // template nor the phrase picks out the key
    var oth = og ? og.pop : 'a very different group', w = r.int(0, 3), w2 = r.int(0, 3), w3 = r.int(0, 3);
    var misread = g.key === 'yes'
      ? ['No: the participants were ' + oth + ', who differ from ' + g.pop + '.', 'No: everyone studied was ' + oth + ', and ' + g.pop + ' are a different group.', 'No: the people studied belong to a different group from the one the question asks about.', 'No: the participants differ in age, place or culture from the group the question asks about.'][w]
      : ['Yes: the participants were ' + g.pop + ' themselves, so the result applies to them directly.', 'Yes: the people studied were ' + g.pop + ', so the finding carries straight over to them.', 'Yes: the people studied were exactly the group the question asks about.', 'Yes: the participants match the asked-about group in every way that matters.'][w];
    var size = ['Yes: ' + P.n + ' participants is a large enough sample to say the result holds for ' + g.pop + '.', 'Yes: with ' + P.n + ' people taking part, the sample is big enough to cover ' + g.pop + '.', 'Yes: with ' + P.n + ' people taking part, the sample is big enough to generalize.', 'Yes: ' + P.n + ' participants is plenty, so the result should hold well beyond this one study.'][w2];
    // a flaw that already ends in its own ", so ..." gets no second one
    var fl = ctx.flaw.replace(/\.$/, ''), hasSo = /, so /.test(fl);
    var flaw = hasSo ? ['No: ' + fl + ', and the result may not hold for ' + g.pop + '.', 'No: ' + fl + '; that alone means it may not carry over to ' + g.pop + '.', 'No: ' + fl + ', and that alone means the finding may not carry over.', 'No: ' + fl + '; the finding may not carry over beyond this study.'][w3]
      : ['No: ' + fl + ', so the result may not hold for ' + g.pop + '.', 'No: ' + fl + ', which means it may not carry over to ' + g.pop + '.', 'No: ' + fl + ', so the finding may not carry over.', 'No: ' + fl + ', which casts doubt on the finding beyond this study.'][w3];
    var opts = [opt(VERDICT[g.key] + ': ' + g.because, 'Right: it names the population and argues from who the participants were.', true),
      opt(misread, 'That misreads the Participants section: the people studied were not ' + (g.key === 'yes' ? (og ? og.pop : 'that group') : g.pop) + '. Read who took part, then argue from their traits.'),
      opt(size, 'Sample size is not the point here. Generalizability is argued from participant characteristics (age, place, culture), not from how many took part.'),
      opt(flaw, 'That is a design flaw, not a participant characteristic. Part E is about who was studied.')];
    return { step: choice(r, 'gen', '<b>Part E.</b> Could the results generalize to ' + g.pop + '? Support your answer with the participants\' characteristics.', opts, '2.A', 'Read the Participants: age, place, culture, recruitment.'), g: g };
  }
  function stepArgue(r, ctx, st){
    var right = argueRight(ctx, st), w = supportsWord(st);
    var wrongW = w === 'Supports' ? 'Does not support' : 'Supports';
    var opts = [opt(right, 'Right: it uses a specific, accurately read result and says whether it fits the hypothesis.', true),
      opt('It proves the hypothesis: the study shows that ' + ctx.hypothesis + '.', 'A study supports or refutes a hypothesis; it never proves it. Name the result and say whether it fits.'),
      opt(w + ': ' + low(ctx.concept) + ' predicts that ' + ctx.hypothesis + '.', 'This names a concept but cites no result from the study. Part F needs a specific result from the Results and what it means for the hypothesis.')];
    if(st.kind === 'r') opts.push(opt(wrongW + ': ' + (st.variant === 'support' ? 'r is not 1, so there is no relationship at all.' : 'any r at all shows the predicted effect.'), st.variant === 'support' ? 'r does not have to be 1. A clear ' + (st.dir > 0 ? 'positive' : 'negative') + ' r fits the predicted relationship.' : 'The size and sign of r matter: this r does not show the predicted relationship.'));
    else opts.push(opt(wrongW + ': ' + (st.variant === 'support' ? 'the difference of ' + fx(st.diff, st.dec) + ' is too small to matter.' : ctx.groups[st.hi].name + ' had a mean of ' + fx(st.means[st.hi], st.dec) + '.'), st.variant === 'support' ? 'The difference is statistically significant and in the predicted direction, so the result supports the hypothesis.' : 'One mean alone is not a comparison, and it misreads the result. Compare both groups and use the significance.'));
    return choice(r, 'argue', '<b>Part F.</b> Does the result support the hypothesis that ' + ctx.hypothesis + '? Use a specific result.', opts, '4.B', 'Pick the answer that cites a result AND says what it means for the hypothesis.');
  }

  function generate(r, ctx, type){
    type = type || 'full';
    if(TYPES.indexOf(type) < 0) throw new Error('articleStudio: unknown type ' + type);
    var built = ctx.factory ? buildStudy(ctx, r) : null;
    if(built) ctx = built;
    var variant = variantOf(r, ctx), st = study(ctx, variant, r), steps = [], solution = [], extra = {};
    var A = type === 'full' || type === 'design', C = type === 'full' || type === 'results', D = type === 'full' || type === 'ethics';
    if(A){
      steps.push(stepMethod(r, ctx));
      steps.push(stepWhat(r, ctx));
      steps.push(stepHow(r, ctx));
      solution.push('<b>A.</b> ' + METHODS[ctx.method] + '. ' + ctx.methodWhy);
      solution.push('<b>B.</b> ' + cap(ctx.dv.name) + ' was operationally defined as ' + ctx.dv.what + ' ' + ctx.dv.how + '.');
    }
    if(C){
      if(st.kind === 'means'){
        steps.push(stepDiff(ctx, st));
        var big = Math.max(st.means[st.hi], st.means[st.lo]), small = Math.min(st.means[st.hi], st.means[st.lo]);
        solution.push('The difference of the means: ' + fx(big, st.dec) + ' − ' + fx(small, st.dec) + ' = ' + fx(st.diff, st.dec) + '.');
      }
      steps.push(stepStat(r, ctx, st));
      solution.push('<b>C.</b> ' + statRight(ctx, st));
    }
    if(D){
      var de = stepEthics(r, ctx); steps.push(de.step); steps.push(stepEthicsHow(r, ctx, de.e));
      var ge = stepGeneral(r, ctx); steps.push(ge.step);
      extra.ethic = de.e.g; extra.pop = ge.g.pop;
      solution.push('<b>D.</b> ' + GUIDE[de.e.g].name + ': ' + de.e.how);
      solution.push('<b>E.</b> ' + VERDICT[ge.g.key] + ', for ' + ge.g.pop + ': ' + ge.g.because);
    }
    if(C){
      steps.push(stepArgue(r, ctx, st));
      solution.push('<b>F.</b> ' + argueRight(ctx, st));
    }
    var text = '<p><b>' + esc(ctx.title) + '.</b> Read the study, then answer ' + (type === 'full' ? 'each part as the AAQ asks' : 'the parts below') + '.</p>';
    return { type: type, ctx: ctx.id, topic: ctx.topic, text: text, steps: steps, solution: solution, study: st, built: built || undefined,
      given: { tpl: built ? built.built + '/' + built.design0 : ctx.id, design: built ? built.design0 : ctx.method, variant: variant, kind: st.kind, means: st.means, hi: st.hi, lo: st.lo, points: st.points, r: st.r, ethic: extra.ethic, pop: extra.pop } };
  }

  M.register('articleStudio', {
    TYPES: TYPES, TYPE_LABEL: TYPE_LABEL, PARTS: PARTS, METHODS: METHODS, GUIDE: GUIDE, VARIANTS: VARIANTS, VERDICT: VERDICT,
    variantOf: variantOf, study: study, summary: summary, parts: parts, statRight: statRight, argueRight: argueRight, supportsWord: supportsWord,
    rtxt: rtxt, generate: generate, buildStudy: buildStudy, SAMPLES: SAMPLES
  });
})(typeof window !== 'undefined' ? window : globalThis);
