## What this file is for
Lines: 1-26

This module holds the native calendar computation shared by every backend's calendar-grid body. The React reference derives the grid from a week start, a day window, time slots and events, and the program never supplies a precomputed days array. Native backends such as egui, dioxus and the terminal must compute the same derivation, so it lives once here.

It uses the chrono crate for dates and the small get_ helpers from the sibling helpers module to read props. CalendarDay is a plain struct with iso, weekday, label and day_number fields. It derives Debug and Clone, which give printing and explicit copying.

## Parsing and formatting dates
Lines: 28-68

parse_calendar_date takes the first ten bytes of the text with get, which returns an Option and so cannot panic on a short or non-ASCII string. It accepts only an exact date or a date followed by T, then parses with a format string. The question mark operator returns None early at each step.

format_calendar_day turns a NaiveDate into a CalendarDay with strftime style formats. calendar_local_moment converts an ISO instant into the viewer's local date and seconds since midnight, matching JavaScript's Date behaviour. It tries an RFC 3339 datetime, then a naive datetime, then a date alone treated as UTC midnight. Chained if let with Ok is Rust's way to try alternatives, and or_else supplies a second parse format.

```mermaid
flowchart LR
A[parse_calendar_date] --> B[format_calendar_day]
B --> C[CalendarDay]
D[calendar_local_moment] --> E[local date and seconds]
```

## Resolving the grid
Lines: 70-128

calendar_day falls back to today when the date is missing or bad. calendar_week_start parses the prop or returns the Monday of the current week with a match on the Option. calendar_days maps a range of window days into columns, forcing at least one with max. calendar_day_window reads the dayWindow number and clamps it to 1 through 7, and any non-number, such as the string auto, gives 7. calendar_time_slots returns the explicit list or the hourly default from 09:00 to 17:00, built with a formatted range. calendar_events reads the events array and otherwise falls back to the shared explicit rows helper.

## Placing events and click payloads
Lines: 130-157

event_day_index reads the startTime text, takes up to ten characters, and finds the matching day with position, which returns an Option. event_slot_index slices the HH:MM part and finds its slot, and returns None if it does not align, so the event still shows in its day. Both functions borrow slices, so nothing is copied. calendar_click_payload builds a ValueMap with a date and optionally a time and wraps it as a Value object, mirroring the React click callbacks.

```mermaid
flowchart LR
A[calendar_days] --> B[event_day_index]
C[calendar_time_slots] --> D[event_slot_index]
B --> E[placed event]
D --> E
```

## Tests and how the crate uses this file
Lines: 159-246

The tests check ISO parsing, labels, the today fallback for invalid text including multibyte input, window clamping, default and explicit slots, event placement and the click payload. The callers are the native renderers' calendar-grid bodies, which are defined elsewhere in the crate and its shells.
