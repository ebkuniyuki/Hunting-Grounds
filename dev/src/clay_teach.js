// ===== The walk-through: first it shows you, then you do it =====
// A lesson is a list of steps. on() runs once, run(dt) every frame until it returns true. While the game shows something, a hand on the screen makes the same moves your thumb will.
var Coach = class {
  constructor(q, steps) {
    this.q = q; this.i = -1; this.steps = steps; this.rate = 1; this.t = 0; const d = document.createElement(`div`); d.className = `ctip`; d.innerHTML = `<div><small></small><b></b><span></span></div><button class="btn alt sm" data-c="skip">Skip</button>`; q.el.append(d); this.d = d; const h = document.createElement(`div`); h.className = `chand`; h.innerHTML = `<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M23 44V14a6 6 0 0 1 12 0v22l15 4c5 1.500 8 5 7 10l-3 16c-1 6-5 10-11 10H32c-4 0-7-2-10-5L8 53c-3-4 2-9 6-6z"/></svg><i></i>`; h.hidden = !0; q.el.append(h); this.h = h; this.k = document.createElement(`div`); this.k.className = `cgoal`; this.k.hidden = !0; q.el.append(this.k); q.el.classList.add(`lesson`); q.S.field && q.el.classList.add(`field`);
  }
  say(b, s = ``) { const [n, a, c] = [this.d.querySelector(`small`), this.d.querySelector(`b`), this.d.querySelector(`span`)]; n.textContent = `Step ${Math.min(this.i + 1, this.steps.length)} of ${this.steps.length}`; a.textContent = b; c.textContent = s; }
  tick(dt) { if (this.over) return 1; if (this.i < 0) { this.i = 0; this.go(); } this.t += dt; const s = this.steps[this.i]; if (s.run(this.q, this, dt) === !0) { s.off?.(this.q, this); this.i++; if (this.i >= this.steps.length) this.finish(1); else this.go(); } return this.rate; }
  go() { this.t = 0; this.rate = 1; this.at = {}; this.hide(); const s = this.steps[this.i]; this.q.locked1 = s.show ? 1 : 0; this.say(s.b, s.s); s.on?.(this.q, this); }
  press() { return this.steps[this.i]?.press ? this.steps[this.i].press(this.q, this) !== !1 : !0; }
  hide() { this.h.hidden = !0; this.k.hidden = !0; this.q.q.fire.classList.remove(`on`, `pulse`); this.q.q.act?.classList.remove(`pulse`); }
  // The hand: x and y in parts of the screen, down while it touches
  hand(x, y, down) { this.h.hidden = !1; this.h.classList.toggle(`dn`, !!down); this.h.style.transform = `translate(${(x * innerWidth).toFixed(1)}px,${(y * innerHeight).toFixed(1)}px)`; this.hx = x; this.hy = y; }
  over1(el) { const r = el.getBoundingClientRect(); return [(r.x + r.width / 2) / innerWidth, (r.y + r.height / 2) / innerHeight]; }
  // Swing the gun by itself toward a yaw and pitch, with the hand dragging the matching distance
  swing(yaw, pit, dt, k = 7) { const q = this.q, e = Math.atan2(Math.sin(yaw - q.yaw), Math.cos(yaw - q.yaw)) * Math.min(1, k * dt), f = (pit - q.pitch) * Math.min(1, k * dt), px = q.perPx * 1.35; q.yaw += e; q.pitch += f; const L = q.set.flip ? 0.72 : 0.3; if (this.h.hidden || !this.dragging) { this.dragging = 1; this.hand(L, 0.55, 1); } let x = this.hx - e / px / innerWidth, y = this.hy - f / px / innerHeight; (x < 0.08 || x > 0.92 || y < 0.25 || y > 0.86) && ((x = L), (y = 0.55)); this.hand(x, y, 1); return Math.hypot(e, f) / Math.min(1, k * dt); }
  tap(el, dt) { const [x, y] = this.over1(el); this.dragging = 0; this.tt = (this.tt || 0) + dt; const d = this.tt % 1.1 > 0.75; this.hand(x + (d ? 0 : 0.012), y + (d ? 0 : 0.03), d); el.classList.toggle(`on`, d); return d; }
  goal(p) { const r = this.q.put(this.k, p); this.k.hidden = !r.in; r.in || (this.q.goalP = p); return r; }
  off(p) { const q = this.q, d = Math.hypot(p.x - q.eye.x, p.y - q.eye.y, p.z - q.eye.z), D = q.dir(); return Math.acos(Math.max(-1, Math.min(1, ((p.x - q.eye.x) * D.x + (p.y - q.eye.y) * D.y + (p.z - q.eye.z) * D.z) / d))); }
  finish(done) { if (this.over) return; this.over = 1; this.rate = 1; this.q.locked1 = 0; this.q.phase = `end`; this.q.pt = 0; this.q.rotorOff?.(); this.q.el.hidden = !0; this.q.gun && (this.q.gun.group.visible = !1); document.pointerLockElement && document.exitPointerLock(); this.q.g.lessonDone(this.q, done); }
  drop() { this.d.remove(); this.h.remove(); this.k.remove(); }
};
var LESSONS = {};
{
  const ang = (q, p) => { const x = p.x - q.eye.x, y = p.y - q.eye.y, z = p.z - q.eye.z; return [Math.atan2(x, z), Math.atan2(y, Math.hypot(x, z))]; }, live = (q) => q.fly.find((c) => !c.out && !c.down && c.lead), LV = 4;
  // Your turn at one target, slowed down, again until it breaks
  const yours = (idx, name, sub, rate) => ({ b: name, s: sub, on(q, c) { q.i = idx; q.again(); c.at.tries = 0; c.at.hits = q.hits || 0; }, run(q, c) {
    const a = c.at; if (q.phase === `ready`) { c.rate = 1; q.q.fire.classList.add(`pulse`); if (a.after) { a.after = 0; c.say(`Try it again`, `Tap Pull when you are ready.`); } else a.tries || c.say(name, sub); }
    if (q.phase === `live`) { q.q.fire.classList.remove(`pulse`); const t = live(q); if (t && q.left > 0) { const near = c.off(t.lead), ok = near < 0.026; c.rate = ok ? rate * 0.6 : rate; ok ? (c.say(`Now. Tap Fire`, `The bead is on the ring.`), q.q.fire.classList.add(`pulse`)) : c.say(`Drag the bead onto the yellow ring`, `The ring is ahead of the target. That space is the lead.`); } else c.rate = 1; }
    if (q.phase === `after` && !a.after) { a.after = 1; a.tries++; q.i = (idx - 1 + q.calls.length) % q.calls.length; if ((q.hits || 0) > a.hits) a.win = 1; else c.say(q.shots ? `Missed, and that is fine` : `It got away`, q.shots ? `The picture in the corner shows where the shot went.` : `Take the shot before it lands.`); }
    if (a.win) { a.t = (a.t || 0) + 1 / 60; c.say(`That's it`, `You shot ahead, and the target flew into it.`); return a.t > 1.6; } if (a.tries >= LV && q.phase === `ready`) return !0;
  } });
  LESSONS.clay = [
    { b: `Watch one first`, s: `You call, you swing, you shoot. The hand shows what your thumbs do.`, show: 1, on(q, c) { q.i = 1; q.again(); }, run(q, c, dt) {
      const a = c.at; if (q.phase === `ready` && !a.pulled) { if (c.t > 2.6) { c.say(`1. Tap Pull`, `That calls for the target.`); a.k = (a.k || 0) + dt; c.tap(q.q.fire, dt); if (a.k > 1.9) { a.pulled = 1; q.press(1); q.q.fire.classList.remove(`on`); c.hide(); } } } const t = live(q);
      if (q.phase === `live` && t) { c.rate = 0.42; if (!a.shot) { const [y, p] = ang(q, t.lead), e = c.swing(y, p, dt * 0.7, 6); c.say(`2. Drag to swing with it`, `Get in front. The ring shows how far.`); if (t.t > 0.95 && e < 0.012) { a.hold = (a.hold || 0) + dt; c.say(`3. Tap Fire while you are ahead`, `Not at the target. In front of it.`); c.rate = 0.13; c.tap(q.q.fire, dt); if (a.hold > 1.9) { a.shot = 1; q.press(1); c.hide(); } } } } else if (a.shot) c.rate = 1;
      if (a.shot && q.phase !== `live`) { a.t = (a.t || 0) + dt; c.hide(); c.say(`Broken`, `Now you.`); return a.t > 1.5; } if (a.pulled && !a.shot && q.phase === `ready`) { a.pulled = 0; a.k = 0; } } },
    { b: `Drag anywhere to aim`, s: `Put the bead on the circle.`, on(q, c) { q.i = 0; const F = q.spot(q.calls[0].st).F, k = innerWidth < innerHeight ? 0.55 : 1; c.at.L = [F.at(-9 * k, 26, 7), F.at(10 * k, 24, 4)]; c.at.n = 0; c.at.h = 0; }, press: () => !1, run(q, c, dt) { const a = c.at, p = a.L[a.n]; if (!p) return !0; if (q.phase !== `ready`) return; c.goal(p); const e = c.off(p); if (!a.moved && c.t < 6) { const k = (Math.sin(c.t * 2) + 1) / 2, L = q.set.flip ? 0.68 : 0.24; c.hand(L + k * (a.n ? 0.12 : -0.12) + 0.06, 0.6 - k * 0.1, 1); } if (q.ptr.size) (a.moved = 1), (c.h.hidden = !0); e < 0.03 ? (a.h += dt) > 0.35 && (a.n++, (a.h = 0), q.g.audio.ui(`note`), clayFeel(`light`)) : (a.h = 0); } },
    yours(0, `Your turn. Tap Pull`, `Same target, slowed down for you.`, 0.5), yours(1, `This one crosses`, `Faster across, so the ring sits farther ahead. Tap Pull.`, 0.58),
  ];
  LESSONS.clay.last = `Call, swing, get ahead, fire.`; LESSONS.clay.tips = [`Drag anywhere to aim. Pick which thumb shoots under Controls.`, `One tap calls the target, the next one shoots.`, `Aim ahead. The farther and faster it is, the more.`, `After a miss, the corner picture shows where the shot went.`];
}
