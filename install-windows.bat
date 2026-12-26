@echo off
setlocal
title ClinicRx - Windows Setup
cd /d "%~dp0"
echo.
echo  ClinicRx Windows setup
echo  ----------------------
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 18 LTS or newer from https://nodejs.org/
  echo Then close and reopen this window and run install-windows.bat again.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js with npm included.
  pause
  exit /b 1
)
echo.
node --version
npm --version
echo.
if not exist package.json (
  echo package.json not found. Extract the complete ZIP before running this script.
  pause
  exit /b 1
)
echo Installing project dependencies. This may take several minutes...
call npm install
if errorlevel 1 (
  echo.
  echo Installation failed. Read the error above and the Windows troubleshooting section in README.md.
  pause
  exit /b 1
)
echo.
echo Setup complete. Run start-windows.bat to open ClinicRx.
pause
