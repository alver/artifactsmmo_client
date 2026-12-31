// The one page (task 019's Roadmap, task 028) — the home and the only view of the fleet at play: the season strip, the five
// heroes (what each does, why, what comes next, its last 24 hours), the plan in levels with who supplies whom, what is
// blocked, then folded: the achievements, the priorities, and the fleet's skills. Drawn only from synced signals (planner,
// outlook, last24, achievements, characters, queues, bank, events, service, the stage's priorities): nothing is planned or
// played here — the outlook is the service's child process (state/outlook.ts). Task 109: the page only shows — no control,
// no call into the engine; a switch or a number is a field of stage.json (the planning chat's).
//
// Per the cooldown-clock rule, nothing here reads the 4 Hz `now` but <CooldownRing> and <EventTimer>: ages and days left
// are taken at render (the planner signal changes with every action, so they stay fresh).

import { useEffect } from "preact/hooks";
import { signal, useSignal } from "@preact/signals";
import type { Signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { PIN_SKILLS, achievements, bankDetails, bankItems, characterList, focusTile, go, isOwned, service, skillKey } from "../state/store";
import { bankBuy, configOf, planner } from "../state/planner";
import { outlook } from "../state/outlook";
import { eventKey, liveEvents } from "../state/events";
import { eventPlans } from "../state/eventorders";
import { marketState, reserveText } from "../state/market";
import { goldLine } from "../lib/goldday";
import { raids } from "../state/raids";
import { stagePriorities, stageView, type StageView } from "../state/stage";
import type { PlanView } from "../plan/planner/view";
import { itemName } from "../catalog";
import { roleOfCh } from "../plan/planner/roles";
import { LEVEL_KEYS } from "../plan/planner/road";
import { loadOptionalFile } from "../catalog/load";
import { pct } from "../lib/util";
import { Bar, DataTable } from "./DataTable";
import type { Col } from "./DataTable";
import { EventTimer, eventLabel } from "./EventsPanel";
import { HeroCard } from "./HeroCard";
import { Plan } from "./PlanChart";
import { DAY, ago, date, skillShort, when } from "./text";
import type { AccountAchievement, Character } from "../types/api";

const isDone = (a: AccountAchievement): boolean => !!a.completed_at || a.objectives.every((o) => o.progress >= o.total);
const nameOf = (code: string): string => achievements.value?.find((a) => a.code === code)?.name ?? code;
/** The achievement of a step's target (`ach:<code>:<i>`), else none. */
const achOf = (target: string): string | undefined => (target.startsWith("ach:") ? target.split(":")[1] : undefined);
const stat = (c: Character, k: string): number => (c as unknown as Record<string, number>)[k] ?? 0;

/** A section that mounts its body only while expanded (a body isn't free). */
export function Fold({ open, title, children }: { open: Signal<boolean>; title: string; children: ComponentChildren }) {
  return (
    <section class="ws-card">
      <button class="fold-toggle" aria-expanded={open.value} onClick={() => (open.value = !open.value)}>
        {open.value ? "▾" : "▸"} {title}
      </button>
      {open.value && <div class="fold-body">{children}</div>}
    </section>
  );
}

/** The season's badges — bronze, silver, gold and the points each needs — from public/data/manifest.json, loaded once. */
type Reward = { code: string; type: string; required_points: number; first_only?: boolean };
const tiers = signal<[string, number][]>([]);
let tiersAsked = false;
function useTiers(): [string, number][] {
  useEffect(() => {
    if (tiersAsked) return;
    tiersAsked = true;
    void loadOptionalFile<{ server?: { season?: { rewards?: Reward[] } } }>("manifest").then((m) => {
      tiers.value = (m?.server?.season?.rewards ?? []).filter((r) => r.type === "badge" && !r.first_only).map((r) => [r.code.split("_").pop()!, r.required_points]);
    });
  }, []);
  return tiers.value;
}

/** The fighters' and the gear crafts' levels now → at the road's end. */
function Levels() {
  const road = outlook.value.road, cfg = configOf(planner.value.config);
  const end = road?.byDay[road.byDay.length - 1]?.levels;
  const chars = characterList();
  const rows: [string, number, number | undefined][] = [
    ...chars.filter((c) => roleOfCh(c, cfg) === "fighter").map((c): [string, number, number | undefined] => [`${c.name} combat`, c.level, end?.[c.name]?.[0]]),
    ...Object.entries(road?.crafters ?? {}).map(([skill, n]): [string, number, number | undefined] => {
      const c = chars.find((x) => x.name === n);
      return [`${skillShort(skill)} (${n})`, c ? stat(c, skillKey(skill, "level")) : 0, end?.[n]?.[LEVEL_KEYS.indexOf(skill as never)]];
    }),
  ];
  return (
    <div class="season-levels small">
      {rows.map(([label, now, at]) => <span key={label}>{label} <b>{now}</b>{at != null ? <> → <b>{at}</b></> : null}</span>)}
      <span class="muted">{end ? `→ at the road's end, ${date(road!.until)}` : "(no road with levels yet)"}</span>
    </div>
  );
}

/** Live events with what the planner does about each (Fleet's "Needs you", without its buttons). */
function Events() {
  const evs = liveEvents();
  if (!evs.length) return <div class="small muted">No live event.</div>;
  return (
    <div class="small">
      {evs.map((e) => (
        <div key={`${e.code}:${e.map.x},${e.map.y}`}>
          <span class="pill info">event</span>{" "}
          <a href="#/map" onClick={(ev) => { ev.preventDefault(); focusTile(e.map.x, e.map.y, e.map.layer ?? "overworld"); go("map"); }}>{e.name}</a>{" "}
          <span class="muted">({e.map.x}, {e.map.y}) · {eventLabel(e)} · ends in <EventTimer until={Date.parse(e.expiration)} /></span>
          <div class="muted">→ {eventPlans.value[eventKey(e)] ?? "the planner has not looked at it yet"}</div>
        </div>
      ))}
    </div>
  );
}

function Season() {
  const list = achievements.value;
  const st = planner.value;
  const cfg = configOf(st.config);
  const road = outlook.value.road;
  const t = useTiers();
  const total = list?.reduce((s, a) => s + a.points, 0) ?? 0;
  const pts = list?.filter(isDone).reduce((s, a) => s + a.points, 0) ?? 0;
  const next = t.find(([, p]) => p > pts);
  const deadline = Date.parse(cfg.deadline);
  const bank = bankDetails.value, svc = service.value;
  return (
    <section class="ws-card">
      <h3>Season</h3>
      {!list ? (
        <div class="muted">Waiting for the planner's first achievements read…</div>
      ) : (
        <>
          <div class="season-line">
            <b>{pts}</b> of {total} points
            <span class="muted"> · {next ? `next: ${next[0]} at ${next[1]}, ${next[1] - pts} to go` : "every tier reached"}</span>
          </div>
          <div class="season-bar">
            <Bar pct={pct(pts, total)} />
            {t.map(([n, p]) => <span key={n} class={"season-tick" + (pts >= p ? " got" : "")} style={{ left: `${pct(p, total)}%` }} title={`${n} ${p}`} />)}
          </div>
          <div class="small muted">{t.map(([n, p]) => `${pts >= p ? "✓ " : ""}${n} ${p}`).join(" · ")}</div>
        </>
      )}
      <div class="season-facts small">
        <span>{Math.max(0, Math.ceil((deadline - Date.now()) / DAY))} days left to {date(deadline)}</span>
        <span>
          {!road ? "expected at the deadline: no road yet"
            : road.until < deadline ? `the road is played ${Math.round((road.until - road.from) / DAY)} days only: nothing is said about the deadline`
            : <>expected at the deadline: <b>{road.expected}</b> by the model <span class="muted">(the road of {ago(road.at)})</span></>}
        </span>
        <span>
          achievements read {st.achievementsAt ? ago(st.achievementsAt) : "never"}
        </span>
      </div>
      <Levels />
      <div class="season-facts small">
        <span>bank: {bankItems.value.length}{bank ? ` of ${bank.slots}` : ""} slots · {bank ? `${bank.gold.toLocaleString()} gold · the next expansion ${bank.next_expansion_cost.toLocaleString()} gold` : "not read yet"}{bank && bankBuy.value ? ` — ${bankBuy.value}` : ""}</span>
        <Market />
        <Raids />
        <span>service: {svc ? <>run {svc.run} · {svc.commit ? svc.commit.slice(0, 7) : "no commit"}{svc.dev ? " (dev)" : ""} · up since {when(Date.parse(svc.up))}</> : "not told yet"}</span>
      </div>
      <Events />
    </section>
  );
}

/** Task 036 (C.1): the stage the engine follows (stage.json), read-only — its fighters against its end, its crafts and gathering
 *  skills (holder, level against the number), its pieces (worn, in the bank, asked, what each waits for, task 065: the handover), the tools and bags the road asks, its achievements. */
function StageCard() {
  const v = stageView.value;
  if (!v) return null;
  const mark = (ok: boolean): string => (ok ? "✓ " : "");
  return (
    <section class="ws-card">
      <h3>Stage{v.name ? <> {v.name} <span class="muted">({v.index} of {v.of})</span></> : null}</h3>
      {v.file.error ? <div class="small">⚠ stage.json does not parse ({v.file.error}): {v.of ? "the last good one is followed" : "no stage"}</div> : null}
      {v.file.unknown.length ? <div class="small">⚠ left out: {v.file.unknown.join(" · ")}</div> : null}
      {v.plan ? <PlanRows p={v.plan} ended={v.ended ?? []} /> : null}
      {v.name ? (
        <>
          <div class="season-facts small">
            {v.fighters != null ? <span>fighters to <b>{v.fighters}</b>: {v.heroes.map((h) => `${mark(h.level >= v.fighters!)}${h.name} ${h.level}`).join(" · ")}</span> : <span>fighters: {v.heroes.map((h) => `${h.name} ${h.level}`).join(" · ")}</span>}
          </div>
          <div class="season-facts small">
            {v.skills.map((s) => <span key={s.skill}>{mark((s.level ?? 0) >= s.to)}{s.skill} <b>{s.level ?? "–"}</b> / {s.to} <span class="muted">({s.kind}, {s.holder ?? "no holder"})</span>{s.gate ? <> · <b>{s.skill} {s.gate}</b></> : null}</span>)}
          </div>
          {v.events?.length ? <div class="small">{v.events.map((e) => <div key={e.event}>⚠ {e.line}</div>)}</div> : null}
          {v.trades?.length ? <div class="small">{v.trades.map((t) => <div key={t}>{t}</div>)}</div> : null}
          {v.pieces.length ? (
            <div class="small">
              <div class="muted">pieces{v.needsFrom ? `, asked as the road of ${when(Date.parse(v.needsFrom))} has them` : ""}:</div>
              {v.pieces.map((p) => (
                <div key={p.code}>
                  {mark(p.worn.length > 0)}<b>{itemName(p.code)}</b>
                  {" — "}{p.worn.length ? `worn by ${p.worn.join(", ")}` : "worn by nobody"} · {p.bank} in the bank · {p.asked.length ? `asked for ${p.asked.join(", ")}: ${p.waits}` : p.waits}
                  {p.hand ? <> · <b>{p.hand}</b></> : null}
                </div>
              ))}
            </div>
          ) : null}
          {v.asks?.length ? (
            <div class="small">
              <div class="muted">tools and bags the road asks:</div>
              {v.asks.map((a) => <div key={`${a.kind}:${a.code}`}><b>{itemName(a.code)}</b> ({a.kind}) for {a.for.join(", ")}: {a.waits}</div>)}
            </div>
          ) : null}
          {v.achievements.length ? (
            <div class="season-facts small">
              {v.achievements.map((a) => <span key={a.code}>{mark(a.done)}{nameOf(a.code)} {a.progress.toLocaleString("en-US")} / {a.total.toLocaleString("en-US")}</span>)}
            </div>
          ) : null}
          {v.spawns?.length ? (
            <div class="season-facts small">
              <span class="muted">at a spawn alone:</span>
              {v.spawns.map((a) => <span key={a.code}>{mark(a.done)}{nameOf(a.code)} {a.progress.toLocaleString("en-US")} / {a.total.toLocaleString("en-US")}</span>)}
            </div>
          ) : null}
        </>
      ) : null}
      <div class="small muted">stage.json read {v.file.at ? when(Date.parse(v.file.at)) : "never"}</div>
    </section>
  );
}

/** S10-22 (C): a v2 file's view (plan/planner/view.ts) as the last decision's World has it — the stage in force with its `until` and
 *  `from`, the lines in force and ended today, what the lists set aside, the budget's block. Plain rows. */
function PlanRows({ p, ended }: { p: PlanView; ended: NonNullable<StageView["ended"]> }) {
  const g = (n: number): string => Math.round(n).toLocaleString("en-US"), b = p.budget;
  return (
    <div class="small">
      <div>{p.stage ? <>until <b>{p.stage.until}</b>{p.stage.from ? <span class="muted"> · from: {p.stage.from}</span> : null}</> : <b>{p.none}</b>}</div>
      {p.lines.filter((l) => l.on).map((l) => <div key={l.name}>{l.name.startsWith("line ") ? "" : "line "}<b>{l.name}</b> until {l.until}{l.lays.length ? ` — ${l.lays.join("; ")}` : ""}{l.from ? <span class="muted"> · from: {l.from}</span> : null}</div>)}
      {ended.map((l) => <div key={`ended:${l.name}`} class="muted">{l.name.startsWith("line ") ? "" : "line "}{l.name} ended {when(Date.parse(l.at))} — {l.until}{l.from ? ` · from: ${l.from}` : ""}</div>)}
      {p.aside.map((a) => <div key={a.key}>{a.key}: {a.what}, since {when(a.since)} ({ago(a.since)})</div>)}
      {b ? (
        <>
          <div>budget: {b.keys.map((k) => `${k.key} ${k.value}${k.line ? ` (${k.line})` : k.own ? " (the engine's own)" : ""}`).join(" · ")}</div>
          <div>the day's sum {g(b.day.sum)}{b.day.cap ? ` of ${g(b.day.cap)}` : " (no ceiling)"} · free slots {b.free.free ?? "?"} against {b.free.kept} kept · {g(b.above)} above the reserve</div>
          {b.order.length ? <div>order: {b.order.map((o) => `${o.channel} ${o.due ? `due ${g(o.due)} (${o.lines.join(", ")})` : "nothing due"}${o.keeps.length ? `, waits behind ${o.keeps.join(", ")}` : ""}`).join(" › ")}</div> : null}
        </>
      ) : null}
    </div>
  );
}

/** Task 071 (A): each raid the stages list, as last read — the next opening, or the pool while one is open. */
function Raids() {
  const rs = Object.values(raids.value);
  if (!rs.length) return null;
  return (
    <>
      {rs.map((r) => (
        <span key={r.code}>
          raid {r.name ?? r.code}:{" "}
          {r.status === "active" && r.end != null
            ? <>open until {when(r.end)}, <b>{(r.left ?? 0).toLocaleString("en-US")}</b> of {(r.total ?? 0).toLocaleString("en-US")} left</>
            : <>next opening <b>{when(r.next)}</b>{r.status ? <span class="muted"> (the last: {r.status.replace(/_/g, " ")})</span> : null}</>}
        </span>
      ))}
    </>
  );
}

/** Task 032 (B.7): the market's day — the gold spent of the budget, the purchases, the wanted list. */
function Market() {
  const m = marketState.value, purse = configOf(planner.value.config).market!, pb = stageView.value?.plan?.budget, dayAll = !!pb && !pb.keys.find((k) => k.key === "day")?.own;
  const g = (n: number): string => Math.round(n).toLocaleString("en-US");
  return (
    <span>
      {/* task 096 (A): the day's gold of every channel against its ceiling (config.goldDay), the raid's apart */}
      {/* S10-22: a v2 budget's `day` written — its ceiling, one sum with the raid's, the backpacks' and the stage's inside */}
      {m.gold ? `${goldLine(dayAll ? pb!.day.cap : configOf(planner.value.config).goldDay ?? 0, m.gold, dayAll)} · ` : ""}
      market: {purse.day ? `${g(m.spent)} of ${g(purse.day)} gold today` : "off"}
      {m.buys.length ? ` · bought ${m.buys.map((b) => `${itemName(b.code)} ×${b.units} at ${g(b.price)}`).join(", ")}` : ""}
      {m.wanted.length ? <span title={m.wanted.map((w) => w.why).join("\n")}>{` · wanted: ${m.wanted.map((w) => `${itemName(w.code)} at ${g(w.ask)} (saves ${w.saves} h)`).join(", ")}`}</span> : ""}
      {m.stock ? ` · ${m.stock}` : ""}
      {/* task 084 (C): what the purse leaves alone beside the floor, by name */}
      {m.reserves?.length ? ` · reserved: ${m.reserves.map(reserveText).join(", ")}` : ""}
      {/* task 089 (A.8): the bids — standing (the gold locked), the day's fills, the last decision's line a code in the tooltip */}
      {m.bids?.length || m.bidLines?.length ? <span title={(m.bidLines ?? []).join("\n")}>{` · bids: ${m.bids?.length ? m.bids.map((b) => `${itemName(b.code)} ×${b.units} at ${g(b.price)}`).join(", ") + ` (${g(m.locked ?? 0)} locked)` : "none standing"}${m.filled?.length ? `; filled ${m.filled.map((f) => `${itemName(f.code)} ×${f.units}`).join(", ")}` : ""}`}</span> : ""}
      {/* task 100: the offers — ours standing, the day's sales, the last decision's line a code in the tooltip */}
      {m.offers?.length || m.offerLines?.length ? <span title={(m.offerLines ?? []).join("\n")}>{` · offers: ${m.offers?.length ? m.offers.map((o) => `${itemName(o.code)} ×${o.units} at ${g(o.price)}`).join(", ") : "none standing"}${m.sold?.length ? `; sold ${g(m.sold.reduce((t, s) => t + s.gold, 0))} gold today` : ""}`}</span> : ""}
    </span>
  );
}

function Heroes() {
  const chars = characterList();
  if (!chars.length) return <section class="ws-card muted">No character yet: the service has not synced.</section>;
  return <div class="heroes">{chars.map((c) => <HeroCard key={c.name} c={c} />)}</div>;
}

interface RoadRow { i: number; code: string; points: number; at: number; total: number; crossed: string[] }

function Road() {
  const o = outlook.value;
  const road = o.road;
  const t = useTiers();
  const rows: RoadRow[] = [];
  let total = road?.points ?? 0;
  for (const [i, c] of (road?.completed ?? []).entries()) {
    const before = total;
    total += c.points;
    rows.push({ i: i + 1, code: c.code, points: c.points, at: c.at, total, crossed: t.filter(([, p]) => before < p && total >= p).map(([n, p]) => `${n} (${p})`) });
  }
  const cols: Col<RoadRow>[] = [
    { label: "#", width: "36px", cell: (r) => <span class="muted">{r.i}</span> },
    { label: "Day", width: "160px", cell: (r) => <span>{date(r.at)} <span class="muted">in {Math.max(0, Math.round((r.at - Date.now()) / DAY))} d</span></span> },
    { label: "Achievement", width: "minmax(200px, 1fr)", cell: (r) => nameOf(r.code) },
    { label: "Points", width: "70px", align: "right", cell: (r) => r.points },
    { label: "Total", width: "70px", align: "right", cell: (r) => <b>{r.total}</b> },
  ];
  return (
    <section class="ws-card">
      <h3>The road</h3>
      <div class="small muted road-head">
        {road ? <span>played from the World of {when(road.from)} ({ago(road.from)}) in {road.sec} s, {road.steps} steps</span> : null}
        <span>by the model: the differences between two runs say more than the number</span>
        {o.state === "running" && <span class="ok-text">playing{o.day ? ` day ${o.day.n} of ${o.day.of}` : "…"}</span>}
        {o.state === "failed" && <span class="bad-text">the last run failed: {o.error}</span>}
      </div>
      {!road ? (
        <div class="muted">No road yet: the first outlook is still being played.</div>
      ) : (
        <DataTable rows={rows} cols={cols} rowKey={(r) => String(r.i)} pageSize={12} empty="Nothing completes by the deadline, by the model."
          detail={(r) => (r.crossed.length ? <div class="road-tier">⭐ {r.crossed.join(", ")} crossed</div> : null)} />
      )}
    </section>
  );
}

interface OpenRow { code: string; points: number; waits: string; why?: string }

const openCols: Col<OpenRow>[] = [
  { label: "Achievement", width: "minmax(180px, 1fr)", cell: (r) => nameOf(r.code) },
  { label: "Points", width: "60px", align: "right", cell: (r) => r.points },
  { label: "Waits for", width: "minmax(240px, 2fr)", cell: (r) => <span class="small">{r.waits}{r.why && <span class="muted"> — {r.why}</span>}</span> },
];

function Group({ title, rows, open }: { title: string; rows: OpenRow[]; open: boolean }) {
  const shown = useSignal(open);
  const pts = rows.reduce((s, r) => s + r.points, 0);
  return (
    <Fold open={shown} title={`${title} — ${rows.length} achievement${rows.length === 1 ? "" : "s"}, ${pts} points`}>
      <DataTable rows={rows} cols={openCols} rowKey={(r) => r.code} />
    </Fold>
  );
}

function OpenAchievements() {
  const list = achievements.value;
  if (!list) return null;
  const st = planner.value, o = outlook.value;
  const waiting = new Map((o.waiting ?? []).map((w) => [w.achievement, w]));
  const work = new Map<string, string[]>(); // achievement → who works on it now
  for (const [who, r] of Object.entries(st.current)) {
    const a = r && !r.over && isOwned(who) ? achOf(r.step.target) : undefined;
    if (a) work.set(a, [...(work.get(a) ?? []), who]);
  }
  const onRoad = new Map((o.road?.completed ?? []).map((c) => [c.code, c.at]));
  const groups = new Map<string, OpenRow[]>([["In work now", []], ["On the road", []]]);
  const add = (g: string, row: OpenRow): void => void (groups.get(g) ?? groups.set(g, []).get(g)!).push(row);
  for (const a of list.filter((x) => !isDone(x))) {
    const w = waiting.get(a.code);
    if (work.has(a.code)) add("In work now", { code: a.code, points: a.points, waits: `in work: ${work.get(a.code)!.join(", ")}${onRoad.has(a.code) ? `; expected ${date(onRoad.get(a.code)!)}` : ""}` });
    else if (onRoad.has(a.code)) add("On the road", { code: a.code, points: a.points, waits: `expected ${date(onRoad.get(a.code)!)}` });
    else if (w) add(`Waits for ${w.waits}`, { code: a.code, points: a.points, waits: w.waits, why: w.why });
    else add("Not in the outlook yet", { code: a.code, points: a.points, waits: "the first outlook has not said" });
  }
  return (
    <section class="ws-card">
      <h3>Open achievements{o.from ? <span class="muted"> · what they wait for, from the World of {when(o.from)}</span> : null}</h3>
      <div class="open-groups">
        {[...groups].filter(([, rows]) => rows.length).map(([title, rows]) => <Group key={title} title={title} rows={rows} open={title === "In work now" || title === "On the road"} />)}
      </div>
    </section>
  );
}

function Blocked() {
  const now = Date.now();
  const rows = Object.entries(planner.value.blocked).filter(([, b]) => b.until > now).map(([k, b]) => ({ k, ...b }));
  if (!rows.length) return null;
  const cols: Col<(typeof rows)[number]>[] = [
    { label: "Target", width: "minmax(200px, 1fr)", cell: (r) => r.k.slice(0, r.k.lastIndexOf("@")) },
    { label: "Who", width: "90px", cell: (r) => r.k.slice(r.k.lastIndexOf("@") + 1) },
    { label: "Until", width: "120px", cell: (r) => when(r.until) },
    { label: "Why", width: "minmax(240px, 2fr)", cell: (r) => <span class="small">{r.why}</span> },
  ];
  return (
    <section class="ws-card">
      <h3>Blocked</h3>
      <DataTable rows={rows} cols={cols} rowKey={(r) => r.k} />
    </section>
  );
}

/** Task 109: the planner's numbers as text, each with where it comes from — the stage file's `priorities`, else the stored config. */
function Priorities() {
  const cfg = configOf(planner.value.config), p = stagePriorities.value, purse = cfg.market!;
  const g = (n: number): string => n.toLocaleString("en-US");
  const from = (held: unknown) => <span class="muted"> · {held != null ? "stage.json" : "the stored config"}</span>;
  return (
    <section class="ws-card">
      <h3>Priorities</h3>
      <div class="prio-row">⚔ fights admitted at a win rate of at least {Math.round(100 * (cfg.risk?.minWin ?? 0.75))}%{from(p?.minWin)}</div>
      <div class="prio-row">🪙 the market spends at most {purse.day ? `${g(purse.day)} gold a day` : "nothing (off)"}{from(p?.market?.day)}</div>
      <div class="prio-row">🪙 one purchase at most {g(purse.piece)} gold{from(p?.market?.piece)}</div>
      <div class="prio-row">💰 a day's gold: the fleet spends at most {cfg.goldDay ? `${g(cfg.goldDay)} gold a day` : "anything (no ceiling)"} (fares, the exchange, merchants, runes; the raid, a bank expansion, the merchant's backpacks and the stage's purchase aside){from(p?.goldDay)}</div>
      <div class="prio-row">🏦 a bank expansion may cost at most {g(cfg.expansionCap)} gold{from(p?.expansionCap)}</div>
      <div class="prio-row">🏰 a raid window's entries take at most {g(cfg.raidGold ?? 0)} gold{cfg.raidGold ? "" : " (none by the fare)"}{from(p?.raidGold)}</div>
    </section>
  );
}

/** Every skill level across the fleet (Fleet's grid). */
function SkillGrid() {
  const chars = characterList();
  return (
    <div class="dt-scroll">
      <div class="skill-grid" style={{ gridTemplateColumns: `110px repeat(${PIN_SKILLS.length}, minmax(64px, 1fr))` }}>
        <span />
        {PIN_SKILLS.map(([k, label]) => <span key={k} class="skill-head">{label.replace("crafting", "")}</span>)}
        {chars.map((c) => [
          <span key={`${c.name}:n`} class="skill-char">{c.name}</span>,
          ...PIN_SKILLS.map(([k]) => (
            <span key={`${c.name}:${k}`} class="skill-cell">
              <b>{stat(c, skillKey(k, "level"))}</b>
              <Bar pct={pct(stat(c, skillKey(k, "xp")), stat(c, skillKey(k, "max_xp")))} />
            </span>
          )),
        ])}
      </div>
    </div>
  );
}

const achOpen = signal(false);
const skillsOpen = signal(false);

export function RoadmapTab() {
  return (
    <div class="page">
      <Season />
      <StageCard />
      <Heroes />
      <Plan />
      <Blocked />
      <Fold open={achOpen} title="🏆 Achievements — the road's completions, the open ones, the priorities">
        <div class="page-fold">
          <Road />
          <OpenAchievements />
          <Priorities />
        </div>
      </Fold>
      <Fold open={skillsOpen} title="📊 The fleet's skills">
        <SkillGrid />
      </Fold>
    </div>
  );
}
