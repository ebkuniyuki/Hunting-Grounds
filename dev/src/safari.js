// ---------- Guided safari: the trip, the two guides, shooting sticks ----------
var tripPaid = (save, k) => !Tv[k].price || !!save.africa?.paid;
var angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

Object.assign(o6.prototype, {
  tripCard(k) {
    let v = Tv[k], e = this.g.save, ok = e.money >= v.price;
    this.show(`trip`, `<section class="sheet center">${i6(v.name, t6(e.money), `board`)}<div class="body stack"><p><b>${v.place}</b></p><p>You hunt on foot with two guides. Themba finds and follows the tracks. Riaan stays at your shoulder, sets up the shot and backs you up.</p><p>${v.species.length} species live here. Two of them are protected and are for the camera only.</p><p>You pay for the trip once. After that you can come back whenever you like.</p><button class="btn" data-do="paytrip:${k}" ${ok ? `` : `disabled`}>${ok ? `Book the trip, ${t6(v.price)}` : `You need ${t6(v.price - e.money)} more`}</button><button class="btn alt" data-do="board">Not yet</button></div></section>`);
  },
  do_paytrip(k) {
    let v = Tv[k], e = this.g.save;
    if (e.africa.paid || e.money < v.price || r4(e.xp) < v.level) return;
    e.money -= v.price; e.africa.paid = !0; this.g.persist(); this.g.audio.ui(`buy`); this.g.travel(k);
  },
});

// ----- Shooting sticks stance: ends as soon as you walk -----
var poleSticks = (open) => {
  let b = new p0(), wood = $(0x7a5a38), tie = $(0x2c241c);
  if (open) { for (let k = 0; k < 3; k++) { let a = k * 2.094 + 0.5; dv(b, [Math.sin(a) * 0.36, -0.05, Math.cos(a) * 0.36], [-Math.sin(a) * 0.055, 1.56, -Math.cos(a) * 0.055], 0.014, wood); } b.box([0, 1.36, 0], [0.06, 0.07, 0.06], tie); }
  else { for (let x of [-0.018, 0.018, 0]) dv(b, [x, -0.72, x ? 0 : 0.02], [x * 1.4, 0.84, x ? 0 : 0.02], 0.014, wood); b.box([0, 0.55, 0.005], [0.07, 0.06, 0.05], tie); }
  return lv(b);
};
{
  let upd = o2.prototype.update, tog = o2.prototype.toggleStance;
  o2.prototype.update = function (e, t) {
    this.stance === `sticks` && (this.ride || Math.hypot(this.in.mx, this.in.my) > 0.35) && (this.stance = `stand`);
    return upd.call(this, e, t);
  };
  o2.prototype.toggleStance = function () { this.stance === `sticks` ? (this.stance = `crouch`) : tog.call(this); };
}

// ----- A person who walks with you -----
var Companion = class {
  constructor(w, look, x, z, body) {
    this.w = w; this.body = body || new r2(look); w.scene.add(this.body.group); this.pos = new U(x, w.groundAt(x, z, 1e3), z);
    this.yaw = 0; this.speed = 0; this.stance = `stand`; this.to = null; this.pace = 2.4; this.point = 0; this.pointAt = 0; this.empty = !look.gun; this.stuck = 0; this.turn = 0; this.moved = 0; this.ghost = 0; this.netT = 0;
    look.gun && this.body.setWeapon(look.gun);
  }
  go(x, z, pace = 2.4) { this.to = [x, z]; this.pace = pace; }
  stop(yaw) { this.to = null; yaw !== void 0 && (this.face = yaw); }
  hop(x, z) { this.pos.set(x, this.w.groundAt(x, z, this.pos.y), z); this.speed = 0; }
  update(dt) {
    let p = this.pos, w = this.w, want = 0, dir = this.face;
    if (this.to) {
      let dx = this.to[0] - p.x, dz = this.to[1] - p.z, d = Math.hypot(dx, dz);
      if (d < 0.5) this.to = null;
      else {
        want = Math.min(this.pace, 0.6 + d * 1.6); let a = Math.atan2(dx, dz), sx = Math.sin(a), sz = Math.cos(a), ax = p.x + sx * 2.2, az = p.z + sz * 2.2;
        this.ghost > 0 || w.veg.near(ax, az, 3, (e) => { if (!e.r) return; let ex = p.x - e.x, ez = p.z - e.z, r = Math.hypot(ex, ez) || 0.1; if (r > 4.5 || (ex * sx + ez * sz) / r > 0.3) return; let k = ((e.r + 0.7) / r) * 1.4, s = ex * sz - ez * sx > 0 ? 1 : -1; sx += (ex / r) * k * 0.5 + sz * s * k * 0.7; sz += (ez / r) * k * 0.5 - sx * s * k * 0.7; });
        for (let o of w.terrain.ponds) { let ex = p.x - o.x, ez = p.z - o.z, r = Math.hypot(ex, ez), edge = o.r + 4; if (Math.hypot(this.to[0] - o.x, this.to[1] - o.z) > edge && r < edge && (ex * sx + ez * sz) / r < 0.4) { let s = ex * sz - ez * sx > 0 ? 1 : -1; sx = (ex / r) * 0.5 + (ez / r) * s; sz = (ez / r) * 0.5 - (ex / r) * s; } }
        if (this.turn > 0) { this.turn -= dt; let k = this.side * 1.3, c = Math.cos(k), s = Math.sin(k), nx = sx * c + sz * s; sz = sz * c - sx * s; sx = nx; }
        dir = Math.atan2(sx, sz); this.ghost -= dt;
        // Hung up on something for a while: push straight through it
        if ((this.netT += dt) > 6) { this.netP && want > 1 && gap(p, this.netP) < 3 && (this.ghost = 3); this.netT = 0; this.netP = { x: p.x, z: p.z }; }
        this.stuck += dt; if (this.stuck > 1.4) { this.lastP && want > 1 && gap(p, this.lastP) < 0.5 && ((this.side = -(this.side || 1)), (this.turn = 1.3)); this.lastP = { x: p.x, z: p.z }; this.stuck = 0; }
      }
    }
    dir !== void 0 && (this.yaw += s0(this.yaw, dir) * (1 - Math.exp(-(want ? 6 : 4) * dt)));
    this.speed = o0(this.speed, want, 6, dt);
    if (this.speed > 0.03) { p.x += Math.sin(this.yaw) * this.speed * dt; p.z += Math.cos(this.yaw) * this.speed * dt; this.ghost > 0 || (w.veg.collide(p, 0.28), w.props.collide(p, 0.3)); this.moved += this.speed * dt; }
    p.y = w.groundAt(p.x, p.z, p.y); this.show(dt);
  }
  show(dt) {
    let g = this.body.group; g.position.copy(this.pos); g.rotation.set(0, this.yaw, 0); g.visible = this.w.camera.position.distanceTo(this.pos) < 200; if (!g.visible) return;
    this.body.animate(dt, { speed: this.speed, stance: this.stance, aim: !!this.aim, sprint: this.speed > 4, use: !!this.kneel }); this.arms(dt);
  }
  arms(dt) {
    let b = this.body.b, sw = Math.sin(this.body.phase * 6.28318) * X(this.speed / 2) * 0.45; this.point = o0(this.point, +!!this.pointing, 6, dt);
    if (this.empty) { b[3].rotation.set(-0.06 + sw, 0, 0.07); b[4].rotation.set(-0.22, 0, 0); b[5].rotation.set(-0.06 - sw, 0, -0.07); b[6].rotation.set(-0.22, 0, 0); }
    if (this.point > 0.02 && this.empty) { b[5].rotation.set(Z(-0.06 - sw, -1.5, this.point), 0, Z(-0.07, 0.04, this.point)); b[6].rotation.set(Z(-0.22, -0.04, this.point), 0, 0); }
  }
  sit(car, off, dt) { let g = this.body.group; this.pos.copy(car.pos); this.yaw = car.yaw; this.speed = 0; this.to = null; g.visible = !0; g.position.copy(car.pos).add(new U(...off).applyEuler(car.group.rotation)); g.rotation.order = `YXZ`; g.rotation.copy(car.group.rotation); this.body.animate(dt, { speed: 0, stance: `blind` }); this.arms(dt); }
  remove() { this.w.scene.remove(this.body.group); this.body.mesh.geometry.dispose(); this.body.mesh.material.dispose(); }
};

// ----- The hunt as the guides run it -----
var isRun = (a) => a.state === `flee` || a.state === `wounded` || a.state === `charge`;
var SafariGuide = class {
  constructor(h) {
    this.h = h; this.w = h.w; this.p = h.p; let c = this.p.pos, d = this.w.region.dress;
    this.T = new Companion(this.w, { dress: { ...d, shirt: 0x3f5a3a, vest: 0x35492f, pants: 0x3b3a30, hat: 0x2f4a2c, brim: 0x294026 }, skin: 0x5a3a26, hair: 0x17120f }, c.x - 2.5, c.z - 4.5);
    this.R = new Companion(this.w, { dress: { ...d, shirt: 0x6f8296, vest: 0x5c4a36, pants: 0x4a4438, hat: 0xd8cba8, brim: 0xc4b58e }, skin: 0xb07a55, hair: 0x8b8272, gun: ry.dbl470 ? `dbl470` : `bolt308` }, c.x + 2.4, c.z - 1.2);
    this.T.yaw = this.R.yaw = this.T.face = this.R.face = 0;
    this.bundle = poleSticks(!1); this.bundle.position.set(0.05, 1.22 - 1.08, -0.3); this.bundle.rotation.z = 0.35; this.T.body.b[1].add(this.bundle);
    this.open = poleSticks(!0); this.open.visible = !1; this.w.scene.add(this.open);
    this.p.guided = !0; this.said = {}; this.t = 0; this.talkT = 0; this.queue = []; this.think = 0; this.herd = null; this.pick = null; this.spot = null; this.step = `start`; this.stepT = 0; this.free = !1; this.shots = 0;
    // The day starts with the wind in your face, as any guide would plan it
    let h1 = this.chooseHerd()?.center(); h1 && (this.w.sky.windAngle = Math.atan2(c.x - h1[0], c.z - h1[1]) + (Math.random() - 0.5) * 1.6);
  }
  to(s) { this.low && [`blood`, `rest`, `find`].includes(s) && ((this.low = !1), this.p.stance === `crouch` && (this.p.stance = `stand`)); this.step = s; this.stepT = 0; this.T.pointing = !1; this.T.kneel = !1; this.mark = null; s !== `shoot` && s !== `set` && this.pack(); }
  // One caption at a time. Each line stays long enough to read, and repeats only after a pause.
  say(who, text, again = 25, now = !1) {
    if ((this.said[text] || -99) > this.t - again) return; this.said[text] = this.t;
    let left = 2.2 - (this.t - (this.voiceT ?? -9));
    now ? (left > 0 && this.el && !this.el.hidden ? ((this.queue = [[who, text]]), (this.talkT = Math.min(this.talkT, left))) : ((this.queue = []), this.voice(who, text))) : this.queue.length < 2 && this.queue.push([who, text]);
  }
  voice(who, text) {
    this.voiceT = this.t;
    let el = this.el ||= (() => { let e = document.createElement(`div`); e.id = `say`; e.setAttribute(`aria-live`, `polite`); this.h.hud.el.append(e); return e; })();
    el.innerHTML = `<b></b><span></span>`; el.firstChild.textContent = who; el.lastChild.textContent = text; el.hidden = !1; el.className = who === `Themba` ? `th` : ``; this.talkT = 1.5 + text.length * 0.048;
  }
  // ----- What we are after -----
  wants(a) {
    let run = this.h.run, open = run.goals.filter((g) => g.n < g.count);
    if (a.dead || a.gone || a.g.age < 1) return 0;
    if (this.free || run.failed || run.done || !open.length) return !a.S.photo && (a.S.minPower || 0) <= this.p.weapon.power * 1.3;
    return open.some((g) => (g.type === `distinct` ? !a.S.photo && !run.kinds.has(a.g.species) && (a.S.minPower || 0) <= this.p.weapon.power * 1.3 : (!g.species || g.species === a.g.species) && (!g.any || g.any.includes(a.g.species)) && (!g.sex || g.sex === a.g.sex) && (!g.minRating || a.g.rating >= g.minRating) && (!g.legend || g.legend === a.g.legend)));
  }
  goalFor(a) { return this.free ? null : this.h.run.goals.find((g) => g.n < g.count && (g.species === a.g.species || g.any?.includes(a.g.species))); }
  photoJob(a) { return !!a?.S.photo || this.goalFor(a)?.type === `photo`; }
  chooseHerd() {
    let best = null, bd = 1e9;
    for (let h of this.w.herds) { let c = h.center(); if (!c || !h.members.some((a) => this.wants(a))) continue; let d = Math.hypot(c[0] - this.p.pos.x, c[1] - this.p.pos.z) + (h.members.some(isRun) ? 120 : 0) + (this.free ? (h.n0 ??= Math.random() * 60) : 0); d < bd && ((bd = d), (best = h)); }
    return best;
  }
  mid() { let c = this.herd?.center(); return c && { x: c[0], z: c[1] }; }
  value(a) { let g = this.goalFor(a); return (a.g.sex === `m` ? 25 : 0) + a.g.rating * 0.6 + (g?.minRating && a.g.rating >= g.minRating ? 200 : 0) + (a.g.legend ? 400 : 0); }
  sees(a, x = this.p.pos.x, z = this.p.pos.z, up = 1.55) { return this.w.veg.sightBlock(x, this.w.terrain.heightAt(x, z) + up, z, a.pos.x, a.midY, a.pos.z); }
  // ----- Tracks are the real prints the herd has left -----
  freshTrack(after = -1) {
    let best = null, bs = 1e9, m = this.mid();
    for (let e of this.w.tracks.list) { if (e.type !== `print` || e.a.herd !== this.herd || e.a.dead || e.time <= after) continue; let d = gap(e, this.p.pos); if (d < 9) continue; let s = d + (this.w.time - e.time) * 0.25 + (m && gap(e, m) < this.stalkR() * 0.8 ? 60 : 0); s < bs && ((bs = s), (best = e)); }
    return best;
  }
  nextTrack(cur, type = `print`, reach = 22) {
    let far = null, first = null;
    for (let e of this.w.tracks.list) { if (e.a !== cur.a || (type === `blood` ? e.type !== `blood` : e.type === `blood`) || e.time <= cur.time) continue; let d = gap(e, cur); d < reach && d > 4 && (!far || e.time > far.time) && (far = e); (!first || e.time < first.time) && d >= reach && (first = e); }
    return far || first;
  }
  stalkR() { return this.herd ? X(this.herd.S.senses.sight + 14, 70, 140) : 110; }
  ring() {
    let S = this.herd.S, g = this.pick && this.goalFor(this.pick), k = this.p.weapon.kind;
    if (g?.minDist) return [g.minDist / p4 + 8, g.minDist / p4 + 22, g.minDist / p4 + 38];
    if (k === `bow` || k === `shotgun`) return [20, 25, 30];
    let r = this.pick && this.photoJob(this.pick) ? (S.danger ? 48 : 34) : X(S.senses.sight * 0.6, S.danger ? 52 : 34, 78); return [r * 0.82, r, r * 1.22];
  }
  findSpot(a, loose) {
    let sk = this.w.sky, me = this.p.pos, long = !!this.goalFor(a)?.minDist, best = null, bs = loose ? -99 : long ? -4 : -1.4, lim = this.w.terrain.bound - 8;
    for (let r of this.ring()) for (let k = 0; k < 20; k++) {
      let an = k * 0.31416 + r, x = a.pos.x + Math.sin(an) * r, z = a.pos.z + Math.cos(an) * r; if (Math.abs(x) > lim || Math.abs(z) > lim || this.w.terrain.waterDepth(x, z) > (this.w.terrain.flood === null ? 0.03 : 0.6)) continue;
      let down = Math.sin(an) * sk.windX + Math.cos(an) * sk.windZ, s = down * 1.3 - Math.hypot(x - me.x, z - me.z) / (long ? 160 : 75); if (down < -0.35) s -= 2.2; if (s < bs) continue; 
      for (let o of this.herd.members) o !== a && !o.dead && Math.hypot(o.pos.x - x, o.pos.z - z) < 26 && (s -= 1.5);
      let sb = this.sees(a, x, z); if (sb > (loose ? 0.8 : 0.5)) continue; s += this.w.veg.coverAt(x, z) * 0.5 - sb * 1.5; this.w.veg.near(x, z, 1.4, (e) => { e.r && (s -= 2); }); s > bs && ((bs = s), (best = { x, z, ax: a.pos.x, az: a.pos.z, down }));
    }
    return best;
  }
  // Would they smell us from here?
  reach() { let k = this.w.sky; return this.herd.S.senses.smell * this.p.mod.smell * 0.5 * X(0.62 + k.wind * 0.18, 0.5, 1.25) + 14; }
  scent(x, z, m) { let k = this.w.sky, dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz) || 1; return d < this.reach() && (dx * k.windX + dz * k.windZ) / d > 0.7; }
  badWind(m) { let p = this.p.pos, t = this.track; return this.scent(p.x, p.z, m) || (t && gap(p, t) < 60 && this.scent(t.x, t.z, m)); }
  // Circle the herd when the straight line would walk into it or put our scent on it.
  around(s) {
    let m = this.mid(), T = this.T.pos; if (!m) return s; let keep = this.ring()[0] * 0.95, dT = gap(T, m), bad = !1;
    for (let i = 1; i < 8; i++) { let x = T.x + ((s.x - T.x) * i) / 8, z = T.z + ((s.z - T.z) * i) / 8; (Math.hypot(x - m.x, z - m.z) < Math.min(keep, gap(s, m) * 0.95) || this.scent(x, z, m)) && (bad = !0); } if (!bad) return s;
    let a0 = angTo(m, T), turn = s0(a0, angTo(m, s)), R = X(dT, keep * 1.35, 225), cost = (dir) => { let all = dir > 0 ? (turn + 6.2832) % 6.2832 : (6.2832 - turn) % 6.2832, c = all * 0.6; for (let q = 0.2; q < all; q += 0.3) { let an = a0 + dir * q, x = m.x + Math.sin(an) * R, z = m.z + Math.cos(an) * R; this.scent(x, z, m) && (c += 2.5); Math.max(Math.abs(x), Math.abs(z)) > this.w.terrain.bound - 5 && (c += 3); } return [c, all]; };
    let [c1, l1] = cost(1), [c2, l2] = cost(-1), dir = c1 <= c2 ? 1 : -1, all = dir > 0 ? l1 : l2; if (all < 0.45) return s; let an = a0 + dir * Math.min(0.55, all); return { x: m.x + Math.sin(an) * R, z: m.z + Math.cos(an) * R };
  }
  choosePick() {
    let best = null, bs = -1e9; for (let a of this.herd.members) { if (!this.wants(a)) continue; let s = this.value(a) - gap(a.pos, this.p.pos) * 0.35 + (a === this.pick ? (this.step === `shoot` && !(this.blindT > 5) ? 90 : 25) : 0) - (this.sees(a) >= 0.8 ? 45 : 0); s > bs && ((bs = s), (best = a)); }
    best !== this.pick && ((this.pick = best), (this.coachK = ``)); return best;
  }
  // ----- Who walks where -----
  lead(x, z, slow) {
    let T = this.T, p = this.p, d = gap(T.pos, p.pos), run = p.speed > 3.6;
    T.stance = slow ? `crouch` : `stand`;
    this.waits = d > (this.waits ? (slow ? 6 : 9) : slow ? 10 : 15); if (this.waits) { let r = Math.hypot(x - T.pos.x, z - T.pos.z), pr = Math.hypot(x - p.pos.x, z - p.pos.z); if (pr < r) T.go(x, z, 5); else { T.stop(angTo(T.pos, p.pos)); this.waitT = (this.waitT || 0) + 1; this.waitT > 420 && ((this.waitT = 0), this.say(`Themba`, `This way.`, 20)); } return; }
    this.waitT = 0; T.go(x, z, slow ? 1.5 : run ? 5 : d < 6 ? 3 : 2.3);
  }
  shadow(dt) {
    let R = this.R, p = this.p; this.hd ??= p.yaw; p.speed > 0.5 && (this.hd += s0(this.hd, this.wasP ? angTo(this.wasP, p.pos) : p.yaw) * (1 - Math.exp(-2.5 * dt))); (this.wasP ||= { x: 0, z: 0 }).x = p.pos.x; this.wasP.z = p.pos.z;
    let s = Math.sin(this.hd), c = Math.cos(this.hd), at = this.step === `shoot` && p.stance === `sticks`, x = p.pos.x - s * (at ? 0.5 : 1.3) + c * (at ? 1 : 1.9), z = p.pos.z - c * (at ? 0.5 : 1.3) - s * (at ? 1 : 1.9), d = Math.hypot(x - R.pos.x, z - R.pos.z), far = gap(R.pos, p.pos);
    R.stance = at ? `stand` : p.stance === `stand` || p.stance === `sticks` || p.stance === `blind` ? `stand` : `crouch`;
    far > 55 ? R.hop(p.pos.x - s * 9, p.pos.z - c * 9) : (this.rGo = at ? d > 0.7 : p.speed > 0.4 ? d > (this.rGo ? 0.5 : 1.4) : this.rGo ? d > 0.8 && far > 2.6 : far > 4.5) ? R.go(x, z, Math.max(1.5, p.speed * 1.15 + d * 0.35)) : R.stop(this.pick && (this.step === `shoot` || this.step === `set`) ? angTo(R.pos, this.pick.pos) : p.yaw);
  }
  plant(x, z, yaw) { this.open.position.set(x + Math.sin(yaw) * 0.62, this.w.groundAt(x, z, 1e3), z + Math.cos(yaw) * 0.62); this.open.rotation.y = yaw; this.open.visible = !0; this.bundle.visible = !1; }
  pack() { this.open && (this.open.visible = !1); this.bundle && (this.bundle.visible = !0); this.p.stance === `sticks` && (this.p.stance = `stand`); }
  take() { let p = this.p, s = this.spot, a = this.pick; this.slide = 0.5; p.stance = `sticks`; p.speed = 0; let y = a ? angTo(p.pos, a.pos) : s.yaw; p.cam.yaw = p.yaw = y; this.h.w.audio?.action(`bow`); }
  // The button on screen when a guide has something to offer
  action() {
    let p = this.p; if (p.ride || p.blind || p.aiming || p.stance === `sticks`) return null;
    if (this.step === `read` && this.track && gap(p.pos, this.track) < 5) return { text: `Read the tracks`, f: () => this.study() };
    if (this.step === `shoot` && this.open.visible && gap(p.pos, this.spot) < 3.4) return { text: this.photoJob(this.pick) ? `Rest on the sticks` : `Use the sticks`, f: () => this.take() };
    let a = this.pick; if ([`stalk`, `set`, `shoot`].includes(this.step) && a && !isRun(a) && !this.open.visible && p.speed < 0.4 && gap(this.T.pos, p.pos) < 14 && this.seeT > 0.6 && gap(p.pos, a.pos) < (this.photoJob(a) ? this.ring()[2] * 1.25 : Math.max(this.ring()[2] * 1.5, 90)) && gap(p.pos, a.pos) * p4 > (this.goalFor(a)?.minDist || 0)) return { text: `Sticks here`, f: () => this.here() };
    return null;
  }
  here() { let p = this.p.pos, a = this.pick; this.spot = { x: p.x, z: p.z, ax: a.pos.x, az: a.pos.z }; this.spot.yaw = angTo(p, a.pos); this.plant(p.x, p.z, this.spot.yaw); this.to(`shoot`); this.plant(p.x, p.z, this.spot.yaw); this.take(); }
  // ----- Things the hunt tells the guides -----
  spooked(a, why) {
    if (this.step === `blood`) return !0;
    let mine = a.herd === this.herd, n = a.S.short.toLowerCase(); if (!mine) { if (why !== `drone` && this.t - (this.otherT ?? -99) < 150) return !0; this.otherT = this.t; this.say(`Riaan`, { smell: `Something winded us. Forget it, our animals are still there.`, sight: `Other animals saw us. Slowly now.`, sound: `Too much noise. Pick your feet up.`, drone: `Bring that drone home. It is scaring everything.` }[why] || `Something ran. Keep going.`, 30); return !0; }
    this.say(`Riaan`, { smell: `The ${n} smelled us. The wind changed. We let them settle.`, sight: `They saw us. Stand still, then we start again.`, sound: `They heard us. Softer steps next time.`, drone: `The drone did that. Put it away and we walk.` }[why] || `They are running. We let them settle.`, 6, !0);
    this.to(`settle`); this.lost = this.w.time; return !0;
  }
  read(e, info) {
    if (e.a.herd !== this.herd || e.type === `blood`) return; if (this.step !== `find` && this.step !== `read`) return;
    this.done1 = !0; this.track = e; this.w.tracks.trail = e.a; this.tellTrack(e); this.to(`follow`); this.steps = 0;
  }
  study() { let e = this.track, s = this.h.save; if (!e) return; this.w.tracks.examine(e, this.w.time); this.p.using = 0.9; s.stats.signs++; s.xp += 4; this.h.stat.xp += 4; this.w.audio?.ui(`note`); this.read(e); }
  tellTrack(e) {
    let n = this.herd.members.filter((a) => !a.dead).length, m = (this.w.time - e.time) * 0.4, big = this.herd.members.some((a) => a.g.sex === `m` && a.g.size > 1.05), age = m < 4 ? `Just now` : m < 30 ? `Less than half an hour old` : `This morning`;
    this.say(`Themba`, `${n > 1 ? `${[, , `Two`, `Three`, `Four`, `Five`, `Six`, `Seven`][n] || `Many`} ${this.herd.S.short.toLowerCase()}` : `One ${this.herd.S.short.toLowerCase()}, alone`}${big && n > 1 ? `, one is a big male` : ``}. ${age}.`, 5, !0);
  }
  shot() { this.shotT = this.t; this.shots++; this.hitA = null; }
  hit(a, zone) {
    this.hitA = a; this.shotT = null; if (a.S.photo) return;
    this.blood = a; this.zone = zone; this.herd = a.herd; this.pick = a; this.to(`blood`); this.track = null; this.calm = 3.2;
  }
  tagged(e) {
    let run = this.h.run; this.blood = null; this.pick = null; this.herd = null;
    run.done && !this.free ? ((this.free = !0), this.say(`Riaan`, `That is the job done, and done properly. Head back to camp when you like, or stay out and we will find another.`, 60, !0)) : this.say(`Riaan`, `Well done. Themba, let us find the next one.`, 40, !0);
    this.to(`rest`);
  }
  // ----- Main loop -----
  update(dt) {
    let p = this.p, T = this.T, R = this.R; this.t += dt; this.stepT += dt; this.waitTalk(dt);
    if (this.h.cine) { T.show(dt); R.show(dt); return; }
    if (p.ride) this.riding(dt);
    else {
      if (this.rode) { let c = this.h.car, s = Math.sin(c.yaw), k = Math.cos(c.yaw); this.rode = !1; T.hop(c.pos.x - k * 1.6 + s * 0.4, c.pos.z + s * 1.6 + k * 0.4); R.hop(c.pos.x - k * 1.7 - s * 1.2, c.pos.z + s * 1.7 - k * 1.2); this.h.waypoint = null; this.to(`find`); this.track = null; }
      this.think -= dt; let beat = this.think < 0; beat && (this.think = 0.3);
      this[`do_` + this.step]?.(dt, beat); this.shadow(dt); T.update(dt); R.update(dt); this.room(dt); this.clear();
      if (this.shotT != null && this.t - this.shotT > 1.3) { this.shotT = null; this.say(`Riaan`, p.shots % 2 ? `You missed. Breathe, and squeeze it next time.` : `That one went past. Reload.`, 4, !0); }
    }
  }
  // Nobody walks through anybody
  room(dt) {
    let p = this.p.pos, T = this.T, R = this.R, k = 3.2 * dt, off = (c, o, min) => { let dx = c.pos.x - o.x, dz = c.pos.z - o.z, d = Math.hypot(dx, dz); if (d >= min) return; d < 0.02 && ((dx = Math.cos(c.yaw)), (dz = -Math.sin(c.yaw)), (d = 1)); let s = Math.min(k + (min - d) * 6 * dt, min), a = s / d, side = (Math.cos(c.yaw) * dx - Math.sin(c.yaw) * dz >= 0 ? 1 : -1) * s * 0.6; c.pos.x += dx * a + Math.cos(c.yaw) * side; c.pos.z += dz * a - Math.sin(c.yaw) * side; };
    off(T, p, 0.95); this.step === `shoot` && this.p.stance === `sticks` ? off(R, p, 0.8) : off(R, p, 0.95); off(R, T.pos, 0.85);
    this.slide > 0 && ((this.slide -= dt), this.spot && ((p.x = o0(p.x, this.spot.x, 16, dt)), (p.z = o0(p.z, this.spot.z, 16, dt))));
  }
  // Nothing of ours may sit in front of the scope or the trophy picture.
  clear() {
    let p = this.p, on = p.aimT > 0.35; this.open.children.length || (this.open.material.visible = !on);
    for (let c of [this.T, this.R]) { let d = gap(c.pos, p.pos); on && !p.ride && d < 30 && Math.abs(s0(p.cam.yaw, angTo(p.pos, c.pos))) < Math.max(0.25, 1.4 / Math.max(0.5, d)) && (c.body.group.visible = !1); }
  }
  hide() { this.T.body.group.visible = this.R.body.group.visible = !1; this.open.visible = !1; }
  waitTalk(dt) { this.talkT -= dt; if (this.talkT < 0) { if (this.queue.length) this.voice(...this.queue.shift()); else this.el && !this.el.hidden && (this.el.hidden = !0); } }
  riding(dt) {
    let c = this.h.car; this.rode || ((this.rode = !0), this.pack(), (this.herd = this.step === `blood` ? this.herd : this.chooseHerd()), (this.rideT = 0)); this.T.stance = this.R.stance = `stand`;
    let s = c.seats || { T: [0, 0.32, -1.05], R: [-0.31, 0.12, -0.14] }; this.R.sit(c, s.R, dt); this.T.sit(c, s.T, dt);
    if ((this.rideT -= dt) > 0) return; this.rideT = 1; let m = this.mid(); if (!m) return; let d = gap(m, c.pos), quiet = 190;
    if (d < quiet) { this.h.waypoint = null; Math.abs(c.v) > 1 && this.say(`Riaan`, `Stop here. They will hear the engine. We walk the rest.`, 14); }
    else { let k = (d - quiet + 20) / d; this.h.waypoint = [c.pos.x + (m.x - c.pos.x) * k, c.pos.z + (m.z - c.pos.z) * k]; this.say(`Riaan`, `Drive for the mark. I will tell you when to stop.`, 90); }
  }
  do_start() {
    let g = this.h.run.goals[0], S = g?.species && gv[g.species];
    if (this.stepT > 4.2) { this.say(`Riaan`, S?.photo ? `Morning. Leave the rifle on safe today. We only want pictures.` : `Morning. Stay behind Themba and do what he does.`, 99); S && !S.photo && (S.minPower || 0) > this.p.weapon.power * 1.05 && this.say(`Riaan`, `That rifle is light for ${S.short.toLowerCase()}. Heart and lungs only, and be ready to shoot again.`, 99); this.to(`find`); }
  }
  do_rest() { this.T.stop(angTo(this.T.pos, this.p.pos)); this.T.stance = `stand`; this.stepT > 9 && this.to(`find`); }
  do_settle(dt, beat) {
    this.T.stop(this.pick ? angTo(this.T.pos, this.pick.pos) : void 0); this.T.stance = `crouch`; if (!beat || this.stepT < 5) return; let m = this.mid();
    if (!m || !this.herd.members.some((a) => this.wants(a))) { this.herd = null; return this.to(`find`); }
    this.herd.members.some(isRun) && this.stepT < 25 || (this.say(`Themba`, `They have stopped running. I have the tracks.`, 12), (this.track = null), this.to(`find`));
  }
  do_find(dt, beat) {
    let T = this.T, p = this.p; if (!beat && this.track) { let v = this.herd && this.done1 ? this.around(this.track) : this.track, c = this.mid(); return this.lead(v.x, v.z, c && gap(c, p.pos) < this.stalkR() * 1.15); }
    if (!beat) return;
    if (!this.herd || !this.herd.members.some((a) => this.wants(a))) { this.herd = this.chooseHerd(); this.track = null; this.pick = null; if (!this.herd) { T.stop(); this.say(`Riaan`, `Nothing fresh about. Give it a little time.`, 60); return; } this.lost = null; }
    let m = this.mid(), a = this.choosePick(); if (!m || !a) return void (this.herd = null);
    if (this.goalFor(a)?.minDist && gap(m, p.pos) < 270) return this.sighted(); if (this.badWind(m) && this.done1) return this.sighted(); if (gap(m, p.pos) < this.stalkR() * (this.done1 ? 1.1 : 1) && this.sees(a) < 0.8) return this.sighted();
    if (this.herd.members.some(isRun) && this.lost == null) this.lost = this.w.time;
    this.track && this.track.a.dead && (this.track = null);
    if (!this.track) { this.track = this.freshTrack((this.lost ?? 0) - 25) || this.freshTrack(); if (!this.track) { gap(m, p.pos) < this.stalkR() * 1.1 ? this.sighted() : this.lead(m.x, m.z); return; } this.say(`Themba`, this.lost ? `They went this way.` : `I know where they crossed. Come.`, 18); }
    if (gap(T.pos, this.track) < 1.5) { this.to(`read`); T.stop(this.track.yaw); this.say(`Themba`, `Here. Come and read it.`, 12); }
  }
  do_read(dt, beat) {
    let T = this.T, e = this.track; T.stop(e.yaw); T.stance = `crouch`; T.kneel = gap(T.pos, this.p.pos) < 7; this.mark = { x: e.x, z: e.z, y: 0.25, text: `Fresh tracks` };
    // Never stand here waiting for a button: close by, he reads it out himself, and if you hang back he carries on
    if ((gap(this.p.pos, e) < 6.5 && this.stepT > 4.5) || this.stepT > 25) { this.w.tracks.examine(e, this.w.time); return this.read(e); }
    let m = this.mid(); beat && m && gap(m, this.p.pos) < this.stalkR() * 0.75 && this.pick && this.sees(this.pick) < 0.6 && this.sighted();
  }
  do_follow(dt, beat) {
    let T = this.T, m = this.mid(), a = this.pick; if (!m) return this.to(`find`); let near = gap(m, this.p.pos) < this.stalkR() * 1.35; T.pointing = !1;
    if (beat) {
      a = this.choosePick(); if (!a) { this.herd = null; return this.to(`find`); }
      if (this.stepT > 3 && (gap(m, T.pos) < this.stalkR() || this.badWind(m) || (gap(m, this.p.pos) < 170 && this.sees(a) < 0.35))) return this.sighted();
      this.track?.a.gone && (this.track = null);
      if (!this.track || gap(T.pos, this.track) < 1.8) {
        let n = this.track && this.nextTrack(this.track); this.steps = (this.steps || 0) + 1; this.track = n || null;
        n && this.steps % 5 === 3 && this.say(`Themba`, [`Still fresh. They are walking, not running.`, `They stopped here to feed.`, `Close now. The dung is warm.`, `Toes are deep. That one is heavy.`][((this.steps / 5) | 0) % 4], 60);
        near && this.say(`Riaan`, `We are close. Get low and go slowly.`, 45);
      }
    }
    this.track ? ((m = this.around(this.track)), this.lead(m.x, m.z, near)) : this.lead(m.x, m.z, near);
  }
  sighted() { this.to(`stalk`); this.noT = 0; let me = this.p; gap(this.pick.pos, me.pos) < this.stalkR() * 1.2 && me.stance === `stand` && !me.aiming && ((me.stance = `crouch`), (this.low = !0)); this.spot = null; this.spotT = 0; let a = this.pick; this.T.pointing = !0; let far = gap(a.pos, this.p.pos) > this.stalkR() * 1.2; far ? this.say(`Themba`, `The wind is wrong here. We go around them.`, 20, !0) : this.say(`Themba`, this.sees(a) < 0.8 ? `There. ${a.S.short}. Get low.` : gap(a.pos, this.p.pos) > 85 ? `They are ahead, in the trees. Get low.` : `They are close, just ahead. Get low.`, 20, !0); far && (this.T.pointing = !1); a.tagged = Math.max(a.tagged, 25); a.known = !0; this.settleHerd(120); }
  // A herd that has been found stays to feed for a while, so there is time to get into place.
  settleHerd(s) { let h = this.herd, m = this.mid(), t = this.w.time; if (!m || h.members.some(isRun)) return; if (!h.goal || h.goal.type === `drink` || Math.hypot(h.goal.x - m.x, h.goal.z - m.z) > 16) h.goal = { type: `feed`, x: m.x, z: m.z }; h.goal.type === `rest` && (h.goal.type = `feed`); h.until = Math.max(h.until, t + s); }
  do_stalk(dt, beat) {
    let T = this.T, p = this.p, a = this.pick; if (beat) {
      a = this.choosePick(); if (!a) { this.herd = null; return this.to(`find`); }
      this.seeT = this.sees(a) < 0.7 ? 1 : 0; let d = gap(a.pos, p.pos); if (d > Math.max(this.stalkR() * 2, this.reach() + 90, this.goalFor(a)?.minDist ? 330 : 0)) { this.track = null; this.say(`Themba`, `They have moved on. We follow.`, 20); return this.to(`find`); }
      this.herd.until < this.w.time + 20 && this.stepT < 200 && this.settleHerd(60); this.spotT -= 0.3; let s = this.spot, stale = !s || Math.hypot(s.ax - a.pos.x, s.az - a.pos.z) > 22 || (s.a && s.a !== a);
      if (stale && this.spotT <= 0) { this.spotT = 2.4; let n = this.findSpot(a);
        // No good place: after a few seconds take a fair one, and failing that go straight in closer. Never just stand here.
        this.noT = n ? 0 : (this.noT || 0) + 2.4; !n && !(s && !stale) && this.noT > 4 && (n = this.findSpot(a, 1)); if (!n && this.noT > 9) { let an = angTo(a.pos, p.pos), r = Math.min(d * 0.7, this.ring()[0]); n = { x: a.pos.x + Math.sin(an) * r, z: a.pos.z + Math.cos(an) * r, ax: a.pos.x, az: a.pos.z, down: 0 }; this.noT = 0; }
        n && ((n.a = a), (this.spot = n), this.say(`Riaan`, n.down > 0.25 ? `Wind is good from that side. Stay low behind Themba.` : `Stay low behind Themba. No talking.`, 150)); }
      if (this.stepT < 2.2) { T.stop(angTo(T.pos, a.pos)); T.pointing = d < this.stalkR() * 1.2; T.stance = p.stance === `stand` ? `stand` : `crouch`; return; } T.pointing = !1;
      d < this.stalkR() && !this.low && p.stance === `stand` && !p.aiming && ((p.stance = `crouch`), (this.low = !0)); p.stance === `stand` && p.speed > 0.8 && d < a.S.senses.sight && this.say(`Riaan`, this.h.game.input.touch ? `Crouch down. They will see you standing.` : `Crouch down, C. They will see you standing.`, 40);
      if (this.spot && gap(T.pos, this.spot) < 1.3) { this.spot.yaw = angTo(this.spot, a.pos); this.to(`shoot`); this.plant(this.spot.x, this.spot.z, this.spot.yaw); this.say(`Themba`, `Here.`, 6, !0); this.coachK = ``; return; }
    }
    if (this.stepT < 2.2) return; let s = this.spot; if (s) { let v = this.around(s), m = this.mid(); this.lead(v.x, v.z, !m || gap(m, p.pos) < this.stalkR() * 1.05); } else { let m = this.mid(); m && gap(m, T.pos) > this.ring()[1] * 1.3 ? this.lead(m.x, m.z, !0) : T.stop(); }
  }
  // Coaching: says what is wrong with the shot until nothing is
  judge(a) {
    let p = this.p, eye = p.pos, d = gap(eye, a.pos), sb = this.w.veg.sightBlock(eye.x, p.eyeY, eye.z, a.pos.x, a.midY, a.pos.z), line = angTo(eye, a.pos), rel = s0(line, a.yaw), side = Math.abs(Math.sin(rel)), low = a.S.short.toLowerCase(), g = this.goalFor(a), him = a.g.sex === `m` ? `him` : `her`, He = a.g.sex === `m` ? `He` : `She`;
    if (sb >= 0.75) return [`hid`, `Wait. ${He} is behind the bush.`]; if (d > 175 && !g?.minDist) return [`far`, `Too far. Let ${him} come, or we move.`];
    if (g?.minDist && d * p4 < g.minDist) return [`near`, `Too close for this one. We need ${g.minDist} yards.`];
    if (a.state === `alert` || a.susp > 0.42) return [`look`, `Do not move. ${He} is looking at us.`]; if (a.pose.bed > 0.5 && !this.photoJob(a)) return [`bed`, `${He} is lying down. Wait for ${him} to stand.`];
    if (this.photoJob(a)) return p.mode === `binos` ? [`photo`, `Now. Take the picture.`, 1] : [`glass`, `Leave the rifle. Binoculars up, and the camera button takes the picture.`, 1];
    let ux = Math.sin(line), uz = Math.cos(line); for (let o of this.w.animals) { if (o === a || o.dead) continue; let x = o.pos.x - eye.x, z = o.pos.z - eye.z, f = x * ux + z * uz, off = Math.abs(x * uz - z * ux); if (off < 0.75 + o.body.scale * 0.4 && f < d + 28 && f > 4) return f < d ? [`front`, `Wait. There is another one in front of ${him}.`] : [`back`, `Not yet. There is another one right behind ${him}.`]; }
    if (a.speed > 1.4) return [`walk`, `${He} is walking. Wait until ${a.g.sex === `m` ? `he` : `she`} stops.`]; if (side < 0.62) return Math.cos(rel) < 0 ? [`face`, `${He} is facing us. Wait for ${him} to turn.`] : [`tail`, `${He} is walking away. No shot from here.`];
    return [`ok`, a.S.danger ? `Broadside. Low, right on the shoulder, and keep shooting.` : side > 0.86 ? `Broadside now. Low, just behind the shoulder. When you are ready.` : `Quartering, but good. Behind the shoulder. When you are ready.`, 1];
  }
  do_shoot(dt, beat) {
    let T = this.T, p = this.p, s = this.spot, bx = Math.sin(s.yaw), bz = Math.cos(s.yaw), tx = s.x - bx * 0.7 - bz * -1.4, tz = s.z - bz * 0.7 + bx * -1.4; Math.hypot(T.pos.x - tx, T.pos.z - tz) > 0.8 ? T.go(tx, tz, 1.3) : T.stop(this.pick ? angTo(T.pos, this.pick.pos) : s.yaw); T.stance = p.stance === `sticks` ? `crouch` : `crouch`;
    if (!beat) return; let a = this.choosePick(); if (!a) { this.herd = null; return this.to(`find`); }
    if (isRun(a)) { this.lost = this.w.time; this.track = null; return this.to(`settle`); }
    let d = gap(p.pos, s), da = gap(a.pos, s), vis = this.sees(a, s.x, s.z); this.seeT = this.sees(a) < 0.7 ? 1 : 0; this.blindT = vis >= 0.8 ? (this.blindT || 0) + 0.3 : 0;
    this.mark = p.stance === `sticks` || p.aiming ? null : { x: s.x, z: s.z, y: 1.75, text: `Sticks` };
    if (da > Math.max(130, this.ring()[2] * 1.7) || this.blindT > 9 || this.hidT > 25 || d > 22) { this.track = null; this.blindT = this.hidT = 0; this.say(`Themba`, d > 22 ? `Wait. Follow me.` : `They are moving. Come, a better place.`, 10); this.to(`stalk`); this.spot = null; this.spotT = 0; return; }
    this.stepT < 90 && this.herd.until < this.w.time + 15 && this.settleHerd(40);
    if (d < 4 || p.aiming) { a.tagged = Math.max(a.tagged, 6); a.known = !0; this.coach(a); } else this.say(`Riaan`, `Up to the sticks. Slowly.`, 14);
  }
  coach(a) {
    let [k, text, go] = this.judge(a); this.good = !!go; this.hidT = k === `hid` ? (this.hidT || 0) + 0.3 : 0;
    // No shot at this one for a while: take another that will do
    this.badT = go ? 0 : (this.badT || 0) + 0.3;
    if (this.badT > 16 && k !== `look` && !a.g.legend) { let o = this.herd.members.find((b) => b !== a && this.wants(b) && !isRun(b) && (b.g.sex === a.g.sex || a.g.sex === `f`) && this.judge(b)[2]); if (o) { this.badT = 0; this.pick = o; this.coachK = this.coachN = ``; let s = s0(angTo(this.p.pos, a.pos), angTo(this.p.pos, o.pos)); return this.say(`Riaan`, `Leave that one. Take the one to the ${s > 0 ? `left` : `right`} of it, it is standing well.`, 0, !0); } } if (k !== this.coachN) { this.coachN = k; this.coachT = this.t; }
    if (this.t - this.coachT < 0.5) return; let wait = this.t - (this.coachS ?? -99);
    if ((k !== this.coachK && wait > 2.4) || wait > 15) { this.coachK = k; this.coachS = this.t; this.said[text] = -99; this.say(`Riaan`, text, 0, !0); }
  }
  do_blood(dt, beat) {
    let a = this.blood, T = this.T, p = this.p; if (!a || a.gone) return this.to(`find`);
    if (a.dead) { this.mark = null; T.stance = `stand`; gap(T.pos, a.pos) > 2.6 ? this.lead(a.pos.x, a.pos.z) : T.stop(angTo(T.pos, a.pos)); beat && (this.calm -= 0.3) < 0 && (gap(p.pos, a.pos) < 26 ? this.say(`Riaan`, a.S.danger ? `Wait. Look at the eyes first. Yes, it is finished. Well shot.` : `There ${a.g.sex === `m` ? `he` : `she`} is. Come and see what you have.`, 90) : this.say(`Themba`, `Down. Follow me.`, 90)); return; }
    if (this.stepT < 0.6) return; if (!this.told || this.told !== a) { this.told = a; this.say(`Riaan`, { head: `Good shot.`, neck: `Good shot.`, vital: `That is a good hit. It will not go far.`, body: `Hit, but not where we want it. Reload. We go after it.`, gut: `Too far back. We give it a minute, then we go slowly.`, leg: `Low, on the leg. Reload and stay ready.` }[this.zone] || `Hit. Reload.`, 5, !0); }
    this.sees(a) < 0.7 && gap(a.pos, p.pos) < 150 && this.stepT > 5 && a.timer < 0 && ((a.tagged = Math.max(a.tagged, 4)), beat && this.say(`Riaan`, `Still on its feet. Put another one in.`, 12));
    if (this.stepT < 5) { this.coldT = 0; return T.stop(angTo(T.pos, a.pos)); } T.stance = `stand`;
    if (beat && (!this.track || gap(T.pos, this.track) < 1.6)) { let cur = this.track || { a, time: -1, x: p.pos.x, z: p.pos.z }, n = null; if (!this.track) { for (let e of this.w.tracks.list) e.type === `blood` && e.a === a && (!n || e.time < n.time) && (n = e); n && ((this.w.tracks.trail = a), this.say(`Themba`, `Blood here. Bright. Come.`, 40)); } else n = this.nextTrack(cur, `blood`, 18); n ? ((this.track = n), (this.coldT = 0)) : (this.coldT += 0.3); } else beat && this.coldT > 12 && (this.coldT += 0.3);
    // The blood stops and it is still alive (a bird that flew, a light hit): go after the animal itself, and after two minutes let it go. Never just stand at the last drop.
    if (this.coldT > 120) { this.say(`Riaan`, `That one got away from us. It happens. We find another.`, 0, !0); this.blood = this.pick = this.herd = this.track = null; return this.to(`find`); }
    if (this.coldT > 12) { beat && this.say(`Themba`, `No more blood. It went this way.`, 60); return gap(a.pos, T.pos) > 22 ? this.lead(a.pos.x, a.pos.z) : T.stop(angTo(T.pos, a.pos)); }
    let e = this.track; e && gap(T.pos, e) > 1.2 ? this.lead(e.x, e.z) : gap(a.pos, T.pos) > 30 && !e ? this.lead(a.pos.x, a.pos.z) : T.stop(angTo(T.pos, a.pos));
  }
  // ----- On screen -----
  marks(c, p) {
    if (p.aiming || p.ride) return; let m = this.mark; m && c(m.x, this.w.groundAt(m.x, m.z, this.p.pos.y) + m.y, m.z, `way`, m.text, ``);
    let d = gap(this.T.pos, p.pos); d > 7 && c(this.T.pos.x, this.T.pos.y + (this.T.stance === `stand` ? 1.95 : 1.4), this.T.pos.z, `guide`, `Themba`, ``);
  }
  compass(g, p, vis, at) { if (p.ride) return; let y = angTo(p.pos, this.T.pos); if (gap(p.pos, this.T.pos) < 4 || !vis(y)) return; g.globalAlpha = 1; g.fillStyle = `#a8e07a`; g.beginPath(); g.arc(at(y), 28, 4.5, 0, 7); g.fill(); }
  remove() { this.p.guided = !1; this.T.remove(); this.R.remove(); this.w.scene.remove(this.open); this.el?.remove(); this.p.stance === `sticks` && (this.p.stance = `stand`); }
};
