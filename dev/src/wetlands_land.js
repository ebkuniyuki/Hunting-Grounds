
// ---------- Southern Wetlands: animals' bodies, swamp plants, buildings, flooded land, the region ----------
var WET = (() => {
  const MeshBuilder = p0, rgb = $, mixc = m0, smooth = Q, noise2 = i0, lerp = Z, clamp = X, strut = dv, vary = cv, finish = lv, group = uv, branchy = S0, leafCards = x0;
  const K = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, rgb(v)])), L = (hip, knee, foot, ru, rl, hoof) => ({ hip, knee, foot, ru, rl, hoof });
  // Coats, body paint and body shapes
  const coats = {
  gator_olive: K({ top: 0x2c3024, side: 0x3c4130, belly: 0xb3a983, leg: 0x363a2b, face: 0x343828, nose: 0x23261c, hoof: 0x1a1c15, pale: 0x8a8558 }),
  gator_black: K({ top: 0x191b18, side: 0x242722, belly: 0x9a9070, leg: 0x20231f, face: 0x222520, nose: 0x151713, hoof: 0x101210, pale: 0x5f5c40 }),
  gator_leucistic: K({ top: 0xe2ddca, side: 0xebe7d8, belly: 0xf5f2e8, leg: 0xe4dfce, face: 0xe9e4d4, nose: 0xd8c9b6, hoof: 0xcabfa8, pale: 0xf7f4ec }),
  mallard_greenhead: K({ top: 0x7a7369, side: 0xb3ada2, belly: 0xbfbab0, leg: 0xd9711f, face: 0x1b5a35, nose: 0xcbb338, hoof: 0xd9711f, pale: 0xf2f1ec }),
  mallard_blonde: K({ top: 0xcdb98f, side: 0xddcda9, belly: 0xe9dfc6, leg: 0xd98a3f, face: 0xc2a86f, nose: 0xd8b24a, hoof: 0xd98a3f, pale: 0xf6f1e4 }),
  mallard_blackcross: K({ top: 0x2c2621, side: 0x40372e, belly: 0x4a4037, leg: 0xc8571c, face: 0x2f4a33, nose: 0xa9a23e, hoof: 0xc8571c, pale: 0x6c6254 }),
  woodduck_wood: K({ top: 0x26323a, side: 0xc09a5e, belly: 0xe9e4d8, leg: 0xb98a3c, face: 0x1a4a3a, nose: 0xc4402f, hoof: 0xb98a3c, pale: 0xf6f4ee }),
  woodduck_blonde: K({ top: 0xcbbf9f, side: 0xe0cf9f, belly: 0xf3eee1, leg: 0xcda05a, face: 0xb9a878, nose: 0xd8836f, hoof: 0xcda05a, pale: 0xfaf7ef }),
  goose_canada: K({ top: 0x5f5142, side: 0x8f7f6b, belly: 0xc9bda9, leg: 0x1f1c1a, face: 0x1a1817, nose: 0x151312, hoof: 0x1f1c1a, pale: 0xf1eee7 }),
  goose_pale: K({ top: 0xcfc4b2, side: 0xdfd6c7, belly: 0xefe9de, leg: 0x8d7a68, face: 0xb9a78f, nose: 0x8a7663, hoof: 0x8d7a68, pale: 0xfaf8f3 }),
  };
  const paint = {
  gator(part, i, c) { if (part === 'leg') return i.u > .93 ? c.hoof : c.leg; const bar = smooth(.5, .62, noise2(i.z * 5 + 40, i.s * 1.2 + 9, 4)) * .35; if (part === 'tail') return mixc(mixc(c.side, c.top, i.s * .5 + .5), c.pale, bar * (1 - Math.abs(i.s))); let k = mixc(mixc(c.side, c.top, smooth(0, .7, i.s)), c.pale, bar * smooth(.5, 0, i.s)); k = mixc(k, c.belly, smooth(-.3, -.6, i.s)); if (i.z > .6) { k = mixc(k, c.face, .5); if (i.s < -.12) k = mixc(c.belly, c.face, .25); } if (i.s > 0) k = k.map((v) => v * (.82 + .36 * noise2(i.x * 34 + 20, i.z * 30 + 20, 7))); return k; },
  mallard(part, i, c, g) {
    const m = g.sex === 'm', mott = (a, b, f = 60) => mixc(a, b, smooth(.35, .65, noise2(i.x * f + 60, i.z * f * .8 + i.y * 40 + 30, 5))), brown = [.36, .27, .18], buff = [.66, .54, .38];
    if (part === 'wing') { const w = i.u; if (w > .5 && w < .78 && i.s < .1) return i.s < -.55 ? [.92, .92, .9] : [.16, .28, .62]; return m ? mixc(c.top, [.45, .41, .36], .5) : mott(brown, buff); } if (part === 'tail') return m ? c.pale : mott(brown, buff); if (part === 'leg') return c.leg;
    if (i.z > .288) return m ? c.nose : [.78, .46, .16]; if (g.morph === 'blonde') return mott(c.side, c.belly); if (g.morph === 'blackcross') return i.z > .19 ? (m && i.z > .22 && i.s > 0 ? c.face : mott([.45, .38, .3], [.3, .25, .2], 90)) : mott(c.top, c.side);
    if (!m) return i.z > .195 ? (Math.abs(i.y - .347) < .009 ? [.25, .18, .12] : mott([.68, .57, .42], [.5, .4, .28], 110)) : mott(brown, buff); if (i.y > .262 || i.z > .205) return mixc(c.face, [.1, .16, .3], smooth(.25, .95, i.s) * .6); if (i.y > .243 && i.z > .17) return c.pale; if (i.z > .1) return [.33, .18, .12]; if (i.z < -.16) return [.08, .08, .08]; return mixc(c.side, c.top, smooth(.35, .8, i.s)).map((v) => v * (.92 + .14 * noise2(i.x * 130 + 50, i.z * 90 + 50, 2)));
  },
  woodduck(part, i, c, g) {
    const m = g.sex === 'm' && g.morph !== 'blonde', f = [.42, .37, .31]; if (part === 'wing') return i.u > .5 && i.s < -.2 ? [.2, .3, .52] : m || g.morph === 'blonde' ? c.top : [.33, .3, .27]; if (part === 'tail') return m ? [.08, .12, .12] : f; if (part === 'leg') return c.leg;
    if (i.z > .288) return m ? (i.z > .338 ? [.1, .1, .1] : i.s > .2 ? [.12, .1, .1] : c.nose) : [.36, .34, .34]; if (g.morph === 'blonde') return i.z > .2 ? c.face : i.s < -.4 ? c.belly : c.side;
    if (!m) { if (i.z > .2) return Math.abs(i.y - .35) < .018 && Math.abs(i.z - .252) < .024 ? c.pale : i.s < -.6 ? c.pale : f; return i.s < -.55 ? c.belly : noise2(i.x * 50 + 30, i.z * 45 + 40, 5) > .6 && i.z > -.1 ? [.8, .76, .68] : f; }
    if (i.y > .25 || i.z > .21) { if (i.s < -.55 || (i.y > .262 && i.y < .276)) return c.pale; if (i.y > .355 && i.y < .362) return c.pale; return i.y < .33 ? [.28, .12, .34] : c.face; } if (i.z > .09) return i.s < -.75 ? c.pale : noise2(i.x * 70 + 20, i.z * 70 + 20, 9) > .74 ? c.pale : [.42, .16, .15]; if (i.z > .072) return c.pale; if (i.s < -.6) return c.belly; return i.s < .35 ? c.side : c.top;
  },
  goose(part, i, c) {
    if (part === 'wing') return i.s < -.6 ? mixc(c.side, c.pale, .5) : mixc(c.top, c.side, .25 + .3 * (Math.sin(i.u * 40) > .4)); if (part === 'tail') return i.u < .35 ? c.pale : c.face; if (part === 'leg') return c.leg; if (i.z > .442) return c.nose;
    if (i.y > .415 && i.z > .26) return (i.z > .345 && i.y > .655 && i.y < .715 && i.z < .402 && Math.abs(i.c) > .2) || (i.z > .34 && i.z < .4 && i.s < -.7 && i.y > .64) ? c.pale : c.face; if (i.z < -.26) return c.pale; if (i.z > .1 && i.s < .45) return mixc(c.belly, c.side, .2 + .3 * noise2(i.x * 30 + 20, i.y * 40 + 20, 3)); const bar = .86 + .24 * (Math.sin(i.z * 95 + i.s * 2) > .3); return mixc(mixc(c.side, c.top, smooth(-.1, .7, i.s)), c.belly, smooth(-.4, -.8, i.s)).map((v) => v * bar);
  },
  };
  function scaled(P, k, over = {}, ring = (r) => r) {
    const v = (a) => a.map((q) => q * k), limb = (l) => l && { hip: v(l.hip), knee: v(l.knee), foot: v(l.foot), ru: l.ru * k, rl: l.rl * k, hoof: l.hoof * k }, pt = over.paint || P.paint;
    return { ...P, height: P.height * k, eye: v(P.eye), legX: P.legX * k, body: P.body.map(([z, y, w, h, b], i) => ring([z * k, y * k, w * k, h * k, b], i)), joints: P.joints.map(v), front: limb(P.front), back: limb(P.back), ear: P.ear && { base: v(P.ear.base), tip: v(P.ear.tip), w: P.ear.w * k }, tail: P.tail.map(v), tailW: P.tailW && v(P.tailW), tailH: P.tailH && v(P.tailH), wing: P.wing && P.wing.map(v), shoulder: P.shoulder && v(P.shoulder), draft: P.draft && P.draft * k, deadY: P.deadY && P.deadY * k, reach: P.reach && P.reach * k, zones: P.zones.map((z) => [z[0], z[1], ...v(z.slice(2))]), antler: v(P.antler || [0, 1.325, .845]), ...over, paint: (part, i, c, g) => pt(part, { ...i, x: i.x / k, y: i.y / k, z: i.z / k }, c, g) };
  }
  const spikeRow = (mb, pts, h, col, bone) => { for (const [x, y, z, s] of pts) mb.tube([{ p: [x, y - .01, z + .02], rx: .016 * s, ry: .026 * s }, { p: [x, y + h * s, z - .012], rx: .003, ry: .006 }], { radial: 4, sub: 1, color: () => col, bones: [bone(z)] }); };
  const duck = {
    bird: true, radial: 10, height: .4, reach: .62, eye: [.0335, .352, .252, .0058], legX: .042, toe: .5, flap: 46, flyNeck: [1.02, -1.04], draft: .105, roll: 2.7, deadY: .12,
    body: [[-.235, .205, .012, .012, 0], [-.19, .2, .045, .035, 0], [-.1, .187, .085, .074, .2], [.02, .176, .096, .087, .6], [.12, .186, .08, .077, 1], [.168, .216, .052, .055, 1.4], [.188, .26, .034, .036, 2], [.2, .3, .032, .033, 2.5], [.214, .334, .037, .038, 3], [.25, .341, .036, .036, 3], [.28, .328, .022, .02, 3], [.315, .317, .02, .01, 3], [.345, .315, .018, .0065, 3], [.355, .315, .006, .004, 3]],
    joints: [[0, .18, -.05], [0, .19, .06], [0, .21, .155], [0, .32, .21]], back: L([.13, 0], [.07, -.02], [.015, 0], .022, .007, .01),
    wing: [[.07, .235, .1, .012, .04], [.088, .222, .02, .013, .058], [.084, .212, -.1, .01, .052], [.05, .215, -.2, .005, .03], [.028, .22, -.27, .002, .01]], shoulder: [.066, .235, .1], span: 1.42,
    tail: [[0, .208, -.2], [0, .213, -.26], [0, .212, -.31]], tailW: [.034, .038, .012], tailH: [.012, .007, .003], graze: [1.5, .35],
    zones: [['head', 3, 0, .335, .25, .05], ['vital', 1, 0, .19, .07, .1], ['body', 0, 0, .19, -.09, .095]],
  };
  const plans = {
    gator: {
      paint: paint.gator, radial: 12, height: .44, reach: 2.1, roll: .12, deadY: .17, eye: [.066, .31, .7, .015], legX: .215, draft: .26,
      body: [[-.66, .19, .09, .1, 0], [-.55, .2, .145, .125, 0], [-.3, .21, .2, .145, .1], [0, .215, .225, .15, .6], [.25, .21, .2, .142, 1], [.4, .205, .16, .122, 1.6], [.52, .21, .152, .114, 2.3], [.62, .215, .156, .104, 3], [.72, .21, .14, .086, 3], [.84, .19, .1, .058, 3], [.98, .18, .088, .045, 3], [1.1, .178, .092, .044, 3], [1.17, .178, .066, .036, 3], [1.19, .178, .02, .015, 3]],
      joints: [[0, .2, -.42], [0, .2, .22], [0, .2, .42], [0, .21, .58]], front: L([.18, .3], [.1, .34], [.03, .42], .06, .032, .034), back: L([.18, -.42], [.1, -.34], [.03, -.48], .07, .035, .038),
      tail: [[0, .2, -.58], [0, .175, -.95], [0, .14, -1.4], [0, .1, -1.85]], tailW: [.105, .07, .035, .006], tailH: [.115, .1, .075, .02], graze: [0, 0],
      extra(mb, g, c) { const t = c.top.map((v) => v * .8), b = (z) => (z > .42 ? 2 : z > .05 ? 1 : 0), P = []; for (let i = 0; i < 13; i++) { const z = -.56 + i * .078, k = .7 + .5 * Math.sin(i / 12 * 3.1); for (const x of [.045, .115]) for (const s of [1, -1]) P.push([x * s, .205 + .148 * Math.sqrt(Math.max(.1, 1 - (x / .24) ** 2)) * (.82 + .2 * Math.sin((z + .7) * 2.4)), z, k * (x > .1 ? .75 : 1)]); } spikeRow(mb, P, .034, t, b); const T = []; for (let i = 0; i < 17; i++) { const z = -.62 - i * .072, u = i / 16; for (const s of i < 9 ? [1, -1] : [1]) T.push([i < 9 ? .05 * s * (1 - u * .8) : 0, .2 - u * .095 + lerp(.11, .02, u * u), z, 1.25 - u * .4]); } spikeRow(mb, T, .05, t, () => 4); for (const s of [1, -1]) { mb.ball([.052 * s, .292, .7], .032, c.top, 3); mb.ball([.028 * s, .215, 1.14], .016, c.top, 3); } },
      zones: [['head', 3, 0, .22, .68, .115], ['head', 3, 0, .18, .95, .08], ['neck', 2, 0, .22, .48, .125], ['vital', 1, 0, .2, .18, .13], ['body', 0, 0, .21, -.05, .17], ['body', 0, 0, .21, -.34, .16], ['leg', 4, 0, .17, -.95, .11], ['leg', 4, 0, .14, -1.35, .08]],
    },
    mallard: { ...duck, paint: paint.mallard },
    woodduck: scaled(duck, .86, { paint: paint.woodduck, extra(mb, g, c) { if (g.sex === 'm' && g.morph !== 'blonde') mb.tube([{ p: [0, .315, .185], rx: .022, ry: .016 }, { p: [0, .296, .145], rx: .02, ry: .018 }, { p: [0, .262, .118], rx: .006, ry: .01 }], { radial: 7, sub: 2, color: ({ s }) => (s > .2 ? c.face : [.28, .12, .34]), bones: [3] }); } }),
    goose: {
      bird: true, paint: paint.goose, radial: 12, height: .78, reach: 1.1, eye: [.036, .716, .408, .0078], legX: .075, toe: .85, flap: 27, flyNeck: [1.2, -1.22], draft: .185, roll: 2.7, deadY: .2,
      body: [[-.4, .36, .015, .02, 0], [-.33, .35, .075, .06, 0], [-.18, .325, .14, .122, .2], [.02, .31, .156, .145, .6], [.18, .325, .13, .13, 1], [.265, .37, .08, .088, 1.4], [.305, .45, .046, .05, 1.9], [.325, .54, .036, .04, 2.3], [.342, .63, .034, .037, 2.7], [.36, .696, .041, .043, 3], [.405, .706, .04, .039, 3], [.445, .69, .026, .024, 3], [.485, .678, .02, .014, 3], [.5, .676, .006, .005, 3]],
      joints: [[0, .32, -.08], [0, .33, .1], [0, .37, .25], [0, .67, .35]], back: L([.22, 0], [.12, -.03], [.02, 0], .036, .012, .016),
      wing: [[.115, .41, .17, .02, .07], [.145, .385, .03, .021, .1], [.138, .365, -.17, .016, .092], [.09, .365, -.34, .008, .055], [.05, .37, -.46, .003, .018]], shoulder: [.11, .41, .17], span: 1.45,
      tail: [[0, .365, -.35], [0, .365, -.44], [0, .36, -.52]], tailW: [.06, .065, .025], tailH: [.02, .012, .005], graze: [2.0, .5],
      zones: [['head', 3, 0, .7, .4, .06], ['neck', 2, 0, .54, .32, .055], ['vital', 1, 0, .33, .12, .16], ['body', 0, 0, .33, -.14, .145]],
    },
  };
  // Leaf pictures
  const stroke = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const art = {
  cypress(g, r, N, c) { // left half feathery leaf, right half hanging moss
    for (let i = 0; i < 200; i++) { const a = r.range(0, 6.28), d = Math.pow(r.next(), .6) * N * .2, x = N * .25 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d * 2.1, A = r.range(0, 6.28), L = r.range(10, 18); for (let k = -4; k <= 4; k++) { const u = k / 4, px = x + Math.cos(A) * L * u, py = y + Math.sin(A) * L * u; if (px < 4 || px > N / 2 - 4) continue; stroke(g, r.pick(c), 1.8, px - Math.sin(A) * 4.5, py + Math.cos(A) * 4.500, px + Math.sin(A) * 4.5, py - Math.cos(A) * 4.5); } }
    for (let i = 0; i < 90; i++) { let x = N * .75 + r.normal(0, N * .075), y = r.range(0, 18); const L = N * r.range(.35, .97) * (1 - Math.abs(x - N * .75) / (N * .3)); g.strokeStyle = r.pick(['#8c9083', '#a3a698', '#767a6d', '#b4b6a6']); g.lineWidth = r.range(1.4, 3); g.beginPath(); g.moveTo(x, y); while (y < L) { y += 14; x = clamp(x + r.range(-5, 5), N * .53, N * .97); g.lineTo(x, y); } g.stroke(); }
  },
  reed(g, r, N, c) {
    for (let i = 0; i < 46; i++) { const x = N * .5 + r.normal(0, N * .19), top = N * r.range(.1, .5), lean = r.range(-34, 34); g.fillStyle = r.pick(c); g.beginPath(); g.moveTo(x - 3.4, N); g.quadraticCurveTo(x - 2 + lean * .2, (N + top) / 2, x + lean, top); g.quadraticCurveTo(x + 4 + lean * .2, (N + top) / 2, x + 3.4, N); g.fill(); }
    for (let i = 0; i < 4; i++) { const x = N * r.range(.2, .8), top = N * r.range(.04, .26); stroke(g, '#8a8348', 1.9, x, N, x, top); g.fillStyle = r.pick(['#5a3a22', '#6b4628']); g.beginPath(); g.roundRect(x - 2.6, top + 8, 5.2, 27, 2.6); g.fill(); }
  },
  palmetto(g, r, N, c) { const X = N / 2, Y = N * .96; for (let i = 0; i < 25; i++) { const a = -Math.PI / 2 + (i / 24 - .5) * 2.75, L = N * r.range(.42, .5) * (1 - Math.abs(i / 24 - .5) * .25), p = a + .06, q = a - .06; g.fillStyle = r.pick(c); g.beginPath(); g.moveTo(X, Y - 8); g.lineTo(X + Math.cos(p) * L * .6, Y - 8 + Math.sin(p) * L * .6); g.lineTo(X + Math.cos(a) * L, Y - 8 + Math.sin(a) * L); g.lineTo(X + Math.cos(q) * L * .6, Y - 8 + Math.sin(q) * L * .6); g.fill(); } stroke(g, '#5b6b38', 6, X, N, X, Y - 12); },
  };
  // Plants. make(rng, hi) returns [wood, leaves]
  class Cards {
    constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.I = []; }
    quad(root, along, side, n, [u0, u1] = [0, 1], s0 = .6, s1 = 1, tint = [1, 1, 1]) {
      const o = this.P.length / 3; for (const [k, w, sh] of [[-1, 0, s0], [1, 0, s0], [1, 1, s1], [-1, 1, s1]]) { this.P.push(...[0, 1, 2].map((i) => root[i] + along[i] * w + side[i] * k)); this.N.push(...n); this.U.push(k < 0 ? u0 : u1, w); this.C.push(sh * tint[0], sh * tint[1], sh * tint[2]); } this.I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    add(g, [u0, u1]) { const o = this.P.length / 3, p = g.attributes; for (let i = 0; i < p.position.count; i++) { this.P.push(p.position.getX(i), p.position.getY(i), p.position.getZ(i)); this.N.push(p.normal.getX(i), p.normal.getY(i), p.normal.getZ(i)); this.U.push(lerp(u0, u1, p.uv.getX(i)), p.uv.getY(i)); this.C.push(p.color.getX(i), p.color.getY(i), p.color.getZ(i)); } for (let i = 0; i < g.index.count; i++) this.I.push(o + g.index.getX(i)); }
    build() { const g = new ho(); g.setAttribute('position', new q(this.P, 3)); g.setAttribute('normal', new q(this.N, 3)); g.setAttribute('uv', new q(this.U, 2)); g.setAttribute('color', new q(this.C, 3)); g.setIndex(this.I); return g; }
  }
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
  const trunk = (pts, radial, col) => new MeshBuilder().tube(pts, { radial, sub: 1, color: col });
  const barkCol = (b, rough = 1) => ({ s, c, y }) => { const k = .82 + .2 * Math.sin(s * 9 + y * 5) * Math.cos(c * 8) * rough + (noise2(s * 3 + 9, y * 6 + 9, 2) - .5) * .3; return b.map((v) => v * k); };
  const upright = (c, x, z, w, hh, a, lean, sh, u) => { const lx = Math.cos(a) * lean, lz = -Math.sin(a) * lean; c.quad([x + lx, hh, z + lz], [-lx, -hh - .06, -lz], [Math.sin(a) * w / 2, 0, Math.cos(a) * w / 2], norm([Math.cos(a) * .4, .8, -Math.sin(a) * .4]), u, sh, sh * .55); };
  const plants = {
  log: { trunk: .34, cover: .5, h: .45, rock: true, variants: 2, make(r) { const b = rgb(0x6f6253), L = r.range(2.4, 3.4), mb = trunk([{ p: [-L, .16, 0], rx: .1 }, { p: [-L * .4, .18, .05], rx: .17 }, { p: [L * .5, .2, 0], rx: .21 }, { p: [L * .9, .21, -.04], rx: .23 }, { p: [L * .92, .21, -.04], rx: .2 }], 8, ({ u, s, c, x }) => (u > .99 ? [.62, .5, .36] : barkCol(s > .4 && noise2(x * 2 + 30, c * 3 + 9, 3) > .5 ? [.3, .36, .2] : b)({ s, c, y: x }))); for (let i = 0; i < 5; i++) { const x = r.range(-L * .9, L * .3), a = r.range(.3, 2.8); mb.tube([{ p: [x, .2, 0], rx: .05 }, { p: [x - .2, .2 + Math.sin(a) * .5, Math.cos(a) * .5], rx: .02 }], { radial: 4, sub: 1, color: () => b }); } return [mb.build(false), null]; } },
  cypress: {
    leaf: `cypress`, trunk: .62, cover: 1.9, h: 13, bole: 5.5, tree: true, variants: 3, make(r, hi) {
      const h = r.range(12, 16.5), b = rgb(0x8a7d6c), R = r.range(.3, .4), mb = new MeshBuilder(), rad = hi ? 14 : 5;
      mb.tube([{ p: [0, -1, 0], rx: R * 3 }, { p: [0, .1, 0], rx: R * 2.5 }, { p: [0, .9, 0], rx: R * 1.7 }, { p: [0, 2.2, 0], rx: R * 1.12 }, { p: [0, h * .55, 0], rx: R * .72 }, { p: [0, h * .96, 0], rx: .05 }], { radial: rad, sub: hi ? 2 : 1, color: ({ s, c, y }) => { const f = .78 + .26 * Math.cos(Math.atan2(s, c) * 7) * smooth(3, 0, y); return barkCol(y < .75 ? [b[0] * .52, b[1] * .5, b[2] * .46] : b)({ s, c, y }).map((v) => v * f); } });
      if (hi) for (let i = 0; i < 7; i++) { const a = r.range(0, 6.28), d = r.range(1.1, 2.6), k = r.range(.35, .95); mb.tube([{ p: [Math.sin(a) * d, -.8, Math.cos(a) * d], rx: .15 }, { p: [Math.sin(a) * d, k * .4, Math.cos(a) * d], rx: .1 }, { p: [Math.sin(a) * d * 1.02, k, Math.cos(a) * d], rx: .03 }], { radial: 6, sub: 1, color: () => [b[0] * .75, b[1] * .68, b[2] * .6] }); }
      const bl = [], C = new Cards(); for (let i = 0; i < 9; i++) { const a = i * 2.4 + r.range(-.3, .3), t = .52 + i * .052, L = r.range(1.8, 3.3) * (1.1 - Math.abs(t - .72)), e = [Math.sin(a) * L, h * t + .5, Math.cos(a) * L]; if (hi) mb.tube([{ p: [0, h * t - .3, 0], rx: .09 }, { p: [e[0] * .55, h * t + .15, e[2] * .55], rx: .05 }, { p: e, rx: .015 }], { radial: hi ? 5 : 3, sub: 1, color: () => b }); bl.push([...e, r.range(1.2, 1.8), r.range(.5, .8)], [e[0] * .5, h * t + .3, e[2] * .5, 1, .5]);
        for (let k = 0; k < (hi ? 4 : 1); k++) { const u = r.range(.35, 1), q = r.range(0, 3.14), l = r.range(1, 2.3), w = r.range(.3, .5); C.quad([e[0] * u, h * t + .3 * u, e[2] * u], [0, -l, 0], [Math.sin(q) * w, 0, Math.cos(q) * w], norm([Math.cos(q), .5, -Math.sin(q)]), [.5, 1], .8, 1); } }
      bl.push([0, h * .97, 0, 1.1, .7]); C.add(leafCards(bl, hi ? 170 : 40, hi ? 1.35 : 2.5, r), [0, .5]); return [mb.build(false), C.build()];
    },
  },
  timber: {
    leaf: `hardwood`, trunk: .34, cover: 1.5, h: 12, bole: 6, tree: true, variants: 3, make(r, hi) {
      const h = r.range(11, 15), b = rgb(0x948b7b), w = r.range(.2, .3), t = branchy(r, { h, r: w, forks: hi ? 5 : 3, spread: 2.1, bark: b, lean: .1, low: .58 }, hi ? 8 : 4), mb = trunk([{ p: [0, -1, 0], rx: w * 2.1 }, { p: [0, .1, 0], rx: w * 1.75 }, { p: [0, .7, 0], rx: w * 1.3 }, { p: [0, 2.2, 0], rx: w * .9 }], hi ? 8 : 4, ({ s, c, y }) => barkCol(b)({ s, c, y }).map((v) => v * lerp(.5, 1, smooth(.2, 1.1, y))));
      const bl = t.tips.map((q) => [q[0], q[1] + .2, q[2], r.range(1.5, 2.1), r.range(1, 1.5)]); bl.push([t.top[0], h * .97, t.top[2], 1.9, 1.2], [t.top[0] * .8, h * .8, t.top[2] * .8, 2, 1.1]); const g = mb.build(false), a = t.geo, n = g.attributes.position.count, P = [...g.attributes.position.array, ...a.attributes.position.array], N = [...g.attributes.normal.array, ...a.attributes.normal.array], C = [...g.attributes.color.array, ...a.attributes.color.array], I = [...g.index.array, ...Array.from(a.index.array, (v) => v + n)], o = new ho(); o.setAttribute('position', new q(P, 3)); o.setAttribute('normal', new q(N, 3)); o.setAttribute('color', new q(C, 3)); o.setIndex(I);
      return [o, leafCards(bl, hi ? 150 : 34, hi ? 1.4 : 2.7, r)];
    },
  },
  cattail: { leaf: `reed`, trunk: 0, cover: 1.15, h: 1.7, variants: 3, make(r, hi) { const c = new Cards(), n = hi ? 9 : 4; for (let i = 0; i < n; i++) { const a = r.range(0, 6.28), d = i ? r.range(.2, .95) : 0; upright(c, Math.sin(a) * d, Math.cos(a) * d, r.range(1.3, 1.8), r.range(1.6, 2.35), r.range(0, 3.14), r.range(-.15, .15), r.range(.85, 1.1), [0, 1]); } return [null, c.build()]; } },
  palmetto: { leaf: `palmetto`, trunk: 0, cover: 1, h: 1.1, variants: 2, make(r, hi) { const c = new Cards(), n = hi ? 10 : 6; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r.range(-.2, .2), L = r.range(.75, 1.15), ln = r.range(.3, .95), hh = r.range(.75, 1.15) * (1.25 - ln * .55); upright(c, Math.cos(a) * .12, -Math.sin(a) * .12, L * 1.35, hh, a, ln, r.range(.8, 1.1), [0, 1]); } return [null, c.build()]; } },
  lily: { trunk: 0, cover: 0, h: 0, variants: 2, float: true, make(r) { const mb = new MeshBuilder(); for (let i = 0; i < 9; i++) { const a = r.range(0, 6.28), d = r.range(.1, 1.5), R = r.range(.14, .3), g = new ul(R, 9, .25, 5.8).rotateX(-Math.PI / 2).rotateY(r.range(0, 6)).translate(Math.sin(a) * d, .05 + r.range(0, .015), Math.cos(a) * d), k = r.range(.85, 1.15); mb.geo(g, [.33 * k, .44 * k, .2 * k]); if (r.chance(.14)) mb.ball([Math.sin(a) * d, .12, Math.cos(a) * d], .06, [.93, .9, .82]); } return [mb.build(false), null]; } },
  };
  // Buildings
  const LOG = rgb(0x74604a), OLD = rgb(0x8a8071), DARK = rgb(0x4d3f33), TIN = rgb(0x8f9799), RUST = rgb(0x8d5738), REED = rgb(0x84784c), GREEN = rgb(0x4d5a3a), THATCH = rgb(0x6b6238);
  const gable = (mb, r, w, d, y, rise, col, over = .4, planks = 12) => { // two pitched roof planes along z
    const s = Math.hypot(w + over, rise * (w + over) / w), a = Math.atan2(rise, w); for (const sd of [1, -1]) for (let i = 0; i < planks; i++) { const z = -d - over + (i + .5) / planks * 2 * (d + over); mb.box([sd * (w + over) / 2, y + rise - rise * (w + over) / w / 2 + .05, z], [s, .06, 2 * (d + over) / planks * .97], vary(col, r), 0, [0, 0, -sd * a]); }
  };
  const ends = (mb, r, w, d, y, rise, col) => { for (const z of [-d, d]) for (let i = 0; i < 5; i++) { const t = i / 5, k = (1 - t) * w; mb.box([0, y + (t + .1) * rise, z], [k * 2, rise / 5, .1], vary(col, r)); } };
  const land = {
  duckblind(r) { // brushed-in box over the shallows
    const mb = new MeshBuilder(), b = 1.05; for (const x of [-1.5, 0, 1.5]) for (const z of [-.8, .8]) strut(mb, [x, -1.2, z], [x, b + (z < 0 ? 1.75 : .95), z], .06, OLD); mb.box([0, b, 0], [3.3, .1, 1.9], OLD);
    for (let i = 0; i < 9; i++) strut(mb, [-1.6 + i * .4, b + 1.72, -.95], [-1.6 + i * .4, b + 1.8, .1], .035, OLD); mb.box([0, b + .5, .84], [3.3, .85, .05], THATCH); mb.box([0, b + .85, -.86], [3.3, 1.6, .05], THATCH); for (const x of [-1.62, 1.62]) mb.box([x, b + .6, 0], [.05, 1.1, 1.75], THATCH);
    const blade = (x, z, y0, h, a) => { const c = vary(REED, r), dx = Math.cos(a) * .045, dz = Math.sin(a) * .045, l = r.range(-.16, .16); for (const k of [1, -1]) { const g = new ho(); g.setAttribute('position', new q([x - dx * k, y0, z - dz * k, x + dx * k, y0, z + dz * k, x + l, y0 + h, z + l * .5], 3)); mb.geo(g, c); } };
    for (let i = 0; i < 760; i++) { const s = r.int(0, 3), u = r.range(-1, 1); if (s < 2) blade(u * 1.7, s ? .92 : -.94, -.5, (s ? 2.1 : 3.1) * r.range(.75, 1.12), r.range(-.3, .3)); else blade(s === 2 ? 1.72 : -1.72, u * .95, -.5, 2.6 * r.range(.7, 1.1), 1.57 + r.range(-.3, .3)); }
    const dec = new MeshBuilder(); for (let i = 0; i < 13; i++) { const x = r.range(-6.5, 6.5), z = r.range(6, 15), a = r.range(0, 6.28), dr = i % 3, f = (u, y) => [x + Math.sin(a) * u, y, z + Math.cos(a) * u]; dec.tube([{ p: f(-.22, .04), rx: .02 }, { p: f(-.14, .03), rx: .075, ry: .06 }, { p: f(.04, .03), rx: .1, ry: .075 }, { p: f(.17, .05), rx: .05, ry: .05 }, { p: f(.18, .15), rx: .035 }, { p: f(.21, .2), rx: .042 }, { p: f(.31, .17), rx: .014 }], { radial: 7, sub: 2, ref: [Math.cos(a), 0, -Math.sin(a)], color: ({ u }) => (dr ? (u > .6 ? (u > .9 ? [.72, .65, .25] : [.1, .3, .2]) : u > .48 ? [.35, .2, .13] : [.6, .58, .53]) : u > .9 ? [.6, .42, .2] : [.48, .38, .26]) }); }
    const dm = finish(dec); return { group: group(finish(mb), dm), radius: 1.9, floor: b + .05, climb: 'Climb into the blind', decoys: dm, update(dt, sky, t) { dm.position.y = this.lift + Math.sin(t * 1.1) * .025; } };
  },
  dock(r, W) { // W: water level measured from the ground it starts on
    const D = W + .5;
    const mb = new MeshBuilder(); for (let i = 0; i < 26; i++) mb.box([r.range(-.03, .03), D, -1.5 + i * .42], [1.7, .07, .36], vary(OLD, r)); for (let i = 0; i < 6; i++) for (const x of [-.8, .8]) strut(mb, [x, W - 2, -1 + i * 2], [x, i % 2 ? D + .05 : D + .75, -1 + i * 2], .09, DARK);
    const hull = rgb(0x5c6a4b), f = (u) => Math.pow(Math.sin(Math.min(1, u * .92 + .04) * Math.PI), .55); for (const [k, c] of [[1, hull], [.9, rgb(0x3d4636)]]) mb.tube([0, .08, .3, .6, .9, 1].map((u) => ({ p: [2.1, W + .12 + (1 - k) * 1.1 + (Math.abs(u - .5) * 2) ** 4 * .2, 4 + (u - .5) * 4.4 * k], rx: .52 * f(u) * k + .02, ry: .24 * k })), { radial: 10, sub: 2, color: () => c }); for (const z of [3.1, 4.9]) mb.box([2.1, W + .36, z], [.9, .05, .28], OLD); strut(mb, [1.9, W + .4, 2.6], [2.3, W + .45, 6.2], .022, rgb(0xb59a6a)); strut(mb, [2.1, W + .35, 2.1], [.8, D + .5, 1], .012, [.75, .7, .55]);
    return { group: group(finish(mb)), radius: 1.1 };
  },
  shack(r) { // camp on stilts
    const mb = new MeshBuilder(), w = 2.2, d = 2.8, b = 1.5; for (const x of [-w, 0, w]) for (const z of [-d, 0, d + 1.4]) strut(mb, [x, -1.2, z], [x, b, z], .1, DARK); mb.box([0, b, .7], [w * 2 + .5, .14, d * 2 + 1.9], OLD);
    const wall = (x, z, L, rot) => { for (let i = 0; i < L / .3; i++) { const o = -L / 2 + .15 + i * .3; mb.box([x + (rot ? 0 : o), b + 1.1, z + (rot ? o : 0)], [rot ? .06 : .28, 2.1, rot ? .28 : .06], vary(rgb(0x8f8a7a), r)); } }; wall(0, -d, w * 2, 0); wall(0, d, w * 2, 0); wall(-w, 0, d * 2, 1); wall(w, 0, d * 2, 1);
    ends(mb, r, w, d, b + 2.15, 1, rgb(0x8f8a7a)); gable(mb, r, w, d, b + 2.1, 1, RUST, .55, 10); mb.box([.4, b + 1, d + .04], [.95, 1.9, .05], rgb(0x39503f)); mb.box([-1.3, b + 1.35, d + .04], [.8, .7, .05], [.1, .12, .13]); for (const x of [-w, w]) strut(mb, [x, b, d + 1.5], [x, b + 2, d + 1.5], .05, OLD); mb.box([0, b + 2.02, d + .95], [w * 2 + .7, .06, 1.6], TIN, 0, [.14, 0, 0]);
    for (let i = 0; i < 6; i++) mb.box([.4, .2 + i * .23, d + 2.9 - i * .25], [1, .06, .3], vary(OLD, r)); for (let i = 0; i < 5; i++) mb.tube([{ p: [-1.6 + i * .33, b + 1.7, d + .12], rx: .02 }, { p: [-1.6 + i * .33, b + 1.45, d + .12], rx: .05 }, { p: [-1.6 + i * .33, b + 1.2, d + .12], rx: .01 }], { radial: 6, sub: 1, color: () => [.35, .3, .24] });
    return { group: group(finish(mb)), boxes: [[0, .6, w + .35, d + 1.1]] };
  },
  bigtree(r) { // a bald cypress old enough to have a name
    const mb = new MeshBuilder(), b = rgb(0x8a7c6b); mb.tube([{ p: [0, -1.2, 0], rx: 3.1 }, { p: [0, .2, 0], rx: 2.5 }, { p: [0, 1.6, 0], rx: 1.7 }, { p: [0, 4, 0], rx: 1.15 }, { p: [0, 12, 0], rx: .8 }, { p: [.2, 18, 0], rx: .5 }, { p: [.4, 20.5, .1], rx: .12 }], { radial: 26, sub: 2, color: ({ s, c, y }) => { const f = .72 + .34 * Math.cos(Math.atan2(s, c) * 11) * Math.max(0, 1 - y / 5), k = y < .9 ? .55 : 1; return b.map((v) => v * f * k * (.9 + .1 * Math.sin(y * 3 + s * 6))); } });
    const bl = [], C = new Cards(); for (let i = 0; i < 19; i++) { const a = i * 2.4, y = 9 + i * .62, L = r.range(3, 5.6); bl.push([Math.sin(a) * L, y + 1, Math.cos(a) * L, r.range(1.7, 2.5), r.range(.7, 1.1)], [Math.sin(a) * L * .5, y + .7, Math.cos(a) * L * .5, 1.5, .7]); for (let k = 0; k < 5; k++) { const u = r.range(.3, 1), q = r.range(0, 3.14), l = r.range(1.6, 3.6), w = r.range(.35, .6); C.quad([Math.sin(a) * L * u, y + .5 * u, Math.cos(a) * L * u], [0, -l, 0], [Math.sin(q) * w, 0, Math.cos(q) * w], [Math.cos(q) * .8, .5, -Math.sin(q) * .8], [.5, 1], .8, 1); } mb.tube([{ p: [0, y - .5, 0], rx: .3 }, { p: [Math.sin(a) * L * .5, y + .3, Math.cos(a) * L * .5], rx: .16 }, { p: [Math.sin(a) * L, y + .8, Math.cos(a) * L], rx: .03 }], { radial: 6, sub: 2, color: () => b }); }
    for (let i = 0; i < 26; i++) { const a = r.range(0, 6.28), d = r.range(3.2, 7.5), k = r.range(.4, 1.3); mb.tube([{ p: [Math.sin(a) * d, -.9, Math.cos(a) * d], rx: .26 }, { p: [Math.sin(a) * d, k * .5, Math.cos(a) * d], rx: .16 }, { p: [Math.sin(a) * d, k, Math.cos(a) * d], rx: .04 }], { radial: 6, sub: 1, color: () => vary(b, r) }); }
    bl.push([.4, 20.6, 0, 2, 1]); C.add(leafCards(bl, 620, 1.6, r), [0, .5]); const lf = new fs(C.build(), y0(`cypress`)); lf.castShadow = lf.receiveShadow = true;
    return { group: group(finish(mb), lf), radius: 2.5 };
  },
  };
  return { coats, plans, art, plants, land };
})();
Object.assign(c2, WET.coats);
Object.assign(f2, WET.plans);
Object.assign(C0, WET.plants);
Object.assign(LEAVES, {
  hardwood: [260, 12, 5.5, [`#55602c`, `#6b7234`, `#848040`, `#434f26`, `#97853f`]],
  cypress: [0, 0, 0, [`#5d6234`, `#757339`, `#8a7a3c`, `#474d29`]], reed: [0, 0, 0, [`#7d8245`, `#98954f`, `#b0a35c`, `#646a38`]], palmetto: [0, 0, 0, [`#4c6a34`, `#5e7d3e`, `#73904a`, `#3b552a`]],
});
for (let k of [`cypress`, `timber`]) SEETHRU.add(k);
var legBand = (mb, P) => { let l = P.back, x = P.legX, y = Z(l.knee[0], l.foot[0], 0.55), z = Z(l.knee[1], l.foot[1], 0.55); mb.tube([{ p: [x - 0.012, y, z], rx: 0.011 }, { p: [x + 0.012, y, z], rx: 0.011 }], { radial: 8, sub: 1, color: () => [0.82, 0.83, 0.85], bones: [14], ref: [0, 1, 0] }); };

// Buildings stand in the water, so each one is lifted to the water line. The engine puts them on the ground.
fv.duckblind = (r, l, T) => {
  let o = WET.land.duckblind(r), g = T.heightAt(l.x, l.z), up = Math.max(0, T.flood - 0.35 - g), wl = T.flood - g - up, turn = new ci();
  (o.group.rotation.y = Math.PI, o.group.position.y = up, turn.add(o.group));
  return { group: turn, radius: 1.9, floor: o.floor + up, decoys: o.decoys, hide: 0.22, update(e, t, n) { o.decoys.position.y = wl + Math.sin(n * 1.1) * 0.025; } };
};
fv.dock = (r, l, T) => ({ group: WET.land.dock(r, T.flood - T.heightAt(l.x, l.z)).group, radius: 0 });
fv.shack = (r) => WET.land.shack(r);
fv.bigtree = (r) => WET.land.bigtree(r);
T3.shack = T3.camp;
T3.dock = (e) => { e.fillRect(-2, -8, 4, 15); e.beginPath(); for (let y of [-5, 0, 5]) e.moveTo(-6, y), e.lineTo(6, y); e.stroke(); };
T3.bigtree = (e) => { e.beginPath(); e.moveTo(0, -9); e.lineTo(7, 3); e.lineTo(-7, 3); e.closePath(); e.fill(); e.fillRect(-1.5, 3, 3, 6); };

// ----- Land barely above one shared water surface: oak ridges, flooded timber, reed marsh, open lakes -----
var MARSH = {
  base(T, x, z) {
    let s = T.seed, d = T.creekDist(x, z), n = a0(x * 0.0088 + 12, z * 0.0088 + 5, s, 4), far = Math.max(Math.abs(x), Math.abs(z));
    let h = Z(-0.46, 1.35, Q(0.47, 0.63, n)) + (a0(x * 0.05, z * 0.05, s + 5, 2) - 0.5) * 0.5;
    h += 1.05 * Math.exp(-(((d - 25) / 8) ** 2)) * Q(0.3, 0.5, a0(x * 0.012, z * 0.012, s + 44, 2));
    h = Z(-1.65, h, Q(6, 19, d));
    for (let p of T.ponds) { let q = Math.hypot(x - p.x, (z - p.z) * (p.k || 1)) * (1 + (a0(x * 0.04, z * 0.04, 3, 2) - 0.5) * 0.55); q < p.r * 1.4 && (h = Z(Math.min(h, -1 - 0.25 * (1 - q / p.r)), h, Q(p.r * 0.72, p.r * 1.25, q))); }
    return h + Q(T.half - 26, T.half + 40, far) * (3 + 7 * a0(x * 0.011, z * 0.011, s + 9, 3));
  },
  // Roads and camps stay dry
  finish(T, x, z, h) {
    let rd = T.roadDist(x, z); rd < 11 && (h = Math.max(h, Z(0.62, h, Q(2.6, 11, rd))));
    for (let l of T.region.landmarks) if (l.dry) { let d = Math.hypot(x - l.x, z - l.z); d < l.dry * 1.8 && (h = Math.max(h, Z(0.6, h, Q(l.dry, l.dry * 1.8, d)))); }
    return h;
  },
  lake(T, x, z) { let m = 0; for (let p of T.ponds) m = Math.max(m, 1 - Q(p.r * 0.95, p.r * 1.3, Math.hypot(x - p.x, (z - p.z) * (p.k || 1)))); return m; },
  woods(T, x, z) { let d = T.creekDist(x, z); return X((Q(0.47, 0.59, a0(x * 0.0118 + 7, z * 0.0118 + 3, T.seed + 21, 3)) + (1 - Q(16, 40, d)) * 0.7 * Q(0.4, 0.55, a0(x * 0.03, z * 0.03, 88, 2))) * (1 - MARSH.lake(T, x, z)) * Q(11, 17, d)); },
  brush(T, x, z) { return Q(0.4, 0.58, a0(x * 0.021 + 90, z * 0.021 + 60, T.seed + 33, 3)) * (1 - MARSH.lake(T, x, z) * 0.9); },
  // Where birds can land, where animals drink and where alligators lie in the sun
  water(T) {
    (T.open = []), (T.timber = []), (T.shallow = []), (T.banks = []);
    let B = T.bound - 6;
    for (let x = -B; x <= B; x += 11) for (let z = -B; z <= B; z += 11) {
      let y = T.flood - T.heightAt(x, z), w = T.woods(x, z);
      y > 0.3 && w < 0.25 ? T.open.push([x, z]) : y > 0.14 && y < 0.8 && w > 0.4 && T.timber.push([x, z]);
      y > 0.03 && y < 0.3 && T.shallow.push([x, z]);
      y > -0.35 && y < -0.02 && w < 0.5 && T.roadDist(x, z) > 9 && [[9, 0], [-9, 0], [0, 9], [0, -9]].some(([a, b]) => T.heightAt(x + a, z + b) < T.flood - 0.45) && T.banks.push([x, z]);
    }
  },
  plant(V) {
    let t = V.t, r = new n0(t.seed + 1), S = t.half + 40, step = 5.6, L = t.region.landmarks, pad = { camp: 15, feeder: 15, blind: 6, dock: 9, shack: 9, bigtree: 7 };
    let clear = (x, z, p) => t.roadDist(x, z) > 3.4 + p && !L.some((l) => Math.hypot(x - l.x, z - l.z) < (pad[l.type] ?? 6) + p) && Math.hypot(x - t.region.spawn.x, z - t.region.spawn.z) > 5;
    let lanes = L.filter((l) => l.look), inLane = (x, z) => lanes.some((a) => { let dx = a.look[0] - a.x, dz = a.look[1] - a.z, u = X(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a.x - dx * u, z - a.z - dz * u) < 4 + u * 9; });
    for (let gz = -S; gz < S; gz += step) for (let gx = -S; gx < S; gx += step) {
      let x = gx + r.range(0, step), z = gz + r.range(0, step), w = t.woods(x, z), d = t.flood - t.heightAt(x, z), roll = r.next(), bald = Q(0.42, 0.56, a0(x * 0.016 + 31, z * 0.016, t.seed + 51, 2));
      if (clear(x, z, 1.4) && !inLane(x, z)) {
        if (d < 0.95 && roll < w * 0.33) V.add(d > 0.02 ? (r.chance(0.2 + bald * 0.7) ? `cypress` : `timber`) : r.chance(0.45) ? `oak` : `timber`, x, z, r.range(0.75, 1.2), r);
        else if (d < 0.8 && roll < w * 0.4 + 0.006) V.add(d > 0.02 ? `cypress` : `oak`, x, z, r.range(0.6, 1.05), r);
      }
      let x2 = gx + r.range(0, step), z2 = gz + r.range(0, step), b = t.brush(x2, z2), d2 = t.flood - t.heightAt(x2, z2), q = r.next();
      if (!clear(x2, z2, 0)) continue;
      if (d2 > -0.3 && d2 < 0.62) { if (!inLane(x2, z2) && q < (0.1 + b * 0.62) * (1 - w * 0.75)) V.add(`cattail`, x2, z2, r.range(0.75, 1.25), r); else if (q > 0.975) V.add(`log`, x2, z2, r.range(0.8, 1.2), r); }
      else if (d2 <= -0.3) { if (!inLane(x2, z2) && q < b * 0.3 + w * 0.3) V.add(r.chance(0.6) ? `palmetto` : `bush`, x2, z2, r.range(0.75, 1.3), r); else if (q > 0.985) V.add(`log`, x2, z2, r.range(0.8, 1.2), r); }
      if (d2 > 0.4 && d2 < 1.2 && w < 0.5 && t.creekDist(x2, z2) > 16 && a0(x2 * 0.035, z2 * 0.035, 91, 2) > 0.53 && q > 0.5) V.add(`lily`, x2, z2, r.range(0.8, 1.5), r);
    }
  },
  // The dock can be walked on
  dress(w) {
    for (let l of w.region.landmarks) if (l.type === `dock`) { let s = Math.sin(l.face), c = Math.cos(l.face); w.bridges.push({ t: `dock`, x1: l.x - s * 1.8, z1: l.z - c * 1.8, dx: s, dz: c, L: 11.2, w: 1.7, at: () => w.terrain.flood + 0.54 }); }
  },
  menu(w, herd) {
    let V = w.region.view; for (let a of herd.members) a.remove();
    (herd.members = []), (w.animals = []), ([herd.x, herd.z] = V.herd);
    for (let [sp, seed, sex, x, z] of V.animals) { let a = new C2(w, l4(sp, seed, { sex }), herd, x, z); a.yaw = V.yaw; a.slot = [x - V.herd[0], z - V.herd[1] - 2]; herd.members.push(a); w.animals.push(a); }
    w.sky.hour = V.hour; w.sky.setWeather(V.weather, !0);
  },
  camera(w, cam, t) {
    let V = w.region.view, s = Math.sin(t * 0.05);
    cam.position.set(V.cam[0] + s * 1.5, 0, V.cam[1] + Math.cos(t * 0.04) * 1.5);
    cam.position.y = Math.max(w.terrain.heightAt(cam.position.x, cam.position.z), w.terrain.flood) + V.up;
    cam.fov = innerHeight > innerWidth ? 52 : 40; cam.updateProjectionMatrix(); cam.lookAt(V.look[0], cam.position.y + V.tilt, V.look[1]);
    return [new U(V.herd[0], 0, V.herd[1]), { x: V.cam[0], z: V.cam[1] }];
  },
};
Tv.wetlands = {
  name: `Southern wetlands`, tab: `Wetlands`, place: `Bayou Cane, Atchafalaya Basin`, trip: `Heading down the bayou`, level: 2, seed: 6644, size: 640, hills: 3, flood: 0, contour: 0.75, haze: 1.2, fence: !1, tall: 1.15,
  creek: { offset: 6, waves: [[56, 0.0092, 1.1], [18, 0.025, 0]] },
  ponds: [{ x: -150, z: -120, r: 50 }, { x: 150, z: 120, r: 46, k: 1.4 }, { x: 60, z: -190, r: 40 }],
  roads: [[[-30, 320], [-12, 262], [-22, 216], [-46, 176], [-60, 120], [-52, 64], [-44, 12], [-28, -40], [20, -84], [88, -116], [150, -148], [176, -196]]],
  spawn: { x: -12, z: 224, yaw: 0 }, utv: { x: -6, z: 246, yaw: 2.8 },
  landmarks: [
    { id: `la_camp`, type: `camp`, name: `Bayou camp`, x: 6, z: 238, dry: 18 },
    { id: `la_blind1`, type: `blind`, build: `duckblind`, name: `Cane Lake blind`, x: -104, z: -88, look: [-150, -120], bare: 0 },
    { id: `la_blind2`, type: `blind`, build: `duckblind`, name: `Big Water blind`, x: 106, z: 108, look: [150, 122], bare: 0 },
    { id: `la_feeder`, type: `feeder`, name: `Ridge feeder`, x: 172, z: -92, dry: 10 },
    { id: `la_stand`, type: `blind`, name: `Oak ridge stand`, x: 124, z: -58, look: [172, -92], bare: 2, dry: 6 },
    { id: `la_shack`, type: `shack`, name: `Trapper's shack`, x: -222, z: -66, bare: 5, dry: 8, face: 1.2 },
    { id: `la_dock`, type: `dock`, name: `River landing`, x: 98, z: 50, bare: 3, face: 0.27 },
    { id: `la_tree`, type: `bigtree`, name: `The old cypress`, x: 214, z: 218, bare: 0 },
  ],
  sheds: 3, shed: `whitetail`, rares: [`gator`, `gator`, `hog`, `whitetail`, `turkey`],
  species: [`mallard`, `woodduck`, `goose`, `gator`, `hog`, `whitetail`, `turkey`, `rabbit`],
  counts: { mallard: 4, woodduck: 3, goose: 2, gator: 4, hog: 2, whitetail: 3, turkey: 2, rabbit: 3 },
  skies: [[`clear`, 4], [`overcast`, 3], [`fog`, 2.4], [`rain`, 1.6], [`storm`, 0.6]],
  kinds: [`cypress`, `timber`, `oak`, `palmetto`, `cattail`, `lily`, `bush`, `log`],
  water: [0.05, 0.046, 0.024], ambience: `swamp`,
  menu: [`mallard`, 31, 0], view: { cam: [104, 110], look: [160, 134], up: 1.15, tilt: 0.7, hour: 7.1, weather: `fog`, yaw: 0.6, herd: [122, 116], animals: [[`mallard`, 31, `m`, 116, 112], [`mallard`, 32, `f`, 117.500, 115], [`mallard`, 35, `m`, 121, 114], [`mallard`, 36, `m`, 124, 120], [`mallard`, 40, `f`, 113, 113.500]] },
  far: [[0.36, 0.38, 0.19], [0.2, 0.26, 0.13], [0.3, 0.32, 0.17]],
  palette: { grassA: [130, 136, 74], grassB: [94, 112, 58], dry: [164, 150, 90], dirt: [108, 92, 66], rock: [120, 114, 102], mud: [62, 55, 40], litter: [84, 70, 46], road: [140, 122, 92] },
};
{ // Shown after Colorado on the board, before Africa
  let bv = Tv.bushveld; if (bv) { delete Tv.bushveld; Tv.bushveld = bv; }
}
