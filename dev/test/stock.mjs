// The ranch animals living on the land: node test/stock.mjs plot layout sp,sp... [shots]
import { start, shot, report, RICH } from './lib.mjs';
const [plot = 'breaks', lay = 'cattle', sps = 'fallow,aoudad,nilgai', shots = ''] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null }), w: 844, h: 390, touch: true });
const go = (s) => g.evaluate((s) => { const [f, ...a] = s.split(':'); HG.ui['do_' + f](...a); }, s);
await go(`layouts:${plot}:${lay}:1`); await go('laybuy'); await go('laybuy'); await g.waitForTimeout(200);
console.log(await g.evaluate((sps) => { const R = HG.save.ranch; for (const e of R.items) e.ready = R.day; R.fence = 'high'; R.fenceJob = null; const came = R.animals.map((a) => a.s + a.x).join(' ');
  for (const s of sps) for (const x of ['m', 'f', 'f']) for (const age of ['prime']) { HG.ui.do_ranch('buy'); HG.ui.do_bsp?.(s); HG.ui.lot = { ...HG.ui.lot, x, age, n: 2, q: 'fair' }; HG.ui.do_buylot(); HG.ui.do_buylot(); }
  return 'came with: ' + came + '\nnow: ' + JSON.stringify(R.animals.reduce((o, a) => (o[a.s + a.x] = (o[a.s + a.x] || 0) + 1, o), {})) + ' money ' + HG.save.money; }, sps.split(',').filter(Boolean)));
console.log(await g.evaluate(async () => { const R = HG.save.ranch, q = []; for (let i = 0; i < 52; i++) { HG.r2.tick(R); if (i % 13 === 12) q.push(`${(i + 1) / 26}y ` + JSON.stringify(Object.fromEntries(Object.entries(HG.r2.tally(R).sp).map(([k, v]) => [k, `${v.m}m${v.f}f${v.y ?? ''}`]))) + ' food ' + HG.r2.landReport(R).food.toFixed(2)); } return q.join('\n'); }));
await g.evaluate(() => HG.visitRanch(8)); await g.waitForTimeout(600);
console.log(await g.evaluate((want) => {
  const h = HG.hunt, w = HG.world, p = HG.player; h.weatherT = 1e9; p.active = false; p.pos.x += 400; const st = {}; let water = 0, out = 0; const half = w.region.size / 2 + 6;
  const eye = { x: 0, y: 5, z: 0 };
  for (let t = 0, i = 0; t < 1500; t += 0.25, i++) { w.time += 0.25; w.sky.hour = (w.sky.hour + 0.25 * 24 / 3600) % 24; for (const q of w.herds) q.update(w.time); for (const a of w.animals) { a.update(0.25, true); if (i % 20 === 0) { const o = (st[a.g.species] ||= {}); o[a.state] = (o[a.state] || 0) + 1; if (Math.abs(a.pos.x) > half || Math.abs(a.pos.z) > half) out++; } } }
  p.pos.x -= 400; p.active = true; return Object.entries(st).map(([k, o]) => k + ' ' + Object.entries(o).map(([s, n]) => s + ':' + n).join(' ')).join('\n') + `\noutside the land ${out}`;
}, sps));
if (shots) for (const s of ['cattle', ...sps.split(',')]) {
  const ok = await g.evaluate((s) => { const w = HG.world, p = HG.player, L = w.animals.filter((a) => a.g.species === s && !a.dead); if (!L.length) return 0; const L2 = L.sort((a, b) => (b.g.sex === 'm') - (a.g.sex === 'm') || b.g.age - a.g.age), a = L2[0]; let best = null;
    for (let i = 0; i < 24; i++) { const t = i * 0.262, x = a.pos.x + Math.sin(t) * 11, z = a.pos.z + Math.cos(t) * 11; let c = 0; for (let k = 1; k < 10; k++) w.veg.near(a.pos.x + Math.sin(t) * k * 1.1, a.pos.z + Math.cos(t) * k * 1.1, 1.6, () => c++); if (!best || c < best[0]) best = [c, x, z]; }
    p.spawn(best[1], best[2], Math.atan2(a.pos.x - best[1], a.pos.z - best[2])); a.yaw = p.cam.yaw + 1.9; w.audio && 0; HG.frame(0.05); return 1; }, s);
  ok && await shot(g, 'st_' + s, true); if (!ok) console.log('no', s);
}
report(); await b.close();
