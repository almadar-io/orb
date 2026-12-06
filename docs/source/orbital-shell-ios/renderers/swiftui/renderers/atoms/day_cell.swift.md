## What this file is for
Lines: 1-10
This file renders the day-cell pattern, one day in a calendar strip, showing a weekday name and a day number. It is in the atoms tier of the iOS SwiftUI renderers. DayCellAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 11-39
The body reads isToday, parses the date prop with parsed, and reads the onClick event name. The cell is a VStack with the short weekday text, in the primary color on today, and the day number from Calendar.current.component with the day unit. The number sits in a small circle that is filled with the primary color on today.

Modifiers add padding, full width, a faint primary tint when today, and accessibility settings. The children are ignored, the label defaults to a full date string, and today gets the selected trait.

If onClick is empty the cell is returned as is. Otherwise it is wrapped in a plain Button that sends the event with an envelope whose payload holds the date string, which tells the host which day was chosen.

```mermaid
flowchart LR
A[DayCellAtomView] --> B[weekdayText]
A --> C[day number]
A -->|onClick| D[Button]
```

## Date helpers
Lines: 41-59
The private function weekdayText builds a DateFormatter and calls setLocalizedDateFormatFromTemplate with EEE, so the abbreviation follows the user's locale. The function fullText uses the full date style for the accessibility label.

The function parsed reads the date text and tries two parsers chained with the double question mark: an ISO8601DateFormatter, then a yyyy-MM-dd formatter on the first ten characters, and finally Date(), the current time. Each parser returns an Optional, so the chain falls through on failure. A bad date therefore shows today instead of crashing.

```mermaid
flowchart LR
A[date text] --> B[ISO8601 parse]
B -->|nil| C[day format parse]
C -->|nil| D[Date now]
```

## The renderer
Lines: 62-69
DayCellRenderer wraps the view in AnyView and CorePatternRegistry maps day-cell to it. Calendar grid renderers elsewhere in the shell use it for each day.
