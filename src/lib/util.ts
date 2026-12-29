import type { Character } from "../types/api";

/** Game asset CDN — used only as a fallback for icons we didn't bundle. */
export const IMG = "https://artifactsmmo.com/images";

/** Image categories bundled under public/assets/<kind>/ (downloaded from the CDN). */
export type AssetKind = "items" | "monsters" | "resources" | "npcs" | "effects" | "badges" | "characters";

const ASSET_BASE = "/assets/";

/** Local-first icon URL: the bundled copy under public/assets/<kind>/<code>.png. */
export function asset(kind: AssetKind, code: string): string {
  return `${ASSET_BASE}${kind}/${code}.png`;
}

/**
 * `<img onError>` handler: if the bundled icon is missing, fall back to the CDN
 * once, then hide the image if that also fails. Keeps the UI resilient to codes
 * we didn't bundle (e.g. a new skin) or that have no art at all.
 */
export function assetFallback(kind: AssetKind, code: string) {
  return (e: Event) => {
    const img = e.target as HTMLImageElement;
    if (img.dataset.fellBack) {
      img.style.visibility = "hidden";
    } else {
      img.dataset.fellBack = "1";
      img.src = `${IMG}/${kind}/${code}.png`;
    }
  };
}

/** Seconds left on a character's cooldown given the current clock (ms). */
export function cooldownRemaining(ch: Character, nowMs: number): number {
  if (!ch.cooldown_expiration) return 0;
  const left = (new Date(ch.cooldown_expiration).getTime() - nowMs) / 1000;
  return left > 0 ? left : 0;
}

/** Task 032 (E): the game's clock less this machine's, ms — the latest echo's `cooldown.started_at` less its arrival here (the
 *  echo's `remaining_seconds` is whole seconds; `started_at` has the milliseconds) — and the characters whose echo this run saw. */
let skew = 0;
const echoed = new Set<string>();
export function noteEcho(name: string, startedAt: string | undefined, arrival: number): void {
  const s = Date.parse(startedAt ?? "");
  if (!Number.isFinite(s)) return;
  skew = s - arrival;
  echoed.add(name);
}
/** Seconds left on a character's cooldown by the game's clock (this machine's corrected by the echoes' skew); before the
 *  character's first echo of the run, by this machine's clock as before. */
export const cooldownLeft = (ch: Character, nowMs: number): number => cooldownRemaining(ch, nowMs + (echoed.has(ch.name) ? skew : 0));
/** Task 139 (B): the game's clock as the echoes give it (this machine's corrected by their skew: the last echo's `started_at` less its
 *  arrival, so it runs late by that call's processing and way back, never early) — a raid's opening is the game's instant. */
export const gameNow = (): number => Date.now() + skew;

/** "body_armor" -> "Body Armor", "ring1" -> "Ring 1". */
export function slotLabel(slot: string): string {
  return slot
    .replace(/_/g, " ")
    .replace(/(\d+)/, " $1")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function pct(cur: number, max: number): number {
  if (!max) return 0;
  return Math.max(0, Math.min(100, (cur / max) * 100));
}

export function clockTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

/** "copper_rocks" -> "Copper Rocks", "god-of-the-sun" -> "God Of The Sun". */
export function titleCase(s: string): string {
  return s.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/** A drop's per-action chance as a readable percentage ("100%", "8%", "0.5%"). */
export function dropChance(rate: number): string {
  if (rate <= 1) return "100%";
  const p = 100 / rate;
  return p >= 1 ? `${Math.round(p)}%` : `${p.toFixed(1)}%`;
}
