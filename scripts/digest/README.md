# The digest's schedule (task 058)

The digest (`docs/digest.md`) runs every hour, whether or not the service is up. Nothing here reaches the network.

| File | What it is |
|---|---|
| `run.vbs` | The scheduled task's wrapper: starts `node --import tsx scripts/digest.mts` with its console hidden (no window) and waits for it |
| `register.ps1` | Registers, re-registers or removes (`-Remove`) the scheduled task |

## The task
`ArtifactsMMO digest`, for the current user: every hour at minute 5 UTC from the next one, indefinitely; run as soon as
possible after a missed start; starts and keeps running on battery; stopped after 5 minutes; a second instance is not
started while one runs. Its action: `C:\WINDOWS\System32\wscript.exe //B //NoLogo "<project>\scripts\digest\run.vbs"
"<node.exe>"`, working directory the project root, node.exe's full path resolved at registration. It runs only while
the user is logged on (Interactive, not elevated; a sleeping PC catches up on wake). The exit code (0, or 1 when the run
failed: its line in `logs/digest/runs.jsonl` says why) is the task's last result.

Register (again after node moves to another folder) or remove, from the project root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\digest\register.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\digest\register.ps1 -Remove
```

Look at it, run it now, see its last result:

```powershell
schtasks /Query /TN "ArtifactsMMO digest" /V /FO LIST
schtasks /Run /TN "ArtifactsMMO digest"
```

`run.vbs` is VBScript, as the board watch's (`scripts/board/README.md`): if Windows ever drops it, the action can be
`conhost.exe --headless "<node.exe>" --import tsx "<project>\scripts\digest.mts"`.
