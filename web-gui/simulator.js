// 8085 Simulator Engine
class Simulator8085 {
    constructor() {
        this.reset();
        this.instructions = this.initializeInstructions();
    }

    reset() {
        this.registers = {
            A: 0, B: 0, C: 0, D: 0, E: 0, H: 0, L: 0, F: 0
        };
        this.memory = new Map();
        this.programCounter = 0x2000;
        this.state = 'stopped'; // stopped, running, paused, halted, error
        this.jumped = false;
        this.currentInstruction = '';
        this.output = [];
    }

    initializeInstructions() {
        return {
            // Move instructions
            'MOV': this.MOV.bind(this),
            'MVI': this.MVI.bind(this),
            
            // Arithmetic instructions
            'ADD': this.ADD.bind(this),
            'ADI': this.ADI.bind(this),
            'SUB': this.SUB.bind(this),
            'SUI': this.SUI.bind(this),
            'INR': this.INR.bind(this),
            'DCR': this.DCR.bind(this),
            'INX': this.INX.bind(this),
            'DCX': this.DCX.bind(this),
            
            // Logical instructions
            'CMA': this.CMA.bind(this),
            'CMP': this.CMP.bind(this),
            
            // Jump instructions
            'JMP': this.JMP.bind(this),
            'JZ': this.JZ.bind(this),
            'JNZ': this.JNZ.bind(this),
            'JC': this.JC.bind(this),
            'JNC': this.JNC.bind(this),
            
            // Load/Store instructions
            'LDA': this.LDA.bind(this),
            'STA': this.STA.bind(this),
            'LXI': this.LXI.bind(this),
            
            // Special instructions
            'SET': this.SET.bind(this),
            'HLT': this.HLT.bind(this)
        };
    }

    // Load program from text
    loadProgram(assemblyCode) {
        try {
            this.memory.clear(); // Clear existing program but keep registers
            const lines = assemblyCode.split('\n').filter(line => line.trim() && !line.trim().startsWith(';'));
            let address = this.programCounter;

            for (let line of lines) {
                line = line.trim();
                
                // Check if line has address prefix (e.g., "2000 MVI A 05")
                const addressMatch = line.match(/^([0-9A-Fa-f]{4})\s+(.+)$/);
                if (addressMatch) {
                    address = parseInt(addressMatch[1], 16);
                    line = addressMatch[2];
                }

                // Remove comments
                const commentIndex = line.indexOf(';');
                if (commentIndex !== -1) {
                    line = line.substring(0, commentIndex).trim();
                }

                if (line) {
                    this.memory.set(address, line);
                    const instructionSize = this.getInstructionSize(line);
                    address++;
                    
                    // Mark additional bytes for multi-byte instructions
                    for (let i = 1; i < instructionSize; i++) {
                        this.memory.set(address, ' ');
                        address++;
                    }
                }
            }
            
            this.output.push(`Program loaded. ${this.memory.size} memory locations used.`);
            this.state = 'stopped';
            return true;
        } catch (error) {
            this.output.push(`Load error: ${error.message}`);
            return false;
        }
    }

    // Get instruction size in bytes
    getInstructionSize(instruction) {
        const parts = instruction.split(/\s+/);
        const opcode = parts[0].toUpperCase();
        
        const multiByteInstructions = {
            'MVI': 2, 'ADI': 2, 'SUI': 2, 'LXI': 3, 'JMP': 3,
            'JC': 3, 'JNC': 3, 'JZ': 3, 'JNZ': 3, 'LDA': 3,
            'STA': 3, 'SET': 3
        };
        
        return multiByteInstructions[opcode] || 1;
    }

    // Execute single step
    step() {
        if (this.state === 'halted' || this.state === 'error') {
            return false;
        }

        const instruction = this.memory.get(this.programCounter);
        if (!instruction) {
            this.state = 'error';
            this.output.push(`No instruction at address ${this.formatHex(this.programCounter, 4)}`);
            return false;
        }

        this.currentInstruction = instruction;
        
        try {
            this.executeInstruction(instruction);
            if (!this.jumped) {
                this.programCounter += this.getInstructionSize(instruction);
                // Skip over multi-byte instruction padding
                while (this.memory.get(this.programCounter) === ' ' && this.programCounter < 0xFFFF) {
                    this.programCounter++;
                }
            }
            this.jumped = false;
            
            if (this.state === 'halted') {
                this.output.push('Program halted.');
                return false;
            }
            
            // Set state to paused if we're stepping
            if (this.state !== 'running') {
                this.state = 'paused';
            }
            
            return true;
        } catch (error) {
            this.state = 'error';
            this.output.push(`Execution error: ${error.message}`);
            return false;
        }
    }

    // Execute instruction
    executeInstruction(instruction) {
        const parts = instruction.split(/\s+/);
        const opcode = parts[0].toUpperCase();
        
        if (this.instructions[opcode]) {
            this.instructions[opcode](parts.slice(1));
        } else {
            throw new Error(`Unknown instruction: ${opcode}`);
        }
    }

    // Get the previous PC for a given instruction (helper for UI)
    getPreviousPC(instruction) {
        return this.programCounter - this.getInstructionSize(instruction);
    }

    // Instruction implementations
    MOV(args) {
        const dest = args[0];
        const src = args[1];
        this.registers[dest] = this.registers[src];
    }

    MVI(args) {
        const reg = args[0];
        const value = this.parseHex(args[1]);
        this.registers[reg] = value;
    }

    ADD(args) {
        const reg = args[0];
        const result = this.registers.A + this.registers[reg];
        this.updateFlags(result);
        this.registers.A = result & 0xFF;
    }

    ADI(args) {
        const value = this.parseHex(args[0]);
        const result = this.registers.A + value;
        this.updateFlags(result);
        this.registers.A = result & 0xFF;
    }

    SUB(args) {
        const reg = args[0];
        const result = this.registers.A - this.registers[reg];
        this.updateFlags(result);
        this.registers.A = result & 0xFF;
    }

    SUI(args) {
        const value = this.parseHex(args[0]);
        const result = this.registers.A - value;
        this.updateFlags(result);
        this.registers.A = result & 0xFF;
    }

    INR(args) {
        const reg = args[0];
        this.registers[reg] = (this.registers[reg] + 1) & 0xFF;
        this.updateFlags(this.registers[reg]);
    }

    DCR(args) {
        const reg = args[0];
        this.registers[reg] = (this.registers[reg] - 1) & 0xFF;
        this.updateFlags(this.registers[reg]);
    }

    INX(args) {
        const reg = args[0];
        if (reg === 'B') {
            let bc = (this.registers.B << 8) | this.registers.C;
            bc = (bc + 1) & 0xFFFF;
            this.registers.B = (bc >> 8) & 0xFF;
            this.registers.C = bc & 0xFF;
        } else if (reg === 'D') {
            let de = (this.registers.D << 8) | this.registers.E;
            de = (de + 1) & 0xFFFF;
            this.registers.D = (de >> 8) & 0xFF;
            this.registers.E = de & 0xFF;
        } else if (reg === 'H') {
            let hl = (this.registers.H << 8) | this.registers.L;
            hl = (hl + 1) & 0xFFFF;
            this.registers.H = (hl >> 8) & 0xFF;
            this.registers.L = hl & 0xFF;
        }
    }

    DCX(args) {
        const reg = args[0];
        if (reg === 'B') {
            let bc = (this.registers.B << 8) | this.registers.C;
            bc = (bc - 1) & 0xFFFF;
            this.registers.B = (bc >> 8) & 0xFF;
            this.registers.C = bc & 0xFF;
        } else if (reg === 'D') {
            let de = (this.registers.D << 8) | this.registers.E;
            de = (de - 1) & 0xFFFF;
            this.registers.D = (de >> 8) & 0xFF;
            this.registers.E = de & 0xFF;
        } else if (reg === 'H') {
            let hl = (this.registers.H << 8) | this.registers.L;
            hl = (hl - 1) & 0xFFFF;
            this.registers.H = (hl >> 8) & 0xFF;
            this.registers.L = hl & 0xFF;
        }
    }

    CMA() {
        this.registers.A = (~this.registers.A) & 0xFF;
    }

    CMP(args) {
        const reg = args[0];
        const result = this.registers.A - this.registers[reg];
        this.updateFlags(result);
    }

    JMP(args) {
        const address = this.parseHex(args[0]);
        this.programCounter = address;
        this.jumped = true;
    }

    JZ(args) {
        if (this.getFlag('Z')) {
            this.JMP(args);
        }
    }

    JNZ(args) {
        if (!this.getFlag('Z')) {
            this.JMP(args);
        }
    }

    JC(args) {
        if (this.getFlag('CY')) {
            this.JMP(args);
        }
    }

    JNC(args) {
        if (!this.getFlag('CY')) {
            this.JMP(args);
        }
    }

    LDA(args) {
        const address = this.parseHex(args[0]);
        const value = this.memory.get(address) || '00';
        this.registers.A = this.parseHex(value);
    }

    STA(args) {
        const address = this.parseHex(args[0]);
        this.memory.set(address, this.formatHex(this.registers.A, 2));
    }

    LXI(args) {
        const reg = args[0];
        const value = this.parseHex(args[1]);
        
        if (reg === 'B') {
            this.registers.B = (value >> 8) & 0xFF;
            this.registers.C = value & 0xFF;
        } else if (reg === 'D') {
            this.registers.D = (value >> 8) & 0xFF;
            this.registers.E = value & 0xFF;
        } else if (reg === 'H') {
            this.registers.H = (value >> 8) & 0xFF;
            this.registers.L = value & 0xFF;
        }
    }

    SET(args) {
        const address = this.parseHex(args[0]);
        const value = args[1];
        this.memory.set(address, value);
    }

    HLT() {
        this.state = 'halted';
    }

    // Flag operations
    updateFlags(result) {
        // Zero flag
        this.setFlag('Z', (result & 0xFF) === 0);
        
        // Sign flag
        this.setFlag('S', (result & 0x80) !== 0);
        
        // Carry flag
        this.setFlag('CY', result > 0xFF || result < 0);
        
        // Parity flag
        const bits = (result & 0xFF).toString(2).split('1').length - 1;
        this.setFlag('P', bits % 2 === 0);
        
        // Auxiliary carry (simplified)
        this.setFlag('AC', (result & 0x10) !== 0);
    }

    setFlag(flag, value) {
        const flagBits = { S: 7, Z: 6, AC: 4, P: 2, CY: 0 };
        if (value) {
            this.registers.F |= (1 << flagBits[flag]);
        } else {
            this.registers.F &= ~(1 << flagBits[flag]);
        }
    }

    getFlag(flag) {
        const flagBits = { S: 7, Z: 6, AC: 4, P: 2, CY: 0 };
        return (this.registers.F & (1 << flagBits[flag])) !== 0;
    }

    // Utility functions
    parseHex(str) {
        if (typeof str === 'string') {
            return parseInt(str, 16);
        }
        return str;
    }

    formatHex(value, digits) {
        return value.toString(16).toUpperCase().padStart(digits, '0');
    }

    // Get state for UI
    getState() {
        return {
            registers: { ...this.registers },
            programCounter: this.programCounter,
            state: this.state,
            currentInstruction: this.currentInstruction,
            flags: {
                S: this.getFlag('S'),
                Z: this.getFlag('Z'),
                AC: this.getFlag('AC'),
                P: this.getFlag('P'),
                CY: this.getFlag('CY')
            }
        };
    }

    getMemoryRange(startAddr, endAddr) {
        const result = new Map();
        for (let addr = startAddr; addr <= endAddr; addr++) {
            if (this.memory.has(addr)) {
                result.set(addr, this.memory.get(addr));
            }
        }
        return result;
    }
}