// Season and weather rules on several maps: node test/rules.mjs <region> [region ...]
import { start, report, RICH } from './lib.mjs';
const trips = { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 };
const { b, g } = await start({ save: RICH({ region: 'texas', seenHelp: true, africa: { paid: true, trips } }), w: 844, h: 390, touch: true });
let bad = 0;
const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + t); };
for (const k of process.argv.slice(2)) {
  const r = await g.evaluate(async (k) => {
    if (HG.save.region !== k) await HG.travel(k);
    const R = HG.world.region, out = { rows: [], snowWarm: 0, velvet: [], phases: [] }, was = HG.save.stats.hunts;
    for (let n = 0; n < 9; n++) { HG.save.stats.hunts = n; out.phases.push(HG.phaseOf(R, HG.save)); }
    HG.save.stats.hunts = was;
    for (let p = 0; p < 8; p++) {
      HG.seaPick = p;
      HG.startHunt({ mission: 'free', weapon: 'lever3030', hour: 6.6 });
      HG.input.poll = () => {};
      HG.frame(0.05);
      const h = HG.hunt, w = HG.world, S = HG.seaOf(R, p), seen = {}, dawn = Math.round(HG.tempAt(k, 6.6, 'clear')), noon = Math.round(HG.tempAt(k, 13, 'clear'));
      // 400 changes of weather through the day, counted by kind
      for (let i = 0; i < 400; i++) {
        w.sky.hour = (i * 0.7) % 24;
        w.sky.setWeather(HG.nextSky(h), true);
        const id = w.sky.weatherId;
        seen[id] = (seen[id] || 0) + 1;
        if (id === 'snow' && HG.tempAt(k, w.sky.hour, 'clear') > 42) out.snowWarm++;
        if (id === 'mist' && !(w.sky.hour > 4 && w.sky.hour < 9.5)) out.mistLate = (out.mistLate || 0) + 1;
      }
      const deer = w.animals.filter((a) => a.g.rack && ['whitetail', 'muley', 'elk'].includes(a.g.species));
      out.velvet.push(deer.length ? `${deer.filter((a) => a.g.velvet).length}/${deer.length}` : '-');
      const wet = ((seen.rain || 0) + (seen.drizzle || 0) + (seen.storm || 0) + (seen.snow || 0)) / 4;
      out.rows.push(`${p} ${S.n}: dawn ${dawn}F, noon ${noon}F, wet ${wet.toFixed(0)}%, snow ${((seen.snow || 0) / 4).toFixed(0)}%, mist ${((seen.mist || 0) / 4).toFixed(0)}%`);
      out['wet' + p] = ((seen.rain || 0) + (seen.drizzle || 0) + (seen.storm || 0)) / 4;
      HG.endHunt();
    }
    HG.seaPick = null;
    // Chips on the free hunt and photo safari screens
    const chips = (s) => [...HG.ui.el.querySelectorAll(s)].map((e) => e.textContent.trim());
    HG.ui.do_free();
    out.free = [chips('[data-do^="freeset:sea"]'), chips('[data-do^="freeset:wx"]')];
    const fall = HG.ui.el.querySelectorAll('[data-do^="freeset:sea"]')[2];
    if (fall) fall.click();
    out.picked = HG.ui.el.querySelectorAll('[data-do^="freeset:sea"]')[2]?.getAttribute('aria-pressed') || HG.ui.el.querySelectorAll('[data-do^="freeset:sea"]')[2]?.className;
    out.wx2 = chips('[data-do^="freeset:wx"]');
    return out;
  }, k);
  console.log(`== ${k}\n${r.rows.join('\n')}`);
  const af = !['texas', 'colorado', 'wetlands'].includes(k);
  say(r.phases.join() === '0,1,2,3,4,5,6,7,0', `one season per hunt: ${r.phases.join()}`);
  say(r.snowWarm === 0, `no snow when it is warm (${r.snowWarm})`);
  say(!r.mistLate, `mist only near dawn (${r.mistLate || 0} late)`);
  if (af) say(r.wet2 + r.wet3 > 3 * (r.wet6 + r.wet7) && r.wet2 + r.wet3 > 2 * (r.wet0 + r.wet7), `rainy season is wetter than the dry one: ${r.wet2 + r.wet3} against ${r.wet6 + r.wet7}`);
  else say(r.velvet.slice(0, 5).every((v) => /^0\/|^-/.test(v)) && r.velvet.slice(5).some((v) => !/^0\/|^-/.test(v)), `velvet only in late spring and summer: ${r.velvet.join(' ')}`);
  say(r.free[0].length >= 5, `free hunt seasons: ${r.free[0].join(', ')}`);
  say(r.free[1].length >= 6, `free hunt weather: ${r.free[1].join(', ')}; after picking another season: ${r.wx2.join(', ')} (${r.picked})`);
}
// Velvet pay, and winter comfort
console.log(await g.evaluate(() => {
  const mk = (v) => HG.gene('whitetail', 5, { sex: 'm', age: 5, ...(v ? { velvet: 1 } : {}) });
  const info = { dist: 90, zone: 'vital', shots: 1, unaware: true, weapon: 'lever3030' };
  const a = HG.payOf(mk(0), info, []), c = HG.payOf(mk(1), info, []);
  return `velvet pay ${a.money} > ${c.money}, ${JSON.stringify(c.bonus)}`;
}));
if (bad) console.log(`Error: ${bad} rules failed`);
report();
await b.close();
