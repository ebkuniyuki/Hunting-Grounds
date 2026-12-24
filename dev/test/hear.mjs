// How often each sound is heard on every map, and from how far. node test/hear.mjs [map,map] [minutes]
import { start, RICH, report } from './lib.mjs';
const maps = (process.argv[2] || 'texas,colorado,wetlands,bushveld').split(','), min = +(process.argv[3] || 8);
const { b, g } = await start({ save: RICH({ xp: 400000, region: 'texas', africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
for (const m of maps) console.log(m, JSON.stringify(await g.evaluate(async ([m, min]) => {
  if (HG.save.region !== m) await HG.travel(m); HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: 6.4, weather: 'clear' }); const h = HG.hunt, w = h.w, out = {}, was = w.onVoice; HG.settings.killcam = false;
  w.onVoice = (a, k) => { const d = a.pos.distanceTo(HG.player.pos), o = (out[k] ||= { n: 0, near: 0, far: 0, sp: {} }); o.n++; d < 150 ? o.near++ : d < 300 && o.far++; o.sp[a.g.species] = 1; was(a, k); };
  for (let i = 0; i < min * 60 * 5; i++) step(1, 0.2); for (const k in out) out[k] = [out[k].n, out[k].near, out[k].far, Object.keys(out[k].sp).join('+')].join('/'); HG.endHunt?.(); return out; }, [m, min])));
report(); await b.close();
