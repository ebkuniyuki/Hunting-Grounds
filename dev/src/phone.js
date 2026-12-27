// ===== Phones: steady frames, less heat, and a picture that comes back after a slow moment =====
// cap: frames a second the app asks for (0 = as fast as the screen). heat: 0 to 3, from the phone. lock: the phone itself holds 30.
var PACE = { cap: 0, heat: 0, acc: 0, lock: 0, cuts: 0, good: 0, rest: 9e3, up: 0 };
{
  let Game = Object.getPrototypeOf(l6), frame = Game.frame; // on the class, so that later files can still wrap it
  Game.frame = function (dt) {
    let cap = this.input.touch && this.state !== `hunt` ? 30 : PACE.cap || (this.settings.saver ? 30 : 0);
    if (cap && dt < 1 / cap) { PACE.acc += dt; if (PACE.acc < 1 / cap - 0.006) return; dt = Math.min(0.05, PACE.acc); PACE.acc = 0; }
    return frame.call(this, dt);
  };
  Game.adapt = function (e) {
    if (document.hidden || e > 250 || ((this.ft += (e - this.ft) * 0.04), (this.adT = (this.adT || 0) + e) < 2200)) return;
    let q = PACE, ft = this.ft, now = performance.now(), grass = this.world.veg.grass.geometry, top = q.heat > 1 ? 0.75 : 1, slow = q.lock ? q.lock * 1.4 : 25; this.adT = 0;
    if (this.res > top) { this.res = top; return this.resize(); }
    if (ft > slow) {
      q.good = 0;
      // Two cuts and still exactly 30 a second: the phone is holding it there to save power, so sharper costs nothing
      if (!q.lock && q.cuts > 1 && ft > 31 && ft < 36) { q.lock = 33.4; q.cuts = 0; this.res = Math.min(top, q.from); return this.resize(); }
      q.cuts || (q.from = this.res); if (now - q.up < 15e3) q.rest = Math.min(3e5, q.rest * 3);
      if (this.res > 0.62) { q.cuts++; this.res = Math.max(0.6, this.res * 0.86); this.resize(); } else grass.instanceCount > 5e3 && (grass.instanceCount = Math.round(grass.instanceCount * 0.7));
      return;
    }
    q.cuts = 0; q.lock && ft < 20 && (q.lock = 0);
    if (ft < (q.lock ? q.lock * 1.06 : 18.2) && (q.good += 2200) > q.rest && this.res < top) { q.good = 0; q.up = now; this.res = Math.min(top, this.res * 1.08); this.resize(); }
  };
  let P = o6.prototype, set = P.do_settings;
  P.do_settings = function (...a) {
    let r = set.apply(this, a), b = this.el.querySelector(`.body`), first = b.querySelector(`.ln`), on = !!this.g.settings.saver;
    first?.insertAdjacentHTML(`afterend`, `<div class="ln"><span>Battery saver<br><small class="muted">30 frames a second, for a cooler device</small></span><button class="sw" role="switch" aria-checked="${on}" aria-label="Battery saver" data-do="flip:saver"></button></div>`);
    b.insertAdjacentHTML(`beforeend`, `<div class="ln"><span>About this game<br><small class="muted">Version, privacy and licenses</small></span><button class="btn alt sm" data-do="about">Open</button></div>`); return r;
  };
  P.do_about = function (k) {
    if (k) return this.show(`about`, `<section class="sheet small">${i6(LICENSED[k][0], ``, `about`)}<div class="body"><pre class="lic">${e6(LICENSED[k][3])}</pre></div></section>`);
    this.show(`about`, `<section class="sheet small">${i6(`About this game`, ``, `settings`)}<div class="body stack"><p><b>${GAME.name}</b><br><span class="muted">Version ${GAME.version}</span></p><h3>Privacy</h3><p>Nothing you do here leaves this device. The game has no accounts, no ads and no tracking, and it does not collect or send any data. Your careers are stored on this device only. They leave it when you copy a save code or save a career to a file yourself, or with your own device backup.</p>${GAME.privacy ? `<p><a href="${GAME.privacy}" target="_blank" rel="noopener">Read the full privacy policy</a></p>` : ``}<h3>About the hunting</h3><p>The people, brands and ranches are made up. Prices, seasons and rules are for the game: real hunting needs a license and follows local law. Protected animals here are for photographs only.</p><h3>Made with</h3>${Object.entries(LICENSED).map(([n, e]) => `<div class="ln"><span>${e[0]}<br><small class="muted">${e[1]}. ${e[2]}</small></span><button class="btn alt sm" data-do="about:${n}">License</button></div>`).join(``)}</div></section>`);
  };
}
Object.assign((l6.r2 ||= {}), { safe: SAFE, pace: PACE, garb: GARB });
