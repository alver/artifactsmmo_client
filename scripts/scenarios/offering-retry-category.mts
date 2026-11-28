// Task 047b (B): the hour between retries is a category's. 11-28: Fourth and Fifth were tried again for combat at 21:52:31, the
// alchemy offerings' potions were banked at 22:21, and both waited for 22:52:31. Here Pia (offering-retry's) has combat and
// alchemy open. Owlbear hair is banked: the tick at T tries combat again — and the hair is taken from the bank before Pia
// gets to it, so combat stays open. The hair comes back at T + 10 min, the potions at T + 26: the tick at T + 30 tries alchemy
// alone (combat's hour is not over), and combat comes back only at the first tick from T + 60. On ca18220 the hour was the
// character's: nothing before T + 60, then both.
import { achievement, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { bankItems } from "../../src/state/store";

const combat = { id: "off-c", category: "combat", type: "monster" as const, level_min: 1, level_max: 10, requirement: { code: "owlbear_hair", quantity: 6 }, favor: { target_type: "monster" as const, target_code: "owlbear", xp_multiplier: 1.5, drop_multiplier: 1.5 } };
const alchemy = { id: "off-a", category: "alchemy", type: "craft" as const, level_min: 1, level_max: 10, requirement: { code: "minor_health_potion", quantity: 10 }, favor: { target_type: "craft" as const, target_code: "minor_health_potion", xp_multiplier: 1.5, drop_multiplier: 1.5 } };

await scenario(
  {
    planner: { on: { Pia: true } },
    characters: [{ name: "Pia", level: 10, alchemy_level: 5, x: 4, y: 1 }],
    bank: { feather: 2 },
    achievements: [achievement("made_up_open", 1, ["combat_kill", "ogre", 1])], // nothing it can do: the fallback
    offerings: [combat, alchemy],
    limits: { actions: 1500, minutes: 180 },
  },
  async (t) => {
    const put = (code: string, n: number): void => {
      if (n) t.world.bank.set(code, n); else t.world.bank.delete(code);
      bankItems.value = [...bankItems.value.filter((b) => b.code !== code), ...(n ? [{ code, quantity: n }] : [])];
    };
    const tries = (): { at: number; cats: string }[] => t.devlog().filter((l) => l.includes("plan Pia: offering tried again: "))
      .map((l) => ({ at: Date.parse(l.slice(0, 24)), cats: l.split("offering tried again: ")[1].split(" — ")[0] }));
    await t.run({ minutes: 30 });
    put("owlbear_hair", 6);
    await t.run({ until: () => tries().length > 0, minutes: 10 });
    put("owlbear_hair", 0); // a fighter's step took it first: combat stays open
    const T = tries()[0].at;
    t.eq(tries()[0].cats, "combat", "the tick at T tries combat again");
    await t.run({ until: () => Date.now() >= T + 10 * 60_000 });
    put("owlbear_hair", 6);
    await t.run({ until: () => Date.now() >= T + 26 * 60_000 });
    put("minor_health_potion", 10);
    await t.run({ until: () => Date.now() >= T + 66 * 60_000 });
    const min = (x: { at: number }): number => Math.round((x.at - T) / 60_000);
    const later = tries().slice(1).map((x) => `${x.cats} at T + ${min(x)} min`);
    t.ok(later.length >= 2 && tries()[1].cats === "alchemy" && min(tries()[1]) >= 26 && min(tries()[1]) <= 31, `alchemy alone at the first tick after its potions: ${later.join("; ")}`);
    t.ok(tries().slice(1).every((x) => !x.cats.includes("combat") || min(x) >= 60) && tries().slice(2).some((x) => x.cats === "combat" && min(x) <= 65), `combat not again before T + 60, then at its tick: ${later.join("; ")}`);
    t.eq(t.world.altar.get("Pia")?.map((s) => s.status), ["completed", "completed"], `both completed in the end (T at ${((T - T0) / 60_000).toFixed(0)} min)`);
  },
);
