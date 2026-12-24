// Every layout with fences: gates and cattle guards sit on their fence, and the player, a truck and the ranch hand get through.
// node test/gates.mjs [plots]
import { start, shot, report, RICH } from './lib.mjs';
const plots = (process.argv[2] || 'dryfork,breaks,bigthicket').split(',');
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null, owned: undefined }), w: 844, h: 390 });
const kinds = ['xlow', 'xhigh', 'xrail', 'xhot'];
for (const [k, p] of plots.entries()) {
  console.log(p, await g.evaluate(async ([p, kind]) => {
    const r2 = HG.r2, s = HG.save; if (HG.hunt) HG.endHunt();
    const R = r2.bareLand(p), L = r2.layoutFor(R, 'cattle', 1, 1); R.items = L.items; R.next = L.next; R.day = 200; for (const e of R.items) { e.ready = 0; if (e.t === "xlow") e.t = kind; } s.ranch = R; r2.refreshJobs(R); R.crew = [R.apply.hand[0]]; R.crew[0].mode = 'manual';
    await HG.visitRanch(10); const h = HG.hunt, w = HG.world, out = []; h.weatherT = 1e9; HG.input.poll = () => {};
    const fences = R.items.filter((e) => e.pts && r2.BUILDS[e.t].fence), doors = Object.values(w.doors);
    out.push(`${fences.length} ${kind} fences, ${doors.length} openings (${doors.filter((d) => d.guard).length} guards)`);
    for (const d of doors) {
      const it = R.items.find((e) => e.id === d.id), nx = Math.sin(it.a), nz = Math.cos(it.a), res = [];
      let off = 1e9; for (const f of fences) for (let i = 1; i < f.pts.length; i++) { const [a, b] = [f.pts[i - 1], f.pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((d.x - a[0]) * (b[0] - a[0]) + (d.z - a[1]) * (b[1] - a[1])) / L / L)); off = Math.min(off, Math.hypot(d.x - a[0] - (b[0] - a[0]) * t, d.z - a[1] - (b[1] - a[1]) * t)); }
      const c = h.car, P = h.p; let wide = 0;
      const go = (side, dist, ride) => { const sx = d.x + nz * side, sz = d.z - nx * side, x = sx + nx * dist, z = sz + nz * dist, yaw = Math.atan2(-nx, -nz); if (ride) { c.pos.set(x, w.groundAt(x, z, 99), z); c.yaw = yaw; c.v = 0; c.steer = 0; c.stuck = false; P.ride || P.board(c); P.cam.yaw = P.yaw = yaw; } else { P.ride && P.leave?.(); P.ride = null; P.spawn(x, z, yaw); } let far = -99, q = ride ? c.pos : P.pos; for (let i = 0; i < 270; i++) { HG.input.mx = 0; HG.input.my = 1; h.update(1 / 30); wide = Math.max(wide, d.open); far = Math.max(far, -((q.x - sx) * nx + (q.z - sz) * nz)); if (far > 6) break; } HG.input.my = 0; return far > 2 ? 'through' : `stopped at ${far.toFixed(1)} m`; };
      const r = [go(0, 9), go(0, 16, 1), go(16, 16, 1)];
      out.push(`${it.t} ${off.toFixed(2)} m off its fence, opened ${wide.toFixed(2)}; on foot ${r[0]}, truck ${r[1]}, truck beside it ${r[2]}`); HG.hunt.p.ride = null;
    }
    h.crew.drive(0, 0, 4, () => {}); const n = h.crew.nav, q = doors[0]; if (q) { const it = R.items.find((e) => e.id === q.id), a = [q.x + Math.sin(it.a) * 40, q.z + Math.cos(it.a) * 40], b2 = [q.x - Math.sin(it.a) * 40, q.z - Math.cos(it.a) * 40], path = n.path(...a, ...b2); out.push(`hand's route across: ${path ? path.length + ' points, passes ' + Math.min(...path.map((k) => Math.hypot(k[0] - q.x, k[1] - q.z))).toFixed(1) + ' m from the opening' : 'none'}`); }
    return '\n  ' + out.join('\n  ');
  }, [p, kinds[(k + +(process.argv[3] || 0)) % 4]]));
  await shot(g, `gate_${p}`);
}
report(); await b.close();
