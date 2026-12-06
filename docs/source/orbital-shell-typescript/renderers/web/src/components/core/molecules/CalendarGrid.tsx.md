## What this file is for
Lines: 1-44
CalendarGrid is a molecule that draws a weekly calendar: a column for each visible day and a row for each hour, with events as chips. The header says it is presentational and composes the DayCell and TimeSlotCell atoms, though the code does use the event bus for long press and swipe events, so the claim of no bus use is slightly out of date.

The imports include React hooks, types from @almadar/core (EventEmit, EventPayload, EntityRow, EntityWith, A11yProps, SurfaceMode), cn, useContentSurface, pressableProps, getNestedValue from lib, the atoms, useSwipeGesture and the formatting hooks useTranslate and useFormatLocale.

CalendarDayWindow is the type 1 | 3 | 7, the number of day columns shown at once, matching the responsive breakpoints. CalendarEventRow lists the per-event fields: title, startTime, optional endTime and color. EntityWith<CalendarEventRow> is a generic from core that adds the entity row fields such as an id to that shape.

## The props
Lines: 44-120
CalendarGridProps extends A11yProps. It has weekStart, timeSlots, events and three callbacks: onSlotClick, onDayClick and onEventClick. The comment tag @entityRow event marks the parameter as an entity row. surface sets the content surface. longPressEvent, swipeLeftEvent and swipeRightEvent are typed EventEmit with payload types, such as Record<string, never> for an empty payload.

dayWindow can override the viewport. Four accessor props, titleField, startField, endField and colorField, let a host bind rows with other field names. children and renderItem are render functions for the contents of a chip, the second being the schema level alias. span picks week, month, 3months or year. CalendarSpan is declared just below as a union. SPAN_MONTHS is a Record over Exclude<CalendarSpan, 'week'>, a utility type that removes one member from a union, so week needs no entry. CHIPS_PER_DAY is 3.

```mermaid
classDiagram
CalendarGridProps --|> A11yProps
CalendarGridProps --> CalendarEventRow : events
CalendarGridProps --> CalendarSpan : span
CalendarGridProps --> CalendarDayWindow : dayWindow
```

## Date helpers and the responsive hook
Lines: 123-202
monthCells builds the cells of a month grid with Monday as the first day. It computes the lead padding with the formula day plus 6 modulo 7, uses Array.from for the leading nulls, pushes dates for each day, and pads the end to a multiple of seven. Null cells stand for days of other months.

dayWindowForViewport maps a width to 1, 3 or 7 at the 640 and 1024 breakpoints. useDayWindow is a custom hook. Its state starts from a lazy function that handles an explicit override and a missing window, which happens during server rendering. The effect subscribes to resize and returns a cleanup that removes the listener. formatDateRange prints a locale short date range. getStartOfWeek finds Monday by adjusting the day of month, treating Sunday as the previous week, and getWeekDays returns seven consecutive days.

## Event time logic
Lines: 198-302
The default hour band is 9 to 17, and slotLabel pads an hour to a two digit label. eventStartDate reads the start through getNestedValue, which can follow dotted paths. A missing field gives an Invalid Date that callers guard against, so a mistyped field means nothing renders, never a throw. eventEndDate returns a Date or null.

eventContinuesInSlot is true when an earlier start still covers an hour slot, strictly after the start and before the end. generateDefaultTimeSlots widens the hour band to include every hour that events start in, and the last occupied hour of events that end the same day. Its comment explains that a fixed band used to drop early or late events while the day header still counted them. eventInSlot treats slots as hour buckets, so a 09:30 event belongs to the 09:00 row. These functions are pure and take field names as arguments.

```mermaid
flowchart LR
A[eventStartDate] --> B[eventInSlot]
A --> C[eventContinuesInSlot]
D[eventEndDate] --> C
A --> E[generateDefaultTimeSlots]
D --> E
```

## State, handlers and chips
Lines: 304-472
CalendarGrid is a function with many default props. It normalises events to an array, then gets the bus, surface, translation and locale. Two refs hold a long press timer and a fired flag, because refs change without re-rendering. useMemo derives the resolved week start, the week days and the time slots. useDayWindow gives the visible count, and a dayOffset state pages through the days, with an effect that clamps the offset when the window grows. stepPrev and stepNext are useCallback handlers that clamp the offset with Math.max and Math.min.

gridColsClass picks a full literal Tailwind class, because the comment notes the JIT needs to see class names as literal strings. handleSlotClick ignores the click that follows a long press. Event clicks stop propagation. eventPressProps returns pressable props when a click handler exists. A swipe hook receives callbacks that emit UI events. startLongPress sets a 500 ms timer that emits UI: plus the long press event with the date, time and extra payload, and clearLongPress cancels it.

renderEvent builds a chip. It reads the colour and label through the accessors, finds the index in the full list, and uses the render function from children or renderItem if given, else a label.

## The month view and the week view
Lines: 474-659
When span is not week, the component shows month grids. It builds a Date for each month from the anchor, makes weekday names, and renders for each month a seven column grid with a header row and the cells from monthCells. Padding cells are muted boxes. Each day shows its number, today in bold, up to three chips, and a plus count for the rest.

Otherwise the week view renders. A pager with previous and next buttons appears only when fewer than seven days are visible, showing a date range between them, with aria-disabled when a step is not possible. A header grid of DayCell atoms shows a count Badge for days with events. The time slot grid maps each time to a row, with a label and a TimeSlotCell for each visible day. Cells hold the start chips and, for events that continue, a thin faded bar. Pointer handlers for long press are attached by a conditional spread.

```mermaid
stateDiagram-v2
[*] --> Week
Week --> Month : span set to month
Month --> Week : span set to week
```

## How the rest of the crate uses it
Lines: 659-659
CalendarGrid is exported with displayName set at the end. Scheduling screens mount it with entity rows, and the date range selector can drive its span prop. The atoms DayCell and TimeSlotCell, the swipe hook and the bus are defined elsewhere.
