// ---------- African animals: bodies, horns, coats, scoring ----------
// quad() builds a four-legged body from proportions. Everything is in shoulder heights: 1 = top of the shoulder. `big` is the real height in metres.
var ROWS = 19;
var quad = (o) => {
  let P = { big: 1, len: 1, belly: 0.46, tuck: 0.55, hip: 0.97, w: 0.17, hump: 0, neckA: 55, neckL: 0.5, nk0: 0.15, nk1: 0.075, headL: 0.36, headA: 28, hs: 0.07, hw: 0.062, mz: 0.036, mzw: 0.034,
    leg: 0.062, shin: 0.021, hoof: 0.027, ear: { l: 0.16, w: 0.045, up: 0.5, out: 0.8, back: 0.15 }, eyeR: 0.0155, tailL: 0.3, tailW: [0.022, 0.018, 0.012], ...o };
  let L = P.len, top = 1 + P.hump, r = Math.PI / 180, mid = (a, b) => (a + b) / 2, half = (a, b) => (b - a) / 2;
  let row = (z, lo, hi, w, b) => [z, mid(lo, hi), w, half(lo, hi), b];
  let a = P.neckA * r, bz = 0.33 * L + Math.sin(a) * P.nk0 * 1.02, by = top - Math.cos(a) * P.nk0 * 1.02 - 0.012, px = bz + Math.cos(a) * P.neckL, py = by + Math.sin(a) * P.neckL;
  let nk = (t) => [bz + Math.cos(a) * P.neckL * t, by + Math.sin(a) * P.neckL * t + (P.arch || 0) * Math.sin(t * Math.PI), Z(P.nk0 * (P.nkw || 0.62), P.nk1 * 0.9, t), Z(P.nk0, P.nk1, t), 1.5 + t * 1.2];
  let h = P.headA * r, fx = Math.cos(h), fy = -Math.sin(h), H = (t, w, d, drop = 0) => [px + fx * P.headL * t + fy * drop, py + fy * P.headL * t - fx * drop, w, d, 3];
  let body = [
    [-0.6 * L, P.hip - 0.12, 0.025, 0.04, 0],
    row(-0.565 * L, P.hip - 0.33, P.hip - 0.04, P.w * 0.62, 0),
    row(-0.44 * L, mid(P.tuck, P.hip) - 0.24 * (P.hip - P.tuck) - 0.05, P.hip, P.w * 0.96, 0),
    row(-0.24 * L, P.tuck, P.hip - 0.012, P.w * 0.95, 0.3),
    row(-0.02 * L, mid(P.tuck, P.belly), Z(P.hip, top, 0.4) - 0.012, P.w * 1.04, 0.7),
    row(0.1 * L, P.belly, Z(P.hip, top, 0.8), P.w, 0.9),
    row(0.22 * L, P.belly + 0.01, top, P.w * 0.9, 1),
    ((yt, zt, yb, zb) => [mid(zt, zb), mid(yt, yb), Z(P.w * 0.84, P.nk0 * (P.nkw || 0.62), 0.5), Math.hypot(yt - yb, zt - zb) / 2, 1.2])(top, 0.31 * L, Z(P.belly, top, 0.16), 0.31 * L + P.nk0 * (0.3 + 0.3 * Math.sin(a)) + 0.05),
    nk(0.16), nk(0.46), nk(0.78),
    H(-0.02, P.hw * 0.95, P.hs * 0.98), H(0.16, P.hw, P.hs), H(0.34, P.hw * 0.98, P.hs * 0.94, 0.004), H(0.56, Z(P.hw, P.mzw, 0.6), Z(P.hs, P.mz, 0.55), 0.008),
    H(0.78, P.mzw, P.mz * 1.08, 0.012), H(0.93, P.mzw * 1.02, P.mz, 0.014), H(0.985, P.mzw * 0.72, P.mz * 0.72, 0.014), H(1, P.mzw * 0.3, P.mz * 0.3, 0.014),
  ];
  P.body = body;
  P.poll = [py, px]; P.fwd = [fy, fx]; P.top = top; P.muzzle = [py + fy * P.headL, px + fx * P.headL];
  P.joints = [[0, P.hip - 0.17, -0.42 * L], [0, mid(P.belly, top), 0.2 * L], [0, by - 0.03, bz], [0, py, px]];
  let k = P.belly;
  P.front = d2([k + 0.26, 0.3 * L], [k * 0.86, 0.305 * L], [0.085, 0.305 * L], P.leg * 1.12, P.shin * 1.1, P.hoof);
  P.back = d2([P.tuck + 0.24, -0.4 * L], [k * 0.97, -0.51 * L], [0.085, -0.475 * L], P.leg * 1.5, P.shin * 1.16, P.hoof);
  P.legX = P.w * 0.56; P.height = 1.3; P.radial ||= 14; P.rut ??= 1;
  let ex = P.hw * 0.7, eb = [ex, py + P.hs * 0.62, px + fx * P.headL * 0.02], e = P.ear, n = Math.hypot(e.up, e.out, e.back);
  P.ear = { base: eb, tip: [ex + (e.out / n) * e.l, eb[1] + (e.up / n) * e.l, eb[2] - (e.back / n) * e.l], w: e.w };
  let et = 0.3; P.eye = [P.hw * 0.9, py + fy * P.headL * et + P.hs * 0.36, px + fx * P.headL * et, P.eyeR];
  let tz = -0.6 * L, ty = P.hip - 0.09; P.tail = [[0, ty, tz], [0, ty - P.tailL * 0.5, tz - 0.06], [0, ty - P.tailL, tz - 0.045]];
  // How far the neck must swing for the muzzle to touch grass
  let g = 0, D = 0.3; for (; g < 3.4; g += 0.02) { let q = g * 0.62, s = g * 0.38 - D * 0.4, hy = P.poll[0] - P.joints[2][1], hz = px - bz, my = P.muzzle[0] - py, mz = P.muzzle[1] - px;
    let y1 = P.joints[2][1] + hy * Math.cos(q) - hz * Math.sin(q), t = q + s; if (y1 + my * Math.cos(t) - mz * Math.sin(t) < 0.05) break; }
  P.graze = [g, D];
  let vy = Z(P.belly, top, 0.36), vr = 0.3 * (top - P.belly);
  P.zones = [[`head`, 3, 0, py + fy * P.headL * 0.38, px + fx * P.headL * 0.38, Math.max(P.hs, P.hw) * 1.2], [`neck`, 2, 0, mid(by, py), mid(bz, px), mid(P.nk0, P.nk1) * 0.95], [`vital`, 1, 0, vy, 0.2 * L, vr],
    [`body`, 1, 0, Z(P.belly, top, 0.55), 0.3 * L, (top - P.belly) * 0.42], [`body`, 0, 0, Z(P.belly, top, 0.55), -0.02 * L, (top - P.belly) * 0.45], [`gut`, 0, 0, Z(P.tuck, P.hip, 0.4), -0.22 * L, (P.hip - P.tuck) * 0.46],
    [`body`, 0, 0, Z(P.tuck, P.hip, 0.55), -0.42 * L, (P.hip - P.tuck) * 0.44], ...[[7, 1, 0.3], [10, -1, 0.3], [13, 1, -0.46], [16, -1, -0.46]].map(([b, s, z]) => [`leg`, b, P.legX * s, P.belly * 0.7, z * L, Math.max(0.06, P.leg)])];
  return P;
};
// Which part of the body tube a painted point is on: 0-7 trunk, 8-10 neck, 11+ head
var rowOf = (t) => t.u * (ROWS - 1);
var trunk = (n, t) => m0(m0(n.side, n.top, Q(0.25, 0.8, t.s)), n.belly, Q(-0.45, -0.8, t.s));
var plainCoat = (extra) => (part, t, n, g) => {
  let e;
  if (part === `body`) { let r = rowOf(t); e = r < 7.6 ? trunk(n, t) : r < 11 ? m0(n.side, n.top, Q(0.4, 0.9, t.s)) : r > 16.6 ? n.nose : n.face; return extra?.(part, t, n, g, e, r) || e; }
  e = part === `tail` ? (t.u > 0.72 ? n.nose : n.side) : part === `ear` ? (t.c * t.side < 0 && t.u < 0.92 ? m0(n.pale, n.side, 0.25) : n.face) : t.u > 0.93 ? n.hoof : m0(n.side, m0(n.leg, n.pale, t.inner * 0.45), Q(0.16, 0.42, t.u));
  return extra?.(part, t, n, g, e, 0) || e;
};
var DARK = [0.075, 0.065, 0.06], HORNC = ({ u, s }) => m0([0.24, 0.2, 0.16], [0.08, 0.07, 0.065], X(u * 1.3)).map((e) => e * (0.9 + s * 0.14));
var ringed = (n, to = 0.75) => ({ u, s }) => HORNC({ u, s }).map((e) => e * (u < to && Math.sin(u * n * 6.283) > 0.1 ? 1.32 : 0.88));
// path(t) gives [out, up, back] from the horn base, in units of horn length
var hornPair = (path, { r = 0.02, n = 18, x = 0.028, tip = 0.1, color = HORNC, fwd = 0.05, flat = 1, lift = 0.75, span = 0 } = {}) => (b, g, big) => {
  let P = f2[gv[g.species].plan], arc = 0; for (let i = 1, q = path(0, g); i <= 40; i++) { let w = path(i / 40, g); arc += Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]); q = w; }
  let L = ((g.horn * m2) / big) * (span || 1 / arc), y = P.poll[0] + P.hs * lift + P.fwd[0] * P.headL * fwd, z = P.poll[1] + P.fwd[1] * P.headL * fwd;
  for (let s of [1, -1]) {
    let pts = [];
    for (let i = 0; i <= n; i++) { let t = i / n, [a, u, k] = path(t, g), q = r * (1 - t * (1 - tip)) * (0.8 + 0.2 * Math.min(1.4, g.horn / 14)); pts.push({ p: [s * (x + a * L), y + u * L, z - k * L], rx: q, ry: q * flat }); }
    b.tube(pts, { radial: 7, sub: 1, color, bones: [3], ref: [0.3, 0.15, 1] });
  }
};
var spiral = (turns, amp, out, up, back, grow = 0.25) => (t) => { let a = t * turns * 6.283, k = amp * Q(0, grow, t) * (1 - t * 0.35); return [out * t + Math.sin(a) * k, up * t, back * t + (Math.cos(a) - 1) * k * 0.9]; };
// A ridge of hair along the neck or back: thin tube standing on the skin
var ridge = (b, pts, color, bone = (i) => 0) => b.tube(pts.map(([y, z, h], i) => ({ p: [0, y + h * 0.3, z], rx: 0.009 + h * 0.06, ry: h, b: bone(i) })), { radial: 6, sub: 2, color, bones: [0, 1, 2, 3] });
var neckPts = (P, from, to, h, n = 5, side = 1) => Array.from({ length: n }, (_, i) => { let t = Z(from, to, i / (n - 1)), [y1, z1] = [P.joints[2][1] + 0.03, P.joints[2][2]], a = P.neckA * (Math.PI / 180), k = Z(P.nk0, P.nk1, t) * 0.93 * side;
  return [y1 + (P.poll[0] - y1) * t + Math.cos(a) * k, z1 + (P.poll[1] - z1) * t - Math.sin(a) * k, h * (i === 0 || i === n - 1 ? 0.4 : 1)]; });
var neckBone = (n) => (i) => 1.6 + (i / (n - 1)) * 1.1;
var SP = { // palettes
  impala: [0x9a5a2e, 0xc08a55, 0xf2eadb, 0xc39263, 0xa8703f, 0x1c1614, 0x1a1715, 0xf4ecdf], blackimpala: [0x231c19, 0x30251f, 0x3a2d25, 0x2a211c, 0x261e1a, 0x100d0c, 0x151210, 0x5b4a3c],
  kudu: [0x7a6a58, 0x93836e, 0x8a7a66, 0x9a8468, 0x7d6a55, 0x1d1916, 0x201b18, 0xf1eadc], whitekudu: [0xd9cfbd, 0xe6dece, 0xeee7da, 0xe0d5c1, 0xd9cdb8, 0xb58d80, 0x6b5a48, 0xfbf8f2],
  nyala: [0x3a332e, 0x4a4039, 0x3a322d, 0xb8793f, 0x453a33, 0x14110f, 0x1c1815, 0xf1eadc], nyalaewe: [0x8e5630, 0xa86c42, 0xd9b48c, 0xc07b41, 0xa9632f, 0x1c1614, 0x201b18, 0xf4ecdf],
  sable: [0x17120f, 0x1f1713, 0xf3eee4, 0x2a1d15, 0x1a1411, 0x0d0a09, 0x161210, 0xf7f3ea], sablecow: [0x5e3821, 0x74472a, 0xf0e9dc, 0x6b4429, 0x5a3622, 0x15100e, 0x1a1512, 0xf5efe4], goldsable: [0xb07a35, 0xc6934a, 0xf4ecdb, 0xb98646, 0xa87232, 0x3a2a1a, 0x2a2118, 0xf8f2e4],
  gnu: [0x4c4a4b, 0x605d5c, 0x4d4947, 0x5b4b3c, 0x1c1a1a, 0x121111, 0x191716, 0x8b7f70], goldgnu: [0xb98a48, 0xcda05c, 0xc0934f, 0xb58a50, 0x8a5e2c, 0x4a3420, 0x2f261c, 0xe0bd84],
  zebra: [0xeae4d8, 0xefe9de, 0xf3eee5, 0xece6da, 0xe9e2d6, 0x1c1917, 0x1a1816, 0xf4efe6], goldzebra: [0xf0e6cf, 0xf3ead6, 0xf6efdf, 0xf0e6cf, 0xeee2c8, 0x8a6a48, 0x6a5238, 0xf8f2e4],
  waterbuck: [0x5e4e40, 0x77665a, 0x6d5d50, 0x3f342c, 0x574639, 0x17130f, 0x1b1714, 0xf2ece1], eland: [0xa98a5e, 0xbb9c6f, 0xc4a97f, 0xb59668, 0xa3835a, 0x241d19, 0x211c18, 0xefe5d0], elandblue: [0x7f7a72, 0x9a917f, 0xa39782, 0xa08a66, 0x7b6d59, 0x1f1a17, 0x211c18, 0xe9dfcc],
  warthog: [0x5c4d43, 0x7a6b60, 0x7d6e63, 0x6d5e53, 0x695a4f, 0x4c3f39, 0x1f1b18, 0xe9e2d2], redwart: [0x7d4b30, 0x96654a, 0x9a6d52, 0x86583f, 0x81523a, 0x4c342a, 0x241c17, 0xe9e2d2], duiker: [0x86725a, 0x9d886c, 0xd9ccb5, 0x8f795d, 0x96734a, 0x17130f, 0x1a1613, 0xe9dfcc],
  buffalo: [0x1b1918, 0x262321, 0x231f1d, 0x24201d, 0x1f1c1a, 0x0f0e0d, 0x151312, 0x4a4039], buffcow: [0x34281f, 0x423328, 0x3a2d23, 0x37291f, 0x33261d, 0x14110f, 0x171412, 0x5a4a3b], dagga: [0x4a4038, 0x5d5147, 0x54483e, 0x4c4138, 0x443a33, 0x1a1715, 0x1a1715, 0x7a6a5b],
  rhino: [0x5b5752, 0x6e6963, 0x625d57, 0x5f5a54, 0x66615b, 0x4a4641, 0x3a3733, 0x857d73], painted: [0x2a231d, 0xa8763e, 0x8c6234, 0x2b241e, 0x2b2420, 0x120f0d, 0x1a1613, 0xf3ede0],
};
for (let k in SP) c2[k] = s2(Object.fromEntries([`top`, `side`, `belly`, `leg`, `face`, `nose`, `hoof`, `pale`].map((n, i) => [n, SP[k][i]])));
Object.assign(i4, {
  impala: [[`impala`, `Rufous`, 100], [`blackimpala`, `Black`, 0.7, 3]], kudu: [[`kudu`, `Grey`, 100], [`whitekudu`, `White`, 0.3, 3]], nyala: [[`nyala`, `Slate`, 100]], sable: [[`sable`, `Black`, 100], [`goldsable`, `Golden`, 0.4, 3]],
  gnu: [[`gnu`, `Blue-grey`, 100], [`goldgnu`, `Golden`, 0.7, 3]], zebra: [[`zebra`, `Striped`, 100], [`goldzebra`, `Golden striped`, 0.5, 3]], waterbuck: [[`waterbuck`, `Grey-brown`, 100]], eland: [[`eland`, `Fawn`, 100]],
  warthog: [[`warthog`, `Grey`, 92], [`redwart`, `Red-mudded`, 8]], duiker: [[`duiker`, `Grey-fawn`, 100]], buffalo: [[`buffalo`, `Black`, 100], [`dagga`, `Mud-caked`, 14]], rhino: [[`rhino`, `Grey`, 100]], painted: [[`painted`, `Painted`, 100]],
});
Object.assign(u2, {
  impala: plainCoat((p, t, n, g, e, r) => {
    if (p === `body`) { if (r < 1.6 && Math.abs(Math.abs(t.c) - 0.55) < 0.17 && t.s > -0.5) return DARK; if (r < 2 && Math.abs(t.c) < 0.3) return n.pale; if (r > 7.6 && r < 11 && t.s < -0.72) return m0(e, n.pale, 0.8);
      if (r >= 11 && t.s < -0.4) return n.pale; if (r > 12.4 && r < 13.6 && Math.abs(t.c) > 0.6 && t.s > 0.2) return m0(e, n.pale, 0.7); return r > 15.6 && r < 16.6 && Math.abs(t.c) > 0.4 ? n.pale : e; }
    if (p === `tail`) return Math.abs(t.c) < 0.4 && t.s > 0 ? DARK : n.pale; if (p === `leg`) return t.u > 0.78 && t.u < 0.88 && t.z < 0 ? DARK : e; return t.u > 0.75 ? DARK : e;
  }),
  kudu: plainCoat((p, t, n, g, e, r) => {
    if (p === `body`) { if (r > 7.6 && r < 11) return m0(e, m0(n.side, DARK, g.sex === `m` ? X((g.age - 3) / 8) * 0.55 : 0), 0.8); if (r > 13 && r < 14.4 && t.s > 0.35) return n.pale; if (r > 15.4 && r < 16.8) return t.s > 0.3 ? n.nose : n.pale; return e; }
    if (p === `leg`) return t.u > 0.9 ? n.hoof : t.u > 0.55 ? m0([0.62, 0.42, 0.25], n.pale, t.inner * 0.5) : n.leg; return p === `tail` && t.s < 0 ? n.pale : e;
  }),
  nyala: plainCoat((p, t, n, g, e, r) => {
    if (g.sex !== `m` || g.age < 1.2) return u2.nyalaewe(p, t, c2.nyalaewe, g);
    if (p === `body`) { if (r < 7.6 && t.s > 0.92) return n.pale; if (r > 13 && r < 13.9 && t.s > 0.3) return n.pale; return r > 15.8 ? n.nose : e; }
    return p === `leg` ? (t.u > 0.93 ? n.hoof : t.u > 0.42 ? n.leg : n.side) : p === `tail` ? (t.s < 0 ? n.pale : n.top) : e;
  }),
  nyalaewe: plainCoat((p, t, n, g, e, r) => (p === `body` && r > 7.6 && r < 11 && t.s < -0.8 ? n.pale : p === `tail` && t.s < 0 ? n.pale : e)),
  sable: plainCoat((p, t, n, g, e, r) => {
    let cow = g.sex !== `m` && g.morph === `sable`; if (cow && n !== c2.sablecow) return u2.sable(p, t, c2.sablecow, g);
    if (g.sex === `m` && g.age < 4 && g.morph === `sable`) { let k = X((4 - g.age) / 2.5), c = c2.sablecow; n = { ...n, top: m0(n.top, c.top, k), side: m0(n.side, c.side, k), leg: m0(n.leg, c.leg, k), face: m0(n.face, c.face, k) }; }
    if (p === `body`) { if (r < 7.6) return t.s < -0.55 || (r < 1.8 && t.s < 0.3) ? n.pale : t.s > 0.3 ? n.top : n.side; if (r < 11) return n.side; if (r > 16.6) return n.nose; return (t.s < -0.42 || (Math.abs(t.c) > 0.62 && r > 12.2 && t.s < 0.42 && t.s > -0.02)) ? n.pale : n.face; }
    return p === `leg` ? (t.u > 0.93 ? n.hoof : m0(n.leg, [0.45, 0.25, 0.12], Q(0.4, 0.6, t.u) * 0.5)) : p === `ear` ? (t.c * t.side < 0 ? n.pale : [0.55, 0.33, 0.18]) : p === `tail` ? (t.u > 0.6 ? DARK : n.side) : e;
  }),
  gnu: plainCoat((p, t, n, g, e, r) => (p === `body` ? (r > 4 && r < 11 && t.s > -0.4 && Math.sin(t.z * 62 + Math.sin(t.y * 9) * 1.5) > 0.45 ? m0(e, n.nose, 0.55) : r > 14.6 ? n.nose : e) : p === `tail` ? n.nose : e)),
  zebra: plainCoat((p, t, n, g, e, r) => (p === `body` ? (r > 15.2 ? n.nose : n.side) : p === `tail` ? (t.u > 0.55 ? n.nose : n.side) : p === `ear` ? (t.u > 0.82 ? n.nose : t.u > 0.6 ? n.pale : t.u > 0.4 ? n.nose : n.pale) : t.u > 0.93 ? n.hoof : n.side)),
  waterbuck: plainCoat((p, t, n, g, e, r) => (p === `body` ? (r > 9.7 && r < 10.9 && t.s < -0.3 ? n.pale : r > 12.4 && r < 13.4 && t.s > 0.2 && Math.abs(t.c) > 0.4 ? n.pale : r > 15.4 && r < 16.6 ? n.pale : e) : p === `leg` ? (t.u > 0.93 ? n.hoof : t.u > 0.86 ? n.pale : t.u > 0.3 ? n.leg : n.side) : e)),
  eland: plainCoat((p, t, n, g, e, r) => {
    let old = g.sex === `m` ? X((g.age - 4) / 5) : 0; if (old && n !== c2.elandblue) { let k = c2.elandblue; n = Object.fromEntries(Object.keys(n).map((q) => [q, m0(n[q], k[q], old * 0.8)])); return u2.eland(p, t, Object.assign(n, { done: 1 }), { ...g, age: 0 }); }
    if (p === `body`) { if (r < 7.6 && t.s > 0.95) return m0(e, DARK, 0.5); return r > 12 && r < 14 && t.s > 0.55 && g.sex === `m` ? m0(e, [0.2, 0.14, 0.09], 0.75) : r > 15.4 && r < 16.6 && t.s < 0 ? n.pale : e; }
    return p === `leg` && t.u > 0.33 && t.u < 0.42 && t.inner > 0.4 ? DARK : e;
  }),
  warthog: plainCoat((p, t, n, g, e, r) => (p === `body` && r > 16 ? n.nose : p === `tail` ? (t.u > 0.8 ? DARK : n.side) : p === `ear` ? n.side : e)),
  duiker: plainCoat((p, t, n, g, e, r) => (p === `body` && r > 11.6 && t.s > 0.55 ? DARK : p === `leg` && t.u > 0.6 ? m0(e, DARK, 0.75) : p === `tail` ? (t.s < 0 ? n.pale : DARK) : e)),
  buffalo: plainCoat((p, t, n, g, e, r) => (g.sex !== `m` && n === c2.buffalo ? u2.buffalo(p, t, c2.buffcow, g) : p === `body` && g.age > 8 && r > 11 && r < 15 ? m0(e, n.pale, 0.35) : p === `tail` && t.u > 0.75 ? n.nose : e)),
  rhino: plainCoat((p, t, n, g, e, r) => (p === `body` ? e.map((v) => v * (0.88 + 0.22 * i0(t.z * 16 + 30, t.y * 16 + 30, 6))) : p === `leg` ? (t.u > 0.95 ? n.hoof : n.leg) : e)),
  painted: plainCoat((p, t, n, g, e, r) => (p === `body` ? (r > 11 ? (t.s > 0.2 && r < 14.6 && Math.abs(t.c) < 0.35 ? DARK : r > 13.8 ? DARK : n.side) : n.side) : p === `tail` ? (t.u > 0.6 ? n.pale : t.u > 0.35 ? DARK : n.side) : p === `ear` ? DARK : n.side)),
});
var cap = (b, P, c, r = 0.03, h = 0.05) => b.tube([{ p: [0, P.poll[0] + P.hs * 0.7, P.poll[1] + 0.01], rx: r, ry: r }, { p: [0, P.poll[0] + P.hs * 0.7 + h, P.poll[1] + 0.02], rx: r * 0.5 }], { radial: 6, sub: 1, color: () => c, bones: [3] });
Object.assign(f2, {
  impala: quad({ big: 0.94, belly: 0.5, tuck: 0.59, w: 0.145, len: 1.02, neckA: 62, neckL: 0.44, nk0: 0.12, nk1: 0.062, headL: 0.29, headA: 34, hs: 0.062, hw: 0.054, mz: 0.03, mzw: 0.028, leg: 0.056, shin: 0.0185, hoof: 0.024, ear: { l: 0.16, w: 0.04, up: 0.75, out: 0.6, back: 0.2 }, paint: u2.impala, tailL: 0.28, tailW: [0.022, 0.024, 0.014],
    horns: hornPair((t) => [0.36 * Math.sin(t * 2.6) * (1 - t * 0.25) + 0.02, 0.2 * t + 0.62 * t ** 1.15, 0.52 * Math.sin(t * 2.5) * (1 - t * 0.5)], { r: 0.0225, x: 0.024, color: ringed(13) }) }),
  kudu: quad({ big: 1.38, belly: 0.53, tuck: 0.6, hip: 0.95, w: 0.135, len: 0.98, neckA: 56, neckL: 0.42, nk0: 0.15, nk1: 0.075, headL: 0.28, headA: 36, hs: 0.055, hw: 0.049, mz: 0.028, mzw: 0.026, leg: 0.054, shin: 0.0185, hoof: 0.024, ear: { l: 0.2, w: 0.09, up: 0.6, out: 0.85, back: 0.12 }, paint: u2.kudu, tailL: 0.27, tailW: [0.02, 0.026, 0.012],
    horns: hornPair(spiral(2.4, 0.105, 0.34, 0.86, 0.34, 0.3), { r: 0.026, n: 40, x: 0.022, tip: 0.14 }),
    extras: (b, g, P, n) => { ridge(b, neckPts(P, 0.02, 0.95, 0.035), () => m0(n.top, DARK, 0.4), neckBone(5)); ridge(b, [[P.top - 0.01, 0.26, 0.03], [0.99, 0.05, 0.022], [0.95, -0.35, 0.012]], () => m0(n.top, DARK, 0.5), (i) => 1 - i * 0.4);
      g.sex === `m` && ridge(b, neckPts(P, 0.1, 0.92, 0.05 + X(g.age / 9) * 0.035, 6, -1), () => m0(n.side, DARK, 0.62), neckBone(6)); } }),
  nyala: quad({ big: 1.12, belly: 0.47, tuck: 0.52, hip: 0.97, w: 0.15, len: 1.02, neckA: 48, neckL: 0.42, nk0: 0.15, nk1: 0.075, headL: 0.29, headA: 34, hs: 0.06, hw: 0.052, mz: 0.03, mzw: 0.028, leg: 0.058, shin: 0.02, hoof: 0.026, ear: { l: 0.17, w: 0.065, up: 0.55, out: 0.85, back: 0.15 }, paint: u2.nyala, tailL: 0.3, tailW: [0.03, 0.045, 0.02],
    horns: hornPair(spiral(1.25, 0.16, 0.2, 0.92, 0.28, 0.35), { r: 0.02, n: 26, x: 0.02, tip: 0.2, color: (q) => (q.u > 0.93 ? [0.85, 0.78, 0.6] : HORNC(q)) }),
    extras: (b, g, P, n) => { if (g.sex !== `m` || g.age < 1.2) return; let c = () => m0(n.top, DARK, 0.35); ridge(b, neckPts(P, 0.05, 0.98, 0.085, 6, -1), c, neckBone(6));
      ridge(b, [[P.belly + 0.01, 0.34, 0.05], [P.belly - 0.01, 0.16, 0.085], [P.belly + 0.02, -0.06, 0.08], [P.tuck - 0.005, -0.28, 0.07], [P.tuck + 0.04, -0.42, 0.03]], c, (i) => 1 - i * 0.25);
      ridge(b, [...neckPts(P, 0.9, 0.05, 0.03), [P.top, 0.2, 0.028], [0.98, -0.1, 0.022], [0.96, -0.42, 0.014]], () => n.pale, (i) => [2.6, 2.2, 1.9, 1.7, 1.5, 1, 0.5, 0][i]); } }),
  sable: quad({ big: 1.34, belly: 0.49, tuck: 0.56, hip: 0.93, w: 0.155, len: 1, hump: 0.02, neckA: 52, neckL: 0.43, nk0: 0.19, nk1: 0.1, nkw: 0.56, headL: 0.33, headA: 44, hs: 0.064, hw: 0.054, mz: 0.034, mzw: 0.032, leg: 0.062, shin: 0.021, hoof: 0.028, ear: { l: 0.19, w: 0.042, up: 0.35, out: 1, back: 0.2 }, paint: u2.sable, tailL: 0.46, tailW: [0.017, 0.014, 0.034],
    horns: hornPair((t) => { let a = 0.25 + t * 2.15; return [0.05 * t, (Math.sin(a) - Math.sin(0.25)) * 0.62 + 0.06 * t, (Math.cos(0.25) - Math.cos(a)) * 0.5]; }, { r: 0.0265, n: 26, x: 0.022, tip: 0.12, color: ringed(30, 0.8), flat: 1.25 }),
    extras: (b, g, P, n) => ridge(b, [...neckPts(P, 0.98, 0.02, 0.055, 6), [P.top + 0.005, 0.24, 0.035]], () => m0(n.top, DARK, 0.6), (i) => 2.7 - i * 0.26) }),
  gnu: quad({ big: 1.4, belly: 0.49, tuck: 0.57, hip: 0.86, w: 0.155, len: 1.02, hump: 0.03, neckA: 22, neckL: 0.4, nk0: 0.19, nk1: 0.105, nkw: 0.5, headL: 0.43, headA: 62, hs: 0.07, hw: 0.056, mz: 0.05, mzw: 0.05, leg: 0.056, shin: 0.02, hoof: 0.027, ear: { l: 0.15, w: 0.035, up: 0.1, out: 1, back: 0.3 }, paint: u2.gnu, tailL: 0.62, tailW: [0.018, 0.02, 0.05],
    horns: hornPair((t) => [Math.sin(Math.min(1, t / 0.62) * 1.571) - 0.42 * Q(0.6, 1, t), -0.2 * Math.sin(Math.min(1, t / 0.58) * Math.PI) + 0.62 * Q(0.4, 0.95, t), 0.04 * t], { r: 0.034, n: 22, x: 0.012, tip: 0.1, span: 0.46, lift: 0.8 }),
    extras: (b, g, P, n) => { ridge(b, [...neckPts(P, 0.98, 0.02, 0.085, 6), [P.top + 0.01, 0.2, 0.05], [P.top - 0.02, 0.04, 0.02]], () => n.nose, (i) => Math.max(1, 2.7 - i * 0.26)); ridge(b, neckPts(P, 0.15, 0.98, 0.07, 5, -1), () => m0(n.nose, n.pale, 0.12), neckBone(5)); } }),
  zebra: quad({ big: 1.32, belly: 0.46, tuck: 0.52, hip: 0.985, w: 0.18, len: 1.06, neckA: 50, neckL: 0.46, nk0: 0.19, nk1: 0.105, nkw: 0.55, headL: 0.39, headA: 46, hs: 0.082, hw: 0.062, mz: 0.046, mzw: 0.042, leg: 0.068, shin: 0.024, hoof: 0.035, ear: { l: 0.14, w: 0.042, up: 1, out: 0.45, back: 0.1 }, paint: u2.zebra, tailL: 0.5, tailW: [0.02, 0.018, 0.04], rut: 0, radial: 18,
    extras: (b, g, P, n) => { let c = ({ y, z }) => (Math.sin((y + z) * 62) > 0 ? n.nose : n.pale); ridge(b, neckPts(P, 1.02, 0, 0.05, 7), c, (i) => 2.8 - i * 0.2); } }),
  waterbuck: quad({ big: 1.28, belly: 0.46, tuck: 0.52, hip: 0.97, w: 0.175, len: 1.03, neckA: 56, neckL: 0.42, nk0: 0.18, nk1: 0.1, headL: 0.31, headA: 36, hs: 0.066, hw: 0.058, mz: 0.036, mzw: 0.034, leg: 0.066, shin: 0.0225, hoof: 0.029, ear: { l: 0.13, w: 0.055, up: 0.5, out: 0.9, back: 0.1 }, paint: u2.waterbuck, tailL: 0.34, tailW: [0.02, 0.017, 0.022],
    horns: hornPair((t) => [0.3 * Math.sin(t * 2), 0.93 * t, 0.42 * Math.sin(t * 2.7)], { r: 0.026, x: 0.028, color: ringed(20, 0.82) }),
    extras: (b, g, P, n) => ridge(b, neckPts(P, 0.1, 0.95, 0.045, 5, -1), () => n.side, neckBone(5)) }),
  eland: quad({ big: 1.66, belly: 0.45, tuck: 0.51, hip: 0.95, w: 0.18, len: 1.04, hump: 0.05, neckA: 42, neckL: 0.4, nk0: 0.175, nk1: 0.09, headL: 0.29, headA: 34, hs: 0.06, hw: 0.054, mz: 0.036, mzw: 0.035, leg: 0.068, shin: 0.0235, hoof: 0.031, ear: { l: 0.13, w: 0.034, up: 0.35, out: 1, back: 0.2 }, paint: u2.eland, tailL: 0.45, tailW: [0.018, 0.014, 0.028],
    horns: hornPair(spiral(3.5, 0.028, 0.2, 0.8, 0.58, 0.1), { r: 0.0265, n: 40, x: 0.022, tip: 0.14 }),
    extras: (b, g, P, n) => { let k = g.sex === `m` ? 0.6 + X(g.age / 9) * 0.6 : 0.5; ridge(b, [[P.belly + 0.13, 0.4, 0.05 * k], ...neckPts(P, 0.02, 0.8, 0.1 * k, 5, -1)], () => m0(n.side, n.top, 0.3), (i) => 1.3 + i * 0.25); g.sex === `m` && g.age > 4 && cap(b, P, [0.17, 0.12, 0.08], 0.034, 0.035); } }),
  warthog: quad({ big: 0.72, belly: 0.4, tuck: 0.45, hip: 0.93, w: 0.21, len: 1.3, neckA: 4, neckL: 0.26, nk0: 0.24, nk1: 0.16, nkw: 0.8, headL: 0.62, headA: 34, hs: 0.15, hw: 0.135, mz: 0.082, mzw: 0.088, leg: 0.085, shin: 0.032, hoof: 0.04, eyeR: 0.017, ear: { l: 0.17, w: 0.05, up: 1, out: 0.6, back: 0.3 }, paint: u2.warthog, tailL: 0.52, tailW: [0.016, 0.012, 0.026], rut: 0, tailUp: 1,
    horns: (b, g, big) => { let P = f2.warthog, L = (g.horn * m2) / big, [fy, fz] = P.fwd, at = (t, d) => [P.poll[0] + fy * P.headL * t - fz * d, P.poll[1] + fz * P.headL * t + fy * d], [y, z] = at(0.8, 0.01), c = ({ u }) => m0([0.8, 0.72, 0.55], [0.95, 0.92, 0.84], u);
      for (let s of [1, -1]) { b.tube([0, 0.2, 0.45, 0.75, 1].map((t) => ({ p: [s * (0.075 + L * 0.62 * Math.sin(t * 2)), y + L * 0.62 * t ** 1.6, z + L * 0.12 * Math.sin(t * 3)], rx: 0.0235 * (1 - t * 0.85) })), { radial: 6, sub: 2, color: c, bones: [3] });
        b.tube([0, 0.5, 1].map((t) => ({ p: [s * (0.08 + L * 0.3 * t), y - 0.02 + L * 0.3 * t * t, z - 0.02], rx: 0.016 * (1 - t * 0.85) })), { radial: 5, sub: 2, color: c, bones: [3] }); } },
    extras: (b, g, P, n) => { ridge(b, [...neckPts(P, 1.1, 0, 0.055, 4), [P.top + 0.01, 0.2, 0.055], [P.top - 0.01, -0.1, 0.04], [0.95, -0.4, 0.02]], () => m0(n.top, [0.35, 0.22, 0.14], 0.5), (i) => [2.8, 2.4, 2, 1.7, 1, 0.5, 0][i]);
      let [fy, fz] = P.fwd; g.sex === `m` && [1, -1].forEach((s) => { b.ball([s * 0.15, P.poll[0] + fy * 0.24 + 0.03, P.poll[1] + fz * 0.24], 0.038, n.face, 3); b.ball([s * 0.115, P.poll[0] + fy * 0.42 + 0.03, P.poll[1] + fz * 0.42], 0.025, n.face, 3); }); } }),
  duiker: quad({ big: 0.54, belly: 0.5, tuck: 0.54, hip: 1.02, w: 0.16, len: 1.1, neckA: 54, neckL: 0.36, nk0: 0.13, nk1: 0.075, headL: 0.31, headA: 30, hs: 0.075, hw: 0.064, mz: 0.034, mzw: 0.032, leg: 0.056, shin: 0.02, hoof: 0.024, eyeR: 0.021, ear: { l: 0.2, w: 0.05, up: 1, out: 0.6, back: 0.1 }, paint: u2.duiker, tailL: 0.2, tailW: [0.018, 0.022, 0.012],
    horns: hornPair((t) => [0.03 * t, 0.86 * t, 0.5 * t], { r: 0.0165, n: 6, x: 0.028, tip: 0.06, color: ringed(4, 0.5) }), extras: (b, g, P) => cap(b, P, [0.2, 0.14, 0.09], 0.024, 0.07) }),
  buffalo: quad({ big: 1.56, belly: 0.4, tuck: 0.45, hip: 0.95, w: 0.245, len: 1.24, hump: 0.02, neckA: 12, neckL: 0.33, nk0: 0.25, nk1: 0.16, nkw: 0.7, headL: 0.42, headA: 50, hs: 0.115, hw: 0.105, mz: 0.072, mzw: 0.078, leg: 0.1, shin: 0.0385, hoof: 0.05, eyeR: 0.0145, ear: { l: 0.2, w: 0.075, up: -0.35, out: 1, back: 0.2 }, paint: u2.buffalo, tailL: 0.55, tailW: [0.02, 0.016, 0.034], radial: 16,
    horns: (b, g, big) => { let P = f2.buffalo, L = (g.horn * m2) / big / 2, old = X((g.age - 2) / 6), boss = g.sex === `m` ? 0.5 + old * 0.7 : 0.35, y = P.poll[0] + P.hs * 0.85, z = P.poll[1] + 0.02;
      for (let s of [1, -1]) { let q = [[0.005, 0.01, 0], [0.09, 0.0, 0.01], [0.32 * L + 0.07, -0.1, 0.03], [0.74 * L + 0.03, -0.15, 0.045], [L, -0.045, 0.03], [L * 0.98, 0.09, 0.005], [L * 0.84, 0.185, -0.01]], w = [0.085 * boss + 0.012, 0.08 * boss + 0.014, 0.047, 0.038, 0.029, 0.018, 0.004];
        b.tube(q.map(([x, u, k], i) => ({ p: [s * x, y + u, z - k], rx: w[i] * 0.72, ry: w[i] * (i < 2 ? 1.25 : 1) })), { radial: 9, sub: 3, color: ({ u, s: a, x }) => m0([0.27, 0.23, 0.19], [0.1, 0.09, 0.085], Q(0.12, 0.5, u)).map((v) => v * (u < 0.25 ? 0.8 + 0.4 * i0(x * 90 + 50, a * 5 + 20, 3) : 0.95 + a * 0.15)), bones: [3], ref: [0, 1, 0.2] }); } } }),
  rhino: quad({ big: 1.6, belly: 0.36, tuck: 0.38, hip: 0.96, w: 0.27, len: 1.55, hump: 0.02, neckA: -6, neckL: 0.34, nk0: 0.27, nk1: 0.17, nkw: 0.72, headL: 0.5, headA: 38, hs: 0.14, hw: 0.105, mz: 0.06, mzw: 0.06, leg: 0.125, shin: 0.062, hoof: 0.078, eyeR: 0.012, ear: { l: 0.14, w: 0.055, up: 1, out: 0.5, back: 0.2 }, paint: u2.rhino, tailL: 0.42, tailW: [0.028, 0.018, 0.018], rut: 0, radial: 16,
    horns: (b, g, big) => { let P = f2.rhino, L = (g.horn * m2) / big, [fy, fz] = P.fwd; [[0.86, 0.058, 1], [0.6, 0.1, 0.58]].forEach(([t, d, k]) => { let y = P.poll[0] + fy * P.headL * t + fz * d, z = P.poll[1] + fz * P.headL * t - fy * d;
      b.tube([0, 0.2, 0.5, 0.8, 1].map((q) => ({ p: [0, y + fz * L * k * q, z - fy * L * k * q - L * k * 0.3 * q * q], rx: 0.056 * (k * 0.4 + 0.6) * (1 - q * 0.93), ry: 0.07 * (k * 0.4 + 0.6) * (1 - q * 0.93) })), { radial: 8, sub: 2, color: ({ u }) => m0([0.33, 0.29, 0.25], [0.13, 0.12, 0.11], u), bones: [3] }); }); } }),
  painted: quad({ big: 0.72, belly: 0.55, tuck: 0.66, hip: 0.96, w: 0.125, len: 1.0, neckA: 44, neckL: 0.3, nk0: 0.13, nk1: 0.095, headL: 0.31, headA: 14, hs: 0.075, hw: 0.075, mz: 0.04, mzw: 0.036, leg: 0.06, shin: 0.0245, hoof: 0.034, eyeR: 0.016, ear: { l: 0.17, w: 0.085, up: 1, out: 0.55, back: 0 }, paint: u2.painted, tailL: 0.46, tailW: [0.03, 0.045, 0.02], bushy: !0, rut: 0 }),
});
// Coat patterns too fine for the mesh, drawn per pixel. vRest is the body at rest, 1 = shoulder height.
var bars = (n, a, b, w, lo, hi, amt) => `float sx=(vRest.z-(${a.toFixed(3)}))/(${(b - a).toFixed(3)})*${n.toFixed(1)}+sin(vRest.y*7.)*.12; float sk=(1.-smoothstep(${w.toFixed(3)},${(w + 0.05).toFixed(3)},abs(fract(sx)-.5)))*step(0.,sx)*step(sx,${n.toFixed(1)})*smoothstep(${lo.toFixed(2)},${(lo + 0.05).toFixed(2)},vRest.y)*(1.-smoothstep(${(hi - 0.03).toFixed(2)},${hi.toFixed(2)},vRest.y)); sk*=smoothstep(.2,.5,hn(vec3(floor(sx)*7.,vRest.y*9.,1.))+.25); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.77,.68),sk*${amt.toFixed(2)});`;
var COATS = {
  kudu: bars(8, -0.42, 0.24, 0.085, 0.62, 1.0, 0.85), nyala: bars(10, -0.44, 0.27, 0.07, 0.58, 0.98, 0.85), eland: bars(8, -0.14, 0.3, 0.05, 0.6, 1.0, 0.5),
  waterbuck: `float rd=length(vRest.xy-vec2(0.,.83)); float rk=smoothstep(.115,.13,rd)*(1.-smoothstep(.165,.18,rd))*(1.-smoothstep(-.5,-.42,vRest.z)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.83,.76),rk);`,
  zebra: `vec3 q=vRest; float ph; vec2 pv=vec2(-.16,1.12); vec2 dv2=q.zy-pv; float an=atan(-dv2.x,-dv2.y); float rr=length(dv2);
    float tr=(q.z+.16)*8.2+sin(q.y*5.)*.18; float hd=-an*4.3; ph=q.z<-.16?hd:tr;
    vec2 nd=normalize(vec2(.66,.75)); float ns=dot(q.zy-vec2(.43,.8),nd); float nm=smoothstep(.36,.5,q.z)*smoothstep(.72,.84,q.y); ph=mix(ph,4.84+ns*9.5,step(.5,nm));
    float hs=smoothstep(.0,.03,ns-.47); ph=mix(ph,atan(q.y-1.02,q.z-.74)*7.+abs(q.x)*16.,hs);
    float lg=1.-smoothstep(.44,.5,q.y); float w=.23+.05*sin(q.y*9.); float s1=abs(fract(ph)-.5), s2=abs(fract(q.y*15.+q.z*1.5)-.5); float aa=fwidth(ph)*.8+.02;
    float k1=1.-smoothstep(w-aa,w+aa,s1), k2=1.-smoothstep(.2,.27,s2); float k=mix(k1,k2*smoothstep(.06,.16,q.y),lg); k*=1.-(1.-smoothstep(.46,.53,q.y))*(1.-lg)*.8;
    vec3 ink=DARKINK; float muz=step(1.3,q.z+q.y*-.4+.62); diffuseColor.rgb=mix(diffuseColor.rgb,ink,k*.96);`,
  painted: `float b1=hn(vRest*vec3(8.,9.5,9.5)+uSeed), b2=hn(vRest*vec3(10.,11.,11.)+uSeed+9.); float hd=1.-smoothstep(.5,.58,vRest.z+vRest.y*.35-.32); float dk=smoothstep(.47,.52,b1)*hd, wt=smoothstep(.62,.67,b2)*hd; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.026,.022),dk); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.76,.68),wt);`,
};
var coatMats = {};
coatMat = ((old) => (g) => {
  let c = COATS[g.species]; if (!c || g.morph === `whitekudu`) return old(g);
  let seed = g.species === `painted` ? g.seed % 7 : 0, key = g.species + g.morph + seed;
  if (coatMats[key]) return coatMats[key];
  let m = (coatMats[key] = h2.clone()), ink = g.morph === `goldzebra` ? `vec3(.42,.25,.1)` : `vec3(.028,.024,.022)`;
  m.onBeforeCompile = (e, r) => { h2.onBeforeCompile(e, r); e.fragmentShader = e.fragmentShader.replace(`float fd=1.`, `{ ${c.replaceAll(`DARKINK`, ink).replaceAll(`uSeed`, `${(seed * 3.7).toFixed(1)}`)} }\nfloat fd=1.`); };
  m.customProgramCacheKey = () => `coat` + key;
  return m;
})(coatMat);
// ----- Scoring. Inches of horn, tusk or spread; hide grade where there is none -----
var AF = {
  impala: { max: 24.5, f: 0, hot: 5.5, table: [18, 21, 23, 24.5, 27], unit: `horns` }, kudu: { max: 52, hot: 8.5, f: 0, table: [38, 47, 52, 56, 61], unit: `horns` }, nyala: { max: 26.5, f: 0, hot: 6.5, table: [20, 24, 26.5, 28.5, 31], unit: `horns` },
  sable: { max: 40, f: 0.7, hot: 8.5, table: [29, 36, 40, 43, 47], unit: `horns` }, gnu: { max: 26, f: 0.75, hot: 7, table: [19, 23, 26, 28.5, 32], unit: `spread` }, waterbuck: { max: 27, f: 0, hot: 7.5, table: [20, 24, 27, 29.5, 33], unit: `horns` },
  eland: { max: 33, f: 0.95, hot: 8, table: [25, 30, 33, 36, 40], unit: `horns` }, warthog: { max: 10, f: 0.45, hot: 7, table: [6, 9, 11, 13, 15.5], unit: `tusks` }, duiker: { max: 4, f: 0, hot: 4, table: [2.6, 3.6, 4.3, 5, 5.9], unit: `horns` },
  buffalo: { max: 38, f: 0.72, hot: 10, table: [29, 35, 39, 42, 46], unit: `spread` }, rhino: { max: 22, f: 1, hot: 14, table: [12, 18, 22, 26, 32], unit: `front horn` },
};
var NAMES = { impala: [`Ram`, `Ewe`], kudu: [`Bull`, `Cow`], nyala: [`Bull`, `Ewe`], sable: [`Bull`, `Cow`], gnu: [`Bull`, `Cow`], zebra: [`Stallion`, `Mare`], waterbuck: [`Bull`, `Cow`], eland: [`Bull`, `Cow`], warthog: [`Boar`, `Sow`], duiker: [`Ram`, `Ewe`], buffalo: [`Bull`, `Cow`], rhino: [`Bull`, `Cow`], painted: [`Male`, `Female`] };
function scoreSafari(v, rng, age, quality, force, mean) {
  let A = AF[v.species], male = v.sex === `m`, k = male ? 1 : A?.f || 0;
  v.detail = NAMES[v.species][male ? 0 : 1];
  if (A && k) {
    v.horn = A.max * k * Z(0.12, 1, Q(0.3, A.hot, age)) * Z(1, quality, 0.62) * X(rng.normal(1, 0.025), 0.93, 1.07);
    v.score = v.horn; v.scoreText = `${v.score.toFixed(v.species === `duiker` ? 2 : 1)}" ${A.unit}`; v.rating = a4([[A.table[0] * 0.35, 3], [A.table[0], 20], [A.table[1], 40], [A.table[2], 62], [A.table[3], 80], [A.table[4], 100]], v.score);
    male || (v.rating = Math.min(v.rating, 45));
    male && age > A.hot * 0.95 && (v.old = 1);
  } else if (A) { v.score = v.weight; v.scoreText = `${Math.round(v.weight)} lb ${v.detail.toLowerCase()}`; v.rating = a4([[mean * 0.6, 4], [mean, 16], [mean * 1.35, 30]], v.weight); }
  else { v.score = X(46 * quality + (v.weight / mean) * 18 + Q(1, 6, age) * 12, 5, 100); v.scoreText = `Hide grade ${Math.round(v.score)}`; v.rating = a4([[45, 10], [60, 32], [72, 52], [82, 70], [92, 88], [100, 100]], v.score); }
}
for (let k in NAMES) SCORED[k] = scoreSafari;
youngster = ((old) => (v) => { old(v); NAMES[v.species] && (v.detail = { zebra: `Foal`, warthog: `Piglet`, painted: `Pup`, impala: `Lamb`, duiker: `Lamb`, nyala: `Lamb` }[v.species] || `Calf`); })(youngster);
// ----- How they live -----
var dayFeed = mv.map((e) => Math.min(1, e + 0.12)), AFR = { feeder: 0, curiosity: 0.2, calls: {}, track: `hoof`, gait: `gallop`, toughness: 1, noise: null, africa: !0 };
var afr = (o) => ({ ...AFR, activity: dayFeed, ...o });
Object.assign(gv, {
  impala: afr({ name: `Impala`, short: `Impala`, plan: `impala`, group: [4, 7], herds: 2, difficulty: 2, value: 190, xp: 150, scoreUnit: `horn`, walk: 1.2, trot: 4, run: 13.5, gait: `bound`, senses: { sight: 115, hearing: 80, smell: 120, fov: 2.7 }, nerve: 0.45, habitat: { woods: 0.5, brush: 0.7, pasture: 0.8 }, water: 0.9, weight: { m: [132, 13], f: [98, 9] }, noise: `snort`, trackK: 0.85, where: `Thornveld edges, never far from water`,
    tip: `A lot of eyes in one herd. Pick the ram that stands off by himself.` }),
  kudu: afr({ name: `Greater kudu`, short: `Kudu`, plan: `kudu`, group: [2, 4], herds: 2, difficulty: 4, value: 520, xp: 340, scoreUnit: `horn`, toughness: 1.45, walk: 1.25, trot: 4, run: 12, senses: { sight: 120, hearing: 125, smell: 150, fov: 2.6 }, nerve: 0.35, habitat: { woods: 1, brush: 0.9, pasture: 0.1 }, water: 0.5, weight: { m: [540, 62], f: [350, 34] }, noise: `bark`, trackK: 1.35, minPower: 0.9, where: `Thick thorn and hill slopes`,
    tip: `Those ears miss nothing. Go slow in the thick stuff and look for a horn tip, not a whole kudu.` }),
  nyala: afr({ name: `Nyala`, short: `Nyala`, plan: `nyala`, group: [2, 4], herds: 1, difficulty: 4, value: 460, xp: 300, scoreUnit: `horn`, toughness: 1.15, walk: 1.1, trot: 3.6, run: 11.5, senses: { sight: 95, hearing: 115, smell: 140, fov: 2.5 }, nerve: 0.35, habitat: { woods: 1.2, brush: 0.7, pasture: 0 }, water: 1.1, weight: { m: [245, 26], f: [135, 14] }, noise: `bark`, trackK: 1.05, where: `Riverine thicket`,
    tip: `Stays within a short walk of the riverbed and its shade. Early and late only.`, activity: mv }),
  sable: afr({ name: `Sable antelope`, short: `Sable`, plan: `sable`, group: [3, 5], herds: 1, difficulty: 4, value: 780, xp: 430, scoreUnit: `horn`, toughness: 1.55, walk: 1.25, trot: 4, run: 12.5, senses: { sight: 130, hearing: 85, smell: 130, fov: 2.6 }, nerve: 0.5, habitat: { woods: 0.7, brush: 0.4, pasture: 0.7 }, water: 0.8, weight: { m: [510, 48], f: [440, 36] }, noise: `snort`, trackK: 1.35, minPower: 0.9, where: `Open woodland with tall grass`,
    tip: `Bulls are jet black, cows are brown. Look for ivory bellies under the trees.` }),
  gnu: afr({ name: `Blue wildebeest`, short: `Wildebeest`, plan: `gnu`, group: [4, 7], herds: 1, difficulty: 3, value: 330, xp: 220, scoreUnit: `spread`, toughness: 1.9, walk: 1.3, trot: 4.4, run: 13, senses: { sight: 130, hearing: 75, smell: 120, fov: 2.7 }, nerve: 0.55, habitat: { woods: 0.1, brush: 0.3, pasture: 1.2 }, water: 1, weight: { m: [540, 50], f: [410, 34] }, noise: `gnu`, trackK: 1.35, minPower: 0.95, where: `Short open grass`,
    tip: `Tough for their size. Put it low on the shoulder and be ready to follow up.` }),
  zebra: afr({ name: `Plains zebra`, short: `Zebra`, plan: `zebra`, group: [4, 6], herds: 1, difficulty: 3, value: 390, xp: 230, scoreUnit: `hide`, toughness: 1.8, walk: 1.35, trot: 4.6, run: 14, senses: { sight: 145, hearing: 85, smell: 125, fov: 2.8 }, nerve: 0.5, habitat: { woods: 0.15, brush: 0.35, pasture: 1.15 }, water: 1.1, weight: { m: [690, 48], f: [630, 40] }, noise: `bray`, trackK: 1.5, minPower: 0.95, where: `Open plains, often with wildebeest`,
    tip: `The stallion usually brings up the rear with the thickest neck.` }),
  waterbuck: afr({ name: `Waterbuck`, short: `Waterbuck`, plan: `waterbuck`, group: [2, 4], herds: 1, difficulty: 3, value: 480, xp: 290, scoreUnit: `horn`, toughness: 1.6, walk: 1.2, trot: 3.8, run: 11.5, senses: { sight: 120, hearing: 85, smell: 120, fov: 2.6 }, nerve: 0.55, habitat: { woods: 0.4, brush: 0.4, pasture: 0.7 }, water: 2.2, weight: { m: [530, 46], f: [400, 32] }, noise: `snort`, trackK: 1.35, minPower: 0.9, where: `Never far from a waterhole`,
    tip: `Find water, then find the waterbuck. The white ring on the rump gives them away.` }),
  eland: afr({ name: `Cape eland`, short: `Eland`, plan: `eland`, group: [3, 5], herds: 1, difficulty: 4, value: 820, xp: 440, scoreUnit: `horn`, toughness: 2.5, walk: 1.4, trot: 5, run: 10.5, senses: { sight: 150, hearing: 95, smell: 150, fov: 2.7 }, nerve: 0.35, habitat: { woods: 0.4, brush: 0.7, pasture: 0.8 }, water: 0.5, weight: { m: [1550, 190], f: [900, 80] }, noise: null, trackK: 1.8, minPower: 1.25, where: `Wide-ranging, thornveld and plains`,
    tip: `The biggest antelope there is. They walk for miles, so get on the spoor early and keep up. Bring a .300 or bigger.` }),
  warthog: afr({ name: `Common warthog`, short: `Warthog`, plan: `warthog`, track: `cloven`, group: [1, 4], herds: 2, difficulty: 2, value: 210, xp: 150, scoreUnit: `tusk`, toughness: 1.2, walk: 1.2, trot: 3.6, run: 11, senses: { sight: 70, hearing: 85, smell: 125, fov: 2.2 }, nerve: 0.6, habitat: { woods: 0.3, brush: 0.6, pasture: 0.8 }, water: 1.8, weight: { m: [195, 26], f: [130, 16] }, noise: `grunt`, where: `Pans and grazing lawns`, activity: hv.map((e, i) => (i > 6 && i < 18 ? 0.95 : 0.1)),
    tip: `Out all day, kneeling to feed. Tail up means you have been seen.` }),
  duiker: afr({ name: `Common duiker`, short: `Duiker`, plan: `duiker`, group: [1, 2], herds: 2, difficulty: 3, value: 170, xp: 190, scoreUnit: `horn`, toughness: 0.45, walk: 1, trot: 3.4, run: 12, gait: `bound`, senses: { sight: 80, hearing: 110, smell: 110, fov: 2.7 }, nerve: 0.7, habitat: { woods: 0.6, brush: 1.1, pasture: 0.1 }, water: 0.2, weight: { m: [40, 4], f: [44, 4] }, noise: null, trackK: 0.6, where: `Dense low brush`, activity: mv,
    tip: `Tiny and quick. It dives into cover, stops, and looks back once.` }),
  buffalo: afr({ name: `Cape buffalo`, short: `Buffalo`, plan: `buffalo`, track: `cloven`, group: [3, 5], herds: 1, difficulty: 5, value: 2600, xp: 1100, scoreUnit: `spread`, toughness: 4.2, walk: 1.2, trot: 4, run: 10.5, senses: { sight: 75, hearing: 90, smell: 190, fov: 2.2 }, nerve: 0.8, habitat: { woods: 0.7, brush: 1, pasture: 0.35 }, water: 1.9, weight: { m: [1640, 130], f: [1200, 80] }, noise: `gnu`, trackK: 2.3, minPower: 2.3, danger: 1, where: `Thick brush near water`,
    tip: `Dangerous. .375 or bigger, first shot low through the shoulder, and keep shooting. A wounded bull will come for you.` }),
  rhino: afr({ name: `Black rhino`, short: `Black rhino`, plan: `rhino`, track: `paw`, group: [1, 1], herds: 1, difficulty: 5, value: 0, xp: 0, scoreUnit: `horn`, toughness: 6, walk: 1.1, trot: 3.6, run: 11, senses: { sight: 32, hearing: 105, smell: 150, fov: 2.2 }, nerve: 0.8, habitat: { woods: 0.6, brush: 1.3, pasture: 0.1 }, water: 1.2, weight: { m: [2500, 180], f: [2200, 140] }, noise: null, trackK: 3, minPower: 2.3, danger: 1, photo: 1, where: `Thickest thorn on the concession`,
    tip: `Protected. Nearly blind, but it hears and smells very well, and it charges first and thinks later. Photographs only.` }),
  painted: afr({ name: `African wild dog`, short: `Wild dog`, plan: `painted`, track: `paw`, group: [4, 6], herds: 1, difficulty: 4, value: 0, xp: 0, scoreUnit: `hide`, toughness: 0.7, walk: 1.6, trot: 4.6, run: 14.5, senses: { sight: 95, hearing: 95, smell: 110, fov: 2.4 }, nerve: 0.75, curiosity: 0.6, habitat: { woods: 0.4, brush: 0.6, pasture: 0.6 }, water: 0.9, weight: { m: [62, 6], f: [55, 5] }, noise: `twitter`, trackK: 1, photo: 1, where: `Ranges everywhere, rests in shade`,
    tip: `Protected and endangered. No two coats are alike. Photographs only.` }),
});
