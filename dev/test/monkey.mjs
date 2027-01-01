// Presses random buttons, opens random screens and plays random hunts, the way no fixed test does, and watches that nothing breaks.
//   node test/monkey.mjs [first seed] [seeds] [steps] [w h]      for example: node test/monkey.mjs 1 3 600
// The same seed tries the same things in the same order, though loading times can shift a step. A fault prints the last steps before it.
// It fails on: a page error, a button that throws, broken numbers in the career or money below zero, words like undefined on the screen, typed text that turns into page code,
// a screen with nothing to press, a player at an impossible place, and a career that is not the same after a restart.
// First it opens everything in My locker. Then the random part. Seeds 2, 4, 8, 10 and so on start with a ranch, every third seed starts nearly broke, and odd seeds may pick any mission their level allows.
// Left alone on purpose: deleting, adding and loading whole careers, earlier copies, files, and the practice tools of the website.
import { start, errs, RICH } from './lib.mjs';
import { makeRanch } from './tour.mjs';
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { basename, dirname, resolve } from 'node:path';
// Over http, because Chrome may lose the career of a page opened as a file
const file = resolve(process.env.HG_PAGE || '../index.html'), web = createServer(async (q, r) => { try { const f = basename(new URL(q.url, 'http://x').pathname) || 'index.html', b = await readFile(resolve(dirname(file), f)); r.setHeader('content-type', /html$/.test(f) ? 'text/html' : /js$/.test(f) ? 'text/javascript' : 'application/octet-stream'); r.end(b); } catch { r.statusCode = /favicon/.test(q.url) ? 204 : 404; r.end(); } });
await new Promise((r) => web.listen(0, '127.0.0.1', r)); process.env.HG_PAGE = `http://127.0.0.1:${web.address().port}/${basename(file)}`;
const [first = 1, seeds = 3, steps = 600, w = 844, h = 390] = process.argv.slice(2).map(Number);
const SKIP = /^(del|new|load|import|openfile|copy|savefile|share\w*|older|dev\w*)(:|$)/;
const CHANGES = /^(at|ranch\.seen)$/; // the time of saving, and of the last look at the ranch
const NONE = new Set([undefined, 'null', '0', '{}', '[]', '""', 'false']); // the game may tidy an empty field at a start
let bad = 0; const seen = {}, found = new Map(), used = {};
for (let s = first; s < first + seeds; s++) {
  const { b, g } = await start({ w, h, save: RICH({ money: s % 3 ? 400000 : 900, xp: s % 3 ? 90000 : 500, africa: { paid: true, trips: { savanna: 1, berg: 1, miombo: 1, delta: 1, luangwa: 1 } }, owned: ['lever3030', 'binos6', 'binos10', 'grunt', 'bolt308', 'scope39', 'pump20', 'headlamp', 'drone', 'v_atv', 'tent', 'range1'] }) });
  if (s === first) { // Everything the player owns opens from My locker, the starter clothes too
    const no = await g.evaluate(() => { const L = (HG.ui.do_shop('locker'), [...document.querySelectorAll('#ui .lock [data-do^="item:"]')].map((e) => e.dataset.do)), no = []; for (const k of L) { HG.ui.do_shop('locker'); document.querySelector(`#ui .lock [data-do="${k}"]`).click(); if (HG.ui.name === 'shop') no.push(k); } HG.ui.menu(); return L.length ? no : ['nothing listed']; });
    console.log(no.length ? `FAIL does not open from My locker: ${no.join(' ')}` : 'ok   everything owned opens from My locker'); bad += no.length;
  }
  if (s % 2) await g.evaluate(() => { for (const k in HG.missions) HG.save.missions[k] = { done: 1 }; });
  if (s % 2 === 0 && s % 3) await makeRanch(g);
  const trail = [], fault = (t) => { const k = t.replace(/[\d.]+/g, '#').slice(0, 160); if (found.has(k)) return found.get(k).n++; found.set(k, { n: 1 }); bad++; console.log(`FAIL seed ${s}: ${t}\n     after: ${trail.slice(-8).join(' > ')}`); };
  g.on('dialog', (d) => d.accept().catch(() => {}));
  await g.evaluate(([s, skip]) => {
    let q = s * 7919 + 13; const rnd = () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let z = s * 104729 + 7; Math.random = () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pick = (L) => L[Math.floor(rnd() * L.length)], SK = new RegExp(skip), count = {};
    window.open = () => null; HTMLAnchorElement.prototype.click = () => {}; HTMLInputElement.prototype.showPicker = () => {};
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; };
    const EM = ['use', 'aim', 'fire', 'binos', 'crouch', 'reload', 'zoom', 'map', 'pause', 'call', 'listen', 'expoup', 'expodn'];
    const away = () => !!document.querySelector('.trip:not(.out)'), btns = () => (away() ? [] : [...document.querySelectorAll('button,[data-do]')].filter((e) => !e.closest('#hud') && !SK.test(e.dataset.do || '') && vis(e)));
    window.__can = () => btns().length;
    window.__act = () => {
      if (away()) return 'nothing to press'; const B = btns(), playing = HG.state === 'hunt' && !HG.ui.name;
      if (playing) {
        const h = HG.hunt, p = HG.player, r = rnd(); if (r < 0.2) { const L = [...document.querySelectorAll('#hud [data-act],#hud [data-call],#hud #prompt')].filter(vis); if (L.length) { const e = pick(L), n = e.dataset.act || e.dataset.call || 'prompt'; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7 })); dispatchEvent(new PointerEvent('pointerup', { pointerId: 7 })); step(6); return 'hud ' + n; } }
        if (r < 0.45) { const e = pick(EM); HG.input.emit(e); step(8); return 'key ' + e; }
        if (r < 0.6) { const L = h.w.animals.filter((a) => !a.dead); if (L.length) { const a = pick(L), d = 12 + rnd() * 60, k = rnd() * 6.28; p.spawn(a.pos.x + Math.sin(k) * d, a.pos.z + Math.cos(k) * d, 0); p.cam.yaw = p.view.yaw = Math.atan2(a.pos.x - p.pos.x, a.pos.z - p.pos.z); step(10); return 'near ' + a.g.species; } }
        if (r < 0.72) { p.cam.yaw = p.view.yaw = rnd() * 6.28; step(30); return 'turn'; }
        if (r < 0.8) { const c = h.car; if (c?.pos) { p.spawn(c.pos.x + 1.6, c.pos.z, 0); step(4); HG.input.emit('use'); step(20); return 'car'; } }
        if (r < 0.9) { const n = pick([60, 200, 500]); step(n); return 'wait ' + n; }
        if (r < 0.96) { HG.ui.do_pause(); return 'pause'; }
        HG.ui.do_pause(); const e = document.querySelector('[data-do=leave]'); if (!e) return 'pause'; e.click(); return 'leave';
      }
      const F = [...document.querySelectorAll('#ui input,#ui select')].filter(vis);
      if (F.length && rnd() < 0.15) { const e = pick(F); if (e.tagName === 'SELECT') e.selectedIndex = Math.floor(rnd() * e.options.length); else if (e.type === 'range') e.value = +e.min + rnd() * (e.max - e.min); else if (e.type === 'text' || e.type === 'search') e.value = pick(['<i class=zq>Al</i>', 'Bo "B" & Co', '', '   ']); else return 'field left alone'; for (const k of ['input', 'change']) e.dispatchEvent(new Event(k, { bubbles: true })); return 'field ' + (e.dataset.set || e.id || e.type); }
      if (rnd() < 0.03 && HG.state !== 'hunt') { HG.ui.do_menu(); return 'home'; }
      if (!B.length) return 'nothing to press';
      const key = (e) => (e.dataset.do || e.className || 'b').split(':').slice(0, 2).join(':'), W = B.map((e) => 1 / (1 + (count[key(e)] || 0)) ** 2), sum = W.reduce((a, c) => a + c, 0); let r = rnd() * sum, i = 0; while (i < W.length - 1 && (r -= W[i]) > 0) i++;
      const e = B[i], k = key(e), n = e.dataset.do || e.innerText.slice(0, 20); count[k] = (count[k] || 0) + 1; const t = window.__err.length; e.click(); return n + (window.__err.length > t ? ' (threw)' : '');
    };
    window.__err = []; addEventListener('error', (e) => window.__err.push(String(e.error?.stack || e.message).slice(0, 500)));
    window.__look = () => {
      const out = [], S = HG.save, walk = (o, p, d) => { if (d > 9 || !o || typeof o !== 'object') return; for (const k in o) { const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) out.push(`career ${p}${k} is ${v}`); else if (typeof v === 'object') walk(v, p + k + '.', d + 1); } };
      walk(S, '', 0); if (!(S.money >= 0)) out.push('money is ' + S.money);
      const t = HG.ui.name === 'about' ? '' : [document.querySelector('#ui'), document.querySelector('#hud')].filter((e) => e && !e.hidden).map((e) => e.innerText).join('\n'), m = /.*(\bundefined\b|\bNaN\b|\[object |\bInfinity\b|\bnull\b).*/.exec(t); if (m) out.push(`the screen ${HG.ui.name} says: ${m[0].slice(0, 100)}`);
      if (document.querySelector('.zq')) { out.push(`typed text became page code on ${HG.ui.name}: ${document.querySelector('.zq').parentElement.outerHTML.slice(0, 150)}`); document.querySelectorAll('.zq').forEach((e) => e.remove()); }
      const p = HG.player?.pos; if (HG.state === 'hunt' && p && ![p.x, p.y, p.z].every(Number.isFinite)) out.push('the player is nowhere'); return out;
    };
  }, [s, SKIP.source]);
  let n0 = 0; const news = () => { for (const t of errs.slice(n0)) fault(t); n0 = errs.length; }; trail.push('start'); news();
  for (let i = 0; i < steps; i++) {
    const r = await g.evaluate(() => { try { return [__act(), null]; } catch (e) { return ['a step', String(e.stack || e).slice(0, 500)]; } }).catch((e) => ['the page went away', String(e.message).slice(0, 200)]);
    trail.push(r[0]); used[r[0].split(/[: ]/)[0]] = 1; if (r[1]) { fault(r[1]); if (r[0] === 'the page went away') break; }
    await g.waitForTimeout(r[0].match(/^(key|hud|turn|wait|near)/) ? 5 : 40);
    news();
    const L = await g.evaluate(() => { try { if (HG.state !== 'hunt') step(1, 0.03); return __look(); } catch (e) { return [String(e.stack || e).slice(0, 500)]; } }); L.forEach(fault);
    if (r[0] === 'nothing to press') { const ok = await g.waitForFunction(() => __can() || (!document.querySelector('.trip:not(.out)') && HG.state === 'hunt' && !HG.ui.name), null, { timeout: 20000, polling: 100 }).then(() => 1, () => 0); if (!ok) { fault('nothing to press on ' + (await g.evaluate(() => HG.ui.name + ', state ' + HG.state))); await g.evaluate(() => { HG.hunt && HG.endHunt(); HG.ui.menu(); }); } }
  }
  // The restart: the whole career must come back, except what the game changes at every start
  const pack = () => g.evaluate(() => { const out = {}, walk = (o, p) => { for (const k in o) if (o[k] && typeof o[k] === 'object' && Object.keys(o[k]).length) walk(o[k], p + k + '.'); else out[p + k] = JSON.stringify(o[k]); }; walk(JSON.parse(JSON.stringify(HG.save)), ''); return out; });
  if (!g.isClosed()) {
    trail.push('restart'); await g.waitForFunction(() => !document.querySelector('.trip:not(.out)') && !HG.busy, null, { timeout: 60000, polling: 100 }).catch(() => fault('the loading screen never goes'));
    await g.evaluate(() => { HG.hunt && (HG.ui.do_pause(), document.querySelector('[data-do=leave]')?.click()); }).catch((e) => fault(String(e.message).slice(0, 300)));
    await g.waitForFunction(() => !document.querySelector('.trip:not(.out)') && !HG.busy && !HG.hunt, null, { timeout: 60000, polling: 100 }).catch(() => fault('the hunt does not end'));
    await g.evaluate(() => { HG.ui.menu(); HG.persist(); }).catch((e) => fault(String(e.message).slice(0, 300))); await g.waitForTimeout(500); const a = await pack(); await g.reload();
    const up = await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'", null, { timeout: 60000 }).then(() => 1, () => 0); await g.waitForTimeout(500); news();
    if (!up) fault('the game does not start again with this career'); else { const c = await pack(); for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) if (a[k] !== c[k] && !(NONE.has(a[k]) && NONE.has(c[k])) && !CHANGES.test(k)) fault(`the career changed over a restart, ${k}: ${(a[k] || 'nothing').slice(0, 120)} to ${(c[k] || 'nothing').slice(0, 120)}`); }
  }
  seen[s] = trail.length; console.log(`seed ${s}: ${trail.length} steps, ${new Set(trail).size} different`); await b.close();
}
console.log(`${Object.keys(used).length} kinds of buttons and moves`); console.log(bad ? `${bad} FAILED` : 'all good'); process.exit(bad ? 1 : 0);
