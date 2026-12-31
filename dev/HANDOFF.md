# Handoff: Tinestead (was Hunting Grounds)

**After any change, update the owner's Obsidian notes too:** `node vault.mjs facts`, then the notes that changed, then `node vault.mjs check`. The note "Documentation Maintenance" there says which. The vault explains why and what is next; this file is for working on the code.

## Where things stand (31 December 2026)
App 1.0.0 (tag `testflight-5`, `a6807d2`) is live on the App Store since 28 December 2026. 1.0.1 is tagged `testflight-6` (`6ca8536`, build 16). Nothing else below is merged, tagged or sent.
| Branch | Holds | State |
|---|---|---|
| `ops/release-1.0.1` | First player feedback, see `RELEASE_NOTES.md` | Tests pass. Not played on a real phone |
| `ops/release-1.0.2` | On top of 1.0.1: Apple's rating card, `tinestead://wildlife` | Tests pass. Not played on a real phone |
| `ops/mac-102`, `ops/mac-xcode27` | The same code, pushed only so that a Mac at GitHub builds it, with Xcode 26 and 27 | See the Actions page |
| `ops/2026-12-29-far-ground` | Cut from `ios-release`: tiles of ground far away use fewer triangles (`coarse` and `groundStep` in `game.js`, `test/ground.mjs`) | Reviewed, tests pass on a computer. Not timed on a phone |
| `ops/2026-12-31-102-repairs` | 1.0.2 with the finished repairs: Free hunt after the ranch, starter clothes, field guide grass, price lines, animal labels, and the test command. Copied over commit by commit | The version to look at before 1.0.2 is sent. Not played on a real phone |
| `ops/graphics-draft` | `src/flesh.js`, a fused animal skin | A draft that never ran |
| `ops/dad-fixes`, `ops/xcode27` | Older steps, contained in the ones above | Can go once 1.0.1 is out |
- **Xcode 27:** Apple asks for the iOS 27 SDK for every upload from April 2027. GitHub's label is `xcode-27`, Apple silicon only, so `macos-26-intel` has to go then. The app already has a scene delegate, a launch screen and iOS 16 as its lowest version, which that build needs. Apple's specifications also ask for iPhone Duo screenshots for apps built with the iOS 27.1 SDK or later: plan those before switching.
- **Slow tests, not faults:** `packs` parts 1 and 3 need 3 to 5 minutes on a small machine, `apphost` two. `hud` drew every frame and now takes 40 seconds.
- **How to call two tests:** `packs` reads the size first, so part 3 is `node test/packs.mjs 844 390 3`. `packs 3` alone means a screen 3 wide, and then buttons look too small. `safe saves` can fail at random on a page opened as a file, because Chrome may lose storage written just before a reload. Serve `dev/` over http and set `HG_PAGE` to that address.
- **What a frame costs (counted, not timed):** 470,000 to 530,000 triangles on Texas, Colorado and savanna. On the savanna the ground is about 285,000 of them, at full detail to the horizon. Its 64 tiles share one set of points, so do not add their sizes up. A coarser index for far tiles is the next safe saving. Memory did not grow over four hunts.
- **Security look:** no keys, certificates or private audits in the files or their history; `npm audit` finds nothing in `app/`.

## Sporting Grounds (branch `sporting-grounds`, 2026-12-30, cut from `ops/release-1.0.2`, NOT merged, not in any release)
The player's brief: a collection of shooting sports, each its own mini-game, touch first. In: clays (5), dove, pheasant with a dog, duck, helicopter hogs. Asked for and not started: more kinds that are truly different (quail, turkey), multiplayer (needs a server).
- **`clay_sim.js` (`CLAY`)** is plain numbers with no page and no drawing: flight, shot pattern, every round. `node test/clays.mjs` runs it in seconds. A miss is judged where the shot and the target meet, so lead is real. `grace` in `LEVELS` is the only forgiveness.
- **`clay_land.js`**: `CLUBS` are map regions that are not in `Tv`, so no hunt, save or price sees them. `CLAYKIT` builds houses, machines, guns, targets and broken pieces. Station places come from `node test/clayspots.mjs`, which checks that every target can be seen. Run it again after changing a seed, hills or a target.
- **`clay_play.js` (`ClayRound`)**: one round. It has its own state (`sport`) and its own touch handling; the hunting input stays off.
- **`grounds.js` (`GROUNDS`)**: menu, classes, ladder, goals, weekly meet, record, controls, results. `HG.clayGo(options)` starts a round, `HG.clayHome()` brings the hunting map back. While `HG.club` is set, any page that is not a Sporting Grounds page first goes home.
- **Saved in** `save.sport` (repaired by `okSport`) and `settings.clay`. Older careers load unchanged. The only money it pays is the weekly meet: $300, $180, $100, once a week.
- **Aim help** works on touch only: near the right place the gun moves with the target. It never fires or picks the lead.
- **Tests:** `clays`, `claytouch [w h]` (real touches, saves, memory, a hunt afterwards), `claypractice`, `clayplay <sport>`, `clayhuman` (what a new and a good player would score), `claymenus [w h]`, `claylook <sport>`, `claystations <club>`, `claylive` (frame cost), `claycovers` (retakes the card pictures).
- **Checked on 2026-12-30:** on 844x390, 390x844 and 1180x820, website and app page. A clay round draws 44 to 52 calls and about 335,000 triangles, a field round 33 to 81 and 353,000 to 461,000, a Texas hunt 169 and 539,000. NOT checked: a real phone or iPad, sound by ear, vibration, how the aim feels to a thumb.
- **Walk-throughs (`clay_teach.js`)**: `Coach` runs a list of steps on a real round. The first time a kind is played, `clayGo` runs its lesson first (`save.sport.taught`), then offers the round that was asked for. `LESSONS.clay` covers all five clay sports; dove, pheasant, duck and hogs sit in `field_play.js`. A target that is off screen gets the edge arrow (`goalP`), or a tall screen has no way to find it.
- **Thumbs (`HANDS` in `clay_play.js`)**: `settings.clay.hands` is `right`, `split`, `both` or `left`; `left` and `flip` are worked out from it, never set them. `steer` decides whether the fire button also aims. Asked once before the first walk-through. Hold-to-fire follows the firing finger only (`fires`), before that lifting the aiming thumb stopped the gun.
- **Warm-up**: `o.warm`, a practice round with a bar on top (Controls, I am ready). The real round waits in `after1`.
- **Sold once (`PASS`, `lockedKind`)**: the website owns everything, `packs.js` fills it in for the app, `pretend.js` for `node build.mjs preview`. See `APP_STORE_RELEASE/PURCHASES.md`. **Decide before the website gets this branch:** it would give away there what the app sells.
- **Field sports**: `field_life.js` (birds, five dog breeds, `FieldDog` with allowed state changes only, so a dog never jumps between jobs), `field_play.js` (lands, crops, `FieldRound`, rounds in `FIELDROUND`), `heli.js` (pilot, hogs, cattle). They extend `ClayRound`, so aim, buttons, pause and results are shared. Hidden species are not enumerable, so the field guide and shop never list them.
- **Crops are flat quads.** Built as tubes they cost 900,000 triangles a frame.
- **Tests for these:** `claywarm [w h]`, and `packs <w> <h> 7`.
- **Field tests:** `clayteach [w h] <clay|dove|pheasant|duck|hogs>` (does every lesson step), `fieldlook <sport> [w h] [club] [level] [secs] [breed] [coat]` (`HUMAN=new|good` for a shaky hand), `fieldends` (every ending, practice, left-handed, broken saves), `dogs`, `claycovers` (retakes all nine card pictures). Tests that start a round must set `sport.taught`.
- **Review of 2026-12-31 (all of it on `ops/2026-12-31-sporting-all`):** repaired: a button tapped while the other thumb is down (`tapped` in `clay_play.js`, a phone sends no click for a second finger), the app pauses a round when it leaves the screen (`host.js`), Enter on the results, the dog's nose follows its finds. Test: `claythumbs [w h]`, and `apphost`. Also repaired that day: a second finger's button in the watch steps of a walk-through (`locked1`), and leaving the app while a round loads (`sportAway`). The owner approved two rule changes: the free round of a sport is used with the first shot (`clayShot` in `grounds.js`), and the weekly meet pays only for the week in `save.sport.paid` or a later one, so a clock set back earns nothing (a clock set far ahead and back closes the prize until that week). `okSport` now also repairs `week.kinds`, unknown levels in `best`, goals, `ways` and `medals`. Test: `clayrules`, and `packs` part 7. Left as it is: each career has its own free rounds.
- **Save copy after a slow start (2026-12-31, repaired on `ops/2026-12-31-late-saves`, not in here):** `SAFE.start` waits 8 seconds at most for the career files. If they answer later, `SAFE.on` stays false, so no career file is written for the whole session, without a warning, and the phone is still told `saved`. Shown with a stand-in phone that answers after 9.5 seconds. Probably not why the Mac check of `1f217fb` found no career file on the iPhone: on `ddff97c` the file came on the second visit of the same run of the app, which this fault does not allow. More likely the slow simulator was still loading (not proven). A rejected file read should have the same effect as a slow one (read in the code, not run). `scripts/simulator.sh` starts the app a second time before it calls that a fault.
- **Releasing one of two fingers in a test:** `touchEnd` in the browser protocol takes the points that are let go, not the ones that stay.
- **Lesson:** `waitForFunction` in the tests needs `polling: 100`, because `lib.mjs` stops the frame loop it normally waits on.
## Free hunt after the ranch (branch `ops/2026-12-31-free-hunt`, cut from `ios-release`, NOT merged)
After a visit to the ranch `save.region` stays `ranch`, which is not in `Tv`, so Free hunt and Photo safari threw an error and the buttons did nothing until another map was chosen. In 1.0.0, 1.0.1 and 1.0.2. Both pages now travel to `save.home` first, as `do_board` always did (`home.js`). Test: `ranchfree [w h]`. Any new page that reads `Tv[save.region]` needs the same care.

## Game feel: one look, few words (branch `polish`, 2026-12-25, cut from `9e2fbf5`; on `ios-release` and in TestFlight build 11 since 2026-12-26, NOT merged to `main`)
The player's brief: it should feel like a finished game, not a website. Nothing about hunting, animals, prices or saves changed.
- **`src/theme.css`** comes last and decides the look: one type family (National Park), eight sizes (`--t1` to `--t8`), one corner (`--r`), fixed colors, headers, buttons, panels. Titles and main buttons are capitals by style only, so the words in the code stay normal. Tests that read words use `test/plain.mjs`.
- **`src/polish.js`** loads before `dev.js` or `host.js`: loading and travel screens with tips (they last only as long as the real work), fades, money that counts, reward sounds, the level bar after a hunt.
- **`design.json`** holds what is allowed: fonts, sizes, contrast, word limits, exceptions.
- **`node test/polish.mjs`** is the reusable polish check: every screen at three sizes in about a minute. `--quick` reads only the files, `--fix` corrects what is safe. It fails on what must be fixed and lists matters of taste. It never rewrites missions, animal facts, prices, legal or age texts. `test/tour.mjs` knows how to open every screen; add new screens there.
- **`node test/facts.mjs`** reads the real tables out of the running game into `test/out/facts.json`. **`node vault.mjs facts|check`** uses them for the notes.
- **Fixed on the way:** the Footwear and Accessories shelves were empty and Clothing showed only patterns (`DEPTS` in `store.js` asked for `g_` names, clothes are `gar_`). **The live website and builds 5, 7 and 9 still have that bug.** Also "Found: undefined" in the field guide, "1 months", names running off an upright phone, photo buttons over the compass.
- **Lesson, second time:** `polish.js` first set `boot` on `HG` itself, which skipped the hook in `packs.js`, so a token trade cut short was not finished at the next start. Only `packs` part 3 caught it. Hook the class, and run the purchase tests after every change to start-up.
- **Tests:** `packs` now has parts 1 to 6, because Chrome closes a page after about 20 game starts. `HG_PAGE=<page>` points a test at another built page.
- **Animal labels (branch `ops/2026-12-30-guide-grass`, not merged):** `spread` in `game.js` keeps labels from printing over each other: up, else to the side with a line to its own animal, else only the arrow. `node test/labels.mjs [w h]` checks it, also on an upright phone and from the drone.
- **Field guide and hunt list (branch `ops/2026-12-30-guide-grass`, not merged):** `uNear` in `game.js` clears the grass between the camera and whatever is shown off (field guide, tag card, hunter, ranch animals), never in a hunt. An upright phone stands further back, so check that size too. Locked hunts share the class `lock` with the wardrobe grid, so `theme.css` gives them their own columns back. `node test/guide_look.mjs [w h]` measures both. `rules.mjs` needs map names (`rules.mjs texas bushveld`), without them most of it checks nothing.
- **To do if this ships:** new App Store pictures (`storeshots`), because the look changed.

## The rename (built on branch `tinestead`, also on `ios-release` since 2026-12-24, both pushed, NOT merged into `main`)
- Name: `dev/shell_head.html`, `dev/shell_tail.html`, `home.js`, `notices.js`, `manifest.webmanifest`, `privacy.html`, `app/app.json`. The App Store name with search words is `storeName` there.
- Logo: `node art/icon.mjs` in `app/` draws the icons and writes the small mark into `shell_tail.html` between the `mark` notes. Copy the pictures into `Assets.xcassets` after a change. `node art/brand.mjs <folder>` makes the logo files.
- Kept on purpose: the browser database label `hunting-grounds` (backup copies live there), `hg_save_*`, the old developer code next to the new one, the repository and the web address.
- Check: `node test/rename.mjs [old commit]` updates a real career from an old version to this one, then tries backup, offline play and both codes.

`main` is the live game. Africa stage 1 went live on 2026-12-22, the wetlands, Wilderness stages 1 to 3 with the 2.0 brief, the wildlife stage, and the seasons, camping, mud and events stage on 2026-12-23, and My Ranch 2.0 with the new shop items on 2026-12-24 (`475decf`), with the ranch fixes (`3620cc2`), the hunting update (`b775c38`) and the ranch update (`686396c`) the same day. `8f4e9cc` added only `privacy.html`; the live game itself is still `686396c`. Do not merge new work until the player says so. After a merge, run `live.mjs`, `live2.mjs`, `live3.mjs`, `live4.mjs`, `live5.mjs`, `live6.mjs`, `live7.mjs`, `live8.mjs` and `live9.mjs` (`live7` and `live9` start from `test/out/keep_save.json`, made by `node test/keep.mjs make <old page>`).

## The iPhone and iPad app (branch `ios-release`, 2026-12-24, NOT merged; compiles, and starts on a simulated iPhone and iPad)
Cut from `wilderness` after living maps. The player's brief asks for an App Store release they test through TestFlight and approve first. Nothing goes public without their word. All release documents are in `APP_STORE_RELEASE/`; three of them (`PROJECT_AUDIT.md`, `IP_AND_LICENSING_AUDIT.md`, `LEGAL_CLEARANCE_REPORT.md`) are private and must stay out of this public repository.
- **Three builds** from `dev/`: `node build.mjs` (website), `node build.mjs app` (`app/www/index.html`), `node build.mjs apptest` (`test/out/app.html`, keeps `window.HG` for tests). `__APP__` is true in the last two. The app build uses `host.js` in place of `dev.js` and stops if any trace of developer mode, the practice store, gold prices or the web install parts is left.
- **New files for both versions:** `safe.js` (a second copy of every career, repair, earlier copies, going back to a hunt that was cut short), `phone.js` (`PACE`: frame pacing, battery saver, sharpness that comes back; the About screen), `notices.js` (version and licenses).
- **App only:** `host.js` talks to the Swift side (`GameHost.swift`, `CareerFiles.swift`): files, share sheet, vibration, heat, low power, sleep.
- **Real purchases, app only (2026-12-24, asked for by the player):** `packs.js` (the page "Tokens and looks"), `Purchases.swift`, `Wallet.swift`. Four packs of looks and three sizes of tokens; one token = $100 of game money. The fourth, `fallcamp` (2026-12-25), holds the seven looks of the practice store, which `host.js` also sells for game money: `EARNOF` instead of `PACKOF`, and `save.given` lists what the pack gave, so a refund never takes what was earned. Paid tokens never use `save.gold`, which is the website's free practice money. A trade is written into the career as `save.owe` before the tokens are taken, and `packSettle` finishes it at the next start. What to enter at Apple is in `APP_STORE_RELEASE/PURCHASES.md`. Pictures for the reviewer: `node test/packshots.mjs`.
- **App project:** `app/` (Capacitor 8.7.2, Xcode 26 or newer. Version 9 needs Xcode 27; its rotation helper in `AppDelegate.swift` is gone on purpose). Name, version, bundle ID (`io.github.ebkuniyuki.outdoors`, registered at Apple) and links are in `app/app.json` only. `.github/workflows/ios.yml` builds on a rented Mac at GitHub when `ios-release` is pushed.
- **Names:** real gunmaker, carmaker and hunting group names are gone. Old ammunition carries over.
- **Tests:** `safe saves|hunt|pace`, `apphost [w h]` (the app page with a stand-in phone), `packs [w h] [1|2|3|4|5]` (purchases with a stand-in App Store; 3 is the tokens, 4 and 6 the age group, 5 the Fall Camp pack), `touchsize` (every button on four screens), `storeshots <iphone|ipad> scene:try,… [small|try]` (store pictures; take several and pick by eye).
- **Random buttons (branch `ops/2026-12-30-random-buttons`, 2026-12-30):** `monkey [first seed] [seeds] [steps] [w h]` presses random buttons, plays random hunts and restarts the game, and reports when a screen, a number or the career breaks. It found that the starter clothes did not open from My locker or an outfit, because `state` in `store.js` looked only in `ay` and starter clothes are only in `GARB`: always read `ay[k] || GARB[k]`. Take a fault it reports to a player's way of playing before fixing it.
- **Run the regular tests on the app version too:** put `HG_PAGE=test/out/app.html` in front (after `node build.mjs apptest`). The app has files the website does not have, and on 2026-12-26 two names used twice (`ageOf`, `packGun`) turned out to have broken the ranch and the gear check in the app only, in builds 5 to 11. `test/names.mjs` now checks both versions at every build. `store buy`, `dev`, `app` and `shop` test website-only parts.
- **`overlap [w h]`** measures whether the panels on screen run into each other, in every display layout.
- **Mission bots:** `guide <mission> 1 1` (Africa), `wetbot <missions> [runs]` (wetlands, or `REG=texas` / `REG=colorado`), and `hardbot <missions> [runs]` for what `wetbot` cannot do: bows, the long shot, four kinds in one trip. `la_ducks` runs out of time for the bot about one time in four, in the live version too (16 of 22 in both). `de_album` is slow for it in both versions too (about one in five inside 15 minutes). On this branch every one of the 72 missions was finished at least once.
- **Play it on an iPad or phone over Wi-Fi:** `node ipad.mjs` serves only the game and writes speed and errors to `test/out/ipad.log`.
- **Cloud builds:** `d12bf23` and `8cf9977` never ran, because GitHub had no `xcode-27` Mac free. `7e76340` compiled and passed the simulator checks on `macos-26-intel`, about 25 minutes in all; `macos-26` and `macos-15` were never free, so GitHub marks that run as failed. Both jobs now ask for `macos-26-intel`. `2069e89`, with the name Tinestead, passed everything there in 25 minutes (run 51709517842). If that dries up, change the label. Pictures and the build log need a GitHub sign-in to download.
- **TestFlight:** tag `testflight-1` (`fe079d8`) was signed and sent as 1.0.0 (5) by `app/scripts/testflight.sh` (run 51715472880, five minutes). Tag `testflight-2` (`9903260`) sent 1.0.0 (7) with the age check (run 51735084884). Tag `testflight-3` (`9e2fbf5`) sent 1.0.0 (9) with the Fall Camp pack on 2026-12-25, and the simulator check of the same version passed (run 51879233571). Tag `testflight-4` (`b596f98`) sent 1.0.0 (11) with the new look on 2026-12-26 (run 51908493821), and the simulator check of the same version passed (run 51908490373). For the next one push `testflight-5`, only with the player's word. The build number is the run number of the workflow.
- **Age check, app only (2026-12-24, asked for by the player):** `AgeCheck.swift` passes on what iOS says, and `ageGroup` in `packs.js` decides: under 13 cannot buy, everyone but known adults sees a line about asking a parent. Never store the answer. No age range means "ask a parent", not "closed", so a reviewer or a player without signal can still buy. The app ID needs the Declared Age Range capability (switched on 2026-12-24), and `testflight.sh` signs the archive ad hoc first because an unsigned archive loses its rights at export. Rules and open legal questions: `PRIVACY_AND_COMPLIANCE.md`.
- **App Store Connect (2026-12-24):** the six purchases are drafts, and since 2026-12-25 the Fall Camp pack too, see `PURCHASES.md`.
- **Not checked:** a real device, a real purchase, most of the Swift code. See `APP_STORE_RELEASE/TESTING_REPORT.md`.
- **Lessons:** hook `Object.getPrototypeOf(HG)`, never `HG` itself, or developer mode's own hooks stop working. "exit 0" from a mission bot only means no crash; read the outcome line.

## Living maps: herds that remember, seasonal movement, the herd report (built on `wilderness`, 2026-12-24, NOT merged)
Third of the four stages. One new file, `living.js`, after `reviews.js` and before `dev.js`.
- **Numbers:** `save.land.m[map][species] = [numbers, old males, taken this year, numbers a hunt ago]`, where 1 is a normal map. `landStep` runs once after every real hunt: herds close a share of the gap to their room (`GROW`, `LAND0`, `ROOMY`), hunters follow their prey and prey do better with fewer hunters (`EATS`). `landTook` runs on a harvest. Read numbers with `landN(save, map, species)`; `landShare` is what `populate` and restocking use. The year turns with the hunts, as in `season.js`.
- **Moving:** `MOVES` changes how many are about by season. `ROADS` (savanna wildebeest and zebra, Colorado elk, Berg eland, Delta zebra) sometimes send long lines across the map; the hunt map draws the road dashed.
- **What the player sees:** a Herds tab under Career, a line on the map cards, hunt board, end of hunt and field guide, herd orders (`JOBS.herd`, `JOBS.count`) that pay for taking from a crowded herd or counting a thin one, and "Release from your ranch" (`do_setfree`).
- **Changed elsewhere:** the restock threshold in `game.js` is multiplied by `landShare`, and `prey` in `career.js` skips kinds that are thin on that map. Protected animals are counted, never offered.
- **Developer mode:** Animals page has Very thin, Normal, Crowded and "Always show the road".
- **Tests:** `living rules` (numbers over years, repair), `living play` (herds placed to match, orders, report, release), `living road`, `living screens [w h]`, `road <map>` (pictures).
- **Checked on 2026-12-24:** 128 runs, no page errors. A thin, normal and crowded map placed 4, 14 and 20 whitetail. Bots finished 22 of 22 African missions (`lu_two` ran out of time once, then passed twice) and 6 of 6 in the wetlands (geese needed a second go, as before). Texas and Colorado missions were not replayed. Frame time equals the live build (savanna 12.3 against 11.7 ms over two runs each, Colorado 8.7 against 9.0). Not checked: a real phone, and how recovery feels over weeks of play.
- **Lessons:** herds use `q.species`, not `q.sp`. `this.freed` belongs to `mud.js`.

## The ranch update: families, breeding, shows, reviews (LIVE since 2026-12-24, `686396c`)
Second of the four stages. Three new files after `scout.js` and before `dev.js`.
- **`family.js`:** `bloodOf(a)` and `frameOf(a)` turn genes into numbers where 100 is an average wild animal, so every kind can be compared (ratings cannot: `node test/genes.mjs` prints them all). Animals that leave stay in `R.fam` while a living animal has them within three generations, or if they won a ribbon. Every way an animal can leave is wrapped (`ranchTick`, `guestPay`, `ranchLose`, `sellMany`); a new way must call `famLost(R, list, why)`. Names are `a.nm`, and every screen writes an animal with `aniName(a, lowercase)`. A chosen mate is `a.mate` (id, or -1 for "do not breed"); `a.ma` marks one picked by the game, which it may change again. `kinOf(a, b)` is the one test for close family. `AIMS` are the goals, three steps each, paid once per ranch (`R.bred`); a hired wildlife manager pairs new females by themselves for `R.aim`.
- **`shows.js`:** two shows a ranch year (`SHOWS`, day 105 and day 320), open for six weeks as `R.show`; skipping time stops there (`R.halt`). `CLASSES` say who can enter and how the judge weighs head, body, condition and coat (`judgeParts`, 50 is ordinary). First or second place opens the next level for that class (`save.showUp`). Ribbons are `[place, level, class, show, year]` on the animal (`a.rb`, worth more at sale) and in `save.ribbons` for the board in the trophy room. A screen that shows a 3D animal must be named `animal`, or `show()` removes the animal.
- **`reviews.js`:** `CHECKS` look at the real ranch and give what a guest would write and which page fixes it. `writeReview` runs after each real hunt when guests paid. Guests who complained come back when it is fixed. `reviewPay(R)` is part of `guestMul(R)` in `stead.js` (0.9 to 1.2), and the Guests tab shows pay with everything counted.
- **Changed:** young vary more around their parents (0.075, was 0.055), so choosing mates matters: over six ranch years a planned herd went from about 101 to 114, one left alone from 101 to 104.
- **Tests:** `family [w h]` (every new screen), `named` (out on the ranch), `guests` (what good and bad ranches get), `breed [years] [species] [property] [goals]` (years in seconds; `FRESH=1` buys a good male every other year), `genes`, `bigherd` and `office tap` cover the two new tabs.
- **Checked on 2026-12-24:** the 80 regular checks and the new ones (two of the 80 failed at first from a name clash with the sound guide, `this.nameT`, and pass now). Bots finished 22 of 22 African missions and 6 of 6 in the wetlands (the mixed bag mission is `la_strap`). Texas and Colorado missions were not replayed. Frame time equals the live build (ranch 2.0 against 1.9 ms, savanna hunt 11.4 against 11.3 ms). Not checked: a real phone, and whether prizes and pay feel right over many hours.
- **Lessons:** the hunt object is shared by every file, so search for a field name before adding one to it. A test that turns the player must set `p.cam.yaw`, not only `p.view.yaw`.

## The hunting update: blood, sounds, map, finds (LIVE since 2026-12-24, `b775c38`)
First of four stages the player picked from a list of ideas (the others, not approved yet: ranch breeding and shows; maps that remember what you took; trips of several days). Four new files after `ammo.js` and before `dev.js`.
- **`trail.js`, blood:** `BLOOD` holds the four kinds (vital, body, gut, leg): look, meaning, advice, color, spacing. `worstHit(a)` picks the kind from `a.hitZones`; zone names are head, neck, vital, body, gut, leg, and any other name gives the animal a NaN position. `Sv.left(mark)` is how much a mark shows: `tracks.wet` adds up rain, and blood is gone after about 5 minutes of steady rain, 3 in a storm. A hurt animal picks a real place to go (`a.heads`: water, cover, bed). Following a trail of 60 yards or more pays XP and reputation, never money. Themba can always see blood, so rain cannot break a mission.
- **`listen.js`, sounds:** `EARS` is one row per animal sound. The hunt's `onVoice` goes to `hears()`; an unknown sound within its range shows the ear button (key L), a known one gets a message and a ring on the map. Gaps between messages: 38 s for any sound, 150 s for the same one, 80 s between questions. Gobbles and bugles teach themselves (`free`). Saved in `save.ears` and `save.earMaps`.
- **`finds.js`, old pages and keepsakes:** `FINDS` has one story per map, three pages near named places and one keepsake. The last page gives a distance and a direction between two named places, and the keepsake is really there (`node test/finds.mjs places <maps>` measures it). Never move a landmark without running that. Saved in `save.finds`. Keepsakes stand on a shelf by the window in the trophy room.
- **`scout.js`, hunt map:** seven kinds of GPS pins (`PINS`, twelve per map), layers you can switch off (`save.mapOff`, ask `mapShows(h, key)` in any map drawing), animals tagged on this map (journal entries now carry `x`, `z`, `rk`), tapping near a marker snaps to it and names the waypoint (`waypoint.n`).
- **Fixed on the way:** blood marks used to point in a random direction; "Last sign" in the tracking panel never showed anything.
- **Tests:** `trail zones|rain|kinds|pay`, `follow <zone> <weather> <runs>` (walks a trail using only marks a person could see), `listen play|maps`, `hear <maps>` (how often each sound plays), `hcost <maps>` (frame time inside a hunt, set `HG_PAGE` for an older build), `finds places|play|screens`, `scout [w h]`, `keys1 [w h]` (real key and taps, pause menu, records). `names.mjs` now stops with a message instead of hanging when a quote inside a pattern confuses it.

## My Ranch 2.0, ammunition, bows, stocks, GPS (built on `wilderness`, live 2026-12-24 at 475decf)
**Ranch fixes after that merge (live 2026-12-24 at 3620cc2):** the office, herd and work pages failed to open once six or more animals were old or expecting, or six jobs or suggestions were waiting (`many2` returns a number above five and `capOf` crashed on it); the hand sat in the truck forever while you stood where you arrive (29 of 70 property and layout pairs), and on a new ranch jobs never counted as done, so they were repeated and charged again (`R.day` is 0 until the first two weeks pass: test with `!= null`, never for truth, on any stored day). `LandNav.path(..., close)` goes as near as it can when nothing leads there. Checks: `bigherd.mjs`, `setoff.mjs`, `inway.mjs`, `day0.mjs`; `local7.mjs` runs a live check on the local build over http. Lesson: test a ranch on day 0, with big herds, and with the player standing still, not only after a few ticks.

Six new files after `events.js` and before `dev.js`: `acreage.js`, `stead.js`, `exotics.js`, `hand.js`, `office.js`, `ammo.js` (order in `build.py`; `exotics` must come before `hand`).
- **`acreage.js`, land and building:** ten properties (`PLOTS`), the inspection page, walking land before buying (`HG.walkLand`), seven `LAYOUTS` that are ordinary items once placed, all new `BUILDS` and their models, moving and removing, inner fences and gates, clearing brush (`R.cut`).
- **`stead.js`, how a ranch runs:** `ranchTick` moves two weeks at a time. Wear, feed levels, wages, taxes, the monthly book (`earn`, `BOOKS`), `ROLES` (staff), `CHORE` (jobs), advice (`advise`, `R.tips`), rating (`rateRanch`), goals (`MARKS`), trail camera pulls (`camPull`, only animals that exist), time away (`awayCatch`, two protected periods at most, nothing bad can happen) and save repair (`okLand`).
- **`hand.js`, people you see:** the ranch hand and staff walk, drive, work and come to find you. Routes go through gates and over bridges.
- **`office.js`, screens:** nine tabs (`RTABS`), ranch map, talk screen, guests. `GUESTS.guided` needs a lodge, a hired guide and two spare older males. Males marked to keep (`a.k`) are never taken.
- **`exotics.js`:** fallow, aoudad, nilgai, longhorn cattle. `STOCK` has `roam` (chance to leave through a low fence) and `dry`.
- **`ammo.js`:** `LOADS` (special rounds, kept in `save.rounds` by caliber, chosen per gun in `save.loadOf`), `STOCKS` (`save.stocks`), three bows, GPS (`save.pins`, `hunt.path`, `hunt.hitPin`). Plain ammunition stays free, so nobody can get stuck. `packGun(save, id)` gives the gun as it would really shoot.
- **Money rules:** one wallet, never below zero, unpaid staff take two weeks off, guests pay only after a real hunt.
- **Tests:** `land2 shop|walk`, `crew`, `talk`, `gates`, `cross`, `plan`, `yard`, `office shots|tap`, `exo <species>`, `stock <plot> <layout> <species>`, `graze <layout> <plots>`, `guided`, `phone [w h]` (every ranch screen, looks for anything too wide), `faces`, `night <layout> <types>`, `ammo use|bows|shots`, `keep make <old page>|open|broken|away` (a ranch from the older version, damaged ranches, time away). Speed: `rcost <plot>:<layout>`, `views <plot> <layout>` (draw time per building, two rounds), `spike <plot> <layout>` (profile of slow frames). `bog <region>` counts how often mud traps a vehicle.
- **Checked on 2026-12-24:** 73 scripts pass (the 51 regular ones and 22 new). Bots finished 22 of 22 African missions, 7 of 8 Texas and Colorado ones, and 6 of 7 in the wetlands. The turkey mission (2 of 6, same as the older version) and the wood duck mission are the ones bots struggle with. A walking bot finished 6 of 8 hunts, against 3 of 8 on the older version. Frame time equals the older version on Texas and the wetlands; a finished ranch costs the same as bare land.
- **Buying land in tests:** `do_layouts(plot, layout, '1')`, then `do_laybuy()` twice. The old `do_land` twice now opens the layout page.
- **Not checked:** a real phone, sounds by ear, and whether prices and wages feel right over many hours.

## Weather, seasons, camping, vehicles, events (built on `wilderness`, live 2026-12-23 at a0ddb41)
Four new files after `wild.js` and before `dev.js`: `season.js`, `camp.js`, `mud.js`, `events.js`.
- **The year:** eight parts, one per real hunt (`stats.hunts % 8`); the ranch uses its own date. `SEA_N` for the northern maps, `SEA_A` for Africa. `seaSet(world, p)` recolours grass, leaves and hills through shared shader values (`SEAU` in look.js), repaints leaf textures in place, thins bare trees so they hide less, and lays snow in Colorado and the Drakensberg. `HG.seaPick` forces a season (free hunt, photo safari, developer panel, tests).
- **Animals and seasons:** velvet antlers in late spring and summer (`g.velvet`, +12% pay), winter coats, young in spring, rut movement and calling, more waterfowl in fall.
- **Weather:** `skyOdds` sets how likely each sky is for the map, season and hour. `nextSky` picks what follows. New: morning mist, light rain, snow. Mist burns off by about 9:30. Fronts turn the wind.
- **Camping:** `campsOf(world)` places three named sites per map from the terrain seed (water, high ground, shade), each with its own benefit. `P.pitch`, `P.campUntil(hour)`, `P.cook`. Supplies are one number per kind in `save.larder` with one carry limit. `campFeel` adds food, coffee, cold nights to `comfort()` in kit.js. The headlamp light doubles as the fire's light.
- **Mud:** `w.wet` (0 to 1) rises with rain and dries with sun. `mudPattern` is the same formula in JS and in the ground shader, so mud is where it looks muddy. `softAt` gives softness, `SideBySide.drive` is wrapped for drag, sliding and getting stuck. Stuck is always escapable: rock it (about 3 s), hold the gas (about 12 s), or winch.
- **Events:** `FESTS` has six events on real dates. `HG.festPick` forces one. Goals are ordinary jobs (`save.fest.jobs`, tagged) that `liveJobs` includes. Rewards are camo patterns that cannot be bought. `seaGoal` gives each hunt one small goal for its season.
- **Save fields added:** `larder`, `nights`, `cooked`, `fest`, `seaTold`, `tipBog`, `ro.velvet`. All repaired in `py()`.
- **Tests:** `season.mjs look|sky|coat <region>` (pictures), `rules.mjs <regions>` (weather odds, temperatures, velvet, screens), `camp.mjs sites all|use <region>|shop|cold`, `mud.mjs drive|stuck|look <region>|garage|start <regions>`, `fest.mjs dates|camp <event:region>|goals <region>|screens`.  `last.mjs [w h]` pictures the screens this stage changed. `cost.mjs` takes WX, SEA and HR settings to time a given weather, season and hour.

## Wildlife behaviour (built on `wilderness`, live 2026-12-23 at 6966610)
New file `wild.js`, before `dev.js`. It wraps `w2` (herd) and `C2` (animal) from game.js.
- **Places:** `groundOf(T)` samples the land once, `sitesOf(T, species)` picks bedding and feeding sites from it. Both come from the map seed, so they are the same on every hunt. `herd.home()` settles a herd on one or two beds and three feeding grounds near where it was placed.
- **The day:** `moodOf(species, region, hour, weather, secondsSinceRain)` against `REST_AT` decides resting or feeding. `herd.thirst` and `drinkTime()` decide drinking (morning and late afternoon). The field guide reads the same functions, so its hours are always true. Swimmers (`S.swim`) keep their own `wetPlan`.
- **Weather:** storms send most to cover, the 280 seconds after rain bring them out, heat rests them and cold keeps them up.
- **Alarm:** `flee` is wrapped. One run is shared by the herd (`herd.run`), other kinds nearby run or look up (`alarm`, one step only, never a chain), and the herd meets again at the end of the run and stands guard (`herd.guard`). `herd.scare` keeps them away from that spot for 8 minutes. These secondary runs use the reason `herd`, so they never count as spooked by the player.
- **Trucks:** in Africa a slow truck past 42 m cannot push an animal over the edge. On the ranch, driving alarms them 40% less.
- **Known animals age:** half a year for every four real hunts (`growUp`), through `ro.grow` in `l4()`. Past `lifeOf(species)` they can disappear into `save.gone`. They come back near where they were last seen.
- **Learned places:** `save.spots[region]` = `[species, rest|feed|drink, x, z]`, from watching one for 3 seconds or reading a bed or droppings. Shown on the hunt map.
- **Fixed an old bug:** animals circled among trees and swung back and forth beside water. `C2.steer` now goes round the nearest thing really in the way, `C2.skirt` follows the shore, and an animal that still gets nowhere pushes through or settles where it is. Measured with `wild.mjs spin`: about 65 full turns per animal in 15 minutes before, 3 to 7 now.
- **At the sticks:** resting herds lie down for long stretches, so after about 11 seconds Riaan whistles and the herd stands up (`getUp`). After 24 seconds without a clear shot the party tries another side (`shiftSpot`).
- **Save fields added:** `spots`, `gone`, and `h`, `met`, `ro.grow` inside `regulars`. All repaired in `py()`.
- **Tests:** `wild.mjs day|alarm|weather|spin|ranch <region>`, `wild.mjs stalk <region> <species>` (how close a careful stalk gets), `wild2.mjs field|age [w h touch]`, `wild3.mjs <region>` (pictures), `wild4.mjs` (whistle and change of spot). `HG.gene` and `HG.fix` are there for tests.

## Stage 3 and Hunting Grounds 2.0 (built on `wilderness`, live 2026-12-23 at 0ce9725)
Read `AUDIT.md` for what exists and what is missing, `APP_PLAN.md` for the app route, `ROADMAP.md` for what is next.
New files, in load order after `career.js`:
- `safari_beasts.js`, `safari_lands.js`, `safari_life.js`: 20 African animals, five maps (`savanna`, `berg`, `miombo`, `delta`, `luangwa`), 33 missions, the map picker (`MAPS`), trip fees (`save.africa.trips`), predators that hunt, vultures and egrets.
- `store.js`: departments (`DEPTS`), product page (`do_item`), compare, locker, `BUNDLES`, weekly sale, seasons, daily box, and the test store (`gold`, `GOLDPACKS`). Nothing talks to a payment service.
- `kit.js`: ready outfits (`OUTFITS`), saved outfits, ready loadouts (`PLANS`), saved loadouts, warmth, the preparation screen and its warnings.
- `home.js`: home screen, free hunt setup (`save.free`), photo safari and album.
- `hud.js`: five display layouts and the editor. Kept in settings, so it belongs to the device, not the career.
- `lodge.js`: the trophy room. It has its own scene; the frame loop in game.js returns early while it is open.
- `fx.js`: water rings, spray, prints, breath, wheel springs, reload motion, camera glides. World gets `fx2`.
- `app.js`: install button, full screen, save files, new-version notice.
- `dev.js` must stay last. It plays in its own slot (`hg_save_dev`), so real careers are never written. Files that add things to unlock push a function with `(DEVUNLOCK ||= []).push(fn)`. The code is `DEV_CODE`, and can be changed on the Player page of the panel.

**Save fields added:** `gold`, `finish`, `extra`, `daily`, `outfits`, `loads`, `recent`, `last`, `free`, `wishes`, `lodge`, `africa.trips`. Journal entries also keep weather and hour. All repaired in `py()`, so old saves load as they are.

**Name clashes:** two files that declare the same name overwrite each other silently. This once broke three.js's shader counter, and rain was invisible for two stages. `build.mjs` now runs `test/names.mjs` and stops with a message.

**Tests** (four at a time is fine): `beasts`, `lands <map>`, `life ui|start|live <map>`, `dev ui|play|spawn|safe`, `store looks|buy|field`, `kit looks|use`, `home looks|use|regions`, `hud`, `lodge looks|use`, `fx`, `app` (runs a small web server: offline, install, save file, update), `light <map>` (eight hours and weathers), `names`. Most take `w h touch`, for example `390 844 1`. Set `HG_PAGE` to test an older `index.html`.
Test careers need `africa: { paid: true, trips: { savanna: 1, ... } }`, or the African maps quietly fall back to Texas.

## Wilderness Expansion, stage 2 (built on `wilderness`, live 2026-12-23 at 8a2ae05)
New file `career.js`, loaded last. Screen: `do_work(tab)` with jobs, rank, study, photo, place.
- **Contracts:** `JOBS` holds the kinds. Everything moves through `workEvent(hunt, event, data, animal)`. Nothing counts on the player's own ranch.
- **Rotation:** `jobsOf(save)` refills by local date. It is called from menus and at hunt start, never mid-hunt.
- **Client job:** `T2.client` is a hidden (non-enumerable) mission rebuilt by `setClient`. Its reward never uses the repeat penalty.
- **Dart rifle:** `ry.dart` has `dart: true`; `land()` returns before any damage. Tagged animals are `regulars` with `collar`, and are kept first in that list.
- **Money limits:** each photo subject sells once a hunt, and each repeat sale of a kind pays 35% less until hunts pass. Study lines pay once.
- Drinking is now decided in `wild.js`.
- **Save fields added:** `rank`, `jobs`, `field`, `photoSales`, `photoRep`, `darts`, `places`. All repaired in `py()`.
- **Tests:** `career.mjs screens|field|client|gen [p]`, `career2.mjs rules|new|broken|seen:<region>`.

## Wilderness Expansion, stage 1 (built on `wilderness`, live 2026-12-23 at fd46a3b)
Read `ROADMAP.md` for what is built and what is next. New files, loaded after the wetlands in this order: `drone.js`, `outfit.js`, `estate.js`.
- **Overrides:** these files wrap existing methods (`equip`, `update`, `end`, `populate`, `ranch_office`...). Keep the call to the original. `ranchRegion`, `buyLand`, `ranchTick`, `upkeep`, `mapSide` and `mapExtra` are reassigned, so they must stay `var`/`let`, not `function`.
- **Save fields added:** `regulars`, `wear`, `garage`, `cams`, `lands`, and `guests` inside a ranch. `py()` in game.js repairs all of them. Old items `camo1`, `camo2`, `boots` and `pack` count as owned clothing pieces.
- **Money rule:** guests pay only after a real hunt, never when skipping time.
- **Tests:** `drone.mjs w h touch region tag`, `tap.mjs`, `outfit.mjs w h touch tag`, `fig.mjs [p]`, `estate.mjs all|look:<plot> [p]`, `mix.mjs` (damaged saves, guides following a mark).

## What the player chose
- Work in stages, each finished and playable. Never trade smoothness for looks. Keep every existing map, mission, vehicle, save and the ranch.
- Stage 1: graphics upgrade for all maps, plus the **southern bushveld**.
- It must feel like a real guided safari: technical, on foot, led by a professional hunter. Not sitting in blinds. Mission based first.
- Bigger rifles needed for bigger animals.
- Unlocks at level 6 with a one-time $7,500 trip.
- No combo scoring (the spec mentioned one; the game never had it).
- African wild dog and black rhino: find and photograph. Shooting one costs reputation and gives an "Unethical hunter" status, but the mount still goes in the trophy room.
- Later stages: 2 = safari lodge and trophy room, savanna, Kalahari. 3 = dangerous game and predators. 4 = riverlands, highlands, birds, small game, concessions, collections. Build guinea fowl once (the spec lists it twice).

## Built and seen working (screenshots, no page errors)
- `src/safari_animals.js`: `quad()` makes a body from real proportions. 13 species with own bodies, horns, coats, scoring, behaviour numbers: impala, kudu, nyala, sable, gnu (wildebeest), zebra, waterbuck, eland, warthog, duiker, buffalo, rhino, painted (wild dog). Fine coat patterns are drawn in the shader (`COATS`).
- `src/safari_land.js`: trees, termite mounds, baobabs, koppies, safari camp, and `Tv.bushveld` (dry riverbed, three pans, roads).
- `src/look.js` plus edits in `src/game.js` and one in `src/vendor.js` (fog): new water, sun glow in haze, backlit leaves and grass, ground relief, dust, motes, fireflies, hit puffs, terrain in chunks (about 120,000 fewer triangles in view), animal turn lean, drinking pose, kneeling warthogs, body shape by age.
- Trophy ranks renamed Bronze, Silver, Gold, Diamond, Legendary (`o4`).

- `src/safari.js`: trip card and one-time payment (`save.africa.paid`), shooting sticks stance, `Companion` (a walking person) and `SafariGuide` (Themba and Riaan). Guide steps: start, find, read, follow, stalk, shoot, settle, blood, rest.
- `src/safari_field.js`: .375, .416 and .470 double, 1-6x scope, big-bore silencer, `heavyHit` (uses `minPower`), charges, camera and `photo` goals, protected animals, African sounds, young animals, the 12 missions (`sf_*`, opened in turn with `after`), the open truck and the field guide.
- Every safari herd has a male, and a mission always has an animal that can finish it (`fitting`, and the `restock` wrapper).

## Southern Wetlands
- `src/wetlands_land.js`: bodies and coats (alligator, mallard, wood duck, goose), cypress, reeds, palmetto, lilies, duck blind, dock, shack, `MARSH` (land shape, plants, water lists) and `Tv.wetlands`. `flood` on a region means one shared water surface at that height.
- `src/wetlands.js`: species, scoring, leg bands, flight and swimming (`wetPlan`, `escape`, `flockIn`, `wetStep`), Marsh autoloader, duck, goose and hatchling calls, sounds, 9 missions (`la_*`), shells topped up at camp and in duck blinds.
- A mission's `calls` list lends calls. Safari's "always winnable" herd check now covers flooded maps too.
- Tests: `wet.mjs looks|places|acts|screens`, `wetbot.mjs la_ducks 2` (bot, teleports between spots), `wade.mjs` (walks to birds in deep water), `pattern.mjs` (how often a shot takes a bird), `cost.mjs` (frame cost per map), `leak.mjs`.
- Frame cost in the same run: Texas about 10.5 ms, wetlands about 12.3 ms. Trees cost the most.
- The bot finished all 9 missions; Mixed strap only 1 time in 4, because it never leaves the open-water blinds to look for wood ducks.

## Africa fixes (branch `africa-fixes`, 2026-12-23)
The player said the African hunt felt very buggy. The old bot aimed and pressed buttons perfectly, so it missed what a person meets. `feel.mjs mission walk|run|wander` plays like a person and logs stalls, jumps and cut-off lines; `feelall.sh` runs several; `jitter.mjs` measures how steady the guides are; `nospot.mjs` denies them a shooting spot. Use these for any guide change.
- Fixed: waiting forever at the tracks, standing still when no shooting spot was good enough, leading an upright player into view, guides walking through the player, Riaan circling as the camera turned, "Read sign" buttons for other animals, lines cut off early, repeated messages about other herds.
- Guided hunts are easier to hide in: animals smell the party at 0.5 (was 0.72) and see it at 0.82 of normal range.

## Checked (simulated phone, Chrome on a PC)
- A bot plays guided hunts and all 12 missions: `node test/guide.mjs sf_kudu 3 x`. A run has a time limit, so now and then one ends without a shot.
- Heart and lung hit on a buffalo: about 3 to 4 seconds with the big rifles, 12 to 19 with the .308.
- Old saves, unpaid saves left in the bushveld, new games, all older missions, the ranch, offline load, phone screens both ways up.
- Frame cost at medium: Texas 8.6 ms, Colorado 8.6 ms, bushveld 9.3 ms.

## Not checked
- A real phone: speed, heat, touch feel and sound.
- How hard it is for a person. The bot aims perfectly.

## Ideas left for later
- Other herds still wind the party fairly often. It costs nothing but Riaan mentions it.
- Later stages 2 to 4 above.

## Build and test
- `cd dev && npm i esbuild playwright-core`, then `node build.mjs` (or `python3 build.py`). Both write `../index.html` and `../sw.js`. The list of addon files lives in `build.py`.
- New `var` names in addon files can silently replace short names in the compiled code. Run `node test/coll.mjs src/yourfile.js` after adding any.
- Node tests use the installed Chrome and write pictures to `test/out/` (not committed): `guide.mjs` (bot), `field.mjs` (rifles, charges, camera, protected animals), `screens.mjs`, `shop.mjs`, `more.mjs` (ranch, offline, sounds), `old.mjs` (older maps and saves), `view.mjs` (map pictures and frame time), `sheet.mjs` (joins pictures).
- The older Python scripts still work where Python is installed.
