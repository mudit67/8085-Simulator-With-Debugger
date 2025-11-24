@echo off
echo Starting 8085 Simulator Web GUI...
echo.
echo Opening in your default web browser...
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

REM Try to open in different browsers
echo Trying to open: file:///%WEB_DIR:\=/%/index.html
echo.

REM Convert backslashes to forward slashes for file URL
set "FILE_URL=file:///%WEB_DIR:\=/%/index.html"

REM Try different methods to open the browser
start "" "%FILE_URL%" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo Trying alternative method...
    explorer "%FILE_URL%" 2>nul
)

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Could not automatically open the browser.
    echo Please manually open your web browser and navigate to:
    echo %FILE_URL%
    echo.
) else (
    echo.
    echo Web GUI should be opening in your browser...
    echo.
    echo Instructions:
    echo - Click "Load Example" to see sample code
    echo - Modify the assembly code in the editor
    echo - Click "Run" to execute the program
    echo - Click "Step" to execute one instruction at a time
    echo - Watch the registers and memory update in real-time
    echo.
)

echo Press any key to exit...
pause >nul