@echo off
powershell -ExecutionPolicy Bypass -NoProfile -Command "$pids = Get-NetTCPConnection -LocalPort 2114 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; if ($pids) { foreach ($p in $pids) { Stop-Process -Id $p -Force -ErrorAction SilentlyContinue } }"
exit
