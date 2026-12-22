@echo off
setlocal
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -m tools.start
) else (
  py -3 -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1
  if errorlevel 1 (
    python -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1
    if errorlevel 1 (
      echo Potrzebny jest Python 3.10 lub nowszy. https://www.python.org/downloads/
      pause
      exit /b 1
    )
    python -m tools.start
  ) else (
    py -3 -m tools.start
  )
)
if errorlevel 1 pause
