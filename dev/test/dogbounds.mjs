// The dog searches inside the field, goes past the edge only for a bird that is down, and never stays caught behind a tree. The hunter stands at every edge and corner and looks out.
//   node test/dogbounds.mjs [w h]
import { start, report, RICH } from './lib.mjs';
const [w = 844, h = 390] = process.argv.slice(2).map(Number), { b, g } = await start({ w, h, save: RICH({}) });
let bad = 0; const ok = (t, v, more = '') => { v || bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${t}`, more); };
await g.evaluate(() => { HG.fix(HG.save); HG.save.sport.taught = { clay: 1, dove: 1, pheasant: 1, duck: 1, hogs: 1 }; HG.save.sport.asked = 1; });
for (const club of ['kansas', 'dakota']) {
  await g.evaluate((club) => HG.clayGo({ sport: 'pheasant', len: 6, level: 'easy', club, hour: 9, sky: 'clear', wind: 2, gun: 'club', choke: 'mod', mode: 'practice', seed: 3 }), club);
  await g.waitForFunction('HG.sport&&!HG.going', null, { timeout: 120000, polling: 100 });
  const r = await g.evaluate((club) => {
    const q = HG.sport, W = HG.clubs[club].walk, [x1, x2, z1, z2] = W, out = {}, dt = 1 / 30; q.hide1 = () => {};
    const past = () => { const p = q.dog.pos, d = Math.max(x1 - p.x, p.x - x2, z1 - p.z, p.z - z2, 0), k = q.dog.st; out[k] = Math.max(out[k] || 0, d); };
    const sim = (s, f) => { for (let i = 0; i < s / dt; i++) { q.t += dt; q.sim(dt); past(); if (f?.()) return i * dt; } return -1; };
    const stand = (x, z, yaw) => { q.hid = []; q.birds.forEach((b) => b.drop()); q.birds = []; q.fetchL = []; q.dog.jaw = null; q.me.x = x; q.me.z = z; q.dog.pos.x = x; q.dog.pos.z = z; q.dog.st = 'heel'; q.stay = 0; q.yaw = yaw; };
    const mx = 0, mz = (z1 + z2) / 2, spots = []; for (const X of [-1, 0, 1]) for (const Z of [-1, 0, 1]) if (X || Z) spots.push([X < 0 ? x1 : X ? x2 : mx, Z < 0 ? z1 : Z ? z2 : mz, Math.atan2(X, Z)]);
    const still = []; for (const [x, z, a] of spots) { stand(x, z, a); sim(20); let m = 0, px = q.dog.pos.x, pz = q.dog.pos.z; sim(8, () => { m += Math.hypot(q.dog.pos.x - px, q.dog.pos.z - pz); px = q.dog.pos.x; pz = q.dog.pos.z; }); m < 16 && still.push([x, z, q.dog.st, +m.toFixed(1), q.dog.pos.x | 0, q.dog.pos.z | 0]); }
    // A bird down past each edge: it still comes back
    const back = []; for (const [x, z, a] of spots) { stand(x, z, a); q.stay = 1e9; const X = x + Math.sin(a) * 30, Z = z + Math.cos(a) * 30, p = { x: X, y: q.ground(X, Z), z: Z }, B = { id: 'rooster', p, st: 'lie', F: { name: 'x' }, step() {}, draw() {}, drop() {}, get down() { return true; } }; q.birds = [B]; q.fetchL = [B]; const n = q.brought || 0; back.push(sim(40, () => (q.brought || 0) > n)); }
    return { out, still, back };
  }, club);
  const t = JSON.stringify(Object.fromEntries(Object.entries(r.out).map(([k, v]) => [k, +v.toFixed(1)])));
  ok(`${club}: only a retrieve goes past the edge (metres, by job)`, Object.entries(r.out).every(([k, v]) => /fetch|bring/.test(k) || v <= 2.01), t);
  ok(`${club}: it keeps searching at the edge`, !r.still.length, JSON.stringify(r.still)); ok(`${club}: a bird down past the edge comes back`, r.back.every((v) => v >= 0), r.back.map((v) => v.toFixed(0)).join(' '));
}
// Birds down among trees, in every land with a dog: each one comes back
for (const [sport, club] of [['pheasant', 'kansas'], ['dove', 'milo'], ['duck', 'timber']]) {
  await g.evaluate(([sport, club]) => HG.clayGo({ sport, len: 4, level: 'easy', club, hour: 9, sky: 'clear', wind: 2, gun: 'club', choke: 'mod', mode: 'practice', seed: 3, spread: 'open' }), [sport, club]); await g.waitForFunction('HG.sport&&!HG.going', null, { timeout: 120000, polling: 100 });
  const lost = await g.evaluate(() => {
    const q = HG.sport, dt = 1 / 30, lost = [], D = q.dog, Y = D.yard; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 200; k++) {
      const x = Y ? Y[k % 2] : q.me.x, z = Y ? Y[2] + rnd() * (Y[3] - Y[2]) : q.me.z, a = rnd() * 6.283, d = 8 + rnd() * 50, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d, B = { id: 'rooster', F: { name: 'x' }, p: { x: X, y: q.ground(X, Z), z: Z }, step() {}, draw() {}, drop() {}, down: true };
      q.me.x = x; q.me.z = z; q.yaw = a; D.jaw = null; D.st = 'heel'; D.pos.x = x; D.pos.z = z; q.stay = 1e9; q.birds = [B]; q.fetchL = [B]; const n = q.brought || 0; let t = 0; while (t < 60 && (q.brought || 0) === n) { q.t += dt; t += dt; q.dogStep(dt); } t >= 60 && lost.push(`${X | 0},${Z | 0}`);
    } return lost;
  }); ok(`${club}: 200 birds down among trees all come back`, !lost.length, lost.join(' '));
}
console.log(bad ? `${bad} FAILED` : 'all good'); report(); await b.close(); process.exit(bad ? 1 : 0);
