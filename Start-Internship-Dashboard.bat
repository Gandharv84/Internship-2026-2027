@echo off
setlocal
title Internship Dashboard Launcher

REM This launcher must be placed in the root of your internship repository.
set "REPO_ROOT=%~dp0"
set "APP=%REPO_ROOT%dashboard\app.py"
set "URL=http://127.0.0.1:8765"

if not exist "%APP%" (
    echo ERROR: Could not find "%APP%"
    echo.
    echo Make sure this BAT file is in the internship repository root,
    echo beside the dashboard folder.
    pause
    exit /b 1
)

REM Check whether the dashboard is already running.
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $r=Invoke-WebRequest -UseBasicParsing -Uri '%URL%' -TimeoutSec 2; exit 0 } catch { exit 1 }"
if %errorlevel%==0 (
    echo Dashboard is already running. Opening it...
    start "" "%URL%"
    exit /b 0
)

REM Start the Python dashboard in a separate minimized command window.
where py >nul 2>nul
if %errorlevel%==0 (
    start "Internship Dashboard Server" /min cmd /k "cd /d ""%REPO_ROOT%"" && py -3 ""%APP%"""
) else (
    where python >nul 2>nul
    if errorlevel 1 (
        echo ERROR: Python was not found. Install Python and add it to PATH.
        pause
        exit /b 1
    )
    start "Internship Dashboard Server" /min cmd /k "cd /d ""%REPO_ROOT%"" && python ""%APP%"""
)

REM Give the local server a moment to start, then open the browser.
timeout /t 3 /nobreak >nul
start "" "%URL%"
endlocal
