// ===== Living maps: every map remembers what you took, herds recover or crowd, and some kinds move with the year =====
// save.land.m[map][species] = [numbers, old males, taken this year, numbers a hunt ago]. 1 is what the land normally holds.
// Nothing runs while you play: numbers change once, when a real hunt ends. A mission always finds its animals, however thin a herd is.

// Kinds that start out crowded or thin, so there is something to put right from the first day
var LAND0 = {
  texas: { hog: 1.38, turkey: 0.8, bobcat: 0.85 }, colorado: { muley: 0.76, coyote: 1.3 }, wetlands: { hog: 1.34, gator: 1.1, turkey: 0.78 }, bushveld: { impala: 1.32, sable: 0.72, waterbuck: 0.86 },
  savanna: { warthog: 1.25, gemsbok: 0.78 }, berg: { blesbok: 1.3, eland: 0.8 }, miombo: { roan: 0.74, duiker: 1.2 }, delta: { impala: 1.3, tsessebe: 0.82 }, luangwa: { impala: 1.32, nyala: 0.74 },
};
// Kinds that grow back past what is good for the land when nobody hunts them
var ROOMY = { hog: 1.4, impala: 1.35, blesbok: 1.32, coyote: 1.3, warthog: 1.25, duiker: 1.2 };
// Share of the gap that closes with every hunt you make, anywhere
var GROW = { rabbit: 0.24, hog: 0.18, mallard: 0.2, woodduck: 0.2, goose: 0.16, warthog: 0.16, guinea: 0.2, impala: 0.13, springbok: 0.13, duiker: 0.14, coyote: 0.14, jackal: 0.14, buffalo: 0.065, elephant: 0.03, whiterhino: 0.03, rhino: 0.03, bear: 0.06, lion: 0.07, leopard: 0.07, elk: 0.08, gator: 0.08, croc: 0.07, eland: 0.08, sable: 0.08, roan: 0.08 };
// Who eats whom. With fewer hunters about, more young live, and without prey the hunters thin out.
var EATS = { coyote: [`rabbit`, `whitetail`, `muley`, `turkey`], bobcat: [`rabbit`, `turkey`], lion: [`gnu`, `zebra`, `buffalo`, `hartebeest`, `waterbuck`, `gemsbok`, `tsessebe`], leopard: [`impala`, `bushbuck`, `duiker`, `nyala`, `lesserkudu`, `blesbok`], jackal: [`springbok`], croc: [`impala`, `waterbuck`] };
// How many are about in each eighth of the year, from early fall in the north and the hottest weeks in Africa
var MOVES = {
  savanna: { gnu: [0.5, 1.3, 2, 2, 1.7, 1.2, 0.7, 0.5], zebra: [0.6, 1.2, 1.7, 1.7, 1.5, 1.1, 0.7, 0.6], springbok: [0.8, 1, 1.3, 1.3, 1.2, 1, 0.8, 0.8], eland: [1.4, 1, 0.7, 0.7, 0.8, 1, 1.5, 1.6] },
  berg: { eland: [1, 1.4, 1.9, 1.9, 1.5, 1.1, 0.6, 0.6], zebra: [1, 1.1, 1.2, 1.2, 1.1, 1, 0.8, 0.8] },
  delta: { buffalo: [2, 1.1, 0.6, 0.6, 0.7, 1, 1.5, 2], elephant: [2, 1, 0.6, 0.6, 0.7, 1, 1.5, 2] },
  luangwa: { buffalo: [2, 1.1, 0.7, 0.7, 0.8, 1, 1.4, 1.9], elephant: [2, 1, 0.6, 0.6, 0.8, 1, 1.5, 2], zebra: [1.4, 1, 0.8, 0.8, 0.9, 1, 1.2, 1.4] },
  miombo: { buffalo: [0.6, 1, 1.7, 1.7, 1.4, 1, 0.7, 0.6], elephant: [0.6, 1, 2, 2, 1.4, 1, 0.7, 0.6], roan: [0.8, 1, 1.2, 1.2, 1.2, 1, 1, 0.8] },
  colorado: { elk: [1.2, 1.3, 0.8, 0.55, 0.7, 1.1, 1.2, 1.2], muley: [1.1, 1.2, 0.85, 0.6, 0.75, 1, 1.1, 1.1] },
};
// Where a kind crosses the whole map in long lines, and in which parts of the year
var ROADS = {
  savanna: { sp: `gnu`, tail: `zebra`, at: [1, 5], n: [7, 9], name: `wildebeest road`, say: `The wildebeest are moving. Somewhere out there they are crossing the plain in long lines.` },
  colorado: { sp: `elk`, at: [1, 5], n: [6, 8], name: `elk road`, down: 1, say: `The elk are on the move today, in long lines between the high meadows and the low ground.` },
  berg: { sp: `eland`, at: [1, 5], n: [6, 8], name: `eland road`, down: 1, say: `The eland are changing pastures. They cross the hills in single file.` },
  delta: { sp: `zebra`, at: [0, 6], n: [6, 8], name: `zebra road`, say: `Zebra are coming in from the dry country, walking from island to island.` },
};
var groupMid = (sp) => { let G = gv[sp].group || [1, 1]; return (G[0] + G[1]) / 2; };
var landHold = (reg, sp) => Math.round(Math.max(8, (Tv[reg].counts?.[sp] ?? gv[sp].herds ?? 1) * groupMid(sp)) * 3.5);
var landKinds = (reg) => (Tv[reg] && !Tv[reg].ranch && reg !== `ranch` ? Tv[reg].species : []);
var freshLand = () => ({ m: {}, y: 0, road: {}, ord: null, n: 0, home: 0 });
// The record of one map, made the first time anybody asks for it
function popOf(s, reg) {
  let L = (s.land ||= freshLand()), M = L.m[reg]; if (M) return M; if (!landKinds(reg).length) return {}; M = L.m[reg] = {}; let r = new n0(hashOf(reg + (s.created || 1)));
  for (let sp of landKinds(reg)) { let v = Math.round(X((LAND0[reg]?.[sp] ?? r.range(0.92, 1.1)) + r.range(-0.03, 0.03), 0.3, 1.45) * 1e3) / 1e3; M[sp] = [v, 1, 0, v]; } return M;
}
function landN(s, reg, sp) { return popOf(s, reg)[sp]?.[0] ?? 1; }
var moveK = (reg, sp, p) => MOVES[reg]?.[sp]?.[p] ?? 1;
var landWord = (n) => (n < 0.45 ? [`Very thin`, `bad`] : n < 0.78 ? [`Thin`, `warn`] : n <= 1.19 ? [`Healthy`, `good`] : [`Crowded`, `warn`]);
var landRoom = (M, sp) => {
  let k = ROOMY[sp] || 1, H = Object.keys(EATS).filter((h) => M[h] && EATS[h].includes(sp)), P = (EATS[sp] || []).filter((q) => M[q]);
  if (H.length) k += 0.22 * (1 - H.reduce((m, h) => m + Math.min(1.3, M[h][0]), 0) / H.length); if (P.length) k *= 0.62 + 0.38 * Math.min(1.15, P.reduce((m, q) => m + M[q][0], 0) / P.length); return k;
};

// ----- What a hunt does to the numbers -----
// took: [species, sex, rating] for every animal that died by your hand
function landTook(s, reg, took) {
  let M = popOf(s, reg);
  for (let [sp, sex, rating] of took) { let e = M[sp]; if (!e) continue; let one = 1 / landHold(reg, sp); e[0] = Math.max(0.2, e[0] - one * (sex === `f` ? 1.25 : sex === `m` ? 0.85 : 1)); e[2]++; sex === `m` && rating > 30 && (e[1] = Math.max(0.6, e[1] - (rating / 100) * one * 2.4)); }
}
// One eighth of a year passes on every map you have been to
function landStep(s) {
  let L = (s.land ||= freshLand()), year = Math.floor((s.stats?.hunts || 0) / 8);
  for (let reg in L.m) {
    let M = L.m[reg], rooms = {}; for (let sp in M) rooms[sp] = landRoom(M, sp);
    for (let sp in M) { let e = M[sp], g = GROW[sp] ?? 0.1; e[3] = e[0]; e[0] = Math.round(X(e[0] + (rooms[sp] - e[0]) * g * (e[0] > rooms[sp] ? 1.4 : 1), 0.2, 1.45) * 1e4) / 1e4; e[1] = Math.round(X(e[1] + ((e[0] > 1.22 ? 0.88 : e[2] ? 1 : 1.1) - e[1]) * 0.12, 0.6, 1.12) * 1e4) / 1e4; year !== L.y && (e[2] = 0); }
  }
  L.y = year;
}
// ----- Herd orders: the wildlife office asks for help where a kind is crowded, or for a count -----
JOBS.herd = { ev: `tag`, ok: (j, e) => e.species === j.sp, text: (j) => `Bring down the number of ${many(j.sp, 2)}: tag ${j.need}` };
JOBS.count = { ev: `known`, one: 1, ok: (j, e) => e.species === j.sp, text: (j) => `Count the ${many(j.sp, 2)}: identify ${j.need} in one hunt`, note: `Look at each one through binoculars, a scope or the drone.` };
function herdOrder(s) {
  let L = (s.land ||= freshLand()), H = s.stats?.hunts || 0; if (L.ord && !L.ord.done && H < L.ord.till) return L.ord; let r = new n0(hashOf(`o` + H + (s.created || 1))), base = 90 + Math.min(16, r4(s.xp)) * 14, regs = openRegions(s).filter((k) => landKinds(k).length), full = [], look = [];
  for (let reg of regs) { let M = popOf(s, reg); for (let sp in M) { let S = gv[sp]; if (S.photo || S.swim || S.danger || sp === `rabbit`) { S.photo && !S.danger && groupMid(sp) >= 3 && look.push([reg, sp]); continue; } M[sp][0] > 1.19 ? full.push([reg, sp]) : groupMid(sp) >= 3 && look.push([reg, sp]); } }
  let here = (Q) => { let h = Q.filter((e) => e[0] === s.region); return h.length ? h : Q; }, cull = full.length && (L.last !== `herd` || !look.length || r.chance(0.6)), pick = r.pick(here(cull ? full : look)); if (!pick) return (L.ord = null); let [reg, sp] = pick, need = cull ? (gv[sp].value > 250 ? 2 : r.int(3, 4)) : X(Math.round((Tv[reg].counts?.[sp] ?? gv[sp].herds) * groupMid(sp) * 0.5), 4, 8), pay = cull ? base * 0.8 + gv[sp].value * 0.4 * need : base * 1.15;
  L.last = cull ? `herd` : `count`; return (L.ord = { id: `herd:${H}`, k: L.last, sp, reg, need, got: 0, pay: cashFor(pay), xp: Math.round(pay * 0.7), rep: 5, tag: `Herd order`, till: H + 6 });
}
{ let was = liveJobs; liveJobs = (s) => { let j = s.land?.ord; return j && !j.done ? [...was(s), j] : was(s); }; }

// ----- Placing the herds -----
var landNow = (h) => (h.w.region.ranch ? null : regionKey(h.w.region));
var asked = (h, sp) => !!h.m.goals?.some((g) => g.species === sp || g.any?.includes(sp));
// Share of the usual number that is out there today
function landShare(h, sp) { let reg = landNow(h); if (!reg || !Tv[reg]) return 1; let k = landN(h.save, reg, sp) * moveK(reg, sp, SEA.p); return asked(h, sp) ? Math.max(0.8, k) : k; }
{ let was = seaMany; seaMany = function (h, sp) { return was(h, sp) * landShare(h, sp); }; }
{
  let P = u3.prototype, herdOf = P.herdOf, spot = P.spot, pop = P.populate, hv = P.harvest, upd = P.update, end = P.end;
  // Rounding to whole herds leaves something over or short, and the size of each herd makes up for it
  P.herdOf = function (sp, i) {
    let L = herdOf.call(this, sp, i), reg = landNow(this); if (!reg || !Tv[reg]) return L; let c = (this.w.region.counts?.[sp] ?? gv[sp].herds) * this.popK * seaMany(this, sp), H = Math.max(1, Math.round(c)), f = X(c / H, 0.35, 1.45), n = L.length, want = Math.max(1, Math.round(n * f + this.r.range(-0.3, 0.3))), q = popOf(this.save, reg)[sp]?.[1] ?? 1;
    if (f < 0.9 || f > 1.1) { while (L.length > want) L.pop(); while (L.length < want && L.length < 12) L.push(this.roll(sp, L.some((g) => g.sex === `f`) ? `f` : void 0)); }
    asked(this, sp) && (q = Math.max(q, 0.92)); let k = Math.abs(1 - q) * (q < 1 ? 1.2 : 1.6);
    if (k > 0.04) L = L.map((g) => { if (g.sex !== `m` || g.age < 2 || !this.r.chance(k)) return g; let o = this.roll(sp, `m`); return (q < 1 ? o.rating < g.rating : o.rating > g.rating) ? o : g; }); return L;
  };
  // Elk and mule deer come down for the winter and go up for the summer
  P.spot = function (sp, a, b) {
    if (landNow(this) !== `colorado` || ![`elk`, `muley`].includes(sp) || ![2, 3, 4, 6, 7, 0].includes(SEA.p)) return spot.call(this, sp, a, b); let low = SEA.p > 1 && SEA.p < 5 ? 1 : -1, best = null, T = this.w.terrain;
    for (let i = 0; i < 3; i++) { let q = spot.call(this, sp, a, b), y = T.heightAt(q[0], q[1]) * low; (!best || y < best.y) && (best = { q, y }); } return best.q;
  };
  P.populate = function (R) { this.took = []; let reg = landNow(this); reg && Tv[reg] && (popOf(this.save, reg), herdOrder(this.save)); pop.call(this, R); this.trekOn = null; let D = ROADS[reg]; D && (this.game.crossPick || D.at.includes(SEA.p)) && this.startTrek(D, reg); };
  P.harvest = function (a) { this.took?.push([a.g.species, a.g.sex, a.g.rating]); a.counted = 1; return hv.call(this, a); };
  P.end = function () {
    let reg = landNow(this), real = this.w.time > 220 && !this.rejoin, s = this.save, news = (this.landNews = []); if (!reg || !Tv[reg] || this.rejoin) { let o = end.call(this); real && !this.rejoin && (landStep(s), this.game.persist()); return o; }
    for (let a of this.w.animals) a.dead && a.info && !a.counted && (this.took || []).push([a.g.species, a.g.sex, a.g.rating]); let M = popOf(s, reg), was = {}; for (let sp in M) was[sp] = M[sp][0]; landTook(s, reg, this.took || []);
    let hit = {}; for (let [sp] of this.took || []) hit[sp] = (hit[sp] || 0) + 1; for (let sp in hit) if (M[sp]) { let hold = landHold(reg, sp), n = Math.round(M[sp][0] * hold), w = landWord(M[sp][0])[0]; news.push(`${capOf(many(sp, 2))} here: about ${n} now, ${w.toLowerCase()}.${M[sp][0] < 0.6 ? ` Give them a few hunts of peace.` : was[sp] > 1.19 && M[sp][0] <= 1.19 ? ` The land can carry that many.` : ``}`); }
    let out = end.call(this); if (real) { landStep(s); let o = s.land.ord; (!o || o.done || (s.stats?.hunts || 0) >= o.till) && (herdOrder(s), s.land.ord && (s.land.newOrd = 1)); } out && (out.landNews = news); this.game.persist(); return out;
  };
  P.update = function (dt) { let r = upd.call(this, dt); this.trekOn && !this.ended && (this.trekT = (this.trekT || 0) - dt) < 0 && ((this.trekT = 1), this.trekStep()); return r; };

  // ----- Herds that cross the map -----
  P.startTrek = function (D, reg) {
    let L = roadOf(this.w, D.down); if (!L) return; let back = !!D.down && (SEA.p === 5 || SEA.p === 0); this.trekOn = { D, reg, L: back ? [...L].reverse() : L, waves: 0, next: 0 };
    // Two lines are already on their way when you arrive, one of them well out on the map
    this.trekWave(Math.round(L.length * 0.42)); this.trekWave(0); this.trekOn.next = 150; this.queue.push({ t: 7, f: () => this.say2(D.say) });
  };
  P.trekWave = function (at) {
    let K = this.trekOn, D = K.D, p = K.L[at], q = K.L[at + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len, make = (sp, n, back) => {
      let h = this.addHerd(sp, p[0] - dx * back, p[1] - dz * back, Array.from({ length: n }, (_, i) => this.roll(sp, i === 1 ? `m` : i % 3 === 2 ? `m` : `f`))); h.trek = { L: K.L, i: at }; h.members.forEach((m, i) => { m.pos.x = X(p[0] - dx * (back + i * 2.6), -this.w.terrain.bound + 4, this.w.terrain.bound - 4); m.pos.z = X(p[1] - dz * (back + i * 2.6), -this.w.terrain.bound + 4, this.w.terrain.bound - 4); m.go(`travel`); }); h.plan(); return h;
    }; K.waves++; make(D.sp, this.r.int(...D.n), 0); D.tail && K.waves % 2 === 1 && make(D.tail, 5, 30);
  };
  P.trekStep = function () {
    let K = this.trekOn, w = this.w, p = this.p.pos, L = K.L, tip = L[L.length - 1], on = w.herds.filter((h) => h.trek && h.members.some((m) => !m.dead && !m.gone));
    for (let h of on) {
      let c = h.center(); if (!c) continue; let G = h.trek;
      // Off the end of the road they are gone, unless you are standing there watching
      if (Math.hypot(c[0] - tip[0], c[1] - tip[1]) < 26 && Math.hypot(c[0] - p.x, c[1] - p.z) > 110) { for (let m of h.members) m.dead || m.known && m.tagged > 0 || m.remove(); w.animals = w.animals.filter((a) => !a.gone); h.members = h.members.filter((a) => !a.gone); continue; }
      if (!this.save.land.road[K.reg] && h.members.some((m) => m.known && !m.dead) && Math.hypot(c[0] - p.x, c[1] - p.z) < 330) { this.save.land.road[K.reg] = 1; this.save.xp += 60; this.stat.xp += 60; this.say2(`You found the ${K.D.name}. It is on your map now.`, !0); this.game.persist(); }
    }
    if (on.length < (K.D.tail ? 3 : 2) && w.time > K.next && K.waves < 7 && Math.hypot(L[0][0] - p.x, L[0][1] - p.z) > 90) { K.next = w.time + 70; this.trekWave(0); }
  };
  { let plan = w2.prototype.plan; w2.prototype.plan = function () {
    let G = this.trek; if (!G || (this.scare && !this.scare.met && this.w.time - this.scare.t < 90)) return plan.call(this); let L = G.L, c = this.center() || [this.x, this.z], t = this.w.time;
    // After a run they pick up the road again where they are
    if (this.ran) { this.ran = 0; let b = G.i, bd = 1e9; for (let i = G.i; i < L.length; i++) { let d = Math.hypot(L[i][0] - c[0], L[i][1] - c[1]); d < bd && ((bd = d), (b = i)); } G.i = b; }
    let lead = this.members.find((m) => !m.dead && !m.gone); if (!lead) return; while (G.i < L.length - 1 && Math.hypot(L[G.i][0] - lead.pos.x, L[G.i][1] - lead.pos.z) < 16) G.i++; let p = L[G.i], dx = p[0] - c[0], dz = p[1] - c[1], d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    this.guard = 0; this.goal = this.last = { type: `feed`, x: p[0], z: p[1] }; this.until = this.lastEnd = t + Math.hypot(p[0] - lead.pos.x, p[1] - lead.pos.z) / this.S.walk + (G.i === L.length - 1 ? 60 : this.r.chance(0.2) ? this.r.range(12, 26) : 2);
    let k = 0; for (let m of this.members) { if (m.dead || m.gone) continue; let s = (k % 2 ? 0.8 : -0.8) + m.r.range(-0.4, 0.4), b = k * 2.5; m.slot = [-dx * b + dz * s, -dz * b - dx * s]; k++; }
  }; }
  { let hu = w2.prototype.update; w2.prototype.update = function (t) { hu.call(this, t); let G = this.trek; if (!G || !this.goal || G.i >= G.L.length - 1 || t < (G.t || 0)) return; G.t = t + 0.8; let lead = this.members.find((m) => !m.dead && !m.gone), p = G.L[G.i]; lead && Math.hypot(p[0] - lead.pos.x, p[1] - lead.pos.z) < 11 && this.until - t < 12 && (this.goal = null); }; }
}
// A way across the map over easy, dry and open ground, worked out from the land itself, so it is the same on every hunt
function roadOf(w, down) {
  let T = w.terrain; if (T.trekRoad !== void 0) return T.trekRoad; let B = T.bound - 9, N = 15, W = 19, camp = w.region.landmarks[0], best = null;
  let bad = (x0, z0, x1, z1) => { let c = 0; for (let q of [0.25, 0.5, 0.75, 1]) { let x = Z(x0, x1, q), z = Z(z0, z1, q), d = T.waterDepth(x, z); c += (d > 0.35 ? 26 : d > 0 ? 3 : 0) + T.woods(x, z) * 1.1 + T.brush(x, z) * 0.35 + (Math.hypot(x - camp.x, z - camp.z) < 85 ? 14 : 0); } return c + (Math.abs(T.heightAt(x1, z1) - T.heightAt(x0, z0)) / Math.hypot(x1 - x0, z1 - z0)) * 13; };
  for (let axis of [0, 1]) {
    let at = (i, j) => { let u = Z(-B, B, i / (N - 1)), v = Z(-B * 0.82, B * 0.82, j / (W - 1)); return axis ? [v, u] : [u, v]; }, cost = Array.from({ length: N }, () => Array(W).fill(1e9)), from = Array.from({ length: N }, () => Array(W).fill(0)); for (let j = 0; j < W; j++) cost[0][j] = T.waterDepth(...at(0, j)) > 0 ? 60 : 0;
    for (let i = 1; i < N; i++) for (let j = 0; j < W; j++) for (let k = Math.max(0, j - 2); k <= Math.min(W - 1, j + 2); k++) { let c = cost[i - 1][k] + bad(...at(i - 1, k), ...at(i, j)) + Math.abs(j - k) * 0.5; c < cost[i][j] && ((cost[i][j] = c), (from[i][j] = k)); }
    let j = cost[N - 1].indexOf(Math.min(...cost[N - 1])), v = cost[N - 1][j], L = []; for (let i = N - 1; i >= 0; i--) { L.unshift(at(i, j)); j = from[i][j]; } let drop = down ? Math.abs(T.heightAt(...L[0]) - T.heightAt(...L[N - 1])) * 0.35 : 0; (!best || v - drop < best.v) && (best = { v: v - drop, L });
  }
  let L = best.L; down && T.heightAt(...L[0]) < T.heightAt(...L[L.length - 1]) && L.reverse(); return (T.trekRoad = L);
}
// Themba does not follow a herd that never stops, as long as there is another one
{ let P = SafariGuide.prototype, was = P.chooseHerd; P.chooseHerd = function () { let all = this.w.herds, rest = all.filter((h) => !h.trek); if (rest.length === all.length) return was.call(this); this.w.herds = rest; let r = was.call(this); this.w.herds = all; return r || was.call(this); }; }

// ----- What you can say about a map in a few words -----
var landLine = (s, reg, p = phaseOf(Tv[reg], s)) => {
  let D = ROADS[reg], M = s.land?.m[reg]; if (D?.at.includes(p)) return `${capOf(many(D.sp, 2))} crossing now`; if (!M) return ``; let L = Object.keys(M).filter((k) => !gv[k].photo), thin = L.filter((k) => M[k][0] < 0.6).sort((a, b) => M[a][0] - M[b][0])[0], full = L.filter((k) => M[k][0] > 1.19).sort((a, b) => M[b][0] - M[a][0])[0];
  let gone = Object.keys(MOVES[reg] || {}).filter((k) => MOVES[reg][k][p] < 0.65)[0]; return thin ? `${capOf(many(thin, 2))} running thin` : full ? `Too many ${many(full, 2)}` : gone ? `Most ${many(gone, 2)} are away` : `Herds healthy`;
};
var moveSay = (reg, sp, p) => {
  let L = MOVES[reg]?.[sp]; if (!L) return ``; let S = (i) => seaOf(Tv[reg], i).n.toLowerCase(), now = L[p], D = ROADS[reg]; if (D && D.sp === sp && D.at.includes(p)) return `Crossing the map now, in long lines.`; let nx = (f) => { for (let i = 1; i < 8; i++) if (f(L[(p + i) % 8])) return i; return 0; }, turns = (i) => (i === 1 ? `after your next hunt` : `in ${i} hunts`);
  if (now < 0.75) { let i = nx((v) => v >= 1); return `Most are away. They come back with ${S((p + i) % 8)}, ${turns(i)}.`; } if (now > 1.35) { let i = nx((v) => v < 1); return `They gather here now. Most leave with ${S((p + i) % 8)}, ${turns(i)}.`; } return `They come and go with the seasons.`;
};
{
  let P = o6.prototype, where = P.do_where, sum = P.summary, board = P.do_board, guide = P.do_guide; WORK.push([`herds`, `Herds`]);
  P.do_where = function () { where.call(this); let s = this.g.save; for (let b of this.el.querySelectorAll(`.mapc[data-do^="travel:"]`)) { let k = b.dataset.do.slice(7), t = b.disabled ? `` : landLine(s, k); t && b.insertAdjacentHTML(`beforeend`, `<small class="lw">${t}</small>`); } };
  P.do_board = function () { let r = board.call(this), s = this.g.save, reg = regionKey(this.g.world.region), c = this.el.querySelector(`.mapside .cap`); if (c && Tv[reg] && !this.g.world.region.ranch) { popOf(s, reg); c.insertAdjacentHTML(`afterend`, `<button class="linkb lwb" data-do="herdreg:${reg}">${landLine(s, reg)}. See the herd report</button>`); } return r; };
  P.summary = function (h) { sum.call(this, h); let L = (h?.landNews || []).slice(0, 3), at = this.el.querySelector(`.figs`), s = this.g.save; if (!at || (!L.length && !s.land?.newOrd)) return; let o = s.land?.newOrd && s.land.ord; s.land && delete s.land.newOrd; at.insertAdjacentHTML(`afterend`, `<p class="wnews lnews">${L.map(e6).join(`<br>`)}${o ? `${L.length ? `<br>` : ``}New herd order: ${jobText(o).toLowerCase().replace(/^./, (c) => c.toUpperCase())}.` : ``}</p>`); };
  P.do_guide = function (sp) { let r = guide.call(this, sp), cur = this.gsp, g = this.g, R = g.world.region, reg = regionKey(R), at = [...this.el.querySelectorAll(`.list .facts`)].pop(); if (!at || R.ranch || !Tv[reg]?.species.includes(cur)) return r; let M = popOf(g.save, reg)[cur], mv = moveSay(reg, cur, phaseOf(R, g.save)); at.insertAdjacentHTML(`beforeend`, `<div><dt>Numbers here</dt><dd>${landWord(M[0])[0]}, about ${Math.round(M[0] * landHold(reg, cur))}</dd></div>${mv ? `<div><dt>Through the year</dt><dd>${mv}</dd></div>` : ``}`); return r; };
  P.do_herdreg = function (k) { if (landKinds(k).length) this.hreg = k; this.do_work(`herds`); };
  // Your own animals of the kinds a map is short of
  P.spare = function (s, reg, sp) { let R = s.ranch; if (!R || !!PLOTS[R.plot]?.africa !== !!Tv[reg].safari) return []; return R.animals.filter((a) => a.s === sp && !a.k && !a.nm && !a.rb && !a.p && ageOf(R, a) > 1.2 && ageOf(R, a) < lifeOf(sp) * 0.6).sort((a, b) => bloodOf(a) - bloodOf(b)).slice(0, 4); };
  P.do_setfree = function (sp, sure) {
    let s = this.g.save, reg = this.hreg, R = s.ranch, L = this.spare(s, reg, sp), M = popOf(s, reg)[sp]; if (L.length < 2 || !M || M[0] >= 0.95) return this.do_work(`herds`); if (!sure) { this.freeAsk = sp; return this.keepScroll(() => this.do_work(`herds`)); } this.freeAsk = null;
    let blood = L.reduce((m, a) => m + bloodOf(a), 0) / L.length, n = L.length, ids = new Set(L.map((a) => a.id)); famLost(R, L, `Released into the wild`); R.animals = R.animals.filter((a) => !ids.has(a.id)); for (let a of R.animals) a.mate > 0 && ids.has(a.mate) && (delete a.mate, delete a.ma); M[0] = Math.min(1, Math.round((M[0] + (n * 2) / landHold(reg, sp)) * 1e4) / 1e4); blood > 108 && (M[1] = Math.min(1.12, M[1] + 0.04)); s.land.home = (s.land.home || 0) + n; s.rep += n * 2; s.xp += n * 30; note(R, `Released ${n} ${many(sp, n)} at ${Tv[reg].tab || Tv[reg].name}.`); this.g.audio.ui(`good`); this.g.persist(); this.freeSaid = `${n} ${many(sp, n)} from ${R.name} now live here. You earned ${n * 30} XP and ${n * 2} reputation.`; this.keepScroll(() => this.do_work(`herds`)); this.freeSaid = ``;
  };
  P.work_herds = function (e) {
    let regs = Object.keys(Tv).filter((k) => landKinds(k).length && tripPaid(e, k) && r4(e.xp) >= (Tv[k].level || 1)), cur = regs.includes(this.hreg) ? this.hreg : regs.includes(e.region) ? e.region : `texas`; this.hreg = cur; let M = popOf(e, cur), R = Tv[cur], p = phaseOf(R, e), j = herdOrder(e), D = ROADS[cur]; this.g.persist();
    let row = (sp) => { let [n, q, took, was] = M[sp], S = gv[sp], hold = landHold(cur, sp), [w, c] = landWord(n), N = Math.round(n * hold), d = N - Math.round(was * hold), L = S.photo || n >= 0.9 ? [] : this.spare(e, cur, sp), ask = this.freeAsk === sp && L.length > 1, mv = moveSay(cur, sp, p);
      let T = [`About ${N}${d > 0 ? `, up ${d}` : d < 0 ? `, down ${-d}` : ``}.`, S.photo ? `Protected.` : took ? `You took ${took} this year.` : ``, !S.photo && q < 0.86 ? `Few old males are left.` : !S.photo && q > 1.06 ? `More old males than usual.` : ``, n < 0.6 && !S.photo ? `Hunt something else for a while.` : n > 1.19 && !S.photo ? `The land cannot feed this many, so take some.` : ``, mv].filter(Boolean).join(` `);
      return `<div class="hrd"><div><b>${S.name}</b><small>${T}</small></div><div class="pop"><b class="${c}">${w}</b><span class="mt pk ${c}" role="img" aria-label="${Math.round(n * 100)} percent of normal"><i style="width:${X(n / 1.5) * 100}%"></i></span></div>${L.length > 1 ? `<div class="fr">${ask ? `<span>Release ${L.length} for good? They leave your ranch: ${L.map((a) => aniName(a)).join(`, `)}.</span><button class="btn sm" data-do="setfree:${sp}:1">Release them</button><button class="btn alt sm" data-do="herdreg:${cur}">Keep them</button>` : `<button class="btn alt sm" data-do="setfree:${sp}">Release ${L.length} from ${e6(e.ranch.name)}</button>`}</div>` : ``}</div>`; };
    let order = (k) => (gv[k].photo ? 3 : M[k][0] < 0.78 ? 0 : M[k][0] > 1.19 ? 1 : 2), L = Object.keys(M).filter((k) => gv[k]).sort((a, b) => order(a) - order(b) || M[a][0] - M[b][0]); this.freeAsk = null;
    return `<p>Every animal you take is missed. Herds grow back a little with each hunt you make, on this map or any other. Where there are too many, they go hungry.</p>${this.freeSaid ? `<p class="good"><b>${e6(this.freeSaid)}</b></p>` : ``}<div class="seg" role="group" aria-label="Map">${regs.map((k) => `<button data-do="herdreg:${k}" aria-pressed="${k === cur}">${Tv[k].tab}</button>`).join(``)}</div>${j ? `<h3>Herd order</h3>${this.jobRow(e, e.jobs || {})(j)}` : ``}<h3>${R.name}, ${seaOf(R, p).n.toLowerCase()}</h3>${D ? `<p>${e.land.road[cur] ? `The ${D.name} is on your hunt map. ` : ``}${D.at.includes(p) ? `<b>${D.say}</b>` : `${capOf(many(D.sp, 2))} cross this map in long lines during ${D.at.map((i) => seaOf(R, i).n.toLowerCase()).join(` and `)}. Next time: ${((q) => (q === 1 ? `after your next hunt` : `${q} hunts from now`))(Math.min(...D.at.map((i) => (i - p + 8) % 8)))}.`}</p>` : ``}<div class="hrds">${L.map(row).join(``)}</div>`;
  };
  // The road, once you have found it
  let ext = mapExtra; mapExtra = (cv, h) => {
    let reg = landNow(h), D = ROADS[reg]; if (D && h.save.land?.road?.[reg] && mapShows(h, `sign`)) { let L = roadOf(h.w, D.down), f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), at = (v) => (v / m + 0.5) * d; f.save(); f.lineJoin = f.lineCap = `round`; for (let [c, w, dash] of [[`#ffffffa0`, 8, []], [`#7a4a22`, 3.4, [9 * p, 8 * p]]]) { f.strokeStyle = c; f.lineWidth = w * p; f.setLineDash(dash); f.beginPath(); L.forEach((q, i) => f[i ? `lineTo` : `moveTo`](at(q[0]), at(q[1]))); f.stroke(); } f.setLineDash([]); f.restore(); let q = L[Math.round(L.length * 0.62)]; mapText(f, d, p, capOf(D.name), at(q[0]), at(q[1]) - 9 * p, `#5f3614`, 6); }
    ext(cv, h);
  };
}
// ----- Saves -----
{
  let num = (v, a, b, d) => (Number.isFinite(v) ? X(v, a, b) : d), okLandMap = (s) => {
    let L = s.land; if (!L || typeof L != `object` || Array.isArray(L)) L = s.land = freshLand(); L.m = L.m && typeof L.m == `object` && !Array.isArray(L.m) ? L.m : {}; L.road = L.road && typeof L.road == `object` && !Array.isArray(L.road) ? L.road : {}; L.y = num(L.y, 0, 1e6, 0); L.home = num(L.home, 0, 1e6, 0);
    for (let k in L.road) ROADS[k] || delete L.road[k]; for (let reg in L.m) { let M = L.m[reg]; if (!landKinds(reg).length || !M || typeof M != `object`) { delete L.m[reg]; continue; } for (let sp in M) Tv[reg].species.includes(sp) || delete M[sp]; for (let sp of landKinds(reg)) { let e = Array.isArray(M[sp]) ? M[sp] : []; M[sp] = [num(e[0], 0.2, 1.45, 1), num(e[1], 0.6, 1.12, 1), Math.round(num(e[2], 0, 9999, 0)), num(e[3], 0.2, 1.45, num(e[0], 0.2, 1.45, 1))]; } }
    let j = L.ord; j && !([`herd`, `count`].includes(j.k) && gv[j.sp] && Tv[j.reg]?.species.includes(j.sp) && j.need > 0 && j.need < 20 && Number.isFinite(j.pay) && Number.isFinite(j.till)) && (L.ord = null); L.ord && ((L.ord.got = num(L.ord.got, 0, L.ord.need, 0)), (L.ord.pay = X(L.ord.pay, 0, 4000)), (L.ord.xp = num(L.ord.xp, 0, 4000, 100)), (L.ord.rep = num(L.ord.rep, 0, 20, 5))); return s;
  };
  let was = py; py = (e) => { let s = was(e); return s && okLandMap(s); }; let fresh = fy; fy = (n) => { let s = fresh(n); s.land = freshLand(); return s; }; l6.fix = py;
}
Object.assign(l6.r2, { landOf: popOf, landN, landStep, landTook, landHold, herdOrder, landLine, roadOf, moveSay, MOVES, ROADS, landRoom, regs: () => Object.keys(Tv).filter((k) => landKinds(k).length) });
