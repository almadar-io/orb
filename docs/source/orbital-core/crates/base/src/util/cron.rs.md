## What this file is for
Lines: 1-28
This file parses and matches five-field cron expressions. It is the canonical Rust port of three functions from a TypeScript file, createOsHandlers.ts, ported field by field rather than written against a new grammar or replaced by a cron crate. The point, stated in the header, is that every engine that schedules a cron-shaped tick interval agrees exactly with the one already running os/watch-cron. The header names three users: the compiler's resolve phase, the TypeScript shell's tick code generator and the native server's tick scheduler. All of them are defined in other crates.

The file begins with a cfg attribute that imports the std prelude when the std feature is off. CronFields is a struct with five HashSet<u32> fields: minute, hour, day, month and weekday. Each set holds every value its field matches. It derives Debug, Clone, PartialEq and Eq, and a HashSet supports equality, so two parsed expressions can be compared directly.

```mermaid
flowchart LR
A[parse_cron] --> B[parse_cron_field]
A --> C[CronFields]
C --> D[cron_matches]
E[is_valid_cron_expression] --> A
```

## Parsing one field
Lines: 29-73
parse_cron_field takes the field text and its minimum and maximum, and returns Result<HashSet<u32>, String>. It splits on commas and handles each part in turn. A star adds the whole range with extend over an inclusive range. A part with a slash is split with split_once into a range and a step, and the step is parsed as u32. map_err turns a parse failure into a descriptive message and the question mark operator returns it early. A step of zero is refused, a star as the range starts at min, and a loop adds every step up to max. A part with a dash gives a low and high bound added as an inclusive range. Anything else is parsed as a single number.

The code shows an if, else if chain where each branch uses if let on an Option from split_once, which tests and binds in one expression. Errors are plain Strings rather than a custom type, which keeps the module independent.

## Whole expressions and matching
Lines: 74-119
parse_cron splits the expression on whitespace, collects into a Vec<&str>, and demands exactly five parts. It then parses each with its own range: minute 0 to 59, hour 0 to 23, day 1 to 31, month 1 to 12 and weekday 0 to 6. The question mark operator on each call means the first invalid field ends the parse with its message.

is_valid_cron_expression runs parse_cron and discards the result with is_ok, for callers like the compiler's tick validation that only need yes or no. cron_matches takes a CronFields reference and a calendar moment as five numbers and returns whether every set contains the matching number. The weekday uses zero for Sunday, matching the JS Date getDay convention. The function does no clock reading, so callers supply the moment.

## Tests and how the crate uses this
Lines: 120-166
The tests check that the wrong field count is rejected, that star star star star star matches any moment, that daily at nine matches only that minute and hour, and that a step, a range and a list combine as expected. A final test confirms that duration strings such as 30s and the word frame are not valid cron expressions, which is how a caller can tell the interval kinds apart.

Other crates call parse_cron and cron_matches to schedule ticks, and the compiler uses is_valid_cron_expression to accept or reject an interval string at compile time. Those callers are defined elsewhere.
