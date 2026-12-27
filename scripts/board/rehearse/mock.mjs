// S10-14's rehearsed reset, kept and grown by S10-15: a fake clock and a mocked fetch for scripts/board/watch.mjs. No network.
//   MOCK_NOW=<ms> MOCK_START=<iso> MOCK_HOME=<dir> MOCK_LOG=<file> node --import <this file's URL> scripts/board/watch.mjs --home <dir>
// (rehearse.mjs runs it.) The server: GET / says season 10 from MOCK_START; the accounts are season 9's (the newest ladder in
// MOCK_HOME), every one with five characters from level 1. S10-15: the fleets level by docs/season10/board/pace.json — a
// quarter of them (by a hash of the name) by its fastest quarter (q1), the others and alverus by its median; a track that
// pace.json does not hold before day 25 (the 3rd and 5th combat, the skills) is the 1st's level times its ratio to the 1st
// on day 25. About half the fleets (and alverus) are fighters and workers: their 4th and 5th at 0.4 of the 5th combat.
// Gear follows the level (the catalog's wearable of each slot at or under it), a fighter stands on the monster of its level,
// a worker on its skill's resource, the fighters carry a potion and a cooked food; the achievements follow the pace's points
// in the order of S10-12's book (novice, adept, grand_master by the 1st's level); the members' counters follow the XP.
// Codes not in the catalog stay (s10_spear worn and made, s10_ore, s10_beast, map 99999, event s10_storm).
import { appendFileSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const START = Date.parse(process.env.MOCK_START);
let now = Number(process.env.MOCK_NOW);
const RealDate = Date, realSetTimeout = setTimeout;
class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
globalThis.Date = FakeDate;
globalThis.setTimeout = (fn, ms = 0, ...a) => { now += Math.max(0, +ms || 0); return realSetTimeout(fn, 0, ...a); };

const J = (p) => JSON.parse(readFileSync(p, "utf8")), D = (n) => J(join(ROOT, "public/data", `${n}.json`));
const XP = D("atlas").xpNeeded, CUM = [0, 0];
for (let L = 2; L <= 50; L++) CUM[L] = CUM[L - 1] + XP[L - 1];
const lvl = (x) => { let L = 1; while (L < 50 && CUM[L + 1] <= x) L++; return L; };
const xpOfLevel = (l) => { const L = Math.max(1, Math.min(50, Math.floor(l))); return L >= 50 ? CUM[50] : Math.floor(CUM[L] + (l - L) * XP[L]); };
const items = D("items"), monsters = D("monsters"), maps = D("maps"), achs = new Map(D("achievements").map((a) => [a.code, a]));
const SK = ["mining", "woodcutting", "fishing", "weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking", "alchemy"];
const tool = (i) => i.subtype === "tool";
const bestOf = (type, L, f = () => true) => items.filter((i) => i.type === type && i.level <= L && f(i)).sort((x, y) => y.level - x.level || (x.code < y.code ? -1 : 1))[0]?.code ?? "";
const tileOf = (kind, code) => maps.find((m) => m.layer === "overworld" && m.interactions?.content?.type === kind && m.interactions.content.code === code);
const MON = monsters.filter((m) => m.type === "normal" && tileOf("monster", m.code)).sort((x, y) => x.level - y.level || (x.code < y.code ? -1 : 1));
const monOf = (L) => MON.filter((m) => m.level <= L).at(-1) ?? MON[0];
const RESOURCES = D("resources"), RES = (skill, L) => RESOURCES.filter((r) => r.skill === skill && r.level <= L && tileOf("resource", r.code)).sort((x, y) => y.level - x.level || (x.code < y.code ? -1 : 1))[0];
const fightXp = (m, pL) => { const g = pL - m.level, pen = g > 10 ? 0 : g > 5 ? 0.7 : 1; return Math.round(((m.level / Math.max(1, pL)) * 20 + m.hp * 0.04) * pen); };

// ---- the pace: a track's level at a season hour, q1 or median; before day 25, the 1st's level times the day-25 ratio
const pace = J(join(ROOT, "docs/season10/board/pace.json")), TR = ["cb1", "cb3", "cb5", ...SK, "points"];
/** A track's value at each day's end (day 1 … pace.json's days). */
const series = (T, col) => {
  const v = (S, i) => pace.board[S][i]?.[col] ?? null, first = pace.board.cb1.findIndex((x) => x?.[col] != null);
  const ratio = T === "cb1" || T === "points" ? 1 : v(T, 24) / v("cb1", 24);
  return pace.board.cb1.map((_, i) => {
    if (T === "points" || v(T, i) != null) return v(T, i) ?? 0;
    const c = i >= first ? v("cb1", i) : 1 + ((v("cb1", first) - 1) * (i + 1)) / (first + 1); // under 10 before novice: a straight line from 1
    return Math.max(1, c * ratio);
  });
};
const PACE = [1, 2].map((col) => Object.fromEntries(TR.map((T) => [T, series(T, col)])));
/** The value at a season hour: between the day ends (day 0's: base). */
const at = (s, x, base = 1) => { const d = Math.max(0, x / 24), i = Math.floor(d); return i >= s.length ? s.at(-1) : (i ? s[i - 1] : base) + (s[i] - (i ? s[i - 1] : base)) * (d - i); };

// ---- the accounts: season 9's newest ladder in MOCK_HOME
const H9 = process.env.MOCK_HOME, day9 = readdirSync(H9).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d < process.env.MOCK_START.slice(0, 10)).sort().pop();
const d9 = join(H9, day9, readdirSync(join(H9, day9)).filter((h) => /^\d{4}Z$/.test(h)).sort().pop());
const ACC = readdirSync(d9).filter((f) => /^leaderboard-\d+\.json\.gz$/.test(f)).flatMap((f) => JSON.parse(gunzipSync(readFileSync(join(d9, f)))).data)
  .map((r) => ({ account: r.account, member: r.member })).sort((x, y) => (x.account < y.account ? -1 : 1));
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 2 ** 32; };
for (const A of ACC) {
  const me = A.account === "alverus";
  A.pace = PACE[!me && hash(A.account) < 0.25 ? 0 : 1]; A.fw = me || hash(`${A.account}/shape`) < 0.5; A.jit = me ? 1 : 0.9 + 0.2 * hash(`${A.account}/jit`);
}
const h = () => Math.max(0, (now - START) / 3.6e6);
/** A character's nine track levels (fractional) at hour x: combat by its place in the fleet, the skills on the workers. */
const levelsOf = (A, i, x) => {
  const p = (T) => at(A.pace[T], x * A.jit), c1 = p("cb1"), c3 = p("cb3"), c5 = p("cb5");
  const cb = [c1, (c1 + c3) / 2, c3, A.fw ? Math.max(1, c5 * 0.4) : (c3 + c5) / 2, A.fw ? Math.max(1, c5 * 0.4) : c5][i];
  const holds = [[], [], [], ["mining", "fishing", "gearcrafting", "cooking"], ["woodcutting", "weaponcrafting", "jewelrycrafting", "alchemy"]][i];
  return [Math.min(50, cb), ...SK.map((s) => (holds.includes(s) ? Math.min(50, p(s)) : 1))];
};
const xpOf = (A, i, x = h()) => levelsOf(A, i, x).map(xpOfLevel);
const ORDER = (() => { // S10-12's book: every achievement it places, by its median day
  const b = J(join(ROOT, "docs/season10/book.json")), d = new Map();
  for (const s of Object.values(b.shapes)) for (const m of s.milestones) for (const a of m.achievements.v) if (!["novice", "adept", "grand_master"].includes(a.code) && achs.has(a.code)) d.set(a.code, Math.min(d.get(a.code) ?? Infinity, a.day));
  return [...d].sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1)).map(([c]) => c);
})();
/** The account's completed achievements at the clock: [code, completed_at ms], by the pace's points and the 1st's level. */
const done = new Map();
function doneOf(A) {
  const key = `${A.account}/${Math.floor(h() * 4)}`;
  if (done.has(key)) return done.get(key);
  const out = [], step = 0.25;
  let k = 0, got = 0;
  for (let x = 0; x <= h(); x += step) {
    const pts = at(A.pace.points, x * A.jit, 0);
    while (k < ORDER.length && got + achs.get(ORDER[k]).points <= pts) { got += achs.get(ORDER[k]).points; out.push([ORDER[k++], START + x * 3.6e6]); }
    const L = lvl(xpOf(A, 0, x)[0]);
    for (const [c, need] of [["novice", 10], ["adept", 25], ["grand_master", 50]]) if (L >= need && !out.some(([d]) => d === c)) out.push([c, START + x * 3.6e6]);
  }
  done.set(key, out);
  return out;
}
const memo = new Map();
/** The members' counters at the clock, stepped by 2 h: kills at the monster of the level, gathers, the gear crafts' items. */
function countersOf(A, i) {
  const key = `${A.account}/${i}/${Math.floor(h() / 2)}`;
  if (memo.has(key)) return memo.get(key);
  const m = {}, r = {}, it = {}, add = (o, c, n) => { if (n > 0) o[c] = (o[c] ?? 0) + Math.floor(n); };
  for (let x = 0; x + 2 <= h(); x += 2) {
    const a = xpOf(A, i, x), b = xpOf(A, i, x + 2), L = lvl(b[0]);
    if (b[0] > a[0] && i < 3) { const mo = monOf(L); add(m, mo.code, (b[0] - a[0]) / Math.max(1, fightXp(mo, L))); }
    SK.forEach((s, k) => {
      const g = b[k + 1] - a[k + 1], S = lvl(b[k + 1]);
      if (g <= 0) return;
      if (k < 3) add(r, RES(s, S)?.code ?? "s10_ore", g / 10);
      else if (k < 6) add(it, bestOf(["weapon", "body_armor", "ring"][k - 3], S, (i) => i.craft?.skill === s && !tool(i)) || "s10_spear", g / 50);
    });
  }
  if (i === 0 && h() > 24) { m.s10_beast = Math.floor(h() / 10); it.s10_spear = Math.floor(h() / 30); }
  const fights = Object.values(m).reduce((s, n) => s + n, 0), gathers = Object.values(r).reduce((s, n) => s + n, 0), made = Object.values(it).reduce((s, n) => s + n, 0);
  const out = { monsters_killed: m, resources_gathered: r, items_crafted: it, deaths: 0, action_counts: { fight: fights, gathering: gathers, crafting: made, rest: Math.floor(fights / 3), movement: Math.floor(fights / 5) + 10,
    task_completed: Math.floor(h() / 4), buy_ge: Math.floor(h() / 10), create_buy_order_ge: Math.floor(h() / 20), sell_ge: Math.floor(h() / 8), fill_buy_order_ge: Math.floor(h() / 24) } };
  memo.set(key, out);
  return out;
}
const chars = (A) => [0, 1, 2, 3, 4].map((i) => {
  const x = xpOf(A, i), L = lvl(x[0]), odd = i === 2 && hash(A.account + i) < 0.15, worker = A.fw && i >= 3, cook = lvl(xpOf(A, 3)[7]);
  const c = { name: `${A.account}_c${i}`, account: A.account, skin: "men1", level: L, xp: x[0] - CUM[L], max_xp: L < 50 ? XP[L] : 0, gold: 0, speed: 100 };
  SK.forEach((s, k) => { const Ls = lvl(x[k + 1]); Object.assign(c, { [`${s}_level`]: Ls, [`${s}_xp`]: x[k + 1] - CUM[Ls], [`${s}_max_xp`]: Ls < 50 ? XP[Ls] : 0 }); });
  const res = worker ? RES(i === 3 ? "mining" : "woodcutting", lvl(x[i === 3 ? 1 : 2])) : null;
  const tile = odd ? { x: 99, y: 99, map_id: 99999 } : res ? tileOf("resource", res.code) : tileOf("monster", monOf(L).code);
  const wear = (t) => bestOf(t, L, (it) => !tool(it));
  return Object.assign(c, { hp: 120 + 5 * L, max_hp: 120 + 5 * L, effects: [], layer: "overworld", x: tile.x, y: tile.y, map_id: tile.map_id, cooldown: 0, cooldown_expiration: new RealDate(now).toISOString(),
    weapon_slot: odd ? "s10_spear" : wear("weapon") || "wooden_stick", rune_slot: "", shield_slot: wear("shield"), helmet_slot: wear("helmet"), body_armor_slot: wear("body_armor"), leg_armor_slot: wear("leg_armor"), boots_slot: wear("boots"),
    ring1_slot: wear("ring"), ring2_slot: wear("ring"), amulet_slot: wear("amulet"), artifact1_slot: "", artifact2_slot: "", artifact3_slot: "",
    utility1_slot: worker ? "" : bestOf("utility", L), utility1_slot_quantity: worker ? 0 : 20, utility2_slot: "", utility2_slot_quantity: 0, bag_slot: "",
    task: "", task_type: "", task_progress: 0, task_total: 0, inventory_max_items: 100,
    inventory: [{ slot: 1, code: odd ? "s10_ore" : "copper_ore", quantity: 1 + Math.floor(h()) }, { slot: 2, code: worker ? "" : bestOf("consumable", cook, (it) => it.craft?.skill === "cooking") || "", quantity: worker ? 0 : 30 }] });
});
const pointsOf = (A) => doneOf(A).reduce((s, [c]) => s + achs.get(c).points, 0);
const ladder = () => {
  const rows = ACC.map((A) => ({ account: A.account, member: A.member, achievements_points: pointsOf(A), completed_at: null, gold: 0 }));
  rows.sort((x, y) => y.achievements_points - x.achievements_points || (x.account < y.account ? -1 : 1));
  return rows.map((r, i) => ({ position: i + 1, ...r }));
};
let ladderMemo = null;
const charLadder = (sort) => {
  const k = sort === "combat" ? 0 : SK.indexOf(sort) + 1, rows = [];
  for (const A of ACC) for (let i = 0; i < 5; i++) {
    const x = xpOf(A, i), r = { name: `${A.account}_c${i}`, account: A.account, member: A.member, skin: "men1", level: lvl(x[0]), total_xp: x[0] };
    SK.forEach((s, j) => { r[`${s}_level`] = lvl(x[j + 1]); r[`${s}_total_xp`] = x[j + 1]; });
    rows.push({ ...r, gold: 0, _k: x[k] });
  }
  rows.sort((a, b) => b._k - a._k || (a.name < b.name ? -1 : 1));
  return rows.slice(0, 1000).map(({ _k, ...r }, i) => ({ position: i + 1, ...r }));
};
const page = (rows, url) => { const p = +(url.searchParams.get("page") ?? 1), n = +(url.searchParams.get("size") ?? 50); return { data: rows.slice((p - 1) * n, p * n), total: rows.length, page: p, size: n, pages: Math.ceil(rows.length / n) }; };
const byName = new Map(ACC.map((A) => [A.account, A]));
const achBody = (A) => { const done = new Map(doneOf(A)); return [...done].map(([code, t]) => ({ code, name: achs.get(code).name, points: achs.get(code).points, completed_at: new RealDate(t).toISOString(), objectives: achs.get(code).objectives.map((o) => ({ ...o, progress: o.total })) })); };

const count = { account: 0, data: 0 }, unknown = [];
function serve(url) {
  const p = url.pathname, A = (m) => byName.get(decodeURIComponent(m));
  let m;
  if (p === "/") return { data: { version: "10.0.0", server_time: new RealDate(now).toISOString(), max_level: 50, max_skill_level: 50, characters_online: 300, season: { name: "Season Ten", number: 10, start_date: new RealDate(START).toISOString(), rewards: [] } } };
  if (p === "/leaderboard/accounts") return page(ladderMemo ??= ladder(), url);
  if (p === "/leaderboard/characters") return page(charLadder(url.searchParams.get("sort") ?? "combat"), url);
  if ((m = p.match(/^\/accounts\/([^/]+)\/characters$/))) return A(m[1]) ? { data: chars(A(m[1])) } : null;
  if ((m = p.match(/^\/accounts\/([^/]+)\/achievements$/))) { if (!A(m[1])) return null; const all = achBody(A(m[1])); return page(all, url); }
  if ((m = p.match(/^\/accounts\/([^/]+)$/))) return A(m[1]) ? { data: { username: A(m[1]).account, member: A(m[1]).member, status: "standard", badges: [], skins: [], achievements_points: pointsOf(A(m[1])), banned: false, ban_reason: null } } : null;
  if ((m = p.match(/^\/characters\/([^/]+)\/stats$/))) {
    const [, acc, i] = decodeURIComponent(m[1]).match(/^(.+)_c(\d)$/) ?? [], a = byName.get(acc);
    return a?.member ? { data: countersOf(a, Number(i)) } : null; // a non-member's: 404
  }
  if (p === "/characters/active") return page(ACC.slice(0, 30).flatMap((A) => chars(A).map((c) => ({ name: c.name, account: c.account, skin: c.skin, x: c.x, y: c.y, layer: c.layer, map_id: c.map_id }))), url);
  if (p === "/seasonal_offerings") return null; // season 9's altar is gone: 404
  if (p === "/raids") return page([{ code: "s10_raid", name: "A raid", monster: "s10_beast" }], url);
  if ((m = p.match(/^\/raids\/([^/]+)\/leaderboard$/))) return h() < 30 ? page([], url) : page(ACC.slice(0, 40).map((A, i) => ({ position: i + 1, account: A.account, points: 1000 - i })), url);
  if (p === "/grandexchange/stats") return { data: { updated_at: new RealDate(now).toISOString(), expires_at: new RealDate(now + 3.6e6).toISOString(), listed_items: 3, sell_orders: 5, buy_orders: 2, stats_24h: {}, stats_7d: {}, items: [] } };
  if (p === "/events/active") return page(h() < 50 ? [] : [{ name: "A storm", code: "s10_storm", map: { map_id: 99998, x: 50, y: 50, layer: "overworld" }, previous_map: null, duration: 60, expiration: new RealDate(now + 3.6e6).toISOString(), created_at: new RealDate(now).toISOString() }], url);
  unknown.push(p);
  return null;
}
globalThis.fetch = async (u) => {
  const url = new URL(String(u));
  count[url.pathname.startsWith("/accounts/") ? "account" : "data"]++;
  now += 250; // the answer's time
  const body = serve(url);
  return body ? new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } }) : new Response('{"error":{"code":404,"message":"Not found."}}', { status: 404 });
};
process.on("exit", () => appendFileSync(process.env.MOCK_LOG, JSON.stringify({ at: new RealDate(Number(process.env.MOCK_NOW)).toISOString(), ...count, unknown }) + "\n"));
