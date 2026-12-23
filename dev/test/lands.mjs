// Pictures of a new map from several spots: node test/lands.mjs region [spots|marks]  -> test/out/L_<region>.jpg
import { start, shot, report, RICH } from './lib.mjs'; import { execFileSync } from 'node:child_process';
const [k, mode = 'spots'] = process.argv.slice(2), { b, g } = await start({ save: RICH({ region: k, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }), w: 960, h: 540, touch: false });
await shot(g, `L_${k}_0`);
const spots = await g.evaluate(([k, mode]) => { HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: 8.2, weather: 'clear' }); const R = HG.world.region, L = R.landmarks, s = R.spawn; step(30);
  if (mode === 'marks') return L.filter((l) => l.type !== 'camp').slice(0, 9).map((l) => { const d = l.type === 'pan' ? 30 : 13; return [l.x + d * 0.6, l.z + d * 0.8, Math.atan2(-0.6, -0.8), 0.16, 6, l.name]; });
  const p = (R.ponds || [])[0] || s; return [[s.x, s.z - 14, Math.PI, 0.1, 7, 'out'], [40, 120, 2.6, 0.12, 7, 'mid'], [p.x + p.r + 16, p.z + 10, Math.atan2(-p.r - 16, -10), 0.14, 7, 'water'], [-60, -60, 0.8, 0.1, 7, 'west'], [120, -160, -2, 0.45, 18, 'high']]; }, [k, mode]);
let n = 1; const f = [`L_${k}_0.jpg`]; for (const [x, z, y, p, d, t] of spots) { await g.evaluate(([x, z, y, p, d]) => { const P = HG.player, T = HG.world.terrain; for (let i = 0; i < 40 && T.waterDepth(x, z) > 0.4; i++) { x += 2; z += 1.4; } P.pos.set(x, HG.world.groundAt(x, z, 1e3), z); Object.assign(P.cam, { yaw: y, pitch: p, dist: d }); P.yaw = y; step(12); }, [x, z, y, p, d]); await shot(g, `L_${k}_${n}`); f.push(`L_${k}_${n++}.jpg`); }
console.log(k, spots.map((s) => s[5]).join(' | ')); report(); await b.close(); execFileSync('node', ['test/sheet.mjs', `L_${k}.jpg`, '2', ...(mode === 'marks' ? f.slice(1) : f)]);
