// Task 027c: gathering tools by need (gear.ts work (c)) on made-up worlds of the core (pure, no harness), from the fixture of
// 11-21 — its five characters at their levels, the roles table of 027:
//   1. a holder with an iron tool, the steel one craftable and its materials banked → the need holds and the crafter makes it
//      (Second, a worker at weaponcrafting 20: its first tier, before its craft to 30); 1b. iron held, steel and gold both
//      craftable → task 046 (A.1): the gold one, which saves the most after its cost (027c's "the lowest level" ended);
//   2. the tool dearer than what it saves → no need;
//   3. a fighter (no lane) → no tool;
//   4. two workers pinned to one lane → one copy (and with no pins, an event lane's extra gatherers ask for none);
//   5. the next gather step of the holder wears it;
//   1c. a worker hunts its own lane's tool's materials in a fight it is admitted to, not in one it is not (Alex);
//   6. task 027d (Alex): a tool ranks by its payback — on the World of 11-24 (scripts/fixtures/world-2026-11-24.json) at
//      fishing 20 with one Ogre Skin short, the skin's hunt is Third's first-tier pick over a fighter's need.
//   Task 046 (Alex: the tool that saves most, made first; coins off the floor):
//   7. weaponcrafting 30, the bank holding a Gold Pickaxe's bill, the steel one short of coins → the need is the gold one, for
//      Fourth at combat 27 and mining 37 (no character-level gate), the weaponcrafter's next step crafts it (rule `tool`), and
//      the holder's next mining step wears it; 8. the same at weaponcrafting 25 → the steel one (the gold one's G holds the
//      level road); 9. on the live World of 21:07 UTC on 11-28 (scripts/fixtures/world-2026-11-28-2107.json): Second crafts
//      the Gold Pickaxe, Third buys the Steel Fishing Rod's crystals before the stage's pieces (rule `tool` before `fed`; the
//      bank's cooked food over the fighters' burn, the stage's pieces taken as made), and
//      with a fighter's step resting on raw rat meat Third cooks first (`cook`); 10. 80 coins, 2 Astralyte Crystals asked → the
//      purchase is planned and no src:tasks_coin step (at 29 too: COIN_FLOOR 5); at 5 coins none is spent.
//   Task 135 (B): an event's extra gatherer — on the snapshot of 12-27 (scripts/fixtures/world-2026-12-27-0000.json: magic_harvester
//   and magic_lumberjack open, Second the woodcutting holder in the Mithril Axe, Fourth at woodcutting 35 by `hands`, no axe banked):
//  11. Fourth asks the best axe it may wear (the Gold Axe: woodcutting 30, inside ten levels of its skill), G ≤ H0 − H1 on its own
//      hours at the Magic Tree; Second, its crafter, works its chain (rule `tool`); banked, Fourth's trip to the Magic Apparition
//      wears it and no second is asked; with the Magic Tree's objectives done, none; every other need (the holders') as with Fourth
//      off the node (woodcutting 20).
//   node --import tsx scripts/check-tools.mts
// On 00151c3 (G + H1 ≤ 0.85 × H0 over the lane's next gate, the highest cut, a fighter forging a fighter's piece only) cases
// 1, 1b, 1c and 4 fail (8 of 11; from iron to steel the ratio is 0.875), 2, 3 and 5 hold. On 9375a24 (027c: the bundle over
// G + H1) case 6 fails. On 4c9f3b6 (045) 8 of 22 fail: 1b's first, 1c (its
// rule's label), 7's need and craft, 9's three (the cook case: no tool candidate there) and 10's 29 coins.
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { item, loadCatalog } from "../src/catalog";
import { rank, WEAR_SLOTS } from "../src/plan/planner/decide";
import { fightRec } from "../src/plan/planner/reach";
import type { BankItem } from "../src/types/api";
import { gearNeeds, gearPieces } from "../src/plan/planner/gear";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventMembers, eventOf, spawnOf } from "../src/plan/planner/events";
import { admitted } from "../src/plan/planner/reach";
import type { AccountAchievement, Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();

const fixture = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-21.json", "utf8")) as { world: World }).world;
const ROLES = {
  First: { role: "fighter" },
  Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"], fighterFrom: { skill: "weaponcrafting", level: 30 } },
  Third: { role: "worker", craft: ["gearcrafting", "cooking"], gather: ["alchemy", "fishing"] },
  Fourth: { role: "worker", craft: ["jewelrycrafting"], gather: ["mining", "woodcutting"] },
  Fifth: { role: "fighter" },
};
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const made = (code: string, points: number, type: string, target: string, total: number): AccountAchievement =>
  ({ code, name: code, description: "", points, completed_at: null, objectives: [{ type, target, total, progress: 0 }] }) as unknown as AccountAchievement;
/** The fixture with these achievements and this bank, every character on, the characters patched. */
function worldOf(achievements: AccountAchievement[], bank: Record<string, number>, patch: Record<string, Record<string, unknown>> = {}, roles: object = ROLES): World {
  return {
    ...fixture, achievements, current: {}, blocked: {}, bags: {}, bankSlots: undefined, nextExpansion: undefined, favors: undefined,
    bank: Object.entries(bank).map(([code, quantity]) => ({ code, quantity })),
    characters: fixture.characters.map((c) => ({ ...c, bag_slot: "satchel", ...patch[c.name] }) as Character), // task 044: a bag each (the bag need is check-wears')
    config: { ...fixture.config, roles, on: Object.fromEntries(ALL.map((n) => [n, true])) } as unknown as World["config"],
  };
}
const said = (s: Step): string => `${s.target} (${s.work.kind}) — ${s.why.slice(0, 220)}`;
const toolNeeds = (w: World, code: string) => gearNeeds(w).needs.filter((n) => n.pieces.has(code));
// task 048 (C.2): the cook runs ahead while the cooked food is under the fighters' burn — the tool cases bank no raw food (what
// they test is not the cook)
const RAW_FOOD = /^(trout|raw_|shrimp|gudgeon|bass|salmon|milk_bucket|egg|apple)/;
const noRaw = <T extends { code: string }>(b: T[]): T[] => b.filter((x) => !RAW_FOOD.test(x.code));
// task 055 (A): under the fighters' burn a worker's food step goes before `tool` — the tool cases bank cooked food over it
const fedBank = (b: BankItem[]): BankItem[] => [...noRaw(b).filter((x) => x.code !== "cooked_beef"), { code: "cooked_beef", quantity: 8000 }];
const cases: [string, boolean, string][] = [];

// Fourth (mining 29, the lane's holder) wears an iron pickaxe; a mining road to 35 and an iron objective are open
const ROAD = [made("made_up_gold", 5, "gathering", "gold_ore", 100), made("made_up_iron", 5, "gathering", "iron_ore", 300)];
const MATS = { steel_bar: 7, pig_skin: 3, spider_leg: 3, astralyte_crystal: 2 }; // one Steel Pickaxe

// ── 1. the need holds and the crafter makes it ──────────────────────────────
{
  const w = worldOf(ROAD, MATS);
  const n = toolNeeds(w, "steel_pickaxe");
  const s = rank("Second", w).step;
  cases.push(["a holder with an iron tool, the steel one craftable and its materials banked → the need holds", n.length === 1 && n[0].for === "Fourth" && n[0].G <= n[0].H0 - n[0].H1, n.map((x) => `${x.for}: ${x.work}: H0 ${x.H0.toFixed(1)} h, H1 ${x.H1.toFixed(1)} h, G ${x.G.toFixed(2)} h`).join("; ") || "no need"]);
  cases.push(["…and the crafter (Second, weaponcrafting 20) makes it", s.target === "gear:steel_pickaxe", `Second: ${said(s)}`]);
}

// ── 1b. Alex: the lowest-level tool that improves on the one held and pays, not the highest cut ──────────────────
{
  // Second (woodcutting 34, weaponcrafting 30, kept a worker) holds an iron axe; the bank feeds a Steel Axe and a Gold Axe
  const wood = [made("made_up_dead", 5, "gathering", "dead_wood", 300), made("made_up_ash", 5, "gathering", "ash_wood", 1000)];
  const mats = { steel_bar: 7, ogre_eye: 4, flying_wing: 2, astralyte_crystal: 2, dead_wood_plank: 2, gold_bar: 7, ruby: 1, magical_cure: 2, red_cloth: 3 };
  const roles = { ...ROLES, Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] } };
  const wcNeed = (held: string) => gearNeeds(worldOf(wood, { ...mats, [held]: 1 }, { Second: { woodcutting_level: 34, weaponcrafting_level: 30, weapon_slot: "" } }, roles)).needs.filter((x) => x.work.startsWith("woodcutting"));
  const say = (n: ReturnType<typeof wcNeed>) => n.map((x) => `${x.for}: ${[...x.pieces.keys()]}: ${x.work}: G ${x.G.toFixed(2)} h`).join("; ") || "no woodcutting tool need";
  const n = wcNeed("iron_axe"), g = wcNeed("steel_axe");
  cases.push(["iron held, steel and gold both craftable (and paying) → the gold one (046, A.1: it saves the most after its cost)", n.length === 1 && n[0].pieces.has("gold_axe"), say(n)]);
  cases.push(["…and with the steel one held, the gold one (046, A.2: replaced by the same rule)", g.length === 1 && g[0].pieces.has("gold_axe"), say(g)]);
}

// ── 1c. Alex: a worker hunts its own lane's tool's materials, in a fight it is admitted to ──────────────────────
{
  // Third (fishing 20, the lane's holder, gearcrafting 30) and the fixture's bank less its ogre skins; the Steel Fishing Rod
  // lacks 3 Ogre Skins — an ogre the fighters are admitted to as well
  const fish = [made("made_up_trout", 5, "gathering", "trout", 300), made("made_up_bass", 5, "gathering", "bass", 300)];
  const bank = { ...Object.fromEntries(fixture.bank.filter((b) => b.code !== "ogre_skin").map((b) => [b.code, b.quantity])), steel_bar: 7, green_cloth: 3, astralyte_crystal: 2 };
  const third = { fishing_level: 20, gearcrafting_level: 30 };
  const w1c = worldOf(fish, bank, { Third: third });
  const s = rank("Third", { ...w1c, bank: fedBank(w1c.bank) }).step;
  cases.push(["a worker hunts the materials of its own lane's tool when it is admitted (a fighter is admitted too)", s.target === "src:ogre_skin" && s.work.kind === "kill" && s.why.startsWith("worker, a tool"), `Third: ${said(s)}`]);
  const strip = Object.fromEntries(["weapon", "shield", "helmet", "body_armor", "leg_armor", "boots", "ring1", "ring2", "amulet", "rune"].map((g) => [`${g}_slot`, ""]));
  const w0 = worldOf(fish, { steel_bar: 7, green_cloth: 3, astralyte_crystal: 2 }, { Third: { ...third, ...strip } });
  const s0 = rank("Third", w0).step, rod = toolNeeds(w0, "steel_fishing_rod").some((x) => x.for === "Third"), adm = admitted(w0.characters.find((c) => c.name === "Third")!, w0, "ogre");
  cases.push(["…and not when it is not admitted", rod && !adm && s0.target !== "src:ogre_skin", `Third stripped (rod need ${rod}, admitted to the ogre ${adm}): ${said(s0)}`]);
}

// ── 2. the tool dearer than what it saves ───────────────────────────────────
{
  const w = worldOf([made("made_up_copper", 1, "gathering", "copper_ore", 5)], {}); // a few minutes of mining, nothing banked
  const all = gearNeeds(w).needs.filter((x) => x.pieces.has("steel_pickaxe") || x.work.includes("(tool"));
  cases.push(["the tool dearer than what it saves → no need", !all.length, all.map((x) => `${x.for}: ${x.work}: G ${x.G.toFixed(2)} h`).join("; ") || "no tool need"]);
}

// ── 3. a fighter (no lane) → no tool ─────────────────────────────────────────
{
  const w = worldOf(ROAD, MATS);
  const f = gearNeeds(w).needs.filter((x) => (x.for === "First" || x.for === "Fifth") && x.work.includes("(tool"));
  cases.push(["a fighter (no lane) → no tool", !f.length, f.map((x) => `${x.for}: ${x.work}`).join("; ") || "none for First and Fifth"]);
}

// ── 4. one copy a lane holder ────────────────────────────────────────────────
{
  const both = { ...ROLES, Third: { ...ROLES.Third, gather: [...ROLES.Third.gather, "mining"] } }; // Third and Fourth pinned to mining
  const w = worldOf(ROAD, MATS, {}, both);
  const n = toolNeeds(w, "steel_pickaxe"), copies = [...(gearPieces(w).get("steel_pickaxe")?.copies.values() ?? [])].reduce((a, b) => a + b, 0);
  cases.push(["two workers pinned to one lane → one copy", n.length === 1 && copies === 1, `${n.map((x) => x.for).join(", ") || "nobody"}; ${copies} copies`]);
  // no pins: the Strange Apparition's ore makes mining an event lane — its second and third gatherer are no holders
  const ev = worldOf([...ROAD, made("made_up_strange", 5, "gathering", "strange_ore", 10)], MATS, {}, {});
  const ne = gearNeeds(ev).needs.filter((x) => x.work.startsWith("mining"));
  cases.push(["…and with no pins an event lane's extra gatherers ask for no copy", ne.length === 1, ne.map((x) => `${x.for}: ${[...x.pieces.keys()]}`).join("; ") || "no mining tool need"]);
}

// ── 5. the holder's next gather step wears it ────────────────────────────────
{
  const w = worldOf([made("made_up_iron", 5, "gathering", "iron_ore", 30)], { steel_pickaxe: 1, iron_pickaxe: 1 }, { Fourth: { jewelrycrafting_level: 30 } });
  const s = rank("Fourth", w).step;
  cases.push(["the holder's next gather step wears the tool", s.work.kind === "gather" && s.wear?.weapon === "steel_pickaxe", `Fourth: ${said(s)}; wears ${s.wear?.weapon ?? "nothing"}`]);
}

// ── 6. task 027d (Alex): a tool ranks by its payback ────────────────────────────
{
  // the World of 11-24, where 027c's road starts, as on that road's day 2: the Steel Pickaxe and Steel Axe made (day 0.04),
  // Third at fishing 20 wearing the Spruce Fishing Rod (the iron tier), the Steel Fishing Rod's materials banked but one
  // Ogre Skin — on 027c's road the skins ranked 12th of 12 in Third's first tier
  const live = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-24.json", "utf8")) as { world: World }).world;
  const bank = new Map(live.bank.map((b) => [b.code, b.quantity]));
  for (const [c, q] of Object.entries(live.bags ?? {})) bank.set(c, (bank.get(c) ?? 0) + q);
  bank.set("ogre_skin", 2).set("astralyte_crystal", 2);
  const w: World = {
    ...live, bank: fedBank([...bank].map(([code, quantity]) => ({ code, quantity }))), bags: {}, current: {}, blocked: {}, favors: undefined, bankSlots: undefined, nextExpansion: undefined,
    characters: live.characters.map((c) => ({ ...c, bag_slot: "satchel", ...({ Third: { fishing_level: 20 }, Fourth: { weapon_slot: "steel_pickaxe" }, Second: { weapon_slot: "steel_axe" } } as Record<string, object>)[c.name] }) as Character),
    // task 030: the payback ranks a tool inside one tier — GEAR_FIRST off (on, a tool's leaf is tier (1b): check-gear-first)
    config: { ...live.config, roles: ROLES, on: Object.fromEntries(ALL.map((n) => [n, true])), gearFirst: "off" } as unknown as World["config"],
  };
  const r = rank("Third", w), all = [...r.objectives, ...r.levels, ...r.supply];
  const skin = all.find((c) => c.target.key === "src:ogre_skin");
  const other = all.filter((c) => c.need && c !== skin && c.step.parent !== skin?.step.parent).sort((a, b) => b.fit - a.fit || b.any - a.any)[0];
  const sc = (c: typeof skin) => (c ? `${c.target.key} fit ${c.fit.toExponential(2)} any ${c.any.toExponential(2)} (${c.step.why.slice(0, 110)})` : "none");
  cases.push(["fishing 20, an iron rod, one Ogre Skin short → the skin's hunt is the worker's first-tier pick (the rod ranked by its payback)", r.step.target === "src:ogre_skin", `Third: ${said(r.step)}; the skin: ${sc(skin)}; the best other need: ${sc(other)}`]);
}

// ── 7–10. task 046: the tool that saves most, tools first, coins off the floor ──────────────────────────────────
{
  const FARMER = fixture.achievements.find((a) => a.code === "tasks_farmer")!; // the Tasks Trader's gate: its crystals for coins
  const ORE = [FARMER, made("made_up_gold", 5, "gathering", "gold_ore", 3000), made("made_up_iron", 5, "gathering", "iron_ore", 9000)];
  const GOLD = { gold_bar: 7, dead_wood_plank: 2, magical_cure: 2, topaz: 1, demon_horn: 2 }; // one Gold Pickaxe
  const STEEL = { steel_bar: 7, pig_skin: 3, spider_leg: 3 }; // one Steel Pickaxe but its 2 Astralyte Crystals (24 coins)
  const roles = { ...ROLES, Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] } }; // a worker at weaponcrafting 30 (task 043)
  const at = (wc: number, bank: Record<string, number>) => worldOf(ORE, bank, { Second: { weaponcrafting_level: wc }, Fourth: { level: 27, mining_level: 37, jewelrycrafting_level: 30 } }, roles);
  const mine = (w: World) => gearNeeds(w).needs.filter((x) => x.work.startsWith("mining"));
  const say = (n: ReturnType<typeof mine>) => n.map((x) => `${x.for}: ${[...x.pieces.keys()]}: G ${x.G.toFixed(2)} h, H0 − H1 ${(x.H0 - x.H1).toFixed(1)} h`).join("; ") || "no mining tool need";
  const w30 = at(30, { ...GOLD, ...STEEL }), n30 = mine(w30), s30 = rank("Second", w30).step;
  cases.push(["7. weaponcrafting 30, a Gold Pickaxe's bill banked, the steel one short of coins → the gold one, for Fourth at combat 27 and mining 37", n30.length === 1 && n30[0].pieces.has("gold_pickaxe") && n30[0].for === "Fourth" && w30.characters.find((c) => c.name === "Fourth")!.level === 27, say(n30)]);
  cases.push(["…the weaponcrafter's next step crafts it (rule tool)", s30.target === "gear:gold_pickaxe" && s30.reason?.rule === "tool", `Second: ${said(s30)}`]);
  const f = rank("Fourth", at(30, { gold_pickaxe: 1, iron_pickaxe: 1 })).step;
  cases.push(["…and the holder's next mining step wears it", f.work.kind === "gather" && f.wear?.weapon === "gold_pickaxe", `Fourth: ${said(f)}; wears ${f.wear?.weapon ?? "nothing"}`]);
  const n25 = mine(at(25, { ...GOLD, ...STEEL }));
  cases.push(["8. the same at weaponcrafting 25 → the steel one (the gold one's G holds the level road)", n25.length === 1 && n25[0].pieces.has("steel_pickaxe"), say(n25)]);

  // 9. the live World of 21:07 UTC on 11-28: tools first, after the cook step
  const live = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-28-2107.json", "utf8")) as { world: World }).world;
  const lw: World = { ...live, current: {}, bankSlots: undefined };
  // task 055 (B): the listed pieces the bank feeds are made first (a piece first) — taken as made here: this case is the tool's
  const MADE = Object.fromEntries([...new Set((live.stages ?? []).flatMap((x) => x.pieces ?? []))].map((c) => [`gear:${c}@Third`, { until: live.now + 864e5, why: "check" }])); // task 052: a roomy bank — the tidy (the fighters' margin outdates level-20 gear) is not what this check tests
  const sec = rank("Second", lw).step, thr = rank("Third", { ...lw, bank: fedBank(lw.bank), blocked: MADE }), fedC = [...thr.objectives, ...thr.levels, ...thr.supply].filter((c) => c.staged);
  cases.push(["9. the live World: Second's next step crafts the Gold Pickaxe the bank covers (rule tool)", sec.target === "gear:gold_pickaxe" && sec.reason?.rule === "tool", `Second: ${said(sec)}`]);
  cases.push(["…Third takes the Steel Fishing Rod's crystals before the stage's pieces (rule tool before fed)", thr.step.target === "mat:astralyte_crystal" && thr.step.reason?.rule === "tool" && fedC.length > 0, `Third: ${said(thr.step)}; ${fedC.length} staged candidates (${fedC.slice(0, 2).map((c) => c.target.key).join(", ")})`]);
  // a fighter's step at the Owlbear that rests, the bank's cooked food gone and raw rat meat in it (the trout is a fishing
  // objective's own material: never cooked) → the cook step first (check-kitchen's 3b)
  const FOOD = (code: string): boolean => item(code)?.type === "consumable" && (item(code)?.effects ?? []).some((e) => e.code === "heal");
  const bank: BankItem[] = [...live.bank.filter((b) => !FOOD(b.code) && !/^(trout|raw_|shrimp|gudgeon|bass|salmon|milk_bucket|egg|apple|mushroom)/.test(b.code)), { code: "raw_rat_meat", quantity: 151 }];
  const cw0: World = { ...lw, bank };
  const fifth = cw0.characters.find((c) => c.name === "Fifth")!, r = fightRec(fifth, cw0, "owlbear")!;
  const wear = Object.fromEntries(WEAR_SLOTS.filter((g) => r.slots[g]).map((g) => [g, r.slots[g]!]));
  const cw: World = { ...cw0, current: { Fifth: { key: "lvl:combat:36@Fifth#1", target: "lvl:combat:36", character: "Fifth", as: "level", work: { kind: "kill", monster: "owlbear" }, units: 70, hours: 1.5, score: 0, why: "rests", wear, fight: { p: 1, sec: 77 } } } };
  const cs = rank("Third", cw), tl = [...cs.objectives, ...cs.levels, ...cs.supply].filter((c) => c.tool);
  cases.push(["…and with a fighter's step resting on the bank's raw rat meat, the cook step first (rule cook)", cs.step.reason?.rule === "cook" && tl.length > 0, `Third: ${said(cs.step)}; ${tl.length} tool candidates (${tl.slice(0, 2).map((c) => c.target.key).join(", ")})`]);

  // 10. coins off the floor: the Steel Pickaxe's 2 crystals asked
  const coins = (q: number) => {
    const w = at(30, { ...STEEL, tasks_coin: q });
    const all = ALL.filter((x) => (roles as Record<string, { role?: string }>)[x]?.role === "worker").flatMap((x) => { const r = rank(x, w); return [r.step, ...[...r.objectives, ...r.levels, ...r.supply].map((c) => c.step)].map((st) => ({ x, st })); });
    const buy = all.find(({ st }) => st.target === "mat:astralyte_crystal" && st.withdraw?.tasks_coin === 24), earn = all.find(({ st }) => st.target === "src:tasks_coin"), spent = all.filter(({ st }) => (st.withdraw?.tasks_coin ?? 0) > 0);
    return { buy, earn, spent, say: `${q} coins: ${buy ? `${buy.x} buys (${said(buy.st)})` : "no purchase"}; ${earn ? `${earn.x}: ${said(earn.st)}` : "no src:tasks_coin step"}; ${spent.length} steps spend coins` };
  };
  const c80 = coins(80), c29 = coins(29), c5 = coins(5);
  cases.push(["10. 80 coins, 2 Astralyte Crystals asked → the purchase is planned and no src:tasks_coin step", !!c80.buy && !c80.earn, c80.say]);
  cases.push(["…at 29 coins too (COIN_FLOOR 5)", !!c29.buy && !c29.earn, c29.say]);
  cases.push(["…and at 5 coins none is spent", !c5.spent.length, c5.say]);
}

// ── 11. task 135 (B): an event's extra gatherer's tool, on the snapshot of 12-27 ──────────────────────────────────
{
  const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-27-0000.json", "utf8")) as { world: World }).world;
  const at = (bank: Record<string, number> = {}, patch: Record<string, Record<string, unknown>> = {}, done: string[] = []): World => ({
    ...fx, current: {}, market: undefined,
    bank: [...fx.bank.filter((b) => !(b.code in bank)), ...Object.entries(bank).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))],
    characters: fx.characters.map((c) => ({ ...c, ...patch[c.name] }) as Character),
    achievements: fx.achievements.map((a) => (done.includes(a.code) ? { ...a, objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a)),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"],
  });
  const wc = (w: World, who: string) => gearNeeds(w).needs.filter((x) => x.for === who && [...x.pieces.keys()].some((c) => item(c)?.subtype === "tool" && c.endsWith("_axe")));
  const say = (n: ReturnType<typeof wc>) => n.map((x) => `${x.for}: ${[...x.pieces.keys()]}: ${x.work}: G ${x.G.toFixed(2)} h, H0 ${x.H0.toFixed(2)} h, H1 ${x.H1.toFixed(2)} h`).join("; ") || "no axe need";
  const n = wc(at(), "Fourth");
  cases.push(["11. Fourth (woodcutting 35 by hands, no axe) beside the holder at the Magic Tree → the Gold Axe, G ≤ H0 − H1", n.length === 1 && n[0].pieces.has("gold_axe") && n[0].G <= n[0].H0 - n[0].H1 && n[0].key.startsWith("ach:magic_"), say(n)]);
  const s = rank("Second", at()).step;
  cases.push(["…Second, its crafter, works its chain (rule tool)", (s.target === "gear:gold_axe" || s.parent === "gear:gold_axe") && s.reason?.rule === "tool", `Second: ${said(s)} (parent ${s.parent})`]);
  const banked = at({ gold_axe: 1 }), ev = eventOf("magic_apparition")!, e = spawnOf(ev, banked.now)!;
  const trip = eventMembers(e, { ...banked, events: [...banked.events, e] }).members.find((m) => m.name === "Fourth");
  cases.push(["…banked, Fourth's trip to the Magic Apparition wears it and no second is asked", trip?.set?.weapon === "gold_axe" && !wc(banked, "Fourth").length, `Fourth's trip: ${trip ? `${trip.why.slice(0, 90)}; wears ${trip.set?.weapon ?? "nothing"}` : "no member"}; ${say(wc(banked, "Fourth"))}`]);
  const closed = wc(at({}, {}, ["magic_harvester", "magic_lumberjack"]), "Fourth");
  cases.push(["…with the Magic Tree's objectives done, none", !closed.length, say(closed)]);
  const sig = (w: World): string[] => gearNeeds(w).needs.filter((x) => !(x.for === "Fourth" && x.pieces.has("gold_axe"))).map((x) => `${x.for}: ${[...x.pieces.keys()]}: ${x.work}: G ${x.G.toFixed(2)}`).sort();
  const on = sig(at()), off = sig(at({}, { Fourth: { woodcutting_level: 20 } }));
  cases.push(["…every other need (the holders') as with Fourth off the node", on.join("|") === off.join("|"), `${on.length} needs; ${on.filter((x) => !off.includes(x)).join("; ") || "none differs"}${off.filter((x) => !on.includes(x)).map((x) => ` · off only: ${x}`).join("")}`]);
}

let bad = 0;
for (const [why, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${why}\n       ${detail}`);
}
console.log(bad ? `FAILED (${bad} of ${cases.length})` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
