// Messages on a phone, and the silent switch after a restart. HG_PAGE=test/out/app.html node test/messages.mjs [w h]
import { start, serve, report, errs, RICH, shot } from './lib.mjs';
await serve();
const [w = '390', h = '844'] = process.argv.slice(2), bad = [], ok = (n, v, x) => { v || bad.push(n); console.log(v ? 'ok  ' : 'BAD ', n, v ? '' : JSON.stringify(x)); };
const { b, g } = await start({ w: +w, h: +h, touch: true, save: RICH({ region: 'texas' }) }), E = (f, a) => g.evaluate(f, a);
await E(() => { HG.settings.killcam = false; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 10, weather: 'clear' }); step(60, 0.05); HG.player.active = true;
  window.clr = () => { document.querySelector('#toasts').innerHTML = ''; HG.hud.bEnd = 0; HG.hud.wait = []; }; window.seen = () => [...document.querySelectorAll('#toasts .toast')].map((e) => e.textContent); });
let r = await E(() => { for (const a of HG.world.animals) a.pos.x += 5000; HG.player.setMode('binos'); step(30); clr(); HG.input.emit('fire'); return seen(); });
ok('a photo with no animal says so', r.some((t) => /No animal/.test(t)), r);
r = await E(() => { HG.player.mode = 'aim'; clr(); HG.hunt.note('test_blood', 'It ran out of sight. Follow the blood.'); return seen(); });
ok('follow the blood shows while aiming', r.length === 1, r);
r = await E(() => { clr(); HG.hud.toast('Whitetail, north. Close.', 'ear'); return seen(); }); ok('animal sounds stay quiet while aiming', !r.length, r);
r = await E(() => { HG.player.mode = 'walk'; clr(); for (const t of ['one', 'two', 'three']) HG.hud.toast(t, 'sign'); return seen(); }); ok('one message at a time', r.join() === 'three', r);
r = await E(() => { clr(); HG.hud.toast('warning', 'bad'); HG.hud.toast('sound', 'ear'); HG.hud.toast('one'); HG.hud.toast('two', 'good'); return seen(); }); ok('a warning is not wiped', r.join() === 'warning,two', r);
r = await E(() => { clr(); HG.hud.toast('first', 'bad'); HG.hud.toast('second', 'bad'); return seen(); }); ok('a newer warning takes over', r.join() === 'second', r);
r = await E(async () => { clr(); const all = [], o = new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => all.push([n.textContent, performance.now()])))); HG.hud.banner('B', 'b'); for (const t of ['m1', 'm2', 'm3']) HG.hud.toast(t, 'good'); o.observe(document.querySelector('#toasts'), { childList: true }); await new Promise((r) => setTimeout(r, 9200)); o.disconnect(); return all; });
ok('messages behind a banner come one by one', r.map((e) => e[0]).join() === 'm1,m2,m3' && r[1][1] - r[0][1] > 2000 && r[2][1] - r[1][1] > 2000, r);
r = await E(async () => { clr(); const wait = (n) => new Promise((r) => setTimeout(r, n)), has = (t) => seen().includes(t); HG.hud.banner('B', 'b'); for (const t of ['q1', 'q2']) HG.hud.toast(t, 'good'); await wait(5500); HG.hud.toast('fresh', 'good'); await wait(1500); const a = has('fresh'); await wait(1800); return [a, seen()]; });
ok('a waiting message lets a fresh one be read', r[0] && r[1].join() === 'q2', r);
r = await E(async () => { clr(); const all = [], o = new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => all.push(n.textContent)))), wait = (n) => new Promise((r) => setTimeout(r, n)); o.observe(document.querySelector('#toasts'), { childList: true }); HG.hud.banner('B', 'b'); for (const t of ['a1', 'a2', 'a3']) HG.hud.toast(t, 'good'); await wait(3900); HG.hud.banner('C', 'c'); for (const t of ['b1', 'b2', 'b3']) HG.hud.toast(t, 'good'); await wait(17000); o.disconnect(); return all; });
ok('two banners close together lose no message', ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'].every((t) => r.filter((e) => e === t).length === 1), r);
r = await E(() => { const out = {}; for (const c of ['air', 'drive']) { clr(); const box = document.querySelector('#toasts'), up = box.parentElement; up.classList.add(c); HG.hud.toast('warning', 'bad'); HG.hud.toast('next', 'good'); out[c] = [...box.children].map((e) => getComputedStyle(e).display !== 'none'); up.classList.remove(c); } return out; });
ok('a warning stays in the drone and while driving', r.air.join() === 'true,true' && r.drive.join() === 'true,true', r);
if (await E(() => { HG.pause(); HG.ui.do_settings(); return !!document.querySelector('[data-do="flip:loud"]'); })) {
  await g.addInitScript(() => { const log = (window.AS = []); Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { set type(v) { log.push(v); }, get type() { return log.at(-1); } } }); });
  const again = async () => { await g.reload(); await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'"); await g.waitForTimeout(500); }, type = () => E(() => navigator.audioSession.type);
  const tip = () => E(() => /on silent/.test(document.querySelector('.quiet')?.innerText || '')), press = (d) => E((d) => document.querySelector(`[data-do="${d}"]`).click(), d);
  // The browser writes things down a moment later, and a reload before that loses them, so give it time and try again when it was lost
  const keeps = async (set, look) => { for (let i = 0; i < 4; i++) { await E(set); await g.waitForTimeout(1500); await again(); if (await E(look)) return true; } return false; };
  // A hunt cut short has its own note, and that one goes first
  await again(); await E(() => { HG.r2.safe.cut = { slot: HG.slot, m: 'snap', r: 'texas' }; HG.ui.menu(); }); ok('the tip lets a more pressing note go first', !(await tip()) && (await E(() => !!document.querySelector('.newv'))));
  await keeps(() => HG.ui.do_huntgone(), () => !HG.r2.safe.cut); ok('quiet on silent at first', (await type()) === 'ambient', await type()); ok('the tip shows at the lodge', await tip()); await shot(g, 'quiet_tip');
  await E(() => { const P = Storage.prototype, o = P.setItem; window.back = () => (P.setItem = o); P.setItem = () => { throw new Error('full'); }; }); await press('quietok'); ok('OK closes it on a phone that cannot save', !(await tip())); await E(() => back());
  ok('and changes nothing', !(await tip()) && (await type()) === 'ambient', await type());
  ok('and it does not come back', (await keeps(() => localStorage.setItem('hg_quiet', '1'), () => !!localStorage.getItem('hg_quiet'))) && !(await tip()));
  ok('the tip again, for the other button', (await keeps(() => localStorage.removeItem('hg_quiet'), () => !localStorage.getItem('hg_quiet'))) && (await tip())); await press('hearit'); ok('its button plays sound at once', !(await tip()) && (await type()) === 'playback', await type());
  ok('and that is kept after a restart', (await keeps(() => { HG.settings.loud = true; HG.applySettings(); }, () => HG.settings.loud === true)) && (await type()) === 'playback' && !(await tip()), await type());
  await E(() => HG.ui.do_settings()); ok('the switch shows it is on', (await E(() => document.querySelector('[data-do="flip:loud"]').getAttribute('aria-checked'))) === 'true'); await press('flip:loud'); ok('off is used at once', (await type()) === 'ambient', await type());
  ok('off is kept after a restart', (await keeps(() => { HG.settings.loud = false; HG.applySettings(); }, () => HG.settings.loud === false)) && (await type()) === 'ambient', await type());
  await E(() => { delete HG.settings.loud; HG.ui.do_settings(); document.querySelector('[data-do="flip:loud"]').click(); }); ok('the first tap on the switch turns it on', (await type()) === 'playback', await type());
}
report(); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
