@echo off
rem Start Site Studio (Windows). Keep this window open while editing.
cd /d "%~dp0"
where node >nul 2>nul || (echo Site Studio needs Node.js: https://nodejs.org & start https://nodejs.org/en/download & pause & exit /b 1)
where git >nul 2>nul || (echo Site Studio needs Git: https://git-scm.com & start https://git-scm.com/download/win & pause & exit /b 1)
if not exist node_modules call npm install --omit=dev --no-audit --no-fund
:run
node server\index.js
rem 75 = Site Studio updated itself: install any new parts and start again.
if %errorlevel%==75 (
  set SITE_STUDIO_NO_OPEN=1
  call npm install --omit=dev --no-audit --no-fund
  goto run
)
pause
