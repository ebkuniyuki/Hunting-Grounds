// How animals behave when nobody bothers them, and when somebody does. No drawing, so a whole day takes seconds.
//   node test/wild.mjs day <region> [weather]     what they do through 24 hours, and whether they keep to the same places
//   node test/wild.mjs alarm <region>             frighten one animal: who else notices, who runs, do they get back together
//   node test/wild.mjs weather <region>           the same morning in clear weather, in a storm, and after it
// HG_PAGE=<file> runs the same thing on another version of the game.
import { start, report, RICH } from './lib.mjs';
const [mode = 'day', key = 'texas', arg] = process.argv.slice(2), { b, g } = await start({ save: RICH({ region: key, xp: 90000, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
await g.evaluate(() => {
  window.go = (hour, weather) => { if (HG.hunt) HG.endHunt(); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour, weather }); const w = HG.world, p = HG.player; p.active = false; HG.hunt.weatherT = 1e9; return w; };
  // Moves only sky, herds and animals, with the player out of the way
  window.run = (sec, dt = 0.25, each) => { const w = HG.world, s = w.sky, eye = { x: 0, y: 5, z: 0 }; for (let t = 0, i = 0; t < sec; t += dt, i++) { w.time += dt; s.hour = (s.hour + dt * 24 / 3600) % 24; i % 4 || s.update(dt * 4, eye, w.camera, w.time); window.wildTick?.(dt); for (const h of w.herds) h.update(w.time); for (const a of w.animals) a.update(dt, true); each && each(i, w); } };
  window.spread = (h) => { const m = h.members.filter((a) => !a.dead && !a.gone), c = h.center(); return Math.max(...m.map((a) => Math.hypot(a.pos.x - c[0], a.pos.z - c[1]))); };
});
if (mode === 'day') {
  const r = await g.evaluate(([wx]) => {
    const w = go(5, wx || 'clear'), T = w.terrain, by = Array.from({ length: 24 }, () => ({ rest: 0, feed: 0, drink: 0, travel: 0, other: 0, n: 0 })), herds = new Map(), drinks = {}, t0 = performance.now();
    run(3600, 0.25, (i, w) => { if (i % 40) return; const o = by[Math.floor(w.sky.hour)]; for (const a of w.animals) { if (a.S.swim) continue; o.n++; o[a.state in o ? a.state : 'other']++; }
      for (const h of w.herds) { if (h.S.swim || !h.goal) continue; const e = herds.get(h) || herds.set(h, { sp: h.species, rest: [], drink: 0, was: null, far: 0, x: h.x, z: h.z }).get(h), a = h.members[0]; if (!a) continue; const c = h.center(); if (c) e.far = Math.max(e.far, Math.hypot(c[0] - e.x, c[1] - e.z)); if (a.state === 'rest' && !e.rest.some((p) => Math.hypot(p[0] - a.pos.x, p[1] - a.pos.z) < 22)) e.rest.push([a.pos.x, a.pos.z]); a.state === 'drink' && e.was !== 'drink' && (e.drink++, (drinks[Math.floor(w.sky.hour)] = (drinks[Math.floor(w.sky.hour)] || 0) + 1)); e.was = a.state; } });
    const L = [...herds.values()], per = {}; for (const e of L) { const q = (per[e.sp] ||= { herds: 0, beds: 0, drinks: 0, far: 0 }); q.herds++; q.beds += e.rest.length; q.drinks += e.drink; q.far = Math.max(q.far, Math.round(e.far)); }
    return { ms: Math.round(performance.now() - t0), by: by.map((o, h) => `${String(h).padStart(2)}h rest ${Math.round(100 * o.rest / o.n)}% feed ${Math.round(100 * o.feed / o.n)}% drink ${Math.round(100 * o.drink / o.n)}% walk ${Math.round(100 * o.travel / o.n)}% other ${Math.round(100 * o.other / o.n)}%   herds that came to drink ${drinks[h] || 0}`), per, bedsPerHerd: +(L.reduce((s, e) => s + e.rest.length, 0) / L.length).toFixed(1), drinksPerHerd: +(L.reduce((s, e) => s + e.drink, 0) / L.length).toFixed(1) };
  }, [arg]);
  console.log(key, arg || 'clear', `simulated a day in ${r.ms} ms`); console.log(r.by.join('\n')); console.log('resting places per herd', r.bedsPerHerd, ' drinks per herd', r.drinksPerHerd); console.log(Object.entries(r.per).map(([k, v]) => `${k}: herds ${v.herds}, beds ${(v.beds / v.herds).toFixed(1)}, drinks ${(v.drinks / v.herds).toFixed(1)}, furthest ${v.far} m`).join('\n'));
}
if (mode === 'alarm') {
  const r = await g.evaluate(() => {
    const out = { trials: 0, own: 0, ownRun: 0, other: 0, otherRun: 0, otherLook: 0, near: [], mid: [], late: [], stood: 0 };
    for (let k = 0; k < 6; k++) {
      const w = go(7 + k * 0.4, 'clear'); run(120);
      for (const h of w.herds.filter((h) => !h.S.swim && !h.S.danger && !h.S.hunter && h.members.length > 2).slice(0, 5)) {
        const a = h.members[0], x = a.pos.x + 25, z = a.pos.z + 10; if (h.members.some((m) => m.state === 'flee')) continue;
        const others = w.animals.filter((m) => m.herd !== h && !m.S.swim && !m.S.danger && !m.dead && m.state !== 'flee' && m.pos.distanceTo(a.pos) < 80); out.trials++; const s0 = spread(h);
        a.flee(x, z, 'sight'); const ran = new Set(), look = new Set(); run(8, 0.1, () => { for (const m of h.members) m.state === 'flee' && ran.add(m); for (const m of others) m.state === 'flee' ? look.add(m) && ran.add(m) : m.state === 'alert' && look.add(m); });
        out.own += h.members.length; out.ownRun += h.members.filter((m) => ran.has(m)).length; out.stood += h.members.some((m) => !ran.has(m)) ? 1 : 0; out.other += others.length; out.otherRun += others.filter((m) => ran.has(m)).length; out.otherLook += others.filter((m) => look.has(m)).length;
        out.near.push(s0); run(12, 0.1); out.mid.push(spread(h)); run(75); out.late.push(spread(h));
      }
    }
    const avg = (l) => +(l.reduce((s, v) => s + v, 0) / l.length).toFixed(0); return { ...out, near: avg(out.near), mid: avg(out.mid), late: avg(out.late) };
  });
  console.log(`${key}: ${r.trials} frights. Own herd ran: ${r.ownRun} of ${r.own} (herds where somebody stood still: ${r.stood}). Other kinds within 80 m: ${r.other}, looked up ${r.otherLook}, ran ${r.otherRun}. Herd width before ${r.near} m, after 20 s ${r.mid} m, after 95 s ${r.late} m`);
}
if (mode === 'weather') {
  const r = await g.evaluate(() => {
    const T = () => HG.world.terrain, look = (w) => { let n = 0, up = 0, cover = 0; for (const a of w.animals) { if (a.S.swim || a.dead) continue; n++; a.state === 'rest' || up++; cover += Math.max(T().woods(a.pos.x, a.pos.z), T().brush(a.pos.x, a.pos.z)) > 0.45 ? 1 : 0; } return `${Math.round(100 * up / n)}% on their feet, ${Math.round(100 * cover / n)}% in cover`; };
    const out = []; for (const hour of [7.5, 16.5]) { let w = go(hour, 'clear'); run(200); out.push(`${hour}h clear: ${look(w)}`); w.sky.setWeather('storm'); run(200); out.push(`  storm: ${look(w)}`); w.sky.setWeather('overcast'); run(150); out.push(`  after it: ${look(w)}`); } return out;
  });
  console.log(key + '\n' + r.join('\n'));
}
// Do animals walk in circles or get stuck?   node test/wild.mjs spin <region>
if (mode === 'spin') {
  const r = await g.evaluate(() => {
    const w = go(9, 'clear'), S = new Map(); let n = 0; run(130);
    run(900, 0.1, (i) => { for (const a of w.animals) { if (a.S.swim || a.dead) continue; let s = S.get(a); if (!s) S.set(a, (s = { y: a.yaw, turn: 0, orbit: 0, x: a.pos.x, z: a.pos.z, stuck: 0, walk: 0 })); const d = Math.abs(a.yaw - s.y); s.turn += d; s.y = a.yaw; if (a.state === 'travel' && a.speed > 0.2) { s.walk += 0.1; const G = a.herd.goal; G && Math.hypot(G.x + a.slot[0] - a.pos.x, G.z + a.slot[1] - a.pos.z) < 9 && (s.orbit += 0.1); } if (i % 200 === 0) { a.state === 'travel' && a.speed > 0.2 && Math.hypot(a.pos.x - s.x, a.pos.z - s.z) < 5 && (s.stuck += 20); s.x = a.pos.x; s.z = a.pos.z; } } });
    const L = [...S.entries()]; const bad = L.filter(([, s]) => s.stuck >= 40).map(([a, s]) => a.g.species + ':' + s.stuck + 's'); return { animals: L.length, turns: (L.reduce((s, [, v]) => s + v.turn, 0) / L.length / 6.283).toFixed(1), worst: Math.round(Math.max(...L.map(([, v]) => v.turn)) / 6.283), walk: Math.round(L.reduce((s, [, v]) => s + v.walk, 0) / L.length), orbit: Math.round(L.reduce((s, [, v]) => s + v.orbit, 0) / L.length), bad };
  });
  console.log(`${key}: ${r.animals} animals in 15 minutes. Full turns each ${r.turns}, worst ${r.worst}. Walked ${r.walk} s each, of which ${r.orbit} s within 9 m of where it wanted to be. Going nowhere for 40 s or more: ${r.bad.length}  ${r.bad.join(' ')}`);
}
// The player's own land: do the animals still eat, drink and rest inside the fence?   node test/wild.mjs ranch texas
if (mode === 'ranch') {
  await g.evaluate(() => { HG.save.money = 9e6; HG.ui.do_ranch(); }); for (let i = 0; i < 2; i++) await g.click('[data-do="land:gamefarm"]', { timeout: 5000 });
  const r = await g.evaluate(async (wx) => {
    for (const s of ['kudu', 'zebra', 'eland', 'gnu', 'impala']) { HG.ui.do_bsp?.(s); for (let i = 0; i < 6; i++) { HG.ui.do_ranch('buy'); HG.ui.do_bsp(s); const e = document.querySelector('[data-do^="buyani"]'); e && e.click(); } }
    await HG.visitRanch(7); const w = HG.world; const came = w.sky.weatherId; wx && w.sky.setWeather(wx); HG.input.poll = () => {}; HG.player.active = false; HG.hunt && (HG.hunt.weatherT = 1e9); const st = {}, B = w.terrain.bound; let out = 0, n = 0, drinks = 0; const was = new Map(), stuck = new Map();
    run(1800, 0.2, (i) => { if (i % 50) return; for (const a of w.animals) { if (a.dead) continue; n++; st[a.state] = (st[a.state] || 0) + 1; if (Math.abs(a.pos.x) > B + 1 || Math.abs(a.pos.z) > B + 1) out++; if (a.state === 'drink' && was.get(a) !== 'drink') drinks++; was.set(a, a.state); const s = stuck.get(a) || { x: a.pos.x, z: a.pos.z, t: 0 }; if (a.state === 'travel' && Math.hypot(a.pos.x - s.x, a.pos.z - s.z) < 1) s.t += 10; s.x = a.pos.x; s.z = a.pos.z; stuck.set(a, s); } });
    return { came, weather: w.sky.weatherId, name: HG.save.ranch.name, fence: HG.save.ranch.fence, animals: w.animals.length, herds: w.herds.length, states: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, Math.round(100 * v / n) + '%'])), drinks, outside: out, stuckOver60s: [...stuck.values()].filter((s) => s.t > 60).length };
  }, arg);
  console.log('ranch, 7 am to 7 pm', JSON.stringify(r));
}
// Walk up on herds crouched, from downwind: how close do you get before they run, and how long does it take to find the first animal of a kind
//   node test/wild.mjs stalk <region> <species>
if (mode === 'stalk') {
  const r = await g.evaluate((sp) => {
    const inp = HG.input; inp.poll = () => {}; const near = [], got = [], first = []; let t0 = performance.now();
    for (let k = 0; k < 14 && performance.now() - t0 < 60000; k++) {
      if (HG.hunt) HG.endHunt(); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: [6.6, 8, 9.5, 16.5, 17.5][k % 5], weather: 'clear' }); const w = HG.world, p = HG.player, h = HG.hunt, s = w.sky; h.weatherT = 1e9; if (h.guide) h.guide.update = () => {};
      const L = w.herds.filter((q) => q.species === sp); first.push(Math.min(...L.map((q) => { const c = q.center(); return Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z); })));
      for (const q of L.slice(0, 2)) {
        const c = q.center(); if (!c || q.members.some((m) => m.state === 'flee')) continue; const x = c[0] + s.windX * 130, z = c[1] + s.windZ * 130; if (Math.abs(x) > w.terrain.bound - 10 || Math.abs(z) > w.terrain.bound - 10 || w.terrain.waterDepth(x, z) > 0.2) continue;
        p.pos.set(x, w.terrain.heightAt(x, z), z); p.stance = 'crouch'; for (const m of w.animals) m.susp = 0; let d = 999, ran = 0;
        for (let i = 0; i < 340 && !ran; i++) { const m = q.center(); if (!m) break; const dx = m[0] - p.pos.x, dz = m[1] - p.pos.z; d = Math.min(...q.members.filter((e) => !e.dead).map((e) => Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z))); if (d < 22) break; p.cam.yaw = p.yaw = Math.atan2(dx, dz); const wait = q.members.some((e) => e.state === 'alert' && Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < 90); inp.mx = 0; inp.my = wait ? 0 : 1; p.stance = 'crouch'; step(5); ran = q.members.some((e) => e.state === 'flee'); }
        near.push(Math.round(d)); got.push(d < 60 ? 1 : 0); inp.my = 0;
      }
    }
    near.sort((a, b) => a - b); return { n: near.length, near, under60: got.reduce((s, v) => s + v, 0), first: Math.round(first.reduce((s, v) => s + v, 0) / first.length) };
  }, arg || 'whitetail');
  console.log(`${key} ${arg || 'whitetail'}: ${r.n} stalks, got inside 60 m in ${r.under60}, middle distance when it ended ${r.near[r.near.length >> 1]} m, nearest herd at the start ${r.first} m   [${r.near.join(' ')}]`);
}
report(); await b.close();
