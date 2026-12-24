// ---------- Wildlife: where animals live, how their day goes, and what they do about weather, danger and each other ----------
// Every map has places that suit each animal: cover to lie up in, ground to feed on. They come from the land itself, so they are the
// same on every hunt and can be learned. Each herd settles on a few of them near where it lives, and its day moves between them.
var GROUND = new WeakMap(), REST_AT = 0.42;
var groundOf = (T) => {
  let G = GROUND.get(T); if (G) return G;
  let r = new n0(((T.seed || 7) * 31 + 17) | 0), B = T.bound - 14, camp = T.region.landmarks[0], go = T.region.spawn, pts = [], step = Math.max(22, B / 15);
  for (let x = -B; x <= B; x += step) for (let z = -B; z <= B; z += step) {
    let px = X(x + r.range(-9, 9), -B, B), pz = X(z + r.range(-9, 9), -B, B); if (T.waterDepth(px, pz) > 0.02 || Math.hypot(px - camp.x, pz - camp.z) < 60 || (go && Math.hypot(px - go.x, pz - go.z) < 60)) continue;
    let wd = T.woods(px, pz), br = T.brush(px, pz); pts.push({ x: px, z: pz, wd, br, open: 1 - Math.max(wd, br * 0.7) });
  }
  let shal = []; if (T.flood !== null) for (let p of T.shallow || []) shal.some((q) => Math.abs(q[0] - p[0]) < 24 && Math.abs(q[1] - p[1]) < 24) || shal.push(p);
  let creek = []; if (T.flood === null && !T.region.creek?.dry) for (let x = -B; x <= B; x += 40) Math.abs(T.creekZ(x)) < B && creek.push([x, T.creekZ(x)]);
  GROUND.set(T, (G = { pts, shal, creek, sp: {} })); return G;
};
// Animals of open country lie down where they can see. Everything else wants something over its back.
var plainsBeast = (S) => S.habitat.pasture > Math.max(S.habitat.woods, S.habitat.brush) + 0.15;
var sitesOf = (T, sp) => {
  let G = groundOf(T), L = G.sp[sp]; if (L) return L;
  let S = gv[sp], H = S.habitat, plain = plainsBeast(S), n = 0; for (let c of sp) n = (n * 31 + c.charCodeAt(0)) | 0; let r = new n0(((T.seed || 7) * 13 + Math.abs(n % 9973)) | 0);
  let pick = (f) => { let out = []; for (let p of G.pts.map((p) => ({ x: p.x, z: p.z, s: f(p) + r.range(0, 0.22) })).sort((a, b) => b.s - a.s)) { if (out.length >= 16) break; out.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 62) || out.push(p); } return out; };
  return (G.sp[sp] = { bed: pick((p) => (plain ? p.open * 0.7 + Math.min(p.wd, 0.4) * 0.5 : p.wd * H.woods * 1.2 + p.br * H.brush)), feed: pick((p) => p.wd * H.woods * 0.6 + p.br * H.brush * 0.6 + p.open * H.pasture) });
};
var deepWay = (T, ax, az, bx, bz) => { let n = 0; for (let q = 1; q < 6; q++) T.waterDepth(Z(ax, bx, q / 6), Z(az, bz, q / 6)) > 0.7 && n++; return n; };

// ----- What the hour and the weather make an animal want -----
var dayAct = (S, hr) => { let i = Math.floor(hr) % 24, f = hr % 1; return Z(S.activity[i], S.activity[(i + 1) % 24], f * 0.7); };
var RAINY = { rain: 1, storm: 1 };
var moodOf = (S, key, hr, wx = `clear`, dry = 1e9) => {
  let a = dayAct(S, hr), t = tempAt(key, hr, wx);
  t > 86 && (a -= (t - 86) * 0.01); t < 42 && (a += Math.min(0.2, (42 - t) * 0.009));
  a += { storm: -0.58, rain: -0.1, fog: 0.08, overcast: 0.06 }[wx] || 0; dry < 280 && !RAINY[wx] && (a += 0.4); return a;
};
// Water is visited in the morning and again before dark, not whenever
var drinkTime = (hr, off = 0) => (hr > 6.8 + off && hr < 10.8 + off) || (hr > 15.2 + off && hr < 19.6 + off);

{
  let P = w2.prototype, upd = P.update;
  P.home = function () {
    if (this.den) return this.den; let T = this.w.terrain, G = sitesOf(T, this.species), r = this.r, kin = this.w.herds.filter((q) => q !== this && q.den && q.species === this.species).map((q) => q.den);
    let best = (L, x, z, want, not, k = 170) => { let b = null, bs = -1e9; for (let p of L) { if (not.includes(p)) continue; let s = p.s - Math.abs(Math.hypot(p.x - x, p.z - z) - want) / k - deepWay(T, x, z, p.x, p.z) * 0.25; for (let d of kin) d.bed.includes(p) && (s -= 0.5), d.feed.includes(p) && (s -= 0.2); s > bs && ((bs = s), (b = p)); } return b; };
    let bed = best(G.bed, this.x, this.z, 30, []) || { x: this.x, z: this.z, s: 0 }, two = best(G.bed, bed.x, bed.z, 90, [bed]), feed = []; for (let i = 0; i < 3; i++) { let p = best(G.feed, bed.x, bed.z, 80, feed); p && feed.push(p); }
    // Rabbits live and die within a stone's throw
    this.species === `rabbit` && (feed = groundOf(T).pts.map((p) => ({ x: p.x, z: p.z, s: 0.6, d: Math.hypot(p.x - bed.x, p.z - bed.z) })).filter((p) => p.d > 8 && p.d < 65).slice(0, 3));
    return (this.den = { bed: [bed, two].filter(Boolean), feed: feed.length ? feed : [bed], bias: r.range(-0.07, 0.07), off: r.range(-0.7, 0.9) });
  };
  P.badPlace = function (x, z) { let s = this.scare; return !!s && this.w.time - s.t < 480 && Math.hypot(x - s.x, z - s.z) < 110; };
  P.update = function (t) {
    upd.call(this, t); if (this.S.swim) return; let dt = t - (this.t1 ??= t); if (dt < 0.5) return; let w = this.w, id = w.sky.weatherId; this.t1 = t; dt = Math.min(2, dt);
    let S = this.S; S.water > 0 && (this.thirst = Math.min(1.4, (this.thirst ??= this.r.range(0.25, 1.05)) + (dt * seaThirst() * S.water ** 1.4 * (RAINY[id] ? 0.25 : 1) * (1 + Math.max(0, tempAt(regionKey(w.region), w.sky.hour, id) - 80) * 0.025)) / 540));
    // A change in the weather makes them change their minds, a few at a time
    if (this.wx !== id) { let was = this.wx; this.wx = id; if (was) { RAINY[was] && !RAINY[id] && (this.dryT = t); (id === `storm` || RAINY[was]) && this.until < 1e8 && (this.until = Math.min(this.until, t + this.r.range(3, 55))); } }
  };
  // Where to drink: the nearest water they are not afraid of and that nothing huge is standing in
  P.waterFor = function (c) {
    let w = this.w, T = w.terrain, G = groundOf(T), r = this.r, L = [];
    if (T.flood !== null) for (let p of G.shal) L.push([p[0], p[1], Math.hypot(p[0] - c[0], p[1] - c[1])]);
    else {
      for (let p of T.ponds) { let a = Math.atan2(c[0] - p.x, c[1] - p.z) + r.range(-0.7, 0.7), x = p.x + Math.sin(a) * p.r * 1.02, z = p.z + Math.cos(a) * p.r * 1.02; L.push([x, z, Math.hypot(x - c[0], z - c[1])]); }
      for (let p of G.creek) { let z = p[1] + (c[1] > p[1] ? 5.5 : -5.5); L.push([p[0], z, Math.hypot(p[0] - c[0], z - c[1])]); }
    }
    for (let p of w3trough(w)) L.push([p[0], p[1], Math.hypot(p[0] - c[0], p[1] - c[1])]);
    let big = this.S.danger ? [] : w.herds.filter((q) => q !== this && q.S.danger && !q.S.swim).map((q) => q.center()).filter(Boolean), best = null, bs = 1e9;
    for (let p of L) { let s = p[2] + (this.badPlace(p[0], p[1]) ? 400 : 0) + (big.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 28) ? 90 : 0) + r.range(0, 25); s < bs && ((bs = s), (best = p)); } return best;
  };
  P.plan = function () {
    if (this.S.swim) return this.wetPlan();
    let w = this.w, T = w.terrain, r = this.r, S = this.S, sky = w.sky, hr = sky.hour, t = w.time, D = this.home(), c = this.center() || [this.x, this.z], wx = sky.weatherId, n = this.members.length, type = `feed`, pt = null, stay = 0, wide = 3 + n, B = T.bound - 10, last = this.last, scare = this.scare;
    let ok = (p) => !this.badPlace(p.x, p.z) && !this.bad?.has(p), act = moodOf(S, regionKey(w.region), hr, wx, this.dryT === void 0 ? 1e9 : t - this.dryT) + D.bias, resting = last?.type === `rest`;
    // A place they could not get to, because of a fence for example, is not tried again
    last?.at && w.region.ranch && !this.ran && t < this.lastEnd - 5 && Math.hypot(c[0] - last.x, c[1] - last.z) > 25 && (this.bad ||= new Set()).add(last.at); this.ran = 0;
    if (scare && !scare.met && t - scare.t < 90 && this.run) {
      // After a run they come back together where the first one stopped, and stand and look back for a while
      scare.met = 1; pt = [this.run.x, this.run.z]; let near = sitesOf(T, this.species).bed.filter((p) => ok(p) && Math.hypot(p.x - pt[0], p.z - pt[1]) < 45)[0]; near && (pt = [near.x, near.z]); stay = r.range(35, 70); wide = 1.5 + n * 0.55; this.guard = 1;
    } else {
      this.guard = 0;
      if (this.thirst > 1 && wx !== `storm` && drinkTime(hr, D.off)) { let q = this.waterFor(c); q && ((pt = q), (type = `drink`), (stay = r.range(35, 80)), (this.thirst = r.range(0, 0.15))); }
      if (!pt && act < REST_AT + (resting ? 0.05 : -0.02)) {
        type = `rest`; stay = r.range(180, 340);
        if (resting && Math.hypot(c[0] - last.x, c[1] - last.z) < 20 && !this.badPlace(last.x, last.z) && !(wx === `storm` && !last.deep && !plainsBeast(S))) { this.goal = last; this.until = this.lastEnd = t + stay; return; }
        let bed = D.bed.find(ok) || sitesOf(T, this.species).bed.filter(ok).sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1]))[0], deep = 0;
        // In a storm the nearest thick cover will do. Plains animals just turn their backs to it.
        if (wx === `storm`) { deep = 1; if (plainsBeast(S)) bed = { x: c[0], z: c[1] }; else { let bs = -9; for (let p of groundOf(T).pts) { let d = Math.hypot(p.x - c[0], p.z - c[1]), s = Math.max(p.wd, p.br * 0.9) - d / 160; if (d > 150 || s <= bs || !ok(p)) continue; (s -= deepWay(T, c[0], c[1], p.x, p.z) * 0.3) > bs && ((bs = s), (bed = p)); } } }
        bed && ((pt = [bed.x + r.range(-4, 4), bed.z + r.range(-4, 4)]), (pt.at = bed), (pt.deep = deep));
      }
      if (!pt) {
        type = `feed`; stay = r.range(110, 230);
        // Corn feeders and food plots, mostly around the hours the corn is thrown
        let corn = (hr > 6 && hr < 9) || (hr > 16 && hr < 19.5) ? 0.75 : 0.35; if (S.feeder && r.chance(S.feeder * corn)) { let q = [...w.props.list.filter((e) => e.type === `feeder` && !e.empty), ...(T.region.plots || [])].filter((e) => !this.badPlace(e.x, e.z)).sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1]))[+!r.chance(0.75)]; q && (w.region.ranch || Math.hypot(q.x - c[0], q.z - c[1]) < 260) && (pt = [q.x + r.range(-4, 4), q.z + r.range(-4, 4)]); }
        let at = this.field; if (!pt && at && ok(at) && Math.hypot(c[0] - at.x, c[1] - at.z) < 60 && r.chance(0.6)) {
          // Feeding, they drift slowly into the wind
          let k = r.range(12, 30), s = r.range(-16, 16), x = X(c[0] - sky.windX * k + sky.windZ * s, -B, B), z = X(c[1] - sky.windZ * k - sky.windX * s, -B, B); Math.hypot(x - at.x, z - at.z) < 58 && T.waterDepth(x, z) <= 0.02 && ((pt = [x, z]), (pt.at = at));
        }
        if (!pt) {
          // Next feeding ground: rather where friends already are, never where a cat is lying
          let cats = S.hunter ? [] : w.herds.filter((q) => q.S.hunter).map((q) => q.center()).filter(Boolean), pals = PALS[this.species] ? w.herds.filter((q) => q !== this && PALS[this.species].includes(q.species)).map((q) => q.center()).filter(Boolean) : [], bs = -1e9, b = null, L = D.feed.filter(ok); L.length > 1 || (L = sitesOf(T, this.species).feed.filter(ok));
          for (let p of L) { let d = Math.hypot(p.x - c[0], p.z - c[1]), s = p.s - d / 260 + r.range(0, 0.55) - (p === at ? 0.5 : 0) - deepWay(T, c[0], c[1], p.x, p.z) * 0.2 - (cats.some((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 55) ? 0.8 : 0) + (pals.some((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 60) ? 0.45 : 0); s > bs && ((bs = s), (b = p)); }
          b ? ((this.field = b), (pt = [b.x + r.range(-9, 9), b.z + r.range(-9, 9)]), (pt.at = b)) : (pt = [c[0], c[1]]);
        }
      }
    }
    this.goal = this.last = { type, x: pt[0], z: pt[1], at: pt.at, deep: pt.deep }; this.until = this.lastEnd = t + Math.hypot(pt[0] - c[0], pt[1] - c[1]) / S.walk + stay;
    for (let m of this.members) m.slot = type === `drink` ? [m.r.range(-3, 3), m.r.range(-1, 1)] : [m.r.range(-1, 1) * wide, m.r.range(-1, 1) * wide];
  };
}
// Kinds that graze together, because more eyes are better
var PALS = { zebra: [`gnu`, `hartebeest`, `ostrich`], gnu: [`zebra`, `impala`], impala: [`zebra`, `gnu`], springbok: [`gemsbok`, `ostrich`], ostrich: [`springbok`, `zebra`], hartebeest: [`zebra`, `gnu`], tsessebe: [`zebra`], blesbok: [`blackgnu`], blackgnu: [`blesbok`] };
// Animals whose alarm everybody listens to
var SENTRY = { baboon: `baboons`, guinea: `guineafowl`, turkey: `turkeys` };

// ----- Alarm, running together, keeping watch -----
{
  let P = C2.prototype, flee = P.flee, see = P.perceive, upd = P.update, echo = 0;
  let alarm = (a, x, z) => {
    let w = a.w, S = a.S, far = (SENTRY[a.g.species] ? 125 : S.noise ? 80 : 55) * Math.min(1, w.sky.w.hear + 0.15), n = 0;
    for (let q of w.herds) {
      if (q === a.herd || q.S.swim || q.S.hunter || (q.S.danger && !S.danger)) continue;
      for (let m of q.members) {
        if (m.dead || m.gone || [`flee`, `wounded`, `charge`, `investigate`].includes(m.state)) continue; let d = m.pos.distanceTo(a.pos); if (d > far) continue; n++;
        if (d < 38 && m.r.chance(0.75 - m.bold * 0.5)) m.flee(x, z, `herd`); else { m.susp = Math.max(m.susp, 0.5); m.look = X(s0(m.yaw, Math.atan2(a.pos.x - m.pos.x, a.pos.z - m.pos.z)), -1.3, 1.3); m.state === `alert` || m.go(`alert`, m.r.range(4, 9)); }
      }
    }
    return n;
  };
  P.flee = function (x, z, why) {
    let was = this.state; flee.call(this, x, z, why); if (this.state !== `flee` || was === `flee` || this.S.swim) return;
    let h = this.herd, t = this.w.time, R = h.run; h.ran = 1;
    if (!R || t - R.t > 7) {
      h.run = { t, x: this.target[0], z: this.target[1], hold: this.timer }; h.scare = { x, z, t, why, n: (h.scare?.n || 0) + 1 }; h.den && h.field && h.badPlace(h.field.x, h.field.z) && (h.field = null);
      // The far side of the herd sees the rest go and follows, a moment later
      for (let m of h.members) { let d = m.pos.distanceTo(this.pos); m !== this && !m.dead && !m.delayFlee && m.state !== `flee` && m.state !== `wounded` && d < 170 && (m.delayFlee = [x, z, 0.4 + d * 0.016 + m.r.range(0, 0.8)]); }
      if (!echo) { echo = 1; let n = 0; try { n = alarm(this, x, z); } finally { echo = 0; } n > 1 && this.w.onAlarm?.(this, n, why); }
    } else {
      // Run where the first one ran, unless the danger is in the way
      let [px, pz] = [R.x + this.slot[0] * 0.7, R.z + this.slot[1] * 0.7], dx = px - this.pos.x, dz = pz - this.pos.z, ex = x - this.pos.x, ez = z - this.pos.z, d = Math.hypot(dx, dz) || 1, e = Math.hypot(ex, ez) || 1, B = this.w.terrain.bound - 6;
      (dx * ex + dz * ez) / (d * e) > 0.7 && e < 60 ? 0 : d > 30 && ((this.target = [X(px, -B, B), X(pz, -B, B)]), (this.timer = Math.max(this.timer, R.hold)));
    }
  };
  P.perceive = function (dt) {
    let s = this.susp; see.call(this, dt); if (this.susp <= s) return; let h = this.herd, w = this.w, p = w.player, k = 1, c = h.scare;
    c && (k += 0.35 * X(1 - (w.time - c.t) / 200)); w.sky.wind > 6 && (k += 0.12); this.state === `rest` && (k *= 0.88);
    // A truck is not a person. In Africa they stare at one that rolls slowly, and on a ranch they are used to it.
    if (p.ride) { w.region.ranch && (k *= 0.6); this.susp = s + (this.susp - s) * k; this.S.africa && this.dist > 42 && Math.abs(p.ride.v || 0) < 7 && (this.susp = Math.max(s, Math.min(this.susp, 0.92))); return; }
    this.susp = s + (this.susp - s) * k;
  };
  P.update = function (dt, quick) {
    let bed = this.bedded; upd.call(this, dt, quick); let h = this.herd, st = this.state; this.loose > 0 && (this.loose -= dt); if (this.dead || this.gone || this.S.swim) return;
    // Not getting anywhere: push straight through for a few seconds, and if that fails, stay where it is
    if (st === `travel` && h.goal && !(this.pause > 0)) {
      if ((this.tryT = (this.tryT || 0) + dt) > 3) { let G = h.goal, d = Math.hypot(G.x + this.slot[0] - this.pos.x, G.z + this.slot[1] - this.pos.z), same = this.tryG === G; this.tryT = 0; this.balk = same && d > this.tryD - 1 ? (this.balk || 0) + 1 : 0; this.tryG = G; this.tryD = same ? Math.min(this.tryD, d) : d; this.balk === 2 && (this.loose = 5); this.balk > 4 && ((this.balk = 0), (this.slot = [this.pos.x - G.x, this.pos.z - G.z])); }
    } else this.balk = 0;
    // A mouthful that cannot be reached, behind a trunk for example: graze here instead of walking round it
    if (st === `feed` && h.goal && !this.up) { if (this.biteAt !== this.slot) { this.biteAt = this.slot; this.biteT = 0; } if ((this.biteT += dt) > 7) { let G = h.goal; Math.hypot(G.x + this.slot[0] - this.pos.x, G.z + this.slot[1] - this.pos.z) > 0.7 && (this.slot = [this.pos.x - G.x, this.pos.z - G.z]); this.biteT = 0; } }
    if (st === `feed`) {
      // One in the group always has its head up, and after a scare most of them do
      if (h.guard) { !this.up && this.r.chance(dt * 0.6) && ((this.up = !0), (this.timer = this.r.range(3, 7)), (this.look = this.r.range(-1.2, 1.2))); }
      else if (h.members.length > 2) { let t = this.w.time; if ((h.postT || 0) < t) { h.postT = t + this.r.range(8, 15); h.post = this.r.chance(0.7) ? h.members[Math.floor(this.r.range(0, h.members.length - 0.01))] : null; } h.post === this && ((this.up = !0), (this.timer = Math.max(this.timer, 0.4)), (this.look = Math.sin(t * 0.45 + this.id) * 1.15)); }
    } else if (st === `rest` && this.bedded && !this.S.bird) {
      // They lie down with the wind at their backs: the nose covers behind, the eyes cover in front
      let sky = this.w.sky; bed || (this.lie = 2.2); this.lie > 0 && ((this.lie -= dt), (this.yaw += X(s0(this.yaw, Math.atan2(sky.windX, sky.windZ) + (((this.id * 37) % 11) / 11 - 0.5) * 1.1), -1.1 * dt, 1.1 * dt)));
    }
  };
}

// ----- What the hunter gets to hear and see of all this -----
{
  let P = u3.prototype, upd = P.update, pop = P.populate, end = P.end, read = P.read;
  P.populate = function (region) { this.w.onAlarm = (a, n, why) => this.overheard(a, n, why); pop.call(this, region); };
  P.overheard = function (a, n, why) {
    if (this.ended || this.w.time < 140 || why === `herd` || why === `shot` || a.pos.distanceTo(this.p.pos) > 200) return; let who = SENTRY[a.g.species], G = this.guide;
    if (G) return G.say(`Themba`, who ? `The ${who} have told everyone. We let it go quiet first.` : `The others heard that. Slowly now.`, 90);
    this.note(`alarm`, who ? `The ${who} gave you away. ${n} other animals looked up.` : `${n} other animals nearby heard that and looked up.`, 60);
  };
  P.update = function (dt) {
    let r = upd.call(this, dt); if (this.ended) return r; let w = this.w, sky = w.sky, id = sky.weatherId, p = this.p.pos;
    if (this.wx0 !== id) { let was = this.wx0; this.wx0 = id; was && w.time > 140 && (id === `storm` ? this.note(`wx`, `Storm. Many animals will sit it out under cover.`, 60) : RAINY[was] && !RAINY[id] && this.note(`wx`, `The rain is over. Animals will be up and feeding for a while.`, 60, `good`)); }
    // Thunder lifts a few heads
    if (sky.flash > 0.85 && !this.lit) { this.lit = 1; for (let h of w.herds) if (!h.S.swim && !h.S.danger && this.r.chance(0.3)) for (let a of h.members) [`feed`, `drink`].includes(a.state) && a.go(`alert`, a.r.range(1.5, 3)); } else sky.flash < 0.3 && (this.lit = 0);
    // Animals that notice a cat stand and call at it. That is worth listening to.
    if ((this.warnT = (this.warnT ?? 12) - dt) < 0) {
      this.warnT = 4;
      for (let h of w.herds) {
        if (!h.S.hunter || h.S.swim) continue; let c = h.center(); if (!c) continue;
        for (let q of w.herds) {
          if (q === h || q.S.hunter || q.S.danger || q.S.swim || !q.S.noise || (q.warnT || 0) > w.time || q.members.some(isRun)) continue; let m = q.members.find((e) => !e.dead && !e.gone && Math.hypot(e.pos.x - c[0], e.pos.z - c[1]) < (SENTRY[q.species] ? 60 : 38)); if (!m) continue;
          q.warnT = w.time + 110; for (let e of q.members) if (!e.dead && [`feed`, `drink`, `rest`, `travel`, `idle`].includes(e.state)) { e.look = X(s0(e.yaw, Math.atan2(c[0] - e.pos.x, c[1] - e.pos.z)), -1.3, 1.3); e.go(`alert`, e.r.range(6, 12)); } w.voice(m, q.S.noise);
          if (Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < 240 && !this.fly) { let t = `${l3(m.pos.x - p.x, m.pos.z - p.z)}`, who = many(q.species, 2); this.guide ? this.guide.say(`Themba`, `Listen, to the ${t}. The ${who} are calling at something. A hunter, I think.`, 120) : this.note(`cat`, `The ${who} to the ${t} are calling at something.`, 90); }
          break;
        }
      }
    }
    // Watching one feed, drink or rest puts the place on your map
    let a = this.eyeA; a && this.eyeK && this.eyeT >= 3 && !(a.placed ||= {})[this.eyeK] && ((a.placed[this.eyeK] = 1), this.learnSpot(a.g.species, this.eyeK, a.pos.x, a.pos.z)); return r;
  };
  P.read = function (e) {
    read.call(this, e); let sp = e.a?.g.species; if (!sp || gv[sp].swim) return; e.type === `bed` && this.learnSpot(sp, `rest`, e.x, e.z);
    e.type === `dropping` && sitesOf(this.w.terrain, sp).feed.some((q) => Math.hypot(q.x - e.x, q.z - e.z) < 40) && this.learnSpot(sp, `feed`, e.x, e.z);
  };
  P.learnSpot = function (sp, act, x, z) {
    let K = regionKey(this.w.region), T = this.w.terrain; if (this.w.region.ranch || !SPOTS[act] || gv[sp].swim) return; if (act === `drink` && T.flood === null) for (let q of T.ponds) Math.hypot(q.x - x, q.z - z) < q.r + 14 && ((x = q.x), (z = q.z));
    let L = ((this.save.spots ||= {})[K] ||= []), mine = L.filter((e) => e[0] === sp && e[1] === act); if (mine.some((e) => Math.hypot(e[2] - x, e[3] - z) < 50)) return;
    L.push([sp, act, Math.round(x), Math.round(z)]); mine.length >= SPOTS[act].max && L.splice(L.indexOf(mine[0]), 1); this.save.xp += 12; this.stat.xp += 12; this.say2(`On your map now: where ${many(sp, 2)} ${SPOTS[act].verb}.`, !1);
  };

  // ----- The animals you know get older while you are away -----
  P.end = function () {
    let s = this.save, news = (this.wildNews = []), real = this.w.time > 220 && !this.rejoin && (!this.w.region.ranch || this.haul.length > 0), here = new Set(this.w.animals.map((a) => a.regular).filter(Boolean)); this.w.onAlarm = null;
    if (real) for (let r of [...(s.regulars || [])]) {
      let was = r.rating, g = growUp(r); if (!g) continue; let life = lifeOf(r.species), over = g.age - life;
      if (over > 0 && !here.has(r) && this.r.chance(0.2 + over * 0.2)) { s.regulars.splice(s.regulars.indexOf(r), 1); (s.gone ||= []).unshift({ name: r.name, species: r.species, region: r.region, age: g.age, text: r.text, rating: r.rating }); s.gone.length = Math.min(8, s.gone.length); news.unshift(`${r.name}, the old ${gv[r.species].short.toLowerCase()}, has not been seen again. ${r.sex === `m` ? `He` : `She`} lived to ${g.age}.`); }
      else r.rating - was >= 3 && news.push(`${r.name} is ${g.age} now and rates ${r.rating}, up from ${was}.`);
    }
    let out = end.call(this); out && (out.wildNews = news); real && this.game.persist(); return out;
  };
  let U0 = o6.prototype, sum = U0.summary; U0.summary = function (h) { sum.call(this, h); let L = (h?.wildNews || []).slice(0, 3), at = this.el.querySelector(`.figs`); L.length && at && at.insertAdjacentHTML(`afterend`, `<p class="wnews">${L.map(e6).join(`<br>`)}</p>`); };
}
// A year for every eight hunts, in half-year steps
var growUp = (r) => {
  r.met ||= { age: l4(r.species, r.seed, { sex: r.sex, ...(r.ro || {}) }).age, text: r.text, rating: r.rating }; r.h = (r.h | 0) + 1; if (r.h % 4) return null;
  r.ro = { ...(r.ro || {}), grow: (r.ro?.grow || 0) + 0.5 }; let g = l4(r.species, r.seed, { sex: r.sex, ...r.ro }); r.rating = Math.round(g.rating); r.text = g.scoreText; r.detail = g.detail; return g;
};
// How good it will get if it is left alone, and how much time that leaves
var promise = (r) => { let best = -1, at = 0, g0 = r.ro?.grow || 0, a0y = l4(r.species, r.seed, { sex: r.sex, ...(r.ro || {}) }).age, life = lifeOf(r.species); for (let k = 0; a0y + k <= life; k += 0.5) { let v = l4(r.species, r.seed, { sex: r.sex, ...(r.ro || {}), grow: g0 + k }).rating; v > best + 0.5 && ((best = v), (at = k)); } return { best: Math.round(best), years: at, stage: a0y > life * 0.85 ? `Old, may not see many more seasons` : at > 1 && best - r.rating >= 4 ? `Still growing, could rate about ${Math.round(best)} in ${at} years` : `In its prime` }; };

// ----- Its day, for the field guide -----
var SPOTS = { rest: { verb: `lie up`, name: `Lies up`, col: `#6b4a2c`, max: 3 }, feed: { verb: `feed`, name: `Feeds`, col: `#5f7f24`, max: 4 }, drink: { verb: `come to drink`, name: `Drinks`, col: `#22749d`, max: 3 } };
var dayPlan = (sp, key) => { let S = gv[sp]; return Array.from({ length: 24 }, (_, h) => ({ rest: moodOf(S, key, h + 0.5) < REST_AT, drink: !S.swim && S.water >= 0.3 && drinkTime(h + 0.5, 0.1) })); };
var clock12 = (h) => (h % 24 === 0 ? `midnight` : h === 12 ? `noon` : `${h % 12 || 12} ${h % 24 < 12 ? `am` : `pm`}`);
var spans = (L) => { let out = []; if (L.every(Boolean)) return `All day`; for (let h = 0; h < 24; h++) if (L[h] && !L[(h + 23) % 24]) { let e = h; while (L[(e + 1) % 24]) e++; out.push(`${clock12(h)} to ${clock12((e + 1) % 24)}`); } return out.join(` and `) || `Hardly ever`; };
{
  let P = o6.prototype, guide = P.do_guide, map = P.do_map, tell = SafariGuide.prototype.tellTrack;
  P.do_guide = function (sp) {
    guide.call(this, sp); let cur = this.gsp, S = gv[cur], g = this.g, key = regionKey(g.world.region), D = dayPlan(cur, key), at = this.el.querySelector(`.list .facts`), now = g.hunt ? g.world.sky.hour : -1, L = (g.save.spots?.[key] || []).filter((e) => e[0] === cur); if (!at) return;
    let rows = [[`Feeds`, spans(D.map((e) => !e.rest))], [`Lies up`, `${spans(D.map((e) => e.rest))}${S.swim ? `` : plainsBeast(S) ? `, out in the open` : `, in cover`}`], ...(S.swim || S.water < 0.3 ? [] : [[`Drinks`, spans(D.map((e) => e.drink))]]), ...(S.swim ? [] : [[`In a storm`, plainsBeast(S) ? `Turns its back and waits` : `Sits tight in cover`]]), ...(S.africa && !S.swim ? [[`Sees a truck`, `Stares, if it rolls slowly`]] : []), ...(SENTRY[cur] ? [[`If it sees you`, `Everything nearby hears about it`]] : []), ...(g.world.region.ranch || S.swim ? [] : [[`Places you know`, L.length ? `${L.length}, on your hunt map` : `None yet. Watch one feed, drink or rest.`]])];
    at.insertAdjacentHTML(`afterend`, `<div class="day24"><b>Its day</b><div class="bar" role="img" aria-label="Hours it feeds, lies up and drinks">${D.map((e, h) => `<i class="${e.rest ? `r` : `f`}${e.drink ? ` d` : ``}${h === Math.floor(now) ? ` now` : ``}"></i>`).join(``)}</div><div class="hrs"><span>12 am</span><span>6 am</span><span>noon</span><span>6 pm</span><span>12 am</span></div><div class="key"><span><i class="f"></i>Feeds</span><span><i class="r"></i>Lies up</span>${S.swim || S.water < 0.3 ? `` : `<span><i class="d"></i>Drinks</span>`}</div></div><dl class="facts">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(``)}</dl>`);
  };
  // Places you have learned, on the hunt map
  let spotsNow = (ui, h) => { let L = h.save.spots?.[regionKey(h.w.region)] || [], sel = ui.spotSel; if (h.w.region.ranch) return [[], ``, L]; if (sel === void 0 || (sel !== `all` && sel !== `none` && !L.some((e) => e[0] === sel))) { let g = h.run.goals.find((q) => q.species && L.some((e) => e[0] === q.species)); sel = g ? g.species : `all`; } return [sel === `none` ? [] : L.filter((e) => sel === `all` || e[0] === sel), sel, L]; };
  P.do_map = function () {
    map.call(this); let h = this.g.hunt; if (!h || h.w.region.ranch) return; let [, sel, L] = spotsNow(this, h), side = this.el.querySelector(`aside`), kinds = [...new Set(L.map((e) => e[0]))].sort((a, b) => gv[a].short.localeCompare(gv[b].short)), last = side?.lastElementChild; if (!last) return;
    last.insertAdjacentHTML(`beforebegin`, L.length ? `<div class="spk"><b>Animal places you know</b><select aria-label="Show places for">${[[`all`, `Every animal`], ...kinds.map((k) => [k, gv[k].short]), [`none`, `Hide them`]].map(([v, t]) => `<option value="${v}" ${v === sel ? `selected` : ``}>${t}</option>`).join(``)}</select><div>${Object.values(SPOTS).map((s) => `<span><i style="background:${s.col}"></i>${s.name}</span>`).join(``)}</div></div>` : `<p><b>Animal places</b><br>Watch an animal through your binoculars while it feeds, drinks or rests, and the place goes on this map.</p>`);
    let e = side.querySelector(`.spk select`); e && (e.onchange = () => { this.spotSel = e.value; this.do_map(); });
  };
  let ext = mapExtra; mapExtra = (cv, h) => {
    let [L] = spotsNow(h.game.ui, h), f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), at = (v) => (v / m + 0.5) * d, G = [];
    for (let [sp, act, x, z] of L) { let q = G.find((e) => e.act === act && Math.hypot(e.x - x, e.z - z) < 26); q ? q.sp.includes(sp) || q.sp.push(sp) : G.push({ act, x, z, sp: [sp] }); }
    for (let q of G) { let o = SPOTS[q.act], twin = G.findIndex((e) => e !== q && Math.hypot(e.x - q.x, e.z - q.z) < 16) >= 0 ? (q.act === `drink` ? 9 : -9) * p : 0, x = at(q.x) + twin, y = at(q.z);
      f.fillStyle = o.col; f.strokeStyle = `#fff`; f.lineWidth = 2 * p; f.beginPath(); f.arc(x, y, 8.5 * p, 0, 7); f.fill(); f.stroke(); f.fillStyle = f.strokeStyle = `#fff`; f.lineWidth = 1.8 * p; f.lineCap = `round`; f.beginPath();
      if (q.act === `drink`) { f.moveTo(x, y - 5 * p); f.quadraticCurveTo(x + 6 * p, y + 3 * p, x, y + 4.6 * p); f.quadraticCurveTo(x - 6 * p, y + 3 * p, x, y - 5 * p); f.fill(); } else if (q.act === `feed`) { for (let k of [-1, 0, 1]) { f.moveTo(x + k * 1.2 * p, y + 4.5 * p); f.lineTo(x + k * 4 * p, y - (4.5 - Math.abs(k) * 1.5) * p); } f.stroke(); } else { f.ellipse(x, y + 1.5 * p, 5 * p, 2.6 * p, 0, 0, 7); f.fill(); }
      if (G.length <= 12) { let s = q.sp.slice(0, 2).map((k) => gv[k].short).join(`, `) + (q.sp.length > 2 ? ` and ${q.sp.length - 2} more` : ``); f.font = `700 ${14 * p}px 'National Park Variable', sans-serif`; let r = x > d * 0.72; f.textAlign = r ? `right` : `left`; f.lineWidth = 4 * p; f.strokeStyle = `#e6ead9`; f.strokeText(s, x + (r ? -12 : 12) * p, y + 5 * p); f.fillStyle = o.col; f.fillText(s, x + (r ? -12 : 12) * p, y + 5 * p); } }
    ext(cv, h);
  };
  // At the sticks: an animal that stays lying down is whistled up, and when nothing comes right they try from another side
  let coach = SafariGuide.prototype.coach;
  SafariGuide.prototype.coach = function (a) {
    coach.call(this, a); let k = this.coachK, him = a.g.sex === `m` ? `He` : `She`; this.badLong = this.good || this.photoJob(a) ? 0 : (this.badLong || 0) + 0.3;
    if (this.whistleT && this.t > this.whistleT) { this.whistleT = 0; this.w.audio?.voice(`whistle`, this.R.pos.x, this.R.pos.z, 1); this.getUp(a); }
    if (k === `bed` && this.badLong > 11 && !(this.t < this.whistled)) { this.whistled = this.t + 50; this.whistleT = this.t + 3.5; this.badLong = 0; this.coachS = this.t + 6; this.say(`Riaan`, `${him} could lie there for hours. I will whistle, and ${him.toLowerCase()} will stand. Get ready.`, 0, !0); }
    else if ([`front`, `back`, `face`, `tail`, `hid`].includes(k) && this.badLong > 24) { this.badLong = 6; this.shiftSpot(a); }
  };
  // The whole herd gets to its feet and looks round for a few seconds before it goes on feeding
  SafariGuide.prototype.getUp = function (a) {
    let h = a.herd, c = h.center(), t = this.w.time; if (!c || h.members.some(isRun)) return; h.goal = { type: `feed`, x: c[0], z: c[1] }; h.until = t + 70;
    for (let m of h.members) if (!m.dead && !m.gone) { m.slot = [m.pos.x - c[0], m.pos.z - c[1]]; m.state = `feed`; m.bedded = !1; m.up = !0; m.pause = 0; m.timer = m.r.range(7, 11); m.look = X(s0(m.yaw, angTo(m.pos, this.R.pos)), -1.2, 1.2); }
    // The one we want gets up and takes a step or two across the front of us
    let line = angTo(this.p.pos, a.pos), k = Math.abs(s0(a.yaw, line + 1.57)) < 1.57 ? 1.57 : -1.57; a.up = !1; a.timer = 6; a.slot = [a.pos.x + Math.sin(line + k) * 2.2 - c[0], a.pos.z + Math.cos(line + k) * 2.2 - c[1]];
  };
  SafariGuide.prototype.shiftSpot = function (a) {
    let p = this.p.pos, T = this.w.terrain, from = angTo(a.pos, p), r = X(gap(a.pos, p), this.ring()[0], this.ring()[2]), best = null;
    for (let da of [0.35, -0.35, 0.6, -0.6, 0.9, -0.9, 1.25, -1.25]) {
      let an = from + da, x = a.pos.x + Math.sin(an) * r, z = a.pos.z + Math.cos(an) * r; if (Math.abs(x) > T.bound - 8 || Math.abs(z) > T.bound - 8 || T.waterDepth(x, z) > (T.flood === null ? 0.03 : 0.6)) continue;
      let sb = this.w.veg.sightBlock(x, T.heightAt(x, z) + 1.45, z, a.pos.x, a.midY, a.pos.z); if (sb > 0.4) continue;
      let ux = -Math.sin(an), uz = -Math.cos(an), clear = this.w.animals.every((o) => { if (o === a || o.dead) return !0; let ox = o.pos.x - x, oz = o.pos.z - z, f = ox * ux + oz * uz; return f < 4 || f > r + 28 || Math.abs(ox * uz - oz * ux) > 1.2 + o.body.scale * 0.4; });
      let side = Math.abs(Math.sin(s0(an + Math.PI, a.yaw))), s = side + (clear ? 1 : 0) - sb - Math.abs(da) * 0.2 - (this.scent(x, z, a.pos) ? 0.8 : 0); (!best || s > best.s) && (best = { s, x, z, da });
    }
    if (!best) return this.getUp(a); this.track = null; this.to(`stalk`); this.spot = { x: best.x, z: best.z, ax: a.pos.x, az: a.pos.z, down: 0, a }; this.spotT = 8; this.say(`Themba`, `No good from here. Come, more to the ${s0(angTo(p, a.pos), angTo(p, best)) > 0 ? `left` : `right`}. Stay low.`, 0, !0);
  };
  // Themba knows what they are up to, not only how old the track is
  SafariGuide.prototype.tellTrack = function (e) { tell.call(this, e); let g = this.herd?.goal, hot = tempAt(regionKey(this.w.region), this.w.sky.hour, this.w.sky.weatherId) > 82; g && this.say(`Themba`, { drink: `They are walking to water.`, rest: hot ? `They are looking for shade to lie down.` : `They are going to lie up. They will not go far.`, feed: `They feed as they walk.` }[g.type] || `They are not in a hurry.`, 80); };
}
