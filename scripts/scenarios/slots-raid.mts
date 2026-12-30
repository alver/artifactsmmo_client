// Task 143 (A): a capped hero's three artifact slots across a lone fight → a raid's window → a gather. Ann (level 50, the planner's)
// wears the Novice Guide, the Lost World Map and the Altar Doll; no job of hers earns XP the stage asks (the hook exec.ts setAskedOf:
// none). Her lone fight wears the star, the totem and the pearl (its step's `wear`); the raid's step (decide.ts memberWear: the
// party's set and its kit in the three slots) the star, the totem and the Life Crystal; the gather's reset the doll, the star and the
// pearl. Ben and Cy join her at the Fairy (the raid opens 20 minutes in, 40,000 HP, forced wins to the pool's end). The artifacts change
// only at the three resets, each converging in one pass (one unequip, one equip, batched); no bank trip is added (Ann: bank →
// chickens → bank → the Beastmaster's door → the raid's tile → out → the bank → rocks); nobody stands; the raid's first fight goes out
// at its opening. The executor already unpinned a member's reset on the start (4e2bd4f): what 143 moves is the step's `wear`, which
// check-party-slots holds; this holds the path the new wear takes.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, runQueue } from "../../src/state/queue";
import * as exec from "../../src/state/exec";
import { setStageText } from "../../src/state/stage";
import { plannerOn } from "../../src/state/store";
import { slotCode } from "../../src/types/api";
import type { Character } from "../../src/types/api";
import type { QueueItem } from "../../src/plan/queue";

const NAMES = ["Ann", "Ben", "Cy"];
const tough = { level: 50, max_hp: 6_000, hp: 6_000, attack_earth: 200, dmg: 50, res_air: 80, x: 4, y: 1, gold: 5_000 }; // on the bank
const lone = { weapon: "copper_dagger", artifact1: "new_year_star", artifact2: "altar_totem", artifact3: "perfect_pearl" };
const inRaid = { weapon: "copper_dagger", artifact1: "new_year_star", artifact2: "altar_totem", artifact3: "life_crystal" };
const arts = (c: Character): string => ["artifact1", "artifact2", "artifact3"].map((g) => slotCode(c, g as "artifact1")).filter(Boolean).sort().join(",");
await scenario(
  {
    characters: NAMES.map((name) => ({ name, ...tough, ...(name === "Ann" ? { mining_level: 50, artifact1_slot: "novice_guide", artifact2_slot: "lost_world_map", artifact3_slot: "altar_doll" } : {}) })),
    bank: { copper_dagger: 1, copper_pickaxe: 1, new_year_star: 1, altar_totem: 1, perfect_pearl: 1, life_crystal: 1 },
    gold: 100_000,
    raid: { code: "enchanted_fairy", monster: "pixie", opensIn: 20, hours: 6, total: 40_000 },
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "s", fighters: 50, party: { raids: ["enchanted_fairy"] } }] })),
    limits: { actions: 600, minutes: 360 },
  },
  async (t) => {
    plannerOn.value = Object.fromEntries(NAMES.map((n) => [n, true]));
    (exec as { setAskedOf?: (f: () => boolean) => void }).setAskedOf?.(() => false);
    const r = t.world.raid!, win = { result: "win" as const, turns: 100, dmg: 10_000, used: {} };
    t.world.forceFight("Ann", win, win, win, win, win);
    const party = { key: "raid:enchanted_fairy@Ann#1", leader: "Ann", members: NAMES, p: 0.9, turns: 100, raid: { code: "enchanted_fairy", opens: r.opens, ends: r.ends, gold: 30_000 } };
    const raid = (n: string): QueueItem[] => [
      ...(n === "Ann" ? [{ id: "pl:raid:enchanted_fairy@Ann#1:0", kind: "gear", job: { kind: "fight", monster: "pixie" }, reset: true, wear: inRaid } as QueueItem] : []),
      { id: `pl:raid:enchanted_fairy@${n}#1:1`, kind: "fight", monster: "pixie", times: 0, done: 0, take: { gold: 5_000 }, party, ...(n === "Ann" ? { wear: inRaid } : {}) },
      { id: `pl:raid:enchanted_fairy@${n}#1:2`, kind: "deposit-all" },
    ];
    const steps: QueueItem[][] = [
      [{ id: "pl:ach:made_up_chickens:0@Ann#1:0", kind: "gear", job: { kind: "fight", monster: "chicken" }, reset: true, wear: lone },
        { id: "pl:ach:made_up_chickens:0@Ann#1:1", kind: "fight", monster: "chicken", times: 2, done: 0, gear: true, take: {}, wear: lone }],
      raid("Ann"),
      [{ id: "pl:src:copper_ore@Ann#1:0", kind: "gear", job: { kind: "gather", skill: "mining" }, reset: true },
        { id: "pl:src:copper_ore@Ann#1:1", kind: "gather", code: "copper_ore", resource: "copper_rocks", times: 2, done: 0, gear: true }],
    ];
    const seen: string[] = [];
    for (const items of steps) {
      // the raid's step pulls Ben and Cy as Ann's begins (state/planner.ts joinParty)
      if (items === steps[1]) for (const n of ["Ben", "Cy"]) { raid(n).forEach((it, i) => insertItem(n, it, i)); runQueue(n); }
      items.forEach((it, i) => insertItem("Ann", it, i));
      runQueue("Ann");
      await t.run({ until: () => !queues.value.Ann?.items.length || !!queues.value.Ann.items[0].error });
      seen.push(arts(t.world.chars.get("Ann")!));
    }
    t.eq(seen.join(" | "), "altar_totem,new_year_star,perfect_pearl | altar_totem,life_crystal,new_year_star | altar_doll,new_year_star,perfect_pearl", "each job wears its three");
    t.ok(t.bank("novice_guide") === 1 && t.bank("lost_world_map") === 1, "the guide and the map banked");
    t.eq(t.calls("unequip", "Ann").length, 3, "one unequip a reset (batched)");
    t.eq(t.calls("equip", "Ann").length, 3, "one equip a reset (batched): each converges in one pass");
    const fights = t.calls("fight").filter((c) => (c.body as { participants?: string[] } | undefined)?.participants);
    t.ok(fights.length >= 1 && fights[0].code === 200 && fights[0].t >= 20 * 60_000 - 2_000 && fights[0].t <= 20 * 60_000 + 30_000, `the raid's first fight at its opening (+${Math.round((fights[0]?.t ?? 0) / 1000)} s; it opens at +1,200 s), ${fights.length} fights to the pool's end`);
    t.eq(t.calls("move", "Ann").length, 7, "no bank trip of their own: bank → chickens → bank → the door → the raid → out → the bank → rocks");
    await t.run({ until: () => NAMES.every((n) => !queues.value[n]?.items.length), minutes: 30 }); // Ben and Cy heal, then see the window's end
    t.ok(NAMES.every((n) => !queues.value[n]?.items.length), `nobody stands: ${NAMES.map((n) => `${n} ${queues.value[n]?.items.map((it) => `${it.kind}${it.error ? ` (${it.error})` : ""}`).join(", ") || "done"}`).join("; ")}`);
  },
);
