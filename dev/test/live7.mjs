// The published game's My Ranch 2.0 and ammunition, starting from a save with three ranches made in the version before. node test/live7.mjs [url]
// Needs test/out/keep_save.json (node test/keep.mjs make <old page>).
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const old = readFileSync('test/out/keep_save.json', 'utf8'), was = JSON.parse(old);
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const g = await c.newPage(), bad = [];
g.on('pageerror', (e) => bad.push(e.message));
g.setDefaultTimeout(15000);
await g.addInitScript((s) => { if (!localStorage.hg_save_1) { localStorage.hg_save_1 = s; localStorage.hg_last = '1'; } }, old);
const E = (f, a) => g.evaluate(f, a);
const up = () => g.waitForFunction(() => window.HG?.world && HG.ui?.name === 'menu', null, { timeout: 40000 });
const step = async (n, f) => { try { console.log(n, JSON.stringify(await f())); } catch (e) { bad.push(n + ' STOPPED ' + e.message.slice(0, 200)); } };
const count = (s) => [s.ranch, ...(s.lands || [])].filter(Boolean).map((R) => `${R.name} ${R.items.length} built ${R.animals.length} animals`);
await g.goto(process.argv[2] || 'https://ebkuniyuki.github.io/Hunting-Grounds/', { timeout: 40000 });
await up();
await step('old ranches kept', async () => {
  const s = await E(() => HG.save), A = count(was).sort(), B = count(s).sort();
  if (A.join() !== B.join() || s.money !== was.money || s.xp !== was.xp) bad.push('SAVE CHANGED ' + JSON.stringify([A, B, was.money, s.money]));
  return [B, s.money === was.money ? 'same money' : 'MONEY CHANGED'];
});
await step('ranch tabs', () => E(() => { const o = []; for (const t of ['office', 'land', 'herd', 'buy', 'crew', 'work', 'cams', 'books', 'goals']) { HG.ui.do_ranch(t); o.push(document.querySelector('#ui')?.innerText.length || document.body.innerText.length); } return o; }));
await step('buy land with a layout', () => E(() => { const u = HG.ui, m = HG.save.money; u.do_layouts('cedarbend', 'classic', '1'); u.do_laybuy(); u.do_laybuy(); const R = HG.save.ranch; if (R.plot !== 'cedarbend') throw Error('not bought'); return [R.name, R.items.length + ' pieces', 'paid ' + (m - HG.save.money)]; }));
await step('hire a hand', () => E(() => { const R = HG.save.ranch; HG.ui.do_ranch('crew'); const k = document.querySelector('[data-do^="hire"]'); if (!k) throw Error('no hire button'); k.click(); const again = document.querySelector('[data-do^="hire"]'); if (!R.crew?.length && again) again.click(); if (!R.crew?.length) throw Error('nobody hired by ' + k.dataset.do); return R.crew.map((a) => `${a.role} ${a.wage}`); }));
await step('the hand drives and finds you', async () => {
  await E(async () => { const R = HG.save.ranch; for (const e of R.items) e.ready = R.day; for (const e of R.items) if (HG.r2.BUILDS[e.t].feed) e.fill = 0.2; HG.r2.addJob(R, 'watch', 0, { sp: 'whitetail' }); await HG.visitRanch(9); });
  await g.waitForTimeout(600);
  const r = await E(() => {
    const h = HG.hunt, c = h.crew; if (!c?.man) throw Error('no hand on the land');
    h.weatherT = 1e9; HG.world.sky.weatherId === 'storm' && HG.world.sky.setWeather('clear'); HG.input.poll = () => {};
    let d = 0, x = c.truck.pos.x, z = c.truck.pos.z, near = 1e9, says = 0; const did = new Set();
    const s = c.say.bind(c); c.say = (...a) => { says++; s(...a); };
    for (let i = 0; i < 420 * 15; i++) { h.update(1 / 15); did.add(c.do); d += Math.hypot(c.truck.pos.x - x, c.truck.pos.z - z); x = c.truck.pos.x; z = c.truck.pos.z; near = Math.min(near, c.gap()); }
    return { drove: Math.round(d), nearest: Math.round(near), lines: says, did: [...did], fed: HG.save.ranch.jobs.filter((j) => j.done != null).map((j) => j.k) };
  });
  if (r.drove < 50) bad.push('HAND DID NOT DRIVE');
  await g.screenshot({ path: 'test/out/live7_ranch.jpg', type: 'jpeg' });
  await E(() => { HG.endHunt(); HG.ui.menu(); });
  return r;
});
await step('ammunition', () => E(() => { const s = HG.save; s.owned.includes('bolt308') || s.owned.push('bolt308'); HG.ui.do_shop('ammo'); const m = s.money; HG.ui.do_buybox('bond', 'bolt308'); const r = [m - s.money, s.rounds['.308 Win|bond']]; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 9 }); r.push(HG.player.weapon.load, HG.player.weapon.label); const h = HG.hunt, p = HG.player; HG.input.poll = () => {}; p.mode = 'aim'; p.aimT = 1; p.cool = 0; p.ammo ||= 4; h.fire(); r.push(s.rounds['.308 Win|bond'] + ' left'); HG.endHunt(); HG.ui.menu(); return r; }));
await step('offline', async () => {
  await E(() => navigator.serviceWorker.ready.then(() => 1));
  await g.waitForTimeout(2500);
  await c.setOffline(true);
  await g.reload({ timeout: 40000 });
  await up();
  return E(() => [HG.ui.name, HG.save.ranch.name, HG.save.ranch.crew.length + ' hired', HG.save.lands.length + ' more ranches']);
});
console.log(bad.length ? bad : 'no page errors');
await b.close();
