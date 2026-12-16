// the scratch seed: no step in flight (every hero decides at boot under the scratch stage)
const pl = JSON.parse(localStorage.getItem("ammo:v1:planner"));
console.log("current before:", Object.keys(pl.current ?? {}).join(","));
pl.current = {};
localStorage.setItem("ammo:v1:planner", JSON.stringify(pl));
const q = localStorage.getItem("ammo:v1:queues");
console.log("queues key:", q ? "present" : "absent", "| token:", localStorage.getItem("ammo:v1:token") != null);
