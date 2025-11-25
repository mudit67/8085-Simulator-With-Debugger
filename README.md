# 8085 Simulator - Enhanced Web Implementation

A comprehensive Intel 8085 microprocessor simulator with advanced debugging features, breakpoints, and complete instruction set support.

## ⭐ Features

### Complete 8085 Instruction Set
- **Load/Store**: MOV, MVI, LXI, LDA, STA, LHLD, SHLD, STAX
- **Arithmetic**: ADD, ADI, SUB, SUI, INR, DCR, INX, DCX, DAD
- **Logical**: CMA, CMP  
- **Branching**: JMP, JC, JNC, JZ, JNZ
- **Special**: SET, XCHG, HLT

### Advanced Debugging
- **Interactive Breakpoints**: Click line numbers to toggle breakpoints
- **Debug Console**: Command-line interface with C++ simulator commands
- **Execution History**: Track last 20 executed instructions
- **Step-by-Step Execution**: Debug programs instruction by instruction
- **Memory Inspection**: View and modify memory locations
- **Register Monitoring**: Real-time register and flag updates

### Professional Interface
- **Zero Installation**: Runs in any modern web browser
- **VS Code Style**: Dark theme with syntax highlighting
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Live visualization of all processor state
- **File Operations**: Save/load assembly programs

## 🚀 Quick Start

Simply double-click `run-web-gui.bat` or open `web-gui/index.html` in your browser.

## 📝 Assembly Format

```assembly
MVI A 05    ; Load 5 into register A
MVI B 03    ; Load 3 into register B  
ADD B       ; Add B to A (result: 8)
STA 2500    ; Store result in memory
HLT         ; Halt program
```

## 🔧 Debugging Features

### Breakpoints
- **Click line numbers** in the editor to toggle breakpoints
- **Red highlighting** shows active breakpoints
- **Automatic pause** when breakpoint is hit during execution

### Debug Console Commands
Type commands in the console at the bottom:

- `help` - Show all available commands
- `print a` - Print register A value
- `print x2500` - Print memory at address 2500
- `break 2004` - Set breakpoint at address 2004  
- `run` - Continue execution until breakpoint/halt
- `step` - Execute single instruction
- `validate` - Check program syntax
- `reset` - Reset simulator state

### Execution Control
- **Run**: Execute program continuously
- **Step**: Execute one instruction at a time  
- **Reset**: Clear all state and restart
- **Stop**: Pause running program

## 🎯 Advanced Examples

### Register Pair Operations
```assembly
LXI H 2500  ; Load HL pair with address 2500
LXI B 1234  ; Load BC pair with 1234
DAD B       ; Add BC to HL (double precision)
SHLD 2502   ; Store HL pair to memory
HLT
```

### Memory Manipulation
```assembly
MVI A 0A    ; Load 10 into A
STA 2500    ; Store A at memory 2500
LHLD 2500   ; Load HL from memory 2500  
XCHG        ; Exchange HL and DE registers
STAX D      ; Store A at address in DE
HLT
```

### Conditional Branching
```assembly
MVI A 05    ; Load 5 into A
MVI B 05    ; Load 5 into B  
CMP B       ; Compare A with B
JZ 200C     ; Jump if zero (equal)
MVI C 01    ; Not equal path
HLT
MVI C 00    ; Equal path (address 200C)
HLT
```

## 📁 Project Structure

```
8085-Simulator-With-Debugger/
├── web-gui/
│   ├── index.html     # Main interface
│   ├── simulator.js   # 8085 CPU engine  
│   ├── ui.js         # User interface controls
│   └── styles.css    # Visual styling
├── run-web-gui.bat   # Quick launcher
└── README.md         # Documentation
```

## 🔍 Implementation Details

### Complete Feature Parity
This web implementation includes **all features** from the original C++ simulator:

✅ **All 8085 Instructions**: Complete instruction set implementation  
✅ **Interactive Debugger**: Breakpoints, step execution, memory inspection  
✅ **Console Commands**: Same command interface as C++ version  
✅ **Memory Management**: Full 64KB address space with validation  
✅ **Flag Operations**: Accurate flag calculations for all operations  
✅ **Error Handling**: Comprehensive syntax validation and error reporting  

### Browser-Native Benefits
- **No Installation**: Zero setup required
- **Cross-Platform**: Works on any OS with a web browser
- **Modern Interface**: Clean, professional design
- **Real-Time Updates**: Instant visual feedback
- **Easy Sharing**: Can be hosted on any web server

## 🚀 Getting Started

1. **Launch**: Double-click `run-web-gui.bat`
2. **Load Example**: Click "Load Example" to see advanced sample code
3. **Set Breakpoints**: Click line numbers to add/remove breakpoints
4. **Debug**: Use "Step" button or debug console commands
5. **Experiment**: Try different instructions and watch the real-time updates

## 📚 Learning 8085

Perfect for:
- **Students**: Learn 8085 assembly programming interactively
- **Educators**: Demonstrate processor concepts visually  
- **Developers**: Debug and test 8085 assembly code
- **Hobbyists**: Explore microprocessor architecture

## 🤝 Contributing

1. Fork the repository
2. Make your enhancements
3. Test thoroughly
4. Submit a pull request

## 📄 License

Open source under the MIT License.