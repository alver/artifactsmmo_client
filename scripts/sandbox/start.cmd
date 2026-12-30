@echo off
rem S10-17 (D): the sandbox home's start by a double click, or by the scheduled task "ArtifactsMMO sandbox" at logon
rem (scripts\sandbox\README.md). start.mjs refuses or prepares; a refusal or a failure keeps this window, with its line. Then the
rem service's console opens in a window of its own, as scripts\service\console.cmd does, titled "ArtifactsMMO sandbox".
cd /d "%~dp0..\.."
node scripts\sandbox\start.mjs || (pause & exit /b 1)
start "ArtifactsMMO sandbox" node scripts\service\console.mjs
