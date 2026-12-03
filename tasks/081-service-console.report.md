# 081 — The service's console: report

From `26752ca` (080: first the level), the top of `origin/rework`. **Restart needed: no** (`src/` untouched).

## Summary
- A. `scripts/service/console.mjs`: the title `ArtifactsMMO service`, the project root, Ctrl+C ignored by itself; a loop of
  `vite build` then `scripts/serve.mjs` (node children, output in the window), then one line (`the service stopped`,
  `a service already runs on port N` for exit 3, `the build failed`) and the prompt: Enter starts again, Q closes.
  `console.cmd` (double click) opens it with `start`, node alone in its window: no "Terminate batch job (Y/N)?".
- B. `scripts/service/register.ps1` (`-Remove`, `-Show`); a refusal while not elevated is one line, exit 1.
- The proof, a scratch copy (`D:\Temp\ammo-081`, a real `node_modules` copy), port 5199, the zero-call mock, stdio piped:
  boot, page 200; the supervisor's tree killed → the prompt; Enter → a second boot line, page 200; the port held → the
  busy line once and the prompt, no second start in 8 s; a broken `main.tsx` → vite's error stays, `the build failed`,
  the prompt; Q → exit 0, none of its 5 node pids left, the port free. Not exercised: Ctrl+C, the title (no console).
- `-Show`: at logon of `DESKTOP-01F7OS5\Alver`, delay PT30S; `C:\nodejs\v24.14.0\node.exe "G:\alex\projects\artifactsmmo\scripts\service\console.mjs"`
  in `G:\alex\projects\artifactsmmo`; Interactive, Limited; time limit PT0S; IgnoreNew; battery start/keep; idle no.
- The gate: `npm run typecheck` clean; `npm run check -- check-docs` ok (its NOTE: `docs/parked.md`, the planning chat's).

## Decisions for Alex
- Priority 5 (normal), not the scheduler's 7 (below normal, inherited by the whole tree). Each Enter rebuilds.
- The action is `node.exe` itself, not `console.cmd`: the task stays Running while the window is open, so a second
  `schtasks /Run` starts nothing; node's path is fixed at registration — re-register after a node upgrade.

## How Alex verifies
- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1` (elevated if Windows refuses).
- At the next restart: Ctrl+C in the old console, then `console.cmd` by a double click or `schtasks /Run /TN "ArtifactsMMO service"`;
  in it Ctrl+C, then Enter (a second `[server] prod` line). After the next logon the window is there by itself.

## Files
`scripts/service/console.mjs`, `console.cmd`, `register.ps1`, `README.md`; `docs/arch/service.md`; `CLAUDE.md`; `docs/tasks.md`.
