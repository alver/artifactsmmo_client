const had = localStorage.getItem("ammo:v1:token") != null;
localStorage.removeItem("ammo:v1:token");
console.log("token key present before:", had, "after:", localStorage.getItem("ammo:v1:token") != null, "| keys:", localStorage.length);
