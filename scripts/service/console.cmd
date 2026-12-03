@echo off
rem Task 081: the service's console by a double click (scripts\service\README.md). `start` opens a window of its own
rem with node alone in it: no cmd.exe there to ask "Terminate batch job (Y/N)?" after a Ctrl+C.
start "ArtifactsMMO service" node "%~dp0console.mjs"
