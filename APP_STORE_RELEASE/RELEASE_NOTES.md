# Release notes

## App 1.0.2 (started 29 December 2026, not sent)
- Apple's own rating card, once in a version: back at the lodge after a hunt that went well, from the third hunt on. Never in a hunt, after a lost animal or on the way out of the shop. iOS decides whether it shows.
- The link `tinestead://wildlife` opens the Wildlife Week goals. It never ends a hunt: it waits for the lodge. Outside March 1 to 9 the lodge says when the event is.
- The link also waits while a map loads. Before, the goals opened under the loading screen and the hunt closed them unseen.
- Settings > Sound in silent mode now says that music from other apps pauses.
- Checked: Wildlife Week can be finished in Photo Safari with no shot fired (`node test/wildweek.mjs`, Texas, savanna, Colorado).
- Tests: `node build.mjs apptest && node test/growth.mjs`

**Repairs also in it on the branch `claude/repair-update-1.0.2` (1 January 2027)**
- **Fixed: shots on your own ranch did nothing** when they hit an animal or the ground. In 1.0.0 and 1.0.1 too.
- **Fixed: Free hunt and Photo safari did nothing** after a visit to the ranch. In 1.0.0 and 1.0.1 too.
- **Fixed: the six starter clothes did not open** from My locker or an outfit. In 1.0.0 and 1.0.1 too.
- Fixed: "What was that?" covered the action button on a phone held sideways.
- Fixed: "Sticks here" was offered too far away for a good picture on camera jobs.
- Fixed: a guide in Africa could stand still forever at the last drop of blood.
- The turkey hunt lends a box call. A hunt now says why a tag did not count.
- Fixed: grass in front of animals in the field guide, prices out of line on the hunt list, animal labels printed over each other.

## App 1.0.1 (29 December 2026, built from the version on the App Store, not sent yet)
All of it comes from the first player feedback.
- **Fixed: the camera button on the binoculars fired the rifle.** It takes a photo now.
- New: Settings > Sound in silent mode plays the game with the phone on silent. It is off at first, as before, and a tip at the lodge says so once.
- On a phone one message shows at a time, warnings stay until they are read, and photo results also show while you aim.
- The ear button ("What was that?") can be closed, and switched off for good in Settings > Name that sound.
- Screen layout can be opened from the pause menu, and has the same name everywhere.
- VoiceOver reads the main button as Aim, Fire or Take a photo.
- Nothing changed in hunting, animals, prices, purchases or careers.

**What's New text for the App Store**
> Thanks for the early feedback! This update:
> - The binocular camera button now takes photos
> - New in Settings: hear the game even when your phone is on silent
> - Messages no longer pile up over your view
> - Close the sound helper, or turn it off in Settings
> - Move, shrink or hide what is on screen from the pause menu

## Fixes after build 11 (26 December 2026, in no build yet)
- **Fixed: the ranch did not work in the app.** Buying a ranch stopped with an error, and so did every ranch page. Builds 7, 9 and 11 have this fault. The website never had it.
- **Fixed: the gear check before a hunt said "undefined is ready"** and never warned about a gun that is too light. Every app build so far has this fault. The website never had it.
- Fixed: a long list of goals ran into the lines under it and, on an upright phone, into the compass and the photo buttons.
- Nothing changed in hunting, animals, prices, purchases or careers.

## A new look (built 25 December 2026, first in build 11, 26 December 2026)
- One look for the whole game: clearer menus and headers, one lettering, text sizes that are easier to read.
- Shorter words. "Select location", "Resume", "End hunt".
- Loading and travel screens show the place with a tip or a fact. They never last longer than the loading does.
- Money counts up and down, purchases and rewards have their own sound, and a hunt shows how far it moved your level.
- **Fixed: footwear and accessories were missing from the shop's shelves.**
- Fixed: a field guide line that said "undefined", menu names that ran off an upright phone, photo buttons over the compass.
- Nothing changed in hunting, animals, prices, purchases or careers.

## App 1.0.0, build 1 (not released)
First version for iPhone and iPad. The game inside is the web game 2.1.

**New name:** Hunting Grounds is now Tinestead, with a new logo, icon and loading screen. Careers, backup copies and offline play carry over.

**New for iPhone and iPad**
- Plays fully offline, upright or sideways.
- Careers are kept as files on the device, with three earlier copies, and are part of the device backup.
- Share a career through the share sheet. Bring one over from the website with its save code.
- Vibration when you fire and when a hunt goes well. It can be switched off.
- The screen stays on during a hunt. The game pauses and saves when you leave it.
- Eases off when the device gets hot or is in Low Power Mode.
- Optional purchases through Apple: tokens to trade for game money, and four packs that only change how things look. See `PURCHASES.md`.
- Checks the player's age group through iOS where a law asks for it. Players under 13 cannot buy anything there.

**Different from the website**
- No developer mode, no practice store, no install or update buttons.
- The camo patterns and gun finishes from the practice store cost game money, from level 3. The Fall Camp pack opens all seven at once.
- Ten outfit and loadout slots instead of four.

**In both versions**
- Herds remember: animals you take are missed, and herds recover. Some move with the season.
- A damaged career repairs itself from its last good copy.
- A hunt that was cut short can be picked up again.
- Battery saver, and a picture that sharpens again after a slow moment.
- Real company names are gone. Rounds you had bought carry over to the renamed calibers.

**Known limits**
- No controller support, no cloud saves, no multiplayer.
- Never played long on a real device yet, and no real purchase has been made.
- Bought tokens stay on the device and in its backup. They do not move between two devices in use.

## Changes to saves
Old careers open unchanged. New in a career: a time stamp, and the renamed calibers. New beside it: a second copy with earlier versions, and a short note about an open hunt. An older version of the game can still read a new career, but it will not know the renamed special rounds.
