@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo  [윈도우 자동 실행 해제] 자동 시작 작업 삭제
echo ========================================================
echo.

set TASK_NAME=Portal_Links_AutoStart

schtasks /delete /tn "%TASK_NAME%" /f

if %errorlevel% equ 0 (
    echo.
    echo [성공] 윈도우 작업 스케줄러에서 '%TASK_NAME%' 작업이 삭제되었습니다.
) else (
    echo.
    echo [안내] 등록된 작업이 없거나 관리자 권한이 필요합니다.
)

echo.
pause
