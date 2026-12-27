// Task 122 (A, B, D): a kill's belt at a monster always up, a listed piece's and a listed craft's own leaves, the gate with no date — on the
// live copy of 12-21 14:35 UTC (scripts/fixtures/copy-2026-12-21-1435.json: First and Fifth 50, Second weaponcrafting 49, Third the
// alchemist at 50, Fourth jewelrycrafting 50; 201 Greater Health, 35 Health Boost banked, no shell, no golden dust), a scratch stage with
// the chat's lines of 122 (the weapons' pieces, heartbound and the gate listed, `alone` for the dusk beetle and the sandwarden) and the
// two Fire Shields banked (the piece Third makes first), each potion of the beetle's belt banked at what the raid's next window keeps:
//   1. the belt laid up: the beetle's belt is the potions of First's step there (its set solved with them held; task 136 (B): a stack worn,
//      the rest in the bag beside the drops — 324 Greater Health for 27 kills, where a stack was ≈8) —
//      "a kill's belt: … for the Dusk Beetle's next step (First N kills) — 0 held; for … Dusk Beetle Shell for …" (task 130: a potion
//      another stock shares — the Sea Marauder's Greater Health — is that stock's one parent, "… the Dusk Beetle's kills (First, ~8 kills a
//      stack) …"), Third brews it
//      ("worker, a kill's belt: …"), First's kill waits ("the Dusk Beetle's kill waits for its belt: …"), and no worker takes it;
//   2. then the kills: the belt banked, First's step is the beetle's at once (rule kit), its kills the belt's, its hours the fight's time
//      (the potions' chain is the brewer's: no chain in the step's hours), its take the belt;
//   3. then the craft: the shells banked and weaponcrafting 50, the Adamantite Sword is made (Second), no shell asked for it;
//   4. no `alone` for the beetle and the sandwarden: no belt there (the stocks as on 07f4b87: none);
//   6. task 136 (B): the step's take past a slot's stack — the units past 100 in the bag beside its food and the drops (a stay's room);
//      on 2c7b2c7 it fails (the take stops at a stack);
//   5. D — `alone.efreet_sultan: []`: no potion alone against the efreet — no stock for its spawn, nobody goes; the chat's lines without it
//      lay up a Health Potion stock; with the Adamantite Sword and the three banked, First goes with no potion.
// On 07f4b87 (121): 1, 2, 5 fail (093's stock of brewedPlan's potions, a stack at most; the step's hours carry the chain; an empty `alone`
// is no line).
//   npm run check -- check-kill-belt
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventStockParents, eventStocks, foodRoom, stockPlans, stocksOf } from "../src/plan/planner/consumables";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { aloneKept, farmPotions, kitPotions } from "../src/plan/planner/party";
import { stageOf } from "../src/plan/planner/stage";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-21-1435.json", "utf8")) as { world: World }).world;
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const base0: World = { ...fx, current: {}, away: undefined, inside: undefined, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
// the copy's hour: the Feather's tidy done (21 free slots), the Lava Fish bought (C's), the Fire Shields made; the raid's next window
// banked whole and the farm's day held in Fourth's bag (twice over: the want moves with what is held) — the belts' brew goes after them
const base1 = withBank({ ...base0, bank: base0.bank.filter((b) => b.code !== "feather") }, { lava_fish: 50, fire_shield: 2 });
const base2 = withBank(base1, Object.fromEntries(kitPotions(base1, "enchanted_fairy").map((k) => [k.code, Math.max(k.want, base1.bank.find((b) => b.code === k.code)?.quantity ?? 0)])));
const base: World = { ...base2, characters: base2.characters.map((c) => (c.name === "Fourth" ? { ...c, inventory: [...c.inventory, ...farmPotions(base2).map((k, i) => ({ slot: 900 + i, code: k.code, quantity: 2 * k.want }))] } : c)) };
const st = stageOf(base)!;
const LINES = {
  pieces: ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "heart_amulet", "adamantite_boots", "fire_shield", "hell_reaper"],
  achievements: ["heartbound", "closing_the_gate", "welcome_to_hell"],
  alone: { dusk_beetle: ["enhanced_health_potion", "greater_health_potion", "health_boost_potion", "minor_health_potion"], sandwarden: ["greater_health_potion", "enhanced_health_potion", "health_boost_potion"] },
};
const staged = (alone: Record<string, string[]>): World => ({ ...base, stages: base.stages!.map((s) => (s.name === st.name ? { ...s, pieces: [...(s.pieces ?? []), ...LINES.pieces], achievements: [...(s.achievements ?? []), ...LINES.achievements], alone: { ...s.alone, ...alone } } : s)) });
// the runtime's two passes: a decision's stocks are the next World's (World.stocks)
const passed = (w: World): World => ({ ...w, stocks: stocksOf(w) });
const W0 = staged({ ...LINES.alone, efreet_sultan: [] });
const beetle = (w: World) => eventStocks(w).filter((s) => s.monster === "dusk_beetle");
const keepOf = (w: World, code: string): number => aloneKept(w, "dusk_beetle").get(code) ?? 0;
// each potion of the beetle's belt banked at what the raid's next window keeps: the belt short of all of it
const W = passed(withBank(W0, Object.fromEntries(beetle(W0).map((s) => [s.code, keepOf(W0, s.code)]))));
const cases: [string, boolean, string][] = [];
const held = (s: { held: { bank: number; bags: number; worn: number } }): number => s.held.bank + s.held.bags + s.held.worn;

const b0 = beetle(W);
{
  const third = rank("Third", W).step, first = rank("First", W).step, fourth = rank("Fourth", W).step, labels = eventStockParents(W, "Third").filter((p) => /Dusk Beetle's (next step|kills)/.test(p.label)).map((p) => p.label);
  const ok = b0.length > 0 && b0.every((s) => !!s.belt && s.fighters[0] === "First" && held(s) === 0 && s.kills >= 1 && s.want >= 1) // task 136 (B): a trip's take, a stack worn and the rest in the bag (no stack's cap)
    // task 130 (A): a belt potion another stock shares (the Sea Marauder's Greater Health) is that stock's one parent, the beetle's kills in it
    && labels.length > 0 && labels.every((l) => /^a kill's belt: .+ ×\d+ for the Dusk Beetle's next step \(First \d+ kills\) — 0 held; for \d+ Dusk Beetle Shell for /.test(l) || /the Dusk Beetle's kills \(First, ~\d+ kills a (stack|trip)\).* \d+ Dusk Beetle Shell for /.test(l))
    && /^worker, a kill's belt: /.test(third.why);
  const waits = /the Dusk Beetle's kill waits for its belt: /.test(first.why);
  // one hunter a drop, a capped fighter first: no worker takes the beetle while its belt is short (Fourth, combat 46, would)
  const beetle0 = (s: typeof first): boolean => (s.work as { monster?: string }).monster === "dusk_beetle";
  cases.push(["1. the belt laid up: the potions of First's step at the beetle, brewed by Third; First's kill waits for it, no worker takes it", ok && waits && !beetle0(first) && !beetle0(fourth),
    `${b0.map((s) => `${s.code} want ${s.want} (${s.kills} kills) held ${held(s)}`).join(", ")} | ${labels[0]?.slice(0, 200)} | Third: ${third.why.slice(0, 140)} | First: ${first.key} — ${(/the Dusk Beetle's kill waits[^;]*/.exec(first.why) ?? [""])[0].slice(0, 200)} | Fourth: ${fourth.key}`]);
}
const banked = passed(withBank(W, Object.fromEntries(b0.map((s) => [s.code, keepOf(W, s.code) + s.want]))));
{
  const r = rank("First", banked), s = r.step, kills = beetle(banked)[0]?.kills ?? 0;
  const take = Object.keys(s.withdraw ?? {}).filter((c) => b0.some((x) => x.code === c));
  // the step's hours: the fight's time (stockPlans' `time`), not its price with the potions' chain (`sec`)
  const sp = stockPlans(banked).get("dusk_beetle"), per = (s.hours * 3600) / Math.max(1, s.units);
  const ok = s.target === "src:dusk_beetle_shell" && s.reason?.rule === "kit" && s.units === Math.floor(kills) && !!sp?.time && per <= sp.time * 1.05 && per < sp.sec / 2 && take.length === b0.length;
  cases.push(["2. then the kills: the belt banked, First's step at the beetle at once — its kills the belt's, its hours the fight's time", ok,
    `${s.key} [${s.reason?.rule}] ×${s.units} (${s.hours.toFixed(2)} h, ${Math.round(per)} s a kill: the time ${Math.round(sp?.time ?? 0)} s, the price ${Math.round(sp?.sec ?? 0)} s; the belt's ${kills} kills) — ${s.why.slice(0, 300)}`]);
}
{
  // task 136 (B): its take past a slot's stack — the units past 100 in the bag beside its food and the drops of its kills (a stay's room)
  const s = rank("First", banked).step, wd = s.withdraw ?? {}, bag = banked.characters.find((c) => c.name === "First")!.inventory_max_items;
  const pots = Object.entries(wd).filter(([c]) => item(c)?.type === "utility"), over = pots.reduce((t, [, q]) => t + Math.max(0, q - 100), 0);
  const food = Object.entries(wd).filter(([c]) => item(c)?.type === "consumable").reduce((t, [, q]) => t + q, 0);
  const stackKills = Math.floor((100 * s.units) / Math.max(1, ...pots.map(([, q]) => q)));
  cases.push(["6. B: the step's take past a stack — the rest in the bag beside its food and the drops, its kills past a stack's", over > 0 && s.units > stackKills && over + food <= foodRoom(bag, "dusk_beetle", s.units),
    `×${s.units} (a stack's ${stackKills}) · ${JSON.stringify(wd)} · past the stacks ${over} + food ${food} ≤ the room ${foodRoom(bag, "dusk_beetle", s.units)} of ${bag}`]);
}
{
  const made = withBank({ ...banked, characters: banked.characters.map((c) => (c.name === "Second" ? { ...c, weaponcrafting_level: 50 } : c)) }, { dusk_beetle_shell: 24 });
  const s = rank("Second", made).step, f = rank("First", passed(made)).step;
  cases.push(["3. then the craft: the shells banked, weaponcrafting 50 — the Adamantite Sword made, no shell asked", s.target === "gear:adamantite_sword" && f.target !== "src:dusk_beetle_shell",
    `Second: ${s.key} — ${s.why.slice(0, 200)} | First: ${f.key}`]);
}
{
  // the chat's lines without any `alone` (D's line too: the efreet's own stock of Health Potion is the beetle's no candidate, as on 07f4b87)
  const none = passed(staged({})), s = eventStocks(none).filter((x) => x.monster === "dusk_beetle" || x.monster === "sandwarden");
  cases.push(["4. no `alone` for the beetle and the sandwarden: no belt there", s.every((x) => !x.belt) && !eventStockParents(none, "Third").some((p) => /a kill's belt/.test(p.label)),
    `${s.map((x) => `${x.monster} ${x.code} ${x.want}`).join(", ") || "no stock"}`]);
}
{
  const ef = (w: World) => eventStocks(w).filter((x) => x.monster === "efreet_sultan");
  const e = spawnOf(eventOf("portal_efreet_sultan")!, W.now)!, up = (w: World): World => ({ ...w, events: [...w.events, e] });
  const shut = eventMembers(e, up(W)), lines = passed(staged(LINES.alone));
  const four = passed(withBank(W, { adamantite_sword: 1, darkforged_shield: 1, white_knight_pants: 1, greater_emerald_amulet: 1 })), open = eventMembers(e, up(four));
  const first = open.members.find((m) => m.name === "First");
  cases.push(["5. D: `alone.efreet_sultan: []` — no stock, nobody goes; the sword and the three banked — First goes with no potion", !ef(W).length && !shut.members.length && ef(lines).length > 0 && !!first && !Object.keys(first.take ?? {}).some((c) => c.endsWith("_potion")),
    `the empty line: ${ef(W).length} stocks, members ${shut.members.length} (${shut.others[0]?.why.slice(0, 90)}) | the lines without it: ${ef(lines).map((x) => `${x.code} ×${x.want}`).join(", ")} | the four banked: ${open.members.map((m) => `${m.name}: ${m.why}`).join(" | ").slice(0, 200)}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-kill-belt: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
