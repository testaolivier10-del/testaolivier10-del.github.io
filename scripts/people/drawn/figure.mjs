/* One drawn person as SVG, flat shapes to match the tools' scenes (owner, 2027-01-01: "models should fit the rest of the
   style", look A with faces). Units: 400 = a grown-up's standing height, feet at y 0, up is negative, x to the right.
   fig(body, pose): the pose gives where the hands, feet, hips and head are, so a picture can match the places the tools
   already hang props on. yaw: 0 faces the viewer, 90 faces right, 180 is the back. */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v * (1 - t) + hex(b)[i] * t).toString(16).padStart(2, '0')).join('');
const dk = (c, t = 0.14) => mix(c, '#16243a', t), n = (v) => Math.round(v * 100) / 100;
const S_ = (d) => Math.sin((d * Math.PI) / 180), C_ = (d) => Math.cos((d * Math.PI) / 180);
let uid = 0;

/* a limb piece that narrows from r1 to r2, with round ends */
function cap(a, b, r1, r2, c) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<path fill="${c}" d="M${n(a[0] + nx * r1)} ${n(a[1] + ny * r1)}L${n(b[0] + nx * r2)} ${n(b[1] + ny * r2)}A${n(r2)} ${n(r2)} 0 0 0 ${n(b[0] - nx * r2)} ${n(b[1] - ny * r2)}L${n(a[0] - nx * r1)} ${n(a[1] - ny * r1)}A${n(r1)} ${n(r1)} 0 0 0 ${n(a[0] + nx * r1)} ${n(a[1] + ny * r1)}Z"/>`;
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* the joint between a and b: two bones of length l1, l2; side +1 or -1 picks the bend. Short of reach, the bones stretch. */
function joint(a, b, l1, l2, side) {
  let d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01; const k = Math.max(1, (d * 1.002) / (l1 + l2)); l1 *= k; l2 *= k;
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const t = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - t * t)), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  return [a[0] + ux * t - uy * h * side, a[1] + uy * t + ux * h * side];
}

/* ------------------------------------------------------------------ head: 60 tall at scale 1, chin at (0, 0) */
function head(b, yaw, face, tilt) {
  const s = S_(yaw), c = C_(yaw), sk = b.skin, sk2 = dk(sk, 0.13), hr = b.hair, hr2 = dk(hr, 0.2), cut = b.cut, back = c < -0.5, prof = Math.abs(s) > 0.8 && !back, dir = s < 0 ? -1 : 1;
  let under = '', over = '', f = '';
  const ink = '#2b2a33', lip = dk(sk, 0.52), brow = b.old ? '#a9a5a2' : mix(hr, '#1b1b22', 0.25), baby = b.kid ? 1 : 0;
  const smile = face === 'worried' ? 'worried' : face === 'shout' ? 'shout' : 'smile';
  if (back) {
    const H = { long: 'M-22 -34Q-26 -66 0 -66Q26 -66 22 -34Q25 6 27 40Q0 50 -27 40Q-25 6 -22 -34Z', bob: 'M-23 -34Q-26 -66 0 -66Q26 -66 23 -34Q27 -14 22 2Q0 8 -22 2Q-27 -14 -23 -34Z', curly: 'M-26 -30a13 13 0 0 1 1 -20a14 14 0 0 1 14 -14a15 15 0 0 1 22 0a14 14 0 0 1 14 14a13 13 0 0 1 1 20a13 13 0 0 1 -8 18Q0 -4 -18 -12a13 13 0 0 1 -8 -18Z', tail: 'M-21 -30Q-25 -65 0 -65Q25 -65 21 -30Q18 -12 0 -12Q-18 -12 -21 -30Z', bun: 'M-21 -30Q-25 -65 0 -65Q25 -65 21 -30Q18 -12 0 -12Q-18 -12 -21 -30Z', none: 'M0 0Z' }[cut] || 'M-21 -30Q-25 -65 0 -65Q25 -65 21 -30Q20 -12 12 -10H-12Q-20 -12 -21 -30Z';
    f = `<circle cx="-20" cy="-26" r="4.6" fill="${sk2}"/><circle cx="20" cy="-26" r="4.6" fill="${sk2}"/><path fill="${sk}" d="M-20 -34Q-20 -56 0 -56Q20 -56 20 -34Q20 -8 10 0H-10Q-20 -8 -20 -34Z"/><path fill="${hr}" d="${H}"/>` + (cut === 'tail' ? `<path fill="${hr2}" d="M-6 -44Q-10 -10 -5 14Q0 22 5 14Q10 -10 6 -44Z"/>` : '') + (cut === 'bun' ? `<circle cy="-58" r="11" fill="${hr2}"/>` : '');
    return { under: '', over: f };
  }
  if (prof) {
    // drawn facing right, then mirrored
    const capH = { short: 'M17 -43Q22 -66 -4 -66Q-28 -65 -25 -34Q-24 -20 -17 -14Q-12 -18 -11 -28Q-6 -32 -5 -42Q8 -40 17 -43Z', fade: 'M18 -45Q18 -64 -4 -64Q-26 -62 -23 -34Q-21 -22 -15 -18L-11 -28Q-6 -32 -5 -45Z', curly: 'M18 -42a13 13 0 0 0 -5 -19a14 14 0 0 0 -18 -6a14 14 0 0 0 -18 9a13 13 0 0 0 -6 20a13 13 0 0 0 4 18a10 10 0 0 0 12 4Q-10 -16 -10 -28Q-5 -32 -4 -42Z', long: 'M17 -41Q22 -67 -4 -67Q-29 -66 -25 -34Q-27 4 -30 38Q-16 46 -6 38Q-10 8 -9 -26Q-3 -32 -1 -44Q8 -42 17 -41Z', bob: 'M17 -41Q22 -67 -4 -67Q-30 -66 -26 -34Q-28 -12 -22 2Q-12 6 -4 0Q-9 -12 -8 -28Q-3 -33 -1 -44Q8 -42 17 -41Z', tail: 'M17 -43Q20 -66 -4 -66Q-27 -65 -23 -34Q-21 -20 -14 -18Q-10 -22 -10 -30Q-5 -34 -3 -46Q8 -42 17 -43Z', bun: 'M17 -43Q20 -66 -4 -66Q-27 -65 -23 -34Q-21 -20 -14 -18Q-10 -22 -10 -30Q-5 -34 -3 -46Q8 -42 17 -43Z', bald: 'M-7 -40Q-22 -48 -23 -32Q-21 -18 -14 -15Q-10 -20 -10 -28Z', none: 'M0 0Z' }[cut] || 'M0 0Z';
    under = cut === 'tail' ? `<path fill="${hr2}" d="M-20 -52Q-42 -50 -38 -14Q-36 4 -30 6Q-28 -20 -18 -40Z"/>` : cut === 'bun' ? `<circle cx="-20" cy="-58" r="11" fill="${hr2}"/>` : '';
    f = `<path fill="${sk}" d="M-21 -34Q-22 -58 -2 -58Q17 -58 18.5 -38L19 -31L24.5 -21.5Q25 -18.5 20 -18L20 -10Q20 -1 11 0Q0 1 -6 -6L-12 0Q-21 -12 -21 -34Z"/><path fill="${hr}" d="${capH}"/><ellipse cx="-8.5" cy="-25" rx="4.4" ry="5.6" fill="${sk2}"/><ellipse cx="12.4" cy="-30" rx="1.8" ry="${2.5 + baby * 0.5}" fill="${ink}"/><g fill="none" stroke-linecap="round"><path d="M8.6 -36.5Q12 -38.5 15.6 -36.8" stroke="${brow}" stroke-width="2"/>` +
      (smile === 'shout' ? `</g><ellipse cx="16.5" cy="-11" rx="3.6" ry="4.4" fill="${lip}"/><g>` : `<path d="${smile === 'worried' ? 'M12 -10Q15 -13 19 -11.5' : 'M12 -12.5Q15 -9 19 -11'}" stroke="${lip}" stroke-width="1.9"/>`) + '</g>';
    const w = (t) => (t ? `<g transform="scale(${dir} 1)">${t}</g>` : ''); return { under: w(under), over: w(f) };
  }
  const q = s * 11, jaw = b.fem || b.kid ? 15 : 17.5, ear = (sd) => { const x = sd * 20 * c - s * 5; return sd * s > 0.45 ? '' : `<circle cx="${n(x)}" cy="-25" r="4.6" fill="${sk2}"/>`; };
  const Hd = `M-20 -34Q-20 -57 0 -57Q20 -57 20 -34Q20 -20 ${jaw} -13Q${(b.kid ? 12.5 : 9) + q * 0.3} 0 ${q * 0.35} 0Q${(b.kid ? -12.5 : -9) + q * 0.3} 0 ${-jaw} -13Q-20 -20 -20 -34Z`;
  const cap0 = { short: 'M-22 -30Q-25 -65 2 -65Q26 -65 22 -30Q20 -36 18 -43Q4 -40 -10 -48Q-17 -42 -22 -30Z', fade: 'M-20.5 -36Q-22 -63 0 -63Q22 -63 20.5 -36L17 -46Q0 -52 -17 -46Z', curly: 'M-21 -34Q-20 -51 0 -50Q20 -51 21 -34a13 13 0 0 0 3 -18Q14 -68 0 -66Q-16 -68 -24 -52a13 13 0 0 0 3 18Z', long: 'M-22 -26Q-25 -65 1 -66Q26 -65 22 -26Q19 -42 6 -51Q-6 -40 -22 -26Z', bob: 'M-23 -26Q-25 -65 1 -66Q25 -65 23 -26Q20 -40 12 -48Q-6 -42 -23 -26Z', bun: 'M-22 -30Q-24 -65 0 -66Q24 -65 22 -30Q16 -49 0 -50Q-16 -49 -22 -30Z', tail: 'M-22 -30Q-24 -65 0 -66Q24 -65 22 -30Q16 -47 -2 -50Q-16 -47 -22 -30Z', bald: 'M-21 -26Q-25 -38 -19 -44Q-18 -36 -18 -26ZM21 -26Q25 -38 19 -44Q18 -36 18 -26Z', none: 'M-7 -55Q0 -62 7 -56Q2 -58 0 -54Q-3 -57 -7 -55Z' }[cut];
  under = { curly: 'M-27 -30a13 13 0 0 1 2 -20a14 14 0 0 1 16 -15a15 15 0 0 1 20 1a14 14 0 0 1 15 15a13 13 0 0 1 0 20a11 11 0 0 1 -6 14L-20 -15a11 11 0 0 1 -7 -15Z', long: 'M-23 -34Q-26 -66 0 -66Q26 -66 23 -34Q25 0 29 32Q16 40 0 36Q-16 40 -29 32Q-25 0 -23 -34Z', bob: 'M-24 -36Q-26 -66 0 -66Q26 -66 24 -36Q28 -14 23 2Q0 8 -23 2Q-28 -14 -24 -36Z', bun: 'M0 -75a12 10 0 1 1 -.1 0Z', tail: s > -0.2 ? 'M-14 -56Q-38 -52 -33 -14Q-31 4 -25 4Q-26 -20 -12 -36Z' : true ? 'M14 -56Q38 -52 33 -14Q31 4 25 4Q26 -20 12 -36Z' : '' }[cut] || '';
  const e = 7.6 * (0.55 + 0.45 * c) + baby * 0.6, ey = -28 + baby * 3, my = -12 + baby * 1.5, X = (v) => n(q + v), w = 4.2 * (0.6 + 0.4 * c);
  f = ear(-1) + ear(1) + `<path fill="${sk}" d="${Hd}"/>` + (b.beard ? `<path fill="${hr}" d="M-19.6 -24Q-19 -14 ${-jaw} -11Q-9 2 0 2Q9 2 ${jaw} -11Q19 -14 19.6 -24Q14 -17 ${X(6)} -17H${X(-6)}Q-14 -17 -19.6 -24Z"/>` : '') +
    `<g fill="${ink}"><ellipse cx="${X(-e)}" cy="${ey}" rx="1.95" ry="${2.4 + baby * 0.5}"/><ellipse cx="${X(e)}" cy="${ey}" rx="1.95" ry="${2.4 + baby * 0.5}"/></g><g fill="none" stroke-linecap="round"><path d="${smile === 'worried' ? `M${X(-e - w)} ${ey - 5}Q${X(-e)} ${ey - 7.5} ${X(-e + w)} ${ey - 8.5}M${X(e - w)} ${ey - 8.5}Q${X(e)} ${ey - 7.5} ${X(e + w)} ${ey - 5}` : `M${X(-e - w)} ${ey - 6}Q${X(-e)} ${ey - 8.3} ${X(-e + w * 0.8)} ${ey - 6.6}M${X(e - w * 0.8)} ${ey - 6.6}Q${X(e)} ${ey - 8.3} ${X(e + w)} ${ey - 6}`}" stroke="${brow}" stroke-width="2"/>` +
    `<path d="${s >= -0.1 ? `M${X(1)} ${ey + 3}Q${X(3.4)} ${ey + 7.4} ${X(-0.4)} ${ey + 8.2}` : `M${X(-1)} ${ey + 3}Q${X(-3.4)} ${ey + 7.4} ${X(0.4)} ${ey + 8.2}`}" stroke="${dk(sk, 0.28)}" stroke-width="1.6"/>` +
    (smile === 'shout' ? `</g><ellipse cx="${X(0)}" cy="${my + 1}" rx="4.6" ry="5.4" fill="${lip}"/><g>` : `<path d="${smile === 'worried' ? `M${X(-5)} ${my + 2}Q${X(0)} ${my - 2.4} ${X(5)} ${my + 2}` : `M${X(-5.6)} ${my - 1}Q${X(0)} ${my + 3.4} ${X(5.6)} ${my - 1}`}" stroke="${lip}" stroke-width="1.9"/>`) + `</g><path fill="${hr}" d="${cap0}"/>`;
  return { under: under ? `<path fill="${hr2}" d="${under}"/>` : '', over: f };
}

/* ------------------------------------------------------------------ the whole person */
export function fig(b, p, only) {
  const yaw = p.yaw || 0, s = S_(yaw), c = C_(yaw), back = c < -0.5, side = Math.abs(s) > 0.8, B = { S: b.fem ? 40 : 47, W: b.fem ? 28 : 35, H: 35, D: 21, leg: 1, arm: 1, hk: 1, wk: 1, neck: 9, al: [66, 60], ...(b.dim || {}) };
  const hip = p.hip || [0, -196], nk = p.neck || [hip[0], -328], lean = Math.atan2(nk[0] - hip[0], hip[1] - nk[1]), len = Math.hypot(nk[0] - hip[0], nk[1] - hip[1]);
  const wd = (f, d) => Math.abs(c) * f + Math.abs(s) * d, W = B.W * B.wk, sh = wd(B.S, B.D + 1), wa = wd(W, (B.D - 2) * B.wk), hp = wd(B.H * (1 + (B.wk - 1) * 0.8), B.D * (1 + (B.wk - 1) * 0.9));
  // torso in its own frame: origin at the hips, up is -y
  const T = (x, y) => [hip[0] + x * Math.cos(lean) - y * Math.sin(lean), hip[1] + x * Math.sin(lean) + y * Math.cos(lean)], L = -len, hem = 14;
  const V = (y) => L + (y / 132) * (len), nw = wd(13, 11);
  const body = p.blob ? `M${-nw} ${L}Q${n(-sh)} ${n(V(2))} ${n(-sh)} ${n(V(50))}Q${n(-hp * 1.1)} ${hem + 14} ${n(-hp * 0.5)} ${hem + 15}H${n(hp * 0.5)}Q${n(hp * 1.1)} ${hem + 14} ${n(sh)} ${n(V(50))}Q${n(sh)} ${n(V(2))} ${nw} ${L}Q0 ${n(V(12))} ${-nw} ${L}Z` : `M${-nw} ${L}Q${n(-sh + 6)} ${n(V(4))} ${n(-sh)} ${n(V(20))}L${n(-sh + 6)} ${n(V(56))}Q${n(-wa - 1)} ${n(V(88))} ${n(-wa)} ${n(V(100))}L${n(-hp - 1)} ${hem}Q0 ${hem + 6} ${n(hp + 1)} ${hem}L${n(wa)} ${n(V(100))}Q${n(wa + 1)} ${n(V(88))} ${n(sh - 6)} ${n(V(56))}L${n(sh)} ${n(V(20))}Q${n(sh - 6)} ${n(V(4))} ${nw} ${L}Q0 ${back ? L + 3 : n(V(12))} ${-nw} ${L}Z`;
  const tf = `translate(${n(hip[0])} ${n(hip[1])}) rotate(${n((lean * 180) / Math.PI)})`, top = b.top, out = b.layer || top, id = 'pc' + uid++;
  const shade = s < -0.3 ? -1 : 1;
  const deco = b.layer && !back ? `<path fill="${top}" d="M${n(s * 12 - 10)} ${L}L${n(s * 12 - 13)} 30H${n(s * 12 + 13)}L${n(s * 12 + 10)} ${L}Z"/>` : '';
  const bib = b.bib ? `<path fill="${b.pants}" d="M${n(-hp - 4)} 40V${n(V(92))}Q${n(-hp * 0.8)} ${n(V(84))} ${n(-sh * 0.5)} ${n(V(46))}H${n(sh * 0.5)}Q${n(hp * 0.8)} ${n(V(84))} ${n(hp + 4)} ${n(V(92))}V40Z"/><path stroke="${b.pants}" stroke-width="9" d="M${n(-sh * 0.42)} ${n(V(50))}L${n(-sh * 0.5)} ${L - 2}M${n(sh * 0.42)} ${n(V(50))}L${n(sh * 0.5)} ${L - 2}"/>` : '';
  const collar = b.collar && !back ? `<path fill="${mix(out, '#ffffff', 0.35)}" d="M${n(s * 7 - 13)} ${L - 1}L${n(s * 9)} ${n(V(24))}L${n(s * 7 + 13)} ${L - 1}L${n(s * 7 + 17)} ${n(V(14))}L${n(s * 9 + 3)} ${n(V(26))}H${n(s * 9 - 3)}L${n(s * 7 - 17)} ${n(V(14))}Z"/><path stroke="${dk(out, 0.25)}" stroke-width="1.6" d="M${n(s * 9)} ${n(V(28))}V${hem}"/>` : '';
  const torso = `<g transform="${tf}"><clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${out}"/><g clip-path="url(#${id})">${deco}${bib}${collar}<path d="M${n(shade * sh * 0.4)} ${L - 8}Q${n(shade * sh * 0.22)} ${n(V(66))} ${n(shade * wa * 0.56)} 30H${shade * 90}V${L - 8}Z" fill="#0d1c33" opacity=".1"/></g></g>`;

  // legs
  const lk = B.leg, legs = [-1, 1].map((a) => {
    const P = a < 0 ? p.fL : p.fR, hx = a * c * 17 * (1 + (B.wk - 1) * 0.5), J = T(hx, 4), F = P || [hip[0] + a * 17 * c + s * 2, 0], ank = [F[0], F[1] - 17 * B.hk ** 0.5], far = a * s > 0.25, l = (-196 * -1) / 2;
    const kn = (a < 0 ? p.kL : p.kR) || joint(J, ank, 94 * lk, 90 * lk, !P || p.straight ? 0 : s > 0.2 ? -1 : s < -0.2 ? 1 : 0), wl = 1 + (B.wk - 1) * 0.45, r = b.fem ? [18, 12.6, 9.4] : [18.5, 14.2, 11.4], col = far || (Math.abs(s) < 0.25 && a < 0) ? dk(b.pants, 0.16) : b.pants;
    const fd = P && P[2] != null ? P[2] : Math.abs(s) > 0.2 ? s : a * 0.45, rot = (P && P[3]) || 0, sl = (14 + 19 * Math.abs(fd)) * B.hk ** 0.4, hl = 12 * B.hk ** 0.4, d = fd < 0 ? -1 : 1, shc = far ? dk(b.shoe, 0.2) : b.shoe;
    const shoe = `<g transform="translate(${n(ank[0])} ${n(ank[1])}) rotate(${n(rot)})"><path fill="${shc}" transform="scale(${d} ${n(B.hk ** 0.4)})" d="M${n(-hl)} -5H${n(hl - 2)}Q${n(hl + 1)} 3 ${n(sl - 5)} 6Q${n(sl)} 9 ${n(sl)} 17H${n(-hl)}Z"/></g>`;
    return { a, far, z: a * s, s: cap(J, kn, r[0] * wl, r[1] * wl, col) + cap(kn, ank, r[1] * wl, r[2] * wl, col) + shoe };
  }).sort((u, v) => v.z - u.z);

  // arms
  const arms = [-1, 1].map((a) => {
    const H = a < 0 ? p.hL : p.hR; if (!H) return null;
    const A = T(a * c * (B.S - 11) - s * a * 2, V(19)), far = a * s > 0.25, dx = H[0] - A[0], dy = H[1] - A[1], d = Math.hypot(dx, dy), hang = dy > 0.72 * d, up = dy < -0.3 * d;
    const fit = Math.min(1, ((hang ? 1.025 : 1.2) * d) / ((B.al[0] + B.al[1]) * B.arm)), bendTo = (sg) => joint(A, H, B.al[0] * B.arm * fit, B.al[1] * B.arm * fit, sg), e1 = bendTo(1), e2 = bendTo(-1), outw = Math.abs(s) > 0.6 ? -s : a * c;
    const E = (a < 0 ? p.eL : p.eR) || (hang || up ? (e1[0] - e2[0]) * outw > 0 ? e1 : e2 : e1[1] > e2[1] ? e1 : e2), long = b.sleeve === 'long', cl = far ? dk(out, 0.2) : dk(out, 0.09), sk = far ? dk(b.skin, 0.12) : b.skin, w = (b.fem ? 0.84 : 1) * (1 + (B.wk - 1) * 0.5) * B.ak0 || (b.fem ? 0.84 : 1) * (1 + (B.wk - 1) * 0.5);
    const ang = (Math.atan2(H[1] - E[1], H[0] - E[0]) * 180) / Math.PI, hs = (b.fem ? 0.88 : 1) * B.hk ** 0.35, pt = (a < 0 ? p.ptL : p.ptR), open = (a < 0 ? p.opL : p.opR);
    const hand = `<g transform="translate(${n(H[0])} ${n(H[1])}) rotate(${n(ang)}) scale(${n(hs)} ${n(hs * (dx * 1 < 0 ? -1 : 1))})"><path fill="${sk}" d="${pt ? 'M-12 -7Q-2 -9 5 -7L20 -6.4a2.9 2.9 0 0 1 0 5.8L7 -0.6Q9 7 2 7.5Q-6 8 -12 6Z' : open ? 'M-12 -6.5Q-4 -8.5 4 -8L14 -7Q18 -5 17 0Q17 6 12 7L0 7.5Q-8 8 -12 6ZM-4 -6Q0 -15 5 -15.5Q9 -15 7 -11L3 -5Z' : 'M-12 -6.5Q-4 -9 4 -8.4Q12 -7.6 12 0Q12 8 3 8.4Q-6 9 -12 6ZM-3 -6Q1 -12 6 -11.4Q9 -10 7 -7L2 -3Z'}"/></g>`;
    const k = long ? cap(E, lerp(E, H, 0.86), 9 * w, 7.4 * w, cl) : cap(E, lerp(E, H, 0.9), 7.6 * w, 6.2 * w, sk);
    const u = long ? cap(A, E, 11.5 * w, 9.2 * w, cl) : cap(A, E, 9.2 * w, 7.8 * w, sk) + cap(A, lerp(A, E, 0.56), 12 * w, 12.2 * w, cl);
    const top2 = a < 0 ? p.overL : p.overR, cross = Math.abs(s) > 0.25 ? !far : H[1] < -214 && Math.abs(H[0] - hip[0]) < B.S - 4;
    return { a, far, front: back ? false : top2 != null ? top2 : cross, s: hand + k + u, sl: long ? k + u : cap(A, lerp(A, E, 0.56), 12 * w, 12.2 * w, cl) };
  }).filter(Boolean);

  const hd = p.head || [nk[0], nk[1] - 12], hk = B.hk, H = head(b, p.hyaw == null ? yaw : p.hyaw, p.face), ht = `translate(${n(hd[0])} ${n(hd[1])}) rotate(${n(p.tilt || 0)}) scale(${n(hk)})`;
  const nb = T(0, L + 8), neck = cap(nb, lerp(nb, hd, 1), B.neck, B.neck, dk(b.skin, 0.13)) + cap(hd, [hd[0], hd[1] - 12 * hk], B.neck, B.neck, dk(b.skin, 0.13));
  if (only === 'shirt') return arms.filter((a) => !a.front).map((a) => a.sl).join('') + torso + arms.filter((a) => a.front).map((a) => a.sl).join('');
  const hairBack = `<g transform="${ht}">${H.under}</g>`, hov = `<g transform="${ht}">${H.over}</g>`;
  return (back ? '' : hairBack) + arms.filter((a) => !a.front).map((a) => a.s).join('') + legs.map((l) => l.s).join('') + (p.seat ? `<ellipse cx="${n(hip[0] + s * 4)}" cy="${n(hip[1] + 4)}" rx="${n(hp)}" ry="20" fill="${b.pants}"/>` : '') + neck + torso + (p.headFirst ? '' : '') + hov + arms.filter((a) => a.front).map((a) => a.s).join('');
}
