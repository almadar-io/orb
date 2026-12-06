## What this file is for
Lines: 1-33
This file defines ImportPreviewTreeRenderer, which shows staged import data as grouped, indented trees with a skipped list and confirm and cancel buttons. It belongs to the molecules tier of the Android shell and has the usual signature of props, modifier and onEvent.

The function reads arrays of units and skipped items, an optional entityDisplay object, an indent defaulting to 16, and the confirm and cancel event names. Two local functions follow. formatted turns a JSON value into text using a when expression over the sealed JsonElement types: null shows a dash, arrays join recursively, objects use toString and primitives use their content. A when over a sealed type must cover every case. summary joins the fields of a unit as key and value pairs with a middle dot, using destructuring of map entries.

```mermaid
flowchart LR
A[units] --> B[summary]
B --> C[formatted]
```

## Reusable pieces
Lines: 34-51
groups is the units grouped by targetEntity with groupBy. tile is a composable lambda whose parameter is itself a composable with a ColumnScope receiver, so the caller can write column content inside it. It draws a padded column, or a panel when the surface prop is not none. heading draws a label and a count badge.

## Building the trees
Lines: 52-77
For each group, refs is the set of unit refs. children are the units whose parentRef points to another unit in the group, grouped by parent. roots are the rest. A local recursive function walk appends each unit with its depth to a mutable list and then visits its children, so the tree becomes a flat list in display order. Each row is indented by the indent multiplied by depth, and shows a file icon, the title or ref, and the field summary as a caption.

```mermaid
flowchart LR
A[group] --> B[roots]
A --> C[children]
B --> D[walk]
C --> D
D --> E[flat list]
```

## Skipped list and buttons
Lines: 78-100
When there are skipped items a second tile lists each ref with its reason. Finally, if a confirm or cancel event exists, a right-aligned Row holds an AlmadarButton for each, which sends the event through onEvent. The renderer registry of the shell maps the import preview tree pattern to this function.
