@echo off
setlocal
cd /d "%~dp0"
py -3 -V >nul 2>&1
if errorlevel 1 (
 python glosy.py
) else (
 py -3 glosy.py
)
pause
