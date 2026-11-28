// Task 046 (B): a lane holder's tool is a worker's rule before the fighters' food, the batches and the needs — a mechanism check
// of those rules on a World whose bank covers a tool (the 11-26 to 11-28 fixtures hold the gold pickaxe's and the gold axe's
// bills) would see the tool's craft or leaf first. `toolsMade` puts every tool gear by need asks into the bank, as the
// weaponcrafter's first steps make them, until none is asked (the next tier: another level, or nothing that pays).
import { gearNeeds } from "../src/plan/planner/gear";
import type { World } from "../src/plan/planner/types";

export function toolsMade(w: World): World {
  for (let i = 0; i < 4; i++) {
    const tools = gearNeeds(w).needs.filter((n) => n.work.includes("(tool")).flatMap((n) => [...n.pieces.keys()]);
    if (!tools.length) return w;
    w = { ...w, bank: [...w.bank, ...tools.map((code) => ({ code, quantity: 1 }))] };
  }
  return w;
}
