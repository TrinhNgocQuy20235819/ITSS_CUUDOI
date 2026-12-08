@echo off
chcp 65001 >nul
echo ========================================================
echo   HUST Lunch Express - Fullstack Server (Node + SQLite)
echo ========================================================
echo.
echo Dang khoi dong server tai http://localhost:3000 ...
start "" "http://localhost:3000"
node "%~dp0server.js"
pause
