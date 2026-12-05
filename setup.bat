@echo off
cd /d "%~dp0"
echo === Bloom Face setup ===

where code >nul 2>nul
if errorlevel 1 goto server
call code .

:server
where py >nul 2>nul
if not errorlevel 1 set PY=py -3& goto run
python --version >nul 2>nul
if not errorlevel 1 set PY=python& goto run

echo Python was not found, so the page is opening directly.
echo For the camera, install Python with: winget install Python.Python.3.12
start "" "index.html"
pause
exit /b

:run
echo.
echo Bloom Face is running at http://localhost:8000
echo Keep this window open. Press Ctrl+C to stop.
start "" http://localhost:8000
%PY% -m http.server 8000 --bind 127.0.0.1
pause
