# Task 058: registers (or replaces) the scheduled task "ArtifactsMMO digest" for the current user, or removes it.
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\digest\register.ps1            # register / re-register
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\digest\register.ps1 -Remove    # remove it
# Every hour at minute 5 UTC from the next one (given as local time with its offset); run as soon as possible after a
# missed start; starts and keeps running on battery; stopped after 5 minutes; a second instance is not started while one
# runs. Runs as the logged-on user (Interactive: only while that user is logged on), not elevated. The action is
# wscript.exe running run.vbs (no window), the working directory the project root, node.exe's full path resolved now -
# so re-register after node moves (a new node version in another folder).
param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$Name = 'ArtifactsMMO digest'

if ($Remove) {
  Unregister-ScheduledTask -TaskName $Name -Confirm:$false
  "removed: $Name"
  return
}

$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$vbs = Join-Path $PSScriptRoot 'run.vbs'
$node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$wscript = Join-Path $env:SystemRoot 'System32\wscript.exe'
$utc = [DateTime]::UtcNow
$at = $utc.Date.AddHours($utc.Hour).AddMinutes(5)
if ($at -le $utc) { $at = $at.AddHours(1) }
$at = $at.ToLocalTime()   # the next hh:05 UTC, local

$action = New-ScheduledTaskAction -Execute $wscript -Argument "//B //NoLogo `"$vbs`" `"$node`"" -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -Once -At $at -RepetitionInterval (New-TimeSpan -Hours 1)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) `
  -LogonType Interactive -RunLevel Limited
$description = 'Task 058: the digest of the ArtifactsMMO journal, every hour (scripts/digest.mts; files under ' +
  'logs/digest/). No request to anything. Re-register with scripts/digest/register.ps1.'
Register-ScheduledTask -TaskName $Name -Description $description -Action $action -Trigger $trigger `
  -Settings $settings -Principal $principal -Force | Out-Null

$t = Get-ScheduledTask -TaskName $Name
"registered: $Name"
"  action:    $($t.Actions[0].Execute) $($t.Actions[0].Arguments)"
"  directory: $($t.Actions[0].WorkingDirectory)"
"  first run: $($t.Triggers[0].StartBoundary) (local; $($at.ToUniversalTime().ToString('yyyy-MM-dd HH:mm')) UTC), every $($t.Triggers[0].Repetition.Interval)"
