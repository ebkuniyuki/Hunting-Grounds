// Plays the published game through its real buttons in a clean browser: new career, board, Wetlands, first mission. node test/live.mjs [url]
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' }), g = await b.newPage({ viewport: { width: 844, height: 390 } }), bad = []; g.on('pageerror', (e) => bad.push(e.message)); g.setDefaultTimeout(12000);
const st = () => g.evaluate(() => [HG.state, HG.world.region.name, HG.hunt?.m?.name, HG.world.animals.filter((a) => a.S.waterfowl).length + ' waterfowl'].join(' | ')), btns = () => g.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent).map((e) => e.innerText.replace(/\n/g, ' ')).join(' / ').slice(0, 400));
await g.goto(process.argv[2] || 'https://ebkuniyuki.github.io/Hunting-Grounds/', { timeout: 40000 }); await g.waitForFunction(() => window.HG?.world, null, { timeout: 40000 });
try {
  if (await g.evaluate(() => !HG.save)) { console.log('first screen:', await btns()); const i = g.locator('input:visible').first(); if (await i.count()) await i.fill('Test'); await g.locator('button:visible').filter({ hasText: /start|begin|new|go hunting/i }).first().click(); await g.waitForTimeout(800); }
  console.log('menu:', await btns()); await g.evaluate(() => { HG.save.xp = Math.max(HG.save.xp, 3000); });
  await g.locator('button:visible', { hasText: 'Go hunting' }).first().click(); await g.waitForTimeout(800); console.log('board:', await btns());
  await g.locator('[data-do="where"]').first().click(); await g.waitForTimeout(500); await g.locator('button:visible', { hasText: 'Wetlands' }).first().click(); await g.waitForTimeout(3000); console.log('after picking the map:', await st());
  await g.locator('button:visible', { hasText: 'Shooting light' }).first().click(); await g.waitForTimeout(400); await g.locator('button:visible', { hasText: 'Head out' }).first().click(); await g.waitForTimeout(4000); console.log('hunt:', await st());
} catch (e) { console.log('STOPPED', e.message.slice(0, 300), '\n', await btns()); }
await g.screenshot({ path: 'test/out/live.jpg', type: 'jpeg' }); console.log(bad.length ? bad : 'no page errors'); await b.close();
