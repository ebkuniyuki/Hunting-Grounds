// ===== Reading blood: what a hit looks like on the ground, rain that washes it out, where a hurt animal goes, and pay for finding it =====
var BLOOD = {
  vital: { n: `Lungs or heart`, c: new K(0xb5262f), look: `Bright pink, with tiny bubbles in it`, tell: `That is lung blood. It will be down close by.`, do: `Follow it. It will not go far.`, hex: `#c63a44`, k: 1 },
  body: { n: `Shoulder or back`, c: new K(0x7e0f0f), look: `Deep red and steady`, tell: `A solid hit, but it missed the lungs. Give it a few minutes, then go slowly.`, do: `Wait a few minutes, then follow quietly with a round ready.`, hex: `#8c1616`, k: 1.5 },
  gut: { n: `Gut`, c: new K(0x4a1c10), look: `Dark and thin, with bits of food in it`, tell: `A gut shot. Wait before you follow, or you will push it.`, do: `Give it time to lie down. Walk up on it too soon and it runs again, with less blood to follow.`, hex: `#54301c`, k: 2.8 },
  leg: { n: `Leg`, c: new K(0x9c1a12), look: `Bright drops, far apart, all on one side`, tell: `Only a leg wound. It can go a long way, and you need another shot.`, do: `Stay behind it and look ahead. It will stop bleeding and carry on.`, hex: `#a8241a`, k: 2.2 },
};
var worstHit = (a) => [`vital`, `body`, `gut`, `leg`].find((k) => (a.hitZones || []).some((z) => (z === `head` || z === `neck` ? `vital` : z) === k)) || `body`;
var dripBlood, dripGap, DRYBLOOD = new K(0x32110b), GOES = { water: `the water`, cover: `thick cover`, bed: `the place where it lies up` };
{
  // One drop, or a pool where it stood or lay. Nothing shows in water.
  let S = Sv.prototype, ex = S.examine;
  dripBlood = (a, pool) => {
    let w = a.w, T = w.terrain, r = a.r, x = a.pos.x + r.range(-0.3, 0.3), z = a.pos.z + r.range(-0.3, 0.3); if (T.waterDepth(x, z) > 0.1) return; let e = w.tracks.add(`blood`, a, x, z, r.range(0, 6.28), w.time);
    e.zone = worstHit(a); e.go = a.yaw; e.k = pool ? 2.7 : r.range(0.75, 1.2) * (e.zone === `gut` ? 0.85 : 1); pool && (e.pool = 1);
  };
  dripGap = (a) => BLOOD[worstHit(a)].k * (1 + Math.min(1.5, (a.w.time - (a.hurtT ?? a.w.time)) * 0.018)) * (a.pushed ? 1.4 : 1);
  // How much of a mark is left. Rain takes blood away and blurs prints; w.tracks.wet adds up the rain that has fallen.
  S.left = function (e) { let d = (this.wet || 0) - (e.w0 || 0); return e.type === `blood` ? X(1 - d / 200) : X(1 - d / 240, 0.3); };
  S.bloodTint = function (e, now, out) { let k = X((now - e.time - 25) / 260) * 0.75; return out.copy((BLOOD[e.zone] || BLOOD.body).c).lerp(DRYBLOOD, k); };
  S.examine = function (e, t) {
    let r = ex.call(this, e, t); if (e.type !== `blood`) { this.left(e) < 0.7 && (r.text = `Blurred by the rain. ` + r.text); return r; }
    let a = e.a, B = BLOOD[e.zone] || BLOOD.body, n = (a.readN = (a.readN || 0) + 1), m = (t - e.time) * 0.4, dir = l3(Math.sin(e.go ?? a.yaw), Math.cos(e.go ?? a.yaw)), wet = this.left(e) < 0.75, moved = Math.hypot(a.pos.x - e.x, a.pos.z - e.z) > 6;
    let age = wet ? `The rain is washing it out` : m < 2 ? `Still wet` : m < 7 ? `Starting to dry` : `Dry at the edges`; r.dir = e.go ?? a.yaw;
    if (n === 1 || a.readZ !== e.zone) { a.readZ = e.zone; r.text = `${B.look}. ${B.tell}${wet ? ` ${age}, so do not wait long.` : ` It went ${dir}.`}`; }
    else if (e.pool && moved) r.text = `It stopped here and bled, then went on ${dir}. ${age}.`;
    else r.text = `${age}, heading ${dir}.${a.heads && n > 2 && !a.toldGo ? ((a.toldGo = 1), ` It is making for ${GOES[a.heads]}.`) : a.pushed && !a.toldPush ? ((a.toldPush = 1), ` It is moving again and bleeding less.`) : ``}`;
    return r;
  };
  // A hurt animal goes somewhere: gut-shot ones to water, others to thick cover or to where they lie up
  let P = C2.prototype, hit = P.hit, goal = (a, from, kind) => {
    let T = a.w.terrain, G = groundOf(T), away = Math.atan2(a.pos.x - from.x, a.pos.z - from.z), L = [];
    if (kind === `water`) { for (let p of G.shal) L.push([p[0], p[1], 0.5]); for (let p of G.creek) L.push([p[0], p[1], 0.5]); if (T.flood === null) for (let p of T.ponds) L.push([p.x, p.z, 0.6]); }
    else if (kind === `bed`) for (let p of a.herd.den?.bed || []) L.push([p.x, p.z, 0.7]); else for (let p of G.pts) { let k = Math.max(p.wd, p.br * 0.9); k > 0.35 && L.push([p.x, p.z, k]); }
    let best = null; for (let [x, z, k] of L) { let dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz), t = Math.abs(s0(away, Math.atan2(dx, dz))); if (d < 55 || d > 230 || t > 1.35) continue; let s = k - t * 0.3 - Math.abs(d - 130) / 220; (!best || s > best.s) && (best = { s, x, z }); } return best && [best.x, best.z];
  };
  P.hit = function (zone, pow, from) {
    let r = hit.call(this, zone, pow, from); if (this.dead || this.state !== `wounded`) return r; this.hurtT ??= this.w.time; this.laid = 0; if (this.S.swim || this.S.bird || !this.target || !from) return r;
    for (let k of { gut: [`water`, `cover`], leg: [`bed`, `cover`], body: [`cover`, `bed`] }[worstHit(this)] || [`cover`]) { let g = goal(this, from, k); if (g) { this.target = g; this.heads = k; break; } } return r;
  };
}
// ----- Pay for a trail followed to its end. XP and reputation only, like the other marks of a good hunt. -----
{ let was = m4; m4 = (e, t, n) => { let r = was(e, t, n), y = t.trail || 0; if (!r.xp || y < 60) return r; let k = y >= 250 ? 35 : y >= 140 ? 25 : 15; r.xp = Math.round(r.xp * (1 + k / 100)); r.rep += y >= 140 ? 2 : 1; r.bonus = [...r.bonus, [`Trailed it ${y} yards`, k]]; return r; }; }
{
  let P = u3.prototype, upd = P.update, land = P.land, hv = P.harvest, blood = SafariGuide.prototype.do_blood, rainy = (w) => w.sky.w.rain + (w.sky.weatherId === `snow` ? 0.35 : 0);
  P.land = function (b, t) { let a = t.animal; a && !a.dead && (a.hitAt ||= [a.pos.x, a.pos.z]); return land.call(this, b, t); };
  P.update = function (dt) {
    let w = this.w, t0 = w.time, r = upd.call(this, dt), R = rainy(w), d = w.time - t0; w.tracks.wet = (w.tracks.wet || 0) + R * d; if ((this.trT = (this.trT || 0) - d) > 0) return r; this.trT = 0.4;
    let a = w.tracks.trail; if (!a || !a.wounded || a.dead || a.gone || this.ended) return r;
    a.pushed && a.pushed !== a.pushSaid && ((a.pushSaid = a.pushed), a.dist < 90 && !this.guide && this.note(`pushed`, `It heard you coming and got up again. Hang back and give it time.`, 20, `bad`));
    R > 0.2 && !a.rainSaid && a.readN && ((a.rainSaid = 1), this.guide || this.note(`washing`, `Rain washes blood away. Do not leave this trail too long.`, 60, `sign`)); return r;
  };
  P.harvest = function (a) {
    let I = a.info, at = a.hitAt; if (I && at && (a.readN || (this.guide && !a.seenFall))) { let y = Math.round(Math.hypot(a.pos.x - at[0], a.pos.z - at[1]) * p4); if (y >= 60) { I.trail = y; let s = this.save.stats; s.trails = (s.trails || 0) + 1; s.trailBest = Math.max(s.trailBest || 0, y); } }
    let r = hv.call(this, a), e = this.haul[this.haul.length - 1]; if (e && e.g.seed === a.g.seed && I?.trail) { e.trail = I.trail; this.game.persist(); } return r;
  };
  SafariGuide.prototype.do_blood = function (dt, beat) { let a = this.blood; if (beat && a && !a.dead && this.track && rainy(this.w) > 0.2 && !a.themRain) { a.themRain = 1; this.say(`Themba`, `The rain is taking the blood. I can still see it. Stay close.`, 60, !0); } return blood.call(this, dt, beat); };
}
