// Task 036: the stage file as the service read it, and the Stage card. `stage.json` (the repo's root, the planning chat's) is
// read at boot and again whenever it changes (src/server/main.ts: setStageText; the service never writes it): the next
// decision's World carries its stages (planner.ts worldOf). A file that does not parse keeps the last good one; a code the
// catalog does not know is left out (plan/planner/stage.ts parseStages); both are named on the card and in the status. No
// file: no stages — everything as before. The card (`stageView`, synced) and the status's `stage` are one object, built at
// every status (planner.ts statusOf) with a `stage` journal record when the current stage changes. Server-owned.
// S10-07: the file's `engine` names the core that decides (plan/planner/road.ts CORES; absent: s9), read by planner.ts start at
// each decision and sent to the outlook's child; a name that is no core plays s9, with a line on the card and a `defect` record a read.

import { signal } from "@preact/signals";
import { devlog } from "../lib/devlog";
import { journal } from "../lib/journal";
import { itemName } from "../catalog";
import type { Budget } from "../plan/planner/budget";
import { bankOff, dropOff, loneOff, parseStages, stageBids, stageOf, thirdOff, type Priorities } from "../plan/planner/stage";
import { characters } from "./store";
import { levelOf } from "../plan/planner/cost";
import { crafterOf, roleOfCh, rolesFor } from "../plan/planner/roles";
import { makeOut } from "../plan/planner/gear";
import { tradeBuys } from "../plan/planner/supply";
import { gateInHand, trainLine } from "../plan/planner/train";
import { isDone } from "../plan/planner/targets";
import { coreOf } from "../plan/planner/road";
import { GEAR_SLOTS, slotCode } from "../types/api";
import { planChanges, planView, type PlanView } from "../plan/planner/view";
import type { NeedRow } from "../plan/planner/needs";
import type { Hand, Lane, Stage, World } from "../plan/planner/types";

/** Task 041: `sell` and `cut`, the file's top level (task 045: and `potions`, World.potions) — the merchants' sell list (eventorders.ts) and the cut (planner.ts worldOf). Task 101: and `drop` (World.drop). */
export interface StageFile { stages?: Stage[]; engine?: string; sell?: Record<string, number>; taskKeep?: Record<string, number>; cut?: string[]; potions?: string[]; noCookAhead?: string[]; drop?: string[]; bank?: { slots: number }; /** S10-20: a v2 file's budget (World.budget). */ budget?: Budget; at?: number; error?: string; unknown: string[] }
/** The file as last read (server-only; not synced: the card carries what the page needs). */
export const stageFile = signal<StageFile>({ unknown: [] });
/** Task 109: the file's `priorities` as last read (null: no field) — state/planner.ts configOf puts them over the stored config, in the
 *  service and in the tab (synced: the Priorities card and the hero cards say where a number comes from). A new object only when it
 *  changed. */
export const stagePriorities = signal<Priorities | null>(null);
const setPriorities = (p: Priorities | null): void => void (JSON.stringify(p) !== JSON.stringify(stagePriorities.peek()) && (stagePriorities.value = p));

/** A read of the file: its text, or null when there is none. */
export function setStageText(text: string | null, at = Date.now()): void {
  if (text == null) {
    if (stageFile.peek().stages || stageFile.peek().error) devlog("stage: no stage.json — no stage, every target as before");
    setPriorities(null);
    stageFile.value = { unknown: [], at };
    return;
  }
  try {
    const heroes = Object.keys(characters.peek()); // task 109: the account's characters (the stored ones at boot), else DEFAULTS' five
    const { stages, unknown, sell, taskKeep, cut, potions, noCookAhead, drop, bank, priorities, budget } = parseStages(text, heroes.length ? heroes : undefined);
    setPriorities(priorities ?? null);
    const e = (JSON.parse(text) as { engine?: unknown }).engine, engine = e == null ? undefined : String(e);
    if (engine != null && !coreOf(engine)) {
      unknown.push(`engine ${engine} (not a core: s9 plays)`);
      journal("defect", { who: "", what: `stage.json engine ${engine}: not a core, s9 plays` });
    }
    stageFile.value = { stages, unknown, at, ...(engine != null ? { engine } : {}), ...(sell ? { sell } : {}), ...(taskKeep ? { taskKeep } : {}), ...(cut ? { cut } : {}), ...(potions ? { potions } : {}), ...(noCookAhead ? { noCookAhead } : {}), ...(drop ? { drop } : {}), ...(bank ? { bank } : {}), ...(budget ? { budget } : {}) };
    devlog(`stage: stage.json read — ${stages.length} stages${engine != null ? `, engine ${engine}` : ""}${sell ? `, sell ${Object.keys(sell).length} codes` : ""}${taskKeep ? `, taskKeep ${Object.keys(taskKeep).length} codes` : ""}${cut ? `, cut ${cut.length}` : ""}${potions ? `, potions ${potions.length}` : ""}${noCookAhead ? `, noCookAhead ${noCookAhead.length}` : ""}${drop ? `, drop ${drop.length} codes` : ""}${bank ? `, bank ${bank.slots} slots` : ""}${budget ? `, budget ${Object.keys(budget).join(", ") || "(none)"}` : ""}${priorities ? `, priorities ${Object.keys(priorities).join(", ") || "(none)"}` : ""}${unknown.length ? `; left out: ${unknown.join(", ")}` : ""}`);
  } catch (e) {
    const prev = stageFile.peek();
    stageFile.value = { ...prev, at, error: (e as Error).message };
    devlog(`stage: stage.json does not parse (${(e as Error).message}) — ${prev.stages ? "the last good one is kept" : "no stage"}`);
  }
}
export const stagesNow = (): Stage[] | undefined => stageFile.peek().stages;
/** S10-07: the core the file names (undefined: none named — s9). */
export const engineNow = (): string | undefined => stageFile.peek().engine;
export const sellNow = (): Record<string, number> | undefined => stageFile.peek().sell;
export const cutNow = (): string[] | undefined => stageFile.peek().cut;
/** Task 129 (A): what the bank keeps from an items task (World.taskKeep; undefined: no `taskKeep` field). */
export const taskKeepNow = (): Record<string, number> | undefined => stageFile.peek().taskKeep;
/** Task 101: the codes the stage drops (World.drop; undefined: no `drop` field — Alex's marks decide). */
export const dropNow = (): string[] | undefined => stageFile.peek().drop;
/** Task 102 (C): the bank's slots the stage asks for (World.bankTo; undefined: no `bank` field). */
export const bankToNow = (): number | undefined => stageFile.peek().bank?.slots;
/** Task 045 (D): the potions the fleet will use (plan/planner/stage.ts usedPotions; undefined: 043's nine). */
export const potionsNow = (): string[] | undefined => stageFile.peek().potions;
/** S10-20: a v2 file's budget (World.budget; undefined: none). */
export const budgetNow = (): Budget | undefined => stageFile.peek().budget;
/** Task 049 (B.2): cooked foods the cook ahead does not make (World.noCookAhead; undefined: everything is cooked). */
export const noCookAheadNow = (): string[] | undefined => stageFile.peek().noCookAhead;

let needs: { rows: NeedRow[]; from?: number } = { rows: [] };
/** The outlook's needs of its newest run (state/outlook.ts): what a piece is asked for and waits for. */
export function setStageNeeds(rows: NeedRow[] | undefined, from?: number): void {
  needs = { rows: rows ?? [], from };
}

export interface StageView {
  file: { at?: string; error?: string; unknown: string[] };
  name?: string; index?: number; of: number; fighters?: number;
  heroes: { name: string; level: number }[];
  /** Task 087 (C): `gate` — the gate in hand on the stage's gateOrder ("39 → 40: the gate in hand, 23 runs"). */
  skills: { skill: string; kind: "craft" | "gathering"; holder?: string; level?: number; to: number; gate?: string }[];
  /** Task 087 (A): an event's fight that waits with nobody asking (consumables.ts eventWaits). */
  events?: { event: string; line: string }[];
  pieces: { code: string; worn: string[]; bank: number; asked: string[]; waits: string; hand?: string }[];
  /** Task 065 (C): the tools and bags the road asks (the outlook's needs), beside the pieces. */
  asks: { code: string; kind: "tool" | "bag"; for: string[]; waits: string }[];
  needsFrom?: string;
  achievements: { code: string; progress: number; total: number; done: boolean }[];
  /** Task 135 (A): the current stage's `spawns` — demand at an event's spawn alone. */
  spawns?: { code: string; progress: number; total: number; done: boolean }[];
  /** Task 117 (B): the current stage's `short` — the window of the workers' rule `short`, in hours. */
  short?: number;
  /** Task 144 (A): each `merchant` line with a count — what is held, the seller, its last visit and mean gap, the currency and what it buys. */
  trades?: string[];
  /** S10-22: a v2 file's view (plan/planner/view.ts), as the last decision's World has it; `ended`, the lines that ended this UTC day. */
  plan?: PlanView;
  ended?: { name: string; from?: string; until: string; at: string }[];
}
/** The card, in the tab a mirror of the server's (state/synced.ts). */
export const stageView = signal<StageView | null>(null);

const iso = (t?: number): string | undefined => (t ? new Date(t).toISOString() : undefined);
const q = (n: number): string => String(Math.round(n * 10) / 10);
/** Task 050 (C.2): when an event's merchant last came and its mean gap, as the journal has them. */
const visitOf = (b: { last?: number; gap?: number }): string =>
  (b.last ? `, last came ${new Date(b.last).toISOString().slice(5, 16).replace("T", " ")} UTC` : "") + (b.gap ? `, every ${q(b.gap / 3600)} h` : "");
const waitsOf = (n: NeedRow, bids?: Record<string, { max: number }>): string => [
  n.craft && n.craft.level < n.craft.asked ? `${n.craft.skill} ${n.craft.asked} (${n.craft.crafter ?? "nobody"} at ${n.craft.level})` : "",
  // task 048 (A.4): an event's drop says the event and who would go, not "kill: nobody"; task 049: a purchase says the seller,
  // whether it is up, who goes when it comes and the two times
  ...n.short.map((s) => `${q(s.qty)} ${itemName(s.code)} (${s.buy ? `buy: ${s.buy.name} (event), ${s.buy.up ? "up" : "not up"}${visitOf(s.buy)} — ${s.buy.qty} at ${s.buy.price}; would go: ${s.buy.who ?? "nobody"}; ${q(s.buy.buyH)} h to buy against ${q(s.buy.huntH)} h to hunt` : s.event ? `event: ${s.event.name}, ${s.event.up ? "up" : "not up"}; would go: ${s.event.who.join(", ") || "nobody"}${!s.event.up && bids?.[s.code] ? `; the stage's bids line: bought or bid for, at most ${bids[s.code].max}` : ""}` : `${s.source}: ${s.who.join(", ") || "nobody"}`})`),
  ...n.out,
].filter(Boolean).join("; ") || "nothing: it can be made now";

/** Task 065 (B): what the handover does with a piece's copies — "worn: Fourth — goes to First at Fourth's next reset". */
const handOf = (hand: Hand[], code: string): string | undefined =>
  hand.filter((h) => h.code === code).map((h) => (h.from ? `worn: ${h.from} — goes to ${h.to} at ${h.from}'s next reset` : `banked: ${h.to}'s`)).join("; ") || undefined;

function viewOf(world: World, hand: Hand[], waits: { event: string; line: string }[], pieceLines: { piece: string; line: string }[]): StageView | null {
  const f = stageFile.peek(), st = stageOf(world), v2 = !!f.stages?.[0]?.until;
  if (!f.stages && !f.error) return null;
  const roles = rolesFor(world), byName = (n?: string) => world.characters.find((c) => c.name === n);
  const skills: StageView["skills"] = [], inHand = gateInHand(world); // task 087 (C)
  for (const [kind, levels] of [["craft", st?.crafts], ["gathering", st?.gathering]] as const) for (const [skill, to] of Object.entries(levels ?? {})) {
    const holder = kind === "craft" ? crafterOf(skill, world) : world.characters.find((c) => roles[c.name]?.includes(skill as Lane))?.name;
    const h = byName(holder);
    // task 095 (D): and the stage's training recipe of the craft, or what it waits for (train.ts trainLine)
    const g = kind !== "craft" ? undefined : [inHand?.lane === skill ? `${inHand.level} → ${inHand.gate}: the gate in hand${inHand.runs != null ? `, ${inHand.runs} runs` : ""}` : "", trainLine(world, skill as Lane) ?? ""].filter(Boolean).join("; ") || undefined;
    skills.push({ skill, kind, ...(holder ? { holder } : {}), ...(h ? { level: levelOf(h, skill as Lane) } : {}), to, ...(g ? { gate: g } : {}) });
  }
  const row = (code: string): StageView["achievements"][number] => {
    const a = world.achievements.find((x) => x.code === code);
    return { code, progress: a ? a.objectives.reduce((s, o) => s + Math.min(o.progress, o.total), 0) : 0, total: a ? a.objectives.reduce((s, o) => s + o.total, 0) : 0, done: !!a && isDone(a) };
  };
  return {
    file: { at: iso(f.at), ...(f.error ? { error: f.error } : {}), unknown: [...f.unknown, ...(thirdOff(world) ? [thirdOff(world)!] : []), ...dropOff(world), ...bankOff(world), ...loneOff(world)] }, // task 070: a third that is no worker on; 101: a drop code the stage offers; 102: bank.slots under the bank's; 115: a lone name that is no worker on
    // S10-22: a v2 file's stage in force is the view's (its place among the stages, no `fighters`: its `until` says how far)
    ...(v2 ? (plan?.stage ? { name: plan.stage.name, index: plan.stage.place } : {}) : st ? { name: st.name, index: f.stages!.indexOf(st) + 1, fighters: st.fighters } : {}), of: v2 ? plan?.stage?.of ?? f.stages!.filter((x) => !x.line).length : f.stages?.length ?? 0, ...(st?.short != null ? { short: st.short } : {}),
    heroes: world.characters.filter((c) => roleOfCh(c, world.config) === "fighter").map((c) => ({ name: c.name, level: c.level })),
    skills,
    pieces: (st?.pieces ?? []).map((code) => {
      const n = needs.rows.find((r) => r.code === code && r.kind === "gear");
      return {
        code, worn: world.characters.filter((c) => GEAR_SLOTS.some((g) => slotCode(c, g) === code)).map((c) => c.name),
        bank: world.bank.find((b) => b.code === code)?.quantity ?? 0, asked: n?.for ?? [],
        // task 093 (D): a piece that waits on a kill nobody of ours is admitted to says so (consumables.ts pieceWaits)
        waits: pieceLines.filter((x) => x.piece === code).map((x) => x.line).join("; ") || (n ? waitsOf(n, stageBids(world)) : (st?.make?.[code] && makeOut(world, code)) || "not asked by the road"), // task 138 (B): a make line that asks nothing says why
        ...((t) => (t ? { hand: t } : {}))(handOf(hand, code)),
      };
    }),
    asks: needs.rows.filter((r) => r.kind === "tool" || r.kind === "bag").map((r) => ({ code: r.code, kind: r.kind as "tool" | "bag", for: r.for, waits: waitsOf(r) })),
    ...(needs.from ? { needsFrom: iso(needs.from) } : {}),
    ...(waits.length ? { events: waits } : {}),
    achievements: (st?.achievements ?? []).map(row),
    ...(st?.spawns?.length ? { spawns: st.spawns.map(row) } : {}),
    ...(v2 && plan ? { plan } : {}),
    ...((e) => (v2 && e.length ? { ended: e } : {}))(ended.filter((x) => x.at.slice(0, 10) === new Date(world.now).toISOString().slice(0, 10))),
    ...((t) => (t.length ? { trades: t } : {}))(tradeBuys(world).map((b) => `${itemName(b.code)} ${b.held} of ${b.count} held (buy: ${b.name} (event), ${b.up ? "up" : "not up"}${visitOf(b)} — ${b.banked.toLocaleString("en-US")} ${itemName(b.currency)} banked, ${b.keep.toLocaleString("en-US")} kept: ${b.qty} at its ${b.up ? "visit" : "next visit"}, ${b.price} ${itemName(b.currency)} each, no gold)`)),
  };
}

let plan: PlanView | undefined, ended: NonNullable<StageView["ended"]> = [];
/** S10-22: a decision's World (state/planner.ts, its notes): the plan's view of a v2 file, kept for the card and the status, and a
 *  `stage` record for each change from the view before — a line ended, a slot or a craft set aside or narrowed again. The run's first
 *  view is the base: what stands set aside is recorded, nothing ended. Nothing with no v2 file. */
export function keepPlan(world: World): void {
  const v = planView(world, plan);
  if (!v) return void (plan = undefined);
  for (const c of planChanges(plan, v, world.now)) {
    journal("stage", { ...c });
    devlog(`stage: ${"line" in c ? `${c.line} ${c.ended ? "ended" : "in force again"} — ${c.until}` : "aside" in c ? `${c.aside} set aside — ${c.what}` : `${c.narrowed} narrowed again after ${c.hours} h`}`);
    if ("line" in c && c.ended) ended = [...ended.filter((x) => x.at.slice(0, 10) === new Date(world.now).toISOString().slice(0, 10)), { name: c.line, ...(c.from ? { from: c.from } : {}), until: c.until, at: new Date(world.now).toISOString() }];
  }
  plan = v;
}

let shown = "", stageName: string | null = null, based = false;
/** The status's `stage` and the card, from the World of the status; a `stage` journal record when the current stage changes
 *  (the first after a boot says the one in force). S10-22: a v2 file's says its `until` with how far in place of `fighters`, once the
 *  first decision's view is kept. */
export function stageTick(world: World, hand: Hand[] = [], waits: { event: string; line: string }[] = [], pieceLines: { piece: string; line: string }[] = []): StageView | null {
  const v = viewOf(world, hand, waits, pieceLines), s = JSON.stringify(v);
  if (s !== shown) { shown = s; stageView.value = v; }
  const name = v?.name ?? null, v2 = !!stageFile.peek().stages?.[0]?.until;
  // a v2 run's first view is a record even past the last stage (its name null, as the one before a boot)
  if ((name !== stageName && (!v2 || plan)) || (v2 && plan && !based)) {
    journal("stage", { name, from: stageName, ...(v2 ? { until: plan!.stage?.until ?? plan!.none } : { fighters: Object.fromEntries((v?.heroes ?? []).map((h) => [h.name, h.level])) }) });
    stageName = name;
    based ||= v2;
  }
  return v;
}
