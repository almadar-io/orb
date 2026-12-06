## What this file is for
Lines: 1-34
This file defines RepeatableFormSectionRenderer, a form section whose items the user can add, remove and reorder, such as a list of phone numbers. It is a molecule in the Android shell. Two private const vals at the top name the events the section sends, SECTION_ADDED and SECTION_REMOVED. A const val is a compile-time constant, and private limits it to this file.

The function reads the section type, the items, the minimum and maximum item counts, and a read only flag. From them it derives canAdd, canRemove and canReorder with boolean expressions, and track, which says whether the state in which an item was added should be recorded. It also reads an optional renderItem template node. order is state keyed on items, holding the displayed order so reordering can happen locally.

```mermaid
flowchart LR
A[readOnly] --> D[canAdd]
B[maxItems] --> D
A --> E[canRemove]
C[minItems] --> E
```

## The add button
Lines: 35-53
addButton is a composable lambda taking a variant string. It draws an AlmadarButton with a plus icon that sends SECTION_ADDED with the section type, the index of the new item and, when tracking is on, the current state name and a timestamp from java.time.Instant. The same lambda is reused in the header and in the empty state with different variants.

## Header and empty state
Lines: 54-72
A Column shows the title, a count such as 2/5 built by string concatenation, and the add button when allowed. If the list is empty, an AlmadarPanel shows a message and a primary add button.

## Each item
Lines: 73-117
For each item, a panel shows optional audit text, such as the state it was added in. If reordering is allowed, up and down local buttons swap items: they copy the list with toMutableList, remove the item and insert it at the new index, then assign the new list to order. Those moves are visual only. The item content is either the template node drawn through RenderChild or, when no template exists, AlmadarRecordFields built from the item's primitive fields except id. A remove button sends SECTION_REMOVED with the section type, index and item id.

```mermaid
sequenceDiagram
participant User
participant Section
participant Runtime
User->>Section: tap add
Section->>Runtime: SECTION_ADDED type and index
User->>Section: tap trash
Section->>Runtime: SECTION_REMOVED type index id
```

## Minimum warning
Lines: 118-125
If there are fewer items than the minimum, a warning caption says how many are required, with a special singular message for one. The renderer registry of the shell maps the repeatable form section pattern to this function.
