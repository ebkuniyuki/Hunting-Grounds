// ===== Developer mode: a test career kept apart from the real ones =====
// The code can be changed here, or in the developer panel (kept on this device). Anybody can read this file, so the code
// only keeps the panel out of the way. It is not a lock.
// The code from before the rename still opens it, unless the player has set their own
var DEV_CODE = `TINESTEAD-GODMODE`, DEV_OLD = `HUNTINGGROUNDS-GODMODE`;
var DEV0 = {
  god: !1, breath: !1, ammo: !1, noreload: !1, norules: !1, openall: !0, money: !1,
  undetect: !1, freeze: !1, aware: 1, size: 1, trophy: 50, spsp: `whitetail`, spsex: `m`, spn: 1, spd: 40,
  pause: !1, holdsky: !1, haze: 1, norain: !1, nograss: !1, battery: !1,
  freebuild: !1, instant: !1, freeplace: !1,
  fps: !1, coords: !1, values: !1, systems: !1, acoords: !1, ranges: !1, paths: !1, solid: !1, triggers: !1,
};
var DEV = (() => { let d = my(`hg_dev`); return { ok: !!d?.ok, code: typeof d?.code == `string` && d.code ? d.code : DEV_CODE, o: { ...DEV0, ...(d?.o || {}) }, tab: `player` }; })();
var devSave = () => { try { ly.setItem(`hg_dev`, JSON.stringify({ ok: DEV.ok, code: DEV.code === DEV_CODE ? null : DEV.code, o: DEV.o })); } catch {} };
var devOn = () => l6.slot === `dev`, DV = (k) => devOn() && DEV.o[k];
// Which toggles count as god mode for Enable all and Disable all
var DEVFLAGS = Object.keys(DEV0).filter((k) => typeof DEV0[k] == `boolean`);
var devUnlock = (s) => {
  let got = (s.devGot ||= []);
  for (let k of Object.keys(ay)) s.owned.includes(k) || (s.owned.push(k), got.push(k));
  s.xp = Math.max(s.xp, n4(40)); s.money = Math.max(s.money, 1e6); s.rep = Math.max(s.rep, 500); s.rank = 6; s.seenHelp = !0;
  s.africa.paid = !0; s.africa.trips = Object.fromEntries(Object.keys(Tv).filter((k) => Tv[k].safari && k !== `bushveld`).map((k) => [k, 1]));
  for (let f of DEVUNLOCK) f(s);
  return s;
};
var DEVUNLOCK = DEVUNLOCK || []; // later files add what else to open up

{
  let L = l6.constructor.prototype, persist = L.persist, frame = L.frame, use = L.useSlot;
  L.persist = function () { this.slot === `dev` && (this.save.dev = 1); return persist.call(this); };
  // Into the test career. The first visit copies the career being played, so nothing done here can reach it.
  L.devEnter = async function (fresh) {
    if (this.hunt) return; this.persist(); this.slot !== `dev` && (DEV.from = this.slot);
    let s = fresh ? null : hy(`dev`); if (!s) { s = py(JSON.parse(JSON.stringify(this.slot === `dev` ? hy(DEV.from || vy() || 1) || fy() : this.save))); s.dev = 1; s.devGot = []; devUnlock(s); }
    this.slot = `dev`; this.save = s; this.persist(); document.body.classList.add(`dev`);
    (s.region === `ranch` || Tv[s.region] !== this.world.region) && ((this.ranchKey = 0), await this.rebuild());
  };
  L.useSlot = function (e, t) { e !== `dev` && document.body.classList.remove(`dev`); return use.call(this, e, t); };
  L.devLeave = async function () { if (this.hunt || this.slot !== `dev`) return; let to = DEV.from || vy() || 1; this.persist(); document.body.classList.remove(`dev`); this.slot = to; this.save = hy(to) || fy(); await this.rebuild(); this.persist(); };
  // Start any mission from anywhere, or load the map again
  L.devStart = async function (id, reload, spot) {
    let m = T2[id], r = m.open ? this.save.region : m.region || `texas`;
    if (this.hunt) { this.hunt.end(); this.hunt = null; this.input.enable(!1); this.hud.cinema(!1); this.state = `menu`; }
    if (r === `ranch`) r = `texas`;
    if (this.save.region !== r || Tv[r] !== this.world.region || reload) { this.save.region = r; this.persist(); await this.rebuild(); }
    this.startHunt({ mission: id, weapon: m.lend || this.save.weapon }); spot && devGo(spot[0], spot[1]);
  };
  L.frame = function (e) {
    let on = this.slot === `dev`, o = DEV.o;
    if (on && o.money && this.save.money < 9999999) this.save.money = 9999999;
    let sk = this.world.sky, h0 = sk.hour, wa = sk.windAngle, ws = sk.windSpeed;
    if (this.fxOff && !on) { sk.rain.visible = !0; this.world.veg.grass.visible = !0; sk.haze = this.world.region.haze || 1; this.fxOff = 0; }
    if (on) { sk.rain.visible = !o.norain; this.world.veg.grass.visible = !o.nograss; sk.haze = (this.world.region.haze || 1) * o.haze; this.fxOff = 1; }
    let r = frame.call(this, e);
    if (on && this.hunt) { let h = this.hunt, p = this.player; o.pause && (sk.hour = h0); if (o.holdsky) { sk.windAngle = wa; sk.windSpeed = ws; h.weatherT = Math.max(h.weatherT, 60); } o.breath && (p.breath = 1); o.ammo && (h.reserve = Math.max(h.reserve, 999)); if (o.noreload) { p.ammo = Math.max(p.ammo, p.weapon.mag); } o.battery && (h.battery = 1); }
    devDraw(this, e); return r;
  };
  let per = C2.prototype.perceive, hear = C2.prototype.hear, up = C2.prototype.update;
  C2.prototype.perceive = function (e) { if (!devOn() || (!DEV.o.undetect && DEV.o.aware === 1)) return per.call(this, e); let was = this.susp; per.call(this, e); DEV.o.undetect ? (this.susp = Math.max(0, Math.min(was, this.susp) - e * 0.2)) : this.susp > was && (this.susp = Math.min(1.4, was + (this.susp - was) * DEV.o.aware)); };
  C2.prototype.hear = function (...a) { return DV(`undetect`) ? void 0 : hear.apply(this, a); };
  C2.prototype.update = function (e, sim) { if (DV(`freeze`) && !sim && !this.dead) return; return up.call(this, e, sim); };
  let P = u3.prototype, tr = P.trampled, po = P.poach, fail = y4.prototype.fail, open = g4;
  P.trampled = function (a) { if (!DV(`god`)) return tr.call(this, a); a.breakOff(); this.hud.toast(`Invincible: it ran straight past you.`, `good`); };
  P.poach = function (a) { if (!DV(`norules`)) return po.call(this, a); };
  y4.prototype.fail = function (e) { return DV(`norules`) ? !1 : fail.call(this, e); };
  g4 = (e, t) => (t.dev && DEV.o.openall ? !0 : open(e, t));
  let cost = buildCost, chk = planCheck, imp = Sy;
  buildCost = (it, span) => (DV(`freebuild`) ? 0 : cost(it, span));
  planCheck = (R, T, it) => { let e = chk(R, T, it); return e && DV(`freeplace`) && !/^(Tap |That is all|Keep it inside|Too short)/.test(e) && !(BUILDS[it.t].shape === `bridge` && !it.span) ? `` : e; };
  Sy = (t) => { let s = imp(t); return s?.dev && !devOn() ? null : s; };
}

// Moving about
var devGo = (x, z) => {
  let h = l6.hunt, p = l6.player, w = l6.world; if (!h) return; let b = w.terrain.bound - 4; x = X(x, -b, b); z = X(z, -b, b);
  if (p.ride) { p.ride.pos.x = x; p.ride.pos.z = z; } p.pos.set(x, w.groundAt(x, z), z); let G = h.guide; G && (G.T.hop(x - 2.5, z - 3), G.R.hop(x + 2.4, z - 1));
};
var devAhead = (d) => { let p = l6.player, a = p.view.yaw; return [p.pos.x + Math.sin(a) * d, p.pos.z + Math.cos(a) * d]; };
var devSpawn = (sp, o = DEV.o, at) => {
  let h = l6.hunt; if (!h) return []; let n = X(o.spn | 0, 1, 20), [x, z] = at || devAhead(o.spd), list = [];
  for (let i = 0; i < n; i++) { let g = l4(sp, h.r.int(1, 2e9), { sex: o.spsex === `any` ? void 0 : o.spsex, quality: Z(0.68, 1.42, o.trophy / 100), age: Math.min(9, 2.5 + o.trophy / 16) }); g.size *= o.size; g.weight *= o.size ** 3; list.push(g); }
  let H = h.addHerd(sp, x, z, list); for (let a of H.members) { a.susp = 0; a.pos.y = l6.world.terrain.heightAt(a.pos.x, a.pos.z); a.update(0.02, !0); a.update(0.001, !1); } return H.members;
};
// What an animal, or all of them, should do next
var devAct = (list, what) => {
  let h = l6.hunt, T = l6.world.terrain, p = l6.player.pos;
  for (let H of new Set(list.map((a) => a.herd))) {
    let [x, z] = H.center() || [H.x, H.z], t = l6.world.time;
    if (what === `drink`) { let e = (T.flood !== null ? T.shallow : T.ponds.map((q) => { let a = Math.atan2(x - q.x, z - q.z); return [q.x + Math.sin(a) * q.r * 1.02, q.z + Math.cos(a) * q.r * 1.02]; })).slice().sort((m, n) => Math.hypot(m[0] - x, m[1] - z) - Math.hypot(n[0] - x, n[1] - z))[0]; e && ((x = e[0]), (z = e[1])); }
    if (what === `come`) { x = p.x; z = p.z; }
    [`feed`, `rest`, `drink`, `come`].includes(what) && ((H.goal = { type: what === `come` ? `feed` : what, x, z }), (H.until = t + 240));
  }
  for (let a of list) { if (a.dead) continue; a.susp = 0; what === `flee` ? a.flee(p.x, p.z, `herd`) : what === `charge` ? a.charge && ((a.mock = !1), a.charge()) : what === `gone` ? a.remove() : (a.wounded || a.go(`idle`, 0), (a.delayFlee = null)); }
  what === `gone` && (l6.world.animals = l6.world.animals.filter((a) => !a.gone));
};
var devNear = () => (l6.world?.animals || []).filter((a) => !a.dead && !a.gone).map((a) => ({ a, d: a.pos.distanceTo(l6.player.pos) })).sort((x, y) => x.d - y.d);

// ----- What the debug tools draw over the picture -----
var devDraw = (g, dt) => {
  let el = DEV.el, o = DEV.o, on = g.slot === `dev` && (g.state === `hunt` || g.state === `paused` || g.state === `menu`), text = on && (o.fps || o.coords || o.values || o.systems), lines = on && g.hunt && (o.ranges || o.paths || o.solid || o.triggers || o.acoords);
  DEV.ms = (DEV.ms || 16) * 0.95 + Math.min(200, performance.now() - (DEV.last || performance.now() - 16)) * 0.05; DEV.last = performance.now();
  if (!el) { if (!text && !lines) return; el = DEV.el = document.createElement(`div`); el.id = `devhud`; el.innerHTML = `<canvas></canvas><pre></pre>`; document.body.append(el); DEV.cx = el.firstChild.getContext(`2d`); }
  let c = el.firstChild, pre = el.lastChild; el.hidden = !text && !lines; if (el.hidden) return;
  pre.hidden = !text; let h = g.hunt, p = g.player, w = g.world, s = w.sky, T = w.terrain;
  if (text && (DEV.tx = (DEV.tx || 0) - 1) < 0) {
    DEV.tx = 12; let L = [], f = (n, d = 0) => n.toFixed(d);
    o.fps && L.push(`${f(1000 / DEV.ms)} FPS, ${g.renderer.info.render.calls} draws, ${f(g.renderer.info.render.triangles / 1000)}k triangles`);
    o.coords && h && L.push(`You x ${f(p.pos.x, 1)}  z ${f(p.pos.z, 1)}  height ${f(p.pos.y, 1)}  facing ${f(((p.view.yaw * 180) / Math.PI + 720) % 360)}`);
    o.values && L.push(`${s.weatherId}, ${f(Math.floor(s.hour))}:${String(Math.floor((s.hour % 1) * 60)).padStart(2, `0`)}, wind ${f(s.wind, 1)} from ${f(((s.windAngle * 180) / Math.PI + 900) % 360)}, fog ${f(s.w.fog, 2)}, rain ${f(s.w.rain, 2)}`);
    o.systems && L.push(h ? `${h.m.name}: ${h.run.done ? `done` : h.run.failed || h.run.goals.map((q) => `${q.n}/${q.count}`).join(` `) || `free`}\nanimals ${w.animals.length} in ${w.herds.length} herds, bullets ${h.bullets.length}, timers ${h.queue.length}, weather change ${f(h.weatherT)}s${h.guide ? `\nguide ${h.guide.step}${h.guide.herd ? ` after ${h.guide.herd.species}` : ``}` : ``}\ntracks ${w.tracks.list.length}, birds ${w.fliers ? w.fliers.list?.length ?? `on` : 0}, drone ${h.fly ? `up` : `down`}` : `state ${g.state}, map ${g.save.region}`);
    pre.textContent = L.join(`\n`);
  }
  let W = innerWidth, H = innerHeight, k = DEV.cx; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } k.clearRect(0, 0, W, H); if (!lines) return;
  let cam = w.camera, v = (DEV.v ||= new U()), pt = (x, y, z) => { v.set(x, y, z).project(cam); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; };
  let path = (pts, col) => { k.strokeStyle = col; k.beginPath(); let up = !0; for (let q of pts) { let e = pt(...q); e ? (up ? k.moveTo(...e) : k.lineTo(...e), (up = !1)) : (up = !0); } k.stroke(); }, ring = (x, z, r, col, n = 28, y = 0.15) => path(Array.from({ length: n + 1 }, (_, i) => { let a = (i / n) * 6.283, X1 = x + Math.sin(a) * r, Z1 = z + Math.cos(a) * r; return [X1, T.heightAt(X1, Z1) + y, Z1]; }), col);
  k.lineWidth = 1.5; k.font = `600 12px sans-serif`; let near = devNear().slice(0, 24);
  for (let { a, d } of near) {
    if (o.ranges && d < 260) { let N = a.S.senses, l = N.sight * p.visible * p.mod.sight * Z(0.5, 1, s.daylight), F = N.fov, y = a.yaw + a.look * 0.8; path([[a.pos.x, a.eyeY, a.pos.z], ...Array.from({ length: 13 }, (_, i) => { let q = y - F + (i / 12) * F * 2, X1 = a.pos.x + Math.sin(q) * l, Z1 = a.pos.z + Math.cos(q) * l; return [X1, T.heightAt(X1, Z1) + 0.3, Z1]; }), [a.pos.x, a.eyeY, a.pos.z]], a.susp > 0.6 ? `#ff5a3c` : a.susp > 0.2 ? `#ffd23c` : `#9be08a`); p.noise > 0 && ring(a.pos.x, a.pos.z, (p.noise * N.hearing) / 70, `#6ec6ff`); }
    if (o.paths) { let G = a.target || (a.herd.goal && [a.herd.goal.x + a.slot[0], a.herd.goal.z + a.slot[1]]); G && path([[a.pos.x, a.pos.y + 0.5, a.pos.z], [G[0], T.heightAt(G[0], G[1]) + 0.4, G[1]]], a.state === `flee` ? `#ff5a3c` : `#ffffff`); }
    if (o.acoords) { let e = pt(a.pos.x, a.pos.y + a.body.plan.height * a.body.scale + 0.3, a.pos.z); if (e) { let t = `${a.S.short} ${a.state} ${a.pos.x.toFixed(0)}, ${a.pos.z.toFixed(0)}`; k.fillStyle = `#000a`; k.fillRect(e[0] - 2, e[1] - 12, k.measureText(t).width + 4, 15); k.fillStyle = `#fff`; k.fillText(t, ...e); } }
  }
  if (o.solid) { w.veg.near(p.pos.x, p.pos.z, 26, (e) => e.r && ring(e.x, e.z, e.r * 0.8, `#ff9b3c`, 12)); for (let n of w.props.list) { if (Math.hypot(n.x - p.pos.x, n.z - p.pos.z) > 70) continue; for (let [x, z, a, b] of n.boxes || []) { let y = T.heightAt(n.x + x, n.z + z) + 0.2; path([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([i, j]) => [n.x + x + a * i, y, n.z + z + b * j]), `#ff9b3c`); } for (let [x, z, r] of n.posts || []) ring(n.x + x, n.z + z, r || 0.3, `#ff9b3c`, 10); } }
  if (o.triggers) { for (let l of w.region.landmarks) Math.hypot(l.x - p.pos.x, l.z - p.pos.z) < 300 && ring(l.x, l.z, 45, `#d58cff`, 36); let G = h.guide; G?.spot && ring(G.spot.x, G.spot.z, 1.4, `#ffffff`, 16); G?.track && ring(G.track.x, G.track.z, 1.4, `#ffe08a`, 16); ring(w.region.spawn.x, w.region.spawn.z, 12, `#8affc1`, 24); }
};

// ----- The panel -----
var DEVTABS = [[`player`, `Player`], [`god`, `God mode`], [`items`, `Money and gear`], [`maps`, `Maps and missions`], [`animals`, `Animals`], [`sky`, `Weather and time`], [`cars`, `Vehicles and kit`], [`ranch`, `Ranch`], [`debug`, `Debug`]];
var dsw = (k, n, d = ``) => `<div class="ln"><span>${n}${d ? `<br><small class="muted">${d}</small>` : ``}</span><button class="sw" role="switch" aria-checked="${!!DEV.o[k]}" aria-label="${n}" data-do="devflip:${k}"></button></div>`;
var drg = (k, n, lo, hi, st, v, u = ``) => `<label class="ln"><span>${n} <output>${v}${u}</output></span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${v}" data-dev="${k}" data-u="${u}"></label>`;
var dnum = (k, n, v) => `<div class="ln"><label for="dv_${k}">${n}</label><span class="devn"><input type="number" id="dv_${k}" value="${v}" inputmode="numeric"><button class="btn alt sm" data-do="devset:${k}">Set</button></span></div>`;
var dsel = (k, n, list, v) => `<label class="ln"><span>${n}</span><select data-dev="${k}">${list.map(([a, b, g]) => `<option value="${a}" ${String(a) === String(v) ? `selected` : ``}>${b}</option>`).join(``)}</select></label>`;
var dbt = (...l) => `<div class="devb">${l.map(([d, n, c = `alt`]) => `<button class="btn ${c} sm" data-do="${d}">${n}</button>`).join(``)}</div>`;
var spName = (k) => gv[k].name, devSpecies = () => Object.keys(gv).filter((k) => f2[gv[k].plan]).sort((a, b) => spName(a).localeCompare(spName(b))).map((k) => [k, spName(k)]);
Object.assign(o6.prototype, {
  do_devgate() { if (DEV.ok) return this.do_devdoor(); this.show(`devgate`, `<section class="sheet small">${i6(`Developer access`, ``, `settings`)}<div class="body stack"><p>Enter the developer code to open the test tools.</p><label class="stack"><b>Code</b><input type="text" id="devcode" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="btn" data-do="devcheck" style="justify-self:start">Unlock</button><p id="devmsg" role="status"></p></div></section>`); },
  do_devcheck() { let v = this.el.querySelector(`#devcode`).value.trim().toUpperCase(), m = this.el.querySelector(`#devmsg`); if (v !== DEV.code.toUpperCase() && !(DEV.code === DEV_CODE && v === DEV_OLD)) { m.className = `bad`; m.textContent = `That code is not right.`; return; } DEV.ok = !0; devSave(); this.do_devdoor(!0); },
  // The way in and out, with what happens to the save spelled out
  do_devdoor(first) {
    let on = devOn(), has = !!hy(`dev`), b = this.sure === `off`;
    this.show(`devdoor`, `<section class="sheet small">${i6(`Developer mode`, ``, `settings`)}<div class="body stack">${first ? `<p class="good"><b>Code accepted. Developer mode is unlocked on this device.</b></p>` : ``}<p>Developer mode plays in a separate test career. It starts as a copy of yours with everything unlocked. Your real careers are not touched, and you can come back any time.</p>${on ? `<button class="btn" data-do="devpanel">Open the developer panel</button><button class="btn alt" data-do="devleave">Back to my own career</button>` : `<button class="btn" data-do="deventer">${has ? `Continue the test career` : `Start the test career`}</button>`}${has ? `<button class="btn alt" data-do="devfresh">Start the test career over from my career</button>` : ``}<button class="btn alt" data-do="devoff">${b ? `Tap again to turn it off and erase the test career` : `Turn developer mode off`}</button></div></section>`); this.sure = null;
  },
  async do_deventer() { await this.g.devEnter(); this.do_devpanel(); },
  async do_devfresh() { await this.g.devEnter(!0); this.do_devpanel(); },
  async do_devleave() { await this.g.devLeave(); this.menu(); },
  async do_devoff() { if (this.sure0 !== 1) { this.sure0 = 1; this.sure = `off`; return this.do_devdoor(); } this.sure0 = 0; await this.g.devLeave(); _y(`dev`); DEV.ok = !1; DEV.o = { ...DEV0 }; devSave(); this.do_settings(); },
  do_devpanel(tab) { if (!devOn()) return; tab && (DEV.tab = tab); let g = this.g; g.state === `hunt` && g.pause(); let t = DEV.tab, h = g.hunt; this.show(`dev`, `<section class="sheet devp">${i6(`Developer`, ``, `devclose`)}<nav class="tabs" aria-label="Developer sections">${DEVTABS.map(([k, n]) => `<button data-do="devpanel:${k}" aria-selected="${k === t}">${n}</button>`).join(``)}</nav><div class="body">${this[`dev_` + t](g, h)}</div></section>`); this.el.querySelector(`.tabs [aria-selected=true]`)?.scrollIntoView({ block: `nearest`, inline: `center` }); },
  devAgain() { let b = this.el.querySelector(`.body`)?.scrollTop || 0; this.do_devpanel(); this.el.querySelector(`.body`).scrollTop = b; },
  do_devclose() { this.g.hunt ? this.do_resume() : this.menu(); },
  needHunt: `<p class="lead">Start a hunt to use the rest of this page.</p>`,
  dev_player(g, h) { let s = g.save; return `<p class="lead">You are in the test career. Nothing here changes your own careers.</p>${dsw(`god`, `Invincible`, `Charging animals cannot hurt you`)}${dsw(`breath`, `Endless breath`, `Hold steady as long as you like. Running never tires you in this game.`)}${dsw(`ammo`, `Endless spare ammunition`)}${dsw(`noreload`, `Never reload`)}${dsw(`norules`, `No hunting rules`, `No fines, and missions cannot fail`)}${dsw(`openall`, `Open every mission`)}<h3>Test career</h3>${g.hunt ? `<p class="muted">End the hunt to leave developer mode.</p>` : dbt([`devleave`, `Back to my own career`, ``], [`devfresh`, `Start over from my career`])}<h3>Developer code</h3><div class="ln"><label for="dv_code">Code on this device</label><span class="devn"><input type="text" id="dv_code" value="${e6(DEV.code)}"><button class="btn alt sm" data-do="devset:code">Set</button></span></div>`; },
  dev_god() { return `${dbt([`devall:1`, `Enable all`, ``], [`devall:0`, `Disable all`], [`devreset`, `Reset developer settings`])}<p class="muted">Enable all turns on the powers below. Debug drawings stay as they are.</p>${[[`god`, `Invincible`], [`breath`, `Endless breath`], [`ammo`, `Endless spare ammunition`], [`noreload`, `Never reload`], [`norules`, `No hunting rules`], [`money`, `Endless money`], [`openall`, `Open every mission`], [`undetect`, `Animals never notice you`], [`battery`, `Drone battery never runs down`], [`freebuild`, `Ranch building is free`], [`instant`, `Ranch projects finish at once`], [`freeplace`, `Build anywhere on the ranch`]].map((e) => dsw(...e)).join(``)}`; },
  dev_items(g) { let s = g.save; return `${dsw(`money`, `Endless money`)}${dnum(`money`, `Money`, s.money)}${dnum(`xp`, `XP (level ${r4(s.xp)})`, s.xp)}${dnum(`rep`, `Reputation`, s.rep)}${dsel(`rank`, `Career rank`, RANKS.map((r, i) => [i, r.name || r[0]]), s.rank)}${dbt([`devmax`, `Unlock everything again`, ``])}<p class="muted">${s.devGot?.length || 0} of the ${s.owned.length} things in your locker came from developer mode, and the shop marks them.</p>${dbt([`devstrip`, `Take back what developer mode gave me`], ...(g.hunt ? [] : [[`shop:weapon`, `Open the shop`], [`wear`, `Open the wardrobe`]]))}`; },
  dev_maps(g, h) { let reg = (k) => Tv[k]?.tab || Tv[k]?.name, m = DEV.mis && T2[DEV.mis] ? DEV.mis : `free`; return `${dsel(`mis`, `Mission`, Object.entries(T2).filter(([k, e]) => e.name).map(([k, e]) => [k, e.open ? `Free hunt here` : `${reg(e.region || `texas`)}: ${e.name}`]), m)}${dbt([`devgo`, `Start it`, ``])}${dsel(`reg`, `Map`, Object.keys(Tv).map((k) => [k, reg(k)]), g.save.region)}${dbt([`devmap`, `Go there`])}${h ? `<h3>${h.m.name}</h3>${h.run.goals.map((q, i) => `<div class="ln"><span>${q.text}: ${q.n} of ${q.count}</span><button class="btn alt sm" data-do="devgoal:${i}">Add one</button></div>`).join(``) || `<p class="muted">A free hunt has no goals.</p>`}${dbt(...(h.run.goals.length ? [[`devdone`, `Complete it`, ``]] : []), [`devredo`, `Restart it`])}<h3>Teleport</h3>${dsel(`mark`, `Place`, [[``, `Choose a place`], ...g.world.region.landmarks.map((l, i) => [i, l.name])], ``)}<div class="ln"><span>x and z</span><span class="devn"><input type="number" id="dv_x" value="${Math.round(g.player.pos.x)}" aria-label="x"><input type="number" id="dv_z" value="${Math.round(g.player.pos.z)}" aria-label="z"><button class="btn alt sm" data-do="devxz">Go</button></span></div>${dbt([`devway`, h.waypoint ? `Go to my waypoint` : `Set a waypoint on the map first`])}` : ``}<h3>Records</h3>${dbt([`devclear`, `Forget all finished missions`])}`; },
  dev_animals(g, h) { let o = DEV.o, n = h ? devNear().slice(0, 25) : [], sel = n.find((e) => e.a.id === DEV.pick) || n[0]; DEV.pick = sel?.a.id; return `${dsw(`undetect`, `Animals never notice you`)}${dsw(`freeze`, `Freeze every animal`)}${drg(`aware`, `How alert they are`, 0, 3, 0.1, o.aware, `x`)}<h3>Add animals</h3>${dsel(`spsp`, `Animal`, devSpecies(), o.spsp)}${dsel(`spsex`, `Sex`, [[`m`, `Male`], [`f`, `Female`], [`any`, `Mixed`]], o.spsex)}${drg(`spn`, `How many`, 1, 12, 1, o.spn)}${drg(`spd`, `How far ahead`, 10, 200, 5, o.spd, ` m`)}${drg(`trophy`, `Trophy quality`, 0, 100, 5, o.trophy, `%`)}${drg(`size`, `Body size`, 0.5, 2, 0.05, o.size, `x`)}${h ? `${dbt([`devspawn`, `Add them`, ``])}<h3>One animal</h3>${sel ? `${dsel(`pick`, `Nearest first`, n.map(({ a, d }) => [a.id, `${a.g.detail || a.S.name}, ${Math.round(d * p4)} yd, ${a.state}`]), sel.a.id)}${dbt([`devone:bring`, `Bring it here`], [`devone:visit`, `Go to it`], [`devone:remake`, `Apply size and quality`], [`devone:gone`, `Remove it`])}${dbt([`devone:feed`, `Feed`], [`devone:drink`, `Drink`], [`devone:rest`, `Rest`], [`devone:come`, `Walk to me`], [`devone:flee`, `Run away`], ...(sel.a.S.danger ? [[`devone:charge`, `Charge`]] : []))}` : `<p class="muted">No animals on the map.</p>`}<h3>Every animal</h3>${dbt([`devevery:feed`, `Feed`], [`devevery:drink`, `Drink`], [`devevery:rest`, `Rest`], [`devevery:flee`, `Run away`], [`devevery:gone`, `Remove all`])}` : this.needHunt}`; },
  dev_sky(g, h) { let s = g.world.sky, o = DEV.o; return `${dsel(`fest`, `Holiday event`, [[``, `By date`], [`off`, `None`], ...Object.entries(FESTS).map(([k, F]) => [k, F.name])], g.festPick || ``)}${h ? `${drg(`hour`, `Time of day`, 0, 23.9, 0.1, s.hour.toFixed(1), `h`)}${dsw(`pause`, `Stop the clock`)}${dsel(`wx`, `Weather`, Object.keys(tv).map((k) => [k, tv[k].name]), s.weatherId)}${dsel(`sea`, `Season`, (SEA.af ? SEA_A : SEA_N).map((e, i) => [i, `${i + 1}. ${e.n}`]), SEA.p)}${drg(`wet`, `Wet ground`, 0, 1, 0.05, (g.world.wet || 0).toFixed(2))}${drg(`wspd`, `Wind speed`, 0, 12, 0.2, s.windSpeed.toFixed(1))}${drg(`wdir`, `Wind direction`, 0, 360, 5, Math.round(((s.windAngle * 180) / Math.PI + 720) % 360), `°`)}${dsw(`holdsky`, `Keep this weather and wind`)}` : this.needHunt}${drg(`haze`, `How far you can see`, 0.1, 3, 0.1, o.haze, `x`)}${dsw(`norain`, `Hide falling rain`)}${dsw(`nograss`, `Hide grass`)}`; },
  dev_cars(g, h) { return h ? `${dsel(`gun`, `Weapon in hand`, Object.keys(ry).map((k) => [k, ry[k].name]), g.player.weaponId)}${dsel(`car`, `Vehicle`, [[``, `Choose one`], ...Object.keys(VEH).map((k) => [k, VEH[k].name]), ...(g.world.region.utv.truck ? [[`truck`, `Safari truck`]] : [])], ``)}<p class="muted">Picking a vehicle parks it beside you with every upgrade fitted.</p>${dsw(`battery`, `Drone battery never runs down`, `The test career owns the long range drone and every camera`)}${dbt([`devfly`, h.fly ? `Land the drone` : `Launch the drone`], [`devfill`, `Refill ammunition`])}` : `${this.needHunt}${dbt([`shop:weapon`, `Open the shop`], [`wear`, `Open the wardrobe`], [`garage`, `Open the garage`])}`; },
  dev_ranch(g, h) { let s = g.save, R = s.ranch, own = allLand(s).map((r) => r.plot); return `${dsw(`freebuild`, `Building is free`)}${dsw(`instant`, `Projects finish at once`)}${dsw(`freeplace`, `Build anywhere`, `Ignores slope, water and spacing. A bridge still needs a gap to cross.`)}${dsw(`money`, `Endless money`)}${h ? `<p class="lead">End the hunt to change your land.</p>` : `${dbt([`devland`, own.length < Object.keys(PLOTS).length ? `Own every property` : `You own every property`, ``], [`ranch`, `Open my ranch`])}${R ? `${dsel(`stk`, `Add to ${e6(R.name)}`, Object.keys(STOCK).map((k) => [k, gv[k].name]), DEV.stk || Object.keys(STOCK)[0])}${dbt([`devstock:m`, `Add a male`], [`devstock:f`, `Add a female`], [`devready`, `Finish every project now`], [`devshow:fall`, `Open the November show`], [`devshow:spring`, `Open the April show`])}<p class="muted">${R.animals.length} animals and ${R.items.length} projects on this land.</p>` : ``}`}`; },
  dev_debug(g, h) { return `${dsw(`fps`, `Frame rate`)}${dsw(`coords`, `Your position`)}${dsw(`values`, `Weather and wind numbers`)}${dsw(`systems`, `Running systems`)}${dsw(`acoords`, `Animal positions`)}${dsw(`ranges`, `What animals can see and hear`, `Green calm, yellow uneasy, red alarmed. Blue is how far your noise carries.`)}${dsw(`paths`, `Where animals are heading`)}${dsw(`solid`, `Solid things`)}${dsw(`triggers`, `Mission places`, `Landmarks, camp, the tracks and the guide's next spot`)}${h ? dbt([`devredo`, `Reset the surroundings`], [`devload`, `Load the map again`]) : ``}`; },
  do_devflip(k) { DEV.o[k] = !DEV.o[k]; devSave(); this.devAgain(); },
  do_devall(v) { for (let k of [`god`, `breath`, `ammo`, `noreload`, `norules`, `money`, `openall`, `undetect`, `battery`, `freebuild`, `instant`, `freeplace`]) DEV.o[k] = v === `1`; devSave(); this.devAgain(); },
  do_devreset() { DEV.o = { ...DEV0 }; devSave(); this.devAgain(); },
  do_devset(k) { let s = this.g.save, v = this.el.querySelector(`#dv_` + k).value; if (k === `code`) { v = v.trim(); if (v.length >= 4) { DEV.code = v; devSave(); } } else { v = X(Math.round(+v || 0), 0, 999999999); s[k] = v; this.g.persist(); } this.devAgain(); },
  do_devmax() { devUnlock(this.g.save); this.g.persist(); this.devAgain(); },
  do_devstrip() { let s = this.g.save; s.owned = s.owned.filter((k) => !s.devGot.includes(k)); s.devGot = []; s.owned.includes(s.weapon) || (s.weapon = s.owned.find((k) => ry[k])); this.g.persist(); this.devAgain(); },
  async do_devgo() { this.close(); await this.g.devStart(DEV.mis && T2[DEV.mis] ? DEV.mis : `free`); },
  async do_devmap() { this.g.hunt ? ((this.g.save.region = DEV.reg || this.g.save.region), this.close(), await this.g.devStart(`free`)) : DEV.reg && DEV.reg !== this.g.save.region && (await this.g.travel(DEV.reg), this.do_devpanel()); },
  do_devgoal(i) { let r = this.g.hunt.run, q = r.goals[i]; q.n = Math.min(q.count, q.n + 1); r.check() && this.g.hunt.complete(); this.devAgain(); },
  do_devdone() { let h = this.g.hunt, r = h.run; r.failed = null; r.goals.forEach((q) => (q.n = q.count)); r.check(); this.do_resume(); h.complete(); },
  async do_devredo() { this.close(); await this.g.devStart(this.g.hunt.run.id); },
  async do_devload() { this.close(); await this.g.devStart(this.g.hunt.run.id, !0); },
  do_devclear() { this.g.save.missions = {}; this.g.persist(); this.devAgain(); },
  do_devxz() { devGo(+this.el.querySelector(`#dv_x`).value || 0, +this.el.querySelector(`#dv_z`).value || 0); this.do_resume(); },
  do_devway() { let w = this.g.hunt.waypoint; w && (devGo(w.x, w.z), this.do_resume()); },
  do_devspawn() { devSpawn(DEV.o.spsp); this.do_resume(); this.g.hud.toast(`Added ${DEV.o.spn} ${spName(DEV.o.spsp).toLowerCase()} ahead of you.`, `good`); },
  do_devone(what) {
    let a = this.g.world.animals.find((e) => e.id === DEV.pick); if (!a) return this.devAgain(); let [x, z] = devAhead(Math.max(12, a.body.scale * 12));
    if (what === `bring`) { a.pos.x = x; a.pos.z = z; a.pos.y = this.g.world.terrain.heightAt(x, z); a.herd.goal = { type: `feed`, x, z }; a.herd.until = this.g.world.time + 120; a.go(`idle`, 0); a.susp = 0; return this.do_resume(); }
    if (what === `visit`) { devGo(a.pos.x + 12, a.pos.z + 12); this.g.player.cam.yaw = Math.atan2(a.pos.x - this.g.player.pos.x, a.pos.z - this.g.player.pos.z); return this.do_resume(); }
    if (what === `remake`) { let at = [a.pos.x, a.pos.z], sp = a.g.species; devAct([a], `gone`); let [b] = devSpawn(sp, { ...DEV.o, spn: 1, spsex: a.g.sex }, at); DEV.pick = b.id; return this.do_resume(); }
    devAct([a], what); what === `gone` ? this.devAgain() : this.do_resume();
  },
  do_devevery(what) { devAct(this.g.world.animals.filter((a) => !a.dead && !a.gone), what); this.do_resume(); },
  do_devfly() { this.do_resume(); this.g.hunt.toggleDrone(); },
  do_devfill() { let p = this.g.player; p.ammo = p.weapon.mag; this.g.hunt.reserve = p.weapon.mag * (p.weapon.pellets ? 8 : 5); this.do_resume(); },
  do_devland() { let s = this.g.save, m = s.money; for (let k of Object.keys(PLOTS)) { s.money = 1e9; let x = s.xp; s.xp = Math.max(s.xp, n4(40)); buyLand(s, k); s.xp = x; } s.money = m; this.g.persist(); this.devAgain(); },
  do_devstock(sex) { let R = this.g.save.ranch, k = DEV.stk || Object.keys(STOCK)[0], a = newAnimal(R, ranchRng(), k, sex, STOCK[k].mature + 1, 1.1); a.h = 0.95; R.animals.push(a); note(R, `Added a ${gv[k].short.toLowerCase()} from developer mode.`); this.g.persist(); this.devAgain(); },
  do_devshow(k) { let R = this.g.save.ranch; if (!SHOWS[k]) return; R.show = { k, y: showYear(R), till: R.day + SHOWOPEN, done: {} }; this.g.persist(); this.devAgain(); },
  do_devready() { devFinish(this.g.save.ranch); this.g.persist(); this.devAgain(); },
});
var devFinish = (R) => { if (!R) return; for (let i of R.items) i.ready = Math.min(i.ready, R.day); if (R.fenceJob) { R.fence = R.fenceJob.k; R.fenceJob = null; } };
{
  let U1 = o6.prototype, set = U1.do_settings, show = U1.show, pb = U1.do_fence;
  U1.do_settings = function (...a) { let r = set.apply(this, a); this.el.querySelector(`.body`).insertAdjacentHTML(`beforeend`, `<div class="ln"><span>Developer access<br><small class="muted">Test tools, kept in a separate career</small></span><button class="btn alt sm" data-do="${devOn() ? `devpanel` : `devgate`}" ${this.g.hunt && !devOn() ? `disabled` : ``}>Open</button></div>`); return r; };
  U1.show = function (e, t) { DV(`instant`) && this.g.save.ranch && devFinish(this.g.save.ranch); return show.call(this, e, t); };
  // Sliders and lists act while you drag them
  let on = (ev) => {
    let k = ev.target.dataset?.dev; if (!k || !devOn()) return; let v = ev.target.value, g = l6, s = g.world.sky, o = DEV.o, h = g.hunt, num = ev.target.type === `range`; num && ((v = +v), (ev.target.closest(`label`).querySelector(`output`).textContent = v + (ev.target.dataset.u || ``)));
    if (k === `hour`) { s.hour = v; } else if (k === `wspd`) s.windSpeed = v; else if (k === `wdir`) s.windAngle = (v * Math.PI) / 180;
    else if (k === `wet`) { g.world.wet = +v; } else if (k === `fest`) { g.festPick = v || null; } else if (k === `sea`) { seaSet(g.world, X(+v | 0, 0, 7)); } else if (k === `wx`) { s.setWeather(v, !0); h && (h.weatherT = 400); } else if (k === `rank`) { g.save.rank = +v; g.persist(); } else if (k === `mis` || k === `reg` || k === `stk`) DEV[k] = v; else if (k === `pick`) DEV.pick = +v;
    else if (k === `mark`) { let l = g.world.region.landmarks[+v]; if (v !== `` && l) { devGo(l.x + 9, l.z + 9); g.ui.do_resume(); } } else if (k === `gun`) { let c = g.player.calls; g.player.equip(g.save, v); g.player.calls = c; h.reserve = g.player.weapon.mag * (g.player.weapon.pellets ? 8 : 5); }
    else if (k === `car`) { if (!v) return; let R = g.world.region.utv, [x, z] = devAhead(4), a = g.player.view.yaw; h.car.remove(); g.player.ride = null; h.car = new SideBySide(g.world, v === `truck` ? { ...R, x, z, yaw: a } : { x, z, yaw: a, veh: { k: v, V: VEH[v], up: Object.keys(VUP), paint: VEH[v].paint } }); g.ui.do_resume(); }
    else if (k in DEV0) { o[k] = v; devSave(); }
  };
  document.addEventListener(`input`, on);
  addEventListener(`keydown`, (e) => { if (!devOn() || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === `Backquote` || e.code === `F2`) { e.preventDefault(); l6.ui.name === `dev` ? l6.ui.do_devclose() : (l6.state === `hunt` && !l6.hunt.cine) || !l6.hunt ? l6.ui.do_devpanel() : 0; } else if (e.code === `Escape` && l6.ui.name === `dev` && l6.hunt) l6.ui.do_devclose(); });
  let b = document.createElement(`button`); b.id = `devbtn`; b.textContent = `DEV`; b.setAttribute(`aria-label`, `Open the developer panel`); b.addEventListener(`click`, () => { l6.ui.name === `dev` ? l6.ui.do_devclose() : (l6.state === `hunt` && !l6.hunt.cine) || (!l6.hunt && l6.ui.name) ? l6.ui.do_devpanel() : 0; }); document.body.append(b);
}
// Herd numbers and crossings, for the living maps
{
  let P = o6.prototype, was = P.dev_animals;
  P.dev_animals = function (g, h) { let reg = regionKey(g.world.region), D = ROADS[reg]; return was.call(this, g, h) + (g.world.region.ranch ? `` : `<h3>Herds on this map</h3><p class="muted">Counts from your next hunt here.</p>${dbt([`devherds:0.3`, `Very thin`, ``], [`devherds:1`, `Normal`, ``], [`devherds:1.4`, `Crowded`, ``])}${D ? dbt([`devcross`, g.crossPick ? `Let the ${D.name} follow the season` : `Always show the ${D.name}`, ``]) : ``}`); };
  P.do_devherds = function (v) { let reg = regionKey(this.g.world.region), M = popOf(this.g.save, reg); for (let k in M) M[k][0] = M[k][3] = X(+v || 1, 0.2, 1.45); this.g.persist(); this.devAgain(); };
  P.do_devcross = function () { this.g.crossPick = !this.g.crossPick; this.devAgain(); };
}
