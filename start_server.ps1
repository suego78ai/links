[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $scriptDir

$localUrl = "http://localhost:2114"
$domainUrl = "https://links.mojuk.kr"

# 1. 서버가 이미 실행 중인지 확인
$isAlive = $false
try {
    $resp = Invoke-WebRequest -Uri $localUrl -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    if ($resp.StatusCode -eq 200) {
        $isAlive = $true
    }
} catch {
    if (Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue) {
        $isAlive = $true
    }
}

if ($isAlive) {
    Write-Host "[안내] 부서 포틀릿 포털 서버가 이미 실행 중입니다." -ForegroundColor Green
    Write-Host " - 로컬 주소: $localUrl" -ForegroundColor Cyan
    Write-Host " - 도메인 주소: $domainUrl" -ForegroundColor Cyan
    Start-Process $localUrl
    Start-Sleep -Milliseconds 800
    exit 0
}

# 2. Next.js 개발 서버를 백그라운드에서 0.0.0.0:2114로 실행
$nodeExe = "C:\Users\PC\node-v20.18.0-win-x64\node.exe"
$nextBin = Join-Path $scriptDir "node_modules\next\dist\bin\next"

Start-Process -FilePath $nodeExe -ArgumentList "`"$nextBin`" dev -H 0.0.0.0 -p 2114" -WorkingDirectory $scriptDir -WindowStyle Hidden

# 3. 서버 포트(2114) 및 HTTP 200 응답 대기 (최대 20초)
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $resp = Invoke-WebRequest -Uri $localUrl -TimeoutSec 1 -UseBasicParsing -ErrorAction SilentlyContinue
        if ($resp.StatusCode -eq 200) {
            break
        }
    } catch {
        if (Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue) {
            Start-Sleep -Seconds 1
            break
        }
    }
}

# 4. 브라우저에서 포털 오픈
Start-Process $localUrl
exit 0
