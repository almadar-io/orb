## What this file is for
Lines: 1-46
This module is a small Markdown to HTML renderer with no dependencies. It handles headings, blockquotes, lists, bold, italic, inline code, fenced code, horizontal rules, links, tables and paragraphs, and is meant for Arabic chapter files shown in the right-to-left preview. The class names it emits match the styles in the HTML shell, defined elsewhere in this folder.

esc escapes the four HTML special characters. inlineMarkdown first escapes the text, then applies regular expression replacements in a fixed order: inline code first so its contents are not styled, then bold with italic, bold, italic, and links, and last it turns an escaped non-breaking space entity back into a real one for poem alignment. Because the escape happens first, raw HTML in a document can never reach the page. Order matters in this style of renderer, since each replacement sees the output of the one before.

## The line loop
Lines: 47-125
renderMarkdown splits the source into lines and loops with a manual index i. State is kept in a list flag typed as the union ul, ol or null, a blockquote flag and a buffer of quote lines. Two inner functions, flushBlockquote and flushList, close any open block. Inner functions can read and change the variables around them because they are closures.

A line starting with three backticks begins a fenced block. The loop collects escaped lines until the closing fence, skips it, and writes a pre element with an optional language attribute. A line of dashes or asterisks becomes a horizontal rule. A line starting with one to six hash marks becomes a heading whose level is the length of the match. A line starting with a greater-than sign is added to the quote buffer, and the first non-quote line flushes it as one blockquote with line breaks.

```mermaid
flowchart LR
A[Each line] --> B[Fence]
A --> C[Heading or rule]
A --> D[Quote or list]
A --> E[Table or paragraph]
```

## Lists, tables and paragraphs
Lines: 126-214
A line that starts with a dash or asterisk and a space opens an unordered list if none is open, and each item is rendered with inline formatting. A numbered line does the same for an ordered list. Any other line closes an open list. An empty line is skipped. A line starting with a bar begins a table: the loop gathers consecutive bar lines and passes them to renderTable. Anything else becomes a paragraph. After the loop, open blocks are flushed and the output lines are joined with newlines.

renderTable has an inner arrow function parseRow that splits a row on bars, drops the empty first and last cells with slice, and trims each cell. Fewer than two lines gives an empty string. The first row is the header, the second row is the separator and is ignored, and the rest are body rows. The HTML is built by string concatenation with inline formatting in each cell.

This module is exported only through renderMarkdown. The preview server, defined elsewhere, calls it for markdown files and the orb renderer is used for schema files.
