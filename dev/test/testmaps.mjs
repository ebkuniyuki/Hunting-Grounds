// The test career: shown only when the phone says this is a test version, opens with the code, opens every map and every shooting ground, and leaves the real career alone.
//   node build.mjs apptest && node test/testmaps.mjs [w h]
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [w, h] = [+process.argv[2] || 844, +process.argv[3] || 390]; let bad = 0; const errs = [], ok = (n, v, x = '') => { v || bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : x); }, exe = process.env.HG_EXE;
const b = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: [...(exe ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), '--use-gl=angle', '--ignore-gpu-blocklist'] });
const open = async (on) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), g = await c.newPage(); g.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  await g.addInitScript((on) => { window.Capacitor = { Plugins: { GameHost: new Proxy({ addListener() {} }, { get: (t, k) => t[k] || (async () => (k === 'tester' ? { on } : k === 'readCareer' ? { copies: [] } : {})) }) } }; }, on);
  const boot = async (again) => { again ? await g.reload() : await g.goto(pathToFileURL(resolve('test/out/app.html')).href); await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'", null, { timeout: 60000 }); await g.waitForTimeout(400); }; await boot(); return { g, boot };
};
{ const { g } = await open(false); const r = await g.evaluate(async () => { HG.ui.do_settings(); const t = !!document.querySelector('[data-do=tester]'); HG.ui.do_tester(); const u = HG.ui.name; await HG.testGo(true); return [t, u, HG.slot]; }); ok('an app from the App Store shows nothing and opens nothing', !r[0] && r[1] === 'settings' && r[2] === 1, JSON.stringify(r)); await g.context().close(); }
const { g, boot } = await open(true), E = (f, a) => g.evaluate(f, a);
await E(() => { HG.save.money = 123; HG.persist(); }); await boot(true); await E(() => HG.ui.do_settings()); const before = await E(() => { const s = { ...HG.save }; delete s.at; return JSON.stringify(s); });
await g.click('[data-do=tester]'); await g.fill('#testcode', 'nope'); await g.click('[data-do=testcheck]'); ok('a wrong code is refused', /not right/.test(await g.textContent('#testmsg')));
await g.fill('#testcode', 'all maps'); await g.click('[data-do=testcheck]'); await g.screenshot({ path: 'test/out/tester.png' }); await g.click('[data-do="testgo:1"]'); await g.waitForFunction("HG.slot==='dev'&&HG.ui.name==='menu'", null, { timeout: 60000 });
ok('the lodge says it is the test career', /Test career/.test(await g.textContent('.newv'))); await g.screenshot({ path: 'test/out/tester_lodge.png' });
const maps = process.env.ONE ? ['texas'] : await E(() => HG.r2.regs().filter((k) => k !== 'ranch')); const out = [];
for (const k of maps) out.push([k, await E(async (k) => { const seen = (window.seen ||= new Set()); if (k !== HG.save.region) { const was = HG.world.region.name; HG.ui.menu(); HG.ui.do_travel(k); for (let i = 0; i < 300 && (HG.world.region.name === was || HG.ui.name !== 'board'); i++) await new Promise((r) => setTimeout(r, 100)); } if (HG.save.region !== k) return 'not opened, page ' + HG.ui.name; seen.add(HG.world.region.name); HG.startHunt({ mission: 'free', weapon: HG.save.weapon }); const st = !!HG.hunt; HG.endHunt(); HG.ui.menu(); return st ? '' : 'no hunt'; }, k)]);
ok(`all ${maps.length} hunting maps open and start a hunt (${maps.join(', ')})`,  out.every(([, v]) => !v) && (await E(() => seen.size)) === maps.length, JSON.stringify(out));
const clubs = await E(() => { const r = []; HG.ui.do_sport(); r.push(document.querySelector('.spgate') ? 'for sale' : ''); for (const k in HG.clays.SPORTS) { HG.ui.do_sportd(k); document.querySelectorAll('#ui [data-do^="sportset"][disabled], #ui .lock').forEach((e) => r.push(k + ':' + e.textContent)); } return r.filter(Boolean); });
ok('every shooting ground is open, nothing is for sale', !clubs.length, JSON.stringify(clubs));
await E(() => { HG.save.money = 5; HG.ui.menu(); }); await g.click('.newv [data-do="testgo:0"]'); await g.waitForFunction('HG.slot===1', null, { timeout: 60000 });
const was = JSON.parse(before), now = JSON.parse(await E(() => JSON.stringify(HG.save))), diff = Object.keys(was).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(now[k])).map((k) => `${k}: ${JSON.stringify(was[k])} > ${JSON.stringify(now[k])}`);
ok('the real career is as it was', !diff.length && !now.dev, diff.join(' | '));
await E(() => HG.testGo(true)); await boot(true); ok('the app starts in the real career', await E(() => HG.slot === 1 && HG.save.money === 123));
console.log(bad || errs.length ? `${bad} FAILED ${errs.slice(0, 3).join(' | ')}` : 'all good'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
