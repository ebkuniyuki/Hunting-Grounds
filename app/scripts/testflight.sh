#!/bin/bash
# Signs the app and sends it to App Store Connect, where TestFlight picks it up. It does not put it on the App Store.
# Runs on a Mac at GitHub with the four secrets of the "testflight" environment. Start it in app/ios/App.
# The archive is built unsigned and signed while exporting: signing the archive itself needs a registered iPhone or iPad.
# The logs of a public project can be read by others, so only error lines are shown, without names.
set -euo pipefail
tmp="${RUNNER_TEMP:-$(mktemp -d)}"; key="$tmp/asc.p8"
stop() { echo "::error::$1"; exit 1; }

for v in ASC_KEY ASC_KEY_ID ASC_ISSUER_ID TEAM_ID; do [ -n "${!v:-}" ] || stop "The secret for $v is missing"; done
id=$(printf '%s' "$ASC_KEY_ID" | tr -d '[:space:]'); issuer=$(printf '%s' "$ASC_ISSUER_ID" | tr -d '[:space:]'); team=$(printf '%s' "$TEAM_ID" | tr -d '[:space:]')
for v in "$id" "$issuer" "$team"; do echo "::add-mask::$v"; done
[[ "$issuer" =~ ^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$ ]] || stop "ASC_ISSUER_ID does not look like an Issuer ID (36 characters with four dashes)"
[[ "$id" =~ ^[A-Z0-9]{8,14}$ ]] || stop "ASC_KEY_ID does not look like a Key ID (about 10 capital letters and digits)"
[[ "$team" =~ ^[A-Z0-9]{10}$ ]] || stop "APPLE_TEAM_ID does not look like a Team ID (10 capital letters and digits)"
trap 'rm -f "$key"' EXIT; (umask 077; printf '%s\n' "$ASC_KEY" | tr -d '\r' > "$key")
openssl pkey -in "$key" -noout 2> /dev/null || stop "ASC_KEY is not a whole key. Paste everything in the .p8 file, with the BEGIN and END lines"

hide() { sed -E -e 's/([Tt]eam) "[^"]*"/\1 "(yours)"/g' -e 's/((Apple|iPhone|iOS) (Development|Distribution|Developer)): [^"(]*/\1: (yours) /g' -e 's/[[:alnum:]._+-]+@[[:alnum:].-]+/(email)/g'; }
run() { # run <name> <command...>: quiet when it works, the error lines when it does not
  local name="$1" log="$tmp/$1.log"; shift; echo "$name ..."
  if "$@" > "$log" 2>&1; then echo "$name: done"; return 0; fi
  { grep -iE "error:|ITMS-|Error Domain|not allowed|permission|agreement" "$log" || tail -5 "$log"; } | hide | sort -u | head -9 | cut -c1-600 | while read -r line; do echo "::error::$name: ${line//$PWD/}"; done
  exit 1
}
auth=(-allowProvisioningUpdates -authenticationKeyPath "$key" -authenticationKeyID "$id" -authenticationKeyIssuerID "$issuer")
opts() { cp ExportOptions.plist "$tmp/$1.plist"; /usr/libexec/PlistBuddy -c "Add :teamID string $team" -c "Set :destination $1" "$tmp/$1.plist"; }

run Build xcodebuild -project App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath "$tmp/App.xcarchive" CODE_SIGNING_ALLOWED=NO archive
# An unsigned app says nothing about the rights it needs, and the export only keeps rights that the app already names
run Rights codesign --force --sign - --entitlements App/App.entitlements "$tmp/App.xcarchive/Products/Applications/App.app"
opts export
run Sign xcodebuild -exportArchive -archivePath "$tmp/App.xcarchive" -exportOptionsPlist "$tmp/export.plist" -exportPath "$tmp/ipa" "${auth[@]}"

# Without its identifier the app could not reach the keychain, where paid tokens are kept
unzip -q "$tmp"/ipa/*.ipa -d "$tmp/look"; app=$(ls -d "$tmp"/look/Payload/*.app)
codesign --verify --deep --strict "$app" 2> /dev/null || stop "The signature on the app is not whole"
rights=$(codesign -d --entitlements - --xml "$app" 2> /dev/null || true); bundle=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")
[[ "$rights" == *"<key>application-identifier</key>"*"$team.$bundle"* ]] || stop "The signed app has no identifier of its own"
[[ "$rights" == *"beta-reports-active"* ]] || stop "The signed app is not marked for TestFlight"
[[ "$rights" == *"<key>com.apple.developer.declared-age-range</key>"* ]] || stop "The signed app may not ask for an age group. Switch on Declared Age Range for the app ID"
echo "Signature and rights: fine"

opts upload
run Upload xcodebuild -exportArchive -archivePath "$tmp/App.xcarchive" -exportOptionsPlist "$tmp/upload.plist" -exportPath "$tmp/out" "${auth[@]}"
echo "::notice::Build $(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$app/Info.plist") of version $(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Info.plist") was sent to App Store Connect"
