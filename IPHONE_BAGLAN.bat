@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Cigdem Fit 3D - iPhone Wi-Fi Esleme Baslatiliyor...
node tools\serveIphoneLan.mjs
if errorlevel 1 (
  echo.
  echo Hata olustu. Lutfen Node.js kurulu oldugundan ve 'dist' klasorunun derlendiginden emin olun.
  pause
)
