@echo off
echo Restarting bot...
taskkill /FI "WINDOWTITLE eq CalendlyDiscordBot*" /T /F >nul 2>&1
timeout /t 2 /nobreak >nul
cd /d "%~dp0"
start "CalendlyDiscordBot" "C:\Program Files\nodejs\node.exe" bot.js
echo Bot restarted.
timeout /t 2 >nul
