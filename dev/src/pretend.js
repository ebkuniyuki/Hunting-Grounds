// ===== A stand-in for the App Store, only in the preview page (node build.mjs preview). Nothing here is ever paid. =====
{
  let on = !1, busy = ``, note = ``; try { on = !!localStorage.hg_pretend; } catch {}
  const set = (v) => { on = v; try { v ? (localStorage.hg_pretend = `1`) : delete localStorage.hg_pretend; } catch {} }, redraw = () => l6.ui.name === `sportbuy` && l6.ui.do_sportbuy(l6.ui.buyk);
  Object.assign(PASS, {
    owned: () => on, view: () => ({ price: `$1.99 (pretend)`, can: !busy, busy, note, adult: !1 }), open() { note = ``; },
    buy() { busy = `buy`; redraw(); setTimeout(() => { busy = ``; set(!0); l6.ui.passGot(); }, 700); },
    redeem() { busy = `code`; note = `In the app, Apple's code page opens here. Pretending your code worked.`; redraw(); setTimeout(() => { busy = ``; note = ``; set(!0); l6.ui.passGot(); }, 2500); },
    restore() { note = `In the app this asks Apple for what you bought.`; redraw(); },
  });
  // For trying it again from the start
  const sport = o6.prototype.do_sport; o6.prototype.do_sport = function (...a) { const r = sport.apply(this, a); this.el.querySelector(`.body`)?.insertAdjacentHTML(`beforeend`, `<p class="muted">Test page: nothing here costs money.</p><div class="devb"><button class="btn alt sm" data-do="pretend0">Lock it again</button></div>`); return r; };
  o6.prototype.do_pretend0 = function () { set(!1); const S = okSport(this.g.save).sport; S.tries = {}; S.taught = {}; claySet().picked = 0; this.g.applySettings(); this.g.persist(); this.do_sport(); };
}
