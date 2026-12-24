// A bot plays wetlands missions with real shots. node test/wetbot.mjs mission,mission [runs]
import { start, shot, report, RICH } from './lib.mjs';
const ids = process.argv[2].split(','), runs = +(process.argv[3] || 2), { b, g } = await start({ save: RICH({ region: process.env.REG || 'wetlands', xp: 90000, rep: 300 }) });
await g.evaluate(() => {
  HG.settings.killcam = false;
  window.play = (id, max) => {
    if (HG.hunt) HG.endHunt(); const M = HG.missions[id]; HG.startHunt({ mission: id, weapon: M.lend || 'bolt308', hour: M.start }); const h = HG.hunt, p = HG.player, w = HG.world, T = w.terrain, inp = HG.input; inp.poll = () => {}; step(4);
    let bag = [], t = 0, shots = 0, tags = 0, flew = 0, spot = 0, calls = 0, wait = 0; const gun = !!p.weapon.pellets, done = () => ({ id, done: h.run.done, failed: h.run.failed, t: Math.round(t), shots, tags, inAir: flew, calls, spooked: h.stat.spooked, pay: h.payout?.money, bag: bag.join(' '), left: h.reserve });
    const tick = (n = 1) => { step(n); t += n * 0.05; if (HG.state === 'card') { const a = HG.card.a; bag.push(a.g.species + (h.run.goals[0].n)); HG.cardDone(); tags++; step(2); } }, want = (a) => !a.gone && !a.harvested && h.run.goals.some((q) => q.n < q.count && q.species === a.g.species && (!q.sex || q.sex === a.g.sex) && (!q.minRating || a.g.rating >= q.minRating) && (!q.legend || a.g.legend === q.legend)), far = (a) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z);
    while (t < max && !h.run.done && !h.run.failed) {
      const dead = w.animals.find((a) => a.dead && !a.harvested && a.info && a.alt <= 0); if (dead && !w.animals.some((a) => want(a) && !a.dead && gun && far(a) < 32 && a.alt > 0.5)) { if (p.mode !== 'walk') p.setMode(p.mode); p.blind && p.leaveBlind(); p.pos.set(dead.pos.x + 1.6, T.heightAt(dead.pos.x + 1.6, dead.pos.z), dead.pos.z); tick(3); h.use(); tick(12); wait = 0; continue; }
      const c = w.animals.filter((a) => want(a) && !a.dead).sort((a, b) => far(a) - far(b)); if (!c.length) { tick(20); continue; }
      const bird = c[0].S.waterfowl, reach = gun ? 27 : 110;
      if (bird && !p.blind && !wait) { const l = w.props.list.filter((q) => q.decoys)[spot++ % 2]; p.enterBlind(l); wait = t + 150; tick(6); }
      if (!bird && far(c[0]) > reach) { const a = c[0]; if (a.S.swim && M.calls && t - (h.lastCall ?? -99) > 12 && calls < 3) { h.lastCall = t; calls++; h.call(M.calls[0]); } for (let k = 0; k < 30; k++) { const n = k * 0.7, x = a.pos.x + Math.sin(n) * 70, z = a.pos.z + Math.cos(n) * 70; if (Math.abs(x) < T.bound - 5 && Math.abs(z) < T.bound - 5 && T.waterDepth(x, z) < 0.6 && w.veg.sightBlock(x, T.heightAt(x, z) + 1.6, z, a.pos.x, a.midY, a.pos.z) < 0.4) { p.blind && p.leaveBlind(); p.pos.set(x, T.heightAt(x, z), z); p.stance = 'crouch'; break; } } tick(10); }
      if (bird && wait && t > wait) { p.blind && p.leaveBlind(); wait = 0; continue; }
      if (bird && far(c[0]) > reach && t - (h.lastCall ?? -99) > 14) { h.lastCall = t; calls++; const s = c[0].g.species; h.call(p.calls.find((k) => c[0].S.calls[k]) || M.calls[0]); }
      const a = c.find((a) => far(a) < reach && !a.hidden); if (!a) { if (p.mode === 'aim') p.setMode('aim'); tick(10); continue; }
      if (p.mode !== 'aim') { p.setMode('aim'); tick(6); }
      const zs = a.body.zones(), z = (zs.find((q) => q.zone === (a.g.species === 'gator' ? 'head' : 'vital')) || zs[0]).c, e = p.eye, d = Math.hypot(z.x - e.x, z.z - e.z), fl = d / p.weapon.v + 0.05, x = z.x + Math.sin(a.yaw) * a.speed * fl, zz = z.z + Math.cos(a.yaw) * a.speed * fl; p.cam.yaw = p.yaw = Math.atan2(x - e.x, zz - e.z); p.pitch = Math.atan2(z.y - e.y, d); inp.hold.add('breath');
      if (p.ammo === 0) { h.reload(); inp.hold.clear(); tick(20); continue; }
      if (p.aimT >= 1 && p.cool <= 0 && w.veg.sightBlock(e.x, e.y, e.z, z.x, z.y, z.z) < 1) { const n = p.shots; h.fire(); if (p.shots > n) { shots++; a.alt > 0.5 && flew++; } } tick(1);
    }
    return done();
  };
});
for (const id of ids) for (let i = 0; i < runs; i++) console.log(JSON.stringify(await g.evaluate((i) => play(i, 900), id)));
report(); await b.close();
