// Real finger taps on a phone screen: launch, climb, mark, map, bring it home; and the shop tabs.
import { start, shot, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ owned: ['lever3030', 'binos6', 'bolt308', 'drone'] }), w: 390, h: 844, touch: true });
const E = (f) => g.evaluate(f), say = (...a) => console.log(...a), tap = async (s) => { await g.tap(s, { timeout: 4000 }); await E(() => HG.frame(.03)); };
await E(() => HG.ui.do_shop('weapon')); await shot(g, 'tap_shop'); for (const t of ['field', 'cars', 'drone', 'cloth']) { await E(() => HG.ui.do_shop('weapon')); await tap(`[data-do="shop:${t}"]`); say(t, await E(() => document.querySelector('.sheet h2').textContent)); }
await tap('[data-do="wear"]'); await tap('[data-do="wear:boots"]'); await tap('[data-do="buywear:s_trail"]'); await tap('.x'); say('close goes to', await E(() => document.querySelector('.sheet h2')?.textContent + ' ' + HG.ui.name)); await tap('.x'); say('then', await E(() => HG.ui.name));
await E(() => { HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8, weather: 'clear' }); step(20); });
await tap('.corner .dr'); say('flying', await E(() => { step(30); HG.frame(.02); return !!HG.hunt.fly; }));
for (const f of ['.f5', '.f6', '.f3']) await tap('.fpad ' + f); say('no crash on empty mark', await E(() => document.querySelector('#toasts').innerText));
await tap('.corner [data-act="map"]'); await tap('.mapfull canvas'); await tap('[data-do="dsend"]'); say('auto', await E(() => { const a = HG.hunt.fly.auto; step(200); return [a, Math.round(HG.hunt.fly.far)]; }));
await tap('.fpad .f4'); say('homing', await E(() => { const a = HG.hunt.fly?.auto; let n = 0; while (HG.hunt.fly && n++ < 1200) step(1); return [a, n, !HG.hunt.fly]; }));
report(); await b.close();
