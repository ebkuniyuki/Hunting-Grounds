#!/bin/bash
# vid/go.sh every shot...   films shots side by side and makes contact sheets
cd /home/user/hunting-grounds/dev; export HG_EXE=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome HG_PAGE=$PWD/test/out/app.html HG_OUT=/tmp/v
E=$1; shift; printf '%s\n' "$@" | xargs -P 4 -I{} sh -c "timeout 1500 node vid/cap.mjs {} $E 2>&1 | cut -c1-500 | head -12; ffmpeg -v error -y -i /tmp/v/{}/%04d.jpg -vf scale=200:-1,tile=9x3 -frames:v 1 /tmp/v/s_{}.jpg"
