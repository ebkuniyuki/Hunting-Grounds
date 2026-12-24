// ===== The hunt map as a notebook: kinds of pins, layers you can switch off, where your animals fell, and names for what you tap =====
var PINS = {
  pin: [`Pin`, `#2b5f86`, ``], bed: [`Resting place`, `#6b4a86`, `<ellipse cx="0" cy="1" rx="4.4" ry="2.4"/>`], feed: [`Feeding place`, `#4c7a2c`, `<path d="M0 4V-4M0 4L-3.600-2.600M0 4L3.600-2.600" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/>`], water: [`Water`, `#1f7f98`, `<path d="M0-4.600Q5 1.600 0 4.200Q-5 1.600 0-4.600z"/>`],
  sign: [`Rub or scrape`, `#8a5a2b`, `<path d="M-3 4L-1.500-4M0 4L1-4M3 4L3.600-4" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>`], cat: [`Predator`, `#a5352a`, `<circle cx="0" cy="1.800" r="2.500"/><circle cx="-3.400" cy="-1.200" r="1.300"/><circle cx="0" cy="-3" r="1.300"/><circle cx="3.400" cy="-1.200" r="1.300"/>`], stand: [`Good stand`, `#3f4a43`, `<path d="M-3.600 4L-2-1H2L3.600 4M-3-1H3M-2.400-1V-4H2.400V-1" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>`],
};
var PINMAX = 12, LAYERS = { sign: `Animal places`, pins: `GPS pins and path`, tags: `Animals you tagged`, ears: `Sounds`, camps: `Camps and cameras` };
function mapShows(h, k) { return !(h.save.mapOff || []).includes(k); }
var fixScout = (s) => { s.mapOff = Array.isArray(s.mapOff) ? [...new Set(s.mapOff.filter((k) => LAYERS[k]))] : []; for (let j of s.journal || []) if (j && (j.x !== void 0 || j.z !== void 0) && !(Number.isFinite(j.x) && Number.isFinite(j.z))) { delete j.x; delete j.z; } return s; };
{ let was = py; py = (e) => { let s = was(e); return s && fixScout(s); }; let fresh = fy; fy = (n) => fixScout(fresh(n)); }
// Animals tagged on this map, newest first. Only the ones tagged since the map started keeping them have a place.
var tagsHere = (h) => { let k = pinKey(h), L = []; for (let i = h.save.journal.length - 1; i >= 0 && L.length < 40; i--) { let j = h.save.journal[i]; j?.rk === k && Number.isFinite(j.x) && L.push(j); } return L; };
{
  let P = u3.prototype, hv = P.harvest;
  P.harvest = function (a) { let n = this.save.journal.length, x = a.pos.x, z = a.pos.z, r = hv.call(this, a), j = this.save.journal[n]; j && ((j.x = Math.round(x)), (j.z = Math.round(z)), (j.rk = pinKey(this)), this.game.persist()); return r; };
}
// Lines for the career record
function scoutLines(s) { let n = Object.values(s.finds || {}).reduce((m, L) => m + L.length, 0); return [[`Blood trails followed to the end`, s.stats.trails || 0], ...(s.stats.trailBest ? [[`Longest blood trail`, `${s.stats.trailBest} yd`]] : []), [`Animal sounds you know`, `${Object.keys(s.ears || {}).length} of ${Object.keys(EARS).length - 1}`], [`Old pages and keepsakes`, `${n} of ${Object.keys(FINDS).length * 4}`]]; }
// ----- Drawing -----
var pinPaths = {}, drawPin = (f, x, y, p, col, k) => {
  f.beginPath(); f.moveTo(x, y); f.bezierCurveTo(x - 15 * p, y - 14 * p, x - 11 * p, y - 28 * p, x, y - 28 * p); f.bezierCurveTo(x + 11 * p, y - 28 * p, x + 15 * p, y - 14 * p, x, y); f.fillStyle = col; f.fill(); f.strokeStyle = `#fff`; f.lineWidth = 1.8 * p; f.stroke(); f.save(); f.translate(x, y - 17 * p); f.scale(p * 1.15, p * 1.15); f.fillStyle = f.strokeStyle = `#fff`; f.lineCap = f.lineJoin = `round`;
  if (k === `bed`) { f.beginPath(); f.ellipse(0, 1, 4.6, 2.4, 0, 0, 7); f.fill(); } else if (k === `feed`) { f.lineWidth = 1.7; f.beginPath(); for (let q of [-3.6, 0, 3.6]) { f.moveTo(0, 4); f.lineTo(q, q ? -2.6 : -4); } f.stroke(); } else if (k === `water`) { f.beginPath(); f.moveTo(0, -4.6); f.quadraticCurveTo(5, 1.6, 0, 4.2); f.quadraticCurveTo(-5, 1.6, 0, -4.6); f.fill(); }
  else if (k === `sign`) { f.lineWidth = 1.6; f.beginPath(); for (let [a, b] of [[-3, -1.5], [0, 1], [3, 3.6]]) { f.moveTo(a, 4); f.lineTo(b, -4); } f.stroke(); } else if (k === `cat`) { for (let [a, b, r] of [[0, 1.8, 2.6], [-3.4, -1.2, 1.3], [0, -3, 1.3], [3.4, -1.2, 1.3]]) { f.beginPath(); f.arc(a, b, r, 0, 7); f.fill(); } } else if (k === `stand`) { f.lineWidth = 1.5; f.beginPath(); f.moveTo(-3.6, 4.4); f.lineTo(-2, -1); f.moveTo(3.6, 4.4); f.lineTo(2, -1); f.moveTo(-3.4, -1); f.lineTo(3.4, -1); f.moveTo(-2.6, -1); f.lineTo(-2.6, -4); f.lineTo(2.6, -4); f.lineTo(2.6, -1); f.stroke(); } else { f.beginPath(); f.arc(0, 0, 3.2, 0, 7); f.fill(); } f.restore();
};
var mapText = (f, d, p, s, x, y, col, off = 12, size = 13.5) => { let r = x > d * 0.75; f.font = `700 ${size * p}px 'National Park Variable', sans-serif`; f.textAlign = r ? `right` : `left`; f.lineWidth = 4 * p; f.lineJoin = `round`; f.strokeStyle = `#e6ead9`; x += (r ? -off : off) * p; f.strokeText(s, x, y); f.fillStyle = col; f.fillText(s, x, y); };
{
  let ext = mapExtra; mapExtra = (cv, h) => {
    let f = cv.getContext(`2d`), d = cv.width, m = h.w.region.size, p = (d / 900) * X((900 / (cv.clientWidth || 700)) * 0.8, 1, 2.2), at = (v) => (v / m + 0.5) * d;
    if (mapShows(h, `ears`)) for (let q of h.heard || []) { let old = h.w.time - q.t; if (old > 900) continue; let x = at(q.x), y = at(q.z); f.globalAlpha = X(1.15 - old / 900, 0.35, 1); f.strokeStyle = `#b06a12`; f.fillStyle = `#d98f2a26`; f.lineWidth = 2.2 * p; f.setLineDash([5 * p, 5 * p]); f.beginPath(); f.arc(x, y, Math.max(10 * p, (q.r / m) * d), 0, 7); f.fill(); f.stroke(); f.setLineDash([]); let L = callers(h.w.region, q.k); h.w.animals.some((a) => a.known && a.tagged > 0 && !a.dead && L.includes(a.g.species) && Math.hypot(a.pos.x - q.x, a.pos.z - q.z) < q.r + 25) || mapText(f, d, p, L.length > 3 ? `Antelope` : L.map((sp) => gv[sp].short).join(`, `), x, y + 4 * p, `#7d470a`, 4); f.globalAlpha = 1; }
    if (mapShows(h, `tags`)) { let L = tagsHere(h), best = [...L].sort((a, b) => b.rating - a.rating).slice(0, 3); for (let j of [...L].reverse()) { let x = at(j.x), y = at(j.z), top = best.includes(j); f.fillStyle = top ? `#b8861b` : `#7b6a45`; f.strokeStyle = `#fff`; f.lineWidth = 1.8 * p; f.save(); f.translate(x, y); f.rotate(-0.5); f.beginPath(); f.moveTo(-9 * p, 0); f.lineTo(-4 * p, -5.5 * p); f.lineTo(9 * p, -5.5 * p); f.lineTo(9 * p, 5.5 * p); f.lineTo(-4 * p, 5.5 * p); f.closePath(); f.fill(); f.stroke(); f.fillStyle = `#fff`; f.beginPath(); f.arc(-3.6 * p, 0, 1.7 * p, 0, 7); f.fill(); f.restore(); top && mapText(f, d, p, `${gv[j.species]?.short || ``} ${j.rating}`, x, y + 5 * p, `#6b4c08`); } }
    ext(cv, h);
  };
}
// Everything you could tap on, nearest first
var mapThings = (h) => {
  let R = h.w.region, out = [], add = (x, z, n) => Number.isFinite(x) && Number.isFinite(z) && out.push({ x, z, n }), c = h.car?.pos; for (let l of R.landmarks) (h.known.has(l.id) || [`camp`, `windmill`, `pan`].includes(l.type)) && add(l.x, l.z, l.name); c && !h.p.ride && add(c.x, c.z, R.safari ? `The truck` : `Your vehicle`);
  if (mapShows(h, `pins`) && h.save.owned.includes(`gps`)) { for (let q of pinsOf(h)) add(q.x, q.z, q.n); h.hitPin && add(h.hitPin[0], h.hitPin[1], `Where you hit it`); } if (mapShows(h, `tags`)) for (let j of tagsHere(h)) add(j.x, j.z, `${gv[j.species]?.short || `Animal`} you tagged, rated ${j.rating}`);
  if (mapShows(h, `camps`)) { R.ranch || campsOf(h.w).forEach((S) => add(S.x, S.z, S.name)); h.camp && add(h.camp.x, h.camp.z, h.camp.name); h.camsHere().forEach((q, i) => add(q.x, q.z, `Camera ${i + 1}`)); h.pop && add(h.pop.x, h.pop.z, `Your blind`); }
  if (mapShows(h, `sign`) && !R.ranch) for (let [sp, act, x, z] of h.save.spots?.[regionKey(R)] || []) add(x, z, `${gv[sp].short}, ${SPOTS[act].name.toLowerCase()}`); if (mapShows(h, `ears`)) for (let q of h.heard || []) add(q.x, q.z, soundName(R, q.k)); for (let q of h.quarry) add(q.x, q.z, nameOf(q.a.g)); return out;
};
{
  let P = o6.prototype, map = P.do_map, side = mapSide;
  mapSide = (h) => { let r = side(h), n = h.waypoint?.n; return n ? r.replace(`<b>Waypoint</b>`, `<b>${e6(n)}</b>`) : r; };
  P.do_map = function () {
    let y = this.name === `map` ? this.el.querySelector(`.mapfull aside`)?.scrollTop || 0 : 0; map.call(this); let h = this.g.hunt, a = this.el.querySelector(`.mapfull aside`), box = this.el.querySelector(`.mapfull .cv`), cv = box?.querySelector(`canvas`); if (!h || !a || !cv) return;
    let s = h.save, R = h.w.region, has = { sign: !R.ranch && (s.spots?.[regionKey(R)] || []).length, pins: s.owned.includes(`gps`) && (pinsOf(h).length || (h.path || []).length > 3), tags: tagsHere(h).length, ears: (h.heard || []).length, camps: (!R.ranch && (s.owned.includes(`tent`) || Object.keys(s.nights || {}).length)) || h.camp || h.camsHere().length || h.pop }, on = Object.keys(LAYERS).filter((k) => has[k]);
    if (on.length) { let at = [...a.children].find((e) => e.matches(`.mj, .spk, .gps, .amm`)) || a.lastElementChild, html = `<div class="lay"><b>Show on the map</b><div class="seg">${on.map((k) => chip(`layer:${k}`, `${LAYERS[k]}${k === `tags` ? ` ${has[k]}` : ``}`, mapShows(h, k))).join(``)}</div></div>`; at ? at.insertAdjacentHTML(`beforebegin`, html) : (a.innerHTML += html); }
    box.addEventListener(`click`, (e) => { let r = cv.getBoundingClientRect(), m = R.size, x = ((e.clientX - r.left) / r.width - 0.5) * m, z = ((e.clientY - r.top) / r.height - 0.5) * m, near = (this.g.input.touch ? 20 : 13) * (m / r.width), best = null; for (let q of mapThings(h)) { let d = Math.hypot(q.x - x, q.z - z); d < near && (!best || d < best.d) && (best = { ...q, d }); } if (!best) return; e.stopPropagation(); h.waypoint = [best.x, best.z]; h.waypoint.n = best.n; this.do_map(); }, !0); a.scrollTop = y;
  };
  P.do_layer = function (k) { if (!LAYERS[k]) return; let s = this.g.save, L = (s.mapOff ||= []); L.includes(k) ? L.splice(L.indexOf(k), 1) : L.push(k); this.g.persist(); this.do_map(); };
  document.addEventListener(`change`, (e) => { let i = e.target.dataset?.pink, h = l6.hunt; if (i === void 0 || !h) return; let q = pinsOf(h)[+i], k = e.target.value; if (q && PINS[k]) { let old = PINS[q.k || `pin`][0], plain = q.n === old || /^Pin \d+$/.test(q.n) || Object.values(PINS).some((t) => q.n === t[0]); k === `pin` ? delete q.k : (q.k = k); plain && (q.n = k === `pin` ? `Pin ${+i + 1}` : PINS[k][0]); l6.persist(); l6.ui.do_map(); } });
}
