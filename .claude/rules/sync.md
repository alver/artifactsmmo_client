---
paths:
  - "src/api/**"
  - "src/state/{sync,apply,persist,events,eventorders,market,leaders,offerings}.ts"
---
# Sync, the polls, the echoes
- Never add a poll or a GET loop on the account: its reads (~300 an hour) are the scarcest budget. A new standing
  read is a public data endpoint (events, the market, the leaders) or nothing.
- No GET after a write: an action's echo (the character; the bank on a bank move) is folded by `applyActionResult`.
  A new action's answer goes through it, and a new API call through `api()` or a typed wrapper in `src/api/actions.ts`.
- `src/api/client.ts` owns the retries (429, 499, 461, the transport's backoff) and the pagination: do not retry
  around `api()`.
- A public read (`publicGet`) carries no token, no `Authorization`, and does not retry.
- An event's expiry is enforced locally by the 4 Hz clock: never re-read the events to drop one that ended.
- The offerings are read once a character a UTC day, then folded from the accept and complete echoes: never polled.
- A failed market poll writes nothing.
- A claimed reward's row is dropped in `apply.ts` from the echo, not in the UI.
- A character the planner does not own gets no standing order of any kind (`eventorders.ts`).
- `persist.ts` mirrors the durable signals (`ammo:v1:state`); a runner's state is never routed through it (the import
  cycle persist → queue → actions → apply → persist): the runner owns its key.
- Reference: `docs/arch/sync.md`.
