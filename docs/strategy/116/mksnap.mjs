// the zero-call mock's snapshot from the scratch seed (no token in it) and 116's world.json (its achievements)
import { readFileSync, writeFileSync } from "node:fs";
const st = JSON.parse(localStorage.getItem("ammo:v1:state"));
const w = JSON.parse(readFileSync("g:/alex/projects/artifactsmmo/docs/strategy/116/world.json", "utf8")).world;
writeFileSync("D:/Temp/ammo-116/snap.json", JSON.stringify({ characters: st.characters, bankDetails: st.bankDetails, bankItems: st.bankItems, account: st.account, mockAchievements: w.achievements }));
console.log("chars", Object.keys(st.characters).join(","), "bank codes", st.bankItems.length, "gold", st.bankDetails.gold, "achievements", w.achievements.length);
