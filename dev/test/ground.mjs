// The coarser ground far away: how many triangles it saves, that a scope gets the full ground back, that no two tiles can gap, and that the picture stays the same.
//   node test/ground.mjs [region ...]        needs a page with window.HG (the website build, or HG_PAGE=test/out/app.html)
import { start, report, errs, RICH } from './lib.mjs';
let bad = 0; const ok = (n, v, x = '') => { v || bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); };
const { b, g } = await start({ save: RICH({ xp: 400000, region: 'texas', africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
for (const m of process.argv.slice(2).length ? process.argv.slice(2) : ['savanna', 'colorado', 'texas', 'delta']) {
  const r = await g.evaluate(async (m) => {
    if (HG.save.region !== m) await HG.travel(m); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 10, weather: 'clear' }); HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; step(20);
    const R = HG.renderer, gl = R.getContext(), out = { views: [], cracks: 0 }, T = []; HG.world.terrain.group.traverse((o) => { if (o.isMesh && Object.hasOwn(o, 'onBeforeRender')) T.push(o); }); out.tiles = T.length; if (!T.length) return out;
    let last = null; const draw = R.render; R.render = function (s, c) { if (!last || c.isPerspectiveCamera) last = [s, c]; return draw.apply(this, arguments); }; HG.frame(1 / 60); R.render = draw; const [S, cam] = last, own = T.map((o) => o.onBeforeRender), fov = cam.fov, base = cam.quaternion.clone(), Q = base.constructor, V = cam.position.constructor;
    const lens = (f) => { cam.fov = f; cam.updateProjectionMatrix(); }, ask = () => T.map((o, i) => { own[i].call(o, R, S, cam); return { ...o.geometry.drawRange }; });
    lens(0.05); const full = ask(); out.full = full.reduce((n, d) => n + d.count / 3, 0);
    lens(fov / 8); out.scope = ask().reduce((n, d) => n + d.count / 3, 0); lens(fov); out.eye = ask().reduce((n, d) => n + d.count / 3, 0);
    // Every version of a tile must use every point on its edge, or it could gap beside a neighbor. Also: same area, and all faces up
    lens(fov); const n = HG.world.terrain.n, H = T.map((o) => o.geometry.index.array); out.levels = 0; out.badArea = 0; out.down = 0;
    T.forEach((o, i) => {
      const ix = H[i], F = full[i].count; let x0 = 1e9, x1 = -1, z0 = 1e9, z1 = -1; for (let k = 0; k < F; k++) { const x = ix[k] % n, z = (ix[k] / n) | 0; x < x0 && (x0 = x); x > x1 && (x1 = x); z < z0 && (z0 = z); z > z1 && (z1 = z); }
      const need = 2 * (x1 - x0 + z1 - z0), all = 2 * (x1 - x0) * (z1 - z0), starts = [0]; let area = 0, from = 0; const close = (to) => { const e = new Set(); for (let k = from; k < to; k++) { const x = ix[k] % n, z = (ix[k] / n) | 0; if (x === x0 || x === x1 || z === z0 || z === z1) e.add(ix[k]); } if (e.size !== need) out.cracks++; out.levels++; from = to; area = 0; };
      for (let k = 0; k < ix.length; k += 3) { const [a, c, d] = [ix[k], ix[k + 1], ix[k + 2]].map((q) => [q % n, (q / n) | 0]), w = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]); w >= 0 && out.down++; area += Math.abs(w); if (area === all) close(k + 3); else if (area > all) { out.badArea++; area = 0; from = k + 3; } } if (area) out.badArea++;
    });
    const grab = () => { const w = R.domElement.width, h = R.domElement.height, p = new Uint8Array(w * h * 4); R.setRenderTarget(null); R.render(S, cam); const t = R.info.render.triangles; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return [p, t]; };
    for (const f of [fov, fov / 4]) for (let k = 0; k < 4; k++) {
      cam.quaternion.copy(new Q().setFromAxisAngle(new V(0, 1, 0), (k * Math.PI) / 2).multiply(base)); lens(f); cam.updateMatrixWorld(true);
      T.forEach((o, i) => { o.onBeforeRender = () => o.geometry.setDrawRange(0, full[i].count); }); const A = grab(); T.forEach((o, i) => { o.onBeforeRender = own[i]; }); const B = grab(); let d = 0; for (let i = 0; i < A[0].length; i++) Math.abs(A[0][i] - B[0][i]) > 8 && i % 4 < 3 && d++; out.views.push([f < fov, A[1], B[1], (d / (A[0].length * 0.75)) * 100]);
    }
    HG.endHunt(); return out;
  }, m);
  ok(m + ': the ground has tiles that can be coarse', r.tiles > 0, r.tiles); if (!r.tiles) continue;
  ok(m + ': every version covers its tile once', !r.badArea && !r.down && r.levels === r.tiles * 4, JSON.stringify([r.badArea, r.down, r.levels])); ok(m + ': every version keeps its whole edge, so nothing can gap', !r.cracks, r.cracks);
  ok(m + ': fewer ground triangles for the eye', r.eye < r.full * 0.98, `${r.full} -> ${r.eye}`); ok(m + ': a scope gets more ground back', r.scope >= r.eye, r.scope);
  ok(m + ': the renderer really draws less in some direction', r.views.some(([z, a, c]) => !z && c < a));
  for (const [z, a, c, d] of r.views) ok(`${m}: same picture, ${z ? 'zoomed' : 'by eye'}`, d < 0.1 && c <= a, `${a} -> ${c} triangles, ${d.toFixed(3)}% of the colors differ`);
}
report(); await b.close(); process.exit(bad || errs.length ? 1 : 0);
