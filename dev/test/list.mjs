import { start, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH() });
console.log(await g.evaluate(() => { const T = HG.gear; return JSON.stringify(Object.entries(T).map(([k, e]) => [k, e.slot, e.name, e.price, e.level, e.power, e.kind, e.cal, e.mag, e.zoom, e.weight, (e.fits || []).join('/')].filter((x) => x !== undefined && x !== '').join(' | ')), null, 1); })); await b.close();
