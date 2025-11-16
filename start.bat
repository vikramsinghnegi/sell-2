@echo off
echo Killing any existing node processes...
taskkill /IM node.exe /F /T 2>nul
timeout /t 2 /nobreak
echo.
echo Starting backend...
npm start
pause
