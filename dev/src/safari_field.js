// ---------- Safari: big rifles, charges, camera, protected animals, missions, field guide, truck, sounds ----------
Object.assign(ry, {
  r375: { slot: `weapon`, name: `Lowveld .375`, cal: `.375 magnum`, kind: `rifle`, price: 3800, level: 6, v: 770, drag: 72e-5, zero: 137, moa: 1, power: 2.4, mag: 3, cycle: 1.7, zoom: [2, 6], noise: 460, look: `bolt`, wood: !0, desc: `One rifle for everything in Africa, buffalo included. Flat enough for plains game.` },
  r416: { slot: `weapon`, name: `Limpopo .416`, cal: `.416`, kind: `rifle`, price: 6200, level: 8, v: 720, drag: 78e-5, zero: 119, moa: 1.1, power: 2.85, mag: 4, cycle: 1.9, zoom: [2, 5], noise: 480, look: `bolt`, wood: !0, desc: `More stopping power than the .375, and more kick. For thick brush and heavy animals.` },
  dbl470: { slot: `weapon`, name: `Sidelock double`, cal: `.470`, kind: `rifle`, price: 11500, level: 10, v: 655, drag: 95e-5, zero: 64, moa: 2.4, power: 3.3, mag: 2, cycle: 0.45, zoom: [1.3, 2.4], noise: 500, look: `double`, wood: !0, desc: `Two barrels, two triggers, no waiting. Open sights, best inside 80 yards.` },
});
SCOPES.safari16 = { slot: `scope`, name: `Safari scope 1-6x24`, price: 1100, level: 6, zoom: [1.2, 6], reticle: `duplex`, sway: 0.85, fits: [`r375`, `r416`, `lever3030`, `bolt308`, `mag300`], desc: `Wide open at the bottom for a charge, six power at the top for plains game.` };
SCOPES.scope39.fits.push(`r375`); SCOPES.scope416.fits.push(`r375`); SCOPES.thermal.fits.push(`r375`);
CANS.canbig = { slot: `muzzle`, name: `Big-bore silencer`, price: 2400, level: 7, quiet: 0.55, kick: 0.62, len: 0.25, r: 0.026, color: [0.14, 0.13, 0.12], fits: [`r375`, `r416`], desc: `Takes the sting out of a .375 or .416 and keeps the next herd from hearing it.` };
iy.safari16 = SCOPES.safari16; iy.canbig = CANS.canbig;
for (let e of Object.keys(ay)) delete ay[e];
Object.assign(ay, ry, iy);

// How hard a bullet hits a heavy animal: 1 is enough gun. Too little gun fades fast, more than enough adds only a little.
var heavyHit = (S, k) => (S.minPower ? (k < S.minPower ? (k / S.minPower) ** 1.7 : 1 + Math.min(0.3, (k / S.minPower - 1) * 0.35)) : k);

// ----- Charges -----
{
  let P = C2.prototype, flee = P.flee, hit = P.hit, upd = P.update, hear = P.hear, call = P.call;
  P.flee = function (x, z, why = `player`) {
    if (this.state === `charge` || this.dead) return;
    let near = this.S.danger && this.state !== `flee` && this.state !== `wounded` && why !== `shot` && why !== `herd` && why !== `drone` && this.w.player?.active && !this.w.player.ride && this.pos.distanceTo(this.w.player.pos) < (this.S.photo ? 40 : 22);
    if (near && this.w.onCharge && this.r.chance(this.S.photo ? 0.6 : 0.4)) { this.mock = this.r.chance(this.S.photo ? 0.7 : 0.35); return this.charge(); }
    return flee.call(this, x, z, why);
  };
  P.charge = function () { this.state = `charge`; this.timer = 16; this.speed = Math.max(this.speed, 2); this.susp = 1.2; this.w.voice(this, `huff`); this.w.onCharge?.(this, 0); };
  P.hear = function (...a) { this.state !== `charge` && hear.apply(this, a); };
  P.call = function (...a) { return this.state === `charge` ? !1 : call.apply(this, a); };
  P.hit = function (zone, k, from) {
    let was = this.state === `charge`, r = hit.call(this, zone, k, from); if (this.dead || !this.S.danger) return r;
    if (was) { this.speed *= 0.45; if (this.r.chance({ vital: 0.4, body: 0.2 }[zone] || 0.1)) this.chargeIn = null; else this.charge(); }
    else if (this.w.onCharge && !this.S.photo && this.pos.distanceTo(from) < 130 && this.r.chance(0.5)) { this.mock = !1; this.chargeIn = this.r.range(1.5, 6); }
    return r;
  };
  P.update = function (dt, quick) {
    if (!quick && this.chargeIn != null && !this.dead && (this.chargeIn -= dt) < 0) { this.chargeIn = null; this.state === `wounded` && this.w.player?.active && !this.w.player.ride && this.pos.distanceTo(this.w.player.pos) < 120 && this.charge(); }
    return upd.call(this, dt, quick);
  };
  // Called from the animal's own update while it is coming
  P.chargeStep = function (dt) {
    let p = this.w.player; if (this.bleed) { this.blood -= this.bleed * dt; if (this.blood <= 0) return void this.die(); (this.dripT = (this.dripT || 0) - dt) < 0 && ((this.dripT = 0.25), this.w.tracks.add(`blood`, this, this.pos.x, this.pos.z, this.yaw, this.w.time)); }
    let d = this.pos.distanceTo(p.pos); this.w.onCharge?.(this, dt, d); return this.state === `charge`;
  };
  P.breakOff = function () { let p = this.w.player.pos; this.state = `idle`; flee.call(this, p.x, p.z, `shot`); this.wounded && ((this.state = `wounded`), (this.timer = 10)); };
}
Object.assign(u3.prototype, {
  charging(a, dt, d) {
    let p = this.p, G = this.guide; if (this.ended) return;
    if (!dt) { a.backed = 0; G?.say(`Riaan`, a.S.photo ? `Stand still! It cannot see you well.` : `He is coming! Stand and shoot!`, 0, !0); this.hud.banner(`Charge`, a.S.photo ? `Stand still or get behind a tree` : `Shoot, or get out of the way`, `bad`); this.waiting = !1; return; }
    if (p.ride || !p.active) return d < 7 && a.breakOff();
    if (a.timer < 0 || d > 170) return a.breakOff();
    if (a.mock && d < 9) { G?.say(`Riaan`, `A warning, that is all. Back away slowly.`, 0, !0); this.w.voice(a, `huff`); return a.breakOff(); }
    if (G && d < [21, 10, 0][a.backed]) {
      let first = !a.backed++; this.w.audio?.shot(`rifle`, G.R.pos.x, G.R.pos.z); G.R.face = angTo(G.R.pos, a.pos);
      if (a.S.photo) { if (Math.random() < 0.8) { G.say(`Riaan`, `I fired over its head. Walk. Now.`, 0, !0); return a.breakOff(); } }
      else if (Math.random() < (first ? 0.35 : 0.7)) { a.info ||= { dist: d, zone: `body`, weapon: p.weaponId, unaware: !1, shots: p.shots || 1 }; a.backup = !0; a.die(); G.blood = a; G.herd = a.herd; G.pick = a; G.track = null; G.to(`blood`); G.told = a; G.calm = 2; G.say(`Riaan`, `Down. That was close enough for me.`, 0, !0); return; }
    }
    d < 1.7 + a.body.scale * 0.9 && this.trampled(a);
  },
  trampled(a) {
    let s = this.save, bill = Math.min(s.money, 900), p = this.p, c = this.w.region.spawn, S = a.S.short.toLowerCase(); this.run.fail(`A ${S} got to you`); s.money -= bill; this.stat.money -= bill; a.breakOff();
    let e = document.createElement(`div`); e.className = `trip`; e.innerHTML = `<b>Riaan pulled you clear</b><span>${bill ? `The doctor at camp charged ${t6(bill)}. ` : ``}Nothing broken. You can keep hunting.</span>`; document.body.append(e); setTimeout(() => e.remove(), 3400);
    p.mode = `walk`; p.aimT = 0; p.spawn(c.x, c.z, Math.PI); this.waypoint = null; let G = this.guide; if (G) { G.T.hop(c.x - 2.5, c.z - 4); G.R.hop(c.x + 2.4, c.z - 1); G.herd = G.pick = G.track = G.blood = null; G.free = !0; G.to(`rest`); } this.game.persist();
  },
  // ----- Protected animals -----
  poach(a) {
    if (a.poached) return; a.poached = !0; let s = this.save, fine = Math.min(s.money, 2500); s.money -= fine; this.stat.money -= fine; let lose = Math.min(s.rep, 40); s.rep -= lose; this.stat.rep -= lose; s.unethical = { n: (s.unethical?.n || 0) + 1, date: new Date().toISOString() };
    this.run.fail(`You shot a protected animal`); this.hud.banner(`Unethical hunter`, `${a.S.name} is protected. Fined ${t6(fine)} and ${lose} reputation lost.`, `bad`); this.w.audio?.ui(`bad`); this.guide?.say(`Riaan`, `Put that rifle down. I have to report this.`, 0, !0); this.game.persist();
  },
  // ----- Camera -----
  snap() {
    let p = this.p, g = this.game, w = this.w, F = this.fly, at = F ? F.pos : p.pos, ey = F ? F.pos.y : p.eyeY; if ((!F && p.aimT < 0.8) || (this.snapT || 0) > w.time) return; this.snapT = w.time + 1.1;
    let cam = w.camera, tan = Math.tan((cam.fov * Math.PI) / 360), best = null, lum = (w.sky.daylight * 1.1 - w.sky.w.fog * 0.35 - w.sky.w.rain * 0.2) * 1.32 ** (this.expo || 0), light = X(lum > 1.45 ? 1 - (lum - 1.45) * 0.9 : lum), v = new U();
    for (let a of w.animals) {
      if (a.dead || a.gone) continue; let d = a.pos.distanceTo(at); if (d > 260) continue; v.set(a.pos.x, a.midY, a.pos.z).project(cam); if (v.z > 1) continue; let off = Math.hypot(v.x * cam.aspect, v.y); if (off > 1) continue;
      let sb = w.veg.sightBlock(at.x, ey, at.z, a.pos.x, a.midY, a.pos.z); if (sb >= 0.95) continue; let big = (a.body.plan.height * a.body.scale) / d / (2 * tan), size = big > 0.8 ? X(1.7 - big) : X(big / X(0.1 + a.body.plan.height * a.body.scale * 0.15, 0.15, 0.34)), frame = X(1.15 - off * 1.3), side = Math.abs(Math.sin(s0(angTo(at, a.pos), a.yaw)));
      let s = Math.round(100 * X((0.42 * size + 0.24 * frame + 0.22 * light + 0.12 * Z(0.35, 1, side)) * (1 - sb * 0.45) * (a.speed > 4 ? 0.8 : 1) * (!F && p.speed > 0.8 ? 0.8 : 1) * (0.45 + 0.55 * size))); (!best || s > best.s) && (best = { a, s, size, frame, light, sb });
    }
    w.audio?.shutter?.(); this.hud.flash(`cam`);
    let r = g.renderer, cv2 = document.createElement(`canvas`), el = r.domElement, H = Math.min(el.height, el.width / 1.6) * 0.86, W = H * 1.6; cv2.width = 288; cv2.height = 180; r.render(w.scene, cam); cv2.getContext(`2d`).drawImage(el, (el.width - W) / 2, (el.height - H) / 2, W, H, 0, 0, 288, 180);
    if (!best) return this.hud.toast(`No animal in the picture.`);
    let { a, s } = best, src = cv2.toDataURL(`image/jpeg`, 0.72), P = (this.save.photos ||= []), old = P.find((e) => e.species === a.g.species), keep = !old || s > old.s; keep && (old && P.splice(P.indexOf(old), 1), P.push({ species: a.g.species, s, src, date: new Date().toISOString(), detail: a.g.detail }), P.sort((e, t) => t.s - e.s), P.length > 24 && P.pop());
    let tip = best.sb > 0.4 ? `Something is in the way.` : best.size < 0.6 ? `Get closer or zoom in.` : best.frame < 0.6 ? `Put it in the middle.` : best.light < 0.5 ? (lum > 1 ? `Too bright. Turn the exposure down.` : (this.expo || 0) < 3 ? `Too dark. Turn the exposure up.` : `Better light would help.`) : s >= 75 ? `That one is worth framing.` : `Good.`;
    this.hud.toast(`${a.S.short}: photo ${s} of 100.${this.sellPhoto(a, s, F) || ` ${tip}`}`, s >= 45 ? `good` : ``); if (!(this.shotOf ||= new Set()).has(a.id) && s >= 45) { this.shotOf.add(a.id); let xp = Math.round(20 + s * 0.8); this.save.xp += xp; this.stat.xp += xp; }
    let done = !F && this.run.photo(a.g, s); F || this.guide?.pictured(a, s, done); this.game.persist(); done && this.run.done && this.complete();
  },
});
y4.prototype.photo = function (g, s) { let hit = !1; for (let e of this.goals) e.type === `photo` && e.species === g.species && e.n < e.count && s >= (e.min || 40) && (e.n++, (hit = !0)); return this.check() || hit; };
SafariGuide.prototype.pictured = function (a, s, done) {
  if (done) { let more = !this.h.run.done; this.say(`Riaan`, more ? `Good picture. Now the rest of the job.` : `That is the picture. Leave them in peace now, and we walk away quietly.`, 9, !0); this.pick = this.herd = this.track = null; more || (this.free = !0); this.to(`rest`); }
  else if (this.photoJob(a) && a.herd === this.herd) this.say(`Riaan`, `Not quite. Try again, bigger in the glass and steady.`, 6, !0);
};
ny.prototype.shutter = function () { if (!this.ok) return; let t = this.out(void 0, void 0, 1, 0.5); this.burst(t, { f: 3800, f2: 1800, dur: 0.03, v: 0.6, q: 2 }); this.burst(t, { t: 0.07, f: 2600, f2: 1300, dur: 0.04, v: 0.5, q: 2 }); };
p3.shutter = f3(`<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13.200" r="3.600"/>`);

// ----- Sounds -----
{
  let voice = ny.prototype.voice, bird = ny.prototype.bird, V = {
    bark: (a, o, k) => { for (let t of [0, 1.1]) { a.burst(o, { t, f: 900 * k, f2: 380, dur: 0.2, v: 1.5, q: 0.9, a: 0.004 }); a.tone(o, { t, f: 330 * k, f2: 190, dur: 0.2, v: 0.5, type: `sawtooth`, form: 760 }); } },
    bray: (a, o, k) => { for (let i = 0; i < 4; i++) { a.tone(o, { t: i * 0.42, f: 520 * k, f2: 980, f3: 820, dur: 0.17, v: 0.26, type: `sawtooth`, form: 1500 }); a.tone(o, { t: i * 0.42 + 0.2, f: 430 * k, f2: 300, dur: 0.16, v: 0.24, type: `sawtooth`, form: 900 }); } },
    gnu: (a, o, k) => { for (let i = 0; i < 2 + Math.random() * 2; i++) a.tone(o, { t: i * 0.5, f: 150 * k, f2: 118 * k, f3: 96 * k, dur: 0.34, v: 0.55, type: `sawtooth`, form: 360, vib: 7, vf: 22 }); },
    twitter: (a, o) => { for (let i = 0; i < 12; i++) a.tone(o, { t: i * 0.085 + Math.random() * 0.03, f: 2100 + Math.random() * 900, f2: 1600 + Math.random() * 1500, dur: 0.06, v: 0.13 }); a.tone(o, { t: 1.3, f: 640, f2: 860, f3: 560, dur: 0.7, v: 0.2 }); },
    huff: (a, o, k) => { for (let t of [0, 0.42, 0.8]) a.burst(o, { t, f: 480 * k, f2: 180, dur: 0.3, v: 1.8, q: 0.7, type: `lowpass`, a: 0.03 }); },
    whoop: (a, o) => { for (let i = 0; i < 3; i++) a.tone(o, { t: i * 1.7, f: 260, f2: 300, f3: 820, dur: 1.1, v: 0.2, a: 0.1, form: 700, type: `triangle` }); },
  }, far = { bark: 260, bray: 260, gnu: 170, twitter: 170, huff: 90, whoop: 320 };
  ny.prototype.voice = function (e, x, z, size = 1) { if (e === `yip` && this.africa) e = `whoop`; if (!V[e]) return voice.call(this, e, x, z, size); this.ok && V[e](this, this.out(x, z, far[e], 1), X(1 / size, 0.6, 1.6)); };
  // Doves, hornbills and francolins in place of the Texas birds
  ny.prototype.bird = function () {
    if (!this.africa || Math.random() < 0.25) return bird.call(this); let a = ty(0, 6.28), d = ty(14, 70), o = this.out(this.listener.x + Math.sin(a) * d, this.listener.z + Math.cos(a) * d, 95, 0.5), k = Math.floor(ty(0, 4));
    if (k === 0) [0, 0.2, 0.34, 0.62, 0.8].forEach((t, i) => this.tone(o, { t, f: i === 1 ? 560 : 500, f2: 470, dur: i === 1 ? 0.13 : 0.16, v: 0.2 }));
    else if (k === 1) for (let i = 0; i < 9; i++) this.tone(o, { t: i * 0.19, f: 900 + i * 45, f2: 700 + i * 40, dur: 0.12, v: 0.13, type: `triangle` });
    else if (k === 2) for (let i = 0; i < 7; i++) this.tone(o, { t: i * 0.16, f: 1500 - i * 40, f2: 900, dur: 0.1, v: 0.11, type: `sawtooth`, form: 1700 });
    else [0, 0.5, 1].forEach((t) => this.tone(o, { t, f: 2700, f2: 2100, f3: 2500, dur: 0.32, v: 0.12 }));
  };
}

// ----- Young animals travel with their herds -----
var YOUNG = { impala: `Lamb`, kudu: `Calf`, nyala: `Lamb`, sable: `Calf`, gnu: `Calf`, zebra: `Foal`, waterbuck: `Calf`, eland: `Calf`, warthog: `Piglet`, buffalo: `Calf` };
var addYoung = (h, list, sp) => { if (!h.w.region.safari || !YOUNG[sp] || list.length < 3 || !list.some((g) => g.sex === `f`)) return list; let n = h.r.chance(0.6) ? 1 + +(list.length > 4) : 0; for (let i = 0; i < n; i++) list.push(l4(sp, h.r.int(1, 2e9), { sex: h.r.chance(0.5) ? `m` : `f`, age: h.r.range(0.25, 0.6) })); return list; };

// ----- Missions, opened one after another -----
Object.assign(E2, { greyking: { name: `The Grey King`, species: `kudu`, seed: 60133, sex: `m`, force: { quality: 1.3, age: 9.5 } } });
{
  let sf = (id, after, o) => { T2[id] = { region: `bushveld`, level: 6, after, ...o }; }, take = (species, text, o = {}) => ({ type: `harvest`, species, count: 1, text, ...o });
  sf(`sf_impala`, null, { name: `First tracks`, brief: `Themba wants to see how you walk. One impala ram, taken properly, off the sticks.`, difficulty: 1, start: 6.6, weather: `clear`, goals: [take(`impala`, `Harvest an impala ram`, { sex: `m` })], pay: 700, xp: 420 });
  sf(`sf_warthog`, `sf_impala`, { name: `Tails up`, brief: `Warthogs come to the pans in the heat of the day. Get in close and take an old boar.`, difficulty: 2, start: 10, weather: `clear`, goals: [take(`warthog`, `Harvest a warthog boar`, { sex: `m` })], pay: 850, xp: 480 });
  sf(`sf_plains`, `sf_warthog`, { name: `Black and white`, brief: `Zebra and wildebeest graze together in the open. One of each. They are tougher than they look.`, difficulty: 3, start: 7, goals: [take(`zebra`, `Harvest a zebra`), take(`gnu`, `Harvest a blue wildebeest`)], pay: 1500, xp: 820 });
  sf(`sf_dogs`, `sf_plains`, { name: `Painted wolves`, brief: `A wild dog pack is on the concession, and there are few left anywhere. Researchers need a clear picture. No shooting.`, difficulty: 3, start: 7.2, weather: `clear`, goals: [{ type: `photo`, species: `painted`, count: 1, min: 45, text: `Photograph a wild dog, 45 or better` }], pay: 1700, xp: 900 });
  sf(`sf_kudu`, `sf_dogs`, { name: `Grey ghost`, brief: `Kudu bulls stand still and let you walk past. Follow the spoor into the thick stuff and look for a horn tip.`, difficulty: 4, start: 6.4, goals: [take(`kudu`, `Harvest a kudu bull`, { sex: `m` })], pay: 2100, xp: 1100 });
  sf(`sf_three`, `sf_kudu`, { name: `Three before dark`, brief: `Three different animals in one day. Plan it with Themba and do not waste the morning.`, difficulty: 4, start: 6, goals: [{ type: `distinct`, count: 3, text: `Harvest 3 different species` }], pay: 2600, xp: 1400 });
  sf(`sf_rhino`, `sf_three`, { name: `Hook-lipped`, brief: `A black rhino lives in the thickest thorn here. Its horn notches must be photographed for the records. It hears everything, and it charges.`, difficulty: 4, start: 7, weather: `clear`, goals: [{ type: `photo`, species: `rhino`, count: 1, min: 45, text: `Photograph the black rhino, 45 or better` }], pay: 2900, xp: 1500 });
  sf(`sf_nyala`, `sf_rhino`, { name: `Not a sound`, brief: `Nyala live along the riverbed. If one of them runs from you, it is over.`, difficulty: 5, level: 7, start: 6.6, noAlert: !0, quiet: `nyala`, goals: [take(`nyala`, `Harvest a nyala bull, spook none`, { sex: `m` })], pay: 3200, xp: 1700 });
  sf(`sf_sable`, `sf_nyala`, { name: `Black bull`, brief: `A sable bull, jet black, with horns past his shoulders. Take a good one and leave the young ones.`, difficulty: 4, level: 7, start: 16.2, goals: [take(`sable`, `Harvest a sable bull rated 40 or higher`, { sex: `m`, minRating: 40 })], pay: 3800, xp: 1900 });
  sf(`sf_long`, `sf_sable`, { name: `Across the pan`, brief: `No cover and a long shot. Loaner .308 with a 4-16x scope. Riaan will not let you shoot closer than 200 yards.`, difficulty: 5, level: 7, start: 7, weather: `clear`, lend: `bolt308`, lendScope: `scope416`, goals: [{ type: `harvest`, any: [`gnu`, `zebra`, `waterbuck`, `impala`], minDist: 200, count: 1, weapon: `rifle`, text: `Harvest plains game past 200 yards` }], pay: 4200, xp: 2100 });
  sf(`sf_buffalo`, `sf_long`, { name: `Black death`, brief: `An old buffalo bull. Loaner .375. Low through the shoulder, then keep shooting until he is down. If he comes, stand your ground.`, difficulty: 5, level: 8, start: 6.8, lend: `r375`, goals: [take(`buffalo`, `Harvest a buffalo bull`, { sex: `m` })], pay: 7e3, xp: 3400 });
  sf(`sf_king`, `sf_buffalo`, { name: `The Grey King`, brief: `Themba has followed one kudu for six seasons and seen him twice. Nobody has had a shot.`, difficulty: 5, level: 8, start: 6.2, weather: `fog`, legend: `greyking`, goals: [take(`kudu`, `Find and harvest The Grey King`, { legend: `greyking` })], pay: 9e3, xp: 5200 });
}

// ----- Open safari truck -----
var truckSeats = { D: [-0.36, 0.36, 0.12], R: [0.36, 0.36, 0.12], T: [0.34, 0.78, -1.02] };
var truckBody = (paint = 0x6c6a4a) => {
  let b = new p0(), g = $(paint), g2 = $(paint).map((e) => e * 0.66), dk = $(0x23241f), seat = $(0x6a5238), lamp = $(0xf6efd2), st = $(0x8d8a78), two = (f) => { f(1); f(-1); };
  b.box([0, 0.62, 0], [1.5, 0.14, 4], dk); b.box([0, 0.98, 1.36], [1.36, 0.5, 1.22], g); b.box([0, 1.245, 1.34], [1.2, 0.05, 1.1], g2); b.box([0, 0.96, 1.99], [1.1, 0.34, 0.05], dk); b.box([0, 0.66, 2.1], [1.72, 0.16, 0.12], st);
  b.box([0, 0.78, -0.02], [1.56, 0.22, 1.5], g); b.box([0, 0.86, -1.35], [1.62, 0.36, 1.35], g); b.box([0, 1.12, 0.74], [1.44, 0.26, 0.1], dk);
  two((k) => { b.box([0.52 * k, 1.02, 2.0], [0.24, 0.24, 0.06], lamp); b.box([0.8 * k, 1.02, 1.32], [0.3, 0.1, 1.15], g2); b.box([0.8 * k, 1.02, -1.25], [0.3, 0.1, 1.2], g2); b.box([0.36 * k, 0.98, 0.1], [0.58, 0.2, 0.52], seat); b.box([0.36 * k, 1.3, -0.17], [0.56, 0.5, 0.12], seat, 0, [-0.12, 0, 0]);
    b.box([0.76 * k, 1.08, -0.62], [0.07, 0.2, 0.5], g2); dv(b, [0.68 * k, 1.2, 0.78], [0.66 * k, 1.72, 0.66], 0.022, dk); dv(b, [0.76 * k, 1.08, -0.68], [0.76 * k, 1.92, -0.68], 0.028, dk); dv(b, [0.76 * k, 1.08, -1.98], [0.76 * k, 1.62, -1.98], 0.028, dk); dv(b, [0.76 * k, 1.9, -0.68], [0.76 * k, 1.62, -1.98], 0.026, dk); b.box([0.66 * k, 0.9, -2.04], [0.12, 0.16, 0.04], [0.7, 0.08, 0.06]); });
  dv(b, [-0.66, 1.72, 0.66], [0.66, 1.72, 0.66], 0.022, dk); dv(b, [-0.76, 1.92, -0.68], [0.76, 1.92, -0.68], 0.028, dk); b.box([0, 1.4, -1.02], [1.4, 0.18, 0.5], seat); b.box([0, 1.7, -1.3], [1.4, 0.46, 0.1], seat, 0, [-0.12, 0, 0]); b.box([0, 1.2, -1.05], [1.3, 0.3, 0.4], g2);
  b.tube([{ p: [-0.36, 1.32, 0.56], rx: 0.2 }, { p: [-0.36, 1.345, 0.54], rx: 0.2 }], { radial: 12, sub: 1, color: () => dk, ref: [1, 0, 0] }); b.tube([{ p: [0, 1.28, 1.2], rx: 0.36 }, { p: [0, 1.45, 1.2], rx: 0.36 }], { radial: 14, sub: 1, color: () => [0.1, 0.1, 0.1] });
  return b;
};

// ----- Field guide with animals you can look at, medals and photographs -----
var MEDAL = [`#a9713f`, `#9aa3a0`, `#c79a2f`, `#5aa7c0`, `#e8560f`];
Object.assign(o6.prototype, {
  do_guide(sp) {
    let g = this.g, e = g.save, R = g.world.region, list = R.species, cur = list.includes(sp) ? sp : list.includes(this.gsp) ? this.gsp : list[0], S = gv[cur], top = this.el.querySelector(`.list`)?.scrollTop || 0, male = this.gsx !== `f`; this.gsp = cur;
    let seed = 11; for (let i = 1; i < 60; i++) { let c = l4(cur, i, { sex: male ? `m` : `f` }); if (c.age > 6 && c.rating > (male ? 55 : 10) && !c.rare) { seed = i; break; } } g.showcase({ species: cur, seed, sex: male ? `m` : `f` });
    let mine = e.journal.filter((j) => j.species === cur), best = mine.reduce((m, j) => Math.max(m, j.rating), -1), ph = e.photos?.find((p) => p.species === cur), medal = (r) => { let i = o4.findLastIndex((q) => r >= q[1]); return `<i class="med" style="background:${MEDAL[i]}"></i>${o4[i][0]}`; };
    this.show(`journal`, `<section class="sheet side">${i6(`Field guide`)}<div class="plaque"><h3>${S.name}</h3><div class="row"><div class="seg"><button data-do="gsex:m" aria-pressed="${male}">Male</button><button data-do="gsex:f" aria-pressed="${!male}">Female</button></div>${S.photo ? `<b class="bad">Protected, camera only</b>` : best >= 0 ? `<b>${medal(best)}, ${mine.length} tagged</b>` : `<span class="muted">Not tagged yet</span>`}</div></div><div class="list body stack">${ph ? `<img class="ph" alt="Your best photograph of a ${S.short.toLowerCase()}" src="${ph.src}"><p class="muted">Your best photograph, ${ph.s} of 100, ${n6(ph.date)}</p>` : ``}<p>${S.tip}</p><dl class="facts">${[[`Found`, S.where || Object.keys(Tv).filter((q) => q !== `ranch` && Tv[q].species?.includes(cur)).map((q) => Tv[q].tab || Tv[q].name).join(`, `) || `Private ranches`], [`Weight`, `${S.weight[male ? `m` : `f`][0]} lb`], [`Sees`, `${Math.round(S.senses.sight * p4)} yd`], [`Hears`, S.senses.hearing > 105 ? `Very well` : S.senses.hearing > 85 ? `Well` : `Fairly`], [`Smells`, S.senses.smell ? `${Math.round(S.senses.smell * p4)} yd` : `Hardly at all`], ...(S.minPower && !S.photo ? [[`Enough gun`, S.minPower > 2 ? `.375 or bigger` : S.minPower > 1.1 ? `.300 or bigger` : `.243 or bigger`]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(``)}</dl><div>${list.map((k) => { let b = e.journal.filter((j) => j.species === k).reduce((m, j) => Math.max(m, j.rating), -1), p = e.photos?.find((q) => q.species === k); return `<button class="entry ${k === cur ? `sel` : ``}" data-do="guide:${k}"><b>${gv[k].name}</b><span class="tier">${b >= 0 ? medal(b) : p ? `Photo ${p.s}` : ``}</span></button>`; }).join(``)}</div></div></section>`);
    sp && top && (this.el.querySelector(`.list`).scrollTop = 0);
  },
  do_gsex(x) { this.gsx = x; this.do_guide(this.gsp); },
});

// Every herd has a male, and a mission always has an animal somewhere that can finish it.
{
  let P = u3.prototype, herdOf = P.herdOf, restock = P.restock, fits = (g, q) => (!q.sex || g.sex === q.sex) && (!q.minRating || g.rating >= q.minRating);
  P.fitting = function (sp, q) { for (let i = 0; i < 300; i++) { let g = l4(sp, this.r.int(1, 2e9), { sex: q.sex || `m` }); if (fits(g, q) && g.age > 1) return g; } return this.roll(sp, q.sex || `m`); };
  P.herdOf = function (sp, n) {
    let list = herdOf.call(this, sp, n); if (!this.w.region.safari && this.w.region.flood === void 0 && this.run.id !== `client`) return list;
    list.length > 1 && !list.some((g) => g.sex === `m`) && (list[0] = this.roll(sp, `m`)); let q = this.m.goals.find((g) => g.species === sp && (g.sex || g.minRating) && !g.legend); q && !list.some((g) => fits(g, q)) && (list[0] = this.fitting(sp, q)); return list;
  };
  P.restock = function (dt) {
    let due = (this.stockT ?? 60) - dt <= 0; restock.call(this, dt); if (!due || (!this.w.region.safari && this.w.region.flood === void 0 && this.run.id !== `client`) || this.run.failed) return;
    for (let q of this.run.goals) { if (!q.species || q.legend || q.n >= q.count || this.w.animals.some((a) => !a.dead && !a.gone && a.g.species === q.species && fits(a.g, q))) continue; let p = this.p.pos; for (let k = 0; k < 14; k++) { let [x, z] = this.spot(q.species, 60, 600); if (Math.hypot(x - p.x, z - p.z) > 170) { this.addHerd(q.species, x, z, this.herdOf(q.species, k)); break; } } }
  };
}
