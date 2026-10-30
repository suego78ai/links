@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo  [links.mojuk.kr 디버그 모드] 콘솔 실시간 로그
echo  - 대표 도메인: https://links.mojuk.kr
echo  - 서버 IP 접속: http://211.105.65.17:2114
echo  - 로컬 접속: http://localhost:2114
echo ========================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command "$serverDir = if (Test-Path 'D:\SICho\links') { 'D:\SICho\links' } else { $PSScriptRoot }; Set-Location $serverDir; $candidates = @('C:\Program Files\nodejs', 'C:\Program Files (x86)\nodejs', 'C:\Users\PC\node-v20.18.0-win-x64', 'D:\SICho\node-v20.18.0-win-x64', (Join-Path $env:LOCALAPPDATA 'Programs\node')); foreach ($c in $candidates) { if (Test-Path $c) { $env:PATH = $c + ';' + $env:PATH; break } }; npm.cmd run dev"
pause
