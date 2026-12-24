// What the ranch has, counted from the running game. node test/facts.mjs
import { start, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH() });
console.log(await g.evaluate(() => {
  const r = HG.r2, B = r.BUILDS, c = {};
  for (const k in B) (c[B[k].cat] ||= []).push(B[k].name);
  return [
    Object.values(r.PLOTS).map((p) => p.name + ' $' + p.price + ' level ' + p.level).join('; '),
    Object.keys(B).length + ' things to build',
    ...Object.entries(c).map(([k, v]) => k + ': ' + v.join(', ')),
    Object.values(r.LAYOUTS).map((l) => l.name).join(', '),
    'animals to stock ' + Object.keys(r.STOCK).length,
    'staff ' + Object.values(r.ROLES).map((q) => q.name + ' $' + q.wage).join(', '),
    'kinds of jobs ' + Object.keys(r.CHORE).length + ', goals ' + r.MARKS.length,
  ].join('\n');
}));
await b.close();
