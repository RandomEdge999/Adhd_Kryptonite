@echo off
title ADHD Kryptonite Server
setlocal

cd /d "%~dp0"

echo ===================================================
echo       ADHD Kryptonite - Distraction Free Reader
echo ===================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed. Please install Node.js to run this app.
    pause
    exit /b
)

REM Check for node_modules
if not exist "node_modules" (
    echo First run detected. Installing dependencies...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo Error installing dependencies.
        pause
        exit /b
    )
)

echo.
echo Starting development server...
echo The app will be available at http://localhost:3000
echo.
echo [NOTE] Close this window to stop the server (turn it off).
echo.

REM Open browser after a short delay (non-blocking)
start "" /B cmd /c "timeout /t 5 >nul & start http://localhost:3000"

REM Run the server
call npm run dev

endlocal
