# 8085 Microprocessor Simulator with GUI

A comprehensive simulator for the Intel 8085 microprocessor featuring both console and graphical user interfaces.

## Features

### Console Version (Original)
- Complete 8085 instruction set support
- Command-line debugger with breakpoints
- File input support
- Interactive register and memory manipulation
- Syntax validation

### GUI Version (New)
- Modern Qt-based graphical interface
- Real-time register visualization
- Memory viewer with hex dump
- Syntax-highlighted assembly code editor
- Visual debugging with breakpoints
- Step-by-step execution
- Dark theme support

## Supported Instructions

- **Load and Store**: `MOV`, `MVI`, `LXI`, `LDA`, `STA`, `LHLD`, `SHLD`, `STAX`, `XCHG`
- **Arithmetic**: `ADD`, `ADI`, `SUB`, `INR`, `DCR`, `INX`, `DCX`, `DAD`, `SUI`
- **Logical**: `CMA`, `CMP`
- **Branching**: `JMP`, `JC`, `JNC`, `JZ`, `JNZ`
- **Special**: `SET` (sets data into memory locations), `HLT`

## Building

### Prerequisites
- **Qt 6.x** or higher
- **CMake 3.16** or higher
- **C++17** compatible compiler
- **Git** (for version control)

### Build Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd 8085-Simulator-With-Debugger
   ```

2. **Create build directory**:
   ```bash
   mkdir build
   cd build
   ```

3. **Configure with CMake**:
   ```bash
   cmake ..
   ```

4. **Build the project**:
   ```bash
   cmake --build .
   ```

5. **Run the applications**:
   ```bash
   # GUI version
   ./bin/8085-Simulator-GUI

   # Console version
   ./bin/8085-Simulator-Console
   ```

## Usage

### GUI Version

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