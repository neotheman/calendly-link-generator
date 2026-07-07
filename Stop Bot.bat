@echo off
echo Stopping bot...
taskkill /FI "WINDOWTITLE eq CalendlyDiscordBot*" /T /F
if %ERRORLEVEL%==0 (
  echo Bot stopped.
) else (
  echo No running bot found.
)
timeout /t 2 >nul
