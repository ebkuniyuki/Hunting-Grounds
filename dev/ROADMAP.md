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

## Stage 3: Africa (next)
Species still missing: lesser kudu, gemsbok, springbok, roan, black wildebeest, red hartebeest, blesbok, tsessebe, bushbuck, lion, leopard, elephant, white rhino, hippo, Nile crocodile, hyena, baboon, jackal, ostrich, guinea fowl, vultures. Each needs its own body, gait and behaviour.
Environments still missing: open savannah, dense woodland, wetlands, rocky mountains, river valley. Bushveld exists.

## Stage 4: wildlife behaviour
Set bedding, feeding and water routines, weather reactions, other-species alarm, regrouping, returning animals that age.

## Stage 5: lodge, photo safari, free hunt
Trophy room with mounts and furniture. Photo safari mode. Free hunt with weather, vehicle, difficulty and animal numbers (time of day exists).

## Stage 6: weather, seasons, camping, sound
Mist and thunder, seasons for the player (ranch already has a calendar), camps and sleeping, more regional and directional sound, vehicle mud and suspension.

## Ranch and shop leftovers
Fallow deer and aoudad (need new bodies), more bows and weapon stocks, headlamps, food and water, winch and racks.

## Later
Multiplayer (keep state in the save object and changes in small functions), competitions, trading, leaderboards.
