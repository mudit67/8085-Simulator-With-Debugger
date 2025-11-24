# 8085 Microprocessor Simulator with GUI

A comprehensive simulator for the Intel 8085 microprocessor featuring console, Qt-based GUI, and lightweight web-based interfaces.

## Features

### Console Version (Original)
- Complete 8085 instruction set support
- Command-line debugger with breakpoints
- File input support
- Interactive register and memory manipulation
- Syntax validation

### Qt GUI Version
- Modern Qt-based graphical interface
- Real-time register visualization
- Memory viewer with hex dump
- Syntax-highlighted assembly code editor
- Visual debugging with breakpoints
- Step-by-step execution
- Dark theme support
- **Requirements**: Qt 6.x (~7GB installation)

### Web GUI Version (Lightweight) ⭐ **RECOMMENDED**
- **Zero installation** - runs in any web browser
- Modern responsive web interface
- Real-time register and memory display
- Syntax-highlighted code editor with line numbers
- Visual execution controls (Run, Step, Reset)
- Dark VS Code-style theme
- File operations (New, Open, Save)
- Example programs included
- **Size**: Only ~50KB total

## Supported Instructions

- **Load and Store**: `MOV`, `MVI`, `LXI`, `LDA`, `STA`, `LHLD`, `SHLD`, `STAX`, `XCHG`
- **Arithmetic**: `ADD`, `ADI`, `SUB`, `INR`, `DCR`, `INX`, `DCX`, `DAD`, `SUI`
- **Logical**: `CMA`, `CMP`
- **Branching**: `JMP`, `JC`, `JNC`, `JZ`, `JNZ`
- **Special**: `SET` (sets data into memory locations), `HLT`

## Quick Start

### Web GUI (Easiest - No Installation Required)

1. **Simply double-click**: `run-web-gui.bat`
2. **Or manually**: Open `web-gui/index.html` in any web browser
3. **Start coding**: Click "Load Example" to see sample code
4. **Run**: Click "Run" to execute or "Step" for single instruction execution

### Qt GUI (Full-featured)

**Prerequisites**: Qt 6.x (~7GB)
1. **Install Qt**: https://www.qt.io/download-qt-installer
2. **Build**: Run `build.bat` or open `8085-Simulator-GUI.pro` in Qt Creator
3. **Run**: `./bin/8085-Simulator-GUI.exe`

### Console Version

**Build**: Use any C++ compiler
```bash
g++ source/*.cpp -o 8085-console
./8085-console [--debugger] [input-file]
```

## Usage

### Web GUI

The web interface provides an intuitive environment for 8085 development:

**📝 Code Editor**:
- Syntax highlighting for 8085 assembly
- Line numbers
- Load example programs with "Load Example" button
- Support for comments (lines starting with `;`)

**▶️ Execution Controls**:
- **Run**: Execute program continuously
- **Step**: Execute one instruction at a time
- **Reset**: Reset all registers and memory
- **Stop**: Stop running program

**📊 Real-time Monitoring**:
- **Registers**: View and edit A, B, C, D, E, H, L registers
- **Flags**: S (Sign), Z (Zero), AC (Auxiliary Carry), P (Parity), CY (Carry)
- **Memory**: Hex dump viewer with address navigation
- **Status**: Current PC, execution state, and current instruction

**💾 File Operations**:
- **New**: Clear editor
- **Open**: Load assembly files (.asm, .s, .txt)
- **Save**: Download current code

### Qt GUI Version

1. **Load Assembly Code**:
   - Use File > Open to load an existing assembly file
   - Or type directly in the code editor

2. **Execute Program**:
   - Set the start address (default: 2000)
   - Click "Run" for continuous execution
   - Click "Step" for single instruction execution

3. **Debugging**:
   - Click on line numbers to set breakpoints
   - View real-time register values
   - Monitor memory changes
   - Use the debugger controls

### Console Version

The console version maintains the original interface:

```
R <register> - update register value
M <memory_location> - update memory value
G<address>. - run program from address
A - update program
E - exit simulation
```

#### Console Debugger Commands
1. break or b <line no> - set break point on given line number
2. run or r - run until end or next break point
3. step or s - execute one instruction at a time
4. print or p <register/xmemory_location> - print register or memory value
5. quit or q - quit the debugger
6. help - show all debugger commands

Use `--debugger` flag when running console version to enable debugging.

### Assembly Format

Instructions should follow this format:
```assembly
2000 MVI A 05    ; Load immediate 05 into register A
2002 MVI B 03    ; Load immediate 03 into register B  
2004 ADD B       ; Add register B to A
2005 HLT        ; Halt program
```

Or without addresses (auto-assigned from 2000):
```assembly
MVI A 05
MVI B 03
ADD B
HLT
```

## Example Programs

### Basic Addition
```assembly
MVI A 05    ; Load 5 into A
MVI B 03    ; Load 3 into B
ADD B       ; A = A + B (result: 8)
HLT         ; Stop
```

### Memory Operations
```assembly
MVI A 0A         ; Load 10 into A
STA 2500         ; Store A at memory location 2500
LDA 2500         ; Load from memory 2500 back to A
HLT
```

### Conditional Jump
```assembly
MVI A 05         ; Load 5 into A
MVI B 05         ; Load 5 into B
CMP B            ; Compare A with B
JZ 200C          ; Jump if zero (equal)
MVI C 01         ; Not equal path
HLT
MVI C 00         ; Equal path  
HLT
```

## Project Structure

```
8085-Simulator-With-Debugger/
├── source/              # Original console simulator source
│   ├── main.cpp        # Console main
│   ├── arithmetic.cpp  # Arithmetic operations
│   ├── loading.cpp     # Load/store operations
│   ├── logical.cpp     # Logical operations
│   ├── branching.cpp   # Branch operations
│   ├── validate.cpp    # Input validation
│   └── utils.cpp       # Utility functions
├── gui/                # Qt GUI application
│   ├── main.cpp        # GUI main
│   ├── mainwindow.*    # Main application window
│   ├── simulator_core.*# Core simulator wrapper
│   ├── register_widget.*# Register display widget
│   ├── memory_widget.* # Memory viewer widget
│   └── code_editor.*   # Assembly code editor
├── CMakeLists.txt      # CMake build configuration
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Development

### Adding New Instructions

1. **Add to validation** in `source/validate.cpp`
2. **Add execution logic** in appropriate module (`arithmetic.cpp`, etc.)
3. **Update opcode mapping** in `execute()` function
4. **Add to GUI simulator core** in `gui/simulator_core.cpp`

### Extending GUI Features

The GUI is built with Qt6 and follows a modular design:
- **MainWindow**: Central application window and menu handling
- **SimulatorCore**: Wrapper around the original simulator logic
- **RegisterWidget**: Real-time register display
- **MemoryWidget**: Memory viewer with hex dump
- **CodeEditor**: Syntax-highlighted editor with debugging support

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Intel 8085 microprocessor documentation
- Qt framework for the GUI implementation
- Original console simulator contributors