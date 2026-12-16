#!/bin/bash
# one zero-call scratch run: svc.sh <name> <stage-patch-json> <port> — the project's stage.json with stage 5 patched (its `add` appended to
# achievements) into the scratch tree, a fresh copy of the seed, the service from the scratch tree for 240 s, then stopped (its own pid).
set -u
N=$1; PATCH=$2; PORT=$3; S=D:/Temp/ammo-116/svc; O=D:/Temp/ammo-116/run-$N
mkdir -p $O && cp $S/test.db $O/test.db; [ -f $S/test.db-wal ] && cp $S/test.db-wal $O/test.db-wal
node -e '
const fs=require("fs");const st=JSON.parse(fs.readFileSync("g:/alex/projects/artifactsmmo/stage.json","utf8"));const p=JSON.parse(process.argv[1]);
st.stages=st.stages.map(s=>s.name.startsWith("5")?{...s,...p,add:undefined,achievements:[...s.achievements,...(p.add||[])]}:s);
fs.writeFileSync("D:/Temp/ammo-116/svc/stage.json",JSON.stringify(st,null,1));' "$PATCH"
rm -rf $S/logs/port-$PORT/raw $S/logs/port-$PORT/world; mkdir -p $S/logs/port-$PORT/journal; cp $S/logs/port-5199/journal/2026-12-*.jsonl $S/logs/port-$PORT/journal/ 2>/dev/null
cp g:/alex/projects/artifactsmmo/logs/journal/2026-12-1[0-6].jsonl $S/logs/port-$PORT/journal/ 2>/dev/null
node -e 'const fs=require("fs");const f=process.argv[1];const t0=Date.parse("2026-12-16T14:25:08.546Z");fs.writeFileSync(f,fs.readFileSync(f,"utf8").split("\n").filter(l=>{try{return Date.parse(JSON.parse(l).t)<=t0}catch{return false}}).join("\n")+"\n")' $S/logs/port-$PORT/journal/2026-12-16.jsonl
(cd $S && exec env PORT=$PORT TOKEN=mock MOCK_SNAPSHOT=D:/Temp/ammo-116/snap.json node --import file:///D:/Temp/ammo-116/mock.mjs --import tsx --experimental-webstorage --localstorage-file=$O/test.db --disable-warning=ExperimentalWarning src/server/main.ts) > $O/out.log 2>&1 &
PID=$!
sleep 240
W=$(cat /proc/$PID/winpid 2>/dev/null); [ -n "$W" ] && taskkill //PID $W //T //F > /dev/null; sleep 2
rm -rf $O/logs; cp -r $S/logs/port-$PORT $O/logs
echo "run $N done: $(grep -c '"k":"step"' $O/logs/journal/2026-12-16.jsonl) step records in the day file"
