# Testing report

24 December 2026, on a Windows PC with Chrome. **No real iPhone or iPad was used.** Chrome is not Safari, so an iPhone can still behave differently. The app was also compiled and started once on a Mac at GitHub: see "On a simulated iPhone and iPad".

## The new look, 25 December 2026 (first in build 11)
Same PC, same Chrome, no real phone. Compared with build 9 wherever results are partly random.
| What | Result |
|---|---|
| All 52 regular test scripts, on both versions | No new errors |
| All 72 missions, played by bots | 71 finished. "Island hoppers" was not finished in 7 tries, nor in 4 tries on build 9 |
| "Ghost Buck", which looked worse at first | 32 tries on each: 3 finished on the new version, 4 on build 9. No difference |
| "Longbeard" | 2 of 6 on each |
| Careers, cut-short hunts, steady frames | 17, 6 and 10 checks passed |
| The app's page with a stand-in for the phone | 24 checks passed |
| Purchases and age check with a stand-in for the App Store | 145 checks passed |
| Speed, three maps, twice each, taking turns | 6 to 8 ms a frame in both, with one slower reading on each (10.1 new, 8.4 build 9) |
| Memory over ten hunts | Steady at 18 to 20 MB of script memory |
| Polish check, every screen at three sizes | 0 to fix, 21 matters of taste |

**Found and fixed on the way**
| What | Cause | Was it released? |
|---|---|---|
| Footwear and accessories missing from the shop, clothing showed only patterns | The shelves looked for the wrong names | **Yes: on the live website and in builds 5, 7 and 9** |
| A token trade cut short was not finished at the next start | The new loading screen replaced a start-up step of the purchases | No. The purchase test caught it the same day |

## Passed
| What | Result |
|---|---|
| Full replay of the game: maps, hunting, tracking, photos, vehicles, drone, camping, ranch building, buying and breeding animals, staff, trophy room, career, shop, developer mode, old careers | 127 of 128 runs passed. The one failure was a real fault in the new code (see below). Fixed, then passed |
| Replay of the areas the last fixes touched | 48 of 48 |
| All 72 missions, played by bots with real shots and photographs | Every one finished at least once on this branch: 10 Texas, 8 Colorado, 9 wetlands, 45 Africa. Some needed more than one try (see Known limits) |
| **The app's own page** with a stand-in for the phone: files, share sheet, leaving the app, heat, low power, low memory, a hunt cut short, files that fail | 24 checks, on 4 screen sizes from phone to iPad |
| **Purchases, with a stand-in for the App Store**: packs and tokens, cancelling, approval by someone else, refunds, restoring, no connection, quick double taps, the game closed in the middle of a trade, forged careers | 86 checks. The token part on three screen sizes, the packs on two |
| **The Fall Camp pack, with a stand-in for the App Store** (25 December 2026): all seven looks shown before paying, buying, earning one with game money, closing the app, a hunt, refund, sharing a career, nobody pays for what they have | 23 checks on each of three screen sizes. The other 120 purchase and age checks passed again |
| **The age check, with a stand-in for iOS**: every row of Apple's own test table, declined, no answer, an error, an answer that never comes, buying around it, and that nothing is stored | 34 checks on each of three screen sizes, 24 December 2026 |
| Nothing left over from the website, and no web requests | Checked at every build and in the test |
| Saves: damaged, missing, older, full storage, three careers, moving over from the website | 17 checks |
| Going back to a hunt that was cut short | 9 checks |
| Steady frames, battery saver, sharpness coming back | 10 checks |
| Memory over ten hunts | Steady at 20 to 27 MB of script memory |
| Touch targets on four screen sizes | 16 screens checked, none under 40 by 40 points |
| Speed against the live version, two maps, twice each | 5 to 8 ms a frame in both. No difference beyond normal variation |

## The app version after build 11, 26 December 2026
| Check | Result |
|---|---|
| 120 runs of the regular tests, for the first time on the app's own page | No page errors. One stopped because it tests the website's practice store. In one, two herds in the Delta did not cross in time; repeated three times on each version, that happened again once, on the website version |
| Guided hunts, wetlands bots and safaris played like a person, part of those runs | Every one finished |
| After the last fix: purchases, the phone stand-in, ranch pages, saves, display layouts, polish check, on both versions where it matters | 32 runs, all passed |
| Panels running into each other, four layouts, six screen sizes | None, except the optional Tactical layout on the smallest upright phone |

## Failed, then fixed
| What | Cause | Now |
|---|---|---|
| **The ranch stopped with an error in the app** (builds 7, 9 and 11) | Two files used the name `ageOf`: an animal's age and the player's age group. The app loads the second one last, so it won. The build looked for such clashes only when it made the website, and the regular tests ran only on the website version | Fixed 26 December 2026. Every build now checks both versions, and the regular tests were run on the app version too |
| The gear check in the app said "undefined is ready" (every app build) | The same kind of clash, with `packGun` | Fixed 26 December 2026 |
| A long list of goals ran into other lines | A fixed position, and a style for map pictures that also hit two lines of text | Fixed 26 December 2026, measured by `test/overlap.mjs` on six screen sizes |
| Developer tools such as unlimited ammunition did nothing | The new frame-pacing code replaced their hook | Fixed. Never reached the live game |

## Known limits
- **"Island hoppers" (Delta, five good photographs) is slow.** The bot finished it inside 15 minutes of game time in 2 of 10 tries, and in 2 of 9 on the live version. It can be done, but it may ask too much. Worth trying yourself.
- The duck mission in the wetlands ran out of time for the bot in 6 of 22 tries, and in 6 of 22 on the live version.
- Two bow missions, one long shot and "Texas slam" needed a second bot that allows for drop and wind. It finished each one twice in two tries.
- The bots are placed near animals in Texas, Colorado and the wetlands. They walk the whole way behind the guide in Africa. They do not show how hard a mission feels.
- In the shop on a small phone, the row of departments scrolls sideways. That is on purpose.

## On a simulated iPhone and iPad
Two runs on a Mac at GitHub, Xcode 26, with the same results: version `7e76340` on 24 December 2026 ([the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51689937201)), and `2069e89` with the new name, finished early on 25 December UTC ([the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51709517842)).
| Check | iPhone | iPad |
|---|---|---|
| The app compiles, without signing | Passed | Passed |
| It starts and is still open after 40 seconds | Passed | Passed |
| Going to the home screen writes a readable career file | Passed | Passed |

**With the age check** (`9903260`, 25 December 2026 UTC, [the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51723698598)): the same three checks passed on both, with no warnings. The app also does not depend on Apple's age feature, so iOS versions without it should still start. No older iOS was tried.

GitHub marks the first run as failed, because two spare Macs were never free. The one that ran passed every step. The second run is marked as passed. The pictures from both have **not been looked at**, so nobody has seen the new icon, name and launch screen on a phone yet. Nobody played the app there: no touch, hunt, sound, speed or purchase was tested.

## Signing and sending to Apple
Tag `testflight-1` (`fe079d8`), 24 December 2026: [the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51715472880) built, signed and sent version 1.0.0, build 5 in under five minutes. Before sending, it checked that the signature is whole and that the app has its own identifier and the TestFlight mark. App Store Connect lists the build. Nobody opened this build on a real device.

Tag `testflight-2` (`9903260`), 24 December 2026: [the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51735084884) built, signed and sent version 1.0.0, build 7 in six and a half minutes. The new signing step worked with Apple's real tools: before sending, the script confirmed that the signed app has the right to ask for an age range. App Store Connect finished processing the build and lists it in the Owner group. It was later installed on the owner's phone, with no crash reported (checked 25 December 2026). What was tried there is not on record.

Tag `testflight-3` (`9e2fbf5`), 25 December 2026: built, signed and sent version 1.0.0, build 9 with the Fall Camp pack. App Store Connect lists it as ready. The simulator check of the same version ([the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51879233571)) passed on iPhone and iPad. Not installed on a device yet.

Tag `testflight-4` (`b596f98`), 26 December 2026: [the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51908493821) built, signed and sent version 1.0.0, build 11 with the new look in five minutes. The simulator check of the same version ([the run](https://github.com/ebkuniyuki/Hunting-Grounds/actions/runs/51908490373)) passed on iPhone and iPad. Not yet confirmed in App Store Connect, and not installed on a device yet.

## Not performed
- **A real purchase.** The stand-in answers the way the Swift code is meant to. Apple's own part, and the wallet in the keychain, have never run.
- Most of the native Swift code: the share sheet, files in and out, vibration, heat, low power and purchases. Only starting up and writing a career have run.
- **The age check on Apple's side.** Build 7 is signed with the right to ask, but iOS has never been asked for a real age range. That needs build 7 on a device with iOS 26.2 or newer and a sandbox account.
- Screen readers beyond button names. Languages other than English.

## Needs a real iPhone or iPad
Sound by ear, heat, battery, frame rate, memory limits, vibration, the share sheet, the notch and home bar, being put to sleep, thumbs on glass. The list to work through is in `APP_STORE_SUBMISSION_CHECKLIST.md`.
