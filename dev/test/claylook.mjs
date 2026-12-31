// Pictures of the moments that matter: waiting, target in the air, breaking, missed, paused. node test/claylook.mjs <sport> [w h] [club] [call number] [level]
import { start, RICH, errs, OUT } from './lib.mjs';
import { execFileSync } from 'node:child_process';
const [sport = 'trap', w = 844, h = 390, club = 'dryfork', call = 0, level = 'club', gun = 'club'] = process.argv.slice(2), tag = `clay_${sport}_${club}_${w}_${call}`;
const { b, g } = await start({ w: +w, h: +h, touch: true, save: RICH({}) }), made = [], pic = async (n) => { await g.evaluate(() => HG.frame(1 / 60)); const p = `${OUT}/${tag}_${n}.jpg`; await g.screenshot({ path: p, type: 'jpeg', quality: 85 }); made.push(tag + '_' + n + '.jpg'); };
await g.evaluate(async ([sport, club, call, level, gun]) => { const V = HG.clubs[club]; HG.fix(HG.save); HG.save.sport.taught = { clay: 1 }; await HG.clayGo({ sport, len: HG.clays.SPORTS[sport].lens.at(sport === 'sporting' ? -1 : 0)[0], level, club, hour: V.sky0[1], sky: V.sky0[0], wind: 3, gun, choke: HG.clays.SPORTS[sport].choke, hue: 'orange', mode: 'round', seed: 5 }); const q = HG.sport; q.i = Math.min(+call, q.calls.length - 1); q.goto(q.calls[q.i].st, 1); q.paint(); q.touch = 1; window.run = (s, f) => { const R = HG.renderer, o = R.render; R.render = () => {}; for (let i = 0; i < s * 60; i++) { f?.(); HG.frame(1 / 60); } R.render = o; }; window.track = () => { const c = q.fly.find((e) => !e.out && !e.down); if (!c?.lead) return; const M = c.lead, dx = M.x - q.eye.x, dy = M.y - q.eye.y, dz = M.z - q.eye.z; q.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - q.yaw), Math.cos(Math.atan2(dx, dz) - q.yaw)) * 0.25; q.pitch += (Math.atan2(dy, Math.hypot(dx, dz)) - q.pitch) * 0.25; }; run(1); }, [sport, club, call, level, gun]);
await g.waitForTimeout(400); await pic('1ready');
await g.evaluate(() => { HG.sport.press(); while (HG.sport.phase !== 'live') run(0.02); run(0.35); }); await pic('2out');
await g.evaluate(() => { run(0.45, track); }); await pic('3track');
await g.evaluate(() => { HG.sport.press(); run(0.05); }); await pic('4shot');
await g.evaluate(() => { run(0.2); }); await pic('5break');
await g.evaluate(() => { run(0.75); }); await pic('6after');
execFileSync('node', ['test/sheet.mjs', `${tag}.jpg`, +w > +h ? '2' : '3', ...made]); console.log(errs.slice(0, 4)); await b.close();
