// In-memory static catalog: loaded once at boot, then queried synchronously.
// Use the accessor helpers (item, monster, …) from components — they return
// undefined safely before the catalog has loaded, so callers can fall back to
// the raw code.

import type {
  Achievement,
  Effect,
  GameMap,
  Item,
  Monster,
  Npc,
  Resource,
  Task,
} from "../types/catalog";
import { loadCatalogFile } from "./load";
import { loadAtlas } from "./atlas";
import { titleCase } from "../lib/util";

/** An event of public/data/events.json (task 013: the planner needs its tiles and cooldown, which the atlas lacks). */
export interface GameEvent {
  code: string;
  name: string;
  content: { type: string; code: string };
  maps: { x: number; y: number; layer: string }[];
  duration: number; // minutes up
  rate: number;     // a 1/rate chance a minute (docs/api/openapi.json EventSchema)
  cooldown: number; // minutes before it can be spawned with gems (the same schema)
}

export interface Catalog {
  items: Map<string, Item>;
  monsters: Map<string, Monster>;
  resources: Map<string, Resource>;
  maps: GameMap[];
  mapsByCoord: Map<string, GameMap>;
  effects: Map<string, Effect>;
  achievements: Map<string, Achievement>;
  tasks: Map<string, Task>;
  npcs: Map<string, Npc>;
  events: Map<string, GameEvent>;
}

let _catalog: Catalog | null = null;

const byCode = <T extends { code: string }>(arr: T[]): Map<string, T> =>
  new Map(arr.map((x) => [x.code, x]));

/** Task 124: a drop no table holds — the Shattered Star's dust, which every monster and resource drops while the event runs (1 in 100
 *  a fight, 1 in 200 a gather): nobody hunts it, no bag's room counts it, no fixture of before it moves; the event's own rule spends
 *  what comes (plan/planner/star.ts). */
const UNREAD_DROPS = new Set(["star_dust"]);
const unread = <T extends { drops: { code: string }[] }>(arr: T[]): T[] =>
  arr.map((x) => (x.drops?.some((d) => UNREAD_DROPS.has(d.code)) ? { ...x, drops: x.drops.filter((d) => !UNREAD_DROPS.has(d.code)) } : x));

export async function loadCatalog(): Promise<Catalog> {
  if (_catalog) return _catalog;
  const [items, monsters, resources, maps, effects, achievements, tasks, npcs, events] = await Promise.all([
    loadCatalogFile<Item>("items"),
    loadCatalogFile<Monster>("monsters"),
    loadCatalogFile<Resource>("resources"),
    loadCatalogFile<GameMap>("maps"),
    loadCatalogFile<Effect>("effects"),
    loadCatalogFile<Achievement>("achievements"),
    loadCatalogFile<Task>("tasks"),
    loadCatalogFile<Npc>("npcs"),
    loadCatalogFile<GameEvent>("events"),
    loadAtlas(),
  ]);

  // Several layers (overworld/underground/interior) share an (x,y). Prefer the
  // overworld tile when keying by coordinate, since that's what we display.
  const mapsByCoord = new Map<string, GameMap>();
  for (const m of maps) {
    const key = `${m.x},${m.y}`;
    if (!mapsByCoord.has(key) || m.layer === "overworld") mapsByCoord.set(key, m);
  }

  _catalog = {
    items: byCode(items),
    monsters: byCode(unread(monsters)),
    resources: byCode(unread(resources)),
    maps,
    mapsByCoord,
    effects: byCode(effects),
    achievements: byCode(achievements),
    tasks: byCode(tasks),
    npcs: byCode(npcs),
    events: byCode(events),
  };
  return _catalog;
}

/** The loaded catalog. Throws if called before loadCatalog() resolves. */
export function catalog(): Catalog {
  if (!_catalog) throw new Error("catalog not loaded yet");
  return _catalog;
}

export const item = (code: string): Item | undefined => _catalog?.items.get(code);
export const monster = (code: string): Monster | undefined => _catalog?.monsters.get(code);
export const resource = (code: string): Resource | undefined => _catalog?.resources.get(code);
export const achievement = (code: string): Achievement | undefined => _catalog?.achievements.get(code);
export const effect = (code: string): Effect | undefined => _catalog?.effects.get(code);
export const npc = (code: string): Npc | undefined => _catalog?.npcs.get(code);
export const task = (code: string): Task | undefined => _catalog?.tasks.get(code);
export const mapAt = (x: number, y: number): GameMap | undefined => _catalog?.mapsByCoord.get(`${x},${y}`);

/** Exact tile at a coordinate on a given layer (overworld/underground/interior). */
export const tileAt = (x: number, y: number, layer = "overworld"): GameMap | undefined =>
  _catalog?.maps.find((m) => m.x === x && m.y === y && (m.layer ?? "overworld") === layer);

/** Display name for an item code, falling back to the code itself. */
export const itemName = (code: string): string => _catalog?.items.get(code)?.name ?? code;

export interface ItemSource {
  kind: "gather" | "drop" | "craft" | "npc";
  label: string;
  x?: number;
  y?: number;
}

const _sourceCache = new Map<string, ItemSource[]>();

/**
 * How + where to obtain an item: gathered from a resource, dropped by a monster,
 * crafted at a workshop, or bought from an NPC — each with a map tile where it's
 * available. Derived from the static catalog and cached (catalog never changes).
 */
export function itemSources(code: string): ItemSource[] {
  if (!_catalog) return [];
  const cached = _sourceCache.get(code);
  if (cached) return cached;

  const cat = _catalog;
  const tileFor = (type: string, c: string) =>
    cat.maps.find((m) => m.interactions?.content?.type === type && m.interactions.content.code === c);
  const out: ItemSource[] = [];

  for (const r of cat.resources.values()) {
    if (r.drops?.some((d) => d.code === code)) {
      const t = tileFor("resource", r.code);
      out.push({ kind: "gather", label: `${r.name} · ${titleCase(r.skill)} Lv ${r.level}`, x: t?.x, y: t?.y });
    }
  }
  for (const m of cat.monsters.values()) {
    if (m.drops?.some((d) => d.code === code)) {
      const t = tileFor("monster", m.code);
      out.push({ kind: "drop", label: `${m.name} · Lv ${m.level}`, x: t?.x, y: t?.y });
    }
  }
  const it = cat.items.get(code);
  if (it?.craft) {
    const t = cat.maps.find(
      (m) => m.interactions?.content?.type === "workshop" && m.interactions.content.code === it.craft!.skill,
    );
    out.push({ kind: "craft", label: `${titleCase(it.craft.skill)} workshop · Lv ${it.craft.level}`, x: t?.x, y: t?.y });
  }
  for (const n of cat.npcs.values()) {
    if (n.items?.some((i) => i.code === code && i.buy_price != null)) {
      const t = tileFor("npc", n.code);
      out.push({ kind: "npc", label: n.name, x: t?.x, y: t?.y });
    }
  }

  _sourceCache.set(code, out);
  return out;
}

export interface ItemUseRecipe {
  code: string; // the item this recipe produces
  name: string;
  skill: string;
  level: number;
  quantity: number; // how many of THIS item one execution consumes
}
export interface ItemTrade {
  npc: string; // display name
  buy: number | null; // price the player PAYS to buy one
  sell: number | null; // price the player GETS for selling one
  currency: string; // "gold" or an item code
  x?: number;
  y?: number;
}
export interface ItemUses {
  recipes: ItemUseRecipe[]; // crafts that consume this item as an ingredient
  trades: ItemTrade[]; // NPCs offering to sell it to / buy it from the player
  currencyAt: { npc: string; offers: number; x?: number; y?: number }[]; // NPCs that take it as payment
}

const _usesCache = new Map<string, ItemUses>();

/**
 * Where an item is USED: recipes it's an ingredient of, NPC trade offers for
 * it (both directions, with prices), and NPCs that accept it as a currency
 * (e.g. tasks coins). The reverse of itemSources(); derived once and cached.
 */
export function itemUses(code: string): ItemUses {
  if (!_catalog) return { recipes: [], trades: [], currencyAt: [] };
  const cached = _usesCache.get(code);
  if (cached) return cached;

  const cat = _catalog;
  const tileFor = (type: string, c: string) =>
    cat.maps.find((m) => m.interactions?.content?.type === type && m.interactions.content.code === c);

  const recipes: ItemUseRecipe[] = [];
  for (const it of cat.items.values()) {
    const ing = it.craft?.items.find((i) => i.code === code);
    if (ing) recipes.push({ code: it.code, name: it.name, skill: it.craft!.skill, level: it.craft!.level, quantity: ing.quantity });
  }
  recipes.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

  const trades: ItemTrade[] = [];
  const currencyAt: ItemUses["currencyAt"] = [];
  for (const n of cat.npcs.values()) {
    const offers = n.items ?? [];
    for (const o of offers) {
      if (o.code === code && (o.buy_price != null || o.sell_price != null)) {
        const t = tileFor("npc", n.code);
        trades.push({ npc: n.name, buy: o.buy_price, sell: o.sell_price, currency: o.currency, x: t?.x, y: t?.y });
      }
    }
    const asCurrency = offers.filter((o) => o.currency === code && o.buy_price != null).length;
    if (asCurrency > 0) {
      const t = tileFor("npc", n.code);
      currencyAt.push({ npc: n.name, offers: asCurrency, x: t?.x, y: t?.y });
    }
  }

  const out = { recipes, trades, currencyAt };
  _usesCache.set(code, out);
  return out;
}
