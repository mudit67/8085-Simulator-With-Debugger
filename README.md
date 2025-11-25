# Intel 8085 Microprocessor Simulator

A comprehensive web-based Intel 8085 microprocessor simulator with advanced debugging capabilities, real-time execution visualization, and a complete instruction set implementation.

## 🚀 Features

### Complete 8085 Instruction Set
- **Data Transfer**: `MOV`, `MVI`, `LXI`, `LDA`, `STA`, `LHLD`, `SHLD`, `STAX`
- **Arithmetic**: `ADD`, `ADI`, `SUB`, `SUI`, `INR`, `DCR`, `INX`, `DCX`, `DAD`
- **Logical**: `ANA`, `ORA`, `XRA`, `CMA`, `CMP`
- **Branch & Jump**: `JMP`, `JZ`, `JNZ`, `JC`, `JNC`, `JPO`, `JPE`, `JP`, `JM`
- **Call & Return**: `CALL`, `CNZ`, `CZ`, `CNC`, `CC`, `CPO`, `CPE`, `CP`, `CM`
- **Special**: `HLT`, `XCHG`

### Accurate Flag Handling
- **All 5 Flags**: Sign (S), Zero (Z), Auxiliary Carry (AC), Parity (P), Carry (CY)
- **Real 8085 Behavior**: Flags accurately reflect actual microprocessor behavior
- **Instruction-Specific**: Different instructions affect different flags correctly
- **Visual Indicators**: Real-time flag status display

### Advanced Debugging System
- **Interactive Breakpoints**: Click line numbers to set/remove breakpoints
- **Visual Indicators**: Red markers show active breakpoint locations
- **Step-by-Step Execution**: Debug programs instruction by instruction
- **Continue from Breakpoints**: Resume execution from pause points
- **Debug Console**: Command-line interface for advanced debugging

### Professional Interface
- **Modern Web UI**: Clean, responsive design that works on all devices
- **Real-Time Updates**: Live visualization of registers, memory, and flags
- **Resizable Panels**: Adjust interface layout to your preferences
- **Sample Programs**: 8 comprehensive examples covering all instruction types
- **Memory Viewer**: Hexadecimal memory display with ASCII representation

### Label & Loop Support
- **Assembly Labels**: Full support for labels (`LOOP:`, `DONE:`, etc.)
- **Jump Resolution**: Automatic conversion of label references to addresses
- **Loop Constructs**: Complete support for loops and conditional branches
- **Two-Pass Assembly**: Proper label collection and resolution

## 🎯 Quick Start

### Option 1: Direct Browser Access
1. Open `web-gui/index.html` in any modern web browser
2. Start coding immediately - no installation required!

### Option 2: Local Web Server
```bash
cd web-gui
python -m http.server 8080
# Open http://localhost:8080 in browser
```

## 📝 Programming Examples

### Basic Arithmetic with Flags
```assembly
; Demonstrate flag behavior
MVI A FF    ; Load 255 into A
MVI B 01    ; Load 1 into B
ADD B       ; A = 00, sets Zero and Carry flags
MVI A 7F    ; Load 127 into A  
INR A       ; A = 80, sets Sign flag (bit 7 = 1)
HLT         ; End program
```

<!-- ### Memory Operations
```assembly
; Store and retrieve data
MVI A 42    ; Load test value
STA 2500    ; Store A at memory location 2500
MVI A 00    ; Clear A
LDA 2500    ; Load back from memory (should be 42)

; Register pair operations
LXI H 1234  ; Load HL with 1234 (H=12, L=34)
SHLD 2501   ; Store HL pair at memory 2501-2502
LXI H 0000  ; Clear HL
LHLD 2501   ; Load HL back (should be 1234)
HLT
```

### Loops and Conditional Branches
```assembly
        LXI H 2500  ; Counter storage address
        MVI A 05    ; Loop counter = 5
        STA 2500    ; Store counter

LOOP:   LDA 2500    ; Load counter
        CMP A       ; Set flags based on counter value
        JZ DONE     ; Jump to DONE if counter = 0
        
        DCR A       ; Decrement counter
        STA 2500    ; Store back
        
        ; Do work in loop
        MVI B 10    ; Load 10 into B
        ADD B       ; Add to accumulator
        
        JMP LOOP    ; Jump back to loop start
        
DONE:   MVI A FF    ; Mark completion
        STA 2501    ; Store completion flag
        HLT         ; End program
```

### Flag Testing Program
```assembly
; Comprehensive flag testing
MVI A 0F    ; Lower nibble = F
MVI B 01    ; Add 1
ADD B       ; Result = 10, sets Auxiliary Carry flag

MVI A AA    ; Binary: 10101010 (5 ones, odd parity)
MVI B 55    ; Binary: 01010101 (4 ones, even parity)  
XRA B       ; A XOR B = FF, sets odd parity flag

MVI A 80    ; Load 128 (sign bit set)
ADD A       ; 128 + 128 = 0, sets Zero and Carry flags
HLT
``` -->

## 🔧 Debugging Features

### Interactive Breakpoints
- **Set**: Click any line number to toggle a breakpoint
- **Visual**: Red background indicates active breakpoints
- **Execution**: Program automatically pauses when breakpoint is hit
- **Continue**: Use "Run" button to continue from breakpoint

### Debug Console Commands
Access the debug console at the bottom of the interface:

```
help                    # Show all available commands
print a                 # Display register A value
print x2500            # Display memory at address 2500
break 2004             # Set breakpoint at address 2004
run                    # Continue execution
step                   # Execute one instruction
reset                  # Reset simulator state
validate               # Check program syntax
clear                  # Clear console output
```

### Execution Control
- **Run**: Execute program continuously until breakpoint or halt
- **Step**: Execute single instruction and pause
- **Reset**: Clear all registers, memory, and flags
- **Continue**: Resume from current breakpoint

### Real-Time Monitoring
- **Registers**: All 7 registers (A, B, C, D, E, H, L) update live
- **Flags**: Visual indicators for all 5 flags with real-time updates
- **Memory**: Hexadecimal view with ASCII representation
- **Program Counter**: Shows current instruction address
- **Step Counter**: Tracks total instructions executed

## 🎓 Educational Value

### Perfect for Learning
- **Students**: Interactive assembly programming environment
- **Instructors**: Visual demonstration of microprocessor concepts
- **Self-Study**: Comprehensive examples and real-time feedback
- **Experimentation**: Safe environment to test assembly programs

### Key Learning Outcomes
- Understanding 8085 instruction set and addressing modes
- Flag behavior and conditional branching logic
- Memory organization and data storage concepts
- Assembly programming techniques and optimization
- Debugging skills and program flow analysis

## 📁 Project Structure

```
8085-Simulator-With-Debugger/
├── web-gui/
│   ├── index.html          # Main application interface
│   ├── simulator.js        # 8085 CPU simulation engine
│   ├── ui.js              # User interface controller
│   └── styles.css         # Visual styling and layout
└── README.md             # This documentation
```

## 🔍 Technical Implementation

### Accurate 8085 Simulation
- **Instruction Timing**: Proper instruction execution sequence
- **Flag Calculations**: Mathematically correct flag computations
- **Memory Model**: Full 64KB addressable memory space
- **Register Behavior**: Accurate register interactions and constraints

### Modern Web Technologies
- **Pure JavaScript**: No external dependencies or frameworks
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Cross-Browser**: Compatible with all modern web browsers
- **Real-Time Updates**: Efficient DOM manipulation for smooth performance

### Advanced Features
- **Two-Pass Assembly**: Proper label collection and symbol resolution
- **Error Handling**: Comprehensive validation with helpful error messages
- **State Management**: Proper simulation state tracking and restoration
- **Memory Management**: Efficient handling of large address spaces

## 🚦 Getting Started Guide

### 1. Load the Simulator
- Open `web-gui/index.html` in your web browser
- The interface loads with a blank code editor

### 2. Try a Sample Program
- Select "Flag Testing" from the dropdown menu
- Click "Load Selected" to load the example
- Observe the comprehensive assembly code

### 3. Set Breakpoints
- Click on line number 6 (first `SUB A` instruction)
- Notice the red background indicating an active breakpoint

### 4. Execute Step-by-Step
- Click "Run" to start execution
- Program stops at your breakpoint
- Click "Step" to execute one instruction at a time
- Watch registers and flags update in real-time

### 5. Explore Advanced Features
- Try the "Memory Operations" example for data storage
- Use the "Loops & Jumps" example for control flow
- Experiment with the debug console commands

