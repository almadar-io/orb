## What this file is for
Lines: 1-26
This file is the single owner of value formatting for every data display in the renderer: dates, times, numbers, currency, percent and booleans, plus sorting of rows. It follows a rule stated at the top: labels are never derived from names, a display shows the declared label or the value as stored.

It imports the FieldValue type from @almadar/core and the English catalog JSON, strips the $meta entry with a rest destructuring, and keeps the rest as a string record for default Yes and No words. ValueFormat is a union of string literals naming the supported formats. CALENDAR_DATE and LOCAL_DATETIME are regular expressions, and pad2 pads a number to two digits.

```mermaid
flowchart LR
A[parseCalendarDate] --> B[toDate]
B --> C[formatDate]
C --> D[formatValue]
E[compareCellValues] --> F[sortRows]
```

## Date parsing and input values
Lines: 27-73
parseCalendarDate reads a year-month-day string as local midnight, not UTC, because new Date of such a string would show the previous day west of UTC. It returns null for other shapes and also when the Date rolled over, such as February 30. DateLike is a type alias for FieldValue or Date. toDate converts a Date, string or number to a valid Date or null, using instanceof and isNaN checks.

toDateInputValue and toDateTimeInputValue produce the strings that date and datetime-local inputs want, using local getters. fromDateTimeInputValue converts the local wall clock text back to an ISO string, falling back to the input when invalid.

## Display formatting
Lines: 75-139
formatDate, formatTime and formatDateTime use toLocaleDateString and toLocaleTimeString with a locale argument and return the raw string when the date is invalid. BooleanLabels holds translated yes and no words, DEFAULT_BOOLEAN_LABELS reads English ones, and asYesNo treats false, zero and the string false as no. FormatContext is an optional locale, currency and labels. DEFAULT_CURRENCY is USD.

formatValue destructures the context with defaults, returns an empty string for undefined or null, renders booleans as Yes or No regardless of format, and then uses a switch on the format string. Currency, number and percent go through Intl.NumberFormat only for numbers; other values fall back to String.

## Sorting
Lines: 141-200
SortDirection is a union of asc and desc. compareCellValues returns a number as sort comparators do. Empty values sort last in both directions, numbers compare numerically, booleans as numbers, numeric strings before dates, date shaped strings chronologically, and anything else by localeCompare. dateLikeTime requires a digit and a date separator before calling Date.parse, so it reads the value's form, never the field name.

sortRows is generic over T, bounded by a record of FieldValue or undefined, and returns a readonly array. It copies with spread before sorting so the input is not mutated, and returns the rows unchanged without a field. A comment names a ledger code about large collections needing ordering at the data layer.

Table, list and detail organisms elsewhere call these functions, useTranslate builds a FormatContext for formatValue, and the core index re-exports the module.
