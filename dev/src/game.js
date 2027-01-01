function t0(e) {
  return (
    (e = Math.imul((e ^ 0x9e3779b9) >>> 0, 0x85ebca6b)),
    (e ^= e >>> 13),
    (e = Math.imul(e, 0xc2b2ae35)),
    (e ^= e >>> 16) >>> 0
  );
}
var n0 = class {
    constructor(e = 1) {
      this.s = t0(e >>> 0) || 1;
    }
    next() {
      let e = (this.s += 0x6d2b79f5);
      return (
        (e = Math.imul(e ^ (e >>> 15), e | 1)),
        (((e ^= e + Math.imul(e ^ (e >>> 7), e | 61)) ^ (e >>> 14)) >>> 0) / 4294967296
      );
    }
    range(e, t) {
      return e + (t - e) * this.next();
    }
    int(e, t) {
      return Math.floor(this.range(e, t + 1));
    }
    chance(e) {
      return this.next() < e;
    }
    pick(e) {
      return e[Math.floor(this.next() * e.length)];
    }
    normal(e = 0, t = 1) {
      let n = Math.max(1e-9, this.next()),
        r = this.next();
      return e + t * Math.sqrt(-2 * Math.log(n)) * Math.cos(6.28318 * r);
    }
    weighted(e) {
      let t = 0;
      for (let n of e) t += n[1];
      let n = this.next() * t;
      for (let t of e) if ((n -= t[1]) <= 0) return t[0];
      return e[0][0];
    }
  },
  r0 = (e, t, n) => t0((Math.imul(e, 374761393) + Math.imul(t, 668265263) + Math.imul(n, 0x4bf19f61)) | 0) / 4294967296;
function i0(e, t, n = 0) {
  let r = Math.floor(e),
    i = Math.floor(t),
    a = e - r,
    o = t - i,
    s = a * a * a * (a * (a * 6 - 15) + 10),
    c = o * o * o * (o * (o * 6 - 15) + 10),
    l = r0(r, i, n),
    u = r0(r + 1, i, n),
    d = r0(r, i + 1, n),
    f = r0(r + 1, i + 1, n);
  return l + (u - l) * s + (d - l) * c + (l - u - d + f) * s * c;
}
function a0(e, t, n = 0, r = 4) {
  let i = 0.5,
    a = 1,
    o = 0,
    s = 0;
  for (let c = 0; c < r; c++) ((o += i * i0(e * a, t * a, n + c * 17)), (s += i), (i *= 0.5), (a *= 2.03));
  return o / s;
}
var X = (e, t = 0, n = 1) => (e < t ? t : e > n ? n : e),
  Z = (e, t, n) => e + (t - e) * n,
  Q = (e, t, n) => {
    let r = X((n - e) / (t - e));
    return r * r * (3 - 2 * r);
  },
  o0 = (e, t, n, r) => e + (t - e) * (1 - Math.exp(-n * r)),
  s0 = (e, t) => {
    let n = (t - e) % 6.283185307;
    return (n > Math.PI && (n -= 6.283185307), n < -Math.PI && (n += 6.283185307), n);
  },
  c0 = 2.5,
  l0 = -0.35;
function u0(e, t, n) {
  let r = 1e9;
  for (let i = 0; i < e.length - 1; i++) {
    let [a, o] = e[i],
      [s, c] = e[i + 1],
      l = s - a,
      u = c - o,
      d = X(((t - a) * l + (n - o) * u) / (l * l + u * u)),
      f = Math.hypot(t - a - l * d, n - o - u * d);
    f < r && (r = f);
  }
  return r;
}
// Which version of a ground tile this camera needs: the coarsest that is nowhere off by more than GROUND_PX of a point on screen. A scope makes everything bigger, so it gets the full ground back by itself
var GROUND_PX = 0.5, groundV = null;
function groundStep(r, cam, ball, at) {
  groundV ||= ball.center.clone(); let e = cam.matrixWorld.elements, d = groundV.set(e[12], e[13], e[14]).distanceTo(ball.center) - ball.radius; if (!(d > 0) || !cam.isPerspectiveCamera) return 0;
  let px = ((r.domElement.height / r.getPixelRatio()) * cam.projectionMatrix.elements[5]) / (2 * d), i = at.length - 1; while (i && at[i][2] * px > GROUND_PX) i--; return i;
}
var d0 = class {
    constructor(e, plan) {
      ((this.region = e),
        (this.size = e.size),
        (this.half = e.size / 2),
        (this.bound = this.half - 32),
        (this.seed = e.seed),
        (this.roads = e.roads.map((e) =>
          new Cl(e.map((e) => new U(e[0], 0, e[1]))).getPoints(e.length * 6).map((e) => [e.x, e.z]),
        )),
        (this.ponds = e.ponds.map((e) => ({ ...e }))));
      this.flood = e.flood ?? null;
      for (let e of this.ponds) e.level = this.flood ?? this.hillBase(e.x, e.z) - 0.4;
      ((this.n = Math.round(this.size / c0) + 1), (this.h = new Float32Array(this.n * this.n)));
      for (let e = 0; e < this.n; e++)
        for (let t = 0; t < this.n; t++) this.h[e * this.n + t] = this.compute(t * c0 - this.half, e * c0 - this.half);
      this.flood !== null && landOf(this).water(this);
      plan || ((this.group = new ci()), this.buildTextures(), this.buildMesh(), this.buildWater());
    }
    creekZ(e) {
      let t = this.region.creek,
        n = t.offset;
      for (let [r, i, a] of t.waves) n += r * Math.sin(e * i + a);
      return n;
    }
    creekDist(e, t) {
      let n = t - this.creekZ(e),
        r = (this.creekZ(e + 2) - this.creekZ(e - 2)) / 4;
      return Math.abs(n) / Math.sqrt(1 + r * r);
    }
    hillBase(e, t) {
      if (this.flood !== null) return landOf(this).base(this, e, t);
      let n = this.seed,
        r = this.creekDist(e, t),
        i =
          a0(e * (this.region.freq || 0.0062) + 40, t * (this.region.freq || 0.0062) + 11, n, 4) ** 1.25 * this.region.hills * 1.9 +
          (a0(e * 0.045, t * 0.045, n + 5, 2) - 0.5) * 1.1,
        a = -1.5 + Q(2.5, 9.5, r) * 2.5,
        o = Q(this.half - 45, this.half + 130, Math.max(Math.abs(e), Math.abs(t))) * (this.region.peaks ? this.region.ring * (0.25 + 0.95 * (1 - Math.abs(2 * a0(e * 0.0045, t * 0.0045, n + 9, 4) - 1)) ** 2) * (0.45 + 0.55 * Q(this.half - 45, this.half + 260, Math.max(Math.abs(e), Math.abs(t)))) : 34 * a0(e * 0.004, t * 0.004, n + 9, 3));
      let y = a + i * Q(7, 95, r) + o;
      return this.region.carve ? this.region.carve(this, e, t, y, r) : y;
    }
    compute(e, t) {
      let n = this.hillBase(e, t);
      if (this.flood !== null) return landOf(this).finish(this, e, t, n);
      for (let r of this.ponds) {
        let i = Math.hypot(e - r.x, t - r.z) * (1 + (i0(e * 0.09, t * 0.09, 3) - 0.5) * 0.25);
        i < r.r * 2.6 &&
          (n = Z(
            i < r.r ? r.level - 1.7 * (1 - (i / r.r) ** 2) + 0.05 : r.level + 0.05 + 0.75 * Q(r.r, r.r * 1.35, i),
            n,
            Q(r.r * 1.3, r.r * 2.6, i),
          ));
      }
      for (let r of this.region.pads || []) {
        let i = Math.hypot(e - r[0], t - r[1]);
        i < r[2] * 2.4 && (n = Z((r[3] ??= this.hillBase(r[0], r[1])), n, Q(r[2], r[2] * 2.4, i)));
      }
      return n;
    }
    heightAt(e, t) {
      let n = this.n,
        r = (e + this.half) / c0,
        i = (t + this.half) / c0;
      if (r < 0 || i < 0 || r >= n - 1 || i >= n - 1) return this.compute(e, t);
      let a = r | 0,
        o = i | 0,
        s = r - a,
        c = i - o,
        l = this.h,
        u = o * n + a,
        d = l[u],
        f = l[u + 1],
        p = l[u + n],
        m = l[u + n + 1];
      return s + c < 1 ? d + (f - d) * s + (p - d) * c : m + (p - m) * (1 - s) + (f - m) * (1 - c);
    }
    normalAt(e, t, n = new U()) {
      let r = 1.2;
      return n
        .set(this.heightAt(e - r, t) - this.heightAt(e + r, t), 2 * r, this.heightAt(e, t - r) - this.heightAt(e, t + r))
        .normalize();
    }
    roadDist(e, t) {
      let n = 1e9;
      for (let r of this.roads) n = Math.min(n, u0(r, e, t));
      return n;
    }
    waterDepth(e, t) {
      let n = this.heightAt(e, t);
      if (this.flood !== null) return Math.max(0, this.flood - n);
      for (let r of this.ponds) if (Math.hypot(e - r.x, t - r.z) < r.r * 1.25) return Math.max(0, r.level - n);
      return !this.region.creek.dry && this.creekDist(e, t) < 12 ? Math.max(0, l0 - n) : 0;
    }
    woods(e, t) {
      if (this.flood !== null) return landOf(this).woods(this, e, t);
      let n = a0(e * 0.013 + 7, t * 0.013 + 3, this.seed + 21, 3),
        r = 1 - Q(10, 46, this.creekDist(e, t));
      let R = this.region;
      return X(Q(0.5, 0.64, n + (R.woodBias || 0)) + r * 0.75 * Q(0.35, 0.6, a0(e * 0.03, t * 0.03, 88, 2))) * (R.clears ? this.keep(e, t) : R.thin ? R.thin(e, t) : 1);
    }
    brush(e, t) {
      if (this.flood !== null) return landOf(this).brush(this, e, t);
      let R = this.region;
      return Q(0.44, 0.66, a0(e * 0.02 + 90, t * 0.02 + 60, this.seed + 33, 3) + (R.brushBias || 0)) * (R.clears ? this.keep(e, t) : R.thin ? R.thin(e, t) : 1);
    }
    surface(e, t) {
      return this.waterDepth(e, t) > 0.04
        ? `water`
        : this.roadDist(e, t) < 2.6 || (this.region.creek.dry && this.creekDist(e, t) < 5)
          ? `dirt`
          : this.woods(e, t) > 0.55
            ? `leaves`
            : `grass`;
    }
    buildTextures() {
      let e = this.region.palette,
        n = this.size,
        r = new Uint8Array(1048576),
        i = (e, t, n) => [Z(e[0], t[0], n), Z(e[1], t[1], n), Z(e[2], t[2], n)];
      this.roadMap = new Float32Array(262144);
      for (let t = 0; t < 512; t++)
        for (let a = 0; a < 512; a++) {
          let o = ((a + 0.5) / 512) * n - this.half,
            s = ((t + 0.5) / 512) * n - this.half,
            c = (t * 512 + a) * 4,
            l = this.woods(o, s),
            u = this.brush(o, s),
            d = a0(o * 0.05, s * 0.05, 71, 3),
            f = a0(o * 0.21, s * 0.21, 72, 2),
            p = i(e.grassA, e.grassB, Q(0.38, 0.62, d));
          p = i(p, e.dry, Q(0.5, 0.72, a0(o * 0.017, s * 0.017, 73, 3)) * 0.8);
          let m = 0.95 - u * 0.12;
          ((p = i(p, e.litter || [112, 94, 62], l * 0.55)), (m -= l * 0.42));
          let h = Q(0.63, 0.74, f * 0.5 + a0(o * 0.08, s * 0.08, 79, 2) * 0.5) * 0.75;
          ((p = i(p, e.dirt, h)), (m *= 1 - h));
          let g = Q(
            0.34,
            0.6,
            Math.hypot(this.heightAt(o + 2, s) - this.heightAt(o - 2, s), this.heightAt(o, s + 2) - this.heightAt(o, s - 2)) / 4 +
              (f - 0.5) * 0.2,
          );
          ((p = i(p, e.rock, g * 0.8)), (m *= 1 - g * 0.8));
          if (this.region.snow) {
            let sn = Q(this.region.snow[0], this.region.snow[1], this.heightAt(o, s) + (f - 0.5) * 16 + (d - 0.5) * 14) * (1 - g * 0.6);
            ((p = i(p, [232, 236, 240], sn)), (m *= 1 - sn * 0.92));
          }
          let _ = this.roadDist(o, s),
            v = Q(3.6, 1.9, _) * (1 - 0.45 * Q(0.75, 0.25, _));
          ((p = i(p, e.road || [168, 136, 98], v)), (m *= 1 - Q(3.4, 2.1, _)));
          let y = 1 - Q(4, 13, this.creekDist(o, s));
          if (this.region.creek.dry) {
            let k = 1 - Q(4.5, 9, this.creekDist(o, s) + (f - 0.5) * 5);
            ((p = i(p, e.sand, k * 0.95)), (m *= 1 - k * 0.97), (y = 0));
          }
          if (this.flood !== null) {
            let dp = this.flood - this.heightAt(o, s), un = Q(-0.12, 0.12, dp);
            ((y = 0), (p = i(p, e.mud, un * 0.8)), (m = Z(m, (0.35 + 0.6 * Q(0.4, 0.6, d)) * (1 - Q(0.3, 0.6, dp)) * (1 - l * 0.6), un) * Q(1.5, 4, _)));
          } else for (let e of this.ponds) y = Math.max(y, 1 - Q(e.r * 0.95, e.r * 1.45, Math.hypot(o - e.x, s - e.z)));
          ((p = i(p, e.mud, y * 0.72)), y > 0.8 ? (m *= 0.25) : y > 0.1 && (m = Math.min(1, m + 0.25)));
          for (let e of this.region.plots || []) {
            let t = Q(e.r + 0.8, e.r - 1.2, Math.hypot(o - e.x, s - e.z));
            t > 0 && ((p = i(p, Math.sin(o * 2.4 + s * 0.5) > 0.2 ? [74, 112, 44] : [92, 128, 54], t * 0.92)), (m = Z(m, 0.92, t)));
          }
          for (let t of this.region.bare || []) {
            let n = u0([[t.x1, t.z1], [t.x2, t.z2]], o, s);
            n < t.w / 2 + 1.6 && ((p = i(p, e.dirt, Q(t.w / 2 + 1.6, t.w / 2 + 0.4, n) * 0.8)), (m *= Q(t.w / 2 + 0.2, t.w / 2 + 1.5, n)));
          }
          this.region.tint && ([p, m] = this.region.tint(this, o, s, p, m, i, f));
          for (let t of this.region.landmarks) {
            let n = Math.hypot(o - t.x, s - t.z),
              r = t.bare ?? (t.type === `camp` ? 13 : t.type === `feeder` ? 8 : 4.5),
              a = 1 - Q(r * 0.5, r, n);
            ((p = i(p, e.dirt, a * 0.85)), (m *= 1 - a * 0.95));
          }
          let b = 0.9 + f * 0.2;
          ((this.roadMap[t * 512 + a] = _),
            (r[c] = p[0] * b),
            (r[c + 1] = p[1] * b),
            (r[c + 2] = p[2] * b),
            (r[c + 3] = X(m) * 255));
        }
      ((this.colorData = r), (this.colorN = 512));
      let a = (e) => {
        let t = new Es(e, 512, 512, T);
        return ((t.magFilter = s), (t.minFilter = l), (t.generateMipmaps = !0), (t.colorSpace = ft), (t.needsUpdate = !0), t);
      };
      this.colorTex = a(r);
      let o = new Uint16Array(this.n * this.n);
      for (let e = 0; e < o.length; e++) o[e] = Ca.toHalfFloat(this.h[e]);
      ((this.heightTex = new Es(o, this.n, this.n, O, _)),
        (this.heightTex.magFilter = this.heightTex.minFilter = s),
        (this.heightTex.needsUpdate = !0));
      let c = new n0(5),
        u = new Float32Array(65536).fill(0.5),
        d = (e, t, n) => {
          let r = ((t & 255) << 8) | (e & 255);
          u[r] = X(u[r] + n);
        };
      for (let e = 0; e < 5200; e++) {
        let e = c.int(0, 255),
          t = c.int(0, 255),
          n = c.range(0, 6.28),
          r = c.int(3, 11),
          i = c.range(-0.16, 0.2);
        for (let a = 0; a < r; a++) d(Math.round(e + Math.cos(n) * a), Math.round(t + Math.sin(n) * a), i);
      }
      for (let e = 0; e < 500; e++) {
        let e = c.int(0, 255),
          t = c.int(0, 255),
          n = c.range(1, 3.4),
          r = c.range(-0.1, 0.24);
        for (let i = -4; i <= 4; i++)
          for (let a = -4; a <= 4; a++) Math.hypot(i, a) < n && d(e + i, t + a, r * (a < 0 ? 1 : -0.7));
      }
      let f = new Uint8Array(262144);
      for (let e = 0; e < 65536; e++) ((f[e * 4] = f[e * 4 + 1] = f[e * 4 + 2] = u[e] * 255), (f[e * 4 + 3] = 255));
      let p = (this.grainTex = new Es(f, 256, 256, T));
      ((p.wrapS = p.wrapT = t),
        (p.magFilter = s),
        (p.minFilter = l),
        (p.generateMipmaps = !0),
        (p.anisotropy = 8),
        (p.needsUpdate = !0));
    }
    buildMesh() {
      let e = this.n,
        t = new Float32Array(e * e * 3),
        n = new Float32Array(e * e * 2),
        r = new Uint32Array((e - 1) * (e - 1) * 6);
      for (let r = 0, i = 0; r < e; r++)
        for (let a = 0; a < e; a++, i++)
          ((t[i * 3] = a * c0 - this.half),
            (t[i * 3 + 1] = this.h[i]),
            (t[i * 3 + 2] = r * c0 - this.half),
            (n[i * 2] = a / (e - 1)),
            (n[i * 2 + 1] = r / (e - 1)));
      for (let t = 0, n = 0; t < e - 1; t++)
        for (let i = 0; i < e - 1; i++) {
          let a = t * e + i;
          ((r[n++] = a), (r[n++] = a + e), (r[n++] = a + 1), (r[n++] = a + 1), (r[n++] = a + e), (r[n++] = a + e + 1));
        }
      let i = new ho();
      (i.setAttribute(`position`, new eo(t, 3)),
        i.setAttribute(`uv`, new eo(n, 2)),
        i.setIndex(new eo(r, 1)),
        i.computeVertexNormals(),
        (this.uWet = { value: 0 }));
      let a = new xu({ map: this.colorTex });
      ((a.onBeforeCompile = (e) => {
        ((e.uniforms.tGrain = { value: this.grainTex }),
          (e.uniforms.uWet = this.uWet), Object.assign(e.uniforms, SEAU),
          (e.vertexShader = e.vertexShader
            .replace(
              `#include <common>`,
              `#include <common>
varying vec3 vW;`,
            )
            .replace(
              `#include <begin_vertex>`,
              `#include <begin_vertex>
vW = position;`,
            )),
          (e.fragmentShader = e.fragmentShader
            .replace(
              `#include <common>`,
              `#include <common>
varying vec3 vW; uniform sampler2D tGrain; uniform float uWet,uSnow,uSeaK,uMud,uDay; uniform vec3 uSeaC;`,
            )
            .replace(
              `#include <map_fragment>`,
              `#include <map_fragment>
        float g1=texture2D(tGrain,vW.xz*.31).r, g2=texture2D(tGrain,vW.zx*.071).r, g3=texture2D(tGrain,vW.xz*.013+.3).r;
        float g4=texture2D(tGrain,vW.zx*1.13).r; float nr=1.-smoothstep(6.,34.,vViewPosition.z);
        diffuseColor.rgb*=(.42+g1*.62+g2*.36)*(.82+g3*.36)*mix(1.,.74+g4*.52,nr); diffuseColor.a=1.; diffuseColor.rgb*=mix(vec3(1.06,1.,.93),vec3(.95,1.,1.04),g3); float ga=smoothstep(.12,.7,texture2D(map,vMapUv).a); diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.32,.56,.12))*uSeaC,uSeaK*ga); diffuseColor.rgb*=1.-uWet*.35;
        if(uMud>0.){ float mp=.5+.25*sin(vW.x*.13+sin(vW.z*.09)*2.)+.25*sin(vW.z*.15+sin(vW.x*.07+2.)*2.), mk=uMud*(.18+.82*(1.-ga))*smoothstep(.36,.62,mp+(g1-.5)*.16); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.3,.235,.19),mk); float fr=1.-abs(dot(normalize(vViewPosition),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.47,.52)*(.4+.6*uDay),mk*smoothstep(.62,.8,uMud)*smoothstep(.6,.75,min(mp,.6)*.62+g2*.5)*fr*.75); }
        float sn=smoothstep(0.,.25,uSnow*1.7-(g3*.6+g2*.5+g1*.3)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9)*(.86+g1*.2)*uDay,sn);
        gRel=texture2D(tGrain,vW.xz*.31,2.).r*nr;`,
            )
            .replace(`#include <common>`, `#include <common>\nfloat gRel=0.;`)
            .replace(
              `#include <normal_fragment_maps>`,
              `#include <normal_fragment_maps>
        { vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); float hx=dFdx(gRel)*.09, hy=dFdy(gRel)*.09; vec3 r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1); vec3 gd=sign(dt)*(hx*r1+hy*r2); normal=normalize(abs(dt)*normal-gd); }`,
            )));
      }),
        this.chunks(i, a, e));
      let o = new cu(1700, 1700, 84, 84);
      o.rotateX(-Math.PI / 2);
      let s = o.attributes.position,
        c = new Float32Array(s.count * 3);
      for (let e = 0; e < s.count; e++) {
        let t = s.getX(e),
          n = s.getZ(e),
          r = Math.max(Math.abs(t), Math.abs(n)),
          i = r < this.half - 8;
        s.setY(e, i ? -30 : this.hillBase(t, n) - 1.2 * Q(this.half + 60, this.half, r));
        let F = this.region.far, a = Q(0.45, 0.62, a0(t * 0.012, n * 0.012, 21, 3)),
          o = 0.85 + a0(t * 0.05, n * 0.05, 4, 2) * 0.3;
        let rgb = F ? m0(m0(F[0], F[1], a), F[2], Q(0.62, 0.75, a0(t * 0.02, n * 0.02, 5, 2))).map((v) => v * o) : [Z(0.5, 0.24, a) * o, Z(0.46, 0.28, a) * o, Z(0.27, 0.15, a) * o];
        if (this.region.peaks && !i && !this.region.noSnow) {
          let y = s.getY(e) + (a0(t * 0.03, n * 0.03, 8, 2) - 0.5) * 40;
          rgb = m0(m0([0.2 * o, 0.27 * o, 0.19 * o], [0.47 * o, 0.45 * o, 0.44 * o], Q(62, 92, y)), [0.93, 0.95, 0.98], Q(92, 122, y));
        }
        new K().setRGB(rgb[0], rgb[1], rgb[2], ft).toArray(c, e * 3);
      }
      (o.setAttribute(`color`, new eo(c, 3)), o.computeVertexNormals(), this.group.add((this.farHills = new fs(o, new xu({ vertexColors: !0 })))));
    }
    // Adds the tile x0..x1, z0..z1 in blocks of k points and returns how far, in yards of height, it strays from the full one
    coarse(out, n, x0, x1, z0, z1, k) {
      let H = this.h, off = 0, cuts = (a, b) => { let L = [a]; while (b - a >= k + 2) L.push((a += k)); L.push(b); return L; }, X = cuts(x0, x1), Z = cuts(z0, z1);
      let tri = (ax, az, bx, bz, cx, cz) => {
        let w = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (!w) return; if (w > 0) { let t = bx; bx = cx; cx = t; t = bz; bz = cz; cz = t; w = -w; }
        let A = az * n + ax, B = bz * n + bx, C = cz * n + cx, a = H[A], b = H[B], c = H[C]; out.push(A, B, C);
        for (let z = Math.min(az, bz, cz), Ze = Math.max(az, bz, cz); z <= Ze; z++) for (let x = Math.min(ax, bx, cx), Xe = Math.max(ax, bx, cx); x <= Xe; x++) {
          let v = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / w, u = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / w; if (v < 0 || u < 0 || u + v > 1) continue;
          let d = Math.abs(a + (b - a) * v + (c - a) * u - H[z * n + x]); d > off && (off = d);
        }
      };
      for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < X.length; i++) {
        let l = X[i], r = X[i + 1], t = Z[j], b = Z[j + 1], el = l === x0, er = r === x1, et = t === z0, eb = b === z1;
        if (!(el || er || et || eb)) { tri(l, t, l, b, r, t); tri(r, t, l, b, r, b); continue; }
        let mx = (l + r) >> 1, mz = (t + b) >> 1, P = [];
        for (let x = l; x < r; x += et ? 1 : r - l) P.push([x, t]); for (let z = t; z < b; z += er ? 1 : b - t) P.push([r, z]); for (let x = r; x > l; x -= eb ? 1 : r - l) P.push([x, b]); for (let z = b; z > t; z -= el ? 1 : b - t) P.push([l, z]);
        P.forEach((p, q) => { let o = P[(q + 1) % P.length]; tri(mx, mz, p[0], p[1], o[0], o[1]); });
      }
      return off;
    }
    chunks(geo, mat, n) {
      let N = Math.max(4, Math.round(this.size / 110)), pos = geo.attributes.position;
      for (let cz = 0; cz < N; cz++)
        for (let cx = 0; cx < N; cx++) {
          let x0 = Math.floor((cx * (n - 1)) / N), x1 = Math.floor(((cx + 1) * (n - 1)) / N), z0 = Math.floor((cz * (n - 1)) / N), z1 = Math.floor(((cz + 1) * (n - 1)) / N), idx = [], lo = 1e9, hi = -1e9;
          for (let t = z0; t < z1; t++) for (let i = x0; i < x1; i++) { let a = t * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
          for (let t = z0; t <= z1; t++) for (let i = x0; i <= x1; i++) { let y = this.h[t * n + i]; y < lo && (lo = y); y > hi && (hi = y); }
          // Coarser versions of the same tile behind the full one, in one list. The edge keeps every point, so no two tiles can gap
          let at = [[0, idx.length, 0]]; for (let k of [2, 4, 8]) { let from = idx.length, off = this.coarse(idx, n, x0, x1, z0, z1, k); at.push([from, idx.length - from, off]); }
          let g = new ho(); for (let k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
          g.setIndex(new eo(new Uint32Array(idx), 1)); g.setDrawRange(0, at[0][1]);
          let ax = pos.getX(x0), bx = pos.getX(x1), az = pos.getZ(z0 * n), bz = pos.getZ(z1 * n);
          g.boundingSphere = new oo(new U((ax + bx) / 2, (lo + hi) / 2, (az + bz) / 2), Math.hypot(bx - ax, hi - lo, bz - az) / 2 + 0.5);
          let m = new fs(g, mat); m.onBeforeRender = (r, c, cam) => { let l = at[groundStep(r, cam, g.boundingSphere, at)]; g.setDrawRange(l[0], l[1]); }; ((m.receiveShadow = !0), (m.matrixAutoUpdate = !1), this.group.add(m), (this.mesh = m));
        }
    }
    buildWater() {
      this.uWater = {
        uTime: { value: 0 },
        uHor: { value: new K() },
        uZen: { value: new K() },
        uDay: { value: 1 },
        uDeep: { value: new K(2832940) },
        uSun: { value: new U(0, 1, 0) },
        uSunCol: { value: new K() },
        uRain: { value: 0 },
      };
      let e = new yu({
        transparent: !0,
        depthWrite: !1,
        fog: !0,
        uniforms: {
          ...gu.clone(Y.fog),
          ...this.uWater,
          tGrain: { value: this.grainTex },
          tHeight: { value: this.heightTex },
          uSize: { value: this.size },
        },
        vertexShader: `varying vec3 vW; varying float vFogDepth; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vFogDepth=-mv.z; gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform float uTime,uRain,uSize,uDay; uniform vec3 uHor,uZen,uDeep,uSun,uSunCol,fogColor; uniform float fogNear,fogFar; uniform sampler2D tGrain,tHeight; varying vec3 vW; varying float vFogDepth;
      float h1(float x){ return fract(sin(x*91.7)*437.5); } float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
      void main(){ float t=uTime; vec2 p=vW.xz; vec3 T=cameraPosition-vW; float ds=length(T); vec3 V=T/ds;
        vec2 g=vec2(0.); g+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*1.7+t*1.3)*.028; g+=vec2(-.45,.89)*cos(dot(p,vec2(-.45,.89))*3.1+t*1.9)*.024; g+=vec2(.97,-.24)*cos(dot(p,vec2(.97,-.24))*5.3-t*2.4)*.018;
        float a=texture2D(tGrain,p*.035+vec2(t*.011,t*.006)).r-.5, b=texture2D(tGrain,p*.06-vec2(t*.008,-t*.013)).r-.5, c=texture2D(tGrain,p.yx*.17+t*.03).r-.5;
        g+=vec2(a+c*.5,b-c*.5)*(.16+uRain*.7); g*=1./(1.+ds*.018); vec3 n=normalize(vec3(g.x,1.,g.y));
        float f=.04+.96*pow(1.-max(dot(n,V),0.),4.2); vec3 R=reflect(-V,n); R.y=abs(R.y);
        vec3 sky=mix(uHor,uZen,pow(smoothstep(0.,.75,R.y),.62)); sky+=uSunCol*pow(max(dot(R,uSun),0.),24.)*.2;
        float az=atan(R.x,R.z); float bank=.035+.075*n1(az*9.+3.)+.045*n1(az*31.); float tr=1.-smoothstep(bank-.02,bank+.02,R.y); sky=mix(sky,uHor*.16+vec3(.035,.045,.02)*uDay,tr*.8);
        float depth=vW.y-texture2D(tHeight,vW.xz/uSize+.5).r;
        vec3 body=mix(uDeep*2.6+vec3(.05,.045,.025)*uDay,uDeep,smoothstep(0.,1.1,depth)); vec3 col=mix(body,sky,clamp(f*1.05,0.,1.));
        float gl=pow(max(dot(R,uSun),0.),420.); col+=uSunCol*gl*5.*(.5+c+.5);
        float lap=depth+.035*sin(t*1.1+p.x*.7+p.y*.5)+c*.06; float foam=(1.-smoothstep(.02,.1,abs(lap-.07)))*.22*(.6+a); col+=foam*(.25+uDay);
        float al=clamp(depth*1.9+.12,0.,.95); al=max(al,f); al=max(al,foam);
        gl_FragColor=vec4(col,al*smoothstep(0.,.05,depth));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float ff=smoothstep(fogNear,fogFar,vFogDepth); ff=1.-(1.-ff)*exp(-vFogDepth*.0007); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);
      }`,
      });
      if (this.flood !== null) {
        let n = new fs(new cu(this.size, this.size).rotateX(-Math.PI / 2), e);
        ((n.position.y = this.flood), this.group.add(n));
        return;
      }
      for (let t of this.ponds) {
        let n = new fs(new ul(t.r * 1.3, 40).rotateX(-Math.PI / 2), e);
        (n.position.set(t.x, t.level, t.z), this.group.add(n));
      }
      let t = [],
        n = [],
        r = 0;
      for (let e = -this.half; e <= this.half; e += 5, r += 2) {
        let i = this.creekZ(e),
          a = (this.creekZ(e + 1) - this.creekZ(e - 1)) / 2,
          o = Math.hypot(1, a);
        (t.push(e + (a / o) * 8, l0, i - 8 / o, e - (a / o) * 8, l0, i + 8 / o), r && n.push(r - 2, r - 1, r, r, r - 1, r + 1));
      }
      let i = new ho();
      (i.setAttribute(`position`, new q(t, 3)), i.setIndex(n), this.region.creek.dry || this.group.add(new fs(i, e)));
    }
  },
  f0 = (e, t, n, r, i) => 0.5 * (2 * t + (n - e) * i + (2 * e - 5 * t + 4 * n - r) * i * i + (3 * t - e - 3 * n + r) * i * i * i),
  p0 = class {
    constructor() {
      ((this.p = []), (this.c = []), (this.si = []), (this.sw = []), (this.i = []));
    }
    tube(e, { radial: t = 10, sub: n = 2, color: r = () => [1, 1, 1], bones: i = [0], ref: a = [1, 0, 0] } = {}) {
      let o = [],
        s = e.length;
      for (let t = 0; t < s - 1; t++)
        for (let r = 0; r < n; r++) {
          let i = r / n,
            a = e[Math.max(0, t - 1)],
            c = e[t],
            l = e[t + 1],
            u = e[Math.min(s - 1, t + 2)],
            d = (e) => f0(e(a), e(c), e(l), e(u), i);
          o.push({
            p: [d((e) => e.p[0]), d((e) => e.p[1]), d((e) => e.p[2])],
            rx: Math.max(
              0.001,
              d((e) => e.rx),
            ),
            ry: Math.max(
              0.001,
              d((e) => e.ry ?? e.rx),
            ),
            b: (c.b ?? 0) + ((l.b ?? 0) - (c.b ?? 0)) * i,
          });
        }
      let c = e[s - 1];
      o.push({ p: c.p, rx: c.rx, ry: c.ry ?? c.rx, b: c.b ?? 0 });
      let l = this.p.length / 3,
        u = new U(...a),
        d = new U(),
        f = new U(),
        p = new U(),
        m = o.length,
        h = (e) => {
          let t = Math.min(i.length - 1, Math.floor(e)),
            n = Math.min(i.length - 1, t + 1),
            r = e - Math.floor(e);
          return [i[t], i[n], 1 - r, r];
        };
      for (let e = 0; e < m; e++) {
        let n = o[Math.max(0, e - 1)].p,
          i = o[Math.min(m - 1, e + 1)].p,
          a = o[e];
        (d.set(i[0] - n[0], i[1] - n[1], i[2] - n[2]).normalize(),
          f.copy(u).addScaledVector(d, -u.dot(d)).normalize(),
          p.crossVectors(d, f));
        let s = h(a.b);
        for (let n = 0; n < t; n++) {
          let i = (n / t) * Math.PI * 2,
            o = Math.cos(i),
            c = Math.sin(i),
            l = a.p[0] + f.x * o * a.rx + p.x * c * a.ry,
            u = a.p[1] + f.y * o * a.rx + p.y * c * a.ry,
            d = a.p[2] + f.z * o * a.rx + p.z * c * a.ry;
          (this.p.push(l, u, d),
            this.c.push(...r({ u: e / (m - 1), s: c, c: o, x: l, y: u, z: d })),
            this.si.push(s[0], s[1], 0, 0),
            this.sw.push(s[2], s[3], 0, 0));
        }
      }
      for (let e = 0; e < m - 1; e++)
        for (let n = 0; n < t; n++) {
          let r = l + e * t + n,
            i = l + e * t + ((n + 1) % t);
          this.i.push(r, i, r + t, i, i + t, r + t);
        }
      for (let e of [0, m - 1]) {
        let n = o[e],
          i = h(n.b),
          a = this.p.length / 3;
        (this.p.push(...n.p),
          this.c.push(...r({ u: +!!e, s: 0, c: 0, x: n.p[0], y: n.p[1], z: n.p[2] })),
          this.si.push(i[0], i[1], 0, 0),
          this.sw.push(i[2], i[3], 0, 0));
        for (let n = 0; n < t; n++) {
          let r = l + e * t + n,
            i = l + e * t + ((n + 1) % t);
          e ? this.i.push(r, i, a) : this.i.push(i, r, a);
        }
      }
      return this;
    }
    ball(e, t, n, r = 0, [i, a, o] = [1, 1, 1]) {
      let s = [-1, -0.7, 0, 0.7, 1].map((n) => ({
        p: [e[0], e[1], e[2] + n * t * o],
        rx: t * i * Math.sqrt(Math.max(0.02, 1 - n * n)),
        ry: t * a * Math.sqrt(Math.max(0.02, 1 - n * n)),
      }));
      return this.tube(s, { radial: 8, sub: 1, color: typeof n == `function` ? n : () => n, bones: [r] });
    }
    box(e, t, n, r = 0, i) {
      let a = new ll(...t);
      return (i && a.rotateX(i[0]).rotateY(i[1]).rotateZ(i[2]), a.translate(...e), this.geo(a, n, r));
    }
    geo(e, t, n = 0) {
      let r = e.attributes.position,
        i = this.p.length / 3;
      for (let e = 0; e < r.count; e++) {
        let i = r.getX(e),
          a = r.getY(e),
          o = r.getZ(e);
        (this.p.push(i, a, o),
          this.c.push(...(typeof t == `function` ? t({ x: i, y: a, z: o, u: 0, s: 0, c: 0 }) : t)),
          this.si.push(n, 0, 0, 0),
          this.sw.push(1, 0, 0, 0));
      }
      if (e.index) for (let t = 0; t < e.index.count; t++) this.i.push(i + e.index.getX(t));
      else for (let e = 0; e < r.count; e++) this.i.push(i + e);
      return this;
    }
    build(e = !0) {
      let t = new ho(),
        n = new Float32Array(this.c.length),
        r = new K();
      for (let e = 0; e < this.c.length; e += 3) r.setRGB(this.c[e], this.c[e + 1], this.c[e + 2], ft).toArray(n, e);
      return (
        t.setAttribute(`position`, new q(this.p, 3)),
        t.setAttribute(`color`, new eo(n, 3)),
        e && (t.setAttribute(`skinIndex`, new to(this.si, 4)), t.setAttribute(`skinWeight`, new q(this.sw, 4))),
        t.setIndex(this.i),
        t.computeVertexNormals(),
        t
      );
    }
  },
  $ = (e) => [((e >> 16) & 255) / 255, ((e >> 8) & 255) / 255, (e & 255) / 255],
  m0 = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n],
  h0 = { uTime: { value: 0 }, uWind: { value: new H(1, 0) }, uEye: { value: new U(0, 0, -5) }, uHole: { value: 1 } },
  g0 = `{ float pz=-uEye.z, fz=vViewPosition.z; if(uHole>.5 && fz<pz-.6){ vec2 dd=uEye.xy/pz-vViewPosition.xy*-1./fz; float q=length(dd)*pz; float dith=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(q<2.3 && dith>smoothstep(.9,2.3,q)) discard; } }`;
function _0(e) {
  let t = document.createElement(`canvas`);
  t.width = t.height = 256;
  let n = t.getContext(`2d`),
    r = new n0(e.length * 91 + e.charCodeAt(0)),
    i = {
      oak: [230, 13, 6, [`#39461f`, `#4d5c2a`, `#64743a`, `#2d3a1a`, `#768344`]],
      mesquite: [420, 11, 2.4, [`#5f7036`, `#788a45`, `#8d9d57`, `#4e5e2c`]],
      juniper: [420, 12, 3, [`#2c3f27`, `#3a5030`, `#476038`, `#22321f`]],
      bush: [300, 10, 4, [`#6c7445`, `#858a58`, `#555d34`, `#9c9a68`]],
    }[e] || LEAVES[e];
  let sea = leafSea(e, i);
  sea && (i = sea.i);
  WET.art[e]?.(n, r, 256, i[3]);
  sea && sea.k < 1 && bareTwigs(n, r, sea.k, !i[0]);
  for (let e = 0; e < i[0]; e++) {
    let e = r.range(0, 6.28),
      t = r.next() ** 0.62 * 256 * 0.43,
      a = 128 + Math.cos(e) * t,
      o = 128 + Math.sin(e) * t;
    (n.save(),
      n.translate(a, o),
      n.rotate(r.range(0, 6.28)),
      (n.fillStyle = r.pick(i[3])),
      n.beginPath(),
      n.ellipse(0, 0, i[1] * r.range(0.6, 1.2), i[2] * r.range(0.7, 1.2), 0, 0, 7),
      n.fill(),
      (n.strokeStyle = `rgba(255,255,220,.13)`),
      (n.lineWidth = 1),
      n.beginPath(),
      n.moveTo(-i[1] * 0.8, 0),
      n.lineTo(i[1] * 0.8, 0),
      n.stroke(),
      n.restore());
  }
  let a = n.getImageData(0, 0, 256, 256).data,
    o = $(parseInt(i[3][1].slice(1), 16));
  for (let e = 0; e < a.length; e += 4) a[e + 3] < 8 && ((a[e] = o[0] * 255), (a[e + 1] = o[1] * 255), (a[e + 2] = o[2] * 255));
  let c = new Es(new Uint8Array(a), 256, 256, T);
  return (
    (c.colorSpace = ft),
    (c.magFilter = s),
    (c.minFilter = l),
    (c.generateMipmaps = !0),
    (c.anisotropy = 4),
    (c.needsUpdate = !0),
    c
  );
}
var v0 = `float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;`;
function y0(e) {
  let t = new xu({ map: _0(e), alphaTest: 0.34, side: 2, vertexColors: !0 });
  t.leafKind = e;
  return (
    (t.onBeforeCompile = (e) => {
      (Object.assign(e.uniforms, h0),
        (e.vertexShader = e.vertexShader
          .replace(
            `#include <common>`,
            `#include <common>
uniform float uTime; uniform vec2 uWind; uniform vec3 uSunD; varying float vBk,vSn;`,
          )
          .replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 iw=(instanceMatrix*vec4(position,1.)).xyz; float ph=iw.x*.21+iw.z*.17;
        float sw=(sin(uTime*1.3+ph)+.5*sin(uTime*3.1+ph*2.3+position.x*2.))*.012*(.3+position.y*.22);
        transformed.xz+=uWind*sw; transformed.y+=sin(uTime*4.2+position.x*5.+position.z*4.)*.012*length(uWind)*.4;
        vBk=pow(max(dot(normalize(iw-cameraPosition),uSunD),0.),5.); vSn=max(0.,normalize((instanceMatrix*vec4(normal,0.)).xyz).y);
      #endif`,
          )),
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
uniform vec3 uEye,uSunC; uniform float uHole,uSnow,uDay; varying float vBk,vSn;`,
          )
          .replace(
            `#include <alphatest_fragment>`,
            `#include <alphatest_fragment>
${g0} diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.82,.9)*uDay,uSnow*smoothstep(.4,.9,vSn)*.8);`,
          )
          .replace(`#include <normal_fragment_begin>`, v0)
          .replace(
            `#include <opaque_fragment>`,
            `outgoingLight+=reflectedLight.indirectDiffuse*.15+diffuseColor.rgb*uSunC*vBk*vec3(.62,.66,.3);
#include <opaque_fragment>`,
          )));
    }),
    t
  );
}
function b0() {
  let e = new xu({ vertexColors: !0 });
  return (
    (e.onBeforeCompile = (e) => {
      (Object.assign(e.uniforms, h0),
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
uniform vec3 uEye; uniform float uHole;`,
          )
          .replace(
            `#include <map_fragment>`,
            `#include <map_fragment>
${g0}`,
          )));
    }),
    e
  );
}
function x0(e, t, n, r) {
  let i = [],
    a = [],
    o = [],
    s = [],
    c = [],
    l = 0;
  for (let t of e) l += t[3];
  let u = new pn(),
    d = new _r(),
    f = new U(),
    p = new U(),
    m = Math.min(...e.map((e) => e[1] - e[4])),
    h = Math.max(...e.map((e) => e[1] + e[4]));
  for (let g of e) {
    let e = Math.max(3, Math.round((t * g[3]) / l));
    for (let t = 0; t < e; t++) {
      let l = 1 - (2 * (t + 0.5)) / e,
        _ = t * 2.39996 + r.range(0, 0.7),
        v = Math.sqrt(1 - l * l),
        y = r.range(0.55, 1);
      p.set(Math.cos(_) * v, l, Math.sin(_) * v);
      let b = [g[0] + p.x * g[3] * y, g[1] + p.y * g[4] * y, g[2] + p.z * g[3] * y],
        x = n * r.range(0.75, 1.25);
      (d.set(r.range(-1, 1) - 0.5, r.range(0, 6.28), r.range(-0.6, 0.6)),
        u.setFromEuler(d),
        (p.y = p.y * 0.8 + 0.35),
        p.normalize());
      let S = (0.5 + 0.5 * Q(m, h, b[1])) * (0.62 + 0.38 * y) * r.range(0.86, 1.12),
        C = i.length / 3;
      for (let [e, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        (f.set(e * x * 0.5, t * x * 0.5, 0).applyQuaternion(u),
          i.push(b[0] + f.x, b[1] + f.y, b[2] + f.z),
          a.push(p.x, p.y, p.z),
          o.push(e * 0.5 + 0.5, t * 0.5 + 0.5),
          s.push(S, S, S * 0.95));
      c.push(C, C + 1, C + 2, C, C + 2, C + 3);
    }
  }
  let g = new ho();
  return (
    g.setAttribute(`position`, new q(i, 3)),
    g.setAttribute(`normal`, new q(a, 3)),
    g.setAttribute(`uv`, new q(o, 2)),
    g.setAttribute(`color`, new q(s, 3)),
    g.setIndex(c),
    g
  );
}
function S0(e, { h: t, r: n, forks: r, spread: i, bark: a, lean: o = 0.2, low: s = 0.35 }, c) {
  let l = new p0(),
    u = [],
    d = ({ s: e, c: t, y: n }) => {
      let r = 0.8 + 0.22 * Math.sin(e * 9 + n * 7) * Math.cos(t * 8) + (i0(e * 3 + 9, n * 6 + 9, 2) - 0.5) * 0.3;
      return [a[0] * r, a[1] * r, a[2] * r];
    },
    f = e.range(-o, o) * t * 0.4,
    p = e.range(-o, o) * t * 0.4,
    m = t * s;
  l.tube(
    [
      { p: [0, -0.5, 0], rx: n * 1.7 },
      { p: [0, 0.15, 0], rx: n * 1.15 },
      { p: [f * 0.5, m * 0.6, p * 0.5], rx: n * 0.9 },
      { p: [f, m, p], rx: n * 0.75 },
    ],
    { radial: c, sub: 1, color: d },
  );
  for (let a = 0; a < r; a++) {
    let o = (a / r) * 6.28 + e.range(-0.4, 0.4),
      s = i * e.range(0.7, 1.05),
      h = [f + Math.cos(o) * s, t * e.range(0.62, 0.88), p + Math.sin(o) * s];
    (u.push(h),
      l.tube(
        [
          { p: [f, m * 0.9, p], rx: n * 0.6 },
          { p: [f + Math.cos(o) * s * 0.4, m + (h[1] - m) * 0.35, p + Math.sin(o) * s * 0.4], rx: n * 0.42 },
          { p: [f + Math.cos(o + 0.2) * s * 0.75, m + (h[1] - m) * 0.75, p + Math.sin(o + 0.2) * s * 0.75], rx: n * 0.26 },
          { p: h, rx: n * 0.1 },
        ],
        { radial: Math.max(4, c - 2), sub: 1, color: d, ref: [0, 1, 0.3] },
      ));
  }
  return { geo: l.build(!1), tips: u, top: [f, m, p] };
}
var C0 = {
    oak: {
      leaf: `oak`,
      trunk: 0.42,
      cover: 2.6,
      h: 7.5,
      tree: !0,
      variants: 3,
      make(e, t) {
        let n = e.range(6.4, 8.4),
          r = S0(e, { h: n, r: 0.34, forks: 5, spread: 3.3, bark: $(7036238), low: 0.28 }, t ? 8 : 5),
          i = r.tips.map((t) => [t[0], t[1], t[2], e.range(1.5, 2.1), e.range(1.1, 1.5)]);
        return (i.push([r.top[0], n * 0.9, r.top[2], 2.3, 1.5]), [r.geo, x0(i, t ? 170 : 46, t ? 1.55 : 2.7, e)]);
      },
    },
    mesquite: {
      leaf: `mesquite`,
      trunk: 0.2,
      cover: 1.7,
      h: 4,
      tree: !0,
      variants: 3,
      make(e, t) {
        let n = e.range(3.4, 4.8),
          r = S0(e, { h: n, r: 0.17, forks: 4, spread: 2.1, bark: $(5522746), lean: 0.5, low: 0.22 }, t ? 6 : 4),
          i = r.tips.map((t) => [t[0], t[1], t[2], e.range(0.9, 1.3), e.range(0.55, 0.8)]);
        return (i.push([r.top[0], n * 0.85, r.top[2], 1.2, 0.7]), [r.geo, x0(i, t ? 90 : 28, t ? 1.25 : 2, e)]);
      },
    },
    juniper: {
      leaf: `juniper`,
      trunk: 0.28,
      cover: 1.8,
      h: 4.6,
      tree: !0,
      variants: 2,
      make(e, t) {
        let n = e.range(3.6, 5.6),
          r = S0(e, { h: n, r: 0.2, forks: 2, spread: 0.5, bark: $(7824986), low: 0.3 }, t ? 6 : 4),
          i = [];
        for (let t = 0; t < 5; t++) {
          let r = t / 4;
          i.push([e.range(-0.25, 0.25), 0.7 + r * (n - 1), e.range(-0.25, 0.25), 1.55 * (1 - r * 0.72), 0.85]);
        }
        return [r.geo, x0(i, t ? 110 : 30, t ? 1.15 : 1.9, e)];
      },
    },
    bush: {
      leaf: `bush`,
      trunk: 0,
      cover: 1.2,
      h: 1.5,
      variants: 2,
      make(e, t) {
        let n = [];
        for (let t = 0; t < 3; t++)
          n.push([e.range(-0.5, 0.5), e.range(0.35, 0.6), e.range(-0.5, 0.5), e.range(0.5, 0.75), e.range(0.4, 0.6)]);
        return [null, x0(n, t ? 34 : 12, t ? 0.8 : 1.25, e)];
      },
    },
    pear: {
      trunk: 0.35,
      cover: 0.7,
      h: 0.9,
      variants: 2,
      make(e) {
        let t = new p0(),
          n = $(7309900),
          r = (i, a, o, s, c, l) => {
            let u = [Math.cos(c), 0, Math.sin(c)];
            if (
              (t.tube(
                [0, 0.25, 0.55, 0.85, 1].map((e) => ({
                  p: [i + u[0] * e * s * 0.25 * l, a + e * s, o + u[2] * e * s * 0.25 * l],
                  rx: s * 0.46 * Math.sin(Math.min(1, e * 0.86 + 0.12) * Math.PI) + 0.01,
                  ry: 0.045,
                })),
                {
                  radial: 8,
                  sub: 1,
                  ref: [-u[2], 0, u[0]],
                  color: ({ u: t, s: r }) => {
                    let i = 0.75 + t * 0.4 + r * 0.05;
                    return t > 0.93 && e.next() < 0.5 ? [0.62, 0.2, 0.26] : [n[0] * i, n[1] * i, n[2] * i];
                  },
                },
              ),
              l < 3)
            )
              for (let t of [-1, 1])
                e.chance(0.8) &&
                  r(
                    i + u[0] * s * 0.2 * l + t * -u[2] * s * 0.26,
                    a + s * 0.82,
                    o + u[2] * s * 0.2 * l + t * u[0] * s * 0.26,
                    s * 0.78,
                    c + e.range(-0.8, 0.8),
                    l + 1,
                  );
          };
        for (let t = 0; t < 6; t++)
          r(e.range(-0.55, 0.55), -0.04, e.range(-0.55, 0.55), e.range(0.28, 0.42), e.range(0, 6.28), 1);
        return [t.build(!1), null];
      },
    },
    rock: {
      trunk: 0.7,
      cover: 0.6,
      h: 0.6,
      variants: 2,
      make(e) {
        let t = new su(1, 2),
          n = t.attributes.position,
          r = new Float32Array(n.count * 3),
          i = e.int(0, 99),
          a = new K();
        for (let e = 0; e < n.count; e++) {
          let t = n.getX(e),
            r = n.getY(e),
            a = n.getZ(e),
            o = 0.62 + 0.7 * i0(t * 1.4 + i, a * 1.4 + r * 1.3, i);
          n.setXYZ(e, t * o, r * o * 0.68, a * o * 0.9);
        }
        t.computeVertexNormals();
        let o = t.attributes.normal;
        for (let e = 0; e < n.count; e++) {
          let t = 0.55 + 0.45 * Q(-0.2, 0.8, o.getY(e)) + (i0(n.getX(e) * 5, n.getZ(e) * 5 + n.getY(e) * 4, 4) - 0.5) * 0.28;
          a.setRGB(0.66 * t, 0.61 * t, 0.54 * t, ft).toArray(r, e * 3);
        }
        return (t.setAttribute(`color`, new eo(r, 3)), [t, null]);
      },
    },
  },
  SEETHRU = new Set([`oak`, `aspen`, `umbrella`, `knobthorn`, `baobab`]),
  w0 = 1100,
  T0 = class {
    constructor(e, t, n) {
      ((this.t = e),
        (this.q = n),
        (this.items = []),
        (this.grid = new Map()),
        (this.group = new ci()),
        t.add(this.group),
        (this.timer = 0),
        this.buildKinds(),
        this.place(),
        this.buildGrass());
    }
    buildKinds() {
      ((this.kinds = {}), (this.meshes = []));
      let e = b0(),
        t = {},
        n = (e, t, n) => {
          if (!e) return null;
          let r = new dc(e, t, w0);
          return (
            (r.count = 0),
            (r.frustumCulled = !1),
            (r.castShadow = r.receiveShadow = n),
            this.group.add(r),
            this.meshes.push(r),
            r
          );
        };
      for (let [r, i] of Object.entries(C0)) {
        if (this.t.region.kinds && !this.t.region.kinds.includes(r)) continue;
        let a = i.leaf && (t[i.leaf] ||= y0(i.leaf));
        this.kinds[r] = [];
        for (let t = 0; t < i.variants; t++)
          this.kinds[r].push(
            [!0, !1].map((o) => {
              let [s, c] = i.make(new n0(r.charCodeAt(0) * 31 + t * 7), o);
              return [n(s, e, o), n(c, a, o)].filter(Boolean);
            }),
          );
      }
    }
    add(e, t, n, r, i) {
      if (!this.kinds[e] && !(e = { rock: [`redrock`, `granite`, `sandstone`, `termite`] }[e]?.find((k) => this.kinds[k]))) return;
      let a = C0[e],
        o = (a.float ? this.t.flood : this.t.heightAt(t, n)) - 0.04,
        s = {
          kind: e,
          v: i.int(0, a.variants - 1),
          x: t,
          y: o,
          z: n,
          s: r,
          m: new G().compose(
            new U(t, o, n),
            new pn().setFromEuler(new _r(0, i.range(0, 6.28), 0)),
            new U(r, r * i.range(0.9, 1.12), r),
          ),
          r: a.trunk * r,
          cover: a.cover * r,
          h: a.h * r,
          tree: !!a.tree,
        };
      this.items.push(s);
      let c = `${Math.floor(t / 12)},${Math.floor(n / 12)}`,
        l = this.grid.get(c);
      (l || this.grid.set(c, (l = [])), l.push(s));
    }
    place() {
      if (this.t.flood !== null) return landOf(this.t).plant(this);
      let e = this.t,
        t = new n0(e.seed + 1),
        n = e.half + 26,
        r = 6.2,
        i = e.region.landmarks,
        a = { pan: 0, koppie: 11, camp: e.region.safari ? 19 : 15, feeder: 15, blind: 6, windmill: 6, ruin: 8, cairn: 6 },
        o = (t, n, r) => {
          if (e.region.safari && Math.hypot(t - e.region.spawn.x, n - e.region.spawn.z + 6) < 13 + r) return !1;
          if (e.roadDist(t, n) < 3.4 + r || e.waterDepth(t, n) > 0 || (e.region.clears && e.keep(t, n) < 0.6)) return !1;
          for (let i of e.ponds) if (Math.hypot(t - i.x, n - i.z) < i.r * 1.25 + r) return !1;
          for (let e of i) if (Math.hypot(t - e.x, n - e.z) < (a[e.type] ?? 5) + r) return !1;
          return !0;
        },
        s = (e.region.noLanes ? [] : i)
          .filter((e) => e.type === `blind`)
          .map((e) => [
            e,
            e.look ? { x: e.look[0], z: e.look[1] } : i
              .filter((e) => e.type === `feeder`)
              .sort((t, n) => Math.hypot(t.x - e.x, t.z - e.z) - Math.hypot(n.x - e.x, n.z - e.z))[0],
          ]),
        F = e.region.flora,
        c = (e, t) =>
          s.some(([n, r]) => {
            let i = r.x - n.x,
              a = r.z - n.z,
              o = X(((e - n.x) * i + (t - n.z) * a) / (i * i + a * a));
            return Math.hypot(e - n.x - i * o, t - n.z - a * o) < 4 + o * 9;
          });
      for (let i = -n; i < n; i += r)
        for (let a = -n; a < n; a += r) {
          e.region.cellSeed && (t = new n0((Math.round(i * 7.3) * 73856093) ^ (Math.round(a * 7.3) * 19349663) ^ e.seed));
          let n = a + t.range(0, r),
            s = i + t.range(0, r),
            l = e.woods(n, s),
            u = e.brush(n, s),
            d = t.next();
          if (F) {
            o(n, s, 1) && !c(n, s) && (d < l * F.groveK ? this.add(F.grove(n, s), n, s, t.range(0.72, 1.3), t) : d < l * F.groveK + u * F.loneK + 0.005 && this.add(F.lone(), n, s, t.range(0.5, 1.05), t));
            let f = a + t.range(0, r), p = i + t.range(0, r), q = t.next();
            o(f, p, 0) && (q < e.brush(f, p) * F.shrubK * (1 - l * 0.8) ? c(f, p) || this.add(F.shrub, f, p, t.range(0.7, 1.5), t) : q > 0.955 && this.add(typeof F.odd === `function` ? F.odd(f, p) : F.odd, f, p, t.range(0.35, 1.6), t));
            continue;
          }
          o(n, s, 1) &&
            !c(n, s) &&
            (d < l * 0.46
              ? this.add(
                  l > 0.6 && t.chance(0.62) ? `oak` : t.chance(0.35) ? `juniper` : `mesquite`,
                  n,
                  s,
                  t.range(0.78, 1.25),
                  t,
                )
              : d < l * 0.46 + u * 0.13 + 0.006 &&
                this.add(t.chance(0.8) ? `mesquite` : `juniper`, n, s, t.range(0.65, 1.15), t));
          let f = a + t.range(0, r),
            p = i + t.range(0, r);
          if (o(f, p, 0)) {
            let e = t.next();
            e < u * 0.3 + l * 0.16
              ? c(f, p) || this.add(`bush`, f, p, t.range(0.7, 1.5), t)
              : e > 0.985 - u * 0.02
                ? this.add(`pear`, f, p, t.range(0.8, 1.6), t)
                : e > 0.965 - u * 0.02 && this.add(`rock`, f, p, t.range(0.3, 1.1), t);
          }
        }
      for (let [k, x, z, s] of e.region.extra || []) this.add(k, x, z, s, t);
      let l = i.find((e) => e.type === `cairn`);
      if (l)
        for (let e = 0; e < 9; e++) {
          let n = e * 0.7 + 0.4;
          this.add(`rock`, l.x + Math.cos(n) * (2.6 + e * 0.3), l.z + Math.sin(n) * (2.6 + e * 0.25), 1.2 + (e % 3) * 0.5, t);
        }
      for (let n = -e.half + 10; n < e.half - 10; n += 7)
        for (let r of [-1, 1])
          if (t.chance(0.3)) {
            let i = e.creekZ(n) + r * t.range(7, 11);
            Math.abs(i) < e.half && (!e.region.clears || e.keep(n, i) > 0.6) && this.add([`redrock`, `granite`, `sandstone`].find((k) => e.region.kinds?.includes(k)) || (e.region.kinds?.includes(`termite`) ? `termite` : `rock`), n, i, t.range(0.3, 0.8), t);
          }
    }
    near(e, t, n, r) {
      let i = Math.floor((e - n) / 12),
        a = Math.floor((e + n) / 12),
        o = Math.floor((t - n) / 12),
        s = Math.floor((t + n) / 12);
      for (let e = i; e <= a; e++)
        for (let t = o; t <= s; t++) {
          let n = this.grid.get(`${e},${t}`);
          if (n) {
            for (let e of n) if (r(e) === !0) return !0;
          }
        }
      return !1;
    }
    densityAt(e, t) {
      let n = this.t.colorN,
        r = X(Math.floor((e / this.t.size + 0.5) * n), 0, n - 1),
        i = X(Math.floor((t / this.t.size + 0.5) * n), 0, n - 1);
      return this.t.colorData[(i * n + r) * 4 + 3] / 255;
    }
    coverAt(e, t) {
      let n = this.densityAt(e, t) * 0.18;
      return (
        this.near(e, t, 4, (r) => {
          if ((r.kind === `rock` || r.kind === `redrock`) && r.s < 0.7) return;
          let i = Math.hypot(r.x - e, r.z - t);
          n += 0.55 * X(1 - (i - r.cover * 0.5) / 2.2);
        }),
        Math.min(0.85, n)
      );
    }
    sightBlock(e, t, n, r, i, a) {
      let o = r - e,
        s = a - n,
        c = Math.hypot(o, s),
        l = new Set(),
        u = 0;
      for (let r = 3; r < c - 1.5; r += 4.5) {
        let a = r / c,
          d = e + o * a,
          f = n + s * a;
        if (
          this.t.heightAt(d, f) > t + (i - t) * a ||
          (this.near(d, f, 6, (r) => {
            if (l.has(r)) return;
            let a = X(((r.x - e) * o + (r.z - n) * s) / (c * c)),
              d = Math.hypot(r.x - e - o * a, r.z - n - s * a);
            if (d > r.cover) return;
            l.add(r);
            let f = t + (i - t) * a - r.y;
            f > r.h || (u += SEETHRU.has(r.kind) && f < C0[r.kind].h * r.s * 0.36 ? (d < r.r + 0.2 ? 0.9 : 0.12) : (0.5 * (1 - d / r.cover) + 0.15) * (this.thin?.[r.kind] ?? 1));
          }),
          u >= 1)
        )
          return 1;
      }
      return u;
    }
    collide(e, t) {
      this.near(e.x, e.z, 3, (n) => {
        if (!n.r || ((n.kind === `rock` || n.kind === `redrock`) && n.s < 0.45)) return;
        let r = n.r * 0.8 + t,
          i = e.x - n.x,
          a = e.z - n.z,
          o = Math.hypot(i, a);
        o < r && o > 1e-4 && ((e.x = n.x + (i / o) * r), (e.z = n.z + (a / o) * r));
      });
    }
    buildGrass() {
      let e = this.q.grass,
        t = this.q.grassArea,
        n = new n0(3),
        r = new uf(),
        i = [],
        a = [],
        o = [];
      for (let e = 0; e < 8; e++) {
        let t = n.range(0, 6.28),
          r = n.range(0.03, 0.3),
          s = Math.cos(e * 0.785) * r,
          c = Math.sin(e * 0.785) * r,
          l = n.range(0.01, 0.019),
          u = n.range(0.6, 1.1),
          d = Math.cos(t) * 0.24,
          f = Math.sin(t) * 0.24,
          p = -Math.sin(t) * l,
          m = Math.cos(t) * l,
          h = i.length / 3;
        (i.push(
          s - p,
          0,
          c - m,
          s + p,
          0,
          c + m,
          s - p * 0.8 + d * 0.3,
          u * 0.55,
          c - m * 0.8 + f * 0.3,
          s + p * 0.8 + d * 0.3,
          u * 0.55,
          c + m * 0.8 + f * 0.3,
          s + d,
          u,
          c + f,
        ),
          o.push(0, 0, 0.55, 0.55, 1),
          a.push(h, h + 1, h + 2, h + 1, h + 3, h + 2, h + 2, h + 3, h + 4));
      }
      (r.setAttribute(`position`, new q(i, 3)),
        r.setAttribute(
          `normal`,
          new q(
            i.map((e, t) => +(t % 3 == 1)),
            3,
          ),
        ),
        r.setAttribute(`tip`, new q(o, 1)),
        r.setIndex(a));
      let s = new Float32Array(e * 4);
      for (let r = 0; r < e; r++)
        ((s[r * 4] = n.next() * t), (s[r * 4 + 1] = n.next() * t), (s[r * 4 + 2] = n.next()), (s[r * 4 + 3] = n.next()));
      (r.setAttribute(`off`, new rc(s, 4)), (r.instanceCount = e));
      let c = this.t.n;
      this.uG = {
        uCenter: { value: new H() },
        uArea: { value: t },
        uSize: { value: this.t.size },
        tHeight: { value: this.t.heightTex },
        tCol: { value: this.t.colorTex },
        uClear: { value: 0 },
        uNear: { value: 0 },
        uClearPos: { value: new H() },
        uPush: { value: new H() },
        uTall: { value: (this.t.region.tall || 1) * 1.06 },
      };
      let l = new xu({ side: 2 });
      ((l.onBeforeCompile = (e) => {
        (Object.assign(e.uniforms, h0, this.uG),
          (e.vertexShader = e.vertexShader
            .replace(
              `#include <common>`,
              `#include <common>
attribute vec4 off; attribute float tip; uniform float uTime,uArea,uSize,uClear,uNear; uniform vec2 uWind,uCenter,uClearPos,uPush; uniform vec3 uSunD,uSunC,uSeaC; uniform float uTall,uSnow,uSeaK,uDay; uniform sampler2D tHeight,tCol; varying vec3 vGC;`,
            )
            .replace(
              `#include <begin_vertex>`,
              `
        vec2 wp=mod(off.xy-uCenter+uArea*.5,uArea)-uArea*.5+uCenter; vec2 guv=wp/uSize+.5; vec4 gc=texture2D(tCol,guv);
        float gh=texture2D(tHeight,guv*${((c - 1) / c).toFixed(6)}+${(0.5 / c).toFixed(6)}).r;
        float ed=length(wp-uCenter)/(uArea*.5); float sc=(1.-smoothstep(.72,1.,ed))*step(off.z,gc.a*1.02)*(.34+off.w*.5)*uTall*(.78+.5*texture2D(tCol,guv*7.3).g);
        if(uClear>.01){ float cd=length(wp-uClearPos); sc*=smoothstep(uClear*.6,uClear,cd)*(uClear>4.?mix(.38,.8,smoothstep(uClear,uClear*9.,cd)):1.); } if(uNear>.5){ vec2 nc=wp-cameraPosition.xz,na=uClearPos-cameraPosition.xz; sc*=smoothstep(.7,2.,length(nc-na*clamp(dot(nc,na)/max(dot(na,na),.01),0.,1.))); } if(abs(guv.x-.5)>.5||abs(guv.y-.5)>.5) sc=0.;
        float ca=cos(off.w*6.28),sa=sin(off.w*6.28); vec3 transformed=position; transformed.xz=mat2(ca,-sa,sa,ca)*transformed.xz*1.5; transformed*=sc;
        float gu=sin(uTime*1.7+wp.x*.16*uWind.x+wp.y*.16*uWind.y)*.5+sin(uTime*3.7+off.z*6.28)*.22+.6; transformed.xz+=uWind*gu*tip*tip*.06*sc;
        vec2 pp=wp-uPush; float pd=length(pp); transformed.xz+=pp/(pd+.01)*tip*(1.-smoothstep(.1,.9,pd))*.5*sc; transformed.y*=1.-.6*(1.-smoothstep(.1,.8,pd));
        transformed+=vec3(wp.x,gh-.03,wp.y);
        gc.rgb=mix(gc.rgb,dot(gc.rgb,vec3(.32,.56,.12))*uSeaC,uSeaK*smoothstep(.12,.7,gc.a)); gc.rgb=mix(gc.rgb,vec3(.7,.75,.82)*uDay,uSnow*(.3+.4*off.z)*smoothstep(.2,1.,tip));
        vGC=gc.rgb*mix(.7,1.45,tip)*(.82+off.z*.4); vGC=mix(vGC,vGC*vec3(1.1,1.04,.88),off.w); vGC*=1.+tip*(gu-.6)*.14;
        vGC+=gc.rgb*uSunC*tip*pow(max(dot(normalize(vec3(wp.x,gh+.6,wp.y)-cameraPosition),uSunD),0.),4.)*vec3(.34,.33,.16);`,
            )),
          (e.fragmentShader = e.fragmentShader
            .replace(
              `#include <common>`,
              `#include <common>
varying vec3 vGC;`,
            )
            .replace(`#include <map_fragment>`, `diffuseColor.rgb=vGC;`)
            .replace(`#include <normal_fragment_begin>`, v0)));
      }),
        (this.grass = new fs(r, l)),
        (this.grass.frustumCulled = !1),
        (this.grass.receiveShadow = !0),
        this.group.add(this.grass));
    }
    update(e, t, n, r) {
      (this.uG.uCenter.value.set(r.x, r.z), (this.timer -= e));
      let i = t.position,
        a = (this._f ||= new U()),
        o = (this._lp ||= { x: 1e9, z: 0, fx: 0, fz: 0, zoom: 0 });
      if (
        (t.getWorldDirection(a),
        this.timer > 0 ||
          (Math.abs(o.x - i.x) + Math.abs(o.z - i.z) < 1.2 && Math.abs(o.fx - a.x) + Math.abs(o.fz - a.z) < 0.03 && o.zoom === n))
      )
        return;
      ((this.timer = 0.07), Object.assign(o, { x: i.x, z: i.z, fx: a.x, fz: a.z, zoom: n }));
      for (let e of this.meshes) e.count = 0;
      let s = Math.hypot(a.x, a.z) || 1,
        c = a.x / s,
        l = a.z / s,
        u = Math.abs(a.y) > (this.wide ? 0.38 : 0.72),
        d = Math.atan(Math.tan((t.fov * Math.PI) / 360) * Math.max(1, t.aspect)),
        f = Math.cos(Math.min(1.5, d + 0.22)),
        p = this.q.lod * Math.max(1, n * 0.7),
        m = this.q.drawDist * Math.max(this.wide ? 1.5 : 1, n * 0.5);
      for (let e of this.items) {
        let t = e.x - i.x,
          n = e.z - i.z,
          r = Math.hypot(t, n);
        if (!(r > 34 && !u && (t * c + n * l) / r < f) && !(r > (e.tree ? m : m * 0.45)))
          for (let t of this.kinds[e.kind][e.v][r < p ? 0 : 1]) t.count < w0 && t.setMatrixAt(t.count++, e.m);
      }
      for (let e of this.meshes) ((e.visible = e.count > 0), e.visible && (e.instanceMatrix.needsUpdate = !0));
    }
  },
  E0 = (e) => new K(e),
  ev = [
    [-0.35, E0(`#060b1a`), E0(`#101a2e`), E0(`#8fa8d8`), 1.7, E0(`#5d74a8`), E0(`#2f3848`), 2.5],
    [-0.12, E0(`#14203f`), E0(`#3a3f5c`), E0(`#8fa8d8`), 1.2, E0(`#6d7eae`), E0(`#444551`), 2.7],
    [0, E0(`#3c5b92`), E0(`#f0a067`), E0(`#ff9a55`), 1.9, E0(`#8f97bb`), E0(`#85705e`), 3.1],
    [0.14, E0(`#4f86c6`), E0(`#f7c98f`), E0(`#ffbd78`), 3.6, E0(`#a9bddb`), E0(`#9a8264`), 2.5],
    [0.4, E0(`#3f7cc4`), E0(`#c3d6e2`), E0(`#ffe9c8`), 3.7, E0(`#b3cbe6`), E0(`#9a8c6c`), 2.5],
    [1, E0(`#2f6fbe`), E0(`#b4d0e6`), E0(`#fff4e0`), 3.6, E0(`#b9d1ec`), E0(`#a09274`), 2.4],
  ],
  tv = {
    clear: { name: `Clear`, cloud: 0.25, fog: 1, light: 1, rain: 0, wind: 1, hear: 1, activity: 1 },
    overcast: { name: `Overcast`, cloud: 0.85, fog: 0.8, light: 0.5, rain: 0, wind: 1.3, hear: 0.9, activity: 1.1 },
    fog: { name: `Ground fog`, cloud: 0.6, fog: 0.3, light: 0.6, rain: 0, wind: 0.35, hear: 1.05, activity: 1.1 },
    rain: { name: `Rain`, cloud: 1, fog: 0.55, light: 0.38, rain: 0.65, wind: 1.6, hear: 0.6, activity: 0.85 },
    storm: {
      name: `Thunderstorm`,
      cloud: 1.1,
      fog: 0.42,
      light: 0.25,
      rain: 1,
      wind: 2.6,
      hear: 0.4,
      activity: 0.55,
      thunder: !0,
    },
  },
  nv = class {
    constructor(e, t) {
      ((this.scene = e),
        (this.hour = 7),
        (this.weatherId = `clear`),
        (this.w = { ...tv.clear }),
        (this.windAngle = 1),
        (this.windSpeed = this.wind = 2.2),
        (this.flash = 0),
        (this.nextBolt = 6),
        (this.onThunder = null),
        (this.sunDir = new U(0, 1, 0)),
        (this.sun = new lf(0xffffff, 3)),
        (this.sun.castShadow = !0));
      let n = this.sun.shadow;
      n.mapSize.set(t.shadow, t.shadow);
      let r = (this.shR = t.shadowRange);
      (Object.assign(n.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }),
        (n.bias = -6e-4),
        (n.normalBias = 0.06),
        (this.hemi = new vd(0xffffff, 4473924, 1)),
        e.add(this.sun, this.sun.target, this.hemi),
        (e.fog = new gi(0xffffff, 40, 480)),
        (this.u = {
          uZen: { value: E0(`#fff`) },
          uHor: { value: E0(`#fff`) },
          uSun: { value: this.sunDir },
          uSunCol: { value: E0(`#fff`) },
          uCloud: { value: 0.2 },
          uTime: { value: 0 },
          uNight: { value: 0 },
          uFlash: { value: 0 },
          uLight: { value: 1 },
        }),
        (this.dome = new fs(
          new lu(900, 32, 20),
          new yu({
            side: 1,
            depthWrite: !1,
            uniforms: this.u,
            vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
            fragmentShader: `uniform vec3 uZen,uHor,uSun,uSunCol; uniform float uCloud,uTime,uNight,uFlash,uLight; varying vec3 vD;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
      void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
        vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62)); float sd=max(dot(d,uSun),0.);
        c+=uSunCol*(pow(sd,1400.)*14.+pow(sd,90.)*.3+pow(sd,14.)*.14+pow(sd,4.)*.09*(1.-y))*(1.-uNight)*clamp(1.25-uCloud,0.1,1.); c=mix(c,uHor*1.04,(1.-smoothstep(0.,.09,y))*.55);
        if(uNight>.01){ vec2 q=floor(d.xz/(d.y+.35)*210.); float st=step(.9972,h(q)); c+=st*uNight*(.35+.65*h(q+3.))*smoothstep(.02,.3,y)*(1.-uCloud*.8); vec3 m=normalize(vec3(-.45,.55,-.6)); float md=dot(d,m); c+=vec3(.85,.9,1.)*(smoothstep(.9994,.9996,md)+pow(max(md,0.),260.)*.25)*uNight*(1.-uCloud*.7); }
        if(d.y>.015){ vec2 p=d.xz/(d.y+.16)*1.5+uTime*.006; float f=fb(p+fb(p*1.7)*.4); float cov=smoothstep(.72-uCloud*.5,.95-uCloud*.36,f); float lit=fb(p+uSun.xz*.16); 
          vec3 cc=mix(uHor*1.02+uSunCol*(.10+.42*pow(sd,5.)*(1.-smoothstep(.3,1.,cov))),mix(uHor,uZen,.5)*.62,smoothstep(.3,.75,lit)); c=mix(c,cc,cov*smoothstep(.015,.2,d.y)*.92); }
        c+=uFlash*vec3(.6,.65,.8); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
          }),
        )),
        (this.dome.frustumCulled = !1),
        (this.dome.renderOrder = -10),
        e.add(this.dome));
      let i = t.rain,
        a = new Float32Array(i * 6);
      for (let e = 0; e < i; e++) {
        let t = Math.random() * 40 - 20,
          n = Math.random() * 18,
          r = Math.random() * 40 - 20;
        a.set([t, n, r, t, n + 0.55, r], e * 6);
      }
      let o = new ho();
      (o.setAttribute(`position`, new eo(a, 3)),
        (this.uRain = { uT: { value: 0 }, uC: { value: new U() }, uWind: { value: new H() }, uA: { value: 0 } }),
        (this.rain = new rl(
          o,
          new yu({
            transparent: !0,
            depthWrite: !1,
            uniforms: this.uRain,
            vertexShader: `uniform float uT; uniform vec3 uC; uniform vec2 uWind; void main(){ vec3 p=position; p.y-=uT*17.; float top=mod(p.y,18.); p.y=top; p.xz+=uWind*(18.-top)*.03; p.xz=mod(p.xz-uC.xz+20.,40.)-20.+uC.xz; p.y+=uC.y-7.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
            fragmentShader: `uniform float uA; void main(){ gl_FragColor=vec4(.78,.84,.92,uA); }`,
          }),
        )),
        (this.rain.frustumCulled = !1),
        e.add(this.rain),
        (this._c = new K()));
    }
    setWeather(e, t) {
      ((this.weatherId = e), t && (this.w = { ...tv[e] }));
    }
    get windX() {
      return Math.sin(this.windAngle);
    }
    get windZ() {
      return Math.cos(this.windAngle);
    }
    get daylight() {
      return Q(-0.16, 0.12, this.elev) * Z(1, 0.8, +(this.w.cloud > 0.8));
    }
    update(e, t, n, r) {
      let i = tv[this.weatherId];
      for (let t of [`cloud`, `fog`, `light`, `rain`, `wind`, `hear`, `activity`]) this.w[t] = o0(this.w[t], i[t], 0.25, e);
      ((this.windAngle += Math.sin(r * 0.013) * 0.0035 * e * 6),
        (this.wind = this.windSpeed * this.w.wind * (1 + 0.25 * Math.sin(r * 0.31) + 0.15 * Math.sin(r * 0.83))));
      let a = ((this.hour - 6.5) / 12.5) * Math.PI,
        o = (this.elev = Math.sin(a) * (a < 0 || a > Math.PI ? 0.75 : 0.92)),
        s = 0;
      for (; s < ev.length - 2 && o > ev[s + 1][0];) s++;
      let c = ev[s],
        l = ev[s + 1],
        u = X((o - c[0]) / (l[0] - c[0])),
        d = this._c,
        f = this.w,
        p = this.u;
      p.uNight.value = Q(0, -0.2, o);
      let m = X((f.cloud - 0.4) * 1.2) * 0.8,
        h = Z(0.12, 0.72, Q(-0.15, 0.25, o));
      (p.uZen.value
        .copy(c[1])
        .lerp(l[1], u)
        .lerp(d.setRGB(h * 0.62, h * 0.67, h * 0.74), m),
        p.uHor.value
          .copy(c[2])
          .lerp(l[2], u)
          .lerp(d.setRGB(h * 0.86, h * 0.88, h * 0.9), m),
        p.uSunCol.value.copy(c[3]).lerp(l[3], u),
        (p.uCloud.value = f.cloud),
        (p.uTime.value = r));
      let W = this.tint;
      if (W) {
        let k = (1 - p.uNight.value) * (1 - m);
        (p.uHor.value.lerp(d.setRGB(h * 1.02, h * 0.8, h * 0.56), W.warm * 0.42 * k), p.uZen.value.lerp(d.setRGB(h * 0.42, h * 0.56, h * 0.78), W.dust * 0.22 * k), p.uSunCol.value.lerp(d.setRGB(1, 0.86, 0.66), 0.3 * k));
      }
      let g = o > -0.1;
      this.sunDir.set(Math.cos(a) * 0.85, Math.max(o, 0.02), 0.42).normalize();
      let _ = g ? this.sunDir : (this._moon ||= new U(-0.45, 0.62, -0.6).normalize());
      (this.sun.color.copy(p.uSunCol.value),
        (this.sun.intensity =
          Z(c[4], l[4], u) * Z(0.28, 1, Q(0.2, 1, f.light)) * (g ? Q(-0.1, 0.03, o) * 0.9 + 0.1 : Q(-0.1, -0.2, o))),
        this.hemi.color.copy(c[5]).lerp(l[5], u),
        this.hemi.groundColor.copy(c[6]).lerp(l[6], u),
        (this.hemi.intensity = Z(c[7], l[7], u) * Z(0.85, 1.12, +(f.cloud > 0.5)) + this.flash * 4),
        i.thunder &&
          (this.nextBolt -= e) < 0 &&
          ((this.flash = 1), (this.nextBolt = 7 + Math.random() * 16), this.onThunder?.(0.4 + Math.random() * 2.4)),
        (this.flash = Math.max(0, this.flash - e * 3.2)),
        (p.uFlash.value = this.flash * (Math.sin(r * 60) > -0.3 ? 1 : 0.3)),
        this.sun.target.position.set(Math.round(t.x / 8) * 8, t.y, Math.round(t.z / 8) * 8));
      let v = (this._lit ||= new U());
      (v.copy(_),
        (v.y = Math.max(v.y, 0.3)),
        v.normalize(),
        this.sun.position.copy(this.sun.target.position).addScaledVector(v, 130),
        this.scene.fog.color.copy(p.uHor.value),
        (this.scene.fog.near = Z(4, 60, f.fog) * (this.haze || 1)),
        (this.scene.fog.far = Z(95, 640, f.fog * f.fog) * (this.haze || 1)),
        this.dome.position.copy(n),
        (this.rain.visible = f.rain > 0.03),
        (this.uRain.uT.value = r),
        this.uRain.uC.value.copy(n),
        this.uRain.uWind.value.set(this.windX * this.wind, this.windZ * this.wind),
        (this.uRain.uA.value = f.rain * 0.32));
    }
  },
  rv = $(9073496),
  iv = $(5062451),
  av = $(0x9aa2a4),
  ov = $(9262904),
  sv = $(5069370),
  cv = (e, t) => {
    let n = t.range(0.82, 1.12);
    return e.map((e) => e * n);
  },
  lv = (e) => {
    let t = new fs(e.build(!1).toNonIndexed(), new xu({ vertexColors: !0 }));
    return (t.geometry.computeVertexNormals(), (t.castShadow = t.receiveShadow = !0), t);
  },
  uv = (...e) => {
    let t = new ci();
    return (t.add(...e), t);
  },
  dv = (e, t, n, r, i) =>
    e.tube(
      [
        { p: t, rx: r },
        { p: n, rx: r },
      ],
      { radial: 4, sub: 1, color: () => i, ref: Math.abs(t[0] - n[0]) > Math.abs(t[1] - n[1]) ? [0, 1, 0] : [1, 0, 0] },
    ),
  fv = {
    windmill(e) {
      let t = new p0();
      for (let [e, n] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        dv(t, [e * 1.3, -0.4, n * 1.3], [e * 0.12, 11, n * 0.12], 0.06, av);
      for (let n = 1; n < 6; n++) {
        let r = n * 1.8,
          i = 1.3 * (1 - (r / 11) * 0.9);
        for (let [n, a] of [
          [
            [-i, r, -i],
            [i, r, -i],
          ],
          [
            [i, r, -i],
            [i, r, i],
          ],
          [
            [i, r, i],
            [-i, r, i],
          ],
          [
            [-i, r, i],
            [-i, r, -i],
          ],
        ])
          dv(t, n, a, 0.03, cv(av, e));
      }
      t.tube(
        [
          { p: [2.9, -0.2, 1.5], rx: 1.3 },
          { p: [2.9, 0.75, 1.5], rx: 1.3 },
          { p: [2.9, 0.76, 1.5], rx: 1.2 },
          { p: [2.9, 0.62, 1.5], rx: 1.18 },
        ],
        { radial: 18, sub: 1, color: ({ u: e, s: t }) => (e > 0.9 ? [0.2, 0.28, 0.26] : ov.map((e) => e * (1 + t * 0.12))) },
      );
      let n = new p0();
      for (let t = 0; t < 16; t++)
        n.geo(
          new cu(0.36, 1.25)
            .rotateY(0.5)
            .translate(0, 1, 0)
            .rotateZ((t / 16) * 6.283),
          cv(av, e),
        );
      let r = lv(n);
      ((r.material.side = 2), (r.position.z = 0.5));
      let i = new p0();
      (dv(i, [0, 0, 0.4], [0, 0, -1.7], 0.035, av), i.box([0, 0.05, -2.1], [0.03, 0.8, 1], ov));
      let a = uv(r, lv(i));
      return (
        (a.position.y = 11.1),
        {
          group: uv(lv(t), a),
          radius: 1.7,
          update(e, t) {
            ((r.rotation.z += e * (0.4 + t.wind * 0.5)), (a.rotation.y = t.windAngle + Math.PI));
          },
        }
      );
    },
    feeder() {
      let e = new p0();
      for (let t = 0; t < 3; t++) {
        let n = t * 2.094;
        dv(e, [Math.cos(n) * 1.1, -0.3, Math.sin(n) * 1.1], [Math.cos(n) * 0.4, 2.3, Math.sin(n) * 0.4], 0.045, iv);
      }
      return (
        e.tube(
          [
            { p: [0, 1.55, 0], rx: 0.1 },
            { p: [0, 1.75, 0], rx: 0.42 },
            { p: [0, 2.65, 0], rx: 0.43 },
            { p: [0, 2.68, 0], rx: 0.48 },
            { p: [0, 2.9, 0], rx: 0.05 },
          ],
          { radial: 14, sub: 1, color: ({ y: e, s: t }) => (e > 2.64 ? av : sv.map((e) => e * (1 + t * 0.15))) },
        ),
        e.box([0, 1.45, 0], [0.22, 0.16, 0.22], av),
        { group: uv(lv(e)), radius: 0.9 }
      );
    },
    blind(e) {
      let t = new p0(),
        n = 2.3;
      for (let [e, r] of [
        [-0.95, -0.95],
        [0.95, -0.95],
        [0.95, 0.95],
        [-0.95, 0.95],
      ])
        (dv(t, [e * 1.25, -0.4, r * 1.25], [e, n, r], 0.07, iv),
          dv(t, [e * 1.08, n, r * 1.08], [e * 1.08, 4.35, r * 1.08], 0.05, iv));
      t.box([0, n, 0], [2.2, 0.12, 2.2], rv);
      for (let n = 0; n < 4; n++) {
        let r = (n * Math.PI) / 2,
          i = Math.cos(r),
          a = Math.sin(r);
        for (let n = 0; n < 6; n++) {
          let o = -0.92 + n * 0.367;
          (t.box([i * 1.05 - a * o, 2.8, a * 1.05 + i * o], [0.06, 0.95, 0.35], cv(sv, e), 0, [0, -r, 0]),
            t.box([i * 1.05 - a * o, 4.15, a * 1.05 + i * o], [0.06, 0.4, 0.35], cv(sv, e), 0, [0, -r, 0]));
        }
      }
      t.box([0, 4.4, 0], [2.6, 0.1, 2.6], av);
      for (let e = 0; e < 7; e++) dv(t, [-0.35, e * 0.34, 1.75 - e * 0.1], [0.35, e * 0.34, 1.75 - e * 0.1], 0.03, rv);
      for (let e of [-0.35, 0.35]) dv(t, [e, -0.2, 1.85], [e, 2.4, 1.1], 0.04, rv);
      return { group: uv(lv(t)), radius: 1.5, floor: 2.36 };
    },
    ruin(e) {
      let t = new p0(),
        n = (n, r, i, a, o) => {
          let s = Math.hypot(i - n, a - r),
            c = -Math.atan2(a - r, i - n);
          for (let l = 0.3; l < s; l += 0.56) {
            let u = l / s,
              d = o(u);
            for (let o = 0; o < d; o += 0.3)
              t.box(
                [n + (i - n) * u + e.range(-0.04, 0.04), o + 0.05, r + (a - r) * u + e.range(-0.04, 0.04)],
                [e.range(0.5, 0.62), 0.3, e.range(0.4, 0.5)],
                cv($(0xa8987c), e),
                0,
                [0, c + e.range(-0.06, 0.06), 0],
              );
          }
        };
      (n(-3, -2.4, 3, -2.4, (e) => 2.4 - e * 1.3),
        n(-3, -2.4, -3, 2.4, (e) => 2.5 - e * 0.5),
        n(3, -2.4, 3, 2.4, (e) => 0.9 + Math.sin(e * 7) * 0.4),
        n(-3, 2.4, -0.7, 2.4, () => 1.6));
      for (let n = 0; n < 4.2; n += 0.3) t.box([-3.3, n, 0], [1 - n * 0.05, 0.3, 1.4 - n * 0.12], cv($(0x9c8b70), e));
      return (
        dv(t, [-1, 0.1, 0], [2.2, 0.5, 1], 0.09, iv),
        dv(t, [0, 0.1, 1.4], [1.4, 1, -1.8], 0.08, iv),
        { group: uv(lv(t)), radius: 3.4 }
      );
    },
    cairn(e) {
      let t = new p0();
      for (let n = 0; n < 7; n++)
        t.box(
          [e.range(-0.08, 0.08), 0.15 + n * 0.22, e.range(-0.08, 0.08)],
          [0.9 - n * 0.1, 0.22, 0.75 - n * 0.08],
          cv($(0xa79a86), e),
          0,
          [0, e.range(0, 3), 0],
        );
      return { group: uv(lv(t)), radius: 0.6 };
    },
    camp(e) {
      let t = new p0(),
        n = $(0xb9a67e),
        r = $(8138536),
        i = $(2897210),
        a = $(0xf3ecd0),
        o = 1.7,
        s = 2.1,
        c = 2.1,
        l = [
          [-1.7, 0, -2.1],
          [o, 0, -2.1],
          [0, s, -2.1],
          [-1.7, 0, c],
          [o, 0, c],
          [0, s, c],
        ],
        u = [0, 2, 5, 0, 5, 3, 1, 4, 5, 1, 5, 2, 0, 1, 2],
        d = [];
      for (let e of u) d.push(l[e][0] - 4.5, l[e][1], l[e][2] + 1);
      for (let e = u.length - 1; e >= 0; e--) {
        let t = l[u[e]];
        d.push(t[0] * 0.98 - 4.5, t[1] * 0.98, t[2] + 1);
      }
      let f = new ho();
      (f.setAttribute(`position`, new q(d, 3)), t.geo(f, n));
      let p = (e, n, r, i, a, o, s) => t.box([4.6 + e, n, r - 1], [i, a, o], s);
      (p(0, 0.78, 0, 1.85, 0.5, 5, r),
        p(0, 1.1, 1.75, 1.75, 0.24, 1.4, r),
        p(0, 1.4, 0.35, 1.62, 0.7, 1.5, i),
        p(0, 1.78, 0.35, 1.6, 0.1, 1.4, r));
      for (let e of [-0.82, 0.82])
        (p(e, 1.4, 0.95, 0.09, 0.7, 0.1, r),
          p(e, 1.4, -0.35, 0.09, 0.7, 0.1, r),
          p(e * 1.06, 1.14, -1.55, 0.12, 0.5, 2, r),
          p(e * 0.92, 0.9, 2.52, 0.28, 0.22, 0.08, a));
      (p(0, 1.14, -2.45, 1.85, 0.5, 0.1, r), p(0, 0.65, 2.56, 1.9, 0.22, 0.14, av), p(0, 0.9, 2.5, 1.1, 0.3, 0.08, $(1974819)));
      for (let e of [-0.86, 0.86])
        for (let n of [1.6, -1.6])
          t.tube(
            [
              { p: [4.6 + e - 0.13, 0.4, n - 1], rx: 0.4 },
              { p: [4.6 + e + 0.13, 0.4, n - 1], rx: 0.4 },
            ],
            {
              radial: 14,
              sub: 1,
              ref: [0, 1, 0],
              color: ({ c: e, s: t }) => (Math.hypot(e, t) < 0.1 ? [0.6, 0.6, 0.6] : [0.12, 0.12, 0.12]),
            },
          );
      for (let n = 0; n < 9; n++) {
        let r = n * 0.7;
        t.ball([Math.cos(r) * 0.75, 0.08, 3.4 + Math.sin(r) * 0.75], 0.19, cv($(9208953), e));
      }
      (dv(t, [-0.4, 0.1, 3.2], [0.4, 0.18, 3.6], 0.08, iv), dv(t, [0.35, 0.1, 3.1], [-0.3, 0.22, 3.7], 0.08, iv));
      let m = new of(0xff8a3c, 12, 16, 1.8);
      m.position.set(0, 0.8, 3.4);
      let h = new fs(
        new fl(0.28, 0.8, 7, 1, !0),
        new es({ color: 0xffa040, transparent: !0, opacity: 0.85, blending: 2, depthWrite: !1 }),
      );
      return (
        h.position.set(0, 0.45, 3.4),
        {
          group: uv(lv(t), m, h),
          boxes: [
            [4.6, -1, 1.1, 2.7],
            [-4.5, 1, 1.4, 2.1],
          ],
          update(e, t, n) {
            let r = 0.75 + 0.25 * Math.sin(n * 13) * Math.sin(n * 7.3);
            ((m.intensity = 14 * r), h.scale.set(r, 0.8 + r * 0.5, r), (h.rotation.y = n * 3));
          },
        }
      );
    },
  },
  pv = class {
    constructor(e, t) {
      ((this.list = []), (this.t = e));
      let n = new n0(8),
        r = e.region.landmarks;
      for (let i of r) {
        let a = fv[i.build || i.type](n, i, e);
        i.face !== void 0 && ((a.faceYaw = i.face), (a.group.rotation.y = i.face + (a.floor ? Math.PI : 0)));
        if ((a.group.position.set(i.x, e.heightAt(i.x, i.z), i.z), i.type === `blind` && i.face === void 0)) {
          let e = i.look ? { x: i.look[0], z: i.look[1] } : r
            .filter((e) => e.type === `feeder`)
            .sort((e, t) => Math.hypot(e.x - i.x, e.z - i.z) - Math.hypot(t.x - i.x, t.z - i.z))[0];
          ((a.faceYaw = Math.atan2(e.x - i.x, e.z - i.z)), (a.group.rotation.y = a.faceYaw + Math.PI));
        }
        (t.add(a.group), this.list.push({ ...a, ...i, y: a.group.position.y }));
      }
      e.region.fence !== !1 && this.fence(t);
    }
    fence(e) {
      let t = this.t,
        n = t.half - 24,
        r = [],
        i = [],
        a = new G(),
        o = new p0();
      for (let e = 0; e < 4; e++)
        for (let t = -n; t < n; t += 5) r.push(e === 0 ? [t, -n] : e === 1 ? [n, t] : e === 2 ? [-t, n] : [-n, -t]);
      o.tube(
        [
          { p: [0, -0.4, 0], rx: 0.055 },
          { p: [0.02, 1.35, 0], rx: 0.05 },
        ],
        { radial: 5, sub: 1, color: ({ y: e }) => iv.map((t) => t * (1 + e * 0.25)) },
      );
      let s = new dc(o.build(!1), new xu({ vertexColors: !0 }), r.length);
      (r.forEach(([e, n], o) => {
        let c = t.heightAt(e, n),
          [l, u] = r[(o + 1) % r.length],
          d = t.heightAt(l, u);
        s.setMatrixAt(o, a.makeTranslation(e, c, n));
        for (let t of [0.45, 0.8, 1.15]) i.push(e, c + t, n, l, d + t, u);
      }),
        e.add(s));
      let c = new ho();
      (c.setAttribute(`position`, new q(i, 3)), e.add(new rl(c, new vc({ color: 7037529 }))));
    }
    collide(e, t) {
      for (let n of this.list)
        if (n.boxes)
          for (let [r, i, a, o] of n.boxes) {
            let s = e.x - n.x - r,
              c = e.z - n.z - i,
              l = a + t - Math.abs(s),
              u = o + t - Math.abs(c);
            l > 0 && u > 0 && (l < u ? (e.x += Math.sign(s) * l) : (e.z += Math.sign(c) * u));
          }
        else if (n.posts)
          for (let [r, i, a] of n.posts) {
            let o = e.x - n.x - r,
              s = e.z - n.z - i,
              c = Math.hypot(o, s);
            c < a + t && c > 0.001 && ((e.x = n.x + r + (o / c) * (a + t)), (e.z = n.z + i + (s / c) * (a + t)));
          }
        else {
          let r = n.radius + t,
            i = e.x - n.x,
            a = e.z - n.z,
            o = Math.hypot(i, a);
          o < r && o > 0.001 && ((e.x = n.x + (i / o) * r), (e.z = n.z + (a / o) * r));
        }
    }
    update(e, t, n) {
      for (let r of this.list) r.update?.(e, t, n);
    }
  },
  mv = [0.4, 0.35, 0.35, 0.4, 0.6, 0.9, 1, 1, 0.85, 0.6, 0.4, 0.3, 0.25, 0.25, 0.3, 0.45, 0.7, 0.95, 1, 1, 0.8, 0.6, 0.5, 0.45],
  hv = [1, 1, 1, 0.95, 0.9, 0.9, 0.8, 0.6, 0.45, 0.3, 0.2, 0.2, 0.2, 0.2, 0.2, 0.25, 0.4, 0.6, 0.8, 0.95, 1, 1, 1, 1],
  gv = {
    whitetail: {
      name: `White-tailed deer`,
      short: `Whitetail`,
      plan: `deer`,
      track: `hoof`,
      group: [2, 4],
      herds: 5,
      difficulty: 3,
      value: 160,
      xp: 120,
      scoreUnit: `rack`,
      toughness: 1,
      walk: 1.15,
      trot: 3.6,
      run: 11.5,
      gait: `bound`,
      senses: { sight: 105, hearing: 70, smell: 150, fov: 2.6 },
      nerve: 0.5,
      curiosity: 0.35,
      habitat: { woods: 0.6, brush: 0.5, pasture: 0.5 },
      feeder: 1,
      water: 0.5,
      activity: mv,
      calls: { grunt: 0.8, rattle: 0.7 },
      weight: { m: [125, 22], f: [92, 12] },
      noise: `snort`,
      tip: `Moves at first and last light. Nose first, ears second, eyes third.`,
    },
    hog: {
      name: `Wild hog`,
      short: `Hog`,
      plan: `hog`,
      track: `cloven`,
      group: [3, 6],
      herds: 2,
      difficulty: 2,
      value: 90,
      xp: 70,
      scoreUnit: `tusk`,
      toughness: 1.35,
      walk: 1.2,
      trot: 3.2,
      run: 8.2,
      gait: `gallop`,
      senses: { sight: 48, hearing: 75, smell: 165, fov: 2 },
      nerve: 0.65,
      curiosity: 0.3,
      habitat: { woods: 0.6, brush: 0.9, pasture: 0.2 },
      feeder: 1,
      water: 0.9,
      activity: hv,
      calls: { hogsqueal: 0.8, distress: 0.05 },
      weight: { m: [185, 48], f: [140, 30] },
      noise: `grunt`,
      tip: `Poor eyesight, superb nose. Stay downwind and you can get close.`,
    },
    coyote: {
      name: `Coyote`,
      short: `Coyote`,
      plan: `canid`,
      track: `paw`,
      group: [1, 2],
      herds: 2,
      difficulty: 4,
      value: 75,
      xp: 130,
      scoreUnit: `pelt`,
      toughness: 0.6,
      walk: 1.5,
      trot: 4.2,
      run: 12.5,
      gait: `gallop`,
      senses: { sight: 130, hearing: 105, smell: 150, fov: 2 },
      nerve: 0.35,
      curiosity: 0.7,
      habitat: { woods: 0.3, brush: 0.7, pasture: 0.7 },
      feeder: 0,
      water: 0.3,
      activity: hv,
      calls: { distress: 0.95 },
      weight: { m: [34, 5], f: [28, 4] },
      noise: `yip`,
      tip: `A rabbit-in-distress call brings them in fast, usually circling downwind.`,
    },
    bobcat: {
      name: `Bobcat`,
      short: `Bobcat`,
      plan: `cat`,
      track: `paw`,
      group: [1, 1],
      herds: 2,
      difficulty: 5,
      value: 180,
      xp: 190,
      scoreUnit: `pelt`,
      toughness: 0.5,
      walk: 0.95,
      trot: 3,
      run: 11,
      gait: `gallop`,
      senses: { sight: 120, hearing: 115, smell: 65, fov: 2 },
      nerve: 0.4,
      curiosity: 0.6,
      habitat: { woods: 0.8, brush: 0.9, pasture: 0.1 },
      feeder: 0,
      water: 0.4,
      activity: hv,
      calls: { distress: 0.7 },
      weight: { m: [24, 4], f: [17, 3] },
      noise: `growl`,
      tip: `Comes to a distress call slowly. Sit still and give it ten minutes.`,
    },
    turkey: {
      name: `Rio Grande turkey`,
      short: `Turkey`,
      plan: `turkey`,
      track: `bird`,
      group: [3, 5],
      herds: 2,
      bird: !0,
      difficulty: 3,
      value: 95,
      xp: 110,
      scoreUnit: `turkey`,
      toughness: 0.4,
      walk: 0.85,
      trot: 2.6,
      run: 6.5,
      gait: `bird`,
      senses: { sight: 108, hearing: 75, smell: 0, fov: 2.8 },
      nerve: 0.45,
      curiosity: 0.4,
      habitat: { woods: 0.4, brush: 0.2, pasture: 0.9 },
      feeder: 0.7,
      water: 0.3,
      activity: [0, 0, 0, 0, 0, 0.4, 0.95, 1, 1, 0.95, 0.8, 0.65, 0.55, 0.55, 0.65, 0.8, 0.95, 1, 0.7, 0.2, 0, 0, 0, 0],
      calls: { turkey: 0.9 },
      weight: { m: [19, 2.4], f: [10, 1.2] },
      noise: `gobble`,
      tip: `Cannot smell you at all, but sees everything. Do not move when its head is up.`,
    },
    rabbit: {
      name: `Cottontail rabbit`,
      short: `Cottontail`,
      plan: `rabbit`,
      track: `rabbit`,
      group: [1, 2],
      herds: 5,
      difficulty: 1,
      value: 18,
      xp: 30,
      scoreUnit: `size`,
      toughness: 0.15,
      walk: 0.7,
      trot: 2.4,
      run: 8,
      gait: `hop`,
      senses: { sight: 34, hearing: 34, smell: 24, fov: 2.9 },
      nerve: 0.6,
      curiosity: 0.1,
      habitat: { woods: 0.2, brush: 0.9, pasture: 0.7 },
      feeder: 0.2,
      water: 0.1,
      activity: mv,
      calls: {},
      weight: { m: [2.8, 0.4], f: [3, 0.4] },
      noise: null,
      tip: `Freezes before it bolts. Good practice and good eating.`,
    },
  },
  _v = [`hoof`, `cloven`, `paw`, `bird`, `rabbit`, `blood`, `dropping`, `bed`],
  vv = 420,
  yv = 9e3;
function bv() {
  let e = document.createElement(`canvas`);
  ((e.width = 1024), (e.height = 128));
  let t = e.getContext(`2d`);
  t.clearRect(0, 0, e.width, 128);
  let n = (e, n, r, i, a = 0, o = 1) => {
      ((t.globalAlpha = o), t.beginPath(), t.ellipse(e, n, r, i, a, 0, 7), t.fill());
    },
    r = (e, n) => {
      (t.save(), t.translate(e * 128 + 64, 64), (t.fillStyle = `#fff`), n(), t.restore());
    };
  (r(0, () => {
    for (let e of [-1, 1])
      (t.beginPath(),
        t.moveTo(e * 4, 34),
        t.quadraticCurveTo(e * 30, 22, e * 20, -14),
        t.quadraticCurveTo(e * 12, -40, e * 5, -44),
        t.quadraticCurveTo(e * 3, -5, e * 4, 34),
        t.fill());
  }),
    r(1, () => {
      for (let e of [-1, 1]) (n(e * 14, -4, 11, 30, e * 0.12), n(e * 25, 38, 6, 9, e * 0.5));
    }),
    r(2, () => {
      n(0, 18, 24, 18);
      for (let [e, t] of [
        [-26, -8],
        [-10, -26],
        [10, -26],
        [26, -8],
      ])
        n(e, t, 9, 13, e * 0.012);
    }),
    r(3, () => {
      ((t.strokeStyle = `#fff`), (t.lineWidth = 9), (t.lineCap = `round`));
      for (let [e, n] of [
        [0, -50],
        [-34, -34],
        [34, -34],
        [0, 30],
      ])
        (t.beginPath(), t.moveTo(0, 8), t.lineTo(e, n), t.stroke());
    }),
    r(4, () => {
      (n(-16, 24, 8, 18), n(16, 24, 8, 18), n(-5, -22, 7, 11), n(7, -36, 7, 11));
    }),
    r(5, () => {
      let e = 7,
        t = () => (e = (e * 16807) % 0x7fffffff) / 0x7fffffff;
      for (let e = 0; e < 17; e++) {
        let e = t() * 6.28,
          r = t() ** 1.2 * 46,
          i = 3 + t() * 11;
        n(Math.cos(e) * r, Math.sin(e) * r, i, i * (0.7 + t() * 0.3));
      }
      n(0, 0, 17, 14);
    }),
    r(6, () => {
      for (let [e, t] of [
        [-12, 6],
        [8, 12],
        [2, -10],
        [18, -4],
        [-20, -10],
        [-4, 22],
        [20, 18],
      ])
        n(e, t, 8, 11, e);
    }),
    r(7, () => {
      let e = t.createRadialGradient(0, 0, 8, 0, 0, 60);
      (e.addColorStop(0, `rgba(255,255,255,.9)`),
        e.addColorStop(0.7, `rgba(255,255,255,.6)`),
        e.addColorStop(1, `rgba(255,255,255,0)`),
        (t.fillStyle = e),
        n(0, 0, 60, 46));
    }));
  let i = new al(e);
  return ((i.anisotropy = 4), i);
}
var xv = { blood: new K(7998733), dropping: new K(1840656), bed: new K(5917232), print: new K(2365968), hot: new K(0xff7a1c) },
  Sv = class {
    constructor(e, t) {
      ((this.t = t), (this.list = []), (this.head = 0), (this.timer = 0), (this.trail = null));
      let n = new uf(),
        r = new cu(1, 1).rotateX(-Math.PI / 2);
      (n.setAttribute(`position`, r.attributes.position),
        n.setAttribute(`uv`, r.attributes.uv),
        n.setIndex(r.index),
        (this.aPos = new rc(new Float32Array(vv * 4), 4)),
        (this.aNor = new rc(new Float32Array(vv * 3), 3)),
        (this.aMisc = new rc(new Float32Array(vv * 3), 3)),
        (this.aCol = new rc(new Float32Array(vv * 3), 3)),
        n.setAttribute(`ip`, this.aPos),
        n.setAttribute(`ino`, this.aNor),
        n.setAttribute(`im`, this.aMisc),
        n.setAttribute(`ic`, this.aCol),
        (n.instanceCount = 0));
      let i = new yu({
        transparent: !0,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        uniforms: { tA: { value: bv() }, uL: { value: 1 } },
        vertexShader: `attribute vec4 ip; attribute vec3 ino,im,ic; varying vec2 vU; varying vec3 vC; varying float vA;
      void main(){ float s=sin(ip.w),c=cos(ip.w); vec3 f=normalize(vec3(s,0.,c)-ino*dot(vec3(s,0.,c),ino)); vec3 r=cross(ino,f); vec3 p=ip.xyz+ino*.035+r*position.x*im.x*-1.+f*(-position.z)*im.x; vU=vec2((uv.x+im.y)/8.,uv.y); vC=ic; vA=im.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
        fragmentShader: `uniform sampler2D tA; uniform float uL; varying vec2 vU; varying vec3 vC; varying float vA; void main(){ float a=texture2D(tA,vU).a*vA; if(a<.02) discard; gl_FragColor=vec4(vC*mix(uL,1.,step(.9,vC.r)),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
      });
      ((this.mesh = new fs(n, i)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = 2),
        e.add(this.mesh),
        (this._n = new U()));
    }
    add(e, t, n, r, i, a) {
      let o = { type: e, a: t, x: n, z: r, yaw: i, time: a, seen: !1, w0: this.wet || 0 };
      this.list.length < yv ? this.list.push(o) : ((this.list[this.head] = o), (this.head = (this.head + 1) % yv));
      return o;
    }
    nearest(e, t, n) {
      let r = null,
        i = n * n;
      for (let n of this.list) {
        let a = (n.x - e) ** 2 + (n.z - t) ** 2;
        a < i && !n.seen && (n.type !== `blood` || this.left(n) > 0.08) && (!this.trail || n.a !== this.trail || n.type === `blood` || a < i * 0.4) && ((i = a), (r = n));
      }
      return r;
    }
    examine(e, t) {
      for (let t of this.list) t.a === e.a && (t.x - e.x) ** 2 + (t.z - e.z) ** 2 < 60 && (t.seen = !0);
      this.trail = e.a;
      let n = e.a.g,
        r = gv[n.species],
        i = (t - e.time) * 0.4,
        a = i < 3 ? `minutes old` : i < 25 ? `about ${Math.round(i)} min old` : `old and crumbling`,
        o = n.size > 1.1 ? `A heavy animal.` : n.size < 0.88 ? `A small one.` : `Average size.`,
        s = [`south`, `southeast`, `east`, `northeast`, `north`, `northwest`, `west`, `southwest`][
          ((Math.round(e.yaw / (Math.PI / 4)) % 8) + 8) % 8
        ],
        c = { blood: `Blood`, dropping: `Droppings`, bed: `A bed, still pressed flat` }[e.type] || `Tracks`;
      return {
        species: n.species,
        title: `${r.short}: ${c.toLowerCase()}`,
        text: `${a[0].toUpperCase()}${a.slice(1)}, heading ${s}. ${e.type === `blood` ? `Stay on it.` : o}`,
        dir: e.yaw,
      };
    }
    update(e, t, n, r, i) {
      if ((this.timer -= e) > 0) return;
      this.timer = 0.25;
      let a = 0,
        o = 2116,
        s = this.mesh.geometry;
      this.mesh.material.uniforms.uL.value = i;
      for (let e = this.list.length - 1; e >= 0 && a < vv; e--) {
        let r = this.list[e],
          i = (r.x - t) ** 2 + (r.z - n) ** 2,
          s = r.a === this.trail && !r.a.gone;
        if (i > (s ? o : 400)) continue;
        let lf = this.left(r);
        if (lf < 0.05) continue;
        let c = r.type === `print`,
          l = gv[r.a.g.species],
          u = _v.indexOf(c ? l.track : r.type),
          d =
            (c
              ? { hoof: 0.15, cloven: 0.14, paw: 0.12, bird: 0.17, rabbit: 0.2 }[l.track] * 1.45
              : r.type === `bed`
                ? 1.6
                : r.type === `blood`
                  ? 0.42 * (r.k || 1)
                  : 0.24) * r.a.g.size * (l.trackK || 1),
          f = this.t.normalAt(r.x, r.z, this._n),
          p = 1 - Math.sqrt(i / (s ? o : 400));
        (this.aPos.setXYZW(a, r.x, this.t.heightAt(r.x, r.z), r.z, r.yaw),
          this.aNor.setXYZ(a, f.x, f.y, f.z),
          this.aMisc.setXYZ(a, d, u, Math.min(1, p * 2.2) * lf * (s ? 0.95 : r.type === `bed` ? 0.5 : 0.8)));
        let m = s && c ? xv.hot : r.type === `blood` ? this.bloodTint(r, r.a.w.time, (this._c ||= new K())) : xv[r.type] || xv.print;
        (this.aCol.setXYZ(a, m.r, m.g, m.b), a++);
      }
      s.instanceCount = a;
      for (let e of [this.aPos, this.aNor, this.aMisc, this.aCol]) e.needsUpdate = !0;
    }
  },
  Cv = {
    low: { pixel: 1.15, shadow: 1024, shadowRange: 30, grass: 11e3, grassArea: 44, lod: 24, drawDist: 180, rain: 500 },
    medium: { pixel: 1.5, shadow: 2048, shadowRange: 44, grass: 3e4, grassArea: 64, lod: 42, drawDist: 270, rain: 1e3 },
    high: { pixel: 2, shadow: 2048, shadowRange: 62, grass: 72e3, grassArea: 92, lod: 70, drawDist: 340, rain: 1800 },
  },
  wv = class {
    constructor(e, t) {
      ((this.region = e),
        (this.scene = new _i()),
        (this.camera = new rf(48, 1, 0.12, 1400)),
        (this.time = 0),
        (this.animals = []),
        (this.herds = []),
        (this.audio = null),
        (this.callHeat = 0),
        (this.q = t),
        (this.terrain = new d0(e)),
        this.scene.add(this.terrain.group),
        (this.sky = new nv(this.scene, t)),
        (this.veg = new T0(this.terrain, this.scene, t)),
        (this.props = new pv(this.terrain, this.scene)),
        (this.tracks = new Sv(this.scene, this.terrain)),
        (this.fx = new Dust(this.scene, t)),
        (this._v = new U()),
        (this.sky.haze = e.haze || 1),
        (this.sky.tint = e.sky),
        (this.headlamp = new of(0xfff0d0, 0, 30, 1.5)),
        this.scene.add(this.headlamp),
        (this.bridges = []),
        (this.fences = []),
        e.flood !== void 0 && landOf(this.terrain).dress(this),
        e.ranch && this.dressRanch());
    }
    voice(e, t, n = 1) {
      ((e.pos.distanceTo(this.camera.position) < 280 || t === `gobble` || t === `bugle` || t === `bray` || FARVOICE.has(t)) &&
        this.audio?.voice(t, e.pos.x, e.pos.z, e.g.size / Math.max(0.4, n)),
        this.onVoice?.(e, t));
    }
    render(e, t, n, r, i, a) {
      let o = this.sky,
        s = this.time,
        c = this.camera;
      (o.update(e, t, c.position, s),
        (h0.uTime.value = s),
        h0.uWind.value.set(o.windX * o.wind, o.windZ * o.wind),
        (h0.uHole.value = +!!i),
        c.updateMatrixWorld(),
        this._v.set(t.x, t.y + 1, t.z).applyMatrix4(c.matrixWorldInverse),
        h0.uEye.value.copy(this._v));
      let l = this.terrain.uWater;
      ((l.uTime.value = s),
        l.uHor.value.copy(o.u.uHor.value),
        l.uZen.value.copy(o.u.uZen.value),
        (l.uDay.value = o.daylight),
        h0.uSunD.value.copy(o.sunDir),
        h0.uSunC.value.copy(o.u.uSunCol.value).multiplyScalar(o.daylight * X(1.15 - o.w.cloud) * (0.55 + 0.6 * Q(0.7, 0.1, o.elev))),
        this.fx.update(e, this),
        l.uSun.value.copy(o.sunDir),
        l.uSunCol.value.copy(o.u.uSunCol.value).multiplyScalar(o.daylight * (1.2 - Math.min(1, o.w.cloud))),
        l.uDeep.value.setRGB(...(this.region.water || [0.035, 0.055, 0.035])).multiplyScalar(0.15 + o.daylight),
        (l.uRain.value = o.w.rain),
        (this.terrain.uWet.value = o.w.rain));
      let u = this.veg.uG,
        d = a < 0 ? t : c.position;
      ((u.uClear.value = Math.abs(a)),
        /* Only while something is shown off (field guide, tag card, hunter, ranch animals): no grass between it and the camera */ (u.uNear.value = +(a < 0)),
        u.uClearPos.value.set(d.x, d.z),
        u.uPush.value.set(t.x, t.z),
        this.veg.update(e, c, n, r),
        this.props.update(e, o, s),
        this.tracks.update(e, t.x, t.z, s, 0.25 + o.daylight * 0.9));
    }
    clearAnimals() {
      for (let e of this.animals) e.remove();
      ((this.animals = []),
        (this.herds = []),
        (this.tracks.list = []),
        (this.tracks.head = 0),
        (this.tracks.trail = null),
        (this.tracks.mesh.geometry.instanceCount = 0));
    }
  },
  Tv = {
    texas: {
      name: `Texas ranch country`,
      place: `Double Windmill Ranch, Llano County`,
      seed: 4207,
      size: 600,
      hills: 15,
      creek: {
        offset: -35,
        waves: [
          [62, 0.0105, 0],
          [22, 0.029, 1.2],
        ],
      },
      ponds: [
        { x: -98, z: 118, r: 21 },
        { x: 138, z: -150, r: 17 },
      ],
      roads: [
        [
          [18, 300],
          [10, 235],
          [-20, 190],
          [-58, 150],
          [-70, 92],
          [-40, 40],
          [-28, 0],
          [10, -60],
          [60, -110],
          [104, -140],
          [120, -190],
          [130, -300],
        ],
        [
          [-70, 92],
          [-130, 70],
          [-200, 84],
          [-300, 60],
        ],
      ],
      spawn: { x: 14, z: 222, yaw: 0 },
      landmarks: [
        { id: `camp`, type: `camp`, name: `Deer camp`, x: 26, z: 232 },
        { id: `mill1`, type: `windmill`, name: `South windmill`, x: -68, z: 128 },
        { id: `mill2`, type: `windmill`, name: `North windmill`, x: 112, z: -134 },
        { id: `feeder1`, type: `feeder`, name: `Oak motte feeder`, x: 78, z: 96 },
        { id: `feeder2`, type: `feeder`, name: `Back pasture feeder`, x: -118, z: -128 },
        { id: `blind1`, type: `blind`, name: `Oak motte blind`, x: 128, z: 138 },
        { id: `blind2`, type: `blind`, name: `Back pasture blind`, x: -64, z: -168 },
        { id: `ruin`, type: `ruin`, name: `Old homestead`, x: 196, z: 22 },
        { id: `lookout`, type: `cairn`, name: `Lookout rock`, x: -208, z: -24 },
      ],
      sheds: 6,
      species: [`whitetail`, `hog`, `coyote`, `bobcat`, `turkey`, `rabbit`],
      palette: {
        grassA: [152, 144, 100],
        grassB: [112, 124, 80],
        dry: [190, 174, 130],
        dirt: [158, 126, 94],
        rock: [150, 140, 126],
        mud: [92, 74, 54],
      },
      ambience: `ranch`,
    },
  },
  Ev = {
    KeyC: `stance`,
    ControlLeft: `stance`,
    KeyE: `use`,
    KeyB: `binos`,
    KeyQ: `call`,
    KeyR: `reload`,
    KeyM: `map`,
    Tab: `map`,
    KeyT: `wait`,
    KeyV: `therm`,
    KeyG: `drone`,
    KeyF: `mark`,
    KeyX: `photo`,
    KeyL: `listen`,
    KeyZ: `zoom`,
    Escape: `pause`,
    KeyP: `pause`,
    Digit1: `call1`,
    Digit2: `call2`,
    Digit3: `call3`,
    Digit4: `call4`,
    Digit5: `call5`,
  },
  ey = class {
    constructor(e) {
      ((this.c = e),
        (this.mx = this.my = this.zoom = 0),
        (this.look = { x: 0, y: 0 }),
        (this.keys = new Set()),
        (this.hold = new Set()),
        (this.h = {}),
        (this.enabled = !1),
        (this.touch = matchMedia(`(pointer: coarse)`).matches),
        (this.stick = null),
        (this.ptr = new Map()),
        (this.locked = !1),
        addEventListener(`keydown`, (e) => {
          e.target.matches?.(`input,textarea,select`) ||
            (this.enabled
              ? ((e.code === `Tab` || e.code === `Space` || e.code.startsWith(`Arrow`)) && e.preventDefault(),
                e.repeat ||
                  (this.keys.add(e.code),
                  this.setTouch(!1),
                  Ev[e.code] && this.emit(Ev[e.code]),
                  e.code === `Space` && this.emit(`fire`)))
              : (e.code === `Escape` || e.code === `KeyM` || e.code === `Tab`) &&
                (this.emit(Ev[e.code] + `Menu`), e.code === `Tab` && e.preventDefault()));
        }),
        addEventListener(`keyup`, (e) => this.keys.delete(e.code)),
        addEventListener(`blur`, () => this.reset()),
        document.addEventListener(`pointerlockchange`, () => {
          let t = this.locked;
          ((this.locked = document.pointerLockElement === e), t && !this.locked && this.enabled && this.emit(`unlock`));
        }),
        e.addEventListener(`contextmenu`, (e) => e.preventDefault()),
        e.addEventListener(`pointerdown`, (e) => this.down(e)),
        addEventListener(`pointermove`, (e) => this.move(e)),
        addEventListener(`pointerup`, (e) => this.up(e)),
        addEventListener(`pointercancel`, (e) => this.up(e)),
        e.addEventListener(
          `wheel`,
          (e) => {
            (e.preventDefault(), this.enabled && (this.zoom += Math.sign(e.deltaY)));
          },
          { passive: !1 },
        ));
      for (let e of [`gesturestart`, `dblclick`]) addEventListener(e, (e) => e.preventDefault());
    }
    on(e, t) {
      (this.h[e] ||= []).push(t);
    }
    emit(e, t) {
      this.h[e]?.forEach((e) => e(t));
    }
    held(e) {
      return (
        this.hold.has(e) ||
        (e === `sprint` && (this.keys.has(`ShiftLeft`) || this.keys.has(`ShiftRight`))) ||
        (e === `breath` && this.aimLock && !!this.stick) ||
        (e === `breath` && (this.keys.has(`ShiftLeft`) || this.keys.has(`ShiftRight`)))
      );
    }
    setTouch(e) {
      e !== this.touch && ((this.touch = e), this.emit(`mode`, e));
    }
    lock() {
      if (!this.touch && !this.locked)
        try {
          this.c.requestPointerLock?.()?.catch?.(() => {});
        } catch {}
    }
    unlock() {
      this.locked && document.exitPointerLock();
    }
    reset() {
      (this.keys.clear(),
        this.hold.clear(),
        this.ptr.clear(),
        (this.stick = null),
        (this.mx = this.my = 0),
        (this.look.x = this.look.y = 0),
        this.emit(`stick`, null));
    }
    enable(e) {
      ((this.enabled = e), e || (this.reset(), this.unlock()));
    }
    down(e) {
      if (this.enabled) {
        if ((this.setTouch(e.pointerType !== `mouse`), e.pointerType === `mouse`)) {
          if (!this.locked) {
            (this.lock(),
              this.ptr.set(e.pointerId, { look: !0, x: e.clientX, y: e.clientY }),
              e.button === 0
                ? ((this.mouseFireOk = performance.now()), (this.wasLocked || this.noLock) && this.emit(`fire`))
                : e.button === 2 && this.emit(`aim`),
              (this.wasLocked = !0),
              setTimeout(() => {
                this.noLock = !this.locked;
              }, 400));
            return;
          }
          (e.button === 0 && this.emit(`fire`), e.button === 2 && this.emit(`aim`), e.button === 1 && this.emit(`binos`));
        } else
          e.clientX < innerWidth * (this.aimLock ? 0.46 : 0.42) && e.clientY > innerHeight * (this.aimLock ? 0.16 : 0.28) && !this.stick
            ? ((this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, lx: e.clientX, ly: e.clientY, steady: this.aimLock }), this.emit(`stick`, this.stick))
            : this.ptr.set(e.pointerId, { look: !0, x: e.clientX, y: e.clientY });
      }
    }
    move(e) {
      if (!this.enabled) return;
      if (this.locked && e.pointerType === `mouse`) {
        ((this.look.x += e.movementX), (this.look.y += e.movementY));
        return;
      }
      if (this.stick && e.pointerId === this.stick.id) {
        let t = this.stick,
          n = e.clientX - t.x,
          r = e.clientY - t.y,
          i = Math.hypot(n, r);
        if (this.aimLock) ((this.look.x += (e.clientX - t.lx) * 0.6), (this.look.y += (e.clientY - t.ly) * 0.6));
        ((t.lx = e.clientX), (t.ly = e.clientY));
        (i > 52 && ((n *= 52 / i), (r *= 52 / i)), (t.dx = n), (t.dy = r), (t.over = !this.aimLock && i > 52 * 1.55), this.emit(`stick`, t));
        return;
      }
      let t = this.ptr.get(e.pointerId);
      if (!t) {
        e.pointerType === `mouse` && this.noLock && ((this.look.x += e.movementX), (this.look.y += e.movementY));
        return;
      }
      let n = e.clientX - t.x,
        r = e.clientY - t.y,
        i = [...this.ptr.values()];
      if (i.length === 2) {
        let n = i.find((e) => e !== t),
          r = Math.hypot(t.x - n.x, t.y - n.y),
          a = Math.hypot(e.clientX - n.x, e.clientY - n.y);
        this.zoom += (r - a) * 0.035;
      } else {
        let t = e.pointerType === `mouse` ? 1 : 1.5;
        ((this.look.x += n * t), (this.look.y += r * t));
      }
      ((t.x = e.clientX), (t.y = e.clientY));
    }
    up(e) {
      (this.stick && e.pointerId === this.stick.id && ((this.stick = null), this.emit(`stick`, null)),
        this.ptr.delete(e.pointerId));
    }
    poll() {
      if (this.stick && !!this.stick.steady !== !!this.aimLock) {
        let t = this.stick;
        Object.assign(t, { steady: this.aimLock, over: !1, x: t.lx, y: t.ly, dx: 0, dy: 0 });
        this.emit(`stick`, t);
      }
      if (this.stick && this.aimLock) {
        this.mx = this.my = 0;
        return;
      }
      if (this.stick) {
        ((this.mx = this.stick.dx / 52), (this.my = -this.stick.dy / 52));
        return;
      }
      let e = (e, t) => (this.keys.has(e) || this.keys.has(t) ? 1 : 0);
      ((this.mx = e(`KeyD`, `ArrowRight`) - e(`KeyA`, `ArrowLeft`)), (this.my = e(`KeyW`, `ArrowUp`) - e(`KeyS`, `ArrowDown`)));
      let t = Math.hypot(this.mx, this.my);
      t > 1 && ((this.mx /= t), (this.my /= t));
    }
    get sprint() {
      return this.held(`sprint`) || !!this.stick?.over;
    }
    flush() {
      ((this.look.x = this.look.y = 0), (this.zoom = 0));
    }
  },
  ty = (e, t) => e + Math.random() * (t - e),
  ny = class {
    constructor(e) {
      ((this.set = e),
        (this.ctx = null),
        (this.mode = `menu`),
        (this.timers = { bird: 2, cricket: 1, far: 15, note: 0 }),
        (this.listener = { x: 0, z: 0, yaw: 0 }));
    }
    start() {
      if (this.ctx) {
        this.ctx.state !== `running` && this.ctx.resume();
        return;
      }
      let e = window.AudioContext || window.webkitAudioContext;
      if (!e) return;
      let t = (this.ctx = new e());
      this.master = t.createGain();
      let n = t.createDynamicsCompressor();
      ((n.threshold.value = -14),
        (n.ratio.value = 5),
        this.master.connect(n).connect(t.destination),
        (this.sfx = t.createGain()),
        (this.amb = t.createGain()),
        (this.mus = t.createGain()));
      for (let e of [this.sfx, this.amb, this.mus]) e.connect(this.master);
      this.mus.gain.value = 0;
      let r = t.sampleRate * 3,
        i = (this.noise = t.createBuffer(1, r, t.sampleRate)),
        a = i.getChannelData(0);
      for (let e = 0; e < r; e++) a[e] = Math.random() * 2 - 1;
      let o = t.createBuffer(2, t.sampleRate * 2.4, t.sampleRate);
      for (let e = 0; e < 2; e++) {
        let t = o.getChannelData(e);
        for (let e = 0; e < t.length; e++) t[e] = (Math.random() * 2 - 1) * (1 - e / t.length) ** 3.2;
      }
      ((this.rev = t.createConvolver()), (this.rev.buffer = o));
      let s = t.createGain();
      ((s.gain.value = 0.5), this.rev.connect(s).connect(this.master));
      let c = (e, n, r) => {
        let a = t.createBufferSource();
        ((a.buffer = i), (a.loop = !0), (a.playbackRate.value = ty(0.9, 1.1)));
        let o = t.createBiquadFilter();
        ((o.type = e), (o.frequency.value = n), (o.Q.value = r));
        let s = t.createGain();
        return (
          (s.gain.value = 0),
          a.connect(o).connect(s).connect(this.amb),
          a.start(0, ty(0, 2)),
          { f: o.frequency, g: s.gain }
        );
      };
      ((this.L = {
        wind: c(`lowpass`, 320, 0.3),
        leaf: c(`bandpass`, 2600, 0.5),
        rain: c(`highpass`, 1900, 0.2),
        water: c(`bandpass`, 720, 0.7),
        night: c(`bandpass`, 4700, 14),
      }),
        this.volume());
    }
    volume() {
      if (!this.ctx) return;
      let e = this.set;
      ((this.master.gain.value = e.volume), (this.musTarget = e.music));
    }
    suspend(e) {
      this.ctx && (e ? this.ctx.suspend() : this.ctx.resume());
    }
    out(e, t, n = 120, r = 1) {
      let i = this.ctx,
        a = i.createGain(),
        o = i.createStereoPanner ? i.createStereoPanner() : i.createGain(),
        s = 0;
      if (e !== void 0) {
        let n = e - this.listener.x,
          r = t - this.listener.z;
        s = Math.hypot(n, r);
        let i = Math.atan2(n, r) - this.listener.yaw;
        o.pan && (o.pan.value = X(-Math.sin(i) * Math.min(1, s / 8), -1, 1) * 0.85);
      }
      a.gain.value = r * X(1 - s / n) ** 1.6;
      let c = i.createBiquadFilter();
      ((c.type = `lowpass`), (c.frequency.value = Z(14e3, 1100, X(s / n))), a.connect(c).connect(o).connect(this.sfx));
      let l = i.createGain();
      return ((l.gain.value = 0.12 + X(s / n) * 0.7), o.connect(l).connect(this.rev), a);
    }
    burst(e, { t = 0, dur: n = 0.1, f: r = 1e3, f2: i = r, q: a = 1, type: o = `bandpass`, v: s = 1, a: c = 0.004 }) {
      let l = this.ctx,
        u = l.currentTime + t,
        d = l.createBufferSource();
      d.buffer = this.noise;
      let f = l.createBiquadFilter();
      ((f.type = o),
        (f.Q.value = a),
        f.frequency.setValueAtTime(r, u),
        f.frequency.exponentialRampToValueAtTime(Math.max(20, i), u + n));
      let p = l.createGain();
      (p.gain.setValueAtTime(0, u),
        p.gain.linearRampToValueAtTime(s, u + c),
        p.gain.exponentialRampToValueAtTime(8e-4, u + n),
        d.connect(f).connect(p).connect(e),
        d.start(u, ty(0, 2)),
        d.stop(u + n + 0.02));
    }
    tone(
      e,
      {
        t = 0,
        dur: n = 0.2,
        f: r = 400,
        f2: i = r,
        f3: a,
        type: o = `sine`,
        v: s = 0.3,
        a: c = 0.01,
        vib: l = 0,
        vf: u = 20,
        form: d,
      },
    ) {
      let f = this.ctx,
        p = f.currentTime + t,
        m = f.createOscillator();
      if (
        ((m.type = o),
        m.frequency.setValueAtTime(r, p),
        a
          ? (m.frequency.linearRampToValueAtTime(i, p + n * 0.4), m.frequency.linearRampToValueAtTime(a, p + n))
          : m.frequency.exponentialRampToValueAtTime(Math.max(20, i), p + n),
        l)
      ) {
        let e = f.createOscillator(),
          t = f.createGain();
        ((e.frequency.value = u), (t.gain.value = l), e.connect(t).connect(m.frequency), e.start(p), e.stop(p + n));
      }
      let h = f.createGain();
      (h.gain.setValueAtTime(0, p),
        h.gain.linearRampToValueAtTime(s, p + c),
        h.gain.setValueAtTime(s, p + n * 0.6),
        h.gain.exponentialRampToValueAtTime(8e-4, p + n));
      let g = m;
      if (d) {
        let e = f.createBiquadFilter();
        ((e.type = `bandpass`), (e.frequency.value = d), (e.Q.value = 1.6), m.connect(e), (g = e));
      }
      (g.connect(h).connect(e), m.start(p), m.stop(p + n + 0.02));
    }
    get ok() {
      return this.ctx && this.ctx.state === `running`;
    }
    ui(e = `tap`) {
      if (!this.ok) return;
      let t = this.ctx.createGain();
      ((t.gain.value = 0.5),
        t.connect(this.sfx),
        e === `tap`
          ? this.burst(t, { f: 1700, f2: 700, dur: 0.045, v: 0.4, q: 2 })
          : e === `buy`
            ? [0, 0.08].forEach((e, n) => this.tone(t, { t: e, f: 880 * (1 + n * 0.5), dur: 0.25, v: 0.16, type: `triangle` }))
            : e === `good`
              ? [392, 494, 587, 784].forEach((e, n) => this.tone(t, { t: n * 0.09, f: e, dur: 0.6, v: 0.15, type: `triangle` }))
              : e === `bad`
                ? this.tone(t, { f: 220, f2: 150, dur: 0.3, v: 0.15, type: `triangle` })
                : e === `note` && this.tone(t, { f: 660, dur: 0.3, v: 0.12, type: `triangle` }));
    }
    step(e, t) {
      if (!this.ok) return;
      let n = this.out(void 0, void 0, 1, t * 0.55),
        r = {
          grass: [2400, 900, 0.11, 0.35],
          leaves: [3600, 1500, 0.16, 0.6],
          dirt: [700, 260, 0.07, 0.7],
          water: [900, 380, 0.24, 0.8],
        }[e];
      (this.burst(n, { f: r[0] * ty(0.85, 1.15), f2: r[1], dur: r[2], v: r[3], q: 0.7 }),
        this.burst(n, { f: 150, f2: 70, dur: 0.06, v: 0.4, type: `lowpass` }),
        e === `leaves` && this.burst(n, { t: 0.04, f: 5200, f2: 3e3, dur: 0.05, v: 0.3 }));
    }
    shot(e, t, n, quiet) {
      if (!this.ok) return;
      let r = this.out(t, n, 500, 1);
      if (quiet) {
        (this.burst(r, { f: 1500, f2: 260, dur: 0.11, v: 0.75, q: 0.5, a: 0.001 }),
          this.burst(r, { f: 150, f2: 60, dur: 0.14, v: 0.8, type: `lowpass`, a: 0.001 }),
          this.burst(r, { t: 0.05, f: 2600, f2: 700, dur: 0.4, v: 0.13, a: 0.02 }));
        return;
      }
      if (e === `bow`) {
        (this.burst(r, { f: 900, f2: 200, dur: 0.07, v: 0.5 }),
          this.tone(r, { f: 210, f2: 120, dur: 0.16, v: 0.25, type: `triangle` }),
          this.burst(r, { t: 0.02, f: 3500, f2: 1500, dur: 0.25, v: 0.12 }));
        return;
      }
      let i = e === `shotgun`;
      (this.burst(r, { f: i ? 1800 : 3200, f2: 120, dur: 0.28, v: 2.2, q: 0.4, a: 0.001 }),
        this.burst(r, { f: 160, f2: 45, dur: 0.5, v: 2.4, type: `lowpass`, a: 0.001 }),
        this.tone(r, { f: 130, f2: 38, dur: 0.32, v: 0.9 }));
      for (let e = 1; e < 5; e++)
        this.burst(r, { t: 0.28 * e + ty(0, 0.1), f: 700 / e, f2: 120, dur: 0.9, v: 0.34 / e, type: `lowpass`, a: 0.08 });
    }
    action(e) {
      if (!this.ok) return;
      let t = this.out(void 0, void 0, 1, 0.5);
      if (e === `bow`) return this.burst(t, { f: 600, f2: 1400, dur: 0.3, v: 0.12 });
      [0, 0.16].forEach((e) => {
        (this.burst(t, { t: e, f: 2600, f2: 1400, dur: 0.05, v: 0.5, q: 3 }),
          this.burst(t, { t: e + 0.02, f: 900, f2: 500, dur: 0.06, v: 0.4, q: 3 }));
      });
    }
    impact(e, t, n) {
      if (!this.ok) return;
      let r = this.out(t, n, 320, 1);
      this.burst(r, e ? { f: 340, f2: 90, dur: 0.14, v: 1.6, type: `lowpass` } : { f: 1400, f2: 300, dur: 0.12, v: 0.7 });
    }
    voice(e, t, n, r = 1) {
      if (!this.ok) return;
      let i = this.out(t, n, { snort: 130, grunt: 70, yip: 260, gobble: 220, bugle: 420, growl: 60, hurt: 110, squeal: 160 }[e] || 120, 1),
        a = 1 / r;
      if (e === `snort`)
        (this.burst(i, { f: 1500 * a, f2: 900, dur: 0.22, v: 1.1, q: 0.8, a: 0.01 }),
          this.burst(i, { t: 0.34, f: 1400 * a, f2: 800, dur: 0.18, v: 0.7, q: 0.8 }));
      else if (e === `grunt`)
        for (let e = 0; e < 3; e++)
          this.tone(i, {
            t: e * ty(0.16, 0.24),
            f: 95 * a,
            f2: 70,
            dur: 0.13,
            v: 0.5,
            type: `sawtooth`,
            form: 420,
            vib: 18,
            vf: 34,
          });
      else if (e === `bugle`) {
        this.tone(i, { f: 420, f2: 900, f3: 1500, dur: 0.75, v: 0.16, a: 0.12 });
        this.tone(i, { t: 0.7, f: 1500, f2: 1720, f3: 1560, dur: 1.5, v: 0.2, a: 0.03, vib: 16, vf: 6 });
        this.tone(i, { t: 0.7, f: 3000, f2: 3440, f3: 3120, dur: 1.4, v: 0.04, a: 0.03 });
        this.tone(i, { t: 2.15, f: 1400, f2: 520, dur: 0.35, v: 0.12 });
        for (let e = 0; e < 3; e++) this.tone(i, { t: 2.8 + e * 0.35, f: 170, f2: 110, dur: 0.18, v: 0.3, type: `sawtooth`, form: 400 });
      } else if (e === `yip`) {
        for (let e = 0; e < 4; e++)
          this.tone(i, { t: e * 0.17, f: 700, f2: 1150, f3: 800, dur: 0.12, v: 0.2, type: `sawtooth`, form: 1300 });
        this.tone(i, { t: 0.8, f: 620, f2: 1050, f3: 760, dur: 1.5, v: 0.2, type: `sawtooth`, form: 1100, vib: 14, vf: 7 });
      } else if (e === `gobble`)
        for (let e = 0; e < 11; e++)
          this.tone(i, { t: e * 0.065, f: 760 - e * 24, f2: 430, dur: 0.06, v: 0.3, type: `sawtooth`, form: 1250 });
      else
        e === `growl`
          ? this.tone(i, { f: 85, f2: 70, dur: 0.9, v: 0.5, type: `sawtooth`, form: 340, vib: 16, vf: 27 })
          : e === `hurt` && this.tone(i, { f: 420 * a, f2: 260, dur: 0.35, v: 0.2, type: `sawtooth`, form: 800 });
    }
    call(e) {
      if (!this.ok) return;
      let t = this.out(void 0, void 0, 1, 0.8);
      if (e === `grunt`)
        for (let e = 0; e < 3; e++)
          this.tone(t, { t: e * 0.42, f: 118, f2: 92, dur: 0.3, v: 0.6, type: `sawtooth`, form: 480, vib: 20, vf: 38 });
      else if (e === `turkey`)
        for (let e = 0; e < 5; e++)
          this.tone(t, { t: e * 0.3, f: 1250, f2: 620, dur: 0.2, v: 0.3, type: `sawtooth`, form: 1500 });
      else if (e === `distress`)
        for (let e = 0; e < 6; e++)
          this.tone(t, {
            t: e * 0.32,
            f: 900,
            f2: 1500,
            f3: 800,
            dur: 0.28,
            v: 0.28,
            type: `sawtooth`,
            form: 1700,
            vib: 70,
            vf: 24,
          });
      else if (e === `hogsqueal`) {
        for (let e = 0; e < 3; e++) this.tone(t, { t: e * 0.2, f: 100, f2: 78, dur: 0.15, v: 0.5, type: `sawtooth`, form: 420 });
        this.tone(t, { t: 0.7, f: 700, f2: 1300, f3: 600, dur: 0.7, v: 0.25, type: `sawtooth`, form: 1500, vib: 90, vf: 31 });
      } else if (e === `bugle`) {
        this.tone(t, { f: 460, f2: 950, f3: 1450, dur: 0.7, v: 0.2, a: 0.1 });
        this.tone(t, { t: 0.65, f: 1450, f2: 1650, f3: 1500, dur: 1.3, v: 0.24, a: 0.03, vib: 18, vf: 6 });
        this.tone(t, { t: 1.9, f: 1300, f2: 480, dur: 0.35, v: 0.15 });
      } else if (e === `cowcall`)
        for (let e = 0; e < 3; e++) this.tone(t, { t: e * 0.75, f: 1150, f2: 1350, f3: 620, dur: 0.55, v: 0.22, type: `triangle`, a: 0.04 });
      else if (e === `rattle`)
        for (let e = 0; e < 26; e++)
          this.burst(t, { t: e * 0.07 + ty(0, 0.06), f: ty(1400, 3e3), f2: 900, dur: 0.05, v: ty(0.2, 0.7), q: 6 });
    }
    thunder(e) {
      if (!this.ok) return;
      let t = this.out(void 0, void 0, 1, 1);
      (this.burst(t, { t: e, f: 260, f2: 40, dur: 3.6, v: 1.5 - e * 0.25, type: `lowpass`, a: 0.05 }),
        this.burst(t, { t: e + 0.5, f: 120, f2: 35, dur: 3, v: 1, type: `lowpass`, a: 0.3 }));
    }
    bird() {
      let e = ty(0, 6.28),
        t = ty(12, 60),
        n = this.listener.x + Math.sin(e) * t,
        r = this.listener.z + Math.cos(e) * t,
        i = this.out(n, r, 90, 0.5),
        a = Math.floor(ty(0, 5));
      if (a === 0) for (let e = 0; e < 4; e++) this.tone(i, { t: e * 0.19, f: 3300, f2: 2400, dur: 0.13, v: 0.13 });
      else if (a === 1) {
        let e = ty(2400, 2900);
        (this.tone(i, { f: e, f2: e * 1.25, dur: 0.16, v: 0.15 }),
          this.tone(i, { t: 0.2, f: e * 1.1, f2: e * 0.8, dur: 0.3, v: 0.15 }));
      } else if (a === 2) for (let e = 0; e < 9; e++) this.tone(i, { t: e * 0.07, f: ty(3600, 4400), dur: 0.045, v: 0.1 });
      else if (a === 3)
        (this.tone(i, { f: 1150, f2: 1500, dur: 0.12, v: 0.18 }),
          this.tone(i, { t: 0.17, f: 1750, f2: 2500, dur: 0.22, v: 0.18 }));
      else for (let e of [0, 0.6, 1, 1.4]) this.tone(i, { t: e, f: 530, f2: 480, dur: 0.32, v: 0.16, a: 0.06 });
    }
    pluck(e, t, n) {
      let r = this.ctx,
        i = Math.round(r.sampleRate / e),
        a = Math.floor(r.sampleRate * 2.6),
        o = r.createBuffer(1, a, r.sampleRate),
        s = o.getChannelData(0),
        c = 0;
      for (let e = 0; e < i; e++) ((c = c * 0.55 + (Math.random() * 2 - 1) * 0.45), (s[e] = c));
      for (let e = i; e < a; e++) s[e] = 0.4985 * (s[e - i] + s[e - i + 1 > 0 ? e - i + 1 : 0]);
      let l = r.createBufferSource();
      l.buffer = o;
      let u = r.createGain();
      ((u.gain.value = n), l.connect(u), u.connect(this.mus));
      let d = r.createGain();
      ((d.gain.value = 0.35), u.connect(d).connect(this.rev), l.start(r.currentTime + t));
    }
    music(e) {
      if (((this.timers.note -= e), this.timers.note > 0 || this.mus.gain.value < 0.02)) return;
      let t = [
          [98, 146.8, 196, 246.9, 293.7],
          [82.4, 123.5, 196, 246.9, 329.6],
          [130.8, 196, 261.6, 329.6, 392],
          [146.8, 220, 293.7, 370, 440],
        ][[0, 0, 1, 1, 2, 2, 3, 0][(this.bar = ((this.bar ?? -1) + 1) % 8)]],
        n = 0.33;
      ([
        [0, 0],
        [1, 2],
        [2, 3],
        [3, 1],
        [4, 4],
        [5, 3],
        [6, 2],
        [7, 3],
      ].forEach(([e, r], i) => {
        (i === 0 || Math.random() < 0.78) && this.pluck(t[r], 0.05 + e * n + ty(0, 0.015), i ? 0.26 : 0.4);
      }),
        Math.random() < 0.5 && this.pluck(t[4] * (Math.random() < 0.5 ? 1.5 : 1.333), 1.37, 0.2),
        (this.timers.note = n * 8));
    }
    update(e, t, n) {
      if (!this.ok) return;
      this.africa = !!t.region.safari;
      let r = this.L,
        i = t.sky,
        a = this.ctx.currentTime,
        o = (e, t) => e.setTargetAtTime(t, a, 0.5),
        s = i.daylight,
        c = this.timers,
        l = i.wind || 2;
      (o(this.mus.gain, n ? 0 : this.musTarget * 0.8),
        o(this.amb.gain, n ? 1 : 0.45),
        n || this.music(e),
        o(r.wind.g, 0.05 + l * 0.028),
        o(r.wind.f, 240 + l * 60));
      let u = this.listener,
        d = t.terrain.woods(u.x, u.z);
      (o(r.leaf.g, (0.004 + l * 0.006) * (0.4 + d)), o(r.rain.g, i.w.rain * 0.22));
      let f = t.terrain.creekDist(u.x, u.z);
      if (
        (o(r.water.g, 0.16 * X(1 - f / 42) ** 2),
        o(r.night.g, (1 - s) * 0.05 * (1 - i.w.rain)),
        (c.bird -= e) < 0 &&
          ((c.bird = (ty(0.8, 4.5) / Math.max(0.12, s * (1 - i.w.rain * 0.8))) * (i.hour < 9 ? 0.6 : 1.2)),
          s > 0.25 && i.w.rain < 0.6 && this.bird()),
        (c.cricket -= e) < 0 && ((c.cricket = ty(0.25, 0.7)), s < 0.55 && i.w.rain < 0.4))
      ) {
        let e = ty(0, 6.28),
          t = this.out(u.x + Math.sin(e) * 14, u.z + Math.cos(e) * 14, 40, 0.16 * (1 - s));
        for (let n = 0; n < 3; n++) this.tone(t, { t: n * 0.055, f: 4300 + (Math.floor(e * 10) % 4) * 170, dur: 0.04, v: 0.2 });
      }
      (c.far -= e) < 0 && ((c.far = ty(40, 100)), s < 0.4 && this.voice(`yip`, u.x + ty(-200, 200), u.z + 150));
    }
  },
  ry = {
    lever3030: {
      slot: `weapon`,
      name: `Ranch lever-action`,
      cal: `.30-30`,
      kind: `rifle`,
      price: 0,
      level: 1,
      v: 700,
      drag: 0.0011,
      zero: 91,
      moa: 2.2,
      power: 1,
      mag: 6,
      cycle: 1,
      zoom: [2, 4],
      noise: 320,
      look: `lever`,
      desc: `Short, handy and paid for. Honest to about 170 yards.`,
    },
    pump20: {
      slot: `weapon`,
      name: `Field pump`,
      cal: `20 gauge`,
      kind: `shotgun`,
      price: 380,
      level: 1,
      v: 380,
      drag: 0.012,
      zero: 25,
      moa: 60,
      pellets: 9,
      power: 0.34,
      mag: 4,
      cycle: 0.7,
      zoom: [1.3, 2],
      noise: 280,
      look: `pump`,
      desc: `A wide pattern for turkeys and cottontails inside 45 yards.`,
    },
    recurve: {
      slot: `weapon`,
      name: `Compound bow`,
      cal: `60 lb`,
      kind: `bow`,
      price: 520,
      level: 2,
      v: 86,
      drag: 0.0016,
      zero: 18,
      moa: 5,
      power: 0.85,
      mag: 5,
      cycle: 1.8,
      zoom: [2.6, 3.4],
      noise: 22,
      look: `bow`,
      desc: `Nearly silent, so the rest of the herd may never know. Pins at 20, 30 and 40.`,
    },
    bolt243: {
      slot: `weapon`,
      name: `Prairie bolt-action`,
      cal: `.243`,
      kind: `rifle`,
      price: 950,
      level: 3,
      v: 900,
      drag: 7e-4,
      zero: 137,
      moa: 1.1,
      power: 0.95,
      mag: 4,
      cycle: 1.35,
      zoom: [3, 9],
      noise: 330,
      look: `bolt`,
      desc: `Flat, quick and gentle on the shoulder.`,
    },
    crossbow: {
      slot: `weapon`,
      name: `Thicket crossbow`,
      cal: `400 fps`,
      kind: `bow`,
      price: 1150,
      level: 4,
      v: 122,
      drag: 0.0015,
      zero: 27,
      moa: 2.6,
      power: 0.95,
      mag: 4,
      cycle: 3,
      zoom: [2.5, 4.5],
      noise: 40,
      look: `crossbow`,
      desc: `Bow stealth with a rifle hold. Slow to reload.`,
    },
    bolt308: {
      slot: `weapon`,
      name: `Divide bolt-action`,
      cal: `.308`,
      kind: `rifle`,
      price: 1900,
      level: 6,
      v: 820,
      drag: 62e-5,
      zero: 183,
      moa: 0.7,
      power: 1.3,
      mag: 4,
      cycle: 1.45,
      zoom: [4, 14],
      noise: 380,
      look: `bolt`,
      desc: `Reaches across the whole pasture and hits like it means it.`,
    },
  },
  iy = {
    binos6: {
      slot: `binos`,
      name: `Glovebox binoculars`,
      price: 0,
      level: 1,
      zoom: 6,
      spot: 170,
      desc: `6x. Found them in the truck.`,
    },
    binos10: {
      slot: `binos`,
      name: `Ridgeline 10x42`,
      price: 420,
      level: 3,
      zoom: 10,
      spot: 300,
      desc: `Reads antlers at 300 yards and spots faster.`,
    },
    range1: {
      slot: `range`,
      name: `Laser rangefinder`,
      price: 260,
      level: 1,
      desc: `Shows exact yardage through scopes and binoculars.`,
    },
    grunt: {
      slot: `call`,
      name: `Grunt tube`,
      price: 0,
      level: 1,
      range: 130,
      desc: `Curious or territorial bucks come to look.`,
    },
    distress: {
      slot: `call`,
      name: `Rabbit distress call`,
      price: 60,
      level: 1,
      range: 190,
      desc: `Coyotes and bobcats hear dinner.`,
    },
    turkey: { slot: `call`, name: `Turkey box call`, price: 55, level: 1, range: 170, desc: `Toms answer, then strut in.` },
    hogsqueal: {
      slot: `call`,
      name: `Hog squealer`,
      price: 70,
      level: 2,
      range: 150,
      desc: `Boars come in looking for trouble.`,
    },
    rattle: {
      slot: `call`,
      name: `Rattling antlers`,
      price: 140,
      level: 4,
      range: 220,
      desc: `Sounds like a fight. Big bucks come hard, small ones leave.`,
    },
    camo1: {
      slot: `clothes`,
      name: `Brush-country camo`,
      price: 300,
      level: 2,
      sight: 0.78,
      desc: `Animals see you from 22% less distance.`,
    },
    camo2: {
      slot: `clothes`,
      name: `Scent-lock suit`,
      price: 780,
      level: 5,
      sight: 0.74,
      smell: 0.55,
      desc: `Better camo, and your scent carries about half as far.`,
    },
    boots: { slot: `boots`, name: `Soft-sole stalkers`, price: 240, level: 2, quiet: 0.62, desc: `Footsteps carry 38% less.` },
    pack: {
      slot: `pack`,
      name: `Meat hauler pack`,
      price: 350,
      level: 3,
      meat: 1.25,
      desc: `Bring out more. Harvests pay 25% extra.`,
    },
  },
  ay = { ...ry, ...iy };
Object.keys(iy).filter((e) => iy[e].slot === `call`);
var oy = [`lever3030`, `binos6`, `grunt`],
  sy = (e) => `hg_save_${e}`,
  cy = 1,
  ly = (() => {
    try {
      let e = `__hg`;
      return (localStorage.setItem(e, `1`), localStorage.removeItem(e), localStorage);
    } catch {
      let e = new Map();
      return { getItem: (t) => e.get(t) ?? null, setItem: (t, n) => e.set(t, n), removeItem: (t) => e.delete(t), volatile: !0 };
    }
  })(),
  uy = !ly.volatile,
  dy = { quality: `auto`, sens: 1, invert: !1, assist: !0, killcam: !0, volume: 0.8, music: 0.5, hints: !0 },
  fy = (e = `Hunter`) => ({
    v: cy,
    name: e,
    created: Date.now(),
    played: 0,
    money: 150,
    xp: 0,
    rep: 0,
    owned: [...oy],
    weapon: `lever3030`,
    scopes: {},
    cans: {},
    ranch: null,
    africa: { paid: !1 },
    region: `texas`,
    regulars: [],
    missions: {},
    journal: [],
    landmarks: [],
    best: {},
    stats: { hunts: 0, shots: 0, hits: 0, clean: 0, lost: 0, walked: 0, longest: 0, signs: 0, sheds: 0, spooked: 0, earned: 0 },
    seenHelp: !1,
  });
function py(e) {
  if (!e || typeof e != `object` || !Array.isArray(e.owned) || typeof e.money != `number`) return null;
  let t = fy(),
    n = { ...t, ...e, stats: { ...t.stats, ...e.stats } };
  for (let e of oy) n.owned.includes(e) || n.owned.push(e);
  return ((n.ranch && typeof n.ranch == `object` && PLOTS[n.ranch.plot] && Array.isArray(n.ranch.items) && Array.isArray(n.ranch.animals)) || (n.ranch = null),
    (n.africa && typeof n.africa == `object`) || (n.africa = { paid: !1 }),
    (Tv[n.region] && tripPaid(n, n.region)) || (n.region === `ranch` && n.ranch) || (n.region = `texas`),
    (n.scopes && typeof n.scopes == `object` && !Array.isArray(n.scopes)) || (n.scopes = {}),
    (n.cans && typeof n.cans == `object` && !Array.isArray(n.cans)) || (n.cans = {}),
    Array.isArray(n.journal) || (n.journal = []),
    (n.regulars = (Array.isArray(n.regulars) ? n.regulars : []).filter((r) => r && gv[r.species] && Tv[r.region] && typeof r.seed == `number` && r.name).map((r) => { let k = r.ro?.grow; k !== void 0 && !(k > 0 && k < 40) && delete r.ro.grow; r.met && !(typeof r.met == `object` && Number.isFinite(r.met.age)) && delete r.met; r.h = Math.max(0, r.h | 0); return r; })),
    (n.gone = (Array.isArray(n.gone) ? n.gone : []).filter((r) => r && r.name && gv[r.species] && Tv[r.region]).slice(0, 8)),
    (n.spots && typeof n.spots == `object` && !Array.isArray(n.spots)) || (n.spots = {}),
    Object.keys(n.spots).forEach((k) => { let L = n.spots[k]; Tv[k] && Array.isArray(L) ? (n.spots[k] = L.filter((e) => Array.isArray(e) && gv[e[0]] && SPOTS[e[1]] && Number.isFinite(e[2]) && Number.isFinite(e[3])).slice(-170)) : delete n.spots[k]; }),
    (n.lands = (Array.isArray(n.lands) ? n.lands : []).filter((r) => r && PLOTS[r.plot] && Array.isArray(r.items) && Array.isArray(r.animals) && r.plot !== n.ranch?.plot)),
    (n.wear && typeof n.wear == `object` && !Array.isArray(n.wear)) || (n.wear = {}),
    (n.wear.dye && typeof n.wear.dye == `object`) || (n.wear.dye = {}),
    (n.garage && typeof n.garage == `object` && !Array.isArray(n.garage)) || (n.garage = { use: `utv`, up: {}, paint: {} }),
    (n.garage.up && typeof n.garage.up == `object`) || (n.garage.up = {}),
    (n.garage.paint && typeof n.garage.paint == `object`) || (n.garage.paint = {}),
    (n.cams = (Array.isArray(n.cams) ? n.cams : []).filter((c) => c && Number.isFinite(c.x) && Number.isFinite(c.z) && Array.isArray(c.pics) && Array.isArray(c.seen))),
    (n.rank = Math.min(6, Math.max(0, n.rank | 0))),
    (n.jobs && typeof n.jobs == `object` && [`daily`, `weekly`].every((k) => Array.isArray(n.jobs[k]) && n.jobs[k].every((j) => j && JOBS[j.k] && (!j.sp || gv[j.sp]) && (!j.reg || Tv[j.reg])))) || (n.jobs = null),
    n.jobs && ((n.jobs.n = n.jobs.n | 0), (n.jobs.client && gv[n.jobs.client.sp] && Tv[n.jobs.client.reg]) || (n.jobs.client = null)),
    [`field`, `photoSales`, `darts`, `places`].forEach((k) => (n[k] && typeof n[k] == `object` && !Array.isArray(n[k])) || (n[k] = {})),
    (n.photoRep = +n.photoRep || 0),
    (n.v = cy), n);
}
var my = (e) => {
    try {
      return JSON.parse(ly.getItem(e));
    } catch {
      return null;
    }
  },
  hy = (e) => py(my(sy(e)));
function gy(e, t) {
  try {
    return (ly.setItem(sy(e), JSON.stringify(t)), e === `dev` || ly.setItem(`hg_last`, String(e)), !0);
  } catch {
    return !1;
  }
}
var _y = (e) => ly.removeItem(sy(e)),
  vy = () => {
    let e = Number(ly.getItem(`hg_last`));
    return e >= 1 && e <= 3 && hy(e) ? e : null;
  },
  yy = () => ({ ...dy, ...(my(`hg_settings`) || {}) }),
  by = (e) => {
    try {
      ly.setItem(`hg_settings`, JSON.stringify(e));
    } catch {}
  },
  xy = (e) => `HG1.` + btoa(unescape(encodeURIComponent(JSON.stringify(e))));
function Sy(e) {
  try {
    let t = /HG1\.([A-Za-z0-9+/=\s]+)/.exec(e);
    return t ? py(JSON.parse(decodeURIComponent(escape(atob(t[1].replace(/\s/g, ``)))))) : null;
  } catch {
    return null;
  }
}
var Cy0 = $(2829616),
  wy0 = $(7292199),
  Ty0 = $(3488047),
  Ey0 = $(5922623);
function e2(e, scId, can) {
  let F = finishOf(e), wy = F ? F.stock : wy0, Ty = F ? F.stock : Ty0, Cy = F ? F.metal : Cy0, Ey = F && ry[e].look !== `bow` ? F.stock : Ey0;
  let t = ry[e],
    n = new p0(),
    r = (e, t, r, i, a = r) =>
      n.tube(
        [
          { p: e, rx: r },
          { p: t, rx: a },
        ],
        { radial: 6, sub: 1, color: () => i, ref: [1, 0, 0] },
      );
  if (t.look === `bow` && bowMesh(n, e, r, F ? F.stock : wy0)) {
  } else if (t.look === `bow`) {
    let dark = t.dark && !F; dark && (Ey = [0.13, 0.15, 0.13]);
    let e = (e) =>
      n.tube(
        [
          { p: [0, 0, 0], rx: 0.018 },
          { p: [0, e * 0.16, 0.05], rx: 0.02 },
          { p: [0, e * 0.36, 0.02], rx: 0.016 },
          { p: [0, e * 0.46, -0.06], rx: 0.012 },
        ],
        { radial: 6, sub: 2, color: () => Ey },
      );
    (e(1), e(-1), r([0, 0.46, -0.06], [0, -0.46, -0.06], 0.003, [0.85, 0.82, 0.7]));
    for (let e of [1, -1])
      n.tube(
        [
          { p: [-0.012, e * 0.46, -0.06], rx: 0.04 },
          { p: [0.012, e * 0.46, -0.06], rx: 0.04 },
        ],
        { radial: 10, sub: 1, color: () => Cy, ref: [0, 1, 0] },
      );
    r([0.02, 0, -0.1], [0.02, 0, 0.55], 0.005, [0.2, 0.2, 0.2]);
  } else {
    let i = t.wood || t.look === `lever` || (t.look === `bolt` && e === `bolt243`) ? wy : Ty;
    if (
      (stockMesh(n, e, Cy, F) || n.tube(
        [
          { p: [0, -0.055, -0.42], rx: 0.02, ry: 0.062 },
          { p: [0, -0.03, -0.25], rx: 0.02, ry: 0.045 },
          { p: [0, -0.005, -0.08], rx: 0.019, ry: 0.026 },
          { p: [0, 0, 0.05], rx: 0.022, ry: 0.034 },
          { p: [0, 0, 0.34], rx: 0.019, ry: 0.026 },
        ],
        { radial: 8, sub: 2, color: ({ z: e, s: t }) => i.map((n) => n * (0.85 + 0.15 * Math.sin(e * 40 + t * 2))) },
      ),
      n.box([0, 0.022, 0.02], [0.034, 0.05, 0.2], Cy),
      t.look === `crossbow`)
    ) {
      r([0, 0.03, 0.05], [0, 0.03, 0.42], 0.012, Cy);
      for (let e of [1, -1])
        (n.tube(
          [
            { p: [0, 0.02, t.rev ? 0.24 : 0.38], rx: 0.014 },
            { p: [e * 0.16, 0.02, t.rev ? 0.31 : 0.36], rx: 0.014 },
            { p: [e * (t.rev ? 0.22 : 0.27), 0.02, t.rev ? 0.43 : 0.26], rx: 0.009 },
          ],
          { radial: 5, sub: 2, color: () => Ey, ref: [0, 1, 0] },
        ),
          r([e * (t.rev ? 0.22 : 0.27), 0.02, t.rev ? 0.43 : 0.26], [0, 0.03, 0.04], 0.003, [0.8, 0.8, 0.7]));
    } else {
      let e = t.look === `pump` ? 0.78 : t.look === `lever` || t.look === `double` ? 0.62 : 0.78;
      (t.look === `double` ? (r([0.0135, 0.034, 0.08], [0.012, 0.034, e], 0.0145, Cy, 0.0125), r([-0.0135, 0.034, 0.08], [-0.012, 0.034, e], 0.0145, Cy, 0.0125), n.box([0, 0.054, 0.16], [0.014, 0.014, 0.008], Cy), n.box([0, 0.054, e - 0.02], [0.004, 0.014, 0.008], [0.8, 0.78, 0.7]), n.box([0, 0.012, 0.02], [0.04, 0.05, 0.13], [0.42, 0.41, 0.39])) : r([0, 0.035, 0.1], [0, 0.035, e], t.power > 2 ? 0.0145 : 0.0125, Cy, 0.0095),
        t.look !== `bolt` && t.look !== `double` && r([0, 0.008, 0.1], [0, 0.008, e - 0.08], 0.011, Cy),
        t.look === `pump` && r([0, 0.004, 0.3], [0, 0.004, 0.5], 0.025, i),
        t.look === `lever` &&
          n.tube(
            [
              { p: [0, -0.02, 0.04], rx: 0.006 },
              { p: [0, -0.08, -0.01], rx: 0.006 },
              { p: [0, -0.075, -0.09], rx: 0.006 },
              { p: [0, -0.02, -0.1], rx: 0.006 },
            ],
            { radial: 4, sub: 2, color: () => Cy },
          ));
    }
    CANS[can] && canMesh(n, CANS[can], t.look === `lever` ? 0.62 : 0.78);
    let sc = SCOPES[scId];
    if (sc?.reticle === `dot`) {
      n.box([0, 0.052, 0.03], [0.03, 0.02, 0.09], Cy);
      n.tube([{ p: [0, 0.085, -0.015], rx: 0.024 }, { p: [0, 0.085, 0.07], rx: 0.024 }], { radial: 10, sub: 1, color: ({ u: e }) => (e === 0 || e === 1 ? [0.45, 0.1, 0.08] : [0.09, 0.09, 0.1]) });
    } else if (sc?.thermal) {
      n.box([0, 0.092, 0.03], [0.055, 0.058, 0.24], Cy);
      n.tube([{ p: [0, 0.092, 0.14], rx: 0.032 }, { p: [0, 0.092, 0.2], rx: 0.034 }], { radial: 10, sub: 1, color: ({ u: e }) => (e === 1 ? [0.5, 0.25, 0.1] : [0.12, 0.13, 0.12]) });
      n.tube([{ p: [0, 0.092, -0.09], rx: 0.02 }, { p: [0, 0.092, -0.14], rx: 0.024 }], { radial: 10, sub: 1, color: () => [0.08, 0.08, 0.08] });
    } else if (sc) {
      let k = sc.zoom[1] > 20 ? 1.4 : sc.zoom[1] > 12 ? 1.2 : 1;
      n.tube([{ p: [0, 0.09, -0.12 * k], rx: 0.024 }, { p: [0, 0.09, -0.06], rx: 0.023 }, { p: [0, 0.09, -0.03], rx: 0.0155 }, { p: [0, 0.09, 0.02], rx: 0.024 }, { p: [0, 0.09, 0.05], rx: 0.0155 }, { p: [0, 0.09, 0.14 * k], rx: 0.0155 }, { p: [0, 0.09, 0.18 * k], rx: 0.025 + 0.009 * (k - 0.8) }, { p: [0, 0.09, 0.27 * k], rx: 0.027 + 0.009 * (k - 0.8) }], { radial: 12, sub: 1, color: ({ u: e }) => (e === 0 || e === 1 ? [0.2, 0.26, 0.42] : [0.09, 0.09, 0.1]) });
    } else t.kind !== `shotgun` && t.look !== `double` &&
      n.tube(
        [
          { p: [0, 0.085, -0.1], rx: 0.022 },
          { p: [0, 0.085, -0.04], rx: 0.022 },
          { p: [0, 0.085, -0.02], rx: 0.014 },
          { p: [0, 0.085, 0.12], rx: 0.014 },
          { p: [0, 0.085, 0.15], rx: 0.026 },
          { p: [0, 0.085, 0.2], rx: 0.026 },
        ],
        { radial: 10, sub: 1, color: ({ u: e }) => (e === 0 || e === 1 ? [0.15, 0.2, 0.3] : [0.09, 0.09, 0.1]) },
      );
  }
  let i = new fs(n.build(!1), new xu({ vertexColors: !0 }));
  return ((i.castShadow = !0), i);
}
var t2 = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9],
  n2 = [
    [0, 0.94, 0],
    [0, 1.08, 0],
    [0, 1.52, 0.01],
    [0.185, 1.42, 0],
    [0.215, 1.14, -0.01],
    [-0.185, 1.42, 0],
    [-0.215, 1.14, -0.01],
    [0.095, 0.92, 0],
    [0.1, 0.5, 0.015],
    [-0.095, 0.92, 0],
    [-0.1, 0.5, 0.015],
  ],
  r2 = class {
    constructor(e = {}) {
      let t = new p0(),
        D = e.dress, n = D ? $(D.shirt) : e.camo ? $(6118461) : $(7166526),
        r = D ? $(D.pants) : e.camo ? $(5592122) : $(5066840),
        i = $(e.skin ?? 0xb98662),
        a = $(3943200),
        e0hair = e.hair ?? 4008478,
          K = e.look,
          fine = K ? 2 : 1,
        o = $(D ? D.vest : 0xf0641e),
        s = $(D ? D.hat : 0xf0641e),
        c = $(D ? D.pack : 4673594),
        l =
          (t, n = 1) =>
          ({ x: r, y: i, z: a }) => {
            let o =
              e.camo && n
                ? i0(r * 9 + 20, i * 8 + a * 7 + 20, 4) > 0.52
                  ? 0.62
                  : 1.12
                : 0.88 + 0.2 * i0(r * 26 + 30, i * 22 + a * 20 + 30, 4);
            return t.map((e) => e * o);
          };
      (t.tube(
        [
          { p: [0, 0.86, 0], rx: 0.12, ry: 0.095, b: 0 },
          { p: [0, 0.96, 0], rx: 0.165, ry: 0.115, b: 0 },
          { p: [0, 1.08, 0], rx: 0.16, ry: 0.115, b: 1 },
          { p: [0, 1.24, 0], rx: 0.185, ry: 0.13, b: 1 },
          { p: [0, 1.38, 0], rx: 0.2, ry: 0.125, b: 1 },
          { p: [0, 1.45, -0.01], rx: 0.15, ry: 0.1, b: 1 },
          { p: [0, 1.5, 0], rx: 0.07, ry: 0.07, b: 1 },
        ],
        {
          radial: 14 * fine,
          sub: K ? 5 : 2,
          color: (e) => K ? (K.belt && e.y > 0.925 && e.y < 0.975 ? (Math.abs(e.x) < 0.03 && e.z > 0 ? [0.75, 0.62, 0.32] : K.belt) : e.y < 0.93 ? K.bottom(e) : K.vest && e.y > 1 && e.y < 1.42 && (K.strap ? Math.abs(Math.abs(e.x) - 0.1) < 0.028 || (e.z > 0 && Math.abs(e.y - 1.2) < 0.07 && Math.abs(e.x) < 0.1) : Math.abs(e.x) < 0.16) ? K.vest(e) : K.top(e)) : (e.y < 0.93 ? l(r)(e) : e.y > 1 && e.y < 1.42 && Math.abs(e.x) < 0.16 ? l(o, 0)(e) : l(n)(e)),
          bones: [0, 1],
          ref: [1, 0, 0],
        },
      ),
        t.tube(
          [
            { p: [0, 1.47, 0], rx: 0.055 },
            { p: [0, 1.56, 0.01], rx: 0.058 },
            { p: [0, 1.6, 0.02], rx: 0.075, ry: 0.085 },
            { p: [0, 1.68, 0.02], rx: 0.084, ry: 0.1 },
            { p: [0, 1.77, 0.01], rx: 0.078, ry: 0.09 },
            { p: [0, 1.8, 0.005], rx: 0.05, ry: 0.06 },
          ],
          {
            radial: 12,
            sub: K ? 4 : 2,
            color: ({ x, y: e, z: t }) => (K?.face && e < K.face ? K.faceC({ x, y: e, z: t }) : e < 1.615 && t < 0.12 && e > 1.57 ? $(5125412) : e > 1.66 && t < -0.02 ? $(e0hair) : i),
            bones: [2],
          },
        ),
        t.tube(
          [
            { p: [0, 1.705, 0.01], rx: 0.096, ry: 0.11 },
            { p: [0, 1.77, 0.005], rx: 0.094, ry: 0.106 },
            { p: [0, 1.82, 0], rx: 0.07, ry: 0.078 },
            { p: [0, 1.838, 0], rx: 0.012 },
          ],
          { radial: 14, sub: 2, color: K ? (K.mesh ? (q) => (q.z < -0.01 ? [0.82, 0.8, 0.74] : K.hat(q)) : K.hat) : l(s, 0), bones: [2] },
        ),
        K?.lens && t.tube([{ p: [-0.082, 1.69, 0.075], rx: 0.016, ry: 0.02 }, { p: [-0.04, 1.69, 0.121], rx: 0.02, ry: 0.024 }, { p: [0, 1.695, 0.128], rx: 0.007 }, { p: [0.04, 1.69, 0.121], rx: 0.02, ry: 0.024 }, { p: [0.082, 1.69, 0.075], rx: 0.016, ry: 0.02 }], { radial: 8, sub: 3, color: () => K.lens, bones: [2], ref: [0, 1, 0] }),
        K?.style === `boonie` && t.tube([{ p: [0, 1.706, 0.012], rx: 0.157, ry: 0.167 }, { p: [0, 1.713, 0.012], rx: 0.162, ry: 0.172 }, { p: [0, 1.734, 0.011], rx: 0.128, ry: 0.139 }, { p: [0, 1.757, 0.008], rx: 0.1, ry: 0.112 }], { radial: 24, sub: 2, color: K.hat, bones: [2] }),
        (K ? K.style === `brim` : D) && t.tube([{ p: [0, 1.722, 0.012], rx: 0.182, ry: 0.197 }, { p: [0, 1.729, 0.012], rx: 0.19, ry: 0.205 }, { p: [0, 1.739, 0.011], rx: 0.145, ry: 0.158 }, { p: [0, 1.756, 0.008], rx: 0.1, ry: 0.112 }], { radial: 26, sub: 2, color: K ? K.hat : () => $(D.brim), bones: [2] }),
        (K ? K.style === `cap` || K.style === `mesh` : !D) && t.tube(
          [
            { p: [0, 1.722, 0.08], rx: 0.086, ry: 0.01 },
            { p: [0, 1.718, 0.15], rx: 0.078, ry: 0.009 },
            { p: [0, 1.708, 0.2], rx: 0.04, ry: 0.007 },
          ],
          { radial: 8, sub: 2, color: K ? K.hat : () => [0.75, 0.3, 0.09], bones: [2] },
        ));
      for (let o of [1, -1])
        (t.tube(
          [
            { p: [0.15 * o, 1.43, 0], rx: 0.062, b: 0 },
            { p: [0.2 * o, 1.38, 0], rx: 0.062, b: 0 },
            { p: [0.212 * o, 1.24, -0.005], rx: 0.052, b: 0 },
            { p: [0.215 * o, 1.14, -0.01], rx: 0.048, b: 0.5 },
            { p: [0.215 * o, 1, 0.005], rx: 0.042, b: 1 },
            { p: [0.213 * o, 0.89, 0.015], rx: 0.037, b: 1 },
            { p: [0.212 * o, 0.84, 0.02], rx: 0.036, b: 1 },
            { p: [0.21 * o, 0.78, 0.025], rx: 0.028, ry: 0.04, b: 1 },
          ],
          {
            radial: K ? 12 : 8,
            sub: K ? 4 : 2,
            color: (t) => K ? (K.watch && o > 0 && t.y < 0.9 && t.y > 0.862 ? (t.x > 0.225 ? [0.55, 0.62, 0.6] : K.watch) : t.y < 0.885 ? (K.glove ? K.glove(t) : i) : K.short && t.y < 1.2 ? i : K.top(t)) : (t.y < 0.885 ? (e.camo ? $(4145196) : i) : l(n)(t)),
            bones: o > 0 ? [3, 4] : [5, 6],
          },
        ),
          t.tube(
            [
              { p: [0.09 * o, 0.97, 0], rx: 0.08, ry: 0.1, b: 0 },
              { p: [0.095 * o, 0.82, 0], rx: 0.084, ry: 0.098, b: 0 },
              { p: [0.098 * o, 0.62, 0.008], rx: 0.064, ry: 0.074, b: 0.1 },
              { p: [0.1 * o, 0.5, 0.015], rx: 0.054, ry: 0.062, b: 0.5 },
              { p: [0.1 * o, 0.36, 0], rx: 0.052, ry: 0.062, b: 1 },
              { p: [0.1 * o, 0.24, 0], rx: 0.05, ry: 0.056, b: 1 },
              { p: [0.1 * o, 0.1, 0], rx: 0.046, ry: 0.055, b: 1 },
            ],
            { radial: K ? 14 : 9, sub: K ? 5 : 2, color: (e) => K ? (e.y < K.bootY ? K.boot(e) : K.shorts && e.y < 0.52 ? i : K.bottom(e)) : (e.y < 0.26 ? a : l(r)(e)), bones: o > 0 ? [7, 8] : [9, 10] },
          ),
          t.tube(
            [
              { p: [0.1 * o, 0.06, -0.075], rx: 0.04, ry: 0.045 },
              { p: [0.1 * o, 0.065, 0], rx: 0.047, ry: 0.06 },
              { p: [0.102 * o, 0.045, 0.1], rx: 0.05, ry: 0.044 },
              { p: [0.103 * o, 0.035, 0.18], rx: 0.036, ry: 0.03 },
            ],
            { radial: 8, sub: 2, color: (q) => (q.s < -0.6 ? [0.1, 0.08, 0.07] : K ? K.boot(q) : a), bones: [o > 0 ? 8 : 10] },
          ));
      K?.pack !== null && t.tube(
        [
          { p: [0, K?.big ? 0.94 : 1.02, -0.2], rx: K?.big ? 0.16 : 0.13, ry: K?.big ? 0.11 : 0.085 },
          { p: [0, 1.1, -0.205], rx: 0.15, ry: 0.1 },
          { p: [0, 1.3, -0.2], rx: 0.145, ry: 0.095 },
          { p: [0, K?.big ? 1.56 : 1.41, -0.18], rx: K?.big ? 0.14 : 0.11, ry: K?.big ? 0.09 : 0.06 },
        ],
        { radial: 10, sub: 2, color: K ? K.pack : l(c, 0), bones: [1] },
      );
      let u = (this.b = n2.map(() => new Ts()));
      u.forEach((e, t) => {
        let n = t2[t];
        n < 0 ? e.position.set(...n2[t]) : (e.position.set(...n2[t].map((e, t) => e - n2[n][t])), u[n].add(e));
      });
      let d = (this.mesh = new ws(t.build(), warm(new xu({ vertexColors: !0 }), 0.9)));
      (d.add(u[0]),
        d.updateMatrixWorld(!0),
        d.bind(new nc(u)),
        (d.castShadow = d.receiveShadow = !0),
        (d.frustumCulled = !1),
        (this.group = new ci()),
        this.group.add(d),
        (this.gun = new ci()),
        u[1].add(this.gun),
        (this.phase = 0),
        (this.p = { crouch: 0, prone: 0, aim: 0, amp: 0, run: 0, sit: 0, use: 0 }),
        (this.t = 0));
    }
    setWeapon(e, sc, can) {
      (this.gun.clear(), e && this.gun.add(e2(e, sc, can)));
    }
    animate(e, { speed: t, stance: n, aim: r, sprint: i, use: a }) {
      let o = this.p,
        s = this.b,
        c = (t, n, r = 8) => (o[t] = o0(o[t], n, r, e));
      ((this.t += e),
        c(`crouch`, +(n === `crouch`)),
        c(`prone`, +(n === `prone`), 6),
        c(`sit`, +(n === `blind`)),
        c(`aim`, +!!r),
        c(`amp`, X(t / 1.6)),
        c(`run`, i && t > 4 ? 1 : 0),
        c(`use`, +!!a),
        (this.phase = (this.phase + ((t * e) / Z(1.5, 2.6, o.run)) * (o.prone > 0.5 ? 1.8 : 1)) % 1));
      let l = this.phase * 6.28318,
        u = Math.sin(l),
        d = o.amp * (1 - o.prone),
        f = d * Z(0.55, 0.95, o.run) * Z(1, 0.7, o.crouch),
        p = Math.max(o.crouch, o.sit);
      ((s[0].position.y = Z(Z(0.94, 0.6, p), 0.17, o.prone) + Math.abs(Math.cos(l)) * 0.035 * d - 0.015 * d),
        (s[0].rotation.x = Z(p * 0.18 + o.run * 0.16, 1.48, o.prone) + o.use * 0.5),
        (s[0].rotation.y = u * 0.07 * d),
        s[1].rotation.set(
          p * 0.28 + o.run * 0.12 - o.prone * 0.22 + Math.sin(this.t * 1.7) * 0.012 + o.use * 0.4,
          -u * 0.12 * d,
          0,
        ),
        s[2].rotation.set(-p * 0.36 - o.run * 0.2 - o.prone * 1.05, 0, 0));
      for (let [e, t] of [
        [7, 1],
        [9, -1],
      ]) {
        let n = u * t,
          r = Math.max(0, Math.cos(l) * t),
          i = p * (t > 0 ? -1.35 : -0.75);
        (s[e].rotation.set(
          Z(-n * f + i * (1 - 0.35 * d), 0.05 * t - o.amp * 0.4 * Math.max(0, n), o.prone),
          0,
          o.prone * t * 0.22,
        ),
          (s[e + 1].rotation.x = Z(r * f * 1.5 + 0.06 + p * (t > 0 ? 1.45 : 1.65), 0.1 + o.amp * 0.7 * Math.max(0, n), o.prone)));
      }
      let m = o.aim,
        h = o.prone;
      (s[3].rotation.set(Z(-0.72, -1.25, m) - h * 1.7, 0, Z(-0.28, -0.42, m) + h * 0.2),
        s[4].rotation.set(Z(-1.15, -0.55, m) + h * 0.5, 0, -0.2),
        s[5].rotation.set(Z(-0.28, -0.95, m) - h * 1.5, 0, Z(0.12, 0.42, m)),
        s[6].rotation.set(Z(-1.35, -1.35, m) + h * 0.3, 0, 0.35),
        o.run > 0.02 && ((s[3].rotation.x += u * 0.16 * o.run), (s[5].rotation.x += u * 0.16 * o.run)),
        this.gun.position.set(Z(0.02, -0.1, m), Z(0.1, 0.36, m) + h * 0.18, Z(0.27, 0.2, m) + h * 0.12),
        this.gun.rotation.set(Z(-0.42, 0, m) - h * 1.25, Z(0.95, 0.03, m) * (1 - h), 0),
        (this.gun.visible = n !== `binos`));
    }
  },
  i2 = {
    stand: { v: 2.5, eye: 1.62, see: 1, noise: 25, sway: 1 },
    crouch: { v: 1.35, eye: 1.12, see: 0.56, noise: 8, sway: 0.52 },
    prone: { v: 0.6, eye: 0.42, see: 0.36, noise: 5, sway: 0.24 },
    blind: { v: 0, eye: 1.2, see: 0.34, noise: 0, sway: 0.26 },
    sticks: { v: 1.2, eye: 1.55, see: 0.6, noise: 8, sway: 0.3 },
  },
  a2 = { yaw: Math.PI, pitch: 0.24, dist: 7.2 },
  o2 = class {
    constructor(e, t, n) {
      ((this.w = e),
        (this.in = t),
        (this.set = n),
        (this.pos = new U()),
        (this.yaw = 0),
        (this.body = new r2({ dress: e.region.dress })),
        e.scene.add(this.body.group),
        (this.body.group.visible = !1),
        (this.active = !1),
        (this.mod = { sight: 1, smell: 1, quiet: 1 }),
        (this.cam = { ...a2 }),
        (this.view = { ...a2 }),
        (this.aimT = 0),
        (this.mode = `walk`),
        (this.kick = 0),
        (this.breath = 1),
        (this.winded = 0),
        (this.t = 0),
        (this.eye = new U()),
        (this.dir = new U()),
        this.reset());
    }
    reset() {
      ((this.stance = `stand`),
        (this.ride = null),
        (this.speed = 0),
        (this.noise = 0),
        (this.visible = 1),
        (this.cover = 0),
        (this.blind = null),
        (this.mode = `walk`),
        (this.zoom = 1),
        (this.scopeZoom = this.weapon?.zoom[0] || 3),
        (this.binoZoom = 6),
        (this.pitch = 0),
        (this.stepT = 0),
        (this.using = 0),
        (this.moved = 0),
        (this.aimT = 0));
    }
    equip(e, t, sc) {
      let n = (t) =>
        Object.keys(iy)
          .filter((n) => iy[n].slot === t && e.owned.includes(n))
          .pop();
      ((this.weaponId = t), (this.weapon = scopedWeapon(t, sc || e.scopes?.[t], e.cans?.[t])), (this.ammo = this.weapon.mag), (this.cool = 0), (this.shots = 0));
      let r = n(`clothes`),
        i = n(`boots`),
        a = n(`binos`);
      ((this.mod = { sight: r ? iy[r].sight : 1, smell: (r && iy[r].smell) || 1, quiet: i ? iy[i].quiet : 1 }),
        (this.binos = iy[a]),
        (this.binoZoom = this.binos.zoom),
        (this.hasRange = e.owned.includes(`range1`)),
        (this.calls = Object.keys(iy).filter((t) => iy[t].slot === `call` && e.owned.includes(t))),
        (this.scopeZoom = this.weapon.zoom[0]),
        this.body.setWeapon(t, this.weapon.scId, this.weapon.canId));
    }
    spawn(e, t, n) {
      (this.reset(),
        this.pos.set(e, this.w.terrain.heightAt(e, t), t),
        (this.yaw = n),
        Object.assign(this.cam, a2, { yaw: n }),
        Object.assign(this.view, this.cam),
        (this.active = !0),
        (this.body.group.visible = !0));
    }
    get eyeY() {
      let e = this.pos.y + i2[this.stance].eye, t = this.w.terrain, d = this.blind ? 0 : t.waterDepth(this.pos.x, this.pos.z);
      return d > 0 ? Math.max(e, t.heightAt(this.pos.x, this.pos.z) + d + 0.3) : e;
    }
    get aiming() {
      return this.mode !== `walk`;
    }
    toggleStance() {
      this.blind || this.ride || (this.stance = { stand: `crouch`, crouch: `prone`, prone: `stand` }[this.stance]);
    }
    setMode(e) {
      if (this.ride) return;
      this.mode === e && (e = `walk`);
      let t = this.mode;
      ((this.mode = e),
        t === `walk` && e !== `walk` && ((this.pitch = X(this.blind ? -0.05 : 0, -1, 1)), this.assist(e === `aim` ? 0.3 : 0.22)),
        e === `walk` && (this.cam.yaw = this.view.yaw = this.cam.yaw));
    }
    assist(e) {
      if (!this.set.assist) return;
      let t = null,
        n = e;
      for (let e of this.w.animals || []) {
        if (e.gone || e.dead) continue;
        let r = e.pos.x - this.pos.x,
          i = e.pos.z - this.pos.z,
          a = Math.hypot(r, i);
        if (a > 260) continue;
        let o = Math.abs(s0(this.cam.yaw, Math.atan2(r, i)));
        o < n &&
          this.w.veg.sightBlock(this.pos.x, this.eyeY, this.pos.z, e.pos.x, e.midY, e.pos.z) < 1 &&
          ((n = o), (t = [Math.atan2(r, i), Math.atan2(e.pos.y + e.body.plan.height * e.body.scale * 0.6 - this.eyeY, a)]));
      }
      t && ((this.cam.yaw += s0(this.cam.yaw, t[0])), (this.pitch = t[1]));
    }
    enterBlind(e) {
      ((this.blind = e),
        (this.stance = `blind`),
        this.pos.set(e.x, e.y + e.floor, e.z),
        (this.cam.yaw = e.faceYaw),
        (this.yaw = e.faceYaw));
    }
    leaveBlind() {
      let e = this.blind;
      ((this.blind = null), (this.stance = `stand`));
      let t = e.faceYaw + Math.PI;
      (this.pos.set(e.x + Math.sin(t) * 3, 0, e.z + Math.cos(t) * 3),
        (this.pos.y = this.w.terrain.heightAt(this.pos.x, this.pos.z)));
    }
    update(e, t) {
      if (this.ride) return this.driveUpdate(e, t);
      let n = this.in,
        r = this.cam,
        i = this.w.terrain,
        a = i2[this.stance];
      ((this.t += e), (this.cool = Math.max(0, this.cool - e)), (this.using = Math.max(0, this.using - e)));
      let o = this.aiming ? 1 / this.zoom ** 0.9 : 1,
        s = 0.0036 * this.set.sens * o * (n.touch ? 1.15 : 0.85);
      r.yaw -= n.look.x * s;
      let c = n.look.y * s * (this.set.invert ? -1 : 1);
      (this.aiming ? (this.pitch = X(this.pitch - c, -1.1, 0.9)) : (r.pitch = X(r.pitch + c, -0.12, 1.15)),
        n.zoom &&
          (this.mode === `aim`
            ? (this.scopeZoom = X(this.scopeZoom * (1 - n.zoom * 0.14), ...this.weapon.zoom))
            : this.mode === `binos`
              ? (this.binoZoom = X(this.binoZoom * (1 - n.zoom * 0.14), 3, this.binos.zoom))
              : (r.dist = X(r.dist * (1 + n.zoom * 0.12), 2.6, 19))));
      let l = n.mx,
        u = n.my,
        d = Math.min(1, Math.hypot(l, u));
      (this.using > 0 || this.blind) && (d = 0);
      let f = n.sprint && !this.aiming && d > 0.5 && this.winded < 1;
      (f && this.stance !== `stand` && !this.blind && (this.stance = `stand`),
        (this.winded = X(this.winded + (f ? (e / 14) * (this.mod.air || 1) : -e / 9))));
      let ox = this.pos.x,
        oz = this.pos.z,
        p = this.w.wetAt(this.pos.x, this.pos.z, this.pos.y),
        m = d * (f ? 5.6 : a.v * (this.aiming ? 0.5 : 1)) * (1 - X(p * 0.55 * (this.mod.wet || 1), 0, 0.6));
      if (((this.speed = o0(this.speed, m, 9, e)), (this.sprinting = f), d > 0.05)) {
        let t = Math.sin(r.yaw),
          n = Math.cos(r.yaw),
          i = t * u - n * l,
          a = n * u + t * l,
          o = Math.hypot(i, a),
          s = Math.atan2(i, a);
        ((this.yaw += s0(this.yaw, this.aiming ? r.yaw : s) * Math.min(1, e * 9)),
          (this.pos.x += (i / o) * this.speed * e),
          (this.pos.z += (a / o) * this.speed * e),
          (this.moved += this.speed * e));
      } else this.aiming && (this.yaw += s0(this.yaw, r.yaw) * Math.min(1, e * 12));
      if (!this.blind) {
        (this.w.veg.collide(this.pos, 0.28), this.w.props.collide(this.pos, 0.3), this.w.walls(this.pos, ox, oz, 0.3));
        let e = i.bound + 4;
        ((this.pos.x = X(this.pos.x, -e, e)),
          (this.pos.z = X(this.pos.z, -e, e)),
          (this.pos.y = this.w.groundAt(this.pos.x, this.pos.z, this.pos.y) - Math.min(0.5, p * 0.4)));
      }
      let h = (this.surface = this.w.bridges.length && this.w.onBridge(this.pos.x, this.pos.z, this.pos.y) ? `dirt` : i.surface(this.pos.x, this.pos.z)),
        g = { grass: 1, leaves: 1.4, dirt: 0.8, water: 1.6 }[h];
      ((this.noise = this.speed < 0.15 ? 0 : (f ? 62 : a.noise * (this.speed / a.v)) * g * this.mod.quiet),
        (this.coverT = (this.coverT || 0) - e),
        this.coverT < 0 && ((this.coverT = 0.3), (this.cover = this.blind ? 0.8 : this.w.veg.coverAt(this.pos.x, this.pos.z))),
        (this.visible = a.see * (1 - this.cover * 0.55) * (f ? 1.35 : 1)),
        (this.stepT += this.speed * e),
        this.stepT > (f ? 1.25 : 0.8) && ((this.stepT = 0), this.w.audio?.step(h, f ? 1 : this.stance === `stand` ? 0.5 : 0.2)),
        this.body.group.position.copy(this.pos),
        (this.body.group.rotation.y = this.yaw),
        this.body.animate(e, {
          speed: this.speed,
          stance: this.stance,
          aim: this.mode === `aim`,
          sprint: f,
          use: this.using > 0,
        }),
        this.camera(t));
    }
    camera(e) {
      let t = this.w.camera,
        n = this.cam,
        r = this.view,
        i = this.aiming,
        a = this.w.terrain;
      this.aimT = X(this.aimT + (i ? e : -e) * 4.5 * (i && this.mode === `aim` ? this.weapon.raise || 1 : 1));
      let o = this.aimT * this.aimT * (3 - 2 * this.aimT);
      ((r.yaw += s0(r.yaw, n.yaw) * (1 - Math.exp(-(i ? 40 : 18) * e))),
        (r.pitch = o0(r.pitch, n.pitch, 14, e)),
        (r.dist = o0(r.dist, this.blind ? Math.max(n.dist, 6) : n.dist, 9, e)));
      let s = (this.eyeH = o0(this.eyeH ?? 1.6, this.eyeY - this.pos.y, 8, e)),
        c = innerHeight > innerWidth ? 64 : 48,
        l = this.mode === `aim` ? this.scopeZoom : this.mode === `binos` ? this.binoZoom : 1;
      this.zoom = o0(this.zoom, l, 12, e);
      let rest = i && this.in.held(`breath`),
        u = rest && this.breath > 0.02;
      ((this.breath = X(this.breath + (rest ? (u ? (-e / 7) * (this.mod.lung || 1) : 0) : e / 4))),
        (this.steady = o0(this.steady ?? 1, u ? 0.08 : rest ? 0.4 : 1, 7, e)),
        (this.kick = o0(this.kick, 0, 5, e)));
      let d = 0.0042 * (this.mode === `aim` ? (this.weapon.sc?.sway || 1) * (this.weapon.hold || 1) : 1) * i2[this.stance].sway * this.hold() * (1 + this.winded * 2.6) * this.steady * (this.speed > 0.2 ? 2.2 : 1) * !!i,
        f = this.t,
        p = d * (Math.sin(f * 0.9) + 0.6 * Math.sin(f * 1.7 + 1)),
        m = d * (Math.sin(f * 1.3 + 2) * 0.8 + 0.5 * Math.sin(f * 2.3)) + this.kick,
        h = s + 0.05,
        g = Math.sin(r.pitch),
        _ = Math.cos(r.pitch),
        v = Math.sin(r.yaw),
        y = Math.cos(r.yaw),
        b = Z(0.6, 1.35, Q(0, 1.2, s)),
        x = 0.45 * Q(9, 3, r.dist),
        S = this.pos.x - v * _ * r.dist - y * x,
        C = this.pos.z - y * _ * r.dist + v * x,
        w = this.pos.y + b + g * r.dist;
      w = Math.max(w, a.heightAt(S, C) + a.waterDepth(S, C) + 0.35);
      let T = this.pos.x + v * 0.12,
        E = this.pos.z + y * 0.12,
        D = this.pos.y + h;
      t.position.set(Z(S, T, o), Z(w, D, o), Z(C, E, o));
      let O = this.pos.x - y * x,
        ee = this.pos.y + b,
        k = this.pos.z + v * x,
        A = new U(O - S, ee - w, k - C).normalize(),
        te = r.yaw + p,
        j = this.pitch + m,
        M = new U(Math.sin(te) * Math.cos(j), Math.sin(j), Math.cos(te) * Math.cos(j));
      (this.dir.copy(M),
        this.eye.set(T, D, E),
        A.lerp(M, o).normalize(),
        t.lookAt(t.position.x + A.x, t.position.y + A.y, t.position.z + A.z));
      let ne = Z(1, this.zoom, o),
        N = (2 * Math.atan(Math.tan((c * Math.PI) / 360) / ne) * 180) / Math.PI;
      (Math.abs(t.fov - N) > 0.01 && ((t.fov = N), t.updateProjectionMatrix()),
        (this.body.group.visible = this.active && o < 0.55),
        (this.effZoom = ne));
    }
  },
  s2 = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e, $(t)])),
  c2 = {
    brown: s2({
      top: 8018492,
      side: 9728074,
      belly: 0xe6dccb,
      leg: 9268041,
      face: 8216647,
      nose: 1906967,
      hoof: 2498588,
      pale: 0xefe8da,
    }),
    redbrown: s2({
      top: 9656880,
      side: 0xab6d3d,
      belly: 0xe9dcc6,
      leg: 0xa56c42,
      face: 9264441,
      nose: 1906967,
      hoof: 2498588,
      pale: 0xf1e8d8,
    }),
    grey: s2({
      top: 6773580,
      side: 8417887,
      belly: 0xdfd8cb,
      leg: 8154458,
      face: 7168081,
      nose: 1906967,
      hoof: 2498588,
      pale: 0xece7dc,
    }),
    piebald: s2({
      top: 9069635,
      side: 0xa27a52,
      belly: 0xf2ece0,
      leg: 0xe9e1d2,
      face: 9071182,
      nose: 3812648,
      hoof: 4866104,
      pale: 0xf5f0e6,
    }),
    melanistic: s2({
      top: 2235674,
      side: 2959139,
      belly: 4537397,
      leg: 2761760,
      face: 2630174,
      nose: 986380,
      hoof: 1315088,
      pale: 5918792,
    }),
    albino: s2({
      top: 0xece5d8,
      side: 0xf3eee4,
      belly: 0xfaf7f0,
      leg: 0xefe8dc,
      face: 0xf3ece1,
      nose: 0xd79c92,
      hoof: 0xb7a48f,
      pale: 0xfdfbf6,
    }),
    black: s2({
      top: 3485741,
      side: 4537913,
      belly: 5721671,
      leg: 3419947,
      face: 4471863,
      nose: 4865337,
      hoof: 1380879,
      pale: 4867134,
    }),
    red: s2({
      top: 8143910,
      side: 9983794,
      belly: 0xa8805e,
      leg: 6175271,
      face: 8671279,
      nose: 7162433,
      hoof: 1972502,
      pale: 0xb9906c,
    }),
    spotted: s2({
      top: 3616811,
      side: 9405301,
      belly: 0xa89c8b,
      leg: 4866618,
      face: 4998204,
      nose: 8216664,
      hoof: 1972502,
      pale: 0xb8ad9c,
    }),
    white: s2({
      top: 0xcfc6b4,
      side: 0xded6c6,
      belly: 0xe8e2d6,
      leg: 0xcfc4b2,
      face: 0xd8cfbe,
      nose: 0xc4968a,
      hoof: 7036754,
      pale: 0xeee9de,
    }),
    tan: s2({
      top: 8218440,
      side: 0xa88c65,
      belly: 0xe2d5bd,
      leg: 0xb08a5c,
      face: 0x9b7a53,
      nose: 1644053,
      hoof: 2761760,
      pale: 0xe9dfca,
    }),
    tawny: s2({
      top: 9201475,
      side: 0xab8458,
      belly: 0xe9dec8,
      leg: 0xa98762,
      face: 0x9c7850,
      nose: 8014402,
      hoof: 3813418,
      pale: 0xefe7d6,
    }),
    greycat: s2({
      top: 7432544,
      side: 9471607,
      belly: 0xe2dccf,
      leg: 9405554,
      face: 8747885,
      nose: 8014402,
      hoof: 3813418,
      pale: 0xece7dc,
    }),
    blackcat: s2({
      top: 1644310,
      side: 2367775,
      belly: 3091240,
      leg: 2104603,
      face: 2236189,
      nose: 1709333,
      hoof: 1183760,
      pale: 4012083,
    }),
    bronze: s2({
      top: 3352607,
      side: 4601119,
      belly: 2892572,
      leg: 0xb98a78,
      face: 0xb3453c,
      nose: 0xd9c08c,
      hoof: 0x9a6f60,
      pale: 0xb08a5a,
    }),
    smoke: s2({
      top: 9407365,
      side: 0xb1aca3,
      belly: 9209727,
      leg: 0xc49a88,
      face: 0xb3453c,
      nose: 0xd9c08c,
      hoof: 0x9a6f60,
      pale: 0xd9d4ca,
    }),
    cinnamon: s2({
      top: 8077861,
      side: 9851692,
      belly: 7158562,
      leg: 0xbd8a74,
      face: 0xb3453c,
      nose: 0xd9c08c,
      hoof: 0x9a6f60,
      pale: 0xc99562,
    }),
    agouti: s2({
      top: 7692874,
      side: 9337180,
      belly: 0xe4dccd,
      leg: 9665888,
      face: 8350545,
      nose: 4930099,
      hoof: 9074010,
      pale: 0xeee8dc,
    }),
    snow: s2({
      top: 0xe4dfd5,
      side: 0xeeeae2,
      belly: 0xf7f5f0,
      leg: 0xeae5db,
      face: 0xeeeae2,
      nose: 0xc79a92,
      hoof: 0xd9d2c5,
      pale: 0xfbfaf7,
    }),
  };
c2.brownhog = s2({
  top: 3878437,
  side: 5719610,
  belly: 6772554,
  leg: 3024416,
  face: 4996917,
  nose: 6047810,
  hoof: 1709587,
  pale: 9074533,
});
var l2 = (e, t) => m0(m0(e.side, e.top, Q(0.15, 0.9, t.s)), e.belly, Q(-0.45, -0.82, t.s)),
  u2 = {
    deer(e, t, n, r) {
      if (e === `body`) {
        let e = l2(n, t);
        return (
          t.z > 0.5 && t.z < 0.86 && t.s < -0.45 && (e = m0(e, n.pale, Q(1, 1.18, t.y) * 0.95)),
          t.z > 0.84 &&
            ((e = m0(n.face, n.side, 0.35)),
            t.s < -0.3 && (e = m0(e, n.pale, 0.85)),
            t.z > 1.04 && (e = m0(e, n.pale, 0.5 * Q(1.12, 1.06, t.z))),
            t.z > 1.128 && (e = n.nose)),
          t.z < -0.5 && (e = m0(e, n.pale, Q(-0.5, -0.6, t.z) * Q(0.75, 0.2, Math.abs(t.c)))),
          r.sex === `m` && t.z > 0.84 && t.z < 0.96 && t.s > 0.5 && (e = m0(e, n.top, 0.6)),
          r.morph === `piebald` && t.z < 0.8 && i0(t.x * 5 + (r.seed % 50), t.z * 4 + t.y * 3, 3) > 0.5 && (e = n.pale),
          e
        );
      }
      return e === `tail`
        ? t.s > 0.1
          ? n.side
          : n.pale
        : e === `ear`
          ? t.c * t.side < 0 && t.u < 0.9
            ? m0(n.pale, n.side, 0.3)
            : n.face
          : t.u > 0.93
            ? n.hoof
            : m0(n.leg, n.pale, t.inner * 0.5);
    },
    hog(e, t, n, r) {
      let i = e === `body` ? m0(l2(n, t), n.top, 0.25) : e === `leg` ? (t.u > 0.9 ? n.hoof : n.leg) : n.face;
      return (
        e === `body` && t.z > 1.03 && (i = n.nose),
        r.morph === `spotted` &&
          (e === `body` || e === `leg`) &&
          i0(t.x * 6 + (r.seed % 40), t.z * 5 + t.y * 4, 5) > 0.52 &&
          (i = n.top),
        e === `body` && t.s > 0.86 && t.z < 0.7 && (i = i.map((e) => e * 0.7)),
        i
      );
    },
    canid(e, t, n) {
      if (e === `body`) {
        let e = l2(n, t);
        return (
          t.z > 0.44
            ? ((e = m0(n.face, n.leg, 0.4)), t.s < -0.1 && (e = n.pale), t.z > 0.685 && (e = n.nose))
            : t.z > 0.28 && t.s < 0 && (e = m0(e, n.pale, 0.8)),
          t.s > 0.55 && t.z < 0.4 && (e = m0(e, [0.16, 0.14, 0.13], 0.45 * i0(t.z * 22 + 40, t.c * 6 + 9, 6))),
          e
        );
      }
      return e === `tail`
        ? t.u > 0.84
          ? [0.13, 0.11, 0.1]
          : m0(n.side, n.top, t.s * 0.5 + 0.4)
        : e === `ear`
          ? t.c * t.side < 0
            ? n.pale
            : n.leg
          : t.u > 0.93
            ? n.hoof
            : m0(n.leg, n.pale, t.inner * 0.7);
    },
    cat(e, t, n, r) {
      let i = r.morph !== `blackcat` && i0(t.x * 24 + 50, t.z * 22 + t.y * 20 + 50, 8) > 0.66 ? 0.42 : 1;
      if (e === `body`) {
        let e = l2(n, t);
        return (
          t.z > 0.33 && ((e = n.face), t.s < -0.15 && (e = n.pale), t.z > 0.475 && (e = t.s > -0.2 ? n.nose : n.pale)),
          e.map((e) => e * (t.z > 0.4 ? 1 : i))
        );
      }
      return e === `tail`
        ? t.u > 0.75
          ? [0.12, 0.1, 0.09]
          : n.side
        : e === `ear`
          ? t.u > 0.8
            ? [0.1, 0.09, 0.08]
            : t.c * t.side < 0
              ? n.pale
              : n.top
          : (t.u > 0.95 ? n.hoof : m0(n.leg, n.pale, t.inner * 0.7)).map((e) => e * (i < 1 && t.u < 0.7 ? 0.55 : 1));
    },
    rabbit(e, t, n) {
      return e === `body`
        ? t.z > 0.205
          ? n.nose
          : l2(n, t)
        : e === `tail`
          ? n.pale
          : e === `ear`
            ? t.c * t.side < 0
              ? m0(n.pale, n.nose, 0.2)
              : n.side
            : m0(n.leg, n.belly, t.inner * 0.5);
    },
    turkey(e, t, n, r) {
      if (e === `body`) {
        if (t.z > 0.395) return n.nose;
        if (t.y > 0.72 || t.z > 0.3)
          return r.sex === `m`
            ? t.y > 0.93
              ? [0.62, 0.72, 0.84]
              : m0(n.face, [0.75, 0.3, 0.28], i0(t.y * 30, t.c * 3 + 5, 2))
            : [0.5, 0.42, 0.4];
        let e = 0.75 + 0.4 * i0(t.z * 34 + 60, t.s * 8 + 20, 2),
          i = r.morph === `bronze` && r.sex === `m` ? [0.06 * t.s, 0.05, -0.02] : [0, 0, 0];
        return m0(n.side, n.top, 0.5 + t.s * 0.4).map((t, n) => t * e + i[n]);
      }
      return e === `wing`
        ? Math.sin(t.u * 46) > 0 && t.u > 0.45
          ? m0(n.pale, [0.9, 0.88, 0.82], 0.6)
          : n.top
        : e === `fan`
          ? t.v > 0.92
            ? [0.93, 0.85, 0.68]
            : t.v > 0.78
              ? [0.1, 0.08, 0.07]
              : Math.sin(t.v * 40) > 0.2
                ? n.pale.map((e) => e * 0.75)
                : n.top
          : e === `beard`
            ? [0.09, 0.08, 0.08]
            : n.leg;
    },
  },
  d2 = (e, t, n, r, i, a) => ({ hip: e, knee: t, foot: n, ru: r, rl: i, hoof: a }),
  f2 = {
    deer: {
      paint: u2.deer,
      radial: 12,
      height: 1.35,
      eye: [0.052, 1.275, 0.935, 0.0165],
      legX: 0.095,
      body: [
        [-0.63, 0.84, 0.03, 0.04, 0],
        [-0.585, 0.825, 0.105, 0.13, 0],
        [-0.47, 0.81, 0.16, 0.19, 0],
        [-0.25, 0.785, 0.165, 0.185, 0.3],
        [0, 0.765, 0.175, 0.205, 0.7],
        [0.2, 0.765, 0.172, 0.22, 1],
        [0.37, 0.785, 0.145, 0.215, 1],
        [0.49, 0.85, 0.108, 0.17, 1.4],
        [0.595, 0.965, 0.08, 0.128, 1.9],
        [0.69, 1.09, 0.064, 0.098, 2.2],
        [0.765, 1.2, 0.058, 0.08, 2.6],
        [0.825, 1.272, 0.064, 0.074, 3],
        [0.91, 1.262, 0.066, 0.074, 3],
        [0.99, 1.232, 0.048, 0.056, 3],
        [1.07, 1.203, 0.035, 0.04, 3],
        [1.125, 1.186, 0.03, 0.032, 3],
        [1.145, 1.181, 0.014, 0.015, 3],
      ],
      joints: [
        [0, 0.8, -0.42],
        [0, 0.78, 0.22],
        [0, 0.86, 0.47],
        [0, 1.235, 0.8],
      ],
      front: d2([0.74, 0.33], [0.42, 0.335], [0.1, 0.335], 0.062, 0.0215, 0.027),
      back: d2([0.78, -0.42], [0.46, -0.53], [0.1, -0.5], 0.082, 0.0225, 0.027),
      ear: { base: [0.05, 1.325, 0.815], tip: [0.165, 1.42, 0.79], w: 0.05 },
      tail: [
        [0, 0.87, -0.61],
        [0, 0.74, -0.69],
        [0, 0.62, -0.69],
      ],
      tailW: [0.035, 0.055, 0.012],
      graze: [1.75, 0.35],
      zones: [
        [`head`, 3, 0, 1.25, 0.93, 0.085],
        [`neck`, 2, 0, 1.02, 0.63, 0.1],
        [`vital`, 1, 0, 0.735, 0.26, 0.155],
        [`body`, 1, 0, 0.78, 0.36, 0.19],
        [`body`, 0, 0, 0.78, -0.02, 0.2],
        [`gut`, 0, 0, 0.76, -0.2, 0.18],
        [`body`, 0, 0, 0.8, -0.44, 0.18],
        [`leg`, 7, 0.095, 0.5, 0.33, 0.06],
        [`leg`, 10, -0.095, 0.5, 0.33, 0.06],
        [`leg`, 13, 0.095, 0.55, -0.47, 0.08],
        [`leg`, 16, -0.095, 0.55, -0.47, 0.08],
      ],
    },
    hog: {
      paint: u2.hog,
      radial: 12,
      height: 0.9,
      eye: [0.088, 0.645, 0.77, 0.013],
      legX: 0.115,
      body: [
        [-0.62, 0.64, 0.03, 0.04, 0],
        [-0.575, 0.63, 0.13, 0.15, 0],
        [-0.42, 0.6, 0.19, 0.225, 0],
        [-0.15, 0.575, 0.21, 0.25, 0.4],
        [0.1, 0.59, 0.22, 0.275, 0.8],
        [0.3, 0.63, 0.205, 0.285, 1],
        [0.45, 0.65, 0.175, 0.25, 1.4],
        [0.57, 0.645, 0.145, 0.205, 2],
        [0.68, 0.62, 0.12, 0.165, 3],
        [0.8, 0.57, 0.09, 0.12, 3],
        [0.92, 0.515, 0.062, 0.08, 3],
        [1.02, 0.475, 0.05, 0.054, 3],
        [1.055, 0.465, 0.052, 0.052, 3],
        [1.06, 0.464, 0.03, 0.03, 3],
      ],
      joints: [
        [0, 0.62, -0.42],
        [0, 0.62, 0.24],
        [0, 0.65, 0.5],
        [0, 0.64, 0.62],
      ],
      front: d2([0.52, 0.3], [0.27, 0.31], [0.07, 0.31], 0.075, 0.031, 0.034),
      back: d2([0.56, -0.42], [0.3, -0.5], [0.07, -0.47], 0.1, 0.032, 0.034),
      ear: { base: [0.09, 0.76, 0.64], tip: [0.17, 0.87, 0.7], w: 0.06 },
      tail: [
        [0, 0.72, -0.6],
        [0, 0.55, -0.67],
        [0, 0.36, -0.66],
      ],
      tailW: [0.018, 0.012, 0.022],
      mane: !0,
      graze: [0.5, 0.55],
      zones: [
        [`head`, 3, 0, 0.6, 0.76, 0.12],
        [`neck`, 2, 0, 0.64, 0.56, 0.16],
        [`vital`, 1, 0, 0.53, 0.26, 0.15],
        [`body`, 1, 0, 0.64, 0.34, 0.235],
        [`body`, 0, 0, 0.6, 0, 0.25],
        [`gut`, 0, 0, 0.57, -0.22, 0.21],
        [`body`, 0, 0, 0.6, -0.43, 0.2],
        [`leg`, 7, 0.115, 0.3, 0.31, 0.07],
        [`leg`, 10, -0.115, 0.3, 0.31, 0.07],
        [`leg`, 13, 0.115, 0.34, -0.46, 0.09],
        [`leg`, 16, -0.115, 0.34, -0.46, 0.09],
      ],
    },
    canid: {
      paint: u2.canid,
      radial: 10,
      height: 0.72,
      eye: [0.038, 0.705, 0.56, 0.0105],
      legX: 0.06,
      body: [
        [-0.43, 0.525, 0.02, 0.025, 0],
        [-0.4, 0.52, 0.07, 0.085, 0],
        [-0.3, 0.515, 0.095, 0.115, 0],
        [-0.12, 0.51, 0.088, 0.108, 0.4],
        [0.06, 0.495, 0.1, 0.132, 0.9],
        [0.2, 0.505, 0.098, 0.145, 1],
        [0.3, 0.55, 0.08, 0.118, 1.5],
        [0.38, 0.62, 0.066, 0.092, 2],
        [0.43, 0.68, 0.064, 0.076, 2.7],
        [0.48, 0.705, 0.07, 0.07, 3],
        [0.54, 0.7, 0.06, 0.058, 3],
        [0.595, 0.675, 0.034, 0.036, 3],
        [0.665, 0.662, 0.023, 0.023, 3],
        [0.7, 0.661, 0.014, 0.014, 3],
      ],
      joints: [
        [0, 0.52, -0.28],
        [0, 0.51, 0.14],
        [0, 0.56, 0.29],
        [0, 0.69, 0.44],
      ],
      front: d2([0.47, 0.2], [0.27, 0.19], [0.05, 0.21], 0.042, 0.0175, 0.027),
      back: d2([0.5, -0.3], [0.28, -0.4], [0.05, -0.36], 0.062, 0.0185, 0.027),
      ear: { base: [0.042, 0.755, 0.475], tip: [0.068, 0.865, 0.47], w: 0.034 },
      tail: [
        [0, 0.54, -0.41],
        [0, 0.42, -0.58],
        [0, 0.22, -0.66],
      ],
      tailW: [0.035, 0.062, 0.012],
      bushy: !0,
      graze: [1.25, 0.5],
      zones: [
        [`head`, 3, 0, 0.69, 0.56, 0.065],
        [`neck`, 2, 0, 0.6, 0.37, 0.08],
        [`vital`, 1, 0, 0.48, 0.16, 0.105],
        [`body`, 1, 0, 0.51, 0.2, 0.13],
        [`body`, 0, 0, 0.51, -0.06, 0.12],
        [`gut`, 0, 0, 0.5, -0.18, 0.11],
        [`body`, 0, 0, 0.51, -0.31, 0.11],
        [`leg`, 7, 0.06, 0.3, 0.2, 0.045],
        [`leg`, 10, -0.06, 0.3, 0.2, 0.045],
        [`leg`, 13, 0.06, 0.32, -0.35, 0.055],
        [`leg`, 16, -0.06, 0.32, -0.35, 0.055],
      ],
    },
    cat: {
      paint: u2.cat,
      radial: 10,
      height: 0.58,
      eye: [0.04, 0.555, 0.452, 0.0125],
      legX: 0.058,
      body: [
        [-0.36, 0.475, 0.02, 0.025, 0],
        [-0.33, 0.47, 0.075, 0.09, 0],
        [-0.24, 0.455, 0.09, 0.115, 0],
        [-0.08, 0.43, 0.084, 0.105, 0.4],
        [0.07, 0.42, 0.092, 0.118, 0.9],
        [0.18, 0.435, 0.09, 0.12, 1],
        [0.26, 0.475, 0.074, 0.094, 1.6],
        [0.32, 0.52, 0.07, 0.078, 2.2],
        [0.37, 0.55, 0.077, 0.074, 3],
        [0.43, 0.55, 0.072, 0.068, 3],
        [0.472, 0.532, 0.042, 0.042, 3],
        [0.492, 0.528, 0.022, 0.022, 3],
      ],
      joints: [
        [0, 0.45, -0.24],
        [0, 0.43, 0.13],
        [0, 0.47, 0.25],
        [0, 0.54, 0.36],
      ],
      front: d2([0.4, 0.17], [0.22, 0.165], [0.04, 0.18], 0.042, 0.022, 0.034),
      back: d2([0.44, -0.25], [0.24, -0.34], [0.04, -0.29], 0.064, 0.022, 0.034),
      ear: { base: [0.048, 0.61, 0.36], tip: [0.068, 0.695, 0.35], w: 0.032 },
      tail: [
        [0, 0.49, -0.35],
        [0, 0.47, -0.44],
        [0, 0.42, -0.5],
      ],
      tailW: [0.024, 0.024, 0.014],
      graze: [0.75, 0.3],
      zones: [
        [`head`, 3, 0, 0.55, 0.42, 0.065],
        [`neck`, 2, 0, 0.5, 0.3, 0.075],
        [`vital`, 1, 0, 0.41, 0.13, 0.095],
        [`body`, 1, 0, 0.43, 0.17, 0.115],
        [`body`, 0, 0, 0.44, -0.06, 0.11],
        [`gut`, 0, 0, 0.44, -0.16, 0.105],
        [`body`, 0, 0, 0.46, -0.26, 0.105],
        [`leg`, 7, 0.058, 0.25, 0.17, 0.045],
        [`leg`, 10, -0.058, 0.25, 0.17, 0.045],
        [`leg`, 13, 0.058, 0.28, -0.3, 0.055],
        [`leg`, 16, -0.058, 0.28, -0.3, 0.055],
      ],
    },
    rabbit: {
      paint: u2.rabbit,
      radial: 8,
      height: 0.22,
      eye: [0.0265, 0.168, 0.165, 0.0075],
      legX: 0.035,
      big: 1.15,
      body: [
        [-0.145, 0.085, 0.015, 0.02, 0],
        [-0.125, 0.09, 0.052, 0.058, 0],
        [-0.07, 0.098, 0.068, 0.075, 0],
        [0, 0.1, 0.06, 0.068, 0.6],
        [0.06, 0.108, 0.048, 0.055, 1],
        [0.1, 0.13, 0.038, 0.042, 2],
        [0.135, 0.158, 0.037, 0.038, 3],
        [0.175, 0.155, 0.032, 0.032, 3],
        [0.205, 0.145, 0.018, 0.018, 3],
        [0.215, 0.143, 0.006, 0.006, 3],
      ],
      joints: [
        [0, 0.095, -0.08],
        [0, 0.1, 0.05],
        [0, 0.12, 0.085],
        [0, 0.15, 0.125],
      ],
      front: d2([0.08, 0.06], [0.045, 0.055], [0.012, 0.07], 0.018, 0.01, 0.013),
      back: d2([0.09, -0.07], [0.04, -0.04], [0.012, -0.06], 0.036, 0.014, 0.016),
      ear: { base: [0.016, 0.185, 0.128], tip: [0.03, 0.278, 0.095], w: 0.016 },
      tail: [
        [0, 0.1, -0.145],
        [0, 0.115, -0.165],
        [0, 0.12, -0.18],
      ],
      tailW: [0.02, 0.027, 0.012],
      graze: [0.5, 0.4],
      zones: [
        [`head`, 3, 0, 0.155, 0.16, 0.045],
        [`vital`, 1, 0, 0.1, 0.05, 0.06],
        [`vital`, 0, 0, 0.1, -0.06, 0.075],
      ],
    },
    turkey: {
      paint: u2.turkey,
      radial: 10,
      height: 0.98,
      eye: [0.026, 0.985, 0.335, 0.0075],
      legX: 0.07,
      bird: !0,
      body: [
        [-0.31, 0.58, 0.02, 0.025, 0],
        [-0.25, 0.575, 0.075, 0.075, 0],
        [-0.1, 0.55, 0.135, 0.145, 0.2],
        [0.06, 0.555, 0.15, 0.165, 0.6],
        [0.18, 0.6, 0.115, 0.14, 1],
        [0.245, 0.68, 0.062, 0.075, 1.5],
        [0.275, 0.78, 0.036, 0.04, 2],
        [0.29, 0.89, 0.028, 0.03, 2.5],
        [0.31, 0.965, 0.031, 0.035, 3],
        [0.35, 0.98, 0.027, 0.029, 3],
        [0.385, 0.965, 0.012, 0.013, 3],
        [0.42, 0.95, 0.004, 0.005, 3],
      ],
      joints: [
        [0, 0.56, -0.05],
        [0, 0.58, 0.1],
        [0, 0.68, 0.24],
        [0, 0.94, 0.3],
      ],
      back: d2([0.48, 0.02], [0.26, -0.03], [0.03, 0.02], 0.052, 0.013, 0.02),
      tail: [[0, 0.6, -0.27]],
      graze: [2.2, 0.5],
      zones: [
        [`head`, 3, 0, 0.97, 0.33, 0.05],
        [`neck`, 2, 0, 0.8, 0.27, 0.055],
        [`vital`, 1, 0, 0.56, 0.08, 0.13],
        [`body`, 0, 0, 0.55, -0.1, 0.13],
        [`leg`, 13, 0.07, 0.3, 0, 0.035],
        [`leg`, 16, -0.07, 0.3, 0, 0.035],
      ],
    },
  },
  p2 = (e) => c2[e.species === `hog` && e.morph === `brown` ? `brownhog` : e.morph],
  m2 = 0.028448,
  h2 = new xu({ vertexColors: !0 });
h2.onBeforeCompile = (e) => {
  ((e.vertexShader = e.vertexShader
    .replace(
      `#include <common>`,
      `#include <common>
varying vec3 vRest; varying float vRn;`,
    )
    .replace(
      `#include <begin_vertex>`,
      `#include <begin_vertex>
vRest=position; vRn=normal.y;`,
    )),
    (e.fragmentShader = e.fragmentShader
      .replace(
        `#include <common>`,
        `#include <common>
varying vec3 vRest; varying float vRn;
    float hh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float hn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }`,
      )
      .replace(
        `#include <color_fragment>`,
        `#include <color_fragment>
float fd=1.-smoothstep(6.,45.,vViewPosition.z); float fur=hn(vRest*vec3(150.,150.,42.))*.6+hn(vRest*vec3(60.,60.,20.))*.4; diffuseColor.rgb*=mix(1.,.72+fur*.56,fd); diffuseColor.rgb*=.74+.3*smoothstep(-.95,.35,vRn); diffuseColor.rgb*=.93+.14*hn(vRest*vec3(9.,7.,7.));`,
      )
      .replace(
        `#include <opaque_fragment>`,
        `float rim=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.); outgoingLight+=reflectedLight.indirectDiffuse*rim*.9;
#include <opaque_fragment>`,
      )));
};
function g2(e, t, n, r, big = 1) {
  let M2 = m2 / big,
    st = t.style;
  let i = $(6112816),
    a = $(0xe9dcc0),
    o = ({ u: e, s: t, c: n }) => (velvetOn ? [0.36, 0.265, 0.185] : m0(i, a, X(e * 1.05 - 0.12))).map((e) => e * (0.88 + 0.12 * Math.sin(t * 6 + n * 5)));
  for (let s of [1, -1]) {
    let c = s > 0 ? t.L : t.R,
      l = c.beam * M2,
      u = t.spread * M2 * 0.5,
      d = ((c.mass * M2) / 6.283) * (velvetOn ? 1.5 : 1.15),
      f = 1 + t.lift,
      p = new Cl(
        [
          [0.03, 0, 0],
          ...(st === `elk`
            ? [[0.06, 0.05, -0.05], [0.1 + u * 0.4, l * 0.2, -l * 0.14], [u * 0.85, l * 0.4 * f, -l * 0.32], [u * 1.02, l * 0.58 * f, -l * 0.46], [u * (0.96 - t.curl * 0.6), l * 0.74 * f, -l * 0.58], [u * (0.8 - t.curl), l * 0.88 * f, -l * 0.7]]
            : st === `axis`
              ? [[0.05, 0.05, -0.04], [0.07 + u * 0.4, l * 0.24, -l * 0.2], [u * 0.92, l * 0.5 * f, -l * 0.27], [u * 1.06, l * 0.7 * f, -l * 0.2], [u * (1 - t.curl * 0.5), l * 0.92 * f, -l * 0.05]]
            : st === `muley`
              ? [[0.045, 0.06, -0.03], [0.07 + u * 0.45, l * 0.3 * f + 0.03, -l * 0.17], [u * 0.95, l * 0.5 * f + 0.03, -l * 0.1], [u * 1.08, l * 0.62 * f + 0.03, l * 0.06], [u * (1 - t.curl), l * 0.7 * f + 0.03, l * 0.2], [u * (0.85 - t.curl), l * 0.77 * f + 0.03, l * 0.3]]
              : [
          [0.045, 0.05, -0.02],
          [0.06 + u * 0.5, l * 0.26 * f + 0.03, -l * 0.2],
          [+u, l * 0.42 * f + 0.03, -l * 0.06],
          [u * 1.06, l * 0.48 * f + 0.03, l * 0.2],
          [u * (0.82 - t.curl), l * 0.5 * f + 0.03, l * 0.42],
          [u * (0.45 - t.curl), l * 0.53 * f + 0.03, l * 0.55],
        ]),
        ]
          .map((e) => [n[0] + e[0] * s, n[1] + e[1], n[2] + e[2]])
          .map((e) => new U(...e)),
      ),
      m = (e) => p.getPoint(e),
      h = [];
    for (let e = 0; e <= 9; e++) {
      let t = e / 9,
        n = m(t);
      h.push({ p: [n.x, n.y, n.z], rx: d * (t < 0.06 ? 1.45 : Z(1.05, 0.2, t ** 1.5)) });
    }
    let g = (t, n, o, s, c) => {
      let l = m(t),
        u = n * M2;
      e.tube(
        [
          { p: [l.x, l.y, l.z], rx: c },
          { p: [l.x + o * u * 0.35, l.y + u * 0.42, l.z + s * u * 0.5], rx: c * 0.78 },
          { p: [l.x + o * u * 0.4, l.y + u * 0.95, l.z + s * u * 0.42], rx: c * 0.14 },
        ],
        {
          radial: 5,
          sub: 2,
          color: ({ u: e, s: n }) => m0(m0(i, a, t * 0.5 + 0.1), a, e * 0.95).map((e) => e * (0.92 + n * 0.08)),
          bones: [r],
        },
      );
    };
    e.tube(h, { radial: 7, sub: 1, color: o, bones: [r], ref: [0, 0.4, 1] });
    let _ = c.tines.length,
      v = st === `axis` ? [0.08, 0.66] : st === `elk` ? [0.05, 0.14, 0.34, 0.55, 0.72, 0.86] : st === `muley` ? [0.12, 0.4, 0.6, 0.76, 0.88] : [0.13, 0.4, 0.57, 0.72, 0.85];
    if (st === `muley` && _ > 2) g(0.43, c.tines[1] * 0.72, 0.5 * s, 0.75, d * 0.5);
    for (let e = 0; e < _; e++)
      g(
        st !== `axis` && _ < 3 ? [0.4, 0.68][e] : v[e],
        c.tines[e],
        e === 0 ? -0.15 * s : -0.1 * s,
        st === `axis` ? (e ? -0.5 : 0.9) : st === `elk` ? (e < 3 ? 1.5 - e * 0.25 : 0.45) : e === 0 ? 0.25 : -0.22,
        d * Z(0.72, 0.4, e / 5),
      );
    for (let n of t.extras)
      if (n.side === s) {
        let t = m(n.t),
          o = n.len * M2,
          c = Math.sin(n.a) * s,
          l = n.b,
          u = Math.cos(n.a) * 0.5;
        e.tube(
          [
            { p: [t.x, t.y, t.z], rx: d * 0.5 },
            { p: [t.x + c * o * 0.6, t.y + l * o * 0.6, t.z + u * o * 0.6], rx: d * 0.36 },
            { p: [t.x + c * o * 0.9, t.y + l * o + o * 0.25, t.z + u * o * 0.8], rx: d * 0.08 },
          ],
          { radial: 5, sub: 2, color: ({ u: e }) => m0(i, a, 0.25 + e * 0.75), bones: [r] },
        );
      }
  }
}
var _2 = { fl: 7, fr: 10, bl: 13, br: 16 },
  v2 = class {
    constructor(e) {
      ((this.g = e), (this.plan = f2[gv[e.species].plan]));
      let t = this.plan,
        n = e,
        r = p2(n),
        i = new p0(),
        a = 1 + n.shade,
        o = (e, i) => (o) => t.paint(e, { ...o, ...i, inner: i?.side ? X(-o.c * i.side) : 0 }, r, n).map((e) => X(e * a, 0, 1)),
        s = 1 + (n.sex === `m` && t.rut ? X((n.age - 1) / 4) : 0) * 0.34,
        c = n.build * (n.sex === `m` ? 1.04 : 0.96),
        n0age = n.age,
        B0 = t.bird || n.species === `rabbit`;
      i.tube(
        t.body.map(([e, t, n, r, i]) => {
          let kd = n0age < 1 && !B0 ? 1 - n0age : 0,
            od = B0 ? 0 : X((n0age - 7) / 5),
            a = i > 1.2 && i < 2.9 ? s : i >= 2.9 ? 1 + kd * 0.24 : c * (1 - kd * 0.14);
          i > 0.15 && i < 0.95 && ((r *= 1 + od * 0.05), (t -= od * r * 0.08));
          return { p: [0, t, e], rx: n * a, ry: r * a, b: i };
        }),
        { radial: t.radial, sub: 2, color: o(`body`), bones: [0, 1, 2, 3] },
      );
      for (let e of [1, -1]) {
        for (let [n, a] of [
          [`f`, t.front],
          [`b`, t.back],
        ])
          if (a) {
            let s = t.legX * e,
              c = _2[n + (e > 0 ? `l` : `r`)],
              l = (e, t, n) => Z(e, t, n),
              { hip: u, knee: d, foot: f, ru: p, rl: m, hoof: h } = a,
              g = (e, t, n, r, i) => ({ p: [s, e, t], rx: n, ry: r, b: i });
            if (
              (i.tube(
                [
                  g(u[0] + p * 0.6, u[1], p * 0.75, p * 1.3, 0),
                  g(u[0] - p * 0.4, u[1], p, p * 1.55, 0),
                  g(l(u[0], d[0], 0.6), l(u[1], d[1], 0.6), Z(p, m, 0.55), Z(p, m, 0.45) * 1.25, 0.1),
                  g(d[0], d[1], m * 1.3, m * 1.55, 0.5),
                  g(l(d[0], f[0], 0.25), l(d[1], f[1], 0.25), m, m * 1.15, 1),
                  g(l(d[0], f[0], 0.8), l(d[1], f[1], 0.8), m * 0.92, m * 1.05, 1),
                  g(f[0], f[1], m * 1.15, m * 1.3, 1.5),
                  g(f[0] * 0.5, f[1] + h * 0.5, h * 0.95, h * 1.15, 2),
                  g(0, f[1] + h * 0.7, h, h * 1.35, 2),
                ],
                { radial: 7, sub: 1, color: o(`leg`, { side: e }), bones: [c, c + 1, c + 2], ref: [1, 0, 0] },
              ),
              t.bird)
            )
              for (let e of [-0.5, 0, 0.5, 3.14])
                i.tube(
                  [
                    { p: [s, 0.012, f[1]], rx: 0.01 * (t.toe || 1) },
                    { p: [s + Math.sin(e) * 0.08 * (t.toe || 1), 0.006, f[1] + Math.cos(e) * (e > 3 ? 0.04 : 0.08) * (t.toe || 1)], rx: 0.005 },
                  ],
                  { radial: 4, sub: 1, color: () => r.leg, bones: [c + 2] },
                );
          }
        if (t.ear) {
          let { base: n, tip: r, w: a } = t.ear,
            s = (t) => [Z(n[0], r[0], t) * e, Z(n[1], r[1], t), Z(n[2], r[2], t)];
          i.tube(
            [
              [0, 0.45],
              [0.3, 1],
              [0.65, 0.8],
              [1, 0.08],
            ].map(([e, t]) => ({ p: s(e), rx: a * t * 0.32, ry: a * t })),
            { radial: 7, sub: 2, color: o(`ear`, { side: e }), bones: [e > 0 ? 5 : 6], ref: [0, 0.2, 1].map((e, t) => e) },
          );
        }
        let [n, a, s, c] = t.eye;
        (i.ball([n * e, a, s], c, [0.06, 0.045, 0.035], 3),
          i.ball([(n + c * 0.55) * e, a + c * 0.4, s + c * 0.3], c * 0.32, [0.95, 0.95, 0.9], 3));
      }
      if (t.wing)
        for (let e of [1, -1])
          i.tube(
            t.wing.map(([t, n, r, i, a]) => ({ p: [t * e, n, r], rx: i, ry: a })),
            { radial: 8, sub: 3, color: o(`wing`), bones: [e > 0 ? 5 : 6] },
          );
      if (t.bird && !t.wing) {
        for (let e of [1, -1])
          i.tube(
            [
              { p: [0.135 * e, 0.62, 0.16], rx: 0.012, ry: 0.05 },
              { p: [0.155 * e, 0.59, 0], rx: 0.02, ry: 0.105 },
              { p: [0.14 * e, 0.56, -0.16], rx: 0.016, ry: 0.1 },
              { p: [0.1 * e, 0.54, -0.34], rx: 0.006, ry: 0.035 },
            ],
            { radial: 8, sub: 3, color: o(`wing`), bones: [e > 0 ? 5 : 6] },
          );
        let e = t.tail[0],
          a = n.sex === `m` ? 0.4 : 0.3;
        for (let o = 0; o < 15; o++) {
          let s = (o / 14 - 0.5) * 2.7,
            c = new cu(1, 1, 1, 12),
            l = c.attributes.position,
            u = [];
          for (let e = 0; e < l.count; e++) {
            let i = l.getY(e) + 0.5,
              c = l.getX(e) * 0.05 * (1 + i) * (i > 0.97 ? 0.7 : 1);
            (l.setXYZ(e, c * Math.cos(s) + i * a * Math.sin(s), i * a * Math.cos(s) - c * Math.sin(s) * 1, (o % 3) * -0.002),
              u.push(t.paint(`fan`, { v: i }, r, n)));
          }
          c.translate(...e);
          let d = 0,
            f = c.clone();
          (i.geo(c, () => u[d++], 4), (d = 0), f.index.array.reverse(), i.geo(f, () => u[d++], 4));
        }
        if (n.beard) {
          let e = n.beard * m2;
          (i.tube(
            [
              { p: [0, 0.56, 0.235], rx: 0.012 },
              { p: [0, 0.56 - e * 0.5, 0.27], rx: 0.01 },
              { p: [0, 0.56 - e, 0.265], rx: 0.004 },
            ],
            { radial: 5, sub: 2, color: o(`beard`), bones: [1] },
          ),
            i.tube(
              [
                { p: [0, 0.965, 0.385], rx: 0.008 },
                { p: [0, 0.91, 0.395], rx: 0.009 },
                { p: [0, 0.87, 0.385], rx: 0.004 },
              ],
              { radial: 5, sub: 1, color: () => r.face, bones: [3] },
            ));
        }
      } else
        t.tail &&
          i.tube(
            t.tail.map((e, n) => ({ p: e, rx: t.tailW[n], ry: t.tailH ? t.tailH[n] : t.tailW[n] * (t.bushy ? 1 : 0.45), b: 0 })),
            { radial: 7, sub: 3, color: o(`tail`), bones: [4] },
          );
      if (t.mane)
        for (let e = 0; e < 16; e++) {
          let t = e / 15,
            n = Z(-0.3, 0.6, t),
            a = Z(0.83, 0.9, Math.sin(t * 3)) + (t > 0.85 ? -0.05 : 0);
          i.tube(
            [
              { p: [0, a - 0.03, n], rx: 0.012, ry: 0.03 },
              { p: [0, a + 0.055 * Math.sin(t * 3.1 + 0.1), n - 0.045], rx: 0.003, ry: 0.01 },
            ],
            { radial: 4, sub: 1, color: () => r.top.map((e) => e * 0.6), bones: [t > 0.7 ? 2 : +(t > 0.35)] },
          );
        }
      velvetOn = !!n.velvet;
      if ((n.rack && g2(i, n.rack, [0, 1.325, 0.845], 3, t.big), n.horn > 1 && (t.horns || hornTubes)(i, n, t.big || 1), t.extras?.(i, n, t, r), t.extra?.(i, n, r), n.band && legBand(i, t), n.tusk > 0.5))
        for (let e of [1, -1]) {
          let t = n.tusk * m2 * 1.3;
          i.tube(
            [
              { p: [0.05 * e, 0.48, 0.92], rx: 0.011 },
              { p: [(0.065 + t * 0.3) * e, 0.48 + t * 0.45, 0.935], rx: 0.009 },
              { p: [(0.06 + t * 0.25) * e, 0.48 + t, 0.9], rx: 0.002 },
            ],
            { radial: 5, sub: 2, color: () => [0.9, 0.86, 0.74], bones: [3] },
          );
        }
      let l = (this.rest = []),
        u = (e, t) => {
          l[e] = t;
        };
      (t.joints.forEach((e, t) => u(t, e)), u(4, t.tail[0]));
      for (let [e, n] of [
        [5, 1],
        [6, -1],
      ])
        { let r = t.bird ? t.shoulder || [0.13, 0.62, 0.14] : t.ear ? t.ear.base : [0.06, t.joints[3][1], t.joints[3][2]]; u(e, [r[0] * n, r[1], r[2]]); }
      for (let [e, n] of Object.entries(_2)) {
        let r = (e[0] === `f` && t.front) || t.back,
          i = e[1] === `l` ? 1 : -1;
        (u(n, [t.legX * i, ...r.hip]), u(n + 1, [t.legX * i, ...r.knee]), u(n + 2, [t.legX * i, ...r.foot]));
      }
      let d = [-1, 0, 1, 2, 0, t.bird ? 1 : 3, t.bird ? 1 : 3, 1, 7, 8, 1, 10, 11, 0, 13, 14, 0, 16, 17],
        f = (this.b = l.map(() => new Ts()));
      (f.forEach((e, t) => {
        let n = d[t];
        n < 0 ? e.position.set(...l[t]) : (e.position.set(l[t][0] - l[n][0], l[t][1] - l[n][1], l[t][2] - l[n][2]), f[n].add(e));
      }),
        t.bird && (f[5].rotation.order = f[6].rotation.order = `ZYX`));
      let p = (this.mesh = new ws(seaCoat(i.build(), n), coatMat(n)));
      (p.add(f[0]),
        p.updateMatrixWorld(!0),
        p.bind(new nc(f)),
        (p.castShadow = !0),
        (p.receiveShadow = !0),
        (p.frustumCulled = !0),
        p.geometry.computeBoundingSphere(),
        (p.boundingSphere = new oo(new U(0, t.height * 0.6, 0.1), Math.max(t.height * 1.6, (t.reach || 0) * 1.4))),
        (this.group = new ci()),
        this.group.add(p),
        (this.scale = n.size * (t.big || 1)),
        this.group.scale.setScalar(this.scale),
        (this.phase = new n0(n.seed).next()),
        (this.t = this.phase * 50),
        (this.p = { graze: 0, alert: 0, bed: 0, dead: 0, yaw: 0, strut: 0, fly: 0, gal: 0, amp: 0, pitch: 0, flag: 0, turn: 0, drink: 0 }),
        (this.baseY = l[0][1]),
        (this.side = this.phase > 0.5 ? 1 : -1),
        (this.earT = [0, 0]));
    }
    animate(e, t) {
      let n = this.plan,
        r = this.p,
        i = this.b,
        a = gv[this.g.species];
      this.t += e;
      let o = this.t,
        s = (t, n, i = 5) => (r[t] = o0(r[t], n, i, e));
      (s(`graze`, t.graze || 0, 3.2),
        s(`alert`, t.alert || 0, 6),
        s(`bed`, t.bed || 0, 2.2),
        s(`strut`, t.strut || 0, 2.5),
        s(`fly`, t.fly || 0, 7),
        s(`yaw`, X(t.look || 0, -1.3, 1.3), 4.5),
        s(`pitch`, t.pitch || 0, 6),
        s(`flag`, t.flag || 0, 8),
        s(`turn`, X((t.turn || 0) * 0.5, -1, 1), 5),
        s(`drink`, t.drink || 0, 2.4),
        (r.dead = t.dead ? Math.min(1, r.dead + e * 1.7) : 0));
      let c = r.dead * r.dead * (3 - 2 * r.dead),
        l = 1 - c,
        u = t.speed / this.scale;
      s(`gal`, +(a.gait !== `crawl` && u > (a.gait === `hop` ? 0.05 : a.trot * 0.9 + a.run * 0.25) && !n.bird), 6);
      let d = this.baseY,
        f = n.bird ? d * 1.5 : Z(d * Z(1.25, 2.1, X(u / a.trot)), d * (a.gait === `bound` ? 5.2 : 3.9), r.gal);
      ((this.phase = (this.phase + (u * e) / f) % 1), s(`amp`, X(u / (a.walk * 0.8)), 7));
      let p = this.phase,
        m = r.gal,
        h = r.amp * l,
        g = 6.28318,
        _ = Math.sin,
        v = m * h,
        y = _(o * 1.9) * 0.006,
        b = this.baseY - r.bed * (d - n.body[3][3] * 0.85) + y * l,
        x = r.pitch,
        S = 0;
      ((b += h * (1 - m) * _(p * g * 2) * d * 0.016 + v * (a.gait === `bound` ? 0.3 * (n.pronk || 1) : 0.16) * d * Math.max(0, _(p * g + 0.6))),
        (x += v * _(p * g) * (a.gait === `bound` ? 0.2 : 0.16)),
        (b -= n.tailUp ? r.graze * 0.11 * (1 - h) * l : 0),
        (b = Z(b, n.deadY ?? n.body[2][2] * 0.92, c)),
        (S = c * (n.roll ?? 1.5) * this.side),
        (x *= l),
        (i[0].position.y = b),
        i[0].rotation.set((x + (r.drink * 0.07 + (n.tailUp ? r.graze * 0.2 * (1 - h) : 0)) * l) * (1 - r.fly), 0, S - r.turn * 0.13 * h * (0.4 + m)),
        i[1].rotation.set(v * -_(p * g + 0.5) * 0.17 - r.strut * 0.12, 0, 0));
      let C = X((u - a.walk * 1.6) / a.trot),
        w = { fl: Z(Z(0.25, 0.5, C), 0.02, m), fr: Z(Z(0.75, 0, C), 0.1, m), bl: Z(0, 0.5, m), br: Z(0.5, 0.58, m) };
      n.bird && ((w.bl = 0), (w.br = 0.5));
      let T = (n.bird ? 0.52 : Z(0.36, 0.78, m)) * h,
        E = Z(0.62, 0.36, m);
      for (let e of [`fl`, `fr`, `bl`, `br`]) {
        let t = _2[e],
          a = e[0] === `f`,
          o = (p + w[e]) % 1,
          s,
          l = 0;
        if (o < E) s = Z(-1, 1, o / E);
        else {
          let e = (o - E) / (1 - E);
          ((s = Z(1, -1, e * e * (3 - 2 * e))), (l = _(e * Math.PI)));
        }
        let u = e[1] === `l` ? 1 : -1,
          d = s * T - l * T * 0.35,
          f = l * (a ? 1.25 : 0.95) * X(T * 2.2),
          m = -l * 0.3 + (n.bird ? -d * 0.6 : 0);
        ((d = Z(d, a ? -1.15 : -1.05, r.bed)),
          (f = Z(f, a ? 2.5 : 2.2, r.bed)),
          (m = Z(m, 0.4, r.bed)),
          n.bird && ((d = Z(d, 1, r.fly)), (f = Z(f, 0.5, r.fly)), (d = Z(d, -0.9, r.bed)), (f = Z(f, 1.7, r.bed))),
          (d = Z(d, (a ? -0.3 : 0.25) + u * 0.16, c)),
          (f = Z(f, 0.35, c)),
          a && n.tailUp && ((d = Z(d, -0.85, r.graze * (1 - h) * l)), (f = Z(f, 2.15, r.graze * (1 - h) * l))),
          i[t].rotation.set(d - (a ? r.drink * 0.16 * l : 0), 0, c * -u * 0.1 + (a ? u * r.drink * 0.17 * l : 0)),
          (i[t + 1].rotation.x = f),
          (i[t + 2].rotation.x = m));
      }
      let D = n.graze,
        O = r.graze * l,
        ee = O * _(o * 7) * 0.03,
        k = h * (1 - m) * _(p * g * 2 + 0.6) * 0.045 * (n.bird ? 3 : 1),
        A = v * 0.42 + C * h * 0.12 * (1 - m);
      if (
        (i[2].rotation.set(
          O * D[0] * 0.62 + k + A - r.alert * 0.12 * (1 - O) - x * 0.5 + r.bed * -0.08 - r.strut * 0.5,
          (r.yaw * 0.55 * (1 - O * 0.7) + r.turn * 0.3 * h) * l,
          -c * this.side * (this.g.rack ? 0.36 : 0.12),
        ),
        i[3].rotation.set(
          O * D[0] * 0.38 - D[1] * O * 0.4 - A * 0.75 - k * 0.8 + ee + r.strut * 0.62 + c * -0.2,
          r.yaw * 0.5 * l * (1 - O * 0.7),
          _(o * 0.6) * 0.03 * l,
        ),
        (i[2].rotation.x += c * 0.35),
        n.flyNeck && ((i[2].rotation.x += r.fly * n.flyNeck[0]), (i[3].rotation.x += r.fly * n.flyNeck[1])),
        n.wing)
      ) {
        i[4].rotation.set(-r.fly * 0.15, _(o * 13) * 0.25 * +(_(o * 0.7 + this.side) > 0.85) * l, 0);
        let e = _(o * n.flap) * 0.8 * (t.glide ? 0.25 : 1);
        for (let [t, n] of [
          [5, 1],
          [6, -1],
        ])
          i[t].rotation.set(0, -n * 1.45 * r.fly, n * r.fly * e);
        for (let e of [5, 6]) i[e].scale.setScalar(1 + r.fly * (n.span - 1));
      } else if (n.bird) {
        ((i[4].rotation.x = Z(-1.42, -0.12, r.strut) + r.fly * 0.1), (i[4].scale.x = Z(0.22, 1, Math.max(r.strut, r.fly * 0.7))));
        let e = _(o * 26) * 0.75;
        for (let [t, n] of [
          [5, 1],
          [6, -1],
        ])
          i[t].rotation.set(0, -n * 1.5 * r.fly, n * (r.fly * e - r.strut * 0.25 + r.strut * 0));
        for (let e of [5, 6]) i[e].scale.setScalar(1 + r.fly * 0.7);
      } else {
        (i[4].rotation.set(
          (n.tailUp ? -2.75 : a.gait === `bound` ? -2.3 : -0.9) * r.flag * l - (1 - l) * 0.3,
          n.tailH ? _(o * 2.4 + this.phase * 9) * (0.08 + h * 0.3) * l : 0,
          _(o * 9) * 0.35 * r.flag + (_(o * 11) > 0.9 ? 0.2 : 0) * (1 - r.flag),
        ),
          a.track === `paw` && (i[4].rotation.x += -0.35 * m));
        for (let t = 0; t < 2; t++) {
          (Math.random() < e * 0.5 && (this.earT[t] = 0.5), (this.earT[t] = Math.max(0, this.earT[t] - e * 2.5)));
          let n = t ? -1 : 1;
          i[5 + t].rotation.set(-m * 0.9 + this.earT[t] * 0.5, n * (-0.35 * r.alert + this.earT[t] * 0.6), n * r.alert * 0.22);
        }
      }
    }
    zones() {
      this.group.updateWorldMatrix(!0, !0);
      let e = (this._z ||= this.plan.zones.map((e) => ({ zone: e[0], c: new U(), r: e[5] * this.scale })));
      return (
        this.plan.zones.forEach((t, n) => {
          let r = this.rest[t[1]];
          e[n].c.set(t[2] - r[0], t[3] - r[1], t[4] - r[2]).applyMatrix4(this.b[t[1]].matrixWorld);
        }),
        e
      );
    }
    dispose() {
      (this.mesh.geometry.dispose(), this.mesh.skeleton.dispose(), this.group.removeFromParent());
    }
  },
  y2 = 1,
  b2 = new U(0, 1, 0),
  x2 = new U(),
  S2 = new pn(),
  C2 = class {
    constructor(e, t, n, r, i) {
      ((this.w = e),
        (this.g = t),
        (this.S = gv[t.species]),
        (this.herd = n),
        (this.id = y2++),
        (this.r = new n0(t.seed + 99)),
        (this.body = new v2(t)),
        (this.pos = new U(r, e.terrain.heightAt(r, i), i)),
        (this.yaw = this.r.range(0, 6.28)),
        (this.speed = 0),
        (this.want = 0),
        (this.alt = 0),
        (this.sub = 0),
        (this.draft = (this.body.plan.draft || 0) * this.body.scale),
        e.scene.add(this.body.group));
      let a = Q(1, 7, t.age);
      ((this.wary = X(0.82 + a * 0.42 + this.r.normal(0, 0.12) + (t.legend ? 0.25 : 0), 0.6, 1.6)),
        (this.bold = X(this.S.nerve + this.r.normal(0, 0.15), 0.1, 0.95)),
        (this.curious = X(this.S.curiosity + this.r.normal(0, 0.18), 0.02, 1)),
        (this.state = `idle`),
        (this.timer = this.r.range(0, 4)),
        (this.susp = 0),
        (this.sense = null),
        (this.hp = this.S.toughness * t.size),
        (this.bleed = 0),
        (this.step = 0),
        (this.slot = [this.r.range(-5, 5), this.r.range(-5, 5)]),
        (this.tick = this.r.range(0, 0.3)),
        (this.target = null),
        (this.spot = 0),
        (this.tagged = 0),
        (this.pose = { speed: 0 }),
        (this.look = 0),
        (this.lookT = 0),
        (this.sound = this.r.range(5, 60)));
    }
    get dead() {
      return this.state === `dead`;
    }
    get midY() {
      return this.pos.y + this.body.plan.height * this.body.scale * 0.5;
    }
    get eyeY() {
      return this.pos.y + this.body.plan.height * this.body.scale * (this.pose.bed ? 0.55 : 0.92);
    }
    go(e, t = 0) {
      ((this.state = e), (this.timer = t));
    }
    perceive(e) {
      let t = this.w.player,
        n = this.S.senses,
        r = this.w.sky,
        i = t.pos.x - this.pos.x,
        a = t.pos.z - this.pos.z,
        o = Math.hypot(i, a) || 0.01;
      if (((this.dist = o), !t.active)) return;
      let s = 0,
        c = null;
      if (n.smell) {
        let e = (-i * r.windX - a * r.windZ) / o,
          l = n.smell * t.mod.smell * (t.guided ? 0.5 : 1) * X(0.55 + r.wind * 0.16, 0.5, 1.25) * (1 - r.w.rain * 0.45);
        if (e > 0.8 && o < l) {
          let t = Q(0.8, 0.97, e) * (1 - o / l);
          t > 0.04 && ((s += t * 1.5 + 0.08), (c = `smell`));
        }
        o < 7 && ((s += 0.5), (c = `smell`));
      }
      let l = n.sight * t.visible * (t.guided ? 0.82 : 1) * t.mod.sight * Z(0.5, 1, r.daylight) * Z(0.5, 1, X(r.w.fog + 0.25));
      if (o < l && Math.abs(s0(this.yaw + this.look * 0.8, Math.atan2(i, a))) < n.fov * (this.pose.graze > 0.5 ? 0.75 : 1)) {
        let e = this.w.veg.sightBlock(this.pos.x, this.eyeY, this.pos.z, t.pos.x, t.eyeY - 0.25, t.pos.z);
        if (e < 1) {
          let n =
            (1 - o / l) ** 1.6 *
            (1 - e) *
            (t.speed > 0.3 ? Z(0.55, 1.6, X(t.speed / 2.5)) : 0.2) *
            (this.pose.graze > 0.5 ? 0.5 : 1);
          n > 0.01 && ((s += n * 1.45), n > 0.12 && (c = `sight`));
        }
      }
      let u = t.noise * (n.hearing / 70) * r.w.hear;
      (o < u && ((s += (1 - o / u) * 0.75), (c ||= `sound`)),
        t.stance === `blind` && (s *= t.blind?.hide ?? 0.3),
        (s *= this.wary * (t.ride && this.S.africa ? 0.62 : 1)),
        (this.why = c || this.why));
      let d = this.state === `investigate` ? 0.5 : 1;
      this.susp = s > 0.02 ? Math.min(1.4, this.susp + s * d * e) : Math.max(0, this.susp - e * (0.075 + this.bold * 0.05));
    }
    hear(e, t, n, r) {
      let i = Math.hypot(e - this.pos.x, t - this.pos.z),
        a = n * this.w.sky.w.hear;
      i > a ||
        this.dead ||
        (r && i < a * Z(0.75, 0.45, this.bold)
          ? this.flee(e, t, `shot`)
          : ((this.susp = Math.max(this.susp, 0.62)),
            (this.look = s0(this.yaw, Math.atan2(e - this.pos.x, t - this.pos.z))),
            this.state !== `flee` && this.state !== `wounded` && this.go(`alert`, this.r.range(4, 9))));
    }
    flee(e, t, n = `player`) {
      if (this.dead || this.state === `wounded`) return;
      let r = this.state,
        i = Math.atan2(this.pos.x - e, this.pos.z - t) + this.r.range(-0.55, 0.55),
        a = this.r.range(120, 210),
        o = this.w.terrain.bound - 6,
        s = this.pos.x + Math.sin(i) * a,
        c = this.pos.z + Math.cos(i) * a;
      for (let e = 0; e < 6 && (Math.abs(s) > o || Math.abs(c) > o); e++)
        ((i += (e % 2 ? 1 : -1) * (e + 1) * 0.5), (s = this.pos.x + Math.sin(i) * a), (c = this.pos.z + Math.cos(i) * a));
      if (((this.target = [X(s, -o, o), X(c, -o, o)]), this.go(`flee`, this.r.range(9, 15)), (this.susp = 1.2), this.S.swim && this.escape(e, t), r !== `flee`)) {
        (n !== `shot` && n !== `herd` && this.w.onSpook?.(this, n),
          (this.S.noise === `snort` || this.S.noise === `growl` || this.S.noise === `bark` || this.S.swim) && this.w.voice(this, this.S.noise),
          this.S.bird && !this.S.waterfowl && this.r.chance(0.65) && (this.flyT = this.r.range(3.5, 6)));
        for (let n of this.herd.members)
          if (n !== this && !n.dead && n.state !== `flee`) {
            let r = n.pos.distanceTo(this.pos);
            r < 45 && (n.delayFlee = [e, t, r * 0.012 + n.r.range(0.05, 0.7)]);
          }
        this.herd.goal = null;
      }
    }
    call(e, t, n, r) {
      let i = this.S.calls[e];
      if (this.dead || this.state === `flee` || this.state === `wounded`) return !1;
      if (this.state === `investigate` && this.calledAt === this.w.time) return !0;
      let a = Math.hypot(t - this.pos.x, n - this.pos.z),
        o = r * this.w.sky.w.hear;
      if (a > o) return !1;
      let s = this.g.sex === `m`;
      if (e === `rattle` && f2[this.S.plan].rut && (!s || this.g.age < 2.5)) return (a < 60 && this.flee(t, n, `herd`), !1);
      if (!i) return !1;
      if ((this.w.callHeat || 0) > 2.2) return ((this.susp += 0.3 * this.wary), this.susp > 1 && this.flee(t, n), !1);
      let c =
        i *
        (0.45 + this.curious * 0.7) *
        ((f2[this.S.plan].rut && e !== `cowcall`) || (this.S.bird && !this.S.waterfowl) ? (s ? 1 : 0.35) : 1) *
        (this.S.waterfowl && this.w.player.blind?.decoys ? 1.4 : 1) *
        seaCall(this, e) *
        Z(1.1, 0.55, X(this.wary - 0.6)) *
        (1 - (a / o) * 0.35);
      if (!this.r.chance(c))
        return ((this.look = s0(this.yaw, Math.atan2(t - this.pos.x, n - this.pos.z))), this.go(`alert`, 3), !1);
      let l = t,
        u = n,
        d = { coyote: 16, bobcat: 14, whitetail: 22, hog: 18, turkey: 15 }[this.g.species] || this.S.stop || 20,
        f = Math.atan2(this.pos.x - t, this.pos.z - n) + this.r.range(-0.5, 0.5);
      return (
        (l += Math.sin(f) * d),
        (u += Math.cos(f) * d),
        this.S.plan === `canid` && ((l += this.w.sky.windX * 26), (u += this.w.sky.windZ * 26)),
        (this.target = [l, u]),
        (this.caller = [t, n]),
        this.go(`investigate`, 70),
        this.S.swim && this.flockIn(t, n),
        !0
      );
    }
    hit(e, t, n) {
      if (this.dead) return `dead`;
      let r = { head: 9, neck: 6, vital: 3.2, body: 0.85, gut: 0.7, leg: 0.32 }[e] * t;
      ((this.hitZones = [...(this.hitZones || []), e]), (this.hp -= r * 0.4), (this.wounded = !0));
      let i = this.S.toughness * this.g.size;
      if (e === `head` || e === `neck` || this.hp <= -i * 0.8) return this.die();
      ((this.target = null), (this.state = `idle`), this.flee(n.x, n.z, `shot`), (this.state = `wounded`));
      for (let e of this.herd.members) e !== this && !e.dead && e.pos.distanceTo(this.pos) < 60 && e.flee(n.x, n.z, `shot`);
      return (
        (this.bleed = Math.max(
          this.bleed,
          e === `vital`
            ? (i / this.r.range(2, 4.6) / Math.max(0.6, t)) * t * t
            : e === `gut`
              ? i / this.r.range(26, 44)
              : e === `body`
                ? i / this.r.range(14, 30)
                : i / this.r.range(80, 130),
        )),
        (this.blood = +i),
        e !== `vital` && (this.blood = Math.max(i * 0.35, this.hp + i * 0.2)),
        (this.timer = e === `vital` ? 30 : this.r.range(9, 16)),
        this.w.voice(this, `hurt`),
        e
      );
    }
    die() {
      return ((this.state = `dead`), (this.speed = this.want = 0), (this.flyT = 0), (this.diedAt = this.w.time), `dead`);
    }
    update(e, t) {
      let n = this.w,
        r = n.terrain,
        i = this.S,
        a = this.pose;
      if (this.gone) return;
      if (((this.timer -= e), this.dead)) {
        ((this.speed = 0),
          (this.alt = Math.max(0, this.alt - e * 9)),
          (this.pos.y = r.heightAt(this.pos.x, this.pos.z) + this.alt + swim(this, r)),
          Object.assign(a, { speed: 0, graze: 0, alert: 0, bed: 0, strut: 0, fly: 0, flag: 0, dead: !0 }),
          (this.sub = 0), (this.hidden = !1), this.place(e, t));
        return;
      }
      if (this.delayFlee && (this.delayFlee[2] -= e) <= 0) {
        let [e, t] = this.delayFlee;
        ((this.delayFlee = null), this.flee(e, t, `herd`));
      }
      if (
        !t &&
        (this.tick -= e) < 0 &&
        (this.perceive(0.25), (this.tick = 0.25), this.state !== `flee` && this.state !== `wounded` && this.state !== `charge`)
      ) {
        let e = n.player.pos;
        this.susp > 1
          ? this.flee(e.x, e.z, this.why || `sight`)
          : this.susp > 0.42 && this.state !== `alert` && this.state !== `investigate` && this.go(`alert`, this.r.range(4, 8));
      }
      let o = 0,
        s = 0,
        c = 0,
        l = 0,
        u = 0,
        d = 0,
        f = null,
        p = null,
        m = this.herd;
      switch (this.state) {
        case `idle`:
        case `feed`:
        case `drink`:
        case `rest`:
        case `travel`: {
          m.goal || m.plan();
          let t = m.goal,
            a = t.x + this.slot[0],
            d = t.z + this.slot[1],
            h = Math.hypot(a - this.pos.x, d - this.pos.z);
          if (h > (t.type === `rest` ? 2.5 : 6) && (this.state === `travel` || h > 14 || t.type !== `feed`))
            ((this.state = `travel`),
              t.type === `drink` &&
                r.waterDepth(this.pos.x, this.pos.z) > 0.02 &&
                (this.slot = [this.pos.x - t.x, this.pos.z - t.z]),
              (f = a),
              (p = d),
              (o = i.walk * (h > 40 ? 1.35 : 1) * this.g.size),
              this.pause > 0
                ? ((this.pause -= e), (o = 0), (l = 0.7))
                : this.r.chance(e * 0.05) && ((this.pause = this.r.range(1.5, 4.5)), (this.look = this.r.range(-1.1, 1.1))));
          else if (((this.state = t.type), t.type === `rest`))
            ((c = i.upright || r.waterDepth(this.pos.x, this.pos.z) > 0.03 ? 0 : 1),
              this.lookAround(e, 0.12),
              c &&
                !this.bedded &&
                !i.bird &&
                ((this.bedded = !0), n.tracks.add(`bed`, this, this.pos.x, this.pos.z, this.yaw, n.time)));
          else {
            if (this.timer < 0) {
              if (
                ((this.up = !this.up && this.r.chance(0.3 + this.wary * 0.12)),
                (this.timer = this.up ? this.r.range(1.6, 4.2) : this.r.range(3, 9)),
                this.up)
              )
                this.look = this.r.range(-1.2, 1.2);
              else if (t.type === `feed` && this.r.chance(0.7)) {
                let e = this.yaw + this.r.range(-1, 1);
                this.slot = [X(this.pos.x + Math.sin(e) * 2.4 - t.x, -9, 9), X(this.pos.z + Math.cos(e) * 2.4 - t.z, -9, 9)];
              }
            }
            let e = Math.hypot(t.x + this.slot[0] - this.pos.x, t.z + this.slot[1] - this.pos.z);
            ((s = +!this.up),
              this.up
                ? (l = 0.5)
                : e > 0.7 && t.type === `feed` && ((f = t.x + this.slot[0]), (p = t.z + this.slot[1]), (o = i.walk * 0.45)),
              i.bird &&
                !i.waterfowl &&
                !i.plain &&
                this.g.sex === `m` &&
                this.g.age > 1.5 &&
                n.sky.hour < 11 &&
                (u = +(Math.sin(n.time * 0.11 + this.id) > 0.25)) &&
                (s = 0));
          }
          t.type !== `rest` && (this.bedded = !1);
          break;
        }
        case `alert`: {
          l = 1;
          let t = n.player.pos;
          (this.susp > 0.5 && (this.look = o0(this.look, s0(this.yaw, Math.atan2(t.x - this.pos.x, t.z - this.pos.z)), 5, e)),
            Math.abs(this.look) > 1.2 && (this.yaw += X(this.look, -1, 1) * e * 1.5),
            i.noise === `snort` && this.r.chance(e * 0.25) && n.voice(this, `snort`, 0.5),
            this.timer < 0 && (this.susp > 0.42 ? (this.timer = 2) : this.go(`travel`)));
          break;
        }
        case `investigate`: {
          [f, p] = this.target;
          let t = Math.hypot(f - this.pos.x, p - this.pos.z);
          (t > 3
            ? ((o = i.plan === `cat` ? i.walk * 0.8 : t > 60 ? i.trot : i.walk * 1.4),
              i.plan === `cat` && Math.sin(n.time * 0.35 + this.id) > 0.3 && (o = 0),
              (l = 0.6),
              i.bird && !i.waterfowl && t < 45 && ((o = i.walk * 0.7), (u = +(Math.sin(n.time * 0.5) > -0.2))))
            : ((l = 1),
              (f = null),
              (this.look = s0(this.yaw, Math.atan2(this.caller[0] - this.pos.x, this.caller[1] - this.pos.z))),
              (this.yaw += X(this.look, -1, 1) * e * 0.6),
              this.timer > 18 && (this.timer = 18)),
            this.timer < 0 && (this.go(`travel`), (m.goal = null)));
          break;
        }
        case `charge`: {
          if (!this.chargeStep(e)) break;
          let t = n.player.pos;
          ((f = t.x), (p = t.z), (o = i.run), (l = 0.5));
          break;
        }
        case `flee`: {
          (([f, p] = this.target), (d = 1));
          let t = Math.hypot(f - this.pos.x, p - this.pos.z);
          ((o = this.timer > 4 ? i.run : i.trot),
            (o *= Z(0.94, 1.06, this.g.build - 0.5)),
            this.flyT > 0 && !i.waterfowl && ((this.flyT -= e), (o = 13)),
            ((t < 5 && !(i.waterfowl && this.alt > 0.5)) || this.timer < 0) && ((this.susp = 0.5), (m.goal = null), this.go(`alert`, this.r.range(5, 12))));
          break;
        }
        case `wounded`: {
          this.blood -= this.bleed * e;
          let t = X((this.blood / (i.toughness * this.g.size)) * 2, 0.15, 1);
          if (this.blood <= 0) {
            this.die();
            break;
          }
          if (this.timer > 0 && this.target)
            (([f, p] = this.target),
              (o = i.run * 0.85 * Math.max(0.35, t)),
              (d = 0.3),
              Math.hypot(f - this.pos.x, p - this.pos.z) < 5 && (this.timer = 0));
          else {
            if (
              ((c = +(this.bleed > i.toughness / 70)), (o = c ? 0 : i.walk * 0.5), (l = 0.4), this.dist < 18 && this.timer < -3)
            ) {
              this.target = null;
              let e = n.player.pos,
                t = Math.atan2(this.pos.x - e.x, this.pos.z - e.z);
              let far = this.hitZones?.includes(`gut`) ? 1.6 : 1;
              ((this.target = [this.pos.x + Math.sin(t) * 50 * far, this.pos.z + Math.cos(t) * 50 * far]), (this.timer = this.r.range(3, 6) * far));
              ((this.pushed = (this.pushed || 0) + 1), (this.laid = 0));
            }
            this.bleed < i.toughness / 70 &&
              this.timer < -25 &&
              ((this.state = `flee`), (this.target = [this.pos.x * 0.5, this.pos.z * 0.5]), (this.timer = 8));
          }
          (this.dripT = (this.dripT || 0) - e) < 0 &&
            ((this.dripT = o > 2 ? 0.22 * dripGap(this) : 1.4),
            o > 0.1 ? dripBlood(this) : (this.laid || dripBlood(this, !0), (this.laid = 1)));
        }
      }
      i.swim && (o = this.wetStep(e, f, p, o));
      if (f !== null && o > 0) {
        let t = Math.atan2(f - this.pos.x, p - this.pos.z),
          i = Math.sin(t),
          a = Math.cos(t),
          s = 3 + this.speed * 0.55,
          c = this.pos.x + Math.sin(this.yaw) * s,
          l = this.pos.z + Math.cos(this.yaw) * s;
        (this.alt < 1 &&
          (this.steer(i, a, s),
          (i += this.sx),
          (a += this.sz),
          !(this.loose > 0) &&
            this.state !== `flee` &&
            this.state !== `wounded` &&
            m.goal?.type !== `drink` &&
            this.skirt(i, a, s) &&
            ((i = this.sx), (a = this.sz))),
          (t = Math.atan2(i, a)));
        let u = Z(2.2, 3.6, X(this.speed / 8)),
          d = s0(this.yaw, t);
        ((this.yaw += X(d, -u * e, u * e)),
          Math.abs(d) > 1.2 && o < 4 && (o *= 0.4),
          this.state === `travel` && (this.look *= Math.exp(-e)));
      }
      this.speed = o0(this.speed, o, o > this.speed ? 2.6 : 3.4, e);
      let h = r.waterDepth(this.pos.x, this.pos.z),
        g = this.alt > 0.5 || (i.swim && h > this.draft) ? 1 : 1 - X(h * 0.5, 0, 0.5),
        _ = r.bound;
      let wasX = this.pos.x,
        wasZ = this.pos.z;
      ((this.pos.x = X(this.pos.x + Math.sin(this.yaw) * this.speed * g * e, -_, _)),
        (this.pos.z = X(this.pos.z + Math.cos(this.yaw) * this.speed * g * e, -_, _)),
        this.alt < 0.5 && n.veg.collide(this.pos, 0.25 * this.g.size),
        n.fences.length && this.alt < 0.5 && n.holdAnimal(this, wasX, wasZ));
      let v = +(this.flyT > 0);
      if (
        ((this.alt = v ? Math.min(this.ceil || 7.5, this.alt + e * (i.waterfowl ? 5 : 4.2)) : Math.max(0, this.alt - e * (i.waterfowl ? 2.6 : 3.6))),
        (this.pos.y =
          r.heightAt(this.pos.x, this.pos.z) +
          swim(this, r) +
          this.alt),
        this.alt < 0.1)
      ) {
        this.step += this.speed * e;
        let t = this.speed > 5 ? 1.5 : 0.62 * this.g.size + 0.12;
        if (this.step > t) {
          ((this.step = 0), (this.foot = !this.foot));
          let e = (this.foot ? 1 : -1) * 0.09 * this.g.size;
          (h < 0.05 &&
            n.tracks.add(
              `print`,
              this,
              this.pos.x + Math.cos(this.yaw) * e,
              this.pos.z - Math.sin(this.yaw) * e,
              this.yaw + this.r.range(-0.1, 0.1),
              n.time,
            ),
            this.r.chance(0.008) && n.tracks.add(`dropping`, this, this.pos.x, this.pos.z, this.yaw, n.time));
        }
      }
      (!t &&
        (this.sound -= e) < 0 &&
        ((this.sound = this.r.range(22, 90)),
        i.noise &&
          i.noise !== `snort` &&
          i.noise !== `growl` &&
          i.noise !== `bark` &&
          (i.noise !== `yip` || n.sky.daylight < 0.6) &&
          (!i.vocal || i.vocal(n.sky, this)) &&
          (i.noise !== `gobble` || (this.g.sex === `m` && n.sky.hour < 12)) &&
          (i.noise !== `bugle` || (this.g.sex === `m` && this.g.age > 2 && n.sky.w.activity > 0.5 && (n.sky.hour < 10.5 || n.sky.hour > 16))) &&
          this.state !== `flee` &&
          n.voice(this, i.noise)),
        Object.assign(a, {
          speed: this.alt > 0.3 ? 0 : i.swim && h > this.draft ? this.speed * 0.5 : this.speed,
          graze: i.waterfowl && h > this.draft ? s * 0.55 : s,
          bed: i.swim && h > this.draft ? 0 : c,
          glide: i.waterfowl && !v,
          alert: l,
          strut: u,
          flag: d,
          fly: +(this.alt > 0.3),
          look: s ? 0 : this.look,
          drink: +(this.state === `drink` && s > 0.5),
          dead: !1,
        }),
        this.place(e, t));
    }
    // Deep water between here and there: follow the shore, always the same way round. Once in it, go straight across
    skirt(dx, dz, reach) {
      let T = this.w.terrain, wade = this.S.wade || 0.5, x = this.pos.x, z = this.pos.z, to = Math.atan2(dx, dz), wet = (k) => T.waterDepth(x + Math.sin(k) * reach, z + Math.cos(k) * reach) > wade;
      if (!wet(to) || T.waterDepth(x, z) > wade * 0.7) return !1;
      this.shore ||= this.id % 2 ? 1 : -1;
      for (let o of [0.5, 1, 1.5, 2])
        for (let k of [this.shore, -this.shore])
          if (!wet(to + o * k)) return ((this.shore = k), (this.sx = Math.sin(to + o * k)), (this.sz = Math.cos(to + o * k)), !0);
      return !1;
    }
    // Go around the nearest thing that is really in the way, on whichever side is shorter
    steer(dx, dz, reach) {
      let near = 1e9, x = this.pos.x, z = this.pos.z, fat = 0.3 + 0.28 * this.g.size;
      this.sx = this.sz = 0;
      this.loose > 0 ||
        this.w.veg.near(x + dx * reach * 0.5, z + dz * reach * 0.5, reach * 0.5 + 2, (e) => {
          if (!e.r) return;
          let ex = e.x - x, ez = e.z - z, ahead = ex * dx + ez * dz, room = e.r + fat;
          if (ahead < -0.2 || ahead > reach + e.r || ahead - e.r > near) return;
          let side = ex * dz - ez * dx;
          if (Math.abs(side) >= room) return;
          near = ahead - e.r;
          let k = (Math.abs(side) < 0.12 ? (this.id % 2 ? 1 : -1) : Math.sign(side)) * (0.35 + 1.5 * (1 - X(near / reach)));
          ((this.sx = -dz * k), (this.sz = dx * k));
        });
    }
    lookAround(e, t) {
      this.r.chance(e * t) && (this.look = this.r.range(-1, 1));
    }
    place(e, t) {
      if (t) return;
      let n = this.body.group;
      if ((n.position.copy(this.pos), this.dead)) {
        let e = this.floating ? b2 : this.w.terrain.normalAt(this.pos.x, this.pos.z);
        n.quaternion.setFromUnitVectors(b2, x2.set(e.x, e.y, e.z)).multiply(S2.setFromAxisAngle(b2, this.yaw));
      } else n.rotation.set(0, this.yaw, 0);
      if (((n.visible = !this.hidden && this.w.camera.position.distanceTo(this.pos) < 420), !n.visible)) return;
      let r = 0.5,
        i = this.w.terrain,
        a = Math.sin(this.yaw) * r,
        o = Math.cos(this.yaw) * r;
      ((this.pose.pitch =
        this.alt > 0.3
          ? 0
          : -Math.atan2(i.heightAt(this.pos.x + a, this.pos.z + o) - i.heightAt(this.pos.x - a, this.pos.z - o), 2 * r) * 0.8),
        (this.pose.turn = e > 0 ? X(s0(this.lastYaw ?? this.yaw, this.yaw) / e, -3, 3) : 0),
        (this.lastYaw = this.yaw),
        this.speed > 4.5 && !this.dead && this.alt < 0.3 && ((this.dustT = (this.dustT || 0) - e) < 0) && ((this.dustT = 0.13), kickDust(this.w, this.pos, this.speed, Math.max(0.5, this.body.scale * 0.8))),
        this.body.animate(e, this.pose));
    }
    remove() {
      ((this.gone = !0), this.body.dispose());
    }
  },
  w2 = class {
    constructor(e, t, n, r) {
      ((this.w = e),
        (this.species = t),
        (this.S = gv[t]),
        (this.members = []),
        (this.x = n),
        (this.z = r),
        (this.r = new n0((n * 13 + r * 7 + 5e3) | 0)),
        (this.goal = null),
        (this.until = 0));
    }
    center() {
      let e = this.members.filter((e) => !e.dead && !e.gone);
      return e.length ? [e.reduce((e, t) => e + t.pos.x, 0) / e.length, e.reduce((e, t) => e + t.pos.z, 0) / e.length] : null;
    }
    update(e) {
      this.goal && e > this.until && (this.goal = null);
    }
    plan() {
      if (this.S.swim) return this.wetPlan();
      let e = this.w,
        t = this.r,
        n = this.S,
        r = e.sky,
        i = n.activity[Math.floor(r.hour) % 24] * r.w.activity,
        a = this.center() || [this.x, this.z],
        o = e.terrain,
        s = o.bound - 10,
        c = `rest`;
      t.chance(i) &&
        (c = t.weighted([
          [`feed`, 3],
          [`drink`, n.water * 1.5],
          [`roam`, 0.9],
        ]));
      let l = null;
      if (c === `feed` && t.chance(n.feeder * 0.5)) {
        let n = [...e.props.list.filter((e) => e.type === `feeder`), ...(o.region.plots || [])]
          .sort((e, t) => Math.hypot(e.x - a[0], e.z - a[1]) - Math.hypot(t.x - a[0], t.z - a[1]))[+!t.chance(0.75)];
        n && (l = [n.x + t.range(-4, 4), n.z + t.range(-4, 4)]);
      }
      if (c === `drink`) {
        let e = o.flood !== null ? o.shallow : o.ponds.map((e) => {
            let n = t.range(0, 6.28);
            return [e.x + Math.sin(n) * e.r * 1.02, e.z + Math.cos(n) * e.r * 1.02];
          }),
          n = X(a[0] + t.range(-40, 40), -s, s);
        (o.flood !== null && (e = e.filter((e) => Math.hypot(e[0] - a[0], e[1] - a[1]) < 130)), o.flood === null && !o.region.creek.dry && Math.abs(o.creekZ(n)) < s && e.push([n, o.creekZ(n) + (a[1] > o.creekZ(n) ? 5.5 : -5.5)]),
          e.push(...w3trough(this.w)),
          e.sort((e, t) => Math.hypot(e[0] - a[0], e[1] - a[1]) - Math.hypot(t[0] - a[0], t[1] - a[1])),
          (l = e[0] || null));
      }
      if (!l) {
        let e = -1;
        for (let r = 0; r < 14; r++) {
          let r = t.range(0, 6.28),
            i = t.range(25, c === `roam` ? 170 : 95),
            u = X(a[0] + Math.sin(r) * i, -s, s),
            d = X(a[1] + Math.cos(r) * i, -s, s);
          if (o.waterDepth(u, d) > 0) continue;
          let f = o.woods(u, d),
            p = o.brush(u, d),
            m = 1 - Math.max(f, p * 0.7),
            h = n.habitat,
            g =
              (c === `rest` ? f * h.woods * 1.2 + p * h.brush : f * h.woods * 0.6 + p * h.brush * 0.6 + m * h.pasture) +
              t.range(0, 0.35);
          for (let q = 1; q < 6; q++) o.waterDepth(Z(a[0], u, q / 6), Z(a[1], d, q / 6)) > 0.7 && (g -= 0.3);
          (Math.hypot(u - o.region.landmarks[0].x, d - o.region.landmarks[0].z) < 45 && (g -= 0.6), g > e && ((e = g), (l = [u, d])));
        }
      }
      ((l ||= a), (this.goal = { type: c === `roam` ? `feed` : c, x: l[0], z: l[1] }));
      let u = Math.hypot(l[0] - a[0], l[1] - a[1]) / n.walk;
      this.until = e.time + u + (c === `rest` ? t.range(140, 320) : c === `drink` ? t.range(25, 60) : t.range(120, 280));
      for (let e of this.members)
        e.slot =
          c === `drink`
            ? [e.r.range(-3, 3), e.r.range(-1, 1)]
            : [e.r.range(-1, 1) * (3 + this.members.length), e.r.range(-1, 1) * (3 + this.members.length)];
    }
  },
  T2 = {
    free: {
      name: `Open season`,
      brief: `No list, no clock. Take what you like.`,
      difficulty: 1,
      level: 1,
      open: !0,
      goals: [],
      pay: 0,
      xp: 0,
    },
    firstlight: {
      name: `First light`,
      brief: `The landowner wants one deer off the north pasture. Any whitetail will do. Keep the wind in your face.`,
      difficulty: 1,
      level: 1,
      start: 6.4,
      weather: `clear`,
      goals: [{ type: `harvest`, species: `whitetail`, count: 1, text: `Harvest a whitetail` }],
      pay: 250,
      xp: 200,
    },
    readsign: {
      name: `Read the ground`,
      brief: `Anyone can shoot. Find fresh hog sign, work the trail and finish it.`,
      difficulty: 2,
      level: 1,
      start: 17,
      goals: [
        { type: `signs`, species: `hog`, count: 4, text: `Examine hog sign` },
        { type: `harvest`, species: `hog`, count: 1, text: `Harvest a hog` },
      ],
      pay: 320,
      xp: 260,
    },
    hogs: {
      name: `Hog problem`,
      brief: `They rooted up the feeder again. Thin the sounder before the rest clear out.`,
      difficulty: 2,
      level: 2,
      start: 18.2,
      time: 600,
      goals: [{ type: `harvest`, species: `hog`, count: 3, text: `Harvest 3 hogs` }],
      pay: 600,
      xp: 380,
    },
    longbeard: {
      name: `Longbeard`,
      brief: `A tom is gobbling off the creek every morning. Shotgun only. We will lend you one, and a box call. Sit still and let him come to you.`,
      difficulty: 3,
      level: 2,
      start: 7,
      weather: `clear`,
      lend: `pump20`,
      calls: [`turkey`],
      goals: [
        { type: `harvest`, species: `turkey`, sex: `m`, count: 1, weapon: `shotgun`, text: `Harvest a tom with a shotgun` },
      ],
      pay: 480,
      xp: 360,
    },
    stick: {
      name: `Stick and string`,
      brief: `One deer with archery gear. Get inside 40 yards and wait for it to turn broadside. Loaner bow included.`,
      difficulty: 4,
      level: 3,
      start: 17.2,
      lend: `recurve`,
      goals: [{ type: `harvest`, species: `whitetail`, count: 1, weapon: `bow`, text: `Harvest a whitetail with a bow` }],
      pay: 900,
      xp: 600,
    },
    ghost: {
      name: `Ghost`,
      brief: `Take a deer without it, or anything else, running from you first.`,
      difficulty: 4,
      level: 3,
      start: 6.6,
      weather: `fog`,
      noAlert: !0,
      goals: [{ type: `harvest`, species: `whitetail`, count: 1, unseen: !0, text: `Harvest a whitetail, spook nothing` }],
      pay: 1100,
      xp: 700,
    },
    predator: {
      name: `Night songs`,
      brief: `Calves are going missing. Call in a coyote before daylight.`,
      difficulty: 3,
      level: 3,
      start: 19.2,
      goals: [{ type: `harvest`, species: `coyote`, count: 1, text: `Harvest a coyote` }],
      pay: 750,
      xp: 520,
    },
    slam: {
      name: `Texas slam`,
      brief: `Four different species, one trip. Plan your route around the clock.`,
      difficulty: 4,
      level: 4,
      start: 6,
      goals: [{ type: `distinct`, count: 4, text: `Harvest 4 different species` }],
      pay: 1800,
      xp: 1100,
    },
    wallhanger: {
      name: `Wall hanger`,
      brief: `A magazine will pay for photos of a real trophy. Rating 70 or better.`,
      difficulty: 4,
      level: 4,
      start: 16.8,
      goals: [{ type: `harvest`, species: `whitetail`, count: 1, minRating: 70, text: `Whitetail rated 70 or higher` }],
      pay: 2200,
      xp: 1200,
    },
    mossy: {
      name: `Old Mossyhorn`,
      brief: `Four seasons of trail camera pictures and nobody has laid a hand on him. He knows every blind on this place.`,
      difficulty: 5,
      level: 5,
      rep: 60,
      start: 6.3,
      weather: `fog`,
      legend: `mossyhorn`,
      goals: [{ type: `harvest`, species: `whitetail`, legend: `mossyhorn`, count: 1, text: `Find and harvest Old Mossyhorn` }],
      pay: 5e3,
      xp: 3e3,
    },
  },
  E2 = {
    mossyhorn: {
      name: `Old Mossyhorn`,
      species: `whitetail`,
      seed: 90210,
      sex: `m`,
      force: { quality: 1.32, age: 8.5, nontypical: 1, extras: 9 },
    },
  },
  e4 = [
    `Greenhorn`,
    `Weekend hunter`,
    `Ranch hand`,
    `Stalker`,
    `Tracker`,
    `Guide`,
    `Outfitter`,
    `Master hunter`,
    `Legend of the lease`,
  ],
  t4 = (e) => e4[Math.min(e4.length - 1, Math.floor((e - 1) / 2))],
  n4 = (e) => Math.round(260 * (e - 1) ** 1.55);
function r4(e) {
  let t = 1;
  for (; e >= n4(t + 1);) t++;
  return t;
}
var i4 = {
    whitetail: [
      [`brown`, `Brown`, 62],
      [`redbrown`, `Red-brown`, 20],
      [`grey`, `Winter grey`, 16],
      [`piebald`, `Piebald`, 1.4, 1],
      [`melanistic`, `Melanistic`, 0.5, 2],
      [`albino`, `Albino`, 0.3, 3],
    ],
    hog: [
      [`black`, `Black`, 55],
      [`brown`, `Grizzled brown`, 26],
      [`red`, `Red`, 10],
      [`spotted`, `Spotted`, 8],
      [`white`, `White`, 0.8, 2],
    ],
    coyote: [
      [`grey`, `Grey`, 60],
      [`tan`, `Tan`, 34],
      [`red`, `Red`, 5],
      [`black`, `Black`, 0.8, 2],
    ],
    bobcat: [
      [`tawny`, `Tawny`, 60],
      [`greycat`, `Silver`, 37],
      [`blackcat`, `Melanistic`, 0.9, 3],
    ],
    turkey: [
      [`bronze`, `Bronze`, 94],
      [`smoke`, `Smoke phase`, 2, 1],
      [`cinnamon`, `Red phase`, 1.2, 2],
    ],
    rabbit: [
      [`agouti`, `Agouti`, 97],
      [`snow`, `White`, 1, 2],
    ],
  },
  a4 = (e, t) => {
    for (let n = 1; n < e.length; n++)
      if (t <= e[n][0]) return Z(e[n - 1][1], e[n][1], X((t - e[n - 1][0]) / (e[n][0] - e[n - 1][0])));
    return e[e.length - 1][1];
  },
  o4 = [
    [`Bronze`, 0],
    [`Silver`, 35],
    [`Gold`, 60],
    [`Diamond`, 78],
    [`Legendary`, 92],
  ],
  s4 = (e) => {
    let t = 0;
    return (
      o4.forEach((n, r) => {
        e >= n[1] && (t = r);
      }),
      t
    );
  };
function c4(e, t, n, r = {}, P = RACKS.whitetail) {
  let i = Q(0.8, 5.6, t) * (t > 7.5 ? 0.95 : 1),
    a = n,
    o;
  ((o =
    t < 2 && a < 1.12
      ? e.chance(0.7)
        ? 1
        : 2
      : t < 3
        ? e.weighted([
            [3, 3],
            [4, 6],
            [5, a > 1.08 ? 2 : 0.3],
          ])
        : e.weighted([
            [4, 6 - a * 2],
            [5, 3.2 * a * a],
            [6, a > 1.1 ? 1.5 : 0.15],
          ])),
    r.nontypical && o < 5 && (o = 5));
  P.pts && (o = t < 2 ? (e.chance(0.75) ? 1 : 2) : t < 3 ? P.pts[0] : e.weighted([[P.pts[0], 3], [P.pts[1], 4.5 * a], [P.pts[2], a > 1.08 ? 1.3 : 0.1]]));
  let s = P.tines,
    c = () => {
      let t = (t) => X(e.normal(1, t), 0.7, 1.32),
        n = Math.max(3, (P.beam[0] + P.beam[1] * i) * a * t(0.04)),
        r = [];
      for (let e = 0; e < o - 1; e++) r.push(Math.max(1.1, s[e] * Z(0.35, 1, i) * a * t(0.13)));
      return { beam: n, tines: r, mass: (P.mass[0] + P.mass[1] * i) * Z(1, a, 0.6) * t(0.04) };
    },
    l = c(),
    u = c();
  e.chance(0.16) && o > 3 && u.tines.pop();
  let d = [],
    f = r.nontypical || (t >= 4 && e.chance(0.07));
  if (f) {
    let t = r.extras || e.int(2, 8);
    for (let n = 0; n < t; n++)
      d.push({
        side: e.chance(0.5) ? 1 : -1,
        t: e.range(0.12, 0.8),
        len: e.range(1.5, 5.5) * a,
        a: e.range(-1.1, 1.1),
        b: e.range(-0.7, 0.9),
      });
  }
  let p = (P.spread[0] + P.spread[1] * i) * Z(1, a, 0.5) * X(e.normal(1, 0.09), 0.75, 1.3),
    m = (e) => e.reduce((e, t) => e + t, 0),
    h = p + l.beam + u.beam + m(l.tines) + m(u.tines) + 4 * (l.mass + u.mass) * 0.92,
    g = Math.abs(l.beam - u.beam);
  for (let e = 0; e < o - 1; e++) g += Math.abs((l.tines[e] || 0) - (u.tines[e] || 0));
  let _ = l.tines.length + u.tines.length + 2 + d.length,
    v = m(d.map((e) => e.len));
  return {
    L: l,
    R: u,
    extras: d,
    spread: p,
    points: _,
    nontypical: !!f,
    gross: h + v,
    net: f ? h - g + v : h - g,
    curl: e.range(-0.15, 0.2),
    lift: e.range(-0.12, 0.14),
    style: P.style,
  };
}
// About how long each kind lives, in years
var lifeOf = (e) => ({ whitetail: 8.5, hog: 7, coyote: 9, bobcat: 10, turkey: 6, rabbit: 2.5, elk: 9.5, muley: 8.5, bear: 13, impala: 9, kudu: 11, nyala: 10, sable: 12, gnu: 12, zebra: 15, waterbuck: 11, eland: 14, warthog: 10, duiker: 7, buffalo: 15, rhino: 28 })[e] || gv[e].old || 10;
function l4(e, t, n = {}) {
  let r = gv[e],
    i = new n0(t),
    a = n.legend ? E2[n.legend] : null,
    o = a?.force || {},
    s = i.chance(0.45) ? `m` : `f`,
    c = n.sex || a?.sex || s,
    kid = n.age !== void 0 && n.age < 1,
    l = lifeOf(e),
    u = (n.age ?? (o.age || Math.round((1.5 + i.next() ** 1.7 * (l - 1.5)) * 2) / 2)) + (n.grow || 0),
    d = n.quality || o.quality || X(i.normal(1, 0.13), 0.68, 1.42),
    [f, p] = r.weight[c],
    m = kid ? Z(0.14, 0.76, u) : Z(0.74, 1, Q(0.5, 4, u * (e === `rabbit` ? 3 : 1))),
    h = Math.max(f * (kid ? 0.1 : 0.45), i.normal(f, p) * m * (o.quality ? 1.25 : 1) * (n.body || 1)),
    g = X(Math.cbrt(h / f) * (c === `f` && f2[r.plan].rut ? (e === `elk` ? 0.86 : 0.95) : 1), kid ? 0.44 : 0.72, 1.4),
    _ = (n.morph && i4[e].find((e) => e[0] === n.morph)) || i.weighted(i4[e].map((e) => [e, e[2]])),
    v = {
      species: e,
      seed: t,
      sex: c,
      age: u,
      quality: d,
      weight: h,
      size: g,
      morph: _[0],
      morphName: _[1],
      rare: _[3] || 0,
      shade: i.range(-0.09, 0.09),
      build: X(i.normal(1, 0.06), 0.86, 1.16),
      legend: n.legend || null,
      name: a?.name || null,
      ro: n.age !== void 0 ? { age: n.age, quality: n.quality, body: n.body, morph: n.morph, ...(n.grow ? { grow: n.grow } : {}) } : n.grow ? { grow: n.grow } : void 0,
    };
  return (
    e === `elk` || e === `muley` || e === `bear` || SCORED[e]
      ? (SCORED[e] || scoreHighCountry)(v, i, u, d, o, f)
      : e === `whitetail`
      ? c === `m`
        ? ((v.rack = c4(i, u, d, o)),
          (v.score = v.rack.net),
          (v.scoreText = `${v.score.toFixed(1)}" ${v.rack.nontypical ? `non-typical` : `typical`}`),
          (v.rating = a4(
            [
              [0, 4],
              [25, 8],
              [60, 24],
              [95, 42],
              [120, 58],
              [138, 70],
              [155, 82],
              [172, 93],
              [195, 100],
            ],
            v.score,
          )),
          (v.detail = v.rack.points <= 2 ? `Spike` : `${v.rack.points}-point${v.rack.nontypical ? ` non-typical` : ``}`))
        : ((v.score = h),
          (v.scoreText = `${Math.round(h)} lb doe`),
          (v.rating = a4(
            [
              [55, 4],
              [92, 16],
              [125, 30],
            ],
            h,
          )),
          (v.detail = `Doe`))
      : e === `hog`
        ? ((v.tusk = c === `m` ? X(u * 0.52 * d + i.range(-0.3, 0.3), 0.4, 4.8) : X(u * 0.14, 0.2, 0.9)),
          (v.score = v.tusk * 2 * 2.2 + h / 25),
          (v.scoreText = `${v.tusk.toFixed(1)}" tusks`),
          (v.rating = a4(
            [
              [3, 4],
              [10, 25],
              [17, 48],
              [23, 68],
              [28, 84],
              [34, 100],
            ],
            v.score,
          )),
          (v.detail = c === `m` ? `Boar` : `Sow`))
        : e === `turkey`
          ? c === `m`
            ? ((v.beard = X((1.6 + Math.min(u, 4) * 2.1) * d, 2, 13)),
              (v.spur = X(0.12 + Math.min(u, 4.5) * 0.27 * d, 0.2, 1.7)),
              (v.score = h + 2 * v.beard + 20 * v.spur),
              (v.scoreText = `${v.score.toFixed(1)} pts, ${v.beard.toFixed(1)}" beard`),
              (v.rating = a4(
                [
                  [20, 8],
                  [35, 28],
                  [48, 46],
                  [58, 62],
                  [66, 79],
                  [76, 100],
                ],
                v.score,
              )),
              (v.detail = u < 2 ? `Jake` : `Tom`))
            : ((v.score = h), (v.scoreText = `${h.toFixed(1)} lb hen`), (v.rating = 10), (v.detail = `Hen`))
          : e === `rabbit`
            ? ((v.score = h),
              (v.scoreText = `${h.toFixed(1)} lb`),
              (v.rating = a4(
                [
                  [1.4, 4],
                  [2.8, 22],
                  [3.8, 45],
                  [4.6, 70],
                ],
                h,
              )),
              (v.detail = c === `m` ? `Buck` : `Doe`))
            : ((v.score = X(46 * d + (h / f) * 18 + Q(1, 6, u) * 12, 5, 100)),
              (v.scoreText = `Pelt grade ${Math.round(v.score)}`),
              (v.rating = a4(
                [
                  [45, 10],
                  [60, 28],
                  [72, 48],
                  [82, 68],
                  [92, 88],
                  [100, 100],
                ],
                v.score,
              )),
              (v.detail = c === `m` ? `Male` : `Female`)),
    n.age !== void 0 && n.age < 0.7 && youngster(v),
    v.rare && (v.rating = Math.min(100, Math.max(v.rating + 18 * v.rare, 50 + v.rare * 14))),
    (v.rating = Math.round(v.rating)),
    (v.tier = s4(v.rating)),
    v
  );
}
var u4 = (e) => ({ species: e.species, seed: e.seed, sex: e.sex, legend: e.legend || void 0, ro: e.ro }),
  d4 = (e) => l4(e.species, e.seed, { sex: e.sex, legend: e.legend, ...e.ro }),
  f4 = { head: `Head`, neck: `Neck`, vital: `Heart and lungs`, gut: `Gut`, body: `Body`, leg: `Leg` },
  p4 = 1.09361;
function m4(e, t, n) {
  if (gv[e.species].photo) return { money: 0, xp: 0, rep: 0, bonus: [] };
  let r = gv[e.species],
    i = ry[t.weapon].kind,
    a = n.includes(`pack`) ? 1.25 : 1,
    o = 0.55 + (e.rating / 100) ** 1.6 * 3.6,
    s = [],
    c = 1;
  return (
    t.shots <= 1 && [`vital`, `head`, `neck`].includes(t.zone) && ((c += 0.25), s.push([`One clean shot`, 25])),
    t.unaware && ((c += 0.15), s.push([`Never knew you were there`, 15])),
    i === `bow` && ((c += 0.4), s.push([`Archery`, 40])),
    i === `rifle` && t.dist * 1.09361 > 180 && ((c += 0.2), s.push([`Long shot`, 20])),
    e.rare && ((c += 0.5 * e.rare), s.push([e.morphName, 50 * e.rare])),
    {
      money: Math.round(r.value * o * a),
      xp: Math.round(r.xp * (0.7 + e.rating / 60) * c),
      rep: Math.round((e.rating >= 60 ? 4 : 1) + +!!s.length + (e.legend ? 25 : 0)),
      bonus: s,
    }
  );
}
function h4(e, t, n, r) {
  let i = truckPay(e, m4(t, n, e.owned)),
    a = {
      id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
      g: u4(t),
      species: t.species,
      rating: t.rating,
      score: +t.score.toFixed(1),
      text: t.scoreText,
      detail: t.detail,
      name: t.name || ``,
      weight: Math.round(t.weight * 10) / 10,
      age: t.age,
      morph: t.morphName,
      rare: t.rare,
      date: new Date().toISOString(),
      place: r,
      weapon: n.weapon,
      dist: Math.round(n.dist * p4),
      zone: n.zone,
      shots: n.shots,
      ...(gv[t.species].photo ? { poached: !0 } : {}),
    },
    o = e.best[t.species],
    s = !o || t.score > o.score;
  (s && (e.best[t.species] = { score: a.score, text: a.text, id: a.id }), e.journal.push(a));
  let c = r4(e.xp);
  return (
    (e.money += i.money),
    (e.xp += i.xp),
    (e.rep += i.rep),
    (e.stats.earned += i.money),
    i.bonus.some((e) => e[0] === `One clean shot`) && e.stats.clean++,
    (e.stats.longest = Math.max(e.stats.longest, a.dist)),
    { ...i, entry: a, isBest: s, prev: o, levels: [c, r4(e.xp)] }
  );
}
var g4 = (e, t) => r4(t.xp) >= e.level && t.rep >= (e.rep || 0) && (!e.after || !!t.missions[e.after]?.done);
function _4(e, t) {
  let n = ay[t];
  return !n || e.owned.includes(t) || e.money < n.price || r4(e.xp) < n.level
    ? !1
    : ((e.money -= n.price), e.owned.push(t), n.slot === `weapon` && (e.weapon = t), !0);
}
var v4 = (e, t) => [
    ...Object.values(ay)
      .filter((n) => n.level > e && n.level <= t)
      .map((e) => e.name),
    ...Object.values(T2)
      .filter((n) => n.level > e && n.level <= t && !n.open && !n.after)
      .map((e) => `Mission: ${e.name}`),
  ],
  y4 = class {
    constructor(e) {
      ((this.id = e),
        (this.m = T2[e]),
        (this.goals = this.m.goals.map((e) => ({ ...e, n: 0 }))),
        (this.time = this.m.time || 0),
        (this.failed = null),
        (this.done = !1),
        (this.kinds = new Set()));
    }
    fail(e) {
      return !this.done && !this.failed && ((this.failed = e), !0);
    }
    tick(e) {
      return this.m.time && !this.done && !this.failed && ((this.time -= e), this.time <= 0)
        ? ((this.time = 0), this.fail(`Out of time`))
        : !1;
    }
    spook(e) {
      return this.m.noAlert && (!this.m.quiet || this.m.quiet === e) ? this.fail(`An animal caught you`) : !1;
    }
    sign(e) {
      let t = !1;
      for (let n of this.goals) n.type === `signs` && n.species === e && n.n < n.count && (n.n++, (t = !0));
      return this.check() || t;
    }
    harvest(e, t) {
      let n = ry[t.weapon].kind;
      this.kinds.add(e.species);
      for (let r of this.goals)
        r.type === `distinct`
          ? (r.n = Math.min(r.count, this.kinds.size))
          : r.type !== `harvest` ||
            r.n >= r.count ||
            (r.species && r.species !== e.species) ||
            (r.any && !r.any.includes(e.species)) ||
            (r.minDist && t.dist * p4 < r.minDist) ||
            (r.sex && r.sex !== e.sex) ||
            (r.weapon && r.weapon !== n) ||
            (r.minRating && e.rating < r.minRating) ||
            (r.legend && r.legend !== e.legend) ||
            ((!r.unseen || t.unaware) && r.n++);
      return this.check();
    }
    check() {
      return !this.done && !this.failed && this.goals.length && this.goals.every((e) => e.n >= e.count)
        ? ((this.done = !0), !0)
        : !1;
    }
    reward(e) {
      let t = e.missions[this.id]?.done || 0,
        n = t ? 0.4 : 1,
        r = r4(e.xp),
        i = {
          money: Math.round(this.m.pay * n),
          xp: Math.round(this.m.xp * n),
          rep: t ? 2 : 4 + this.m.difficulty * 2,
          repeat: !!t,
        };
      return (
        (e.money += i.money),
        (e.xp += i.xp),
        (e.rep += i.rep),
        (e.stats.earned += i.money),
        (e.missions[this.id] = { done: t + 1, last: new Date().toISOString() }),
        (i.levels = [r, r4(e.xp)]),
        i
      );
    }
  },
  b4 = 9.81,
  x4 = { head: 6, neck: 5, vital: 4, gut: 2, body: 1, leg: 0 },
  S4 = (e, t, n) => (Math.exp(t * n) - 1) / (t * e),
  C4 = (e, t) => 0.5 * b4 * S4(e.v, e.drag, t) ** 2,
  w4 = (e) => C4(e, e.zero) / e.zero,
  T4 = (e, t) => C4(e, t) - w4(e) * t;
function E4(e, t, n, r) {
  let i = w4(e),
    a = e.moa * 291e-6 * 0.5,
    o = () => (r() + r() + r() - 1.5) * 1.1,
    s = new U(n.z, 0, -n.x).normalize(),
    c = new U().crossVectors(n, s).multiplyScalar(-1);
  c.y < 0 && c.negate();
  let l = n
    .clone()
    .addScaledVector(c, i + o() * a)
    .addScaledVector(s, o() * a)
    .normalize();
  return { p: t.clone(), v: l.multiplyScalar(e.v), w: e, dist: 0, t: 0, done: !1 };
}
function e3(e, t, n) {
  let r = e.v.length(),
    i = e.w.drag * r;
  ((e.v.x += -i * (e.v.x - n.x * 1.6) * t),
    (e.v.z += -i * (e.v.z - n.z * 1.6) * t),
    (e.v.y += (-i * e.v.y - b4) * t),
    e.p.addScaledVector(e.v, t),
    (e.dist += r * t),
    (e.t += t));
}
var t3 = new U(),
  n3 = new U();
function r3(e, t, n, r, i) {
  n3.subVectors(r, e);
  let a = n3.dot(t);
  if (a < -i || a > n + i) return -1;
  let o = n3.lengthSq() - a * a;
  return o < i * i ? Math.max(0, a - Math.sqrt(i * i - o)) : -1;
}
function i3(e, t, n, r) {
  t3.subVectors(t, e);
  let i = t3.length();
  if (i < 1e-6) return null;
  t3.multiplyScalar(1 / i);
  let a = null;
  for (let t of n.animals) {
    if (t.gone || t === r || t.hidden) continue;
    let n = Math.max(t.body.plan.height * 1.15, t.body.plan.reach || 0) * t.body.scale,
      o = t.pos.x - e.x,
      s = t.pos.y + n * 0.55 - e.y,
      c = t.pos.z - e.z,
      l = o * t3.x + s * t3.y + c * t3.z;
    if (l < -n || l > i + n || o * o + s * s + c * c - l * l > n * n * 1.4) continue;
    let u = 1e9,
      d = null;
    for (let n of t.body.zones()) {
      let t = r3(e, t3, i, n.c, n.r);
      t >= 0 && (u = Math.min(u, t));
    }
    if (!(u > 1e8)) {
      for (let n of t.body.zones()) r3(e, t3, u + 1.4, n.c, n.r) >= 0 && (!d || x4[n.zone] > x4[d]) && (d = n.zone);
      (!a || u < a.t) && (a = { t: u, animal: t, zone: d });
    }
  }
  let o = Math.max(1, Math.ceil(i / 1.5));
  for (let t = 1; t <= o; t++) {
    let r = (i * t) / o;
    if (a && r > a.t) break;
    let s = e.x + t3.x * r,
      c = e.y + t3.y * r,
      l = e.z + t3.z * r;
    if (c < n.terrain.heightAt(s, l)) {
      a = { t: r, ground: !0 };
      break;
    }
    let u = !1;
    if (
      (n.veg.near(s, l, 2, (e) => {
        if (!e.r) return;
        let t = e.kind === `rock` ? e.s * 0.6 : e.kind === `pear` ? 0 : e.h * 0.3;
        if (
          c < e.y + t &&
          Math.hypot(e.x - s, e.z - l) < e.r * 0.75 + 0.35 &&
          Math.abs((e.x - s) * t3.z - (e.z - l) * t3.x) < e.r * 0.7
        )
          return ((u = !0), !0);
      }),
      u)
    ) {
      a = { t: r, wood: !0 };
      break;
    }
  }
  return (a && (a.point = e.clone().addScaledVector(t3, a.t)), a);
}
function a3(e, t, n, r = 520) {
  let i = { ...e, p: e.p.clone(), v: e.v.clone() },
    a = new U();
  for (let e = 0; e < 900 && i.dist < r; e++) {
    (a.copy(i.p), e3(i, Math.min(0.02, 2.2 / i.v.length()), t));
    let e = i3(a, i.p, n);
    if (e) return { ...e, dist: i.dist, time: i.t };
  }
  return null;
}
function o3(e, t, n, r = 480) {
  let i = i3(e.clone(), e.clone().addScaledVector(t, r), n);
  return i ? { d: i.t, animal: i.animal } : null;
}
var s3 = 24 / 3600,
  c3 = [`south`, `southeast`, `east`, `northeast`, `north`, `northwest`, `west`, `southwest`],
  l3 = (e, t) => c3[((Math.round(Math.atan2(e, t) / (Math.PI / 4)) % 8) + 8) % 8],
  u3 = class {
    constructor(e, { mission: t = `free`, weapon: n, hour: r, weather: i, diff: dk, pop: pk, payK: yk, wish: wi }) {
      ((this.game = e),
        (this.diffK = dk || 1),
        (this.popK = pk || 1),
        (this.payK = yk || 1),
        (this.w = e.world),
        (this.p = e.player),
        (this.save = e.save),
        (this.run = new y4(t)),
        (this.run.wish = wi),
        (this.m = T2[t]),
        (this.r = new n0((Math.random() * 2 ** 31) | 0)),
        (this.hud = e.hud),
        (this.bullets = []),
        (this.queue = []),
        (this.haul = []),
        (this.payout = null),
        (this.ended = !1),
        (this.waiting = !1),
        (this.cine = null),
        (this.lvl0 = r4(this.save.xp)),
        (this.stat = { spooked: 0, shots: 0, money: 0, xp: 0, rep: 0 }),
        (this.known = new Set([...this.save.landmarks, ...(e.world.region.ranch ? e.world.region.landmarks.map((e) => e.id) : [])])),
        (this.noteT = {}),
        (this.range = null),
        (this.spotT = 0),
        (this.weatherT = this.r.range(240, 420)),
        (this.waypoint = null),
        (this.sheds = []),
        (this.fly = null),
        (this.battery = 1));
      let a = this.w,
        o = a.region,
        s = a.sky;
      (a.clearAnimals(),
        (a.time = 0),
        (a.callHeat = 0),
        (a.player = this.p),
        (s.hour = r ?? this.m.start ?? 6.6),
        (s.windAngle = this.r.range(0, 6.28)),
        (s.windSpeed = this.r.range(1.2, 3.4)),
        seaHunt(this, o),
        s.setWeather(
          i ||
            this.m.weather ||
            this.r.weighted(skiesOf(o, s.hour)),
          !0,
        ),
        (a.onSpook = (e, t) => this.spooked(e, t)),
        (a.onCharge = o.safari ? (e, t, n) => this.charging(e, t, n) : null),
        (a.onVoice = (e, t) => {
          t === `gobble` &&
            this.note(`gobble`, `A tom gobbles to the ${l3(e.pos.x - this.p.pos.x, e.pos.z - this.p.pos.z)}.`, 45);
          t === `bugle` &&
            this.note(`bugle`, `A bull bugles to the ${l3(e.pos.x - this.p.pos.x, e.pos.z - this.p.pos.z)}.`, 40);
        }),
        (this.p.active = !1),
        this.populate(o));
      for (let e = 0; e < 260; e++) {
        a.time += 0.5;
        for (let e of a.herds) e.update(a.time);
        for (let e of a.animals) e.update(0.5, !0);
      }
      for (let e of a.animals) ((e.susp = 0), e.state === `flee` && e.go(`travel`));
      this.p.equip(this.save, this.m.lend || n, this.m.lendScope);
      this.car = new SideBySide(a, o.utv.truck ? o.utv : { ...o.utv, veh: garageOf(this.save) });
      let c = o.spawn;
      (this.p.spawn(c.x, c.z, Math.PI), this.m.calls && (this.p.calls = [...new Set([...this.p.calls, ...this.m.calls])]), (this.reserve = this.p.weapon.mag * (this.p.weapon.pellets ? 8 : 5)), this.placeSheds(o));
      this.guide = o.safari ? new SafariGuide(this) : null;
    }
    spot(e, t, n) {
      let r = this.w.terrain,
        i = gv[e],
        a = r.bound - 14,
        o = this.w.region.spawn,
        s = null,
        c = -9;
      for (let e = 0; e < 26; e++) {
        let e = this.r.range(-a, a),
          l = this.r.range(-a, a),
          u = Math.hypot(e - o.x, l - o.z);
        if (u < t || u > n || (i.swim ? r.waterDepth(e, l) < 0.25 : r.waterDepth(e, l) > 0)) continue;
        let d = r.woods(e, l),
          f = r.brush(e, l),
          p = i.habitat,
          m = i.swim ? suits(r, i, e, l) + this.r.range(0, 0.4) : d * p.woods + f * p.brush + (1 - Math.max(d, f)) * p.pasture + this.r.range(0, 0.4);
        for (let t of this.w.herds) Math.hypot(t.x - e, t.z - l) < 55 && (m -= 0.5);
        m > c && ((c = m), (s = [e, l]));
      }
      return s || [0, 0];
    }
    addHerd(e, t, n, r) {
      let i = new w2(this.w, e, t, n);
      for (let e of r) {
        let r = new C2(this.w, e, i, t + this.r.range(-5, 5), n + this.r.range(-5, 5));
        (i.members.push(r), this.w.animals.push(r));
      }
      return (this.w.herds.push(i), i);
    }
    roll(e, t) {
      return l4(e, this.r.int(1, 2e9), { sex: t });
    }
    herdOf(e, t) {
      let n = gv[e],
        r = this.r.int(...n.group);
      return e === `elk`
        ? t % 2
          ? Array.from({ length: r }, (t, n) => this.roll(e, n === 0 ? `m` : `f`))
          : Array.from({ length: Math.max(1, r - 3) }, () => this.roll(e, `m`))
        : e === `whitetail` || e === `muley`
        ? t % 3 == 2
          ? Array.from({ length: Math.max(1, r - 1) }, () => this.roll(e, `m`))
          : Array.from({ length: r }, (t, n) => this.roll(e, n === 0 ? `m` : `f`))
        : e === `turkey`
          ? Array.from({ length: r }, (n, r) => this.roll(e, r < (t % 2 ? 1 : 2) ? `m` : `f`))
          : Array.from({ length: r }, () => this.roll(e));
    }
    populate(e) {
      e.ranch && ranchHerds(this);
      for (let t of e.species)
        for (let e = 0; e < Math.max(1, Math.round((this.w.region.counts?.[t] ?? gv[t].herds) * this.popK * seaMany(this, t))); e++) {
          let n = e === 0 && (t === `whitetail` || t === `muley` || this.m.goals.some((e) => e.species === t)),
            [r, i] = this.spot(t, n ? (this.w.region.safari ? 150 : 85) : t === `rabbit` ? 25 : 70, n ? (this.w.region.safari ? 235 : 165) : 600);
          this.addHerd(t, r, i, addYoung(this, this.herdOf(t, e), t));
        }
      if (this.m.legend) {
        let e = E2[this.m.legend],
          [t, n] = this.spot(e.species, 230, 600);
        this.addHerd(e.species, t, n, [l4(e.species, e.seed, { legend: this.m.legend })]);
      } else if (this.save.stats.hunts > 1 && this.w.region.rares.length && this.r.chance(0.16)) {
        let t = seaRare(this) || this.r.pick(this.w.region.rares),
          n;
        for (let e = 0; e < 4e3 && ((n = this.roll(t, `m`)), !n.rare); e++);
        if (n.rare) {
          let [r, i] = this.spot(t, 140, 420),
            a = [...e.landmarks].sort((e, t) => Math.hypot(e.x - r, e.z - i) - Math.hypot(t.x - r, t.z - i))[0];
          (this.addHerd(t, r, i, [n]),
            (this.event = `Radio: somebody saw a ${n.morphName.toLowerCase()} ${gv[t].short.toLowerCase()} near ${placeSaid(a.name)}.`));
        }
      }
    }
    restock(e) {
      if ((this.stockT = (this.stockT ?? 60) - e) > 0) return;
      this.stockT = 45;
      let t = this.w,
        n = this.p.pos;
      for (let e of t.region.species) {
        let r = t.animals.filter((t) => !t.dead && !t.gone && t.g.species === e).length,
          i = gv[e];
        if (r < (t.region.counts?.[e] ?? i.herds) * (i.group[0] + i.group[1]) * 0.25 * Math.min(1, landShare(this, e)))
          for (let t = 0; t < 12; t++) {
            let [r, i] = this.spot(e, 60, 600);
            if (Math.hypot(r - n.x, i - n.z) > 190) {
              this.addHerd(e, r, i, this.herdOf(e, t));
              break;
            }
          }
      }
      for (let e of t.animals) e.harvested && !e.gone && e.remove();
      t.animals = t.animals.filter((e) => !e.gone);
    }
    placeSheds(e) {
      let t = this.w.terrain;
      for (let n = 0; n < e.sheds; n++) {
        let [e, n] = this.spot(this.w.region.shed, 50, 600),
          r = l4(this.w.region.shed, this.r.int(1, 2e9), { sex: `m` }),
          i = d3(r);
        (i.position.set(e, t.heightAt(e, n) + 0.05, n),
          i.rotation.set(this.r.range(-0.3, 0.3), this.r.range(0, 6.28), 1.35),
          this.w.scene.add(i),
          this.sheds.push({ x: e, z: n, m: i, g: r, pay: Math.round(20 + r.rating * 1.1) }));
      }
    }
    note(e, t, n = 14, r) {
      this.w.time < (this.noteT[e] || 0) || ((this.noteT[e] = this.w.time + n), this.hud.toast(t, r));
    }
    spooked(e, t) {
      if (this.ended || e.wounded) return;
      (this.stat.spooked++, this.save.stats.spooked++);
      let n = gv[e.g.species].short;
      (this.guide?.spooked(e, t) || this.note(
        `spook`,
        {
          smell: `${n} winded you. Keep the wind in your face.`,
          sight: `${n} saw you. Stay low and move slower.`,
          sound: `${n} heard you. ${this.p.ride ? `Park it and walk.` : `Crouch to walk quietly.`}`,
          drone: `The drone spooked ${/^[aeiou]/i.test(n) ? `an` : `a`} ${n.toLowerCase()}. Fly higher.`,
        }[t] || `${n} bolted.`,
        10,
        `bad`,
      ),
        this.run.spook(e.g.species) && this.hud.banner(`Mission failed`, this.run.failed, `bad`));
    }
    update(e) {
      let t = this.w,
        n = this.p,
        r = 1;
      this.cine && (r = this.cine.ts);
      let i = this.waiting && !this.cine ? 7 : 1,
        a = e * r;
      for (let e = 0; e < i; e++) {
        ((t.time += a), (t.sky.hour = (t.sky.hour + a * s3) % 24), (t.callHeat = Math.max(0, t.callHeat - a / 11)));
        for (let e of t.herds) e.update(t.time);
        for (let e of t.animals) e.update(a, !1);
        for (let e of this.queue) e.t -= a;
        if (
          ((this.queue = this.queue.filter((e) => (e.t <= 0 && e.f(), e.t > 0))),
          this.run.tick(a) && this.hud.banner(`Mission failed`, this.run.failed, `bad`),
          this.restock(a),
          (this.weatherT -= a) < 0 && !this.m.weather)
        ) {
          this.weatherT = this.r.range(260, 480);
          turnWeather(this, nextSky(this));
        }
      }
      (this.flyBullets(a, e),
        this.cine ? this.cinema(e) : this.fly ? this.fly.update(e, this.game.input) : n.update(e, e),
        this.fly || (this.battery = Math.min(1, this.battery + e / 75)),
        this.car.deep && ((this.car.deep = 0), this.note(`deep`, `Too deep to drive.`, 6)),
        this.waiting && this.checkWait(),
        this.scan(e),
        this.guide?.update(a * i),
        this.interact(),
        this.event && t.time > 138 && (this.hud.toast(this.event, `good`), (this.event = null)));
      for (let e of t.animals)
        e.dead &&
          !e.announced &&
          ((e.announced = !0),
          (e.seenFall =
            e.pos.distanceTo(n.pos) < 70 ||
            (t.veg.sightBlock(n.pos.x, n.eyeY, n.pos.z, e.pos.x, e.pos.y + 1, e.pos.z) < 1 && e.pos.distanceTo(n.pos) < 240)),
          e.info &&
            this.hud.toast(
              e.seenFall ? `${gv[e.g.species].short} down. Walk over and tag it.` : `It ran out of sight. Follow the blood.`,
              e.seenFall ? `good` : ``,
            ));
    }
    fire() {
      let e = this.p,
        t = e.weapon;
      if (e.mode === `binos` && !this.cine && !this.ended && !this.fly) return this.snap();
      if (this.cine || this.ended || e.mode === `binos` || this.fly) return;
      if (e.ride) return this.note(`rideshot`, `Get out before you shoot.`, 4);
      if (e.mode !== `aim`) {
        e.setMode(`aim`);
        return;
      }
      if (e.aimT < 0.8 || e.cool > 0) return;
      if (e.ammo <= 0) {
        this.reload();
        return;
      }
      (e.ammo--, (e.cool = t.cycle), e.shots++, this.stat.shots++, this.save.stats.shots++);
      let n = this.w.sky,
        r = (this.wind = { x: n.windX * n.wind, z: n.windZ * n.wind }),
        i = t.pellets || 1,
        a = [];
      for (let n = 0; n < i; n++) a.push(E4(t, e.eye, e.dir, Math.random));
      let o = ++this.shotId || (this.shotId = 1);
      this.guide?.shot();
      a.forEach((n) => {
        ((n.id = o), (n.weaponId = e.weaponId), (n.bow = t.kind === `bow`));
      });
      for (let e of this.w.animals) e.calm = e.susp < 0.42 && !isRun(e);
      (this.bullets.push(...a),
        a[0].bow && this.bullets.forEach((e) => this.arrow(e)),
        (e.kick = t.kind === `bow` ? 0.004 : (0.028 / Math.sqrt(e.scopeZoom) + 0.006) * (t.can?.kick || 1) * (t.soft || 1) * X(t.power / 1.5, 1, 2)),
        this.hud.flash(t.kind));
      let s = this.w.audio;
      (s?.shot(t.kind, void 0, void 0, !!t.can), this.queue.push({ t: t.kind === `bow` ? 0.6 : 0.42, f: () => s?.action(t.kind) }));
      let c = i === 1 ? a3(a[0], r, this.w) : null;
      if (
        c?.animal &&
        !c.animal.dead &&
        [`head`, `neck`, `vital`].includes(c.zone) &&
        c.dist > (t.kind === `bow` ? 14 : 42) &&
        this.game.settings.killcam &&
        t.power >= 0.8
      ) {
        let e = a[0];
        ((this.cine = { b: e, hit: c, ts: X(c.time / 1.35, 0.03, 0.35), t: 0, phase: `fly`, side: Math.random() < 0.5 ? 1 : -1 }),
          this.hud.cinema(!0));
      }
      let l = e.pos.x,
        u = e.pos.z;
      for (let n of this.w.animals)
        if (!n.dead) {
          let r = n.pos.distanceTo(e.pos);
          r < t.noise &&
            this.queue.push({
              t: r / 340 + 0.08 + Math.random() * 0.25,
              f: () => n.hear(l, u, t.noise, t.kind !== `bow` || r < 12),
            });
        }
      e.ammo === 0 && this.queue.push({ t: 1, f: () => this.reload() });
    }
    reload() {
      if (this.fly || this.p.ride) return;
      let e = this.p,
        t = Math.min(e.weapon.mag - e.ammo, this.reserve);
      t <= 0
        ? !this.reserve && !e.ammo && this.hud.toast(`Out of ammunition. Head back to camp.`, `bad`)
        : e.cool > 1 || ((e.cool = 1.6 + t * 0.25), (this.reserve -= t), (e.ammo += t), this.w.audio?.action(e.weapon.kind));
    }
    arrow(e) {
      if (e.mesh) return;
      let t = (e.mesh = new fs(new dl(0.006, 0.006, 0.75, 5).rotateX(Math.PI / 2), new xu({ color: 0xf0641e })));
      this.w.scene.add(t);
    }
    flyBullets(e, t) {
      let n = new U();
      for (let r of this.bullets) {
        let i = e;
        for (; i > 0 && !r.done;) {
          let e = Math.min(i, 0.02, 2.4 / r.v.length());
          (n.copy(r.p), e3(r, e, this.wind), (i -= e));
          let t = i3(n, r.p, this.w);
          t ? ((r.done = !0), r.p.copy(t.point), this.land(r, t)) : r.dist > 620 && (r.done = !0);
        }
        r.mesh &&
          (r.mesh.position.copy(r.p),
          r.mesh.lookAt(r.p.x + r.v.x, r.p.y + r.v.y, r.p.z + r.v.z),
          r.done && ((r.rest = (r.rest || 0) + t), r.rest > 12 || r.stuck) && this.w.scene.remove(r.mesh));
      }
      this.bullets = this.bullets.filter((e) => !e.done || (e.mesh && e.mesh.parent && e.rest < 12));
    }
    land(e, t) {
      let n = this.w.audio;
      if (!t.animal) {
        (n?.impact(!1, t.point.x, t.point.z), this.hud.puff?.(t.point));
        return;
      }
      let r = t.animal;
      if ((n?.impact(!0, t.point.x, t.point.z), this.w.fx.puff(t.point.x, t.point.y, t.point.z, { n: 5, color: [0.42, 0.05, 0.04], size: 0.16, up: 0.4, spread: 0.18, a: 0.6, life: 0.5, grow: 2.4 }), (e.stuck = !0), r.dead)) return;
      let i = e.w,
        a =
          i.kind === `shotgun`
            ? X(1.15 - e.dist / 62)
            : i.kind === `bow`
              ? X(1.1 - e.dist / 260, 0.5)
              : X(1.05 - e.dist / 900, 0.4);
      (r.lastShot !== e.id && ((r.lastShot = e.id), (r.shotsOn = (r.shotsOn || 0) + 1), this.save.stats.hits++),
        (r.info ||= { unaware: r.calm }),
        (r.info = { ...r.info, dist: e.dist, zone: r.bestZone(t.zone), weapon: e.weaponId, shots: r.shotsOn }));
      let o = r.dead;
      this.guide?.hit(r, t.zone);
      (r.S.photo && this.poach(r),
        r.hit(r.S.minPower && [`head`, `neck`].includes(t.zone) && i.power < r.S.minPower * 0.5 ? `body` : t.zone, heavyHit(r.S, i.power * a), this.p.pos),
        (e.id !== this.lastMsg || (r.dead && !o)) &&
          ((this.lastMsg = e.id),
          this.hud.hit(
            r.dead ? `kill` : `hit`,
            {
              head: `Head shot`,
              neck: `Neck shot`,
              vital: `Heart and lungs`,
              body: `Solid hit, not vital. Follow the blood.`,
              gut: `Gut shot. Give it time, then track it.`,
              leg: `Leg hit. Get another shot in.`,
            }[t.zone],
          )));
    }
    cinema(e) {
      let t = this.cine,
        n = this.w.camera;
      if (((t.t += e), t.phase === `fly`)) {
        let e = t.b,
          r = e.v.clone().normalize(),
          i = X(e.dist / t.hit.dist),
          a = new U(r.z, 0, -r.x).multiplyScalar(t.side * Z(0.22, 1.5, i * i)),
          o = e.p
            .clone()
            .addScaledVector(r, -Z(1.1, 3.6, i))
            .add(a);
        ((o.y += Z(0.08, 0.55, i)),
          (o.y = Math.max(o.y, this.w.terrain.heightAt(o.x, o.z) + 0.3)),
          n.position.copy(o),
          n.lookAt(e.p.clone().addScaledVector(r, 3)),
          n.fov !== 42 && ((n.fov = 42), n.updateProjectionMatrix()),
          (e.done || t.t > 4) && ((t.phase = `hold`), (t.t = 0), (t.ts = 0.28)));
      } else {
        let r = t.hit.animal;
        t.ts = Math.min(1, t.ts + e * 0.25);
        let i = r.pos.clone();
        ((i.y += r.body.plan.height * r.body.scale * 0.5),
          n.position.lerp(i.clone().add(new U(Math.sin(t.b.v.x) * 2 + t.side * 3.5, 1.4, 3.5)), 1 - Math.exp(-1.2 * e)),
          (n.position.y = Math.max(n.position.y, this.w.terrain.heightAt(n.position.x, n.position.z) + 0.4)),
          n.lookAt(i),
          t.t > 1.5 && this.endCine());
      }
    }
    endCine() {
      this.cine && ((this.cine = null), this.hud.cinema(!1), (this.p.mode = `walk`), (this.p.aimT = 0));
    }
    call(e) {
      let t = this.p;
      if (!e || !t.calls.includes(e) || this.cine || this.w.time < (this.callT || 0)) return;
      ((this.callT = this.w.time + 3.2), (t.using = t.aiming ? 0 : 1.2), (this.w.callHeat += 1), this.w.audio?.call(e));
      let n = iy[e],
        r = 0;
      (this.w.callHeat > 2.6 && this.note(`overcall`, `Too much calling. Let it rest a minute.`, 12, `bad`),
        this.queue.push({
          t: 1.4,
          f: () => {
            for (let i of this.w.animals)
              i.call(e, t.pos.x, t.pos.z, n.range) &&
                (r++,
                i.S.noise === `gobble` && i.g.sex === `m`
                  ? this.queue.push({ t: 1 + Math.random() * 2, f: () => this.w.voice(i, `gobble`) })
                  : i.S.noise === `yip` && Math.random() < 0.4 && this.w.voice(i, `yip`));
            r && this.note(`answer`, `Something is interested. Sit tight and watch.`, 12, `good`);
          },
        }));
    }
    toggleWait() {
      if (!this.cine && ((this.waiting = !this.waiting), this.waiting)) {
        if (this.p.speed > 0.5) {
          this.waiting = !1;
          return;
        }
        ((this.waitSeen = new Set(this.w.animals.filter((e) => this.sees(e, 120)).map((e) => e.id))),
          this.hud.toast(`Time is passing. Move or tap again to stop.`));
      }
    }
    sees(e, t) {
      let n = this.p;
      return (
        !e.dead && e.pos.distanceTo(n.pos) < t && this.w.veg.sightBlock(n.pos.x, n.eyeY, n.pos.z, e.pos.x, e.midY, e.pos.z) < 0.9
      );
    }
    checkWait() {
      let e = this.game.input;
      if (Math.hypot(e.mx, e.my) > 0.2 || this.p.aiming) this.waiting = !1;
      else if (!((this.wt = (this.wt || 0) - 1) > 0)) {
        this.wt = 6;
        for (let e of this.w.animals)
          if (!this.waitSeen.has(e.id) && e.g.species !== `rabbit` && this.sees(e, 105)) {
            ((this.waiting = !1),
              (e.tagged = 12),
              this.hud.toast(
                `${gv[e.g.species].short} moving to the ${l3(e.pos.x - this.p.pos.x, e.pos.z - this.p.pos.z)}.`,
                `good`,
              ));
            return;
          }
      }
    }
    scan(e) {
      let t = this.p,
        n = this.w;
      for (let t of n.animals) t.tagged = Math.max(0, t.tagged - e);
      if ((this.spotT -= e) > 0) return;
      this.spotT = 0.14;
      let r = t.aiming,
        i = t.mode === `binos` ? t.binos.spot : r ? 70 + t.scopeZoom * 22 : 42,
        a = (n.camera.fov * Math.PI) / 360;
      for (let e of n.animals) {
        if (e.dead || e.gone) continue;
        let o = e.pos.x - t.pos.x,
          s = e.pos.z - t.pos.z;
        Math.hypot(o, s) > i
          ? (e.spot = 0)
          : Math.abs(s0(t.cam.yaw, Math.atan2(o, s))) > (r ? Math.max(a * 0.75, 0.02) : 0.75)
            ? (e.spot = Math.max(0, e.spot - 0.1))
            : n.veg.sightBlock(t.pos.x, t.eyeY, t.pos.z, e.pos.x, e.midY, e.pos.z) >= 1 ||
              ((e.spot += r ? 0.14 * (t.binos.zoom > 8 && t.mode === `binos` ? 2 : 1.2) : 0.09),
              e.spot > 0.5 &&
                (!e.tagged &&
                  e.g.rating >= 78 &&
                  !e.gasped &&
                  ((e.gasped = !0),
                  this.hud.toast(
                    e.g.name
                      ? `That is him. ${e.g.name}.`
                      : e.g.rare
                        ? `Would you look at that. ${e.g.morphName}.`
                        : `That is an exceptional animal.`,
                    `good`,
                  ),
                  n.audio?.ui(`good`)),
                (e.tagged = r ? 60 : Math.max(e.tagged, 4)),
                r && (e.known = !0)));
      }
      if (r && t.hasRange) {
        let e = o3(t.eye, t.dir, n);
        this.range = e ? Math.round(e.d * p4) : null;
      } else this.range = null;
      for (let e of n.region.landmarks)
        !this.known.has(e.id) &&
          Math.hypot(e.x - t.pos.x, e.z - t.pos.z) < 14 &&
          (this.known.add(e.id),
          this.save.landmarks.push(e.id),
          e.type !== `camp` &&
            e.type !== `pan` &&
            ((this.save.money += 40),
            (this.save.xp += 50),
            (this.stat.money += 40),
            (this.stat.xp += 50),
            this.hud.toast(`Found ${e.name}: $40, 50 XP`, `good`),
            n.audio?.ui(`note`)),
          this.game.persist());
    }
    interact() {
      let e = this.p,
        t = this.w,
        n = e.pos;
      if (((this.action = null), this.cine || this.fly || e.using > 0)) return;
      if (e.ride) {
        Math.abs(e.ride.v) < 2.5 && (this.action = { text: `Get out`, f: () => (e.unboard(), this.hud.fresh()) });
        return;
      }
      if (e.blind) {
        this.action = { text: e.blind.out || `Climb down`, f: () => e.leaveBlind() };
        return;
      }
      if (e.aiming) return;
      for (let e of t.animals)
        if (e.dead && !e.harvested && Math.hypot(e.pos.x - n.x, e.pos.z - n.z) < 3.4) {
          this.action = { text: `Tag ${gv[e.g.species].short.toLowerCase()}`, f: () => this.harvest(e), big: !0 };
          return;
        }
      for (let e of this.sheds)
        if (Math.hypot(e.x - n.x, e.z - n.z) < 2.6) {
          this.action = { text: `Pick up shed antler`, f: () => this.takeShed(e) };
          return;
        }
      if (Math.hypot(this.car.pos.x - n.x, this.car.pos.z - n.z) < 2.9) {
        this.action = { text: `Drive`, f: () => (e.board(this.car), this.hud.fresh(), this.save.tipCar || ((this.save.tipCar = !0), this.hud.toast(this.game.input.touch ? `Left thumb is gas and steering. Pull back to brake. It is loud, so park well short.` : `W for gas, S to brake, A and D to steer. It is loud, so park well short.`))) };
        return;
      }
      let r = t.props.list.find((e) => e.floor && Math.hypot(e.x - n.x, e.z - n.z) < 3.6);
      if (r) {
        this.action = { text: r.climb === `Get in the blind` ? r.climb : `Climb into blind`, f: () => e.enterBlind(r) };
        return;
      }
      let ga = this.guide?.action();
      if (ga) {
        this.action = ga;
        return;
      }
      (this.signT = (this.signT || 0) - 1) < 0 && ((this.signT = 8), (this.sign = t.tracks.nearest(n.x, n.z, 2.3)));
      let i = this.sign;
      i && !i.seen && !(this.guide && i.type !== `blood`) && (this.action = { text: i.type === `blood` ? `Check blood` : `Read sign`, f: () => this.read(i) });
    }
    use() {
      let e = this.action;
      e && ((this.waiting = !1), e.f());
    }
    read(e) {
      let t = this.w.tracks.examine(e, this.w.time);
      ((this.p.using = 0.9),
        this.save.stats.signs++,
        (this.save.xp += 4),
        (this.stat.xp += 4),
        this.hud.toast(`${t.title}. ${t.text}`, `sign`),
        (this.sign = null),
        this.guide?.read(e, t),
        this.w.audio?.ui(`note`));
      let n = this.run.sign(t.species);
      this.run.done && n && this.complete();
    }
    takeShed(e) {
      (freeShed(this.w, e.m),
        (this.sheds = this.sheds.filter((t) => t !== e)),
        (this.save.money += e.pay),
        this.save.stats.sheds++,
        (this.save.xp += 25),
        (this.stat.money += e.pay),
        (this.stat.xp += 25),
        (this.p.using = 0.9),
        this.hud.toast(`Shed antler off a ${e.g.detail.toLowerCase()}: $${e.pay}`, `good`),
        this.w.audio?.ui(`note`),
        this.game.persist());
    }
    harvest(e) {
      e.harvested = !0;
      let t = e.info || { dist: 0, zone: `body`, weapon: this.p.weaponId, unaware: !1, shots: 1 },
        n = h4(this.save, e.g, t, this.w.region.name);
      (ranchLose(this.save, e.g), this.haul.push(n.entry), (this.stat.money += n.money), (this.stat.xp += n.xp), (this.stat.rep += n.rep));
      // A tag that meets the species but not the rule must say why it did not count
      let miss = this.run.done || this.run.failed ? null : this.run.goals.find((g) => g.type === `harvest` && g.n < g.count && (!g.species || g.species === e.g.species) && ((g.unseen && !t.unaware) || (g.minDist && t.dist * p4 < g.minDist))),
        why = miss && (miss.unseen ? `That one knew you were there, so it does not count.` : `${Math.round(t.dist * p4)} yards. This hunt needs ${miss.minDist}, so it does not count.`);
      let r = this.run.harvest(e.g, t);
      ((this.p.using = 1),
        this.game.persist(),
        this.w.audio?.ui(`good`),
        this.guide?.hide(),
        this.game.showHarvest(e, n, t, () => {
          (r && this.run.done && this.complete(), this.game.levelUp(n.levels), this.guide?.tagged(e), why && this.hud.toast(why, `bad`));
        }));
    }
    complete() {
      this.payout ||
        ((this.payout = this.run.reward(this.save)),
        (this.stat.money += this.payout.money),
        (this.stat.xp += this.payout.xp),
        (this.stat.rep += this.payout.rep),
        this.game.persist(),
        this.hud.banner(
          `Mission complete`,
          `${this.m.name}: $${this.payout.money.toLocaleString()} and ${this.payout.xp} XP`,
          `good`,
        ),
        this.w.audio?.ui(`good`),
        this.game.levelUp(this.payout.levels));
    }
    end() {
      this.ended = !0;
      this.fly = null;
      this.guide?.remove();
      this.p.ride = null;
      for (let e of [`utv`, `drone`]) this.w.audio?.motor(e, 0);
      this.car.remove();
      document.body.classList.remove(`air`, `drive`, `heat`);
      let e = this.w.animals.filter((e) => (e.wounded || e.dead) && !e.harvested && e.info).length;
      for (let e of this.w.animals) e.g.rid && e.dead && ranchLose(this.save, e.g);
      ((this.save.stats.lost += e),
        (this.save.rep = Math.max(0, this.save.rep - e * 3)),
        (this.stat.rep -= e * 3),
        this.save.stats.hunts++,
        (this.save.stats.walked += Math.round(this.p.moved)));
      for (let e of this.sheds) freeShed(this.w, e.m);
      for (let e of this.bullets) e.mesh && this.w.scene.remove(e.mesh);
      return (
        (this.p.active = !1),
        (this.p.body.group.visible = !1),
        (this.p.mode = `walk`),
        (this.p.aimT = 0),
        (this.w.onSpook = this.w.onVoice = this.w.onCharge = null),
        this.game.persist(),
        { lost: e, haul: this.haul, stat: this.stat, payout: this.payout, run: this.run, lvl0: this.lvl0 }
      );
    }
  };
C2.prototype.bestZone = function (e) {
  let t = [`leg`, `body`, `gut`, `vital`, `neck`, `head`],
    n = this.topZone;
  return (this.topZone = !n || t.indexOf(e) > t.indexOf(n) ? e : n);
};
var freeShed = (w, m) => { w.scene.remove(m); m.traverse((e) => { e.geometry?.dispose(); e.material?.dispose(); }); };
function d3(e) {
  let t = X(e.rack.L.beam * 0.0254 * 1.1, 0.2, 0.7),
    n = new Cl(
      [
        [0, 0, 0],
        [0.1, 0.1, -0.02],
        [0.2, 0.2, 0.1],
        [0.2, 0.26, 0.28],
        [0.12, 0.28, 0.42],
      ].map((e) => new U(...e).multiplyScalar(t * 1.9)),
    ),
    r = new xu({ color: 0xcdb48c, emissive: 2826516 }),
    i = new ci();
  i.add(new fs(new uu(n, 14, 0.016, 6), r));
  for (let [t, a] of e.rack.L.tines.entries()) {
    let e = n.getPoint([0.14, 0.4, 0.58, 0.74, 0.88][t] || 0.9),
      o = a * 0.0254 * 1.1,
      s = new fs(new fl(0.012, o, 5), r);
    (s.position.set(e.x, e.y + o / 2, e.z), i.add(s));
  }
  return i;
}
var f3 = (e, t = ``) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}${t}</svg>`,
  p3 = {
    aim: f3(`<circle cx="12" cy="12" r="7.5"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>`),
    fire: f3(`<path d="M9 21V10c0-4 1.3-6.4 3-8 1.700 1.600 3 4 3 8v11zM9 16h6"/>`),
    binos: f3(
      `<circle cx="7" cy="16" r="4.2"/><circle cx="17" cy="16" r="4.200"/><path d="M11 15.500h2M4.500 12.500 7 4h3v7M19.500 12.500 17 4h-3v7"/>`,
    ),
    call: f3(`<path d="M4 10v4l3 .6L16 19V5L7 9.400zM19 9c1.300 1.800 1.300 4.200 0 6"/>`),
    stance: f3(`<circle cx="15" cy="5" r="2.300"/><path d="M13 9.500 8.500 13l5 2-1 6M8.500 13 5 17M14 10l4 3"/>`),
    wait: f3(`<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9 2h6"/>`),
    breath: f3(`<path d="M3 9h10.500a2.700 2.700 0 1 0-2.600-3.500M3 13h15a2.800 2.800 0 1 1-2.700 3.600M3 17h8"/>`),
    pause: f3(`<path d="M8 5v14M16 5v14"/>`),
    map: f3(`<path d="m3 6 6-2.500 6 2.500 6-2.500V18l-6 2.500L9 18l-6 2.500zM9 3.500V18M15 6v14.500"/>`),
    close: f3(`<path d="m5 5 14 14M19 5 5 19"/>`),
    reload: f3(`<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>`),
  },
  m3 = `<svg viewBox="0 0 16 16"><path d="M2 4l6 7 6-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  h3 = { stand: `Standing`, crouch: `Crouched`, prone: `Prone`, blind: `In the blind`, sticks: `On the sticks` },
  g3 = [
    {
      touch: `Slide your left thumb to walk. Slide past the ring to run.`,
      keys: `Walk with W A S D. Hold Shift to run. Click the view to look around.`,
      done: (e) => e.p.moved > 14,
    },
    {
      touch: `Drag on the right to look. Pinch to move the camera in or out.`,
      keys: `Move the mouse to look. Scroll to bring the camera in or out.`,
      done: (e) => Math.abs(e.p.cam.yaw - Math.PI) > 0.7,
    },
    {
      touch: `The orange arrow on the compass is the wind. Animals it points at will smell you, so hunt with it in your face.`,
      keys: `The orange arrow on the compass is the wind. Animals it points at will smell you, so hunt with it in your face.`,
      done: (e, t) => t > 9,
    },
    {
      touch: `Tap the crouch button. Low and slow is quieter and harder to see.`,
      keys: `Press C to crouch. Low and slow is quieter and harder to see.`,
      done: (e) => e.p.stance !== `stand`,
    },
    {
      touch: `Open the binoculars and hold them on an animal to mark it.`,
      keys: `Press B for binoculars and hold them on an animal to mark it.`,
      done: (e) => e.w.animals.some((e) => e.known) || e.haul.length,
    },
    {
      touch: `Look for prints on the ground and read them. The trail lights up orange.`,
      keys: `Find prints on the ground and press E. The trail lights up orange.`,
      done: (e) => e.w.tracks.trail || e.haul.length,
    },
    {
      touch: `Tap the crosshair to aim. Hold your left thumb down to steady the gun, then fire with your right.`,
      keys: `Right-click to aim. Put it just behind the front shoulder, hold Shift to steady, then click.`,
      done: (e) => e.haul.length,
    },
  ],
  _3 = class {
    constructor(e, t) {
      ((this.g = e),
        (this.el = t),
        (this.scope = document.getElementById(`scope`)),
        (this.sc = this.scope.getContext(`2d`)),
        (this.key = ``),
        (this.v = new U()),
        (this.pool = []));
      let n = (e, t, n) => `<button class="ib ${t}" data-act="${e}" aria-label="${n}">${p3[e === `fire` ? `fire` : e]}</button>`;
      ((t.innerHTML = `<div id="marks"></div><canvas id="compass"></canvas><div class="goals"></div><div class="corner">${n(`drone`, `dr`, `Fly the drone`)}${n(`wait`, ``, `Wait`)}${n(`map`, ``, `Map`)}${n(`pause`, ``, `Pause`)}</div>
      <div class="sense"><span class="wide" id="stn"></span><span>Seen</span><i><b id="sSee"></b></i><span>Heard</span><i><b id="sHear"></b></i><span class="wide" id="wnd"></span></div><div class="gun"></div>
      <div class="optic" hidden><span id="rng"></span><span id="zm"></span><div class="br"><b></b></div></div><div id="stick" hidden><i></i></div><div id="calls" hidden></div><button id="prompt" hidden></button>
      <div class="pad">${n(`aim`, `main`, `Aim or fire`)}${n(`binos`, `a1`, `Binoculars`)}${n(`call`, `a2`, `Animal call`)}${n(`stance`, `a3`, `Change stance`)}${n(`zoom`, `a4`, `Change zoom`)}${n(`reload`, `a5`, `Reload`)}${n(`therm`, `a6`, `Change heat colors`)}</div>
      <div id="steady" hidden><i></i><span>Left thumb here<br>steadies the gun</span></div>
      <div id="air"><i class="cx"></i><div class="rd"></div><div class="idc"></div></div><div class="fpad">${n(`up`, `f1`, `Up`)}${n(`down`, `f2`, `Down`)}${n(`therm`, `f3`, `Thermal camera`)}${n(`home`, `f4`, `Bring the drone home`)}${n(`mark`, `f5`, `Mark this animal`)}${n(`photo`, `f6`, `Take a picture`)}</div>
      <div id="toasts" aria-live="polite"></div><div id="tip" hidden><span></span><button data-act="skiptips">Skip tips</button></div><div id="banner" hidden></div><div id="hitmark" hidden><svg viewBox="0 0 42 42"><path d="M4 4l11 11M38 4 27 15M4 38l11-11M38 38 27 27" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></div><div id="hitmsg" hidden></div><div id="flash"></div><div class="bars2" style="top:0" hidden></div><div class="bars2" style="bottom:0" hidden></div>`),
        (this.q = (e) => t.querySelector(e)),
        (this.cx = this.q(`#compass`)),
        (this.cg = this.cx.getContext(`2d`)));
      let r = e.input;
      (t.addEventListener(`pointerdown`, (t) => {
        let n = t.target.closest(`[data-act],[data-call],#prompt`);
        if (!n) return;
        if ((t.preventDefault(), t.stopPropagation(), n.id === `prompt`)) return r.emit(`use`);
        if (n.dataset.call) return ((this.q(`#calls`).hidden = !0), e.hunt?.call(n.dataset.call));
        let i = n.dataset.act;
        if (i === `aim`) return e.player.mode === `aim` || e.player.mode === `binos` ? r.emit(`fire`) : r.emit(`aim`);
        let hk = { up: `rise`, down: `sink` }[i];
        if (hk) {
          (r.hold.add(hk), n.classList.add(`on`));
          let e = () => {
            (r.hold.delete(hk),
              n.classList.remove(`on`),
              removeEventListener(`pointerup`, e),
              removeEventListener(`pointercancel`, e));
          };
          (addEventListener(`pointerup`, e), addEventListener(`pointercancel`, e));
        } else if (i === `skiptips`) ((e.save.seenHelp = !0), e.persist(), (this.tip = g3.length));
        else {
          if (i === `cancel`) return e.player.setMode(`walk`);
          r.emit(i);
        }
      }),
        r.on(`stick`, (e) => {
          let t = this.q(`#stick`);
          ((t.hidden = !e),
            e &&
              ((t.style.left = e.x + `px`),
              (t.style.top = e.y + `px`),
              t.classList.toggle(`run`, !!e.over),
              t.classList.toggle(`steady`, !!e.steady),
              (t.firstChild.style.transform = `translate(${e.dx}px,${e.dy}px)`)));
        }),
        r.on(`mode`, () => this.mode()),
        this.mode());
    }
    mode() {
      document.body.classList.toggle(`touch`, this.g.input.touch);
    }
    show(e) {
      ((this.el.hidden = !e),
        e
          ? ((this.tip = this.g.save.seenHelp ? g3.length : 0),
            (this.tipT = 0),
            (this.q(`#toasts`).innerHTML = ``),
            (this.wait = []),
            (this.q(`#banner`).hidden = !0),
            (this.q(`#hitmsg`).hidden = !0),
            (this.q(`#hitmark`).hidden = !0),
            (this.q(`#calls`).hidden = !0))
          : (this.sc.clearRect(0, 0, this.scope.width, this.scope.height), (this.key = ``)));
    }
    fresh() {
      ((this.slow = 0), (this.key = `-`), (this.a3 = null));
    }
    toast(e, t = ``) {
      if (performance.now() < (this.bEnd || 0)) {
        let q = (this.wait ||= []);
        q.some((n) => n[0] === e) || q.push([e, t]);
        return;
      }
      // On a phone one message at a time. A warning stays next to the one after it, and animal sounds are left out while you aim or read a warning
      let phone = this.g.input.touch,
        box = this.q(`#toasts`);
      if (phone && t === `ear` && (this.g.player?.aiming || box.querySelector(`.bad`))) return;
      let n = document.createElement(`div`);
      ((n.className = `toast ${t}`), (n.textContent = e));
      if (phone) for (let o of [...box.children]) (t === `bad` || !o.classList.contains(`bad`)) && o.remove();
      this.toastAt = performance.now();
      for (box.append(n); box.children.length > 3;) box.firstChild.remove();
      setTimeout(() => n.remove(), 3200 + e.length * 34);
    }
    banner(e, t, n = ``) {
      let r = this.q(`#banner`);
      ((r.className = n),
        (r.innerHTML = `<b></b><span></span>`),
        (r.firstChild.textContent = e),
        (r.lastChild.textContent = t),
        (r.hidden = !1),
        clearTimeout(this.bt),
        (this.bEnd = performance.now() + 3600),
        (this.bt = setTimeout(() => {
          ((r.hidden = !0), (this.bEnd = 0));
          let q = (this.wait || []).slice(-3);
          this.wait = [];
          let h = this.g.hunt;
          if (!h) return;
          if (!this.g.input.touch) return q.forEach((e) => this.toast(...e));
          // One after another on a phone. Each waits until the message before it has been up long enough to read, and for the end of a pause
          let next = () => {
            if (this.g.hunt !== h || !q.length) return;
            this.g.state === `hunt` && performance.now() > (this.bEnd || 0) && performance.now() - (this.toastAt || 0) > 2300 && this.toast(...q.shift());
            setTimeout(next, 200);
          };
          next();
        }, 3600)));
    }
    flash(e) {
      if (e === `bow`) return;
      let t = this.q(`#flash`);
      ((t.style.transition = `none`),
        (t.style.opacity = this.g.world.sky.daylight < 0.4 ? 0.5 : 0.2),
        requestAnimationFrame(() => {
          ((t.style.transition = `opacity .18s`), (t.style.opacity = 0));
        }));
    }
    hit(e, t) {
      let n = this.q(`#hitmark`),
        r = this.q(`#hitmsg`);
      ((n.hidden = r.hidden = !1),
        n.querySelector(`path`).setAttribute(`stroke`, e === `kill` ? `#ff6a2a` : `#fff`),
        (r.textContent = t),
        clearTimeout(this.ht),
        (this.ht = setTimeout(() => {
          n.hidden = !0;
        }, 380)),
        clearTimeout(this.hm),
        (this.hm = setTimeout(() => {
          r.hidden = !0;
        }, 2600)));
    }
    cinema(e) {
      document.body.classList.toggle(`cine`, e);
      for (let t of this.el.querySelectorAll(`.bars2`)) t.hidden = !e;
    }
    openCalls() {
      let e = this.g.player;
      if (!e.calls.length) return;
      if (e.calls.length === 1) return this.g.hunt.call(e.calls[0]);
      let t = this.q(`#calls`);
      ((t.hidden = !t.hidden),
        t.hidden ||
          (t.innerHTML = e.calls
            .map(
              (e, t) =>
                `<button data-call="${e}">${this.g.input.touch ? `` : `<kbd style="color:#22332b;background:#e7ebd9">${t + 1}</kbd> `}${iy[e].name}</button>`,
            )
            .join(``)));
    }
    update(e) {
      let t = this.g.hunt,
        n = this.g.player,
        r = this.g.world,
        i = r.sky;
      if (!t || (this.optics(n), this.marks(t, n, r), this.compass(t, n, i), (this.slow = (this.slow || 0) - e) > 0)) return;
      this.slow = 0.12;
      let a = this.g.input.touch,
        o = n.aiming;
      let cl = document.body.classList,
        fly = t.fly;
      (cl.toggle(`aiming`, o), cl.toggle(`air`, !!fly), cl.toggle(`drive`, !!n.ride), cl.toggle(`heat`, thermalNow(this.g)));
      ((this.q(`#steady`).hidden = !(a && n.mode === `aim` && !this.g.input.stick)),
        (this.q(`.corner .dr`).hidden = !this.g.save.owned.includes(`drone`) || o || !!n.ride || !!fly),
        fly &&
          ((this.q(`#air .rd`).innerHTML = airText(t, fly)), (this.q(`#air .idc`).innerHTML = idText(t, fly))));
      let s = t.run,
        c = this.q(`.goals`),
        l =
          s.m.time && !s.done && !s.failed
            ? ` ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, `0`)}`
            : ``,
        u = `<b>${s.m.name}${l}</b>${s.failed ? `<span class="no">Failed: ${s.failed}. You can keep hunting.</span>` : (s.wish || s.goals).map((e) => `<span class="${e.n >= e.count ? `ok` : ``}">${e.text}${e.count > 1 ? ` (${e.n}/${e.count})` : e.n ? `, done` : ``}</span>`).join(`<br>`) || `${t.haul.length} tagged`}`;
      u !== this.gh && (c.innerHTML = this.gh = u);
      let d = Math.floor(i.hour),
        f = Math.floor((i.hour % 1) * 60);
      ((this.q(`#stn`).textContent =
        `${h3[n.stance]}, ${((d + 11) % 12) + 1}:${String(f).padStart(2, `0`)} ${d < 12 ? `am` : `pm`}`),
        (this.q(`#sSee`).style.width = X(n.visible * (n.speed > 0.3 ? 1 : 0.6)) * 100 + `%`),
        (this.q(`#sHear`).style.width = X(n.noise / 60) * 100 + `%`),
        (this.q(`#wnd`).textContent = `Wind ${Math.round(i.wind * 2.24)} mph`),
        (this.q(`.gun`).innerHTML =
          fly ? `` : t.m.photoOnly && !n.ride ? `<b>${t.sold || 0}</b>${t.sold === 1 ? `picture` : `pictures`} sold` : n.ride ? `<b>${Math.round(Math.abs(n.ride.v) * 2.237)}</b>mph` : o && a ? `` : `<b>${n.ammo}<span style="font-size:var(--t3);opacity:.8"> / ${t.reserve}</span></b>${n.weapon.label || n.weapon.name}`));
      let p = this.q(`#prompt`),
        m = t.action;
      if (((p.hidden = !m), m)) {
        p.className = m.big ? `big` : ``;
        let e = `<kbd>E</kbd>${m.text}`;
        p.innerHTML !== e && (p.innerHTML = e);
      }
      let h = this.q(`.pad .main`),
        g = n.mode === `aim` ? `fire` : n.mode === `binos` ? `shutter` : `aim`;
      (this.mainI !== g && ((this.mainI = g), (h.innerHTML = p3[g]), h.setAttribute(`aria-label`, { aim: `Aim`, fire: `Fire`, shutter: `Take a photo` }[g])),
        this.q(`.pad .a1`).innerHTML !== `` && this.q(`.pad .a1`).classList.toggle(`on`, n.mode === `binos`),
        (this.q(`.pad .a4`).hidden = !o),
        (this.q(`.pad .a6`).hidden = !(n.mode === `aim` && n.weapon.sc?.thermal)),
        (this.q(`.pad .a5`).hidden = n.ammo >= n.weapon.mag || o),
        (this.q(`.pad .a2`).hidden = n.mode === `aim`));
      let _ = this.q(`.pad .a3`);
      (this.a3 !== o && ((this.a3 = o), (_.innerHTML = o ? p3.close : p3.stance), (_.dataset.act = o ? `cancel` : `stance`)),
        this.q(`.corner [data-act=wait]`).classList.toggle(`on`, t.waiting),
        (this.q(`.corner [data-act=wait]`).hidden = n.speed > 0.5 || o || !!fly));
      let v = this.q(`.optic`);
      ((v.hidden = !o),
        o &&
          ((this.q(`#rng`).textContent = n.hasRange ? (t.range ? `${t.range} yd` : `No reading`) : ``),
          (this.q(`#zm`).textContent = `${n.zoom.toFixed(1)}x`),
          (v.querySelector(`.br b`).style.width = n.breath * 100 + `%`)),
        (this.tipT += 0.12));
      let y = g3[this.tip],
        b = this.q(`#tip`);
      y &&
        this.tipT > 1.2 &&
        y.done(t, this.tipT) &&
        (this.tip++, (this.tipT = 0), this.tip >= g3.length && ((this.g.save.seenHelp = !0), this.g.persist()));
      let x = g3[this.tip] && !o && !m && !fly && !n.ride;
      if (((b.hidden = !x), x)) {
        let e = g3[this.tip][a ? `touch` : `keys`],
          t = b.firstElementChild;
        t.textContent !== e && (t.textContent = e);
      }
    }
    compass(e, t, n) {
      let r = Math.min(2, devicePixelRatio || 1),
        i = this.cx.clientWidth;
      this.cx.width !== Math.round(i * r) && ((this.cx.width = Math.round(i * r)), (this.cx.height = 46 * r));
      let a = this.cg;
      (a.setTransform(r, 0, 0, r, 0, 0), a.clearRect(0, 0, i, 46));
      let o = t.view.yaw,
        s = 1.25,
        c = (e) => i / 2 - ((s0(o, e) / s) * i) / 2,
        l = (e) => Math.abs(s0(o, e)) < s;
      ((a.textAlign = `center`),
        (a.shadowColor = `#000a`),
        (a.shadowBlur = 4),
        (a.font = `700 16px 'National Park Variable', sans-serif`));
      for (let e = 0; e < 24; e++) {
        let t = (e / 24) * Math.PI * 2;
        if (!l(t)) continue;
        let n = 1 - Math.abs(s0(o, t)) / s;
        ((a.globalAlpha = Math.min(1, n * 2.5)),
          (a.fillStyle = `#fff`),
          e % 3 == 0
            ? a.fillText([`S`, `SE`, `E`, `NE`, `N`, `NW`, `W`, `SW`][e / 3], c(t), 18)
            : a.fillRect(c(t) - 0.75, 8, 1.5, 8));
      }
      if (e.waypoint) {
        let n = Math.atan2(e.waypoint[0] - t.pos.x, e.waypoint[1] - t.pos.z);
        l(n) &&
          ((a.globalAlpha = 1),
          (a.strokeStyle = `#fff`),
          (a.lineWidth = 3),
          a.beginPath(),
          a.moveTo(c(n) - 5, 24),
          a.lineTo(c(n) + 5, 34),
          a.moveTo(c(n) + 5, 24),
          a.lineTo(c(n) - 5, 34),
          a.stroke());
      }
      e.guide?.compass(a, t, l, c);
      for (let q of e.quarry) {
        let n = Math.atan2(q.x - t.pos.x, q.z - t.pos.z), x = c(n);
        l(n) && ((a.globalAlpha = q.live ? 1 : 0.7), (a.fillStyle = `#7fd0ff`), a.beginPath(), a.moveTo(x, 21), a.lineTo(x + 6, 28), a.lineTo(x, 35), a.lineTo(x - 6, 28), a.fill());
      }
      for (let e of this.g.world.animals)
        if (e.tagged > 0 && !e.dead && !this.g.hunt.isMarked(e)) {
          let n = Math.atan2(e.pos.x - t.pos.x, e.pos.z - t.pos.z);
          l(n) && ((a.globalAlpha = 0.95), (a.fillStyle = `#ffd071`), a.beginPath(), a.arc(c(n), 28, 3.5, 0, 7), a.fill());
        }
      ((a.globalAlpha = 1),
        a.save(),
        a.translate(i / 2, 33),
        a.rotate(-s0(o, n.windAngle)),
        (a.fillStyle = `#f47a33`),
        a.beginPath(),
        a.moveTo(0, -12),
        a.lineTo(7, 2),
        a.lineTo(2.5, 1),
        a.lineTo(2.5, 11),
        a.lineTo(-2.5, 11),
        a.lineTo(-2.5, 1),
        a.lineTo(-7, 2),
        a.closePath(),
        a.fill(),
        a.restore());
    }
    marks(e, t, n) {
      let r = n.camera,
        i = this.q(`#marks`),
        a = innerWidth,
        o = innerHeight,
        s = 0,
        c = (e, t, n, c, l, u, key) => {
          let d = this.v.set(e, t, n).project(r);
          if (d.z > 1 || Math.abs(d.x) > 1.05 || Math.abs(d.y) > 1.05) return;
          let f = this.pool[s];
          (f ||
            ((f = document.createElement(`div`)),
            (f.className = `mk`),
            (f.innerHTML = `<div><span></span><small></small>${m3}</div>`),
            i.append(f),
            this.pool.push(f),
            (f.s = f.querySelector(`span`)),
            (f.m = f.querySelector(`small`))),
            s++,
            (f.hidden = !1),
            (f.c = `mk ${c}`),
            (f.key = key || c + l),
            (f.x = (d.x * 0.5 + 0.5) * a),
            (f.y = (0.5 - d.y * 0.5) * o),
            f.s.textContent !== l && ((f.s.textContent = l), (f.w = 0)),
            f.m.textContent !== u && ((f.m.textContent = u), (f.w = 0)));
        };
      if (!e.cine)
        for (let e of n.animals) {
          if (s > 11) break;
          let n = e.pos.distanceTo(t.pos),
            r = e.pos.y + e.body.plan.height * e.body.scale * 1.22;
          if (e.dead) {
            !e.harvested &&
              e.info &&
              (e.seenFall || n < 55) &&
              c(e.pos.x, e.pos.y + 0.8, e.pos.z, `dead`, `Down`, `${Math.round(n * p4)} yd`, e);
            continue;
          }
          if (!(e.tagged > 0) || this.g.hunt.isMarked(e)) continue;
          let i = isRun(e) ? `run` : e.state === `alert` || e.susp > 0.42 ? `alert` : e.regular ? `known` : ``,
            a = e.known && (n < 130 || t.binos.zoom > 8),
            o = e.g;
          c(
            e.pos.x,
            r,
            e.pos.z,
            i,
            e.known
              ? o.name ||
                  (o.rack
                    ? o.detail
                    : o.detail && o.species !== `rabbit`
                      ? shortOf(o)
                      : gv[o.species].short)
              : gv[o.species].short,
            e.known
              ? `${t.hasRange ? `${Math.round(n * p4)} yd` : ``}${a && o.rating >= 20 ? `${t.hasRange ? `, ` : ``}rates about ${Math.round(o.rating / 10) * 10}` : ``}`
              : ``,
            e,
          );
        }
      e.cine || e.guide?.marks(c, t);
      e.findMarks?.(c, t);
      quarryMarks(e, c, t);
      if (e.waypoint && !t.aiming && !e.cine) {
        let r = Math.hypot(e.waypoint[0] - t.pos.x, e.waypoint[1] - t.pos.z);
        r < 5
          ? (e.waypoint = null)
          : c(e.waypoint[0], n.terrain.heightAt(...e.waypoint) + 2.5, e.waypoint[1], `way`, `${Math.round(r * p4)} yd`, ``, `way`);
      }
      for (let e = s; e < this.pool.length; e++) this.pool[e].hidden = !0;
      this.spread(s, a, o);
    }
    // Labels that would print over each other: the lowest stays at its animal (one you marked goes first). The next moves up if there is room below the compass, or else to the side, with a line to its own arrow or animal. Without room only the arrow is left.
    spread(n, W, H) {
      let L = this.pool.slice(0, n),
        was = this.spots || new Map(),
        put = [],
        first = (f) => (/quarry|way/.test(f.c) ? 1 : 0),
        rank = (f) => was.get(f.key)?.rank ?? 1e9,
        hit = (f, x, y) => put.find((q) => Math.abs(q.x - x) < (q.w + f.w) / 2 + 4 && y > q.at - q.h && y - f.h < q.at);
      if (!n) return;
      // Where the compass ends depends on the screen and the list of goals; looking it up now and then is enough
      // (a compass the player moved to the lower half is no limit)
      if (this.topFor !== W * 1e4 + H || (this.topT = (this.topT || 0) + 1) > 30) ((this.topFor = W * 1e4 + H), (this.topT = 0), (this.topY = Math.max(4, this.q(`#compass`).getBoundingClientRect().bottom)), this.topY > H * 0.4 && (this.topY = 4));
      L.sort((a, b) => first(b) - first(a) || b.y - a.y);
      // Two labels at nearly the same height keep the order they had, so that they do not trade places all the time
      for (let i = 1; i < n; i++) for (let j = i; j > 0 && first(L[j]) === first(L[j - 1]) && L[j - 1].y - L[j].y < 8 && rank(L[j]) < rank(L[j - 1]); j--) [L[j], L[j - 1]] = [L[j - 1], L[j]];
      for (let f of L) f.w || ((f.w = f.firstChild.offsetWidth), (f.h = f.firstChild.offsetHeight));
      this.spots = new Map();
      L.forEach((f, rank) => {
        let q = hit(f, f.x, f.y),
          x = f.x,
          y = f.y,
          side = 0,
          bare = !1;
        if (q) {
          let near = was.get(f.key)?.side || (f.x < q.x ? -1 : 1);
          for (; q; q = hit(f, x, y)) y = q.at - q.h - 1;
          if (y - f.h < this.topY || f.y - y > Math.min(H * 0.3, 130)) {
            y = f.y;
            bare = !0;
            for (let k of [near, -near]) {
              for (x = f.x; (q = hit(f, x, y)); ) x = q.x + k * ((q.w + f.w) / 2 + 6);
              if (Math.abs(x - f.x) < 200 && x - f.w / 2 > 4 && x + f.w / 2 < W - 4) {
                bare = !1;
                side = k;
                break;
              }
            }
            bare && (x = f.x);
          }
        }
        this.spots.set(f.key, { rank, side });
        bare || put.push({ x, w: f.w, h: f.h, at: y });
        let dx = x - f.x,
          len = Math.max(0, Math.abs(dx) - f.w / 2),
          cls = `${f.c}${bare ? ` bare` : ``}${y < f.y ? ` up` : ``}${side ? ` side` : ``}`,
          css = `--up:${f.y - y}px;--dx:${dx}px;--from:${dx < 0 ? -len : 0}px;--len:${len}px;transform:translate(${f.x}px,${y}px)`;
        f.css !== css && (f.style.cssText = f.css = css);
        f.cls !== cls && (f.className = f.cls = cls);
      });
    }
    optics(e) {
      let t = e.aiming && e.aimT > 0.72 && !this.g.hunt.cine,
        n = t ? `${e.mode}${e.zoom.toFixed(2)}${innerWidth}x${innerHeight}${e.weaponId}${e.weapon.scId || ``}${THERMAL.mode}` : ``;
      if (n === this.key) return;
      this.key = n;
      let r = Math.min(2, devicePixelRatio || 1),
        i = innerWidth,
        a = innerHeight,
        o = this.scope,
        s = this.sc;
      if (
        ((o.width !== i * r || o.height !== a * r) && ((o.width = i * r), (o.height = a * r)),
        s.setTransform(r, 0, 0, r, 0, 0),
        s.clearRect(0, 0, i, a),
        !t)
      )
        return;
      let c = i / 2,
        l = a / 2,
        u = Math.min(i, a),
        d = e.weapon.kind,
        f = a / 2 / Math.tan((this.g.world.camera.fov * Math.PI) / 360),
        p = (e) => {
          ((s.fillStyle = `#050706`), s.fillRect(0, 0, i, a), (s.globalCompositeOperation = `destination-out`));
          for (let [t, n] of e) {
            let e = s.createRadialGradient(t, l, n * 0.86, t, l, n);
            (e.addColorStop(0, `#000`),
              e.addColorStop(1, `rgba(0,0,0,0)`),
              (s.fillStyle = e),
              s.beginPath(),
              s.arc(t, l, n, 0, 7),
              s.fill());
          }
          s.globalCompositeOperation = `source-over`;
        };
      if (e.mode === `binos`) {
        let e = i > a ? a * 0.56 : i * 0.42;
        (p([
          [c - e * 0.62, e],
          [c + e * 0.62, e],
        ]),
          (s.strokeStyle = `#fffb`),
          (s.lineWidth = 1.5),
          s.beginPath(),
          s.moveTo(c - 9, l),
          s.lineTo(c + 9, l),
          s.moveTo(c, l - 9),
          s.lineTo(c, l + 9),
          s.stroke());
        return;
      }
      if (e.weapon.sc) return drawReticle(s, { c, l, u, i, a, f, mask: p }, e.weapon);
      if (d === `rifle` && e.weapon.look !== `double`) {
        let t = u * 0.49;
        (p([[c, t]]), (s.strokeStyle = `#0a0d0b`), (s.lineCap = `butt`));
        let n = (e, t, n, r, i) => {
          ((s.lineWidth = i), s.beginPath(), s.moveTo(e, t), s.lineTo(n, r), s.stroke());
        };
        (n(c - t, l, c - t * 0.42, l, 5),
          n(c + t * 0.42, l, c + t, l, 5),
          n(c, l + t * 0.62, c, l + t, 5),
          n(c - t * 0.42, l, c + t * 0.42, l, 1.4),
          n(c, l - t, c, l + t * 0.62, 1.4),
          (s.font = `700 12px 'National Park Variable', sans-serif`),
          (s.textAlign = `left`));
        for (let r = 100; r <= 400; r += 50) {
          let i = r / p4;
          if (i < e.weapon.zero * 1.15) continue;
          let a = (T4(e.weapon, i) / i) * f;
          if (a < 7 || a > t * 0.6) continue;
          let o = r % 100 ? 5 : 9;
          (n(c - o, l + a, c + o, l + a, 1.6), r % 100 || ((s.fillStyle = `#0a0d0b`), s.fillText(r, c + 13, l + a + 4)));
        }
        ((s.fillStyle = `#ff5a1c`), s.beginPath(), s.arc(c, l, 1.8, 0, 7), s.fill());
        return;
      }
      if (d === `bow`) {
        let t = u * 0.2;
        ((s.strokeStyle = `#0d120fd0`),
          (s.lineWidth = 7),
          s.beginPath(),
          s.arc(c, l, t, 0, 7),
          s.stroke(),
          (s.strokeStyle = `#f0641e`),
          (s.lineWidth = 2),
          s.beginPath(),
          s.arc(c, l, t - 5, 0, 7),
          s.stroke(),
          (s.font = `700 13px 'National Park Variable', sans-serif`),
          [
            [20, `#7dff8a`],
            [30, `#ffe14d`],
            [40, `#ff6a4d`],
            [50, `#7cc8ff`],
          ].forEach(([n, r]) => {
            let i = n / p4,
              a = (T4(e.weapon, i) / i) * f;
            a > t * 0.95 ||
              ((s.strokeStyle = `#0d120f`),
              (s.lineWidth = 2),
              s.beginPath(),
              s.moveTo(c + 3, l + a),
              s.lineTo(c + Math.sqrt(Math.max(0, t * t - a * a)), l + a),
              s.stroke(),
              (s.fillStyle = r),
              s.beginPath(),
              s.arc(c, l + a, 3.4, 0, 7),
              s.fill(),
              (s.textAlign = `right`),
              (s.fillStyle = `#fff`),
              s.fillText(n, c - 9, l + a + 4));
          }));
        return;
      }
      ((s.strokeStyle = `#fffc`), (s.lineWidth = 2));
      let m = Math.max(16, e.weapon.moa * 291e-6 * 0.55 * f);
      (s.beginPath(), s.arc(c, l, m, 0, 7), s.stroke(), (s.fillStyle = `#ff6a2a`), s.beginPath(), s.arc(c, l, 4, 0, 7), s.fill());
    }
  },
  v3 = `#22332b`,
  y3 = `#e7ebd9`,
  b3 = `#b07a4f`,
  x3 = `#4d8ea8`,
  S3 = `#bfd09c`,
  C3 = `#f0641e`;
function w3(e, t = 900) {
  let n = document.createElement(`canvas`);
  n.width = n.height = t;
  let r = n.getContext(`2d`),
    i = e.size,
    a = (e) => (e / i + 0.5) * t;
  ((r.fillStyle = y3), r.fillRect(0, 0, t, t));
  let o = Math.ceil(t / 6);
  r.fillStyle = S3;
  for (let n = 0; n < o; n++)
    for (let a = 0; a < o; a++) {
      let o = (((a + 0.5) * 6) / t - 0.5) * i,
        s = (((n + 0.5) * 6) / t - 0.5) * i,
        c = e.woods(o, s),
        l = e.brush(o, s);
      c > 0.4
        ? r.fillRect(a * 6, n * 6, 6, 6)
        : l > 0.6 && (a + n) % 2 && ((r.globalAlpha = 0.55), r.fillRect(a * 6 + 1, n * 6 + 1, 3, 3), (r.globalAlpha = 1));
    }
  let s = new Float32Array(221 ** 2),
    c = t / 220,
    l = 1e9,
    u = -1e9;
  for (let t = 0; t <= 220; t++)
    for (let n = 0; n <= 220; n++) {
      let r = e.heightAt((n / 220 - 0.5) * i * 0.998, (t / 220 - 0.5) * i * 0.998);
      ((s[t * 221 + n] = r), (l = Math.min(l, r)), (u = Math.max(u, r)));
    }
  ((r.strokeStyle = b3), (r.lineCap = `round`));
  if (e.flood !== null) {
    r.fillStyle = x3;
    for (let e = 0; e < 220; e++) for (let t = 0; t < 220; t++) s[e * 221 + t] < -0.02 && r.fillRect(t * c - 0.3, e * c - 0.3, c + 0.6, c + 0.6);
  }
  let G = e.region.contour || (e.region.peaks ? 4 : 1.5);
  for (let e = Math.ceil(l / G) * G, t = Math.round(e / G); e < u; e += G, t++) {
    let n = t % 5 == 0;
    ((r.lineWidth = n ? 1.9 : 0.85), (r.globalAlpha = n ? 0.95 : 0.62), r.beginPath());
    for (let t = 0; t < 220; t++)
      for (let n = 0; n < 220; n++) {
        let i = s[t * 221 + n] - e,
          a = s[t * 221 + n + 1] - e,
          o = s[(t + 1) * 221 + n] - e,
          l = s[(t + 1) * 221 + n + 1] - e,
          u = [];
        (i * a < 0 && u.push([n + i / (i - a), t]),
          a * l < 0 && u.push([n + 1, t + a / (a - l)]),
          o * l < 0 && u.push([n + o / (o - l), t + 1]),
          i * o < 0 && u.push([n, t + i / (i - o)]),
          u.length >= 2 && (r.moveTo(u[0][0] * c, u[0][1] * c), r.lineTo(u[1][0] * c, u[1][1] * c)),
          u.length === 4 && (r.moveTo(u[2][0] * c, u[2][1] * c), r.lineTo(u[3][0] * c, u[3][1] * c)));
      }
    r.stroke();
  }
  ((r.globalAlpha = 1), (r.strokeStyle = e.region.creek.dry ? `#dcb98a` : x3), (r.lineWidth = 7), (r.lineJoin = `round`), r.beginPath());
  for (let t = -i / 2; t <= i / 2; t += 6) r.lineTo(a(t), a(e.creekZ(t)));
  (r.stroke(), (r.fillStyle = x3));
  if (e.flood === null) for (let n of e.ponds) (r.beginPath(), r.ellipse(a(n.x), a(n.z), (n.r / i) * t * 1.1, (n.r / i) * t, 0.3, 0, 7), r.fill());
  for (let t of e.roads)
    for (let [e, n, i] of [
      [6.5, v3, []],
      [3.6, `#f6f4e6`, []],
    ])
      ((r.strokeStyle = n),
        (r.lineWidth = e),
        r.setLineDash(i),
        r.beginPath(),
        t.forEach((e) => r.lineTo(a(e[0]), a(e[1]))),
        r.stroke());
  ((r.strokeStyle = v3), (r.lineWidth = 2), r.setLineDash([12, 5, 2, 5]));
  let d = a(-i / 2 + 24);
  return (r.strokeRect(d, d, t - 2 * d, t - 2 * d), r.setLineDash([]), n);
}
var T3 = {
  camp: (e) => {
    (e.beginPath(), e.moveTo(-8, 6), e.lineTo(0, -8), e.lineTo(8, 6), e.closePath(), e.fill());
  },
  windmill: (e) => {
    e.beginPath();
    for (let t = 0; t < 6; t++) {
      let n = t * 1.047;
      (e.moveTo(0, -3), e.lineTo(Math.cos(n) * 7, -3 + Math.sin(n) * 7));
    }
    (e.moveTo(0, -3), e.lineTo(0, 9), e.stroke());
  },
  feeder: (e) => {
    (e.fillRect(-4, -7, 8, 8), e.beginPath(), e.moveTo(-3, 1), e.lineTo(-6, 8), e.moveTo(3, 1), e.lineTo(6, 8), e.stroke());
  },
  blind: (e) => {
    (e.strokeRect(-6, -8, 12, 8), e.beginPath(), e.moveTo(-5, 0), e.lineTo(-5, 8), e.moveTo(5, 0), e.lineTo(5, 8), e.stroke());
  },
  ruin: (e) => {
    (e.beginPath(),
      e.moveTo(-7, 6),
      e.lineTo(-7, -5),
      e.lineTo(-1, -5),
      e.moveTo(3, -5),
      e.lineTo(7, -5),
      e.lineTo(7, 6),
      e.stroke());
  },
  cairn: (e) => {
    (e.beginPath(), e.moveTo(-7, 6), e.lineTo(0, -7), e.lineTo(7, 6), e.closePath(), e.stroke());
  },
};
function E3(
  e,
  t,
  n,
  { known: r = [], player: i, animals: a = [], waypoint: o, scent: s, trail: c, size: l = 900, labels: u = !0, car } = {},
) {
  let d = (e.width = e.height = l),
    f = e.getContext(`2d`),
    p = (d / 900) * X((900 / (e.clientWidth || 700)) * 0.8, 1, 2.2),
    m = n.size,
    h = (e) => (e / m + 0.5) * d;
  if ((f.drawImage(t, 0, 0, d, d), s)) {
    let e = Math.atan2(s.wx, s.wz),
      t = (s.reach / m) * d;
    (f.save(), f.translate(h(s.x), h(s.z)), f.rotate(-e));
    let n = f.createLinearGradient(0, 0, 0, t);
    (n.addColorStop(0, `rgba(240,100,30,.5)`),
      n.addColorStop(1, `rgba(240,100,30,0)`),
      (f.fillStyle = n),
      f.beginPath(),
      f.moveTo(0, 0),
      f.lineTo(-t * 0.42, t),
      f.lineTo(t * 0.42, t),
      f.fill(),
      f.restore());
  }
  for (let e of n.landmarks) {
    let t = r.includes(e.id) || [`camp`, `windmill`, `pan`].includes(e.type);
    if (
      (f.save(),
      f.translate(h(e.x), h(e.z)),
      f.scale(p * 1.5, p * 1.5),
      (f.strokeStyle = f.fillStyle = v3),
      (f.lineWidth = 2),
      (f.lineCap = `round`),
      t)
    ) {
      if ((T3[e.type](f), u)) {
        ((f.font = `700 13px 'National Park Variable', sans-serif`), (f.lineWidth = 4), (f.strokeStyle = y3));
        let t = e.x < m * 0.18;
        (f.measureText(e.name).width,
          (f.textAlign = t ? `left` : `right`),
          f.strokeText(e.name, t ? 12 : -12, 4),
          f.fillText(e.name, t ? 12 : -12, 4));
      }
    } else
      ((f.font = `800 17px 'National Park Variable', sans-serif`),
        (f.textAlign = `center`),
        (f.globalAlpha = 0.6),
        f.fillText(`?`, 0, 6));
    f.restore();
  }
  if (c?.length) {
    f.fillStyle = C3;
    for (let e of c) (f.beginPath(), f.arc(h(e[0]), h(e[1]), 2.4 * p, 0, 7), f.fill());
  }
  for (let e of a)
    ((f.fillStyle = e.dead ? `#9b1c1c` : C3),
      (f.strokeStyle = v3),
      (f.lineWidth = 2 * p),
      f.beginPath(),
      f.arc(h(e.x), h(e.z), 7 * p, 0, 7),
      f.fill(),
      f.stroke(),
      (f.font = `700 ${16 * p}px 'National Park Variable', sans-serif`),
      (f.textAlign = `left`),
      (f.lineWidth = 4 * p),
      (f.strokeStyle = y3),
      f.strokeText(e.label, h(e.x) + 11 * p, h(e.z) + 5 * p),
      (f.fillStyle = v3),
      f.fillText(e.label, h(e.x) + 11 * p, h(e.z) + 5 * p));
  if (car) {
    let x = h(car.x), y = h(car.z);
    ((f.fillStyle = `#5a1616`), (f.strokeStyle = `#fff`), (f.lineWidth = 2 * p), f.beginPath(), f.rect(x - 9 * p, y - 6 * p, 18 * p, 12 * p), f.fill(), f.stroke());
    ((f.font = `700 ${14 * p}px 'National Park Variable', sans-serif`), (f.textAlign = `left`), (f.lineWidth = 4 * p), (f.strokeStyle = y3), f.strokeText(n.safari ? `Truck` : `Side-by-side`, x + 13 * p, y - 6 * p), (f.fillStyle = v3), f.fillText(n.safari ? `Truck` : `Side-by-side`, x + 13 * p, y - 6 * p));
  }
  if (o) {
    ((f.strokeStyle = C3), (f.lineWidth = 4 * p));
    let e = h(o[0]),
      t = h(o[1]),
      n = 9 * p;
    (f.beginPath(), f.moveTo(e - n, t - n), f.lineTo(e + n, t + n), f.moveTo(e + n, t - n), f.lineTo(e - n, t + n), f.stroke());
  }
  i &&
    (f.save(),
    f.translate(h(i.x), h(i.z)),
    f.rotate(Math.PI - i.yaw),
    f.scale(p, p),
    (f.fillStyle = C3),
    (f.strokeStyle = `#fff`),
    (f.lineWidth = 3),
    f.beginPath(),
    f.moveTo(0, -15),
    f.lineTo(10, 11),
    f.lineTo(0, 5),
    f.lineTo(-10, 11),
    f.closePath(),
    f.fill(),
    f.stroke(),
    f.restore());
}
var e6 = (e) => String(e).replace(/[&<>"']/g, (e) => `&#${e.charCodeAt(0)};`),
  t6 = (e) => `$${Math.round(e).toLocaleString()}`,
  n6 = (e) => new Date(e).toLocaleDateString(void 0, { month: `short`, day: `numeric`, year: `numeric` }),
  r6 = (e) =>
    `<span class="pips" role="img" aria-label="Difficulty ${e} of 5">${[1, 2, 3, 4, 5].map((t) => `<i class="${t <= e ? `on` : ``}"></i>`).join(``)}</span>`,
  i6 = (e, t, n = `menu`) =>
    `<header><h2>${e}</h2>${t ? `<span class="cash">${t}</span>` : ``}<button class="x" data-do="${n}" aria-label="Close">${p3.close}</button></header>`,
  a6 = [
    [`First light`, 6.6],
    [`Midday`, 12],
    [`Evening`, 16.8],
    [`Night`, 20.8],
  ],
  o6 = class {
    constructor(e, t) {
      ((this.g = e),
        (this.el = t),
        (this.sel = `free`),
        (this.time = 6.6),
        (this.tab = `weapon`),
        (this.sort = `new`),
        (this.name = null),
        t.addEventListener(`click`, (t) => {
          let n = t.target.closest(`[data-do]`);
          if (!n || n.disabled) return;
          (e.audio.start(), e.audio.ui());
          let [r, ...i] = n.dataset.do.split(`:`);
          this[`do_${r}`]?.(...i);
        }),
        t.addEventListener(`input`, (t) => {
          let n = t.target.dataset?.set;
          n && ((e.settings[n] = Number(t.target.value)), e.applySettings());
        }));
    }
    show(e, t) {
      (e !== `journal` && e !== `animal` && e !== `fit` && this.g.show && this.g.showcase(null), (this.name = e), (this.el.innerHTML = t));
    }
    close() {
      ((this.name = null), (this.el.innerHTML = ``));
    }
    topo() {
      return this.baseFor === this.g.world.region ? this.base : ((this.baseFor = this.g.world.region), (this.base = w3(this.g.world.terrain)));
    }
    do_menu() {
      if (this.g.hunt) return this.do_pause();
      this.menu();
    }
    menu() {
      let e = this.g.save,
        t = r4(e.xp),
        n = n4(t),
        r = n4(t + 1);
      this.g.showcase(null);
      let i = (e, t) => `<button data-do="${e}">${t}</button>`;
      this.show(
        `menu`,
        `<div class="menu"><div><h1>Hunting<br>Grounds</h1><nav><button class="go" data-do="board">Go hunting</button>${i(`shop:weapon`, `Outfitter`)}${i(`journal`, `Hunting journal`)}${i(`guide`, `Field guide`)}${i(`record`, `Career record`)}${i(`ranch`, e.ranch ? `My ranch` : `Build your own ranch`)}${i(`saves`, `Saved careers`)}${i(`settings`, `Settings`)}</nav></div><div class="who"><b>${e6(e.name)}</b><span>${rankName(e)}, level ${t}</span><span class="bar" role="img" aria-label="${e.xp - n} of ${r - n} XP to the next level"><i style="width:${((e.xp - n) / (r - n)) * 100}%"></i></span><span>${t6(e.money)}</span><span>Reputation ${e.rep}</span>${e.unethical ? `<span class="shame">Unethical hunter</span>` : ``}</div></div>`,
      );
    }
    do_board() {
      if (this.g.save.region === `ranch`) return this.g.travel(this.g.save.home || `texas`);
      let e = this.g.save,
        t = r4(e.xp),
        n = this.g.world.region;
      let rid = e.region;
      (g4(T2[this.sel], e) && (this.sel === `free` || (T2[this.sel].region || `texas`) === rid)) || (this.sel = `free`);
      let r = T2[this.sel],
        i = Object.keys(ry).filter((t) => e.owned.includes(t)),
        a = r.lend;
      i.includes(e.weapon) || (e.weapon = i[0]);
      let o = this.el.querySelector(`.missions`)?.scrollTop || 0,
        s = Object.entries(T2)
          .filter(([n, r]) => n === `free` || (r.region || `texas`) === rid)
          .map(([n, r]) => {
            let i = g4(r, e),
              a = e.missions[n]?.done;
            return `<button class="mis ${n === this.sel ? `sel` : ``} ${i ? `` : `lock`}" ${i ? `data-do="pick:${n}"` : `disabled`}><b>${r.name}</b><span class="pay">${r.open ? `Free hunt` : t6(r.pay * (a ? 0.4 : 1))}</span><small>${i ? (r.open ? `Any species, any time` : r.goals.map((e) => e.text).join(`, `) + (r.time ? `, ${r.time / 60} min` : ``)) : t < r.level ? `Opens at level ${r.level}` : r.after && !e.missions[r.after]?.done ? `Finish ${T2[r.after].name} first` : `Needs ${r.rep} reputation`}</small><span class="lv">${a ? `Done ${a > 1 ? a + `x` : ``}` : r6(r.difficulty)}</span></button>`;
          })
          .join(``);
      (this.show(
        `board`,
        `<section class="sheet">${i6(`Select hunt`, t6(e.money))}<div class="board"><div class="mapside"><canvas></canvas><button class="wherebtn" data-do="where"><b>${n.tab || n.name}</b><span>Change map</span></button><div class="cap"><span>${n.name}<br><small>${seaLine(rid, e)}</small></span><span>${n.place}</span></div></div><div class="plan"><div class="missions">${s}</div><div class="load"><p>${r.open && n.safari ? `No list, no clock. Themba finds the tracks, you choose.` : r.brief}</p>${r.start === void 0 ? `<div class="seg" role="group" aria-label="Start time">${a6.map(([e, t]) => `<button data-do="time:${t}" aria-pressed="${this.time === t}">${e}</button>`).join(``)}</div>` : ``}<div class="seg" role="group" aria-label="Weapon">${a && !i.includes(a) ? `<button aria-pressed="true">${ry[a].name} (on loan)</button>` : i.map((t) => `<button data-do="carry:${t}" aria-pressed="${(a || e.weapon) === t}">${ry[t].name}</button>`).join(``)}</div>${this.scopeRow(a || e.weapon, r.lendScope)}${this.canRow(a || e.weapon)}<button class="btn" data-do="start">Head out</button></div></div></div></section>`,
      ),
        (this.el.querySelector(`.missions`).scrollTop = o),
        E3(this.el.querySelector(`canvas`), this.topo(), n, { known: e.landmarks }));
    }
    scopeRow(w, lent) {
      let e = this.g.save, on = lent || (e.scopes[w] && e.owned.includes(e.scopes[w]) ? e.scopes[w] : ``), have = Object.keys(SCOPES).filter((k) => (e.owned.includes(k) && SCOPES[k].fits.includes(w)) || k === lent);
      if (!have.length) return ``;
      return `<div class="seg" role="group" aria-label="Scope">${lent ? `` : `<button data-do="mount::${w}" aria-pressed="${!on}">Factory sight</button>`}${(lent ? [lent] : have).map((k) => `<button ${lent ? `` : `data-do="mount:${k}:${w}"`} aria-pressed="${on === k}">${SCOPES[k].name}${lent ? ` (on loan)` : ``}</button>`).join(``)}</div>`;
    }
    canRow(w) {
      let e = this.g.save, on = e.cans[w], have = Object.keys(CANS).filter((k) => e.owned.includes(k) && CANS[k].fits.includes(w));
      return have.length ? `<div class="seg" role="group" aria-label="Silencer"><button data-do="can::${w}" aria-pressed="${!on}">No silencer</button>${have.map((k) => `<button data-do="can:${k}:${w}" aria-pressed="${on === k}">${CANS[k].name}</button>`).join(``)}</div>` : ``;
    }
    do_can(k, w) {
      let e = this.g.save, top = this.el.querySelector(`.body`)?.scrollTop, side = this.el.querySelector(`.load`)?.scrollTop;
      (k ? mountCan(e, k, w) : delete e.cans[w], this.g.persist());
      this.name === `shop` ? (this.do_shop(), (this.el.querySelector(`.body`).scrollTop = top)) : (this.do_board(), (this.el.querySelector(`.load`).scrollTop = side));
    }
    do_mount(k, w) {
      let e = this.g.save, top = this.el.querySelector(`.body`)?.scrollTop;
      (k ? mountScope(e, k, w) : delete e.scopes[w], this.g.persist(), this.name === `shop` ? (this.do_shop(), (this.el.querySelector(`.body`).scrollTop = top)) : this.do_board());
    }
    do_travel(k) {
      k !== this.g.save.region && Tv[k] && (tripPaid(this.g.save, k) ? this.g.travel(k) : this.tripCard(k));
    }
    do_pick(e) {
      ((this.sel = e), this.do_board());
    }
    do_time(e) {
      ((this.time = Number(e)), this.do_board());
    }
    do_carry(e) {
      (T2[this.sel].lend || ((this.g.save.weapon = e), this.g.persist()), this.do_board());
    }
    do_start() {
      let e = T2[this.sel];
      this.g.startHunt({ mission: this.sel, weapon: this.g.save.weapon, hour: e.start ?? this.time });
    }
    do_shop(e) {
      this.tab = e || this.tab;
      let t = this.g.save,
        n = r4(t.xp),
        r = {
          weapon: [`Weapons`, [`weapon`]],
          scope: [`Scopes`, [`scope`]],
          muzzle: [`Silencers`, [`muzzle`]],
          drone: [`Drones`, [`drone`]],
          field: [`Field gear`, [`field`]],
          garage: [`Vehicles`, []],
          optic: [`Optics`, [`binos`, `range`]],
          call: [`Calls`, [`call`]],
          wear: [`Clothing`, []],
        },
        i = r[this.tab][1],
        a = (e, t) => `<span>${e}</span><i><b style="width:${Math.min(100, Math.max(4, t * 100))}%"></b></i>`,
        o = Object.entries(ay)
          .filter(([, e]) => i.includes(e.slot))
          .map(([e, r]) => {
            let i = t.owned.includes(e),
              o = r.slot === `weapon`;
            return `<article class="good-i">${o ? `<div class="pic"><img alt="" src="${this.g.weaponShot(e)}"></div>` : ``}<h3>${r.name}</h3>${o ? `<span class="muted">${r.cal}, ${r.mag} in the ${r.kind === `bow` ? `quiver` : `magazine`}</span><div class="bars">${a(`Power`, Math.sqrt((r.power * (r.pellets ? 3 : 1)) / 3.3))}${a(`Reach`, r.kind === `rifle` ? r.zero / 190 : r.zero / 120)}${a(`Accuracy`, r.kind === `shotgun` ? 0.3 : 1.15 - r.moa / 6)}${a(`Quiet`, 1 - (r.noise * (CANS[t.cans[e]]?.quiet || 1)) / 400)}</div>` : ``}${r.slot === `scope` ? `<span class="muted">${r.zoom[0]}-${r.zoom[1]}x. Fits: ${r.fits.map((k) => ry[k].name.toLowerCase()).join(`, `)}</span>` : ``}${r.slot === `muzzle` ? `<span class="muted">Heard ${Math.round((1 - r.quiet) * 100)}% less far, ${Math.round((1 - r.kick) * 100)}% less kick. Fits: ${r.fits.map((k) => ry[k].name.toLowerCase()).join(`, `)}</span>` : ``}<p>${r.desc}</p>${r.slot === `muzzle` && i ? `<div class="seg" role="group" aria-label="Mount on">${r.fits.filter((k) => t.owned.includes(k)).map((k) => `<button data-do="can:${t.cans[k] === e ? `` : e}:${k}" aria-pressed="${t.cans[k] === e}">${t.cans[k] === e ? `On the ` : `Put on `}${ry[k].name.toLowerCase()}</button>`).join(``) || `<span class="muted">You do not own a gun it fits yet.</span>`}</div>` : ``}${r.slot === `scope` && i ? `<div class="seg" role="group" aria-label="Mount on">${r.fits.filter((k) => t.owned.includes(k)).map((k) => `<button data-do="mount:${t.scopes[k] === e ? `` : e}:${k}" aria-pressed="${t.scopes[k] === e}">${t.scopes[k] === e ? `On the ` : `Put on `}${ry[k].name.toLowerCase()}</button>`).join(``) || `<span class="muted">You do not own a gun it fits yet.</span>`}</div>` : ``}<div class="row"><span class="price">${r.price ? t6(r.price) : `Yours`}</span>${i ? (o ? (t.weapon === e ? `<span class="good"><b>Carrying</b></span>` : `<button class="btn alt sm" data-do="equip:${e}">Carry this</button>`) : `<span class="good"><b>Owned</b></span>`) : r.needs && !t.owned.includes(r.needs) ? `<span class="muted">Needs the ${iy[r.needs].name.toLowerCase()}</span>` : n < r.level ? `<span class="muted">Opens at level ${r.level}</span>` : t.money < r.price ? `<span class="muted">${t6(r.price - t.money)} short</span>` : `<button class="btn sm" data-do="buy:${e}">Buy</button>`}</div></article>`;
          })
          .join(``);
      this.show(
        `shop`,
        `<section class="sheet">${i6(`Outfitter`, t6(t.money))}<div class="tabs" role="tablist">${Object.entries(r)
          .map(([e, t]) => `<button role="tab" aria-selected="${e === this.tab}" data-do="shop:${e}">${t[0]}</button>`)
          .join(``)}</div><div class="body"><div class="goods">${o}</div></div></section>`,
      );
    }
    do_buy(e) {
      let t = this.el.querySelector(`.body`).scrollTop,
        v = this.g.save;
      (_4(v, e) && (SCOPES[e] && SCOPES[e].fits.includes(v.weapon) && !v.scopes[v.weapon] && mountScope(v, e, v.weapon), CANS[e]?.fits.includes(v.weapon) && !v.cans[v.weapon] && mountCan(v, e, v.weapon), this.g.audio.ui(`buy`), this.g.persist()),
        this.do_shop(),
        (this.el.querySelector(`.body`).scrollTop = t));
    }
    do_equip(e) {
      let t = this.el.querySelector(`.body`).scrollTop;
      ((this.g.save.weapon = e), this.g.persist(), this.do_shop(), (this.el.querySelector(`.body`).scrollTop = t));
    }
    do_journal(e) {
      let t = [...this.g.save.journal];
      if ((this.sort === `best` ? t.sort((e, t) => t.rating - e.rating) : t.reverse(), !t.length)) {
        this.show(
          `journal`,
          `<section class="sheet center">${i6(`Hunting journal`)}<div class="body stack"><p>Nothing here yet. Every animal you tag goes in the book with its score, and you can look it over in 3D.</p><button class="btn" data-do="board">Go hunting</button></div></section>`,
        );
        return;
      }
      let n = t.find((t) => t.id === e) || t[0],
        r = this.el.querySelector(`.list`)?.scrollTop || 0;
      this.g.showcase(n.g);
      let i = o4.findLastIndex((e) => n.rating >= e[1]);
      (this.show(
        `journal`,
        `<section class="sheet side">${i6(`Hunting journal`)}<div class="plaque"><h3>${e6(n.name || `${gv[n.species].name}, ${n.detail.toLowerCase()}`)}</h3><p><b>${n.text}</b> <span class="tier t${i}">${o4[i][0]}, rated ${n.rating}</span></p><dl class="facts">${[
          [`Weight`, `${n.weight} lb`],
          [`Age`, `${n.age} yr`],
          [`Coat`, n.morph],
          [`Shot`, `${n.dist} yd`],
          [`Weapon`, ry[n.weapon]?.cal || n.weapon],
          [`Date`, n6(n.date)],
          ...(n.poached ? [[`Status`, `Protected, taken illegally`]] : []),
        ]
          .map(([e, t]) => `<div><dt>${e}</dt><dd>${e6(t)}</dd></div>`)
          .join(
            ``,
          )}</dl></div><div class="tabs"><button aria-selected="${this.sort === `new`}" data-do="sort:new">Newest</button><button aria-selected="${this.sort === `best`}" data-do="sort:best">Best rated</button></div><div class="list body" style="padding:0">${t.map((e) => `<button class="entry ${e === n ? `sel` : ``}" data-do="journal:${e.id}"><b>${e6(e.name || `${gv[e.species].short}, ${e.detail.toLowerCase()}`)}</b><span class="tier">${e.rating}</span><small>${e.text}, ${n6(e.date)}</small></button>`).join(``)}</div></section>`,
      ),
        (this.el.querySelector(`.list`).scrollTop = r));
    }
    do_sort(e) {
      ((this.sort = e), this.do_journal());
    }
    do_record() {
      let e = this.g.save,
        t = e.stats,
        n = r4(e.xp),
        r = (e, t) => `<div><b>${t}</b><span>${e}</span></div>`;
      this.show(
        `record`,
        `<section class="sheet">${i6(`Career record`, t6(e.money))}<div class="body"><div class="figs">${r(`${rankName(e)}, ${(n4(n + 1) - e.xp).toLocaleString()} XP to go`, `Level ${n}`)}${r(`Reputation`, e.rep)}${r(`Animals tagged`, e.journal.length)}${r(`Hunts`, t.hunts)}${r(`Shots on target`, t.shots ? Math.min(100, Math.round((t.hits / t.shots) * 100)) + `%` : `None yet`)}${r(`One-shot kills`, t.clean)}${r(`Longest shot`, t.longest ? `${t.longest} yd` : `None yet`)}${r(`Earned`, t6(t.earned))}</div><div class="cols"><div><h3>Personal bests</h3>${Object.entries(
          gv,
        )
          .map(
            ([t, n]) =>
              `<div class="ln"><span>${n.name}</span><b>${e.best[t]?.text || `<span class="muted">Not yet</span>`}</b></div>`,
          )
          .join(``)}</div><div><h3>In the field</h3>${[
          [`Sign read`, t.signs],
          [`Shed antlers found`, t.sheds],
          ...scoutLines(e),
          [`Miles walked`, (t.walked / 1609).toFixed(1)],
          [`Animals spooked`, t.spooked],
          [`Wounded or left behind`, t.lost],
          ...(e.unethical ? [[`Protected animals shot`, e.unethical.n]] : []),
          [`Missions completed`, Object.values(e.missions).reduce((e, t) => e + t.done, 0)],
        ]
          .map(([e, t]) => `<div class="ln"><span>${e}</span><b>${t}</b></div>`)
          .join(``)}</div></div></div></section>`,
      );
    }
    do_saves(e) {
      let t = this.g.slot,
        n = [1, 2, 3]
          .map((e) => {
            let n = e === t ? this.g.save : hy(e);
            if (!n)
              return `<div class="slot"><b>Career ${e}, empty</b><button class="btn alt sm" data-do="new:${e}" style="justify-self:start">Start here</button></div>`;
            let r = r4(n.xp),
              i = this.del === String(e);
            return `<div class="slot"><div><b>${e6(n.name)}</b>${e === t ? ` <span class="good">(playing)</span>` : ``}<br><span class="muted">${rankName(n)}, level ${r}, ${t6(n.money)}, ${n.journal.length} tagged</span></div><div class="row">${e === t ? `<button class="btn alt sm" data-do="copy">Copy save code</button>` : `<button class="btn sm" data-do="load:${e}">Play</button>`}<button class="btn alt sm" data-do="del:${e}">${i ? `Tap again to delete for good` : `Delete`}</button></div></div>`;
          })
          .join(``);
      (this.show(
        `saves`,
        `<section class="sheet small">${i6(`Saved careers`)}<div class="body"><label class="stack" style="margin-bottom:6px"><b>Hunter name</b><input type="text" id="hname" maxlength="24" value="${e6(this.g.save.name)}"></label>${n}<div class="stack" style="margin-top:18px"><b>Move a career between devices</b><p class="muted">Saved on this device as you play. To move, copy the code here and paste it there.</p><textarea id="code" rows="3" placeholder="Paste a save code" aria-label="Save code"></textarea><div class="row"><button class="btn sm" data-do="import">Load code</button><span id="smsg" class="${e === `bad` ? `bad` : `good`}">${{ ok: `Career loaded.`, bad: `That code did not work. Check that you copied all of it.` }[e] || ``}</span></div>${uy ? `` : `<p class="bad">This device is blocking storage, so progress will be lost when you close the page. Copy your save code before you leave.</p>`}</div></div></section>`,
      ),
        this.el.querySelector(`#hname`).addEventListener(`change`, (e) => {
          ((this.g.save.name = e.target.value.trim() || `Hunter`), this.g.persist());
        }));
    }
    do_load(e) {
      (this.g.useSlot(Number(e)), this.do_saves());
    }
    do_new(e) {
      (this.g.useSlot(Number(e), !0), this.do_saves());
    }
    do_del(e) {
      this.del === e
        ? ((this.del = null), _y(e), Number(e) === this.g.slot && this.g.useSlot(Number(e), !0), this.do_saves())
        : ((this.del = e), this.do_saves());
    }
    async do_copy() {
      let e = xy(this.g.save),
        t = this.el.querySelector(`#code`),
        n = this.el.querySelector(`#smsg`);
      ((t.value = e), t.select());
      try {
        (await navigator.clipboard.writeText(e), (n.textContent = `Copied.`));
      } catch {
        n.textContent = `Select the code above and copy it.`;
      }
    }
    do_import() {
      let e = Sy(this.el.querySelector(`#code`).value);
      if (e) ((this.g.save = e), this.g.persist(), (e.region === `ranch` || Tv[e.region] !== this.g.world.region) && ((this.g.ranchKey = 0), this.g.rebuild()), this.do_saves(`ok`));
      else {
        let e = this.el.querySelector(`#smsg`);
        ((e.className = `bad`), (e.textContent = `That code did not work. Check that you copied all of it.`));
      }
    }
    do_settings() {
      let e = this.g.settings,
        t = (t, n, r) =>
          `<div class="ln"><span>${n}<br><small class="muted">${r}</small></span><button class="sw" role="switch" aria-checked="${!!e[t]}" aria-label="${n}" data-do="flip:${t}"></button></div>`,
        n = (t, n, r, i) =>
          `<label class="ln"><span>${n}</span><input type="range" min="${r}" max="${i}" step=".05" value="${e[t]}" data-set="${t}"></label>`,
        r = this.g.input.touch
          ? [
              [`Walk`, `Left thumb`],
              [`Run`, `Slide past the ring`],
              [`Look`, `Drag on the right`],
              [`Steady the gun`, `Hold left thumb while aiming`],
              [`Fire`, `Right thumb`],
              [`Zoom`, `Zoom button, or pinch`],
            ]
          : [
              [`Walk`, `W A S D`],
              [`Run, or hold breath when aiming`, `Shift`],
              [`Aim`, `Right-click`],
              [`Fire`, `Left-click`],
              [`Crouch, then prone`, `C`],
              [`Binoculars`, `B`],
              [`Use, read sign`, `E`],
              [`Animal calls`, `Q`],
              [`Reload`, `R`],
              [`Let time pass`, `T`],
              [`Map`, `M`],
              [`Zoom`, `Scroll or Z`],
              [`Drone up, down`, `Space, C`],
              [`Launch or land drone`, `G`],
              [`Thermal view`, `V`],
              [`Work out a sound`, `L`],
            ];
      this.show(
        `settings`,
        `<section class="sheet small">${i6(`Settings`)}<div class="body"><div class="ln"><span>Graphics</span><div class="seg">${[`auto`, `low`, `medium`, `high`].map((t) => `<button data-do="quality:${t}" aria-pressed="${e.quality === t}" ${this.g.hunt ? `disabled` : ``}>${t[0].toUpperCase() + t.slice(1)}</button>`).join(``)}</div></div>${this.g.hunt ? `<p class="muted">Graphics can be changed back at the lodge.</p>` : ``}${n(`sens`, `Look speed`, 0.3, 2.5)}${n(`volume`, `Sound`, 0, 1)}${n(`music`, `Menu music`, 0, 1)}${t(`assist`, `Aim help`, `Starts your aim on an animal you are already facing`)}${t(`killcam`, `Bullet camera`, `Follows a long shot that is going to count`)}${t(`invert`, `Invert look`, `Drag up to look down`)}<h3 style="margin:20px 0 4px">Controls</h3>${r.map(([e, t]) => `<div class="ln"><span>${e}</span><kbd>${t}</kbd></div>`).join(``)}</div></section>`,
      );
    }
    do_flip(e) {
      ((this.g.settings[e] = !this.g.settings[e]), this.g.applySettings());
      let t = this.el.querySelector(`.body`).scrollTop;
      (this.do_settings(), (this.el.querySelector(`.body`).scrollTop = t));
    }
    do_quality(e) {
      ((this.g.settings.quality = e), this.g.applySettings(), this.g.rebuild().then(() => this.do_settings()));
    }
    do_pause() {
      let e = this.g.hunt;
      e &&
        this.show(
          `pause`,
          `<section class="sheet center"><header><h2>Paused</h2><button class="x" data-do="resume" aria-label="Resume">${p3.close}</button></header><div class="body stack"><p><b>${e.run.m.name}</b><br><span class="muted">${e.haul.length} tagged, ${t6(e.stat.money)} earned so far</span></p><div class="pausebtns"><button class="btn" data-do="resume">Resume</button><button class="btn alt" data-do="map">Map</button><button class="btn alt" data-do="guide">Field guide</button>${this.g.world.region.ranch ? `<button class="btn alt" data-do="plan">Plan and build</button>` : ``}<button class="btn alt" data-do="hud">Screen layout</button><button class="btn alt" data-do="settings">Settings</button><button class="btn alt" data-do="leave">End hunt</button></div></div></section>`,
        );
    }
    do_resume() {
      (this.close(), this.g.resume());
    }
    do_leave() {
      this.g.endHunt();
    }
    do_map() {
      let e = this.g.hunt,
        t = this.g.player,
        n = this.g.world,
        r = n.sky;
      this.show(
        `map`,
        `<section class="sheet"><header><h2>${n.region.place.split(`,`)[0]}</h2><button class="x" data-do="resume" aria-label="Close map">${p3.close}</button></header><div class="mapfull"><div class="cv"><canvas></canvas></div><aside class="stack">${mapSide(e) || `<p>Tap the map to set a waypoint.</p>`}<p><b>Orange fan</b><br>Where the wind carries your scent.</p><p><b>${r.daylight > 0.5 ? `Daylight` : `Dark`}, wind ${Math.round(r.wind * 2.24)} mph</b><br>${gv[e.run.goals[0]?.species]?.tip || gv[n.region.species[0]].tip}</p>${e.waypoint ? `<button class="btn alt sm" data-do="unway">Clear waypoint</button>` : ``}<button class="btn" data-do="resume">Resume</button></aside></div></section>`,
      );
      let i = this.el.querySelector(`canvas`),
        a = n.tracks.trail
          ? n.tracks.list
              .filter((e) => e.a === n.tracks.trail && e.seen)
              .filter((e, t) => t % 3 == 0)
              .map((e) => [e.x, e.z])
          : [];
      (E3(i, this.topo(), n.region, {
        known: [...e.known],
        car: t.ride ? null : { x: e.car.pos.x, z: e.car.pos.z },
        player: { x: t.pos.x, z: t.pos.z, yaw: t.yaw },
        waypoint: e.waypoint,
        scent: { x: t.pos.x, z: t.pos.z, wx: r.windX, wz: r.windZ, reach: 130 * t.mod.smell },
        trail: a,
        animals: n.animals
          .filter((a) => !e.isMarked(a))
          .filter((e) => (e.known && e.tagged > 0 && !e.dead) || (e.dead && !e.harvested && e.seenFall && e.info))
          .map((e) => ({ x: e.pos.x, z: e.pos.z, dead: e.dead, label: e.regular ? e.g.name : gv[e.g.species].short })),
      }),
        mapExtra(i, e),
        i.addEventListener(`click`, (t) => {
          let r = i.getBoundingClientRect(),
            a = n.region.size;
          ((e.waypoint = [((t.clientX - r.left) / r.width - 0.5) * a, ((t.clientY - r.top) / r.height - 0.5) * a]),
            this.do_map());
        }));
    }
    do_unway() {
      ((this.g.hunt.waypoint = null), this.do_map());
    }
    harvest(e, t, n) {
      let r = gv[e.species],
        i = e.tier;
      this.show(
        `harvest`,
        `<section class="tag"><i class="hole"></i><div><h2>${e6(e.name || r.name)}</h2><p>${e.detail}, ${e.age} years old, ${e.morphName.toLowerCase()}</p></div><div><div class="score">${e.scoreText}</div><p class="tier t${i}">${o4[i][0]}, rated ${e.rating} of 100</p></div>${t.isBest ? `<div class="best">${t.prev ? `Personal best, was ${t.prev.text}` : `First ${r.short.toLowerCase()} in the book`}</div>` : t.prev ? `<div class="muted">Your best is ${t.prev.text}</div>` : ``}${r.photo ? `<p class="bad"><b>Protected animal. This goes on your record, and it earns nothing.</b></p>` : ``}<div class="earn"><span>${t6(t.money)}</span><span>${t.xp} XP</span><span>+${t.rep} rep</span></div><dl class="facts">${[
          [`Weight`, `${e.weight < 10 ? e.weight.toFixed(1) : Math.round(e.weight)} lb`],
          [`Distance`, `${Math.round(n.dist * p4)} yd`],
          [`Placement`, f4[n.zone]],
          [`Shots`, n.shots],
        ]
          .map(([e, t]) => `<div><dt>${e}</dt><dd>${t}</dd></div>`)
          .join(
            ``,
          )}</dl>${t.bonus.length ? `<ul>${t.bonus.map(([e, t]) => `<li><span>${e}</span><b>+${t}% XP</b></li>`).join(``)}</ul>` : ``}<button class="btn" data-do="tagged">Tag it</button></section>`,
      );
    }
    do_tagged() {
      (this.close(), this.g.cardDone());
    }
    summary(e) {
      let t = this.g.save,
        n = r4(t.xp),
        r = v4(e.lvl0, n);
      this.show(
        `summary`,
        `<section class="sheet small">${i6(e.payout ? `Mission complete` : e.run.failed ? `Mission failed` : `Hunt over`, t6(t.money))}<div class="body stack"><div class="figs" style="margin:0">${[
          [`Earned`, t6(e.stat.money)],
          [`XP`, e.stat.xp],
          [`Reputation`, (e.stat.rep >= 0 ? `+` : ``) + e.stat.rep],
        ]
          .map(([e, t]) => `<div><b>${t}</b><span>${e}</span></div>`)
          .join(
            ``,
          )}</div>${n > e.lvl0 ? `<p class="good"><b>You reached level ${n}.</b>${r.length ? `<br>Now open: ${r.join(`, `)}` : ``}</p>` : ``}${e.run.failed ? `<p class="bad">${e.run.m.name} failed: ${e.run.failed.toLowerCase()}.</p>` : ``}${e.lost ? `<p class="bad">${e.lost} animal${e.lost > 1 ? `s` : ``} hit and not recovered. That cost you ${e.lost * 3} reputation.</p>` : ``}<div>${e.haul.length ? e.haul.map((e) => `<div class="ln"><span><b>${e6(e.name || gv[e.species].name)}</b><br><span class="muted">${e.text}</span></span><b>${e.rating}</b></div>`).join(``) : `<p class="muted">Nothing tagged this trip.</p>`}</div>${this.ranchNews()}<div class="row">${this.g.world.region.ranch ? `<button class="btn" data-do="ranch:office">Ranch office</button>` : `<button class="btn" data-do="board">Hunt again</button>${t.ranch ? `<button class="btn alt" data-do="ranch:office">My ranch</button>` : ``}`}<button class="btn alt" data-do="shop:weapon">Outfitter</button><button class="btn alt" data-do="menu">Lodge</button></div></div></section>`,
      );
    }
  },
  s6 = (e) => document.getElementById(e),
  c6 = () => new Promise((e) => setTimeout(e, 30)),
  l6 = new (class {
    async boot() {
      let e = (e, t) => {
          ((s6(`bootbar`).style.width = e + `%`), t && (s6(`bootmsg`).textContent = t));
        },
        t;
      ((this.settings = yy()),
        (this.slot = vy() || 1),
        (this.save = hy(this.slot) || fy()),
        (this.audio = new ny(this.settings)),
        (this.input = new ey(s6(`view`))),
        (this.state = `menu`),
        (this.res = 1),
        (this.ft = 16),
        (this.menuT = 0),
        await c6());
      try {
        t = this.renderer = new e0({ canvas: s6(`view`), antialias: !0, powerPreference: `high-performance` });
      } catch {
        s6(`bootmsg`).textContent =
          `This device could not start 3D graphics. Turn on hardware acceleration or try another browser.`;
        return;
      }
      ((t.toneMapping = 7),
        (t.toneMappingExposure = 1.02),
        (t.shadowMap.enabled = !0),
        (t.shadowMap.type = 1),
        t.setClearColor(1450267),
        s6(`view`).addEventListener(`webglcontextlost`, (e) => {
          (e.preventDefault(), this.persist(), location.reload());
        }),
        e(25, `Walking the fence line`),
        await c6(),
        this.makeWorld(),
        e(80, `Glassing the pasture`),
        await c6(),
        (this.hud = new _3(this, s6(`hud`))),
        (this.ui = new o6(this, s6(`ui`))),
        this.bind(),
        this.resize(),
        addEventListener(`resize`, () => this.resize()),
        this.menuScene(),
        this.frame(1 / 60),
        e(100),
        this.ui.menu(),
        await document.fonts?.load(`700 16px 'National Park Variable'`).catch(() => {}),
        (s6(`boot`).style.opacity = 0),
        setTimeout(() => s6(`boot`).remove(), 700),
        navigator.storage?.persist?.().catch(() => {}));
      let n = performance.now(),
        r = (e) => {
          requestAnimationFrame(r);
          let t = e - n;
          ((n = e), t <= 0 || (this.adapt(t), this.frame(Math.min(0.05, t / 1e3))));
        };
      requestAnimationFrame(r);
    }
    get quality() {
      let e = this.settings.quality;
      return e === `auto`
        ? matchMedia(`(pointer: coarse)`).matches
          ? (navigator.hardwareConcurrency || 4) >= 6
            ? `medium`
            : `low`
          : `high`
        : e;
    }
    makeWorld() {
      ((this.q = Cv[this.quality]),
        (this.world = new wv(regionOf(this.save), this.q)),
        document.body.classList.toggle(`safari`, !!this.world.region.safari),
        (this.world.audio = this.audio),
        (this.world.sky.onThunder = (e) => this.audio.thunder(e)),
        (this.player = new o2(this.world, this.input, this.settings)),
        (this.showAt = this.findShowPlace()));
    }
    async rebuild() {
      this.showcase(null);
      let e = this.world,
        t = e.terrain;
      (e.scene.traverse((e) => {
        (e.geometry?.dispose(), e.skeleton?.dispose?.());
        for (let t of [].concat(e.material || [])) (t.map?.dispose(), t.dispose?.());
      }),
        [t.colorTex, t.heightTex, t.grainTex, e.sky.sun.shadow.map].forEach((e) => e?.dispose()),
        this.makeWorld(),
        this.resize(),
        this.menuScene());
    }
    async travel(k) {
      let e = document.createElement(`div`);
      ((e.className = `trip`), (e.innerHTML = `<b>${Tv[k].name}</b><span>${Tv[k].trip}</span>`), document.body.append(e));
      await new Promise((e) => setTimeout(e, 80));
      try {
        ((this.save.region = k), this.persist(), await this.rebuild(), this.ui.do_board());
      } finally {
        e.remove();
      }
    }
    resize() {
      let e = innerWidth,
        t = innerHeight,
        n = this.renderer;
      (n.setPixelRatio(Math.min(devicePixelRatio || 1, this.q.pixel) * this.res), n.setSize(e, t, !1));
      let r = this.world.camera;
      ((r.aspect = e / t), r.updateProjectionMatrix(), (this.hud.key = ``));
    }
    adapt(e) {
      if (document.hidden || e > 250 || ((this.ft += (e - this.ft) * 0.04), (this.adT = (this.adT || 0) + e) < 2200)) return;
      let t = this.world.veg.grass.geometry;
      this.ft > 25
        ? (this.res > 0.62
            ? ((this.res *= 0.86), this.resize())
            : t.instanceCount > 5e3 && (t.instanceCount = Math.round(t.instanceCount * 0.7)),
          (this.adT = 0))
        : this.ft < 14 && this.res < 1 && ((this.res = Math.min(1, this.res * 1.08)), this.resize(), (this.adT = -4e3));
    }
    bind() {
      let e = this.input,
        t = (e) => () => {
          this.state === `hunt` && e();
        };
      (e.on(
        `fire`,
        t(() => this.hunt.fire()),
      ),
        e.on(
          `aim`,
          t(() => {
            this.hunt.fly || ((this.hunt.waiting = !1), this.player.setMode(`aim`));
          }),
        ),
        e.on(
          `binos`,
          t(() => {
            this.hunt.fly || ((this.hunt.waiting = !1), this.player.setMode(`binos`));
          }),
        ),
        e.on(
          `stance`,
          t(() => this.hunt.fly || this.player.toggleStance()),
        ),
        e.on(
          `use`,
          t(() => this.hunt.use()),
        ),
        e.on(
          `reload`,
          t(() => this.hunt.reload()),
        ),
        e.on(
          `wait`,
          t(() => this.hunt.fly || this.hunt.toggleWait()),
        ),
        e.on(
          `call`,
          t(() => this.hunt.fly || this.hud.openCalls()),
        ),
        e.on(
          `drone`,
          t(() => this.hunt.toggleDrone()),
        ),
        e.on(
          `mark`,
          t(() => this.hunt.mark()),
        ),
        e.on(
          `photo`,
          t(() => this.hunt.fly && this.hunt.snap()),
        ),
        e.on(
          `home`,
          t(() => this.hunt.toggleDrone()),
        ),
        e.on(
          `therm`,
          t(() => (this.hunt.fly ? this.hunt.droneView() : thermalNow(this) && (THERMAL.next(), this.hud.fresh()))),
        ),
        e.on(
          `zoom`,
          t(() => this.player.aiming && this.hunt.zoomStep()),
        ));
      for (let n = 1; n < 6; n++)
        e.on(
          `call${n}`,
          t(() => this.hunt.call(this.player.calls[n - 1])),
        );
      (e.on(
        `map`,
        t(() => {
          (this.pause(), this.ui.do_map());
        }),
      ),
        e.on(
          `pause`,
          t(() => {
            (this.pause(), this.ui.do_pause());
          }),
        ),
        e.on(
          `unlock`,
          t(() => {
            (this.pause(), this.ui.do_pause());
          }),
        ),
        e.on(`mapMenu`, () => {
          [`map`, `tent`].includes(this.ui.name) && this.ui.do_resume();
        }),
        e.on(`pauseMenu`, () => {
          [`pause`, `map`, `tent`].includes(this.ui.name)
            ? this.ui.do_resume()
            : (this.ui.name !== `settings` && this.hunt) || this.ui.do_menu();
        }),
        addEventListener(`visibilitychange`, () => {
          (this.audio.suspend(document.hidden),
            document.hidden && (this.persist(), this.state === `hunt` && (this.pause(), this.ui.do_pause())));
        }),
        addEventListener(`pagehide`, () => this.persist()),
        addEventListener(`pointerdown`, () => this.audio.start(), { capture: !0 }),
        addEventListener(`keydown`, () => this.audio.start(), { capture: !0 }));
    }
    persist() {
      gy(this.slot, this.save);
    }
    applySettings() {
      (by(this.settings), this.audio.volume());
    }
    useSlot(e, t) {
      (this.persist(), (this.slot = e), (this.save = (!t && hy(e)) || fy(),
        (this.save.region === `ranch` || Tv[this.save.region] !== this.world.region) && ((this.ranchKey = 0), this.rebuild())), this.persist());
    }
    menuScene() {
      let e = this.world;
      e.onCharge = null;
      (e.clearAnimals(),
        (e.time = 5),
        (e.player = { active: !1, pos: new U(999, 0, 999) }),
        (e.sky.hour = menuHour()),
        (e.sky.windAngle = 1.2),
        e.sky.setWeather(`clear`, !0));
      let P = e.terrain.ponds[0] || e.region.menuAt,
        co = !!e.region.peaks,
        M = e.region.menu,
        sp = M ? M[0] : co ? `elk` : `whitetail`,
        t = new w2(e, sp, P.x + 4, P.z + 23);
      for (let [n, r, i, a] of [
        [M ? M[1] : co ? 77 : 1204, `m`, P.x - 3, P.z + 23],
        [2, `f`, P.x + 2, P.z + 26],
        [3, `f`, P.x + 7, P.z + 24],
        [44, `f`, P.x + 10, P.z + 28],
      ]) {
        let o = new C2(e, l4(sp, n, { sex: r }), t, i, a);
        (t.members.push(o), e.animals.push(o));
      }
      e.region.view && MARSH.menu(e, t);
      ((t.goal = { type: `feed`, x: t.x, z: t.z + 2 }), (t.until = 1e9), e.herds.push(t), (this.state = `menu`), this.hud?.show(!1));
    }
    findShowPlace() {
      let e = this.world,
        t = e.terrain,
        n = null,
        r = -1e9;
      for (let i = -220; i <= 220; i += 11)
        for (let a = -220; a <= 220; a += 11) {
          if (t.waterDepth(i, a) > 0 || t.roadDist(i, a) < 6) continue;
          let o = 14;
          e.veg.near(i, a, 14, (e) => {
            o = Math.min(o, Math.hypot(e.x - i, e.z - a));
          });
          let s = o - t.woods(i, a) * 6 - (1 - t.normalAt(i, a).y) * 120;
          s > r && ((r = s), (n = [i, a]));
        }
      return n;
    }
    showcase(e) {
      if (((this.show &&= (this.show.dispose(), null)), !e)) return;
      let t = (this.show = new v2(d4(e))),
        [n, r] = this.showAt;
      (t.group.position.set(n, this.world.terrain.heightAt(n, r), r), this.world.scene.add(t.group), (this.showT = 0));
    }
    orbit(e, t, n, r, i) {
      let a = this.world.camera,
        o = this.world.terrain,
        s = innerHeight > innerWidth;
      (s && ((n *= 1.75), (i *= 1.5)),
        a.position.set(e.x + Math.sin(r) * n, 0, e.z + Math.cos(r) * n),
        (a.position.y = Math.max(e.y + i, o.heightAt(a.position.x, a.position.z) + o.waterDepth(a.position.x, a.position.z) + 0.35)),
        a.lookAt(e.x, e.y + t, e.z),
        a.fov !== 38 && (a.fov = 38),
        a.setViewOffset(innerWidth, innerHeight, s ? 0 : innerWidth * 0.17, s ? innerHeight * 0.24 : 0, innerWidth, innerHeight),
        (this.offset = !0));
    }
    clearOffset() {
      this.offset && (this.world.camera.clearViewOffset(), (this.offset = !1), this.world.camera.updateProjectionMatrix());
    }
    weaponShot(e) {
      let sid = this.save.scopes?.[e] || ``,
        can = this.save.cans?.[e] || ``,
        key = e + sid + can + (this.save.finish?.[e] || ``) + (this.save.stocks?.[e] || ``);
      if (((this.shots ||= {}), this.shots[key])) return this.shots[key];
      let t = new _i(),
        n = e2(e, sid, can);
      t.add(n, new vd(0xffffff, 0x99907c, 2.4));
      let r = new lf(0xffffff, 3);
      (r.position.set(2, 3, 1), t.add(r));
      let i = new aa().setFromObject(n),
        a = i.getCenter(new U()),
        o = i.getSize(new U()),
        s = Math.max(o.z / 2, ((o.y / 2) * 520) / 130) * 1.04,
        c = new sf(-s, s, (s * 130) / 520, (-s * 130) / 520, 0.1, 10);
      (c.position.set(a.x - 4, a.y + 0.3, a.z), c.lookAt(a));
      let l = new ar(520, 130, { samples: 4 });
      l.texture.colorSpace = ft;
      let u = this.renderer,
        d = u.getClearAlpha();
      (u.setRenderTarget(l), u.setClearAlpha(0), u.clear(), u.render(t, c));
      let f = new Uint8Array(270400);
      (u.readRenderTargetPixels(l, 0, 0, 520, 130, f), u.setRenderTarget(null), u.setClearAlpha(d));
      let p = document.createElement(`canvas`);
      ((p.width = 520), (p.height = 130));
      let m = p.getContext(`2d`),
        h = m.createImageData(520, 130);
      for (let e = 0; e < 130; e++)
        for (let t = 0; t < 2080; t++) {
          let n = f[(129 - e) * 520 * 4 + t];
          h.data[e * 520 * 4 + t] = t % 4 == 3 ? n : 255 * (n / 255) ** (1 / 2.2);
        }
      return (m.putImageData(h, 0, 0), l.dispose(), n.geometry.dispose(), (this.shots[key] = p.toDataURL()));
    }
    startHunt(e) {
      (this.showcase(null),
        this.clearOffset(),
        (this.hunt = new u3(this, e)),
        this.ui.close(),
        this.hud.show(!0),
        (this.state = `hunt`),
        this.input.enable(!0),
        this.input.lock());
      let t = this.hunt.m;
      this.hud.banner(t.name, t.open ? this.world.region.name : t.goals.map((e) => e.text).join(`. `), ``);
    }
    pause() {
      for (let e of [`utv`, `drone`]) this.audio.motor(e, 0);
      ((this.state = `paused`),
        this.input.enable(!1),
        (this.hud.el.hidden = !0),
        this.hud.sc.clearRect(0, 0, 9999, 9999),
        (this.hud.key = ``));
    }
    resume() {
      ((this.state = `hunt`), (this.hud.el.hidden = !1), this.input.enable(!0), this.input.lock());
    }
    showHarvest(e, t, n, r) {
      (this.pause(),
        (this.state = `card`),
        (this.card = { a: e, done: r, t: Math.atan2(this.player.pos.x - e.pos.x, this.player.pos.z - e.pos.z) }),
        (this.player.body.group.visible = !1),
        this.ui.harvest(e.g, t, n));
    }
    cardDone() {
      let e = this.card;
      ((this.card = null), this.clearOffset(), e.a.remove(), this.resume(), e.done());
    }
    levelUp([e, t]) {
      t > e &&
        setTimeout(
          () => {
            (this.hud.banner(`Level ${t}`, `New gear and missions are open back at the lodge.`, ``),
              this.audio.ui(`good`));
          },
          this.hunt?.payout ? 4800 : 300,
        );
    }
    endHunt() {
      let e = this.hunt.end(),
        R = this.save.ranch;
      R && (!this.world.region.ranch || e.haul.length) && (ranchTick(R), this.persist());
      ((this.hunt = null), this.input.enable(!1), this.hud.cinema(!1), this.menuScene(), this.ui.summary(e));
    }
    frame(e) {
      let t = this.world,
        n = t.camera,
        r = this.player,
        i = r.pos,
        a = 1,
        o = i,
        s = !1,
        c = 0;
      this.input.aimLock = this.state === `hunt` && this.input.touch && r.mode === `aim`;
      if ((this.input.poll(), this.state === `hunt`)) {
        if (
          (this.hunt.update(e),
          (a = this.hunt.cine ? 1 : r.effZoom || 1),
          (s = !r.aiming && r.aimT < 0.3 && !this.hunt.cine),
          this.hunt.cine)
        )
          o = n.position;
        else if (r.aiming) {
          let e = this.look(r);
          ((c = 5.5),
            (o = { x: r.pos.x + r.dir.x * e, z: r.pos.z + r.dir.z * e }),
            e < this.q.grassArea * 0.35 &&
              (o = { x: r.pos.x + r.dir.x * this.q.grassArea * 0.3, z: r.pos.z + r.dir.z * this.q.grassArea * 0.3 }));
        } else {
          let e = this.q.grassArea * 0.16;
          o = { x: r.pos.x + Math.sin(r.view.yaw) * e, z: r.pos.z + Math.cos(r.view.yaw) * e };
        }
        let F = this.hunt?.fly;
        if (((t.veg.wide = !!F), F && !this.hunt.cine)) {
          let e = this.q.grassArea * 0.3,
            u = Math.sin(F.yaw),
            d = Math.cos(F.yaw),
            f = Math.min(40, 4 + (F.pos.y - F.ground) * 0.9) * Math.max(0.1, Math.cos(F.pitch));
          ((a = 58 / F.fov), (s = !1), (c = 0), (o = { x: F.pos.x + u * e, z: F.pos.z + d * e }), (i = new U(F.pos.x + u * f, F.ground, F.pos.z + d * f)));
        }
        (this.state === `hunt` && this.hud.update(e),
          Object.assign(this.audio.listener, { x: r.pos.x, z: r.pos.z, yaw: r.view.yaw }));
      } else if (this.state === `card`) {
        let t = this.card,
          n = t.a;
        ((t.t += e * 0.14), (i = o = n.pos), n.update(e, !1));
        let r = Math.max(n.body.plan.height, n.S.gait === `crawl` ? 0.95 : 0) * n.body.scale;
        (this.orbit(n.pos, r * 0.3, 1.4 + r * 2.3, t.t, r * 1.05), (c = -Math.min(3.95, 2 + r * 2.3)));
      } else if (this.state === `menu`) {
        if (((t.time += e), (this.menuT += e), this.show)) {
          let t = this.show,
            n = Math.max(t.plan.height, t.plan.draft && !t.plan.bird ? 0.95 : 0) * t.scale;
          ((this.showT += e),
            t.animate(e, {
              speed: 0,
              alert: 0.5,
              look: Math.sin(this.showT * 0.5) * 0.7,
              strut: +(t.g.species === `turkey` && t.g.sex === `m`),
            }),
            (i = o = t.group.position),
            this.orbit(i, n * 0.62, 1.2 + n * 3.1, 0.7 + this.showT * 0.22, n * 0.8),
            (c = -Math.min(3.95, 1.8 + n * 3.1)));
        } else {
          this.clearOffset();
          for (let n of t.animals) n.update(e, !1);
          let r = this.menuT * 0.05,
            P = t.terrain.ponds[0] || t.region.menuAt,
            k = P.r / 21;
          (n.position.set(P.x - 31 * k + Math.sin(r) * 4, 0, P.z + 1 + Math.cos(r * 0.8) * 5),
            (n.position.y = Math.max(t.terrain.heightAt(n.position.x, n.position.z), P.level) + 1.75),
            (n.fov = innerHeight > innerWidth ? 52 : 40),
            n.updateProjectionMatrix(),
            n.lookAt(P.x + 32, n.position.y + 2.1, P.z + 13),
            (i = new U(P.x + 6, 0, P.z + 20)),
            (o = { x: P.x - 16, z: P.z + 8 }));
          t.region.view && ([i, o] = MARSH.camera(t, n, this.menuT));
          t.region.ranch || ([i, o] = homeShot(this, t, n, i, o));
        }
        Object.assign(this.audio.listener, { x: n.position.x, z: n.position.z, yaw: 1.5 });
      }
      if (this.lodge) return (this.lodge.render(e), this.audio.update(e, t, !1), this.input.flush());
      if (this.peekAt) {
        let e = this.peekAt,
          r = e.a.pos;
        ((this.hud.el.hidden = !0),
          (n.fov = 40),
          n.updateProjectionMatrix(),
          n.position.set(r.x + Math.sin(e.ang + e.a.yaw) * e.dist, 0, r.z + Math.cos(e.ang + e.a.yaw) * e.dist),
          (n.position.y = t.terrain.heightAt(n.position.x, n.position.z) + e.up),
          n.lookAt(r.x, r.y + e.a.body.plan.height * e.a.body.scale * 0.62, r.z),
          (o = i = r),
          (c = 1.5));
      }
      ((this.renderer.toneMappingExposure = (1.04 + 0.6 * (1 - Math.min(1, Math.max(0, (t.sky.elev + 0.12) / 0.5)))) * (this.hunt?.expo && (r2o(this) || this.hunt.fly) ? 1.32 ** this.hunt.expo : 1)),
        t.render(this.state === `paused` ? 0 : e, i, a, o, s, c),
        this.audio.update(e, t, this.state !== `menu`),
        thermalNow(this) ? THERMAL.render(this) : this.renderer.render(t.scene, n),
        this.input.flush());
    }
    peek(e, t = 3, n = 1.2, r = 0.9) {
      let i = typeof e == `string` ? this.world.animals.find((t) => t.g.species === e) : e;
      return ((this.peekAt = i && { a: i, dist: t, ang: n, up: r }), i?.g);
    }
    look(e) {
      let t = this.world.terrain;
      for (let n = 6; n < 320; n += 6)
        if (t.heightAt(e.pos.x + e.dir.x * n, e.pos.z + e.dir.z * n) > e.eye.y + e.dir.y * n - 0.4) return n;
      return 90;
    }
  })();
/*ADDONS*/
((window.HG = l6),
  (l6.missions = T2),
  (l6.gear = ay),
  (l6.gene = l4),
  (l6.fix = py),
  l6.boot().catch((e) => {
    (console.error(e), (s6(`bootmsg`).textContent = `The game hit a problem while loading. Reload the page to try again.`));
  }));
