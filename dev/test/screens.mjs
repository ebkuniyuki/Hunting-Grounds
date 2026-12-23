// Screens on a phone, sideways and upright: trip card and purchase, board, field guide, gear, record, truck. node test/screens.mjs
import { start, shot, report, RICH } from './lib.mjs';
for (const [tag, w, h] of [['l', 844, 390], ['p', 390, 844]]) {
  const { b, g } = await start({ w, h, save: RICH({ region: 'texas', rep: 200 }) }), ev = (f, a) => g.evaluate(f, a);
  const over = async (n) => { const r = await ev(() => { const s = document.querySelector('.sheet'); if (!s) return 'no sheet'; const o = [...s.querySelectorAll('button,p,h2,h3,b,span')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1); }).map((e) => e.textContent.slice(0, 30)); return o.length ? 'OFF SCREEN ' + o.slice(0, 5) : 'fits'; }); console.log(tag, n, r); await shot(g, `s_${tag}_${n}`); };
  await ev(() => { HG.ui.do_board(); }); await over('board0');
  await ev(() => HG.ui.do_travel('bushveld')); await over('trip');
  console.log(tag, 'BUY', await ev(async () => { const m = HG.save.money; HG.ui.do_paytrip('bushveld'); await new Promise((r) => setTimeout(r, 1500)); HG.frame(0.05); return [m - HG.save.money, HG.save.africa.paid, HG.save.region, HG.world.region.name].join(' '); }));
  await ev(() => HG.ui.do_board()); await over('board');
  for (const s of ['kudu', 'buffalo', 'painted']) { await ev((s) => HG.ui.do_guide(s), s); await g.waitForTimeout(200); await ev(() => { for (let i = 0; i < 20; i++) HG.frame(0.05); }); await over('guide_' + s); }
  for (const s of ['gear', 'shop', 'record', 'journal']) { if (await ev((s) => { if (!HG.ui['do_' + s]) return 0; HG.ui['do_' + s](); return 1; }, s)) await over(s); }
  await ev(() => { HG.startHunt({ mission: 'sf_impala', weapon: 'bolt308', hour: 8 }); HG.input.poll = () => {}; step(150); }); await shot(g, `s_${tag}_hunt`, false);
  await ev(() => { const h = HG.hunt, c = h.car, p = HG.player; p.spawn(c.pos.x + 6, c.pos.z + 5, 0); p.cam.yaw = p.yaw = Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z); step(20); }); await shot(g, `s_${tag}_truck`);
  await ev(() => { const h = HG.hunt, c = h.car, p = HG.player; p.pos.set(c.pos.x + 1.6, c.pos.y, c.pos.z); step(4); h.use(); step(60); }); await shot(g, `s_${tag}_ride`); console.log(tag, 'RIDE', await ev(() => !!HG.player.ride));
  await b.close();
}
report();
