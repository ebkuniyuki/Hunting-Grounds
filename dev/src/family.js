// ===== Ranch families: names, family trees, choosing mates and breeding goals =====
// Blood is an animal's genes for size and horn as a number. 100 is an average wild animal of its kind, so every kind can be compared.
var bloodOf = (a) => Math.round(a.g.a * 100), frameOf = (a) => Math.round(a.g.b * 100);
// Animals that are gone but still matter to a living one stay in R.fam, so a tree does not end at the sale barn
var famFind = (R, id) => (id ? R.animals.find((a) => a.id === id) || R.fam?.[id] || null : null);
var famName = (R, id) => { let a = famFind(R, id); return a ? (a.nm ? `${a.nm} (#${id})` : `#${id}`) : `#${id}`; };
// How many generations of an animal's family were born on this land
function genOf(R, a, deep = 0) { if (!a?.dam) return 0; if (a.gn) return a.gn; if (deep > 12) return 1; return 1 + Math.max(genOf(R, famFind(R, a.dam), deep + 1), genOf(R, famFind(R, a.sire), deep + 1)); }
var rareOf = (a) => (a.g.c[0] !== `n` && a.g.c[0] === a.g.c[1] ? a.g.c[0] : ``), coatWord = (s, c) => (i4[s].find((e) => e[0] === c)?.[1] || c).toLowerCase();
var grownUp = (R, a) => ageOf(R, a) > STOCK[a.s].mature;
function famLost(R, L, why) { for (let a of L) { let g = genome(R, a); (R.fam ||= {})[a.id] = { id: a.id, s: a.s, x: a.x, b: a.b, ...(a.dam ? { dam: a.dam, sire: a.sire, gn: genOf(R, a) } : {}), g: { a: a.g.a, b: a.g.b, c: a.g.c }, r: Math.round(g.rating), ...(a.nm ? { nm: a.nm } : {}), ...(a.rb ? { rb: a.rb } : {}), out: typeof why == `function` ? why(a) : why, d: R.day }; } }
// Forget everybody who is more than three generations behind a living animal, unless they won something
function famKeep(R) {
  if (!R.fam) return; let need = new Set(), walk = (id, n) => { if (!id || n > 3) return; let a = famFind(R, id); if (!a) return; need.add(id); walk(a.dam, n + 1); walk(a.sire, n + 1); };
  for (let a of R.animals) { walk(a.dam, 1); walk(a.sire, 1); a.p && walk(a.p.id, 1); }
  Object.values(R.fam).filter((a) => a.rb).sort((a, b) => b.d - a.d).slice(0, 12).forEach((a) => need.add(a.id)); for (let id in R.fam) need.has(+id) || delete R.fam[id];
}
var whyGone = (R, a) => { let re = new RegExp(`#${a.id}(?!\\d)`), t = R.log.find((e) => e.day === R.day && re.test(e.text) && /died|left through|Poachers/.test(e.text))?.text || ``; return /old age/.test(t) ? `Died of old age` : /died/.test(t) ? `Died` : /left/.test(t) ? `Left through the fence` : /Poachers/.test(t) ? `Taken by poachers` : `Gone`; };

// ----- What a pair would produce -----
var sonMemo = new Map();
function sonAt(s, a, b) { let k = `${s}${Math.round(a * 50)}_${Math.round(b * 20)}`; if (!sonMemo.has(k)) { let S = STOCK[s], n = 0; for (let i = 0; i < 6; i++) n += genome({ day: 9000 }, { id: 0, s, x: `m`, b: 9000 - Math.round((S.mature + 4.6) * 365), seed: 7717 * i + 131, g: { a, b, c: [`n`, `n`] } }).rating; sonMemo.set(k, Math.round(n / 6)); } return sonMemo.get(k); }
function pairLook(f, m) {
  let kin = kinOf(f, m), cut = kin ? 0.05 : 0, a = X((f.g.a + m.g.a) / 2 - cut, 0.7, 1.45), b = X((f.g.b + m.g.b) / 2 - cut, 0.7, 1.45), coat = null;
  for (let c of new Set(f.g.c)) if (c !== `n` && m.g.c.includes(c)) { let p = (f.g.c.filter((q) => q === c).length * m.g.c.filter((q) => q === c).length) / 4; (!coat || p > coat.p) && (coat = { c, p }); }
  return { kin, a: Math.round(a * 100), b: Math.round(b * 100), son: sonAt(f.s, a, b), coat };
}
var oddsWord = (p) => (p >= 1 ? `Every one` : p >= 0.5 ? `One in two` : `One in four`);
var pairLine = (s, q) => `Young average blood ${q.a}, body ${q.b}. A son should grow to about ${q.son}.${q.coat ? ` ${oddsWord(q.coat.p)} would be ${coatWord(s, q.coat.c)}.` : ``}${q.kin ? ` <b class="bad">${capOf(q.kin)}, so the young come out weaker.</b>` : ``}`;
var studs = (R, s) => R.animals.filter((a) => a.s === s && a.x === `m` && grownUp(R, a) && a.h > 0.45), dams = (R, s) => R.animals.filter((a) => a.s === s && a.x === `f` && ageOf(R, a) > STOCK[s].mature - 0.35 && ageOf(R, a) < STOCK[s].life);

// ----- Goals. Each has three steps, and each step pays once on this ranch. -----
var AIMS = {
  heads: { name: `Bigger heads`, steps: [115, 128, 140], ask: (n) => `Have an animal born here with blood ${n} or better.`, best: (R) => R.animals.reduce((m, a) => (a.dam ? Math.max(m, bloodOf(a)) : m), 0), score: (f, m) => m.g.a },
  body: { name: `Heavier animals`, steps: [112, 122, 132], ask: (n) => `Have an animal born here with body ${n} or better.`, best: (R) => R.animals.reduce((m, a) => (a.dam ? Math.max(m, frameOf(a)) : m), 0), score: (f, m) => m.g.b },
  coat: { name: `Rare coats`, steps: [1, 3, 6], ask: (n) => (n > 1 ? `Have ${many2(n)} animals with rare coats, all born here, at one time.` : `Have an animal with a rare coat born here.`), best: (R) => R.animals.filter((a) => a.dam && rareOf(a)).length, score: (f, m) => (pairLook(f, m).coat?.p || 0) * 2 + (m.g.c.some((c) => c !== `n`) ? 0.3 : 0) + m.g.a * 0.2 },
  line: { name: `A long family line`, steps: [2, 3, 4], ask: (n) => `Have an animal from the ${[``, `first`, `second`, `third`, `fourth`, `fifth`][n]} generation born on this land.`, best: (R) => R.animals.reduce((m, a) => Math.max(m, genOf(R, a)), 0), score: (f, m) => (m.g.a + m.g.b) / 2 },
}, AIMPAY = [600, 1600, 4000];
var aimFor = (R, s) => (AIMS[R.aim?.[s]] ? R.aim[s] : ``), aimStep = (R, k) => R.bred?.[k] || 0;
// The best mate for every female. Spread over a few males, so the next generation is not all half brothers and sisters.
function pairAll(R, s) {
  let A = AIMS[aimFor(R, s)] || AIMS.heads, M = studs(R, s), used = new Map(), n = 0; if (!M.length) return 0;
  for (let f of dams(R, s).filter((f) => f.mate === void 0 || f.ma).sort((a, b) => b.g.a - a.g.a)) { let b = M.map((m) => [m, A.score(f, m) - (kinOf(f, m) ? 0.14 : 0) - (used.get(m) || 0) * 0.018]).sort((p, q) => q[1] - p[1])[0][0]; used.set(b, (used.get(b) || 0) + 1); f.mate = b.id; f.ma = 1; n++; } return n;
}
{
  let tick = ranchTick, pay = guestPay, lose = ranchLose;
  ranchTick = (R, hunted) => {
    if (crewOf(R, `wild`)) for (let s in R.aim || {}) aimFor(R, s) && pairAll(R, s);
    let was = R.animals.slice(), news = tick(R, hunted), live = new Set(R.animals.map((a) => a.id)), gone = was.filter((a) => !live.has(a.id)), old = new Set(was.map((a) => a.id)), more = []; famLost(R, gone, (a) => whyGone(R, a));
    for (let a of R.animals) { a.dam && !old.has(a.id) && (a.gn = genOf(R, a)); a.mate > 0 && !live.has(a.mate) && (delete a.mate, delete a.ma); }
    for (let k in AIMS) { let i = aimStep(R, k); if (i < 3 && AIMS[k].best(R) >= AIMS[k].steps[i]) { (R.bred ||= {})[k] = i + 1; let s = l6.save, m = AIMPAY[i], t = `Breeding goal reached: ${AIMS[k].name.toLowerCase()}, step ${i + 1} of 3. ${t6(m)}.`; s.money += m; s.stats.earned += m; earn(R, m, `goal`, AIMS[k].name); note(R, t, `good`); more.push({ text: t, kind: `good` }); } }
    famKeep(R); more.length && (R.news = [...(R.news || []), ...more].slice(-12)); return [...news, ...more];
  };
  guestPay = (R) => { let was = R.animals.slice(), p = pay(R); famLost(R, was.filter((a) => !R.animals.includes(a)), `Taken by a guest`); return p; };
  ranchLose = (save, g) => { let a = g.rid && save.ranch?.animals.find((q) => q.id === g.rid); a && famLost(save.ranch, [a], `Taken by you`); lose(save, g); };
}

// ----- Screens -----
{
  let P = o6.prototype, sell = P.sellMany, look = P.do_look, again = (ui, tab) => ui.keepScroll(() => ui.do_ranch(tab)), say = (ui, t, k = `good`) => { ui.rmsg = [t, k]; };
  P.sellMany = function (L) { let R = this.g.save.ranch, r; famLost(R, L, `Sold`); r = sell.call(this, L); for (let a of R.animals) a.mate > 0 && L.some((q) => q.id === a.mate) && (delete a.mate, delete a.ma); return r; };
  let word = (n) => (n > 122 ? `outstanding` : n > 110 ? `strong` : n > 94 ? `average` : n > 84 ? `below average` : `weak`);
  let mateLine = (R, f) => { let m = f.mate > 0 && R.animals.find((q) => q.id === f.mate), now = f.p ? `Carrying young${f.p.id ? ` by ${famName(R, f.p.id)}` : ``}, due in about ${weeks(Math.max(7, f.p.due - R.day))}. ` : ``; return now + (f.mate === -1 ? `${now ? `After that, n` : `N`}ot to be bred.` : m ? `${now ? `Next with` : `With`} ${famName(R, m.id)}: ${pairLine(f.s, pairLook(f, m)).replace(`Young average`, `young average`)}` : `${now ? `Next time she` : `She`} picks her own mate.`); };
  // ----- The Breeding tab -----
  P.ranch_breed = function (e, R) {
    let list = Object.keys(STOCK).filter((s) => R.animals.some((a) => a.s === s)), top = this.showCard?.(R) || ``; list.includes(this.hsp) || (this.hsp = list[0]); if (!list.length) return `${top}<p>There are no animals on the place to breed. Buy some first.</p>`;
    let s = this.hsp, k = aimFor(R, s), F = dams(R, s).sort((a, b) => b.g.a - a.g.a), M = studs(R, s), all = R.animals.filter((a) => a.s === s), wild = crewOf(R, `wild`), gens = [], loose = F.filter((f) => f.mate === void 0).length, avg = (L, f) => Math.round(L.reduce((n, a) => n + f(a), 0) / L.length);
    for (let a of all) (gens[Math.min(4, genOf(R, a))] ||= []).push(a); let names = [`Bought or wild`, `First born here`, `Second generation`, `Third generation`, `Fourth and later`], rare = STOCK[s].rare.length, carry = all.filter((a) => a.g.c.some((c) => c !== `n`)).length;
    return `${top}<div class="seg">${list.map((q) => chip(`bsee:${q}`, `${gv[q].short}, ${R.animals.filter((a) => a.s === q).length}`, q === s)).join(``)}</div><div class="cols"><div><h3>What you are breeding for</h3><div class="seg">${Object.entries(AIMS).filter(([q]) => q !== `coat` || rare).map(([q, A]) => chip(`aim:${s}:${q}`, A.name, q === k)).join(``)}</div>
${k ? AIMS[k].steps.map((n, i) => { let done = aimStep(R, k) > i, next = aimStep(R, k) === i, b = AIMS[k].best(R); return `<div class="ln"><span class="${done ? `good` : next ? `` : `muted`}"><b>Step ${i + 1}</b><br><small>${AIMS[k].ask(n)}${next ? ` Best so far: ${b || `none`}.` : ``}</small></span><b>${done ? `Done` : t6(AIMPAY[i])}</b></div>`; }).join(``) : `<p class="muted">Pick a goal. Each has three steps, and each step pays once on this ranch.</p>`}
${M.length && F.length ? `<div class="row wrap" style="margin-top:12px"><button class="btn sm" data-do="pairall">Pick mates for me</button>${F.some((f) => f.mate !== void 0) ? `<button class="btn alt sm" data-do="pairnone">Clear all mates</button>` : ``}</div><p class="muted">${wild ? `${first(wild)} pairs new females for this goal by themselves, every two weeks. Mates you choose yourself are left alone.` : `This picks the best mate for each female that does not have one chosen by you. A wildlife manager would do it for you.`}</p>` : `<p class="bad">${F.length ? `There is no grown male.` : `There is no grown female.`}</p>`}</div>
<div><h3>Blood by generation</h3>${gens.map((L, i) => L && `<div class="ln"><span>${names[i]}<br><small class="muted">${L.length} ${many(s, L.length).toLowerCase()}, body ${avg(L, frameOf)}</small></span>${meterOf((avg(L, bloodOf) - 65) / 80)}<b>${avg(L, bloodOf)}</b></div>`).filter(Boolean).join(``)}<p class="muted">Blood is the genes for ${[`whitetail`, `axis`, `muley`, `elk`, `fallow`].includes(s) ? `antlers` : `horn and trophy size`}. 100 is an average wild animal. Young land near the middle of their parents, so keep the best and sell the rest.${rare ? ` ${carry ? `${capOf(many2(carry))} of these ${carry > 1 ? `carry` : `carries`} a rare coat. It shows only when both parents pass it on.` : `None of these carry a rare coat.`}` : ``}</p></div></div>
<h3>Females and their mates</h3>${loose ? `<p class="muted">${capOf(many2(loose))} ${loose > 1 ? `pick their own mates` : `picks her own mate`}.</p>` : ``}${(this.allF ? F : F.slice(0, 24)).map((f) => `<div class="ln prs"><span><b>${aniName(f)}</b>, blood ${bloodOf(f)}, body ${frameOf(f)}<br><small>${mateLine(R, f)}</small></span><span class="bt"><button class="btn alt sm" data-do="mate:${f.id}">Mate</button><button class="btn alt sm" data-do="family:${f.id}">Family</button></span></div>`).join(``) || `<p class="muted">None are old enough yet.</p>`}${F.length > 24 && !this.allF ? `<button class="btn alt sm" style="margin-top:10px" data-do="allfem">Show all ${F.length}</button>` : ``}
<h3>Grown males</h3>${M.sort((a, b) => b.g.a - a.g.a).map((m) => `<div class="ln prs"><span><b>${aniName(m)}</b>, blood ${bloodOf(m)}, body ${frameOf(m)}<br><small>${((n) => (n ? `Chosen for ${n} female${n > 1 ? `s` : ``}.` : `Not chosen for anyone.`))(R.animals.filter((f) => f.mate === m.id).length)} ${((n) => (n ? `Father of ${n} here.` : `No young here yet.`))(R.animals.filter((q) => q.sire === m.id).length)}</small></span><span class="bt"><button class="btn alt sm" data-do="stud:${m.id}">Use him</button><button class="btn alt sm" data-do="family:${m.id}">Family</button></span></div>`).join(``) || `<p class="muted">None on the place.</p>`}`;
  };
  P.do_allfem = function () { this.allF = 1; again(this, `breed`); this.allF = 0; };
  P.do_bsee = function (s) { this.hsp = s; this.do_ranch(`breed`); };
  P.do_aim = function (s, k) { let R = this.g.save.ranch; if (!AIMS[k] || !STOCK[s]) return; R.aim ||= {}; R.aim[s] === k ? delete R.aim[s] : (R.aim[s] = k); this.g.audio.ui(`note`); this.g.persist(); again(this); };
  P.do_pairall = function () { let R = this.g.save.ranch, n = pairAll(R, this.hsp); say(this, n ? `Mates picked for ${n} ${many(this.hsp, n).toLowerCase()}.` : `You have chosen every mate yourself. Clear them first if you want new ones.`); this.g.audio.ui(`note`); this.g.persist(); again(this); };
  P.do_pairnone = function () { let R = this.g.save.ranch; for (let a of R.animals) a.s === this.hsp && (delete a.mate, delete a.ma); say(this, `They pick their own mates now.`); this.g.persist(); again(this); };
  P.do_mate = function (id) {
    let R = this.g.save.ranch, f = R.animals.find((a) => a.id === +id); if (!f || f.x !== `f`) return this.do_ranch(`breed`); let M = studs(R, f.s).map((m) => [m, pairLook(f, m)]).sort((a, b) => (a[1].kin ? 1 : 0) - (b[1].kin ? 1 : 0) || b[1].a - a[1].a);
    this.show(`mate`, `<section class="sheet">${i6(`A mate for ${aniName(f, 1)}`, ``, `ranch:breed`)}<div class="body rb"><p>Blood ${bloodOf(f)}, ${word(bloodOf(f))}. Body ${frameOf(f)}. ${ageOf(R, f).toFixed(1)} years old.${f.p ? ` She is carrying young${f.p.id ? ` by ${famName(R, f.p.id)}` : ``}, so this is for next time.` : ``}</p>${M.map(([m, q]) => `<div class="ln prs"><span><b>${aniName(m)}</b>, blood ${bloodOf(m)}, body ${frameOf(m)}<br><small>${pairLine(f.s, q)}</small></span><button class="btn ${f.mate === m.id ? `` : `alt`} sm" aria-pressed="${f.mate === m.id}" data-do="setmate:${f.id}:${m.id}">${f.mate === m.id ? `Chosen` : `Choose`}</button></div>`).join(``) || `<p class="bad">There is no grown male to choose.</p>`}<div class="row wrap" style="margin-top:14px"><button class="btn ${f.mate === void 0 ? `` : `alt`} sm" data-do="setmate:${f.id}:0">Let her choose</button><button class="btn ${f.mate === -1 ? `` : `alt`} sm" data-do="setmate:${f.id}:-1">Do not breed her</button></div></div></section>`);
  };
  P.do_setmate = function (id, to) { let R = this.g.save.ranch, f = R.animals.find((a) => a.id === +id), m = R.animals.find((a) => a.id === +to); if (!f) return this.do_ranch(`breed`); delete f.ma; if (+to === 0) delete f.mate; else if (+to === -1) f.mate = -1; else if (m && m.s === f.s && m.x === `m`) f.mate = m.id; this.g.audio.ui(`note`); this.g.persist(); this.do_ranch(`breed`); };
  P.do_stud = function (id) { let R = this.g.save.ranch, m = R.animals.find((a) => a.id === +id); if (!m) return; let F = dams(R, m.s), ok = F.filter((f) => !kinOf(f, m)), no = F.length - ok.length; for (let f of ok) { f.mate = m.id; delete f.ma; } say(this, ok.length ? `${aniName(m)} is the mate for ${ok.length} ${many(m.s, ok.length).toLowerCase()} now.${no ? ` ${capOf(many2(no))} ${no > 1 ? `are` : `is`} close family and ${no > 1 ? `were` : `was`} left out.` : ``}` : F.length ? `Every grown female is close family of his.` : `There are no grown females for him.`, ok.length ? `good` : `bad`); this.g.audio.ui(`note`); this.g.persist(); this.do_ranch(`breed`); };

  // ----- A family tree -----
  let box = (R, id, role) => {
    if (!id) return `<div class="tn no"><small>${role}</small><b>Not from here</b></div>`; let a = famFind(R, id); if (!a) return `<div class="tn no"><small>${role}</small><b>#${id}</b><span>No record</span></div>`; let won = (a.rb || []).filter((q) => q[0] === 1).length;
    return `<button class="tn ${a.x} ${a.out ? `gone` : ``}" data-do="family:${id}"><small>${role}</small><b>${a.nm || `#${id}`}</b><span>Blood ${bloodOf(a)}${rareOf(a) ? `, ${coatWord(a.s, rareOf(a))}` : ``}</span>${won ? `<span class="rbn">${won} blue ribbon${won > 1 ? `s` : ``}</span>` : ``}${a.out ? `<span>${a.out}</span>` : ``}</button>`;
  };
  P.do_family = function (id) {
    let R = this.g.save.ranch, a = famFind(R, +id); if (!a) return this.do_ranch(`herd`); let live = !a.out, D = famFind(R, a.dam), S = famFind(R, a.sire), kids = R.animals.filter((q) => q.dam === a.id || q.sire === a.id), sold = Object.values(R.fam || {}).filter((q) => q.dam === a.id || q.sire === a.id), sibs = R.animals.filter((q) => q.id !== a.id && ((a.dam && q.dam === a.dam) || (a.sire && q.sire === a.sire))), gn = genOf(R, a), back = this.famBack && this.name === `family` ? this.famBack : this.rtab === `breed` ? `ranch:breed` : `ranch:herd`; this.famBack = back;
    let two = (q, r1, r2) => `<div class="tk"><div class="tb">${box(R, q?.sire, r1)}</div><div class="tb">${box(R, q?.dam, r2)}</div></div>`, line = (L) => L.map((q) => `<button class="btn alt sm" data-do="family:${q.id}">${q.nm || `#${q.id}`}, ${q.x === `m` ? `male` : `female`}, ${bloodOf(q)}${q.out ? `, ${q.out.toLowerCase()}` : ``}</button>`).join(``), kin = D && S ? kinOf(D, S) : ``;
    this.show(`family`, `<section class="sheet">${i6(aniName(a), ``, back)}<div class="body rb"><p>${gv[a.s].name}, ${a.x === `m` ? `male` : `female`}. Blood ${bloodOf(a)}, body ${frameOf(a)}.${live ? ` ${ageOf(R, a).toFixed(1)} years old.` : ` ${a.out}, ${agoOf(R, a.d)}.`} ${gn ? `${[``, `First`, `Second`, `Third`, `Fourth`, `Fifth`][gn] || `${gn}th`} generation born on this land.` : `Not born here.`}${kin ? ` <span class="bad">The parents were ${kin === `same mother` || kin === `same father` ? `half brother and sister` : kin}.</span>` : ``}</p>
${live ? `<label class="nmr"><span>Name</span><input id="aninm" maxlength="18" value="${e6(a.nm || ``)}" placeholder="Give a name" autocomplete="off"></label>` : ``}
<div class="tree"><div class="tb self">${box(R, a.id, a.x === `m` ? `Male` : `Female`)}</div>${a.dam || a.sire ? `<div class="tk"><div class="tb up">${box(R, a.sire, `Father`)}${two(S, `His father`, `His mother`)}</div><div class="tb up">${box(R, a.dam, `Mother`)}${two(D, `Her father`, `Her mother`)}</div></div>` : `<p class="muted">This animal came from outside, so its parents are not known.</p>`}</div>
${(a.rb || []).length ? `<h3>Ribbons</h3>${ribbonList(a.rb)}` : ``}
<h3>Young</h3>${kids.length + sold.length ? `<div class="row wrap">${line([...kids, ...sold])}</div>` : `<p class="muted">None on record.</p>`}${sibs.length ? `<h3>Brothers and sisters here</h3><div class="row wrap">${line(sibs)}</div>` : ``}
${live ? `<div class="row wrap" style="margin-top:16px"><button class="btn sm" data-do="look:${a.id}:0">Look it over</button>${a.x === `f` ? `<button class="btn alt sm" data-do="mate:${a.id}">Choose a mate</button>` : grownUp(R, a) ? `<button class="btn alt sm" data-do="stud:${a.id}">Use him as a father</button>` : ``}</div>` : ``}</div></section>`);
    this.el.querySelector(`#aninm`)?.addEventListener(`change`, (n) => { let v = n.target.value.replace(/[<>&"`#()]/g, ``).trim().slice(0, 18); v ? (a.nm = v) : delete a.nm; this.g.persist(); this.do_family(a.id); });
  };
  P.do_look = function (id, sale) { look.call(this, id, sale); if (sale === `1`) return; let a = this.g.save.ranch.animals.find((q) => q.id === +id), pl = a && this.el.querySelector(`.plaque`); pl && pl.insertAdjacentHTML(`beforeend`, `<p>Blood ${bloodOf(a)}, body ${frameOf(a)}.</p>${(a.rb || []).length ? ribbonList(a.rb) : ``}<button class="btn alt sm" data-do="family:${a.id}">${a.nm ? `Family tree` : `Family tree and name`}</button>`); };
}
// Animals with a name or a ribbon are worth recognizing when you meet them on the land
{
  let up = u3.prototype.update; u3.prototype.update = function (dt) {
    let r = up.call(this, dt), p = this.p, w = this.w; if (!this.land || this.game.scout || (p.mode !== `binos` && p.mode !== `aim`) || (this.ownT = (this.ownT || 0) - dt) > 0) return r; this.ownT = 0.6; let q = p.pos, fx = Math.sin(p.view.yaw), fz = Math.cos(p.view.yaw);
    for (let a of w.animals) { if (!a.g.rid || a.dead || a.gone || this.ownMet?.has(a.g.rid)) continue; let dx = a.pos.x - q.x, dz = a.pos.z - q.z, d = Math.hypot(dx, dz); if (d > 260 || (dx * fx + dz * fz) / (d || 1) < 0.996) continue; let own = this.land.animals.find((b) => b.id === a.g.rid); if (!own || (!own.nm && !own.rb) || w.veg.sightBlock(q.x, p.eyeY, q.z, a.pos.x, a.pos.y + 1, a.pos.z) >= 1) continue; (this.ownMet ||= new Set()).add(a.g.rid); let won = (own.rb || []).filter((b) => b[0] === 1).length; this.hud.toast(`${aniName(own)}${won ? `, winner of ${won} blue ribbon${won > 1 ? `s` : ``}` : ``}.`, `sign`); break; } return r;
  };
}
// ----- Old and damaged saves -----
{
  let fix = py, okFam = (R) => {
    for (let a of R.animals) { a.x === `m` || (a.x = `f`); a.nm !== void 0 && (a.nm = String(a.nm).replace(/[<>&"`#()]/g, ``).trim().slice(0, 18)) || delete a.nm; a.mate !== void 0 && !Number.isFinite(a.mate) && delete a.mate; a.rb !== void 0 && (a.rb = okRibbons(a.rb)) && (a.rb.length || delete a.rb); a.gn !== void 0 && !(a.gn > 0) && delete a.gn; }
    let F = R.fam && typeof R.fam == `object` && !Array.isArray(R.fam) ? R.fam : {}, out = {}; for (let k in F) { let a = F[k]; if (!a || !STOCK[a.s] || !a.g || !Number.isFinite(a.g.a) || !Number.isFinite(a.g.b) || !Array.isArray(a.g.c) || !(+k > 0)) continue; a.id = +k; a.x === `m` || (a.x = `f`); a.out = String(a.out || `Gone`).replace(/[<>&"`]/g, ``).slice(0, 30); a.nm !== void 0 && ((a.nm = String(a.nm).replace(/[<>&"`#()]/g, ``).trim().slice(0, 18)) || delete a.nm); a.rb !== void 0 && ((a.rb = okRibbons(a.rb)).length || delete a.rb); Number.isFinite(a.d) || (a.d = 0); out[k] = a; } Object.keys(out).length ? (R.fam = out) : delete R.fam;
    for (let k of [`aim`, `bred`]) R[k] !== void 0 && (typeof R[k] != `object` || !R[k] || Array.isArray(R[k])) && delete R[k]; for (let k in R.bred || {}) AIMS[k] && Number.isFinite(R.bred[k]) ? (R.bred[k] = X(Math.floor(R.bred[k]), 0, 3)) : delete R.bred[k];
  };
  py = function (e) { let n = fix(e); if (n) for (let R of allLand(n)) okFam(R); return n; }; l6.fix = py;
}
Object.assign(l6.r2, { bloodOf, genOf, famFind, kinOf, pairLook, pairAll, AIMS, aniName });
