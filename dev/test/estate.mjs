// Every property loads, builds, stocks, earns and swaps. node test/estate.mjs all|look:<plot>
import { start, shot, report, RICH } from './lib.mjs';
const mode = process.argv[2] || 'all', p = process.argv[3] === 'p', { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, owned: ['lever3030', 'binos6', 'grunt', 'bolt308'] }), w: p ? 390 : 1100, h: p ? 844 : 640, touch: p });
const E = (f, a) => g.evaluate(f, a), say = (...a) => console.log(...a), click = (s) => g.click(s, { timeout: 5000 });
const own = async (k) => { await E(() => HG.save.ranch ? HG.ui.do_moreland() : HG.ui.do_ranch()); await click(`[data-do^="layouts:${k}"], [data-do="land:${k}"]`).catch(() => {}); await E((k) => { HG.ui.do_layouts(k, 'custom', '1'); HG.ui.do_laybuy(); HG.ui.do_laybuy(); }, k); };
if (mode === 'all') {
  await E(() => HG.ui.do_ranch()); await g.waitForTimeout(3500); await shot(g, 'es_office' + (p ? 'p' : ''));
  for (const k of ['cedarbend', 'gamefarm', 'reserve']) await own(k);
  say('own', await E(() => [HG.save.ranch.name, HG.save.lands.map((r) => r.name), HG.save.money, HG.save.ranch.animals.map((a) => a.s)[0]]));
  say('buy tabs', await E(() => { HG.ui.do_ranch('buy'); return [...document.querySelectorAll('[data-do^="bsp"]')].map((e) => e.textContent).join(); }));
  say('bought', await E(() => { const o = []; for (const s of ['kudu', 'zebra', 'eland', 'sable', 'waterbuck', 'gnu', 'nyala']) { HG.ui.do_bsp(s); for (let i = 0; i < 3; i++) { const e = document.querySelector('[data-do^="buyani"]'); e && e.click(); } o.push(s + HG.save.ranch.animals.filter((a) => a.s === s).length); } return o.join(); })); await shot(g, 'es_buy' + (p ? 'p' : ''));
  say('years', await E(() => { HG.save.money = 900000; const R = HG.save.ranch, n = R.animals.length, m = HG.save.money; for (let i = 0; i < 9; i++) HG.ui.do_skip(6); return { from: n, to: R.animals.length, cost: m - HG.save.money, kinds: [...new Set(R.animals.map((a) => a.s))].join(), text: R.log.slice(0, 3).map((e) => e.text) }; }));
  say('swap', await E(() => { HG.ui.do_swapland(0); return [HG.save.ranch.name, HG.save.lands.map((r) => r.name)]; })); await shot(g, 'es_swap' + (p ? 'p' : ''));
  say('sell', await E(() => { HG.ui.do_ranch('office'); HG.ui.do_sellranch(); HG.ui.do_sellranch(); return [HG.save.ranch?.name, HG.save.lands.length]; }));
  say('US herd', await E(() => { const R = HG.save.ranch; return R.name; }));
} else {
  const k = mode.slice(5); await own(k); say(k, await E(() => HG.save.ranch?.name || document.body.innerText.slice(0, 200)));
  say('place', await E((k) => { const U = HG.ui, S = HG.save, out = {}; U.do_plan(); const place = (t, x, z, size) => { for (let r = 0; r < 160; r += 9) for (let a = 0; a < 6.3; a += 0.5) { U.do_ptool(t); if (size) U.pl.it.size = size; U.planPlace(x + Math.cos(a) * r, z + Math.sin(a) * r, 0); U.planPanel(); const n = S.ranch.items.length; U.do_pbuild(); if (S.ranch.items.length > n) return (out[t] = 1); } out[t] = U.pl.err || 'no'; };
    const m = S.ranch, cz = 0; for (const [t, x, z, s] of [['cabin', 40, 150], ['barn', -40, 150], ['parking', 0, 120], ['light', 34, 140], ['light', 10, 130], ['grove', 60, 90, 2], ['cover', -60, 90, 2], ['feeder', 0, 40], ['box', 0, 90], ['timber', 0, 0], ['ford', 0, 0], ['steel', 0, 0]]) place(t, x, z, s); return out; }, k)); await shot(g, 'es_plan_' + k);
  say('ready', await E(() => { HG.save.money = 9e5; HG.ui.do_ranch('office'); HG.ui.do_skip(6); for (const q of ['tours', 'stay', 'lease']) HG.ui.do_guest(q); return [HG.save.ranch.items.every((i) => i.ready <= HG.save.ranch.day), JSON.stringify(HG.save.ranch.guests), [...document.querySelectorAll('.gst button')].map((b) => b.textContent)]; })); await E(() => { const e = document.querySelector('.gst'); e && e.scrollIntoView({ block: 'center' }); }); await shot(g, 'es_guest_' + k + (p ? 'p' : ''));
  await E(() => HG.visitRanch(16)); say('there', await E(() => { step(10); const w = HG.world, c = {}; w.animals.forEach((a) => (c[a.g.species] = (c[a.g.species] || 0) + 1)); return c; })); await shot(g, 'es_view_' + k);
  await E(() => { const l = HG.world.region.landmarks.find((e) => e.type === 'cabin') || HG.world.region.landmarks[0], p = HG.player, a = (l.face || 0) + 0.5; p.pos.set(l.x + Math.sin(a) * 15, 0, l.z + Math.cos(a) * 15); p.pos.y = HG.world.groundAt(p.pos.x, p.pos.z); p.cam.yaw = p.view.yaw = a + Math.PI; step(3); }); await shot(g, 'es_cabin_' + k);
  await E(() => { HG.world.sky.hour = 21.2; const L = HG.world.region.landmarks.find((e) => e.type === 'light'); if (L) { HG.player.pos.set(L.x + 6, 0, L.z + 11); HG.player.pos.y = HG.world.groundAt(L.x + 6, L.z + 11); HG.player.cam.yaw = HG.player.view.yaw = Math.PI + 0.45; } step(4); }); await shot(g, 'es_night_' + k);
  say('ms/frame', await E(() => { const t = performance.now(); for (let i = 0; i < 60; i++) HG.frame(1 / 60); HG.renderer.getContext().finish(); return +((performance.now() - t) / 60).toFixed(1); }));
  say('pay after a hunt', await E(async () => { HG.endHunt(); await HG.travel('texas'); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8 }); step(2400); const m = HG.save.money, d = HG.save.ranch.day; HG.endHunt(); return { got: HG.save.money - m, days: HG.save.ranch.day - d }; }));
}
report(); await b.close();
