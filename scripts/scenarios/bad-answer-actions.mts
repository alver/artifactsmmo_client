// Task 119 (A): an answer that is not the game's JSON is no outcome, whatever the action. The night of 12-18 about 225 empty
// answers were played as real ones in 25 s, each sent again at once ("move: moved" ×102, "nothing gathered", "rested +0 hp").
// Here: Ivy's first two moves are answered 502 "Bad Gateway" and her first two gatherings `{}` — the client waits and sends
// again (2 s, 4 s), nothing is folded and no unit counted, no hold. Gus's gatherings are answered 502 seven times in a row —
// past the client's six retries: the code-0 error the runner holds 60 s (a `hold` record), as a transport failure's. Ben's
// rest is answered `{"data":{}}` — no cooldown, no character: act() folds nothing and it is held the same way. On 3528436
// each bad answer was folded as an echo and the action sent again at once.
import { scenario } from "../harness/index.mts";
import { characters } from "../../src/state/store";
import { queues } from "../../src/state/queue";

await scenario(
  {
    characters: [
      { name: "Ivy", x: 0, y: 0 }, // two tiles from the copper rocks
      { name: "Gus", x: 2, y: 0 }, // on the copper rocks
      { name: "Ben", level: 10, hp: 20, weapon_slot: "copper_dagger", x: 0, y: 1 }, // on the chickens, hurt
    ],
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    t.world.fault({ who: "Ivy", action: "move", n: 2, code: 502, body: "Bad Gateway" });
    t.world.fault({ who: "Ivy", action: "gathering", n: 2, code: 200, body: "{}" });
    t.world.fault({ who: "Gus", action: "gathering", n: 7, code: 502, body: "Bad Gateway" });
    t.world.fault({ who: "Ben", action: "rest", n: 1, code: 200, body: '{"data":{}}' });
    t.queue("Ivy", [{ kind: "gather", code: "copper_ore", resource: "copper_rocks", times: 2, done: 0 }]);
    t.queue("Gus", [{ kind: "gather", code: "copper_ore", resource: "copper_rocks", times: 2, done: 0 }]);
    t.queue("Ben", [{ kind: "fight", monster: "chicken", times: 1, done: 0 }]);
    await t.run({ until: () => ["Ivy", "Gus", "Ben"].every((n) => !queues.value[n]?.items.length || !!queues.value[n].items[0].error) });

    const gaps = (who: string, action: string, n: number): number[] => { const c = t.calls(action, who); return c.slice(1, n + 1).map((x, i) => Math.round((x.t - c[i].t) / 1000)); };
    t.eq(["Ivy", "Gus", "Ben"].map((n) => queues.value[n]?.items ?? []), [[], [], []], "every queue ran to its end, none paused");
    t.eq([t.calls("move", "Ivy").length, t.calls("gathering", "Ivy").length, characters.value.Ivy.inventory.find((s) => s.code === "copper_ore")?.quantity], [3, 4, 2],
      "Ivy: two bad moves, one real; two empty gatherings, two real — no unit counted of the empty ones");
    t.ok(gaps("Ivy", "move", 2).every((s, i) => s >= [2, 4][i]) && gaps("Ivy", "gathering", 2).every((s, i) => s >= [2, 4][i]), `…each sent again only after the client's wait: moves ${gaps("Ivy", "move", 2)} s, gatherings ${gaps("Ivy", "gathering", 2)} s`);
    const holds = t.journal("hold");
    t.eq(holds.map((h) => [h.who, h.status]), [["Ben", 0], ["Gus", 0]], "a hold each for Ben (an answer with no echo, held at once) and Gus (seven bad answers in a row, after the client's 90 s); none for Ivy");
    t.ok(holds.every((h) => Date.parse(h.to as string) - Date.parse(h.from as string) >= 59_000), "…held a minute each");
    t.eq(t.calls("gathering", "Gus").length, 9, "Gus: seven bad answers, two gatherings");
    t.ok(t.devlog().some((l) => l.includes("Gus queue: network trouble — retrying in 60s (bad answer 502: Bad Gateway)")), "the runner's line names the bad answer");
    t.ok(t.devlog().some((l) => /Ben queue: network trouble — retrying in 60s \(.*no echo/.test(l)), "…and the answer with no echo");
    t.eq(t.calls("fight", "Ben").length, 1, "Ben rested, then fought");
  },
);
