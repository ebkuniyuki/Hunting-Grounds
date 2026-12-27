// ===== Game feel: headers, icons, loading screens, money and reward feedback =====
// Looks and sounds only. Nothing here changes a rule, a price or a save.
var ICONS = {
  back: `<path d="M15 5l-7 7 7 7"/>`,
  board: `<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>`,
  safari: `<path d="M12 21v-9M5 21h14M12 13c-3 0-4-2-6-2M12 12c2 0 3-2 5-2M3 9c2-4 16-5 18 0-4 1-14 1-18 0z"/>`,
  free: `<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>`,
  photo: `<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>`,
  work: `<path d="M6 3h12v18l-6-3-6 3zM9 8h6M9 12h6"/>`,
  shop: `<path d="M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>`,
  wear: `<path d="M8 4l4 2 4-2 5 4-3 4-1.500-1V20h-9v-9L6 12 3 8z"/>`,
  lodge: `<path d="M12 21v-7M8 14h8M9 14c-5-1-6-5-5-10 1 3 3 4 5 5M15 14c5-1 6-5 5-10-1 3-3 4-5 5"/>`,
  ranch: `<path d="M3 21V6M21 21V6M2 7h20M6 7V4M18 7V4M3 14h18M3 18h18"/>`,
};
for (let k in ICONS) ICONS[k] = f3(ICONS[k]);

// ----- What to read while a map loads. Short, true, and about what you will do next -----
var TIPS = {
  any: [`Keep the wind in your face. Most animals trust their nose first.`, `Crouch to walk quietly. Lie down for the steadiest shot.`, `Animals feed at first and last light and rest through midday.`, `Wait before you follow a hit animal. It may lie down close by.`, `Pink, bubbly blood means a lung hit. It will not go far.`, `Hold your breath just before the shot, not long before it.`, `Rain washes out blood trails. Follow a fresh one first.`, `Park early and walk in. An engine carries a long way.`, `Behind the shoulder is the biggest, safest place to aim.`],
  texas: [`A white-tailed deer can clear an eight-foot fence.`, `A turkey can see almost all the way around itself without moving its feet.`, `Wild hogs see poorly but smell very well.`, `Coyotes come to a rabbit in trouble. Bring the distress call.`],
  colorado: [`Elk bugle in the fall. Answer one and the bull may come looking.`, `Mule deer bound on all four feet at once. It is called stotting.`, `A black bear can run about 30 miles an hour.`, `Bobcats hunt mostly at dawn and dusk.`],
  delta: [`Ducks land into the wind. Set up with it at your back.`, `An alligator can hold its breath for an hour or more.`],
  africa: [`Greater kudu bulls carry the longest horns of any antelope.`, `Eland are the biggest antelope. A bull can weigh close to a ton.`, `Buffalo often circle back on a hunter. Watch your own trail.`, `Read the mud at a waterhole. It tells you who came last night.`, `Themba reads tracks. When he stops, stop.`, `A springbok leaps straight up to show it is fit and fast.`],
};
var tipFor = (k) => { let L = [...TIPS.any, ...(TIPS[k] || (k && Tv[k]?.safari ? TIPS.africa : []))], own = TIPS[k] || (Tv[k]?.safari ? TIPS.africa : null); own && Math.random() < 0.65 && (L = own); return L[Math.floor(Math.random() * L.length)]; };
{ let b = document.getElementById(`boot`); b && !b.querySelector(`.bt`) && b.insertAdjacentHTML(`beforeend`, `<p class="bt"><em>Field note</em>${tipFor()}</p>`); }

// The loading screen is up only while the map is really being built, then it fades over the finished screen
trip = async (title, text, work, key) => {
  let e = document.createElement(`div`), art = key && key !== `ranch` && Tv[key]; e.className = `trip`;
  e.innerHTML = `${art ? `<canvas data-land="${key}" aria-hidden="true"></canvas>` : `<svg class="tmark" aria-hidden="true" style="width:58px;height:68px"><use href="#tmark"/></svg>`}<b>${title}</b><span>${text}</span><div class="pb" role="progressbar" aria-label="Loading"><i></i></div><p class="bt"><em>Field note</em>${tipFor(key || `texas`)}</p>`;
  document.body.append(e); art && paintLands(e, 640, 240); await new Promise((r) => setTimeout(r, 80));
  try { await work(); } finally { e.classList.add(`out`); setTimeout(() => e.remove(), 400); }
};
{
  let L = Object.getPrototypeOf(l6), P = o6.prototype, show = P.show, start = L.startHunt, sum = P.summary;
  L.travel = function (k) { return trip(Tv[k].name, Tv[k].trip, async () => { this.save.region = k; this.persist(); await this.rebuild(); this.ui.do_board(); }, k); };

  // ----- One header for every panel: back on the left, title, balance on the right -----
  i6 = (title, right, to = `menu`) => { let cash = /^\$/.test(right || ``); return `<header><h2>${title}</h2>${right ? `<span class="cash${cash ? ` m` : ``}">${right}</span>` : ``}<button class="x" data-do="${to}" aria-label="${to === `resume` ? `Close` : `Back`}">${to === `resume` ? p3.close : ICONS.back}</button></header>`; };

  // ----- A panel slides in once. Pressing things on it does not make it jump, and money that changed says by how much -----
  P.show = function (n, h) {
    let same = this.name === n && !!this.el.querySelector(`.sheet`), hit = this.hit, r = show.call(this, n, h), s = this.el.querySelector(`.sheet`), m = this.g.save?.money, c = this.el.querySelector(`.cash.m`);
    same && s?.classList.add(`still`);
    if (c) { let d = this.cashOf === this.g.save ? m - this.cashWas : 0; if (d) { c.dataset.d = `${d > 0 ? `+` : `−`}${t6(Math.abs(d))}`; c.classList.add(d > 0 ? `up` : `down`); setTimeout(() => c.isConnected && delete c.dataset.d, 1500); } this.cashOf = this.g.save; this.cashWas = m; }
    if (same && hit && performance.now() - (this.boughtAt || -9e3) < 400) { let q = this.el.querySelectorAll(hit.cls)[hit.i]; q && q.classList.add(`got`); }
    return r;
  };
  // On the shared part, not on the game itself: packs.js adds to the same step later, and it pays out finished purchases
  L.boot = ((boot) => async function (...a) {
    let r = await boot.apply(this, a), ui = this.ui; if (!ui) return r;
    ui.el.addEventListener(`click`, (e) => { let b = e.target.closest(`[data-do]`), card = b?.closest(`.good-i,.jb,.amr`); ui.hit = card ? { cls: `.${card.classList[0]}`, i: [...ui.el.querySelectorAll(`.${card.classList[0]}`)].indexOf(card) } : null; ui.press = b; }, !0);
    // Small differences you feel more than hear: going back is lower, the main button has some weight
    let A = Object.getPrototypeOf(this.audio), tap = A.ui;
    A.ui = function (k = `tap`) {
      k === `buy` && (ui.boughtAt = performance.now()); if (!this.ok || k !== `tap`) return tap.call(this, k);
      let b = ui.press, big = b?.matches?.(`.btn:not(.alt),.go`), back = b?.matches?.(`.x`), t = this.ctx.createGain(); if (!big && !back) return tap.call(this, k);
      t.gain.value = 0.5; t.connect(this.sfx); back ? this.burst(t, { f: 900, f2: 380, dur: 0.05, v: 0.34, q: 2 }) : (this.burst(t, { f: 1500, f2: 520, dur: 0.05, v: 0.4, q: 2 }), this.tone(t, { f: 150, f2: 92, dur: 0.1, v: 0.2, type: `sine` }));
    };
    return r;
  })(L.boot);

  // ----- Into the field through a short fade, which costs no time because you can already move -----
  L.startHunt = function (...a) {
    let r = start.apply(this, a), f = document.getElementById(`fade`); if (f && this.hunt) { f.style.transition = `none`; f.style.opacity = 1; setTimeout(() => { f.style.transition = `opacity .8s ease-out`; f.style.opacity = 0; }, 30); setTimeout(() => (f.style.transition = ``), 900); } return r;
  };

  // ----- After a hunt: how far it moved your rank -----
  P.summary = function (e) {
    let r = sum.call(this, e), at = this.el.querySelector(`.figs`), xp = this.g.save.xp, lv = r4(xp), a = n4(lv), b = n4(lv + 1), was = Math.max(0, xp - Math.max(0, e?.stat?.xp || 0)), pc = (v) => Math.max(0, Math.min(100, ((v - a) / (b - a)) * 100));
    if (at && b > a) { at.insertAdjacentHTML(`afterend`, `<div class="lvl"><span><b>Level ${lv}</b><span class="muted">${(b - xp).toLocaleString()} XP to level ${lv + 1}</span></span><i><b style="width:${pc(was)}%"></b></i></div>`); let w = this.el.querySelector(`.lvl i b`); setTimeout(() => w && (w.style.width = `${pc(xp)}%`), 40); }
    return r;
  };
}
// A long list of goals pushes the lines under it down instead of running into them, unless the player has moved either one
{
  let P = _3.prototype, place = P.place, push = (H) => { let L = H.lay, still = (k) => L?.[k] && !L[k].x && !L[k].y, h = still(`goals`) && L.goals.on && still(`sense`) ? H.parts().goals.offsetHeight : 0; h !== H.goalsH && H.el.style.setProperty(`--gh`, (H.goalsH = h) + `px`), H.el.classList.toggle(`gstill`, h > 0); let e = H.parts().sense, b = still(`sense`) && still(`aware`) && e.offsetHeight ? e.offsetTop + e.offsetHeight : 0; b !== H.senseB && H.el.style.setProperty(`--sb2`, (H.senseB = b) + `px`); };
  P.place = function () { let r = place.call(this); if (!this.goalsSee) { this.goalsSee = new ResizeObserver(() => push(this)); this.goalsSee.observe(this.parts().goals); } push(this); return r; };
}
