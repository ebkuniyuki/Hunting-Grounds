// Time per frame inside a real hunt, with drawing and without. Compare with HG_PAGE=<old page>. node test/hcost.mjs region [region ...]
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ xp: 400000, region: 'texas', africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
for (const m of process.argv.slice(2)) console.log(m.padEnd(10), JSON.stringify(await g.evaluate(async (m) => {
  if (HG.save.region !== m) await HG.travel(m); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8, weather: 'clear' }); HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; step(60); const p = HG.player, med = (L) => +L.sort((a, b) => a - b)[L.length >> 1].toFixed(2), gl = HG.renderer.getContext(), px = new Uint8Array(4), draw = [], calc = [];
  for (let i = 0; i < 240; i++) { p.view.yaw += 0.03; const t = performance.now(); HG.frame(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); draw.push(performance.now() - t); }
  const r = HG.renderer, o = r.render; r.render = () => {}; for (let i = 0; i < 900; i++) { const t = performance.now(); HG.frame(1 / 60); calc.push(performance.now() - t); } r.render = o; HG.endHunt(); return { frame: med(draw), logic: med(calc), slowest5: +(calc.slice(-45).reduce((a, b) => a + b) / 45).toFixed(2) }; }, m)));
report(); await b.close();
