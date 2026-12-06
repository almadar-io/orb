## What this file is for
Lines: 1-40
This file defines VersionDiffRenderer, a molecule-tier Compose renderer that compares two revisions of text and shows added and removed lines, either side by side or inline. It carries OptIn for the experimental FlowRow API and has the usual props, Modifier and onEvent signature.

It reads the revisions array, keeping objects that have an id, label and content. Hunks are an optional precomputed diff. State holds the selected before and after ids, the inline view flag and a set of revealed gap ids. Active ids prefer the props, so the host can control the choice, and the two revisions are looked up with firstOrNull and fallbacks.

## Building diff rows
Lines: 41-74
A local class DiffRow carries a kind, header, an optional AlmadarDiffLine, an id and a count. When hunks are given, each hunk becomes a header row followed by line rows built from its lines. Otherwise almadarLineDiff compares the two contents and returns lines.

Then the code folds long unchanged stretches. A while loop walks the rows; changed rows pass through. For a run of unchanged rows it keeps up to three lines of context on each side that touches a change, and if more than three lines would be hidden and the gap is not revealed, it inserts a gap row with the hidden count. This keeps long files short. The variable shown is a mutable list that the UI reads.

```mermaid
flowchart LR
A[revisions] --> B[almadarLineDiff]
C[hunks] --> D[DiffRow list]
B --> D
D --> E[shown with gaps]
```

## Helpers for pickers and lines
Lines: 75-131
Counts of added and removed rows are taken with count. compact is true when the screen width is below a breakpoint. The options array feeds a picker lambda that wraps SelectRenderer and, on change, assigns the new id to local state and sends the optional select event with the id.

describe builds a revision caption from label, author and timestamp. lineView is a composable lambda drawing one line with a line number, an optional plus or minus prefix and monospace text, tinted green for added and red for removed. column draws one side or the inline view as a scrollable Column: hunk headers, gap buttons that add the gap id to revealed, and lines, hiding added lines in the before side and removed lines in the after side.

```mermaid
stateDiagram-v2
Collapsed --> Revealed : press unchanged lines
SideBySide --> Inline : toggle view
Inline --> SideBySide : toggle view
```

## Panel layout
Lines: 132-190
AlmadarPanel holds a header FlowRow with a commit glyph, the two pickers when not using hunks, a language badge, counts badges, a view toggle button and an optional Revert button that sends the revert event with the before revision id. A caption row shows who changed what when author or timestamp data exists.

The body is chosen by state: a message when hunks is empty, two weighted columns separated by a hairline for side by side on wide screens, stacked columns on compact screens, or a single inline column. Heights are capped with heightIn based on density tokens. The shell calls this renderer by pattern name, and helpers such as AlmadarPanel and almadarLineDiff are defined elsewhere.
