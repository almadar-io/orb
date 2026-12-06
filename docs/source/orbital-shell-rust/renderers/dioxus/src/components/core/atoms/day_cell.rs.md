## What this file is for
Lines: 1-15
This file renders the day-cell pattern, one cell of a calendar that shows a weekday name and a day number, highlighted if it is today and optionally clickable. DayCellRenderer is a unit struct that implements DioxusPatternRenderer, and pattern_name returns the string day-cell. The date parsing lives in orbital_core::client::calendar, defined elsewhere, which means the renderer does no date arithmetic itself.

## Reading the day
Lines: 16-47
render calls calendar_day with the date prop. get_string returns an Option of String, and as_deref turns it into an Option of a string slice without cloning, which is what the function takes. The result is a struct with fields label, weekday, day_number and iso, and the code moves some of them into locals.

The isToday flag and the onClick event name are read next. Several if expressions choose class strings for the root, the weekday and the number, one set for today and one for other days. The aria label comes from the props or, through unwrap_or_else, from the label that calendar_day made.

```mermaid
flowchart LR
A[date prop] --> B[calendar_day]
B --> C[weekday and number]
C --> D[button or div]
```

## Button or plain div
Lines: 48-80
When onClick names an event, the cell is a button. The sink is copied out of the view and the ISO date is moved into the closure. The click handler is a move closure that calls the sink with the event name and the date as a string Value. Without an event, the same content is placed in a div that does nothing. The two branches of the if expression both return an Element, so they have the same type.

The registry, defined elsewhere, registers this renderer by its pattern name, and calendar patterns place many of these cells in a grid.
