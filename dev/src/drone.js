
// ---------- Scouting: drones, marking one animal and following it up on foot, animals you meet again ----------
Object.assign(iy, {
  dronepro: { slot: `drone`, name: `Ranger scouting drone`, price: 1600, level: 4, needs: `drone`, desc: `Faster, quieter and good for 600 yards. Replaces the Scout. Your camera and battery upgrades move across.` },
  dronelong: { slot: `drone`, name: `Longreach survey drone`, price: 3800, level: 7, needs: `drone`, desc: `Covers any map end to end, flies longest and is hard to hear from 80 feet up.` },
  dronenight: { slot: `drone`, name: `Drone night camera`, price: 550, level: 3, needs: `drone`, desc: `Brightens a dark night so you can tell a bull from a cow. Thermal finds them, this shows you what they are.` },
  dronezoom: { slot: `drone`, name: `Drone zoom lens`, price: 700, level: 4, needs: `drone`, desc: `Nearly twice the zoom, so you can judge horns from high enough up not to scare them.` },
  droneant: { slot: `drone`, name: `Signal booster`, price: 450, level: 3, needs: `drone`, desc: `Adds 40% to how far any drone can fly.` },
  dronecell: { slot: `drone`, name: `Spare drone battery`, price: 220, level: 2, needs: `drone`, desc: `One quick swap each hunt. Launch with a flat battery and the fresh one goes in.` },
});
iy.drone.desc = `Fly out about 400 yards, mark animals and send it to a point on the map. Low passes scare them. Game only: many states, Colorado included, ban scouting game with a drone.`;
Object.assign(ay, iy);
Object.assign(p3, {
  mark: f3(`<circle cx="12" cy="12" r="6.500"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>`),
  photo: f3(`<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13.200" r="3.600"/>`),
});
var DRONES = {
  drone: { name: `Scout`, range: 366, speed: 13, fast: 19, life: 150, zoom: 14, hush: 42, pitch: 168 },
  dronepro: { name: `Ranger`, range: 550, speed: 17, fast: 25, life: 210, zoom: 11, hush: 32, pitch: 150 },
  dronelong: { name: `Longreach`, range: 950, speed: 20, fast: 30, life: 300, zoom: 9, hush: 25, pitch: 132 },
};
var myDrone = (s) => DRONES[s.owned.includes(`dronelong`) ? `dronelong` : s.owned.includes(`dronepro`) ? `dronepro` : `drone`];
var yds = (m) => (m * p4 < 100 ? Math.round((m * p4) / 5) * 5 : Math.round((m * p4) / 10) * 10);
// "Kudu bull", but "Lioness" and not "Lion lioness"
function shortOf(g) { let s = gv[g.species].short; return g.detail.toLowerCase().startsWith(s.toLowerCase()) ? g.detail : `${s} ${g.detail.toLowerCase()}`; }
var nameOf = (g) => g.name || (g.rack || g.species === `rabbit` || !g.detail ? gv[g.species].short : shortOf(g));
var MARKS_MAX = 3;
Object.defineProperty(u3.prototype, `quarry`, { get() { return (this.marked ||= []); } });

var ScoutDrone = class {
  constructor(h) {
    this.h = h; this.w = h.w; let p = h.p, own = (k) => h.save.owned.includes(k), D = (this.D = myDrone(h.save)); this.yaw = p.cam.yaw; this.pitch = -0.32; this.fov = 58; this.v = new U(); this.t = 0; this.scanT = 0; this.found = 0;
    this.pos = new U(p.pos.x + Math.sin(this.yaw) * 1.5, p.pos.y + 2, p.pos.z + Math.cos(this.yaw) * 1.5); this.lift = 1.4; this.thermal = this.night = !1; this.auto = null; this.focus = null; this.sig = 1;
    this.canTherm = own(`dronetherm`); this.canNight = own(`dronenight`); this.life = D.life * (own(`dronebat`) ? 2 : 1); this.max = D.range * (own(`droneant`) ? 1.4 : 1); this.near = D.zoom / (own(`dronezoom`) ? 1.8 : 1);
  }
  get ground() { return this.w.terrain.heightAt(this.pos.x, this.pos.z); }
  get far() { return Math.hypot(this.pos.x - this.h.p.pos.x, this.pos.z - this.h.p.pos.z); }
  get left() { return this.h.battery * this.life; }
  update(dt, n) {
    let h = this.h, p = h.p, D = this.D, set = p.set, k = 0.0034 * set.sens * (n.touch ? 1.15 : 0.85) * (this.fov / 58); this.t += dt;
    this.yaw -= n.look.x * k; this.pitch = X(this.pitch - n.look.y * k * (set.invert ? -1 : 1), -1.5, 0.4);
    n.zoom && (this.fov = X(this.fov * (1 + n.zoom * 0.1), this.near, 58));
    let up = +(n.hold.has(`rise`) || n.keys.has(`Space`)) - +(n.hold.has(`sink`) || n.keys.has(`KeyC`)); this.lift > 0 && ((this.lift -= dt), (up = 1));
    let s = Math.sin(this.yaw), c = Math.cos(this.yaw), sp = n.sprint ? D.fast : D.speed, v = this.v, pos = this.pos, g = this.ground, vx = (s * n.my - c * n.mx) * sp, vz = (c * n.my + s * n.mx) * sp;
    // Flying by itself, to the waypoint or home. Any push on the stick takes it back.
    if (this.auto && Math.hypot(n.mx, n.my) > 0.3) { this.auto = null; h.hud.toast(`You have the controls.`); }
    if (this.auto) {
      let to = this.auto === `home` ? p.pos : h.waypoint && { x: h.waypoint[0], z: h.waypoint[1] };
      if (!to) this.auto = null;
      else {
        let dx = to.x - pos.x, dz = to.z - pos.z, d = Math.hypot(dx, dz), go = Math.min(D.fast, 1 + d * 0.7), high = pos.y - g; vx = (dx / (d || 1)) * go; vz = (dz / (d || 1)) * go;
        if (this.auto === `home`) { if (d < 4) { up = -1; if (high < 4) return h.landDrone(); } else up = high < 22 ? 1 : 0; }
        else { up = up || (high < 26 ? 1 : 0); n.look.x || d < 15 || (this.yaw += s0(this.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-1.6 * dt))); if (d < 6) { this.auto = null; h.hud.toast(`At the waypoint. Holding here.`, `good`); } }
      }
    }
    v.x = o0(v.x, vx, 2.4, dt); v.z = o0(v.z, vz, 2.4, dt); v.y = o0(v.y, up * 8, 3.5, dt);
    pos.x += v.x * dt; pos.z += v.z * dt; pos.y += v.y * dt;
    let half = this.w.terrain.half - 12, d = this.far, max = this.max; pos.x = X(pos.x, -half, half); pos.z = X(pos.z, -half, half);
    if (d > max) { pos.x = p.pos.x + ((pos.x - p.pos.x) * max) / d; pos.z = p.pos.z + ((pos.z - p.pos.z) * max) / d; this.auto === `way` && (this.auto = null); h.note(`dronefar`, `No signal past here. Walk closer, or fit a signal booster.`, 8, `bad`); }
    this.sig = X(1 - (d / max) ** 2 - (pos.y - g < 9 && d > 120 ? 0.18 : 0)); this.sig < 0.22 && d <= max && h.note(`dronesig`, `Signal is getting weak.`, 25, `bad`);
    g = this.ground; let floor = g + 2.2;
    this.w.veg.near(pos.x, pos.z, 4, (e) => { e.tree && Math.hypot(e.x - pos.x, e.z - pos.z) < e.cover + 0.9 && (floor = Math.max(floor, e.y + e.h * 1.12 + 1)); });
    pos.y < floor && ((pos.y = o0(pos.y, floor + 0.05, 7, dt)), (v.y = Math.max(v.y, 0))); pos.y = X(pos.y, g + 1.5, g + 90);
    h.battery = Math.max(0, h.battery - dt / this.life);
    p.speed = 0; p.noise = 0; p.sprinting = !1; p.body.group.visible = !0; p.body.animate(dt, { speed: 0, stance: p.stance, aim: !1, sprint: !1, use: !1 }); p.body.gun.visible = !1;
    let cam = this.w.camera, b = Math.sin(this.t * 1.7) * 0.03; cam.position.set(pos.x, pos.y + b, pos.z);
    s = Math.sin(this.yaw); c = Math.cos(this.yaw); let cp = Math.cos(this.pitch); cam.lookAt(pos.x + s * cp, pos.y + b + Math.sin(this.pitch), pos.z + c * cp); Math.abs(cam.fov - this.fov) > 0.01 && ((cam.fov = this.fov), cam.updateProjectionMatrix());
    this.w.audio?.motor(`drone`, 0.2 + Math.hypot(v.x, v.z) * 0.006, D.pitch + Math.hypot(v.x, v.y, v.z) * 5);
    (this.scanT -= dt) < 0 && ((this.scanT = 0.15), this.scan(s * cp, Math.sin(this.pitch), c * cp));
    if (h.battery <= 0) { h.landDrone(); h.hud.toast(`Drone battery is flat. It flew itself back.`, `bad`); }
    else if (!this.forced && this.left < d / (D.fast * 0.8) + 9 && d > 8) { this.forced = !0; this.auto = `home`; h.hud.toast(`Battery is nearly gone. Flying itself home.`, `bad`); }
    else if (h.battery < 0.2) h.note(`dronelow`, `Drone battery is low.`, 40, `bad`);
  }
  scan(dx, dy, dz) {
    let h = this.h, t = this.w.time, light = this.night || this.thermal ? 1 : Z(0.4, 1, this.w.sky.daylight), reach = (this.thermal ? 260 : 150) * light, half = (this.fov * Math.PI) / 360, cone = Math.cos(Math.max(0.09, half * 0.8)), pos = this.pos, R = this.D.hush, best = null, bc = Math.cos(Math.max(0.05, half * 0.42));
    for (let a of this.w.animals) {
      if (a.dead || a.gone) continue;
      let x = a.pos.x - pos.x, y = a.midY - pos.y, z = a.pos.z - pos.z, d = Math.hypot(x, y, z);
      if (d < R) { a.susp += 0.3 * (1 - d / (R + 4)) * a.wary; if (a.susp > 1 && a.state !== `flee` && a.state !== `wounded`) { a.flee(pos.x, pos.z, `drone`); continue; } }
      let al = (x * dx + y * dy + z * dz) / d; if (d > reach * (58 / this.fov) ** 0.5 || al < cone || a.hidden) continue;
      let hid = this.w.veg.near(a.pos.x, a.pos.z, 4, (e) => e.tree && Math.hypot(e.x - a.pos.x, e.z - a.pos.z) < e.cover * 0.9);
      if (d < 220 && this.w.veg.sightBlock(pos.x, pos.y, pos.z, a.pos.x, a.midY, a.pos.z) >= 1 && !this.thermal) continue;
      a.dspot = (a.dspot || 0) + (this.thermal ? 0.24 : 0.17) * (hid ? 0.4 : 1); a.eyes = t;
      if (a.dspot > 0.5) {
        if (!a.known) { this.found++; a.g.rating >= 78 && !a.gasped && ((a.gasped = !0), h.hud.toast(a.g.name ? `That is him. ${a.g.name}.` : `That is an exceptional animal. Mark it.`, `good`), this.w.audio?.ui(`good`)); }
        a.known = !0; a.tagged = Math.max(a.tagged, 150); al > bc && ((bc = al), (best = a));
      }
    }
    this.focus = best;
  }
};

Object.assign(u3.prototype, {
  toggleDrone() {
    let f = this.fly; if (f) { if (f.auto === `home`) return this.landDrone(); f.auto = `home`; return this.hud.toast(`Coming home. Press again to have it back right now.`); }
    let p = this.p; if (this.cine || this.ended || !this.save.owned.includes(`drone`)) return;
    if (p.ride || p.blind) return this.hud.toast(p.ride ? `Get out before you launch.` : `Climb down before you launch.`);
    if (this.battery < 0.3 && !this.swapped && this.save.owned.includes(`dronecell`)) { this.swapped = !0; this.battery = 1; this.hud.toast(`Fresh battery in.`, `good`); }
    if (this.battery < 0.12) return this.hud.toast(`Drone is charging, ${Math.round(this.battery * 100)}%.`);
    p.setMode(`walk`); p.mode = `walk`; p.aimT = 0; this.waiting = !1; this.fly = new ScoutDrone(this); this.hud.fresh(); this.game.input.reset();
    this.save.tipDrone2 || ((this.save.tipDrone2 = !0), this.hud.toast(this.game.input.touch ? `Left thumb flies, right thumb looks. Hold an animal in the ring, then tap the cross to mark it. Tap the map to send the drone somewhere.` : `W A S D flies, Space up, C down, wheel zooms. F marks the animal in the ring, X takes a picture, V changes the camera, M sends it to a point, G brings it home.`));
    return !0;
  },
  landDrone() { let f = this.fly; if (!f) return; this.fly = null; this.w.audio?.motor(`drone`, 0); this.game.input.reset(); document.body.classList.remove(`nv`); this.hud.fresh(); let q = this.quarry.length; (f.found || q) && this.hud.toast(q ? `${nameOf(this.quarry[q - 1].a.g)} is marked. Follow the blue marker.` : `${f.found} animal${f.found > 1 ? `s` : ``} on your map. Mark one to follow it.`, `good`); },
  // Plain, night, then the three heat pictures
  droneView() {
    let f = this.fly; if (!f) return; if (!f.canTherm && !f.canNight) return this.hud.toast(`The Outfitter sells night and thermal cameras for the drone.`);
    if (f.thermal) THERMAL.mode < 2 ? THERMAL.next() : ((f.thermal = !1), (THERMAL.mode = 0)); else if (f.night) { f.night = !1; f.canTherm && ((f.thermal = !0), (THERMAL.mode = 0)); } else if (f.canNight) f.night = !0; else { f.thermal = !0; THERMAL.mode = 0; }
    document.body.classList.toggle(`nv`, f.night); document.body.style.setProperty(`--nv`, (1.05 + 1.5 * (1 - this.w.sky.daylight)).toFixed(2));
  },
  sendDrone() { if (!this.waypoint) return; this.fly || this.toggleDrone(); let f = this.fly; if (!f) return; f.lift = Math.max(f.lift, 0.1); f.auto = `way`; this.hud.toast(`Flying to the waypoint.`); },
  // ----- One animal, marked and followed -----
  isMarked(a) { return this.quarry.find((q) => q.a === a); },
  mark(a = this.fly ? this.fly.focus : this.glass) {
    if (!a || a.dead || a.gone) return this.hud.toast(this.fly ? `Hold an animal in the ring first.` : `Look at an animal first.`);
    let q = this.isMarked(a); if (q) { this.quarry.splice(this.quarry.indexOf(q), 1); a.tagged = Math.min(a.tagged, 20); return this.hud.toast(`Mark removed.`); }
    this.quarry.length >= MARKS_MAX && this.quarry.shift(); this.quarry.push({ a, x: a.pos.x, z: a.pos.z, t: this.w.time, err: 0, live: !0, ping: 30 }); a.known = !0; this.w.audio?.ui(`good`);
    let n = a.herd.members.filter((e) => !e.dead).length; this.hud.toast(`${nameOf(a.g)} marked, ${n > 1 ? `one of ${n}` : `alone`}. ${this.fly ? `Land and go after it.` : `It stays on your compass and map.`}`, `good`); this.guide?.marked?.(a);
  },
  // Exact while somebody has eyes on it. After that you get a rough area, worse with distance and thick cover.
  follow(dt) {
    let p = this.p, T = this.w.terrain, t = this.w.time;
    for (let q of [...this.quarry]) {
      let a = q.a, d = a.pos.distanceTo(p.pos); if (a.gone || a.harvested || (a.dead && a.info)) { this.quarry.splice(this.quarry.indexOf(q), 1); continue; }
      let eyes = t - (a.eyes ?? -9) < 1.2 || (d < (p.aiming ? 260 : 130) && this.sees(a, 260)) || d < 22; q.live = eyes;
      if (eyes) { q.x = a.pos.x; q.z = a.pos.z; q.t = t; q.err = 0; q.ping = 25; a.tagged = Math.max(a.tagged, 1.5); }
      else { a.tagged = 0; q.err = Math.min(140, q.err + dt * (a.speed > 3 ? 4 : 0.35)); if ((q.ping -= dt) < 0) { q.ping = 25; if (d < 380) { let e = X(8 + d * 0.13 * (1 + T.woods(a.pos.x, a.pos.z) * 0.8), 10, 90), an = this.r.range(0, 6.28), k = this.r.range(0.2, 1) * e; q.x = a.pos.x + Math.sin(an) * k; q.z = a.pos.z + Math.cos(an) * k; q.err = e; q.near = t; } } }
    }
    // Binoculars can mark too
    this.glass = null; if (p.mode === `binos` && p.aimT > 0.6 && !this.cine) { let bc = Math.cos(0.09 / Math.max(1, p.binoZoom / 6)); for (let a of this.w.animals) { if (!a.known || a.dead || a.gone || !(a.tagged > 0)) continue; let x = a.pos.x - p.eye.x, y = a.midY - p.eye.y, z = a.pos.z - p.eye.z, c = (x * p.dir.x + y * p.dir.y + z * p.dir.z) / Math.hypot(x, y, z); c > bc && ((bc = c), (this.glass = a)); } }
  },
});
{
  let P = u3.prototype, upd = P.update, use = P.use, pop = P.populate, end = P.end;
  P.update = function (dt) { let r = upd.call(this, dt); if (this.ended) return r; (this.folT = (this.folT || 0) - dt) < 0 && (this.follow(0.25), (this.folT = 0.25)); this.glass && !this.action && (this.action = { text: `${this.isMarked(this.glass) ? `Unmark` : `Mark`} ${nameOf(this.glass.g).toLowerCase()}`, f: () => this.mark(this.glass) }); return r; };
  P.use = function () { return this.fly ? this.mark() : use.call(this); };

  // ----- Animals you have met are still out there -----
  let first = [`Split`, `Old`, `Crooked`, `Dusty`, `Lonesome`, `Grey`, `Torn`, `Broken`, `Long`, `Quiet`, `River`, `Ridge`], last = [`Ear`, `Major`, `Tip`, `Rock`, `Jack`, `Shadow`, `Hook`, `Brow`, `Tom`, `Duke`, `Runner`, `King`];
  let plain = (g) => g.legend || g.rid || g.age < 1 || [`rabbit`, `mallard`, `woodduck`, `goose`].includes(g.species), born = (r) => l4(r.species, r.seed, { sex: r.sex, ...(r.ro || {}) });
  P.populate = function (region) {
    pop.call(this, region); let key = regionKey(region), n = 0; if (region.ranch) return;
    for (let r of (this.save.regulars || []).filter((e) => e.region === key)) {
      if (n > (r.collar ? 2 : 1) || (!r.collar && !this.r.chance(0.65))) continue; let herds = this.w.herds.filter((h) => h.sp === r.species || h.members[0]?.g.species === r.species), best = null, how = 1e9, off = (h) => (Number.isFinite(r.x) ? Math.hypot(h.x - r.x, h.z - r.z) : 0);
      // It takes the place of a lesser one, in the herd that lives closest to where you last saw it
      for (let h of herds) { let low = null; for (let a of h.members) a.g.sex === r.sex && !plain(a.g) && !a.regular && a.g.rating <= Math.max(r.rating, 12) && (!low || a.g.rating < low.g.rating) && (low = a); low && off(h) < how && ((best = low), (how = off(h))); } if (!best) continue;
      let c = region.spawn, T = this.w.terrain; how > 80 && Number.isFinite(r.x) && Math.hypot(r.x - c.x, r.z - c.z) > 110 && T.waterDepth(r.x, r.z) <= 0 && Math.abs(r.x) < T.bound - 12 && Math.abs(r.z) < T.bound - 12 && !this.m.goals.some((q) => q.species === r.species || q.any?.includes(r.species)) && !best.herd.members.some((a) => a.regular || a.g.legend) && ((best.herd.x = r.x), (best.herd.z = r.z), best.herd.members.forEach((a) => a.pos.set(r.x + a.r.range(-5, 5), 0, r.z + a.r.range(-5, 5))));
      let h = best.herd, g = born(r); g.name = r.name; best.remove(); h.members.splice(h.members.indexOf(best), 1); this.w.animals.splice(this.w.animals.indexOf(best), 1);
      let a = new C2(this.w, g, h, h.x + this.r.range(-4, 4), h.z + this.r.range(-4, 4)); a.regular = r; h.members.push(a); this.w.animals.push(a); n++;
    }
  };
  P.end = function () {
    let S = this.save, L = (S.regulars ||= []), key = regionKey(this.w.region), t = this.w.time;
    if (!this.w.region.ranch) for (let a of this.w.animals) {
      let g = a.g, old = a.regular; if (a.dead) { old && L.splice(L.indexOf(old), 1); continue; } if (!a.known || a.gone || plain(g)) continue;
      if (old) { a.collar && (old.collar = 1); old.seen++; old.date = new Date().toISOString(); old.x = Math.round(a.pos.x); old.z = Math.round(a.pos.z); continue; }
      if (!this.isMarked(a) && !a.collar && g.rating < 62) continue; let r = { region: key, species: g.species, seed: g.seed, sex: g.sex, ...(g.ro ? { ro: g.ro } : {}), rating: Math.round(g.rating), text: g.scoreText, detail: g.detail, seen: 1, date: new Date().toISOString(), x: Math.round(a.pos.x), z: Math.round(a.pos.z) };
      if (born(r).scoreText !== g.scoreText || L.some((e) => e.seed === r.seed)) continue; a.collar && (r.collar = 1); r.name = `${first[g.seed % 12]} ${last[Math.floor(g.seed / 12) % 12]}`; L.push(r);
    }
    L.sort((a, b) => (b.collar || 0) - (a.collar || 0) || b.rating - a.rating); L.length > 24 && (L.length = 24); return end.call(this);
  };
}

// ----- What the drone pilot sees -----
var airText = (h, f) => {
  let m = Math.floor(f.left / 60), s = String(Math.floor(f.left % 60)).padStart(2, `0`), bar = (v) => `<i class="lv${v < 0.22 ? ` lo` : ``}"><u style="width:${Math.round(v * 100)}%"></u></i>`, w = h.waypoint, wd = w && Math.hypot(w[0] - f.pos.x, w[1] - f.pos.z);
  return `<b>${Math.round(h.battery * 100)}%</b> battery, ${m}:${s} ${bar(h.battery)}<br>Signal ${bar(f.sig)}<br><b>${Math.round((f.pos.y - f.ground) * 3.281)}</b> ft up, <b>${Math.round(f.far * p4)}</b> yd out${w ? `<br>Waypoint <b>${Math.round(wd * p4)}</b> yd ${l3(w[0] - f.pos.x, w[1] - f.pos.z)}` : ``}${f.auto ? `<br><b>${f.auto === `home` ? `Coming home` : `Flying to waypoint`}</b>` : ``}${f.thermal ? `<br>${THERMAL.names[THERMAL.mode]}` : f.night ? `<br>Night camera` : ``}`;
};
var idText = (h, f) => {
  let a = f.focus; if (!a) return ``; let g = a.g, p = h.p.pos, n = a.herd.members.filter((e) => !e.dead).length, d = a.pos.distanceTo(f.pos), clear = d * (f.fov / 58) < 70, big = g.age < 1 ? `Young one` : g.rating >= 78 ? `Exceptional` : g.rating >= 55 ? `Big for its kind` : g.rating >= 25 ? `Average` : `Small`;
  return `<b>${e6(nameOf(g))}</b>${a.regular ? `<em>Seen before, ${a.regular.seen} time${a.regular.seen > 1 ? `s` : ``}</em>` : ``}<br>${clear ? `${big}${g.rating >= 20 ? `, rates about ${Math.round(g.rating / 10) * 10}` : ``}` : `Zoom in to judge size`}<br>${n > 1 ? `One of ${n}` : `Alone`}<br>${yds(Math.hypot(a.pos.x - p.x, a.pos.z - p.z))} yd ${l3(a.pos.x - p.x, a.pos.z - p.z)} of you${h.isMarked(a) ? `<br><b class="mkd">Marked</b>` : ``}`;
};
var ago = (s) => (s < 50 ? `just now` : s < 100 ? `a minute ago` : `${Math.round(s / 60)} min ago`);
var quarryMarks = (h, c, p) => {
  if (h.cine || p.mode === `aim`) return;
  for (let q of h.quarry) { let a = q.a, d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); q.live ? c(a.pos.x, a.pos.y + a.body.plan.height * a.body.scale * 1.22, a.pos.z, `quarry`, nameOf(a.g), `${yds(d)} yd`) : c(q.x, h.w.terrain.heightAt(q.x, q.z) + 2.4, q.z, `quarry lost`, `${nameOf(a.g)}, somewhere here`, `${yds(d)} yd, seen ${ago(h.w.time - q.t)}`); }
};
// Extra things on the map: marked animals and how sure we are, animals not yet identified, the drone
let mapExtra = (cv, h) => {
  let f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, at = (v) => (v / m + 0.5) * d, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), text = (s, x, y) => { f.font = `700 ${16 * p}px 'National Park Variable', sans-serif`; let r = x > d * 0.7; f.textAlign = r ? `right` : `left`; f.lineWidth = 4 * p; f.strokeStyle = `#e6ead9`; x += (r ? -13 : 13) * p; f.strokeText(s, x, y + 5 * p); f.fillStyle = `#15455f`; f.fillText(s, x, y + 5 * p); };
  for (let a of h.w.animals) if (a.tagged > 0 && !a.known && !a.dead) { f.fillStyle = `#6b7466`; f.beginPath(); f.arc(at(a.pos.x), at(a.pos.z), 6 * p, 0, 7); f.fill(); f.fillStyle = `#fff`; f.font = `800 ${10 * p}px sans-serif`; f.textAlign = `center`; f.fillText(`?`, at(a.pos.x), at(a.pos.z) + 3.6 * p); }
  for (let q of h.quarry) { let x = at(q.x), y = at(q.z), r = Math.max(9 * p, (q.err / m) * d); f.fillStyle = `#1f6f9a2e`; f.strokeStyle = `#1f6f9a`; f.lineWidth = 2.5 * p; q.live || f.setLineDash([6 * p, 5 * p]); f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); f.stroke(); f.setLineDash([]); f.fillStyle = `#1f6f9a`; f.beginPath(); f.moveTo(x, y - 7 * p); f.lineTo(x + 7 * p, y); f.lineTo(x, y + 7 * p); f.lineTo(x - 7 * p, y); f.fill(); text(nameOf(q.a.g), x, y); }
  let F = h.fly; if (F) { let x = at(F.pos.x), y = at(F.pos.z); f.strokeStyle = `#fff`; f.fillStyle = `#15455f`; f.lineWidth = 2.5 * p; f.beginPath(); f.arc(x, y, 9 * p, 0, 7); f.fill(); f.stroke(); f.beginPath(); f.moveTo(x, y); f.lineTo(x + Math.sin(F.yaw) * 20 * p, y + Math.cos(F.yaw) * 20 * p); f.stroke(); text(`Drone`, x, y); }
};
let mapSide = (h) => {
  let w = h.waypoint, p = h.p.pos, own = h.save.owned.includes(`drone`), out = ``, d = w && Math.hypot(w[0] - p.x, w[1] - p.z); if (!w) return own ? `<p>${h.fly ? `Tap a spot to send the drone there.` : `Tap a spot, then send the drone or walk to it.`}</p>` : ``;
  out += `<p><b>Waypoint</b><br>${yds(d)} yards ${l3(w[0] - p.x, w[1] - p.z)}</p>`; if (own && !h.p.ride && !h.p.blind) out += `<button class="btn sm" data-do="dsend">${h.fly ? `Send the drone there` : `Launch the drone to it`}</button>`; return out;
};
Object.assign(o6.prototype, {
  do_dsend() { let g = this.g; g.resume(); this.close(); g.hunt.sendDrone(); },
  do_known(seed) {
    let L = this.g.save.regulars || [], r = L.find((e) => e.seed === Number(seed)) || L[0], T = (e) => Tv[e.region]?.name || ``;
    if (!r) return this.show(`journal`, `<section class="sheet center">${i6(`Animals you know`)}<div class="body stack"><p>Nobody in here yet. Mark an animal with the drone or binoculars, or get a good look at a really big one. If you leave it alive, it is still out there on your next hunt.</p><button class="btn" data-do="board">Go hunting</button></div></section>`);
    let top = this.el.querySelector(`.list`)?.scrollTop || 0, g = l4(r.species, r.seed, { sex: r.sex, ...(r.ro || {}) }); this.g.showcase(u4(g));
    this.show(`journal`, `<section class="sheet side">${i6(`Animals you know`)}<div class="plaque"><h3>${e6(r.name)}</h3><p><b>${e6(r.text)}</b>, rated ${r.rating}</p><dl class="facts">${[[`Kind`, `${gv[r.species].name}, ${r.detail.toLowerCase()}`], [`Age`, `${g.age} yr${r.met && r.met.age !== g.age ? `, ${r.met.age} when you met` : ``}`], ...(r.met && r.met.text !== r.text ? [[`When you met`, `${r.met.text}, rated ${r.met.rating}`]] : []), [`Prospects`, promise(r).stage], [`Coat`, g.morphName], [`Seen`, `${r.seen} time${r.seen > 1 ? `s` : ``}`], [`Last seen`, n6(r.date)], [`Where`, T(r)], ...(r.collar ? [[`Research tag`, `Yes, shows on your map`]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${e6(v)}</dd></div>`).join(``)}</dl></div><div class="tabs"><button aria-selected="false" data-do="journal">Tagged</button><button aria-selected="true" data-do="known">Still out there</button></div><div class="list body" style="padding:0">${L.map((e) => `<button class="entry ${e === r ? `sel` : ``}" data-do="known:${e.seed}"><b>${e6(e.name)}</b><span class="tier">${e.rating}</span><small>${gv[e.species].short}, ${T(e)}</small></button>`).join(``)}<p class="muted lone">An animal you know gets a year older for about every eight hunts, and its antlers or horns change with it. Old ones do not last forever.</p>${(this.g.save.gone || []).length ? `<div class="lone"><b>Not seen again</b>${this.g.save.gone.map((e) => `<p>${e6(e.name)}, ${gv[e.species].short.toLowerCase()}, lived to ${e.age}. ${e6(e.text)}.</p>`).join(``)}</div>` : ``}</div></section>`);
    this.el.querySelector(`.list`).scrollTop = top;
  },
});
{
  let P = o6.prototype, j = P.do_journal; P.do_journal = function (e) { j.call(this, e); let n = (this.g.save.regulars || []).length, t = this.el.querySelector(`.tabs`); t ? t.insertAdjacentHTML(`beforeend`, `<button aria-selected="false" data-do="known">Still out there (${n})</button>`) : n && this.el.querySelector(`.body`).insertAdjacentHTML(`beforeend`, `<button class="btn alt" data-do="known">Animals you know (${n})</button>`); };
  // The guides go after the one you picked
  let G = SafariGuide.prototype, ch = G.chooseHerd, val = G.value;
  G.chooseHerd = function () { let q = this.h.quarry.findLast((e) => this.wants(e.a) && !e.a.dead); return q ? q.a.herd : ch.call(this); };
  G.value = function (a) { return val.call(this, a) + (this.h.isMarked(a) ? 300 : 0); };
  G.marked = function (a) { if (!this.wants(a)) return this.say(`Riaan`, `Nice animal, but not the one we are here for.`, 20, !0); this.say(`Themba`, `I see which one you mean. We go to him.`.replace(`him`, a.g.sex === `m` ? `him` : `her`), 20, !0); if (![`blood`, `shoot`].includes(this.step) && a.herd !== this.herd) { this.herd = a.herd; this.pick = a; this.track = null; this.to(`find`); } };
}
