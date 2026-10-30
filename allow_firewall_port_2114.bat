@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo  [윈도우 방화벽 설정] 포트 2114 인바운드 허용 등록
echo ========================================================
echo.

net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [경고] 관리자 권한이 필요합니다.
    echo 이 파일을 우클릭하여 '관리자 권한으로 실행'해 주세요.
    echo.
    pause
    exit /b 1
)

echo 기존 규칙 확인 및 등록 중...
netsh advfirewall firewall delete rule name="Portal_Port_2114" >nul 2>&1
netsh advfirewall firewall add rule name="Portal_Port_2114" dir=in action=allow protocol=TCP localport=2114

echo.
echo [성공] 포트 2114 방화벽 허용 규칙이 등록되었습니다!
echo 외부 및 로컬에서 http://211.105.65.17:2114 로 접속할 수 있습니다.
echo.
pause
