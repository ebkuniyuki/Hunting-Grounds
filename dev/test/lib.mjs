// Test harness for computers without Python. Uses the installed Chrome and steps the game by hand, so runs are quick and repeatable.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export const errs = [], OUT = process.env.HG_OUT || resolve('test/out');
mkdirSync(OUT, { recursive: true });
export const RICH = (o = {}) => ({ v: 1, name: 'Erik', money: 90000, xp: 30000, rep: 120, owned: ['lever3030', 'binos6', 'grunt', 'bolt308', 'range1'], weapon: 'bolt308', missions: { firstlight: { done: 2 } }, journal: [], landmarks: ['camp'], best: {}, stats: { hunts: 3 }, seenHelp: true, ...o });
// For tests that restart the page: serve it over http. Chrome may forget everything a page opened as a file has stored when it restarts, also a page without any game in it.
// Call it before start(). An address already in HG_PAGE stays as it is.
export async function serve() {
  if (/^https?:/.test(process.env.HG_PAGE || '')) return;
  const file = resolve(process.env.HG_PAGE || '../index.html'), type = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png' };
  const web = createServer(async (q, r) => { try { const f = basename(new URL(q.url, 'http://x').pathname) || 'index.html', b = await readFile(resolve(dirname(file), f)); r.setHeader('content-type', type[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = /favicon|manifest|png$/.test(q.url) ? 204 : 404; r.end(); } });
  await new Promise((r) => web.listen(0, '127.0.0.1', r)); web.unref(); process.env.HG_PAGE = `http://127.0.0.1:${web.address().port}/${basename(file)}`;
}
export async function start({ w = 844, h = 390, save, touch = true, live = false } = {}) {
  const b = await chromium.launch({ ...(process.env.HG_EXE ? { executablePath: process.env.HG_EXE } : { channel: 'chrome' }), args: [...(process.env.HG_EXE ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), '--use-gl=angle', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), g = await c.newPage();
  g.on('pageerror', (e) => errs.push('PE ' + String(e.stack || e).slice(0, 700)));
  g.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/ERR_|GPU stall|service worker|willReadFrequently/i.test(m.text()) && errs.push(m.text().slice(0, 500)));
  if (!live) await g.addInitScript(() => { const R = requestAnimationFrame; window.requestAnimationFrame = (f) => (window.__stop ? 0 : R(f)); });
  // The look prints titles and buttons in capitals; tests read the words as they are written
  await g.addInitScript(() => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerText'); let st; window.__plain = 1; Object.defineProperty(HTMLElement.prototype, 'innerText', { ...d, get() { if (!st) { st = document.createElement('style'); st.textContent = '*,*::before,*::after{text-transform:none!important}'; } document.head?.append(st); const t = d.get.call(this); st.remove(); return t; } }); });
  if (save) await g.addInitScript((s) => { if (!localStorage.hg_save_1) { localStorage.hg_save_1 = s; localStorage.hg_last = '1'; } }, JSON.stringify(save));
  const page = process.env.HG_PAGE || resolve('../index.html');
  await g.goto(/^https?:/.test(page) ? page : pathToFileURL(page).href);
  await g.waitForFunction("window.HG&&HG.ui&&HG.ui.name==='menu'", null, { timeout: 60000 }).catch(async () => { console.log('BOOT FAIL', errs.slice(0, 4), await g.evaluate('document.body.innerText.slice(0,200)')); process.exit(1); });
  if (!live) await g.evaluate("window.__stop=true;document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>')");
  await g.waitForTimeout(800);
  // Step n frames without drawing
  await g.evaluate(() => { window.step = (n, dt = 0.05) => { const r = HG.renderer, o = r.render; r.render = () => {}; for (let i = 0; i < n; i++) HG.frame(dt); r.render = o; }; });
  return { b, g };
}
export async function shot(g, n, clean = true) { await g.evaluate((c) => { if (c && HG.hud) { HG.hud.q('#toasts').innerHTML = ''; HG.hud.q('#banner').hidden = true; HG.hud.wait = []; } HG.frame(1 / 60); }, clean); await g.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 82 }); }
export const report = () => { const n = {}; errs.forEach((e) => (n[e] = (n[e] || 0) + 1)); console.log(Object.keys(n).length ? n : 'no page errors'); };
