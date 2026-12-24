// Frame cost of a map at several spots, and which plants cost most. node test/cost.mjs region [region ...]
import { start, report, RICH } from './lib.mjs';
for (const k of process.argv.slice(2)) {
  const { b, g } = await start({ save: RICH({ region: k, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
  await g.evaluate(([w, s, h]) => { window.__wx = w; window.__hr = h; if (s !== '') HG.seaPick = +s; }, [process.env.WX || '', process.env.SEA || '', +(process.env.HR || 0)]);
  console.log(k, await g.evaluate(() => HG.world.region.name), JSON.stringify(await g.evaluate(() => {
    HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: window.__hr || 8.5, weather: window.__wx || 'clear' }); HG.input.poll = () => {}; const P = HG.player, r = HG.renderer, gl = r.getContext(), px = new Uint8Array(4), ms = [], tri = [], tot = {};
    for (const [x, z, y] of [[null], [-60, 100, 1], [0, 0, 3], [80, -60, 5], [-150, -40, 2]]) {
      if (x !== null) { P.pos.set(x, HG.world.groundAt(x, z, 1e3), z); P.cam.yaw = y; } step(30); const t = []; for (let i = 0; i < 34; i++) { const a = performance.now(); HG.frame(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); i > 3 && t.push(performance.now() - a); } t.sort((a, b) => a - b); ms.push(+t[15].toFixed(1)); tri.push(Math.round(r.info.render.triangles / 1e3));
      for (const [kind, vs] of Object.entries(HG.world.veg.kinds)) vs.forEach((v) => v.forEach((ms, lo) => ms.forEach((m, j) => { const n = m.visible ? m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 : 0, q = kind + (lo ? ' far' : ' near') + (j ? ' leaf' : ' wood'); tot[q] = (tot[q] || 0) + n / 5000; })));
    }
    return { ms, tri, items: HG.world.veg.items.length, top: Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([a, b]) => a + ' ' + Math.round(b) + 'k') };
  }))); await b.close();
}
report();
