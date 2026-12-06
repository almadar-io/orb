## What this file is for
Lines: 1-65
This file draws a week calendar grid on iOS: day columns, hourly slots, event chips and navigation. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. CalendarGridMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme. Its State holds a day offset and the measured width.

Two static members are shared by all instances. calendar is a computed static property that makes a Gregorian Calendar whose week starts on Monday. dayKey is a static let initialized by a closure, a DateFormatter with a fixed POSIX locale and a year-month-day format, so the keys never depend on the user's region. Computed properties read the events and the names of the start, end and title fields, with defaults.

weekDays finds the start of the week for the anchor date and builds seven days with compactMap. visible chooses how many days to show: a fixed dayWindow of 1, 3 or 7, or one, three or seven days by the measured width against breakpoint constants from AlmadarBreakpoints, defined elsewhere. start and end parse event fields into optional dates, and slots uses given time slots or computes hourly labels covering the events, between 9 and 17 at least.

```mermaid
flowchart LR
A[events] --> B[slots range]
C[weekStart] --> D[weekDays]
E[width] --> F[visible count]
```

## Events in slots and navigation
Lines: 67-116
starting lists the events that begin on a day in a given hour, and continuing tells whether a slot lies between an event's start and end, so a long event marks later slots as occupied. chip builds the node shown in a slot: a row template bound to the event through AtomRowTemplate.bind when the props supply a renderItem, or a small badge with the title, wrapped in a box that carries an action when an event click name is set.

step moves the window by a number of days and clamps the offset. nav builds a ghost icon button through ButtonRenderer that steps and sends the optional swipe event; AtomKit.eventOrLocal decides whether the button action stays local. emitSlot sends the long press event with the day as an ISO 8601 string and the slot time merged into the configured payload.

```mermaid
sequenceDiagram
participant U as User
participant S as Slot cell
participant K as onEvent
U->>S: long press
S->>K: longPressEvent with date and time
```

## The body
Lines: 118-184
The body computes the shown days by dropping the offset and taking the visible count. It draws a header row with previous and next buttons around a range text, and a Grid, the SwiftUI table layout, with a header GridRow of DayCellRenderer cells and one GridRow per slot with a time label and a TimeSlotCellRenderer for each day. Each slot cell gets a long press gesture and a test identifier. A drag gesture across the grid steps by one window and sends the swipe events depending on the direction. GeometryReader inside a background modifier measures the width and writes it to State, which then feeds visible.

## Range text and the entry point
Lines: 186-203
range builds the heading text from the first and last shown day with a localized date template, and shows one date when both are the same. CalendarGridRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
