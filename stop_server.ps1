[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host " [부서 포틀릿 포털] 서버를 종료합니다..." -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Yellow

# 포트 2114 점유 프로세스 확인 및 종료
$pids = Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($pids) {
    foreach ($p in $pids) {
        try {
            Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
        } catch {}
    }
}

Start-Sleep -Milliseconds 500
$remaining = Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue

if (-not $remaining) {
    Write-Host ""
    Write-Host " [안내] 포털 웹 서버(Port 2114)가 성공적으로 종료되었습니다." -ForegroundColor Green
    Write-Host " - 로컬 주소 [http://localhost:2114]: 정지됨" -ForegroundColor Gray
    Write-Host " - 도메인 주소 [https://links.mojuk.kr]: 정지됨" -ForegroundColor Gray
    Write-Host "=========================================================" -ForegroundColor Green
} else {
    Write-Host "[경고] 일부 프로세스를 종료하지 못했습니다." -ForegroundColor Red
}

Start-Sleep -Seconds 1
exit 0
