#!/bin/bash
# Task 123: s9.sh <tree> <out>: every fixture's decisions (scripts/season/s9-decisions.mts's rows), 14 shards side by side, ~80 s; then diff two
HERE=$(cd "$(dirname "$0")" && pwd -W)
cd "$1" || exit 1
for i in $(seq 0 13); do ROOT="$1" SHARD=$i/14 OUT="$2.$i" node --import tsx --disable-warning=ExperimentalWarning $HERE/s9shard.mts & done; wait
cat "$2".* | sort > "$2"; rm "$2".*; wc -l "$2"
