@echo off
chcp 65001 >nul
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "$shortcut = $ws.CreateShortcut((Join-Path $desktop '바탕화면 포털 위젯.lnk')); " ^
  "$shortcut.TargetPath = '%~dp0.venv\Scripts\pythonw.exe'; " ^
  "$shortcut.Arguments = '\"%~dp0widget_launcher.py\" --url https://links.mojuk.kr/'; " ^
  "$shortcut.WorkingDirectory = '%~dp0'; " ^
  "$shortcut.Description = '부서 포틀릿 포털 (links.mojuk.kr) 바탕화면 위젯'; " ^
  "$shortcut.Save(); " ^
  "Write-Host '[완료] 바탕화면에 https://links.mojuk.kr/ 바로가기가 생성되었습니다: 바탕화면 포털 위젯' -ForegroundColor Green"

pause
