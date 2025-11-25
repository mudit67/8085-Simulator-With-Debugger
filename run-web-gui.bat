@echo off
echo Starting 8085 Simulator Web GUI...
echo.

REM Get the current directory
set "WEB_DIR=%~dp0web-gui"

REM Check if the web-gui directory exists
if not exist "%WEB_DIR%" (
    echo Error: web-gui directory not found!
    echo Please make sure you're running this from the correct directory.
    pause
    exit /b 1
)

REM Check if Python is available
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python is not installed or not in PATH!
    echo Please install Python and try again.
    echo You can download it from: https://python.org
    pause
    exit /b 1
)

echo Starting Python web server...
echo.

REM Change to web-gui directory and start server
cd /d "%WEB_DIR%"

REM Start Python HTTP server in background
echo Server starting on http://localhost:8000
echo.
echo Opening browser in 3 seconds...
timeout /t 3 /nobreak >nul

REM Open browser
start "" "http://localhost:8000"

echo.
echo ================================================
echo 8085 Simulator Web GUI is now running!
echo ================================================
echo.
echo Web Address: http://localhost:8000
echo.
echo Instructions:
echo - Click "Load Example" to see sample code
echo - Modify the assembly code in the editor  
echo - Click line numbers to set/remove breakpoints
echo - Click "Run" to execute the program
echo - Click "Continue" when paused at breakpoints
echo - Click "Step" to execute one instruction at a time
echo - Watch the registers and memory update in real-time
echo.
echo Press Ctrl+C to stop the server
echo ================================================
echo.

REM Start the Python HTTP server (this will keep running)
python -m http.server 8000