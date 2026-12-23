// ---------- Scopes, thermal, side-by-side, drone, two-thumb aiming ----------
var SCOPES = {
  dot1: { slot: `scope`, name: `Quick-dot sight`, price: 180, level: 1, zoom: [1.1, 2], reticle: `dot`, sway: 0.75, fits: [`lever3030`, `pump20`, `crossbow`],
    desc: `Wide open view and fast on running game. Steadier up close, no help far off.` },
  scope39: { slot: `scope`, name: `Brush scope 3-9x40`, price: 320, level: 2, zoom: [3, 9], reticle: `duplex`, fits: [`lever3030`, `bolt243`, `bolt308`, `mag300`],
    desc: `The all-around deer scope. Clean crosshair, no yardage marks.` },
  xbow7: { slot: `scope`, name: `Crossbow scope 2-7x32`, price: 260, level: 4, zoom: [2, 7], reticle: `xbow`, fits: [`crossbow`],
    desc: `Marked every 10 yards from 20 to 70.` },
  pins5: { slot: `scope`, name: `Five-pin bow sight`, price: 170, level: 2, zoom: [2.6, 4.2], reticle: `pins`, sway: 0.85, fits: [`recurve`],
    desc: `Bright pins from 20 to 60 yards and a bubble level.` },
  scope416: { slot: `scope`, name: `Ridge scope 4-16x44`, price: 900, level: 4, zoom: [4, 16], reticle: `hash`, fits: [`bolt243`, `bolt308`, `mag300`],
    desc: `Yardage marks every 50 yards, matched to the gun it sits on, plus wind marks.` },
  scope624: { slot: `scope`, name: `Timberline 6-24x50`, price: 1900, level: 7, zoom: [6, 24], reticle: `hash`, fits: [`bolt308`, `mag300`],
    desc: `For the far side of the basin. Too much glass in the timber.` },
  thermal: { slot: `scope`, name: `Thermal scope 2-8x`, price: 2400, level: 5, zoom: [2, 8], reticle: `therm`, thermal: !0, fits: [`lever3030`, `pump20`, `bolt243`, `crossbow`, `bolt308`, `mag300`],
    desc: `Body heat glows, day or night. Made for hogs and coyotes after dark. Antlers are hard to judge.` },
};
var GEAR = {
  drone: { slot: `drone`, name: `Scout drone`, price: 400, level: 1, desc: `Fly out about 400 yards and mark animals on your map. Low passes scare them. Game only: many states, Colorado included, ban scouting game with a drone.` },
  dronetherm: { slot: `drone`, name: `Drone thermal camera`, price: 800, level: 2, needs: `drone`, desc: `Adds heat vision to the scout drone, in white-hot, black-hot and color. Finds bedded animals the plain camera misses.` },
  dronebat: { slot: `drone`, name: `Long-flight battery`, price: 350, level: 3, needs: `drone`, desc: `Doubles flight time from two and a half minutes to five.` },
};
var NEWCALLS = {
  cowcall: { slot: `call`, name: `Cow elk call`, price: 60, level: 2, range: 200, desc: `Soft mews that settle a herd and pull bulls in.` },
  bugle: { slot: `call`, name: `Bugle tube`, price: 130, level: 2, range: 320, desc: `Challenge a bull. Big ones answer, small ones may not dare.` },
};
ry.mag300 = { slot: `weapon`, name: `Timberline magnum`, cal: `.300 Win Mag`, kind: `rifle`, price: 2900, level: 7, v: 900, drag: 58e-5, zero: 183, moa: 0.75, power: 1.7, mag: 3, cycle: 1.6, zoom: [4, 12], noise: 430,
  look: `bolt`, desc: `Built for elk across a canyon. Loud, and it kicks.` };
// quiet: share of the normal hearing distance that is left. kick: share of the recoil that is left.
var CANS = {
  can30: { slot: `muzzle`, name: `Timber silencer`, price: 650, level: 2, quiet: 0.58, kick: 0.75, len: 0.19, r: 0.0205, color: [0.1, 0.1, 0.1], fits: [`lever3030`, `bolt243`, `bolt308`, `mag300`],
    desc: `Takes the edge off a rifle. Animals close by still hear it, but the next pasture may not.` },
  can12: { slot: `muzzle`, name: `Shotgun silencer`, price: 900, level: 3, quiet: 0.65, kick: 0.8, len: 0.27, r: 0.027, color: [0.13, 0.13, 0.12], fits: [`pump20`],
    desc: `Long and heavy, but easier on the shoulder and on a flock.` },
  canti: { slot: `muzzle`, name: `Titanium silencer`, price: 1800, level: 5, quiet: 0.42, kick: 0.6, len: 0.235, r: 0.0215, color: [0.36, 0.33, 0.29], fits: [`bolt243`, `bolt308`, `mag300`],
    desc: `The quietest one made for a bolt gun. Buys you a second shot at a herd that has not placed the sound.` },
};
Object.assign(iy, SCOPES, CANS, GEAR, NEWCALLS);
for (let e of Object.keys(ay)) if (!(e in ry)) delete ay[e];
Object.assign(ay, ry, iy);
var scopedWeapon = (id, scopeId, canId) => {
  let w = { ...ry[id] }, s = SCOPES[scopeId], c = CANS[canId];
  s?.fits.includes(id) && Object.assign(w, { zoom: s.zoom, sc: s, scId: scopeId });
  c?.fits.includes(id) && Object.assign(w, { noise: w.noise * c.quiet, can: c, canId });
  return w;
};
var mountCan = (save, canId, weaponId) => {
  for (let w in save.cans) save.cans[w] === canId && delete save.cans[w];
  CANS[canId]?.fits.includes(weaponId) && (save.cans[weaponId] = canId);
};
var canMesh = (b, c, z) => b.tube([{ p: [0, 0.035, z - 0.03], rx: c.r * 0.8 }, { p: [0, 0.035, z], rx: c.r }, { p: [0, 0.035, z + c.len - 0.02], rx: c.r }, { p: [0, 0.035, z + c.len], rx: c.r * 0.82 }],
  { radial: 12, sub: 1, color: ({ u }) => (u === 1 ? [0.03, 0.03, 0.03] : c.color) });
var mountScope = (save, scopeId, weaponId) => {
  save.scopes ||= {};
  for (let w in save.scopes) if (save.scopes[w] === scopeId) delete save.scopes[w];
  scopeId && SCOPES[scopeId]?.fits.includes(weaponId) ? (save.scopes[weaponId] = scopeId) : 0;
};
Object.assign(p3, {
  zoom: f3(`<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5M10.500 7.800v5.400M7.800 10.500h5.400"/>`),
  drone: f3(`<circle cx="5" cy="7" r="2.800"/><circle cx="19" cy="7" r="2.800"/><circle cx="5" cy="17.500" r="2.800"/><circle cx="19" cy="17.500" r="2.800"/><path d="M7.200 8.800 10 11h4l2.800-2.200M7.200 15.800 10 13.500h4l2.800 2.300"/>`),
  up: f3(`<path d="M12 20V4M5 11l7-7 7 7"/>`), down: f3(`<path d="M12 4v16M5 13l7 7 7-7"/>`),
  therm: f3(`<path d="M12 3c1 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.500 1.500-4 2.500-5.500.6 1.500 1.200 2 2 2.500C12 8.500 11.500 5.500 12 3z"/>`),
  home: f3(`<path d="M4 11.500 12 4l8 7.500M6.500 10v10h11V10"/>`),
});

// ----- Thermal picture: render small, then map brightness and body heat to a palette -----
var heatOn = { value: 0 };
function warm(mat, level) {
  let before = mat.onBeforeCompile, lv = { value: level };
  mat.heat = lv;
  mat.onBeforeCompile = (sh, r) => {
    before?.call(mat, sh, r);
    sh.uniforms.uHeatOn = heatOn;
    sh.uniforms.uHeatLv = lv;
    sh.fragmentShader = sh.fragmentShader.replace(`#include <common>`, `#include <common>\nuniform float uHeatOn,uHeatLv;`)
      .replace(`#include <dithering_fragment>`, `#include <dithering_fragment>\nif(uHeatOn>.5){ float hv=uHeatLv*(.72+.28*max(dot(normalize(vViewPosition),normal),0.)); gl_FragColor=vec4(hv,hv,hv,.2); }`);
  };
  mat.customProgramCacheKey = () => `warm` + (before ? before.toString().length : 0);
  return mat;
}
warm(h2, 1);
var THERMAL = {
  names: [`White hot`, `Black hot`, `Color`], mode: 0,
  init() {
    this.rt = new ar(64, 64, { samples: 2 });
    this.mat = new yu({ depthTest: !1, depthWrite: !1, uniforms: { tT: { value: null }, uM: { value: 0 }, uT: { value: 0 }, uG: { value: 1 } },
      vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy*2.,0.,1.); }`,
      fragmentShader: `uniform sampler2D tT; uniform float uM,uT,uG; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec4 c=texture2D(tT,vU); float hot=1.-smoothstep(.3,.95,c.a); float l=dot(c.rgb,vec3(.3,.59,.11)); float bg=clamp(pow(max(l*uG,0.),.65)*.36,0.,.36);
        float v=mix(bg,.5+.5*c.r,hot)+(h(vU*900.+fract(uT)*7.)-.5)*.035; v=clamp(v,0.,1.); vec3 o=vec3(v);
        if(uM>1.5){ vec3 a=vec3(.02,.02,.10),b=vec3(.36,.05,.45),d=vec3(.93,.34,.10),e=vec3(1.,.93,.55); o=v<.33?mix(a,b,v/.33):v<.68?mix(b,d,(v-.33)/.35):mix(d,e,(v-.68)/.32); } else if(uM>.5) o=vec3(1.-v*.93);
        gl_FragColor=vec4(o,1.); }` });
    this.scene = new _i(); this.cam = new sf(-1, 1, 1, -1, 0, 1);
    let q = new fs(new cu(1, 1), this.mat); q.frustumCulled = !1; this.scene.add(q);
  },
  render(g) {
    this.rt || this.init();
    let r = g.renderer, w = g.world, s = w.sky, k = Math.min(1, 900 / innerWidth) * Math.min(1.25, devicePixelRatio || 1) * g.res, W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
    this.rt.width === W && this.rt.height === H || this.rt.setSize(W, H);
    let hemi = [s.hemi.color.getHex(), s.hemi.groundColor.getHex()];
    s.sun.intensity = 0.7; s.sun.color.setHex(0xffffff); s.hemi.intensity = 2.1; s.hemi.color.setHex(0xffffff); s.hemi.groundColor.setHex(0x777777);
    w.scene.fog.color.setRGB(0.045, 0.045, 0.045); s.dome.visible = !1; let rain = s.rain.visible; s.rain.visible = !1;
    heatOn.value = 1; r.setClearColor(0x050505, 1); r.setRenderTarget(this.rt); r.render(w.scene, w.camera); r.setRenderTarget(null);
    heatOn.value = 0; r.setClearColor(1450267, 1); s.dome.visible = !0; s.rain.visible = rain; s.hemi.color.setHex(hemi[0]); s.hemi.groundColor.setHex(hemi[1]);
    let u = this.mat.uniforms; u.tT.value = this.rt.texture; u.uM.value = this.mode; u.uT.value = w.time % 10; u.uG.value = 1.1;
    r.render(this.scene, this.cam);
  },
  next() { this.mode = (this.mode + 1) % 3; },
};
var thermalNow = (g) => { let h = g.hunt; if (!h || h.cine || (g.state !== `hunt` && g.state !== `paused`)) return !1;
  return h.fly ? h.fly.thermal : g.player.mode === `aim` && g.player.aimT > 0.72 && !!g.player.weapon.sc?.thermal; };

// ----- Reticles -----
function drawReticle(s, o, wpn) {
  let { c, l, u, i, a, f, mask } = o, kind = wpn.sc.reticle;
  let line = (x1, y1, x2, y2, w, col) => { col && (s.strokeStyle = col); s.lineWidth = w; s.beginPath(); s.moveTo(x1, y1); s.lineTo(x2, y2); s.stroke(); };
  let dot = (x, y, r, col) => { s.fillStyle = col; s.beginPath(); s.arc(x, y, r, 0, 7); s.fill(); };
  let drop = (yd) => (T4(wpn, yd / p4) / (yd / p4)) * f;
  s.lineCap = `butt`; s.font = `700 12px 'National Park Variable', sans-serif`;
  if (kind === `dot`) {
    let r = u * 0.36;
    s.strokeStyle = `#0b0f0ddd`; s.lineWidth = u * 0.045; s.beginPath(); s.arc(c, l, r, 0, 7); s.stroke();
    s.fillStyle = `#0b0f0ddd`; s.fillRect(c - r * 0.42, l + r, r * 0.84, u * 0.07);
    s.strokeStyle = `#ff3b2055`; s.lineWidth = 1.5; s.beginPath(); s.arc(c, l, Math.max(14, u * 0.05), 0, 7); s.stroke(); dot(c, l, 3.6, `#ff3b20`);
    return;
  }
  if (kind === `pins`) {
    let r = u * 0.23;
    s.strokeStyle = `#0d120fd8`; s.lineWidth = 7; s.beginPath(); s.arc(c, l, r, 0, 7); s.stroke(); s.strokeStyle = `#7dff8a`; s.lineWidth = 1.5; s.beginPath(); s.arc(c, l, r - 5, 0, 7); s.stroke();
    let lastPin = -99;
    [[20, `#7dff8a`], [30, `#ffe14d`], [40, `#ff6a4d`], [50, `#7cc8ff`], [60, `#f49bff`]].forEach(([yd, col]) => {
      let y = drop(yd); if (y > r * 0.93) return;
      line(c + 3, l + y, c + Math.sqrt(Math.max(0, r * r - y * y)), l + y, 1.6, `#0d120f`); dot(c, l + y, 3, col); if (y - lastPin < 11) return; lastPin = y;
      s.textAlign = `right`; s.fillStyle = `#fff`; s.fillText(yd, c - 9, l + y + 4);
    });
    s.fillStyle = `#d8f27a`; s.fillRect(c - 17, l + r + 6, 34, 7); s.fillStyle = `#fff`; s.fillRect(c - 4, l + r + 7, 8, 5);
    return;
  }
  if (kind === `therm`) {
    let w = Math.min(i * 0.84, a * 1.25), h = Math.min(a * 0.94, i * 0.9), x = c - w / 2, y = l - h / 2;
    s.fillStyle = `#050706`; s.fillRect(0, 0, i, a); s.clearRect(x, y, w, h); s.strokeStyle = `#39433d`; s.lineWidth = 3; s.strokeRect(x, y, w, h);
    for (let [col, k] of [[`#000b`, 4], [`#8dff6a`, 1.6]]) { line(c - 46, l, c - 9, l, k, col); line(c + 9, l, c + 46, l, k, col); line(c, l - 46, c, l - 9, k, col); line(c, l + 9, c, l + 60, k, col); }
    dot(c, l, 1.8, `#8dff6a`); s.textAlign = `left`; s.fillStyle = `#8dff6a`; s.fillText(THERMAL.names[THERMAL.mode], x + 14, y + h - 14);
    return;
  }
  let r = u * 0.49, ink = `#0a0d0b`; mask([[c, r]]);
  if (kind === `duplex`) {
    line(c - r, l, c - r * 0.3, l, 6, ink); line(c + r * 0.3, l, c + r, l, 6); line(c, l + r * 0.3, c, l + r, 6); line(c, l - r, c, l - r * 0.3, 6);
    line(c - r * 0.3, l, c + r * 0.3, l, 1.3); line(c, l - r * 0.3, c, l + r * 0.3, 1.3);
    return;
  }
  let xb = kind === `xbow`;
  line(c - r, l, c - r * 0.6, l, 4, ink); line(c + r * 0.6, l, c + r, l, 4); line(c - r * 0.6, l, c - 5, l, 1.1); line(c + 5, l, c + r * 0.6, l, 1.1); line(c, l - r, c, l - 5, 1.1); line(c, l + 5, c, l + r * 0.8, 1.1); line(c, l + r * 0.8, c, l + r, 4);
  let last = 0, lab = -99; s.textAlign = `left`;
  for (let yd = xb ? 20 : 100; yd <= (xb ? 70 : 500); yd += xb ? 10 : 50) {
    if (yd / p4 < wpn.zero * 1.08) continue;
    let y = drop(yd); if (y < 7 || y > r * 0.78 || y - last < 5) continue; last = y;
    let big = xb || yd % 100 === 0, w = big ? 13 : 7; line(c - w, l + y, c + w, l + y, 1.5, ink); if (big && y - lab > 11) { lab = y; s.fillStyle = ink; s.fillText(yd, c + w + 5, l + y + 4); }
    if (big && !xb) for (let k of [-2, -1, 1, 2]) dot(c + k * 17, l + y, 1.5, ink);
  }
  let mil = f * 0.001; if (mil > 5) for (let k = 1; k < 9; k++) { let x = k * mil; if (x < r * 0.58) for (let q of [-1, 1]) line(c + q * x, l - 4, c + q * x, l + 4, 1.2, ink); }
  dot(c, l, 1.9, `#ff5a1c`);
}

// ----- Side-by-side -----
var SideBySide = class {
  constructor(w, spot) {
    this.w = w; this.v = 0; this.steer = 0; this.spin = 0;
    this.pos = new U(spot.x, 0, spot.z); this.yaw = spot.yaw || 0;
    let b = new p0(), red = $(0x5a1616), dk = $(0x23262a), mid = $(0x3a3e42), seat = $(0x2c2f2d), lamp = $(0xf6efd2), side = (f) => { f(1); f(-1); };
    b.box([0, 0.5, 0], [1.24, 0.12, 2.3], dk); b.box([0, 0.9, 1.0], [1.12, 0.3, 0.78], red, 0, [0.12, 0, 0]); b.box([0, 0.76, 1.42], [1.0, 0.3, 0.08], dk);
    b.box([0, 0.5, 1.47], [0.9, 0.1, 0.1], mid); b.box([0, 1.04, 0.56], [1.24, 0.24, 0.2], dk);
    side((k) => {
      b.box([0.4 * k, 0.8, 1.47], [0.24, 0.12, 0.05], lamp); b.box([0.6 * k, 0.93, 1.0], [0.34, 0.09, 0.95], red); b.box([0.6 * k, 0.93, -1.0], [0.34, 0.09, 0.95], red);
      b.box([0.31 * k, 0.74, -0.18], [0.56, 0.18, 0.52], seat); b.box([0.31 * k, 1.06, -0.46], [0.54, 0.54, 0.13], seat, 0, [-0.12, 0, 0]);
      b.box([0.64 * k, 0.68, 0.1], [0.06, 0.26, 0.7], red); b.box([0.62 * k, 1.05, -1.08], [0.05, 0.24, 0.95], dk); b.box([0.5 * k, 0.84, -1.58], [0.14, 0.08, 0.04], [0.7, 0.08, 0.06]);
      dv(b, [0.6 * k, 0.98, 0.66], [0.56, 1.9, 0.26].map((v, i) => (i ? v : v * k)), 0.028, dk); dv(b, [0.56 * k, 1.9, 0.26], [0.56 * k, 1.9, -0.56], 0.028, dk); dv(b, [0.56 * k, 1.9, -0.56], [0.6 * k, 0.9, -0.64], 0.028, dk);
    });
    for (let z of [0.26, -0.56]) dv(b, [-0.56, 1.9, z], [0.56, 1.9, z], 0.028, dk);
    b.box([0, 1.94, -0.15], [1.2, 0.045, 0.9], dk); b.box([0, 0.9, -1.08], [1.26, 0.07, 0.98], dk); b.box([0, 1.05, -1.55], [1.26, 0.24, 0.05], red); b.box([0, 1.05, -0.62], [1.26, 0.24, 0.05], dk);
    b.tube([{ p: [0.31, 1.13, 0.4], rx: 0.17 }, { p: [0.31, 1.15, 0.38], rx: 0.17 }], { radial: 12, sub: 1, color: () => dk, ref: [1, 0, 0] });
    this.seats = spot.truck ? truckSeats : null; this.body = lv(spot.truck ? truckBody() : b); warm(this.body.material, 0.18); this.group = new ci(); this.group.add(this.body); this.group.rotation.order = `YXZ`;
    this.wheels = [];
    let tk = spot.truck; for (let [x, z] of tk ? [[0.8, 1.32], [-0.8, 1.32], [0.8, -1.25], [-0.8, -1.25]] : [[0.66, 0.98], [-0.66, 0.98], [0.66, -0.98], [-0.66, -0.98]]) {
      let t = new p0();
      t.tube([{ p: [-0.13, 0, 0], rx: 0.33 }, { p: [-0.1, 0, 0], rx: 0.37 }, { p: [0.1, 0, 0], rx: 0.37 }, { p: [0.13, 0, 0], rx: 0.33 }],
        { radial: 16, sub: 1, ref: [0, 1, 0], color: ({ c: q, s, u: k }) => ((k === 0 || k === 1) && Math.hypot(q, s) < 0.1 ? [0.55, 0.56, 0.58] : [0.1, 0.1, 0.1].map((v) => v * (Math.sin(Math.atan2(s, q) * 8) > 0 ? 1.5 : 1))) });
      let m = lv(t), h = new ci(); h.add(m); h.position.set(x, tk ? 0.44 : 0.37, z); tk && m.scale.setScalar(1.2); this.group.add(h); this.wheels.push({ h, m, front: z > 0 });
    }
    this.lamp = w.headlamp; w.scene.add(this.group); this.place(0);
  }
  place(dt) {
    let t = this.w.terrain, p = this.pos, s = Math.sin(this.yaw), c = Math.cos(this.yaw), h = (f, r) => this.w.groundAt(p.x + s * f + c * r, p.z + c * f - s * r, p.y);
    let hf = h(1, 0), hb = h(-1, 0), hr = h(0, 0.7), hl = h(0, -0.7), y = Math.max((hf + hb) / 2, (hr + hl) / 2);
    let k = dt ? 1 - Math.exp(-10 * dt) : 1, g = this.group;
    p.y = Z(p.y, y, dt ? 1 - Math.exp(-24 * dt) : 1); this.px = Z(this.px || 0, -Math.atan2(hf - hb, 2), k); this.pz = Z(this.pz || 0, Math.atan2(hr - hl, 1.4), k);
    g.position.copy(p); g.rotation.set(this.px, this.yaw, this.pz);
    for (let w of this.wheels) { w.m.rotation.x = this.spin; w.front && (w.h.rotation.y = -this.steer); }
  }
  drive(dt, input, steady) {
    let t = this.w.terrain, p = this.pos, gas = steady ? 0 : input.my, turn = steady ? 0 : input.mx, deck = this.w.bridges.length && this.w.onBridge(p.x, p.z, p.y), surf = deck ? `dirt` : t.surface(p.x, p.z), wet = this.w.wetAt(p.x, p.z, p.y);
    let top = (surf === `dirt` ? 14.5 : surf === `leaves` ? 8 : 10.5) * (1 - X(wet * 0.7, 0, 0.7));
    if (gas > 0.08) this.v += (this.v < 0 ? 9 : 5.2 * (1 - this.v / top)) * gas * dt;
    else if (gas < -0.25) this.v += (this.v > 0.2 ? -10 : -3.5 * (1 + this.v / 3.6)) * -gas * dt;
    else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), 3.8 * dt);
    this.v > top && (this.v = o0(this.v, top, 1.5, dt));
    this.steer = o0(this.steer, turn * Z(0.58, 0.16, X(Math.abs(this.v) / 14)), 7, dt);
    let grade = Math.sin(-(this.px || 0)); Math.abs(this.v) > 0.4 && (this.v -= grade * 2.4 * dt);
    this.yaw -= (this.v * Math.tan(this.steer)) / 1.95 * dt; this.spin += (this.v * dt) / 0.37;
    let ox = p.x, oz = p.z; p.x += Math.sin(this.yaw) * this.v * dt; p.z += Math.cos(this.yaw) * this.v * dt;
    if (this.w.wetAt(p.x, p.z, p.y) > 0.95) { p.x = ox; p.z = oz; this.v = 0; this.deep = 1; }
    let ax = p.x, az = p.z; (this.dustT = (this.dustT || 0) - dt) < 0 && Math.abs(this.v) > 4 && ((this.dustT = 0.07), kickDust(this.w, { x: p.x - Math.sin(this.yaw) * 1.3, y: p.y, z: p.z - Math.cos(this.yaw) * 1.3, distanceTo: 0, isVector3: !0 }, Math.abs(this.v), 1.25)); this.w.veg.collide(p, 0.85); this.w.props.collide(p, 1); this.w.walls(p, ox, oz, 0.85, !0);
    let push = Math.hypot(p.x - ax, p.z - az); if (push > 0.015) { this.bump = Math.abs(this.v); this.v *= Math.max(0, 1 - push * 6); }
    let e = t.bound + 2; p.x = X(p.x, -e, e); p.z = X(p.z, -e, e); this.place(dt);
  }
  remove() { this.w.scene.remove(this.group); this.group.traverse((e) => { e.geometry?.dispose(); e.material?.dispose?.(); }); this.w.headlamp && (this.w.headlamp.intensity = 0); }
};
o2.prototype.board = function (car) { this.ride = car; this.stance = `stand`; this.setModeRaw?.(); this.mode = `walk`; this.cam.dist = Math.max(this.cam.dist, 8.5); this.lookT = 9; car.body.material.heat.value = 0.42; };
o2.prototype.unboard = function () {
  let c = this.ride; this.ride = null; c.v = 0; let s = Math.sin(c.yaw), k = Math.cos(c.yaw);
  let deck = this.w.onBridge(c.pos.x, c.pos.z, c.pos.y); deck ? this.pos.set(c.pos.x - s * 2.4, c.pos.y, c.pos.z - k * 2.4) : this.pos.set(c.pos.x + k * 1.5, c.pos.y, c.pos.z - s * 1.5); this.pos.y = this.w.groundAt(this.pos.x, this.pos.z, this.pos.y); this.speed = 0; this.w.headlamp.intensity = 0; this.w.audio?.motor(`utv`, 0);
};
o2.prototype.driveUpdate = function (e, t) {
  let n = this.in, r = this.cam, c = this.ride, s = 0.0036 * this.set.sens * (n.touch ? 1.15 : 0.85);
  this.t += e; this.cool = Math.max(0, this.cool - e);
  r.yaw -= n.look.x * s; r.pitch = X(r.pitch + n.look.y * s * (this.set.invert ? -1 : 1), -0.05, 1.15);
  n.zoom && (r.dist = X(r.dist * (1 + n.zoom * 0.12), 4.5, 19));
  this.lookT = n.look.x || n.look.y ? 0 : (this.lookT || 0) + e;
  this.lookT > 1.1 && Math.abs(c.v) > 1.2 && (r.yaw += s0(r.yaw, c.yaw + (c.v < -1 ? 0 : 0)) * (1 - Math.exp(-2.2 * e)));
  c.drive(e, n);
  let v = Math.abs(c.v), g = c.group; this.pos.copy(c.pos); this.yaw = c.yaw; this.speed = v; this.moved += 0;
  this.surface = this.w.terrain.surface(c.pos.x, c.pos.z); this.sprinting = !1; this.cover = 0; this.visible = 1; this.noise = 48 + v * 8; this.winded = Math.max(0, this.winded - e / 9);
  let b = this.body.group, o = new U(...(c.seats?.D || [0.31, 0.12, -0.14])).applyEuler(g.rotation); b.position.copy(c.pos).add(o); b.rotation.order = `YXZ`; b.rotation.copy(g.rotation);
  this.body.animate(e, { speed: 0, stance: `blind`, aim: !1, sprint: !1, use: !1 }); this.body.gun.visible = !1;
  let L = this.w.headlamp, dark = 1 - this.w.sky.daylight; L.intensity = dark > 0.3 ? 90 * dark : 0; L.position.set(c.pos.x + Math.sin(c.yaw) * 5, c.pos.y + 2.2, c.pos.z + Math.cos(c.yaw) * 5);
  this.w.audio?.motor(`utv`, 0.35 + X(v / 14) * 0.4, 46 + v * 7 + Math.abs(n.my) * 14);
  this.camera(t);
};

// ----- Drone -----
var ScoutDrone = class {
  constructor(h) {
    this.h = h; this.w = h.w; let p = h.p; this.yaw = p.cam.yaw; this.pitch = -0.32; this.fov = 58; this.v = new U(); this.t = 0; this.scanT = 0; this.found = 0;
    this.pos = new U(p.pos.x + Math.sin(this.yaw) * 1.5, p.pos.y + 2, p.pos.z + Math.cos(this.yaw) * 1.5); this.lift = 1.4; this.thermal = !1;
    this.canTherm = h.save.owned.includes(`dronetherm`); this.life = h.save.owned.includes(`dronebat`) ? 300 : 150;
  }
  get ground() { return this.w.terrain.heightAt(this.pos.x, this.pos.z); }
  get far() { return Math.hypot(this.pos.x - this.h.p.pos.x, this.pos.z - this.h.p.pos.z); }
  update(dt, n) {
    let h = this.h, p = h.p, set = p.set, k = 0.0034 * set.sens * (n.touch ? 1.15 : 0.85) * (this.fov / 58); this.t += dt;
    this.yaw -= n.look.x * k; this.pitch = X(this.pitch - n.look.y * k * (set.invert ? -1 : 1), -1.5, 0.4);
    n.zoom && (this.fov = X(this.fov * (1 + n.zoom * 0.1), 14, 58));
    let up = +(n.hold.has(`rise`) || n.keys.has(`Space`)) - +(n.hold.has(`sink`) || n.keys.has(`KeyC`)); this.lift > 0 && ((this.lift -= dt), (up = 1));
    let s = Math.sin(this.yaw), c = Math.cos(this.yaw), sp = n.sprint ? 19 : 13, v = this.v, pos = this.pos;
    v.x = o0(v.x, (s * n.my - c * n.mx) * sp, 2.4, dt); v.z = o0(v.z, (c * n.my + s * n.mx) * sp, 2.4, dt); v.y = o0(v.y, up * 8, 3.5, dt);
    pos.x += v.x * dt; pos.z += v.z * dt; pos.y += v.y * dt;
    let half = this.w.terrain.half - 12, d = this.far, max = 366; pos.x = X(pos.x, -half, half); pos.z = X(pos.z, -half, half);
    if (d > max) { pos.x = p.pos.x + ((pos.x - p.pos.x) * max) / d; pos.z = p.pos.z + ((pos.z - p.pos.z) * max) / d; h.note(`dronefar`, `That is as far as the signal reaches.`, 8); }
    let g = this.ground, floor = g + 2.2;
    this.w.veg.near(pos.x, pos.z, 4, (e) => { e.tree && Math.hypot(e.x - pos.x, e.z - pos.z) < e.cover + 0.9 && (floor = Math.max(floor, e.y + e.h * 1.12 + 1)); });
    pos.y < floor && ((pos.y = o0(pos.y, floor + 0.05, 7, dt)), (v.y = Math.max(v.y, 0))); pos.y = X(pos.y, g + 1.5, g + 90);
    h.battery = Math.max(0, h.battery - dt / this.life);
    p.speed = 0; p.noise = 0; p.sprinting = !1; p.body.group.visible = !0; p.body.animate(dt, { speed: 0, stance: p.stance, aim: !1, sprint: !1, use: !1 }); p.body.gun.visible = !1;
    let cam = this.w.camera, b = Math.sin(this.t * 1.7) * 0.03; cam.position.set(pos.x, pos.y + b, pos.z);
    let cp = Math.cos(this.pitch); cam.lookAt(pos.x + s * cp, pos.y + b + Math.sin(this.pitch), pos.z + c * cp); Math.abs(cam.fov - this.fov) > 0.01 && ((cam.fov = this.fov), cam.updateProjectionMatrix());
    this.w.audio?.motor(`drone`, 0.2 + Math.hypot(v.x, v.z) * 0.006, 168 + Math.hypot(v.x, v.y, v.z) * 5);
    (this.scanT -= dt) < 0 && ((this.scanT = 0.15), this.scan(s * cp, Math.sin(this.pitch), c * cp));
    if (h.battery <= 0) { h.landDrone(); h.hud.toast(`Drone battery is flat. It flew itself back.`, `bad`); }
    else if (h.battery < 0.15) h.note(`dronelow`, `Drone battery is low.`, 30, `bad`);
  }
  scan(dx, dy, dz) {
    let h = this.h, reach = this.thermal ? 260 : 150, cone = Math.cos(Math.max(0.09, (this.fov * Math.PI) / 360 * 0.8)), pos = this.pos;
    for (let a of this.w.animals) {
      if (a.dead || a.gone) continue;
      let x = a.pos.x - pos.x, y = a.midY - pos.y, z = a.pos.z - pos.z, d = Math.hypot(x, y, z);
      if (d < 42) { a.susp += 0.3 * (1 - d / 46) * a.wary; if (a.susp > 1 && a.state !== `flee` && a.state !== `wounded`) { a.flee(pos.x, pos.z, `drone`); continue; } }
      if (d > reach * (58 / this.fov) ** 0.5 || (x * dx + y * dy + z * dz) / d < cone) continue;
      let hid = this.w.veg.near(a.pos.x, a.pos.z, 4, (e) => e.tree && Math.hypot(e.x - a.pos.x, e.z - a.pos.z) < e.cover * 0.9);
      if (d < 220 && this.w.veg.sightBlock(pos.x, pos.y, pos.z, a.pos.x, a.midY, a.pos.z) >= 1 && !this.thermal) continue;
      a.dspot = (a.dspot || 0) + (this.thermal ? 0.24 : 0.17) * (hid ? 0.4 : 1);
      if (a.dspot > 0.5) {
        if (!a.known) { this.found++; a.g.rating >= 78 && !a.gasped && ((a.gasped = !0), h.hud.toast(a.g.name ? `That is him. ${a.g.name}.` : `That is an exceptional animal. Marked.`, `good`), this.w.audio?.ui(`good`)); }
        a.known = !0; a.tagged = Math.max(a.tagged, 150);
      }
    }
  }
};
Object.assign(u3.prototype, {
  toggleDrone() {
    if (this.fly) return this.landDrone();
    let p = this.p; if (this.cine || this.ended || !this.save.owned.includes(`drone`)) return;
    if (p.ride || p.blind) return this.hud.toast(p.ride ? `Get out before you launch.` : `Climb down before you launch.`);
    if (this.battery < 0.12) return this.hud.toast(`Drone is charging, ${Math.round(this.battery * 100)}%.`);
    p.setMode(`walk`); p.mode = `walk`; p.aimT = 0; this.waiting = !1; this.fly = new ScoutDrone(this); this.hud.fresh();
    this.game.input.reset();
    this.save.tipDrone || ((this.save.tipDrone = !0), this.hud.toast(this.game.input.touch ? `Left thumb flies, right thumb looks. Hold an animal near the center to mark it.` : `W A S D to fly, Space up, C down, V thermal, G to bring it home.`));
  },
  landDrone() { let f = this.fly; if (!f) return; this.fly = null; this.w.audio?.motor(`drone`, 0); this.game.input.reset(); this.hud.fresh(); f.found && this.hud.toast(`${f.found} animal${f.found > 1 ? `s` : ``} marked on your map.`, `good`); },
  droneView() { let f = this.fly; if (!f) return; if (!f.canTherm) return this.hud.toast(`The Outfitter sells a thermal camera for the drone.`);
    f.thermal ? THERMAL.mode < 2 ? THERMAL.next() : ((f.thermal = !1), (THERMAL.mode = 0)) : ((f.thermal = !0), (THERMAL.mode = 0)); },
  zoomStep() {
    let p = this.p, [lo, hi] = p.mode === `aim` ? p.weapon.zoom : [3, p.binos.zoom], k = p.mode === `aim` ? `scopeZoom` : `binoZoom`, steps = [lo, Math.sqrt(lo * hi), hi], next = steps.find((e) => e > p[k] * 1.04);
    p[k] = next || lo;
  },
});
ny.prototype.motor = function (id, level, pitch = 60) {
  if (!this.ok) return;
  let m = (this.motors ||= {})[id], c = this.ctx, now = c.currentTime;
  if (!m) {
    if (!level) return;
    m = this.motors[id] = { o: [], g: c.createGain(), f: c.createBiquadFilter() }; m.f.type = `lowpass`; m.f.frequency.value = id === `utv` ? 420 : 1500; m.g.gain.value = 0;
    for (let [type, k] of id === `utv` ? [[`sawtooth`, 1], [`square`, 0.502]] : [[`sawtooth`, 1], [`sawtooth`, 1.013], [`triangle`, 2.02]]) { let o = c.createOscillator(); o.type = type; o.k = k; o.connect(m.f); o.start(); m.o.push(o); }
    m.f.connect(m.g).connect(this.sfx);
  }
  m.g.gain.setTargetAtTime(level * (id === `utv` ? 0.22 : 0.1), now, 0.12); level && m.o.forEach((o) => o.frequency.setTargetAtTime(pitch * o.k, now, 0.09));
};
