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

## Wildlife behaviour (live 2026-12-23)
| Brief | What exists now | File |
|---|---|---|
| 3 Behaviour | Bedding, feeding and drinking places, a daily routine, storms, heat and cold, shared alarm, regrouping, lookouts, warnings about cats, trucks against people | `src/wild.js` |
| 3 Identity and ageing | Animals you know grow, peak, grow old and disappear, and live near where you last saw them | `src/wild.js`, `src/drone.js` |
| 13 Journal | Day chart per animal in the field guide, learned places on the hunt map | `src/wild.js` |

## Weather, seasons, camping, vehicles, events (live 2026-12-23)
| Brief | What exists now | File |
|---|---|---|
| 11 Weather | Morning mist, light rain and snow join the older skies. Odds follow the season and the hour. Fronts turn the wind | `src/season.js` |
| Bonus 1 Seasons | Eight parts to the year, one per hunt. Grass, leaves, snow, coats, velvet, young, rut, temperature. One small goal per season | `src/season.js`, `src/events.js` |
| Bonus 3 Camping | Three named sites per map, tent, fire, four recipes, supplies, sleeping, a dawn list of nearby herds, pay bonus for hunting from a far camp | `src/camp.js` |
| 10 Vehicles | Mud, sand, rough slopes, sliding, getting stuck, winch, cargo rack, long-travel suspension, muddy paint | `src/mud.js` |
| 2.0 Events | Six holiday events on real dates with goals, camp decorations and camo patterns | `src/events.js` |

Left for later: tire tracks as something to follow, camping on the ranch.

## My Ranch 2.0 and the shop leftovers (live 2026-12-24)
| Brief | What exists now | File |
|---|---|---|
| 1, 2 Land and layouts | Ten properties, inspection, walk before buying, seven layouts that can be changed piece by piece | `src/acreage.js` |
| 3, 12 People | A ranch hand who drives, works, comes to find you and gives advice; five other jobs to hire for | `src/hand.js`, `src/stead.js` |
| 4 to 10 Land and wildlife | Herd health and capacity, inner fences and gates, driveable bridges, clearing, feeders that run low, stand history, camera pulls | `src/stead.js`, `src/acreage.js` |
| 11, 13 to 15 Running it | Monthly book, reports, goals, five-part rating, guests and guided hunts | `src/office.js`, `src/stead.js` |
| Animals | Fallow, aoudad, nilgai, longhorn cattle | `src/exotics.js` |
| Shop | Special ammunition, a longbow, a heavier compound, a stronger crossbow, three rifle stocks, GPS | `src/ammo.js` |

Left for later: decorating the inside of the ranch house (the trophy room lodge is the room you can decorate), animal auctions, sickness as its own system.

## The hunting update (live since 2026-12-24)
| Idea | What exists now | File |
|---|---|---|
| Blood tracking | Four kinds of blood to read, rain that washes it out, hurt animals that make for water, cover or a bed, extra XP and reputation for following a trail to its end | `src/trail.js` |
| Sound guide | Work out what called from how it sounds, where from, how far and when; then it is named for you and ringed on the map | `src/listen.js` |
| Hunt map | Seven kinds of pins, twelve per map, layers, where your animals fell, tap a marker to go to it | `src/scout.js` |
| Finds | Three old pages and one keepsake on each of the nine maps, a shelf in the trophy room | `src/finds.js` |

## The ranch update (live since 2026-12-24)
| Idea | What exists now | File |
|---|---|---|
| Family trees | Names, parents and grandparents even after they are sold or gone, young, brothers and sisters | `src/family.js` |
| Breeding | Choose mates with a forecast, four goals of three steps, blood by generation, a wildlife manager who pairs for you | `src/family.js` |
| Yearly shows | April and November, three classes each, three levels, ribbons in the trophy room | `src/shows.js` |
| Guest reviews | Written from what is really on the ranch, a button that goes to the fix, guests who come back, better or worse pay | `src/reviews.js` |

## Living maps (built on `wilderness` 2026-12-24, not merged)
| Idea | What exists now | File |
|---|---|---|
| Maps that remember | Every kind has its own numbers on every map. Take too many and it thins out, leave it and it comes back | `src/living.js` |
| Seasonal movement | More or fewer of some kinds by season, and long lines crossing the savanna, Colorado, the Berg and the Delta | `src/living.js` |
| Herd report | The Herds tab, herd orders, and setting ranch animals free on a thin map | `src/living.js` |

Next, only when the player says so: **trips of several days** (with clients who come back, and a page of career firsts).

## App
iPhone and iPad: project, store text, pictures and documents are made on `ios-release` (2026-12-24), not compiled yet. Next: settle the name, build on a Mac, TestFlight, real devices. After that: Android with the same page, controller support, cloud saves.

## Later
Multiplayer (keep state in the save object and changes in small functions), competitions, trading, leaderboards.
