// The ranch animals up close: node test/exo.mjs [species,...]
import { start, report, RICH } from './lib.mjs';
import { writeFileSync } from 'fs';
const list = (process.argv[2] || 'fallow,aoudad,nilgai,cattle').split(','), { b, g } = await start({ save: RICH({ money: 9000 }), w: 844, h: 390 });
for (const s of list) { const L = await g.evaluate((s) => HG.r2.showAni(s), s); L.forEach((d, i) => writeFileSync(`test/out/exo_${s}_${i}.png`, Buffer.from(d.split(',')[1], 'base64'))); }
report(); await b.close();
