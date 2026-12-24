// ===== More ranch animals: fallow deer, aoudad, nilgai and longhorn cattle, each with its own body, coat and head =====

Object.assign(SP, {
  fallow: [0x7a4a29, 0x9a6438, 0xeadfca, 0xa87646, 0x8a6244, 0x1d1815, 0x211c18, 0xf4ecdd], menil: [0xa8825a, 0xc09d74, 0xf0e8d8, 0xc3a47e, 0xb29070, 0x3a2c22, 0x2b241e, 0xf8f2e6],
  chocolate: [0x2a211c, 0x382c25, 0x4a3b31, 0x33281f, 0x2e251f, 0x100d0c, 0x151210, 0x5e4c3f], fwhite: [0xe9e2d3, 0xefe9dc, 0xf5f0e6, 0xe8e0cf, 0xe8dfce, 0x9a7a6a, 0x5e5042, 0xfaf6ee],
  aoudad: [0x9c6f45, 0xb0835a, 0xd2b793, 0xa97c54, 0x9a7050, 0x2a211b, 0x241e19, 0xe8d5b4], redaoudad: [0x8a5631, 0xa06a41, 0xcaa67d, 0x9a663f, 0x8a5a3a, 0x261d18, 0x221c18, 0xe2c9a2],
  nilgai: [0x4a4f55, 0x5f656b, 0x565a5e, 0x33363a, 0x4c5157, 0x17181a, 0x17171a, 0xe6e2da], nilgaicow: [0x9a7650, 0xb08d65, 0xd8c6a8, 0xa9845c, 0x9c7a56, 0x241d19, 0x1f1a17, 0xeee4d2],
  lhred: [0x6e3216, 0x81401f, 0x9c6244, 0x7a3c1e, 0x6f351a, 0x4a3028, 0x2c241f, 0xeee4d4], lhblack: [0x1a1715, 0x231f1c, 0x2f2925, 0x201c19, 0x1b1816, 0x141211, 0x1c1916, 0xeae4d8],
  lhdun: [0xa37a4a, 0xb88f5f, 0xcfb08a, 0xa8814f, 0x9b7346, 0x3a2c24, 0x2a231d, 0xefe6d6], lhspeck: [0xd9cfc0, 0xe3dacb, 0xebe3d6, 0xd6c8b5, 0x7c4024, 0x5a3b30, 0x2c241f, 0xf3ecdf],
});
for (let k of [`fallow`, `menil`, `chocolate`, `fwhite`, `aoudad`, `redaoudad`, `nilgai`, `nilgaicow`, `lhred`, `lhblack`, `lhdun`, `lhspeck`]) c2[k] = s2(Object.fromEntries([`top`, `side`, `belly`, `leg`, `face`, `nose`, `hoof`, `pale`].map((n, i) => [n, SP[k][i]])));
Object.assign(i4, {
  fallow: [[`fallow`, `Common`, 70], [`menil`, `Menil`, 18], [`chocolate`, `Chocolate`, 11], [`fwhite`, `White`, 1.2, 2]],
  aoudad: [[`aoudad`, `Sandy`, 82], [`redaoudad`, `Red-brown`, 18]], nilgai: [[`nilgai`, `Blue`, 100]],
  cattle: [[`lhred`, `Red and white`, 44], [`lhspeck`, `Speckled`, 22], [`lhblack`, `Black and white`, 18], [`lhdun`, `Dun`, 16]],
});
Object.assign(u2, {
  fallow: plainCoat((p, t, n, g, e, r) => {
    let plain = g.morph === `fwhite` || g.morph === `chocolate`;
    if (p === `body`) { if (r < 1.7) return Math.abs(t.c) < 0.34 && t.s > -0.4 ? (plain ? n.top : DARK) : Math.abs(t.c) < 0.72 ? n.pale : e; if (r < 7.6 && t.s > 0.93) return m0(n.top, DARK, plain ? 0 : 0.4); if (r > 7.6 && r < 11 && t.s < -0.6) return m0(e, n.pale, 0.55); if (r >= 11 && t.s < -0.45) return m0(e, n.pale, 0.6); return e; }
    if (p === `tail`) return t.s > 0 ? (plain ? n.top : DARK) : n.pale; return e;
  }),
  aoudad: plainCoat((p, t, n, g, e, r) => (p === `body` ? (r < 7.6 && t.s < -0.82 ? n.pale : r > 15.8 ? m0(n.nose, n.pale, t.s < 0 ? 0.6 : 0.1) : e) : p === `leg` ? (t.u > 0.93 ? n.hoof : m0(n.leg, n.pale, t.inner * 0.8)) : p === `tail` ? (t.u > 0.7 ? m0(n.top, DARK, 0.5) : n.side) : e)),
  nilgai: (part, t, n, g) => {
    let k = g.sex === `m` ? Q(1.2, 3.8, g.age) : 0, c = c2.nilgaicow; n = Object.fromEntries(Object.keys(n).map((q) => [q, m0(c[q], n[q], k)]));
    return plainCoat((p, t, n, g, e, r) => {
      if (p === `body`) { if (r < 7.6 && t.s < -0.86) return n.pale; if (r > 7.9 && r < 9.4 && t.s < -0.62) return n.pale; if (r > 12.6 && r < 13.5 && Math.abs(t.c) > 0.72 && t.s > -0.3 && t.s < 0.25) return n.pale; if (r > 15.7) return t.s < -0.1 ? n.pale : n.nose; return r > 10.4 && r < 11.6 && t.s < -0.5 ? n.pale : e; }
      if (p === `leg`) return t.u > 0.93 ? n.hoof : t.u > 0.86 && t.u < 0.9 ? n.pale : t.u > 0.8 ? n.nose : e; if (p === `ear`) return t.c * t.side < 0 ? (Math.abs(t.u - 0.5) < 0.16 || t.u > 0.86 ? n.nose : n.pale) : e; return p === `tail` ? (t.u > 0.75 ? n.nose : t.s < 0 ? n.pale : e) : e;
    })(part, t, n, g);
  },
  cattle: plainCoat((p, t, n, g, e, r) => {
    if (p === `body`) { if (r > 16.4) return n.nose; if (r > 12 && Math.abs(t.c) < 0.42 && t.s > 0.2 && g.seed % 3 && g.morph !== `lhspeck`) return n.pale; return e; }
    if (p === `leg`) return t.u > 0.93 ? n.hoof : t.u > 0.56 && (g.seed >> 2) % 3 ? m0(e, n.pale, 0.9) : e; return p === `tail` ? (t.u > 0.7 ? n.pale : n.side) : e;
  }),
});
// Antlers that open into a flat palm with points along the back edge
var palmHorns = (b, g, big) => {
  let P = f2.fallow, L = (g.horn * m2) / big, k = Q(6, 24, g.horn), y = P.poll[0] + P.hs * 0.7, z = P.poll[1] + P.fwd[1] * P.headL * 0.03, c0 = [0.3, 0.23, 0.16], c1 = [0.72, 0.62, 0.47], velvet = velvetOn && g.sex === `m`;
  let at = (t) => [0.03 + L * (0.08 * t + 0.34 * Math.sin(Math.min(1, t * 1.15) * 1.9) * 0.9), L * (0.92 * t - 0.1 * t * t), -L * (0.42 * Math.sin(t * 2.3) - 0.12 * t * t)], col = ({ u, s: q }) => (velvet ? [0.36, 0.265, 0.185] : m0(c0, c1, X(u * 0.8 + 0.05 + q * 0.06)));
  for (let s of [1, -1]) {
    let rows = [], N = 14; for (let i = 0; i <= N; i++) { let t = i / N, [x, u, w] = at(t), palm = Q(0.42, 0.72, t) * (1 - Q(0.86, 1.02, t) * 0.75) * k; rows.push({ p: [s * x, y + u, z + w], rx: 0.0165 * (1 - t * 0.45) + palm * 0.0855, ry: 0.0165 * (1 - t * 0.55) - palm * 0.002 }); }
    b.tube(rows, { radial: 9, sub: 2, color: col, bones: [3], ref: [0, 0.35, -1] });
    let tine = (t, dz, dy, len, r, dx = 0.1) => { let [x, u, w] = at(t); b.tube([{ p: [s * x, y + u, z + w], rx: r }, { p: [s * (x + dx * len), y + u + dy * len * 0.45, z + w + dz * len * 0.62], rx: r * 0.75 }, { p: [s * (x + dx * len), y + u + dy * len, z + w + dz * len], rx: r * 0.14 }], { radial: 5, sub: 2, color: ({ u: q }) => (velvet ? [0.36, 0.265, 0.185] : m0(c0, c1, 0.3 + q * 0.7)), bones: [3] }); };
    tine(0.05, 0.8, 0.62, L * 0.26, 0.0125); L > 0.25 && tine(0.36, 0.72, 0.66, L * 0.2, 0.0115);
    if (k > 0.25) for (let i = 0; i < 5; i++) { let t = 0.6 + i * 0.09, [x, u, w] = at(t), e = 0.062 * k * (1 - Math.abs(i - 1.5) * 0.12); b.tube([{ p: [s * x, y + u + 0.01, z + w - e], rx: 0.014 }, { p: [s * (x + 0.005), y + u + 0.03 + i * 0.006, z + w - e - 0.045 * (1 - i * 0.12)], rx: 0.0025 }], { radial: 5, sub: 1, color: () => (velvet ? [0.36, 0.265, 0.185] : c1), bones: [3] }); }
  }
};
Object.assign(f2, {
  fallow: quad({ big: 0.93, belly: 0.47, tuck: 0.54, hip: 0.985, w: 0.165, len: 1.04, neckA: 54, neckL: 0.4, nk0: 0.15, nk1: 0.078, headL: 0.3, headA: 32, hs: 0.066, hw: 0.057, mz: 0.034, mzw: 0.031, leg: 0.06, shin: 0.0205, hoof: 0.025, ear: { l: 0.15, w: 0.05, up: 0.55, out: 0.8, back: 0.2 }, paint: u2.fallow, tailL: 0.3, tailW: [0.026, 0.03, 0.012], horns: palmHorns }),
  aoudad: quad({ big: 0.98, belly: 0.44, tuck: 0.52, hip: 0.93, w: 0.185, len: 1.02, hump: 0.03, neckA: 46, neckL: 0.34, nk0: 0.2, nk1: 0.11, nkw: 0.62, headL: 0.31, headA: 42, hs: 0.074, hw: 0.063, mz: 0.04, mzw: 0.036, leg: 0.074, shin: 0.0265, hoof: 0.03, ear: { l: 0.12, w: 0.035, up: 0.3, out: 1, back: 0.35 }, paint: u2.aoudad, tailL: 0.32, tailW: [0.022, 0.02, 0.03],
    horns: hornPair((t) => { let a = t * 2.75; return [0.06 + 0.62 * Math.sin(a * 0.78) * (1 - t * 0.12), 0.5 * Math.sin(a) * (1 - t * 0.18) + 0.03, 0.62 * (1 - Math.cos(a * 0.82)) * 0.72]; }, { r: 0.041, n: 24, x: 0.02, tip: 0.12, color: ({ u, s }) => m0([0.42, 0.32, 0.21], [0.2, 0.16, 0.12], u).map((v) => v * (u < 0.8 && Math.sin(u * 150) > 0.2 ? 1.14 : 0.9) * (0.92 + s * 0.12)), flat: 1.12, lift: 0.7 }),
    // The hanging throat mane and the long hair on the front legs
    extras: (b, g, P, n) => { let k = g.age < 0.6 ? 0.05 : g.sex === `m` ? 0.4 + X(g.age / 6) * 0.6 : 0.36, c = ({ s, u }) => m0(n.top, n.pale, 0.16 + X(u) * 0.3 + s * 0.1); ridge(b, neckPts(P, 0.96, 0.05, 0.19 * k, 7, -1), c, (i) => 2.7 - i * 0.22); ridge(b, [[P.belly + 0.26, 0.43, 0.2 * k], [P.belly + 0.12, 0.41, 0.24 * k], [P.belly + 0.03, 0.33, 0.13 * k]], c, () => 1); ridge(b, neckPts(P, 0, 0.9, 0.024), () => m0(n.top, DARK, 0.3), neckBone(5));
      if (k > 0.5) for (let s of [1, -1]) { let bn = s > 0 ? 7 : 10; b.tube([{ p: [P.legX * s, P.belly + 0.04, 0.335], rx: 0.05, ry: 0.05 }, { p: [P.legX * s, P.belly - 0.08, 0.36], rx: 0.045 * k, ry: 0.065 * k }, { p: [P.legX * s, P.belly - 0.2, 0.35], rx: 0.012, ry: 0.02 }], { radial: 6, sub: 2, color: c, bones: [bn] }); } } }),
  nilgai: quad({ big: 1.42, belly: 0.47, tuck: 0.55, hip: 0.87, w: 0.165, len: 1, hump: 0.045, neckA: 58, neckL: 0.43, nk0: 0.17, nk1: 0.078, nkw: 0.5, headL: 0.33, headA: 40, hs: 0.062, hw: 0.053, mz: 0.034, mzw: 0.032, leg: 0.064, shin: 0.0215, hoof: 0.028, ear: { l: 0.14, w: 0.048, up: 0.6, out: 0.8, back: 0.25 }, paint: u2.nilgai, tailL: 0.42, tailW: [0.018, 0.016, 0.026],
    horns: hornPair((t) => [0.06 * t, 0.9 * t, 0.3 * t - 0.22 * t * t], { r: 0.0225, n: 8, x: 0.026, tip: 0.1, color: () => [0.075, 0.068, 0.064], lift: 0.7 }),
    extras: (b, g, P, n) => { ridge(b, neckPts(P, 0.98, 0.2, 0.05, 6), () => m0(n.top, DARK, 0.65), (i) => 2.7 - i * 0.24); if (g.sex === `m` && g.age > 1.5) { let [y, z] = neckPts(P, 0.5, 0.52, 0.05, 2, -1)[0]; b.tube([{ p: [0, y + 0.02, z], rx: 0.02 }, { p: [0, y - 0.09, z + 0.03], rx: 0.017 }, { p: [0, y - 0.19, z + 0.025], rx: 0.003 }], { radial: 6, sub: 2, color: () => DARK, bones: [2] }); } } }),
  cattle: quad({ big: 1.4, belly: 0.41, tuck: 0.47, hip: 0.985, w: 0.205, len: 1.17, neckA: 24, neckL: 0.34, nk0: 0.21, nk1: 0.125, nkw: 0.56, headL: 0.39, headA: 52, hs: 0.088, hw: 0.075, mz: 0.054, mzw: 0.056, leg: 0.082, shin: 0.031, hoof: 0.04, eyeR: 0.0135, ear: { l: 0.15, w: 0.055, up: -0.12, out: 1, back: 0.3 }, paint: u2.cattle, tailL: 0.62, tailW: [0.018, 0.014, 0.03], radial: 16,
    horns: hornPair((t, g) => { let v = ((g.seed >> 3) % 5) / 5; return [t * (1 - 0.06 * t), 0.02 * Math.sin(t * 3) + (0.2 + v * 0.26) * Q(0.25, 1.05, t) - 0.03 * Math.sin(t * 6.3), -0.16 * Math.sin(t * 2.2) + (0.1 + v * 0.12) * Q(0.6, 1, t)]; }, { r: 0.031, n: 26, x: 0.05, tip: 0.1, span: 0.5, lift: 0.75, color: ({ u, s }) => m0([0.8, 0.73, 0.58], [0.25, 0.2, 0.16], Q(0.72, 0.98, u)).map((v) => v * (0.92 + s * 0.1)) }),
    extras: (b, g, P, n) => ridge(b, [...neckPts(P, 0.8, 0.02, 0.05, 5, -1), [P.belly + 0.05, 0.38, 0.05]], () => n.side, (i) => 2.4 - i * 0.28) }),
});
{
  let dapple = spotted.clone(); dapple.onBeforeCompile = (e, r) => { spotted.onBeforeCompile(e, r); e.fragmentShader = e.fragmentShader.replace(`sm*.85)`, `sm*.85*(1.-smoothstep(1.03,1.06,vRest.y))*smoothstep(-.52,-.48,vRest.z))`); }; dapple.customProgramCacheKey = () => `dapple`;
  let made = {}, patch = (seed, fine) => `float w1=hn(vRest*vec3(4.2,4.6,4.4)+${seed}); float hd=1.-smoothstep(.5,.62,vRest.z); float k=smoothstep(.5,.525,w1+(.62-vRest.y)*.42-(1.-hd)*.35);${fine ? ` float f1=hn(vRest*vec3(26.,28.,26.)+${seed}); float f2=smoothstep(.62,.66,f1)*hd; vec3 rd=vec3(.23,.075,.032); diffuseColor.rgb=mix(diffuseColor.rgb,rd,f2*.92); diffuseColor.rgb=mix(diffuseColor.rgb,rd,smoothstep(.63,.66,w1)*hd);` : ` diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.77,.68),k);`}`;
  coatMat = ((old) => (g) => {
    if (g.species === `fallow`) return g.morph === `fallow` || g.morph === `menil` ? dapple : h2; if (g.species !== `cattle`) return old(g); if (g.morph === `lhdun` && g.seed % 2) return h2;
    let s = g.seed % 6, key = `cow${g.morph === `lhspeck` ? `s` : `p`}${s}`; if (made[key]) return made[key]; let m = (made[key] = h2.clone()), code = patch(`${(s * 3.3 + 1.7).toFixed(1)}`, g.morph === `lhspeck`); m.onBeforeCompile = (e, r) => { h2.onBeforeCompile(e, r); e.fragmentShader = e.fragmentShader.replace(`float fd=1.`, `{ ${code} }\nfloat fd=1.`); }; m.customProgramCacheKey = () => key; return m;
  })(coatMat);
}
Object.assign(AF, {
  fallow: { max: 25, f: 0, hot: 5.5, table: [16, 21, 24, 27, 30.5], unit: `palms` }, aoudad: { max: 28, f: 0.58, hot: 7.5, table: [20, 25, 28, 31, 35], unit: `horns` }, nilgai: { max: 8.4, f: 0, hot: 6, table: [6, 7.5, 8.4, 9.3, 10.6], unit: `horns` }, cattle: { max: 66, f: 0.86, hot: 8, table: [40, 54, 64, 74, 88], unit: `tip to tip` },
});
Object.assign(NAMES, { fallow: [`Buck`, `Doe`], aoudad: [`Ram`, `Ewe`], nilgai: [`Bull`, `Cow`], cattle: [`Bull`, `Cow`] });
for (let k of [`fallow`, `aoudad`, `nilgai`, `cattle`]) SCORED[k] = scoreSafari;
Object.assign(YOUNG, { fallow: `Fawn`, aoudad: `Kid`, nilgai: `Calf`, cattle: `Calf` });
youngster = ((old) => (v) => { old(v); let n = { fallow: `Fawn`, aoudad: `Kid` }[v.species]; n && (v.detail = n); })(youngster);
Object.assign(gv, {
  fallow: { ...huntable, name: `Fallow deer`, short: `Fallow`, plan: `fallow`, track: `hoof`, trackK: 0.95, difficulty: 3, value: 260, xp: 170, scoreUnit: `horn`, toughness: 1.05, walk: 1.2, trot: 3.8, run: 12.5, gait: `bound`, group: [3, 5], old: 9, senses: { sight: 135, hearing: 85, smell: 125, fov: 2.7 }, nerve: 0.42, curiosity: 0.35, habitat: { woods: 0.6, brush: 0.3, pasture: 0.9 }, water: 0.7, activity: mv, calls: { grunt: 0.35 }, weight: { m: [175, 18], f: [100, 9] }, noise: `snort`, tip: `Sharp eyes and a big herd. Bucks carry flat, palmed antlers and croak at each other in the fall.` },
  aoudad: { ...huntable, name: `Aoudad`, short: `Aoudad`, plan: `aoudad`, track: `hoof`, trackK: 1.05, difficulty: 4, value: 520, xp: 300, scoreUnit: `horn`, toughness: 1.6, walk: 1.15, trot: 3.8, run: 11.5, gait: `gallop`, group: [3, 5], old: 10, senses: { sight: 165, hearing: 80, smell: 130, fov: 2.7 }, nerve: 0.35, curiosity: 0.25, habitat: { woods: 0.2, brush: 0.7, pasture: 0.6 }, water: 0.4, activity: dayFeed, calls: {}, weight: { m: [265, 28], f: [135, 14] }, noise: `snort`, tip: `A wild sheep from North Africa that took to the Texas canyons. Tough, sharp-eyed and at home on rock.` },
  nilgai: { ...huntable, name: `Nilgai`, short: `Nilgai`, plan: `nilgai`, track: `hoof`, trackK: 1.35, difficulty: 4, value: 560, xp: 330, scoreUnit: `horn`, toughness: 2.2, walk: 1.35, trot: 4.6, run: 13, gait: `gallop`, group: [2, 4], old: 11, senses: { sight: 150, hearing: 95, smell: 145, fov: 2.7 }, nerve: 0.3, curiosity: 0.15, habitat: { woods: 0.3, brush: 1, pasture: 0.7 }, water: 0.6, activity: dayFeed, calls: {}, weight: { m: [560, 55], f: [370, 32] }, noise: `bark`, minPower: 0.9, tip: `The blue bull of the South Texas brush. Thick hide, long legs, and gone at the first wrong sound. Bring enough rifle.` },
  cattle: { ...huntable, name: `Texas longhorn`, short: `Longhorn`, plan: `cattle`, track: `cloven`, trackK: 1.9, difficulty: 1, value: 420, xp: 20, scoreUnit: `spread`, toughness: 2.8, walk: 1.05, trot: 3, run: 8, gait: `gallop`, group: [4, 7], old: 13, senses: { sight: 40, hearing: 45, smell: 45, fov: 2.4 }, nerve: 0.95, curiosity: 0.5, habitat: { woods: 0.1, brush: 0.2, pasture: 1.3 }, water: 1.2, activity: hv.map((e, i) => (i > 5 && i < 20 ? 0.9 : 0.15)), calls: {}, weight: { m: [1650, 140], f: [980, 90] }, noise: `moo`, livestock: 1, tip: `Livestock, not game. They keep the grass short, sell well and look good by the gate.` },
});
Object.assign(STOCK, {
  fallow: { price: { m: 1600, f: 750 }, au: 0.18, gest: 230, mature: 1.4, life: 13, twins: 0.02, season: [283, 312], open: 0.6, home: `open woods and grass`, fact: `Bucks croak and spar in October.`, young: `fawn`, rare: [`fwhite`] },
  aoudad: { price: { m: 3200, f: 1500 }, au: 0.27, gest: 162, mature: 1.7, life: 14, twins: 0.3, open: 0.5, home: `dry, broken hills`, fact: `Needs little water and climbs anything.`, young: `kid`, rare: [] },
  nilgai: { price: { m: 3400, f: 1900 }, au: 0.72, gest: 245, mature: 2.2, life: 15, twins: 0.45, open: 0.5, home: `thorn brush with open lanes`, fact: `Bulls turn blue-grey at about three.`, young: `calf`, rare: [] },
  cattle: { price: { m: 1900, f: 1250 }, au: 0.6, gest: 283, mature: 2, life: 17, twins: 0, open: 0.9, home: `open pasture`, fact: `Quiet, easy and always eating. A cow raises a calf a year.`, young: `calf`, rare: [] },
  gemsbok: { price: { m: 3300, f: 2900 }, au: 0.5, gest: 264, mature: 2.2, life: 17, twins: 0, open: 0.85, home: `dry, open country`, fact: `Gets by on less water than anything else here.`, young: `calf`, rare: [] },
  springbok: { price: { m: 950, f: 650 }, au: 0.1, gest: 170, mature: 1.2, life: 10, twins: 0, open: 0.9, home: `short grass on flat ground`, fact: `Small, cheap to feed and pretty to watch.`, young: `lamb`, rare: [`blackspring`, `whitespring`] },
  roan: { price: { m: 8200, f: 5400 }, au: 0.48, gest: 276, mature: 2.5, life: 15, twins: 0, open: 0.65, home: `tall grass under scattered trees`, fact: `Rare and particular. Give it room.`, young: `calf`, rare: [] },
});
Object.assign(STOCK.whitetail, { roam: 0.6 }); STOCK.oryx.dry = 0.75; STOCK.gemsbok.dry = 0.85; STOCK.aoudad.dry = 0.8; STOCK.aoudad.roam = 1.15; STOCK.nilgai.roam = 1.4; STOCK.cattle.roam = 0.12; // nilgai push through wire, cattle stay put
{ let tan = SCORED.nilgai; SCORED.nilgai = (v, ...a) => { tan(v, ...a); (v.sex !== `m` || v.age < 2) && (v.morphName = `Tan`); }; }
AFRICAN.push(`gemsbok`, `springbok`, `roan`, `cattle`); TEXAN.splice(4, 0, `fallow`); TEXAN.push(`aoudad`, `nilgai`, `cattle`);
{ let old = sellable; sellable = (R) => { let L = old(R); return PLOTS[R.plot].africa ? L : [...L, `gemsbok`, `springbok`]; }; }
{ // A cow lows now and then while you are on the place
  let up = u3.prototype.update; u3.prototype.update = function (dt) { let r = up.call(this, dt), w = this.w; if (w?.region?.key === `ranch` && (this.mooT = (this.mooT ?? 14) - dt) < 0) { this.mooT = 16 + Math.random() * 34; let q = w.animals?.filter((a) => a.g.species === `cattle` && !a.dead && Math.hypot(a.pos.x - this.p.pos.x, a.pos.z - this.p.pos.z) < 170); q?.length && w.voice(q[Math.floor(Math.random() * q.length)], `moo`); } return r; };
  let voice = ny.prototype.voice; ny.prototype.voice = function (e, x, z, size = 1) { if (e !== `moo`) return voice.call(this, e, x, z, size); if (!this.ok) return; let o = this.out(x, z, 190, 1), k = X(1 / size, 0.7, 1.4) * (0.94 + Math.random() * 0.12); this.tone(o, { t: 0, f: 128 * k, f2: 176 * k, f3: 118 * k, dur: 1.5, v: 0.5, type: `sawtooth`, form: 520, vib: 4, vf: 5 }); };
}
