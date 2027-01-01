// ===== Every map open, for trying the game out in TestFlight. Only in the app build, and only when the phone says the app did not come from the App Store. =====
// The code is not a secret: anybody can read this file. What keeps players out is GameHost.tester, which says no in an app from the App Store.
// Apple does not allow codes that unlock things for players (guideline 3.1.1), so never show this page without that answer.
// It opens a test career, a copy kept in the slot `dev`. The real careers are never touched, and the app starts in a real one every time.
var TESTCODE = `ALLMAPS`, TESTER = { on: !1, ok: !1, busy: !1 };
try { TESTER.ok = ly.getItem(`hg_tester`) === `1`; } catch {}
var testing = () => l6.slot === `dev`;
// Everything that keeps a map shut: the level, the paid trips and the shooting class. Money is for the gear to go with it
var testOpen = (s) => { s.dev = 1; s.xp = Math.max(s.xp, n4(40)); s.money = Math.max(s.money, 1e6); s.rep = Math.max(s.rep, 500); s.rank = 6; s.seenHelp = !0; s.africa.paid = !0; s.africa.trips = Object.fromEntries(Object.keys(Tv).filter((k) => Tv[k].safari && k !== `bushveld`).map((k) => [k, 1])); okSport(s).sport.xp = Math.max(s.sport.xp, SCLASS[SCLASS.length - 1][1]); return s; };
{
  let L = Object.getPrototypeOf(l6), P = o6.prototype, set = P.do_settings, menu = P.menu, own = PASS.owned;
  PASS.owned = () => testing() || own();
  hostDo(`tester`).then((r) => { TESTER.on = r?.on === !0; TESTER.on && l6.ui?.name === `settings` && l6.ui.do_settings(); });
  let busy = (g) => g.hunt || g.sport || g.club || g.going || g.homing || TESTER.busy;
  L.testGo = async function (into) {
    if (busy(this) || (into && !TESTER.on) || into === testing()) return; TESTER.busy = !0;
    try {
      this.persist(); let s;
      if (into) { TESTER.from = this.slot; s = hy(`dev`) || py(JSON.parse(JSON.stringify(this.save))); testOpen(s); this.slot = `dev`; } else { this.slot = TESTER.from || vy() || 1; s = hy(this.slot) || fy(); }
      this.save = s; (s.region === `ranch` || Tv[s.region] !== this.world.region) && ((this.ranchKey = 0), await this.rebuild()); this.persist();
    } finally { TESTER.busy = !1; } this.ui.menu();
  };
  P.do_settings = function (...a) { let r = set.apply(this, a); TESTER.on && this.el.querySelector(`.body`).insertAdjacentHTML(`beforeend`, `<div class="ln"><span>Test career<br><small class="muted">Every map open, for test versions only</small></span><button class="btn alt sm" data-do="tester" ${busy(this.g) ? `disabled` : ``}>Open</button></div>`); return r; };
  P.do_tester = function () {
    if (!TESTER.on) return; let box = (b) => this.show(`tester`, `<section class="sheet small">${i6(`Test career`, ``, `settings`)}<div class="body stack">${b}</div></section>`);
    if (!TESTER.ok) return box(`<p>Enter the test code to open every map.</p><label class="stack"><b>Code</b><input type="text" id="testcode" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="btn" data-do="testcheck" style="justify-self:start">Unlock</button><p id="testmsg" role="status"></p>`);
    box(testing() ? `<p>You are in the test career. Your own career is safe.</p><button class="btn" data-do="testgo:0" style="justify-self:start">Back to my career</button>` : `<p>A copy of your career with every map and all nine shooting sports open. Your own career does not change.</p><button class="btn" data-do="testgo:1" style="justify-self:start">Play the test career</button>`);
  };
  P.do_testcheck = function () { let m = this.el.querySelector(`#testmsg`); if (this.el.querySelector(`#testcode`).value.replace(/\s/g, ``).toUpperCase() !== TESTCODE) { m.className = `bad`; m.textContent = `That code is not right.`; return; } TESTER.ok = !0; try { ly.setItem(`hg_tester`, `1`); } catch {} this.do_tester(); };
  P.do_testgo = function (v) { return TESTER.ok && this.g.testGo(v === `1`); };
  // Said at the lodge, so that nobody takes the test career for their own
  P.menu = function (...a) { let r = menu.apply(this, a); testing() && this.el.querySelector(`.home h1`)?.insertAdjacentHTML(`afterend`, `<div class="newv say"><b>Test career.</b> Every map is open. <button data-do="testgo:0">Back to my career</button></div>`); return r; };
}
