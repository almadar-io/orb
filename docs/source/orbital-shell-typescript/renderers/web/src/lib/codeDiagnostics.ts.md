## What this file is for
Lines: 1-30
This module turns compiler-style diagnostics into ranges an editor can underline. Compilers report one-based line and column counted in characters, while the editor's string is indexed in UTF-16 code units, so the file converts between the two.

It imports singleChange from the sibling codeAssist file. CodeDiagnostic has a line, optional column, endLine and endColumn, a severity of error or warning, a message and an optional approximate flag marking a position taken from an enclosing construct. DiagnosticRange has from, to, severity, message and a required boolean approximate.

The helper utf16 takes an array of characters and returns the length of their joined string. A character outside the basic plane, such as an emoji, is one character but two code units, and this is the conversion.

## From diagnostics to ranges
Lines: 31-67
diagnosticRanges splits the code into lines and computes the start offset of each. For every diagnostic it ignores lines out of range, then builds the character array with Array.from, which iterates by code point rather than by code unit. With no column, the range covers the line's text without indentation or trailing blanks. With a column, it clamps start and end into valid bounds and widens an empty range to one character when possible.

It then converts character positions to UTF-16 offsets through utf16 and adds the line start. The result is sorted by from, then by to, with a comparator returning a number.

```mermaid
flowchart LR
A[CodeDiagnostic] --> B[line and column]
B --> C[character range]
C --> D[DiagnosticRange]
```

## Underline segments
Lines: 68-100
UnderlineSegment holds a run of text, an optional range drawn under it and an optional zero-width marker. The rank function gives errors one and warnings zero, so errors outrank warnings.

underlineSegments collects every range edge into a Set, sorts the points, and walks adjacent pairs. At each point it emits a marker segment for zero-width ranges, and for each span it picks the covering range with the highest rank, producing a list the component can render directly as plain and underlined runs.

## Caret lookup and remapping
Lines: 101-124
diagnosticAt returns the diagnostic whose range holds the caret, ends included, preferring errors. remapRanges uses singleChange between the basis text and the current text. Ranges before the edit are kept, ranges after it shift by the length delta, and ranges the edit touches are dropped as stale until checked again.

```mermaid
stateDiagram-v2
[*] --> Fresh
Fresh --> Kept : edit after range
Fresh --> Shifted : edit before range
Fresh --> Stale : edit touches range
```

The editable CodeBlock, defined elsewhere, calls these functions to draw and track underlines as the author types.
