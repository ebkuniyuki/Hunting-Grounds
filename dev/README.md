# Tinestead, source

The game was called Hunting Grounds until 24 December 2026. The GitHub repository, the website address and the labels that saves are stored under still use the old name on purpose.

The original source was not saved, only the compiled page. `src/game.js` is that compiled game, formatted so it can be edited, so its names are short (`o2` is the player, `u3` a hunt, `C2` an animal, `wv` the world). New work is in readable files:

- `src/colorado.js`: Colorado map, elk, mule deer, bear, trees and missions
- `src/gear.js`: scopes, thermal view, side-by-side, drone
- `src/ranch.js`: the ranch you own: land, building, bridges, fences, blinds, exotics, breeding
- `src/look.js`: graphics shared by every map
- `src/safari_animals.js`, `src/safari_land.js`: Africa, animals and map
- `src/safari.js`: the paid trip, the two guides, shooting sticks
- `src/safari_field.js`: big rifles, charges, camera, missions, field guide, truck, sounds. See `HANDOFF.md`
- `src/wetlands_land.js`, `src/wetlands.js`, `src/drone.js`, `src/outfit.js`, `src/estate.js`, `src/career.js`: wetlands, drone, clothes and vehicles, more land, contracts
- `src/safari_beasts.js`, `src/safari_lands.js`, `src/safari_life.js`: more African animals, maps and missions
- `src/store.js`, `src/kit.js`, `src/home.js`, `src/hud.js`, `src/lodge.js`, `src/fx.js`, `src/app.js`, `src/dev.js`: shop, loadouts, home screen, display, trophy room, effects, app features, developer mode
- `src/wild.js`: animal routines, weather reactions, shared alarm, known animals that age, the whistle
- `src/season.js`, `src/camp.js`, `src/mud.js`, `src/events.js`: seasons and weather, camping and cooking, soft ground for vehicles, holiday events and season goals
- `src/acreage.js`, `src/stead.js`, `src/hand.js`, `src/office.js`: My Ranch 2.0. Land, layouts and buildings; how a ranch runs; people you see on it; its screens
- `src/exotics.js`: fallow deer, aoudad, nilgai and longhorn cattle
- `src/ammo.js`: special ammunition, more bows, rifle stocks, GPS
- `src/family.js`, `src/shows.js`, `src/reviews.js`: names, family trees, mates and breeding goals; ranch shows and ribbons; guest reviews
- `src/trail.js`, `src/listen.js`, `src/finds.js`, `src/scout.js`: reading blood; the sound guide; old pages and keepsakes; pins, layers and past harvests on the hunt map
- `src/clay_teach.js`, `src/field_life.js`, `src/field_play.js`, `src/heli.js`: the walk-throughs, the birds and dogs, the dove, pheasant and duck rounds, the helicopter
- `src/clay_sim.js`, `src/clay_land.js`, `src/clay_play.js`, `src/covers.js`, `src/grounds.js`, `src/grounds.css`: Sporting Grounds. Clay flight and rounds, the gun clubs, one round, card pictures, menu and records
- `src/tester.js`: the test career with every map open, in test versions of the app only
- `src/theme.css`, `src/polish.js`, `design.json`: the look. Type, colors, loading screens, feedback, and the rules `node test/polish.mjs` checks. Theme comes last and wins
- `src/extra.css`: older styles for the above
- `vault.mjs`: keeps the owner's Obsidian notes true (`node vault.mjs facts`, `node vault.mjs check`)
- `src/vendor.js`: three.js

Build: `cd dev && npm i esbuild && node build.mjs` (or `python3 build.py`)
Test: build all three pages, then `node test/all.mjs quick` (a few minutes), `game` (the main parts of the game, half an hour or more), `packs` (the purchases) or `full` (all of these). Add `web` for the website page. It calls each test the right way, gives slow machines enough time and lists what failed. Tests marked `ran` only print values: read those in `test/out/all/`.
