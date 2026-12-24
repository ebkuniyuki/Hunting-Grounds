# Wilderness Expansion roadmap

From the player's brief of December 2026 (20 parts). Rule: a stage ships only when it is finished and tested. No buttons that do nothing.
Branch `wilderness`, checkpoint tag `before-wilderness`.

## Stage 1: drone, shop, ranch (live 2026-12-23)
| Brief | What exists now | File |
|---|---|---|
| 4 Drone | 3 models, waypoints and fly-there, signal, battery time, automatic return, thermal, night camera, zoom lens, photos, spare battery, animal ID card, marks (up to 3) that go vague when out of sight | `src/drone.js` |
| 3 Identity | Good or marked animals left alive are saved, named and can turn up again (`save.regulars`, 24 at most). They do not age yet | `src/drone.js` |
| 7A Clothing | 31 pieces to buy in 9 slots, 5 camo patterns matched to maps, 10 colours, all with real stats or marked "Looks only" | `src/outfit.js` |
| 7C Field gear | Bipod, tripod, scent kit, trail cameras | `src/outfit.js` |
| 7E, 10 Vehicles | 5 vehicles, 4 upgrades each, paint. Same driving model as before | `src/outfit.js` |
| 5 My Ranch | 8 properties (2 in Africa), several at once, 14 kinds of stock, planting, cabins, barn, parking, lights, guest income | `src/estate.js`, `src/ranch.js` |

## Stage 2: contracts and career (live 2026-12-23)
| Brief | What exists now | File |
|---|---|---|
| 6 Ranks | Seven ranks with checklists, one-time cash and real perks | `src/career.js` |
| 6 Contracts | 3-4 daily, 2-3 weekly, 17 kinds, one swap a day, rotate on the local date | `src/career.js` |
| 8 Client jobs | One a day from rank 3, run as a real mission | `src/career.js` |
| 8 Photography | Photos on every map, sold on the spot, bonuses for behaviour and light, five photographer levels, collection | `src/career.js`, `src/safari_field.js` |
| 8 Research | Up to seven things to learn per animal, dart rifle, tagged animals show on later hunts | `src/career.js` |
| 8 Exploration | Places tab with hints and a bonus per map | `src/career.js` |

Left for later: hidden trails and habitats as discoveries, focus and exposure controls (photo safari stage), seasonal challenges.

## Stage 3: Africa, and Hunting Grounds 2.0 (live 2026-12-23)
| Brief | What exists now | File |
|---|---|---|
| 2 African animals | 20 more, 33 in all. Lion, leopard, elephant, white rhino, hippo, Nile crocodile, hyena, jackal, baboon, ostrich and guineafowl included | `src/safari_beasts.js` |
| 2 African maps | Savannah, mountains, woodland, delta wetlands and river valley, beside the bushveld | `src/safari_lands.js` |
| 9 Trophy room | 3D lodge with mounts, plaques, rack, pictures and décor | `src/lodge.js` |
| 14, 15 Photo safari and free hunt | Exposure, challenges, album. Map, time, weather, vehicle, difficulty, animal numbers | `src/home.js` |
| 17 Menus | Home screen, display layouts | `src/home.js`, `src/hud.js` |
| 2.0 brief | Shop, bundles, outfits, loadouts, test store, developer mode, effects, app groundwork | `store.js`, `kit.js`, `dev.js`, `fx.js`, `app.js` |

## Wildlife behaviour (built, not live yet)
| Brief | What exists now | File |
|---|---|---|
| 3 Behaviour | Bedding, feeding and drinking places, a daily routine, storms, heat and cold, shared alarm, regrouping, lookouts, warnings about cats, trucks against people | `src/wild.js` |
| 3 Identity and ageing | Animals you know grow, peak, grow old and disappear, and live near where you last saw them | `src/wild.js`, `src/drone.js` |
| 13 Journal | Day chart per animal in the field guide, learned places on the hunt map | `src/wild.js` |

## Next: weather, seasons, camping, vehicles
Morning mist, seasons that change the land, camp cooking and supplies, mud that slows vehicles, winch and racks. Special holiday events.

## Shop and ranch leftovers
Ammunition as an item, more bows, weapon stocks, food and water, GPS. Fallow deer and aoudad (need new bodies).

## App
Follow `APP_PLAN.md`: test on real phones, then a store build, then Capacitor for Android. Controller support and cloud saves.

## Later
Multiplayer (keep state in the save object and changes in small functions), competitions, trading, leaderboards.
