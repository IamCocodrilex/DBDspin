@echo off
cd /d "%~dp0"
if not exist "DBDspin.html" (
  echo Extrae todos los archivos del ZIP.
  pause
  exit /b 1
)
start "" /max "%~dp0DBDspin.html"
