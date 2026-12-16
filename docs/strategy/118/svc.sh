#!/bin/bash
# Task 118 (proof 3), 117's svc.sh: one zero-call scratch run — svc.sh <name> <tree> <stage-patch-json> <port> [<event>] [<journal line>]: the project's
# stage.json with stage 5 patched into the scratch tree (D:/Temp/ammo-118/start: the start's commit; D:/Temp/ammo-118/task: this task's files), a
# fresh copy of the token-free seed (no step in flight), the journal to the copy's newest line (20:29:49 UTC 12-16) and, given, one more line
# (a scratch `spend` record), the service from that tree for 240 s on the mock (every GET from snap.json, the event's merchant up when named,
# every POST refused), then stopped by its own pid.
set -u
N=$1; S=$2; PATCH=$3; PORT=$4; EV=${5:-}; LINE=${6:-}; T=D:/Temp/ammo-118; O=$T/run-$N
mkdir -p $O && cp $T/seed/test.db $O/test.db
node -e '
const fs=require("fs");const st=JSON.parse(fs.readFileSync("g:/alex/projects/artifactsmmo/stage.json","utf8"));const p=JSON.parse(process.argv[1]);
st.stages=st.stages.map(s=>s.name.startsWith("5")?{...s,...p}:s);
fs.writeFileSync(process.argv[2]+"/stage.json",JSON.stringify(st,null,1));' "$PATCH" "$S"
rm -rf $S/logs/port-$PORT; mkdir -p $S/logs/port-$PORT/journal
cp g:/alex/projects/artifactsmmo/logs/journal/2026-12-1[0-6].jsonl $S/logs/port-$PORT/journal/ 2>/dev/null
node -e 'const fs=require("fs");const f=process.argv[1];const t0=Date.parse("2026-12-16T20:29:49.819Z");fs.writeFileSync(f,fs.readFileSync(f,"utf8").split("\n").filter(l=>{try{return Date.parse(JSON.parse(l).t)<=t0}catch{return false}}).join("\n")+"\n"+(process.argv[2]?process.argv[2]+"\n":""))' $S/logs/port-$PORT/journal/2026-12-16.jsonl "$LINE"
(cd $S && exec env PORT=$PORT TOKEN=mock MOCK_SNAPSHOT=$T/snap.json MOCK_EVENT=$EV node --import file:///g:/alex/projects/artifactsmmo/docs/strategy/118/mock.mjs --import tsx --experimental-webstorage --localstorage-file=$O/test.db --disable-warning=ExperimentalWarning src/server/main.ts) > $O/out.log 2>&1 &
PID=$!
sleep 240
W=$(cat /proc/$PID/winpid 2>/dev/null); [ -n "$W" ] && taskkill //PID $W //T //F > /dev/null; sleep 2
rm -rf $O/logs; cp -r $S/logs/port-$PORT $O/logs
echo "run $N done: $(grep -c '"k":"step"' $O/logs/journal/2026-12-16.jsonl) step records in the day file"
