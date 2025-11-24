#include "register_widget.h"
#include "simulator_core.h"
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QGridLayout>
#include <QtWidgets/QLabel>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QGroupBox>
#include <QtWidgets/QCheckBox>

RegisterWidget::RegisterWidget(SimulatorCore *simulator, QWidget *parent)
    : QWidget(parent)
    , m_simulator(simulator)
    , m_updatingFromSimulator(false)
{
    setupUI();
    connectSignals();
}

RegisterWidget::~RegisterWidget()
{
}

void RegisterWidget::setupUI()
{
    m_mainLayout = new QVBoxLayout(this);
    
    // Register group
    m_registerGroup = new QGroupBox("Registers");
    m_registerLayout = new QGridLayout(m_registerGroup);
    
    QStringList registers = {"A", "B", "C", "D", "E", "H", "L"};
    for (int i = 0; i < registers.size(); ++i) {
        QString reg = registers[i];
        QLabel *label = new QLabel(reg + ":");
        QLineEdit *edit = new QLineEdit("00");
        edit->setMaximumWidth(40);
        
        m_registerLabels[reg] = label;
        m_registerEdits[reg] = edit;
        
        m_registerLayout->addWidget(label, i, 0);
        m_registerLayout->addWidget(edit, i, 1);
    }
    
    // Flag group
    m_flagGroup = new QGroupBox("Flags");
    m_flagLayout = new QVBoxLayout(m_flagGroup);
    
    QStringList flags = {"S", "Z", "AC", "P", "CY"};
    for (const QString &flag : flags) {
        QCheckBox *checkbox = new QCheckBox(flag);
        m_flagCheckboxes[flag] = checkbox;
        m_flagLayout->addWidget(checkbox);
    }
    
    m_mainLayout->addWidget(m_registerGroup);
    m_mainLayout->addWidget(m_flagGroup);
    m_mainLayout->addStretch();
}

void RegisterWidget::connectSignals()
{
    if (m_simulator) {
        connect(m_simulator, &SimulatorCore::registerChanged, this, &RegisterWidget::updateRegisters);
        connect(m_simulator, &SimulatorCore::flagsChanged, this, &RegisterWidget::updateFlags);
    }
}

void RegisterWidget::updateRegisters()
{
    if (!m_simulator || m_updatingFromSimulator) return;
    
    m_updatingFromSimulator = true;
    
    for (auto it = m_registerEdits.begin(); it != m_registerEdits.end(); ++it) {
        int value = m_simulator->getRegisterValue(it.key());
        it.value()->setText(formatHexValue(value));
    }
    
    m_updatingFromSimulator = false;
}

void RegisterWidget::updateFlags()
{
    if (!m_simulator) return;
    
    for (auto it = m_flagCheckboxes.begin(); it != m_flagCheckboxes.end(); ++it) {
        bool flagSet = m_simulator->getFlag(it.key());
        it.value()->setChecked(flagSet);
    }
}

QString RegisterWidget::formatHexValue(int value, int width) const
{
    return QString("%1").arg(value, width, 16, QChar('0')).toUpper();
}

void RegisterWidget::onRegisterEdited() {}
void RegisterWidget::onRegisterEditingFinished() {}