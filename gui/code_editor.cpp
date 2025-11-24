#include "code_editor.h"
#include <QtWidgets/QTextEdit>
#include <QtGui/QPainter>
#include <QtGui/QTextBlock>
#include <QtCore/QRect>

CodeEditor::CodeEditor(QWidget *parent)
    : QPlainTextEdit(parent)
    , m_lineNumberArea(new LineNumberArea(this))
    , m_syntaxHighlighter(new AssemblySyntaxHighlighter(document()))
    , m_currentExecutionLine(-1)
{
    connect(this, &QPlainTextEdit::blockCountChanged, this, &CodeEditor::updateLineNumberAreaWidth);
    connect(this, &QPlainTextEdit::updateRequest, this, &CodeEditor::updateLineNumberArea);
    connect(this, &QPlainTextEdit::cursorPositionChanged, this, &CodeEditor::highlightCurrentLine);
    
    updateLineNumberAreaWidth(0);
    highlightCurrentLine();
}

int CodeEditor::lineNumberAreaWidth()
{
    int digits = 1;
    int max = qMax(1, blockCount());
    while (max >= 10) {
        max /= 10;
        ++digits;
    }
    
    int space = 3 + fontMetrics().horizontalAdvance(QLatin1Char('9')) * digits;
    return space;
}

void CodeEditor::updateLineNumberAreaWidth(int /* newBlockCount */)
{
    setViewportMargins(lineNumberAreaWidth(), 0, 0, 0);
}

void CodeEditor::updateLineNumberArea(const QRect &rect, int dy)
{
    if (dy)
        m_lineNumberArea->scroll(0, dy);
    else
        m_lineNumberArea->update(0, rect.y(), m_lineNumberArea->width(), rect.height());
    
    if (rect.contains(viewport()->rect()))
        updateLineNumberAreaWidth(0);
}

void CodeEditor::resizeEvent(QResizeEvent *e)
{
    QPlainTextEdit::resizeEvent(e);
    
    QRect cr = contentsRect();
    m_lineNumberArea->setGeometry(QRect(cr.left(), cr.top(), lineNumberAreaWidth(), cr.height()));
}

void CodeEditor::highlightCurrentLine()
{
    QList<QTextEdit::ExtraSelection> extraSelections;
    
    if (!isReadOnly()) {
        QTextEdit::ExtraSelection selection;
        QColor lineColor = QColor(Qt::yellow).lighter(160);
        selection.format.setBackground(lineColor);
        selection.format.setProperty(QTextFormat::FullWidthSelection, true);
        selection.cursor = textCursor();
        selection.cursor.clearSelection();
        extraSelections.append(selection);
    }
    
    setExtraSelections(extraSelections);
}

void CodeEditor::lineNumberAreaPaintEvent(QPaintEvent *event)
{
    QPainter painter(m_lineNumberArea);
    painter.fillRect(event->rect(), QColor(240, 240, 240));
    
    QTextBlock block = firstVisibleBlock();
    int blockNumber = block.blockNumber();
    int top = qRound(blockBoundingGeometry(block).translated(contentOffset()).top());
    int bottom = top + qRound(blockBoundingRect(block).height());
    
    while (block.isValid() && top <= event->rect().bottom()) {
        if (block.isVisible() && bottom >= event->rect().top()) {
            QString number = QString::number(blockNumber + 1);
            painter.setPen(Qt::black);
            painter.drawText(0, top, m_lineNumberArea->width(), fontMetrics().height(),
                           Qt::AlignRight, number);
        }
        
        block = block.next();
        top = bottom;
        bottom = top + qRound(blockBoundingRect(block).height());
        ++blockNumber;
    }
}

void CodeEditor::mousePressEvent(QMouseEvent *event)
{
    QPlainTextEdit::mousePressEvent(event);
}

void CodeEditor::paintEvent(QPaintEvent *event)
{
    QPlainTextEdit::paintEvent(event);
}

void CodeEditor::toggleBreakpoint(int lineNumber) {}
void CodeEditor::addBreakpoint(int lineNumber) {}
void CodeEditor::removeBreakpoint(int lineNumber) {}
void CodeEditor::clearAllBreakpoints() {}
void CodeEditor::setCurrentLine(int lineNumber) {}
void CodeEditor::clearCurrentLine() {}
bool CodeEditor::hasBreakpoint(int lineNumber) const { return false; }
int CodeEditor::getAddressForLine(int lineNumber) const { return -1; }
int CodeEditor::getLineForAddress(int address) const { return -1; }
QTextCursor CodeEditor::getCursorForLine(int lineNumber) { return QTextCursor(); }
void CodeEditor::setupSyntaxHighlighter() {}

// AssemblySyntaxHighlighter implementation
AssemblySyntaxHighlighter::AssemblySyntaxHighlighter(QTextDocument *parent)
    : QSyntaxHighlighter(parent)
{
    HighlightingRule rule;
    
    // Instruction format
    m_instructionFormat.setColor(QColor(0, 0, 255));
    m_instructionFormat.setFontWeight(QFont::Bold);
    rule.pattern = QRegularExpression("\\b(MOV|MVI|LXI|LDA|STA|ADD|SUB|HLT)\\b");
    rule.format = m_instructionFormat;
    m_highlightingRules.append(rule);
    
    // Numbers
    m_numberFormat.setColor(QColor(255, 0, 255));
    rule.pattern = QRegularExpression("\\b[0-9A-Fa-f]+\\b");
    rule.format = m_numberFormat;
    m_highlightingRules.append(rule);
}

void AssemblySyntaxHighlighter::highlightBlock(const QString &text)
{
    foreach (const HighlightingRule &rule, m_highlightingRules) {
        QRegularExpressionMatchIterator matchIterator = rule.pattern.globalMatch(text);
        while (matchIterator.hasNext()) {
            QRegularExpressionMatch match = matchIterator.next();
            setFormat(match.capturedStart(), match.capturedLength(), rule.format);
        }
    }
}