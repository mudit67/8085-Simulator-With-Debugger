QT -= gui widgets

CONFIG += c++17 console
CONFIG -= app_bundle

TARGET = 8085-Simulator-Console
TEMPLATE = app

# Include paths
INCLUDEPATH += source

# Source files for console version
SOURCES += \
    source/arithmetic.cpp \
    source/branching.cpp \
    source/loading.cpp \
    source/logical.cpp \
    source/utils.cpp \
    source/validate.cpp \
    source/main.cpp

# Header files
HEADERS += \
    source/arithmetic.h \
    source/branching.h \
    source/loading.h \
    source/logical.h \
    source/register.h \
    source/utils.h \
    source/validate.h

# Output directory
DESTDIR = bin

# Platform-specific settings
win32 {
    CONFIG += console
}

unix {
    target.path = /usr/local/bin
    INSTALLS += target
}