@echo off
chcp 65001 >nul
title Department Portlet Portal (디버그 모드)

cd /d "%~dp0"
set NODE_PATH=C:\Users\PC\node-v20.18.0-win-x64
set PATH=%NODE_PATH%;%PATH%

echo ========================================================
echo   [부서 포틀릿 포털] 디버그 모드로 웹 서버를 실행합니다.
echo   - 로컬 접속 주소:   http://localhost:2114
echo   - 도메인 접속 주소: https://links.mojuk.kr (또는 http://links.mojuk.kr)
echo ========================================================
echo.

npm run dev
echo.
echo 서버가 종료되었습니다.
pause
