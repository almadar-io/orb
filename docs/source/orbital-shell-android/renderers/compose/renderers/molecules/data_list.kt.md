## What this file is for
Lines: 1-65

This file renders a list of rows on Android in several looks: a plain list, compact and card variants, a chat message list and a feed grouped by sender. It also supports swipe actions, long press, reorder buttons, grouping, sorting and paging. It is a molecule renderer in the Compose shell. OptIn marks experimental foundation and layout APIs.

DataListRenderer starts by reading a long list of props: rows via almadarRows, fields, item actions, swipe action lists, a set of event names, the variant, grouping and sender field names, the current user, sorting and page size. A when maps the gap name to a spacing token. Fields are examined to find the content field, which is the first body field, else the first heading, else the first field; the other fields become row fields or feed meta fields. The timestamp field is the first with a date or time format. The timeOf lambda parses a row's time.

## State, sorting and empty cases
Lines: 66-92

The visible count is remembered state. When a sortBy field is named, a Comparator is built with compareBy on the nested field's text, reversed for descending, and used with sortedWith. The data is the first visibleCount ordered rows, and the remaining count follows.

Loading, error and empty cases are chosen with if and else if. The empty branch checks almadarSaysNothingWhenEmpty so an author can ask for no empty message. Otherwise a Column holds the rows. Mutable local variables lastGroup and previousRow track state across the loop: a changed group value draws a labelled divider and resets the previous row.

## Row gestures
Lines: 93-124

For each row the code builds a payload with the id and the row, the sender, and whether the row was sent by the current user. It splits actions into inline ones and an overflow list, adding swipe actions to the overflow, labelled with the swipe events. A drag distance is remembered per row id. The row Modifier chains test tags, then optionally a pointerInput drag handler that sends the left or right swipe event when the drag passed a threshold, then optionally combinedClickable for click and long press, or clickable for click only. The let function applies a modifier conditionally.

```mermaid
flowchart LR
A[row] --> B[rowModifier]
B --> C[swipe]
B --> D[long press]
B --> E[click]
```

## Feed and message rows
Lines: 125-208

In the feed variant a row continues the previous one when the sender is the same and the time gap is within a window of minutes, computed with java.time.Duration. A continuation drops the avatar and header. The row shows an avatar, author name and a short local time, the content, meta fields as badges or captions, and a reply summary with avatars and a reply count that sends the reply event.

In the message variant the row is a bubble aligned to the end when sent by the current user, with different colors, the sender name for others, the content and other fields.

## Default rows and paging
Lines: 209-249

The default row shows the record fields, move up and move down buttons when reorderable, sending a reorder event with from and to indexes clamped to the list, and the row actions. Card and compact variants add dividers. At the end a Show more button increases the visible count, and infinite scroll sends the load more event from a LaunchedEffect keyed on the data size.

```mermaid
sequenceDiagram
User->>Row: swipe past threshold
Row->>onEvent: swipe event with row payload
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
