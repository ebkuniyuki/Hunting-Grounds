// The published game's stage 1 features: wardrobe, vehicles, second property, drone waypoint. node test/live2.mjs [url]
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' }), g = await b.newPage({ viewport: { width: 844, height: 390 } }), bad = []; g.on('pageerror', (e) => bad.push(e.message)); g.setDefaultTimeout(12000);
await g.goto(process.argv[2] || 'https://ebkuniyuki.github.io/Hunting-Grounds/', { timeout: 40000 }); await g.waitForFunction(() => window.HG?.world && HG.ui?.name, null, { timeout: 40000 });
try {
  if (await g.evaluate(() => !HG.save)) { const i = g.locator('input:visible').first(); if (await i.count()) await i.fill('Test'); await g.locator('button:visible').filter({ hasText: /start|begin|new|go hunting/i }).first().click(); await g.waitForTimeout(800); }
  const E = (f, a) => g.evaluate(f, a), title = () => E(() => document.querySelector('.sheet h2')?.textContent);
  await E(() => { HG.save.xp = 90000; HG.save.money = 200000; HG.save.owned.push('drone'); });
  for (const t of ['wear', 'garage']) { await g.evaluate((t) => HG.ui.do_shop(t), t); console.log(t, await title()); }
  for (const k of ['cedarbend', 'gamefarm']) { await E(() => HG.save.ranch ? HG.ui.do_moreland() : HG.ui.do_ranch()); await E((k) => { const u = HG.ui; if (u.do_layouts) { u.do_layouts(k, 'custom', '1'); u.do_laybuy(); u.do_laybuy(); } else { u.do_land(k); u.do_land(k); } }, k); }
  console.log('land', await E(() => [HG.save.ranch.name, HG.save.lands.map((r) => r.name)]));
  await E(() => HG.startHunt({ mission: 'free', weapon: HG.save.owned[0], hour: 8, weather: 'clear' })); await g.waitForTimeout(2500);
  console.log('drone', await E(() => { HG.hunt.toggleDrone(); return !!HG.hunt.fly; })); await g.waitForTimeout(2500); console.log('state', await E(() => [HG.state, !!HG.hunt.fly]));
} catch (e) { console.log('STOPPED', e.message.slice(0, 300)); }
await g.screenshot({ path: 'test/out/live2.jpg', type: 'jpeg' }); console.log(bad.length ? bad : 'no page errors'); await b.close();
