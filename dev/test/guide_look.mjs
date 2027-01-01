// Is the animal in the field guide hidden by grass, and do the prices on the hunt list line up? node test/guide_look.mjs [w h]
// Hidden = the share of the animal's own pixels that change by a lot when the grass is drawn, worst of 12 camera angles. Its shadow does not count.
import { start, RICH, shot, report, errs } from './lib.mjs';
const [w, h] = [+process.argv[2] || 844, +process.argv[3] || 390], { b, g } = await start({ w, h, save: RICH({ africa: { paid: true, trips: { bushveld: 1, savanna: 1 } } }) }), E = (f, a) => g.evaluate(f, a); let bad = 0;
const say = (ok, t) => { bad += !ok; console.log(ok ? 'ok  ' : 'FAIL', t); };
for (const [map, kinds] of [['texas', ['whitetail', 'rabbit']], ['bushveld', ['painted', 'duiker', 'impala', 'kudu', 'buffalo']]]) {
  await E(async (m) => { HG.world.regionKey === m || (await HG.travel(m)); }, map);
  for (const sp of kinds) {
    const r = await E((sp) => {
      if (!HG.world.region.species.includes(sp)) return null; HG.ui.do_guide(sp); const G = HG.renderer.getContext(), W = G.drawingBufferWidth, H = G.drawingBufferHeight, grass = HG.world.veg.grass, out = [];
      const take = () => { HG.renderer.render(HG.world.scene, HG.world.camera); const p = new Uint8Array(W * H * 4); G.readPixels(0, 0, W, H, G.RGBA, G.UNSIGNED_BYTE, p); return p; }, far = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      for (let k = 0; k < 12; k++) { HG.showT = (k * Math.PI * 2) / 12 / 0.22; HG.frame(0.05); HG.frame(0.05); const it = HG.show.group; it.traverse((o) => { o.castShadow = false; }); grass.visible = true; const all = take(); grass.visible = false; const bare = take(); it.visible = false; const none = take(); it.visible = grass.visible = true; let n = 0, hid = 0; for (let i = 0; i < all.length; i += 4) if (far(bare, none, i) > 45) { n++; far(all, bare, i) > 45 && hid++; } out.push(n < 200 ? null : hid / n); }
      return out;
    }, sp);
    if (!r) { say(false, `${sp} is not on ${map}`); continue; } const got = r.filter((v) => v != null), worst = Math.max(...got), mean = got.reduce((a, v) => a + v, 0) / got.length;
    say(got.length === 12 && worst < 0.25, `${sp}: grass hides ${(mean * 100).toFixed(0)}% on average, ${(worst * 100).toFixed(0)}% at worst, ${got.length} of 12 angles seen`);
  }
}
await E(() => { HG.showT = 0; HG.ui.do_guide('painted'); }); await shot(g, `gl_${w}_guide`);
const q = await E(() => { HG.ui.do_board(); return [...document.querySelectorAll('.mis')].map((e) => { const rg = document.createRange(), R = (s) => { rg.selectNodeContents(e.querySelector(s)); return Math.round(rg.getBoundingClientRect().right); }, m = e.getBoundingClientRect(); return { lock: e.classList.contains('lock'), pay: R('.pay'), lv: R('.lv'), edge: Math.round(m.right), top: Math.round(m.top), bottom: Math.round(m.bottom) }; }); });
const off = q.filter((m) => Math.abs(m.pay - m.lv) > 2 || Math.abs(m.pay - q[0].pay) > 2), gap = q.slice(1).filter((m, i) => m.top - q[i].bottom > 1);
say(q.some((m) => m.lock) && q.some((m) => !m.lock) && !off.length, `${q.length} hunts, ${q.filter((m) => m.lock).length} locked: ${off.length} prices out of line`); say(!gap.length, `${gap.length} loose gaps between hunts`); await shot(g, `gl_${w}_board`);
console.log(bad ? bad + ' to fix' : 'all good'); report(); await b.close(); process.exit(bad || errs.length ? 1 : 0);
