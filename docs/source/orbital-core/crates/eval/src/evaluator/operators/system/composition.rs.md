## What this file is for
Lines: 1-24

This file holds a few operators from the system group: a placeholder for compile-time composition, the time start and end of period operators, relative time, and credit card formatting. It is a child of the system module and gets its names from the parent through use super star.

The first item is BehaviorCompositionStubOp, a tuple struct that holds a static string slice with a lifetime of the whole program. It implements the Operator trait, not the strict one, so it receives unevaluated SExpression arguments. Its evaluate always returns an InvalidArgument error that says behavior compose, wire, detect-layout and pipe are resolved by the orbital-compiler Compose phase and must never run at runtime. The comment explains it only keeps the operators.json and operators.rs lists in parity.

```mermaid
flowchart LR
A[Compose phase] -->|resolves| B[behavior ops]
C[Runtime] -->|reaches| D[StubOp error]
```

## Start and end of a period
Lines: 25-114

start_of is the one function behind time/startOf and time/isSame. It matches on the TimeUnit enum, which is exhaustive, so adding a unit forces this match to be updated. Small units use floor arithmetic on milliseconds. Week finds the day of week with rem_euclid, which stays non-negative for negative inputs, and notes that January 1 1970 was a Thursday so weeks start on Monday. Month, quarter and year convert through timestamp_to_date and date_to_timestamp, both defined in the time module.

TimeStartOfOp and TimeEndOfOp implement StrictOperator. They call Moment::of to read a time argument, parse the unit, and refuse a date-only value when the unit is below a day. render_moment turns the result back into the input's shape. End of period computes the next bucket start and subtracts one millisecond.

## Relative time and card masking
Lines: 116-180

TimeRelativeOp reads the current time from ctx.now_millis, so the clock is a host port rather than a hidden global. It builds two closures, plural and phrase, which capture diff, and picks a bucket: just now, minutes, hours, days, weeks, months or years, using round to choose the count.

FormatCreditCardOp filters the characters to ASCII digits, and if more than four remain it masks everything but the last four, grouped in fours with a bullet character, and joins the groups with spaces. The slice of the last four is a borrowed view into the digits string.

```mermaid
flowchart LR
A[Moment] --> B[start_of]
B --> C[TimeStartOfOp]
B --> D[TimeEndOfOp]
```

## How the crate uses it
Lines: 180-180

The parent system module re-exports these five structs, and start_of is pub(super), so siblings in the system module such as isSame in the time file can call it. The operator table elsewhere registers the structs under their s-expression names.
