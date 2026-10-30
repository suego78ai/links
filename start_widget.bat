@echo off
chcp 65001 >nul
cd /d "%~dp0"

if "%~1"=="" (
    start "" "%~dp0.venv\Scripts\pythonw.exe" "%~dp0widget_launcher.py"
) else (
    start "" "%~dp0.venv\Scripts\pythonw.exe" "%~dp0widget_launcher.py" %*
)
exit
