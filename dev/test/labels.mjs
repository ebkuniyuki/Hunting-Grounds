// Can the labels of animals standing close together be read? node test/labels.mjs [w h]
import { start, RICH, shot, report, errs } from './lib.mjs';
const [w, h] = [+process.argv[2] || 1180, +process.argv[3] || 820], { b, g } = await start({ w, h, save: RICH({ xp: 260000, owned: ['lever3030', 'binos6', 'grunt', 'bolt308', 'range1', 'drone'], africa: { paid: true, trips: { savanna: 1 } } }) }), E = (f, a) => g.evaluate(f, a); let bad = 0;
const say = (ok, t) => { bad += !ok; console.log(ok ? 'ok  ' : 'FAIL', t); };
await E(async () => {
  await HG.travel('savanna'); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 9, weather: 'clear' }); HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; step(20);
  // n animals in a row across the view, gap yards apart, each second one a little further away
  window.line = (n, gap, dist, mode) => {
    const H = HG.hunt, p = HG.player, A = H.w.animals.filter((a) => !a.dead).slice(0, n); H.w.animals.forEach((a) => { a.tagged = 0; }); p.setMode(mode); p.cam.yaw = 0; p.cam.pitch = 0; HG.frame(1 / 60);
    const f = H.w.camera.getWorldDirection(p.pos.clone()), L = Math.hypot(f.x, f.z), d = [f.x / L, f.z / L]; window.A = A;
    A.forEach((a, i) => { const s = (i - (n - 1) / 2) * gap, r = dist + (i % 2) * gap; a.pos.x = p.pos.x + d[0] * r - d[1] * s; a.pos.z = p.pos.z + d[1] * r + d[0] * s; a.pos.y = p.pos.y; a.known = true; a.tagged = 99; }); HG.hud.marks(H, p, H.w); return A.length;
  };
  window.read = () => {
    const L = [...document.querySelectorAll('#marks .mk')].filter((e) => !e.hidden).map((e) => { const t = [...e.querySelectorAll('span,small')].filter((q) => q.textContent && getComputedStyle(q).visibility !== 'hidden').map((q) => { const o = document.createRange(); o.selectNodeContents(q); return o.getBoundingClientRect(); }); const s = e.querySelector('svg').getBoundingClientRect(); return { n: e.innerText.replace(/\s+/g, ' '), t, x: s.left + s.width / 2, s: s.bottom, up: parseFloat(e.style.getPropertyValue('--up')) || 0, dx: parseFloat(e.style.getPropertyValue('--dx')) || 0 }; });
    let over = 0; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) L[i].t.some((a) => L[j].t.some((c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1)) && over++;
    return { seen: L.length, read: L.filter((l) => l.t.length).length, off: L.filter((l) => l.up && l.t.some((r) => r.top < 50)).length, up: L.filter((l) => l.up > 0).length, side: L.filter((l) => l.dx).length, over, at: L.map((l) => [Math.round(l.x), Math.round(l.s + l.up)]), pos: L.map((l) => Math.round(l.s)), dx: L.map((l) => l.dx) };
  };
});
for (const [n, gap, dist, mode, want] of [[2, 1, 60, 'binos', 2], [2, 0.2, 60, 'binos', 2], [3, 1, 60, 'walk', 3], [6, 1, 60, 'binos', 3], [12, 0.5, 80, 'walk', 3], [2, 30, 60, 'walk', 2]]) {
  await E((a) => line(...a), [n, gap, dist, mode]); const r = await E(() => read()), t = `${n} animals ${gap} apart, ${mode}: ${r.seen} labels, ${r.over} pairs over each other, ${r.read} can be read, ${r.up} moved up, ${r.side} to the side`;
  say(r.seen && !r.over && !r.off && r.read >= Math.min(want, r.seen), t); if (gap === 30) say(!r.up && !r.side, 'labels with room stay where they are');
  if (gap === 1 && n > 2 || n === 2 && gap === 1) { await shot(g, `lb_${w}_${n}_${mode}`); }
}
// Every arrow or line still ends at its own animal, and labels do not trade places when animals sway a little
const q = await E(() => { line(3, 0.5, 60, 'walk'); const p = HG.player, H = HG.hunt, first = read(); let jumps = 0, was = first, far = 0; const cam = H.w.camera; for (let k = 0; k < 40; k++) { A.forEach((a, i) => { a.pos.y += (k + i) % 2 ? 0.03 : -0.03; }); HG.hud.marks(H, p, H.w); const r = read(); r.pos.some((y, i) => Math.abs(y - was.pos[i]) > 15 || Math.abs(r.dx[i] - was.dx[i]) > 15) && jumps++; was = r; A.forEach((a, i) => { const v = a.pos.clone(); v.y += a.body.plan.height * a.body.scale * 1.22; v.project(cam); const x = (v.x / 2 + 0.5) * innerWidth, y = (0.5 - v.y / 2) * innerHeight, e = r.at[i]; far = Math.max(far, e ? Math.hypot(e[0] - x, e[1] - y) : 999); }); } return { jumps, far: Math.round(far) }; });
say(!q.jumps, `${q.jumps} jumps in 40 frames of swaying animals`); say(q.far <= 6, `arrow or line ends at most ${q.far} points from its animal`);
// A label that goes away elsewhere on the screen moves none of the others; the lowest of a slope keeps its place; nothing moves up into the compass
const t = await E(() => {
  const H = HG.hunt, p = HG.player, mk = () => HG.hud.marks(H, p, H.w), out = {}; line(5, 1, 60, 'walk'); A[0].pos.y -= 12; mk(); const a = read(); A[0].tagged = 0; mk(); const z = read();
  out.gone = [a.seen, z.seen]; out.moved = z.pos.filter((y, i) => Math.abs(y - a.pos[i + 1]) > 3 || Math.abs(z.dx[i] - a.dx[i + 1]) > 3).length;
  line(5, 0.3, 60, 'walk'); A.forEach((q, i) => { q.pos.y -= i * 0.5; }); HG.hud.spots = null; mk(); const s = read(), low = s.at.reduce((b, v, i) => (v[1] > s.at[b][1] ? i : b), 0); out.low = [s.at[low][1] - s.pos[low], s.dx[low]];
  const box = document.querySelector('#compass').getBoundingClientRect(); out.into = 0; for (let k = 0; k < 30; k++) { line(4, 1, 60, 'walk'); A.forEach((q) => { q.pos.y += k * 0.6; }); mk(); [...document.querySelectorAll('#marks .mk.up span')].forEach((e) => { const r = e.getBoundingClientRect(); r.top < box.bottom - 1 && r.bottom > box.top && r.right > box.left && r.left < box.right && out.into++; }); } return out;
});
const v = await E(() => { const H = HG.hunt, p = HG.player, c = document.querySelector('#compass'); c.style.top = 'auto'; c.style.bottom = '10px'; HG.hud.topFor = 0; line(4, 1, 60, 'walk'); HG.hud.marks(H, p, H.w); const top = HG.hud.topY; c.style.top = c.style.bottom = ''; HG.hud.topFor = 0; HG.hud.marks(H, p, H.w); return [top, HG.hud.topY]; });
say(v[0] === 4 && v[1] > 4, 'a compass moved to the bottom does not stop labels from moving up');
say(t.gone[0] - t.gone[1] === 1 && !t.moved, `${t.moved} labels moved when another one went away (${t.gone.join(' to ')})`); say(!t.low[0] && !t.low[1], 'the lowest label keeps its place'); say(!t.into, `${t.into} labels moved up into the compass`);
// From the drone: three marked animals close together, the most the game lets you mark
for (const [gap, far, high] of [[1, 40, 25], [0.3, 30, 30], [2, 60, 40]]) {
  const r = await E(([gap, far, high]) => {
    const H = HG.hunt, W = H.w, p = HG.player, T = W.terrain; if (!H.fly) { p.setMode('walk'); H.toggleDrone(); step(60); } const f = H.fly, L = W.animals.filter((a) => !a.dead).slice(0, 3); if (!f) return null;
    // The others go far away, or the drone would tag one that walks into view
    W.animals.forEach((a) => { a.tagged = 0; if (!L.includes(a)) { a.pos.x = a.pos.z = -400; a.update = () => {}; } }); H.marked = []; const x0 = p.pos.x + 60, z0 = p.pos.z; f.pos.set(x0, T.heightAt(x0, z0) + high, z0); f.yaw = 0; f.pitch = -Math.atan2(high, far);
    L.forEach((a, i) => { const x = x0 + (i - 1) * gap, z = z0 + far; a.pos.set(x, T.heightAt(x, z), z); a.update = () => {}; a.known = true; H.quarry.push({ a, x, z, t: W.time, err: 0, live: true, ping: 30 }); });
    step(4); HG.frame(1 / 60); return { ...read(), mine: document.querySelectorAll('#marks .mk.quarry:not(.lost):not([hidden])').length };
  }, [gap, far, high]);
  say(r && r.seen === 3 && r.mine === 3 && r.read >= 2 && !r.over && !r.off, `drone, 3 marked animals ${gap} apart: ` + (r ? `${r.seen} labels, ${r.over} pairs over each other, ${r.read} can be read` : 'it did not start')); if (gap === 1) await shot(g, `lb_${w}_drone`);
}
console.log(bad ? bad + ' to fix' : 'all good'); report(); await b.close(); process.exit(bad || errs.length ? 1 : 0);
