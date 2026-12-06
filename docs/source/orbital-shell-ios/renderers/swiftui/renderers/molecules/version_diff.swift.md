## What this file is for
Lines: 1-40
This file draws the version diff molecule for the iOS shell's SwiftUI renderers: a comparison of two revisions of a text, shown side by side or inline, with added and removed lines coloured. The tier comment marks it as a molecule styled only by theme tokens.

VersionDiffMoleculeView is a View struct. It reads the theme and the horizontal size class from the environment, and keeps four State values: before and after (the chosen revision ids), inline (the view mode) and revealed, a set of gap ids the user expanded. A custom init seeds before and after from the beforeId and afterId props, falling back to the first and second revisions, and seeds inline from the view prop.

A private static function revisions keeps only entries that have a non-empty id, a label and content. A nested private enum Row has three cases with associated values: header with a string, line with an AtomDiffLine, and gap with two ints. An enum with data lets one array hold different kinds of row, and a switch later handles each. AtomDiffLine and AtomKit.lineDiff are defined elsewhere.

Computed properties pick the active revisions. The props win when the caller controls the selection, otherwise the State values, and a lookup falls back to the first or second revision.

```mermaid
classDiagram
Row <|-- header
Row <|-- line
Row <|-- gap
```

## Building and collapsing rows
Lines: 42-86
The rows property has two sources. When the hunks prop exists, flatMap turns each hunk into a header row followed by its lines mapped to AtomDiffLine values. Otherwise AtomKit.lineDiff compares the two revision contents and each result becomes a line row.

collapsed shortens long unchanged stretches. It defines two small nested functions, unchanged and isLine, that use if case pattern matching to test an optional Row. It then walks the list with a while loop. A changed row is copied as is. For a run of unchanged rows it keeps up to three lines of context on each side that touches a changed line, counts the hidden rows in between, and replaces them with one gap row when at least four would be hidden and the user has not revealed that gap. Slicing with ranges such as i up to j copies a part of the array.

```mermaid
flowchart LR
A[hunks or lineDiff] --> B[rows]
B --> C[collapsed]
C --> D[body]
```

## The body and the toolbar
Lines: 88-159
body counts added and removed lines with filter and pattern matching, then builds a VStack with the toolbar, a meta line and a Group. The Group has four branches: a message for empty hunks, a side by side HStack on a regular width, a stacked VStack on a compact width, and a single inline column. Each column is produced by the same column function with a side name.

toolbar maps revisions to option dictionaries and returns an AtomFlowLayout. It shows a Compare label with two pickers when the diff is computed from revisions rather than hunks, an optional language badge, and plus and minus count badges. A ghost button toggles inline mode through a closure that ignores the event, and a Revert button appears when revertEvent is set, sending the before revision id.

```mermaid
stateDiagram-v2
[*] --> SideBySide
SideBySide --> Inline : toggle
Inline --> SideBySide : toggle
```

## Pickers and metadata
Lines: 161-189
picker wraps a SelectRenderer. Its closure reads the chosen id out of nested optional dictionaries, calls the set closure parameter to update local State, and sends the select event when one is declared. The set parameter is marked escaping because it outlives the call. meta shows author and timestamp lines for the two revisions, only when at least one has such data, and describe builds the text with string interpolation.

## Columns and lines
Lines: 191-237
column draws one scrolling column. It loops over rows with ForEach and a switch on the Row enum. A header row is monospaced text on an info tint. A gap row is a ghost button whose closure inserts the gap id into revealed, which expands it. A line row is skipped on the before side when it was added and on the after side when it was removed.

lineView works out whether the line changed, its line number for the side, a plus or minus prefix in inline mode, and a tint of success, error or foreground. It draws the number, the prefix and the content in monospaced text with a faint tint background. Padding uses a fraction of a spacing token.

## How the rest of the crate uses it
Lines: 240-247
VersionDiffRenderer is a ViewBuilder function returning AnyView. Erasing the type lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent.
