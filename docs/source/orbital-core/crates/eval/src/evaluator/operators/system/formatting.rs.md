## What this file is for
Lines: 1-21

This small file holds two format operators that turn values into strings: format/ordinal and format/plural. It is a child module of system and imports its names from the parent with use super star.

The private helper whole_i64 turns a Value into an i64 only if it is a whole number. It first matches the Int variant with an if let, which is a short form of match for one pattern. Otherwise it reads a number, and if the fraction is non-zero or the magnitude exceeds the largest integer a double holds exactly, it returns an InvalidArgument error. That keeps floats like 2.5 from being formatted as ordinals.

```mermaid
flowchart LR
A[whole_i64] --> B[FormatOrdinalOp]
A --> C[FormatPluralOp]
```

## The two operators
Lines: 22-51

FormatOrdinalOp implements StrictOperator, a trait whose apply receives already evaluated argument references. require_arity checks for exactly one argument. The suffix comes from a match on a tuple of num mod 10 and num mod 100, so the teens eleven, twelve and thirteen get th before the general rules for 1, 2 and 3. Matching on a tuple lets one match test two facts at once.

FormatPluralOp needs at least three arguments: count, singular and plural. It picks the word with an if expression and returns the count and word joined by a space.

## How the crate uses it
Lines: 51-51

The system module re-exports both structs, and the operator table, defined elsewhere, registers them as format/ordinal and format/plural.
