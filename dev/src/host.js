// ===== The game inside the iPhone and iPad app. Only in the app build. =====
// The app gives the page one helper, GameHost (app/ios/App/App/GameHost.swift): career files, the share sheet, taps you can feel,
// a screen that stays on, and word of a hot or low battery. Everything still works if a call fails.
var HOST = window.Capacitor?.Plugins?.GameHost || null;
var hostDo = (name, o = {}) => { try { let r = HOST?.[name]?.(o); r?.catch?.(() => {}); return r || Promise.resolve(null); } catch { return Promise.resolve(null); } };
if (HOST) {
  // Careers live in files that iOS never clears by itself and that are part of the device backup
  SAFE.patience = 8000;
  SAFE.store = {
    async read(slot) { let r = await HOST.readCareer({ slot }); return (r?.copies || []).map((t) => { try { return JSON.parse(t); } catch { return null; } }).filter(Boolean); },
    async write(slot, rec, keep) { await HOST.writeCareer({ slot, data: JSON.stringify(rec), keep: !!keep }); },
    async wipe(slot) { await HOST.wipeCareer({ slot }); },
    async hurt(slot, text) { await HOST.keepDamaged({ slot, data: text }); },
  };
  let pace = (e) => { PACE.heat = Math.min(3, Math.max(0, e?.heat | 0)); PACE.cap = e?.low || PACE.heat > 1 ? 30 : 0; };
  hostDo(`state`).then(pace); HOST.addListener?.(`state`, pace);
  // The app is leaving the screen: write now, while iOS still gives it time
  HOST.addListener?.(`leaving`, () => { l6.save && l6.persist(); Promise.all([1, 2, 3].map((n) => SAFE.push(n))).finally(() => hostDo(`saved`)); if (l6.state === `hunt`) { l6.pause(); l6.ui.do_pause(); } });
  // iOS wants memory back: let go of pictures that can be drawn again
  HOST.addListener?.(`memory`, () => { l6.shots && l6.ui?.name !== `shop` && (l6.shots = {}); l6.save && l6.persist(); });
}
// The layer that puts the game in an app
LICENSED.capacitor = [`Capacitor`, `App layer by Drifty Co., version 9.2.1`, `MIT License`, "MIT License\n\nCopyright (c) 2017-present Drifty Co.\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."];
try { navigator.audioSession && (navigator.audioSession.type = `ambient`); } catch {}
// Tags, finishes and patterns that the web version sells for test tags cost money you earn in the game here
for (let k in ay) { let e = ay[k]; if (e.gold > 1) { e.price = e.gold * 25; e.level = 3; delete e.gold; } }
DEPTS.stock = [`Stocks and finishes`, [`stock`, `finish`]];
{
  let feel = (k) => l6.settings.haptics !== !1 && hostDo(`tap`, { kind: k }), P = u3.prototype, fire = P.fire, harvest = P.harvest, done = P.complete;
  P.fire = function (...a) { let n = this.stat.shots, r = fire.apply(this, a); this.stat.shots > n && feel(`heavy`); return r; };
  P.harvest = function (...a) { feel(`good`); return harvest.apply(this, a); };
  P.complete = function (...a) { let was = this.payout, r = done.apply(this, a); !was && this.payout && feel(`good`); return r; };
  // The screen stays on in a hunt, and may sleep in the menus
  let go = l6.startHunt, end = l6.endHunt, stop = l6.pause, on = l6.resume;
  l6.startHunt = function (...a) { let r = go.apply(this, a); hostDo(`awake`, { on: !0 }); return r; }; l6.endHunt = function (...a) { let r = end.apply(this, a); hostDo(`awake`, { on: !1 }); return r; };
  l6.pause = function (...a) { let r = stop.apply(this, a); hostDo(`awake`, { on: !1 }); return r; }; l6.resume = function (...a) { let r = on.apply(this, a); hostDo(`awake`, { on: !0 }); return r; };
}
{
  let P = o6.prototype, set = P.do_settings, about = P.do_about;
  P.do_settings = function (...a) { let r = set.apply(this, a); this.el.querySelector(`[data-do="flip:saver"]`)?.closest(`.ln`).insertAdjacentHTML(`afterend`, `<div class="ln"><span>Vibration<br><small class="muted">A tap you can feel when you fire</small></span><button class="sw" role="switch" aria-checked="${this.g.settings.haptics !== !1}" aria-label="Vibration" data-do="flip:haptics"></button></div>`); return r; };
  let flip = P.do_flip; P.do_flip = function (k) { k === `haptics` && this.g.settings.haptics === void 0 && (this.g.settings.haptics = !0); return flip.call(this, k); };
  // A web page can offer a download; an app hands the file to the share sheet
  P.do_savefile = async function () { let s = this.g.save, say = (t, c = ``) => { let m = this.el.querySelector(`#smsg`); m && ((m.className = c), (m.textContent = t)); }, r = await hostDo(`share`, { name: `${(s.name || `hunter`).toLowerCase().replace(/[^a-z0-9]+/g, `-`)}-${dayKey()}.txt`, text: xy(s) }); r?.done ? say(`Saved. Keep that file somewhere safe.`) : r || say(`The file could not be made. Copy the save code instead.`, `bad`); };
  P.do_out = function () { GAME.privacy && hostDo(`open`, { url: GAME.privacy }); };
  P.do_about = function (k) { let r = about.call(this, k); this.el.querySelectorAll(`a[target]`).forEach((e) => { let b = document.createElement(`button`); b.className = `linkb`; b.dataset.do = `out`; b.textContent = e.textContent; e.replaceWith(b); }); return r; };
}
