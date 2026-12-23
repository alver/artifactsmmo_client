// W-01 (docs/arch/checks.md): `npm run land` (scripts/work/land.mjs) and the heavy lock (scripts/work/heavy.mjs) on a
// throwaway repository in the temp dir — a bare `origin.git`, its clone `live` on `rework` (the live folder), and two
// worktrees of it, `fleet` and `season` (the copies); its `npm run check` a stub that fails while `docs/bad.md` exists.
// Every refusal of the landing, a landing beside the chat's open files, docs after the gate, a row each copy adds to
// docs/tasks.md, two landings at once; two heavy runs at once, the holder killed. Nothing touches this repository.
import { execFileSync, spawn, spawnSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LAND = fileURLToPath(new URL("./work/land.mjs", import.meta.url));
const HEAVY = new URL("./work/heavy.mjs", import.meta.url).href;
const T = mkdtempSync(path.join(os.tmpdir(), "ammo-land-"));
const [ORIGIN, LIVE, FLEET, SEASON] = ["origin.git", "live", "fleet", "season"].map((d) => path.join(T, d));
const who = { GIT_AUTHOR_NAME: "check", GIT_AUTHOR_EMAIL: "check@localhost", GIT_COMMITTER_NAME: "check", GIT_COMMITTER_EMAIL: "check@localhost" };
const env: NodeJS.ProcessEnv = { ...process.env, ...who, AMMO_HEAVY_LOCK: path.join(T, "heavy.lock") };
delete env.AMMO_HEAVY_HELD; // the gate's: these processes take the lock for themselves

const git = (cwd: string, ...a: string[]): string => execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", env, stdio: "pipe" }).trim();
const put = (dir: string, file: string, text: string): void => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const text = (dir: string, file: string): string => readFileSync(path.join(dir, file), "utf8");
const commit = (dir: string, file: string, body: string): void => {
  put(dir, file, body);
  git(dir, "add", file);
  git(dir, "commit", "-q", "-m", file);
};
const green = (dir: string): void => writeFileSync(path.join(git(dir, "rev-parse", "--absolute-git-dir"), "ammo-gate"), git(dir, "rev-parse", "HEAD"));
const land = (dir: string, ...a: string[]): { code: number | null; out: string } => {
  const r = spawnSync(process.execPath, [LAND, ...a], { cwd: dir, encoding: "utf8", env });
  return { code: r.status, out: `${r.stdout}${r.stderr}`.trim() };
};
let bad = 0;
const check = (what: string, ok: boolean, detail = ""): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : ` — ${detail}`}`);
};
const refused = (what: string, r: { code: number | null; out: string }, re: RegExp): void =>
  check(`refused: ${what}`, r.code === 1 && re.test(r.out) && r.out.split("\n").length === 1, r.out);

// ── the throwaway repository ──────────────────────────────────────────────────────────────────────────────────────────
git(T, "init", "-q", "--bare", "-b", "rework", ORIGIN);
git(T, "clone", "-q", ORIGIN, LIVE);
git(LIVE, "symbolic-ref", "HEAD", "refs/heads/rework");
put(LIVE, "package.json", `{ "scripts": { "check": "node check.cjs" } }\n`);
put(LIVE, "check.cjs", `process.exit(require("fs").existsSync("docs/bad.md") ? 1 : 0);\n`);
put(LIVE, ".gitattributes", "docs/tasks.md merge=union\n");
put(LIVE, "docs/tasks.md", "| task | what |\n|---|---|\n| 1 | the base |\n");
put(LIVE, "docs/state.md", "the state\n");
put(LIVE, "src/a.ts", "a\n");
git(LIVE, "add", "-A");
git(LIVE, "commit", "-q", "-m", "base");
git(LIVE, "push", "-q", "-u", "origin", "rework");
git(LIVE, "worktree", "add", "-q", "-b", "fleet", FLEET);
git(LIVE, "worktree", "add", "-q", "-b", "season", SEASON);
const tops = (): string => [LIVE, ORIGIN].map((d) => git(d, "rev-parse", "rework")).join(" ");

// ── B.1: each refusal; --dry-run ──────────────────────────────────────────────────────────────────────────────────────
put(FLEET, "src/a.ts", "a, fleet's\n");
refused("uncommitted files in the copy", land(FLEET), /the copy has uncommitted files/);
git(FLEET, "commit", "-q", "-am", "fleet's a");
refused("the gate never green", land(FLEET), /the gate was not green on this code/);
green(FLEET);
const before = tops();
const dry = land(FLEET, "--dry-run");
check("--dry-run says what it would land and does nothing", dry.code === 0 && /would land 1 commit of fleet .* a restart is due/.test(dry.out) && tops() === before, dry.out);
git(LIVE, "switch", "-q", "-c", "side");
refused("the live folder not on rework", land(FLEET), /the live folder is not on rework/);
git(LIVE, "switch", "-q", "rework");
put(LIVE, "src/a.ts", "a, an edit in the live folder\n");
refused("a file it would change open in the live folder", land(FLEET), /the live folder has src\/a\.ts changed and uncommitted/);
git(LIVE, "checkout", "--", "src/a.ts");
put(LIVE, "src/b.ts", "untracked\n");
commit(FLEET, "src/b.ts", "b\n");
green(FLEET);
refused("a file it would add untracked in the live folder", land(FLEET), /the live folder has src\/b\.ts changed and uncommitted/);
rmSync(path.join(LIVE, "src/b.ts"));
commit(FLEET, "src/c.ts", "c\n");
refused("code changed since the gate", land(FLEET), /green on \w{7}; src\/c\.ts changed since: npm run check again/);
check("nothing landed by a refusal", tops() === before, tops());

// ── B.2, B.3: docs after the gate; a landing beside the chat's open files ─────────────────────────────────────────────
green(FLEET);
commit(FLEET, "docs/bad.md", "check-docs fails\n");
refused("docs after the gate, check-docs failing", land(FLEET), /docs changed since the gate and check-docs fails/);
git(FLEET, "rm", "-q", "docs/bad.md");
git(FLEET, "commit", "-q", "-m", "bad.md gone");
commit(FLEET, "tasks/1.report.md", "the report\n");
put(LIVE, "docs/state.md", "the state, as the chat left it\n");
put(LIVE, "tasks/2.md", "the chat's next task\n");
const landed = land(FLEET);
check("a landing: docs after the gate need check-docs alone; one line, the restart",
  landed.code === 0 && /^land: landed 6 commits of fleet \(\w{7}\.\.\w{7}\) into rework — a restart is due; pushed to origin\/rework$/.test(landed.out), landed.out);
check("the live folder and origin at the copy's commit", tops() === `${git(FLEET, "rev-parse", "HEAD")} ${git(FLEET, "rev-parse", "HEAD")}`, tops());
check("the chat's open files in the live folder unchanged",
  text(LIVE, "docs/state.md") === "the state, as the chat left it\n" && text(LIVE, "tasks/2.md") === "the chat's next task\n" && text(LIVE, "src/c.ts") === "c\n");
const docs = land(FLEET);
check("nothing more to land", docs.code === 0 && /nothing to land/.test(docs.out), docs.out);
commit(SEASON, "docs/s.md", "season's\n");
green(SEASON);
refused("the copy's branch without rework's top", land(SEASON), /season does not hold rework's top \w{7}: merge rework in, first/);

// ── B.5: two copies each add a row to docs/tasks.md ───────────────────────────────────────────────────────────────────
commit(FLEET, "docs/tasks.md", `${text(FLEET, "docs/tasks.md")}| 2 | fleet's row |\n`);
green(FLEET);
const f2 = land(FLEET);
check("fleet's row landed, no restart", f2.code === 0 && /landed 1 commit .* — no restart;/.test(f2.out), f2.out);
commit(SEASON, "docs/tasks.md", `${text(SEASON, "docs/tasks.md")}| S | season's row |\n`);
const merge = spawnSync("git", ["-C", SEASON, "merge", "-q", "--no-edit", "rework"], { encoding: "utf8", env });
green(SEASON);
const s2 = land(SEASON);
const rows = text(LIVE, "docs/tasks.md");
check("both rows in docs/tasks.md, merged without a conflict",
  merge.status === 0 && s2.code === 0 && rows.includes("| 2 | fleet's row |") && rows.includes("| S | season's row |") && !rows.includes("<<<<"), `${merge.stderr}${s2.out}`);

// ── B.4: two landings at once — the second waits, then finds rework moved ─────────────────────────────────────────────
git(FLEET, "merge", "-q", "--ff-only", "rework");
commit(FLEET, "docs/f3.md", "fleet's\n");
green(FLEET);
commit(SEASON, "docs/s3.md", "season's\n");
green(SEASON);
put(ORIGIN, "hooks/pre-receive", "#!/bin/sh\nsleep 3\n"); // a slow push holds the first landing
const out = (c: ChildProcess): { text: string } => {
  const o = { text: "" };
  c.stdout?.on("data", (d) => (o.text += d));
  c.stderr?.on("data", (d) => (o.text += d));
  return o;
};
const both = await Promise.all([FLEET, SEASON].map((dir) => new Promise<{ code: number | null; out: string }>((done) => {
  const c = spawn(process.execPath, [LAND], { cwd: dir, env });
  const o = out(c);
  c.on("close", (code) => done({ code, out: o.text.trim() }));
})));
const [won, lost] = both[0].code === 0 ? both : [both[1], both[0]];
check("two landings at once: one lands, the other waits for it, then is told to merge rework in",
  won.code === 0 && /landed 1 commit/.test(won.out) && lost.code === 1 && /waiting for pid \d+ — npm run land/.test(lost.out) && /merge rework in, first/.test(lost.out),
  `${both[0].out} | ${both[1].out}`);
rmSync(path.join(ORIGIN, "hooks/pre-receive"));

// ── D: two heavy runs at once; the holder killed, the other goes on ───────────────────────────────────────────────────
const until = (test: () => boolean, sec: number): Promise<boolean> => new Promise((done) => {
  const t0 = Date.now();
  const tick = setInterval(() => {
    if (test() || Date.now() - t0 > sec * 1000) {
      clearInterval(tick);
      done(test());
    }
  }, 100);
});
const runs = [0, 1].map(() => spawn(process.execPath, ["--input-type=module", "-e",
  `const { heavy } = await import(${JSON.stringify(HEAVY)}); await heavy("a heavy run"); console.log("held"); setInterval(() => {}, 1000);`], { env }));
const outs = runs.map(out);
const one = await until(() => outs.filter((o) => o.text.includes("held")).length === 1 && outs.some((o) => /waiting for pid \d+ — a heavy run/.test(o.text)), 20);
check("two heavy runs at once: one holds, the other waits and says for whom", one, outs.map((o) => o.text).join(" | "));
const holder = outs.findIndex((o) => o.text.includes("held"));
const other = outs[1 - holder];
runs[holder].kill();
const on = await until(() => /took over the lock of pid \d+ \(a heavy run\), dead/.test(other.text) && other.text.includes("held"), 20);
check("the holder killed, the other takes the lock and goes on", on, other.text);
runs[1 - holder].kill();
await until(() => runs.every((r) => r.exitCode !== null || r.signalCode !== null), 10);

rmSync(T, { recursive: true, force: true });
check("the throwaway repository removed", !existsSync(T));
console.log(bad ? `FAILED (${bad})` : "OK");
process.exit(bad ? 1 : 0);
