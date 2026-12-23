// Map list, trips and every new mission: node test/life.mjs ui | start <region> | live <region>
import { start, shot, report, RICH } from './lib.mjs';
const [mode = 'ui', k = 'savanna', w = 844, h = 390] = process.argv.slice(2), trips = { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 };
const { b, g } = await start({ save: RICH({ region: mode === 'ui' ? 'texas' : k, xp: 90000, owned: ['lever3030', 'binos6', 'bolt308', 'r375', 'safari16', 'range1'], weapon: 'r375', africa: { paid: true, ...(mode === 'ui' ? {} : { trips }) } }), w: +w, h: +h });
if (mode === 'ui') {
  await g.evaluate(() => HG.ui.do_board()); await shot(g, 'li_board'); await g.evaluate(() => HG.ui.do_where()); await shot(g, 'li_where'); await g.evaluate(() => { HG.ui.el.querySelector('.body').scrollTop = 9999; }); await shot(g, 'li_where2');
  await g.evaluate(() => HG.ui.do_travel('savanna')); await shot(g, 'li_trip'); const m0 = await g.evaluate(() => HG.save.money); await g.evaluate(() => HG.ui.do_paytrip('savanna')); await g.waitForFunction("HG.world.region===HG.world.region&&HG.save.region==='savanna'&&HG.ui.name==='board'", null, { timeout: 20000, polling: 200 }); await shot(g, 'li_board2');
  console.log(await g.evaluate((m0) => ({ paid: m0 - HG.save.money, trips: HG.save.africa, region: HG.save.region, missions: [...document.querySelectorAll('.mis')].length }), m0));
} else console.log(k, await g.evaluate(([mode, k]) => {
  const out = [];
  if (mode === 'start') { for (const id of Object.keys(HG.missions || {}).filter((i) => HG.missions[i].region === k)) { HG.startHunt({ mission: id, weapon: 'r375', hour: HG.missions[id].start }); step(40); const H = HG.hunt, G = H.guide, a = G.chooseHerd(); out.push(`${id}: goals ${H.run.goals.map((q) => q.text).join(' + ')} | after ${a ? a.S.short + ' ' + Math.round(Math.hypot(a.center()[0] - H.p.pos.x, a.center()[1] - H.p.pos.z)) + 'm' : 'NOTHING'}`); HG.endHunt(); } return out; }
  HG.startHunt({ mission: 'free', weapon: 'r375', hour: 9, weather: 'clear' }); const H = HG.hunt, S = {}, notes = new Set(), t0 = performance.now(); const toast = HG.hud.toast; HG.hud.toast = function (t, ...a) { notes.add(String(t)); return toast.call(this, t, ...a); };
  for (let i = 0; i < 300 && performance.now() - t0 < 32000; i++) { step(20); for (const a of HG.world.animals) if (!a.dead) { const s = (S[a.g.species] ||= { n: 0, st: {}, wet: 0, bad: 0 }); s.st[a.state] = (s.st[a.state] || 0) + 1; const d = HG.world.terrain.waterDepth(a.pos.x, a.pos.z); if (d > 0.9 && !a.S.swim) s.wet++; if (!isFinite(a.pos.x + a.pos.y)) s.bad++; } }
  for (const a of HG.world.animals) S[a.g.species] && S[a.g.species].n++; for (const s in S) { const v = S[s], tot = Object.values(v.st).reduce((x, y) => x + y, 0); out.push(s + ' x' + v.n + ' ' + Object.entries(v.st).sort((a, b) => b[1] - a[1]).map(([q, n]) => q + ' ' + Math.round((n / tot) * 100) + '%').join(' ') + (v.wet ? ' DEEP ' + Math.round((v.wet / tot) * 100) + '%' : '') + (v.bad ? ' NAN' : '')); }
  return [...out, 'minutes ' + Math.round(HG.world.time / 60), ...[...notes].slice(0, 12)];
}, [mode, k]));
report(); await b.close();
