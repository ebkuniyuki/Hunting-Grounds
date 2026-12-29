// The model workshop: animals on real ground in real light, always the same views, with their cost.
//   node test/workshop.mjs <name> [species,...] [views]     pictures go to test/out/ws_<name>_<species>_<view>.jpg
//   HG_PAGE=<other index.html> node test/workshop.mjs old   the same pictures from another build, to compare
import { start, shot, report, RICH } from './lib.mjs';
const [, , name = 'now', list = 'whitetail', only = ''] = process.argv, { b, g } = await start({ save: RICH({}), w: 900, h: 620, touch: false });
const VIEWS = { side: [1.571, 0.12, 2.9, 0.8, 38], front: [0.62, 0.1, 2.9, 0.85, 38], rear: [2.6, 0.18, 2.9, 0.8, 38], head: [0.95, 0.05, 1.25, 1.27, 32], scope: [1.35, 0.02, 90, 0.85, 1.7], far: [1.571, 0.05, 45, 0.8, 9] };
for (const s of list.split(',')) {
  const info = await g.evaluate((s) => {
    window.L = []; const own = Object.hasOwn(HG, 'shotOf') ? HG.shotOf : null; HG.shotOf = (k, make) => { L.push(make()); return ''; }; HG.r2.showAni(s); own ? (HG.shotOf = own) : delete HG.shotOf;
    document.querySelectorAll('body>*:not(canvas):not(script):not(style)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden'; }); HG.showcase(null); const w = HG.world; w.animals.forEach((a) => (a.body.group.visible = false));
    return L.map((o) => { let t = 0, v = 0; o.traverse((m) => { if (m.geometry) { t += m.geometry.index ? m.geometry.index.count / 3 : 0; v += m.geometry.attributes.position.count; } }); return `${t | 0} triangles, ${v} points`; }).slice(0, 3); }, s);
  console.log(s, info.join(' | '));
  for (const [v, a] of Object.entries(VIEWS)) if (!only || only.split(',').includes(v)) {
    const url = await g.evaluate(([a, s]) => { const w = HG.world, T = w.terrain, [x, z] = HG.showAt, o = L[0], r = HG.renderer, c = w.camera, k = o.scale.x / 0.95; w.scene.add(o); o.position.set(x, T.heightAt(x, z), z); o.rotation.set(0, 0, 0); HG.frame(0.016);
      if (!window.hid) { window.hid = 1; } const [az, el, d, y, fov] = a; c.clearViewOffset(); c.fov = fov; const K = d > 20 ? 1 : k, hz = d < 2 ? 0.95 * o.scale.x : 0.1; c.position.set(x + Math.sin(az) * d * K, o.position.y + y * k + Math.sin(el) * d * K, z + hz + Math.cos(az) * d * K); if (d > 20) c.position.y = Math.max(c.position.y, T.heightAt(c.position.x, c.position.z) + 1.5); c.lookAt(x, o.position.y + y * k, z + hz); c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); c.updateMatrixWorld();
      window.FLESH?.near?.(o, c); w.sky?.follow?.(c); r.render(w.scene, c); return r.domElement.toDataURL('image/jpeg', 0.88); }, [a, s]);
    (await import('node:fs')).writeFileSync(`test/out/ws_${name}_${s}_${v}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await g.evaluate(() => L.forEach((o) => o.removeFromParent()));
}
report(); await b.close();
