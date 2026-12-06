## What this file is for
Lines: 1-60
This file renders the import-preview-tree pattern for the Dioxus renderer: a preview of staged import units, grouped by target entity and shown as an indented tree, followed by the skipped entries and confirm and cancel buttons. The header comment says it is the web ImportPreviewTree. ImportPreviewTreeRenderer is a unit struct with an associated constant NAME.

Inside render, two closures are defined first. box_class joins a transparent base class with an extra class, and typo builds a typography spec with an optional class. A nested function fmt_field turns any Value into display text. It matches every variant of the Value enum with no wildcard arm, so the compiler would refuse to build if a variant were added without handling it. Arrays are formatted by calling the function on each item, which makes the function recursive.

## Grouping units and walking the tree
Lines: 61-126
The code reads units, skipped entries and indent from the props, and an entityDisplay map. Units are grouped by their targetEntity in first-seen order, using iter_mut with find to locate a group, and a match on the Option result to push or start a new group.

For each group, a label comes from the entity's plural name or the entity itself. Units whose parentRef points at another unit in the same group are children. The code finds the roots, and then walks the tree with an explicit stack, a Vec of unit references and depths, with while let and pop. Children are pushed in reverse order so they come out in order. Each visited unit becomes a row with an indent in pixels, a title, a summary line of sorted field values joined by a dot, and its ref. An explicit stack avoids recursion, so a deep tree cannot overflow the call stack.

```mermaid
flowchart LR
A[units] --> B[group by entity]
B --> C[root units]
C --> D[stack walk]
D --> E[rows]
```

## Buttons, badges and classes
Lines: 127-194
The confirm and cancel events come from onConfirm and onCancel, filtered for empty strings. Two closures, action_button and count_badge, build button and badge specs by hand with a ValueMap. The cancel and confirm buttons exist only when their events do, through map on an Option. Skipped entries become pairs of a ref and a reason. Many class strings are prepared with box_class, and a few specs are built once: a file icon, an empty-state text and a skipped label.

## The markup and use
Lines: 195-238
The output is a column div. If there are no units it shows a muted message. For each group it draws a bordered tile with a label and a count badge, then each row with a padding-left style, an icon, the title and the summary. A tile for skipped entries follows when there are any, and a row of buttons ends the block when either exists.

The registry module registers this renderer under import-preview-tree. Import flows use it with the import-progress and import-source-picker patterns.

```mermaid
sequenceDiagram
participant R as Registry
participant I as ImportPreviewTreeRenderer
participant B as button spec
R->>I: render props
I->>B: confirm and cancel
B-->>R: Element
```
