// Vehicles on wet ground: node test/mud.mjs drive|stuck|look|garage [region]
import { start, shot, report, RICH } from './lib.mjs'; import { execFileSync } from 'node:child_process';
const [, , mode = 'drive', reg = 'texas'] = process.argv, trips = { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 };
const up = mode === 'look' ? { utv: ['winch', 'rack', 'shocks', 'tires'] } : {};
const { b, g } = await start({ save: RICH({ region: reg, seenHelp: true, money: 90000, xp: 60000, africa: { paid: true, trips }, owned: ['lever3030', 'binos6', 'bolt308', 'range1', 'tent', 'v_atv', 'v_utv2', 'v_truck', 'v_safari'], garage: { use: 'utv', up, paint: {} } }), w: 844, h: 390, touch: true }), E = (f, a) => g.evaluate(f, a);
const go = (o = {}) => E((o) => { HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 9, weather: 'clear', ...o }); HG.input.poll = () => {}; for (let i = 0; i < 4; i++) HG.frame(0.05); HG.hunt.weatherT = 1e9; }, o);
if (mode === 'drive') {
  await go();
  // Average speed over 40 straight 6-second runs from random open spots, per vehicle and wetness
  console.log(await E(() => { const w = HG.world, h = HG.hunt, c = h.car, T = w.terrain, out = []; const V = c.V, spots = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; while (spots.length < 40) { const x = (rnd() - 0.5) * T.bound * 1.5, z = (rnd() - 0.5) * T.bound * 1.5; if (T.waterDepth(x, z) > 0 || T.woods(x, z) > 0.35) continue; spots.push([x, z, rnd() * 6.28]); }
    const run = (name, V, up, wet) => { c.V = V; c.up = up; w.wet = wet; let d = 0, bog = 0, t = 0, out = 0; for (const [x, z, yaw] of spots) { c.pos.set(x, T.heightAt(x, z), z); c.yaw = yaw; c.v = 0; c.steer = 0; c.stuck = false; c.sink = 0; c.freed = 0; c.softT = 0; c.bogT = 0; let was = false; for (let i = 0; i < 120; i++) { const ox = c.pos.x, oz = c.pos.z; c.drive(0.05, { my: 1, mx: 0 }); d += Math.hypot(c.pos.x - ox, c.pos.z - oz); t += 0.05; if (c.stuck && !was) { bog++; was = true; } } } out; return `${name} wet ${wet}: ${(d / t).toFixed(1)} m/s, stuck ${bog} of 40`; };
    const Vs = HG.VEH || null; for (const wet of [0, 0.5, 1]) { out.push(run('utv', V, [], wet)); out.push(run('utv+tires', V, ['tires'], wet)); out.push(run('utv+shocks', V, ['shocks'], wet)); } return out.join('\n'); }));
}
if (mode === 'stuck') {
  await go();
  console.log(await E(() => { const w = HG.world, h = HG.hunt, c = h.car, T = w.terrain, p = HG.player, R = {}; w.wet = 1; let best = null; for (let i = 0; i < 6000 && !best; i++) { const x = (Math.random() - 0.5) * T.bound * 1.6, z = (Math.random() - 0.5) * T.bound * 1.6; if (T.waterDepth(x, z) > 0 || T.woods(x, z) > 0.4) continue; const s = HG.softAt(w, x, z); if (s.k > 0.9 && !s.sand) best = [x, z]; } R.spot = best?.map(Math.round); if (!best) return R;
    const put = (up) => { c.up = up; c.pos.set(best[0], T.heightAt(...best), best[1]); c.v = 0; c.stuck = false; c.sink = 0; c.softT = 0; c.bogT = 0; c.freed = 0; for (let i = 0; i < 90 && !c.stuck; i++) c.drive(0.05, { my: 0.6, mx: 0.3 }); return c.stuck; };
    const time = (f) => { let t = 0; while (c.stuck && t < 60) { c.drive(0.05, { my: f(t), mx: 0 }); t += 0.05; } return +t.toFixed(1); };
    R.sinks = put([]); R.rock = time((t) => (Math.floor(t / 0.8) % 2 ? -1 : 1)); put([]); R.hold = time(() => 1); put([]); let idle = 0; for (let i = 0; i < 100; i++) c.drive(0.05, { my: 0, mx: 0 }); R.idleStays = c.stuck; put(['winch']); c.winding = true; R.winch = time(() => 0); const a = [c.pos.x, c.pos.z]; for (let i = 0; i < 60; i++) c.drive(0.05, { my: 1, mx: 0 }); R.after = +Math.hypot(c.pos.x - a[0], c.pos.z - a[1]).toFixed(1); R.restuck = c.stuck;
    // the prompt a player sees
    put(['winch']); p.pos.x = c.pos.x + 1.4; p.pos.z = c.pos.z; HG.input.poll = () => {}; for (let i = 0; i < 3; i++) HG.frame(0.05); R.act1 = h.action?.text; h.action?.f(); for (let i = 0; i < 30; i++) HG.frame(0.05); R.riding = !!p.ride; c.stuck || put(['winch']); for (let i = 0; i < 3; i++) HG.frame(0.05); R.act2 = h.action?.text; h.action?.f(); for (let i = 0; i < 80; i++) HG.frame(0.05); R.free = !c.stuck; R.muddy = +c.muddy.toFixed(2); R.tip = !!HG.save.tipBog; return R; }));
  await shot(g, 'mu_stuck_' + reg);
}
if (mode === 'start') {
  // Every vehicle must be able to leave camp in the wettest weather, on every map, and drive round without a bad trap
  for (const k of process.argv.slice(3)) for (const car of ['utv', 'atv', 'utv2', 'truck', 'safari']) {
    if (trips[k] || k === 'bushveld') { if (car !== 'utv') continue; }
    console.log(await E(async ([k, car]) => {
      HG.save.garage.use = car; if (HG.save.region !== k) await HG.travel(k); HG.seaPick = 3; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 9, weather: 'rain' }); HG.input.poll = () => {}; for (let i = 0; i < 4; i++) HG.frame(0.05); HG.hunt.weatherT = 1e9; HG.seaPick = null;
      const w = HG.world, c = HG.hunt.car, x0 = c.pos.x, z0 = c.pos.z; w.wet = 1; c.softT = 0; let stuckAt = -1, bogs = 0, trap = 0, t = 0; for (let i = 0; i < 160; i++) { c.drive(0.05, { my: 1, mx: 0 }); if (c.stuck && stuckAt < 0) stuckAt = i * 0.05; } const left = Math.hypot(c.pos.x - x0, c.pos.z - z0);
      // Three minutes of careless driving: weaving at part throttle, rocking out when stuck
      let was = c.stuck; for (let i = 0; i < 3600; i++) { t += 0.05; if (c.stuck) { trap += 0.05; c.drive(0.05, { my: Math.floor(t / 0.7) % 2 ? -1 : 1, mx: 0 }); } else c.drive(0.05, { my: 0.5 + 0.5 * Math.sin(t * 0.21), mx: Math.sin(t * 0.33) * 0.6 }); if (c.stuck && !was) bogs++; was = c.stuck; }
      HG.endHunt(); return k + ' ' + car + ': ' + left.toFixed(0) + ' m in 8 s, stuck leaving camp ' + (stuckAt < 0 ? 'no' : 'at ' + stuckAt.toFixed(1) + ' s') + ', then stuck ' + bogs + ' times in 3 minutes, ' + (bogs ? (trap / bogs).toFixed(1) : 0) + ' s each';
    }, [k, car]));
  }
}
if (mode === 'look') {
  const f = []; for (const [n, wet] of [['dry', 0], ['wet', 0.5], ['soaked', 1]]) { if (n === 'dry') { await go({ hour: 10 }); }
    await E((wet) => { const w = HG.world, h = HG.hunt, c = h.car, p = HG.player, T = w.terrain; if (!window.__sp) { let b = null; for (let i = 0; i < 40000 && !b; i++) { const x = (Math.random() - 0.5) * T.bound * 1.5, z = (Math.random() - 0.5) * T.bound * 1.5; if (T.waterDepth(x, z) > 0 || T.roadDist(x, z) > 0.5) continue; for (let a = 0; a < 6.28 && !b; a += 0.1) if ([5, 10, 16, 24].every((d) => T.roadDist(x + Math.sin(a) * d, z + Math.cos(a) * d) < 0.9)) b = [x, z, a]; } window.__sp = b; } const [x, z, a] = window.__sp, cx = x + Math.sin(a + 0.22) * 8, cz = z + Math.cos(a + 0.22) * 8; w.wet = wet; c.muddy = wet; c.pos.set(cx, T.heightAt(cx, cz), cz); c.yaw = a + 0.9; c.v = 0; c.place(0); c.paintMud(); p.pos.x = x; p.pos.z = z; p.yaw = p.cam.yaw = a; p.cam.pitch = -0.2; for (let i = 0; i < 12; i++) HG.frame(0.05); w.wet = wet; HG.frame(0.02); }, wet); await shot(g, `mu_${n}_${reg}`); f.push(`mu_${n}_${reg}.jpg`); }
  execFileSync('node', ['test/sheet.mjs', `mud_${reg}.jpg`, '1', ...f]);
}
if (mode === 'garage') {
  const f = []; for (const k of ['utv', 'atv', 'utv2', 'truck', 'safari']) { console.log(k, await E((k) => { HG.ui.do_garage(k); for (const u of ['winch', 'rack', 'shocks']) { const e = HG.ui.el.querySelector(`[data-do="carup:${u}"]`); e ? e.click() : 0; } return HG.save.garage.up[k]?.join() + ' $' + HG.save.money; }, k)); await g.waitForTimeout(500); await shot(g, 'mu_g_' + k, false); f.push(`mu_g_${k}.jpg`); } execFileSync('node', ['test/sheet.mjs', 'mud_garage.jpg', '2', ...f]);
}
report(); await b.close();
