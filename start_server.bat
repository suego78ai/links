@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -NoProfile -WindowStyle Hidden -File "%~dp0run_server.ps1"
powershell -ExecutionPolicy Bypass -NoProfile -Command "$ready=$false; for ($i=0; $i -lt 30; $i++) { if (Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue) { $ready=$true; break }; Start-Sleep -Milliseconds 500 }; if ($ready) { Start-Process 'http://localhost:2114' }"
exit
