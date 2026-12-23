// ---------- Life on the African maps: trips, map list, missions, predators, birds overhead, sounds ----------
tripPaid = (save, k) => !Tv[k].price || (k === `bushveld` ? !!save.africa?.paid : !!save.africa?.trips?.[k]);
o6.prototype.do_paytrip = function (k) {
  let v = Tv[k], e = this.g.save; if (!v?.price || tripPaid(e, k) || e.money < v.price || r4(e.xp) < v.level) return;
  e.money -= v.price; k === `bushveld` ? (e.africa.paid = !0) : ((e.africa.trips ||= {})[k] = 1); this.g.persist(); this.g.audio.ui(`buy`); this.g.travel(k);
};
// What each map is like, in a few words
var ABOUT = {
  texas: [`Mixed cover`, `Brush, oak mottes and stock ponds.`], colorado: [`Long views`, `Spruce, aspen and high sage under the snow line.`], wetlands: [`Water`, `Flooded timber, lakes and one dry road.`],
  bushveld: [`Mixed cover`, `Red dirt, thorn trees and waterholes.`], savanna: [`Long views`, `Golden grass to the horizon and nowhere to hide.`], berg: [`Steep`, `Sandstone ledges, cold tarns and thin air.`], miombo: [`Close cover`, `Tall woodland. You will hear them before you see them.`], delta: [`Water`, `Islands, papyrus and deep channels.`], luangwa: [`River`, `A wide sand river with everything drinking from it.`],
};
Tv.wetlands.tab ||= `Wetlands`;
Object.assign(Tv.bushveld, { tab: `Bushveld` }); for (let [k, t] of [[`savanna`, `Savannah`], [`berg`, `Mountains`], [`miombo`, `Woodland`], [`delta`, `Delta`], [`luangwa`, `River valley`]]) Tv[k].tab = t;
var MAPS = { [`North America`]: [`texas`, `colorado`, `wetlands`], Africa: [`bushveld`, `savanna`, `berg`, `miombo`, `delta`, `luangwa`] };

// A small painting of a map, from its own colours and trees
function landArt(c, k, W = 320, H = 120) {
  let R = Tv[k], g = c.getContext(`2d`), r = new n0(R.seed || 5), P = R.palette, css = (v, m = 1) => `rgb(${v.map((e) => Math.round(X(e * m, 0, 255))).join(`,`)})`, dim = (v, m, t = [214, 168, 128]) => css(m0(v, t, m)); c.width = W * 2; c.height = H * 2; g.scale(2, 2);
  let warm = R.safari || k === `texas`, s = g.createLinearGradient(0, 0, 0, H * 0.7); s.addColorStop(0, warm ? `#6f8fa6` : `#7c97a8`); s.addColorStop(0.6, warm ? `#e6b98a` : `#c9d2cf`); s.addColorStop(1, warm ? `#f3d6a4` : `#e6e4d4`); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(255,244,214,.9)`; g.beginPath(); g.arc(W * (0.3 + r.next() * 0.45), H * 0.36, 9, 0, 7); g.fill();
  let ridge = (y, a, col, f = 0.02, sharp) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 3) { let n = a0(x * f + y, y * 3, R.seed || 5, 3); sharp && (n = 1 - Math.abs(2 * n - 1)); g.lineTo(x, y - n * a); } g.lineTo(W, H); g.fill(); };
  let far = (R.far || [[0.4, 0.4, 0.25]])[0].map((v) => v * 255); R.peaks ? (ridge(H * 0.62, H * 0.52, R.noSnow ? `#8f8f86` : `#a9b4ba`, 0.022, 1), ridge(H * 0.66, H * 0.3, dim(far, 0.35), 0.03, 1)) : ridge(H * 0.62, H * (R.flood !== void 0 && k !== `luangwa` ? 0.05 : 0.16), dim(far, 0.45), 0.014); ridge(H * 0.67, H * 0.07, dim(P.grassB, 0.15), 0.03);
  let wet = R.flood !== void 0; if (wet) { g.fillStyle = css([92, 116, 126]); g.fillRect(0, H * 0.66, W, H); g.fillStyle = `rgba(255,232,196,.3)`; for (let i = 0; i < 22; i++) g.fillRect(r.range(0, W), r.range(H * 0.68, H), r.range(14, 50), 1); }
  g.fillStyle = css(P.grassA); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, (wet ? H * 0.93 : H * 0.74) - a0(x * 0.02, 9, R.seed || 5, 2) * H * 0.12); g.lineTo(W, H); g.fill();
  let tree = (x, y, s, kind) => { let leaf = (LEAVES[C0[kind]?.leaf] || [0, 0, 0, [`#4d5c2a`, `#64743a`]])[3], w = s * 0.07, fill = (c) => (g.fillStyle = c); fill(`#3f352b`); if (kind === `spruce`) { g.fillRect(x - w / 2, y - s * 0.2, w, s * 0.2); fill(leaf[1]); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - s * (0.24 - i * 0.06), y - s * (0.14 + i * 0.26)); g.lineTo(x, y - s * (0.52 + i * 0.24)); g.lineTo(x + s * (0.24 - i * 0.06), y - s * (0.14 + i * 0.26)); g.fill(); } return; }
    if (kind === `fan`) { g.fillRect(x - w / 3, y - s * 1.2, w * 0.7, s * 1.2); fill(leaf[0]); for (let i = 0; i < 9; i++) { g.save(); g.translate(x, y - s * 1.2); g.rotate(-1.57 + (i - 4) * 0.42); g.fillRect(0, -1, s * 0.3, 2); g.restore(); } return; }
    let flat = [`umbrella`, `flattop`].includes(kind), ww = kind === `baobab` ? s * 0.34 : w; g.fillRect(x - ww / 2, y - s * 0.62, ww, s * 0.62); g.strokeStyle = `#3f352b`; g.lineWidth = Math.max(0.7, w * 0.5); for (let q of [-0.34, -0.15, 0.17, 0.36]) { g.beginPath(); g.moveTo(x, y - s * 0.42); g.lineTo(x + s * q * (flat ? 1.5 : 0.9), y - s * 0.82); g.stroke(); }
    for (let i = 0; i < (flat ? 16 : 13); i++) { fill(leaf[i % Math.min(3, leaf.length)]); g.beginPath(); flat ? g.ellipse(x + r.range(-0.62, 0.62) * s, y - s * (0.86 + r.range(-0.04, 0.05)), s * 0.17, s * 0.05, 0, 0, 7) : g.ellipse(x + r.range(-0.34, 0.34) * s, y - s * (0.82 + r.range(-0.17, 0.2)), s * 0.17, s * 0.13, 0, 0, 7); g.fill(); } };
  let kinds = (R.kinds || [`oak`]).filter((e) => C0[e]?.tree && e !== `snag`), n = { savanna: 5, berg: 5, delta: 9, miombo: 26, luangwa: 11 }[k] || 13; for (let i = 0; i < n; i++) { let u = i / n; tree(r.range(4, W - 4), H * (wet ? 0.7 + u * 0.06 : 0.7 + u * 0.16), H * Z(0.2, k === `savanna` ? 0.62 : 0.5, u ** 1.6), r.pick(kinds)); }
  if (R.fever !== 0 && k === `delta`) { g.strokeStyle = `#76853f`; for (let i = 0; i < 40; i++) { let x = i < 20 ? r.range(0, 60) : r.range(W - 70, W); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, H); g.lineTo(x + r.range(-4, 4), H * r.range(0.62, 0.8)); g.stroke(); } }
  g.strokeStyle = css(P.dry, 0.9); for (let i = 0; i < 190; i++) { let x = r.range(0, W), h = r.range(5, 13); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 1, H - h * 0.6, x + r.range(-4, 4), H - h); g.stroke(); }
  return c;
}
var paintLands = (el, W, H) => el.querySelectorAll(`canvas[data-land]`).forEach((c) => landArt(c, c.dataset.land, W, H));
var topAnimals = (k) => Tv[k].species.filter((e) => !gv[e].photo).sort((a, b) => gv[b].value - gv[a].value).slice(0, 4).map((e) => gv[e].short).join(`, `);
Object.assign(o6.prototype, {
  do_where() {
    let e = this.g.save, lv = r4(e.xp), cur = this.g.world.region.ranch ? `` : e.region;
    this.show(`where`, `<section class="sheet">${i6(`Where to hunt`, t6(e.money), `board`)}<div class="body stack">${Object.entries(MAPS).map(([n, ks]) => `<h3>${n}</h3><div class="maps">${ks.filter((k) => Tv[k]).map((k) => { let v = Tv[k], ms = Object.entries(T2).filter(([, m]) => m.region === k || (k === `texas` && !m.region && !m.open)), done = ms.filter(([i]) => e.missions[i]?.done).length, low = lv < (v.level || 1), paid = tripPaid(e, k); return `<button class="mapc" data-do="travel:${k}" ${low ? `disabled` : ``} ${k === cur ? `aria-current="true"` : ``}><canvas data-land="${k}" aria-hidden="true"></canvas><span class="nm"><b>${v.tab}</b><i>${low ? `Level ${v.level}` : k === cur ? `You are here` : paid ? `Go` : t6(v.price)}</i></span><span class="tx">${ABOUT[k][1]}</span><small>${topAnimals(k)}</small><small>${ABOUT[k][0]}. ${done} of ${ms.length} missions done</small></button>`; }).join(``)}</div>`).join(``)}</div></section>`); paintLands(this.el);
  },
  tripCard(k) {
    let v = Tv[k], e = this.g.save, ok = e.money >= v.price, safe = v.species.filter((s) => gv[s].photo && !gv[s].fine), W = [``, `One of them is`, `Two of them are`, `Three of them are`, `Four of them are`];
    this.show(`trip`, `<section class="sheet center">${i6(v.name, t6(e.money), `where`)}<div class="body stack"><canvas class="wide" data-land="${k}" aria-hidden="true"></canvas><p><b>${v.place}</b></p><p>${ABOUT[k][1]} You hunt on foot with Themba, who finds and follows the tracks, and Riaan, who sets up the shot and backs you up.</p><p>${v.species.length} species live here. ${W[safe.length] ? `${W[safe.length]} protected and for the camera only.` : ``}</p><p>You pay for the trip once. After that you can come back any time.</p><button class="btn" data-do="paytrip:${k}" ${ok ? `` : `disabled`}>${ok ? `Pay ${t6(v.price)} and go` : `You need ${t6(v.price - e.money)} more`}</button></div></section>`); paintLands(this.el);
  },
});

// ----- Missions -----
// "album" asks for good pictures of several different animals
{
  let photo = y4.prototype.photo, goalFor = SafariGuide.prototype.goalFor, wants = SafariGuide.prototype.wants, G = (g) => g.type === `album` && g.n < g.count;
  y4.prototype.photo = function (g, s) { let hit = !1; for (let e of this.goals) G(e) && s >= (e.min || 45) && !(e.seen ||= []).includes(g.species) && (e.seen.push(g.species), e.n++, (hit = !0)); return photo.call(this, g, s) || hit || this.done; };
  SafariGuide.prototype.goalFor = function (a) { return goalFor.call(this, a) || (this.free ? null : this.h.run.goals.find((g) => G(g) && !g.seen?.includes(a.g.species))) || void 0; };
  // How far off a picture works: small animals need you closer, and every poor picture brings the next place nearer
  let ring = SafariGuide.prototype.ring, pictured = SafariGuide.prototype.pictured, value = SafariGuide.prototype.value, S0f = SafariGuide.prototype;
  S0f.ring = function () { let a = this.pick; if (!a || !this.photoJob(a)) return ring.call(this); let h = a.body.plan.height * a.body.scale, z = this.p.binos.zoom, need = X(0.1 + h * 0.15, 0.15, 0.34) * 0.92, r = X((h * z) / (2 * 0.42 * need), a.S.danger && h > 1.2 ? 40 : 15, 95) * (a === this.near1 ? this.nearK : 1); return [r * 0.8, r, r * 1.15]; };
  S0f.pictured = function (a, s, done) { if (!done && this.photoJob(a) && a.herd === this.herd) { a === this.near1 || ((this.near1 = a), (this.nearK = 1), (this.nearN = 0)); if (++this.nearN >= 3) { this.nearN = 0; this.nearK = Math.max(0.4, this.nearK * 0.72); this.say(`Riaan`, `We need to be closer for this one. Slowly, after Themba.`, 0, !0); this.spot = null; this.spotT = 0; this.p.mode === `binos` && this.p.setMode(`binos`); this.p.stance === `sticks` && (this.p.stance = `crouch`); return this.to(`stalk`); } } return pictured.call(this, a, s, done); };
  S0f.value = function (a) { return value.call(this, a) + (this.goalFor(a)?.type === `album` ? Math.min(3, a.body.plan.height * a.body.scale) * 30 : 0); };
  // Reading sign: following a trail counts as reading it, and a tagged animal closes the question
  let sign = (G) => { let H = G.h, sp = G.herd?.species, q = H.run.goals.find((g) => g.type === `signs` && g.species === sp && g.n < g.count); if (!q) return; let was = q.n; H.run.sign(sp); q.n > was && H.hud.toast(`${gv[sp].short} sign ${q.n} of ${q.count}.`, `sign`); H.run.done && H.complete(); }, read = S0f.read, follow = S0f.do_follow, harvest = y4.prototype.harvest;
  S0f.read = function (e, info) { let was = this.step, r = read.call(this, e, info); this.step === `follow` && was !== `follow` && sign(this); return r; };
  S0f.do_follow = function (dt, beat) { let n = this.steps, r = follow.call(this, dt, beat); this.steps !== n && this.steps % 2 === 0 && sign(this); return r; };
  y4.prototype.harvest = function (e, t) { for (let g of this.goals) g.type === `signs` && g.species === e.species && (g.n = g.count); return harvest.call(this, e, t); };
  SafariGuide.prototype.photoJob = function (a) { return !!a?.S.photo || [`photo`, `album`].includes(this.goalFor(a)?.type); };
  SafariGuide.prototype.wants = function (a) { let r = this.h.run, al = r.goals.find(G); if (al && !this.free && !r.failed && !a.dead && !a.gone && a.g.age >= 1 && !al.seen?.includes(a.g.species)) return !0; return al && !this.free && r.goals.every((g) => g === al || g.n >= g.count) ? !1 : wants.call(this, a); };
}
Object.assign(E2, {
  lonespear: { name: `The Lone Spear`, species: `gemsbok`, seed: 88121, sex: `m`, force: { quality: 1.3, age: 10 } }, stormbull: { name: `Stormbringer`, species: `blackgnu`, seed: 20937, sex: `m`, force: { quality: 1.3, age: 9 } },
  redsand: { name: `Old Red Sand`, species: `roan`, seed: 33771, sex: `m`, force: { quality: 1.3, age: 9.5 } }, grandfather: { name: `Grandfather`, species: `croc`, seed: 55193, sex: `m`, force: { quality: 1.3, age: 58 } }, ferryman: { name: `The Ferryman`, species: `leopard`, seed: 71407, sex: `m`, force: { quality: 1.3, age: 8 } },
});
{
  let set = (region, level) => { let last = null; return (id, o) => { T2[id] = { region, level, after: last, ...o }; last = id; }; }, take = (species, text, o = {}) => ({ type: `harvest`, species, count: 1, text, ...o }), pic = (species, text, min = 45) => ({ type: `photo`, species, count: 1, min, text }), album = (count, min) => ({ type: `album`, count, min, text: `Photograph ${count} different animals, ${min} or better` });
  let a = set(`savanna`, 7);
  a(`sv_spring`, { name: `Quick feet`, brief: `Springbok feed where they can see for a mile. Use the dry riverbed and the anthills, and take a ram.`, difficulty: 2, start: 6.8, weather: `clear`, goals: [take(`springbok`, `Harvest a springbok ram`, { sex: `m` })], pay: 1000, xp: 560 });
  a(`sv_spear`, { name: `Spear horns`, brief: `A gemsbok carries a yard of horn and knows how to use it. Bulls have the thicker, shorter pair.`, difficulty: 3, start: 7, goals: [take(`gemsbok`, `Harvest a gemsbok`)], pay: 1600, xp: 860 });
  a(`sv_album`, { name: `Morning on the plains`, brief: `A magazine wants the plains at breakfast. Leave the rifle slung and fill a page.`, difficulty: 3, start: 6.6, weather: `clear`, goals: [album(3, 45)], pay: 2200, xp: 1200 });
  a(`sv_ostrich`, { name: `Eight feet up`, brief: `It cannot smell you, but nothing here sees better. Stay behind something the whole way in.`, difficulty: 3, start: 8, goals: [take(`ostrich`, `Harvest an ostrich`)], pay: 1700, xp: 900 });
  a(`sv_tusker`, { name: `The old tusker`, brief: `Rangers count the elephants every year. They need one clear picture, taken from a sensible distance.`, difficulty: 3, start: 7.4, weather: `clear`, goals: [pic(`elephant`, `Photograph an elephant, 50 or better`, 50)], pay: 2500, xp: 1300 });
  a(`sv_lion`, { name: `Cattle killer`, brief: `A big male has killed eleven cattle at the village. The permit is signed. Loaner .375, and Riaan stands beside you.`, difficulty: 5, level: 9, start: 6.4, lend: `r375`, goals: [take(`lion`, `Harvest the male lion`, { sex: `m` })], pay: 9e3, xp: 4200 });
  a(`sv_spearlegend`, { name: `The Lone Spear`, brief: `One old bull lives by himself, far out, where nothing can get near him. His horns do not look real.`, difficulty: 5, level: 9, start: 6.2, weather: `clear`, legend: `lonespear`, goals: [take(`gemsbok`, `Find and harvest The Lone Spear`, { legend: `lonespear` })], pay: 9500, xp: 5400 });
  a = set(`berg`, 7);
  a(`be_bles`, { name: `Thin air`, brief: `Blesbok hold on the open shoulders. Go up behind the ledges and look over slowly.`, difficulty: 2, start: 7, weather: `clear`, goals: [take(`blesbok`, `Harvest a blesbok`)], pay: 1000, xp: 560 });
  a(`be_gnu`, { name: `White tails`, brief: `Black wildebeest run in circles and then stand and stare. Wait for the staring part.`, difficulty: 3, start: 7.4, goals: [take(`blackgnu`, `Harvest a black wildebeest bull`, { sex: `m` })], pay: 1600, xp: 860 });
  a(`be_troop`, { name: `The painted shelter`, brief: `A baboon troop sleeps on the tor above the old paintings. Researchers want them on film. The sentry will see you first.`, difficulty: 3, start: 7.2, weather: `clear`, goals: [pic(`baboon`, `Photograph a baboon, 45 or better`)], pay: 1900, xp: 1e3 });
  a(`be_across`, { name: `Across the valley`, brief: `The wind bends around these hills and so does your bullet. Loaner .308 with a 4-16x scope.`, difficulty: 5, start: 7, weather: `clear`, lend: `bolt308`, lendScope: `scope416`, goals: [{ type: `harvest`, any: [`blesbok`, `blackgnu`, `springbok`, `hartebeest`, `eland`, `zebra`], minDist: 220, count: 1, weapon: `rifle`, text: `Harvest plains game past 220 yards` }], pay: 3400, xp: 1800 });
  a(`be_three`, { name: `Three ledges`, brief: `Three different animals before dark, and all of it on foot. Do not start with the steep one.`, difficulty: 4, start: 6.2, goals: [{ type: `distinct`, count: 3, text: `Harvest 3 different species` }], pay: 3e3, xp: 1600 });
  a(`be_cat`, { name: `Rosettes on rock`, brief: `There is a leopard on the high ledges. Nobody has photographed it in four years.`, difficulty: 5, level: 8, start: 16.6, weather: `overcast`, goals: [pic(`leopard`, `Photograph the leopard, 45 or better`)], pay: 4200, xp: 2100 });
  a(`be_storm`, { name: `Stormbringer`, brief: `The herders say the weather turns when he comes down. They have never seen him on a clear day.`, difficulty: 5, level: 9, start: 7, weather: `fog`, legend: `stormbull`, goals: [take(`blackgnu`, `Find and harvest Stormbringer`, { legend: `stormbull` })], pay: 9e3, xp: 5200 });
  a = set(`miombo`, 8);
  a(`mi_bush`, { name: `Whisper`, brief: `A bushbuck ram lies up beside the seep and lets people walk past him all day. Go slowly enough and you will see him first.`, difficulty: 3, start: 6.6, goals: [take(`bushbuck`, `Harvest a bushbuck ram`, { sex: `m` })], pay: 1400, xp: 760 });
  a(`mi_pot`, { name: `Camp pot`, brief: `The cook has had enough of antelope. Loaner shotgun. They run before they fly, so cut them off.`, difficulty: 2, start: 7.6, lend: `marsh12`, goals: [take(`guinea`, `Harvest 3 guineafowl`, { count: 3 })], pay: 1100, xp: 700 });
  a(`mi_stripe`, { name: `Eleven stripes`, brief: `The lesser kudu comes out of the thickets for a few minutes at each end of the day. Count the stripes before you decide.`, difficulty: 4, start: 16.4, goals: [take(`lesserkudu`, `Harvest a lesser kudu bull`, { sex: `m` })], pay: 2300, xp: 1200 });
  a(`mi_soft`, { name: `On soft feet`, brief: `Roan are the first to leave when something is wrong. If one of them runs from you, it is over.`, difficulty: 5, level: 9, start: 6.6, noAlert: !0, quiet: `roan`, goals: [take(`roan`, `Harvest a roan bull, spook none`, { sex: `m` })], pay: 4600, xp: 2300 });
  a(`mi_black`, { name: `Black and white masks`, brief: `The sable here grow longer horns than anywhere on earth. Only a good one, and only a bull.`, difficulty: 4, level: 9, start: 7, goals: [take(`sable`, `Harvest a sable bull rated 50 or higher`, { sex: `m`, minRating: 50 })], pay: 4800, xp: 2400 });
  a(`mi_night`, { name: `Night visitor`, brief: `Something has been taking goats from the mission gardens. Read what it left behind, then find it before it finds us.`, difficulty: 5, level: 9, start: 16.8, goals: [{ type: `signs`, species: `leopard`, count: 3, text: `Examine leopard sign` }, take(`leopard`, `Harvest the leopard`)], pay: 8200, xp: 3900 });
  a(`mi_red`, { name: `Old Red Sand`, brief: `He rolls in the red dust until you cannot tell him from the termite mounds. Themba thinks he does it on purpose.`, difficulty: 5, level: 10, start: 6.3, legend: `redsand`, goals: [take(`roan`, `Find and harvest Old Red Sand`, { legend: `redsand` })], pay: 11e3, xp: 6e3 });
  a = set(`delta`, 8);
  a(`de_tses`, { name: `Faster than a horse`, brief: `Tsessebe stand on the mounds to look around. Nothing with hooves here is faster, so do not make them prove it.`, difficulty: 3, start: 7, weather: `clear`, goals: [take(`tsessebe`, `Harvest a tsessebe`)], pay: 1500, xp: 820 });
  a(`de_pods`, { name: `Ears and eyes`, brief: `Photograph a hippo. The hide at the pool is close enough. The water's edge is too close.`, difficulty: 3, start: 7.2, weather: `clear`, goals: [pic(`hippo`, `Photograph a hippo, 45 or better`)], pay: 2300, xp: 1200 });
  a(`de_croc`, { name: `Log with teeth`, brief: `A crocodile has taken over the dugout landing. They sun on the banks from mid-morning. Loaner .375, and aim behind the eye.`, difficulty: 4, start: 10, weather: `clear`, lend: `r375`, goals: [take(`croc`, `Harvest a crocodile`)], pay: 3800, xp: 1900 });
  a(`de_album`, { name: `Island hoppers`, brief: `Five different animals in one album, and wet boots guaranteed.`, difficulty: 4, start: 6.8, weather: `clear`, goals: [album(5, 50)], pay: 3300, xp: 1700 });
  a(`de_mud`, { name: `Mud bulls`, brief: `Old buffalo bulls leave the herd and live in the reeds with one or two friends. They are in a bad mood all day. Loaner .416.`, difficulty: 5, level: 9, start: 6.8, lend: `r416`, goals: [take(`buffalo`, `Harvest a buffalo bull`, { sex: `m` })], pay: 7600, xp: 3700 });
  a(`de_grand`, { name: `Grandfather`, brief: `The polers paddle the long way round one pool. They say he was already old when their fathers were boys. Loaner .416.`, difficulty: 5, level: 10, start: 10.5, weather: `clear`, lend: `r416`, legend: `grandfather`, goals: [take(`croc`, `Find and harvest Grandfather`, { legend: `grandfather` })], pay: 12e3, xp: 6400 });
  a = set(`luangwa`, 9);
  a(`lu_drink`, { name: `Down to drink`, brief: `Impala come down to the river all morning. Do not take the first one. Take the good one.`, difficulty: 3, start: 7, weather: `clear`, goals: [take(`impala`, `Harvest an impala ram rated 45 or higher`, { sex: `m`, minRating: 45 })], pay: 1700, xp: 900 });
  a(`lu_two`, { name: `Two shadows`, brief: `A kudu bull and a bushbuck ram, both from the strip of forest along the bank.`, difficulty: 4, start: 6.4, goals: [take(`kudu`, `Harvest a kudu bull`, { sex: `m` }), take(`bushbuck`, `Harvest a bushbuck ram`, { sex: `m` })], pay: 3600, xp: 1900 });
  a(`lu_clan`, { name: `The clan`, brief: `Hyenas run this side of the river. They start calling an hour before dark. Get one on film.`, difficulty: 4, start: 16.6, weather: `clear`, goals: [pic(`hyena`, `Photograph a spotted hyena, 45 or better`)], pay: 2800, xp: 1500 });
  a(`lu_giants`, { name: `The three giants`, brief: `Elephant, hippo and buffalo, one good picture of each. Keep a tree between you and all of them.`, difficulty: 4, start: 7, weather: `clear`, goals: [pic(`elephant`, `Photograph an elephant, 45 or better`), pic(`hippo`, `Photograph a hippo, 45 or better`), pic(`buffalo`, `Photograph a buffalo, 45 or better`)], pay: 5600, xp: 2800 });
  a(`lu_raider`, { name: `Crop raider`, brief: `A bull hippo walks up to the village fields every night, and last week he met a farmer. Loaner .416. Catch him on land.`, difficulty: 5, level: 10, start: 6.6, lend: `r416`, goals: [take(`hippo`, `Harvest a bull hippo`, { sex: `m` })], pay: 9800, xp: 4600 });
  a(`lu_ferry`, { name: `The Ferryman`, brief: `The leopard that took over the river crossing when the ferry stopped. He has never been seen on the same bank twice.`, difficulty: 5, level: 11, start: 16.8, legend: `ferryman`, goals: [take(`leopard`, `Find and harvest The Ferryman`, { legend: `ferryman` })], pay: 14e3, xp: 7600 });
}

// ----- Shooting something that is not on the license -----
u3.prototype.poach = function (a) {
  if (a.poached) return; a.poached = !0; let s = this.save, [cost, loss] = a.S.fine || [2500, 40], small = !!a.S.fine, fine = Math.min(s.money, cost); s.money -= fine; this.stat.money -= fine; let lose = Math.min(s.rep, loss); s.rep -= lose; this.stat.rep -= lose; small || (s.unethical = { n: (s.unethical?.n || 0) + 1, date: new Date().toISOString() });
  this.run.fail(small ? `You shot an animal you had no license for` : `You shot a protected animal`); this.hud.banner(small ? `Not on your license` : `Unethical hunter`, `${a.S.name} ${small ? `is for the camera only` : `is protected`}. Fined ${t6(fine)} and ${lose} reputation lost.`, `bad`); this.w.audio?.ui(`bad`); this.guide?.say(`Riaan`, small ? `We have no license for that one. It will be on the report.` : `Put that rifle down. I have to report this.`, 0, !0); this.game.persist();
};

// ----- Guides wade and swim, and the big animals rest standing up -----
{
  let upd = Companion.prototype.update;
  Companion.prototype.update = function (dt) { let T = this.w.terrain, d = T.waterDepth(this.pos.x, this.pos.z); if (d > 0.5 && this.to) this.pace = Math.min(this.pace, Z(3, 1.7, X(d - 0.5))); upd.call(this, dt); if (T.flood !== null && (d = T.waterDepth(this.pos.x, this.pos.z)) > 1.2) { this.pos.y += d - 1.2; this.body.group.position.y = this.pos.y; } };
}

// Land animals swim when a channel is over their depth: back and head stay out of the water
{
  let old = swim;
  swim = (a, T) => { let y = old(a, T); if (a.S.swim || a.S.bird || y) return y; let h = T.waterDepth(a.pos.x, a.pos.z), top = a.body.plan.height * a.body.scale * 0.6; return h > top ? h - top : 0; };
}

// ----- Predators hunt -----
{
  let P = u3.prototype, upd = P.update;
  P.update = function (...a) { let r = upd.apply(this, a), w = this.w; w.region.safari && !this.ended && (this.prowlT = (this.prowlT ?? 45) - (a[0] || 0)) < 0 && ((this.prowlT = 6), this.prowl()); return r; };
  P.prowl = function () {
    let w = this.w, p = this.p.pos, G = this.guide;
    for (let h of w.herds) {
      if (!h.S.hunter || h === G?.herd || h.members.some(isRun)) continue; let c = h.center(); if (!c) continue; let act = h.S.activity[Math.floor(w.sky.hour) % 24]; if (Math.hypot(c[0] - p.x, c[1] - p.z) < 45) continue;
      if (h.chase && w.time < h.chase.t) continue; if ((h.restT || 0) > w.time) continue;
      let best = null, bd = 190; for (let q of w.herds) { if (q === G?.herd || q.S.hunter || q.S.danger || q.S.swim || q.S.photo || q.members.some(isRun)) continue; let m = q.center(); if (!m) continue; let d = Math.hypot(m[0] - c[0], m[1] - c[1]); d < bd && ((bd = d), (best = [q, m])); }
      if (!best || (bd > 60 && !this.r.chance(act * 0.5))) continue; let [q, m] = best;
      if (bd < 34) { for (let e of q.members) e.dead || e.flee(c[0], c[1], `herd`); for (let e of h.members) if (!e.dead) { e.go(`flee`, 7); e.target = [m[0] + (m[0] - c[0]) * 1.6, m[1] + (m[1] - c[1]) * 1.6]; } h.goal = null; h.chase = { t: w.time + 8 }; h.restT = w.time + 150; let far = Math.hypot(c[0] - p.x, c[1] - p.z); far < 230 && this.note(`prowl`, `${PLURAL[h.S.short.toLowerCase()] || h.S.short + `s`} chased the ${many(q.members[0].g.species, 2)} off to the ${l3(m[0] - p.x, m[1] - p.z)}.`, 90); }
      else { let k = Math.max(0, bd - 26) / bd; h.goal = { type: `feed`, x: c[0] + (m[0] - c[0]) * k, z: c[1] + (m[1] - c[1]) * k }; h.until = w.time + 30; for (let e of h.members) e.slot = [e.r.range(-3, 3), e.r.range(-3, 3)]; }
    }
  };
}

// ----- Birds that are simply there: vultures over the plains, egrets at the water -----
var FLIERS = {
  vulture: { n: 7, r: 26, h: [44, 78], v: 9, flap: 0.05, beat: 0.6, size: 1.15, body: [0.32, 0.25, 0.19], head: [0.78, 0.66, 0.58], wing: [0.2, 0.15, 0.12], span: 1.25, chord: 0.52 },
  egret: { n: 11, r: 7, h: [7, 13], v: 7, flap: 0.62, beat: 2.6, size: 0.75, body: [0.95, 0.94, 0.9], head: [0.95, 0.94, 0.9], wing: [0.97, 0.96, 0.93], span: 0.85, chord: 0.34, ground: !0, bill: [0.9, 0.68, 0.2] },
};
var Fliers = class {
  constructor(w, kind) {
    let F = (this.F = FLIERS[kind]), b = new p0(), lg = [0.16, 0.15, 0.14]; this.w = w; this.kind = kind; this.r = new n0((w.region.seed || 3) + 77);
    b.tube([{ p: [0, 0, -0.62], rx: 0.13, ry: 0.02 }, { p: [0, 0, -0.32], rx: 0.09, ry: 0.06 }, { p: [0, 0.01, 0], rx: 0.14, ry: 0.13 }, { p: [0, 0.03, 0.24], rx: 0.1, ry: 0.1 }, { p: [0, 0.07, 0.38], rx: 0.045 }, { p: [0, 0.1, 0.47], rx: 0.055 }, { p: [0, 0.08, F.bill ? 0.68 : 0.6], rx: 0.012 }], { radial: 7, sub: 1, color: ({ z }) => (z > 0.5 ? F.bill || [0.2, 0.18, 0.16] : z > 0.3 ? F.head : F.body) }); if (F.bill) for (let s of [0.04, -0.04]) b.tube([{ p: [s, -0.02, -0.2], rx: 0.012 }, { p: [s, -0.01, -0.95], rx: 0.01 }], { radial: 3, sub: 1, color: () => lg });
    let wg = new p0(), S = F.span, C = F.chord; wg.tube([{ p: [0, 0, 0.02], rx: 0.03, ry: C * 0.42 }, { p: [S * 0.45, 0.04, 0.06], rx: 0.02, ry: C * 0.46 }, { p: [S * 0.8, 0.05, -0.02], rx: 0.014, ry: C * 0.36 }, { p: [S, 0.07, -0.14], rx: 0.008, ry: C * 0.1 }], { radial: 6, sub: 1, color: ({ x }) => F.wing.map((v) => v * (x > S * 0.7 ? 0.7 : 1)), ref: [0, 0, 1] });
    let mt = new xu({ vertexColors: !0, side: 2 }); this.body = new dc(b.build(!1), mt, F.n); this.wing = new dc(wg.build(!1), mt, F.n * 2); this.body.frustumCulled = this.wing.frustumCulled = !1; w.scene.add(this.body, this.wing);
    if (F.ground) { let s = new p0(), W = F.body; for (let q of [0.045, -0.045]) s.tube([{ p: [q, 0, 0], rx: 0.013 }, { p: [q, 0.42, -0.02], rx: 0.016 }], { radial: 4, sub: 1, color: () => lg }); s.tube([{ p: [0, 0.42, -0.34], rx: 0.03 }, { p: [0, 0.5, -0.12], rx: 0.11, ry: 0.13 }, { p: [0, 0.6, 0.08], rx: 0.09, ry: 0.11 }, { p: [0, 0.78, 0.13], rx: 0.035 }, { p: [0, 0.96, 0.06], rx: 0.026 }, { p: [0, 1.08, 0.11], rx: 0.04 }, { p: [0, 1.06, 0.32], rx: 0.008 }], { radial: 7, sub: 2, color: ({ z, y }) => (y > 1 && z > 0.17 ? F.bill : W) }); this.stand = new dc(s.build(!1), mt, F.n); this.stand.frustumCulled = !1; w.scene.add(this.stand); }
    this.at = [0, 0]; this.up = F.ground ? 0 : 1; this.birds = Array.from({ length: F.n }, (_, i) => ({ a: (i / F.n) * 6.28 + this.r.range(0, 1), r: F.r * this.r.range(0.55, 1.35), h: this.r.range(...F.h), s: F.size * this.r.range(0.88, 1.1), p: this.r.range(0, 6), x: this.r.range(-1, 1) * F.r, z: this.r.range(-1, 1) * F.r, y: this.r.range(0, 6.28) })); this.move(); this.at = [...this.to]; this.m = new G(); this.e = new _r(0, 0, 0, `YXZ`); this.q = new pn(); this.v = new U(); this.sc = new U(); this.t = 0;
  }
  // Pick somewhere new: shallow water for egrets, over the plain for vultures
  move() {
    let T = this.w.terrain, B = T.bound - 30, p = this.w.camera.position; for (let i = 0; i < 40; i++) { let x = this.r.range(-B, B), z = this.r.range(-B, B), d = Math.hypot(x - p.x, z - p.z); if (this.F.ground) { let k = T.waterDepth(x, z); if (k < 0.03 || k > 0.32 || d < 60 || d > 260) continue; } else if (d < 40 || d > 230) continue; this.to = [x, z]; return; } this.to ||= [B * 0.5, 0]; }
  update(dt, h) {
    let F = this.F, w = this.w, cam = w.camera.position, T = w.terrain; if (!dt) return; this.t += dt; let p = h?.p?.pos || cam, dp = Math.hypot(this.at[0] - p.x, this.at[1] - p.z), day = w.sky.daylight > 0.25 && w.sky.w.rain < 0.5;
    if (F.ground) { let run = h?.p?.speed > 2.4 || h?.p?.ride; this.up < 0.05 && !this.fly && dp < (run ? 55 : 26) && ((this.fly = 1), this.move()); if (this.fly) { this.up = o0(this.up, 1, 1.4, dt); let dx = this.to[0] - this.at[0], dz = this.to[1] - this.at[1], d = Math.hypot(dx, dz); if (d > 6) { this.at[0] += (dx / d) * F.v * dt * this.up; this.at[1] += (dz / d) * F.v * dt * this.up; this.hd = Math.atan2(dx, dz); } else this.fly = 0; } else this.up = o0(this.up, 0, 1.1, dt); }
    else {
      // A kill draws them in, and they circle lower the longer it lies there
      let c = null; for (let a of w.animals) a.dead && !a.gone && a.S.weight.m[0] > 60 && (c = a); if (c) { this.to = [c.pos.x, c.pos.z]; this.low = o0(this.low || 0, 1, 0.05, dt); } else { this.low = o0(this.low || 0, 0, 0.05, dt); (this.nextT = (this.nextT ?? 50) - dt) < 0 && ((this.nextT = this.r.range(50, 110)), this.move()); } let dx = this.to[0] - this.at[0], dz = this.to[1] - this.at[1], d = Math.hypot(dx, dz); d > 1 && ((this.at[0] += (dx / d) * Math.min(d, 5 * dt)), (this.at[1] += (dz / d) * Math.min(d, 5 * dt)));
    }
    let see = Math.hypot(this.at[0] - cam.x, this.at[1] - cam.z) < (F.ground ? 300 : 420) && (F.ground || day), g = this.up; this.body.visible = this.wing.visible = see && g > 0.02; this.stand && (this.stand.visible = see && g <= 0.02); if (!see) return; let M = this.m, E = this.e, Q0 = this.q, V = this.v, S = this.sc, base = F.ground ? 0 : T.heightAt(this.at[0], this.at[1]);
    this.birds.forEach((b, i) => {
      let x, y, z, yaw, roll = 0, fl;
      if (F.ground) { x = this.at[0] + b.x * Z(1, 0.55, g); z = this.at[1] + b.z * Z(1, 0.55, g); let gy = Math.max(T.heightAt(x, z), T.flood ?? -99); if (g <= 0.02) { V.set(x, T.heightAt(x, z) < (T.flood ?? -99) ? (T.flood ?? 0) - Math.min(0.3, T.waterDepth(x, z)) : T.heightAt(x, z), z); b.y += Math.sin(this.t * 0.3 + b.p) * dt * 0.3; E.set(0, b.y, 0); M.compose(V, Q0.setFromEuler(E), S.setScalar(b.s)); this.stand.setMatrixAt(i, M); return; } y = gy + g * b.h + Math.sin(this.t * 1.3 + b.p) * 0.4; yaw = (this.hd || 0) + Math.sin(this.t * 0.7 + b.p) * 0.15; fl = Math.sin(this.t * F.beat * 6.28 + b.p) * F.flap; }
      else { b.a += (dt * F.v) / b.r; let R = b.r * Z(1, 0.55, this.low || 0); x = this.at[0] + Math.sin(b.a) * R; z = this.at[1] + Math.cos(b.a) * R; y = base + b.h * Z(1, 0.42, this.low || 0) + Math.sin(this.t * 0.2 + b.p) * 3; yaw = b.a + 1.571; roll = -0.34; fl = 0.16 + Math.max(0, Math.sin(this.t * 0.5 + b.p) - 0.86) * 5 * Math.sin(this.t * 9) * 0.5; }
      V.set(x, y, z); S.setScalar(b.s); E.set(0, yaw, roll); M.compose(V, Q0.setFromEuler(E), S); this.body.setMatrixAt(i, M); for (let s of [1, -1]) { E.set(0, yaw, roll + fl * s); S.set(b.s * s, b.s, b.s); M.compose(V, Q0.setFromEuler(E), S); this.wing.setMatrixAt(i * 2 + (s < 0), M); } });
    for (let m of [this.body, this.wing, this.stand]) m?.visible && (m.instanceMatrix.needsUpdate = !0);
  }
  remove() { for (let m of [this.body, this.wing, this.stand]) m && (this.w.scene.remove(m), m.geometry.dispose()); }
};
{
  let render = wv.prototype.render, P = u3.prototype, upd = P.update;
  wv.prototype.render = function (e, ...a) { if (!this.fliers) { this.fliers = []; let R = this.region; if (R.safari && !R.ranch) this.fliers.push(new Fliers(this, `vulture`)); (R.flood !== void 0) && this.fliers.push(new Fliers(this, `egret`)); } for (let f of this.fliers) f.update(Math.min(e, 0.1), this.hunt); return render.call(this, e, ...a); };
  P.update = function (...a) { this.w.hunt = this; return upd.apply(this, a); }; let end = P.end; P.end = function (...a) { this.w.hunt = null; return end.apply(this, a); };
}

// ----- Every map has its own sound -----
{
  let P = ny.prototype, upd = P.update, bird = P.bird;
  let song = {
    // Larks and widowbirds over open grass
    plains: [(a, o) => { for (let i = 0; i < 9; i++) a.tone(o, { t: i * 0.11, f: 2600 + Math.random() * 1500, f2: 3400 + Math.random() * 900, dur: 0.07, v: 0.1 }); }, (a, o) => { for (let i = 0; i < 3; i++) a.tone(o, { t: i * 0.55, f: 1650, f2: 1250, dur: 0.3, v: 0.14, type: `triangle` }); }],
    // Turaco "go away", barbet duet
    miombo: [(a, o) => { a.tone(o, { f: 620, f2: 760, dur: 0.24, v: 0.2, type: `sawtooth`, form: 1100 }); a.tone(o, { t: 0.32, f: 700, f2: 420, f3: 380, dur: 0.75, v: 0.22, type: `sawtooth`, form: 900 }); }, (a, o) => { for (let i = 0; i < 8; i++) { a.tone(o, { t: i * 0.24, f: 860, dur: 0.1, v: 0.13 }); a.tone(o, { t: i * 0.24 + 0.12, f: 1140, dur: 0.09, v: 0.11 }); } }],
    // Fish eagle, jacana
    delta: [(a, o) => { [[0, 1900, 2300, 0.45], [0.5, 2100, 1500, 0.3], [0.85, 1900, 1350, 0.28], [1.15, 1750, 1250, 0.26]].forEach(([t, f, g, d]) => a.tone(o, { t, f, f2: g, dur: d, v: 0.17, type: `triangle`, vib: 40, vf: 16 })); }, (a, o) => { for (let i = 0; i < 7; i++) a.tone(o, { t: i * 0.1, f: 1500, f2: 1250, dur: 0.06, v: 0.12, type: `sawtooth`, form: 2100 }); }],
    // Rock thrush, jackal buzzard
    berg: [(a, o) => { [2100, 2500, 1900, 2300, 2700].forEach((f, i) => a.tone(o, { t: i * 0.19, f, f2: f * 0.92, dur: 0.16, v: 0.12 })); }, (a, o) => { a.tone(o, { f: 2300, f2: 1500, dur: 0.9, v: 0.15, type: `sawtooth`, form: 2400, a: 0.05 }); }],
    // Hadada ibis, hornbill
    valley: [(a, o) => { for (let i = 0; i < 3; i++) a.tone(o, { t: i * 0.42, f: 760, f2: 960, f3: 560, dur: 0.36, v: 0.24, type: `sawtooth`, form: 1250 }); }, (a, o) => { for (let i = 0; i < 9; i++) a.tone(o, { t: i * 0.19, f: 900 + i * 45, f2: 700 + i * 40, dur: 0.12, v: 0.13, type: `triangle` }); }],
  };
  P.bird = function () { let s = song[this.place]; if (!s || Math.random() < 0.35) return bird.call(this); let a = ty(0, 6.28), d = ty(20, 85), L = this.listener; s[Math.random() < 0.6 ? 0 : 1](this, this.out(L.x + Math.sin(a) * d, L.z + Math.cos(a) * d, 120, 0.55)); };
  P.update = function (dt, w, on) {
    let R = w.region; this.place = on && !R.ranch ? R.ambience : ``; upd.call(this, dt, w, on); if (!this.ok || !on || !song[R.ambience]) return; let c = this.timers, L = this.listener, dl = w.sky.daylight, rain = w.sky.w.rain, hr = w.sky.hour, at = (d) => { let a = Math.random() * 6.28; return [L.x + Math.sin(a) * d, L.z + Math.cos(a) * d]; }, set = (g, v) => g.setTargetAtTime(v, this.ctx.currentTime, 0.6), wind = w.sky.wind || 2;
    R.ambience === `plains` && set(this.L.wind.g, 0.08 + wind * 0.036); R.ambience === `berg` && (set(this.L.wind.g, 0.09 + wind * 0.045 * (0.7 + 0.5 * Math.sin(w.time * 0.23))), set(this.L.wind.f, 330 + wind * 80)); R.ambience === `miombo` && set(this.L.leaf.g, 0.012 + wind * 0.011);
    if (R.ambience === `valley` || R.ambience === `delta`) set(this.L.water.g, 0.1 * X(1 - w.terrain.creekDist(L.x, L.z) / 70) ** 1.5);
    // Cicadas in the hot hours, painted reed frogs at dusk
    if ((R.ambience === `miombo` || R.ambience === `valley`) && hr > 9.5 && hr < 17 && rain < 0.2 && (c.cica = (c.cica ?? 2) - dt) < 0) { c.cica = ty(1.6, 5); let o = this.out(...at(ty(8, 30)), 60, 0.4), d = ty(1.2, 2.6); this.burst(o, { f: 5200, f2: 5600, dur: d, v: 0.16, q: 16, a: d * 0.4 }); }
    if ((R.ambience === `delta` || R.ambience === `valley`) && (c.reed = (c.reed ?? 1) - dt) < 0) { c.reed = ty(0.18, 0.7) / Z(1, 0.1, dl); let o = this.out(...at(ty(10, 45)), 70, 0.45), f = 2700 + Math.floor(ty(0, 5)) * 190; this.tone(o, { f, f2: f * 1.03, dur: 0.09, v: 0.1 }); Math.random() < 0.4 && this.tone(o, { t: 0.3, f: f * 0.94, dur: 0.09, v: 0.08 }); }
  };
}
// Contracts and careers know the new animals and places
Object.assign(PLURAL, { springbok: `springbok`, gemsbok: `gemsbok`, blesbok: `blesbok`, bushbuck: `bushbuck`, lion: `lions`, leopard: `leopards`, elephant: `elephants`, whiterhino: `white rhinos`, hippo: `hippos`, croc: `crocodiles`, hyena: `hyenas`, jackal: `jackals`, baboon: `baboons`, ostrich: `ostriches`, guinea: `guineafowl` });
SMALL.push(`guinea`);
