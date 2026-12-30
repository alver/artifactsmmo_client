@echo off
rem S10-17 (F): the sandbox's home to rework's top (scripts\sandbox\update.mjs, scripts\sandbox\README.md). One line, parsed whole
rem before it runs: the merge may rewrite this file, and cmd reads a batch file as it goes.
node "%~dp0update.mjs" & pause & exit /b
