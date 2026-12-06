## What this file is for
Lines: 1-25
day_cell.kt defines DayCellRenderer, the Compose function for the day-cell pattern: one day in a calendar header, showing a weekday and a day number, highlighted when it is today and optionally clickable. It is in generated.patterns.core under atoms. The imports add background, clickable, Color, FontWeight and Role. It uses the shared renderer signature.

## Parsing the date
Lines: 26-35
The function reads the palette, the date string, the isToday flag and the onClick event name. The date is parsed inside remember keyed on the raw string, so parsing only repeats when the input changes. The parse uses runCatching, Kotlin's way to wrap a block in a Result, followed by getOrNull and the elvis operator to fall back to the current date. The parser is a SimpleDateFormat with the pattern yyyy-MM-dd, applied to the text before any T, which drops a time part.

Three text values come from java.text and java.util classes: a short weekday name in the user's locale, the day number from a Calendar, and a full localized date used as the accessibility description.

## The cell
Lines: 36-64
cell is a var Modifier that fills the width and tints the background when today. If a click event exists it adds clickable with the Button role and an onClickLabel of the full date, and the click sends the event with eventEnvelope and a payload carrying the raw date string. It also adds a verification tag.

A Box carries the label, which defaults to the full date. A Column centers a weekday Text, in primary when today, and a Surface of twice the default icon size holding the day number. The surface is filled with the primary color when today and transparent otherwise.

```mermaid
flowchart LR
A[date string] --> B[parsed Date]
B --> C[weekday]
B --> D[day number]
B --> E[full label]
```

```mermaid
sequenceDiagram
participant User
participant Cell as DayCell
participant App as onEvent
User->>Cell: tap
Cell->>App: onClick with date
```

The registry maps day-cell here, and a calendar grid pattern in another file draws its cells through it.
