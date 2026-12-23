# Hunting Grounds, source

The original source was not saved, only the compiled page. `src/game.js` is that compiled game, formatted so it can be edited, so its names are short (`o2` is the player, `u3` a hunt, `C2` an animal, `wv` the world). New work is in readable files:

- `src/colorado.js`: Colorado map, elk, mule deer, bear, trees and missions
- `src/gear.js`: scopes, thermal view, side-by-side, drone
- `src/ranch.js`: the ranch you own: land, building, bridges, fences, blinds, exotics, breeding
- `src/look.js`: graphics shared by every map
- `src/safari_animals.js`, `src/safari_land.js`: Africa, animals and map
- `src/safari.js`: the paid trip, the two guides, shooting sticks
- `src/safari_field.js`: big rifles, charges, camera, missions, field guide, truck, sounds. See `HANDOFF.md`
- `src/extra.css`: styles for the above
- `src/vendor.js`: three.js

Build: `cd dev && npm i esbuild && node build.mjs` (or `python3 build.py`)
