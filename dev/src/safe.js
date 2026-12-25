// ===== Careers that survive: a second copy, damage repair, and hunts that were cut short =====
// The career is written to localStorage as always, so older versions still read it. A second copy goes to a bigger, slower store:
// a database in the browser, files on the phone in the app (host.js swaps `store`). When the game starts, the newest good copy wins.
var SAFE = { store: null, on: !1, top: {}, seen: {}, note: null, wait: {}, last: {}, told: 0, cut: null };
var SAFE_OLD = 3;
SAFE.store = {
  db: null,
  /* The label below is where backup copies already live on players' devices. It keeps the old name on purpose: a new one would lose them. */
  open() { return (this.db ||= new Promise((ok, no) => { let q = indexedDB.open(`hunting-grounds`, 1); q.onupgradeneeded = () => q.result.createObjectStore(`careers`); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => no(q.error); })); },
  async run(mode, f) { let db = await this.open(); return new Promise((ok, no) => { let t = db.transaction(`careers`, mode), out = f(t.objectStore(`careers`)); t.oncomplete = () => ok(out?.result); t.onerror = t.onabort = () => no(t.error); }); },
  async read(slot) { let r = await this.run(`readonly`, (s) => s.get(`c${slot}`)); return r ? [r.now, ...(r.old || [])].filter(Boolean) : []; },
  // keep: put the copy that is there now on the shelf of earlier copies first
  write(slot, rec, keep) { return this.run(`readwrite`, (s) => { let q = s.get(`c${slot}`); q.onsuccess = () => { let r = q.result || { old: [] }; keep && r.now && r.now.s !== rec.s && (r.old = [r.now, ...r.old].slice(0, SAFE_OLD)); r.now = rec; s.put(r, `c${slot}`); }; }); },
  wipe(slot) { return this.run(`readwrite`, (s) => { s.delete(`c${slot}`); }); },
  hurt(slot, text) { return this.run(`readwrite`, (s) => { s.put({ at: Date.now(), s: text }, `hurt${slot}`); }); },
};
// Special ammunition is kept under the name of its caliber. These names were shortened, so what was already bought moves with them.
var OLDCAL = { '.243 Win': `.243`, '.308 Win': `.308`, '.300 Win Mag': `.300 magnum`, '.375 H&H Magnum': `.375 magnum`, '.416 Rigby': `.416`, '.470 Nitro Express': `.470` };
{ let fix = py; py = function (e) { let n = fix(e); if (n?.rounds) for (let k of Object.keys(n.rounds)) { let [c, l] = k.split(`|`), to = OLDCAL[c]; to && ((n.rounds[`${to}|${l}`] = Math.min(400, (n.rounds[`${to}|${l}`] || 0) + n.rounds[k])), delete n.rounds[k]); } return n; }; }
SAFE.parse = (text) => { try { return py(JSON.parse(text)); } catch { return null; } };
// Look at both copies of every career before the game opens one
SAFE.start = async function () {
  let read = Promise.all([1, 2, 3].map((n) => this.store.read(n))), all = null;
  try { all = await Promise.race([read, new Promise((r) => setTimeout(r, this.patience || 3500, null))]); } catch {}
  this.on = !!all; let back = [];
  for (let n of [1, 2, 3]) {
    let raw = null; try { raw = ly.getItem(sy(n)); } catch {} let cur = raw ? this.parse(raw) : null, L = (all?.[n - 1] || []).filter((r) => r && typeof r.s == `string`), best = null;
    for (let r of [...L].sort((a, b) => b.at - a.at)) if (this.parse(r.s)) { best = r; break; }
    this.seen[n] = L.length; this.top[n] = Math.max(cur?.at || 0, best?.at || 0);
    if (!cur && raw) { try { await this.store.hurt(n, raw); } catch {} }
    if (best && (!cur || best.at > (cur.at || 0))) { try { ly.setItem(sy(n), best.s); } catch {} back.push([n, best.at]); cur || (this.note = { slot: n, at: best.at, hurt: !!raw }); }
    else if (!cur && raw) this.note = { slot: n, at: 0, hurt: !0 };
    // This session starts from a good copy, so keep it
    this.last[n] = 0;
  }
  if (back.length && !vy()) { back.sort((a, b) => b[1] - a[1]); try { ly.setItem(`hg_last`, String(back[0][0])); } catch {} }
  try { let c = JSON.parse(ly.getItem(`hg_open`)); c && Date.now() - c.at < 1728e5 && Tv[c.r] && (this.cut = c); } catch {}
};
SAFE.push = function (slot) {
  clearTimeout(this.wait[slot]); this.wait[slot] = 0; if (!this.on) return Promise.resolve(!1);
  let s = this.next?.[slot]; if (!s) return Promise.resolve(!1); this.next[slot] = null; let now = Date.now(), keep = now - (this.shelf?.[slot] || 0) > 18e5; keep && ((this.shelf ||= {})[slot] = now); this.last[slot] = now;
  return this.store.write(slot, s, keep).then(() => !0, () => { this.bad = !0; return !1; });
};
{
  let put = gy, del = _y, boot = l6.boot;
  gy = function (slot, s) {
    if (slot === `dev` || !s) return put(slot, s);
    s.at = Math.max(Date.now(), (s.at || 0) + 1, (SAFE.top[slot] || 0) + 1); SAFE.top[slot] = s.at;
    let ok = put(slot, s), text; try { text = ok ? ly.getItem(sy(slot)) : JSON.stringify(s); } catch {}
    text && ((SAFE.next ||= {})[slot] = { at: s.at, s: text });
    if (SAFE.on && text) { if (!ok || document.hidden || Date.now() - (SAFE.last[slot] || 0) > 15e3) SAFE.push(slot).then((k) => { !ok && !k && SAFE.tell(); }); else SAFE.wait[slot] ||= setTimeout(() => SAFE.push(slot), 15e3); }
    else ok || SAFE.tell();
    return ok;
  };
  _y = function (slot) { del(slot); clearTimeout(SAFE.wait[slot]); SAFE.wait[slot] = 0; SAFE.next && (SAFE.next[slot] = null); SAFE.on && SAFE.store.wipe(slot).catch(() => {}); };
  Object.getPrototypeOf(l6).boot = async function () { try { await SAFE.start(); } catch (e) { console.warn(e); } return boot.call(this); };
  addEventListener(`pagehide`, () => [1, 2, 3].forEach((n) => SAFE.push(n)));
}
// Neither copy could be written: say so, instead of losing the career quietly
SAFE.tell = function () { this.full = !0; if (performance.now() < this.told) return; this.told = performance.now() + 12e4; l6.state === `hunt` ? l6.hud?.toast(`This device is out of room, so the game cannot save.`, `bad`) : l6.ui?.name === `menu` && l6.ui.menu(); };

// ----- Hunts cut short: a phone may close a game that waits in the background -----
SAFE.mark = function (h) {
  let g = l6, m = h.run.id; if (h.ended || g.slot === `dev` || h.w.region.ranch || !T2[m] || h.run.failed) return;
  let c = { slot: g.slot, at: Date.now(), m, r: regionKey(h.w.region), h: +h.w.sky.hour.toFixed(2), x: h.w.sky.weatherId, sp: SEA.p, d: h.diffK, p: h.popK, y: h.payK, wi: h.run.wish, n: h.run.goals.map((q) => q.n), t: Math.round(h.run.time || 0), k: [...h.run.kinds], st: h.stat, l: h.lvl0, hl: h.haul.map((e) => e.date), paid: h.payout || null, pos: [+h.p.pos.x.toFixed(1), +h.p.pos.z.toFixed(1)], mv: Math.round(h.p.moved || 0) };
  m === `snap` && (c.snap = T2.snap); try { ly.setItem(`hg_open`, JSON.stringify(c)); } catch {}
};
SAFE.clear = function () { this.cut = null; try { ly.removeItem(`hg_open`); } catch {} };
{
  let go = l6.startHunt, end = l6.endHunt, save = l6.persist, up = u3.prototype.update;
  Object.getPrototypeOf(l6).startHunt = function (o) { this.slot === `dev` || SAFE.clear(); let r = go.call(this, o); this.hunt && SAFE.mark(this.hunt); return r; };
  Object.getPrototypeOf(l6).endHunt = function () { let r = end.call(this); this.slot === `dev` || SAFE.clear(); SAFE.on && SAFE.push(this.slot); return r; };
  Object.getPrototypeOf(l6).persist = function () { let r = save.call(this); this.hunt && SAFE.mark(this.hunt); return r; };
  u3.prototype.update = function (e) { (this.markT = (this.markT || 0) + e) > 10 && ((this.markT = 0), SAFE.mark(this)); return up.call(this, e); };
}
{
  let P = o6.prototype, menu = P.menu, saves = P.do_saves, when = (t) => new Date(t).toLocaleString([], { month: `short`, day: `numeric`, hour: `numeric`, minute: `2-digit` });
  P.menu = function () {
    let r = menu.call(this), h = this.el.querySelector(`.home h1`), c = SAFE.cut, n = SAFE.note, L = ``; if (!h) return r;
    n && (L += `<div class="newv say">${n.at ? `<b>Career ${n.slot} is back.</b> The file was ${n.hurt ? `damaged` : `missing`}, so the game opened your copy from ${when(n.at)}.` : `<b>Career ${n.slot} could not be read.</b> A copy of the damaged file was kept.`} <button data-do="safeok">OK</button></div>`);
    SAFE.full && (L += `<div class="newv say"><b>The game cannot save.</b> This device is out of room. Free some up, or copy your save code from Saved careers.</div>`);
    c && c.slot === this.g.slot && (c.m === `client` || c.m === `snap` || T2[c.m]) && (L += `<div class="newv say"><b>Your last hunt was cut short.</b> ${e6(c.m === `client` ? `Client job` : c.m === `snap` ? `Photo safari` : T2[c.m].name)}, ${Tv[c.r].tab || Tv[c.r].name}. <button data-do="huntback">Go back to it</button><button data-do="huntgone">Let it go</button></div>`);
    L && h.insertAdjacentHTML(`afterend`, L); return r;
  };
  P.do_safeok = function () { SAFE.note = null; this.menu(); };
  P.do_huntgone = function () { SAFE.clear(); this.menu(); };
  // The land, the light, the list and the clock are as you left them. The herds have moved on, as they do.
  P.do_huntback = async function () {
    let c = SAFE.cut, g = this.g, s = g.save; if (!c || c.slot !== g.slot) return this.menu(); SAFE.clear();
    if (c.m === `client`) { let J = jobsOf(s); if (!J.client || J.client.done) return this.menu(); setClient(J.client); } c.m === `snap` && c.snap && (T2.snap = c.snap); if (!T2[c.m] || !tripPaid(s, c.r)) return this.menu();
    if (s.region !== c.r || g.world.region.ranch) await g.travel(c.r);
    g.seaPick = c.sp; g.startHunt({ mission: c.m, weapon: s.weapon, hour: c.h, weather: c.x, diff: c.d, pop: c.p, payK: c.y, wish: c.wi });
    let h = g.hunt, R = h.run; R.goals.forEach((q, i) => { q.n = Math.min(q.count, Math.max(0, c.n?.[i] | 0)); }); c.t > 0 && (R.time = c.t); R.kinds = new Set(c.k || []); c.paid && ((R.done = !0), (h.payout = c.paid));
    Object.assign(h.stat, c.st); h.lvl0 = c.l ?? h.lvl0; h.haul = (c.hl || []).map((d) => s.journal.find((e) => e.date === d)).filter(Boolean); h.p.moved = c.mv || 0;
    if (!h.guide && c.pos && c.pos.every(Number.isFinite) && h.w.terrain.waterDepth(c.pos[0], c.pos[1]) < 0.4) h.p.spawn(c.pos[0], c.pos[1], Math.PI);
    SAFE.mark(h); g.hud.toast(`Back where you left off. The herds have moved since.`);
  };
  // Earlier copies, on the saved careers page
  P.do_saves = function (...a) {
    let r = saves.apply(this, a), g = this.g, slot = g.slot, box = this.el.querySelector(`#code`)?.closest(`.stack`); if (!box || slot === `dev` || !SAFE.on) return r;
    SAFE.store.read(slot).then((L) => {
      if (this.name !== `saves` || g.slot !== slot) return; let ok = L.slice(1).map((e) => [e, SAFE.parse(e.s)]).filter((e) => e[1]); SAFE.list = ok.map((e) => e[0]); if (!ok.length) return; this.el.querySelector(`.older`)?.remove();
      box.insertAdjacentHTML(`beforebegin`, `<div class="stack older" style="margin-top:18px"><b>Earlier copies of this career</b>${ok.map(([e, s], i) => `<div class="ln"><span>${when(e.at)}<br><small class="muted">Level ${r4(s.xp)}, ${t6(s.money)}, ${s.journal.length} tagged</small></span><button class="btn alt sm" data-do="older:${i}">${this.oldAsk === i ? `Tap again to go back` : `Go back to this`}</button></div>`).join(``)}</div>`);
    }).catch(() => {}); return r;
  };
  P.do_older = async function (i) {
    i = +i; let g = this.g, e = SAFE.list?.[i]; if (!e) return; if (this.oldAsk !== i) { this.oldAsk = i; return this.do_saves(); } this.oldAsk = null; let s = SAFE.parse(e.s); if (!s) return;
    g.persist(); (SAFE.shelf ||= {})[g.slot] = 0; await SAFE.push(g.slot); (SAFE.shelf ||= {})[g.slot] = 0; g.save = s; g.persist(); await SAFE.push(g.slot); g.ranchKey = 0; await g.rebuild(); this.do_saves();
  };
}
