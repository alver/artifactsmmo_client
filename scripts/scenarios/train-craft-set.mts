// Task 091 (B): the train loop's craft is made in the craft's set where it pays. 12-07 08:46: Second crafted its five Elderwood
// Staffs in the Cyclops' fight set (155 wisdom, 1,004 XP a run) — its craft set (395) was banked at the step's start, before the
// hunt. Pia (owned, level 41: a bag of 180, a batch of 5 Battlestaffs) runs the planner's two train steps, each short of a drop it
// hunts itself: five Battlestaffs (the wolf's bones), then a level's last single run of a Skull Staff (the skeleton's skull and
// bones), the level's XP an hour 20,000. After the hunt the craft's set (Wolf Ears, Old Boots, Wisdom Amulet: 180 wisdom) adds
// 5 × 596 × 0.18 = 536 XP to the batch against the swap's 42 s at the bank (233 XP): worn before the batch; to the single run
// 556 × 0.18 = 100 XP: not worn, the run made in the fight set. No piece goes straight back (the bounce check).
import { scenario } from "../harness/index.mts";
import { plannerOn } from "../../src/state/store";

const CRAFT = ["wolf_ears", "old_boots", "wisdom_amulet"];

await scenario(
  {
    characters: [{ name: "Pia", level: 41, x: 4, y: 1, weaponcrafting_level: 20 }],
    bank: {
      hardwood_plank: 35, steel_bar: 25, blue_slimeball: 25, // five Battlestaffs but their Wolf Bones, one Skull Staff but its skeleton's
      skull_wand: 1, slime_shield: 1, piggy_helmet: 1, piggy_pants: 1, steel_boots: 1, skull_ring: 2, ruby_amulet: 1, // the fight set
      wolf_ears: 1, old_boots: 1, wisdom_amulet: 1, // the craft's set: wisdom 50 + 70 + 60
      cooked_trout: 200,
    },
    limits: { actions: 400, minutes: 180 },
  },
  async (t) => {
    t.queue("Pia", [
      { kind: "train", skill: "weaponcrafting", toLevel: 0, levels: 1, gear: true, code: "battlestaff", runs: 5, done: 0, xph: 20_000 },
      { kind: "train", skill: "weaponcrafting", toLevel: 0, levels: 1, gear: true, code: "skull_staff", runs: 1, done: 0, xph: 20_000 },
    ]);
    plannerOn.value = { Pia: true };
    t.world.forceFight("Pia", ...Array.from({ length: 15 }, () => ({ result: "win" as const, hpLost: 50, drops: [{ code: "wolf_bone", quantity: 1 }] })), { result: "win" as const, hpLost: 50, drops: [{ code: "skeleton_skull", quantity: 1 }, { code: "skeleton_bone", quantity: 4 }] });
    await t.run({ until: () => !t.q("Pia").items.length || !t.q("Pia").running });
    t.eq(t.q("Pia").items.length, 0, `both steps made: ${t.q("Pia").items[0]?.error ?? "done"}`);
    // the slots worn at each craft call, from the trace's equips and unequips
    const worn = new Map<string, string>(), at: Record<string, string[]> = {};
    for (const c of t.calls(undefined, "Pia")) {
      if (c.code !== 200) continue;
      if (c.action === "equip") for (const e of c.body as { code: string; slot: string }[]) worn.set(e.slot, e.code);
      if (c.action === "unequip") for (const e of c.body as { slot: string }[]) worn.delete(e.slot);
      if (c.action === "crafting") at[(c.body as { code: string }).code] = [...worn.values()].sort();
    }
    t.eq(t.calls("fight", "Pia").length, 16, "it hunts the wolf's bones and the skeleton's skull itself");
    t.ok(CRAFT.every((c) => at.battlestaff?.includes(c)), `the batch of five in the craft's set: ${at.battlestaff?.join(", ")}`);
    t.ok(!CRAFT.some((c) => at.skull_staff?.includes(c)) && !!at.skull_staff?.length, `the last single run in the set it hunted in: ${at.skull_staff?.join(", ")}`);
  },
);
