QT += core widgets

CONFIG += c++17

TARGET = 8085-Simulator-GUI
TEMPLATE = app

# Include paths
INCLUDEPATH += source

# Source files for the simulator core
SOURCES += \
    source/arithmetic.cpp \
    source/branching.cpp \
    source/loading.cpp \
    source/logical.cpp \
    source/utils.cpp \
    source/validate.cpp \
    gui/main.cpp \
    gui/mainwindow.cpp \
    gui/simulator_core.cpp \
    gui/register_widget.cpp \
    gui/memory_widget.cpp \
    gui/code_editor.cpp

# Header files
HEADERS += \
    source/arithmetic.h \
    source/branching.h \
    source/loading.h \
    source/logical.h \
    source/register.h \
    source/utils.h \
    source/validate.h \
    gui/mainwindow.h \
    gui/simulator_core.h \
    gui/register_widget.h \
    gui/memory_widget.h \
    gui/code_editor.h

# Output directory
DESTDIR = bin

# Platform-specific settings
win32 {
    CONFIG += console
    RC_ICONS = icon.ico
}

unix {
    target.path = /usr/local/bin
    INSTALLS += target
}