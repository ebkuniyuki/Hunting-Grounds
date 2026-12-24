
// ---------- Ranch expansion: more land, more kinds of animals, planting, buildings, guests, owning several properties ----------
var AFRICAN = [`impala`, `kudu`, `nyala`, `sable`, `gnu`, `zebra`, `waterbuck`, `eland`], TEXAN = [`whitetail`, `muley`, `elk`, `axis`, `blackbuck`, `oryx`];
Object.assign(STOCK, {
  muley: { price: { m: 1500, f: 700 }, au: 0.2, gest: 200, mature: 1.5, life: 10.5, twins: 0.4, season: [310, 350], open: 0.6, home: `broken brush and open slopes`, fact: `Breeds in late November.`, young: `fawn` },
  elk: { price: { m: 4200, f: 2300 }, au: 0.6, gest: 250, mature: 2.2, life: 14, twins: 0, season: [255, 300], open: 0.6, home: `meadows with timber close by`, fact: `Bulls gather cows in the fall. Eats as much as three deer.`, young: `calf` },
  impala: { price: { m: 900, f: 520 }, au: 0.14, gest: 195, mature: 1.4, life: 11, twins: 0, open: 0.55, home: `the edge between brush and grass`, fact: `Does best in a group.`, young: `lamb` },
  kudu: { price: { m: 5200, f: 2400 }, au: 0.36, gest: 260, mature: 2.2, life: 13, twins: 0, open: 0.4, home: `thick brush and wooded hills`, fact: `Bulls take six years or more to grow full spirals.`, young: `calf` },
  nyala: { price: { m: 3900, f: 1900 }, au: 0.22, gest: 220, mature: 1.6, life: 12, twins: 0, open: 0.35, home: `cover close to water`, fact: `Shy. Give it woods.`, young: `lamb` },
  sable: { price: { m: 9500, f: 6000 }, au: 0.45, gest: 265, mature: 2.5, life: 15, twins: 0, open: 0.55, home: `open woods with tall grass`, fact: `The most valuable antelope a ranch can raise.`, young: `calf` },
  gnu: { price: { m: 1500, f: 1100 }, au: 0.42, gest: 250, mature: 2, life: 15, twins: 0, open: 0.85, home: `short open grass`, fact: `Hardy and always in a crowd.`, young: `calf` },
  zebra: { price: { m: 2600, f: 2900 }, au: 0.62, gest: 375, mature: 2.5, life: 19, twins: 0, open: 0.8, home: `open grass near water`, fact: `Guests love them. A foal takes over a year.`, young: `foal` },
  waterbuck: { price: { m: 2700, f: 1400 }, au: 0.45, gest: 275, mature: 2.2, life: 13, twins: 0, open: 0.65, home: `grass beside water`, fact: `Never far from a drink.`, young: `calf` },
  eland: { price: { m: 6500, f: 3900 }, au: 0.95, gest: 275, mature: 2.5, life: 16, twins: 0, open: 0.65, home: `open ground with some shade`, fact: `The largest antelope there is. Feeds like a cow.`, young: `calf` },
});
for (let s in STOCK) STOCK[s].rare ||= (i4[s] || []).filter((e) => e[3]).map((e) => e[0]);
YOUNG.muley ||= `Fawn`; YOUNG.elk ||= `Calf`;
var sellable = (R) => (PLOTS[R.plot].africa ? AFRICAN : [...TEXAN, `impala`, `kudu`, `nyala`, `sable`, `gnu`, `zebra`, `waterbuck`]);

var BUSH = { kinds: [`umbrella`, `knobthorn`, `mopane`, `thornbush`, `baobab`, `termite`, `redrock`], palette: Tv.bushveld.palette, flora: Tv.bushveld.flora, far: Tv.bushveld.far, sky: Tv.bushveld.sky, tall: 1.2, ambience: `bush`, species: [`warthog`, `duiker`] };
Object.assign(PLOTS, {
  bigthicket: { name: `Big Thicket`, county: `Tyler County, East Texas`, price: 12500, level: 4, seed: 3391, size: 500, hills: 5, wood: 0.1, brushy: 0.06, creek: { offset: 30, waves: [[26, 0.017, 1.1], [11, 0.041, 0.4]] }, ponds: [{ x: -120, z: -96, r: 17 }], note: `Tall hardwoods, a slow creek and deep shade. Whitetail and nyala country. You will be cutting lanes.`,
    land: { kinds: [`oak`, `timber`, `bush`, `rock`, `palmetto`], flora: { grove: (x, z) => (a0(x * 0.02 + 4, z * 0.02 + 9, 77, 2) > 0.5 ? `timber` : `oak`), groveK: 0.5, lone: () => `oak`, loneK: 0.08, shrub: `bush`, shrubK: 0.42, odd: (x, z) => (((x * 5.1 + z * 2.7) % 1 + 1) % 1 > 0.6 ? `rock` : `palmetto`) }, palette: { grassA: [122, 138, 84], grassB: [96, 120, 70], dry: [160, 154, 104], dirt: [150, 108, 80], rock: [132, 126, 112], mud: [84, 68, 52] } } },
  pecos: { name: `Rimrock`, county: `Brewster County, West Texas`, price: 18500, level: 5, seed: 8127, size: 660, hills: 27, wood: -0.16, brushy: -0.03, ponds: [{ x: 128, z: 60, r: 14 }], note: `Big, dry and steep. Mule deer, elk and oryx do well. One tank of water, so plan for more.`,
    land: { kinds: [`juniper`, `mesquite`, `pear`, `rock`, `bush`], flora: { grove: () => `juniper`, groveK: 0.3, lone: () => `mesquite`, loneK: 0.05, shrub: `bush`, shrubK: 0.24, odd: (x, z) => (((x * 5.1 + z * 2.7) % 1 + 1) % 1 > 0.55 ? `rock` : `pear`) }, palette: { grassA: [196, 172, 122], grassB: [166, 152, 104], dry: [212, 186, 136], dirt: [186, 142, 102], rock: [168, 138, 112], mud: [126, 98, 74] } } },
  gamefarm: { name: `Marula Game Farm`, county: `Limpopo, South Africa`, price: 36000, level: 7, africa: 1, local: `impala`, seed: 4402, size: 600, hills: 12, wood: 0.02, brushy: 0.05, ponds: [{ x: -110, z: 40, r: 19 }], note: `Red dirt, thorn trees and a good pan. Seven impala live here. Stock kudu, sable and zebra.`, land: BUSH },
  reserve: { name: `Leadwood Reserve`, county: `Limpopo, South Africa`, price: 68000, level: 10, africa: 1, local: `impala`, seed: 9310, size: 760, hills: 17, wood: -0.02, brushy: 0.02, creek: { offset: 20, waves: [[44, 0.0098, 1.4], [18, 0.026, 0.2]] }, ponds: [{ x: -196, z: -150, r: 24 }, { x: 180, z: 150, r: 18 }], note: `The big one. A river, two pans and room for eland. Built for guests.`, land: BUSH },
});
for (let k in PLOTS) PLOTS[k].level ||= RANCH_LEVEL;

// ----- Planting and buildings -----
Object.assign(BUILDS, {
  grove: { cat: `land`, name: `Plant shade trees`, shape: `circle`, sizes: [[`Small`, 11, 320], [`Medium`, 17, 700], [`Large`, 25, 1400]], days: 56, plant: `woods`, desc: `Young trees from the nursery. Shade and cover for animals that like woods.` },
  cover: { cat: `land`, name: `Plant brush`, shape: `circle`, sizes: [[`Small`, 11, 180], [`Medium`, 17, 390], [`Large`, 25, 800]], days: 42, plant: `brush`, desc: `Thickets to bed in. Also hides you on the way to a blind.` },
  cabin: { cat: `home`, name: `Guest cabin`, shape: `spot`, price: 4200, days: 42, turn: 1, r: 7, desc: `A porch, two bunks and a stove. Paying guests stay here once you open it. Up to three earn money.` },
  barn: { cat: `home`, name: `Storage barn`, shape: `spot`, price: 3200, days: 42, turn: 1, r: 9, desc: `Buy feed by the truckload. Cuts the cost of skipping time by a quarter.` },
  parking: { cat: `home`, name: `Gravel parking`, shape: `spot`, price: 600, days: 14, turn: 1, r: 9, desc: `Guests need somewhere to leave the car. Required for ranch tours.` },
  light: { cat: `home`, name: `Yard light`, shape: `spot`, price: 220, days: 14, r: 2, desc: `Comes on at dusk. Guests like to find the door.` },
});
Object.assign(CATS, { home: `Buildings` });
Object.assign(FENCES, {});
var wallOf = (t, w, h, d, y, col, r) => { for (let i = 0; i < h / 0.24; i++) t.box([0, y + 0.12 + i * 0.24, 0], [w + (i % 2 ? 0.05 : 0), 0.235, d + (i % 2 ? 0.05 : 0)], cv(col, r)); };
var gable = (t, w, d, y, rise, col) => { let a = Math.atan2(rise, d / 2), L = Math.hypot(rise, d / 2) + 0.35; for (let k of [1, -1]) t.box([0, y + rise / 2 - 0.04, (k * d) / 4 + k * 0.1], [w + 0.7, 0.09, L], col, 0, [k * a, 0, 0]); for (let i = 0; i < 5; i++) { let f = i / 5; t.box([0, y + rise * (f + 0.1), 0], [w - 0.05, rise / 5 + 0.02, d * (1 - f - 0.1)], $(0x6d5238)); } };
var glowAt = (g, x, y, z, size, sky, lamp) => {
  let m = new fs(new cu(size, size), new yu({ transparent: !0, depthWrite: !1, blending: 2, uniforms: { uK: { value: 0 } }, vertexShader: `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 vU; uniform float uK; void main(){ float d=max(0.,1.-length(vU)); gl_FragColor=vec4(vec3(1.,.78,.42)*d*d*uK,1.); }` }));
  m.position.set(x, y, z); m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(cam.quaternion); m.material.uniforms.uK.value = lamp * X(1 - sky.daylight * 1.6); }; g.add(m); return m;
};
Object.assign(fv, {
  cabin(r, i, T) {
    let t = new p0(), log = $(0x7a5637), dk = $(0x3b2c20), w = 5.2, d = 4; t.box([0, 0.12, 0.5], [w + 0.5, 0.5, d + 2.1], $(0x6a5a48)); wallOf(t, w, 2.4, d, 0.36, log, r); gable(t, w, d, 2.7, 1.5, $(0x4d5a52));
    t.box([0.9, 1.4, d / 2 + 0.05], [0.95, 2, 0.08], dk); for (let x of [-1.4]) { t.box([x, 1.6, d / 2 + 0.05], [1.1, 0.95, 0.07], dk); t.box([x, 1.6, d / 2 + 0.07], [0.95, 0.8, 0.07], [0.95, 0.72, 0.38]); } t.box([-w / 2 - 0.03, 1.6, 0], [0.07, 0.8, 0.95], [0.95, 0.72, 0.38]);
    t.box([0, 2.72, d / 2 + 0.85], [w + 0.5, 0.08, 1.9], $(0x4d5a52), 0, [0.14, 0, 0]); for (let x of [-2.45, 0, 2.45]) dv(t, [x, 0.3, d / 2 + 1.55], [x, 2.6, d / 2 + 1.55], 0.075, log); for (let k of [-1, 1]) dv(t, [2.45 * k, 1.1, d / 2 + 1.55], [(k < 0 ? 0 : 1.5) * k || 0, 1.1, d / 2 + 1.55], 0.04, log);
    for (let y = 0; y < 4.6; y += 0.3) t.box([w / 2 + 0.3, y + 0.15, -0.6], [0.8, 0.29, 0.8], cv($(0x9a8c78), r)); t.box([-1.6, 0.62, d / 2 + 0.9], [0.6, 0.08, 0.55], log); t.box([-1.6, 0.9, d / 2 + 0.66], [0.6, 0.55, 0.07], log);
    let g = uv(lv(t)); return { group: g, radius: 3.4 };
  },
  barn(r) {
    let t = new p0(), red = $(0x7b2d23), w = 8, d = 6.4; for (let k of [-1, 1]) { for (let i = 0; i < 16; i++) t.box([-w / 2 + 0.25 + i * 0.5, 1.7, (k * d) / 2], [0.49, 3.6, 0.1], cv(red, r)); for (let i = 0; i < 13; i++) (k < 0 || Math.abs(i - 6) > 3) && t.box([(k * w) / 2, 1.7, -d / 2 + 0.25 + i * 0.49], [0.1, 3.6, 0.48], cv(red, r)); }
    t.box([w / 2, 3.2, 0], [0.1, 0.6, 3.4], red); gable(t, w, d, 3.45, 2, $(0x8b8f90)); for (let z of [-1.72, 1.72]) t.box([w / 2 + 0.06, 1.6, z], [0.1, 3, 0.16], $(0xe8e0cc)); t.box([w / 2 + 0.06, 3, 0], [0.1, 0.16, 3.6], $(0xe8e0cc)); t.box([0, 0.02, 0], [w, 0.12, d], $(0x6f6047));
    for (let q = 0; q < 6; q++) t.box([-2 + (q % 3) * 1.1, 0.4 + Math.floor(q / 3) * 0.62, -1.6], [1.05, 0.6, 0.7], cv($(0xb99a55), r)); return { group: uv(lv(t)), radius: 4.6 };
  },
  parking(r) { let t = new p0(); t.box([0, -0.02, 0], [11, 0.12, 7], $(0x9d9484)); for (let k = -2; k <= 2; k++) t.box([k * 2.4, 0.13, -2.9], [1.7, 0.18, 0.18], cv($(0x7a5637), r)); for (let k of [-1, 1]) dv(t, [5.4 * k, -0.3, 3.4], [5.4 * k, 0.9, 3.4], 0.08, $(0x7a5637)); return { group: uv(lv(t)), radius: 0 }; },
  light(r, i, T) { let t = new p0(); dv(t, [0, -0.5, 0], [0, 4.2, 0], 0.08, $(0x5b4632)); dv(t, [0, 4.05, 0], [0.8, 4.25, 0], 0.035, $(0x3a3e40)); t.box([0.8, 4.2, 0], [0.36, 0.1, 0.36], $(0x3a3e40)); t.box([0.8, 4.11, 0], [0.22, 0.09, 0.22], [1, 0.9, 0.62]); let g = uv(lv(t)); g.userData.lamp = [0.8, 0.12, 0, 15]; return { group: g, radius: 0.2 }; },
});
Object.assign(T3, {
  cabin: (e) => { e.beginPath(); e.moveTo(-8, 0); e.lineTo(0, -8); e.lineTo(8, 0); e.moveTo(-6, 0); e.lineTo(-6, 7); e.lineTo(6, 7); e.lineTo(6, 0); e.stroke(); },
  barn: (e) => { e.beginPath(); e.moveTo(-8, 7); e.lineTo(-8, -2); e.lineTo(-4, -7); e.lineTo(4, -7); e.lineTo(8, -2); e.lineTo(8, 7); e.closePath(); e.moveTo(-3, 7); e.lineTo(-3, 1); e.lineTo(3, 1); e.lineTo(3, 7); e.stroke(); },
  parking: (e) => { e.strokeRect(-7, -7, 14, 14); e.font = `800 12px sans-serif`; e.textAlign = `center`; e.fillText(`P`, 0, 4.5); },
  light: (e) => { e.beginPath(); e.arc(0, -3, 4, 0, 7); e.fill(); e.moveTo(0, 0); e.lineTo(0, 8); e.stroke(); },
});
{
  let P = d0.prototype, woods = P.woods, brush = P.brush, keep = P.keep;
  let grown = (R, k, x, z) => { let m = 0; for (let e of R.plants) if (!k || e.k === k) { let d = Math.hypot(x - e.x, z - e.z); d < e.r && (m = Math.max(m, 1 - Q(e.r * 0.75, e.r, d))); } return m; };
  P.woods = function (x, z) { let v = woods.call(this, x, z), R = this.region; return R.plants?.length ? Math.max(v, grown(R, `woods`, x, z)) : v; };
  P.brush = function (x, z) { let v = brush.call(this, x, z), R = this.region; return R.plants?.length ? Math.max(v, grown(R, `brush`, x, z)) : v; };
  P.keep = function (x, z) { let v = keep.call(this, x, z), R = this.region; return R.plants?.length ? Math.max(v, grown(R, null, x, z)) : v; };
  let reg = ranchRegion;
  ranchRegion = (R) => {
    let r = reg(R), P = PLOTS[R.plot], L = P.land; r.plants = R.items.filter((e) => BUILDS[e.t].plant && e.ready <= R.day).map((e) => ({ x: e.x, z: e.z, r: BUILDS[e.t].sizes[e.size][1], k: BUILDS[e.t].plant }));
    if (L) { Object.assign(r, { kinds: L.kinds, palette: { ...r.palette, ...L.palette }, flora: L.flora }); for (let k of [`far`, `sky`, `tall`, `ambience`, `species`]) L[k] && (r[k] = L[k]); } P.africa && (r.dress = Tv.bushveld.dress); return r;
  };
  // Yard lights and windows glow after dark: x, z, strength, height, reach
  let GLOW = { light: [0.8, 0, 1, 3.9, 3.4], cabin: [-1.4, 2.3, 0.6, 1.5, 2.6], house: [-1.9, 4, 0.7, 2.1, 3.6], lodge: [0, 5.4, 0.85, 3, 4.4], bunk: [0, 2.8, 0.55, 1.8, 3.2], office: [-1.1, 2.6, 0.5, 1.7, 2.4] };
  let dress = wv.prototype.dressRanch;
  wv.prototype.dressRanch = function () { dress.call(this); for (let l of this.region.landmarks) if (GLOW[l.type]) { let g = new ci(), c = Math.cos(l.face || 0), s = Math.sin(l.face || 0), [ox, oz, k, gy, gr] = GLOW[l.type], x = l.x + ox * c + oz * s, z = l.z - ox * s + oz * c; g.position.set(x, this.terrain.heightAt(l.x, l.z) + 0.22, z); glowAt(g, 0, gy, 0, gr, this.sky, k); this.scene.add(g); } };
}

// ----- Buying, holding and switching between properties -----
{
  let buy = buyLand; buyLand = (save, plot) => {
    let P = PLOTS[plot], old = save.ranch, L = (save.lands ||= []); if (!P || old?.plot === plot || L.some((e) => e.plot === plot) || r4(save.xp) < P.level || save.money < P.price) return !1;
    save.ranch = null; if (!buy(save, plot)) { save.ranch = old; return !1; } old && L.push(old); return !0;
  };
}
var allLand = (s) => [...(s.ranch ? [s.ranch] : []), ...(s.lands || [])];

// ----- Guests: money that comes in while you are out hunting -----
var GUESTS = {
  tours: { name: `Ranch tours`, desc: `People pay to ride around and take pictures.`, need: (R, h) => (h(`parking`) ? `` : `Build gravel parking first.`), pay: (R, g) => Math.round(g.appeal * 2.4) },
  stay: { name: `Cabin stays`, desc: `Guests rent your cabins.`, need: (R, h) => (h(`cabin`) ? `` : `Build a guest cabin first.`), pay: (R, g) => Math.round(Math.min(3, g.cabins) * (55 + g.appeal * 1.35)) },
  lease: { name: `Hunting lease`, desc: `Hunters pay well, and now and then they take one of your older males.`, need: (R, h) => (h(`ground`, `ladder`, `box`, `tower`) ? `` : `Build a blind first.`), pay: (R, g) => Math.round(g.bulls.length > 1 ? 60 + g.best * 2 : 0) },
};
function guestReport(R) {
  let has = (...t) => R.items.filter((e) => t.includes(e.t) && e.ready <= R.day).length, old = R.animals.filter((a) => a.x === `m` && ageOf(R, a) > STOCK[a.s].mature + 1.5).map((a) => ({ a, r: genome(R, a).rating })), kinds = new Set(R.animals.map((a) => a.s)).size, well = R.animals.reduce((s, a) => s + a.h, 0) / (R.animals.length || 1);
  let best = old.reduce((m, e) => Math.max(m, e.r), 0), parts = [[`Kinds of animals`, Math.min(30, kinds * 6)], [`Size and health of the herd`, Math.min(24, R.animals.length * 0.8) * well], [`Your best male`, best * 0.14], [`Water`, landReport(R).water ? 6 : 0], [`Roads, trails and bridges`, Math.min(10, has(`road`, `trail`, `ford`, `timber`, `steel`, `stone`) * 3)], [`Gates, lights and blinds to look from`, Math.min(16, has(`entrance`, `stonegate`) * 5 + has(`light`) * 1.5 + has(`box`, `tower`, `ladder`) * 2)]].map(([n, v]) => [n, Math.round(v)]);
  return { appeal: Math.min(100, parts.reduce((s, e) => s + e[1], 0)), parts, cabins: has(`cabin`), bulls: old.filter((e) => !e.a.k && !gv[e.a.s].livestock), best, has };
}
function guestPay(R) {
  let g = guestReport(R), sum = 0, G = R.guests || {}; for (let k in GUESTS) if (G[k] && !GUESTS[k].need(R, g.has)) { let p = GUESTS[k].pay(R, g); sum += p; let take = k === `lease` ? 0.22 : GUESTS[k].take || 0, L = g.bulls.filter((e) => R.animals.includes(e.a)).sort((a, b) => a.r - b.r); if (take && p && L.length && Math.random() < take) { let q = L[k === `lease` ? Math.floor(L.length / 2) : L.length - 1], t = q.a; R.animals = R.animals.filter((a) => a !== t); note(R, k === `lease` ? `A lease hunter took ${gv[t.s].short.toLowerCase()} #${t.id}, a fair older male.` : `Your guide's client took ${gv[t.s].short.toLowerCase()} #${t.id}, rated ${Math.round(q.r)}. Mark a male to keep and no client can have him.`); } }
  if (sum) { R.earned = (R.earned || 0) + sum; R.news = [...(R.news || []), { text: `Guests brought in ${t6(sum)} at ${R.name}.`, kind: `good` }].slice(-12); } return sum;
}
{
  // After a real hunt, every property moves on two weeks and guests pay. Skipping time never pays, so it cannot be farmed.
  let tick = ranchTick; ranchTick = (R, hunted) => { let G = R.guests || {}, n = Object.keys(GUESTS).filter((k) => G[k]).length; n && R.animals.forEach((a) => (a.h = Math.max(0.3, a.h - 0.006 * n))); return tick(R, hunted); };
  let up = upkeep; upkeep = (R) => Math.round(up(R) * (R.items.some((e) => e.t === `barn` && e.ready <= R.day) ? 0.75 : 1));
  let end = u3.prototype.end; u3.prototype.end = function () { let s = this.save, real = this.w.time > 220 && !this.rejoin && (!this.w.region.ranch || this.haul.length > 0); for (let R of s.lands || []) real && ranchTick(R); if (real) for (let R of allLand(s)) { let p = guestPay(R); s.money += p; s.stats.earned += p; } return end.call(this); };
}
{
  let P = o6.prototype, office = P.ranch_office, buy = P.ranch_buy;
  P.ranch_office = function (e, R) {
    let g = guestReport(R), G = R.guests || {}, open = Object.keys(GUESTS).filter((k) => G[k] && !GUESTS[k].need(R, g.has)), sum = open.reduce((s, k) => s + GUESTS[k].pay(R, g), 0), L = e.lands || [];
    return `${office.call(this, e, R)}<div class="cols"><div><h3>Guests</h3><p>Your place scores <b>${g.appeal} of 100</b> with visitors.${sum ? ` They pay <b>${t6(sum)}</b> after each hunt you finish.` : ` Open something below and it pays after each hunt you finish.`} Every kind of guest stresses the animals a little.</p>${Object.entries(GUESTS).map(([k, V]) => { let n = V.need(R, g.has); return `<div class="ln gst"><span><b>${V.name}</b><br><small>${V.desc}</small></span>${n ? `<span class="muted">${n}</span>` : `<button class="btn ${G[k] ? `` : `alt`} sm" data-do="guest:${k}">${G[k] ? `Open, ${t6(V.pay(R, g))}` : `Open it, ${t6(V.pay(R, g))}`}</button>`}</div>`; }).join(``)}</div>
<div><h3>What visitors like</h3>${g.parts.map(([n, v]) => `<div class="ln"><span>${n}</span><b>${v}</b></div>`).join(``)}</div></div>
<h3>Your properties</h3>${L.map((q, i) => `<div class="ln"><span><b>${e6(q.name)}</b><br><small>${acres(PLOTS[q.plot])} acres, ${PLOTS[q.plot].county}, ${q.animals.length} animals</small></span><button class="btn alt sm" data-do="swapland:${i}">Manage this one</button></div>`).join(``)}<button class="btn alt sm" style="margin:12px 0" data-do="moreland">${L.length ? `Look at more land` : `Buy a second property`}</button>`;
  };
  P.ranch_buy = function (e, R) { let ok = sellable(R); ok.includes(this.bsp) || (this.bsp = ok[1]); let h = buy.call(this, e, R); return h.replace(/<button data-do="bsp:([a-z]+)"[^>]*>[^<]*<\/button>/g, (m, s) => (ok.includes(s) ? m : ``)); };
  P.do_guest = function (k) { let R = this.g.save.ranch; if (!GUESTS[k] || GUESTS[k].need(R, guestReport(R).has)) return; (R.guests ||= {})[k] = !R.guests[k]; this.g.audio.ui(`note`); this.g.persist(); this.keepScroll(() => this.do_ranch(`office`)); };
  P.do_moreland = function () { this.arm = null; this.landOffice(); };
  P.do_swapland = function (i) { let s = this.g.save, t = s.lands?.[+i]; if (!t) return; s.lands[+i] = s.ranch; s.ranch = t; this.pl = null; this.hsp = this.bsp = null; this.g.persist(); this.do_ranch(`office`); };
  let sell = P.do_sellranch; P.do_sellranch = function () { let s = this.g.save, sure = this.armS; sell.call(this); if (sure && !s.ranch && s.lands?.length) { s.ranch = s.lands.shift(); this.pl = null; this.g.persist(); this.g.save.region === `ranch` || this.do_ranch(`office`); } };
}
var landName = (P) => P.name + (P.africa ? `` : ` Ranch`);
// The side-by-side's lamp is a real light that sits unused on foot, so at night it stands in for the nearest yard light or cabin.
{
  let P = u3.prototype, upd = P.update;
  P.update = function (dt) {
    let r = upd.call(this, dt), w = this.w, L = w.headlamp; if (!L || !w.region.ranch || this.p.ride) return r;
    let dark = X(1 - w.sky.daylight * 1.5), at = this.fly ? this.fly.pos : this.p.pos, best = null, d = 90; if (dark > 0.05) for (let l of w.region.landmarks) if (l.type === `light` || l.type === `cabin`) { let e = Math.hypot(l.x - at.x, l.z - at.z) * (l.type === `cabin` ? 1.4 : 1); e < d && ((d = e), (best = l)); }
    if (!best) { L.intensity = 0; return r; }
    let c = Math.cos(best.face || 0), s = Math.sin(best.face || 0), [ox, oz, y, k] = best.type === `light` ? [0.8, 0, 3.7, 1] : [0, 4.2, 2.2, 0.55]; L.position.set(best.x + ox * c + oz * s, w.terrain.heightAt(best.x, best.z) + y, best.z - ox * s + oz * c); L.intensity = 30 * dark * k; return r;
  };
}
