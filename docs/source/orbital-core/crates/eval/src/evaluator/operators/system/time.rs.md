## What this file is for
Lines: 1-60

This file implements the time/* operators. Dates are ISO-8601 text: a date is YYYY-MM-DD with no zone, and a datetime is a full time with a zone. It is a child of the system module and uses its names through use super star.

TimeUnit is a Copy enum with nine variants from Millisecond to Year. The derive attribute generates Debug, Clone, Copy, PartialEq and Eq for it. TIME_UNIT_VOCABULARY is a constant string that lists accepted spellings, so the parser and its error message cannot drift. TimeUnit::parse matches string literals, with several alternatives per arm, and returns a TypeMismatch for unknown text. fixed_millis returns Option of f64: Some for fixed length units and None for month, quarter and year, which need calendar arithmetic. Option makes the absence of a fixed length explicit in the type.

```mermaid
classDiagram
class TimeUnit
class Shape
class Moment
Moment --> Shape : shape
TimeUnit --> Moment : shifts
```

## Calendar arithmetic
Lines: 62-124

days_in_month matches on the month, with a guard arm for February that calls is_leap_year, defined later in the file. add_calendar_months converts a timestamp to year, month and day, keeps the time of day, adds months with div_euclid and rem_euclid, and clamps the day into the target month with min, so 31 March minus a month gives the end of February. whole_months_between counts whole months and compares tuples of day and time, since tuples compare element by element.

shift_time is the single implementation behind add and subtract. It uses fixed_millis when it can; otherwise it requires a whole amount and goes through add_calendar_months, with year as twelve months and quarter as three.

## Moment, Shape and rendering
Lines: 126-257

Shape says whether a value is a calendar day or a moment. Moment is a small Copy struct of epoch milliseconds and shape. Moment::of accepts only a Value::String, parses it with parse_iso and builds the struct inside a closure passed to map. at_time_of_day returns the milliseconds only for a DateTime and errors for a Date through needs_time_of_day.

utc converts milliseconds into a chrono DateTime, checks finiteness, and limits the year to 0 through 9999. render_moment formats it back as text with width padded format specifiers. instant_value is crate visible. TimeTodayOp, TimeToDateOp, TimeToInstantOp and TimeNowOp are small operators over these helpers. The clock comes from ctx.now_millis, a host port, so the operator itself stays pure.

## Add, subtract, diff and comparisons
Lines: 259-376

unit_arg parses the unit text. shift_moment keeps the shape and refuses sub-day units and fractional amounts on a bare date. TimeAddOp and TimeSubtractOp use require_number from the macros, subtract negating the amount. same_shape and pair stop a date from being compared with a datetime, so the caller must convert explicitly.

TimeDiffOp returns the signed difference in milliseconds, or whole units with trunc, using whole_months_between for calendar units. int_or_number from util picks an integer when the number is whole. TimeEpochMsOp, TimeIsBeforeOp and TimeIsAfterOp are short.

## Parsing ISO text
Lines: 378-475

parse_iso is a hand written parser over the byte slice of the text. Its closure num reads a fixed width run of digits using get with a range and the question mark operator inside a closure returning Option. It checks separators, builds the date with NaiveDate::from_ymd_opt, then reads hour, minute, optional seconds and optional fraction, and finally a Z or an offset such as plus or minus HH:MM, subtracting or adding the offset. Every failure returns None, so invalid input is a value, not a panic.

TimeParseOp answers null for unparseable text. TimeValidOp answers a boolean.

```mermaid
flowchart LR
A[text] --> B[parse_iso]
B --> C[Moment of]
C --> D[render_moment]
```

## Format, parts and macros
Lines: 477-617

TimeFormatOp formats with moment-style tokens in UTC, or in host local time when a third argument says local, using local_offset_minutes from orbital_core_base. A bare date never shifts.

Two macro_rules macros, calendar_part and time_of_day_part, generate one operator struct each per use. A declarative macro matches its input against a pattern with fragment kinds such as ident, literal and expr, and expands to code at compile time. They produce TimeYearOp, TimeMonthOp, TimeDayOp, TimeWeekdayOp, TimeHourOp, TimeMinuteOp and TimeSecondOp, and the doc attribute is built with concat. TimeIsBetweenOp and TimeIsSameOp follow, the latter using start_of from the composition file. timestamp_to_date and date_to_timestamp are days-from-civil algorithms using div_euclid and rem_euclid for correct negative handling.

## Token formatting and the remaining operators
Lines: 619-763

format_moment_tokens builds a table of token and value pairs, longest first, so YYYY wins over YY and MMMM over M. It scans the format string, and at each position tries the tokens with starts_with. A labelled loop, outer, with continue outer lets the inner for loop restart the scan. Time of day tokens on a date return an error. Other characters are copied whole, using chars and len_utf8 so multibyte characters are not split.

TimeIsPastOp, TimeIsFutureOp and TimeIsTodayOp compare with ctx.now_millis. TimeDurationOp breaks a millisecond count into days, hours, minutes and seconds and joins non-zero parts. The parent system module re-exports these structs and the operator table, defined elsewhere, registers them. parse_iso and Shape are also exported for other parts of the crate.
