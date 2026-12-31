// The rating card and links that open the game, with a stand-in for the phone. node build.mjs apptest && node test/growth.mjs [w h]
import { chromium } from 'playwright-core'; import { plain } from './plain.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [w, h] = [+process.argv[2] || 844, +process.argv[3] || 390], bad = [], errs = [], ok = (n, v, x) => { v || bad.push(n); console.log(v ? 'ok  ' : 'BAD ', n, v ? '' : JSON.stringify(x)); };
let link = null, asked = 0; const files = {};
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), g = await c.newPage(); await g.addInitScript(plain);
g.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
await g.exposeFunction('hostCall', (n, o) => { if (n === 'rate') asked++; if (n === 'link') { const to = link; link = null; return to ? { to } : {}; } const f = (files[o?.slot] ||= { now: null }); if (n === 'readCareer') return { copies: f.now ? [f.now] : [] }; if (n === 'writeCareer') f.now = o.data; if (n === 'state') return { heat: 0, low: false }; return {}; });
await g.addInitScript(() => { const L = {}; window.Capacitor = { Plugins: { GameHost: new Proxy({ addListener: (n, f) => { (L[n] ||= []).push(f); } }, { get: (t, k) => t[k] || ((o) => window.hostCall(k, o || {})) }) } }; window.tell = (n) => (L[n] || []).forEach((f) => f({})); });
const E = (f, a) => g.evaluate(f, a), wait = (n) => g.waitForTimeout(n), name = () => E(() => HG.ui.name), text = () => E(() => document.querySelector('#ui').innerText);
const boot = async (first) => { first ? await g.goto(pathToFileURL(resolve('test/out/app.html')).href) : await g.reload(); await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name", null, { timeout: 60000 }); await wait(2500); };
const tap = async () => { link = 'wildlife'; await E(() => tell('link')); await wait(500); };
await boot(true); await E(() => { HG.save.region = 'texas'; HG.save.seenHelp = true; HG.save.xp = 30000; HG.persist(); });

ok('the event is on from March 1 to 9 and on no day beside it', await E(() => [[1, 28], [2, 1], [2, 9], [2, 10]].map(([m, d]) => HG.festNow(new Date(2027, m, d, 12))?.id === 'wild').join()) === 'false,true,true,false');
// ----- Links -----
await E(() => { HG.festPick = 'off'; }); await tap();
ok('a link outside the event stays at the lodge and says when it is', (await name()) === 'menu' && /Wildlife Week runs March 1 to 9/.test(await text()), await text());
await E(() => document.querySelector('[data-do=linkok]').click()); ok('the note goes away', !/runs March 1/.test(await text()));
await E(() => { HG.festPick = 'wild'; }); await tap(); ok('a link during the event opens its goals', (await name()) !== 'menu' && /Wildlife Week/.test(await text()) && /Until March 9/i.test(await text()), await text());
await E(() => HG.ui.do_shop?.('weapon') ?? HG.ui.show('shop', '')); const at = await name(); await tap(); ok('a link in the shop waits', (await name()) === at, [at, await name()]); await E(() => HG.ui.do_menu()); await wait(400); ok('and opens after it', /Until March 9/i.test(await text()));
for (const [n, go] of [['a pack that costs money', () => { HG.ui.do_shop('packs'); HG.ui.do_pack('savanna'); }], ['the settings', () => HG.ui.do_settings()], ['saved careers', () => HG.ui.do_saves()]]) { await E(() => HG.ui.do_menu()); await wait(300); await E(go); await wait(200); const was = await name(); await tap(); ok('a link leaves alone: ' + n, was !== 'menu' && (await name()) === was, [was, await name()]); await E(() => HG.ui.do_menu()); await wait(400); }
const hunt = () => E(() => { HG.ui.close(); HG.startHunt({ mission: 'free', weapon: HG.save.weapon, hour: 9, weather: 'clear' }); HG.input.poll = () => {}; return !!HG.hunt; });
await hunt(); await tap(); ok('a link in a hunt leaves the hunt alone', await E(() => !!HG.hunt && HG.state === 'hunt'));
await E(() => { HG.pause(); HG.ui.do_pause(); }); ok('the pause page says what comes next', /opens when you are back at the lodge/.test(await text()), await text());
await E(() => HG.endHunt()); await wait(400); ok('the hunt still ends with its own page', (await name()) === 'summary', await name()); await E(() => HG.ui.do_menu()); await wait(400); ok('then the goals open', /Until March 9/i.test(await text()));
// "Continue hunting" on another map: the link comes while that map loads, the hunt starts, and the goals open after it
await E(() => { HG.festPick = 'wild'; HG.save.last = { m: 'free', r: 'colorado', h: 9, free: 1 }; HG.ui.menu(); }); await wait(300); link = 'wildlife';
await E(() => { window.going = HG.ui.do_continue(); tell('link'); }); await wait(60); const under = await E(() => [!!document.querySelector('.trip'), HG.ui.name]); await E(() => window.going); await wait(1000);
ok('a link while a map loads does not open under it', under[0] && under[1] === 'menu' && (await E(() => !!HG.hunt)), [under, await name()]);
await E(() => HG.endHunt()); await E(() => HG.ui.do_menu()); await wait(500); ok('and opens after that hunt', /Until March 9/i.test(await text()), [await name()]); await E(() => { HG.festPick = 'off'; HG.ui.do_menu(); }); await wait(300);
link = 'wildlife'; await boot(); await wait(500); ok('a link that starts the app is not lost', (await name()) === 'menu' && /runs March 1 to 9/.test(await text()), [await name(), await text()]);
link = 'shop'; await E(() => tell('link')); await wait(300); ok('any other place is ignored', (await name()) === 'menu', await name());
// ----- The rating card -----
const end = async (o, go = 'menu') => { await hunt(); await E((o) => { const h = HG.hunt; HG.save.stats.hunts = o.n; if (o.good) h.haul.push({ species: 'whitetail', rating: 60, text: 'x', poached: !!o.poached }); if (o.rep) h.stat.rep = o.rep; if (o.sold) h.sold = o.sold; const e = h.end; h.end = function () { return { ...e.call(this), lost: o.lost || 0 }; }; HG.endHunt(); }, o); await wait(200); if (go === 'shop') { await E(() => HG.ui.do_shop?.('weapon') ?? HG.ui.show('shop', '')); await wait(100); } const was = asked; await E(() => HG.ui.do_menu()); if (o.trip) await E(() => document.body.insertAdjacentHTML('beforeend', '<div class="trip test" style="pointer-events:none"></div>')); await wait(1700); for (let i = 0; i < 12 && go === 'menu' && o.want && asked === was; i++) await wait(500); };
await E(() => { localStorage.removeItem('hg_asked'); HG.festPick = 'off'; }); asked = 0;
await end({ n: 0, good: 1 }); ok('not after the first hunts', !asked, asked); await end({ n: 9 }); ok('not after an empty hunt', !asked, asked); await end({ n: 9, good: 1, lost: 1 }); ok('not after a lost animal', !asked, asked); await end({ n: 9, good: 1, poached: 1 }); ok('not after a poached animal', !asked, asked); await end({ n: 9, good: 1, rep: -20 }); ok('not after losing reputation', !asked, asked); await end({ n: 9, good: 1 }, 'shop'); ok('not on the way out of the shop', !asked, asked);
await hunt(); ok('not during a hunt', !asked); await E(() => HG.endHunt()); await E(() => HG.ui.do_menu()); await wait(1500);
await end({ n: 9, good: 1, want: 1 }); ok('once after a good hunt', asked === 1, asked); await end({ n: 12, good: 1 }); ok('and only once in a version', asked === 1, asked); await E(() => localStorage.setItem('hg_asked', '1.0.1')); await E(() => 0); await end({ n: 14, good: 1, want: 1 }); ok('again in a later version', asked === 2, asked);
await E(() => localStorage.removeItem('hg_asked')); asked = 0; await end({ n: 15, sold: 2, want: 1 }); ok('photo sales count as a good hunt', asked === 1, asked);
await E(() => localStorage.removeItem('hg_asked')); asked = 0;
// A tap on another map right after the hunt: the lodge is still the page on record while the map loads
await end({ n: 16, good: 1, want: 1, trip: 1 }); ok('not over the loading screen of the next map', !asked, asked); await E(() => document.querySelector('.trip.test')?.remove());
await E(() => localStorage.removeItem('hg_asked')); asked = 0;
const sold = await E(async () => { HG.save.stats.hunts = 9; HG.ui.do_gophoto(); HG.ui.close(); HG.input.poll = () => {}; const h = HG.hunt, p = HG.player, run = (n) => { for (let i = 0; i < n; i++) HG.frame(0.05); }; run(8); p.active = true;
  for (const a of h.w.animals) { if (a.dead || a.gone || a.g.age <= 1) continue; let ok = 0; for (let k = 0; k < 40 && !ok; k++) { const an = k * 0.4, x = a.pos.x + Math.sin(an) * 26, z = a.pos.z + Math.cos(an) * 26; if (h.w.terrain.waterDepth(x, z) < 0.3 && h.w.veg.sightBlock(x, h.w.terrain.heightAt(x, z) + 1.6, z, a.pos.x, a.midY, a.pos.z) < 0.2) { p.spawn(x, z, an + Math.PI); ok = 1; } } if (!ok) continue;
    h.w.animals.forEach((e) => { e.perceive = () => {}; e.susp = 0; }); p.setMode('binos'); for (let i = 0; i < 14; i++) { a.state = 'feed'; a.susp = 0; const z = a.body.zones().find((q) => q.zone === 'vital').c, e = p.eye; p.cam.yaw = p.yaw = Math.atan2(z.x - e.x, z.z - e.z); p.pitch = Math.atan2(z.y - e.y, Math.hypot(z.x - e.x, z.z - e.z)); run(1); } h.fire(); run(1); if (h.sold) break; }
  const n = h.sold; HG.endHunt(); return n; });
await wait(300); await E(() => HG.ui.do_menu()); for (let i = 0; i < 14 && !asked; i++) await wait(500); ok('a real Photo Safari with a picture sold asks too', sold > 0 && asked === 1, [sold, asked]);
console.log(errs.length ? errs : 'no page errors', bad.length ? 'FAILED: ' + bad.join('; ') : ''); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
