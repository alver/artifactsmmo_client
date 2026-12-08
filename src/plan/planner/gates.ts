// Whether a character meets a gate (design A.2 rule 1), shared by decide, supply and gear. Pure.

import { monster as monsterOf } from "../../catalog";
import { nearestSpot, placeOf, admitted } from "./reach";
import { levelOf } from "./cost";
import { isDone } from "./targets";
import { dayLine, unbound } from "./stock";
import type { Character } from "../../types/api";
import type { Gate, Raid, World } from "./types";

/** Whether a character meets a gate now. */
export function met(g: Gate, ch: Character, world: World): boolean {
  switch (g.kind) {
    case "level": return levelOf(ch, g.lane) >= g.level;
    // shortcut: a monster 10+ levels above is never an admitted win from the bank (as pickMonster's cutoff), not solved
    case "win": return (monsterOf(g.monster)?.level ?? 99) <= ch.level + 10 && admitted(ch, world, g.monster);
    case "achievement": return world.achievements.some((a) => a.code === g.code && isDone(a));
    case "event": return world.events.some((e) => e.code === g.code && Date.parse(e.expiration) > world.now);
    // task 017, settled point 2: a route through the transitions this character's plan may open (reach.ts mayOf)
    case "layer": return !!nearestSpot(placeOf(ch), g.type, g.code, world, ch.name);
    case "group": return false;
    case "raid": return Object.values(world.raids ?? {}).some((r) => r.monster === g.monster && raidOpen(r, world.now));
  }
}

/** Task 094 (B): what a gate on an achievement waits for, as the waiting list and the party's line say it — "waits for
 *  clean_the_lab (0 of 100)". */
export function achWaits(code: string, world: World): string {
  const os = world.achievements.find((a) => a.code === code)?.objectives ?? [];
  return `waits for ${code} (${os.reduce((s, o) => s + Math.min(o.progress, o.total), 0)} of ${os.reduce((s, o) => s + o.total, 0)})`;
}

/** Task 071 (A): a raid's instance is open — the read says it is active, its pool not empty, its end not passed. */
export const raidOpen = (r: Raid, now: number): boolean => r.status === "active" && (r.left ?? 1) > 0 && now < (r.end ?? Infinity);

/** A target's gates this character does not meet; an admitted win is solved only when every other gate missing is a level
 *  (task 013: or an event — an event achievement sits behind its win like any other, bundle.ts). */
export function unmetGates(gates: Gate[], ch: Character, world: World): Gate[] {
  const out: Gate[] = gates.filter((g) => g.kind !== "win" && !met(g, ch, world));
  const ev = !!(world.config.events ?? 1);
  return out.some((g) => g.kind !== "level" && !(ev && g.kind === "event")) ? out : [...out, ...gates.filter((g) => g.kind === "win" && !met(g, ch, world))];
}

/** Why a field source is out of reach for everyone for now (an event that is not live, a boss, another layer, an
 *  achievement-gated tile), or undefined when only levels and wins stand in the way. */
export function outOfReach(gates: Gate[], world: World): string | undefined {
  for (const g of gates) {
    if (g.kind === "event" && !world.events.some((e) => e.code === g.code && Date.parse(e.expiration) > world.now)) return `an event (${g.code})`;
    if (g.kind === "group") return "a boss (group fight)";
    if (g.kind === "raid") return "a raid (the party's)";
    // task 017: another layer is out of reach only while no character that is on may open the way there
    // task 096 (A): the way there is a fare the bank pays and the day's ceiling does not — said so
    if (g.kind === "layer" && !world.characters.some((c) => isOn(c.name, world) && met(g, c, world))) return unbound(world) !== world && world.characters.some((c) => isOn(c.name, world) && met(g, c, unbound(world))) ? dayLine(world) : "another layer";
    if (g.kind === "achievement" && !world.achievements.some((a) => a.code === g.code && isDone(a))) return `the achievement ${g.code}`;
  }
  return undefined;
}

/** Whether the planner plans for this character (config.on; settled point 9 of task 009). */
export const isOn = (name: string, world: World): boolean => !!world.config.on[name];
