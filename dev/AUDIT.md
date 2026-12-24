# Feature audit

What the 2.0 brief asked for, against what the game has. Updated 2026-12-24. Counts come from the running game's own data.

## 1. Already implemented, left alone
- Texas, Colorado, Southern Wetlands and the bushveld, with their missions, animals and rules
- Guided hunts with Themba and Riaan, blood trailing, charges, protected animals
- Drone: three models, waypoints, marking, thermal and night view, batteries, signal, auto return
- Tracking, sign reading, wind, scent and sound, 10 calls, trail cameras
- Contracts, seven ranks, photo sales, research, places
- My Ranch (first version): building, fences, bridges, roads, stock, breeding, guests (later: family trees, breeding goals, shows and guest reviews)
- Offline play, three save slots, save codes, touch controls
- Moving grass and trees, moon and stars, sunrise and sunset light, water reflections, vehicle dust

## 2. Needed improvement, now improved
| Was | Now | File |
|---|---|---|
| Shop was one plain list | 14 departments, product pages, compare, sort, filter, locker, weekly sale | `store.js` |
| Clothes had no saved outfits | 8 ready outfits, own named outfits, live preview on your hunter, a warmth rating | `kit.js`, `store.js` |
| Main menu was a list | Live animals and changing maps behind it, profile, featured hunt, season, weekly bundle | `home.js` |
| One fixed display | Five layouts and an editor: move, resize, fade, hide, save | `hud.js` |
| Trophy list | A 3D lodge with mounts, skulls, plaques, gun rack, pictures, map and décor | `lodge.js` |
| Free hunt chose only the time | Map, time, weather, vehicle, difficulty and animal numbers | `home.js` |
| Abrupt camera and flat reloads | Camera glides, reload motion, vehicle springs and lean, boot and tyre prints, water rings and spray, cold breath | `fx.js` |
| One African map | Six, each with its own land, plants, animals and sounds | `safari_lands.js` |
| Rain was never drawn | Fixed | `outfit.js` |

## 3. Needed implementation, now built
- 20 new African animals with their own bodies, including lion, leopard, elephant, hippo and crocodile; hunting predators, vultures and egrets (`safari_beasts.js`, `safari_life.js`)
- 33 new African missions
- 12 hunting bundles that only charge for what you do not own (`store.js`)
- Wildlife routines: bedding, feeding and drinking places, weather, shared alarm, regrouping, and known animals that age between hunts (`wild.js`)
- Seasons that change the land and the animals, morning mist, light rain and snow (`season.js`)
- Camping: named sites, tent, fire, cooking, supplies, dawn report (`camp.js`)
- Mud, sand and slopes that slow and trap vehicles, winch, cargo rack, suspension (`mud.js`)
- Six holiday events on real dates and a goal for every season (`events.js`)
- Hunt preparation: 9 ready loadouts by map and animal, own loadouts, checks for gear that does not suit (`kit.js`)
- Photo safari with challenges, exposure and an album (`home.js`)
- My Ranch 2.0: ten properties, seven layouts, a ranch hand and staff, wear and repairs, monthly book, camera pulls, goals and rating (`acreage.js`, `stead.js`, `hand.js`, `office.js`)
- Fallow deer, aoudad, nilgai and longhorn cattle (`exotics.js`)
- Special ammunition, three more bows, rifle stocks, GPS (`ammo.js`). Plain ammunition stays free
- Test store with gold tags. No real money and no payment service (`store.js`)
- Developer mode in its own separate career (`dev.js`)
- Install button, full screen, save files, new-version notice (`app.js`); plan in `APP_PLAN.md`
- Reading blood, a sound guide, kinds of map pins and layers, past harvests on the map, old pages and keepsakes at named places (`trail.js`, `listen.js`, `scout.js`, `finds.js`)

## 4. Still missing or partial
| Asked for | State |
|---|---|
| Repair kits, water | Not built. Vehicles do not break, and food covers supplies |
| Barrels | Not built. Stocks, silencers, scopes and four finishes exist |
| Ranch house interior | Not built. The trophy room lodge is the room you can decorate |
| Controller support, cloud saves | Not built. See `APP_PLAN.md` |
| Multiplayer, competitions, trading, leaderboards | Not built |
