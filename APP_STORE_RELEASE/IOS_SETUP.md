# Setting up the iPhone and iPad app

The app is the game's own page inside a small native app made with Capacitor 8.7.2. There is one game to look after: a change to the game reaches the website and the app.

## Two ways to build it
| | A. A Mac in the cloud | B. Your own Mac |
|---|---|---|
| You need | Your GitHub and Apple accounts | A Mac with macOS 15.6 or newer, Xcode 26 and Node 24 |
| Money | GitHub's standard Mac runners are free for public projects. Check your account's billing page | None beyond the Apple membership |
| Good for | Sending versions to TestFlight | Trying it on your phone over a cable, seeing logs |

This Windows PC can change the game and test its page. It cannot build or sign an iPhone app. Apple only allows that on a Mac.

## First: your app's identity
Everything is in `app/app.json`:
```json
{ "name": "Tinestead", "storeName": "Tinestead: Hunting Simulator", "version": "1.0.0", "build": 1,
  "bundleId": "io.github.ebkuniyuki.outdoors", "privacyUrl": "...", "supportUrl": "..." }
```
- **name**: under the icon and inside the app. **storeName**: what you type as the name in App Store Connect.
- **bundleId**: chosen on 24 December 2026. It leaves the game's name out on purpose, so the name can still change. The ID can **never** be changed after the first upload.

## What Apple needs from you
Keep these in your own accounts. Never paste them into a chat.
| Thing | Where to find it |
|---|---|
| Team ID, 10 letters and digits | developer.apple.com > Account > Membership details |
| App ID | developer.apple.com > Certificates, Identifiers & Profiles > Identifiers > + > App IDs > App. Choose Explicit and type the bundleId. Tick **Declared Age Range**. Nothing else is needed |
| The app's page | Made on 24 December 2026, SKU `outdoors-ios-1` |
| An API key, for way A only | App Store Connect > Users and Access > Integrations > App Store Connect API. The first time, press Request Access and accept Apple's terms. Then Team Keys > Generate API Key. It downloads once, as a `.p8` file |

For way A the key has to be allowed to sign with Apple's cloud certificates. The Admin role can do this. I have not tested which smaller roles can.

## Way A: the Mac in the cloud
The recipe is `.github/workflows/ios.yml`.
1. On GitHub, open the project > Settings > Environments > New environment, and name it `testflight`. Under "Deployment branches and tags" choose "Selected branches and tags", then "Add deployment branch or tag rule". Set **Ref type to Tag** (it starts on Branch) and type `testflight-*`.
2. In that environment add four secrets: `ASC_KEY` (everything inside the `.p8` file), `ASC_KEY_ID`, `ASC_ISSUER_ID` and `APPLE_TEAM_ID`.
3. Delete the `.p8` file from your Downloads folder, or move it to a safe place.
4. A push to the `ios-release` branch builds the app without signing, runs it on a simulated iPhone and iPad, and keeps pictures. No secrets are used.
5. A tag such as `testflight-1` runs `app/scripts/testflight.sh`: it checks the four secrets, builds, signs while exporting (so no registered iPhone or iPad is needed), checks the signature and sends it to App Store Connect. The log shows only error lines, without your name. It does **not** put it on the App Store.

## Way B: your own Mac
1. Install Xcode 26 and open it once. It needs macOS 15.6 or newer (Xcode 26.4 and later: macOS 26.2). The App Store only has Xcode 27, which needs macOS 26.6 and an Apple chip and should work too. Xcode 26 is at developer.apple.com > Downloads. Install Node 24 from nodejs.org.
2. In Terminal, in the project folder: `cd app && npm ci && npm run sync && npm run open`
3. In Xcode: click App at the top left > Signing & Capabilities > choose your team. To keep it, make a file `app/ios/App/Local.xcconfig` with the line `DEVELOPMENT_TEAM = YOURTEAMID`. It is never uploaded.
4. Plug in your iPhone, choose it at the top, and press the play button. The phone asks you to turn on Developer Mode once, under Settings > Privacy & Security.

## What is native
| File in `app/ios/App/App/` | What it does |
|---|---|
| `GameViewController.swift` | Shows the game. No bounce, no zoom, no back swipe. Asks for a second swipe at the top and bottom edges |
| `GameHost.swift` | Share sheet, vibration, screen stays on in a hunt, news of heat, Low Power Mode and low memory, extra seconds to save when the app is left |
| `CareerFiles.swift` | Careers as files in Application Support, written whole or not at all, with three earlier copies |
| `Purchases.swift` | Prices, buying, restoring and refunds through Apple's StoreKit. Believes only purchases with Apple's signature |
| `Wallet.swift` | Tokens that were paid for, kept in a file and in the keychain. Each purchase and each trade counts once |
| `AgeCheck.swift` | Asks iOS for the player's age range, only where a law asks for it. Needs iOS 26.2. Older iOS starts without it |
| `App.entitlements` | The right to ask for that range. `testflight.sh` checks that it survives signing |
| `PrivacyInfo.xcprivacy` | Says that nothing is collected |

The app itself asks for no permissions. Where a law asks for the age check, iOS may show its own question about sharing an age range.

## Room for later
- **iCloud:** every career is one text with its own time stamp, and the newest wins. A sync only has to move that text.
- **Leaderboards, multiplayer:** each would be another function in `GameHost`. None is started.
