// Task 119 (A): a bad answer is no outcome. The night of 12-18 the game's gateway answered 502 "Bad Gateway" for about a
// minute; the client read the body as `{}`, played it as the fight's echo, and Fifth's four "fights" with no result were
// written as `loss` records — the brake ended the item and blocked the bat for 24 h. Here Cy (combat 20, a sure win over the
// green slime) has her first four fights answered 502 "Bad Gateway": the client waits and sends again (2 s, 4 s, 8 s, 16 s),
// the fight is fought once the game answers, and nothing is written of the four: no `loss`, no `miss`, no block. The raw
// lines name the 502. On 3528436 the first three were losses and the third braked.
import { scenario } from "../harness/index.mts";
import { insertItem, queues, runQueue } from "../../src/state/queue";
import { plannerOn } from "../../src/state/store";
import type { QueueItem } from "../../src/plan/queue";

const items: QueueItem[] = [
  { id: "pl:ach:made_up_slimes:0@Cy#1:0", kind: "gear", job: { kind: "fight", monster: "green_slime" }, reset: true, wear: { weapon: "copper_dagger" } },
  { id: "pl:ach:made_up_slimes:0@Cy#1:1", kind: "fight", monster: "green_slime", times: 3, done: 0, gear: true, take: {}, wear: { weapon: "copper_dagger" } },
];
await scenario(
  {
    characters: [{ name: "Cy", level: 20, x: 4, y: 1 }], // on the bank
    bank: { copper_dagger: 1 },
    limits: { actions: 200, minutes: 60 },
  },
  async (t) => {
    plannerOn.value = { Cy: true }; // the runner judges her as the planner's (its block hook writes for owned ones)
    t.world.fault({ who: "Cy", action: "fight", n: 4, code: 502, body: "Bad Gateway" });
    items.forEach((it, i) => insertItem("Cy", it, i));
    runQueue("Cy");
    await t.run({ until: () => !queues.value.Cy?.items.length || !!queues.value.Cy.items[0].error });

    const fights = t.calls("fight", "Cy");
    t.eq(fights.map((c) => c.code), [502, 502, 502, 502, 200, 200, 200], "four bad answers, then the three fights");
    t.eq(fights.slice(1, 5).map((c, i) => c.t - fights[i].t >= [2, 4, 8, 16][i] * 1000), [true, true, true, true], "each sent again only after the client's wait");
    t.eq(queues.value.Cy?.items ?? [], [], "the step ran to its end");
    t.eq([t.journal("loss").length, t.journal("miss").length, t.journal("block").length], [0, 0, 0], "no `loss`, no `miss`, no `block`");
    t.ok(t.devlog().filter((l) => l.includes("api POST /my/Cy/action/fight bad answer 502: Bad Gateway — retry")).length === 4, "a raw line each names the 502 and its body");
  },
);
