#ifndef MAINWINDOW_H
#define MAINWINDOW_H

#include <QtWidgets/QMainWindow>
#include <QtWidgets/QMenuBar>
#include <QtWidgets/QToolBar>
#include <QtWidgets/QStatusBar>
#include <QtWidgets/QSplitter>
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QTextEdit>
#include <QtWidgets/QPushButton>
#include <QtWidgets/QLabel>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QFileDialog>
#include <QtWidgets/QMessageBox>
#include <QtWidgets/QTabWidget>

class SimulatorCore;
class RegisterWidget;
class MemoryWidget;
class CodeEditor;

QT_BEGIN_NAMESPACE
QT_END_NAMESPACE

class MainWindow : public QMainWindow
{
    Q_OBJECT

public:
    MainWindow(QWidget *parent = nullptr);
    ~MainWindow();

private slots:
    void openFile();
    void saveFile();
    void saveAsFile();
    void newFile();
    void runProgram();
    void stepProgram();
    void resetSimulator();
    void stopProgram();
    void about();
    
    // Debugger slots
    void toggleBreakpoint();
    void setBreakpoint();
    void removeAllBreakpoints();
    
    // Register and memory updates
    void onRegisterChanged();
    void onMemoryChanged();
    void updateDisplay();

private:
    void setupUI();
    void setupMenus();
    void setupToolbar();
    void setupStatusBar();
    void connectSignals();
    void updateWindowTitle();
    void enableRunControls(bool enabled);
    
    // UI Components
    QWidget *m_centralWidget;
    QSplitter *m_mainSplitter;
    QSplitter *m_rightSplitter;
    
    // Code editor
    CodeEditor *m_codeEditor;
    
    // Register and memory widgets
    RegisterWidget *m_registerWidget;
    MemoryWidget *m_memoryWidget;
    
    // Control panel
    QWidget *m_controlPanel;
    QPushButton *m_runButton;
    QPushButton *m_stepButton;
    QPushButton *m_resetButton;
    QPushButton *m_stopButton;
    
    // Status and info
    QLabel *m_statusLabel;
    QLabel *m_pcLabel;
    QLineEdit *m_startAddressEdit;
    
    // Menu and toolbar
    QMenuBar *m_menuBar;
    QToolBar *m_toolBar;
    QStatusBar *m_statusBar;
    
    // Actions
    QAction *m_newAction;
    QAction *m_openAction;
    QAction *m_saveAction;
    QAction *m_saveAsAction;
    QAction *m_exitAction;
    QAction *m_runAction;
    QAction *m_stepAction;
    QAction *m_resetAction;
    QAction *m_stopAction;
    QAction *m_aboutAction;
    
    // Simulator core
    SimulatorCore *m_simulator;
    
    // File management
    QString m_currentFilePath;
    bool m_isModified;
};

#endif // MAINWINDOW_H