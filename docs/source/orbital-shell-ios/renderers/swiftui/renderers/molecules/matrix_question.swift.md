## What this file is for
Lines: 1-25
This file renders the matrix question molecule, a survey grid where each row is a question and each column a rating option. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

MatrixQuestionMoleculeView is a struct conforming to View. Its State property answers is a dictionary from row id to the chosen value. A custom init copies props and onEvent, loops over the incoming values dictionary with a tuple pattern, converts each value to text with AtomKit.scalar, and seeds the State through the _answers storage.

The columns property returns the given columns, or the same five agreement levels from Strongly Disagree to Strongly Agree that the Likert scale uses, built by mapping an array of tuples into dictionaries.

## The grid layout
Lines: 27-47
The body reads rows, columns, the changeEvent name and a compact flag for the small size. A vertical stack holds an optional h4 title and a horizontal ScrollView, so wide matrices scroll. Inside it is SwiftUI's Grid, a container that aligns cells in rows and columns.

The first GridRow is a header with an empty corner cell and one muted caption per column. A divider follows, marked with gridCellUnsizedAxes so it does not widen the column.

```mermaid
flowchart LR
A[Title] --> B[Header row]
B --> C[Divider]
C --> D[Question rows]
```

## Rows and answers
Lines: 43-80
For each row, a GridRow shows the row label, left aligned through gridColumnAlignment, then one ButtonRenderer per column. A button shows a check circle when answers for that row equals the column value and a plain circle otherwise. Its aria-label combines the row and column labels, so a screen reader hears the question and the option.

The button's onEvent closure writes the value into answers first, then, when a changeEvent exists, sends it with a payload of rowId and the raw value. The selected button carries the selected accessibility trait.

```mermaid
stateDiagram-v2
[*] --> Unanswered
Unanswered --> Answered : tap column
Answered --> Answered : tap other column
```

## The public renderer
Lines: 83-90
MatrixQuestionRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.
