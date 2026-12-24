// ===== The game as an app: install, full screen, save files, and a notice when a new version is ready =====
// Nothing here is needed to play. Each part shows only where the device supports it.
{
  let P = o6.prototype, ask = null, alone = () => matchMedia(`(display-mode: standalone), (display-mode: fullscreen)`).matches || navigator.standalone === !0, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === `MacIntel` && navigator.maxTouchPoints > 1);
  if (!__APP__) {
  addEventListener(`beforeinstallprompt`, (e) => { e.preventDefault(); ask = e; l6.ui?.name === `settings` && !l6.hunt && l6.ui.do_settings(); }); addEventListener(`appinstalled`, () => { ask = null; });
  alone() && navigator.storage?.persist?.().catch(() => {});
  let line = (a, b, btn) => `<div class="ln"><span>${a}<br><small class="muted">${b}</small></span>${btn || ``}</div>`, set = P.do_settings;
  P.do_settings = function (...a) {
    let r = set.apply(this, a), b = this.el.querySelector(`.body`), h = [...b.querySelectorAll(`h3`)].find((e) => e.textContent === `Controls`), full = document.fullscreenElement, L = ``; document.fullscreenEnabled && !alone() && (L += line(`Full screen`, `Hides the browser while you play`, `<button class="btn alt sm" data-do="full">${full ? `Leave` : `Go full screen`}</button>`));
    alone() ? (L += line(`Installed`, `Works with no signal`)) : ask ? (L += line(`Install the game`, `Its own icon and window, works with no signal`, `<button class="btn sm" data-do="install">Install</button>`)) : ios && (L += line(`Install the game`, `In Safari tap Share, then Add to Home Screen`)); L && h && h.insertAdjacentHTML(`beforebegin`, `<h3 style="margin:20px 0 4px">This device</h3>${L}`); return r;
  };
  P.do_full = async function () { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen({ navigationUI: `hide` }); } catch {} this.name === `settings` && this.do_settings(); };
  P.do_install = async function () { if (!ask) return this.do_settings(); let e = ask; ask = null; e.prompt(); try { await e.userChoice; } catch {} this.name === `settings` && this.do_settings(); };
  }
  // A career as a file, for keeping or moving
  let sv = P.do_saves; P.do_saves = function (...a) { let r = sv.apply(this, a), c = this.el.querySelector(`#code`); if (!c || l6.dev?.on) return r; let d = document.createElement(`div`); d.innerHTML = `<div class="devb"><button class="btn alt sm" data-do="savefile">Save to a file</button><button class="btn alt sm" data-do="openfile">Load from a file</button></div>`; c.closest(`.stack`).append(d.firstChild); return r; };
  P.do_savefile = function () { let s = this.g.save, a = document.createElement(`a`), u = URL.createObjectURL(new Blob([xy(s)], { type: `text/plain` })); a.href = u; a.download = `hunting-grounds-${(s.name || `hunter`).toLowerCase().replace(/[^a-z0-9]+/g, `-`)}-${dayKey()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); let m = this.el.querySelector(`#smsg`); m && (m.textContent = `Saved to your downloads.`); };
  P.do_openfile = function () { let i = document.createElement(`input`); i.type = `file`; i.accept = `.txt,text/plain`; i.onchange = async () => { let f = i.files[0]; if (!f || f.size > 8e6) return; let c = this.el.querySelector(`#code`); c && ((c.value = await f.text()), this.do_import()); }; i.click(); };
  // The new version is already on the device by the time this shows; it only needs a restart
  if (!__APP__) {
  let sw = navigator.serviceWorker, fresh = !1, bar = (ui) => { let m = ui.el.querySelector(`.home h1`); m && !ui.el.querySelector(`.newv`) && m.insertAdjacentHTML(`afterend`, `<button class="newv" data-do="newversion"><b>A new version is ready.</b> Tap to start it.</button>`); };
  if (sw && location.protocol.startsWith(`http`)) { let had = !!sw.controller; sw.addEventListener(`controllerchange`, () => { if (!had) { had = !0; return; } fresh = !0; l6.ui?.name === `menu` && bar(l6.ui); }); let last = Date.now(); document.addEventListener(`visibilitychange`, () => { document.visibilityState === `visible` && Date.now() - last > 18e5 && ((last = Date.now()), sw.getRegistration().then((r) => r?.update()).catch(() => {})); }); }
  let menu = P.menu; P.menu = function () { let r = menu.call(this); fresh && bar(this); return r; }; P.do_newversion = function () { this.g.persist(); location.reload(); };
  }
}
