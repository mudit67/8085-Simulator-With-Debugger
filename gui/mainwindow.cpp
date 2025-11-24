#include "mainwindow.h"
#include "simulator_core.h"
#include "register_widget.h"
#include "memory_widget.h"
#include "code_editor.h"

#include <QtWidgets/QApplication>
#include <QtWidgets/QMenuBar>
#include <QtWidgets/QToolBar>
#include <QtWidgets/QStatusBar>
#include <QtWidgets/QSplitter>
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QGridLayout>
#include <QtWidgets/QTextEdit>
#include <QtWidgets/QPushButton>
#include <QtWidgets/QLabel>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QFileDialog>
#include <QtWidgets/QMessageBox>
#include <QtWidgets/QGroupBox>
#include <QtCore/QStandardPaths>

MainWindow::MainWindow(QWidget *parent)
    : QMainWindow(parent)
    , m_simulator(new SimulatorCore(this))
    , m_currentFilePath()
    , m_isModified(false)
{
    setupUI();
    setupMenus();
    setupToolbar();
    setupStatusBar();
    connectSignals();
    
    // Initial state
    enableRunControls(false);
    updateWindowTitle();
    
    // Set initial window size
    resize(1200, 800);
}

MainWindow::~MainWindow()
{
}

void MainWindow::setupUI()
{
    m_centralWidget = new QWidget;
    setCentralWidget(m_centralWidget);
    
    // Create main splitter (horizontal)
    m_mainSplitter = new QSplitter(Qt::Horizontal);
    
    // Create code editor
    m_codeEditor = new CodeEditor();
    
    // Create right splitter (vertical) for registers and memory
    m_rightSplitter = new QSplitter(Qt::Vertical);
    
    // Create register widget
    m_registerWidget = new RegisterWidget(m_simulator);
    
    // Create memory widget
    m_memoryWidget = new MemoryWidget(m_simulator);
    
    // Create control panel
    setupControlPanel();
    
    // Add widgets to right splitter
    m_rightSplitter->addWidget(m_registerWidget);
    m_rightSplitter->addWidget(m_memoryWidget);
    m_rightSplitter->addWidget(m_controlPanel);
    
    // Set sizes for right splitter
    m_rightSplitter->setSizes({200, 400, 100});
    
    // Add to main splitter
    m_mainSplitter->addWidget(m_codeEditor);
    m_mainSplitter->addWidget(m_rightSplitter);
    
    // Set sizes for main splitter (give more space to code editor)
    m_mainSplitter->setSizes({600, 400});
    
    // Set main layout
    QVBoxLayout *mainLayout = new QVBoxLayout;
    mainLayout->addWidget(m_mainSplitter);
    m_centralWidget->setLayout(mainLayout);
}

void MainWindow::setupControlPanel()
{
    m_controlPanel = new QGroupBox("Execution Control");
    QGridLayout *layout = new QGridLayout(m_controlPanel);
    
    // Start address
    layout->addWidget(new QLabel("Start Address:"), 0, 0);
    m_startAddressEdit = new QLineEdit("2000");
    m_startAddressEdit->setMaximumWidth(80);
    layout->addWidget(m_startAddressEdit, 0, 1);
    
    // Control buttons
    m_runButton = new QPushButton("Run");
    m_stepButton = new QPushButton("Step");
    m_resetButton = new QPushButton("Reset");
    m_stopButton = new QPushButton("Stop");
    
    layout->addWidget(m_runButton, 1, 0);
    layout->addWidget(m_stepButton, 1, 1);
    layout->addWidget(m_resetButton, 2, 0);
    layout->addWidget(m_stopButton, 2, 1);
    
    // Status labels
    m_pcLabel = new QLabel("PC: 0000");
    m_statusLabel = new QLabel("Status: Stopped");
    
    layout->addWidget(m_pcLabel, 3, 0, 1, 2);
    layout->addWidget(m_statusLabel, 4, 0, 1, 2);
}

void MainWindow::setupMenus()
{
    // File menu
    QMenu *fileMenu = menuBar()->addMenu("&File");
    
    m_newAction = new QAction("&New", this);
    m_newAction->setShortcut(QKeySequence::New);
    fileMenu->addAction(m_newAction);
    
    m_openAction = new QAction("&Open...", this);
    m_openAction->setShortcut(QKeySequence::Open);
    fileMenu->addAction(m_openAction);
    
    fileMenu->addSeparator();
    
    m_saveAction = new QAction("&Save", this);
    m_saveAction->setShortcut(QKeySequence::Save);
    fileMenu->addAction(m_saveAction);
    
    m_saveAsAction = new QAction("Save &As...", this);
    m_saveAsAction->setShortcut(QKeySequence::SaveAs);
    fileMenu->addAction(m_saveAsAction);
    
    fileMenu->addSeparator();
    
    m_exitAction = new QAction("E&xit", this);
    m_exitAction->setShortcut(QKeySequence::Quit);
    fileMenu->addAction(m_exitAction);
    
    // Run menu
    QMenu *runMenu = menuBar()->addMenu("&Run");
    
    m_runAction = new QAction("&Run Program", this);
    m_runAction->setShortcut(QKeySequence("F5"));
    runMenu->addAction(m_runAction);
    
    m_stepAction = new QAction("&Step", this);
    m_stepAction->setShortcut(QKeySequence("F10"));
    runMenu->addAction(m_stepAction);
    
    runMenu->addSeparator();
    
    m_resetAction = new QAction("&Reset", this);
    m_resetAction->setShortcut(QKeySequence("Ctrl+R"));
    runMenu->addAction(m_resetAction);
    
    m_stopAction = new QAction("S&top", this);
    m_stopAction->setShortcut(QKeySequence("Shift+F5"));
    runMenu->addAction(m_stopAction);
    
    // Help menu
    QMenu *helpMenu = menuBar()->addMenu("&Help");
    
    m_aboutAction = new QAction("&About", this);
    helpMenu->addAction(m_aboutAction);
}

void MainWindow::setupToolbar()
{
    m_toolBar = addToolBar("Main");
    
    m_toolBar->addAction(m_newAction);
    m_toolBar->addAction(m_openAction);
    m_toolBar->addAction(m_saveAction);
    m_toolBar->addSeparator();
    m_toolBar->addAction(m_runAction);
    m_toolBar->addAction(m_stepAction);
    m_toolBar->addAction(m_resetAction);
    m_toolBar->addAction(m_stopAction);
}

void MainWindow::setupStatusBar()
{
    m_statusBar = statusBar();
    m_statusBar->showMessage("Ready");
}

void MainWindow::connectSignals()
{
    // File menu
    connect(m_newAction, &QAction::triggered, this, &MainWindow::newFile);
    connect(m_openAction, &QAction::triggered, this, &MainWindow::openFile);
    connect(m_saveAction, &QAction::triggered, this, &MainWindow::saveFile);
    connect(m_saveAsAction, &QAction::triggered, this, &MainWindow::saveAsFile);
    connect(m_exitAction, &QAction::triggered, this, &QWidget::close);
    
    // Run menu
    connect(m_runAction, &QAction::triggered, this, &MainWindow::runProgram);
    connect(m_stepAction, &QAction::triggered, this, &MainWindow::stepProgram);
    connect(m_resetAction, &QAction::triggered, this, &MainWindow::resetSimulator);
    connect(m_stopAction, &QAction::triggered, this, &MainWindow::stopProgram);
    
    // Help menu
    connect(m_aboutAction, &QAction::triggered, this, &MainWindow::about);
    
    // Control buttons
    connect(m_runButton, &QPushButton::clicked, this, &MainWindow::runProgram);
    connect(m_stepButton, &QPushButton::clicked, this, &MainWindow::stepProgram);
    connect(m_resetButton, &QPushButton::clicked, this, &MainWindow::resetSimulator);
    connect(m_stopButton, &QPushButton::clicked, this, &MainWindow::stopProgram);
    
    // Simulator signals
    connect(m_simulator, &SimulatorCore::stateChanged, this, &MainWindow::updateDisplay);
    connect(m_simulator, &SimulatorCore::pcChanged, this, &MainWindow::updateDisplay);
    connect(m_simulator, &SimulatorCore::errorOccurred, this, [this](const QString &error) {
        QMessageBox::critical(this, "Execution Error", error);
        m_statusBar->showMessage("Error: " + error);
    });
}

void MainWindow::newFile()
{
    m_codeEditor->clear();
    m_currentFilePath.clear();
    m_isModified = false;
    updateWindowTitle();
}

void MainWindow::openFile()
{
    QString fileName = QFileDialog::getOpenFileName(this,
        "Open Assembly File", QString(),
        "Assembly Files (*.asm *.s);;All Files (*.*)");
    
    if (!fileName.isEmpty()) {
        QFile file(fileName);
        if (file.open(QIODevice::ReadOnly | QIODevice::Text)) {
            QString content = QString::fromUtf8(file.readAll());
            m_codeEditor->setPlainText(content);
            m_currentFilePath = fileName;
            m_isModified = false;
            updateWindowTitle();
            m_statusBar->showMessage("File loaded: " + fileName);
        } else {
            QMessageBox::warning(this, "Error", "Cannot open file: " + fileName);
        }
    }
}

void MainWindow::saveFile()
{
    if (m_currentFilePath.isEmpty()) {
        saveAsFile();
        return;
    }
    
    QFile file(m_currentFilePath);
    if (file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        file.write(m_codeEditor->toPlainText().toUtf8());
        m_isModified = false;
        updateWindowTitle();
        m_statusBar->showMessage("File saved: " + m_currentFilePath);
    } else {
        QMessageBox::warning(this, "Error", "Cannot save file: " + m_currentFilePath);
    }
}

void MainWindow::saveAsFile()
{
    QString fileName = QFileDialog::getSaveFileName(this,
        "Save Assembly File", QString(),
        "Assembly Files (*.asm *.s);;All Files (*.*)");
    
    if (!fileName.isEmpty()) {
        m_currentFilePath = fileName;
        saveFile();
    }
}

void MainWindow::runProgram()
{
    if (!m_simulator->loadProgram(m_codeEditor->toPlainText())) {
        QMessageBox::critical(this, "Load Error", m_simulator->getLastError());
        return;
    }
    
    bool ok;
    int startAddress = m_startAddressEdit->text().toInt(&ok, 16);
    if (!ok) {
        QMessageBox::warning(this, "Invalid Address", "Please enter a valid hexadecimal start address.");
        return;
    }
    
    m_simulator->runProgram(startAddress);
    enableRunControls(true);
    m_statusBar->showMessage("Running program...");
}

void MainWindow::stepProgram()
{
    if (!m_simulator->loadProgram(m_codeEditor->toPlainText())) {
        QMessageBox::critical(this, "Load Error", m_simulator->getLastError());
        return;
    }
    
    m_simulator->stepProgram();
    enableRunControls(true);
}

void MainWindow::resetSimulator()
{
    m_simulator->resetSimulator();
    enableRunControls(false);
    m_statusBar->showMessage("Simulator reset");
}

void MainWindow::stopProgram()
{
    m_simulator->stopExecution();
    enableRunControls(false);
    m_statusBar->showMessage("Program stopped");
}

void MainWindow::about()
{
    QMessageBox::about(this, "About 8085 Simulator",
        "<h3>8085 Microprocessor Simulator</h3>"
        "<p>Version 1.0.0</p>"
        "<p>A comprehensive simulator for the Intel 8085 microprocessor with GUI interface.</p>"
        "<p><b>Features:</b></p>"
        "<ul>"
        "<li>Complete instruction set support</li>"
        "<li>Real-time register and memory view</li>"
        "<li>Step-by-step debugging</li>"
        "<li>Breakpoint support</li>"
        "<li>Syntax highlighting</li>"
        "</ul>");
}

void MainWindow::updateDisplay()
{
    // Update PC label
    int pc = m_simulator->getCurrentPC();
    if (pc >= 0) {
        m_pcLabel->setText(QString("PC: %1").arg(pc, 4, 16, QChar('0')).toUpper());
    } else {
        m_pcLabel->setText("PC: ----");
    }
    
    // Update status label
    QString statusText;
    switch (m_simulator->getState()) {
        case SimulatorCore::Stopped:
            statusText = "Status: Stopped";
            enableRunControls(false);
            break;
        case SimulatorCore::Running:
            statusText = "Status: Running";
            enableRunControls(true);
            break;
        case SimulatorCore::Paused:
            statusText = "Status: Paused";
            enableRunControls(true);
            break;
        case SimulatorCore::Halted:
            statusText = "Status: Halted";
            enableRunControls(false);
            break;
        case SimulatorCore::Error:
            statusText = "Status: Error";
            enableRunControls(false);
            break;
    }
    m_statusLabel->setText(statusText);
}

void MainWindow::enableRunControls(bool enabled)
{
    m_stopAction->setEnabled(enabled);
    m_stopButton->setEnabled(enabled);
    
    m_runAction->setEnabled(!enabled || m_simulator->getState() == SimulatorCore::Paused);
    m_runButton->setEnabled(!enabled || m_simulator->getState() == SimulatorCore::Paused);
}

void MainWindow::updateWindowTitle()
{
    QString title = "8085 Simulator";
    if (!m_currentFilePath.isEmpty()) {
        QFileInfo fileInfo(m_currentFilePath);
        title += " - " + fileInfo.fileName();
        if (m_isModified) {
            title += " *";
        }
    } else if (m_isModified) {
        title += " - Untitled *";
    }
    setWindowTitle(title);
}

// Placeholder implementations for debugging functions
void MainWindow::toggleBreakpoint() {}
void MainWindow::setBreakpoint() {}
void MainWindow::removeAllBreakpoints() {}
void MainWindow::onRegisterChanged() {}
void MainWindow::onMemoryChanged() {}