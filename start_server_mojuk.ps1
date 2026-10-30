[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# 서버 기본 경로 및 도메인 접속 정보 설정
$targetDir = "D:\SICho\links"
$scriptDir = if (Test-Path -LiteralPath $targetDir) { $targetDir } else { $PSScriptRoot }
Set-Location -LiteralPath $scriptDir

$domainName      = "links.mojuk.kr"
$serverIp        = "211.105.65.17"
$port            = 2114
$domainHttpsUrl  = "https://links.mojuk.kr"
$domainDirectUrl = "http://$($domainName):$($port)"
$serverIpUrl     = "http://$($serverIp):$($port)"
$localUrl        = "http://localhost:$($port)"

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " [mojuk.kr 도메인 서버] 부서 포틀릿 포털 시작 스크립트" -ForegroundColor Cyan
Write-Host " - 작업 디렉토리   : $scriptDir" -ForegroundColor Gray
Write-Host " - 대표 도메인 주소: $domainHttpsUrl" -ForegroundColor Green
Write-Host " - 도메인 직접 주소: $domainDirectUrl" -ForegroundColor Cyan
Write-Host " - 서버 IP 주소    : $serverIpUrl" -ForegroundColor Gray
Write-Host " - 로컬 접속 주소  : $localUrl" -ForegroundColor Gray
Write-Host "=========================================================" -ForegroundColor Cyan

# 1. 서버가 이미 실행 중인지 확인
$isAlive = $false
try {
    $resp = Invoke-WebRequest -Uri $localUrl -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    if ($resp.StatusCode -eq 200) {
        $isAlive = $true
    }
} catch {
    if (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue) {
        $isAlive = $true
    }
}

if ($isAlive) {
    Write-Host "[안내] 포털 서버가 이미 실행 중입니다 (Port $port)." -ForegroundColor Green
    Write-Host " - 도메인 주소: $domainHttpsUrl" -ForegroundColor Green
    Write-Host " - 직접 주소  : $domainDirectUrl" -ForegroundColor Cyan
    Start-Process $domainHttpsUrl
    Start-Sleep -Milliseconds 800
    exit 0
}

# 2. Node.js 실행 파일 경로 탐색
$nodeCandidates = @(
    "node",
    "C:\Program Files\nodejs\node.exe",
    "C:\Program Files (x86)\nodejs\node.exe",
    "C:\Users\PC\node-v20.18.0-win-x64\node.exe",
    "D:\SICho\node-v20.18.0-win-x64\node.exe",
    "$env:LOCALAPPDATA\Programs\node\node.exe"
)

$nodeExe = $null
foreach ($candidate in $nodeCandidates) {
    if ($candidate -eq "node") {
        $cmd = Get-Command node -ErrorAction SilentlyContinue
        if ($cmd) {
            $nodeExe = $cmd.Source
            break
        }
    } elseif (Test-Path -LiteralPath $candidate) {
        $nodeExe = $candidate
        break
    }
}

if (-not $nodeExe) {
    $nodeExe = "node"
}

# 환경 변수에 node 경로 추가 (하위 프로세스 지원)
$nodeDir = Split-Path -Parent $nodeExe
if ($nodeDir -and (Test-Path $nodeDir)) {
    $env:PATH = "$nodeDir;" + $env:PATH
}

# 3. Next.js 서버를 백그라운드에서 0.0.0.0:2114로 실행 (모든 도메인/IP 인입 허용)
$nextBin = Join-Path $scriptDir "node_modules\next\dist\bin\next"

if (Test-Path -LiteralPath $nextBin) {
    Start-Process -FilePath $nodeExe -ArgumentList "`"$nextBin`" dev -H 0.0.0.0 -p $port" -WorkingDirectory $scriptDir -WindowStyle Hidden
} else {
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory $scriptDir -WindowStyle Hidden
}

Write-Host "[진행] links.mojuk.kr 서버를 백그라운드에서 시작하는 중입니다..." -ForegroundColor Yellow

# 4. 서버 포트(2114) 및 HTTP 200 응답 대기 (최대 25초)
for ($i = 0; $i -lt 50; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $resp = Invoke-WebRequest -Uri $localUrl -TimeoutSec 1 -UseBasicParsing -ErrorAction SilentlyContinue
        if ($resp.StatusCode -eq 200) {
            break
        }
    } catch {
        if (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue) {
            Start-Sleep -Seconds 1
            break
        }
    }
}

Write-Host "[완료] links.mojuk.kr 포털 서버가 정상적으로 시작되었습니다!" -ForegroundColor Green
Write-Host " - 대표 도메인 접속: $domainHttpsUrl" -ForegroundColor Green
Write-Host " - 도메인 포트 접속: $domainDirectUrl" -ForegroundColor Cyan

# 5. 브라우저에서 도메인 주소 오픈
Start-Process $domainHttpsUrl
exit 0
