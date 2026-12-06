## What this file is for
Lines: 1-31
This file defines TimelineRenderer, an organism-tier Compose renderer that shows events along a line, vertically or horizontally. It carries OptIn for the experimental FlowRow API and has the usual props, Modifier and onEvent signature.

It reads which entity fields hold the title, description, date and status, the item actions that have an event, and a look name that defaults to vertical-spacious.

## Getting the items
Lines: 32-45
The items are the items prop as JSON objects. When that list is empty, ifEmpty runs a lambda that maps the entity rows to objects with an id, title, description, date and status, each read from the named field with almadarNested and formatFieldValue, and a status defaulting to pending. Two small lambdas, typed as functions from String to String, map a status to a colour tone and an icon name with when: complete is success and a check, active is primary and a clock, error is error and an alert, and anything else is muted and a circle.

```mermaid
flowchart LR
A[items prop] --> C[items]
B[entity rows] --> C
C --> D[entry per item]
```

## Loading, error and empty cases
Lines: 46-52
An if chain draws a skeleton while loading, an ErrorStateRenderer for an error and an EmptyStateRenderer when there are no items, using AlmadarNoEvent so those states send nothing.

## One entry
Lines: 53-97
horizontal is true for the horizontal and swimlane looks, and the gap depends on the look. entry is a composable lambda taking an item and its index. It reads the status, whether the item is last, its tags and a copy of the item without the icon key, built with the minus operator on the map. The line colour is the border colour for pending and the tone's solid colour otherwise.

The entry is a Row with intrinsic minimum height and a verification tag. Its first Column holds the status glyph and, for vertical looks that are not the last item, a thin weighted line. The second Column holds the title, a formatted date, a description, tag badges and the item actions. Each action button sends its event with a payload from almadarActionPayload that includes the row.

```mermaid
stateDiagram-v2
pending --> active : starts
active --> complete : done
active --> error : fails
```

## Layout and use
Lines: 98-114
The outer Column shows an optional title. Horizontal looks use a Row with a horizontal scroll, and vertical ones use a Column, with extra spacing only for the compact look. The shell resolves this renderer by pattern name. almadarRows, almadarTone and AlmadarBadge are defined elsewhere in the package.
