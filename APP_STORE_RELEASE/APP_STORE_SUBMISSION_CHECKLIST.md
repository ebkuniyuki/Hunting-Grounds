# What is left for you

In order. Steps marked **Stop** need a decision that only you can make.

## Before the first upload
- [ ] **Register tinestead.com now.** The new name has been public on GitHub since 24 December 2026, and the address was still not registered that day.
- [ ] **Have a trademark attorney check Tinestead.** Read `LEGAL_CLEARANCE_REPORT.md`. You can test on TestFlight by yourself before this is settled. Nobody else should see the app until it is.
- [x] The bundle ID: `io.github.ebkuniyuki.outdoors`, without the game's name in it.
- [x] Approve the first cloud build, which means uploading the `ios-release` branch. It shows whether the app compiles, using no secrets.
- [x] developer.apple.com: register the App ID (`IOS_SETUP.md`). Done on 24 December 2026, with no extra capabilities. Apple turns In-App Purchase on by itself, and the app uses it.
- [x] The app's page in App Store Connect. Made on 24 December 2026: iOS, English (U.S.), SKU `outdoors-ios-1`. Apple accepted the name `Tinestead: Hunting Simulator`. That is not a trademark check.
- [ ] **Stop: Paid Apps Agreement.** App Store Connect > Business. Sign it, then enter your bank and tax details yourself. Never send them to anyone in chat.
- [ ] Make the six purchases with the values in `PURCHASES.md`. Product IDs can never be changed or used again.

## TestFlight, on your own phone
- [x] Way A in `IOS_SETUP.md`. The first build, 1.0.0 (5), went to Apple on 24 December 2026.
- [ ] Wait for Apple's email that processing is done. Read any warning in it.
- [ ] App Store Connect > your app > TestFlight > Internal Testing > + > add yourself. Internal testers need no review.
- [ ] Install Apple's TestFlight app on the iPhone, open the invitation, install the game.
- [ ] Play with the list below. To report something in TestFlight, take a screenshot in the game and tap Share Beta Feedback.

### What to try on a real phone
Nobody has been able to test these yet.
- [ ] Can you hear the game, with the silent switch on and off? Do the animal calls sound right?
- [ ] Play 30 minutes in Africa. Does it stay smooth? Does the phone get hot? How much battery does it use?
- [ ] Aim with your thumbs. Is any button too small or under the notch?
- [ ] In a hunt, press the side button, wait ten minutes, come back.
- [ ] In a hunt, swipe the app away. Open it again. Does it offer to go back?
- [ ] Settings > Saved careers > Save to a file, then load that file.
- [ ] Bring your career from the website: copy its save code there, paste it here.
- [ ] Turn on Airplane Mode and play.
- [ ] Shop > Tokens and looks. Purchases are free in TestFlight. Buy each one, trade tokens, delete the game, install it again: are the tokens still there, and does Restore bring the packs back?
- [ ] Turn the phone while playing. Try an iPad if you can borrow one.

## Before you submit
- [ ] Put `privacy.html` online (a merge into `main`), open its address, and read it once more.
- [ ] Choose a support address where people can reach you.
- [ ] App Store Connect > App Information: category, age rating questions, content rights ("does not contain third-party content" is not right, because of the open-source parts: say yes, and that you have the rights).
- [ ] App Privacy: "No, we do not collect data from this app". Add the policy address.
- [ ] Pricing and Availability: free, and the countries you want.
- [ ] Paste the texts from `APP_STORE_METADATA.md`.
- [ ] Upload the screenshots from `APP_STORE_ASSETS/`. Compare them with your phone first.
- [ ] Choose the build that you tested. Add the review note. Add all six purchases to this first version, because Apple reviews the first ones together with the app.
- [ ] Set "Version Release" to **Manually release this version**, so that nothing goes public by itself.
- [ ] **Stop: Add for Review, then Submit.** Only you press this.

## After approval
- [ ] **Stop: Release This Version.** Only you press this.

## Pictures Apple asks for
| Device | Size | Needed |
|---|---|---|
| iPhone 6.9 inch | 2868 x 1320, sideways | Yes |
| iPad 13 inch | 2752 x 2064, sideways | Yes, because the app runs on iPad |
1 to 10 of each, PNG or JPEG, without transparency. A preview video is optional and not made: Apple wants it recorded on a device.
