@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
node scripts\check-node.js
if errorlevel 1 (
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing packages - this can take a few minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo Install failed. Run reset.bat, or see "If it doesn't start" in README.md
    pause
    exit /b 1
  )
)
call npm start
pause
