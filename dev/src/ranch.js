// ---------- Build Your Own Ranch: exotics, land, time, breeding, building, planner ----------
// Everything the player owns is in save.ranch. ranchRegion() turns it into a map the engine can load.
var DAY_STEP = 14, RANCH_LEVEL = 4;

// ----- Exotic species -----
Object.assign(RACKS, {
  axis: { style: `axis`, pts: [3, 3, 3], beam: [8, 22], tines: [8, 8.5], mass: [2.6, 1.6], spread: [8, 15],
    table: [[0, 4], [12, 12], [20, 28], [26, 48], [30, 66], [33, 80], [36, 93], [39, 100]] },
});
var HORNS = {
  oryx: { both: !0, len: (a, q) => 5 + 33 * Q(0.2, 4, a) * q, table: [[0, 4], [15, 12], [25, 28], [32, 46], [37, 64], [41, 80], [45, 93], [50, 100]] },
  blackbuck: { len: (a, q) => 3 + 16.5 * Q(0.4, 4, a) * q, table: [[0, 4], [8, 14], [13, 30], [17, 50], [20, 68], [22, 82], [24, 93], [27, 100]] },
};
function scoreExotic(v, rng, age, quality, force, mean) {
  let male = v.sex === `m`, H = HORNS[v.species];
  if (v.species === `axis` && male) {
    v.rack = c4(rng, age, quality, force, RACKS.axis);
    v.score = (v.rack.L.beam + v.rack.R.beam) / 2;
    v.scoreText = `${v.score.toFixed(1)}" beams`;
    v.rating = a4(RACKS.axis.table, v.score);
  } else if (H && (male || H.both)) {
    v.horn = H.len(age, quality) * X(rng.normal(1, 0.03), 0.9, 1.1);
    v.score = v.horn;
    v.scoreText = `${v.score.toFixed(1)}" horns`;
    v.rating = a4(H.table, v.score);
  } else {
    v.score = v.weight;
    v.scoreText = `${Math.round(v.weight)} lb`;
    v.rating = a4([[mean * 0.6, 4], [mean, 16], [mean * 1.35, 30]], v.weight);
  }
  v.morphName = coatName(v);
  v.detail = { axis: [`Buck`, `Doe`], blackbuck: [`Buck`, `Doe`], oryx: [`Bull`, `Cow`] }[v.species][male ? 0 : 1];
}
var SCORED = { axis: scoreExotic, blackbuck: scoreExotic, oryx: scoreExotic };
function youngster(v) {
  v.rack = null; v.horn = 0; v.score = v.weight; v.scoreText = `${Math.round(v.weight)} lb`; v.rating = 5;
  v.detail = YOUNG[v.species] || (v.species === `oryx` ? `Calf` : `Fawn`);
}
function hornTubes(b, g, big) {
  let k = m2 / big, L = g.horn * k, dark = ({ u, s }) => m0([0.2, 0.17, 0.14], [0.07, 0.06, 0.06], X(u * 1.4)).map((e) => e * (Math.sin(u * 70) > 0.1 ? 1.25 : 0.85));
  for (let s of [1, -1]) {
    let pts = [];
    if (g.species === `oryx`) {
      let y = 1.31, z = 0.835, n = 12;
      for (let i = 0; i <= n; i++) {
        let t = i / n, th = 0.75 + t * 0.95;
        pts.push({ p: [s * (0.026 + t * 0.075), y, z], rx: 0.0165 * (1 - t * 0.8) + 0.002 });
        y += (Math.cos(th) * L) / n; z -= (Math.sin(th) * L) / n;
      }
    } else {
      let n = 28;
      for (let i = 0; i <= n; i++) {
        let t = i / n, a = t * 6.283 * 3 * s, r = 0.03 * (1 - t * 0.55) * Q(0, 0.08, t);
        pts.push({ p: [s * (0.03 + t * L * 0.42) + Math.cos(a) * r, 1.315 + t * L * 0.88, 0.83 - t * L * 0.3 + Math.sin(a) * r], rx: 0.0145 * (1 - t * 0.78) + 0.0015 });
      }
    }
    b.tube(pts, { radial: 6, sub: 1, color: dark, bones: [3], ref: [0.2, 0.1, 1] });
  }
}
Object.assign(c2, {
  axisred: s2({ top: 0x7d4a27, side: 0x9c6235, belly: 0xe9dfcd, leg: 0xa9764a, face: 0x86583a, nose: 0x1d1917, hoof: 0x26201c, pale: 0xf3ecdd }),
  bbuck: s2({ top: 0x2a1f1a, side: 0x33261f, belly: 0xf1ebdf, leg: 0x3a2b22, face: 0x2c211b, nose: 0x15110f, hoof: 0x1c1815, pale: 0xf4efe5 }),
  bbdoe: s2({ top: 0xa87b4d, side: 0xba9062, belly: 0xf1ebdf, leg: 0xb98f63, face: 0xa87c52, nose: 0x1d1917, hoof: 0x26201c, pale: 0xf4efe5 }),
  oryxw: s2({ top: 0xe6dccb, side: 0xece4d6, belly: 0xf3eee4, leg: 0xe0cdb2, face: 0xe9dfce, nose: 0x2a221e, hoof: 0x2a231e, pale: 0x9c5a33 }),
});
Object.assign(i4, {
  axis: [[`axisred`, `Spotted red`, 100], [`albino`, `White`, 0.2, 2]],
  blackbuck: [[`bbuck`, `Black and white`, 100], [`albino`, `White`, 0.2, 2]],
  oryx: [[`oryxw`, `White and rust`, 100]],
});
u2.axis = (part, t, n, g) => {
  let e = u2.deer(part, t, n, g);
  return part === `body` && t.s > 0.88 && t.z < 0.8 ? e.map((v) => v * 0.6) : e;
};
// Spots are drawn in the coat shader, because the body mesh is too coarse to paint them.
let spotted = h2.clone();
spotted.onBeforeCompile = (e, r) => {
  h2.onBeforeCompile(e, r);
  e.fragmentShader = e.fragmentShader.replace(`float fd=1.`, `
    vec2 sq=vec2(vRest.z,vRest.y+vRest.z*.12)*vec2(15.,17.); sq.x+=mod(floor(sq.y),2.)*.5; vec2 sc=floor(sq), sj=vec2(hh(vec3(sc,2.)),hh(vec3(sc,5.)));
    float sd=length(fract(sq)-.5-(sj-.5)*.34), sw=fwidth(sd)*.7+.03;
    float sm=(1.-smoothstep(.23-sw,.23+sw,sd))*smoothstep(.6,.66,vRest.y)*(1.-smoothstep(.62,.72,vRest.z))*smoothstep(-.6,-.55,vRest.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.79,.68),sm*.85);
float fd=1.`);
};
spotted.customProgramCacheKey = () => `spotted`;
var coatMat = (g) => (g.morph !== `albino` && (g.species === `axis` || (g.species === `whitetail` && g.age < 0.35)) ? spotted : h2);
var coatName = (v) => (v.morph === `albino` ? 0 : v.species === `blackbuck` && (v.sex !== `m` || v.age < 1.4) ? `Tan and white` : v.species === `oryx` && v.age < 0.4 ? `Plain tan` : 0) || v.morphName;
u2.blackbuck = (part, t, n, g) => {
  let old = g.sex === `m` ? Q(0.9, 2.6, g.age) : 0;
  if (g.morph !== `albino`) n = g.sex === `m` ? Object.fromEntries(Object.keys(n).map((k) => [k, m0(c2.bbdoe[k], n[k], old)])) : c2.bbdoe;
  if (part === `body`) {
    let e = t.s < -0.32 && t.z < 0.62 ? n.pale : n.side;
    if (t.s > 0.75) e = n.top;
    if (t.z > 0.84) e = t.z > 1.128 ? n.nose : t.z < 0.96 && Math.abs(t.c) > 0.45 && t.s > -0.4 ? n.pale : t.s < -0.4 ? n.pale : n.face;
    return t.z < -0.56 && Math.abs(t.c) < 0.6 ? n.pale : e;
  }
  return part === `tail` ? (t.s > 0 ? n.top : n.pale) : part === `ear` ? (t.c * t.side < 0 ? n.pale : n.face) : t.u > 0.93 ? n.hoof : m0(n.leg, n.pale, t.inner > 0.15 ? 0.95 : 0);
};
u2.oryx = (part, t, n, g) => {
  let rust = n.pale, young = Q(0.7, 0.2, g.age);
  if (part === `body`) {
    let e = l2(n, t);
    if (t.z > 0.12 && t.z < 0.86) e = m0(e, rust, Q(0.2, 0.5, t.z) * (t.s < 0.7 ? 0.92 : 0.7));
    if (t.z >= 0.84) e = t.z > 1.128 ? n.nose : t.s > 0.45 && t.z > 0.88 && t.z < 1.08 ? m0(n.face, rust, 0.8) : Math.abs(t.c) > 0.55 && t.z < 1 ? m0(n.face, rust, 0.6) : n.face;
    return m0(e, [0.72, 0.52, 0.34], young * 0.8);
  }
  return part === `tail` ? (t.u > 0.5 ? [0.17, 0.12, 0.09] : n.side) : part === `ear` ? n.face : t.u > 0.93 ? n.hoof : t.u < 0.3 ? m0(n.leg, rust, 0.35) : n.leg;
};
let bulk = (body, kx, ky, neck) => body.map((r) => { let k = r[0] < 0.45 ? 1 : r[0] < 0.8 ? neck : 0; return k ? [r[0], r[1], r[2] * kx * k, r[3] * ky * k, r[4]] : r; });
Object.assign(f2, {
  axis: { ...f2.deer, rut: 1, big: 1.08, radial: 16, paint: u2.axis, tail: [[0, 0.87, -0.61], [0, 0.72, -0.68], [0, 0.55, -0.68]], tailW: [0.028, 0.034, 0.012] },
  blackbuck: { ...f2.deer, rut: 1, big: 0.86, paint: u2.blackbuck, tail: [[0, 0.87, -0.61], [0, 0.79, -0.66], [0, 0.71, -0.66]], tailW: [0.024, 0.026, 0.01] },
  oryx: { ...f2.deer, big: 1.2, paint: u2.oryx, body: bulk(f2.deer.body, 1.2, 1.17, 1.24),
    front: d2([0.74, 0.33], [0.42, 0.335], [0.1, 0.335], 0.075, 0.0265, 0.034), back: d2([0.78, -0.42], [0.46, -0.53], [0.1, -0.5], 0.1, 0.0275, 0.034),
    ear: { base: [0.056, 1.3, 0.8], tip: [0.185, 1.33, 0.77], w: 0.044 }, tail: [[0, 0.88, -0.62], [0, 0.66, -0.7], [0, 0.4, -0.68]], tailW: [0.022, 0.02, 0.05] },
});
let huntable = { group: [2, 4], herds: 0, trackK: 1, toughness: 1, feeder: 0.9 };
Object.assign(gv, {
  axis: { ...huntable, name: `Axis deer`, short: `Axis`, plan: `axis`, track: `hoof`, difficulty: 3, value: 210, xp: 140, scoreUnit: `beam`, toughness: 1.15, walk: 1.2, trot: 3.8, run: 12, gait: `gallop`,
    senses: { sight: 120, hearing: 80, smell: 135, fov: 2.7 }, nerve: 0.45, curiosity: 0.35, habitat: { woods: 0.5, brush: 0.3, pasture: 0.8 }, water: 0.8, activity: mv, calls: { grunt: 0.25 },
    weight: { m: [165, 15], f: [105, 10] }, noise: `snort`, tip: `Feeds in the open near water and beds in shade. Bucks can be in hard antler any month.` },
  blackbuck: { ...huntable, name: `Blackbuck antelope`, short: `Blackbuck`, plan: `blackbuck`, track: `hoof`, trackK: 0.85, difficulty: 4, value: 240, xp: 160, scoreUnit: `horn`, toughness: 0.8, walk: 1.2, trot: 4.2, run: 14.5, gait: `bound`,
    senses: { sight: 165, hearing: 60, smell: 70, fov: 2.8 }, nerve: 0.4, curiosity: 0.4, habitat: { woods: 0.05, brush: 0.1, pasture: 1.2 }, water: 0.4, activity: mv.map((e) => Math.min(1, e + 0.25)), calls: {},
    weight: { m: [88, 8], f: [68, 6] }, noise: null, tip: `Lives by its eyes in open grass. Hunt the folds in the ground or wait in a blind.` },
  oryx: { ...huntable, name: `Scimitar-horned oryx`, short: `Oryx`, plan: `oryx`, track: `hoof`, trackK: 1.35, difficulty: 4, value: 520, xp: 260, scoreUnit: `horn`, toughness: 2, walk: 1.3, trot: 4, run: 12, gait: `gallop`,
    senses: { sight: 130, hearing: 75, smell: 120, fov: 2.7 }, nerve: 0.6, curiosity: 0.4, habitat: { woods: 0.1, brush: 0.2, pasture: 1.1 }, water: 0.4, activity: mv.map((e) => Math.min(1, e + 0.2)), calls: {},
    weight: { m: [385, 32], f: [310, 25] }, noise: null, tip: `Both bulls and cows carry horns. Tough animals, so wait for a clean shot tight to the shoulder.` },
});

// ----- What an animal needs, costs and does -----
var STOCK = {
  whitetail: { price: { m: 750, f: 350 }, au: 0.17, gest: 200, mature: 1.4, life: 10.5, twins: 0.45, season: [300, 350], open: 0.45, home: `mixed brush and woods`, fact: `Breeds in November, fawns in early summer.`, young: `fawn`, rare: [`piebald`, `melanistic`, `albino`] },
  axis: { price: { m: 1300, f: 700 }, au: 0.2, gest: 230, mature: 1.2, life: 12, twins: 0.02, open: 0.62, home: `grass with shade close by`, fact: `Breeds any time of year.`, young: `fawn`, rare: [`albino`] },
  blackbuck: { price: { m: 1400, f: 750 }, au: 0.13, gest: 180, mature: 1.3, life: 12, twins: 0, open: 0.85, home: `short, open grass`, fact: `Breeds any time of year.`, young: `fawn`, rare: [`albino`] },
  oryx: { price: { m: 2900, f: 2500 }, au: 0.55, gest: 255, mature: 2, life: 17, twins: 0, open: 0.8, home: `open grass, handles dry land`, fact: `Carries a calf about eight and a half months.`, young: `calf`, rare: [] },
};
var PLOTS = {
  dryfork: { name: `Dry Fork`, county: `Coke County`, price: 5000, seed: 5113, size: 440, hills: 11, wood: 0.02, brushy: 0.1, note: `Cheap and close. Thick brush and no water at all, so plan on a pond or a trough.` },
  cedarbend: { name: `Cedar Bend`, county: `Kimble County`, price: 9500, seed: 2207, size: 500, hills: 14, wood: 0.03, brushy: 0, creek: { offset: -8, waves: [[34, 0.0125, 0.6], [13, 0.033, 2]] }, note: `A creek runs the whole width. Good water and cover, but half the land needs a bridge.` },
  blackland: { name: `Blackland Flats`, county: `Tom Green County`, price: 14000, seed: 7741, size: 560, hills: 6, wood: -0.13, brushy: -0.1, ponds: [{ x: 96, z: -70, r: 19 }], note: `Open grass and one stock pond. Made for blackbuck and oryx, but short on cover.` },
  breaks: { name: `Llano Breaks`, county: `Llano County`, price: 24000, seed: 9182, size: 640, hills: 23, wood: 0.01, brushy: 0.02, creek: { offset: 24, waves: [[48, 0.0102, 2.2], [17, 0.027, 0.4]] }, ponds: [{ x: -170, z: -150, r: 20 }, { x: 150, z: 172, r: 16 }], note: `Hills, a creek and two ponds. Room for everything, and the hardest ground to build on.` },
};
var MONTHS = [`January`, `February`, `March`, `April`, `May`, `June`, `July`, `August`, `September`, `October`, `November`, `December`], MLEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
var ranchDoy = (day) => (day + 273) % 365;
var ranchDate = (day) => { let d = ranchDoy(day), m = 0; for (; d >= MLEN[m]; m++) d -= MLEN[m]; return `${MONTHS[m]} ${d + 1}, year ${1 + Math.floor((day + 273) / 365)}`; };
var acres = (p) => Math.round((p.size - 48) ** 2 / 4047);
var weeks = (d) => { let w = Math.max(1, Math.round(d / 7)); return w > 16 ? `${Math.round(d / 30.4)} months` : `${w} week${w > 1 ? `s` : ``}`; };

// ----- Things to build. days = how long it takes -----
var BUILDS = {
  clear: { cat: `land`, name: `Clear brush`, shape: `circle`, sizes: [[`Small`, 15, 180], [`Medium`, 25, 420], [`Large`, 38, 900]], days: 14, desc: `Takes out every tree and bush in the circle and leaves open grass.` },
  lane: { cat: `land`, name: `Shooting lane`, shape: `line`, w: 8, per: 4, max: 150, days: 14, desc: `A straight cut through cover, so a blind can see what is coming.` },
  plot: { cat: `land`, name: `Food plot`, shape: `circle`, sizes: [[`Small`, 12, 450], [`Medium`, 18, 850], [`Large`, 26, 1600]], days: 28, desc: `Planted green. Feeds more animals and pulls them in at first and last light.` },
  pond: { cat: `water`, name: `Pond`, shape: `circle`, sizes: [[`Small`, 13, 2200], [`Medium`, 19, 4200], [`Large`, 26, 7500]], days: 42, desc: `Dug and dammed. Water for the whole herd.` },
  road: { cat: `land`, name: `Ranch road`, shape: `path`, w: 6, per: 5, days: 14, desc: `Graded dirt. The side-by-side is fastest here. Tap up to 8 points.` },
  trail: { cat: `land`, name: `Trail`, shape: `path`, w: 4.6, per: 1.8, days: 14, desc: `A mowed path wide enough to drive. Tap up to 8 points.` },
  ford: { cat: `bridge`, name: `Low-water crossing`, shape: `bridge`, w: 4.2, per: 45, base: 250, max: 26, days: 14, desc: `A concrete slab just under the water. Cheap, wet and loud.` },
  timber: { cat: `bridge`, name: `Timber bridge`, shape: `bridge`, w: 3.4, per: 85, base: 400, max: 20, rise: 0.25, rail: 1, days: 28, desc: `Planks on cedar posts, with rails.` },
  steel: { cat: `bridge`, name: `Pipe steel bridge`, shape: `bridge`, w: 3.8, per: 170, base: 900, max: 36, rise: 0.35, rail: 1, days: 28, desc: `Welded pipe and a grated deck. The longest reach.` },
  stone: { cat: `bridge`, name: `Limestone arch`, shape: `bridge`, w: 4.4, per: 290, base: 1500, max: 26, rise: 0.8, rail: 1, days: 42, desc: `Cut limestone with low walls. Built to outlast you.` },
  xlow: { cat: `fence`, name: `Barbed cross fence`, shape: `path`, fence: 1, w: 1.2, per: 4, max: 700, days: 14, desc: `Stops the side-by-side. You and the deer can still cross it. Tap a corner for each turn.` },
  xhigh: { cat: `fence`, name: `High cross fence`, shape: `path`, fence: 1, w: 1.2, per: 13, max: 700, days: 28, high: 1, desc: `Eight feet of net wire. Stops everything, so leave a gate. Tap a corner for each turn.` },
  gate: { cat: `fence`, name: `Pipe gate`, shape: `spot`, price: 350, days: 14, snap: 1, r: 3, desc: `Swings open as you drive up and shuts behind you, so nothing gets out. Goes on a cross fence.` },
  entrance: { cat: `fence`, name: `Pipe entrance`, shape: `spot`, price: 900, days: 14, turn: 1, r: 5, desc: `Tall pipe posts and a sign with your ranch name.` },
  stonegate: { cat: `fence`, name: `Limestone entrance`, shape: `spot`, price: 2800, days: 28, turn: 1, r: 5, desc: `Stone columns, a cedar beam and your ranch name.` },
  feeder: { cat: `hunt`, name: `Spin feeder`, shape: `spot`, price: 300, days: 14, r: 4, feed: { lb: 300, use: 75, food: 0.4, per: 0.16 }, desc: `Brings animals in on a schedule and helps carry the herd.` },
  trough: { cat: `water`, drink: 1, name: `Water trough`, shape: `spot`, price: 250, days: 14, turn: 1, r: 3, desc: `Water anywhere. Animals will make a habit of it.` },
  ground: { cat: `hunt`, name: `Ground blind`, shape: `spot`, price: 220, days: 14, turn: 1, r: 3, blind: 1, hide: 0.42, desc: `Brushed in at eye level. Cheap, but they can still smell you.` },
  ladder: { cat: `hunt`, name: `Elevated blind`, shape: `spot`, price: 650, days: 14, turn: 1, r: 3, blind: 1, hide: 0.3, type: `blind`, desc: `The classic, about eight feet up.` },
  box: { cat: `hunt`, name: `Box blind`, shape: `spot`, price: 1200, days: 14, turn: 1, r: 3, blind: 1, hide: 0.22, desc: `Insulated walls and small windows. Hides sound, scent and fidgeting.` },
  tower: { cat: `hunt`, name: `Tower blind`, shape: `spot`, price: 2600, days: 28, turn: 1, r: 4, blind: 1, hide: 0.16, desc: `Fifteen feet up. Sees over the brush and carries your scent over their heads.` },
};
var FENCES = { none: { name: `Old broken fence`, per: 0, leave: 0.05 }, low: { name: `Low fence`, per: 1.5, days: 28, leave: 0.022 }, high: { name: `High fence`, per: 7, days: 42, leave: 0 } };
var CATS = { land: `Land`, water: `Water`, bridge: `Bridges`, fence: `Fences`, hunt: `Hunting` };
// How many animals and projects a place can hold grows with its size
var herdMax = (R) => Math.round(X(acres(PLOTS[R.plot]) * 0.5, 36, 72)), itemMax = (R) => Math.round(X(acres(PLOTS[R.plot]) * 1.3, 90, 200));
var isShape = (...s) => Object.keys(BUILDS).filter((k) => s.includes(BUILDS[k].shape));
// A building that has fallen apart does nothing until it is fixed. Anything without a condition is new.
var working = (e) => (e.w ?? 1) > 0.3;
var perimeter = (R) => 4 * (PLOTS[R.plot].size - 48);
var segLen = (p) => p.slice(1).reduce((s, e, i) => s + Math.hypot(e[0] - p[i][0], e[1] - p[i][1]), 0);
function buildCost(it, span) {
  let b = BUILDS[it.t];
  return Math.round(b.shape === `circle` ? b.sizes[it.size][2] : b.shape === `spot` ? b.price : b.shape === `bridge` ? b.base + b.per * (span?.L || 0) : segLen(it.pts) * b.per);
}

// ----- Bridges: find both banks from one point and a direction -----
function spanAt(T, x, z, ang, max = 36) {
  let sx = Math.sin(ang), sz = Math.cos(ang), h0 = T.heightAt(x, z), d0_ = T.waterDepth(x, z), top = d0_ > 0 ? h0 + d0_ : null;
  let go = (k) => {
    for (let s = 1; s <= max; s += 0.4) {
      let px = x + sx * s * k, pz = z + sz * s * k, h = T.heightAt(px, pz);
      if (T.waterDepth(px, pz) > 0 || T.waterDepth(px + sx * k, pz + sz * k) > 0) continue;
      let next = T.heightAt(px + sx * 2 * k, pz + sz * 2 * k);
      if (top !== null ? h >= top + 0.5 || next < h + 0.03 : h > h0 + 1.2 || (s > 3 && next < h + 0.05)) return s + 0.9;
    }
    return null;
  };
  let a = go(-1), b = go(1);
  if (a === null || b === null || a + b > max + 3) return null;
  let r = { x1: x - sx * a, z1: z - sz * a, x2: x + sx * b, z2: z + sz * b, L: a + b, top, dip: 0 };
  r.dip = (T.heightAt(r.x1, r.z1) + T.heightAt(r.x2, r.z2)) / 2 - h0;
  return r;
}
function bridgeAngle(T, x, z) {
  if (T.creekDist(x, z) < 14) return Math.atan2(-(T.creekZ(x + 1) - T.creekZ(x - 1)) / 2, 1);
  return Math.atan2(T.heightAt(x + 2, z) - T.heightAt(x - 2, z), T.heightAt(x, z + 2) - T.heightAt(x, z - 2));
}

// ----- The map the engine loads -----
var ranchRegion = (R) => {
  let P = PLOTS[R.plot], done = R.items.filter((e) => e.ready <= R.day), of = (...t) => done.filter((e) => t.includes(e.t)), h = P.size / 2, cz = h - 62;
  let clears = [{ x: 16, z: cz + 4, r: 24 }];
  for (let e of of(`clear`)) clears.push({ x: e.x, z: e.z, r: BUILDS.clear.sizes[e.size][1] });
  let bare = [];
  for (let e of done.filter((q) => BUILDS[q.t].cut || q.t === `lane` || q.t === `trail`)) for (let i = 1; i < e.pts.length; i++) clears.push({ x: e.pts[i - 1][0], z: e.pts[i - 1][1], x2: e.pts[i][0], z2: e.pts[i][1], r: BUILDS[e.t].w / 2 + 0.8 });
  let fenced = done.filter((e) => BUILDS[e.t].fence); for (let e of fenced) for (let i = 1; i < e.pts.length; i++) clears.push({ x: e.pts[i - 1][0], z: e.pts[i - 1][1], x2: e.pts[i][0], z2: e.pts[i][1], r: 2 });
  for (let [x, z, r] of R.cut || []) clears.push({ x, z, r });
  let bridges = done.filter((e) => BUILDS[e.t].shape === `bridge` && e.span).map((e) => ({ ...e, ...e.span, w: BUILDS[e.t].w }));
  for (let e of bridges) { let k = 5 / e.L, dx = (e.x2 - e.x1) * k, dz = (e.z2 - e.z1) * k; clears.push({ x: e.x1 - dx, z: e.z1 - dz, x2: e.x2 + dx, z2: e.z2 + dz, r: e.w / 2 + 1.6 }); bare.push(e); }
  let marks = done.filter((e) => BUILDS[e.t].shape === `spot`).map((e) => ({ id: `r${e.id}`, type: BUILDS[e.t].type || e.t, build: BUILDS[e.t].look, name: e.nm || BUILDS[e.t].name, x: e.x, z: e.z, face: e.a || 0, hide: BUILDS[e.t].hide, item: e, it: e.t, pal: e.pal, empty: !!BUILDS[e.t].feed && !(e.fill ?? 1) }));
  return {
    key: `ranch`, ranch: R, name: R.name, place: `${R.name}, ${P.county}`, seed: P.seed, size: P.size, hills: P.hills, freq: 0.0068, woodBias: P.wood, brushBias: P.brushy,
    creek: P.creek || { offset: 5000, waves: [] },
    ponds: [...(P.ponds || []), ...of(`pond`).map((e) => ({ x: e.x, z: e.z, r: BUILDS.pond.sizes[e.size][1] }))],
    roads: [[[4, h + 20], [6, h - 34], [4, cz - 6]], ...of(`road`).map((e) => e.pts)],
    pads: [[16, cz + 4, 17]], spawn: { x: 6, z: cz - 6, yaw: 0 }, utv: { x: 11, z: cz - 5, yaw: 3 },
    landmarks: [{ id: `r_camp`, type: `camp`, ...(P.africa ? { build: `safaricamp` } : {}), name: `Camp`, x: 22, z: cz + 8 }, ...marks],
    clears, plots: of(`plot`).map((e) => ({ x: e.x, z: e.z, r: BUILDS.plot.sizes[e.size][1] })), bridges, bare,
    fences: fenced.flatMap((e) => e.pts.slice(1).map((b, i) => ({ a: e.pts[i], b, kind: BUILDS[e.t].kind || (BUILDS[e.t].high ? `high` : `low`), high: !!BUILDS[e.t].high && working(e), t: e.t, down: !working(e) }))), gates: done.filter((e) => BUILDS[e.t].snap === 1), sites: R.items.filter((e) => e.ready > R.day),
    fence: !1, edge: R.fence, sheds: 0, shed: `whitetail`, rares: [], species: [`hog`, `coyote`, `turkey`, `rabbit`], kinds: Tv.texas.kinds, palette: Tv.texas.palette,
    cellSeed: 1, noLanes: 1, ambience: `ranch`, menuAt: { x: 0, z: cz - 40, r: 20, level: -99 },
  };
}
var regionOf = (save) => (save.region === `ranch` && save.ranch ? ranchRegion(save.ranch) : Tv[save.region] || Tv.texas);
var regionKey = (r) => r.key || Object.keys(Tv).find((k) => Tv[k] === r);
Object.assign(d0.prototype, {
  // 1 = leave the plants alone, 0 = cleared
  keep(x, z) {
    let k = 1, R = this.region;
    for (let c of R.clears) {
      let ex = x - c.x, ez = z - c.z;
      if (c.x2 !== void 0) { let dx = c.x2 - c.x, dz = c.z2 - c.z, t = X((ex * dx + ez * dz) / (dx * dx + dz * dz || 1)); ex -= dx * t; ez -= dz * t; }
      let d = ex * ex + ez * ez, r = c.r;
      if (d < r * r) k = Math.min(k, Q(r * 0.86, r, Math.sqrt(d)));
    }
    for (let c of R.plots) { let d = Math.hypot(x - c.x, z - c.z); d < c.r + 1 && (k = Math.min(k, Q(c.r * 0.95, c.r + 1, d))); }
    return k;
  },
});

// ----- New herds and the market -----
var ranchRng = () => new n0((Math.random() * 2 ** 31) | 0);
var newAnimal = (R, r, s, x, age, q = 1) => ({
  id: ++R.next, s, x, b: Math.round(R.day - age * 365), seed: r.int(1, 2e9), h: 0.9, open: 0,
  g: { a: +X(r.normal(q, 0.1), 0.7, 1.4).toFixed(3), b: +X(r.normal(1, 0.09), 0.75, 1.3).toFixed(3), c: [0, 0].map(() => (STOCK[s].rare.length && r.chance(0.05) ? r.pick(STOCK[s].rare) : `n`)) },
});
function aniName(a, low) { let t = gv[a.s].short; return a.nm ? `${a.nm} (#${a.id})` : `${low ? t.toLowerCase() : t} #${a.id}`; }
// How two animals are related, in words, or nothing. Close family means weaker young.
function kinOf(a, b) { return b.id === a.sire || a.id === b.sire ? `father and daughter` : a.id === b.dam || b.id === a.dam ? `mother and son` : a.dam && a.dam === b.dam ? (a.sire && a.sire === b.sire ? `brother and sister` : `same mother`) : a.sire && a.sire === b.sire ? `same father` : ``; }
var ageOf = (R, a) => Math.max(0.05, (R.day - a.b) / 365);
function genome(R, a) {
  let age = ageOf(R, a), rare = a.g.c[0] !== `n` && a.g.c[0] === a.g.c[1] ? a.g.c[0] : null;
  let common = i4[a.s].filter((e) => !e[3]), k = 0, roll = (a.seed % 1000) / 1000 * common.reduce((s, e) => s + e[2], 0);
  for (; k < common.length - 1 && (roll -= common[k][2]) > 0; k++);
  let g = l4(a.s, a.seed, { sex: a.x, age: age < 1 ? +age.toFixed(2) : +age.toFixed(1), quality: a.g.a + (a.n || 0), body: a.g.b, morph: rare || common[k][0] });
  g.rid = a.id;
  return g;
}
function worth(R, a, g = genome(R, a)) {
  let p = STOCK[a.s].price[a.x], young = ageOf(R, a) < 0.7;
  let k = young ? 0.5 : a.x === `m` || a.s === `oryx` ? 0.6 + (g.rating / 100) ** 1.4 * 2.4 : 0.85 + (a.g.a - 1) * 1.6;
  return Math.max(60, Math.round((p * k * (0.4 + 0.6 * a.h) * (g.rare ? 2 : 1) * ribbonWorth(a)) / 10) * 10);
}
function stockMarket(R) {
  let r = ranchRng(); R.market = [];
  for (let s of sellable(R)) for (let [x, q] of [[`f`, 1], [`f`, 1.04], [`m`, 1], [`m`, r.chance(0.6) ? 1.16 : 1]]) {
    let a = newAnimal(R, r, s, x, r.range(STOCK[s].mature + 0.1, x === `m` ? 5.5 : 4), q); a.h = 0.95; R.market.push(a);
  }
}
var buyLand = (save, plot) => {
  let P = PLOTS[plot], r = ranchRng();
  if (!P || save.ranch || save.money < P.price) return !1;
  save.money -= P.price;
  let R = (save.ranch = { v: 1, plot, name: landName(P), day: 0, next: 0, fence: `none`, items: [], animals: [], log: [], market: [], paid: P.price, best: 0 });
  for (let i = 0; i < 7; i++) R.animals.push(newAnimal(R, r, P.local || `whitetail`, i < 3 ? `m` : `f`, r.range(0.6, 5.5), 0.96));
  stockMarket(R); note(R, `You bought ${acres(P)} acres in ${P.county}. Seven ${P.local || `whitetail`} already live here.`);
  return !0;
}
var note = (R, text, kind = ``) => { R.log.unshift({ day: R.day, text, kind }); R.log.length > 40 && (R.log.length = 40); };

// ----- Land health: food, water and how well the ground suits each animal -----
var landCache = {};
function planLand(R) {
  let key = R.plot + R.day + JSON.stringify(R.items.map((e) => [e.id, e.ready <= R.day]));
  if (landCache.key === key) return landCache;
  let T = new d0(ranchRegion(R), !0), wood = 0, n = 0;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { n++; wood += Math.max(T.woods((i / 23 - 0.5) * T.bound * 2, (j / 23 - 0.5) * T.bound * 2), 0.6 * T.brush((i / 23 - 0.5) * T.bound * 2, (j / 23 - 0.5) * T.bound * 2)); }
  return (landCache = { key, T, open: 1 - wood / n });
}
function landReport(R) {
  let { T, open } = planLand(R), P = PLOTS[R.plot], has = (t) => R.items.filter((e) => e.t === t && e.ready <= R.day);
  let cap = acres(P) * 0.045 * (0.72 + open * 0.35) + has(`plot`).reduce((s, e) => s + [0.45, 0.9, 1.7][e.size], 0) + R.items.reduce((s, e) => s + (BUILDS[e.t].feed && e.ready <= R.day && working(e) && (e.fill ?? 1) > 0 ? BUILDS[e.t].feed.food * schOf(e)[2] : 0), 0);
  let need = R.animals.reduce((s, a) => s + STOCK[a.s].au * (ageOf(R, a) < 0.7 ? 0.4 : 1), 0);
  return { T, open, cap, need, food: need ? X(cap / need, 0, 1) : 1, water: T.region.ponds.length > 0 || !!P.creek || R.items.some((e) => BUILDS[e.t].drink && e.ready <= R.day && working(e)), fit: (s) => X(1.08 - Math.abs(open - STOCK[s].open) * 1.5, 0.35, 1) };
}

// ----- Two weeks pass -----
var ranchTick = (R) => {
  let r = ranchRng(), news = [], say = (t, k) => { news.push({ text: t, kind: k }); note(R, t, k); };
  let from = R.day; R.day += DAY_STEP;
  for (let e of R.items) if (e.ready > from && e.ready <= R.day) say(`${BUILDS[e.t].name} finished.`, `good`);
  if (R.fenceJob && R.fenceJob.ready <= R.day) { R.fence = R.fenceJob.k; R.fenceJob = null; say(`${FENCES[R.fence].name} finished around the whole ranch.`, `good`); }
  let L = landReport(R), doy = ranchDoy(R.day), name = (a) => `${aniName(a)}`, lost = [], born = [];
  for (let a of R.animals) {
    let S = STOCK[a.s], age = ageOf(R, a), goal = X(L.food * (L.water ? 1 : S.dry || 0.5) * (0.72 + 0.28 * L.fit(a.s)) + 0.04);
    a.h = +(a.h + (goal - a.h) * 0.22).toFixed(3);
    let die = age > S.life ? 0.05 + (age - S.life) * 0.05 : age < 0.25 ? 0.012 + (R.fence === `high` ? 0 : 0.008) : 0.0012;
    a.h < 0.5 && (die += (0.5 - a.h) * 0.3); crewOf(R, `wild`) && (die *= 0.65); CALM && (die = 0);
    if (r.chance(die)) { lost.push(a); say(`${name(a)} died${age > S.life ? ` of old age` : a.h < 0.5 ? `, and it was in poor shape` : age < 0.25 ? `. Coyotes, most likely` : ``}.`, `bad`); continue; }
    if (!CALM && ringOf(R) !== `high` && r.chance(FENCES[ringOf(R)].leave * (crewOf(R, `guard`) ? 0.5 : 1) * (S.roam ?? 1) * (1.5 - a.h * 0.7))) { lost.push(a); say(`${name(a)} left through ${R.fence !== ringOf(R) ? `a hole in ` : ``}the fence and has not come back.`, `bad`); continue; }
    if (a.x !== `f`) continue;
    if (a.p && R.day >= a.p.due) {
      let sire = a.p, kids = a.h < 0.35 ? 0 : 1 + (r.chance(S.twins * a.h) ? 1 : 0);
      for (let i = 0; i < kids && R.animals.length + born.length < herdMax(R); i++) {
        let mix = (k) => +X((a.g[k] + sire.g[k]) / 2 + r.normal(0, 0.075) - (sire.kin ? 0.05 : 0), 0.7, 1.45).toFixed(3);
        let kid = { id: ++R.next, s: a.s, x: r.chance(0.5) ? `m` : `f`, b: a.p.due, seed: r.int(1, 2e9), h: X(a.h, 0.4, 0.95), open: 0, dam: a.id, sire: sire.id, g: { a: mix(`a`), b: mix(`b`), c: [r.pick(a.g.c), r.pick(sire.g.c)] } };
        born.push(kid);
        let g = genome(R, kid);
        say(`${name(a)} had a ${g.rare ? g.morphName.toLowerCase() + ` ` : ``}${kid.x === `m` ? `male` : `female`} ${S.young}, #${kid.id}.`, `good`);
      }
      a.p = null; a.open = R.day + 45;
    } else if (!a.p && a.mate !== -1 && age > S.mature && age < S.life && a.h > 0.5 && R.day > a.open && (!S.season || (doy >= S.season[0] && doy <= S.season[1])) && r.chance((S.season ? 0.6 : 0.2) * X((L.food - 0.6) / 0.35, 0.04, 1))) {
      let bulls = R.animals.filter((b) => b.s === a.s && b.x === `m` && ageOf(R, b) > S.mature && b.h > 0.45 && !lost.includes(b));
      if (bulls.length) {
        let b = bulls.find((e) => e.id === a.mate) || r.weighted(bulls.map((e) => [e, 1 + genome(R, e).rating / 25])), kin = !!kinOf(a, b);
        a.p = { due: R.day - 7 + S.gest, id: b.id, g: b.g, kin };
      }
    }
  }
  R.animals = [...R.animals.filter((a) => !lost.includes(a)), ...born];
  if (!PLOTS[R.plot].africa && R.fence !== `high` && R.animals.length < herdMax(R) - 4 && ((n) => (L.food > 0.95 && n < 14) || (L.food > 0.7 && n < 6))(R.animals.filter((a) => a.s === `whitetail`).length) && r.chance(0.16)) {
    let a = newAnimal(R, r, `whitetail`, r.chance(0.5) ? `m` : `f`, r.range(1, 6), 0.98); R.animals.push(a); say(`A whitetail ${a.x === `m` ? `buck` : `doe`} moved in from next door.`, `good`);
  }
  L.food < 0.8 && !R.hungry && say(`There are more mouths than the land can feed. Plant food plots, add feeders or sell some animals.`, `bad`);
  R.hungry = L.food < 0.8;
  !L.water && !R.dry && R.animals.length && say(`Nothing to drink on the place. Dig a pond or set a trough.`, `bad`);
  R.dry = !L.water;
  stockMarket(R); R.news = [...(R.news || []), ...news].slice(-12);
  return news;
}
var upkeep = (R) => Math.round(40 + R.animals.reduce((s, a) => s + STOCK[a.s].au * 55, 0));

// ----- The living ranch: put the real herd on the land -----
function ranchHerds(H) {
  let R = H.save.ranch;
  for (let s in STOCK) {
    let all = R.animals.filter((a) => a.s === s), bulls = all.filter((a) => a.x === `m` && ageOf(R, a) > 1.2), rest = all.filter((a) => !bulls.includes(a)), size = s === `whitetail` ? 5 : 7;
    let groups = Array.from({ length: Math.max(1, Math.ceil(rest.length / size)) }, () => []);
    rest.forEach((a) => { let g = a.dam && groups.find((g) => g.some((b) => b.id === a.dam)); (g || groups.reduce((m, g) => (g.length < m.length ? g : m))).push(a); });
    bulls.sort((a, b) => b.g.a - a.g.a).forEach((a, i) => { i < groups.length ? groups[i].unshift(a) : (groups.bach ||= []).push(a); });
    for (let g of [...groups, groups.bach || []]) if (g.length) { let [x, z] = H.spot(s, 55, 600); H.addHerd(s, x, z, g.map((a) => genome(R, a))); }
  }
}
Object.assign(wv.prototype, {
  onBridge(x, z, y) {
    for (let b of this.bridges) {
      let ex = x - b.x1, ez = z - b.z1, s = ex * b.dx + ez * b.dz, lat = ex * b.dz - ez * b.dx;
      if (s < 0 || s > b.L || Math.abs(lat) > b.w / 2 + 0.05) continue;
      let top = b.at(s); if (y === void 0 || y > top - 1.1) return { b, top, s, lat };
    }
    return null;
  },
  groundAt(x, z, y) { return (this.bridges.length && this.onBridge(x, z, y)?.top) || this.terrain.heightAt(x, z); },
  wetAt(x, z, y) {
    let o = this.bridges.length ? this.onBridge(x, z, y) : null;
    return o ? (o.b.t === `ford` && o.b.top !== null ? Math.max(0, o.b.top - o.top) : 0) : this.terrain.waterDepth(x, z);
  },
  // Bridge rails and cross fences. big = the side-by-side
  walls(p, ox, oz, r, big, beast) {
    for (let b of this.bridges) {
      if (b.t === `ford`) continue;
      if (big && BUILDS[b.t].foot) { let ex = p.x - b.x1, ez = p.z - b.z1, s = ex * b.dx + ez * b.dz, lat = Math.abs(ex * b.dz - ez * b.dx); if (s > -0.6 && s < b.L + 0.6 && lat < b.w / 2 + 0.7) { p.x = ox; p.z = oz; } continue; }
      let ex = p.x - b.x1, ez = p.z - b.z1, s = ex * b.dx + ez * b.dz;
      if (s < 0.2 || s > b.L - 0.2) continue;
      let lat = ex * b.dz - ez * b.dx, was = (ox - b.x1) * b.dz - (oz - b.z1) * b.dx, hw = b.w / 2, top = b.at(s), to = null;
      if (Math.abs(lat) > hw + r + 0.2 && Math.abs(was) > hw) continue;
      if (p.y > top - 1.1 && Math.abs(was) <= hw) { let m = Math.max(0, hw - r - 0.08); Math.abs(lat) > m && (to = Math.sign(lat) * m); }
      else if (Math.abs(was) > hw && top - this.terrain.heightAt(p.x, p.z) > 0.3 && top - p.y < 1.6) Math.abs(lat) < hw + r && (to = Math.sign(was) * (hw + r));
      if (to !== null) { p.x += (to - lat) * b.dz; p.z -= (to - lat) * b.dx; }
    }
    for (let f of this.fences) {
      if (f.down || (!f.high && !big)) continue;
      let dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), nx = dz / L, nz = -dx / L, s = ((p.x - f.a[0]) * dx + (p.z - f.a[1]) * dz) / L;
      if (s < -0.3 || s > L + 0.3 || f.gaps.some((g, i) => Math.abs(g - s) < 2.75 - Math.min(r, 0.5) && !(beast && f.doors[i] && (f.doors[i].guard || !(f.doors[i].open > 0.4))))) continue;
      let d = (p.x - f.a[0]) * nx + (p.z - f.a[1]) * nz, was = (ox - f.a[0]) * nx + (oz - f.a[1]) * nz, side = was >= 0 ? 1 : -1;
      if (Math.abs(was) > 4 || d * side >= r) continue;
      p.x += (side * r - d) * nx; p.z += (side * r - d) * nz;
    }
  },
  holdAnimal(a, ox, oz) {
    let x = a.pos.x, z = a.pos.z; this.walls(a.pos, ox, oz, 0.4, !1, !0);
    if (Math.hypot(x - a.pos.x, z - a.pos.z) > 0.01) {
      a.speed *= 0.6; a.yaw += 0.12 * (a.id % 2 ? 1 : -1);
      a.fenceT = (a.fenceT || 0) + 1;
      if (a.fenceT > 25) { a.fenceT = 0; a.herd.goal = null; if (a.target) a.target = [a.pos.x + (ox - x) * 60 + (a.id % 2 ? 40 : -40), a.pos.z + (oz - z) * 60]; }
    }
  },
  dressRanch() {
    let R = this.region, T = this.terrain, S = this.scene, rng = new n0(17); this.doors = {};
    for (let b of R.bridges) {
      let q = { ...b, dx: (b.x2 - b.x1) / b.L, dz: (b.z2 - b.z1) / b.L }, B = BUILDS[b.t], N = Math.ceil(b.L / 0.4), y1 = T.heightAt(b.x1, b.z1), y2 = T.heightAt(b.x2, b.z2), ys = [];
      for (let i = 0; i <= N; i++) {
        let s = (i / N) * b.L, hi = -99;
        for (let l of [-b.w / 2, 0, b.w / 2]) hi = Math.max(hi, T.heightAt(b.x1 + q.dx * s + q.dz * l, b.z1 + q.dz * s - q.dx * l));
        let ends = Q(0, 1.4, Math.min(s, b.L - s));
        ys.push(b.t === `ford` ? Math.max(hi + 0.05, (b.top ?? hi) - 0.12) : Math.max(Z(y1, y2, i / N) + B.rise * Math.sin((Math.PI * i) / N), Z(T.heightAt(b.x1 + q.dx * s, b.z1 + q.dz * s), hi, ends) + 0.05));
      }
      q.at = (s) => { let i = X(s / b.L) * N, k = Math.min(N - 1, i | 0); return Z(ys[k], ys[k + 1], i - k); };
      this.bridges.push(q); S.add(bridgeMesh(q, T, rng));
    }
    let n = T.half - 24, edge = [[-n, -n], [n, -n], [n, n], [-n, n], [-n, -n]], door = [n + 4];
    for (let i = 0; i < 4; i++) S.add(...fenceMesh(T, edge[i], edge[i + 1], R.edge, i === 2 ? door.map((e) => n - 6) : []));
    for (let f of R.fences) {
      let dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz);
      let near = R.gates.filter((g) => Math.abs(((g.x - f.a[0]) * dz - (g.z - f.a[1]) * dx) / L) < 1.2).map((g) => ({ g, s: ((g.x - f.a[0]) * dx + (g.z - f.a[1]) * dz) / L })).filter((e) => e.s > 0 && e.s < L), gaps = near.map((e) => e.s), doors = near.map((e) => (this.doors[e.g.id] ||= { id: e.g.id, x: e.g.x, z: e.g.z, open: 0, guard: e.g.t === `guard` }));
      this.fences.push({ ...f, gaps, doors }); S.add(...fenceMesh(T, f.a, f.b, f.down ? `none` : f.kind, gaps));
    }
    for (let e of R.sites) S.add(siteMesh(e, T, rng));
  },
});
function fenceMesh(T, a, b, kind, gaps = []) {
  if (kind === `rail`) return [railMesh(T, a, b, gaps)];
  let L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (kind === `hot` ? 7 : 4))), top = kind === `high` ? 2.5 : kind === `hot` ? 1.75 : 1.3, wires = kind === `hot` ? [0.35, 0.7, 1.05, 1.4, 1.7] : kind === `high` ? [0.12, 0.4, 0.7, 1, 1.35, 1.7, 2.05, 2.4] : kind === `low` ? [0.4, 0.75, 1.1] : [0.5, 1], pts = [], line = [];
  let post = new p0(), c = kind === `high` ? $(0x6f6a62) : kind === `hot` ? $(0xd9d6cc) : iv;
  post.tube([{ p: [0, -0.5, 0], rx: 0.05 }, { p: [0.01, top, 0], rx: 0.045 }], { radial: 5, sub: 1, color: ({ y }) => c.map((t) => t * (1 + y * 0.18)) });
  let at = (s) => [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L], open = (s) => gaps.some((g) => Math.abs(g - s) < 2.75), stops = [];
  for (let i = 0; i <= n; i++) open((i / n) * L) || stops.push((i / n) * L);
  for (let g of gaps) stops.push(g - 2.75, g + 2.75);
  stops = stops.filter((s) => s >= 0 && s <= L).sort((x, y) => x - y);
  stops.forEach((s, i) => {
    let p = at(s), broken = kind === `none` && i % 5 === 3; broken || pts.push(p);
    let m = stops[i + 1]; if (m === void 0 || gaps.some((g) => g > s && g < m) || (kind === `none` && i % 7 > 3)) return;
    let q = at(m), y = T.heightAt(...p), y2 = T.heightAt(...q);
    for (let w of wires) line.push(p[0], y + w, p[1], q[0], y2 + w, q[1]);
    if (kind === `high`) for (let k = 0; k < 5; k++) { let e = at(s + ((m - s) * (k + 0.5)) / 5), h = Z(y, y2, (k + 0.5) / 5); line.push(e[0], h + 0.12, e[1], e[0], h + 2.4, e[1]); }
  });
  let mesh = new dc(post.build(!1), new xu({ vertexColors: !0 }), Math.max(1, pts.length)), M = new G();
  pts.forEach((p, i) => mesh.setMatrixAt(i, M.makeTranslation(p[0], T.heightAt(...p), p[1])));
  mesh.count = pts.length; mesh.frustumCulled = !1;
  let g = new ho(); g.setAttribute(`position`, new q(line.length ? line : [0, -9, 0, 0, -9, 0], 3));
  return [mesh, new rl(g, new vc({ color: kind === `high` ? 0x777a78 : kind === `hot` ? 0xe6e2d2 : 0x6b6259 }))];
}
function bridgeMesh(b0, T, rng) {
  let B = BUILDS[b0.t], b = { ...b0, t: B.like || b0.t }, m = new p0(), yaw = Math.atan2(b.dx, b.dz), P = (s, l, y) => [b.x1 + b.dx * s + b.dz * l, y, b.z1 + b.dz * s - b.dx * l], hw = b.w / 2, wood = $(B.tone ?? 0x8a6f4c), steel = $(B.tone ?? 0x6a4a38), grate = $(0x55585a), rock = $(0xc2b28f), slab = $(0xa7a39a);
  let step = b.t === `timber` ? 0.3 : 0.5, n = Math.ceil(b.L / step), th = b.t === `ford` ? 0.5 : b.t === `stone` ? 0.34 : 0.1;
  for (let i = 0; i < n; i++) {
    let s = ((i + 0.5) / n) * b.L, y = b.at(s), pitch = -Math.atan2(b.at(Math.min(b.L, s + 0.3)) - b.at(Math.max(0, s - 0.3)), Math.min(b.L, s + 0.3) - Math.max(0, s - 0.3)), len = (b.L / n) * (b.t === `timber` ? 0.93 : 1.03);
    m.box(P(s, 0, y - th / 2), [b.w, th, len], cv(b.t === `timber` ? wood : b.t === `steel` ? grate : b.t === `stone` ? rock : slab, rng), 0, [pitch, yaw, 0]);
    if (b.t === `stone`) for (let k of [-1, 1]) {
      let g = T.heightAt(...[P(s, hw * k, 0)].map((p) => [p[0], p[2]])[0]), u = Math.abs(s / b.L - 0.5) * 2, arch = b.L > 7 ? Z(y - 0.5, g - 0.4, X((u - 0.12) / 0.62) ** 2.2) : g - 0.4;
      for (let v = y + 0.42; v > Math.max(arch, g - 0.3); v -= 0.42) m.box(P(s, (hw + 0.02) * k, v - 0.2), [0.32, 0.4, len * 0.98], cv(rock, rng), 0, [0, yaw, 0]);
      m.box(P(s, (hw + 0.02) * k, y + 0.47), [0.42, 0.1, len], cv($(0xd3c5a3), rng), 0, [pitch, yaw, 0]);
    }
  }
  if (b.t === `timber` || b.t === `steel`) {
    let c = b.t === `timber` ? iv : steel, r = b.t === `timber` ? 0.075 : 0.05, k = Math.max(2, Math.round(b.L / (b.t === `timber` ? 2.2 : 2.8))), rail = B.curb ? [0.2] : b.t === `timber` ? [0.95, 0.5] : [1.05, 0.7, 0.36]; B.tone && (c = $(B.tone).map((v) => v * 0.86)); B.thick && (r *= B.thick);
    for (let l of [-hw + 0.02, hw - 0.02]) for (let i = 0; i <= k; i++) {
      let s = (i / k) * b.L, y = b.at(s), e = P(s, l, 0), g = T.heightAt(e[0], e[2]);
      dv(m, P(s, l, Math.min(g, y) - 0.6), P(s, l, y + rail[0] + 0.06), r, cv(c, rng));
      if (i < k) { let s2 = ((i + 1) / k) * b.L, y2 = b.at(s2); for (let h of rail) dv(m, P(s, l, y + h), P(s2, l, y2 + h), r * 0.62, cv(c, rng)); dv(m, P(s, l * 0.86, y - 0.2), P(s2, l * 0.86, y2 - 0.2), r * 1.25, cv(c, rng)); }
    }
  }
  return lv(m);
}
function siteMesh(e, T, rng) {
  let m = new p0(), pine = $(0xc7a56c), flag = $(0xf0641e), B = BUILDS[e.t], pts = e.pts ? e.pts : e.span ? [[e.span.x1, e.span.z1], [e.span.x2, e.span.z2]] : null;
  if (!pts) { let r = B.shape === `circle` ? B.sizes[e.size][1] : 2.2, k = r > 10 ? 10 : 4; pts = Array.from({ length: k }, (_, i) => [e.x + Math.cos((i / k) * 6.283 + 0.7) * r, e.z + Math.sin((i / k) * 6.283 + 0.7) * r]); }
  for (let [x, z] of pts) { let y = Math.max(T.heightAt(x, z), T.heightAt(x, z) + T.waterDepth(x, z)); dv(m, [x, y - 0.3, z], [x, y + 1.15, z], 0.025, pine); m.box([x + 0.13, y + 1.02, z], [0.24, 0.16, 0.012], flag); }
  let [x, z] = pts[0], y = T.heightAt(x, z);
  for (let i = 0; i < 9; i++) m.box([x + 1.1 + (i % 3) * 0.24, y + 0.1 + ((i / 3) | 0) * 0.13, z + 0.9], [0.2, 0.11, 2.3], cv(pine, rng));
  return lv(m);
}

// ----- Structures -----
function coop(rng, { floor, half, wall, roof, legs, ladder }) {
  let t = new p0(), eye = floor + 1.2, lo = eye - 0.32, hi = eye + 0.42;
  for (let [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    if (legs) { dv(t, [a * half * (1 + floor * 0.09), -0.5, b * half * (1 + floor * 0.09)], [a * half, floor, b * half], 0.075, legs); }
    dv(t, [a * half, floor, b * half], [a * half, hi + 0.42, b * half], 0.05, legs || wall);
  }
  if (legs && floor > 3) for (let k = 0; k < 4; k++) { let a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), w = half * (1 + floor * 0.09), u = half * 1.03; dv(t, [c * w - s * w, 0.1, s * w + c * w], [c * u + s * u, floor - 0.2, s * u - c * u], 0.035, legs); }
  floor > 0.3 && t.box([0, floor, 0], [half * 2.1, 0.12, half * 2.1], rv);
  for (let k = 0; k < 4; k++) {
    let a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), n = Math.round((half * 2) / 0.36);
    for (let i = 0; i < n; i++) {
      let o = -half + ((i + 0.5) / n) * half * 2, w = (half * 2) / n;
      t.box([c * half - s * o, (floor + lo) / 2, s * half + c * o], [0.06, lo - floor, w], cv(wall, rng), 0, [0, -a, 0]);
      t.box([c * half - s * o, hi + 0.2, s * half + c * o], [0.06, 0.4, w], cv(wall, rng), 0, [0, -a, 0]);
    }
  }
  t.box([0, hi + 0.46, 0], [half * 2.5, 0.09, half * 2.5], roof);
  if (ladder) { let k = Math.ceil(floor / 0.34); for (let i = 0; i < k; i++) dv(t, [-0.32, i * 0.34 + 0.2, half + 0.85 - (i / k) * 0.6], [0.32, i * 0.34 + 0.2, half + 0.85 - (i / k) * 0.6], 0.025, rv); for (let e of [-0.32, 0.32]) dv(t, [e, -0.2, half + 0.95], [e, floor + 0.1, half + 0.2], 0.035, rv); }
  return { group: uv(lv(t)), radius: half + 0.5, floor: Math.max(0.05, floor + 0.06) };
}
function signMesh(text, w, h) {
  let c = document.createElement(`canvas`); c.width = 512; c.height = Math.round((512 * h) / w);
  let x = c.getContext(`2d`), H = c.height; x.fillStyle = `#2a1c12`; x.fillRect(0, 0, 512, H); x.strokeStyle = `#d9b777`; x.lineWidth = 6; x.strokeRect(9, 9, 494, H - 18);
  let f = H * 0.52; x.font = `800 ${f}px 'National Park Variable', sans-serif`; for (; f > 14 && x.measureText(text).width > 455;) x.font = `800 ${--f}px 'National Park Variable', sans-serif`;
  x.fillStyle = `#f3e3bd`; x.textAlign = `center`; x.textBaseline = `middle`; x.fillText(text, 256, H / 2 + 3);
  let d = x.getImageData(0, 0, 512, H).data, o = new Uint8Array(d.length); for (let r = 0; r < H; r++) o.set(d.subarray(r * 2048, r * 2048 + 2048), (H - 1 - r) * 2048);
  let t = new Es(o, 512, H, T); t.magFilter = s; t.minFilter = l; t.generateMipmaps = !0; t.colorSpace = ft; t.needsUpdate = !0;
  let one = (y) => { let m = new fs(new cu(w, h), new xu({ map: t })); m.rotation.y = y; m.position.z = y ? -0.06 : 0.06; return m; };
  return uv(one(0), one(Math.PI));
}
var arch = (half, r) => (g, i) => { let c = Math.cos(i.face), s = Math.sin(i.face); return [-half, half].map((k) => [k * c, -k * s, r]); };
Object.assign(fv, {
  ground: (r) => coop(r, { floor: 0, half: 0.95, wall: $(0x6d6a3f), roof: $(0x5b5a37) }),
  box: (r) => coop(r, { floor: 0.9, half: 1.05, wall: $(0x4f5b46), roof: $(0x3d4238), legs: iv, ladder: 1 }),
  tower: (r) => coop(r, { floor: 4.5, half: 1.05, wall: $(0x5a6350), roof: $(0x3d4238), legs: $(0x6b6d6c), ladder: 1 }),
  trough() {
    let t = new p0(); for (let k of [-1, 1]) { t.box([0, 0.3, 0.42 * k], [2.4, 0.5, 0.07], av); t.box([1.2 * k, 0.3, 0], [0.07, 0.5, 0.9], av); }
    t.box([0, 0.1, 0], [2.4, 0.08, 0.9], av); t.box([0, 0.46, 0], [2.3, 0.03, 0.8], [0.16, 0.25, 0.28]); dv(t, [1.45, -0.3, 0], [1.45, 0.95, 0], 0.03, iv); dv(t, [1.45, 0.85, 0], [1, 0.62, 0], 0.02, av);
    return { group: uv(lv(t)), radius: 1.1 };
  },
  gate(r, i) {
    let t = new p0(), g = $(0x7c3b22); for (let k of [-1, 1]) dv(t, [2.75 * k, -0.6, 0], [2.75 * k, 1.75, 0], 0.09, iv);
    for (let y of [0.3, 0.62, 0.94, 1.26]) dv(t, [-2.72, y, 0.05], [-1.2, y, 2.4], 0.028, g); dv(t, [-1.2, 0.3, 2.4], [-1.2, 1.26, 2.4], 0.03, g); dv(t, [-2.72, 0.3, 0.05], [-2.72, 1.26, 0.05], 0.03, g);
    return { group: uv(lv(t)), posts: arch(2.75, 0.12)(0, i) };
  },
  entrance(r, i, e) {
    let t = new p0(), c = $(0x5d2f20); for (let k of [-1, 1]) { dv(t, [3.4 * k, -0.6, 0], [3.4 * k, 4.6, 0], 0.11, c); dv(t, [3.4 * k, 3.9, 0], [2.6 * k, 4.6, 0], 0.05, c); }
    dv(t, [-3.7, 4.6, 0], [3.7, 4.6, 0], 0.11, c); let s = signMesh(e.region.name, 3.6, 0.72); s.position.y = 4.05;
    return { group: uv(lv(t), s), posts: arch(3.4, 0.16)(0, i) };
  },
  stonegate(r, i, e) {
    let t = new p0(), c = $(0xc2b28f); for (let k of [-1, 1]) { for (let y = -0.4; y < 3.3; y += 0.32) t.box([3.5 * k, y, 0], [1.05, 0.31, 1.05], cv(c, r), 0, [0, r.range(-0.04, 0.04), 0]); t.box([3.5 * k, 3.42, 0], [1.3, 0.16, 1.3], $(0xd3c5a3)); }
    dv(t, [-4.3, 4.0, 0], [4.3, 4.0, 0], 0.19, iv); for (let k of [-1, 1]) dv(t, [3.5 * k, 3.4, 0], [3.5 * k, 4.0, 0], 0.13, iv);
    let s = signMesh(e.region.name, 4.2, 0.8); s.position.y = 3.35; return { group: uv(lv(t), s), posts: arch(3.5, 0.62)(0, i) };
  },
});
Object.assign(T3, {
  ground: T3.blind, box: T3.blind, tower: (e) => { T3.blind(e); e.fillRect(-6, -8, 12, 8); },
  trough: (e) => { e.strokeRect(-8, -3, 16, 7); }, gate: (e) => { e.beginPath(); e.moveTo(-8, 6); e.lineTo(-8, -5); e.moveTo(8, 6); e.lineTo(8, -5); e.moveTo(-8, 0); e.lineTo(4, -6); e.stroke(); },
});
T3.entrance = T3.stonegate = (e) => { e.beginPath(); e.moveTo(-8, 7); e.lineTo(-8, -6); e.lineTo(8, -6); e.lineTo(8, 7); e.stroke(); };
T2.ranch = { name: `Your ranch`, region: `ranch`, brief: ``, difficulty: 1, level: 1, open: !0, goals: [], pay: 0, xp: 0 };

// ----- Checks before you build -----
function planCheck(R, T, it) {
  let b = BUILDS[it.t], lim = T.bound - 2, pts = it.pts || [[it.x, it.z]], cz = PLOTS[R.plot].size / 2 - 62;
  if (R.items.length >= itemMax(R)) return `That is all the projects one ranch can hold.`;
  if (pts.some(([x, z]) => Math.abs(x) > lim || Math.abs(z) > lim)) return `Keep it inside the property line.`;
  if (it.pts) {
    if (it.pts.length < 2) return b.fence ? `Tap where it should turn or end.` : `Tap where it should end.`;
    let L = segLen(it.pts); if (L < 6) return `Too short.`; if (b.max && L > b.max) return `Too long. The most is ${Math.round(b.max * p4)} yards.`;
    return ``;
  }
  let near = (r, f) => R.items.find((e) => e.id !== it.moving && e.x !== void 0 && (!f || f(e)) && Math.hypot(e.x - it.x, e.z - it.z) < r), camp = Math.hypot(it.x - 16, it.z - cz - 4);
  if (b.shape === `bridge`) return it.span ? (it.span.L > b.max ? `The gap is ${Math.round(it.span.L * 3.28)} feet. This one reaches ${Math.round(b.max * 3.28)}.` : it.span.top === null && it.span.dip < 0.45 ? `The ground is too flat here to need a bridge.` : near(5, (e) => BUILDS[e.t].shape === `bridge`) ? `There is already a bridge here.` : ``) : `No second bank within reach. Turn it or move it.`;
  if (b.shape === `circle`) {
    let r = b.sizes[it.size][1];
    if (it.t === `clear`) return ``;
    if (camp < r + 20) return `Too close to camp.`;
    if (b.plant && near(r * 0.9, (e) => BUILDS[e.t].plant)) return `Already planted here.`;
    if (Math.max(Math.abs(it.x), Math.abs(it.z)) + r * 1.2 > lim) return `Too close to the fence.`;
    if (T.creekDist(it.x, it.z) < r * 1.3 + 9) return `Too close to the creek.`;
    if (T.region.ponds.some((p) => Math.hypot(p.x - it.x, p.z - it.z) < p.r * 1.4 + r * 1.4)) return `Too close to other water.`;
    if (near(r * 1.2, (e) => BUILDS[e.t].shape === `spot` || BUILDS[e.t].shape === `bridge` || e.t === `pond` || e.t === `plot`)) return `Something is already built here.`;
    if (it.t === `pond`) { let h = [0, 1, 2, 3].map((k) => T.heightAt(it.x + Math.cos(k * 1.571) * r, it.z + Math.sin(k * 1.571) * r)); if (Math.max(...h) - Math.min(...h) > r * 0.36) return `Too steep to hold water.`; if (T.roadDist(it.x, it.z) < r * 1.3 + 3) return `That would flood the road.`; }
    return ``;
  }
  if (b.snap) return it.on ? `` : `Tap on one of your cross fences.`;
  if (T.waterDepth(it.x, it.z) > 0) return `That is under water.`;
  if (camp < 17 && !b.turn) return `Too close to camp.`;
  if (T.normalAt(it.x, it.z).y < 0.93) return `Too steep to build on.`;
  if (near((b.r || 3) + 2, (e) => BUILDS[e.t].shape === `spot` || e.t === `pond`)) return `Something is already built here.`;
  return ``;
}
// Honest notes on a blind site, from the things that really change how animals act
function blindAdvice(R, T, it) {
  let d = (e) => Math.hypot(e.x - it.x, e.z - it.z), out = [], score = 0, best = (t) => R.items.filter((e) => t.includes(e.t)).map(d).sort((a, b) => a - b)[0];
  let f = best([`feeder`, `plot`]); if (f === void 0) out.push(`No feeder or food plot to watch yet.`); else { let y = Math.round(f * p4); f < 25 ? out.push(`Food only ${y} yards away. They will catch you moving.`) : f < 150 ? (score++, out.push(`Food ${y} yards away, a good distance.`)) : out.push(`Food is ${y} yards off, a long way.`); }
  let w = Math.min(best([`trough`]) ?? 1e9, T.creekDist(it.x, it.z), ...T.region.ponds.map((p) => d(p) - p.r)); w < 140 && (score++, out.push(`Water ${Math.max(1, Math.round(w * p4))} yards away.`));
  let c = T.woods(it.x, it.z) + T.brush(it.x, it.z) * 0.6, open = 0; c > 0.25 && c < 0.9 && (score++, out.push(`Cover around you.`)); c >= 0.9 && out.push(`Thick here. Cut a shooting lane.`);
  let y = T.heightAt(it.x, it.z); for (let k = 0; k < 8; k++) open += y > T.heightAt(it.x + Math.cos(k * 0.785) * 40, it.z + Math.sin(k * 0.785) * 40) ? 1 : 0; open >= 5 && (score++, out.push(`High ground.`));
  return `<b>${[`Poor`, `Fair`, `Good`, `Very good`, `Excellent`][score]} spot.</b> ${out.join(` `)}`;
}

// ----- Ranch screens -----
var chip = (doit, text, on, more = ``) => `<button data-do="${doit}" aria-pressed="${!!on}" ${more}>${text}</button>`;
Object.assign(o6.prototype, {
  do_ranch(tab) {
    let e = this.g.save, R = e.ranch;
    if (this.g.hunt) return this.do_pause();
    if (!R) return this.landOffice();
    this.rtab = tab || this.rtab || `office`; this.arm = null;
    let tabs = `<div class="tabs" role="tablist">${Object.entries({ office: `Ranch office`, herd: `Herd (${R.animals.length})`, buy: `Buy animals` }).map(([k, v]) => `<button role="tab" aria-selected="${k === this.rtab}" data-do="ranch:${k}">${v}</button>`).join(``)}<button data-do="plan">Plan and build</button></div>`;
    this.show(`ranch`, `<section class="sheet">${i6(e6(R.name), t6(e.money))}${tabs}<div class="body">${this[`ranch_${this.rtab}`](e, R)}</div></section>`);
    this.el.querySelector(`#rname`)?.addEventListener(`change`, (n) => { R.name = n.target.value.replace(/[<>&"`]/g, ``).trim().slice(0, 26) || landName(PLOTS[R.plot]); this.g.persist(); this.do_ranch(); });
  },
  keepScroll(f) { let t = this.el.querySelector(`.body`)?.scrollTop || 0; f(); let b = this.el.querySelector(`.body`); b && (b.scrollTop = t); },
  landOffice() {
    let e = this.g.save, lv = r4(e.xp), ok = lv >= RANCH_LEVEL;
    this.show(`ranch`, `<section class="sheet">${i6(`Build your own ranch`, t6(e.money), e.ranch ? `ranch:office` : void 0)}<div class="body"><p class="lead">Buy land in Texas or Africa, then clear it, plant it, fence it and stock it. Your animals live there, breed and grow old. ${ok ? `Pick a place.` : `<b>Land opens at level ${RANCH_LEVEL}. You are level ${lv}.</b>`}</p><div class="goods">${Object.entries(PLOTS).map(([k, P]) => `<article class="good-i land"><canvas data-plot="${k}" width="300" height="300"></canvas><div><h3>${P.name}</h3><span class="muted">${acres(P)} acres, ${P.county}</span><p>${P.note}</p><div class="row"><span class="price">${t6(P.price)}</span>${allLand(e).some((q) => q.plot === k) ? `<span class="good"><b>Yours</b></span>` : lv < P.level ? `<span class="muted">Opens at level ${P.level}</span>` : e.money < P.price ? `<span class="muted">${t6(P.price - e.money)} short</span>` : `<button class="btn sm" data-do="land:${k}">${this.arm === k ? `Tap again to buy` : `Buy this land`}</button>`}</div></div></article>`).join(``)}</div></div></section>`);
    let list = [...this.el.querySelectorAll(`canvas[data-plot]`)], next = () => {
      let c = list.shift(); if (!c || !c.isConnected) return;
      let k = c.dataset.plot, m = ((this.plotMaps ||= {})[k] ||= w3(new d0(ranchRegion({ plot: k, day: 0, items: [], name: ``, fence: `none` }), !0), 450));
      c.getContext(`2d`).drawImage(m, 0, 0, 300, 300); setTimeout(next, 20);
    };
    setTimeout(next, 30);
  },
  do_land(k) {
    if (this.arm !== k) { this.arm = k; return this.keepScroll(() => this.landOffice()); }
    this.arm = null; if (r4(this.g.save.xp) < PLOTS[k].level || !buyLand(this.g.save, k)) return this.landOffice();
    this.g.audio.ui(`buy`); this.g.persist(); this.do_ranch(`office`);
  },
  nextStep(R, L) {
    let has = (...t) => R.items.some((e) => t.includes(e.t));
    if (!L.water && !has(`pond`, `trough`)) return `Your animals have no water. Dig a pond or set a trough first.`;
    if (!has(`feeder`, `plot`)) return `Set a feeder or plant a food plot. It feeds the herd and gives a blind something to watch.`;
    if (!has(`ground`, `ladder`, `box`, `tower`)) return `Put a blind 60 to 130 yards from your feeder.`;
    if (PLOTS[R.plot].creek && !has(`ford`, `timber`, `steel`, `stone`)) return `Bridge the creek so you can drive to the other side.`;
    if (R.fence !== `high` && !R.fenceJob) return `Exotics slip out through a low fence. A high fence keeps what you buy.`;
    if (!R.animals.some((a) => a.s !== `whitetail`)) return `The place is ready for exotics. Buy a male and a female of the same kind to start a herd.`;
    return `Keep the best males, sell or hunt the rest, and bring in new blood now and then.`;
  },
  ranch_office(e, R) {
    let L = landReport(R), P = PLOTS[R.plot], open = R.items.filter((i) => i.ready > R.day), F = FENCES[R.fence], cost = (k) => Math.round(perimeter(R) * FENCES[k].per), preg = R.animals.filter((a) => a.p).length;
    let fb = (k) => { let c = cost(k); return R.fence === k || R.fenceJob ? `` : k === `low` && R.fence === `high` ? `` : e.money < c ? `<span class="muted">${FENCES[k].name}: ${t6(c)}</span>` : `<button class="btn alt sm" data-do="fence:${k}">${this.armF === k ? `Tap again: ${t6(c)}` : `Build ${FENCES[k].name.toLowerCase()}, ${t6(c)}`}</button>`; };
    return `<div class="rtop"><div class="stack"><button class="btn" data-do="visit">Go to the ranch</button><div class="row"><button class="btn alt sm" data-do="skip:1">Skip two weeks, ${t6(upkeep(R))}</button><button class="btn alt sm" data-do="skip:6">Skip three months, ${t6(upkeep(R) * 6)}</button></div><p class="muted">Every hunt you finish also moves the ranch two weeks, with no feed bill.</p></div>
<div><h3>${ranchDate(R.day)}</h3><p>${this.nextStep(R, L)}</p></div></div>
<div class="figs">${[[`Animals, room for ${herdMax(R)}`, R.animals.length], [`Expecting`, preg], [`Food for the herd`, Math.round(L.food * 100) + `%`], [`Water`, L.water ? `Yes` : `None`], [`Acres`, acres(P)], [`Open ground`, Math.round(L.open * 100) + `%`]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join(``)}</div>
<div class="cols"><div><h3>Boundary fence</h3><p><b>${F.name}.</b> ${R.fence === `high` ? `Nothing gets out, and no new wild deer get in.` : `Animals can come and go${R.fence === `none` ? `, and they will` : ``}. Exotics that wander off are gone.`}</p>${R.fenceJob ? `<p>${FENCES[R.fenceJob.k].name} going up, done in ${weeks(R.fenceJob.ready - R.day)}.</p>` : `<div class="row">${fb(`low`)}${fb(`high`)}</div>`}<h3>Projects</h3>${open.length ? open.map((i) => `<div class="ln"><span>${BUILDS[i.t].name}</span><b>${weeks(i.ready - R.day)}</b></div>`).join(``) : `<p class="muted">Nothing under way.</p>`}</div>
<div><h3>Ranch log</h3>${R.log.slice(0, 14).map((n) => `<div class="ln"><span class="${n.kind}">${e6(n.text)}<br><small class="muted">${ranchDate(n.day)}</small></span></div>`).join(``)}<label class="stack" style="margin:18px 0 8px"><b>Ranch name</b><input type="text" id="rname" maxlength="26" value="${e6(R.name)}"></label><button class="btn alt sm" data-do="sellranch">${this.armS ? `Tap again to sell for ${t6(this.ranchValue(R))}` : `Sell the ranch`}</button></div></div>`;
  },
  ranchValue: (R) => Math.round(R.paid * 0.8 + R.items.reduce((s, i) => s + i.cost * 0.4, 0) + (R.fencePaid || 0) * 0.4 + R.animals.reduce((s, a) => s + worth(R, a) * 0.45, 0)),
  do_sellranch() {
    if (!this.armS) { this.armS = 1; return this.keepScroll(() => { this.do_ranch(); }); }
    let e = this.g.save; this.armS = 0; e.money += this.ranchValue(e.ranch); e.ranch = null; this.g.audio.ui(`buy`);
    if (e.region === `ranch`) return this.g.travel(e.home || `texas`); this.g.persist(); this.do_ranch();
  },
  do_fence(k) {
    let e = this.g.save, R = e.ranch, c = Math.round(perimeter(R) * FENCES[k].per);
    if (this.armF !== k) { this.armF = k; return this.keepScroll(() => this.do_ranch()); }
    this.armF = null; if (R.fenceJob || e.money < c) return this.do_ranch();
    e.money -= c; spend(R, c, `build`, FENCES[k].name); R.fw = 1; R.fencePaid = (R.fencePaid || 0) + c; R.fenceJob = { k, ready: R.day + FENCES[k].days }; note(R, `Crew started on the ${FENCES[k].name.toLowerCase()}.`); this.g.audio.ui(`buy`); this.g.persist(); this.keepScroll(() => this.do_ranch());
  },
  do_skip(n) {
    let e = this.g.save, R = e.ranch, news = [];
    for (let i = 0; i < Number(n); i++) { let c = upkeep(R); if (e.money < c) { note(R, `Not enough money for feed, so time stopped here.`, `bad`); break; } e.money -= c; spend(R, c, `feed`, `Feed and care`); news.push(...ranchTick(R)); if (R.halt) { this.rmsg = [R.halt, `good`]; delete R.halt; break; } }
    R.news = []; this.g.audio.ui(news.some((x) => x.kind === `good`) ? `good` : `note`); this.g.persist(); this.do_ranch(`office`);
  },
  do_visit() { this.g.visitRanch(); },
  traits(R, a, g) {
    let grow = [`whitetail`, `axis`, `muley`, `elk`, `fallow`].includes(a.s) ? `Antler` : `Horn`, word = (v) => (v > 1.22 ? `outstanding` : v > 1.1 ? `strong` : v > 0.94 ? `average` : v > 0.84 ? `below average` : `weak`), carry = a.g.c.filter((c) => c !== `n`);
    return `${grow} genes ${word(a.g.a)}, body ${word(a.g.b)}${g.rare ? `, ${g.morphName.toLowerCase()}` : carry.length ? `, carries ${i4[a.s].find((e) => e[0] === carry[0])?.[1].toLowerCase()}` : ``}`;
  },
  animalCard(R, a, sale) {
    let g = genome(R, a), age = ageOf(R, a), S = STOCK[a.s], v = worth(R, a, g), m = this.g.save.money;
    return `<article class="good-i ani"><h3>${gv[a.s].short} ${sale ? (a.x === `m` ? `male` : `female`) : `#${a.id}`}</h3><span class="muted">${g.detail}, ${a.x === `m` ? `male` : `female`}, ${age < 1 ? `${Math.max(1, Math.round(age * 12))} month${Math.round(age * 12) > 1 ? `s` : ``}` : `${age.toFixed(1)} years`}, ${Math.round(g.weight)} lb</span><p>${g.rack || g.horn ? `<b>${g.scoreText}</b>, rated ${g.rating}. ` : ``}${this.traits(R, a, g)}.${a.p ? ` <b>Due in about ${weeks(Math.max(7, a.p.due - R.day))}.</b>` : ``}${!sale && a.dam ? ` Out of #${a.dam} by #${a.sire}.` : ``}</p>${sale ? `` : `<div class="bars"><span>Health</span><i><b style="width:${Math.round(a.h * 100)}%"></b></i></div>`}<div class="row"><button class="btn alt sm" data-do="look:${a.id}:${sale ? 1 : 0}">Look it over</button>${sale ? (R.animals.length >= herdMax(R) ? `<span class="muted">Ranch is full</span>` : m < v ? `<span class="muted">${t6(v - m)} short</span>` : `<button class="btn sm" data-do="buyani:${a.id}">Buy, ${t6(v)}</button>`) : `<button class="btn alt sm" data-do="sellani:${a.id}">${this.armA === a.id ? `Tap again to sell` : `Sell, ${t6(v * 0.45)}`}</button>`}</div></article>`;
  },
  ranch_herd(e, R) {
    let list = Object.keys(STOCK).filter((s) => R.animals.some((a) => a.s === s)); list.includes(this.hsp) || (this.hsp = list[0]);
    if (!list.length) return `<p>No animals on the place. Buy some, or leave the fence low and wait for whitetail to move in.</p>`;
    let L = landReport(R), S = STOCK[this.hsp], all = R.animals.filter((a) => a.s === this.hsp).sort((a, b) => (a.x === b.x ? b.g.a - a.g.a : a.x === `m` ? -1 : 1)), f = L.fit(this.hsp);
    return `<div class="seg">${list.map((s) => chip(`hsp:${s}`, `${gv[s].short}, ${R.animals.filter((a) => a.s === s).length}`, s === this.hsp)).join(``)}</div><p class="lead">Likes ${S.home}. ${f > 0.85 ? `Your land suits them.` : f > 0.6 ? `Your land is fair for them.` : `Your land does not suit them, and their health will show it.`} ${S.fact}</p><div class="goods">${all.map((a) => this.animalCard(R, a)).join(``)}</div>`;
  },
  do_hsp(s) { this.hsp = s; this.do_ranch(`herd`); },
  ranch_buy(e, R) {
    this.bsp ||= `axis`; let S = STOCK[this.bsp], L = landReport(R), f = L.fit(this.bsp);
    return `<div class="seg">${Object.keys(STOCK).map((s) => chip(`bsp:${s}`, gv[s].short, s === this.bsp)).join(``)}</div><p class="lead">Likes ${S.home}. ${f > 0.85 ? `Your land suits them.` : f > 0.6 ? `Your land is fair for them.` : `Your land does not suit them well.`} ${S.fact}${this.bsp !== `whitetail` && R.fence !== `high` ? ` <b class="bad">Without a high fence, they may wander off for good.</b>` : ``} New animals come up for sale every two weeks.</p><div class="goods">${R.market.filter((a) => a.s === this.bsp).map((a) => this.animalCard(R, a, 1)).join(``) || `<p class="muted">Sold out until next time.</p>`}</div>`;
  },
  do_bsp(s) { this.bsp = s; this.do_ranch(`buy`); },
  do_buyani(id) {
    let e = this.g.save, R = e.ranch, a = R.market.find((n) => n.id === Number(id)), v = a && worth(R, a); if (!a || e.money < v || R.animals.length >= herdMax(R)) return;
    e.money -= v; R.market = R.market.filter((n) => n !== a); R.animals.push(a); note(R, `Bought ${aniName(a, 1)} for ${t6(v)}.`); this.g.audio.ui(`buy`); this.g.persist(); this.keepScroll(() => this.do_ranch(`buy`));
  },
  do_sellani(id) {
    id = Number(id); if (this.armA !== id) { this.armA = id; return this.keepScroll(() => this.do_ranch(`herd`)); }
    let e = this.g.save, R = e.ranch, a = R.animals.find((n) => n.id === id); this.armA = null; if (!a) return;
    let v = Math.round(worth(R, a) * 0.45); e.money += v; R.animals = R.animals.filter((n) => n !== a); note(R, `Sold ${aniName(a, 1)} for ${t6(v)}.`); this.g.audio.ui(`buy`); this.g.persist(); this.keepScroll(() => this.do_ranch(`herd`));
  },
  do_look(id, sale) {
    let R = this.g.save.ranch, a = (sale === `1` ? R.market : R.animals).find((n) => n.id === Number(id)); if (!a) return;
    let g = genome(R, a); this.g.showcase(u4(g));
    this.show(`animal`, `<section class="sheet side">${i6(sale === `1` ? `For sale` : `${aniName(a)}`, ``, sale === `1` ? `ranch:buy` : `ranch:herd`)}<div class="plaque"><h3>${gv[a.s].name}, ${g.detail.toLowerCase()}</h3><p><b>${g.scoreText}</b>, rated ${g.rating}</p><p>${this.traits(R, a, g)}.</p><dl class="facts">${[[`Weight`, `${Math.round(g.weight)} lb`], [`Age`, `${ageOf(R, a).toFixed(1)} yr`], [`Coat`, g.morphName], [`Health`, `${Math.round(a.h * 100)}%`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(``)}</dl></div></section>`);
  },
  ranchNews() {
    let R = this.g.save.ranch, n = R?.news || []; if (!R || !n.length) return ``; R.news = [];
    return `<div><h3>At ${e6(R.name)}</h3>${n.map((e) => `<p class="${e.kind}" style="margin:3px 0">${e6(e.text)}</p>`).join(``)}</div>`;
  },

  // ----- Planner -----
  do_plan() {
    let R = this.g.save.ranch; if (!R) return this.do_ranch();
    this.pl ||= { cat: `land`, x: 0, z: 0, zoom: 1 }; Object.assign(this.pl, { it: null, sel: null, err: `` });
    this.show(`plan`, `<section class="sheet plan-s">${i6(`Plan and build`, `<span id="pcash"></span>`, this.g.hunt ? `planback` : `ranch:office`)}<div class="pl"><div class="pv"><canvas></canvas><div class="pz"><button data-do="pzoom:1" aria-label="Zoom in">+</button><button data-do="pzoom:-1" aria-label="Zoom out">−</button></div></div><aside class="pa"></aside></div></section>`);
    this.planInput(this.el.querySelector(`.pv canvas`)); this.planPanel();
  },
  do_planback() { let c = this.pl?.changed; this.pl.changed = 0; c ? this.g.rejoinRanch() : this.do_pause(); },
  planBase(R) { let L = planLand(R); this.pbKey === L.key || ((this.pbKey = L.key), (this.pb = w3(L.T, 1000))); return L.T; },
  planView(c) { let P = this.pl, size = PLOTS[this.g.save.ranch.plot].size, w = c.clientWidth, h = c.clientHeight, k = (Math.min(w, h) / size) * P.zoom, mx = Math.max(0, size / 2 - w / 2 / k), mz = Math.max(0, size / 2 - h / 2 / k); P.x = X(P.x, -mx, mx); P.z = X(P.z, -mz, mz); return { w, h, k, size, px: (x) => (x - P.x) * k + w / 2, pz: (z) => (z - P.z) * k + h / 2, wx: (e) => (e - w / 2) / k + P.x, wz: (e) => (e - h / 2) / k + P.z }; },
  planDraw() {
    let c = this.el.querySelector(`.pv canvas`), R = this.g.save.ranch, P = this.pl; if (!c || !R) return;
    this.planBase(R); let V = this.planView(c), dpr = Math.min(2, devicePixelRatio || 1); c.width = V.w * dpr; c.height = V.h * dpr;
    let f = c.getContext(`2d`); f.scale(dpr, dpr); landPaint(f, V, R, { base: this.pb, sel: P.sel, it: P.it, err: P.err, man: this.g.hunt && this.g.player.pos, hide: P.it?.moving });
  },
  planPaint(f, V, R, { base, sel, it, err, man, hide, small }) {
    f.fillStyle = `#cfd9bb`; f.fillRect(0, 0, V.w, V.h); f.drawImage(base, V.px(-V.size / 2), V.pz(-V.size / 2), V.size * V.k, V.size * V.k);
    let line = (pts, w, col, dash = []) => { f.strokeStyle = col; f.lineWidth = w; f.setLineDash(dash); f.lineCap = `round`; f.beginPath(); pts.forEach(([x, z]) => f.lineTo(V.px(x), V.pz(z))); f.stroke(); f.setLineDash([]); };
    let ring = (x, z, r, col, fill, dash = []) => { f.beginPath(); f.arc(V.px(x), V.pz(z), r * V.k, 0, 7); fill && ((f.fillStyle = fill), f.fill()); f.strokeStyle = col; f.lineWidth = 2; f.setLineDash(dash); f.stroke(); f.setLineDash([]); };
    let n = V.size / 2 - 24; R.fence !== `none` && line([[-n, -n], [n, -n], [n, n], [-n, n], [-n, -n]], R.fence === `high` ? 4 : 2, R.fence === `high` ? `#3a3f3c` : `#6b5a45`);
    let one = (e, ghost, bad) => {
      let b = BUILDS[e.t], wait = !ghost && e.ready > R.day, col = ghost ? (bad ? `#c0221c` : `#e8560f`) : wait ? `#e8560f` : `#1f2a24`, dash = wait || ghost ? [6, 5] : [], hot = sel === e.id;
      if (b.shape === `circle`) ring(e.x, e.z, b.sizes[e.size][1], hot ? `#e8560f` : col, ghost ? `#e8560f33` : e.t === `plot` ? `#5f9a3ab0` : e.t === `clear` || e.t === `cedar` || e.t === `thin` ? `#efe7b466` : null, dash);
      else if (e.pts) { e.t === `road` && !wait && !ghost ? hot && line(e.pts, 5, `#e8560f`) : line(e.pts, Math.max(small ? 1.5 : 2.5, b.cut || e.t === `lane` || e.t === `trail` ? b.w * V.k * 0.6 : small ? 2 : 3), hot ? `#e8560f` : ghost || wait ? col : b.fence && !working(e) ? `#c0221c` : b.cut || e.t === `lane` ? `#efe7b4cc` : e.t === `trail` ? `#c9b78acc` : b.high ? `#3a3f3c` : `#6b5a45`, dash); ghost && e.pts.forEach(([x, z]) => ring(x, z, 5 / V.k, col, `#fff`)); }
      else if (b.shape === `bridge`) { if (e.span) { line([[e.span.x1, e.span.z1], [e.span.x2, e.span.z2]], Math.max(8, b.w * V.k + 4), hot ? `#e8560f` : col); line([[e.span.x1, e.span.z1], [e.span.x2, e.span.z2]], Math.max(4, b.w * V.k), wait || ghost ? `#ffd9bd` : { ford: `#c9c6bd`, timber: `#c69c62`, steel: `#8d9296`, stone: `#e2d6b4` }[b.like || e.t]); } else ring(e.x, e.z, 8 / V.k, `#c0221c`, `#c0221c33`); }
      else {
        let x = V.px(e.x), z = V.pz(e.z);
        if (b.blind) { let a = e.a || 0; f.beginPath(); f.moveTo(x, z); f.arc(x, z, 60 * V.k, Math.PI / 2 - a - 0.45, Math.PI / 2 - a + 0.45); f.closePath(); f.fillStyle = ghost || hot ? `#e8560f3a` : `#1f2a2422`; f.fill(); }
        let big = small ? 8.5 : 13; f.beginPath(); f.arc(x, z, big, 0, 7); f.fillStyle = !ghost && !wait && !working(e) ? `#f3b8a4` : `#eef0df`; f.fill(); f.lineWidth = 2; f.strokeStyle = hot ? `#e8560f` : col; f.setLineDash(dash); f.stroke(); f.setLineDash([]);
        f.save(); f.translate(x, z); b.turn && !b.blind && f.rotate(-(e.a || 0)); f.scale(small ? 0.6 : 0.95, small ? 0.6 : 0.95); f.strokeStyle = f.fillStyle = hot || wait || ghost ? col === `#1f2a24` ? `#e8560f` : col : `#1f2a24`; f.lineWidth = 2; f.lineCap = `round`; (T3[e.t] || T3[b.type])(f); f.restore();
      }
    };
    let order = { circle: 0, path: 1, line: 2, bridge: 3, spot: 4 }; [...R.items].sort((a, b) => order[BUILDS[a.t].shape] - order[BUILDS[b.t].shape]).forEach((e) => e.id !== hide && one(e));
    let cz = V.size / 2 - 62; f.save(); f.translate(V.px(22), V.pz(cz + 8)); f.fillStyle = `#1f2a24`; T3.camp(f); if (small) { f.restore(); return; } f.font = `700 13px 'National Park Variable', sans-serif`; f.lineWidth = 4; f.strokeStyle = `#e7ebd9`; f.strokeText(`Camp`, 12, 5); f.fillText(`Camp`, 12, 5); f.restore();
    man && ring(man.x, man.z, 6 / V.k, `#fff`, `#e8560f`);
    it && one(it, 1, err);
  },
  planPanel() {
    let R = this.g.save.ranch, P = this.pl, a = this.el.querySelector(`.pa`), T = this.planBase(R), m = this.g.save.money; if (!a) return;
    this.el.querySelector(`#pcash`).textContent = t6(m);
    let h, sel = R.items.find((e) => e.id === P.sel);
    if (P.it) {
      let it = P.it, b = BUILDS[it.t], placed = it.x !== void 0 || it.pts?.length, c = it.moving ? moveCost(R, it) : buildCost(it, it.span); P.err = placed ? planCheck(R, T, it) : ``;
      let ready = placed && !P.err, len = it.span ? `${Math.round(it.span.L * 3.28)} feet across. ` : it.pts?.length > 1 ? `${Math.round(segLen(it.pts) * p4)} yards. ` : ``;
      h = `<h3>${b.name}</h3><p>${b.desc}</p>${b.sizes && !it.moving ? `<div class="seg">${b.sizes.map((s, i) => chip(`psize:${i}`, `${s[0]}, ${t6(s[2])}`, it.size === i)).join(``)}</div>` : ``}<p class="${P.err && placed ? `bad` : ``}">${!placed ? `<b>${b.shape === `line` || b.shape === `path` ? `Tap where it should start.` : b.shape === `bridge` ? `Tap the water or low spot you want to cross.` : b.snap ? `Tap one of your cross fences.` : `Tap the map to place it.`}</b>` : P.err || `${len}Drag it to move it.`}</p>${b.blind && ready ? `<p>${blindAdvice(R, T, it)}</p>` : ``}<div class="row">${(b.turn || b.shape === `bridge`) && placed ? `<button class="btn alt sm" data-do="pturn:-1">Turn left</button><button class="btn alt sm" data-do="pturn:1">Turn right</button>` : ``}${it.pts?.length ? `<button class="btn alt sm" data-do="pundo">Undo point</button>` : ``}</div><button class="btn" data-do="pbuild" ${ready && m >= c ? `` : `disabled`}>${!placed ? `Build` : ready && m < c ? `${t6(c - m)} short` : `${it.moving ? `Move it here` : `Build`}, ${c ? t6(c) : `free`}`}</button><p class="muted">${it.moving ? `Out of use until the crew sets it up again, about two weeks.` : b.days ? `Takes ${weeks(b.days)}.` : `Ready straight away.`}</p><button class="btn alt sm" data-do="pcancel">Back to the list</button>`;
    } else if (sel) {
      let b = BUILDS[sel.t], wait = sel.ready > R.day, back = Math.round(sel.cost * (wait ? 0.9 : 0.4));
      h = `<h3>${e6(sel.nm || b.name)}</h3><p>${wait ? `Under way, done in ${weeks(sel.ready - R.day)}.` : b.desc}</p>${this.planMore(R, sel, b, wait)}${b.blind ? `<p>${blindAdvice(R, T, sel)}</p>` : ``}${b.turn ? `<div class="row"><button class="btn alt sm" data-do="pturn:-1">Turn left</button><button class="btn alt sm" data-do="pturn:1">Turn right</button></div>` : ``}<button class="btn alt sm" data-do="pdel">${P.armD === sel.id ? `Tap again to ${wait ? `cancel` : `remove`}` : `${wait ? `Cancel it` : `Take it out`}, ${t6(back)} back`}</button><button class="btn alt sm" data-do="pcancel">Back to the list</button>`;
    } else
      h = `<div class="seg">${Object.entries(CATS).map(([k, v]) => chip(`pcat:${k}`, v, k === P.cat)).join(``)}</div><div class="ptools">${Object.entries(BUILDS).filter(([, b]) => b.cat === P.cat && !b.off).map(([k, b]) => `<button data-do="ptool:${k}"><b>${b.name}</b><span>${b.sizes ? `from ${t6(b.sizes[0][2])}` : b.price ? t6(b.price) : `${b.base ? `${t6(b.base)} + ` : ``}$${(b.per / 3.281).toFixed(b.per < 30 ? 2 : 0)} a foot`}</span></button>`).join(``)}</div><p class="muted">${R.items.length ? `Tap anything on the map to turn it or remove it.` : `Pick something to build, then tap the map.`}</p>`;
    a.innerHTML = h; this.planDraw();
  },
  do_pcat(k) { this.pl.cat = k; this.planPanel(); },
  do_ptool(k) { let b = BUILDS[k]; this.pl.sel = null; this.pl.it = { t: k, a: 0, ...(b.sizes ? { size: 0 } : {}), ...(b.shape === `line` || b.shape === `path` ? { pts: [] } : {}) }; this.planPanel(); this.el.querySelector(`.pa`).scrollTop = 0; },
  do_psize(i) { this.pl.it.size = Number(i); this.planPanel(); },
  do_pcancel() { let v = this.pl.it?.moving; this.pl.it = null; this.pl.sel = v || null; this.planPanel(); },
  do_pundo() { this.pl.it.pts.pop(); this.planPanel(); },
  do_pturn(d) {
    let P = this.pl, R = this.g.save.ranch, e = P.it || R.items.find((n) => n.id === P.sel); e.a = (e.a || 0) + (Number(d) * -Math.PI) / 12;
    if (P.it) BUILDS[e.t].shape === `bridge` && this.planSpan(e); else { P.changed = 1; this.g.persist(); }
    this.planPanel();
  },
  planSpan(e) { e.span = spanAt(this.planBase(this.g.save.ranch), e.x, e.z, e.a); },
  do_pzoom(d) { let P = this.pl; P.zoom = X(P.zoom * (Number(d) > 0 ? 1.6 : 1 / 1.6), 1, 6.5); P.it?.x !== void 0 && Number(d) > 0 && ((P.x = P.it.x), (P.z = P.it.z)); this.planDraw(); },
  do_pdel() {
    let P = this.pl, e = this.g.save, R = e.ranch, s = R.items.find((n) => n.id === P.sel); if (!s) return; if (P.armD !== s.id) { P.armD = s.id; return this.planPanel(); }
    P.armD = null; e.money += Math.round(s.cost * (s.ready > R.day ? 0.9 : 0.4)); R.items = R.items.filter((n) => n !== s); P.sel = null; P.changed = 1; this.g.persist(); this.planPanel();
  },
  do_pbuild() {
    if (this.pl.it?.moving) return this.planMoved();
    let P = this.pl, e = this.g.save, R = e.ranch, it = P.it, T = this.planBase(R), c = buildCost(it, it.span); if (planCheck(R, T, it) || e.money < c) return;
    e.money -= c; spend(R, c, `build`, BUILDS[it.t].name); let r = (v) => Math.round(v * 100) / 100; it.x !== void 0 && ((it.x = r(it.x)), (it.z = r(it.z))); it.pts && (it.pts = it.pts.map((p) => p.map(r)));
    R.items.push({ ...it, id: ++R.next, cost: c, ready: R.day + BUILDS[it.t].days }); BUILDS[it.t].feed && (R.items[R.items.length - 1].fill = 1); note(R, `${BUILDS[it.t].days ? `Started work` : `Put up`}: ${BUILDS[it.t].name.toLowerCase()}, ${t6(c)}.`); P.it = null; P.changed = 1; this.g.audio.ui(`buy`); this.g.persist(); this.planPanel();
    let a = this.el.querySelector(`.pa`); a.insertAdjacentHTML(`afterbegin`, `<p class="good"><b>${BUILDS[it.t].days ? `The crew is on it.</b> Go on a hunt or skip ahead to see it finished.` : `It is up and working.</b>`}</p>`); a.scrollTop = 0;
  },
  planPlace(x, z, move) {
    let P = this.pl, it = P.it, b = BUILDS[it.t], R = this.g.save.ranch, T = this.planBase(R);
    if (it.pts) {
      if (b.fence) [x, z] = fenceSnap(R, it, x, z, move ? P.hold : it.pts.length);
      if (move) it.pts[P.hold] = [x, z]; else if (b.shape === `line` && it.pts.length >= 2) it.pts[1] = [x, z]; else it.pts.length < 8 && it.pts.push([x, z]);
    } else {
      if (b.snap) { it.on = 0; for (let e of R.items) if (BUILDS[e.t].fence) for (let i = 1; i < e.pts.length; i++) { let p = e.pts[i - 1], q = e.pts[i], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz, L = Math.sqrt(L2), t = X(((x - p[0]) * dx + (z - p[1]) * dz) / L2, 3 / L, 1 - 3 / L), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (d < 18 && L > 7) { it.on = 1; x = p[0] + dx * t; z = p[1] + dz * t; it.a = -Math.atan2(dz, dx); } } }
      let first = it.x === void 0; it.x = x; it.z = z;
      if (b.shape === `bridge`) { (first || !move) && (it.a = bridgeAngle(T, x, z)); this.planSpan(it); }
      if (b.blind && first) { let f = R.items.filter((e) => e.t === `feeder` || e.t === `plot`).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0]; f && (it.a = Math.atan2(f.x - x, f.z - z)); }
    }
  },
  planPick(x, z, V) {
    let best = null, d = 20 / V.k;
    for (let e of this.g.save.ranch.items) {
      let b = BUILDS[e.t], q = b.shape === `circle` ? Math.abs(Math.hypot(e.x - x, e.z - z) - b.sizes[e.size][1]) : e.pts ? u0(e.pts, x, z) : e.span ? u0([[e.span.x1, e.span.z1], [e.span.x2, e.span.z2]], x, z) - 2 : Math.hypot(e.x - x, e.z - z) - 3;
      b.shape === `circle` && Math.hypot(e.x - x, e.z - z) < b.sizes[e.size][1] && (q = Math.min(q, 19 / V.k));
      q < d && ((d = q), (best = e));
    }
    return best;
  },
  planInput(c) {
    let P = this.pl, ptr = new Map(), start = null, pinch = 0;
    c.addEventListener(`pointerdown`, (e) => {
      try { c.setPointerCapture(e.pointerId); } catch {}
      let r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, V = this.planView(c); ptr.set(e.pointerId, [x, y]);
      if (ptr.size === 2) { let [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); start = null; return; }
      let grab = null, it = P.it;
      if (it) (it.pts || (it.x !== void 0 ? [[it.x, it.z]] : [])).forEach(([a, b], i) => { Math.hypot(V.px(a) - x, V.pz(b) - y) < 30 && (grab = i); });
      start = { x, y, px: P.x, pz: P.z, grab, moved: 0 };
    });
    c.addEventListener(`pointermove`, (e) => {
      if (!ptr.has(e.pointerId)) return; let r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; ptr.set(e.pointerId, [x, y]);
      if (ptr.size === 2) { let [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); pinch && (P.zoom = X((P.zoom * d) / pinch, 1, 6.5)); pinch = d; return this.planDraw(); }
      if (!start) return; if (!start.moved && Math.hypot(x - start.x, y - start.y) < 8) return; start.moved = 1; let V = this.planView(c);
      if (start.grab !== null) { P.hold = start.grab; this.planPlace(V.wx(x), V.wz(y), 1); P.err = planCheck(this.g.save.ranch, this.planBase(this.g.save.ranch), P.it); this.planDraw(); }
      else { P.x = start.px - (x - start.x) / V.k; P.z = start.pz - (y - start.y) / V.k; this.planDraw(); }
    });
    let up = (e) => {
      if (!ptr.delete(e.pointerId)) return; let s = start; start = null; if (!s || e.type === `pointercancel`) return; let V = this.planView(c);
      if (s.moved) return s.grab !== null && this.planPanel();
      let x = V.wx(s.x), z = V.wz(s.y); if (P.it) this.planPlace(x, z, 0); else P.sel = this.planPick(x, z, V)?.id ?? null; P.armD = null; this.planPanel();
    };
    c.addEventListener(`pointerup`, up); c.addEventListener(`pointercancel`, up);
    c.addEventListener(`wheel`, (e) => { e.preventDefault(); P.zoom = X(P.zoom * (e.deltaY < 0 ? 1.15 : 0.87), 1, 6.5); this.planDraw(); }, { passive: !1 });
    new ResizeObserver(() => c.isConnected && this.planDraw()).observe(c);
  },
});

// ----- Going there and coming back -----
var trip = async (title, text, work) => {
  let e = document.createElement(`div`); e.className = `trip`; e.innerHTML = `<b>${title}</b><span>${text}</span>`; document.body.append(e);
  await new Promise((r) => setTimeout(r, 80)); try { await work(); } finally { e.remove(); }
};
Object.assign(Object.getPrototypeOf(l6), {
  async visitRanch(hour, at) {
    let e = this.save, R = e.ranch; if (!R || this.busy) return; this.busy = !0;
    try {
      await trip(e6(R.name), at ? `Marking it out` : `Unlocking the gate`, async () => {
        e.region !== `ranch` && (e.home = e.region); e.region = `ranch`; this.persist();
        let k = landKey(R); (regionKey(this.world.region) !== `ranch` || this.ranchKey !== k) && (await this.rebuild(), (this.ranchKey = k));
      });
      this.startHunt({ mission: `ranch`, weapon: e.weapon, hour: hour ?? 6.8 });
      if (at) { this.player.pos.set(at.x, 0, at.z); this.player.pos.y = this.world.groundAt(at.x, at.z); this.player.cam.yaw = this.player.view.yaw = at.yaw; Object.assign(this.hunt.car, { yaw: at.car[2] }); this.hunt.car.pos.set(at.car[0], 0, at.car[1]); this.hunt.car.pos.y = this.world.groundAt(at.car[0], at.car[1]); this.hunt.car.place(0); }
    } finally { this.busy = !1; }
  },
  async rejoinRanch() {
    let p = this.player.pos, c = this.hunt.car, at = { x: p.x, z: p.z, yaw: this.player.cam.yaw, car: [c.pos.x, c.pos.z, c.yaw] }, hour = this.world.sky.hour;
    this.hunt.rejoin = !0; let { haul, stat, lvl0 } = this.hunt.end(); this.save.stats.hunts--; this.hunt = null;
    await this.visitRanch(hour, at); this.hunt && Object.assign(this.hunt, { haul, stat, lvl0 });
  },
});
var landKey = (R) => JSON.stringify([R.plot, R.name, R.fence, R.items.map((e) => [e.id, e.a, e.ready <= R.day])]);
var w3trough = (w) => (w.region.ranch ? w.region.landmarks.filter((e) => e.type === `trough`).map((e) => [e.x + 2, e.z + 2]) : []);
var ranchLose = (save, g) => { let R = save.ranch; g.rid && R && (R.animals = R.animals.filter((a) => a.id !== g.rid)); };

// In deep water animals swim with their backs out, and a dead one floats.
var swim = (a, T) => {
  if (a.S.swim) return wetY(a, T);
  let h = T.waterDepth(a.pos.x, a.pos.z), H = a.body.plan.height; if (h <= 0 || a.alt > 0.5) return 0;
  return a.dead ? Math.max(0, h - 0.12) : Math.max(-Math.min(h * 0.7, 0.35 * H), h - 0.8 * H);
};
