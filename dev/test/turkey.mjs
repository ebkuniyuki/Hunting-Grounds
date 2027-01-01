// The turkey mission played by sitting in cover and calling, the way it is meant. node test/turkey.mjs [runs] [call 1|0]
import { start, RICH, report } from './lib.mjs';
const [runs = 6, callIt = 1] = process.argv.slice(2).map(Number), { b, g } = await start({ save: RICH({ region: 'texas', owned: ['lever3030', 'binos6', 'bolt308'] }) });
for (let i = 0; i < runs; i++) console.log(JSON.stringify(await g.evaluate((callIt) => {
  HG.settings.killcam = false; if (HG.hunt) HG.endHunt(); HG.startHunt({ mission: 'longbeard', weapon: 'pump20', hour: 7 }); const h = HG.hunt, p = HG.player, w = HG.world, T = w.terrain, inp = HG.input; inp.poll = () => {}; step(4); const has = p.calls.includes('turkey'); let t = 0, shots = 0, calls = 0, moves = 0, last = -99, wait = 0, near = 999;
  const tick = (n = 1) => { step(n); t += n * 0.05; if (HG.state === 'card') { HG.cardDone(); step(2); } }, far = (a) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z), dead = () => w.animals.find((a) => a.dead && !a.harvested && a.info && !a.gone);
  while (t < 900 && !h.run.done && !h.run.failed) {
    const d = dead(); if (d) { p.mode !== 'walk' && p.setMode('walk'); p.pos.set(d.pos.x + 1.5, T.heightAt(d.pos.x + 1.5, d.pos.z), d.pos.z); tick(3); h.use(); tick(12); continue; }
    const L = w.animals.filter((a) => !a.gone && !a.dead && a.g.species === 'turkey' && a.g.sex === 'm').sort((a, b) => far(a) - far(b)); const a = L[0]; if (!a) { tick(20); continue; } near = Math.min(near, far(a));
    if (t > wait) { let best = null, m = 9; for (let k = 0; k < 80; k++) { const n = k * 0.7, r = 60 + (k % 5) * 8, x = a.pos.x + Math.sin(n) * r, z = a.pos.z + Math.cos(n) * r; if (Math.abs(x) > T.bound - 8 || Math.abs(z) > T.bound - 8 || T.waterDepth(x, z) > 0.1) continue; const s = Math.abs(w.veg.sightBlock(x, T.heightAt(x, z) + 1, z, a.pos.x, a.midY, a.pos.z) - 1.2); s < m && ((m = s), (best = [x, z])); } if (best) { p.pos.set(best[0], T.heightAt(...best), best[1]); p.stance = 'crouch'; moves++; } wait = t + 110; p.mode !== 'walk' && p.setMode('walk'); tick(10); }
    if (callIt && has && t - last > 20 && far(a) > 32) { last = t; calls++; h.call('turkey'); }
    if (far(a) < 30 && w.veg.sightBlock(p.pos.x, p.eyeY, p.pos.z, a.pos.x, a.midY, a.pos.z) < 1) { if (p.mode !== 'aim') { p.setMode('aim'); tick(5); } const z = a.body.zones().find((q) => q.zone === 'vital').c, e = p.eye; p.cam.yaw = p.yaw = Math.atan2(z.x - e.x, z.z - e.z); p.pitch = Math.atan2(z.y - e.y, Math.hypot(z.x - e.x, z.z - e.z)); if (p.ammo === 0) { h.reload(); tick(30); } if (p.aimT >= 1 && p.cool <= 0) { const n = p.shots; h.fire(); p.shots > n && shots++; } }
    tick(2);
  } return { done: h.run.done, t: Math.round(t), lent: has, shots, calls, moves, near: Math.round(near), spooked: h.stat.spooked };
}, callIt))); report(); await b.close();
