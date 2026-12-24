# Turning Hunting Grounds into an app

**Update 2026-12-24:** the player chose iPhone and iPad first. That work is on branch `ios-release`, and `APP_STORE_RELEASE/` replaces the steps below for Apple. This page still holds for Android and Windows.

Written 2026-12-23. Nothing here has been submitted, bought or signed up for. Every step that costs money or publishes something needs the player's OK first.

## Recommendation
1. **Now: the installable web app.** It is already working. The live page can be installed on a phone or PC, opens full screen, and plays with no signal.
2. **Next: Capacitor, Android first, then iPhone.** It puts the same built page inside a real app, so there is still one game to look after.
3. **Later, only if wanted: Tauri for a Windows download.** The installed web app already gives a desktop window, so this is worth it only for selling or sharing an installer.

Why this order: the whole game is one page of about 1.5 MB with no server. Each option can carry that page as it is. A rewrite in Unity or similar would throw away working maps, animals and saves for little gain.

## The options
| | Web app (PWA) | Capacitor | Tauri | Electron |
|---|---|---|---|---|
| Gives you | Install from the browser | Google Play and App Store apps | Small Windows installer | Large Windows installer |
| Uses this code | All of it | All of it, plus a thin save layer | All of it | All of it |
| Extra download | None | Small | Roughly 3-10 MB | Roughly 120-200 MB |
| Browser engine | The player's own | The phone's own | Windows' built-in WebView2 (Chromium) | Its own copy of Chromium |
| Needs | Nothing | Android Studio on this PC. A Mac with Xcode for iPhone | Rust tools | Node, already here |
| Cost | Free | Google: one-time fee (about $25). Apple: yearly fee (about $99). Check both before paying | Free. Signing the installer costs extra | Same as Tauri |
| Weak spot | People do not know they can install it. iPhone hides it under Share | Store review and rules | Another toolchain to learn | Size |

Size figures come from published comparisons, not from measuring this game.

## What is ready today
| Need | State |
|---|---|
| Icon | 180, 192 and 512 pixel icons. Stores also want 1024 pixels |
| Splash and loading screen | Loading screen yes. Phones build the splash from the icon and colours in `manifest.webmanifest` |
| Offline play | Everything works offline after the first visit (tested) |
| Local saves | Three careers in browser storage, with repair for damaged ones |
| Save as a file | Settings > Saved careers: save to a file, load from a file, or copy a code (tested) |
| Settings kept | Yes, per device, including the on-screen layout |
| Install button | Settings > This device, where the browser allows it. iPhone shows the Share steps instead |
| Full screen | Settings > This device |
| Updates | The new version downloads by itself. The main menu then offers "A new version is ready" (tested) |
| Touch | Yes |
| Controller | **Not built.** Input goes through one class (`poll`, `held`, `look` in game.js), so a gamepad can feed the same values |
| Cloud saves | **Not built.** A career is one text code, so any sync service only has to store one string per career |

## Offline and online
- **Works offline:** every map, mission, contract, the shop, the ranch, the lodge, saves, developer mode. Daily and weekly work uses the device's clock.
- **Needs internet:** the first visit, getting a new version, and later any real purchases, cloud saves, leaderboards or multiplayer.

## Steps for the phone apps
1. Make a store build that leaves out developer mode and the test store. Apple does not allow hidden features, and test purchases must not ship.
2. Copy saves into the app's own storage as well as browser storage. Phones can clear browser storage when they run low on space.
3. Swap "Save to a file" for the phone's share sheet, handle Android's back button, and turn off the offline worker (the app already carries the files).
4. Test speed, heat, sound and touch on real phones. This has never been done and matters more than any wrapper.
5. Android first, because it can be built on this Windows PC. iPhone needs a Mac with a current Xcode, owned, borrowed or rented by the hour.

## Store rules to know before starting
- **Google Play:** a personal developer account made after 13 November 2023 must run a closed test with at least 12 people for 14 days in a row before the app can go public. https://support.google.com/googleplay/android-developer/answer/14151465
- **Apple:** a plain website in a wrapper is turned down for "minimum functionality". This game plays offline and full screen, which helps, but approval is not certain. https://developer.apple.com/app-store/review/guidelines/
- **Purchases (built on 24 December 2026, see `src/packs.js`; the web version keeps its test store):** digital items such as gold tags must use Apple's or Google's own payment system in their apps, and they take a share. The test store already separates price, item and ownership, so only the "take payment" step would change.
- **Age rating:** both stores ask about violence. Hunting animals with a blood trail will raise the rating.
- **Capacitor versions move fast.** Version 8 asks for Xcode 26 or newer. Check before installing. https://capacitorjs.com/docs/getting-started/environment-setup

## Not chosen
- **Electron:** works, but adds over 100 MB to carry a 1.5 MB game. Pick it over Tauri only if a store or feature needs it.
- **Unity or Unreal:** a new game, not a conversion.
