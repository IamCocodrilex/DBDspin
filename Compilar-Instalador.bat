@echo off
setlocal
cd /d "%~dp0"
set "NO_PAUSE="
if /i "%~1"=="--no-pause" set "NO_PAUSE=1"
echo.
echo ===========================================
echo   DBDspin - Compilar instalador de Windows
echo ===========================================
echo.
if not exist "DBDspin.exe" (
  echo No se encontro DBDspin.exe.
  echo Copia el ejecutable del portable o compila launcher\Compilar-Windows.bat.
  goto :fail
)
if not exist "data\runtime.json" goto :missing
if not exist "assets\Killers" goto :missing
if not exist "assets\Survivors" goto :missing
if not exist "assets\Accesorios" goto :missing
if not exist "assets\Ofrendas" goto :missing
echo Verificando todos los recursos del catalogo...
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "try { $db = Get-Content -LiteralPath 'data\runtime.json' -Encoding UTF8 -Raw | ConvertFrom-Json; $missing = @($db.entries | Where-Object { -not (Test-Path -LiteralPath $_.image -PathType Leaf) }); if ($missing.Count -gt 0) { $missing | Select-Object -First 10 -ExpandProperty image | ForEach-Object { Write-Host ('Falta: ' + $_) }; Write-Host ('Imagenes faltantes: ' + $missing.Count); exit 1 }; if (-not (Test-Path -LiteralPath 'assets/General/sin-item.png' -PathType Leaf)) { exit 1 }; Write-Host ('Imagenes verificadas: ' + $db.entries.Count); exit 0 } catch { Write-Host $_; exit 1 }"
if errorlevel 1 goto :missing
set "ISCC="
if defined INNO_ISCC if exist "%INNO_ISCC%" set "ISCC=%INNO_ISCC%"
if not defined ISCC for /f "delims=" %%F in ('where ISCC.exe 2^>nul') do if not defined ISCC set "ISCC=%%F"
if not defined ISCC for %%V in (7 6) do (
  if not defined ISCC if exist "%ProgramFiles%\Inno Setup %%V\ISCC.exe" set "ISCC=%ProgramFiles%\Inno Setup %%V\ISCC.exe"
  if not defined ISCC if exist "%ProgramFiles(x86)%\Inno Setup %%V\ISCC.exe" set "ISCC=%ProgramFiles(x86)%\Inno Setup %%V\ISCC.exe"
  if not defined ISCC if exist "%LOCALAPPDATA%\Programs\Inno Setup %%V\ISCC.exe" set "ISCC=%LOCALAPPDATA%\Programs\Inno Setup %%V\ISCC.exe"
)
if not defined ISCC (
  echo No se encontro el compilador ISCC.exe de Inno Setup.
  echo Instala Inno Setup 6.3 o superior ^(6 o 7^) desde:
  echo https://jrsoftware.org/inno-setup/downloads
  goto :fail
)
echo Compilando mediante "%ISCC%"...
"%ISCC%" "installer\DBDspin.iss"
if errorlevel 1 goto :fail
if not exist "dist\DBDspin-v0.11.0-Setup-x64.exe" goto :fail
echo.
echo Instalador generado en:
echo %CD%\dist\DBDspin-v0.11.0-Setup-x64.exe
if not defined NO_PAUSE pause
exit /b 0
:missing
echo Faltan recursos. Extrae el kit completo o copia las imagenes del portable.
:fail
echo.
echo No se genero un instalador nuevo. Revisa el error anterior.
if not defined NO_PAUSE pause
exit /b 1
