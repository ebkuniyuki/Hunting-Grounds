# What is left for you

In order. Steps marked **Stop** need a decision that only you can make.

## The day you submit (written 26 December 2026)
**Do not submit build 11, or 9 or 7.** The ranch stops with an error in all three. The fix is ready on this PC and needs a new build.
1. Say yes to sending the fixed version to TestFlight. Building and sending has taken 5 to 7 minutes, then Apple processes it.
2. Install it and play for about 30 minutes: buy a ranch and open its pages, hunt in Africa with the sound on, put the app away and come back, try the purchases.
3. Sign in to App Store Connect. Four things there still have to change: the 20 screenshots (the uploaded ones show the old look), the notes for the reviewer (they say "Shop", the button is now "Outfitter"), the build, and the seven purchases, which must be added to version 1.0.
4. **Stop: Add for Review, then Submit.** Only you press this. Apple says it reviews at least 50% of apps within 24 hours and 90% within 48 hours, so the app cannot be public the same minute.
5. After approval, **Stop: Release This Version.** Only you press this.

## Before the first upload
- [ ] **Register tinestead.com now.** The new name has been public on GitHub since 24 December 2026, and the address was still not registered that day.
- [x] **The name.** On 25 December 2026 the owner chose Tinestead without an attorney, on our own research. No exact match was found. That lowers the risk but is not legal clearance.
- [x] The bundle ID: `io.github.ebkuniyuki.outdoors`, without the game's name in it.
- [x] Approve the first cloud build, which means uploading the `ios-release` branch. It shows whether the app compiles, using no secrets.
- [x] developer.apple.com: register the App ID (`IOS_SETUP.md`). Done on 24 December 2026, with no extra capabilities at first. Apple turns In-App Purchase on by itself, and the app uses it.
- [x] **Declared Age Range** is switched on for the same App ID (2026-12-24, confirmed after reloading Apple's page). The TestFlight build stops without it.
- [x] The app's page in App Store Connect. Made on 24 December 2026: iOS, English (U.S.), SKU `outdoors-ios-1`. Apple accepted the name `Tinestead: Hunting Simulator`. That is not a trademark check.
- [x] **Paid Apps Agreement.** App Store Connect > Business shows it as Active (checked 25 December 2026), so the purchases can be tested in TestFlight.
- [x] Make the seventh purchase, the Fall Camp pack, with the values in `PURCHASES.md`. Draft since 25 December 2026, not submitted.
- [x] Make the first six purchases with the values in `PURCHASES.md`. Drafts since 24 December 2026, not submitted. They only work once the agreement above says **Active**.

## TestFlight, on your own phone
- [x] Way A in `IOS_SETUP.md`. The first build, 1.0.0 (5), went to Apple on 24 December 2026.
- [x] Apple finished processing build 5 within minutes. Still read any warning in its email.
- [x] The second build, 1.0.0 (7), has the age check. It went to Apple on 24 December 2026, is processed and is in the Owner group.
- [x] Internal group "Owner", with you as the only tester. New builds reach it by themselves.
- [x] Install Apple's TestFlight app on the iPhone, open the invitation, install the game. Build 7 is installed, with no crashes reported (checked 25 December 2026).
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
- [ ] The age check, on iOS 26.2 or newer: Settings > Developer > Sandbox Apple Account > Manage > Age Assurance. Choose "Under 13", start the game again and open Shop > Tokens and looks: nothing can be bought. Choose "18+": everything can.
- [ ] Turn the phone while playing. Try an iPad if you can borrow one.

## Before you submit
- [x] `privacy.html` is online (`8f4e9cc` on `main`, 24 December 2026).
- [ ] Read it once more yourself. It is a draft, not legal advice.
- [x] The newer `privacy.html`, which explains the age check, is online (25 December 2026, `c87e574` on `main`; only that file changed).
- [x] The three age-law questions are answered from the law texts in `PRIVACY_AND_COMPLIANCE.md` (25 December 2026, not checked by an attorney).
- [ ] Tell Apple the age rating of the seven purchases in the notes for the reviewer (Texas asks for it).
- [ ] Just before you submit, read https://developer.apple.com/support/age-assurance/ again, above all Alabama.
- [ ] Choose a support address where people can reach you.
- [x] Content rights: "Yes, it contains third-party content, and I have the necessary rights" (saved 25 December 2026, because of the open-source parts).
- [x] App Store Connect > App Information: the age rating is saved as 13+, and 12+ on devices older than iOS 26 (25 December 2026). The answers are in `APP_STORE_METADATA.md`.
- [x] App Privacy: "No, we do not collect data from this app" is published, with the policy address (24 December 2026). If the app ever starts to send data anywhere, change this answer and the privacy page first.
- [x] Pricing and Availability: $0.00, United States only (saved 25 December 2026). Apple silicon Macs and Apple Vision Pro are switched off, because the game was never tried on either. You can switch them on later on the same page.
- [x] The texts, category and 20 screenshots are in the draft.
- [ ] Replace the 20 screenshots with the ones taken on 26 December 2026 (`iphone-medium/` and `ipad/`), and the five purchase pictures if you like. The uploaded ones show the old look.
- [ ] Replace the notes for the reviewer with the newer text in `APP_STORE_METADATA.md`.
- [ ] If the build has the test career (`dev/src/tester.js`), add to those notes: "Settings > Test career, code ALLMAPS, opens every map for testing. It appears only in TestFlight and review, never in the App Store version."
- [ ] Compare the screenshots with your phone. They were taken on a PC.
- [x] On the version page: copyright and the contact details for the reviewer (saved 25 December 2026, taken from the owner's Apple account).
- [ ] Choose the build that you tested. Add all seven purchases to this first version, because Apple reviews the first ones together with the app.
- [x] "Version Release" is set to **Manually release this version**, so nothing goes public by itself.
- [ ] **Stop: Add for Review, then Submit.** Only you press this.

## After approval
- [ ] **Stop: Release This Version.** Only you press this.

## Pictures Apple asks for
| Device | Size | Needed |
|---|---|---|
| iPhone, medium display | 2622 x 1206, sideways | Yes |
| iPhone, large display (6.9 inch) | 2868 x 1320, sideways | No |
| iPad 13 inch | 2752 x 2064, sideways | Yes, because the app runs on iPad |
1 to 10 of each, PNG or JPEG, without transparency. A preview video is optional and not made: Apple wants it recorded on a device.
