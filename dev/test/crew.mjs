// The ranch hand on the land: node test/crew.mjs [plot layout seconds mode hour]
import { start, shot, report, RICH } from './lib.mjs';
const [plot = 'cedarbend', lay = 'modern', secs = '420', mode = 'full', hour = '9'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 400000, xp: 90000, ranch: null }), w: 844, h: 390, touch: true });
const go = (s) => g.evaluate((s) => { const [f, ...a] = s.split(':'); HG.ui['do_' + f](...a); }, s);
await go(`layouts:${plot}:${lay}:1`); await go('laybuy'); await go('laybuy'); await g.waitForTimeout(200);
console.log(await g.evaluate(([mode]) => {
  const R = HG.save.ranch; if (!R) return 'NOT BOUGHT';
  for (const e of R.items) e.ready = R.day;
  HG.r2.refreshJobs(R);
  const a = R.apply.hand[0]; a.mode = mode; a.budget = 600; R.crew = [a, R.apply.fix[0], R.apply.wild[0]];
  for (let i = 0; i < 3; i++) HG.r2.tick(R);
  for (const e of R.items) if (HG.r2.BUILDS[e.t].feed) e.fill = 0.2;
  R.fw = 0.5;
  const w = R.items.find((e) => HG.r2.BUILDS[e.t].blind); if (w) w.w = 0.45;
  HG.r2.addJob(R, 'watch', 0, { sp: 'whitetail' });
  return `${R.name}: hand ${a.name} (${a.kind}), ${R.items.length} pieces, jobs ${HG.r2.openJobs(R).map((j) => j.k)}`;
}, [mode]));
await g.evaluate((h) => HG.visitRanch(h), +hour); await g.waitForTimeout(500);
const t0 = Date.now();
const log = await g.evaluate((secs) => {
  HG.hunt.weatherT = 1e9; HG.input.poll = () => {};
  const h = HG.hunt, c = h.crew, out = [], say = (t) => out.push(`${Math.round(c.t)}s ${t}`);
  if (!c?.man) return ['no hand'];
  const old = c.say.bind(c); c.say = (w, t, g) => { say(`SAYS ${w}: ${t}`); old(w, t, g); };
  let last = '', dist = 0, lx = c.truck.pos.x, lz = c.truck.pos.z, fails = 0, wet = 0, cross = 0, gates = 0, tPlan = 0;
  const dr = c.drive.bind(c);
  c.drive = (...a) => { const t = performance.now(), r = dr(...a); tPlan = Math.max(tPlan, performance.now() - t); if (!r) { fails++; say(`NO WAY to ${a[0].toFixed(0)},${a[1].toFixed(0)}`); } return r; };
  for (let i = 0; i < secs * 15; i++) {
    h.update(1 / 15);
    const k = c.do + (c.job ? ':' + c.job.k : '');
    if (k !== last) { say(`${k} (${c.man.pos.x.toFixed(0)},${c.man.pos.z.toFixed(0)}) gap ${c.gap().toFixed(0)}`); last = k; }
    const T = HG.world.terrain, p = c.truck.pos, d = Math.hypot(p.x - lx, p.z - lz); dist += d;
    if (d > 0.01) { if (T.waterDepth(p.x, p.z) > 0.6 && !HG.world.onBridge(p.x, p.z, p.y)) wet++; if (d < 3 && c.nav?.shut(lx, lz, p.x, p.z)) cross++; }
    lx = p.x; lz = p.z;
    for (const q of Object.values(HG.world.doors)) if (q.open > 0.8) gates = 1;
  }
  out.push(`drove ${Math.round(dist)} m, no route ${fails}, frames in deep water ${wet}, through fences ${cross}, a gate opened ${gates}, slowest route ${tPlan.toFixed(0)} ms, gates ${Object.keys(HG.world.doors).length}, bridges ${HG.world.bridges.length}`);
  const R = HG.save.ranch;
  out.push('done: ' + R.jobs.filter((j) => j.done).map((j) => `${j.k}: ${j.rep} [${j.by}, $${j.cost}]`).join('\n      '));
  return out;
}, +secs);
console.log(log.join('\n')); console.log(`${Date.now() - t0} ms`);
for (let i = 0; i < 40; i++) { const d = await g.evaluate(() => { const c = HG.hunt.crew; for (let i = 0; i < 15; i++) HG.hunt.update(1 / 15); return c.do; }); if (d === 'drive') break; }
await g.evaluate(() => {
  const c = HG.hunt.crew, P = HG.player, T = HG.world.terrain, k = c.truck, f = 14;
  P.pos.set(k.pos.x + Math.sin(k.yaw + 0.5) * f, 0, k.pos.z + Math.cos(k.yaw + 0.5) * f); P.pos.y = T.heightAt(P.pos.x, P.pos.z);
  P.cam.yaw = P.view.yaw = Math.atan2(k.pos.x - P.pos.x, k.pos.z - P.pos.z); for (let i = 0; i < 6; i++) HG.frame(0.03);
});
await shot(g, `cr_drive_${plot}`);
await g.evaluate(() => {
  const c = HG.hunt.crew, P = HG.player, T = HG.world.terrain, m = c.man.pos;
  if (c.do === 'drive') { c.truck.v = 0; c.man.hop(c.truck.pos.x + 2, c.truck.pos.z); c.do = 'idle'; c.wait = 40; }
  P.pos.set(m.x + 2.4, 0, m.z + 1.2); P.pos.y = T.heightAt(P.pos.x, P.pos.z); P.cam.yaw = P.view.yaw = Math.atan2(m.x - P.pos.x, m.z - P.pos.z); for (let i = 0; i < 12; i++) HG.frame(0.05);
});
await shot(g, `cr_talk_${plot}`);
console.log('prompt:', await g.evaluate(() => HG.hunt.action?.text));
report(); await b.close();
