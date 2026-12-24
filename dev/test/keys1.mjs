// The way a player reaches the new things: real key, pause menu, guide in a hunt, records, small phone. node test/keys1.mjs [w h]
import { start, shot, report, RICH } from './lib.mjs';
const [w = '1280', h = '720'] = process.argv.slice(2), { b, g } = await start({ w: +w, h: +h, touch: +w < 1000, save: RICH({ xp: 400000, region: 'texas', africa: { paid: true, trips: { savanna: 1 } } }) }), E = (f, a) => g.evaluate(f, a), log = (n, v) => console.log(n.padEnd(20), typeof v === 'string' ? v : JSON.stringify(v));
await E(async () => { HG.settings.killcam = false; await HG.travel('savanna'); HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 6.5, weather: 'clear' }); for (let i = 0; i < 3000 && !HG.hunt.ask; i++) step(1, 0.1); HG.frame(0.3); });
if (+w > 1000) await g.keyboard.press('KeyL'); else { const r = await E(() => { const r = document.querySelector('#ear').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await g.touchscreen.tap(...r); }
await g.waitForTimeout(400); log('opens', await E(() => [HG.state, HG.ui.name, HG.hunt.ask?.k])); await shot(g, `ky_ask${w}`);
log('fits', await E(() => { const b = document.querySelector('.sheet .body'); return [b.scrollHeight, b.clientHeight, [...document.querySelectorAll('.hears .btn')].map((e) => Math.round(e.getBoundingClientRect().bottom)), innerHeight]; }));
await E(() => HG.ui.do_earpick(HG.hunt.ask.k)); await shot(g, `ky_ok${w}`); log('back', await E(() => { document.querySelector('[data-do="resume"].btn').click(); step(10, 0.1); return [HG.state, HG.ui.name, HG.hunt.ask, HG.hunt.heard.length]; }));
await g.keyboard.press('Escape'); await g.waitForTimeout(200); await E(() => HG.state === 'hunt' && (HG.pause(), HG.ui.do_pause())); await shot(g, `ky_pause${w}`);
log('guide in a hunt', await E(() => { const out = []; for (const k of ['guide', 'ears', 'bloods', 'finds', 'guide']) { document.querySelector(`[data-do="${k}"]`).click(); out.push(`${k}:${HG.ui.name}:${!!HG.show}`); } document.querySelector('header .x').click(); out.push(HG.ui.name); document.querySelector('[data-do="resume"]').click(); step(5); out.push(HG.state); return out; }));
log('record', await E(() => { HG.endHunt(); HG.ui.do_record(); return document.querySelector('.sheet').innerText.split('\n').filter((t) => /trail|sounds|pages|of 3|of 2/i.test(t)); }));
await E(() => HG.ui.do_menu()); for (const k of ['ears', 'bloods', 'finds']) { await E((k) => HG.ui['do_' + k](), k); await g.waitForTimeout(150); await shot(g, `ky_${k}${w}`); }
report(); await b.close();
