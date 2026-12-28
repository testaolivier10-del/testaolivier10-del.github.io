/* Backbone Lab model: BchMath.backboneLab (docs/tools-v2-backbone-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the
   page, the validator (scripts/lib/biochemistry-tool-checks/backbone-lab.mjs) and the test run this code. Angles in degrees, lengths in Å.
   Every atom is placed from bond lengths, bond angles and twists; a clash is two atoms at least three bonds apart that are closer than the
   limit for their pair. Limits: the outer limits of Ramachandran and colleagues (1963; table II of Ramakrishnan and Ramachandran 1965), eased by 0.1 Å.
   The course's own map (biochemistry/figures/ramachandran-map.svg) is this model's map.
   Signs: the IUPAC rule. Looking along the middle bond, near end first, a clockwise turn of the far part is positive.

     residue(k, phi, psi)   { atom: [x, y, z] }: one residue ('A', 'G' or 'P') between two flat peptide groups. N, CA and C never move
     BONDS[k], ELEMENT(name), dihedral(a, b, c, d)
     clashes(k, phi, psi)   [{ a, b, d, need }], worst first;  open(k, phi, psi)  whole degrees, read from the map
     map(k)                 Uint8Array, 1 where open: index (psi + 180) * 361 + phi + 180;  share(k)  % open
     chain(k, phi, psi, n)  n residues with the same pair: [{ N, CA, C, O, H, CB, HA }], straightened along y
     helix(phi, psi)        { per, rise, pitch, hand 'R' | 'L' };  form(phi, psi)  'alpha' | 'beta' | 'left' | 'ten' | 'stretch' | 'coil'
     hbonds(chain), selfHit(chain), partner(chain)   the bonds inside it, the first self clash, the second strand of a sheet
     generate(r, type), check(p, answer), readNum(text), cause(...). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;
  var RAD = Math.PI / 180;
  /* Average bond lengths and angles of protein chains (Engh and Huber 1991), rounded. N-CA-C is 110 here, inside the real spread
     (about 111, plus or minus 3): with it the pair of the notes, -60 and -45, repeats 3.6 residues and 5.4 Å for each turn. */
  var L = { N_CA: 1.458, CA_C: 1.525, C_N: 1.329, C_O: 1.231, N_H: 1.01, CA_CB: 1.53, CA_HA: 1.09, N_CD: 1.473, CB_CG: 1.49, CG_CD: 1.50 }, ANG = { NCaC: 110, CaCN: 116.2, CNCa: 121.7, CaCO: 120.5, CaNH: 119.15, NCaCB: 110.4, NCaCBpro: 103, NCaH: 109, CaNCD: 112 };
  var LIM = { CC: 2.9, CO: 2.6, CN: 2.7, CH: 2.1, OO: 2.5, NO: 2.5, HO: 2.1, NN: 2.5, HN: 2.1, HH: 1.8 };

  /* ---- vectors */
  function sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b){ return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, s){ return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a){ return Math.sqrt(dot(a, a)); }
  function unit(a){ var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dist(a, b){ var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z); }
  // the atom bonded to c: its length, its angle at c, and the twist a-b-c-new
  function put(a, b, c, l, ang, tw){ var u = unit(sub(c, b)), n = unit(cross(sub(b, a), u)), m = cross(n, u), t = ang * RAD, d = tw * RAD; return add(c, add(mul(u, -l * Math.cos(t)), add(mul(m, l * Math.sin(t) * Math.cos(d)), mul(n, l * Math.sin(t) * Math.sin(d))))); }
  function dihedral(a, b, c, d){ var b1 = sub(b, a), b2 = sub(c, b), b3 = sub(d, c), n1 = cross(b1, b2), n2 = cross(b2, b3); return Math.atan2(len(b2) * dot(b1, n2), dot(n1, n2)) / RAD; }

  /* ---- one residue between two peptide groups. The three fixed atoms lie in the plane z = 0. */
  var N = [0, 0, 0], CA = [L.N_CA, 0, 0], C = put([0, 1, 0], N, CA, L.CA_C, ANG.NCaC, 0), CB = put(C, N, CA, L.CA_CB, ANG.NCaCB, -122.5), CBP = put(C, N, CA, L.CA_CB, ANG.NCaCBpro, -120), HA = put(C, N, CA, L.CA_HA, ANG.NCaH, 119); // proline's ring pulls its CB in
  function before(k, phi, o){ // the plate that phi swings
    o.C0 = put(C, CA, N, L.C_N, ANG.CNCa, phi); o.CA0 = put(CA, N, o.C0, L.CA_C, ANG.CaCN, 180); o.O0 = put(CA, N, o.C0, L.C_O, 360 - ANG.CaCN - ANG.CaCO, 0);
    if(k === 'P') o.CD = put(C, CA, N, L.N_CD, ANG.CaNCD, phi + 180); else o.H = put(C, CA, N, L.N_H, ANG.CaNH, phi + 180); return o;
  }
  function after(k, psi, o){ o.N2 = put(N, CA, C, L.C_N, ANG.CaCN, psi); o.O = put(N, CA, C, L.C_O, ANG.CaCO, psi + 180); o.CA2 = put(CA, C, o.N2, L.N_CA, ANG.CNCa, 180); o.H2 = put(CA, C, o.N2, L.N_H, ANG.CaNH, 0); return o; }
  function ringGap(phi){ return dist(CBP, before('P', phi, {}).CD); }
  /* Proline's fifth atom must reach both CB and CD. Its angle runs from about 98 to 109 degrees in real rings, so the gap is limited. */
  var GAP = Math.sqrt(L.CB_CG * L.CB_CG + L.CG_CD * L.CG_CD - 2 * L.CB_CG * L.CG_CD * Math.cos(109 * RAD));
  function closes(phi){ return ringGap(phi) <= GAP; }
  function ringAtom(cb, cd, n){ // CG: puckered out of the plane of the ring, on the side away from the chain
    var u = unit(sub(cd, cb)), g = dist(cb, cd), x = (g * g + L.CB_CG * L.CB_CG - L.CG_CD * L.CG_CD) / (2 * g), h = Math.sqrt(Math.max(0, L.CB_CG * L.CB_CG - x * x)), mid = add(cb, mul(u, x)), out = sub(mid, n); out = unit(sub(out, mul(u, dot(out, u)))); var nn = cross(u, out), t = 32 * RAD; return add(mid, add(mul(out, h * Math.cos(t)), mul(nn, h * Math.sin(t))));
  }
  function residue(k, phi, psi){
    var o = { N: N, CA: CA, C: C, HA: HA }; if(k === 'G') o.HA2 = put(C, N, CA, L.CA_HA, ANG.NCaH, -119); else o.CB = k === 'P' ? CBP : CB;
    before(k, phi, o); after(k, psi, o); if(k === 'P') o.CG = ringAtom(o.CB, o.CD, mul(add(N, CA), 0.5)); return o;
  }
  var CORE = [['N', 'CA'], ['CA', 'C'], ['CA', 'HA'], ['C', 'O'], ['C', 'N2'], ['N2', 'CA2'], ['N2', 'H2'], ['N', 'C0'], ['C0', 'CA0'], ['C0', 'O0']];
  var BONDS = { A: CORE.concat([['N', 'H'], ['CA', 'CB']]), G: CORE.concat([['N', 'H'], ['CA', 'HA2']]), P: CORE.concat([['N', 'CD'], ['CA', 'CB'], ['CB', 'CG'], ['CG', 'CD']]) };
  function ELEMENT(n){ return n.charAt(0); }
  function limit(a, b){ var x = ELEMENT(a), y = ELEMENT(b); return LIM[x < y ? x + y : y + x]; }
  function apart(k){ // bonds between every two atoms
    var adj = {}, out = {}; BONDS[k].forEach(function(b){ (adj[b[0]] = adj[b[0]] || []).push(b[1]); (adj[b[1]] = adj[b[1]] || []).push(b[0]); });
    Object.keys(adj).forEach(function(s){ var d = {}, q = [s], x; d[s] = 0; while((x = q.shift())) adj[x].forEach(function(y){ if(d[y] == null){ d[y] = d[x] + 1; q.push(y); } }); out[s] = d; }); return out;
  }
  /* Pairs that can meet: three bonds apart or more, and only where phi or psi changes the distance. Proline's ring is tested by whether it closes. */
  var PHI = { C0: 1, CA0: 1, O0: 1, H: 1, CD: 1 }, PSI = { N2: 1, O: 1, CA2: 1, H2: 1 }, PAIRS = {};
  function kindOf(n){ return PHI[n] ? 1 : PSI[n] ? 2 : 0; }
  ['A', 'G', 'P'].forEach(function(k){ var d = apart(k), names = Object.keys(d).filter(function(n){ return n !== 'CG'; }), P = PAIRS[k] = []; names.forEach(function(a, i){ names.slice(i + 1).forEach(function(b){ if(d[a][b] < 3 || kindOf(a) === kindOf(b)) return; if(k === 'P' && (a === 'CB' && b === 'CD' || a === 'CD' && b === 'CB')) return; P.push([a, b, limit(a, b), kindOf(a) + kindOf(b)]); }); }); });
  function clashes(k, phi, psi){
    var o = residue(k, phi, psi), out = []; PAIRS[k].forEach(function(p){ var d = dist(o[p[0]], o[p[1]]); if(d < p[2]) out.push({ a: p[0], b: p[1], d: d, need: p[2] }); });
    if(k === 'P' && !closes(phi)) out.push({ a: 'CB', b: 'CD', ring: true, d: ringGap(phi), need: GAP });
    return out.sort(function(x, y){ return (y.ring ? 9 : y.need - y.d) - (x.ring ? 9 : x.need - x.d); });
  }

  /* ---- the map, one degree at a time: phi alone, psi alone, then the pairs that need both */
  var MAPS = {}, SHARE = {};
  function map(k){
    if(MAPS[k]) return MAPS[k]; var g = new Uint8Array(361 * 361), f = [], s = [], i, j, m, base = residue(k, 0, 0), P = PAIRS[k], one = P.filter(function(p){ return p[3] === 1; }), two = P.filter(function(p){ return p[3] === 2; }), both = P.filter(function(p){ return p[3] === 3; }).map(function(p){ return PHI[p[0]] ? p : [p[1], p[0], p[2]]; });
    function fine(L1, o){ return L1.every(function(p){ return dist(o[p[0]] || base[p[0]], o[p[1]] || base[p[1]]) >= p[2]; }); }
    for(i = 0; i <= 360; i++){ var a = before(k, i - 180, {}), b = after(k, i - 180, {}); f.push(fine(one, a) && (k !== 'P' || closes(i - 180)) ? a : null); s.push(fine(two, b) ? b : null); }
    for(j = 0; j <= 360; j++) if(s[j]) for(i = 0; i <= 360; i++) if(f[i]){ for(m = 0; m < both.length; m++) if(dist(f[i][both[m][0]], s[j][both[m][1]]) < both[m][2]) break; if(m === both.length) g[j * 361 + i] = 1; }
    MAPS[k] = g; return g;
  }
  function open(k, phi, psi){ return map(k)[(Math.round(psi) + 180) * 361 + Math.round(phi) + 180] === 1; }
  function share(k){ if(SHARE[k] == null){ var g = map(k), n = 0, i, j; for(j = 0; j < 360; j++) for(i = 0; i < 360; i++) n += g[j * 361 + i]; SHARE[k] = 100 * n / 129600; } return SHARE[k]; }

  /* ---- the same pair again and again */
  function chain(k, phi, psi, n){
    var A = [], i, n1 = [0, 0, 0], ca = [L.N_CA, 0, 0], c = put([0, 1, 0], n1, ca, L.CA_C, ANG.NCaC, 0), h = put(c, ca, n1, L.N_H, ANG.CaNH, phi + 180);
    for(i = 0; i < n; i++){
      var r = { N: n1, CA: ca, C: c, H: h, O: put(n1, ca, c, L.C_O, ANG.CaCO, psi + 180), HA: put(c, n1, ca, L.CA_HA, ANG.NCaH, 119) }; if(k !== 'G') r.CB = put(c, n1, ca, L.CA_CB, ANG.NCaCB, -122.5); A.push(r);
      var n2 = put(n1, ca, c, L.C_N, ANG.CaCN, psi), ca2 = put(ca, c, n2, L.N_CA, ANG.CNCa, 180); h = put(ca, c, n2, L.N_H, ANG.CaNH, 0); c = put(c, n2, ca2, L.CA_C, ANG.NCaC, phi); n1 = n2; ca = ca2;
    }
    return straight(A);
  }
  function frame(r){ var x = unit(sub(r.C, r.CA)), z = unit(cross(x, sub(r.N, r.CA))); return [x, cross(z, x), z]; }
  function screw(a, b){ // the turn and the shift that carry one residue onto the next
    var F = frame(a), H = frame(b), R = [0, 1, 2].map(function(i){ return [0, 1, 2].map(function(j){ return H[0][i] * F[0][j] + H[1][i] * F[1][j] + H[2][i] * F[2][j]; }); }), t = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2))), ax;
    if(Math.PI - t > 0.02) ax = unit([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]); // a half turn has no sign, so read the axis from R + 1
    else { var B = [0, 1, 2].map(function(i){ return [R[i][0] + (i === 0 ? 1 : 0), R[i][1] + (i === 1 ? 1 : 0), R[i][2] + (i === 2 ? 1 : 0)]; }); ax = unit(B.sort(function(p, q){ return len(q) - len(p); })[0]); }
    var v = sub(b.CA, a.CA), up = dot(v, ax); if(up < 0){ ax = mul(ax, -1); up = -up; t = -t; } // the axis runs with the chain; the sign of the turn is the hand
    var p = sub(v, mul(ax, up)), q = cross(ax, p), w = 1 / Math.tan(t / 2), cen = Math.abs(t) < 0.02 ? a.CA : add(a.CA, add(mul(p, 0.5), mul(q, 0.5 * w))); return { ax: ax, at: cen, t: t, up: up };
  }
  function straight(A){ // the axis upright on x = z = 0, the first residue at the foot
    if(A.length < 2) return A; var s = screw(A[0], A[1]), y = s.ax, x = sub(A[0].CA, s.at); x = sub(x, mul(y, dot(x, y))); x = len(x) < 0.05 ? unit(cross(y, [0.3, 0.2, 0.9])) : unit(x); var z = cross(x, y), mid = add(s.at, mul(y, s.up * (A.length - 1) / 2 + dot(sub(A[0].CA, s.at), y)));
    return A.map(function(r){ var o = {}; Object.keys(r).forEach(function(k){ var v = sub(r[k], mid); o[k] = [dot(v, x), dot(v, y), dot(v, z)]; }); return o; });
  }
  function helix(phi, psi){ var A = chain('G', phi, psi, 2), s = screw(A[0], A[1]), per = 2 * Math.PI / Math.max(1e-6, Math.abs(s.t)); return { per: per, rise: s.up, pitch: per * s.up, hand: s.t >= 0 ? 'R' : 'L' }; }
  function angle(a, b, c){ var u = unit(sub(a, b)), v = unit(sub(c, b)); return Math.acos(Math.max(-1, Math.min(1, dot(u, v)))) / RAD; }
  function bonded(don, acc){ var d = dist(don.H, acc.O); return d <= 2.5 && d >= 1.6 && angle(don.N, don.H, acc.O) >= 120 && angle(acc.C, acc.O, don.H) >= 90; }
  function hbonds(A){ var out = []; A.forEach(function(r, i){ var best = null; for(var j = i + 2; j < A.length; j++) if(bonded(A[j], r)){ var d = dist(A[j].H, r.O); if(!best || d < best.d) best = { o: i, h: j, d: d }; } if(best) out.push(best); }); return out; }
  function hitBetween(a, b){ var ka = Object.keys(a), kb = Object.keys(b), w = null; ka.forEach(function(x){ kb.forEach(function(y){ var d = dist(a[x], b[y]), l = limit(x, y); if(d >= l || x + y === 'OH' && bonded(b, a) || x + y === 'HO' && bonded(a, b)) return; if(!w || l - d > w.need - w.d) w = { x: x, y: y, d: d, need: l }; }); }); return w; }
  function selfHit(A){ var k, w; for(k = 2; k < A.length; k++){ w = hitBetween(A[0], A[k]); if(w){ w.i = 0; w.j = k; return w; } } return null; } // every pair k apart is the same
  /* A second strand running the other way (antiparallel): the same chain given a half turn about an axis across the first. Three numbers
     place it: the way that axis points, its height and its distance. The best place has the most hydrogen bonds and no clash. */
  function turned(A, q){ var n = [Math.cos(q[0]), 0, Math.sin(q[0])], w = [-n[2], 0, n[0]], p = add([0, q[1], 0], mul(w, q[2])); return A.map(function(r){ var o = {}; Object.keys(r).forEach(function(k){ var v = sub(r[k], p); o[k] = add(p, sub(mul(n, 2 * dot(n, v)), v)); }); return o; }); }
  function crossBonds(A, B){ var out = []; A.forEach(function(a, i){ B.forEach(function(b, j){ if(bonded(a, b)) out.push({ from: 0, h: i, o: j, d: dist(a.H, b.O) }); if(bonded(b, a)) out.push({ from: 1, h: j, o: i, d: dist(b.H, a.O) }); }); }); return out; }
  function fit(A, q){ var B = turned(A, q), s = 0, i, j, a, b, d; for(i = 0; i < A.length; i++) for(j = 0; j < B.length; j++){ a = A[i]; b = B[j]; d = dist(a.CA, b.CA); if(d < 4.3) s -= 3 * (4.3 - d); if(d > 9) continue; d = dist(a.H, b.O); if(d < 4) s += d < 1.8 ? -4 * (1.8 - d) + 1 : 1 / (1 + 4 * (d - 1.9) * (d - 1.9)); if(d < 2.6 && !bonded(a, b)) s -= 0.6; d = dist(a.O, b.O); if(d < 2.9) s -= 2 * (2.9 - d); d = dist(a.H, b.H); if(d < 2) s -= 2 * (2 - d); d = dist(a.HA, b.HA); if(d < 2.2) s -= 2 * (2.2 - d); d = Math.min(dist(a.CB, b.O), dist(a.O, b.CB)); if(d < 2.75) s -= 3 * (2.75 - d) + 0.2; } return s; }
  function partner(A, from){
    var best = null, a, y, w, k, i, st, q, s; function look(v){ s = fit(A, v); if(!best || s > best.s) best = { s: s, q: v }; }
    if(from) look(from); else for(a = 0; a < 24; a++) for(y = 0; y < 7; y += 0.7) for(w = 2; w < 3.2; w += 0.4) look([a * Math.PI / 12, y - 3.5, w]);
    st = from ? [0.06, 0.2, 0.1] : [0.13, 0.35, 0.2]; for(k = 0; k < 26; k++){ var hit = false; for(i = 0; i < 6; i++){ q = best.q.slice(); q[i >> 1] += (i & 1 ? -1 : 1) * st[i >> 1]; var was = best.s; look(q); if(best.s > was) hit = true; } if(!hit) st = st.map(function(x){ return x * 0.6; }); }
    var B = turned(A, best.q), bonds = crossBonds(A, B), bad = 0; A.forEach(function(r){ B.forEach(function(t){ if(hitBetween(r, t)) bad++; }); }); return { chain: B, bonds: bonds, clash: bad, q: best.q, s: best.s };
  }
  function form(phi, psi){
    var h = helix(phi, psi), A = chain('A', phi, psi, 8), b = hbonds(A), step = b.length ? b[0].h - b[0].o : 0;
    if(step === 4) return h.hand === 'R' ? 'alpha' : 'left'; if(step === 3) return 'ten'; if(h.rise >= 3.1 && h.per < 2.5) return 'beta'; return h.rise >= 2.7 ? 'stretch' : 'coil';
  }

  /* ---- words */
  function deg(x){ x = Math.round(x); return x === 0 ? '0°' : (x < 0 ? '−' : '+') + Math.abs(x) + '°'; }
  function area(phi, psi){ // where the open areas lie, by their names on the map
    if(Math.abs(phi + 63) <= 30 && Math.abs(psi + 43) <= 28) return 'alpha'; if(phi >= 40 && phi <= 80 && psi >= 15 && psi <= 80) return 'left'; if((phi <= -45 || phi >= 170) && (psi >= 90 || psi <= -165)) return 'beta'; return '';
  }
  var AREA = { alpha: 'α helix area', beta: 'β strand area', left: 'left-handed area', '': 'open' };
  var SAY = { N: 'its own N', CA: 'its α-carbon', C: 'its own C', O: 'its own O', H: 'its own N–H', HA: 'the H on the α-carbon', HA2: 'the H on the α-carbon', CB: 'the side chain', CD: 'the proline ring', C0: 'the C before it', CA0: 'the α-carbon before it', O0: 'the O before it', N2: 'the next N', CA2: 'the next α-carbon', H2: 'the next N–H' };
  function clashText(c){ return c.ring ? 'the proline ring cannot close' : SAY[c.a] + ' hits ' + SAY[c.b]; }
  var FORM = { alpha: 'right-handed α helix', left: 'left-handed helix', beta: 'β strand', stretch: 'stretched spiral', coil: 'loose coil', ten: '3₁₀ helix' };
  function cause(phi, psi, k, rep, two){ // parts for the line under the picture
    var a = [{ t: 'φ ' + deg(phi), role: 'phi' }, { t: 'ψ ' + deg(psi), role: 'psi', join: '+' }], ok = open(k, phi, psi), c = ok ? null : clashes(k, phi, psi)[0], f, b;
    if(!ok) return a.concat([{ t: c ? clashText(c) : 'atoms too close', role: 'clash' }, { t: rep ? 'no real chain does this' : 'closed', role: 'clash' }]);
    if(!rep) return a.concat([{ t: 'no atoms too close', role: 'ok' }, { t: area(phi, psi) ? 'open: ' + AREA[area(phi, psi)] : 'open', role: 'ok' }]);
    if(selfHit(chain('A', phi, psi, 10))) return a.concat([{ t: 'each residue is fine', role: 'ok' }, { t: 'the chain runs into itself', role: 'clash' }]);
    f = form(phi, psi); b = hbonds(chain('A', phi, psi, 10)); a.push({ t: FORM[f], role: 'ok' });
    a.push(b.length ? { t: 'each C=O pairs with the N–H ' + (b[0].h - b[0].o) + ' residues on', role: 'hb' } : f === 'beta' ? (two ? { t: 'C=O and N–H pair across the two strands', role: 'hb' } : { t: 'its N–H and C=O need a second strand', role: 'hb' }) : { t: 'no hydrogen bonds inside it', role: 'no' }); return a;
  }

  /* ---- problems, seeded and without end */
  var TYPES = [{ value: 'free', label: 'Undo a clash' }, { value: 'who', label: 'Which residue fits' }, { value: 'table', label: 'Read a list of angles' }, { value: 'shape', label: 'Make the shape' }, { value: 'see', label: 'Read the shape' }, { value: 'helix', label: 'Helix and strand numbers' }, { value: 'angles', label: 'Count the angles' }];
  var RES = { A: 'alanine', G: 'glycine', P: 'proline' };
  function b(x){ return '<b>' + x + '</b>'; }
  function cap(x){ return x.charAt(0).toUpperCase() + x.slice(1); }
  function trim(x, d){ return M.fixed(x, d == null ? 1 : d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }
  function base(type, o){ var p = { type: type, topic: 'ramachandran', k: 'A', practice: '5', level: 'apply', diff: 2, slips: [], hints: [], solution: [] }; Object.keys(o).forEach(function(q){ p[q] = o[q]; }); return p; }
  function clean(key, tol, L){ var out = []; L.forEach(function(s){ if(s.value == null || !isFinite(s.value) || Math.abs(s.value - key) <= 2 * tol + 1e-9 || out.some(function(x){ return Math.abs(x.value - s.value) <= 2 * tol + 1e-9; })) return; out.push(s); }); return out; }
  function pair(f, s){ return 'φ\u00a0' + deg(f) + ', ψ\u00a0' + deg(s); }
  function calm(k, f, s, r){ var v = open(k, f, s), i, j; for(i = -r; i <= r; i += 2) for(j = -r; j <= r; j += 2){ var x = f + i, y = s + j; x = x > 180 ? x - 360 : x < -180 ? x + 360 : x; y = y > 180 ? y - 360 : y < -180 ? y + 360 : y; if(open(k, x, y) !== v) return false; } return true; }
  function runs(k, at, turn){ // the open stretches along one angle, going around
    var g = [], out = [], i, s = -1; for(i = 0; i < 360; i++) g.push(turn === 'phi' ? open(k, i - 180, at) : open(k, at, i - 180)); s = g.indexOf(false); if(s < 0) return [[-180, 360]]; for(i = 1; i <= 360; i++){ var q = (s + i) % 360; if(g[q]){ var n = 0; while(g[(q + n) % 360]) n++; out.push([q - 180, n]); i += n; } } return out;
  }
  function wrap(x){ return x > 180 ? x - 360 : x < -180 ? x + 360 : x; }

  /* What to make: a test on the chain, words for the task, one pair that does it. */
  var MAKE = {
    alpha: { t: 'Make a right-handed α helix.', key: [-60, -45], ok: function(f, s){ return form(f, s) === 'alpha'; }, h: 'The α helix sits below the middle on the left: φ and ψ both negative.' },
    bonds: { t: 'Make every C=O pair with the N–H four residues on, in a coil that turns right-handed.', key: [-60, -45], ok: function(f, s){ return form(f, s) === 'alpha'; }, h: 'Four residues on is the pattern of the α helix.' },
    left: { t: 'Make a left-handed helix with a hydrogen bond to the fourth residue on.', key: [60, 45], ok: function(f, s){ return form(f, s) === 'left'; }, h: 'It mirrors the α helix, so both signs flip.' },
    beta: { t: 'Make a β strand.', key: [-120, 130], ok: function(f, s){ return form(f, s) === 'beta'; }, h: 'A strand is nearly stretched out. Both angles are large, φ negative and ψ positive.' },
    longer: { t: 'Stretch the chain until each residue adds 3.3 Å or more.', key: [-130, 135], ok: function(f, s){ return helix(f, s).rise >= 3.3; }, h: 'Both angles at 180° give the longest chain. A strand comes close.' },
    three: { t: 'Make a stretched spiral with 3 residues in each turn (2.8 to 3.2), each adding 2.8 Å or more.', key: [-75, 145], ok: function(f, s){ var h = helix(f, s); return h.per >= 2.8 && h.per <= 3.2 && h.rise >= 2.8; }, h: 'Start from a strand and bring φ closer to −75.' }
  };
  var SET = ['K', 'E', 'L', 'A', 'V', 'S', 'T', 'Q', 'D', 'F', 'I', 'M', 'R', 'N'], THREE = { K: 'Lys', E: 'Glu', L: 'Leu', A: 'Ala', V: 'Val', S: 'Ser', T: 'Thr', Q: 'Gln', D: 'Asp', F: 'Phe', I: 'Ile', M: 'Met', R: 'Arg', N: 'Asn', G: 'Gly', P: 'Pro' };
  var GEN = {
    free: function(r){
      for(;;){
        var k = r.pick(['A', 'A', 'A', 'G', 'P']), turn = k === 'P' ? 'psi' : r.pick(['phi', 'psi']), f = 5 * r.int(-35, 35), s = 5 * r.int(-35, 35); if(k === 'P') f = 5 * r.int(-16, -11); if(open(k, f, s)) continue;
        var at = turn === 'phi' ? s : f, L = runs(k, at, turn).filter(function(x){ return x[1] >= 20 && x[1] < 330; }); if(!L.length) continue; var now = turn === 'phi' ? f : s, near = Math.min.apply(null, L.map(function(x){ return Math.min(Math.abs(wrap(x[0] - now)), Math.abs(wrap(x[0] + x[1] - 1 - now))); })); if(near < 15) continue;
        var best = L.slice().sort(function(x, y){ return y[1] - x[1]; })[0], key = wrap(best[0] + Math.floor(best[1] / 2)), c = clashes(k, f, s)[0]; if(!c || c.ring) continue; var phi = turn === 'phi', bond = phi ? 'N and the α-carbon' : 'the α-carbon and C';
        return base('free', { k: k, turn: turn, phi: f, psi: s, key: phi ? [key, s] : [f, key], practice: '2', diff: k === 'A' ? 2 : 3, text: 'Atoms clash in this ' + b(RES[k]) + '. Turn only the bond between ' + bond + ' until no atoms are too close.', todo: 'Two knobs, two bonds. Leave the other one where it is.',
          hints: ['The bond between ' + bond + ' is turned by ' + (phi ? 'φ' : 'ψ') + '.', cap(clashText(c)) + '. Turn ' + (phi ? 'φ, which swings the plate before the residue' : 'ψ, which swings the plate after it') + '.'],
          solution: ['At ' + pair(f, s) + ', ' + clashText(c) + ': ' + M.fixed(c.d, 2) + ' Å apart, and they need ' + M.fixed(c.need, 1) + ' Å.', (phi ? 'φ turns the bond from N to the α-carbon' : 'ψ turns the bond from the α-carbon to C') + ', so only that knob moves.', 'With ' + (phi ? 'ψ at ' + deg(s) : 'φ at ' + deg(f)) + ', ' + (phi ? 'φ' : 'ψ') + ' is free around ' + b(deg(key)) + '.'] });
      }
    },
    who: function(r){
      var want = r.pick(['AG', 'G', 'G', 'AGP', 'none']); for(;;){
        var f = want === 'AGP' ? 5 * r.int(-16, -10) : 5 * r.int(-34, 34), s = 5 * r.int(-34, 34), got = ['A', 'G', 'P'].filter(function(k){ return open(k, f, s); }).join('') || 'none'; if(got !== want || !['A', 'G', 'P'].every(function(k){ return calm(k, f, s, k === 'P' ? 4 : 8); })) continue;
        var ca = clashes('A', f, s)[0], cg = clashes('G', f, s)[0], sol = [];
        sol.push(want === 'none' ? 'Even in glycine ' + clashText(cg) + ' here.' : 'Glycine is free here: its side chain is one H.'); if(want !== 'none') sol.push(want === 'G' ? 'In alanine ' + clashText(ca) + '.' : 'Alanine has no clash here either.'); sol.push(want === 'AGP' ? 'φ is near −65, where the proline ring closes, so ' + b('all three') + ' fit.' : 'Proline is held near φ −65. ' + (closes(f) ? 'Its ring can close at ' + deg(f) + ', but other atoms are too close.' : deg(f) + ' is too far from that.'));
        return base('who', { ask: 'who', phi: f, psi: s, answer: want, level: 'analyze', diff: 2, text: 'Which of these residues can sit at ' + b(pair(f, s)) + '?', todo: 'Think of what each side chain does to its room.', options: [{ key: 'AGP', t: 'Alanine, glycine and proline' }, { key: 'AG', t: 'Alanine and glycine' }, { key: 'G', t: 'Only glycine' }, { key: 'none', t: 'None of them' }],
          hints: ['Glycine has the most room. Proline is held near φ −65.', f > 0 ? 'φ is positive. That is rare, except for one residue.' : 'φ is negative, so the side chain may be fine. Look at ψ too.'], solution: sol });
      }
    },
    table: function(r){
      for(;;){
        var ask = r.pick(['odd', 'odd', 'strand', 'helix', 'gly']), rows = [], n = r.int(12, 60), at = [], i, j = function(x, w){ return Math.round(x + (r() * 2 - 1) * w); }, letters = M.shuffle(r, SET); while(at.length < 5){ n += r.int(1, 14); at.push(n); }
        function row(l, kind){ var k = l === 'G' || l === 'P' ? l : 'A', f, s, t = 0; do { if(kind === 'helix'){ f = j(-63, 8); s = j(-43, 8); } else if(kind === 'strand'){ f = j(-122, 16); s = j(133, 14); } else if(kind === 'gly'){ f = j(85, 16); s = r() < 0.6 ? j(5, 12) : j(-170, 9); } else { f = j(75, 25); s = j(-75, 28); } } while(t++ < 200 && (kind === 'odd' ? open('A', f, s) || !calm('A', f, s, 6) : !open(k, f, s) || kind === 'gly' && open('A', f, s))); return t < 200 ? { l: l, k: k, kind: kind, phi: f, psi: s } : null; }
        var plan = { odd: ['helix', 'helix', 'strand', 'gly', 'odd'], strand: ['helix', 'helix', 'helix', 'gly', 'strand'], helix: ['strand', 'strand', 'strand', 'gly', 'helix'], gly: ['helix', 'strand', 'helix', 'strand', 'gly'] }[ask]; rows = M.shuffle(r, plan).map(function(q){ return row(q === 'gly' ? 'G' : letters.pop(), q); }); if(rows.some(function(x){ return !x; })) continue;
        rows.forEach(function(x, i2){ x.n = THREE[x.l] + ' ' + at[i2]; }); if(ask === 'gly') rows.forEach(function(x){ x.show = x.kind === 'gly' ? 'Residue ' + x.n.split(' ')[1] : 'Residue ' + x.n.split(' ')[1]; }); else rows.forEach(function(x){ x.show = x.n; });
        var hit = rows.filter(function(x){ return x.kind === ask; })[0], q = { odd: 'Which residue should be checked first?', strand: 'Which residue is in a β strand?', helix: 'Which residue is in a right-handed α helix?', gly: 'Four of these residues are alanine and one is glycine. Which one is the glycine?' }[ask];
        return base('table', { ask: ask, rows: rows, phi: rows[0].phi, psi: rows[0].psi, answer: hit.show, level: 'analyze', diff: ask === 'odd' || ask === 'gly' ? 3 : 1, text: q, todo: 'Invented angles for practice. Tap a residue to see its backbone.', options: rows.map(function(x){ return { key: x.show, t: x.show, sub: pair(x.phi, x.psi) }; }),
          hints: [ask === 'odd' ? 'Look for a pair that is closed to its residue.' : ask === 'gly' ? 'One residue has far more room than the others.' : ask === 'strand' ? 'A strand is near −120 and +130.' : 'An α helix is near −60 and −45.', ask === 'odd' ? 'Positive φ is rare, except for glycine.' : ask === 'gly' ? 'Which pair is closed to alanine?' : 'The sign of ψ tells the two apart: negative in the α helix, positive in the strand.'],
          solution: [b(hit.show) + ' has ' + pair(hit.phi, hit.psi) + '.', ask === 'odd' ? 'That pair is closed to a residue with a side chain: ' + clashText(clashes('A', hit.phi, hit.psi)[0]) + '. The model may be wrong there, so look at the data again.' : ask === 'gly' ? 'There alanine clashes: ' + clashText(clashes('A', hit.phi, hit.psi)[0]) + '. Glycine has no side chain to hit.' : ask === 'strand' ? 'That is close to −120 and +130, a β strand.' : 'That is close to −60 and −45, an α helix.', ask === 'odd' ? 'The glycine with a positive φ is fine. It has room there.' : ask === 'gly' ? 'The other four pairs are open to alanine.' : 'The glycine is at a positive φ, which only it can easily take.'] });
      }
    },
    shape: function(r){
      for(;;){
        var id = r.pick(['alpha', 'bonds', 'left', 'beta', 'longer', 'three']), m = MAKE[id], f = 5 * r.int(-34, 34), s = 5 * r.int(-34, 34); if(!open('A', f, s) || m.ok(f, s) || Math.abs(f - m.key[0]) + Math.abs(s - m.key[1]) < 70) continue; var h = helix(m.key[0], m.key[1]);
        return base('shape', { ask: id, phi: f, psi: s, key: m.key.slice(), rep: true, practice: '2', level: id === 'three' ? 'analyze' : 'apply', diff: id === 'three' ? 3 : id === 'alpha' || id === 'beta' ? 1 : 2, text: m.t, todo: 'Every residue gets the same φ and ψ. Turn them, then check.', hints: ['Keep to the open part of the map.', m.h],
          solution: ['One pair that works: ' + b(pair(m.key[0], m.key[1])) + '.', 'It gives ' + trim(h.per) + ' residues in a turn and ' + M.fixed(h.rise, 1) + ' Å for each residue.', id === 'left' ? 'Alanine fits there only just. In real proteins glycine is common at this spot.' : 'Nearby pairs give almost the same shape.'] });
      }
    },
    see: function(r){
      var F = { alpha: [-60, -45], left: [60, 45], beta: [-120, 130], stretch: [-75, 145] }, id = r.pick(['alpha', 'alpha', 'left', 'beta', 'stretch']), f, s; do { f = F[id][0] + r.int(-6, 6); s = F[id][1] + r.int(-6, 6); } while(form(f, s) !== id || !open('A', f, s));
      var name = r() < 0.5, W = { alpha: ['Right-handed α helix', 'It coils tightly and turns like an ordinary screw.'], left: ['Left-handed helix', 'It coils tightly and turns the other way from an ordinary screw.'], beta: ['β strand', 'It is a stretched zigzag, about two residues for each full turn.'], stretch: ['Stretched left-handed spiral', 'It is stretched and still turns, three residues each time.'] }, near = function(q){ return q === id ? pair(f, s) : pair(F[q][0], F[q][1]); };
      return base('see', { ask: name ? 'name' : 'pair', phi: f, psi: s, rep: true, answer: id, practice: name ? '2' : '5', level: 'analyze', diff: name ? 2 : 3, text: name ? 'What shape is this chain?' : 'Which pair of angles, repeated, makes this chain?', todo: 'Drag the chain to look around it.', options: M.shuffle(r, ['alpha', 'left', 'beta', 'stretch']).map(function(q){ return { key: q, t: name ? W[q][0] : near(q) }; }),
        hints: ['First, is it coiled tight or stretched out?', 'Then the hand. Drag until you look along the coil from one end. If it turns clockwise as it goes away from you, it is right-handed.'], solution: [W[id][1], name ? 'So it is a ' + b(W[id][0].charAt(0) === 'β' ? W[id][0] : W[id][0].toLowerCase()) + '.' : 'A ' + (W[id][0].charAt(0) === 'β' ? W[id][0] : W[id][0].toLowerCase()) + ' has ' + b(near(id)) + '.'] });
    },
    helix: function(r){
      var id = r.pick(['len', 'turns', 'bonds', 'n', 'pair', 'pairb', 'strand', 'apart', 'cross']), n = r.int(9, 48), key, L, o; if(id === 'turns') n = 18 * r.int(1, 3) + r.pick([0, 0, 9]);
      if(id === 'len'){ key = 1.5 * n; o = { text: 'An α helix has ' + b(n + ' residues') + '. How long is it?', unit: 'Å', tol: 0.6, slips: [{ value: 5.4 * n, why: '5.4 Å is one whole turn, not one residue.' }, { value: 3.6 * n, why: '3.6 is residues in a turn, not Å.' }, { value: 3.5 * n, why: '3.5 Å for each residue is a β strand.' }, { value: 1.5 * (n - 4), why: 'The four residues without a partner still add length.' }], hints: ['How much does one residue add along the axis?', 'Each residue adds 1.5 Å.'], solution: [n + ' residues × 1.5 Å = ' + b(trim(key) + ' Å') + '.', 'Check with turns: ' + trim(n / 3.6) + ' turns × 5.4 Å is the same.'] }; }
      else if(id === 'turns'){ key = n / 3.6; o = { text: 'How many turns does an α helix of ' + b(n + ' residues') + ' make?', tol: 0.11, slips: [{ value: 3.6 * n, why: 'Divide by the residues in one turn, do not multiply.' }, { value: n / 5.4, why: '5.4 is the height of a turn in Å. Use residues in a turn.' }, { value: n / 1.5, why: '1.5 is Å for each residue. Use residues in a turn.' }, { value: n / 4, why: 'The bond reaches 4 residues on, but one turn holds 3.6.' }], hints: ['How many residues are in one turn?', 'One turn holds 3.6 residues.'], solution: [n + ' / 3.6 = ' + b(trim(key)) + ' turns.'] }; }
      else if(id === 'bonds'){ key = n - 4; o = { text: 'An α helix has ' + b(n + ' residues') + '. How many backbone hydrogen bonds are inside it?', tol: 0, whole: true, slips: [{ value: n, why: 'The last four C=O groups have no N–H four residues on.' }, { value: n - 8, why: 'Each bond uses one C=O and one N–H, so take away 4, not 8.' }, { value: n - 1, why: 'That counts peptide bonds.' }, { value: n - 3, why: 'The partner is 4 residues on, not 3.' }, { value: n - 5, why: 'One too few. The first bond is from 1 to 5.' }], hints: ['The C=O of residue 1 pairs with the N–H of residue 5.', 'Which residue has the last C=O with a partner?'], solution: ['The first pair is 1 with 5, the last is ' + (n - 4) + ' with ' + n + '.', 'That makes ' + n + ' − 4 = ' + b(key) + '.'] }; }
      else if(id === 'n' || id === 'cross'){ key = n; L = 1.5 * n; o = { text: id === 'n' ? 'An α helix is ' + b(trim(L) + ' Å') + ' long. How many residues does it have?' : 'An α helix must reach across a layer ' + b(trim(L) + ' Å') + ' thick, straight through. How many residues does that take?', tol: 0.5, whole: true, slips: [{ value: L * 1.5, why: 'Divide by the length of one residue, do not multiply.' }, { value: L / 5.4, why: 'That is the number of turns. Each turn holds 3.6 residues.' }, { value: L / 3.5, why: '3.5 Å for each residue is a β strand.' }, { value: L / 3.6, why: '3.6 is residues in a turn, not Å.' }], hints: ['How much does one residue add along the axis?', 'Each residue adds 1.5 Å.'], solution: [trim(L) + ' Å / 1.5 Å = ' + b(n + ' residues') + '.'] }; }
      else if(id === 'pair' || id === 'pairb'){ var q = r.int(6, 70); key = id === 'pair' ? q + 4 : q - 4; o = { text: id === 'pair' ? 'In the middle of an α helix, the C=O of residue ' + b(q) + ' has a hydrogen bond. With the N–H of which residue?' : 'In the middle of an α helix, the N–H of residue ' + b(q) + ' has a hydrogen bond. With the C=O of which residue?', label: 'Residue number', tol: 0, whole: true, slips: [{ value: 2 * q - key, why: 'The distance is right, the direction is not. The C=O reaches to a later residue.' }, { value: key > q ? q + 3 : q - 3, why: 'That is a tighter helix. In an α helix it is 4 residues.' }, { value: key > q ? q + 5 : q - 5, why: 'One too far. In an α helix it is 4 residues.' }, { value: key > q ? q + 2 : q - 2, why: 'That is every second residue. In an α helix it is 4 residues.' }], hints: ['The C=O of residue n pairs with the N–H of a later residue.', 'n pairs with n + 4.'], solution: ['The C=O of n pairs with the N–H of n + 4.', id === 'pair' ? q + ' + 4 = ' + b(key) + '.' : 'The N–H of ' + q + ' is the later one, so ' + q + ' − 4 = ' + b(key) + '.'] }; }
      else if(id === 'strand'){ n = r.int(4, 14); key = 3.5 * n; o = { text: 'A β strand has ' + b(n + ' residues') + ', each about 3.5 Å long. About how long is the strand?', unit: 'Å', tol: 0.6, slips: [{ value: 1.5 * n, why: '1.5 Å for each residue is an α helix.' }, { value: 5.4 * n, why: '5.4 Å is one turn of an α helix.' }, { value: 7 * n, why: '7 Å is two residues of a strand.' }], hints: ['A strand is almost fully stretched.', 'Multiply the residues by 3.5 Å.'], solution: [n + ' × 3.5 Å = ' + b(trim(key) + ' Å') + '.', 'An α helix of ' + n + ' residues is only ' + trim(1.5 * n) + ' Å long.'] }; }
      else { var a = r.int(3, 30), d = r.pick([4, 6, 8, 10, 12, 18]); key = 1.5 * d; o = { text: 'In an α helix, how far apart along the axis are residues ' + b(a) + ' and ' + b(a + d) + '?', unit: 'Å', tol: 0.3, slips: [{ value: 3.5 * d, why: '3.5 Å for each residue is a β strand.' }, { value: 1.5 * (d + 1), why: 'From ' + a + ' to ' + (a + d) + ' is ' + d + ' steps, not ' + (d + 1) + '.' }, { value: 5.4 * d, why: '5.4 Å is one whole turn, not one residue.' }, { value: 3.6 * d, why: '3.6 is residues in a turn, not Å.' }], hints: ['How many steps is it from ' + a + ' to ' + (a + d) + '?', 'Each step is 1.5 Å.'], solution: [(a + d) + ' − ' + a + ' = ' + d + ' steps.', d + ' × 1.5 Å = ' + b(trim(key) + ' Å') + '.'] }; }
      var p = base('helix', { ask: id, topic: 'secondary-structure', practice: '4', level: 'apply', diff: id === 'pair' || id === 'strand' ? 1 : 2, key: key, rep: true, phi: id === 'strand' ? -120 : -60, psi: id === 'strand' ? 130 : -45, label: o.unit ? 'Length in Å' : id === 'turns' ? 'Turns' : id === 'bonds' ? 'Hydrogen bonds' : 'Residues', todo: o.whole ? 'Type a whole number.' : 'One decimal is enough.' }); Object.keys(o).forEach(function(x){ p[x] = o[x]; }); p.slips = clean(key, o.tol, o.slips); return p;
    },
    angles: function(r){
      var id = r.pick(['count', 'count', 'back', 'apart', 'apart', 'chains']), n = r.int(12, 240), key, o;
      if(id === 'count'){ key = 2 * n - 2; o = { text: 'A chain has ' + b(n + ' residues') + ', and all its peptide bonds are trans. How many φ and ψ angles fix its backbone?', todo: 'Leave out the φ of the first residue and the ψ of the last.', slips: [{ value: 2 * n, why: 'Two of those belong to the ends, which have no peptide group on one side.' }, { value: 3 * n - 3, why: 'The third bond, C to N, stays near 180°. It is not a free angle.' }, { value: 3 * n, why: 'Only two of the three backbone bonds turn freely.' }, { value: n - 1, why: 'That is the number of peptide bonds.' }, { value: 2 * n - 1, why: 'There are two ends to take away.' }], solution: ['Two for each residue: 2 × ' + n + ' = ' + 2 * n + '.', 'Take away one at each end: ' + 2 * n + ' − 2 = ' + b(key) + '.'], hints: ['How many bonds in each residue turn freely?', 'Two for each residue. Then the ends.'] }; }
      else if(id === 'chains'){ var m = r.pick([2, 3, 4]); key = m * (2 * n - 2); o = { text: 'A protein has ' + b(m + ' chains') + ' of ' + b(n + ' residues') + ' each, all with trans peptide bonds. How many φ and ψ angles describe the backbones?', todo: 'Leave out the φ of the first residue and the ψ of the last in each chain.', slips: [{ value: m * 2 * n - 2, why: 'Every chain has its own two ends.' }, { value: m * 2 * n, why: 'Take away two for the ends of each chain.' }, { value: 2 * n - 2, why: 'That is one chain.' }], solution: ['One chain: 2 × ' + n + ' − 2 = ' + (2 * n - 2) + '.', m + ' chains: ' + b(key) + '.'], hints: ['Do one chain first.', 'One chain has 2n − 2 angles.'] }; }
      else if(id === 'back'){ key = n; o = { text: 'It takes ' + b(2 * n - 2) + ' φ and ψ angles to fix the backbone of a chain with trans peptide bonds. How many residues does it have?', todo: 'The φ of the first residue and the ψ of the last were left out.', slips: [{ value: n - 1, why: 'Add the two angles of the ends back before you halve.' }, { value: 2 * n - 2, why: 'Each residue brings two angles.' }, { value: n - 2, why: 'Add the two left out angles, do not take them away.' }], solution: ['Add the ends back: ' + (2 * n - 2) + ' + 2 = ' + 2 * n + '.', 'Two for each residue: ' + 2 * n + ' / 2 = ' + b(n) + '.'], hints: ['Turn 2n − 2 around.', 'Add 2, then halve.'] }; }
      else { var x = r.int(150, 179), y = -r.int(150, 179), nm = r.pick(['φ', 'ψ']), sw = r() < 0.5; key = 360 - x + y; o = { text: 'Two residues have ' + nm + ' values of ' + b(deg(sw ? y : x)) + ' and ' + b(deg(sw ? x : y)) + '. How many degrees apart are they, the short way around?', todo: 'Angles go around a circle.', slips: [{ value: x - y, why: 'That is the long way around. +180 and −180 are the same position.' }, { value: Math.abs(x + y), why: 'The signs differ, so they lie on two sides of 180. Add the two distances to 180.' }, { value: 180 - x, why: 'That is only the part from ' + deg(x) + ' to 180.' }, { value: 180 + y, why: 'That is only the part from −180 to ' + deg(y) + '.' }], solution: ['From ' + deg(x) + ' to +180° is ' + (180 - x) + '.', 'From −180° to ' + deg(y) + ' is ' + (180 + y) + ' more.', 'Together ' + b(key + '°') + '. The edges of the map meet.'], hints: ['+180° and −180° are the same position.', 'Go from ' + deg(x) + ' up to 180, then on to ' + deg(y) + '.'] }; }
      return base('angles', { ask: id, key: key, tol: 0, whole: true, practice: id === 'apart' ? '4' : '4', level: 'apply', diff: id === 'apart' || id === 'count' ? 1 : 2, label: id === 'back' ? 'Residues' : id === 'apart' ? 'Degrees' : 'Angles', text: o.text, todo: o.todo, slips: clean(key, 0, o.slips), hints: o.hints, solution: o.solution, phi: id === 'apart' ? (nm === 'φ' ? x : -120) : -120, psi: id === 'apart' ? (nm === 'ψ' ? x : 150) : 130 });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(t){ // forgiving: a unit, a comma for a decimal point, a real minus
    t = String(t == null ? '' : t).trim(); if(!t) return null; t = t.replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/^(about|=|~|≈)\s*/i, '').replace(/\s*(å|a|angstroms?|ångströms?|°|degrees?|deg|residues?|turns?|bonds?|angles?)\.?$/i, '').trim(); if(/^[+-]?\d{1,3}(,\d{3})+$/.test(t)) t = t.replace(/,/g, ''); t = t.replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
  }
  function madeText(f, s){ var h = helix(f, s), k = form(f, s); return 'Now it is a ' + FORM[k] + (k === 'stretch' || k === 'coil' || k === 'ten' ? ' that turns ' + (h.hand === 'R' ? 'right' : 'left') + '-handed' : '') + ', with ' + trim(h.per) + ' residues in a turn and ' + M.fixed(h.rise, 1) + ' Å each.'; }
  function check(p, a){
    if(p.type === 'free'){
      var o = p.turn === 'phi' ? 1 : 0, c; if(a[o] !== [p.phi, p.psi][o]) return { ok: false, why: ['You also turned ' + (o ? 'ψ, the bond from the α-carbon to C. Put it back to ' + deg(p.psi) : 'φ, the bond from N to the α-carbon. Put it back to ' + deg(p.phi)) + '.'] };
      if(open(p.k, a[0], a[1])) return { ok: true, why: [] }; if(a[0] === p.phi && a[1] === p.psi) return { blank: true, why: ['Turn a bond first.'] }; c = clashes(p.k, a[0], a[1])[0]; return { ok: false, why: ['Still too close: ' + clashText(c) + '. Keep turning.'] };
    }
    if(p.type === 'shape'){
      if(!open('A', a[0], a[1])){ var q = clashes('A', a[0], a[1])[0]; return { ok: false, why: ['Atoms are too close at this pair: ' + clashText(q) + '. No real chain does this.'] }; }
      if(selfHit(chain('A', a[0], a[1], 10))) return { ok: false, why: ['Each residue is fine, but the chain runs into itself. Try another pair.'] };
      return MAKE[p.ask].ok(a[0], a[1]) ? { ok: true, why: [] } : { ok: false, why: [madeText(a[0], a[1])] };
    }
    if(p.options){
      if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
      if(p.type === 'who'){ var gl = p.answer !== 'none', al = p.answer.indexOf('A') === 0, pr = p.answer === 'AGP'; return { ok: false, why: [!gl ? 'Even the smallest residue has a clash here.' : a === 'none' ? 'Glycine has no side chain to hit. It fits here.' : al && a === 'G' ? 'Alanine has no clash here either.' : !al && a !== 'G' ? 'Alanine has a clash here: ' + clashText(clashes('A', p.phi, p.psi)[0]) + '.' : pr ? 'φ is near −65, so proline fits too.' : closes(p.phi) ? 'The proline ring can close here, but other atoms are too close.' : 'Proline is held near φ −65. ' + deg(p.phi) + ' is too far away.'] }; }
      if(p.type === 'table'){ var x = p.rows.filter(function(z){ return z.show === a; })[0], w = p.ask; return { ok: false, why: [w === 'odd' ? (x.kind === 'gly' ? 'A positive φ is fine for glycine. It has room there.' : a + ' sits in the ' + AREA[area(x.phi, x.psi) || (x.kind === 'helix' ? 'alpha' : 'beta')] + ', which is open.') : w === 'gly' ? 'Alanine can take that pair too: it is ' + (x.kind === 'helix' ? 'an α helix' : 'a β strand') + '.' : x.kind === 'gly' ? 'φ is positive there. Both the α helix and the β strand have a negative φ.' : 'Look at ψ. ' + (x.kind === 'helix' ? 'A negative ψ near −45 is an α helix.' : 'A positive ψ near +130 is a β strand.')] }; }
      var T = { alpha: 1, left: 1 }; return { ok: false, why: [!!T[a] !== !!T[p.answer] ? (T[p.answer] ? 'This chain is coiled tight, with hydrogen bonds inside it. That one would be stretched out.' : 'This chain is stretched out. That one would be coiled tight.') : T[a] ? 'Tight coil: yes. Now the hand. Look along it from one end: going away from you, does it turn clockwise (right) or the other way (left)?' : p.answer === 'beta' ? 'Look at the side chains. They take turns, one side then the other, so it is close to 2 residues in a turn.' : 'Look at the side chains. They point three ways in turn, not two.'] };
    }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(v)) return { blank: true, why: ['Type one number, such as ' + (p.whole ? '12' : '40.5') + '.'] };
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var m = p.slips.filter(function(z){ return Math.abs(v - z.value) <= Math.max(p.tol, 0.05); })[0]; if(m) return { ok: false, why: [m.why] };
    return { ok: false, why: [p.type === 'angles' ? (p.ask === 'apart' ? 'Not yet. Measure each angle to 180, then add.' : 'Not yet. Count two angles for each residue, then look at the ends.') : p.ask === 'strand' ? 'Not yet. Multiply the residues by the length of one.' : 'Not yet. In an α helix: 1.5 Å for each residue, 3.6 residues in a turn, n pairs with n + 4.'] };
  }

  M.register('backboneLab', { residue: residue, BONDS: BONDS, PAIRS: PAIRS, LIM: LIM, LEN: L, ANG: ANG, ELEMENT: ELEMENT, limit: limit, dihedral: dihedral, dist: dist, clashes: clashes, map: map, open: open, share: share, closes: closes, chain: chain, helix: helix, hbonds: hbonds, bonded: bonded, selfHit: selfHit, hitBetween: hitBetween, form: form, partner: partner,
    deg: deg, area: area, AREA: AREA, FORM: FORM, RES: RES, clashText: clashText, cause: cause, trim: trim, readNum: readNum, TYPES: TYPES, MAKE: MAKE, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
