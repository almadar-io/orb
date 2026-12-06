## What this file is for
Lines: 1-25
This file defines SortableListRenderer, a list whose rows can be moved up and down with buttons. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the rows with almadarRows, defined elsewhere, a reorder event name, whether the controls sit on the left, an optional renderItem template node and an optional declared payload object. The current order is state keyed on items: var order by remember(items) mutableStateOf(items), so a new list from the program resets the order. The local list changes at once, and the event reports the change.

```mermaid
flowchart LR
A[items] --> B[order state]
B --> C[rows]
```

## Moving a row
Lines: 26-52
For each row, id comes from the row or its index, and fields is the list of primitive fields except id, built with filter and map. move is a lambda taking a target index. It copies the list with toMutableList, removes the row at its index with removeAt and inserts it at the target, then stores the new list. Then it calls onEvent with the reorder event and an envelope that merges any declared payload with the from index, the to index and the item. Maps are merged with the plus operator, so the declared payload comes first and the new keys follow.

controls is a composable lambda drawing a Column with two buttons: move up with a chevron up, disabled for the first row, and move down, disabled for the last. Each button has the same payload as the event it triggers and an accessibility label.

## Rows
Lines: 53-65
Each row is a Row tagged with verificationContainer for tests. The controls come first when the handle is on the left and last when it is on the right. The body is the template, drawn through RenderChild with weight 1, or AlmadarRecordFields showing the record's fields. The renderer sends only index changes, and persistence is left to the program.

```mermaid
sequenceDiagram
participant User
participant Button
participant List
participant Runtime
User->>Button: tap move down
Button->>List: move index plus one
List->>List: order updated
List->>Runtime: onEvent reorder fromIndex toIndex item
```

The renderer registry of the shell maps the sortable list pattern to this function.
