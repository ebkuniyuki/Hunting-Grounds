// The scouting loop with real key presses: launch, waypoint, fly there, find an animal, mark it, land, follow, come back another day.
import { start, shot, report, RICH } from './lib.mjs';
const OWN = ['lever3030', 'binos6', 'grunt', 'bolt308', 'range1', 'drone', 'dronelong', 'dronetherm', 'dronenight', 'dronezoom', 'droneant', 'dronecell'];
const [w, h, touch, region, tag] = process.argv.slice(2), T = touch === '1';
const { b, g } = await start({ save: RICH({ owned: OWN, region: region || 'texas', africa: { paid: true } }), w: +w || 1280, h: +h || 720, touch: T });
const E = (f, a) => g.evaluate(f, a), say = (...a) => console.log(...a), S = (n) => shot(g, `dr_${tag || ''}${n}`, false);
const press = async (act, key) => (T ? E((a) => HG.input.emit(a), act) : g.keyboard.press(key));
await E((r) => { HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8, weather: 'clear' }); step(20); }, region).catch(async (e) => { say(String(e).slice(0, 200), await E(() => Object.keys(HG.missions).filter((m) => HG.missions[m].open))); process.exit(); });
await press('drone', 'g'); await E(() => step(30)); say('flying', await E(() => !!HG.hunt.fly && HG.hunt.fly.D.name));
await press('map', 'm'); await E(() => HG.frame(0.016));
const target = await E(() => { const h = HG.hunt, p = h.p.pos, l = h.w.animals.filter((a) => !a.dead && !['rabbit'].includes(a.g.species) && a.pos.distanceTo(p) > 110).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0]; window.__a = l; const r = document.querySelector('.mapfull canvas').getBoundingClientRect(), m = h.w.region.size; return { sp: l.g.species, d: Math.round(l.pos.distanceTo(p)), x: r.left + ((l.pos.x - 30) / m + .5) * r.width, y: r.top + (l.pos.z / m + .5) * r.height }; });
await g.mouse.click(target.x, target.y); await S('map'); say('target', target, 'waypoint', await E(() => HG.hunt.waypoint));
await g.click('[data-do="dsend"]'); say('auto', await E(() => HG.hunt.fly.auto));
say('arrive', await E(() => { let t = 0; while (HG.hunt.fly?.auto && t < 60) { step(5); t += .25; } const f = HG.hunt.fly; return { t, high: Math.round(f?.pos.y - f?.ground), way: Math.round(Math.hypot(f.pos.x - HG.hunt.waypoint[0], f.pos.z - HG.hunt.waypoint[1])), bat: HG.hunt.battery.toFixed(2), sig: f.sig.toFixed(2) }; }));
say('found', await E(() => { const h = HG.hunt; let tries = 0; const c = h.w.animals.filter((a) => !a.dead && a.g.species !== 'rabbit').sort((a, b) => a.pos.distanceTo(h.fly.pos) - b.pos.distanceTo(h.fly.pos)); for (const a of c.slice(0, 6)) for (let i = 0; i < 25; i++) { const f = h.fly, x = a.pos.x - f.pos.x, z = a.pos.z - f.pos.z, y = a.midY - f.pos.y; f.yaw = Math.atan2(x, z); f.pitch = Math.atan2(y, Math.hypot(x, z)); f.fov = 22; step(2); tries++; if (f.focus === a && i > 4) { window.__a = a; return { sp: a.g.species, d: Math.round(a.pos.distanceTo(f.pos)), state: a.state, tries }; } } return 'none ' + tries; }));
await E(() => HG.frame(0.02)); say('card', await E(() => { step(3); return HG.hud.q('#air .idc').innerText; })); await S('card');
await press('mark', 'f'); await press('photo', 'x'); await E(() => { step(4); }); await S('marked');
say('marked', await E(() => HG.hunt.quarry.length + ' photos ' + (HG.save.photos || []).map((p) => p.species + p.s)));
for (const v of ['night', 'th']) { await press('therm', 'v'); await E(() => step(1)); await S(v); }
await E(() => { while (HG.hunt.fly.thermal || HG.hunt.fly.night) HG.hunt.droneView(); });
await press('drone', 'g'); say('home', await E(() => { let t = 0; while (HG.hunt.fly && t < 90) { step(5); t += .25; } return { t, landed: !HG.hunt.fly }; })); await S('landed');
say('after', await E(() => { const q = HG.hunt.quarry[0]; const o = []; for (let i = 0; i < 5; i++) { step(400); q && o.push({ live: q.live, off: Math.round(Math.hypot(q.x - q.a.pos.x, q.z - q.a.pos.z)), err: Math.round(q.err), d: Math.round(q.a.pos.distanceTo(HG.hunt.p.pos)) }); } return o; }));
await E(() => { HG.pause(); HG.ui.do_map(); }); await S('map2');
say('battery low', await E(() => { HG.resume(); HG.ui.close(); const h = HG.hunt; h.battery = 1; h.toggleDrone(); step(40); const f = h.fly; h.battery = .2; h.waypoint = [h.p.pos.x + 90, h.p.pos.z - 60]; h.sendDrone(); let t = 0; while (h.fly && t < 200) { step(5); t += .25; if (f.forced && !window.__fd) window.__fd = Math.round(f.far); } return { t, turnedAt: window.__fd, bat: h.battery.toFixed(3), gone: !h.fly }; }));
say('regulars', await E(() => { HG.endHunt(); return HG.save.regulars.map((r) => [r.name, r.species, r.rating, r.text]); }));
await E(() => HG.ui.do_known()); await E(() => HG.frame(0.05)); await S('known');
say('met again', await E(() => { let n = 0; for (let i = 0; i < 6; i++) { HG.startHunt({ mission: 'free', weapon: 'bolt308', hour: 8 }); const r = HG.hunt.w.animals.filter((a) => a.regular); n += r.length > 0; if (r[0]) window.__same = r[0].g.scoreText === r[0].regular.text && r[0].g.name; HG.endHunt(); } return [n + ' of 6 hunts', window.__same]; }));
report(); await b.close();
