# Handoff: Africa and graphics build (work in progress)

Branch `africa-wip`. `main` is the live game and is untouched by this work. Do not merge until the "Not built" list is done and tested.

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
- `src/safari_land.js`: trees, termite mounds, baobabs, koppies, safari camp, and `Tv.bushveld` (dry riverbed, three pans, roads). `dress` (khaki clothes) and `utv.truck` are set there but nothing reads them yet.
- `src/look.js` plus edits in `src/game.js` and one in `src/vendor.js` (fog): new water, sun glow in haze, backlit leaves and grass, ground relief, dust, motes, fireflies, hit puffs, terrain in chunks (about 120,000 fewer triangles in view), animal turn lean, drinking pose, kneeling warthogs, body shape by age.
- Trophy ranks renamed Bronze, Silver, Gold, Diamond, Legendary (`o4`).

## Built but not checked
- Last tweaks to necks, kudu horns, wild dog patches and warthog mane.
- The new graphics on Texas, Colorado and the ranch. Ground relief looked slightly grainy: try 0.07 in place of 0.11 in the `gRel` lines.
- All older missions, saves, offline load and frame cost since the graphics edits.

## Not built (planned as `src/safari.js`)
1. **Travel gate:** the board still labels every map except Texas "Colorado", and Africa opens at level 6 without paying. Use `Tv[k].tab`, `.trip`, `.price`; store `save.africa = {paid}`; send an unpaid save in `bushveld` back to Texas in `py()`.
2. **Guide:** tracker Themba leads, professional hunter Riaan walks beside you (`r2` bodies in khaki). Steps: lead to real tracks, read them, follow to a downwind spot with a clear view, set up shooting sticks, coach the shot (which animal, broadside or not, another animal behind it, too far), follow blood, tag. Re-track if the herd spooks. They ride in the truck.
3. **Shooting sticks:** new stance `sticks` in `i2` and `h3`, about eye 1.55, sway 0.3, ends when you walk.
4. **Rifles:** .375, .416 and .470 double, a 1-6x scope, scope and silencer fits. `minPower` on species is already set; apply it in `u3.land()`. Scale power on heavy animals so a buffalo does not drop in one second.
5. **Charges:** `danger: 1` is set on buffalo and rhino. Add a `charge` state in `C2.update`, stop `perceive` and `flee` overriding it, let Riaan back you up, and a safe result if it reaches you (mission fails, medical bill, back to camp).
6. **Camera:** shutter in binocular mode, scored on framing, light and distance; `photo` goal type; keep about 10 small pictures in the save.
7. **Protected animals:** `photo: 1` is set. Reputation loss, fine, failed mission, status on the menu, record and journal. No pay or XP.
8. **Missions:** about 12, in order: impala, warthog, zebra and wildebeest, wild dog photo, kudu, three antelope, rhino photo, nyala without a sound, sable, long shot, buffalo with a loan .375, one legendary kudu. Add `after: n` so they unlock in turn.
9. **Screens:** field guide with 3D portraits, medals by species, safari colours, travel card, compare with your best on the harvest card.
10. **Other:** open safari truck body, African sounds (`bark`, `bray`, `gnu`, `twitter` are named on species but have no sound yet), young animals in herds.

## Build and test
- `cd dev && npm i esbuild && python3 build.py` writes `../index.html` and `../sw.js`. Do not commit `node_modules`.
- New `var` names in addon files can silently replace short names in the compiled code. Run `python3 test/coll.py src/yourfile.js` from `dev/` after adding any.
- `test/` holds Playwright scripts. `h.py` is the harness. They write pictures to `/tmp/w` and a few still point there, so create that folder and run them from it or adjust the paths. `a1.py impala,kudu` shows animals, `l1.py` shows the bushveld, `t*.py` and `q*.py` cover older missions, saves, offline and the ranch.
- Everything so far was tested in a simulated phone browser, not on a real phone.
