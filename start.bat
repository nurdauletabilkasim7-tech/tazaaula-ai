@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js табылмады. Node.js 18 немесе одан жоғары нұсқасын орнатыңыз.
  pause
  exit /b 1
)
echo TazaAula AI сервері іске қосылып жатыр...
start "TazaAula server" /D "%~dp0" cmd /k "node server.js"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4174"
echo Браузердегі бетті пайдаланыңыз. Серверді тоқтату үшін TazaAula server терезесін жабыңыз.
pause
