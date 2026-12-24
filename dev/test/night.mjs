// Windows after dark and washed-out roads: node test/night.mjs
import { start, shot, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ money: 400000, xp: 90000, ranch: null }), w: 844, h: 390, touch: true });
const E = (f, a) => g.evaluate(f, a);
await E((lay) => { HG.ui.do_layouts('cedarbend', lay, '1'); HG.ui.do_laybuy(); HG.ui.do_laybuy(); const R = HG.save.ranch; for (const e of R.items) e.ready = R.day; }, process.argv[2] || 'modern');
await E(() => HG.visitRanch(21.5)); await g.waitForTimeout(500);
for (const t of (process.argv[3] || 'lodge,cabin').split(',')) { const ok = await E((t) => { const l = HG.world.region.landmarks.find((q) => q.type === t); if (!l) return 0; const f = (l.face || 0), d = 19; HG.player.spawn(l.x + Math.sin(f) * d, l.z + Math.cos(f) * d, f + Math.PI); HG.hunt.weatherT = 1e9; for (let i = 0; i < 6; i++) HG.frame(0.05); return 1; }, t); ok ? await shot(g, 'nt_' + t, true) : console.log('no', t); }
console.log(await E(() => { const w = HG.world, R = HG.save.ranch, road = w.region.roads[1][0], out = {}; for (const [n, rw, wet] of [['graded dry', 1, 0], ['rough dry', 0.2, 0], ['graded wet', 1, 0.8], ['rough wet', 0.2, 0.8]]) { R.rw = rw; w.wet = wet; const T = w.terrain; let s = 0, c = 0; for (const r of w.region.roads.slice(1)) for (const p of r) { const q = HG.softAt(w, p[0], p[1]); if (T.roadDist(p[0], p[1]) < 1.5) { s += q.k; c++; } } out[n] = +(s / c).toFixed(2) + ' over ' + c; } return JSON.stringify(out); }));
report(); await b.close();
