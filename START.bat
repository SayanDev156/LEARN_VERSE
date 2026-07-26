@echo off
REM YouTube Learning Tracker - Complete Startup Script

echo.
echo ================================================================================
echo               YOUTUBE LEARNING TRACKER - START SCRIPT
echo ================================================================================
echo.
echo Starting both Backend and Frontend servers...
echo.

REM Get the directory
cd /d "%~dp0"

REM Check if Python and Node are installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Please install Python 3.11+
    pause
    exit /b 1
)

npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js
    pause
    exit /b 1
)

echo ✓ Python found
echo ✓ Node.js found
echo.

echo ================================================================================
echo                              STARTING SERVERS
echo ================================================================================
echo.

REM Start Backend in one terminal
echo [1] Starting Backend Server on http://127.0.0.1:8000
start cmd /k "title Backend Server && python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000"

timeout /t 3 /nobreak

REM Start Frontend in another terminal
echo [2] Starting Frontend Server on http://localhost:3000
start cmd /k "title Frontend Server && npm run dev -- --host 0.0.0.0 --port 3000"

timeout /t 2 /nobreak

echo.
echo ================================================================================
echo                           SERVERS ARE STARTING
echo ================================================================================
echo.
echo Backend: http://127.0.0.1:8000
echo Frontend: http://localhost:3000
echo.
echo Opening application in browser...
timeout /t 3 /nobreak

REM Open browser
start http://localhost:3000/signup.html

echo.
echo ✓ Both servers started!
echo ✓ Browser should open automatically
echo ✓ Keep these terminal windows open while using the app
echo.
echo If browser didn't open, go to: http://localhost:3000/signup.html
echo.
pause
