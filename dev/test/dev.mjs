// Developer mode. node test/dev.mjs ui|play|spawn|safe [w h touch]
import { start, shot, report, RICH } from './lib.mjs';
const [what = 'ui', w = 1100, h = 700, touch] = process.argv.slice(2), { b, g } = await start({ save: RICH({ money: 321, xp: 700 }), w: +w, h: +h, touch: !!touch }), tag = touch ? 'p' : '';
const enter = async () => { await g.evaluate(() => { HG.ui.do_settings(); HG.ui.do_devgate(); }); await g.fill('#devcode', 'wrong'); await g.click('[data-do=devcheck]'); const bad = await g.textContent('#devmsg'); await g.fill('#devcode', 'huntinggrounds-godmode'); await g.click('[data-do=devcheck]'); const ok = await g.evaluate(() => HG.ui.el.querySelector('.good')?.textContent); return [bad, ok]; };
if (what === 'ui') {
  await g.evaluate(() => HG.ui.do_settings()); await shot(g, 'dv_set' + tag); console.log(await enter()); await shot(g, 'dv_door' + tag); await g.click('[data-do=deventer]'); await g.waitForFunction("HG.ui.name==='dev'", null, { polling: 200 });
  await g.evaluate(() => { HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: 8 }); HG.frame(0.05); });
  for (const t of ['player', 'god', 'items', 'maps', 'animals', 'sky', 'cars', 'ranch', 'debug']) { await g.evaluate((t) => HG.ui.do_devpanel(t), t); await shot(g, 'dv_' + t + tag); }
} else if (what === 'safe') {
  // The normal career must be byte for byte the same after a visit
  console.log(await g.evaluate(async () => {
    HG.persist(); const k = 'hg_save_1', before = localStorage.getItem(k), last = localStorage.getItem('hg_last'); await HG.devEnter(); const u = HG.ui; u.do_devpanel('god'); u.do_devall('1'); u.do_devland(); HG.save.money = 5; await HG.devStart('sv_spring'); for (let i = 0; i < 40; i++) HG.frame(0.05); const h = HG.hunt; u.do_devpanel(); u.do_devdone(); HG.frame(0.05); const paid = h.payout?.money; HG.endHunt(); HG.persist();
    const mid = localStorage.getItem(k) === before, dev = JSON.parse(localStorage.getItem('hg_save_dev')); await HG.devLeave(); const s = HG.save; return { sameWhilePlaying: mid, lastSlot: [last, localStorage.getItem('hg_last')], paid, devOwned: dev.owned.length, devGot: dev.devGot.length, devLands: 1 + dev.lands.length, back: [HG.slot, s.money, s.xp, s.owned.length, !!s.dev, s.region], sameAfter: (() => { const a = JSON.parse(localStorage.getItem(k)), b = JSON.parse(before); return JSON.stringify({ ...a, jobs: 0 }) === JSON.stringify({ ...b, jobs: 0 }); })() };
  }));
  await g.reload(); await g.waitForFunction("window.HG&&HG.ui?.name==='menu'", null, { polling: 200 }); console.log('after reload', await g.evaluate(() => [HG.slot, HG.save.money, document.body.classList.contains('dev'), document.querySelector('#devbtn').offsetHeight]));
} else if (what === 'spawn') {
  console.log(await g.evaluate(async () => {
    await HG.devEnter(); await HG.devStart('free'); const r = HG.renderer, o = r.render; r.render = () => {}; const out = []; HG.hunt.w.clearAnimals(); const u = HG.ui; u.do_devpanel('animals'); const list = [...u.el.querySelectorAll('[data-dev=spsp] option')].map((e) => e.value);
    for (const sp of list) for (const sx of ['m', 'f']) { try { const d = u.el.querySelector('[data-dev=spsp]') || (u.do_devpanel('animals'), u.el.querySelector('[data-dev=spsp]')); d.value = sp; d.dispatchEvent(new Event('input', { bubbles: true })); const q = u.el.querySelector('[data-dev=spsex]'); q.value = sx; q.dispatchEvent(new Event('input', { bubbles: true })); u.do_devspawn(); for (let i = 0; i < 4; i++) HG.frame(0.05); const a = HG.hunt.w.animals.at(-1); if (!a || a.g.species !== sp || !Number.isFinite(a.pos.y)) out.push(sp + sx + ' BAD'); u.do_devpanel(); u.do_devevery('gone'); if (HG.hunt.w.animals.length) out.push(sp + ' left ' + HG.hunt.w.animals.length); } catch (e) { out.push(sp + sx + ' ' + e.message); u.close(); HG.resume(); } }
    r.render = o; return [list.length + ' species', ...out];
  }));
} else {
  console.log(await g.evaluate(async () => {
    const R = {}, u = HG.ui, F = (n, d = 0.05) => { for (let i = 0; i < n; i++) HG.frame(d); }, set = (k, v) => { const e = u.el.querySelector(`[data-dev=${k}]`); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, flip = (k) => u.do_devflip(k), open = (t) => u.do_devpanel(t);
    await HG.devEnter(); await HG.devStart('free'); const h = () => HG.hunt, p = HG.player, s = HG.world.sky; F(5);
    open('sky'); set('hour', 13); set('wx', 'storm'); set('wspd', 9); set('wdir', 90); flip('pause'); flip('holdsky'); u.do_devclose(); F(60); R.sky = [s.hour.toFixed(2), s.weatherId, s.windSpeed.toFixed(1), Math.round(s.windAngle * 57.3)]; open('sky'); flip('pause'); u.do_devclose(); F(60); R.clockRuns = s.hour > 13.0001;
    open('player'); flip('noreload'); flip('ammo'); u.do_devclose(); p.setMode('aim'); F(30); const a0 = p.ammo; h().fire(); F(2); R.ammo = [a0, p.ammo, h().reserve]; p.setMode('aim'); F(10);
    open('animals'); set('spsp', 'buffalo'); set('spn', 3); set('spd', 60); set('size', 1.5); set('trophy', 100); u.do_devspawn(); const A = HG.world.animals.at(-1); R.spawn = [A.g.species, A.g.size.toFixed(2), Math.round(A.g.rating), Math.round(A.pos.distanceTo(p.pos))];
    open('animals'); flip('undetect'); u.do_devclose(); F(100); R.unseen = +A.susp.toFixed(2); open('animals'); u.do_devone('visit'); R.visit = Math.round(HG.world.animals.find((a) => a.pos.distanceTo(p.pos) < 25)?.pos.distanceTo(p.pos)); open('animals'); flip('freeze'); u.do_devclose(); const x0 = A.pos.x; F(40); R.frozen = A.pos.x === x0; open('animals'); flip('freeze'); u.do_devevery('flee'); F(20); R.flee = HG.world.animals.filter((a) => a.state === 'flee').length + '/' + HG.world.animals.length;
    open('player'); flip('god'); u.do_devclose(); const at = [p.pos.x, p.pos.z]; h().trampled(A); R.god = h().run.failed === null && Math.hypot(p.pos.x - at[0], p.pos.z - at[1]) < 1;
    open('maps'); set('mark', '2'); const l = HG.world.region.landmarks[2]; R.teleport = Math.round(Math.hypot(p.pos.x - l.x, p.pos.z - l.z)); open('cars'); set('gun', 'bolt308'); R.gun = p.weaponId; const cars = [...u.el.querySelectorAll('[data-dev=car] option')].map((e) => e.value).filter(Boolean); R.cars = []; for (const c of cars) { open('cars'); set('car', c); F(3); R.cars.push(c + ':' + Math.round(h().car.pos.distanceTo(p.pos))); }
    open('cars'); u.do_devfly(); F(20); R.drone = !!h().fly; h().toggleDrone(); F(80);
    open('maps'); set('mis', 'de_croc'); await u.do_devgo(); F(5); R.start = [h().m.name, HG.world.region.name]; open('maps'); u.do_devgoal('0'); R.goal = h().run.done; await u.do_devredo(); F(3); R.redo = [h().m.name, h().run.done]; open('maps'); u.do_devdone(); F(3); R.done = !!h().payout;
    for (const k of ['fps', 'coords', 'values', 'systems', 'acoords', 'ranges', 'paths', 'solid', 'triggers']) { open('debug'); flip(k); } u.do_devclose(); F(20); R.debug = document.querySelector('#devhud pre').textContent; return R;
  })); await shot(g, 'dv_debug_on' + tag);
}
report(); await b.close();
