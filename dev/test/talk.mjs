// Talking to the crew on the land: node test/talk.mjs [plot layout w h]
import { start, shot, report, RICH } from './lib.mjs';
const [plot = 'cedarbend', lay = 'modern', w = '844', h = '390'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 400000, xp: 90000, ranch: null }), w: +w, h: +h, touch: true });
const go = (s) => g.evaluate((s) => { const [f, ...a] = s.split(':'); return HG.ui['do_' + f](...a); }, s);
await go(`layouts:${plot}:${lay}:1`); await go('laybuy'); await go('laybuy'); await g.waitForTimeout(200);
console.log(await g.evaluate(() => { const R = HG.save.ranch, n = {}; for (const e of R.items) { e.ready = R.day; n[e.t] = (n[e.t] || 0) + 1; } HG.ui.do_ranch('crew'); HG.ui.do_hire('hand', 0); HG.ui.do_hire('fix', 0); for (let i = 0; i < 4; i++) HG.r2.tick(R); const f = R.items.find((e) => HG.r2.BUILDS[e.t].feed); if (f) f.fill = 0.1; HG.r2.advise(R); return JSON.stringify(n); }));
await g.evaluate(() => HG.visitRanch(9)); await g.waitForTimeout(400);
const out = await g.evaluate(() => {
  const h = HG.hunt, R = h.myLand, c = R.crew[0], L = [], K = h.crew; HG.input.poll = () => {}; h.weatherT = 1e9;
  for (let i = 0; i < 1500 && K.gap() > 6; i++) h.update(1 / 15);
  L.push(`gap ${K.gap().toFixed(1)} m, doing ${K.do}, tip ${K.tip?.k || 'none'}, line: ${K.line || ''}`);
  HG.ui.do_talk(c.name); const page = () => HG.ui.el.textContent.replace(/\s+/g, ' ').slice(0, 420); L.push(page());
  for (const t of ['herd', 'land', 'where', 'money']) { HG.ui.do_talk(c.name, t); const q = document.querySelector('.quote')?.textContent; L.push(`${t}: ${q}`); if (/undefined|NaN/.test(page())) L.push('BAD TEXT'); }
  HG.ui.do_talk(c.name); const btn = [...document.querySelectorAll('.body [data-do]')].map((e) => e.dataset.do); L.push(btn.join(' | '));
  const tip = btn.find((d) => d.startsWith('talktip')), job = btn.find((d) => d.startsWith('talkjob'));
  const press = (d) => { const [f, ...a] = d.split(':'); HG.ui['do_' + f](...a); };
  if (tip) { press(tip); L.push(`after yes: open jobs ${HG.r2.openJobs(R).map((j) => j.k)}, paused ${!!HG.ui.el.innerHTML.trim()}`); }
  HG.ui.do_talk(c.name); if (job) { press(job); L.push(`after job: ${HG.r2.openJobs(R).map((j) => j.k)}`); }
  let doors = 0, max = 0; for (let i = 0; i < 1800; i++) { h.update(1 / 15); for (const d of Object.values(HG.world.doors)) max = Math.max(max, d.open); }
  L.push(`doors ${Object.keys(HG.world.doors).length}, widest ${max.toFixed(2)}; later jobs done: ${R.jobs.filter((j) => j.done).slice(-3).map((j) => j.rep).join(' / ')}`);
  HG.ui.do_talk(R.crew[1].name); L.push('second: ' + page().slice(0, 200)); HG.ui.do_talk(c.name); return L;
});
console.log(out.join('\n')); await g.waitForTimeout(500); await shot(g, `talk_${plot}_${w}`);
await go('resume'); await g.waitForTimeout(200);
console.log(await g.evaluate(() => { HG.ui.do_plan?.(); return 'plan from visit: ' + (HG.ui.el.textContent || '').slice(0, 60); }));
report(); await b.close();
