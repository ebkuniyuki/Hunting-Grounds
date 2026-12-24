// The published game's seasons, camping, mud and events, starting from a wildlife stage save. node test/live6.mjs [url]
import { chromium } from 'playwright-core';
import { RICH } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const g = await c.newPage(), bad = [];
g.on('pageerror', (e) => bad.push(e.message));
g.setDefaultTimeout(12000);
await g.addInitScript((s) => { if (!localStorage.hg_save_1) { localStorage.hg_save_1 = s; localStorage.hg_last = '1'; } }, JSON.stringify(RICH({ region: 'texas', money: 50000, owned: ['lever3030', 'binos6', 'bolt308', 'tent'], rank: 2, spots: { texas: [['whitetail', 'feed', 20, 30]] } })));
const E = (f, a) => g.evaluate(f, a);
const up = () => g.waitForFunction(() => window.HG?.world && HG.ui?.name === 'menu', null, { timeout: 40000 });
const step = async (n, f) => { try { console.log(n, JSON.stringify(await f())); } catch (e) { bad.push(n + ' STOPPED ' + e.message.slice(0, 200)); } };
await g.goto(process.argv[2] || 'https://ebkuniyuki.github.io/Hunting-Grounds/', { timeout: 40000 });
await up();
await step('save kept', () => E(() => [HG.save.money, HG.save.xp, HG.save.rank, HG.save.owned.includes('tent'), HG.save.larder]));
await step('event today', () => E(() => { const n = HG.festNow(); HG.ui.do_work('jobs'); const t = document.querySelector('.fest h3')?.textContent || 'none'; HG.ui.menu(); return [n?.id || 'none', t]; }));
await step('supplies', () => E(() => { HG.ui.do_shop('camp'); document.querySelector('[data-do="supply:coffee"]').click(); const r = HG.save.larder.coffee; HG.ui.menu(); return r; }));
await step('snow and camp', async () => {
  const r = await E(() => {
    HG.ui.close();
    HG.seaPick = 3;
    HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 17.5, weather: 'clear' });
    HG.seaPick = null;
    const h = HG.hunt, p = HG.player;
    h.weatherT = 1e9;
    const bad = h.pitch(0), k = h.camp;
    p.pos.x = k.x + 2; p.pos.z = k.z + 2;
    HG.pause();
    HG.ui.do_tent();
    document.querySelector('[data-do="cook:beans"]').click();
    document.querySelector('[data-do^="camp:6"]').click();
    return [bad || 'pitched', k.name, HG.world.sky.hour, h.food?.k, Object.keys(HG.save.nights).length + ' night', k.report.length + ' herds near'];
  });
  await g.waitForTimeout(500);
  await g.screenshot({ path: 'test/out/live6_camp.jpg', type: 'jpeg' });
  return r;
});
await step('mud', () => E(() => { const w = HG.world; w.wet = 1; let n = 0; for (let i = 0; i < 3000; i++) { const x = (Math.random() - 0.5) * 500, z = (Math.random() - 0.5) * 500; if (HG.softAt(w, x, z).k > 0.7) n++; } return n > 20 ? 'soft ground found' : 'NO MUD ' + n; }));
await step('back home', () => E(() => { HG.endHunt(); HG.ui.menu(); return HG.ui.name; }));
await step('offline', async () => {
  await E(() => navigator.serviceWorker.ready.then(() => 1));
  await g.waitForTimeout(2500);
  await c.setOffline(true);
  await g.reload({ timeout: 40000 });
  await up();
  return E(() => [HG.ui.name, Object.keys(HG.save.nights).length, !!HG.festNow]);
});
console.log(bad.length ? bad : 'no page errors');
await b.close();
