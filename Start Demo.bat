@echo off
cd /d "%~dp0"
start "" "http://localhost:3000"
"C:\Program Files\nodejs\node.exe" server.js
pause
