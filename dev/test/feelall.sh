#!/bin/sh
# Runs test/feel.mjs for several "mission style" pairs, four at a time: sh test/feelall.sh "sf_impala walk" "sf_kudu run" ...
i=0; for a in "$@"; do i=$((i+1)); n=$(echo "$a" | tr ' ' _); (timeout 115 node test/feel.mjs $a 700 > "test/out/f_$n.txt" 2>&1 || echo "exit $?" >> "test/out/f_$n.txt") & [ $((i % 4)) -eq 0 ] && wait; done; wait
for a in "$@"; do head -1 "test/out/f_$(echo "$a" | tr ' ' _).txt" | cut -c1-600; tail -1 "test/out/f_$(echo "$a" | tr ' ' _).txt" | grep -v "no page"; done
