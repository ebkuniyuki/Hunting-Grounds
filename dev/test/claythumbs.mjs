// Two thumbs at once: buttons must work while the other thumb walks or aims, and one tap must count once. Also: the app pauses a round when it leaves the screen, and Enter works on the results.
//   node test/claythumbs.mjs [w h]
import { start, report, RICH } from './lib.mjs';
const [w = 844, h = 390] = process.argv.slice(2).map(Number), { b, g } = await start({ w, h, save: RICH({}) }), cdp = await g.context().newCDPSession(g);
let bad = 0; const ok = (t, v, more = '') => { v || bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${t}`, v ? '' : more); }, wait = (n) => g.waitForTimeout(n);
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
const mid = (s) => g.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s);
const run = (s) => g.evaluate((s) => { const R = HG.renderer, o = R.render; R.render = () => {}; for (let i = 0; i < s * 60; i++) HG.frame(1 / 60); R.render = o; }, s);
const go = async (k) => { await g.evaluate((k) => { HG.save.sport.tries = {}; HG.ui.do_sport(); HG.ui.do_sportq(k); }, k); await g.waitForFunction('HG.sport&&!HG.going', null, { timeout: 90000, polling: 100 }); await run(1); };
await g.evaluate(() => { HG.fix(HG.save); HG.save.sport.taught = { clay: 1, dove: 1, pheasant: 1, duck: 1, hogs: 1 }; HG.save.sport.asked = 1; window.LOCK = 0; });
await go('pheasant');
await g.evaluate(() => { const q = HG.sport; window.acts = 0; q.act = () => { window.acts++; }; const o = q.sim; q.sim = function (d) { o.call(this, d); this.q.act.hidden = false; }; q.q.act.hidden = false; });
const a = await mid('.cact'), p = await mid('.cpause'), n = () => g.evaluate(() => acts), S = [w * 0.14, h * 0.7], S2 = [S[0], S[1] - 30], A = [w * 0.6, h * 0.45];
await T('touchStart', [[...a, 1]]); await wait(60); await T('touchEnd', []); await wait(500); ok('one finger: one tap counts once', (await n()) === 1, await n());
await T('touchStart', [[...S, 1]]); await T('touchMove', [[...S2, 1]]); await wait(60); ok('the left thumb walks', await g.evaluate(() => !!HG.sport.stk));
await T('touchStart', [[...S2, 1], [...a, 2]]); await wait(60); await T('touchEnd', [[...a, 2]]); await wait(500); ok('walking: the other thumb flushes, once', (await n()) === 2, await n());
ok('and the walk goes on', await g.evaluate(() => !!HG.sport.stk));
await T('touchStart', [[...S2, 1], [...a, 2]]); await wait(60); await T('touchMove', [[...S2, 1], [w * 0.5, h * 0.3, 2]]); await T('touchEnd', [[w * 0.5, h * 0.3, 2]]); await wait(500); ok('sliding off the button does nothing', (await n()) === 2, await n());
await T('touchEnd', []); await wait(100);
await T('touchStart', [[...A, 3]]); await wait(60); await T('touchStart', [[...A, 3], [...a, 4]]); await wait(60); await T('touchEnd', [[...a, 4]]); await wait(500); ok('aiming: the other thumb flushes, once', (await n()) === 3, await n());
await T('touchStart', [[...A, 3], [...a, 4]]); await T('touchEnd', [[...a, 4]]); await T('touchEnd', [[...A, 3]]); await T('touchStart', [[...p, 5]]); await wait(40); await T('touchEnd', [[...p, 5]]); await wait(300); ok('a quick tap on pause right after a flush counts', await g.evaluate(() => !!HG.sport.paused)); await g.evaluate(() => HG.sport.paused && HG.ui.do_clayon()); await wait(100); await T('touchStart', [[...A, 3]]); await wait(60);
await T('touchStart', [[...A, 3], [...p, 4]]); await wait(60); await T('touchEnd', [[...p, 4]]); await wait(300); ok('aiming: pause works', await g.evaluate(() => !!HG.sport.paused && HG.ui.name));
await T('touchEnd', []); await g.evaluate(() => HG.ui.do_clayon()); await wait(100); ok('the round goes on after it', await g.evaluate(() => !HG.sport.paused));
// A step of a walk-through where you only watch: a resting finger must not stop the buttons
await g.evaluate(() => { HG.sport.locked1 = 1; }); await T('touchStart', [[...A, 6]]); await wait(60); await T('touchStart', [[...A, 6], [...p, 7]]); await wait(60); await T('touchEnd', [[...p, 7]]); await wait(300); ok('only watching: pause works beside a resting finger', await g.evaluate(() => !!HG.sport.paused)); await T('touchEnd', []); await g.evaluate(() => { HG.sport.paused && HG.ui.do_clayon(); HG.sport.locked1 = 0; }); await wait(100);
await T('touchStart', [[...p, 8]]); await wait(60); await T('touchEnd', [[...p, 8]]); await wait(300); ok('one finger on pause still works', await g.evaluate(() => !!HG.sport.paused)); await g.evaluate(() => HG.sport.paused && HG.ui.do_clayon()); await wait(100);
await g.evaluate(() => { HG.sport.end(); }); await wait(1200);
const hit = await g.evaluate(() => { const e = document.querySelector('[data-do=clayagain]'); if (!e) return 0; window.hits = 0; e.focus(); e.addEventListener('click', (v) => { window.hits++; v.stopImmediatePropagation(); }, true); return 1; });
await g.keyboard.press('Enter'); ok('Enter presses a button on the results', hit && (await g.evaluate(() => hits)) === 1);
// The dog's nose: a trained dog finds a bird that is too far for a new one
await g.evaluate(() => HG.clayHome?.()); await g.waitForFunction('!HG.going', null, { timeout: 90000, polling: 100 });
await go('pheasant');
const nose = (finds) => g.evaluate((n) => { const q = HG.sport, D = q.dog, W = q.w.sky, d = 11.75 * D.B.nose * 0.75, l = Math.hypot(W.windX, W.windZ) || 1; D.D.finds = n; q.phase = 'live'; D.st = 'heel'; D.go('hunt'); q.hid = [{ p: { x: D.pos.x + (W.windZ / l) * d, y: D.pos.y, z: D.pos.z - (W.windX / l) * d }, n: 1, found: 0 }]; q.sim(1 / 600); return D.st; }, finds);
const st = [await nose(0), await nose(200)]; ok('a trained dog smells a bird a new dog misses', st[0] === 'hunt' && st[1] === 'track', st.join());
await report(); await b.close(); console.log(bad ? `${bad} FAILED` : 'two thumbs work'); process.exit(bad ? 1 : 0);
