// Every bridge with every vehicle, there and back: node test/cross.mjs kinds [plot]
import { start, shot, report, RICH } from './lib.mjs';
const kinds = (process.argv[2] || 'plank,steel').split(','), plot = process.argv[3] || 'breaks';
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null, owned: ['lever3030', 'binos6', 'bolt308', 'v_atv', 'v_utv2', 'v_truck', 'v_safari', 'v_sport'] }), w: 844, h: 390 });
for (const kind of kinds) {
  console.log(kind, await g.evaluate(async ([p, kind]) => {
    const r2 = HG.r2, s = HG.save, out = []; const B = r2.BUILDS[kind]; if (!B) return 'no such bridge';
    for (const v of ['foot', 'utv', 'atv', 'utv2', 'truck', 'safari', 'sport']) {
      if (HG.hunt) HG.endHunt(); if (v !== 'foot') s.garage = { use: v, up: {}, paint: {} };
      const R = r2.bareLand(p), L = r2.layoutFor(R, 'cattle', 0, 1); R.items = L.items.filter((e) => r2.BUILDS[e.t].shape === 'bridge' || e.t === 'road'); R.next = L.next; R.day = 200; const e = R.items.find((q) => r2.BUILDS[q.t].shape === 'bridge'); if (!e) return 'no bridge in this layout'; e.t = kind; for (const q of R.items) q.ready = 0; s.ranch = R;
      await HG.visitRanch(10); const h = HG.hunt, w = HG.world, P = h.p, c = h.car, S = e.span; h.weatherT = 1e9; HG.input.poll = () => {}; if (v !== 'foot' && c.k !== undefined && c.k !== v) out.push(`(got ${c.k})`);
      const res = []; let deep = 0, y = 1e9;
      for (const dir of [1, -1]) { const ux = (S.x2 - S.x1) / S.L * dir, uz = (S.z2 - S.z1) / S.L * dir, ax = (dir > 0 ? S.x1 : S.x2) - ux * 14, az = (dir > 0 ? S.z1 : S.z2) - uz * 14, yaw = Math.atan2(ux, uz), ride = v !== 'foot', q = ride ? c.pos : P.pos;
        if (ride) { c.pos.set(ax, w.terrain.heightAt(ax, az), az); c.yaw = yaw; c.v = 0; c.steer = 0; c.stuck = false; P.ride || P.board(c); P.cam.yaw = P.yaw = yaw; } else P.spawn(ax, az, yaw);
        let far = 0, t = 0; for (let i = 0; i < 1100 && far < S.L + 20; i++) { HG.input.mx = 0; HG.input.my = 1; h.update(1 / 30); far = Math.max(far, (q.x - ax) * ux + (q.z - az) * uz); t += 1 / 30; deep = Math.max(deep, w.wetAt(q.x, q.z, q.y)); if (far > 14 + S.L * 0.4 && far < 14 + S.L * 0.6) y = Math.min(y, q.y - w.terrain.heightAt(q.x, q.z)); } HG.input.my = 0; res.push(far >= S.L + 18 ? `${t.toFixed(0)}s` : `STOPPED at ${far.toFixed(0)} of ${(S.L + 20).toFixed(0)} m`); }
      out.push(`${v} ${res.join('/')}${deep > 0.05 ? ` wet ${deep.toFixed(2)}` : ''}${y < 1e8 ? ` ${y.toFixed(1)} up` : ''}`); if (P.ride) P.unboard();
    }
    return `(max ${B.max}, span ${Math.round(s.ranch.items.find((q) => q.t === kind).span.L)}): ` + out.join('; ');
  }, [plot, kind]));
}
report(); await b.close();
