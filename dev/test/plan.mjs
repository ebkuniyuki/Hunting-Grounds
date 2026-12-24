// The planner: move, upgrade, paint, repair, fill, remove, refuse bad spots, connect fences. node test/plan.mjs [plot layout w h]
import { start, shot, report, RICH } from './lib.mjs';
const [plot = 'cedarbend', lay = 'classic', w = '844', h = '390'] = process.argv.slice(2);
const { b, g } = await start({ save: RICH({ money: 900000, xp: 90000, ranch: null }), w: +w, h: +h, touch: +w < 1000 });
console.log((await g.evaluate(([plot, lay]) => {
  const u = HG.ui, r2 = HG.r2, s = HG.save, out = []; u.do_layouts(plot, lay, '1'); u.do_laybuy(); u.do_laybuy(); const R = s.ranch; for (const e of R.items) { e.ready = 0; e.w = 0.6; if (r2.BUILDS[e.t].feed) e.fill = 0.3; } R.day += 1;
  u.do_plan(); const P = u.pl, tally = { moved: 0, noroom: [], up: 0, painted: 0, fixed: 0, filled: 0, gone: 0 }, bad = [];
  const check = (n) => { if (!Number.isFinite(s.money) || s.money < 0) bad.push(n + ' money ' + s.money); if (/undefined|NaN/.test(u.el.textContent)) bad.push(n + ' text: ' + u.el.textContent.match(/.{25}(undefined|NaN).{15}/)?.[0]); };
  for (const id of R.items.map((e) => e.id)) {
    const e = R.items.find((q) => q.id === id), n = e.t; P.sel = id; u.planPanel(); check(n);
    if (e.x !== undefined && r2.BUILDS[n].shape !== 'bridge') { u.do_pmove(); let ok = 0; for (let k = 0; k < 60 && !ok; k++) { const a = k * 0.7, d = 10 + k * 1.5; P.it.on = 0; u.planPlace(e.x + Math.cos(a) * d, e.z + Math.sin(a) * d); ok = !r2.planCheck(R, r2.planLand(R).T, P.it); } if (ok) { const m = s.money, ox = e.x; u.do_pbuild(); if (e.x === ox) bad.push(n + ' did not move'); if (s.money >= m) bad.push(n + ' moved free'); if (R.items.length > 90 || R.items.filter((q) => q.id === id).length !== 1) bad.push(n + ' doubled'); tally.moved++; } else { tally.noroom.push(n); u.do_pcancel(); } check(n + ' move'); e.ready = 0; }
    P.sel = id; u.planPanel(); const B = [...document.querySelectorAll('.pa [data-do]')].map((q) => q.dataset.do);
    if (B.includes('pfix')) { u.do_pfix(); if (e.w < 0.99) bad.push(n + ' not fixed'); tally.fixed++; } if (B.includes('pfill')) { u.do_pfill(); if (e.fill < 0.99) bad.push(n + ' not filled'); tally.filled++; }
    const pal = B.find((q) => q.startsWith('ppal') && !q.endsWith(e.pal)); if (pal) { u.do_ppal(pal.split(':')[1]); if (e.pal !== pal.split(':')[1]) bad.push(n + ' not painted'); tally.painted++; }
    let up = 0; while ([...document.querySelectorAll('.pa [data-do="pup"]')].length && up < 5) { const t = e.t; u.do_pup(); if (e.t === t) { bad.push(t + ' not upgraded'); break; } e.ready = 0; up++; tally.up++; u.planPanel(); check(t + ' up'); }
  }
  // Refusals
  const T = r2.planLand(R).T, barn = R.items.find((e) => ['barn', 'house', 'lodge', 'cabin'].includes(e.t)), oth = R.items.find((e) => e.t === 'garage' || e.t === 'workshop' || e.t === 'windmill' || r2.BUILDS[e.t].blind), no = (it) => r2.planCheck(R, T, it) || 'ALLOWED';
  const it = { ...oth, moving: oth.id, x: barn.x + 1, z: barn.z + 1 }; out.push(`${oth.t} on top of ${barn.t}: ${no(it)}`);
  if (r2.PLOTS[plot].creek) out.push(`${oth.t} in the creek: ${no({ ...it, x: 60, z: T.creekZ(60) })}`); out.push(`off the edge: ${no({ ...it, x: 9999, z: 0 })}`);
  // Two cross fences that should join up
  u.do_pcat('fence'); u.do_ptool('xrail'); const f = (a, b2) => { u.planPlace(...a); u.planPlace(...b2); const why = r2.planCheck(R, r2.planLand(R).T, P.it), pts = JSON.stringify(P.it.pts.map((q) => q.map(Math.round))); if (!why) u.do_pbuild(); else u.do_pcancel(); return `${pts} ${why || 'built'}`; };
  let tried = ''; for (const zz of [-120, -80, 40, 80]) { u.do_ptool('xrail'); tried = f([-60, zz], [20, zz]); if (tried.includes('built')) { u.do_ptool('xrail'); tried += ' then ' + f([23, zz + 2], [70, zz - 30]); u.do_ptool('gate'); u.planPlace(-20, zz + 6); tried += ` gate at ${Math.round(P.it.x)},${Math.round(P.it.z)} ${r2.planCheck(R, r2.planLand(R).T, P.it) || 'ok'}`; u.do_pcancel(); break; } } out.push('fences: ' + tried);
  // Take everything away again
  const n0 = R.items.length; for (const id of R.items.map((e) => e.id)) { P.sel = id; u.planPanel(); u.do_pdel(); u.do_pdel(); check('remove'); } tally.gone = n0 - R.items.length; out.push(`left after removing all: ${R.items.length}`);
  out.unshift(JSON.stringify(tally)); out.push('problems: ' + (bad.slice(0, 12).join('; ') || 'none')); return out;
}, [plot, lay])).join('\n'));
report(); await b.close();
