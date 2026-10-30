@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo  [윈도우 자동 실행 등록] 부팅 시 서버 자동 시작
echo ========================================================
echo.

set TASK_NAME=Portal_Links_AutoStart
set SCRIPT_PATH=%~dp0start_server_mojuk.bat

schtasks /create /tn "%TASK_NAME%" /tr "\"%SCRIPT_PATH%\"" /sc onlogon /rl highest /f

if %errorlevel% equ 0 (
    echo.
    echo [성공] 윈도우 작업 스케줄러에 '%TASK_NAME%' 작업이 등록되었습니다!
    echo PC 재부팅 및 로그인 시 포털 서버가 백그라운드에서 자동 실행됩니다.
) else (
    echo.
    echo [실패] 관리자 권한으로 실행해 주세요. (우클릭 -> 관리자 권한으로 실행)
)

echo.
pause
