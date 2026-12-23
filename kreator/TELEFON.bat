@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY=py -3"
py -3 --version >nul 2>&1 || set "PY=python"
%PY% --version >nul 2>&1
if errorlevel 1 (
  echo Potrzebny jest Python 3.10 lub nowszy: https://www.python.org/downloads/
  pause
  exit /b 1
)
echo Windows moze zapytac o zgode na siec. Wybierz tylko sieci prywatne.
%PY% start.py --phone
if errorlevel 1 pause
