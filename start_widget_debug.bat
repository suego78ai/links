@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo [위젯 디버그 모드 실행 중...]
"%~dp0.venv\Scripts\python.exe" "%~dp0widget_launcher.py"
echo.
echo [위젯이 종료되었습니다.]
pause
