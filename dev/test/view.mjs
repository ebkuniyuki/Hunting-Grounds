// Pictures of a map. node test/view.mjs region [x z yaw pitch dist] ; also prints frame time
import { start, shot, report, RICH } from './lib.mjs';
const [k = 'texas', x, z, yaw = 0, pitch = 0.2, dist = 7] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ region: k, africa: { paid: true } }) });
await shot(g, `v_${k}_menu`);
await g.evaluate(([x, z, y, p, d]) => { HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: 8.5, weather: 'clear' }); const P = HG.player; if (x !== undefined) P.pos.set(+x, HG.world.groundAt(+x, +z, 1e3), +z); Object.assign(P.cam, { yaw: +y, pitch: +p, dist: +d }); step(60); }, [x, z, yaw, pitch, dist]);
await shot(g, `v_${k}`);
console.log(await g.evaluate(() => { const r = HG.renderer, gl = r.getContext(), px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < 40; i++) { HG.frame(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return { ms: (performance.now() - t) / 40, tris: r.info.render.triangles, calls: r.info.render.calls, quality: HG.quality }; }));
report(); await b.close();
