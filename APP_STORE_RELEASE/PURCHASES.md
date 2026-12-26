# What the app sells

Everything here is in the iPhone and iPad app only. The web version keeps its practice store, where nothing costs money.
In the app: Shop > Tokens and looks.

## What is in App Store Connect
**The first six were created as drafts on 24 December 2026** and checked after reloading each page: ID, type, US price, name, description, reviewer picture. **Fall Camp is not in App Store Connect yet.** Until it is, the app shows the pack with "Not for sale right now". Nothing has been submitted.
They are under your app > Monetization > In-App Purchases. **Never delete one:** a product ID can never be changed or used again.
The number at the end of a token ID is the number of tokens the player gets. The app reads it from there.

| Type | Reference name | Product ID | Display name | Description | Price (US) |
|---|---|---|---|---|---|
| Consumable | Tokens 50 | `io.github.ebkuniyuki.outdoors.tokens.50` | Pouch of tokens | 50 tokens to trade for game money | $0.99 |
| Consumable | Tokens 300 | `io.github.ebkuniyuki.outdoors.tokens.300` | Box of tokens | 300 tokens to trade for game money | $4.99 |
| Consumable | Tokens 700 | `io.github.ebkuniyuki.outdoors.tokens.700` | Crate of tokens | 700 tokens to trade for game money | $9.99 |
| Non-Consumable | High Country pack | `io.github.ebkuniyuki.outdoors.highcountry` | High Country pack | Camo, gun finishes and vehicle paint | $2.99 |
| Non-Consumable | Savanna pack | `io.github.ebkuniyuki.outdoors.savanna` | Savanna pack | Camo, gun finishes and vehicle paint | $2.99 |
| Non-Consumable | Blackwater pack | `io.github.ebkuniyuki.outdoors.blackwater` | Blackwater pack | Camo, gun finishes and vehicle paint | $2.99 |
| Non-Consumable | Fall Camp pack | `io.github.ebkuniyuki.outdoors.fallcamp` | Fall Camp pack | Three camo patterns and four gun finishes | $1.99 |

The app shows whatever price you set, in each player's own money. You can change prices later without a new version.
Apple keeps a share of each sale. Look up its Small Business Program, which has a lower share and needs an application.
**Countries:** all 175 are ticked. A purchase can still only be bought where the app itself is sold.
**Picture for the reviewer:** one for each, in `APP_STORE_ASSETS/purchases/` (`review-tokens.png` for all three sizes). They show these prices. Take new ones if you change them. After uploading one, wait until "Processing" is gone and reload the page: one was lost the first time.
Family Sharing: leave it off. It cannot be turned off again once it is on.

## How it works
- **Tokens:** one token is worth $100 of game money, so the three sizes are worth $5,000, $30,000 and $70,000. A normal mission pays about $900. Tokens are shared by all careers on the device. They never expire and do not raise a level, so gear still opens at its level.
- **Where they are used:** on the page itself, or from "Use tokens" when you are short on a product, in the wardrobe or in the garage. The ranch uses the same game money, so trade first and then build.
- **High Country, Savanna and Blackwater:** three camo patterns, two gun finishes, two vehicle paints and a camo shirt each. Looks only. The shirt has the same numbers as the free field shirt.
- **Fall Camp:** the three camo patterns and four gun finishes from the website's practice store, and the camo shirt. Each look can also be earned with game money from level 3 ($12,750 for all seven, or 128 tokens), and the page says so. That is why this pack costs less than the others. Looks that a player earned stay after a refund, and a player who has all seven cannot buy it.
- **Not taken over from the practice store:** gold tags, because tokens took their place at the same prices, and extra outfit and loadout slots, because the app gives ten of each for free.
- **Restoring:** Apple remembers packs. Apple does not remember tokens, so the app keeps them in a file (moves to a new phone with a backup) and in the keychain (still there after deleting the game).
- **If the app closes at a bad moment:** a purchase is stored before Apple is told it was delivered, and a trade is finished at the next start. Neither counts twice.
- **Refunds:** a refunded pack goes away. Refunded tokens are taken back as far as they are left.

## Not tested
A real purchase. The app page, the products and a TestFlight build exist. Apple also wants the Paid Apps Agreement to be **Active** before purchases can be tested, and that needs the bank and tax details. Changes to a product can take an hour to reach the test store.
