# Setup Instructions for 8085 Simulator with Qt GUI

## Prerequisites

### 1. Install Qt6
- Download Qt6 from: https://www.qt.io/download-qt-installer
- During installation, make sure to select:
  - Qt 6.5 or newer
  - MinGW compiler (Windows)
  - CMake integration
- Add Qt6 bin directory to your system PATH

### 2. Install CMake
- Download from: https://cmake.org/download/
- During installation, select "Add CMake to system PATH"

### 3. Verify Installation
Open PowerShell and run:
```powershell
cmake --version
qmake --version
```

## Building the Project

### Quick Build (Windows)
1. Double-click `build.bat` in the project directory
2. The script will automatically configure and build both versions

### Manual Build
1. Open PowerShell in the project directory
2. Create and enter build directory:
   ```powershell
   mkdir build
   cd build
   ```
3. Configure with CMake:
   ```powershell
   cmake ..
   ```
4. Build the project:
   ```powershell
   cmake --build .
   ```

## Running the Applications

After successful build, you'll find executables in `build/bin/`:

### GUI Version
```powershell
./build/bin/8085-Simulator-GUI.exe
```

### Console Version
```powershell
./build/bin/8085-Simulator-Console.exe input.txt
```

## Troubleshooting

### CMake Configuration Issues
- Ensure Qt6 is in your PATH
- Try different generators:
  ```powershell
  cmake .. -G "MinGW Makefiles"
  # or
  cmake .. -G "Visual Studio 16 2019" -A x64
  ```

### Qt6 Not Found
- Verify Qt6 installation directory
- Add Qt6 bin directory to PATH:
  ```
  C:\Qt\6.5.0\mingw_64\bin
  ```

### Build Errors
- Check that you have a C++17 compatible compiler
- Ensure all Qt6 modules are installed (Core, Widgets)

## Development Setup

### VS Code Integration
1. Install C/C++ extension
2. Install CMake Tools extension
3. Configure cmake.configureOnOpen in settings

### Qt Creator Integration
1. Open CMakeLists.txt in Qt Creator
2. Select appropriate kit
3. Build and run from IDE

## Next Steps

1. Test the console version with existing assembly files
2. Try the GUI version with the sample programs
3. Explore the debugging features
4. Add your own assembly programs

For more detailed usage instructions, see the main README.md file.