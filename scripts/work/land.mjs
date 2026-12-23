// npm run land [-- --dry-run] — W-01: the only way code reaches the live folder. Run in a copy (a git worktree of the live
// folder, the main worktree): the live folder's `rework` fast-forwarded to the copy's branch, then pushed to origin/rework.
// It refuses, in one line, when: the copy has uncommitted files; the live folder is not on rework; the copy's branch does
// not hold rework's top; the gate was not green on this code; a file it would change is changed or untracked in the live
// folder. The gate was green: scripts/check.mts, a whole green run (its typecheck first) on a clean tree, wrote its commit
// into `<the copy's git dir>/ammo-gate`; since then only DOCS changed, and check-docs passes now. One landing at a time
// (`ammo-land.lock` in the common git dir). It starts, stops and builds nothing, and never forces a push. --dry-run: the
// same refusals and the line it would land, nothing done.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { hold } from "./heavy.mjs";

const dry = process.argv.includes("--dry-run");
const git = (cwd, ...a) => execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8" }).trimEnd(); // not trim(): a status line starts with a space
const lines = (s) => s.split("\n").filter(Boolean);
const stop = (why) => {
  console.log(`land: refused — ${why}`);
  process.exit(1);
};
const DOCS = (f) => /^(docs|tasks|watch)\//.test(f) || f.endsWith(".md") || f === "stage.json";
const LOADED = (f) => /^(src|public\/data)\//.test(f) || f === "package.json"; // what the running service loads

const HERE = git(".", "rev-parse", "--show-toplevel");
const common = git(HERE, "rev-parse", "--path-format=absolute", "--git-common-dir");
const LIVE = path.dirname(common);
if (path.resolve(HERE) === path.resolve(LIVE)) stop("this is the live folder: land from a copy");
await hold(path.join(common, "ammo-land.lock"), `npm run land (${path.basename(HERE)})`);

if (git(HERE, "status", "--porcelain")) stop("the copy has uncommitted files");
if (git(LIVE, "rev-parse", "--abbrev-ref", "HEAD") !== "rework") stop("the live folder is not on rework");
const branch = git(HERE, "rev-parse", "--abbrev-ref", "HEAD");
const head = git(HERE, "rev-parse", "HEAD"), top = git(HERE, "rev-parse", "rework");
if (spawnSync("git", ["-C", HERE, "merge-base", "--is-ancestor", top, head]).status !== 0)
  stop(`${branch} does not hold rework's top ${top.slice(0, 7)}: merge rework in, first`);
if (head === top) {
  console.log(`land: nothing to land, ${branch} is rework`);
  process.exit(0);
}

const mark = path.join(git(HERE, "rev-parse", "--absolute-git-dir"), "ammo-gate");
const green = existsSync(mark) ? readFileSync(mark, "utf8").trim() : "";
if (!green) stop("the gate was not green on this code: npm run check, the whole run, on a clean tree");
const since = lines(git(HERE, "diff", "--name-only", green, head));
const code = since.filter((f) => !DOCS(f));
if (code.length) stop(`the gate was green on ${green.slice(0, 7)}; ${code[0]}${code.length > 1 ? ` and ${code.length - 1} more` : ""} changed since: npm run check again`);
if (since.length && spawnSync("npm run check -- check-docs", { cwd: HERE, shell: true, stdio: "ignore" }).status !== 0)
  stop("docs changed since the gate and check-docs fails: npm run check -- check-docs");

const changes = lines(git(HERE, "diff", "--name-only", top, head));
const open = lines(git(LIVE, "status", "--porcelain", "--untracked-files=all")).map((l) => l.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""));
const clash = changes.filter((f) => open.includes(f));
if (clash.length) stop(`the live folder has ${clash.join(", ")} changed and uncommitted`);

const n = lines(git(HERE, "rev-list", `${top}..${head}`)).length;
const what = `${n} commit${n === 1 ? "" : "s"} of ${branch} (${top.slice(0, 7)}..${head.slice(0, 7)}) into rework — ${changes.some(LOADED) ? "a restart is due" : "no restart"}`;
if (dry) {
  console.log(`land: would land ${what}`);
  process.exit(0);
}
git(LIVE, "merge", "--ff-only", "-q", head);
const push = spawnSync("git", ["-C", LIVE, "push", "-q", "origin", "rework"], { encoding: "utf8" });
if (push.status !== 0) {
  console.log(`land: landed ${what}; the push failed: ${push.stderr.trim().split("\n").pop()}`);
  process.exit(1);
}
console.log(`land: landed ${what}; pushed to origin/rework`);
