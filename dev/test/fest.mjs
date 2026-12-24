// Holiday events and season goals: node test/fest.mjs dates | camp <id[:region[:hour]]...> | goals <region> | screens [w h]
import { start, shot, report, RICH } from './lib.mjs';
import { execFileSync } from 'node:child_process';
const [, , mode = 'dates', ...A] = process.argv;
const trips = { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 };
const W = mode === 'screens' ? [+(A[0] || 844), +(A[1] || 390)] : [844, 390];
const { b, g } = await start({ save: RICH({ region: 'texas', seenHelp: true, africa: { paid: true, trips }, owned: ['lever3030', 'binos6', 'bolt308', 'range1', 'tent'] }), w: W[0], h: W[1], touch: true });
const E = (f, a) => g.evaluate(f, a);

if (mode === 'dates') {
  console.log(await E(() => {
    const on = {};
    for (let i = 0; i < 366; i++) { const n = HG.festNow(new Date(2028, 0, 1 + i, 12)); if (n) (on[n.key] ||= []).push(i); }
    const day = (i) => new Date(2028, 0, 1 + i).toDateString().slice(4, 10);
    const now = HG.festNow();
    return Object.entries(on).map(([k, L]) => `${k}: ${day(L[0])} to ${day(L.at(-1))}, ${L.length} days`).join('\n') + '\ntoday: ' + (now ? now.key : 'none');
  }));
  // Play through each event with made-up results: check pay, the reward, and that it pays once
  console.log(await E(() => {
    const out = [];
    for (const id in HG.fests) {
      HG.festPick = id;
      HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 19, weather: 'fog' });
      HG.input.poll = () => {};
      HG.frame(0.05);
      const h = HG.hunt, s = HG.save, m = s.money, f = HG.festOf(s).f, sp = ['whitetail', 'hog', 'turkey', 'coyote', 'bobcat', 'rabbit'];
      const all = f.jobs.map((j) => j.k + j.need).join();
      for (let i = 0; i < 9; i++) {
        const k = sp[i % 6];
        HG.workEvent(h, 'tag', { species: k, rating: 70, sex: 'm', shots: 1, zone: 'vital', dist: 80, weapon: 'bolt308' }, { g: { age: 3 } });
        HG.workEvent(h, 'photo', { species: k, s: 80 }, { g: { age: 0.5, velvet: 1 } });
        HG.workEvent(h, 'sign');
        HG.workEvent(h, 'known', { species: k });
        HG.workEvent(h, 'watch', { species: k, act: 'feed' });
        HG.workEvent(h, 'watch', { species: k, act: 'drink' });
        HG.workEvent(h, 'place', { id: 'p' + i });
      }
      const paid = h.jobsDone.filter((j) => /finished/.test(j.text));
      out.push(`${id} [${all}] done ${f.jobs.filter((j) => j.done).length}/3, finished ${f.done}, reward ${s.owned.includes('p_f_' + id)}, final ${paid.map((p) => p.text + ' $' + p.pay)}, made $${s.money - m}`);
      HG.endHunt();
    }
    HG.festPick = null;
    return out.join('\n');
  }));
  console.log(await E(() => {
    const c = (f) => HG.fix(JSON.parse(JSON.stringify({ ...HG.save, fest: f }))).fest;
    return 'repair: ' + JSON.stringify([c('x'), c({ id: 'winter', key: 'a', jobs: [{ k: 'nope' }] }), c({ id: 'winter', key: 'a', jobs: [{ k: 'sign', need: 8, got: 99, pay: 1e9 }] })?.jobs]);
  }));
}

if (mode === 'camp') {
  const f = [];
  for (const q of A) {
    const [id, reg = 'texas', hour = 17.5] = q.split(':');
    console.log(await E(async ([id, reg, hour]) => {
      if (HG.save.region !== reg) await HG.travel(reg);
      HG.festPick = id;
      HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: +hour, weather: 'clear' });
      HG.input.poll = () => {};
      for (let i = 0; i < 4; i++) HG.frame(0.05);
      const w = HG.world, p = HG.player, G = w.festG;
      if (!G) return id + ' ' + reg + ': no spot';
      const dx = G.position.x - p.pos.x, dz = G.position.z - p.pos.z, a = Math.atan2(dx, dz);
      let tris = 0;
      G.traverse((c) => { tris += (c.geometry?.index?.count || 0) / 3; });
      p.yaw = p.cam.yaw = a - 0.12;
      p.pos.x = G.position.x - Math.sin(a) * 6;
      p.pos.z = G.position.z - Math.cos(a) * 6;
      for (let i = 0; i < 8; i++) HG.frame(0.05);
      return `${id} ${reg}: ${Math.hypot(dx, dz).toFixed(0)} m from the start, ${tris} triangles`;
    }, [id, reg, hour]));
    await shot(g, `fe_${id}_${reg}`);
    f.push(`fe_${id}_${reg}.jpg`);
    await E(() => HG.endHunt());
  }
  execFileSync('node', ['test/sheet.mjs', `fest_${A[0].split(':')[0]}.jpg`, '2', ...f]);
}

if (mode === 'goals') {
  console.log(await E(async (reg) => {
    if (HG.save.region !== reg) await HG.travel(reg);
    const out = [];
    for (let p = 0; p < 8; p++) {
      HG.seaPick = p;
      HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 7 });
      HG.input.poll = () => {};
      HG.frame(0.05);
      const h = HG.hunt, said = [], t = h.hud.toast;
      h.hud.toast = function (x, y) { said.push(x); return t.call(this, x, y); };
      for (let i = 0; i < 500; i++) HG.frame(0.05);
      HG.pause();
      HG.ui.do_map();
      const m = [...HG.ui.el.querySelectorAll('.mj')].find((e) => /Season goal/.test(e.textContent));
      out.push(`${p}: ${m?.innerText.replace(/\n/g, ' / ')} || ${said.filter((x) => /Season goal|is on until/.test(x)).join(' | ')}`);
      HG.endHunt();
    }
    HG.seaPick = null;
    return out.join('\n');
  }, A[0] || 'texas'));
}

if (mode === 'screens') {
  await E(() => { HG.festPick = null; HG.save.fest = null; HG.ui.menu(); });
  await g.waitForTimeout(600);
  await shot(g, `fe_home_${W[0]}`, false);
  await E(() => HG.ui.do_work('jobs'));
  await g.waitForTimeout(300);
  await shot(g, `fe_work_${W[0]}`, false);
  await E(() => { const s = HG.save; s.owned.push('p_f_winter', 't_hood', 'b_brush', 't_brush'); s.wear = { ...(s.wear || {}), print: 'f_winter' }; HG.ui.do_wear('top'); });
  await g.waitForTimeout(700);
  await shot(g, `fe_wear_${W[0]}`, false);
  execFileSync('node', ['test/sheet.mjs', `fest_ui_${W[0]}.jpg`, W[0] > W[1] ? '1' : '3', `fe_home_${W[0]}.jpg`, `fe_work_${W[0]}.jpg`, `fe_wear_${W[0]}.jpg`]);
}
report();
await b.close();
