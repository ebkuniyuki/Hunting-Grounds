// Runs whole ranch years quickly: how blood climbs with and without a plan, what goals, shows and reviews pay. node test/breed.mjs [years] [species] [plot] [plans]
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null }) });
const [yrs = '8', sp = 'whitetail', plot = 'cedarbend', plans = 'none,heads,coat,body,line'] = process.argv.slice(2);
console.log(await g.evaluate(([yrs, sp, plot, plans, fresh2]) => {
  const r2 = HG.r2, out = [], S = HG.save, ui = HG.ui, fresh = JSON.stringify(S);
  const reset = () => { const s = JSON.parse(fresh); for (const k in S) delete S[k]; Object.assign(S, s); };
  const avg = (L, f) => (L.length ? L.reduce((n, a) => n + f(a), 0) / L.length : 0);
  for (const plan of plans) for (let rep = 0; rep < 2; rep++) {
    reset(); ui.do_layouts(plot, 'wild', '1'); ui.do_laybuy(); ui.do_laybuy(); const R = S.ranch; for (const e of R.items) e.ready = R.day;
    const buy = (x, n) => { for (let i = 0; i < n; i++) { const a = { id: R.next++, s: sp, x, b: R.day - 365 * 3, seed: Math.floor(Math.random() * 1e9), open: 0 }; a.g = { a: 0.9 + Math.random() * 0.2, b: 0.92 + Math.random() * 0.16, c: Math.random() < 0.25 ? ['piebald', 'n'] : ['n', 'n'] }; a.h = 0.9; R.animals.push(a); } };
    R.animals = []; R.next = R.next || 100; buy('f', 12); buy('m', 4); if (plan !== 'none') R.aim = { [sp]: plan };
    const m0 = S.money; let line = [], steps = {}, shows = 0, tick = 0, bt = 0, showpay = 0, won = {};
    for (let y = 0; y < +yrs; y++) { for (let i = 0; i < 26; i++) { for (const e of R.items) { if (e.fill !== undefined) e.fill = 1; e.w = 1; } R.fw = 1; if (plan !== 'none') r2.pairAll(R, sp); const t = performance.now(); r2.tick(R); bt = Math.max(bt, performance.now() - t); tick++; for (const k in R.bred || {}) for (let q = 1; q <= R.bred[k]; q++) steps[k + q] ||= (tick / 26).toFixed(1);
        // Cull to 40 the way a player would: keep the best
        const L = R.animals.filter((a) => a.s === sp); if (L.length > 40) { const drop = L.filter((a) => r2.ageOf(R, a) > 1).sort((a, b) => a.g.a - b.g.a).slice(0, L.length - 40); ui.sellMany(drop); }
        if (R.show && !R.show.seen) { R.show.seen = 1; shows++; for (const c of r2.SHOWS[R.show.k].classes) { const C = r2.CLASSES[c], lv = Math.min(2, S.showUp?.[c] || 0), a = C.ranch ? null : R.animals.filter((q) => C.ok(R, q) && !Object.values(R.show.done).some((d) => d.id === q.id)).sort((p, q) => r2.showScore(R, q, c) - r2.showScore(R, p, c))[0]; if (!C.ranch && !a) continue; const before = S.money; ui.do_showpick(c, lv); if (a) { ui.do_showring(c, a.id); const p = r2.judgeParts(R, a).map((v, i) => (C.w[i] ? v : -1)); ui.do_showrun(c, a.id, p.indexOf(Math.max(...p))); } else ui.do_showrun(c, 0, 0); const d = R.show.done[c]; (won[lv] ||= []).push(d.p); showpay += S.money - before; } } }
      if (fresh2 && y % 2 === 0) { buy('m', 1); const a = R.animals[R.animals.length - 1]; a.g.a = 1.12 + Math.random() * 0.16; a.g.b = 1.02 + Math.random() * 0.12; } /* FRESH: a good male from the sale barn every other year */ const L = R.animals.filter((a) => a.s === sp); line.push(`${Math.round(avg(L, r2.bloodOf))}/${Math.max(0, ...L.map(r2.bloodOf))}`); }
    out.push(`${plan.padEnd(5)} blood avg/best by year: ${line.join(' ')} | goal steps at year ${JSON.stringify(steps)} | gens ${Math.max(...R.animals.map((a) => r2.genOf(R, a)))} coats ${R.animals.filter((a) => a.g.c[0] !== 'n' && a.g.c[0] === a.g.c[1]).length} | ${shows} shows, net $${showpay}, places by level ${JSON.stringify(won)} | kept records ${Object.keys(R.fam || {}).length}, ribbons ${(S.ribbons || []).length}, slowest tick ${bt.toFixed(0)} ms, ranch save ${(JSON.stringify(R).length / 1024).toFixed(0)} kB`);
  }
  return out.join('\n');
}, [yrs, sp, plot, plans.split(','), !!process.env.FRESH]));
report(); await b.close();
