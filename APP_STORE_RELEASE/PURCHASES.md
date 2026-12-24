# What the app sells

Everything here is in the iPhone and iPad app only. The web version keeps its practice store, where nothing costs money.
In the app: Shop > Tokens and looks.

## What to enter in App Store Connect
Your app > Monetization > In-App Purchases > +. **Copy the product IDs exactly.** They can never be changed, and a deleted one can never be used again.
The number at the end of a token ID is the number of tokens the player gets. The app reads it from there.

| Type | Reference name | Product ID | Display name | Description | Suggested price (US) |
|---|---|---|---|---|---|
| Consumable | Tokens 50 | `io.github.ebkuniyuki.outdoors.tokens.50` | Pouch of tokens | 50 tokens to trade for game money | $0.99 |
| Consumable | Tokens 300 | `io.github.ebkuniyuki.outdoors.tokens.300` | Box of tokens | 300 tokens to trade for game money | $4.99 |
| Consumable | Tokens 700 | `io.github.ebkuniyuki.outdoors.tokens.700` | Crate of tokens | 700 tokens to trade for game money | $9.99 |
| Non-Consumable | High Country pack | `io.github.ebkuniyuki.outdoors.highcountry` | High Country pack | Camo, gun finishes and vehicle paint | $2.99 |
| Non-Consumable | Savanna pack | `io.github.ebkuniyuki.outdoors.savanna` | Savanna pack | Camo, gun finishes and vehicle paint | $2.99 |
| Non-Consumable | Blackwater pack | `io.github.ebkuniyuki.outdoors.blackwater` | Blackwater pack | Camo, gun finishes and vehicle paint | $2.99 |

The app shows whatever price you set, in each player's own money. You can change prices later without a new version.
Apple keeps a share of each sale. Look up its Small Business Program, which has a lower share and needs an application.
**Picture for the reviewer:** one for each, in `APP_STORE_ASSETS/purchases/` (use `review-tokens.png` for all three sizes). They show the suggested prices. Take new ones if you change them.
Family Sharing: leave it off. It cannot be turned off again once it is on.

## How it works
- **Tokens:** one token is worth $100 of game money, so the three sizes are worth $5,000, $30,000 and $70,000. A normal mission pays about $900. Tokens are shared by all careers on the device. They never expire and do not raise a level, so gear still opens at its level.
- **Where they are used:** on the page itself, or from "Use tokens" when you are short on a product, in the wardrobe or in the garage. The ranch uses the same game money, so trade first and then build.
- **Packs:** three camo patterns, two gun finishes, two vehicle paints and a camo shirt each. Looks only. The shirt has the same numbers as the free field shirt.
- **Restoring:** Apple remembers packs. Apple does not remember tokens, so the app keeps them in a file (moves to a new phone with a backup) and in the keychain (still there after deleting the game).
- **If the app closes at a bad moment:** a purchase is stored before Apple is told it was delivered, and a trade is finished at the next start. Neither counts twice.
- **Refunds:** a refunded pack goes away. Refunded tokens are taken back as far as they are left.

## Not tested
A real purchase. That needs the app page, these six products, the signed agreement and a TestFlight build.
