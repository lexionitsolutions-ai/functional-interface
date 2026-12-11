@echo off
setlocal
title Zenith Functional Studio
cd /d "%~dp0functional-batch-web"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24, then run this launcher again.
  pause
  exit /b 1
)
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in functional-batch-web\.env first.
  notepad ".env"
  pause
  exit /b 1
)
call npm.cmd ci
if errorlevel 1 goto failed
call npm.cmd run build
if errorlevel 1 goto failed
echo Open http://127.0.0.1:5000 once the server is listening.
call npm.cmd start
pause
exit /b 0
:failed
echo Setup failed. See the error above.
pause
exit /b 1
