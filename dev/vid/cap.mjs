// node vid/cap.mjs <shot> [every=1] : films one shot, frames to /tmp/v/<shot>/, sound to /tmp/v/<shot>.wav
import { start, RICH, errs } from '../test/lib.mjs'; import { mkdirSync, rmSync, writeFileSync } from 'node:fs'; import { SHOTS } from './shots.mjs';
const [name, every = '1'] = process.argv.slice(2), S = SHOTS[name], E = +every, dir = `/tmp/v/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const { chromium } = await import('playwright-core'); const L = chromium.launch.bind(chromium); chromium.launch = async (o) => { const b = await L(o), N = b.newContext.bind(b); b.newContext = (c) => N({ ...c, deviceScaleFactor: E > 1 ? 1 : 2 }); return b; };
const save = RICH({}); const { b, g } = await start({ w: 540, h: 960, save });
await g.addStyleTag({ content: S.hud ? '.cpause,.cside,.cread,.cwarm,.csay,.cinfo,.cscore,.cfrom,.cedge{display:none!important}' : '#clay,#ui,#hud{visibility:hidden!important}#clay *{visibility:hidden!important}' });
await g.evaluate(async ([o, seed, high]) => {
  let s = seed >>> 0; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  HG.adapt = () => {}; HG.settings.quality = 'high'; HG.applySettings(); HG.pass.owned = () => !0; HG.fix(HG.save); HG.save.sport.taught = { clay: 1, dove: 1, pheasant: 1, duck: 1, hogs: 1 }; HG.settings.clay = { hands: 'right', picked: 1 }; if (o.dog) HG.save.sport.dog = o.dog;
  const P = HG.clays.SPORTS[o.sport]; await HG.clayGo({ len: Math.max(...P.lens.map((l) => l[0])), level: 'easy', hour: 9, sky: 'clear', wind: 3, gun: 'club', choke: P.choke, hue: 'orange', mode: 'round', seed: 5, spread: 'open', ...o });
  const q = (window.q = HG.sport); q.touch = 1; if (high) HG.renderer.setPixelRatio(2); HG.res = 1;
  const R = HG.renderer, draw = R.render.bind(R); window.cam = null; window.noDraw = 1;
  R.render = (sc, c) => { if (window.noDraw) return; if (window.cam && c === HG.world.camera) { window.cam(c); c.updateProjectionMatrix(); c.updateMatrixWorld(); } draw(sc, c); };
  window.ang = (p) => { const x = p.x - q.eye.x, y = p.y - q.eye.y, z = p.z - q.eye.z; return [Math.atan2(x, z), Math.atan2(y, Math.hypot(x, z))]; };
  window.at = (p, k) => { const [a, b] = ang(p), e = Math.atan2(Math.sin(a - q.yaw), Math.cos(a - q.yaw)); q.yaw += e * k; q.pitch += (b - q.pitch) * k; return Math.hypot(e, b - q.pitch); };
  window.SUN = () => { const s = HG.world.sky, L = s.sunDir || s.sun?.position || s.light?.position; return L; };
  window.dist = (p) => Math.hypot(p.x - q.eye.x, p.z - q.eye.z);
  window.sndOn = (secs) => { const A = HG.audio, OC = window.OfflineAudioContext; const c = new OC(2, 48000 * secs, 48000); window.vt = 0; Object.defineProperty(c, 'currentTime', { get: () => window.vt }); Object.defineProperty(c, 'state', { get: () => window.rendering ? 'suspended' : 'running' }); c.resume = c.suspend = async () => {}; const o1 = window.AudioContext; window.AudioContext = function () { return c; }; q.rotorOff?.(); A.ctx = null; A.start(); window.AudioContext = o1; A.music = () => {}; q.air?.(); window.OCX = c; };
}, [S.o, S.seed || 7, true]);
await g.evaluate(`window.S={pre:${S.pre || '()=>1'},bot:${S.bot},film:${S.film || 'null'}}`);
const r = await g.evaluate(([max]) => { const q = window.q; let i = 0; window.n = 0; for (; i < max * 60; i++) { if (S.pre(q, i)) break; HG.frame(1 / 60); } return [i, max * 60]; }, [S.max || 60]); if (r[0] === r[1]) console.log(name, 'pre never came true');
await g.evaluate((n) => { sndOn(n / 30 + 1.5); window.ev = []; const o = q.shoot.bind(q); q.shoot = () => { const n0 = q.shots; o(); if (q.shots > n0) ev.push(['shot', +(vt * 30).toFixed(1)]); }; const h = q.hit?.bind(q); if (h) q.hit = (b, R) => { ev.push(['hit', +(vt * 30).toFixed(1), b.id]); h(b, R); }; const m = q.mark.bind(q); if (!h) q.mark = (n, ok, R) => { ev.push([ok ? 'break' : 'miss', +(vt * 30).toFixed(1)]); m(n, ok, R); }; }, S.n);
for (let f = 0; f < S.n; f++) {
  await g.evaluate(([f, draw]) => { const dt = S.speed2 ? 1 : 1, k = (S.film ? S.film(window.q, f) : 1) ?? 1; window.f = f; for (let j = 0; j < 2; j++) { window.vt = f / 30 + j / 60; S.bot(window.q, f, j); window.noDraw = !(j === 1 && draw); HG.frame((1 / 60) * k); } window.noDraw = 1; }, [f, f % E === 0]);
  if (f % E === 0) await g.screenshot({ path: `${dir}/${String(f / E).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 96 });
}
const wav = await g.evaluate(async () => { const c = window.OCX; window.rendering = 1; const B = await OfflineAudioContext.prototype.startRendering.call(c); const a = B.getChannelData(0), b = B.getChannelData(1), o = new Int16Array(a.length * 2); for (let i = 0; i < a.length; i++) { o[2 * i] = Math.max(-1, Math.min(1, a[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, b[i])) * 32767; } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); });
const pcm = Buffer.from(wav, 'base64'), H = Buffer.alloc(44); H.write('RIFF', 0); H.writeUInt32LE(36 + pcm.length, 4); H.write('WAVEfmt ', 8); H.writeUInt32LE(16, 16); H.writeUInt16LE(1, 20); H.writeUInt16LE(2, 22); H.writeUInt32LE(48000, 24); H.writeUInt32LE(192000, 28); H.writeUInt16LE(4, 32); H.writeUInt16LE(16, 34); H.write('data', 36); H.writeUInt32LE(pcm.length, 40); writeFileSync(`/tmp/v/${name}.wav`, Buffer.concat([H, pcm]));
const ev = await g.evaluate(() => window.ev); writeFileSync(`/tmp/v/${name}.json`, JSON.stringify(ev)); console.log(name, 'pre', (r[0] / 60).toFixed(1) + 's', JSON.stringify(ev), errs.slice(0, 3)); await b.close();
