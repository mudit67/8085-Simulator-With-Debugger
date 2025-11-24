#ifndef REGISTER_WIDGET_H
#define REGISTER_WIDGET_H

#include <QtWidgets/QWidget>
#include <QtWidgets/QVBoxLayout>
#include <QtWidgets/QHBoxLayout>
#include <QtWidgets/QGridLayout>
#include <QtWidgets/QLabel>
#include <QtWidgets/QLineEdit>
#include <QtWidgets/QGroupBox>
#include <QtWidgets/QCheckBox>
#include <QMap>

class SimulatorCore;

class RegisterWidget : public QWidget
{
    Q_OBJECT

public:
    explicit RegisterWidget(SimulatorCore *simulator, QWidget *parent = nullptr);
    ~RegisterWidget();

public slots:
    void updateRegisters();
    void updateFlags();

private slots:
    void onRegisterEdited();
    void onRegisterEditingFinished();

signals:
    void registerChanged(const QString &registerName, int value);

private:
    void setupUI();
    void setupRegisterControls();
    void setupFlagControls();
    void connectSignals();
    void updateRegisterDisplay(const QString &registerName, int value);
    void updateFlagDisplay();
    
    QString formatHexValue(int value, int width = 2) const;
    int parseHexValue(const QString &text) const;
    bool isValidHexValue(const QString &text, int maxBits = 8) const;

    SimulatorCore *m_simulator;
    
    // Main layout
    QVBoxLayout *m_mainLayout;
    
    // Register group
    QGroupBox *m_registerGroup;
    QGridLayout *m_registerLayout;
    QMap<QString, QLineEdit*> m_registerEdits;
    QMap<QString, QLabel*> m_registerLabels;
    
    // Flag group
    QGroupBox *m_flagGroup;
    QVBoxLayout *m_flagLayout;
    QMap<QString, QCheckBox*> m_flagCheckboxes;
    
    // Register pair displays
    QGroupBox *m_pairGroup;
    QGridLayout *m_pairLayout;
    QMap<QString, QLabel*> m_pairLabels;
    
    // Status information
    QLabel *m_pcLabel;
    QLabel *m_spLabel;
    
    bool m_updatingFromSimulator;
};

#endif // REGISTER_WIDGET_H