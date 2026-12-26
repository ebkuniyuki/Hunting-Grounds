# Privacy and Apple's rules

Read against Apple's App Review Guidelines as updated 16 October 2026. "Checked" means I tested it or saw it in the code. "Not checked" means nobody has.

## Privacy
| Question in App Store Connect | Answer |
|---|---|
| Do you or your partners collect data from this app? | **No.** The label becomes "Data Not Collected" |
| Tracking | No |
| Privacy policy address | Required. https://ebkuniyuki.github.io/Hunting-Grounds/privacy.html |

Why "No" is true: the app itself makes no web requests and has no analytics or ad code, no account and no permissions. Purchases go through Apple, on the device. Nothing about them is sent to you or anyone else by the app. A test fails if the page asks for any web address. The privacy manifest `PrivacyInfo.xcprivacy` says the same.

The age check below does not change this answer. Apple counts data as collected when it leaves the device, and the age group stays on it.

**What you must do for the policy.** It has to be on the web before you submit.
1. Read `privacy.html` and change anything you do not agree with. It is a draft, not legal advice.
2. It has been online at that address since 24 December 2026, with the age check explained since 25 December. A change to `privacy.html` has to go to `main` to show there.
3. Decide how people can reach you. The draft uses the public issues page. Apple wants a support address where people can really contact you, so a separate email address made for the game would be safer.

## Checklist
| Guideline | What it asks | State |
|---|---|---|
| 1.1.2 Animals | No realistic pictures of animals being killed or hurt that would be objectionable | **A reviewer's judgment.** No gore: an animal lies down, and blood is small marks on the ground. Hunting games are on the store. Protected animals can only be photographed. The review note explains this |
| 1.1.3 Weapons | No real weapon sales or illegal use | Fine. Invented rifles, no links to shops |
| 1.3 / age rating | Honest answers | See `APP_STORE_METADATA.md` |
| 2.1 Complete | No crashes, no placeholders | The page passes the tests in `TESTING_REPORT.md`. **Not checked on a real iPhone** |
| 2.3 Honest listing | Screenshots of the real app | Pictures come from the app's own page, drawn on a PC. **Replace them with pictures from a device or simulator if they differ** |
| 2.3.7 Name | 30 characters at most, unique | 28 characters. No other app by the name Tinestead was found on 24 December 2026 |
| 2.5.1 Public APIs | Only Apple's public functions | Fine by reading the code. Apple's upload check has the last word |
| 2.5.2 Self-contained | No downloaded code | Fine. The whole game is in the app |
| 2.5.19 Nothing hidden | No hidden or undocumented features | Developer mode and the practice store are **cut out** of the app, not hidden. The build stops if any trace is left |
| 3.1.1 Purchases | Digital goods only through Apple, a way to restore them, bought credits never run out | Apple's StoreKit is the only way to pay. Tokens never expire. "Restore purchases" brings packs back. No random boxes. The practice store is not in the app. **Not checked with a real purchase** |
| 2.3.2 Honest about purchases | Say in the description that some things cost extra | Done in `APP_STORE_METADATA.md` |
| 4.2 More than a website | Must feel like an app | Works offline, own save files, share sheet, vibration, reacts to heat and Low Power Mode, screen stays on in a hunt, iPad and both directions. **Still a reviewer's judgment** |
| 5.1.1 Privacy policy | In App Store Connect and inside the app | In Settings > About this game. Needs the page to be live |
| 5.2 Other people's rights | Only content you may use | Renamed to Tinestead. Checked by our own research, not by an attorney. Everything else is in the licensing audit |
| Export rules | Encryption question | No encryption of its own. `ITSAppUsesNonExemptEncryption` is set to No |

## Age laws
Apple's page: https://developer.apple.com/support/age-assurance/ (read 24 December 2026). In some places an app must check the player's age group through Apple. Texas shares it for Apple Accounts made since 4 June 2026, California for accounts made from 1 January 2027. Utah, Louisiana and Alabama are "coming soon". Apple says this does not change App Review. You are responsible for following the law.

**What the app does** (added 24 December 2026)
- At every start it asks iOS whether a law applies to this player. If not, nothing more happens and nothing is shown.
- If one does, iOS tells the app an age range, such as 13 to 15. In some places iOS may ask the player first.
- **Under 13:** nothing on the "Tokens and looks" page can be bought. Things already paid for keep working. The rest of the game is the same.
- **13 to 17, and when iOS gives no answer:** buying works, with a line that says to ask a parent or guardian. In Texas, Apple itself asks the parent to approve every purchase.
- **18 and older:** no change.
- The range is never stored and never sent. It is only used on the page that costs real money.

**Checked against the law texts on 25 December 2026.** This is our own reading. The owner chose not to use an attorney, and none has checked it.

1. **Is the check enough? Yes, as we read it.** Texas (chapter 121, section 121.054) and California (Civil Code 1798.501) want the app to ask the store or iOS for the age group and to use the answer. The app asks at every start, stores nothing and shares nothing. Neither law tells a game to turn players of 13 to 17 away.
2. **Should buying be closed for 13 to 17, or when iOS gives no answer? No law here asks for that.** In Texas, Apple gets a parent's approval for every purchase by a minor. Closing it under 13 is stricter than the law. Texas protects a developer who relies in good faith on what the store reports (121.056).
3. **Is Apple's rating form enough? For the app, yes:** Texas accepts a widely used industry standard, applied in good faith. **For the seven purchases, one gap:** Texas also wants a rating and the reasons for each purchase, and Apple has no box for that. They are rated 13+ like the app: tokens only become game money, looks packs only change colors and patterns. Telling Apple so in the notes for the reviewer closes the gap as well as Apple's forms allow.

| State | From | What to know |
|---|---|---|
| Texas | In force since 4 June 2026 | A court case is still open. No final ruling was found |
| California | 1 January 2027 | No parent's approval needed. Installs from before that date must be asked before 1 July 2027; the app already asks |
| Alabama | 1 January 2027 | Apple has paused its tools there because the state's rules are not finished, so iOS may give no answer. A court challenge is open. Read Apple's page again before you submit |
| Utah | 6 May 2027 | Apple: coming soon |
| Louisiana | 1 July 2027 | Apple: coming soon |

The app keeps no list of states. It asks iOS, so new places count as soon as Apple switches them on. Alabama also says when an app may ask for the age group. Asking at every start fits California and Texas; look at it again when Alabama's rules are out.

**Children's privacy (COPPA):** the app collects nothing from anyone, so there is nothing about a child to ask consent for.

Sources: Texas SB 2420 (capitol.texas.gov), California Civil Code 1798.500 and on (as published by FindLaw, before the 2026 changes), Alabama HB161 (enrolled text), Apple's age assurance page.

**Later updates:** a law can ask for a parent's consent again after a "significant change", such as a new kind of purchase, a new age rating or new data. Version 1.0 has none. Check this before each update. Apple's tool for it is PermissionKit, and it is not built in.

## Not confirmed
- Apple's page about "required reason" functions could not be read from here. The app's own code and Capacitor's code use none that I know of. Apple emails after an upload if something is missing.
- **Xcode (confirmed on Apple's pages, 24 December 2026):** uploads need Xcode 26 since 28 April 2026, which this project uses. **From April 2027 uploads need the iOS 27 SDK (Xcode 27).** Any upload after that means moving to Xcode 27 and Capacitor 9.
- **Privacy page, 24 December 2026:** the address the app links to opens and shows the same text as `privacy.html`. Checked again on 25 December 2026 after the age check was added, and the game on the website was unchanged.

## Left for you
1. Done, and active since 25 December 2026: sign the **Paid Apps Agreement** in App Store Connect > Business, and fill in your bank and tax details there yourself. Apple needs it active before purchases can be submitted or sold.
2. For the European Union: say whether you are a "trader". Selling things makes this more likely. If yes, Apple shows your address or P.O. box, phone number and email publicly there. If you leave the EU out of the countries list, read what Apple still asks for.
3. Countries: check the hunting and weapon content rules before choosing every country. Starting with the US keeps it simple.
