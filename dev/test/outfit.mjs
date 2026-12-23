// Wardrobe, garage and field gear through the real buttons, then on a hunt. node test/outfit.mjs w h touch tag
import { start, shot, report, RICH } from './lib.mjs';
const [w, h, t, tag] = process.argv.slice(2), { b, g } = await start({ save: RICH({ owned: ['lever3030', 'binos6', 'grunt', 'bolt308', 'range1', 'camo1', 'boots', 'pack'], money: 60000 }), w: +w || 1280, h: +h || 720, touch: t === '1' });
const E = (f, a) => g.evaluate(f, a), say = (...a) => console.log(...a), S = (n) => shot(g, `of_${tag}${n}`), click = async (s) => { await g.click(s, { timeout: 4000 }); await E(() => HG.frame(0.05)); };
await E(() => HG.ui.do_shop('field')); await S('field');
say('tabs', await E(() => [...document.querySelectorAll('.depts button')].map((e) => e.textContent)));
await click('[data-do="shop:cloth"]'); await click('[data-do="wear"]'); await E(() => { for (let i = 0; i < 20; i++) HG.frame(0.05); }); await S('w0');
say('carried over', await E(() => document.querySelector('.wsum').innerText));
const buy = async (slot, k) => { await click(`[data-do="wear:${slot}"]`); await click(`[data-do="buywear:${k}"]`); };
await buy('top', 't_scent'); await buy('bottom', 'b_scent'); await buy('hat', 'h_boonie'); await click('[data-do="buyprint:timber"]'); await buy('face', 'f_mask'); await buy('hands', 'g_shoot'); await buy('boots', 's_rubber'); await buy('eyes', 'e_shoot'); await buy('vest', 'v_ammo'); await S('w1');
say('full outfit', await E(() => document.querySelector('.wsum').innerText + ' $' + HG.save.money));
await click('[data-do="wear:top"]'); await buy('top', 't_short'); await buy('bottom', 'b_short'); await click('[data-do="dye:navy"]'); await buy('hat', 'h_mesh'); await buy('boots', 's_trail'); await click('[data-do="puton:s_trail"]').catch(() => 0); await S('w2');
await E(() => HG.ui.do_puton('t_scent')); await E(() => HG.ui.do_puton('b_scent')); await E(() => HG.ui.do_puton('h_boonie'));
await E(() => HG.ui.do_shop('field')); for (const k of ['bipod', 'tripod', 'scentkit', 'trailcam']) { await click(`.btn[data-do="item:${k}"]`); await click(`[data-do="buyit:${k}"]`); await E((k) => HG.save.owned.includes(k) || HG.save[k] || console.warn('not bought ' + k), k); await click('[data-do=backshop]'); }
await E(() => HG.ui.do_shop('garage')); await click('[data-do="garage"]'); for (const k of ['atv', 'utv2', 'truck', 'safari']) { await click(`[data-do="garage:${k}"]`); if (k !== 'safari') { await click(`[data-do="buycar:${k}"]`); await click('[data-do="carup:lamps"]').catch((e) => say('no lamps ' + k)); } await click('[data-do="carpaint:1"]').catch(() => 0); await S('v_' + k); }
await click('[data-do="garage:atv"]'); await click('[data-do="usecar:atv"]'); say('money', await E(() => HG.save.money + ' ' + JSON.stringify(HG.save.garage)));
for (const k of ['utv', 'atv', 'utv2', 'truck']) {
  say(k, await E((k) => { HG.save.garage.use = k; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8, weather: 'clear' }); step(4); const H = HG.hunt, p = H.p, c = H.car; const r = { res: H.reserve, mod: Object.fromEntries(Object.entries(p.mod).map(([a, b]) => [a, +(+b).toFixed(2)])) }; p.board(c); HG.input.poll = () => { HG.input.mx = 0; HG.input.my = 1; }; let m = 0; const x = c.pos.clone(); for (let i = 0; i < 120; i++) { step(1); m = Math.max(m, c.v); } HG.frame(.02); r.top = +m.toFixed(1); r.went = Math.round(x.distanceTo(c.pos)); r.noise = Math.round(p.noise); return k === 'utv' ? r : { top: r.top, went: r.went, noise: r.noise }; }, k)); await S('d_' + k);
  if (k === 'truck') { say('cam', await E(() => { delete HG.input.poll; const p = HG.player; HG.hunt.p.unboard(); step(10); HG.pause(); HG.ui.do_map(); HG.ui.do_camset(); return [HG.save.cams.length, HG.hunt.camNote || '']; })); await S('cam'); }
  await E(() => { delete HG.input.poll; HG.endHunt(); });
}
say('cam pics', await E(() => { const o = []; for (let i = 0; i < 5; i++) { HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8 }); step(2); o.push(HG.save.cams[0].pics.map((p) => p.n + p.h).join('|')); if (i === 4) { HG.pause(); HG.ui.do_map(); HG.frame(.02); } else HG.endHunt(); } return o; })); await S('campics');
say('reload', await E(() => { HG.endHunt(); HG.persist(); const s = JSON.parse(localStorage.hg_save_1); return [Object.keys(s.wear), s.cams.length, s.garage.use]; }));
report(); await b.close();
