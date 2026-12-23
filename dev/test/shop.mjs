// Shop pictures of the safari rifles, menu with the status, trophy room. node test/shop.mjs
import { start, shot, report, RICH } from './lib.mjs';
const { b, g } = await start({ h: 900, w: 1300, touch: false, save: RICH({ region: 'bushveld', xp: 90000, africa: { paid: true }, owned: ['lever3030', 'binos6', 'bolt308', 'r375', 'r416', 'dbl470', 'safari16', 'canbig'], unethical: { n: 1 } }) });
await shot(g, 'h_menu'); await g.evaluate(() => HG.ui.do_shop('weapon')); await g.evaluate(() => { const l = [...document.querySelectorAll('.good-i')].find((e) => /\.375/.test(e.textContent)); l.scrollIntoView(); }); await g.waitForTimeout(400); await g.screenshot({ path: 'test/out/h_shop.jpg', type: 'jpeg' });
await g.evaluate(() => { HG.startHunt({ mission: 'sf_impala', weapon: 'bolt308', hour: 8 }); HG.input.poll = () => {}; step(150); }); await shot(g, 'h_start');
report(); await b.close();
