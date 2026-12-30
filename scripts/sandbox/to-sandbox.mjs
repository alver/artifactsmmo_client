// S10-17: --import preload — a fetch to the live game (https://api.artifactsmmo.com) goes to AMMO_API instead. A script that names the
// live address (the catalog's scripts/fetch-data.mjs, the season's scripts, the board watch) reads the sandbox only when told so by it:
//   node --import ./scripts/sandbox/to-sandbox.mjs scripts/fetch-data.mjs
const LIVE = "https://api.artifactsmmo.com", TO = new URL(process.env.AMMO_API).origin;
const real = globalThis.fetch;
globalThis.fetch = (url, init) => real(typeof url === "string" && url.startsWith(LIVE) ? TO + url.slice(LIVE.length) : url, init);
