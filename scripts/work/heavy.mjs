// W-01: one heavy run at a time on this machine, and one landing at a time.
// - hold(file, what): a lock file with the holder's pid, command, folder and start; created only if absent ("wx"), so one
//   process holds it. A waiter says for whom once a minute; a dead pid's lock (or an unreadable one a minute old) is taken
//   over. Released at the holder's exit; a killed holder leaves its file, and the next taker finds its pid dead.
// - heavy(what): the machine-wide lock (`ammo-heavy.lock` in the temp dir, `AMMO_HEAVY_LOCK` names another: the check's).
//   Taken by the whole gate (scripts/check.mts), npm run outlook, scripts/season/day0.mts and s9-decisions.mts. Under a
//   holder (`AMMO_HEAVY_HELD`: its children, and every check's process) it is not taken again. The service never takes it.
import { readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
};
const holderOf = (file) => {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
};

export async function hold(file, what) {
  let said = 0;
  for (;;) {
    try {
      writeFileSync(file, JSON.stringify({ pid: process.pid, cmd: what, cwd: process.cwd(), start: new Date().toISOString() }), { flag: "wx" });
      process.on("exit", () => { if (holderOf(file)?.pid === process.pid) unlinkSync(file); });
      return;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    const h = holderOf(file);
    let stale = h ? !alive(h.pid) : false;
    if (!h) try { stale = Date.now() - statSync(file).mtimeMs > 60_000; } catch { continue; } // gone meanwhile: try again
    if (stale) {
      // shortcut: two waiters that find the same dead holder at the same instant may both take over; rare, and only slower
      try { unlinkSync(file); } catch {}
      console.log(`${what}: took over the lock of ${h ? `pid ${h.pid} (${h.cmd}), dead` : "an unreadable file"}`);
      continue;
    }
    if (Date.now() - said >= 60_000) {
      said = Date.now();
      console.log(h ? `${what}: waiting for pid ${h.pid} — ${h.cmd}, in ${h.cwd}, since ${new Date(h.start).toLocaleTimeString()}` : `${what}: waiting for ${file}`);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

export async function heavy(what) {
  if (process.env.AMMO_HEAVY_HELD) return;
  await hold(process.env.AMMO_HEAVY_LOCK ?? path.join(os.tmpdir(), "ammo-heavy.lock"), what);
  process.env.AMMO_HEAVY_HELD = String(process.pid);
}
