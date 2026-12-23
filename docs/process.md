# The process — how the work on this project runs

The process chat's file (opened 2026-12-23). It is about how tasks are run, not about the game: the fleet is
`docs/state.md`'s, the next season `docs/season10/README.md`'s. Its tasks are named `W-NN`.

## The aim (Alex, 12-23)
- Tasks run better and faster, with Herdr organizing the agents while they work on a task.
- The kinds of work: the fleet's plans and stages; the next season; emulating the world and computing what happens in it.

## Decided
- 12-23 (Alex): the game service runs as it does now, with its own console and watchdog. Herdr is only for the agents.
- 12-23 (Alex): the working copies live in Herdr's folder, `D:\Herdr\worktrees\artifactsmmo\`.
- 12-23 (the chat, Alex told): the live folder gets finished code only; the first tasks in Herdr are started by hand.

## What 12-12 → 12-23 looked like
From the git log and the files' dates, 37 tasks; a task's start is estimated, so read these as rough.
- Agents worked ~62 of 256 hours; two at once in 6–7 of them; the nights mostly idle.
- A task takes a median ~87 min. The longest held forecasts beside the engine's change: 112 (~5 of 8 h), 125 (~2 of
  3 h 50).
- The whole gate: 757–1,162 s.

## The tasks
| task | what | state |
|---|---|---|
| W-01 | Two working copies, the landing, a faster gate, one heavy run at a time, a reviewer | written 12-23, after 127 |

## Later
- **Tokens and models (Alex, 12-23: for the future)**: simple tasks on simpler models, or handed to other systems. To
  decide after two or three tasks have a `Run:` line. The chat's first cut, not measured:
  - no model at all: what a script can do (the landing, the tables, a re-run of a study);
  - a small model: rows, documents that follow a change, a study's re-run and its summary;
  - a middle model: a contained change with a check that proves it;
  - the strongest: the planner, the fight, the design, the review of an engine change;
  - another vendor's agent: first as a reviewer, where a miss costs little.
  A task file then names its model in its head.
- **A dispatcher and a queue for the night**: only after the runs by hand, and only for tasks that do not change the engine.
