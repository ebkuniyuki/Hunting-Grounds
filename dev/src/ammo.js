// ===== Ammunition you buy, two more bows and a crossbow, rifle stocks, and a GPS =====

// ----- Bows -----
Object.assign(ry, {
  longbow: { slot: `weapon`, name: `Ash longbow`, cal: `50 lb`, kind: `bow`, price: 190, level: 1, v: 57, drag: 0.0021, zero: 14, moa: 9, power: 0.72, mag: 6, cycle: 1.05, zoom: [1.8, 2.4], noise: 13, look: `bow`, stick: !0, ammo: `Arrows`, desc: `One piece of wood and a string. The quietest thing you can hunt with, and the quickest to shoot again. Get inside 20 yards.` },
  ridge70: { slot: `weapon`, name: `Ridge 70 compound`, cal: `70 lb`, kind: `bow`, price: 1350, level: 5, v: 99, drag: 0.0015, zero: 23, moa: 3.6, power: 1.08, mag: 5, cycle: 2, zoom: [2.8, 4], noise: 27, look: `bow`, dark: !0, ammo: `Arrows`, desc: `Heavier limbs and a flatter arrow. Enough for elk and kudu inside 50 yards.` },
  xbow2: { slot: `weapon`, name: `Backcountry crossbow`, cal: `460 fps`, kind: `bow`, price: 2150, level: 6, v: 140, drag: 0.0014, zero: 32, moa: 1.9, power: 1.2, mag: 3, cycle: 3.6, zoom: [3, 6], noise: 52, look: `crossbow`, rev: !0, ammo: `Bolts`, desc: `Limbs turned around for more push. The hardest-hitting quiet weapon there is, and the slowest to load.` },
});
ry.recurve.ammo = `Arrows`; ry.crossbow.ammo = `Bolts`;
SCOPES.pins5.fits.push(`ridge70`); SCOPES.xbow7.fits.push(`xbow2`); SCOPES.dot1.fits.push(`xbow2`); SCOPES.thermal.fits.push(`xbow2`);

// ----- Rifle stocks. raise: how fast the gun comes up. sway and kick: share that is left -----
var STOCKS = {
  stk_light: { slot: `stock`, name: `Carbon stock`, price: 620, level: 4, raise: 1.45, sway: 1.06, kick: 1.18, col: [0.085, 0.09, 0.095], desc: `Two pounds lighter. The rifle comes up almost half again as fast, for shots that do not wait.`, fits: [`bolt243`, `bolt308`, `mag300`] },
  stk_lam: { slot: `stock`, name: `Laminated stock`, price: 540, level: 3, raise: 0.86, sway: 0.88, kick: 0.68, col: [0.36, 0.23, 0.13], desc: `Layers of birch glued into one heavy piece. It soaks up a third of the kick and holds steadier.`, fits: [`bolt243`, `bolt308`, `mag300`, `r375`, `r416`] },
  stk_chas: { slot: `stock`, name: `Target chassis`, price: 1280, level: 6, raise: 0.74, sway: 0.76, kick: 0.82, moa: 0.8, col: [0.32, 0.3, 0.25], desc: `A stiff metal frame with a cheek rest set to fit you. Built for lying down and shooting far.`, fits: [`bolt243`, `bolt308`, `mag300`] },
};
PM.stk_light = [[`Comes up 45% faster`], [`Kicks 18% more`, `A little less steady`]]; PM.stk_lam = [[`A third less kick`, `12% less sway`], [`Comes up slower`]]; PM.stk_chas = [[`24% less sway`, `Groups 20% tighter`], [`Slow to raise`, `Too heavy for close, quick shots`]];
var mountStock = (s, k, w) => { let S = (s.stocks ||= {}); for (let q in S) S[q] === k && delete S[q]; STOCKS[k]?.fits.includes(w) && s.owned.includes(k) && (S[w] = k); };
var forceStock = null, stockOf = (id) => (forceStock ? STOCKS[forceStock] : STOCKS[l6.save?.stocks?.[id]]);
// Draws the stock on a bolt rifle. Returns false when the gun wears its own
function stockMesh(n, id, metal, F) {
  let S = stockOf(id); if (!S || ry[id].look !== `bolt`) return !1; let c = F ? F.stock : S.col, dk = [0.06, 0.06, 0.065], k = Object.keys(STOCKS).find((q) => STOCKS[q] === S);
  if (k === `stk_chas`) {
    n.box([0, -0.004, 0.2], [0.044, 0.046, 0.4], c); for (let i = 0; i < 5; i++) n.box([0, -0.004, 0.09 + i * 0.06], [0.047, 0.016, 0.034], dk);
    n.tube([{ p: [0, -0.02, -0.06], rx: 0.017, ry: 0.022 }, { p: [0, -0.12, -0.105], rx: 0.016, ry: 0.023 }], { radial: 7, sub: 1, color: () => dk }); n.box([0, 0.004, -0.17], [0.026, 0.03, 0.26], c); n.box([0, -0.07, -0.27], [0.022, 0.024, 0.16], c, 0, [0.42, 0, 0]);
    n.box([0, -0.035, -0.375], [0.028, 0.15, 0.028], dk); n.box([0, 0.034, -0.24], [0.03, 0.026, 0.13], dk); n.box([0, -0.075, 0.03], [0.022, 0.09, 0.06], dk); return !0;
  }
  let lam = k === `stk_lam`, w = lam ? 1.12 : 0.88, col = ({ x, y, z }) => (lam ? (Math.sin((y + z * 0.16) * 330) > 0 ? c.map((v) => v * 1.5) : c.map((v) => v * 0.72)) : c.map((v) => v * (0.85 + 0.3 * (Math.sin((y + z) * 190) * Math.sin((y - z) * 190) > 0))));
  n.tube([{ p: [0, -0.052, -0.42], rx: 0.021 * w, ry: 0.06 }, { p: [0, -0.022, -0.27], rx: 0.021 * w, ry: lam ? 0.05 : 0.034 }, { p: [0, -0.008, -0.1], rx: 0.02 * w, ry: 0.027 }, { p: [0, 0, 0.05], rx: 0.0235 * w, ry: 0.034 }, { p: [0, -0.002, 0.34], rx: (lam ? 0.0245 : 0.019) * w, ry: lam ? 0.031 : 0.025 }], { radial: 10, sub: 4, color: col });
  n.box([0, -0.052, -0.43], [0.04 * w, 0.115, 0.018], dk); lam || n.tube([{ p: [0, -0.02, -0.09], rx: 0.0165, ry: 0.022 }, { p: [0, -0.085, -0.125], rx: 0.0155, ry: 0.024 }], { radial: 7, sub: 1, color: col }); return !0;
}
// The two bow shapes that are not a compound
function bowMesh(n, id, r, wood) {
  if (!ry[id].stick) return !1; let c = ({ u, s }) => wood.map((v) => v * (0.88 + 0.16 * Math.sin(u * 30 + s * 9)));
  for (let e of [1, -1]) n.tube([{ p: [0, 0, 0.02], rx: 0.016, ry: 0.022 }, { p: [0, e * 0.1, 0.035], rx: 0.014, ry: 0.019 }, { p: [0, e * 0.45, 0.02], rx: 0.013, ry: 0.012 }, { p: [0, e * 0.72, -0.07], rx: 0.009, ry: 0.008 }, { p: [0, e * 0.82, -0.14], rx: 0.005 }], { radial: 7, sub: 3, color: c });
  n.tube([{ p: [0, -0.07, 0.034], rx: 0.02, ry: 0.024 }, { p: [0, 0.07, 0.034], rx: 0.02, ry: 0.024 }], { radial: 8, sub: 1, color: () => [0.2, 0.13, 0.08] }); r([0, 0.82, -0.14], [0, -0.82, -0.14], 0.0025, [0.85, 0.82, 0.7]); r([0.02, 0.03, -0.16], [0.02, 0.03, 0.6], 0.005, [0.6, 0.48, 0.3]); return !0;
}

// ----- Ammunition. The plain kind is always in the truck. The rest comes in boxes and gets used up -----
var LOADS = {
  std: { rifle: [`Soft point`, `The load every rifle is sighted for.`], shotgun: [`Field shot`, `A wide, even pattern.`], bow: [`Field broadheads`, `Sharp, plain and dependable.`] },
  bond: { for: `rifle`, name: `Bonded`, box: 20, price: 46, power: 1.15, drag: 0.97, up: `15% more power`, dn: ``, col: `#b5642c`, text: `Holds together and drives deep. For big animals and shots through the shoulder.` },
  match: { for: `rifle`, name: `Long-range`, box: 20, price: 54, drag: 0.78, moa: 0.75, power: 0.96, up: `Tighter groups, less drop and drift`, dn: `4% less power`, col: `#4a7f9c`, text: `A slick bullet that keeps its speed. For open country past 200 yards.` },
  sub: { for: `rifle`, name: `Subsonic`, box: 20, price: 42, v: 0.4, power: 0.58, noise: 0.42, zero: 46, fits: [`lever3030`, `bolt308`], up: `Less than half as loud`, dn: `Weak, and drops fast past 60 yards`, col: `#5f6b52`, text: `Slower than sound, so there is no crack. Close shots on hogs, coyotes and deer.` },
  tight: { for: `shotgun`, name: `Tight pattern`, box: 10, price: 26, moa: 0.68, up: `Reaches 15 yards farther`, dn: `Easier to miss up close`, col: `#7d5a94`, text: `The shot stays together longer. For turkeys that hang up and high geese.` },
  heavy: { for: `shotgun`, name: `Magnum`, box: 10, price: 32, pellets: 1.36, power: 1.12, noise: 1.12, kick: 1.3, up: `A third more shot, harder hits`, dn: `Louder, and it kicks`, col: `#a3392c`, text: `A long shell packed full. Fewer cripples on tough birds.` },
  wide: { for: `bow`, name: `Wide-cut broadheads`, box: 6, price: 48, power: 1.16, v: 0.97, moa: 1.12, up: `16% more power, short blood trails`, dn: `Drifts a little more`, col: `#b5642c`, text: `Two inches of blade. Leaves a trail you can follow.` },
  carbon: { for: `bow`, name: `Slim carbon shafts`, box: 6, price: 56, v: 1.09, moa: 0.8, power: 0.95, up: `Faster and flatter`, dn: `5% less power`, col: `#4a7f9c`, text: `Thin, stiff and quick. Forgives a bad guess at distance.` },
};
var amCal = (id) => ry[id].ammo || ry[id].cal, amKey = (id, k) => `${amCal(id)}|${k}`, bigBore = (id) => ry[id].power >= 2.2, boxOf = (id, k) => (bigBore(id) ? 10 : LOADS[k].box), boxPrice = (id, k) => Math.round((LOADS[k].price * (bigBore(id) ? 1.9 : id === `mag300` ? 1.3 : 1)) / 2) * 2;
var loadsFor = (id) => (id === `dart` ? [] : Object.keys(LOADS).filter((k) => k !== `std` && LOADS[k].for === ry[id].kind && (!LOADS[k].fits || LOADS[k].fits.includes(id)))), loadName = (id, k) => (k && k !== `std` ? LOADS[k].name : LOADS.std[ry[id].kind]?.[0] || ry[id].cal);
var roundsOf = (s, id, k) => (s.dev && DEV.o.ammo ? 99 : s.rounds?.[amKey(id, k)] || 0), loadOf = (s, id) => { let k = s.loadOf?.[id]; return k && LOADS[k] && loadsFor(id).includes(k) && roundsOf(s, id, k) > 0 ? k : `std`; };
var withLoad = (w, id, k) => { let L = LOADS[k]; if (!L || k === `std`) return w; w = { ...w, load: k }; for (let q of [`power`, `drag`, `moa`, `v`, `noise`]) L[q] && (w[q] *= L[q]); L.pellets && (w.pellets = Math.round(w.pellets * L.pellets)); L.zero && (w.zero = L.zero); w.soft = (w.soft || 1) * (L.kick || 1); return w; };
// What you would really be carrying, for the checks before a hunt
var packGun = (s, id) => withLoad(ry[id], id, loadOf(s, id));
{
  let base = scopedWeapon; scopedWeapon = (id, sc, can) => { let w = base(id, sc, can), S = STOCKS[l6.save?.stocks?.[id]]; if (S?.fits.includes(id)) { w.raise = S.raise; w.hold = S.sway; w.soft = S.kick; w.moa *= S.moa || 1; } return w; };
  let P = o2.prototype, eq = P.equip; P.equip = function (save, id, sc) { eq.call(this, save, id, sc); this.useLoad(save, save.owned.includes(id) ? loadOf(save, id) : `std`); };
  P.useLoad = function (save, k) { let id = this.weaponId; this.plain ||= {}; let w = scopedWeapon(id, this.weapon.scId, this.weapon.canId); this.weapon = withLoad(w, id, k); this.weapon.label = k === `std` ? `` : `${LOADS[k].name}, ${roundsOf(save, id, k)} left`; };
  let H = u3.prototype, fire = H.fire; H.fire = function () {
    let p = this.p, was = p.ammo, k = p.weapon.load, r = fire.call(this); if (!k || p.ammo >= was || p.weapon.load !== k) return r; let s = this.save, id = p.weaponId, q = amKey(id, k), L = LOADS[k];
    if (!(s.dev && DEV.o.ammo) && !(L.for === `bow` && Math.random() < 0.5)) s.rounds[q] = Math.max(0, (s.rounds[q] || 0) - 1); let n = roundsOf(s, id, k);
    if (n) p.weapon.label = `${L.name}, ${n} left`; else { p.useLoad(s, `std`); this.hud.toast(`That was the last ${L.name.toLowerCase()} ${L.for === `bow` ? `arrow` : `round`}. Back to ${loadName(id, `std`).toLowerCase()}.`); } return r;
  };
  H.swapLoad = function (k) { let p = this.p; if (this.m.lend || !(k === `std` || roundsOf(this.save, p.weaponId, k))) return; (this.save.loadOf ||= {})[p.weaponId] = k; p.useLoad(this.save, k); p.cool = Math.max(p.cool, 1.5); };
}
// ----- Saves -----
var fixPack = (s) => {
  let obj = (v) => (v && typeof v == `object` && !Array.isArray(v) ? v : {}); s.rounds = Object.fromEntries(Object.entries(obj(s.rounds)).filter(([k, v]) => LOADS[k.split(`|`)[1]] && Number.isFinite(+v) && +v > 0).map(([k, v]) => [k, Math.min(400, Math.floor(+v))]));
  s.loadOf = Object.fromEntries(Object.entries(obj(s.loadOf)).filter(([w, k]) => ry[w] && LOADS[k])); s.stocks = Object.fromEntries(Object.entries(obj(s.stocks)).filter(([w, k]) => STOCKS[k]?.fits.includes(w) && s.owned.includes(k)));
  s.pins = Object.fromEntries(Object.entries(obj(s.pins)).filter(([, L]) => Array.isArray(L)).map(([k, L]) => [k, L.filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.z)).slice(0, 6).map((p) => ({ x: p.x, z: p.z, n: String(p.n || `Pin`).replace(/[<>&"`]/g, ``).slice(0, 18) }))])); return s;
};
{ let was = py; py = (e) => { let s = was(e); return s && fixPack(s); }; let fresh = fy; fy = (n) => fixPack(fresh(n)); }
{ let now = loadNow, use = useLoad, same = sameLoad; loadNow = (s, n) => ({ ...now(s, n), am: s.loadOf?.[s.weapon] || `std`, stk: s.stocks?.[s.weapon] || `` });
  useLoad = (s, L) => { use(s, L); if (s.weapon !== L.weapon) return; L.am && ((s.loadOf ||= {})[L.weapon] = L.am); if (L.stk) mountStock(s, L.stk, L.weapon); else if (L.stk === ``) delete s.stocks?.[L.weapon]; };
  sameLoad = (s, L) => same(s, L) && (L.am === void 0 || L.am === (s.loadOf?.[s.weapon] || `std`)) && (L.stk === void 0 || L.stk === (s.stocks?.[s.weapon] || ``)); }

// ----- GPS -----
MOREGEAR.gps = { slot: `field`, name: `Handheld GPS`, price: 240, level: 2, desc: `Draws the way you walked, keeps six named pins on every map from hunt to hunt, and marks where you hit an animal.` };
Object.assign(iy, STOCKS, { gps: MOREGEAR.gps }); Object.assign(ay, STOCKS, { gps: MOREGEAR.gps }); for (let k of [`longbow`, `ridge70`, `xbow2`]) ay[k] = ry[k];
PM.gps = [[`Your path and pins on the hunt map`, `Marks where a hit animal stood`], [`Does not see animals`]];
var pinKey = (h) => (h.w.region.ranch ? `ranch:${h.w.region.ranch.plot}` : regionKey(h.w.region)), pinsOf = (h) => ((h.save.pins ||= {})[pinKey(h)] ||= []);
{
  let H = u3.prototype, up = H.update, land = H.land; H.update = function (dt) {
    let r = up.call(this, dt); if (this.save.owned.includes(`gps`) && !this.fly) { let p = this.p.pos, L = (this.path ||= []), e = L[L.length - 1]; if (!e || Math.hypot(e[0] - p.x, e[1] - p.z) > 7) { L.push([p.x, p.z]); L.length > 700 && (this.path = L.filter((_, i) => i % 2 || i > 600)); } } return r;
  };
  H.land = function (b, t) { let a = t.animal, at = a && [a.pos.x, a.pos.z], r = land.call(this, b, t); if (a && !a.dead && this.save.owned.includes(`gps`)) { this.hitPin = [...at, gv[a.g.species].short]; this.waypoint ||= at; this.note?.(`gpshit`, `Your GPS marked where it stood when you hit it.`, 5); } return r; };
  let ext = mapExtra; mapExtra = (cv, h) => {
    ext(cv, h); let f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), at = (v) => (v / m + 0.5) * d; if (!h.save.owned.includes(`gps`)) return;
    if (h.path?.length > 1) { f.beginPath(); for (let i = 0; i < h.path.length; i++) f[i && Math.hypot(h.path[i][0] - h.path[i - 1][0], h.path[i][1] - h.path[i - 1][1]) < 60 ? `lineTo` : `moveTo`](at(h.path[i][0]), at(h.path[i][1])); f.lineCap = f.lineJoin = `round`; f.setLineDash([]); f.strokeStyle = `#ffffffb8`; f.lineWidth = 4.6 * p; f.stroke(); f.strokeStyle = `#2b5f86`; f.lineWidth = 2.2 * p; f.setLineDash([6 * p, 5 * p]); f.stroke(); f.setLineDash([]); }
    let flag = (x, z, col, text) => { let X0 = at(x), Y0 = at(z); f.beginPath(); f.moveTo(X0, Y0); f.bezierCurveTo(X0 - 13 * p, Y0 - 13 * p, X0 - 9 * p, Y0 - 25 * p, X0, Y0 - 25 * p); f.bezierCurveTo(X0 + 9 * p, Y0 - 25 * p, X0 + 13 * p, Y0 - 13 * p, X0, Y0); f.fillStyle = col; f.fill(); f.strokeStyle = `#fff`; f.lineWidth = 1.8 * p; f.stroke(); f.beginPath(); f.arc(X0, Y0 - 16 * p, 3.4 * p, 0, 7); f.fillStyle = `#fff`; f.fill(); let r = X0 > d * 0.75; f.font = `700 ${13.5 * p}px 'National Park Variable', sans-serif`; f.textAlign = r ? `right` : `left`; f.lineWidth = 4 * p; f.strokeStyle = `#e6ead9`; f.strokeText(text, X0 + (r ? -13 : 13) * p, Y0 - 11 * p); f.fillStyle = col; f.fillText(text, X0 + (r ? -13 : 13) * p, Y0 - 11 * p); };
    for (let q of pinsOf(h)) flag(q.x, q.z, `#2b5f86`, q.n); h.hitPin && flag(h.hitPin[0], h.hitPin[1], `#9c2f22`, `Hit here`);
  };
}

// ----- Screens -----
var amIcon = (id, k) => { let L = LOADS[k], c = L?.col || `#a98545`, kind = ry[id].kind; return `<svg class="amic" viewBox="0 0 48 20" aria-hidden="true">${kind === `rifle` ? `<rect x="2" y="4" width="25" height="12" rx="1.5" fill="#c79a4b"/><path d="M27 5.5h4v9h-4z" fill="#b0863c"/><path d="M31 6h6q7 .6 9 4-2 3.400-9 4h-6z" fill="${c}"/>` : kind === `shotgun` ? `<rect x="2" y="3" width="12" height="14" rx="1.500" fill="#c79a4b"/><path d="M14 3.500h29q3 0 3 3v7q0 3-3 3h-29z" fill="${c}"/>` : `<path d="M2 10h33" stroke="#cdbb90" stroke-width="2.400"/><path d="M34 10l3-5 9 5-9 5z" fill="${c}"/><path d="M2 10l5-4.500h5l-4 4.500 4 4.500h-5z" fill="#e06a2b"/>`}</svg>`; };
var roundWord = (id, n = 2) => (ry[id].kind === `bow` ? (ry[id].look === `crossbow` ? `bolt` : `arrow`) : ry[id].kind === `shotgun` ? `shell` : `round`) + (n === 1 ? `` : `s`);
{
  let P = o6.prototype;
  P.ammoShop = function (s) {
    let guns = s.owned.filter((k) => ry[k] && k !== `dart`); if (!guns.length) return `<p class="muted">You do not own a gun yet.</p>`; guns.includes(this.amg) || (this.amg = guns.includes(s.weapon) ? s.weapon : guns[0]); let id = this.amg, cur = loadOf(s, id), W = ry[id], S = LOADS.std[W.kind], twins = guns.filter((k) => k !== id && amCal(k) === amCal(id)), wild = s.dev && DEV.o.ammo;
    let row = (k, name, text, up, dn, right) => `<div class="amr" aria-current="${cur === k}">${amIcon(id, k)}<div><h3>${name}</h3><p>${text}</p>${up || dn ? `<ul class="pm">${up ? `<li class="up">${up}</li>` : ``}${dn ? `<li class="dn">${dn}</li>` : ``}</ul>` : ``}</div><div class="amb">${right}</div></div>`, use = (k) => (cur === k ? `<span class="good"><b>Loaded</b></span>` : `<button class="btn alt sm" data-do="loadup:${k}:${id}">Load it</button>`);
    return `<p class="lead">Plain ammunition is always in the truck and costs nothing. Special loads come by the box and get used up as you shoot.</p><div class="seg" role="group" aria-label="Gun">${guns.map((k) => chip(`amgun:${k}`, ry[k].name, k === id)).join(``)}</div><p class="muted">${W.name}, ${W.cal}.${twins.length ? ` The same ${roundWord(id)} fit your ${twins.map((k) => ry[k].name.toLowerCase()).join(` and `)}.` : ``}${W.kind === `bow` ? ` About half the ${roundWord(id)} you shoot can be used again.` : ``}</p>
${row(`std`, S[0], S[1], ``, ``, `<span class="muted">No charge</span>${use(`std`)}`)}${loadsFor(id).map((k) => { let L = LOADS[k], n = roundsOf(s, id, k), p = boxPrice(id, k); return row(k, L.name, L.text, L.up, L.dn, `<span class="${n ? `` : `muted`}"><b>${wild ? `No limit` : n}</b>${wild ? `` : ` ${roundWord(id, n)}`}</span><button class="btn sm" data-do="buybox:${k}:${id}" ${s.money < p || n >= 200 ? `disabled` : ``}>Box of ${boxOf(id, k)}, ${t6(p)}</button>${n ? use(k) : ``}`); }).join(``)}`;
  };
  let again = function (ui) { ui.name === `shop` ? ui.keepScroll(() => ui.do_shop()) : ui.name === `prep` ? ui.do_prep() : ui.name === `map` ? ui.do_map() : 0; };
  P.do_amgun = function (k) { this.amg = k; this.do_shop(); };
  P.do_loadup = function (k, id) { let s = this.g.save; id ||= s.weapon; if (k !== `std` && !roundsOf(s, id, k)) return; (s.loadOf ||= {})[id] = k; this.g.audio.ui(`note`); this.g.persist(); again(this); };
  P.do_buybox = function (k, id) { let s = this.g.save, p = boxPrice(id, k), key = amKey(id, k); if (!loadsFor(id).includes(k) || s.money < p || roundsOf(s, id, k) >= 200) return; s.money -= p; s.rounds[key] = (s.rounds[key] || 0) + boxOf(id, k); (s.loadOf ||= {})[id] = k; this.g.audio.ui(`buy`); this.g.persist(); again(this); };
  P.do_stock = function (k, w) { let s = this.g.save; k ? mountStock(s, k, w) : delete s.stocks[w]; this.g.persist(); this.g.tryOn = null; this.g.showcase(null); this.do_item(this.itemk); };
  let buy = P.do_buyit; P.do_buyit = function (k) { let s = this.g.save, had = s.owned.includes(k); STOCKS[k] && !had && s.money >= priceOf(k) && r4(s.xp) >= ay[k].level && (this.newStock = k); let r = buy.call(this, k); if (this.newStock === k && s.owned.includes(k)) { let w = STOCKS[k].fits.includes(s.weapon) && !s.stocks[s.weapon] ? s.weapon : 0; if (w) { mountStock(s, k, w); this.g.persist(); this.do_item(k, `Bought, and on your ${ry[w].name.toLowerCase()}.`); } } this.newStock = null; return r; };
  P.ammoRow = function (s, id) { let cur = loadOf(s, id), L = loadsFor(id); return L.length ? `<div class="kitrow amk"><div class="pic">${amIcon(id, cur)}</div><div><small class="muted">Ammunition</small><b>${loadName(id, cur)}${cur === `std` ? `` : `, ${roundsOf(s, id, cur)} left`}</b><div class="seg">${[`std`, ...L.filter((k) => roundsOf(s, id, k))].map((k) => chip(`loadup:${k}:${id}`, loadName(id, k), k === cur)).join(``)}</div><button class="linkb" data-do="shop:ammo">Buy special loads</button></div></div>` : ``; };
  let map = P.do_map; P.do_map = function () {
    map.call(this); let h = this.g.hunt, side = this.el.querySelector(`aside`); if (!h || !side || h.scouting) return; let s = this.g.save, p = h.p, id = p.weaponId, out = ``;
    let L = h.m.lend || h.m.photoOnly ? [] : loadsFor(id).filter((k) => roundsOf(s, id, k)); if (L.length) out += `<div class="amm"><b>Ammunition</b><div class="seg">${[`std`, ...L].map((k) => chip(`fieldload:${k}`, k === `std` ? loadName(id, k) : `${LOADS[k].name} ${roundsOf(s, id, k)}`, (p.weapon.load || `std`) === k)).join(``)}</div></div>`;
    if (s.owned.includes(`gps`)) { let N = pinsOf(h); out += `<div class="gps"><b>GPS pins</b> <small class="muted">${N.length} of 6</small>${N.map((q, i) => `<div class="ln"><input value="${e6(q.n)}" maxlength="18" aria-label="Name of pin ${i + 1}" data-pin="${i}"><button class="btn alt sm" data-do="pingo:${i}">Go</button><button class="btn alt sm" data-do="pindel:${i}" aria-label="Remove ${e6(q.n)}">Remove</button></div>`).join(``)}${N.length < 6 ? `<div class="devb"><button class="btn alt sm" data-do="pinhere">Pin where I am</button>${h.waypoint ? `<button class="btn alt sm" data-do="pinway">Pin the waypoint</button>` : ``}</div>` : `<p class="muted">Remove one to add another.</p>`}${h.hitPin ? `<p><button class="linkb" data-do="pinhit">Go to where you hit the ${e6(h.hitPin[2].toLowerCase())}</button></p>` : ``}</div>`; }
    out && (side.lastElementChild ? side.lastElementChild.insertAdjacentHTML(`beforebegin`, out) : (side.innerHTML += out));
  };
  let pin = (ui, x, z) => { let N = pinsOf(ui.g.hunt), i = 1; if (N.length >= 6) return; while (N.some((q) => q.n === `Pin ${i}`)) i++; N.push({ x: +x.toFixed(1), z: +z.toFixed(1), n: `Pin ${i}` }); ui.g.audio.ui(`note`); ui.g.persist(); ui.do_map(); };
  Object.assign(P, {
    do_fieldload(k) { this.g.hunt.swapLoad(k); this.g.persist(); this.do_map(); }, do_pinhere() { let p = this.g.player.pos; pin(this, p.x, p.z); }, do_pinway() { let w = this.g.hunt.waypoint; w && pin(this, w[0], w[1]); },
    do_pingo(i) { let h = this.g.hunt, q = pinsOf(h)[+i]; q && (h.waypoint = [q.x, q.z]); this.do_map(); }, do_pindel(i) { pinsOf(this.g.hunt).splice(+i, 1); this.g.persist(); this.do_map(); }, do_pinhit() { let h = this.g.hunt; h.hitPin && (h.waypoint = h.hitPin.slice(0, 2)); this.do_map(); },
  });
  document.addEventListener(`change`, (e) => { let i = e.target.dataset?.pin, h = l6.hunt; if (i === void 0 || !h) return; let q = pinsOf(h)[+i], v = e.target.value.replace(/[<>&"`]/g, ``).trim().slice(0, 18); if (q) { q.n = v || q.n; l6.persist(); l6.ui.do_map(); } });
}
// Thumbnails for the stocks and the GPS
{ let old = kitMesh; kitMesh = (k) => {
  if (STOCKS[k]) { forceStock = k; try { return e2(`bolt308`, ``, ``); } finally { forceStock = null; } }
  if (k !== `gps`) return old(k); let b = new p0(), body = $(0x3b4a3a), dk = $(0x1c2022); b.box([0, 0, 0], [0.62, 1.05, 0.24], body); b.box([0, 0.14, 0.125], [0.48, 0.56, 0.02], [0.66, 0.74, 0.6]); b.box([0, -0.34, 0.13], [0.34, 0.16, 0.03], dk); b.tube([{ p: [0.2, 0.5, -0.02], rx: 0.075 }, { p: [0.2, 0.84, -0.02], rx: 0.065 }], { radial: 10, sub: 1, color: () => dk, ref: [1, 0, 0] }); for (let [x, y, w, h] of [[-0.1, 0.2, 0.03, 0.26], [0, 0.32, 0.22, 0.03], [0.1, 0.18, 0.03, 0.3]]) b.box([x, y, 0.138], [w, h, 0.006], [0.17, 0.37, 0.52]); b.box([-0.1, 0.05, 0.14], [0.07, 0.07, 0.008], [0.7, 0.2, 0.12]);
  let g = new ci(), m = lv(b); m.material = new xu({ vertexColors: !0 }); g.add(m); return g;
}; }
Object.assign(l6, { gun: { E4, T4, e3 } });
Object.assign(l6.r2, { guestPay: (R) => guestPay(R) });
