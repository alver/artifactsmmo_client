// S10-17 (F): the sandbox's home to rework's top, a fast-forward only (scripts/sandbox/README.md), run by update.cmd. In the home
// alone (its .env names the sandbox). Once the merge is sure: the home's catalog (the sandbox's, in public/data) back to rework's,
// the merge, npm ci when package-lock.json changed (or an install was cut short), then start.mjs brings the sandbox's catalog again.
// A refusal is one line.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
const stop = (line) => (console.log(`refused: ${line}`), process.exit(1));
const git = (...args) => spawnSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
let env = {};
try {
  env = parseEnv(readFileSync(".env", "utf8"));
} catch {
  /* no .env: not a home */
}
if (env.AMMO_API?.replace(/\/+$/, "") !== "https://api.sandbox.artifactsmmo.com") stop("not the sandbox's home — its .env names no sandbox address");
if (git("fetch", "-q", "origin", "rework").status) stop("git fetch origin rework failed");
if (git("diff", "--quiet", "HEAD", "--", ".", ":(exclude)public/data").status) stop("the home has changes of its own — git status shows them");
if (git("merge-base", "--is-ancestor", "HEAD", "origin/rework").status) stop("the home holds commits rework does not — not a fast-forward");
const install = !!git("diff", "--quiet", "HEAD", "origin/rework", "--", "package-lock.json").status || !existsSync("node_modules/.package-lock.json");
git("checkout", "-q", "--", "public/data");
if (git("merge", "-q", "--ff-only", "origin/rework").status) stop("git merge --ff-only failed");
if (install && spawnSync("npm ci", { stdio: "inherit", shell: true }).status) stop("npm ci failed — run update.cmd again");
if (spawnSync(process.execPath, ["scripts/sandbox/start.mjs"], { stdio: "inherit" }).status) stop("the start's step failed (its line above)");
console.log(`the home is at rework's ${git("rev-parse", "--short", "HEAD").stdout.trim()}: restart the sandbox's console (Ctrl+C, then Enter)`);
