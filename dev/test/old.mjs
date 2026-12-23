// Older maps, saves, missions and frame cost. node test/old.mjs
import { start, shot, report, RICH } from './lib.mjs';
// 1. a save from before Africa, a save that was in the bushveld without paying, a brand new game
for (const [n, s] of [['old save', { v: 1, name: 'Erik', money: 1234, xp: 900, rep: 12, owned: ['lever3030', 'binos6', 'grunt'], weapon: 'lever3030', missions: { firstlight: { done: 2 } }, journal: [], landmarks: ['camp'], best: {}, stats: { hunts: 3 }, seenHelp: true }], ['unpaid bushveld', RICH({ region: 'bushveld' })], ['new game', null]]) {
  const { b, g } = await start({ save: s }); console.log(n, await g.evaluate(() => [HG.save.money, HG.save.xp, HG.save.region, JSON.stringify(HG.save.africa), Object.keys(HG.save.missions).length, HG.world.region.name].join(' | '))); await b.close();
}
// 2. every older mission starts and runs for a minute
const { b, g } = await start({ save: RICH({ xp: 200000, rep: 500, region: 'texas' }) });
console.log(await g.evaluate(async () => {
  const out = []; HG.save.missions = Object.fromEntries(Object.keys(HG.missions).map((k) => [k, { done: 1 }]));
  for (const reg of ['texas', 'colorado']) { HG.travel(reg); await new Promise((r) => setTimeout(r, 1500)); for (const [id, m] of Object.entries(HG.missions)) { if ((m.region || 'texas') !== reg || id.startsWith('sf_')) continue; try { HG.startHunt({ mission: id, weapon: 'bolt308', hour: 8 }); HG.input.poll = () => {}; step(600); out.push(id + ':' + HG.state + (HG.hunt?.guide ? ' HAS GUIDE' : '')); HG.endHunt(); } catch (e) { out.push(id + ' ERROR ' + e.stack.slice(0, 200)); } } }
  return out.join('\n');
}));
// 3. ranch
console.log('ranch', await g.evaluate(() => Object.keys(HG).filter((k) => /ranch/i.test(k)).join(' ') + ' | ' + Object.getOwnPropertyNames(Object.getPrototypeOf(HG)).filter((k) => /ranch|travel/i.test(k)).join(' ') + ' | ' + Object.getOwnPropertyNames(Object.getPrototypeOf(HG.ui)).filter((k) => /ranch/i.test(k)).join(' ')));
report(); await b.close();
