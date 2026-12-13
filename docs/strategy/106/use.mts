// Task 106 (D): what the four `use` achievements still ask — for each item its source, its cost in hours (cost.ts codeSec: one unit
// from the field by the fastest character, its recipe opened; the bank's stock not counted) and gold (an NPC's price), and whether a
// hero's ordinary day would use it anyway: a food against Cooked Salmon (the HP a unit, the cook's seconds an HP, the share of the
// fighters' burn of a day — Third's kitchen line of the copy), a teleport potion against its price and what it saves.
// Reads world.json and the catalog; prints markdown.   node --import tsx docs/strategy/106/use.mts > docs/strategy/106/use.md
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog, catalog, item, itemName } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { codeSec } = await import("../../../src/plan/planner/cost");
const { isDone } = await import("../../../src/plan/planner/targets");
import type { World } from "../../../src/plan/planner/types";
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const snap = JSON.parse(readFileSync("docs/strategy/106/world.json", "utf8"));
const fx = snap.world as World;
const H: World = { ...fx, current: {}, bank: bankPlus(fx.bank, new Map(Object.entries(fx.bags ?? {}))), bags: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const g = (x: number): string => Math.round(x).toLocaleString("en-US");
const n0 = (c: string): number => H.bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0);
const heal = (c: string): number => item(c)?.effects?.find((e) => e.code === "heal")?.value ?? 0;
const fastest = (c: string): { name: string; sec: number } => H.characters.map((ch) => ({ name: ch.name, sec: codeSec(c, ch, H) })).sort((a, b) => a.sec - b.sec)[0];
const npc = (c: string): string[] => [...catalog().npcs.values()].flatMap((n) => (n.items ?? []).filter((x) => x.code === c && x.buy_price != null).map((x) => `${n.name} ${g(x.buy_price!)} ${x.currency === "gold" ? "gold" : itemName(x.currency)}`));
const drops = (c: string): string[] => [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === c)).map((m) => `${m.name} 1/${m.drops.find((d) => d.code === c)!.rate}`);
const burn = /burn of a day (\d+)k HP/.exec(String((Object.values(fx.current ?? {}) as { why?: string }[]).map((s) => s.why).join(" ")))?.[1];
const BURN = burn ? Number(burn) * 1000 : NaN;
const salmon = fastest("cooked_salmon");
// a trade in an item (the Cultist Wizard's gems): the bank's units first, the rest from the cheapest dropper at A.1's best admitted
// seconds a win (fights.json; a dropper A does not fight: not counted)
const F = JSON.parse(readFileSync("docs/strategy/106/fights.json", "utf8"));
const winSec = (m: string): number => { const f = F.fights[m]; if (!f) return Infinity; let b = Infinity; for (const k of ["held"]) { for (const r of Object.values<any>(f.solo[k] ?? {})) if (r.p >= F.floor) b = Math.min(b, r.sec); for (const [n, r] of Object.entries<any>(f.party[k] ?? {})) if (r.p >= F.floor) b = Math.min(b, r.sec * n.split("+").length); } return b; };
const tradeOf = (c: string, left: number): { h: number; text: string } | undefined => {
  const t = [...catalog().npcs.values()].flatMap((n) => (n.items ?? []).filter((x) => x.code === c && x.buy_price != null && x.currency !== "gold"))[0];
  if (!t) return undefined;
  const need = left * t.buy_price!, have = n0(t.currency), rest = Math.max(0, need - have);
  const ds = [...catalog().monsters.values()].filter((m) => m.drops.some((d) => d.code === t.currency)).map((m) => ({ m, rate: m.drops.find((d) => d.code === t.currency)!.rate, sec: winSec(m.code) })).sort((a, b) => a.rate * a.sec - b.rate * b.sec);
  const d = ds[0];
  return { h: d ? (rest * d.rate * d.sec) / 3600 : Infinity, text: `${g(need)} ${itemName(t.currency)}, ${g(have)} banked; ${g(rest)} more: ${ds.map((x) => `${x.m.name} 1/${x.rate} (${Number.isFinite(x.sec) ? `held, ${g(x.sec)} s a win` : "not in A's fights"})`).join(", ")}` };
};
const LOCKED: Record<string, string> = { desert_scorpion_meat: "the Desert Scorpion and its solar kin: no makeable set passes (C)" };
const o: string[] = [];
o.push("# 106 D — `use`", "");
o.push(`Written by \`docs/strategy/106/use.mts\` from the live World of ${snap.t} (\`world.json\`) and the catalog. **h**: \`cost.ts codeSec\` — one unit from the field by the fastest character (its recipe opened, a gather or a kill at the planner's seconds, walks and fares priced as the planner prices them; the bank's stock not counted) × the units left. **gold**: an NPC's price × the units left. The fighters' burn of a day: ${Number.isFinite(BURN) ? `${g(BURN)} HP (Third's kitchen line of the copy)` : "not read"}; Cooked Salmon heals ${heal("cooked_salmon")} HP for ${salmon.sec.toFixed(1)} s from the field (${salmon.name}).`, "");
o.push("| achievement | item · left | heals / does | source | banked | h (who) | gold | an ordinary day |", "|---|---|---|---|---|---|---|---|");
for (const code of ["art_of_teleportation", "carnivore", "eat_the_forbidden_fruit", "gourmet_chef"]) {
  const a = H.achievements.find((x) => x.code === code)!;
  if (isDone(a)) continue;
  for (const ob of a.objectives.filter((x) => x.progress < x.total)) {
    const c = ob.target!, left = ob.total - ob.progress, it = item(c)!;
    const tr = tradeOf(c, left);
    const raw = (it.craft?.items ?? []).map((i) => i.code).find((x) => LOCKED[x]);
    const f = tr ? { name: "the trade", sec: (tr.h * 3600) / left } : raw ? { name: "locked", sec: Infinity } : fastest(c), hp = heal(c);
    const tp = it.effects?.find((e) => e.code === "teleport");
    const lands = tp ? catalog().maps.find((m) => m.map_id === tp.value) : undefined;
    const src = [tr ? tr.text : "", raw ? `locked: ${LOCKED[raw]}` : "", it.craft ? `${it.craft.skill} ${it.craft.level}: ${(it.craft.items ?? []).map((i) => `${i.quantity} ${itemName(i.code)}${n0(i.code) ? ` [${g(n0(i.code))}]` : ""}`).join(" + ")} → ${it.craft.quantity}` : "", ...npc(c), ...drops(c)].filter(Boolean).join("; ");
    const price = npc(c).find((x) => x.endsWith(" gold"));
    const day = hp ? `${hp} HP a unit against the salmon's ${heal("cooked_salmon")}: ${Number.isFinite(f.sec) ? `${(f.sec / hp).toFixed(3)} s an HP` : "not made (locked)"} against ${(salmon.sec / heal("cooked_salmon")).toFixed(3)}; ${g(left * hp)} HP is ${Number.isFinite(BURN) ? `${((100 * left * hp) / BURN).toFixed(1)}% of a day's burn` : "—"} — eaten in place of ${g((left * hp) / heal("cooked_salmon"))} salmon once the kitchen holds it (the runner eats with \`use\`)`
      : tp ? `lands at ${lands ? `${lands.name} (${lands.x}, ${lands.y})` : tp.value}${price ? `; ${price.split(" ").slice(-2).join(" ")} a unit` : ""}` : "—";
    o.push(`| ${code} (${a.points}) | ${itemName(c)} · ${g(left)} | ${hp ? `${hp} HP` : tp ? "teleport" : "—"} | ${src || "—"} | ${g(n0(c))} | ${Number.isFinite(f.sec) ? `${((left * f.sec) / 3600).toFixed(1)} (${f.name})` : "∞"} | ${price ? g(left * Number(price.split(" ").slice(-2)[0].replace(/,/g, ""))) : "—"} | ${day} |`);
  }
}
o.push("", "Read beside the table:");
o.push("- The runner already eats with the game's `use` (`state/exec.ts healOnce`: the food in hand that heals the most): a soup or a fruit the kitchen banks counts for gourmet_chef or eat_the_forbidden_fruit as the fighters eat it. The kitchen cooks only from banked raw (`consumables.ts stockCook`): no Milk Bucket (the Cow, 1/12) or Trout is banked, and `stage.json` `drop` destroys the Mushroom.");
o.push("- The Fish Soup is the better food per cook-second (0.070 s an HP against the salmon's 0.076); the Corrupted Fruit 800 HP for a gem.");
o.push("- The runner uses a teleport only into restricted tiles (`state/loopkit.ts moveTo`, `reach.ts teleports`: the Enchanted Potion, the raid's way in — 81 left at about 3 a window, they come by themselves). The Sandwhisper Potion lands on the island's bank tile: one would save a boat fare (1,000) each trip there.");
o.push("", "## The engine's part (not built)", "");
o.push("- **What marks the four today**: off the stage's list, `targets.ts build` makes them unhandled \"not in the stage\"; listed, `targets.ts staticOf` makes a `use` target with no inputs and `cost.ts unitSec` prices it ∞ (`default: return Infinity; // use (stage 5)`), so no step picks it and `forward.ts waitingOf` says \"use\". ultimate_rune is unhandled for its currency (`sonnengott_coin`: no field source).");
o.push("- **The food path** (gourmet_chef 3, eat_the_forbidden_fruit 3; carnivore 2 waits for the Desert Scorpion): a listed `use` food is a kitchen need — `planner/consumables.ts stockCook` (the cook ahead makes it, its raw sourced as a craft's) and `plan/consumables.ts biteOf` (eaten first), the trade in gems as a `buy` (`targets.ts inputsOf`), `forward.ts` counts an eaten listed food. Four files, small–medium.");
o.push("- **The potion path** (art_of_teleportation 2): a `use` queue item (`plan/queue.ts`, `state/queue.ts`, `planner/compile.ts`), its target priced (`cost.ts unitSec`: the item's `codeSec` and an action), its inputs (`targets.ts`), and `state/loopkit.ts teleportFor` taking the Sandwhisper Potion as the island's way where its chain is cheaper than the fare. Five files, medium.");
console.log(o.join("\n"));
