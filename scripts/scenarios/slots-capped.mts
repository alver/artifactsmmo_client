// Task 142 (D): a capped hero's three artifact slots across fight → gather → fight. Ann (level 50, the planner's) wears the Novice
// Guide, the Lost World Map and the Altar Doll; no job of hers earns XP the stage asks (the hook exec.ts setAskedOf: none). The
// fight steps wear the star, the totem and the pearl (a kill step's `wear`), the gather's reset the doll, the star and the pearl.
// The artifacts change only at the three resets, each converging in one pass (one unequip, one equip, batched), the guide and the map
// banked at the first and never worn again, and no bank trip is added (five moves: bank → chickens → bank → rocks → bank → chickens).
// On the start (1216d14) the guide and the map stay worn: one slot is left (the pearl in the fights), the star and the totem never on.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, runQueue } from "../../src/state/queue";
import * as exec from "../../src/state/exec";
import { plannerOn } from "../../src/state/store";
import { slotCode } from "../../src/types/api";
import type { Character } from "../../src/types/api";
import type { QueueItem } from "../../src/plan/queue";

const wear = { weapon: "copper_dagger", artifact1: "new_year_star", artifact2: "altar_totem", artifact3: "perfect_pearl" };
const fight = (n: number): QueueItem[] => [
  { id: `pl:ach:made_up_chickens:0@Ann#${n}:0`, kind: "gear", job: { kind: "fight", monster: "chicken" }, reset: true, wear },
  { id: `pl:ach:made_up_chickens:0@Ann#${n}:1`, kind: "fight", monster: "chicken", times: 2, done: 0, gear: true, take: {}, wear },
];
const gather: QueueItem[] = [
  { id: "pl:src:copper_ore@Ann#1:0", kind: "gear", job: { kind: "gather", skill: "mining" }, reset: true },
  { id: "pl:src:copper_ore@Ann#1:1", kind: "gather", code: "copper_ore", resource: "copper_rocks", times: 2, done: 0, gear: true },
];
const arts = (c: Character): string => ["artifact1", "artifact2", "artifact3"].map((g) => slotCode(c, g as "artifact1")).filter(Boolean).sort().join(",");
await scenario(
  {
    characters: [{ name: "Ann", level: 50, mining_level: 50, x: 4, y: 1, artifact1_slot: "novice_guide", artifact2_slot: "lost_world_map", artifact3_slot: "altar_doll" }], // on the bank
    bank: { copper_dagger: 1, copper_pickaxe: 1, new_year_star: 1, altar_totem: 1, perfect_pearl: 1 },
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    plannerOn.value = { Ann: true };
    (exec as { setAskedOf?: (f: () => boolean) => void }).setAskedOf?.(() => false); // red first: absent on the start
    const seen: string[] = [];
    for (const items of [fight(1), gather, fight(2)]) {
      items.forEach((it, i) => insertItem("Ann", it, i));
      runQueue("Ann");
      await t.run({ until: () => !queues.value.Ann?.items.length || !!queues.value.Ann.items[0].error });
      seen.push(arts(t.world.chars.get("Ann")!));
    }
    t.eq(seen.join(" | "), "altar_totem,new_year_star,perfect_pearl | altar_doll,new_year_star,perfect_pearl | altar_totem,new_year_star,perfect_pearl", "each job wears its three");
    t.eq(t.calls("fight", "Ann").length + t.calls("gathering", "Ann").length, 6, "the three steps ran");
    t.ok(t.bank("novice_guide") === 1 && t.bank("lost_world_map") === 1, "the guide and the map banked");
    t.eq(t.calls("unequip", "Ann").length, 3, "one unequip a reset (batched)");
    t.eq(t.calls("equip", "Ann").length, 3, "one equip a reset (batched): the differ converges in one pass");
    t.eq(t.calls("move", "Ann").length, 5, "no bank trip of their own");
  },
);
