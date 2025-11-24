cmake_minimum_required(VERSION 3.16)
project(8085-Simulator VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find Qt6 components
find_package(Qt6 REQUIRED COMPONENTS Core Widgets)

# Set Qt6 to automatically run MOC, UIC, and RCC when needed
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTOUIC ON)
set(CMAKE_AUTORCC ON)

# Include directories
include_directories(source)

# Source files for the simulator core
set(SIMULATOR_SOURCES
    source/arithmetic.cpp
    source/branching.cpp
    source/loading.cpp
    source/logical.cpp
    source/utils.cpp
    source/validate.cpp
)

# Header files for the simulator core
set(SIMULATOR_HEADERS
    source/arithmetic.h
    source/branching.h
    source/loading.h
    source/logical.h
    source/register.h
    source/utils.h
    source/validate.h
)

# GUI source files
set(GUI_SOURCES
    gui/main.cpp
    gui/mainwindow.cpp
    gui/simulator_core.cpp
    gui/register_widget.cpp
    gui/memory_widget.cpp
    gui/code_editor.cpp
)

# GUI header files
set(GUI_HEADERS
    gui/mainwindow.h
    gui/simulator_core.h
    gui/register_widget.h
    gui/memory_widget.h
    gui/code_editor.h
)

# UI files
set(GUI_UI_FILES
    gui/mainwindow.ui
)

# Create the GUI executable
add_executable(8085-Simulator-GUI
    ${SIMULATOR_SOURCES}
    ${SIMULATOR_HEADERS}
    ${GUI_SOURCES}
    ${GUI_HEADERS}
    ${GUI_UI_FILES}
)

# Link Qt6 libraries
target_link_libraries(8085-Simulator-GUI
    Qt6::Core
    Qt6::Widgets
)

# Create the console executable (original)
add_executable(8085-Simulator-Console
    ${SIMULATOR_SOURCES}
    ${SIMULATOR_HEADERS}
    source/main.cpp
)

# Set output directory
set_target_properties(8085-Simulator-GUI PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin
)

set_target_properties(8085-Simulator-Console PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin
)