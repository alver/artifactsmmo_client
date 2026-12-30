# S10-17 — A second home on the game's sandbox: the service plays the opening there from an empty account

**A task of the season line (`docs/season10/README.md`). Alex buys a membership on 01-04 (Decided, 12-27). It opens the
game's sandbox server, where the opening can be played on the real rules while the fleet plays season 9. This task
makes everything ready, so that on 01-04 three things need his hands: buy, paste a token, one double click. The live
service is not touched, and with the new variable unset it behaves as today.**

What the chat knows (12-30):
- **The sandbox** (the game's documents, read 12-30): members only; its API is `https://api.sandbox.artifactsmmo.com/`,
  its OpenAPI document is under `/docs` there; it adds Give Gold, Give Item, Give XP, Spawn Event and Reset Account.
  The page says nothing of its token, of the characters' names, of its limits or of its season's content.
- **The service takes everything from its working directory**: `.env`, `stage.json`, `.ammo/`, `logs/`,
  `public/data/`, `dist/` (`src/server/main.ts`, `ROOT` is the cwd). `PORT` comes from the process's environment,
  read before `.env`. A port other than 5173 writes under `logs/port-<N>/` and starts no leaders' read.
- **One thing is fixed in the code**: `src/api/client.ts API_BASE`. The `verify` skill's mock patches `fetch` for that
  host.
- **The heroes are named in the code**: `config.ts DEFAULTS.roles` and `on` are keyed First … Fifth.
- **The opening is played with no stage until 30** (S10-16b, F). So the sandbox's home has no `stage.json`.

Read first:
- `docs/arch/service.md`, `docs/arch/sync.md` and `docs/arch/work.md`;
- `.claude/skills/verify/SKILL.md` and `scripts/service/README.md`;
- `src/server/main.ts`, `src/api/client.ts` and `scripts/serve.mjs`;
- the sandbox's OpenAPI document (public documentation).

## Where this starts
- The top of `origin/rework`: name it.
- **In the `season` copy** (the `task` skill). Scratch is under `D:\Temp`.
- **Not beside a numbered task that changes `src/api/`, `src/server/` or `scripts/serve.mjs`.** If one is open, stop
  and say so in one line.

## The work
A. **The game's address comes from the environment.**
   - One variable (name it; `AMMO_API` if nothing speaks against it), read where the service reads `PORT` and its
     `.env`. Unset, the address is the live one and nothing differs.
   - Every request the service makes follows it: the actions, the boot's reads, and the standing polls.
   - List every other place that names the game's host (`scripts/`, the skills). The watch, the catalog's fetch and the
     season's scripts stay on the live address unless they are told; the `verify` mock follows the variable.
   - Shared code still reads no `import.meta.env`, and the tab still makes no request to the game.

B. **A home of its own**: `G:\alex\projects\artifactsmmo-sandbox`, made by this task after its landing.
   - The code of `rework`, and nothing shared with the live folder but that: its own `node_modules` (`npm ci`, never a
     link), its own `.env`, `.ammo/`, `logs/`, `dist/` and `public/data/`. No `stage.json`.
   - Port 5174. Its `.env` holds the sandbox's address and an empty `TOKEN=`.
   - Its service writes `logs/` as the live one does in its folder, so `npm run journal`, `npm run digest` and the
     outlook's tools read it there unchanged. Say how a home differs from a smoke test on a spare port.
   - No scheduled digest, no leaders' read, no board watch there.

C. **The account there**: `scripts/sandbox/account.mjs`, run in the home, with the home's token.
   - With no flag it shows: the server, the account, whether it is a member, its characters.
   - `--create` makes the five where the account has none. They take the live five's names if the server has them
     free; else one suffix for all, and the home's config gives each the role of its place in First … Fifth. Name what
     in the engine is keyed by a hero's name, and how the home answers it.
   - `--reset` is the sandbox's Reset Account. It asks for `--yes`, and it says what it will erase first.
   - It refuses the live address, whatever it is asked.
   - Paths and bodies come from the sandbox's OpenAPI document. Name each.

D. **The start: one double click.** `scripts\sandbox\start.cmd`, in the home.
   - It refuses, with one line each: the live address, port 5173, an empty token.
   - It creates the five when the account has none (never a reset), brings the home's catalog from the sandbox when
     its manifest differs, builds the page, and opens the service's console as `scripts\service\console.cmd` does,
     titled `ArtifactsMMO sandbox`.
   - **A fresh home plays by itself**: the planner on and the five on. Say what a fresh storage's switches are and how
     the start sets them.
   - A scheduled task `ArtifactsMMO sandbox` starts it at logon. Register it; if Windows refuses, give Alex the one
     command.

E. **The page says where it is.** On a server that is not the live one, the page's header and the tab's title carry
   `SANDBOX`, and the console's first line and the raw log's first line name the address.

F. **The update**: `scripts\sandbox\update.cmd` brings the home to `rework`'s top (fast-forward only; a refusal says
   why in one line) and says "restart the sandbox's console". It installs only when `package-lock.json` changed.

G. **The reference follows.**
   - `scripts/sandbox/README.md`: what Alex does on 01-04, how to reset and begin again, how to update, where the logs
     are, how to stop it for good (the task and the folder).
   - `docs/arch/service.md`: the address and a home.
   - `CLAUDE.md`: one line under the commands, if its budget holds (`npm run check -- check-docs`).

## Rules
- **Files this task may change:** `src/api/client.ts`, `src/server/main.ts`, `scripts/serve.mjs`, `src/ui/**` and
  `src/app.tsx` (E alone), `.claude/skills/verify/**`, `scripts/sandbox/**` (new), `scripts/service/**` (a parameter,
  if the console needs one), `docs/arch/service.md`, `CLAUDE.md`, `docs/tasks.md` and its report. Outside the
  repository: the new home, and its scheduled task.
- **Not touched:** the planner, the runner, `stage.json`, `public/data/` of the repository, the live folder but by
  `npm run land`. The live service is not started, stopped or restarted. No new dependency.
- **Requests:** the sandbox's OpenAPI document and one `GET /` there, both public. None to the live game. None with a
  token: there is none yet.
- **Restart needed:** no. The landing will say one is due, because `src/` changes; with the variable unset the live
  service does the same before and after it. Say so in the report.

## The proof
1. **Unset, nothing moves.** A boot on the mock before and after the change: the same requests, path by path.
2. **Set, everything follows.** A boot on the mock at the sandbox's address: every request goes there, none to the
   live host; the page says `SANDBOX`; the logs are the home's.
3. **The refusals of D and C**, each shown: the live address, port 5173, an empty token, `--reset` without `--yes`.
4. **The home stands.** Built, booted with `TOKEN=mock` on 5174 for two minutes beside the live service, then stopped.
   Its `.env` is left with the empty token. Nothing was written under the live folder.
5. **One `GET /` of the sandbox**: its version, its season, and its rate-limit headers.
6. **The gate:** the whole `npm run check`; a UI build into a temp directory; the fresh-context review of the change.
7. **One commit**, staged by path in the copy: `S10-17: a home on the sandbox`. It reaches the live folder by
   `npm run land`. The home is made from the landed commit.

## Report
Write `tasks/S10-17-a-home-on-the-sandbox.report.md`, at most 40 lines:
- **What Alex does on 01-04**, first, as three numbered lines he can follow without reading anything else;
- the variable, and every place that names the host, with what follows it;
- the home: its folder, port, what it shares and what it does not;
- the account's script: the paths it uses, and how the names are answered;
- the proofs, and what `GET /` said;
- what could not be tried without a token;
- the `Run:` line.

Add its row to `docs/tasks.md` as `| S10-17 | … |`.
