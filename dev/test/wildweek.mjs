// Can Wildlife Week be finished in Photo Safari, with no hunting? Looks at and photographs real animals the way a player does. node test/wildweek.mjs [region ...]
import { start, report, errs, RICH } from './lib.mjs';
let bad = 0;
for (const region of process.argv.slice(2).length ? process.argv.slice(2) : ['texas', 'colorado']) {
  const { b, g } = await start({ save: RICH({ region, seenHelp: true, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }), touch: true });
  const r = await g.evaluate(async () => {
    HG.festPick = 'wild'; HG.settings.killcam = false; HG.ui.do_gophoto(); HG.ui.close(); HG.input.poll = () => {}; step(40); const h = HG.hunt, p = HG.player, s = HG.save, jobs = () => HG.festOf(s).f.jobs.map((j) => `${j.k} ${j.got}/${j.need}${j.done ? ' done' : ''}`).join(', '), tagged0 = h.haul.length;
    p.active = true; let shots = 0; const used = {};
    const look = (a) => { const z = a.body.zones().find((q) => q.zone === 'vital').c, e = p.eye; p.cam.yaw = p.yaw = Math.atan2(z.x - e.x, z.z - e.z); p.pitch = Math.atan2(z.y - e.y, Math.hypot(z.x - e.x, z.z - e.z)); };
    // Stand beside it where nothing blocks the view, hold still, and watch it feed for a few seconds before the picture
    for (const a of [...h.w.animals].sort((x, y) => (used[x.g.species] || 0) - (used[y.g.species] || 0))) {
      const f = HG.festOf(s).f, sp = a.g.species; if (f.done) break; if (a.dead || a.gone || a.g.age <= 1 || (used[sp] || 0) >= 2) continue; let spot = null;
      for (let k = 0; k < 40 && !spot; k++) { const an = k * 0.4, x = a.pos.x + Math.sin(an) * 26, z = a.pos.z + Math.cos(an) * 26; if (Math.abs(Math.sin(an - a.yaw)) > 0.7 && h.w.terrain.waterDepth(x, z) < 0.3 && h.w.veg.sightBlock(x, h.w.terrain.heightAt(x, z) + 1.6, z, a.pos.x, a.midY, a.pos.z) < 0.2) spot = [x, z, an + Math.PI]; }
      if (!spot) continue; used[sp] = (used[sp] || 0) + 1; p.spawn(...spot); h.w.animals.forEach((e) => { e.perceive = () => {}; e.susp = 0; }); p.setMode('binos');
      for (let i = 0; i < 90; i++) { a.state = 'feed'; a.herd.goal = { type: 'feed', x: a.pos.x, z: a.pos.z }; a.herd.until = 1e9; a.susp = 0; look(a); step(1); }
      h.fire(); step(5); shots++;
    }
    return { jobs: jobs(), done: HG.festOf(s).f.done, shots, tagged: h.haul.length - tagged0, fired: h.stat.shots, prize: s.owned.includes('p_f_wild'), kinds: Object.keys(used).length };
  });
  const good = r.done && r.prize && !r.fired && !r.tagged; good || bad++; console.log(good ? 'ok  ' : 'BAD ', region, JSON.stringify(r)); await b.close();
}
report(); process.exit(bad || errs.length ? 1 : 0);
