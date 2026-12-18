// Task 057 (A): a failed read of the bank's items at boot keeps the bank. 11-30: the game answered badly; before 057 a
// restart then read an empty bank and every hero decided its step on it until the first bank echo. Boot 1 reads the bank,
// switches Pia on and records her first step (no action taken), hands her back and restarts with `/my/bank/items` failing.
// Boot 2: the engine's bank is the stored one, a raw line says so, and Pia's first step is boot 1's.
import { achievement, scenario } from "../harness/index.mts";
import { planner, setPlannerConfig } from "../../src/state/planner";
import { bankItems } from "../../src/state/store";

interface Carry { bank: unknown; step: unknown }

await scenario(
  {
    characters: [{ name: "Pia", level: 10, x: 4, y: 1 }],
    bank: { copper_dagger: 1, feather: 7 },
    achievements: [achievement("chicken_hunt", 5, ["combat_kill", "chicken", 40])],
    limits: { actions: 100, minutes: 30 },
  },
  async (t) => {
    const first = async (): Promise<Carry> => {
      setPlannerConfig({ on: { Pia: true } });
      await t.run({ until: () => !!planner.value.current.Pia && !planner.value.current.Pia.over });
      const s = planner.value.current.Pia!.step;
      return { bank: bankItems.value, step: { key: s.key, withdraw: s.withdraw, why: s.why } };
    };
    if (t.boot === 1) {
      const c = await first();
      t.eq(t.calls().length, 0, "boot 1: Pia's step decided before any action");
      setPlannerConfig({ on: { Pia: false } });
      await t.run({ minutes: 1 }); // the debounced save lands (persist.ts saveState): the stored bank
      t.eq(t.calls().length, 0, "boot 1: no action before the restart");
      t.world.readFail["/my/bank/items"] = 7; // task 119: a 503 is retried six times by the client, then the read fails
      return t.restart(c);
    }
    const c = t.carried as Carry;
    t.eq(t.world.readFail["/my/bank/items"], 0, "boot 2: the bank's items read failed");
    t.eq(bankItems.value, c.bank, "boot 2: the engine's bank is the stored one");
    const s = await first();
    t.eq(s.step, c.step, "boot 2: Pia's first step is the one boot 1 took on the bank it read");
    await t.run({ minutes: 1 }); // the dev log's buffer flushes
    t.ok(t.devlog().some((l) => /sync: \/my\/bank\/items not read \(bad answer 503: .*\) — the known bank kept: 2 codes/.test(l)), "boot 2: a raw line says the stored bank was kept");
  },
);
