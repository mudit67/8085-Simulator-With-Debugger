#include "simulator_core.h"
#include "validate.h"
#include "arithmetic.h"
#include "loading.h"
#include "logical.h"
#include "branching.h"
#include "utils.h"

#include <QDebug>
#include <QStringList>
#include <QRegularExpression>
#include <sstream>

SimulatorCore::SimulatorCore(QObject *parent)
    : QObject(parent)
    , m_state(Stopped)
    , m_jumped(false)
    , m_startAddress(0x2000)
    , m_executionTimer(new QTimer(this))
{
    // Initialize registers
    register_8bit A={0}, F={0}, B={0}, C={0}, D={0}, E={0}, H={0}, L={0};
    m_registers = {{"A",A},{"F",F},{"B",B},{"C",C},{"D",D},{"E",E},{"H",H},{"L",L}};
    
    // Setup execution timer for step-by-step execution
    m_executionTimer->setSingleShot(true);
    connect(m_executionTimer, &QTimer::timeout, this, &SimulatorCore::executionStep);
}

SimulatorCore::~SimulatorCore()
{
    stopExecution();
}

bool SimulatorCore::loadProgram(const QString &assemblyCode)
{
    clearProgram();
    
    QStringList lines = assemblyCode.split('\n', Qt::SkipEmptyParts);
    int address = m_startAddress;
    
    for (const QString &line : lines) {
        QString trimmedLine = line.trimmed();
        if (trimmedLine.isEmpty() || trimmedLine.startsWith(';')) {
            continue; // Skip empty lines and comments
        }
        
        // Check if line has address prefix (format: "2000 MVI A 05")
        QRegularExpression addressPattern("^([0-9A-Fa-f]{4})\\s+(.+)$");
        QRegularExpressionMatch match = addressPattern.match(trimmedLine);
        
        if (match.hasMatch()) {
            address = match.captured(1).toInt(nullptr, 16);
            trimmedLine = match.captured(2);
        }
        
        if (!parseInstruction(trimmedLine, address)) {
            m_lastError = QString("Syntax error at address %1: %2")
                         .arg(address, 4, 16, QChar('0')).arg(trimmedLine);
            return false;
        }
        
        address++;
    }
    
    if (!validateProgram()) {
        return false;
    }
    
    setState(Stopped);
    emit programLoaded();
    return true;
}

bool SimulatorCore::loadProgramFromFile(const QString &filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        m_lastError = QString("Cannot open file: %1").arg(filePath);
        return false;
    }
    
    QString content = QString::fromUtf8(file.readAll());
    return loadProgram(content);
}

void SimulatorCore::clearProgram()
{
    m_memory.clear();
    m_breakpoints.clear();
    resetSimulator();
}

bool SimulatorCore::parseInstruction(const QString &instruction, int address)
{
    std::string stdInstruction = qStringToStdString(instruction);
    
    // Validate instruction format
    if (!validateCommand(stdInstruction)) {
        return false;
    }
    
    // Store instruction in memory
    m_memory[address] = stdInstruction;
    
    // Handle multi-byte instructions (update program counter accordingly)
    std::map<std::string, int> multiByteInstructions = {
        {"MVI", 2}, {"ADI", 2}, {"SUI", 2}, {"LXI", 3}, {"JMP", 3},
        {"JC", 3}, {"JNC", 3}, {"JZ", 3}, {"JNZ", 3}, {"LDA", 3},
        {"STA", 3}, {"LHLD", 3}, {"SHLD", 3}, {"SET", 4}
    };
    
    std::string command = parseCommand(stdInstruction);
    auto it = multiByteInstructions.find(command);
    if (it != multiByteInstructions.end()) {
        for (int i = 1; i < it->second; i++) {
            m_memory[address + i] = " "; // Mark as used
        }
    }
    
    return true;
}

bool SimulatorCore::validateProgram()
{
    return validateMemory(m_memory);
}

void SimulatorCore::runProgram(int startAddress)
{
    if (m_state == Running) {
        return;
    }
    
    m_startAddress = startAddress;
    auto it = m_memory.find(m_startAddress);
    if (it == m_memory.end()) {
        m_lastError = QString("No instruction found at address %1")
                     .arg(m_startAddress, 4, 16, QChar('0'));
        emit errorOccurred(m_lastError);
        return;
    }
    
    m_programCounter = it;
    setState(Running);
    
    // Start execution
    executionStep();
}

void SimulatorCore::stepProgram()
{
    if (m_state == Stopped && !m_memory.empty()) {
        auto it = m_memory.find(m_startAddress);
        if (it != m_memory.end()) {
            m_programCounter = it;
            setState(Paused);
        }
    }
    
    if (m_state == Running || m_state == Paused) {
        executionStep();
        if (m_state == Running) {
            setState(Paused);
        }
    }
}

void SimulatorCore::executionStep()
{
    if (m_programCounter == m_memory.end()) {
        setState(Halted);
        emit executionFinished();
        return;
    }
    
    // Check for breakpoint
    if (m_breakpoints.contains(m_programCounter->first)) {
        setState(Paused);
        emit breakpointHit(m_programCounter->first);
        return;
    }
    
    // Check for HLT instruction
    if (m_programCounter->second == "HLT") {
        setState(Halted);
        emit executionFinished();
        return;
    }
    
    try {
        // Execute current instruction
        execute(m_programCounter->second);
        
        // Update program counter
        updateProgramCounter();
        
        // Emit state changes
        emitRegisterChanges();
        updateFlags();
        emit pcChanged(m_programCounter != m_memory.end() ? m_programCounter->first : -1);
        
        // Continue execution if running
        if (m_state == Running && m_programCounter != m_memory.end()) {
            m_executionTimer->start(100); // 100ms delay between instructions
        }
    }
    catch (const std::exception& e) {
        m_lastError = QString("Execution error: %1").arg(e.what());
        setState(Error);
        emit errorOccurred(m_lastError);
    }
}

void SimulatorCore::execute(const std::string &command)
{
    // This is a simplified version of your execute function from main.cpp
    // You'll need to adapt the full execute function here
    
    std::map<std::string, int> opcode = {
        {"MOV", 1}, {"MVI", 2}, {"LXI", 3}, {"LDA", 4}, {"STA", 5},
        {"LHLD", 6}, {"SHLD", 7}, {"STAX", 8}, {"XCHG", 9},
        {"ADD", 10}, {"ADI", 11}, {"SUB", 12}, {"INR", 13}, {"DCR", 14}, 
        {"INX", 15}, {"DCX", 16}, {"DAD", 17}, {"SUI", 18},
        {"CMA", 20}, {"CMP", 21},
        {"JMP", 30}, {"JC", 31}, {"JNC", 32}, {"JZ", 33}, {"JNZ", 34},
        {"SET", 40},
    };
    
    std::map<std::string, std::string> registerPairs = {{"A","F"}, {"B","C"}, {"D","E"}, {"H","L"}};
    
    std::stringstream sstr(command);
    std::string instruction;
    sstr >> instruction;
    
    // Handle basic instructions (you can expand this)
    switch(opcode[instruction]) {
        case 2: { // MVI
            std::string destinationRegister;
            int immediateData;
            sstr >> destinationRegister >> std::hex >> immediateData;
            MVI(m_registers[destinationRegister], immediateData);
            break;
        }
        case 10: { // ADD
            std::string sourceRegister;
            sstr >> sourceRegister;
            ADD(m_registers["A"], m_registers[sourceRegister], m_registers["F"]);
            break;
        }
        // Add more cases as needed...
    }
}

void SimulatorCore::updateProgramCounter()
{
    if (m_jumped) {
        m_jumped = false;
        return;
    }
    
    std::map<std::string, int> commands = {
        {"MVI", 2}, {"ADI", 2}, {"SUI", 2}, {"LXI", 3}, {"JMP", 3},
        {"JC", 3}, {"JNC", 3}, {"JZ", 3}, {"JNZ", 3}, {"LDA", 3},
        {"STA", 3}, {"LHLD", 3}, {"SHLD", 3}, {"SET", 4}
    };
    
    std::string command = parseCommand(m_programCounter->second);
    auto search = commands.find(command);
    
    m_programCounter++;
    if (search != commands.end()) {
        for (int i = 0; i < search->second - 1; i++) {
            m_programCounter++;
        }
    }
}

void SimulatorCore::resetSimulator()
{
    // Reset all registers
    for (auto& reg : m_registers) {
        reg.second.val = 0;
    }
    
    // Reset state
    setState(Stopped);
    m_jumped = false;
    
    // Reset program counter to start of memory
    if (!m_memory.empty()) {
        m_programCounter = m_memory.begin();
    }
    
    // Emit updates
    emitRegisterChanges();
    updateFlags();
    emit pcChanged(m_programCounter != m_memory.end() ? m_programCounter->first : -1);
}

void SimulatorCore::stopExecution()
{
    m_executionTimer->stop();
    setState(Stopped);
}

// Breakpoint management
void SimulatorCore::addBreakpoint(int address)
{
    m_breakpoints.insert(address);
}

void SimulatorCore::removeBreakpoint(int address)
{
    m_breakpoints.remove(address);
}

void SimulatorCore::clearAllBreakpoints()
{
    m_breakpoints.clear();
}

bool SimulatorCore::hasBreakpoint(int address) const
{
    return m_breakpoints.contains(address);
}

// State management
void SimulatorCore::setState(ExecutionState newState)
{
    if (m_state != newState) {
        m_state = newState;
        emit stateChanged(m_state);
    }
}

// Register access
int SimulatorCore::getRegisterValue(const QString &registerName) const
{
    std::string regName = qStringToStdString(registerName);
    auto it = m_registers.find(regName);
    if (it != m_registers.end()) {
        return it->second.val & 0xFF;
    }
    return 0;
}

void SimulatorCore::setRegisterValue(const QString &registerName, int value)
{
    std::string regName = qStringToStdString(registerName);
    auto it = m_registers.find(regName);
    if (it != m_registers.end()) {
        it->second.val = value & 0xFF;
        emit registerChanged(registerName, value & 0xFF);
    }
}

QStringList SimulatorCore::getAllRegisterNames() const
{
    QStringList names;
    for (const auto& pair : m_registers) {
        names << stdStringToQString(pair.first);
    }
    return names;
}

// Memory access
QString SimulatorCore::getMemoryValue(int address) const
{
    auto it = m_memory.find(address);
    if (it != m_memory.end()) {
        return stdStringToQString(it->second);
    }
    return QString();
}

void SimulatorCore::setMemoryValue(int address, const QString &value)
{
    m_memory[address] = qStringToStdString(value);
    emit memoryChanged(address, value);
}

// Utility functions
void SimulatorCore::emitRegisterChanges()
{
    for (const auto& reg : m_registers) {
        emit registerChanged(stdStringToQString(reg.first), reg.second.val & 0xFF);
    }
}

void SimulatorCore::updateFlags()
{
    emit flagsChanged();
}

int SimulatorCore::getCurrentPC() const
{
    return m_programCounter != m_memory.end() ? m_programCounter->first : -1;
}

QString SimulatorCore::getCurrentInstruction() const
{
    if (m_programCounter != m_memory.end()) {
        return stdStringToQString(m_programCounter->second);
    }
    return QString();
}

bool SimulatorCore::getFlag(const QString &flagName) const
{
    int flagValue = m_registers.at("F").val;
    
    if (flagName == "S") return (flagValue & 0x80) != 0;  // Sign flag
    if (flagName == "Z") return (flagValue & 0x40) != 0;  // Zero flag
    if (flagName == "AC") return (flagValue & 0x10) != 0; // Auxiliary carry
    if (flagName == "P") return (flagValue & 0x04) != 0;  // Parity flag
    if (flagName == "CY") return (flagValue & 0x01) != 0; // Carry flag
    
    return false;
}

QString SimulatorCore::intToHex(int value, int width) const
{
    return QString("%1").arg(value, width, 16, QChar('0')).toUpper();
}

int SimulatorCore::hexToInt(const QString &hex) const
{
    return hex.toInt(nullptr, 16);
}

std::string SimulatorCore::qStringToStdString(const QString &str) const
{
    return str.toStdString();
}

QString SimulatorCore::stdStringToQString(const std::string &str) const
{
    return QString::fromStdString(str);
}