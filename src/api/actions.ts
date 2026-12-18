// Typed action calls. Each POSTs to /my/{name}/action/{action} and routes the
// response through applyActionResult, so local state stays current with zero
// extra reads. Throwing on error is left to callers (the UI shows it in the log).

import { ApiError, api } from "./client";
import { IS_SERVER } from "../lib/remote";
import { applyActionResult } from "../state/apply";
import { characters, pushLog } from "../state/store";
import { gateAt } from "../state/access";
import { meterEcho, meterStart } from "../lib/journal";
import { noteEcho } from "../lib/util";
import type { ActionResult } from "../types/api";
import type { ItemStack } from "../types/catalog";

async function act(name: string, action: string, body?: unknown): Promise<ActionResult> {
  if (!IS_SERVER) throw new Error("the tab plays no character (task 028)"); // the planner is the one player
  const key = meterStart(name); // task 016: the meter's slice of this action (lib/journal.ts)
  const prev = characters.value[name];
  // task 112 (D): a party's fight — each participant's share is metered as its own fight (the leader alone acts)
  const mates = action === "fight" ? ((body as { participants?: string[] } | undefined)?.participants ?? []).map((n) => [n, characters.value[n]] as const) : [];
  try {
    const data = await api<ActionResult>(`/my/${name}/action/${action}`, { method: "POST", body });
    // task 119: what every action echoes — its cooldown and the character (a fight: the characters and a result of "win" or
    // "loss"); an answer without them is no outcome: nothing folded, the code-0 error the runner holds
    const res = data?.fight?.result;
    if (!data?.cooldown || !(action === "fight" ? data.characters?.length && (res === "win" || res === "loss") : data.character))
      throw new ApiError(`an answer with no echo: ${JSON.stringify(data).slice(0, 40)}`, 0);
    noteEcho(name, data.cooldown?.started_at, Date.now()); // task 032 (E): the cooldown is waited by the game's clock
    applyActionResult(name, action, data);
    try {
      meterEcho(name, key, action, body, prev, data);
      for (const [n, before] of mates) meterEcho(n, meterStart(n), action, body, before, data);
    } catch {
      /* the meter never breaks an action */
    }
    return data;
  } catch (e) {
    pushLog({ ts: Date.now(), character: name, action, text: (e as Error).message, kind: "bad" });
    throw e;
  }
}

export const move = async (name: string, x: number, y: number): Promise<ActionResult> => {
  try {
    return await act(name, "move", { x, y });
  } catch (e) {
    // The server's "conditions not met" error only names a condition code; the
    // static map data knows the tile's gate — rethrow with the requirement
    // spelled out, so the log line and a paused queue say what to actually do.
    if (/condition/i.test((e as Error).message ?? "")) {
      const layer = (characters.value[name] as { layer?: string } | undefined)?.layer ?? "overworld";
      const gate = gateAt(x, y, layer);
      if (gate) {
        const err = new Error(`(${x}, ${y}) is locked — requires ${gate.label}`);
        pushLog({ ts: Date.now(), character: name, action: "move", text: err.message, kind: "bad" });
        throw err;
      }
    }
    throw e;
  }
};
export const rest = (name: string) => act(name, "rest");
export const gather = (name: string) => act(name, "gathering");
// `participants`: up to 2 more of your characters on the same tile — boss fights only.
export const fight = (name: string, participants: string[] = []) =>
  act(name, "fight", participants.length ? { participants } : undefined);

// Secondary actions (verified array bodies from the original client). Not wired
// into step-1 buttons beyond "deposit all", but available for the next step.
export const equip = (name: string, code: string, slot: string, quantity = 1) =>
  act(name, "equip", [{ code, slot, quantity }]);
export const unequip = (name: string, slot: string, quantity = 1) =>
  act(name, "unequip", [{ slot, quantity }]);
// Season-8 batch forms: one request swaps many slots (cooldown 3s × items).
export const equipMany = (name: string, items: { code: string; slot: string; quantity?: number }[]) =>
  act(name, "equip", items.map((i) => ({ code: i.code, slot: i.slot, quantity: i.quantity ?? 1 })));
export const unequipMany = (name: string, slots: { slot: string; quantity?: number }[]) =>
  act(name, "unequip", slots.map((s) => ({ slot: s.slot, quantity: s.quantity ?? 1 })));
export const depositItems = (name: string, items: ItemStack[]) => act(name, "bank/deposit/item", items);
export const withdrawItems = (name: string, items: ItemStack[]) => act(name, "bank/withdraw/item", items);

// Workshop / NPC actions (verified against the API openapi). All require the
// character to be standing on the matching workshop / NPC tile.
export const craft = (name: string, code: string, quantity = 1) => act(name, "crafting", { code, quantity });
export const recycle = (name: string, code: string, quantity = 1) => act(name, "recycling", { code, quantity });
export const npcBuy = (name: string, code: string, quantity = 1) => act(name, "npc/buy", { code, quantity });
export const npcSell = (name: string, code: string, quantity = 1) => act(name, "npc/sell", { code, quantity });
// Task 032: buy `quantity` (at most 100) of a Grand Exchange sell order at its price (GEBuyOrderSchema { id, quantity }).
export const geBuy = (name: string, id: string, quantity: number) => act(name, "grandexchange/buy", { id, quantity });
// Task 089: a buy order (GEBuyOrderCreationSchema { code, quantity, price }) — price × quantity locked from the pocket, the units
// filled arrive as pending items; and one of ours taken back (GECancelOrderSchema { id }) — a buy order's gold to the pocket.
export const geBid = (name: string, code: string, quantity: number, price: number) => act(name, "grandexchange/create_buy_order", { code, quantity, price });
export const geCancel = (name: string, id: string) => act(name, "grandexchange/cancel", { id });
// Task 100: a sell order (GEOrderCreationSchema { code, quantity ≤ 100, price }) — the units leave the bag; a sale's gold waits as a
// pending item; and a fill of another's buy order (GEFillBuyOrderSchema { id, quantity ≤ 100 }) — the gold to the pocket at once.
export const geSell = (name: string, code: string, quantity: number, price: number) => act(name, "grandexchange/create_sell_order", { code, quantity, price });
export const geFill = (name: string, id: string, quantity: number) => act(name, "grandexchange/fill", { id, quantity });

// Bank gold + expansion. Body field names verified against the openapi
// (DepositWithdrawGoldSchema = { quantity }). The gold ops echo the new bank
// total as data.bank = { quantity }; buy_expansion echoes no bank details, so
// callers should reconcile() once after it succeeds.
export const depositGold = (name: string, quantity: number) => act(name, "bank/deposit/gold", { quantity });
export const withdrawGold = (name: string, quantity: number) => act(name, "bank/withdraw/gold", { quantity });
export const buyExpansion = (name: string) => act(name, "bank/buy_expansion");

// Inventory item actions. use/delete bodies are SimpleItemSchema { code, quantity }.
export const use = (name: string, code: string, quantity = 1) => act(name, "use", { code, quantity });
export const deleteItem = (name: string, code: string, quantity = 1) => act(name, "delete", { code, quantity });

// Map transition (enter/exit an interior). Only valid on a tile whose
// interactions.transition is non-null. No body.
export const transition = (name: string) => act(name, "transition");

// Tasks. The task master tile must match the task type (items / monsters).
// new/complete/exchange/cancel take no body; trade is SimpleItemSchema.
export const taskNew = (name: string) => act(name, "task/new");
export const taskComplete = (name: string) => act(name, "task/complete");
export const taskExchange = (name: string) => act(name, "task/exchange");
export const taskCancel = (name: string) => act(name, "task/cancel");
export const taskTrade = (name: string, code: string, quantity: number) => act(name, "task/trade", { code, quantity });

// Seasonal offerings (Seasonal Altar tile). Body { offering_id }. Accept starts
// the favor; complete hands over the requirement for the XP reward.
export const acceptOffering = (name: string, id: string) => act(name, "offering/accept", { offering_id: id });
export const completeOffering = (name: string, id: string) => act(name, "offering", { offering_id: id });

// Claim a pending account reward (achievement payout — see /my/pending_items).
// The items drop into THIS character's inventory; echoes { cooldown, item,
// character }, so applyActionResult keeps state current.
export const claimItem = (name: string, id: string) => act(name, `claim_item/${id}`);

// give/gold + give/item wrappers removed 2026-07-14 with the Give UI card —
// the bank is the only inter-character channel in practice. If they return,
// the verified field names are { quantity, character } / { items, character }
// (NOT character_name), and both data.character and data.receiver_character
// are echoed (applyActionResult still folds receiver_character).

