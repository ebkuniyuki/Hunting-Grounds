// ===== Bought with real money, through Apple. Only in the app build; the web version keeps its practice store. =====
// Packs: bought once, looks only, Apple remembers them. Tokens: bought as often as you like and traded for game money, kept by the app (Wallet.swift).
// Rules: everything is shown before paying, nothing is random, nothing runs out, and all that tokens can buy can also be earned by playing.
// Apple shows the payment sheet (app/ios/App/App/Purchases.swift). The game only asks what is owned.
// Product IDs can never be changed or used again once they are made in App Store Connect.
var PACKID = `io.github.ebkuniyuki.outdoors.`;
var LOOKS = {
  highcountry: { name: `High Country pack`, say: `Evening light on the peaks, bare rock and yellow larches.`,
    prints: { alpen: [`Alpenglow`, [0x8d6f7a, 0xc79a92, 0x4a4252, 0xe3c3a8], [10, 5]], granite: [`Granite`, [0x77797a, 0xa2a3a0, 0x4b4e51, 0xc6c4bd], [7, 8]], larch: [`Yellow Larch`, [0x3d4a2f, 0xc99a35, 0x27301f, 0x7f8a4a], [15, 5]] },
    fins: { fin_storm: [`Storm blue finish`, [0.17, 0.21, 0.27], [0.3, 0.36, 0.44]], fin_birch: [`Pale birch finish`, [0.66, 0.56, 0.42], [0.2, 0.2, 0.21]] },
    paints: { 101: [`Glacier`, 0x8fb3c4], 102: [`Larch gold`, 0xc08a2b] } },
  savanna: { name: `Savanna pack`, say: `Red sand, old baobabs and the green bark of fever trees.`,
    prints: { baobab: [`Baobab`, [0x8b6f62, 0xb89a86, 0x574339, 0xd4bfa6], [16, 4]], redsand: [`Red Sand`, [0xa04f2e, 0xc77a4b, 0x6e3420, 0xdda878], [5, 9]], fever: [`Fever Tree`, [0x8a9440, 0xb9bd62, 0x545c2a, 0xdcd79a], [12, 6]] },
    fins: { fin_lead: [`Dark leadwood finish`, [0.1, 0.085, 0.075], [0.42, 0.38, 0.3]], fin_copper: [`Old copper finish`, [0.3, 0.17, 0.1], [0.55, 0.33, 0.2]] },
    paints: { 111: [`Red earth`, 0x9c4a2a], 112: [`Fever green`, 0xa7ad4f] } },
  blackwater: { name: `Blackwater pack`, say: `Cypress knees, duckweed and the blue of a heron.`,
    prints: { knee: [`Cypress Knee`, [0x5a5348, 0x7f7768, 0x33302b, 0x6d7a5c], [18, 4]], weed: [`Duckweed`, [0x6f8f35, 0x9cb94c, 0x3c5122, 0x26331c], [13, 13]], heron: [`Blue Heron`, [0x5f7688, 0x93a7b3, 0x364654, 0xcdd3d2], [8, 11]] },
    fins: { fin_drift: [`Driftwood finish`, [0.45, 0.42, 0.37], [0.26, 0.27, 0.28]], fin_night: [`Night black finish`, [0.05, 0.05, 0.055], [0.08, 0.08, 0.09]] },
    paints: { 121: [`Deep teal`, 0x1f5f63], 122: [`Cypress`, 0x5e6b52] } },
  // The looks the website sells in its practice store. Here each one can be earned with game money (host.js), and this pack is a shortcut to all of them.
  fallcamp: { name: `Fall Camp pack`, say: `Ember leaves, the first frost and the last blue light, with four classic gun finishes.`, earn: 1,
    prints: { ember: 1, frost: 1, dusk: 1 }, fins: { fin_walnut: 1, fin_sand: 1, fin_olive: 1, fin_silver: 1 }, paints: {} },
};
// One token is worth this much game money. The number of tokens is the end of the product ID; Purchases.swift reads it from there.
var TOKEN = 100, TOKENS = { 50: `Pouch of tokens`, 300: `Box of tokens`, 700: `Crate of tokens` };
// PACKOF: pieces that only a pack has. EARNOF: pieces a pack gives that can also be earned.
var PACKOF = {}, EARNOF = {};
for (let id in LOOKS) {
  let L = LOOKS[id]; L.goods = [];
  if (L.earn) { for (let k of [...Object.keys(L.prints).map((k) => `p_` + k), ...Object.keys(L.fins)]) { EARNOF[k] = id; L.goods.push(k); } continue; }
  for (let k in L.prints) { let [name, c, f] = L.prints[k]; PRINTS[k] = { name, price: 0, gold: 1, on: [], where: ``, c, f }; ay[`p_` + k] = { slot: `g_print`, name: `${name} camo pattern`, price: 0, gold: 1, level: 1, print: k, cosmetic: 1, desc: `Looks only. Every camo piece can wear it.` }; PACKOF[`p_` + k] = id; L.goods.push(`p_` + k); }
  for (let k in L.fins) { let [name, stock, metal] = L.fins[k]; FINISH[k] = { name, gold: 1, stock, metal }; ay[k] = { slot: `finish`, name, price: 0, gold: 1, level: 1, cosmetic: 1, desc: `Looks only. Put it on any gun you own from its page in the shop.` }; PACKOF[k] = id; L.goods.push(k); }
}
// A pattern needs something to sit on, so every pack comes with a camo shirt. It hides you no better than the free field shirt.
var PACKTEE = gar_(`top`, `Saltlick`, `Camo field shirt`, 1, 1, `Comes with every pack. The same as the plain field shirt, in any camo pattern.`, { camo: 1, gold: 1, cosmetic: 1 });
var packTee = (on) => Object.defineProperty(GARB, `t_pack`, { value: PACKTEE, enumerable: on, configurable: !0 }); packTee(!1); ay.t_pack = PACKTEE; PACKOF.t_pack = `any`;
{ let was = wearStats; wearStats = (s, ...a) => was(wearing(s).top === `t_pack` ? { ...s, wear: { ...s.wear, top: `t_field` } } : s, ...a); }
// known: what Apple says is owned, or null while it has not answered. Until it answers, nothing is given and nothing is taken away.
var PACKS = { known: null, tokens: 0, price: {}, shop: ``, allowed: !0, busy: ``, note: ``, bad: !1, waiting: {} };
// Sporting Grounds: bought once, like a pack, but a way to play and not a look. Remembered here so that a silent App Store never locks someone out who paid.
var passWas = !1; try { passWas = !!ly.getItem(`hg_pass`); } catch {}
var packOwned = (id) => (id === `any` ? Object.keys(LOOKS).some(packOwned) : !!PACKS.known?.includes(PACKID + id));
// A pack belongs to the Apple Account and not to one career, so every career that opens gets what is owned and loses what was refunded
function packSync(s) {
  if (!s || !PACKS.known) return s;
  for (let k in PACKOF) { let at = s.owned.indexOf(k), own = packOwned(PACKOF[k]); own ? at < 0 && s.owned.push(k) : at >= 0 && s.owned.splice(at, 1); }
  // s.given: what a pack gave and the player had not earned. Only that goes away again after a refund.
  let given = (Array.isArray(s.given) ? s.given : []).filter((k) => EARNOF[k] && s.owned.includes(k));
  for (let k in EARNOF) { let own = packOwned(EARNOF[k]); if (own && !s.owned.includes(k)) { s.owned.push(k); given.push(k); } else if (!own && given.includes(k)) { s.owned.splice(s.owned.indexOf(k), 1); given.splice(given.indexOf(k), 1); } }
  given.length ? (s.given = given) : delete s.given;
  for (let w in s.finish || {}) (PACKOF[s.finish[w]] || EARNOF[s.finish[w]]) && !s.owned.includes(s.finish[w]) && delete s.finish[w];
  return s;
}
function packKnow(ids, tokens) {
  if (Number.isFinite(tokens)) PACKS.tokens = tokens; if (!Array.isArray(ids)) return; PACKS.known = ids.filter((e) => typeof e == `string`);
  for (let id in LOOKS) { packOwned(id) && delete PACKS.waiting[id]; for (let i in LOOKS[id].paints) packOwned(id) ? (PAINTS[i] = LOOKS[id].paints[i]) : delete PAINTS[i]; }
  packTee(packOwned(`any`)); l6.save && packSync(l6.save); { let was = passWas; passWas = packOwned(`sporting`); passWas && delete PACKS.waiting.sporting; if (was !== passWas) { try { passWas ? ly.setItem(`hg_pass`, `1`) : ly.removeItem(`hg_pass`); } catch {} passWas && l6.ui?.passGot(); } }
}
{ let was = py, fresh = fy, code = xy; py = (e) => packSync(was(e)); fy = (n) => packSync(fresh(n)); xy = (s) => { let o = { ...s, owned: s.owned.filter((k) => !PACKOF[k] && !s.given?.includes(k)) }; delete o.owe; delete o.given; return code(o); }; }
// A trade is written into the career before the tokens are taken. If the game is closed in between, this finishes it at the next start.
async function packSettle(s) {
  let o = s?.owe; if (!o || !HOST) return; if (!(o.n > 0) || typeof o.id != `string`) { delete s.owe; return; }
  try { let r = await HOST.spent({ id: o.id }); if (s.owe !== o || typeof r?.done != `boolean`) return; delete s.owe; r.done && (s.money += o.n * TOKEN); Number.isFinite(r.tokens) && (PACKS.tokens = r.tokens); l6.save === s && l6.persist(); } catch {}
}
{ let L = Object.getPrototypeOf(l6), boot = L.boot, use = L.useSlot; L.boot = async function (...a) { let r = await boot.apply(this, a); packSettle(this.save); return r; }; L.useSlot = async function (...a) { let r = await use.apply(this, a); packSettle(this.save); return r; }; }
// The player's age group, asked at every start and kept only while the game runs (app/ios/App/App/AgeCheck.swift). iOS tells it where a law asks for it.
// Under 13: nothing on the paid page can be bought. Everyone but known adults is asked to check with a parent. What was already paid for always works.
var AGE = { group: ``, asking: null };
var ageGroup = (r) => (r?.state !== `shared` ? ([`free`, `declined`].includes(r?.state) ? r.state : `none`) : r.from >= 18 ? `adult` : r.from >= 13 ? `teen` : r.from >= 0 || r.to >= 0 ? `child` : `none`);
var ageAsk = () => (AGE.asking ||= hostDo(`age`).catch(() => null).then((r) => { AGE.asking = null; AGE.group = ageGroup(r); return AGE.group; }));
// Nothing from a pack can be had with game money
{ let was = _4; _4 = (s, k) => (PACKOF[k] ? !1 : was(s, k)); }
// The look being tried on in the shop
{ let was = finishOf; finishOf = (id) => FINISH[l6.tryOn?.fin] || was(id); }
// A finish is shown on a real gun: the one being carried, or the first rifle
var packShowGun = (s) => (ry[s.weapon].kind === `rifle` ? s.weapon : `lever3030`);
{ let was = l6.thumb; l6.thumb = function (k) { if (!(PACKOF[k] || EARNOF[k]) || !FINISH[k]) return was.call(this, k); let s = this.save, worn = s.finish, gun = packShowGun(s); s.finish = { [gun]: k }; try { return this.weaponShot(gun); } finally { s.finish = worn; } }; }
DEPTS.packs = [`Tokens and looks`];
{
  let P = o6.prototype, shop = P.do_shop, item = P.do_item, buy = P.do_buyit, ask = async (name, o) => { let r = HOST?.[name]?.(o || {}); if (!r) throw new Error(`no store`); return r; };
  let here = (ui) => (ui.name === `shop` && ui.tab === `packs`) || (ui.name === `fit` && !!ui.el.querySelector(`[data-pack]`)) || (ui.name === `sportbuy` && !!ui.el.querySelector(`[data-pass]`));
  let draw = () => { let ui = l6.ui; if (ui && here(ui)) ui.name === `sportbuy` ? ui.do_sportbuy(ui.buyk) : ui.name === `shop` ? ui.do_shop(`packs`) : ui.do_pack(ui.packId, ui.packK); };
  let say = (t, bad) => { PACKS.note = t || ``; PACKS.bad = !!bad; };
  // The page waits for the age group, but not for ever
  let aged = () => { if (AGE.group && AGE.group !== `none`) return; ageAsk().then(draw); setTimeout(() => { AGE.group || ((AGE.group = `none`), draw()); }, 2e4); }, young = () => AGE.group === `child`;
  // Prices come from Apple, in the player's own money, and only when the page is open
  let prices = async () => {
    if (PACKS.shop === `asking`) return; PACKS.shop = `asking`; draw(); let late;
    try { let r = await Promise.race([ask(`products`, { ids: [...Object.keys(TOKENS).map((n) => `${PACKID}tokens.${n}`), ...Object.keys(LOOKS).map((id) => PACKID + id), PACKID + `sporting`] }), new Promise((_, no) => { late = setTimeout(no, 2e4, new Error(`slow`)); })]); PACKS.price = {}; for (let e of r?.items || []) typeof e?.price == `string` && (PACKS.price[e.id] = e.price); PACKS.allowed = r?.allowed !== !1; PACKS.shop = `ready`; }
    catch { PACKS.shop = `off`; } clearTimeout(late); draw();
  };
  let owned = async () => { try { let r = await ask(`owned`); packKnow(r?.ids, r?.tokens); draw(); } catch {} };
  let note = () => (PACKS.note ? `<p class="${PACKS.bad ? `bad` : `good`}" role="status"><b>${PACKS.note}</b></p>` : ``);
  let count = (L) => `${[[L.prints, `camo patterns`], [L.fins, `gun finishes`], [L.paints, `vehicle paints`]].map(([o, n]) => [Object.keys(o).length, n]).filter(([n]) => n).map((e) => e.join(` `)).join(`, `)} and a camo shirt`;
  let store = () => (young() ? `` : !AGE.group ? `<p class="muted">Asking iOS for your age group.</p>` : !PACKS.allowed ? `<p class="muted">Purchases are turned off on this device.</p>` : PACKS.shop === `off` ? `<p class="muted">The App Store did not answer. Check your connection.</p><button class="btn alt sm" data-do="packask">Try again</button>` : ``);
  let swatch = (c) => `<i style="display:block;width:100%;height:100%;border-radius:3px;background:#${c.toString(16).padStart(6, `0`)}"></i>`;
  let many = (n) => `${n.toLocaleString(`en-US`)} token${n === 1 ? `` : `s`}`, tag = (id) => PACKS.price[id] ? e6(PACKS.price[id]) : PACKS.shop === `asking` ? `Asking for the price` : PACKS.shop === `ready` ? `Not for sale right now` : ``;
  // Tokens: what you have, trading them, and buying more. When the player came here short of money, that comes first.
  let tokens = (ui) => {
    let T = PACKS.tokens, N = ui.need, off = PACKS.busy ? `disabled` : ``, want = N ? Math.ceil(N.n / TOKEN) : 0, swap = (n, name) => `<button class="btn alt" data-do="trade:${n}" ${off}>Trade ${name || n} for ${t6(n * TOKEN)}</button>`;
    return `<h3>Tokens</h3><p>One token is worth ${t6(TOKEN)} of game money. You never need them: everything they pay for can be earned by hunting. They do not raise your level.</p>${N ? `<article class="good-i"><p>You are <b>${t6(N.n)}</b> short. That is ${many(want)}, and you have ${T}.</p><div class="devb">${T >= want ? `<button class="btn" data-do="trade:${want}" ${off}>Trade ${many(want)} for ${t6(want * TOKEN)}</button>` : ``}<button class="btn alt" data-do="cashback">Go back</button></div></article>` : ``}<p>You have <b>${many(T)}</b>${PACKS.busy === `trade` ? `. Trading` : ``}</p>${T > 0 ? `<div class="devb">${[10, 50].filter((n) => T > n).map((n) => swap(n)).join(``)}${swap(T, T > 1 ? `all ${T}` : ``)}</div>` : ``}${young() ? `` : `<div class="lock">${Object.entries(TOKENS).map(([n, name]) => { let id = `${PACKID}tokens.${n}`, p = PACKS.price[id]; return `<button data-do="tokbuy:${n}" ${p && PACKS.allowed && AGE.group && !PACKS.busy && !PACKS.waiting[id] ? `` : `disabled`}><b>${name}</b><span>${many(+n)}, worth ${t6(n * TOKEN)}</span><b>${PACKS.busy === id ? `Waiting for Apple` : PACKS.waiting[id] ? `Waiting for approval` : p ? `Buy for ${tag(id)}` : tag(id)}</b></button>`; }).join(``)}</div>`}`;
  };
  P.do_shop = function (tab) {
    if (tab ? tab !== `packs` : this.tab !== `packs`) { say(); this.need = null; return shop.call(this, tab); }
    let stay = this.name === `shop` && this.tab === `packs`, top = stay ? this.el.querySelector(`.body`)?.scrollTop || 0 : 0, s = this.g.save, sold = Object.entries(LOOKS).filter(([id]) => !young() || packOwned(id)); this.tab = `packs`; this.g.tryOn = null; this.g.showcase(null);
    this.show(`shop`, `<section class="sheet store">${i6(`Tokens and looks`, `${t6(s.money)}<span class="gm">game money</span>`)}<div class="floor"><nav class="depts" aria-label="Departments">${Object.entries(DEPTS).map(([k, n]) => `<button data-do="shop:${k}" aria-current="${k === `packs`}">${n[0]}</button>`).join(``)}</nav><div class="body"><p class="lead">Things on this page cost real money.${young() ? ` You are under 13, so nothing here can be bought. Tokens and packs that are already yours still work.` : AGE.group === `adult` ? `` : ` If you are under 18, ask a parent or guardian before you buy.`}</p>${note()}${tokens(this)}${sold.length ? `<h3>Packs of looks</h3><p>They change how things look and never help you hunt. You pay once, and a pack is yours in every career.</p>` : ``}<div class="goods">${sold.map(([id, L]) => { return `<article class="good-i bun"><div class="strip">${L.goods.map((k) => this.picOf(k)).join(``)}</div><h3>${L.name}</h3><p>${L.say}</p><span class="muted">${count(L)}</span><div class="row"><span class="price">${packOwned(id) ? `<span class="good">Yours</span>` : PACKS.waiting[id] ? `Waiting for approval` : tag(PACKID + id)}</span><button class="btn alt sm" data-do="pack:${id}">See it</button></div></article>`; }).join(``)}</div><h3>Sporting Grounds</h3><div class="ln"><span>Nine shooting sports with their own classes, bird dog and records. Pay once.</span>${passWas ? `<b class="good">Yours</b>` : `<button class="btn alt sm" data-do="sportbuy">See it</button>`}</div>${store()}<div class="devb">${young() ? `` : `<button class="btn alt" data-do="passredeem" ${PACKS.busy ? `disabled` : ``}>Redeem a code</button>`}<button class="btn alt" data-do="packback" ${PACKS.busy ? `disabled` : ``}>${PACKS.busy === `restore` ? `Asking Apple` : `Restore purchases`}</button></div><p class="muted">Bought a pack on another device, or installed the game again? Restore brings your packs back for free, with the same Apple Account. Tokens cannot be restored. They stay on this device and in its backup.</p></div></div></section>`);
    this.fillPics(); let c = this.el.querySelector(`.depts [aria-current=true]`); c && (c.parentElement.scrollLeft = c.offsetLeft - 60); this.el.querySelector(`.body`).scrollTop = top; PACKS.shop || prices(); stay || aged();
  };
  // One pack, with every piece shown on the hunter, a gun or a vehicle before paying
  P.do_pack = function (id, k) {
    let L = LOOKS[id]; if (!L || (young() && !packOwned(id))) return this.do_shop(`packs`); if (this.name === `shop`) this.shopTop = this.el.querySelector(`.body`)?.scrollTop || 0; id !== this.packId && this.name !== `shop` && say();
    let top = this.name === `fit` && this.packId === id ? this.el.querySelector(`.body`)?.scrollTop || 0 : 0, s = this.g.save, own = packOwned(id), p = PACKS.price[PACKID + id], all = [...L.goods, ...Object.keys(L.paints)]; all.includes(k) || (k = all[0]); this.packId = id; this.packK = k;
    if (L.paints[k]) { let V = garageOf(s); this.g.tryOn = null; this.g.showVehicle({ k: V.k, V: V.V, up: V.up, paint: L.paints[k][1] }); }
    else { let e = ay[k], gun = packShowGun(s); this.g.tryOn = e.print ? { top: `t_pack`, vest: `v_none`, print: e.print } : { gun, fin: k, dye: { ...s.wear?.dye, fin: k } }; this.g.showHunter(); }
    let row = (q) => { let paint = L.paints[q]; return `<button data-do="packsee:${q}" aria-pressed="${q === k}">${paint ? `<div class="pic">${swatch(paint[1])}</div>` : this.picOf(q)}<b>${paint ? `${paint[0]} paint` : ay[q].name}</b>${L.earn && !own && s.owned.includes(q) ? `<small class="good">Yours already</small>` : ``}</button>`; };
    let use = L.paints[k] ? [`garage`, `Paint a vehicle`] : ay[k].print ? [`packwear:${k}`, `Wear this pattern`] : [`item:${k}`, `Put it on a gun`];
    let done = L.earn && !own && L.goods.every((q) => s.owned.includes(q)), pay = done ? `<p><b class="good">You have all of these already,</b> so there is nothing to buy here.</p><div class="devb"><button class="btn" data-do="${use[0]}">${use[1]}</button><button class="btn alt" data-do="backshop">Back to the shop</button></div>`
      : own ? `<p><b class="good">This pack is yours.</b> You can use it in every career.</p><div class="devb"><button class="btn" data-do="${use[0]}">${use[1]}</button><button class="btn alt" data-do="backshop">Back to the shop</button></div>`
      : `<dl class="facts"><div><dt>Price</dt><dd>${p ? e6(p) : PACKS.shop === `asking` ? `Asking the App Store` : `Not available`}</dd></div><div><dt>Paid with</dt><dd>Real money, once, through Apple</dd></div><div><dt>Helps you hunt</dt><dd>No, looks only</dd></div></dl>${AGE.group === `adult` ? `` : `<p class="muted">If you are under 18, ask a parent or guardian before you buy.</p>`}${PACKS.waiting[id] ? `<p class="muted">Waiting for approval. The pack opens by itself when it is approved.</p>` : ``}${store()}<div class="devb"><button class="btn" data-do="packbuy:${id}" ${p && PACKS.allowed && AGE.group && !PACKS.busy && !PACKS.waiting[id] ? `` : `disabled`}>${PACKS.busy === id ? `Waiting for Apple` : p ? `Buy for ${e6(p)}` : `Buy`}</button><button class="btn alt" data-do="backshop">Not now</button></div>`;
    this.show(`fit`, `<section class="sheet side" data-pack="${id}">${i6(L.name, ``, `backshop`)}<div class="body"><p>${L.say} ${count(L)}.</p>${L.earn && !own ? `<p>You can also earn each look with game money, from level 3. The pack opens them all at once.</p>` : ``}${note()}${FINISH[k] ? this.picOf(k, `big wide`) : ``}<div class="lock">${all.map(row).join(``)}</div><div class="buybox">${pay}</div></div></section>`);
    this.fillPics(); this.el.querySelector(`.body`).scrollTop = top; PACKS.shop || prices();
  };
  P.do_packsee = function (k) { this.do_pack(this.packId, k); };
  P.do_packask = function () { say(); prices(); };
  P.do_packwear = function (k) { let s = this.g.save; if (!s.owned.includes(k)) return; (s.wear ||= {}).print = ay[k].print; let on = wearing(s), w = Object.keys(on).find((q) => GARB[on[q]].camo); w || ((s.wear.top = `t_pack`), (w = `top`)); this.g.persist(); this.g.tryOn = null; this.do_wear(GARB[on.top].camo ? `top` : w); };
  // Asks Apple once, whatever happens. key: what is being bought; got: what to do when it is
  let pay = async (id, key, got) => {
    if (PACKS.busy || !AGE.group || young()) return; PACKS.busy = key; say(); draw(); let r = null; try { r = await ask(`buy`, { id }); } catch {} PACKS.busy = ``; packKnow(r?.ids, r?.tokens);
    if (r?.state === `bought`) { got(r); l6.persist(); l6.audio.ui(`buy`); }
    else if (r?.state === `waiting`) { PACKS.waiting[key] = 1; say(`Sent for approval.`); }
    else if (r?.state === `late`) say(`You paid, but this device could not store it. Make some room and open the game again. It will arrive by itself.`, !0);
    else if (r?.state !== `cancelled`) say(`The purchase did not go through. If Apple did charge you, close the game and open it again. What you paid for will arrive.`, !0);
    draw();
  };
  P.do_packbuy = function (id) { let L = LOOKS[id]; if (L?.earn && L.goods.every((k) => this.g.save.owned.includes(k))) return; if (L && !packOwned(id)) return pay(PACKID + id, id, () => { packOwned(id) || packKnow([...(PACKS.known || []), PACKID + id]); say(`Thank you. The ${LOOKS[id].name} is yours.`); }); };
  P.do_tokbuy = function (n) { let id = `${PACKID}tokens.${n}`; if (TOKENS[n]) return pay(id, id, () => say(`Thank you. ${many(+n)} added. You have ${PACKS.tokens}.`)); };
  // Tokens become game money in the career that is open
  P.do_trade = async function (n) {
    n = Math.floor(+n); let g = this.g, s = g.save, slot = g.slot, N = this.need; if (!(n > 0) || n > PACKS.tokens || PACKS.busy || s.owe) return; PACKS.busy = `trade`; say(); draw();
    let id = `trade-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, r = null, lost = !1; s.owe = { id, n }; g.persist();
    try { r = await ask(`spend`, { id, tokens: n }); } catch { lost = !0; } PACKS.busy = ``; Number.isFinite(r?.tokens) && (PACKS.tokens = r.tokens);
    if (r?.done) { delete s.owe; s.money += n * TOKEN; g.save === s ? g.persist() : gy(slot, s); SAFE.push(slot); g.audio.ui(`buy`); say(`${many(n)} traded for ${t6(n * TOKEN)}.`); if (N && s.money >= N.at) return this.do_cashback(); }
    else { say(`The trade did not work. Your tokens are safe.`, !0); lost ? await packSettle(s) : (delete s.owe, g.save === s && g.persist()); }
    draw();
  };
  // Short of money on a product, in the wardrobe or in the garage: come here, trade, and go back to the same page
  P.do_cash = function (n, back) { this.need = { n: +n, at: this.g.save.money + +n, back }; back === `item` && (this.need.k = this.itemk); say(); this.tab = `packs`; this.do_shop(`packs`); this.el.querySelector(`.body`).scrollTop = 0; };
  P.do_cashback = function () { let N = this.need; this.need = null; say(); if (N?.back === `garage`) return this.do_garage(); if (N?.back === `wear`) return this.do_wear(); if (N?.k) { this.tab = deptOf(N.k); return item.call(this, N.k); } this.do_shop(`feat`); };
  let short = (ui, back) => young() && !PACKS.tokens ? null : ui.el.querySelectorAll(`.row .muted`).forEach((e) => { let m = /^\$([\d,]+) short$/.exec(e.textContent.trim()); if (!m) return; let b = document.createElement(`button`); b.className = `btn alt sm`; b.dataset.do = `cash:${m[1].replace(/,/g, ``)}:${back}`; b.textContent = e.textContent; b.setAttribute(`aria-label`, `${e.textContent}. Use tokens`); e.replaceWith(b); });
  { let car = P.do_garage, wear = P.do_wear; P.do_garage = function (...a) { let r = car.apply(this, a); short(this, `garage`); return r; }; P.do_wear = function (...a) { let r = wear.apply(this, a); short(this, `wear`); return r; }; }
  P.do_packback = async function () {
    if (PACKS.busy) return; PACKS.busy = `restore`; say(); draw(); let r = null; try { r = await ask(`restore`); } catch {} PACKS.busy = ``; packKnow(r?.ids, r?.tokens); let n = Object.keys(LOOKS).filter(packOwned).length + +passWas;
    r?.done ? (this.g.persist(), say(n ? `Your purchases are here: ${n} of ${Object.keys(LOOKS).length + 1}.` : `This Apple Account has not bought anything to restore.`)) : say(`Apple did not answer, so nothing was changed.`, !0); draw();
  };
  // A piece from a pack never shows a game-money price
  P.do_item = function (k, was) { let s = this.g.save; if (PACKOF[k] && !s.owned.includes(k)) return this.do_pack(PACKOF[k], k); let r = item.call(this, k, was), e = ay[k];
    if (e && !e.gold && (PACKS.tokens || !young()) && !ownsIt(s, k) && r4(s.xp) >= e.level && (!e.needs || s.owned.includes(e.needs)) && s.money < priceOf(k)) this.el.querySelector(`.buybox .devb .btn`)?.insertAdjacentHTML(`afterend`, `<button class="btn alt" data-do="cash:${priceOf(k) - s.money}:item">Use tokens</button>`); return r; };
  P.do_buyit = function (k) { return PACKOF[k] ? this.do_item(k) : buy.call(this, k); };
  // Bought on another device, approved later, or refunded
  HOST?.addListener?.(`purchases`, (e) => { let had = Object.keys(LOOKS).filter(packOwned); let T = PACKS.tokens; packKnow(e?.ids, e?.tokens); let got = Object.keys(LOOKS).filter((id) => packOwned(id) && !had.includes(id)); got.length && !PACKS.busy && say(`The ${LOOKS[got[0]].name} is yours.`); if (PACKS.tokens > T && !PACKS.busy) { for (let k in PACKS.waiting) /tokens/.test(k) && delete PACKS.waiting[k]; say(`${many(PACKS.tokens - T)} arrived.`); } l6.save && l6.persist(); draw(); });
  // Sporting Grounds. Codes are Apple's own offer codes, typed into Apple's own sheet: the game never sees them and cannot check them
  PASS.owned = () => passWas;
  PASS.open = (again) => { say(); (again || !PACKS.shop || PACKS.shop === `off`) && prices(); aged(); };
  PASS.view = () => { let id = PACKID + `sporting`, p = PACKS.price[id]; return { price: p, young: young(), adult: AGE.group === `adult`, busy: PACKS.busy === `sporting` ? `buy` : PACKS.busy, wait: PACKS.waiting.sporting, note: PACKS.note, bad: PACKS.bad, retry: PACKS.shop === `off`, can: !!p && PACKS.allowed && !!AGE.group && !PACKS.busy && !PACKS.waiting.sporting, why: !AGE.group ? `Asking iOS for your age group.` : !PACKS.allowed ? `Purchases are turned off on this device.` : PACKS.shop === `off` ? `The App Store did not answer. Check your connection.` : PACKS.shop === `asking` ? `Asking the App Store for the price.` : p ? `` : `Not for sale right now.` }; };
  PASS.buy = () => { passWas || pay(PACKID + `sporting`, `sporting`, () => passWas || packKnow([...(PACKS.known || []), PACKID + `sporting`])); };
  PASS.restore = () => l6.ui.do_packback();
  PASS.redeem = async () => {
    if (PACKS.busy || !AGE.group || young()) return; let had = PACKS.known?.length || 0, T = PACKS.tokens, r = null; PACKS.busy = `code`; say(); draw(); try { r = await ask(`redeem`); } catch {} PACKS.busy = ``; packKnow(r?.ids, r?.tokens);
    (PACKS.known?.length || 0) > had || PACKS.tokens > T ? say(`Your code worked.`) : r?.state === `old` ? say(`Codes need iOS 16.3 or later.`, !0) : r?.state === `done` ? say(`If you used a code, what it unlocks arrives here in a moment.`) : say(`The App Store could not open the code page. Try again later.`, !0); l6.save && l6.persist(); draw();
  };
  owned(); ageAsk().then(draw);
}
