# The service's console (task 081)

One window that runs the service and stays: what `npm start` runs (the build, then `scripts/serve.mjs`), in the project
root, its output in the window. Ctrl+C stops the service (the supervisor and its child); then Enter starts it again (a
new build) and Q closes the window. A service already on the port is one line and the prompt; a failed build leaves its
output and the prompt. Nothing here reaches the network.

| File | What it is |
|---|---|
| `console.mjs` | The console: the build and the supervisor in a loop, the prompt between; it ignores Ctrl+C itself |
| `console.cmd` | A double click opens the console: `start` gives node a window of its own titled `ArtifactsMMO service` (no cmd.exe in it, so no "Terminate batch job (Y/N)?") |
| `register.ps1` | Registers, re-registers, removes (`-Remove`) or shows (`-Show`) the scheduled task; `-Sandbox`, in the sandbox's home, its task `ArtifactsMMO sandbox` (`scripts/sandbox/README.md`) |
| `stack.mjs` | Task 126: where a hung service stands — attaches to it by `--pid` (or the one on `PORT`), pauses it eight times and writes the JavaScript stacks with their source lines and the top frames' locals, then "the loop:" (the innermost function every sample holds), into `logs/hang/<stamp>.txt`; copies `.ammo`'s files (not the `-shm`) into `.ammo/hang/<stamp>/`, the last three kept. `serve.mjs` runs it on a hang; by hand: `node scripts/service/stack.mjs` |

## The task
`ArtifactsMMO service`, for the current user: at that user's logon, 30 seconds after it. Its action:
`"<node.exe>" "<project>\scripts\service\console.mjs"`, working directory the project root, node.exe's full path
resolved at registration; the console's window is visible (Interactive, not elevated). No execution time limit; a
second instance is not started while one runs; starts and keeps running on battery; not stopped at idle; priority 5
(normal: a task's default is below normal). The task runs as long as the window is open.

Register (again after node moves to another folder), remove, or print the definition without registering, from the
project root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1 -Remove
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1 -Show
```

If Windows refuses the logon trigger from a shell that is not elevated, the script says so: register from an elevated
PowerShell (the task still runs not elevated).

Look at it, run it now (while it runs, a second run starts nothing):

```powershell
schtasks /Query /TN "ArtifactsMMO service" /V /FO LIST
schtasks /Run /TN "ArtifactsMMO service"
```
