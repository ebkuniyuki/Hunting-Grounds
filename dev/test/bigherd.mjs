// Every ranch page and every question to the hand on small, large and busy ranches. node test/bigherd.mjs [old page]
import { resolve } from 'node:path';
if (process.argv[2]) process.env.HG_PAGE = resolve(process.argv[2]);
const { start, report, RICH } = await import('./lib.mjs');
const { b, g } = await start({ save: RICH({ money: 900000, xp: 200000, ranch: null }), w: 844, h: 390 });
console.log(await g.evaluate(async () => {
  const u = HG.ui, s = HG.save, r2 = HG.r2, out = [], tabs = ['office', 'land', 'herd', 'breed', 'buy', 'guests', 'crew', 'work', 'cams', 'books', 'goals'];
  u.do_layouts('breaks', 'classic', '1'); u.do_laybuy(); u.do_laybuy();
  const R = s.ranch;
  for (const e of R.items) e.ready = R.day;
  R.crew = [R.apply.hand[0], R.apply.wild[0]];
  const kinds = Object.keys(r2.STOCK);
  let bad = 0, pages = 0;
  const look = (name, f) => { pages++; try { f(); const t = document.querySelector('#ui')?.textContent || document.body.textContent, m = t.match(/.{0,30}(undefined|NaN|\[object).{0,20}/); if (m) { bad++; out.push(`BAD TEXT ${name}: ${m[0]}`); } } catch (e) { bad++; out.push(`BROKE ${name}: ${e.message}`); } };
  for (const n of [0, 1, 5, 6, 7, 12, 40]) {
    // n of every age and state, for three kinds, plus n worn buildings and n open suggestions
    R.animals = []; R.day = 364 * 12; for (const e of R.items) e.ready = 0;
    for (const k of kinds.slice(0, 3)) for (let i = 0; i < n * 2; i++) R.animals.push({ id: ++R.next, seed: 1000 + i * 37, open: 0, g: { a: 0.8 + (i % 7) * 0.08, b: 1, c: ['n', 'n'] }, s: k, x: i % 2 ? 'm' : 'f', b: R.day - 364 * (i % 2 ? 9 : 4), h: i % 3 ? 0.9 : 0.5, p: i % 2 ? undefined : { due: R.day + 60 }, k: 0 });
    R.items.forEach((e, i) => { e.w = i < n ? 0.3 : 1; if (r2.BUILDS[e.t].feed) e.fill = i < n ? 0.05 : 1; });
    R.tips = []; R.jobs = []; r2.advise(R); r2.refreshJobs(R);
    for (let i = (R.tips || []).length; i < n && R.tips.length; i++) R.tips.push({ ...R.tips[0], id: 9000 + i });
    for (const t of tabs) if (HG.r2.AIMS || !/breed|guests/.test(t)) look(`${n} ${t}`, () => u.do_ranch(t));
    for (const k of kinds.slice(0, 3)) look(`${n} herd ${k}`, () => { u.do_ranch('herd'); u.do_hsp?.(k); });
    look(`${n} all jobs`, () => { u.do_ranch('work'); u.do_allwork?.(); });
    look(`${n} two weeks`, () => { u.do_ranch('office'); u.do_skip(1); });
    await HG.visitRanch(9);
    HG.hunt.weatherT = 1e9;
    for (const c of R.crew.filter((q) => !q.off)) {
      look(`${n} talk to the ${c.role}`, () => u.do_talk(c.name));
      const asks = [...document.querySelectorAll('[data-do^="talk:"]')].map((e) => e.dataset.do.split(':').slice(1));
      if (asks.length < 2) { bad++; out.push(`${n}: nothing to ask the ${c.role}`); }
      for (const a of asks) look(`${n} ask the ${c.role} about ${a[1]}`, () => u.do_talk(...a));
    }
    HG.endHunt();
  }
  out.push(`${pages} pages looked at, ${bad} broken`);
  return out.join('\n');
}));
report(); await b.close();
