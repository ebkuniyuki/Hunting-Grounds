// Does the ranch hand get going while you stand where you arrive? node test/setoff.mjs plot,plot [layout,layout] [repeats]
import { start, report, RICH } from './lib.mjs';
const [plots = 'cedarbend', lays = 'classic,modern,cattle,wildlife,reserve,offgrid,custom', reps = '1'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 900000, xp: 200000, ranch: null }), w: 844, h: 390 });
const known = await g.evaluate(() => Object.keys(HG.r2.LAYOUTS || {}));
let stuck = 0, runs = 0;
for (const plot of plots.split(',')) for (const lay of lays.split(',')) for (let n = 0; n < +reps; n++) {
  const r = await g.evaluate(async ([plot, lay]) => {
    const u = HG.ui, s = HG.save; if (HG.hunt) HG.endHunt(); s.ranch = null; s.lands = []; s.money = 900000;
    u.do_layouts(plot, lay, '1'); u.do_laybuy(); u.do_laybuy(); const R = s.ranch; if (!R) return null;
    for (const e of R.items) { e.ready = R.day; if (HG.r2.BUILDS[e.t].feed) e.fill = 0.2; }
    HG.r2.refreshJobs(R); const a = R.apply.hand[0]; a.mode = 'full'; a.budget = 900; R.crew = [a];
    await HG.visitRanch(9);
    const h = HG.hunt, c = h.crew; if (!c?.man) return { none: 1 };
    const storm = HG.world.sky.weatherId; h.weatherT = 1e9; HG.world.sky.weatherId === 'storm' && HG.world.sky.setWeather('clear'); HG.input.poll = () => {};
    let d = 0, first = 0, fails = 0, x = c.truck.pos.x, z = c.truck.pos.z, gap0 = c.gap(c.truck.pos), hold = 0, worst = 0, why = new Set(), did = new Set();
    const dr = c.drive.bind(c); c.drive = (...q) => { const ok = dr(...q); ok || (fails++, why.add(`${c.job?.k || (c.look ? 'look' : 'you')} to ${q[0] | 0},${q[1] | 0}`)); return ok; };
    for (let i = 0; i < 150 * 15; i++) { h.update(1 / 15); did.add(c.do); const k = Math.hypot(c.truck.pos.x - x, c.truck.pos.z - z); d += k; x = c.truck.pos.x; z = c.truck.pos.z; if (d > 5 && !first) first = i / 15; hold = c.do === 'drive' && k < 0.01 ? hold + 1 / 15 : 0; worst = Math.max(worst, hold); }
    return { d: Math.round(d), first: Math.round(first), fails, gap0: Math.round(gap0), worst: Math.round(worst), at: [c.truck.pos.x | 0, c.truck.pos.z | 0], why: [...why].slice(0, 3), did: [...did].join() + ' ' + storm };
  }, [plot, lay]);
  if (!r) { console.log(plot, lay, 'cannot buy'); continue; }
  runs++; const bad = r.none || r.d < 20 || r.worst > 20; stuck += bad ? 1 : 0;
  console.log(`${bad ? 'STUCK' : 'ok   '} ${plot} ${lay}: drove ${r.d} m, off after ${r.first} s, no route ${r.fails}, truck ${r.gap0} m from you, longest halt ${r.worst} s ${bad ? JSON.stringify([r.at, r.why, r.did]) : ''}`);
}
console.log(`${stuck} of ${runs} stuck; layouts ${known}`); report(); await b.close();
