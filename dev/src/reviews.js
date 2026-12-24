// ===== Guest reviews: visitors write down what they really found, and it changes what the next ones pay =====
var KINDSAY = { tours: `drive tour`, stay: `overnight stay`, lease: `lease hunt`, guided: `guided hunt` };
// Each check looks at the real ranch. It answers with [how good or bad it is, what a guest would write, where to fix it].
var CHECKS = {
  roads: (R, c) => { let v = R.rw ?? 1; return v < 0.5 ? [-(0.9 - v), [`The roads shook my teeth loose.`, `Bring a cushion. The roads are terrible.`], `ranch:work`, `Mend the roads`] : v > 0.85 && c.appeal > 25 ? [0.3, [`Good smooth roads all the way around.`, `You can drive the whole place without spilling a coffee.`]] : null; },
  water: (R, c) => (!c.L.water && R.animals.length ? [-0.8, `We never saw a drop of water for the animals.`, `plan`, `Build some water`] : null),
  health: (R, c) => (c.n < 3 ? null : c.h < 0.6 ? [-0.9, [`Some of the animals looked thin to me.`, `I could count ribs on a few of them.`], `ranch:herd`, `Look at the herd`] : c.h > 0.9 ? [0.6, [`I have never seen animals in better shape.`, `Every animal we saw was fat and shiny.`, `You can tell somebody looks after this herd.`]] : null),
  count: (R, c) => (c.n < 5 ? [-0.8, c.n ? `We drove around all day and hardly saw an animal.` : `Pretty land, but there were no animals on it.`, `ranch:buy`, `Look at stock`] : c.n > 24 ? [0.5, [`There was something to look at around every bend.`, `We lost count of the animals before lunch.`]] : null),
  kinds: (R, c) => (c.kinds > 3 ? [0.55, `${capOf(many2(c.kinds))} kinds of animals in one day.`] : c.kinds === 1 && c.n > 7 ? [-0.3, `Nice place, but once you have seen one ${gv[R.animals[0].s].short.toLowerCase()} you have seen them all.`, `ranch:buy`, `Look at other kinds`] : null),
  star: (R, c) => { let a = R.animals.filter((q) => q.nm && (q.rb || ageOf(R, q) > 2))[0]; return a ? [0.6, `We got a long look at ${a.nm}. Worth the trip by itself.`] : null; },
  ribbon: (R) => { let a = R.animals.find((q) => (q.rb || []).some((b) => b[0] === 1)); return a ? [0.6, `They have a show winner here, and you can tell.`] : null; },
  coat: (R) => { let a = R.animals.find((q) => rareOf(q)); return a ? [0.55, `I had never seen a ${coatWord(a.s, rareOf(a))} ${gv[a.s].short.toLowerCase()} before.`] : null; },
  head: (R, c) => (c.top > 72 ? [0.55, [`One old male out there stopped the whole truck.`, `I will be thinking about that big male for a year.`]] : null),
  fence: (R) => (R.fence !== `none` && (R.fw ?? 1) < 0.42 ? [-0.6, `The fence is falling down in places.`, `ranch:work`, `Mend the fence`] : null),
  worn: (R) => { let e = R.items.filter((q) => q.ready <= R.day && !BUILDS[q.t].fence && (q.w ?? 1) < 0.36).sort((a, b) => a.w - b.w)[0]; return e ? [-0.6, `Somebody needs to fix the ${itemName(R, e).toLowerCase()}.`, `ranch:work`, `See what needs work`] : null; },
  creek: (R) => (PLOTS[R.plot].creek && !R.items.some((e) => BUILDS[e.t].shape === `bridge` && !BUILDS[e.t].foot) ? [-0.35, `Half of the place is over the creek, and there is no way to drive there.`, `plan`, `Look at bridges`] : null),
  bed: (R, c) => (c.k !== `stay` ? null : hasUp(R, `lodge`) ? [0.7, [`The lodge is the nicest place I have slept in years.`, `Coffee on the lodge porch at sunrise. Perfect.`]] : hasUp(R, `cabin`) ? [0.35, `A clean cabin and a dark sky. That is all I wanted.`] : [0.1, `Sleeping in a tent out there was something else.`]),
  sit: (R) => (hasUp(R, `deck`) ? [0.5, [`We sat on the viewing platform until dark.`, `The viewing platform is worth the climb.`]] : hasUp(R, `firepit`) ? [0.4, `The fire pit at night was the best part.`] : null),
  blind: (R, c) => (c.k !== `lease` && c.k !== `guided` ? null : hasUp(R, ...BLINDS_) ? [0.45, [`The blind was in just the right spot.`, `Sat in the blind all morning and never got bored.`]] : [-0.7, `There was not one blind to sit in.`, `plan`, `Put one up`]),
  guide: (R, c) => { let g = crewOf(R, `guide`); return g && c.k !== `stay` ? [0.5, `${first(g)} knew where every animal was.`] : null; },
};
var GUESTN = [`Dale and Rosie`, `The Whitlocks`, `Marguerite P.`, `Hollis B.`, `Two brothers from Lubbock`, `Ines and Tom`, `The Okafor family`, `Wendell K.`, `Pru H.`, `A retired teacher`, `Anneke V.`, `The Castillos`, `Bram and Lena`, `Ruth Ann`, `Four old friends`, `Sipho M.`, `The Lindqvists`, `Joaquin R.`, `A couple on their honeymoon`, `Thabo and Grace`, `Birdie L.`, `The Marsh family`];
function lookAround(R, k) {
  let L = landReport(R), n = R.animals.length, c = { k, L, n, h: n ? R.animals.reduce((s, a) => s + a.h, 0) / n : 1, kinds: new Set(R.animals.map((a) => a.s)).size, appeal: guestReport(R).appeal, top: R.animals.reduce((m, a) => (a.x === `m` && grownUp(R, a) ? Math.max(m, genome(R, a).rating) : m), 0) }, out = [];
  for (let id in CHECKS) { let r = CHECKS[id](R, c); r && out.push({ id, v: r[0], t: Array.isArray(r[1]) ? r[1][Math.floor(Math.random() * r[1].length)] : r[1], go: r[2], how: r[3] }); } return { c, out };
}
function writeReview(R, k, r) {
  let { c, out } = lookAround(R, k), good = out.filter((q) => q.v > 0), bad = out.filter((q) => q.v < 0).sort((a, b) => a.v - b.v), V = (R.rev ||= []), seen = new Set(V.slice(0, 3).map((q) => q.gk)), fresh = good.filter((q) => !seen.has(q.id)), pick = (L) => (L.length ? r.weighted(L.map((q) => [q, Math.abs(q.v)])) : null);
  // Somebody who complained comes back to see whether it was fixed
  let old = V.find((q) => q.bk && !q.done && R.day - q.d >= 14 && !out.some((p) => p.id === q.bk && p.v < 0)), back = old && r.chance(0.45), g = pick(fresh.length ? fresh : good), b = bad.length ? (r.chance(0.7) ? bad[0] : pick(bad)) : null, sum = 2.7 + c.appeal / 90 + good.reduce((s, q) => s + q.v, 0) * 0.35 + bad.reduce((s, q) => s + q.v, 0) * 0.95 + r.normal(0, 0.3), stars = X(Math.round(sum + (back ? 0.7 : 0)), 1, 5);
  if (stars === 5) b = null; if (stars === 1 && b) g = null;
  let names = GUESTN.filter((n) => !V.some((q) => q.n === n)), e = { d: R.day, k, n: back ? old.n : r.pick(names.length ? names : GUESTN), s: stars, g: g?.t || ``, gk: g?.id || ``, b: b?.t || ``, bk: b?.id || ``, nw: 1 }; if (back) { old.done = 1; e.back = old.bk; e.tip = r.int(4, 12) * 10; }
  V.unshift(e); V.length > 14 && (V.length = 14); return e;
}
var FIXED = { roads: `the roads are fixed`, water: `there is water now`, health: `the animals look well fed`, count: `there are plenty of animals to see`, kinds: `there are new kinds of animals`, fence: `the fence is mended`, worn: `the broken things are fixed`, creek: `you can drive over the creek`, blind: `there is a blind to sit in` };
var revAvg = (R) => { let L = (R.rev || []).slice(0, 8); return L.length > 2 ? L.reduce((s, q) => s + q.s, 0) / L.length : 0; };
// Word gets around. Three stars changes nothing.
function reviewPay(R) { let a = revAvg(R); return !a ? 1 : a < 3 ? 1 - (3 - a) * 0.05 : 1 + (a - 3) * 0.1; }
{
  let pay = guestPay; guestPay = (R) => {
    let p = pay(R); if (!p) return p; let g = guestReport(R), r = ranchRng(), open = Object.keys(GUESTS).filter((k) => R.guests?.[k] && !GUESTS[k].need(R, g.has) && GUESTS[k].pay(R, g) > 0); if (!open.length) return p;
    let n = open.length > 1 && r.chance(0.4) ? 2 : 1, ks = open.map((k) => [k, r.next()]).sort((a, b) => a[1] - b[1]).slice(0, n); for (let [k] of ks) { let e = writeReview(R, k, r); if (e.tip) { p += e.tip; earn(R, e.tip, `guests`, `A tip from ${e.n}`); } R.news = [...(R.news || []), { text: `${e.n} left ${many2(e.s)} star${e.s > 1 ? `s` : ``} at ${R.name}.${e.tip ? ` They noticed what you fixed and left a ${t6(e.tip)} tip.` : ``}`, kind: e.s > 3 ? `good` : e.s < 3 ? `bad` : `` }].slice(-12); } return p;
  };
}
MARKS.push([`raves`, `Word gets around`, `Average 4.5 stars over your last eight guest reviews.`, 1200, (R) => (R.rev || []).length > 7 && revAvg(R) >= 4.5]);
{
  let P = o6.prototype, star5 = (n) => `<span class="st5" role="img" aria-label="${n} of 5 stars">${`★`.repeat(n)}<i>${`★`.repeat(5 - n)}</i></span>`;
  P.ranch_guests = function (e, R) {
    let g = guestReport(R), G = R.guests || {}, m = guestMul(R), open = Object.keys(GUESTS).filter((k) => G[k] && !GUESTS[k].need(R, g.has)), vis = open.reduce((s, k) => s + GUESTS[k].pay(R, g), 0) * m, V = R.rev || [], a = revAvg(R), f = reviewPay(R), now = {}; for (let k of new Set(V.map((q) => q.k))) now[k] = lookAround(R, k).out.filter((q) => q.v < 0);
    let page = `<div class="cols"><div><h3>Who can come</h3><p>${vis ? `Guests pay about <b>${t6(vis)}</b> after each hunt you finish.` : `Open something below and it pays after each hunt you finish.`} Every kind of guest stresses the animals a little.</p>${Object.entries(GUESTS).map(([k, W]) => { let n = W.need(R, g.has), pays = Math.round(W.pay(R, g) * m), v = pays ? t6(pays) : k === `lease` ? `needs older males` : `no pay yet`; return `<div class="ln gst"><span><b>${W.name}</b><br><small>${W.desc}</small></span>${n ? `<span class="muted">${n}</span>` : `<button class="btn ${G[k] ? `` : `alt`} sm" aria-pressed="${!!G[k]}" data-do="guest:${k}">${G[k] ? `Open, ${v}` : `Open it, ${v}`}</button>`}</div>`; }).join(``)}
<h3>What visitors like, ${g.appeal} of 100</h3>${g.parts.map(([n, v]) => `<div class="ln"><span>${n}</span><b>${v}</b></div>`).join(``)}</div>
<div><h3>Reviews</h3>${a ? `<p><b>${a.toFixed(1)} stars</b> over the last ${many2(Math.min(8, V.length))}. ${f > 1.004 ? `Word gets around, so guests pay ${Math.round((f - 1) * 100)}% more.` : f < 0.996 ? `Word gets around, so guests pay ${Math.round((1 - f) * 100)}% less.` : `That does not change what guests pay.`}</p>` : `<p class="muted">${V.length ? `Three reviews start to change what guests pay.` : `Guests write a review after each hunt you finish while the place is open to them.`}</p>`}${V.map((q) => { let still = q.bk && !q.done && now[q.k]?.find((p) => p.id === q.bk); return `<div class="rvw ${q.nw ? `new` : ``}">${star5(q.s)} <b>${e6(q.n)}</b><br><small class="muted">${capOf(KINDSAY[q.k])}, ${agoOf(R, q.d)}</small><p>${q.back ? `Back again, and ${FIXED[q.back]}. ` : ``}${e6(q.g)}${q.b ? ` ${e6(q.b)}` : ``}${!q.g && !q.b ? `A quiet day out. Nothing to complain about.` : ``}${q.tip ? ` <b class="good">Left a ${t6(q.tip)} tip.</b>` : ``}</p>${still ? `<button class="btn alt sm" data-do="${still.go}">${still.how}</button>` : q.bk && !q.done ? `<small class="good">Fixed since then.</small>` : ``}</div>`; }).join(``)}</div></div>`;
    V.forEach((q) => delete q.nw); return page;
  };
  let books = P.ranch_books; P.ranch_books = function (e, R) { let n = Object.keys(GUESTS).filter((k) => R.guests?.[k]).length; return books.call(this, e, R).replace(`<!--guests-->`, () => `<h3>Guests</h3><p>${n ? `Open for ${many2(n)} kind${n > 1 ? `s` : ``} of guest${n > 1 ? `s` : ``}.` : `The place is not open to guests.`}</p><button class="btn alt sm" data-do="ranch:guests">Guests and reviews</button>`); };
}
{
  let fix = py; py = function (e) { let n = fix(e); if (n) for (let R of allLand(n)) R.rev !== void 0 && (R.rev = (Array.isArray(R.rev) ? R.rev : []).filter((q) => q && KINDSAY[q.k] && q.s >= 1 && q.s <= 5 && Number.isFinite(q.d) && typeof q.n == `string`).map((q) => ({ ...q, s: Math.round(q.s), g: String(q.g || ``), b: String(q.b || ``), ...(q.back && !FIXED[q.back] ? { back: `` } : {}), ...(q.tip !== void 0 && !Number.isFinite(q.tip) ? { tip: 0 } : {}) })).slice(0, 14)); return n; }; l6.fix = py;
}
Object.assign(l6.r2, { writeReview, lookAround, reviewPay, revAvg, CHECKS });
