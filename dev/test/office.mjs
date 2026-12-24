// The ranch office: node test/office.mjs shots [w h plot layout] | tap [plot layout]
import { start, shot, report, RICH } from './lib.mjs';
const [what = 'shots', w = '844', h = '390', plot = 'cedarbend', lay = 'modern'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 400000, xp: 90000, ranch: null }), w: +w, h: +h, touch: +w < 1000 });
const go = (s) => g.evaluate((s) => { const [f, ...a] = s.split(':'); HG.ui['do_' + f](...a); }, s);
await go(`layouts:${plot}:${lay}:1`); await go('laybuy'); await go('laybuy'); await g.waitForTimeout(200);
if (process.env.EARLY) { for (const t of ['office', 'crew']) { await go('ranch:' + t); await g.waitForTimeout(500); await shot(g, `of_early_${t}_${w}`); } }
console.log(await g.evaluate(() => {
  const R = HG.save.ranch, r2 = HG.r2; for (const e of R.items) e.ready = Math.min(e.ready, R.day);
  HG.ui.do_ranch('crew'); HG.ui.do_hire('hand', 0); HG.ui.do_hire('fix', 0);
  for (let i = 0; i < 14; i++) r2.tick(R);
  R.guests = { tours: true, stay: true }; for (let i = 0; i < 4; i++) { r2.tick(R); const p = 0; }
  const c = R.items.find((e) => r2.BUILDS[e.t].cam); if (c) r2.camPull(R, c);
  const f = R.items.filter((e) => r2.BUILDS[e.t].feed); if (f[0]) f[0].fill = 0.12; if (f[1]) f[1].w = 0.4; r2.advise(R);
  return `${R.name}: ${R.animals.length} animals, day ${R.day}, tips ${R.tips.filter((t) => !t.st).map((t) => t.k)}, jobs done ${R.jobs.filter((j) => j.done).length}, pictures ${R.items.reduce((n, e) => n + (e.sh || []).length, 0)}, rating ${JSON.stringify(r2.rate(R))}, goals ${Object.keys(R.goals || {})}, money ${HG.save.money}`;
}));
const TABS = ['office', 'land', 'herd', 'breed', 'buy', 'guests', 'crew', 'work', 'cams', 'books', 'goals'];
if (what === 'shots') {
  for (const t of TABS) { await go('ranch:' + t); await g.waitForTimeout(t === 'cams' || t === 'crew' ? 900 : 350); await shot(g, `of_${t}_${w}`); }
  await go('ranch:land'); await g.waitForTimeout(200);
  await g.evaluate(() => { const c = document.querySelector('#rmap'), R = HG.save.ranch, e = R.items.find((q) => HG.r2.BUILDS[q.t].feed), r = c.getBoundingClientRect(), k = Math.min(r.width, r.height) / HG.r2.PLOTS[R.plot].size; c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2 + e.x * k, clientY: r.top + r.height / 2 + e.z * k })); });
  await g.waitForTimeout(200); await shot(g, `of_landsel_${w}`);
  const wide = await g.evaluate((T) => T.map((t) => { HG.ui.do_ranch(t); const b = document.querySelector('.rb'); return b.scrollWidth > b.clientWidth + 2 ? `${t} is ${b.scrollWidth - b.clientWidth}px too wide` : ''; }).filter(Boolean), TABS);
  console.log('too wide:', wide.join('; ') || 'none');
}
if (what === 'tap') {
  // Press every button on every tab, each on a fresh copy of the same save
  const out = await g.evaluate(async (T) => {
    const keep = JSON.stringify(HG.save), errs = [], count = {}, nap = () => new Promise((r) => setTimeout(r, 0)); let dead = [];
    for (const t of T) { HG.ui.do_ranch(t); const L = [...new Set([...document.querySelectorAll('.rb [data-do]')].map((e) => (e.disabled ? '' : e.dataset.do)))].filter((d) => d && !/^(visit|visitat|walk|sellranch|lodge|swapland)/.test(d)); count[t] = L.length;
      for (const d of L) { const s = JSON.parse(keep); for (const k in HG.save) delete HG.save[k]; Object.assign(HG.save, s); const [f, ...a] = d.split(':'); try { HG.ui.do_ranch(t); const h0 = HG.ui.el.innerHTML, s0 = JSON.stringify(HG.save); if (!HG.ui['do_' + f]) { errs.push(`${t} ${d}: no such action`); continue; } HG.ui['do_' + f](...a); HG.ui['do_' + f](...a); if (HG.ui.el.innerHTML === h0 && JSON.stringify(HG.save) === s0) dead.push(`${t} ${d}`); if (HG.save.money < 0 || !Number.isFinite(HG.save.money)) errs.push(`${t} ${d}: money ${HG.save.money}`); if (/undefined|NaN|\[object/.test(HG.ui.el.textContent)) errs.push(`${t} ${d}: bad text ${HG.ui.el.textContent.match(/.{30}(undefined|NaN|\[object).{20}/)?.[0]}`); } catch (e) { errs.push(`${t} ${d}: ${String(e.stack).split('\n').slice(0, 2).join(' ')}`); } }
      await nap(); }
    return { errs, count, dead };
  }, TABS);
  console.log(JSON.stringify(out.count)); console.log('errors:', out.errs.length ? out.errs.slice(0, 25).join('\n') : 'none'); console.log('did nothing twice:', out.dead.slice(0, 30).join('; ') || 'none');
}
report(); await b.close();
