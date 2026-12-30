// Task 128 (B, E): the Sun's keys sourced a window ahead, and two raids listed — on the live copy of 12-24 11:05 UTC
// (scripts/fixtures/copy-2026-12-24-1105.json: First, Second, Fourth and Fifth 50, Third the alchemist at 50, Fourth the raid's third, one
// Moonlight Staff, the Fire Shields; nobody running), a scratch stage with the chat's lines of 128 as its report gives them (`party.raids`
// the Fairy and the Sun, king_of_the_sun and ultimate_rune listed, Fire Res and Enhanced Health Splash on `potions`,
// `alone.baby_red_dragon` Fire Res), the Sun read with its next window at 12-25 21:00Z (the Fairy's 12-24 21:00Z):
//   1. one key banked: the keys of the next window (an entry and the ways back a member at the plan's p) are a capped fighter's need
//      (`offer:kit:god_of_the_sun:sonnengott_key`, no recipe: hunted), its leaf the baby dragon's kill — no more kills than the keys
//      short at 40 a key; the dragon's belt (the `alone` potions of its hunter's step) asked for them, as the Sun's kit (its parent
//      `offer:kit:god_of_the_sun:<potion>`, "the keys' belt N"; no `stock:` parent beside it); with the belt banked the hunter's
//      step is the kill at once (rule `kit`), its kills the belt's, its take the belt;
//   2. the window's keys held: no such need, no belt asked, no key kill for anyone;
//   3. the Sun off the list: no such need, no key kill;
//   4. E: both listed — the Fairy plays its window, the Sun its own; the kit's potions per raid (`kitPotions`); `raidKept` the sum of
//      both raids' windows;
//   5. A at the Sun's pull: six keys — each take its entry's key and its way back, no gold; one key — "3 Sonnengott Key an entry, 1 held";
//   6. the door: a kit potion with a leaf behind the keyed door (the Lava Fish of the Enhanced Health Splash) asks none of its leaves (no
//      parent, no Lava Fish, no Coconut, none bought) while the window is within 36 h and the keys held pay only the trip (6) — task 130 (B); past them
//      (20) or with the window days away it is asked, the Lava Fish not cut;
//   7. task 130 (A): no Maple Sap banked, 93 Small Health held and laid up as the belt the pass before (asks 240 kills): the keys' belt is Fire
//      Res; a woodcutter's step reads the Maple Sap for the keys' belt; with the belt banked the hunter's step takes Fire Res and no Small
//      Health, a stay ("beside the drops"), its verdict ≤ 80 s a win (the potions laid up: no chain in it); Fifth wearing Small Health; the
//      sap banked, Third brews the Fire Res;
//   8. task 130 (B): no window on record, the Sun's last instance read as 27 min 06 s: its kit's window is that over the plan's minutes a fight
//      × 1.5, inside 12 and 33; a window on record: as before; the Fairy (three on record) as before;
//   9. task 130 (C): at 12-24 15:24Z (the window in 29.6 h), Fifth on the keys' kill, none held: the corrupted owlbear's verdict leaves it
//      ("not: Fifth — the god of the sun's keys (0 of 6, …)"), an efreet portal's too; with 5 keys held (40 kills) the portal takes it.
// On ab09b4e (127): 1 fails (nothing asks for the key). On 8e99888 (129): 6 (the Lava Fish asked, cut), 7 (Small Health), 8 (33), 9 fail.
//   npm run check -- check-sun-keys
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { eventStockParents, eventStocks, stockPlans, stocksOf } from "../src/plan/planner/consumables";
import { eventOf, eventPlans, spawnOf } from "../src/plan/planner/events";
import { rank } from "../src/plan/planner/decide";
import { kitBuy } from "../src/plan/planner/market";
import { aloneKept, keyWants, kitPotions, raidChoice, raidKept, raidPlan, raidStock } from "../src/plan/planner/party";
import { raidKitParents } from "../src/plan/planner/train";
import { stageOf } from "../src/plan/planner/stage";
import type { Raid, Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const KEY = "sonnengott_key", SUN = "god_of_the_sun", FAIRY = "enchanted_fairy", PARENT = `offer:kit:${SUN}:${KEY}`;
const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-24-1105.json", "utf8")) as { world: World }).world;
const withBank = (w: World, add: Record<string, number>): World => ({ ...w, bank: [...w.bank.filter((b) => !(b.code in add)), ...Object.entries(add).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))] });
const H = 3.6e6, sunNext = Date.parse("2026-12-25T21:00:00Z");
const sun: Raid = { code: SUN, monster: "sonnengott", next: sunNext, hours: 12, status: "finished_success", start: sunNext - 2 * 24 * H, end: sunNext - 2 * 24 * H + 12 * H, left: 0, total: 2_000_000, spent: 0 } as Raid;
const base0: World = { ...fx, current: {}, away: undefined, inside: undefined, market: undefined, drop: undefined, bankSlots: undefined, raids: { ...fx.raids, [SUN]: sun }, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const st = stageOf(base0)!;
// the lines as 128's report gives them: the Sun's Fire Res and Enhanced Health Splash on the stage's `potions` (else its kit plan, solved on
// the listed potions, passes no floor and asks nothing), the dragon alone on Fire Res (it is lost with no potion and on Health Boost alone)
const POTIONS = [...(fx.potions ?? []), "fire_res_potion", "enhanced_health_splash_potion"];
const staged = (w: World, raids: string[]): World => ({ ...w, potions: POTIONS, stages: w.stages!.map((s) => (s.name === st.name ? { ...s, party: { ...s.party, raids }, achievements: [...(s.achievements ?? []), "king_of_the_sun", "ultimate_rune"], pieces: [...(s.pieces ?? []), "powerful_rune"], alone: { ...s.alone, baby_red_dragon: ["fire_res_potion"] } } : s)) });
const passed = (w: World): World => ({ ...w, stocks: stocksOf(w) });
const both = staged(base0, [FAIRY, SUN]);
const cases: [string, boolean, string][] = [];
const kill = (w: World, n: string): boolean => { const s = rank(n, w).step; return s.target === `src:${KEY}` || (s.work as { monster?: string }).monster === "baby_red_dragon"; };
const capped = ["First", "Fifth"];

const W1 = passed(withBank(both, { [KEY]: 1 }));
const kw = keyWants(W1).find((k) => k.raid === SUN), plan = raidPlan(W1, SUN)?.plan;
const dragon = (w: World) => eventStocks(w).filter((s) => s.monster === "baby_red_dragon");
{
  const ps = raidKitParents(W1, "First").filter((p) => p.key === PARENT), d = dragon(W1), belt = raidKitParents(W1, "Third");
  const ok = !!plan?.admitted && !!kw && kw.held === 1 && kw.want === kw.members * (1 + kw.spare) && kw.monster === "baby_red_dragon" && kw.kills === (kw.want - 1) * 40
    && ps.length === 1 && ps[0].demand[0][0] === KEY && ps[0].demand[0][1] === kw.want && !ps[0].made && /^the raid's way in: Sonnengott Key ×\d+ for the god of the sun — 1 held of \d+ \(an entry and \d+ ways? back for each of \d\), for the window of 12-25 21:00Z$/.test(ps[0].label)
    && d.length > 0 && d.every((s) => !!s.belt && s.asks.some((a) => a.key === PARENT && a.actions === kw.kills) && s.kills <= kw.kills)
    // the belt is the raid's kit: its potion asked in the kit's parent (dated, by key), no `stock:` parent of it beside
    && d.every((s) => belt.some((p) => p.key === `offer:kit:${SUN}:${s.code}` && p.label.includes(`the keys' belt ${s.want}`)) && !eventStockParents(W1, "Third").some((p) => p.key === `stock:${s.code}`));
  cases.push(["1a. one key: the window's keys a capped fighter's need, its leaf the baby dragon's kill (40 a key short), the dragon's belt asked for them", ok,
    `plan ${plan ? `${(plan.p * 100).toFixed(1)}% ${plan.members.map((x) => x.name).join("+")}` : "none"} | ${JSON.stringify(kw)} | ${ps[0]?.label} | belt ${d.map((s) => `${s.code} want ${s.want} (${s.kills} kills, ${s.fighters[0]}) for ${s.asks.map((a) => a.what).join(", ")}`).join("; ")} | ${belt.filter((p) => d.some((s) => p.key.endsWith(s.code))).map((p) => p.label).join(" | ")}`]);
  // the belt banked (and both raids' window kits, which rank before the keys in rule kit by key at a tie of dates): the hunter's step is the
  // key's kill at once (rule kit), its kills the belt's (≤ the keys short), its take the belt
  const kits = [...kitPotions(W1, FAIRY), ...kitPotions(W1, SUN)].reduce((m, k) => m.set(k.code, Math.max(m.get(k.code) ?? 0, k.want)), new Map<string, number>());
  const keep = new Map([...raidKept(W1)]);
  const Wb = passed(withBank(W1, Object.fromEntries([...new Set([...kits.keys(), ...d.map((x) => x.code)])].map((c) => [c, Math.max(kits.get(c) ?? 0, keep.get(c) ?? 0) + (d.find((x) => x.code === c)?.want ?? 0) + 1]))));
  const hunter = dragon(Wb)[0]?.fighters[0] ?? d[0]?.fighters[0] ?? "First", s = rank(hunter, Wb).step, take = Object.keys(s.withdraw ?? {});
  const ok2 = s.target === `src:${KEY}` && (s.work as { monster?: string }).monster === "baby_red_dragon" && s.reason?.rule === "kit" && s.units >= 1 && s.units <= kw!.kills && d.every((x) => take.includes(x.code));
  cases.push(["1b. the belt banked: the hunter's step is the dragon's kill for the keys (rule kit), its kills at most the keys short, its take the belt", ok2,
    `${hunter}: ${s.key} [${s.reason?.rule}] ×${s.units} take ${JSON.stringify(s.withdraw ?? {})} — ${s.why.slice(0, 260)}`]);
}
{
  const W2 = passed(withBank(both, { [KEY]: kw?.want ?? 6 }));
  const k2 = keyWants(W2).find((k) => k.raid === SUN), ps = capped.flatMap((n) => raidKitParents(W2, n).filter((p) => p.key === PARENT));
  const asked = dragon(W2).some((s) => s.asks.some((a) => a.key === PARENT));
  const ok = !!k2 && k2.held >= k2.want && k2.kills === 0 && !ps.length && !asked && !capped.some((n) => kill(W2, n));
  cases.push(["2. the window's keys held: no need, no belt asked for them, no key kill", ok, `${JSON.stringify(k2)} parents ${ps.length} belt-asked ${asked} | ${capped.map((n) => `${n}: ${rank(n, W2).step.key}`).join(", ")}`]);
}
{
  const W3 = passed(staged(withBank(base0, { [KEY]: 1 }), [FAIRY]));
  const ps = capped.flatMap((n) => raidKitParents(W3, n).filter((p) => p.key === PARENT));
  const ok = !keyWants(W3).length && !ps.length && !capped.some((n) => kill(W3, n));
  cases.push(["3. the Sun off the list: no need, no key kill", ok, `keyWants ${JSON.stringify(keyWants(W3))} | ${capped.map((n) => `${n}: ${rank(n, W3).step.key}`).join(", ")}`]);
}
{
  // E: the Fairy's window opens at its next, the Sun's 2 days earlier/later — each choice plays its own night only
  const fairy = both.raids![FAIRY];
  const at = (t: number, keys = 0): World => ({ ...withBank(both, { [KEY]: keys }), now: t });
  const fOpen = at(fairy.next - 5 * 60_000, 6), sOpen = at(sunNext - 5 * 60_000, 6);
  const cf = raidChoice(fOpen, "First"), cs = raidChoice(sOpen, "First");
  const kp = { fairy: kitPotions(both, FAIRY), sun: kitPotions(both, SUN) }, kept = raidKept(both);
  const want = new Map<string, number>();
  for (const code of [FAIRY, SUN]) { const p = raidPlan(both, code)?.plan, n = raidStock(both, code).n; if (p?.admitted) for (const x of p.members) for (const [c, u] of Object.entries(x.use)) if (u > 0) want.set(c, (want.get(c) ?? 0) + Math.ceil(n * u - 1e-9)); }
  const ok = cf?.target === `raid:${FAIRY}` && cs?.target === `raid:${SUN}` && Math.abs(fairy.next - sunNext) >= 24 * H
    && kp.fairy.length > 0 && kp.sun.length > 0 && [...want].every(([c, q]) => kept.get(c) === q) && kept.size === want.size;
  cases.push(["4. E: two raids listed — each plays its own window, its kit per raid, raidKept the sum of both windows", ok,
    `at the Fairy's: ${cf?.target ?? "none"}${cf?.waits ? ` (waits: ${cf.waits.slice(0, 80)})` : ""}; at the Sun's: ${cs?.target ?? "none"}${cs?.waits ? ` (waits: ${cs.waits.slice(0, 80)})` : ""} | kit fairy ${kp.fairy.map((k) => `${k.code} ${k.want}`).join(", ")} | kit sun ${kp.sun.map((k) => `${k.code} ${k.want}`).join(", ")} | kept ${JSON.stringify([...kept])} vs ${JSON.stringify([...want])}`]);
}
{
  // 5. A's planner side at the Sun's pull: six keys — each take its entry's key and its ways back (one at p 100%), no gold; one key — the
  // raid waits and says it
  const pull = (keys: number): World => ({ ...withBank(both, { [KEY]: keys }), now: sunNext - 5 * 60_000 });
  const c6 = raidChoice(pull(6), "First"), c1 = raidChoice(pull(1), "First");
  const ok = c6?.target === `raid:${SUN}` && c6.members.every((m) => m.withdraw[KEY] === 2 && !m.withdraw.gold && m.toll?.keys?.[KEY] === 1)
    && /3 Sonnengott Key an entry, 1 held/.test(c1?.waits ?? "");
  cases.push(["5. A: at the pull each take holds its entry's key and its way back, no gold; short of an entry the raid waits and says it", ok,
    `six: ${c6?.members.map((m) => `${m.name} ${JSON.stringify(m.withdraw)}`).join(" | ")} | one: ${c1?.waits}`]);
}
{
  // 6. task 131 (D): the door — a leaf behind the Sun's keyed door (the Lava Fish of its Enhanced Health Splash, Third's) spends a key a trip:
  // none while the keys held after it would not cover the next window's entry for every member (3), whenever the window is (the potion asks
  // none of its leaves then: the Coconut waits for the Lava Fish); with 6 held the trip goes for a bagful or the ask's whole (none held) and
  // leaves 5 — never for a handful (3 fish short, the rest of them banked); and the kit by what a fight on record drank × the window's fights
  const EHS = `offer:kit:${SUN}:enhanced_health_splash_potion`;
  const at = (keys: number, w = both) => { const ww = passed(withBank(w, { [KEY]: keys })), r = rank("Third", ww), all = [...r.objectives, ...r.levels, ...r.supply, ...r.fillers];
    const buy = (kitBuy(ww, ["Second", "Third", "Fourth"])?.lines ?? []).join(" | "), fish = all.find((c) => c.target.key === "src:lava_fish");
    return { parent: raidKitParents(ww, "Third").some((p) => p.key === EHS), leaf: all.some((c) => /^src:(lava_fish|coconut)$/.test(c.target.key)), fish: fish?.step.units ?? 0, keys: fish?.step.toll?.keys[KEY] ?? 0, cut: r.cut?.keys ?? 0, buy: /Coconut|Magic Sap|Torch Cactus/.test(buy) }; };
  const far: World = { ...both, raids: { ...both.raids, [SUN]: { ...sun, next: sunNext + 3 * 24 * H } } };
  const a1 = at(1), f1 = at(1, far), a6 = at(6), l1 = at(1, withBank(both, { lava_fish: 1 }));
  const h6 = a6.fish > 3 ? at(6, withBank(both, { lava_fish: a6.fish - 3 })) : undefined; // 3 fish short, the rest banked
  const ehsWant = kitPotions(both, SUN).find((k) => k.code === "enhanced_health_splash_potion")?.want ?? 0;
  const p6 = at(6, withBank(both, { enhanced_health_splash_potion: ehsWant - 1 })); // one potion short, no fish banked: a handful still
  const drank = { ...both, raids: { ...both.raids, [SUN]: { ...sun, played: [6], drank: [{ fights: 6, potions: { enhanced_health_splash_potion: 53, health_splash_potion: 116, fire_res_potion: 6 } }] } } };
  const kd = kitPotions(drank, SUN), ehs = kd.find((k) => k.code === "enhanced_health_splash_potion"), fr = kd.find((k) => k.code === "fire_res_potion");
  const ok = !a1.parent && !a1.leaf && a1.cut === 0 && !a1.buy && !f1.parent && !f1.leaf && l1.parent && l1.cut >= 1
    && a6.parent && a6.fish > 3 && a6.keys === 1 && a6.cut === 0 && !!h6 && h6.fish === 0 && h6.cut >= 1 && p6.parent && p6.fish === 0 && p6.cut >= 1
    && ehs?.want === 98 && fr?.want === 11 && /a window of 11 fights: 6 the most of the last one, one more; 8\.8 a fight drunk at most/.test(raidKitParents(withBank(drank, { [KEY]: 6 }), "Third").find((p) => p.key === EHS)?.label ?? "");
  cases.push(["6. D: the door — no key trip unless the keys after it cover an entry each (1 held: none, the window near or far; a Lava Fish held: the trip cut); 6 held: the trip for a bagful or all the ask lacks, never for a handful (3 fish short, or 1 potion); the kit by what a fight on record drank × the window's fights", ok,
    `at 1: ${JSON.stringify(a1)}; at 1, 3 days ahead: ${JSON.stringify(f1)}; at 1 with a Lava Fish: ${JSON.stringify(l1)}; at 6: ${JSON.stringify(a6)}; at 6, 3 fish short: ${JSON.stringify(h6)}; at 6, 1 potion short, no fish: ${JSON.stringify(p6)}; drank 53/6: ${kd.map((k) => `${k.code} ${k.want}${k.why ? ` (${k.why})` : ""}`).join(", ")}`]);
}
const DRAGON = "baby_red_dragon";
// the belt laid up the pass before as live on 12-24 15:05Z: Small Health, its hunter Fifth, its asks the keys' 240 kills
const smallBelt = (w: World): World => ({ ...w, stocks: { small_health_potion: { want: 93, monsters: [DRAGON], hunters: { [DRAGON]: "Fifth" }, steps: { [DRAGON]: 4 }, asks: { [DRAGON]: 240 } } } });
{
  // 7. task 130 (A): the keys' belt is the one that brings their kills soonest, not the one in the bank — Fifth wearing Small Health and
  // carrying more (the candidates' list stops: the worn and the bag are no candidates)
  const wear = (w: World): World => ({ ...w, characters: w.characters.map((c) => (c.name === "Fifth" ? { ...c, utility1_slot: "small_health_potion", utility1_slot_quantity: 34, inventory: [...(c.inventory ?? []).filter((x) => x.code), { slot: 99, code: "small_health_potion", quantity: 20 }] } : c)) });
  const W7 = wear(smallBelt(withBank(both, { [KEY]: 0, maple_sap: 0, small_health_potion: 93 })));
  const sp = stockPlans(W7).get(DRAGON), d = dragon(W7), after = { ...W7, stocks: stocksOf(W7) };
  const r2 = rank("Second", after), sap = [...r2.objectives, ...r2.levels, ...r2.supply, ...r2.fillers].find((c) => c.target.key === "src:maple_sap");
  // the belt banked, and both raids' window kits (they rank before the keys in rule kit), as in 1b
  const kits = [...kitPotions(after, FAIRY), ...kitPotions(after, SUN), ...raidKept(after)].reduce((m, k) => (Array.isArray(k) ? m.set(k[0], Math.max(m.get(k[0]) ?? 0, k[1])) : m.set(k.code, Math.max(m.get(k.code) ?? 0, k.want))), new Map<string, number>());
  const Wb = passed(withBank(after, { ...Object.fromEntries([...kits].map(([c, q]) => [c, q + 1])), fire_res_potion: (kits.get("fire_res_potion") ?? 0) + 400 })), hunter = stockPlans(Wb).get(DRAGON)?.hunter ?? "Fifth", s = rank(hunter, Wb).step;
  const sec = Number(/wins \d+% of fights, (\d+) s a win/.exec(s.why)?.[1] ?? NaN);
  // the brewer brews it as it comes in: the sap banked, Third's step brews Fire Res (dated: the kit)
  const t3 = rank("Third", passed(withBank(after, { maple_sap: 60 }))).step;
  const ok = !!sp && sp.use.length === 1 && sp.use[0][0] === "fire_res_potion" && d.length === 1 && d[0].code === "fire_res_potion"
    && !!sap && r2.step.target === "src:maple_sap" && /Fire Res Potion .*the keys' belt \d+/.test(r2.step.why)
    && s.target === `src:${KEY}` && (s.withdraw?.fire_res_potion ?? 0) > 0 && !s.withdraw?.small_health_potion && s.stay === true && /beside the drops/.test(s.why) && sec <= 80
    && (t3.work as { code?: string }).code === "fire_res_potion";
  cases.push(["7. A: Small Health begun, no Maple Sap — the keys' belt is Fire Res; the woodcutter's Maple Sap for it; the hunter's step on Fire Res, a stay, its verdict the fight's own seconds", ok,
    `plan ${sp?.hunter} ${JSON.stringify(sp?.use)} | Second's step ${r2.step.key} | Third, 60 sap banked: ${t3.key} | stock ${d.map((x) => `${x.code} ${x.want}`).join(", ")} | Second: ${sap ? `${sap.step.key}: ${sap.step.why.slice(0, 200)}` : `no Maple Sap (${r2.step.key})`} | ${hunter}: ${s.key} take ${JSON.stringify(s.withdraw ?? {})} stay ${s.stay} — ${s.why.slice(-200)}`]);
}
{
  // 8. task 130 (B): the kit's window from the last instance when none is on record (12–33); on record, task 134 (B): × 1.5, no floor
  const at = (r: Partial<Raid>): World => ({ ...both, raids: { ...both.raids, [SUN]: { ...sun, ...r } } });
  const s27 = raidStock(at({ ended: sun.start! + 27 * 60_000 + 6_000 }), SUN), s9 = raidStock(at({ ended: sun.start! + 27 * 60_000 + 6_000, played: [9] }), SUN), f = raidStock(both, FAIRY);
  const ok = s27.n >= 12 && s27.n < 33 && /the last instance 27 min at [\d.]+ min a fight/.test(s27.why) && s9.n === 15 && f.n === 8 && /the most of the last three, one more/.test(f.why); // task 134 (B): on record, no floor; task 139 (C): one past it — the Fairy (4 + 1) × 1.5
  cases.push(["8. B: no window on record — the kit's window is the last instance over a fight's minutes × 1.5 (12–33); on record as before", ok, `${JSON.stringify(s27)} | played [9]: ${JSON.stringify(s9)} | the Fairy: ${JSON.stringify(f)}`]);
}
{
  // 9. task 130 (C): a member on the keys stays where the keys would not come in time after the stay
  const now = sunNext - 29.6 * H;
  const step: Step = { key: `src:${KEY}@Fifth#1`, target: `src:${KEY}`, character: "Fifth", as: "supply", work: { kind: "kill", monster: DRAGON }, units: 4, hours: 0.1, score: 0, why: "", parent: PARENT };
  const at = (keys: number): World => ({ ...smallBelt(withBank(both, { [KEY]: keys })), now, current: { Fifth: step } });
  const verdict = (w0: World, code: string) => { const w = { ...w0, stocks: stocksOf(w0) }, e = spawnOf(eventOf(code)!, now)!, p = eventPlans([e], { ...w, events: [e] }, {})[0];
    return { member: p.members.some((m) => m.name === "Fifth"), why: p.others.find((m) => m.name === "Fifth")?.why ?? "" }; };
  const owl = verdict(at(0), "corrupted_owlbear"), p0 = verdict(at(0), "portal_efreet_sultan"), p5 = verdict(at(5), "portal_efreet_sultan");
  const held = /^the god of the sun's keys \(0 of 6, the window in \d+ h\)$/;
  cases.push(["9. C: Fifth on the keys at 15:24Z — the owlbear's verdict leaves it, an efreet portal's too; with 5 keys held the portal takes it", !owl.member && held.test(owl.why) && !p0.member && held.test(p0.why) && p5.member,
    `owlbear: ${JSON.stringify(owl)} | portal, 0 keys: ${JSON.stringify(p0)} | portal, 5 keys: ${JSON.stringify(p5)}`]);
}
{
  // 10. task 131 (B, C): the keys' kill goes while the belt held covers its next trip (100 above the window, the belt full: it goes, no wait said) (its kills a trip × units a win), not the whole belt —
  // 3 keys held of 6, both raids' window kits banked, Fire Res: the window's keep and 88 above it (the belt's want ~99): the hunter's step is
  // the kill, its take Fire Res, and Third's brew of the rest is asked beside it; 8 above the window: it waits, the why names what it lacks
  const kits = [...kitPotions(W1, FAIRY), ...kitPotions(W1, SUN), ...raidKept(W1)].reduce((m, k) => (Array.isArray(k) ? m.set(k[0], Math.max(m.get(k[0]) ?? 0, k[1])) : m.set(k.code, Math.max(m.get(k.code) ?? 0, k.want))), new Map<string, number>());
  const keep = aloneKept(W1, DRAGON).get("fire_res_potion") ?? 0;
  const at = (above: number): World => passed(withBank(W1, { ...Object.fromEntries([...kits].map(([c, q]) => [c, q + 1])), [KEY]: 3, fire_res_potion: keep + above }));
  const run = (above: number) => { const w = at(above), sp = stockPlans(w).get(DRAGON), d = dragon(w)[0], h = sp?.hunter ?? "Fifth", s = rank(h, w).step;
    return { sp, d, h, s, kit: raidKitParents(w, "Third").find((p) => p.key === `offer:kit:${SUN}:fire_res_potion`) }; };
  const g = run(88), wt = run(8), full = run(100), w100 = at(100), other = full.h === "Fifth" ? "First" : "Fifth";
  // the hunter kept from the pass before is the other capped fighter, free on other work: the kill is not held for it
  const kept: World = { ...w100, stocks: { ...w100.stocks, fire_res_potion: { ...w100.stocks!.fire_res_potion, hunters: { [DRAGON]: other } } } };
  const lock = { hunter: stockPlans(kept).get(DRAGON)?.hunter, step: rank(full.h, kept).step }, trip = Math.ceil(Math.min(g.d?.kills ?? 0, g.sp?.per ?? Infinity) * (g.sp?.use.find(([c]) => c === "fire_res_potion")?.[1] ?? 0) - 1e-9);
  const lack = new RegExp(`the Baby Red Dragon's kill waits for its belt: (\\d+) more Fire Res Potion \\(8 of (\\d+), a trip\\), brewed by Third`).exec(wt.s.why);
  const ok = !!g.d && g.d.want > 88 && trip > 0 && trip <= 88 && g.s.target === `src:${KEY}` && (g.s.withdraw?.fire_res_potion ?? 0) > 0 && (g.s.withdraw?.fire_res_potion ?? 0) <= 88 && !!g.kit && /the keys' belt \d+/.test(g.kit.label)
    && wt.s.target !== `src:${KEY}` && !!lack && Number(lack[1]) === Number(lack[2]) - 8 && !/Fire Res Potion \d+ of \d+/.test(g.s.why) && full.s.target === `src:${KEY}` && (full.s.withdraw?.fire_res_potion ?? 0) > 0 && !/Baby Red Dragon's kill/.test(full.s.why) && lock.hunter === other && lock.step.target === `src:${KEY}`;
  // task 142: First's set (three slots) drinks ~1 Fire Res a kill — the take (88) no longer cuts the step to the trip's kills (its chunk:
  // 73); the case holds the take inside what stands above the window (the step's chunk past a trip: 142's report)
  cases.push(["10. B, C: 88 Fire Res above the window (the belt's want ~99): the keys' kill goes for a trip, the brew of the rest asked beside it; 8 above: it waits, saying what it lacks", ok,
    `88: belt ${g.d?.code} want ${g.d?.want}, a trip ${g.sp?.per} kills (${trip} potions) | ${g.h}: ${g.s.key} ×${g.s.units} take ${JSON.stringify(g.s.withdraw ?? {})} Third: ${g.kit?.label ?? "no kit ask"} | 100: ${full.h}: ${full.s.key} ×${full.s.units}; ${other} the kept hunter, on other work — ${full.h}: ${lock.step.key} | 8: ${wt.h}: ${wt.s.key} — ${wt.s.why.match(/the Baby Red Dragon's kill[^;]*/)?.[0] ?? "no line"}`]);
}
let bad = 0;
for (const [why, ok, got] of cases) { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${why}\n     ${got}`); }
console.log(bad ? `check-sun-keys: ${bad} of ${cases.length} cases failed` : `check-sun-keys: ${cases.length} of ${cases.length} cases ok`);
process.exit(bad ? 1 : 0);
