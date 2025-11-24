#ifndef CODE_EDITOR_H
#define CODE_EDITOR_H

#include <QtWidgets/QWidget>
#include <QtWidgets/QPlainTextEdit>
#include <QtWidgets/QTextEdit>
#include <QtGui/QPainter>
#include <QtGui/QTextFormat>
#include <QtGui/QSyntaxHighlighter>
#include <QtCore/QRegularExpression>
#include <QSet>

class LineNumberArea;
class AssemblySyntaxHighlighter;

class CodeEditor : public QPlainTextEdit
{
    Q_OBJECT

public:
    explicit CodeEditor(QWidget *parent = nullptr);

    void lineNumberAreaPaintEvent(QPaintEvent *event);
    int lineNumberAreaWidth();
    
    // Breakpoint management
    void toggleBreakpoint(int lineNumber);
    void addBreakpoint(int lineNumber);
    void removeBreakpoint(int lineNumber);
    void clearAllBreakpoints();
    QSet<int> getBreakpoints() const { return m_breakpoints; }
    bool hasBreakpoint(int lineNumber) const;
    
    // Current execution line
    void setCurrentLine(int lineNumber);
    void clearCurrentLine();
    
    // Address mapping
    void setAddressMapping(const QMap<int, int> &mapping) { m_lineToAddress = mapping; }
    int getAddressForLine(int lineNumber) const;
    int getLineForAddress(int address) const;

signals:
    void breakpointToggled(int lineNumber, bool enabled);
    void currentLineChanged(int lineNumber);

protected:
    void resizeEvent(QResizeEvent *event) override;
    void mousePressEvent(QMouseEvent *event) override;
    void paintEvent(QPaintEvent *event) override;

private slots:
    void updateLineNumberAreaWidth(int newBlockCount);
    void highlightCurrentLine();
    void updateLineNumberArea(const QRect &rect, int dy);

private:
    void setupSyntaxHighlighter();
    QTextCursor getCursorForLine(int lineNumber);
    
    QWidget *m_lineNumberArea;
    AssemblySyntaxHighlighter *m_syntaxHighlighter;
    
    QSet<int> m_breakpoints;
    int m_currentExecutionLine;
    QMap<int, int> m_lineToAddress;
    QMap<int, int> m_addressToLine;
    
    // Colors and styling
    QColor m_lineNumberColor;
    QColor m_lineNumberBgColor;
    QColor m_currentLineBgColor;
    QColor m_breakpointBgColor;
    QColor m_breakpointTextColor;
};

// Helper widget for displaying line numbers
class LineNumberArea : public QWidget
{
public:
    LineNumberArea(CodeEditor *editor) : QWidget(editor), m_codeEditor(editor) {}

    QSize sizeHint() const override {
        return QSize(m_codeEditor->lineNumberAreaWidth(), 0);
    }

protected:
    void paintEvent(QPaintEvent *event) override {
        m_codeEditor->lineNumberAreaPaintEvent(event);
    }

private:
    CodeEditor *m_codeEditor;
};

// Syntax highlighter for 8085 assembly
class AssemblySyntaxHighlighter : public QSyntaxHighlighter
{
    Q_OBJECT

public:
    explicit AssemblySyntaxHighlighter(QTextDocument *parent = nullptr);

protected:
    void highlightBlock(const QString &text) override;

private:
    struct HighlightingRule
    {
        QRegularExpression pattern;
        QTextCharFormat format;
    };
    QVector<HighlightingRule> m_highlightingRules;

    // Format definitions
    QTextCharFormat m_instructionFormat;
    QTextCharFormat m_registerFormat;
    QTextCharFormat m_numberFormat;
    QTextCharFormat m_addressFormat;
    QTextCharFormat m_commentFormat;
    QTextCharFormat m_labelFormat;
    QTextCharFormat m_directiveFormat;
};

#endif // CODE_EDITOR_H