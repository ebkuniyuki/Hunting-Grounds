// New systems meeting old ones: guides follow a marked animal, damaged saves are repaired, save codes round-trip.
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ region: 'bushveld', africa: { paid: true }, owned: ['lever3030', 'binos6', 'bolt308', 'drone', 'camo2'], regulars: [{ bad: 1 }, null], wear: { top: 'nope', dye: 7 }, garage: { use: 'atv' }, cams: 'x', lands: [{ plot: 'zz' }] }) });
const E = (f) => g.evaluate(f), say = (...a) => console.log(...a);
say('repaired', await E(() => { const s = HG.save; return JSON.stringify([s.regulars, s.wear, s.garage, s.cams, s.lands]); }));
say('guide', await E(() => { const id = Object.keys(HG.missions).find((k) => HG.missions[k].region === 'bushveld' && HG.missions[k].goals.some((e) => e.species === 'kudu')); HG.startHunt({ mission: id, weapon: 'bolt308', hour: 8, weather: 'clear' }); step(40); const h = HG.hunt, G = h.guide, l = h.w.animals.filter((a) => a.g.species === 'kudu' && a.g.sex === 'm' && a.herd !== G.herd && G.wants(a)); const a = l[0]; if (!a) return id + ' no other kudu ' + G.step; h.mark(a); step(20); return [id, G.herd === a.herd, G.pick === a, G.step]; }));
say('marked animal shot', await E(() => { const h = HG.hunt, a = h.quarry[0]?.a; if (!a) return; a.gone = true; step(20); return h.quarry.length; }));
say('atv without owning', await E(() => { HG.endHunt(); return 1; }));
report(); await b.close();
