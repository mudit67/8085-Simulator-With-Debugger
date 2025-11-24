@echo off
echo Building 8085 Simulator with Qt qmake...
echo.

REM Check if Qt6 is available
where qmake >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Qt is not found in PATH. Please install Qt and add it to your PATH.
    echo You can download Qt from: https://www.qt.io/download-qt-installer
    echo.
    echo Make sure to add Qt's bin directory to your PATH, for example:
    echo C:\Qt\6.x.x\msvc2019_64\bin or C:\Qt\6.x.x\mingw_64\bin
    echo.
    pause
    exit /b 1
)

REM Create bin directory if it doesn't exist
if not exist bin mkdir bin

echo Building GUI version...
qmake 8085-Simulator-GUI.pro
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo qmake failed for GUI version. Please check Qt installation.
    pause
    exit /b 1
)

REM Check if we have nmake (Visual Studio) or mingw32-make
where nmake >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Using nmake...
    nmake
) else (
    where mingw32-make >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo Using mingw32-make...
        mingw32-make
    ) else (
        where make >nul 2>&1
        if %ERRORLEVEL% EQU 0 (
            echo Using make...
            make
        ) else (
            echo Error: No suitable make tool found. Please install either:
            echo - Visual Studio Build Tools (for nmake)
            echo - MinGW (for mingw32-make)
            pause
            exit /b 1
        )
    )
)

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Build failed for GUI version.
    pause
    exit /b 1
)

echo.
echo Building Console version...
qmake 8085-Simulator-Console.pro
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo qmake failed for Console version.
    pause
    exit /b 1
)

REM Use the same make tool as before
where nmake >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    nmake
) else (
    where mingw32-make >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        mingw32-make
    ) else (
        make
    )
)

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Build failed for Console version.
    pause
    exit /b 1
)

echo.
echo Build completed successfully!
echo.
echo Executables created in: bin\
echo - 8085-Simulator-GUI.exe (GUI version)
echo - 8085-Simulator-Console.exe (Console version)
echo.
echo To run the GUI version: bin\8085-Simulator-GUI.exe
echo To run the console version: bin\8085-Simulator-Console.exe
echo.
pause