@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "CigdemFit3D.exe" (
    start "" "CigdemFit3D.exe"
    exit /b 0
)
echo CigdemFit3D.exe bulunamadi, gelistirme sunucusu baslatiliyor...
start "" "http://localhost:5190"
call npm.cmd run dev
pause
