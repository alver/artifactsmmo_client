// Event standing orders, runtime half: each live merchant spawn not handled yet
// gets its order (plan/events.ts merchantOrder) as the planner's `merchant`
// interrupt on the nearest free owned character, and the spawn is remembered
// (persisted), so polls and restarts never repeat it. An event that ends
// mid-trip skips the rest (missing map target, `partial` sells) and the step
// underneath resumes. Server-only, like every runner.
//
// Task 013: a monster or resource spawn and the characters the planner owns — the core decides the members
// (src/plan/planner/events.ts eventPlans: the demand, who goes, why not) at every poll while the spawn is up, and each
// member gets an `event` interrupt with the trip (tripOf); interrupt() is idempotent per character and spawn, so a
// spawn seen again adds only a character that became capable or free since. One `plan: event …` line per spawn, one
// more when a member joins later. Task 018: a character the planner does not own gets no order of any kind.

import { effect, signal } from "@preact/signals";
import { IS_SERVER } from "../lib/remote";
import { devlog } from "../lib/devlog";
import { journal } from "../lib/journal";
import { achievements, bankDetails, bankItems, characters, isOwned, pushLog } from "./store";
import { dropItem, tripEnds, queues } from "./queue";
import { setAskedOf, setReservedOf } from "./exec";
import { achSpawns, interrupt, planner, worldOf } from "./planner";
import { sellNow } from "./stage";
import { letGoSales, soldKept } from "../plan/planner/bank";
import { dayLeft, reserved } from "../plan/planner/stock";
import { pearlKept } from "../plan/planner/wears";
import { isOn } from "../plan/planner/gates";
import { namedFor, stageOf, wisdomAsked } from "../plan/planner/stage";
import { eventKey, liveEvents } from "./events";
import { merchantOrder, type EventOrder } from "../plan/events";
import { itemsOf } from "../plan/planner/compile";
import { namedBuys, npcBuys, sellerOf, tradeBuys } from "../plan/planner/supply";
import { baseParents } from "../plan/planner/consumables";
import { merchantPurse } from "../plan/planner/party";
import { eventDemandOpen, eventPlans as planEvents, tripOf } from "../plan/planner/events";
import type { Trips } from "../plan/planner/events";
import type { QueueItemInput } from "../plan/queue";
import type { ActiveEvent, Character } from "../types/api";

// Task 023, settled point 2: an owned character's own fight solves and its offerings leave what the planner's running steps
// reserved in the bank (exec.ts freeQty) — the hook is set here, the runtime module that reads the planner's World already
if (IS_SERVER) setReservedOf((name) => reserved(worldOf(Date.now()), name));
// task 142 (A): and whether a job's XP is asked of it (its wisdom artifacts pinned there)
// a throw there pins (asked: as before 142), never pauses a queue
if (IS_SERVER) setAskedOf((name, lane) => { try { const w = worldOf(Date.now()), ch = w.characters.find((c) => c.name === name); return !ch || wisdomAsked(ch, w, lane); } catch { return true; } });

const KEY = "ammo:v1:eventOrders";
function load(): Record<string, string> {
  try {
    return (JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, string>) ?? {};
  } catch {
    return {};
  }
}

/** Live event spawn → what the fleet does about it (shown on Fleet's "Needs you"). */
export const eventPlans = signal<Record<string, string>>(IS_SERVER ? load() : {});
if (IS_SERVER) effect(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(eventPlans.value));
  } catch {
    /* quota / unavailable — non-fatal */
  }
});

/** Characters free for a trip: owned, running queue, its head not an interrupt of the class event or higher.
 *  Task 018: a character the planner does not own is never free (it gets no order). */
function free(): Character[] {
  return Object.values(characters.value).filter((c) => {
    const q = queues.value[c.name];
    const head = q?.items[0];
    return isOwned(c.name) && !!q?.running && !/^pl:int:(group|event):/.test(head?.id ?? "");
  });
}

const isField = (e: ActiveEvent): boolean => ["monster", "resource"].includes(e.map.interactions?.content?.type ?? "");

/** The order for one merchant event: an EventOrder, "none" (nothing worth doing — done
 *  with it), or undefined (worth doing but nobody is free — retry next poll).
 *  A monster or resource spawn is the core's (ownedEvents): "none" here. */
function orderFor(e: ActiveEvent, all: Character[]): EventOrder | "none" | undefined {
  const c = e.map.interactions?.content;
  if (c?.type === "npc") {
    const dist = (ch: Character): number => Math.abs(ch.x - e.map.x) + Math.abs(ch.y - e.map.y);
    const near = [...all].sort((a, b) => dist(a) - dist(b))[0];
    // task 041: stage.json's sell list, a gear code kept while a running step or a solve of today wants it, one bagful of the
    // character sent (nobody free: no bag, only whether there is something to do)
    // task 044: small pearls kept while a perfect pearl is wanted (B.3); task 113: a backpack wished for each character that is on
    const w = worldOf(Date.now());
    // task 118: a merchant that sells a code the stage names is judged on a read that counts its objective's crafts — before the first read (a
    // boot) and while a step on that objective is in flight (its end reads them), the spawn waits for the next poll.
    // shortcut: a read the hour's budget refuses at that step's end leaves the shortfall high until the next read; a craft echo if a visit is lost so
    const sells = Object.keys(stageOf(w)?.merchant ?? {}).some((code) => sellerOf(code)?.npc === c.code);
    if (sells && (!achievements.value || Object.values(w.current).some((s) => !!s && s.target.startsWith("ach:") && !!namedFor(w, s.target.split(":")[1])))) return undefined;
    // task 062 (D): Alex's mark sells the small pearls too
    const keep = (code: string): boolean => !!soldKept(w, code) || (!w.config.letGo?.includes(code) && pearlKept(w, code));
    const on = w.characters.filter((ch) => isOn(ch.name, w));
    // task 049 (A.2): and what the planner buys from it rather than hunts (supply.ts npcBuys, every parent of baseParents)
    // task 062 (C, D): and the outdated gear nobody recycles and the marked codes, whole (bank.ts letGoSales)
    // task 070 (B): the party's wanted runes keep their gold aside — the merchant's purchases do not spend it; task 084 (C): every
    // reserve by name (an expansion due, a stage's buy) too
    // task 118: the stage's purchases from it first, outside the day's ceiling — their own reserve left in the gold they read
    const named = namedBuys(w).buys.filter((b) => b.npc === c.code).map((b) => ({ code: b.code, qty: b.qty, price: b.price, outside: true as const }));
    // task 144 (A): and the stage's purchases from it for another currency (the banked currency above the line's keep; no gold)
    const traded = tradeBuys(w).filter((b) => b.npc === c.code && b.qty > 0).map((b) => ({ code: b.code, qty: b.qty, price: b.price, currency: b.currency }));
    const mp = merchantPurse(w, bankDetails.value?.gold ?? 0, c.code); // S10-20: a v2 budget's reserve, day, piece and order
    const o = merchantOrder(c.code, bankItems.value, mp.gold, Object.values(characters.value), sellNow(), keep, near?.inventory_max_items, on, [...named, ...traded, ...npcBuys(w, baseParents(w, ""), c.code)], letGoSales(w), dayLeft(w), mp.opts);
    if (!o) return "none";
    return near ? { ...o, character: near.name } : undefined;
  }
  return "none";
}

const EVENT_PREFIX = "pl:int:event:";
/** Task 013, settled point 3: who of the owned characters is taken — in a `group` interrupt, on a spawn's trip (its
 *  key), after 22:00 UTC its offering interrupt first. */
function busyOf(names: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const late = new Date().getUTCHours() >= 22;
  for (const n of names) {
    const items = queues.value[n]?.items ?? [];
    const trip = items.find((it) => it.id.startsWith(EVENT_PREFIX))?.id;
    // task 112 (A): a spawn's trip first — a boss's spawn's party is its trip; task 039c: a party; task 107 (C.4): not the farm's — it
    // stands under an event's order (its other members wait for one sent)
    if (trip) out[n] = trip.slice(EVENT_PREFIX.length, trip.lastIndexOf(":"));
    else if (items.some((it) => it.id.startsWith("pl:int:group:") || (it.kind === "fight" && !!it.party && !it.party.farm))) out[n] = "group";
    else if (late && items.some((it) => it.id.startsWith("pl:int:offering:"))) out[n] = "offering";
  }
  return out;
}
/** Task 023, settled point 2 (d): the set and the take each trip in the queues carries (its fight item's `wear` and `take`) —
 *  the core books them, so the members after it never plan on a piece or a potion its reset has not withdrawn yet. */
function tripsOf(names: string[]): Trips {
  const out: Trips = {};
  const late = new Date().getUTCHours() >= 22;
  for (const n of names) {
    const all = queues.value[n]?.items ?? [], items = all.filter((it) => it.id.startsWith(EVENT_PREFIX));
    const fight = items.find((it) => it.kind === "fight");
    // task 141 (A): a trip a later spawn may not take it off — its offering queued after 22:00 UTC, a group fight (busyOf's order)
    const hold = all.some((it) => it.id.startsWith("pl:int:group:") || (it.kind === "fight" && !!it.party && !it.party.farm && !it.id.startsWith(EVENT_PREFIX)) || (late && it.id.startsWith("pl:int:offering:")));
    // the trip's reset (tripOf's first item, `…:0`) still in the queue: its take is not withdrawn yet
    if (fight?.kind === "fight") out[n] = { wear: fight.wear, take: fight.take, reset: items.some((it) => it.kind === "gear" && it.id.endsWith(":0")), ...(hold ? { hold } : {}) };
    else if (items.length && hold) out[n] = { hold };
    const gone = [...(left.get(n) ?? [])];
    if (gone.length) out[n] = { ...out[n], left: gone };
  }
  return out;
}
/** Spawn key → the owned characters sent there (this process): one whose trip was removed (a pause) is not sent to that
 *  spawn again — `done:<key>` to the core. */
const sent = new Map<string, Set<string>>();
/** Task 108 (E): `<name>|<spawn key>` → the trips sent there (this process): with as many ended dry (queue.ts dryTrips) it may go again. */
const sends = new Map<string, number>();
/** Task 141 (A): name → the live spawns it left for a later one (this process): not sent there again. */
const left = new Map<string, Set<string>>();

/** Settled point 5: the step underneath resumes in its own set — its own bank reset (the step's first item) ends the trip. */
function backTo(name: string): QueueItemInput | undefined {
  const r = planner.value.current[name], ch = characters.value[name];
  const first = r && !r.over && ch ? itemsOf(r.step, ch)[0] : undefined;
  return first?.kind === "gear" && first.reset ? { kind: "gear", job: first.job, reset: true } : undefined;
}

/** Task 013: the owned characters' event work — every live monster or resource spawn, at every poll. Task 016: each
 *  spawn's plan (its line and members) into `seen`, for the journal's `event` record. */
function ownedEvents(live: ActiveEvent[], plans: Record<string, string>, seen: Map<string, Record<string, unknown>>): void {
  const names = Object.keys(characters.value).filter(isOwned);
  const field = live.filter(isField);
  if (!names.length || !field.length || !achievements.value) return; // the demand waits for the first achievements read
  const busy = busyOf(names);
  for (const k of [...sent.keys()]) if (!field.some((e) => eventKey(e) === k)) sent.delete(k);
  // task 108 (E): one whose trip ended because its stacks ended goes again where the spawn and the stock pay (events.ts `again:`);
  // task 110 (A.3): one a lost fight ended too ("…:loss"), once a spawn — a second loss ends its spawn
  for (const k of field.map(eventKey)) for (const n of sent.get(k) ?? []) {
    const ends = tripEnds.get(`${n}|${k}`) ?? [], lost = ends.filter((x) => x === "loss").length;
    if (!busy[n]) busy[n] = ends.length && ends.length === sends.get(`${n}|${k}`) && lost < 2 ? `again:${k}:${ends.length}${ends.at(-1) === "loss" ? ":loss" : ""}` : `done:${k}`;
  }
  for (const m of [tripEnds, sends]) for (const d of [...m.keys()]) if (!field.some((e) => d.endsWith(`|${eventKey(e)}`))) m.delete(d);
  for (const [n, ks] of left) { for (const k of ks) if (!field.some((e) => eventKey(e) === k)) ks.delete(k); if (!ks.size) left.delete(n); }
  // a spawn nobody needs, or whose demand does not fit, stays so for its hour: not evaluated again (a gear-needs read)
  const open = field.filter((e) => !/^nothing to do — (nobody needs it|does not fit)/.test(plans[eventKey(e)] ?? ""));
  if (!open.length) return;
  for (const p of planEvents(open, worldOf(Date.now()), busy, tripsOf(names))) {
    // task 048 (A.2): a member stays until the event ends or its demand is covered — covered (nobody needs it any more), its
    // trip's reset and fight go and the step underneath's own reset follows
    const ended = p.members.length ? [] : names.filter((n) => busy[n] === p.key && /^(nobody needs it|does not fit)/.test(p.line.slice(p.line.indexOf(" — ") + 3)));
    for (const n of ended) for (const it of (queues.value[n]?.items ?? []).filter((x) => x.id.startsWith(`${EVENT_PREFIX}${p.key}:`)).slice(0, -1)) dropItem(n, it.id); // the last: tripOf's `back`
    if (ended.length) devlog(`plan: event ${p.code} — its demand is covered, the trips end: ${ended.join(", ")}`);
    const joined: string[] = [];
    // task 110 (A.4): a trip's end where the demand holds a listed objective's item asks an achievements read (planner.ts intsOver)
    if (p.members.length && p.demand.items.some((i) => i.key.startsWith("ach:"))) { achSpawns.add(p.key); while (achSpawns.size > 20) achSpawns.delete(achSpawns.values().next().value!); }
    for (const m of p.members) {
      if (busy[m.name] === p.key) continue; // on the trip already
      // task 141 (A): taken off another live spawn's trip — once the new trip is placed (its own way back), that trip's items go; it is
      // not sent there again while that spawn is up (`left`, this process)
      const was = busy[m.name], off = !!was && field.some((e) => eventKey(e) === was);
      if (interrupt(m.name, "event", tripOf(p.content, backTo(m.name), m.take, p.content.type === "monster" ? m.set : undefined, m.party, Math.round(m.actions ?? 0)), p.key)) {
        joined.push(`${m.name} (${m.why})`); sends.set(`${m.name}|${p.key}`, (sends.get(`${m.name}|${p.key}`) ?? 0) + 1);
        if (off) {
          (left.get(m.name) ?? left.set(m.name, new Set()).get(m.name)!).add(was);
          for (const it of (queues.value[m.name]?.items ?? []).filter((x) => x.id.startsWith(`${EVENT_PREFIX}${was}:`))) dropItem(m.name, it.id);
          devlog(`plan: event ${p.code} — ${m.name} leaves ${was.split("@")[0]}: ${m.why}`);
        }
      }
      (sent.get(p.key) ?? sent.set(p.key, new Set()).get(p.key)!).add(m.name);
    }
    if (!(p.key in plans)) devlog(`plan: ${p.line}`);
    else if (joined.length) devlog(`plan: event ${p.code} — joins: ${joined.join(", ")}`);
    seen.set(p.key, { line: p.line, members: p.members.map((m) => ({ who: m.name, why: m.why, take: m.take })), joined: joined.length ? joined : undefined });
    plans[p.key] = p.members.length ? `${p.members.map((m) => m.name).join(", ")}: ${p.content.type === "monster" ? "fight" : "gather"} until the event ends` : `nothing to do — ${p.line.slice(p.line.indexOf(" — ") + 3)}`;
  }
}

/** A verdict with its members' names sorted ("Ann, Cat, Ben: fight …" → "Ann, Ben, Cat: fight …"). */
const members = (v: string): string => v.replace(/^([A-Za-z0-9_]+(?:, [A-Za-z0-9_]+)*):/, (_, n: string) => `${n.split(", ").sort().join(", ")}:`);

/** Dispatch orders for every live event spawn not handled yet. Idempotent. */
export function reactToEvents(): void {
  if (!IS_SERVER) return;
  const live = liveEvents();
  const keys = new Set(live.map(eventKey));
  const plans = Object.fromEntries(Object.entries(eventPlans.value).filter(([k]) => keys.has(k))); // ended spawns go
  let candidates = free();
  for (const e of live) {
    const k = eventKey(e);
    if (k in plans) continue;
    const o = orderFor(e, candidates);
    if (!o) continue;
    if (o === "none") {
      if (!isField(e) || !Object.keys(characters.value).some(isOwned)) plans[k] = "nothing to do";
      continue;
    }
    if (o.items.length) interrupt(o.character, "merchant", o.items, k);
    // task 118: the stage's purchase, its own interrupt after the order's (its `spend` counts apart), then the step underneath's own reset
    if (o.stage) interrupt(o.character, "merchant", [...o.stage, ...((b) => (b ? [b] : []))(backTo(o.character))], `stage:${k}`);
    plans[k] = `${o.character}: ${o.text}`;
    candidates = candidates.filter((ch) => ch.name !== o.character);
    pushLog({ ts: Date.now(), character: o.character, action: "event", text: `${e.name}: ${o.text} — then back to the queue`, kind: "info" });
  }
  const seen = new Map<string, Record<string, unknown>>();
  ownedEvents(live, plans, seen);
  // task 016: one `event` record a spawn, one more each time its verdict changes (the same members in another order is none)
  const same = (a: string, b: string | undefined): boolean => !!b && members(a) === members(b);
  for (const e of live) {
    const k = eventKey(e);
    if (plans[k] === undefined || same(plans[k], eventPlans.value[k])) continue;
    journal("event", { key: k, code: e.code, at: [e.map.x, e.map.y, e.map.layer], until: e.expiration, verdict: plans[k], ...seen.get(k) });
  }
  if (JSON.stringify(plans) !== JSON.stringify(eventPlans.value)) eventPlans.value = plans;
}

/** Task 013, settled point 6: the event poll's interval — every 2 minutes while an owned character's world has
 *  event-gated demand open (30 of the data bucket's 2,000 requests an hour), else every 5 (12). */
export function eventPollMs(): number {
  if (!IS_SERVER || !Object.keys(characters.value).some(isOwned)) return 5 * 60_000;
  return eventDemandOpen(worldOf(Date.now())) ? 2 * 60_000 : 5 * 60_000;
}
