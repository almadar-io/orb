## What this file is for
Lines: 1-61

This file renders a week calendar on Android: a row of day headers and a grid of hour slots with events placed in them. It is a molecule renderer in the Compose shell. OptIn marks the experimental combinedClickable API used for long press.

CalendarGridRenderer reads the events with almadarRows and the field names used to read each one, with defaults for title, start and end. It reads event names for long press, slot click, day click, event click and left and right swipes. The lambda isoOf turns a local date into an ISO instant at UTC midnight. The week anchor is parsed from the weekStart prop or today, and almadarWeekStart gives the first day; weekDays is seven dates built with a long range and map.

startOf and endOf are lambdas that read a nested field and parse a date time. The time slots come from the props, or, when absent, from the data: the code starts from 9 to 17 and widens to cover every event's start hour and end hour, then formats hours as HH:00 strings. The state has a drag distance and an offset for paging days.

## Responsive window and swipe
Lines: 62-85

AlmadarBoxWithConstraints gives the width. A when-like chain chooses how many days are visible: one on narrow screens, three on medium and seven on wide ones, unless dayWindow sets it. The first visible day is the offset clamped with coerceIn, and subList slices the days. Next and previous availability follow from it.

The outer Column carries test tags and, when a swipe event is named, a pointerInput handler with detectHorizontalDragGestures. It accumulates the drag, and on drag end sends the left or right swipe event if the distance passed a threshold computed from a spacing token. Choosing Modifier or Modifier with the handler by if keeps the chain free of unused handlers.

```mermaid
sequenceDiagram
User->>Column: drag horizontally
Column->>Column: add delta to dragX
Column->>onEvent: swipe event if past threshold
```

## Header and slot grid
Lines: 86-172

When fewer than seven days show, a Row has Previous and Next local buttons and a date range label. A header Row shows a DayCellRenderer for each day, passing the date, whether it is today, the day click event and an ISO payload.

Then one Row per slot: an hour label and one cell per day. The events in a cell are filtered by day and hour. The cell has a hairline border and, when long press or slot click events are named, combinedClickable with a click that sends the slot and day and a long click that sends the long press payload merged with the date and time. Each event is drawn as a muted panel with its title, clickable when an event click event is named, with a verification id for tests.

The pattern registry, defined elsewhere, maps the pattern name to this function, and DayCellRenderer is defined elsewhere.
