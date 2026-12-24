// ===== The year: seasons that change the land, the coats and the weather, with morning mist, light rain and snow =====
// A career moves through the year as you hunt: a season lasts two hunts, a year eight, the same pace the animals you know grow at.
// Everything on the ground is a few shader values and a repaint of the leaf pictures, so a season costs nothing while you play.
var SEA = { p: 0, af: 0, coat: 0 };
// c, k: colour and strength of the grass tint. tall: how high the grass stands. t: degrees warmer or colder than the map's usual.
var SEA_N = [
  { n: `Early fall`, q: `Fall`, c: [1, 1, 1], k: 0, tall: 1, t: 0, say: `Early fall. Bulls are calling, and bucks have rubbed their antlers clean.` },
  { n: `Late fall`, q: `Fall`, c: [1.34, 0.97, 0.56], k: 0.5, tall: 0.95, t: -10, say: `Late fall. The rut is on, so bucks move all day and come to a call more readily.` },
  { n: `Early winter`, q: `Winter`, c: [1.3, 0.96, 0.66], k: 0.66, tall: 0.78, t: -17, say: `Early winter. The leaves are down: you see farther, and so do they.` },
  { n: `Deep winter`, q: `Winter`, c: [1.22, 0.96, 0.74], k: 0.8, tall: 0.62, t: -22, say: `Deep winter. Dress for it: hard cold shakes your aim.` },
  { n: `Early spring`, q: `Spring`, c: [0.98, 1.08, 0.62], k: 0.5, tall: 0.7, t: -10, say: `Early spring. Toms are strutting and answer a call from far off.` },
  { n: `Late spring`, q: `Spring`, c: [0.74, 1.22, 0.46], k: 0.8, tall: 1, t: -1, say: `Late spring. Does and cows have young with them.` },
  { n: `Early summer`, q: `Summer`, c: [0.8, 1.17, 0.5], k: 0.66, tall: 1.14, t: 9, say: `Early summer. Bucks and bulls are in velvet, and everything drinks more.` },
  { n: `Late summer`, q: `Summer`, c: [1.14, 1.02, 0.58], k: 0.4, tall: 1.1, t: 13, say: `Late summer. Hunt the first and last hour. The middle of the day belongs to the shade.` },
];
var SEA_A = [
  { n: `Hot and dry`, q: `Hot and dry`, c: [1, 1, 1], k: 0, tall: 1, t: 0, say: `The hottest, driest weeks. Watch the water.` },
  { n: `First rains`, q: `Rains`, c: [0.7, 0.92, 0.36], k: 0.45, tall: 0.95, t: -2, say: `The first rains. New grass is coming up.` },
  { n: `Rainy season`, q: `Rains`, c: [0.5, 0.82, 0.24], k: 0.84, tall: 1.2, t: -2, say: `The rains. Water stands everywhere, so animals spread out, and storms come in the afternoon.` },
  { n: `Rainy season`, q: `Rains`, c: [0.48, 0.8, 0.22], k: 0.88, tall: 1.3, t: -4, say: `High rains. The grass is tall and the tracks are fresh.` },
  { n: `Last rains`, q: `Green to gold`, c: [0.74, 0.92, 0.32], k: 0.64, tall: 1.28, t: -5, say: `The rains are ending. The grass stands high and hides a lot.` },
  { n: `After the rains`, q: `Green to gold`, c: [1.2, 1.02, 0.52], k: 0.5, tall: 1.15, t: -10, say: `The grass is turning gold and the mornings are cool.` },
  { n: `Cool and dry`, q: `Cool and dry`, c: [1.26, 0.98, 0.6], k: 0.45, tall: 1, t: -16, say: `Cool, dry and clear. Leaves are thin and you can see a long way.` },
  { n: `Dry season`, q: `Cool and dry`, c: [1.2, 0.97, 0.68], k: 0.6, tall: 0.82, t: -8, say: `Deep in the dry season. Sooner or later everything comes to water.` },
];
var SNOWY = { colorado: [0, 0.24, 0.56, 1, 0.45, 0, 0, 0], berg: [0, 0, 0, 0, 0, 0, 0.34, 0.2] };
var afro = (R) => !!(R?.safari || PLOTS[R?.plot]?.africa || (R?.ranch && /safaricamp/.test(R.landmarks?.[0]?.build || ``)));
var doyPhase = (d) => [3, 3, 4, 5, 5, 6, 7, 7, 0, 0, 1, 2][Math.min(11, Math.floor(d / 30.42))];
// Where a map stands in the year: your own land keeps its own calendar, the rest follow your career
var phaseOf = (R, s) => (R?.ranch && s?.ranch ? doyPhase(ranchDoy(s.ranch.day || 0)) : (s?.stats?.hunts || 0) % 8);
var seaOf = (R, p) => (afro(R) ? SEA_A : SEA_N)[p];
var seaHere = (reg) => { let w = l6.world, same = w && regionKey(w.region) === reg, R = same ? w.region : Tv[reg]; return { R, p: same ? SEA.p : phaseOf(R, l6.save) }; };
var seaTemp = (reg) => { let h = seaHere(reg); return h.R ? seaOf(h.R, h.p).t : 0; };
seasonNow = () => SEASONS[[3, 0, 1, 2][(phaseOf(null, l6.save) / 2) | 0]];
{ let was = tempAt; tempAt = (reg, hour, wx) => was(reg, hour, wx) + seaTemp(reg) - ({ drizzle: 5, mist: 6, snow: 5 }[wx] || 0); }

// ----- Leaves: the same trees, painted again. A number after the colours is how much of the leaf is left. -----
var LEAFC = {
  rust: [`#8a5527`, `#a3692e`, `#74481d`, `#b57d3a`], old: [`#6b4f33`, `#7d5f3f`, `#584029`, `#8a6d49`], bud: [`#8c9a48`, `#a3a95a`, `#75863a`, `#b6b56c`], fresh: [`#7a9a38`, `#91ad47`, `#668630`, `#a8bd5e`], deep: [`#41591f`, `#547029`, `#688437`, `#33471a`], gold: [`#b08a2e`, `#c39c3a`, `#96742a`, `#8d8237`],
  red: [`#a8482a`, `#c0662e`, `#8a3524`, `#cf8f3c`, `#7c7034`], redbud: [`#8f5a3c`, `#a2694a`, `#7b8440`, `#93994f`], lime: [`#8fae42`, `#a4c052`, `#789a38`, `#b9cd6c`], tan: [`#a58a55`, `#b99c63`, `#8c7446`, `#c7ae78`], grey: [`#8c9087`, `#a1a49a`, `#b3b5aa`, `#73786f`], herb: [`#7f9168`, `#97a87e`, `#a9b78f`, `#667a52`],
  bush: [`#5d7a30`, `#73903d`, `#4b6527`, `#8ca350`], thorn: [`#587a30`, `#6d9140`, `#496828`, `#84a350`], dry: [`#7d7446`, `#928757`, `#676038`, `#a3976a`], copper: [`#9a5f30`, `#b0753a`, `#7f4c28`, `#c08c4a`], bronze: [`#7f6a34`, `#96803e`, `#69722f`, `#a08a48`], msasa: [`#a34a2c`, `#bd6233`, `#8a3a24`, `#cc8544`],
};
var LEAF_N = {
  oak: [0, [`rust`, 0.9], [`old`, 0.2], [`old`, 0.09], [`bud`, 0.4], [`fresh`, 0.95], [`deep`, 1.05], 0], mesquite: [0, [`gold`, 0.7], [`old`, 0.12], [`old`, 0.06], [`bud`, 0.25], [`fresh`, 0.9], [`fresh`, 1], 0], bush: [0, [`rust`, 0.8], [`old`, 0.5], [`old`, 0.38], [`bud`, 0.55], [`bush`, 1], [`bush`, 1.05], 0],
  aspen: [0, [`gold`, 0.35], [`old`, 0.05], [`old`, 0.04], [`bud`, 0.2], [`lime`, 0.95], [`bush`, 1.05], [`lime`, 1]], sage: [0, 0, [`grey`, 0.9], [`grey`, 0.85], 0, [`herb`, 1.05], [`herb`, 1], 0], hardwood: [0, [`red`, 1], [`old`, 0.14], [`old`, 0.05], [`redbud`, 0.45], [`fresh`, 1], [`deep`, 1.1], [`deep`, 1]],
  cypress: [0, [`rust`, 0.95], [`old`, 0.2], [`old`, 0.1], [`bud`, 0.5], [`fresh`, 1], [`deep`, 1], 0], reed: [0, [`tan`, 1], [`tan`, 0.9], [`tan`, 0.8], [`bud`, 0.9], [`bush`, 1], [`bush`, 1], 0],
};
var LEAF_A = {
  thorn: [0, [`thorn`, 0.95], [`thorn`, 1.1], [`thorn`, 1.1], [`thorn`, 1], 0, [`dry`, 0.8], [`dry`, 0.62]], thorn2: [0, [`bush`, 0.95], [`bush`, 1.1], [`bush`, 1.1], [`bush`, 1], 0, [`dry`, 0.75], [`dry`, 0.55]], mopane: [0, [`bush`, 0.9], [`bush`, 1.1], [`bush`, 1.1], [`bush`, 1], [`bronze`, 1], [`copper`, 0.8], [`copper`, 0.45]],
  miombo: [0, [`thorn`, 1], [`deep`, 1.05], [`deep`, 1.05], [`thorn`, 1], 0, [`bronze`, 0.9], [`gold`, 0.7]], msasa: [0, [`bronze`, 1], [`thorn`, 1.05], [`thorn`, 1.05], [`thorn`, 1], [`bush`, 1], [`gold`, 0.8], [`msasa`, 0.9]], thicket: [0, [`bush`, 1], [`bush`, 1.1], [`bush`, 1.1], [`bush`, 1], 0, [`dry`, 0.8], [`dry`, 0.62]],
  fever: [0, [`lime`, 1], [`lime`, 1.05], [`lime`, 1.05], [`lime`, 1], 0, 0, [`dry`, 0.85]], reed: [0, [`bush`, 1], [`bush`, 1], [`bush`, 1], [`bush`, 1], 0, [`tan`, 1], [`tan`, 0.9]],
};
var leafAt = (kind) => (SEA.af ? LEAF_A : LEAF_N)[kind]?.[SEA.p] || null;
function leafSea(kind, i) { let L = leafAt(kind); return L ? { i: [Math.round(i[0] * L[1]), i[1], i[2], LEAFC[L[0]]], k: L[1] } : null; }
// Twigs where leaves were. Kinds drawn as whole plants lose bits instead.
function bareTwigs(x, r, k, whole) {
  if (whole) { x.save(); x.globalCompositeOperation = `destination-out`; for (let n = Math.round((1 - k) * 420); n-- > 0; ) { x.beginPath(); x.arc(r.range(0, 256), r.range(0, 256), r.range(3, 9), 0, 7); x.fill(); } x.restore(); return; }
  if (k > 0.72) return; x.save(); x.lineCap = `round`; let twig = (px, py, a, L, w) => { let qx = px + Math.cos(a) * L, qy = py + Math.sin(a) * L; x.strokeStyle = r.pick([`#5a4a3c`, `#6b594a`, `#4b3d32`, `#786757`]); x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); if (w > 2) for (let s of [-1, 1]) twig(qx, qy, a + s * r.range(0.25, 0.7), L * r.range(0.55, 0.8), w * 0.68); };
  for (let i = 0, n = Math.round(4 + (1 - k) * 9); i < n; i++) twig(128 + r.range(-24, 24), 128 + r.range(-24, 24), (i / n) * 6.283 + r.range(-0.3, 0.3), r.range(26, 44), 4.6); x.restore();
}

// ----- Put a season on a map -----
function seaSet(w, p, force) {
  let R = w.region, af = +afro(R), key = p + `,` + af, S = (af ? SEA_A : SEA_N)[p]; SEA.p = p; SEA.af = af; SEAU.uSeaC.value.setRGB(...S.c); SEAU.uSeaK.value = S.k; SEA.snow = (SNOWY[regionKey(R)] || SNOWY[R.plot] || [])[p] || 0; w.fresh = 0; SEAU.uSnow.value = SEA.snow; w.veg.uG.uTall.value = (R.tall || 1) * 1.06 * S.tall * (1 - SEA.snow * 0.45);
  if (w.seaKey === key && !force) return; let first = w.seaKey === void 0; w.seaKey = key; w.veg.thin = {}; for (let k in C0) { let L = C0[k].leaf && leafAt(C0[k].leaf); L && L[1] < 0.5 && (w.veg.thin[k] = 0.5 + L[1]); }
  if (!first || force) { let done = {}; for (let m of w.veg.meshes) { let a = m.material, k = a.leafKind; if (!k || done[k]) continue; done[k] = 1; let t = _0(k); a.map.image.data.set(t.image.data); a.map.needsUpdate = !0; t.dispose(); } }
  let f = w.terrain.farHills; if (f) { let a = f.geometry.attributes.color, B = (f.base0 ||= a.array.slice()), k = S.k * 0.75; for (let i = 0; i < B.length; i += 3) { let l = B[i] * 0.32 + B[i + 1] * 0.56 + B[i + 2] * 0.12, white = Math.min(B[i], B[i + 1], B[i + 2]) > 0.6 ? 0 : 1; for (let j = 0; j < 3; j++) { let v = B[i + j] + (l * S.c[j] - B[i + j]) * k * white; a.array[i + j] = v + ([0.72, 0.77, 0.84][j] - v) * SEA.snow * 0.72 * white; } } a.needsUpdate = !0; }
}
{
  let mk = l6.makeWorld, menu = l6.menuScene;
  l6.makeWorld = function () { let R = regionOf(this.save); SEA.p = phaseOf(R, this.save); SEA.af = +afro(R); mk.call(this); seaSet(this.world, SEA.p); };
  l6.menuScene = function () { this.seaPick = null; SEA.coat = 1; seaSet(this.world, phaseOf(this.world.region, this.save)); let r = menu.call(this); SEA.coat = 0; return r; };
}

// ----- New weather: mist that burns off, light rain, and snow where it is cold enough -----
Object.assign(tv, {
  mist: { name: `Morning mist`, cloud: 0.35, fog: 0.3, light: 0.75, rain: 0, wind: 0.3, hear: 1.05, activity: 1.15 },
  drizzle: { name: `Light rain`, cloud: 0.95, fog: 0.72, light: 0.5, rain: 0.26, wind: 0.9, hear: 0.8, activity: 1.05 },
  snow: { name: `Snow`, cloud: 1, fog: 0.52, light: 0.55, rain: 0, wind: 0.9, hear: 0.65, activity: 0.95 },
});
var MISTY = { texas: 1, ranch: 0.8, wetlands: 2.6, colorado: 1.5, bushveld: 0.5, savanna: 0.5, berg: 1.8, miombo: 1.2, delta: 2.2, luangwa: 1.5 };
var misty = (hr) => hr > 4.4 && hr < 8.4, coldFor = (reg, hr) => tempAt(reg, hr, `rain`) < 34;
// What the sky can do here, at this hour, in this season
function skyOdds(R, hr) {
  let reg = regionKey(R), S = seaOf(R, SEA.p), o = {}; for (let [k, v] of R.skies || [[`clear`, 5], [`overcast`, 3], [`fog`, 1], [`rain`, 1.2], [`storm`, 0.5]]) o[k] = v; o.drizzle = (o.rain || 0) * 0.6;
  let k = SEA.af ? [0.35, 1.5, 2.6, 2.6, 1.6, 0.35, 0.12, 0.18][SEA.p] : [1, 1, 0.9, 0.9, 1.5, 1.3, 0.7, 0.6][SEA.p]; for (let q of [`rain`, `drizzle`, `storm`]) o[q] = (o[q] || 0.3) * k; SEA.af || (o.storm *= [0.8, 0.6, 0.2, 0.1, 1.2, 1.5, 1.4, 1.3][SEA.p]); S.t > 5 && (o.fog = (o.fog || 0) * 0.4);
  if (misty(hr)) o.mist = 1.5 * (MISTY[reg] || 1) * (SEA.af && k < 0.3 ? 0.5 : 1); if (coldFor(reg, hr)) { o.snow = 1.6 + (o.rain + o.drizzle + o.storm) * 1.3; o.rain = o.drizzle = o.storm = 0; } return o;
}
function seaHunt(h, R) { h.w.sky.turn = 0; h.w.burned = 0; seaSet(h.w, X(Math.round(h.m.season ?? l6.seaPick ?? phaseOf(R, h.save)), 0, 7)); }
function skiesOf(R, hr) { return Object.entries(skyOdds(R, hr)).filter((e) => e[1] > 0); }
function nextSky(h) {
  let sky = h.w.sky, id = sky.weatherId, O = skyOdds(h.w.region, sky.hour), wet = Object.entries({ rain: O.rain, drizzle: O.drizzle, snow: O.snow || 0 }).filter((e) => e[1] > 0), W = wet.length ? h.r.weighted(wet) : `overcast`, sum = wet.reduce((n, e) => n + e[1], 0);
  if (id === `overcast`) return h.r.chance(X(sum * 0.13, 0.02, 0.6)) ? W : misty(sky.hour) ? h.r.pick([`mist`, `clear`]) : h.r.weighted([[`clear`, 5], [`fog`, O.fog || 0]]);
  if (id === `clear`) return h.r.chance(X(0.3 + sum * 0.1, 0.3, 0.8)) ? `overcast` : `clear`;
  return h.r.pick({ fog: [`clear`, `overcast`], mist: [`clear`], drizzle: [`overcast`, O.rain ? `rain` : `overcast`, `clear`], rain: [`overcast`, O.storm > 0.25 ? `storm` : `overcast`, `drizzle`], storm: [O.rain ? `rain` : `overcast`], snow: [`overcast`, O.snow ? `snow` : `clear`, `clear`] }[id] || [`clear`]);
}
// Fronts bring their own wind
function turnWeather(h, id) {
  let sky = h.w.sky, was = sky.weatherId, front = { rain: 1, storm: 1, snow: 1 }; sky.setWeather(id); if (!!front[was] === !!front[id] || !h.r.chance(0.75)) return;
  sky.turn = h.r.range(0.7, 1.6) * (h.guide ? 0.5 : 1) * (h.r.chance(0.5) ? 1 : -1); let a = sky.windAngle + sky.turn; h.w.time > 140 && !h.ended && h.note(`wind`, `The wind is turning with the weather. Soon it will blow from the ${l3(-Math.sin(a), -Math.cos(a))}.`, 60);
}
var Mist = class {
  constructor(w) {
    let T = w.terrain, r = new n0((T.seed || 7) + 77), n = w.q.grass > 2e4 ? 72 : 40, B = T.bound, L = [], low = []; for (let i = 0; i < 900; i++) { let x = r.range(-B, B), z = r.range(-B, B), d = T.waterDepth(x, z), y = T.heightAt(x, z), s = (d > 0 ? 6 : 0) + (T.flood === null && !T.region.creek?.dry && T.creekDist(x, z) < 24 ? 5 : 0) - y * 0.35 + r.range(0, 4); low.push([s, x, y + d, z]); } low.sort((a, b) => b[0] - a[0]);
    for (let p of low) { if (L.length >= n) break; L.some((q) => Math.hypot(q[1] - p[1], q[3] - p[3]) < 24) || L.push(p); }
    let g = new uf(); g.setAttribute(`position`, new q([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute(`at`, new rc(new Float32Array(L.flatMap((p) => [p[1], p[2] - 0.5, p[3], r.range(13, 26)])), 4)); g.instanceCount = L.length;
    this.u = { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new K() } }; this.m = new fs(g, new yu({ transparent: !0, depthWrite: !1, side: 2, uniforms: this.u,
      vertexShader: `attribute vec4 at; uniform float uT,uA; varying vec2 vU; varying float vA,vS; void main(){ vec3 c=at.xyz; c.x+=sin(uT*.021+at.z)*7.; c.z+=cos(uT*.017+at.x)*7.; vec3 v=cameraPosition-c; float d=length(v.xz); vec2 r=vec2(v.z,-v.x)/max(d,.01); vA=uA*smoothstep(5.,24.,d)*(1.-smoothstep(130.,230.,d)); vU=position.xy; vS=at.x*.37; vec3 p=c+vec3(r.x,0.,r.y)*position.x*at.w*step(.01,vA)+vec3(0.,position.y*at.w*.3,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform vec3 uC; uniform float uT; varying vec2 vU; varying float vA,vS; void main(){ float e=1.-vU.x*vU.x; float n=.62+.24*sin(vU.x*4.3+vS+uT*.06)+.18*sin(vU.x*9.1-vS*2.+vU.y*3.-uT*.09); float a=e*e*smoothstep(0.,.22,vU.y)*smoothstep(1.,.12,vU.y+(n-.6)*.35)*n*vA; if(a<.01) discard; gl_FragColor=vec4(uC,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.m.frustumCulled = !1; this.m.renderOrder = 3; w.scene.add(this.m);
  }
};
var Flakes = class {
  constructor(w) {
    let n = Math.max(1100, Math.round(w.q.rain * 1.6)), g = new ho(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); g.setAttribute(`position`, new eo(a, 3)); this.u = { uT: { value: 0 }, uA: { value: 0 }, uL: { value: 1 }, uC: { value: new U() }, uW: { value: new H() }, uH: w.fx.u.uH };
    this.m = new Pts(g, new yu({ transparent: !0, depthWrite: !1, uniforms: this.u,
      vertexShader: `uniform float uT,uH; uniform vec3 uC; uniform vec2 uW; varying float vA; void main(){ float r=fract(position.x*37.+position.z*11.); vec3 p=position*vec3(26.,12.,26.); p.y=mod(p.y-uT*(1.1+r*.9),12.); p.xz+=uW*uT*(.32+r*.2); p.x+=sin(uT*(.8+r)+r*40.)*.45; p.xz=mod(p.xz-uC.xz+13.,26.)-13.+uC.xz; p.y+=uC.y-5.; vec4 m=viewMatrix*vec4(p,1.); vA=smoothstep(.4,1.6,-m.z)*smoothstep(14.,8.,-m.z); gl_PointSize=clamp((.045+r*.045)*uH/max(.6,-m.z),2.5,24.); gl_Position=projectionMatrix*m; }`,
      fragmentShader: `uniform float uA,uL; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.35,1.,d))*vA*uA; if(a<.02) discard; gl_FragColor=vec4(vec3(uL),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.m.frustumCulled = !1; this.m.renderOrder = 5; w.scene.add(this.m);
  }
};
{
  let W = wv.prototype, R = W.render; W.render = function (dt, ...a) {
    let s = this.sky, id = s.weatherId, hr = s.hour; SEAU.uDay.value = 0.42 + 0.58 * X(s.daylight); let rest = id === `mist` ? Z(0.3, 1, Q(7.3, 9.3, hr)) : 0; id === `mist` && ((tv.mist.fog = rest), (tv.mist.cloud = Z(0.4, 0.22, Q(7.3, 9.3, hr))), (hr > 9.4 || hr < 3.6) && (s.setWeather(`clear`), (this.burned = 1)));
    if (s.turn && dt > 0) { let k = Math.min(1, dt / 24) * Math.sign(s.turn) * 1.1; Math.abs(s.turn) <= Math.abs(k) ? ((s.windAngle += s.turn), (s.turn = 0)) : ((s.windAngle += k), (s.turn -= k)); }
    let want = id === `mist` ? 1 - Q(7.6, 9.3, hr) * 0.9 : id === `fog` ? 0.35 : 0; this.mistA = o0(this.mistA || 0, want, 0.5, dt); if (this.mistA > 0.02 && !this.region.noMist) { let M = (this.mist ||= new Mist(this)); M.m.parent !== this.scene && this.scene.add(M.m); M.u.uT.value = this.time % 4000; M.u.uA.value = this.mistA * 0.95; M.u.uC.value.copy(s.u.uHor.value).lerp(new K(1, 1, 1), 0.2 + 0.4 * X(s.daylight)); M.m.visible = !0; } else this.mist && (this.mist.m.visible = !1);
    this.snowA = o0(this.snowA || 0, +(id === `snow`), 0.4, dt); if (this.snowA > 0.02) { let F = (this.flakes ||= new Flakes(this)); F.m.visible = this.camera.fov > 14; F.u.uT.value = this.time % 3000; F.u.uA.value = this.snowA * 0.9; F.u.uL.value = 0.14 + s.daylight * 0.86; F.u.uC.value.copy(this.camera.position); F.u.uW.value.set(s.windX * s.wind, s.windZ * s.wind); } else this.flakes && (this.flakes.m.visible = !1);
    // Snow settles while it falls and goes again when it warms up
    if (dt > 0 && (id === `snow` || this.fresh > 0)) { this.fresh = X((this.fresh || 0) + (id === `snow` ? dt / 260 : -dt / 420)); SEAU.uSnow.value = Math.max(SEA.snow || 0, this.fresh); } return R.call(this, dt, ...a);
  };
}

// ----- Animals through the year -----
var DEERY = { whitetail: 1, muley: 1, elk: 1 }, SEACOAT = { whitetail: [[1.3, 0.92, 0.62], [0.8, 0.9, 1.06]], muley: [[1.28, 0.94, 0.66], [0.88, 0.94, 1.04]], elk: [[1.12, 0.92, 0.74], [1.08, 1.04, 0.98]], coyote: [[1.04, 0.95, 0.84], [1.07, 1.08, 1.12]], bobcat: [[1.12, 0.96, 0.84], [1.02, 1.05, 1.1]] };
function seaCoat(geo, g) {
  velvetOn = !1; let C = SEA.coat && !SEA.af && !g.rare && SEACOAT[g.species], p = SEA.p, m = C && (p > 5 ? C[0] : p === 5 ? C[0].map((v) => 0.5 + v / 2) : p === 2 || p === 3 ? C[1] : 0); if (!m) return geo;
  let a = geo.attributes.color, A = a.array, n = a.itemSize; for (let i = 0; i < A.length; i += n) { let k = 1 - Q(0.5, 0.78, Math.min(A[i], A[i + 1], A[i + 2])); for (let j = 0; j < 3; j++) A[i + j] *= 1 + (m[j] - 1) * k; } return geo;
}
var inVelvet = () => !SEA.af && SEA.p > 4;
{ let was = l4; l4 = function (e, t, n = {}) { let v = was(e, t, n); n.velvet && ((v.velvet = 1), (v.ro = { ...(v.ro || {}), velvet: 1 })); return v; }; }
{ let was = m4; m4 = (e, t, n) => { let r = was(e, t, n); if (r.money && e.velvet && e.rating >= 20) { r.money = Math.round(r.money * 1.12); r.bonus = [...r.bonus, [`In velvet`, 12]]; } return r; }; }
// Ducks and geese winter in the south. Nothing a mission needs is ever thinned out.
function seaMany(h, sp) { let S = gv[sp]; return !S.waterfowl || SEA.af ? 1 : Math.max(h.m.goals?.some((g) => g.species === sp) ? 1 : 0, [1, 1.1, 1.35, 1.35, 1, 0.8, 0.7, 0.8][SEA.p]); }
function seaCall(a, kind) { let sp = a.g.species, p = SEA.p; return SEA.af ? 1 : sp === `turkey` ? [1, 1, 0.9, 0.9, 1.35, 1.25, 1, 1][p] : sp === `elk` ? [1.3, 1.1, 0.95, 0.9, 0.9, 0.9, 0.9, 1][p] : DEERY[sp] && [`rattle`, `grunt`].includes(kind) ? [1.1, 1.4, 1.1, 0.95, 0.9, 0.88, 0.88, 0.95][p] : 1; }
var seaThirst = () => (SEA.af ? [1.25, 1, 0.75, 0.7, 0.8, 1, 1.15, 1.3][SEA.p] : [1, 1, 0.85, 0.8, 0.9, 1, 1.15, 1.25][SEA.p]);
// Odd colours turn up with the season
function seaRare(h) { let L = h.w.region.rares, want = SEA.af ? [] : [[`whitetail`, `muley`], [`coyote`], [`turkey`], [`hog`]][(SEA.p / 2) | 0]; return h.r.chance(0.5) ? want.find((k) => L.includes(k)) : null; }
{
  let was = moodOf; moodOf = (S, key, hr, wx, dry) => { let a = was(S, key, hr, wx, dry) + ({ mist: 0.1, drizzle: 0.03, snow: -0.03 }[wx] || 0), h = seaHere(key), rut = h.R && !afro(h.R) && ((S === gv.elk && h.p < 2) || ((S === gv.whitetail || S === gv.muley) && h.p === 1)); return rut ? a + 0.12 : a; };
  let P = u3.prototype, add = P.addHerd, pop = P.populate, upd = P.update, hv = P.harvest;
  P.addHerd = function (sp, x, z, list) {
    let R = this.w.region; if (list && !afro(R)) {
      list = list.map((g) => { if (!g.rack) return g; let on = inVelvet() && g.age >= 1; if (!on === !g.velvet) return g; let ro = { ...(g.ro || {}) }; on ? (ro.velvet = 1) : delete ro.velvet; return { ...g, velvet: +on, ro: Object.keys(ro).length ? ro : void 0 }; });
      if (!R.ranch && (SEA.p === 5 || SEA.p === 6) && [`whitetail`, `muley`, `elk`, `hog`].includes(sp) && list.length > 1 && !list.some((g) => g.legend || g.age < 1) && list.some((g) => g.sex === `f`) && this.r.chance(0.7)) for (let i = 0, n = this.r.int(1, 2); i < n; i++) list.push(l4(sp, this.r.int(1, 2e9), { sex: this.r.chance(0.5) ? `m` : `f`, age: this.r.range(0.15, 0.4) }));
    }
    SEA.coat = 1; let H_ = add.call(this, sp, x, z, list); SEA.coat = 0; return H_;
  };
  P.update = function (dt) {
    let r = upd.call(this, dt), s = this.save, w = this.w; if (w.burned) { w.burned = 0; this.weatherT = Math.max(this.weatherT, 200); w.time > 140 && !this.ended && this.note(`mist`, `The sun is through. The mist has burned off.`, 60); }
    if (!this.seaSaid && w.time > 150 && !this.ended) { this.seaSaid = 1; let S = seaOf(w.region, SEA.p); if (!w.region.ranch && s.seaTold !== S.n) { s.seaTold = S.n; this.hud.toast(S.say, `sign`); } } return r;
  };
  P.harvest = function (a) { let n = this.save.journal.length, r = hv.call(this, a), j = this.save.journal[n]; j && (j.sea = seaOf(this.w.region, SEA.p).n); return r; };
}
var seaLine = (reg, s) => { let R = Tv[reg], p = phaseOf(R, s), S = seaOf(R, p); return `${S.n}, ${Math.round(tempAt(reg, 6.6, `clear`))}°F at dawn`; };
// The weathers and seasons you can choose for a free hunt
var seaPicks = (R) => [[`now`, `As it is: ${seaOf(R, phaseOf(R, l6.save)).n.toLowerCase()}`], ...(afro(R) ? [[0, `Hot and dry`], [3, `Rains`], [5, `After the rains`], [6, `Cool and dry`]] : [[1, `Fall`], [3, `Winter`], [5, `Spring`], [6, `Summer`]])];
var seaFrom = (F) => (F.season === void 0 || F.season === `now` ? null : X(+F.season | 0, 0, 7));
var skyPicks = (R, F) => { let reg = regionKey(R), p = seaFrom(F) ?? phaseOf(R, l6.save), t = CLIME[reg] + seaOf(R, p).t, L = { ...SKIES }; F.time > 4.4 && F.time < 8.4 || delete L.mist; t < 44 || delete L.snow; return L; };
Object.assign(SKIES, { any: `Let it change`, clear: `Clear`, mist: `Morning mist`, overcast: `Overcast`, fog: `Fog`, drizzle: `Light rain`, rain: `Rain`, storm: `Storm`, snow: `Snow` });
var skyPick = (R, F) => (F.wx === `any` || !skyPicks(R, F)[F.wx] ? void 0 : F.wx);
Object.assign(l6, { phaseOf, seaOf, tempAt, nextSky, payOf: (...a) => m4(...a) });
