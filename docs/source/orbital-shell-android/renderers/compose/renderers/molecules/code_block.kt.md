## What this file is for
Lines: 1-60

This file renders code on Android. It covers a plain read-only block with line numbers, diff display, files in tabs and an editable text area, and also an editor buffer mode where the kernel owns the text, cursor and selection and the host only paints. It is a molecule renderer in the Compose shell. The imports pull in key events, focus, clipboard and annotated string tools.

AlmadarCodeBlock is internal, visible in the module only, and takes an optional shared MutableState so another renderer can share the draft text. It keeps flags in remembered state: folded, word wrap, copied, active file, focus, and a set of captured keys. A LaunchedEffect collects events from AlmadarBus, defined elsewhere, and when a SET_MODE event names this editor, it stores the keys the editor wants captured. This mirrors the web CodeBlock as the comment says.

## Choosing what to show
Lines: 61-90

The code and language come from the active file when there are files, else from the draft or the props. A declared diff array becomes a list of AlmadarDiffLine values; otherwise, a diff mode or old and new values make almadarLineDiff compute them, and the else gives null. The height limit comes from a max height string: a vh value is a share of the screen height, anything else goes to parseCssLength. The copy button flag is read from the raw JSON, with a prop default.

Three early states are chosen with if and else if: a skeleton while loading, an alert for an error, and the block itself.

```mermaid
flowchart LR
A[props] --> B[loading]
A --> C[error]
A --> D[block]
D --> E[buffer mode]
D --> F[editable]
D --> G[read only lines]
```

## Toolbar and body
Lines: 91-203

A panel holds a toolbar FlowRow: a fold toggle, a title, a language badge, author actions, a word wrap toggle and a copy button that puts the code on the clipboard as an AnnotatedString and shows a check. When there are several files a scrolling Row of buttons switches the active one.

The body, if not folded, has four forms. In buffer mode it calls AlmadarCodeBuffer. For an editable block without files it shows a text area; its onPreviewKeyEvent handler checks whether the key or chord is in the captured set, and if so sends the key event with modifier flags and returns true to stop the key reaching the text, otherwise returns false. An onFocusChanged handler sends focus and blur events. With nothing to show a centered note appears. Otherwise lines are drawn in monospace, each with a tint for added, removed, error or warning lines, optional numbers and a plus or minus sign for diffs.

CodeBlockRenderer is the public wrapper that calls AlmadarCodeBlock.

## Buffer data helpers
Lines: 204-370

Five internal data classes describe the buffer: BufferCursor, BufferSelection, BufferDecoration, BufferPopover and BufferPaint. A data class is a plain value type with equality and copy. Two private maps send syntax tones and annotation tones to theme color role names with an alpha. The functions bufferCursor, bufferSelection, bufferDecorations and bufferPopover read these from the props.

bufferCells splits a line into Unicode scalar values with codePointAt and charCount, so characters outside the basic plane count as one cell, matching the string length operator of the language. bufferGutter builds the line numbers, optionally relative to the cursor. bufferLinePaint builds one paint for each cell plus the end of line, in layers: decorations, selection, and then the cursor in block, bar or underline form. Paints hold color roles, never colors, so the theme decides the colors. The remaining pure helpers turn a pixel into a column or row, choose a scroll target, and build the key and pointer payloads. bufferDomKey reads a key the way a browser would.

## The editor buffer composable
Lines: 371-547

AlmadarCodeBuffer paints a kernel-owned buffer. It measures one character cell with a text measurer to learn the cell width, and computes the gutter width. rememberUpdatedState holds the latest lines and props for use inside long-lived handlers. A LaunchedEffect keyed on the cursor scrolls the list and the horizontal scroll so the cursor stays visible.

The outer Box handles focus events and key events: each key goes to the author's key event with a payload and is consumed. A pointerInput loop reads raw pointer events at the Initial pass, requests focus on press, sends the pointer down event with the row and column found by hit, and sends hover events when the cell changes, skipping touch input.

A LazyColumn draws each line by building an AnnotatedString, appending each cell with a SpanStyle from its paint, and drawing bar and underline carets with drawBehind. A popover, when present, is a Popup anchored at the cell, positioned by a custom PopupPositionProvider object that prefers below the anchor and flips above when there is no room, and shows title, headed sections and a spinner when busy.

The pattern registry, defined elsewhere, maps the code block pattern name to CodeBlockRenderer.
