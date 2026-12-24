/* Validator for human-geography/data/tools/city-lab.json (City lab, tools v2: docs/tools-v2-aphug-city-lab-brief.md),
   run by scripts/check-aphug-content.mjs.
   check(data, map) -> problems: the frame; the bid-rent lines give von Thünen's rings in his order (dairy and market
   gardens, forest, grain, ranching) and the city's bands (shops and offices, industry, housing); Explore's city
   spreads and its density gradient flattens from era to era; the seven city models the CED names and no author the CED
   leaves unnamed; the real cases dated; then 300 problems per context and type regenerated with the model the page runs
   (ApHugMath.cityLab), every key recomputed here:
     rings     the farm's ring from the drawn radii; the change's effect from its words (the rule written here)
     bidrent   both bids as A - a x d from the numbers printed, the winner the higher bid, never at the crossing
     models    the model from its signature clue; the zone and the limit
     density   the change from the two rows (a crater, a flattening or a return to the center), the value read
     tracts    tract A's class from its value and the legend; the pattern from how much of the spread rings or sectors
               explain (computed here)
     growth    people ÷ density for both plans from the numbers printed; the policy from the two lists here
     change    the process from the template or real case the text matches, the year in that process's range, the
               gain or cost the question asks for is the case's own
     central   people = area x density, open when people >= threshold, the order of goods
     ranksize  largest / rank, primate when the largest is over 3 times the second
   Student text: no em dashes, no names the CED does not use for a model. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['rings', 'bidrent', 'models', 'density', 'tracts', 'growth', 'change', 'central', 'ranksize'];
const VT_ORDER = ['dairy', 'forest', 'grain', 'ranch'], TOWN_ORDER = ['retail', 'industry', 'homes'];
const FARM_NAME = { dairy: 'Dairy and market gardens', forest: 'Forest (wood and fuel)', grain: 'Grain and field crops', ranch: 'Ranching and livestock' };
const EFFECT = { fridge: [/milk travel far/, /dairy ring spreads/], road: [/new highway cuts/, /Every ring spreads/], dear: [/Fuel prices triple/, /Every ring shrinks/], river: [/navigable river/, /along the river/], town: [/second market town/, /its own set of rings/], coal: [/wood to coal/, /forest ring loses/] };
const SIG = { concentric: /rings around one downtown/, sector: /wedges that run out/, nuclei: /several separate centers/, galactic: /edge cities of offices/, latin: /the spine/, seasian: /colonial port as the focus/, african: /three centers side by side/ };
const NOT_CED = /\bGriffin[- ](and|&)[- ]Ford\b|\bMcGee\b|\bde Blij\b|\bBurgess\b(?! ?\))/i;
const SMART_RX = /growth boundary|mixes homes|walk of new rail|empty lots|building rights|bike lanes/, SPRAWL_RX = /one house on each large lot|highway exits|separate areas|sewer lines|huge parking lot|only by car/;
// pairs where another case's detail is true of this case in substance (recheck 2026-12-23)
const FAR_PAIRS = [[/few of the old tenants moved back/, /^Many renters have moved away/], [/factories have moved from the crowded center/, /^Residents live close to the factories/],
  [/many renters have moved away/, /^Most of the families who lived there were moved away/], [/forty family businesses closed/, /^(Most of the family-run markets have been priced out|The corner shops that served older residents closed)/]];
const HIDES_RX = /inside one tract|changed since the census before|missed or did not count|^Why some tracts/;
const stepOf = (p, k) => p.steps.find(s => s.key === k);
const right = s => s && s.options[s.correct];
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const num = s => Number(String(s).replace(/,/g, ''));
const rx = t => new RegExp('^' + t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+?') + '$');
function r2(vals, groups) { const m = vals.reduce((a, b) => a + b, 0) / vals.length, by = {}; vals.forEach((v, i) => { (by[groups[i]] = by[groups[i]] || []).push(v); });
  let tot = 0, res = 0; vals.forEach((v, i) => { const g = by[groups[i]], gm = g.reduce((a, b) => a + b, 0) / g.length; tot += (v - m) ** 2; res += (v - gm) ** 2; }); return tot ? 1 - res / tot : 0; }

export function recheck(p, c, w, errs) {
  const { model } = runtime('city-lab');
  const g = p.given || {}, text = plain(p.text);
  const need = (cond, msg) => { if (!cond) errs.push(`${w}: ${msg}`); };
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || [])])].join(' ');
  need(!/—/.test(all), 'an em dash in student text');
  need(!NOT_CED.test(all.replace(/\(Burgess\)|\(Hoyt\)|\(Harris and Ullman\)/g, '')), 'an author name the CED does not use for a model');
  need(p.ctx === c.id && p.topic === c.topic, 'problem context or topic does not match its context');
  if (p.type === 'rings') {
    const R = [0, ...g.radii], d = g.d; let ring = -1;
    for (let i = 0; i < 4; i++) if (d > R[i] && d < R[i + 1]) ring = i;
    need(ring >= 0, `the farm at ${d} km sits on a ring edge or off the plain (${g.radii})`);
    need(g.radii.every((x, i) => !i || x > g.radii[i - 1]), 'the radii are not increasing');
    need(JSON.stringify(p.figure.radii) === JSON.stringify(g.radii) && p.figure.d === d, 'the figure is not the plain asked about');
    if (ring >= 0) need(right(stepOf(p, 'ringAt')) === FARM_NAME[VT_ORDER[ring]], `ringAt key "${right(stepOf(p, 'ringAt'))}" is not ring ${ring + 1}`);
    const lab = stepOf(p, 'change').label, hit = Object.keys(EFFECT).filter(k => EFFECT[k][0].test(lab));
    need(hit.length === 1 && EFFECT[hit[0]][1].test(right(stepOf(p, 'change'))), `change key "${right(stepOf(p, 'change'))}" does not follow from "${lab}"`);
  } else if (p.type === 'bidrent') {
    const m = text.match(/bid \$([\d,.]+) at [^,]+, falling \$([\d,.]+) for every km away\. .+? bid \$([\d,.]+), falling \$([\d,.]+) a km/);
    need(m, 'the two lines are not printed');
    if (!m) return;
    const [A1, a1, A2, a2] = m.slice(1).map(num), d = g.d, b1 = A1 - a1 * d, b2 = A2 - a2 * d, x = (A1 - A2) / (a1 - a2);
    need(close(stepOf(p, 'bidU').cell.answer, b1) && close(stepOf(p, 'bidV').cell.answer, b2), 'a bid is not A - a x d');
    need(b1 > 0 && b2 > 0 && Math.abs(d - x) > 0.3, `at ${d} km a bid is not positive or the lines cross there (${x})`);
    need(right(stepOf(p, 'wins')) === (b1 > b2 ? g.u.name : g.v.name), 'wins key is not the higher bid');
  } else if (p.type === 'models') {
    const hit = Object.keys(SIG).filter(k => SIG[k].test(text));
    need(hit.length === 1 && hit[0] === g.model, `the description shows ${hit} for ${g.model}`);
    const Cm = model.CITY[g.model];
    need(right(stepOf(p, 'model')) === Cm.full, 'model key is wrong');
    need(right(stepOf(p, 'zone')) === Cm.zones[g.zone][1] && stepOf(p, 'zone').label.includes(Cm.zones[g.zone][0]), 'zone key is wrong');
    need(new Set(Cm.zones.map(z => z[1])).size === Cm.zones.length, 'two zones share an answer');
    need(right(stepOf(p, 'limit')) === Cm.limit, 'limit key is wrong');
  } else if (p.type === 'density') {
    const R = g.rows, a = R[0], z = R[R.length - 1], kinds = [];
    if (a.y2 < R[1].y2 && Math.abs(z.y2 / z.y1 - 1) <= 0.06) kinds.push('crater');
    if (a.y2 < a.y1 && z.y2 / z.y1 >= 1.25 && a.y2 >= R[1].y2) kinds.push('flatten');
    if (a.y2 > 1.2 * a.y1 && Math.abs(z.y2 / z.y1 - 1) <= 0.06 && a.y2 >= R[1].y2) kinds.push('recenter');
    need(kinds.length === 1 && kinds[0] === g.kind, `the rows show ${kinds} for ${g.kind}`);
    need(right(stepOf(p, 'trend')) === model.DCH[g.kind].t && right(stepOf(p, 'cause')) === model.DCH[g.kind].cause, 'trend or cause key is wrong');
    need(close(stepOf(p, 'read').cell.answer, R[g.at].y2), 'the reading is not the value in the row');
  } else if (p.type === 'tracts') {
    const V = g.values, cls = g.classes, A = g.A, TR = model.TR;
    need(V.length === 33 && TR.length === 33, 'not 33 tracts');
    need(cls.every(k => k.lo <= k.hi) && cls.every((k, i) => !i || k.lo === cls[i - 1].hi + model.TVARS[g.variable].step) && cls[0].lo <= Math.min(...V) && cls[3].hi >= Math.max(...V), 'the classes leave a gap or miss a value');
    const ac = cls.findIndex(k => V[A - 1] >= k.lo && V[A - 1] <= k.hi);
    need(right(stepOf(p, 'read')) === cls[ac].label, `read key "${right(stepOf(p, 'read'))}" is not ${cls[ac] && cls[ac].label}`);
    const rr = r2(V, TR.map(t => t.ring)), rs = r2(V.slice(1), TR.slice(1).map(t => t.sec));
    const pat = rr >= 0.85 ? 'rings' : rs >= 0.7 && rr < 0.5 ? 'sector' : rr < 0.6 && rs < 0.6 ? 'nuclei' : 'unclear';
    need(pat === g.pattern, `the values look like ${pat} (rings ${rr.toFixed(2)}, sectors ${rs.toFixed(2)}), the problem says ${g.pattern}`);
    need(right(stepOf(p, 'pattern')) === model.PATT[g.pattern], 'pattern key is wrong');
    const hs = stepOf(p, 'hides');
    need(HIDES_RX.test(right(hs)), `hides key "${right(hs)}" is something a tract map shows`);
    hs.options.forEach((o, i) => { if (i !== hs.correct) need(!HIDES_RX.test(o), `hides option "${o}" is also hidden`); });
    need(!(hs.options.some(o => /^Which tracts are higher$/.test(o)) && hs.options.some(o => /^Which tracts have higher/.test(o))) && hs.options.filter(o => /^Where each tract sits/.test(o)).length <= 1, 'two near duplicates offered together');
  } else if (p.type === 'growth') {
    const m = text.match(/expects ([\d,]+) more people.+? at ([\d,]+) people per km².+? at ([\d,]+) people per km²/);
    need(m, 'the plans are not printed');
    if (!m) return;
    const [G, Dl, Dh] = m.slice(1).map(num);
    need(close(stepOf(p, 'land').cell.answer, G / Dl), 'land is not people / density');
    need(close(stepOf(p, 'saved').cell.answer, G / Dl - G / Dh), 'saved is not the difference');
    const ps = stepOf(p, 'policy'), smart = /smart growth\?$/.test(ps.label), k = right(ps);
    need(smart ? SMART_RX.test(k) && !SPRAWL_RX.test(k) : SPRAWL_RX.test(k) && !SMART_RX.test(k), `policy key "${k}" is on the wrong list`);
    ps.options.forEach((o, i) => { if (i !== ps.correct) need(smart ? SPRAWL_RX.test(o) : SMART_RX.test(o), `policy option "${o}" is not from the other list`); });
  } else if (p.type === 'change') {
    let proc = null, sc = null;
    const real = model.PREAL.find(x => x.text === text);
    if (real) { proc = real.proc; sc = real; }
    else for (const k of model.PIDS) for (const t of model.banks.PT[k]) if (rx('Invented case. ' + t.t).test(text)) { proc = proc || k; sc = sc || t; }
    need(proc, 'the case is not a template or a real case');
    if (!proc) return;
    need(right(stepOf(p, 'process')) === model.PROC[proc].name, 'process key is wrong');
    if (!real) { const y = +(text.match(/\b(19|20)\d\d\b/) || [0])[0], yr = model.PROC[proc].years; need(y >= yr[0] && y <= yr[1], `year ${y} is outside ${proc}'s years ${yr}`); }
    // the gain or the cost: the asked one is the case's own; the case's other one and its plain fact are offered
    const bs = stepOf(p, 'both'), gain = /a gain for/.test(bs.label), sub = t => t.replace(/\{\w+\}/g, '.+?'), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    const want = new RegExp('^' + sub(cap(gain ? sc.g : sc.c).replace(/[.*+?^$()|[\]\\]/g, '\\$&')) + '$');
    need(want.test(right(bs)), `both key "${right(bs)}" is not the case's ${gain ? 'gain' : 'cost'}`);
    // the detail from another case shares no content word with this case, and never one of the pairs the recheck found
    const own = [sc.g, sc.c, sc.f].map(t => new RegExp('^' + sub(cap(t).replace(/[.*+?^$()|[\]\\]/g, '\\$&')) + '$'));
    const far = bs.options.filter(o => !own.some(x => x.test(o)));
    need(far.length === 1, `the step offers ${far.length} details from other cases`);
    for (const f of far) {
      const src = model.PIDS.filter(k => k !== proc).flatMap(k => model.banks.PT[k]).find(x => cap(x.g) === f || cap(x.c) === f);
      need(src, `"${f}" is from no other process's scene`);
      if (src) { const mine = model.contentWords(text), w = model.contentWords(src.t + ' ' + src.g + ' ' + src.c); need(!w.some(x => mine.includes(x)), `"${f}" comes from a scene that shares words with this case`); }
      for (const [cx, fx] of FAR_PAIRS) need(!(cx.test(text) && fx.test(f)), `"${f}" can be true of this case`);
    }
    need(real ? /\b(1[89]\d\d|20\d\d)s?\b/.test(text) : /Invented case\./.test(text), 'a real case with no date, or an invented one not labeled');
  } else if (p.type === 'central') {
    const m = text.match(/at least ([\d,]+) people.+? up to (\d+) km.+? about ([\d,]+) square km .+? with ([\d,]+) people per square km/);
    need(m, 'the numbers are not printed');
    if (!m) return;
    const [thr, range, area, dens] = m.slice(1).map(num), people = area * dens;
    need(Math.abs(area - Math.PI * range * range) < 1, 'the area is not the circle the range draws');
    need(close(stepOf(p, 'people').cell.answer, people), 'people key is not area x density');
    need(right(stepOf(p, 'open')).startsWith(people >= thr ? 'Yes' : 'No'), 'open key is wrong');
    const big = /largest/.test(stepOf(p, 'order').label);
    const os = stepOf(p, 'order');
    need(right(os) === (big ? 'A heart surgery unit' : 'A neighborhood bakery'), 'order key is wrong');
    need(!os.options.includes(big ? 'A dealership selling new cars' : 'A roadside gas station'), `a second ${big ? 'high' : 'low'}-order good is offered beside the key`);
  } else if (p.type === 'ranksize') {
    const cs = g.cities, primate = cs[0] > 3 * cs[1];
    need(primate === g.primate, 'primate does not match the table');
    need(close(stepOf(p, 'expected').cell.answer, g.P1 / g.rank / 1e6), 'expected key is not largest / rank');
    need(right(stepOf(p, 'pattern')).includes(primate ? 'primate' : 'rank-size rule'), 'pattern key is wrong');
  } else errs.push(`${w}: unknown type ${p.type}`);
}

export function check(data, map) {
  const errs = [];
  frame(data, 'city-lab', 'simulator', map, errs);
  const { model } = runtime('city-lab');
  if (!model) { errs.push('no model registered (ApHugMath.cityLab)'); return errs; }
  if (model.stub) return errs;
  for (const c of data.contexts || []) for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`);
  for (const k of ['intro', 'howItWorks']) if (/—/.test(data[k] || '')) errs.push(`${k}: an em dash`);
  const vt = model.rings(model.FARM).map(b => b.id), tw = model.rings(model.TOWN).map(b => b.id);
  if (vt.join() !== VT_ORDER.join()) errs.push(`von Thünen's rings come out ${vt}, not ${VT_ORDER}`);
  if (tw.join() !== TOWN_ORDER.join()) errs.push(`the city's bands come out ${tw}, not ${TOWN_ORDER}`);
  // Explore: the city spreads and the gradient flattens as travel gets cheaper
  const eras = model.ERAS.map(e => model.city(e.year));
  eras.forEach((e, i) => { if (e.bands.map(b => b.id).join() !== 'core,flats,houses') errs.push(`era ${e.year}: bands ${e.bands.map(b => b.id)}`); if (i && !(e.edge > eras[i - 1].edge && e.b < eras[i - 1].b)) errs.push(`era ${e.year}: the city does not spread or the gradient does not flatten`); });
  for (const k of model.CITY_IDS) if (NOT_CED.test(JSON.stringify(model.CITY[k]).replace(/\(Burgess\)|\(Hoyt\)|\(Harris and Ullman\)/g, ''))) errs.push(`model ${k}: an author the CED does not name`);
  for (const x of model.PREAL) if (!/\b(1[89]\d\d|20\d\d)s?\b/.test(x.text)) errs.push(`real case ${x.proc}: no year`);
  sweep(data, errs, (r, c, t) => model.generate(r, c, t), (p, c, w) => recheck(p, c, w, errs), c => c.types || TYPES);
  return errs;
}
