@echo off
setlocal
title ClinicRx
cd /d "%~dp0"
if not exist node_modules (
  echo Dependencies are not installed. Run install-windows.bat first.
  pause
  exit /b 1
)
call npm start
if errorlevel 1 (
  echo ClinicRx did not start. See README.md troubleshooting.
  pause
)
