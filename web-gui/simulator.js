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
        this.breakpoints = new Set();
        this.debugMode = false;
        this.stepCount = 0;
        this.executionHistory = [];
        this.labels = new Map(); // Store label name -> address mapping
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
            'LHLD': this.LHLD.bind(this),
            'SHLD': this.SHLD.bind(this),
            'STAX': this.STAX.bind(this),
            'XCHG': this.XCHG.bind(this),
            
            // Double arithmetic
            'DAD': this.DAD.bind(this),
            
            // Special instructions
            'SET': this.SET.bind(this),
            'HLT': this.HLT.bind(this)
        };
    }

    // Load program from text
    loadProgram(assemblyCode) {
        try {
            this.memory.clear(); // Clear existing program but keep registers
            this.labels.clear(); // Clear existing labels
            const lines = assemblyCode.split('\n').filter(line => line.trim() && !line.trim().startsWith(';'));
            let address = this.programCounter;

            // First pass: collect labels
            let currentAddress = this.programCounter;
            for (let line of lines) {
                line = line.trim();
                
                // Check if line has address prefix (e.g., "2000 MVI A 05")
                const addressMatch = line.match(/^([0-9A-Fa-f]{4})\s+(.+)$/);
                if (addressMatch) {
                    currentAddress = parseInt(addressMatch[1], 16);
                    line = addressMatch[2];
                }

                // Remove comments
                const commentIndex = line.indexOf(';');
                if (commentIndex !== -1) {
                    line = line.substring(0, commentIndex).trim();
                }

                if (line) {
                    // Check for labels (lines ending with : or containing label:instruction)
                    if (line.endsWith(':')) {
                        const labelName = line.substring(0, line.length - 1).trim();
                        this.labels.set(labelName, currentAddress);
                        // Don't increment address for standalone labels
                    } else if (line.includes(':')) {
                        // Handle labels on the same line as instructions (LABEL: INSTRUCTION)
                        const colonIndex = line.indexOf(':');
                        const labelName = line.substring(0, colonIndex).trim();
                        const instruction = line.substring(colonIndex + 1).trim();
                        this.labels.set(labelName, currentAddress);
                        if (instruction) {
                            const instructionSize = this.getInstructionSize(instruction);
                            currentAddress += instructionSize;
                        }
                    } else {
                        const instructionSize = this.getInstructionSize(line);
                        currentAddress += instructionSize;
                    }
                }
            }

            // Second pass: load instructions and resolve labels
            address = this.programCounter;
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
                    // Handle labels on the same line as instructions (LABEL: INSTRUCTION)  
                    if (line.includes(':') && !line.endsWith(':')) {
                        const colonIndex = line.indexOf(':');
                        const labelName = line.substring(0, colonIndex).trim();
                        const instruction = line.substring(colonIndex + 1).trim();
                        
                        if (instruction) {
                            // Store only the instruction part, not the label
                            line = this.resolveLabelReferences(instruction);
                            this.memory.set(address, line);
                            const instructionSize = this.getInstructionSize(line);
                            address++;
                            
                            // Mark additional bytes for multi-byte instructions
                            for (let i = 1; i < instructionSize; i++) {
                                this.memory.set(address, ' ');
                                address++;
                            }
                        }
                    } else if (line.endsWith(':')) {
                        // Skip standalone labels in second pass
                        continue;
                    } else {
                        // Regular instruction without label
                        line = this.resolveLabelReferences(line);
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
            }
            
            this.output.push(`Program loaded. ${this.memory.size} memory locations used. ${this.labels.size} labels found.`);
            this.state = 'stopped';
            return true;
        } catch (error) {
            this.output.push(`Load error: ${error.message}`);
            return false;
        }
    }

    // Resolve label references in jump instructions
    resolveLabelReferences(instruction) {
        const parts = instruction.split(/\s+/);
        const opcode = parts[0].toUpperCase();
        
        // Check if this is a jump instruction that might use labels
        const jumpInstructions = ['JMP', 'JZ', 'JNZ', 'JC', 'JNC', 'JPO', 'JPE', 'JP', 'JM', 'CALL', 'CNZ', 'CZ', 'CNC', 'CC', 'CPO', 'CPE', 'CP', 'CM'];
        
        if (jumpInstructions.includes(opcode) && parts[1]) {
            const target = parts[1];
            // Check if target is a label (not a hex address)
            if (!/^[0-9A-Fa-f]+$/i.test(target) && this.labels.has(target)) {
                const address = this.labels.get(target);
                parts[1] = this.formatHex(address, 4);
                return parts.join(' ');
            }
        }
        
        return instruction;
    }

    // Get instruction size in bytes
    getInstructionSize(instruction) {
        const parts = instruction.split(/\s+/);
        const opcode = parts[0].toUpperCase();
        
        const multiByteInstructions = {
            'MVI': 2, 'ADI': 2, 'SUI': 2, 'LXI': 3, 'JMP': 3,
            'JC': 3, 'JNC': 3, 'JZ': 3, 'JNZ': 3, 'LDA': 3,
            'STA': 3, 'LHLD': 3, 'SHLD': 3, 'SET': 3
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
        this.stepCount++;
        
        // Add to execution history
        this.executionHistory.push({
            pc: this.programCounter,
            instruction: instruction,
            stepNumber: this.stepCount,
            registers: { ...this.registers }
        });
        
        try {
            // Execute the instruction first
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
            
            // Check for breakpoint AFTER moving to next instruction
            if (this.breakpoints.has(this.programCounter) && this.state === 'running') {
                this.state = 'paused';
                this.output.push(`Breakpoint hit at ${this.formatHex(this.programCounter, 4)}`);
                return false;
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
        // Handle instructions that might have labels on the same line
        let cleanInstruction = instruction;
        
        // If instruction contains a label (LABEL: INSTRUCTION), extract just the instruction part
        const labelMatch = instruction.match(/^([A-Za-z_][A-Za-z0-9_]*):(.+)$/);
        if (labelMatch) {
            cleanInstruction = labelMatch[2].trim();
        }
        
        const parts = cleanInstruction.split(/\s+/);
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
        if (!args || args.length < 2) {
            throw new Error('MOV requires 2 arguments: MOV dest, src');
        }
        const dest = args[0];
        const src = args[1];
        if (!this.registers.hasOwnProperty(dest) || !this.registers.hasOwnProperty(src)) {
            throw new Error(`Invalid register: ${dest} or ${src}. Valid registers: A, B, C, D, E, H, L`);
        }
        this.registers[dest] = this.registers[src];
    }

    MVI(args) {
        if (!args || args.length < 2) {
            throw new Error('MVI requires 2 arguments: MVI reg, value');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const value = this.parseHex(args[1]);
        this.registers[reg] = value & 0xFF;
    }

    ADD(args) {
        if (!args || args.length < 1) {
            throw new Error('ADD requires 1 argument: ADD reg');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const regValue = this.registers[reg];
        const result = this.registers.A + regValue;
        
        // Calculate auxiliary carry (carry from bit 3 to bit 4)
        const auxCarry = ((this.registers.A & 0x0F) + (regValue & 0x0F)) > 0x0F;
        
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.registers.A = result & 0xFF;
    }

    ADI(args) {
        if (!args || args.length < 1) {
            throw new Error('ADI requires 1 argument: ADI value');
        }
        const value = this.parseHex(args[0]);
        const result = this.registers.A + value;
        
        // Calculate auxiliary carry
        const auxCarry = ((this.registers.A & 0x0F) + (value & 0x0F)) > 0x0F;
        
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.registers.A = result & 0xFF;
    }

    SUB(args) {
        if (!args || args.length < 1) {
            throw new Error('SUB requires 1 argument: SUB reg');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const regValue = this.registers[reg];
        const result = this.registers.A - regValue;
        
        // Calculate auxiliary carry (borrow from bit 4 to bit 3)
        const auxCarry = (this.registers.A & 0x0F) < (regValue & 0x0F);
        
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.registers.A = result & 0xFF;
    }

    SUI(args) {
        if (!args || args.length < 1) {
            throw new Error('SUI requires 1 argument: SUI value');
        }
        const value = this.parseHex(args[0]);
        const result = this.registers.A - value;
        
        // Calculate auxiliary carry (borrow)
        const auxCarry = (this.registers.A & 0x0F) < (value & 0x0F);
        
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.registers.A = result & 0xFF;
    }

    INR(args) {
        if (!args || args.length < 1) {
            throw new Error('INR requires 1 argument: INR reg');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const originalValue = this.registers[reg];
        const result = originalValue + 1;
        
        // Calculate auxiliary carry for INR
        const auxCarry = (originalValue & 0x0F) === 0x0F;
        
        this.registers[reg] = result & 0xFF;
        
        // INR affects all flags except carry flag
        const originalCarry = this.getFlag('CY');
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.setFlag('CY', originalCarry); // Restore carry flag
    }

    DCR(args) {
        if (!args || args.length < 1) {
            throw new Error('DCR requires 1 argument: DCR reg');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const originalValue = this.registers[reg];
        const result = originalValue - 1;
        
        // Calculate auxiliary carry (borrow) for DCR
        const auxCarry = (originalValue & 0x0F) === 0x00;
        
        this.registers[reg] = result & 0xFF;
        
        // DCR affects all flags except carry flag
        const originalCarry = this.getFlag('CY');
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        this.setFlag('CY', originalCarry); // Restore carry flag
    }

    INX(args) {
        if (!args || args.length < 1) {
            throw new Error('INX requires 1 argument: INX reg (B, D, or H)');
        }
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
        } else {
            throw new Error(`Invalid register pair for INX: ${reg}. Valid pairs: B, D, H`);
        }
    }

    DCX(args) {
        if (!args || args.length < 1) {
            throw new Error('DCX requires 1 argument: DCX reg (B, D, or H)');
        }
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
        } else {
            throw new Error(`Invalid register pair for DCX: ${reg}. Valid pairs: B, D, H`);
        }
    }

    CMA() {
        this.registers.A = (~this.registers.A) & 0xFF;
        // CMA affects all flags except carry
        const originalCarry = this.getFlag('CY');
        this.updateFlags(this.registers.A);
        // CMA sets auxiliary carry flag
        this.setFlag('AC', true);
        this.setFlag('CY', originalCarry); // Restore carry flag
    }

    CMP(args) {
        if (!args || args.length < 1) {
            throw new Error('CMP requires 1 argument: CMP reg');
        }
        const reg = args[0];
        if (!this.registers.hasOwnProperty(reg)) {
            throw new Error(`Invalid register: ${reg}. Valid registers: A, B, C, D, E, H, L`);
        }
        const regValue = this.registers[reg];
        const result = this.registers.A - regValue;
        
        // Calculate auxiliary carry (borrow) for comparison
        const auxCarry = (this.registers.A & 0x0F) < (regValue & 0x0F);
        
        this.updateFlags(result);
        this.setFlag('AC', auxCarry);
        // Note: CMP doesn't modify A register, only sets flags
    }

    JMP(args) {
        if (!args || args.length < 1) {
            throw new Error('JMP requires 1 argument: JMP address');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFF) {
            throw new Error(`Invalid jump address: ${this.formatHex(address, 4)}`);
        }
        this.programCounter = address;
        this.jumped = true;
    }

    JZ(args) {
        if (!args || args.length < 1) {
            throw new Error('JZ requires 1 argument: JZ address');
        }
        if (this.getFlag('Z')) {
            this.JMP(args);
        }
    }

    JNZ(args) {
        if (!args || args.length < 1) {
            throw new Error('JNZ requires 1 argument: JNZ address');
        }
        if (!this.getFlag('Z')) {
            this.JMP(args);
        }
    }

    JC(args) {
        if (!args || args.length < 1) {
            throw new Error('JC requires 1 argument: JC address');
        }
        if (this.getFlag('CY')) {
            this.JMP(args);
        }
    }

    JNC(args) {
        if (!args || args.length < 1) {
            throw new Error('JNC requires 1 argument: JNC address');
        }
        if (!this.getFlag('CY')) {
            this.JMP(args);
        }
    }

    LDA(args) {
        if (!args || args.length < 1) {
            throw new Error('LDA requires 1 argument: LDA address');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFF) {
            throw new Error(`Invalid memory address: ${this.formatHex(address, 4)}`);
        }
        const value = this.memory.get(address) || '00';
        this.registers.A = this.parseHex(value);
    }

    STA(args) {
        if (!args || args.length < 1) {
            throw new Error('STA requires 1 argument: STA address');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFF) {
            throw new Error(`Invalid memory address: ${this.formatHex(address, 4)}`);
        }
        this.memory.set(address, this.formatHex(this.registers.A, 2));
    }

    LXI(args) {
        if (!args || args.length < 2) {
            throw new Error('LXI requires 2 arguments: LXI reg, value');
        }
        const reg = args[0];
        const value = this.parseHex(args[1]);
        if (value < 0 || value > 0xFFFF) {
            throw new Error(`Invalid 16-bit value: ${this.formatHex(value, 4)}`);
        }
        
        if (reg === 'B') {
            this.registers.B = (value >> 8) & 0xFF;
            this.registers.C = value & 0xFF;
        } else if (reg === 'D') {
            this.registers.D = (value >> 8) & 0xFF;
            this.registers.E = value & 0xFF;
        } else if (reg === 'H') {
            this.registers.H = (value >> 8) & 0xFF;
            this.registers.L = value & 0xFF;
        } else {
            throw new Error(`Invalid register pair for LXI: ${reg}. Valid pairs: B, D, H`);
        }
    }

    SET(args) {
        if (!args || args.length < 2) {
            throw new Error('SET requires 2 arguments: SET address, value');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFF) {
            throw new Error(`Invalid memory address: ${this.formatHex(address, 4)}`);
        }
        const value = args[1];
        this.memory.set(address, value);
    }

    LHLD(args) {
        if (!args || args.length < 1) {
            throw new Error('LHLD requires 1 argument: LHLD address');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFE) {
            throw new Error(`Invalid memory address: ${this.formatHex(address, 4)} (must allow address+1)`);
        }
        const lowByte = this.memory.get(address) || '00';
        const highByte = this.memory.get(address + 1) || '00';
        this.registers.L = this.parseHex(lowByte);
        this.registers.H = this.parseHex(highByte);
    }

    SHLD(args) {
        if (!args || args.length < 1) {
            throw new Error('SHLD requires 1 argument: SHLD address');
        }
        const address = this.parseHex(args[0]);
        if (address < 0 || address > 0xFFFE) {
            throw new Error(`Invalid memory address: ${this.formatHex(address, 4)} (must allow address+1)`);
        }
        this.memory.set(address, this.formatHex(this.registers.L, 2));
        this.memory.set(address + 1, this.formatHex(this.registers.H, 2));
    }

    STAX(args) {
        if (!args || args.length < 1) {
            throw new Error('STAX requires 1 argument: STAX reg (B, D, or H)');
        }
        const reg = args[0];
        let address;
        if (reg === 'B') {
            address = (this.registers.B << 8) | this.registers.C;
        } else if (reg === 'D') {
            address = (this.registers.D << 8) | this.registers.E;
        } else if (reg === 'H') {
            address = (this.registers.H << 8) | this.registers.L;
        } else {
            throw new Error(`Invalid register pair for STAX: ${reg}. Valid pairs: B, D, H`);
        }
        if (address < 0 || address > 0xFFFF) {
            throw new Error(`Invalid memory address from register pair: ${this.formatHex(address, 4)}`);
        }
        this.memory.set(address, this.formatHex(this.registers.A, 2));
    }

    XCHG() {
        const tempH = this.registers.H;
        const tempL = this.registers.L;
        this.registers.H = this.registers.D;
        this.registers.L = this.registers.E;
        this.registers.D = tempH;
        this.registers.E = tempL;
    }

    DAD(args) {
        if (!args || args.length < 1) {
            throw new Error('DAD requires 1 argument: DAD reg (B, D, or H)');
        }
        const reg = args[0];
        let hl = (this.registers.H << 8) | this.registers.L;
        let value;
        
        if (reg === 'B') {
            value = (this.registers.B << 8) | this.registers.C;
        } else if (reg === 'D') {
            value = (this.registers.D << 8) | this.registers.E;
        } else if (reg === 'H') {
            value = (this.registers.H << 8) | this.registers.L;
        } else {
            throw new Error(`Invalid register pair for DAD: ${reg}. Valid pairs: B, D, H`);
        }
        
        const result = hl + value;
        this.setFlag('CY', result > 0xFFFF);
        
        const finalResult = result & 0xFFFF;
        this.registers.H = (finalResult >> 8) & 0xFF;
        this.registers.L = finalResult & 0xFF;
    }

    HLT() {
        this.state = 'halted';
    }

    // Flag operations
    updateFlags(result) {
        // Zero flag - set if result is zero
        this.setFlag('Z', (result & 0xFF) === 0);
        
        // Sign flag - set if bit 7 is set (negative in signed representation)
        this.setFlag('S', (result & 0x80) !== 0);
        
        // Carry flag - set if result overflows 8-bit range
        this.setFlag('CY', result > 0xFF || result < 0);
        
        // Parity flag - set if even number of 1 bits in result
        const maskedResult = result & 0xFF;
        // Count the number of 1 bits correctly
        let bits = 0;
        let n = maskedResult;
        while (n) {
            bits += n & 1;
            n >>= 1;
        }
        this.setFlag('P', bits % 2 === 0);
        
        // Auxiliary carry flag - set if carry from bit 3 to bit 4
        // For now, simplified implementation
        this.setFlag('AC', false); // Will be properly implemented per instruction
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
            const parsed = parseInt(str, 16);
            if (isNaN(parsed)) {
                throw new Error(`Invalid hex value: ${str}`);
            }
            return parsed;
        }
        if (typeof str === 'number') {
            return str;
        }
        throw new Error(`Invalid value type for parseHex: ${typeof str}`);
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

    // Breakpoint management
    addBreakpoint(address) {
        this.breakpoints.add(address);
        this.output.push(`Breakpoint added at ${this.formatHex(address, 4)}`);
    }

    removeBreakpoint(address) {
        this.breakpoints.delete(address);
        this.output.push(`Breakpoint removed from ${this.formatHex(address, 4)}`);
    }

    toggleBreakpoint(address) {
        if (this.breakpoints.has(address)) {
            this.removeBreakpoint(address);
        } else {
            this.addBreakpoint(address);
        }
    }

    clearAllBreakpoints() {
        this.breakpoints.clear();
        this.output.push('All breakpoints cleared');
    }

    // Debug utilities
    getExecutionHistory() {
        return this.executionHistory.slice(-20); // Last 20 steps
    }

    printRegister(reg) {
        if (this.registers.hasOwnProperty(reg.toUpperCase())) {
            const value = this.registers[reg.toUpperCase()];
            this.output.push(`${reg.toUpperCase()}: ${this.formatHex(value, 2)}`);
        } else {
            this.output.push(`Invalid register: ${reg}`);
        }
    }

    printMemory(address) {
        const value = this.memory.get(address) || '00';
        this.output.push(`${this.formatHex(address, 4)}: ${value}`);
    }

    // Memory validation like C++ version
    validateProgram() {
        let hasHLT = false;
        const errors = [];
        
        for (const [address, instruction] of this.memory) {
            if (instruction === 'HLT') {
                hasHLT = true;
            }
            
            if (address > 0xFFFF) {
                errors.push(`Memory out of bounds at ${this.formatHex(address, 4)}`);
            }
            
            // Basic instruction validation
            try {
                if (instruction !== ' ' && instruction !== '') {
                    const parts = instruction.split(/\s+/);
                    const opcode = parts[0].toUpperCase();
                    if (!this.instructions[opcode]) {
                        errors.push(`Unknown instruction '${opcode}' at ${this.formatHex(address, 4)}`);
                    }
                }
            } catch (e) {
                errors.push(`Syntax error at ${this.formatHex(address, 4)}: ${e.message}`);
            }
        }
        
        if (!hasHLT) {
            errors.push('No HLT instruction found in program');
        }
        
        if (errors.length > 0) {
            this.output.push(...errors);
            return false;
        }
        
        return true;
    }
}
