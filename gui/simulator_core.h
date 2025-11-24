#ifndef SIMULATOR_CORE_H
#define SIMULATOR_CORE_H

#include <QObject>
#include <QString>
#include <QStringList>
#include <QTimer>
#include <map>
#include <string>
#include <set>
#include "register.h"

class SimulatorCore : public QObject
{
    Q_OBJECT

public:
    enum ExecutionState {
        Stopped,
        Running,
        Paused,
        Error,
        Halted
    };

    explicit SimulatorCore(QObject *parent = nullptr);
    ~SimulatorCore();

    // Program management
    bool loadProgram(const QString &assemblyCode);
    bool loadProgramFromFile(const QString &filePath);
    void clearProgram();
    
    // Execution control
    void runProgram(int startAddress = 0x2000);
    void stepProgram();
    void resetSimulator();
    void stopExecution();
    
    // Debugger functions
    void addBreakpoint(int address);
    void removeBreakpoint(int address);
    void clearAllBreakpoints();
    bool hasBreakpoint(int address) const;
    
    // State queries
    ExecutionState getState() const { return m_state; }
    int getCurrentPC() const;
    QString getCurrentInstruction() const;
    
    // Register access
    int getRegisterValue(const QString &registerName) const;
    void setRegisterValue(const QString &registerName, int value);
    QStringList getAllRegisterNames() const;
    
    // Memory access
    QString getMemoryValue(int address) const;
    void setMemoryValue(int address, const QString &value);
    std::map<int, std::string> getMemoryMap() const { return m_memory; }
    
    // Flag access
    bool getFlag(const QString &flagName) const;
    
    // Error handling
    QString getLastError() const { return m_lastError; }

signals:
    void stateChanged(ExecutionState state);
    void registerChanged(const QString &registerName, int value);
    void memoryChanged(int address, const QString &value);
    void pcChanged(int address);
    void flagsChanged();
    void programLoaded();
    void errorOccurred(const QString &error);
    void breakpointHit(int address);
    void executionFinished();

private slots:
    void executionStep();

private:
    void updateProgramCounter();
    bool validateProgram();
    bool parseInstruction(const QString &instruction, int address);
    void execute(const std::string &command);
    void updateFlags();
    void emitRegisterChanges();
    void setState(ExecutionState newState);
    
    // Core simulator data structures (from your original code)
    std::map<int, std::string> m_memory;
    std::map<std::string, register_8bit> m_registers;
    std::map<int, std::string>::iterator m_programCounter;
    
    // Execution state
    ExecutionState m_state;
    bool m_jumped;
    int m_startAddress;
    
    // Debugging
    std::set<int> m_breakpoints;
    QTimer *m_executionTimer;
    
    // Error handling
    QString m_lastError;
    
    // Utility functions
    QString intToHex(int value, int width = 2) const;
    int hexToInt(const QString &hex) const;
    std::string qStringToStdString(const QString &str) const;
    QString stdStringToQString(const std::string &str) const;
};

#endif // SIMULATOR_CORE_H