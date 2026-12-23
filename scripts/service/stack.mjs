// Where a hung service stands: attaches to the live process (its pid, or the one listening on the port), pauses it a few times
// and writes each time the JavaScript stack (functions, source lines, the top frames' locals), then "the loop: …", the innermost
// frame every sample shares. It copies .ammo first (its files, not the -shm, never .ammo/hang), so the World the service hung on
// survives the restart; the last three copies are kept. It stops nothing and changes nothing in the service; no request to the
// game. scripts/serve.mjs runs it on a hang (task 126); by hand: node scripts/service/stack.mjs
//
//   node scripts/service/stack.mjs [--pid <n>] [--out <file>] [--copy <dir>] [--samples 8]
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
const opt = (name, or) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : or;
};
const port = process.env.PORT || "5173";
const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, "");
const out = opt("out", `${port === "5173" ? "logs" : `logs/port-${port}`}/hang/${stamp}.txt`);
const copy = opt("copy", `.ammo/hang/${stamp}`);
const samples = Number(opt("samples", "8"));
mkdirSync(dirname(out), { recursive: true });
const lines = [];
const say = (s) => {
  console.log(s);
  lines.push(s);
  writeFileSync(out, lines.join("\n") + "\n");
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (c) => execSync(c, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const win = process.platform === "win32";

function pidOnPort() {
  if (!win) return 0; // by the port on Windows only; elsewhere --pid
  // by the local port and the foreign port 0, not by the state's name: Windows translates "LISTENING"
  for (const l of sh("netstat -ano -p TCP").split("\n").concat(sh("netstat -ano -p TCPv6").split("\n"))) {
    const f = l.trim().split(/\s+/);
    if (f[0] === "TCP" && f[1]?.endsWith(`:${port}`) && f[2]?.endsWith(":0")) return Number(f.at(-1));
  }
  return 0;
}
function cpuSec(pid) {
  try {
    return win
      ? Number(sh(`powershell -NoProfile -Command "[int64](Get-Process -Id ${pid}).TotalProcessorTime.TotalMilliseconds"`)) / 1000
      : Number(sh(`ps -o times= -p ${pid}`));
  } catch {
    return NaN;
  }
}
const targets = async () => {
  try {
    return await (await fetch("http://127.0.0.1:9229/json/list", { signal: AbortSignal.timeout(2000) })).json();
  } catch {
    return null;
  }
};

const pid = Number(opt("pid", 0)) || pidOnPort();
if (!pid) {
  say(`no --pid, and nothing listens on port ${port}: no live service to look at`);
  process.exit(1);
}
say(`service pid ${pid}, ${new Date().toISOString()}`);
if (existsSync(copy)) say(`the copy exists already, left as it is: ${copy}`);
else {
  try {
    // .ammo's own files: not the -shm (sqlite's lock file, rebuilt from the -wal by whoever opens the copy), not a folder (.ammo/hang)
    mkdirSync(copy, { recursive: true });
    for (const f of readdirSync(".ammo")) if (!f.endsWith("-shm") && statSync(`.ammo/${f}`).isFile()) copyFileSync(`.ammo/${f}`, `${copy}/${f}`);
    say(`.ammo copied to ${copy}`);
    const kept = readdirSync(".ammo/hang").sort();
    for (const d of kept.slice(0, -3)) rmSync(`.ammo/hang/${d}`, { recursive: true, force: true }); // the last three kept
  } catch (e) {
    say(`.ammo NOT copied: ${e.message}`);
  }
}
const c0 = cpuSec(pid);
const w0 = Date.now();

if (await targets()) {
  say("port 9229 is taken by another debugger: close it and run this again");
  process.exit(1);
}
process._debugProcess(pid);
let list = null;
for (let i = 0; i < 20 && !list; i++) {
  await sleep(500);
  list = await targets();
}
if (!list?.length) {
  say("the process did not open its inspector in 10 s");
  process.exit(1);
}

const ws = new WebSocket(list[0].webSocketDebuggerUrl);
await new Promise((ok, no) => {
  ws.onopen = ok;
  ws.onerror = () => no(new Error("the inspector refused the connection"));
});
let id = 0;
const waits = new Map();
const scripts = new Map();
let onPause = null;
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) {
    waits.get(d.id)?.(d.result ?? { error: d.error });
    waits.delete(d.id);
  } else if (d.method === "Debugger.scriptParsed") scripts.set(d.params.scriptId, d.params);
  else if (d.method === "Debugger.paused") onPause?.(d.params);
};
const call = (method, params = {}, ms = 15000) =>
  Promise.race([
    new Promise((r) => {
      waits.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    }),
    sleep(ms).then(() => null),
  ]);

const maps = new Map();
async function place(loc, url) {
  const s = scripts.get(loc.scriptId);
  const file = (url || s?.url || "?").replace(/\\/g, "/").replace(/^.*\/(src|node_modules)\//, "$1/").replace(/\?.*$/, "");
  if (!maps.has(loc.scriptId)) {
    let map = null;
    try {
      const b64 = /^data:application\/json[^,]*;base64,(.*)$/s.exec(s?.sourceMapURL ?? "")?.[1];
      if (b64) map = new SourceMap(JSON.parse(Buffer.from(b64, "base64").toString("utf8")));
    } catch {}
    maps.set(loc.scriptId, map);
  }
  const e = maps.get(loc.scriptId)?.findEntry(loc.lineNumber, loc.columnNumber ?? 0);
  if (e?.originalLine !== undefined) return `${file}:${e.originalLine + 1}`;
  const src = (await call("Debugger.getScriptSource", { scriptId: loc.scriptId }))?.scriptSource?.split("\n")[loc.lineNumber] ?? "";
  const c = loc.columnNumber ?? 0;
  return `${file} (built ${loc.lineNumber + 1}:${c + 1}) «${src.slice(Math.max(0, c - 60), c + 80)}»`;
}
const secret = /token|auth|secret|password/i;
async function locals(frame) {
  const found = [];
  for (const sc of frame.scopeChain.filter((x) => x.type === "local" || x.type === "block")) {
    const props = (await call("Runtime.getProperties", { objectId: sc.object.objectId, ownProperties: true }))?.result ?? [];
    for (const { name, value: v } of props.slice(0, 30)) {
      if (!v || v.type === "function" || v.type === "undefined" || secret.test(name)) continue;
      const shown = v.type === "object" && v.subtype !== "null"
        ? `${v.description ?? v.className}{${(v.preview?.properties ?? []).map((p) => `${p.name}:${p.value}`).join(",")}}`
        : JSON.stringify(v.value ?? v.unserializableValue ?? null);
      found.push(`${name}=${String(shown).slice(0, 90)}`);
    }
  }
  return found.join("  ");
}

let summary = "the loop: none found";
const on = await call("Debugger.enable");
if (!on) summary = "the main thread does not answer the debugger: it is blocked outside JavaScript (native code or I/O)";
else {
  let shared = null; // the frames every sample holds, counted from the outermost: "<function>|<script>:<its start>", not where it stands
  for (let n = 1; n <= samples; n++) {
    const hit = new Promise((r) => (onPause = r));
    call("Debugger.pause");
    const p = await Promise.race([hit, sleep(10000).then(() => null)]);
    if (!p) {
      say(`\n--- sample ${n}: no JavaScript ran in 10 s — the event loop is idle, nothing is looping`);
      if (n === 1) summary = "the loop: none — the event loop is idle";
      break;
    }
    say(`\n--- sample ${n}, ${new Date().toISOString()}, ${p.callFrames.length} frames`);
    const keys = p.callFrames.map((f) => { const l = f.functionLocation ?? f.location; return `${f.functionName}|${l.scriptId}:${l.lineNumber}:${l.columnNumber}`; });
    let k = 0;
    while (k < keys.length && (!shared || k < shared.length) && (!shared || keys[keys.length - 1 - k] === shared[shared.length - 1 - k])) k++;
    shared = keys.slice(keys.length - k);
    if (shared.length) {
      const f = p.callFrames[keys.length - shared.length];
      summary = `the loop: ${f.functionName || "(anonymous)"}  ${await place(f.location, f.url)}`;
    }
    for (const [i, f] of p.callFrames.entries()) {
      if (i >= 80) {
        say(`  … ${p.callFrames.length - i} more`);
        break;
      }
      say(`  ${f.functionName || "(anonymous)"}  ${await place(f.location, f.url)}`);
      if (n <= 2 && i < 12) {
        const l = await locals(f);
        if (l) say(`      ${l}`);
      }
    }
    onPause = null;
    await call("Debugger.resume");
    await sleep(700);
  }
  await call("Debugger.disable", {}, 3000);
}
const c1 = cpuSec(pid);
if (c1 >= 0 && c0 >= 0) say(`\nCPU: ${(c1 - c0).toFixed(1)} s over ${((Date.now() - w0) / 1000).toFixed(1)} s of clock`);
say(summary); // the file's last line: the supervisor's `hang` record reads it
console.log(`written to ${out}`);
ws.close();
process.exit(0);
