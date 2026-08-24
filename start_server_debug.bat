@echo off
chcp 65001 >nul
title Department Portlet Portal (디버그 모드)

cd /d "%~dp0"
set NODE_PATH=C:\Users\PC\node-v20.18.0-win-x64
set PATH=%NODE_PATH%;%PATH%

echo ========================================================
echo   [부서 포틀릿 포털] 디버그 모드로 서버를 실행합니다.
echo   오류가 발생하면 창이 닫히지 않고 오류 내용이 출력됩니다.
echo ========================================================
echo.

npm run dev
echo.
echo 서버가 종료되었습니다.
pause
