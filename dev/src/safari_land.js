// ---------- Southern bushveld: trees, camp, land ----------
var flatCrown = (tips, rng, r0, r1, th) => tips.map((t) => [t[0], t[1], t[2], rng.range(r0, r1), th]);
Object.assign(C0, {
  umbrella: { leaf: `thorn`, trunk: 0.34, cover: 3.2, h: 6.2, tree: !0, variants: 3,
    make(e, hi) { let h = e.range(5.6, 7), r = S0(e, { h, r: 0.24, forks: 6, spread: 3.5, bark: $(0x5a4a3a), lean: 0.16, low: 0.38 }, hi ? 8 : 5), c = r.tips.map((t) => [t[0], h * 0.92 + e.range(-0.18, 0.12), t[2], e.range(1.5, 2), e.range(0.26, 0.36)]);
      c.push([r.top[0], h * 0.98, r.top[2], 2.3, 0.36]); return [r.geo, x0(c, hi ? 190 : 52, hi ? 1.1 : 1.95, e)]; } },
  knobthorn: { leaf: `thorn2`, trunk: 0.38, cover: 2.2, h: 8.5, tree: !0, variants: 2,
    make(e, hi) { let h = e.range(7.6, 9.4), r = S0(e, { h, r: 0.28, forks: 5, spread: 2, bark: $(0x4b4036), lean: 0.12, low: 0.42 }, hi ? 8 : 5), c = flatCrown(r.tips, e, 1.2, 1.7, 0.95); c.push([r.top[0], h * 0.93, r.top[2], 1.7, 1.1]); return [r.geo, x0(c, hi ? 150 : 42, hi ? 1.25 : 2.2, e)]; } },
  mopane: { leaf: `mopane`, trunk: 0.2, cover: 1.8, h: 4.8, tree: !0, variants: 3,
    make(e, hi) { let h = e.range(3.8, 5.6), r = S0(e, { h, r: 0.15, forks: 5, spread: 1.4, bark: $(0x574b40), lean: 0.3, low: 0.12 }, hi ? 6 : 4), c = flatCrown(r.tips, e, 0.85, 1.2, 0.8); c.push([r.top[0], h * 0.7, r.top[2], 1.1, 1]); return [r.geo, x0(c, hi ? 105 : 30, hi ? 1.05 : 1.85, e)]; } },
  thornbush: { leaf: `thorn2`, trunk: 0, cover: 1.4, h: 1.7, variants: 2,
    make(e, hi) { let n = []; for (let t = 0; t < 4; t++) n.push([e.range(-0.6, 0.6), e.range(0.45, 1.05), e.range(-0.6, 0.6), e.range(0.5, 0.8), e.range(0.4, 0.6)]);
      let b = new p0(); if (hi) for (let i = 0; i < 6; i++) { let a = i * 1.05 + e.range(0, 0.5); b.tube([{ p: [0, -0.1, 0], rx: 0.035 }, { p: [Math.cos(a) * 0.35, 0.7, Math.sin(a) * 0.35], rx: 0.022 }, { p: [Math.cos(a) * 0.85, 1.45, Math.sin(a) * 0.85], rx: 0.006 }], { radial: 4, sub: 1, color: () => [0.3, 0.25, 0.2] }); }
      return [hi ? b.build(!1) : null, x0(n, hi ? 44 : 14, hi ? 0.72 : 1.2, e)]; } },
  baobab: { leaf: `mopane`, trunk: 1.9, cover: 4, h: 13, tree: !0, variants: 1,
    make(e, hi) { let b = new p0(), bark = ({ s, c, y }) => { let k = 0.82 + 0.2 * Math.sin(Math.atan2(s, c) * 9 + Math.sin(y * 0.8)) * 0.5 + (i0(y * 2 + 9, s * 3 + c * 2 + 9, 4) - 0.5) * 0.25; return [0.52 * k, 0.44 * k, 0.39 * k]; }, tips = [];
      b.tube([{ p: [0, -0.8, 0], rx: 2.5 }, { p: [0, 0.4, 0], rx: 2.05 }, { p: [0.1, 3.4, 0], rx: 1.85 }, { p: [0, 6, 0.1], rx: 1.6 }, { p: [0, 7.4, 0], rx: 0.95 }], { radial: hi ? 16 : 9, sub: 2, color: bark });
      for (let i = 0; i < 7; i++) { let a = i * 0.9 + e.range(-0.2, 0.2), s = e.range(3, 4.8), h = e.range(9, 12.5), p = [Math.cos(a) * s, h, Math.sin(a) * s]; tips.push(p); b.tube([{ p: [Math.cos(a) * 0.5, 6.4, Math.sin(a) * 0.5], rx: 0.62 }, { p: [Math.cos(a) * s * 0.55, h * 0.78, Math.sin(a) * s * 0.55], rx: 0.33 }, { p, rx: 0.09 }], { radial: 6, sub: 2, color: bark, ref: [0, 1, 0.3] });
        for (let k of [-0.5, 0.5]) { let q = [Math.cos(a + k) * s * 1.05, h + e.range(-0.6, 0.8), Math.sin(a + k) * s * 1.05]; tips.push(q); b.tube([{ p: [Math.cos(a) * s * 0.55, h * 0.78, Math.sin(a) * s * 0.55], rx: 0.2 }, { p: q, rx: 0.04 }], { radial: 4, sub: 1, color: bark, ref: [0, 1, 0.3] }); } }
      return [b.build(!1), x0(tips.map((t) => [t[0], t[1], t[2], 0.95, 0.55]), hi ? 130 : 60, hi ? 0.95 : 1.4, e)]; } },
  termite: { trunk: 0.75, cover: 0.9, h: 2, variants: 2,
    make(e) { let b = new p0(), c = ({ s, c, y }) => { let k = 0.8 + 0.35 * i0(y * 4 + 9, s * 3 + c * 3 + 9, 7); return [0.56 * k, 0.33 * k, 0.21 * k]; }, h = e.range(1.5, 2.6);
      b.tube([{ p: [0, -0.3, 0], rx: 1.05 }, { p: [0, 0.25, 0], rx: 0.72 }, { p: [0.08, h * 0.55, 0], rx: 0.4 }, { p: [0.02, h, 0.06], rx: 0.09 }], { radial: 9, sub: 2, color: c }); for (let i = 0; i < 3; i++) { let a = e.range(0, 6.28); b.tube([{ p: [Math.cos(a) * 0.55, -0.2, Math.sin(a) * 0.55], rx: 0.36 }, { p: [Math.cos(a) * 0.5, h * e.range(0.3, 0.55), Math.sin(a) * 0.5], rx: 0.07 }], { radial: 6, sub: 2, color: c }); }
      return [b.build(!1), null]; } },
  redrock: { trunk: 0.7, cover: 0.8, h: 0.8, variants: 3, make(e, hi) { let [g] = C0.rock.make(e, hi), c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 1.1, c.getY(i) * 0.74, c.getZ(i) * 0.58); return [g, null]; } },
});
Object.assign(LEAVES, {
  thorn: [620, 7, 1.7, [`#5a6a35`, `#6d7d42`, `#829150`, `#4a5a2b`, `#94a05c`]], thorn2: [560, 7, 1.8, [`#6a6f3e`, `#7f834b`, `#939458`, `#565b32`, `#a39d63`]], mopane: [330, 9, 5.4, [`#7a7336`, `#96803c`, `#b08a42`, `#5f6a33`, `#a46a34`]],
});
var thatch = (e) => { let k = 0.8 + 0.3 * i0(e.x * 9 + 40, e.z * 9 + e.y * 3 + 40, 5); return [0.6 * k, 0.49 * k, 0.31 * k]; };
Object.assign(fv, {
  safaricamp(e) {
    let t = new p0(), can = $(0xa99a78), can2 = $(0x8f8163), wood = $(0x5a4030), pole = $(0x6b5238);
    // Open-sided lapa with a thatch roof
    let L = [-6.5, 2.5]; for (let i = 0; i < 8; i++) { let a = i * 0.785; dv(t, [L[0] + Math.cos(a) * 3, -0.3, L[1] + Math.sin(a) * 3], [L[0] + Math.cos(a) * 3, 2.5, L[1] + Math.sin(a) * 3], 0.09, pole); }
    t.tube([{ p: [L[0], 2.15, L[1]], rx: 4.1 }, { p: [L[0], 2.35, L[1]], rx: 3.95 }, { p: [L[0], 3.6, L[1]], rx: 2 }, { p: [L[0], 4.7, L[1]], rx: 0.12 }], { radial: 18, sub: 1, color: thatch });
    t.box([L[0], 0.72, L[1]], [2.2, 0.08, 0.9], wood); for (let x of [-0.9, 0.9]) t.box([L[0] + x, 0.35, L[1]], [0.1, 0.7, 0.7], wood); for (let z of [-0.9, 0.9]) t.box([L[0], 0.42, L[1] + z], [2, 0.07, 0.35], wood);
    // Two safari tents on decks
    for (let [x, z] of [[-7.5, -6], [-1.2, -8.2]]) { t.box([x, 0.12, z], [4.4, 0.24, 5.4], cv(wood, e)); t.box([x, 1.2, z - 0.4], [3.4, 2, 3.8], can); let k = (s) => t.box([x + s * 0.98, 2.62, z - 0.1], [2.25, 0.07, 5.2], can2, 0, [0, 0, -s * 0.42]); k(1); k(-1);
      t.box([x, 1.05, z + 1.52], [1.1, 1.7, 0.04], [0.16, 0.14, 0.11]); for (let s of [-1.75, 1.75]) dv(t, [x + s, 0.1, z + 2.4], [x + s, 2.2, z + 2.4], 0.05, pole); }
    // Fire ring, log seats, skinning rack
    for (let n = 0; n < 11; n++) { let r = n * 0.571; t.ball([Math.cos(r) * 0.85, 0.08, 3.4 + Math.sin(r) * 0.85], 0.17, cv($(0x8d7a66), e)); }
    dv(t, [-0.4, 0.1, 3.2], [0.4, 0.18, 3.6], 0.08, wood); dv(t, [0.35, 0.1, 3.1], [-0.3, 0.22, 3.7], 0.08, wood);
    for (let n = 0; n < 4; n++) { let r = 0.6 + n * 1.2; dv(t, [Math.cos(r) * 2.4 - Math.sin(r) * 0.6, 0.22, 3.4 + Math.sin(r) * 2.4 + Math.cos(r) * 0.6], [Math.cos(r) * 2.4 + Math.sin(r) * 0.6, 0.22, 3.4 + Math.sin(r) * 2.4 - Math.cos(r) * 0.6], 0.2, cv(wood, e)); }
    for (let x of [5.4, 8]) dv(t, [x, -0.3, -3], [x, 2.7, -3], 0.09, pole); dv(t, [5.2, 2.65, -3], [8.2, 2.65, -3], 0.07, pole);
    let m = new of(0xff8a3c, 12, 18, 1.8); m.position.set(0, 0.8, 3.4); let h = new fs(new fl(0.28, 0.8, 7, 1, !0), new es({ color: 0xffa040, transparent: !0, opacity: 0.85, blending: 2, depthWrite: !1 })); h.position.set(0, 0.45, 3.4);
    let o = lv(t); return { group: uv(o, m, h), boxes: [[-7.5, -6, 2.2, 2.7], [-1.2, -8.2, 2.2, 2.7]], posts: null, update(e, t, n) { let r = 0.75 + 0.25 * Math.sin(n * 13) * Math.sin(n * 7.3); m.intensity = 14 * r; h.scale.set(r, 0.8 + r * 0.5, r); h.rotation.y = n * 3; } };
  },
  koppie(e) {
    let t = [], g = new ci(), posts = [];
    for (let i = 0; i < 11; i++) { let [q] = C0.redrock.make(new n0(i * 17 + 3)), m = new fs(q, new xu({ vertexColors: !0 })), a = e.range(0, 6.28), d = i < 3 ? e.range(0, 1.6) : e.range(3, 6.5), s = i < 3 ? e.range(2.6, 3.8) : e.range(1, 2.3); m.position.set(Math.cos(a) * d, s * 0.28 + (i < 2 ? i * 2.2 : 0), Math.sin(a) * d); m.scale.setScalar(s); m.rotation.y = a; m.castShadow = m.receiveShadow = !0; g.add(m); posts.push([Math.cos(a) * d, Math.sin(a) * d, s * 0.85]); }
    return { group: g, posts };
  },
  pan() { return { group: new ci(), radius: 0 }; },
});
Object.assign(T3, { pan: (e) => { e.beginPath(); e.moveTo(0, -8); e.bezierCurveTo(7, 0, 6, 7, 0, 7); e.bezierCurveTo(-6, 7, -7, 0, 0, -8); e.fill(); }, koppie: (e) => { e.beginPath(); e.arc(-3, 3, 4, 0, 7); e.moveTo(8, 4); e.arc(4, 4, 4, 0, 7); e.moveTo(4, -3); e.arc(0, -3, 4, 0, 7); e.stroke(); } });
Tv.texas.tab = `Texas`; Tv.texas.trip = `Heading to the lease`; Tv.colorado.tab = `Colorado`; Tv.colorado.trip = `Driving north`;
Tv.bushveld = {
  name: `Southern bushveld`, tab: `Africa`, place: `Mopane Ridge Concession, Limpopo`, trip: `Wheels down. The truck is waiting`, safari: !0, level: 6, price: 7500, seed: 6120, size: 800, hills: 19, freq: 0.0052, haze: 1.15, fence: !1, woodBias: 0.035, brushBias: 0.06,
  creek: { offset: 34, dry: !0, waves: [[58, 0.0088, 0.6], [21, 0.024, 2.1]] },
  ponds: [{ x: -168, z: 214, r: 26 }, { x: 196, z: -96, r: 22 }, { x: -118, z: -232, r: 17 }],
  roads: [[[14, 400], [10, 330], [30, 262], [-34, 206], [-96, 150], [-70, 84], [-18, 28], [44, -30], [120, -70], [150, -170], [120, -270], [134, -400]], [[30, 262], [128, 238], [226, 176], [300, 70], [400, 52]], [[-96, 150], [-206, 118], [-280, 20], [-262, -110], [-180, -190], [-60, -240], [120, -270]]],
  pads: [[24, 300, 26], [252, -238, 9]], spawn: { x: 14, z: 292, yaw: 0 }, utv: { x: 32, z: 290, yaw: 2.8, truck: !0 },
  landmarks: [
    { id: `bv_camp`, type: `camp`, build: `safaricamp`, name: `Mopane camp`, x: 34, z: 310 }, { id: `bv_pan1`, type: `pan`, name: `Elephant pan`, x: -168, z: 182 }, { id: `bv_pan2`, type: `pan`, name: `Buffalo pan`, x: 196, z: -68 }, { id: `bv_pan3`, type: `pan`, name: `Hidden seep`, x: -118, z: -210 },
    { id: `bv_kop1`, type: `koppie`, name: `Leopard koppie`, x: 252, z: -238 }, { id: `bv_kop2`, type: `koppie`, name: `Signal rocks`, x: -262, z: 66 }, { id: `bv_farm`, type: `ruin`, name: `Old trader's store`, x: 260, z: 128 },
  ],
  sheds: 0, shed: `whitetail`, rares: [`impala`, `kudu`, `sable`, `gnu`, `zebra`], menu: [`kudu`, 77, 5],
  species: [`impala`, `kudu`, `nyala`, `sable`, `gnu`, `zebra`, `waterbuck`, `eland`, `warthog`, `duiker`, `buffalo`, `rhino`, `painted`],
  kinds: [`umbrella`, `knobthorn`, `mopane`, `thornbush`, `baobab`, `termite`, `redrock`],
  flora: { grove: (x, z) => { let k = a0(x * 0.009 + 61, z * 0.009 + 17, 612, 2); return k > 0.55 ? `mopane` : (((x * 13.7 + z * 7.1) % 3) + 3) % 3 < 1.1 ? `knobthorn` : `umbrella`; }, groveK: 0.42, lone: () => `umbrella`, loneK: 0.05, shrub: `thornbush`, shrubK: 0.56, odd: (x, z) => ((x * 7.3 + z * 3.1) % 1.7 > 0.6 ? `redrock` : `termite`) },
  extra: [[`baobab`, 78, 172, 1.1], [`baobab`, -214, -36, 1.25], [`baobab`, 66, -196, 0.95], [`baobab`, 292, 232, 1.05]],
  palette: { grassA: [186, 154, 92], grassB: [150, 136, 78], dry: [206, 176, 112], dirt: [168, 104, 66], rock: [150, 110, 86], mud: [112, 82, 60], sand: [214, 184, 142], litter: [128, 98, 60], road: [186, 124, 84] },
  far: [[0.46, 0.4, 0.22], [0.36, 0.34, 0.18], [0.5, 0.36, 0.25]], sky: { warm: 0.55, dust: 0.6 }, tall: 1.28, ambience: `bush`,
  dress: { shirt: 0x8d7f5c, pants: 0x6f6248, vest: 0x7d7050, hat: 0x7a6242, brim: 0x6a5437, pack: 0x54482f },
};
