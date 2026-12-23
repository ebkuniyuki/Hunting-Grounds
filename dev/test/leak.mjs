// Does memory grow from hunt to hunt? node test/leak.mjs region [hunts]
import { start, report, RICH } from './lib.mjs';
const k = process.argv[2] || 'wetlands', n = +(process.argv[3] || 10), { b, g } = await start({ save: RICH({ region: k, africa: { paid: true } }) });
const cdp = await g.context().newCDPSession(g), out = [];
for (let i = 0; i < n; i++) { const m = await g.evaluate(() => { if (HG.hunt) HG.endHunt(); HG.startHunt({ mission: 'free', weapon: 'pump20', hour: 8, weather: 'clear' }); HG.input.poll = () => {}; step(200); HG.frame(0.02); const i = HG.renderer.info; return [i.memory.geometries, i.memory.textures, i.programs.length]; }); await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); out.push([...m, Math.round(h.usedSize / 1e6) + 'MB', Math.round((h.backingStorageSize || 0) / 1e6) + 'MB'].join('/')); }
console.log(k, 'geometries/textures/programs/heap/buffers\n ' + out.join('\n ')); report(); await b.close();
