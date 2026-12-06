## What this file is for
Lines: 1-74
This file draws the code block molecule on iOS: a bordered panel that shows code, optionally with line numbers, a diff, file tabs and a toolbar, and that can also act as an editor driven by the kernel. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It has three parts: the display view, a buffer model and view for terminal-like editing, and two key modifiers.

CodeBlockKeyCapture is a struct that conforms to ViewModifier. Its body method receives the content and, on iOS 17 or later, which an availability check with the hash available syntax tests at run time, attaches onKeyPress. A captured key or key chord is not typed into the text. It becomes an event with the key, the code and the modifier flags, and the closure returns handled or ignored, which tells the system whether the press was consumed. On older systems it returns the content unchanged.

CodeBlockMoleculeView is the display view. Its State holds a draft text, a folded flag, a word wrap flag, a copied flag, the active file tab and the set of captured keys, and FocusState tracks focus. The init seeds draft and wrapped through the underscore wrapper names and accepts an optional Binding to share text. Computed properties choose the code and language from the active file or from the props. The body shows a skeleton while loading, an error alert, or a bordered column with toolbar, tabs and content.

```mermaid
flowchart LR
A[props] --> B[CodeBlockMoleculeView]
B --> C[toolbar]
B --> D[tabs]
B --> E[content]
```

## Toolbar, tabs and content
Lines: 76-199
The toolbar shows an optional fold button, the title, a language badge, action buttons from the props, a word wrap toggle and a copy button that writes to UIPasteboard and flips an icon to a check. Each button is a ButtonRenderer child with the local flag, so the click stays in the view. Tabs show one ghost or secondary button per file in a horizontal ScrollView. The limit property turns a maxHeight such as 60vh into points from the screen height.

diffLines builds a list of AtomDiffLine values from a declared diff or from old and new text through AtomKit.lineDiff, defined elsewhere. The content ViewBuilder chooses among four branches. If buffer mode is active it draws CodeBufferView. If the block is editable it draws a TextEditor with a monospaced font and focus events, listens on AlmadarBus, a shared event bus defined elsewhere, for a SET_MODE message naming the keys this editor captures, and applies the key capture modifier. If there is nothing to show, it prints a message. Otherwise it draws numbered lines, each with a gutter number, a plus or minus prefix for diffs and a background tone for errors, warnings and diff lines. The prefix, tint and background helpers use switch statements on the line kind.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Showing : ready
Showing --> Folded : fold
Folded --> Showing : expand
```

## The buffer value types
Lines: 228-262
A block of small structs describes buffer mode. CodeBufferCell holds a zero-based row and column and conforms to Equatable, so two cells compare with the equals operator. CodeBufferSelection, CodeBufferDecoration and CodeBufferPopover carry ranges, tones, labels and nested sections. CodeBufferCellStyle holds an optional foreground and background tone for one character, and CodeBufferRun is a piece of text with one foreground tone. These are plain value types with let fields, which makes them copy safely and compare simply.

## The buffer model
Lines: 263-421
CodeBufferModel is a struct built from the props. The comment says every row and column is zero-based and a column counts Unicode scalars, so the model stores lines as arrays of Unicode.Scalar. Its init reads the cursor, the caret shape, the selection, the decorations and the popover, using optional chaining and assigning each stored property once. isActive is true when the props carry a cursor dictionary.

The methods are pure functions of this data. gutter returns line numbers, absolute or relative to the cursor row. selectionSpan turns a selection into the range of cells on one row, using tuple comparison to find the forward order. styles builds a style per character from decorations: a syntax tone sets the foreground and an annotation tone the background, and later decorations win. runs groups neighbouring characters with the same foreground into runs by building a String.UnicodeScalarView. backgrounds joins contiguous cells with the same tone into ranges. caretCharacter, cell and the static keyPayload, cellPayload and hovered helpers support events, and color maps a tone to a theme color with a switch. Because the model has no view code, it can be tested alone.

```mermaid
classDiagram
class CodeBufferModel
class CodeBufferCell
class CodeBufferSelection
class CodeBufferDecoration
CodeBufferModel --> CodeBufferCell : cursor
CodeBufferModel --> CodeBufferSelection : selection
CodeBufferModel --> CodeBufferDecoration : decorations
```

## The buffer view and key handling
Lines: 423-593
CodeBufferView draws the model as a grid of cells. It measures one character cell by drawing a hidden letter M and reading its size with GeometryReader. A ScrollViewReader scrolls to the cursor row when the cursor moves. A ZStack layers the row anchors, the painted selection and background blocks, the text rows as AttributedString built from runs, the caret shape and the character under a block caret. A tap becomes a pointer-down event with the cell under it, and continuous hover reports each newly entered cell once. The popover view places a note below the cursor row when it fits and above it otherwise, using a measured height.

## Key modifiers and the entry point
Lines: 595-637
CodeBufferFocusable makes the view focusable on iOS 17 and later. CodeBufferKeys sends every key press while focused as the key event, keeping hardware keys away from the platform, as the comment says. CodeBlockRenderer is a ViewBuilder function that wraps the display view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as CodeBufferView
participant K as onEvent
U->>V: key press
V->>K: onKey with key and modifiers
K->>V: new cursor props
```
