// Task 118 (117's mksnap.mjs): the zero-call mock's snapshot from the scratch seed (no token in it) and world.json (its achievements)
import { readFileSync, writeFileSync } from "node:fs";
const st = JSON.parse(localStorage.getItem("ammo:v1:state"));
const w = JSON.parse(readFileSync("D:/Temp/ammo-118/world.json", "utf8")).world;
writeFileSync("D:/Temp/ammo-118/snap.json", JSON.stringify({ characters: st.characters, bankDetails: st.bankDetails, bankItems: st.bankItems, account: st.account, mockAchievements: w.achievements }));
console.log("chars", Object.keys(st.characters).join(","), "bank codes", st.bankItems.length, "gold", st.bankDetails.gold, "achievements", w.achievements.length);
