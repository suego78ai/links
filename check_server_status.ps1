[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$port = 2114
$serverIp = "211.105.65.13"
$localUrl = "http://localhost:$port/links"
$ipUrl = "http://${serverIp}:$port/links"
$domainUrl = "https://links.mojuk.kr"

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " [서버 상태 및 502 에러 진단 도구] (Port: $port)" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Node.js 설치 및 실행 여부 확인
Write-Host "[1] Node.js 환경 점검..." -ForegroundColor Yellow
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
    $nodeVer = node -v
    Write-Host "  ✅ Node.js 정상 설치됨: $nodeVer ($($nodeCmd.Source))" -ForegroundColor Green
} else {
    Write-Host "  ❌ Node.js를 찾을 수 없습니다! Node.js가 설치되어 있는지 확인하세요." -ForegroundColor Red
}

# 2. node_modules 존재 여부 확인
Write-Host ""
Write-Host "[2] 프로젝트 의존성(node_modules) 점검..." -ForegroundColor Yellow
$scriptDir = if (Test-Path "D:\SICho\links") { "D:\SICho\links" } else { $PSScriptRoot }
$nodeModulesDir = Join-Path $scriptDir "node_modules"
if (Test-Path $nodeModulesDir) {
    Write-Host "  ✅ node_modules 폴더가 존재합니다." -ForegroundColor Green
} else {
    Write-Host "  ❌ node_modules 폴더가 없습니다! setup_server.bat 또는 npm install 을 먼저 실행하세요." -ForegroundColor Red
}

# 3. 포트 2114 프로세스 점유 확인
Write-Host ""
Write-Host "[3] 포트 $port 리스닝 상태 점검..." -ForegroundColor Yellow
$connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if ($connections) {
    $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
    Write-Host "  ✅ 포트 $port 가 정상적으로 열려 있습니다! (PID: $($pids -join ', '))" -ForegroundColor Green
    foreach ($p in $pids) {
        $proc = Get-Process -Id $p -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "     -> 프로세스 이름: $($proc.ProcessName)" -ForegroundColor Cyan
        }
    }
} else {
    Write-Host "  ❌ 포트 $port 에 실행 중인 서버 프로세스가 없습니다!" -ForegroundColor Red
    Write-Host "     -> [502 Bad Gateway 주원인] 웹서버(Next.js)가 실행되지 않은 상태입니다." -ForegroundColor Yellow
    Write-Host "     -> 해결: start_server_mojuk.bat 또는 start_server_mojuk_debug.bat 을 실행하세요." -ForegroundColor Cyan
}

# 4. HTTP 내부 응답 테스트
Write-Host ""
Write-Host "[4] 내부 HTTP 응답 테스트 ($localUrl)..." -ForegroundColor Yellow
try {
    $res = Invoke-WebRequest -Uri $localUrl -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    if ($res.StatusCode -eq 200) {
        Write-Host "  ✅ 로컬 HTTP 응답 성공 (상태코드: 200 OK)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ 응답 상태코드: $($res.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ❌ 로컬 웹서버 접속 실패: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. 윈도우 방화벽 규칙 확인
Write-Host ""
Write-Host "[5] 윈도우 방화벽 인바운드 규칙 점검..." -ForegroundColor Yellow
$fw = netsh advfirewall firewall show rule name="Portal_Port_2114" 2>$null
if ($fw -match "Portal_Port_2114") {
    Write-Host "  ✅ 윈도우 방화벽에 Portal_Port_2114 허용 규칙이 등록되어 있습니다." -ForegroundColor Green
} else {
    Write-Host "  ⚠️ 윈도우 방화벽 규칙(Portal_Port_2114)이 없습니다." -ForegroundColor Yellow
    Write-Host "     -> 해결: allow_firewall_port_2114.bat 을 우클릭하여 '관리자 권한으로 실행'하세요." -ForegroundColor Cyan
}

Write-Host ""
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " 💡 502 Bad Gateway 해결 가이드 요약" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "1. 서버 프로세스가 꺼져 있는 경우:" -ForegroundColor White
Write-Host "   -> D:\SICho\links 에서 start_server_mojuk_debug.bat 실행하여 오류 확인 및 구동" -ForegroundColor Gray
Write-Host "2. 패키지가 설치되지 않은 경우:" -ForegroundColor White
Write-Host "   -> D:\SICho\links 에서 setup_server.bat 실행 (npm install 수행)" -ForegroundColor Gray
Write-Host "3. 리버스 프록시(Nginx/Cloudflare) 설정 점검:" -ForegroundColor White
Write-Host "   -> 프록시가 포트 2114(http://127.0.0.1:2114 또는 http://$serverIp:2114)로 올바르게 전달 중인지 확인" -ForegroundColor Gray
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host ""
pause
