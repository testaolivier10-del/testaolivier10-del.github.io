/* Mobility Ladder Lab model: SgyMath.mobilityLadderLab (docs/tools-v2-mobility-ladder-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/sociology-tool-checks/mobility-ladder-lab.mjs) and the test run this code.

   Five landings (fifths of the income line, poorest first). A country: m[start][landing] = percent of the children from that landing who
   end up on each landing. US is Table II of Chetty, Hendren, Kline and Saez 2014 (children born 1980 to 1982, their family income in 2011
   and 2012 against their parents' in 1996 to 2000), copied from the page of the paper. Every income (INC, one for each landing) is invented.
     income(j, g, top, inc)   dollars on landing j after g percent of growth: shared alike, or (top, only if g > 0) all of it on the top landing
     hundred(row) -> whole children, 100 in all
     tally(row, s, g, top, inc) -> { n, up, stay, down, more, same, less }   up: higher in line; more: earns more than the parents
   Two kinds of jobs: P of 100 parents have an office job, J of 100 children, and E pairs trade places.
     jobs(P, J, E) -> { S, grow, up, down }   S: moves that the change in jobs forces (structural); E up and E down: exchange
     line...(…)   the sentences under the picture      generate(r, type), check(p, answer)   Test yourself. Types: TYPES. */
(function(G){
  'use strict';
  var M = G.SgyMath;
  if(!M) return;
  var LO = -40, HI = 50, STEP = 10, P0 = 40, JLO = 20, JHI = 80, EMAX = 15;
  var INC = [32000, 45000, 60000, 85000, 130000], FIFTH = ['lowest fifth', 'second fifth', 'middle fifth', 'fourth fifth', 'highest fifth'];
  var US = [[33.7, 28.0, 18.4, 12.3, 7.5], [24.2, 24.2, 21.7, 17.6, 12.3], [17.8, 19.8, 22.1, 22.0, 18.3], [13.4, 16.0, 20.9, 24.4, 25.4], [10.9, 11.9, 17.0, 23.6, 36.5]];
  var OWN = [[36, 26, 18, 12, 8], [25, 25, 22, 17, 11], [18, 22, 24, 21, 15], [13, 16, 20, 27, 24], [8, 11, 16, 23, 42]];
  var SAME = [0, 1, 2, 3, 4].map(function(i){ return [0, 1, 2, 3, 4].map(function(j){ return i === j ? 100 : 0; }); }), EVEN = SAME.map(function(){ return [20, 20, 20, 20, 20]; });
  var PLACES = [
    { id: 'us', chip: 'United States, born 1980 to 1982', m: US, g: 0, real: true },
    { id: 'rise', chip: 'All incomes rise, nobody passes', m: SAME, g: 40 },
    { id: 'even', chip: 'An even chance for every child', m: EVEN, g: 0 },
    { id: 'fall', chip: 'Hard times: all incomes fall', m: OWN, g: -40 }
  ];
  function income(j, g, top, inc){ inc = inc || INC; if(top && g > 0) return Math.round(inc[j] + (j === 4 ? inc.reduce(function(a, b){ return a + b; }, 0) * g / 100 : 0)); return Math.round(inc[j] * (100 + g) / 100); }
  function hundred(row){ var tot = row.reduce(function(a, b){ return a + b; }, 0), f = row.map(function(q, i){ var v = q / tot * 100; return { i: i, n: Math.floor(v + 1e-9), r: v - Math.floor(v + 1e-9) }; }), left = 100 - f.reduce(function(a, q){ return a + q.n; }, 0); f.slice().sort(function(a, b){ return b.r - a.r; }).slice(0, left).forEach(function(q){ q.n++; }); return f.map(function(q){ return q.n; }); }
  function tally(row, s, g, top, inc){
    var n = hundred(row), par = (inc || INC)[s], t = { n: n, up: 0, stay: n[s], down: 0, more: 0, same: 0, less: 0 };
    n.forEach(function(c, j){ var y = income(j, g, top, inc); if(j > s) t.up += c; if(j < s) t.down += c; if(y > par) t.more += c; else if(y < par) t.less += c; else t.same += c; }); return t;
  }
  function jobs(P, J, E){ var S = Math.abs(J - P), grow = J > P; return { S: S, grow: grow, up: (grow ? S : 0) + E, down: (grow ? 0 : S) + E }; }

  /* ---- words */
  function th(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function usd(v){ return '$' + th(v); }
  function num(v, d){ return M.fixed(v, d == null ? 1 : d).replace(/\.0+$/, '').replace('-', '−'); }
  function gr(g){ return g > 0 ? '+' + g + '%' : g < 0 ? '−' + -g + '%' : 'no change'; }
  function plain(t){ return t.replace(/\[\[[a-z]+\|([^\]]+)\]\]/g, '$1'); }
  function verb(n, one, many){ return n === 1 ? one : many; }
  function lineStairs(c, s, g, top){
    var t = tally(c.m[s], s, g, top), n = t.n, o = '100 children started in the ' + FIFTH[s] + '. ', up = '[[r|' + (t.up || 'None') + ' ' + verb(t.up || 1, 'stands', 'stand') + ' higher]] in line than their parents did', more = '[[a|' + (t.more || 'none') + ' ' + verb(t.more || 1, 'earns', 'earn') + ' more]]';
    if(g === 0){
      if(s === 4) return o + 'Nobody can stand higher than that: ' + n[4] + ' stayed' + (t.down ? ' and ' + t.down + ' stand lower.' : '.') + (c.id === 'rise' ? '' : c.id === 'even' ? ' Being born at the top gave them no head start.' : ' If birth did not matter, 20 would have stayed.');
      if(!t.up) return o + 'All of them stand where their parents stood, and with no growth they earn the same.';
      return o + up + ', and with no growth the same ' + t.up + ' [[a|earn more]].' + (s === 0 ? c.id === 'even' ? ' 20 of them reached the highest fifth: here birth does not matter.' : ' ' + n[4] + ' reached the highest fifth. If birth did not matter, 20 would.' : '');
    }
    o += (s === 4 ? 'None can stand [[r|higher]]' : up) + ((s === 4 || !t.up) && t.more ? ', but ' : t.up && !t.more ? ', but ' : ', and ') + more + '. ';
    if(g > 0 && top) return o + (s === 4 ? 'All of the growth went to the top landing, so those who stayed there got it.' : 'All of the growth went to the top landing, so only those who got there gained from it.');
    if(g > 0){ var f = 0; n.forEach(function(q, j){ if(j < s && income(j, g) > INC[s]) f += q; }); return o + (f ? f + ' of them even earn more on a lower landing, because the whole ground rose.' : 'The ' + n[s] + ' who stayed in place passed nobody: the ground rose under them.'); }
    var b = t.up - t.more; return o + (b > 0 ? b + ' climbed and still earn less than their parents, because the whole ground sank.' : t.up ? 'Those who climbed far enough still gained, though the whole ground sank.' : 'The whole ground sank, so staying in place means less money.');
  }
  function lineJobs(J, E){
    var q = jobs(P0, J, E), t = E ? ' [[x|' + E + ' more moved up because ' + E + ' moved down]]: they traded places.' : '';
    if(!q.S) return E ? 'There are as many office jobs as before. So each of the [[x|' + E + ' moves up]] needed a move down: they traded places.' : 'There are 40 office jobs, as many as the parents had, and every child has the same kind of job. Drag the edge of the office hill.';
    if(q.grow) return '[[s|' + q.S + ' new office jobs]] had to be filled, so ' + q.S + ' children moved up and nobody had to move down for it.' + (E ? t : ' That is structural mobility.');
    return '[[s|' + q.S + ' office jobs are gone]], so ' + q.S + ' children of office workers had to move down.' + (E ? ' [[x|' + E + ' more moved down and ' + E + ' moved up]]: they traded places.' : ' There is no longer room up there for all 40.');
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'both', label: 'Absolute or relative?' }, { value: 'share', label: 'Work out the chances' }, { value: 'make', label: 'Move the ground' }, { value: 'table', label: 'Read a mobility table' }, { value: 'source', label: 'New jobs or traded places?' }, { value: 'life', label: 'Whose move, and which way?' }];
  var TOPIC = 'social-mobility', LAND = ['Norland', 'Estavia', 'Merrow', 'Tavia', 'Oland', 'Kestria', 'Varna Bay', 'Lindmark'];
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function slips(key, list, tol){ var seen = {}; return list.filter(function(m){ var v = Math.round(m.value * 100); if(!isFinite(m.value) || m.value < 0 || Math.abs(m.value - key) <= 2 * tol + 0.05 || seen[v]) return false; seen[v] = 1; return true; }); }
  function country(r){ // an invented country: how strongly birth counts, and five incomes
    var a = 0.15 + r() * 0.75, m, k, i, j; m = [0, 1, 2, 3, 4].map(function(i){ return [0, 1, 2, 3, 4].map(function(j){ return Math.exp(-a * Math.abs(i - j)) * (0.85 + 0.3 * r()); }); });
    for(k = 0; k < 60; k++){ for(i = 0; i < 5; i++){ var s = m[i].reduce(function(p, q){ return p + q; }, 0); for(j = 0; j < 5; j++) m[i][j] /= s; } for(j = 0; j < 5; j++){ var c = 0; for(i = 0; i < 5; i++) c += m[i][j]; for(i = 0; i < 5; i++) m[i][j] /= c; } }
    var inc = [int(r, 22, 36) * 1000]; for(i = 1; i < 5; i++) inc.push(Math.round(inc[i - 1] * (1.22 + r() * (i === 4 ? 0.5 : 0.28)) / 1000) * 1000);
    return { name: r.pick(LAND), m: m.map(hundred), inc: inc };
  }
  var LV = [['a dishwasher', 'a cleaner', 'a farm worker', 'a parking attendant'], ['a bus driver', 'a cook', 'a store clerk', 'a truck driver'], ['an electrician', 'a plumber', 'an office clerk', 'a police officer'], ['a teacher', 'an accountant', 'a nurse', 'an engineer'], ['a surgeon', 'a judge', 'the director of a large company', 'a university president']];
  var KIDS = ['daughter', 'son'], LAB = FIFTH;

  var GEN = {
    both: function(r){
      for(;;){
        var c = country(r), s = int(r, 0, 4), e = clampi(s + r.pick([-2, -1, -1, 0, 0, 1, 1, 2])), g = r.pick([-40, -30, -20, -10, 10, 20, 30, 40, 50]), yp = c.inc[s], yc = income(e, g, false, c.inc); if(Math.abs(yc - yp) < 1500) continue;
        var a = yc > yp ? 'up' : 'down', b = e > s ? 'up' : e < s ? 'down' : 'same'; if(a === b && r() < 0.55) continue; // the odd ones teach more
        var kid = r.pick(KIDS), ob = b === 'same' ? r.pick(['up', 'down']) : b === 'up' ? 'down' : 'up', oa = a === 'up' ? 'down' : 'up', W = { up: 'up', down: 'down', same: 'no change' }, key = function(x, y){ return x + '-' + y; }, txt = function(x, y){ return 'Absolute mobility: ' + W[x] + '. Relative mobility: ' + W[y] + '.'; }, whys = {};
        var pos = b === 'same' ? 'the same place in line' : 'from the ' + FIFTH[s] + ' to the ' + FIFTH[e];
        whys[key(oa, b)] = 'Look at the money again: ' + usd(yp) + ', then ' + usd(yc) + '.'; whys[key(a, ob)] = b === 'same' ? 'Look at the place in line again: it is the same fifth as the parents’.' : 'Look at the place in line again: ' + pos + '.'; whys[key(oa, ob)] = b === 'same' || a !== b ? 'Absolute is about money, relative about the place in line. You may have swapped the two.' : 'Both went the other way.';
        return base('both', { pic: 'one', inc: c.inc, s: s, e: e, g: g, parent: yp, child: yc, answer: key(a, b), key: key(a, b), practice: '1', level: 'apply', diff: a === b ? 1 : 2,
          text: 'In ' + c.name + ' a couple stood in the ' + FIFTH[s] + ' and earned ' + usd(yp) + '. Their grown ' + kid + ' stands in the ' + FIFTH[e] + ' and earns ' + usd(yc) + ', in the same prices. Which way did the ' + kid + ' move?', todo: 'Take money and place in line one at a time.',
          options: M.shuffle(r, [[a, b], [oa, b], [a, ob], [oa, ob]].map(function(q){ return { key: key(q[0], q[1]), t: txt(q[0], q[1]) }; })), whys: whys,
          hints: ['Absolute: more or less money than the parents? Relative: further up or down the line?', 'Money: ' + usd(yp) + ' then, ' + usd(yc) + ' now. That settles the first half.'],
          solution: ['Money: ' + usd(yc) + ' is ' + (a === 'up' ? 'more' : 'less') + ' than ' + usd(yp) + ', so absolute mobility is ' + (a === 'up' ? 'upward' : 'downward') + '.', 'Place: ' + pos + (b === 'same' ? ', so there is no relative mobility.' : ', so relative mobility is ' + (b === 'up' ? 'upward' : 'downward') + '.'), a !== b ? g > 0 ? 'Incomes rose for everyone, so money and place can part.' : 'Incomes fell for everyone, so money and place can part.' : 'Here both point the same way. They need not.'] });
      }
    },
    share: function(r){
      for(;;){
        var c = country(r), ask = r.pick(['top', 'higher', 'even', 'times', 'lower']), N = r.pick([200, 300, 400, 500, 600, 800, 900]), s = ask === 'top' ? int(r, 0, 2) : ask === 'even' ? int(r, 0, 4) : ask === 'times' ? 0 : ask === 'higher' ? int(r, 0, 3) : int(r, 1, 4), row = c.m[s], cnt = row.map(function(p){ return p * N / 100; }), key, tol = 0.6, unit = 'percent', q, sl, hi, so, rows, from = 'the ' + FIFTH[s], j, up = 0, dn = 0;
        for(j = 0; j < 5; j++){ if(j > s) up += cnt[j]; if(j < s) dn += cnt[j]; } if(cnt.some(function(v){ return v % 1; })) continue;
        rows = cnt.map(function(x, i){ return [LAB[i], x]; });
        if(ask === 'top'){ key = row[4]; q = 'A study in ' + c.name + ' followed ' + N + ' children from ' + from + '. What percent of them reached the highest fifth?'; sl = [{ value: cnt[4], why: 'That is how many. Put it over all ' + N + ' children.' }, { value: Math.round(cnt[4] / cnt[s] * 1000) / 10, why: 'Divide by all ' + N + ' children, not by those who stayed.' }, { value: 100 * up / N, why: 'That is everyone who climbed. Only the last row is asked.' }]; hi = ['Take the last row.', cnt[4] + ' of ' + N + '.']; so = [cnt[4] + ' / ' + N + ' = ' + key + '%.', 'If birth did not matter, it would be 20%, since every fifth holds a fifth of the people.']; }
        else if(ask === 'higher' || ask === 'lower'){ var A = ask === 'higher', v = A ? up : dn; key = 100 * v / N; q = 'A study in ' + c.name + ' followed ' + N + ' children from ' + from + '. What percent of them now stand ' + ask + ' in line than their parents did?'; sl = [{ value: v, why: 'That is how many. Put it over all ' + N + ' children.' }, { value: key + row[s], why: 'You counted those who stayed in the ' + FIFTH[s] + '.' }, { value: 100 - key, why: 'Those are all the others.' }, { value: 100 - key - row[s], why: 'That is the other direction.' }, { value: A ? row[4] : row[0], why: 'You took only the last landing. Every landing ' + (A ? 'above' : 'below') + ' the start counts.' }]; hi = ['Which rows are ' + ask + ' than the ' + FIFTH[s] + '?', (cnt.filter(function(x, i){ return A ? i > s : i < s; }).length > 1 ? cnt.filter(function(x, i){ return A ? i > s : i < s; }).join(' + ') + ' = ' + v + '.' : 'Only one row: ' + v + ' children.')]; so = [cnt.filter(function(x, i){ return A ? i > s : i < s; }).length > 1 ? cnt.filter(function(x, i){ return A ? i > s : i < s; }).join(' + ') + ' = ' + v + ' children.' : 'Only the ' + FIFTH[A ? 4 : 0] + ' is ' + ask + ': ' + v + ' children.', v + ' / ' + N + ' = ' + num(key) + '%.']; }
        else if(ask === 'even'){ j = r.pick([0, 1, 2, 3, 4]); key = N / 5; unit = 'children'; tol = 0.5; q = 'A study in ' + c.name + ' followed ' + N + ' children from ' + from + '. How many of them would now be in the ' + FIFTH[j] + ' if birth did not matter at all?'; sl = [{ value: 20, why: 'That is the percent. How many children is it?' }, { value: cnt[j], why: 'That is how many there are. Birth does matter in ' + c.name + '.' }, { value: N / 4, why: 'There are five landings, and a child can also stay.' }]; hi = ['Without any effect of birth all five landings are equally likely.', 'One fifth of ' + N + '.']; so = [N + ' / 5 = ' + key + ' children.', 'There were ' + cnt[j] + '. The gap shows how much birth counts.']; if(cnt[j] === key) continue; }
        else { var hiR = c.m[4], cn2 = hiR.map(function(p){ return p * N / 100; }); key = hiR[4] / row[4]; if(key < 1.5 || Math.abs(key * 2 - Math.round(key * 2)) > 1e-9) continue; unit = 'times'; tol = 0.06; if(cn2.some(function(x){ return x % 1; })) continue; rows = cnt.map(function(x, i){ return [LAB[i], x, cn2[i]]; }); q = 'A study in ' + c.name + ' followed ' + N + ' children from the lowest and ' + N + ' from the highest fifth. How many times as likely was a child from the highest fifth to end up there as a child from the lowest?'; sl = [{ value: hiR[4] - row[4], why: 'You subtracted. “How many times” asks for a division.' }, { value: Math.round(row[4] / hiR[4] * 100) / 100, why: 'The other way round: the larger one on top.' }, { value: hiR[4] / hiR[0], why: 'Compare the two columns, both in the last row.' }]; hi = ['Both columns, last row.', cn2[4] + ' of ' + N + ' against ' + cnt[4] + ' of ' + N + '.']; so = [cn2[4] + ' / ' + cnt[4] + ' = ' + num(key) + ' times.', 'If birth did not matter, it would be 1.']; }
        return base('share', { pic: 'share', inc: c.inc, m: c.m, s: s, N: N, ask: ask, at: ask === 'even' ? j : 4, table: { cols: ask === 'times' ? ['They now stand in the', 'From the lowest', 'From the highest'] : ['They now stand in the', 'Children from ' + from], rows: rows, cap: N + (ask === 'times' ? ' children from each, as adults (invented)' : ' children, as adults (invented)') }, key: key, tol: tol, unit: unit, practice: '4', level: 'apply', diff: ask === 'times' ? 3 : 2, text: q, todo: unit === 'children' ? 'Type a number of children.' : 'Use the table.', slips: slips(key, sl, tol), hints: hi, solution: so });
      }
    },
    make: function(r){
      for(;;){
        var c = country(r), goal = r.pick(['count', 'count', 'count', 'fallen', 'climbed']), s = goal === 'fallen' ? int(r, 1, 4) : goal === 'climbed' ? int(r, 0, 3) : int(r, 0, 4), G0 = [], g, row = c.m[s], T = 0, par = c.inc[s], ok, start, q, so, hi, near = false;
        for(g = LO; g <= HI; g += STEP){ G0.push(g); c.inc.forEach(function(v, j){ var y = income(j, g, false, c.inc); if(j !== s && y === par) near = true; }); } if(near) continue;
        if(goal === 'count'){ var t0 = tally(row, s, 0, false, c.inc), g1 = r.pick(G0.filter(function(x){ return x !== 0; })); T = tally(row, s, g1, false, c.inc).more; ok = G0.filter(function(x){ return tally(row, s, x, false, c.inc).more === T; }); start = 0; if(T === t0.more || ok.length > 4) continue; q = 'In ' + c.name + ' 100 children start in the ' + FIFTH[s] + '. Move everyone’s income until ' + (T ? 'exactly ' + T + ' of them ' + verb(T, 'earns', 'earn') : 'none of them earns') + ' more than their parents.'; hi = ['Raise the ground to lift more landings above the gold line, lower it to sink some.', 'You need landings with ' + T + ' children together above the line.']; so = ['At ' + ok.map(gr).join(' or ') + ' the landings above the gold line hold ' + T + ' children.', 'Their places in line did not change: ' + t0.up + ' stand higher than their parents all the time.']; }
        else { var j = goal === 'fallen' ? s - 1 : s + 1, A = goal === 'fallen'; ok = G0.filter(function(x){ var y = income(j, x, false, c.inc); return A ? y > par : y < par; }); start = 0; if(!ok.length) continue; q = 'In ' + c.name + ' 100 children start in the ' + FIFTH[s] + '. Move everyone’s income so that those who ' + (A ? 'fell to' : 'climbed to') + ' the ' + FIFTH[j] + ' earn ' + (A ? 'more' : 'less') + ' than their parents.'; hi = [A ? 'The landing below has to come out above the gold line.' : 'The landing above has to sink below the gold line.', 'Parents: ' + usd(par) + '. That landing with no change: ' + usd(c.inc[j]) + '.']; var b = A ? ok[0] : ok[ok.length - 1]; so = ['At ' + gr(b) + ' the ' + FIFTH[j] + ' earns ' + usd(income(j, b, false, c.inc)) + ', ' + (A ? 'more' : 'less') + ' than the ' + usd(par) + ' of the parents.', A ? 'Down in line, and still more money: relative and absolute mobility point different ways.' : 'Up in line, and still less money: relative and absolute mobility point different ways.']; T = j; }
        return base('make', { pic: 'make', inc: c.inc, m: c.m, s: s, goal: goal, T: T, g0: start, ok: ok, key: ok[0], practice: '2', level: 'analyze', diff: goal === 'count' ? 2 : 3, text: q, todo: 'Drag the knob on the picture, then check.', hints: hi, solution: so });
      }
    },
    table: function(r){
      for(;;){
        var P = int(r, 20, 60), J = int(r, 20, 70), E = int(r, 4, 18), q = jobs(P, J, E), mm = 100 - P - q.up, oo = P - q.down, ask = r.pick(['out', 'in', 'outdown', 'indown', 'stay']); if(mm < 5 || oo < 3 || J === P) continue; var land = r.pick(LAND), key, qn, sl, hi, so, up = q.up, dn = q.down, D, x;
        var pc = function(a, b){ return Math.round(1000 * a / b) / 10; };
        if(ask === 'stay'){ x = mm + oo; D = 100; key = x; qn = 'What percent of all children in the table have the same kind of job as their parents?'; sl = [{ value: up + dn, why: 'Those are the ones who moved.' }, { value: mm, why: 'You counted only one of the two groups that stayed.' }, { value: oo, why: 'You counted only one of the two groups that stayed.' }]; hi = ['Two cells hold children with the same kind of job as their parents.', mm + ' + ' + oo + '.']; so = [mm + ' + ' + oo + ' = ' + key + ' of 100 children.']; }
        else {
          var K = { out: [up, 100 - P, J, 'Of the children whose parents had a manual job, what percent have an office job?', 'Start from the row of the manual parents.', 'the row'], 'in': [up, J, 100 - P, 'Of the children who have an office job, what percent come from a manual home?', 'Start from the column of the office jobs.', 'the column'], outdown: [dn, P, 100 - J, 'Of the children whose parents had an office job, what percent have a manual job?', 'Start from the row of the office parents.', 'the row'], indown: [dn, 100 - J, P, 'Of the children who have a manual job, what percent come from an office home?', 'Start from the column of the manual jobs.', 'the column'] }[ask];
          x = K[0]; D = K[1]; key = pc(x, D); qn = K[3]; sl = [{ value: pc(x, K[2]), why: 'Right cell, wrong group below the line. The words after “of” name the group: ' + K[5] + ' with ' + D + ' children.' }, { value: x, why: 'That is ' + x + ' percent of all 100. The question starts from only ' + D + ' of them.' }, { value: 100 - key, why: 'Those are the others in ' + K[5] + '.' }]; hi = [K[4], x + ' of ' + D + '.']; so = [x + ' / ' + D + ' = ' + num(key) + '%.', 'From the other side it is ' + x + ' / ' + K[2] + ' = ' + num(pc(x, K[2])) + '%. Same children, another question.']; if(D === K[2]) continue;
        }
        return base('table', { pic: 'jobs', P: P, J: J, E: E, ask: ask, key: key, tol: 0.6, unit: 'percent', practice: '4', level: 'apply', diff: ask === 'stay' ? 1 : 2, table: { cols: ['Parents', 'Child: manual', 'Child: office', 'All'], rows: [['Manual', mm, up, 100 - P], ['Office', dn, oo, P], ['All', 100 - J, J, 100]], cap: 'A hundred families in ' + land + ' (invented)' }, text: qn, todo: 'A whole percent is fine.', slips: slips(key, sl, 0.6), hints: hi, solution: so });
      }
    },
    source: function(r){
      for(;;){
        var P = int(r, 15, 60), J = int(r, 15, 75), E = int(r, 2, 20), q = jobs(P, J, E); if(q.S < 4 || 100 - P < q.up + 2 || P < q.down + 2 || q.S === E) continue; var land = r.pick(LAND), W = q.grow ? 'up' : 'down', O = q.grow ? 'down' : 'up', big = q.grow ? q.up : q.down, ask = r.pick(['struct', 'exch', 'other', 'all']), key, qn, sl, hi, so;
        var head = 'In ' + land + ' ' + P + ' of 100 parents had an office job. Of their 100 children ' + J + ' have one. ';
        if(ask === 'struct'){ key = q.S; qn = head + big + ' children moved ' + W + ' and ' + E + ' moved ' + O + '. How many of the moves ' + W + ' come from the change in jobs alone (structural mobility)?'; sl = [{ value: big, why: 'Some of those moves were trades: a move ' + W + ' matched by a move ' + O + '.' }, { value: E, why: 'Those are the trades. How many places were ' + (q.grow ? 'new' : 'lost') + '?' }, { value: J, why: 'That is how many office jobs there are now. How many ' + (q.grow ? 'more' : 'fewer') + ' than before?' }, { value: big + E, why: 'That is every move, up and down.' }]; hi = ['Compare the number of office jobs then and now.', 'From ' + P + ' to ' + J + '.']; so = ['Office jobs: ' + P + ' then, ' + J + ' now, so ' + q.S + (q.grow ? ' new places had to be filled.' : ' places were gone.'), 'Check with the moves: ' + big + ' − ' + E + ' = ' + q.S + '.']; }
        else if(ask === 'exch'){ key = 2 * E; qn = head + big + ' children moved ' + W + ' and ' + E + ' moved ' + O + '. How many moves, up and down together, were people trading places (exchange mobility)?'; sl = [{ value: E, why: 'Each trade has two moves, one up and one down. Count both.' }, { value: q.S, why: 'Those moves come from the change in jobs.' }, { value: big + E, why: 'That is every move. Take away those that the change in jobs forced.' }]; hi = ['A trade is one move up and one move down.', E + ' moved ' + O + ', so ' + E + ' of the moves ' + W + ' match them.']; so = [E + ' down-and-up pairs: 2 × ' + E + ' = ' + key + ' moves.', 'The other ' + q.S + ' moves ' + W + ' come from the change in jobs.']; so[0] = E + ' pairs of one move up and one move down: 2 × ' + E + ' = ' + key + ' moves.'; }
        else if(ask === 'other'){ key = E; qn = head + big + ' children moved ' + W + '. How many must have moved ' + O + '?'; sl = [{ value: q.S, why: 'That is by how much the office jobs changed. Take it away from the moves ' + W + '.' }, { value: big, why: 'Then the number of office jobs would not have changed.' }, { value: big + q.S, why: 'You added. The change in jobs explains a part of the moves ' + W + '.' }]; hi = ['The change in jobs explains ' + q.S + ' moves ' + W + '.', 'The rest of the ' + big + ' needed someone to go the other way.']; so = ['The change in jobs: ' + Math.max(P, J) + ' − ' + Math.min(P, J) + ' = ' + q.S + '.', big + ' − ' + q.S + ' = ' + E + ' moved ' + O + '.']; }
        else { key = q.S + 2 * E; qn = head + E + ' moved ' + O + '. How many children moved in all, up and down together?'; sl = [{ value: q.S + E, why: 'That is how many moved ' + W + '. Add those who moved ' + O + '.' }, { value: q.S, why: 'That many moves come from the change in jobs. The trades come on top.' }, { value: 2 * E, why: 'Those are the trades. The change in jobs comes on top.' }]; hi = ['The change in jobs forced ' + q.S + ' moves ' + W + '.', 'Each of the ' + E + ' moves ' + O + ' made room for one more move ' + W + '.']; so = ['Moved ' + W + ': ' + q.S + ' + ' + E + ' = ' + big + '. Moved ' + O + ': ' + E + '.', 'In all: ' + big + ' + ' + E + ' = ' + key + '.']; }
        return base('source', { pic: 'jobs', P: P, J: J, E: E, ask: ask, key: key, tol: 0.4, unit: 'children', practice: '4', level: 'apply', diff: ask === 'struct' ? 2 : 3, text: qn, todo: 'Type a number.', slips: slips(key, sl, 0.4), hints: hi, solution: so });
      }
    },
    life: function(r){
      var inter = r() < 0.5, d = r.pick(['up', 'down', 'side']), a, b, x, y; do { a = int(r, 0, 4); b = d === 'side' ? a : int(r, 0, 4); } while(d === 'up' ? b < a + 2 || b > a + 3 : d === 'down' ? b > a - 2 || b < a - 3 || !inter && a > 3 : !inter && a > 3); // a move of two or three levels is never in doubt
      x = r.pick(LV[a]); do { y = r.pick(LV[b]); } while(y === x); var age = a > 2 ? int(r, 28, 36) : int(r, 19, 27), age2 = int(r, 41, 60), kid = r.pick(KIDS), par = r.pick(['mother', 'father']), t = inter ? r.pick(['A ' + par + ' was ' + x + ' for thirty years. The ' + kid + ' is ' + y, 'The ' + kid + ' of ' + x + ' became ' + y]) : r.pick(['At ' + age + ' she was ' + x + '. At ' + age2 + ' she is ' + y, 'At ' + age + ' he was ' + x + '. At ' + age2 + ' he is ' + y]);
      t += d === 'side' ? inter ? ', with about the same pay and respect as the ' + (/^A mother/.test(t) ? 'mother' : /^A father/.test(t) ? 'father' : 'parent') + ' had.' : ', with about the same pay and respect as before.' : '.';
      var W = { up: 'upward', down: 'downward', side: 'horizontal' }, od = d === 'side' ? r.pick(['up', 'down']) : r() < 0.6 ? (d === 'up' ? 'down' : 'up') : 'side', K = function(i, q){ return (i ? 'inter' : 'intra') + '-' + q; }, L = function(i, q){ return (i ? 'Between generations' : 'Within one life') + ', ' + W[q]; }, whys = {}, wr = d === 'side' ? 'The new job is on about the same level.' : 'Compare the two jobs: which one brings more pay and respect?', wi = inter ? 'Two people are compared here, a parent and a grown child.' : 'It is one person at two ages.'; whys[K(inter, od)] = wr; whys[K(!inter, d)] = wi; whys[K(!inter, od)] = wi + ' ' + wr;
      return base('life', { pic: 'life', s: a, e: b, inter: inter, from: x, to: y, age: age, age2: age2, answer: K(inter, d), key: K(inter, d), practice: '1', level: 'recall', diff: 1, text: t + ' What kind of mobility is this?', todo: 'First: who is compared with whom?',
        options: M.shuffle(r, [[inter, d], [inter, od], [!inter, d], [!inter, od]].map(function(q){ return { key: K(q[0], q[1]), t: L(q[0], q[1]) }; })), whys: whys, hints: ['Is it one person at two ages, or a parent and a child?', wi + ' Now compare the two jobs.'], solution: [inter ? 'A parent and a child are compared: intergenerational mobility.' : 'One person is followed through life: intragenerational mobility.', d === 'side' ? 'The level stays about the same, so the move is horizontal.' : 'By pay and respect, surveys rank the second job ' + (d === 'up' ? 'higher' : 'lower') + ', so the move is ' + W[d] + '.'] });
    }
  };
  function clampi(v){ return Math.max(0, Math.min(4, v)); }
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/^about\s+|^~/, ''); s = s.replace(/\s*(percent|pct|%|times|x|children|people|moves|as likely|\s)+$/, ''); var f = /^(\d+(?:\.\d+)?)\s*(?:\/|of|out of)\s*(\d+(?:\.\d+)?)$/.exec(s); if(f && +f[2]) return +f[1] / +f[2] * 100; s = s.replace(/\s+/g, '').replace(',', '.'); if(!s) return null; return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.type === 'make'){ var g = +a; if(p.ok.indexOf(g) >= 0) return { ok: true, why: [] }; if(p.goal === 'count'){ var t = tally(p.m[p.s], p.s, g, false, p.inc); return { ok: false, why: ['Now ' + t.more + ' of them ' + verb(t.more, 'earns', 'earn') + ' more than their parents. You need ' + (p.T || 'none') + ', so ' + (t.more < p.T ? 'raise' : 'lower') + ' the ground.'] }; } var y = income(p.T, g, false, p.inc); return { ok: false, why: ['Now the ' + FIFTH[p.T] + ' earns ' + usd(y) + ' and the parents had ' + usd(p.inc[p.s]) + '. ' + (p.goal === 'fallen' ? 'Raise the ground more.' : 'Lower the ground more.')] }; }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 35.'] };
    if(Math.abs(x - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(m.value - x) <= (p.unit === 'percent' ? 0.55 : 0.06); })[0];
    return { ok: false, why: [s ? s.why : { share: 'Not yet. Find the rows that the question is about, then compare with all the children.', table: 'Not yet. The words after “of” name the group to divide by.', source: 'Not yet. First find how many office jobs were added or lost.' }[p.type]] };
  }
  M.register('mobilityLadderLab', { LO: LO, HI: HI, STEP: STEP, P0: P0, JLO: JLO, JHI: JHI, EMAX: EMAX, INC: INC, FIFTH: FIFTH, US: US, OWN: OWN, PLACES: PLACES, income: income, hundred: hundred, tally: tally, jobs: jobs, lineStairs: lineStairs, lineJobs: lineJobs, th: th, usd: usd, num: num, gr: gr, plain: plain, TYPES: TYPES, generate: generate, check: check, readNum: readNum });
})(typeof window !== 'undefined' ? window : globalThis);
