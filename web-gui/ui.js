// UI Controller for 8085 Simulator
class SimulatorUI {
    constructor() {
        console.log('SimulatorUI constructor called');
        this.simulator = new Simulator8085();
        console.log('Simulator created:', this.simulator);
        this.isRunning = false;
        this.runInterval = null;
        this.currentFile = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateUI();
        this.updateLineNumbers();
        // Leave code editor blank on startup
        this.codeEditor.value = '';
        this.updateLineNumbers();
        
        console.log('SimulatorUI initialization complete');
    }

    initializeElements() {
        // Buttons
        this.newBtn = document.getElementById('newBtn');
        this.openBtn = document.getElementById('openBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.runBtn = document.getElementById('runBtn');
        this.stepBtn = document.getElementById('stepBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        console.log('Button elements found:');
        console.log('runBtn:', this.runBtn);
        console.log('stepBtn:', this.stepBtn);
        
        if (!this.runBtn) {
            console.error('Run button not found!');
        }
        if (!this.stepBtn) {
            console.error('Step button not found!');
        }
        
        this.loadExample = document.getElementById('loadExample');
        this.clearCode = document.getElementById('clearCode');
        this.clearRegs = document.getElementById('clearRegs');
        this.refreshMemory = document.getElementById('refreshMemory');
        this.clearOutput = document.getElementById('clearOutput');
        this.clearBreakpoints = document.getElementById('clearBreakpoints');
        this.showHistory = document.getElementById('showHistory');
        this.debugInput = document.getElementById('debugInput');
        this.executeDebugCmd = document.getElementById('executeDebugCmd');

        // Inputs
        this.startAddress = document.getElementById('startAddress');
        this.codeEditor = document.getElementById('codeEditor');
        this.fileInput = document.getElementById('fileInput');
        this.memoryStart = document.getElementById('memoryStart');
        this.exampleSelector = document.getElementById('exampleSelector');

        // Register inputs
        this.registerInputs = {
            A: document.getElementById('regA'),
            B: document.getElementById('regB'),
            C: document.getElementById('regC'),
            D: document.getElementById('regD'),
            E: document.getElementById('regE'),
            H: document.getElementById('regH'),
            L: document.getElementById('regL')
        };

        // Flag checkboxes
        this.flagInputs = {
            S: document.getElementById('flagS'),
            Z: document.getElementById('flagZ'),
            AC: document.getElementById('flagAC'),
            P: document.getElementById('flagP'),
            CY: document.getElementById('flagCY')
        };

        // Status elements
        this.programCounter = document.getElementById('programCounter');
        this.simulatorState = document.getElementById('simulatorState');
        this.currentInstruction = document.getElementById('currentInstruction');
        this.stepCount = document.getElementById('stepCount');
        this.breakpointCount = document.getElementById('breakpointCount');
        this.outputConsole = document.getElementById('outputConsole');
        this.lineNumbers = document.getElementById('lineNumbers');
        this.memoryViewer = document.getElementById('memoryViewer');
        
        // Initialize line to address mapping
        this.lineToAddressMap = new Map();
        this.addressToLineMap = new Map();
    }

    setupEventListeners() {
        // File operations
        this.newBtn.addEventListener('click', () => this.newFile());
        this.openBtn.addEventListener('click', () => this.openFile());
        this.saveBtn.addEventListener('click', () => this.saveFile());
        this.fileInput.addEventListener('change', (e) => this.handleFileLoad(e));

        // Execution controls
        this.runBtn.addEventListener('click', () => {
            if (this.simulator.state === 'paused') {
                this.continueFromBreakpoint();
            } else {
                this.runProgram();
            }
        });
        this.stepBtn.addEventListener('click', () => this.stepProgram());
        this.resetBtn.addEventListener('click', () => this.resetSimulator());

        // Code editor
        this.codeEditor.addEventListener('input', () => this.updateLineNumbers());
        this.codeEditor.addEventListener('scroll', () => this.syncLineNumbers());
        this.loadExample.addEventListener('click', () => this.loadExampleCode());
        this.clearCode.addEventListener('click', () => this.clearCode());

        // Register inputs
        Object.entries(this.registerInputs).forEach(([reg, input]) => {
            input.addEventListener('change', () => this.updateRegisterFromInput(reg, input.value));
            input.addEventListener('input', (e) => this.validateHexInput(e));
        });

        // Memory
        this.refreshMemory.addEventListener('click', () => this.updateMemoryDisplay());
        this.memoryStart.addEventListener('change', () => this.updateMemoryDisplay());
        this.memoryStart.addEventListener('input', (e) => this.validateHexInput(e));

        // Other controls
        this.clearRegs.addEventListener('click', () => this.clearRegisters());
        this.clearOutput.addEventListener('click', () => this.clearOutputConsole());
        this.clearBreakpoints.addEventListener('click', () => this.clearAllBreakpoints());
        this.showHistory.addEventListener('click', () => this.showExecutionHistory());
        this.executeDebugCmd.addEventListener('click', () => this.executeDebugCommand());
        this.debugInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.executeDebugCommand();
            }
        });
        this.startAddress.addEventListener('input', (e) => this.validateHexInput(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Panel resize handling
        window.addEventListener('resize', () => this.handleWindowResize());
        
        // Set up panel observers for resize
        this.setupPanelObservers();
        
        // Initialize resize handles
        this.initializeResizeHandles();
    }

    validateHexInput(e) {
        let value = e.target.value.toUpperCase();
        value = value.replace(/[^0-9A-F]/g, '');
        e.target.value = value;
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey) {
            switch (e.key) {
                case 'n':
                    e.preventDefault();
                    this.newFile();
                    break;
                case 'o':
                    e.preventDefault();
                    this.openFile();
                    break;
                case 's':
                    e.preventDefault();
                    this.saveFile();
                    break;
            }
        }
        
        switch (e.key) {
            case 'F5':
                e.preventDefault();
                this.runProgram();
                break;
            case 'F10':
                e.preventDefault();
                this.stepProgram();
                break;
        }
    }

    // File operations
    newFile() {
        this.codeEditor.value = '';
        this.currentFile = null;
        this.updateLineNumbers();
    }

    openFile() {
        this.fileInput.click();
    }

    handleFileLoad(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.codeEditor.value = e.target.result;
                this.currentFile = file.name;
                this.updateLineNumbers();
            };
            reader.readAsText(file);
        }
    }

    saveFile() {
        const content = this.codeEditor.value;
        const filename = this.currentFile || 'program.asm';
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Execution controls
    runProgram() {
        console.log('runProgram called, isRunning:', this.isRunning);
        if (this.isRunning) return;

        // Restart if program was halted (preserve breakpoints)
        if (this.simulator.state === 'halted') {
            const savedBreakpoints = new Set(this.simulator.breakpoints);
            this.simulator.reset();
            this.simulator.breakpoints = savedBreakpoints;
            this.simulator.state = 'stopped';
        }

        const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
        console.log('Start address:', startAddr.toString(16));
        this.simulator.programCounter = startAddr;
        
        // Build address mapping before loading
        this.buildAddressMapping();
        console.log('Address mapping built, entries:', this.lineToAddressMap.size);
        
        if (!this.simulator.loadProgram(this.codeEditor.value)) {
            console.log('Failed to load program');
            this.updateUI();
            return;
        }

        console.log('Program loaded successfully');
        this.isRunning = true;
        this.simulator.state = 'running';
        this.updateControlButtons();

        this.runInterval = setInterval(() => {
            if (!this.simulator.step() || this.simulator.state === 'halted' || this.simulator.state === 'paused') {
                if (this.simulator.state === 'paused') {
                    // Breakpoint hit - pause execution but keep UI responsive
                    this.isRunning = false;
                    clearInterval(this.runInterval);
                    this.updateControlButtons();
                } else {
                    this.stopProgram();
                }
            }
            this.updateUI();
            this.updateBreakpointDisplay(); // Update current line highlighting
        }, 100); // 100ms delay between instructions
    }

    continueFromBreakpoint() {
        if (this.simulator.state !== 'paused') {
            console.log('Not paused, cannot continue');
            return;
        }
        
        console.log('Continuing from breakpoint at PC:', this.simulator.programCounter.toString(16));
        
        // Clear any existing interval first
        if (this.runInterval) {
            clearInterval(this.runInterval);
            this.runInterval = null;
        }
        
        // Set proper state
        this.isRunning = true;
        this.simulator.state = 'running';
        this.updateControlButtons();

        this.runInterval = setInterval(() => {
            console.log('Continue interval tick, PC:', this.simulator.programCounter.toString(16), 'state:', this.simulator.state);
            const stepResult = this.simulator.step();
            console.log('Step result:', stepResult, 'new state:', this.simulator.state);
            
            if (!stepResult || this.simulator.state === 'halted' || this.simulator.state === 'paused') {
                if (this.simulator.state === 'paused') {
                    // Hit another breakpoint
                    console.log('Hit another breakpoint at', this.simulator.programCounter.toString(16));
                    this.isRunning = false;
                    clearInterval(this.runInterval);
                    this.runInterval = null;
                    this.addOutput(`Breakpoint hit at ${this.simulator.formatHex(this.simulator.programCounter, 4)}`);
                } else {
                    // Program ended or error
                    this.stopProgram();
                }
                this.updateControlButtons();
            }
            this.updateUI();
            this.updateBreakpointDisplay();
        }, 100);
    }

    stepProgram() {
        console.log('stepProgram called, simulator state:', this.simulator.state);
        
        // If paused at breakpoint, continue stepping
        if (this.simulator.state === 'paused') {
            const currentPC = this.simulator.programCounter;
            const instruction = this.simulator.memory.get(currentPC);
            console.log('Stepping from paused state at PC:', currentPC.toString(16), 'instruction:', instruction);
            
            // Temporarily set to running to allow step execution
            const previousState = this.simulator.state;
            this.simulator.state = 'running';
            console.log('Set state from', previousState, 'to', this.simulator.state);
            const stepResult = this.simulator.step();
            
            console.log('Step result:', stepResult, 'new state after step:', this.simulator.state);
            
            // Handle the result
            if (stepResult || this.simulator.state === 'paused') {
                this.addOutput(`${this.simulator.formatHex(currentPC, 4)}: ${instruction || 'Unknown'}`);
                if (this.simulator.state === 'paused') {
                    this.addOutput(`Breakpoint hit at ${this.simulator.formatHex(this.simulator.programCounter, 4)}`);
                }
            } else if (this.simulator.state === 'halted') {
                this.addOutput(`Program halted at ${this.simulator.formatHex(this.simulator.programCounter, 4)}.`);
            } else {
                // If no breakpoint hit and not halted, set state back to stopped
                if (this.simulator.state === 'running') {
                    this.simulator.state = 'stopped';
                }
                this.addOutput(`${this.simulator.formatHex(currentPC, 4)}: ${instruction || 'Unknown'}`);
            }
            
            this.updateUI();
            this.updateBreakpointDisplay();
            this.updateControlButtons();
            return;
        }
        
        // Restart if program was halted (preserve breakpoints)
        if (this.simulator.state === 'halted') {
            const savedBreakpoints = new Set(this.simulator.breakpoints);
            this.simulator.reset();
            this.simulator.breakpoints = savedBreakpoints;
            this.simulator.state = 'stopped';
        }
        
        // Load program if we're in stopped state
        if (this.simulator.state === 'stopped') {
            const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
            this.simulator.programCounter = startAddr;
            
            // Build address mapping before loading
            this.buildAddressMapping();
            console.log('Address mapping built for step, entries:', this.lineToAddressMap.size);
            
            if (!this.simulator.loadProgram(this.codeEditor.value)) {
                console.log('Failed to load program in step');
                this.updateUI();
                return;
            }
            console.log('Program loaded for step');
        }

        // Store current PC for logging
        const currentPC = this.simulator.programCounter;
        const instruction = this.simulator.memory.get(currentPC);
        console.log('Stepping at PC:', currentPC.toString(16), 'instruction:', instruction);
        
        // Execute one step
        this.simulator.state = 'running'; // Ensure we're in running state
        const stepResult = this.simulator.step();
        console.log('Step result:', stepResult, 'new state:', this.simulator.state);
        
        // Handle the result
        if (stepResult || this.simulator.state === 'paused') {
            this.addOutput(`${this.simulator.formatHex(currentPC, 4)}: ${instruction || 'Unknown'}`);
            if (this.simulator.state === 'paused') {
                this.addOutput(`Breakpoint hit at ${this.simulator.formatHex(this.simulator.programCounter, 4)}`);
            }
        } else if (this.simulator.state === 'halted') {
            this.addOutput(`Program halted at ${this.simulator.formatHex(currentPC, 4)}.`);
        } else {
            // If no breakpoint hit and not halted, set state back to stopped
            if (this.simulator.state === 'running') {
                this.simulator.state = 'stopped';
            }
            this.addOutput(`Step execution failed. State: ${this.simulator.state}`);
        }
        
        this.updateUI();
        this.updateBreakpointDisplay();
        this.updateControlButtons();
    }

    resetSimulator() {
        this.stopProgram();
        
        // Store breakpoints before reset
        const savedBreakpoints = new Set(this.simulator.breakpoints);
        
        this.simulator.reset();
        const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
        this.simulator.programCounter = startAddr;
        this.simulator.state = 'stopped';
        
        // Restore breakpoints
        this.simulator.breakpoints = savedBreakpoints;
        
        this.updateUI();
        this.updateBreakpointDisplay();
        this.addOutput('Simulator reset. Breakpoints preserved.');
    }

    buildAddressMapping() {
        // Clear previous mappings
        this.lineToAddressMap.clear();
        this.addressToLineMap.clear();
        
        const assemblyCode = this.codeEditor.value;
        const lines = assemblyCode.split('\n');
        let address = 0x2000; // Default starting address
        
        // Build line-to-address mapping - match simulator's loadProgram logic exactly
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();
            
            // Skip empty lines
            if (!line) {
                continue;
            }
            
            // Skip comment-only lines (match simulator's filter)
            if (line.startsWith(';')) {
                continue;
            }
            
            // Check if line has address prefix (e.g., "2000 MVI A 05")
            const addressMatch = line.match(/^([0-9A-Fa-f]{4})\s+(.+)$/);
            if (addressMatch) {
                address = parseInt(addressMatch[1], 16);
                line = addressMatch[2];
            }
            
            // Remove inline comments (match simulator logic)
            const commentIndex = line.indexOf(';');
            if (commentIndex !== -1) {
                line = line.substring(0, commentIndex).trim();
            }
            
            // Only map lines with actual instructions
            if (line) {
                // Store mapping (1-based line numbers)
                this.lineToAddressMap.set(i + 1, address);
                this.addressToLineMap.set(address, i + 1);
                console.log('Mapping line', i + 1, 'to address', address.toString(16), ':', line);
                
                // Get instruction size (match simulator's getInstructionSize logic)
                const instruction = line.split(/\s+/)[0].toUpperCase();
                let instructionSize = 1;
                
                if (['MVI', 'LXI', 'LDA', 'STA', 'LHLD', 'SHLD', 'JMP', 'JNZ', 'JZ', 'JNC', 'JC', 'JPO', 'JPE', 'JP', 'JM', 'CALL', 'CNZ', 'CZ', 'CNC', 'CC', 'CPO', 'CPE', 'CP', 'CM'].includes(instruction)) {
                    instructionSize = 3;
                } else if (['ADI', 'ACI', 'SUI', 'SBI', 'ANI', 'XRI', 'ORI', 'CPI', 'IN', 'OUT'].includes(instruction)) {
                    instructionSize = 2;
                }
                
                // Move to next instruction address
                address += instructionSize;
            }
        }
        
        console.log('Address mapping complete. Total mappings:', this.lineToAddressMap.size);
    }

    stopProgram() {
        this.isRunning = false;
        if (this.runInterval) {
            clearInterval(this.runInterval);
            this.runInterval = null;
        }
        if (this.simulator.state === 'running') {
            this.simulator.state = 'stopped';
        }
        this.updateControlButtons();
        this.updateUI();
    }

    updateControlButtons() {
        console.log('Updating control buttons. State:', this.simulator.state, 'isRunning:', this.isRunning);
        
        // Handle paused state specially
        if (this.simulator.state === 'paused') {
            this.runBtn.textContent = 'Continue';
            this.runBtn.disabled = false;
            this.stepBtn.disabled = false;
            this.resetBtn.disabled = false;
            console.log('Set buttons for paused state');
            return;
        }
        
        // Handle other states
        this.runBtn.disabled = this.isRunning;
        this.stepBtn.disabled = this.isRunning;
        this.resetBtn.disabled = this.isRunning;
        
        // Update run button text
        this.runBtn.textContent = 'Run';
    }

    // UI Updates
    updateUI() {
        const state = this.simulator.getState();
        
        // Update registers
        Object.entries(state.registers).forEach(([reg, value]) => {
            if (this.registerInputs[reg]) {
                this.registerInputs[reg].value = this.simulator.formatHex(value, 2);
            }
        });

        // Update flags
        Object.entries(state.flags).forEach(([flag, value]) => {
            if (this.flagInputs[flag]) {
                this.flagInputs[flag].checked = value;
            }
        });

        // Update status
        this.programCounter.textContent = this.simulator.formatHex(state.programCounter, 4);
        this.simulatorState.textContent = state.state.charAt(0).toUpperCase() + state.state.slice(1);
        this.simulatorState.className = `state-${state.state}`;
        this.currentInstruction.textContent = state.currentInstruction || '-';
        this.stepCount.textContent = this.simulator.stepCount || 0;
        this.breakpointCount.textContent = this.simulator.breakpoints.size || 0;

        // Update output
        if (this.simulator.output.length > 0) {
            this.outputConsole.textContent = this.simulator.output.join('\n');
            this.outputConsole.scrollTop = this.outputConsole.scrollHeight;
            this.simulator.output = []; // Clear processed output
        }

        this.updateMemoryDisplay();
        this.updateControlButtons();
    }

    updateRegisterFromInput(reg, value) {
        try {
            const intValue = parseInt(value, 16) || 0;
            this.simulator.registers[reg] = intValue & 0xFF;
        } catch (e) {
            // Invalid hex value, revert
            this.registerInputs[reg].value = this.simulator.formatHex(this.simulator.registers[reg], 2);
        }
    }

    clearRegisters() {
        Object.keys(this.simulator.registers).forEach(reg => {
            this.simulator.registers[reg] = 0;
        });
        this.updateUI();
    }

    // Memory display
    updateMemoryDisplay() {
        const startAddr = parseInt(this.memoryStart.value, 16) || 0x2000;
        const endAddr = startAddr + 0xFF; // Show 256 bytes
        const memoryData = this.simulator.getMemoryRange(startAddr, endAddr);
        
        let html = '';
        for (let addr = startAddr; addr <= endAddr; addr += 16) {
            let rowHtml = `<div class="memory-row">`;
            rowHtml += `<span class="memory-address">${this.simulator.formatHex(addr, 4)}</span>`;
            rowHtml += `<div class="memory-hex">`;
            
            let asciiData = '';
            for (let i = 0; i < 16; i++) {
                const currentAddr = addr + i;
                const value = memoryData.get(currentAddr) || '--';
                rowHtml += `<span class="memory-byte">${value}</span>`;
                
                if (value !== '--') {
                    const intVal = parseInt(value, 16);
                    asciiData += (intVal >= 32 && intVal <= 126) ? String.fromCharCode(intVal) : '.';
                } else {
                    asciiData += '.';
                }
            }
            
            rowHtml += `</div><span class="memory-ascii">${asciiData}</span></div>`;
            html += rowHtml;
        }
        
        this.memoryViewer.innerHTML = html;
    }

    // Code editor line numbers
    updateLineNumbers() {
        const content = this.codeEditor.value;
        const lines = content ? content.split('\n') : [''];
        
        // Clear existing line numbers
        this.lineNumbers.innerHTML = '';
        
        for (let i = 1; i <= lines.length; i++) {
            const lineDiv = document.createElement('div');
            lineDiv.className = 'line-number';
            lineDiv.textContent = i.toString().padStart(2, ' ');
            lineDiv.setAttribute('data-line', i);
            lineDiv.style.cursor = 'pointer';
            lineDiv.style.padding = '0 4px';
            lineDiv.addEventListener('click', (e) => this.handleLineNumberClick(e));
            this.lineNumbers.appendChild(lineDiv);
        }
        
        this.syncLineNumbers();
        this.updateBreakpointDisplay(); // Refresh breakpoint display
    }

    syncLineNumbers() {
        // Ensure exact scroll synchronization
        this.lineNumbers.scrollTop = this.codeEditor.scrollTop;
    }

    clearCode() {
        this.codeEditor.value = '';
        this.updateLineNumbers();
    }

    clearOutputConsole() {
        this.outputConsole.textContent = '';
    }

    addOutput(message) {
        this.outputConsole.textContent += message + '\n';
        this.outputConsole.scrollTop = this.outputConsole.scrollHeight;
    }

    loadExampleCode() {
        const selectedExample = this.exampleSelector.value;
        
        if (!selectedExample) {
            alert('Please select an example from the dropdown first.');
            return;
        }

        const examples = {
            basic: `; Basic Arithmetic Operations
; Tests: ADD, SUB, INR, DCR instructions
; Expected results in comments

MVI A 10    ; A = 10 (hex), should set no flags
MVI B 05    ; B = 05
ADD B       ; A = 15, should set no flags  
SUB B       ; A = 10, should set no flags
INR A       ; A = 11, should set no flags
DCR A       ; A = 10, should set no flags

; Test with larger numbers
MVI A FF    ; A = FF (255)
INR A       ; A = 00, should set Zero and Carry flags
MVI B 01    ; B = 01  
ADD B       ; A = 01, should clear Zero flag

HLT         ; End program`,

            flags: `; Flag Testing Program  
; Tests all flags: Zero, Sign, Parity, Carry, Auxiliary Carry

; Test Zero Flag
MVI A 01    ; A = 01
SUB A       ; A = A - A = 00, sets Zero flag
MVI A 05    ; A = 05, clears Zero flag

; Test Carry Flag  
MVI A FF    ; A = FF (255)
MVI B 01    ; B = 01
ADD B       ; A = 00, sets Zero and Carry flags
MVI A 80    ; A = 80 (128) 
ADD A       ; A = 00, sets Zero and Carry flags

; Test Sign Flag
MVI A 7F    ; A = 7F (127)
MVI B 01    ; B = 01
ADD B       ; A = 80, sets Sign flag (bit 7 = 1)
SUB B       ; A = 7F, clears Sign flag

; Test Auxiliary Carry Flag
MVI A 0F    ; A = 0F (lower nibble = F)
MVI B 01    ; B = 01
ADD B       ; A = 10, sets Auxiliary Carry flag

; Test Parity Flag
MVI A 03    ; A = 03 (binary: 00000011, even parity - 2 ones)
MVI A 07    ; A = 07 (binary: 00000111, odd parity - 3 ones)

; Test INR/DCR (do NOT affect carry flag)
MVI A FF    ; A = FF  
INR A       ; A = 00, sets Zero flag but carry flag unchanged
MVI A 00    ; A = 00
DCR A       ; A = FF, sets Sign flag but carry flag unchanged

HLT         ; End program`,

            memory: `; Memory Operations Test
; Tests: LDA, STA, LHLD, SHLD, LXI

; Store and load single bytes
MVI A 42    ; A = 42
STA 2500    ; Store A at memory 2500
MVI A 00    ; Clear A
LDA 2500    ; Load A from memory 2500 (should be 42)

; Store and load register pairs
LXI H 1234  ; H = 12, L = 34
SHLD 2501   ; Store HL at memory 2501-2502
LXI H 0000  ; Clear HL
LHLD 2501   ; Load HL from memory (should be 1234)

; Memory operations with different addresses
LXI D 5678  ; D = 56, E = 78
SHLD 2510   ; Store HL at 2510
MVI A 99    ; A = 99
STA 2520    ; Store A at 2520
LDA 2520    ; Load back (should be 99)

HLT         ; End program`
        };

        const exampleCode = examples[selectedExample];
        if (exampleCode) {
            this.codeEditor.value = exampleCode;
            this.updateLineNumbers();
            this.addOutput(`Loaded example: ${selectedExample}`);
        }
    }

    // Debugging features
    handleLineNumberClick(e) {
        const lineDiv = e.target;
        const lineNumber = parseInt(lineDiv.getAttribute('data-line'));
        console.log('Line number clicked:', lineNumber);
        
        if (!isNaN(lineNumber)) {
            // Ensure address mapping is built
            if (this.lineToAddressMap.size === 0) {
                this.buildAddressMapping();
            }
            
            const address = this.lineToAddressMap.get(lineNumber);
            console.log('Address for line', lineNumber, ':', address ? address.toString(16) : 'not found');
            
            if (address !== undefined) {
                this.simulator.toggleBreakpoint(address);
                this.updateBreakpointDisplay();
                const isSet = this.simulator.breakpoints.has(address);
                this.addOutput(`Breakpoint ${isSet ? 'set' : 'removed'} at line ${lineNumber} (${this.simulator.formatHex(address, 4)})`);
            } else {
                this.addOutput(`Cannot set breakpoint: No instruction at line ${lineNumber}`);
            }
        }
    }

    clearAllBreakpoints() {
        this.simulator.clearAllBreakpoints();
        this.updateBreakpointDisplay();
    }

    updateBreakpointDisplay() {
        this.breakpointCount.textContent = this.simulator.breakpoints.size;
        
        // Clear existing breakpoint styling
        this.lineNumbers.querySelectorAll('.line-number').forEach(line => {
            line.classList.remove('breakpoint-line');
        });
        
        // Add breakpoint styling
        this.simulator.breakpoints.forEach(address => {
            const lineNumber = this.addressToLineMap.get(address);
            if (lineNumber) {
                const lineElement = this.lineNumbers.querySelector(`[data-line="${lineNumber}"]`);
                if (lineElement) {
                    lineElement.classList.add('breakpoint-line');
                }
            }
        });
    }

    showExecutionHistory() {
        const history = this.simulator.getExecutionHistory();
        this.addOutput('=== Execution History (Last 20 steps) ===');
        history.forEach(entry => {
            this.addOutput(`Step ${entry.stepNumber}: ${this.simulator.formatHex(entry.pc, 4)} - ${entry.instruction}`);
        });
        this.addOutput('=== End of History ===');
    }

    executeDebugCommand() {
        const command = this.debugInput.value.trim().toLowerCase();
        this.debugInput.value = '';
        
        if (!command) return;
        
        this.addOutput(`> ${command}`);
        
        const parts = command.split(' ');
        const cmd = parts[0];
        
        switch (cmd) {
            case 'help':
            case 'h':
                this.showDebugHelp();
                break;
            case 'print':
            case 'p':
                if (parts[1]) {
                    if (parts[1].startsWith('x')) {
                        // Memory address (e.g., 'x2500')
                        const address = parseInt(parts[1].substring(1), 16);
                        this.simulator.printMemory(address);
                    } else {
                        // Register (e.g., 'a', 'b')
                        this.simulator.printRegister(parts[1]);
                    }
                } else {
                    this.addOutput('Usage: print <register> or print x<address>');
                }
                break;
            case 'break':
            case 'b':
                if (parts[1]) {
                    const address = parseInt(parts[1], 16);
                    this.simulator.addBreakpoint(address);
                    this.updateBreakpointDisplay();
                } else {
                    this.addOutput('Usage: break <address>');
                }
                break;
            case 'run':
            case 'r':
                this.runProgram();
                break;
            case 'step':
            case 's':
                this.stepProgram();
                break;
            case 'reset':
                this.resetSimulator();
                break;
            case 'validate':
            case 'v':
                const isValid = this.simulator.validateProgram();
                this.addOutput(isValid ? 'Program validation passed' : 'Program validation failed');
                break;
            case 'clear':
                this.clearOutputConsole();
                break;
            default:
                this.addOutput(`Unknown command: ${cmd}. Type 'help' for available commands.`);
        }
        
        this.updateUI();
    }

    showDebugHelp() {
        this.addOutput('=== Debug Commands ===');
        this.addOutput('help/h - Show this help');
        this.addOutput('print/p <reg> - Print register value (e.g., p a)');
        this.addOutput('print/p x<addr> - Print memory value (e.g., p x2500)');
        this.addOutput('break/b <addr> - Set breakpoint (e.g., b 2004)');
        this.addOutput('run/r - Run program until breakpoint or halt');
        this.addOutput('step/s - Execute one instruction');
        this.addOutput('reset - Reset simulator');
        this.addOutput('validate/v - Validate program syntax');
        this.addOutput('clear - Clear console');
        this.addOutput('======================');
    }
    
    // Handle window resize
    handleWindowResize() {
        this.updateLineNumbers();
        this.updateMemoryDisplay();
    }
    
    // Setup panel observers for dynamic resizing
    setupPanelObservers() {
        // Observe code editor changes to keep line numbers in sync
        const resizeObserver = new ResizeObserver(() => {
            this.syncLineNumbers();
        });
        
        if (this.codeEditor) {
            resizeObserver.observe(this.codeEditor);
        }
    }
    
    // Initialize custom resize handles
    initializeResizeHandles() {
        const rightPanel = document.querySelector('.right-panel');
        let isResizing = false;
        let startX = 0;
        let startWidth = 0;
        
        // Create resize handle
        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        resizeHandle.innerHTML = '⋮⋮';
        rightPanel.appendChild(resizeHandle);
        
        resizeHandle.addEventListener('mousedown', (e) => {
            isResizing = true;
            startX = e.clientX;
            startWidth = parseInt(window.getComputedStyle(rightPanel).width, 10);
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            e.preventDefault();
        });
        
        const handleMouseMove = (e) => {
            if (!isResizing) return;
            const deltaX = startX - e.clientX;
            const newWidth = Math.max(250, Math.min(600, startWidth + deltaX));
            rightPanel.style.flex = `0 0 ${newWidth}px`;
        };
        
        const handleMouseUp = () => {
            isResizing = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }
}

// Initialize the UI when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SimulatorUI();
});
