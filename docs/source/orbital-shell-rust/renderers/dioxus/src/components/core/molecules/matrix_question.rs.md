## What this file is for
Lines: 1-43
This file renders the matrix-question pattern for the Dioxus renderer: a survey table with one row for each question and one column for each answer, with a radio in each cell. The header comment says it mirrors MatrixQuestion.tsx on the web. MatrixQuestionRenderer is a unit struct with an associated constant NAME.

DEFAULT_COLUMNS is a const array of five pairs of a number and a label, a fixed-size array whose length is part of its type. same compares two values as numbers when both are numbers and as strings otherwise, with a guard inside matches!. display turns a value into text. These two helpers are the same as in the likert-scale file, which is a nearby, similar renderer.

## Reading props
Lines: 45-92
render reads the size and picks cell, radio and label classes with an if expression that returns a tuple. The columns come from the props, as pairs of a value and a label, or from the defaults. The rows, the current values object, the disabled flag and the optional title are read next. The title becomes a typography spec with map on an Option.

The change event name comes from changeEvent. A copy of the column values lets a click turn a column index back into a value.

```mermaid
flowchart LR
A[columns prop] --> C[columns list]
B[DEFAULT_COLUMNS] --> C
C --> D[table header]
E[rows prop] --> F[table body]
```

## The table
Lines: 93-157
The output is a div with a scrolling table. The header row has an empty corner cell and a cell for each column label. Each body row has a row header with the question label and one cell for each column.

For each row the code builds an id, a label and a radio group name, and reads the selected value for that row from the values object. Odd rows get a stripe class. Each cell builds a radio spec, checked when the row's selected value equals the column value, with an aria-label that joins the row and column labels.

A div around the radio has a move closure for onclick. It returns when disabled, and otherwise sends the change event with the row id and the column value. The clones of the event name, row id and value are made in the loop, so each closure owns its own copy.

```mermaid
sequenceDiagram
participant U as User
participant C as cell
participant S as sink
U->>C: click
C->>S: changeEvent with rowId and value
```

The registry module registers MatrixQuestionRenderer under matrix-question, and survey programs listen for the change event.
