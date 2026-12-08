@echo off
cd /d "%~dp0"
echo Removing node_modules and caches...
if exist node_modules rmdir /s /q node_modules
if exist .angular rmdir /s /q .angular
if exist package-lock.json del /q package-lock.json
call npm cache verify
echo Reinstalling...
call npm install
if errorlevel 1 (
  echo Install failed. See "If it doesn't start" in README.md
  pause
  exit /b 1
)
echo Done. Now double-click start.bat
pause
