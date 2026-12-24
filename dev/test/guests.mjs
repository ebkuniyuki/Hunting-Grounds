// What guests write about good and bad ranches, and what it does to their pay. node test/guests.mjs
import { start, report, RICH } from './lib.mjs';
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null }) });
console.log(await g.evaluate(() => {
  const r2 = HG.r2, out = [], S = HG.save, ui = HG.ui, fresh = JSON.stringify(S), reset = () => { const s = JSON.parse(fresh); for (const k in S) delete S[k]; Object.assign(S, s); };
  const make = (plot, lay) => { reset(); ui.do_layouts(plot, lay, '1'); ui.do_laybuy(); ui.do_laybuy(); const R = S.ranch; for (const e of R.items) e.ready = R.day; return R; };
  const run = (name, R, n, f) => { R.guests = { tours: true, stay: true, lease: true, guided: true }; let pay = [], st = [], ex = new Set(), back = 0, tips = 0; for (let i = 0; i < n; i++) { f && f(R, i); r2.tick(R); const p = r2.guestPay(R); if (i > 3) pay.push(p); for (const q of R.rev || []) if (q.d === R.day) { st.push(q.s); ex.add(`${q.s}* ${q.back ? '(back) ' : ''}${q.g} | ${q.b}`); back += !!q.back; tips += q.tip || 0; } }
    out.push(`${name}: ${st.length} reviews, stars ${[1, 2, 3, 4, 5].map((k) => st.filter((q) => q === k).length).join('/')}, average ${(st.reduce((a, c) => a + c, 0) / (st.length || 1)).toFixed(2)}, pay multiplier ${r2.reviewPay(R).toFixed(2)}, average pay $${Math.round(pay.reduce((a, c) => a + c, 0) / (pay.length || 1))}, came back ${back}, tips $${tips}\n   ` + [...ex].slice(0, 7).join('\n   ')); };
  const good = (R) => { R.fw = 1; R.rw = 1; for (const e of R.items) { e.w = 1; if (e.fill !== undefined) e.fill = 1; } R.animals.forEach((a) => (a.h = 0.95)); };
  run('modern ranch, looked after', make('cedarbend', 'modern'), 24, good);
  run('modern ranch, left to rot', make('cedarbend', 'modern'), 24, (R) => { R.fw = 0.3; R.rw = 0.2; for (const e of R.items) e.w = 0.3; R.animals.forEach((a) => (a.h = 0.5)); });
  run('modern ranch, rotten then fixed', make('cedarbend', 'modern'), 24, (R, i) => { if (i < 6) { R.rw = 0.2; R.fw = 0.3; } else good(R); });
  run('working cattle ranch', make('cedarbend', 'cattle'), 24, good);
  return out.join('\n');
}));
report(); await b.close();
