@echo off
rem Start Chen Lou Studio (Windows). Keep this window open while editing.
cd /d "%~dp0"
where node >nul 2>nul || (echo Chen Lou Studio needs Node.js 20 or newer: https://nodejs.org & start https://nodejs.org/en/download & pause & exit /b 1)
where git >nul 2>nul || (echo Chen Lou Studio needs Git: https://git-scm.com & start https://git-scm.com/download/win & pause & exit /b 1)
:run
rem Checks the Node.js version and whether the installed parts match this computer and package-lock.json.
node scripts\preflight.cjs
set PF=%errorlevel%
if "%PF%"=="2" (pause & exit /b 1)
if "%PF%"=="10" (
  echo Installing what Chen Lou Studio needs ^(needs the internet, about a minute^)...
  call npm install --omit=dev --no-audit --no-fund || (echo The installation did not finish. Check the internet connection and start again. & pause & exit /b 1)
  node scripts\preflight.cjs --stamp
)
node server\index.js
rem 75 = Chen Lou Studio was updated: check the parts again and restart without opening another tab.
if %errorlevel%==75 (
  set SITE_STUDIO_NO_OPEN=1
  goto run
)
pause
