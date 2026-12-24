// The year on one map: a picture of each season. node test/season.mjs look <region> [w h]   |  rules
import { start, shot, report, RICH } from './lib.mjs'; import { execFileSync } from 'node:child_process';
const [, , mode = 'rules', k = 'texas', w = 960, h = 540] = process.argv, trips = { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 }, f = [];
const { b, g } = await start({ save: RICH({ region: k, seenHelp: true, africa: { paid: true, trips } }), w: +w, h: +h, touch: true });
if (mode === 'sky') {
  for (const [p, hr, wx, dt] of [[0, 6.3, 'mist'], [1, 7.4, 'mist'], [0, 9.1, 'mist'], [1, 10, 'drizzle'], [3, 9, 'snow'], [1, 16, 'snow'], [2, 22, 'snow'], [0, 6.6, 'fog']]) {
    const o = await g.evaluate(([p, hr, wx]) => { HG.hunt && HG.endHunt(); HG.ui.close(); HG.seaPick = p; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: hr, weather: wx }); HG.hunt.weatherT = 1e9; const T = HG.world.terrain, P = HG.player; let best = null, bs = 1e9; for (let i = 0; i < 4000; i++) { const x = (Math.random() - 0.5) * 2 * T.bound * 0.9, z = (Math.random() - 0.5) * 2 * T.bound * 0.9, d = T.waterDepth(x, z); if (d > 0) continue; const c = Math.abs((T.ponds?.[0] ? Math.hypot(x - T.ponds[0].x, z - T.ponds[0].z) - T.ponds[0].r : T.creekDist(x, z)) - 30); c < bs && ((bs = c), (best = [x, z])); } P.pos.x = best[0]; P.pos.z = best[1]; P.pos.y = T.heightAt(...best); const q = T.ponds?.[0]; q && (P.cam.yaw = P.view.yaw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z)); P.cam.pitch = 0.05; P.cam.dist = 6; for (let i = 0; i < 160; i++) HG.frame(0.05); return [HG.world.sky.weatherId, HG.world.sky.hour.toFixed(2), HG.world.mistA?.toFixed(2), HG.world.renderer?.info?.render?.calls]; }, [p, hr, wx]); console.log(p, wx, ...o);
    const n = `sk_${k}_${f.length}`; await shot(g, n); f.push(n + '.jpg');
  }
  execFileSync('node', ['test/sheet.mjs', `sky_${k}.jpg`, '3', ...f]);
}
if (mode === 'coat') {
  for (const [sp, p] of [['whitetail', 0], ['whitetail', 6], ['whitetail', 3], ['elk', 0], ['elk', 6], ['elk', 3], ['muley', 1], ['muley', 6], ['muley', 3]]) {
    await g.evaluate(([sp, p]) => { HG.hunt && HG.endHunt(); HG.ui.close(); HG.seaPick = p; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 9.5, weather: 'clear' }); HG.hunt.weatherT = 1e9; const P = HG.player, G = HG.dev?.genome; P.pos.x -= 45; P.pos.z -= 30; const x = P.pos.x - 5, z = P.pos.z + 1, H = HG.hunt.addHerd(sp, x, z, [HG.gene(sp, 4242, { sex: 'm', age: 5.5 })]), a = H.members[0]; a.pos.set(x, HG.world.terrain.heightAt(x, z), z); a.susp = 0; a.update = () => {}; a.yaw = 0; a.body.group.position.copy(a.pos); a.body.group.rotation.y = 0.5; P.cam.yaw = P.view.yaw = Math.atan2(x - P.pos.x, z - P.pos.z); P.cam.pitch = 0.08; P.cam.dist = 1.6; P.body.group.visible = false; for (let i = 0; i < 12; i++) HG.frame(0.05); a.body.group.position.copy(a.pos); P.body.group.visible = false; HG.frame(0.001); }, [sp, p]);
    const n = `co_${sp}_${p}`; await shot(g, n); f.push(n + '.jpg');
  }
  execFileSync('node', ['test/sheet.mjs', `coat_${k}.jpg`, '3', ...f]);
}
if (mode === 'look') {
  for (let p = 0; p < 8; p++) {
    const o = await g.evaluate((p) => { HG.hunt && HG.endHunt(); HG.ui.close(); HG.seaPick = p; HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8.6, weather: 'clear' }); HG.input.poll = () => {}; const P = HG.player; P.cam.yaw = P.view.yaw = 1.4; P.cam.pitch = 0.04; P.cam.dist = 6; for (let i = 0; i < 24; i++) HG.frame(0.05); return HG.hunt.w.sky.weatherId; }, p);
    const n = `se_${k}_${p}`; await shot(g, n); f.push(n + '.jpg');
  }
  execFileSync('node', ['test/sheet.mjs', `season_${k}.jpg`, '3', ...f]);
}
report(); await b.close();
