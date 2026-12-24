// ===== Holiday events on real dates, and one small goal for every season of the hunting year =====
Object.assign(JOBS, {
  any: { ev: `tag`, ok: () => !0, text: (j) => `Tag ${j.need} animals` },
  dusk: { ev: `tag`, ok: (j, e, h) => h.w.sky.hour > 18 || h.w.sky.hour < 6, text: () => `Tag an animal between 6 pm and 6 am`, note: `Start in the evening and stay out late, or bring a tent.` },
  buck: { ev: `tag`, ok: (j, e) => e.sex === `m` && e.rating >= j.min, text: (j) => `Tag a male animal rated ${j.min} or better` },
  velvet: { ev: `photo`, ok: (j, e, h, a) => !!a?.g.velvet, text: () => `Photograph a buck or bull in velvet` },
  young: { ev: `photo`, ok: (j, e, h, a) => a?.g.age < 1, text: () => `Photograph a young animal` },
});
var FESTS = {
  winter: { name: `Winter Gathering`, from: [12, 15], to: [1, 2], cam: `Winterberry`, c: [0x2f4a34, 0x9b2f2a, 0x1d2f23, 0xe4dcc4], f: [9, 8], goals: [[`sign`, { need: 8 }, 1], [`photos`, { need: 3, min: 50 }, 1.3], [`any`, { need: 3 }, 1.5]] },
  wild: { name: `Wildlife Week`, from: [3, 1], to: [3, 9], cam: `Painted Pack`, c: [0xb07a34, 0x2a211b, 0x5b4128, 0xe9dcc0], f: [6, 7], goals: [[`ident`, { need: 5 }, 1.1], [`act`, { w: `feed`, need: 5 }, 1.1], [`photos`, { need: 4, min: 50 }, 1.6]] },
  spring: { name: `Gobbler Days`, from: [3, 28], to: [4, 12], cam: `Dogwood`, c: [0x6f7f4e, 0xe6c9c6, 0x47543a, 0xf3ece2], f: [12, 9], goals: [[`take`, { sp: `turkey`, reg: `texas`, need: 1 }, 1.4], [`walk`, { need: 4 }, 1], [`young`, {}, 1.2]] },
  summer: { name: `Summer Fair`, from: [6, 28], to: [7, 7], cam: `Bandana`, c: [0x2b3f66, 0xa7332d, 0x1b2947, 0xeee5d0], f: [12, 12], goals: [[`clean`, { need: 3 }, 1.4], [`act`, { w: `drink`, need: 2 }, 1], [`trophy`, { min: 50 }, 1.4]] },
  hallow: { name: `Harvest Moon`, from: [10, 24], to: [11, 1], cam: `Pumpkin Patch`, c: [0x2a2420, 0xc7661f, 0x171311, 0xe59a3c], f: [8, 10], goals: [[`dusk`, {}, 1.4], [`sky`, { w: `fog` }, 1.1], [`take`, { sp: `hog`, reg: `texas`, need: 2 }, 1.3]] },
  thanks: { name: `Opening Week`, from: [11, 20], to: [11, 30], cam: `Fallen Oak`, c: [0x7b4a25, 0xb98a3c, 0x4a2d1a, 0xd9bd84], f: [15, 5], goals: [[`any`, { need: 4 }, 1.6], [`clean`, { need: 2 }, 1.2], [`trophy`, { min: 45 }, 1.3]] },
};
for (let k in FESTS) { let F = FESTS[k]; PRINTS[`f_` + k] = { name: F.cam, price: 0, gold: 1, fest: k, on: [], where: ``, c: F.c, f: F.f }; ay[`p_f_` + k] = { slot: `g_print`, name: `${F.cam} camo pattern`, price: 0, level: 1, print: `f_` + k, cosmetic: 1, desc: `Looks only. Earned at ${F.name}.` }; }
// Month names come from ranch.js
// Which event is on today. The developer panel can switch any of them on through l6.festPick.
function festNow(d = new Date()) {
  let pick = l6.festPick; if (pick === `off`) return null; if (FESTS[pick]) return { id: pick, F: FESTS[pick], key: `${pick}-test` };
  let md = (d.getMonth() + 1) * 100 + d.getDate(); for (let id in FESTS) { let F = FESTS[id], a = F.from[0] * 100 + F.from[1], b = F.to[0] * 100 + F.to[1]; if (a <= b ? md >= a && md <= b : md >= a || md <= b) return { id, F, key: id + (d.getFullYear() - (a > b && md <= b ? 1 : 0)) }; } return null;
}
// This event's goals, made once and kept in the save until the event ends
function festOf(s) {
  let N = festNow(); if (!N) return null; if (s.fest?.key !== N.key) { let base = 90 + Math.min(16, r4(s.xp)) * 14; s.fest = { key: N.key, id: N.id, done: !1, jobs: N.F.goals.map(([k, o, m]) => ({ id: `${N.key}:${k}`, k, need: 1, got: 0, ...o, pay: cashFor(base * m), xp: Math.round(base * m * 0.7), rep: 3, tag: N.F.name })) }; } return { ...N, f: s.fest };
}
{ let was = py; py = (e) => { let s = was(e), f = s?.fest; if (s && f && !(typeof f == `object` && FESTS[f.id] && typeof f.key == `string` && Array.isArray(f.jobs) && f.jobs.every((j) => j && JOBS[j.k] && j.need > 0 && j.pay >= 0 && (!j.sp || gv[j.sp]) && (!j.reg || Tv[j.reg])))) delete s.fest; if (s?.fest) for (let j of s.fest.jobs) { j.got = X(+j.got || 0, 0, j.need); j.pay = Math.min(+j.pay || 0, 2000); } return s; }; }
{ let was = liveJobs; liveJobs = (s) => { let E = festOf(s); return E ? [...was(s), ...E.f.jobs.filter((j) => !j.done)] : was(s); }; }
// ----- The season's own goal. It lasts one hunt, because the next hunt is a new part of the year. -----
var SEAGOAL_N = [[`buck`, { min: 40 }], [`buck`, { min: 50 }], [`sign`, { need: 5 }], [`act`, { w: `rest`, need: 3 }], [`take`, { sp: `turkey`, need: 1 }], [`young`, {}], [`velvet`, {}], [`act`, { w: `drink`, need: 2 }]];
var SEAGOAL_A = [[`act`, { w: `drink`, need: 3 }], [`young`, {}], [`photos`, { need: 4, min: 45 }], [`sign`, { need: 5 }], [`quiet`, {}], [`ident`, { need: 5 }], [`clean`, { need: 2 }], [`act`, { w: `drink`, need: 3 }]];
function seaGoal(h) {
  let R = h.w.region, reg = regionKey(R), lv = Math.min(16, r4(h.save.xp)), [k, o] = (SEA.af ? SEAGOAL_A : SEAGOAL_N)[SEA.p], pay = (80 + lv * 11) * 1.1, snap = h.run?.id === `snap`; if (R.ranch) return null;
  if ((o.sp && !Tv[reg].species.includes(o.sp)) || (snap && [`tag`, `end`, `sign`].includes(JOBS[k].ev))) [k, o] = [`photos`, { need: 3, min: 50 }]; return { id: `season`, k, need: 1, got: 0, ...o, pay: cashFor(pay), xp: Math.round(pay * 0.7), rep: 2, tag: `Season goal` };
}
function festDone(h) {
  let s = h.save, E = festOf(s); if (!E || E.f.done || E.f.jobs.some((j) => !j.done)) return; E.f.done = !0; let k = `p_f_` + E.id, had = s.owned.includes(k), pay = had ? 1200 : 400; had || s.owned.push(k); h.earn(pay, 200, 10); h.jobsDone.push({ text: `${E.F.name} finished${had ? `` : `, with the ${E.F.cam} camo pattern`}`, pay }); h.say2(`${E.F.name} finished: ${t6(pay)}${had ? `` : ` and the ${E.F.cam} camo pattern`}.`, !0);
}
// ----- Decorations at camp -----
var flagLine = (b, a, c, cols, lights) => { let n = 14, p = (t) => [Z(a[0], c[0], t), Z(a[1], c[1], t) - Math.sin(t * Math.PI) * 0.38, Z(a[2], c[2], t)]; for (let i = 0; i < n; i++) dv(b, p(i / n), p((i + 1) / n), 0.01, [0.25, 0.23, 0.2]); let yaw = Math.atan2(-(c[2] - a[2]), c[0] - a[0]); for (let i = 1; i < n; i++) { let q = p(i / n), col = cols[i % cols.length]; lights ? b.ball([q[0], q[1] - 0.07, q[2]], 0.055, col.map((v) => v * 3.2)) : (b.box([q[0], q[1] - 0.09, q[2]], [0.17, 0.16, 0.012], col, 0, [0, yaw, 0]), b.box([q[0], q[1] - 0.2, q[2]], [0.08, 0.08, 0.012], col, 0, [0, yaw, 0])); } };
function festMesh(id, hAt) {
  let b = new p0(), r = new n0(4), wood = $(0x5d4731), y = (x, z) => hAt(x, z), pole = (x, z, h) => (dv(b, [x, y(x, z) - 0.2, z], [x, y(x, z) + h, z], 0.045, wood), [x, y(x, z) + h - 0.05, z]), gold = $(0xe0b040), red = $(0xb52f28), white = $(0xeee5d0), blue = $(0x2f4f8a), org = $(0xd9701c), grn = $(0x3f6b34);
  let cols = { winter: [red, gold, $(0x4f9a4a), $(0x4a7fc0)], wild: [$(0xb07a34), white, $(0x5b4128)], spring: [$(0xe6a9b0), white, $(0x8fb06a)], summer: [red, white, blue], hallow: [org, gold], thanks: [$(0xb5532a), gold, $(0x7b4a25)] }[id], lit = id === `winter` || id === `hallow`, P1 = pole(-3.4, 0.4, 2.5), P2 = pole(0, -1.9, 2.7), P3 = pole(3.4, 0.4, 2.5); flagLine(b, P1, P2, cols, lit); flagLine(b, P2, P3, cols, lit);
  let pumpkin = (x, z, s, face) => { let g = y(x, z); for (let i = 0; i < 7; i++) { let a = i * 0.898; b.ball([x + Math.sin(a) * 0.13 * s, g + 0.2 * s, z + Math.cos(a) * 0.13 * s], 0.2 * s, org.map((v) => v * (0.9 + (i % 2) * 0.16))); } dv(b, [x, g + 0.36 * s, z], [x + 0.04 * s, g + 0.52 * s, z], 0.03 * s, grn); if (face) { let q = z + 0.33 * s, glow = [3.2, 1.7, 0.35]; for (let k of [-1, 1]) b.box([x + 0.1 * s * k, g + 0.27 * s, q - 0.02], [0.08 * s, 0.07 * s, 0.03], glow, 0, [0, 0, 0.6 * k]); b.box([x, g + 0.13 * s, q - 0.015], [0.24 * s, 0.05 * s, 0.03], glow); } }, bale = (x, z, a, up = 0) => { let g = y(x, z) + 0.21 + up; b.box([x, g, z], [0.95, 0.42, 0.5], $(0xc9a95c), 0, [0, a, 0]); for (let k of [-0.25, 0.25]) b.box([x + Math.cos(a) * k, g, z - Math.sin(a) * k], [0.03, 0.44, 0.52], $(0x8a6a34), 0, [0, a, 0]); };
  if (id === `winter`) {
    let g = y(0, 0); dv(b, [0, g - 0.1, 0], [0, g + 0.7, 0], 0.09, wood); for (let i = 0; i < 6; i++) { let R = 1.12 - i * 0.18, h = g + 0.62 + i * 0.4; b.tube([{ p: [0, h, 0], rx: R }, { p: [0, h + 0.62, 0], rx: R * 0.3 }], { radial: 9, sub: 1, color: () => $(0x2f5a38).map((v) => v * (0.8 + r.range(0, 0.4))), ref: [1, 0, 0] }); for (let k = 0; k < 7 - i; k++) { let a = (k / (7 - i)) * 6.28 + i; b.ball([Math.sin(a) * R * 0.95, h + 0.05, Math.cos(a) * R * 0.95], 0.06, cols[(k + i) % 4].map((v) => v * 2.6)); } } b.ball([0, g + 3.16, 0], 0.12, [3.4, 2.7, 0.9]); for (let [x, z, c] of [[0.9, 0.9, red], [-0.75, 1.05, blue], [0.35, 1.2, grn]]) { let q = y(x, z); b.box([x, q + 0.15, z], [0.36, 0.3, 0.32], c); b.box([x, q + 0.15, z], [0.07, 0.31, 0.33], gold); b.box([x, q + 0.15, z], [0.37, 0.31, 0.06], gold); }
  } else if (id === `hallow`) { bale(-0.5, -0.5, 0.2); bale(0.55, -0.45, -0.15); bale(0, -0.5, 0.05, 0.42); pumpkin(0, 0.45, 1.15, 1); pumpkin(-0.95, 0.4, 0.8, 1); pumpkin(0.95, 0.35, 0.9, 1); pumpkin(-1.6, 0.1, 0.55); pumpkin(1.55, 0.3, 0.6); }
  else if (id === `thanks`) { bale(-0.55, -0.3, 0.1); bale(0.5, -0.35, -0.2); bale(0, -0.3, 0, 0.42); pumpkin(-0.85, 0.45, 0.8); pumpkin(0.7, 0.4, 0.95); pumpkin(0.1, 0.5, 0.6); }
  else if (id === `summer`) { bale(-0.6, -0.2, 0.2); bale(0.6, -0.2, -0.2); }
  else if (id === `spring`) for (let x of [-0.9, 0, 0.9]) { let q = y(x, 0); b.tube([{ p: [x, q, 0], rx: 0.2 }, { p: [x, q + 0.32, 0], rx: 0.27 }], { radial: 10, sub: 1, color: () => $(0x7a5a3c), ref: [1, 0, 0] }); for (let i = 0; i < 12; i++) { let a = r.range(0, 6.28), d = r.range(0, 0.22), h = q + r.range(0.45, 0.62), X_ = x + Math.sin(a) * d, z = Math.cos(a) * d; dv(b, [x, q + 0.3, 0], [X_, h, z], 0.01, grn); b.ball([X_, h, z], 0.055, r.pick(cols)); } }
  if (id === `wild`) { let q = y(0, 0); for (let k of [-0.7, 0.7]) dv(b, [k, q - 0.1, 0], [k, q + 1.6, 0], 0.05, wood); b.box([0, q + 1.15, 0], [1.6, 0.9, 0.06], $(0xe9dcc0)); let ink = $(0x2a211b); b.box([0, q + 1.48, 0.035], [1.3, 0.08, 0.02], ink); for (let [x, h, w] of [[-0.05, 1.12, 0.5], [0.32, 1.27, 0.2]]) b.box([x, q + h, 0.035], [w, w * 0.36, 0.02], ink); for (let x of [-0.25, -0.12, 0.05, 0.17]) b.box([x, q + 0.96, 0.035], [0.05, 0.22, 0.02], ink); }
  return uv(lv(b));
}
{
  let P = u3.prototype, upd = P.update, pop = P.populate; P.populate = function (r) { let o = pop.call(this, r); this.seaJob = seaGoal(this); return o; };
  P.moreJobs = function () { return this.seaJob && !this.seaJob.done ? [this.seaJob] : []; };
  P.festSpot = function () { let w = this.w, T = w.terrain, R = w.region, c = this.car?.pos, best = null, bs = 1e9; for (let d = 7; d < 19; d += 2) for (let a = -1.5; a <= 1.5; a += 0.25) { let x = R.spawn.x + Math.sin(Math.PI + a) * d, z = R.spawn.z + Math.cos(Math.PI + a) * d, s = d + Math.abs(Math.abs(a) - 0.5) * 9; if (s >= bs || !tentFits(w, x, z) || treeNear(w, x, z, 3.6) || (c && Math.hypot(c.x - x, c.z - z) < 5.5)) continue; let q = new U(x, T.heightAt(x, z), z); w.props.collide(q, 3.6); if (Math.hypot(q.x - x, q.z - z) > 0.01) continue; best = [x, z]; bs = s; } return best; };
  P.update = function (dt) {
    let r = upd.call(this, dt), w = this.w; if (w.region.ranch) return r; let N = festNow(), id = N?.id || ``; if (w.festT !== w.terrain || w.festId !== id) { w.festT = w.terrain; w.festId = id; if (w.festG) { w.scene.remove(w.festG); w.festG.traverse((e) => e.geometry?.dispose()); w.festG = null; } let at = id && this.festSpot(); if (at) { let [x, z] = at, T = w.terrain, y = T.heightAt(x, z), a = Math.atan2(w.region.spawn.x - x, w.region.spawn.z - z), s = Math.sin(a), c = Math.cos(a), g = festMesh(id, (u, v) => T.heightAt(x + u * c + v * s, z - u * s + v * c) - y); g.position.set(x, y, z); g.rotation.y = a; w.scene.add(g); w.festG = g; } }
    if (!this.goalSaid && w.time > 143 && !this.ended) { this.goalSaid = 1; let j = this.seaJob; j && this.say2(`Season goal: ${jobText(j)[0].toLowerCase()}${jobText(j).slice(1)}. ${t6(payFor(this.save, j.pay))}.`); let E = festOf(this.save); E && !E.f.done && !E.f.told && ((E.f.told = !0), this.say2(`${E.F.name} is on until ${MONTHS[E.F.to[0] - 1]} ${E.F.to[1]}. See Contracts for its goals.`)); } return r;
  };
  let side = mapSide; mapSide = (h) => { let j = h.seaJob; return `${side(h)}${j ? `<div class="mj"><b>Season goal, ${seaOf(h.w.region, SEA.p).n.toLowerCase()}</b><span>${jobText(j)}${j.done ? `. Done` : j.need > 1 ? `, ${j.got} of ${j.need}` : `, ${t6(payFor(h.save, j.pay))}`}</span></div>` : ``}`; };
  let O = o6.prototype, wj = O.work_jobs, menu = O.menu;
  O.work_jobs = function (e, J) {
    let E = festOf(e), out = wj.call(this, e, J); if (!E) return out; let row = this.jobRow(e, J), had = e.owned.includes(`p_f_` + E.id);
    return `<div class="fest"><small>Until ${MONTHS[E.F.to[0] - 1]} ${E.F.to[1]}</small><h3>${E.F.name}</h3>${E.f.jobs.map((j) => row(j)).join(``)}<p>${E.f.done ? `All finished. Put ${E.F.cam} on any camo piece in your wardrobe.` : `Finish all three for ${had ? t6(1200) : `the <b>${E.F.cam}</b> camo pattern and ${t6(400)}`}. ${had ? `` : `You cannot buy it.`}`}</p></div>${out}`;
  };
  O.menu = function () { let r = menu.call(this), s = this.g.save, E = festOf(s), f = this.el.querySelector(`.feats`); if (E && f) { let n = E.f.jobs.filter((j) => j.done).length; f.insertAdjacentHTML(`afterbegin`, `<button class="on" data-do="work:jobs"><small>${E.F.name}, until ${MONTHS[E.F.to[0] - 1].slice(0, 3)} ${E.F.to[1]}</small><b>${E.f.done ? `All finished` : `${n} of 3 goals done`}</b><span>${E.f.done ? `You earned ${E.F.cam}` : `Earn the ${E.F.cam} camo pattern`}</span></button>`); this.g.persist(); } return r; };
}
Object.assign(l6, { fests: FESTS, festNow, festOf, workEvent });
