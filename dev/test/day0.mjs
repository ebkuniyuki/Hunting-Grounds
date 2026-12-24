// A brand-new ranch, before its first two weeks: each job is done once and paid once. node test/day0.mjs [old page]
import { resolve } from 'node:path';
if (process.argv[2]) process.env.HG_PAGE = resolve(process.argv[2]);
const { start, report, RICH } = await import('./lib.mjs');
const { b, g } = await start({ save: RICH({ money: 900000, xp: 200000, ranch: null }), w: 844, h: 390 });
console.log(await g.evaluate(async () => {
  const u = HG.ui, s = HG.save, out = [], r2 = HG.r2;
  u.do_layouts('breaks', 'cattle', '1'); u.do_laybuy(); u.do_laybuy();
  const R = s.ranch;
  for (const e of R.items) e.ready = R.day;
  const a = R.apply.hand[0];
  a.mode = 'orders'; R.crew = [a]; R.jobs = [];
  out.push('ranch day ' + R.day);
  const blind = R.items.find((e) => r2.BUILDS[e.t].blind), feed = R.items.find((e) => r2.BUILDS[e.t].feed);
  if (feed) feed.fill = 0.3;
  for (const [k, ref] of [['road', 0], ['blind', blind?.id], ['clear', (blind || feed)?.id], ['fill', feed?.id], ['count', 0]]) if (k === 'road' || k === 'count' || ref) r2.addJob(R, k, ref);
  const n0 = r2.openJobs(R).length, m0 = s.money;
  await HG.visitRanch(9);
  const h = HG.hunt, c = h.crew;
  h.weatherT = 1e9; HG.world.sky.setWeather('clear'); HG.input.poll = () => {}; c.calm = 1e9; HG.player.pos.x += 30;
  const runs = {}, f = c.finish.bind(c);
  c.finish = () => { const k = c.job?.k; f(); if (k) runs[k] = (runs[k] || 0) + 1; };
  for (let i = 0; i < 900 * 10; i++) h.update(1 / 10);
  out.push(`${n0} jobs ordered, still open ${r2.openJobs(R).length}, times each was done ${JSON.stringify(runs)}, paid $${m0 - s.money} in 15 minutes`);
  out.push(Object.values(runs).some((v) => v > 1) || r2.openJobs(R).length ? 'BAD: jobs repeat or never finish' : 'ok: once each');
  HG.endHunt();
  const m1 = s.money, G0 = JSON.stringify(R.goals);
  for (let i = 0; i < 4; i++) { u.do_ranch('office'); u.do_ranch('goals'); }
  out.push(`goals ${G0} then ${JSON.stringify(R.goals)}, opening the pages changed money by ${s.money - m1}`);
  return out.join('\n');
}));
report(); await b.close();
