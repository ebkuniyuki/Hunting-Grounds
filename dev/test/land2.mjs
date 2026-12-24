// Ranch 2.0 land: node test/land2.mjs layouts | shop [w h] | build [w h] | walk
import { start, shot, report, RICH } from './lib.mjs';
const [what = 'layouts', w = '844', h = '390'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 400000, xp: 90000, ranch: null }), w: +w, h: +h, touch: +w < 1000 }), p = g;
const go = (s) => p.evaluate((s) => { const [f, ...a] = s.split(':'); HG.ui['do_' + f](...a); }, s);
if (what === 'layouts') {
  // Every layout on every property: does it fit, what does it cost, how long does it take, does buying work
  const out = await p.evaluate(() => { const L = []; for (const k of Object.keys(HG.r2.PLOTS)) for (const l of Object.keys(HG.r2.LAYOUTS)) { if (l === 'custom') continue; const R = HG.r2.bareLand(k), t = performance.now(); let a, e = ''; try { a = HG.r2.layoutFor(R, l, 1, true); } catch (x) { e = String(x.stack).slice(0, 200); } const ms = Math.round(performance.now() - t); if (e) { L.push(`${k} ${l} ERROR ${e}`); continue; } const c = {}; a.items.forEach((i) => (c[i.t] = (c[i.t] || 0) + 1)); const core = HG.r2.layoutFor(R, l, 0, true); const bad = a.items.filter((i) => (i.x !== undefined && !Number.isFinite(i.x)) || (i.pts && i.pts.some((q) => !q.every(Number.isFinite)))).length; L.push(`${k.padEnd(11)} ${l.padEnd(9)} ${String(ms).padStart(5)}ms  $${core.cost} / $${a.cost}  ${a.items.length} pieces${bad ? ` ${bad} BAD` : ''}: ${Object.entries(c).map(([t, n]) => (n > 1 ? n + t : t)).join(' ')}`); } return L; });
  console.log(out.join('\n'));
}
if (what === 'shop') {
  await go('ranch'); await p.waitForTimeout(2500); await shot(g, `l2_office${w}`); await go('inspect:cedarbend'); await p.waitForTimeout(300); await shot(g, `l2_inspect${w}`); await go('layouts:cedarbend'); await p.waitForTimeout(200); await shot(g, `l2_layout${w}`);
  for (const [k, l] of [['cedarbend', 'modern'], ['breaks', 'cattle'], ['gamefarm', 'reserve'], ['nueces', 'wildlife'], ['wildhorse', 'classic'], ['dryfork', 'offgrid']]) { await go(`layouts:${k}:${l}:1`); await p.waitForTimeout(150); await shot(g, `l2_${k}_${l}${w}`); }
}
if (what === 'build') {
  const plot = process.argv[5] || 'cedarbend', lay = process.argv[6] || 'modern', hour = +(process.argv[7] || 9);
  await go(`layouts:${plot}:${lay}:1`); await go('laybuy'); await go('laybuy'); await p.waitForTimeout(200);
  console.log(await p.evaluate(() => { const R = HG.save.ranch; return R ? `${R.name}: ${R.items.length} pieces, ${R.fence} fence, ${R.animals.length} animals, $${HG.save.money} left` : 'NOT BOUGHT'; }));
  await p.evaluate((h) => HG.visitRanch(h), hour); await p.waitForTimeout(400);
  const list = await p.evaluate(() => { HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; return HG.save.ranch.items.map((e) => [e.id, e.t, e.x, e.z, e.a]).filter((e) => e[2] !== undefined && !['light', 'cam', 'parking'].includes(e[1])); });
  const want = (process.argv[8] || '').split(',').filter(Boolean), seen = new Set(); let n = 0; for (const [id, t, x, z, a] of list) { if (seen.has(t) || (want.length && !want.includes(t))) continue; seen.add(t); if (n++ > 11) break;
    const big = { house: 15, lodge: 19, barn: 17, garage: 17, bunk: 14, workshop: 14, tents: 14, windmill: 12, silo: 13, pond: 26 }[t] || 9;
    await p.evaluate(([x, z, a, d]) => { const T = HG.world.terrain, P = HG.player, q = a + 0.45; P.pos.set(x + Math.sin(q) * d, 0, z + Math.cos(q) * d); P.pos.y = T.heightAt(P.pos.x, P.pos.z); P.cam.yaw = P.view.yaw = Math.atan2(x - P.pos.x, z - P.pos.z); P.cam.pitch = 0.12; for (let i = 0; i < 12; i++) HG.frame(0.05); }, [x, z, a || 0, big]); await shot(g, `lb_${t}`); }
}
if (what === 'walk') {
  await p.evaluate(() => HG.walkLand('nueces')); await p.waitForTimeout(500); console.log(await p.evaluate(() => { for (let i = 0; i < 60; i++) HG.frame(0.05); const a = HG.world.animals.length; HG.hunt.fire(); return `walking ${HG.world.region.name || HG.hunt.scouting}, ${a} animals, ranch still ${HG.save.ranch}`; })); await shot(g, 'l2_walk');
  await p.evaluate(() => HG.endHunt()); await p.waitForTimeout(2500); console.log(await p.evaluate(() => `after: hunt ${!!HG.hunt}, scout ${HG.scout}, region ${HG.save.region}, ranch ${HG.save.ranch}, hunts ${HG.save.stats.hunts}, screen ${document.querySelector('.sheet h2')?.textContent}`)); await shot(g, 'l2_walkback');
}
report(); await b.close();
