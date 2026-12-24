
// ---------- Career: ranks, daily and weekly contracts, client jobs, photo sales, wildlife research, places found ----------
// All progress lives in the save object and changes only through workEvent(), so another player's events could be fed in later.
ry.dart = { slot: `weapon`, name: `Dart rifle`, cal: `Tracking tag`, kind: `rifle`, dart: !0, price: 900, level: 3, v: 92, drag: 0.0014, zero: 27, moa: 2, power: 0.1, mag: 3, cycle: 2, zoom: [2, 5], noise: 40, look: `bolt`, desc: `Does no harm. Puts a research tag on an animal, and tagged animals show on your map on later hunts. Best inside 60 yards.` };
ay.dart = ry.dart;

// ----- Ranks -----
var RANKS = [
  { name: `Beginner Hunter`, perk: `Three contracts a day` },
  { name: `Licensed Hunter`, level: 2, tags: 3, cash: 200, perk: `Weekly contracts open` },
  { name: `Experienced Hunter`, level: 4, jobs: 4, kinds: 4, cash: 600, perk: `Clients start calling with daily jobs` },
  { name: `Professional Hunter`, level: 6, jobs: 12, best: 60, cash: 1500, pay: 0.1, perk: `Contracts and clients pay 10% more` },
  { name: `Safari Specialist`, level: 8, jobs: 22, african: 5, cash: 3000, pay: 0.15, daily: 4, perk: `A fourth daily contract, and 15% more pay` },
  { name: `Master Hunter`, level: 11, jobs: 40, kinds: 12, best: 78, cash: 6000, pay: 0.25, daily: 4, weekly: 3, perk: `A third weekly contract, and 25% more pay` },
  { name: `Legendary Hunter`, level: 14, jobs: 75, kinds: 18, legend: 1, cash: 15000, pay: 0.4, daily: 4, weekly: 3, perk: `Contracts and clients pay 40% more` },
];
var rankNeeds = (s, R) => {
  let J = s.journal.filter((e) => !e.poached), kinds = new Set(J.map((e) => e.species)).size, best = J.reduce((m, e) => Math.max(m, e.rating), 0), af = new Set([...J.map((e) => e.species), ...(s.photos || []).map((e) => e.species)].filter((k) => Object.values(Tv).some((R) => R.safari && R.species.includes(k)) && k !== `hog`)).size;
  return [[`level`, `Reach level ${R.level}`, r4(s.xp)], [`tags`, `Tag ${R.tags} animals`, J.length], [`jobs`, `Finish ${R.jobs} contracts`, s.jobs?.n || 0], [`kinds`, `Tag ${R.kinds} kinds of animal`, kinds], [`best`, `Tag an animal rated ${R.best} or better`, best], [`african`, `Tag or photograph ${R.african} African kinds`, af], [`legend`, `Take a legend`, J.some((e) => e.g?.legend) ? 1 : 0]].filter(([k]) => R[k]).map(([k, text, have]) => ({ text, have, need: R[k], ok: have >= R[k] }));
};
var rankOf = (s) => X(s.rank | 0, 0, RANKS.length - 1), rankName = (s) => RANKS[rankOf(s)].name;
// Moves up as many ranks as have been earned, and pays each one once
var rankUp = (s) => { let up = []; for (let i = rankOf(s) + 1; i < RANKS.length && rankNeeds(s, RANKS[i]).every((e) => e.ok); i++) { s.rank = i; s.money += RANKS[i].cash; s.stats.earned += RANKS[i].cash; up.push(RANKS[i]); } return up; };

// ----- Contracts -----
var PLURAL = { hog: `hogs`, coyote: `coyotes`, bobcat: `bobcats`, turkey: `turkeys`, rabbit: `cottontails`, bear: `bears`, warthog: `warthogs`, duiker: `duikers`, gator: `alligators`, mallard: `mallards`, woodduck: `wood ducks`, goose: `geese`, rhino: `black rhinos`, painted: `wild dogs` };
var many = (sp, n) => (n === 1 ? (sp === `gator` ? `alligator` : gv[sp].short.toLowerCase()) : PLURAL[sp] || gv[sp].short.toLowerCase()), aan = (w) => (/^[aeiou]/i.test(w) ? `an ` : `a `) + w;
var ACTS = { feed: `feeding`, drink: `drinking`, rest: `resting` }, SKY = { rain: `rain`, fog: `fog`, overcast: `overcast weather` };
var clean = (e) => e.shots <= 1 && [`vital`, `head`, `neck`].includes(e.zone), tooled = (e) => ry[e.weapon]?.kind;
// ev: which event moves it. ok: does this event count. set: counts different kinds only. one: must happen in a single hunt.
var JOBS = {
  take: { ev: `tag`, ok: (j, e) => e.species === j.sp, text: (j) => `Tag ${j.need > 1 ? j.need + ` ` + many(j.sp, j.need) : aan(many(j.sp, 1))}` },
  trophy: { ev: `tag`, ok: (j, e) => e.rating >= j.min, text: (j) => `Tag any animal rated ${j.min} or better` },
  kinds: { ev: `tag`, set: 1, ok: () => !0, text: (j) => `Tag ${j.need} different kinds of animal` },
  tool: { ev: `tag`, ok: (j, e) => tooled(e) === j.w, text: (j) => `Tag ${j.need > 1 ? j.need + ` animals` : `an animal`} with a ${j.w}` },
  clean: { ev: `tag`, ok: (j, e) => clean(e), text: (j) => `Make ${j.need} clean one-shot kills` },
  far: { ev: `tag`, ok: (j, e) => e.dist >= j.min, text: (j) => `Tag an animal from ${j.min} yards or more` },
  sky: { ev: `tag`, ok: (j, e, h) => h.w.sky.weatherId === j.w || (j.w === `rain` && [`storm`, `drizzle`].includes(h.w.sky.weatherId)) || (j.w === `fog` && h.w.sky.weatherId === `mist`), text: (j) => `Tag an animal in ${SKY[j.w]}`, note: `Head out from here and you get the right weather.` },
  quiet: { ev: `end`, ok: (j, e, h) => h.fair && h.stat.spooked === 0, text: () => `Tag an animal without spooking a single one that hunt` },
  nodrone: { ev: `tag`, one: 1, ok: (j, e, h) => !h.flew, text: (j) => `Tag ${j.need} animals in one hunt without flying a drone` },
  drone: { ev: `tag`, ok: (j, e, h, a) => !!a?.byDrone, text: () => `Mark an animal with the drone, then tag that same one` },
  photo: { ev: `photo`, ok: (j, e) => e.species === j.sp && e.s >= j.min, text: (j) => `Photograph ${aan(many(j.sp, 1))}, ${j.min} points or better` },
  photos: { ev: `photo`, set: 1, one: 1, ok: (j, e) => e.s >= j.min, text: (j) => `Photograph ${j.need} kinds of animal in one hunt, ${j.min} points or better` },
  act: { ev: `watch`, ok: (j, e) => e.act === j.w, text: (j) => `Watch ${j.need > 1 ? j.need + ` animals` : `an animal`} ${ACTS[j.w]}`, note: `Hold it in your binoculars or drone camera for three seconds.` },
  ident: { ev: `known`, set: 1, one: 1, ok: () => !0, text: (j) => `Identify ${j.need} kinds of animal in one hunt`, note: `Look at them through binoculars, a scope or the drone.` },
  dart: { ev: `dart`, ok: () => !0, text: (j) => `Put research tags on ${j.need} animals`, note: `Uses the dart rifle.` },
  sign: { ev: `sign`, ok: () => !0, text: (j) => `Read ${j.need} tracks or other sign` },
  walk: { ev: `place`, set: 1, one: 1, ok: () => !0, text: (j) => `Visit ${j.need} named places in one hunt`, note: `They are on your map once found.` },
};
var jobText = (j) => JOBS[j.k].text(j) + (j.reg ? ` in ${j.reg === `texas` ? `Texas` : Tv[j.reg].tab}` : ``);
var dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
var weekKey = (d = new Date()) => { let m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(m); };
var hashOf = (t) => { let h = 7; for (let c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) + 1; };
var openRegions = (s) => Object.keys(Tv).filter((k) => k !== `ranch` && r4(s.xp) >= (Tv[k].level || 1) && tripPaid(s, k));
var hasKind = (s, kind) => s.owned.some((k) => ry[k]?.kind === kind && !ry[k].dart);
var cashFor = (v) => Math.round(v / 10) * 10;
function makeJobs(s, key, weekly, count, skip = []) {
  let r = new n0(hashOf(key + s.created + (weekly ? `w` : `d`))), regs = openRegions(s), lv = Math.min(16, r4(s.xp)), base = 90 + lv * 14, out = [], used = new Set(skip);
  let add = (k, o, pay) => { let id = k + (o.sp || o.w || ``); if (used.has(k) || used.has(id)) return !1; used.add(k); out.push({ id: `${key}:${id}`, k, need: 1, got: 0, ...o, pay: cashFor(pay), xp: Math.round(pay * 0.7), rep: weekly ? 8 : 2 }); return !0; };
  let prey = (reg) => Tv[reg].species.filter((k) => !gv[k].photo && !gv[k].danger && k !== `croc` && landN(s, reg, k) > 0.5 && (!(gv[k].waterfowl || k === `guinea`) || hasKind(s, `shotgun`))), any = (reg) => Tv[reg].species.filter((k) => !gv[k].photo || Tv[reg].safari);
  let take = () => { let reg = r.pick(regs), sp = r.pick(prey(reg)), n = gv[sp].value > 250 ? r.int(1, 2) : r.int(2, 3); return add(`take`, { sp, reg, need: weekly ? n + 2 : n }, base * 0.6 + gv[sp].value * 0.55 * (weekly ? n + 2 : n) + (weekly ? 350 : 0)); };
  let photo = () => { let reg = r.pick(regs), sp = r.pick(any(reg)), min = r.pick([55, 65, 75]); return add(`photo`, { sp, reg, min }, base + (min - 50) * 4 + (gv[sp].photo ? 160 : gv[sp].value * 0.15)); };
  let look = [photo, photo, () => add(`ident`, { need: r.int(3, 4) }, base), () => add(`act`, { w: r.pick([`feed`, `rest`]), need: 3 }, base), () => add(`photos`, { need: 3, min: 45 }, base * 1.25), () => add(`walk`, { need: 4 }, base * 0.9), () => add(`sign`, { need: 5 }, base * 0.75)];
  s.owned.includes(`tent`) && look.push(() => add(`camp`, {}, base * 1.2), () => add(`cook`, {}, base * 0.8));
  s.owned.includes(`dart`) && look.push(() => add(`dart`, { need: 2 }, base * 1.3));
  let skill = [() => add(`clean`, { need: 2 }, base * 1.2), () => add(`quiet`, {}, base * 1.5), () => add(`nodrone`, { need: 2 }, base * 1.1), () => add(`sky`, { w: r.pick([`rain`, `fog`, `overcast`]) }, base * 1.1), () => add(`trophy`, { min: r.pick([45, 50, 55]) }, base * 1.4)];
  hasKind(s, `bow`) && skill.push(() => add(`tool`, { w: `bow` }, base * 1.6)); hasKind(s, `shotgun`) && skill.push(() => add(`tool`, { w: `shotgun`, need: 2 }, base * 1.1)); s.owned.includes(`drone`) && skill.push(() => add(`drone`, {}, base * 1.3)); s.owned.some((k) => [`bolt243`, `bolt308`, `mag300`].includes(k)) && skill.push(() => add(`far`, { min: 150 }, base * 1.3));
  let big = [take, () => add(`kinds`, { need: 4 }, base * 4.5), () => add(`trophy`, { min: 65 }, base * 4.2), () => add(`clean`, { need: 6 }, base * 4), () => add(`act`, { w: r.pick([`feed`, `rest`]), need: 10 }, base * 3.4), () => add(`photos`, { need: 5, min: 55 }, base * 4), () => add(`sign`, { need: 20 }, base * 3)];
  s.owned.includes(`dart`) && big.push(() => add(`dart`, { need: 6 }, base * 4.2));
  let sets = weekly ? [big] : [[take], look, skill]; for (let g = 0; out.length < count && g < 80; g++) r.pick(sets[(out.length + (g > 40 ? g : 0)) % sets.length])();
  return out;
}
var CLIENTS = [`Harlan Voss`, `The Tilden family`, `Dr. Imogen Rusk`, `Pike River Lodge`, `Oona Farrow`, `Judge Calloway`, `Bramble & Sons`, `Teddy Marsh`];
function makeClient(s, key) {
  let r = new n0(hashOf(key + s.created + `c`)), reg = r.pick(openRegions(s)), big = s.owned.some((k) => ry[k]?.power > 2), list = Tv[reg].species.filter((k) => !gv[k].photo && ![`rabbit`, `mallard`, `woodduck`, `goose`].includes(k) && (k !== `buffalo` || big)), sp = r.pick(list), hard = r.pick([0, 0, 1, 2]), min = [35, 50, 60][hard], sex = [`gator`, `hog`, `coyote`, `bobcat`].includes(sp) ? `` : `m`;
  return { day: key, who: r.pick(CLIENTS), reg, sp, sex, min, hard, pay: cashFor(260 + r4(s.xp) * 16 + gv[sp].value * (0.8 + hard * 0.4)), quiet: r.chance(0.25), done: !1 };
}
// Fills in today's and this week's work. Called from menus and at the start of a hunt, never in the middle of one.
function jobsOf(s) {
  let J = (s.jobs ||= { n: 0, daily: [], weekly: [] }), R = RANKS[rankOf(s)], d = dayKey(), w = weekKey();
  if (J.day !== d) Object.assign(J, { day: d, daily: makeJobs(s, d, !1, R.daily || 3), swap: 0, fresh: !0 });
  if (rankOf(s) >= 1 && J.week !== w) Object.assign(J, { week: w, weekly: makeJobs(s, w, !0, R.weekly || 2), fresh: !0 });
  if (rankOf(s) >= 2 && J.client?.day !== d) { J.client = makeClient(s, d); J.fresh = !0; }
  return J;
}
var payFor = (s, v) => cashFor(v * (1 + (RANKS[rankOf(s)].pay || 0)));
var liveJobs = (s) => [...(s.jobs?.daily || []), ...(s.jobs?.weekly || [])].filter((j) => !j.done);
function workEvent(h, ev, e = {}, a) {
  if (h.w.region.ranch) return; let s = h.save, reg = regionKey(h.w.region);
  for (let j of [...liveJobs(s), ...(h.moreJobs?.() || [])]) {
    let K = JOBS[j.k]; if (K.ev !== ev || (j.reg && j.reg !== reg) || !K.ok(j, e, h, a)) continue; let id = e.id || e.species;
    if (K.set) { if ((j.seen ||= []).includes(id)) continue; j.seen.push(id); } j.got++;
    if (j.got < j.need) { h.say2(`${jobText(j)}: ${j.got} of ${j.need}`); continue; }
    j.done = !0; j.tag || s.jobs.n++; let pay = payFor(s, j.pay); h.earn(pay, j.xp, j.rep); h.jobsDone.push({ text: jobText(j), pay }); h.say2(`${j.tag || `Contract`}${j.tag ? `` : ` done`}, ${t6(pay)}. ${jobText(j)}.`, !0); j.tag && festDone(h);
  }
}

// ----- Client jobs run as real missions, with a list of goals on screen -----
var setClient = (c) => {
  let S = gv[c.sp], who = c.sex === `m` ? `male ` : ``, sp = many(c.sp, 1), v = { name: `Job for ${c.who}`, region: c.reg, level: 1, difficulty: 2 + c.hard, pay: c.pay, xp: Math.round(c.pay * 0.7), client: !0, ...(c.quiet ? { noAlert: !0, quiet: c.sp } : {}),
    brief: `${c.who} wants ${aan(who + sp)} rated ${c.min} or better, and pays on delivery.${c.quiet ? ` Do not let one see, hear or smell you first, or the deal is off.` : ``}`, goals: [{ type: `harvest`, species: c.sp, ...(c.sex ? { sex: c.sex } : {}), minRating: c.min, count: 1, text: `Tag ${aan(who + sp)} rated ${c.min}+` }] };
  Object.defineProperty(T2, `client`, { value: v, enumerable: !1, configurable: !0 }); return v;
};
{
  let rw = y4.prototype.reward; y4.prototype.reward = function (s) {
    if (this.id !== `client`) return rw.call(this, s); let m = this.m, pay = m.pay, had = s.jobs?.client; this.m = { ...m, pay: payFor(s, pay) }; delete s.missions.client; let r = rw.call(this, s); delete s.missions.client; this.m = m; had && (had.done = !0); s.jobs && s.jobs.n++; return r;
  };
}

// ----- Photographs sell. A market full of one animal pays less until you have hunted a while. -----
var PHOTO_LEVELS = [[0, `Hobbyist`, 0], [40, `Local paper`, 0.1], [150, `Magazine regular`, 0.2], [400, `Field photographer`, 0.3], [900, `Cover artist`, 0.45]];
var photoLevel = (s) => PHOTO_LEVELS.findLastIndex((e) => (s.photoRep || 0) >= e[0]);
var photoBase = (sp) => (gv[sp].photo ? 115 : Math.min(110, 14 + gv[sp].value * 0.075));
// ----- Research: a short list of things to learn about each animal, each paid once -----
var STUDY = { seen: `Identify one`, photo: `Photograph one, 60 points or better`, feed: `Watch one feeding`, drink: `Watch one drinking`, rest: `Watch one resting`, herd: `Identify every animal in a group`, dart: `Tag one with the dart rifle` };
var SMALL = [`rabbit`, `mallard`, `woodduck`, `goose`, `turkey`];
var studyOf = (sp) => { let S = gv[sp]; return Object.keys(STUDY).filter((k) => (k !== `drink` || (!S.swim && S.water >= 0.5)) && (k !== `herd` || S.group[1] > 2) && (k !== `dart` || !SMALL.includes(sp))); };
var studyPay = (sp) => Math.round(X(gv[sp].photo ? 90 : gv[sp].value * 0.14, 12, 80));
var actOf = (a) => (isRun(a) || a.speed > 0.6 ? null : a.state === `drink` ? `drink` : a.state === `rest` ? `rest` : a.state === `feed` && !(a.alt > 0.5) ? `feed` : null);
function learn(h, sp, k) {
  if (h.w.region.ranch || !studyOf(sp).includes(k)) return; let F = (h.save.field ||= {}), f = (F[sp] ||= {}); if (f[k]) return; f[k] = 1; let pay = studyPay(sp), all = studyOf(sp).every((e) => f[e]);
  h.earn(pay, Math.round(pay * 0.8), 0); h.say2(`Field notes, ${t6(pay)}. ${gv[sp].short}: ${STUDY[k].toLowerCase()}.`, !1, `study`); if (all) { h.earn(pay * 6, pay * 5, 5); h.jobsDone.push({ text: `Full study of the ${many(sp, 1)}`, pay: pay * 6 }); h.say2(`You finished the ${many(sp, 1)} study: ${t6(pay * 6)} more.`, !0); }
}
SafariGuide.prototype.shot = ((f) => function () { this.h.p.weapon.dart || f.call(this); })(SafariGuide.prototype.shot);

Object.assign(u3.prototype, {
  earn(money, xp, rep) { let s = this.save, a = r4(s.xp); s.money += money; s.stats.earned += money; s.xp += xp; s.rep += rep; this.stat.money += money; this.stat.xp += xp; this.stat.rep += rep; let b = r4(s.xp); b > a && this.game.levelUp([a, b]); this.game.persist(); },
  // News waits its turn, so two lines never land on top of each other
  say2(t, big) { let at = Math.max(this.w.time, this.newsT || 0); this.newsT = at + 2.6; this.queue.push({ t: at - this.w.time + 0.3, f: () => { this.hud.toast(t, `good`); big && this.w.audio?.ui(`good`); } }); },
  sellPhoto(a, s, F) {
    let g = a.g, S = this.save, w = this.w, sp = g.species; if (s < 45 || a.sold || w.region.ranch) return ``; a.sold = !0; let why = [], k = 1, plus = (t, v) => { why.push(t); k += v; }, act = actOf(a), cam = w.camera, v = new U();
    let group = a.herd.members.filter((m) => { if (m.dead || m.gone) return !1; v.set(m.pos.x, m.midY, m.pos.z).project(cam); return v.z < 1 && Math.abs(v.x) < 0.75 && Math.abs(v.y) < 0.8; }).length, hr = w.sky.hour;
    act === `drink` ? plus(`drinking`, 0.4) : act === `feed` && plus(`feeding`, 0.15); group > 2 && plus(`${group} together`, 0.25); g.age < 1 && plus(`young one`, 0.3); (g.rare || g.name) && plus(`one of a kind`, 0.6); ((hr > 6 && hr < 8) || (hr > 17.8 && hr < 20)) && w.sky.w.cloud < 0.7 && plus(`golden light`, 0.2);
    let M = (S.photoSales ||= {}), n = M[sp] || 0, pay = Math.max(1, Math.round(photoBase(sp) * (s / 100) ** 2 * 1.7 * k * 0.65 ** n * (1 + PHOTO_LEVELS[photoLevel(S)][2]))), was = photoLevel(S); M[sp] = n + 1; S.photoRep = (S.photoRep || 0) + Math.round(s / 20); this.earn(pay, 0, 0);
    workEvent(this, `photo`, { species: sp, s }, a); s >= 60 && learn(this, sp, `photo`); let now = photoLevel(S); now > was && this.say2(`You are now a ${PHOTO_LEVELS[now][1].toLowerCase()}. Pictures pay ${Math.round(PHOTO_LEVELS[now][2] * 100)}% more.`, !0);
    return ` Sold for ${t6(pay)}${why.length ? ` (${why.join(`, `)})` : ``}.${n > 2 ? ` Buyers have plenty of these.` : ``}`;
  },
  workTick(dt) {
    let w = this.w, p = this.p.pos;
    if (!this.told && w.time > 141) { this.told = !0; let k = regionKey(w.region), n = liveJobs(this.save).filter((j) => !j.reg || j.reg === k).length; n && !w.region.ranch && !this.run.m.client && this.say2(`${n} contract${n > 1 ? `s` : ``} can be done here. Open the map to see them.`); }
    for (let a of w.animals) {
      if (a.collar && !a.dead) { a.known = !0; a.tagged = Math.max(a.tagged, 1); }
      if (a.known && !a.dead && !a.idd) { a.idd = !0; let sp = a.g.species; if (!a.collar) { learn(this, sp, `seen`); workEvent(this, `known`, { species: sp }); } let m = a.herd.members.filter((e) => !e.dead && !e.gone); m.length > 1 && m.every((e) => e.idd) && learn(this, sp, `herd`); }
    }
    let a = this.fly?.focus || this.glass, act = a && !a.dead && actOf(a); if (act && this.eyeA === a && this.eyeK === act) { this.eyeT += dt; if (this.eyeT >= 3 && !(a.watched ||= {})[act]) { a.watched[act] = 1; learn(this, a.g.species, act); workEvent(this, `watch`, { species: a.g.species, act }); } } else { this.eyeA = a; this.eyeK = act; this.eyeT = 0; }
    if (!this.fly) for (let l of w.region.landmarks) if (Math.hypot(l.x - p.x, l.z - p.z) < 14 && !(this.been ||= new Set()).has(l.id)) { this.been.add(l.id); l.type === `camp` || workEvent(this, `place`, { id: l.id }); this.lookT = 4; }
    this.lookT > 0 && --this.lookT === 0 && this.placesDone();
  },
  // Finding every named place on a map pays once
  placesDone() { let R = this.w.region, k = regionKey(R), s = this.save, P = (s.places ||= {}), L = R.landmarks; if (R.ranch || P[k] || !L.every((l) => l.type === `camp` || s.landmarks.includes(l.id))) return; P[k] = 1; this.earn(400, 400, 5); this.jobsDone.push({ text: `Every place found in ${R.name}`, pay: 400 }); this.say2(`You have found every place on this map: $400.`, !0); },
  dartHit(a) {
    let S = this.save, sp = a.g.species; if (a.collar) return this.hud.toast(`That one is already tagged.`); a.collar = !0; a.known = !0; a.tagged = 60; a.idd || this.workTick(0);
    let D = (S.darts ||= {}), n = D[sp] || 0, own = this.w.region.ranch; a.flee(this.p.pos.x, this.p.pos.z, `shot`); if (own || SMALL.includes(sp)) return this.hud.toast(own ? `Tagged. It is your own animal, so no research pay.` : `Tagged. Researchers do not need this kind.`);
    D[sp] = n + 1; let u = studyPay(sp), pay = Math.round((30 + u * 1.8) * (n < 3 ? 1 : 0.35)); this.earn(pay, pay, 1); this.say2(`${gv[sp].short} tagged for research: ${t6(pay)}.${n < 1 ? ` You can find it again on later hunts.` : ``}`, !0); learn(this, sp, `dart`); workEvent(this, `dart`, { species: sp });
  },
});
{
  let P = u3.prototype, upd = P.update, pop = P.populate, harvest = P.harvest, read = P.read, land = P.land, mark = P.mark, fly = P.toggleDrone, end = P.end, poach = P.poach;
  P.populate = function (r) { this.jobsDone = []; this.w.region.ranch || jobsOf(this.save); for (let j of liveJobs(this.save)) JOBS[j.k].one && ((j.got = 0), (j.seen = [])); pop.call(this, r); for (let a of this.w.animals) a.regular?.collar && (a.collar = !0); };
  P.update = function (dt) { let r = upd.call(this, dt); this.ended || ((this.workT = (this.workT || 0) + dt) > 0.25 && (this.workTick(this.workT), (this.workT = 0))); return r; };
  P.harvest = function (a) { let r = harvest.call(this, a), e = this.haul[this.haul.length - 1]; if (e && !e.poached) { this.fair = !0; workEvent(this, `tag`, e, a); } a.collar && this.say2(`That one wore a research tag. The researchers lose track of it here.`); return r; };
  P.read = function (e) { read.call(this, e); workEvent(this, `sign`); };
  P.land = function (b, t) { if (!b.w.dart || !t.animal) return land.call(this, b, t); b.stuck = !0; this.w.audio?.impact(!0, t.point.x, t.point.z); if (t.animal.dead) return; this.save.stats.hits++; this.dartHit(t.animal); };
  P.mark = function (a = this.fly ? this.fly.focus : this.glass) { let air = !!this.fly; mark.call(this, a); a && air && this.isMarked(a) && (a.byDrone = !0); };
  P.toggleDrone = function () { let r = fly.call(this); this.fly && (this.flew = !0); return r; };
  P.end = function () {
    this.fair && workEvent(this, `end`); let s = this.save, M = s.photoSales || {}; if (this.w.time > 250 && !this.rejoin) for (let k in M) --M[k] > 0 || delete M[k];
    let r = end.call(this); r.jobs = this.jobsDone; r.rank = rankUp(s); jobsOf(s); this.game.persist(); return r;
  };
}

// ----- Screens -----
var WORK = [[`jobs`, `Contracts`], [`rank`, `Rank`], [`study`, `Research`], [`photo`, `Photos`], [`place`, `Places`]];
{
  let P = o6.prototype, menu = P.menu, sum = P.summary, rec = P.do_record, pick = P.do_pick, start = P.do_start;
  let meter = (v, n) => `<span class="mt"><i style="width:${X(v / n) * 100}%"></i></span>`;
  let ticks = (rows) => `<ul class="tk">${rows.map((e) => `<li class="${e.ok ? `ok` : ``}"><span>${e.text}</span><b>${e.ok ? `Done` : e.need > 1 ? `${Math.min(e.have, e.need)} of ${e.need}` : `Not yet`}</b></li>`).join(``)}</ul>`;
  P.menu = function () { let s = this.g.save, J = jobsOf(s); this.wx = null; menu.call(this); this.g.persist(); let n = liveJobs(s).length + (J.client && !J.client.done ? 1 : 0); this.el.querySelector(`.go`).insertAdjacentHTML(`afterend`, `<button data-do="work">Contracts and career${J.fresh && n ? ` <em class="nw">${n}</em>` : ``}</button>`); };
  P.do_work = function (tab) {
    let e = this.g.save; if (e.region === `ranch` && this.g.world.region.ranch) e.home ||= `texas`; this.wtab = WORK.some((w) => w[0] === tab) ? tab : this.wtab || `jobs`; let J = jobsOf(e); J.fresh = !1; this.g.persist();
    this.show(`work`, `<section class="sheet">${i6(`Contracts and career`, t6(e.money))}<div class="tabs" role="tablist">${WORK.map(([k, n]) => `<button role="tab" aria-selected="${k === this.wtab}" data-do="work:${k}">${n}</button>`).join(``)}</div><div class="body">${this[`work_` + this.wtab](e, J)}</div></section>`);
  };
  P.jobRow = function (e, J) { return (j, daily) => `<div class="jb ${j.done ? `dn` : ``}"><div><b>${jobText(j)}</b><small>${j.done ? `Finished and paid` : JOBS[j.k].one ? (JOBS[j.k].note || `All in one hunt.`) : j.need > 1 ? `${j.got} of ${j.need} so far${JOBS[j.k].note ? `. ${JOBS[j.k].note}` : ``}` : JOBS[j.k].note || `Counts on any hunt, in any mission`}</small>${j.need > 1 && !JOBS[j.k].one ? meter(j.got, j.need) : ``}</div><span class="pay">${t6(payFor(e, j.pay))}</span>${j.done ? `` : `<span class="act">${daily && !J.swap ? `<button class="btn alt sm" data-do="jobswap:${j.id}">Swap</button>` : ``}<button class="btn sm" data-do="jobgo:${j.id}">Go</button></span>`}</div>`; };
  P.work_jobs = function (e, J) {
    let row = this.jobRow(e, J);
    let c = J.client, rk = rankOf(e), left = Math.ceil((new Date().setHours(24, 0, 0, 0) - Date.now()) / 36e5);
    return `<p>Contracts fill themselves in while you hunt, and pay on the spot. They do not count on your own ranch.</p><h3>Today</h3>${J.daily.map((j) => row(j, 1)).join(``)}<p class="muted">New ones in ${left} hour${left === 1 ? `` : `s`}.${J.swap ? `` : ` You can swap one a day.`}</p><h3>This week</h3>${rk < 1 ? `<p class="muted">Weekly contracts open when you are a ${RANKS[1].name}.</p>` : J.weekly.map((j) => row(j)).join(``)}<h3>Client job</h3>${rk < 2 ? `<p class="muted">Clients call once you are an ${RANKS[2].name}.</p>` : `<div class="jb ${c.done ? `dn` : ``}"><div><b>${setClient(c).brief}</b><small>${c.done ? `Finished and paid. Another client calls tomorrow.` : `${Tv[c.reg].name}. Miss it and you can try again today.`}</small></div><span class="pay">${t6(payFor(e, c.pay))}</span>${c.done ? `` : `<span class="act"><button class="btn sm" data-do="jobgo:client">Take it</button></span>`}</div>`}`;
  };
  P.work_rank = function (e) {
    let i = rankOf(e), N = RANKS[i + 1];
    return `<h2 class="rk">${RANKS[i].name}</h2><div class="figs"><div><b>${i + 1} of ${RANKS.length}</b><span>Rank</span></div><div><b>${r4(e.xp)}</b><span>Level</span></div><div><b>${e.jobs?.n || 0}</b><span>Contracts finished</span></div></div>${N ? `<h3>To become ${/^[AEIOU]/.test(N.name) ? `an` : `a`} ${N.name}</h3>${ticks(rankNeeds(e, N))}<p>You get <b>${t6(N.cash)}</b> once. ${N.perk}.</p>` : `<p>There is nothing above this. Well done.</p>`}<h3>All ranks</h3>${RANKS.map((R, k) => `<div class="ln"><span class="${k > i ? `muted` : ``}"><b>${R.name}</b><br><small>${R.perk}</small></span><b>${k < i ? `Passed` : k === i ? `You are here` : ``}</b></div>`).join(``)}`;
  };
  P.work_study = function (e) {
    let F = e.field || {}, regs = Object.keys(Tv).filter((k) => k !== `ranch`), cur = regs.includes(this.wreg) ? this.wreg : regs.includes(e.region) ? e.region : `texas`, own = e.owned.includes(`dart`);
    return `<p>Researchers pay for what you learn. Each line pays once, and a finished animal pays six times as much again.${own ? `` : ` Tagging needs the dart rifle from the Outfitter.`}</p><div class="seg" role="group" aria-label="Map">${regs.map((k) => `<button data-do="workreg:${k}" aria-pressed="${k === cur}">${Tv[k].tab}</button>`).join(``)}</div><div class="stu">${Tv[cur].species.map((sp) => { let L = studyOf(sp), f = F[sp] || {}, n = L.filter((k) => f[k]).length, u = studyPay(sp); return `<details ${n && n < L.length && 0 ? `open` : ``}><summary><b>${gv[sp].name}</b><span>${n === L.length ? `<b class="good">Finished</b>` : `${n} of ${L.length}`}</span>${meter(n, L.length)}</summary>${ticks(L.map((k) => ({ text: `${STUDY[k]}, ${t6(u)}`, ok: !!f[k], need: 1 })))}<p class="muted">Finish them all for ${t6(u * 6)} more.</p></details>`; }).join(``)}</div>`;
  };
  P.work_photo = function (e) {
    let L = e.photos || [], i = photoLevel(e), N = PHOTO_LEVELS[i + 1], M = Object.keys(e.photoSales || {}).filter((k) => gv[k] && e.photoSales[k] > 2);
    return `<div class="figs"><div><b>${PHOTO_LEVELS[i][1]}</b><span>${N ? `${N[0] - (e.photoRep || 0)} points to ${N[1].toLowerCase()}` : `The top`}</span></div><div><b>+${Math.round(PHOTO_LEVELS[i][2] * 100)}%</b><span>On every sale</span></div><div><b>${L.length}</b><span>Kinds in your collection</span></div></div><p>Raise your binoculars on any map and press fire to take a picture. X does it from the drone. A picture of 45 points or more sells right away. Drinking, feeding, groups, young ones and golden light pay extra.</p>${M.length ? `<p class="muted">Buyers have plenty of: ${M.map((k) => many(k, 2)).join(`, `)}. Give it a few hunts.</p>` : ``}${L.length ? `<div class="gal">${L.map((q) => `<figure><img alt="${gv[q.species]?.name || ``}" src="${q.src}"><figcaption><b>${gv[q.species]?.short || ``}</b> ${q.s} points<br><small>${n6(q.date)}</small></figcaption></figure>`).join(``)}</div>` : `<p>Your best picture of each kind is kept here. None yet.</p>`}`;
  };
  let where = (l, B) => { let ns = l.z < -B / 6 ? `north` : l.z > B / 6 ? `south` : ``, ew = l.x < -B / 6 ? `west` : l.x > B / 6 ? `east` : ``; return ns || ew ? `Somewhere in the ${ns}${ew}` : `Somewhere near the middle`; };
  P.work_place = function (e) {
    return `<p>Every named place pays $40 the first time you walk up to it. Find them all on a map for $400 more.</p>${Object.keys(Tv).filter((k) => k !== `ranch`).map((k) => { let R = Tv[k], L = R.landmarks.filter((l) => l.type !== `camp`), n = L.filter((l) => e.landmarks.includes(l.id)).length; return `<h3>${R.name}, ${n} of ${L.length}</h3>${L.map((l) => { let ok = e.landmarks.includes(l.id); return `<div class="ln"><span class="${ok ? `` : `muted`}">${ok ? l.name : where(l, R.size / 2)}</span><b>${ok ? `Found` : ``}</b></div>`; }).join(``)}<div class="ln"><span>Camp sites slept at</span><b>${[0, 1, 2].filter((i) => e.nights?.[`${k}:${i}`]).length} of 3</b></div>`; }).join(``)}`;
  };
  P.do_workreg = function (k) { this.wreg = k; this.do_work(`study`); };
  P.do_jobswap = function (...id) { let s = this.g.save, J = jobsOf(s), i = J.daily.findIndex((j) => j.id === id.join(`:`)); if (J.swap || i < 0) return; let n = makeJobs(s, J.day + `s`, !1, 1, J.daily.map((j) => j.k))[0]; n && (J.daily[i] = n); J.swap = 1; this.g.audio.ui(`note`); this.keepScroll(() => this.do_work(`jobs`)); };
  P.do_jobgo = async function (...q) {
    let id = q.join(`:`), s = this.g.save, J = jobsOf(s), cl = id === `client`, j = cl ? J.client : liveJobs(s).find((e) => e.id === id); if (!j) return; let reg = j.reg || (s.region === `ranch` ? s.home || `texas` : s.region);
    cl && setClient(j); this.sel = cl ? `client` : `free`; this.wx = j.k === `sky` ? j.w : null; if (j.k === `dart`) s.weapon = `dart`; else if (j.k === `tool`) s.weapon = Object.keys(ry).find((k) => s.owned.includes(k) && ry[k].kind === j.w) || s.weapon;
    reg !== s.region || this.g.world.region.ranch ? await this.g.travel(reg) : this.do_board();
  };
  P.do_pick = function (k) { this.wx = null; return pick.call(this, k); };
  P.do_start = function () { if (!this.wx) return start.call(this); this.g.startHunt({ mission: this.sel, weapon: this.g.save.weapon, hour: this.time, weather: this.wx }); this.wx = null; };
  P.summary = function (r) {
    sum.call(this, r); let b = this.el.querySelector(`.body .figs`); if (!b) return; let out = (r.rank || []).map((R) => `<p class="good"><b>You are now ${/^[AEIOU]/.test(R.name) ? `an` : `a`} ${R.name}.</b><br>${R.perk}. ${t6(R.cash)} added.</p>`).join(``) + (r.jobs?.length ? `<div>${r.jobs.map((j) => `<div class="ln"><span>${j.text}</span><b>${t6(j.pay)}</b></div>`).join(``)}</div>` : ``); b.insertAdjacentHTML(`afterend`, out);
  };
  let side = mapSide; mapSide = (h) => { let k = regionKey(h.w.region), L = h.w.region.ranch ? [] : liveJobs(h.save).filter((j) => !j.reg || j.reg === k); return `${side(h)}${L.length ? `<div class="mj"><b>Contracts you can do here</b>${L.map((j) => `<span>${jobText(j)}${j.need > 1 ? `, ${j.got} of ${j.need}` : ``}</span>`).join(``)}</div>` : ``}`; };
}
