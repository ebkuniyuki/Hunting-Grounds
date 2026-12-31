// ===== Clay targets: flight, shot pattern and every round, as plain numbers =====
// Nothing here draws or touches the page, so test/clays.mjs can check all of it in seconds.
// Metres and seconds. A field has its own frame: r to the right, f downrange, u up from the shooter's floor.
var CLAY = (() => {
  const G9 = 9.81, SHOT_V = 400, SHOT_K = 0.018, hyp = Math.hypot, clamp01 = (v) => Math.max(0, Math.min(1, v));
  // k: drag, l: lift (a spinning disc glides), area: what the pellets see, on average, in square metres
  const KINDS = {
    std: { name: `standard`, r: 0.054, k: 0.0058, l: 0.0186, area: 0.0061 },
    midi: { name: `midi`, r: 0.045, k: 0.0088, l: 0.017, area: 0.0047 },
    battue: { name: `battue`, r: 0.054, k: 0.0065, l: 0.015, area: 0.005, turns: 1 },
    rabbit: { name: `rabbit`, r: 0.054, k: 0.004, l: 0, area: 0.0068, ground: 1 },
  };
  // How wide the pattern is at 40 yards (one standard deviation, in metres)
  const CHOKES = {
    skeet: { name: `Skeet`, s: 0.36, best: `inside 25 yards` }, ic: { name: `Improved`, s: 0.322, best: `20 to 30 yards` },
    mod: { name: `Modified`, s: 0.282, best: `30 to 40 yards` }, full: { name: `Full`, s: 0.246, best: `past 40 yards` },
  };
  // grace: how much a miss is forgiven. slow: target speed. Expert is the real thing.
  const LEVELS = {
    easy: { name: `Relaxed`, grace: 2.3, slow: 0.86, wait: 0.15, xp: 1, note: `Slower targets, a wide pattern and a marker that shows the lead.` },
    club: { name: `Club`, grace: 1.6, slow: 1, wait: 0.35, xp: 1.5, note: `Full speed targets and a little forgiveness.` },
    pro: { name: `Expert`, grace: 1.08, slow: 1.04, wait: 1.1, xp: 2.2, note: `Real shot patterns. Targets can come late after your call.` },
  };
  const rngOf = (seed) => { let a = seed >>> 0 || 1; const n = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return { next: n, range: (x, y) => x + n() * (y - x), pick: (L) => L[Math.floor(n() * L.length)] }; };

  // ----- Flight -----
  const make = (kind, p, v) => ({ kind, K: KINDS[kind], p: { ...p }, v: { ...v }, t: 0, hop: 0, down: 0 });
  function step(c, dt, W, ground) {
    const K = c.K; c.t += dt;
    if (K.ground) {
      const y = ground(c.p.x, c.p.z) + K.r, s = hyp(c.v.x, c.v.z), k = Math.max(0, 1 - (0.13 + 0.6 / Math.max(3, s)) * dt); c.v.x *= k; c.v.z *= k; c.v.y -= G9 * dt; c.p.x += c.v.x * dt; c.p.z += c.v.z * dt; c.p.y += c.v.y * dt;
      if (c.p.y <= y) { c.p.y = y; const hops = [0, 1.5, 0, 0, 2.1, 0, 1.1, 0, 0, 1.8]; c.v.y = c.hop++ % 9 === 4 ? hops[(c.hop + (c.seed || 0)) % hops.length] : 0.32; } if (s < 3 || c.t > 5) c.down = 1; return c;
    }
    const x = c.v.x - W.x, z = c.v.z - W.z, y = c.v.y, s = hyp(x, y, z), d = K.k * s; let l = K.l * s * s * (hyp(x, z) / (s || 1));
    if (K.turns) l *= c.t < 1.05 ? 0.92 : Math.max(-0.35, 0.92 - (c.t - 1.05) * 2.4);
    c.v.x -= d * x * dt; c.v.z -= d * z * dt; c.v.y += (l - G9 - d * y) * dt; c.p.x += c.v.x * dt; c.p.y += c.v.y * dt; c.p.z += c.v.z * dt; if (c.p.y <= ground(c.p.x, c.p.z) + 0.03) c.down = 1; return c;
  }
  const copy = (c) => ({ ...c, p: { ...c.p }, v: { ...c.v } });
  const after = (c, t, W, ground) => { if (c.ahead) return { ...c, p: c.ahead(t) }; const q = copy(c); let left = t; while (left > 1e-6 && !q.down) { const h = Math.min(1 / 60, left); step(q, h, W, ground); left -= h; } return q; };
  // The throw that takes a target from `a` through `b` at a set speed: the flat answer, never the lob
  function aim(kind, a, b, speed) {
    const dx = b.x - a.x, dz = b.z - a.z, D = hyp(dx, dz), ux = dx / D, uz = dz / D, still = { x: 0, z: 0 }, deep = () => -999;
    if (KINDS[kind].ground) return { x: ux * speed, y: 0.3, z: uz * speed };
    const high = (el) => { const c = make(kind, a, { x: ux * speed * Math.cos(el), y: speed * Math.sin(el), z: uz * speed * Math.cos(el) }); for (let i = 0; i < 600; i++) { const x = c.p.x, y = c.p.y, z = c.p.z; step(c, 1 / 60, still, deep); const d0 = hyp(x - a.x, z - a.z), d1 = hyp(c.p.x - a.x, c.p.z - a.z); if (d1 >= D) return y + ((c.p.y - y) * (D - d0)) / (d1 - d0); if (c.p.y < a.y - 60) return -1e3; } return -1e3; };
    let lo = -0.5, hi = 0.95; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; high(m) < b.y ? (lo = m) : (hi = m); } const el = (lo + hi) / 2; return { x: ux * speed * Math.cos(el), y: speed * Math.sin(el), z: uz * speed * Math.cos(el) };
  }
  const throwUp = (a, b, speed, el) => { const D = hyp(b.x - a.x, b.z - a.z) || 1; return { x: ((b.x - a.x) / D) * speed * Math.cos(el), y: speed * Math.sin(el), z: ((b.z - a.z) / D) * speed * Math.cos(el) }; };

  // ----- The shot -----
  const flightTime = (d) => (Math.exp(SHOT_K * d) - 1) / (SHOT_K * SHOT_V);
  // Where the target will be when the shot gets there
  function meet(c, eye, W, ground) { let q = c, t = 0; for (let i = 0; i < 4; i++) { t = flightTime(hyp(q.p.x - eye.x, q.p.y - eye.y, q.p.z - eye.z)); q = after(c, t, W, ground); } return { p: q.p, t, d: hyp(q.p.x - eye.x, q.p.y - eye.y, q.p.z - eye.z) }; }
  const spread = (choke, d) => Math.max(0.085, (CHOKES[choke].s * d) / 36.6);
  // Pellets on the target for a miss of m metres at d metres. One makes a visible chip, which counts.
  const pellets = (kind, choke, d, m, grace, load = 400) => { const s = spread(choke, d), e = m / grace; return ((load * (kind > 0 ? kind : KINDS[kind].area)) / (2 * Math.PI * s * s)) * Math.exp((-e * e) / (2 * s * s)); };
  function shoot(eye, dir, c, o) {
    const M = meet(c, eye, o.W, o.ground), dx = M.p.x - eye.x, dy = M.p.y - eye.y, dz = M.p.z - eye.z, along = dx * dir.x + dy * dir.y + dz * dir.z; if (along < 1) return { hit: 0, d: M.d, m: 99, right: 99, up: 0, on: 0, ahead: 0, over: 0, p: M.p };
    // The aim point next to the target, seen from the gun
    const ax = eye.x + dir.x * along - M.p.x, ay = eye.y + dir.y * along - M.p.y, az = eye.z + dir.z * along - M.p.z, h = hyp(dir.x, dir.z) || 1, right = (-ax * dir.z + az * dir.x) / h, up = (ay - dir.y * (ax * dir.x + ay * dir.y + az * dir.z)) / h, m = hyp(ax, ay, az), on = pellets(c.area || c.kind, o.choke, M.d, m, o.grace, o.load);
    // Split the miss into ahead or behind, and over or under, the way a coach would
    const vr = (-c.v.x * dir.z + c.v.z * dir.x) / h, vu = c.v.y, s = hyp(vr, vu) || 1, lat = Math.abs(vr) > 2.2, ahead = lat ? (right * vr + up * vu) / s : 0, over = lat ? (up * Math.abs(vr) - right * vu * Math.sign(vr)) / s : up;
    return { hit: on >= 1 ? 1 : 0, on, m, right, up, ahead, over, side: lat ? 0 : right, d: M.d, t: M.t, p: M.p, s: spread(o.choke, M.d) * o.grace };
  }
  const say = (R) => { if (R.m > 12) return `Not near it`; const ft = (v) => { const f = Math.abs(v) * 3.281; return f < 1 ? `${Math.max(1, Math.round(f * 12))} in` : `${f < 4 ? Math.round(f * 2) / 2 : Math.round(f)} ft`; }, a = Math.abs(R.ahead), o = Math.abs(R.over), s = Math.abs(R.side); return s > a && s > o ? `${ft(R.side)} ${R.side > 0 ? `right` : `left`}` : a >= o ? `${ft(R.ahead)} ${R.ahead > 0 ? `in front` : `behind`}` : `${ft(R.over)} ${R.over > 0 ? `over` : `under`}`; };
  const missWord = (R) => { const a = Math.abs(R.ahead), o = Math.abs(R.over), s = Math.abs(R.side); return s > a && s > o ? `side` : a >= o ? (R.ahead > 0 ? `ahead` : `behind`) : R.over > 0 ? `over` : `under`; };

  // ----- Rounds -----
  // A target: from, thru (places in the field frame), v (speed), kind, el (thrown steeply at this angle), name (where it comes from)
  const T = (from, thru, v, o = {}) => ({ from, thru, v, kind: `std`, ...o });
  // One call: list of throws. gap: seconds after the first. rep: on report, when the first shot is fired.
  const one = (st, a, shells = 1, x = {}) => ({ st, a: [a], shells, ...x }), pair = (st, a, b, how, x = {}) => ({ st, a: [a, b], how, shells: 2, ...x });

  // Trap: five posts on an arc 16 yards behind the house, the direction is a secret
  const TRAP = { posts: [-2, -1, 0, 1, 2].map((i) => ({ r: Math.sin(i * 0.188) * 14.63, f: -Math.cos(i * 0.188) * 14.63, look: [0, 16, 2.4], name: `Post ${i + 3}` })) };
  function trap(o) {
    const R = rngOf(o.seed), n = o.len || 25, out = [], wide = o.level === `pro` ? 0.6 : 0.3, v = o.level === `pro` ? 22.5 : 19.4;
    for (let i = 0; i < n; i++) { const a = R.range(-wide, wide), h = o.level === `pro` ? R.range(1.6, 3.6) : 2.75; out.push(one(Math.floor(i / (n / 5)), T([0, 0, 0.35], [Math.sin(a) * 9.14, Math.cos(a) * 9.14, h], v, { name: `Trap house` }), 1)); } return out;
  }
  // Skeet: 21 yard circle, eight stations, both houses throw over the same stake
  const SK = 19.2, S0a = 1.2817, HIGH = [-20.4, -4.4, 3.05], LOW = [20.4, -4.2, 1.07], STAKE = [0, 0, 4.57];
  const SKEET = { posts: [...[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -S0a + (i * 2 * S0a) / 6; return { r: Math.sin(a) * SK, f: -Math.cos(a) * SK, look: [Math.sin(a) * 1.5, 2, 4.2], name: `Station ${i + 1}` }; }), { r: 0, f: -5.5, look: [-9, 2.4, 4.6], name: `Station 8` }] };
  const high = () => T(HIGH, STAKE, 20.6, { name: `High house` }), low = () => T(LOW, STAKE, 20.6, { name: `Low house` });
  function skeet(o) {
    const out = [], both = (s) => { const near = s < 3; out.push(pair(s, near ? high() : low(), near ? low() : high(), `true`)); }, L = o.len === 12 ? [0, 2, 3, 4, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const s of L) { if (s === 7) { out.push(one(7, high(), 1, { look: [-9, -4, 3.2] }), one(7, low(), 1, { look: [9, -4, 2.4] })); continue; } out.push(one(s, high()), one(s, low())); if (o.len !== 12 && [0, 1, 5, 6].includes(s)) both(s); }
    if (o.len !== 12) out.push(one(7, low(), 1, { option: 1, look: [9, -4, 2.4] })); return out;
  }
  // Five-stand: seven machines, five cages, a menu card at each
  const FIVE = { posts: [-2, -1, 0, 1, 2].map((i) => ({ r: i * 3.1, f: -11, look: [0, 14, 4], name: `Stand ${i + 3}` })) };
  const FT = {
    1: T([-24, 14, 1.2], [0, 19, 8], 18, { name: `Left crosser` }), 2: T([24, 18, 1.2], [0, 22, 7.5], 18.5, { name: `Right crosser` }), 3: T([-11, -9, 1.2], [2, 18, 8], 19, { name: `Going away` }), 4: T([4, 46, 1.4], [1, 12, 9], 17.5, { name: `Incomer` }),
    5: T([-21, 9, 0.1], [20, 11, 0.1], 14.5, { kind: `rabbit`, name: `Rabbit` }), 6: T([2, 17, 0.6], [2.6, 21, 9], 20.5, { el: 1.36, name: `Teal, straight up` }), 7: T([12, -6, 5], [-3, 26, 12], 19.5, { name: `Tower` }),
  };
  function five(o) { const M = [[1, 4, 6, 2, 5], [3, 2, 5, 1, 7], [6, 1, 4, 7, 3], [5, 7, 2, 4, 6], [4, 5, 1, 3, 2]], out = [], n = o.len === 15 ? 3 : 5; (n === 3 ? [0, 2, 4] : [0, 1, 2, 3, 4]).forEach((s) => { const m = M[s].map((k) => FT[k]); out.push(one(s, m[0]), pair(s, m[1], m[2], `report`), pair(s, m[3], m[4], `true`)); }); return out; }
  // Long range: the targets get farther away as you go
  const LONG = { posts: [{ r: 0, f: -6, look: [0, 40, 9], name: `40 yards` }, { r: 0, f: -6, look: [0, 48, 11], name: `50 yards` }, { r: 0, f: -6, look: [0, 56, 13], name: `60 yards` }, { r: 0, f: -6, look: [0, 64, 15], name: `70 yards` }] };
  function long(o) {
    const out = [], n = o.len === 12 ? 3 : 5; [30, 39, 48, 57].forEach((d, s) => { const L = [T([-26, d - 2, 1.4], [0, d, 9 + d * 0.06], 21, { name: `Left crosser` }), T([26, d + 1, 1.4], [0, d, 9 + d * 0.07], 21.5, { name: `Right crosser` }), T([-16, d - 16, 1.2], [6, d + 2, 11 + d * 0.05], 22.5, { name: `Quartering away` }), T([18, d + 14, 1.4], [-3, d - 4, 13], 21, { name: `Quartering in` }), T([-28, d + 6, 1.4], [0, d + 1, 16], 23.5, { name: `High crosser` })]; for (let i = 0; i < n; i++) out.push(one(s, L[(i + s) % 5], 2)); }); return out;
  }
  // Sporting clays: ten stations over real ground. Each has a pair, an idea and the way it is thrown.
  const COURSE = [
    { name: `Opening bell`, how: `report`, look: [0, 24, 6], a: T([-10, 4, 1.2], [3, 26, 6.5], 17.5, { name: `Going away` }), b: T([5, 50, 1.6], [0, 15, 9.5], 16.5, { name: `Incomer` }), tip: `Take the first one early, before it slows.` },
    { name: `Two way street`, how: `true`, look: [0, 22, 7], a: T([-27, 19, 1.3], [0, 21, 8], 18.5, { name: `Left to right` }), b: T([27, 25, 1.3], [0, 26, 10], 18.5, { name: `Right to left` }), tip: `Pick one, finish it, then find the other.` },
    { name: `Cottontail`, how: `report`, look: [0, 20, 1.4], a: T([-20, 17, 0.1], [20, 19, 0.1], 14, { kind: `rabbit`, name: `Rabbit` }), b: T([22, 22, 1.2], [2, 24, 11], 15.5, { name: `Looping crosser` }), tip: `Rabbits hop. Shoot under it, not over.` },
    { name: `Springing teal`, how: `report`, look: [0, 24, 8], a: T([-4, 24, 0.6], [-3.6, 27, 9], 20.5, { el: 1.4, name: `Straight up` }), b: T([6, 29, 0.6], [5.4, 32, 9], 22, { el: 1.42, name: `Straight up, faster` }), tip: `Shoot as it stops at the top.` },
    { name: `The tower`, how: `report`, look: [0, 22, 14], tower: [-6, -9, 13], a: T([-6, -9, 13.4], [1, 24, 17], 19, { name: `Over your head` }), b: T([-6, -9, 13.4], [15, 13, 15], 18, { name: `Off to the right` }), tip: `Let it come out in front, then cover it from above.` },
    { name: `Settling in`, how: `true`, look: [0, 26, 9], a: T([-13, 58, 2], [-3, 21, 9.5], 18, { name: `Incoming left` }), b: T([12, 61, 2], [4, 24, 12], 18.5, { name: `Incoming right` }), tip: `They drop as they come. Stay under them.` },
    { name: `Tight spot`, how: `report`, look: [0, 24, 5], a: T([-15, 6, 1.2], [2, 27, 7], 20.5, { kind: `midi`, name: `Small and fast` }), b: T([14, 9, 1.2], [-3, 29, 8], 20, { kind: `midi`, name: `Small, from the right` }), tip: `Smaller targets look farther away than they are.` },
    { name: `Covey rise`, how: `true`, look: [0, 22, 4], a: T([-4, 9, 0.3], [-7, 28, 6], 20.5, { name: `Rising left` }), b: T([4, 9, 0.3], [6, 28, 7], 20, { name: `Rising right` }), tip: `The one on the far side gets away quicker.` },
    { name: `Long reach`, how: `report`, look: [0, 38, 11], a: T([-31, 34, 1.6], [0, 37, 13], 21.5, { name: `Long, left to right` }), b: T([31, 39, 1.6], [0, 41, 14], 21.5, { name: `Long, right to left` }), tip: `More lead than feels right, and keep the gun moving.` },
    { name: `Last call`, how: `true`, look: [0, 24, 6], a: T([-25, 24, 1.3], [0, 25, 10], 20.5, { kind: `battue`, name: `Battue, it rolls over` }), b: T([22, 16, 0.1], [-20, 19, 0.1], 14.5, { kind: `rabbit`, name: `Rabbit` }), tip: `The battue shows its face when it turns. Wait for that.` },
  ];
  function sporting(o) { const out = [], L = COURSE_OF[o.len] || COURSE_OF[20], n = L.each; L.st.forEach((s) => { const C = COURSE[s]; out.push(one(s, C.a, 2), one(s, C.b, 2)); for (let i = 0; i < n; i++) out.push(pair(s, C.a, C.b, C.how)); }); return out; }
  const COURSE_OF = { 20: { st: [0, 1, 2, 3, 5], each: 1 }, 30: { st: [0, 2, 4, 6, 7], each: 2 }, 60: { st: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], each: 2 } };

  // Everything the rest of the game needs to know about a kind of round
  const SPORTS = {
    sporting: { name: `Sporting clays`, line: `A walk through the country. Every station throws something else.`, lens: [[20, `Five stations`], [30, `Hard five`], [60, `Full course`]], build: sporting, posts: null, choke: `ic`, par: [0.55, 0.72, 0.87], hard: `Medium`, goal: `Two shells for each call. Break as many as you can.` },
    trap: { name: `Trap`, line: `One house, five posts, and no idea which way it goes.`, lens: [[25, `25 targets`], [10, `10 targets`]], build: trap, posts: TRAP.posts, choke: `mod`, par: [0.6, 0.78, 0.92], hard: `Easy`, goal: `One shell for each target. On Expert the angles are twice as wide.` },
    skeet: { name: `Skeet`, line: `Eight stations around two houses, singles and doubles.`, lens: [[25, `25 targets`], [12, `12 targets`]], build: skeet, posts: SKEET.posts, choke: `skeet`, par: [0.56, 0.76, 0.92], hard: `Medium`, goal: `One shell for each target. Doubles come at the same time.` },
    five: { name: `Five-stand`, line: `Seven machines and a menu. No two stands are alike.`, lens: [[25, `Five stands`], [15, `Three stands`]], build: five, posts: FIVE.posts, choke: `ic`, par: [0.52, 0.72, 0.88], hard: `Hard`, goal: `A single, a pair on report and a true pair from each stand.` },
    long: { name: `Long range`, line: `Crossers from 35 to 65 yards. Lead is everything.`, lens: [[20, `20 targets`], [12, `12 targets`]], build: long, posts: LONG.posts, choke: `full`, par: [0.4, 0.6, 0.8], hard: `Very hard`, goal: `Two shells for each target. Breaks count more the farther out they are.`, far: 1 },
  };
  // Field sports use the same page, but build their own round (field_play.js, heli.js). lens is the limit.
  Object.assign(SPORTS, {
    dove: { field: 1, name: `Dove field`, line: `Birds over the sunflowers at sundown. They never fly straight.`, lens: [[8, `8 birds`], [15, `Limit of 15`]], choke: `ic`, par: [0.4, 0.65, 0.9], hard: `Medium`, goal: `Bag your limit before the light or the shells run out. Killdeer are protected, so look before you shoot.` },
    pheasant: { field: 1, name: `Pheasant`, line: `Walk the field behind your own dog and be ready when it points.`, lens: [[3, `3 roosters`], [5, `5 roosters`]], choke: `mod`, par: [0.34, 0.66, 1], hard: `Medium`, goal: `Your dog finds them, you flush them. Roosters only: red face, white ring, long tail.` },
    duck: { field: 1, name: `Duck blind`, line: `Set the decoys, call them in, and wait for cupped wings.`, lens: [[4, `4 ducks`], [6, `Limit of 6`]], choke: `mod`, par: [0.34, 0.66, 1], hard: `Hard`, goal: `Call when they swing away and stay quiet when they come. No more than two hen mallards.` },
    hogs: { field: 1, name: `Helicopter hogs`, line: `Low and fast over a ranch that is losing its crops.`, lens: [[12, `12 hogs`], [20, `20 hogs`]], choke: `ic`, par: [0.4, 0.7, 0.95], hard: `Medium`, goal: `Stop as many as you can before the fuel light. Hold the button to keep shooting, and keep off the cattle.` },
  });
  const total = (calls) => calls.reduce((n, c) => n + c.a.length, 0), medal = (k, got, of) => { const q = got / of; return q >= 1 && !SPORTS[k].field ? 4 : SPORTS[k].par.filter((p) => q >= p).length; };
  return { KINDS, CHOKES, LEVELS, SPORTS, COURSE, SKEET, TRAP, FIVE, FT, LONG, rngOf, make, step, after, aim, throwUp, meet, shoot, say, missWord, spread, pellets, flightTime, total, medal, clamp01 };
})();
