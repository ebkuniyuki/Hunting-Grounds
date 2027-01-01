// After a visit to your own ranch, Free hunt and Photo safari must open and start, also after closing the game there.
//   node test/ranchfree.mjs [w h]
import { start, report, errs, RICH } from './lib.mjs'; import { makeRanch } from './tour.mjs';
const [w = 844, h = 390] = process.argv.slice(2).map(Number); let bad = 0; const ok = (t, v, more = '') => { v || bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${t}`, more); };
const { b, g } = await start({ w, h, save: RICH({}) }); await makeRanch(g);
for (const [home, page, begin] of [['texas', 'free', 'gofree'], ['colorado', 'photo', 'gophoto']]) {
  await g.evaluate((k) => HG.travel(k), home); await g.evaluate(() => HG.visitRanch()); await g.evaluate(() => HG.endHunt()); await g.waitForTimeout(1200);
  await g.evaluate(() => HG.ui.menu()); ok(`${page}: the career says ranch`, (await g.evaluate(() => HG.save.region)) === 'ranch');
  const e = await g.evaluate(async (p) => { const b = document.querySelector(`#ui [data-do="${p}"]`); if (!b) return 'no button'; b.click(); return ''; }, page);
  const open = await g.waitForFunction((p) => HG.ui.name === p && !document.querySelector('.trip:not(.out)'), page, { timeout: 30000, polling: 100 }).then(() => 1, () => 0);
  const at = await g.evaluate(() => [HG.ui.name, HG.save.region, !!HG.world.region.ranch, !!HG.save.ranch]); ok(`${page}: the button opens its page, on the map from before`, open && !e && at[1] === home && !at[2] && at[3], e + at.join());
  await g.evaluate((k) => HG.ui['do_' + k](), begin); ok(`${page}: it starts there`, await g.waitForFunction((r) => HG.state === 'hunt' && HG.save.region === r, home, { timeout: 30000, polling: 100 }).then(() => 1, () => 0)); await g.evaluate(() => HG.hunt && HG.endHunt()); await g.waitForTimeout(800);
}
await report(); await b.close(); console.log(bad ? `${bad} FAILED` : 'the ranch lets you hunt again'); process.exit(bad || errs.length ? 1 : 0);
