// Phone-size look at the screens this stage changed: node test/last.mjs [w h]
import { start, shot, report, RICH } from './lib.mjs'; import { execFileSync } from 'node:child_process';
const w = +(process.argv[2] || 390), h = +(process.argv[3] || 844), { b, g } = await start({ save: RICH({ region: 'texas', seenHelp: true, owned: ['lever3030', 'binos6', 'bolt308', 'range1', 'tent'] }), w, h, touch: true }), E = (f, a) => g.evaluate(f, a), f = [];
const pic = async (n) => { await g.waitForTimeout(500); await shot(g, `la_${n}_${w}`, false); f.push(`la_${n}_${w}.jpg`); };
await E(() => HG.ui.do_board()); await pic('board'); await E(() => HG.ui.do_prep()); await pic('prep'); await E(() => HG.ui.do_free()); await pic('free'); await E(() => { HG.ui.do_garage('utv'); HG.ui.el.querySelector('.wlist').scrollTop = 1e4; }); await pic('garage');
await E(() => { HG.ui.close(); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 6.6, weather: 'clear' }); HG.input.poll = () => {}; for (let i = 0; i < 5; i++) HG.frame(0.05); const h = HG.hunt; h.pitch(0); HG.player.pos.x = h.camp.x; HG.player.pos.z = h.camp.z + 2; h.campUntil(7); HG.pause(); HG.ui.do_map(); }); await pic('map'); await E(() => HG.ui.do_tent(1)); await pic('tent');
report(); await b.close(); execFileSync('node', ['test/sheet.mjs', `last_${w}.jpg`, w > h ? '2' : '3', ...f]);
