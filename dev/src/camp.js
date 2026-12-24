// ===== Camping: three named sites in the far corners of every map, a tent, a fire, supplies and simple cooking =====
var SITES = {
  texas: [`Cottonwood Camp`, `Caprock Camp`, `Live Oak Camp`], colorado: [`Beaver Pond Camp`, `Timberline Camp`, `Spruce Hollow Camp`], wetlands: [`Heron Point Camp`, `High Bank Camp`, `Tupelo Camp`],
  bushveld: [`Reedbuck Fly Camp`, `Long View Fly Camp`, `Thornveld Fly Camp`], savanna: [`Sandgrouse Fly Camp`, `Horizon Fly Camp`, `Acacia Fly Camp`], berg: [`Trout Pool Camp`, `Eagle Ledge Camp`, `Yellowwood Camp`],
  miombo: [`Dambo Fly Camp`, `Stone Hill Fly Camp`, `Msasa Fly Camp`], delta: [`Lagoon Fly Camp`, `Palm Rise Fly Camp`, `Fig Tree Fly Camp`], luangwa: [`River Bend Fly Camp`, `Valley Edge Fly Camp`, `Ebony Fly Camp`],
};
var SITE_KIND = { water: `Beside water. You learn where animals nearby come to drink.`, high: `On high ground. In the morning you can pick out herds from much farther away.`, shade: `In deep shade. The cool air holds your scent low, so animals smell you 15% less for eight hours.` };
// Food you carry. One number covers all of it, so there is nothing else to manage.
var GOODS = { coffee: { name: `Coffee`, price: 5 }, staples: { name: `Beans and flour`, price: 9 }, meat: { name: `Meat`, price: 0 } };
var COOK = {
  coffee: { name: `Camp coffee`, uses: { coffee: 1 }, hrs: 4, cup: 1, lung: 0.75, text: `Hold your breath a third longer for four hours.` },
  beans: { name: `Beans and flatbread`, uses: { staples: 1 }, hrs: 6, air: 0.87, text: `Run 15% longer for six hours.` },
  steak: { name: `Fire-grilled steak`, uses: { meat: 1 }, fire: 1, hrs: 6, sway: 0.9, text: `Aim 10% steadier for six hours.` },
  stew: { name: `Hunter's stew`, uses: { meat: 1, staples: 1 }, fire: 1, hrs: 8, sway: 0.9, air: 0.87, warm: 1, text: `Aim 10% steadier, run 15% longer and shrug off any cold for eight hours.` },
};
Object.assign(MOREGEAR, { drybox: { slot: `camp`, name: `Dry box`, price: 120, level: 2, desc: `Keeps food dry and critters out. Carry four more supplies.` } }); MOREGEAR.tent.slot = `camp`; MOREGEAR.tent.desc = `Pitch camp at a named site or anywhere flat and dry. Sleep to any hour, cook, and wake up knowing which herds are close.`; Object.assign(iy, MOREGEAR); Object.assign(ay, MOREGEAR);
Object.assign(JOBS, {
  camp: { ev: `camp`, ok: (j, e) => e.site >= 0, text: () => `Spend a night at a named camp site`, note: `They are marked on your hunt map. Bring your tent.` },
  cook: { ev: `cook`, ok: (j, e) => !!e.meat, text: () => `Cook a meal from meat you brought in`, note: `Steak and stew need a camp fire.` },
});
var larderOf = (s) => (s.larder ||= { coffee: 2, staples: 2, meat: 0 }), larderN = (s) => { let L = larderOf(s); return L.coffee + L.staples + L.meat; };
var carryMax = (s) => 6 + (GARB[wearing(s).pack]?.big ? 3 : 0) + (s.owned.includes(`drybox`) ? 4 : 0) + (garageOf(s).up.includes(`rack`) ? 4 : 0);
var fixLarder = (s) => { let L = s.larder, n = (v) => X(Math.floor(+v) || 0, 0, 40); s.larder = L && typeof L == `object` && !Array.isArray(L) ? { coffee: n(L.coffee), staples: n(L.staples), meat: n(L.meat) } : { coffee: 2, staples: 2, meat: 0 }; for (let k of [`nights`, `cooked`]) (s[k] && typeof s[k] == `object` && !Array.isArray(s[k])) || (s[k] = {}); return s; };
{ let was = py; py = (e) => { let s = was(e); return s && fixLarder(s); }; let fresh = fy; fy = (n) => fixLarder(fresh(n)); }
{ let was = m4; m4 = (e, t, n) => { let r = was(e, t, n); if (r.money && l6.hunt?.back) { r.money = Math.round(r.money * 1.1); r.bonus = [...r.bonus, [`Backcountry camp`, 10]]; } return r; }; }

// ----- Where the sites are -----
var CAMPS = new WeakMap(), treeNear = (w, x, z, d) => w.veg.near(x, z, d + 3, (r) => Math.hypot(r.x - x, r.z - z) < (r.h < 3 ? r.cover * 0.8 : r.r) + d);
var tentFits = (w, x, z) => { let T = w.terrain, y = T.heightAt(x, z); if (T.waterDepth(x, z) > 0.02 || T.normalAt(x, z).y < 0.94 || T.roadDist(x, z) < 5) return !1; for (let a = 0; a < 6; a++) { let px = x + Math.sin(a) * 3, pz = z + Math.cos(a) * 3; if (Math.abs(T.heightAt(px, pz) - y) > 0.75 || T.waterDepth(px, pz) > 0.02) return !1; } return !0; };
var campsOf = (w) => {
  let T = w.terrain, names = SITES[regionKey(w.region)], L = CAMPS.get(T); if (L) return L; L = []; CAMPS.set(T, L); if (!names || w.region.ranch) return L;
  let r = new n0(((T.seed || 7) * 13 + 501) | 0), B = T.bound * 0.88, home = T.region.landmarks[0];
  [`water`, `high`, `shade`].forEach((kind, i) => {
    let best = null, bs = -1e9; for (let n = 0; n < 1500; n++) {
      let x = r.range(-B, B), z = r.range(-B, B); if (Math.hypot(x - home.x, z - home.z) < B * 0.62 || L.some((q) => Math.hypot(q.x - x, q.z - z) < B * 0.7) || T.region.landmarks.some((q) => Math.hypot(q.x - x, q.z - z) < 28)) continue; let s;
      if (kind === `water`) { let near = 0; for (let k = 0; k < 16; k++) T.waterDepth(x + Math.sin(k * 0.785) * (k > 7 ? 30 : 17), z + Math.cos(k * 0.785) * (k > 7 ? 30 : 17)) > 0.05 && near++; s = Math.min(near, 6) + r.range(0, 1); } else s = kind === `high` ? T.heightAt(x, z) * 0.4 + r.range(0, 1) : T.woods(x, z) * 5 + r.range(0, 1);
      if (s <= bs || !tentFits(w, x, z) || treeNear(w, x, z, 1.8)) continue; let a = -1; for (let k = 0; k < 8 && a < 0; k++) { let q = k * 0.785 + 0.3, tx = x + Math.sin(q) * 3.4, tz = z + Math.cos(q) * 3.4; tentFits(w, tx, tz) && !treeNear(w, tx, tz, 1.4) && (a = q); } a < 0 || ((bs = s), (best = { x, z, a, kind, i, name: names[i] }));
    } best && L.push(best);
  }); return L;
};
// Ring of stones, two log seats and a post, so a site can be seen when you walk up to it
var campMark = (w, S) => {
  let b = new p0(), T = w.terrain, y0_ = T.heightAt(S.x, S.z), at = (x, z) => T.heightAt(S.x + x, S.z + z) - y0_, r = new n0(S.i + 3), wood = $(0x5d4731), stone = $(0x837d72);
  for (let i = 0; i < 11; i++) { let a = i * 0.571, x = Math.sin(a) * 0.62, z = Math.cos(a) * 0.62; b.ball([x, at(x, z) + 0.06, z], r.range(0.13, 0.19), stone.map((v) => v * r.range(0.85, 1.12))); } b.ball([0, at(0, 0) - 0.02, 0], 0.4, [0.07, 0.065, 0.06]);
  for (let s of [-1, 1]) { let q = S.a + s * 1.45, cx = Math.sin(q) * 1.9, cz = Math.cos(q) * 1.9, dx = Math.sin(S.a) * 0.75, dz = Math.cos(S.a) * 0.75; dv(b, [cx - dx, at(cx - dx, cz - dz) + 0.17, cz - dz], [cx + dx, at(cx + dx, cz + dz) + 0.17, cz + dz], 0.18, wood); }
  let px = -Math.sin(S.a) * 2.7, pz = -Math.cos(S.a) * 2.7, h = at(px, pz); dv(b, [px, h - 0.2, pz], [px, h + 1.55, pz], 0.055, wood); b.box([px, h + 1.38, pz], [0.85, 0.3, 0.05], $(0x7d6242), 0, [0, S.a, 0]); b.box([px, h + 1.38, pz], [0.7, 0.045, 0.062], $(0xd9c9a0), 0, [0, S.a, 0]);
  let g = uv(lv(b)); g.position.set(S.x, y0_, S.z); return g;
};
var tentGroup = (rainy) => { let b = new p0(), c = $(0x6d7350), d = $(0x545a3d), wood = $(0x4a3522), bed = $(0x8b4a2e); for (let i = 0; i < 9; i++) { let t = i / 9; for (let s of [-1, 1]) b.box([0.72 * (1 - t) * s, 0.09 + t * 1.6, 0], [0.18, 0.22, 2.5], c, 0, [0, 0, 0.7 * s]); } b.box([0, 0.6, -1.22], [1.05, 1.1, 0.04], d); b.box([0, 1.72, 0], [0.1, 0.07, 2.7], d); b.box([0, 0.07, -0.05], [0.62, 0.1, 1.9], bed); b.box([0, 0.15, -0.8], [0.4, 0.1, 0.3], $(0xb8ab8c)); for (let s of [-1, 1]) for (let z of [-1.1, 1.1]) dv(b, [0.74 * s, 0.75, z], [1.45 * s, 0, z * 1.35], 0.012, [0.7, 0.66, 0.55]); b.box([1.2, 0.2, 1.35], [0.62, 0.36, 0.42], $(0x3d5a4a)); b.box([1.2, 0.4, 1.35], [0.66, 0.06, 0.46], $(0xd8d4c6)); return uv(lv(b)); };
var glowMap = null, fireGroup = (stones) => {
  let g = new ci(), b = new p0(), wood = $(0x3a2a1c); if (stones) for (let i = 0; i < 10; i++) { let a = i * 0.63; b.ball([Math.sin(a) * 0.55, 0.06, Math.cos(a) * 0.55], 0.15, $(0x837d72)); } for (let i = 0; i < 4; i++) { let a = i * 0.8; dv(b, [Math.sin(a) * 0.36, 0.05, Math.cos(a) * 0.36], [-Math.sin(a) * 0.3, 0.17, -Math.cos(a) * 0.3], 0.045, wood); } b.box([0, 0.08, 0], [0.34, 0.08, 0.34], [1.6, 0.5, 0.1]); let m = lv(b); g.add(m);
  if (!glowMap) { let c = document.createElement(`canvas`); c.width = c.height = 64; let x = c.getContext(`2d`), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, `#ffb060`); q.addColorStop(0.35, `#8a4a18`); q.addColorStop(1, `#000`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); glowMap = new al(c); }
  let flame = (r, h, c, o) => { let f = new fs(new fl(r, h, 8, 1, !0), new es({ color: c, transparent: !0, opacity: o, blending: 2, depthWrite: !1, side: 2 })); f.position.y = h / 2 + 0.06; g.add(f); return f; }; g.f1 = flame(0.24, 0.75, 0xff7a22, 0.75); g.f2 = flame(0.13, 0.5, 0xffd070, 0.85);
  let d = (g.disc = new fs(new cu(7, 7, 10, 10), new es({ map: glowMap, transparent: !0, opacity: 0, blending: 2, depthWrite: !1 }))); d.rotation.x = -Math.PI / 2; d.position.y = 0.12; g.add(d); return g;
};
// Why there can be no open fire here right now, or nothing if there can. Named sites have a cleared ring, so they always allow one.
var noFire = (h, site) => (h.w.sky.weatherId === `storm` ? `It is too wet and windy for a fire.` : site >= 0 ? `` : (SEA.af ? SEA.p === 0 || SEA.p === 7 : SEA.p === 7) && !(h.w.wet > 0.3) ? `The grass is too dry for an open fire here. Camp sites have a cleared fire ring.` : ``);
// What food and a cold night do to you, on top of your clothes
function campFeel(h, c) {
  let f = h.food, k = h.cup, o = { ...c, lung: 1 }, now = h.hrs || 0; if (f && now > f.till) { h.food = f = null; h.hud.toast(`Your last meal has worn off.`, `sign`); } if (k && now > k.till) h.cup = k = null;
  k && (o.lung = COOK[k.k].lung); if (f) { let R = COOK[f.k]; if (R.warm && c.t <= 50 && c.tone === `bad`) { o.sway = 1; o.tone = o.say = ``; } o.sway *= R.sway || 1; o.air *= R.air || 1; } h.stiff > now && !(f && COOK[f.k].warm) && (o.sway *= 1.06); h.low > now && (o.smell = 0.85); return o;
}
{
  let P = u3.prototype, upd = P.update, inter = P.interact, side = mapSide, ext = mapExtra, end = P.end, hv = P.harvest, sites = (h) => (h.w.region.ranch ? [] : campsOf(h.w)), dirTo = (h, x, z) => `${Math.round(Math.hypot(x - h.p.pos.x, z - h.p.pos.z) * p4)} yd ${l3(x - h.p.pos.x, z - h.p.pos.z)}`;
  P.pitch = function (i) {
    let w = this.w, T = w.terrain, S = i === void 0 || i === `` ? null : sites(this)[+i], x, z, a; if (S) ({ x, z, a } = S); else { [x, z, a] = this.dropAt(3); let tx = x + Math.sin(a) * 3.4, tz = z + Math.cos(a) * 3.4, bad = this.badSpot(x, z) || this.badSpot(tx, tz); if (bad) return bad; if (treeNear(w, x, z, 1) || treeNear(w, tx, tz, 1.1)) return `There is not enough room between the trees.`; }
    if (this.guide && this.run.goals.length && !this.run.done) return `Riaan wants to finish this hunt first.`;
    this.unpitch(); let tx = x + Math.sin(a) * 3.4, tz = z + Math.cos(a) * 3.4, t = tentGroup(), ban = noFire(this, S ? S.i : -1), f = ban ? null : fireGroup(!S); t.position.set(tx, T.heightAt(tx, tz), tz); t.rotation.y = a + Math.PI; w.scene.add(t); if (f) { let y = T.heightAt(x, z), q = f.disc.geometry.attributes.position; f.position.set(x, y, z); for (let k = 0; k < q.count; k++) q.setZ(k, T.heightAt(x + q.getX(k), z - q.getY(k)) - y); w.scene.add(f); }
    this.camp = { x, z, tx, tz, site: S ? S.i : -1, S, t, f, ban, name: S ? S.name : `Your camp` }; this.campAt = [x, z]; w.audio?.ui(`note`); return ``;
  };
  P.unpitch = function () { let c = this.camp; if (!c) return; for (let g of [c.t, c.f]) if (g) { this.w.scene.remove(g); g.traverse((e) => { e.geometry?.dispose(); }); } this.glow && this.w.headlamp && (this.w.headlamp.intensity = 0); this.glow = 0; this.camp = this.campAt = null; };
  P.nearCamp = function () { let c = this.camp, p = this.p.pos; return !!c && Math.min(Math.hypot(c.x - p.x, c.z - p.z), Math.hypot(c.tx - p.x, c.tz - p.z)) < 4.5; };
  // Sleep to a given hour. The animals carry on without you.
  P.campUntil = function (hour) {
    if (!this.camp) { let bad = this.pitch(); if (bad) return bad; } let w = this.w, c = this.camp, S = c.S, sky = w.sky; if (this.guide && this.run.goals.length && !this.run.done) return `Riaan wants to finish this hunt first.`;
    if (w.animals.some((e) => !e.dead && e.S.danger && Math.hypot(e.pos.x - c.tx, e.pos.z - c.tz) < (c.f ? 45 : 90))) return c.f ? `Something big is right outside. Wait for it to move off.` : `Something big is too close to sleep here without a fire.`;
    let from = sky.hour, gone = (hour - from + 24) % 24 || 24, steps = Math.min(900, Math.round(gone * 80)), cold = 200; for (let t = 0; t < gone; t++) cold = Math.min(cold, tempAt(regionKey(w.region), (from + t) % 24, sky.weatherId));
    w.player = { active: !1, pos: new U(9999, 0, 9999) }; for (let i = 0; i < steps; i++) { w.time += 0.5; for (let e of w.herds) e.update(w.time); for (let e of w.animals) e.dead || e.update(0.5, !0); } w.player = this.p; sky.hour = hour; this.hrs = (this.hrs || 0) + gone; this.hr0 = hour;
    this.m.weather || sky.setWeather(this.r.weighted(skiesOf(w.region, hour)), !0); this.weatherT = this.r.range(260, 480); this.battery = 1; this.swapped = !1; w.tracks.list = w.tracks.list.slice(-1500); w.tracks.head = 0; for (let e of w.animals) e.susp = 0; this.slept(gone);
    let s = this.save, night = gone >= 4; s.stats.camps = (s.stats.camps || 0) + 1; c.woke = []; let say = (t) => c.woke.push(t); night && cold < 38 && !c.f && !(this.food && COOK[this.food.k].warm) && ((this.stiff = this.hrs + 2), say(`It fell to ${cold}°F with no fire. Your hands are stiff, so your aim is a little worse for two hours.`)); this.feelT = 0;
    if (night) { this.campNight = { x: c.x, z: c.z, site: c.site }; if (S) { let k = `${regionKey(w.region)}:${S.i}`; S.kind === `shade` && (this.low = this.hrs + 8); if (!s.nights[k]) { s.nights[k] = 1; let all = sites(this).every((q) => s.nights[`${regionKey(w.region)}:${q.i}`]), pay = all ? 450 : 150; this.earn(pay, 80, 2); say(`First night at ${S.name}: ${t6(pay)}${all ? `, with a bonus for sleeping at every site here` : ``}.`); } workEvent(this, `camp`, { site: c.site }); } }
    // Who came by in the night
    let R = S?.kind === `high` ? 330 : 190, n = S?.kind === `high` ? 6 : 4, near = w.herds.filter((q) => !q.S.swim).map((q) => ({ q, c: q.center() })).filter((e) => e.c && Math.hypot(e.c[0] - c.x, e.c[1] - c.z) < R).sort((a, b) => Math.hypot(a.c[0] - c.x, a.c[1] - c.z) - Math.hypot(b.c[0] - c.x, b.c[1] - c.z)).slice(0, n);
    c.report = near.map(({ q, c: p }) => ({ sp: q.species, n: q.members.filter((e) => !e.dead).length, x: p[0] + this.r.range(-9, 9), z: p[1] + this.r.range(-9, 9), act: { feed: `feeding`, drink: `at water`, rest: `bedded down` }[q.last?.type || q.goal?.type] || `moving` })); c.repT = this.hrs;
    if (S?.kind === `water`) for (let { q } of near.slice(0, 2)) { let p = q.waterFor?.(q.center()); p && this.learnSpot(q.species, `drink`, p[0], p[1]); } this.game.persist(); return ``;
  };
  P.slept = function () {};
  P.cook = function (k) {
    let R = COOK[k], L = larderOf(this.save), c = this.camp, till = (this.hrs || 0) + R.hrs; if (!c || (R.fire && !c.f) || Object.entries(R.uses).some(([g, n]) => L[g] < n)) return !1; for (let g in R.uses) L[g] -= R.uses[g];
    R.cup ? (this.cup = { k, till }) : (this.food = { k, till }); this.feelT = 0; let s = this.save; s.cooked[k] || this.earn(0, 40, 0); s.cooked[k] = (s.cooked[k] || 0) + 1; workEvent(this, `cook`, { meat: R.uses.meat }); this.w.audio?.ui(`good`); this.game.persist(); return !0;
  };
  P.update = function (dt) {
    let r = upd.call(this, dt), w = this.w, sk = w.sky; if (this.hr0 !== void 0) { let d = (sk.hour - this.hr0 + 24) % 24; d < 12 && (this.hrs = (this.hrs || 0) + d); } this.hr0 = sk.hour;
    if (!w.region.ranch && w.campSet !== w.terrain) { w.campSet = w.terrain; for (let S of campsOf(w)) w.scene.add(campMark(w, S)); }
    let c = this.camp, L = w.headlamp; if (c?.f) {
      let f = c.f, t = w.time, k = 0.78 + 0.16 * Math.sin(t * 11) * Math.sin(t * 6.1) + 0.06 * Math.sin(t * 23), dark = 1 - sk.daylight, d = Math.hypot(this.p.pos.x - c.x, this.p.pos.z - c.z); f.f1.scale.set(k, 0.8 + k * 0.4, k); f.f2.scale.set(0.8 + k * 0.2, k, 0.8 + k * 0.2); f.f1.rotation.y = t * 2.3; f.f2.rotation.y = -t * 3.1; f.disc.material.opacity = X(dark * 0.75) * k;
      if (sk.weatherId === `storm`) { w.scene.remove(f); c.f = null; c.ban = noFire(this, c.site); this.note(`doused`, `The storm put your fire out.`, 60); }
      if (dt > 0 && d < 90 && (c.puff = (c.puff || 0) - dt) < 0) { c.puff = 0.42; w.fx.puff(c.x, w.terrain.heightAt(c.x, c.z) + 0.95, c.z, { n: 1, color: [0.55, 0.55, 0.56], size: 0.42, up: 1.15, spread: 0.2, life: 2.8, a: 0.15, grow: 2.8 }); }
      if (dt > 0 && d < 26 && w.audio?.ctx?.state === `running` && (c.snap = (c.snap || 0) - dt) < 0) { c.snap = 0.05 + Math.random() * 0.32; let big = Math.random() < 0.12; w.audio.burst(w.audio.out(c.x, c.z, 26, big ? 0.5 : 0.22), { f: 1500 + Math.random() * 3200, f2: 700, dur: big ? 0.05 : 0.018, v: 0.5, q: 1.4, a: 0.001 }); }
      let want = dark > 0.25 && d < 60 && !this.p.ride && !this.lampOn; if (L && want && (L.intensity === 0 || this.glow)) { L.intensity = 17 * dark * k; L.position.set(c.x, w.terrain.heightAt(c.x, c.z) + 1.1, c.z); this.glow = 1; } else if (this.glow) { this.glow = 0; this.lampOn || this.p.ride || (L.intensity = 0); }
    } else if (this.glow) { this.glow = 0; L && (L.intensity = 0); } return r;
  };
  P.openCamp = function () { this.game.pause(); this.game.ui.do_tent(); };
  P.interact = function () {
    let r = inter.call(this), p = this.p; if (this.action || this.cine || this.fly || p.ride || p.blind || p.aiming || p.using > 0) return r;
    if (this.nearCamp()) { this.action = { text: `Camp`, f: () => this.openCamp() }; return r; } let S = sites(this).find((q) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 4); if (!S || (this.camp && this.camp.site === S.i)) return r;
    this.action = this.save.owned.includes(`tent`) ? { text: `Pitch camp`, f: () => { let bad = this.pitch(S.i); bad ? this.hud.toast(bad, `bad`) : this.openCamp(); } } : { text: `Look at the camp site`, f: () => { p.using = 0.9; this.hud.toast(`${S.name}. With a trail tent from the shop you could sleep and cook here.`, `sign`); } }; return r;
  };
  // Meat from what you tag, as much as you can carry
  P.harvest = function (a) {
    let c = this.campNight, s = this.save, S = gv[a.g.species]; this.back = !!c && Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < 380; let r = hv.call(this, a); this.back = !1; if (S.photo || S.hunter) return r; let lb = a.g.weight, room = Math.max(0, carryMax(s) - larderN(s)), n = Math.min(room, lb > 350 ? 4 : lb > 90 ? 2 : 1); n > 0 ? ((larderOf(s).meat += n), (this.meatSay = `${n} meal${n > 1 ? `s` : ``} of meat went in your pack.`)) : s.owned.includes(`tent`) && (this.meatSay = `Your pack is full, so no meat was saved.`); this.game.persist(); return r;
  };
  { let done = l6.cardDone; l6.cardDone = function () { let r = done.call(this), h = this.hunt; if (h?.meatSay) { this.save.owned.includes(`tent`) && h.hud.toast(h.meatSay, `sign`); h.meatSay = ``; } return r; }; }
  P.end = function () { this.unpitch(); return end.call(this); };
  mapSide = (h) => {
    let out = side(h), own = h.save.owned.includes(`tent`), foot = !h.fly && !h.p.ride && !h.p.blind, L = sites(h), c = h.camp; if (!own && !L.length) return out;
    if (c) out += `<p><b>${c.name}</b><br>${dirTo(h, c.x, c.z)}</p><div class="devb">${h.nearCamp() && foot ? `<button class="btn sm" data-do="tent">Open camp</button>` : `<button class="btn alt sm" data-do="campway">Set waypoint</button>`}<button class="btn alt sm" data-do="unpitch">Pack up</button></div>`; else if (own && foot) out += `<p><b>Camp</b></p><div class="devb"><button class="btn alt sm" data-do="pitch">Pitch your tent here</button></div>`;
    if (L.length) out += `<p><b>Camp sites</b></p>${L.map((S) => `<div class="ln"><span>${S.name}${h.save.nights[`${regionKey(h.w.region)}:${S.i}`] ? ` <small class="good">Slept here</small>` : ``}<br><small class="muted">${dirTo(h, S.x, S.z)}</small></span><button class="btn alt sm" data-do="campway:${S.i}">Go</button></div>`).join(``)}`; return out;
  };
  mapExtra = (cv, h) => {
    ext(cv, h); if (!mapShows(h, `camps`)) return; let f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), at = (x, z) => [(x / m + 0.5) * d, (z / m + 0.5) * d]; let took = [], free = (x, y, w) => { let r = [x, y - 11 * p, x + w, y + 3 * p]; if (took.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) return !1; took.push(r); return !0; }; for (let l of h.w.region.landmarks) { let [x, y] = at(l.x, l.z); took.push([x - 9 * p, y - 9 * p, x + 70 * p, y + 9 * p]); } f.textAlign = `left`; f.font = `800 ${12 * p}px 'National Park Variable', sans-serif`;
    for (let S of sites(h)) { let [x, y] = at(S.x, S.z), k = h.save.nights[`${regionKey(h.w.region)}:${S.i}`], w = f.measureText(S.name).width, left = x + 12 * p + w > d - 4; f.lineWidth = 2.2 * p; f.strokeStyle = `#2b332d`; f.fillStyle = k ? `#2b332d` : `#f4efdc`; f.beginPath(); f.moveTo(x, y - 8 * p); f.lineTo(x + 8 * p, y + 6 * p); f.lineTo(x - 8 * p, y + 6 * p); f.closePath(); f.fill(); f.stroke(); f.fillStyle = `#2b332d`; let tx = left ? x - 12 * p - w : x + 12 * p, ty = [5, 19, -9].map((q) => y + q * p).find((q) => free(tx, q, w)) ?? y + 5 * p; f.fillText(S.name, tx, ty); }
    let c = h.camp; if (c?.report && h.hrs - c.repT < 1) for (let e of c.report) { let [x, y] = at(e.x, e.z), t = gv[e.sp].short, w = f.measureText(t).width; f.strokeStyle = `#b5371f`; f.lineWidth = 2.4 * p; f.beginPath(); f.arc(x, y, 9 * p, 0, 7); f.stroke(); f.fillStyle = `#8f2a16`; let tx = x + 13 * p + w > d - 4 ? x - 13 * p - w : x + 13 * p; free(tx, y + 4 * p, w) && f.fillText(t, tx, y + 4 * p); }
  };
  let stock = (s) => { let L = larderOf(s); return `<div class="figs three">${Object.keys(GOODS).map((k) => `<div><b>${L[k]}</b><span>${GOODS[k].name}</span></div>`).join(``)}</div><p class="muted">Carrying ${larderN(s)} of ${carryMax(s)}.</p>`; };
  Object.assign(o6.prototype, {
    do_pitch() { let h = this.g.hunt; h.setNote = h.pitch(); h.setNote ? this.do_map() : this.do_tent(); },
    do_unpitch() { this.g.hunt.unpitch(); this.do_map(); },
    do_campway(i) { let h = this.g.hunt, q = i === void 0 || i === `` ? h.camp : campsOf(h.w)[+i]; q && (h.waypoint = [q.x, q.z]); this.do_map(); },
    do_campsee(i) { let h = this.g.hunt, e = h.camp?.report?.[+i]; e && (h.waypoint = [e.x, e.z]); this.do_tent(); },
    do_cook(k) { this.g.hunt.cook(k); this.keepScroll(() => this.do_tent()); },
    do_camp(t) { let h = this.g.hunt; h.setNote = h.campUntil(+t); h.camp ? this.do_tent(h.setNote ? 0 : 1) : this.do_map(); },
    do_supply(k) { let s = this.g.save, G = GOODS[k]; if (G?.price && s.money >= G.price && larderN(s) < carryMax(s)) { s.money -= G.price; larderOf(s)[k]++; this.g.audio.ui(`buy`); this.g.persist(); } this.keepScroll(() => this.do_shop()); },
    do_tent(woke) {
      let h = this.g.hunt, c = h?.camp; if (!c) return h ? this.do_map() : this.menu(); let s = this.g.save, L = larderOf(s), sky = h.w.sky, now = h.hrs || 0, left = (e) => { let n = Math.max(0, e.till - now); return n >= 1 ? `${Math.round(n)} more hour${Math.round(n) > 1 ? `s` : ``}` : `less than an hour`; }, note = h.setNote; h.setNote = ``;
      let low = Math.round(tempAt(regionKey(h.w.region), 4, sky.weatherId)), rep = c.report && now - c.repT < 1 ? c.report : null, dir = (e) => `${Math.round(Math.hypot(e.x - c.x, e.z - c.z) * p4)} yd ${l3(e.x - c.x, e.z - c.z)}`;
      this.show(`tent`, `<section class="sheet side">${i6(c.name, `${n6hour(sky.hour)}, ${tempAt(regionKey(h.w.region), sky.hour, sky.weatherId)}°F`, `resume`)}<div class="body">${note ? `<p class="bad" role="status">${note}</p>` : ``}${woke ? `<p class="lead" role="status">You slept until ${n6hour(sky.hour)}. The drone is charged.</p>` : c.S ? `<p class="lead">${SITE_KIND[c.S.kind]}</p>` : ``}${woke ? (c.woke || []).map((t) => `<p>${t}</p>`).join(``) : ``}
        ${rep ? `<h3>Close to camp</h3>${rep.length ? rep.map((e, i) => `<div class="ln"><span>${e.n > 1 ? `${e.n} ${many(e.sp, 2)}` : gv[e.sp].short}, ${e.act}<br><small class="muted">${dir(e)}</small></span><button class="btn alt sm" data-do="campsee:${i}" aria-pressed="${h.waypoint?.[0] === e.x}">${h.waypoint?.[0] === e.x ? `Waypoint set` : `Set waypoint`}</button></div>`).join(``) : `<p>Nothing came near in the night.</p>`}` : ``}
        <h3>Cook</h3>${stock(s)}${c.f ? `` : `<p>${c.ban || `No fire is burning.`} The stove still makes coffee and beans.</p>`}${[h.food, h.cup].filter((e) => e && e.till > now).map((e) => `<p class="good"><b>${COOK[e.k].name}</b> is working for ${left(e)}.</p>`).join(``)}
        ${Object.entries(COOK).map(([k, R]) => { let miss = Object.entries(R.uses).filter(([g, n]) => L[g] < n).map(([g]) => GOODS[g].name.toLowerCase()), why = R.fire && !c.f ? `Needs a fire` : miss.length ? `No ${miss.join(` or `)}` : ``; return `<div class="ln cook"><span><b>${R.name}</b><br><small>${R.text}</small><br><small class="muted">Uses ${Object.entries(R.uses).map(([g, n]) => `${n} ${GOODS[g].name.toLowerCase()}`).join(` and `)}</small></span>${why ? `<small class="muted">${why}</small>` : `<button class="btn alt sm" data-do="cook:${k}">Cook</button>`}</div>`; }).join(``)}
        <h3>Sleep until</h3><p class="muted">Tonight it will drop to about ${low}°F.${low < 38 && !c.f ? ` Without a fire or stew you will wake up stiff.` : ``}</p><div class="devb">${a6.map(([n, t]) => `<button class="btn alt sm" data-do="camp:${t}">${n}</button>`).join(``)}</div><div class="devb"><button class="btn sm" data-do="resume">Back to the hunt</button><button class="btn alt sm" data-do="unpitch">Pack up the tent</button></div></div></section>`);
    },
  });
  campShop = (s) => `<div class="pantry"><h3>Supplies</h3><p>Food for the trail. Meat comes from the animals you tag.</p>${stock(s)}<div class="devb">${Object.entries(GOODS).filter(([, G]) => G.price).map(([k, G]) => `<button class="btn sm" data-do="supply:${k}" ${s.money < G.price || larderN(s) >= carryMax(s) ? `disabled` : ``}>${G.name}, ${t6(G.price)}</button>`).join(``)}</div>${larderN(s) >= carryMax(s) ? `<p class="muted">You cannot carry more. A dry box, the meat hauler pack or a cargo rack on your vehicle makes room.</p>` : ``}</div><h3>Camping gear</h3>`;
}
