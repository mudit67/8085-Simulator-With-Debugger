#include <QApplication>
#include <QStyleFactory>
#include <QDir>
#include <QStandardPaths>
#include <QMessageBox>

#include "mainwindow.h"

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);
    
    // Set application properties
    app.setApplicationName("8085 Simulator");
    app.setApplicationVersion("1.0.0");
    app.setApplicationDisplayName("8085 Microprocessor Simulator");
    app.setOrganizationName("8085 Dev Team");
    app.setOrganizationDomain("8085simulator.com");
    
    // Set application icon (if you have one)
    // app.setWindowIcon(QIcon(":/icons/app-icon.png"));
    
    // Try to use a modern style
    QStringList availableStyles = QStyleFactory::keys();
    if (availableStyles.contains("Fusion")) {
        app.setStyle("Fusion");
        
        // Apply dark theme palette
        QPalette darkPalette;
        darkPalette.setColor(QPalette::Window, QColor(53, 53, 53));
        darkPalette.setColor(QPalette::WindowText, Qt::white);
        darkPalette.setColor(QPalette::Base, QColor(25, 25, 25));
        darkPalette.setColor(QPalette::AlternateBase, QColor(53, 53, 53));
        darkPalette.setColor(QPalette::ToolTipBase, Qt::white);
        darkPalette.setColor(QPalette::ToolTipText, Qt::white);
        darkPalette.setColor(QPalette::Text, Qt::white);
        darkPalette.setColor(QPalette::Button, QColor(53, 53, 53));
        darkPalette.setColor(QPalette::ButtonText, Qt::white);
        darkPalette.setColor(QPalette::BrightText, Qt::red);
        darkPalette.setColor(QPalette::Link, QColor(42, 130, 218));
        darkPalette.setColor(QPalette::Highlight, QColor(42, 130, 218));
        darkPalette.setColor(QPalette::HighlightedText, Qt::black);
        app.setPalette(darkPalette);
    }
    
    try {
        // Create and show main window
        MainWindow window;
        window.show();
        
        // Process command line arguments
        QStringList arguments = app.arguments();
        if (arguments.size() > 1) {
            QString filePath = arguments.at(1);
            if (QFile::exists(filePath)) {
                // Load the file specified in command line
                // window.loadFile(filePath);
            }
        }
        
        return app.exec();
    } 
    catch (const std::exception& e) {
        QMessageBox::critical(nullptr, "Fatal Error", 
                             QString("An unexpected error occurred:\n%1").arg(e.what()));
        return -1;
    }
    catch (...) {
        QMessageBox::critical(nullptr, "Fatal Error", 
                             "An unexpected error occurred.");
        return -1;
    }
}