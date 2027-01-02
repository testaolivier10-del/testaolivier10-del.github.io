/* Draws assets/course/people/*.webp: node scripts/people/drawn/build.mjs [name...]. Needs playwright and Python's Pillow.
   Sizes, frames and the places of hands, heads and feet are the rendered set's (cast.js, LevlFx.art.act callers). */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
import { fig } from './figure.mjs'; import { BODY, OUTFIT, CAST_TOP } from './cast.mjs';
const OUT = new URL('../../../assets/course/people/', import.meta.url).pathname, TMP = '/tmp/drawn/'; mkdirSync(TMP, { recursive: true });
const J = (() => { const s = readFileSync(OUT + 'cast.js', 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); })();
const S_ = (d) => Math.sin((d * Math.PI) / 180), C_ = (d) => Math.cos((d * Math.PI) / 180), L = []; // [name, w, h, svg]
const at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`, cell = (x, y, w, h, s) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${s}</svg>`;
const add = (name, w, h, s) => L.push([name, w, h, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`]);

/* ---------------- standing people */
const KID = { child: { hip: [0, -188], neck: [0, -315], head: [0, -327] }, girl: { hip: [0, -188], neck: [0, -315], head: [0, -327] }, toddler: { hip: [0, -170], neck: [0, -302], head: [0, -310] } };
const STAND = { a: { hL: [-50, -205], hR: [50, -205] }, pocket: { hL: [-50, -205], hR: [37, -196], eR: [56, -250], overR: false }, hip: { hL: [-50, -205], hR: [37, -222], eR: [68, -258], overR: false }, hold: { hL: [-50, -205], hR: [18, -246], eR: [56, -246], overR: true } };
const WAY = { 'adult-cA': 'pocket', 'female-cF': 'hip', 'female2-cF': 'hip', 'adult3-cE': 'pocket', 'adult2-cJ': 'pocket', 'female-cH': 'hold' };
const still = (n) => { const w = n.split('-')[0], b = { ...BODY[w], ...OUTFIT[n] }, k = KID[w], q = k ? { hL: [-48, -198], hR: [48, -198] } : STAND[WAY[n] || 'a'], f = b.fem && !k ? { hL: [q.hL[0] + 5, q.hL[1]], hR: [q.hR[0] - (q.eR ? 3 : 5), q.hR[1]], eR: q.eR && [q.eR[0] - 5, q.eR[1]] } : {};
  const T = { toddler: { hL: [-54, -178], hR: [54, -178] } }[w] || {}; return [b, { ...k, ...q, ...f, ...T }]; };
for (const n of Object.keys(OUTFIT)) { const w = { child: 186, girl: 186, toddler: 192 }[n.split('-')[0]] || 168; add(n, w, 420, at(w / 2, 417, 410 / 405, fig(...still(n)))); }
for (const n of ['adult-cW', 'adult2-cW', 'female-cX', 'female2-cX']) { const [b, p] = still(n); add(n.split('-')[0] + '-shirt', 168, 420, at(84, 417, 410 / 405, fig({ ...b, top: '#FFFFFF' }, p, 'shirt'))); }

/* ---------------- the cast: poses from cast.js */
for (const [who, C] of Object.entries(J)) {
  const u = C.h / C.s, b0 = { ...BODY[who], ...CAST_TOP[who] }, G = 1.066, k = u / 400 * G, fy = C.h * (1 - 0.12 / C.H), ps = Object.entries(C.p), kid = KID[who], HK = (b0.dim && b0.dim.hk) || 1; let s = '';
  for (const [pose, q] of ps) { const hk = pose === 'floor' ? (who === 'infant' ? 1.7 : 1.36) : HK, b = { ...b0, dim: b0.dim && { ...b0.dim, hk } };
    /* cast.js measures in the person's height without the hair; the top of the hair is at hy + 1.22 R, where headsets and hats go */
    const P = (v) => [v[0] * 400 / G, -v[1] * 400 / G], h1 = P(q[1]), h2 = P(q[2]), ht = P(q[3]), base = pose.replace('-w', ''), sit = /sit|write|book/.test(base), floor = base === 'floor', yaw = { reach: 72, write: 62, sit: 42, book: 42, away: 180, up: 50, cane: 16, floor: 48, freeze: 8, stand: 14, hold: 18, point: 8, phone: 20, cross: 10, shout: 10 }[base] ?? 12;
    const chin = [ht[0] * (sit || base === 'reach' ? 1 : 0.6), ht[1] - q[3][2] * 1.22 * 400 / G + 65 * hk], p = { yaw, head: chin, face: pose.endsWith('-w') ? 'worried' : base === 'shout' ? 'shout' : 'smile' };
    p.hip = kid ? [...kid.hip] : [0, -196]; if (sit) { p.hip = [2, -q[5] * 400 / G + 6]; p.seat = 1; } if (floor) p.blob = 1; if (floor) p.hip = [who === 'infant' ? 4 : -2, -36];
    p.neck = [sit || floor || base === 'reach' ? chin[0] - 3 : chin[0] * 0.55, chin[1] + 13 * Math.sqrt(hk)];
    // hands: the right of the picture is the person's left; h1 is the leading hand
    let R = h1, Lh = h2; p.hR = R; p.hL = Lh;
    if (yaw > 25 && yaw < 100) { p.hL = h1; p.hR = h2; if (base === 'reach' || base === 'write' || base === 'up' || sit || floor) { p.hL = h1; p.hR = h2; } }
    if (base === 'cross') { p.hR = h2; p.hL = h1; p.hR = [-22, h1[1] + 4]; p.hL = [34, h2[1] - 2]; p.eR = [58, -246]; p.eL = [-50, -246]; p.overL = p.overR = true; }
    if (base === 'hold') { p.hR = h1; p.hL = h2; p.overL = p.overR = true; } if (base === 'phone') { p.hR = h1; p.hL = h2; p.eR = [72, -258]; p.overR = true; p.opR = 1; }
    if (base === 'point') p.ptR = 1; if (base === 'freeze') p.opR = p.opL = 1; if (base === 'cane') p.overR = true; if (base === 'up') p.opL = p.opR = 1;
    if (sit) { const kx = 98, ky = p.hip[1] - 4; p.kR = [kx - 12, ky - 2]; p.kL = [kx + 4, ky]; p.fR = [kx - 6, 0, 1]; p.fL = [kx + 14, 0, 1]; }
    if (floor) { const inf = who === 'infant'; p.kR = [inf ? 60 : 62, -36]; p.kL = [inf ? 66 : 68, -30]; p.fR = [inf ? 112 : 112, -4, 0.2, -70]; p.fL = [inf ? 92 : 94, 0, 0.2, -66]; }
    s += cell(q[0] * C.w, 0, C.w, C.h, at(C.x * C.w, fy, k, fig(b, p)));
  }
  add('cast-' + who, C.w * ps.length, C.h, s);
}

/* ---------------- doing something */
{ // five weights: mass grows with height x width squared, so the width follows the root of the BMI (calculators-explore.js MBMI)
  let s = ''; [15.5, 19, 23.5, 30, 38].forEach((v, i) => { const wk = Math.sqrt(v / 23.5), g = (wk - 1) * 36; s += cell(i * 156, 0, 156, 420, at(78, 417.3, 383 / 406, fig({ ...BODY.adult, top: '#E8833A', dim: { wk, S: 47 + g * 0.45 } }, { hL: [-54 - g, -204], hR: [54 + g, -204], eL: [-58 - g, -262], eR: [58 + g, -262] }))); }); add('act-bmi', 780, 420, s); }
{ const b = { ...BODY.adult, top: '#2F74C8' }, k = 669 / 405, f = (x, p) => cell(x, 0, 328, 760, at(164, 757, k, fig(b, p))); // sensation.js: one hand up when he hears it
  add('act-hear', 656, 760, f(0, { hL: [-50, -205], hR: [50, -205] }) + f(328, { hL: [-80, -424], eL: [-76, -338], opL: 1, overL: false, hR: [50, -205] })); }
add('act-board', 310, 300, at(155, 297, 286 / 400, fig({ ...BODY.adult2, ...CAST_TOP.adult2 }, { yaw: 24, hyaw: 84, hip: [-4, -176], neck: [8, -306], head: [14, -318], hL: [-196, -290], hR: [192, -296], eL: [-116, -284], eR: [112, -290], opL: 1, opR: 1, fL: [-58, 0, -0.5], fR: [70, 0, 0.9], kL: [-66, -94], kR: [66, -102] })));
const walk = (q, str, sg) => { // one foot: q 0..1; on the ground for the first half
  const t = q < 0.5 ? 1 - 4 * q : -1 + 4 * (q - 0.5), lift = q < 0.5 ? 0 : Math.sin((q - 0.5) * 2 * Math.PI) * 24, heel = q < 0.5 ? Math.max(0, (q - 0.34) / 0.16) * 24 : (1 - (q - 0.5) * 2) * 34; return [sg * t * str, -lift - (heel > 0 ? heel * 0.28 : 0), sg, sg * heel]; };
{ const b = { ...BODY.adult, ...bibOf() }; let s = ''; function bibOf() { return { bib: true, pants: '#4F8AD0', top: '#F2F4F7', shoe: '#2B2622' }; }
  for (let i = 0; i < 8; i++) { const q = i / 8, hx = 187, k = 230 / 1.1258 / 1.0 / 400 * (1.1258), f = (o) => { const w = walk((q + o) % 1, 66, 1); w[0] -= 205; return w; }, hip = [-168, -168 - Math.cos(q * 4 * Math.PI) * 3];
    // the hands sit at the crate's face (x 0.948 of the frame), a little over half way up
    s += cell(i * 198, 0, 198, 230, at(hx, 229, 0.545, fig(b, { yaw: 90, hip, neck: [-66, -262], head: [-36, -272], tilt: 4, hL: [-16, -214], hR: [-12, -200], eL: [-46, -196], eR: [-40, -184], opL: 1, opR: 1, fL: f(0), fR: f(0.5) }))); }
  add('act-push', 1584, 230, s); s = '';
  for (let i = 0; i < 8; i++) { const q = i / 8, f = (o) => { const w = walk((1 - q + o) % 1, 42, -1); w[0] += 98; return w; }, hip = [84, -184];
    s += cell(i * 115, 0, 115, 230, at(6, 229, 0.545, fig({ ...b, dim: { leg: 0.95 } }, { yaw: -90, hip, neck: [118, -306], head: [116, -319], tilt: 4, hL: [10, -262], hR: [14, -256], eL: [72, -240], eR: [76, -234], fL: f(0), fR: f(0.5) }))); }
  add('act-pull', 920, 230, s); }
{ // the spinning skater: five arm positions (in to out) by eight turns; hands in 3D, then turned
  let s = ''; for (let r = 0; r < 5; r++) for (let j = 0; j < 8; j++) { const yaw = j * 45, t = r / 4, X = [6, 44, 96, 128, 148][r], Z = [34, 52, 44, 24, 0][r], Y = [-286, -284, -300, -306, -310][r], ex = [44, 60, 74, 82, 90][r], ez = [22, 20, 18, 10, 0][r], ey = [-262, -262, -288, -300, -308][r];
    const St = { straight: 1 }, pr = (a, x, z) => a * x * C_(yaw) + z * S_(yaw), dz = (a, x, z) => -a * x * S_(yaw) + z * C_(yaw), p = { ...St, yaw: yaw > 180 ? yaw - 360 : yaw };
    p.hL = [pr(-1, X, Z), Y]; p.hR = [pr(1, X, Z), Y + (r ? 0 : 7)]; p.eL = [pr(-1, ex, ez), ey]; p.eR = [pr(1, ex, ez), ey]; p.overL = dz(-1, X, Z) > 4 && C_(yaw) > -0.5; p.overR = dz(1, X, Z) > 4 && C_(yaw) > -0.5;
    p.fL = [pr(-1, 8, 0), 0, S_(yaw) || 0.1]; p.fR = [pr(1, 9, -4), -12, S_(yaw) || 0.1, S_(yaw) * 18]; s += cell(j * 176, r * 190, 176, 190, at(88, 189, 182 / 405, fig(BODY.skater, p))); }
  add('act-spin', 1408, 950, s); }
add('bust', 440, 462, at(220, 1000, 2.46, fig({ ...BODY.adult, top: '#35906B' }, { hL: [-62, -190], hR: [62, -190] })));

const want = process.argv.slice(2), todo = L.filter((l) => !want.length || want.some((w) => l[0].includes(w)));
const { chromium } = createRequire(import.meta.url)('playwright'); const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), pg = await br.newPage({ deviceScaleFactor: 1 });
for (const [n, w, h, s] of todo) { await pg.setViewportSize({ width: w, height: Math.max(h, 10) }); await pg.setContent(`<style>*{margin:0}svg{display:block}</style>${s}`); await pg.screenshot({ path: TMP + n + '.png', omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } }); }
await br.close(); writeFileSync(TMP + 'list', todo.map((l) => l[0]).join('\n'));
execFileSync('python3', ['-c', `from PIL import Image\nfor n in open('${TMP}list').read().split(): Image.open('${TMP}'+n+'.png').convert('RGBA').save('${OUT}'+n+'.webp',quality=90,method=6)`]); console.log(todo.length + ' pictures drawn');
