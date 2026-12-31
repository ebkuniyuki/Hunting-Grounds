// Shoot clays in the real game with a bot that leads the way a person would. node test/clayplay.mjs [sport] [w h] [level] [skill 0-1] [shots of screen every n calls]
import { start, RICH, errs, OUT } from './lib.mjs';
const [sport = 'trap', w = 844, h = 390, level = 'club', skill = '1', pics = '0', len = '0', club = 'dryfork'] = process.argv.slice(2);
const { b, g } = await start({ w: +w, h: +h, touch: true, save: RICH({}) });
await g.evaluate(async ([sport, level, len, club]) => { window.HGR = HG.renderer.render; HG.fix(HG.save); HG.save.sport.taught = { clay: 1 }; await HG.clayGo({ sport, len: +len || HG.clays.SPORTS[sport].lens[0][0], level, club, hour: HG.clubs[club].sky0[1], sky: HG.clubs[club].sky0[0], wind: 2, gun: 'club', choke: HG.clays.SPORTS[sport].choke, hue: 'orange', mode: 'round', seed: 5 }); }, [sport, level, len, club]);
const out = await g.evaluate(async ([skill, pics]) => {
  const q = HG.sport, C = HG.clays, R = HG.renderer, o = R.render, log = []; let n = 0, last = -1, off = null; window.PIC = []; R.render = () => {};
  while (q.phase !== 'end' && n < 60 * 1500) { n++;
    if (q.phase === 'ready' && q.pt > 0.2) q.press();
    if (q.phase === 'live') { const c = q.fly.find((e) => !e.out && !e.down); if (c && q.left > 0 && c.lead) { if (c.err === undefined) { c.err = (Math.random() - 0.5) * 2 * (1 - skill) * 0.07; c.when = 0.55 + Math.random() * 0.25 + (c.n ? 0.25 : 0); } const M = c.lead, dx = M.x - q.eye.x, dy = M.y - q.eye.y, dz = M.z - q.eye.z, ty = Math.atan2(dx, dz) + c.err, tp = Math.atan2(dy, Math.hypot(dx, dz)), k = 0.25; q.yaw += Math.atan2(Math.sin(ty - q.yaw), Math.cos(ty - q.yaw)) * k; q.pitch += (tp - q.pitch) * k; if (c.t > c.when && Math.abs(ty - q.yaw) + Math.abs(tp - q.pitch) < 0.012) q.press(); } }
    HG.frame(1 / 60);
  } R.render = o; HG.frame(1 / 60); return { phase: q.phase, got: q.marks.filter((m) => m.h).length, of: q.of, shots: q.shots, ways: q.ways, secs: Math.round(n / 60), marks: q.marks.map((m) => (m.h ? 'x' : 'o')).join('') };
}, [+skill, +pics]);
console.log(sport, level, JSON.stringify(out)); await g.waitForTimeout(900); await g.evaluate(() => HG.frame(1 / 60)); await g.screenshot({ path: `${OUT}/clay_${sport}_card.jpg`, type: 'jpeg', quality: 80 }); console.log(errs.slice(0, 5)); await b.close();
