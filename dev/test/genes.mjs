// How genes turn into ratings and weights for every kind you can stock. node test/genes.mjs
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({}) });
console.log(await g.evaluate(() => {
  const { STOCK, genome } = HG.r2, out = [], q = (L, p) => L.sort((a, b) => a - b)[Math.floor(L.length * p)];
  for (const s in STOCK) {
    const S = STOCK[s], R = { day: 9000 }, mk = (a, bd, x, age, i) => genome(R, { id: 1, s, x, b: 9000 - age * 365, seed: 7717 * i + 13, g: { a, b: bd, c: ['n', 'n'] } });
    const row = [0.85, 1, 1.15, 1.3, 1.45].map((a) => { const L = []; for (let i = 0; i < 40; i++) L.push(mk(a, 1, 'm', S.mature + 4.6, i).rating); return `${Math.round(q(L, 0.1))}/${Math.round(q(L, 0.5))}/${Math.round(q(L, 0.9))}`; });
    const wt = [0.9, 1, 1.15, 1.3].map((bd) => { const L = []; for (let i = 0; i < 40; i++) L.push(mk(1, bd, 'm', S.mature + 4.6, i).weight); return Math.round(q(L, 0.5)); }), fem = mk(1.2, 1, 'f', 4, 3);
    const byAge = [1.5, 2.5, 3.5, 4.5, 6, 8, 10].map((y) => Math.round(mk(1.1, 1, 'm', y, 5).rating));
    out.push(`${s.padEnd(10)} male rating at genes .85 1 1.15 1.3 1.45: ${row.join('  ')} | weight ${wt.join(' ')} | female rated ${Math.round(fem.rating)} ${fem.scoreText} | by age 1.5 2.5 3.5 4.5 6 8 10: ${byAge.join(' ')}`);
  }
  const t = performance.now(); for (let i = 0; i < 500; i++) genome({ day: 9000 }, { id: 1, s: 'whitetail', x: 'm', b: 7000, seed: i * 99 + 1, g: { a: 1, b: 1, c: ['n', 'n'] } }); out.push('one genome ' + ((performance.now() - t) / 500).toFixed(3) + ' ms'); return out.join('\n');
}));
report(); await b.close();
