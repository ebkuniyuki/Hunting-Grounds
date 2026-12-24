// Stand or park in the ranch hand's way: in the open, in a gateway, on a bridge, and on land with no way across. node test/inway.mjs
import { start, shot, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ money: 900000, xp: 200000, ranch: null }), w: 844, h: 390 });
const land = (plot, lay, far) => g.evaluate(async ([plot, lay, far]) => {
  const u = HG.ui, s = HG.save; if (HG.hunt) HG.endHunt(); s.ranch = null; s.lands = []; s.money = 900000;
  u.do_layouts(plot, lay, '1'); u.do_laybuy(); u.do_laybuy(); const R = s.ranch; for (const e of R.items) e.ready = R.day;
  if (far) R.items = R.items.filter((e) => HG.r2.BUILDS[e.t].shape !== 'bridge');
  const a = R.apply.hand[0]; a.mode = 'orders'; R.crew = [a]; R.jobs = []; await HG.visitRanch(9);
  const h = HG.hunt; h.weatherT = 1e9; HG.world.sky.setWeather('clear'); HG.input.poll = () => {};
  const c = h.crew; window.said = []; const y = c.say.bind(c); c.say = (w, t, k) => { said.push(t); y(w, t, k); };
}, [plot, lay, far]);
const block = (how) => g.evaluate((how) => {
  const h = HG.hunt, c = h.crew, w = HG.world, p = HG.player; said.length = 0; c.calm = 1e9; c.do = 'idle'; c.wait = 1e9; let P = null, spot = null, to = null;
  const goals = []; for (let r = 60; r < 260; r += 25) for (let a = 0; a < 6.28; a += 0.4) goals.push([Math.sin(a) * r, Math.cos(a) * r]);
  for (const q of goals) { const L = c.nav.path(c.truck.pos.x, c.truck.pos.z, q[0], q[1]); if (!L || L.length < 6) continue; let i = -1;
    if (how === 'open' || how === 'ride') i = L.findIndex((e, k) => k > 2 && !e[2] && !L[k + 1]?.[2] && !L[k - 1][2]);
    if (how === 'gate') i = L.findIndex((e) => e[2] && Object.values(w.doors || {}).some((d) => Math.hypot(d.x - e[0], d.z - e[1]) < 1));
    if (how === 'bridge') i = L.findIndex((e) => e[2] && w.bridges.some((d) => Math.hypot(d.x1 + d.dx * 0.5 - e[0], d.z1 + d.dz * 0.5 - e[1]) < 1 || Math.hypot(d.x2 - d.dx * 0.5 - e[0], d.z2 - d.dz * 0.5 - e[1]) < 1));
    if (i > 0) { P = L; spot = L[i]; to = q; break; } }
  if (!P) return how + ': no such route here';
  if (how === 'ride') { h.car.pos.set(spot[0], w.terrain.heightAt(...spot), spot[1]); h.car.v = 0; p.ride || p.board(h.car); } else { p.ride && p.unboard(); p.spawn(spot[0], spot[1], 0); }
  let done = 0, near = 1e9, held = 0; c.drive(to[0], to[1], 4, () => { done = 1; c.do = 'idle'; c.wait = 1e9; });
  let t = 0; for (; t < 240 && !done; t += 1 / 15) { h.update(1 / 15); near = Math.min(near, c.gap(c.truck.pos)); if (c.do === 'drive' && c.truck.v < 0.05) held += 1 / 15; }
  return `${done ? 'ok   ' : 'STUCK'} ${how}: arrived after ${Math.round(t)} s, stood still ${held.toFixed(1)} s, closest ${near.toFixed(1)} m, said ${JSON.stringify(said.slice(0, 3))}`;
}, how);
await land('breaks', 'cattle'); for (const k of ['open', 'ride', 'gate', 'bridge']) console.log(await block(k));
await land('cedarbend', 'modern'); for (const k of ['gate', 'bridge']) console.log(await block(k));
for (const plot of ['bigthicket', 'breaks', 'cedarbend']) { await land(plot, 'cattle', 1);
  console.log(plot, 'no bridges:', await g.evaluate(() => { const h = HG.hunt, c = h.crew, R = HG.save.ranch; c.calm = 1e9; R.crew[0].mode = 'full'; R.crew[0].budget = 900; for (const e of R.items) if (HG.r2.BUILDS[e.t].feed) e.fill = 0.1; HG.r2.addJob(R, 'watch', 0, { sp: R.animals[0].s }); HG.r2.addJob(R, 'count', 0, {}); const n = {}; let last = ''; for (let i = 0; i < 400 * 15; i++) { h.update(1 / 15); if (c.do !== last) { last = c.do; n[last] = (n[last] || 0) + 1; } } return JSON.stringify({ n, done: R.jobs.filter((j) => j.done != null).map((j) => j.k), open: HG.r2.openJobs(R).map((j) => j.k), left: c.skip?.size || 0, said: said.slice(0, 5) }); })); }
report(); await b.close();
