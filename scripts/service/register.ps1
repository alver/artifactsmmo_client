# Task 081: registers (or replaces) the scheduled task "ArtifactsMMO service" for the current user, removes it, or shows
# its definition without registering it.
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1            # register / re-register
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1 -Remove    # remove it
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1 -Show      # print it, register nothing
# S10-17: -Sandbox, run in the sandbox's home (scripts/sandbox/README.md), the same for "ArtifactsMMO sandbox": cmd.exe runs the home's
# scripts\sandbox\start.cmd, 60 seconds after the logon.
# At this user's logon, 30 seconds after it: node.exe runs console.mjs, the service's console, in a visible window
# (Interactive, not elevated), the working directory the project root, node.exe's full path resolved now - so
# re-register after node moves. No execution time limit; a second instance is not started while one runs; starts and
# keeps running on battery; not stopped at idle; normal priority (a task's default, 7, is below normal).
param([switch]$Remove, [switch]$Show, [switch]$Sandbox)
$ErrorActionPreference = 'Stop'
$Name = if ($Sandbox) { 'ArtifactsMMO sandbox' } else { 'ArtifactsMMO service' }

if ($Remove) {
  Unregister-ScheduledTask -TaskName $Name -Confirm:$false
  "removed: $Name"
  return
}

$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$user = [Security.Principal.WindowsIdentity]::GetCurrent().Name

$action = if ($Sandbox) {
  New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\cmd.exe" -Argument "/c `"$root\scripts\sandbox\start.cmd`"" -WorkingDirectory $root
} else { New-ScheduledTaskAction -Execute $node -Argument "`"$PSScriptRoot\console.mjs`"" -WorkingDirectory $root }
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$trigger.Delay = if ($Sandbox) { 'PT60S' } else { 'PT30S' }
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -DontStopOnIdleEnd `
  -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -Priority 5
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$description = 'Task 081: the ArtifactsMMO service in its console (scripts/service/console.mjs) at logon: Ctrl+C stops ' +
  'it, Enter starts it again, Q closes the window. Re-register with scripts/service/register.ps1.'
if ($Sandbox) { $description = 'S10-17: the ArtifactsMMO sandbox home at logon (scripts/sandbox/start.cmd, then its console). ' +
  'Re-register with scripts/service/register.ps1 -Sandbox in the home.' }
$task = New-ScheduledTask -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description $description

if (-not $Show) {
  try {
    Register-ScheduledTask -TaskName $Name -InputObject $task -Force | Out-Null
  } catch {
    $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
      [Security.Principal.WindowsBuiltInRole]::Administrator)
    if ($admin) { throw }
    "Windows refused the task ($($_.Exception.Message.Trim())): register it from an elevated PowerShell - the task still runs not elevated."
    exit 1
  }
  $task = Get-ScheduledTask -TaskName $Name
  "registered: $Name"
} else { "not registered: $Name (-Show)" }
$a = $task.Actions[0]; $t = $task.Triggers[0]; $s = $task.Settings; $p = $task.Principal
"  trigger:    at logon of $($t.UserId), delay $($t.Delay)"
"  action:     $($a.Execute) $($a.Arguments)"
"  directory:  $($a.WorkingDirectory)"
"  run as:     $($p.UserId), $($p.LogonType), $($p.RunLevel)"
"  time limit: $($s.ExecutionTimeLimit) (PT0S: none)"
"  instances:  $($s.MultipleInstances); on battery: start $(-not $s.DisallowStartIfOnBatteries), stop $($s.StopIfGoingOnBatteries); stop at idle end: $($s.IdleSettings.StopOnIdleEnd); priority $($s.Priority)"
