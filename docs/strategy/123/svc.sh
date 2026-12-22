#!/bin/bash
# Task 123: svc.sh <name> <stage-patch-json> <port> [<event>]: 118's zero-call run from its own scratch tree of this task's files
N=$1; PATCH=$2; PORT=$3; EV=${4:-}; T=D:/Temp/ammo-123/svc; S=D:/Temp/ammo-123/base/v/live-$N; O=$T/run-$N; P=g:/alex/projects/artifactsmmo
rm -rf "$S" "$O"; mkdir -p "$S/public" "$S/dist" "$O"; cp -r $P/src $P/package.json $P/tsconfig.json "$S/"; cp -r $P/public/data "$S/public/"; cp $P/dist/index.html "$S/dist/" 2>/dev/null
cp $T/seed.db $O/test.db
node -e 'const fs=require("fs");const st=JSON.parse(fs.readFileSync("g:/alex/projects/artifactsmmo/stage.json","utf8"));const p=JSON.parse(process.argv[1]);
st.stages=st.stages.map(s=>s.name.startsWith("5")?{...s,...p,pieces:[...s.pieces,...(p.pieces??[])],bids:{...s.bids,...(p.bids??{})}}:s);fs.writeFileSync(process.argv[2]+"/stage.json",JSON.stringify(st,null,1));' "$PATCH" "$S"
mkdir -p $S/logs/port-$PORT/journal; cp $P/logs/journal/2026-12-2[012].jsonl $P/logs/journal/2026-12-1[6-9].jsonl $S/logs/port-$PORT/journal/
(cd $S && exec env PORT=$PORT TOKEN=mock MOCK_SNAPSHOT=$T/snap.json MOCK_EVENT=$EV node --import file:///g:/alex/projects/artifactsmmo/docs/strategy/118/mock.mjs --import tsx --experimental-webstorage --localstorage-file=$O/test.db --disable-warning=ExperimentalWarning src/server/main.ts) > $O/out.log 2>&1 &
PID=$!; sleep 150
W=$(cat /proc/$PID/winpid 2>/dev/null); [ -n "$W" ] && taskkill //PID $W //T //F > /dev/null; sleep 1
cp -r $S/logs/port-$PORT $O/logs; echo "run $N done"
