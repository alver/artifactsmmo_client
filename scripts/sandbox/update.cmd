@echo off
rem S10-17 (F): the sandbox's home to rework's top, a fast-forward only (scripts\sandbox\README.md). The home's catalog (the
rem sandbox's, in public\data) goes back to rework's first: the next start brings the sandbox's again. npm ci runs only when
rem package-lock.json changed. A refusal is one line; the window stays until a key.
setlocal
cd /d "%~dp0..\.."
git fetch -q origin rework || (echo refused: git fetch origin rework failed & goto end)
git checkout -q -- public/data
git diff --quiet HEAD || (echo refused: the home has changes of its own - git status shows them & goto end)
git merge-base --is-ancestor HEAD origin/rework || (echo refused: the home holds commits rework does not - not a fast-forward & goto end)
git diff --quiet HEAD origin/rework -- package-lock.json
set LOCK=%errorlevel%
git merge -q --ff-only origin/rework || (echo refused: git merge --ff-only failed & goto end)
if not %LOCK%==0 (call npm ci || (echo refused: npm ci failed & goto end))
for /f %%c in ('git rev-parse --short HEAD') do echo the home is at rework's %%c: restart the sandbox's console ^(Ctrl+C, then Enter^)
:end
pause
