@echo off
cd /d "%~dp0"
echo Branch:
git branch --show-current
echo Changed files:
git status --short
set "msg="
set /p "msg=Commit message (leave empty to cancel): "
if not defined msg goto end
git add .
git commit -m "%msg%"
if errorlevel 1 goto end
git push -u origin HEAD
:end
pause
