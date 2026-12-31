// S10-17 (F): the sandbox's home to rework's top, a fast-forward only (scripts/sandbox/README.md). In the home alone (its .env names
// the sandbox). Once the merge is sure: the home's catalog (the sandbox's, in public/data) back to rework's, the merge, npm ci when
// package-lock.json changed (or an install was cut short). S10-21: `update()` is start.mjs's first step; a refusal is one line and
// the start goes on with what the home holds, but a failed npm ci (node_modules emptied) stops it. The home's own stage.json is no change of its own: the sparse checkout leaves the
// path out and `sparse.expectFilesOutsideOfPatterns` keeps git from taking the file in, so the check and the merge never see it
// and the live folder's file never comes. Run by update.cmd: start.mjs, which updates first, then the console's restart line.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseEnv } from "node:util";

const HOME = fileURLToPath(new URL("../..", import.meta.url));
const git = (...args) => spawnSync("git", args, { cwd: HOME, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); // a refusal is its one line
/** The home to rework's top: "refused: …" or what it did, in one line; `moved` when HEAD moved; `stop` when the home cannot start. */
export function update() {
  const no = (line) => ({ line: `refused: ${line}`, moved: false });
  let env = {};
  try {
    env = parseEnv(readFileSync(`${HOME}/.env`, "utf8"));
  } catch {
    /* no .env: not a home */
  }
  if (env.AMMO_API?.replace(/\/+$/, "") !== "https://api.sandbox.artifactsmmo.com") return no("not the sandbox's home — its .env names no sandbox address");
  git("config", "sparse.expectFilesOutsideOfPatterns", "true"); // the home's own stage.json stays out of the index (S10-21),
  git("update-index", "--skip-worktree", "stage.json"); // and the path out of the check and the merge, whoever read the index before
  if (git("fetch", "-q", "origin", "rework").status) return no("git fetch origin rework failed");
  const was = git("rev-parse", "--short", "HEAD").stdout.trim();
  if (git("diff", "--quiet", "HEAD", "--", ".", ":(exclude)public/data").status) return no("the home has changes of its own — git status shows them");
  if (git("merge-base", "--is-ancestor", "HEAD", "origin/rework").status) return no("the home holds commits rework does not — not a fast-forward");
  const moved = git("rev-parse", "HEAD").stdout !== git("rev-parse", "origin/rework").stdout;
  const install = !!git("diff", "--quiet", "HEAD", "origin/rework", "--", "package-lock.json").status || !existsSync(`${HOME}/node_modules/.package-lock.json`);
  if (!moved && !install) return { line: `at rework's ${was}, as it stands`, moved };
  if (moved) git("checkout", "-q", "--", "public/data"); // the sandbox's catalog comes again in the start
  if (moved && git("merge", "-q", "--ff-only", "origin/rework").status) return no("git merge --ff-only failed");
  if (install && spawnSync("npm ci", { cwd: HOME, stdio: "inherit", shell: true }).status) return { line: "npm ci failed — run update.cmd again once the network is up", moved, stop: true };
  return { line: `${was} → rework's ${git("rev-parse", "--short", "HEAD").stdout.trim()}${install ? ", npm ci" : ""}`, moved };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const failed = spawnSync(process.execPath, [`${HOME}/scripts/sandbox/start.mjs`], { stdio: "inherit" }).status;
  const at = git("rev-parse", "--short", "HEAD").stdout.trim(), top = git("rev-parse", "--short", "origin/rework").stdout.trim();
  console.log(`the home is at ${at}${at === top ? ", rework's top" : `, not rework's top ${top} (the update's line above)`}${failed ? "; the start's step failed (its line above)" : ": restart the sandbox's console (Ctrl+C, then Enter)"}`);
}
