## What this file is for
Lines: 1-46
This file defines TableViewRenderer, the molecule-tier Compose renderer that draws a table of rows for the Android shell. It has the common renderer signature of props, a Modifier and an onEvent callback, and it is annotated Composable so Compose can re-run it when state changes.

The top of the function reads everything it needs. Rows come from almadarRows applied to the entity prop. Columns come from the columns prop, or fields when that is empty, and almadarFields turns them into typed column descriptions. Alignments, item actions, the click, select and sort event names, sort column and direction, selectable, groupBy and pageSize are read next. Two pieces of state are kept with remember: visibleCount for paging, and selected, a set of row ids keyed on the incoming selection so it resets when the prop changes. The data shown is the first visibleCount rows with take, and remaining counts the rest.

The select lambda updates the local set and, if a select event is declared, sends it through onEvent with an envelope built by almadarSelectedPayload. Kotlin lambdas capture the surrounding variables, here the state and props.

```mermaid
flowchart LR
A[props] --> B[rows]
A --> C[columns]
A --> D[events]
B --> E[visible data]
```

## Loading, error and empty states
Lines: 47-53
An if chain handles the cases first. While isLoading is true it draws a skeleton slot, when an error object exists it draws error text, and when no rows are visible it draws an empty slot with the emptyMessage prop, default No rows. Only otherwise does the table itself render. Showing these states is explicit in the props, not guessed.

## Header row
Lines: 54-88
The table is a bordered Column. Its first Row is the header on a muted background. When selectable is true, a checkbox selects or clears all visible ids; if no select event is declared it uses ALMADAR_LOCAL_ACTION and local mode so the check stays on the device.

For each column the header computes whether it is the active sort column and the next direction, which flips asc to desc. Sortable columns with a sort event render a ghost AlmadarButton that sends the column path and next direction as payload and shows a chevron icon matching the state. Others render truncated overline text. A spacer reserves room for the action buttons.

```mermaid
stateDiagram-v2
Unsorted --> Ascending : click column
Ascending --> Descending : click column
Descending --> Ascending : click column
```

## Body rows, grouping and paging
Lines: 89-147
A mutable lastGroup variable tracks the previous group label. For each row, forEachIndexed builds an id, falling back to the index, and a payload with the id and the row. When groupBy is set, the row's nested value is formatted and a labelled divider is drawn whenever the group changes.

Each row is a Row tagged for verification with VerificationIds.row, made clickable when itemClickEvent exists, and holds an optional checkbox, one Box per column and row actions. Badge and boolean cells use AlmadarFieldCell; others use truncated text formatted with formatFieldValue. If rows remain, a Show more button raises visibleCount by the page size or five. At the end, the crate uses this function through the pattern lookup, with helpers defined in sibling files.
