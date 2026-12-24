// Out on the ranch: a named winner is recognized through binoculars, taking an animal puts it in the family records, and the end of a hunt brings reviews.
// node test/named.mjs
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ money: 300000, xp: 90000, ranch: null }), w: 844, h: 390, touch: true });
let bad = 0; const ok = (n, v, x = '') => { v || bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${n}${x ? ` (${x})` : ''}`); };
await g.evaluate(async () => {
  HG.ui.do_layouts('cedarbend', 'modern', '1'); HG.ui.do_laybuy(); HG.ui.do_laybuy(); const R = HG.save.ranch; for (const e of R.items) e.ready = R.day; R.fw = 1; R.guests = { tours: true, stay: true };
  R.animals = []; const mk = (x, a) => (R.animals.push({ id: R.next++, s: 'whitetail', x, b: R.day - 1500, seed: R.next * 991, open: 0, h: 0.93, g: { a, b: 1, c: ['n', 'n'] } }), R.animals[R.animals.length - 1]); const dad = mk('m', 1.2), mom = mk('f', 1.1); dad.nm = 'Old Tom'; dad.rb = [[1, 0, 'male', 'fall', 1]]; for (let i = 0; i < 6; i++) { const k = mk(i % 2 ? 'm' : 'f', 1.1); k.b = R.day - 900; k.dam = mom.id; k.sire = dad.id; }
  HG.settings.killcam = false; await HG.visitRanch(9); HG.hunt.weatherT = 1e9;
});
await g.waitForTimeout(800);
const seen = await g.evaluate(() => {
  const h = HG.hunt, p = HG.player, R = HG.save.ranch, id = R.animals[0].id, a = h.w.animals.find((q) => q.g.rid === id), said = [], t = h.hud.toast; if (!a) return 'the animal is not on the land'; h.hud.toast = function (m, k) { said.push(m); return t.call(this, m, k); };
  let hit = '', why = {}; for (let k = 0; k < 40 && !hit; k++) { const an = (k / 40) * 6.283; p.pos.x = a.pos.x + Math.sin(an) * 60; p.pos.z = a.pos.z + Math.cos(an) * 60; p.pos.y = h.w.terrain.heightAt(p.pos.x, p.pos.z); p.cam.yaw = p.view.yaw = Math.atan2(a.pos.x - p.pos.x, a.pos.z - p.pos.z); p.mode = 'binos'; h.ownT = 0; h.update(0.02); { const vb = h.w.veg.sightBlock(p.pos.x, p.eyeY, p.pos.z, a.pos.x, a.pos.y + 1, a.pos.z), k = [p.mode, vb >= 1 ? 'hidden' : 'clear', a.state, HG.state, h.ownMet ? 'met' : ''].join(); why[k] = (why[k] || 0) + 1; } hit = said.find((m) => /Old Tom/.test(m)) || ''; } return hit || said.join(' | ') || 'nothing said ' + JSON.stringify(why);
});
ok('a named winner is recognized', /Old Tom.*blue ribbon/.test(seen), seen);
const took = await g.evaluate(() => { const h = HG.hunt, R = HG.save.ranch, id = R.animals[0].id, a = h.w.animals.find((q) => q.g.rid === id); a.kill?.() ?? a.die?.(); a.dead = true; h.harvest(a); h.update(0.02); const f = R.fam?.[id]; return [R.animals.some((q) => q.id === id), f && f.out, f && f.nm, f && !!f.rb]; });
ok('a taken animal is kept in the family records', !took[0] && took[1] === 'Taken by you' && took[2] === 'Old Tom' && took[3], JSON.stringify(took));
const end = await g.evaluate(() => { const h = HG.hunt, m = HG.save.money; h.w.time = Math.max(h.w.time, 400); HG.endHunt ? HG.endHunt() : 0; const R = HG.save.ranch, t = document.querySelector('.sheet, .card')?.innerText || ''; return { rev: (R.rev || []).length, t: t.match(/[^\n]*left \w+ star[^\n]*/)?.[0], day: R.day, up: HG.save.money - m, halt: R.halt }; });
ok('a finished hunt brings a review', end.rev > 0 && end.t && !end.halt, JSON.stringify(end));
await g.evaluate(() => { HG.toMenu?.(); }); await g.waitForTimeout(300);
const tree = await g.evaluate(() => { const R = HG.save.ranch, k = R.animals.find((a) => a.sire); HG.ui.do_ranch('herd'); HG.ui.do_family(k.id); return document.querySelector('.tree')?.innerText.replace(/\n+/g, ', '); }); ok('his young still show him', /Old Tom.*Taken by you/.test(tree || ''), tree);
console.log(bad ? `${bad} FAILED` : 'all good'); report(); await b.close();
