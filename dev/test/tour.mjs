// Every major screen of the game, one after the other. Used by polish.mjs, and by itself to take pictures:
//   node test/tour.mjs [w h] [part of a name]   -> test/out/tour/<w>_<name>.jpg and one sheet per 12 screens
import { start, RICH, errs } from './lib.mjs';
import { mkdirSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const ui = (s) => `(()=>{const [f,...a]=${JSON.stringify(s)}.split(':');HG.ui['do_'+f](...a)})()`;
// [name, how to open it]. Text opens a menu the way a button does; a function runs in the page.
export const MENUS = [
  ['home', 'menu'], ['maps', 'where'], ['trip', 'travel:bushveld'], ['board', 'board'], ['prepare', 'prep'], ['free', 'free'], ['photo', 'photo'], ['album', 'album'],
  ['work', 'work'], ['work_jobs', 'work:jobs'], ['work_study', 'work:study'], ['daily', 'daily'],
  ...['feat', 'bundle', 'weapon', 'optic', 'muzzle', 'stock', 'ammo', 'call', 'field', 'camp', 'drone', 'cloth', 'shoes', 'extra', 'cars', 'locker', 'prem'].map((k) => ['shop_' + k, 'shop:' + k]),
  ['item', 'item:tripod'], ['item_gun', 'item:bolt308'], ['bundle', () => { HG.ui.do_shop('bundle'); const b = document.querySelector('[data-do^="bundle:"]'); HG.ui.do_bundle(b.dataset.do.split(':')[1]); }], ['compare', () => { HG.ui.do_cmp?.('bolt308'); HG.ui.do_cmp?.('lever3030'); HG.ui.do_compare(); }],
  ['wear', 'wear'], ['outfits', 'outfits'], ['garage', 'garage'], ['journal', 'journal'], ['guide', 'guide:whitetail'], ['sounds', 'ears'], ['blood', 'bloods'], ['finds', 'finds'], ['record', 'record'], ['known', 'known'],
  ['saves', 'saves'], ['settings', 'settings'], ['hud', 'hud'], ['about', 'about'], ['sport', 'sport'], ['sport_kind', 'sportd:skeet'], ['sport_field', 'sportd:pheasant'], ['sport_hogs', 'sportd:hogs'], ['sport_kennel', 'sportdog'], ['sport_ladder', 'sportladder'], ['sport_meet', 'sportmeet'], ['sport_record', 'sportrec'], ['sport_controls', 'clayset'], ['lodge', 'lodge'], ['lodge_all', 'lodgeall'], ['lodge_deco', 'lodgedeco'],
];
export const RANCH = [...['office', 'land', 'herd', 'breed', 'buy', 'guests', 'crew', 'work', 'cams', 'books', 'goals'].map((k) => ['ranch_' + k, 'ranch:' + k]), ['ranch_plan', 'plan'], ['ranch_shows', 'shows'], ['ranch_animal', () => HG.ui.do_look(HG.save.ranch.animals[0].id)], ['ranch_family', () => HG.ui.do_family(HG.save.ranch.animals[0].id)], ['ranch_buy', 'layouts:cedarbend:modern:1']];
export const HUNT = [
  ['hunt', () => { HG.ui.name === 'menu' || HG.ui.do_menu?.(); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8 }); HG.input.poll = () => {}; step(40); }], ['hunt_map', 'map'], ['hunt_pause', 'pause'],
  ['hunt_aim', () => { HG.ui.do_resume(); HG.player.setMode('aim'); step(6); }], ['hunt_glass', () => { HG.player.setMode('binos'); step(6); }],
  ['hunt_near', () => { HG.player.setMode('walk'); const a = HG.world.herds[0].members[0]; HG.player.spawn(a.pos.x + 60, a.pos.z + 10, 0); step(20); }],
  ['hunt_drive', () => { const c = HG.hunt.car, p = HG.player; if (c) { p.pos.set(c.pos.x + 1.6, c.pos.y, c.pos.z); step(4); HG.hunt.use(); step(40); } }],
];
export async function ready(w, h) {
  const { b, g } = await start({ w, h, touch: w < 1000, save: RICH({ money: 412350, xp: 90000, ranch: null, journal: [] }) });
  await g.evaluate(() => { window.confirm = () => true; });
  return { b, g };
}
export const makeRanch = (g) => g.evaluate(() => { HG.ui.do_layouts('cedarbend', 'modern', '1'); HG.ui.do_laybuy(); HG.ui.do_laybuy(); const R = HG.save.ranch, r2 = HG.r2; if (!R) return 'no ranch'; for (const e of R.items) e.ready = Math.min(e.ready, R.day); HG.ui.do_ranch('crew'); HG.ui.do_hire('hand', 0); for (let i = 0; i < 14; i++) r2.tick(R); R.guests = { tours: true, stay: true }; for (let i = 0; i < 4; i++) r2.tick(R); return R.animals.length; });
export async function open(g, how) {
  const r = await g.evaluate(typeof how === 'string' ? `try{${ui(how)};''}catch(e){String(e.message)}` : `try{(${how})();''}catch(e){String(e.message)}`);
  await g.waitForTimeout(220); await g.evaluate(() => { for (let i = 0; i < 3; i++) try { HG.frame(0.03); } catch (e) { return String(e.message); } }); return r;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [w, h] = [+process.argv[2] || 844, +process.argv[3] || 390], only = process.argv[4] || '', parts = { menus: MENUS, ranch: RANCH, hunt: HUNT }, out = process.env.TOUR_OUT || 'test/out/tour'; mkdirSync(out, { recursive: true });
  await Promise.all(Object.entries(parts).filter(([k, L]) => !only || k === only || L.some(([n]) => n.includes(only))).map(async ([k, L]) => {
    const { b, g } = await ready(w, h), made = []; if (k === 'ranch') console.log('ranch animals', await makeRanch(g));
    for (const [n, how] of L) { if (only && k !== only && !n.includes(only) && k !== 'hunt') continue; const e = await open(g, how), name = await g.evaluate(() => HG.ui.name); if (e) console.log('FAIL', n, e); await g.screenshot({ path: `${out}/${w}_${n}.jpg`, type: 'jpeg', quality: 80 }); made.push(`${out}/${w}_${n}.jpg`.replace('test/out/', '')); if (!e && !name) console.log('?', n); }
    await b.close(); for (let i = 0; i < made.length; i += 12) execFileSync('node', ['test/sheet.mjs', `${out.replace('test/out/', '')}/${w}_sheet_${k}${i / 12}.jpg`, w > h ? '3' : '6', ...made.slice(i, i + 12)]);
  }));
  console.log(errs.slice(0, 6).join('\n') || 'no page errors');
}
