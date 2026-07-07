@echo off
cd /d "%~dp0"
start "CalendlyDiscordBot" "C:\Program Files\nodejs\node.exe" bot.js
echo Bot started in a new window titled "CalendlyDiscordBot".
timeout /t 2 >nul
