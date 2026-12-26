// Task 112 (A): a party at an event's boss — on the live copy of 12-14 21:10 UTC (scripts/fixtures/world-2026-12-14-2110.json: First and
// Fifth 50 on the mainland, Fourth 41 on the island mining for master_miner, Second 45, Third 36; the stage's thirds Second and Fourth),
// an Out Of The Ground up (the Duskworm, boss, at (-1, 19) underground on the island), the stage listing the_worm_turns (a scratch stage):
//   1. the event's order: the party First, Fourth, Fifth (First leads) — Fourth the third reached without a fare (on the island), First
//      and Fifth sailing (the fare 2,000 each), each its set and its belt from the party's pool, one win; Second and Third not in it;
//   2. too late in the spawn: "too far: N min would be left, a win takes M";
//   3. the demand covered (the_worm_turns done): nobody;
//   4. unlisted: nobody (the stage as it stands: "nobody needs it");
//   5. a listed raid opening before the spawn ends holds its members (the 50s, its third): no party of the rest;
//   6. a party on its trip is left as it is: its members "on the party's trip", nobody else sent;
//   7. the forward model: First's and Fifth's shares carry the party (First leads) — its win counted once, on the leader's event step
//      (the_worm_turns done there), the other's XP at the party's average level, no kill;
//   8. partyChoice leaves an event-only boss to the event's order: no party step at the Duskworm's live tile.
// On f0d441b (111): 1, 2, 6 and 7 fail ("a boss: group work"; no share).
//   node --import tsx scripts/check-party-event.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventMembers, eventOf, eventStep, sharesOf, spawnOf } from "../src/plan/planner/events";
import { advance } from "../src/plan/planner/forward";
import { partyChoice } from "../src/plan/planner/party";
import { stageOf } from "../src/plan/planner/stage";
import type { EventPlan } from "../src/plan/planner/events";
import type { World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-2110.json", "utf8")) as { world: World }).world;
const base: World = { ...fx, current: {}, market: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const st = stageOf(base)!;
// task 132: one party a raid (`raidParties` 1) — the Fairy's split keeps both parties' windows of potions from the Duskworm's
const listed = (w: World, add = ["the_worm_turns"]): World => ({ ...w, stages: w.stages!.map((s) => (s.name === st.name ? { ...s, achievements: [...(s.achievements ?? []), ...add], party: { ...s.party, raidParties: 1 } } : s)) });
const EV = "out_of_the_ground";
const up = (w: World, mins = 59): { plan: EventPlan; w: World } => {
  const e0 = spawnOf(eventOf(EV)!, w.now)!, e = { ...e0, expiration: new Date(w.now + mins * 60_000).toISOString() };
  const we = { ...w, events: [...w.events, e] };
  return { plan: eventMembers(e, we), w: we };
};
const tail = (p: EventPlan): string => p.line.slice(p.line.indexOf(" — ") + 3, p.line.indexOf(" — ") + 900);
const why = (p: EventPlan, n: string): string => p.others.find((o) => o.name === n)?.why ?? "";
const cases: [string, boolean, string][] = [];
const W = listed(base);

{
  const { plan: p } = up(W), m = Object.fromEntries(p.members.map((x) => [x.name, x]));
  const trio = p.members.map((x) => x.name).join(",") === "First,Fourth,Fifth" && p.members.every((x) => x.party?.leader === "First" && x.party.members.join(",") === "First,Fourth,Fifth" && x.actions === 1);
  const fares = m.First?.fare === 2000 && m.Fifth?.fare === 2000 && !m.Fourth?.fare && /the third, no fare/.test(m.Fourth?.why ?? "");
  const belts = p.members.every((x) => Object.keys(x.take ?? {}).some((c) => c.endsWith("_potion")) && Object.keys(x.set ?? {}).length > 5);
  cases.push(["1. the event's order: First, Fourth (the island's third, no fare), Fifth — the fares of two, the belts, one win",
    trio && fares && belts && /not in the party/.test(why(p, "Second")) && (p.members[0].party?.p ?? 0) >= base.config.risk.minWin, tail(p)]);
}
{
  const { plan: p } = up(W, 4);
  cases.push(["2. too late in the spawn: the line", !p.members.length && /^too far: \d+ min would be left, a win takes \d+$/.test(why(p, "First")), tail(p)]);
}
{
  const done: World = { ...W, achievements: W.achievements.map((a) => (a.code === "the_worm_turns" ? { ...a, completed_at: new Date(W.now).toISOString(), objectives: a.objectives.map((o) => ({ ...o, progress: o.total })) } : a)) };
  const { plan: p } = up(done);
  cases.push(["3. the demand covered: nobody goes", !p.members.length && /nobody needs it/.test(p.line), tail(p)]);
}
{
  const { plan: p } = up(base);
  cases.push(["4. unlisted: nobody", !p.members.length && /nobody needs it/.test(p.line), tail(p)]);
}
{
  const raid = W.raids!.enchanted_fairy;
  const soon: World = { ...W, raids: { enchanted_fairy: { ...raid, status: "inactive", next: W.now + 30 * 60_000 } as typeof raid } };
  const { plan: p } = up(soon);
  cases.push(["5. the listed raid opening before the spawn ends holds its members: no party", !p.members.length && /the raid's member/.test(why(p, "First")) && /the raid's member/.test(why(p, "Fourth")), tail(p)]);
}
{
  const { plan: p0, w } = up(W);
  const busy = Object.fromEntries(p0.members.map((x) => [x.name, p0.key]));
  const e = w.events.find((x) => x.code === EV)!, p = eventMembers(e, w, busy);
  cases.push(["6. a party on its trip is left as it is", p.members.map((x) => `${x.name}: ${x.why}`).join("; ") === "First: on the party's trip; Fourth: on the party's trip; Fifth: on the party's trip" && /not needed: the party is on its trip/.test(why(p, "Second")), tail(p)]);
}
{
  const a = sharesOf("First", W).find((s) => s.code === EV), b = sharesOf("Fifth", W).find((s) => s.code === EV), c = sharesOf("Third", W).find((s) => s.code === EV);
  const lead = a?.party && eventStep("First", EV, 1, a.perKill, 0, a.party), mate = b?.party && eventStep("Fifth", EV, 1, b.perKill, 0, b.party);
  const after = lead ? advance(W, lead) : W, ach = after.achievements.find((x) => x.code === "the_worm_turns");
  const w2 = mate ? advance(W, mate) : W, xp = (w: World, n: string): number => w.characters.find((x) => x.name === n)!.xp;
  const fifthKill = w2.achievements.find((x) => x.code === "the_worm_turns")?.objectives[0].progress ?? -1;
  cases.push(["7. the forward model: the party's shares, its win counted once on the leader's step, the other's XP at the average",
    a?.party?.leader === "First" && b?.party?.leader === "First" && !c && !!ach?.completed_at && fifthKill === 0 && xp(w2, "Fifth") > xp(W, "Fifth"),
    `First share ${a?.share.toExponential(2)} (${a?.sec.toFixed(0)} s a win, fare ${a?.fare?.toFixed(1)} gold/s); Fifth ${b?.share.toExponential(2)}; Third none; the_worm_turns after First's step: ${ach?.completed_at ? "done" : "open"}; after Fifth's: ${fifthKill} kills, XP +${xp(w2, "Fifth") - xp(W, "Fifth")}`]);
}
{
  const { w } = up(W), pc = partyChoice(w, "First");
  cases.push(["8. no party step at the Duskworm's live tile (the event's order is its one writer)", pc?.boss !== "duskworm", `partyChoice(First): ${pc ? `${pc.boss} ${pc.waits ?? ""}` : "none"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-party-event: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
