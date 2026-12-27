/* The drawn patient of the NREMT tools (docs/scene-fx.md, owner 2026-12-27: the EMT picture was "clearly not really good
   at all"). The body map's 3D model gives every tool its frame and landmarks (scripts/build-body-figures.mjs), but its
   plain render has no fingers, toes, collarbones or knees. This draws a person over the same frame, in the same pixels,
   so every wound, pad, bandage and garment the tools place still lands where it did.

     node scripts/build-drawn-patient.mjs            write nremt/assets/body-figs/<name>-drawn.webp and drawn.js
     node scripts/build-drawn-patient.mjs --svg dir  also write the SVGs

   Needs chromium (CHROME) and python3 with Pillow for the WebP. Figures: adult, female, child, toddler, infant (front).
   The kids keep the model's own outline; adults have a drawn one. Derived from BodyParts3D: same credit and license. */
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const ROOT = dirname(dirname(fileURLToPath(import.meta.url))), OUT = join(ROOT, 'nremt/assets/body-figs');
const svgDir = process.argv.includes('--svg') ? process.argv[process.argv.indexOf('--svg') + 1] : null;
const FIGS = {};
for (const s of ['body', 'case']) new Function('LevlBodyFigs', readFileSync(join(OUT, s + '.js'), 'utf8'))({ add: d => Object.assign(FIGS, d.figs) });

const f = v => String(Math.round(v * 10) / 10);
/* a smooth curve through points (Catmull-Rom as beziers); move: start with M, else L */
function curve(p, move) {
  let d = (move ? 'M' : 'L') + f(p[0][0]) + ' ' + f(p[0][1]);
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' '); }
  return d;
}
/* the adult half outline: [offset from the midline, y] */
const HALF = {
  neck: [[29, 126], [30, 146], [39, 163], [66, 175], [100, 185], [127, 195], [147, 215], [158, 246], [163, 285], [166, 330], [173, 372], [181, 415], [189, 452], [193, 492], [192, 540], [193, 578], [196, 600]],
  inner: [[170, 603], [165, 562], [155, 515], [144, 474], [134, 440], [128, 412], [121, 388], [112, 372]],
  side: [[104, 384], [98, 408], [96, 436], [100, 468], [106, 505], [111, 552], [113, 602], [112, 652], [108, 710], [103, 770], [97, 830], [91, 880], [88, 920], [92, 958], [94, 996], [89, 1036], [80, 1076], [73, 1110], [72, 1132]],
  leg: [[45, 1132], [43, 1104], [37, 1064], [29, 1022], [26, 986], [30, 950], [33, 915], [28, 880], [21, 830], [14, 780], [7, 736], [0, 716]]
};
const BRIEF = { adult: ['#5B7FA6', '#3F5F84'], female: ['#8E6FA8', '#6C5085'], child: ['#5E9C8B', '#3E7768'], toddler: ['#F4F1EA', '#D3CDBF'], infant: ['#F4F1EA', '#D3CDBF'] };
const KIND = { 'adult-front': 'adult', 'female-front': 'female', 'child-front': 'child', 'toddler-front': 'toddler', 'infant-front': 'infant' };
/* where the kids' limbs end in their own frames: wrist y, its inner and outer offsets, hand length; ankle and foot */
const ENDS = { adult: { wy: 596, wi: 170, wo: 196, hl: 92, ay: 1128, ai: 45, ao: 72, crotch: 716, knee: 912 }, female: { wy: 596, wi: 171, wo: 193, hl: 84, ay: 1128, ai: 45, ao: 70, crotch: 716, knee: 912 },
  child: { wy: 690, wi: 186, wo: 212, hl: 88, ay: 1118, ai: 48, ao: 84, crotch: 797, knee: 962 }, toddler: { wy: 698, wi: 206, wo: 240, hl: 86, ay: 1120, ai: 52, ao: 96, crotch: 862, knee: 992 }, infant: { wy: 700, wi: 206, wo: 250, hl: 84, ay: 1112, ai: 52, ao: 106, crotch: 916, knee: 1018 } };
const SK = { base: '#F1C4A4', hi: '#FCE0CB', mid: '#DB9F7C', sh: '#B26B4B', line: '#96543A', blush: '#E98F78', lip: '#C9705F' };

function draw(name) {
  const F = FIGS[name], kind = KIND[name], E = ENDS[kind], L = F.landmarks, A = F.anchors, cx = L.chin[0], kid = kind !== 'adult' && kind !== 'female', id = kind;
  // adult measures to this figure's: y by landmarks, x offsets by the widths at each level
  const ys = [[8, kid ? 10 : 8], [149.7, L.chin[1]], [217.7, L.sternalNotch[1]], [345.9, L.midaxL[1]], [460.4, L.umbilicus[1]], [594.4, L.pubis[1]], [716, E.crotch], [912, E.knee], [1128, E.ay], [1187, 1187]];
  const Y = y => { let i = 1; while (i < ys.length - 1 && y > ys[i][0]) i++; const [a, b] = ys[i - 1], [c, d] = ys[i]; return b + (y - a) * (d - b) / (c - a); };
  const xs = [[150, kid ? A.simNeck[2] / 24.8 : 1], [205, (L.acromionL[0] - cx) / 105.8], [346, (L.midaxL[0] - cx) / 92.2], [527, (L.asisL[0] - cx) / 81.9], [834, (A.simLegR[0] - cx) / 58], [1128, (E.ai + E.ao) / 117]];
  const S = y => { let i = 1; while (i < xs.length - 1 && y > xs[i][0]) i++; const [a, b] = xs[i - 1], [c, d] = xs[i], t = Math.max(0, Math.min(1, (y - a) / (c - a))); return b + (d - b) * t; };
  const P = (o, y, m = 1) => [cx + m * o * (kid ? S(y) : 1), kid ? Y(y) : y];
  const k = kid ? (A.simHead[2] / 44.3) : 1, u = kid ? (L.acromionL[0] - cx) / 105.8 : 1;   // head scale, body scale
  const fem = kind === 'female' ? o => (y => o - (y > 380 && y < 470 ? 5 : 0) + (y > 520 && y < 700 ? 3 : 0) - (y > 195 && y < 560 && o > 120 ? 4 : 0)) : o => () => o;
  // ---- the outline
  let body;
  // the kids' arms spread by their own wrists, their trunk and legs by their own landmarks
  const armS = y => { const t = Math.max(0, Math.min(1, (y - 205) / 390)), a = (L.acromionL[0] - cx) / 105.8, b = (E.wi + E.wo) / 366; return a + (b - a) * t; };
  const armY = y => y <= 330 ? Y(y) : Y(330) + (E.wy + 4 - Y(330)) * (y - 330) / 270;
  { const H = (key, m) => HALF[key].map(q => kid ? [cx + m * q[0] * (key === 'inner' || (key === 'neck' && q[1] > 200) ? (key === 'inner' && q[1] < 390 ? S(q[1]) : armS(q[1])) : S(q[1])), key === 'inner' || key === 'neck' ? armY(q[1]) : Y(q[1])] : [cx + m * fem(q[0])(q[1]), q[1]]), R = a => a.slice().reverse();
    body = curve(H('neck', 1), true) + curve(H('inner', 1)) + curve(H('side', 1).slice()) + curve(H('leg', 1)) + curve(R(H('leg', -1))) + curve(R(H('side', -1))) + curve(R(H('inner', -1))) + curve(R(H('neck', -1))) + 'Z'; }
  // ---- head: skull and jaw over the frame's head
  const hy = kid ? A.simHead[1] : 80, hr = kid ? A.simHead[2] : 44, top = kid ? 10 : 7, chin = L.chin[1] + (kid ? 0 : -3), jaw = kid ? 0.86 : kind === 'female' ? 0.68 : 0.78;
  const hm = hy + (chin - hy) * 0.05, hj = hy + (chin - hy) * (kid ? 0.62 : 0.66);
  const head = `M${f(cx)} ${f(top)}C${f(cx + hr * 0.72)} ${f(top)} ${f(cx + hr * 1.03)} ${f(top + (hy - top) * 0.5)} ${f(cx + hr)} ${f(hm)}C${f(cx + hr * 0.99)} ${f(hm + (hj - hm) * 0.6)} ${f(cx + hr * (jaw + 0.1))} ${f(hj)} ${f(cx + hr * jaw * 0.82)} ${f(hj + (chin - hj) * 0.52)}C${f(cx + hr * jaw * 0.55)} ${f(chin - 1)} ${f(cx + hr * 0.24)} ${f(chin + 2)} ${f(cx)} ${f(chin + 2)}` +
    `C${f(cx - hr * 0.24)} ${f(chin + 2)} ${f(cx - hr * jaw * 0.55)} ${f(chin - 1)} ${f(cx - hr * jaw * 0.82)} ${f(hj + (chin - hj) * 0.52)}C${f(cx - hr * (jaw + 0.1))} ${f(hj)} ${f(cx - hr * 0.99)} ${f(hm + (hj - hm) * 0.6)} ${f(cx - hr)} ${f(hm)}C${f(cx - hr * 1.03)} ${f(top + (hy - top) * 0.5)} ${f(cx - hr * 0.72)} ${f(top)} ${f(cx)} ${f(top)}Z`;
  const ear = m => { const x = cx + m * (hr + 2.5 * k), y = hy + 6 * k; return `<path d="M${f(x - m * 5 * k)} ${f(y - 13 * k)}q${f(m * 10 * k)} ${f(-5 * k)} ${f(m * 10 * k)} ${f(9 * k)}q0 ${f(13 * k)} ${f(-m * 9 * k)} ${f(17 * k)}z" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.3 * k)}" stroke-opacity=".7"/><path d="M${f(x - m * 1 * k)} ${f(y - 9 * k)}q${f(m * 5 * k)} 0 ${f(m * 3 * k)} ${f(8 * k)}q${f(-m * 3 * k)} ${f(3 * k)} ${f(-m * 3 * k)} ${f(7 * k)}" fill="none" stroke="${SK.sh}" stroke-width="${f(1.6 * k)}" stroke-opacity=".7"/>`; };
  // ---- a hand: the back of it, fingers a little curled, thumb toward the body
  const hand = m => { const w = E.wo - E.wi, h = E.hl, mx = cx + m * (E.wi + E.wo) / 2, q = w / 26, y0 = E.wy, X = o => mx + m * o * q, Yh = t => y0 + h * t, out = kid ? 3 : 4, fat = kid ? 1.16 : kind === 'female' ? 0.88 : 1;
    const fg = [[-9.5, 0.56, -9.5 + out * 0.4, 0.95, 8.6], [-1.6, 0.58, -0.6 + out * 0.6, 1.07, 9], [6.4, 0.57, 8 + out * 0.7, 1.01, 8.6], [13.4, 0.52, 16 + out * 0.8, 0.86, 7.6]];
    let s = '', edge = '', skin = '', nail = '', kn = '';
    const TH = `M${f(X(-9))} ${f(Yh(0.2))}Q${f(X(-19))} ${f(Yh(0.36))} ${f(X(-19.5))} ${f(Yh(0.62))}`;
    const palm = `M${f(X(-12))} ${f(y0 - 3)}C${f(X(-12))} ${f(Yh(0.1))} ${f(X(-15))} ${f(Yh(0.3))} ${f(X(-14.4))} ${f(Yh(0.58))}Q${f(X(0))} ${f(Yh(0.68))} ${f(X(17.4))} ${f(Yh(0.54))}C${f(X(18.6))} ${f(Yh(0.32))} ${f(X(14))} ${f(Yh(0.14))} ${f(X(12.6))} ${f(y0 - 3)}Z`;
    const st = (d, c, wd, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(wd * q * fat)}" stroke-linecap="round" stroke-linejoin="round"${o ? ` stroke-opacity="${o}"` : ''}/>`;
    edge += st(TH, SK.line, 11.4) + `<path d="${palm.slice(0, -1)}" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.6 * q)}"/>`;
    fg.forEach(g => { const d = `M${f(X(g[0]))} ${f(Yh(g[1]))}Q${f(X(g[0] * 0.4 + g[2] * 0.6 + 1.2))} ${f(Yh((g[1] + g[3]) / 2))} ${f(X(g[2]))} ${f(Yh(g[3]))}`; edge += st(d, SK.line, g[4] + 2); skin += st(d, SK.base, g[4]) + `<path d="${d}" transform="translate(${f(-m * 1.6 * q)} 0)" fill="none" stroke="${SK.hi}" stroke-width="${f(g[4] * 0.3 * q)}" stroke-linecap="round" stroke-opacity=".75"/>`; nail += `<ellipse cx="${f(X(g[2] + 0.1))}" cy="${f(Yh(g[3]) + 0.5)}" rx="${f(2.5 * q * fat)}" ry="${f(3.2 * q * fat)}" fill="#FBE3D8" stroke="${SK.sh}" stroke-width=".6"/>`; kn += `<path d="M${f(X(g[0] - 3))} ${f(Yh(g[1] - 0.005))}q${f(m * 3 * q)} ${f(3 * q)} ${f(m * 6 * q)} 0" fill="none" stroke="${SK.sh}" stroke-width="${f(1.3 * q)}" stroke-opacity=".6"/>`; const my = (g[1] + g[3]) / 2; kn += `<path d="M${f(X((g[0] + g[2]) / 2 - 2))} ${f(Yh(my))}h${f(m * 4.4 * q)}" stroke="${SK.sh}" stroke-width="${f(1.1 * q)}" stroke-opacity=".5"/>`; });
    skin += st(TH, SK.base, 9.4);
    s = edge + skin + `<path d="${palm}" fill="${SK.base}"/><g clip-path="url(#c${m > 0 ? 'l' : 'r'})"><path d="${palm}" fill="none" stroke="${SK.sh}" stroke-width="${f(9 * q)}" stroke-opacity=".5" filter="url(#b3)"/><path d="M${f(X(-14))} ${f(y0)}H${f(X(14))}" stroke="${SK.sh}" stroke-width="${f(14 * q)}" stroke-opacity=".45" filter="url(#b5)"/></g><path d="M${f(X(12))} ${f(y0 - 10)}C${f(X(14))} ${f(Yh(0.2))} ${f(X(16))} ${f(Yh(0.34))} ${f(X(14))} ${f(Yh(0.55))}" fill="none" stroke="${SK.sh}" stroke-width="${f(6 * q)}" stroke-opacity=".35" filter="url(#b3)"/><path d="M${f(X(-8))} ${f(Yh(0.5))}L${f(X(-5))} ${f(Yh(0.24))}M${f(X(-1))} ${f(Yh(0.52))}L${f(X(-1))} ${f(Yh(0.24))}M${f(X(6))} ${f(Yh(0.5))}L${f(X(3.6))} ${f(Yh(0.24))}" stroke="${SK.mid}" stroke-width="${f(1.6 * q)}" stroke-linecap="round" stroke-opacity=".7"/>` + kn + nail + `<ellipse cx="${f(X(-19.6))}" cy="${f(Yh(0.62))}" rx="${f(2.6 * q)}" ry="${f(3.6 * q)}" fill="#FBE3D8" stroke="${SK.sh}" stroke-width=".6"/>`;
    return `<clipPath id="c${m > 0 ? 'l' : 'r'}"><path d="${palm}"/></clipPath>` + s; };
  // ---- a foot seen from above, toes up and out
  const foot = m => { const w = E.ao - E.ai, q = w / 27, mx = cx + m * (E.ai + E.ao) / 2, y0 = E.ay, X = o => mx + m * o * q, h = 1190 - y0, Yf = t => y0 + h * t, lh = kid ? 1 : 1;
    const d = `M${f(X(-13.5))} ${f(y0 - 8)}C${f(X(-13))} ${f(Yf(0.2))} ${f(X(-18))} ${f(Yf(0.42))} ${f(X(-17))} ${f(Yf(0.74))}Q${f(X(-2))} ${f(Yf(0.98))} ${f(X(21))} ${f(Yf(0.66))}C${f(X(22))} ${f(Yf(0.4))} ${f(X(15))} ${f(Yf(0.2))} ${f(X(13.5))} ${f(y0 - 8)}Z`;
    const toes = [[-12.4, 0.86, 7], [-2.8, 0.92, 4.7], [4.8, 0.88, 4.4], [12, 0.8, 4.1], [18.4, 0.7, 3.8]];
    return `<path d="${d.slice(0, -1)}" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.5 * q)}"/>` + toes.map(t => `<ellipse cx="${f(X(t[0]))}" cy="${f(Yf(t[1]))}" rx="${f(t[2] * q)}" ry="${f(t[2] * 1.18 * q)}" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.3 * q)}"/><ellipse cx="${f(X(t[0]))}" cy="${f(Yf(t[1]) + t[2] * 0.42 * q)}" rx="${f(t[2] * 0.52 * q)}" ry="${f(t[2] * 0.42 * q)}" fill="#FBE3D8" stroke="${SK.sh}" stroke-width=".6"/>`).join('') +
      `<path d="M${f(X(-12.6))} ${f(y0 - 10)}C${f(X(-12))} ${f(Yf(0.2))} ${f(X(-16))} ${f(Yf(0.42))} ${f(X(-15.4))} ${f(Yf(0.7))}Q${f(X(-2))} ${f(Yf(0.84))} ${f(X(19.4))} ${f(Yf(0.6))}C${f(X(20))} ${f(Yf(0.4))} ${f(X(14))} ${f(Yf(0.2))} ${f(X(12.6))} ${f(y0 - 10)}Z" fill="${SK.base}"/><path d="M${f(X(-11))} ${f(y0 - 3)}H${f(X(11))}" stroke="${SK.sh}" stroke-width="${f(15 * q)}" stroke-opacity=".42" filter="url(#b5)"/><path d="M${f(X(11))} ${f(y0)}Q${f(X(16))} ${f(Yf(0.35))} ${f(X(17))} ${f(Yf(0.55))}" fill="none" stroke="${SK.sh}" stroke-width="${f(6 * q)}" stroke-opacity=".32" filter="url(#b3)"/><path d="M${f(X(-9))} ${f(Yf(0.66))}L${f(X(-3))} ${f(Yf(0.2))}M${f(X(0))} ${f(Yf(0.68))}L${f(X(0))} ${f(Yf(0.24))}M${f(X(8))} ${f(Yf(0.62))}L${f(X(3.4))} ${f(Yf(0.24))}" stroke="${SK.mid}" stroke-width="${f(1.8 * q)}" stroke-linecap="round" stroke-opacity=".65"/><ellipse cx="${f(X(-2))}" cy="${f(Yf(0.34))}" rx="${f(7 * q)}" ry="${f(h * 0.2)}" fill="${SK.hi}" opacity=".7" filter="url(#b5)"/>`; };
  // ---- shading pieces, both sides from one description
  const both = fn => fn(1) + fn(-1), pt = (o, y, m) => P(o, y, m).map(f).join(' ');
  const soft = (d, w, o, b, c) => `<path d="${d}" fill="none" stroke="${c || SK.sh}" stroke-width="${f(w * u)}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${o}" filter="url(#b${b})"/>`;
  const fine = (d, w, o) => `<path d="${d}" fill="none" stroke="${SK.line}" stroke-width="${f(w)}" stroke-linecap="round" stroke-opacity="${o}"/>`;
  const glow = (o, y, rx, ry, m, op) => { const c = P(o, y, m); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * (kid ? 0.8 * u : 1))}" fill="${SK.hi}" opacity="${op}" filter="url(#b12)"/>`; };
  const muscle = kind === 'adult' ? 1 : kind === 'female' ? 0.3 : 0;
  let sh = '';
  sh += `<path d="${body}" fill="none" stroke="${SK.sh}" stroke-width="${f(24 * u)}" stroke-opacity=".62" filter="url(#b9)"/><path d="${body}" transform="translate(${f(-7 * u)} ${f(-3 * u)})" fill="none" stroke="${SK.sh}" stroke-width="${f(20 * u)}" stroke-opacity=".34" filter="url(#b9)"/>`;
  sh += both(m => glow(48, 268, 44, 36, m, 0.85) + glow(150, 268, 12, 40, m, m < 0 ? 0.9 : 0.5) + glow(166, 480, 9, 56, m, m < 0 ? 0.8 : 0.45) + glow(62, 790, 20, 92, m, 0.75) + glow(60, 912, 15, 20, m, 0.85) + glow(56, 1010, 9, 66, m, 0.8)) + glow(0, 430, 54, 70, 1, 0.7) + glow(0, 555, 50, 40, 1, 0.45);
  // arms against the chest: the crease of the armpit
  sh += both(m => soft(`M${pt(112, 374, m)}Q${pt(112, 330, m)} ${pt(121, 286, m)}`, 13, 0.6, 5) + fine(`M${pt(112, 372, m)}Q${pt(112, 334, m)} ${pt(120, 296, m)}`, 1.8, 0.6));
  // collarbones, notch, breastbone
  sh += both(m => soft(`M${pt(9, 214, m)}Q${pt(38, 198, m)} ${pt(70, 205, m)}T${pt(118, 201, m)}`, 6, 0.42, 3) + `<path d="M${pt(12, 209, m)}Q${pt(38, 193, m)} ${pt(70, 199, m)}T${pt(114, 196, m)}" fill="none" stroke="${SK.hi}" stroke-width="${f(4 * u)}" stroke-linecap="round" stroke-opacity=".8" filter="url(#b3)"/>`);
  sh += `<ellipse cx="${f(cx)}" cy="${f(P(0, 216)[1])}" rx="${f(8 * u)}" ry="${f(6 * u)}" fill="${SK.sh}" opacity=".45" filter="url(#b3)"/>`;
  sh += soft(`M${pt(0, 232)}L${pt(0, 330)}`, 7, 0.34 * (0.4 + muscle * 0.6), 5);
  if (kind !== 'female') sh += both(m => soft(`M${pt(5, 318, m)}Q${pt(36, 344, m)} ${pt(76, 326, m)}Q${pt(100, 312, m)} ${pt(112, 288, m)}`, 9, 0.22 + 0.3 * muscle, 5) + `<ellipse cx="${P(58, 300, m).map(f)[0]}" cy="${P(58, 300, m).map(f)[1]}" rx="${f(5.4 * u)}" ry="${f(4.4 * u)}" fill="#C27860"/><circle cx="${P(58, 300, m).map(f)[0]}" cy="${P(58, 300, m).map(f)[1]}" r="${f(1.8 * u)}" fill="#A65D47"/>`);
  // the rib arch, the stomach's lines, the hip bones
  sh += both(m => soft(`M${pt(4, 338, m)}Q${pt(34, 356, m)} ${pt(72, 418, m)}`, 8, 0.12 + 0.2 * muscle, 5) + soft(`M${pt(104, 520, m)}Q${pt(82, 560, m)} ${pt(46, 612, m)}`, 8, 0.32, 5));
  if (kind === 'adult') { sh += soft(`M${pt(0, 350)}L${pt(0, 452)}M${pt(0, 474)}L${pt(0, 560)}`, 5, 0.3, 3) + both(m => soft(`M${pt(6, 388, m)}Q${pt(24, 394, m)} ${pt(38, 386, m)}M${pt(6, 426, m)}Q${pt(24, 432, m)} ${pt(40, 424, m)}M${pt(44, 380, m)}Q${pt(52, 440, m)} ${pt(44, 530, m)}`, 5, 0.2, 3)); [360, 378, 396].forEach(y => { sh += both(m => soft(`M${pt(98, y - 6, m)}q${f(-m * 14)} 10 ${f(-m * 26)} 16`, 5, 0.18, 3)); }); }
  const nv = P(0, 460); sh += `<ellipse cx="${f(nv[0])}" cy="${f(nv[1])}" rx="${f(4.4 * u)}" ry="${f(5.6 * u)}" fill="${SK.sh}" opacity=".85" filter="url(#b1)"/><path d="M${f(nv[0] - 6 * u)} ${f(nv[1] - 4 * u)}q${f(6 * u)} ${f(-6 * u)} ${f(12 * u)} 0" fill="none" stroke="${SK.sh}" stroke-width="${f(1.8 * u)}" stroke-opacity=".55"/>`;
  // arms: shoulder cap, elbow crease, forearm; legs: thigh, kneecap, shin
  sh += both(m => soft(`M${pt(128, 236, m)}Q${pt(138, 296, m)} ${pt(150, 318, m)}Q${pt(160, 300, m)} ${pt(162, 270, m)}`, 6, 0.1 + 0.22 * muscle, 5) + soft(`M${pt(136, 428, m)}Q${pt(154, 440, m)} ${pt(176, 428, m)}`, 5, 0.42, 3) + fine(`M${pt(142, 432, m)}Q${pt(155, 439, m)} ${pt(170, 432, m)}`, 1.4, 0.4) + soft(`M${pt(160, 452, m)}Q${pt(172, 510, m)} ${pt(180, 580, m)}`, 5, 0.14 + 0.12 * muscle, 3));
  sh += both(m => soft(`M${pt(84, 660, m)}Q${pt(74, 760, m)} ${pt(72, 868, m)}`, 7, 0.14 + 0.12 * muscle, 5) + soft(`M${pt(42, 888, m)}Q${pt(38, 916, m)} ${pt(48, 938, m)}Q${pt(60, 946, m)} ${pt(72, 938, m)}Q${pt(82, 916, m)} ${pt(78, 888, m)}`, 6, 0.42, 3) + soft(`M${pt(46, 884, m)}Q${pt(60, 876, m)} ${pt(74, 884, m)}`, 4, 0.26, 3) + soft(`M${pt(66, 960, m)}Q${pt(66, 1030, m)} ${pt(62, 1110, m)}`, 6, 0.26, 3));
  // neck
  const neck = `<path d="M${f(cx - hr * 0.8)} ${f(hj)}Q${f(cx)} ${f(chin + 26 * k)} ${f(cx + hr * 0.8)} ${f(hj)}L${f(cx + 40 * k)} ${f(chin + 16 * k)}Q${f(cx)} ${f(chin + 34 * k)} ${f(cx - 40 * k)} ${f(chin + 16 * k)}Z" fill="${SK.sh}" opacity=".6" filter="url(#b5)"/>` + both(m => soft(`M${pt(27, 158, m)}Q${pt(18, 190, m)} ${pt(7, 212, m)}`, 5, 0.3, 3));
  // the nose and lips, at the measures the tools draw their eyes and mouths with (emt-figure.js measure(), patient-draw.js face())
  const hd = F.anchors.simHead || F.anchors.head, fs = hd[2] / 44.3, fy = hd[1] + (F.landmarks.chin[1] - hd[1]) * 0.16, fe = kid ? fy : 77, ks = kid ? fs : 1, kx = kid ? hd[0] : 240;
  const FP = d => d.replace(/([A-Z])|(-?[\d.]+) (-?[\d.]+)/g, (a, c, x, y) => c || `${f(kx + (x - 240) * ks)} ${f(fe + (y - 77) * ks)}`);
  const fs2 = (d, c, w, o, b) => `<path d="${FP(d)}" fill="none" stroke="${c}" stroke-width="${f(w * ks)}" stroke-linecap="round" stroke-opacity="${o}"${b ? ` filter="url(#b${b})"` : ''}/>`;
  const ff = (d, c, o, b) => `<path d="${FP(d)}" fill="${c}" opacity="${o}"${b ? ` filter="url(#b${b})"` : ''}/>`;
  const feat = ff('M233 68 Q236 86 230 98 Q236 104 240 104 L240 70 Z', SK.sh, 0.34, 3) + ff('M239 66 Q243 66 243 74 L244 94 Q240 99 237 94 L238 74 Z', SK.hi, 0.95, 1) +
    fs2('M230 97 Q228 103 233 104 M250 97 Q252 103 247 104', SK.line, 1.5, 0.6) + ff('M233 102 Q236 100 238 103 Q236 105 233 104 Z M247 102 Q244 100 242 103 Q244 105 247 104 Z', '#7C4030', 0.75) + fs2('M237 105 Q240 107 243 105', SK.sh, 1.6, 0.7) +
    ff('M228 119 Q235 114 238 115 Q240 116 242 115 Q245 114 252 119 Q240 121 228 119 Z', '#C06B5E', 0.8) + ff('M228 119 Q240 122 252 119 Q247 128 240 128 Q233 128 228 119 Z', '#D58576', 0.85) + ff('M234 123 Q240 122 246 123 Q243 125 240 125 Q236 125 234 123 Z', '#F4C0B2', 0.7, 1) +
    fs2('M233 131 Q240 134 247 131', SK.sh, 3, 0.4, 3) + fs2('M212 68 Q222 60 233 65 M247 65 Q258 60 268 68', SK.sh, 5, 0.3, 3) + fs2('M214 86 Q224 91 233 85 M247 85 Q256 91 266 86', SK.sh, 2, 0.35, 1);
  // briefs (a diaper for the little ones); the female figure also a sports top
  const by = kid ? Y(560) : 566, bh = kid ? Y(716) : 726, W = P(115, 640)[0] - cx + 3, B = BRIEF[kind], leg = kind === 'adult' ? 742 : 0;
  let cloth = `<path d="M${f(cx - W)} ${f(by)}Q${f(cx)} ${f(by + 16 * u)} ${f(cx + W)} ${f(by)}L${f(cx + W)} ${f(leg || by + 40 * u)}${leg ? `L${f(cx + 10)} ${f(leg + 4)}L${f(cx)} ${f(bh - 4)}L${f(cx - 10)} ${f(leg + 4)}L${f(cx - W)} ${f(leg)}` : `Q${f(cx + 62 * u)} ${f(by + 62 * u)} ${f(cx + 18 * u)} ${f(bh + 4)}L${f(cx - 18 * u)} ${f(bh + 4)}Q${f(cx - 62 * u)} ${f(by + 62 * u)} ${f(cx - W)} ${f(by + 40 * u)}`}Z" fill="${B[0]}"/>` +
    `<path d="M${f(cx - W)} ${f(by + 1)}Q${f(cx)} ${f(by + 17 * u)} ${f(cx + W)} ${f(by + 1)}" fill="none" stroke="${B[1]}" stroke-width="${f(9 * u)}"/>` + soft(`M${f(cx)} ${f(by + 30 * u)}Q${f(cx + 5)} ${f((by + bh) / 2 + 20)} ${f(cx)} ${f(bh - 6)}M${f(cx - 60 * u)} ${f(by + 40 * u)}q${f(24 * u)} ${f(30 * u)} ${f(48 * u)} ${f(52 * u)}M${f(cx + 60 * u)} ${f(by + 40 * u)}q${f(-24 * u)} ${f(30 * u)} ${f(-48 * u)} ${f(52 * u)}`, 5, 0.5, 3, B[1]);
  if (kind === 'female') cloth += `<path d="M150 262Q170 246 184 214L198 214Q206 262 240 268Q274 262 282 214L296 214Q310 246 330 262L346 380Q240 398 134 380Z" fill="${B[0]}"/>` + both(m => soft(`M${240 + m * 8} 330Q${240 + m * 44} 372 ${240 + m * 86} 330`, 12, 0.5, 5, B[1]) + `<ellipse cx="${240 + m * 46}" cy="304" rx="30" ry="24" fill="#B596CC" opacity=".7" filter="url(#b9)"/>`) + `<path d="M134 380Q240 398 346 380" fill="none" stroke="${B[1]}" stroke-width="8"/>`;
  // head shading: brow, eye hollows, cheeks, nose shade, chin
  const hs = `<path d="${head}" fill="none" stroke="${SK.sh}" stroke-width="${f(17 * k)}" stroke-opacity=".55" filter="url(#b5)"/><path d="${head}" transform="translate(${f(-5 * k)} ${f(-3 * k)})" fill="none" stroke="${SK.sh}" stroke-width="${f(13 * k)}" stroke-opacity=".3" filter="url(#b5)"/>` +
    `<ellipse cx="${f(cx - 6 * k)}" cy="${f(top + (hy - top) * 0.5)}" rx="${f(25 * k)}" ry="${f(17 * k)}" fill="${SK.hi}" opacity=".9" filter="url(#b9)"/>` + both(m => `<ellipse cx="${f(cx + m * 16 * k)}" cy="${f(hy - 1 * k)}" rx="${f(10 * k)}" ry="${f(6 * k)}" fill="${SK.sh}" opacity=".24" filter="url(#b3)"/><ellipse cx="${f(cx + m * 24 * k)}" cy="${f(hy + (chin - hy) * 0.38)}" rx="${f(10 * k)}" ry="${f(8 * k)}" fill="${SK.blush}" opacity="${kid ? 0.42 : 0.26}" filter="url(#b5)"/>`) + `<ellipse cx="${f(cx)}" cy="${f(chin - 9 * k)}" rx="${f(10 * k)}" ry="${f(6 * k)}" fill="${SK.hi}" opacity="${kid ? 0.3 : 0.6}" filter="url(#b3)"/>`;
  const blur = [1, 3, 5, 9, 12].map(b => `<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f(b * (b > 1 ? 0.8 * (kid ? u : 1) : 1))}"/></filter>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${F.w} ${F.h}" width="${F.w}" height="${F.h}"><defs>${blur}<clipPath id="c"><path d="${body}"/></clipPath><clipPath id="h"><path d="${head}"/></clipPath></defs>` +
    `<path d="${body}" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.7 * u)}" stroke-opacity=".75"/><g clip-path="url(#c)">${sh}${neck}${cloth}<path d="${body}" transform="translate(-6 -2)" fill="none" stroke="#1B2733" stroke-width="14" stroke-opacity=".10" filter="url(#b5)"/></g>` + both(foot) + both(hand) +
    both(m => `<path d="M${f(cx + m * (E.wi + 1))} ${f(E.wy + 6)}Q${f(cx + m * (E.wi + E.wo) / 2)} ${f(E.wy + 12)} ${f(cx + m * (E.wo - 1))} ${f(E.wy + 5)}" fill="none" stroke="${SK.sh}" stroke-width="1.6" stroke-opacity=".5"/>`) +
    both(ear) + `<path d="${head}" fill="${SK.base}" stroke="${SK.line}" stroke-width="${f(1.5 * k)}" stroke-opacity=".7"/><g clip-path="url(#h)">${hs}${feat}</g></svg>`;
  // hands and feet as plain shapes, for the shadow
  const ends = [1, -1].flatMap(m => { const h0 = cx + m * (E.wi + E.wo) / 2, hq = (E.wo - E.wi) / 26, a0 = cx + m * (E.ai + E.ao) / 2, aq = (E.ao - E.ai) / 27, el = (x, y, rx, ry) => `M${f(x - rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 0 ${f(x + rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 0 ${f(x - rx)} ${f(y)}Z`;
    return [el(h0 + m * 3 * hq, E.wy + E.hl * 0.55, 18 * hq, E.hl * 0.52), el(a0 + m * aq, (E.ay + 1190) / 2 - 4, 19 * aq, (1190 - E.ay) / 2)]; });
  // the outline the tools clip clothes to and cast the shadow from: the body and head, without the open fingers
  return { svg, outline: body + head, ends: ends.join('') };
}

const { chromium } = await import('playwright');
const br = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const tmp = mkdtempSync(join(tmpdir(), 'drawn-')), data = {};
if (svgDir) mkdirSync(svgDir, { recursive: true });
for (const name of Object.keys(KIND)) {
  const F = FIGS[name], r = draw(name), pg = await br.newPage({ viewport: { width: F.w, height: F.h }, deviceScaleFactor: 1.7 });
  await pg.setContent(`<style>*{margin:0}svg{display:block}</style>${r.svg}`); const png = join(tmp, name + '.png');
  await pg.screenshot({ path: png, omitBackground: true }); await pg.close();
  if (svgDir) writeFileSync(join(svgDir, name + '.svg'), r.svg);
  execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],"WEBP",quality=84,method=6,alpha_quality=90)', png, join(OUT, name + '-drawn.webp')]);
  data[name] = { src: `body-figs/${name}-drawn.webp`, outline: r.outline, ends: r.ends };
}
await br.close();
writeFileSync(join(OUT, 'drawn.js'), `/* Generated by scripts/build-drawn-patient.mjs: the drawn patient over the model's frame (same pixels, same landmarks).
   Derived from BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 Japan; same license. */
LevlBodyFigs.drawn(${JSON.stringify(data)});\n`);
console.log('drawn:', Object.keys(data).join(', '));
