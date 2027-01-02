// Saves that survive: damaged, missing and unwritable careers, deleted ones, hunts cut short, earlier copies, renamed ammunition; and the phone's frame pacing.
//   node test/safe.mjs saves|hunt|pace
import { start, serve, RICH, shot, report } from './lib.mjs';
await serve();
const part = process.argv[2] || 'saves', bad = [], ok = (n, v, x = '') => { v || bad.push(n); console.log(v ? 'ok  ' : 'BAD ', n, x); };
const { b, g } = await start({ w: 844, h: 390, save: RICH({ money: 54321, rounds: { '.308 Win|bond': 7, '.375 H&H Magnum|match': 3 }, stats: { hunts: 8 } }) });
const boot = async () => { await g.reload(); await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'", null, { timeout: 60000 }); await g.waitForTimeout(300); await g.evaluate(() => { window.step = (n, dt = 0.05) => { const r = HG.renderer, o = r.render; r.render = () => {}; for (let i = 0; i < n; i++) HG.frame(dt); r.render = o; }; }); };
const text = () => g.evaluate(() => document.querySelector('#ui').innerText), settle = () => g.waitForTimeout(500), until = async (f, ms = 8000) => { const t = Date.now(); for (;;) { if (await f()) return Date.now() - t || 1; if (Date.now() - t > ms) return 0; await g.waitForTimeout(100); } };
const flush = () => g.evaluate(async () => { HG.persist(); dispatchEvent(new Event('pagehide')); }).then(settle);
const db = (n) => g.evaluate((n) => new Promise((r) => { const q = indexedDB.open('hunting-grounds'); q.onsuccess = () => { const s = q.result.transaction('careers').objectStore('careers').get('c' + n); s.onsuccess = () => { q.result.close(); r(s.result ? { now: JSON.parse(s.result.now.s).money, old: s.result.old.length } : null); }; }; }), n);
if (part === 'saves') {
  console.log('ammunition after renaming', JSON.stringify(await g.evaluate(() => HG.save.rounds)));
  ok('bought ammunition carried over', await g.evaluate(() => !Object.keys(HG.save.rounds || {}).some((k) => /Win|H&H/.test(k)) && Object.keys(HG.save.rounds || {}).length > 0));
  await g.evaluate(() => { HG.save.money = 60001; }); await flush(); ok('second copy written', (await db(1))?.now === 60001);
  await g.evaluate(() => { HG.persist = () => {}; localStorage.hg_save_1 = localStorage.hg_save_1.slice(0, 900); }); await boot();
  ok('damaged career comes back', (await g.evaluate(() => HG.save.money)) === 60001, await g.evaluate(() => HG.save.name)); ok('player is told', /Career 1 is back/.test(await text())); await shot(g, 'safe_back');
  ok('damaged file kept', await g.evaluate(() => new Promise((r) => { const q = indexedDB.open('hunting-grounds'); q.onsuccess = () => { const s = q.result.transaction('careers').objectStore('careers').get('hurt1'); s.onsuccess = () => { q.result.close(); r(!!s.result?.s); }; }; })));
  await g.click('[data-do=safeok]'); ok('note goes away', !/is back/.test(await text()));
  await g.evaluate(() => { HG.save.money = 60002; }); await flush(); const tM = await until(async () => (await db(1))?.now === 60002); await g.evaluate(() => { HG.persist = () => {}; localStorage.clear(); }); await boot(); ok('missing career comes back', (await g.evaluate(() => HG.save.money)) === 60002, 'second copy after ' + tM + ' ms');
  // The browser refuses to write: the newer copy in the second store wins next time
  await g.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/hg_save/.test(k)) throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; HG.save.money = 60003; }); await flush(); await until(async () => (await db(1))?.now === 60003);
  ok('first store kept the old value', JSON.parse(await g.evaluate(() => localStorage.hg_save_1)).money !== 60003); await boot(); ok('newest copy wins', (await g.evaluate(() => HG.save.money)) === 60003);
  // Earlier copies
  await g.evaluate(async () => { HG.r2.safe.shelf = {}; HG.save.money = 70000; HG.persist(); await HG.r2.safe.push(1); HG.ui.do_saves(); }); const tE = await until(async () => /Earlier copies/.test(await text())); ok('earlier copies listed', tE, tE + ' ms'); await shot(g, 'safe_older');
  await g.click('[data-do="older:0"]'); await settle(); ok('asks first', /Tap again/.test(await text())); await g.click('[data-do="older:0"]'); await g.waitForTimeout(2500); ok('went back', (await g.evaluate(() => HG.save.money)) === 60003, String(await g.evaluate(() => HG.save.money))); ok('the career it replaced is on the shelf', await g.evaluate(async () => (await HG.r2.safe.store.read(1)).some((r) => JSON.parse(r.s).money === 70000)));
  // Deleting is final
  await g.evaluate(() => { HG.ui.do_new(2); HG.save.money = 222; HG.persist(); }); await settle(); await g.evaluate(() => HG.ui.do_load(1)); await g.evaluate(() => { HG.ui.do_del('2'); HG.ui.do_del('2'); }); const tD = await until(async () => (await db(2)) === null); await boot(); ok('deleted career stays deleted', tD && await g.evaluate(() => localStorage.hg_save_2 == null) && (await db(2)) === null, tD + ' ms ' + JSON.stringify([await g.evaluate(() => (localStorage.hg_save_2 || '').slice(0, 60)), await db(2)]));
  // Nothing can be written anywhere
  await g.evaluate(() => { HG.r2.safe.on = false; Storage.prototype.setItem = () => { throw new Error('full'); }; HG.persist(); HG.ui.menu(); }); ok('player is told it cannot save', /cannot save/.test(await text())); await shot(g, 'safe_full');
  // A browser without the second store
  await g.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new Error('no'); } }); }); await boot(); ok('works without the second store', (await g.evaluate(() => HG.save.money)) === 60003); await g.evaluate(() => { HG.save.money = 5; HG.persist(); }); await boot(); ok('still saves the old way', (await g.evaluate(() => HG.save.money)) === 5);
}
if (part === 'hunt') {
  const cut = async (m, f) => { await g.evaluate(async ([m, f]) => { const M = HG.missions[m]; if ((M.region || 'texas') !== HG.save.region) await HG.travel(M.region || 'texas'); HG.ui.sel = m; HG.startHunt({ mission: m, weapon: 'bolt308' }); step(20); (0, eval)(f)(HG.hunt); HG.persist(); }, [m, f]); const was = await g.evaluate(() => ({ hour: HG.world.sky.hour, x: HG.player.pos.x, goals: HG.hunt.run.goals.map((q) => q.n), money: HG.save.money, wx: HG.world.sky.weatherId })); await boot(); return was; };
  const M = await g.evaluate(() => Object.entries(HG.missions).filter(([k, m]) => !m.region && m.goals?.some((q) => q.count > 1) && !m.time).map(([k]) => k)); console.log('missions with counts', M.join(' '));
  let was = await cut(M[0], '(h)=>{h.run.goals.find((q)=>q.count>1).n=1;h.p.spawn(h.p.pos.x+30,h.p.pos.z+10,1);h.stat.money=44;h.w.sky.hour=9.5}'); let t = await text(); ok('offered after a restart', /cut short/.test(t), t.split('\n').find((l) => /cut short/.test(l)) || ''); await shot(g, 'safe_cut');
  await g.click('[data-do=huntback]'); await g.waitForFunction('HG.state==="hunt"', null, { timeout: 20000 }); await g.waitForTimeout(400); let now = await g.evaluate(() => ({ id: HG.hunt.run.id, hour: HG.world.sky.hour, x: HG.player.pos.x, goals: HG.hunt.run.goals.map((q) => q.n), st: HG.hunt.stat.money, wx: HG.world.sky.weatherId }));
  ok('same mission, hour, place and progress', now.id === M[0] && Math.abs(now.hour - was.hour) < 0.2 && Math.abs(now.x - was.x) < 2 && now.goals.join() === was.goals.join() && now.st === 44 && now.wx === was.wx, JSON.stringify([was, now]));
  await g.evaluate(() => HG.endHunt()); await boot(); ok('no offer after a hunt that ended', !/cut short/.test(await text()));
  // Africa with a guide, partly done, and a job already paid
  await g.evaluate(() => { HG.save.africa = { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } }; for (const k in HG.missions) HG.save.missions[k] = { done: 1 }; HG.persist(); });
  was = await cut('sf_three', '(h)=>{h.run.goals[0].n=1;h.run.kinds.add("impala")}'); await g.click('[data-do=huntback]'); await g.waitForFunction('HG.state==="hunt"', null, { timeout: 30000 }); await g.evaluate(() => { window.step = (n, dt = 0.05) => { const r = HG.renderer, o = r.render; r.render = () => {}; for (let i = 0; i < n; i++) HG.frame(dt); r.render = o; }; step(400); });
  ok('guide carries on with what is left', await g.evaluate(() => HG.hunt.run.goals[0].n === 1 && HG.hunt.run.kinds.has('impala') && !!HG.hunt.guide), await g.evaluate(() => HG.hunt.guide?.step || ''));
  await g.evaluate(() => { HG.hunt.run.goals[0].n = HG.hunt.run.goals[0].count; HG.hunt.run.check(); HG.hunt.complete(); }); const paid = await g.evaluate(() => HG.save.money); await boot(); await g.click('[data-do=huntback]'); await g.waitForFunction('HG.state==="hunt"', null, { timeout: 30000 }); await g.evaluate(() => { HG.hunt.run.check() && HG.hunt.complete(); HG.hunt.complete(); }); ok('a finished mission is not paid twice', (await g.evaluate(() => HG.save.money)) === paid, `${paid}`);
  await g.evaluate(() => HG.persist()); await boot(); await g.click('[data-do=huntgone]'); await boot(); ok('let it go', !/cut short/.test(await text()));
  // Photo safari
  await g.evaluate(async () => { await HG.travel('texas'); HG.ui.do_gophoto(); HG.persist(); }); await boot(); ok('photo safari offered', /Photo safari/.test((await text()).split('Your last hunt')[1] || '')); await g.click('[data-do=huntback]'); await g.waitForFunction('HG.state==="hunt"', null, { timeout: 30000 }); ok('photo safari goes on', await g.evaluate(() => HG.hunt.m.photoOnly && HG.hunt.run.wish?.length > 0));
  // Another career must not get this hunt
  await g.evaluate(() => { HG.persist(); }); await boot(); await g.evaluate(() => { HG.ui.do_new(2); HG.ui.menu(); }); ok('other careers are not offered it', !/cut short/.test(await text()));
}
if (part === 'pace') {
  const r = await g.evaluate(() => {
    const out = {}, G = HG, P = G.r2.pace; let n = 0; const o = G.renderer.render; G.renderer.render = () => { n++; };
    const run = (sec, hz) => { n = 0; for (let i = 0; i < sec * hz; i++) G.frame(1 / hz); return n / sec; };
    out.menu60 = run(2, 60); G.startHunt({ mission: 'free', weapon: 'bolt308' }); const a = run(2, 60); out.per = a / 60; out.hunt60 = a; G.settings.saver = true; out.saver60 = run(2, 60); out.saver120 = run(2, 120); const h0 = G.world.sky.hour; run(10, 60); const h1 = G.world.sky.hour; G.settings.saver = false; run(10, 60); out.clock = (h1 - h0) / (G.world.sky.hour - h1); G.renderer.render = o;
    // the picture: a phone that holds 30 on purpose, one that is really slow, and one hiccup on a fast one
    const feed = (ms, sec) => { for (let t = 0; t < sec * 1000; t += ms) G.adapt(ms); return +G.res.toFixed(2); };
    const fresh = () => { G.res = 1; G.ft = 16; G.adT = 0; Object.assign(P, { lock: 0, cuts: 0, good: 0, rest: 9e3, up: 0 }); };
    fresh(); out.held30 = feed(33.4, 30); out.lock = P.lock; out.back60 = [feed(16.7, 20), P.lock]; fresh(); out.slow40 = feed(40, 30); fresh(); out.hiccup = [feed(30, 4), feed(16.7, 60)]; fresh(); P.heat = 2; out.hot = feed(16.7, 5); P.heat = 0; out.cooled = feed(16.7, 60); return out; });
  console.log(JSON.stringify(r)); const u = r.per; ok('menus run at 30 on a phone', Math.abs(r.menu60 / u - 30) < 4); ok('hunts are not capped', r.hunt60 / u === 60); ok('saver gives 30', Math.abs(r.saver60 / u - 30) < 3 && Math.abs(r.saver120 / u - 30) < 6); ok('time runs the same', Math.abs(r.clock - 1) < 0.03, r.clock);
  ok('a phone held at 30 keeps a sharp picture', r.held30 === 1 && r.lock > 30); ok('and it lets go at 60', r.back60[1] === 0); ok('a slow phone gets fewer pixels', r.slow40 <= 0.62); ok('a hiccup is made good', r.hiccup[0] < 1 && r.hiccup[1] === 1); ok('a hot phone is eased', r.hot === 0.75 && r.cooled === 1);
  await g.evaluate(() => HG.endHunt()); await g.evaluate(() => HG.ui.do_settings()); await shot(g, 'safe_settings'); await g.evaluate(() => HG.ui.do_about()); await shot(g, 'safe_about'); await g.evaluate(() => HG.ui.do_about('three')); ok('license text shown', /Permission is hereby granted/.test(await text()));
  console.log('clothing brands:', await g.evaluate(() => [...new Set(Object.values(HG.r2.garb).map((e) => e.brand).filter(Boolean))].join(', ')));
}
console.log(bad.length ? 'FAILED: ' + bad.join('; ') : 'all good'); report(); await b.close(); process.exit(bad.length ? 1 : 0);
