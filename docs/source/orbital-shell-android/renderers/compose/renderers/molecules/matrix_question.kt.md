## What this file is for
Lines: 1-32
This file defines MatrixQuestionRenderer, a survey question with several rows, each answered from the same set of columns. It is a molecule in the Android shell and follows the usual signature of props, modifier and onEvent. The OptIn annotation acknowledges the experimental FlowRow.

The function reads the rows as JSON objects and builds the columns the same way the Likert scale does: five default labels paired with numbers, or declared value and label pairs, with an explicit List of Pair type so both branches agree. A destructured pair is a Kotlin data class feature that lets later code name the value and label directly.

State is one map from row id to the chosen text: var values by remember(incoming) mutableStateOf of a map built with mapValues from the incoming object, or an empty map. Because the map is immutable, updates replace it with a new one.

```mermaid
flowchart LR
A[columns] --> C[radio per cell]
B[rows] --> C
C --> D[values map]
```

## Rows and radio buttons
Lines: 33-59
A Column carries a title and an accessibility label. For each row, a Column marked with verificationContainer, a testing marker defined elsewhere, shows the row label and a FlowRow of AlmadarRadio entries, one per column. A radio is checked when values for the row id equals the column text. Its callback updates values using the plus operator on the map, which adds or replaces the entry for that row, and sends the changeEvent with the row id and the chosen value. A divider separates rows, drawn for all but the last, found with lastIndex.

```mermaid
sequenceDiagram
participant User
participant Radio
participant Renderer
participant Runtime
User->>Radio: tap
Radio->>Renderer: callback
Renderer->>Runtime: onEvent rowId and value
```

The renderer registry of the shell maps the matrix question pattern to this function.
