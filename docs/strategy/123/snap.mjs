// Task 123: the zero-call mock's snapshot and an empty queue from the scratch seed (no token in it; run with node's webstorage on the seed)
import { readFileSync, writeFileSync } from "node:fs";
localStorage.setItem("ammo:v1:queues", "{}"); localStorage.setItem("ammo:v1:queue", "{}");
const st = JSON.parse(localStorage.getItem("ammo:v1:state")), w = JSON.parse(readFileSync("D:/Temp/ammo-123/world.json", "utf8")).world;
writeFileSync("D:/Temp/ammo-123/svc/snap.json", JSON.stringify({ characters: st.characters, bankDetails: st.bankDetails, bankItems: st.bankItems, account: st.account, mockAchievements: w.achievements }));
console.log("chars", Object.keys(st.characters).join(","), "bank codes", st.bankItems.length, "gold", st.bankDetails.gold, "| keys", Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).join(" "));
