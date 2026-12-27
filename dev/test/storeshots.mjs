// App Store pictures from the app's own page: node build.mjs apptest && node test/storeshots.mjs iphone|ipad scene,scene:7 [small|try]
// "try" keeps full-size candidates in test/out/cand, to pick the best by eye. The number after a scene tells tries apart.
// Real game screens with a career that has played for a while. Nothing is painted over or added.
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { mkdirSync } from 'node:fs';
import { RICH } from './lib.mjs';
const [dev = 'iphone', list = 'savanna', small] = process.argv.slice(2), [w, h, k] = dev === 'ipad' ? [1376, 1032, 2] : [956, 440, 3], out = resolve('../APP_STORE_RELEASE/APP_STORE_ASSETS/' + dev), errs = []; mkdirSync(small ? resolve('test/out') : out, { recursive: true });
const ent = (sp, i) => ({ id: 'e' + i, g: { species: sp, seed: 1000 + i * 77, sex: 'm', ro: { age: 6 } }, species: sp, rating: 60 + (i * 7) % 39, score: 100 + i, text: `${100 + i}"`, detail: 'Bull', name: '', weight: 200, age: 6, date: new Date(1.79e12 + i * 9e7).toISOString(), place: 'Mopane Ridge', weapon: 'bolt308', dist: 120 });
const save = RICH({ journal: ['whitetail', 'elk', 'kudu', 'buffalo', 'gemsbok', 'warthog', 'mallard', 'lion', 'bear', 'gator', 'turkey', 'sable'].map(ent), name: 'Hunter', money: 48200, xp: 260000, rep: 640, owned: ['lever3030', 'binos6', 'binos10', 'grunt', 'bolt308', 'scope39', 'range1', 'gps', 'drone', 'v_atv', 'r375', 'safari16', 'pump20', 't_hoodie', 'headlamp'], africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } }, stats: { hunts: 64, shots: 80 } });
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
const SC = {
  board: ['12-board', async () => { await HG.travel('savanna'); HG.ui.do_board(); for (let i = 0; i < 20; i++) HG.frame(0.05); }],
  shop: ['13-outfitter', async () => { HG.ui.do_shop('rifles'); for (let i = 0; i < 20; i++) HG.frame(0.05); }],
  menu: ['11-menu', async () => { HG.menuT = 19; for (let i = 0; i < 60; i++) HG.frame(0.04); }],
  savanna: ['01-savanna', async () => { await go('savanna', 7.1); near(['zebra'], 11, 0.44); }],
  aim: ['02-whitetail', async () => { await go('texas', 7.4); near(['whitetail'], 27, 0, 'm'); HG.player.setMode('aim'); step(30); aimAt(); }],
  elk: ['03-elk', async () => { await go('colorado', 9.6); near(['elk'], 14, 0.36, 'm'); }],
  elephant: ['04-elephants', async () => { await go('luangwa', 16.6); near(['elephant'], 20, 0.34); }],
  sable: ['05-woodland', async () => { await go('miombo', 8.2); near(['sable', 'roan', 'eland'], 12, 0.36, 'm'); }],
  photo: ['06-photo-safari', async () => { await HG.travel('savanna'); HG.ui.do_photo(); HG.ui.do_gophoto(); HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; HG.world.sky.hour = 17; HG.player.pos.set(420, 0, 420); step(200); near(['lion', 'giraffe', 'elephant', 'buffalo'], 26, 0); HG.player.setMode('binos'); step(30); aimAt(); }],
  drone: ['07-drone', async () => { await go('colorado', 9.5); near(['elk', 'pronghorn', 'muledeer'], 60, 0); HG.hunt.toggleDrone(); step(60); const F = HG.hunt.fly, A = window.__one || window.__herd.members[0]; let a = 0, low = 1e9; for (let i = 0; i < 24; i++) { const q = i * 0.2618; let n = 0; for (let r = 0; r < 22; r += 3) HG.world.veg.near(A.pos.x - Math.sin(q) * r, A.pos.z - Math.cos(q) * r, 4, () => n++); if (n < low) { low = n; a = q; } } F.pos.set(A.pos.x - Math.sin(a) * 15, A.pos.y + 11, A.pos.z - Math.cos(a) * 15); for (const o of [F, HG.player.cam, HG.player.view]) { 'yaw' in o && (o.yaw = a); } step(3); F.pos.set(A.pos.x - Math.sin(a) * 15, A.pos.y + 11, A.pos.z - Math.cos(a) * 15); step(1); }],
  map: ['08-map', async () => { await go('savanna', 9); near(['zebra', 'gnu'], 40, 0); HG.ui.do_map(); }],
  ranch: ['09-ranch', async () => { const u = HG.ui; HG.save.money = 900000; u.do_layouts('cedarbend', 'modern', '1'); u.do_laybuy(); u.do_laybuy(); const R = HG.save.ranch; for (const e of R.items) e.ready = R.day; await HG.visitRanch(17.2); HG.input.poll = () => {}; step(40); HG.hunt.weatherT = 1e9; const l = HG.world.region.landmarks.find((e) => /cabin|house|lodge/.test(e.type)) || HG.world.region.landmarks[0], P = HG.player, a = (l.face || 0) + 0.45; P.pos.set(l.x + Math.sin(a) * 26, 0, l.z + Math.cos(a) * 26); P.pos.y = HG.world.groundAt(P.pos.x, P.pos.z); P.cam.yaw = P.view.yaw = a + Math.PI + 0.1; step(4); }],
  lodge: ['10-trophy-room', async () => { document.querySelector('[data-do=lodge]').click(); for (let i = 0; i < 10; i++) HG.frame(0.05); }],
};
for (const one of list.split(',')) { const [name, seed = 1] = one.split(':');
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: small === 'small' ? 1 : k, hasTouch: true, isMobile: true }), g = await c.newPage(); g.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  await g.addInitScript((n) => { let a = n * 7919 + 13; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +seed);
  await g.addInitScript((s) => { if (!localStorage.hg_save_1) { localStorage.hg_save_1 = s; localStorage.hg_last = '1'; } const R = requestAnimationFrame; window.requestAnimationFrame = (f) => (window.__stop ? 0 : R(f)); }, JSON.stringify(save));
  await g.goto(pathToFileURL(resolve('test/out/app.html')).href); await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'", null, { timeout: 60000 }); await g.waitForTimeout(700);
  await g.evaluate(() => {
    window.__stop = true; document.head.insertAdjacentHTML('beforeend', '<style>*{animation:none!important;transition:none!important}</style>');
    window.step = (n, dt = 0.05) => { const r = HG.renderer, o = r.render; r.render = () => {}; for (let i = 0; i < n; i++) HG.frame(dt); r.render = o; };
    window.go = async (reg, hour) => { if (HG.save.region !== reg) await HG.travel(reg); HG.startHunt({ mission: 'free', weapon: reg === 'texas' || reg === 'colorado' ? 'bolt308' : 'r375', hour, weather: 'clear' }); HG.hunt.weatherT = 1e9; HG.input.poll = () => {}; HG.player.pos.set(420, 0, 420); step(260); };
    window.look = (off) => { const P = HG.player, a = [window.__one.pos.x, window.__one.pos.z]; P.cam.yaw = P.view.yaw = Math.atan2(a[0] - P.pos.x, a[1] - P.pos.z) + off; };
    window.aimAt = () => { const P = HG.player, H = window.__herd, A = window.__one || H.members[0], dx = A.pos.x - P.pos.x, dz = A.pos.z - P.pos.z, D = Math.hypot(dx, dz); P.cam.yaw = P.view.yaw = Math.atan2(dx, dz); P.cam.pitch = P.view.pitch = Math.atan2(A.pos.y + A.body.plan.height * A.body.scale * 0.62 - (P.pos.y + 1.55), D); step(1); P.cam.yaw = P.view.yaw = Math.atan2(dx, dz); };
    window.near = (kinds, d, off, sex) => {
      const w = HG.world, P = HG.player; const all = kinds.flatMap((s, i) => w.herds.filter((q) => q.species === s && q.center()).map((q) => [q, i])); if (!all.length) throw new Error('none of ' + kinds); let top = null; for (const [H, rank] of all) { const one = H.members.filter((m) => !m.dead && (!sex || m.g.sex === sex)).sort((p, q) => (q.g.rating || 0) - (p.g.rating || 0))[0] || H.members[0], c = [one.pos.x, one.pos.z], sun = Math.atan2(w.sky.sun?.position?.x || 1, w.sky.sun?.position?.z || 0); let best = null;
      for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, x = c[0] + Math.sin(a) * d, z = c[1] + Math.cos(a) * d, y = w.terrain.heightAt(x, z); if (w.terrain.waterDepth(x, z) > 0) continue; let clear = 0; for (let t = 0.15; t < 0.95; t += 0.1) clear = Math.max(clear, w.terrain.heightAt(x + (c[0] - x) * t, z + (c[1] - z) * t) - (y + 1.2 + (w.terrain.heightAt(...c) + 0.8 - y - 1.2) * t)); let trees = 0; for (let t = -6 / d; t < 1.05; t += 2 / d) w.veg.near(x + (c[0] - x) * t, z + (c[1] - z) * t, 3, (e) => { const E = Math.hypot(e.x - x - (c[0] - x) * t, e.z - z - (c[1] - z) * t); E < 3 && (trees += t < 0.2 ? 3 : 1); }); const score = Math.max(0, clear) * 20 + trees * 4 + rank * 6 - Math.min(6, H.members.length) * 0.7 + Math.max(0, w.terrain.heightAt(...c) - y - 2) * 2 + Math.abs(Math.sin((a - sun) / 2)) * 3; if (!best || score < best.score) best = { x, z, score }; }
        if (best && (!top || best.score < top.best.score)) top = { best, H, one }; }
      const { best, H, one } = top; window.__herd = H; window.__one = one;
      P.pos.set(best.x, w.terrain.heightAt(best.x, best.z), best.z); look(off); step(1); for (const m of w.animals) { m.susp = 0; m.known = m === window.__one; } step(12); for (const m of w.animals) { m.susp = 0; m.known = m === window.__one; } look(off); step(3); look(off);
    };
  });
  const [file, run] = SC[name]; await g.evaluate(`(${run})()`).catch((e) => errs.push(name + ' ' + String(e).slice(0, 300)));
  await g.evaluate(() => { for (const m of HG.world?.animals || []) m.known = m === window.__one; if (HG.hud) { HG.hud.q('#toasts').innerHTML = ''; HG.hud.q('#banner').hidden = true; HG.hud.wait = []; } HG.frame(1 / 60); HG.frame(1 / 60); for (const q of ['.ear', '.guide', '.talk', '#guide', '#ear']) for (const e of document.querySelectorAll(q)) e.style.visibility = 'hidden'; });
  await g.screenshot(small === 'try' ? { path: `test/out/cand/${dev}_${name}_${seed}.png`, type: 'png' } : small ? { path: `test/out/ss_${dev}_${name}_${seed}.jpg`, type: 'jpeg', quality: 85 } : { path: `${out}/${file}.png`, type: 'png' }); await c.close();
}
console.log(errs.length ? errs.slice(0, 5) : 'no errors', list); await b.close();
