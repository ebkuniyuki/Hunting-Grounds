// ---------- Colorado high country: animals, trees, land, missions ----------
// Short names (X, Z, Q, $, p0, gv...) come from the compiled game: see dev/README.md.
var RACKS = {
  whitetail: { beam: [6.5, 15.5], tines: [5, 9.2, 8.2, 5.6, 3.4], mass: [2.5, 1.75], spread: [6.5, 10.8] },
  muley: { style: `muley`, pts: [3, 4, 5], beam: [7, 17], tines: [2.4, 11.5, 9.6, 8.6, 4], mass: [2.6, 1.8], spread: [8, 15],
    table: [[0, 4], [30, 8], [75, 24], [115, 42], [145, 58], [165, 70], [180, 82], [195, 93], [215, 100]] },
  elk: { style: `elk`, pts: [5, 6, 7], beam: [12, 36], tines: [13, 13.5, 12.5, 16.5, 10.5, 6], mass: [4, 2.6], spread: [12, 26],
    table: [[0, 4], [60, 10], [160, 26], [230, 44], [280, 60], [320, 75], [350, 86], [380, 95], [410, 100]] },
};
function scoreHighCountry(v, rng, age, quality, force, meanWeight) {
  let P = RACKS[v.species], male = v.sex === `m`;
  if (v.species === `bear`) {
    v.score = X(14.2 + Q(0.5, 8, age) * 5.4 * quality + (male ? 0.9 : -0.7) + (v.weight / meanWeight - 1) * 1.6, 12, 23.2);
    v.scoreText = `${v.score.toFixed(1)}" skull`;
    v.rating = a4([[12, 5], [15, 16], [17, 34], [18.5, 52], [20, 72], [21, 86], [22.5, 100]], v.score);
    v.detail = male ? `Boar` : `Sow`;
  } else if (male) {
    v.rack = c4(rng, age, quality, force, P);
    v.score = v.rack.net;
    v.scoreText = `${v.score.toFixed(1)}" ${v.rack.nontypical ? `non-typical` : `typical`}`;
    v.rating = a4(P.table, v.score);
    let l = v.rack.L.tines.length + 1, r = v.rack.R.tines.length + 1;
    v.detail = Math.max(l, r) <= 2 ? `Spike` : `${l}x${r} ${v.species === `elk` ? `bull` : `buck`}`;
  } else {
    let m = meanWeight;
    v.score = v.weight;
    v.scoreText = `${Math.round(v.weight)} lb ${v.species === `elk` ? `cow` : `doe`}`;
    v.rating = a4([[m * 0.6, 4], [m, 16], [m * 1.35, 30]], v.weight);
    v.detail = v.species === `elk` ? `Cow` : `Doe`;
  }
}
Object.assign(c2, {
  elktan: s2({ top: 0x9a7f58, side: 0xb0946a, belly: 0x5d4934, leg: 0x4b3827, face: 0x4a3525, nose: 0x1d1512, hoof: 0x1c1612, pale: 0xdcc79f }),
  elkblond: s2({ top: 0xb59a70, side: 0xc8ae84, belly: 0x6b543c, leg: 0x57412d, face: 0x5b432f, nose: 0x1d1512, hoof: 0x1c1612, pale: 0xe8d7b4 }),
  mulegrey: s2({ top: 0x6c675b, side: 0x857d6e, belly: 0xe2dbce, leg: 0x8f7a5c, face: 0x8d8576, nose: 0x1d1917, hoof: 0x26201c, pale: 0xeeeae0 }),
  bearblack: s2({ top: 0x1d1b1b, side: 0x292625, belly: 0x2b2624, leg: 0x1f1c1b, face: 0x2a2523, nose: 0x120f0e, hoof: 0x15110f, pale: 0x8a6a48 }),
  bearchoc: s2({ top: 0x46301f, side: 0x583d28, belly: 0x4a3423, leg: 0x3a281b, face: 0x523925, nose: 0x17110e, hoof: 0x1a1410, pale: 0xa07d55 }),
  bearcinn: s2({ top: 0x80502c, side: 0x986338, belly: 0x7d5030, leg: 0x643f25, face: 0x8c5c36, nose: 0x1b1410, hoof: 0x201812, pale: 0xbd9566 }),
  bearblond: s2({ top: 0xa98858, side: 0xbd9d6c, belly: 0x9b7c50, leg: 0x7d623f, face: 0xb09061, nose: 0x201812, hoof: 0x261d15, pale: 0xd8bd8e }),
});
Object.assign(i4, {
  elk: [[`elktan`, `Tan`, 70], [`elkblond`, `Blond`, 28], [`albino`, `White`, 0.4, 3]],
  muley: [[`mulegrey`, `Grey`, 72], [`brown`, `Brown`, 25], [`piebald`, `Piebald`, 1, 1], [`melanistic`, `Melanistic`, 0.5, 2]],
  bear: [[`bearblack`, `Black`, 58], [`bearchoc`, `Chocolate`, 22], [`bearcinn`, `Cinnamon`, 17], [`bearblond`, `Blond`, 2, 1]],
});
u2.elk = (part, t, n, g) => {
  if (part === `body`) {
    let e = l2(n, t);
    if (t.z > 0.36 && t.z < 0.84) e = m0(e, n.leg, Q(0.38, 0.56, t.z) * (g.sex === `m` ? 0.95 : 0.75));
    if (t.z >= 0.84) e = t.z > 1.128 ? n.nose : m0(n.face, n.side, Q(0.98, 1.08, t.z) * 0.25);
    if (t.z < -0.46) e = m0(e, n.pale, Q(-0.46, -0.56, t.z) * Q(-0.75, -0.2, t.s));
    return e;
  }
  return part === `tail` ? n.pale : part === `ear` ? (t.c * t.side < 0 ? m0(n.pale, n.face, 0.4) : n.face)
    : t.u > 0.93 ? n.hoof : t.u < 0.2 ? m0(n.side, n.leg, t.u * 5) : n.leg;
};
u2.muley = (part, t, n, g) => {
  if (part === `tail`) return t.u > 0.8 ? [0.1, 0.09, 0.08] : n.pale;
  let e = u2.deer(part, t, n, g);
  if (part === `body` && t.z < -0.5) e = m0(e, n.pale, Q(-0.5, -0.57, t.z) * 0.9);
  if (part === `body` && t.z > 0.84 && t.z < 0.95 && t.s > 0.35) e = m0(e, [0.2, 0.17, 0.14], 0.7);
  return e;
};
u2.bear = (part, t, n) => {
  if (part === `body`) return t.z > 1.05 ? n.nose : t.z > 0.9 ? m0(n.face, n.pale, Q(0.88, 0.95, t.z) * 0.9) : m0(l2(n, t), n.top, 0.35);
  return part === `ear` ? n.top : part === `leg` ? (t.u > 0.95 ? n.hoof : n.leg) : n.side;
};
let thickNeck = (body, k) => body.map((r) => (r[0] > 0.45 && r[0] < 0.8 ? [r[0], r[1], r[2] * k, r[3] * k, r[4]] : r));
Object.assign(f2, {
  muley: { ...f2.deer, rut: 1, big: 1.09, paint: u2.muley, ear: { base: [0.052, 1.32, 0.81], tip: [0.225, 1.455, 0.775], w: 0.068 },
    tailW: [0.022, 0.024, 0.016] },
  elk: { ...f2.deer, rut: 1, big: 1.55, paint: u2.elk, body: thickNeck(f2.deer.body, 1.32), ear: { base: [0.05, 1.32, 0.81], tip: [0.17, 1.4, 0.77], w: 0.045 },
    tail: [[0, 0.88, -0.6], [0, 0.81, -0.65], [0, 0.74, -0.65]], tailW: [0.03, 0.04, 0.012] },
  bear: {
    paint: u2.bear, radial: 12, height: 0.98, big: 1.12, eye: [0.066, 0.845, 0.885, 0.0125], legX: 0.155,
    body: [
      [-0.71, 0.66, 0.04, 0.05, 0], [-0.65, 0.66, 0.17, 0.19, 0], [-0.48, 0.65, 0.25, 0.28, 0], [-0.2, 0.61, 0.265, 0.3, 0.4],
      [0.08, 0.61, 0.265, 0.31, 0.8], [0.3, 0.66, 0.25, 0.3, 1], [0.46, 0.72, 0.21, 0.26, 1.4], [0.58, 0.77, 0.175, 0.21, 2],
      [0.68, 0.805, 0.155, 0.17, 2.7], [0.78, 0.81, 0.148, 0.152, 3], [0.87, 0.785, 0.112, 0.12, 3], [0.95, 0.735, 0.066, 0.076, 3],
      [1.04, 0.71, 0.054, 0.058, 3], [1.075, 0.705, 0.03, 0.03, 3],
    ],
    joints: [[0, 0.66, -0.46], [0, 0.66, 0.26], [0, 0.73, 0.5], [0, 0.8, 0.7]],
    front: d2([0.56, 0.32], [0.3, 0.33], [0.08, 0.34], 0.115, 0.06, 0.07),
    back: d2([0.58, -0.48], [0.32, -0.53], [0.08, -0.5], 0.145, 0.062, 0.07),
    ear: { base: [0.092, 0.925, 0.72], tip: [0.132, 0.985, 0.71], w: 0.075 },
    tail: [[0, 0.69, -0.7], [0, 0.63, -0.76], [0, 0.58, -0.77]], tailW: [0.035, 0.03, 0.015],
    graze: [0.8, 0.4],
    zones: [
      [`head`, 3, 0, 0.8, 0.85, 0.125], [`neck`, 2, 0, 0.76, 0.6, 0.17], [`vital`, 1, 0, 0.58, 0.25, 0.17], [`body`, 1, 0, 0.67, 0.34, 0.25],
      [`body`, 0, 0, 0.63, 0, 0.28], [`gut`, 0, 0, 0.6, -0.24, 0.24], [`body`, 0, 0, 0.64, -0.48, 0.23], [`leg`, 7, 0.155, 0.3, 0.33, 0.09],
      [`leg`, 10, -0.155, 0.3, 0.33, 0.09], [`leg`, 13, 0.155, 0.34, -0.5, 0.11], [`leg`, 16, -0.155, 0.34, -0.5, 0.11],
    ],
  },
});
f2.deer.rut = 1;
Object.assign(gv, {
  elk: { name: `Rocky Mountain elk`, short: `Elk`, plan: `elk`, track: `hoof`, trackK: 1.5, group: [3, 5], herds: 4, difficulty: 4, value: 420, xp: 240,
    scoreUnit: `rack`, toughness: 2.1, walk: 1.5, trot: 4.6, run: 12.5, gait: `gallop`, senses: { sight: 125, hearing: 85, smell: 175, fov: 2.6 },
    nerve: 0.45, curiosity: 0.4, habitat: { woods: 0.75, brush: 0.4, pasture: 0.6 }, feeder: 0, water: 0.8, activity: mv,
    calls: { bugle: 0.85, cowcall: 0.75 }, weight: { m: [690, 85], f: [490, 45] }, noise: `bugle`,
    tip: `Bulls bugle at first and last light. Get downwind, then answer. Shoot tight behind the shoulder, they are tough.` },
  muley: { name: `Mule deer`, short: `Mule deer`, plan: `muley`, track: `hoof`, trackK: 1.1, group: [2, 4], herds: 4, difficulty: 3, value: 230, xp: 160,
    scoreUnit: `rack`, toughness: 1.15, walk: 1.2, trot: 3.8, run: 11, gait: `bound`, senses: { sight: 135, hearing: 90, smell: 140, fov: 2.7 },
    nerve: 0.55, curiosity: 0.4, habitat: { woods: 0.35, brush: 0.9, pasture: 0.55 }, feeder: 0, water: 0.4, activity: mv,
    calls: { grunt: 0.35, rattle: 0.4 }, weight: { m: [190, 28], f: [130, 14] }, noise: `snort`,
    tip: `Lives in the open sage and sees a long way. Glass first, then use the folds in the ground.` },
  bear: { name: `Black bear`, short: `Bear`, plan: `bear`, track: `paw`, trackK: 1.75, group: [1, 1], herds: 3, difficulty: 4, value: 460, xp: 260,
    scoreUnit: `skull`, toughness: 2, walk: 1.15, trot: 3.6, run: 11, gait: `gallop`, senses: { sight: 60, hearing: 85, smell: 210, fov: 2 },
    nerve: 0.6, curiosity: 0.5, habitat: { woods: 0.95, brush: 0.6, pasture: 0.25 }, feeder: 0, water: 0.7,
    activity: [0.3, 0.2, 0.2, 0.3, 0.5, 0.8, 1, 1, 0.8, 0.6, 0.4, 0.3, 0.3, 0.3, 0.4, 0.6, 0.8, 1, 1, 0.9, 0.6, 0.5, 0.4, 0.3],
    calls: { distress: 0.6 }, weight: { m: [310, 65], f: [175, 28] }, noise: null,
    tip: `The best nose in the woods and poor eyes. If the wind is wrong, back out.` },
});
// Trees
let straightTree = (rng, height, r, bark, sides) => {
  let t = new p0(), lx = rng.range(-0.25, 0.25), lz = rng.range(-0.25, 0.25);
  t.tube([{ p: [0, -0.5, 0], rx: r * 1.4 }, { p: [0, 0.2, 0], rx: r }, { p: [lx, height * 0.55, lz], rx: r * 0.62 }, { p: [lx * 1.4, height * 0.97, lz * 1.4], rx: r * 0.12 }],
    { radial: sides, sub: 1, color: bark });
  return t.build(!1);
};
Object.assign(C0, {
  spruce: { leaf: `spruce`, trunk: 0.36, cover: 2, h: 11, tree: !0, variants: 3,
    make(e, hi) {
      let h = e.range(9.5, 13.5), n = hi ? 9 : 6, c = [];
      for (let i = 0; i < n; i++) { let k = i / (n - 1); c.push([0, 1.25 + k * (h - 1.7), 0, 2.15 * (1 - k * 0.9) + 0.08, 0.72]); }
      let b = $(0x5a4636);
      return [straightTree(e, h, 0.2, ({ s }) => b.map((v) => v * (0.9 + s * 0.15)), hi ? 7 : 4), x0(c, hi ? 190 : 52, hi ? 1.25 : 2.25, e)];
    } },
  aspen: { leaf: `aspen`, trunk: 0.24, cover: 1.7, h: 9, tree: !0, variants: 3,
    make(e, hi) {
      let h = e.range(8, 11), c = [], b = $(0xd6d1bf);
      for (let i = 0; i < 5; i++) c.push([e.range(-0.7, 0.7), h * (0.52 + i * 0.105), e.range(-0.7, 0.7), 1.55 - i * 0.2, 0.95]);
      return [straightTree(e, h, 0.15, ({ y, s, c: q }) => b.map((v) => v * (i0(y * 3.1 + 9, s * 2 + q * 2 + 9, 6) > 0.66 ? 0.32 : 0.95 + s * 0.08)), hi ? 7 : 4),
        x0(c, hi ? 130 : 38, hi ? 1.05 : 1.9, e)];
    } },
  sage: { leaf: `sage`, trunk: 0, cover: 0.9, h: 0.95, variants: 2,
    make(e, hi) {
      let n = [];
      for (let t = 0; t < 3; t++) n.push([e.range(-0.45, 0.45), e.range(0.25, 0.42), e.range(-0.45, 0.45), e.range(0.42, 0.62), e.range(0.28, 0.42)]);
      return [null, x0(n, hi ? 32 : 11, hi ? 0.62 : 1.05, e)];
    } },
});
var LEAVES = {
  spruce: [560, 15, 1.7, [`#22372c`, `#2d4738`, `#385642`, `#1a2b22`, `#456450`]],
  aspen: [330, 9, 6.4, [`#d9a426`, `#e9bf3f`, `#c98c1d`, `#f0cf5c`, `#b69a35`]],
  sage: [420, 8, 2.6, [`#7f8a72`, `#97a188`, `#a9b199`, `#66715c`]],
};
Tv.texas.kinds = [`oak`, `mesquite`, `juniper`, `bush`, `pear`, `rock`];
Tv.texas.shed = `whitetail`;
Tv.texas.rares = [`whitetail`, `whitetail`, `hog`, `turkey`, `coyote`];
Tv.texas.utv = { x: 20, z: 222, yaw: 2.6 };
Tv.colorado = {
  name: `Colorado high country`, place: `Wapiti Basin, Gunnison County`, level: 2, seed: 1876, size: 720, hills: 40, freq: 0.0046, ring: 210, haze: 1.75, peaks: !0, fence: !1,
  snow: [54, 72],
  creek: { offset: 12, waves: [[64, 0.0082, 1], [22, 0.021, 2.5]] },
  ponds: [{ x: -150, z: 176, r: 24 }, { x: 156, z: -136, r: 16 }],
  roads: [
    [[8, 360], [14, 300], [28, 240], [-16, 176], [-56, 100], [-34, 20], [18, -70], [66, -160], [58, -360]],
    [[28, 240], [116, 196], [196, 130], [262, 30], [360, 6]],
  ],
  pads: [[24, 274, 24], [-206, -66, 8]],
  spawn: { x: 12, z: 272, yaw: 0 }, utv: { x: 24, z: 268, yaw: 2.7 },
  landmarks: [
    { id: `co_camp`, type: `camp`, name: `Elk camp`, x: 34, z: 284 },
    { id: `co_stand1`, type: `blind`, name: `Beaver pond stand`, x: -104, z: 150, look: [-150, 176] },
    { id: `co_stand2`, type: `blind`, name: `Wallow stand`, x: 118, z: -98, look: [156, -136] },
    { id: `co_cabin`, type: `ruin`, name: `Miner's cabin`, x: -206, z: -66 },
    { id: `co_saddle`, type: `cairn`, name: `Saddle cairn`, x: 226, z: -34 },
    { id: `co_north`, type: `cairn`, name: `North rim cairn`, x: -72, z: -246 },
  ],
  sheds: 6, shed: `elk`, rares: [`elk`, `muley`, `muley`, `bear`, `coyote`],
  species: [`elk`, `muley`, `bear`, `coyote`, `bobcat`, `rabbit`],
  kinds: [`spruce`, `aspen`, `sage`, `rock`],
  flora: {
    grove: (x, z) => (a0(x * 0.011 + 31, z * 0.011 + 77, 1876, 2) > 0.53 ? `aspen` : `spruce`), groveK: 0.52,
    lone: () => `spruce`, loneK: 0.03, shrub: `sage`, shrubK: 0.62, odd: `rock`,
  },
  palette: { grassA: [150, 140, 86], grassB: [112, 122, 72], dry: [194, 172, 110], dirt: [128, 106, 84], rock: [136, 133, 130], mud: [80, 68, 55] },
  ambience: `ranch`,
};
Object.assign(E2, { monarch: { name: `The Monarch`, species: `elk`, seed: 31877, sex: `m`, force: { quality: 1.3, age: 8.5 } } });
Object.assign(T2, {
  co_muley: { region: `colorado`, name: `High sage`, brief: `Mule deer are feeding in the open above the creek. Glass first. They will see you before you see them.`, difficulty: 2, level: 2, start: 6.5, weather: `clear`,
    goals: [{ type: `harvest`, species: `muley`, count: 1, text: `Harvest a mule deer` }], pay: 480, xp: 340 },
  co_cow: { region: `colorado`, name: `Freezer tag`, brief: `One cow elk for the winter. Not a bull. Check for antlers before you touch the trigger.`, difficulty: 2, level: 2, start: 16.8,
    goals: [{ type: `harvest`, species: `elk`, sex: `f`, count: 1, text: `Harvest a cow elk` }], pay: 700, xp: 420 },
  co_bugle: { region: `colorado`, name: `First bugle`, brief: `The bulls are fired up in the timber. Follow the sound, keep the wind right and take one.`, difficulty: 3, level: 3, start: 6.3, weather: `clear`,
    goals: [{ type: `harvest`, species: `elk`, sex: `m`, count: 1, text: `Harvest a bull elk` }], pay: 1200, xp: 700 },
  co_bear: { region: `colorado`, name: `Berry patch`, brief: `A bear has been tearing up the camp. Read its sign, then find it.`, difficulty: 3, level: 3, start: 17.4,
    goals: [{ type: `signs`, species: `bear`, count: 3, text: `Examine bear sign` }, { type: `harvest`, species: `bear`, count: 1, text: `Harvest a black bear` }], pay: 1100, xp: 680 },
  co_long: { region: `colorado`, name: `Across the basin`, brief: `One long, careful shot. Get prone, get steady, check the wind. Loaner .308 with a 4-16x scope included.`, difficulty: 4, level: 4, start: 7, weather: `clear`, lend: `bolt308`, lendScope: `scope416`,
    goals: [{ type: `harvest`, any: [`elk`, `muley`], minDist: 220, count: 1, weapon: `rifle`, text: `Harvest an elk or mule deer past 220 yards` }], pay: 1900, xp: 1050 },
  co_bow: { region: `colorado`, name: `Bow bull`, brief: `Elk with a bow. Call it in, let it turn, make it count. Loaner bow included.`, difficulty: 5, level: 5, start: 6.4, lend: `recurve`,
    goals: [{ type: `harvest`, species: `elk`, count: 1, weapon: `bow`, text: `Harvest an elk with a bow` }], pay: 2600, xp: 1500 },
  co_royal: { region: `colorado`, name: `Royal`, brief: `The magazine is back, and this time it wants a bull. Rating 72 or better.`, difficulty: 4, level: 6, start: 16.6,
    goals: [{ type: `harvest`, species: `elk`, sex: `m`, minRating: 72, count: 1, text: `Bull elk rated 72 or higher` }], pay: 3400, xp: 1900 },
  co_monarch: { region: `colorado`, name: `The Monarch`, brief: `Everyone in the valley has heard him. He never bugles twice from the same place.`, difficulty: 5, level: 7, rep: 80, start: 6.2, legend: `monarch`,
    goals: [{ type: `harvest`, species: `elk`, legend: `monarch`, count: 1, text: `Find and harvest The Monarch` }], pay: 7500, xp: 4200 },
});
