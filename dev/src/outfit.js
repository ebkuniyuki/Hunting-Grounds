
// ---------- Outfitter: clothing you wear piece by piece, camera sets, field gear, vehicles ----------
// What is worn lives in save.wear, vehicles in save.garage. The first four clothing items in game.js (camo1, camo2, boots, pack) still count as owned pieces.
var WSLOTS = { top: `Tops`, bottom: `Bottoms`, hat: `Hats`, face: `Face`, hands: `Gloves`, boots: `Boots`, vest: `Vests`, eyes: `Glasses`, pack: `Packs` };
var DYES = { tan: [`Tan`, 0xb39a6d], olive: [`Olive`, 0x5d6440], brown: [`Brown`, 0x6a4e35], sage: [`Sage`, 0x8a9372], charcoal: [`Charcoal`, 0x3d4140], stone: [`Stone`, 0xa7a08f], navy: [`Navy`, 0x36465e], rust: [`Rust`, 0x8d4a2b], cream: [`Cream`, 0xd8cdb0], orange: [`Blaze orange`, 0xf0641e] };
var gar_ = (slot, brand, name, price, level, desc, more = {}) => ({ slot: `gar_${slot}`, w: slot, brand, name, price, level, desc, ...more });
var GARB = {
  t_field: gar_(`top`, `Saltlick`, `Field shirt`, 0, 1, `The one you started with.`, { base: 1, dye: `sage` }),
  t_short: gar_(`top`, `Saltlick`, `Short-sleeve work shirt`, 45, 1, `Cool and light. You can run a little longer.`, { short: 1, air: 0.9, dye: `stone` }),
  t_safari: gar_(`top`, `Oryx & Thorn`, `Safari shirt`, 110, 1, `Vented cotton. Run longer, and it does not swish.`, { air: 0.86, quiet: 0.97, dye: `tan` }),
  t_hoodie: gar_(`top`, `Bristlecone`, `Camo hoodie`, 160, 1, `Soft, quiet and hard to pick out.`, { camo: 1, sight: 0.91, quiet: 0.97 }),
  t_brush: gar_(`top`, `Brazos Field`, `Brush-country jacket`, 170, 2, `Heavy cotton camo that shrugs off thorns.`, { camo: 1, sight: 0.87, from: `camo1` }),
  t_fleece: gar_(`top`, `Bristlecone`, `Fleece pullover`, 190, 3, `Nothing is quieter in thick brush.`, { quiet: 0.88, sight: 0.95, dye: `olive` }),
  t_rain: gar_(`top`, `Kestrel Ridge`, `Rain shell`, 210, 3, `Sealed cloth holds your scent in. It rustles a little.`, { smell: 0.8, quiet: 1.07, dye: `charcoal` }),
  t_warm: gar_(`top`, `Kestrel Ridge`, `Insulated jacket`, 340, 4, `Keeps the shakes away, so your aim is steadier.`, { camo: 1, sight: 0.89, sway: 0.86, thick: 1 }),
  t_scent: gar_(`top`, `Brazos Field`, `Scent-lock jacket`, 430, 5, `Carbon-lined camo. The best top in the store.`, { camo: 1, sight: 0.85, smell: 0.72, from: `camo2` }),
  b_jean: gar_(`bottom`, `Saltlick`, `Work pants`, 0, 1, `Plain and tough.`, { base: 1, dye: `brown` }),
  b_short: gar_(`bottom`, `Oryx & Thorn`, `Shorts`, 35, 1, `Run longer, but bare legs stand out a bit.`, { shorts: 1, air: 0.88, sight: 1.03, dye: `tan` }),
  b_safari: gar_(`bottom`, `Oryx & Thorn`, `Safari pants`, 90, 1, `Light and quiet.`, { air: 0.92, quiet: 0.97, dye: `tan` }),
  b_brush: gar_(`bottom`, `Brazos Field`, `Brush-country pants`, 130, 2, `Camo with doubled knees.`, { camo: 1, sight: 0.9, from: `camo1` }),
  b_rain: gar_(`bottom`, `Kestrel Ridge`, `Rain pants`, 120, 3, `Wade easier and leave less scent on the grass.`, { smell: 0.92, wet: 0.85, dye: `charcoal` }),
  b_warm: gar_(`bottom`, `Kestrel Ridge`, `Insulated bibs`, 220, 4, `Warm legs, steadier aim.`, { camo: 1, sight: 0.92, sway: 0.92, thick: 1 }),
  b_scent: gar_(`bottom`, `Brazos Field`, `Scent-lock pants`, 350, 5, `Matches the jacket.`, { camo: 1, sight: 0.87, smell: 0.76, from: `camo2` }),
  h_cap: gar_(`hat`, `Saltlick`, `Ball cap`, 0, 1, `Keeps the sun off.`, { base: 1, style: `cap`, dye: `orange` }),
  h_mesh: gar_(`hat`, `Marlow Creek`, `Mesh-back cap`, 25, 1, `Looks only. No effect on the hunt.`, { cosmetic: 1, style: `mesh`, dye: `navy` }),
  h_brim: gar_(`hat`, `Marlow Creek`, `Wide-brim hat`, 60, 1, `Shades your face, which is what they notice first.`, { style: `brim`, sight: 0.97, dye: `brown` }),
  h_boonie: gar_(`hat`, `Brazos Field`, `Camo boonie`, 75, 2, `Breaks up the shape of your head.`, { style: `boonie`, camo: 1, sight: 0.95 }),
  h_safari: gar_(`hat`, `Oryx & Thorn`, `Safari hat`, 90, 2, `Cool in the heat. Run longer.`, { style: `brim`, air: 0.93, sight: 0.98, dye: `tan` }),
  h_beanie: gar_(`hat`, `Kestrel Ridge`, `Wool beanie`, 30, 1, `Warm ears, a slightly steadier hand.`, { style: `beanie`, sway: 0.97, dye: `charcoal` }),
  f_none: gar_(`face`, ``, `Bare face`, 0, 1, `Nothing on.`, { base: 1 }),
  f_gaiter: gar_(`face`, `Bristlecone`, `Neck gaiter`, 35, 1, `Covers the shine of your chin and traps a little breath.`, { cover: 1.6, camo: 1, sight: 0.97, smell: 0.97 }),
  f_mask: gar_(`face`, `Brazos Field`, `Face mask`, 60, 2, `Hides everything but your eyes.`, { cover: 1.665, camo: 1, sight: 0.93 }),
  g_none: gar_(`hands`, ``, `Bare hands`, 0, 1, `Nothing on.`, { base: 1 }),
  g_shoot: gar_(`hands`, `Kestrel Ridge`, `Shooting gloves`, 55, 1, `A firmer grip steadies the gun.`, { sway: 0.92, dye: `brown` }),
  g_camo: gar_(`hands`, `Brazos Field`, `Camo gloves`, 45, 1, `Hands move the most. Hide them.`, { camo: 1, sight: 0.96 }),
  s_leather: gar_(`boots`, `Saltlick`, `Leather boots`, 0, 1, `Broken in, and a little loud.`, { base: 1, dye: `brown` }),
  s_trail: gar_(`boots`, `Marlow Creek`, `Trail shoes`, 95, 1, `Light on your feet. Run longer.`, { low: 1, air: 0.82, quiet: 0.95, dye: `stone` }),
  s_rubber: gar_(`boots`, `Bayou Tread`, `Knee-high rubber boots`, 130, 1, `Leave almost no ground scent and push through water.`, { tall: 0.44, wet: 0.7, smell: 0.9, dye: `olive` }),
  s_snake: gar_(`boots`, `Brazos Field`, `Snake boots`, 180, 2, `Stiff, tall and waterproof. Good in brush and shallow water.`, { tall: 0.42, wet: 0.8, quiet: 0.88, dye: `brown` }),
  s_soft: gar_(`boots`, `Brazos Field`, `Soft-sole stalkers`, 240, 2, `Footsteps carry 38% less.`, { quiet: 0.62, from: `boots`, dye: `charcoal` }),
  v_blaze: gar_(`vest`, `Saltlick`, `Blaze vest`, 0, 1, `Other hunters see you. Deer do not see orange the way we do.`, { base: 1, dye: `orange` }),
  v_none: gar_(`vest`, ``, `No vest`, 0, 1, `Just the shirt.`, { base: 1, none: 1 }),
  v_ammo: gar_(`vest`, `Kestrel Ridge`, `Cartridge vest`, 150, 2, `Carry half as much ammunition again.`, { ammo: 1.5, dye: `olive` }),
  v_harness: gar_(`vest`, `Marlow Creek`, `Optics harness`, 120, 2, `Binoculars and rangefinder ride on your chest. Spot animals 15% farther off.`, { strap: 1, glass: 1.15, dye: `charcoal` }),
  e_none: gar_(`eyes`, ``, `No glasses`, 0, 1, `Nothing on.`, { base: 1 }),
  e_sun: gar_(`eyes`, `Marlow Creek`, `Sunglasses`, 40, 1, `Looks only. No effect on the hunt.`, { cosmetic: 1, lens: 0x141618 }),
  e_shoot: gar_(`eyes`, `Kestrel Ridge`, `Shooting glasses`, 85, 2, `Amber lenses. Your breath-hold lasts longer because you squint less.`, { lens: 0xd99a2b, lung: 0.8 }),
  k_day: gar_(`pack`, `Saltlick`, `Day pack`, 0, 1, `Lunch and a rope.`, { base: 1, dye: `olive` }),
  k_haul: gar_(`pack`, `Brazos Field`, `Meat hauler pack`, 350, 3, `Bring out more. Harvests pay 25% extra.`, { big: 1, from: `pack`, dye: `brown` }),
};
// Each pattern hides you best on its own ground
var PRINTS = {
  brush: { name: `Thornbrush`, price: 0, on: [`texas`, `ranch`], where: `Texas brush`, c: [0x6b5d42, 0x8f8460, 0x45422e, 0xaea27a], f: [9, 8] },
  timber: { name: `Highland Bark`, price: 110, on: [`colorado`, `miombo`], where: `tall timber in Colorado and Zambia`, c: [0x4b4034, 0x7b6d58, 0x2c2a24, 0x59603f], f: [17, 4] },
  marsh: { name: `Cattail`, price: 110, on: [`wetlands`, `delta`], where: `reeds and flooded ground`, c: [0x8d7b4c, 0xb8a66c, 0x5a5231, 0x6c7043], f: [22, 3.5] },
  savanna: { name: `Mopane`, price: 110, on: [`bushveld`, `luangwa`], where: `the African bush and river valley`, c: [0x9a7f50, 0x5f6238, 0xc1a873, 0x4c3f2a], f: [8, 9] },
  dune: { name: `Dry Wash`, price: 110, on: [`savanna`, `berg`], where: `open plains and dry mountains`, c: [0xc2aa7e, 0xa48659, 0xdac9a2, 0x86704d], f: [6, 9] },
};
for (let k in PRINTS) { let P = PRINTS[k]; P.price && (iy[`p_` + k] = { slot: `g_print`, name: `${P.name} camo pattern`, price: P.price, level: 1, print: k, cosmetic: !P.on.length, desc: P.on.length ? `Every camo piece can wear it. Animals see you from 5% less distance in ${P.where}.` : `Looks only. Every camo piece can wear it.` }); }
for (let k in GARB) GARB[k].price && (iy[k] = GARB[k]);
// Field gear
Object.assign(iy, {
  bipod: { slot: `field`, name: `Folding bipod`, price: 180, level: 2, desc: `Lying down or crouched and still, your rifle sways 35% less.` },
  tripod: { slot: `field`, name: `Shooting tripod`, price: 290, level: 3, desc: `Stand still and it holds the rifle for you. 50% less sway on your feet.` },
  scentkit: { slot: `field`, name: `Scent-killer kit`, price: 140, level: 2, desc: `Spray down at camp before every hunt. Your scent carries 12% less.` },
  trailcam: { slot: `field`, name: `Trail cameras, set of three`, price: 260, level: 2, desc: `Strap one to a tree from the map screen. Each hunt it has new pictures of what really lives nearby, and each new animal pays research money.` },
  trailcam2: { slot: `field`, name: `Long-range camera flash`, price: 320, level: 4, needs: `trailcam`, desc: `Your trail cameras reach twice as far and read antlers and horns.` },
});
// ----- Vehicles -----
var VEH = {
  utv: { name: `Mesquite 570 side-by-side`, price: 0, level: 1, top: [14.5, 10.5, 8], pull: 5.2, wade: 0.95, loud: 1, r: 0.85, base: 1.95, seat: [0.31, 0.12, -0.14], wheel: [0.66, 0.98, 0.37], paint: 0x5a1616, desc: `Comes with every camp. Steady and simple.` },
  atv: { name: `Jackrabbit 450 ATV`, price: 2800, level: 3, top: [16.5, 13.5, 10.5], pull: 7, wade: 0.7, loud: 0.88, r: 0.58, base: 1.35, seat: [0, 0.32, -0.22], wheel: [0.46, 0.64, 0.3], paint: 0x2f4a2c, desc: `Narrow enough for timber and quick everywhere. Do not try deep water.` },
  utv2: { name: `Brazos Hauler 1000`, price: 6500, level: 6, top: [19, 14, 10.5], pull: 7.4, wade: 1.15, loud: 1.05, r: 0.9, base: 2.05, seat: [0.31, 0.16, -0.14], wheel: [0.7, 1.05, 0.43], paint: 0x24424f, desc: `Big tires, a cage light bar and real power. The best all-rounder.` },
  truck: { name: `Caliche 4x4 pickup`, price: 9500, level: 7, top: [25, 11, 6.5], pull: 6.4, wade: 0.85, loud: 0.95, r: 1.05, base: 2.9, seat: [0.38, 0.34, 0.12], wheel: [0.8, 1.5, 0.43], paint: 0x8b8f8c, haul: 1.1, desc: `Fastest on roads and poor in the woods. Room in the bed, so harvests pay 10% more.` },
  safari: { name: `Impala open safari truck`, price: 12000, level: 8, top: [18, 13, 8.5], pull: 5.6, wade: 1.1, loud: 0.9, r: 1.05, base: 2.6, seat: [-0.36, 0.36, 0.12], wheel: [0.8, 1.32, 0.44, 1.2, -1.25], paint: 0x6c6a4a, haul: 1.1, desc: `High seat, open sides and strong axles. Built for looking at animals. Harvests pay 10% more.` },
};
var VUP = {
  tires: { name: `Mud tires`, price: 600, desc: `20% faster off the road.` },
  lift: { name: `Lift and snorkel`, price: 750, desc: `Wade about a foot deeper.` },
  hush: { name: `Quiet exhaust`, price: 500, desc: `Animals hear it from 40% less distance.` },
  lamps: { name: `Light bar`, price: 260, desc: `Twice the light after dark.` },
};
var PAINTS = { 0: [`Factory`], 1: [`Barn red`, 0x7a1f1a], 2: [`Forest`, 0x2f4a2c], 3: [`Sand`, 0xb09a6c], 4: [`Slate`, 0x3c4a55], 5: [`White`, 0xd8d8d0], 6: [`Black`, 0x1c1e1f], 7: [`Blaze`, 0xd2571a] };
Object.assign(ay, iy);

var hasPiece = (s, k) => { let G = GARB[k]; return !!G && (G.price === 0 || s.owned.includes(k) || (!!G.from && s.owned.includes(G.from))); };
var pieceScore = (G) => ((G.sight || 1) * (G.smell || 1) * (G.quiet || 1) * (G.sway || 1)) - (G.big ? 1 : 0) - (G.ammo ? 0.2 : 0);
// What is on right now. Anything not chosen yet falls back to the best piece owned, so old careers keep what they paid for.
function wearing(s) {
  let W = s.wear || {}, out = {};
  for (let w in WSLOTS) out[w] = hasPiece(s, W[w]) && GARB[W[w]].w === w ? W[w] : Object.keys(GARB).filter((k) => GARB[k].w === w && hasPiece(s, k)).reduce((a, b) => (pieceScore(GARB[b]) < pieceScore(GARB[a]) ? b : a));
  return out;
}
var printOf = (s) => (s.tryPrint ? s.tryPrint : PRINTS[s.wear?.print] && (s.wear.print === `brush` || s.owned.includes(`p_` + s.wear.print)) ? s.wear.print : `brush`);
function wearStats(s, region) {
  let on = wearing(s), m = { sight: 1, smell: 1, quiet: 1, sway: 1, air: 1, wet: 1, lung: 1, ammo: 1, glass: 1 }, camo = 0;
  for (let w in on) { let G = GARB[on[w]]; for (let k in m) m[k] *= G[k] || 1; G.camo && (w === `top` || w === `bottom`) && camo++; }
  s.owned.includes(`scentkit`) && (m.smell *= 0.88); m.match = camo > 0 && PRINTS[printOf(s)].on.includes(region); m.match && (m.sight *= 1 - 0.025 * camo);
  m.sight = Math.max(0.6, m.sight); m.smell = Math.max(0.42, m.smell); m.quiet = Math.max(0.5, m.quiet); return m;
}
function wearLook(s, dress) {
  let on = wearing(s), P = PRINTS[printOf(s)], cs = P.c.map((c) => $(c)), dyes = s.wear?.dye || {}, G = (w) => GARB[on[w]];
  let print = ({ x, y, z }) => { let a = i0(x * P.f[0] + 20, y * P.f[1] + z * P.f[0] * 0.8 + 20, 3), b = i0(x * P.f[0] * 2.3 + 60, y * P.f[1] * 2 + z * 14 + 40, 2); return b > 0.6 ? cs[3] : a > 0.56 ? cs[1] : a > 0.45 ? cs[0] : cs[2]; };
  let solid = (hex) => { let c = $(hex); return ({ x, y, z }) => { let k = 0.88 + 0.2 * i0(x * 26 + 30, y * 22 + z * 20 + 30, 4); return c.map((e) => e * k); }; };
  let paint = (w, d) => { let g = G(w); return g.camo ? print : solid(dyes[w] ? DYES[dyes[w]]?.[1] ?? 0x777777 : g.base && d ? d : DYES[g.dye || `olive`][1]); };
  let hat = G(`hat`), D = dress;
  return { top: paint(`top`, D?.shirt), bottom: paint(`bottom`, D?.pants), hat: paint(`hat`, D?.hat), boot: paint(`boots`), vest: G(`vest`).none ? null : paint(`vest`, D?.vest), strap: G(`vest`).strap, pack: paint(`pack`, D?.pack), glove: G(`hands`).base ? null : paint(`hands`), face: G(`face`).cover || 0, faceC: G(`face`).cover ? paint(`face`) : null, lens: G(`eyes`).lens ? $(G(`eyes`).lens) : null,
    short: G(`top`).short, shorts: G(`bottom`).shorts, bootY: G(`boots`).tall || (G(`boots`).low ? 0.13 : 0.26), style: hat.base && D ? `brim` : hat.style, big: G(`pack`).big, fat: G(`top`).thick ? 1.1 : 1, belt: G(`belt`)?.band ? $(G(`belt`).band) : null, watch: G(`wrist`)?.band ? $(G(`wrist`).band) : null, mesh: hat.style === `mesh` };
}
var garageOf = (s) => { let G = s.garage || {}, k = VEH[G.use] && (G.use === `utv` || s.owned.includes(`v_` + G.use)) ? G.use : `utv`; return { k, V: VEH[k], up: G.up?.[k] || [], paint: PAINTS[G.paint?.[k]]?.[1] ?? VEH[k].paint }; };
for (let k in VEH) VEH[k].price && (ay[`v_` + k] = { slot: `veh`, name: VEH[k].name, price: VEH[k].price, level: VEH[k].level, desc: VEH[k].desc });

// ----- Vehicle bodies -----
var atvBody = (paint) => {
  let b = new p0(), c = $(paint), dk = $(0x222426), st = $(0x55595c), lamp = $(0xf6efd2), two = (f) => { f(1); f(-1); };
  b.box([0, 0.42, 0], [0.42, 0.18, 1.1], dk); b.box([0, 0.62, 0.42], [0.44, 0.24, 0.5], c, 0, [0.1, 0, 0]); b.box([0, 0.72, -0.24], [0.34, 0.14, 0.74], dk); b.box([0, 0.66, -0.62], [0.42, 0.12, 0.3], c); b.box([0, 0.52, 0.78], [0.5, 0.08, 0.1], st);
  two((k) => { b.box([0.42 * k, 0.68, 0.62], [0.34, 0.06, 0.62], c, 0, [0.06, 0, 0]); b.box([0.42 * k, 0.68, -0.6], [0.34, 0.06, 0.62], c); b.box([0.15 * k, 0.7, 0.7], [0.14, 0.1, 0.05], lamp); b.box([0.34 * k, 0.34, 0.02], [0.24, 0.05, 0.5], dk); b.box([0.17 * k, 0.72, -0.8], [0.1, 0.06, 0.03], [0.7, 0.08, 0.06]); dv(b, [0.04 * k, 0.76, 0.42], [0.36 * k, 1.0, 0.24], 0.018, dk); });
  for (let z of [0.6, -0.68]) { for (let x of [-0.3, -0.1, 0.1, 0.3]) dv(b, [x, 0.8, z - 0.2], [x, 0.8, z + 0.2], 0.012, dk); dv(b, [-0.36, 0.8, z - 0.2], [0.36, 0.8, z - 0.2], 0.014, dk); dv(b, [-0.36, 0.8, z + 0.2], [0.36, 0.8, z + 0.2], 0.014, dk); }
  return b;
};
var pickupBody = (paint) => {
  let b = new p0(), c = $(paint), c2_ = $(paint).map((e) => e * 0.8), dk = $(0x202325), gl = $(0x2f3c44), st = $(0x9a9c98), lamp = $(0xf6efd2), seat = $(0x5a4a3a), two = (f) => { f(1); f(-1); };
  b.box([0, 0.62, 0], [1.5, 0.18, 4.7], dk); b.box([0, 1.0, 1.62], [1.6, 0.44, 1.3], c); b.box([0, 1.235, 1.6], [1.4, 0.05, 1.2], c2_); b.box([0, 0.98, 2.29], [1.3, 0.3, 0.05], dk); b.box([0, 0.68, 2.36], [1.76, 0.2, 0.14], st); b.box([0, 0.68, -2.4], [1.7, 0.18, 0.12], st);
  b.box([0, 0.76, 0.2], [1.66, 0.16, 1.6], c); b.box([0, 1.86, 0.02], [1.42, 0.07, 1.16], c); b.box([0, 1.16, 0.88], [1.46, 0.2, 0.14], dk); b.box([0, 0.86, -1.5], [1.6, 0.1, 1.76], dk); b.box([0, 1.08, -2.36], [1.64, 0.44, 0.07], c); b.box([0, 1.1, -0.62], [1.64, 0.5, 0.07], c); b.box([0, 1.5, -0.6], [1.3, 0.5, 0.03], gl);
  two((k) => { b.box([0.79 * k, 1.0, 0.16], [0.08, 0.44, 1.5], c); b.box([0.79 * k, 1.08, -1.5], [0.08, 0.44, 1.76], c); b.box([0.82 * k, 1.12, 1.5], [0.14, 0.1, 1.06], c2_); b.box([0.82 * k, 1.12, -1.5], [0.14, 0.1, 1.06], c2_); b.box([0.6 * k, 1.04, 2.29], [0.26, 0.2, 0.06], lamp); b.box([0.72 * k, 1.04, -2.41], [0.14, 0.24, 0.04], [0.7, 0.08, 0.06]);
    b.box([0.38 * k, 0.98, -0.02], [0.56, 0.18, 0.54], seat); b.box([0.38 * k, 1.3, -0.32], [0.54, 0.54, 0.13], seat, 0, [-0.12, 0, 0]); dv(b, [0.76 * k, 1.22, 0.9], [0.68 * k, 1.84, 0.54], 0.035, c); dv(b, [0.76 * k, 1.22, -0.58], [0.69 * k, 1.84, -0.5], 0.04, c); b.box([0.95 * k, 1.3, 0.74], [0.18, 0.15, 0.06], dk); });
  b.tube([{ p: [0.38, 1.24, 0.6], rx: 0.19 }, { p: [0.38, 1.26, 0.58], rx: 0.19 }], { radial: 12, sub: 1, color: () => dk, ref: [1, 0, 0] });
  return b;
};
var vehBody = (g, stock) => {
  let b = g.k === `atv` ? atvBody(g.paint) : g.k === `truck` ? pickupBody(g.paint) : g.k === `safari` ? truckBody(g.paint) : stock, dk = $(0x23262a), lamp = $(0xf6efd2);
  if (g.k === `utv2`) { for (let k of [1, -1]) { dv(b, [0.52 * k, 0.5, 1.62], [0.52 * k, 1.02, 1.58], 0.03, dk); b.box([0.66 * k, 0.46, 0.1], [0.12, 0.06, 1.3], dk); } dv(b, [-0.52, 1.02, 1.58], [0.52, 1.02, 1.58], 0.03, dk); dv(b, [-0.52, 0.7, 1.62], [0.52, 0.7, 1.62], 0.03, dk); b.box([0, 1.2, -1.08], [0.9, 0.36, 0.7], $(0x3a3e42)); }
  let top = { utv: [1.99, 0.28], utv2: [1.99, 0.28], atv: [0.98, 0.36], truck: [1.94, 0.5], safari: [1.96, -0.66] }[g.k];
  if (g.up.includes(`lamps`) || g.k === `utv2`) { let w = g.k === `atv` ? 0.3 : 0.9; b.box([0, top[0], top[1]], [w, 0.09, 0.07], dk); for (let i = -2; i < 3; i++) b.box([(i * w) / 5.4, top[0], top[1] + 0.04], [w / 7, 0.06, 0.02], lamp); }
  return b;
};

// ----- Put it to work on the player -----
{
  let P = o2.prototype, eq = P.equip;
  P.equip = function (save, id, sc) {
    let key = regionKey(this.w.region), st = wearStats(save, key), look = JSON.stringify([wearing(save), save.wear?.dye, printOf(save), key]);
    if (this.lookKey !== look) { this.lookKey = look; this.w.scene.remove(this.body.group); this.body.mesh.geometry.dispose(); this.body = new r2({ look: wearLook(save, this.w.region.dress) }); this.w.scene.add(this.body.group); }
    eq.call(this, save, id, sc); this.mod = st; this.binos = st.glass > 1 ? { ...this.binos, spot: this.binos.spot * st.glass } : this.binos; this.rest = { bipod: save.owned.includes(`bipod`), tripod: save.owned.includes(`tripod`) };
  };
  // How much this moment and this gear steady the gun
  P.hold = function () { let still = this.speed < 0.2, r = this.rest || {}, gun = this.mode === `aim`; return (this.mod.sway || 1) * (gun && still && r.bipod && (this.stance === `prone` || this.stance === `crouch`) ? 0.65 : 1) * (gun && still && r.tripod && this.stance === `stand` ? 0.5 : 1); };
}
{
  let P = u3.prototype, upd = P.update; P.update = function (dt) { if (!this.kitted) { this.kitted = !0; this.reserve = Math.round(this.reserve * (this.p.mod.ammo || 1)); this.readCams(); } return upd.call(this, dt); };
  // ----- Trail cameras: pictures of herds that really are close by today -----
  P.camsHere = function () { let k = regionKey(this.w.region); return (this.save.cams || []).filter((c) => c.r === k && (k !== `ranch` || c.plot === this.save.ranch?.plot)); };
  P.readCams = function () {
    let far = this.save.owned.includes(`trailcam2`), pay = 0, n = 0;
    for (let c of this.camsHere()) {
      let near = this.w.animals.filter((a) => !a.dead && a.g.species !== `rabbit`).map((a) => ({ a, d: Math.hypot(a.pos.x - c.x, a.pos.z - c.z) })).filter((e) => e.d < (far ? 190 : 95) && this.r.chance(1.1 - e.d / (far ? 210 : 105))).sort((p, q) => q.a.g.rating - p.a.g.rating).slice(0, 4);
      c.pics = near.map(({ a }) => ({ n: nameOf(a.g), rating: far || a.regular ? Math.round(a.g.rating) : 0, h: Math.floor(this.r.range(0, 24)), new: !(c.seen ||= []).includes(a.g.species + a.g.sex) }));
      for (let { a } of near) { let k = a.g.species + a.g.sex; n++; if (!c.seen.includes(k)) { c.seen.push(k); pay += 30; } a.regular && (a.regular.x = Math.round(a.pos.x)); }
    }
    if (n) { pay && ((this.save.money += pay), (this.stat.money += pay), (this.save.stats.earned += pay)); this.hud.toast(`Trail cameras: ${n} animal${n > 1 ? `s` : ``} overnight${pay ? `. New sightings paid ${t6(pay)}` : ``}. Look at the map.`, `good`); this.game.persist(); }
  };
  P.setCam = function () {
    let L = (this.save.cams ||= []), p = this.p.pos, here = this.camsHere(); if (here.length >= 3) return; if (this.w.terrain.waterDepth(p.x, p.z) > 0.1) return `Not in the water.`; if (here.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 30)) return `Too close to your other camera.`;
    L.push({ r: regionKey(this.w.region), ...(this.save.ranch && this.w.region.ranch ? { plot: this.save.ranch.plot } : {}), x: Math.round(p.x), z: Math.round(p.z), pics: [], seen: [] }); this.game.persist(); return ``;
  };
  let side = mapSide, ext = mapExtra;
  mapSide = (h) => {
    let own = h.save.owned.includes(`trailcam`), here = h.camsHere(), out = side(h); if (!own) return out;
    if (h.camNote) { out += `<p class="bad">${h.camNote}</p>`; h.camNote = ``; }
    here.forEach((c, i) => { out += `<p><b>Camera ${i + 1}</b><br>${c.pics.length ? c.pics.map((p) => `${e6(p.n)}${p.rating ? `, rates ${p.rating}` : ``}, ${((p.h + 11) % 12) + 1} ${p.h < 12 ? `am` : `pm`}`).join(`<br>`) : `No pictures yet. Check it next hunt.`}</p><button class="btn alt sm" data-do="campull:${i}">Take camera ${i + 1} down</button>`; });
    here.length < 3 && !h.fly && !h.p.ride && (out += `<button class="btn alt sm" data-do="camset">Set a trail camera where you stand</button>`); return out;
  };
  mapExtra = (cv, h) => { ext(cv, h); if (!mapShows(h, `camps`)) return; let f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2); h.camsHere().forEach((c, i) => { let x = (c.x / m + 0.5) * d, y = (c.z / m + 0.5) * d; f.fillStyle = `#2b332d`; f.fillRect(x - 9 * p, y - 8 * p, 18 * p, 16 * p); f.fillStyle = `#fff`; f.font = `800 ${12 * p}px 'National Park Variable', sans-serif`; f.textAlign = `center`; f.fillText(i + 1, x, y + 4.5 * p); }); };
  let mon = o6.prototype;
  mon.do_camset = function () { this.g.hunt.camNote = this.g.hunt.setCam(); this.do_map(); };
  mon.do_campull = function (i) { let h = this.g.hunt, c = h.camsHere()[+i]; h.save.cams = h.save.cams.filter((e) => e !== c); this.g.persist(); this.do_map(); };
}

// ----- Shop screens -----
var statLine = (G) => {
  if (G.cosmetic) return `<span class="tagc">Looks only</span>`; let out = [], pct = (k, good, bad) => { let v = G[k]; v && v !== 1 && out.push(v < 1 ? `${good} ${Math.round((1 - v) * 100)}%` : `${bad} ${Math.round((v - 1) * 100)}%`); };
  pct(`sight`, `Harder to see`, `Easier to see`); pct(`smell`, `Less scent`, `More scent`); pct(`quiet`, `Quieter`, `Louder`); pct(`sway`, `Steadier aim`, `Shakier aim`); pct(`air`, `Tires you less`, `Tires you more`); pct(`wet`, `Easier wading`, `Harder wading`); pct(`lung`, `Longer breath`, `Shorter breath`);
  G.ammo && out.push(`50% more ammunition`); G.glass && out.push(`Spot 15% farther`); G.big && out.push(`Harvests pay 25% more`); return out.length ? `<span class="muted">${out.join(`, `)}</span>` : ``;
};
{
  let P = o6.prototype, show = P.showFigure;
  P.do_wear = function (slot) {
    this.g.tryOn = null; this.wslot = slot || this.wslot || `top`; let s = this.g.save, on = wearing(s), lv = r4(s.xp), w = this.wslot, st = wearStats(s, s.region), top = this.el.querySelector(`.wlist`)?.scrollTop || 0, same = this.wkey === w; this.wkey = w; this.g.showHunter();
    let cur = GARB[on[w]], pr = printOf(s), act = (k, G) => (hasPiece(s, k) ? (on[w] === k ? `<span class="good"><b>Wearing</b></span>` : `<button class="btn alt sm" data-do="puton:${k}">Wear this</button>`) : lv < G.level ? `<span class="muted">Opens at level ${G.level}</span>` : s.money < G.price ? `<span class="muted">${t6(G.price - s.money)} short</span>` : `<button class="btn sm" data-do="buywear:${k}">Buy and wear</button>`);
    let colour = w === `print` || cur.none || [`f_none`, `g_none`].includes(on[w]) || w === `eyes` ? `` : cur.camo ? `<div class="dyes">${Object.entries(PRINTS).filter(([k, p]) => !p.gold || s.owned.includes(`p_` + k)).map(([k, p]) => { let own = !p.price || s.owned.includes(`p_` + k); return `<button data-do="${own ? `print` : `buyprint`}:${k}" aria-pressed="${k === pr}" ${!own && s.money < p.price ? `disabled` : ``}><i style="background:linear-gradient(120deg,${p.c.map((c, i) => `#${c.toString(16).padStart(6, `0`)} ${i * 25}% ${i * 25 + 25}%`).join(`,`)})"></i>${p.name}${own ? `` : `, ${t6(p.price)}`}</button>`; }).join(``)}</div><p class="muted">${PRINTS[pr].on.length ? `${PRINTS[pr].name} hides you best in ${PRINTS[pr].where}.` : `${PRINTS[pr].name} is looks only for now.`}</p>` : `<div class="dyes">${Object.entries(DYES).map(([k, [n, c]]) => `<button data-do="dye:${k}" aria-pressed="${(s.wear?.dye?.[w] || cur.dye) === k}" aria-label="${n}" title="${n}"><i style="background:#${c.toString(16).padStart(6, `0`)}"></i></button>`).join(``)}</div>`;
    let off = (v) => `${Math.round((1 - v) * 100)}%`;
    this.show(`fit`, `<section class="sheet side">${i6(`Wardrobe`, t6(s.money), `shop`)}<div class="tabs">${Object.entries(WSLOTS).map(([k, n]) => `<button aria-selected="${k === w}" data-do="wear:${k}">${n}</button>`).join(``)}</div><div class="body wlist"><p class="wsum">Whole outfit: seen from <b>${off(st.sight)}</b> less far, smelled <b>${off(st.smell)}</b> less, heard <b>${off(st.quiet)}</b> less${st.sway < 1 ? `, aim <b>${off(st.sway)}</b> steadier` : ``}.${st.match ? ` Your camo suits this map.` : ``}</p>${colour}${Object.entries(GARB).filter(([, G]) => G.w === w).map(([k, G]) => `<article class="good-i"><h3>${G.name}</h3>${G.brand ? `<span class="muted">${G.brand}${G.camo ? `, takes any camo pattern` : ``}</span>` : ``}<p>${G.desc}</p>${statLine(G)}<div class="row"><span class="price">${hasPiece(s, k) ? `Yours` : t6(G.price)}</span>${act(k, G)}</div></article>`).join(``)}</div></section>`);
    same && (this.el.querySelector(`.wlist`).scrollTop = top); let t = this.el.querySelector(`.tabs [aria-selected=true]`); t && (t.parentElement.scrollLeft = t.offsetLeft - 40);
  };
  let wset = (s) => (s.wear ||= {});
  P.do_puton = function (k) { let s = this.g.save; if (!hasPiece(s, k)) return; wset(s)[GARB[k].w] = k; this.g.audio.ui(`note`); this.g.persist(); this.do_wear(); };
  P.do_buywear = function (k) { let s = this.g.save; if (GARB[k] && _4(s, k)) { wset(s)[GARB[k].w] = k; this.g.audio.ui(`buy`); this.g.persist(); } this.do_wear(); };
  P.do_buyprint = function (k) { let s = this.g.save; if (PRINTS[k] && _4(s, `p_` + k)) { wset(s).print = k; this.g.audio.ui(`buy`); this.g.persist(); } this.do_wear(); };
  P.do_print = function (k) { let s = this.g.save; PRINTS[k] && (wset(s).print = k); this.g.persist(); this.do_wear(); };
  P.do_dye = function (k) { let s = this.g.save; DYES[k] && ((wset(s).dye ||= {})[this.wslot] = k); this.g.persist(); this.do_wear(); };
  // Garage
  P.do_garage = function (sel) {
    let s = this.g.save, cur = garageOf(s), own = (k) => k === `utv` || s.owned.includes(`v_` + k), k = VEH[sel] ? sel : VEH[this.vsel] ? this.vsel : cur.k, V = VEH[k], up = s.garage?.up?.[k] || [], lv = r4(s.xp); this.vsel = k; let top = this.el.querySelector(`.wlist`)?.scrollTop || 0;
    let bar = (n, v) => `<span>${n}</span><i><b style="width:${Math.round(X(v) * 100)}%"></b></i>`, g = { k, V, up, paint: PAINTS[s.garage?.paint?.[k]]?.[1] ?? V.paint }, off = up.includes(`tires`) ? 1.2 : 1; this.g.showVehicle(g);
    this.show(`fit`, `<section class="sheet side">${i6(`Vehicles`, t6(s.money), `shop`)}<div class="tabs">${Object.keys(VEH).map((e) => `<button aria-selected="${e === k}" data-do="garage:${e}">${VEH[e].name.split(` `)[0]}${e === cur.k ? ` ✓` : ``}</button>`).join(``)}</div><div class="body wlist"><article class="good-i"><h3>${V.name}</h3><p>${V.desc}</p><div class="bars">${bar(`Road`, V.top[0] / 26)}${bar(`Open ground`, (V.top[1] * off) / 17)}${bar(`Woods`, (V.top[2] * off) / 13)}${bar(`Wading`, (V.wade + (up.includes(`lift`) ? 0.3 : 0)) / 1.45)}${bar(`Quiet`, 1.3 - V.loud * (up.includes(`hush`) ? 0.6 : 1))}</div><div class="row"><span class="price">${own(k) ? `Yours` : t6(V.price)}</span>${own(k) ? (k === cur.k ? `<span class="good"><b>Parked at camp</b></span>` : `<button class="btn sm" data-do="usecar:${k}">Bring this one</button>`) : lv < V.level ? `<span class="muted">Opens at level ${V.level}</span>` : s.money < V.price ? `<span class="muted">${t6(V.price - s.money)} short</span>` : `<button class="btn sm" data-do="buycar:${k}">Buy it</button>`}</div></article>${own(k) ? `<h3>Paint</h3><div class="dyes">${Object.entries(PAINTS).map(([i, [n, c]]) => `<button data-do="carpaint:${i}" aria-pressed="${(s.garage?.paint?.[k] || 0) == i}" aria-label="${n}" title="${n}"><i style="background:#${(c ?? V.paint).toString(16).padStart(6, `0`)}"></i></button>`).join(``)}</div>${Object.entries(VUP).map(([u, U_]) => `<article class="good-i"><h3>${U_.name}</h3><p>${U_.desc}</p><div class="row"><span class="price">${t6(U_.price)}</span>${up.includes(u) ? `<span class="good"><b>Fitted</b></span>` : s.money < U_.price ? `<span class="muted">${t6(U_.price - s.money)} short</span>` : `<button class="btn sm" data-do="carup:${u}">Fit it</button>`}</div></article>`).join(``)}` : ``}<p class="muted">In Africa, Riaan drives the concession truck. Everywhere else, this is what waits at camp.</p></div></section>`);
    this.el.querySelector(`.wlist`).scrollTop = sel ? 0 : top;
  };
  let gar = (s) => (s.garage ||= { use: `utv`, up: {}, paint: {} });
  P.do_usecar = function (k) { let s = this.g.save; if (k !== `utv` && !s.owned.includes(`v_` + k)) return; gar(s).use = k; this.g.audio.ui(`note`); this.g.persist(); this.do_garage(); };
  P.do_buycar = function (k) { let s = this.g.save; if (_4(s, `v_` + k)) { gar(s).use = k; this.g.audio.ui(`buy`); this.g.persist(); } this.do_garage(); };
  P.do_carpaint = function (i) { let G = gar(this.g.save); PAINTS[i] && ((G.paint ||= {})[this.vsel] = +i); this.g.persist(); this.do_garage(); };
  P.do_carup = function (u) { let s = this.g.save, U_ = VUP[u], G = gar(s), L = ((G.up ||= {})[this.vsel] ||= []); if (!U_ || L.includes(u) || s.money < U_.price || (this.vsel !== `utv` && !s.owned.includes(`v_` + this.vsel))) return; s.money -= U_.price; L.push(u); this.g.audio.ui(`buy`); this.g.persist(); this.do_garage(); };
  let shop = P.do_shop; P.do_shop = function (tab) { if (tab === `wear`) return this.do_wear(); if (tab === `garage`) return this.do_garage(); this.g.showcase(null); return shop.call(this, tab); };
}
// Something to walk around in the menu that is not an animal
Object.assign(l6, {
  figure(group, height, tick, dispose, key) {
    if (this.show?.key === key) return; let ang = this.show?.fig ? this.showT : 0; this.showcase(null); let [x, z] = this.showAt; group.position.set(x, this.world.terrain.heightAt(x, z), z); this.world.scene.add(group);
    this.show = { fig: 1, key, plan: { height }, scale: 1, g: {}, group, animate: tick, dispose: () => { this.world.scene.remove(group); dispose(); } }; this.showT = ang;
  },
  showHunter() {
    let s = this.save, T = this.tryOn; T && (s = { ...s, owned: Object.keys(ay), weapon: T.gun || s.weapon, tryPrint: T.print, wear: { ...wearing(s), print: s.wear?.print, dye: T.dye || s.wear?.dye, ...T } }); let key = `hunter` + JSON.stringify([wearing(s), s.wear?.dye, printOf(s), s.weapon, s.finish?.[s.weapon]]); if (this.show?.key === key) return; let b = new r2({ look: wearLook(s, null) }); b.setWeapon(s.weapon, s.scopes?.[s.weapon], s.cans?.[s.weapon]);
    this.figure(b.group, 1.35, (dt) => b.animate(dt, { speed: 0, stance: `stand`, aim: !1, sprint: !1, use: !1 }), () => b.mesh.geometry.dispose(), key);
  },
  showVehicle(g) { let key = `veh` + JSON.stringify([g.k, g.up, g.paint]); if (this.show?.key === key) return; let c = new SideBySide(this.world, { x: 0, z: 0, yaw: 0, veh: g }); c.group.rotation.set(0, 0, 0); this.figure(c.group, g.k === `atv` ? 1.7 : g.k === `truck` ? 3.2 : g.k === `safari` ? 2.9 : 2.5, () => {}, () => c.group.traverse((e) => { e.geometry?.dispose(); e.material?.dispose?.(); }), key); },
});
function truckPay(s, pay) { let k = Tv[s.region]?.safari ? 1 : garageOf(s).V.haul || 1; pay.money = Math.round(pay.money * k); return pay; }
