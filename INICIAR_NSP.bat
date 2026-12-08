@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instala Node.js 22 LTS, version 22.13 o superior.
  pause
  exit /b 1
)
node -e "require('node:sqlite')" >nul 2>nul
if errorlevel 1 (
  echo Actualiza Node.js a version 22.13 o superior para usar SQLite.
  pause
  exit /b 1
)
echo Abre http://localhost:4200/ en Chrome o Edge cuando el servidor este listo.
node server.cjs
pause
