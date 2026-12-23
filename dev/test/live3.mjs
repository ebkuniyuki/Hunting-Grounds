// The published game's stage 2 features, starting from a stage 1 save: contracts, tabs, Go button, photo sale. node test/live3.mjs [url]
import { chromium } from 'playwright-core';
import { RICH } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome' }), c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), g = await c.newPage(), bad = []; g.on('pageerror', (e) => bad.push(e.message)); g.setDefaultTimeout(12000);
await g.addInitScript((s) => { if (!localStorage.hg_save_1) { localStorage.hg_save_1 = s; localStorage.hg_last = '1'; } }, JSON.stringify(RICH()));
await g.goto(process.argv[2] || 'https://ebkuniyuki.github.io/Hunting-Grounds/', { timeout: 40000 }); await g.waitForFunction(() => window.HG?.world && HG.ui?.name === 'menu', null, { timeout: 40000 });
const E = (f) => g.evaluate(f);
try {
  console.log('old save kept', await E(() => [HG.save.name, HG.save.money, HG.save.xp, HG.save.missions.firstlight?.done]));
  await g.tap('[data-do="work"]'); console.log('contracts', await E(() => [...document.querySelectorAll('.jb b')].map((e) => e.innerText)));
  for (const t of ['rank', 'study', 'photo', 'place', 'jobs']) { await g.tap(`[data-do="work:${t}"]`); console.log(t, await E(() => document.querySelector('.sheet .body').innerText.length > 100)); }
  await g.locator('[data-do^="jobgo"]').first().tap(); await g.waitForFunction(() => HG.ui.name === 'board', null, { timeout: 25000 }); await g.tap('[data-do="start"]'); await g.waitForTimeout(2500);
  console.log('hunt', await E(() => [HG.state, HG.world.region.name, HG.world.animals.length > 5]));
  console.log('photo sale', await E(() => { const a = HG.world.animals.find((e) => !e.dead && e.g.age > 1), m = HG.save.money; HG.hunt.sellPhoto(a, 80); return HG.save.money - m; }));
} catch (e) { console.log('STOPPED', e.message.slice(0, 300)); }
await g.screenshot({ path: 'test/out/live3.jpg', type: 'jpeg' }); console.log(bad.length ? bad : 'no page errors'); await b.close();
