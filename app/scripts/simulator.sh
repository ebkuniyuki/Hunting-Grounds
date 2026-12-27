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
  # Going to the home screen must write the career
  xcrun simctl launch "$dev" com.apple.Preferences > /dev/null || true; sleep 6
  box=$(xcrun simctl get_app_container "$dev" "$id" data); file="$box/Library/Application Support/Careers/career-1.json"
  if [ -s "$file" ] && python3 -c "import json,sys; json.loads(json.load(open(sys.argv[1]))['s'])" "$file"; then echo "$kind: career file written, $(wc -c < "$file") bytes"; else echo "::error::$kind: no readable career file"; bad=1; fi
  xcrun simctl shutdown "$dev" || true
done
exit $bad
