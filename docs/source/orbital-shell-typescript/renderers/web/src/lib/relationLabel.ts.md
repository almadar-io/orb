## What this file is for
Lines: 1-8
This file is the single owner of how a relation value reads on screen. Its header lists the consumers: DocumentDetails, DetailPanel, TableView, DataList, DataGrid and DataTable. Sharing the logic means every surface resolves a relation the same way instead of showing the text of an object or a raw id. It imports the FieldValue type from core.

## relationLabel
Lines: 10-25
relationLabel takes a FieldValue and optional options, a readonly array of value and label pairs. It returns null for anything that is not a hydrated row: null, a non-object, an array or a date. Then it reads the id and returns null when the id is missing. It converts the id with String and uses the optional find on the options to get the matching label, falling back to the id text itself. The union return type string or null makes the caller handle absence. The label comes from the kernel's declared display field, as the comment says.

```mermaid
flowchart LR
A[FieldValue] --> B[relationLabel]
C[options] --> B
B --> D[label or id]
B --> E[null]
```

## relationDisplayLabels
Lines: 27-48
relationDisplayLabels returns a list of strings. An empty, null or undefined value gives an empty list. An array is flattened with flatMap, calling the function on each item recursively. A single value first tries relationLabel. If that fails, the value is treated as a bare foreign id: the function converts it to a string, looks for a matching option, and returns the label or the raw text. The doc comment lists the three cases it covers: hydrated rows, bare ids, and empty values.

## resolveRelationCellDisplay
Lines: 50-69
resolveRelationCellDisplay decides whether a table cell is relation-shaped and, if so, gives one display string. Empty values give undefined. It computes isObjectShaped as true for a non-date object or an array that contains such an object. If the value is not object-shaped and no options exist, it returns undefined so the caller uses its own scalar formatter. Otherwise it joins the labels with a comma and a space, or returns undefined when there are none.

```mermaid
sequenceDiagram
participant Table as Display pattern
participant Cell as resolveRelationCellDisplay
participant Labels as relationDisplayLabels
Table->>Cell: value and options
Cell->>Labels: value and options
Labels-->>Cell: label list
Cell-->>Table: joined text or undefined
```

## How the crate uses it
Lines: 68-69
The display patterns named in the header call resolveRelationCellDisplay for each cell and the detail views call relationDisplayLabels. Those components are defined elsewhere in the renderer.
