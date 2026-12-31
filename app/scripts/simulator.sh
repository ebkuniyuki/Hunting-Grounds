#!/bin/bash
# Installs a simulator build on one iPhone and one iPad, starts it, checks that it stays open and that a career file is written, and takes pictures.
#   bash scripts/simulator.sh path/to/App.app
set -euo pipefail
app="$1"; id=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist"); mkdir -p shots; bad=0
# iOS before 26 has no DeclaredAgeRange. If the app insisted on it, it would not start there
case "$(otool -l "$app/App" | grep -B2 'DeclaredAgeRange.framework' || true)" in
  *LC_LOAD_WEAK_DYLIB*) echo "Age check: in the app, and older iOS can start without it";;
  *) echo "::error::DeclaredAgeRange is missing or not optional"; bad=1;;
esac
pick() { xcrun simctl list devices available -j | python3 -c "import json,sys
d=[x for r,l in sorted(json.load(sys.stdin)['devices'].items()) if 'iOS' in r for x in l if x['name'].startswith(sys.argv[1])]
print(d[-1]['udid'] if d else '')" "$1"; }
for kind in "iPhone" "iPad"; do
  dev=$(pick "$kind"); [ -n "$dev" ] || { echo "::warning::No $kind simulator here"; continue; }
  xcrun simctl boot "$dev" || true; xcrun simctl bootstatus "$dev" -b > /dev/null; xcrun simctl install "$dev" "$app"
  pid=$(xcrun simctl launch "$dev" "$id" | awk '{print $NF}'); sleep 3; xcrun simctl io "$dev" screenshot "shots/$kind-start.png"; sleep 40; xcrun simctl io "$dev" screenshot "shots/$kind-menu.png"
  ps -p "$pid" > /dev/null && echo "$kind: still running" || { echo "::error::$kind: the app closed by itself"; bad=1; }
  # Going to the home screen must write the career. On a slow Mac the game may still be loading when it is sent away, or the career files answered after more than
  # 8 seconds, and then this visit writes nothing at all (SAFE.start in dev/src/safe.js). So start the app anew once before calling it a fault, and always say so
  box=$(xcrun simctl get_app_container "$dev" "$id" data); file="$box/Library/Application Support/Careers/career-1.json"
  written() { [ -s "$file" ] && python3 -c "import json,sys; json.loads(json.load(open(sys.argv[1]))['s'])" "$file" 2> /dev/null; }
  leave() { xcrun simctl launch "$dev" com.apple.Preferences > /dev/null || true; for _ in 1 2 3 4 5 6 7 8 9 10; do sleep 3; written && return 0; done; return 1; }
  if leave; then echo "$kind: career file written, $(wc -c < "$file") bytes"
  else
    xcrun simctl io "$dev" screenshot "shots/$kind-left.png" || true
    ps -p "$pid" > /dev/null || { echo "::error::$kind: the app closed after it was left"; bad=1; }
    xcrun simctl terminate "$dev" "$id" || true; xcrun simctl launch "$dev" "$id" > /dev/null || { echo "::error::$kind: the app does not start a second time"; bad=1; }
    sleep 90; xcrun simctl io "$dev" screenshot "shots/$kind-again.png" || true
    if written; then echo "::warning::$kind: nothing written on the first visit, but a career file was there before the second one ended. Look into it"
    elif leave; then echo "::warning::$kind: career file written only on the second visit, $(wc -c < "$file") bytes. Look into it"
    else echo "::error::$kind: no readable career file, also not on a second visit"; ls -la "$box/Library/Application Support" "$box/Library/Application Support/Careers" || true; bad=1; fi
  fi
  xcrun simctl shutdown "$dev" || true
done
exit $bad
