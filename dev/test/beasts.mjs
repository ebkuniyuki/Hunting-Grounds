// Pictures of species. node test/beasts.mjs <tag> sp[:sex[:angle[:pose]]] ...   pose: run, graze, walk, bed
import { start, report, RICH } from './lib.mjs';
const [tag, ...L] = process.argv.slice(2), { b, g } = await start({ w: +process.env.W || 700, h: +process.env.H || 440, touch: false, save: RICH({ region: 'bushveld', africa: { paid: true } }) });
await g.evaluate(() => document.head.insertAdjacentHTML('beforeend', '<style>#ui,.sheet,nav,main{display:none!important}</style>'));
for (const q of L) { const [sp, sex = 'm', ang = '1.35', pose = ''] = q.split(':');
  const info = await g.evaluate(([sp, sex, ang, pose]) => {
    let best = 1, bs = -1; for (let i = 1; i < 60; i++) { HG.showcase({ species: sp, seed: i, sex }); const s = HG.show.g; const v = s.rating - (s.rare ? 99 : 0); if (v > bs) (bs = v), (best = i); }
    HG.showcase({ species: sp, seed: best, sex }); const S = HG.show, P = { speed: 0, alert: 0.4, look: 0 }; if (pose === 'run') P.speed = 11; if (pose === 'walk') P.speed = 1.2; if (pose === 'graze') P.graze = 1; if (pose === 'bed') P.bed = 1; if (pose === 'fly') P.fly = 1; const A = S.animate.bind(S);
    for (let i = 0; i < 60; i++) A(0.05, P); S.animate = () => {}; HG.showT = (+ang - 0.7) / 0.22; HG.frame(0); const gm = S.mesh.geometry; return { score: S.g.scoreText, lb: Math.round(S.g.weight), age: S.g.age, size: +S.scale.toFixed(2), tris: (gm.index ? gm.index.count : gm.attributes.position.count) / 3 };
  }, [sp, sex, ang, pose]); console.log(q, JSON.stringify(info));
  await g.screenshot({ path: `test/out/b_${tag}_${q.replace(/:/g, '-')}.jpg`, type: 'jpeg', quality: 84 }); }
report(); await b.close();
