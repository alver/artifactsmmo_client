// The local game service: ONE Node process runs the whole engine — queue
// runners, the planner, every API call — and serves the browser UI, which is only
// a view: state streams to it over SSE (/events, state/synced.ts) and its edits
// and actions come back as POST /rpc (lib/remote.ts). Closing or crashing the
// tab no longer touches the runners.
//
// Started by scripts/serve.mjs (npm run dev / npm start), which restarts it
// when it exits. Storage is Node's built-in localStorage (the supervisor passes
// --localstorage-file=.ammo/storage.db), so the engine's persistence code runs
// unchanged. Binds 127.0.0.1 only — whoever reaches /rpc plays the account.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, watchFile, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { constants, setPriority } from "node:os";
import path from "node:path";
import { effect } from "@preact/signals";
import { expose, handlerFor } from "../lib/remote";
import { RUN, devlog, setDevlogSink } from "../lib/devlog";
import { fileSinks, journal, runInfo, setRunInfo, stackOnce } from "../lib/journal";
import { setDataReader } from "../catalog/load";
import { API_BASE, LIVE_API, hasToken, setApiBase, setToken } from "../api/client";
import { SYNCED } from "../state/synced";
import { boot } from "../state/sync";
import { queues } from "../state/queue";
import { setOutlookRunner } from "../state/outlook";
import { startLeaders } from "../state/leaders";
import { hydrateLast24 } from "../state/last24";
import { hydrateIncome } from "../state/income";
import { catalogReady, service } from "../state/store";
import { setStageText } from "../state/stage";
import { setDecideHook, setWedgeExit } from "../state/planner";

const PORT = Number(process.env.PORT) || 5173;
const DEV = process.argv.includes("--dev");
const ROOT = process.cwd();
try {
  process.loadEnvFile(path.join(ROOT, ".env"));
} catch {
  /* no .env: the stored token, if any */
}
// S10-17: the game's address, AMMO_API (the process's environment, then .env); unset, the live one. A home on another server writes
// logs/ as the live service does in its folder, whatever its port (scripts/sandbox/README.md)
if (process.env.AMMO_API) setApiBase(process.env.AMMO_API);
const SANDBOX = new URL(API_BASE).hostname !== new URL(LIVE_API).hostname;

// Orphan guard: when the supervisor dies (killed, not Ctrl+C), go with it.
process.on("disconnect", () => process.exit(0));
// Browser semantics: a stray rejection is logged, never fatal — a crash loop
// would cost a boot sync (5 reads of the ~300/hr budget) per restart.
process.on("unhandledRejection", (e) => report("unhandled rejection", e));
process.on("uncaughtException", (e) => report("uncaught exception", e));
// Task 120 (B.1): a throw's record names where it came from — 10 frames (Node's default) end inside a recursion before its base
Error.stackTraceLimit = 50;
/** A throw nobody caught: a raw line and a `server` record, the stack once an hour a message (lib/journal.ts stackOnce), its repeats
 *  the message alone. */
function report(what: string, e: unknown): void {
  const err = String(e), s = stackOnce(`server|${what}|${err}`, (e as Error)?.stack);
  console.error(`[server] ${what}:`, s ? e : err);
  devlog(`server ${what}: ${s ? `${(e as Error)?.stack ?? err}${s.n ? `\n  (${s.n} more since its stack)` : ""}` : `${err} (again: its stack within the hour)`}`);
  journal("server", { what, err, ...s });
}

// Task 120 (C): the watchdog's wedge (state/planner.ts) exits with its own code once the raw log's buffer and the state's save are
// written; scripts/serve.mjs restarts the service
setWedgeExit((code) => void setTimeout(() => process.exit(code), 2000));

// Task 016: the raw log into logs/raw/<day>/<HH>.log, the journal, the status and the day's World under logs/
// (lib/journal.ts fileSinks decides which file; a failed write is dropped there). logs/dev.log gets no more lines.
// A service on another port (a smoke test with throwaway storage) writes under logs/port-<N>/: never the real status.
const LOGS = PORT === 5173 || SANDBOX ? path.join(ROOT, "logs") : path.join(ROOT, "logs", `port-${PORT}`);
const dirs = new Set<string>();
const dirOf = (p: string): void => {
  const d = path.dirname(p);
  if (!dirs.has(d)) mkdirSync(d, { recursive: true });
  dirs.add(d);
};
setDevlogSink(fileSinks({
  append: (p, s) => (dirOf(p), appendFileSync(p, s)),
  replace: (p, s) => (dirOf(p), writeFileSync(`${p}.tmp`, s), renameSync(`${p}.tmp`, p)),
  exists: (p) => existsSync(p),
  list: (p) => (existsSync(p) ? readdirSync(p) : []),
  read: (p) => (existsSync(p) ? readFileSync(p, "utf8") : undefined),
}, LOGS));
const say = (line: string): void => { console.log(`[server] ${line}`); devlog(`server ${line}`); };
if (SANDBOX) say(`the game at ${API_BASE}, not the live one`); // S10-17 (E): the console's and the raw log's first line of the run

// Task 126 (A): the supervisor looks from outside (scripts/serve.mjs) — a beat over the IPC channel every 15 s from a plain timer,
// and one at each decision's start naming its hero (state/planner.ts setDecideHook) with a plain one as soon as the tick that decides returns (a
// microtask), so the last beat names a hero only when its decision never returned: the hang's record says who was being decided.
// A beat that cannot be sent is dropped: the channel is closing, and the `disconnect` handler exits.
const beat = (who?: string): void => {
  try {
    process.send?.({ beat: Date.now(), run: RUN, ...(who ? { who } : {}) }, undefined, {}, () => {});
  } catch {
    /* the channel is closing */
  }
};
setInterval(beat, 15_000);
setDecideHook((who) => (beat(who), queueMicrotask(beat)));
beat();
// the run before hung and was killed (serve.mjs passes its facts): the `hang` record, held until this run's `boot` (lib/journal.ts)
if (process.env.AMMO_HANG) {
  try {
    const h = JSON.parse(process.env.AMMO_HANG) as Record<string, string | undefined>;
    journal("hang", h);
    devlog(`server the run before (${h.hung ?? "?"}) hung — no beat since ${h.beat ?? "its start"}${h.who ? `, ${h.who}'s decision begun ${h.since}` : ""}; killed ${h.killed}; ${h.top ?? h.look ?? ""}${h.stack ? ` (${h.stack})` : ""}`);
  } catch {
    /* not JSON: nothing to record */
  }
  delete process.env.AMMO_HANG; // not the outlook's child's
}

// Task 036: the stage file (stage.json at the root, the planning chat's) — read once the catalog is loaded (its codes are checked
// against it) and again whenever it changes, no restart; the service never writes it (state/stage.ts)
const STAGE = path.join(ROOT, "stage.json");
const readStage = (): void => {
  if (!catalogReady.peek()) return;
  let text: string | null = null;
  try {
    text = readFileSync(STAGE, "utf8");
  } catch {
    /* no file: no stage */
  }
  setStageText(text);
};
effect(() => void (catalogReady.value && readStage()));
watchFile(STAGE, { interval: 2000 }, readStage);

/** The commit the checkout stood on at boot, read from .git (no child process): HEAD, its ref or packed-refs. */
function commitOf(): { commit?: string; branch?: string } {
  try {
    const head = readFileSync(path.join(ROOT, ".git/HEAD"), "utf8").trim();
    if (!head.startsWith("ref: ")) return { commit: head };
    const ref = head.slice(5), branch = ref.replace(/^refs\/heads\//, "");
    try {
      return { commit: readFileSync(path.join(ROOT, ".git", ref), "utf8").trim(), branch };
    } catch {
      const line = readFileSync(path.join(ROOT, ".git/packed-refs"), "utf8").split("\n").find((l) => l.endsWith(` ${ref}`));
      return { commit: line?.split(" ")[0], branch };
    }
  } catch {
    return {};
  }
}
setRunInfo({ dev: DEV, ...commitOf() });
hydrateLast24(); // task 028: the 24 hours a hero, from the journal files (before any record of this run)
hydrateIncome(); // task 049: the fleet's gold an hour and the merchants' visits, from every journal day
{ const i = runInfo(); service.value = { run: RUN, commit: i.commit, branch: i.branch, up: i.up, dev: !!i.dev, ...(SANDBOX ? { api: API_BASE } : {}) }; }
setDataReader(async (name) => JSON.parse(await readFile(path.join(ROOT, "public/data", `${name}.json`), "utf8")));
// Task 109: the token is .env's TOKEN (read above); with none there the stored one (a line says so); with neither, the page and the console say so
if (process.env.TOKEN) setToken(process.env.TOKEN);
else if (hasToken()) say("no TOKEN in .env — the stored token is used");
if (!hasToken()) say("no token: set TOKEN in .env and restart the service");

// Task 019: the outlook's child (src/server/outlook-run.ts) — no storage flags, below normal priority, killed with us.
// state/outlook.ts decides when; a child that cannot start, dies or hangs is its `failed`, never this process's trouble.
setOutlookRunner((input, onLine, onExit) => {
  const child = spawn(process.execPath, ["--max-old-space-size=1024", "--import", "tsx", "--disable-warning=ExperimentalWarning", "src/server/outlook-run.ts"], { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
  try {
    setPriority(child.pid!, constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {
    /* not started, or not allowed: it runs at normal priority */
  }
  const kill = (): void => void child.kill();
  process.once("exit", kill);
  let out = "", err = "", gone = false;
  child.stdout.setEncoding("utf8").on("data", (d: string) => {
    out += d;
    for (let i; (i = out.indexOf("\n")) >= 0; out = out.slice(i + 1)) onLine(out.slice(0, i));
  });
  child.stderr.setEncoding("utf8").on("data", (d: string) => void (err = (err + d).slice(-2000)));
  const exit = (code: number | null, why?: string): void => {
    if (gone) return;
    gone = true;
    process.off("exit", kill);
    onExit(code, why ?? err.trim().split("\n").pop());
  };
  child.on("error", (e) => exit(null, e.message));
  child.on("close", (code, sig) => exit(code, sig ? `killed (${sig})` : undefined));
  child.stdin.on("error", () => {}); // it died before it read everything: its exit says so
  child.stdin.end(input);
  return { kill };
});

// ── one-time import of the browser-only era's state (state/synced.ts) ───────

const IMPORTED = "ammo:server:imported";
const fresh = !localStorage.getItem(IMPORTED) && Object.keys(queues.value).length === 0;

function importLocal(data: Record<string, string>): void {
  if (!fresh) throw new Error("this service already has its own state — import refused");
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    if (!k.startsWith("ammo:") || typeof v !== "string") continue;
    localStorage.setItem(k, v);
    n++;
  }
  localStorage.setItem(IMPORTED, new Date().toISOString());
  console.log(`[server] imported ${n} keys from the browser — restarting to resume them`);
  devlog(`server imported ${n} browser keys — restarting`);
  // Exit before any pending debounced save can overwrite what was just written;
  // the supervisor restarts us and boot() resumes the imported queues.
  setImmediate(() => process.exit(0));
}
expose({ importLocal });

// ── state stream: snapshot on connect, then changed signals, coalesced ──────

const clients = new Set<ServerResponse>();
const dirty = new Set<string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function send(msg: Record<string, unknown>, to: Iterable<ServerResponse> = clients): void {
  const line = `data: ${JSON.stringify(msg)}\n\n`;
  for (const res of to) res.write(line);
}
function flush(): void {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
  if (dirty.size === 0) return;
  const msg: Record<string, unknown> = {};
  for (const k of dirty) msg[k] = SYNCED[k].peek();
  dirty.clear();
  send(msg);
}
for (const [k, sig] of Object.entries(SYNCED)) {
  effect(() => {
    void sig.value;
    dirty.add(k);
    flushTimer ??= setTimeout(flush, 50);
  });
}

function events(req: IncomingMessage, res: ServerResponse): void {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const snap: Record<string, unknown> = { _fresh: fresh };
  for (const [k, sig] of Object.entries(SYNCED)) snap[k] = sig.peek();
  send(snap, [res]);
  clients.add(res);
  req.on("close", () => clients.delete(res));
}
// Heartbeat: an idle fleet sends nothing, so the tab's stale-stream watchdog (connect()) needs this.
setInterval(() => send({}), 15_000);

// ── POST /rpc {fn, args} → {value} | {error, code} ──────────────────────────

const readBody = (req: IncomingMessage): Promise<string> =>
  new Promise((ok, fail) => {
    let s = "";
    req.on("data", (c: Buffer) => (s += c.toString()));
    req.on("end", () => ok(s));
    req.on("error", fail);
  });

async function rpcCall(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let fn = "?";
  let out: Record<string, unknown>;
  try {
    const call = JSON.parse(await readBody(req)) as { fn: string; args?: unknown[] };
    fn = String(call.fn);
    const f = handlerFor(fn);
    if (!f) throw new Error(`unknown rpc: ${fn}`);
    out = { value: (await f(...(Array.isArray(call.args) ? call.args : []))) ?? null };
  } catch (e) {
    out = { error: (e as Error)?.message ?? String(e), code: (e as { code?: number })?.code ?? 0 };
    devlog(`rpc ${fn} failed: ${out.error}`);
  }
  flush(); // stream the state change before the reply, so the caller's next read sees it
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(out));
}

// ── access: this machine only (blocks other sites in the browser and DNS rebinding) ──

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
const hostOf = (v: string): string | null => {
  try {
    return new URL(v.includes("://") ? v : `http://${v}`).hostname;
  } catch {
    return null;
  }
};
function allowed(req: IncomingMessage): boolean {
  if (!LOCAL.has(hostOf(req.headers.host ?? "") ?? "")) return false;
  const origin = req.headers.origin;
  return !origin || LOCAL.has(hostOf(origin) ?? "");
}

// ── static UI (npm start serves the built dist/) ────────────────────────────

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const DIST = path.join(ROOT, "dist");

async function serveStatic(pathname: string, res: ServerResponse): Promise<void> {
  let file: string;
  try {
    file = path.join(DIST, decodeURIComponent(pathname));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (file !== DIST && !file.startsWith(DIST + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  // A missing asset is a 404 (the UI's img fallback takes over); any other path is the page.
  for (const f of path.extname(file) ? [file] : [path.join(DIST, "index.html")]) {
    try {
      const buf = await readFile(f);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream" });
      res.end(buf);
      return;
    } catch {
      /* fall through */
    }
  }
  if (path.extname(file)) res.writeHead(404).end();
  else res.writeHead(500, { "Content-Type": "text/plain" }).end("dist/ is missing — run `npm start` (it builds first)");
}

// ── server ──────────────────────────────────────────────────────────────────

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname === "/events" || pathname === "/rpc") {
    if (!allowed(req)) return void res.writeHead(403).end();
    if (pathname === "/events") return events(req, res);
    // application/json forces a CORS preflight, which this server never answers
    if (req.method !== "POST" || !req.headers["content-type"]?.startsWith("application/json")) return void res.writeHead(415).end();
    return void rpcCall(req, res);
  }
  if (vite) return vite.middlewares(req, res);
  void serveStatic(pathname, res);
});

const vite = DEV
  ? await (await import("vite")).createServer({ server: { middlewareMode: true, hmr: { server } }, appType: "spa" })
  : null;

// Bind BEFORE boot: a second copy fails here, before it could run a second set of runners.
server.on("error", (e: NodeJS.ErrnoException) => {
  console.error(e.code === "EADDRINUSE" ? `[server] port ${PORT} is busy — is the service already running?` : e);
  process.exit(3); // serve.mjs: don't restart
});
server.listen(PORT, "127.0.0.1", () => {
  console.log(`[server] ${DEV ? "dev" : "prod"} — http://localhost:${PORT}/`);
  devlog(`server start (${DEV ? "dev" : "prod"}) on :${PORT}`);
  void boot();
  // Task 025: the leaders' read once a UTC day at 12:22 (state/leaders.ts) — not for a dev service, a smoke test on another
  // port, or with LEADERS=off in .env (read at the start, like TOKEN and PORT)
  if (!DEV && PORT === 5173 && process.env.LEADERS !== "off") startLeaders();
});
