[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$serverIp = "211.105.65.17"
$remotePath = "\\$serverIp\d$\SICho\links"
$localDir = $PSScriptRoot

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host " [배포 도구] $serverIp 서버 원클릭 배포 관리자" -ForegroundColor Cyan
Write-Host " - 로컬 소스 경로: $localDir" -ForegroundColor Gray
Write-Host " - 원격 대상 경로: $remotePath (D:\SICho\links)" -ForegroundColor Gray
Write-Host " - 배포 도메인   : https://links.mojuk.kr" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "배포 방식을 선택해 주세요:" -ForegroundColor Yellow
Write-Host " [1] 네트워크 공유(SMB/Robocopy)로 서버에 직접 동기화 (추천)"
Write-Host " [2] 배포용 압축 파일(deploy_package.zip) 생성 (수동 복사용)"
Write-Host " [3] SCP (SSH) 전송"
Write-Host " [Q] 취소 및 종료"
Write-Host ""

$choice = Read-Host "선택 번호 입력 (기본값: 1)"
if (-not $choice) { $choice = "1" }

if ($choice -eq "Q" -or $choice -eq "q") {
    Write-Host "배포를 취소했습니다." -ForegroundColor Gray
    exit 0
}

# 1. 네트워크 공유(SMB) 직접 복사
if ($choice -eq "1") {
    Write-Host ""
    Write-Host "[1/3] 원격 서버 ($serverIp) 연결 확인 중..." -ForegroundColor Cyan
    
    $ping = Test-Connection -ComputerName $serverIp -Count 1 -Quiet -ErrorAction SilentlyContinue
    if (-not $ping) {
        Write-Host "[경고] $serverIp 로의 Ping 응답이 없습니다. (방화벽 차단 또는 오프라인)" -ForegroundColor Yellow
    }

    Write-Host "[2/3] 원격 공유 폴더 ($remotePath) 접근 확인..." -ForegroundColor Cyan
    if (-not (Test-Path $remotePath)) {
        Write-Host ""
        Write-Host "[안내] 원격 공유 폴더에 직접 접근할 수 없습니다." -ForegroundColor Yellow
        Write-Host " - 원격 서버의 D드라이브 관리 공유(D$) 또는 네트워크 공유 권한이 필요할 수 있습니다." -ForegroundColor Gray
        $useAuth = Read-Host "원격 서버 계정으로 네트워크 드라이브를 연결하시겠습니까? (y/n)"
        if ($useAuth -eq "y" -or $useAuth -eq "Y") {
            $user = Read-Host "원격 서버 사용자명 (예: Administrator 또는 계정명)"
            net use $remotePath /user:$user
        }
    }

    if (Test-Path $remotePath) {
        Write-Host "[3/3] Robocopy를 통한 소스코드 고속 동기화 시작..." -ForegroundColor Green
        
        $excludeDirs = @(".git", ".next", "node_modules", ".vercel", ".vscode")
        $excludeFiles = @("*.zip", "tsconfig.tsbuildinfo", "*.log")

        robocopy $localDir $remotePath /MIR /XD $excludeDirs /XF $excludeFiles /R:2 /W:2 /NP /NDL

        Write-Host ""
        Write-Host "=========================================================" -ForegroundColor Green
        Write-Host " [배포 완료] $serverIp (D:\SICho\links)로 파일 전송이 완료되었습니다!" -ForegroundColor Green
        Write-Host " - 원격 서버에서 setup_server.bat 또는 start_server_mojuk.bat 을 실행하세요." -ForegroundColor Cyan
        Write-Host " - 접속 주소: https://links.mojuk.kr (또는 http://$($serverIp):2114)" -ForegroundColor Green
        Write-Host "=========================================================" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "[오류] 원격 경로 $remotePath 에 접근할 수 없어 압축 패키지 생성(모드 2)으로 전환합니다." -ForegroundColor Yellow
        $choice = "2"
    }
}

# 2. 압축 파일 생성 모드
if ($choice -eq "2") {
    $zipName = "deploy_links_211.zip"
    $zipPath = Join-Path $localDir $zipName
    
    if (Test-Path $zipPath) {
        Remove-Item -Path $zipPath -Force -ErrorAction SilentlyContinue
    }

    Write-Host ""
    Write-Host "[진행] 배포용 압축 파일 ($zipName) 생성 중..." -ForegroundColor Cyan
    
    $tempDir = Join-Path $env:TEMP ("links_deploy_" + [System.Guid]::NewGuid().ToString().Substring(0,8))
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

    $excludeDirs = @(".git", ".next", "node_modules", ".vercel")
    $excludeFiles = @("*.zip", "tsconfig.tsbuildinfo", "*.log")

    robocopy $localDir $tempDir /MIR /XD $excludeDirs /XF $excludeFiles /R:1 /W:1 /NP /NFL /NDL | Out-Null

    Compress-Archive -Path "$tempDir\*" -DestinationPath $zipPath -Force
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue

    Write-Host ""
    Write-Host "=========================================================" -ForegroundColor Green
    Write-Host " [생성 완료] 배포 패키지 생성 완료: $zipName" -ForegroundColor Green
    Write-Host " - 저장 경로: $zipPath" -ForegroundColor Cyan
    Write-Host " - 이 파일을 $serverIp 서버의 D:\SICho\links 에 복사 후 압축을 풀면 됩니다." -ForegroundColor Yellow
    Write-Host "=========================================================" -ForegroundColor Green
}

# 3. SCP 전송 모드
if ($choice -eq "3") {
    $sshUser = Read-Host "SSH 사용자명 입력 (예: Administrator)"
    Write-Host "[진행] SCP를 통해 $serverIp 서버로 전송합니다..." -ForegroundColor Cyan
    
    $zipName = "deploy_links_211.zip"
    $zipPath = Join-Path $localDir $zipName
    
    # 임시 zip 생성 후 전송
    $tempDir = Join-Path $env:TEMP ("links_deploy_" + [System.Guid]::NewGuid().ToString().Substring(0,8))
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
    robocopy $localDir $tempDir /MIR /XD @(".git", ".next", "node_modules", ".vercel") /XF @("*.zip") /R:1 /W:1 /NP /NFL /NDL | Out-Null
    Compress-Archive -Path "$tempDir\*" -DestinationPath $zipPath -Force
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue

    scp $zipPath "${sshUser}@${serverIp}:D:/SICho/"
    Write-Host "[완료] SCP 전송이 완료되었습니다." -ForegroundColor Green
}

Write-Host ""
pause
