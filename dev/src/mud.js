// ===== Wet ground: mud that slows, slides and traps vehicles, soft sand, rough slopes, a winch, a rack and better suspension =====
// w.wet runs from 0 (dry) to 1 (soaked). The ground shader and the wheels read the same pattern, so mud is where it looks muddy.
var mudPattern = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.13 + Math.sin(z * 0.09) * 2) + 0.25 * Math.sin(z * 0.15 + Math.sin(x * 0.07 + 2) * 2);
var WEIGH = { atv: 0.55, utv: 1, utv2: 1.15, truck: 1.7, safari: 1.6 };
Object.assign(VUP, {
  tires: { name: `Mud tires`, price: 600, desc: `20% faster off the road, and mud and sand hold you back half as much.` },
  shocks: { name: `Long-travel suspension`, price: 550, desc: `Keeps its speed on rough and steep ground.` },
  winch: { name: `Winch`, price: 450, desc: `Pulls you out when you are stuck in mud.` },
  rack: { name: `Cargo rack`, price: 380, desc: `Carry four more supplies. Harvests pay 5% more.` },
});
{ let was = truckPay; truckPay = function (s, pay) { let p = was(s, pay); if (!Tv[s.region]?.safari && garageOf(s).up.includes(`rack`)) p.money = Math.round(p.money * 1.05); return p; }; }
{ let was = vehBody; vehBody = (g, stock) => {
  let b = was(g, stock), md = $(0x3a3e42), dk = $(0x1f2225), T = { utv: [1.24, 0.98, 1.99, -0.15, 1.5, 0.5], utv2: [1.24, 0.98, 1.99, -0.15, 1.72, 0.55], atv: [0.7, 0.5, 0.86, -0.62, 0.98, 0.5], truck: [1.5, 1.5, 1.5, -1.45, 2.42, 0.55], safari: [1.5, 1, 1.15, 0.95, 2.12, 0.62] }[g.k];
  if (g.up.includes(`rack`)) { let [w, l, y, z] = T; for (let s of [-1, 1]) { dv(b, [(s * w) / 2, y + 0.16, z - l / 2], [(s * w) / 2, y + 0.16, z + l / 2], 0.02, md); dv(b, [-w / 2, y + 0.16, z + (s * l) / 2], [w / 2, y + 0.16, z + (s * l) / 2], 0.02, md); for (let k of [-1, 1]) dv(b, [(s * w) / 2, y - 0.02, z + (k * l) / 2], [(s * w) / 2, y + 0.16, z + (k * l) / 2], 0.02, md); } for (let i = -2; i < 3; i++) dv(b, [(i * w) / 5, y + 0.05, z - l / 2], [(i * w) / 5, y + 0.05, z + l / 2], 0.014, md); b.box([-w * 0.2, y + 0.17, z], [w * 0.42, 0.24, l * 0.6], $(0x5a6148)); b.box([w * 0.26, y + 0.14, z], [w * 0.3, 0.18, l * 0.45], $(0x7a5a34)); }
  if (g.up.includes(`winch`)) { let z = T[4], y = T[5]; b.box([0, y, z], [0.46, 0.14, 0.14], dk); b.tube([{ p: [-0.13, y, z + 0.02], rx: 0.085 }, { p: [0.13, y, z + 0.02], rx: 0.085 }], { radial: 10, sub: 1, color: () => [0.62, 0.63, 0.65], ref: [0, 1, 0] }); b.box([0, y - 0.02, z + 0.12], [0.08, 0.1, 0.05], $(0xb5371f)); }
  return b;
}; }
// How soft the ground is under a wheel. 0 is firm, 1 is a bog.
function softAt(w, x, z, y) {
  let T = w.terrain, wet = w.wet || 0; if (w.bridges?.length && w.onBridge(x, z, y ?? T.heightAt(x, z))) return { k: 0 }; let depth = T.waterDepth(x, z); if (depth > 0.12) return { k: 0 };
  let dry = T.region.creek?.dry, cd = T.flood === null ? T.creekDist(x, z) : 99; if (dry && cd < 5) return { k: 0.5 * (1 - wet * 0.5), sand: 1 };
  let bank = T.flood !== null ? 1 - X((T.heightAt(x, z) - T.flood) / 0.3) : !dry && cd < 9 ? 1 - X((cd - 5) / 4) : 0; if (T.flood === null) for (let p of T.ponds) { let d = Math.hypot(x - p.x, z - p.z) / p.r; d < 1.3 && (bank = Math.max(bank, 1 - X((d - 0.9) / 0.35))); }
  let own = T.region.ranch, worn = own ? 1 - (own.rw ?? 1) : 0; if (own && T.roadDist(x, z) < 2.2) return { k: X(wet * (0.14 + 0.42 * worn) + Math.max(0, worn - 0.35) * 0.24) }; // a graded road sheds rain, one nobody grades washes out
  let bare = 1 - Q(0.12, 0.7, w.veg.densityAt(x, z) ), spot = Q(0.36, 0.62, mudPattern(x, z)); return { k: X(Math.max(bank * (0.25 + wet * 0.55), wet * spot * (0.35 + 0.6 * bare))) };
}
{
  let S = SideBySide.prototype, dr = S.drive; S.drive = function (dt, input, steady) {
    let w = this.w, p = this.pos, U_ = this.up || [], V = this.V || VEH.utv, k = Object.keys(VEH).find((e) => VEH[e] === V), wt = this.seats ? 1.6 : WEIGH[k] || 1, half = U_.includes(`tires`) ? 0.5 : 1; if ((this.softT = (this.softT || 0) - dt) < 0) { this.softT = 0.1; this.soft = softAt(w, p.x, p.z, p.y); let n = w.terrain.normalAt(p.x, p.z).y; this.rough = X((0.95 - n) * 5) * (U_.includes(`shocks`) ? 0.35 : 1); }
    let soft = this.soft, sink = (this.sink = o0(this.sink || 0, soft.k * (0.5 + 0.3 * wt) * half, 6, dt)), gas = steady ? 0 : input.my, v0 = this.v;
    if (this.stuck) {
      // Going forward and back in turns works it loose. Holding the gas does too, slowly. A winch is quickest.
      let dir = gas > 0.3 ? 1 : gas < -0.3 ? -1 : 0; this.winding ? (this.free += dt / 2.6) : dir && ((this.free += dt * 0.085), dir !== this.rockD && this.rockT > 0.25 && ((this.free += this.rockD ? 0.3 : 0), (this.rockT = 0)), (this.rockD = dir)); this.rockT = (this.rockT || 0) + dt;
      this.v = 0; let ox = p.x, oz = p.z; dr.call(this, dt, { my: 0, mx: steady ? 0 : input.mx }, steady); this.v = 0; this.spin += dir * dt * 13; dir && this.spatter(dt, 1.1); let sway = Math.sin(w.time * 5) * 0.012 * Math.abs(dir); p.x = ox + Math.sin(this.yaw) * sway; p.z = oz + Math.cos(this.yaw) * sway;
      if (this.free >= 1) { this.stuck = !1; this.freed = 5; this.v = (this.winding ? 1 : dir || 1) * 3; this.sink = 0; this.winding = !1; this.out = 1; } return;
    }
    this.freed = Math.max(0, (this.freed || 0) - dt); let hold = this.freed > 0 ? sink * 0.4 : sink;
    // Tires break loose sideways in a turn
    let slide = soft.sand ? 0 : X(hold * 1.5) * (1 - Math.min(0.6, wt * 0.18)), side = this.v * Math.tan(this.steer) * slide * 0.9; this.slip = o0(this.slip || 0, side, 3, dt); if (Math.abs(this.slip) > 0.02 && !steady) { let x = p.x + Math.cos(this.yaw) * this.slip * dt, z = p.z - Math.sin(this.yaw) * this.slip * dt; w.wetAt(x, z, p.y) < V.wade && ((p.x = x), (p.z = z)); }
    let r = dr.call(this, dt, input, steady), cap = V.top[1] * (1 - 0.8 * hold) * (1 - 0.45 * this.rough), v = Math.abs(this.v); (hold > 0.05 || this.rough > 0.1) && v > cap && (this.v = o0(this.v, Math.sign(this.v) * cap, 2.4, dt)); hold > 0.2 && gas > 0.1 && this.v > v0 && (this.v = v0 + (this.v - v0) * (1 - hold * 0.6));
    if (hold > 0.1 && v > 1.2 && !soft.sand) this.spatter(dt, hold + v * 0.05); else if (soft.sand && v > 2) (this.dustT -= dt); let deepW = w.wetAt(p.x, p.z, p.y); if (deepW > 0.25 || w.sky.w.rain > 0.6) this.muddy = Math.max(0, (this.muddy || 0) - dt * (deepW > 0.25 ? 0.25 : 0.02)); this.paintMud();
    // Slow down too much in deep mud and it sinks
    if (hold > 0.62 && !soft.sand && Math.abs(this.v) < 1.7 && Math.abs(gas) > 0.25) { if ((this.bogT = (this.bogT || 0) + dt) > 1.15) { this.bogT = 0; this.stuck = !0; this.free = 0; this.rockD = 0; this.rockT = 0; this.v = 0; this.bogged = 1; } } else this.bogT = 0; return r;
  };
  S.spatter = function (dt, k) { this.muddy = X((this.muddy || 0) + dt * 0.05 * k); if ((this.mudT = (this.mudT || 0) - dt) > 0) return; this.mudT = 0.09; let A = this.w.audio; if (A?.ctx?.state === `running` && (this.squelch = (this.squelch || 0) + 1) % 3 === 0) A.burst(A.out(this.pos.x, this.pos.z, 60, 0.35), { f: 260 + Math.random() * 200, f2: 110, dur: 0.12, v: 0.5, type: `lowpass`, a: 0.02 }); let p = this.pos, s = Math.sin(this.yaw), c = Math.cos(this.yaw); for (let q of [-0.62, 0.62]) this.w.fx.puff(p.x - s * 1.1 + c * q, p.y + 0.15, p.z - c * 1.1 - s * q, { n: Math.round(1 + k), color: [0.24, 0.17, 0.11], size: 0.1 + 0.05 * k, up: 1.1 + k, spread: 0.4, life: 0.55, a: 0.6, grow: 0.7 }); };
  S.paintMud = function () { let k = Math.round((this.muddy || 0) * 20) / 20; if (this.mudK === k) return; this.mudK = k; let m = this.body.material; this.clean0 ||= m.color.clone(); m.color.copy(this.clean0).lerp(new K(0.42, 0.32, 0.23), k * 0.72); };
}
{
  // Rain soaks the ground in a few minutes, and sun and wind dry it again
  let W = wv.prototype, R = W.render; W.render = function (dt, ...a) { if (dt > 0) { let s = this.sky, rain = s.w.rain, melt = SEAU.uSnow.value * 0.12 * X(s.daylight), dry = (0.35 + 0.65 * X(s.daylight)) * (SEA.p > 5 ? 1.5 : 1) / 620; this.wet = X((this.wet || 0) + dt * (rain > 0.05 ? (rain * (1 - (this.wet || 0) * 0.5)) / 190 : (melt / 300) - dry)); SEAU.uMud.value = Q(0.12, 0.65, this.wet); } return R.call(this, dt, ...a); };
  let P = u3.prototype, pop = P.populate, slept = P.slept, upd = P.update, inter = P.interact;
  P.populate = function (o) { let w = this.w, id = w.sky.weatherId; w.wet = Math.min(0.75, (SEA.af ? [0, 0.12, 0.3, 0.38, 0.18, 0.05, 0, 0] : [0.05, 0.08, 0.12, 0.1, 0.3, 0.18, 0, 0])[SEA.p] + ({ drizzle: 0.2, rain: 0.35, storm: 0.45, snow: 0.05, mist: 0.05 }[id] || 0)); return pop.call(this, o); };
  P.slept = function (hrs) { slept.call(this, hrs); let w = this.w; w.wet = X((w.wet || 0) * Math.exp(-hrs / 9) + ({ drizzle: 0.2, rain: 0.4, storm: 0.5 }[w.sky.weatherId] || 0)); };
  P.update = function (dt) {
    let r = upd.call(this, dt), c = this.car; if (c?.bogged) { c.bogged = 0; this.hud.toast(c.up.includes(`winch`) ? `Stuck in the mud. Use the winch, or rock it forward and back.` : `Stuck in the mud. Rock it: forward, then back, then forward.`, `bad`); this.save.tipBog || ((this.save.tipBog = !0), setTimeout(() => l6.hunt === this && this.hud.toast(`Keep your speed up in mud, and it will not grab you.`, `sign`), 6500)); } if (c?.out) { c.out = 0; this.hud.toast(`You are free.`, `good`); } return r;
  };
  P.interact = function () { let r = inter.call(this), c = this.p.ride; if (c?.stuck && c === this.car && !c.winding && c.up.includes(`winch`)) this.action = { text: `Use the winch`, f: () => { c.winding = !0; this.w.audio?.ui(`note`); }, big: !0 }; return r; };
}
l6.softAt = softAt;
