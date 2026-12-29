// ---------- Flesh: one continuous skin over the tubes ----------
// A plan with `flesh` gets legs that flow into the shoulder and haunch, muscle and bone under the skin, and two levels of detail on one skeleton.
// How: every point near a joint is pushed onto a surface that blends the body and the leg, and its shading comes from that same surface, so no seam shows.
// Joints, hit zones, antlers, coats and movement are not touched. FLESH.level: 0 = the everyday body, 1 = the close-up body.
var FLESH = { level: 0, K: 0.052, on: !0 };
{
  let smin = (a, b, k) => { let h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  // A tube as numbers: centre, radii (sideways, across), and a round bound to skip far pieces quickly
  let pack = (o) => { let S = []; for (let i = 0; i < o.length - 1; i++) { let a = o[i], b = o[i + 1], dy = b.p[1] - a.p[1], dz = b.p[2] - a.p[2], L = Math.hypot(dy, dz) || 1e-6; S.push([Math.abs(a.p[0]), a.p[1], a.p[2], Math.abs(b.p[0]) - Math.abs(a.p[0]), dy, dz, L, a.rx, b.rx - a.rx, a.ry, b.ry - a.ry, Math.max(a.rx, a.ry, b.rx, b.ry) + L]); } return S; };
  let dist = (S, x, y, z, cap = 9) => {
    let m = cap;
    for (let i = 0; i < S.length; i++) {
      let s = S[i], qy = y - s[1], qz = z - s[2], qx = x - s[0], far = Math.sqrt(qx * qx + qy * qy + qz * qz) - s[11]; if (far > m) continue;
      let t = (qy * s[4] + qz * s[5]) / (s[6] * s[6]); t = t < 0 ? 0 : t > 1 ? 1 : t; qx -= s[3] * t; qy -= s[4] * t; qz -= s[5] * t;
      let al = (qy * s[4] + qz * s[5]) / s[6], ac = (qz * s[4] - qy * s[5]) / s[6], rx = s[7] + s[8] * t, ry = s[9] + s[10] * t, rl = Math.min(rx, ry), a = qx / rx, b = ac / ry, c = al / rl, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.hypot(a / rx, b / ry, c / rl), d = k1 < 1e-5 ? -rl : (k0 * (k0 - 1)) / k1; if (d < m) m = d;
    }
    return m;
  };
  FLESH.out = (b, P, g) => {
    let F = P.flesh, K = FLESH.K, body = b.parts.find((q) => q.n === `body`), legs = b.parts.filter((q) => q.n !== `body`), B = pack(body.o), bumps = F.bumps, up = FLESH.level, legS = {};
    for (let q of legs) if (q.e > 0) legS[q.n] = pack(q.o);
    let nf = (b.nf = new Float32Array(b.p.length)), legAt = (x, y, z) => dist(legS[z > -0.05 ? `f` : `b`], x, y, z, 0.3), bump = (x, y, z) => { let s = 0; for (let q of bumps) { let dx = x - q[0], dy = y - q[1], dz = z - q[2], r = (dx * dx + dy * dy + dz * dz) / (q[3] * q[3]); if (r < 7) s += q[4] * Math.exp(-r); } return s; };
    let field = (x, y, z) => (x = Math.abs(x), smin(dist(B, x, y, z), legAt(x, y, z), K) - bump(x, y, z)), E = 0.0025;
    let grad = (x, y, z) => { let a = field(x + E, y - E, z - E), c = field(x - E, y - E, z + E), d = field(x - E, y + E, z - E), e = field(x + E, y + E, z + E), v = [a - c - d + e, -a - c + d + e, -a + c - d + e], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    let settle = (i, most) => { let x = b.p[i], y = b.p[i + 1], z = b.p[i + 2], x0 = x, y0 = y, z0 = z, n; for (let k = 0; k < 3; k++) { n = grad(x, y, z); let f = X(field(x, y, z), -0.03, 0.03); x -= n[0] * f; y -= n[1] * f; z -= n[2] * f; } let m = Math.hypot(x - x0, y - y0, z - z0), k = m > most ? most / m : 1; b.p[i] = x0 + (x - x0) * k; b.p[i + 1] = y0 + (y - y0) * k; b.p[i + 2] = z0 + (z - z0) * k; n = grad(x, y, z); nf[i] = n[0]; nf[i + 1] = n[1]; nf[i + 2] = n[2]; };
    // How much a point follows the swinging leg: the same rule for body and leg, so they move as one
    let follow = (x, y, z, d) => { let w = z > -0.05 ? F.swing.f : F.swing.b; return Q(w[0], w[1], y) * Q(0.075, 0.004, d); };
    // Points are read from where they stood before anything moved
    let rest = b.p.slice(), near = (x, y, z) => { let m = 9, at = body.at; for (let v = body.at; v < body.end; v++) { let i = v * 3; if (rest[i] * x < -1e-4) continue; let d = (rest[i] - x) ** 2 + (rest[i + 1] - y) ** 2 + (rest[i + 2] - z) ** 2; if (d < m) (m = d), (at = v); } return at; };
    for (let v = body.at; v < body.end; v++) {
      let i = v * 3, x = Math.abs(rest[i]), y = rest[i + 1], z = rest[i + 2], d = legAt(x, y, z), k = Math.abs(bump(x, y, z)); if (d > K && k < 2e-4) continue;
      let w = z < 0.5 ? follow(x, y, z, d) : 0, j = v * 4; if (w > 0.003) { b.sw[j] *= 1 - w; b.sw[j + 1] *= 1 - w; b.si[j + 2] = _2[(z > -0.05 ? `f` : `b`) + (rest[i] > 0 ? `l` : `r`)]; b.sw[j + 2] = w; }
      d > -0.03 && settle(i, 0.07);
    }
    for (let q of legs) for (let v = q.at; v < q.end; v++) {
      let i = v * 3, x = Math.abs(rest[i]), y = rest[i + 1], z = rest[i + 2], w = follow(x, y, z, 0), j = v * 4, d = dist(B, x, y, z, 0.3);
      if (w < 0.997 || d < K) {
        let n = near(rest[i], y, z) , m = n * 4, c = Q(F.tint[0], F.tint[1], y); for (let k = 0; k < 3; k++) b.c[i + k] += (b.c[n * 3 + k] - b.c[i + k]) * c;
        b.sw[j] *= w; b.sw[j + 1] *= w; let s = b.sw[m] + b.sw[m + 1] || 1; b.si[j + 2] = b.si[m]; b.si[j + 3] = b.si[m + 1]; b.sw[j + 2] = ((1 - w) * b.sw[m]) / s; b.sw[j + 3] = ((1 - w) * b.sw[m + 1]) / s;
      }
      d > -0.03 && d < K && settle(i, 0.07);
    }
  };
  // Leg rows are [height, forward, half width, half depth, joint]. Paint still asks how far down the old leg a point is.
  FLESH.leg = (rows, x) => rows.map(([y, z, rx, ry, b]) => ({ p: [x, y, z], rx, ry, b }));
  FLESH.legU = (L) => { let H = L.hip[0], k = L.knee[0], f = L.foot[0], T = [[H + L.ru * 0.6, 0], [H - L.ru * 0.4, 0.125], [Z(H, k, 0.6), 0.25], [k, 0.375], [Z(k, f, 0.25), 0.5], [Z(k, f, 0.8), 0.625], [f, 0.75], [f * 0.62, 0.86], [f * 0.45, 0.95], [0, 1]]; return (y) => { for (let i = 1; i < T.length; i++) if (y >= T[i][0]) return y > T[0][0] ? 0 : Z(T[i][1], T[i - 1][1], (y - T[i][0]) / (T[i - 1][0] - T[i][0])); return 1; }; };

  // ----- The deer family: whitetail, mule deer, elk, axis, blackbuck and oryx all grow from this -----
  f2.deer.body = [
    [-0.632, 0.865, 0.026, 0.036, 0], [-0.59, 0.85, 0.088, 0.112, 0], [-0.47, 0.82, 0.142, 0.176, 0], [-0.25, 0.803, 0.148, 0.168, 0.3], [0, 0.77, 0.17, 0.203, 0.7], [0.2, 0.757, 0.164, 0.226, 1],
    [0.37, 0.778, 0.132, 0.214, 1], [0.49, 0.85, 0.104, 0.18, 1.4], [0.595, 0.965, 0.08, 0.14, 1.9], [0.69, 1.088, 0.063, 0.106, 2.2], [0.765, 1.196, 0.055, 0.084, 2.6], [0.825, 1.264, 0.059, 0.074, 3],
    [0.91, 1.258, 0.061, 0.073, 3], [0.985, 1.233, 0.046, 0.057, 3], [1.06, 1.208, 0.034, 0.043, 3], [1.118, 1.19, 0.031, 0.036, 3], [1.142, 1.183, 0.022, 0.024, 3], [1.15, 1.181, 0.008, 0.009, 3],
  ];
  f2.deer.flesh = {
    swing: { f: [0.9, 0.6], b: [0.98, 0.62] }, tint: [0.44, 0.62],
    front: [[0.82, 0.3, 0.046, 0.095, 0], [0.7, 0.315, 0.056, 0.092, 0], [0.6, 0.298, 0.047, 0.07, 0], [0.52, 0.316, 0.035, 0.045, 0.05], [0.455, 0.33, 0.0265, 0.031, 0.3], [0.415, 0.337, 0.0275, 0.031, 0.6], [0.37, 0.334, 0.0215, 0.0245, 1], [0.25, 0.331, 0.0172, 0.0205, 1], [0.15, 0.331, 0.0182, 0.0215, 1], [0.112, 0.33, 0.0232, 0.0275, 1.4], [0.072, 0.349, 0.0185, 0.0215, 2], [0.044, 0.361, 0.0245, 0.033, 2], [0, 0.37, 0.0275, 0.043, 2]],
    back: [[0.92, -0.45, 0.05, 0.1, 0], [0.81, -0.44, 0.074, 0.15, 0], [0.7, -0.405, 0.069, 0.137, 0], [0.615, -0.392, 0.055, 0.1, 0], [0.555, -0.432, 0.039, 0.065, 0.05], [0.5, -0.484, 0.0275, 0.043, 0.25], [0.462, -0.519, 0.0255, 0.037, 0.5], [0.42, -0.52, 0.0225, 0.03, 0.9], [0.28, -0.508, 0.0175, 0.022, 1], [0.16, -0.498, 0.0185, 0.0215, 1], [0.112, -0.495, 0.0235, 0.0275, 1.4], [0.072, -0.477, 0.0185, 0.0215, 2], [0.044, -0.465, 0.0245, 0.033, 2], [0, -0.456, 0.0275, 0.043, 2]],
    // Muscle, bone and hollows: [out, up, forward, size, how far it lifts the skin]
    bumps: [[0.13, 0.84, 0.29, 0.085, 0.014], [0.15, 0.68, 0.37, 0.07, 0.012], [0.165, 0.7, 0.16, 0.055, -0.012], [0.14, 0.83, -0.22, 0.075, -0.016], [0.1, 0.95, -0.31, 0.04, 0.012], [0.05, 0.955, -0.5, 0.05, 0.008], [0, 0.59, 0.43, 0.06, 0.014], [0, 0.985, 0.24, 0.07, 0.012], [0, 0.98, -0.1, 0.09, -0.006],
      [0.17, 0.72, -0.44, 0.09, 0.012], [0.09, 0.9, 0.5, 0.05, -0.008], [0.048, 1.215, 0.865, 0.034, 0.009], [0.052, 1.302, 0.925, 0.02, 0.0075], [0.046, 1.262, 0.975, 0.019, -0.006], [0, 1.326, 0.9, 0.03, 0.006], [0, 1.262, 1.02, 0.03, -0.004], [0.027, 1.192, 1.126, 0.014, 0.004], [0.019, 1.196, 1.146, 0.0075, -0.006]],
  };
  f2.deer.eye = [0.0495, 1.274, 0.934, 0.0165];
}
// The close-up body is made the first time an animal is big on screen, one per frame at most, and shares the skeleton of the everyday one
FLESH.made = 0;
FLESH.near = (body, cam) => {
  if (!body.plan?.flesh || body.g.noHi) return; let o = body.group, d = Math.max(0.5, Math.hypot(cam.position.x - o.position.x, cam.position.y - o.position.y, cam.position.z - o.position.z)), size = body.scale / (d * Math.tan((cam.fov * Math.PI) / 360)), want = size > (body.hiOn ? 0.2 : 0.24);
  if (want && !body.hi && FLESH.made <= 0) FLESH.dress(body);
  let on = want && !!body.hi; if (on !== !!body.hiOn) { body.hiOn = on; body.hi && (body.hi.visible = on); body.mesh.visible = !on; }
};
FLESH.dress = (body) => {
  FLESH.made = 2; FLESH.level = 1; let B; try { B = new v2(body.g); } finally { FLESH.level = 0; }
  let m = (body.hi = new ws(B.mesh.geometry, body.mesh.material)); m.bind(body.mesh.skeleton, body.mesh.bindMatrix); m.castShadow = m.receiveShadow = !0; m.frustumCulled = !0; m.boundingSphere = body.mesh.boundingSphere; m.visible = !1; body.group.add(m); body.mesh.remove(body.b[0]); body.group.add(body.b[0]); B.mesh.skeleton.dispose();
};
{
  let P = v2.prototype, anim = P.animate, gone = P.dispose;
  P.animate = function (e, t) { anim.call(this, e, t); this.plan.flesh && l6.world?.camera && FLESH.near(this, l6.world.camera); };
  P.dispose = function () { this.hi && (this.hi.geometry.dispose(), (this.hi = null)); gone.call(this); };
  let fr = l6.frame; l6.frame = function (...a) { FLESH.made > 0 && FLESH.made--; return fr.apply(this, a); };
}
