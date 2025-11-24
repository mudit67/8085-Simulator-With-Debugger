#include "memory_widget.h"
#include "simulator_core.h"
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QTableWidget>
#include <QtWidgets/QHeaderView>
#include <QtWidgets/QPushButton>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QLabel>

MemoryWidget::MemoryWidget(SimulatorCore *simulator, QWidget *parent)
    : QWidget(parent)
    , m_simulator(simulator)
    , m_startAddress(DEFAULT_START_ADDRESS)
    , m_endAddress(DEFAULT_END_ADDRESS)
    , m_bytesPerRow(BYTES_PER_ROW)
    , m_currentPC(-1)
    , m_updatingFromSimulator(false)
    , m_updateTimer(new QTimer(this))
{
    setupUI();
    connectSignals();
    populateMemoryTable();
}

MemoryWidget::~MemoryWidget()
{
}

void MemoryWidget::setupUI()
{
    m_mainLayout = new QVBoxLayout(this);
    
    // Control panel
    m_controlLayout = new QHBoxLayout();
    m_addressEdit = new QLineEdit("2000");
    m_addressEdit->setMaximumWidth(80);
    m_goToButton = new QPushButton("Go To");
    m_refreshButton = new QPushButton("Refresh");
    m_rangeLabel = new QLabel(QString("Range: %1 - %2")
                             .arg(m_startAddress, 4, 16, QChar('0'))
                             .arg(m_endAddress, 4, 16, QChar('0')).toUpper());
    
    m_controlLayout->addWidget(new QLabel("Address:"));
    m_controlLayout->addWidget(m_addressEdit);
    m_controlLayout->addWidget(m_goToButton);
    m_controlLayout->addWidget(m_refreshButton);
    m_controlLayout->addStretch();
    m_controlLayout->addWidget(m_rangeLabel);
    
    // Memory table
    m_memoryTable = new QTableWidget();
    m_memoryTable->setColumnCount(m_bytesPerRow + 1); // +1 for address column
    
    QStringList headers;
    headers << "Address";
    for (int i = 0; i < m_bytesPerRow; ++i) {
        headers << QString("%1").arg(i, 2, 16, QChar('0')).toUpper();
    }
    m_memoryTable->setHorizontalHeaderLabels(headers);
    m_memoryTable->horizontalHeader()->setStretchLastSection(true);
    
    m_mainLayout->addLayout(m_controlLayout);
    m_mainLayout->addWidget(m_memoryTable);
}

void MemoryWidget::connectSignals()
{
    connect(m_goToButton, &QPushButton::clicked, this, &MemoryWidget::onGoToAddressClicked);
    connect(m_refreshButton, &QPushButton::clicked, this, &MemoryWidget::onRefreshClicked);
    
    if (m_simulator) {
        connect(m_simulator, &SimulatorCore::memoryChanged, this, &MemoryWidget::updateMemoryDisplay);
        connect(m_simulator, &SimulatorCore::pcChanged, this, &MemoryWidget::highlightCurrentPC);
    }
}

void MemoryWidget::populateMemoryTable()
{
    int totalRows = (m_endAddress - m_startAddress + 1) / m_bytesPerRow;
    m_memoryTable->setRowCount(totalRows);
    
    for (int row = 0; row < totalRows; ++row) {
        int address = m_startAddress + row * m_bytesPerRow;
        m_memoryTable->setItem(row, 0, new QTableWidgetItem(formatAddress(address)));
        
        for (int col = 1; col <= m_bytesPerRow; ++col) {
            int memAddr = address + col - 1;
            QString value = "--";
            if (m_simulator) {
                QString memValue = m_simulator->getMemoryValue(memAddr);
                if (!memValue.isEmpty()) {
                    value = formatHexByte(memValue);
                }
            }
            m_memoryTable->setItem(row, col, new QTableWidgetItem(value));
        }
    }
}

QString MemoryWidget::formatAddress(int address) const
{
    return QString("%1").arg(address, 4, 16, QChar('0')).toUpper();
}

QString MemoryWidget::formatHexByte(const QString &value) const
{
    bool ok;
    int intVal = value.toInt(&ok, 16);
    if (ok) {
        return QString("%1").arg(intVal, 2, 16, QChar('0')).toUpper();
    }
    return value;
}

void MemoryWidget::updateMemoryDisplay() { populateMemoryTable(); }
void MemoryWidget::refreshMemory() { populateMemoryTable(); }
void MemoryWidget::goToAddress(int address) { m_startAddress = address; populateMemoryTable(); }
void MemoryWidget::highlightCurrentPC() {}
void MemoryWidget::onCellChanged(int row, int column) {}
void MemoryWidget::onGoToAddressClicked() {}
void MemoryWidget::onRefreshClicked() { refreshMemory(); }
void MemoryWidget::onMemoryRangeChanged() {}
void MemoryWidget::updateDisplayRange() {}