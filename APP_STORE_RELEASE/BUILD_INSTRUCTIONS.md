# Build commands

## On any computer with Node 24
```
cd dev  && npm install      # once
cd app  && npm ci           # once
cd dev  && node build.mjs            # the website: index.html and sw.js
cd dev  && node build.mjs app        # the app's page: app/www/index.html
cd dev  && node build.mjs apptest    # the same page for tests: dev/test/out/app.html
cd dev  && node test/apphost.mjs     # tests the app's page with a stand-in for the phone
cd app  && node art/icon.mjs         # draws the icon and emblem again
```
`node build.mjs app` stops with an error if developer mode, the practice store or the website's install parts are still in the page.

## On a Mac
Copy the page into the app. Do this after every change to the game:
```
cd app && npm run sync
```
Build for a simulator, without signing:
```
cd app/ios/App
xcodebuild -project App.xcodeproj -scheme App -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath ../../build CODE_SIGNING_ALLOWED=NO build
cd ../.. && bash scripts/simulator.sh build/Build/Products/Release-iphonesimulator/App.app
```
Production archive and upload, in Xcode: choose "Any iOS Device" at the top > Product > Archive > Distribute App > App Store Connect > Upload.

The same from the command line, with your team ID in `Local.xcconfig`:
```
cd app/ios/App
xcodebuild -project App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath ../../build/App.xcarchive -allowProvisioningUpdates archive
xcodebuild -exportArchive -archivePath ../../build/App.xcarchive -exportOptionsPlist ExportOptions.plist -exportPath ../../build/out -allowProvisioningUpdates
```
`ExportOptions.plist` uploads. For a file on disk instead, change `destination` from `upload` to `export`.

## A new version
1. Change `version` in `app/app.json`. Add 1 to `build` for every upload, even of the same version. The cloud build numbers itself.
2. `npm run sync`, then archive again.

## State of these commands
| Command | Run? |
|---|---|
| Everything under "On any computer" | Yes, on this PC |
| Everything under "On a Mac" | The simulator build and `simulator.sh`: yes, on a Mac at GitHub on 24 December 2026. Signing, archiving and uploading: **no** |
