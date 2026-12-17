@echo off
cd /d "%~dp0"
where x86_64-w64-mingw32-gcc >nul 2>&1
if errorlevel 1 (
  echo Se necesita MinGW-w64 x64 en PATH. El portable incluye un ejecutable ya compilado.
  exit /b 1
)
x86_64-w64-mingw32-windres icon.rc -O coff -o icon.o
if errorlevel 1 exit /b 1
x86_64-w64-mingw32-gcc -Os -municode -mwindows launcher.c icon.o -o ..\DBDspin.exe -lshell32 -luser32
if errorlevel 1 exit /b 1
del icon.o
echo Compilacion terminada.
