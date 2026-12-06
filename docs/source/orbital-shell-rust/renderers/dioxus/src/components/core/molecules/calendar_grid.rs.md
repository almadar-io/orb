## What this file is for
Lines: 1-52
This file renders the calendar-grid pattern, a weekly grid of days and time slots with events. It is ported from the web CalendarGrid component and sits in the core molecules folder of the Dioxus renderer crate. Almost everything it draws is a spec of other patterns such as box, day-cell, time-slot-cell and badge, which the registry renders.

CalendarGridRenderer is a unit struct. GridProps carries the props, an owned view and the registry. Two constants set the default first and last hour. Moment holds a date string and a count of seconds and derives PartialOrd, which gives it an ordering by field order, date first and then seconds. For ISO date strings that matches time order.

node is a helper that pushes children into a field list only when there are any, then calls pattern_spec. parse_moment accepts only a string value and uses calendar_local_moment, defined elsewhere in orbital_core, with the question mark operator for the failure case. field reads a path from a row.

## Matching events to slots
Lines: 53-125
start_of and end_of read a moment from a named field. slot_hour reads the part of a slot label before the colon as a number, using split, next with the question mark, and parse with ok. event_in_slot tests that an event starts on a given day in a given hour, using a let-else on a tuple of two Options to bail out with false. event_continues builds a Moment for the slot start and checks that it falls strictly between the event's start and end, so multi-hour events show a thin continuation bar in later slots.

default_slots computes the hour range. It begins with the default hours, then widens it over all events, and includes the last hour of an event that ends the same day, taking care of an end exactly on the hour. The range first to last, inclusive, is mapped to labels such as 09:00 with a width specifier of two and zero padding. text_of turns several Value kinds into text with a match.

```mermaid
flowchart LR
A[events] --> B[start and end moments]
B --> C[event in slot]
B --> D[event continues]
B --> E[default slots]
```

## Week days and the renderer
Lines: 126-168
monday_of finds the Monday on or before a date, stepping back one day at a time with pred_opt, which returns None at the edge of the calendar type. week_days reads the weekStart prop, or uses the current week, and asks calendar_days for seven days. date_range formats a first and last day label with a dash. The DioxusPatternRenderer impl mounts the CalendarGridView component with cloned props, an owned view and the registry.

## State and closures
Lines: 169-246
CalendarGridView keeps an offset signal for paging. It reads the events and field names, then the days, the visible day window from calendar_day_window, and a clamped offset. Saturating subtraction avoids underflow on unsigned numbers. It takes the visible days with skip and take and a Vec of references into the day list. A grid column class depends on the count.

Two local closures build specs. event_press returns a list with an action and the event as the payload when onEventClick is set. render_event builds a box with the event title and the color class, and render_continuation builds a thin bar for continuing events. Closures borrow what they use, so they can read the field names without copies.

## Header, slots and body
Lines: 247-401
The header cells start with an empty corner built from std::iter::once, chained with a cell per visible day with chain and map. Each day cell holds a day-cell spec and a badge with the number of events that start on that day. The slot rows are built by mapping over the slots. Each row has a time label and a time-slot-cell for each visible day, filled with event boxes and continuation bars in a vstack, with an occupied flag and an optional click event with a date and time payload. The body spec combines the header and the scrolling rows and the registry renders it.

```mermaid
sequenceDiagram
participant V as CalendarGridView
participant S as Specs
participant G as Registry
V->>S: header cells and slot rows
S-->>V: body spec
V->>G: render spec
G-->>V: Element
```

## Pager and markup
Lines: 402-490
The pager exists only when fewer than seven days are visible, built with bool::then. It makes previous and next button specs with local action names and a text for the shown range. Each is rendered with render_with_local_sink, defined elsewhere, so its click is handled by a closure that changes the offset signal and returns true when the event was its own. The final rsx shows the optional pager and the body in a root div with surface classes. The registry, defined elsewhere, uses this renderer for calendar-grid specs.

```mermaid
stateDiagram-v2
[*] --> Offset0
Offset0 --> OffsetN : next
OffsetN --> Offset0 : previous
```
