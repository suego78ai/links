[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$serverDir = if (Test-Path -LiteralPath "D:\SICho\links") { "D:\SICho\links" } else { $PSScriptRoot }
Set-Location -LiteralPath $serverDir

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " [서버 초기화 및 배포 설정] 211.105.65.17 (D:\SICho\links)" -ForegroundColor Cyan
Write-Host " - 작업 경로: $serverDir" -ForegroundColor Gray
Write-Host " - 도메인   : https://links.mojuk.kr" -ForegroundColor Green
Write-Host " - 포트     : 2114" -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Cyan

# 1. Node.js 확인
Write-Host ""
Write-Host "[1/4] Node.js 및 npm 환경 확인 중..." -ForegroundColor Cyan

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue

if (-not $nodeCmd) {
    # 수동 탐색
    $nodeCandidates = @(
        "C:\Program Files\nodejs",
        "C:\Program Files (x86)\nodejs",
        "C:\Users\PC\node-v20.18.0-win-x64",
        "D:\SICho\node-v20.18.0-win-x64"
    )
    foreach ($cand in $nodeCandidates) {
        if (Test-Path $cand) {
            $env:PATH = "$cand;" + $env:PATH
            break
        }
    }
}

$nodeVersion = node -v 2>$null
if ($nodeVersion) {
    Write-Host " - Node.js 버전: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "[경고] Node.js를 찾을 수 없습니다. Node.js (v18 또는 v20 이상)를 먼저 설치해 주세요." -ForegroundColor Red
}

# 2. 패키지 의존성 설치
Write-Host ""
Write-Host "[2/4] 프로젝트 의존성 패키지 설치 (npm install)..." -ForegroundColor Cyan
try {
    npm install --no-audit --prefer-offline
    Write-Host "[완료] npm install 완료" -ForegroundColor Green
} catch {
    Write-Host "[경고] npm install 중 일부 알림이 발생했습니다. 계속 진행합니다." -ForegroundColor Yellow
}

# 3. 윈도우 방화벽 2114 포트 인바운드 규칙 추가
Write-Host ""
Write-Host "[3/4] 윈도우 방화벽 인바운드 2114 포트 개방 설정..." -ForegroundColor Cyan

$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if ($isAdmin) {
    try {
        netsh advfirewall firewall delete rule name="Portal_Port_2114" 2>$null | Out-Null
        netsh advfirewall firewall add rule name="Portal_Port_2114" dir=in action=allow protocol=TCP localport=2114 | Out-Null
        Write-Host "[완료] 윈도우 방화벽에 포트 2114 인바운드 허용 규칙이 정상 등록되었습니다." -ForegroundColor Green
    } catch {
        Write-Host "[경고] 방화벽 등록 중 오류가 발생했습니다: $_" -ForegroundColor Yellow
    }
} else {
    Write-Host "[안내] 관리자 권한이 필요합니다. 별도로 allow_firewall_port_2114.bat 을 우클릭하여 '관리자 권한으로 실행'해 주세요." -ForegroundColor Yellow
}

# 4. 서버 시작 안내
Write-Host ""
Write-Host "[4/4] 서버 구동 준비 완료!" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Green
Write-Host " - 대표 도메인 주소: https://links.mojuk.kr" -ForegroundColor Green
Write-Host " - 서버 직접 접속  : http://211.105.65.17:2114" -ForegroundColor Cyan
Write-Host " - 로컬 테스트 주소: http://localhost:2114" -ForegroundColor Gray
Write-Host "=========================================================" -ForegroundColor Green
Write-Host ""

$startNow = Read-Host "지금 바로 포털 서버를 백그라운드로 시작하시겠습니까? (y/n, 기본값: y)"
if ($startNow -ne "n" -and $startNow -ne "N") {
    & "$PSScriptRoot\start_server_mojuk.ps1"
}

pause
