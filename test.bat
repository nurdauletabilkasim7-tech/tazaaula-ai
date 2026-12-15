@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js табылмады. Node.js 18 немесе одан жоғары нұсқасын орнатыңыз.
  pause
  exit /b 1
)
node --test
pause
