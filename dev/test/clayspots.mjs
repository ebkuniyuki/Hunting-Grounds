// Finds ten good stations on a club's land: you can see every target from the stand, the traps are dry, and there are trees behind. node test/clayspots.mjs
import { start, RICH, errs } from './lib.mjs';
const { b, g } = await start({ save: RICH({}) });
for (const club of process.argv.slice(2).length ? process.argv.slice(2) : ['dryfork', 'caney', 'highpark']) {
  await g.evaluate(async (club) => { const V = HG.clubs[club]; HG.fix(HG.save); HG.save.sport.taught = { clay: 1 }; await HG.clayGo({ sport: 'trap', len: 10, level: 'club', club, hour: 9, sky: 'clear', wind: 1, gun: 'club', choke: 'mod', hue: 'orange', mode: 'round', seed: 5 }); }, club);
  console.log(club, await g.evaluate(() => {
    const T = HG.world.terrain, C = HG.clays, V = T.region, W = { x: 0, z: 0 }, gr = (x, z) => T.heightAt(x, z), out = [], lim = 158, dry = (x, z) => T.waterDepth(x, z) < 0.01 && !V.ponds.some((p) => Math.hypot(p.x - x, p.z - z) < p.r * 1.3), sims = C.COURSE.map((Q) => [Q.a, Q.b]);
    const score = (x, z, h, n) => {
      if (!dry(x, z)) return -9; const s = Math.sin(h), c = Math.cos(h), y = gr(x, z) + 0.08, at = (r, f, u) => ({ x: x + s * f - c * r, y: y + u, z: z + c * f + s * r }), eye = at(0, 0, 1.64); let sc = 0; const slope = Math.abs(gr(x + 2, z) - gr(x - 2, z)) + Math.abs(gr(x, z + 2) - gr(x, z - 2)); sc -= slope * 1.5;
      for (const Q of sims[n]) { const a = at(...Q.from), b = at(...Q.thru); if (!dry(a.x, a.z) || Math.abs(a.x) > 175 || Math.abs(a.z) > 175) return -9; const gy = gr(a.x, a.z); if (Q.kind === 'rabbit') a.y = gy + 0.1; else if (Q.from[2] < 3) a.y = gy + Q.from[2]; if (Q.from[2] < 3 && Math.abs(gy - y) > (Q.kind === 'rabbit' ? 2.6 : 5)) return -9;
        const v = Q.el ? C.throwUp(a, b, Q.v, Q.el) : C.aim(Q.kind, a, b, Q.v), k = C.make(Q.kind, a, v); let ok = 0, all = 0, sky = 0, wet = 0; for (let t = 0; t < 2.5 && !k.down; t += 0.1) { for (let i = 0; i < 6; i++) C.step(k, 1 / 60, W, gr); all++; let see = 1; for (let j = 1; j < 12; j++) { const e = j / 12, px = eye.x + (k.p.x - eye.x) * e, pz = eye.z + (k.p.z - eye.z) * e; if (gr(px, pz) + (Q.kind === 'rabbit' ? 0.12 : 0.3) > eye.y + (k.p.y - eye.y) * e) { see = 0; break; } } ok += see; if (Q.kind === 'rabbit' && T.waterDepth(k.p.x, k.p.z) > 0.01) wet = 1; } if (wet || all < 16) return -9; const need = Q.kind === 'rabbit' ? 0.97 : 0.95; if (ok / all < need) return -9; sc += (ok / all) * 2; }
      for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) for (const d of [58, 74, 92]) { const px = x + Math.sin(h + a) * d, pz = z + Math.cos(h + a) * d; sc += Math.min(1, T.woods(px, pz) + T.brush(px, pz) * 0.4) * 0.13; sc += Math.max(-0.5, Math.min(0.5, (gr(px, pz) - y) * 0.04)) * 0.2; }
      if (n === 5) { const p = V.ponds.map((p) => { const dx = p.x - x, dz = p.z - z, f = dx * s + dz * c, r = -dx * c + dz * s; return f > 20 && f < 48 && Math.abs(r) < 9 ? 5 : 0; }); sc += Math.max(...p); } if (n === 4) sc += (gr(x - s * 9, z - c * 9) - y) * 0.2; return sc;
    };
    for (const n of [5, 2, 9, 8, 6, 7, 3, 4, 1, 0]) { let best = null; for (let x = -lim; x <= lim; x += 6) for (let z = -lim; z <= 120; z += 6) { if (Math.abs(x) < 56 && z > -76) continue; if (Math.hypot(x + 30, z - 100) < 30) continue; if (out.some((o) => o && Math.hypot(o[0] - x, o[1] - z) < 36)) continue; for (let h = 2.2; h <= 4.1; h += 0.19) { const fx = x + Math.sin(h) * 45, fz = z + Math.cos(h) * 45; if (Math.abs(fx) > 176 || fz < -178) continue; const s = score(x, z, h, n); if (!best || s > best.s) best = { s, x, z, h }; } } out[n] = [best.x, best.z, +best.h.toFixed(2), +best.s.toFixed(1)]; }
    return JSON.stringify(out);
  }));
}
console.log(errs.slice(0, 3)); await b.close();
