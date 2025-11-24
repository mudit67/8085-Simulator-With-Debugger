# Quick Setup Guide

## Prerequisites

You only need **Qt** installed on your system. No CMake required!

### Installing Qt

1. **Download Qt**: Go to https://www.qt.io/download-qt-installer
2. **Run the installer**: Choose "Qt Online Installer"
3. **Select version**: Install Qt 6.x (latest stable version)
4. **Choose compiler**: 
   - On Windows: Select either MinGW or MSVC compiler
   - Make sure to check the "Qt 6.x.x" checkbox for your compiler

### Add Qt to PATH

After installation, add Qt's bin directory to your system PATH:

**Windows Example paths:**
- MinGW: `C:\Qt\6.5.0\mingw_64\bin`
- MSVC: `C:\Qt\6.5.0\msvc2019_64\bin`

**To add to PATH on Windows:**
1. Right-click "This PC" → Properties
2. Advanced system settings → Environment Variables
3. Under "System variables", find and select "Path" → Edit
4. Click "New" and add your Qt bin path
5. Click "OK" to save

### Verify Installation

Open Command Prompt or PowerShell and run:
```bash
qmake --version
```

You should see Qt version information.

## Building the Project

### Method 1: Using the Build Script (Recommended)

Simply double-click `build.bat` or run it from command line:
```batch
.\build.bat
```

### Method 2: Manual Build

```batch
# Build GUI version
qmake 8085-Simulator-GUI.pro
mingw32-make  # or nmake if using MSVC

# Build Console version  
qmake 8085-Simulator-Console.pro
mingw32-make  # or nmake if using MSVC
```

## Running the Applications

After successful build:

- **GUI Version**: `.\bin\8085-Simulator-GUI.exe`
- **Console Version**: `.\bin\8085-Simulator-Console.exe`

## Troubleshooting

### "qmake not found"
- Make sure Qt is installed and added to PATH
- Restart your command prompt/terminal after adding to PATH

### Build errors
- Ensure you have a C++ compiler (comes with Qt installation)
- Try using Qt Creator IDE instead (open the .pro files in Qt Creator)

### Missing Qt libraries when running
- Make sure Qt's bin directory is in your PATH
- Alternatively, copy required Qt DLLs to the bin folder

## Alternative: Using Qt Creator IDE

1. Install Qt Creator (comes with Qt)
2. Open Qt Creator
3. File → Open File or Project
4. Select `8085-Simulator-GUI.pro`
5. Configure the project (select your Qt kit)
6. Build and run using the green play button

This is the easiest method if you're new to Qt development!