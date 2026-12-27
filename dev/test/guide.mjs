// Plays a guided hunt with a simple bot that does what the guides say. node test/guide.mjs [species] [runs]
import { start, shot, report, RICH } from './lib.mjs';
const sp = process.argv[2] || 'impala', runs = +(process.argv[3] || 1), pics = !process.argv[4];
const REG = process.env.REG || { sv: 'savanna', be: 'berg', mi: 'miombo', de: 'delta', lu: 'luangwa' }[sp.split('_')[0]] || 'bushveld', mis = /^(sf|sv|be|mi|de|lu)_/.test(sp);
const { b, g } = await start({ save: RICH({ region: REG, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } } }) });
await g.evaluate(() => {
  window.bot = (max) => {
    const h = HG.hunt, G = h.guide, p = HG.player, inp = HG.input; inp.poll = () => {}; window.wt = 0; let log = [], t = 0, last = '', say = '', fired = 0;
    const r = HG.renderer, o = r.render; r.render = () => {};
    const said = new Set();
    window.botStop = null;
    while (t < max) {
      t += 0.05; HG.frame(0.05); if (HG.state === 'card') { log.push([t | 0, 'TAGGED', HG.card.a.g.detail]); window.botStop = 'card'; break; }
      const txt = G.el && !G.el.hidden ? G.el.innerText.replace('\n', ': ') : ''; if (txt !== say) { say = txt; txt && log.push([t | 0, txt]); }
      if (G.step !== last) { log.push([t | 0, '-> ' + G.step, G.herd?.species, 'd=' + (G.pick ? Math.round(Math.hypot(G.pick.pos.x - p.pos.x, G.pick.pos.z - p.pos.z)) : '-'), 'TvsP=' + Math.round(Math.hypot(G.T.pos.x - p.pos.x, G.T.pos.z - p.pos.z))]); last = G.step; if (window.until === last) { window.until = null; window.botStop = last; break; } }
      inp.mx = 0; inp.my = 0; inp.hold.clear();
      const walk = (x, z, near) => { if (t - (window.wt || 0) > 1.5) { window.wside = window.wp && Math.hypot(window.wp[0] - p.pos.x, window.wp[1] - p.pos.z) < 0.4 && window.walked ? (Math.random() < 0.5 ? 1 : -1) : 0; window.wt = t; window.wp = [p.pos.x, p.pos.z]; window.walked = 0; } window.walked++; if (window.wside) inp.mx = window.wside; const dx = x - p.pos.x, dz = z - p.pos.z; if (Math.hypot(dx, dz) < near) return; p.cam.yaw = Math.atan2(dx, dz); inp.my = 1; };
      if (p.mode === 'aim') { const a = G.pick; if (!a || a.dead || a.state === 'flee' || a.state === 'wounded' || G.step !== 'shoot') { p.setMode('aim'); continue; } const v = a.body.zones().find((z) => z.zone === 'vital').c, e = p.eye, dx = v.x - e.x, dz = v.z - e.z, d = Math.hypot(dx, dz); p.cam.yaw = Math.atan2(dx, dz); p.pitch = Math.atan2(v.y - e.y, d); inp.hold.add('breath'); if ((G.good || G.photoJob(a)) && p.aimT >= 1 && p.breath > 0.3 && p.steady < 0.12 && t - fired > 3) { if (window.until === 'fire') { window.until = null; window.botStop = 'fire'; break; } fired = t; h.fire(); } continue; }
      const act = h.action; if (act && /sticks|Tag|Read/i.test(act.text) && !/page/.test(act.text)) { log.push([t | 0, '[' + act.text + ']']); h.use(); continue; }
      if (p.mode === 'binos') { const a = G.pick; if (!a || !G.photoJob(a) || a.state === 'flee' || p.stance !== 'sticks') { p.setMode('walk'); continue; } const e = p.eye, d = Math.hypot(a.pos.x - e.x, a.pos.z - e.z); p.cam.yaw = p.yaw = Math.atan2(a.pos.x - e.x, a.pos.z - e.z); p.pitch = Math.atan2(a.midY - e.y, d); if (G.good && p.aimT >= 1 && t - fired > 4) { fired = t; h.fire(); log.push([t | 0, 'PHOTO', JSON.stringify(HG.save.photos?.map((q) => q.species + q.s))]); if (h.run.done) { window.botStop = 'photographed'; break; } } continue; }
      if (p.stance === 'sticks') { if (G.pick && G.photoJob(G.pick)) { p.setMode('binos'); continue; } if (window.until === 'sticks' && t > 1) { window.until = null; window.botStop = 'sticks'; break; } if (G.good) p.setMode('aim'); continue; }
      if (G.step === 'blood') { const a = G.blood; a.dead ? walk(a.pos.x, a.pos.z, 1.5) : walk(G.T.pos.x, G.T.pos.z, 4); continue; }
      if (G.step === 'read') { walk(G.track.x, G.track.z, 1); continue; }
      const low = G.T.stance === 'crouch' && ['stalk', 'shoot', 'follow'].includes(G.step); p.stance = low ? 'crouch' : 'stand';
      if (G.step === 'shoot') walk(G.spot.x, G.spot.z, 1); else walk(G.T.pos.x, G.T.pos.z, 4);
    }
    r.render = o; return { log, t, stop: window.botStop };
  };
});
for (let i = 0; i < runs; i++) {
  await g.evaluate((s) => { HG.settings.killcam = false; if (/^(sf|sv|be|mi|de|lu)_/.test(s)) { HG.save.xp = 90000; const w = HG.missions[s].lend || 'bolt308'; return HG.startHunt({ mission: s, weapon: w, hour: HG.missions[s].start }); } const T = HG.missions; T.test = { region: HG.save.region, name: 'Test', brief: '', difficulty: 1, level: 1, goals: s === 'any' ? [] : [{ type: 'harvest', species: s, count: 1, text: s }], open: s === 'any', pay: 0, xp: 0 }; HG.startHunt({ mission: 'test', weapon: HG.save.weapon, hour: 7 }); }, sp);
  const all = [], go = async (until, max = 600) => { const r = await g.evaluate(([u, m]) => { window.until = u; return bot(m); }, [until, max]); all.push(...r.log); return r; };
  if (pics) { await shot(g, 'g0'); for (const u of ['read', 'stalk', 'shoot', 'sticks', 'fire', 'blood']) { const r = await go(u, 700); await shot(g, 'g_' + u); if (r.stop !== u) break; } }
  let r = await go(null, 900); for (let k = 0; k < 3 && r.stop === 'card' && mis; k++) { await g.evaluate(() => HG.cardDone()); if (await g.evaluate('HG.hunt.run.done')) { r.stop = 'MISSION DONE'; break; } r = await go(null, 900); } if (pics) await shot(g, 'g_end');
  console.log(all.map((l) => l.join(' ')).join('\n')); console.log('RUN', i, r.stop, 'spooked', await g.evaluate('HG.hunt.stat.spooked'), 'failed', await g.evaluate('HG.hunt.run.failed||0'), 'shots', await g.evaluate('HG.player.shots'));
  if (!r.stop) console.log('STUCK', await g.evaluate(() => { const h = HG.hunt, G = h.guide, q = (v) => v && [v.x | 0, v.z | 0], w = h.w.terrain, p = HG.player.pos; const near = []; h.w.veg.near(p.x, p.z, 4, (e) => e.r && near.push([+(e.x - p.x).toFixed(1), +(e.z - p.z).toFixed(1), +e.r.toFixed(2)])); return JSON.stringify({ mode: HG.player.mode, stance: HG.player.stance, speed: HG.player.speed, act: h.action?.text, near, step: G.step, P: q(p), T: q(G.T.pos), to: G.T.to?.map(Math.round), track: q(G.track), spot: q(G.spot), herd: q(G.mid()), waterP: w.waterDepth(p.x, p.z), waterT: w.waterDepth(G.T.pos.x, G.T.pos.z), ponds: w.ponds.map((o) => [o.x | 0, o.z | 0, o.r | 0]) }); }));
  await g.evaluate(() => { if (HG.state === 'card') HG.cardDone(); HG.endHunt(); });
}
report(); await b.close();
