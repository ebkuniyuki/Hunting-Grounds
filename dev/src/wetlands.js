
// ---------- Southern Wetlands: swimming, flight, calls, sounds, gear, missions ----------
{
  let day = [0, 0, 0, 0, 0, 0.4, 0.95, 1, 1, 0.95, 0.8, 0.65, 0.55, 0.55, 0.65, 0.8, 0.95, 1, 0.7, 0.2, 0, 0, 0, 0];
  let bird = (o) => ({ track: `bird`, herds: 0, scoreUnit: `weight`, wade: 9, swim: !0, bird: !0, waterfowl: !0, gait: `bird`, feeder: 0, water: 0, activity: day, difficulty: 3, walk: 0.5, trot: 1, run: 2.4, ...o });
  Object.assign(gv, {
    gator: { name: `American alligator`, short: `Gator`, plan: `gator`, track: `paw`, trackK: 1.3, group: [1, 1], herds: 0, wade: 9, swim: !0, stop: 11, difficulty: 4, value: 300, xp: 200, scoreUnit: `length`, toughness: 1.8, walk: 0.45, trot: 1.2, run: 3.6, swimSpeed: 2.2, gait: `crawl`,
      senses: { sight: 70, hearing: 60, smell: 40, fov: 2.4 }, nerve: 0.7, curiosity: 0.45, habitat: { woods: 0.1, brush: 0.1, pasture: 0, wet: 0.6, open: 1 }, feeder: 0, water: 0,
      activity: [0.7, 0.7, 0.6, 0.6, 0.5, 0.5, 0.6, 0.7, 0.7, 0.6, 0.45, 0.4, 0.4, 0.4, 0.45, 0.6, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.7, 0.7], calls: { hatchling: 0.8 }, weight: { m: [430, 150], f: [190, 45] }, noise: `hiss`,
      where: `Mud banks at midday, open water the rest of the time`, tip: `Only the head counts. Aim just behind the eyes. A hatchling call brings big ones over to look. Scared ones sink, so wait for them to come up.` },
    mallard: bird({ name: `Mallard`, short: `Mallard`, plan: `mallard`, group: [3, 7], stop: 14, difficulty: 2, value: 22, xp: 40, toughness: 0.09, swimSpeed: 0.7, flySpeed: 17, senses: { sight: 95, hearing: 60, smell: 0, fov: 3 }, nerve: 0.4, curiosity: 0.45,
      habitat: { woods: 0.1, brush: 0, pasture: 0.2, wet: 1, open: 0.8 }, calls: { duckcall: 0.95 }, weight: { m: [2.7, 0.3], f: [2.4, 0.25] }, noise: `quack`, where: `Open water and flooded grass`, tip: `Set up by open water at first light. A duck call turns a passing flock. Shoot when they set their wings to land, and aim ahead of a bird that is crossing.` }),
    woodduck: bird({ name: `Wood duck`, short: `Wood duck`, plan: `woodduck`, trackK: 0.85, group: [2, 5], stop: 14, value: 26, xp: 45, toughness: 0.08, swimSpeed: 0.7, flySpeed: 19, senses: { sight: 85, hearing: 65, smell: 0, fov: 3 }, nerve: 0.35, curiosity: 0.35,
      habitat: { woods: 0.6, brush: 0.2, pasture: 0, wet: 1, open: 0.4 }, calls: { duckcall: 0.6 }, weight: { m: [1.5, 0.15], f: [1.35, 0.13] }, noise: `whistle`, where: `Flooded timber`, tip: `Fast and low through the flooded trees at dawn. Wait at the edge of the timber.` }),
    goose: bird({ name: `Canada goose`, short: `Goose`, plan: `goose`, trackK: 1.5, group: [4, 8], stop: 20, value: 40, xp: 70, toughness: 0.17, walk: 0.7, trot: 1.4, run: 3, swimSpeed: 0.8, flySpeed: 16, senses: { sight: 120, hearing: 80, smell: 0, fov: 3 }, nerve: 0.35, curiosity: 0.4,
      habitat: { woods: 0, brush: 0, pasture: 0.8, wet: 0.6, open: 1 }, calls: { goosecall: 0.95 }, weight: { m: [9.5, 1.6], f: [8.2, 1.3] }, noise: `honk`, where: `Big water and open ground`, tip: `Feeds on open ground and rests on big water. A goose call works from a long way off. Bring a gun that reaches.` }),
  });
  Object.assign(i4, {
    gator: [[`gator_olive`, `Olive`, 70], [`gator_black`, `Dark`, 29], [`gator_leucistic`, `Leucistic`, 0.35, 3]],
    mallard: [[`mallard_greenhead`, `Wild type`, 96], [`mallard_blonde`, `Blonde`, 2, 1], [`mallard_blackcross`, `Black cross`, 1.5, 1]],
    woodduck: [[`woodduck_wood`, `Wild type`, 98], [`woodduck_blonde`, `Blonde`, 1.2, 2]],
    goose: [[`goose_canada`, `Canada`, 97], [`goose_pale`, `Leucistic`, 1, 2]],
  });
  SCORED.gator = (v) => {
    v.sex === `f` && (v.size *= 0.82); v.legend && ((v.size = 1.41), (v.weight = 940)); let ft = 9.97 * v.size;
    v.score = v.length = ft; v.scoreText = `${Math.floor(ft)}' ${Math.floor((ft % 1) * 12)}"`; v.rating = a4([[4, 4], [7, 12], [9, 28], [10, 42], [11, 60], [12, 76], [13, 90], [14, 100]], ft); v.detail = ft > 11.5 ? `Big bull` : v.sex === `m` ? `Bull` : `Cow`;
  };
  // A few birds carry a leg band: a prize, and worth a story
  let fowl = (pts, m, f) => (v, i) => { let w = v.sex === `m` ? m : f; v.score = v.weight; v.scoreText = `${v.weight.toFixed(1)} lb ${w}`; v.rating = a4(pts, v.weight) * (v.sex === `m` ? 1 : 0.8); v.detail = w[0].toUpperCase() + w.slice(1); i.chance(0.035) && ((v.band = !0), (v.rare = Math.max(v.rare, 1)), (v.morphName += `, leg band`)); };
  SCORED.mallard = fowl([[1.8, 4], [2.5, 20], [2.9, 40], [3.2, 62], [3.5, 85], [3.8, 100]], `drake`, `hen`);
  SCORED.woodduck = fowl([[1, 4], [1.35, 22], [1.55, 42], [1.7, 62], [1.85, 85], [2.05, 100]], `drake`, `hen`);
  SCORED.goose = fowl([[5, 4], [8, 20], [10, 40], [11.5, 60], [13, 80], [15, 100]], `gander`, `goose`);
}

// How much a swimmer likes a spot to rest or feed
var suits = (T, S, x, z, rest) => {
  let d = T.waterDepth(x, z), H = S.habitat, wd = T.woods(x, z), br = T.brush(x, z), open = 1 - Math.max(wd, br * 0.7), wet = d > 0.02 ? Q(0.02, 0.2, d) * (1 - Q(0.6, 1.3, d)) : 0, deep = Q(0.4, 1, d);
  return rest ? wd * H.woods * 1.2 + br * H.brush + deep * H.open * 1.3 + wet * H.wet * 0.5 : wd * H.woods * 0.6 + br * H.brush * 0.6 + open * H.pasture * (d > 0.08 ? 0.3 : 1) + wet * H.wet + deep * H.open * 0.7;
};
w2.prototype.wetPlan = function () {
  let w = this.w, r = this.r, S = this.S, T = w.terrain, hr = w.sky.hour, c = this.center() || [this.x, this.z], B = T.bound - 10, act = S.activity[Math.floor(hr) % 24] * w.sky.w.activity, type = r.chance(act) ? r.weighted([[`feed`, 3], [`roam`, 1.1]]) : `rest`, best = -1, pt = null, camp = w.region.landmarks[0];
  // Alligators pull out onto a mud bank to warm up
  if (!S.bird && type === `rest` && hr > 8.5 && hr < 17.5 && w.sky.w.rain < 0.3) { let near = T.banks.filter((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 130); near.length && (pt = r.pick(near)); }
  for (let i = 0; i < 16 && !pt; i++) { let a = r.range(0, 6.28), d = r.range(25, type === `roam` ? (S.bird ? 260 : 150) : 95), x = X(c[0] + Math.sin(a) * d, -B, B), z = X(c[1] + Math.cos(a) * d, -B, B), s = suits(T, S, x, z, type === `rest`) + r.range(0, 0.35); Math.hypot(x - camp.x, z - camp.z) < 45 && (s -= 0.6); s > best && ((best = s), (this._p = [x, z])); }
  pt ||= this._p || c;
  this.goal = { type: type === `roam` ? `feed` : type, x: pt[0], z: pt[1] };
  let gap = Math.hypot(pt[0] - c[0], pt[1] - c[1]), k = 3 + Math.min(4, this.members.length);
  this.until = w.time + (S.bird && gap > 80 ? gap / S.flySpeed + 8 : gap / S.swimSpeed) + (type === `rest` ? r.range(120, 260) : r.range(80, 200));
  for (let m of this.members) m.slot = S.bird ? [m.r.range(-1, 1) * k, m.r.range(-1, 1) * k] : [0, 0];
};
Object.assign(C2.prototype, {
  // Where swimmers go when scared: birds fly to other water, alligators sink and make for the deep
  escape(x, z) {
    let w = this.w, T = w.terrain, h = this.herd, S = this.S, B = T.bound - 6;
    if (h.fled && w.time - h.fled.t < 4) { this.target = [X(h.fled.p[0] + this.slot[0] * 0.6, -B, B), X(h.fled.p[1] + this.slot[1] * 0.6, -B, B)]; S.bird && ((this.flyT = h.fled.fly), (this.timer = 45)); return; }
    let pool = S.bird && S.habitat.woods > 0.4 && T.timber?.length ? [...T.timber, ...T.open] : T.open || [], want = S.bird ? 230 : 60, best = null, bs = -1e9;
    for (let i = 0; i < 30 && pool.length; i++) { let p = this.r.pick(pool), d = Math.hypot(p[0] - this.pos.x, p[1] - this.pos.z), s = -Math.abs(d - want) + Math.hypot(p[0] - x, p[1] - z) * 0.45; s > bs && ((bs = s), (best = p)); }
    best && (this.target = [best[0], best[1]]);
    S.bird && ((this.flyT = this.r.range(9, 13)), (this.ceil = this.r.range(15, 26)), (this.timer = 45));
    h.fled = { t: w.time, p: this.target, fly: this.flyT };
  },
  // A called flock comes together and lands on the water nearest the caller
  flockIn(x, z) {
    let w = this.w, T = w.terrain, S = this.S, [tx, tz] = this.target, pool = [...T.open, ...(S.habitat.woods > 0.4 ? T.timber : [])].filter((q) => Math.hypot(q[0] - x, q[1] - z) < 60);
    if (pool.length) { let q = pool.reduce((a, b) => (Math.hypot(a[0] - tx, a[1] - tz) < Math.hypot(b[0] - tx, b[1] - tz) ? a : b)); (tx = q[0] + this.r.range(-4, 4)), (tz = q[1] + this.r.range(-4, 4)); }
    (this.target = [tx, tz]), (this.calledAt = w.time);
    if (!S.bird) return;
    Math.hypot(tx - this.pos.x, tz - this.pos.z) > 40 && ((this.flyT = 30), (this.ceil = this.r.range(12, 19)));
    for (let m of this.herd.members) { if (m === this || m.dead || m.state === `flee` || m.state === `wounded`) continue; (m.target = [tx + m.slot[0] * 0.5, tz + m.slot[1] * 0.5]), (m.caller = [x, z]), m.go(`investigate`, 70), (m.calledAt = w.time), (m.flyT = this.flyT), (m.ceil = this.ceil); }
  },
  // Taking off, landing, swimming speed and sinking. Returns how fast it wants to go
  wetStep(dt, tx, tz, want) {
    let S = this.S, d = tx === null ? 0 : Math.hypot(tx - this.pos.x, tz - this.pos.z), scared = this.state === `flee` || this.state === `wounded`;
    if (S.bird) {
      tx !== null && this.alt < 0.5 && !(this.flyT > 0) && this.state === `travel` && d > 80 && ((this.flyT = 40), (this.ceil = this.r.range(12, 22)));
      this.flyT > 0 && (this.flyT -= dt);
      if (this.flyT > 0 || this.alt > 0.5) { this.flyT > 0 && tx !== null && d < this.alt * 2.4 + 8 && (this.flyT = 0); return S.flySpeed * (this.flyT > 0 ? 1 : Z(0.35, 0.6, X(this.alt / 8))); }
    }
    let afloat = this.alt < 0.5 && this.w.terrain.waterDepth(this.pos.x, this.pos.z) > this.draft;
    S.bird || ((this.sub = o0(this.sub, +(afloat && (scared || this.susp > 0.75)), this.sub > 0.5 ? 1.2 : 0.7, dt)), (this.hidden = this.sub > 0.85));
    return afloat && want > 0 ? S.swimSpeed * (scared ? 1.6 : want > S.walk * 1.2 ? 1 : 0.6) : want;
  },
});
// Height above the bottom for animals that float
var wetY = (a, T) => {
  let h = T.waterDepth(a.pos.x, a.pos.z);
  if (a.dead) { (a.floating = h > a.draft * 0.8) && a.alt <= 0 && !a.splashed && ((a.splashed = 1), a.w.fx.puff(a.pos.x, T.flood + 0.1, a.pos.z, { n: 6, color: [0.8, 0.86, 0.9], size: 0.35, up: 1.8, a: 0.5, life: 0.8 })); return a.floating ? h - a.draft * 0.7 : 0; }
  return a.alt > 0.5 ? h : h > a.draft ? h - a.draft - a.sub * 0.55 * a.body.scale : 0;
};

// ----- Gun and calls -----
ry.marsh12 = { slot: `weapon`, name: `Marsh autoloader`, cal: `12 gauge`, kind: `shotgun`, price: 1150, level: 3, v: 410, drag: 0.0105, zero: 32, moa: 62, pellets: 14, power: 0.36, mag: 3, cycle: 0.38, zoom: [1.3, 2], noise: 330, look: `pump`, desc: `Three fast shots and a fuller pattern. Reaches ducks and geese the 20 gauge cannot.` };
Object.assign(NEWCALLS, {
  duckcall: { slot: `call`, name: `Duck call`, price: 45, level: 2, range: 260, desc: `Turns passing mallards and wood ducks. Works best from a blind with decoys out.` },
  goosecall: { slot: `call`, name: `Goose flute`, price: 60, level: 3, range: 340, desc: `Loud double honks. A flock hears it from the far side of the lake.` },
  hatchling: { slot: `call`, name: `Hatchling call`, price: 70, level: 3, range: 150, desc: `The chirp of a baby alligator. Big ones come to see what is wrong.` },
});
Object.assign(iy, NEWCALLS); Object.assign(ay, ry, iy);
SCOPES.dot1.fits.push(`marsh12`); SCOPES.thermal.fits.push(`marsh12`); CANS.can12.fits.push(`marsh12`);

// ----- Sounds -----
{
  let P = ny.prototype, voice = P.voice, call = P.call, update = P.update;
  let quack = (s, o, t, k = 1, v = 0.3) => s.tone(o, { t, f: 520 * k, f2: 330 * k, dur: 0.15, v, type: `sawtooth`, form: 1150 * k, vib: 30, vf: 62 }), honk = (s, o, t, k = 1) => { s.tone(o, { t, f: 290 * k, f2: 330 * k, dur: 0.13, v: 0.3, type: `sawtooth`, form: 700 }); s.tone(o, { t: t + 0.13, f: 470 * k, f2: 380 * k, dur: 0.24, v: 0.34, type: `sawtooth`, form: 950 }); }, chirp = (s, o, t) => s.tone(o, { t, f: 620, f2: 1050, f3: 560, dur: 0.12, v: 0.3, type: `triangle`, form: 1300 });
  P.voice = function (e, x, z, k = 1) {
    if (![`quack`, `whistle`, `honk`, `hiss`].includes(e)) return voice.call(this, e, x, z, k); if (!this.ok) return;
    let o = this.out(x, z, { quack: 190, whistle: 150, honk: 330, hiss: 60 }[e], 1);
    if (e === `quack`) for (let i = 0, n = 3 + (Math.random() * 3 | 0); i < n; i++) quack(this, o, i * 0.24, 1.06 - i * 0.03, 0.3 - i * 0.03);
    else if (e === `whistle`) this.tone(o, { f: 1050, f2: 1900, f3: 1500, dur: 0.6, v: 0.18, a: 0.05, vib: 60, vf: 14 });
    else if (e === `honk`) for (let i = 0; i < 3; i++) honk(this, o, i * 0.5 + Math.random() * 0.1, 0.94 + Math.random() * 0.12);
    else this.burst(o, { f: 2600, f2: 1300, dur: 1.3, v: 0.55, q: 0.5, a: 0.2 });
  };
  P.call = function (e) {
    if (![`duckcall`, `goosecall`, `hatchling`].includes(e)) return call.call(this, e); if (!this.ok) return; let o = this.out(void 0, void 0, 1, 0.8);
    if (e === `duckcall`) for (let i = 0; i < 6; i++) quack(this, o, i * 0.21, 1.1 - i * 0.035, 0.34 - i * 0.03); else if (e === `goosecall`) for (let i = 0; i < 4; i++) honk(this, o, i * 0.42); else for (let i = 0; i < 6; i++) chirp(this, o, i * 0.2 + (i > 2 ? 0.25 : 0));
  };
  P.update = function (dt, w, on) {
    update.call(this, dt, w, on); if (!this.ok || w.region.ambience !== `swamp`) return; let c = this.timers, L = this.listener, dl = w.sky.daylight, at = (d) => { let a = Math.random() * 6.28; return [L.x + Math.sin(a) * d, L.z + Math.cos(a) * d]; };
    if ((c.frog = (c.frog ?? 1) - dt) < 0) { c.frog = ty(0.3, 1.4) / Z(1, 0.18, dl); let o = this.out(...at(ty(12, 40)), 70, 0.5), big = Math.random() < 0.3; for (let i = 0, n = big ? 2 : 5; i < n; i++) this.tone(o, big ? { t: i * 0.5, f: 105, f2: 88, dur: 0.38, v: 0.3, type: `sawtooth`, form: 330, vib: 9, vf: 30 } : { t: i * 0.09, f: 2350, f2: 2700, dur: 0.05, v: 0.09 }); }
    if ((c.fowl = (c.fowl ?? 12) - dt) < 0) { c.fowl = ty(25, 70); dl > 0.2 && this.voice(Math.random() < 0.6 ? `honk` : `quack`, ...at(ty(130, 180))); }
  };
}

// ----- Missions -----
Object.assign(E2, { oldcane: { name: `Old Cane`, species: `gator`, seed: 71211, sex: `m`, force: { quality: 1.3, age: 10 } } });
{
  let la = (id, o) => { T2[id] = { region: `wetlands`, level: 2, ...o }; }, take = (species, count, text, o = {}) => ({ type: `harvest`, species, count, text, ...o });
  la(`la_ducks`, { name: `Shooting light`, brief: `Mallards trade over the lakes at dawn. Climb into a blind, call when you see a flock, and let them come. Loaner shotgun and duck call.`, difficulty: 2, start: 6.4, weather: `clear`, lend: `pump20`, calls: [`duckcall`], goals: [take(`mallard`, 3, `Harvest 3 mallards`)], pay: 420, xp: 320 });
  la(`la_hogs`, { name: `Rooted up`, brief: `Hogs are tearing the levee apart. The road only stays dry while the levee does. Take two.`, difficulty: 2, start: 16.5, goals: [take(`hog`, 2, `Harvest 2 hogs`)], pay: 480, xp: 340 });
  la(`la_wood`, { name: `Flooded timber`, brief: `Wood ducks sit among the trunks at first light. Wade slowly, stay behind the trees, and be ready when they jump. Loaner shotgun and duck call.`, difficulty: 3, start: 6.3, lend: `pump20`, calls: [`duckcall`], goals: [take(`woodduck`, 2, `Harvest 2 wood ducks`)], pay: 620, xp: 430 });
  la(`la_gator`, { name: `Nuisance permit`, brief: `One alligator tag. Look on the mud banks once the sun is up. Aim just behind the eyes, because nothing else will stop one.`, difficulty: 3, level: 3, start: 10, weather: `clear`, calls: [`hatchling`], goals: [take(`gator`, 1, `Harvest an alligator`)], pay: 950, xp: 600 });
  la(`la_buck`, { name: `High ground`, brief: `When the water comes up, every deer in the basin is on the oak ridges. Find a buck.`, difficulty: 3, level: 3, start: 6.6, goals: [take(`whitetail`, 1, `Harvest a whitetail buck`, { sex: `m` })], pay: 800, xp: 520 });
  la(`la_geese`, { name: `Big water`, brief: `Canada geese are resting on the lakes. They see everything. Call early and stay still. Loaner 12 gauge and goose flute.`, difficulty: 4, level: 4, start: 7, weather: `overcast`, lend: `marsh12`, calls: [`goosecall`], goals: [take(`goose`, 3, `Harvest 3 geese`)], pay: 1300, xp: 780 });
  la(`la_strap`, { name: `Mixed strap`, brief: `One of each: a mallard, a wood duck and a goose, in one morning. Loaner 12 gauge and both calls.`, difficulty: 4, level: 5, start: 6.3, weather: `clear`, lend: `marsh12`, calls: [`duckcall`, `goosecall`], goals: [take(`mallard`, 1, `Harvest a mallard`), take(`woodduck`, 1, `Harvest a wood duck`), take(`goose`, 1, `Harvest a goose`)], pay: 1700, xp: 1e3 });
  la(`la_big`, { name: `Eleven foot`, brief: `The buyer only wants a big one, eleven feet or better. Glass the banks and leave the small ones alone.`, difficulty: 4, level: 5, start: 9.5, weather: `clear`, calls: [`hatchling`], goals: [take(`gator`, 1, `Harvest a gator rated 60 or higher`, { sex: `m`, minRating: 60 })], pay: 2300, xp: 1300 });
  la(`la_cane`, { name: `Old Cane`, brief: `He has been in this bayou longer than the road has. Trappers say he answers a hatchling call, once.`, difficulty: 5, level: 6, rep: 60, start: 9, legend: `oldcane`, calls: [`hatchling`], goals: [take(`gator`, 1, `Find and harvest Old Cane`, { legend: `oldcane` })], pay: 6e3, xp: 3600 });
}
// Waterfowling burns shells, so there is a box of them at camp and in each duck blind
{
  let P = u3.prototype, restock = P.restock;
  P.restock = function (dt) {
    restock.call(this, dt); let w = this.w, p = this.p; if (w.region.flood === void 0 || this.run?.failed) return;
    let full = p.weapon.mag * (p.weapon.pellets ? 8 : 5), camp = w.region.landmarks[0]; if (this.reserve > full * 0.5) return;
    if (p.blind?.decoys || Math.hypot(p.pos.x - camp.x, p.pos.z - camp.z) < 14) { this.reserve = full; this.hud.toast(`Ammunition topped up.`); }
  };
}
