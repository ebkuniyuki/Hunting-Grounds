// ---------- Looks shared by every map: dust, motes, hit puffs, sun uniforms ----------
// Sun direction and colour for backlit leaves and grass (h0 is the uniform block every plant shader shares)
// The season: ground tint, snow lying on the ground and trees, and mud (season.js sets them)
var SEAU = { uSnow: { value: 0 }, uSeaK: { value: 0 }, uSeaC: { value: new K(1, 1, 1) }, uMud: { value: 0 }, uDay: { value: 1 } }, velvetOn = !1;
Object.assign(h0, SEAU, { uSunD: { value: new U(0, 1, 0) }, uSunC: { value: new K(0, 0, 0) } });
var Pts = class extends fs { constructor(g, m) { super(g, m); this.isMesh = !1; this.isPoints = !0; } };
var Dust = class {
  constructor(scene, q) {
    let n = (this.n = q.grass > 2e4 ? 150 : 90), g = new ho();
    this.pos = new Float32Array(n * 3); this.dat = new Float32Array(n * 2); this.col = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n * 2); this.size = new Float32Array(n); this.head = 0; this.live = 0;
    g.setAttribute(`position`, (this.aP = new eo(this.pos, 3))); g.setAttribute(`dat`, (this.aD = new eo(this.dat, 2))); g.setAttribute(`tint`, (this.aC = new eo(this.col, 3)));
    this.u = { uL: { value: 1 }, uH: { value: 800 } };
    this.mesh = new Pts(g, new yu({ transparent: !0, depthWrite: !1, uniforms: this.u,
      vertexShader: `attribute vec2 dat; attribute vec3 tint; uniform float uH; varying float vA; varying vec3 vC; void main(){ vec4 m=viewMatrix*vec4(position,1.); vA=dat.y; vC=tint; gl_PointSize=min(dat.x*uH/max(.5,-m.z),260.); gl_Position=dat.y>0.?projectionMatrix*m:vec4(2.,2.,2.,1.); }`,
      fragmentShader: `uniform float uL; varying float vA; varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.1,1.,d))*vA; if(a<.01) discard; gl_FragColor=vec4(vC*uL,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
    this.mesh.frustumCulled = !1; this.mesh.visible = !1; this.mesh.renderOrder = 5; scene.add(this.mesh);
    // Motes: pollen and dust by day, fireflies over Texas after dark
    let k = q.grass > 2e4 ? 190 : 110, m = new Float32Array(k * 3); for (let i = 0; i < k * 3; i++) m[i] = Math.random(); let h = new ho(); h.setAttribute(`position`, new eo(m, 3));
    this.mu = { uT: { value: 0 }, uC: { value: new U() }, uA: { value: 0 }, uF: { value: 0 }, uCol: { value: new K() }, uW: { value: new H() }, uH: this.u.uH };
    this.motes = new Pts(h, new yu({ transparent: !0, depthWrite: !1, blending: 2, uniforms: this.mu,
      vertexShader: `uniform float uT,uF,uH; uniform vec3 uC; uniform vec2 uW; varying float vA; void main(){ vec3 b=vec3(22.,5.,22.); vec3 p=position*b; p.xz+=uW*uT*.35; p.x+=sin(uT*.6+position.z*40.)*.5; p.y+=sin(uT*.5+position.x*50.)*.35; p.xz=mod(p.xz-uC.xz+11.,22.)-11.+uC.xz; p.y+=uC.y-2.2; vec4 m=viewMatrix*vec4(p,1.); float tw=.5+.5*sin(uT*(1.+position.y)*1.7+position.x*60.); vA=mix(.35+.65*tw,smoothstep(.75,1.,tw),uF)*smoothstep(11.,6.,-m.z)*smoothstep(.6,2.,-m.z); gl_PointSize=mix(.022,.05,uF)*uH/max(.6,-m.z); gl_Position=projectionMatrix*m; }`,
      fragmentShader: `uniform float uA; uniform vec3 uCol; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(uCol,(1.-smoothstep(.0,1.,d))*vA*uA); }` }));
    this.motes.frustumCulled = !1; this.motes.renderOrder = 6; scene.add(this.motes);
  }
  puff(x, y, z, { n = 3, color = [0.62, 0.5, 0.36], size = 0.5, up = 0.5, spread = 0.6, life = 1.1, a = 0.35, grow = 1.6 } = {}) {
    for (let i = 0; i < n; i++) { let k = this.head; this.head = (this.head + 1) % this.n; let r = () => Math.random() - 0.5;
      this.pos.set([x + r() * spread, y + Math.random() * 0.2, z + r() * spread], k * 3); this.vel.set([r() * spread * 1.6, up * (0.5 + Math.random()), r() * spread * 1.6], k * 3); this.col.set(color.map((v) => v * (0.85 + Math.random() * 0.3)), k * 3);
      this.life[k * 2] = this.life[k * 2 + 1] = life * (0.7 + Math.random() * 0.6); this.size[k] = size * (0.7 + Math.random() * 0.6); this.dat[k * 2 + 1] = a; this.vel[k * 3 + 1] || 0; this.mesh.userData[k] = [a, grow]; }
    this.live = 1;
  }
  update(dt, w) {
    let s = w.sky, H_ = innerHeight * (window.devicePixelRatio || 1) * 0.7 / Math.tan((w.camera.fov * Math.PI) / 360); this.u.uH.value = Math.min(4000, H_);
    if (this.live) { let any = 0, wx = s.windX * s.wind * 0.25, wz = s.windZ * s.wind * 0.25;
      for (let k = 0; k < this.n; k++) { let l = this.life[k * 2]; if (l <= 0) { this.dat[k * 2 + 1] = 0; continue; } any = 1; l = this.life[k * 2] = l - dt; let t = X(1 - l / this.life[k * 2 + 1]), [a, grow] = this.mesh.userData[k]; let i = k * 3;
        this.vel[i + 1] -= dt * 0.5; for (let j of [0, 1, 2]) this.vel[i + j] *= 1 - 1.4 * dt; this.pos[i] += (this.vel[i] + wx * t) * dt; this.pos[i + 1] += this.vel[i + 1] * dt; this.pos[i + 2] += (this.vel[i + 2] + wz * t) * dt; this.dat[k * 2] = this.size[k] * (1 + t * grow); this.dat[k * 2 + 1] = a * Q(1, 0.3, t) * Q(0, 0.06, t + 0.02); }
      this.live = any; this.mesh.visible = !!any; this.u.uL.value = 0.12 + s.daylight * 0.95; for (let e of [this.aP, this.aD, this.aC]) e.needsUpdate = !0; }
    let m = this.mu, fire = !w.region.safari && !w.region.peaks && s.hour > 19 ? 1 : 0, day = s.daylight, rain = s.w.rain;
    m.uT.value = w.time % 4000; m.uC.value.copy(w.camera.position); m.uW.value.set(s.windX * s.wind, s.windZ * s.wind); m.uF.value = fire && day < 0.3 ? 1 : 0;
    m.uCol.value.copy(s.u.uSunCol.value); m.uF.value && m.uCol.value.setRGB(0.75, 1, 0.25);
    m.uA.value = rain > 0.1 ? 0 : m.uF.value ? 0.95 : day * X(1.15 - s.w.cloud) * (w.region.safari ? 0.6 : 0.42); this.motes.visible = m.uA.value > 0.02 && w.camera.fov > 20;
  }
};
// Dry ground kicks up dust behind anything running
var kickDust = (w, p, speed, big = 1) => {
  if (w.sky.w.rain > 0.2 || w.camera.position.distanceTo(p) > 170 || w.terrain.waterDepth(p.x, p.z) > 0) return; let d = w.region.palette.dirt || [150, 120, 90];
  w.fx.puff(p.x, w.terrain.heightAt(p.x, p.z) + 0.08, p.z, { n: 1, color: d.map((v) => v / 215), size: (0.34 + speed * 0.028) * big, a: w.region.safari ? 0.3 : 0.17, up: 0.35 + speed * 0.03, spread: 0.5 * big, life: 1.3 });
};
_3.prototype.puff = function (p) { let w = this.g.world, d = w.region.palette.dirt || [150, 120, 90]; w.terrain.waterDepth(p.x, p.z) > 0 ? w.fx.puff(p.x, p.y, p.z, { n: 6, color: [0.8, 0.86, 0.9], size: 0.35, up: 2.2, a: 0.5, life: 0.8 }) : w.fx.puff(p.x, p.y, p.z, { n: 6, color: d.map((v) => v / 230), size: 0.42, up: 1.5, spread: 0.45, a: 0.55, life: 1.2 }); };
