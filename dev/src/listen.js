// ===== Listening: work out what called, from how it sounds, where it came from and the time of day. Once you know a sound, it is named for you. =====
// far: how many meters it carries to your ear. v: what it is doing. say: how it sounds. mean: what that tells a hunter.
var EARS = {
  snort: { far: 150, v: `snorting an alarm`, say: `A hard blast of air, then another`, mean: `Something has worried it, and that may be you. Keep still.` },
  grunt: { far: 85, v: `grunting`, say: `Low, quick grunts close to the ground`, mean: `They are feeding and at ease. A good time to get closer.` },
  yip: { far: 260, v: `yipping`, say: `High, broken yips that run into a howl`, mean: `They are talking to each other. Deer nearby will be on edge.` },
  growl: { far: 100, v: `growling`, say: `A low, rough growl that does not stop`, mean: `You are close to a cat that wants to be left alone.` },
  gobble: { far: 240, v: `gobbling`, say: `A fast, tumbling rattle of notes`, mean: `A tom telling everyone where he is. He may answer a call.`, free: 1 },
  bugle: { far: 420, v: `bugling`, say: `A whistle that climbs, holds, then drops into grunts`, mean: `A bull in the rut. He may come to a call.`, free: 1 },
  moo: { far: 200, v: `mooing`, say: `A long, plain moo`, mean: `Cattle.`, free: 1 },
  bark: { far: 220, v: `barking an alarm`, say: `One loud, hoarse bark, then a second`, mean: `It is looking at something it does not trust.` },
  bray: { far: 260, v: `calling to the herd`, say: `A high, wheezing bark, over and over`, mean: `They are keeping in touch. Other grazers are often with them.` },
  gnu: { far: 170, v: `grunting to the herd`, say: `Deep grunts through the nose, one after another`, mean: `A herd that is moving or feeding. Many eyes, so use cover.` },
  twitter: { far: 170, v: `chirping to the pack`, say: `Quick chirps like a bird, then one soft hoot`, mean: `The pack is close. Everything with hooves will run when it comes.` },
  honk: { far: 300, v: `honking`, say: `Two-note honks, one after another`, mean: `Birds on the water, or a flock coming in.` },
  whistle: { far: 150, v: `squealing`, say: `A thin squeal that rises at the end`, mean: `Look along the flooded trees.` },
  quack: { far: 190, v: `quacking`, say: `A run of quacks, each quieter than the last`, mean: `Ducks at ease on open water. A duck call will reach them.` },
  hiss: { far: 70, v: `hissing`, say: `A long, low hiss`, mean: `Much too close. Back away from the water.` },
  huff: { far: 95, v: `puffing`, say: `Three deep puffs, like a bellows`, mean: `It knows somebody is there. Give it room.` },
  wail: { far: 380, v: `wailing`, say: `A thin wail, again and again, then two short barks`, mean: `A pair keeping in touch. There may be a kill nearby.` },
  rumble: { far: 260, v: `rumbling`, say: `A rumble so low that you feel it`, mean: `Check the wind and go round them.` },
  boom: { far: 330, v: `booming`, say: `Two short, hollow booms and one long one`, mean: `A male bird calling. People often take it for a lion.` },
  roar: { far: 520, v: `roaring`, say: `Long, heavy moans that end in short grunts`, mean: `Calling for the pride. Herds nearby will be nervous.` },
  saw: { far: 200, v: `rasping`, say: `Rough and rasping, like a saw going through wood`, mean: `A cat marking its ground. Watch the trees and the rocks.` },
  whoop: { far: 420, v: `whooping`, say: `A low note that swings up high at the end`, mean: `The clan is gathering. They often follow lions.` },
  wahoo: { far: 360, v: `shouting a warning`, say: `A loud shout in two parts, low then high`, mean: `The lookout has seen something. The whole valley heard it.` },
  hippo: { far: 380, v: `wheezing and grunting`, say: `A deep wheeze, then a run of laughing grunts`, mean: `They are in the pool. Never stand between them and the water.` },
  chatter: { far: 130, v: `rattling`, say: `A harsh rattle that goes on and on`, mean: `If the rattle gets faster, something has scared them.` },
};
var ALIKE = { snort: [`bark`, `huff`], bark: [`snort`, `wahoo`, `bray`], bray: [`bark`, `wahoo`, `gnu`], gnu: [`hippo`, `grunt`, `rumble`], roar: [`boom`, `saw`, `hippo`], boom: [`roar`, `rumble`], saw: [`roar`, `huff`, `growl`], whoop: [`wail`, `roar`], wail: [`whoop`, `yip`], yip: [`wail`, `gobble`], rumble: [`boom`, `hippo`], hippo: [`gnu`, `roar`], wahoo: [`bark`, `whoop`], twitter: [`chatter`, `whistle`], chatter: [`twitter`, `gobble`], quack: [`honk`, `chatter`], honk: [`quack`, `gobble`], whistle: [`quack`, `twitter`], grunt: [`gnu`, `growl`, `snort`], huff: [`snort`, `saw`], hiss: [`growl`, `snort`], growl: [`saw`, `grunt`] };
var soundsOf = (R) => [...new Set(R.species.map((sp) => gv[sp].noise).filter((k) => EARS[k]))], callers = (R, k) => R.species.filter((sp) => gv[sp].noise === k);
// "Impala or waterbuck, snorting an alarm", from the animals that live on this map
var soundName = (R, k) => { let L = callers(R, k); L.length || (L = Object.keys(gv).filter((sp) => gv[sp].noise === k && !!gv[sp].africa === !!R.safari)); L.length || (L = Object.keys(gv).filter((sp) => gv[sp].noise === k)); let n = L.length > 3 ? `Antelope` : L.map((sp, i) => (i ? gv[sp].short.toLowerCase() : gv[sp].short)).join(` or `); return `${n}, ${EARS[k].v}`; };
var heardFar = (d) => (d < 60 ? `Close, under 70 yards` : d < 130 ? `Not far, 70 to 140 yards` : d < 240 ? `A good way off` : `Very far off`);
var earMap = (s, R) => { let L = soundsOf(R); return [L.filter((k) => s.ears[k]).length, L.length]; };
var fixEars = (s) => { let o = s.ears && typeof s.ears == `object` && !Array.isArray(s.ears) ? s.ears : {}; s.ears = Object.fromEntries(Object.entries(o).filter(([k, v]) => EARS[k] && +v > 0).map(([k, v]) => [k, Math.min(9999, Math.floor(+v))])); let d = s.earMaps && typeof s.earMaps == `object` && !Array.isArray(s.earMaps) ? s.earMaps : {}; s.earMaps = Object.fromEntries(Object.keys(d).filter((k) => Tv[k]).map((k) => [k, 1])); return s; };
{ let was = py; py = (e) => { let s = was(e); return s && fixEars(s); }; let fresh = fy; fy = (n) => fixEars(fresh(n)); }
{
  let P = u3.prototype, pop = P.populate, upd = P.update;
  P.populate = function (o) {
    let r = pop.call(this, o), w = this.w, was = w.onVoice; this.heard = []; this.askN = {}; this.askT = 8; this.nameT = {}; this.sayT = 0;
    w.onVoice = (a, k) => { let E = EARS[k]; if (E?.free || !E || o.ranch) was?.(a, k); this.hears(a, k); }; l6.earOn ||= (l6.input.on(`listen`, () => { let h = l6.hunt; if (l6.state === `hunt` && h && !h.cine && !h.ended && h.ask) { l6.pause(); l6.ui.do_listen(); } }), 1); return r;
  };
  P.hears = function (a, k) {
    let E = EARS[k], w = this.w, p = this.p; if (!E || a.dead || this.ended || w.time < 136 || w.region.ranch || !this.p.active) return; let dx = a.pos.x - p.pos.x, dz = a.pos.z - p.pos.z, d = Math.hypot(dx, dz), s = this.save, t = w.time;
    if (d > E.far * (0.6 + 0.4 * Math.min(1, w.sky.w.hear)) || this.fly || this.cine || (p.ride && Math.abs(p.ride.v) > 1)) return; let inView = a.tagged > 0 && d < 130 && a.spot > 0.3;
    if (!s.ears[k]) {
      if (E.free) return this.knowSound(k, a, 20, `You know that sound now: ${soundName(w.region, k).toLowerCase()}.`); if (inView) return this.knowSound(k, a, 20, `So that is the sound of ${many(a.g.species, 2)} ${E.v}.`);
      if (l6.settings.earq === !1 || this.waiting || p.aiming || t < this.askT || (this.askN[k] || 0) >= 3 || this.guide && [`shoot`, `set`, `blood`].includes(this.guide.step)) return; this.askT = t + 80; this.askN[k] = (this.askN[k] || 0) + 1;
      this.ask = { k, sp: a.g.species, x: a.pos.x, z: a.pos.z, d, size: a.g.size, dir: l3(dx, dz), ang: Math.atan2(dx, dz), hour: w.sky.hour, till: t + 26, not: [] }; this.save.earTip || ((this.save.earTip = 1), this.hud.toast(this.game.input.touch ? `Something called. Tap the ear to work out what it was.` : `Something called. Press L to work out what it was.`, `sign`)); return;
    }
    s.ears[k]++; if (inView || E.free || t < this.sayT || t < (this.nameT[k] || 0)) return; this.sayT = t + 38; this.nameT[k] = t + 150; this.markHeard(k, a.pos.x, a.pos.z, d); if (this.guide && this.guide.herd === a.herd) return; let n = soundName(w.region, k); this.hud.toast(`${n}, ${l3(dx, dz)}. ${heardFar(d).split(`,`)[0]}.`, `ear`);
  };
  // A sound gives a direction and a rough distance, so the mark on the map is a ring and not a point
  P.markHeard = function (k, x, z, d) { let r = 14 + d * 0.22, q = this.r.range(0, 6.28), j = this.r.range(0, r * 0.6), L = this.heard; L.push({ k, x: x + Math.sin(q) * j, z: z + Math.cos(q) * j, r, t: this.w.time }); L.length > 5 && L.shift(); this.earAt = { x, z, t: this.w.time + 12 }; };
  P.knowSound = function (k, a, xp, text) {
    let s = this.save, R = this.w.region, key = regionKey(R); if (s.ears[k]) return; s.ears[k] = 1; this.earn(0, xp, 0); this.sayT = this.w.time + 20; this.nameT[k] = this.w.time + 90; text && this.hud.toast(text, `good`);
    let [n, all] = earMap(s, R); if (n >= all && !s.earMaps[key]) { s.earMaps[key] = 1; this.earn(250, 250, 3); this.jobsDone.push({ text: `Every sound learned in ${R.name}`, pay: 250 }); this.say2(`You know every animal sound on this map: $250.`, !0); } this.game.persist();
  };
  P.update = function (dt) { let r = upd.call(this, dt); this.ask && (this.w.time > this.ask.till || this.ended) && (this.ask = null); return r; };
}
// ----- The ear button and the mark on the compass -----
HUDP.ear = { n: `Sounds heard`, el: `#ear` }; HUDL.immersive.p.ear = { on: 0 };
{
  let P = _3.prototype, parts = P.parts, upd = P.update, comp = P.compass, ICON = f3(`<path d="M7.500 9.500a4.800 4.800 0 0 1 9.600 0c0 3.600-3.300 4.200-3.300 7.300a2.900 2.900 0 0 1-5.400 1.500M10 10a2.300 2.300 0 0 1 4.600 0c0 1.700-1.800 2-1.800 3.600"/>`);
  P.parts = function () { if (!this.pt) { let b = document.createElement(`button`); b.id = `ear`; b.hidden = !0; b.addEventListener(`pointerdown`, (e) => { e.preventDefault(); e.stopPropagation(); if (e.target.closest(`.no`)) { let h = l6.hunt; h && ((h.ask = null), (h.askT = h.w.time + 240)); b.hidden = !0; return; } l6.input.emit(`listen`); }); this.el.append(b); } return parts.call(this); };
  P.update = function (dt) {
    let r = upd.call(this, dt), h = this.g.hunt, L = this.lay; if (!h || !L || (this.eT = (this.eT || 0) - dt) > 0) return r; this.eT = 0.2; let el = this.parts().ear, q = h.ask, hide = !q || !L.ear.on || this.g.player.aiming || !!h.fly || !!h.cine; el.hidden !== hide && (el.hidden = hide);
    if (!hide && this.earK !== q) { this.earK = q; el.innerHTML = `${ICON}<span><b>What was that?</b><small>${this.g.input.touch ? `` : `<kbd>L</kbd> `}It came from the ${q.dir}</small></span>${this.g.input.touch ? `<i class="no" role="button" aria-label="Not now">&times;</i>` : ``}`; } return r;
  };
  P.compass = function (h, p, sky) {
    comp.call(this, h, p, sky); let q = h.ask ? { ang: Math.atan2(h.ask.x - p.pos.x, h.ask.z - p.pos.z) } : h.earAt && h.w.time < h.earAt.t ? { ang: Math.atan2(h.earAt.x - p.pos.x, h.earAt.z - p.pos.z) } : null; if (!q) return;
    let i = this.cx.clientWidth, da = s0(p.view.yaw, q.ang), a = this.cg, x = i / 2 - (X(da, -1.2, 1.2) / 1.25) * i / 2; a.globalAlpha = Math.abs(da) > 1.2 ? 0.55 : 1; a.strokeStyle = `#ffe08a`; a.lineWidth = 2; a.lineCap = `round`; for (let r of [3.5, 7]) { a.beginPath(); a.arc(x, 33, r, -2.5, -0.64); a.stroke(); } a.fillStyle = `#ffe08a`; a.beginPath(); a.arc(x, 33, 1.7, 0, 7); a.fill(); a.globalAlpha = 1;
  };
}
// ----- Screens -----
{
  let P = o6.prototype, guide = P.do_guide, sets = P.do_settings, flip = P.do_flip;
  P.do_settings = function (...a) { let r = sets.apply(this, a); this.el.querySelector(`[data-do="flip:assist"]`)?.closest(`.ln`).insertAdjacentHTML(`afterend`, `<div class="ln"><span>Name that sound<br><small class="muted">The ear button, which asks what called</small></span><button class="sw" role="switch" aria-checked="${this.g.settings.earq !== !1}" aria-label="Name that sound" data-do="flip:earq"></button></div>`); return r; };
  P.do_flip = function (k) { k === `earq` && this.g.settings.earq === void 0 && (this.g.settings.earq = !0); let r = flip.call(this, k), h = this.g.hunt; k === `earq` && h && (h.ask = null); return r; };
  let playAt = (k, q) => { let A = l6.audio, L = A.listener || { x: 0, z: 0 }, d = q ? Math.min(q.d, EARS[k].far * 0.45) : 3, a = q ? q.ang : 0; A.voice(k, L.x + Math.sin(a) * d, L.z + Math.cos(a) * d, q?.size || 1); };
  let ground = (T, x, z) => { let w = T.waterDepth(x, z) > 0.05, d = T.woods(x, z), b = T.brush(x, z); return w ? `Water` : d > 0.5 ? `Trees` : b > 0.5 ? `Thick brush` : d > 0.25 || b > 0.25 ? `Scattered cover` : `Open ground`; };
  P.do_listen = function () {
    let g = this.g, h = g.hunt, q = h?.ask; if (!q) return this.do_resume(); let R = h.w.region, T = h.w.terrain;
    if (!q.opts) { let all = soundsOf(R).filter((k) => k !== q.k), near = (ALIKE[q.k] || []).filter((k) => all.includes(k)), rest = all.filter((k) => !near.includes(k)), r = h.r, mix = (L) => L.map((k) => [r.range(0, 1), k]).sort((a, b) => a[0] - b[0]).map((e) => e[1]), L = [...mix(near).slice(0, 1), ...mix(rest)], more = Object.keys(EARS).filter((k) => k !== q.k && !L.includes(k) && k !== `moo` && (ALIKE[q.k] || []).includes(k)); q.opts = mix([q.k, ...[...L, ...more].slice(0, 2)]); setTimeout(() => this.name === `listen` && playAt(q.k, q), 350); }
    let done = q.done; this.show(`listen`, `<section class="sheet small">${i6(done ? soundName(R, q.k) : `What was that?`, ``, `resume`)}<div class="body stack">${done ? `<p class="good" role="status"><b>${q.not.length ? `Right this time.` : `That is it.`}</b> You will know that sound from now on.</p><p>${EARS[q.k].mean}</p>` : q.not.length ? `<p class="bad" role="status"><b>Not that one.</b> ${callers(R, q.not[0]).length ? gv[callers(R, q.not[0])[0]].short : `That animal`} sounds different: ${EARS[q.not[0]].say.toLowerCase()}.</p>` : ``}<div class="askg"><div class="stack"><dl class="facts">${[[`Sound`, EARS[q.k].say], [`From`, `The ${q.dir}`], [`How far`, heardFar(q.d)], [`Ground there`, ground(T, q.x, q.z)], [`Time`, clockOf(q.hour)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(``)}</dl></div><div class="stack"><button class="btn alt" data-do="hearit">Hear it again</button>${done ? `<button class="btn" data-do="resume">Resume</button><p class="muted">It is marked on your map. The sounds you know are in the field guide.</p>` : `<div class="hears">${q.opts.map((k) => `<button class="btn" data-do="earpick:${k}" ${q.not.includes(k) ? `disabled` : ``}>${soundName(R, k)}</button>`).join(``)}</div>`}</div></div></div></section>`);
  };
  P.do_hearit = function () { let q = this.g.hunt?.ask; q && playAt(q.k, q); };
  P.do_earpick = function (k) { let h = this.g.hunt, q = h?.ask; if (!q || q.done) return; if (k !== q.k) { q.not.unshift(k); this.g.audio.ui(`bad`); return this.do_listen(); } q.done = 1; q.till = h.w.time + 0.5; this.g.audio.ui(`good`); h.knowSound(k, null, q.not.length ? 30 : 60, ``); h.markHeard(k, q.x, q.z, q.d); this.do_listen(); };
  // Field guide: animals, sounds and blood
  let tabs = (cur) => `<div class="tabs gtabs">${[[`guide`, `Animals`], [`ears`, `Sounds`], [`bloods`, `Blood`]].map(([k, n]) => `<button aria-selected="${k === cur}" data-do="${k}">${n}</button>`).join(``)}</div>`;
  P.do_guide = function (sp) { let r = guide.call(this, sp), H = this.el.querySelector(`.sheet > header`); this.g.hunt && this.g.showcase(null); H?.insertAdjacentHTML(`afterend`, tabs(`guide`)); return r; };
  P.do_ears = function (say) {
    let g = this.g, s = g.save, R = g.world.region, L = soundsOf(R), [n, all] = earMap(s, R); say && s.ears[say] && playAt(say); if (say && this.name === `journal` && this.el.querySelector(`.earl`)) return; g.showcase?.(null);
    this.show(`journal`, `<section class="sheet side">${i6(`Field guide`)}${tabs(`ears`)}<div class="list body stack"><p>${R.ranch ? `Animals on your own land are easy to tell apart. Go hunting to learn new sounds.` : `When something calls that you do not know, ${g.input.touch ? `tap the ear` : `press L`} and work it out. After that the game names it for you, and marks it on your map. ${s.earMaps[regionKey(R)] ? `You know them all here.` : `Learn them all here for $250.`}`}</p><h3>${R.name}, ${n} of ${all}</h3><div class="earl">${L.map((k) => (s.ears[k] ? `<div class="ln"><span><b>${soundName(R, k)}</b><br><small>${EARS[k].say}. ${EARS[k].mean}</small></span><button class="btn alt sm" data-do="ears:${k}" aria-label="Play ${soundName(R, k)}">Play</button></div>` : `<div class="ln"><span class="muted"><b>Not worked out yet</b><br><small>${callers(R, k).length > 1 ? `More than one animal here makes it.` : `Only one animal here makes it.`}</small></span></div>`)).join(``)}</div></div></section>`);
  };
  P.do_bloods = function () { this.g.showcase?.(null); this.show(`journal`, `<section class="sheet side">${i6(`Field guide`)}${tabs(`bloods`)}<div class="list body stack"><p>Walk to where the animal stood and check the ground. The color of the blood tells you where you hit it, and what to do next.</p>${Object.entries(BLOOD).map(([k, B]) => `<div class="bld"><svg viewBox="0 0 60 60" aria-hidden="true">${bloodArt(k, B)}</svg><div><h3>${B.n}</h3><p>${B.look}.</p><p><b>${B.do}</b></p></div></div>`).join(``)}<h3>On the trail</h3><p>Rain washes blood away in a few minutes and blurs the prints. Blood does not show in water, so look on the far bank. A dark patch means it stopped there. If it heard you and got up again, hang back.</p><p>Follow a trail of 60 yards or more to the end and you earn extra XP and reputation. Leave a hurt animal behind and you lose 3 reputation.</p></div></section>`); };
}
var bloodArt = (k, B) => { let r = new n0({ vital: 5, body: 8, gut: 12, leg: 21 }[k]), out = ``, n = { vital: 15, body: 13, gut: 9, leg: 5 }[k]; for (let i = 0; i < n; i++) { let a = r.range(0, 6.28), d = k === `leg` ? 0 : r.range(0, 24), x = k === `leg` ? 8 + i * 11 : 30 + Math.sin(a) * d, y = k === `leg` ? 30 + r.range(-7, 7) : 30 + Math.cos(a) * d, q = k === `leg` ? r.range(2.4, 3.8) : r.range(2.2, 7.5) * (1.25 - d / 30); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(1.4, q).toFixed(1)}" fill="${B.hex}"/>`; } if (k === `vital`) for (let i = 0; i < 11; i++) out += `<circle cx="${r.range(14, 46).toFixed(1)}" cy="${r.range(14, 46).toFixed(1)}" r="${r.range(1, 2.4).toFixed(1)}" fill="none" stroke="#f4c4c8" stroke-width=".9"/>`; if (k === `gut`) for (let i = 0; i < 9; i++) out += `<path d="M${r.range(14, 44).toFixed(1)} ${r.range(14, 44).toFixed(1)}l${r.range(-5, 5).toFixed(1)} ${r.range(-5, 5).toFixed(1)}" stroke="#8a8a3c" stroke-width="1.6" stroke-linecap="round"/>`; return out; };
