[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$serverIp = "211.105.65.17"
$port = 2114
$serverUrl = "http://$($serverIp):$($port)/links"
$localUrl  = "http://localhost:$($port)/links"
$domainUrl = "https://links.mojuk.kr"

Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host " [SICho 서버] 부서 포틀릿 포털 서버를 종료합니다..." -ForegroundColor Yellow
Write-Host " - 대상 포트: $port" -ForegroundColor Gray
Write-Host "=========================================================" -ForegroundColor Yellow

# 포트 2114 점유 프로세스 확인 및 종료
$pids = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($pids) {
    foreach ($p in $pids) {
        try {
            Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
        } catch {}
    }
}

Start-Sleep -Milliseconds 600
$remaining = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if (-not $remaining) {
    Write-Host ""
    Write-Host " [안내] SICho 서버(Port $port)가 성공적으로 종료되었습니다." -ForegroundColor Green
    Write-Host " - 서버 접속 주소 [$serverUrl]: 정지됨" -ForegroundColor Gray
    Write-Host " - 로컬 접속 주소 [$localUrl]: 정지됨" -ForegroundColor Gray
    Write-Host " - 도메인 주소  [$domainUrl]: 정지됨" -ForegroundColor Gray
    Write-Host "=========================================================" -ForegroundColor Green
} else {
    Write-Host "[경고] 일부 프로세스를 종료하지 못했습니다. PID: $($remaining.OwningProcess)" -ForegroundColor Red
}

Start-Sleep -Seconds 1
exit 0
