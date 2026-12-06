## What this file is for
Lines: 1-21

This file defines the fixed-width number types of the language: i8 through u64, f32 and f64. The header says a width is a checked range over the run-time int and number values, never a value of its own: i64 is the same as int and f64 is the same as number. It sits in orbital-core under program, and other modules use it for schemas, the IR and the type checker.

NumWidth is a Copy enum with ten variants. It derives Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd and Ord, so it can be a map key, compared and sorted. A Copy type is duplicated by a simple bit copy on assignment instead of being moved, which suits a small tag like this.

```mermaid
flowchart LR
A[NumWidth] --> B[field_type]
A --> C[oir_type]
A --> D[fits]
A --> E[widens_to]
```

## Names and classification
Lines: 23-64

ALL is an associated constant that holds a static slice of every width. Associated constants belong to the type and are written NumWidth::ALL. name returns the spelling as a static string slice with an exhaustive match. from_name searches ALL with iter, copied and find, so the two functions cannot disagree. is_sized is false for i64 and f64 using the matches macro, and is_float is true for the two float widths.

## Conversion to schema and IR types
Lines: 66-84

field_type and oir_type map a width to the schema FieldType or the IR OirType. The match uses a binding arm: i64 gives Int, f64 gives Number, and any other width is captured in a named variable and wrapped in Sized. A use declaration inside each function keeps the type names local.

## Ranges, fits and widening
Lines: 86-120

int_range returns an Option of a pair of i64 values: the inclusive range for an integer width, and None for the float widths. u64 stops at i64::MAX, the largest run-time int. The code writes i8::MIN.into() to convert a smaller integer to i64 losslessly.

fits checks a Value against a width. For an integer width it asks the value for an exact int and checks it with a range contains call. For a float width it checks that the number is finite and, for f32, that its absolute value is within f32::MAX. is_some_and combines the Option test and the predicate. widens_to says whether every value of one width is a value of another. It matches on a tuple of two optional ranges: two integer ranges widen when the target range encloses the source, two floats widen when the source is f32 or the target is f64, and an integer never widens to a float.

## Display, serde and tests
Lines: 122-201

Display writes the name. Serialize writes the name as a string. Deserialize reads a Cow of str, which borrows when it can and owns when it must, then looks the name up, filters out the widths that are not sized, and turns a miss into a custom error through ok_or_else. So the wire accepts only the sized widths, and i64 and f64 must be spelled int and number.

The tests check that each width has one spelling and that its edges fit and one step past them does not, that integer widths refuse fractions and non-numbers, that f32 takes finite values in its range, that widening follows ranges and never narrows, and that the wire names only sized widths.

How the crate uses it: the schema FieldType has a Sized variant holding a NumWidth, the IR OirType::Sized holds one, and the renderer treats float widths as number and the others as integer.
