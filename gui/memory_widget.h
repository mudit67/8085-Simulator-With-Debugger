#ifndef MEMORY_WIDGET_H
#define MEMORY_WIDGET_H

#include <QtWidgets/QWidget>
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QTableWidget>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QPushButton>
#include <QtWidgets/QLabel>
#include <QtWidgets/QGroupBox>
#include <QtWidgets/QHeaderView>
#include <QtWidgets/QScrollBar>
#include <QTimer>

class SimulatorCore;

class MemoryWidget : public QWidget
{
    Q_OBJECT

public:
    explicit MemoryWidget(SimulatorCore *simulator, QWidget *parent = nullptr);
    ~MemoryWidget();

public slots:
    void updateMemoryDisplay();
    void refreshMemory();
    void goToAddress(int address);
    void highlightCurrentPC();

private slots:
    void onCellChanged(int row, int column);
    void onGoToAddressClicked();
    void onRefreshClicked();
    void onMemoryRangeChanged();
    void updateDisplayRange();

signals:
    void memoryChanged(int address, const QString &value);

private:
    void setupUI();
    void setupControls();
    void setupTable();
    void connectSignals();
    
    void populateMemoryTable();
    void updateMemoryCell(int address, const QString &value);
    int getAddressFromRowCol(int row, int col) const;
    QPair<int, int> getRowColFromAddress(int address) const;
    
    QString formatAddress(int address) const;
    QString formatHexByte(const QString &value) const;
    bool isValidHexByte(const QString &text) const;
    int parseHexValue(const QString &text) const;

    SimulatorCore *m_simulator;
    
    // UI Components
    QVBoxLayout *m_mainLayout;
    
    // Control panel
    QHBoxLayout *m_controlLayout;
    QLineEdit *m_addressEdit;
    QPushButton *m_goToButton;
    QPushButton *m_refreshButton;
    QLabel *m_rangeLabel;
    
    // Memory table
    QTableWidget *m_memoryTable;
    
    // Display settings
    int m_startAddress;
    int m_endAddress;
    int m_bytesPerRow;
    int m_totalRows;
    
    // Highlighting
    int m_currentPC;
    QTimer *m_updateTimer;
    
    bool m_updatingFromSimulator;
    
    static const int DEFAULT_START_ADDRESS = 0x2000;
    static const int DEFAULT_END_ADDRESS = 0x2FFF;
    static const int BYTES_PER_ROW = 16;
};

#endif // MEMORY_WIDGET_H