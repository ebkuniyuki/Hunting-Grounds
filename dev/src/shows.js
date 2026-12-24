// ===== Ranch shows: two a year, three classes each, three levels. The judge looks at the real animal. =====
var SHOWLV = { us: [`County`, `State`, `National`], za: [`District`, `Provincial`, `National`] };
var SHOWS = {
  fall: { name: `November Trophy Show`, doy: 320, classes: [`male`, `bred`, `ranch`] },
  spring: { name: `April Stock Show`, doy: 105, classes: [`young`, `female`, `coat`] },
};
// Weights: head and blood, body, condition, coat
var CLASSES = {
  male: { name: `Best male`, desc: `Any grown male. Heads count most.`, w: [0.52, 0.2, 0.28, 0], ok: (R, a) => a.x === `m` && grownUp(R, a) },
  bred: { name: `Best home-bred`, desc: `A year or older, and born on your land.`, w: [0.42, 0.25, 0.33, 0], ok: (R, a) => !!a.dam && ageOf(R, a) >= 1 },
  ranch: { name: `Ranch of the year`, desc: `No animal needed. Judges visit and score the whole place.`, ranch: 1 },
  young: { name: `Best young animal`, desc: `Six months to two and a half years old.`, w: [0.42, 0.25, 0.33, 0], ok: (R, a) => ageOf(R, a) >= 0.5 && ageOf(R, a) <= 2.5 },
  female: { name: `Best female`, desc: `Any grown female.`, w: [0.34, 0.33, 0.33, 0], ok: (R, a) => a.x === `f` && grownUp(R, a) },
  coat: { name: `Rarest coat`, desc: `Rare coats only, six months or older.`, w: [0.18, 0.18, 0.32, 0.32], ok: (R, a) => !!rareOf(a) && ageOf(R, a) >= 0.5 },
};
var SHOWPAY = [[300, 150, 75], [900, 450, 200], [2400, 1100, 500]], SHOWFEE = [40, 100, 250], SHOWXP = [[60, 40, 25], [150, 90, 60], [400, 220, 140]], RIVALS = [[48, 7], [62, 6], [76, 5.5]], SHOWOPEN = 42;
var RANCHES_ = { us: [`Tallgrass Fork`, `Two Wells`, `Painted Gate`, `Sorrel Creek`, `Lone Juniper`, `Nine Oaks`, `Hollow Horn`, `Red Tank`, `Dusty Lantern`, `Crooked Post`], za: [`Klipdraai`, `Rooidraai`, `Witgat`, `Doringlaagte`, `Three Pans`, `Mopane Ridge`, `Far Kopje`, `Sweetthorn`, `Old Drift`, `Hamerkop`] };
var PLACE_ = [`First`, `Second`, `Third`, `Fourth`, `Fifth`, `Sixth`], RIBBON_ = [`Blue`, `Red`, `White`];
var landSide = (R) => (PLOTS[R.plot].africa ? `za` : `us`), lvName = (R, i) => SHOWLV[landSide(R)][i];
// Ribbons are [place, level, class, show, year]. They make an animal worth more.
var okRibbons = (L) => (Array.isArray(L) ? L.filter((q) => Array.isArray(q) && [1, 2, 3].includes(q[0]) && [0, 1, 2].includes(q[1]) && CLASSES[q[2]] && SHOWS[q[3]] && Number.isFinite(q[4])).slice(-12) : []);
var ribbonWorth = (a) => (a.rb ? 1 + Math.min(0.6, a.rb.reduce((s, q) => s + [0.05, 0.12, 0.25][q[1]] / q[0], 0)) : 1);
var ribbonList = (L, R = l6.save.ranch) => `<ul class="rbs">${[...L].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map((q) => `<li class="r${q[0]}"><i></i>${RIBBON_[q[0] - 1]}, ${CLASSES[q[2]].name.toLowerCase()}, ${lvName(R, q[1])} ${SHOWS[q[3]].name}, year ${q[4]}</li>`).join(``)}</ul>`;
// What the judge sees, each from 0 to 100, where 50 is an ordinary animal in ordinary shape
function judgeParts(R, a) {
  let g = genome(R, a), S = STOCK[a.s], gene = X(50 + (a.g.a + (a.n || 0) - 1) * 130, 0, 100), head = gene, big = a.x === `m` && grownUp(R, a) && g.rating > 0;
  if (big) { let top = genome({ ...R, day: a.b + Math.round((S.mature + 4.6) * 365) }, a).rating; head = gene * X(g.rating / Math.max(top, 1), 0.2, 1); }
  return [head, X(50 + (a.g.b - 1) * 130, 0, 100), X(50 + (a.h - 0.85) * 250, 0, 100), rareOf(a) ? 90 : 0].map(Math.round);
}
var partNames = (a, big) => [big ? ([`whitetail`, `axis`, `muley`, `elk`, `fallow`].includes(a.s) ? `The antlers` : a.s === `zebra` ? `The stripes` : `The horns`) : `The family it comes from`, `The body`, `The condition it is in`, `The coat`];
var showScore = (R, a, c) => { let p = judgeParts(R, a), w = CLASSES[c].w; return p.reduce((s, v, i) => s + v * w[i], 0); };
var ranchScore = (R) => Math.round(18 + rateRanch(R).all * 0.78);
var showYear = (R) => 1 + Math.floor((R.day + 273) / 365), nextShow = (R) => { let d = ranchDoy(R.day); return Object.entries(SHOWS).map(([k, S]) => [k, (S.doy - d + 365) % 365 || 365]).sort((a, b) => a[1] - b[1])[0]; };
var upTo = (s, c) => X(s.showUp?.[c] || 0, 0, 2), chanceWord = (v, lv) => { let d = v - RIVALS[lv][0]; return d > 13 ? `Should be near the top` : d > 6 ? `A good chance` : d > 0 ? `An outside chance` : `A long shot`; };
function rivalsFor(R, c, lv) { let r = new n0(showYear(R) * 7919 + Object.keys(CLASSES).indexOf(c) * 613 + lv * 104729 + PLOTS[R.plot].seed), names = [...RANCHES_[landSide(R)]], out = []; for (let i = 0; i < 5; i++) out.push({ n: names.splice(r.int(0, names.length - 1), 1)[0], v: Math.round(X(r.normal(RIVALS[lv][0], RIVALS[lv][1]), 20, 98)) }); return out; }
{
  let tick = ranchTick; ranchTick = (R, hunted) => {
    let from = ranchDoy(R.day), news = tick(R, hunted), more = [], say = (t, k = ``) => { note(R, t, k); more.push({ text: t, kind: k }); };
    if (R.show && R.day > R.show.till) { say(`The ${SHOWS[R.show.k].name} is over for this year.`); R.show = null; }
    for (let k in SHOWS) { let gap = (SHOWS[k].doy - from + 365) % 365; if (gap > 0 && gap <= DAY_STEP) { R.show = { k, y: showYear(R), till: R.day + SHOWOPEN, done: {} }; say(`The ${SHOWS[k].name} is taking entries for six weeks.`, `good`); R.halt = `Time stopped here. The ${SHOWS[k].name} is taking entries. Look on the Breeding tab.`; } }
    more.length && (R.news = [...(R.news || []), ...more].slice(-12)); return [...news, ...more];
  };
  let away = awayCatch; awayCatch = (s) => { let r = away(s); s.ranch && delete s.ranch.halt; return r; };
  let end = u3.prototype.end; u3.prototype.end = function () { let r = end.call(this); for (let R of allLand(this.save)) delete R.halt; return r; };
}
ADV.push((R) => R.show && SHOWS[R.show.k].classes.some((c) => !R.show.done[c]) && { k: `show${R.show.k}${R.show.y}`, text: `The ${SHOWS[R.show.k].name} is on. We should take something.`, why: `A ribbon makes an animal worth more, and first or second place opens the next level.`, act: [`tab`, `breed`, `Look at the classes`] });
MARKS.push([`blue`, `Blue ribbon`, `Win a class at a ranch show.`, 800, (R) => R.animals.some((a) => (a.rb || []).some((q) => q[0] === 1)) || (R.won || 0) > 0]);

{
  let P = o6.prototype, again = (ui) => ui.keepScroll(() => ui.do_ranch(`breed`)), say = (ui, t, k = `good`) => { ui.rmsg = [t, k]; };
  // The card on top of the Breeding tab, and on the overview while a show is open
  P.showCard = function (R, small) {
    if (!R.show) { if (small) return ``; let [k, d] = nextShow(R); return `<div class="tipc"><p><b>Next show: ${SHOWS[k].name}, in ${weeks(d)}</b></p><p class="muted">Classes: ${SHOWS[k].classes.map((c) => CLASSES[c].name.toLowerCase()).join(`, `)}. Health counts, so feed them well before it.</p>${(R.shows || []).length ? `<button class="btn alt sm" data-do="shows">Past results</button>` : ``}</div>`; }
    let S = SHOWS[R.show.k], left = S.classes.filter((c) => !R.show.done[c]).length; return `<div class="tipc big"><p><b>${S.name}, year ${R.show.y}</b></p><p>${left ? `Entries close in ${weeks(R.show.till - R.day)}. ${capOf(many2(left))} class${left > 1 ? `es` : ``} left to enter.` : `You have entered every class.`}</p><button class="btn sm" data-do="shows">${left ? `Enter the show` : `See the results`}</button></div>`;
  };
  let office = P.ranch_office; P.ranch_office = function (e, R) { let h = office.call(this, e, R); return R.show ? h.replace(`<div class="figs">`, () => `${this.showCard(R, 1)}<div class="figs">`) : h; };
  let resLine = (R, q) => `<div class="ln"><span><b>${CLASSES[q.c].name}</b>, ${lvName(R, q.lv)}<br><small>${q.n ? e6(q.n) : e6(R.name)}, ${q.v} points</small></span><b class="${q.p < 4 ? `good` : ``}">${PLACE_[q.p - 1]}</b></div>`;
  P.do_shows = function () {
    let s = this.g.save, R = s.ranch, W = R.show, S = W && SHOWS[W.k], past = (R.shows || []).filter((q) => !W || q.k !== W.k || q.y !== W.y);
    this.show(`shows`, `<section class="sheet">${i6(S ? S.name : `Ranch shows`, t6(s.money), `ranch:breed`)}<div class="body rb">${S ? `<p>Each animal can enter one class. First or second place opens the next level of that class for good.</p>${S.classes.map((c) => { let C = CLASSES[c], d = W.done[c], n = C.ranch ? 1 : R.animals.filter((a) => C.ok(R, a) && !entered(R, a.id)).length; return `<div class="ln prs"><span><b>${C.name}</b><br><small>${d ? `${d.n ? `${e6(d.n)} at` : `At`} ${lvName(R, d.lv)} level: ${PLACE_[d.p - 1].toLowerCase()} of six.` : `${C.desc} Open to you up to ${lvName(R, upTo(s, c))} level.`}</small></span>${d ? `<button class="btn alt sm" data-do="showres:${c}">Results</button>` : n ? `<button class="btn sm" data-do="showpick:${c}">Enter</button>` : `<span class="muted">Nothing to enter</span>`}</div>`; }).join(``)}` : `<p>There are two shows a year. The ${SHOWS.spring.name} is for young animals, females and rare coats. The ${SHOWS.fall.name} is for grown males, home-bred animals and the ranch itself.</p>`}
${past.length ? `<h3>Past results</h3>${past.slice(0, 10).map((q) => `<h4>${SHOWS[q.k].name}, year ${q.y}</h4>${q.L.map((r) => resLine(R, r)).join(``)}`).join(``)}` : ``}</div></section>`);
  };
  let entered = (R, id) => Object.values(R.show?.done || {}).some((d) => d.id === id);
  P.do_showpick = function (c, lv) {
    let s = this.g.save, R = s.ranch, C = CLASSES[c]; if (!R.show || !C || R.show.done[c] || !SHOWS[R.show.k].classes.includes(c)) return this.do_shows(); let list = C.ranch ? [] : R.animals.filter((a) => C.ok(R, a) && !entered(R, a.id)).map((a) => [a, showScore(R, a, c)]).sort((a, b) => b[1] - a[1]).slice(0, 10), top = upTo(s, c), best = C.ranch ? ranchScore(R) : list[0]?.[1] || 0, L = top; if (lv === void 0) while (L > 0 && best <= RIVALS[L][0]) L--; else L = X(+lv || 0, 0, top); this.showLv = L;
    let poor = s.money < SHOWFEE[L], btn = (go, t) => (poor ? `<span class="muted">${t6(SHOWFEE[L] - s.money)} short</span>` : `<button class="btn sm" data-do="${go}">${t}</button>`);
    this.show(`shows`, `<section class="sheet">${i6(C.name, t6(s.money), `shows`)}<div class="body rb"><div class="seg">${[0, 1, 2].map((i) => (i <= top ? chip(`showpick:${c}:${i}`, `${lvName(R, i)}, first ${t6(SHOWPAY[i][0])}`, i === L) : `<button disabled>${lvName(R, i)}, not open yet</button>`)).join(``)}</div><p>${C.desc} Entry costs ${t6(SHOWFEE[L])}. Prizes are ${SHOWPAY[L].map((n) => t6(n)).join(`, `)}.</p>${C.ranch ? `<p>Your ranch rates <b>${rateRanch(R).all} of 100</b>. ${chanceWord(ranchScore(R), L)}.</p>${btn(`showrun:${c}:0:0`, `Ask the judges out`)}` : list.map(([a, v]) => { let g = genome(R, a); return `<div class="ln prs"><span><b>${aniName(a)}</b>, ${gv[a.s].short.toLowerCase()} ${a.x === `m` ? `male` : `female`}, ${ageOf(R, a).toFixed(1)} years<br><small>${g.rack || g.horn ? `${g.scoreText}. ` : ``}${this.traits(R, a, g)}. Health ${wellWord(a.h)}. <b>${chanceWord(v, L)}.</b></small></span>${btn(`showring:${c}:${a.id}`, `Enter`)}</div>`; }).join(``)}</div></section>`);
  };
  // In the ring: look at the animal and tell the judge where to look first
  P.do_showring = function (c, id) {
    let R = this.g.save.ranch, C = CLASSES[c], a = R.animals.find((q) => q.id === +id); if (!R.show || R.show.done[c] || !a || !C?.ok?.(R, a) || entered(R, a.id)) return this.do_shows(); let g = genome(R, a), big = a.x === `m` && grownUp(R, a), names = partNames(a, big); this.g.showcase(u4(g));
    this.show(`animal`, `<section class="sheet side">${i6(aniName(a), ``, `showpick:${c}`)}<div class="body stack"><p>${C.name}, ${lvName(R, this.showLv || 0)} level. The judge has a minute for each animal.</p><dl class="facts">${[[`Weight`, `${Math.round(g.weight)} lb`], ...(g.rack || g.horn ? [[big ? `Head` : `Horns`, g.scoreText]] : []), [`Blood`, bloodOf(a)], [`Body`, frameOf(a)], [`Health`, capOf(wellWord(a.h))], [`Coat`, g.morphName]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(``)}</dl><h3>What do you point out first?</h3><p class="muted">Pick the best thing about it. Pointing at a weak spot costs points.</p><div class="hears">${names.map((n, i) => (C.w[i] ? `<button class="btn alt" data-do="showrun:${c}:${a.id}:${i}">${n}</button>` : ``)).join(``)}</div></div></section>`);
  };
  let GOODW = [[`I kept coming back to that head.`, `Look at the family behind this one.`], [`Deep, level and strong all the way back.`], [`In perfect shape. Somebody feeds these animals right.`], [`You will not see another coat like that today.`]], BADW = [[`I would like more on top.`, `The breeding is nothing special yet.`], [`A little light in the body.`], [`This one could carry more condition.`], [``]];
  P.do_showrun = function (c, id, part) {
    let s = this.g.save, R = s.ranch, W = R.show, C = CLASSES[c], lv = Math.min(this.showLv || 0, upTo(s, c)), a = C?.ranch ? null : R.animals.find((q) => q.id === +id); if (!W || !C || W.done[c] || !SHOWS[W.k].classes.includes(c) || s.money < SHOWFEE[lv] || (!C.ranch && (!a || !C.ok(R, a) || entered(R, a.id)))) return this.do_shows();
    s.money -= SHOWFEE[lv]; spend(R, SHOWFEE[lv], `show`, `${C.name}, entry`); let v, word;
    if (a) { let p = judgeParts(R, a), use = p.map((n, i) => (C.w[i] ? n : null)), L = use.filter((n) => n !== null), hi = Math.max(...L), lo = Math.min(...L), mine = use[+part] ?? lo, bonus = mine === hi ? 4 : mine === lo ? -3 : 1; v = showScore(R, a, c) + bonus; let big = a.x === `m` && grownUp(R, a), i1 = use.indexOf(hi), i2 = use.indexOf(lo), pick = (T, i) => T[i][i === 0 && !big && T[0][1] ? 1 : 0]; word = `${pick(GOODW, i1)}${lo < 62 && i2 !== i1 ? ` ${pick(BADW, i2)}` : ``}${bonus > 1 ? ` You showed me the right thing first.` : bonus < 0 ? ` I am not sure why you started there.` : ``}`; }
    else { v = ranchScore(R); let V = rateRanch(R), T = Object.keys(RATES).sort((p, q) => V[q] - V[p]); word = `Best part of the place: ${RATES[T[0]].toLowerCase()}. What held it back: ${RATES[T[T.length - 1]].toLowerCase()}.`; }
    v = Math.round(X(v, 0, 100)); let riv = rivalsFor(R, c, lv), p = 1 + riv.filter((q) => q.v > v).length, d = (W.done[c] = { c, id: a?.id || 0, n: a ? aniName(a) : ``, lv, v, p, w: word });
    let pay = SHOWPAY[lv][p - 1] || 0, xp = SHOWXP[lv][p - 1] || 10; s.xp += xp; if (pay) { s.money += pay; s.stats.earned += pay; earn(R, pay, `show`, `${C.name}, ${PLACE_[p - 1].toLowerCase()}`); } if (p === 1) { s.rep += [1, 3, 6][lv]; R.won = (R.won || 0) + 1; } d.pay = pay; d.xp = xp; if (p < 3 && lv === upTo(s, c) && lv < 2) { (s.showUp ||= {})[c] = lv + 1; d.up = 1; }
    if (p < 4) { let q = [p, lv, c, W.k, W.y]; a && (a.rb = okRibbons([...(a.rb || []), q])); (s.ribbons ||= []).push({ q, n: a ? aniName(a) : R.name, s: a?.s || ``, r: R.name, z: landSide(R) }); s.ribbons.length > 60 && (s.ribbons = [...s.ribbons].sort((x, y) => y.q[1] - x.q[1] || x.q[0] - y.q[0]).slice(0, 48)); }
    let sh = (R.shows ||= []), e = sh.find((q) => q.k === W.k && q.y === W.y); e || (sh.unshift((e = { k: W.k, y: W.y, L: [] })), sh.length > 12 && (sh.length = 12)); e.L.push({ c, lv, v, p, n: a ? aniName(a) : `` }); note(R, `${W.k === `fall` ? SHOWS.fall.name : SHOWS.spring.name}: ${a ? aniName(a) : R.name} came ${PLACE_[p - 1].toLowerCase()} in ${C.name.toLowerCase()} at ${lvName(R, lv)} level.`, p < 4 ? `good` : ``);
    this.g.audio.ui(p < 4 ? `good` : `note`); this.g.persist(); this.do_showres(c);
  };
  P.do_showres = function (c) {
    let R = this.g.save.ranch, W = R.show, d = W?.done[c]; if (!d) return this.do_shows(); let a = d.id && R.animals.find((q) => q.id === d.id); a ? this.g.showcase(u4(genome(R, a))) : this.g.showcase(null);
    let rows = [...rivalsFor(R, c, d.lv).map((q) => [q.n, q.v, 0]), [d.n || R.name, d.v, 1]].sort((p, q) => q[1] - p[1] || q[2] - p[2]);
    this.show(`animal`, `<section class="sheet side">${i6(CLASSES[c].name, ``, `shows`)}<div class="body stack"><div class="won r${d.p < 4 ? d.p : 0}">${d.p < 4 ? `<i></i>` : ``}<div><h3>${PLACE_[d.p - 1]} place</h3><p>${lvName(R, d.lv)} level${d.pay ? `, ${t6(d.pay)}` : ``}, ${d.xp} XP</p></div></div><p class="quote">${d.w}</p>${d.up ? `<p class="good"><b>${lvName(R, d.lv + 1)} level is open to you in this class now.</b></p>` : ``}<ol class="placs">${rows.map(([n, v, me]) => `<li class="${me ? `me` : ``}"><span>${e6(n)}</span><b>${v}</b></li>`).join(``)}</ol><button class="btn" data-do="shows">Back to the show</button></div></section>`);
  };
}
BOOKS.show = `Shows`;
// ----- Ribbons on the trophy room wall -----
{
  let B = LodgeRoom.prototype, fur = B.furnish;
  B.furnish = function (b, r, has, v, dk) {
    fur.call(this, b, r, has, v, dk); let L = [...(this.g.save.ribbons || [])].sort((p, q) => q.q[1] - p.q[1] || p.q[0] - q.q[0]).slice(0, 10); if (!L.length) return; let w = 1, u = 3.3, y = 1.62, W = 0.92, H = 1.24, cv = document.createElement(`canvas`); cv.width = 736; cv.height = 992; let x = cv.getContext(`2d`), col = [`#2d5da8`, `#a8332d`, `#e9e3d2`];
    x.fillStyle = `#3a4a36`; x.fillRect(0, 0, 736, 992); x.fillStyle = `#0002`; for (let i = 0; i < 60; i++) x.fillRect(0, i * 17, 736, 6);
    L.forEach((e, i) => { let X0 = 92 + (i % 5) * 138, Y0 = 170 + Math.floor(i / 5) * 460, c = col[e.q[0] - 1]; x.fillStyle = c; for (let k of [-1, 1]) { x.beginPath(); x.moveTo(X0 + k * 6, Y0 + 20); x.lineTo(X0 + k * 40, Y0 + 210); x.lineTo(X0 + k * 24, Y0 + 192); x.lineTo(X0 + k * 6, Y0 + 210); x.closePath(); x.fill(); } for (let k = 0; k < 18; k++) { let a = (k / 18) * 6.283; x.beginPath(); x.arc(X0 + Math.cos(a) * 44, Y0 + Math.sin(a) * 44, 13, 0, 7); x.fill(); } x.beginPath(); x.arc(X0, Y0, 46, 0, 7); x.fill(); x.fillStyle = `#f4eedd`; x.beginPath(); x.arc(X0, Y0, 33, 0, 7); x.fill(); x.fillStyle = `#2a2118`; x.textAlign = `center`; x.font = `700 38px Georgia, serif`; x.fillText([`1st`, `2nd`, `3rd`][e.q[0] - 1], X0, Y0 + 13); x.fillStyle = `#f4eedd`; x.font = `600 23px Georgia, serif`; x.fillText(SHOWLV[e.z === `za` ? `za` : `us`][e.q[1]], X0, Y0 + 246); });
    this.slab(b, w, u, y, 0.03, W + 0.1, H + 0.1, 0.05, dk); this.quads([{ w, x: u, y, d: 0.062, W, H, cell: 0 }], cv, 1, 1); this.items.push({ kind: `ribbons`, w, u, y, r: 0.6, n: 1.9, title: `Show ribbons, ${(this.g.save.ribbons || []).length}`, text: L.slice(0, 6).map((e) => `${RIBBON_[e.q[0] - 1]}: ${e.n}, ${CLASSES[e.q[2]].name.toLowerCase()}`).join(`. `) });
  };
}
{
  let fix = py, okShow = (R) => {
    let W = R.show; W && !(SHOWS[W.k] && Number.isFinite(W.y) && Number.isFinite(W.till) && W.done && typeof W.done == `object`) && (R.show = null); if (R.show) for (let c in W.done) { let d = W.done[c]; (!CLASSES[c] || !d || !Number.isFinite(d.v) || !(d.p > 0 && d.p < 7) || ![0, 1, 2].includes(d.lv)) && delete W.done[c]; }
    R.shows !== void 0 && (R.shows = (Array.isArray(R.shows) ? R.shows : []).filter((q) => q && SHOWS[q.k] && Array.isArray(q.L)).map((q) => ({ ...q, L: q.L.filter((r) => r && CLASSES[r.c] && r.p > 0 && r.p < 7 && [0, 1, 2].includes(r.lv)) })).slice(0, 12)); R.won !== void 0 && !Number.isFinite(R.won) && delete R.won; delete R.halt;
  };
  py = function (e) { let n = fix(e); if (n) { allLand(n).forEach(okShow); n.ribbons !== void 0 && (n.ribbons = (Array.isArray(n.ribbons) ? n.ribbons : []).filter((e) => e && okRibbons([e.q]).length && typeof e.n == `string`).slice(-60)); (!n.showUp || typeof n.showUp != `object` || Array.isArray(n.showUp)) && delete n.showUp; for (let c in n.showUp || {}) (!CLASSES[c] || ![1, 2].includes(n.showUp[c])) && delete n.showUp[c]; } return n; }; l6.fix = py;
}
Object.assign(l6.r2, { SHOWS, CLASSES, judgeParts, showScore, rivalsFor, ranchScore, nextShow });
