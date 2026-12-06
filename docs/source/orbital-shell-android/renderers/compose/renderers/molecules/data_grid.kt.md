## What this file is for
Lines: 1-52

This file renders a grid of cards for a list of rows on Android. Each card shows fields from one row, with optional image, checkbox and action buttons. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout.

DataGridRenderer reads the rows with almadarRows from the entity prop, and the fields from the fields or columns prop through almadarFields, both defined elsewhere. It reads item actions and the event names for item click, selection and load more, a selectable flag, an image field, a page size, a column count and a gap token. Two remembered states hold how many cards are visible, which starts at the page size or unlimited, and the set of selected ids. The visible data is items.take of that count, with a remaining count. The select lambda stores the new set and sends the selection event with a payload from almadarSelectedPayload.

Four states are chosen with if and else if: loading shows a skeleton slot, an error shows an error text, no rows shows an empty slot, and otherwise the grid.

```mermaid
flowchart LR
A[entity rows] --> B[take visibleCount]
B --> C[cards]
D[Show more] --> B
```

## The grid
Lines: 53-98

AlmadarBoxWithConstraints gives the available width. The column count is chosen with a when without a subject: zero means adaptive, below the small breakpoint one column, then at most two or three, else the requested count. LazyVerticalGrid uses fixed columns or adaptive columns with a minimum card width. Lazy grids compose only the cards on screen.

When selection is on and something is selected, a first item spanning every column, using GridItemSpan with maxLineSpan, holds a select-all checkbox that toggles all visible ids. Each card is a Material Surface with a verification id, a click handler when an item click event exists, and a border in the primary color when selected. The title is read from the first field with an h3 or h4 variant.

## Card body and paging
Lines: 99-154

A card may show an image through ImageRenderer with a 16 to 9 aspect, then a Row with a checkbox and a Column. The Column has a header row with the heading field and the row actions, where the first primary action is shown inline up to a cap and the rest go to an overflow, and then AlmadarRecordFields draws the other fields, skipping the title. All these helpers are defined elsewhere.

If cards remain, a full-width item shows a Show more button that increases the visible count by the page size or five. With infiniteScroll, hasMore and a load more event, a last item runs a LaunchedEffect keyed on the data size that sends the load more event when it enters composition, which in a lazy grid happens when the user scrolls to it.

```mermaid
sequenceDiagram
User->>Grid: scroll to last item
Grid->>onEvent: loadMoreEvent
Host->>Grid: more rows in props
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
