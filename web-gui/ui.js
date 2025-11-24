// UI Controller for 8085 Simulator
class SimulatorUI {
    constructor() {
        this.simulator = new Simulator8085();
        this.isRunning = false;
        this.runInterval = null;
        this.currentFile = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateUI();
        this.updateLineNumbers();
        this.loadExampleCode();
    }

    initializeElements() {
        // Buttons
        this.newBtn = document.getElementById('newBtn');
        this.openBtn = document.getElementById('openBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.runBtn = document.getElementById('runBtn');
        this.stepBtn = document.getElementById('stepBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.loadExample = document.getElementById('loadExample');
        this.clearCode = document.getElementById('clearCode');
        this.clearRegs = document.getElementById('clearRegs');
        this.refreshMemory = document.getElementById('refreshMemory');
        this.clearOutput = document.getElementById('clearOutput');

        // Inputs
        this.startAddress = document.getElementById('startAddress');
        this.codeEditor = document.getElementById('codeEditor');
        this.fileInput = document.getElementById('fileInput');
        this.memoryStart = document.getElementById('memoryStart');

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
        this.outputConsole = document.getElementById('outputConsole');
        this.lineNumbers = document.getElementById('lineNumbers');
        this.memoryViewer = document.getElementById('memoryViewer');
    }

    setupEventListeners() {
        // File operations
        this.newBtn.addEventListener('click', () => this.newFile());
        this.openBtn.addEventListener('click', () => this.openFile());
        this.saveBtn.addEventListener('click', () => this.saveFile());
        this.fileInput.addEventListener('change', (e) => this.handleFileLoad(e));

        // Execution controls
        this.runBtn.addEventListener('click', () => this.runProgram());
        this.stepBtn.addEventListener('click', () => this.stepProgram());
        this.resetBtn.addEventListener('click', () => this.resetSimulator());
        this.stopBtn.addEventListener('click', () => this.stopProgram());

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
        this.startAddress.addEventListener('input', (e) => this.validateHexInput(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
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
        if (this.isRunning) return;

        const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
        this.simulator.programCounter = startAddr;
        
        if (!this.simulator.loadProgram(this.codeEditor.value)) {
            this.updateUI();
            return;
        }

        this.isRunning = true;
        this.simulator.state = 'running';
        this.updateControlButtons();

        this.runInterval = setInterval(() => {
            if (!this.simulator.step() || this.simulator.state === 'halted') {
                this.stopProgram();
            }
            this.updateUI();
        }, 100); // 100ms delay between instructions
    }

    stepProgram() {
        // Load program if we're in stopped state
        if (this.simulator.state === 'stopped') {
            const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
            this.simulator.programCounter = startAddr;
            
            if (!this.simulator.loadProgram(this.codeEditor.value)) {
                this.updateUI();
                return;
            }
        }

        // Store current PC for logging
        const currentPC = this.simulator.programCounter;
        const instruction = this.simulator.memory.get(currentPC);
        
        // Execute one step
        const success = this.simulator.step();
        this.updateUI();
        
        if (!success) {
            if (this.simulator.state === 'halted') {
                this.addOutput(`Program halted at ${this.simulator.formatHex(currentPC, 4)}.`);
            } else {
                this.addOutput(`Step execution failed. State: ${this.simulator.state}`);
            }
        } else {
            this.addOutput(`${this.simulator.formatHex(currentPC, 4)}: ${instruction || 'Unknown'}`);
        }
    }

    resetSimulator() {
        this.stopProgram();
        this.simulator.reset();
        const startAddr = parseInt(this.startAddress.value, 16) || 0x2000;
        this.simulator.programCounter = startAddr;
        this.simulator.state = 'stopped'; // Ensure we're in stopped state
        this.updateUI();
        this.addOutput('Simulator reset.');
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
    }

    updateControlButtons() {
        this.runBtn.disabled = this.isRunning;
        this.stepBtn.disabled = this.isRunning;
        this.stopBtn.disabled = !this.isRunning;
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
        const lines = this.codeEditor.value.split('\n').length;
        let lineNumbersText = '';
        for (let i = 1; i <= lines; i++) {
            lineNumbersText += i + '\n';
        }
        this.lineNumbers.textContent = lineNumbersText;
    }

    syncLineNumbers() {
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
        const exampleCode = `; Basic Addition Example
MVI A 05    ; Load 5 into register A
MVI B 03    ; Load 3 into register B
ADD B       ; Add B to A (result: 8 in A)
MVI C 02    ; Load 2 into register C
ADD C       ; Add C to A (result: 10 in A)
STA 2500    ; Store result at memory location 2500
HLT         ; Halt the program

; Memory Operations Example
; LDA 2500    ; Load from memory 2500 to A
; INR A       ; Increment A
; STA 2501    ; Store A at memory 2501
; HLT`;

        this.codeEditor.value = exampleCode;
        this.updateLineNumbers();
    }
}

// Initialize the UI when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SimulatorUI();
});