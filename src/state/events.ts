// Derived lookups over the active-events signal (see store.ts): which tiles
// are temporarily overridden and what content is currently reachable. Pure reads — no API calls here;
// the signal is filled by reconcile() and pruned by the 4 Hz clock.

import { activeEvents } from "./store";
import { tileAt } from "../catalog";
import type { ActiveEvent } from "../types/api";
import type { GameMap } from "../types/catalog";

/** One spawn of an event (the same event code respawns later with a new created_at). */
export const eventKey = (e: ActiveEvent): string => `${e.code}@${e.created_at}`;

/** The active events that haven't expired yet (live signal read). */
export function liveEvents(): ActiveEvent[] {
  const t = Date.now();
  return activeEvents.value.filter((e) => Date.parse(e.expiration) > t);
}

/** The event tile at a coordinate, if an unexpired event overrides it. */
export function eventTileAt(x: number, y: number, layer = "overworld"): GameMap | undefined {
  return liveEvents().find((e) => e.map.x === x && e.map.y === y && (e.map.layer ?? "overworld") === layer)?.map;
}

/** The tile at a coordinate as the game currently shows it: event override first, then the static map. */
export function liveTileAt(x: number, y: number, layer = "overworld"): GameMap | undefined {
  return eventTileAt(x, y, layer) ?? tileAt(x, y, layer);
}

/** The unexpired event (if any) currently spawning this content. */
export function eventForContent(type: string, code: string): ActiveEvent | undefined {
  return liveEvents().find((e) => e.map.interactions?.content?.type === type && e.map.interactions.content.code === code);
}
