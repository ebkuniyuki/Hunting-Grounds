// The rules of the clay targets, without the game: do they fly like clays, and does the shot do what it should? node test/clays.mjs
import { readFileSync } from 'node:fs';
const C = new Function(readFileSync(new URL('../src/clay_sim.js', import.meta.url), 'utf8') + ';return CLAY')(), P = (a) => ({ x: a[0], y: a[2], z: a[1] }), W = { x: 0, z: 0 }, flat = () => 0;
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('FAIL', t); } };
const fly = (T, k = 1) => { const a = P(T.from), v = T.el ? C.throwUp(a, P(T.thru), T.v * k, T.el) : C.aim(T.kind, a, P(T.thru), T.v * k); return C.make(T.kind, a, v); };
const table = [];
for (const [k, S] of Object.entries(C.SPORTS)) if (!S.field) for (const [len, name] of S.lens) for (const level of ['easy', 'club', 'pro']) {
  const calls = S.build({ len, level, seed: 7 }); ok(C.total(calls) === len, `${k} ${name} throws ${C.total(calls)}, not ${len}`);
  if (level !== 'club') continue; const L = C.LEVELS[level];
  for (const q of calls) { const post = S.posts ? S.posts[q.st] : { r: 0, f: 0 }, eye = { x: post.r, y: 1.62, z: post.f };
    for (const T of q.a) { const c = fly(T, L.slow); let top = 0, near = 99, t = 0, best = 0, killable = 0, el0 = 0, a0 = null; while (!c.down && t < 9) { const M = C.meet(c, eye, W, flat), dir = { x: (M.p.x - eye.x) / M.d, y: (M.p.y - eye.y) / M.d, z: (M.p.z - eye.z) / M.d }, R = C.shoot(eye, dir, c, { W, ground: flat, choke: S.choke, grace: L.grace }); ok(Math.abs(R.m) < 0.05, 'a perfect aim is ' + R.m.toFixed(2) + ' m off'); if (R.hit) killable += 1 / 30; best = Math.max(best, R.on); near = Math.min(near, M.d); top = Math.max(top, c.p.y); for (let i = 0; i < 4; i++) C.step(c, 1 / 120, W, flat); t += 1 / 30; }
      table.push([k, S.posts ? post.name : C.COURSE[q.st].name, T.name, 'air ' + t.toFixed(1) + 's', 'high ' + top.toFixed(1), 'near ' + near.toFixed(0) + ' m', 'can hit for ' + killable.toFixed(1) + 's', 'pellets ' + best.toFixed(1), 'lands ' + Math.hypot(c.p.x - T.from[0], c.p.z - T.from[1]).toFixed(0) + ' m']); ok(killable > 0.9, `${k} ${T.name} can only be hit for ${killable.toFixed(1)} s`); ok(t < 8, `${k} ${T.name} flies for ${t} s`); } }
}
const seen = new Set(); for (const r of table) { const s = r.join(' | '); if (!seen.has(s)) { seen.add(s); process.argv[2] && console.log(s); } }
// Standard trap target: 8 to 10 feet high ten yards out, lands about 50 yards away
{ const c = fly({ from: [0, 0, 0.35], thru: [0, 9.14, 2.75], v: 19.4, kind: 'std' }); let y10 = 0; while (!c.down) { C.step(c, 1 / 240, W, flat); if (!y10 && c.p.z >= 9.14) y10 = c.p.y; } console.log('trap target', y10.toFixed(2), 'm high at 10 yards, lands at', (c.p.z * 1.0936).toFixed(0), 'yards after', c.t.toFixed(1), 's'); ok(y10 > 2.4 && y10 < 3.1 && c.p.z * 1.0936 > 44 && c.p.z * 1.0936 < 60, 'trap target distance'); }
// Room for error, in feet, at the middle of the pattern
for (const [l, L] of Object.entries(C.LEVELS)) console.log(l, 'room for error in inches:', ['skeet@21', 'mod@35', 'full@50', 'full@65'].map((q) => { const [ch, y] = q.split('@'), d = y / 1.0936; let m = 0; while (C.pellets('std', ch, d, m, L.grace) >= 1 && m < 5) m += 0.01; return `${q} ${(m * 39.4).toFixed(0)}`; }).join(', '));
// Words a coach would use: a crosser going right, aimed straight at, is behind
{ const c = C.make('std', { x: 0, y: 6, z: 25 }, { x: -18, y: 0, z: 0 }), eye = { x: 0, y: 1.6, z: 0 }, d = Math.hypot(4.4, 25), R = C.shoot(eye, { x: 0, y: 4.4 / d, z: 25 / d }, c, { W, ground: flat, choke: 'ic', grace: 1 }); console.log('aimed right at a crosser:', C.say(R), 'pellets', R.on.toFixed(2)); ok(/behind/.test(C.say(R)) && !R.hit, 'behind'); const R2 = C.shoot(eye, { x: -0.12, y: 0.17, z: 0.978 }, c, { W, ground: flat, choke: 'ic', grace: 1 }); ok(/in front/.test(C.say(R2)), 'in front: ' + C.say(R2)); const R3 = C.shoot(eye, { x: -0.066, y: 0.26, z: 0.963 }, c, { W, ground: flat, choke: 'ic', grace: 1 }); ok(/over/.test(C.say(R3)), 'over: ' + C.say(R3)); }
console.log(bad ? bad + ' problems' : 'clay rules are fine'); process.exitCode = bad ? 1 : 0;
